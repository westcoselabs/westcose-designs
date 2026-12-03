import type { ContentProject, ContentService as Service } from "@/lib/content/model";
import { briefUrl, routes, serviceRoutes } from "@/lib/interior/routes";
import { Artwork } from "./artwork";
import { Action, JobTicket, ProjectClose } from "./primitives";
import { ContentSections } from "./content-sections";
import { RelatedContent } from "./related-content";
import { StructuredData } from "./structured-data";
import { contentStructuredData } from "@/lib/seo/structured-data";

export function ContentService({service,projects,services}:{service:Service;projects:ContentProject[];services:Service[]}) {
  const web=service.slug==="web-interface";
  return <article className={"wi-paper wi-service-detail wi-service-detail--"+service.composition}>
    <StructuredData data={contentStructuredData(service)}/>
    <div className="wi-service-cover wi-opening-stage" data-nav-surface="light"><header className="wi-service-opening wi-wrap">
      <div><JobTicket trail={[{label:"Services",href:routes.services},{label:service.title}]}/>
        <h1 tabIndex={-1}>{service.title}</h1><p className="wi-lede">{service.opening.intro}</p>
        <div className="wi-opening-actions"><Action href={web?"https://westcoselabs.com/projects":briefUrl(service.slug)} external={web}>{web?"Visit the Labs portfolio":"Start a project"}</Action><a className="wi-text-link" href="#handoff">What you receive ↓</a></div>
      </div><Artwork artwork={service.hero} priority /></header></div>
    <ContentSections sections={service.sections} projects={projects} path={serviceRoutes[service.slug]} service/>
    <div className="wi-wrap"><RelatedContent title="Related services" links={service.relatedServices.flatMap(slug=>{
      const related=services.find(item=>item.slug===slug);return related?[{title:related.title,href:serviceRoutes[slug]}]:[];
    })}/><ProjectClose service={service.slug} title={service.close.title} detail="Send the project details and any artwork you already have."/></div>
  </article>;
}
