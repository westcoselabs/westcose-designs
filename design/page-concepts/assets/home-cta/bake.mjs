// Bakes the chrome icons for the closing call to action (home-cta-a.html).
// From the repository root:  node design/page-concepts/assets/home-cta/bake.mjs [--preview]
//
// Each silhouette is inflated into a smooth balloon: solve laplace(u) = -1 inside the
// shape, so z*z = k*u has the silhouette as its seam (the same fields the Molten hero uses).
// Mixing two fields is a melt between the shapes. Output: pack.js (works from disk).
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const N = 256;

// ---------------------------------------------------------------- silhouettes
// Phosphor's fill weight where it is already a full shape; drawn here where a fuller
// shape holds a better reflection than an icon outline.
const P = {
  // Phosphor PaperPlaneTilt (fill)
  plane: `<path d="M231.4,44.34s0,.1,0,.15l-58.2,191.94a15.88,15.88,0,0,1-14,11.51q-.69.06-1.38.06a15.86,15.86,0,0,1-14.42-9.15L107,164.15a4,4,0,0,1,.77-4.58l57.92-57.92a8,8,0,0,0-11.31-11.31L96.43,148.26a4,4,0,0,1-4.58.77L17.08,112.64a16,16,0,0,1,2.49-29.8l191.94-58.2.15,0A16,16,0,0,1,231.4,44.34Z"/>`,
  // Phosphor Sparkle (fill), the big star and its larger companion
  spark: `<path d="M208,144a15.78,15.78,0,0,1-10.42,14.94L146,178l-19,51.62a15.92,15.92,0,0,1-29.88,0L78,178l-51.62-19a15.92,15.92,0,0,1,0-29.88L78,110l19-51.62a15.92,15.92,0,0,1,29.88,0L146,110l51.62,19A15.78,15.78,0,0,1,208,144Z"/>
    <path d="M152,48h16V64a8,8,0,0,0,16,0V48h16a8,8,0,0,0,0-16H184V16a8,8,0,0,0-16,0V32H152a8,8,0,0,0,0,16Z" transform="translate(176 40) scale(1.5) translate(-176 -40)"/>`,
  // A desk calendar: two rings, a header, and a day already ticked off.
  calendar: `<defs><mask id="m-NAME"><rect width="256" height="256" fill="#000"/>
      <rect x="22" y="44" width="212" height="192" rx="40" fill="#fff"/>
      <rect x="0" y="98" width="256" height="14" fill="#000"/>
      <path d="M86 170 116 198 172 140" fill="none" stroke="#000" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="60" y="6" width="48" height="76" rx="24" fill="#000"/>
      <rect x="148" y="6" width="48" height="76" rx="24" fill="#000"/>
      <rect x="70" y="12" width="28" height="62" rx="14" fill="#fff"/>
      <rect x="158" y="12" width="28" height="62" rx="14" fill="#fff"/>
    </mask></defs><rect width="256" height="256" mask="url(#m-NAME)"/>`,
  // Phosphor Phone (fill): the handset
  phone: `<path d="M231.88,175.08A56.26,56.26,0,0,1,176,224C96.6,224,32,159.4,32,80A56.26,56.26,0,0,1,80.92,24.12a16,16,0,0,1,16.62,9.52l21.12,47.15,0,.12A16,16,0,0,1,117.39,96c-.18.27-.37.52-.57.77L96,121.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,16,16,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,231.88,175.08Z"/>`,
  // An envelope whose flap is its own pillow.
  envelope: `<defs><mask id="m-NAME"><rect width="256" height="256" fill="#000"/>
      <rect x="16" y="50" width="224" height="160" rx="30" fill="#fff"/>
      <path d="M10 52 128 146 246 52" fill="none" stroke="#000" stroke-width="15" stroke-linejoin="round"/>
    </mask></defs><rect width="256" height="256" mask="url(#m-NAME)"/>`,
  // Phosphor At (fill)
  at: `<path d="M232,128c0,.51,0,1,0,1.52-.34,14.26-5.63,30.48-28,30.48-23.14,0-28-17.4-28-32V88a8,8,0,0,0-8.53-8A8.17,8.17,0,0,0,160,88.27v4a48,48,0,1,0,6.73,64.05,40.19,40.19,0,0,0,3.38,5C175.48,168,185.71,176,204,176a54.81,54.81,0,0,0,9.22-.75,4,4,0,0,1,4.09,6A104.05,104.05,0,0,1,125.91,232C71.13,230.9,26.2,186.86,24.08,132.11A104,104,0,1,1,232,128ZM96,128a32,32,0,1,0,32-32A32,32,0,0,0,96,128Z"/>`,
};
// Layer order is the shader's: card 0 melts 0<->1, card 1 2<->3, card 2 4<->5.
const ORDER = ["plane", "spark", "calendar", "phone", "envelope", "at"];

const svg = (body, pad = 18) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="${-pad} ${-pad} ${256 + pad * 2} ${256 + pad * 2}">${body}</svg>`;

async function mask(name) {
  const { data } = await sharp(Buffer.from(svg(P[name])), { density: 144 })
    .resize(N, N).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  return Float32Array.from(data, (v) => v / 255);
}

// ---------------------------------------------------------------- inflation
function inflate(a) {
  const inside = new Uint8Array(N * N), id = new Int32Array(N * N).fill(-1), cells = [];
  for (let i = 0; i < N * N; i++) if (a[i] > .5) { inside[i] = 1; id[i] = cells.length; cells.push(i); }
  const n = cells.length, h = 2 / N;
  const nb = new Int32Array(n * 4).fill(-1);
  cells.forEach((c, k) => {
    const x = c % N, y = (c / N) | 0;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy], j) => {
      const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < N && Y < N) nb[k * 4 + j] = id[Y * N + X];
    });
  });
  const A = (v, out) => { for (let k = 0; k < n; k++) { let s = 4 * v[k]; for (let j = 0; j < 4; j++) { const m = nb[k * 4 + j]; if (m >= 0) s -= v[m]; } out[k] = s; } };
  // conjugate gradients on the 5-point Laplacian with zero outside
  const u = new Float64Array(n), r = new Float64Array(n).fill(h * h), p = Float64Array.from(r), Ap = new Float64Array(n);
  let rr = r.reduce((s, v) => s + v * v, 0);
  for (let it = 0; it < 4000 && rr > 1e-22; it++) {
    A(p, Ap); let pAp = 0; for (let k = 0; k < n; k++) pAp += p[k] * Ap[k];
    const al = rr / pAp; let nr = 0;
    for (let k = 0; k < n; k++) { u[k] += al * p[k]; r[k] -= al * Ap[k]; nr += r[k] * r[k]; }
    const be = nr / rr; rr = nr;
    for (let k = 0; k < n; k++) p[k] = r[k] + be * p[k];
  }
  // outside: a gentle negative slope, so a melt between shapes stays continuous
  const out = edt(inside);
  const f = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) f[i] = inside[i] ? u[id[i]] : -Math.sqrt(out[i]) * h * .3;
  return blur(f, 1.15);
}
// squared distance to the nearest inside cell (Felzenszwalb)
function edt(inside) {
  const INF = 1e20, g = new Float64Array(N * N);
  for (let i = 0; i < N * N; i++) g[i] = inside[i] ? 0 : INF;
  const f = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1), d = new Float64Array(N);
  const pass = (get, set) => {
    for (let q = 0; q < N; q++) f[q] = get(q);
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < N; q++) {
      let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k >= 0);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    for (let q = 0, k2 = 0; q < N; q++) { while (z[k2 + 1] < q) k2++; d[q] = (q - v[k2]) ** 2 + f[v[k2]]; }
    for (let q = 0; q < N; q++) set(q, d[q]);
  };
  for (let x = 0; x < N; x++) pass((q) => g[q * N + x], (q, val) => { g[q * N + x] = val; });
  for (let y = 0; y < N; y++) pass((q) => g[y * N + q], (q, val) => { g[y * N + q] = val; });
  return g;
}
function blur(f, s) {
  const r = Math.ceil(s * 3), w = []; let sum = 0;
  for (let i = -r; i <= r; i++) { const v = Math.exp(-(i * i) / (2 * s * s)); w.push(v); sum += v; }
  const k = w.map((v) => v / sum), t = new Float32Array(N * N), o = new Float32Array(N * N);
  const at = (q) => Math.min(N - 1, Math.max(0, q));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0; for (let i = -r; i <= r; i++) a += f[y * N + at(x + i)] * k[i + r]; t[y * N + x] = a; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0; for (let i = -r; i <= r; i++) a += t[at(y + i) * N + x] * k[i + r]; o[y * N + x] = a; }
  return o;
}

// ---------------------------------------------------------------- pack
const tiles = [];
for (const name of ORDER) {
  const f = inflate(await mask(name));
  let mx = 0; for (const v of f) mx = Math.max(mx, v);
  console.log(name.padEnd(9), "peak", mx.toFixed(4));
  tiles.push(f);
}
// 3 x 2 sheet, 16 bits split over red and green
const W = N * 3, H = N * 2, rgb = Buffer.alloc(W * H * 3);
tiles.forEach((f, i) => {
  const ox = (i % 3) * N, oy = ((i / 3) | 0) * N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = Math.round(Math.min(1, Math.max(0, f[y * N + x] + .5)) * 65535), j = ((oy + y) * W + ox + x) * 3;
    rgb[j] = v >> 8; rgb[j + 1] = v & 255; rgb[j + 2] = 0;
  }
});
const png = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 9 }).toBuffer();
// The flat silhouettes too, for the still version without WebGL.
// Each mask gets its own id, since all of them share one page.
const flat = Object.fromEntries(ORDER.map((n) => [n, svg(P[n], 4).replace(/ width="256" height="256"/, "").replaceAll("m-NAME", "m-" + n)]));
await writeFile(here("./pack.js"), `// Generated by bake.mjs. Do not edit.\nwindow.wcCtaPack=${JSON.stringify({ order: ORDER, fields: "data:image/png;base64," + png.toString("base64"), svg: flat })};\n`);
console.log("pack.js", (png.length / 1024).toFixed(0), "KB of fields");

// --preview: a lit contact sheet of the inflated shapes, for checking them by eye
if (process.argv.includes("--preview")) {
  await mkdir(here("./preview/"), { recursive: true });
  const img = Buffer.alloc(W * H * 3);
  tiles.forEach((f, i) => {
    const ox = (i % 3) * N, oy = ((i / 3) | 0) * N, F = (x, y) => f[Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = F(x, y), j = ((oy + y) * W + ox + x) * 3;
      if (u <= 0) { img[j] = img[j + 1] = img[j + 2] = 236; continue; }
      const z = (q) => Math.sqrt(Math.max(0, 1.44 * q));
      const gx = (z(F(x + 1, y)) - z(F(x - 1, y))) * N / 4, gy = (z(F(x, y + 1)) - z(F(x, y - 1))) * N / 4;
      const len = Math.hypot(gx, gy, 1), nx = -gx / len, ny = -gy / len, nz = 1 / len;
      const l = Math.max(0, nx * -.45 + ny * -.6 + nz * .66), s = Math.pow(Math.max(0, nx * -.3 + ny * -.4 + nz * .87), 40);
      const c = 30 + 190 * l + 255 * s;
      img[j] = img[j + 1] = img[j + 2] = Math.min(255, c);
    }
  });
  await sharp(img, { raw: { width: W, height: H, channels: 3 } }).png().toFile(here("./preview/fields.png"));
  console.log("preview/fields.png");
}
