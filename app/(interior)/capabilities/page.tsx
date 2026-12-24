import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
} from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { Workbench } from "@/components/interior/capabilities/workbench";
import { Dials } from "@/components/interior/capabilities/dials";
import {
  services,
  shelves,
  tools,
} from "@/components/interior/capabilities/content.json";
import { contentIsPreview } from "@/lib/content/repository";
import { routes, serviceRoutes, type ServiceSlug } from "@/lib/interior/routes";
import data from "@/content/capabilities.json";
import "@/styles/capabilities.css";

export const metadata: Metadata = {
  title: "Design and Technical Capabilities",
  description:
    "Logos, illustration, apparel, packaging, print, websites and game artwork, and the programs Brandon Francis makes them in.",
  alternates: { canonical: routes.capabilities },
};

const art = "/experience/capabilities/";

function ServiceFigure({
  service,
  decorative = false,
}: {
  service: (typeof services)[number];
  decorative?: boolean;
}) {
  return (
    <figure
      style={service.style as CSSProperties}
      aria-hidden={decorative || undefined}
    >
      <Image
        fill
        unoptimized
        src={service.src}
        loading="lazy"
        alt={decorative ? "" : service.alt}
      />
      <figcaption className="mono">{service.caption}</figcaption>
    </figure>
  );
}

export default async function CapabilitiesPage() {
  if (!(await contentIsPreview()) && data.publication !== "approved")
    notFound();
  return (
    <Workbench>
      <section className="make" id="make" aria-label="One logo, seven ways">
        <div className="pin">
          <div className="band" data-host="logo">
            <Image
              unoptimized
              className="still"
              src={art + "all.webp"}
              width={1440}
              height={560}
              fetchPriority="high"
              alt="The WestCose logo in pencil, vector outlines, neon, four-color ink, embroidery, polished metal and code"
            />
            <span className="hint mono" aria-hidden="true" />
          </div>
          <nav className="tabs mono" aria-label="Choose a program">
            {tools.map((tool, i) => (
              <a key={tool.id} href={"#" + tool.id}>
                <Image
                  unoptimized
                  src={art + "tab-" + i + ".webp"}
                  width={132}
                  height={102}
                  alt=""
                />
                <span>{tool.name}</span>
              </a>
            ))}
          </nav>
          <div className="desk">
            <div className="say opening on">
              <div>
                <span className="where mono">Capabilities</span>
                <h1>
                  I can make <em>that.</em>
                </h1>
              </div>
              <div>
                <p>
                  I draw it, build it and get it ready to print, stitch or ship.
                  That’s my own logo up there, made seven ways.
                </p>
                <div className="actions">
                  <a className="cta" href="#procreate">
                    Watch it change <ArrowDown className="icon" />
                  </a>
                  <a className="link" href="#services">
                    See services
                  </a>
                </div>
              </div>
            </div>
            {tools.map((tool, i) => (
              <article className="say tool" id={tool.id} key={tool.id}>
                <Image
                  unoptimized
                  width={1000}
                  height={420}
                  className="still"
                  loading="lazy"
                  src={art + i + ".webp"}
                  alt={tool.alt}
                />
                <h2>
                  {tool.name}
                  <i>.</i>
                </h2>
                <div>
                  <p>{tool.description}</p>
                  <ul className="uses mono">
                    {tool.uses.map((use) => (
                      <li key={use}>{use}</li>
                    ))}
                  </ul>
                </div>
                <Dials tool={tool.id} />
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="hire" id="services">
        <h2>
          What you can <em>hire me for.</em>
        </h2>
        <ol className="jobs">
          {services.map((service) => (
            <li className="job" key={service.service}>
              <ServiceFigure service={service} />
              <h3>
                <Link href={serviceRoutes[service.service as ServiceSlug]}>
                  {service.title} <ArrowUpRight className="icon" />
                </Link>
              </h3>
              <p>{service.description}</p>
              <dl>
                <dt className="mono">You get</dt>
                <dd>{service.deliverables}</dd>
                <dt className="mono">Made in</dt>
                <dd>{service.tools}</dd>
              </dl>
            </li>
          ))}
        </ol>
        <div className="shelf" aria-hidden="true">
          <div>
            {services.map((service) => (
              <ServiceFigure
                key={service.service}
                service={service}
                decorative
              />
            ))}
          </div>
        </div>
      </section>
      <section className="fluent" id="programs">
        <header>
          <h2>
            What I’m <em>fluent in.</em>
          </h2>
          <p>
            There are more than <strong>1,600 Illustrator files</strong> in my
            archive. Here’s the rest of what I work in, and what I use it for.
          </p>
        </header>
        <div className="shelves">
          {shelves.map((shelf) => (
            <div key={shelf.title}>
              <h3 className="mono">{shelf.title}</h3>
              <ul>
                {shelf.items.map((item) => (
                  <li key={item.name}>
                    {item.href ? (
                      <a href={item.href}>
                        <span>{item.name}</span> <ArrowUp className="icon" />
                      </a>
                    ) : (
                      <b>{item.name}</b>
                    )}
                    <p>{item.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section className="yours" id="yours">
        <div className="band" data-host="name" />
        <div className="ask">
          <h2>
            Now try <em>yours.</em>
          </h2>
          <div>
            <label className="mono" htmlFor="who">
              Type your name or your company’s
            </label>
            <input
              id="who"
              maxLength={18}
              autoComplete="off"
              spellCheck={false}
              placeholder="Your Name"
            />
            <p>
              That’s a stock script font so you can play with it. Yours would be
              drawn from scratch.
            </p>
            <div className="actions">
              <Link className="cta" href={routes.brief}>
                Start a project <ArrowUpRight className="icon" />
              </Link>
              <Link className="link" href={routes.work}>
                See finished work <ArrowUpRight className="icon" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Workbench>
  );
}
