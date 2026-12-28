import { prisma } from "@/lib/prisma";
import { cmsRoute } from "@/lib/cms/admin-api";
import { assertRedirectAllowed } from "@/lib/cms/redirect-rules";
import { redirectFields } from "@/lib/cms/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  return cmsRoute(async () => {
    const data = redirectFields(await req.json());
    await assertRedirectAllowed(data, id);
    return prisma.redirect.update({ where: { id }, data: { ...data, isAutomatic: false } });
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return cmsRoute(async () => {
    await prisma.redirect.delete({ where: { id } });
  });
}
