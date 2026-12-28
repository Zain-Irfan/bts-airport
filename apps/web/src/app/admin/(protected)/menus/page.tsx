import { requireStaff } from "@/lib/auth";
import type { Metadata } from "next";
import { AdminPageContent } from "@/components/admin/AdminPageContent";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { MenusClient } from "@/components/admin/cms/MenusClient";
import { ensureBuiltinRows } from "@/lib/cms/pages";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Menus" };

export default async function MenusPage() {
  await requireStaff();
  await ensureBuiltinRows();
  const [{ header, footer }, pages] = await Promise.all([
    getSiteSettings(),
    prisma.page.findMany({ where: { status: "PUBLISHED" }, select: { path: true, name: true }, orderBy: { path: "asc" } }),
  ]);
  return (
    <>
      <AdminTopbar title="Menus" />
      <AdminPageContent><MenusClient header={header} footer={footer} pages={pages} /></AdminPageContent>
    </>
  );
}
