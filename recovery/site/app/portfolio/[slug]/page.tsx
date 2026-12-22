import { getProject, projectMetadata, ProjectStory, type ProjectProps } from "@/story";
import { projects } from "@/catalog";

export const dynamicParams = false;
export function generateStaticParams() { return projects.map(({slug})=>({slug})); }
export const generateMetadata = projectMetadata;
export default async function Project({params}:ProjectProps) {
  return <ProjectStory project={getProject((await params).slug)} />;
}
