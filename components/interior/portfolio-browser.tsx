"use client";

import Image from "next/image";
import Link from "next/link";
import { TransitionLink } from "@/components/navigation/page-transition";
import { createElement, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookmarkSimple, CaretDown, FileText, GameController,
  Globe, List, MagnifyingGlass, Package, PencilSimple, PenNib, Printer, Rows, Shapes,
  Sparkle, SquaresFour, Stack, TShirt, X,
} from "@phosphor-icons/react";
import type { PortfolioData } from "@/lib/interior/portfolio-types";
import { audiences } from "@/lib/interior/audiences";
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";
import { projectUrl, routes, serviceLabels, type ServiceSlug } from "@/lib/interior/routes";

type Card = PortfolioData["cards"][number];
type Filters = Record<string, string>;
const storageKey = "westcose.savedProjects";
const lens = createElement("wc-menu-lens", { "aria-hidden": true });
type Discipline = ServiceSlug | "flyers";
const disciplines = {
  "logo-design": PenNib, "brand-identity": Shapes, illustration: PencilSimple,
  "apparel-merchandise": TShirt, "packaging-labels": Package, flyers: FileText, "print-design": Printer,
  "web-interface": Globe, "game-artwork": GameController,
} satisfies Record<Discipline, typeof PenNib>;
const labels = { ...serviceLabels, "print-design": "Print Design", flyers: "Flyers" };
const inDiscipline = (card: Card, key: string) =>
  key === "flyers" ? card.flyer : card.services.some(service => service === key);
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");

function markOrigin(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  document.querySelector("[data-showcase-origin]")?.removeAttribute("data-showcase-origin");
  event.currentTarget.setAttribute("data-showcase-origin", event.detail === 0 ? "keyboard" : "pointer");
}

function Spotlight({ items }: { items: PortfolioData["spotlights"] }) {
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = items[index] ?? items[0];
  if (!slide) return null;
  function step(delta: number) {
    setIndex(i => (i + delta + items.length) % items.length);
  }
  return (
    <section className="pf-spot" aria-label="Project spotlight" aria-roledescription="carousel"
      data-scene={slide.slug} style={{ "--scene": slide.tone } as CSSProperties}
      onTouchStart={e => {
        const point = e.touches[0];
        touch.current = e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={e => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
      }}>
      <div className="pf-scene" key={slide.slug}>
        {slide.application && <div className="pf-application">
          <Image src={slide.application} alt={slide.applicationAlt ?? ""} fill unoptimized priority />
        </div>}
        <div className="pf-original">
          <Image src={slide.src} alt={slide.alt} fill unoptimized priority />
        </div>
      </div>
      <div className="pf-lede">
        <h2 className="pf-kicker"><Sparkle weight="fill" aria-hidden />Project spotlight</h2>
        <div aria-live="polite" aria-atomic="true">
          <div className="pf-slide-title">{slide.title}</div>
          <p>{slide.client} <span>/</span> {slide.caption}</p>
        </div>
        <Link prefetch={false} scroll={false} href={projectUrl(slide.slug)} onClick={markOrigin}
          aria-label={"View project " + slide.title}>
          <span data-wc-control="primary">{lens}View project <ArrowUpRight aria-hidden /></span>
        </Link>
      </div>
      {items.length > 1 && (
        <div className="pf-paging pf-glass">
          {lens}
          <button aria-label="Previous spotlight" onClick={() => step(-1)}><ArrowLeft /></button>
          {items.map((item, i) => (
            <button key={item.slug} className="pf-preview" aria-label={"Show " + item.title}
              aria-pressed={i === index} onClick={() => setIndex(i)}>
              <Image src={item.thumbnail} width={48} height={48} alt="" unoptimized />
            </button>
          ))}
          <button aria-label="Next spotlight" onClick={() => step(1)}><ArrowRight /></button>
        </div>
      )}
    </section>
  );
}

function ProjectCard({ card, saved, toggle }: { card: Card; saved: boolean; toggle: () => void }) {
  return (
    <article className="pf-project">
      <Link prefetch={false} scroll={false} href={projectUrl(card.targetSlug ?? card.slug) + (card.chapter ? "#" + card.chapter : "")} className="brand-card"
        data-brand={card.slug} onClick={markOrigin}>
        <span className="pf-tile" style={{ backgroundColor: card.background }}>
          <Image unoptimized src={card.src} alt="" width={640} height={640} />
        </span>
        <span className="pf-copy">
          <strong>{card.title}</strong>
          <small>{card.client !== card.title && <>{card.client} · </>}{card.caption}</small>
          <span data-studio={card.studio}>{card.studio ? "Studio" : "Client"}</span>
        </span>
      </Link>
      <button className="pf-save" aria-label={"Save " + card.title} aria-pressed={saved} onClick={toggle}>
        <BookmarkSimple weight={saved ? "fill" : "regular"} />
      </button>
    </article>
  );
}

function archiveUrl(filters: Filters) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
  return routes.work + (query.size ? "?" + query : "");
}

export function PortfolioBrowser({ cards, spotlights, filters, reviewHref, inquiry = routes.brief }: PortfolioData & { filters: Filters; inquiry?: string }) {
  const [current, setCurrent] = useState(filters);
  const [saved, setSaved] = useState<string[]>([]);
  const search = useRef<HTMLInputElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const unlock = useRef<(() => void) | null>(null);
  const { q = "", service = "", audience = "", brand, industry, collection = "", sort, view } = current;
  const list = view === "list";
  const filtered = !!(q || service || audience || brand || industry || collection);
  const recent = cards.filter(card => card.recent).length;
  const library = [
    { value: "", label: "All work", count: cards.length, Icon: SquaresFour },
    ...(recent ? [
      { value: "recent", label: "New work", count: recent, Icon: Sparkle },
      { value: "curated", label: "Curated archive", count: cards.length - recent, Icon: Stack },
    ] : []),
    { value: "saved", label: "Saved", count: saved.length, Icon: BookmarkSimple },
  ];

  useEffect(() => {
    function readSaved() {
      try {
        const data: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (Array.isArray(data)) {
          // The old collection bookmark follows its original lead illustration.
          if (data.includes("westcose-illustration")) data.push("low-tide-high-risk");
          setSaved(cards.filter(card => data.includes(card.slug) || card.memberSlugs?.some(slug => data.includes(slug))).map(card => card.slug));
        }
      } catch { /* Storage may be disabled. Saved work still functions in this tab. */ }
    }
    function shortcut(event: KeyboardEvent) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey ||
        document.querySelector("dialog[open]") ||
        (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]"))) return;
      event.preventDefault();
      search.current?.focus();
    }
    function restore() {
      if (window.location.pathname === routes.work)
        setCurrent(Object.fromEntries(new URLSearchParams(window.location.search)));
    }
    function closeDrawer() { drawer.current?.close(); }
    const wide = matchMedia("(width > 980px) and (height > 580px)");
    wide.addEventListener("change", closeDrawer);
    readSaved();
    window.addEventListener("storage", readSaved);
    window.addEventListener("popstate", restore);
    window.addEventListener("keydown", shortcut);
    return () => {
      unlock.current?.();
      wide.removeEventListener("change", closeDrawer);
      window.removeEventListener("storage", readSaved);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("keydown", shortcut);
    };
  }, [cards]);

  function toggle(slug: string) {
    const next = saved.includes(slug) ? saved.filter(s => s !== slug) : [...saved, slug];
    setSaved(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Session only. */ }
  }

  function update(changes: Filters, reset = false) {
    const next = reset ? changes : { ...current, ...changes };
    setCurrent(next);
    const url = archiveUrl(next);
    if (url !== location.pathname + location.search) {
      if ("q" in changes) history.replaceState(null, "", url);
      else history.pushState(null, "", url);
    }
    if (reset || "service" in changes || "collection" in changes) {
      drawer.current?.close();
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  const matches = cards.filter(card => {
    if (service && !inDiscipline(card, service)) return false;
    if (audience && !card.audiences.includes(audience)) return false;
    if (brand && card.slug !== brand && card.parent !== brand && !card.memberSlugs?.includes(brand) &&
        !(brand === "westcose-illustration" && card.studio && card.slug !== "westcose-world")) return false;
    if (industry && card.industry !== industry) return false;
    if (collection === "recent" && !card.recent || collection === "curated" && card.recent) return false;
    if (collection === "saved" && !saved.includes(card.slug)) return false;
    const keywords = normalize([card.client, card.title, card.slug, card.caption, card.keywords,
      card.flyer ? "Flyers" : "", ...card.services.map(key => serviceLabels[key])].join(" "));
    return q.trim().split(/\s+/).every(word => keywords.includes(normalize(word)));
  });
  if (sort === "az" || sort === "za")
    matches.sort((a, b) => a.title.localeCompare(b.title) * (sort === "az" ? 1 : -1));
  const heading = library.find(item => item.value === collection)?.label ?? "All work";
  const serviceName = Object.hasOwn(labels, service) ? labels[service as Discipline] : "";
  const navigation = (
    <>
      <nav aria-label="Library">
        <div className="pf-filter-label">Library</div>
        {library.map(({ value, label, count, Icon }) => (
          <button key={value} aria-pressed={collection === value}
            onClick={() => update({ view, sort, collection: value }, true)}>
            <Icon aria-hidden />{label}<small>{count}</small>
          </button>
        ))}
      </nav>
      <nav aria-label="Disciplines">
        <div className="pf-filter-label">Disciplines</div>
        {(Object.keys(disciplines) as Discipline[]).map(key => {
          const Icon = disciplines[key];
          const count = cards.filter(card => inDiscipline(card, key)).length;
          return count > 0 && (
            <button key={key} aria-pressed={key === service}
              onClick={() => update({ service: key === service ? "" : key })}>
              <Icon aria-hidden />{labels[key]}<small>{count}</small>
            </button>
          );
        })}
      </nav>
    </>
  );

  return (
    <div className="pf wi-ink">
      <div className="pf-shell">
        <aside className="pf-nav pf-glass" aria-label="Portfolio filters">{lens}{navigation}</aside>
        <dialog ref={drawer} id="pf-menu" className="pf-nav pf-drawer pf-glass" data-lenis-prevent aria-labelledby="pf-menu-title"
          onClick={e => { if (e.target === drawer.current) drawer.current.close(); }}
          onClose={() => { unlock.current?.(); unlock.current = null; }}>
          {lens}
          <header className="pf-drawer-head">
            <h2 id="pf-menu-title">Browse projects</h2>
            <button className="pf-close" aria-label="Close menu" onClick={() => drawer.current?.close()}><X aria-hidden /></button>
          </header>
          <div className="pf-drawer-body">
            {navigation}
          </div>
        </dialog>
        <div className="pf-content">
          <header className="pf-top">
            <div className="pf-page-title">
              <h1 className="pf-kicker" tabIndex={-1}>Graphic design portfolio</h1>
              <p>Portfolio</p>
            </div>
            <button className="pf-open pf-glass" aria-haspopup="dialog" aria-controls="pf-menu" onClick={() => {
              unlock.current = lockInteractionScroll();
              drawer.current?.showModal();
            }}>{lens}<List aria-hidden weight="bold" />Menu</button>
            <label className="pf-search pf-glass">{lens}
              <MagnifyingGlass aria-hidden />
              <input ref={search} type="search" placeholder="Search projects" aria-label="Search projects" name="q" form="pf-filter"
                value={q} onChange={e => update({ q: e.target.value })} />
              <kbd aria-hidden>/</kbd>
            </label>
          </header>
          {!filtered && <Spotlight items={spotlights} />}
          <section id="brands" aria-labelledby="brands-title">
            <div className="pf-tools">
              <h2 id="brands-title" aria-live="polite">
                {serviceName && !collection ? serviceName : heading} <small>{matches.length}</small>
              </h2>
              <form className="pf-glass" id="pf-filter" action={routes.work} method="get" onSubmit={e => e.preventDefault()}>
                {lens}
                <noscript>
                  <style>{".pf .pf-nav,.pf .pf-open,.pf .pf-save,.pf .pf-views,.pf .pf-paging,.pf-search kbd{display:none}.pf .pf-shell{display:block}.pf .pf-tools form{flex-wrap:wrap}"}</style>
                  <select name="service" aria-label="Discipline" defaultValue={service}>
                    <option value="">All disciplines</option>
                    {Object.entries(labels).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
                  </select>
                  <button type="submit">Apply filters</button>
                </noscript>
                <label>
                  <select aria-label="Audience" name="audience" value={audience}
                    onChange={e => update({ audience: e.target.value })}>
                    <option value="">All audiences</option>
                    {Object.entries(audiences).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                  </select>
                  <CaretDown aria-hidden />
                </label>
                <label>
                  <select aria-label="Sort projects" name="sort" value={sort ?? ""} onChange={e => update({ sort: e.target.value })}>
                    <option value="">Featured first</option>
                    <option value="az">Name A–Z</option>
                    <option value="za">Name Z–A</option>
                  </select>
                  <CaretDown aria-hidden />
                </label>
              </form>
              <div className="pf-views pf-glass">{lens}
                <button aria-label="Grid view" aria-pressed={!list} onClick={() => update({ view: "" })}><SquaresFour /></button>
                <button aria-label="List view" aria-pressed={list} onClick={() => update({ view: "list" })}><Rows /></button>
              </div>
            </div>
            {filtered && (
              <div className="pf-active">
                {service && collection && <span>{serviceName}</span>}
                {audience && <span>{Object.hasOwn(audiences, audience) ? audiences[audience as keyof typeof audiences] : audience}</span>}
                {industry && <span>{industry.replaceAll("-", " ")}</span>}
                {brand && <span>{cards.find(c => c.slug === brand || c.memberSlugs?.includes(brand))?.client || brand}</span>}
                <a href={routes.work} onClick={e => { e.preventDefault(); update({ view, sort }, true); }}>
                  <X aria-hidden />Clear filters
                </a>
              </div>
            )}
            <div className="brand-directory" data-list={list} data-discipline={service}>
              {matches.map(card => (
                <ProjectCard key={card.slug} card={card} saved={saved.includes(card.slug)} toggle={() => toggle(card.slug)} />
              ))}
            </div>
            {!matches.length && <div className="pf-empty">
              {collection === "saved" && !saved.length ? (
                <><BookmarkSimple /><h3>No saved projects yet.</h3><p>Use the bookmark on a project to save it in this browser.</p></>
              ) : (
                <><MagnifyingGlass /><h3>No matching work.</h3><p>Try a different name, discipline or audience.</p></>
              )}
            </div>}
          </section>
          <div className="pf-end">
            {reviewHref && <a href={reviewHref}>Review remaining work <ArrowUpRight aria-hidden /></a>}
            <TransitionLink href={routes.services} data-wc-control="secondary">{lens}Explore services <ArrowUpRight aria-hidden /></TransitionLink>
            <TransitionLink href={inquiry} data-wc-control="primary">{lens}Start a project <ArrowUpRight aria-hidden /></TransitionLink>
          </div>
        </div>
      </div>
    </div>
  );
}
