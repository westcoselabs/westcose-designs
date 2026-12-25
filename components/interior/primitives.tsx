import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { briefUrl, routes, type ServiceSlug } from "@/lib/interior/routes";
import { introCallHref } from "@/lib/contact";
import { EditorialLines } from "./content-sections";
import { ControlLens } from "@/components/ui/control-lens";

export type TicketTrail = readonly { label: string; href?: string }[];

/** The job ticket: a mono breadcrumb row with a hairline that draws. */
export function JobTicket({
  trail,
  meta,
}: {
  trail: TicketTrail;
  meta?: ReactNode;
}) {
  return (
    <div className="wi-ticket" data-wi-rule>
      <nav aria-label="Breadcrumb" className="wi-ticket__trail">
        <ol>
          <li>
            <Link href={routes.home}>WestCose</Link>
          </li>
          {trail.map((item, index) => (
            <li key={`${item.label}-${index}`}>
              {item.href && index < trail.length - 1 ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                <span aria-current={index === trail.length - 1 ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {meta && <p className="wi-ticket__meta">{meta}</p>}
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  ticket,
  meta,
  children,
}: {
  eyebrow?: string;
  title: string;
  ticket?: TicketTrail;
  meta?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="wi-heading" data-wi-opening>
      {ticket && <JobTicket trail={ticket} meta={meta} />}
      {eyebrow ? <>
        <h1 tabIndex={-1} className="wi-eyebrow">{eyebrow}</h1>
        <div className="wi-display"><EditorialLines text={title} stop /></div>
      </> : <h1 tabIndex={-1} className="wi-display"><EditorialLines text={title} stop /></h1>}
      {children && <div className="wi-lede">{children}</div>}
    </header>
  );
}
export function Action({
  href,
  children,
  secondary = false,
  external = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  external?: boolean;
}) {
  return (
    <Link
      className={`wi-action${secondary ? " wi-action--secondary" : ""}`}
      data-wc-control={secondary ? "secondary" : "primary"}
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      <ControlLens />
      <span>{children}</span>
      {external ? (
        <ArrowUpRight size={21} aria-hidden="true" />
      ) : (
        <ArrowRight size={21} aria-hidden="true" />
      )}
    </Link>
  );
}
export function ProjectClose({
  service,
  title = "Let’s make it unmistakable.",
  detail = "Share the brief. A real person at the studio replies within one business day.",
}: {
  service?: ServiceSlug;
  title?: string;
  detail?: string;
}) {
  return (
    <section className="wi-close" data-wi-rule>
      <div className="wi-close__copy">
        <p className="wi-eyebrow">The next step</p>
        <h2>
          <EditorialLines text={title.replace(/\.$/, "")} stop counter />
        </h2>
        <p className="wi-close__detail" data-wi-reveal>
          {detail}
        </p>
      </div>
      <div className="wi-close__actions" data-wi-reveal>
        <Action href={briefUrl(service)}>Start a project</Action>
        <a className="wi-text-link" href={introCallHref}>
          Book an intro call ↗
        </a>
      </div>
    </section>
  );
}
export function Facts({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  return (
    <dl className="wi-facts" data-wi-rule>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
