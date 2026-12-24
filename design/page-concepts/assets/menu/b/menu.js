/* Version B's behaviour: how the drops fall, the crystal turning over the work, the drop that follows your thumb, and choosing.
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
  if (!matchMedia("(prefers-contrast: more), (forced-colors: active), (prefers-reduced-transparency: reduce)").matches) glass = new window.MenuGlass(canvas);
} catch (error) { console.warn("Menu: showing the plain version.", error); }
canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); glass = null; nav.classList.remove("drawn"); canvas.classList.remove("on"); if (open) nav.classList.add("plain"); });

const WORK = 0, ABOUT = 1, CONTACT = 2, START = 3, QUICK = 4;
const slabs = [".work", ".about", ".contact", ".start", ".quick"].map((s) => $(s)), links = $$("a", nav), orbEl = $(".orb"), faceEl = $(".face");
const groups = [".work", ".services", ".about", ".contact", ".start", ".quick", ".foot"].map((s) => $(s)), OF = [WORK, -1, ABOUT, CONTACT, START, QUICK, -1]; // the words, and the slab they ride on
const LEAVE = [0.17, 0.13, 0.05, 0, 0.09];  // Start a Project lets go first, the chrome last
const FROM = [0.5, 0.36, 0.2, 0.62, 0.48];  // where along the bar each drop hangs from
const grow = slabs.map(() => ({ y: new Spring(0, 118, 16.2), w: new Spring(0, 128, 15.4), down: false }));
const words = groups.map(() => 0), heat = slabs.map(() => new Spring(0, 160, 24)), press = slabs.map(() => new Spring(0, 420, 28));
const S = {
  pour: new Spring(0, 34, 11.6), warm: new Spring(0, 26, 8), cool: new Spring(0, 26, 8), orb: new Spring(0, 170, 13.5), swing: new Spring(0, 46, 3.4), bob: new Spring(0, 90, 5), lamp: new Spring(0, 90, 18), glow: new Spring(0, 42, 13),
  lx: new Spring(0, 260, 25), ly: new Spring(0, 260, 25), lw: new Spring(0, 240, 23), lh: new Spring(0, 240, 23), lr: new Spring(20, 240, 26), show: new Spring(0, 190, 24), held: new Spring(0, 200, 26),
  tx: new Spring(0, 200, 28), ty: new Spring(0, 200, 28), slosh: new Spring(0, 70, 5.5), gx: new Spring(0, 40, 12), gy: new Spring(0, 40, 12),
  bx: new Spring(0, 70, 16), by: new Spring(0, 70, 16), bw: new Spring(0, 62, 15), bh: new Spring(0, 62, 15), tub: new Spring(0, 2600, 102),
};
let open = false, phase = "closed", since = 0, raf = 0, last = 0, clock = 0, lastDraw = 0, L = null, wordsKey = "", here = "home";
let hot = null, held = false, pointer = null, tubAt = 0;
/* At rest the crystal turns over one piece for each service and that service's name lights up with it.
 * The light walks down the right column, then the left. */
const piece = (name) => PACK.names.indexOf(name), linkTo = (page) => links.find((a) => a.dataset.page === page);
const IDLE = [["lowtide", "apparel"], ["packaging", "packaging"], ["print", "print"], ["game", "game"], ["logo", "logo"], ["identity", "identity"], ["skull", "illustration"], ["web", "web"]].map(([art, page]) => ({ art: piece(art), link: linkTo(page) }));
const orb = { at: 0, from: 0, to: 0, mix: 1, want: null, quiet: 0, beat: 0 }, glow = { link: null, box: [0, 0, 1, 1] };
const FACE = piece("face");
const rings = [0, 1, 2].map(() => ({ x: 0, y: 0, at: -9, k: 0 })); let nextRing = 0;
const ring = (x, y, k) => { if (!calm.matches) rings[nextRing++ % rings.length] = { x, y, at: clock, k }; };

const textOf = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range; };
function measure() {
  const W = phone.clientWidth, H = phone.clientHeight, y = nav.scrollTop;
  const r = (el, sy = y) => { const b = el.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 + sy, hx: b.width / 2, hy: b.height / 2 }; };
  nav.classList.remove("scrolls"); nav.classList.toggle("scrolls", nav.scrollHeight > nav.clientHeight + 1);
  const home = slabs.map((el) => r(el)), o = r(orbEl), f = r(faceEl);
  const rad = slabs.map((el, i) => Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius), home[i].hy));
  L = { W, H, Hc: Math.max(H, nav.scrollHeight), home, rad, bar: r(bar, 0), toggle: r(toggle, 0), brief: r(brief, 0), orb: { ...o, r: o.hx }, face: { ...f, r: f.hx },
    groups: groups.map((el) => { const b = r(el); b.hx += 4; b.hy += el.matches(".services, .foot") ? 1 : 0; return b; }),
    items: links.map((el) => {
      const slab = slabs.indexOf(el), box = r(el);
      if (slab === WORK) { const right = o.cx - o.hx * 1.105 - 3, left = box.cx - box.hx + 7; box.cx = (left + right) / 2; box.hx = (right - left) / 2; box.hy -= 7; } // the drop of glass covers the word, not the crystal
      else if (el.closest(".quick")) { box.hx -= 1; box.hy -= 4; }
      else if (el.closest(".foot")) box.hy = Math.min(box.hy, 18);
      else if (el.closest(".services li")) { box.hy = Math.min(box.hy, 22); box.hx -= 1; }
      else if (el.matches(".head")) box.hy = Math.min(box.hy, 20);
      // on bare words the drop fits the word, while the whole cell stays tappable
      box.lx = box.cx; box.lhx = box.hx;
      if (el.closest(".services, .foot")) { const w = r(el.querySelector("b") ? el : textOf(el)); box.lhx = w.hx + (el.matches(".head") ? 0 : 15); box.lx = w.cx; box.hx = Math.max(box.hx, box.lhx); }
      return { el, ...box, r: slab === WORK ? box.hy : slab >= 0 ? rad[slab] : Math.min(40, box.hy) };
    }) };
  const key = [W, L.Hc, devicePixelRatio, glass?.ratio, document.fonts.status].join();
  if (glass && key !== wordsKey) { paintWords(); wordsKey = key; }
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

/* ---------- opening, closing, choosing ---------- */
const drawable = () => { try { return !!glass && artReady && glass.ready(); } catch (error) { console.warn("Menu: showing the plain version.", error); glass = null; return false; } };
let artReady = false; glass?.loaded.then(() => { artReady = true; });

function setOpen(on) {
  open = on; toggle.setAttribute("aria-expanded", on); toggle.setAttribute("aria-label", on ? "Close menu" : "Menu"); nav.inert = !on; page.inert = on; brief.inert = on;
  if (on) for (const a of links) a.dataset.page === here ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
}
function openMenu() {
  if (open) return;
  nav.scrollTop = 0; setOpen(true); nav.classList.add("open"); nav.classList.remove("plain");
  if (!drawable()) { nav.classList.add("plain"); phase = "open"; measure(); return; }
  measure(); nav.classList.add("drawn"); canvas.classList.add("on");
  const fresh = phase === "closed";
  phase = "opening"; since = clock; S.tub.set(0); S.pour.k = 46; S.pour.c = 13.4; S.pour.to = 1;
  if (fresh) {
    grow.forEach((g) => { g.y.set(0); g.w.set(0); g.down = false; }); words.fill(0); for (const k of ["warm", "cool", "orb", "pour", "show", "glow", "swing", "bob", "slosh"]) S[k].set(0); S.pour.to = 1;
    glow.link = null; orb.at = 0; orb.from = orb.to = IDLE[0].art; orb.mix = 1; orb.beat = clock;
  }
  grow.forEach((g) => { g.y.k = 118; g.y.c = 16.2; g.w.k = 128; g.w.c = 15.4; });
  if (calm.matches) { grow.forEach((g) => { g.y.set(1); g.w.set(1); }); words.fill(1); for (const k of ["warm", "cool", "orb", "pour"]) S[k].set(1); }
  settle(); wake();
}
function closeMenu() {
  if (!open) return;
  setOpen(false); hot = null; held = false; S.show.to = 0; S.lamp.to = 0; S.glow.to = 0;
  if (!nav.classList.contains("drawn") || calm.matches) return shut();
  phase = "closing"; since = clock;
  grow.forEach((g) => { g.y.to = g.w.to = 0; g.y.k = 180; g.y.c = 27; g.w.k = 240; g.w.c = 31; });
  S.warm.to = S.cool.to = S.orb.to = 0; S.pour.k = 95; S.pour.c = 20; wake();
}
function shut() {
  if (open) setOpen(false);
  phase = "closed"; nav.classList.remove("open", "drawn", "plain"); canvas.classList.remove("on"); cancelAnimationFrame(raf); raf = 0; S.tub.set(0); S.show.set(0);
}
const pages = {}, load = (name) => pages[name] ??= Object.assign(new Image(), { src: `assets/menu/pages/${name}.webp`, alt: "" });
function show(name) {
  here = name; const img = load(name); page.replaceChildren(img);
  page.classList.remove("arriving"); void page.offsetWidth; page.classList.add("arriving");
}
let toastTimer; const say = (text) => { toast.textContent = text; toast.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("on"), 2600); };

function choose(el) {
  if (phase === "going") return;
  if (el.dataset.app) { aim(el, true); say(el.dataset.app); setTimeout(() => { if (hot === el) letGo(); }, 320); return; }
  if (!nav.classList.contains("drawn") || calm.matches || !nav.contains(el)) { show(el.dataset.page); return open ? shut() : undefined; }
  aim(el, true); phase = "going"; since = clock; tubAt = 0;
  setTimeout(() => {
    show(el.dataset.page); setOpen(false);
    const at = L.items.find((it) => it.el === el), y = nav.scrollTop;
    S.bx.set(at.lx); S.by.set(at.cy - y); S.bw.set(at.lhx); S.bh.set(at.hy); tubAt = at.r;
    S.bx.to = L.W / 2; S.by.to = L.H / 2; S.bw.to = L.W / 2 + 40; S.bh.to = L.H / 2 + 40; S.tub.to = 1; S.show.to = 0;
  }, 110);
  wake();
}

/* ---------- the drop that follows your thumb ---------- */
function aim(el, down) {
  const at = L?.items.find((it) => it.el === el); if (!at) return;
  if (el !== hot && down && held) navigator.vibrate?.(8);
  hot = el; held = down; const y = nav.scrollTop;
  const to = { lx: at.lx, ly: at.cy - y, lw: at.lhx, lh: at.hy, lr: at.r };
  if (S.show.v < 0.04) for (const k in to) S[k].set(k === "lw" || k === "lh" ? to[k] * 0.84 : to[k]);
  for (const k in to) calm.matches ? S[k].set(to[k]) : (S[k].to = to[k]);
  S.show.to = 1; S.held.to = down ? 1 : 0; if (calm.matches) S.show.set(1);
  const slab = slabs.findIndex((s) => s.contains(el));
  heat.forEach((s, i) => { s.to = i === slab ? 1 : 0; }); press.forEach((s, i) => { s.to = i === slab && down ? 1 : 0; });
  orb.want = el.dataset.art ? piece(el.dataset.art) : null; orb.quiet = clock; wake();
}
/* With nothing under your thumb, the drop rests on the page you're on. */
function settle() {
  const current = links.find((a) => a.hasAttribute("aria-current")); hot = null; held = false; orb.want = null; orb.quiet = clock;
  heat.forEach((s) => { s.to = 0; }); press.forEach((s) => { s.to = 0; }); S.lamp.to = 0; S.held.to = 0;
  if (!current || !L) { S.show.to = 0; return wake(); }
  aim(current, false); orb.want = null; heat.forEach((s) => { s.to = 0; }); hot = null; S.show.to = phase === "opening" ? 0 : 0.62; wake();
}
const letGo = settle;
function under(x, y) {
  if (!L) return null; y += nav.scrollTop; let best = null, near = 7;
  for (const it of L.items) {
    const dx = Math.max(Math.abs(x - it.cx) - it.hx, 0), dy = Math.max(Math.abs(y - it.cy) - it.hy, 0);
    let d = Math.hypot(dx, dy); if (it.el === slabs[WORK]) d = Math.min(d, Math.max(0, Math.hypot(x - L.orb.cx, y - L.orb.cy) - L.orb.r - 4)); // the crystal is part of Portfolio
    if (d < near) { near = d; best = it; }
  }
  return best?.el ?? null;
}
const local = (e) => { const b = phone.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
function track(x, y) { S.tx.to = x; S.ty.to = y; S.lamp.to = 1; if (S.lamp.v < 0.05) { S.tx.set(x); S.ty.set(y); } }

let tapped = 0;
nav.addEventListener("pointerdown", (e) => {
  if (!open || phase === "going" || e.button) return;
  const [x, y] = local(e), el = under(x, y);
  pointer = { id: e.pointerId, x, y, moved: false, on: el }; track(x, y); el ? aim(el, true) : settle(); if (!el) track(x, y); ring(x, y, 0.75);
  if (e.pointerType === "mouse") e.preventDefault();
});
nav.addEventListener("pointermove", (e) => {
  if (!open || phase === "going") return; const [x, y] = local(e);
  if (pointer && Math.hypot(x - pointer.x, y - pointer.y) > 9) pointer.moved = true;
  if (!pointer && e.pointerType !== "mouse") return;
  const el = under(x, y); track(x, y);
  if (el !== hot || held !== !!pointer) el ? aim(el, !!pointer) : (settle(), track(x, y));
});
const lift = (x, y) => { const p = pointer; pointer = null; if (!p) return; const el = under(x, y); tapped = performance.now(); if (el) choose(el); else p.moved || p.on ? settle() : closeMenu(); };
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
const slow = []; const STEPS = [[2, 3], [1.5, 2.5], [1.2, 2], [1, 1.5]]; let step = 0;

let manual = false;
function frame(now) {
  raf = 0; if (manual) return; const raw = Math.max(0, now - last) / 1000, dt = Math.min(raw, 0.04); last = now; clock += dt;
  advance(dt); if (phase === "closed") return;
  const moving = phase !== "open" || !Object.values(S).every((s) => s.still) || orb.mix < 1 || clock - since < 1.8;
  // At rest it only drifts, so thirty pictures a second is plenty.
  if (moving || now - lastDraw > 30) {
    paint(); lastDraw = now;
    if (moving && phase !== "closed") { slow.push(raw); if (slow.length >= 40) { slow.sort((a, b) => a - b); if (slow[20] > 0.027 && step < STEPS.length - 1) { [glass.scale, glass.ratio] = STEPS[++step]; wordsKey = ""; measure(); } slow.length = 0; } }
  }
  if (calm.matches && !moving && phase === "open") return;
  raf = requestAnimationFrame(frame);
}
function advance(dt) {
  const age = clock - since;
  if (phase === "opening") {
    grow.forEach((g, i) => { if (age > 0.05 + LEAVE[i]) g.y.to = 1; if (age > 0.12 + LEAVE[i]) g.w.to = 1; });
    if (grow[CONTACT].y.v > 0.7) S.warm.to = 1; if (grow[START].y.v > 0.7) S.cool.to = 1;
    if (grow[WORK].w.v > 0.8 && !S.orb.to) { S.orb.to = 1; S.swing.s = 7; }
    if (age > 1.15) { phase = "open"; if (!hot) settle(); }
  }
  // landing: each drop sends a ring through the lines
  if (open) grow.forEach((g, i) => { if (!g.down && g.y.v > 0.94) { g.down = true; const h = L.home[i]; if (i === CONTACT || i === START) ring(h.cx, h.cy + h.hy - nav.scrollTop, 1); if (i === CONTACT) S.slosh.s = 5; } });
  if (phase === "opening" || phase === "open") words.forEach((w, i) => { if (OF[i] >= 0 ? grow[OF[i]].w.v > 0.84 : age > (i === 1 ? 0.24 : 0.42) || phase === "open") words[i] = Math.min(1, w + dt / (i === 1 ? 0.52 : 0.34)); });
  if (phase === "closing") { words.forEach((w, i) => { words[i] = Math.max(0, w - dt / 0.12); }); if (age > 0.10) S.pour.to = 0; if (S.pour.v < 0.012 && age > 0.2) return shut(); }
  for (const s of Object.values(S)) s.step(dt);
  for (const g of grow) { g.y.step(dt); g.w.step(dt); } for (const s of [...heat, ...press]) s.step(dt);
  if (phase === "going" && S.tub.to && S.bw.v > L.W / 2 + 30 && S.bh.v > L.H / 2 + 30) return shut();
  // the crystal: another piece on every beat, or the one you're pointing at straight away
  if ((clock - orb.beat) / BEAT >= 1) { orb.beat = clock; if (orb.want === null && clock - orb.quiet > 1.6 && !calm.matches) { orb.at = (orb.at + 1) % IDLE.length; turn(IDLE[orb.at].art); } }
  if (orb.want !== null && orb.want !== orb.to) turn(orb.want); else if (orb.want === null && clock - orb.quiet > 0.7 && orb.to !== IDLE[orb.at].art) turn(IDLE[orb.at].art);
  orb.mix = calm.matches ? 1 : Math.min(1, orb.mix + dt / 0.72);
  // and the service it belongs to
  const lit = open && phase === "open" && orb.want === null && !hot && orb.to === IDLE[orb.at].art && orb.mix > 0.3 ? IDLE[orb.at].link : null;
  if (lit !== glow.link) { S.glow.to = 0; if (S.glow.v < 0.03) glow.link = lit; } else S.glow.to = lit ? 1 : 0;
}
const BEAT = 3.4;
function turn(to) { if (orb.mix < 0.35) { orb.to = to; return; } orb.from = orb.to; orb.to = to; orb.mix = 0; S.swing.s += orb.at % 2 ? 2.2 : -2.2; }

const flat = (list) => new Float32Array(list.flat());
function paint() {
  glass.fit(L.W, L.H); const y = nav.scrollTop, age = clock - since, b = L.bar, still = calm.matches ? 1 : 0, lip = b.cy + b.hy;
  const neck = [];
  const now = L.home.map((h, i) => {
    const g = grow[i], fall = clamp(g.y.v, 0, 1.2), spread = Math.max(0, g.w.v), own = i === START;
    const x0 = own ? L.brief.cx : L.W * FROM[i], y0 = own ? L.brief.cy : lip - 15, w0 = own ? L.brief.hx : 22, h0 = own ? L.brief.hy : 14;
    const run = still ? 0 : clamp(g.y.s * (h.cy - y0) / 5200, -0.32, 0.42) * (1 - clamp(spread) * 0.45);     // falling fast makes it long and thin
    neck.push([x0, lip - 5, still || !open ? 0 : 8.5 * smooth(0.02, 0.10, fall) * (1 - smooth(0.42, 0.86, fall))]);
    return [mix(x0, h.cx, smooth(0, 1, spread)), mix(y0, h.cy - y, fall), mix(w0, h.hx, spread) * (1 - Math.abs(run) * 0.42), mix(h0, h.hy, clamp(spread * 1.2)) * (1 + Math.max(run, 0) - (spread > 1 ? (spread - 1) * 1.4 : 0))];
  });
  const far = Math.hypot(Math.max(L.toggle.cx, L.W - L.toggle.cx), L.H - L.toggle.cy) + 30, C = now[CONTACT], B = now[START], w = now[WORK], hw = L.home[WORK];
  const sheen = calm.matches ? 9 : phase === "opening" || age < 2.2 ? -0.5 + Math.max(0, age - 0.62) * 1.5 : -0.5 + (clock % 9) * 1.1;
  const ripe = smooth(0, 1, S.pour.v), drop = S.orb.v;
  const stretch = clamp(Math.hypot(S.lx.s, S.ly.s) / 5200, 0, 0.16), sideways = Math.abs(S.lx.s) > Math.abs(S.ly.s);
  if (glow.link) { const at = L.items.find((it) => it.el === glow.link); glow.box = [at.cx, at.cy - y, at.hx, at.hy]; }
  const dy = (i) => now[i][1] - (L.home[i].cy - y);
  glass.draw({
    t: still ? 2 : clock % 3000, lamp: [S.tx.v, S.ty.v, S.lamp.v], fire: C, sea: B, quiet: flat([1, 6].map((i) => { const g = L.groups[i]; return [g.cx, g.cy - y, g.hx, Math.max(g.hy - 12, 4)]; })), fill: [clamp(S.warm.v), clamp(S.cool.v)], reach: still ? 9 : S.pour.v * 2.1,
    ring: flat(rings.map((r) => { const a = clock - r.at, on = r.k > 0 && a < 2.4; return [r.x, r.y, on ? 8 + a * 230 : 0, on ? r.k * Math.exp(-a * 2.3) * (1 - Math.exp(-a * 18)) : 0]; })),
    rect: flat(now), rad: L.rad.map((r, i) => Math.min(mix(70, r, smooth(0.35, 1, grow[i].w.v)), now[i][2], now[i][3])), neck: flat(neck),
    st: flat(slabs.map((_, i) => [clamp(grow[i].w.v), heat[i].v, press[i].v, 0])),
    // the crystal hangs from the chrome's end: it drops out of it, bobs, and swings a little when it turns
    orbAt: [w[0] + (L.orb.cx - hw.cx) + S.swing.v * 5, w[1] + (L.orb.cy - hw.cy) - (1 - clamp(drop, 0, 1.3)) * 34, L.orb.r, w[2] > hw.hx * 0.6 ? clamp(drop, 0, 1.12) : 0],
    art: [orb.from, orb.to, orb.mix, clamp((clock - orb.beat) / BEAT)], face: [now[ABOUT][0] - now[ABOUT][2] + (L.face.cx - L.home[ABOUT].cx + L.home[ABOUT].hx), now[ABOUT][1], L.face.r * smooth(0.55, 1, grow[ABOUT].w.v), FACE],
    touch: [S.tx.v, S.ty.v], tilt: [S.gx.v, S.gy.v], sway: [S.swing.v, S.bob.v], slosh: S.slosh.v, still, sheen, hold: S.held.v,
    home: flat(L.groups.map((g, i) => [g.cx, g.cy - y + (OF[i] < 0 ? 0 : dy(OF[i])), g.hx, g.hy])), shown: flat(words.map((k, i) => [k, 0, OF[i] < 0 ? 0 : dy(OF[i])])), wordsAt: [L.Hc, y],
    glow: glow.box, glowK: S.glow.v,
    lens: [S.lx.v, S.ly.v, Math.max(4, S.lw.v * (sideways ? 1 + stretch : 1 - stretch * 0.4)), Math.max(4, S.lh.v * (sideways ? 1 - stretch * 0.5 : 1 + stretch))], lensK: [Math.min(S.lr.v, S.lh.v * (1 - stretch * 0.5)), clamp(S.show.v), Math.min(0.09, 4.5 / S.lw.v), S.held.v],
    from: [L.toggle.cx, L.toggle.cy], pour: ripe >= 0.999 ? 1.1 : S.pour.v, far,
    tub: [S.bx.v, S.by.v, S.bw.v, S.bh.v], tubK: [Math.min(mix(tubAt, 46, clamp(S.bh.v / (L.H / 2))), S.bh.v), clamp(S.tub.v), 1 - smooth(0.75, 1.02, S.bh.v / (L.H / 2)), 0],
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
    const el = name === "call" ? $(".quick a") : linkTo(name), to = mid(el);
    await go(to, 750); if (off()) return; track(...to); aim(el, true); await tap(); await wait(260); if (off()) return; choose(el);
  }
  await wait(420); if (!off()) thumb.style.opacity = 0;
}
addEventListener("pointerdown", (e) => { if (e.isTrusted) { demo++; thumb.style.opacity = 0; } }, true);
addEventListener("message", (e) => { if (e.source === parent && typeof e.data?.demo === "string") play(e.data.demo); });
window.__menu = { step: (s) => { manual = true; for (let i = Math.round(s * 60); i > 0 && phase !== "closed"; i--) { clock += 1 / 60; advance(1 / 60); } if (phase !== "closed") paint(); }, open: openMenu, close: closeMenu, bare: () => { const c = document.createElement("canvas"); c.width = c.height = 1; glass.setWords(c); }, choose: (name) => choose(links.find((a) => a.dataset.page === name)), aim: (i, down = true) => aim(links[i], down), settle, play, show, ready,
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
