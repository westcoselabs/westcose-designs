import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { directory, pieces, projects, promote, publishMedia } from "./approved-work.mjs";

const require = createRequire(import.meta.url);
const { fixtureContent } = require("../lib/content/fixtures.ts");
const { previewProjects, portfolioData } = require("../lib/content/portfolio.ts");
const { groupFlyerCards, pieceArtwork } = require("../lib/content/flyer-collections.ts");
const selection = require("../recovery/selection.json");

const escape = value => String(value).replace(/[&<>"']/g, ch =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

function reviewSheet(cards, bySlug) {
  const entries = groupFlyerCards(cards).map(card => {
    const works = (card.memberSlugs ?? [card.slug]).map(slug => bySlug.get(slug));
    const images = works.map(work => {
      const figures = pieceArtwork(work).map(image => {
        const src = escape(promote(image.src));
        return `<figure><a href="${src}"><img loading="lazy" src="${src}" alt="${escape(image.alt)}"></a><figcaption>${escape(image.caption)}</figcaption></figure>`;
      }).join("");
      return `<section><h3>${escape(work.title)}</h3><div class="images">${figures}</div></section>`;
    }).join("");
    return `<details><summary><img loading="lazy" src="${escape(promote(card.src))}" alt=""><span>${escape(card.title)}<small>${escape(card.client)} · ${escape(card.caption)}</small></span></summary>${images}</details>`;
  });
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Portfolio review | WestCose Designs</title>
<style>*{box-sizing:border-box}body{font:1rem/1.5 system-ui,sans-serif;background:#101214;color:#f7f6f3;max-width:72rem;margin:auto;padding:clamp(1rem,4vw,3rem)}a{color:#8cdbff}h1{font-size:clamp(2rem,5vw,3.5rem);margin-bottom:0}details{border-top:1px solid #51565a;padding:.8rem 0}summary{cursor:pointer;list-style:disclosure-closed}summary img{width:5rem;height:5rem;object-fit:contain;background:#202428;vertical-align:middle;margin:0 1rem}summary span{display:inline-block;vertical-align:middle;max-width:60%;font-weight:650}small,figcaption{display:block;color:#c6cacf;font-weight:400}figure{margin:0}figure img{width:100%;height:14rem;object-fit:contain;background:#202428}.images{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem}section{margin:1rem}</style>
<main><a href="/portfolio/">Back to gallery preview</a><h1>Work awaiting review</h1><p>${cards.length} entries. Flyers are grouped by company. Open an entry to inspect its artwork.</p>${entries.join("")}</main></html>`;
}

export function buildGalleryPreview() {
  const originals = previewProjects(fixtureContent().projects);
  const bySlug = new Map(originals.map(project => [project.slug, project]));
  const layout = portfolioData(originals, true).cards;
  const core = new Map(projects.map(project => [project.slug, project]));
  const visiblePieces = new Set(selection.pieces);
  assert.deepEqual(new Set(pieces.map(card => card.slug)), visiblePieces);
  const pending = layout.filter(card => !core.has(card.slug) && !visiblePieces.has(card.slug));
  assert.equal(pending.length, 58);
  const cards = groupFlyerCards(structuredClone(pieces));
  for (const card of cards) {
    const parent = core.get(card.parent);
    assert(parent, card.slug);
    card.targetSlug = parent.slug;
    card.audiences = card.audiences.length ? card.audiences : parent.audiences;
    const works = (card.memberSlugs ?? [card.slug]).map(slug => {
      assert(visiblePieces.has(slug) && pieces.find(piece => piece.slug === slug).parent === parent.slug);
      return bySlug.get(slug);
    });
    if (card.flyer) {
      card.chapter = card.slug;
      const items = works.flatMap(work => pieceArtwork(work).map((artwork, index) => ({
        title: work.title, artwork: structuredClone(artwork), anchor: index === 0 ? "piece-" + work.slug : undefined,
      })));
      const section = { id: card.chapter, type: "gallery", title: card.title, items };
      publishMedia(section);
      // Replace the per-flyer supplemental chapters with the company chapter.
      parent.sections = parent.sections.filter(s => !card.memberSlugs.some(slug => s.id === "piece-" + slug));
      parent.sections.push(section);
    } else {
      const image = promote(works[0].hero.src);
      const chapter = parent.sections.find(s => s.id === "piece-" + card.slug)
        ?? parent.sections.find(s => JSON.stringify(s).includes(JSON.stringify(image)));
      if (chapter) card.chapter = chapter.id;
      else if (parent.hero.src === image) card.chapter = "project-artwork";
      else if (parent.gallery.some(art => art.src === image)) card.chapter = "applications";
      else throw Error("Could not locate supporting artwork in " + parent.slug + ": " + card.slug);
    }
    publishMedia(card);
  }
  const coreCards = new Map(directory.cards.map(card => [card.slug, card]));
  const supplemental = new Map(cards.flatMap(card => (card.memberSlugs ?? [card.slug]).map(slug => [slug, card])));
  const ordered = portfolioData(originals, true, true).cards.map(card => coreCards.get(card.slug) ?? supplemental.get(card.slug));
  const combined = [...new Set(ordered.filter(Boolean))];
  assert.equal(combined.length, coreCards.size + cards.length);
  assert.deepEqual(new Set(cards.flatMap(card => card.memberSlugs ?? [card.slug])), visiblePieces);
  return { directory: { ...directory, cards: combined, reviewHref: "/portfolio-review.html" }, review: reviewSheet(pending, bySlug) };
}
