/* Apparel & Merch · round 2 (C · Everywhere, D · After Hours) — shared data and parts.
   Needs site.js (window.WC) and merch/merch-data.js (window.MERCH_DATA, from export-merch.mjs). Exposes window.MERCH.
   Direction: docs/direction/apparel-merch.md */
(() => {
"use strict";
const { $, $$, reduce } = window.WC;
const PM = "../../content/proof-media/", SHOP = PM + "apparel/westcose-shop/", S26 = SHOP + "summer-2026/", S25 = SHOP + "summer-2025/";
const PUB = "../../public/experience/apparel/", ART = PM + "illustration/westcose-portfolio/", LD = PM + "logo-design/lafferty-daniels/";
const STK = k => `${PM}illustration/westcose-world/stickers/dead-coast-stickers-${k}.webp`;
const GEN = "assets/merch/";
const DATA = window.MERCH_DATA || { plates: {}, cuts: {}, caps: {} };

/* ---------- Summer 2026: the homepage mixer's fronts and backs (lib/home/apparel-manifest.ts) ---------- */
const FRONTS = [
  { id: "westcose-or-nothing", title: "WestCose or Nothing", src: PUB + "front-westcose-or-nothing.webp", alt: "Black tee, front, with a small cream WestCose or Nothing crest on the left chest.", placement: "Left chest · 3.5 in", method: "Screen", print: { x: 61.3, y: 28.1 } },
  { id: "westcose-designs", title: "WestCose Designs", src: PUB + "front-westcose-designs.webp", alt: "Black tee, front, with a small cream WestCose Designs sign badge on the left chest.", placement: "Left chest · 3.5 in", method: "Screen", print: { x: 62.3, y: 28.2 } },
  { id: "motel", title: "Motel chest hit", src: PUB + "front-westcose-motel.webp", alt: "Black tee, front, with a small full-color WestCose motel and wave badge on the left chest.", placement: "Left chest · 3.5 in", method: "DTF", print: { x: 62.6, y: 27.7 } }
];
const BACKS = [
  { id: "westcose-or-nothing", title: "WestCose or Nothing", src: PUB + "back-westcose-or-nothing.webp", alt: "Black tee, back, with a large cream blackletter WestCose or Nothing graphic and skull wave.", placement: "Full back · 12 in", method: "Screen", area: [34, 17, 68, 45] },
  { id: "westcose-designs", title: "WestCose Designs sign", src: PUB + "back-westcose-designs.webp", alt: "Black tee, back, with a large cream roadside sign graphic reading WestCose Designs, open 24 hours.", placement: "Full back · 12 in", method: "Screen", area: [36, 13, 66, 62] },
  { id: "low-tide-high-risk", title: "Low Tide High Risk", src: PUB + "back-low-tide-high-risk.webp", alt: "Black tee, back, with a full-color illustration of a tattooed woman in sunglasses beneath a WestCose headline.", placement: "Full back · 12 in", method: "DTF", area: [37, 15, 65, 57] }
];
/* a pairing is "matched" only when front and back are the same released design */
const matched = (f, b) => FRONTS[f].id === BACKS[b].id;
const PAIRS = [{ f: 0, b: 0 }, { f: 1, b: 1 }];

/* ---------- the closer view: flat art, intended art setup, matching product / campaign image ---------- */
const DESIGNS = {
  "westcose-or-nothing": {
    title: "WestCose or Nothing", method: "Screen print", role: "Starting screen-print example",
    flat: ART + "studio-marks/westcose-art-west-cose-or-nothing.webp", flatRatio: 1122 / 1402,
    setup: "One spot ink in cream. On a black blank the printer lays a white underbase first, so the cream reads at full strength.",
    sizes: [["Back", "12 in wide"], ["Chest", "3.5 in"]], inks: ["#cdc3b7"],
    scene: { src: S26 + "campaign/westcose-summer-2026-westcose-or-nothing-storefront.webp", cap: "Summer 2026 campaign · storefront" },
    lay: { src: S26 + "mockups/westcose-summer-2026-westcose-or-nothing-flat-lay.webp", cap: "Flat lay" }
  },
  "westcose-designs": {
    title: "WestCose Designs sign", method: "Screen print", role: "One-color sign graphic",
    flat: ART + "studio-marks/westcose-art-vintage-sign.webp", flatRatio: 1588 / 1270,
    setup: "A single cream ink for the stacked roadside sign. The chest badge reuses the top of the sign at 3.5 in.",
    sizes: [["Back", "12 in wide"], ["Chest", "3.5 in"]], inks: ["#e8dcc0"],
    scene: { src: S26 + "campaign/westcose-summer-2026-westcose-designs-night.webp", cap: "Summer 2026 campaign · night" },
    lay: { src: S26 + "mockups/westcose-summer-2026-westcose-designs-sign-flat-lay.webp", cap: "Flat lay" }
  },
  "low-tide-high-risk": {
    title: "Low Tide High Risk", method: "DTF", role: "Detailed full-color example",
    flat: ART + "posters/westcose-art-low-tide-high-risk.webp", flatRatio: 1600 / 1280,
    setup: "Full color with fine linework and soft shading — set up as one direct-to-film transfer, exported at finished size on a transparent background.",
    sizes: [["Back", "12 in wide"]], inks: ["#f2e3b6", "#e0633a", "#2f8f8b", "#e9a23b", "#c23a2e"],
    scene: { src: S26 + "campaign/westcose-summer-2026-low-tide-high-risk-motel.webp", cap: "Summer 2026 campaign · motel" },
    lay: { src: S26 + "campaign/westcose-summer-2026-low-tide-high-risk-room.webp", cap: "Campaign · room" }
  },
  "motel": {
    title: "Motel chest hit", method: "DTF", role: "Full-color chest badge",
    flat: ART + "studio-marks/westcose-art-coastal-misfits.webp", flatRatio: 1,
    setup: "A full-color badge at chest size. The wave and motel sign are kept bold enough to hold together at 3.5 in.",
    sizes: [["Chest", "3.5 in"]], inks: ["#e9dcc0", "#d9542f", "#3c8c86", "#f0b54a"],
    scene: { src: S26 + "mockups/westcose-summer-2026-motel-front-flat-lay.webp", cap: "Flat lay" },
    lay: { src: S26 + "mockups/westcose-summer-2026-motel-front-flat-lay.webp", cap: "Flat lay" }
  }
};

/* ---------- Summer 2025 range pieces, with print zones and what gets in the way (percent of the image) ---------- */
const RANGE = {
  teeBack:  { src: S25 + "mockups/westcose-summer-2025-surf-turf-back.webp", title: "Tee · back", art: "Surf & Turf", ratio: 1, mark: [50.5, 35, 17], zone: [33, 14, 68, 56], note: "The full illustration gets the back — the widest flat panel on the shirt.", size: "Full back" },
  teeFront: { src: S25 + "mockups/westcose-summer-2025-surf-turf-front.webp", title: "Tee · chest", art: "Surf & Turf chest", ratio: 1, mark: [62.4, 27, 6], zone: [55, 20, 70, 35], note: "The chest hit is the simplified version: the arc type and monogram, no skeleton.", size: "Left chest" },
  hoodie:   { src: S25 + "mockups/westcose-summer-2025-brown-hoodie.webp", title: "Pullover hoodie", art: "WestCose emblem", ratio: 1600 / 1080, mark: [69, 50.6, 8.5], obstacle: { kind: "pocket", d: "M18 72 L61 72 L61 100", label: "Pouch pocket" }, note: "The pouch pocket and drawcords box in the chest — the emblem sits between them, above the pocket seam.", size: "Left chest" },
  zip:      { src: S25 + "mockups/westcose-summer-2025-black-zip-patch.webp", title: "Zip hoodie", art: "WestCose emblem", ratio: 1600 / 960, mark: [59, 47.7, 8], obstacle: { kind: "zipper", d: "M57 34 L0 58", label: "Zipper" }, note: "A zipper splits the chest, so the emblem moves onto one panel and stays small enough to clear the seam.", size: "Left panel" },
  sleeve:   { src: S25 + "mockups/westcose-summer-2025-black-long-sleeve-patch.webp", title: "Long sleeve · front & back", art: "WestCose emblem", ratio: 1600 / 960, mark: [56.5, 64, 22.5], mark2: [52.6, 21.6, 6.8], note: "The same emblem twice: a chest hit up front, the full ring across the back.", size: "Chest + full back" }
};

/* ---------- caps (cut-outs from export-merch.mjs) ---------- */
const CAPS = [
  { key: "patch-cap-01", crown: "Khaki", hex: "#bda988", kind: "patch" },
  { key: "patch-cap-02", crown: "Black", hex: "#1b1b1c", kind: "patch" },
  { key: "patch-cap-03", crown: "Heather charcoal", hex: "#55545d", kind: "patch" },
  { key: "patch-cap-04", crown: "Heather gray · tan", hex: "#a9a9a6", kind: "patch" },
  { key: "patch-cap-05", crown: "Heather gray · white", hex: "#4b4b4c", kind: "patch" },
  { key: "cap-gray", crown: "Gray · black", hex: "#a6a6a6", kind: "script" },
  { key: "cap-heather", crown: "Heather gray · white", hex: "#575757", kind: "script" }
].map(c => Object.assign(c, { src: GEN + c.key + ".webp", ratio: DATA.caps[c.key] ? DATA.caps[c.key].h / DATA.caps[c.key].w : .85 }));

/* ---------- Dead Coast stickers (game sticker artwork) ---------- */
const STICKERS = [
  ["local-menace", "Local Menace"], ["gull-in-sunglasses", "Gull in sunglasses"], ["drunk-seagull-social-club", "Drunk Seagull Social Club"],
  ["dead-coast-lettering", "Dead Coast lettering"], ["beware-of-the-locals", "Beware of the Locals"], ["fish-chips", "Fish & Chips"],
  ["off-duty", "Off Duty"], ["gullty-as-charged", "Gullty as Charged"], ["dead-coast-pier", "Dead Coast Pier"], ["diving-gull", "Diving gull"],
  ["pier-pressure", "Pier Pressure"], ["cooler-raid", "Cooler raid"], ["beach-chair", "Beach chair"], ["fishbones", "Fishbones"],
  ["gull-with-a-can", "Gull with a can"], ["spilled-drink", "Spilled drink"]
].map(([key, label]) => ({ key, label, src: STK(key), cut: DATA.cuts[key] }));

/* ---------- section 5: a named sample handoff ---------- */
const DEST = {
  printer: { t: "Printer", d: "Separations, sized exports and the placement sheet" },
  listing: { t: "Product listing", d: "Mockups and listing images" },
  social: { t: "Social & ads", d: "Campaign crops" },
  archive: { t: "Your files", d: "Masters and the approval record" }
};
const HANDOFF = {
  name: "WestCose_SurfTurf_SS25",
  groups: [
    { id: "artwork", t: "Artwork", d: "The agreed original designs, plus editable source formats where scoped.", files: [
      ["SurfTurf_Back_Master.ai", "Editable source · full back", "archive"],
      ["SurfTurf_Chest_Master.ai", "Editable source · chest version", "archive"],
      ["SurfTurf_Artwork.pdf", "Vector PDF of both placements", "archive"]
    ] },
    { id: "production", t: "Production", d: "Sized exports, separations where required, dark and light variants, proofs and the placement sheet.", files: [
      ["SurfTurf_Back_12in_Seps.pdf", "Plate 1 underbase · Plate 2 cream", "printer"],
      ["SurfTurf_Chest_3.5in_Seps.pdf", "Chest plates at size", "printer"],
      ["SurfTurf_Back_12in_DTF.png", "300 ppi · transparent background", "printer"],
      ["SurfTurf_Chest_LightBlank.pdf", "Dark-ink variant for light blanks", "printer"],
      ["SurfTurf_Placement_Sheet.pdf", "Blank, placement, dimensions, art version", "printer"],
      ["SurfTurf_Approval_Proof_v3.pdf", "Signed-off proof", "archive"]
    ] },
    { id: "launch", t: "Launch", d: "The quoted mockups, listing imagery and social or ad crops.", files: [
      ["SurfTurf_Front_Mockup.png", "Front view on the selected blank", "listing"],
      ["SurfTurf_Back_Mockup.png", "Back view on the selected blank", "listing"],
      ["SurfTurf_Listing_1x1.jpg", "Square product listing image", "listing"],
      ["SurfTurf_Social_4x5.jpg", "Feed crop", "social"],
      ["SurfTurf_Story_9x16.jpg", "Story crop", "social"]
    ] }
  ]
};
const SOURCING = [
  { t: "Samples & short runs", d: "The studio runs an in-house direct-to-film operation for samples and short runs.", tag: "In-house · DTF" },
  { t: "Bulk tee orders", d: "Blank sourcing and coordinated access to bulk tee ordering for bigger runs.", tag: "Coordinated" },
  { t: "Embroidery, patches & stickers", d: "Produced through vendors. Who handles physical proofs and production is agreed per project.", tag: "Vendor-produced" }
];
const ASK = [
  ["Audience or use", "Who wears it, and where — a team, a launch, a shop drop, an event."],
  ["Product types", "Tees, sweatshirts, hats, patches, stickers, or a mix."],
  ["Existing art", "A mark or drawing to build from — or start from a new concept."],
  ["Placements & colorways", "Chest, back, sleeve or crown, and the blank colors you picture."],
  ["Rough quantities", "Per style and size, even as a range."],
  ["Printer requirements", "If you already have a printer, their file specs."]
];

/* ---------- die-cut: the sticker with its traced cut path and a travelling blade ---------- */
function dieCut(fig, item, { blade = true, label } = {}) {
  const c = item.cut; if (!c) return { play() {}, reset() {} };
  const [vw, vh] = c.vb;
  fig.classList.add("dc");
  fig.innerHTML = `<div class="dc-in" style="aspect-ratio:${vw}/${vh}">
      <img src="${item.src}" alt="${item.label} sticker artwork" draggable="false">
      <svg viewBox="0 0 ${vw} ${vh}" aria-hidden="true"><path class="dc-shadow" d="${c.d}"/><path class="dc-cut" d="${c.d}"/>${blade ? '<g class="dc-blade"><circle r="9"/><circle r="22" class="halo"/></g>' : ""}</svg>
    </div>${label ? `<figcaption class="dc-cap">${label}</figcaption>` : ""}`;
  const path = $(".dc-cut", fig), sh = $(".dc-shadow", fig), bl = $(".dc-blade", fig), img = $("img", fig);
  const L = path.getTotalLength();
  path.style.strokeDasharray = `${L} ${L}`; sh.style.strokeDasharray = `${L} ${L}`;
  const st = { p: 0 }; let tw;
  const draw = () => {
    const off = L * (1 - st.p); path.style.strokeDashoffset = off; sh.style.strokeDashoffset = off;
    if (bl) { const pt = path.getPointAtLength(L * st.p); bl.setAttribute("transform", `translate(${pt.x} ${pt.y})`); bl.style.opacity = st.p > 0 && st.p < 1 ? 1 : 0; }
  };
  const reset = () => { tw && tw.kill(); st.p = 0; draw(); fig.classList.remove("cut"); gsap.set(img, { clearProps: "transform" }); };
  const play = (dur = 2.2) => {
    reset();
    if (reduce) { st.p = 1; draw(); fig.classList.add("cut"); return; }
    tw = gsap.to(st, { p: 1, duration: dur, ease: "power1.inOut", onUpdate: draw, onComplete: () => { fig.classList.add("cut"); gsap.fromTo(fig.querySelector(".dc-in"), { y: 0, rotate: 0 }, { y: -10, rotate: -2, duration: .5, ease: "back.out(2)", yoyo: true, repeat: 1 }); } });
  };
  draw();
  return { play, reset, length: L };
}

/* ---------- annotation overlay for a product image: zone, mark ring(s), obstacle ---------- */
function annotate(wrap, r, { ring = true } = {}) {
  const H = 100 * r.ratio;
  const ringEl = (m, cls = "") => `<g class="an-mark ${cls}"><circle cx="${m[0]}" cy="${m[1] * r.ratio}" r="${m[2]}" class="an-ring"/><circle cx="${m[0]}" cy="${m[1] * r.ratio}" r="${m[2] + 3}" class="an-pulse"/></g>`;
  const scaleD = d => d.replace(/([0-9.]+) ([0-9.]+)/g, (_, x, y) => `${x} ${(+y * r.ratio).toFixed(1)}`);
  let s = `<svg class="an" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">`;
  if (r.zone) s += `<rect class="an-zone" x="${r.zone[0]}" y="${r.zone[1] * r.ratio}" width="${r.zone[2] - r.zone[0]}" height="${(r.zone[3] - r.zone[1]) * r.ratio}" rx="1"/>`;
  if (r.obstacle) s += `<path class="an-ob" d="${scaleD(r.obstacle.d)}"/>`;
  if (ring) { s += ringEl(r.mark); if (r.mark2) s += ringEl(r.mark2, "b"); }
  s += "</svg>";
  wrap.insertAdjacentHTML("beforeend", s);
  return $(".an", wrap);
}

window.MERCH = { PM, SHOP, S26, S25, PUB, ART, LD, GEN, DATA, FRONTS, BACKS, PAIRS, matched, DESIGNS, RANGE, CAPS, STICKERS, DEST, HANDOFF, SOURCING, ASK, dieCut, annotate };
})();
