// Server-only: what happens when a published page gets a new address.
import type { Prisma } from "@/generated/prisma/client";
import { DEFAULT_FOOTER, DEFAULT_HEADER } from "@/lib/cms/menu-defaults";

/** 301s the old address, avoids redirect chains, and updates links in menus and page content. */
export async function movePage(tx: Prisma.TransactionClient, from: string, to: string) {
  await tx.redirect.updateMany({ where: { toUrl: from }, data: { toUrl: to } });
  await tx.redirect.deleteMany({ where: { fromPath: to } });
  await tx.redirect.upsert({
    where: { fromPath: from },
    create: { fromPath: from, toUrl: to, isAutomatic: true },
    update: { toUrl: to, statusCode: 301, isAutomatic: true },
  });

  for (const [key, fallback] of [["menu_header", DEFAULT_HEADER], ["menu_footer", DEFAULT_FOOTER]] as const) {
    const saved = await tx.setting.findUnique({ where: { key } });
    const before = saved?.value ?? JSON.stringify(fallback);
    const after = replaceLinks(before, from, to);
    if (after !== before) {
      await tx.setting.upsert({ where: { key }, create: { key, value: after }, update: { value: after } });
    }
  }

  const linking = await tx.page.findMany({ where: { content: { contains: from } }, select: { id: true, content: true } });
  for (const page of linking) {
    const content = replaceLinks(page.content, from, to);
    if (content !== page.content) await tx.page.update({ where: { id: page.id }, data: { content } });
  }
}

/** Works on stored JSON: button/menu addresses ("url":"/old") and text links ([label](/old)). */
export const replaceLinks = (json: string, from: string, to: string) =>
  json.replaceAll(`"url":"${from}"`, `"url":"${to}"`).replaceAll(`](${from})`, `](${to})`);
