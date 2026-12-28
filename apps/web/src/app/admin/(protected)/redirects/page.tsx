import { requireStaff } from "@/lib/auth";
import type { Metadata } from "next";
import { AdminPageContent } from "@/components/admin/AdminPageContent";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { RedirectsClient } from "@/components/admin/cms/RedirectsClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Redirects" };

export default async function RedirectsPage() {
  await requireStaff();
  const redirects = await prisma.redirect.findMany({
    select: { id: true, fromPath: true, toUrl: true, statusCode: true, isAutomatic: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <AdminTopbar title="Redirects" />
      <AdminPageContent><RedirectsClient redirects={redirects} /></AdminPageContent>
    </>
  );
}
