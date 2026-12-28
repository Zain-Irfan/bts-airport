import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailTemplate } from "@/components/services/ServiceDetailTemplate";
import { serviceContent, type ServiceSlug } from "@/app/services/service-content";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => [{ slug: "a-to-b-taxi" }, { slug: "dial-a-cab" }];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return slug in serviceContent ? builtinMetadata(`/services/${slug}`) : {};
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const content = serviceContent[slug as ServiceSlug];
  if (!content) notFound();
  return <ServiceDetailTemplate content={content} page={await getBuiltinPage(`/services/${slug}`)} />;
}
