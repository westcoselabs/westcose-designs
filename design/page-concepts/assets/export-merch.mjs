// Writes assets/merch/*.webp and assets/merch/merch-data.js for the Apparel & Merch round-2 concepts (C, D).
// Pages open from file://, where the browser refuses canvas reads, so every pixel job runs here instead:
//   · sample screen-print separations (ink + choked underbase) from a one-color flat art
//   · a DTF-style export with the black knocked out to transparency
//   · cap product shots with the white studio sweep removed
//   · die-cut paths traced from each Dead Coast sticker's alpha edge
// Everything generated here is a DEMONSTRATION built from the approved artwork, not a production file.
// Run from the repo root: node design/page-concepts/assets/export-merch.mjs
import sharp from "sharp";
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const PM = join(root, "content/proof-media");
const WCA = join(root, "design/brand-identity-concepts/assets/wc");
const OUT = join(here, "merch");
mkdirSync(OUT, { recursive: true });

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hex = c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
async function raw(file, width) {
  const { data, info } = await sharp(file).resize({ width }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { d: data, w: info.width, h: info.height };
}
async function save(rgba, w, h, name, q = 86) {
  await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: q, alphaQuality: 92 }).toFile(join(OUT, name));
  console.log("  wrote", name, w + "x" + h);
}
function minFilter(src, w, h, r) { // separable square erosion
  const a = new Float32Array(src.length), b = new Float32Array(src.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 1; for (let k = -r; k <= r; k++) { const xx = x + k; m = Math.min(m, xx < 0 || xx >= w ? 0 : src[y * w + xx]); } a[y * w + x] = m; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 1; for (let k = -r; k <= r; k++) { const yy = y + k; m = Math.min(m, yy < 0 || yy >= h ? 0 : a[yy * w + x]); } b[y * w + x] = m; }
  return b;
}
const data = { plates: {}, cuts: {}, caps: {} };

/* ---------- 1 · sample separations: one spot ink + a choked white underbase ---------- */
async function separate(file, key, { width = 1100, lo = .3, hi = .55, choke = 2 } = {}) {
  const { d, w, h } = await raw(file, width), n = w * h, ink = new Float32Array(n);
  let s = [0, 0, 0], c = 0, cover = 0;
  for (let i = 0; i < n; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3] / 255;
    ink[i] = a * ss(lo, hi, (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255);
    if (ink[i] > .96) { s[0] += r; s[1] += g; s[2] += b; c++; }
    cover += ink[i];
  }
  const cream = s.map(v => v / Math.max(c, 1)), under = minFilter(ink, w, h, choke);
  const A = Buffer.alloc(n * 4), B = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    A[i * 4] = cream[0]; A[i * 4 + 1] = cream[1]; A[i * 4 + 2] = cream[2]; A[i * 4 + 3] = Math.round(ink[i] * 255);
    B[i * 4] = B[i * 4 + 1] = B[i * 4 + 2] = 255; B[i * 4 + 3] = Math.round(under[i] * 255);
  }
  await save(A, w, h, `${key}-ink.webp`); await save(B, w, h, `${key}-under.webp`);
  data.plates[key] = { w, h, ink: hex(cream), coverage: +(cover / n).toFixed(3) };
}

/* ---------- 2 · DTF-style export: black knocked out to transparency ---------- */
async function dtf(file, key, width = 1000) {
  const { d, w, h } = await raw(file, width);
  for (let i = 0; i < w * h; i++) { const v = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) / 255; d[i * 4 + 3] = Math.round(255 * ss(.035, .12, v)); }
  await save(d, w, h, `${key}-dtf.webp`, 88);
  data.plates[key] = { w, h };
}

/* ---------- 3 · cap cut-outs: flood the white sweep from the edges, drop the color label ---------- */
async function cutout(file, key, { width = 900, keepTo = .84 } = {}) {
  const { d, w, h } = await raw(file, width), n = w * h;
  const white = i => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], lo = Math.min(r, g, b); return lo > 228 && Math.max(r, g, b) - lo < 16; };
  const bg = new Uint8Array(n), q = new Int32Array(n); let qh = 0, qt = 0;
  const push = i => { if (!bg[i] && white(i)) { bg[i] = 1; q[qt++] = i; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (qh < qt) { const i = q[qh++], x = i % w, y = (i / w) | 0; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (y > 0) push(i - w); if (y < h - 1) push(i + w); }
  const cut = Math.floor(h * keepTo), al = Buffer.alloc(n);
  for (let i = 0; i < n; i++) al[i] = bg[i] || ((i / w) | 0) >= cut ? 0 : 255;
  const soft = await sharp(al, { raw: { width: w, height: h, channels: 1 } }).blur(.9).extractChannel(0).raw().toBuffer();
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) { const a = Math.min(al[i], soft[i]); d[i * 4 + 3] = a; if (a > 10) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  const p = 6; x0 = Math.max(0, x0 - p); y0 = Math.max(0, y0 - p); x1 = Math.min(w - 1, x1 + p); y1 = Math.min(h - 1, y1 + p);
  const ew = x1 - x0 + 1, eh = y1 - y0 + 1;
  await sharp(d, { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: ew, height: eh }).webp({ quality: 86, alphaQuality: 92 }).toFile(join(OUT, `${key}.webp`));
  data.caps[key] = { w: ew, h: eh };
  console.log("  wrote", key + ".webp", ew + "x" + eh);
}

/* ---------- 4 · die-cut paths: dilate the alpha, keep the biggest piece, trace its outer edge ---------- */
const DX = [-1, -1, 0, 1, 1, 1, 0, -1], DY = [0, -1, -1, -1, 0, 1, 1, 1]; // W, NW, N, NE, E, SE, S, SW: clockwise on screen
const dirOf = (x, y) => DX.findIndex((v, k) => v === x && DY[k] === y);
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  let m = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) { const dd = Math.abs(dy * pts[i][0] - dx * pts[i][1] + b[0] * a[1] - b[1] * a[0]) / L; if (dd > m) { m = dd; k = i; } }
  return m > eps ? rdp(pts.slice(0, k + 1), eps).slice(0, -1).concat(rdp(pts.slice(k), eps)) : [a, b];
}
async function trace(file, key, { res = 280, dil = 3, thr = 110, eps = .8 } = {}) {
  const m = await sharp(file).metadata(), sc = res / Math.max(m.width, m.height);
  const gw = Math.round(m.width * sc), gh = Math.round(m.height * sc), P = dil + 3, W = gw + 2 * P, H = gh + 2 * P;
  const al = await sharp(file).resize(gw, gh, { fit: "fill" }).ensureAlpha().extractChannel(3).raw().toBuffer();
  let g = new Uint8Array(W * H);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) g[(y + P) * W + x + P] = al[y * gw + x] > thr ? 1 : 0;
  for (let k = 0; k < dil; k++) {
    const o = g.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (o[i]) continue;
      if (o[i - 1] || o[i + 1] || o[i - W] || o[i + W] || (k % 2 === 0 && (o[i - W - 1] || o[i - W + 1] || o[i + W - 1] || o[i + W + 1]))) g[i] = 1;
    }
  }
  const lab = new Int32Array(W * H), q = new Int32Array(W * H); let best = 0, bestN = 0, id = 0;
  for (let s = 0; s < W * H; s++) {
    if (!g[s] || lab[s]) continue; id++; let qh = 0, qt = 0; q[qt++] = s; lab[s] = id;
    while (qh < qt) { const i = q[qh++]; for (const j of [i - 1, i + 1, i - W, i + W]) if (g[j] && !lab[j]) { lab[j] = id; q[qt++] = j; } }
    if (qt > bestN) { bestN = qt; best = id; }
  }
  const on = (x, y) => lab[y * W + x] === best;
  let sx = -1, sy = -1;
  outer: for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { sx = x; sy = y; break outer; }
  let px = sx, py = sy, b = 0; const pts = [[sx, sy]];
  for (let it = 0; it < W * H * 4; it++) {
    let found = false;
    for (let k = 1; k <= 8; k++) {
      const dd = (b + k) % 8, nx = px + DX[dd], ny = py + DY[dd];
      if (on(nx, ny)) { const pd = (dd + 7) % 8; b = dirOf(px + DX[pd] - nx, py + DY[pd] - ny); px = nx; py = ny; found = true; break; }
    }
    if (!found || (px === sx && py === sy && b === 0)) break;
    if (px === sx && py === sy && pts.length > 8) break;
    pts.push([px, py]);
  }
  let far = 0, fd = 0; // a closed loop starts and ends on one point, so split it at the far side before simplifying
  pts.forEach((p, i) => { const dd = Math.hypot(p[0] - sx, p[1] - sy); if (dd > fd) { fd = dd; far = i; } });
  const simp = rdp(pts.slice(0, far + 1), eps).slice(0, -1).concat(rdp(pts.slice(far).concat([pts[0]]), eps).slice(0, -1));
  const u = 1000 / gw, X = p => ((p[0] - P + .5) * u), Y = p => ((p[1] - P + .5) * u), n = simp.length;
  let d = `M${X(simp[0]).toFixed(1)} ${Y(simp[0]).toFixed(1)}`;
  for (let i = 0; i < n; i++) { // closed Catmull-Rom → cubic Bézier
    const p0 = simp[(i - 1 + n) % n], p1 = simp[i], p2 = simp[(i + 1) % n], p3 = simp[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${X(c1).toFixed(1)} ${Y(c1).toFixed(1)} ${X(c2).toFixed(1)} ${Y(c2).toFixed(1)} ${X(p2).toFixed(1)} ${Y(p2).toFixed(1)}`;
  }
  data.cuts[key] = { vb: [1000, Math.round(1000 * gh / gw)], d: d + "Z", pts: n };
}

/* ---------- 5 · the Lafferty Daniels cap sheet, one tile per cap (4 columns × 3 rows) ---------- */
async function capSheet(file, { cols = [0, .262, .5, .74, 1], rows = [0, .345, .655, 1], out = 640 } = {}) {
  const meta = await sharp(file).metadata(), W = meta.width, H = meta.height;
  const { data: px } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  data.ldcaps = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x0 = Math.round(cols[c] * W), x1 = Math.round(cols[c + 1] * W), y0 = Math.round(rows[r] * H), y1 = Math.round(rows[r + 1] * H);
    let bx0 = x1, by0 = y1, bx1 = x0, by1 = y0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 3; if (Math.min(px[i], px[i + 1], px[i + 2]) < 236) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); } }
    const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2;
    let w = (bx1 - bx0) * 1.12, h = (by1 - by0) * 1.12; if (w / h < 4 / 3) w = h * 4 / 3; else h = w * 3 / 4;
    const left = Math.round(cx - w / 2), top = Math.round(cy - h / 2), ew = Math.round(w), eh = Math.round(h);
    const pad = { left: Math.max(0, -left), top: Math.max(0, -top), right: Math.max(0, left + ew - W), bottom: Math.max(0, top + eh - H) };
    const name = `ld-cap-${r + 1}${c + 1}.webp`;
    await sharp(file).removeAlpha().extend({ ...pad, background: "#ffffff" }).extract({ left: left + pad.left, top: top + pad.top, width: ew, height: eh }).resize({ width: out }).webp({ quality: 86 }).toFile(join(OUT, name));
    data.ldcaps.push({ key: `${r + 1}${c + 1}`, w: out, h: Math.round(out * eh / ew) });
    console.log("  wrote", name);
  }
}

console.log("cap sheet");
await capSheet(join(PM, "logo-design/lafferty-daniels/lafferty-hats-full.webp"));
console.log("separations");
await separate(join(WCA, "surf-and-turf.webp"), "surf-turf", { width: 1000 });
await separate(join(PM, "illustration/westcose-portfolio/studio-marks/westcose-art-west-cose-or-nothing.webp"), "wcon", { width: 1200 });
console.log("dtf");
await dtf(join(PM, "illustration/westcose-portfolio/posters/westcose-art-low-tide-high-risk.webp"), "lthr");
console.log("caps");
for (const k of ["01", "02", "03", "04", "05"]) await cutout(join(WCA, `patch-cap-${k}.webp`), `patch-cap-${k}`);
await cutout(join(WCA, "cap-gray.webp"), "cap-gray", { width: 1000, keepTo: .9 });
await cutout(join(WCA, "cap-heather.webp"), "cap-heather", { width: 1000, keepTo: .9 });
console.log("die-cut paths");
const STK = ["beach-chair", "beware-of-the-locals", "cooler-raid", "dead-coast-lettering", "dead-coast-pier", "diving-gull", "drunk-seagull-social-club", "fish-chips", "fishbones", "gull-in-sunglasses", "gull-with-a-can", "gullty-as-charged", "local-menace", "off-duty", "pier-pressure", "spilled-drink"];
for (const k of STK) await trace(join(PM, `illustration/westcose-world/stickers/dead-coast-stickers-${k}.webp`), k);
console.log("  traced", Object.entries(data.cuts).map(([k, v]) => k + ":" + v.pts).join(" "));
writeFileSync(join(OUT, "merch-data.js"), `/* generated by export-merch.mjs — demonstrations derived from approved artwork */\nwindow.MERCH_DATA=${JSON.stringify(data)};\n`);
console.log("wrote merch-data.js");
