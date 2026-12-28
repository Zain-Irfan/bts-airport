import { requireStaff } from "@/lib/auth";
import type { Metadata } from "next";
import { AdminPageContent } from "@/components/admin/AdminPageContent";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { PagesClient } from "@/components/admin/cms/PagesClient";
import { ensureBuiltinRows } from "@/lib/cms/pages";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pages" };

export default async function PagesPage() {
  await requireStaff();
  await ensureBuiltinRows();
  const pages = await prisma.page.findMany({
    select: { id: true, name: true, path: true, status: true, noIndex: true, builtinPath: true, metaTitle: true, metaDescription: true },
    orderBy: { path: "asc" },
  });
  return (
    <>
      <AdminTopbar title="Pages" />
      <AdminPageContent>
        <PagesClient
          pages={pages.map(({ builtinPath, metaTitle, metaDescription, ...p }) => ({
            ...p,
            builtin: Boolean(builtinPath),
            // Built-in pages have default texts; new pages must be filled in.
            missingMeta: !builtinPath && !(metaTitle && metaDescription),
          }))}
        />
      </AdminPageContent>
    </>
  );
}
