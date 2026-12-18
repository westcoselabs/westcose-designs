import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { printMarkup } from "@/components/interior/service-designs/print-markup";
import { ServiceDesign } from "@/components/interior/service-designs/service-design";
import { StructuredData } from "@/components/interior/structured-data";
import { getContentService } from "@/lib/content/repository";
import { contentMetadata } from "@/lib/content/metadata";
import { contentStructuredData } from "@/lib/seo/structured-data";
import "@/components/interior/service-designs/print-service.css";

export async function generateMetadata(): Promise<Metadata> {
  const service = await getContentService("print-design");
  if (!service) return { title: "Service not found" };
  return { ...contentMetadata(service), icons: { icon: "/brand/westcose-logo.svg" } };
}

export default async function PrintDesignPage() {
  const service = await getContentService("print-design");
  if (!service) notFound();

  return (
    <>
      <StructuredData data={contentStructuredData(service)} />
      <ServiceDesign design="print" markup={printMarkup} />
    </>
  );
}
