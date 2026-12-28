import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CmsPageView } from "@/components/cms/CmsPageView";
import { getPageById, pageMetadata } from "@/lib/cms/pages";

// Internal route: src/proxy.ts shows it at the page's own address. Rendered once, then cached until an admin edit.
export const dynamicParams = true;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPageById((await params).id);
  return page ? pageMetadata(page) : {};
}

export default async function CmsPage({ params }: Props) {
  const page = await getPageById((await params).id);
  if (!page || page.status !== "PUBLISHED") notFound();
  return <CmsPageView page={page} />;
}
