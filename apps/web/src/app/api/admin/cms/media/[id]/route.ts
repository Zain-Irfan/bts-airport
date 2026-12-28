import { prisma } from "@/lib/prisma";
import { cmsRoute } from "@/lib/cms/admin-api";
import { updateMedia } from "@/lib/cms/media";
import { slugify } from "@/lib/cms/paths";
import { CmsError, str } from "@/lib/cms/validate";

type Ctx = { params: Promise<{ id: string }> };

async function assertInLibrary(id: string) {
  const found = await prisma.upload.count({ where: { id, inLibrary: true } });
  if (!found) throw new CmsError("Image not found.");
}

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  return cmsRoute(async () => {
    await assertInLibrary(id);
    const body = await req.json();
    const fileName = slugify(str(body?.fileName, 100, "File name"));
    if (!fileName) throw new CmsError("Enter a file name.");
    const item = await updateMedia(id, {
      fileName,
      altText: str(body?.altText, 255, "Alt text"),
      caption: str(body?.caption, 500, "Caption"),
    });
    await renameInUse(id, item.url);
    return item;
  });
}

/** Points pages and settings at the new file name. Old addresses keep working: the id finds the file. */
async function renameInUse(id: string, url: string) {
  const pattern = new RegExp(`/media/${id}/[\\w.-]+`, "g");
  const contains = `/media/${id}/`;
  const [pages, settings] = await Promise.all([
    prisma.page.findMany({
      where: { OR: [{ content: { contains } }, { shareImageUrl: { contains } }] },
      select: { id: true, content: true, shareImageUrl: true },
    }),
    prisma.setting.findMany({ where: { value: { contains } } }),
  ]);
  await prisma.$transaction([
    ...pages.map((p) =>
      prisma.page.update({
        where: { id: p.id },
        data: {
          content: p.content.replace(pattern, url),
          shareImageUrl: p.shareImageUrl?.replace(pattern, url) ?? null,
        },
      }),
    ),
    ...settings.map((s) =>
      prisma.setting.update({ where: { key: s.key }, data: { value: s.value.replace(pattern, url) } }),
    ),
  ]);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return cmsRoute(async () => {
    await assertInLibrary(id);
    const [page, setting] = await Promise.all([
      prisma.page.findFirst({
        where: { OR: [{ content: { contains: `/media/${id}/` } }, { shareImageUrl: { contains: `/media/${id}/` } }] },
        select: { name: true },
      }),
      prisma.setting.count({ where: { value: { contains: `/media/${id}/` } } }),
    ]);
    if (page) throw new CmsError(`This image is used on "${page.name}". Remove it there first.`);
    if (setting) throw new CmsError("This image is used as the logo or default share image. Change that first.");
    await prisma.upload.delete({ where: { id }, select: { id: true } });
  });
}
