import { notFound } from "next/navigation";
import { PageHeading, ProjectClose } from "@/components/interior/primitives";
import { contentIsPreview } from "@/lib/content/repository";
import data from "@/content/capabilities.json";
export const metadata={title:"Technical Capabilities",description:"The design and development tools Brandon Francis uses and the files they produce.",alternates:{canonical:"/capabilities/"}};
export default async function CapabilitiesPage(){
  if(!await contentIsPreview() && data.publication!=="approved") notFound();
  return <article className="wi-paper"><div className="wi-wrap"><PageHeading eyebrow="Design and development capabilities" title={data.title} ticket={[{label:"Studio",href:"/studio/"},{label:"Capabilities"}]}><p>{data.intro}</p></PageHeading>
    {data.groups.map(group=><section key={group.title} className="wi-section"><h2>{group.title}</h2><dl className="wi-deliverables">{group.tools.map(tool=><div key={tool.title}><dt>{tool.title}</dt><dd>{tool.description}</dd></div>)}</dl></section>)}
    <ProjectClose title="Bring me your production question" /></div></article>;
}
