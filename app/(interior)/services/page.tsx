import type { Metadata } from "next";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { PageHeading, ProjectClose } from "@/components/interior/primitives";
import { ServiceIndex } from "@/components/interior/service-index";
import { routes, serviceRoutes } from "@/lib/interior/routes";
import { serviceGroups } from "@/lib/navigation";
import { getContent } from "@/lib/content/repository";
export const metadata: Metadata = {title:"Design Services",description:"Commission a logo, brand kit, illustration, website, game asset, apparel collection or print design.",alternates:{canonical:"/services/"}};
const notes = ["Develop a mark and the visual system around it.","Commission original artwork or build an interactive experience.","Prepare designs for garments, packaging and printed materials."];
export default async function ServicesPage() {
  const { services } = await getContent();
  const groups=serviceGroups.map((group,index)=>({title:group.title,note:notes[index],services:group.services.flatMap(slug=>{
    const service=services.find(item=>item.slug===slug);
    return service ? [{slug,title:service.title,href:serviceRoutes[slug],summary:service.summary,available:true,hero:{
      src:service.hero.smallSrc || service.hero.src,alt:service.hero.alt,width:service.hero.width,height:service.hero.height,surface:"#e7e4d9",
    }}] : [];
  })})).filter(group=>group.services.length);
  return <div className="wi-ink wi-services-page"><div className="wi-wrap">
    <PageHeading ticket={[{label:"Services"}]} title="What do you need made?"><p>Explore the process, the files you receive, and what to bring to the first conversation.</p></PageHeading>
    <ServiceIndex groups={groups}/>
    <nav className="wi-editorial-utility" aria-label="More about the studio">
      <Link href={routes.studio}>Meet Brandon ↗</Link>
      <Link href={routes.capabilities}>Explore capabilities ↗</Link>
    </nav>
    <ProjectClose title="Tell me what you have in mind" /></div></div>;
}
