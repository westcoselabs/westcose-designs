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

  // ---- the button sheet
  const KINDS = ["ember", "glass", "chrome"];
  const label = { ember: "View our work", glass: "Start a Project", chrome: "See all services" };
  const site = "http://localhost:3000", href = { ember: "/portfolio/", glass: "/start-a-project/", chrome: "/services/" };
  for (const panel of all(".panel")) panel.innerHTML = KINDS.map((k) => `<a class="btn" data-kind="${k}" href="${site + href[k]}"><span>${label[k]}</span></a>`).join("");
  $(".states").innerHTML = [["Rest", 0], ["Hover", 1], ["Pressed", 1], ["Keyboard focus", 1]].map(([name, v], i) =>
    `<div><p>${name}</p>${KINDS.map((k) => `<a class="btn" inert data-kind="${k}" data-hold="${v}" ${i === 3 ? "data-focus" : i === 2 ? "data-press" : ""}><span>${label[k]}</span></a>`).join("")}</div>`).join("");

  const hero = $("#hero"), stageEl = $(".stage"), copy = $(".copy"), deck = $(".deck"), sheet = $("#buttons"), navCta = $(".nav-cta");
  const navCanvas = $("canvas", navCta), navCtx = navCanvas.getContext("2d");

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
  const buttons = all(".btn").map((el, i) => {
    const b = {
      el, kind: KINDS.indexOf(el.dataset.kind), hold: el.dataset.hold === undefined ? null : +el.dataset.hold, seed: i * 1.7,
      light: el.closest('[data-ground="day"]') ? 1 : 0, where: el === navCta ? "nav" : el.closest("#buttons") ? "sheet" : "hero",
      flood: new Spring(0, 62, 15), hover: new Spring(0, 130, 22), press: new Spring(0, 420, 26), tx: new Spring(0, 160, 24), ty: new Spring(0, 160, 24),
    };
    if (b.hold !== null) { b.flood.v = b.flood.to = b.hold; b.hover.v = b.hover.to = b.hold; return b; }
    const on = (v) => { b.flood.to = b.hover.to = v; el.classList.toggle("lit", !!v); if (!v) b.press.to = 0; wake(); };
    el.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") on(1); });
    el.addEventListener("pointerleave", () => { if (!el.matches(":focus-visible")) on(0); });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); b.tx.to = (e.clientX - r.left) / r.width * 2 - 1; b.ty.to = (e.clientY - r.top) / r.height * 2 - 1; });
    el.addEventListener("pointerdown", () => { b.press.to = 1; on(1); b.press.to = 1; });
    for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, (e) => { b.press.to = 0; if (e.pointerType === "touch") setTimeout(() => on(0), 500); });
    el.addEventListener("focus", () => { if (el.matches(":focus-visible")) on(1); });
    el.addEventListener("blur", () => on(0));
    return b;
  });
  function buttonDraw(b, dt, box, show = 1) {
    const st = b.hold !== null ? [b.hold, b.hold * .6, b.el.dataset.press === undefined ? 0 : 1] : [clamp(b.flood.step(dt)), clamp(b.hover.step(dt)), b.press.step(dt)];
    return { card: [box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2], state: st, touch: [b.tx.step(dt), b.ty.step(dt)], kind: b.kind, seed: b.seed, light: b.light, show };
  }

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
    mx: new Spring(0, 130, 22), my: new Spring(0, 130, 22), rip: { x: 0, y: 0, at: -9 }, in: new Spring(0, 60, 12.5),
  }));
  let active = -1, focusLock = false;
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
  let drag = null, dragged = false;
  deck.addEventListener("pointerdown", (e) => { if (!phone()) return; drag = { x: e.clientX, from: slide.v, last: e.clientX, at: performance.now(), v: 0, id: e.pointerId }; dragged = false; });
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

  // ---- layout, measured once per resize
  let L = { pitch: 260 };
  function measure() {
    const w = stageEl.clientWidth, h = stageEl.clientHeight, small = phone();
    const base = copy.getBoundingClientRect(), off = new DOMMatrix(getComputedStyle(copy).transform);
    const top = stageEl.getBoundingClientRect().top;
    const local = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - off.e, y: r.top - top - off.f, w: r.width, h: r.height }; };
    const cta = local($(".btn", copy)), gut = copy.offsetLeft;
    const headline = Math.max(...all("h1 b").map((b) => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().right - off.e; }));
    L = { w, h, small, cta, gut, headline, safe: parseFloat(getComputedStyle(root).getPropertyValue("--sab")) || 0 };
    L.words = cards.map((c) => { const r = $(".words", c.el); return r.offsetHeight + parseFloat(getComputedStyle(r).bottom); });
    if (small) {
      L.cw = Math.min(w * .70, 300); L.ch = clamp(h * .185, 122, 164); L.pitch = L.cw + 12; L.by = h - Math.max(18, h * .03);
      const cardTop = L.by - L.ch, t0 = cta.y + cta.h - h * .012, ah = (cardTop - t0) + L.ch * .95, aw = Math.max(ah / .9007, w * 1.06);
      L.art = { w: Math.min(aw, w * 1.42), }; L.art.h = L.art.w * .9007; L.art.x = w / 2 - L.art.w * .535; L.art.y = Math.max(t0, cardTop + L.ch * .95 - L.art.h);
      L.unit = L.ch;
    } else {
      L.gap = clamp(w * .011, 12, 20); L.ch = clamp(h * .205, 138, 214); L.by = h - clamp(h * .036, 20, 46);
      const ah = h * .862, aw = ah * 2.0967;
      L.art = { h: ah, w: aw, x: Math.max(w - aw * .93, headline * .985 - aw * .388), y: h * .118 };
      L.unit = L.ch;
    }
    const s = sheet.getBoundingClientRect();
    L.sheet = { w: sheet.clientWidth, h: sheet.clientHeight };
    L.panels = all(".panel").flatMap((p) => { const r = p.getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.width, r.height]; });
    for (const b of buttons) if (b.where === "sheet") { const r = b.el.getBoundingClientRect(); b.box = { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; }
    const n = navCta.getBoundingClientRect(); L.nav = { x: n.left, y: n.top, w: n.width, h: n.height };
    navCanvas.width = Math.round(n.width * 2); navCanvas.height = Math.round(n.height * 2);
    wake();
  }

  const turn = (rx, ry) => { // rotateX(rx) rotateY(ry), column-major, CSS axes
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry);
    return [c, b * d, -a * d, 0, a, b, d, -b * c, a * c];
  };
  const spinZ = (m, r) => { const c = Math.cos(r), s = Math.sin(r); return [m[0] * c + m[3] * s, m[1] * c + m[4] * s, m[2] * c + m[5] * s, m[3] * c - m[0] * s, m[4] * c - m[1] * s, m[5] * c - m[2] * s, m[6], m[7], m[8]]; };

  // ---- the loop
  const heroStage = {}, sheetStage = {};
  let clock = 0, last = 0, raf = 0, idle = 0, born = null;
  const aim = { x: 0, y: 0 }, par = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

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
    // Scrolling moves the camera in, never across: the picture always overfills the frame.
    const z = 1 + leave * .13 * ss(0, 1, e) + (calm.matches ? 0 : .035 * (1 - ss(0, 2.2, age))), ax = w * .60, ay = h * .52;
    const A = L.art, rect = [ax + (A.x - ax) * z, ay + (A.y - ay) * z, A.w * z, A.h * z];
    const gone = leave * ss(.12, .58, e);
    copy.style.transform = `translate3d(0,${(-h * .10 * leave * e).toFixed(2)}px,0)`; copy.style.opacity = (1 - gone).toFixed(3);
    copy.style.visibility = gone > .99 ? "hidden" : "";

    // cards
    const open = cards.map((c) => c.open.step(dt));
    const slots = [];
    if (small) {
      slide.step(dt);
      if (!drag && !dragged && age > 1.4 && Math.abs(slide.v - slide.to) < .12) setActive(Math.round(slide.to));
      cards.forEach((c, i) => {
        const d = i - slide.v, far = clamp(Math.abs(d)), s = 1 - .10 * far;
        slots.push({ w: L.cw * s, h: L.ch * (s + .0 * open[i]), x: w / 2 + d * L.pitch - Math.sign(d) * far * 4, b: L.by - L.ch * .05 * far, ry: clamp(d, -1, 1) * -.34 });
      });
    } else {
      const room = w - L.gut * 2 - L.gap * 3, sum = open.reduce((a, b) => a + 1 + .46 * b, 0); let x = L.gut;
      cards.forEach((c, i) => { const cw = room * (1 + .46 * open[i]) / sum; slots.push({ w: cw, h: L.ch * (1 + .22 * open[i]), x: x + cw / 2, b: L.by, ry: 0 }); x += cw + L.gap; });
    }
    const eye = 1100, glass = [], pieces = [], hazeAt = [w / 2, h, 1, 0], hue = [0, 0, 0];
    cards.forEach((c, i) => {
      const s = slots[i], fin = c.fin.step(dt), f = clamp(fin), o = clamp(open[i], 0, 1.2);
      if (born !== null && age > .25 + i * .11) c.in.to = 1;
      const rise = c.in.step(dt), sink = leave * ss(.06 + i * .035, .46 + i * .035, e), show = clamp(rise * 1.4) * (1 - sink);
      const cx = s.x, cy = s.b - s.h / 2 + (1 - rise) * h * .22 + sink * h * .16;
      const M = turn(c.rx.step(dt), c.ry.step(dt) + s.ry);
      c.mx.step(dt); c.my.step(dt);
      c.el.style.width = s.w + "px"; c.el.style.height = s.h + "px"; c.el.style.opacity = show.toFixed(3);
      c.el.style.visibility = show < .01 ? "hidden" : "";
      c.el.style.transform = `translate3d(${cx - s.w / 2}px,${cy - s.h / 2}px,0) perspective(${eye}px) matrix3d(${M[0]},${M[1]},${M[2]},0,${M[3]},${M[4]},${M[5]},0,${M[6]},${M[7]},${M[8]},0,0,0,0,1)`;

      // the piece: rests at the card's shoulder, opens out of its top
      const cyc = cycle(i), S0 = L.unit * (small ? .44 : .44);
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
      const blend = [cyc.m, Math.max(cyc.melt * (1 - f), pour, hatch), ss(.18, .72, f)], layer = [c.a, c.b, c.art];
      const since = clock - c.rip.at, ripple = [c.rip.x, c.rip.y, since * 420, since < 1.6 && !calm.matches ? Math.exp(-since * 2.6) : 0];
      const shared = { layer, blend, hue: c.hue, show };
      glass.push({ ...shared, card: [cx, cy, s.w / 2, s.h / 2], turn: M, eye, rip: ripple, touch: [c.mx.v, c.my.v], on: o > 1 ? 1 : o, seed: i * 2.1, obj: [lx, ly, S, 0], z: f });
      pieces.push({ ...shared, obj: [ox, oy, S * pk, 0], turn: R, fin: f, spin: (calm.matches ? 0 : clock * .42) + i, art: i, z: f });
      const p = f * show; if (p > hazeAt[3]) { hazeAt[0] = ox; hazeAt[1] = oy; hazeAt[2] = L.unit * (small ? 1.5 : 2.2); hazeAt[3] = p * (small ? .6 : 1); hue.splice(0, 3, ...c.hue); }
    });
    glass.sort((a, b) => a.z - b.z); pieces.sort((a, b) => a.z - b.z);

    const btns = [];
    for (const b of buttons) {
      if (b.where === "hero") btns.push(buttonDraw(b, dt, { ...L.cta, y: L.cta.y - h * .10 * leave * e }, (1 - gone) * ss(.3, 1, age)));
      if (b.where === "nav") btns.push(buttonDraw(b, dt, L.nav));
    }
    const cover = sheet.getBoundingClientRect().top;
    g.render({
      t, drift: e * .22, clip: [0, 0, w, Math.min(h, cover + 40)], cards: glass, pieces, buttons: btns,
      scene: {
        field: "field", art: "art", letters: "letters", fx: "fx", rect, par: [par.x * (calm.matches ? 0 : 1), par.y * (calm.matches ? 0 : 1)],
        sun: small ? [.902, .4996, .05, 0] : [.693, .5289, .0221, 0], spark: small ? [.673, .504, .068, .547] : [.5811, .4288, .786, .3515],
        haze: hazeAt, hazeInk: hue, out_: leave * ss(.2, 1, e) * .86, phone: small ? 1 : 0, textw: small ? 1 : L.headline, floorY: small ? L.by - L.ch * .55 : h * .93,
        live: calm.matches ? 0 : 1, lettersOn: small ? 0 : 1, panels: 0,
      },
    });
    nav(g, L.nav);
  }
  function room4(s, c) { return Math.min(s.w * .49, (s.b - L.h * .42) / 2 / c.half); }

  function drawSheet(dt) {
    const top = sheet.getBoundingClientRect().top, btns = [];
    for (const b of buttons) {
      if (b.where === "sheet") btns.push(buttonDraw(b, dt, b.box));
      if (b.where === "nav" && top < L.nav.y - 10) btns.push(buttonDraw(b, dt, { ...L.nav, y: L.nav.y - top }));
    }
    sheetStage.gl.render({ t: calm.matches ? 4.2 : clock, buttons: btns, every: 3, clip: [0, -top, L.sheet.w, innerHeight], scene: { field: "field", art: "art", fx: "fx", letters: "letters", panels: 3, panel: L.panels, rect: [0, 0, 1, 1], live: 1 } });
    if (top < L.nav.y - 10) nav(sheetStage.gl, { ...L.nav, y: L.nav.y - top });
  }
  // The menu floats above the canvas, so its button is copied out of the finished frame.
  function nav(g, r) { const d = g.dpr; navCtx.drawImage(g.canvas, r.x * d, r.y * d, r.w * d, r.h * d, 0, 0, navCanvas.width, navCanvas.height); }

  // Never below one canvas pixel per screen pixel on a 1x display; steps down from 2x only if a device struggles.
  const floor = () => Math.min(devicePixelRatio || 1, phone() ? 1.5 : 1.25);
  let pace = 16, frames = 0;
  function fit(s, w, h) {
    const want = Math.min(devicePixelRatio || 1, 2), cap = Math.sqrt(3.6e6 / (w * h));
    s.limit = Math.min(s.limit || 9, Math.max(Math.min(want, cap), Math.min(1, want)));
    s.gl.resize(w, h, s.limit);
  }
  function tick(now) {
    raf = 0;
    const gap = Math.max(0, now - last), dt = Math.min(.05, gap / 1000); pace += (Math.min(gap, 200) - pace) * .05; last = now; // a frame can be stamped before wake() ran
    clock += dt;
    const y = scrollY, seeHero = heroStage.ready && y < hero.offsetHeight - 40, top = sheet.offsetTop, seeSheet = sheetStage.ready && y + innerHeight > top && y < top + sheet.offsetHeight;
    if (seeHero) drawHero(dt);
    if (seeSheet) drawSheet(dt);
    if (++frames > 90 && pace > 27 && seeHero && heroStage.limit > floor()) { heroStage.limit = Math.max(floor(), heroStage.limit * .86); fit(heroStage, L.w, L.h); frames = 0; pace = 16; }
    if (calm.matches ? idle-- > 0 : !document.hidden) raf = requestAnimationFrame(tick);
  }
  function wake() { idle = 12; if (!raf && heroStage.ready) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", wake);
  calm.addEventListener("change", wake);

  async function start() {
    await document.fonts.ready;
    measure();
    const P = window.wcMoltenPack, small = phone(), { Stage } = window.wcMolten;
    try {
      const g = heroStage.gl = new Stage($(".stage .gl"));
      g.onlost = () => root.classList.remove("gl-on");
      await Promise.all([
        g.programs(["field", "scene", "copy", "card", "piece", "button"], small), g.texture("art", small ? P["coast-phone"] : P.coast),
        g.texture("letters", P.letters), g.texture("fx", small ? P["fx-phone"] : P.fx), g.metal(P.fields, P.works),
      ]);
      fit(heroStage, L.w, L.h); heroStage.ready = true; heroStage.small = small;
      clock = 0; born = 0; wake(); requestAnimationFrame(() => root.classList.add("gl-on"));
    } catch (err) { console.warn("Molten: showing the still version.", err); fallback(); return; }
    // The button sheet has its own canvas so it scrolls with the page.
    try {
      const s = sheetStage.gl = new Stage($("#buttons .gl"));
      await Promise.all([s.programs(["field", "scene", "copy", "button"], small), s.texture("art", P.coast), s.texture("letters", P.letters), s.texture("fx", P.fx)]);
      fit(sheetStage, L.sheet.w, L.sheet.h); sheetStage.ready = true; wake();
    } catch (err) { console.warn(err); }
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
      heroStage.limit = sheetStage.limit = 9; fit(heroStage, L.w, L.h); if (sheetStage.ready) fit(sheetStage, L.sheet.w, L.sheet.h);
    }, 120);
  });
  // For screenshots: ?open=1 holds a card open, __molten.seek(t) jumps the clock.
  window.__molten = { open: setActive, seek: (v) => { clock = v; wake(); }, get pace() { return pace; }, get dpr() { return heroStage.gl?.dpr; }, buttons, slide };
  start().then(() => { if (query.has("open")) setTimeout(() => setActive(+query.get("open")), 900); });
})();
