"use client";
/* eslint-disable @next/next/no-img-element -- The viewer animates these image layers and supplies its own small and full-resolution sources. */
import { useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { usePageLink } from "@/components/navigation/page-transition";
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";
import type { ViewerCatalog } from "@/lib/content/portfolio-viewer/catalog";
import { projectUrl } from "@/lib/interior/routes";
import { mountViewer } from "./portfolio-viewer/viewer.mjs";
import "@/styles/portfolio-viewer.css";
import "@/styles/portfolio-chapters.css";

export function BrandShowcase({
  slug,
  title,
  catalog,
}: {
  slug: string;
  title: string;
  catalog: ViewerCatalog;
}) {
  const router = useRouter();
  const followLink = usePageLink();
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const bySlug = new Map(
      catalog.projects.map((project) => [project.slug, project]),
    );
    const cards = document.querySelectorAll<HTMLElement>(
      ".brand-directory [data-brand]",
    );
    // A search, discipline, or saved collection sets the order of the project arrows.
    const slugs = new Set(Array.from(cards, (card) => card.dataset.brand!));
    slugs.add(slug);
    const siblings = catalog.projects.filter(p => p.related?.length);
    const projects = [...slugs].flatMap((key) =>
      bySlug.has(key) ? [bySlug.get(key)!] : [],
    );
    const restored = location.pathname.split("/").filter(Boolean).pop() ?? slug;
    const unlock = lockInteractionScroll();
    const unmount = mountViewer(
      dialogRef.current!,
      { ...catalog, projects, siblings },
      slugs.has(restored) ? restored : slug,
      () => router.back(),
      (nextSlug) => {
        // All pieces share one gallery history entry. A reload opens the canonical project page.
        window.history.replaceState(null, "", projectUrl(nextSlug));
        document.title = bySlug.get(nextSlug)!.title + " | WestCose Designs";
      },
    );
    return () => {
      unmount();
      unlock();
    };
  }, [catalog, router, slug]);
  return (
    <dialog
      className="brand-viewer"
      ref={dialogRef}
      aria-label={title + " showcase"}
      onClick={followLink}
      data-lenis-prevent
    >
      <div className="veil"></div>
      <div className="sheet">
        <div className="scroller" data-lenis-prevent>
          <div className="story"></div>
        </div>
        <div className="over" aria-hidden="true"></div>
        <div className="foot">
          <nav className="dock" aria-label="Pieces in this project"></nav>
          <button type="button" className="closer">
            <svg viewBox="0 0 24 24">
              <circle cx="10.5" cy="10.5" r="6" />
              <path d="m15 15 5 5M10.5 8v5M8 10.5h5" />
            </svg>
            <span></span>
          </button>
        </div>
        <div className="bar">
          <span className="grab" aria-hidden="true"></span>
          <span className="steps">
            <button type="button" data-step="-1" aria-label="Previous project">
              <svg viewBox="0 0 24 24">
                <path d="M14.5 5.5 8 12l6.5 6.5" />
              </svg>
            </button>
            <button type="button" data-step="1" aria-label="Next project">
              <svg viewBox="0 0 24 24">
                <path d="M9.5 5.5 16 12l-6.5 6.5" />
              </svg>
            </button>
          </span>
          <button type="button" className="close" aria-label="Close project">
            <svg viewBox="0 0 24 24">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </div>
      <img className="fly" alt="" hidden />
      <div className="zoom" role="group" aria-label="Closer look" hidden>
        <img alt="" />
        <p className="tag" aria-live="polite"></p>
        <div className="lenses"></div>
        <button
          type="button"
          className="close"
          aria-label="Back to the project"
        >
          <svg viewBox="0 0 24 24">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
