import Image from "next/image";
import Link from "next/link";
import { art, projects } from "./catalog";
import { emailHref, studioContact } from "@/lib/contact";

export function Selected({slugs}:{slugs:string[]}){
  return <section className="rc-paper"><div className="rc-wrap">
    <h2 className="rc-label">Selected design projects</h2>
    <div className="rc-row"><p className="rc-medium">Made by WestCose.</p><Link href="/portfolio/">All 27 projects ↗</Link></div>
    <div className="rc-cards">{slugs.map(slug=>{
      const project=projects.find(p=>p.slug===slug)!;
      const img=art(slug);
      return <Link href={"/portfolio/"+slug+"/"} key={slug}>
        <div style={{backgroundColor:project.surface}}><Image loading="lazy" src={img.smallSrc??img.src} alt={img.alt} width={img.width} height={img.height}/></div>
        <strong>{project.title} ↗</strong><small>{project.role}</small>
      </Link>;
    })}</div>
  </div></section>;
}
export function Reach(){
  return <div className="rc-actions">
    <a className="rc-btn" href={emailHref}>{studioContact.email} ↗</a>
    <a href={"tel:"+studioContact.dial}>Call {studioContact.phone}</a>
    <a href={"sms:"+studioContact.dial}>Send a text</a>
  </div>;
}
export function Close(){
  return <section className="rc-wrap rc-close">
    <h2 className="rc-label">Online design studio · Bakersfield & nationwide</h2>
    <p className="rc-medium">Tell me what you have in mind.</p>
    <p className="rc-lead">I’m Brandon Francis. Send me a few details about what you need, where it will be used and when you need it. We can work together entirely online.</p>
    <Reach/>
  </section>;
}
