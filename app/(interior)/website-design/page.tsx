import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDesign } from "@/components/interior/service-designs/service-design";
import { webMarkup } from "@/components/interior/service-designs/web-markup";
import { StructuredData } from "@/components/interior/structured-data";
import { contentMetadata } from "@/lib/content/metadata";
import { getContentService } from "@/lib/content/repository";
import { contentStructuredData } from "@/lib/seo/structured-data";
import "@/components/interior/service-designs/web-service.css";

export async function generateMetadata(): Promise<Metadata> {
  const service = await getContentService("web-interface");
  return service ? contentMetadata(service) : { title: "Service not found" };
}

export default async function WebsiteDesignPage() {
  const service = await getContentService("web-interface");
  if (!service) notFound();

  return (
    <>
      <StructuredData data={contentStructuredData(service)} />
      <ServiceDesign design="web" markup={webMarkup} />
    </>
  );
}
