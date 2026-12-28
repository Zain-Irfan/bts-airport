import { prisma } from "@/lib/prisma";
import { cmsRoute } from "@/lib/cms/admin-api";
import { assertRedirectAllowed } from "@/lib/cms/redirect-rules";
import { redirectFields } from "@/lib/cms/validate";

export async function POST(req: Request) {
  return cmsRoute(async () => {
    const data = redirectFields(await req.json());
    await assertRedirectAllowed(data);
    return prisma.redirect.create({ data });
  });
}
