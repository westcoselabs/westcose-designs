import { BrandShowcase } from "@/components/interior/brand-showcase";
import { getProject, projectMetadata, ProjectStory, type ProjectProps } from "@/story";
export const generateMetadata = projectMetadata;
export default async function OpenStory({params}:ProjectProps) {
  const project=getProject((await params).slug);
  return <BrandShowcase key={project.slug} title={project.title}><ProjectStory project={project} /></BrandShowcase>;
}
