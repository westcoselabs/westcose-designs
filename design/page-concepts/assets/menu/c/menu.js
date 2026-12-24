/* Version C's behaviour: the water, the sun and its sunsets, the tide that opens and closes the menu, and choosing.
 * engine.js draws it; this file decides where everything is. window.__menu drives it from tests. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };

if (document.documentElement.dataset.view === "desk") return desk();

class Spring {
  constructor(v, k, c) { this.v = this.to = v; this.s = 0; this.k = k; this.c = c; }
  set(v) { this.v = this.to = v; this.s = 0; }
  step(dt) {
    if (this.s === 0 && this.v === this.to) return this.v;
    for (let n = Math.ceil(dt / 0.006), h = dt / n; n > 0; n--) { this.s += ((this.to - this.v) * this.k - this.s * this.c) * h; this.v += this.s * h; }
    if (Math.abs(this.v - this.to) < 0.0006 && Math.abs(this.s) < 0.006) { this.v = this.to; this.s = 0; }
    return this.v;
  }
  get still() { return this.s === 0 && this.v === this.to; }
}

const PACK = window.MENU_PACK, phone = $("#phone"), nav = $("#menu"), toggle = $(".sheet-toggle"), bar = $(".bar"),
  page = $("#page"), canvas = $("#pour"), toast = $(".toast"), thumb = $(".thumb"), brief = $(".brief");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
nav.style.setProperty("--face", `url(${PACK.art[PACK.names.indexOf("face")]})`);
for (const svg of $$("svg[data-icon]")) {
  svg.setAttribute("viewBox", "0 0 256 256"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<path d="${PACK.icons[svg.dataset.icon]}"/>`;
}
// The bar keeps the live menu's own glass and button finish.
if (window.wcGlassSources) {
  const lens = Object.assign(document.createElement("script"), { type: "text/plain", id: "wc-menu-shader", textContent: window.wcGlassSources.shaders["liquid-glass-2"] });
  document.head.append(lens, Object.assign(document.createElement("script"), { src: "../../public/optics/menu-glass.js" }));
}
try { window.MenuMetal?.mountMenuMetal(brief, "brief"); } catch (error) { console.warn("Start a Project: showing the CSS finish.", error); }

/* ---------- drawing ---------- */
let glass = null;
try {
  if (!matchMedia("(prefers-contrast: more), (forced-colors: active), (prefers-reduced-transparency: reduce)").matches) glass = new window.MenuPoster(canvas);
} catch (error) { console.warn("Menu: showing the plain version.", error); }
canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); glass = null; nav.classList.remove("drawn"); canvas.classList.remove("on"); if (open) nav.classList.add("plain"); });

/* ---------- a sunset for every piece ----------
 * sky: seven inks, from the sun outward. sea: far, open, shallow. All dark enough for cream words. */
const ink = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const sunset = (sun, light, sky, sea) => [sun, light, ...sky.split(" "), ...sea.split(" ")].flatMap((h) => [...ink(h), 1]);
const SUNSETS = {
  lowtide: sunset("#ffc65c", "#ff9a45", "#ffab42 #ff8230 #ee5728 #b83a30 #74243a #3a1736 #190f24", "#0f6468 #0a4450 #0e686c"),
  packaging: sunset("#ffe3b0", "#ff7d5c", "#ff9a66 #f7583f #d23138 #962036 #571835 #2a1029 #140a1b", "#17525e #0c3849 #15606a"),
  print: sunset("#fff0c4", "#ffb468", "#ffd680 #ffb562 #f58d5c #c5616b #6c4a78 #2f3766 #131c3c", "#0f6673 #0b4457 #106c74"),
  game: sunset("#f7e9c8", "#e2a0ea", "#efb0cf #bd74c9 #8148b2 #552d8e #361f67 #1e1344 #0e0a26", "#3a3f8c #23265e #34489a"),
  logo: sunset("#ffd23a", "#ffc24a", "#ffc636 #f79f20 #da7614 #a04e16 #5f2e18 #321a17 #160e12", "#1c5c57 #123f42 #1a6660"),
  identity: sunset("#f8f5ea", "#c4e6fb", "#a9d9ea #64aad0 #3177ae #1f5088 #163662 #0f2141 #080f22", "#1b5378 #0f3252 #1b6088"),
  skull: sunset("#ffdcc4", "#ffa0a0", "#ffa58f #f36f7e #c4427a #85306f #4b2263 #251645 #110b26", "#215674 #153856 #205f80"),
  golf: sunset("#ffe9b8", "#ffb27a", "#fbdc9a #f4ab68 #dd7250 #9b4853 #563453 #2a2140 #131226", "#1a5f5c #114149 #196a63"),
  web: sunset("#ffd68a", "#ffd3a0", "#ffe6b4 #ffcd8d #f6ab83 #c78893 #7a769f #3e5384 #192a53", "#1f6080 #14425f #226c86"),
  apparel: sunset("#ffd88f", "#ff9f58", "#ffbd63 #ff9040 #ea5f34 #b04036 #6c263c #381838 #180f24", "#0f6468 #0a4450 #0e686c"),
  about: sunset("#fff0d2", "#ffb070", "#fbd9a4 #f3ac62 #e6743a #a74838 #592c45 #2a1b3a #120e22", "#12606a #0c4352 #116a70"),
  contact: sunset("#ffd9a0", "#ff9d7e", "#ffb673 #f7794f #cf4a56 #8d2f62 #52215f #2a1446 #120a26", "#1c4f77 #14345a #1d6282"),
};
const inks = Float32Array.from(SUNSETS.lowtide); let inksTo = SUNSETS.lowtide;

const LAYERS = [".work", ".services", ".about", ".contact"].map((s) => $(s)), links = $$("a", nav), word = $(".word"), faceEl = $(".face");
const raised = LAYERS.map(() => new Spring(0, 150, 17)), words = [0, 0, 0, 0];
const S = {
  tide: new Spring(0, 26, 10.4), sun: new Spring(0, 60, 11), pick: new Spring(0, 120, 18), glow: new Spring(0, 42, 13), tilt: new Spring(0, 30, 5),
  lx: new Spring(0, 260, 25), ly: new Spring(0, 260, 25), lw: new Spring(0, 240, 23), lh: new Spring(0, 240, 23), lr: new Spring(20, 240, 26), show: new Spring(0, 190, 24),
  gx: new Spring(0, 40, 12), gy: new Spring(0, 40, 12), top: new Spring(0, 46, 13.4), foot: new Spring(0, 46, 13.4), iris: new Spring(0, 40, 12.4),
};
let open = false, phase = "closed", since = 0, raf = 0, last = 0, clock = 0, lastDraw = 0, L = null, wordsKey = "", floraKey = "", here = "home";
let hot = null, held = false, pointer = null, going = null, flora = [0, 1];
const piece = (name) => PACK.names.indexOf(name), linkTo = (page) => links.find((a) => a.dataset.page === page), FACE = piece("face");
/* At rest one piece after another rises, and the service it belongs to warms up with it. */
const IDLE = [["lowtide", "apparel"], ["packaging", "packaging"], ["logo", "logo"], ["skull", "illustration"], ["print", "print"], ["game", "game"], ["identity", "identity"], ["web", "web"]].map(([art, page]) => ({ art, link: linkTo(page) }));
const DAY = 6.4, sun = { at: 0, art: "lowtide", next: null, want: null, quiet: 0, up: 0 }, glow = { link: null, box: [0, 0, 1, 1] };

/* ---------- the water ----------
 * Four surfaces, each a row of springs that pull on their neighbours. A finger pushes them down; the swell rolls underneath. */
const N = 128, high = [0, 1, 2, 3].map(() => new Float32Array(N)), speed = high.map(() => new Float32Array(N)), heights = new Float32Array(N * 4);
const SWELL = [[4.2, 0.021, 0.62, 2.6, 0.047, -0.83], [5.4, 0.017, -0.70, 2.8, 0.039, 0.95], [5.2, 0.019, 0.82, 3.0, 0.043, -1.1], [3.4, 0.014, 0.45, 2.4, 0.037, -0.62]];
function push(layer, x, force, width = 16) {
  if (calm.matches || !L) return; const v = speed[layer], w = width / L.W * (N - 1), c = x / L.W * (N - 1);
  for (let i = Math.max(0, Math.floor(c - w * 3)); i <= Math.min(N - 1, Math.ceil(c + w * 3)); i++) { const d = (i - c) / w; v[i] -= force * Math.exp(-d * d); }
}
let wet = 0;
function flow(dt) {
  wet += dt; const h = 1 / 120;
  for (; wet >= h; wet -= h) for (let k = 0; k < 4; k++) {
    const y = high[k], v = speed[k];
    for (let i = 0; i < N; i++) { const l = y[i ? i - 1 : 0], r = y[i < N - 1 ? i + 1 : N - 1]; v[i] += ((l + r - 2 * y[i]) * 3600 - y[i] * 26) * h; v[i] *= 1 - 1.9 * h; }
    for (let i = 0; i < N; i++) y[i] = clamp(y[i] + v[i] * h, -20, 20);
  }
}
function surface() {
  const t = calm.matches ? 1.2 : clock;
  for (let k = 0; k < 4; k++) { const [a, f, w, b, g, u] = SWELL[k], surge = k === 3 ? Math.sin(t * 0.55) * 4.5 : 0, calmer = clamp(L.H / 844, 0.72, 1);
    for (let i = 0; i < N; i++) { const x = i / (N - 1) * L.W, s = 0.5 + 0.5 * Math.sin(x * f + w * t + k * 2.1); heights[i * 4 + k] = (a * (2 * Math.pow(s, 1.6) - 0.85) + b * Math.sin(x * g + u * t + k) + surge) * calmer + high[k][i]; } }
}
const heightAt = (k, x) => heights[clamp(Math.round(x / L.W * (N - 1)), 0, N - 1) * 4 + k];

/* ---------- where everything is ---------- */
const textOf = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range; };
function measure() {
  const W = phone.clientWidth, H = phone.clientHeight, y = nav.scrollTop;
  const r = (el, sy = y) => { const b = el.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 + sy, hx: b.width / 2, hy: b.height / 2 }; };
  nav.classList.remove("scrolls"); nav.classList.toggle("scrolls", nav.scrollHeight > nav.clientHeight + 1);
  const secs = LAYERS.map((el) => r(el)), w = r(word), top = r(bar, 0), f = r(faceEl), size = parseFloat(getComputedStyle(word).fontSize);
  const horizon = w.cy - w.hy - size * 0.035, sky = top.cy + top.hy, R = Math.min((horizon - sky - 5) / 1.84, W * 0.345);
  const sunHome = { x: W * 0.53, y: horizon - R * 0.86, R };
  L = { W, H, Hc: Math.max(H, nav.scrollHeight), bar: top, toggle: r(toggle, 0), base: [horizon, ...secs.slice(1).map((s) => s.cy - s.hy)], secs, sun: sunHome,
    rings: (Math.hypot(W * 0.53, sunHome.y) - R) / 6.1, face: { x: f.cx, y: f.cy, r: f.hx },
    items: links.map((el) => {
      const layer = LAYERS.findIndex((s) => s.contains(el)), box = r(el), item = { el, layer, ...box, lx: box.cx, ly: box.cy, lhx: 0, lhy: 0, r: 0 };
      if (el.closest(".services, .foot")) { const t = r(textOf(el)); Object.assign(item, { lx: t.cx, lhx: t.hx + 11, lhy: Math.min(box.hy, 18), r: 15 }); }
      else if (el.matches(".main")) { const t = r(textOf(el)); Object.assign(item, { lx: t.cx, ly: box.cy, lhx: t.hx + 9, lhy: box.hy - 1, r: 20 }); }
      else if (el.closest(".quick")) Object.assign(item, { lhx: box.hx - 1, lhy: box.hy - 1, r: 18 });
      return item;
    }) };
  const key = [W, L.Hc, devicePixelRatio, glass?.ratio, document.fonts.status].join();
  if (glass && key !== wordsKey) { paintWords(); wordsKey = key; }
  const fkey = [W, Math.round(horizon)].join(); if (glass && fkey !== floraKey) { paintFlora(); floraKey = fkey; }
}

/* The words and icons, painted exactly where the browser laid them out. */
function paintWords() {
  const drawn = nav.classList.contains("drawn"); nav.classList.remove("drawn");
  const dpr = Math.min(devicePixelRatio || 1, glass.ratio), c = document.createElement("canvas"), x = c.getContext("2d"), y = nav.scrollTop;
  c.width = Math.round(L.W * dpr); c.height = Math.round(L.Hc * dpr);
  x.scale(c.width / L.W, c.height / L.Hc); x.translate(0, y); x.textBaseline = "alphabetic";
  const range = document.createRange(), walk = document.createTreeWalker(nav, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.data.trim()) continue;
    const el = n.parentElement, s = getComputedStyle(el), finish = el.closest("[data-ink]")?.dataset.ink, up = s.textTransform === "uppercase";
    x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const rise = x.measureText("Hg").fontBoundingBoxAscent, glyphs = [];
    for (let i = 0; i < n.data.length; i++) {
      if (/\s/.test(n.data[i])) continue;
      range.setStart(n, i); range.setEnd(n, i + 1);
      const b = range.getBoundingClientRect(); if (b.width) glyphs.push([up ? n.data[i].toUpperCase() : n.data[i], b.left, b.top + rise]);
    }
    const put = (color, dy) => { x.fillStyle = color; for (const [g, gx, gy] of glyphs) x.fillText(g, gx, gy + dy); };
    // pressed into the metal: shade along the top of each letter, light along the foot
    if (finish === "chrome") { put("rgb(255 255 255 / .75)", 1); put("rgb(0 18 44 / .25)", -1); }
    if (finish === "ember") { put("rgb(255 222 170 / .6)", 1); put("rgb(90 20 0 / .3)", -1); }
    if (finish === "sea") { put("rgb(190 232 255 / .6)", 1); put("rgb(0 14 70 / .3)", -1); }
    put(s.color, 0);
  }
  for (const svg of $$("svg", nav)) {
    const b = svg.getBoundingClientRect(); x.save(); x.translate(b.left, b.top); x.scale(b.width / 256, b.height / 256);
    x.fillStyle = getComputedStyle(svg).color; for (const p of $$("path", svg)) x.fill(new Path2D(p.getAttribute("d"))); x.restore();
  }
  glass.setWords(c); nav.classList.toggle("drawn", drawn);
}

/* Two palms and a headland, cut as one flat ink each: palms in red, land in green. The engine colours and sways them. */
function paintFlora() {
  const { W, base, bar: b } = L, top = b.cy - b.hy, tall = base[0] + 26 - top, dpr = Math.min(devicePixelRatio || 1, 2.5), c = document.createElement("canvas"), x = c.getContext("2d");
  c.width = Math.round(W * dpr); c.height = Math.round(tall * dpr); x.scale(c.width / W, c.height / tall); x.translate(0, -top); x.globalCompositeOperation = "lighter"; flora = [top, tall];
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, sky = base[0] - (b.cy + b.hy), at = (p, q, r, t) => [(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * q[0] + t * t * r[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * q[1] + t * t * r[1]];
  // land, sliding into the water on the right
  x.fillStyle = "#0f0"; x.beginPath(); x.moveTo(W + 4, base[0] + 30);
  for (let i = 0; i <= 40; i++) { const k = i / 40, px = W + 4 - k * W * 0.40, rise = sky * 0.20 * Math.pow(1 - k, 1.25) * (0.86 + 0.14 * Math.sin(k * 13) + 0.05 * Math.sin(k * 41)); x.lineTo(px, base[0] + 6 - rise); }
  x.lineTo(W * 0.6, base[0] + 30); x.fill();
  const palm = (fx, cx, cy, size, lean) => {
    const foot = [fx, base[0] + 24], crown = [cx, cy], mid = [fx + lean, (foot[1] + cy) / 2 + size * 0.2]; x.fillStyle = x.strokeStyle = "#f00";
    x.beginPath(); const L1 = [], R1 = [];
    for (let i = 0; i <= 26; i++) { const t = i / 26, p = at(foot, mid, crown, t), w = size * mix(0.075, 0.040, t) * (i % 2 ? 1 : 1.16); L1.push([p[0] - w, p[1]]); R1.unshift([p[0] + w, p[1]]); }
    [...L1, ...R1].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.fill();
    const fronds = 15;
    for (let i = 0; i < fronds; i++) {
      const a = -Math.PI * 1.17 + (i / (fronds - 1)) * Math.PI * 1.34 + (rnd() - 0.5) * 0.16, len = size * (0.86 + rnd() * 0.30), up = Math.sin(a), tip = [cx + Math.cos(a) * len, cy + up * len * 0.62 + len * (0.30 + 0.30 * Math.abs(Math.cos(a)))], arch = [cx + Math.cos(a) * len * 0.62, cy + up * len * 0.86 - len * 0.10];
      x.lineWidth = Math.max(0.8, size * 0.020); x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(...arch, ...tip); x.stroke();
      for (let s = 0.08; s < 0.995; s += 0.044) for (const side of [-1, 1]) {
        const p = at(crown, arch, tip, s), q = at(crown, arch, tip, Math.min(1, s + 0.02)), dir = Math.atan2(q[1] - p[1], q[0] - p[0]), l = len * 0.27 * Math.pow(Math.sin(Math.PI * Math.min(0.97, s * 0.86 + 0.12)), 0.7) * (0.85 + rnd() * 0.3), ang = dir + side * mix(1.05, 0.42, s), dx = Math.cos(ang) * l, dy = Math.sin(ang) * l + l * 0.26, w = size * 0.020;
        x.beginPath(); x.moveTo(p[0] - Math.cos(dir) * w, p[1] - Math.sin(dir) * w); x.quadraticCurveTo(p[0] + dx * 0.55, p[1] + dy * 0.36, p[0] + dx, p[1] + dy); x.quadraticCurveTo(p[0] + dx * 0.45, p[1] + dy * 0.52, p[0] + Math.cos(dir) * w, p[1] + Math.sin(dir) * w); x.fill();
      }
    }
    for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx + (rnd() - 0.5) * size * 0.20, cy + size * (0.05 + rnd() * 0.08), size * 0.055, 0, 7); x.fill(); }
  };
  const up = b.cy + b.hy; palm(W * 0.135, W * 0.165, up + sky * 0.34, Math.min(W * 0.20, sky * 0.46), -W * 0.05); palm(W * 0.02, W * -0.005, up + sky * 0.60, Math.min(W * 0.15, sky * 0.36), W * 0.02); palm(W * 0.955, W * 0.93, up + sky * 0.52, Math.min(W * 0.145, sky * 0.36), W * 0.03);
  glass.setFlora(c);
}

/* ---------- opening, closing, choosing ---------- */
const drawable = () => { try { return !!glass && artReady && glass.ready(); } catch (error) { console.warn("Menu: showing the plain version.", error); glass = null; return false; } };
let artReady = false; glass?.loaded.then(() => { artReady = true; });

function setOpen(on) {
  open = on; toggle.setAttribute("aria-expanded", on); toggle.setAttribute("aria-label", on ? "Close menu" : "Menu"); nav.inert = !on; page.inert = on;
  if (on) for (const a of links) a.dataset.page === here ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
}
function openMenu() {
  if (open) return;
  nav.scrollTop = 0; setOpen(true); nav.classList.add("open"); nav.classList.remove("plain");
  if (!drawable()) { nav.classList.add("plain"); phase = "open"; measure(); return; }
  measure(); nav.classList.add("drawn"); canvas.classList.add("on");
  if (phase === "closed") {
    words.fill(0); raised.forEach((s) => s.set(0)); for (const k of ["tide", "sun", "pick", "glow", "show", "tilt", "iris", "top", "foot"]) S[k].set(0);
    high.forEach((y, k) => y.forEach((_, i) => { y[i] = Math.sin(i * 0.11 + k) * 9; speed[k][i] = 0; })); glow.link = null; going = null;
    Object.assign(sun, { at: 0, art: IDLE[0].art, next: null, want: null, up: clock }); inksTo = SUNSETS[sun.art]; inks.set(inksTo);
  }
  phase = "opening"; since = clock; S.tide.k = 30; S.tide.c = 11.2; S.tide.to = 1;
  if (calm.matches) { words.fill(1); S.tide.set(1); S.sun.set(1); }
  settle(); wake();
}
function closeMenu() {
  if (!open) return;
  setOpen(false); hot = null; held = false; S.show.to = 0; S.glow.to = 0;
  if (!nav.classList.contains("drawn") || calm.matches) return shut();
  phase = "closing"; since = clock; S.tide.k = 62; S.tide.c = 16; S.tide.to = 0; wake();
}
function shut() {
  if (open) setOpen(false);
  phase = "closed"; going = null; nav.classList.remove("open", "drawn", "plain"); canvas.classList.remove("on"); cancelAnimationFrame(raf); raf = 0; S.show.set(0); S.iris.set(0);
}
const pages = {}, load = (name) => pages[name] ??= Object.assign(new Image(), { src: `assets/menu/pages/${name}.webp`, alt: "" });
function show(name) {
  here = name; const img = load(name); page.replaceChildren(img);
  page.classList.remove("arriving"); void page.offsetWidth; page.classList.add("arriving");
}
let toastTimer; const say = (text) => { toast.textContent = text; toast.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("on"), 2600); };

/* Portfolio opens out of the sun. Anything on the water or the sand is carried in by a wave from where you touched. */
function choose(el) {
  if (phase === "going") return;
  if (el.dataset.app) { aim(el, true); say(el.dataset.app); setTimeout(() => { if (hot === el) letGo(); }, 320); return; }
  if (!nav.classList.contains("drawn") || calm.matches || !nav.contains(el)) { show(el.dataset.page); return open ? shut() : undefined; }
  aim(el, true); phase = "going"; since = clock; const layer = LAYERS.findIndex((s) => s.contains(el));
  if (S.tide.v < 0.98) S.tide.to = 1;
  if (layer === 0) { going = { iris: true, shown: false }; S.iris.set(sunNow().r * 0.92); S.iris.to = Math.hypot(L.W, L.H) + 80; show(el.dataset.page); setOpen(false); }
  else { going = { layer, shown: false }; S.top.set(L.base[layer] - nav.scrollTop); S.foot.set(L.H + 70); S.top.to = -140; S.top.k = 40; S.top.c = 12.6; }
  S.show.to = 0; wake();
}

/* ---------- your thumb ---------- */
function aim(el, down) {
  const at = L?.items.find((it) => it.el === el); if (!at) return;
  if (el !== hot && down && held) navigator.vibrate?.(8);
  if (el !== hot && down) push(at.layer, at.lx, 150, 26);
  hot = el; held = down; const y = nav.scrollTop, big = !at.lhx;
  if (!big) { const to = { lx: at.lx, ly: at.ly - y, lw: at.lhx, lh: at.lhy, lr: at.r }; if (S.show.v < 0.04 || spotLayer !== at.layer || calm.matches) { for (const k in to) S[k].set(to[k]); S.show.set(0); } for (const k in to) S[k].to = to[k]; spotLayer = at.layer; }
  S.show.to = big ? 0 : 1; if (calm.matches) S.show.set(S.show.to);
  raised.forEach((s, i) => { s.to = big && i === at.layer ? 1 : 0; }); S.pick.to = at.layer === 0 ? 1 : 0;
  sun.want = el.dataset.art ?? null; sun.quiet = clock; wake();
}
let spotLayer = 1;
/* With nothing under your thumb, the ring rests on the page you're on. */
function settle() {
  const current = links.find((a) => a.hasAttribute("aria-current")); hot = null; held = false; sun.want = null; sun.quiet = clock;
  raised.forEach((s) => { s.to = 0; }); S.pick.to = 0; if (!current || !L) { S.show.to = 0; return wake(); }
  aim(current, false); hot = null; sun.want = null; S.pick.to = 0; raised.forEach((s) => { s.to *= 0.5; }); S.show.to = phase === "opening" ? 0 : S.show.to * 0.7; wake();
}
const letGo = settle;
function under(x, y) {
  if (!L) return null; y += nav.scrollTop; let best = null, near = 7;
  for (const it of L.items) {
    const dx = Math.max(Math.abs(x - it.cx) - it.hx, 0), dy = Math.max(Math.abs(y - it.cy) - it.hy, 0);
    const d = Math.min(Math.hypot(dx, dy), it.layer === 2 ? Math.max(0, Math.hypot(x - L.face.x, y - L.face.y) - L.face.r) : 1e9); // the life ring is part of About
    if (d < near) { near = d; best = it; }
  }
  return best?.el ?? null;
}
const local = (e) => { const b = phone.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
/* A finger drags the water with it. */
let drag = null;
function track(x, y) {
  const k = L.base.findLastIndex((b, i) => y > b - nav.scrollTop - (i ? 4 : 30)), fast = drag ? Math.hypot(x - drag[0], y - drag[1]) : 0; drag = [x, y];
  if (k >= 0) push(k, x, Math.min(95, 6 + fast * 7), 13);
}

let tapped = 0;
nav.addEventListener("pointerdown", (e) => {
  if (!open || phase === "going" || e.button) return;
  const [x, y] = local(e), el = under(x, y);
  pointer = { id: e.pointerId, x, y, moved: false, on: el }; track(x, y); el ? aim(el, true) : settle(); if (!el) track(x, y); push(Math.max(0, L.base.findLastIndex((b) => y > b - nav.scrollTop)), x, 210, 15);
  if (e.pointerType === "mouse") e.preventDefault();
});
nav.addEventListener("pointermove", (e) => {
  if (!open || phase === "going") return; const [x, y] = local(e);
  if (pointer && Math.hypot(x - pointer.x, y - pointer.y) > 9) pointer.moved = true;
  if (!pointer && e.pointerType !== "mouse") return;
  const el = under(x, y); track(x, y);
  if (el !== hot || held !== !!pointer) el ? aim(el, !!pointer) : (settle(), track(x, y));
});
const lift = (x, y) => { const p = pointer; pointer = null; drag = null; if (!p) return; const el = under(x, y); tapped = performance.now(); if (el) choose(el); else p.moved || p.on ? settle() : closeMenu(); };
nav.addEventListener("pointerup", (e) => { if (pointer?.id === e.pointerId && phase !== "going") lift(...local(e)); });
nav.addEventListener("pointercancel", () => { pointer = null; if (phase !== "going") settle(); });
nav.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !pointer && open && phase !== "going") settle(); });
nav.addEventListener("dragstart", (e) => e.preventDefault());
nav.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a) { e.preventDefault(); if (performance.now() - tapped > 600) choose(a); } });
nav.addEventListener("focusin", (e) => { if (e.target.matches("a:focus-visible") && phase !== "going") aim(e.target, false); });
nav.addEventListener("scroll", () => { if (hot) aim(hot, held); wake(); }, { passive: true });
addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { closeMenu(); toggle.focus({ preventScroll: true }); } });

/* The menu button: tap it, or press, slide straight to what you want and let go.
 * It answers the finger lifting, not the click: Chrome drops the click of a tap made right after a flick. */
let grip = null, lifted = 0;
const grab = () => { if (!grip || open) return; openMenu(); grip.live = true; };
const within = (el, e) => { const b = el.getBoundingClientRect(); return e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 14 && e.clientY < b.bottom + 14; };
toggle.addEventListener("pointerdown", (e) => {
  if (e.button) return; if (grip) clearTimeout(grip.timer);
  grip = { x: e.clientX, y: e.clientY, live: false, was: open, timer: open ? 0 : setTimeout(grab, 230) }; toggle.setPointerCapture(e.pointerId);
});
toggle.addEventListener("pointermove", (e) => {
  if (!grip || grip.was) return; if (!grip.live && Math.hypot(e.clientX - grip.x, e.clientY - grip.y) > 12) { clearTimeout(grip.timer); grab(); }
  if (!grip.live) return; const [x, y] = local(e), el = under(x, y); track(x, y); if (el !== hot) el ? aim(el, true) : settle();
});
toggle.addEventListener("pointerup", (e) => {
  if (!grip) return; const g = grip; grip = null; clearTimeout(g.timer); lifted = performance.now();
  if (g.live) { const el = under(...local(e)); el ? choose(el) : settle(); } else if (within(toggle, e)) g.was ? closeMenu() : openMenu();
});
toggle.addEventListener("pointercancel", () => { if (grip) clearTimeout(grip.timer); grip = null; });
toggle.addEventListener("click", () => { if (performance.now() - lifted > 600) open ? closeMenu() : openMenu(); });
const follow = (a) => { lifted = performance.now(); show(a.dataset.page); if (open) closeMenu(); };
let barLink = null;
bar.addEventListener("pointerdown", (e) => { barLink = e.button ? null : e.target.closest("a"); });
bar.addEventListener("pointerup", (e) => { const a = barLink; barLink = null; if (a && within(a, e)) follow(a); });
bar.addEventListener("click", (e) => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); if (performance.now() - lifted > 600) follow(a); });
// A long press is how you slide, so it mustn't open the browser's own link menu.
phone.addEventListener("contextmenu", (e) => { if (e.target.closest(".menu, .bar")) e.preventDefault(); });

if (matchMedia("(pointer: coarse)").matches) {
  let level = null;
  addEventListener("deviceorientation", (e) => {
    if (e.beta == null || !open) return; level ??= { b: e.beta, g: e.gamma }; level.b += (e.beta - level.b) * 0.01; level.g += (e.gamma - level.g) * 0.01;
    S.gx.to = clamp((e.gamma - level.g) / 22, -1, 1); S.gy.to = clamp((e.beta - level.b) / 22, -1, 1);
  });
}

/* ---------- every frame ---------- */
function wake() { if (!raf && phase !== "closed" && nav.classList.contains("drawn")) { last = performance.now(); raf = requestAnimationFrame(frame); } }
const slow = [], STEPS = [3, 2.5, 2, 1.6, 1.25]; let step = 0, manual = false;
function frame(now) {
  raf = 0; if (manual) return; const raw = Math.max(0, now - last) / 1000, dt = Math.min(raw, 0.04); last = now; clock += dt;
  advance(dt); if (phase === "closed") return;
  const moving = phase !== "open" || held || !Object.values(S).every((s) => s.still) || clock - since < 1.8;
  // At rest the sea only rolls, so forty pictures a second is plenty.
  if (moving || now - lastDraw > 22) {
    paint(); lastDraw = now;
    if (moving && phase !== "closed") { slow.push(raw); if (slow.length >= 40) { slow.sort((a, b) => a - b); if (slow[20] > 0.027 && step < STEPS.length - 1) { glass.ratio = STEPS[++step]; wordsKey = ""; measure(); } slow.length = 0; } }
  }
  if (calm.matches && !moving) return;
  raf = requestAnimationFrame(frame);
}
function advance(dt) {
  const age = clock - since;
  if (phase === "opening") {
    if (age > 0.20) S.sun.to = 1;
    if (age > 1.2) { phase = "open"; if (!hot) settle(); }
  }
  // the words surface as the tide passes them, nearest first
  if (open) words.forEach((w, i) => { if (age > 0.16 + (3 - i) * 0.055 || phase === "open") words[i] = Math.min(1, w + dt / 0.40); });
  if (phase === "closing" && S.tide.v < 0.02 && age > 0.15) return shut();
  for (const s of [...Object.values(S), ...raised]) s.step(dt); flow(dt);
  if (phase === "going" && going) {
    if (going.iris) { if (S.iris.v > Math.hypot(L.W, L.H) - 60) return shut(); }
    else {
      if (!going.shown && age > 0.17) { going.shown = true; show(links.find((a) => a === hot)?.dataset.page ?? here); setOpen(false); S.foot.k = 34; S.foot.c = 11.4; S.foot.to = -190; }
      if (S.foot.v < -100) return shut();
    }
  }
  // the sun: one piece sets, the next rises, and the sky follows. Pointing at something brings its piece straight up.
  if (phase === "opening" || phase === "open") {
    const quick = sun.want !== null || clock - sun.quiet < 1.2;
    if (sun.next === null) {
      if (sun.want !== null && sun.want !== sun.art) setSun(sun.want);
      else if (sun.want === null && !hot && clock - sun.quiet > 0.9 && !IDLE.some((d) => d.art === sun.art)) setSun(IDLE[sun.at].art);
      else if (sun.want === null && !hot && !calm.matches && clock - sun.up > DAY && clock - sun.quiet > 2) { sun.at = (sun.at + 1) % IDLE.length; setSun(IDLE[sun.at].art); }
    } else if (sun.want !== null && sun.want !== sun.next) { sun.next = sun.want; inksTo = SUNSETS[sun.next]; }
    S.sun.k = quick ? 150 : 46; S.sun.c = quick ? 19 : 11;
    if (sun.next !== null && (S.sun.v < 0.04 || calm.matches)) { sun.art = sun.next; sun.next = null; sun.up = clock; S.sun.to = 1; if (calm.matches) S.sun.set(1); S.tilt.s = 1.2; }
    const f = 1 - Math.exp(-dt * (quick ? 7 : 2.6)); for (let i = 0; i < inks.length; i++) inks[i] += (inksTo[i] - inks[i]) * (calm.matches ? 1 : f);
  }
  const day = IDLE[sun.at], lit = phase === "open" && !hot && sun.want === null && sun.next === null && sun.art === day.art && S.sun.v > 0.5 ? day.link : null;
  if (lit !== glow.link) { S.glow.to = 0; if (S.glow.v < 0.03) glow.link = lit; } else S.glow.to = lit ? 1 : 0;
}
function setSun(art) { sun.next = art; inksTo = SUNSETS[art]; S.sun.to = -0.06; }
const sunNow = () => { const h = L.sun; return { x: h.x, y: h.y - nav.scrollTop + (1 - S.sun.v) * h.R * 1.98, r: h.R * (1 + S.pick.v * 0.055) }; };

function paint() {
  glass.fit(L.W, L.H); surface(); glass.setSurface(heights); glass.setInks(inks); const y = nav.scrollTop, s = sunNow(), still = calm.matches ? 1 : 0, f = L.face;
  if (glow.link) { const at = L.items.find((it) => it.el === glow.link); glow.box = [at.lx, at.ly - y, at.lhx, at.lhy]; }
  const base = L.base.map((b) => b - y);
  glass.draw({
    t: still ? 2 : clock % 3000, still, base, lift: raised.map((v) => v.v), shown: words,
    sun: [s.x, s.y, s.r, clamp(S.sun.v)], home: [L.sun.x, L.sun.y - y, L.sun.R, L.rings], art: [piece(sun.art), S.tilt.v * 0.10 + S.gx.v * 0.05, S.pick.v],
    face: [f.x + S.gx.v * 3, f.y - y - heightAt(2, f.x) * 0.85, f.r * smooth(0, 1, words[2]), FACE],
    spot: [S.lx.v, S.ly.v, S.lw.v, S.lh.v], spotK: [clamp(S.show.v), S.lr.v, spotLayer], glow: glow.box, glowK: S.glow.v, wordsAt: [L.Hc, y], floraAt: [flora[0] - y, flora[1]],
    tide: S.tide.v > 0.995 && phase !== "closing" ? 1.1 : S.tide.v, wash: [S.top.v, S.foot.v, phase === "going" && going && !going.iris ? 1 : 0, going?.layer === 3 ? 2 : going?.layer ?? 0], iris: [s.x, s.y, phase === "going" && going?.iris ? S.iris.v : 0],
  });
}

/* ---------- start ---------- */
const relayout = () => { wordsKey = ""; if (phase === "going") return; measure(); if (hot) aim(hot, held); if (raf || phase !== "closed") wake(); };
new ResizeObserver(relayout).observe(phone);
document.fonts.ready.then(relayout); Promise.all(["700 40px Oswald", "650 15px Manrope"].map((f) => document.fonts.load(f))).then(relayout);
(window.requestIdleCallback ?? setTimeout)(() => ["portfolio", "contact", "project", "about", "services"].forEach(load));
// Compile, then draw once out of sight, so the first tap doesn't pay for it.
const ready = new Promise((done) => { const wait = () => { if (!glass) return done(false); if (!drawable()) return setTimeout(wait, 60); measure(); if (phase === "closed") paint(); done(true); }; wait(); });

/* A stand-in thumb, for the demos beside the phone. */
let demo = 0;
async function play(name) {
  const me = ++demo, wait = (ms) => new Promise((r) => setTimeout(r, ms)), off = () => me !== demo;
  const mid = (el) => { const b = el.getBoundingClientRect(), p = phone.getBoundingClientRect(); return [b.left - p.left + b.width / 2, b.top - p.top + b.height / 2]; };
  let at = [phone.clientWidth * 0.72, phone.clientHeight * 0.86];
  const put = ([x, y], s = 1) => { thumb.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
  const go = async (to, ms) => { const from = at, t0 = performance.now(); for (let k = 0; k < 1 && !off();) { await new Promise(requestAnimationFrame); k = clamp((performance.now() - t0) / ms); const e = k * k * (3 - 2 * k); at = [mix(from[0], to[0], e), mix(from[1], to[1], e)]; put(at); } };
  const tap = async () => { put(at, 0.78); await wait(130); put(at); };
  if (open) { closeMenu(); await wait(520); } if (off()) return; if (here !== "home") { show("home"); await wait(350); } if (off()) return;
  put(at); thumb.style.opacity = 1; await wait(200);
  if (name === "project") { await go(mid(brief), 700); if (off()) return; await tap(); show("project"); }
  else {
    await go(mid(toggle), 700); if (off()) return; await tap(); openMenu(); await wait(1050); if (off()) return;
    const el = name === "call" ? $(".quick a") : name === "contact" ? $(".main") : linkTo(name), to = mid(el);
    await go(to, 750); if (off()) return; track(...to); aim(el, true); await tap(); await wait(260); if (off()) return; choose(el);
  }
  await wait(420); if (!off()) thumb.style.opacity = 0;
}
addEventListener("pointerdown", (e) => { if (e.isTrusted) { demo++; thumb.style.opacity = 0; } }, true);
addEventListener("message", (e) => { if (e.source === parent && typeof e.data?.demo === "string") play(e.data.demo); });
window.__menu = { step: (s) => { manual = true; for (let i = Math.round(s * 60); i > 0 && phase !== "closed"; i--) { clock += 1 / 60; advance(1 / 60); } if (phase !== "closed") paint(); }, open: openMenu, close: closeMenu, bare: () => { const c = document.createElement("canvas"); c.width = c.height = 1; glass.setWords(c); }, dress: () => { wordsKey = ""; measure(); }, choose: (name) => choose(links.find((a) => a.dataset.page === name)), aim: (i, down = true) => aim(links[i], down), settle, play, show, ready,
  state: () => ({ phase, open, here, step, scale: glass?.scale, size: glass?.size, scrolls: nav.classList.contains("scrolls"), lens: S.show.v }) };

/* ---------- the wide screen: a phone in a frame ---------- */
function desk() {
  const frame = $("iframe"), root = document.documentElement.style; let tall = 844;
  frame.src = location.pathname.split("/").pop() + "?frame";
  const fit = () => { root.setProperty("--tall", tall + "px"); root.setProperty("--fit", Math.min(1, (innerHeight - 40) / (tall + 24))); };
  addEventListener("resize", fit); fit();
  for (const b of $$("[data-demo]")) b.addEventListener("click", () => { frame.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); frame.contentWindow.postMessage({ demo: b.dataset.demo }, "*"); });
  for (const r of $$("[name=size]")) r.addEventListener("change", () => { tall = +r.value; fit(); });
}
})();
