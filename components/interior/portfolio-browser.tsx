"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { audiences, featuredBrands } from "@/lib/interior/audiences";
import { projectUrl, routes, serviceLabels } from "@/lib/interior/routes";
import { filterProjects, type Project } from "@/lib/interior/types";

function BrandCard({project, featured = false}: {project: Project; featured?: boolean}) {
  return <Link prefetch={false} scroll={false} href={projectUrl(project.slug)} className={featured ? "brand-card brand-card--featured" : "brand-card"}
    data-brand={project.slug} onClick={e => {
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      document.querySelector("[data-showcase-origin]")?.removeAttribute("data-showcase-origin");
      e.currentTarget.setAttribute("data-showcase-origin", "");
    }}>
    <span className="brand-card__art" style={{background:project.surface}}><Image unoptimized
      src={featured ? project.hero.src : project.hero.smallSrc || project.hero.src} alt={project.hero.alt}
      width={project.hero.width} height={project.hero.height} priority={featured && project.slug === featuredBrands[0]} /></span>
    <span className="brand-card__caption"><span><strong>{project.title}</strong><small>{project.role}</small></span><ArrowUpRight aria-hidden="true" /></span>
  </Link>;
}
export function PortfolioBrowser({projects,filters}:{projects: readonly Project[]; filters: Record<string,string>}) {
  const router = useRouter();
  const {service="",industry="",audience="",brand=""} = filters;
  const found = filterProjects(projects,service,industry).filter(p =>
    (!audience || p.audiences?.includes(audience)) && (!brand || p.slug === brand));
  const filtered = Boolean(service || audience || brand || industry);
  return <div className="work-archive wi-ink"><div className="work-archive__wrap">
    <header className="work-archive__intro"><h1 tabIndex={-1}>Selected work</h1><p>Brand identities, illustrated collections and artwork for playable worlds. Designed by Brandon Francis.</p></header>
    {!filtered && <section className="work-features" aria-label="Featured work">{featuredBrands.map(slug => {
      const p=projects.find(item=>item.slug===slug);return p ? <BrandCard key={slug} project={p} featured /> : null;
    })}</section>}
    <section id="brands" aria-labelledby="brands-title"><header className="brand-directory__heading"><h2 id="brands-title">The brand archive</h2><span role="status">{found.length} {found.length===1?"project":"projects"}</span></header>
      <form key={JSON.stringify(filters)} className="brand-filters" action={routes.work} method="get" onSubmit={e=>{
        e.preventDefault(); const query=new URLSearchParams();
        for(const [k,v] of new FormData(e.currentTarget)) if(typeof v==="string" && v) query.set(k,v);
        router.push(routes.work+(query.size?"?"+query:""),{scroll:false});
      }}>
        <label>Brand<select name="brand" defaultValue={brand} onChange={e=>e.currentTarget.form?.requestSubmit()}><option value="">All brands</option>{[...projects].sort((a,b)=>a.title.localeCompare(b.title)).map(p=><option value={p.slug} key={p.slug}>{p.title}</option>)}</select></label>
        <label>Discipline<select name="service" defaultValue={service} onChange={e=>e.currentTarget.form?.requestSubmit()}><option value="">All disciplines</option>{Object.entries(serviceLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <label>Audience<select name="audience" defaultValue={audience} onChange={e=>e.currentTarget.form?.requestSubmit()}><option value="">All audiences</option>{Object.entries(audiences).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <noscript><button type="submit">Apply filters</button></noscript>
        {filtered && <Link href={routes.work} scroll={false}>Clear filters</Link>}
      </form>
      <div className="brand-directory">{found.map(p=><BrandCard key={p.slug} project={p}/>)}</div>
      {!found.length && <p className="wi-empty">No matching work. Choose a different brand, discipline, or audience.</p>}
    </section>
  </div></div>;
}
