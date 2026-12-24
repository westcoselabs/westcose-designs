// Work F: write the portfolio's real cards and artwork to a plain file for bake.py. See the note there.
// Artwork kept in public/ rather than content/proof-media carries its own path.
import Module, { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
const load = Module._load; Module._load = function (id, ...rest) { return id === "server-only" ? {} : load.call(this, id, ...rest); };
const require = createRequire(pathToFileURL(process.cwd() + "/scripts/x.mjs"));
const { fixtureContent } = require("../lib/content/fixtures.ts");
const { previewGalleryProjects, galleryData } = require("../lib/content/portfolio.ts");
const all = previewGalleryProjects(fixtureContent().projects), bySlug = new Map(all.map(p => [p.slug, p]));
const idOf = src => src.split("/").pop().replace(/\.\w+$/, "");
const tidy = s => (s ?? "").replace("Feral ? Nutra", "Feral × Nutra").replace(/\s+/g, " ")   // the live content lost its × there
  .trim().replace(/\.$/, "");
/* A long caption becomes a short title and a line of text. */
function split(s) {
  const t = tidy(s), m = t.length > 36 && t.match(/^(.{3,46}?)(?:; |(?<!Co)\. )(.+)$/);
  return m ? [tidy(m[1]), m[2][0].toUpperCase() + m[2].slice(1) + "."] : [t];
}

function pieces(p, card) {
  const list = [], seen = new Set();
  const caption = new Map([p.hero, ...p.gallery].map(a => [idOf(a.src), a.caption]));
  const add = (artwork, title, text) => {
    if (!artwork?.src) return;
    const id = idOf(artwork.src).replace(/-(small|full)$/, "");
    if (seen.has(id)) return; seen.add(id);
    const raw = title ?? (artwork.caption || caption.get(id)) ?? "", own = p.title + " — ";   // "Line Hawg — supporting artwork" sits under its own name already
    const [short, more] = split(raw.startsWith(own) ? raw[own.length].toUpperCase() + raw.slice(own.length + 1) : raw), note = [text && tidy(text) + ".", more].filter(Boolean).join(" ");
    list.push({ id, title: short, ...(note && { text: note }), ...(artwork.src.startsWith("/api/") ? {} : { path: "/public" + artwork.src }) });
  };
  add({ src: card.src, caption: "" });          // the drawer opens on the artwork that was tapped
  add(p.hero);
  for (const s of p.sections) {
    let text = s.description;                 // a chapter's text sits with its first piece
    const next = (a, t) => { const n = list.length; add(a, t, text); if (list.length > n) text = undefined; };
    if (s.type === "gallery") s.items.forEach(i => next(i.artwork, i.title));
    else if (s.type === "steps") s.steps.forEach(i => next(i.artwork, i.title ?? i.label));
    else if (s.type === "media" || s.type === "printStudy") next(s.artwork, s.title);
    else if (s.type === "graphics") [s.artwork, s.detail, s.wide].forEach(a => next(a));
    else if (s.type === "reel") next(s.poster, s.title);
  }
  p.gallery.forEach(a => add(a));
  return list;
}
const story = p => p.sections.flatMap(s => s.type === "story" ? [{ title: s.title, text: s.paragraphs }]
  : s.type === "credits" ? [{ title: s.title, text: s.items.map(i => `${i.title}: ${i.text}`) }] : []);
const actions = { illustration: "Start an illustration project", "apparel-merchandise": "Start an apparel project", "print-design": "Start a print project" };
const out = galleryData(all, true).cards.map(c => {
  const p = bySlug.get(c.targetSlug ?? c.slug);
  return { slug: c.slug, title: p.title, client: p.client, role: c.caption || p.role, summary: p.summary, action: actions[p.close.service] ?? "Start a project",
    deliverables: p.deliverables, pieces: pieces(p, c), story: story(p) };
});
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(out.length, "cards");
