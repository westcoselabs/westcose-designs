import { notFound } from "next/navigation";
import { contentIsPreview, getContent, getContentProject } from "@/lib/content/repository";
import { BrandShowcase } from "@/components/interior/brand-showcase";
import { viewerCatalog } from "@/lib/content/portfolio-viewer/catalog";
import { contentMetadata } from "@/lib/content/metadata";

type Props = { params: Promise<{slug: string}> };
async function showcaseProject(params: Props["params"]) {
  // Next can prefix the slug with repeated (.) markers during client navigation.
  const { slug } = await params;
  return getContentProject(slug.replace(/^(?:\(\.\))+/, ""));
}
export async function generateMetadata({params}: Props) {
  const project = await showcaseProject(params);
  return project ? contentMetadata(project) : {};
}
export default async function OpenBrand({params}: Props) {
  const project = await showcaseProject(params);
  if (!project) notFound();
  const [{projects}, preview] = await Promise.all([getContent(), contentIsPreview()]);
  const catalog = viewerCatalog(projects, project, preview && process.env.WESTCOSE_CONTENT_SOURCE !== "sanity");
  return <BrandShowcase slug={project.slug} title={project.title} catalog={catalog} />;
}
