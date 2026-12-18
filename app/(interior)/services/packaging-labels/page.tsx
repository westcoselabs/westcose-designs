import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { packagingMarkup } from "@/components/interior/service-designs/packaging-markup";
import { ServiceDesign } from "@/components/interior/service-designs/service-design";
import { StructuredData } from "@/components/interior/structured-data";
import { getContentService } from "@/lib/content/repository";
import { contentMetadata } from "@/lib/content/metadata";
import { contentStructuredData } from "@/lib/seo/structured-data";
import "@/components/interior/service-designs/packaging-service.css";

export async function generateMetadata(): Promise<Metadata> {
  const service = await getContentService("packaging-labels");
  return service ? contentMetadata(service) : { title: "Service not found" };
}

export default async function PackagingLabelsPage() {
  const service = await getContentService("packaging-labels");
  if (!service) notFound();

  return (
    <>
      <StructuredData data={contentStructuredData(service)} />
      <ServiceDesign design="packaging" markup={packagingMarkup} />
    </>
  );
}
