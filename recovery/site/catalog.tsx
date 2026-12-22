import type { Metadata } from "next";
import data from "@/content/approved.json";
import type { ContentProject } from "@/lib/content/model";
import type { PortfolioData } from "@/lib/interior/portfolio-types";
import { StructuredData } from "@/components/interior/structured-data";
import { absoluteUrl } from "@/lib/seo/site";
import { organizationData } from "@/lib/seo/structured-data";

export const projects = data.projects as ContentProject[];
export const directory = data.directory as PortfolioData;

type Page = {name:string; title:string; description:string; service?:string; image?:string};
export const pages:Record<string,Page> = {
  "/": { name:"Home",title:"Graphic Design & Branding in Bakersfield, CA",
    description:"Work with Brandon Francis on a logo, brand identity, illustration, apparel graphic or website. WestCose Designs serves Bakersfield and clients across the US online.",
    image:"/experience/hero/molten/coast.webp" },
  "/services/": { name:"Services",title:"Graphic Design Services in Bakersfield, CA",
    description:"Explore logo design, identity, illustration, websites, packaging and print. See what to bring to your first conversation with WestCose Designs." },
  "/logo-design/": { name:"Logo Design", title:"Custom Logo Design in Bakersfield, CA",
    description:"See logo sketches, identity systems and applications for Bakersfield businesses. Get a distinctive mark with vector and web files for signs, apparel and screens.",
    service:"Logo design",image:art("greenfield").src },
  "/illustration-design/": { name:"Illustration",title:"Custom Illustration & Apparel Artwork",
    description:"Commission a custom shirt graphic, character or poster. Explore WestCose illustration work and the steps from initial sketch to print-ready art in Bakersfield.",
    service:"Custom illustration", image:art("mnt").src },
  "/website-design/": { name:"Web Design",title:"Website Design in Bakersfield, CA",
    description:"Plan a mobile-friendly website for your Bakersfield business. Explore the Simply Decorated project and talk with Brandon at WestCose Labs about design and development.",
    service:"Website design",image:art("simply-decorated",true).src },
  "/portfolio/": { name:"Work",title:"Graphic Design Portfolio",
    description:"Browse 27 design projects by Brandon Francis, from school identities and golf apparel to hand-drawn characters, website design and game artwork.",
    image:art("westcose-world").src },
  "/contact-us/": { name:"Contact",title:"Contact Brandon Francis for Graphic Design",
    description:"Email, call or text WestCose Designs to discuss your design project, timing and budget. Serving Bakersfield and clients nationwide online." },
  "/shop/": { name:"Shop",title:"WestCose Shop & Previous Orders",
    description:"Find help with past WestCose apparel orders or explore original WestCose graphics and request custom artwork for your next shirt or cap." },
  "/return-policy/": { name:"Past orders",title:"Previous Orders & Return Questions",
    description:"Contact WestCose Designs with your order reference for help with an earlier purchase." },
  "/privacy-policy/": { name:"Privacy",title:"Website Privacy & Saved Projects",
    description:"Learn how WestCose Designs handles project inquiries, website requests, saved portfolio selections and links to other websites." },
};

export function art(slug:string,website=false){
  const p=projects.find(p=>p.slug===slug)!;
  const section=p.sections.find(s=>s.id==="piece-simply-decorated-website");
  return website && section?.type==="gallery" ? section.items[0].artwork : p.hero;
}
export function pageMeta(path:string,name:string,description:string,image?:string):Metadata {
  const title=name+" | WestCose Designs";
  return {title:{absolute:title},description,alternates:{canonical:absoluteUrl(path)},
    robots:{index:path!=="/return-policy/",follow:true},
    openGraph:{title,description,type:"website",url:absoluteUrl(path),siteName:"WestCose Designs",
      images:[absoluteUrl(image??"/experience/hero/molten/coast.webp")]},
  };
}
export function metadataFor(path:string){
  const info=pages[path];
  return pageMeta(path,info.title,info.description,info.image);
}
export function Trail({path,project}:{path:string;project?:string}){
  const info=pages[path];
  const list=[["Home","/"]];
  if(project) list.push(["Work","/portfolio/"]);
  if(info?.service)list.push(["Services","/services/"]);
  if(path!=="/")list.push([project??info.name,path]);
  return <>
    {list.length>1&&<StructuredData data={{"@context":"https://schema.org","@type":"BreadcrumbList",
      itemListElement:list.map(([name,item],i)=>({"@type":"ListItem",name,position:i+1,item:absoluteUrl(item)}))}}/>}
    {info?.service&&<StructuredData data={{"@context":"https://schema.org","@type":"Service",
      name:info.service,serviceType:info.service,url:absoluteUrl(path),description:info.description,
      areaServed:["Bakersfield, California","United States"],provider:{"@id":organizationData["@id"]}}}/>}
  </>;
}
