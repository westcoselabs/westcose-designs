/* Packaging & Labels, round 2 (docs/direction/packaging-labels.md). Shared by packaging-c.html and packaging-d.html.
   One worked job, a studio concept: the Dead Coast Sticker Pack, a reverse tuck-end carton with a round seal label.
   The same artwork (one SVG group) is drawn on the 3D carton, the flat printer's template, the approval proof and
   the preflight detail, so every view is a true comparison. Units: 1 = 0.01 in. Values are examples; a printer's
   own template governs production. Needs site.js (window.WC). */
(() => {
"use strict";
const { PM } = WC;
const WW = PM + "illustration/westcose-world/";
const STK = k => `${WW}stickers/dead-coast-stickers-${k}.webp`;
const MARK = { gull: WW + "logo/dead-coast-logo-seagull-mascot.webp", sign: WW + "logo/dead-coast-logo-wooden-signpost.webp", lettering: STK("dead-coast-lettering") };
const STICKERS = [
  ["gullty-as-charged", "Gullty as Charged"], ["local-menace", "Local Menace"], ["pier-pressure", "Pier Pressure"], ["diving-gull", "Diving Gull"],
  ["gull-in-sunglasses", "Gull in Sunglasses"], ["gull-with-a-can", "Gull with a Can"], ["beach-chair", "Beach Chair"], ["cooler-raid", "Cooler Raid"],
  ["spilled-drink", "Spilled Drink"], ["off-duty", "Off Duty"], ["fish-chips", "Fish & Chips"], ["fishbones", "Fishbones"],
  ["drunk-seagull-social-club", "Drunk Seagull Social Club"], ["dead-coast-pier", "Dead Coast Pier"], ["beware-of-the-locals", "Beware of the Locals"], ["dead-coast-lettering", "Dead Coast Lettering"]
].map(([k, t]) => ({ k, t, src: STK(k) }));

/* ================= the carton: 3.25 × 1.5 × 4.5 in reverse tuck end (example) ================= */
const W = 325, D = 150, H = 450, BL = 12.5;
const DIM = { W, D, H, glue: 50, tuck: 55, dust: 110, bleed: BL, flatW: 1000, flatH: 860 };
const CUT = "M0 0H325V-70L360-110H462L475 0V-150V-188Q475-205 492-205H783Q800-205 800-188V-150V0V-70L835-110H937L950 0V10L1000 30V420L950 440V450L937 560H835L800 520V450H475L462 560H360L325 520V450V600V638Q325 655 308 655H17Q0 655 0 638V600V450Z";
const FOLDS = "M325 0V450M475 0V450M800 0V450M950 0V450M325 0H475M475 0H800M800 0H950M475-150H800M325 450H475M0 450H325M800 450H950M0 600H325";
const GLUE = "M950 10L1000 30V420L950 440Z";
const VB = [-40, -245, 1080, 940];
const NAMES = [["Front", 162.5, 225], ["Side", 400, 225], ["Back", 637.5, 225], ["Side", 875, 225], ["Top", 637.5, -75], ["Tuck", 637.5, -178], ["Bottom", 162.5, 525], ["Tuck", 162.5, 628], ["Dust flap", 405, -50], ["Dust flap", 880, -50], ["Dust flap", 405, 505], ["Dust flap", 880, 505], ["Glue", 975, 225]];
/* the three decisions the page explains: flat-template position and where the same spot sits on the folded carton */
const CALLOUTS = [
  { id: "A", key: "stripe", flat: [325, 314], panel: "front", at: [325, 314], t: "The stripe meets across the fold",
    d: "The sunset stripe is drawn as one band across front, side and back, at the same height from the score, so it reads unbroken around the corner." },
  { id: "B", key: "seam", flat: [950, 205], panel: "front", at: [0, 205], t: "Side copy clears the glue seam",
    d: "The side panel closes against the front at the glue seam. Copy is held at least 0.125 in back from that fold so it never wraps or hides in the joint." },
  { id: "C", key: "top", flat: [637.5, -75], panel: "lid", at: [637.5, -75], t: "Top art turns over on the flat",
    d: "The top flap hinges off the back panel, so its artwork sits upside down on the template. Folded, it reads the right way from the front." }
];

const THEMES = {
  day: { flood: "#173a52", sky: ["#fbf3e2", "#f7cfa0"], sea2: "#24577a", text: "#15293b", cream: "#f6ecd6", accent: "#d8322a", red: "#d8322a",
    stripe: ["#f4b223", "#ef7a2b", "#d8322a"], sun: ["#ffd45e", "#f2832c"], board: "#ece6d6", stars: false, glue: "#e2a92a", cut: "#d8322a", fold: "#17866a" },
  night: { flood: "#0c0f1c", sky: ["#0b0d18", "#33183a"], sea2: "#1b2442", text: "#f3e9d2", cream: "#f3e9d2", accent: "#ff4f6d", red: "#e2312c",
    stripe: ["#ffb547", "#ff6a3d", "#ff3b5c"], sun: ["#ff6a94", "#ff9a3d"], board: "#e6e0d1", stars: true, glue: "#ffbf3c", cut: "#ff4a3d", fold: "#3fd4c4" }
};
const C = { ink: "#0c0c0b" };

/* ================= artwork ================= */
const img = (src, x, y, w, h) => `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
const txt = (s, x, y, o = {}) => `<text x="${x}" y="${y}" font-family="${o.f || "Oswald, sans-serif"}" font-weight="${o.w || 700}" font-size="${o.s || 12}"${o.ls ? ` letter-spacing="${o.ls}"` : ""} fill="${o.c || "#000"}"${o.a ? ` text-anchor="${o.a}"` : ""}${o.o ? ` opacity="${o.o}"` : ""}>${s}</text>`;
const MONO = "JetBrains Mono, monospace", SANS = "Manrope, sans-serif";
function barcode(x, y, w, h) { // a sample pattern, not a real code
  let s = `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 22}" fill="#fff"/>`, cx = x, i = 0;
  const seq = [1, 2, 1, 3, 1, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1];
  while (cx < x + w - 2) { const b = seq[i % seq.length] * 1.1, g = seq[(i + 7) % seq.length] * 1.1; s += `<rect x="${cx.toFixed(1)}" y="${y}" width="${b}" height="${h}" fill="#111"/>`; cx += b + g; i++; }
  return s + txt("SAMPLE", x + w / 2, y + h + 11, { f: MONO, w: 600, s: 7.5, ls: 2, c: "#111", a: "middle" });
}
function art(T) {
  const t = THEMES[T], id = "pk" + T;
  const sky = `url(#${id}-sky)`;
  const stars = t.stars ? Array.from({ length: 70 }, (_, i) => { const x = (i * 137.5) % 950, y = 8 + ((i * 61.7) % 240), r = .6 + (i % 4) * .35; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff" opacity="${.25 + (i % 5) * .12}"/>`; }).join("") : "";
  const stripe = (seg, x0, x1) => `<g class="pk-stripe" data-seg="${seg}">${t.stripe.map((c, i) => `<rect x="${x0}" y="${296 + i * 12}" width="${x1 - x0}" height="12.4" fill="${c}"/>`).join("")}</g>`;
  const waves = [352, 374, 396, 418, 440].map((y, j) => { let d = `M${-12.5 + (j % 2) * 14} ${y}`; for (let x = -12.5 + (j % 2) * 14; x < 950; x += 28) d += `q7 -5 14 0t14 0`; return `<path d="${d}" fill="none" stroke="${t.sea2}" stroke-width="2.2" opacity=".75"/>`; }).join("");
  const grid = STICKERS.slice(3, 15).map((s, i) => img(s.src, 497.5 + (i % 4) * 70 + 4, 86 + Math.floor(i / 4) * 67 + 2, 62, 62)).join("");
  const onSky = t.text, onSea = t.cream;
  return `
  <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[1]}"/></linearGradient>
  <linearGradient id="${id}-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sun[0]}"/><stop offset="1" stop-color="${t.sun[1]}"/></linearGradient>
  <mask id="${id}-sunm" maskUnits="userSpaceOnUse" x="40" y="180" width="250" height="120"><rect x="40" y="180" width="250" height="116" fill="#fff"/>${[[244, 3], [258, 4.5], [271, 6], [283, 7.5]].map(([y, h]) => `<rect x="40" y="${y}" width="250" height="${h}" fill="#000"/>`).join("")}</mask>
  <g id="pk-art-${T}">
    <rect x="-40" y="-245" width="1080" height="940" fill="${t.flood}"/>
    <rect x="-12.5" y="-12.5" width="337.5" height="308.5" fill="${sky}"/>
    <rect x="325" y="0" width="625" height="296" fill="${sky}"/>
    ${stars}
    <circle cx="162.5" cy="296" r="104" fill="url(#${id}-sun)" mask="url(#${id}-sunm)"/>
    ${stripe("front", -12.5, 325)}${stripe("sideB", 325, 475)}${stripe("back", 475, 800)}${stripe("sideA", 800, 950)}
    ${waves}
    <!-- front -->
    ${img(MARK.gull, 58, 84, 209, 218)}
    ${txt("VOL. 01", 18, 26, { f: MONO, w: 600, s: 9, ls: 1.6, c: onSky })}${txt("16 STICKERS", 307, 26, { f: MONO, w: 600, s: 9, ls: 1.6, c: onSky, a: "end" })}
    ${txt("DEAD COAST", 162.5, 391, { s: 58, ls: 1.2, c: onSea, a: "middle" })}
    ${txt("STICKER PACK", 162.5, 412, { f: MONO, w: 600, s: 12.5, ls: 4.6, c: t.stripe[0], a: "middle" })}
    ${txt("16 DIE-CUT VINYL STICKERS", 162.5, 428, { f: MONO, w: 500, s: 7.6, ls: 1.4, c: onSea, a: "middle", o: .8 })}
    <!-- side B: what's inside -->
    ${img(STICKERS[0].src, 352, 18, 96, 96)}${img(STICKERS[1].src, 352, 117, 96, 93)}${img(STICKERS[2].src, 349, 213, 102, 78)}
    ${txt("16", 400, 381, { s: 42, c: onSea, a: "middle" })}${txt("STICKERS", 400, 403, { s: 17, ls: 2, c: onSea, a: "middle", w: 600 })}
    ${txt("DIE-CUT VINYL", 400, 421, { f: MONO, w: 500, s: 7.6, ls: 1.2, c: onSea, a: "middle", o: .8 })}${txt("MATTE FINISH", 400, 433, { f: MONO, w: 500, s: 7.6, ls: 1.2, c: onSea, a: "middle", o: .8 })}
    <!-- back -->
    ${txt("SIXTEEN STICKERS.", 637.5, 44, { s: 27, ls: .4, c: onSky, a: "middle" })}${txt("ONE COASTLINE.", 637.5, 72, { s: 27, ls: .4, c: t.accent, a: "middle" })}
    ${grid}
    ${barcode(503, 354, 84, 50)}
    ${txt("Designed by WestCose Designs", 612, 366, { f: SANS, w: 700, s: 9.6, c: onSea })}${txt("Bakersfield, California", 612, 380, { f: SANS, w: 500, s: 9.6, c: onSea, o: .85 })}
    ${txt("Artwork from WestCose World", 612, 398, { f: SANS, w: 500, s: 9.6, c: onSea, o: .85 })}${txt("STUDIO CONCEPT · NOT FOR SALE", 612, 420, { f: MONO, w: 600, s: 7, ls: 1, c: t.stripe[0] })}
    <!-- side A: beside the glue seam -->
    ${img(STICKERS[14].src, 815, 22, 120, 106)}
    ${txt("Dead Coast is the", 814, 152, { f: SANS, w: 600, s: 10.6, c: onSky })}${txt("seaside town in", 814, 166, { f: SANS, w: 600, s: 10.6, c: onSky })}${txt("WestCose World.", 814, 180, { f: SANS, w: 600, s: 10.6, c: onSky })}
    ${txt("The gulls run it.", 814, 200, { f: SANS, w: 800, s: 10.6, c: t.accent })}
    ${txt("No. 01 – 16", 814, 272, { f: MONO, w: 600, s: 8, ls: 1.2, c: onSky, o: .8 })}
    ${txt("PEEL.", 814, 372, { s: 19, c: onSea })}${txt("STICK.", 814, 393, { s: 19, c: onSea })}${txt("REPEAT.", 814, 414, { s: 19, c: t.stripe[0] })}
    ${txt("WORLD.WESTCOSE.COM", 814, 431, { f: MONO, w: 500, s: 6.4, ls: .8, c: onSea, o: .75 })}
    <!-- top: drawn upright, then turned 180° so it reads from the front once folded -->
    <g transform="rotate(180 637.5 -75) translate(475 -150)">
      ${img(MARK.lettering, 16, 12, 88, 104)}
      ${txt("STICKER PACK", 306, 46, { s: 23, ls: .6, c: t.cream, a: "end" })}
      ${txt("VOL. 01", 306, 66, { f: MONO, w: 600, s: 11, ls: 3, c: t.stripe[0], a: "end" })}
      ${txt("16 DIE-CUT VINYL", 306, 82, { f: MONO, w: 500, s: 7.6, ls: 1, c: t.cream, a: "end", o: .75 })}
    </g>
    <g transform="rotate(180 637.5 -177.5)">${txt("THANKS FOR PICKING UP A PACK", 637.5, -174, { f: MONO, w: 600, s: 7.4, ls: 1.6, c: t.cream, a: "middle", o: .7 })}</g>
    <!-- bottom -->
    ${txt("WESTCOSE DESIGNS", 162.5, 506, { s: 17, ls: 1.6, c: t.cream, a: "middle", w: 600 })}
    ${txt("STUDIO CONCEPT · DEAD COAST STICKER PACK", 162.5, 526, { f: MONO, w: 500, s: 7, ls: .8, c: t.cream, a: "middle", o: .75 })}
    ${txt("3.25 × 1.5 × 4.5 IN · EXAMPLE SIZE", 162.5, 541, { f: MONO, w: 500, s: 7, ls: .8, c: t.cream, a: "middle", o: .75 })}
    <!-- glue area: no ink, so the adhesive bonds to bare board -->
    <path d="${GLUE}" fill="${t.board}"/>
  </g>`;
}

/* ================= the seal label: Ø 1.500 in, bleed 0.0625 in, safe 0.125 in (example values) ================= */
const SEAL = { r: 75, bleed: 6.25, safe: 12.5 };
function sealMarkup(T, { id = "pks" + T, bleed = true, edge = false } = {}) {
  const t = THEMES[T], R = bleed ? SEAL.r + SEAL.bleed : SEAL.r;
  const rt = edge ? 64.5 : 47.5, rb = edge ? 73 : 56;
  const red = `<circle r="${R}" fill="${t.red}"/>`;
  const ring = `<circle r="60.5" fill="none" stroke="#f6ecd6" stroke-width="1.5"/>`;
  const core = `<circle r="41" fill="#14283a"/>${img(STK("gull-in-sunglasses"), -40, -42, 80, 80)}`;
  const words = `<text font-family="Oswald, sans-serif" font-weight="700" font-size="12.6" letter-spacing="2.4" fill="#f6ecd6"><textPath href="#${id}-at" startOffset="50%" text-anchor="middle">DEAD COAST</textPath></text>
    <text font-family="JetBrains Mono, monospace" font-weight="600" font-size="7.4" letter-spacing="1.3" fill="#f6ecd6"><textPath href="#${id}-ab" startOffset="50%" text-anchor="middle">STICKER PACK · VOL. 01</textPath></text>
    ${edge ? "" : `<text x="-52" y="3.5" font-size="9" text-anchor="middle" fill="#f4b223">★</text><text x="52" y="3.5" font-size="9" text-anchor="middle" fill="#f4b223">★</text>`}`;
  const defs = `<defs><path id="${id}-at" d="M${-rt} 0A${rt} ${rt} 0 0 1 ${rt} 0"/><path id="${id}-ab" d="M${-rb} 0A${rb} ${rb} 0 0 0 ${rb} 0"/></defs>`;
  return defs + red + ring + core + words;
}

/* ================= defs: one hidden SVG per theme holding the artwork and the seal ================= */
const mounted = {};
function mountDefs(T) {
  if (mounted[T]) return; mounted[T] = 1;
  const d = document.createElement("div"); d.className = "pk-defs"; d.setAttribute("aria-hidden", "true");
  d.innerHTML = `<svg width="0" height="0"><defs>${art(T)}<g id="pk-seal-${T}">${sealMarkup(T)}</g></defs></svg>`;
  document.body.appendChild(d);
}
/* panel-by-panel stripe (the "what if" in concept D): move the side segment off the shared band */
function setStripe(T, dy) { const g = document.querySelector(`#pk-art-${T} .pk-stripe[data-seg="sideB"]`); if (g) g.setAttribute("transform", dy ? `translate(0 ${dy})` : ""); }

/* ================= 3D carton ================= */
const DUSTT = [[0, 110], [0, 40], [35, 0], [137, 0], [150, 110]], DUSTB = [[150, 0], [137, 110], [35, 110], [0, 70], [0, 0]], GLUEP = [[0, 10], [50, 30], [50, 420], [0, 440]];
const PANELS = [
  ["front", null, [0, 0, 325, 450], "root"],
  ["sideB", "front", [325, 0, 150, 450], "right"],
  ["dustBT", "sideB", [325, -110, 150, 110], "top", DUSTT],
  ["dustBB", "sideB", [325, 450, 150, 110], "bottom", DUSTB],
  ["back", "sideB", [475, 0, 325, 450], "right"],
  ["lid", "back", [475, -150, 325, 150], "top"],
  ["tuck", "lid", [475, -205, 325, 55], "top", "rt"],
  ["sideA", "back", [800, 0, 150, 450], "right"],
  ["glue", "sideA", [950, 0, 50, 450], "right", GLUEP],
  ["dustAT", "sideA", [800, -110, 150, 110], "top", DUSTT],
  ["dustAB", "sideA", [800, 450, 150, 110], "bottom", DUSTB],
  ["botLid", "front", [0, 450, 325, 150], "bottom"],
  ["botTuck", "botLid", [0, 600, 325, 55], "bottom", "rb"]
];
const RAD = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a)), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const mul = (a, b) => [0, 1, 2].flatMap(r => [0, 1, 2].map(c => a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]));
const rX = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const rY = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rZ = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const LIGHT = (() => { const v = [-.38, -.8, .52], l = Math.hypot(...v); return v.map(x => x / l); })();
const poly = (pts, w, h, mirror) => `polygon(${pts.map(([x, y]) => `${((mirror ? w - x : x) / w * 100).toFixed(2)}% ${(y / h * 100).toFixed(2)}%`).join(",")})`;

function Carton(host, o = {}) {
  const T = o.theme || "day"; mountDefs(T);
  host.classList.add("pk-stage");
  const box = document.createElement("div"); box.className = "pk-box"; host.appendChild(box);
  const shadow = o.shadow === false ? null : host.insertBefore(Object.assign(document.createElement("div"), { className: "pk-shadow" }), box);
  const N = {};
  PANELS.forEach(([name, parent, r, att, clip]) => {
    const p = document.createElement("div"); p.className = "pk-p pk-" + att; p.dataset.p = name;
    const fo = document.createElement("div"), fi = document.createElement("div"); fo.className = "pk-fo"; fi.className = "pk-fi";
    fo.innerHTML = `<svg viewBox="${r.join(" ")}" preserveAspectRatio="none"><use href="#pk-art-${T}"/></svg><i class="pk-gl"></i><i class="pk-sh"></i>`;
    fi.innerHTML = `<i class="pk-sh"></i>`;
    if (Array.isArray(clip)) { fo.style.clipPath = poly(clip, r[2], r[3]); fi.style.clipPath = poly(clip, r[2], r[3], true); }
    if (clip === "rt") fo.style.borderRadius = fi.style.borderRadius = "5.2% 5.2% 0 0 / 31% 31% 0 0";
    if (clip === "rb") fo.style.borderRadius = fi.style.borderRadius = "0 0 5.2% 5.2% / 0 0 31% 31%";
    if (name === "glue") fo.style.boxShadow = "none";
    p.append(fo, fi); (parent ? N[parent].el : box).appendChild(p);
    N[name] = { el: p, r, att, fo, shO: fo.querySelector(".pk-sh"), shI: fi.querySelector(".pk-sh") };
  });
  // the seal label, split along the top front edge: half on the front, half on the top flap (turned 180°)
  const sealEls = [];
  if (o.seal !== false) {
    const s1 = document.createElement("div"), s2 = document.createElement("div");
    s1.className = "pk-seal"; s2.className = "pk-seal pk-seal-l";
    s1.innerHTML = s2.innerHTML = `<svg viewBox="-75 -75 150 150"><use href="#pk-seal-${T}"/></svg>`;
    Object.assign(s1.style, { left: "26.923%", top: "-16.667%", width: "46.154%", height: "33.333%" });
    Object.assign(s2.style, { left: "26.923%", top: "-50%", width: "46.154%", height: "100%" });
    N.front.fo.insertBefore(s1, N.front.fo.querySelector(".pk-gl")); N.lid.fo.insertBefore(s2, N.lid.fo.querySelector(".pk-gl"));
    sealEls.push(s1, s2);
  }
  // anchors for callouts and panel tags; the browser does the projection
  const anchors = {};
  const anchor = (id, panel, x, y) => { const n = N[panel], a = document.createElement("span"); a.className = "pk-a"; a.style.left = ((x - n.r[0]) / n.r[2] * 100) + "%"; a.style.top = ((y - n.r[1]) / n.r[3] * 100) + "%"; n.fo.appendChild(a); anchors[id] = { el: a, panel }; return a; };
  CALLOUTS.forEach(c => anchor(c.id, c.panel, ...c.at));
  PANELS.forEach(([name, , r]) => anchor("p:" + name, name, r[0] + r[2] / 2, r[1] + r[3] / 2));
  anchor("seal", "front", 162.5, 0);
  (o.anchors || []).forEach(a => anchor(...a));
  // optional flat template overlay, aligned with the 3D carton when it lies flat
  let flat = null;
  if (o.flat) { flat = document.createElement("div"); flat.className = "pk-flat"; flat.innerHTML = flatSVG(T, o.flatId || ("fl" + Math.random().toString(36).slice(2, 7)), o.flatOpts); host.appendChild(flat); }

  const S = Object.assign({ f: 1, seal: 1, rx: -16, ry: -32, rz: 0, zoom: 1, gap: 0, ox: 0, oy: 0, focus: null, k: null, shadow: 1, sealLift: 0 }, o.state || {});
  let kPx = 1, kc = 1, kf = 1, SW = 0, SH = 0;
  const normals = {};
  function resize() {
    SW = host.clientWidth; SH = host.clientHeight;
    kc = Math.min(SH * (o.fitClosed || .6) / H, SW * (o.fitClosedW || .62) / 480);
    kf = Math.min(SW * (o.fitFlatW || .94) / VB[2], SH * (o.fitFlatH || .94) / VB[3]);
    kPx = Math.max(kc, kf) * (o.maxZoom || 1);
    PANELS.forEach(([name, , r]) => { const e = N[name].el.style; e.width = r[2] * kPx + "px"; e.height = r[3] * kPx + "px"; });
    if (flat) { const w = VB[2] * kf, h = VB[3] * kf; Object.assign(flat.style, { width: w + "px", height: h + "px", left: (SW - w) / 2 + "px", top: (SH - h) / 2 + "px" }); }
    render();
  }
  function render() {
    const f = S.f, g = S.gap * kPx;
    const pw = ease(seg(f, 0, .45)), pg = ease(seg(f, .26, .46)), pd = ease(seg(f, .46, .66)), pl = ease(seg(f, .62, .86)), pt = ease(seg(f, .82, 1));
    const set = (n, tr) => N[n].el.style.transform = tr;
    ["sideB", "back", "sideA"].forEach(n => set(n, `translate3d(${g}px,0,0) rotateY(${90 * pw}deg)`));
    set("glue", `translate3d(${g * .6}px,0,0) rotateY(${92 * pg}deg)`);
    set("lid", `translate3d(0,${-g}px,0) rotateX(${90 * pl}deg)`); set("tuck", `translate3d(0,${-g * .6}px,0) rotateX(${92 * pt}deg)`);
    set("botLid", `translate3d(0,${g}px,0) rotateX(${-90 * pl}deg)`); set("botTuck", `translate3d(0,${g * .6}px,0) rotateX(${-92 * pt}deg)`);
    ["dustBT", "dustAT"].forEach(n => set(n, `translate3d(0,${-g}px,0) rotateX(${94 * pd}deg)`));
    ["dustBB", "dustAB"].forEach(n => set(n, `translate3d(0,${g}px,0) rotateX(${-94 * pd}deg)`));
    // closed and not exploded: the flaps inside the carton are hidden, so near-coplanar faces never sort through the walls
    const shut = f >= .999 && S.gap === 0;
    ["tuck", "botTuck", "glue", "dustBT", "dustBB", "dustAT", "dustAB"].forEach(n => N[n].el.style.visibility = shut ? "hidden" : "");
    const m = pw, ms = ease(seg(f, .55, 1)); // the camera pulls back as soon as the flaps open, before the walls do
    const pv = S.focus || [lerp(500, W / 2, m), 225, lerp(0, -D / 2, m)];
    const kT = S.k != null ? S.k : lerp(kf, kc, ms) * S.zoom, sc = kT / kPx;
    const cx = SW / 2 + S.ox, cy = SH / 2 + S.oy;
    box.style.transform = `translate3d(${cx}px,${cy}px,0) scale3d(${sc},${sc},${sc}) rotateX(${S.rx}deg) rotateY(${S.ry}deg) rotateZ(${S.rz}deg) translate3d(${-pv[0] * kPx}px,${-pv[1] * kPx}px,${-pv[2] * kPx}px)`;
    // shading: each face's normal against one light, from the same rotations the CSS uses
    const R = mul(mul(rX(S.rx), rY(S.ry)), rZ(S.rz));
    const M = { front: R };
    M.sideB = mul(M.front, rY(90 * pw)); M.back = mul(M.sideB, rY(90 * pw)); M.sideA = mul(M.back, rY(90 * pw)); M.glue = mul(M.sideA, rY(92 * pg));
    M.lid = mul(M.back, rX(90 * pl)); M.tuck = mul(M.lid, rX(92 * pt)); M.botLid = mul(M.front, rX(-90 * pl)); M.botTuck = mul(M.botLid, rX(-92 * pt));
    M.dustBT = mul(M.sideB, rX(94 * pd)); M.dustBB = mul(M.sideB, rX(-94 * pd)); M.dustAT = mul(M.sideA, rX(94 * pd)); M.dustAB = mul(M.sideA, rX(-94 * pd));
    const amb = o.ambient ?? .6, str = o.shade ?? .9;
    for (const n in M) { const q = M[n], nx = q[2], ny = q[5], nz = q[8]; normals[n] = nz;
      const d = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
      N[n].shO.style.opacity = ((1 - (amb + (1 - amb) * Math.max(0, d))) * str).toFixed(3);
      N[n].shI.style.opacity = ((1 - (amb + (1 - amb) * Math.max(0, -d))) * str * .9 + .06).toFixed(3); }
    sealEls.forEach((e, i) => { e.style.opacity = S.seal; e.style.transform = `${i ? "rotate(180deg) " : ""}translateY(${(i ? 1 : -1) * S.sealLift * 30}%) scale(${1 + S.sealLift * .12})`; });
    if (shadow) { const w = 520 * kT, hh = 120 * kT; Object.assign(shadow.style, { width: w + "px", height: hh + "px", transform: `translate(${cx - w / 2}px,${cy + H * .5 * kT * .92 - hh / 2}px)`, opacity: (ms * S.shadow).toFixed(3) }); }
    if (flat) flat.style.transform = `translate(${S.ox}px,${S.oy}px)`;
  }
  const api = {
    el: host, box, flat, anchors, N, S,
    set(s) { Object.assign(S, s); render(); return api; },
    resize, render,
    facing: panel => normals[panel] ?? 1,
    get k() { return { kPx, kc, kf, W: SW, H: SH }; },
    /* screen position of an anchor relative to the host */
    at(id) { const a = anchors[id]; if (!a) return null; const r = a.el.getBoundingClientRect(), h = host.getBoundingClientRect(); return { x: r.left - h.left, y: r.top - h.top, vis: (normals[a.panel] ?? 1) > .12 }; },
    /* a flat-template point (template units) relative to the host */
    flatAt(x, y) { const w = VB[2] * kf, h = VB[3] * kf; return { x: (SW - w) / 2 + S.ox + (x - VB[0]) * kf, y: (SH - h) / 2 + S.oy + (y - VB[1]) * kf }; }
  };
  resize();
  if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(host); else addEventListener("resize", resize);
  return api;
}

/* ================= the flat printer's template ================= */
function flatSVG(T, id, o = {}) {
  const t = THEMES[T], cut = o.cut || t.cut, fold = o.fold || t.fold, glue = o.glue || t.glue, lab = o.label || "#0c0c0b", labBg = o.labelBg || "rgba(255,253,248,.92)";
  const pill = ([n, x, y]) => { const w = n.length * 6.4 + 16; return `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-9" width="${w}" height="17" rx="8.5" fill="${labBg}"/><text y="3.4" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="600" font-size="9" letter-spacing="1.1" fill="${lab}">${n.toUpperCase()}</text></g>`; };
  return `<svg viewBox="${VB.join(" ")}" aria-hidden="true">
  <defs>
    <mask id="${id}-bm" maskUnits="userSpaceOnUse" x="-60" y="-260" width="1120" height="980"><path d="${CUT}" fill="#fff" stroke="#fff" stroke-width="${BL * 2}" stroke-linejoin="round"/></mask>
    <clipPath id="${id}-cc"><path d="${CUT}"/></clipPath>
    <pattern id="${id}-h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="2.6" height="7" fill="${glue}"/></pattern>
  </defs>
  <g class="fl-board"><path d="${CUT}" fill="${t.board}"/></g>
  <g class="fl-art"><g class="fl-bleed" mask="url(#${id}-bm)" opacity=".42"><use href="#pk-art-${T}"/></g><g clip-path="url(#${id}-cc)"><use href="#pk-art-${T}"/></g></g>
  <g class="fl-glue"><path d="${GLUE}" fill="url(#${id}-h)" stroke="${glue}" stroke-width="1.6"/></g>
  <g class="fl-safe" fill="none" stroke="${o.safe || "#ffffff"}" stroke-width="1.6" stroke-dasharray="5 4"><path d="M937.5 6V444M12.5 6V444"/></g>
  <g class="fl-seal" fill="none" stroke="${o.sealGuide || "#ffffff"}" stroke-width="1.6" stroke-dasharray="3 4"><path d="M87.5 0A75 75 0 0 0 237.5 0M562.5 -150A75 75 0 0 0 712.5 -150"/></g>
  <path class="fl-cut" d="${CUT}" fill="none" stroke="${cut}" stroke-width="2.8" stroke-linejoin="round"/>
  <path class="fl-fold" d="${FOLDS}" fill="none" stroke="${fold}" stroke-width="2.4" stroke-dasharray="10 6"/>
  <g class="fl-names">${NAMES.map(pill).join("")}</g>
  <g class="fl-dims" font-family="JetBrains Mono, monospace" font-size="11" fill="${o.dim || "#3b3a35"}">
    <path d="M0 684V700M1000 684V700M0 692H1000" stroke="${o.dim || "#3b3a35"}" fill="none"/><text x="500" y="716" text-anchor="middle">10.000 in flat · example</text>
    <path d="M-24 -205H-8M-24 655H-8M-16 -205V655" stroke="${o.dim || "#3b3a35"}" fill="none"/><text x="-26" y="225" text-anchor="middle" transform="rotate(-90 -26 225)">8.600 in</text>
  </g>
  </svg>`;
}

/* ================= approval proof (sample) ================= */
function proofSVG(T, id) {
  const t = THEMES[T], s = .64, ox = 64, oy = 150;
  const P = (x, y) => [ox + (x + 40) * s, oy + (y + 245) * s];
  const dimH = (x0, x1, y, label) => { const [a, yy] = P(x0, y), [b] = P(x1, y); return `<path d="M${a} ${yy - 5}V${yy + 5}M${b} ${yy - 5}V${yy + 5}M${a} ${yy}H${b}" stroke="#3b3a35" fill="none" stroke-width="1"/><text x="${(a + b) / 2}" y="${yy - 7}" text-anchor="middle">${label}</text>`; };
  const ring = (cid, x, y) => { const [a, b] = P(x, y); return `<g><circle cx="${a}" cy="${b}" r="11" fill="${t.accent}"/><text x="${a}" y="${b + 4.2}" text-anchor="middle" font-family="Oswald, sans-serif" font-weight="700" font-size="13" fill="#fff">${cid}</text></g>`; };
  const box = (y, label) => `<rect x="830" y="${y - 12}" width="15" height="15" rx="2" fill="none" stroke="#0c0c0b" stroke-width="1.4"/><text x="854" y="${y}" font-family="Manrope, sans-serif" font-weight="600" font-size="14" fill="#0c0c0b">${label}</text>`;
  return `<svg viewBox="0 0 1100 850" role="img" aria-label="Sample approval proof for the Dead Coast Sticker Pack carton: the flat template with dimensions, panel names, the three callouts and a client sign-off block">
  <defs><clipPath id="${id}-c"><path d="${CUT}"/></clipPath><pattern id="${id}-h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="2.6" height="7" fill="${t.glue}"/></pattern>
    <mask id="${id}-bm" maskUnits="userSpaceOnUse" x="-60" y="-260" width="1120" height="980"><path d="${CUT}" fill="#fff" stroke="#fff" stroke-width="25" stroke-linejoin="round"/></mask></defs>
  <rect width="1100" height="850" fill="#fffefb"/>
  <rect x="24" y="24" width="1052" height="802" fill="none" stroke="#d9d4c6"/>
  <text x="48" y="74" font-family="Oswald, sans-serif" font-weight="700" font-size="34" fill="#0c0c0b">APPROVAL PROOF</text>
  <text x="48" y="100" font-family="Manrope, sans-serif" font-weight="600" font-size="15" fill="#47453f">Dead Coast Sticker Pack · reverse tuck-end carton · studio concept</text>
  <text x="48" y="122" font-family="JetBrains Mono, monospace" font-size="11.5" letter-spacing="1" fill="#77736a">REV B · 1 OF 1 · ARTWORK ON THE PRINTER’S TEMPLATE (ILLUSTRATIVE HERE)</text>
  <g transform="translate(${ox + 40 * s} ${oy + 245 * s}) scale(${s})">
    <g mask="url(#${id}-bm)" opacity=".35"><use href="#pk-art-${T}"/></g>
    <g clip-path="url(#${id}-c)"><use href="#pk-art-${T}"/></g>
    <path d="${GLUE}" fill="url(#${id}-h)"/>
    <path d="${CUT}" fill="none" stroke="${t.cut}" stroke-width="3" stroke-linejoin="round"/>
    <path d="${FOLDS}" fill="none" stroke="${t.fold}" stroke-width="2.6" stroke-dasharray="10 6"/>
    ${NAMES.slice(0, 5).map(([n, x, y]) => `<text x="${x}" y="${y === 225 ? 262 : y + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="15" letter-spacing="2" fill="#fff" stroke="#0c0c0b" stroke-width="3.4" paint-order="stroke">${n.toUpperCase()}</text>`).join("")}
  </g>
  <g font-family="JetBrains Mono, monospace" font-size="11" fill="#3b3a35">
    ${dimH(0, 325, -232, "3.250")}${dimH(325, 475, -232, "1.500")}${dimH(475, 800, -232, "3.250")}${dimH(800, 950, -232, "1.500")}${dimH(950, 1000, -232, ".500")}
    ${dimH(0, 1000, 690, "10.000 in flat")}
    ${(() => { const [x, a] = P(-22, 0), [, b] = P(-22, 450); return `<path d="M${x - 5} ${a}H${x + 5}M${x - 5} ${b}H${x + 5}M${x} ${a}V${b}" stroke="#3b3a35" fill="none"/><text x="${x - 8}" y="${(a + b) / 2}" text-anchor="middle" transform="rotate(-90 ${x - 8} ${(a + b) / 2})">4.500 in</text>`; })()}
  </g>
  ${CALLOUTS.map(c => ring(c.id, c.flat[0], c.flat[1])).join("")}
  <g font-family="Manrope, sans-serif">
    <text x="830" y="176" font-family="JetBrains Mono, monospace" font-weight="700" font-size="11" letter-spacing="1.6" fill="#77736a">SPECIFICATION · EXAMPLE VALUES</text>
    ${[["Finished", "3.250 × 1.500 × 4.500 in"], ["Flat", "10.000 × 8.600 in"], ["Bleed", "0.125 in past the cut"], ["Board", "Carton board, per printer"], ["Inks", "CMYK + spot red"], ["Seal label", "Ø 1.500 in, own template"]].map(([k, v], i) => `<text x="830" y="${204 + i * 24}" font-size="12.5" fill="#77736a">${k}</text><text x="912" y="${204 + i * 24}" font-size="12.5" font-weight="600" fill="#0c0c0b">${v}</text>`).join("")}
    <text x="830" y="372" font-family="JetBrains Mono, monospace" font-weight="700" font-size="11" letter-spacing="1.6" fill="#77736a">LINES</text>
    <path d="M830 392h34" stroke="${t.cut}" stroke-width="3"/><text x="874" y="396" font-size="12.5" fill="#0c0c0b">Cut</text>
    <path d="M930 392h34" stroke="${t.fold}" stroke-width="2.6" stroke-dasharray="8 5"/><text x="974" y="396" font-size="12.5" fill="#0c0c0b">Fold</text>
    <rect x="830" y="410" width="34" height="13" fill="url(#${id}-h)"/><text x="874" y="421" font-size="12.5" fill="#0c0c0b">Glue (no ink)</text>
    <text x="830" y="470" font-family="JetBrains Mono, monospace" font-weight="700" font-size="11" letter-spacing="1.6" fill="#77736a">YOU CHECK</text>
    ${box(498, "Copy")}${box(526, "Panels")}${box(554, "Size")}${box(582, "Appearance")}
    <text x="830" y="642" font-size="12.5" fill="#77736a">Approved by</text><path d="M912 644H1050" stroke="#0c0c0b"/>
    <text x="830" y="676" font-size="12.5" fill="#77736a">Date</text><path d="M912 678H1050" stroke="#0c0c0b"/>
    <text x="830" y="760" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing=".6" fill="#77736a">SAMPLE PROOF · VALUES ARE EXAMPLES</text>
    <text x="830" y="776" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing=".6" fill="#77736a">WESTCOSE DESIGNS · BAKERSFIELD, CA</text>
  </g>
  <g transform="translate(940 92) rotate(-8)"><rect x="-74" y="-24" width="148" height="44" rx="6" fill="none" stroke="${t.accent}" stroke-width="3"/><text y="7" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="19" letter-spacing="4" fill="${t.accent}">SAMPLE</text></g>
  </svg>`;
}

/* ================= one annotated preflight detail: the front/side corner and the seal edge ================= */
const PREFLIGHT = [
  { n: 1, at: [262, -6], k: "Bleed", v: "Art runs 0.125 in past the cut on every cut edge." },
  { n: 2, at: [471, -60], k: "Technical layer", v: "Dieline on its own named spot layer, set to overprint, so it never prints." },
  { n: 3, at: [150, 150], k: "Effective resolution", v: "Placed art is above the printer’s minimum at final size." },
  { n: 4, at: [300, 26], k: "Fonts", v: "Embedded in the PDF; small copy checked at size." }
];
function preflightSVG(T, id, o = {}) {
  const t = THEMES[T], vb = [96, -70, 400, 300];
  return `<svg viewBox="${vb.join(" ")}" role="img" aria-label="Annotated preflight detail: bleed past the cut, the dieline layer, placed-art resolution and fonts, marked on the carton's front and side">
  <defs><clipPath id="${id}-cc"><path d="${CUT}"/></clipPath><clipPath id="${id}-v"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"/></clipPath>
    <mask id="${id}-bm" maskUnits="userSpaceOnUse" x="-60" y="-260" width="1120" height="980"><path d="${CUT}" fill="#fff" stroke="#fff" stroke-width="25" stroke-linejoin="round"/></mask>
    <pattern id="${id}-g" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="${o.grid || "rgba(12,12,11,.08)"}" stroke-width=".6"/></pattern></defs>
  <rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${o.bg || "#f3f0e7"}"/><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="url(#${id}-g)"/>
  <g clip-path="url(#${id}-v)">
    <g mask="url(#${id}-bm)" opacity=".42"><use href="#pk-art-${T}"/></g><g clip-path="url(#${id}-cc)"><use href="#pk-art-${T}"/></g>
    <path d="M-12.5 -12.5H325" stroke="${o.bleedLine || "#c94725"}" stroke-width="1" stroke-dasharray="3 2" fill="none"/>
    <path d="${CUT}" fill="none" stroke="${t.cut}" stroke-width="2" stroke-linejoin="round"/>
    <path d="${FOLDS}" fill="none" stroke="${t.fold}" stroke-width="1.8" stroke-dasharray="8 5"/>
    <rect x="58" y="84" width="209" height="218" fill="none" stroke="${o.mark || "#0c0c0b"}" stroke-width="1.2" stroke-dasharray="4 3"/>
    ${PREFLIGHT.map(p => `<g class="pf-pin" data-n="${p.n}"><circle cx="${p.at[0]}" cy="${p.at[1]}" r="9.5" fill="${o.pin || "#0c0c0b"}" stroke="#fff" stroke-width="1.6"/><text x="${p.at[0]}" y="${p.at[1] + 3.6}" text-anchor="middle" font-family="Oswald, sans-serif" font-weight="700" font-size="11" fill="#fff">${p.n}</text></g>`).join("")}
  </g></svg>`;
}

/* ================= label plates (an optional view): process, spot and the dieline ================= */
function platesMarkup(T, id) {
  const t = THEMES[T];
  const mat = { c: "0 0 0 0 0  0 0 0 0 .68  0 0 0 0 .94  -1 0 0 1 0", m: "0 0 0 0 .93  0 0 0 0 0  0 0 0 0 .55  0 -1 0 1 0", y: "0 0 0 0 1  0 0 0 0 .9  0 0 0 0 0  0 0 -1 1 0", k: "0 0 0 0 .1  0 0 0 0 .1  0 0 0 0 .1  -.42 -.8 -.16 1.12 0" };
  const gull = `<circle r="41" fill="#14283a"/>${img(STK("gull-in-sunglasses"), -40, -42, 80, 80)}`;
  const plate = (k, name, sub, inner) => `<figure class="plate" data-k="${k}"><svg viewBox="-90 -90 180 180"><rect x="-90" y="-90" width="180" height="180" fill="#fff"/>${inner}<circle r="75" fill="none" stroke="rgba(12,12,11,.18)" stroke-width="1" stroke-dasharray="3 3"/></svg><figcaption><b>${name}</b><span>${sub}</span></figcaption></figure>`;
  const filt = `<svg width="0" height="0" style="position:absolute"><defs>${Object.entries(mat).map(([k, v]) => `<filter id="${id}-${k}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${v}"/></filter>`).join("")}</defs></svg>`;
  return filt + [
    plate("c", "Cyan", "Process", `<g filter="url(#${id}-c)">${gull}</g>`),
    plate("m", "Magenta", "Process", `<g filter="url(#${id}-m)">${gull}</g>`),
    plate("y", "Yellow", "Process", `<g filter="url(#${id}-y)">${gull}</g>`),
    plate("k", "Black", "Process", `<g filter="url(#${id}-k)">${gull}</g>`),
    plate("s", "Spot red", "Named with the printer", `<g><circle r="81.25" fill="${t.red}"/><circle r="60.5" fill="none" stroke="#fff" stroke-width="1.5"/><circle r="42" fill="#fff"/><text font-family="Oswald, sans-serif" font-weight="700" font-size="12.6" letter-spacing="2.4" fill="#fff"><textPath href="#pks${T}-at" startOffset="50%" text-anchor="middle">DEAD COAST</textPath></text><text font-family="JetBrains Mono, monospace" font-weight="600" font-size="7.4" letter-spacing="1.3" fill="#fff"><textPath href="#pks${T}-ab" startOffset="50%" text-anchor="middle">STICKER PACK · VOL. 01</textPath></text></g>`),
    plate("d", "Dieline", "Overprint · does not print", `<circle r="75" fill="none" stroke="${t.cut}" stroke-width="2.4"/><text y="4" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" letter-spacing="1" fill="${t.cut}">CUT Ø 1.500</text>`)
  ].join("");
}

/* ================= the label at the edge: the seal on its liner, cut on the line or at an offset =================
   shift is in label units (0.01 in). The ghosted ring outside the cut is the waste that strips away. */
function labelSVG(T, id, { shift = [0, 0], bleed = true, edge = false, guides = true, dims = false, liner = "#f6f3ea", ink = "#3b3a35", cut } = {}) {
  const t = THEMES[T], [dx, dy] = shift, cc = cut || t.cut;
  return `<svg viewBox="-112 -104 224 208" role="img" aria-label="Seal label, ${dx || dy ? "cut at an illustrative offset" : "cut on the nominal trim"}">
  <defs><clipPath id="${id}-c"><circle cx="${dx}" cy="${dy}" r="75"/></clipPath><g id="${id}-a">${sealMarkup(T, { id: id + "s", bleed, edge })}</g>
    <filter id="${id}-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-opacity=".28"/></filter></defs>
  <rect x="-112" y="-104" width="224" height="208" fill="${liner}"/>
  <g opacity=".26"><use href="#${id}-a"/></g>
  <g class="lb-piece" filter="url(#${id}-sh)"><g clip-path="url(#${id}-c)"><rect x="-90" y="-90" width="180" height="180" fill="#fffefb"/><use href="#${id}-a"/></g></g>
  <circle cx="${dx}" cy="${dy}" r="75" fill="none" stroke="${cc}" stroke-width="1.3"/>
  <g class="lb-guides" style="opacity:${guides ? 1 : 0}" fill="none" stroke-width=".9">
    <circle r="81.25" stroke="${cc}" stroke-dasharray="3 2.4" opacity=".9"/><circle r="75" stroke="${ink}" stroke-dasharray="1.2 1.8"/><circle r="62.5" stroke="${t.fold}" stroke-dasharray="3 2.4"/>
  </g>
  ${dims ? `<g class="lb-dims" font-family="JetBrains Mono, monospace" font-size="6.4" fill="${ink}">
    <path d="M-75 88V96M75 88V96M-75 92H75" stroke="${ink}" stroke-width=".8" fill="none"/><text x="0" y="101.5" text-anchor="middle">Ø 1.500 in trim</text>
    <path d="M57.5 -57.5L80 -80H104" stroke="${cc}" stroke-width=".8" fill="none"/><text x="104" y="-83" text-anchor="end" fill="${cc}">bleed 0.0625 in</text>
    <path d="M-44.2 44.2L-80 80H-104" stroke="${t.fold}" stroke-width=".8" fill="none"/><text x="-104" y="77" fill="${t.fold}">safe 0.125 in</text>
    <text x="-104" y="-90" font-weight="700" letter-spacing=".6" fill="${ink}" opacity=".7">EXAMPLE VALUES</text>
  </g>` : ""}
  ${dx || dy ? `<g font-family="JetBrains Mono, monospace" font-size="6.4" fill="${cc}"><text x="-104" y="-90" font-weight="700" letter-spacing=".6">CUT SHIFTED 0.050 IN · ILLUSTRATIVE</text></g>` : ""}
  </svg>`;
}

/* ================= copy both concepts share (the brief's sections 3 and 4) ================= */
const COPY = {
  hero: { h: "See how it will print, cut and fold.", lede: "I design labels and packaging artwork on your printer’s template and prepare an approval proof you can check before production.",
    caption: "Studio concept · Dead Coast Sticker Pack, with artwork from WestCose World" },
  substrate: { k: "Substrate", t: "White semi-gloss paper label", ex: "Example choice", d: "Paper tears when the flap is opened, so the seal shows the pack has been opened. The coated face holds a clean, solid red." },
  color: { k: "One color decision", t: "Dead Coast red, specified once", ex: "Example spec", d: "The carton board and the label paper print the red as the same spot ink, named with the printer. Two stocks from two runs land on one red.",
    screen: "#D8322A on screen", proof: "Spot red on the printer’s proof", note: "The screen preview illustrates the decision. The printer’s physical proof on the actual stock confirms it." },
  plates: "Named cut and technical layers, overprint and output visibility follow the vendor’s workflow.",
  client: [["Copy", "Every word, number and claim, panel by panel."], ["Panels", "The right artwork on the right panel, the right way up."], ["Size", "Finished dimensions against your product."], ["Appearance", "Color, finish and the overall look on the proof."]],
  file: [["Effective resolution", "Placed art at final size meets the printer’s minimum."], ["Fonts", "Embedded, and small copy checked at size."], ["Links", "Every placed file present and current."], ["Bleed", "Art past every cut edge by the printer’s allowance."], ["Color", "CMYK and spot inks named to the printer’s spec."], ["Technical layers", "Dieline and finishing marks on their own named layers."], ["PDF preset", "Exported with the preset the printer requested."]],
  pdf: { file: "DC-sticker-pack_carton_print.pdf", rows: [["Job", "Dead Coast Sticker Pack · carton"], ["Flat size", "10.000 × 8.600 in + 0.125 in bleed"], ["Inks", "CMYK + spot red"], ["Dieline", "Own spot layer · overprint · no print"], ["Preset", "As the printer requests"], ["Proof", "Approved · Rev B"]] },
  ask: [["What are you making?", "A carton, a label, a sleeve or a set."], ["Which versions do you need?", "Flavors, sizes, scents or languages."], ["Is there an existing brand or artwork?", "Or does the package need its look developed?"], ["Has your printer sent a template?", "If so, it sets the dieline and the measurements."]],
  bring: ["Supplied dimensions", "Material", "Print process", "Required copy"],
  early: "An early project can start with the product and the format you have in mind. Final production dimensions and output requirements come from your printer.",
  scope: "Sample proof. Source files and physical proof coordination follow the agreed scope."
};

window.PACK = { DIM, CUT, FOLDS, GLUE, VB, NAMES, CALLOUTS, THEMES, STICKERS, MARK, SEAL, PREFLIGHT, COPY, mountDefs, setStripe, Carton, flatSVG, sealMarkup, labelSVG, proofSVG, preflightSVG, platesMarkup, ease, seg };
})();
