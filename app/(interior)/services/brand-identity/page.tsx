import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent, getContentService } from "@/lib/content/repository";
import { contentMetadata } from "@/lib/content/metadata";
import { ContentService } from "@/components/interior/content-service";
export async function generateMetadata(): Promise<Metadata> {
  const service = await getContentService("brand-identity");
  return service ? contentMetadata(service) : { title: "Service not found" };
}
export default async function BrandIdentityPage() {
  const service = await getContentService("brand-identity");
  if (!service) notFound();
  return (
    <ContentService
      service={service}
      projects={(await getContent()).projects}
      services={(await getContent()).services}
    />
  );
}
