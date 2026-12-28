import { prisma } from "@/lib/prisma";
import { CmsError } from "@/lib/cms/validate";

/** Refuses redirects that would hide a live page or send visitors round in a circle. */
export async function assertRedirectAllowed({ fromPath, toUrl }: { fromPath: string; toUrl: string }, ownId?: string) {
  const page = await prisma.page.findUnique({ where: { path: fromPath }, select: { name: true, status: true } });
  if (page?.status === "PUBLISHED") {
    throw new CmsError(`"${page.name}" is live at ${fromPath}. Change its URL slug or set it to draft first.`);
  }
  const redirects = await prisma.redirect.findMany({ select: { id: true, fromPath: true, toUrl: true } });
  const next = new Map(redirects.filter((r) => r.id !== ownId).map((r) => [r.fromPath, r.toUrl]));
  let current: string | undefined = toUrl;
  for (let i = 0; current && i < 50; i++) {
    const path = current.split(/[?#]/)[0].toLowerCase();
    if (path === fromPath) throw new CmsError(`This would create a loop: ${toUrl} already leads back to ${fromPath}.`);
    current = next.get(path);
  }
}
