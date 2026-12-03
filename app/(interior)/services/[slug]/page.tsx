import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent, getContentService } from "@/lib/content/repository";
import { contentMetadata } from "@/lib/content/metadata";
import { serviceRoutes } from "@/lib/interior/routes";
import { ContentService } from "@/components/interior/content-service";
type Props = { params: Promise<{ slug: string }> };
async function serviceForRoute(params: Props["params"]) {
  const { slug } = await params;
  const service = await getContentService(slug);
  return service && serviceRoutes[service.slug] === `/services/${slug}/`
    ? service
    : undefined;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await serviceForRoute(params);
  return service ? contentMetadata(service) : { title: "Service not found" };
}
export default async function ServicePage({ params }: Props) {
  const service = await serviceForRoute(params);
  if (!service) notFound();
  return (
    <ContentService
      service={service}
      projects={(await getContent()).projects}
      services={(await getContent()).services}
    />
  );
}
