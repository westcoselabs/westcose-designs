/* Molten: layout, springs and timing. engine.js only draws what this file hands it. */
(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (s, n = document) => n.querySelector(s), all = (s, n = document) => [...n.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const query = new URLSearchParams(location.search);
  root.classList.add("js");

  // The site's own menu glass, as it ships today.
  const lens = document.createElement("script");
  lens.type = "text/plain"; lens.id = "wc-menu-shader"; lens.textContent = window.wcGlassSources.shaders["liquid-glass-2"];
  document.head.append(lens);
  document.head.append(Object.assign(document.createElement("script"), { src: "../../public/optics/menu-glass.js" }));

  // ---- finishes
  // The order is the shader's KIND number.
  const KINDS = ["ember", "glass", "chrome", "neon", "ink", "foil", "patch", "sticker"];
  const FINISH = {
    ember: { name: "Ember", note: "An amber bevel. On hover a chrome bead pours right across it.", ground: "night" },
    glass: { name: "Glass", note: "Clear glass over the picture. Ember pours in on hover.", ground: "art" },
    chrome: { name: "Chrome", note: "Studio-lit metal that heats up wherever the pointer is.", ground: "night" },
    neon: { name: "Neon", note: "The motel sign's tube. It stutters on, then holds.", ground: "night" },
    ink: { name: "Ink", note: "Uncoated paper. A drop of ink bleeds right across it.", ground: "night" },
    foil: { name: "Holo foil", note: "Crinkled foil. Every facet turns with the pointer.", ground: "art" },
    patch: { name: "Patch", note: "Twill with a satin edge. Hover sews a running stitch round it.", ground: "day" },
    sticker: { name: "Sticker", note: "Die-cut vinyl. The corner lifts as you reach for it.", ground: "night" },
  };
  const SLOTS = { work: { label: "View our work", href: "/portfolio/" }, start: { label: "Start a Project", href: "/start-a-project/" } };
  const DEFAULT = { work: "ember", start: "neon" };
  // How a finish dresses each button: the tint its shader uses and the colour of the words on top.
  const LOOK = {
    ember: { tint: [1, .36, .07], ink: "#160a03", lit: "#160a03" },
    glass: { tint: [1, .42, .1], ink: "#fbf8f1", lit: "#160a03", day: "#1b1713" },
    chrome: { tint: [1, .8, .6], ink: "#160a03", lit: "#160a03" },
    neon: {
      work: { tint: [1, .33, .09], ink: "#ffeedd", lit: "#fff8ef", glow: "255,96,34" },
      start: { tint: [.16, .92, .84], ink: "#e8fffb", lit: "#f6fffd", glow: "52,232,214" },
    },
    ink: {
      work: { tint: [.07, .058, .05], ink: "#17120d", lit: "#f6efe2" },
      start: { tint: [.66, .19, .035], ink: "#6b2106", lit: "#fff0e2" },
    },
    foil: { tint: [1, 1, 1], ink: "#140d08", lit: "#140d08" },
    patch: {
      work: { tint: [.74, .25, .07], ink: "#fff0d6", lit: "#fff7ea", emb: 1 },
      start: { tint: [.085, .095, .105], ink: "#f2d29a", lit: "#ffe3b0", emb: 1 },
    },
    sticker: {
      work: { tint: [.96, .37, .08], ink: "#170a03", lit: "#170a03" },
      start: { tint: [.13, .62, .60], ink: "#f8f4ea", lit: "#fffdf7" },
    },
  };
  const look = (kind, slot, day) => { const l = LOOK[kind], v = l[slot] || l; return day && v.day ? { ...v, ink: v.day } : v; };

  // The pair on the hero is remembered, and carried in the address so it can be shared.
  const STORE = "wc-molten-buttons-2", choice = { ...DEFAULT };
  try { Object.assign(choice, JSON.parse(localStorage.getItem(STORE) || "{}")); } catch { /* private mode */ }
  for (const s in SLOTS) { if (KINDS.includes(query.get(s))) choice[s] = query.get(s); if (!KINDS.includes(choice[s])) choice[s] = DEFAULT[s]; }

  // ---- the button sheet
  const site = "http://localhost:3000", slots = Object.keys(SLOTS);
  $(".finishes").innerHTML = KINDS.map((k) => `<article class="finish" data-ground="${FINISH[k].ground}"><h3>${FINISH[k].name}</h3><p>${FINISH[k].note}</p><div class="pair">${slots.map((s) =>
    `<button type="button" class="btn" data-kind="${k}" data-pick="${s}" aria-pressed="false" aria-label="${SLOTS[s].label}, ${FINISH[k].name}"><span>${SLOTS[s].label}</span></button>`).join("")}</div></article>`).join("");
  for (const panel of all(".panel")) panel.innerHTML = slots.map((s) => `<a class="btn" data-slot="${s}" href="${site + SLOTS[s].href}"><span>${SLOTS[s].label}</span></a>`).join("");
  $(".states").innerHTML = [["Rest", 0], ["Hover", 1], ["Pressed", 1], ["Keyboard focus", 1]].map(([name, v], i) =>
    `<div><p>${name}</p>${slots.map((s) => `<a class="btn" inert data-slot="${s}" data-hold="${v}" ${i === 3 ? "data-focus" : i === 2 ? "data-press" : ""}><span>${SLOTS[s].label}</span></a>`).join("")}</div>`).join("");

  const hero = $("#hero"), stageEl = $(".stage"), copy = $(".copy"), deck = $(".deck"), sheet = $("#buttons"), sheetCanvas = $("#buttons > .gl"), navCta = $(".nav-cta");
  const navCanvas = $("canvas", navCta), navCtx = navCanvas.getContext("2d"), dots = all(".dots i"), molten = $("h1 span:last-child");

  // ---- springs
  class Spring {
    constructor(v = 0, k = 150, c = 19) { this.v = this.to = v; this.s = 0; this.k = k; this.c = c; }
    step(dt) {
      if (calm.matches) { this.v = this.to; return this.v; }
      for (let n = Math.ceil(dt / .008), h = dt / n; n > 0; n--) { this.s += ((this.to - this.v) * this.k - this.s * this.c) * h; this.v += this.s * h; }
      return this.v;
    }
  }

  // ---- buttons
  function dress(b) {
    const k = KINDS[b.kind], v = look(k, b.slot, b.light), s = b.el.style;
    b.tint = v.tint; b.el.dataset.kind = k;
    s.setProperty("--ink", v.ink); s.setProperty("--lit", v.lit);
    s.setProperty("--glow", v.glow ? `0 0 7px rgba(${v.glow},.45)` : v.emb ? "0 1px 0 rgba(0,0,0,.55)" : "none");
    s.setProperty("--glow-lit", v.glow ? `0 0 3px rgba(${v.glow},.95),0 0 12px rgba(${v.glow},.8),0 0 28px rgba(${v.glow},.5)` : v.emb ? "0 1px 0 rgba(0,0,0,.55)" : "none");
  }
  const buttons = all(".btn").map((el, i) => {
    const pick = el.dataset.pick, slot = pick || el.dataset.slot;
    const b = {
      el, slot, pick: !!pick, kind: KINDS.indexOf(pick ? el.dataset.kind : choice[slot]), hold: el.dataset.hold === undefined ? null : +el.dataset.hold, seed: i * 1.7,
      light: el.closest('[data-ground="day"]') ? 1 : 0, where: el === navCta ? "nav" : el.closest("#buttons") ? "sheet" : "hero",
      flood: new Spring(0, 62, 15), hover: new Spring(0, 130, 22), press: new Spring(0, 420, 26), tx: new Spring(0, 160, 24), ty: new Spring(0, 160, 24),
    };
    dress(b);
    if (b.hold !== null) { b.flood.v = b.flood.to = b.hold; b.hover.v = b.hover.to = b.hold; el.classList.toggle("lit", !!b.hold); return b; }
    const on = (v) => { b.flood.to = b.hover.to = v; el.classList.toggle("lit", !!v); if (!v) b.press.to = 0; wake(); };
    el.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") on(1); });
    el.addEventListener("pointerleave", () => { if (!el.matches(":focus-visible")) on(0); });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); b.tx.to = (e.clientX - r.left) / r.width * 2 - 1; b.ty.to = (e.clientY - r.top) / r.height * 2 - 1; });
    el.addEventListener("pointerdown", () => { b.press.to = 1; on(1); b.press.to = 1; });
    for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, (e) => { b.press.to = 0; if (e.pointerType === "touch") setTimeout(() => on(0), 500); });
    el.addEventListener("focus", () => { if (el.matches(":focus-visible")) on(1); });
    el.addEventListener("blur", () => on(0));
    if (pick) el.addEventListener("click", () => choose(slot, KINDS[b.kind]));
    return b;
  });
  // Springs step once a frame, however many canvases draw the button.
  let frameNo = 0;
  function buttonDraw(b, dt, box, show = 1) {
    if (b.at !== frameNo) {
      b.at = frameNo;
      b.st = b.hold !== null ? [b.hold, b.hold * .6, b.el.dataset.press === undefined ? 0 : 1] : [clamp(b.flood.step(dt)), clamp(b.hover.step(dt)), b.press.step(dt)];
      b.tt = [b.tx.step(dt), b.ty.step(dt)];
    }
    return { card: [box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2], state: b.st, touch: b.tt, kind: b.kind, tint: b.tint, seed: b.seed, light: b.light, beadOn: b.where === "nav" ? 0 : 1, show };
  }

  function choose(slot, kind, quiet = false) {
    choice[slot] = kind;
    for (const b of buttons) {
      if (!b.pick && b.slot === slot && KINDS[b.kind] !== kind) { b.kind = KINDS.indexOf(kind); dress(b); if (!quiet && b.hold === null) { b.press.v = .85; b.press.to = 0; } }
      if (b.pick) b.el.setAttribute("aria-pressed", String(choice[b.slot] === KINDS[b.kind]));
    }
    for (const s of slots) $(`[data-now="${s}"]`).textContent = FINISH[choice[s]].name;
    if (quiet) return;
    heroStage.gl?.programs(["button" + KINDS.indexOf(kind)], heroStage.small).catch((e) => console.warn(e));
    try { localStorage.setItem(STORE, JSON.stringify(choice)); } catch { /* private mode */ }
    const u = new URL(location.href);
    for (const s of slots) choice[s] === DEFAULT[s] ? u.searchParams.delete(s) : u.searchParams.set(s, choice[s]);
    history.replaceState(null, "", u);
    wake();
  }
  $(".now .reset").addEventListener("click", () => { for (const s of slots) choose(s, DEFAULT[s]); });
  for (const s of slots) choose(s, choice[s], true);

  // ---- cards
  // Each icon is liquid metal that melts between two shapes, then pours into the finished piece.
  const SPEC = [
    { a: 0, b: 1, art: 8, half: .88, fit: 1.00, hue: [1.0, .66, .24] },
    { a: 2, b: 3, art: 9, half: .95, fit: 1.22, hue: [1.0, .38, .09] },
    { a: 4, b: 5, art: 10, half: .95, fit: 1.22, hue: [.22, .78, .80] },
    { a: 6, b: 7, art: 11, half: .62, fit: 1.42, hue: [1.0, .80, .48] },
  ];
  const cards = all(".card").map((el, i) => ({
    el, i, ...SPEC[i], open: new Spring(0, 135, 17), fin: new Spring(0, 34, 11.4), rx: new Spring(0, 110, 15), ry: new Spring(0, 110, 15),
    mx: new Spring(0, 130, 22), my: new Spring(0, 130, 22), rip: { x: 0, y: 0, at: -9 }, in: new Spring(0, 60, 12.5), glintAt: -9, landed: false,
  }));
  let active = -1;
  function setActive(i) {
    if (i === active) return;
    active = i;
    cards.forEach((c, j) => { c.open.to = c.fin.to = j === i ? 1 : 0; c.el.classList.toggle("open", j === i); if (j !== i) { c.rx.to = c.ry.to = c.mx.to = c.my.to = 0; } });
    wake();
  }
  const narrow = matchMedia("(max-width: 759px), (max-aspect-ratio: 19/20) and (max-width: 1100px)"), phone = () => narrow.matches;
  for (const c of cards) {
    c.el.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch" || phone()) return;
      const r = c.el.getBoundingClientRect(); c.rip = { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2, at: clock };
      setActive(c.i);
    });
    c.el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || phone()) return;
      const r = c.el.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width) * 2 - 1, y = clamp((e.clientY - r.top) / r.height) * 2 - 1;
      c.mx.to = x; c.my.to = y; c.ry.to = x * .135; c.rx.to = -y * .12;
    });
    c.el.addEventListener("pointerleave", () => { if (!phone() && !c.el.matches(":focus-visible")) setActive(-1); });
    c.el.addEventListener("focus", () => { if (c.el.matches(":focus-visible")) { slide.to = c.i; setActive(c.i); } });
    c.el.addEventListener("blur", () => { if (!phone()) setActive(-1); });
    c.el.addEventListener("click", (e) => {
      if (dragged) { e.preventDefault(); return; }
      if (active !== c.i) { e.preventDefault(); slide.to = c.i; if (!phone()) setActive(c.i); }
    });
    c.el.addEventListener("dragstart", (e) => e.preventDefault());
  }

  // Phones: the same cards as a deck you swipe. The middle one is the open one.
  const slide = new Spring(0, 120, 18);
  let drag = null, dragged = false, touched = false, hinted = false;
  deck.addEventListener("pointerdown", (e) => { if (!phone()) return; touched = true; drag = { x: e.clientX, from: slide.v, last: e.clientX, at: performance.now(), v: 0, id: e.pointerId }; dragged = false; });
  addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, now = performance.now();
    if (Math.abs(dx) > 7 && !dragged) { dragged = true; setActive(-1); }
    drag.v = mix(drag.v, (e.clientX - drag.last) / Math.max(1, now - drag.at), .4); drag.last = e.clientX; drag.at = now;
    if (dragged) { slide.v = slide.to = clamp(drag.from - dx / L.pitch, -.35, 3.35); slide.s = 0; }
    wake();
  });
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (dragged) slide.to = clamp(Math.round(slide.v - drag.v * 190 / L.pitch * 1.2), 0, 3);
    drag = null; setTimeout(() => { dragged = false; }, 0);
  });
  dots.forEach((d, i) => d.addEventListener("click", () => { touched = true; slide.to = i; wake(); }));

  // ---- the molten headline
  // The last line is drawn by the canvas from a distance field of the real glyphs, placed
  // where the browser laid them out. The DOM text stays, transparent, for reading and selecting.
  function edt(g, off, stride, n, f, v, z) {
    v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = g[off];
    for (let q = 1, k = 0, s = 0; q < n; q++) {
      f[q] = g[off + q * stride];
      const q2 = q * q;
      do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k], d = q - r; g[off + q * stride] = f[r] + d * d; }
  }
  function distance(px, w, h, scale) { // signed, + inside, in CSS pixels
    const n = w * h, outer = new Float64Array(n), inner = new Float64Array(n), m = Math.max(w, h) + 1;
    const f = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1);
    for (let i = 0; i < n; i++) {
      const a = px[i * 4 + 3] / 255;
      if (a >= 1) { outer[i] = 0; inner[i] = 1e20; } else if (a <= 0) { outer[i] = 1e20; inner[i] = 0; } else { const d = .5 - a; outer[i] = d > 0 ? d * d : 0; inner[i] = d < 0 ? d * d : 0; }
    }
    for (const g of [outer, inner]) { for (let x = 0; x < w; x++) edt(g, x, w, h, f, v, z); for (let y = 0; y < h; y++) edt(g, y * w, 1, w, f, v, z); }
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = (Math.sqrt(inner[i]) - Math.sqrt(outer[i])) / scale;
    return out;
  }
  function buildType() {
    const g = heroStage.gl; if (!g || !molten) return;
    const b = $("b", molten), node = b.firstChild, cs = getComputedStyle(b), size = parseFloat(cs.fontSize), S = 2;
    const br = b.getBoundingClientRect(), probe = document.createElement("i");
    probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"; b.append(probe);
    const base = probe.getBoundingClientRect().top - br.top; probe.remove();
    const pad = Math.ceil(size * .32), W = Math.ceil((br.width + pad * 2) * S), H = Math.ceil((br.height + pad * 2) * S);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.font = `${cs.fontWeight} ${size * S}px ${cs.fontFamily}`; cx.fillStyle = "#fff"; cx.textBaseline = "alphabetic";
    const r = document.createRange(), text = node.textContent;
    for (let i = 0; i < text.length; i++) {
      r.setStart(node, i); r.setEnd(node, i + 1);
      cx.fillText(text[i].toUpperCase(), (r.getBoundingClientRect().left - br.left + pad) * S, (base + pad) * S);
    }
    const capH = cx.measureText("R").actualBoundingBoxAscent / S;
    g.glyphs("glyphs", distance(cx.getImageData(0, 0, W, H).data, W, H, S), W, H);
    // where the box sits once the copy is at rest
    const sr = molten.getBoundingClientRect(), off = new DOMMatrix(getComputedStyle(copy).transform), top = stageEl.getBoundingClientRect().top;
    L.type = { x: sr.left - off.e - pad, y: sr.top - top - off.f - pad, w: W / S, h: H / S, size, cap: [(pad + base - capH) / (H / S), (pad + base) / (H / S)] };
  }

  // ---- layout, measured once per resize
  let L = { pitch: 260 };
  function measure() {
    const w = stageEl.clientWidth, h = stageEl.clientHeight, small = phone();
    const off = new DOMMatrix(getComputedStyle(copy).transform);
    const top = stageEl.getBoundingClientRect().top;
    const local = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - off.e, y: r.top - top - off.f, w: r.width, h: r.height }; };
    const cta = local($(".btn", copy)), gut = copy.offsetLeft;
    const headline = Math.max(...all("h1 b").map((b) => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().right - off.e; }));
    L = { w, h, small, cta, gut, headline, type: L.type };
    L.words = cards.map((c) => { const r = $(".words", c.el); return r.offsetHeight + parseFloat(getComputedStyle(r).bottom); });
    if (small) {
      L.cw = Math.min(w * .70, 300); L.ch = clamp(h * .185, 122, 164); L.pitch = L.cw + 12; L.by = h - Math.max(18, h * .03) - 18;
      const cardTop = L.by - L.ch, t0 = cta.y + cta.h - h * .012, ah = (cardTop - t0) + L.ch * .95, aw = Math.max(ah / .9007, w * 1.06);
      L.art = { w: Math.min(aw, w * 1.42) }; L.art.h = L.art.w * .9007; L.art.x = w / 2 - L.art.w * .535; L.art.y = Math.max(t0, cardTop + L.ch * .95 - L.art.h);
      L.unit = L.ch;
    } else {
      L.gap = clamp(w * .011, 12, 20); L.ch = clamp(h * .205, 138, 214); L.by = h - clamp(h * .036, 20, 46);
      const ah = h * .862, aw = ah * 2.0967;
      L.art = { h: ah, w: aw, x: Math.max(w - aw * .93, headline * .985 - aw * .388), y: h * .118 };
      L.unit = L.ch;
    }
    // The sheet's canvas is the size of the window and sticks while the sheet scrolls past.
    const s = sheet.getBoundingClientRect();
    L.sheetY = s.top + scrollY; L.sheet = { w: sheet.clientWidth, h: sheet.offsetHeight, vh: sheetCanvas.clientHeight };
    const grounds = all(".finish, .panel");
    L.panels = grounds.flatMap((p) => { const r = p.getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.width, r.height]; });
    L.grounds = grounds.flatMap((p, i) => [["night", "art", "day"].indexOf(p.dataset.ground), i + 1]);
    for (const b of buttons) if (b.where === "sheet") { const r = b.el.getBoundingClientRect(); b.box = { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; }
    const n = navCta.getBoundingClientRect(); L.nav = { x: n.left, y: n.top, w: n.width, h: n.height };
    navCanvas.width = Math.round(n.width * 2); navCanvas.height = Math.round(n.height * 2);
    if (heroStage.ready) buildType();
    wake();
  }

  const turn = (rx, ry) => { // rotateX(rx) rotateY(ry), column-major, CSS axes
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry);
    return [c, b * d, -a * d, 0, a, b, d, -b * c, a * c];
  };
  const spinZ = (m, r) => { const c = Math.cos(r), s = Math.sin(r); return [m[0] * c + m[3] * s, m[1] * c + m[4] * s, m[2] * c + m[5] * s, m[3] * c - m[0] * s, m[4] * c - m[1] * s, m[5] * c - m[2] * s, m[6], m[7], m[8]]; };

  // ---- the loop
  const heroStage = {}, sheetStage = {};
  let clock = 0, last = 0, raf = 0, idle = 0, born = null, typeAt = null;
  const aim = { x: 0, y: 0 }, par = { x: 0, y: 0 }, lamp = { x: 0, y: 0, tx: 0, ty: 0, on: 0, to: 0 };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1;
    if (lamp.on < .02) { lamp.x = e.clientX; lamp.y = e.clientY; }
    lamp.tx = e.clientX; lamp.ty = e.clientY; lamp.to = 1;
  }, { passive: true });
  root.addEventListener("pointerleave", () => { lamp.to = 0; });
  // Android tilts the picture with the phone. iOS would ask permission first, so it is left still.
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission !== "function") {
    addEventListener("deviceorientation", (e) => {
      if (e.gamma === null || !phone() || calm.matches) return;
      aim.x = clamp(e.gamma / 28, -1, 1); aim.y = clamp((e.beta - 50) / 28, -1, 1);
    });
  }

  function cycle(i) { // 0 = first shape, 1 = second, with the melt between them
    if (calm.matches) return { m: 0, melt: 0, turns: 0 };
    const T = 9.6, p = ((clock + 5 + i * 2.4) % T) / T, n = Math.floor((clock + 5 + i * 2.4) / T);
    const up = ss(.34, .49, p), down = ss(.84, .99, p), x = p < .6 ? clamp((p - .34) / .15) : clamp((p - .84) / .15);
    return { m: up - down, melt: Math.sin(Math.PI * x) ** .8 || 0, turns: n * 2 + up + down };
  }

  function drawHero(dt) {
    const g = heroStage.gl, { w, h, small } = L, t = calm.matches ? 4.2 : clock;
    const e = clamp(scrollY / (h * .92)), leave = calm.matches ? 0 : 1;
    const age = born === null ? 0 : calm.matches ? 99 : clock - born; // no entrance when motion is reduced
    const k = 1 - Math.exp(-dt * 4.5); par.x += (aim.x - par.x) * k; par.y += (aim.y - par.y) * k;
    const lampV = [lamp.x, lamp.y, small || calm.matches ? 0 : lamp.on * .9];
    // Scrolling moves the camera in, never across: the picture always overfills the frame.
    const z = 1 + leave * .13 * ss(0, 1, e) + (calm.matches ? 0 : .035 * (1 - ss(0, 2.2, age))), ax = w * .60, ay = h * .52;
    const A = L.art, rect = [ax + (A.x - ax) * z, ay + (A.y - ay) * z, A.w * z, A.h * z];
    const gone = leave * ss(.12, .58, e), lift = -h * .10 * leave * e;
    copy.style.transform = `translate3d(0,${lift.toFixed(2)}px,0)`; copy.style.opacity = (1 - gone).toFixed(3);
    copy.style.visibility = gone > .99 ? "hidden" : "";

    // the headline's last word turns molten once it has arrived
    const type = [];
    if (L.type && g.tex.glyphs && g.prog.type) {
      if (typeAt === null && age > (calm.matches ? 0 : 1.55)) { typeAt = clock; molten.classList.add("molten"); }
      if (typeAt !== null) {
        const T = L.type;
        type.push({ box: [T.x, T.y + lift, T.w, T.h], cap: T.cap, size: T.size, heat: calm.matches ? 1 : ss(0, 1.7, clock - typeAt), lamp: lampV, show: 1 - gone });
      }
    }

    // cards
    const open = cards.map((c) => c.open.step(dt));
    const slots_ = [];
    if (small) {
      slide.step(dt);
      // once, after the entrance, the deck shows that it moves
      if (!hinted && !touched && age > 2.7 && !calm.matches) { hinted = true; slide.to = .24; setTimeout(() => { if (!touched) slide.to = 0; }, 360); }
      if (!drag && !dragged && age > 1.4 && Math.abs(slide.v - slide.to) < .12) setActive(clamp(Math.round(slide.to), 0, 3));
      cards.forEach((c, i) => {
        const d = i - slide.v, far = clamp(Math.abs(d)), s = 1 - .10 * far;
        slots_.push({ w: L.cw * s, h: L.ch * s, x: w / 2 + d * L.pitch - Math.sign(d) * far * 4, b: L.by - L.ch * .05 * far, ry: clamp(d, -1, 1) * -.34 });
      });
      dots.forEach((d, i) => { const n = 1 - clamp(Math.abs(i - slide.v)); d.style.width = (6 + 16 * n).toFixed(1) + "px"; d.style.opacity = (.34 + .66 * n).toFixed(2); });
    } else {
      const room = w - L.gut * 2 - L.gap * 3, sum = open.reduce((a, b) => a + 1 + .46 * b, 0); let x = L.gut;
      cards.forEach((c, i) => { const cw = room * (1 + .46 * open[i]) / sum; slots_.push({ w: cw, h: L.ch * (1 + .22 * open[i]), x: x + cw / 2, b: L.by, ry: 0 }); x += cw + L.gap; });
    }
    const eye = 1100, glass = [], pieces = [], hazeAt = [w / 2, h, 1, 0], hue = [0, 0, 0];
    cards.forEach((c, i) => {
      const s = slots_[i], fin = c.fin.step(dt), f = clamp(fin), o = clamp(open[i], 0, 1.2);
      if (born !== null && age > .25 + i * .11) c.in.to = 1;
      const rise = c.in.step(dt), sink = leave * ss(.06 + i * .035, .46 + i * .035, e), show = clamp(rise * 1.4) * (1 - sink);
      const cx = s.x, cy = s.b - s.h / 2 + (1 - rise) * h * .22 + sink * h * .16;
      const M = turn(c.rx.step(dt), c.ry.step(dt) + s.ry);
      c.mx.step(dt); c.my.step(dt);
      c.el.style.width = s.w + "px"; c.el.style.height = s.h + "px"; c.el.style.opacity = show.toFixed(3);
      c.el.style.visibility = show < .01 ? "hidden" : "";
      c.el.style.transform = `translate3d(${cx - s.w / 2}px,${cy - s.h / 2}px,0) perspective(${eye}px) matrix3d(${M[0]},${M[1]},${M[2]},0,${M[3]},${M[4]},${M[5]},0,${M[6]},${M[7]},${M[8]},0,0,0,0,1)`;

      // the piece: rests at the card's shoulder, opens out of its top
      const cyc = cycle(i), S0 = L.unit * .44;
      const textTop = s.h / 2 - L.words[i];
      let S1 = L.unit * .70 * c.fit;
      if (small) S1 = Math.min(L.unit * .53 * Math.min(c.fit, 1.3), s.w * .40);
      else if (i === 0) S1 = Math.min(S1, (cy + textTop - (L.cta.y + L.cta.h) - 30) / 2 / c.half);
      else S1 = Math.min(S1, room4(s, c));
      const S = mix(S0, S1, f), bob = calm.matches ? 0 : Math.sin(clock * 1.1 + i * 1.6) * L.unit * .016;
      const lx = mix(s.w / 2 - S0 * 1.02, 0, ss(0, 1, f)), ly = mix(-s.h / 2 + S0 * .46, textTop - 4 - S1 * c.half, f) + bob;
      const depth = 46 * f, q = [M[0] * lx + M[3] * ly + M[6] * depth, M[1] * lx + M[4] * ly + M[7] * depth, M[2] * lx + M[5] * ly + M[8] * depth], pk = eye / (eye - q[2]);
      const ox = cx + q[0] * pk, oy = cy + q[1] * pk;
      const pour = Math.sin(Math.PI * clamp(f)), hatch = 1 - clamp((rise - .3) * 1.5);
      const sway = calm.matches ? .3 : .40 * Math.sin(clock * .62 + i * 1.3), lean = calm.matches ? 0 : .10 * Math.sin(clock * .47 + i);
      const yaw = mix(sway + cyc.turns * Math.PI * 2, Math.round(cyc.turns) * Math.PI * 2, f) + fin * Math.PI * 2 + c.ry.v * 1.7 + s.ry * .8;
      let R = turn(mix(lean, 0, f) + c.rx.v * 1.7, yaw); R = spinZ(R, mix(calm.matches ? 0 : .05 * Math.sin(clock * .8 + i), 0, f));
      // leaving, the metal slumps back into a drop
      const blend = [cyc.m, Math.min(1, Math.max(cyc.melt * (1 - f), pour, hatch, sink * 1.15)), ss(.18, .72, f)], layer = [c.a, c.b, c.art];
      const since = clock - c.rip.at, ripple = [c.rip.x, c.rip.y, since * 420, since < 1.6 && !calm.matches ? Math.exp(-since * 2.6) : 0];
      if (fin > .9 && !c.landed) { c.landed = true; c.glintAt = clock; } else if (fin < .4) c.landed = false;
      const gl = clock - c.glintAt, glint = gl < 1.1 && !calm.matches ? gl * 3.6 - 1.9 : 9;
      const shared = { layer, blend, hue: c.hue, show };
      glass.push({ ...shared, card: [cx, cy, s.w / 2, s.h / 2], turn: M, eye, rip: ripple, touch: [c.mx.v, c.my.v], on: o > 1 ? 1 : o, seed: i * 2.1, obj: [lx, ly, S, 0], z: f, lamp: lampV });
      pieces.push({ ...shared, obj: [ox, oy, S * pk, 0], turn: R, fin: f, spin: (calm.matches ? 0 : clock * .42) + i, art: i, z: f, glint });
      const p = f * show; if (p > hazeAt[3]) { hazeAt[0] = ox; hazeAt[1] = oy; hazeAt[2] = L.unit * (small ? 1.5 : 2.2); hazeAt[3] = p * (small ? .6 : 1); hue.splice(0, 3, ...c.hue); }
    });
    glass.sort((a, b) => a.z - b.z); pieces.sort((a, b) => a.z - b.z);

    const btns = [];
    for (const b of buttons) {
      if (b.where === "hero") btns.push(buttonDraw(b, dt, { ...L.cta, y: L.cta.y + lift }, (1 - gone) * ss(.3, 1, age)));
      if (b.where === "nav") btns.push(buttonDraw(b, dt, L.nav));
    }
    const cover = L.sheetY - scrollY;
    g.render({
      t, drift: e * .22, clip: [0, 0, w, Math.min(h, cover + 40)], cards: glass, pieces, buttons: btns, type,
      scene: {
        field: "field", art: "art", letters: "letters", fx: "fx", rect, par: [par.x * (calm.matches ? 0 : 1), par.y * (calm.matches ? 0 : 1)],
        sun: small ? [.902, .4996, .05, 0] : [.693, .5289, .0221, 0], spark: small ? [.673, .504, .068, .547] : [.5811, .4288, .786, .3515],
        haze: hazeAt, hazeInk: hue, out_: leave * ss(.2, 1, e) * .86, phone: small ? 1 : 0, textw: small ? 1 : L.headline, floorY: small ? L.by - L.ch * .55 : h * .93,
        live: calm.matches ? 0 : 1, lettersOn: small ? 0 : 1, panels: 0, intro: age, lamp: lampV,
      },
    });
    nav(g, L.nav);
  }
  function room4(s, c) { return Math.min(s.w * .49, (s.b - L.h * .42) / 2 / c.half); }

  let lastShift = null;
  function drawSheet(dt) {
    // where the sticky canvas is, and how far the sheet has moved under it
    const top = L.sheetY - scrollY, vh = L.sheet.vh, ct = Math.min(Math.max(top, 0), top + L.sheet.h - vh), dy = top - ct, btns = [];
    for (const b of buttons) if (b.where === "sheet") { const y = b.box.y + dy; if (y + b.box.h > -60 && y < vh + 60) btns.push(buttonDraw(b, dt, { ...b.box, y })); }
    // the menu's button last, so nothing scrolling underneath is drawn over it before it is copied out
    const navB = buttons.find((b) => b.where === "nav");
    if (top < L.nav.y - 10) btns.push(buttonDraw(navB, dt, { ...L.nav, y: L.nav.y - ct }));
    const panel = L.panels.map((v, i) => (i % 4 === 1 ? v + dy : v)), y0 = Math.max(0, -ct);
    sheetStage.gl.render({
      t: calm.matches ? 4.2 : clock, buttons: btns, every: 3, force: dy !== lastShift, clip: [0, y0, L.sheet.w, Math.min(vh, innerHeight - ct) - y0],
      scene: { field: "field", art: "art", fx: "fx", letters: "letters", panels: L.panels.length / 4, panel, ground: L.grounds, rect: [0, 0, 1, 1], live: 1, intro: 99, lamp: [lamp.x, lamp.y - ct, calm.matches ? 0 : lamp.on * .9] },
    });
    lastShift = dy;
    if (top < L.nav.y - 10) nav(sheetStage.gl, { ...L.nav, y: L.nav.y - ct });
  }
  // The menu floats above the canvas, so its button is copied out of the finished frame.
  function nav(g, r) { const d = g.dpr; navCtx.drawImage(g.canvas, r.x * d, r.y * d, r.w * d, r.h * d, 0, 0, navCanvas.width, navCanvas.height); }

  // Never below one canvas pixel per screen pixel on a 1x display; steps down from 2x only if a device struggles.
  const floor = () => Math.min(devicePixelRatio || 1, phone() ? 1.5 : 1.25);
  let pace = 16;
  const gaps = [];
  function fit(s, w, h) {
    const want = Math.min(devicePixelRatio || 1, 2), cap = Math.sqrt(3.6e6 / (w * h));
    s.limit = Math.min(s.limit || 9, Math.max(Math.min(want, cap), Math.min(1, want)));
    s.gl.resize(w, h, s.limit);
  }
  function tick(now) {
    raf = 0;
    const gap = Math.max(0, now - last), dt = Math.min(.05, gap / 1000); pace += (Math.min(gap, 200) - pace) * .05; last = now; // a frame can be stamped before wake() ran
    clock += dt; frameNo++;
    const kl = 1 - Math.exp(-dt * 10); lamp.x += (lamp.tx - lamp.x) * kl; lamp.y += (lamp.ty - lamp.y) * kl; lamp.on += (lamp.to - lamp.on) * (1 - Math.exp(-dt * 3));
    const y = scrollY, seeHero = heroStage.ready && y < hero.offsetHeight - 40, top = L.sheetY, seeSheet = sheetStage.ready && y + innerHeight > top && y < top + L.sheet.h;
    // Resizing clears the canvas, so a step down in resolution happens before this frame is drawn, never after.
    // The entrance is not judged: start-up work makes those frames slow on any device.
    // It goes by the median of the last 90 frames, so a one-off stall (a decode, a compile) never costs resolution.
    if (born !== null && clock - born > 4.5 && seeHero && gaps.push(gap) >= 90) {
      const median = gaps.sort((a, b) => a - b)[45]; gaps.length = 0;
      if (median > 21 && heroStage.limit > floor()) { heroStage.limit = Math.max(floor(), heroStage.limit * .86); fit(heroStage, L.w, L.h); }
    }
    if (seeHero) drawHero(dt);
    if (seeSheet) drawSheet(dt);
    if (calm.matches ? idle-- > 0 : !document.hidden) raf = requestAnimationFrame(tick);
  }
  function wake() { idle = 12; if (!raf && heroStage.ready) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", wake);
  calm.addEventListener("change", wake);

  const allButtons = KINDS.map((_, i) => "button" + i);
  async function start() {
    await document.fonts.ready;
    measure();
    const P = window.wcMoltenPack, small = phone(), { Stage } = window.wcMolten;
    try {
      const g = heroStage.gl = new Stage($(".stage .gl"));
      g.onlost = () => root.classList.remove("gl-on");
      const mine = [...new Set(slots.map((s) => "button" + KINDS.indexOf(choice[s])))];
      await Promise.all([
        g.programs(["field", "scene", "copy", "card", "piece", "type", ...mine], small), g.texture("art", small ? P["coast-phone"] : P.coast),
        g.texture("letters", P.letters), g.texture("fx", small ? P["fx-phone"] : P.fx), g.metal(P.fields, P.works),
      ]);
      fit(heroStage, L.w, L.h); heroStage.ready = true; heroStage.small = small; buildType();
      clock = 0; born = 0; wake(); requestAnimationFrame(() => root.classList.add("gl-on"));
    } catch (err) { console.warn("Molten: showing the still version.", err); fallback(); return; }
    // Everything else waits until the entrance has played, or until the reader scrolls towards it,
    // so compiling never stalls the first seconds.
    let later = false;
    const rest = async () => {
      if (later) return; later = true; removeEventListener("scroll", early);
      try { // the button sheet has its own canvas so it scrolls with the page
        const s = sheetStage.gl = new Stage(sheetCanvas);
        await Promise.all([s.programs(["field", "scene", "copy", ...allButtons], small), s.texture("art", P.coast), s.texture("letters", P.letters), s.texture("fx", P.fx)]);
        fit(sheetStage, L.sheet.w, L.sheet.vh); sheetStage.ready = true; wake();
      } catch (err) { console.warn(err); }
    };
    const early = () => { if (scrollY > innerHeight * .25) rest(); };
    addEventListener("scroll", early, { passive: true });
    setTimeout(rest, calm.matches ? 300 : 4200);
  }
  function fallback() {
    root.classList.remove("js");
    const { w, gut, gap = 12, ch, by } = L, cw = phone() ? (w - gut * 2 - gap) / 2 : (w - gut * 2 - gap * 3) / 4;
    cards.forEach((c, i) => { const col = phone() ? i % 2 : i, row = phone() ? i >> 1 : 0, hh = phone() ? 84 : ch;
      Object.assign(c.el.style, { width: cw + "px", height: hh + "px", transform: `translate(${gut + col * (cw + gap)}px,${by - hh - (phone() ? (1 - row) * (hh + gap) : 0)}px)` }); });
  }
  let pending;
  addEventListener("resize", () => {
    clearTimeout(pending);
    pending = setTimeout(async () => {
      measure();
      if (!heroStage.ready) return;
      if (heroStage.small !== phone()) { // the phone has its own drawing
        const P = window.wcMoltenPack; heroStage.small = phone();
        await heroStage.gl.texture("art", phone() ? P["coast-phone"] : P.coast); await heroStage.gl.texture("fx", phone() ? P["fx-phone"] : P.fx);
        setActive(-1);
      }
      heroStage.limit = sheetStage.limit = 9; fit(heroStage, L.w, L.h); if (sheetStage.ready) fit(sheetStage, L.sheet.w, L.sheet.vh);
    }, 120);
  });
  // For screenshots: ?open=1 holds a card open, __molten.seek(t) jumps the clock.
  window.__molten = { open: setActive, choose, seek: (v) => { clock = v; wake(); }, get pace() { return pace; }, get dpr() { return heroStage.gl?.dpr; }, buttons, slide, lamp };
  start().then(() => { if (query.has("open")) setTimeout(() => setActive(+query.get("open")), 900); });
})();
