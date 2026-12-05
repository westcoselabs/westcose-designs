import { notFound } from "next/navigation";
import { getContentProject } from "@/lib/content/repository";
import { BrandShowcase } from "@/components/interior/brand-showcase";
import { ContentProject } from "@/components/interior/content-project";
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
  return <BrandShowcase key={project.slug} title={project.title}><ContentProject project={project} /></BrandShowcase>;
}
