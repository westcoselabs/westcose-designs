/* Shared runtime for the Brand Identity landing concepts 04–06, told through WestCose Designs' own kit.
   Load order: westcose.js · gsap · ScrollTrigger · Lenis · bi.js · wc.js */
(() => {
"use strict";
const { $, $$, clamp, lerp, reduce, hex, loadSrc } = WC;
const K = window.WC_KIT || {}, SV = window.WC_SVG || {};
const A = "assets/wc/";

/* screen references sampled from the kit files — print colors are set with the printer */
const COL = { ink: "#231f20", black: "#000000", white: "#ffffff", gold: "#d5a75a", ring: "#ce8d2b", grey: "#9d9d9d", heather: "#4e5253" };

/* ===== contrast (WCAG relative luminance) ===== */
const lum = h => { const [r, g, b] = hex(h).map(c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const verdict = r => r >= 4.5 ? { k: "ok", t: "Stays legible" } : r >= 3 ? { k: "weak", t: "Weak at a distance" } : { k: "bad", t: "Disappears" };

/* ===== the two cap proofs, plus each one recolored with the other script for comparison =====
   Hats 2022-05.jpg = grey crown, black script · Hats 2022-07.jpg = dark heather crown, white script.
   Boxes are the script's area in the 1400 px exports; only pixels of the puff script are changed, so the 3D shading survives. */
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
let capP = null;
function capVariants() {
  if (capP) return capP;
  const make = (im, box, fn) => {
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const s = c.width / 1400, [bx, by, bw, bh] = box.map(v => Math.round(v * s));
    // the studio-white backdrop, flood-filled from the corner, is never recolored (the letters sit inside the crown)
    const all = x.getImageData(0, 0, c.width, c.height).data, CW = c.width, CH = c.height, bg = new Uint8Array(CW * CH), stack = [0];
    const white = j => all[j * 4] > 244 && all[j * 4 + 1] > 244 && all[j * 4 + 2] > 244;
    while (stack.length) { const j = stack.pop(); if (bg[j] || !white(j)) continue; bg[j] = 1; const px = j % CW, py = (j / CW) | 0; if (px > 0) stack.push(j - 1); if (px < CW - 1) stack.push(j + 1); if (py > 0) stack.push(j - CW); if (py < CH - 1) stack.push(j + CW); }
    const id = x.getImageData(bx, by, bw, bh), d = id.data, F = 26 * s;
    for (let i = 0; i < d.length; i += 4) {
      const px = (i >> 2) % bw, py = ((i >> 2) / bw) | 0;
      if (bg[(by + py) * CW + bx + px]) continue;
      const edge = clamp(Math.min(px, bw - px, py, bh - py) / F);
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, L = .2126 * r + .7152 * g + .0722 * b;
      const [m, v] = fn(L), k = m * edge;
      d[i] = (r + (v - r) * k) * 255; d[i + 1] = (g + (v - g) * k) * 255; d[i + 2] = (b + (v * 1.01 - b) * k) * 255;
    }
    x.putImageData(id, bx, by);
    x.fillStyle = "#fff"; x.fillRect(c.width * .45, c.height * .93, c.width * .55, c.height * .07); // the proof's "COLOR:" caption no longer applies
    return c.toDataURL("image/webp", .9);
  };
  return capP = Promise.all([loadSrc(K.capGray.src), loadSrc(K.capHeather.src)]).then(([g, h]) => ({
    grayBlack: A + "cap-gray.webp",
    heatherWhite: A + "cap-heather.webp",
    grayWhite: make(g, [322, 440, 596, 352], L => [ss(.47, .27, L), clamp(.84 + (L - .14) * 1.15)]),
    heatherBlack: make(h, [350, 552, 560, 316], L => [ss(.56, .8, L), clamp(.07 + (L - .72) * .42)])
  }));
}
const CAP = {
  grey: { crown: COL.grey, name: "Grey crown", proof: "grayBlack", wrong: "grayWhite", right: "black", file: "Website/Hats 2022/Hats 2022-05.jpg", label: "COLOR: Grey / Black" },
  heather: { crown: COL.heather, name: "Dark heather crown", proof: "heatherWhite", wrong: "heatherBlack", right: "white", file: "Website/Hats 2022/Hats 2022-07.jpg", label: "COLOR: Heather Grey / White" }
};

/* ===== the emblem as applied: Website/Summer 2024/SummerFall Hats 2024-0n.webp (patch on five crowns) ===== */
const PATCH_CAPS = [
  { f: "patch-cap-02.webp", crown: "Black", c: "#1b1b1c" },
  { f: "patch-cap-03.webp", crown: "Heather charcoal", c: "#55565c" },
  { f: "patch-cap-04.webp", crown: "Heather gray / tan", c: "#a3a3a1" },
  { f: "patch-cap-05.webp", crown: "Heather gray / white", c: "#46484a" },
  { f: "patch-cap-01.webp", crown: "Khaki · heather charcoal", c: "#b49c7c" }
];

/* ===== the repeat — measured from the swatch inside each pattern file (units = Illustrator points) =====
   rows every 36; row B is shifted half a tile so the script in row A sits over the monogram in row B */
const PAT = {
  dark: { key: "patDark", file: "Logos/svg/pattern-02.svg", w: 144, h: 144, ground: "#efebe2", ink: COL.ink, guide: "#b8892f",
    a: { script: 59.5, mono: 131 }, b: { mono: 59, script: 131.5 }, label: "Dark artwork · light ground" },
  light: { key: "patLight", file: "Logos/svg/pattern-01.svg", w: 136, h: 144, ground: "#151515", ink: "#fff", guide: "#d5a75a",
    a: { script: 55.5, mono: 126.6 }, b: { mono: 58.6, script: 123.5 }, label: "Light artwork · dark ground" }
};
/* canvas view of a repeat: zoom 0 = close crop on one script + monogram, 1 = the full repeat */
function patternView(canvas, { kind = "dark", close = 128, far = 720, guides = true, labels = true } = {}) {
  const x = canvas.getContext("2d"), R = 8; let P = PAT[kind], tile = null, pat = null, dpr = 1;
  const st = { zoom: 0, guides: 0, cx: 0, cy: 0 };
  const tiles = {};
  const load = k => tiles[k] || (tiles[k] = loadSrc(K[PAT[k].key].src).then(im => {
    const c = document.createElement("canvas"); c.width = PAT[k].w * R; c.height = PAT[k].h * R;
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c;
  }));
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr)); draw(); };
  function draw() {
    const W = canvas.width, H = canvas.height; if (!W || !H) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = P.ground; x.fillRect(0, 0, W, H);
    if (!pat) return;
    const z = st.zoom, e = z * z * (3 - 2 * z), across = close * Math.pow(far / close, e), s = W / across;
    // drift the centre from the close-crop pair (row A script + row B monogram) to a tile corner
    const cx = lerp(P.a.script, P.w * .5, e), cy = lerp(18, P.h * .5, e);
    const ox = W / 2 - cx * s, oy = H / 2 - cy * s;
    pat.setTransform(new DOMMatrix([s / R, 0, 0, s / R, ox, oy]));
    x.fillStyle = pat; x.fillRect(0, 0, W, H);
    const g = st.guides; if (!guides || g <= 0) return;
    x.save(); x.globalAlpha = g; x.strokeStyle = P.guide; x.fillStyle = P.guide;
    const U = (u, v) => [ox + u * s, oy + v * s], lw = Math.max(1, 1.4 * dpr);
    const c0 = Math.floor(-ox / s / P.w) - 1, c1 = Math.ceil((W - ox) / s / P.w) + 1, r0 = Math.floor(-oy / s / 36) - 1, r1 = Math.ceil((H - oy) / s / 36) + 1;
    // row centre lines
    x.lineWidth = lw; x.setLineDash([6 * dpr, 6 * dpr]);
    for (let r = r0; r <= r1; r++) { const [, y] = U(0, r * 36); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    // the column where script (row A) meets monogram (row B)
    x.setLineDash([]); x.lineWidth = lw * 1.4;
    for (let c = c0; c <= c1; c++) { const [cx2] = U(c * P.w + (P.a.script + P.b.mono) / 2, 0); x.globalAlpha = g * .55; x.beginPath(); x.moveTo(cx2, 0); x.lineTo(cx2, H); x.stroke(); }
    // one tile outline
    x.globalAlpha = g; x.lineWidth = lw * 1.6; const [tx, ty] = U(0, -18); x.strokeRect(tx, ty, P.w * s, P.h * s);
    if (labels) {
      x.font = `600 ${Math.round(10.5 * dpr)}px "JetBrains Mono", monospace`; x.textBaseline = "bottom";
      const tag = (t, px, py) => { const m = x.measureText(t).width + 12 * dpr; x.fillStyle = P.guide; x.fillRect(px, py - 18 * dpr, m, 18 * dpr); x.fillStyle = P.ground; x.fillText(t, px + 6 * dpr, py - 4 * dpr); };
      tag(`ONE TILE · ${P.w} × ${P.h}`, tx + 4 * dpr, ty - 4 * dpr);
      const [ax, ay] = U(P.w * .5, 0), [bx, by] = U(P.w * .5, 36);
      if (s * 36 > 34 * dpr) { tag("ROW A · SCRIPT — MONOGRAM", ax + 8 * dpr, ay - 6 * dpr); tag("ROW B · SHIFTED ½ TILE", bx + 8 * dpr, by - 6 * dpr); }
    }
    x.restore();
  }
  function use(k) { P = PAT[k]; return load(k).then(c => { tile = c; pat = x.createPattern(c, "repeat"); draw(); }); }
  use(kind); size(); addEventListener("resize", size);
  return { st, draw, use, get kind() { return P === PAT.dark ? "dark" : "light"; }, size };
}

/* ===== distance fields for rectangular rasters (Felzenszwalb–Huttenlocher) ===== */
const INF = 1e20;
function edt1(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
function edt(g, W, H) {
  const n = Math.max(W, H), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = g[y * W + x]; edt1(f, H, d, v, z); for (let y = 0; y < H; y++) g[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = g[y * W + x]; edt1(f, W, d, v, z); for (let x = 0; x < W; x++) g[y * W + x] = d[x]; }
}
/* signed distance, + inside, from a boolean mask */
function signed(mask, W, H) {
  const N = W * H, gi = new Float64Array(N), go = new Float64Array(N), out = new Float32Array(N);
  for (let i = 0; i < N; i++) { gi[i] = mask[i] ? INF : 0; go[i] = mask[i] ? 0 : INF; }
  edt(gi, W, H); edt(go, W, H);
  for (let i = 0; i < N; i++) out[i] = mask[i] ? Math.sqrt(gi[i]) - .5 : -(Math.sqrt(go[i]) - .5);
  return out;
}
/* unsigned distance to the nearest boundary between labels (for stitch direction across a shape) */
function toEdges(lab, W, H) {
  const N = W * H, g = new Float64Array(N), out = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, l = lab[i];
    const e = (x > 0 && lab[i - 1] !== l) || (x < W - 1 && lab[i + 1] !== l) || (y > 0 && lab[i - W] !== l) || (y < H - 1 && lab[i + W] !== l);
    g[i] = e ? 0 : INF;
  }
  edt(g, W, H); for (let i = 0; i < N; i++) out[i] = Math.sqrt(g[i]); return out;
}
/* draw an image contained in a W×H box with a padding fraction; returns pixel data */
function rasterBox(im, W, H, pad = .06, fill) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true }); if (fill) { x.fillStyle = fill; x.fillRect(0, 0, W, H); }
  const bw = W * (1 - 2 * pad), bh = H * (1 - 2 * pad), k = Math.min(bw / im.naturalWidth, bh / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  return { c, x, d: x.getImageData(0, 0, W, H).data, k, w, h };
}
function dataTex(gl, W, H, px, filter) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  const f = filter || gl.LINEAR;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); return t;
}
/* a pattern tile resampled to a power-of-two square so it can repeat and mipmap in WebGL 1 */
function tileTex(gl, kind, N = 2048) {
  return loadSrc(K[PAT[kind].key].src).then(im => {
    const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d");
    x.fillStyle = PAT[kind].ground; x.fillRect(0, 0, N, N); x.drawImage(im, 0, 0, N, N);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    return t;
  });
}

/* ===== inline SVG with its class names namespaced (Illustrator's .st0–.st3 collide between files) ===== */
function inlineSVG(key, ns, attrs = "") {
  return (SV[key] || "").replace(/\bst(\d+)\b/g, ns + "$1").replace(/ id="[^"]*"/g, "").replace(/ data-name="[^"]*"/g, "").replace("<svg ", `<svg ${attrs} `);
}

/* ===== shared copy: where it goes first, the package, the handoff ===== */
const PLACES = [
  { t: "Cap crown", s: "Headwear", on: true, d: "cap" },
  { t: "Patch", s: "Emblem", on: true, d: "patch" },
  { t: "All-over repeat", s: "Pattern", on: true, d: "pattern" },
  { t: "Website header", s: "Screen", on: false, d: "web" },
  { t: "Tee chest & back", s: "Apparel", on: false, d: "tee" },
  { t: "Social avatar", s: "Screen", on: false, d: "social" },
  { t: "Signs & print", s: "Print", on: false, d: "print" }
];
const PACKAGE = [
  { n: "01", t: "Logo family", d: "Primary, horizontal and vertical signatures, compact emblem options, black, white, reversed and agreed color variants." },
  { n: "02", t: "Visual system", d: "Complementary palettes, type specifications, repeat patterns and practical guidance on scale, spacing and background choice." },
  { n: "03", t: "Applications", d: "Mockups of the agreed placements, so you can see which assets to use." },
  { n: "04", t: "File handoff", d: "Organized editable sources, print vectors and PDFs, and clearly named screen exports." }
];
/* example handoff structure — file names illustrate the organization; each kit's names are set in the handoff */
const TREE = [
  { d: "01 Logo family", f: [
    { id: "script-ai", n: "WestCose-Script_Black.ai", k: "Editable vector" },
    { id: "white-png", n: "WestCose-Script_White.png", k: "Reversed" },
    { id: "mono-ai", n: "WC-Monogram_Black+Gold.ai", k: "Compact" },
    { id: "patch-ai", n: "WestCose-Patch.ai", k: "Emblem" },
    { id: "stacked", n: "Stacked lockup — to confirm", k: "Open item", open: true }] },
  { d: "02 Visual system", f: [
    { id: "palette", n: "Palette.pdf", k: "Screen + print refs" },
    { id: "type", n: "Type-spec.pdf — to confirm", k: "Open item", open: true },
    { id: "pattern", n: "Repeat_Light+Dark.svg", k: "Tiles" }] },
  { d: "03 Applications", f: [
    { id: "caps", n: "Cap-proofs.pdf", k: "Placement" },
    { id: "patchmock", n: "Patch-placement.pdf", k: "Placement" }] },
  { d: "04 Print", f: [
    { id: "print-pdf", n: "WestCose-Script_Black_print.pdf", k: "Vector PDF" },
    { id: "patch-pdf", n: "WestCose-Patch_print.pdf", k: "Vector PDF" }] },
  { d: "05 Screen", f: [
    { id: "web-svg", n: "westcose-script-white.svg", k: "Site header" },
    { id: "favicon", n: "wc-monogram.svg", k: "Icon" },
    { id: "avatar", n: "wc-monogram_avatar.png", k: "Avatar" }] }
];
const DEST = {
  printer: { t: "Printer", s: "Flyers, signs, cards", hit: ["print-pdf", "palette"], why: "Vector PDF + the palette sheet — the printer sets final CMYK or Pantone." },
  maker: { t: "Cap & patch maker", s: "Embroidery, woven", hit: ["script-ai", "white-png", "patch-ai", "caps"], why: "Editable vectors to digitize, plus the cap proofs showing which script goes on which crown." },
  web: { t: "Website", s: "Header, favicon", hit: ["web-svg", "favicon"], why: "Screen exports: the reversed script for a dark header, the monogram for the browser tab." },
  social: { t: "Social", s: "Avatar, posts", hit: ["avatar", "pattern"], why: "The monogram sized for a round avatar, and the repeat for post backgrounds." }
};
function treeHTML(cls = "ftree") {
  return `<div class="${cls}">` + TREE.map(g => `<div class="fd"><span class="dn">▸ ${g.d}</span>${g.f.map(f => `<span class="ff${f.open ? " open" : ""}" data-f="${f.id}"><b>${f.n}</b><i>${f.k}</i></span>`).join("")}</div>`).join("") + "</div>";
}
function finder(root, { tree, out, onPick } = {}) {
  const btns = $$("[data-dest]", root), files = $$("[data-f]", tree || root);
  const pick = k => {
    btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.dest === k));
    const D = DEST[k]; files.forEach(f => f.classList.toggle("hit", D.hit.includes(f.dataset.f)));
    if (out) out.textContent = D.why; onPick && onPick(k, D);
  };
  btns.forEach(b => b.addEventListener("click", () => pick(b.dataset.dest)));
  return pick;
}

/* ===== small helpers ===== */
const onceVisible = (el, fn, rootMargin = "0px 0px -15% 0px") => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin }); io.observe(el); };
function copyHex(root = document) {
  $$("[data-hex]", root).forEach(c => c.addEventListener("click", () => {
    navigator.clipboard && navigator.clipboard.writeText(c.dataset.hex).catch(() => {});
    const em = c.querySelector("em"); if (!em) return; const t = em.textContent; em.textContent = "Copied " + c.dataset.hex; setTimeout(() => em.textContent = t, 1400);
  }));
}

Object.assign(WC, { K, SV, A, COL, lum, contrast, verdict, capVariants, CAP, PATCH_CAPS, PAT, patternView, signed, toEdges, rasterBox, dataTex, tileTex, inlineSVG, PLACES, PACKAGE, TREE, DEST, treeHTML, finder, onceVisible, copyHex });
})();
