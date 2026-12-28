import { prisma } from "@/lib/prisma";
import { cmsRoute } from "@/lib/cms/admin-api";
import { pagePathError, slugify } from "@/lib/cms/paths";
import { CmsError, str } from "@/lib/cms/validate";
import { EMPTY_CONTENT } from "@/lib/cms/types";

/** Creates an empty draft; everything else is filled in on the edit screen. */
export async function POST(req: Request) {
  return cmsRoute(async () => {
    const name = str((await req.json())?.name, 160, "Page name");
    const slug = slugify(name);
    if (!name || !slug) throw new CmsError("Give the page a name.");

    let path = `/${slug}`;
    if (pagePathError(path)) path = `/${slug}-page`;
    const error = pagePathError(path);
    if (error) throw new CmsError(error);
    for (let i = 2; await prisma.page.findUnique({ where: { path }, select: { id: true } }); i++) path = `/${slug}-${i}`;

    return prisma.page.create({
      data: { path, name, content: JSON.stringify(EMPTY_CONTENT) },
      select: { id: true },
    });
  });
}
