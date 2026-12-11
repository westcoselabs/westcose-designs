import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apparelMarkup } from "@/components/interior/service-designs/apparel-markup";
import { ServiceDesign } from "@/components/interior/service-designs/service-design";
import { StructuredData } from "@/components/interior/structured-data";
import { getContentService } from "@/lib/content/repository";
import { contentMetadata } from "@/lib/content/metadata";
import { contentStructuredData } from "@/lib/seo/structured-data";
import "@/components/interior/service-designs/apparel-service.css";

export async function generateMetadata(): Promise<Metadata> {
  const service = await getContentService("apparel-merchandise");
  return service ? contentMetadata(service) : { title: "Service not found" };
}

export default async function ApparelPage() {
  const service = await getContentService("apparel-merchandise");
  if (!service) notFound();

  return (
    <>
      <StructuredData data={contentStructuredData(service)} />
      <ServiceDesign design="apparel" markup={apparelMarkup} />
    </>
  );
}
