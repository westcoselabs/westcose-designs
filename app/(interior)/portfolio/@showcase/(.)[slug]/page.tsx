import { notFound } from "next/navigation";
import { getContentProject } from "@/lib/content/repository";
import { BrandShowcase } from "@/components/interior/brand-showcase";
import { ContentProject } from "@/components/interior/content-project";
import { contentMetadata } from "@/lib/content/metadata";

type Props = { params: Promise<{slug: string}> };
export async function generateMetadata({params}: Props) {
  const project = await getContentProject((await params).slug);
  return project ? contentMetadata(project) : {};
}
export default async function OpenBrand({params}: Props) {
  const project = await getContentProject((await params).slug);
  if (!project) notFound();
  return <BrandShowcase key={project.slug} title={project.title}><ContentProject project={project} /></BrandShowcase>;
}
