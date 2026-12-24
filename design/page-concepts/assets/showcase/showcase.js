/* Work E · Color Rooms: the project drawer and popup.
   Everything that moves is a spring or the finger itself, so any motion can be caught mid-flight.
   d = how far the drawer sits below fully open, in px (0 open · dPeek resting · H gone).
   Tests: window.__show */
(() => {
"use strict";
const { projects, media } = window.SHOWCASE;
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const wide = matchMedia("(min-width:860px),(min-width:560px) and (max-height:520px)");   // same query as the popup styles
const root = document.documentElement, page = $("#page"), grid = $("#grid");
const show = $("#show"), veil = $(".veil"), sheet = $(".sheet"), scroller = $(".scroller"), story = $(".story");
const over = $(".over"), dock = $(".dock"), fly = $(".fly"), zoom = $(".zoom"), zoomImg = $(".zoom img");
const PAD = .06;                       // room around a cut-out inside its canvas, for the baked shadow
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
const safe = s => s.replace(/&/g, "&amp;");
const paint = (n, room) => { n.style.setProperty("--wall", room[0]); n.style.setProperty("--light", room[1]); n.classList.toggle("flat", room[0] === room[1]); return n; };

/* A little grain keeps the wall gradients from banding on phones. */
{
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d"), d = x.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 9; }
  x.putImageData(d, 0, 0);
  root.style.setProperty("--grain", `url(${c.toDataURL()})`);
}

/* ---------- springs ---------- */
class Spring {
  constructor(v, k = 300, c = 32) { this.v = v; this.to = v; this.s = 0; this.k = k; this.c = c; this.on = false; this.done = null; }
  set(v) { this.v = this.to = v; this.s = 0; this.on = false; }
  go(to, s = this.s, done = null) {
    this.to = to; this.s = s; this.done = done; this.on = true;
    if (calm) { this.v = to; this.s = 0; }
    wake();
  }
  step(dt) {
    if (!this.on) return;
    for (let n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; n--;) { this.s += (-this.k * (this.v - this.to) - this.c * this.s) * h; this.v += this.s * h; }
    const unit = Math.abs(this.to) > 2 || Math.abs(this.v) > 2 ? .4 : .002;
    if (Math.abs(this.v - this.to) < unit && Math.abs(this.s) < unit * 14) { this.v = this.to; this.s = 0; this.on = false; const f = this.done; this.done = null; f && f(); }
  }
}
const D = new Spring(0, 290, 32);      // drawer
const F = new Spring(1, 210, 27);      // artwork flying between its tile and the drawer
const X = new Spring(0, 260, 31);      // sideways step to another project
const N = new Spring(0, 250, 31);      // next project rising from the end
const O = new Spring(0, 260, 31);      // desktop popup opening
const T = new Spring(0, 130, 22.5);     // title arriving
const Y = new Spring(0, 150, 24.5);    // keyboard and dock travel on desktop
const springs = [D, F, X, N, O, T, Y];

let phone = true, W = 0, H = 0, Hs = 0, dPeek = 0, topGap = 8;
let state = "shut";                    // shut · open · closing
let cur = 0, stage = null, side = null, nextStage = null, secs = [], coast = 0, home = null, pageTop = 0, tones = "";
let pushed = false, leaving = 0, tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;

/* Over http the file is decoded off the main thread, so a big image never holds up a drag.
   Opened straight from disk, fetch is blocked and the browser decodes it the ordinary way. */
async function load(src) {
  if (location.protocol !== "file:" && self.createImageBitmap) return createImageBitmap(await (await fetch(src)).blob());
  const i = new Image(); i.src = src; await i.decode(); return i;
}

/* ---------- a stage: artwork, wall and title, laid out for any drawer height ---------- */
class Stage {
  constructor(i, wait) {
    const p = this.p = projects[i]; this.i = i; this.m = media(p.art);
    this.solo = !p.plates.length;
    this.el = el("div", "stage" + (p.room[2] ? " light" : "") + (this.solo ? " solo" : ""));
    this.room = paint(el("div", "room"), p.room);
    this.art = el("div", "art"); this.canvas = null;   // the div stays put under the finger: removing a touched element ends the touch
    this.art.setAttribute("role", "img"); this.art.setAttribute("aria-label", p.title + ", " + p.role);
    this.pad = p.bleed ? 0 : PAD;
    this.tilt = el("div", "tilt"); this.tilt.append(this.art);
    this.ttl = el("div", "ttl", `<div class="main"><p class="who">${safe(p.client)} <span>${safe(p.role)}</span></p><h2 class="name">${safe(p.title)}</h2></div><p class="more">${safe(p.summary)}</p>`);
    this.notes = el("div", "notes");
    this.notesEls = p.dive.map(n => { const e = el("p", "note", safe(n[3])); this.notes.append(e); return e; });
    this.el.append(this.room, this.tilt, this.ttl, this.notes);
    if (!wait) this.start();
  }
  start() { return this.ready ||= this.draw(this.m.small).then(wake); }
  sharpen() { return this.sharp ||= this.start().then(() => this.draw(this.m.src)); }
  full() { return this.fine ||= this.sharpen().then(() => this.draw(this.m.full)); }
  /* The art lives in a canvas so scaling it is pure compositing: a big <img> re-rasters on every frame. */
  async draw(src) {
    let img; try { img = await load(src); } catch { return; }
    const nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
    const { w, h } = this.m, limit = phone ? 2300 : 2600;
    const k = Math.min(1, limit / (Math.max(nw, nh) * (1 + 2 * this.pad)));
    const iw = Math.round(nw * k), ih = Math.round(iw * h / w), px = Math.round(iw * this.pad), py = Math.round(ih * this.pad);
    if (this.canvas && this.canvas.width > iw + 2 * px) return;
    /* Draw off to the side and swap, so the artwork is never blank while it sharpens. */
    const old = this.canvas, art = el("canvas"); art.width = iw + 2 * px; art.height = ih + 2 * py;
    const x = art.getContext("2d"); x.imageSmoothingQuality = "high";
    if (this.pad) {                    // the soft shadow is blurred at an eighth of the size, which costs almost nothing
      const c = document.createElement("canvas"), q = 1 / 8, far = 4000;
      c.width = Math.ceil(art.width * q); c.height = Math.ceil(art.height * q);
      const y = c.getContext("2d"); y.shadowColor = "rgba(0,0,0,.42)"; y.shadowBlur = iw * q * .028; y.shadowOffsetX = far; y.shadowOffsetY = iw * q * .016;
      y.drawImage(img, px * q - far, py * q, iw * q, ih * q); x.drawImage(c, 0, 0, art.width, art.height);
    }
    x.drawImage(img, px, py, iw, ih);
    if (img.close) requestAnimationFrame(() => img.close());
    this.art.append(art); this.canvas = art; if (old) setTimeout(() => old.remove(), 220); wake();
  }
  measure() {
    const words = this.p.title.split(" "), long = Math.max(...words.map(w => w.length)), n = this.p.title.length;
    const fs = phone ? clamp(Math.min((W - 44) / (long * .5), n > 18 ? 40 : 54), 30, 54) : clamp(Math.min(W * .37 / (long * .5), n > 18 ? W * .058 : W * .074), 34, 118);
    this.ttl.style.setProperty("--fs", fs + "px");
    this.mainH = this.ttl.firstChild.offsetHeight; this.moreH = this.ttl.lastChild.offsetHeight;
    this.base = 0;
  }
  /* d: how much of the bottom is hidden · D0: the d at which only the title shows */
  fit(d, D0) {
    const { w, h } = this.m, t = 1 - clamp(d / (D0 || 1)), dc = Math.min(d, D0);
    const foot = phone ? (this.solo ? 34 : 98) : (this.solo ? 56 : H < 520 ? 88 : 128);
    const rest = lerp(phone ? 24 : 40, foot + this.moreH, t);
    const textTop = Hs - dc - rest - this.mainH;
    let box;
    if (phone) box = this.p.bleed ? [W * (1 - (this.p.over || 1.12)) / 2, lerp(6, 14, t), W * (this.p.over || 1.12), textTop - lerp(2, 0, t)] : [16, 58, W - 32, textTop - 74];
    else { const top = lerp(26, this.p.bleed ? 0 : Hs * .045, t), low = H < 520; box = [W * (low ? .36 : .43), top, W * (low ? .4 : .53), Hs - dc - top * 2]; }
    const k = Math.max(.01, Math.min(box[2] / w, Math.max(40, box[3]) / h));
    return { t, textY: -(dc + rest), k, cx: box[0] + box[2] / 2, cy: box[1] + Math.max(40, box[3]) / 2 };
  }
  /* where the scroll camera is: rest → close-up → close-up … */
  camera(u, f) {
    const { w, h } = this.m, dive = calm ? [] : this.p.dive;
    const span = Math.min(W, Hs * 1.12), out = { k: f.k, x: .5, y: .5, cx: f.cx, cy: f.cy, text: 1 - smooth(u / .3), note: -1, noteA: 0 };
    const at = i => i < 0 || i >= dive.length ? { k: f.k, x: .5, y: .5, cx: i < 0 ? f.cx : (phone ? W / 2 : W * .56), cy: i < 0 ? f.cy : Hs * .47 }
      : { k: span / (dive[i][2] * w), x: dive[i][0], y: dive[i][1], cx: phone ? W / 2 : W * .57, cy: Hs * (phone ? .45 : .5) };
    const stops = dive.length + (this.solo ? 1 : 0);
    for (let i = 0; i < stops; i++) {
      const start = i * .95 + .05, a = at(i - 1), b = at(i), q = smooth((u - start) / .62);
      if (u < start && i) break;
      out.k = Math.exp(lerp(Math.log(a.k), Math.log(b.k), q)); out.x = lerp(a.x, b.x, q); out.y = lerp(a.y, b.y, q); out.cx = lerp(a.cx, b.cx, q); out.cy = lerp(a.cy, b.cy, q);
      const off = start + .95, vis = clamp((u - start - .4) / .16) * (i === stops - 1 ? 1 : 1 - clamp((u - off) / .16));
      if (i < dive.length && vis > 0) { out.note = i; out.noteA = vis; }
    }
    return out;
  }
  get length() { return calm ? 0 : this.p.dive.length * .95 + (this.solo ? 1 : 0) + .1; }
  layout({ d = 0, D0 = dPeek, u = 0, x = 0, alpha = 1, text = 1, art = 1 }) {
    const f = this.fit(d, D0), c = this.camera(u, f), { w, h } = this.m, pad = this.pad;
    if (!this.base) { this.base = f.k; this.art.style.width = w * f.k * (1 + 2 * pad) + "px"; this.art.style.height = h * f.k * (1 + 2 * pad) + "px"; }
    const s = c.k / this.base;
    this.art.style.transform = `translate3d(${c.cx - (c.x + pad) * w * c.k + x}px,${c.cy - (c.y + pad) * h * c.k}px,0) scale(${s})`;
    this.art.style.opacity = art;
    this.room.style.opacity = alpha;
    const ta = text * c.text;
    this.ttl.style.transform = `translate3d(${x * 1.12}px,${f.textY + this.moreH + (1 - text) * 34 - (1 - c.text) * 70}px,0)`;
    this.ttl.style.opacity = ta;
    this.ttl.lastChild.style.opacity = clamp(f.t * 1.7 - .7);
    this.notesEls.forEach((n, i) => { const a = i === c.note ? c.noteA : 0; n.style.opacity = a; n.style.transform = `translate3d(0,${(1 - a) * 14}px,0)`; });
    this.rect = { x: c.cx - c.x * w * c.k + x, y: c.cy - c.y * h * c.k, k: c.k };
    if (u > .01) this.sharpen();
  }
}

/* Heavier artwork loads in the pauses, never while a finger or a spring is moving the page. */
let chores = [], choreTimer = 0, stirred = 0;
function tend() {
  clearTimeout(choreTimer);
  if (chores.length) choreTimer = setTimeout(async () => {
    if (state !== "open") return;
    if (!g.on && !raf && performance.now() - stirred > 180) await chores.shift()();
    tend();
  }, 130);
}

/* ---------- the pieces after the lead ---------- */
const DWELL = { cut: .3, bleed: .3, scene: .35, duo: .4, tee: 1.05, wipe: 1.15 };
const pic = q => { const i = new Image(); i.decoding = "async"; i.draggable = false; const m = q.file ? null : media(q.id); i.src = m ? m.src : q.file; i.alt = q.title || ""; i.dataset.full = m ? m.full : q.file; return i; };
const src = x => x.endsWith(".webp") ? { file: x } : { id: x };
function plate(q) {
  const s = el("section", "sec k-" + q.kind + (q.edge ? " edge" : "")), pin = el("div", "pin");
  s.setAttribute("aria-label", q.title || q.items.map(i => i.title).join(" and "));
  const fill = (host, o) => {
    if (o.room) host.append(paint(el("div", "room"), o.room));
    if ((o.room || [])[2]) host.classList.add("light");
    const pc = el("div", "pc"); host.append(pc); return pc;
  };
  if (q.kind === "duo") q.items.forEach(o => { const h = el("div", "half"), pc = fill(h, o), i = pic(o); if (o.fill) i.style.transform = `scale(${o.fill})`; pc.append(i); h.append(el("p", "cap", safe(o.title))); pin.append(h); });
  else {
    const pc = fill(pin, q);
    if (q.kind === "tee") { const rot = el("div", "rot"); q.srcs.forEach((x, n) => rot.append(pic({ ...src(x), title: n ? q.back : q.title }))); pc.append(rot); }
    else if (q.kind === "wipe") q.ids.forEach((id, n) => pc.append(pic({ id, title: n ? q.back : q.title })));
    else { const i = pic(q); if (q.at) i.style.objectPosition = q.at; if (q.fill) i.style.transform = `scale(${q.fill}) translateY(${q.up || 0}%)`; pc.append(i); }
    pin.append(el("p", "cap", `<span>${safe(q.title)}</span>${q.back ? `<span>${safe(q.back)}</span>` : ""}`));
  }
  const dim = el("div", "dim"); s.append(pin, dim);
  const first = q.items ? q.items[0] : q;
  return { el: s, pin, dim, q, kind: q.kind, dwell: DWELL[q.kind], pcs: [...s.querySelectorAll(".pc")], rot: $(".rot", s), top: s.querySelectorAll(".wipe,.k-wipe .pc img")[1], caps: [...s.querySelectorAll(".cap span")],
    tone: ((q.kind === "scene" ? null : first.room) || [])[2] ? "light" : "dark", bottom: ((q.items ? q.items[q.items.length - 1] : q).room || [])[2] ? "light" : "dark" };
}

function build(i, ready) {
  cur = i;
  const p = projects[i];
  stage = ready || new Stage(i); side = null; nextStage = null;
  X.set(0); N.set(0); Y.set(0); Y.on = false; coast = 0;
  story.textContent = ""; over.textContent = ""; secs = [];
  const hero = el("section", "sec hero"), pin = el("div", "pin"), dim = el("div", "dim");
  pin.append(stage.el); hero.append(pin, dim);
  secs.push({ el: hero, pin, dim, kind: "hero", dwell: stage.length, pcs: [], tone: p.room[2] ? "light" : "dark" });
  p.plates.forEach(q => secs.push(plate(q)));

  const n = (i + 1) % projects.length, end = el("section", "sec end"), ask = el("div", "ask"), next = el("div", "next");
  ask.innerHTML = `<p>Got something to make?</p><a href="start-a-project-d.html">${p.action}</a>`;
  nextStage = new Stage(n, true); stage.start();
  const now = stage, then = nextStage;
  chores = [() => then.start(), () => now.sharpen(), () => now.full(), () => then.sharpen()]; tend();
  next.append(nextStage.el, el("span", projects[n].room[2] ? "light" : "", "Next"));
  next.setAttribute("role", "button"); next.tabIndex = 0; next.setAttribute("aria-label", "Next project: " + projects[n].title);
  next.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); rise(); } });
  end.append(ask, next);
  secs.push({ el: end, kind: "end", dwell: 0, pcs: [], tone: "dark", next });
  secs.forEach((s, k) => { s.el.style.zIndex = k + 1; story.append(s.el); if (k < secs.length - 1) { s.gap = el("div", "gap"); story.append(s.gap); } });

  dock.textContent = "";
  dock.hidden = !p.plates.length;
  if (p.plates.length) secs.slice(0, -1).forEach((s, k) => {
    const q = k ? (s.q.items ? s.q.items[0] : s.q) : { id: p.art, room: p.room, title: p.title };
    const b = paint(el("button", s.kind === "scene" ? "fill" : ""), q.room || ["#222", "#222"]), t = new Image();
    const id = q.id || (q.ids && q.ids[1]) || (q.srcs && !q.srcs[1].endsWith(".webp") && q.srcs[1]);
    t.src = id ? media(id).small : q.file || q.srcs[1]; t.alt = ""; t.draggable = false;
    b.type = "button"; b.setAttribute("aria-label", q.title || "Piece " + (k + 1)); b.append(t);
    b.addEventListener("click", e => { if (e.detail === 0 || !phone) travel(k); });
    dock.append(b);
  });
  show.setAttribute("aria-label", p.title + ", " + p.client);
  measure(); scroller.scrollTop = 0; tones = ""; wake();
}

function measure() {
  phone = !wide.matches;
  H = show.clientHeight || innerHeight;
  W = sheet.clientWidth; Hs = sheet.clientHeight; topGap = phone ? 8 : 0;
  dPeek = phone && H > 540 ? Math.round(Hs * .33) : 0;
  sheet.style.setProperty("--hs", Hs + "px");
  if (!stage) return;
  let at = 0;
  secs.forEach(s => { s.at = at; s.gapH = Math.round(s.dwell * Hs); if (s.gap) s.gap.style.height = s.gapH + "px"; at += Hs + s.gapH; });
  stage.measure(); nextStage.measure(); if (side) side.measure();
}
const nextRest = () => Math.round(Hs * (phone ? .46 : .4));

/* ---------- one frame ---------- */
let raf = 0, last = 0;
function wake() { if (!raf && state !== "shut") { last = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = 0;
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  const gliding = Y.on;
  springs.forEach(s => s.step(dt));
  if (state === "closing" && phone && D.v >= H && !(F.on && F.v > .03)) finishClose(true);
  if (state === "shut") return;
  if (coast) {                         // the scroll that carries on when a pull runs past the top
    scroller.scrollTop += coast * dt; coast *= Math.exp(-dt / .34);
    if (Math.abs(coast) < 12 || scroller.scrollTop >= secs[secs.length - 1].at) coast = 0;
  }
  if (gliding) scroller.scrollTop = Y.v;   // includes the last step, so it lands exactly
  if (!phone && fine) { tiltX += (aimX - tiltX) * .09; tiltY += (aimY - tiltY) * .09; }
  draw();
  if (springs.some(s => s.on) || coast || Math.abs(aimX - tiltX) + Math.abs(aimY - tiltY) > .002) raf = requestAnimationFrame(frame);
}

const upOnly = CSS.supports("touch-action", "pan-down");
function draw() {
  const d = phone ? D.v : 0, top = scroller.scrollTop, open = phone ? clamp((H - d) / (H - dPeek)) : clamp(O.v);
  veil.style.opacity = open * (phone ? .62 : .8);
  if (phone) { sheet.style.transform = `translate3d(0,${d}px,0)`; sheet.style.opacity = 1; }
  else { sheet.style.transform = `translate3d(0,${(1 - O.v) * 34}px,0) scale(${lerp(.955, 1, O.v)})`; sheet.style.opacity = clamp(O.v * 1.6); }
  /* Until the drawer is fully up the browser may not scroll at all: every move belongs to the drawer.
     At the very top it may only scroll on, so a pull down always reaches the drawer ("pan-down" is a finger moving up). */
  const pan = d > .5 ? "none" : top <= 0 && upOnly ? "pan-down" : "pan-y"; if (draw.pan !== pan) scroller.style.touchAction = draw.pan = pan;
  const ps = calm ? 1 : 1 - (phone ? .075 : .03) * open;
  page.style.transform = open > .001 ? `scale(${ps})` : "";

  const text = clamp(T.v), flying = !fly.hidden, art = flying && !landing ? 0 : 1;
  const u = top / Hs;
  if (u < stage.length + 1.01) stage.layout({ d, u, x: X.v, text, art });
  if (side) side.layout({ d, x: X.v + Math.sign(side.dir) * W, alpha: clamp(Math.abs(X.v) / W) });
  stage.tilt.style.transform = !phone && fine && !calm && u < .05 ? `perspective(1400px) rotateX(${-tiltY * 5}deg) rotateY(${tiltX * 7}deg)` : "";

  let active = 0, tone = "dark";
  secs.forEach((s, i) => {
    const p = i ? clamp((top - s.at + Hs) / Hs) : 1, after = secs[i + 1], c = after ? clamp((top - after.at + Hs) / Hs) : 0;
    const vis = p > 0 && c < 1;
    if (s.vis !== vis) { s.vis = vis; s.el.style.visibility = vis ? "" : "hidden"; }
    if (p > .5) active = i;
    if (p > .97) tone = s.tone;
    if (!vis) return;
    if (s.pin) { s.pin.style.transform = c && !calm ? `scale(${1 - .07 * c})` : ""; s.dim.style.opacity = c * .55; }
    const e = calm ? 1 : 1 - Math.pow(1 - p, 2), q = clamp((top - s.at) / (s.gapH || 1));
    s.pcs.forEach((pc, n) => {
      if (s.kind === "scene") pc.style.transform = `scale(${lerp(1.2, 1, calm ? 1 : (p + q) / 2)})`;
      else pc.style.transform = `translate3d(0,${(1 - e) * (16 + n * 8)}%,0) scale(${lerp(.86, 1, e)})${s.kind === "cut" && !phone ? ` perspective(1400px) rotateX(${-tiltY * 4}deg) rotateY(${tiltX * 6}deg)` : ""}`;
    });
    if (s.rot) { const r = smooth((q - .16) / .62); s.rot.style.transform = `rotateY(${r * 180}deg) scale(${1 - Math.sin(r * Math.PI) * .08})`; swap(s, r); }
    if (s.kind === "wipe") { const r = smooth((q - .12) / .7); s.top.style.clipPath = `inset(0 0 ${(1 - r) * 100}% 0)`; swap(s, r); }
  });
  function swap(s, r) { if (s.caps[1]) { s.caps[0].style.opacity = 1 - clamp((r - .35) / .15); s.caps[1].style.opacity = clamp((r - .5) / .15); } }

  const end = secs[secs.length - 1];
  if (end.vis || N.on) {
    const nd = nextRest() * (1 - N.v), D0 = nextRest();
    end.next.style.transform = `translate3d(0,${nd}px,0)`; end.next.style.borderRadius = "";
    nextStage.layout({ d: nd, D0 });
    end.next.lastChild.style.opacity = 1 - clamp(N.v * 3);
    if (N.v > .9) tone = nextStage.p.room[2] ? "light" : "dark";
  }
  if (tone !== tones) { sheet.dataset.tone = tone; tones = tone; }
  dock.dataset.off = (phone && d > dPeek * .5) || active === secs.length - 1 || !!side || state === "closing" || text < .5;
  if (dock.at !== active && dock.children[active]) { dock.at = active; [...dock.children].forEach((b, i) => i === active ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")); }

  if (flying && home) {                // the artwork leaves its tile and lands in the drawer
    const r = stage.rect, box = phone ? { x: 0, y: topGap + d, s: 1 } : { x: (show.clientWidth - W) / 2, y: (H - Hs) / 2, s: 1 }, q = F.v;
    const k = Math.exp(lerp(Math.log(home.k), Math.log(r.k * box.s), q));
    fly.style.transform = `translate3d(${lerp(home.x, box.x + r.x, q)}px,${lerp(home.y, box.y + r.y, q)}px,0) scale(${k / home.k0})`;
  }
}

/* ---------- open and close ---------- */
try { history.scrollRestoration = "manual"; } catch {}
const cardOf = i => grid.children[i];
/* Where the artwork sits on the page, read as if the page were not pushed back. */
function tileRect(i) {
  const img = $("img", cardOf(i)), m = media(projects[i].art), keep = page.style.transform;
  page.style.transform = ""; img.style.transition = "none"; img.style.transform = "none";
  const r = img.getBoundingClientRect();
  page.style.transform = keep; img.style.transform = ""; img.style.transition = "";
  const k = Math.min(r.width / m.w, r.height / m.h);
  return { k, x: r.left + (r.width - m.w * k) / 2, y: r.top + (r.height - m.h * k) / 2, seen: r.bottom > 0 && r.top < innerHeight };
}
function startFly(i) {
  landing = false;
  const m = media(projects[i].art);
  home = tileRect(i); home.k0 = state === "closing" ? stage.rect.k : stage.fit(dPeek, dPeek).k;
  fly.decoding = "sync"; fly.src = m.small; fly.style.width = m.w * home.k0 + "px"; fly.style.height = m.h * home.k0 + "px";
  fly.hidden = calm || !home.seen; $("img", cardOf(i)).style.opacity = fly.hidden ? "" : 0;
}
/* The real artwork appears underneath first, then the flying copy goes, so there is never a gap. */
let landing = false;
function landFly() {
  const st = stage;
  st.ready.then(() => {
    if (state !== "open" || st !== stage) return;
    landing = true; wake();
    setTimeout(() => { if (state === "open" && landing) { landing = false; fly.hidden = true; wake(); } }, calm ? 0 : 140);
  });
}

function open(i, { from = true, full = false } = {}) {
  if (state === "closing") finishClose(true);
  if (state !== "shut") return;
  const bar = innerWidth - root.clientWidth;
  root.classList.add("locked"); page.style.paddingRight = bar + "px";
  pageTop = scrollY;
  page.style.transformOrigin = `50% ${pageTop + innerHeight / 2}px`;
  if (!wide.matches) page.style.clipPath = `inset(${pageTop}px 0 ${Math.max(0, page.offsetHeight - pageTop - innerHeight)}px round 18px)`;
  state = "open"; show.showModal(); build(i);
  D.set(phone ? H : 0); O.set(0); T.set(0); F.set(0);
  if (from) startFly(i); else fly.hidden = true;
  draw();
  D.go(full ? 0 : dPeek, 0); O.go(1, 0); setTimeout(() => T.go(1, 0), calm ? 0 : 130);
  F.go(1, 0, landFly);
  scroller.tabIndex = -1; scroller.focus({ preventScroll: true });
  try { history.pushState({ show: 1 }, "", "#" + projects[i].slug); pushed = true; } catch { pushed = false; }
}
function close(v = 0) {
  if (state !== "open") return;
  if (!zoom.hidden) { zoom.hidden = true; }
  state = "closing";
  const card = cardOf(cur), r = card.getBoundingClientRect();
  if (r.bottom < 40 || r.top > innerHeight - 40) {       // stepped to another project: bring its tile into view behind the veil
    const y = scrollY + r.top - innerHeight * .22;
    root.classList.remove("locked"); scrollTo({ top: y, behavior: "instant" }); root.classList.add("locked");
    pageTop = scrollY; page.style.transformOrigin = `50% ${pageTop + innerHeight / 2}px`;
    if (page.style.clipPath) page.style.clipPath = `inset(${pageTop}px 0 ${Math.max(0, page.offsetHeight - pageTop - innerHeight)}px round 18px)`;
  }
  if (scroller.scrollTop < Hs * .12 && !side) { startFly(cur); F.v = 1; F.go(0, 0); }
  T.go(0, 0);
  if (phone) D.go(H + 30, Math.max(v, 0), () => finishClose()); else O.go(0, 0, () => finishClose());
  if (pushed) { pushed = false; leaving++; history.back(); }
  else try { history.replaceState(null, "", location.pathname + location.search); } catch {}
}
function finishClose(now) {
  if (state !== "closing") return;
  if (!now && F.on && F.v > .03) { D.done = O.done = null; F.done = () => finishClose(); return; }
  state = "shut"; fly.hidden = true; [...grid.children].forEach(c => $("img", c).style.opacity = "");
  show.close(); root.classList.remove("locked"); page.style.cssText = "";
  cardOf(cur).focus({ preventScroll: true }); story.textContent = ""; over.textContent = ""; stage = side = nextStage = null; secs = []; springs.forEach(s => { s.on = false; s.done = null; });
}
addEventListener("popstate", () => { if (leaving) { leaving--; return; } if (state === "open") { pushed = false; close(); } });

/* ---------- step to another project ---------- */
function neighbour(dir) {
  if (side && side.dir === dir) return;
  over.textContent = "";
  side = new Stage((cur + dir + projects.length) % projects.length); side.dir = dir; over.append(side.el); side.measure();
}
function adopt(st) {                    // the arriving stage becomes the project, without a redraw
  const i = st.i; tileBack(); build(i, st); $("img", cardOf(i)).style.opacity = "";
  try { history.replaceState(history.state, "", "#" + projects[i].slug); } catch {}
  draw();
}
const tileBack = () => { fly.hidden = true; F.set(1); [...grid.children].forEach(c => $("img", c).style.opacity = ""); };
function step(dir, v = 0) { neighbour(dir); const st = side; X.go(-dir * W, v, () => adopt(st)); }
function rise(v = 0) { const st = nextStage; N.go(1, v, () => adopt(st)); }
function travel(k) {                    // to a piece
  const to = clamp(secs[clamp(k, 0, secs.length - 1)].at, 0, secs[secs.length - 1].at);
  coast = 0; Y.v = scroller.scrollTop; Y.go(to, 0);
}
const activeSec = () => { let a = 0; secs.forEach((s, i) => { if (scroller.scrollTop >= s.at - 2) a = i; }); return a; };

/* ---------- the finger ---------- */
const g = { on: false, mode: "", moved: false };
let quiet = 0;                          // swallow the click that ends a drag
/* Times come from the touch itself, so a busy phone still reads a flick as a flick. */
function grab(x, y, mouse, at) {
  if (state !== "open" || side && X.on) return false;
  g.on = true; g.mode = ""; g.moved = false; g.mouse = mouse; g.x = x; g.y = y; g.trail = [[at, x, y]];
  g.d = D.v; g.top = scroller.scrollTop; g.caught = D.on || !!coast; g.n = N.v;
  if (D.on) { D.set(D.v); } coast = 0; Y.on = false;
  return true;
}
function drag(x, y, now) {                   // returns true when the drawer owns this move
  if (!g.on) return false;
  const dx = x - g.x, dy = y - g.y;
  g.trail.push([now, x, y]); while (g.trail.length > 2 && now - g.trail[0][0] > 90) g.trail.shift();
  if (!g.mode) {
    if (Math.abs(dx) + Math.abs(dy) < 5) return D.v > 0;
    const top = scroller.scrollTop, atEnd = top >= secs[secs.length - 1].at - 2;
    if (Math.abs(dx) > Math.abs(dy) * 1.15) g.mode = top < 6 ? "side" : "none";
    else if (D.v > .5 || (top <= 0 && dy > 0)) g.mode = "sheet";
    else if (atEnd && dy < 0) g.mode = "next";
    else g.mode = g.mouse ? "sheet" : "native";
    g.moved = true; g.x = x; g.y = y;    // count from here, so nothing jumps
    if (g.mode === "sheet" && !fly.hidden) { F.set(1); landFly(); }
    return g.mode !== "native" && g.mode !== "none";
  }
  if (g.mode === "sheet") {
    const want = g.d + (y - g.y) - g.top;  // one line of travel: scroll above, drawer below
    if (want < 0) { D.set(0); scroller.scrollTop = -want; } else { D.set(want); if (scroller.scrollTop) scroller.scrollTop = 0; }
  } else if (g.mode === "side") {
    const v = x - g.x; if (v) neighbour(v < 0 ? 1 : -1); X.set(clamp(v, -W, W));
  } else if (g.mode === "next") N.set(clamp(-(y - g.y) / nextRest(), -.06, 1));
  else return false;
  wake(); return true;
}
function drop(e) {
  if (!g.on) return; g.on = false;
  if (g.moved && g.mode !== "native") quiet = performance.now();
  const [t0, x0, y0] = g.trail[0], [t1, x1, y1] = g.trail[g.trail.length - 1], dt = Math.max(8, t1 - t0) / 1000;
  const idle = e.timeStamp - t1 > 70, vx = idle ? 0 : (x1 - x0) / dt, vy = idle ? 0 : (y1 - y0) / dt;
  if (g.mode === "sheet") {
    if (D.v <= 0) { D.set(0); if (scroller.scrollTop > 0) { coast = clamp(-vy, -4200, 4200); wake(); } }
    else settle(vy);
  } else if (g.mode === "side" && side) {
    const go = Math.abs(X.v + vx * .18) > W * .38 && Math.sign(X.v) === -side.dir;
    if (go) step(side.dir, vx); else X.go(0, vx, () => { over.textContent = ""; side = null; wake(); });
  } else if (g.mode === "next") { const v = -vy / nextRest(); if (N.v + v * .16 > .34) rise(v); else N.go(0, v); }
  else if (!g.mode && g.caught) settle(0);
}
/* Land where the throw is heading, not where the finger let go. */
function settle(v) {
  if (D.v <= 0 && !D.on) return;
  const aim = D.v + v * .17;
  let to = [0, dPeek, H].reduce((a, b) => Math.abs(b - aim) < Math.abs(a - aim) ? b : a);
  if (v > 520 && D.v > dPeek + 6) to = H;
  if (v < -420 && D.v < dPeek + 6) to = 0;
  if (to > 0) scroller.scrollTop = 0;
  if (to === H) close(v); else D.go(to, v);
}
const ours = t => !t.closest(".dock,.zoom,.close,.steps");
sheet.addEventListener("touchstart", e => { if (e.touches.length === 1 && phone && ours(e.target)) grab(e.touches[0].clientX, e.touches[0].clientY, false, e.timeStamp); else g.on = false; }, { passive: true });
sheet.addEventListener("touchmove", e => { if (e.touches.length === 1 && drag(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp) && e.cancelable) e.preventDefault(); }, { passive: false });
sheet.addEventListener("touchend", drop); sheet.addEventListener("touchcancel", drop);
sheet.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && e.button === 0 && phone && ours(e.target)) grab(e.clientX, e.clientY, true, e.timeStamp); });
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  if (g.on && g.mouse) drag(e.clientX, e.clientY, e.timeStamp);
  if (!phone && state === "open") { aimX = e.clientX / innerWidth * 2 - 1; aimY = e.clientY / innerHeight * 2 - 1; wake(); }
});
addEventListener("pointerup", e => { if (e.pointerType === "mouse" && g.mouse) drop(e); });
scroller.addEventListener("wheel", e => {
  Y.on = false; coast = 0;
  if (phone && D.v > .5) { e.preventDefault(); if (e.deltaY > 0 && D.to !== 0) D.go(0); }
  else if (e.deltaY > 0 && scroller.scrollTop >= secs[secs.length - 1].at - 1) { N.push = (N.push || 0) + e.deltaY; if (N.push > 260 && !N.on) { N.push = 0; rise(); } }
  else N.push = 0;
}, { passive: false });
scroller.addEventListener("scroll", () => { stirred = performance.now(); wake(); }, { passive: true });

/* dock: slide along it to flip through the pieces */
let scrub = -1;
function pick(x) {
  const kids = [...dock.children]; let best = 0, gap = 1e9;
  kids.forEach((b, i) => { const r = b.getBoundingClientRect(), v = Math.abs(x - r.left - r.width / 2); if (v < gap) { gap = v; best = i; } });
  if (best === scrub) return; scrub = best; coast = 0; Y.on = false;
  scroller.scrollTop = secs[best].at + (secs[best].kind === "hero" ? 0 : 1); if (navigator.vibrate && phone) navigator.vibrate(6); wake();
}
dock.addEventListener("pointerdown", e => { if (!phone) return; scrub = -1; dock.setPointerCapture(e.pointerId); pick(e.clientX); });
dock.addEventListener("pointermove", e => { if (phone && dock.hasPointerCapture(e.pointerId)) pick(e.clientX); });

/* ---------- taps ---------- */
let veilAt = null;                      // read from the pointer: Chrome drops the click of a tap that follows a quick swipe
veil.addEventListener("pointerdown", e => { veilAt = [e.clientX, e.clientY]; });
veil.addEventListener("pointerup", e => { if (veilAt && Math.hypot(e.clientX - veilAt[0], e.clientY - veilAt[1]) < 12) close(); veilAt = null; });
show.addEventListener("cancel", e => { e.preventDefault(); zoom.hidden ? close() : closeZoom(); });
$(".bar .close").addEventListener("click", () => close());
document.querySelectorAll("[data-step]").forEach(b => b.addEventListener("click", () => { if (!side) step(+b.dataset.step); }));
sheet.addEventListener("click", e => { if (performance.now() - quiet < 80) { e.preventDefault(); e.stopPropagation(); } }, true);
sheet.addEventListener("click", e => {
  if (!ours(e.target) || e.target.closest("a")) return;
  if (phone && D.v > 4) return D.go(0);
  if (e.target.closest(".next")) return rise();
  const pc = e.target.closest(".pc img");
  if (pc) {
    let i = pc; if (pc.parentNode.classList.contains("rot")) { const s = secs.find(s => s.el.contains(pc)); i = pc.parentNode.children[+(clamp((scroller.scrollTop - s.at) / s.gapH) > .47)]; }
    if (i.parentNode.closest(".k-wipe") && i.nextSibling) i = i.nextSibling;
    const r = i.getBoundingClientRect(), k = Math.min(r.width / i.naturalWidth, r.height / i.naturalHeight), s = i.closest(".half,.pin");
    openZoom(i.src, i.dataset.full, { k: k * i.naturalWidth, x: r.left + (r.width - i.naturalWidth * k) / 2, y: r.top + (r.height - i.naturalHeight * k) / 2 }, i.naturalHeight / i.naturalWidth, $(".room", s));
  } else if (e.target.closest(".art")) {
    const b = sheet.getBoundingClientRect(), r = stage.rect;
    openZoom(stage.m.src, stage.m.full, { k: r.k * stage.m.w, x: b.left + r.x, y: b.top + r.y }, stage.m.h / stage.m.w, stage.room);
  }
});
addEventListener("keydown", e => {
  if (state !== "open" || !zoom.hidden || e.target.closest(".next") && e.key === "Enter") return;
  const k = e.key, a = activeSec();
  if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); if (!side) { if (phone) D.go(0); step(k === "ArrowRight" ? 1 : -1); } }
  else if (k === "ArrowDown" || k === "PageDown" || k === " " && e.target === scroller) { e.preventDefault(); if (D.v > 1) D.go(0); else travel(a + 1); }
  else if (k === "ArrowUp" || k === "PageUp") { e.preventDefault(); travel(scroller.scrollTop > secs[a].at + 20 ? a : a - 1); }
});

/* ---------- full-screen detail: pinch, double-tap, drag, wheel ---------- */
const z = { k: 1, x: 0, y: 0, fit: null, pts: new Map(), from: null, tap: 0 };
const zPut = (ms = 0) => { zoomImg.style.transition = ms && !calm ? `transform ${ms}ms cubic-bezier(.2,.8,.2,1)` : "none"; zoomImg.style.transform = `translate3d(${z.x}px,${z.y}px,0) scale(${z.k / z.base})`; };
function openZoom(small, full, from, ratio, room) {
  zoom.hidden = false; zoom.style.cssText = `--wall:${room ? room.style.getPropertyValue("--wall") : "#0d0d0d"}`; zoom.style.opacity = 1;
  zoomImg.src = small; z.base = Math.min(show.clientWidth, H / ratio) * 1.5; zoomImg.style.width = z.base + "px"; zoomImg.style.height = z.base * ratio + "px"; z.ratio = ratio; z.from = from; z.pts.clear();
  Object.assign(z, { k: from.k, x: from.x, y: from.y }); zPut(); zoomImg.getBoundingClientRect();
  const vw = show.clientWidth, w = Math.min(vw * (phone ? 1 : .94), H * .94 / ratio);
  z.fit = { k: w, x: (vw - w) / 2, y: (H - w * ratio) / 2 }; Object.assign(z, z.fit); zPut(420);
  const big = new Image(); big.src = full; big.decode().then(() => { if (!zoom.hidden && zoomImg.src.endsWith(small.split("/").pop())) zoomImg.src = full; }, () => {});
  $(".zoom .close").focus({ preventScroll: true });
}
function closeZoom() {
  if (zoom.hidden || z.leaving) return; z.leaving = true;
  Object.assign(z, { k: z.from.k, x: z.from.x, y: z.from.y }); zPut(300); zoom.style.transition = "opacity .16s .16s"; zoom.style.opacity = 0;
  setTimeout(() => { zoom.hidden = true; zoom.style.transition = ""; z.leaving = false; scroller.focus({ preventScroll: true }); }, calm ? 0 : 320);
}
function zAt(px, py, k) { k = clamp(k, z.fit.k * .6, z.fit.k * 7); z.x = px - (px - z.x) * k / z.k; z.y = py - (py - z.y) * k / z.k; z.k = k; }
function zBound(ms) {
  if (z.k <= z.fit.k * 1.02) Object.assign(z, z.fit);
  else {
    const vw = show.clientWidth, h = z.k * z.ratio;
    z.x = z.k < vw ? (vw - z.k) / 2 : clamp(z.x, vw - z.k, 0); z.y = h < H ? (H - h) / 2 : clamp(z.y, H - h, 0);
  }
  zPut(ms);
}
zoom.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; zoom.setPointerCapture(e.pointerId); z.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); z.sx = e.clientX; z.sy = e.clientY; z.multi = z.pts.size > 1; });
zoom.addEventListener("pointermove", e => {
  const p = z.pts.get(e.pointerId); if (!p) return;
  const all = [...z.pts.values()];
  if (all.length === 2) {
    const o = all.find(q => q !== p), was = Math.hypot(p.x - o.x, p.y - o.y), is = Math.hypot(e.clientX - o.x, e.clientY - o.y);
    z.x += (e.clientX - p.x) / 2; z.y += (e.clientY - p.y) / 2; zAt((e.clientX + o.x) / 2, (e.clientY + o.y) / 2, z.k * is / (was || 1));
  } else { z.y += e.clientY - p.y; if (z.k > z.fit.k * 1.02) z.x += e.clientX - p.x; }
  p.x = e.clientX; p.y = e.clientY; zPut();
});
function zUp(e) {
  if (!z.pts.delete(e.pointerId) || z.pts.size) return;
  const dy = e.clientY - z.sy, still = Math.hypot(e.clientX - z.sx, dy) < 8;
  if (!z.multi && still) {
    if (performance.now() - z.tap < 320 || e.pointerType === "mouse") { z.tap = 0; if (z.k > z.fit.k * 1.3) Object.assign(z, z.fit); else zAt(e.clientX, e.clientY, z.fit.k * 2.6); return zBound(340); }
    z.tap = performance.now();
  }
  if (!z.multi && z.k <= z.fit.k * 1.02 && Math.abs(dy) > 90) return closeZoom();
  zBound(260);
}
zoom.addEventListener("pointerup", zUp); zoom.addEventListener("pointercancel", zUp);
zoom.addEventListener("wheel", e => { e.preventDefault(); zAt(e.clientX, e.clientY, z.k * Math.exp(-e.deltaY * .0016)); zPut(); clearTimeout(z.w); z.w = setTimeout(() => zBound(220), 160); }, { passive: false });
$(".zoom .close").addEventListener("click", closeZoom);

/* ---------- the grid ---------- */
projects.forEach((p, i) => {
  const b = el("button", "card"), t = paint(el("span", "tile" + (p.bleed ? " bleed" : "")), p.room), img = new Image();
  b.type = "button"; b.setAttribute("aria-haspopup", "dialog"); img.src = media(p.art).small; img.alt = ""; img.draggable = false;
  t.append(img); b.append(t, el("b", "", safe(p.title)), el("small", "", safe(p.client === p.title ? p.role : p.client + " · " + p.role)));
  b.addEventListener("click", e => open(i, { full: e.detail === 0 }));
  grid.append(b);
});
$("#count").textContent = projects.length;
let rt = 0;
addEventListener("resize", () => {
  clearTimeout(rt); if (state === "shut") return;
  const was = phone, a = activeSec(), into = (scroller.scrollTop - (secs[a] ? secs[a].at : 0)) / (Hs || 1);
  measure(); if (was !== phone) { fly.hidden = true; D.set(0); O.set(1); T.set(1); }
  else if (phone && D.to > 0 && D.to < H - 60) D.set(dPeek);
  if (secs[a]) scroller.scrollTop = secs[a].at + into * Hs;
  wake();
});

/* ---------- review tool: the phone version on a computer ---------- */
if (self !== top) root.classList.add("framed");
const device = $("#device"), fitDevice = () => device.style.setProperty("--fit", Math.min(1, (innerHeight - 100) / 868));
document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
  const on = b.dataset.view === "phone"; device.hidden = !on; fitDevice();
  if (on && !$("iframe", device)) { const f = el("iframe"); f.title = "Phone preview"; f.src = "work-e.html"; $(".device__body").append(f); }
  document.querySelectorAll("[data-view]").forEach(o => o.setAttribute("aria-pressed", o === b));
}));
addEventListener("resize", fitDevice);

const wanted = projects.findIndex(p => "#" + p.slug === location.hash);
if (wanted >= 0) { try { history.replaceState(null, "", location.pathname + location.search); } catch {} requestAnimationFrame(() => { cardOf(wanted).scrollIntoView({ block: "center" }); open(wanted); }); }

window.__show = { open, close, step, rise, travel, D, X, N, scroller, get secs() { return secs; }, get state() { return state; }, get cur() { return cur; }, get dPeek() { return dPeek; }, get Hs() { return Hs; } };
})();
