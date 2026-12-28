import { prisma } from "@/lib/prisma";
import { cmsRoute } from "@/lib/cms/admin-api";
import { movePage } from "@/lib/cms/move-page";
import { CmsError, pageFields } from "@/lib/cms/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  return cmsRoute(async () => {
    const { content, ...fields } = pageFields(await req.json());

    return prisma.$transaction(async (tx) => {
      const before = await tx.page.findUniqueOrThrow({ where: { id } });
      if (before.builtinPath === "/") {
        if (fields.path !== "/") throw new CmsError("The homepage address can't be changed.");
        if (fields.status !== "PUBLISHED") throw new CmsError("The homepage can't be set to draft.");
      } else if (fields.path === "/") {
        throw new CmsError("URL slug: only the homepage can use /.");
      }
      if (!before.builtinPath) fields.sectionsOnly = false;

      const clash = await tx.page.findFirst({ where: { path: fields.path, NOT: { id } }, select: { name: true } });
      if (clash) throw new CmsError(`URL slug: ${fields.path} is already used by "${clash.name}".`);

      await tx.page.update({ where: { id }, data: { ...fields, content: JSON.stringify(content) } });

      const moved = before.path !== fields.path;
      // A draft's address was never public, so nothing links to it.
      if (moved && before.status === "PUBLISHED") await movePage(tx, before.path, fields.path);
      // A live page always wins over an old redirect from the same address.
      if (fields.status === "PUBLISHED") await tx.redirect.deleteMany({ where: { fromPath: fields.path } });

      return { ok: true, path: fields.path, redirectedFrom: moved && before.status === "PUBLISHED" ? before.path : null };
    });
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return cmsRoute(async () => {
    const page = await prisma.page.findUniqueOrThrow({ where: { id }, select: { builtinPath: true } });
    if (page.builtinPath) throw new CmsError("This page is part of the site design. Set it to draft to hide it.");
    await prisma.page.delete({ where: { id } });
  });
}
