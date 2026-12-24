/* Work G, "Flat File": the project popup is a print drawer.
   Pull the drawer open, lift the prints off by hand, find the project card at the bottom.
   One rule for the finger: up and down moves the drawer, sideways moves the paper. Nothing scrolls,
   so nothing can run on into another project, and nothing zooms unless it is asked to.
   Everything that moves is a spring or the finger itself. Tests: window.__file */
(() => {
"use strict";
const { projects, media: files } = window.WORK, own = window.CURATED, stock = window.STOCK;
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const wide = matchMedia("(min-width:860px),(min-width:560px) and (max-height:520px)");   // same query as the popup styles
const root = document.documentElement, page = $("#page"), header = $(".wc-site-header", page);
const show = $("#file"), q$ = s => $(s, show), veil = q$(".veil"), drawer = q$(".drawer"), front = q$(".front"), well = q$(".well"), pile = q$(".pile"), base = q$(".base"), note = q$(".note"), ask = q$(".ask"), tray = q$(".tray"), cap = q$(".cap"), count = q$(".count");
const zoom = q$(".zoom"), zoomImg = $("img", zoom), tag = $(".tag", zoom), lenses = $(".lenses", zoom);
const el = (t, cls, html) => { const n = document.createElement(t); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
const safe = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const PAPER = { w: "#fcfbf8", k: "#18191b", g: "#8d918e" };

/* ---------- content ---------- */
const media = id => {
  if (id === "mnt-linework") { const m = files[id], src = "assets/flatfile/mnt-linework.webp"; return { w: m[1], h: m[2], src, small: src, full: src, box: files["mnt-character"][5] || [0, 0, 1, 1] }; }
  const t = own.tees[id];
  if (t) { const src = `assets/showcase/tees/${id}.webp`; return { w: t[0], h: t[1], src, small: src, full: src, box: [0, 0, 1, 1] }; }
  const m = files[id], src = (m[0][0] === "/" ? "../.." : "../../content/proof-media/") + m[0], at = s => src.replace(/(\.\w+)$/, s + "$1");
  return { w: m[1], h: m[2], src, small: m[3] ? at("-small") : src, full: m[4] ? at("-full") : src, box: m[5] || [0, 0, 1, 1] };
};
/* One sheet per artwork. Shirts get a front and a back, so the sheet can be turned over.
   Linework goes on clear film, laid over the finished color. */
function sheetsOf(p) {
  const name = (p.lead.title || "").toLowerCase(), list = [{ ...p.lead, title: !name || name === p.title.toLowerCase() ? p.role : p.lead.title, text: p.summary, spots: p.dive, first: true }];
  p.plates.flatMap(q => q.items || [q]).forEach(q => {
    if (q.kind === "wipe") list.push({ id: q.ids[0], kind: "cut", title: q.title, film: true, flush: true, text: "On clear film. Lift it off to see the color underneath." }, { id: q.ids[1], kind: "cut", title: q.back, flush: true });
    else list.push(q);
  });
  return list.map(q => {
    const ids = q.ids || [q.id], kind = q.kind === "tee" ? "cut" : q.kind;
    const paper = q.film ? "rgba(243,246,246,.8)" : q.ids ? "#d9dbd8" : kind === "bleed" ? q.room[0] : kind === "cut" ? PAPER[stock[q.id] || "w"] : PAPER.w;
    return { ...q, ids, kind, paper, spots: q.spots || [] };
  });
}
/* The drawer front: the project's own color, clean enough to read as paint. Black and white artwork borrows one from
   the next piece that has any, and a project with no color at all gets WestCose petrol. */
function enamel(rooms) {
  for (const [c] of rooms) {
    if (!c) continue; const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; if (d < .09) continue;
    const l = (hi + lo) / 2, sat = d / (1 - Math.abs(2 * l - 1)), hue = Math.round(60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4)), warm = hue > 18 && hue < 60;
    const S = Math.round(clamp(sat * 1.15, .42, .8) * 100), Lt = Math.round(clamp(l, warm ? .4 : .3, l > .6 ? .62 : .44) * 100); return [`hsl(${hue} ${S}% ${Lt}%)`, `hsl(${hue} ${Math.min(90, S + 6)}% ${Math.min(78, Lt + 13)}%)`, Lt > 54];
  }
  return ["#14484c", "#2b7a7c", false];
}
projects.forEach(p => {
  const c = own.projects[p.slug] || {}, flat = p.plates.flatMap(q => q.items || [q]), notes = Object.fromEntries(flat.map(q => [q.id, q.text]));
  if (own.plain.includes(p.slug)) p.dive = [];
  if (own.skip[p.slug]) p.dive = p.dive.filter((_, n) => !own.skip[p.slug].includes(n));
  if (c.only) p.plates = c.only.map(id => flat.find(q => q.id === id)).filter(Boolean);
  if (c.plates) p.plates = c.plates.map(q => ({ text: q.id && notes[q.id], ...q }));
  if (c.dive) p.dive = c.dive;
  if (c.summary) p.summary = c.summary;
  p.enamel = enamel([c.room || (p.lead.kind === "cut" ? p.lead.room : []), [window.ACCENT[p.lead.id]], p.lead.room, ...p.plates.flatMap(q => q.items || [q]).map(q => q.room || [])]);
});
const cardOf = i => $(`.brand-card[data-brand="${projects[i].slug}"]`, page);
const dark = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 128; };

/* paper grain, shared by every sheet and by the drawer lining */
const grain = el("canvas"); grain.width = grain.height = 160;
{ const x = grain.getContext("2d"), d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 11; } x.putImageData(d, 0, 0); show.style.setProperty("--grain", `url(${grain.toDataURL()})`); }

/* ---------- springs ---------- */
class Spring {
  constructor(v, k = 300, c = 32) { this.v = this.to = v; this.s = 0; this.k = k; this.c = c; this.on = false; this.wait = 0; this.done = null; }
  set(v) { this.v = this.to = v; this.s = 0; this.on = false; }
  go(to, s = this.s, wait = 0, done = null) { this.to = to; this.s = s; this.wait = wait; this.done = done; this.on = true; if (calm) { this.v = to; this.s = 0; this.wait = 0; } wake(); }
  step(dt) {
    if (!this.on) return;
    if (this.wait > 0) { this.wait -= dt; return; }
    for (let n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; n--;) { this.s += (-this.k * (this.v - this.to) - this.c * this.s) * h; this.v += this.s * h; }
    const unit = Math.abs(this.to) > 4 || Math.abs(this.v) > 4 ? .3 : .002;
    if (Math.abs(this.v - this.to) < unit && Math.abs(this.s) < unit * 14) { this.v = this.to; this.s = 0; this.on = false; const f = this.done; this.done = null; f && f(); }
  }
}
const D = new Spring(0, 230, 28.5);    // drawer: 0 open, `away` shut
const L = new Spring(0, 150, 13);      // loose paper sliding a little when the drawer starts and stops

let phone = true, W = 0, H = 0, Hs = 0, away = 0, dir = 1, area = { x: 0, y: 0, w: 0, h: 0 };
let state = "shut", mode = "pile", cur = 0, at = 0, N = 0, sheets = [], origin = null, pageTop = 0, pushed = false, leaving = 0, hinted = false;
let sw = 0, sh = 0, cx = 0, cy = 0, doneX = 0, R = 2, lastD = 0, lastDs = 0;

/* ---------- a sheet of paper ---------- */
async function load(src) {             // over http, decode off the main thread so a big image never holds up a drag
  if (location.protocol !== "file:" && self.createImageBitmap) return createImageBitmap(await (await fetch(src)).blob());
  const i = new Image(); i.src = src; await i.decode(); if (!self.createImageBitmap) return i;
  const b = await createImageBitmap(i); i.src = ""; return b;      // a bitmap can be handed back at once, a decoded image waits for the browser
}
const MX = .1, MY = .1;                // room around the sheet in its canvas, for the bend
const roll = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };   // steady "randomness": a pile looks the same each time
class Sheet {
  constructor(q, i) {
    this.q = q; this.i = i; this.media = q.ids.map(media); this.side = 0; this.flats = []; this.sharp = -1; this.res = 0;
    this.x = new Spring(0, 165, 23); this.y = new Spring(0, 165, 23); this.r = new Spring(0, 130, 17); this.s = new Spring(1, 210, 26);
    this.l = new Spring(0, 200, 25); this.b = new Spring(0, 150, 12); this.f = new Spring(0, 90, 16.5);
    this.all = [this.x, this.y, this.r, this.s, this.l, this.b, this.f];
    this.el = el("div", "sh" + (q.film ? " film" : "") + (q.film || !dark(q.paper) ? "" : " dk"), `<i class="far"></i><i class="near"></i>`);
    this.face = el("canvas"); this.face.setAttribute("role", "img"); this.face.setAttribute("aria-label", q.title || ""); this.el.append(this.face); this.el.sheet = this;
  }
  /* Where the artwork sits on the paper, in css px. Cut-outs are placed by the drawing, not by the file around it. */
  place(m) {
    const { kind } = this.q, [a, b, c, e] = kind === "scene" || kind === "print" ? [0, 0, 1, 1] : m.box;
    const gap = Math.min(sw, sh) * (kind === "cut" ? .075 : kind === "bleed" ? .06 : .05), fw = sw - gap * 2, fh = sh - gap * 2;
    let k = Math.min(fw / ((c - a) * m.w), fh / ((e - b) * m.h)), frame = null;
    if (kind === "scene") {            // a photo may lose a little at its long sides to fill the paper better
      const cover = Math.max(fw / m.w, fh / m.h), [px, py] = (this.q.at || "50% 50%").split(" ").map(v => parseFloat(v) / 100); k = Math.min(cover, k * (this.q.at ? 1.38 : 1));
      const w = Math.min(fw, m.w * k), h = Math.min(fh, m.h * k), x = (sw - w) / 2, y = (sh - h) / 2; frame = [x, y, w, h];
      return { k, x: x + (w - m.w * k) * px, y: y + (h - m.h * k) * py, frame };
    }
    if (this.q.flush) { k = Math.min((sw - gap) / ((c - a) * m.w), fh / ((e - b) * m.h)); return { k, x: -a * m.w * k, y: sh / 2 - (b + e) / 2 * m.h * k, frame }; }      // supplied art that is cut at its left side runs off the paper there
    return { k, x: sw / 2 - (a + c) / 2 * m.w * k, y: sh / 2 - (b + e) / 2 * m.h * k, frame };
  }
  async want(level) {                  // 0: small file · 1: sharp
    if (level <= this.sharp || this.gone) return; this.sharp = level;
    for (const [n, m] of this.media.entries()) {
      if (level && m.small === m.src && this.flats[n]) continue;
      let img; try { img = await load(level ? m.src : m.small); } catch { continue; }
      if (this.gone || this.sharp < level || this.sharp > level && this.flats[n]) { if (img.close) img.close(); return; }
      const old = this.flats[n]; this.flats[n] = this.print(m, img); if (old) old.width = 0; if (img.close) img.close(); else img.src = "";
      this.fit(mode === "spread" && !near(this.i) ? small() : 1); this.dirty = true; wake();
    }
  }
  print(m, img) {                      // paper, ink and light, flat
    const c = el("canvas"), w = c.width = Math.round(sw * R), h = c.height = Math.round(sh * R), x = c.getContext("2d"), p = this.place(m), { kind, paper, film } = this.q;
    x.imageSmoothingQuality = "high"; x.fillStyle = paper; x.fillRect(0, 0, w, h);
    const iw = m.w * p.k * R, ih = m.h * p.k * R; let from = img;
    if (kind === "bleed") {            // art on its own flat color: feather the file's edge into the paper
      from = el("canvas"); from.width = Math.ceil(iw); from.height = Math.ceil(ih); const y = from.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(img, 0, 0, iw, ih); y.globalCompositeOperation = "destination-in";
      [[iw, 0], [0, ih]].forEach(([gx, gy]) => { const g = y.createLinearGradient(0, 0, gx, gy); [[0, 0], [.03, 1], [.97, 1], [1, 0]].forEach(([t, a]) => g.addColorStop(t, `rgba(0,0,0,${a})`)); y.fillStyle = g; y.fillRect(0, 0, iw, ih); });
    }
    x.save(); if (p.frame) { x.beginPath(); x.rect(...p.frame.map(v => v * R)); x.clip(); }
    x.drawImage(from, p.x * R, p.y * R, iw, ih); x.restore(); if (from !== img) from.width = 0;
    if (!film) { x.fillStyle = x.createPattern(grain, "repeat"); x.fillRect(0, 0, w, h); }
    const g = x.createLinearGradient(0, 0, w * .8, h), black = dark(film ? "#ffffff" : paper);
    g.addColorStop(0, `rgba(255,255,255,${film ? .3 : black ? .07 : .1})`); g.addColorStop(.5, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(20,24,28,${film ? .05 : .085})`); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.lineWidth = R; x.strokeStyle = film ? "rgba(255,255,255,.75)" : black ? "rgba(255,255,255,.17)" : "rgba(255,255,255,.9)"; x.strokeRect(R / 2, R / 2, w - R, h - R);
    return c;
  }
  size() { const c = this.face, w = Math.round(sw * (1 + 2 * MX) * R * this.res) || 1, h = Math.round(sh * (1 + 2 * MY) * R * this.res) || 1; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.style.cssText = `left:${-sw * MX}px;top:${-sh * MY}px;width:${sw * (1 + 2 * MX)}px;height:${sh * (1 + 2 * MY)}px`; this.el.style.width = sw + "px"; this.el.style.height = sh + "px"; this.dirty = true; }
  /* The bend is real: the sheet is a curve seen from above, drawn in thin strips. b > 0 lifts the right edge, b < 0 the left. */
  /* A sheet that lies small gets a small canvas: shrinking a big one leaves rough edges. */
  fit(res) { if (res !== this.res) { this.res = res; this.size(); } }
  drop() { this.flats.forEach(c => { if (c) c.width = 0; }); this.flats = []; this.sharp = -1; }
  draw(b) {
    if (!this.res) { this.bent = b; this.dirty = false; return; }
    const c = this.face, R_ = R * this.res, flat = this.flats[this.side] || this.flats[0], x = c.getContext("2d"), w = sw * R_, h = sh * R_, ox = sw * MX * R_, oy = sh * MY * R_; x.imageSmoothingQuality = "high";
    x.clearRect(0, 0, c.width, c.height); this.bent = b; this.dirty = false;
    if (Math.abs(b) < .006) { if (flat) x.drawImage(flat, ox, oy, w, h); else { x.fillStyle = this.q.paper; x.fillRect(ox, oy, w, h); } return; }
    const n = 44, a = Math.abs(b), X = [0], P = [1], S = [0]; let px = 0, z = 0;
    for (let i = 1; i <= n; i++) { const th = a * Math.pow(clamp(((i - .5) / n - .06) / .94), 1.55); px += Math.cos(th) / n; z += Math.sin(th) / n; const p = 1 + z / 2.7; X.push(.5 + (px - .5) * p); P.push(p); S.push(Math.sin(th)); }
    const sx = i => ox + (b > 0 ? X[i] : 1 - X[i]) * w, half = i => P[i] * h / 2, mid = oy + h / 2;
    const step = Math.max(2, Math.round(R)), end = X[n] * w; let j = 0;
    const src = d => { while (j < n - 1 && X[j + 1] * w < d) j++; while (j && X[j] * w > d) j--; const t = clamp((d - X[j] * w) / ((X[j + 1] - X[j]) * w || 1)); return [(j + t) / n, lerp(P[j], P[j + 1], t)]; };
    for (let d = X[0] * w; d < end; d += step) {
      const e = Math.min(end, d + step), [s0] = src(d), [s1, p] = src(e), hh = h * p, dx = b > 0 ? d : w - e;
      if (flat) x.drawImage(flat, clamp(b > 0 ? s0 : 1 - s1) * flat.width, 0, Math.max(.5, (s1 - s0) * flat.width), flat.height, ox + dx, mid - hh / 2, e - d + (b > 0 && e < end ? .6 : 0), hh);
      else { x.fillStyle = this.q.paper; x.fillRect(ox + dx, mid - hh / 2, e - d + .6, hh); }
    }
    /* light: a soft glint where the paper starts to turn, shade where it faces away */
    x.beginPath(); for (let i = 0; i <= n; i++) x.lineTo(sx(i), mid - half(i)); for (let i = n; i >= 0; i--) x.lineTo(sx(i), mid + half(i)); x.closePath();
    const g = x.createLinearGradient(sx(0), 0, sx(n), 0), k = this.q.film ? .4 : 1;
    for (let i = 0; i <= n; i += 2) { const s = S[i], t = clamp((X[i] - X[0]) / (X[n] - X[0])), glint = Math.exp(-Math.pow((s - .2) / .11, 2)) * Math.min(1, a * 1.6); g.addColorStop(t, s > .3 ? `rgba(12,16,22,${(.46 * Math.pow(s - .3, 1.05) * k).toFixed(3)})` : `rgba(255,255,255,${(.13 * glint).toFixed(3)})`); }
    x.fillStyle = g; x.fill();
  }
  free() { this.gone = true; [this.face, ...this.flats].forEach(c => { if (c) c.width = c.height = 0; }); }
}

/* ---------- where every sheet belongs ---------- */
function spot(i) {
  const a = roll(i + at * 7 + 1), b = roll(i * 3 + at + 40), c = roll(i * 5 + at * 3 + 90);
  if (mode === "spread") { const g = grid(), col = i % g.cols, row = Math.floor(i / g.cols), last = row === g.rows - 1 ? N - row * g.cols : g.cols; return { x: g.x + (col + .5 + (g.cols - last) / 2) * g.cw - cx, y: g.y + (row + .5) * g.ch - cy, r: a * 1.6, s: g.s }; }
  if (i < cur) return { x: doneX + a * 5, y: b * 9, r: c * 2.2, s: 1 };
  const under = Math.min(1, i - cur), film = sheets[i - 1] && sheets[i - 1].q.film || sheets[i].q.film;      // film and the color under it stay in register
  return film ? { x: 0, y: 0, r: 0, s: 1 } : { x: a * 5 * under, y: b * 6 * under, r: c * (under ? 1.5 : .25), s: 1 };
}
function grid() {
  const pad = phone ? 14 : 36, x = area.x + pad, y = area.y + (phone ? 14 : 22), w = area.w - pad * 2, h = phone ? area.h + tray.offsetHeight - 102 : area.h - 44; let best = { s: 0 };
  for (let cols = 1; cols <= N; cols++) { const rows = Math.ceil(N / cols), s = Math.min(w / cols / (sw * 1.09), h / rows / (sh * 1.09), .8); if (s > best.s + .001) best = { s, cols, rows }; }
  const cw = Math.min(w / best.cols, sw * best.s * 1.3), ch = Math.min(h / best.rows, sh * best.s * 1.2);
  return { ...best, cw, ch, x: x + (w - cw * best.cols) / 2, y: y + (h - ch * best.rows) / 2 };
}
/* Send every sheet home. The one in the hand keeps the speed it was thrown with. */
function settle({ thrown = null, vx = 0, stagger = 0 } = {}) {
  sheets.forEach((s, i) => {
    const t = spot(i), w = stagger ? Math.abs(i - cur) * stagger : 0;
    if (s === thrown) s.x.go(t.x, vx); else s.x.go(t.x, s.x.s, w);
    s.y.go(t.y, s.y.s, w); s.r.go(t.r, s.r.s, w); s.s.go(t.s, s.s.s, w); s.l.go(mode === "spread" ? .25 : 0, s.l.s, w); s.b.go(0, s === thrown ? clamp(-vx / 900, -3, 3) : s.b.s);
  });
  order(); nearby(); wake();
}
function order(held) { sheets.forEach((s, i) => { s.el.style.zIndex = held === s ? 400 : mode === "spread" ? 100 + (i === cur ? N : i) : i < cur ? 200 + i : 100 + N - i; }); }
/* Phones are strict about picture memory: only the sheets near the top of the pile hold their artwork.
   Laid out, the others get a small copy and let the big one go. */
const near = i => i >= cur - 2 && i <= cur + 3, small = () => Math.min(1, grid().s * 1.02);
let jobs = [], pumping = false;
function later(s, level) { if (level > s.sharp && !jobs.some(j => j[0] === s && j[1] === level)) jobs.push([s, level, performance.now()]); pump(); }
async function pump() {                // in the quiet moments, but on a slow phone a blank sheet never waits longer than a quarter second
  if (pumping) return; pumping = true;
  while (jobs.length) {
    jobs = jobs.filter(j => !j[0].gone && j[1] > j[0].sharp && (near(j[0].i) || mode === "spread" && !j[1])); jobs.sort((a, b) => a[1] - b[1] || Math.abs(a[0].i - cur) - Math.abs(b[0].i - cur)); if (!jobs.length) break;
    const [next, , since] = jobs[0], waited = performance.now() - since, bare = !next.flats[0] && (next.i === cur || waited > 260); if (!bare && (g.on || raf) && waited < 4000) { await new Promise(r => setTimeout(r, 50)); continue; }
    const [s, level] = jobs.shift(); await s.want(level); await new Promise(r => setTimeout(r, 24));
  }
  pumping = false;
}
function nearby() {
  const wide_ = mode === "spread", k = wide_ && small();
  sheets.forEach((s, i) => { if (near(i)) { if (!s.res) s.fit(1); else if (s.res < 1 && s.flats[0] && !wide_) s.fit(1); if (i === cur) s.want(0); else later(s, 0); } else if (wide_ && !s.res) { s.fit(k); later(s, 0); } });
  clearTimeout(nearby.t); nearby.t = setTimeout(() => { if (state === "open" && !wide_) [cur, cur + 1, cur - 1].forEach(i => sheets[i] && later(sheets[i], 1)); }, sheets[cur] && sheets[cur].sharp < 0 ? 60 : 260);
  clearTimeout(nearby.f); nearby.f = setTimeout(() => { if (state !== "open" || (mode === "spread") !== wide_) return; sheets.forEach((s, i) => { if (wide_) { if (s.flats[0]) { s.fit(k); if (s.dirty) s.draw(s.b.v); if (!near(i)) s.drop(); } } else if (!near(i)) { s.drop(); s.fit(0); } }); wake(); }, calm ? 200 : 900);
}
function go(n, o) { n = clamp(n, 0, N); if (n !== cur) { cur = n; label(); } settle(o); }
/* A button or a key lifts the sheet the way a hand would. */
function turnTo(n) {
  n = clamp(n, 0, N); if (n === cur || mode === "spread") return;
  const s = sheets[n > cur ? cur : n]; if (!calm) { s.b.v = Math.max(s.b.v, .35); s.l.v = .7; } go(n, { thrown: s, vx: n > cur ? -900 : 900 }); if (!calm) s.b.go(0, 7);
}

/* ---------- words ---------- */
function label() {
  const spread = mode === "spread", i = Math.min(cur, N - 1), q = sheets[i].q, long = (q.title || "").length > 40, p = projects[at];
  const title = q.title || p.title;
  cap.innerHTML = spread ? `<b>${N} prints in this drawer</b><p>Pick one to put it on top.</p>` : (long ? `<p class="line">${safe(title)}.</p>` : `<b>${safe(title)}</b>`) + (q.text && q.text !== q.title && (phone || !q.first) ? `<p>${safe(q.text)}</p>` : "");
  tray.classList.toggle("spread", spread); tray.classList.toggle("sided", !spread && q.ids.length > 1);
  count.textContent = `${i + 1} of ${N}`; count.parentNode.hidden = N < 2 || spread;
  q$("[data-turn='-1']").disabled = cur === 0; q$("[data-turn='1']").disabled = cur >= N;
  const b = q$(".lay"); b.hidden = N < 3; b.lastChild.textContent = spread ? "Stack them" : "Lay them out"; b.setAttribute("aria-pressed", spread);
  q$(".closer").hidden = spread || !phone && cur >= N; const f = q$(".flip"); f.hidden = spread || cur >= N || q.ids.length < 2; f.lastChild.textContent = "Turn over";
}
function flip() { const s = sheets[cur]; if (!s || s.q.ids.length < 2) return; s.side ^= 1; s.old = s.side ^ 1; s.f.set(0); s.f.go(1, 0); s.l.v = Math.max(s.l.v, .3); s.l.go(0, 5); label(); }

/* ---------- build a drawer ---------- */
function build(i) {
  sheets.forEach(s => s.free()); at = i; cur = 0; mode = "pile"; phone = !wide.matches; const p = projects[i], list = sheetsOf(p);
  N = list.length; pile.textContent = ""; sheets = list.map((q, n) => new Sheet(q, n)); sheets.forEach(s => pile.append(s.el));
  show.style.setProperty("--enamel", p.enamel[0]); show.style.setProperty("--sheen", p.enamel[1]); show.classList.toggle("pale", p.enamel[2]);
  $(".label b", front).textContent = p.title; $(".label span", front).textContent = p.client;
  const work = p.deliverables.join(", ") || p.role;
  note.innerHTML = `<p class="who">${safe(p.client)}</p><h2>${safe(p.title)}</h2><p class="role">${safe(p.role)}</p><p>${safe(p.summary)}</p>${work.toLowerCase() !== p.role.toLowerCase() && p.deliverables.length > 1 ? `<h3>What we made</h3><p>${safe(work)}</p>` : ""}${p.story.map(s => `<h3>${safe(s.title)}</h3>${s.text.map(t => `<p>${safe(t)}</p>`).join("")}`).join("")}`;
  $("a", ask).textContent = p.action; show.setAttribute("aria-label", p.title + ", " + p.client);
  base.scrollTop = note.scrollTop = 0; label(); measure();
}
function measure() {
  phone = !wide.matches; H = show.clientHeight || innerHeight; W = drawer.clientWidth; Hs = drawer.clientHeight; dir = phone ? 1 : -1; away = phone ? H : (H + Hs) / 2 + 60;
  if (!sheets.length) return;
  const p = projects[at], fh = front.offsetHeight, inside = Hs - fh, low = H < 520;
  const ratios = sheets.map(s => { const m = s.media[0], [a, b, c, e] = s.q.kind === "scene" || s.q.kind === "print" ? [0, 0, 1, 1] : m.box; return (c - a) * m.w / ((e - b) * m.h); }).sort((a, b) => a - b), mid = ratios[ratios.length >> 1];
  /* The words get the room they need for the longest caption, so nothing jumps between pieces. */
  cap.style.height = "auto"; const keep = cap.innerHTML; let tall = 0;
  sheets.forEach(s => { const long = (s.q.title || "").length > 40; cap.innerHTML = (long ? `<p class="line">${safe(s.q.title)}.</p>` : `<b>${safe(s.q.title || p.title)}</b>`) + (s.q.text && s.q.text !== s.q.title && (phone || !s.q.first) ? `<p>${safe(s.q.text)}</p>` : ""); tall = Math.max(tall, cap.offsetHeight); });
  cap.innerHTML = keep; const most = Math.max(52, inside * (phone ? .2 : .26)); cap.classList.toggle("over", tall > most);
  if (phone) {
    note.style.maxHeight = cap.style.maxHeight = ""; cap.style.height = Math.min(tall, most) + "px";
    area = { x: 0, y: fh, w: W, h: inside - tray.offsetHeight };
    const maxW = W - 44, maxH = area.h - 34, ratio = clamp(mid * .86, maxW / maxH, .98); sw = Math.min(maxW, maxH * ratio); sh = sw / ratio;
  } else {
    cap.style.height = ""; cap.style.maxHeight = most + "px"; note.style.maxHeight = inside - (low ? 14 : 40) - (low ? 8 : 24) - Math.min(tall, most) - q$(".tools").offsetHeight - (low ? 38 : 46) + "px"; area = { x: 0, y: 0, w: W * .665, h: inside };
    const peek = low ? 30 : 64, maxW = area.w - peek - (low ? 50 : 90), maxH = inside - (low ? 30 : 76), ratio = clamp(mid * (mid < 1 ? .95 : .88), .68, 1.42); sw = Math.min(maxW, maxH * ratio); sh = sw / ratio;
  }
  sw = Math.round(sw); sh = Math.round(sh); cx = Math.round(phone ? W / 2 : area.x + (area.w + (low ? 20 : 40)) / 2); cy = Math.round(area.y + area.h / 2 + (phone ? 2 : 0));
  doneX = -(cx + sw / 2) + (phone ? 11 : low ? 22 : 46);
  R = Math.min(devicePixelRatio || 1, phone ? 2.2 : 2, Math.sqrt(1.9e6 / (sw * sh)));
  sheets.forEach(s => { s.drop(); s.res = near(s.i) ? 1 : 0; s.size(); });
  const tab = $(".label b", front); tab.style.fontSize = ""; if (phone && tab.scrollWidth > tab.clientWidth) tab.style.fontSize = Math.max(13, 18 * tab.clientWidth / tab.scrollWidth - .3) + "px";
  more();
  ask.style.left = phone ? "" : cx + "px"; ask.style.top = phone ? "" : cy + "px";
}
const more = () => note.classList.toggle("more", !phone && note.scrollTop + note.clientHeight < note.scrollHeight - 24); note.addEventListener("scroll", more, { passive: true });
/* Put everything in place without moving it there. */
function rest() { sheets.forEach((s, i) => { const t = spot(i); s.x.set(t.x); s.y.set(t.y); s.r.set(t.r); s.s.set(t.s); s.l.set(mode === "spread" ? .25 : 0); s.b.set(0); s.f.set(1); }); order(); nearby(); }

/* ---------- one frame ---------- */
let raf = 0, last = 0;
function wake() { if (!raf && state !== "shut") { last = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  D.step(dt);
  if (state === "shut") return;
  if (dt > 0 && !calm) {               // loose paper: it lags when the drawer starts and runs on when it stops
    const v = clamp((D.v - lastD) / dt, -5000, 5000), dv = v - lastDs; lastD = D.v; lastDs = v;
    if (Math.abs(dv) > 1) { L.s = clamp(L.s - dv * .13 * dir, -420, 420); L.to = 0; L.on = true; }
  }
  L.step(dt); let busy = D.on || L.on || g.on;
  for (const s of sheets) for (const p of s.all) if (p.on) { p.step(dt); busy = busy || p.on; }
  draw(); if (busy) raf = requestAnimationFrame(frame);
}
function draw() {
  const d = D.v, open = clamp(1 - d / away);
  drawer.style.transform = `translate3d(0,${d * dir}px,0)`; veil.style.opacity = open * (phone ? .7 : .8);
  page.style.transform = open > .001 ? `scale(${calm ? 1 : 1 - (phone ? .06 : .025) * open})` : "";
  const slosh = clamp(L.v, -26, 26);
  sheets.forEach((s, i) => {
    const far = mode === "pile" && !s.x.on && !s.y.on && !s.s.on && (i > cur + 3 || i < cur - 2) && s !== g.sheet;
    if (s.far !== far) { s.far = far; s.el.style.visibility = far ? "hidden" : ""; }
    if (far) return;
    const deep = Math.min(3, Math.abs(i - cur)), f = s.f.v, mid = f < .5 && s.f.on, turn = f >= 1 && !s.f.on ? 0 : mid ? f * 180 : f * 180 - 180, side = mid ? s.old : s.side;
    const l = s.l.v + Math.abs(Math.sin(turn * Math.PI / 180)) * .8;
    s.el.style.transform = `translate3d(${(cx - sw / 2 + s.x.v).toFixed(2)}px,${(cy - sh / 2 + s.y.v + slosh * (1 - deep * .2)).toFixed(2)}px,0) rotate(${s.r.v.toFixed(3)}deg) scale(${(s.s.v * (1 + clamp(l, 0, 1.2) * .018)).toFixed(4)})`;
    s.face.style.transform = turn ? `perspective(${sw * 4}px) rotateY(${turn}deg)` : "";
    if (s.shown !== side) { const now = s.side; s.shown = side; s.side = side; s.draw(s.b.v); s.side = now; }
    else if (s.dirty || Math.abs(s.b.v - (s.bent || 0)) > .0015 || !s.b.on && s.bent !== s.b.v) { const now = s.side; s.side = side; s.draw(s.b.v); s.side = now; }
    const far_ = s.el.firstChild, near = far_.nextSibling; far_.style.opacity = clamp(l * .9 + Math.abs(s.b.v) * .3); far_.style.transform = `translate3d(${(s.b.v * 14).toFixed(1)}px,${(8 + l * 24).toFixed(1)}px,0) scale(${1 - Math.min(.06, Math.abs(s.b.v) * .05)},1)`; near.style.opacity = clamp(1 - l * .75);
  });
  /* the project card appears as the last sheet leaves */
  const e = mode === "spread" || !N ? 0 : clamp((sheets[N - 1].x.v / doneX - .06) / .9), on = clamp(e * 2.6);
  if (draw.e !== e || draw.p !== phone) {
    draw.e = e; draw.p = phone; const top = phone ? base : ask, rest = phone ? ask : base; rest.style.opacity = ""; rest.style.visibility = ""; top.style.opacity = on; top.style.visibility = on > .01 ? "" : "hidden"; show.dataset.end = e > .5;
    tray.style.opacity = phone ? 1 - clamp(e * 2.2) : 1; tray.style.visibility = phone && e > .5 ? "hidden" : "";
  }
}

/* ---------- open and close ---------- */
try { history.scrollRestoration = "manual"; } catch {}
function holdPage() {                  // pushing the page back must not move its fixed header
  page.style.transformOrigin = `50% ${pageTop + innerHeight / 2}px`;
  if (header) Object.assign(header.style, { position: "absolute", top: pageTop + "px", right: page.style.paddingRight });
  if (!wide.matches) page.style.clipPath = `inset(${pageTop}px 0 ${Math.max(0, page.offsetHeight - pageTop - innerHeight)}px round 18px)`;
}
const slug = (push) => { try { push ? history.pushState({ file: 1 }, "", "#" + projects[at].slug) : history.replaceState(history.state, "", "#" + projects[at].slug); return true; } catch { return false; } };
function open(i, { by = null } = {}) {
  if (state === "closing") finish();
  if (state !== "shut") return;
  const was = root.clientWidth; pageTop = scrollY; origin = by || cardOf(i);
  root.classList.add("locked"); page.style.paddingRight = Math.max(0, root.clientWidth - was) + "px"; holdPage();
  state = "open"; show.showModal(); show.scrollTop = 0; build(i); rest(); D.set(away); lastD = away; lastDs = 0; L.set(0); draw();
  D.go(0, 0); front.tabIndex = -1; front.focus({ preventScroll: true }); pushed = slug(true); hint();
}
/* Once per visit the top sheet lifts its edge, to show it can be picked up. */
function hint() {
  if (hinted || calm) return; const s = sheets[0], who = at;
  hint.t = setTimeout(() => { if (state !== "open" || g.on || who !== at || cur || mode !== "pile" || !zoom.hidden) return; hinted = true; s.b.go(0, 5.2); s.x.go(spot(0).x, -150); s.l.go(0, 6); }, 1050);
}
function close(v = 0) {
  if (state !== "open") return; clearTimeout(hint.t); zoom.hidden = true; state = "closing"; g.on = false;
  const r = cardOf(at).getBoundingClientRect();
  if (origin.i !== at && (r.bottom < 40 || r.top > innerHeight - 40)) {   // went on to another project: bring its tile into view behind the veil
    const y = scrollY + r.top - innerHeight * .22; root.classList.remove("locked"); scrollTo({ top: y, behavior: "instant" }); root.classList.add("locked"); pageTop = scrollY; holdPage();
  }
  D.go(away, Math.max(v, 0), 0, finish);
  if (pushed) { pushed = false; leaving++; history.back(); } else try { history.replaceState(null, "", location.pathname + location.search); } catch {}
}
function finish() {
  if (state !== "closing") return; state = "shut"; D.done = null; show.close(); root.classList.remove("locked"); page.style.cssText = ""; if (header) header.style.cssText = "";
  (origin.i === at ? origin : cardOf(at)).focus({ preventScroll: true }); sheets.forEach(s => s.free()); sheets = []; N = 0; pile.textContent = "";
}
addEventListener("popstate", () => { if (leaving) { leaving--; return; } if (state === "open") { pushed = false; close(); } });
/* Another project is another drawer: this one shuts, the next one opens. Only ever by its button. */
let swapping = false;
function hop(step) {
  if (swapping || state !== "open") return; swapping = true; clearTimeout(hint.t);
  D.go(away, calm ? 0 : 1400, 0, () => { swapping = false; if (state !== "open") return; build((at + step + projects.length) % projects.length); rest(); slug(); D.set(away); lastD = away; lastDs = 0; draw(); D.go(0, 0); front.focus({ preventScroll: true }); });
  if (calm) wake();
}

/* ---------- the finger ---------- */
const g = { on: false, mode: "", moved: false, sheet: null }; let quiet = -1e4;
function grab(x, y, mouse, t, target) {
  if (state !== "open" || swapping || !zoom.hidden) return;
  Object.assign(g, { on: true, mode: "", moved: false, mouse, x, y, trail: [[t, x, y]], d: D.v, base: phone ? target.closest(".base") : target.closest(".note"), high: y > drawer.getBoundingClientRect().top + cy ? -1 : 1, sheet: null, ox: 0 });
  if (D.on && phone) D.set(D.v);
}
function drag(x, y, t) {               // true when the drawer owns this move
  if (!g.on) return false; const dx = x - g.x, dy = y - g.y, ax = Math.abs(dx), ay = Math.abs(dy);
  g.trail.push([t, x, y]); while (g.trail.length > 2 && t - g.trail[0][0] > 90) g.trail.shift();
  if (!g.mode) {
    if (ax + ay < 6) return true;
    if (ax > ay && mode === "pile" && !(g.base && !phone)) { g.mode = "paper"; const s = sheets[cur]; g.ox = s && s.x.on ? clamp(s.x.v, -sw * .6, sw * .6) : 0; g.x += Math.sign(dx) * 5; }
    else if (g.base && g.base.scrollHeight > g.base.clientHeight + 1 && !(phone && g.base.scrollTop <= 0 && dy > 0)) g.mode = "read";
    else { g.mode = phone ? "drawer" : "none"; g.y += Math.sign(dy) * 5; }
    g.moved = true; return drag.go(x, y);
  }
  return drag.go(x, y);
}
drag.go = (x, y) => {
  const dx = x - g.x, dy = y - g.y;
  if (g.mode === "drawer") { const v = g.d + dy; D.set(v < 0 ? -26 * (1 - Math.exp(v / 90)) : v); wake(); return true; }
  if (g.mode === "paper") { pull(dx + g.ox, dy); wake(); return true; }
  return g.mode !== "read";
}
function pull(dx, dy) {
  const [t0, x0] = g.trail[0], [t1, x1] = g.trail[g.trail.length - 1], v = (x1 - x0) / Math.max(8, t1 - t0) * 1000, back = dx > 0 && cur > 0, s = back ? sheets[cur - 1] : sheets[cur];
  if (g.sheet && g.sheet !== s) { const o = g.sheet, t = spot(o.i); o.x.go(t.x); o.y.go(t.y); o.r.go(t.r); o.l.go(0); o.b.go(0); }
  if (g.sheet !== s) { g.sheet = s; order(s); }
  if (!s) return;                      // past the last sheet there is nothing left to pull
  const t = spot(s.i), way = clamp(Math.abs(dx) / (sw * .8));
  if (back) s.x.set(Math.min(doneX + dx * Math.abs(doneX) / (W * (phone ? .74 : .5)), 30 + dx * .04)); else s.x.set(t.x + (dx > 0 ? dx * .24 : dx));
  const free = back ? 1 : dx > 0 ? .25 : 1; s.y.set(t.y + clamp(dy, -260, 260) * .4 * free);
  s.r.set(back ? t.r * (1 - way) + dx * .004 : dx * .02 * g.high * free); s.l.go(free); s.b.go(back ? clamp((1 - way) * .5 + v / 4200, 0, 1.1) : clamp(way * .62 * free + -v / 3600, -.7, 1.15) * free);
}
function drop(e) {
  if (!g.on) return; g.on = false; const [t0, x0, y0] = g.trail[0], [t1, x1, y1] = g.trail[g.trail.length - 1], dt = Math.max(8, t1 - t0) / 1000, idle = e.timeStamp - t1 > 85, vx = idle ? 0 : (x1 - x0) / dt, vy = idle ? 0 : (y1 - y0) / dt;
  if (g.moved && g.mode !== "read") quiet = performance.now();
  if (g.mode === "drawer") { if (D.v > 0 && (D.v + vy * .17 > Hs * .36 || vy > 280)) close(vy); else D.go(0, D.v > 0 ? vy : 0); }
  else if (g.mode === "paper") {
    const s = g.sheet; g.sheet = null; if (!s) return; const back = s.i < cur, dx = x1 - g.x + g.ox, aim = dx + vx * .16, far = Math.min(W * .3, 170);
    if (!back && (aim < -far && dx < 0 || vx < -320 && dx < -8)) go(cur + 1, { thrown: s, vx: Math.min(vx, -500) });
    else if (back && (aim > far || vx > 320)) go(cur - 1, { thrown: s, vx: clamp(vx, 300, 2600) });
    else settle({ thrown: s, vx: vx * .5 });
  } else if (!g.mode && D.v > .5) D.go(0);
  wake();
}
const ours = t => !t.closest("button,a,.zoom");
let pinch = null; const spread = t => ({ d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 });
drawer.addEventListener("touchstart", e => {
  if (e.touches.length === 2 && state === "open" && zoom.hidden && g.mode !== "drawer") { if (g.sheet) { g.sheet = null; settle(); } g.on = false; if (sheets[cur] || mode === "spread") pinch = { ...spread(e.touches), on: false }; return; }
  if (e.touches.length === 1 && ours(e.target)) grab(e.touches[0].clientX, e.touches[0].clientY, false, e.timeStamp, e.target); else g.on = false;
}, { passive: true });
drawer.addEventListener("touchmove", e => {
  if (pinch) {                         // apart: pick the sheet up · together: lay them all out
    if (e.cancelable) e.preventDefault(); if (e.touches.length < 2 || pinch.spent) return; const s = spread(e.touches);
    if (!pinch.on) { if (s.d < pinch.d * .82 && N > 2 && mode === "pile") { pinch.spent = true; return lay(true); } if (s.d < pinch.d + 12) return; if (mode === "spread") { pinch.spent = true; return lay(false); } pinch.on = true; openZoom(view(), true); }
    z.x += s.x - pinch.x; z.y += s.y - pinch.y; zAt(s.x, s.y, z.k * s.d / (pinch.d || 1)); zPut(); Object.assign(pinch, s); return;
  }
  if (e.touches.length === 1 && drag(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp) && e.cancelable) e.preventDefault();
}, { passive: false });
const lift = e => { if (pinch) { if (e.touches.length < 2) { if (pinch.on) zBound(260); quiet = performance.now(); pinch = null; } return; } drop(e); };
drawer.addEventListener("touchend", lift); drawer.addEventListener("touchcancel", lift);
drawer.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && e.button === 0 && ours(e.target)) grab(e.clientX, e.clientY, true, e.timeStamp, e.target); });
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || state !== "open") return;
  if (g.on && g.mouse) return void drag(e.clientX, e.clientY, e.timeStamp);
  const s = sheets[cur]; if (!s || phone || !fine || calm || mode === "spread" || s.x.on) return;      // the edge rises to meet the pointer
  const t = e.target.closest && e.target.closest(".sh"), r = t && t.sheet === s && s.face.getBoundingClientRect(), w = r ? clamp(((e.clientX - r.left) / r.width - .55) / .35) * .34 : 0; if (Math.abs(s.b.to - w) > .01) { s.b.go(w); s.l.go(w * .8); }
});
addEventListener("pointerup", e => { if (e.pointerType === "mouse" && g.mouse) drop(e); });
drawer.addEventListener("dragstart", e => e.preventDefault());
/* One push of the wheel moves one sheet. At the last one it stops. */
let wheel = 0, wheelAt = 0;
drawer.addEventListener("wheel", e => {
  if (!zoom.hidden || e.ctrlKey) return; const n = e.target.closest(".note,.base"); if (n && n.scrollHeight > n.clientHeight + 1 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) return;
  e.preventDefault(); const now = performance.now(), v = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (now - wheelAt < 380) { wheel = 0; return; } if (now - (wheel.t || 0) > 0 && Math.sign(v) !== Math.sign(wheel)) wheel = 0; wheel += v;
  if (Math.abs(wheel) > 50) { turnTo(cur + Math.sign(wheel)); wheel = 0; wheelAt = now; }
}, { passive: false });

/* ---------- taps ---------- */
/* Chrome drops the click of a tap that follows a flick. The tap itself still arrives, so if no click comes with it, stand in for it. */
const press = { t: null, x: 0, y: 0, timer: 0, at: -1e4 };
show.addEventListener("pointerdown", e => Object.assign(press, { t: e.pointerType !== "mouse" && e.isPrimary && e.target.closest("button,a,.sh") || null, x: e.clientX, y: e.clientY }), true);
show.addEventListener("pointerup", e => { const t = press.t; press.t = null; if (t && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10) { clearTimeout(press.timer); press.timer = setTimeout(() => { press.at = performance.now(); if (t.isConnected) t.click(); }, 90); } }, true);
show.addEventListener("click", e => { if (!e.isTrusted) return; clearTimeout(press.timer); if (performance.now() - press.at < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
drawer.addEventListener("click", e => { if (performance.now() - quiet < 80) { e.preventDefault(); e.stopPropagation(); } }, true);
let veilAt = null; veil.addEventListener("pointerdown", e => { veilAt = [e.clientX, e.clientY]; }); veil.addEventListener("pointerup", e => { if (veilAt && Math.hypot(e.clientX - veilAt[0], e.clientY - veilAt[1]) < 12) close(); veilAt = null; });
show.addEventListener("cancel", e => { e.preventDefault(); if (!zoom.hidden) closeZoom(); else if (mode === "spread") lay(false); else close(); });
function lay(on) { if (on === (mode === "spread") || N < 3) return; if (cur >= N) cur = N - 1; mode = on ? "spread" : "pile"; label(); settle({ stagger: calm ? 0 : .016 }); }
pile.addEventListener("click", e => {
  const s = e.target.closest(".sh"); if (!s) return; const i = s.sheet.i;
  if (mode === "spread") { mode = "pile"; cur = i; label(); settle({ stagger: calm ? 0 : .012 }); }
  else if (i < cur) turnTo(cur - 1); else if (i === cur) openZoom(view()); 
});
q$(".front .close").addEventListener("click", () => close());
show.querySelectorAll("[data-turn]").forEach(b => b.addEventListener("click", () => turnTo(cur + +b.dataset.turn)));
show.querySelectorAll("[data-hop]").forEach(b => b.addEventListener("click", () => hop(+b.dataset.hop)));
q$(".lay").addEventListener("click", () => lay(mode !== "spread")); q$(".flip").addEventListener("click", flip); q$(".closer").addEventListener("click", () => sheets[cur] && openZoom(view()));
q$(".again").addEventListener("click", () => { if (N > 2) lay(true); else { cur = 0; label(); settle({ stagger: calm ? 0 : .05 }); } });
addEventListener("keydown", e => {
  if (state !== "open" || !zoom.hidden) return; const k = e.key;
  if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown") { e.preventDefault(); turnTo(cur + 1); } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { e.preventDefault(); turnTo(cur - 1); }
});
/* ---------- closer look: opened by the button, a tap or a pinch. Pinch, double-tap, drag, wheel, or pick a detail ---------- */
const z = { k: 1, x: 0, y: 0, pts: new Map(), tap: 0 };
const paint = (n, room) => { n.style.setProperty("--wall", room[0]); return n; };
function fitIn(m, f) { const [a, b, c, e] = m.box, k = Math.max(.01, Math.min(f.w / ((c - a) * m.w), f.h / ((e - b) * m.h))); return { k, x: f.x + f.w / 2 - (a + c) / 2 * m.w * k, y: f.y + f.h / 2 - (b + e) / 2 * m.h * k }; }
/* Pick up the sheet on top: the closer look starts exactly where the artwork lies. */
function view() {
  const s = sheets[cur] || sheets[N - 1], m = s.media[s.side], p = s.place(m), r = s.el.getBoundingClientRect(), k = s.s.v;
  return { m, x: r.left + r.width / 2 + (p.x - sw / 2) * k, y: r.top + r.height / 2 + (p.y - sh / 2) * k, k: m.w * p.k * k, room: [s.q.film ? PAPER.w : s.q.paper], spots: s.side ? [] : s.q.spots };
}
const zPut = (ms = 0, ease = ".2,.8,.2,1") => { zoomImg.style.transition = ms && !calm ? `transform ${ms}ms cubic-bezier(${ease})` : "none"; zoomImg.style.transform = `translate3d(${z.x}px,${z.y}px,0) scale(${z.k / z.base})`; };
function say(text, hold) { clearTimeout(z.hush); if (text) tag.textContent = text; tag.classList.toggle("on", !!text); if (hold) z.hush = setTimeout(() => tag.classList.remove("on"), hold); }
function openZoom(v, held) {
  const { m } = v, vw = show.clientWidth, has = v.spots.length > 0, low = has ? (phone ? 104 : H < 520 ? 76 : 112) : 0, ratio = m.h / m.w;
  zoom.hidden = false; zoom.style.opacity = 1; paint(zoom, v.room); zoom.classList.toggle("has", has); z.leaving = false;
  const f = fitIn(m, { x: vw * .03, y: phone ? 62 : H * .03, w: vw * .94, h: H - low - (phone ? 62 + (has ? 60 : 24) : H * .06) });
  Object.assign(z, { m, ratio, from: v, spots: v.spots, room: H - low, fit: { k: f.k * m.w, x: f.x, y: f.y } }); z.base = z.fit.k * 1.5; z.pts.clear();
  zoomImg.src = m.src; zoomImg.style.width = z.base + "px"; zoomImg.style.height = z.base * ratio + "px";
  Object.assign(z, { k: v.k, x: v.x, y: v.y }); zPut(); zoomImg.getBoundingClientRect();
  if (!held) { Object.assign(z, z.fit); zPut(440); }
  lenses.textContent = "";
  if (has) [null, ...v.spots].forEach((s, n) => {
    const b = paint(el("button"), v.room), size = phone ? 62 : H < 520 ? 52 : 76, across = s ? size / s[2] : Math.min(size * .8, size * .8 / ratio);
    b.type = "button"; b.setAttribute("aria-label", s ? s[3] || "Close-up " + n : "Whole piece");
    b.style.backgroundImage = `url("${m.small}")`; b.style.backgroundSize = `${across}px ${across * ratio}px`;
    b.style.backgroundPosition = s ? `${size / 2 - s[0] * across}px ${size / 2 - s[1] * across * ratio}px` : "center";
    b.addEventListener("click", () => look(n - 1)); lenses.append(b);
  });
  mark(held ? -2 : -1); say(fine && !phone ? "Click or scroll to zoom in" : "Pinch or double-tap to zoom in", 2400);
  if (m.full !== m.src) { const big = new Image(); big.src = m.full; big.decode().then(() => { if (!zoom.hidden && z.m === m) zoomImg.src = m.full; }, () => {}); }
  $(".close", zoom).focus({ preventScroll: true });
}
function mark(n) { z.at = n; [...lenses.children].forEach((b, i) => b.setAttribute("aria-pressed", i === n + 1)); }
/* Fly to a detail. Picking the same one again goes back to the whole piece. */
function look(n) {
  const s = n === z.at ? null : z.spots[n]; mark(s ? n : -1);
  if (s) { const vw = show.clientWidth; z.k = Math.min(vw, z.room * (phone ? 1 : 1.15)) / s[2]; z.x = vw / 2 - s[0] * z.k; z.y = z.room / 2 - s[1] * z.k * z.ratio; }
  else Object.assign(z, z.fit);
  zPut(720, ".45,.05,.1,1"); say(s && s[3]);
}
function closeZoom() {
  if (zoom.hidden || z.leaving) return; z.leaving = true; say("");
  Object.assign(z, { k: z.from.k, x: z.from.x, y: z.from.y }); zPut(300); zoom.style.transition = "opacity .16s .16s"; zoom.style.opacity = 0;
  setTimeout(() => { if (z.leaving) zoom.hidden = true; zoom.style.transition = ""; z.leaving = false; if (state === "open") q$(".closer").focus({ preventScroll: true }); }, calm ? 0 : 320);
}
function zAt(px, py, k) { k = clamp(k, z.fit.k * .6, z.fit.k * 7); z.x = px - (px - z.x) * k / z.k; z.y = py - (py - z.y) * k / z.k; z.k = k; if (z.at !== -2 && k > z.fit.k * 1.05) { mark(-2); say(""); } }
/* Keep the drawing on screen after a throw or a pinch. */
function zBound(ms) {
  if (z.k <= z.fit.k * 1.02) { Object.assign(z, z.fit); mark(-1); }
  else {
    const vw = show.clientWidth, [a, b, c, e] = z.m.box, kh = z.k * z.ratio, w = (c - a) * z.k, h = (e - b) * kh;
    z.x = w < vw ? (vw - w) / 2 - a * z.k : clamp(z.x, vw - c * z.k, -a * z.k); z.y = h < H ? (H - h) / 2 - b * kh : clamp(z.y, H - e * kh, -b * kh);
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
    if (performance.now() - z.tap < 320 || e.pointerType === "mouse") { z.tap = 0; if (z.k > z.fit.k * 1.3) { Object.assign(z, z.fit); say(""); } else zAt(e.clientX, e.clientY, z.fit.k * 2.6); return zBound(340); }
    z.tap = performance.now(); return;
  }
  if (!z.multi && z.k <= z.fit.k * 1.02 && Math.abs(dy) > 90) return closeZoom();
  zBound(260);
}
zoom.addEventListener("pointerup", zUp); zoom.addEventListener("pointercancel", zUp);
zoom.addEventListener("wheel", e => { e.preventDefault(); zAt(e.clientX, e.clientY, z.k * Math.exp(-e.deltaY * .0016)); zPut(); clearTimeout(z.w); z.w = setTimeout(() => zBound(220), 160); }, { passive: false });
$(".close", zoom).addEventListener("click", closeZoom);


/* ---------- the page: a copy of the live one. Its project cards and spotlight open the drawer, the rest stays still ---------- */
page.addEventListener("click", e => {
  const a = e.target.closest("a[href]"); if (!a) return; e.preventDefault();
  const s = a.dataset.brand || (a.getAttribute("href").match(/^\/portfolio\/([\w-]+)/) || [])[1], i = projects.findIndex(p => p.slug === s); if (i >= 0) { a.i = i; open(i, { by: a }); }
});
let rt = 0; addEventListener("resize", () => { if (state === "shut") return; clearTimeout(rt); rt = setTimeout(() => { if (state !== "open") return; zoom.hidden = true; g.on = false; g.sheet = null; label(); measure(); D.set(0); lastD = 0; draw.e = -1; rest(); draw(); wake(); }, 60); });

/* ---------- review tool: the phone version on a computer ---------- */
if (self !== top) root.classList.add("framed");
const device = $("#device"), fitDevice = () => device.style.setProperty("--fit", Math.min(1, (innerHeight - 100) / 868));
document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
  const on = b.dataset.view === "phone"; device.hidden = !on; fitDevice();
  if (on && !$("iframe", device)) { const f = el("iframe"); f.title = "Phone preview"; f.src = "work-g.html"; $(".device__body").append(f); }
  document.querySelectorAll("[data-view]").forEach(o => o.setAttribute("aria-pressed", o === b));
}));
addEventListener("resize", fitDevice);
const wanted = projects.findIndex(p => "#" + p.slug === location.hash);
if (wanted >= 0) { try { history.replaceState(null, "", location.pathname + location.search); } catch {} requestAnimationFrame(() => { cardOf(wanted).scrollIntoView({ block: "center" }); cardOf(wanted).i = wanted; open(wanted); }); }
window.__file = { open, close, turnTo, lay, flip, hop, D, z, projects, spot, get sheets() { return sheets; }, get cur() { return cur; }, get N() { return N; }, get at() { return at; }, get mode() { return mode; }, get state() { return state; }, get still() { return !raf; }, get size() { return { sw, sh, cx, cy, doneX, area, R, phone, W, Hs }; } };
})();
