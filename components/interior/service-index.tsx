"use client";
import Image from "next/image";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { ArrowUpRight } from "@phosphor-icons/react";
import { useState } from "react";
import { EditorialLines } from "./lines";

export type ServiceIndexEntry = {
  slug: string; title: string; href: string; summary: string; available: boolean;
  hero?: { src: string; alt: string; width: number; height: number; surface?: string };
};
export type ServiceIndexGroup = { title: string; note: string; services: ServiceIndexEntry[] };

function ServiceGroup({ group, index, offset }: { group: ServiceIndexGroup; index: number; offset: number }) {
  const [active, setActive] = useState(group.services[0]?.slug);
  const selected = group.services.find(service => service.slug === active) || group.services[0];
  return <section className="wi-service-index__group">
    <div className="wi-service-index__intro">
      <h2><small>0{index + 1} / {group.services.length} services</small><EditorialLines text={group.title} stop /></h2>
      <p>{group.note}</p>
      {selected?.hero && <figure className="wi-service-index__preview">
        <div style={{ background: selected.hero.surface }}><Image src={selected.hero.src} alt={selected.hero.alt} width={selected.hero.width} height={selected.hero.height} sizes="(max-width: 760px) 90vw, 400px" unoptimized /></div>
        <figcaption>{selected.title}</figcaption>
      </figure>}
    </div>
    <div className="wi-service-index__list">
      {group.services.map((service, serviceIndex) => <Link className="wi-service-index__row" key={service.slug} href={service.href} aria-label={service.available ? service.title : "Discuss " + service.title} onPointerEnter={() => setActive(service.slug)} onFocus={() => setActive(service.slug)} data-active={active === service.slug || undefined}>
        <span aria-hidden="true">{String(offset + serviceIndex + 1).padStart(2, "0")}</span>
        <span><strong>{service.title}</strong><small>{service.summary}</small></span>
        <ArrowUpRight size={22} aria-hidden="true" />
        {service.hero && <span className="wi-service-index__inline" aria-hidden="true" style={{ background: service.hero.surface }}><Image src={service.hero.src} alt="" width={service.hero.width} height={service.hero.height} sizes="90vw" unoptimized /></span>}
      </Link>)}
    </div>
  </section>;
}
export function ServiceIndex({ groups }: { groups: ServiceIndexGroup[] }) {
  return <div className="wi-service-index">{groups.map((group, index) => <ServiceGroup key={group.title} group={group} index={index} offset={groups.slice(0, index).reduce((sum, previous) => sum + previous.services.length, 0)} />)}</div>;
}

