import { requireStaff } from "@/lib/auth";
import type { Metadata } from "next";
import { AdminPageContent } from "@/components/admin/AdminPageContent";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { ImagesClient } from "@/components/admin/cms/ImagesClient";
import { listMedia } from "@/lib/cms/media";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Images" };

export default async function ImagesPage() {
  await requireStaff();
  return (
    <>
      <AdminTopbar title="Images" />
      <AdminPageContent><ImagesClient initial={await listMedia()} /></AdminPageContent>
    </>
  );
}
