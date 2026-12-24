/* Version E's behaviour, on version D's: pulling back from the page into the sunglasses, what the lenses show, and going through them.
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
const bezier = (x1, y1, x2, y2) => (x) => {
  if (x <= 0) return 0; if (x >= 1) return 1; let t = x; const c = (a, b, t) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  for (let i = 0; i < 7; i++) { const d = (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1; if (Math.abs(d) < 1e-4) break; t = clamp(t - (c(x1, x2, t) - x) / d); }
  return c(y1, y2, t);
};

const PACK = window.MENU_PACK, phone = $("#phone"), nav = $("#menu"), pane = $(".pane"), toggle = $(".sheet-toggle"), bar = $(".bar"),
  page = $("#page"), canvas = $("#view"), toast = $(".toast"), thumb = $(".thumb"), brief = $(".brief");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
nav.style.setProperty("--face-art", `url(${PACK.face})`); $(".me").src = PACK.me; for (const i of $$("[data-tile]")) i.src = PACK.tiles[PACK.names.indexOf(i.dataset.tile)];
for (const svg of $$("svg[data-icon]")) {
  svg.setAttribute("viewBox", "0 0 256 256"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = window.MENU_ICONS[svg.dataset.icon].map(([d, o]) => `<path d="${d}"${o < 1 ? ` opacity="${o + 0.12}"` : ""}/>`).join("");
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
  if (!matchMedia("(prefers-contrast: more), (forced-colors: active)").matches) glass = new window.MenuShadesE(canvas);
} catch (error) { console.warn("Menu: showing the plain version.", error); }
canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); glass = null; nav.classList.remove("drawn"); canvas.classList.remove("on"); page.style.transform = ""; still(); if (open) nav.classList.add("plain"); });

/* ---------- what the lenses show: left, right ---------- */
const HOLE = -1, id = (name) => name === "page" ? HOLE : PACK.names.indexOf(name);
const LOOKS = {
  portfolio: ["bigwave", "crows"], services: ["sign", "letters"],
  logo: ["patch", "bee"], identity: ["secret", "lowriders"], apparel: ["walk", "sunshine"], web: ["barber", "estate"], illustration: ["golf", "praying"],
  packaging: ["carton", "gull"], print: ["waves", "london"], game: ["island", "diver"],
  about: ["brandon", "tag"], contact: ["postcard", "motel"],
  capabilities: ["seven", "neon"], shop: ["shop", "liquor"], labs: ["labs", "estate"], world: ["world", "island"],
};
/* With nothing under your thumb: the drawing as it is on the homepage, then the work, one pair after another. */
const IDLE = [["seaside", "bones"], ["kraken", "motel"], ["chevy", "vibes"], ["seaside", "bones"], ["golf", "crows"], ["wavey", "floatin"], ["seaside", "bones"], ["pizza", "diver"], ["lowriders", "gull"]];
const REST = 3.6, lenses = [0, 1].map(() => ({ a: HOLE, b: HOLE, s: 1, want: HOLE, wait: 0 }));
function see(pair) { pair.forEach((name, i) => { lenses[i].want = typeof name === "number" ? name : id(name); lenses[i].wait = i * 0.07; }); }
function turn(dt) {
  for (const l of lenses) {
    if ((l.wait -= dt) > 0) continue;
    const quick = hot || phase === "going" || phase === "closing";
    if (l.s >= 1 && l.want !== l.b) { l.a = l.b; l.b = l.want; l.s = calm.matches ? 1 : 0.0001; }
    else if (l.s < 1) { if (l.want !== l.b && l.s < 0.12) l.b = l.want; l.s = Math.min(1, l.s + dt / (phase === "going" || phase === "closing" ? 0.17 : quick ? 0.27 : 0.62)); }
  }
}
const eased = (s) => s * s * (3 - 2 * s);

const links = $$("a", nav), word = $(".word"), slab = $(".slab"), work = $(".work"), title = $("#menu-services"), all = $(".all"), dock = $(".tabs"), cards = $$(".card");
/* The pieces come up one after another like an app opening. The canvas moves their glass and this moves what sits on it, by the same numbers. */
const groups = $$("[data-rise]").map((el) => ({ el, t: 0, y: 0, o: 0, was: "" })), backOut = (t) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
let gone = 0;
function place() { for (const g of groups) { const e = g.t >= 1 ? 1 : backOut(g.t); g.o = Math.max(0.004, smooth(0, 0.42, g.t)) * (1 - gone);   // never quite 0, so the browser has each piece drawn before it shows
    g.y = (1 - e) * 34 + gone * gone * 26; const now = g.o >= 1 && g.y === 0 ? "" : `${g.y.toFixed(2)},${g.o.toFixed(3)}`; if (now !== g.was) { g.was = now; g.el.style.transform = g.y ? `translateY(${g.y.toFixed(2)}px)` : ""; g.el.style.opacity = g.o >= 1 ? "" : g.o; } } }
function still() { gone = 0; for (const g of groups) g.t = 1; place(); }
const S = { px: new Spring(0, 40, 12), py: new Spring(0, 40, 12), lean: new Spring(0, 90, 17), press: new Spring(0, 160, 20), lx: new Spring(0, 220, 26), ly: new Spring(0, 220, 26), lamp: new Spring(0, 90, 18) };
/* How far through the glass we are: 0 looking at the portrait, 1 on the page. */
const dive = { v: 1, from: 1, to: 1, at: 0, time: 1, ease: (x) => x };
const PULL = bezier(0.34, 0.02, 0.14, 1), PLUNGE = bezier(0.5, 0, 0.18, 1);
function travel(to, time, ease) { Object.assign(dive, { from: dive.v, to, at: 0, time: Math.max(0.12, time * Math.max(0.45, Math.abs(to - dive.v))), ease }); }
let open = false, phase = "closed", since = 0, raf = 0, last = 0, clock = 0, lastDraw = 0, L = null, wordKey = "", here = "home";
let hot = null, held = false, pointer = null, heat = 0, idle = { at: 0, up: 0, quiet: 0 };
const linkTo = (name) => links.find((a) => a.dataset.page === name);

/* ---------- where everything is ---------- */
const GEO = window.MenuShadesE?.GEO;
function measure() {
  const W = phone.clientWidth, H = phone.clientHeight, y = pane.scrollTop;
  const r = (el, sy = y) => { const b = el.getBoundingClientRect(), p = phone.getBoundingClientRect(); return { x: b.left - p.left, y: b.top - p.top + sy, w: b.width, h: b.height, cx: b.left - p.left + b.width / 2, cy: b.top - p.top + b.height / 2 + sy, hx: b.width / 2, hy: b.height / 2 }; };
  nav.classList.remove("scrolls"); nav.classList.toggle("scrolls", pane.scrollHeight > pane.clientHeight + 1);
  for (const g of groups) g.el.style.transform = "";   // measure where things land, not where they are on the way
  const top = r(bar, 0), wd = r(word), sb = r(slab), sky = top.y + top.h, room = sb.y - sky;
  // the glasses always fit the width; a taller phone shows more of the face under them
  const Z = W * 1.098 * clamp(0.80 + room / 900, 0.93, 0.965), [lx, ly] = GEO.lens[0], frameTop = 0.2985, C = { x: W / 2 + (lx - 0.4984) * Z + (W * 1.098 - Z) * 0.02, y: sky + clamp(room * 0.10 - 13, 3, 46) + (ly - frameTop) * Z };
  L = { W, H, bar: top, C, Z, word: wd, slab: sb, rad: parseFloat(getComputedStyle(slab).borderRadius), dock: r(dock, 0), cards: cards.map((el) => r(el, el === dock ? 0 : y)), wordSize: parseFloat(getComputedStyle(word).fontSize), fade: [sb.y + sb.h + H * 0.10, sb.y + sb.h + H * 0.46],
    items: links.map((el) => { const fixed = dock.contains(el), b = r(el, fixed ? 0 : y), t = el === work ? sb : b; return { el, fixed, ...b, tx: t.cx, ty: t.cy }; }) };
  L.items.push({ el: all, ...r(title), tx: 0, ty: 0 });   // the heading isn't a button, but if someone taps it they get all services
  for (const g of groups) g.was = "-"; place();
  const key = [W, H, devicePixelRatio, document.fonts.status, Math.round(L.wordSize * 10)].join();
  if (glass && key !== wordKey) { pour(); wordKey = key; }
}
/* Camera: where the left lens sits on screen, and how big a picture-width is. */
function camera(k) {
  const { W, H, C, Z } = L, half = GEO.lens[0], lean = 1 + 0.055 * S.lean.v * (1 - k), Z1 = Math.max(H / 2 / (half[3] * 0.84), W / 2 / (half[2] * 0.68)), z = Z * Math.pow(Z1 / Z, k) * lean, m = k * k * (3 - 2 * k);
  return { x: mix(C.x - (W * 0.5 - C.x) * (lean - 1), W / 2, mix(k, m, 0.5)), y: mix(C.y + 4 * S.lean.v, H / 2, mix(k, m, 0.5)), z };
}
/* The page keeps filling the lens: full size while the frame is still off screen, then shrinking with it. */
function placePage(cam) {
  const { W, H, Z } = L, half = GEO.lens[0], rx = half[2] * cam.z, ry = half[3] * cam.z, p0 = half[2] * 2.04 * Z / W, p = clamp(rx * 2.04 / W, p0, 1), u = clamp((1 - p) / (1 - p0));
  const x0 = Math.max(0, cam.x - rx), x1 = Math.min(W, cam.x + rx), y0 = Math.max(0, cam.y - ry), y1 = Math.min(H, cam.y + ry);
  const x = clamp(cam.x - W * p / 2, x1 - W * p, x0), y = clamp(mix(0, cam.y - ry * 1.02, u), y1 - H * p, y0);
  page.style.transform = p > 0.9999 && Math.abs(x) + Math.abs(y) < 0.01 ? "" : `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${p.toFixed(5)})`;
}

/* The word's real letters, turned into a distance field so they can be pressed into the metal. */
function edt(g, off, stride, n, f, v, z) {
  v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = g[off];
  for (let q = 1, k = 0, s = 0; q < n; q++) { f[q] = g[off + q * stride]; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k], d = q - r; g[off + q * stride] = f[r] + d * d; }
}
function pour() {
  const size = L.wordSize, pad = size * 0.32, w = L.word.w + pad * 2, h = L.word.h + pad * 2, s = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  c.width = Math.round(w * s); c.height = Math.round(h * s); x.scale(c.width / w, c.height / h); x.textBaseline = "alphabetic"; x.fillStyle = "#fff";
  const st = getComputedStyle(word), at = word.getBoundingClientRect(), range = document.createRange(), walk = document.createTreeWalker(word, NodeFilter.SHOW_TEXT); x.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
  const m = x.measureText("H"); let cap = [0, 1];
  for (let n = walk.nextNode(); n; n = walk.nextNode()) for (let i = 0; i < n.data.length; i++) {
    range.setStart(n, i); range.setEnd(n, i + 1); const b = range.getBoundingClientRect(); if (!b.width) continue;
    const base = b.top - at.top + pad + m.fontBoundingBoxAscent; x.fillText(n.data[i].toUpperCase(), b.left - at.left + pad, base); cap = [(base - m.actualBoundingBoxAscent) / h, base / h];
  }
  const W = c.width, H = c.height, px = x.getImageData(0, 0, W, H).data, N = W * H, out = new Float64Array(N), in_ = new Float64Array(N), M = Math.max(W, H) + 1, f = new Float64Array(M), v = new Uint16Array(M), z = new Float64Array(M + 1);
  for (let i = 0; i < N; i++) { const a = px[i * 4 + 3] / 255, d = 0.5 - a; if (a >= 1) in_[i] = 1e20; else if (a <= 0) out[i] = 1e20; else { out[i] = d > 0 ? d * d : 0; in_[i] = d < 0 ? d * d : 0; } }
  for (const g of [out, in_]) { for (let i = 0; i < W; i++) edt(g, i, W, H, f, v, z); for (let j = 0; j < H; j++) edt(g, j * W, 1, W, f, v, z); }
  const dist = new Float32Array(N); for (let i = 0; i < N; i++) dist[i] = (Math.sqrt(in_[i]) - Math.sqrt(out[i])) / s;
  glass.setWord(dist, W, H); Object.assign(poured, { pad, w, h, cap, size });
}
const poured = {};

/* ---------- opening, closing, choosing ---------- */
const drawable = () => { try { return !!glass && artReady && glass.ready(); } catch (error) { console.warn("Menu: showing the plain version.", error); glass = null; return false; } };
let artReady = false; glass?.loaded.then(() => { artReady = true; });

function setOpen(on) {
  open = on; toggle.setAttribute("aria-expanded", on); toggle.setAttribute("aria-label", on ? "Close menu" : "Menu"); nav.inert = !on; page.inert = on;
  if (on) for (const a of links) a.dataset.page === here ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
}
function openMenu() {
  if (open) return;
  const fresh = phase === "closed"; if (fresh) pane.scrollTop = 0; setOpen(true); nav.classList.remove("plain", "warm"); nav.classList.add("open");
  if (!drawable()) { nav.classList.add("plain"); phase = "open"; still(); measure(); return; }
  gone = 0; if (fresh) for (const g of groups) g.t = 0;
  measure(); nav.classList.add("drawn"); canvas.classList.add("on");
  if (fresh) {
    Object.values(S).forEach((s) => s.set(0)); heat = 0; Object.assign(dive, { v: 1, to: 1 });
    Object.assign(lenses[0], { a: HOLE, b: HOLE, s: 1, want: HOLE, wait: 0 }); Object.assign(lenses[1], { a: id("bones"), b: id("bones"), s: 1, want: id("bones"), wait: 0 });
  }
  phase = "opening"; since = clock; idle = { at: 0, up: clock, quiet: clock };
  if (calm.matches) { dive.v = dive.to = 0; heat = 1; still(); see(IDLE[0]); } else travel(0, 0.88, PULL);
  wake();
}
function closeMenu() {
  if (!open) return;
  setOpen(false); cool();
  if (!nav.classList.contains("drawn") || calm.matches) return shut();
  phase = "closing"; since = clock; see([HOLE, "bones"]); travel(1, 0.56, PLUNGE); wake();
}
function shut() {
  if (open) setOpen(false);
  phase = "closed"; nav.classList.remove("open", "drawn", "plain"); still(); canvas.classList.remove("on"); cancelAnimationFrame(raf); raf = 0; dive.v = dive.to = 1; page.style.transform = ""; cool();
}
const pages = {}, load = (name) => pages[name] ??= Object.assign(new Image(), { src: `assets/menu/pages/${name}.webp`, alt: "" });
function show(name) { here = name; page.replaceChildren(load(name)); }
let toastTimer; const say = (text) => { toast.textContent = text; toast.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("on"), 2600); };

/* The lens turns to the page you chose, and you go through it. */
function choose(el) {
  if (phase === "going") return;
  if (el.dataset.app) { aim(el, true); say(el.dataset.app); setTimeout(() => { if (hot === el) settle(); }, 320); return; }
  if (!nav.classList.contains("drawn") || calm.matches || !nav.contains(el)) { show(el.dataset.page); return open ? shut() : undefined; }
  aim(el, true); phase = "going"; since = clock; show(el.dataset.page); setOpen(false);
  see([HOLE, lenses[1].b]); lenses[0].wait = 0; travel(1, 0.62, PLUNGE); wake();
}

/* ---------- your thumb ---------- */
function cool() { hot?.classList.remove("hot"); hot = null; held = false; for (const k of ["lean", "press", "lamp"]) S[k].to = 0; }
function aim(el, down) {
  const at = L?.items.find((it) => it.el === el); if (!at) return;
  if (el !== hot) { if (down && held) navigator.vibrate?.(8); hot?.classList.remove("hot"); el.classList.add("hot"); }
  hot = el; held = down; const big = el === work;
  S.lean.to = 1; S.press.to = big ? 1 : 0; S.lamp.to = big ? 0 : 1; if (S.lamp.v < 0.05) { S.lx.set(at.tx); S.ly.set(at.ty - (at.fixed ? 0 : pane.scrollTop)); } S.lx.to = at.tx; S.ly.to = at.ty - (at.fixed ? 0 : pane.scrollTop);
  if (el.dataset.look) see(LOOKS[el.dataset.look]); idle.quiet = clock; wake();
}
/* Nothing under your thumb: the drawing's own reflections come back. */
function settle() { cool(); S.px.to = S.py.to = 0; if (phase === "open" || (phase === "opening" && dive.v < 0.05)) { see(IDLE[0]); idle = { at: 0, up: clock, quiet: clock }; } wake(); }
function under(x, y) {
  if (!L) return null; const tabs = y > L.dock.y - 3, sy = y + pane.scrollTop; let best = null, near = 9;
  for (const it of L.items) { if (!!it.fixed !== tabs) continue; const y_ = tabs ? y : sy; const d = Math.hypot(Math.max(Math.abs(x - it.cx) - it.hx, 0), Math.max(Math.abs(y_ - it.cy) - it.hy, 0)); if (d < near) { near = d; best = it; } }
  return best?.el ?? null;
}
const local = (e) => { const b = phone.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
/* The portrait turns a little towards your finger, and the reflections slide with it. */
function track(x, y) { if (!L || calm.matches) return; S.px.to = clamp(x / L.W * 2 - 1, -1, 1) * 9; S.py.to = clamp((y - L.C.y) / (L.H * 0.5), -1, 1) * 6; wake(); }

/* Taps are answered as the finger lifts. The browser then sends a click for the same tap, sometimes late on a busy phone,
 * so that one is ignored however long it takes. Clicks from a keyboard or a screen reader have no finger behind them. */
let finger = false; addEventListener("pointerdown", () => { finger = false; }, true); addEventListener("pointerup", () => { finger = true; }, true);
const echo = (e) => finger && e.detail !== 0;
nav.addEventListener("pointerdown", (e) => {
  if (!open || phase === "going" || e.button) return;
  const [x, y] = local(e), el = under(x, y);
  pointer = { id: e.pointerId, x, y }; el ? aim(el, true) : settle(); track(x, y);
  if (e.pointerType === "mouse") e.preventDefault();
});
nav.addEventListener("pointermove", (e) => {
  if (!open || phase === "going") return; const [x, y] = local(e);
  if (!pointer && e.pointerType !== "mouse") return;
  const el = under(x, y);
  if (el !== hot || held !== !!pointer) el ? aim(el, !!pointer) : settle(); track(x, y);
});
const lift = (x, y) => { const p = pointer; pointer = null; if (!p) return; const el = under(x, y); el ? choose(el) : settle(); };
nav.addEventListener("pointerup", (e) => { if (pointer?.id === e.pointerId && phase !== "going") lift(...local(e)); });
nav.addEventListener("pointercancel", () => { pointer = null; if (phase !== "going") settle(); });
nav.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !pointer && open && phase !== "going") settle(); });
nav.addEventListener("dragstart", (e) => e.preventDefault());
nav.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a) { e.preventDefault(); if (!echo(e)) choose(a); } });
nav.addEventListener("focusin", (e) => { if (e.target.matches("a:focus-visible") && phase !== "going") aim(e.target, false); });
pane.addEventListener("scroll", () => { if (hot) aim(hot, held); wake(); }, { passive: true });
addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { closeMenu(); toggle.focus({ preventScroll: true }); } });

/* The menu button: tap it, or press, slide straight to what you want and let go.
 * It answers the finger lifting, not the click: Chrome drops the click of a tap made right after a flick. */
let grip = null;
const grab = () => { if (!grip || open) return; openMenu(); grip.live = true; };
const within = (el, e) => { const b = el.getBoundingClientRect(); return e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 14 && e.clientY < b.bottom + 14; };
toggle.addEventListener("pointerdown", (e) => {
  if (e.button) return; if (grip) clearTimeout(grip.timer);
  if (!open && phase === "closed" && drawable()) nav.classList.add("warm");   // the finger is down: get the pieces drawn before it lifts
  grip = { x: e.clientX, y: e.clientY, live: false, was: open, timer: open ? 0 : setTimeout(grab, 230) }; toggle.setPointerCapture(e.pointerId);
});
toggle.addEventListener("pointermove", (e) => {
  if (!grip || grip.was) return; if (!grip.live && Math.hypot(e.clientX - grip.x, e.clientY - grip.y) > 12) { clearTimeout(grip.timer); grab(); }
  if (!grip.live) return; const [x, y] = local(e), el = under(x, y); if (el !== hot) el ? aim(el, true) : settle(); track(x, y);
});
toggle.addEventListener("pointerup", (e) => {
  if (!grip) return; const g = grip; grip = null; clearTimeout(g.timer);
  if (g.live) { const el = under(...local(e)); el ? choose(el) : settle(); } else if (within(toggle, e)) g.was ? closeMenu() : openMenu(); else nav.classList.remove("warm");
});
toggle.addEventListener("pointercancel", () => { nav.classList.remove("warm"); if (grip) clearTimeout(grip.timer); grip = null; });
toggle.addEventListener("click", (e) => { if (!echo(e)) open ? closeMenu() : openMenu(); });
const follow = (a) => { show(a.dataset.page); if (open) closeMenu(); };
let barLink = null;
bar.addEventListener("pointerdown", (e) => { barLink = e.button ? null : e.target.closest("a"); });
bar.addEventListener("pointerup", (e) => { const a = barLink; barLink = null; if (a && within(a, e)) follow(a); });
bar.addEventListener("click", (e) => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); if (!echo(e)) follow(a); });
// A long press is how you slide, so it mustn't open the browser's own link menu.
phone.addEventListener("contextmenu", (e) => { if (e.target.closest(".menu, .bar")) e.preventDefault(); });

if (matchMedia("(pointer: coarse)").matches) {
  let level = null;
  addEventListener("deviceorientation", (e) => {
    if (e.beta == null || !open) return; level ??= { b: e.beta, g: e.gamma }; level.b += (e.beta - level.b) * 0.01; level.g += (e.gamma - level.g) * 0.01;
    if (held) return; S.px.to = clamp((e.gamma - level.g) / 22, -1, 1) * 9; S.py.to = clamp((e.beta - level.b) / 22, -1, 1) * 6; wake();
  });
}

/* ---------- every frame ---------- */
function wake() { if (!raf && phase !== "closed" && nav.classList.contains("drawn")) { last = performance.now(); raf = requestAnimationFrame(frame); } }
const slow = [], STEPS = [3, 2.5, 2, 1.6, 1.25]; let step = 0, manual = false;
function frame(now) {
  raf = 0; if (manual) return; const raw = Math.max(0, now - last) / 1000, dt = Math.min(raw, 0.04); last = now; clock += dt;
  advance(dt); if (phase === "closed") return;
  const moving = phase !== "open" || held || lenses.some((l) => l.s < 1) || !Object.values(S).every((s) => s.still) || clock - since < 1.8;
  // At rest only the smoke, the lines and a glint are moving, so forty pictures a second is plenty.
  if (moving || now - lastDraw > 22) {
    paint(); lastDraw = now;
    if (moving && phase !== "closed") { slow.push(raw); if (slow.length >= 40) { slow.sort((a, b) => a - b); if (slow[20] > 0.027 && step < STEPS.length - 1) glass.ratio = STEPS[++step]; slow.length = 0; } }
  }
  if (calm.matches && !moving) return;
  raf = requestAnimationFrame(frame);
}
function advance(dt) {
  const age = clock - since;
  if (dive.at < 1) { dive.at = Math.min(1, dive.at + dt / dive.time); dive.v = mix(dive.from, dive.to, dive.ease(dive.at)); if (dive.at >= 1) dive.v = dive.to; }
  if (phase === "opening") {
    // the page you were on stays in the lens for a beat, so you see where you are; then the drawing's own view
    if (age > 1.35) { phase = "open"; if (!hot) { see(IDLE[0]); idle = { at: 0, up: clock, quiet: clock }; } }
  }
  if (phase === "open" && !hot && !calm.matches && clock - idle.up > REST) { idle.at = (idle.at + 1) % IDLE.length; idle.up = clock; see(IDLE[idle.at]); }
  turn(dt); for (const k in S) S[k].step(dt);
  if (open) groups.forEach((g, i) => { if (phase === "open" || age > 0.30 + i * 0.065) g.t = Math.min(1, g.t + dt / 0.46); }); else gone = Math.min(1, gone + dt / 0.13);
  if (open && (age > 0.40 || phase === "open")) heat = Math.min(1, heat + dt / 0.85); place();
  if ((phase === "closing" || phase === "going") && dive.at >= 1) shut();
}
function paint() {
  const y = pane.scrollTop, still = calm.matches, cam = camera(dive.v), k = dive.v, sink = smooth(0.05, 0.74, k) * (L.H * 1.25 - L.fade[0]);
  cam.y -= y * 0.6 * (1 - k); glass.fit(L.W, L.H); placePage(cam); const p = poured, [l, r] = lenses;
  glass.draw({
    t: still ? 2 : clock % 3000, live: still ? 0 : 1, dive: k, lean: S.lean.v, cam: [cam.x, cam.y, cam.z], par: [S.px.v + (still ? 0 : Math.sin(clock * 0.5) * 1.6), S.py.v + (still ? 0 : Math.cos(clock * 0.37) * 1.2)],
    fade: [L.fade[0] - y + sink, L.fade[1] - y + sink * 1.15], clip: L.dock.y > 0 && nav.classList.contains("scrolls") ? [L.dock.y - 24, L.dock.y - 8] : [1e5, 2e5],
    "cards[0]": L.cards.flatMap((c, i) => [c.x, c.y - (i === 2 ? 0 : y) + groups[i + 1].y, c.w, c.h]), cardOn: groups.slice(1).map((g) => g.o), lamp: [S.lx.v, S.ly.v, S.lamp.v], seen: [l.a, l.b, r.a, r.b], roll: [l.s >= 1 ? 1 : eased(l.s), r.s >= 1 ? 1 : eased(r.s)],
  }, p.w && { box: [L.word.x - p.pad, L.word.y - p.pad - y + groups[0].y, p.w, p.h], slab: [L.slab.x, L.slab.y - y + groups[0].y, L.slab.w, L.slab.h], rad: L.rad, heat, show: groups[0].o, press: S.press.v });
}

/* ---------- start ---------- */
const relayout = () => { wordKey = ""; if (phase === "going" || phase === "closing") return; measure(); if (hot) aim(hot, held); if (raf || phase !== "closed") wake(); };
new ResizeObserver(relayout).observe(phone);
document.fonts.ready.then(relayout); Promise.all(["700 40px Oswald", "650 15px Manrope"].map((f) => document.fonts.load(f))).then(relayout);
(window.requestIdleCallback ?? setTimeout)(() => ["portfolio", "contact", "project", "about", "services"].forEach(load));
// Compile, then draw once out of sight, so the first tap doesn't pay for it.
const ready = new Promise((done) => { const wait = () => { if (!glass) return done(false); if (!drawable()) return setTimeout(wait, 60); measure(); if (phase === "closed") { dive.v = 0; still(); paint(); dive.v = 1; page.style.transform = ""; }
  // and let the browser draw what sits on the glass once, unseen, for the same reason
  if (phase === "closed") { nav.classList.add("warm", "drawn"); still(); let n = 8; const off = () => { if (--n && phase === "closed") return requestAnimationFrame(off); nav.classList.remove("warm"); if (phase === "closed") nav.classList.remove("drawn"); done(true); }; requestAnimationFrame(off); } else done(true); }; wait(); });

/* A stand-in thumb, for the demos beside the phone. */
let demo = 0;
async function play(name) {
  const me = ++demo, wait = (ms) => new Promise((r) => setTimeout(r, ms)), off = () => me !== demo;
  const mid = (el) => { const b = el.getBoundingClientRect(), p = phone.getBoundingClientRect(); return [b.left - p.left + b.width / 2, b.top - p.top + b.height / 2]; };
  let at = [phone.clientWidth * 0.72, phone.clientHeight * 0.86];
  const put = ([x, y], s = 1) => { thumb.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
  const go = async (to, ms) => { const from = at, t0 = performance.now(); for (let k = 0; k < 1 && !off();) { await new Promise(requestAnimationFrame); k = clamp((performance.now() - t0) / ms); const e = k * k * (3 - 2 * k); at = [mix(from[0], to[0], e), mix(from[1], to[1], e)]; put(at); } };
  const tap = async () => { put(at, 0.78); await wait(130); put(at); };
  if (open) { closeMenu(); await wait(700); } if (off()) return; if (here !== "home") { show("home"); await wait(350); } if (off()) return;
  put(at); thumb.style.opacity = 1; await wait(200);
  if (name === "project") { await go(mid(brief), 700); if (off()) return; await tap(); show("project"); }
  else {
    await go(mid(toggle), 700); if (off()) return; await tap(); openMenu(); await wait(1050); if (off()) return;
    const el = name === "call" ? $(".quick a") : name === "contact" ? $(".main") : name === "portfolio" ? slab : linkTo(name), to = mid(el);
    await go(to, 750); if (off()) return; const a = el.closest("a"); track(...to); aim(a, true); await tap(); await wait(260); if (off()) return; choose(a);
  }
  await wait(420); if (!off()) thumb.style.opacity = 0;
}
addEventListener("pointerdown", (e) => { if (e.isTrusted) { demo++; thumb.style.opacity = 0; } }, true);
addEventListener("message", (e) => { if (e.source === parent && typeof e.data?.demo === "string") play(e.data.demo); });
window.__menu = { step: (s) => { manual = true; for (let i = Math.round(s * 60); i > 0 && phase !== "closed"; i--) { clock += 1 / 60; advance(1 / 60); } if (phase !== "closed") paint(); }, open: openMenu, close: closeMenu, choose: (name) => choose(linkTo(name)), aim: (i, down = true) => aim(links[i], down), see, settle, play, show, ready,
  state: () => ({ phase, open, here, step, scale: glass?.ratio, size: glass?.size, scrolls: nav.classList.contains("scrolls"), up: groups.map((g) => +g.t.toFixed(2)), dive: dive.v, looks: lenses.map((l) => PACK.names[l.b] ?? "page"), hot: hot?.textContent.trim() ?? null }) };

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
