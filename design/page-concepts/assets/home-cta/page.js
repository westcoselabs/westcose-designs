/* Daylight Glass: layout, springs and timing for the closing call to action.
 * engine.js only draws what this file hands it. */
(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (s, n = document) => n.querySelector(s), all = (s, n = document) => [...n.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 759px)"), phone = () => narrow.matches;
  const query = new URLSearchParams(location.search);
  root.classList.add("js");

  // The site's own menu glass, as it ships today.
  if (window.wcGlassSources) {
    const lens = document.createElement("script");
    lens.type = "text/plain"; lens.id = "wc-menu-shader"; lens.textContent = window.wcGlassSources.shaders["liquid-glass-2"];
    document.head.append(lens);
    document.head.append(Object.assign(document.createElement("script"), { src: "../../public/optics/menu-glass.js" }));
  }
  // The footer's tape, as on the site.
  const TAPE = ["Start a project", "Logos", "Identity systems", "Illustration", "Apparel graphics", "Websites", "Merch"];
  $(".foot .track").innerHTML = [0, 1].map(() => `<span>${[...TAPE, ...TAPE].map((w) => `${w}<i>✦</i>`).join("")}</span>`).join("");

  // ---- the ways in
  // Each icon is liquid chrome that melts between two shapes (layers in pack.js).
  // Start a Project is full of ember; the other two pour their own colour when you reach for them.
  const PACK = window.wcCtaPack;
  const SPEC = {
    start: { a: 0, b: 1, hue: [1, .40, .10], primary: true, tint: 0 },
    call: { a: 2, b: 3, hue: [.16, .70, .70], primary: false, tint: 1 },
    email: { a: 4, b: 5, hue: [1, .68, .26], primary: false, tint: 1 },
  };

  class Spring {
    constructor(v = 0, k = 150, c = 19) { this.v = this.to = v; this.s = 0; this.k = k; this.c = c; }
    step(dt) {
      if (calm.matches) { this.v = this.to; return this.v; }
      for (let n = Math.ceil(dt / .008), h = dt / n; n > 0; n--) { this.s += ((this.to - this.v) * this.k - this.s * this.c) * h; this.v += this.s * h; }
      return this.v;
    }
  }

  const section = $(".cta"), canvas = $(".cta > .gl"), sticker = $(".sticker"), replay = $(".replay");
  let clock = 0;
  const cards = all(".way").map((li, i) => {
    const el = $("a", li), spec = SPEC[li.dataset.way];
    $(".glyph", li).innerHTML = PACK ? PACK.svg[PACK.order[spec.a]] : "";
    return {
      li, el, i, face: $(".face", el), glyph: $(".glyph", el), ...spec,
      hover: new Spring(0, 130, 20), pour: new Spring(0, 64, 13), press: new Spring(0, 420, 26),
      rx: new Spring(0, 110, 15), ry: new Spring(0, 110, 15), mx: new Spring(0, 130, 22), my: new Spring(0, 130, 22),
      rip: { x: 0, y: 0, at: -9 }, born: null, landed: false, glintAt: -9, touchAt: 0,
    };
  });

  for (const c of cards) {
    const { el } = c;
    const local = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2, r }; };
    const on = (v) => { c.hover.to = v; if (!c.primary) c.pour.to = v; c.li.classList.toggle("poured", !!v && !c.primary); wake(); };
    c.on = on;
    el.addEventListener("pointerenter", (e) => { if (e.pointerType === "touch") return; const { x, y } = local(e); c.rip = { x, y, at: clock }; on(1); });
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const { x, y, r } = local(e), u = clamp(x / (r.width / 2), -1, 1), v = clamp(y / (r.height / 2), -1, 1);
      c.mx.to = u; c.my.to = v; c.ry.to = u * .10; c.rx.to = -v * (r.width > r.height * 1.8 ? .16 : .11);
    });
    el.addEventListener("pointerleave", () => { if (!el.matches(":focus-visible")) on(0); c.rx.to = c.ry.to = c.mx.to = c.my.to = 0; });
    el.addEventListener("pointerdown", (e) => {
      const { x, y, r } = local(e); c.rip = { x, y, at: clock }; c.press.to = 1;
      if (e.pointerType === "touch") { c.touchAt = performance.now(); c.mx.v = c.mx.to = clamp(x / (r.width / 2), -1, 1); c.my.v = c.my.to = clamp(y / (r.height / 2), -1, 1); on(1); }
      wake();
    });
    for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, (e) => { c.press.to = 0; if (e.pointerType === "touch") setTimeout(() => on(0), 900); });
    // A tap shows its press before the page changes.
    el.addEventListener("click", (e) => {
      if (calm.matches || !c.touchAt) return;
      const wait = 240 - (performance.now() - c.touchAt); c.touchAt = 0;
      if (wait > 20) { e.preventDefault(); const href = el.href; setTimeout(() => { location.href = href; }, wait); }
    });
    el.addEventListener("focus", () => { if (el.matches(":focus-visible")) on(1); });
    el.addEventListener("blur", () => on(0));
    el.addEventListener("dragstart", (e) => e.preventDefault());
  }

  // ---- layout, measured once per resize
  let L = { w: 1, h: 1 };
  function measure() {
    L.w = canvas.clientWidth; L.h = canvas.clientHeight; L.small = phone();
    const sec = section.getBoundingClientRect(), st = sticker.getBoundingClientRect();
    L.sun = { x: st.left + st.width / 2 - sec.left, y: st.top + st.height / 2 - sec.top };
    L.sunR = sticker.offsetWidth / 2; // the sticker is still scaled to nothing before it arrives
    L.meta = all(".meta p").map((m) => { const r = m.getBoundingClientRect(); return [r.left - sec.left, r.top - sec.top, r.width, r.height]; }).filter((r) => r[2] > 0).pop(); // phones hide the second line
    const cols = all(".grid span"); L.grid = [cols[0].getBoundingClientRect().left, cols[cols.length - 1].getBoundingClientRect().left + 1];
    for (const c of cards) {
      const keep = c.face.style.transform; c.face.style.transform = "none";
      const r = c.el.getBoundingClientRect(), g = c.glyph.getBoundingClientRect();
      c.icon = { x: g.left + g.width / 2 - (r.left + r.width / 2), y: g.top + g.height / 2 - (r.top + r.height / 2), s: g.width / 2 };
      c.rad = parseFloat(getComputedStyle(c.el).borderTopLeftRadius) || 28;
      c.face.style.transform = keep;
    }
    wake();
  }

  // column-major, CSS axes: rotateX(rx) rotateY(ry)
  const turn = (rx, ry) => { const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry); return [c, b * d, -a * d, 0, a, b, d, -b * c, a * c]; };
  const spinZ = (m, r) => { const c = Math.cos(r), s = Math.sin(r); return [m[0] * c + m[3] * s, m[1] * c + m[4] * s, m[2] * c + m[5] * s, m[3] * c - m[0] * s, m[4] * c - m[1] * s, m[5] * c - m[2] * s, m[6], m[7], m[8]]; };

  // One melt there and back per cycle, each card on its own beat, counted from when it landed.
  function cycle(c, age) {
    if (calm.matches) return { m: 0, melt: 0, turns: 0 };
    const T = 8.4, k = Math.max(0, age) + 8.66 - c.i * 1.3, p = (k % T) / T, n = Math.floor(k / T);
    const up = ss(.34, .49, p), down = ss(.84, .99, p), x = p < .6 ? clamp((p - .34) / .15) : clamp((p - .84) / .15);
    return { m: up - down, melt: Math.sin(Math.PI * x) ** .8 || 0, turns: n * 2 + up + down };
  }

  // ---- the pointer is a lamp held over the paper; Android tilts the glass with the phone
  const lamp = { x: 0, y: 0, tx: 0, ty: 0, on: 0, to: 0 }, aim = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    if (lamp.on < .02) { lamp.x = e.clientX; lamp.y = e.clientY; }
    lamp.tx = e.clientX; lamp.ty = e.clientY; lamp.to = 1; wake();
  }, { passive: true });
  root.addEventListener("pointerleave", () => { lamp.to = 0; });
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission !== "function") {
    addEventListener("deviceorientation", (e) => {
      if (e.gamma === null || !phone() || calm.matches) return;
      aim.x = clamp(e.gamma / 28, -1, 1); aim.y = clamp((e.beta - 50) / 28, -1, 1);
    });
  }

  // ---- arrival
  let sectBorn = null;
  const seen = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      if (en.target.classList.contains("headline")) { if (sectBorn === null) { sectBorn = calm.matches ? -99 : clock; section.classList.add("in"); } }
      else {
        const c = cards.find((k) => k.li === en.target);
        if (c && c.born === null) {
          const early = cards.filter((k) => k.born !== null && clock - k.born < .3).length;
          c.born = calm.matches ? -99 : Math.max(clock + early * .13, (sectBorn ?? clock) + .55);
          setTimeout(() => c.li.classList.add("in"), Math.max(0, (c.born - clock) * 1000));
        }
      }
      seen.unobserve(en.target);
    }
    wake();
  }, { threshold: .35 });
  const observe = () => { seen.observe($(".headline")); cards.forEach((c) => seen.observe(c.li)); };
  replay.addEventListener("click", () => {
    sectBorn = null; section.classList.remove("in");
    for (const c of cards) { c.born = null; c.landed = false; c.li.classList.remove("in"); }
    scrollTo({ top: 0 });
    requestAnimationFrame(() => requestAnimationFrame(observe));
  });

  // ---- drawing
  const stage = {};
  let last = 0, raf = 0, idle = 0, lastY = null;
  const gaps = [];
  function frame(dt) {
    const g = stage.gl, cv = canvas.getBoundingClientRect(), top = cv.top, sec = section.getBoundingClientRect();
    const t = calm.matches ? 4.2 : clock;
    const sect = [sec.left, sec.top - top, sec.width, sec.height];
    const y0 = Math.max(0, -top), clip = [0, y0, L.w, Math.min(L.h, innerHeight - top) - y0];
    const age = sectBorn === null ? -1 : calm.matches ? 99 : clock - sectBorn;
    const reach = sectBorn === null ? 0 : age > 3.6 ? 99 : Math.max(0, (age - .05) * 9.5);
    const lampV = [lamp.x, lamp.y - top, phone() || calm.matches ? 0 : lamp.on * .9];
    const k = 1 - Math.exp(-dt * 3); tilt.x += (aim.x - tilt.x) * k; tilt.y += (aim.y - tilt.y) * k;
    const spin = (calm.matches ? 0 : clock * .05) + scrollY * .0012;

    const eye = 1100, glass = [], pieces = [];
    for (const c of cards) {
      const r = c.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2 - top;
      const a = c.born === null ? -1 : calm.matches ? 99 : clock - c.born;
      const show = ss(0, .45, a), land = ss(0, 1.0, a);
      const hover = clamp(c.hover.step(dt)), pour = clamp(c.pour.step(dt)), press = c.press.step(dt);
      const rx = c.rx.step(dt) - tilt.y * .05, ry = c.ry.step(dt) + tilt.x * .06; c.mx.step(dt); c.my.step(dt);
      const sc = 1 + .05 * (1 - land) - .018 * press;
      const M = turn(rx, ry);
      c.face.style.transform = `perspective(${eye}px) matrix3d(${M[0]},${M[1]},${M[2]},0,${M[3]},${M[4]},${M[5]},0,${M[6]},${M[7]},${M[8]},0,0,0,0,1) scale(${sc.toFixed(4)})`;
      c.face.style.opacity = show.toFixed(3);
      if (r.bottom < top - 80 || r.top > top + L.h + 80 || show < .002) continue;

      // the icon: a drop that pulls itself into the first shape as the slab lands, then melts on its beat
      const cyc = cycle(c, a - .9), form = ss(.25, 1.2, a);
      const S = c.icon.s * mix(.5, 1, form) * sc * (1 + .05 * hover);
      const bob = calm.matches ? 0 : Math.sin(clock * 1.1 + c.i * 1.6) * c.icon.s * .035;
      const lx = c.icon.x * sc, ly = c.icon.y * sc + bob, depth = 18 + 16 * hover;
      const q = [M[0] * lx + M[3] * ly + M[6] * depth, M[1] * lx + M[4] * ly + M[7] * depth, M[2] * lx + M[5] * ly + M[8] * depth], pk = eye / (eye - q[2]);
      const sway = calm.matches ? .3 : .38 * Math.sin(clock * .62 + c.i * 1.3), lean = calm.matches ? 0 : .10 * Math.sin(clock * .47 + c.i);
      let R = turn(lean + rx * 1.7, sway + cyc.turns * Math.PI * 2 + ry * 1.7);
      R = spinZ(R, calm.matches ? 0 : .05 * Math.sin(clock * .8 + c.i));
      const layer = [c.a, c.b], blend = [cyc.m, Math.min(1, Math.max(cyc.melt, 1 - form))];
      if (a > 1.05 && !c.landed) { c.landed = true; c.glintAt = clock; }
      const gt = clock - c.glintAt, glint = gt < 1.1 && !calm.matches ? gt * 3.6 - 1.9 : 9;
      const since = clock - c.rip.at, rip = [c.rip.x * sc, c.rip.y * sc, since * 420, since < 1.6 && !calm.matches ? Math.exp(-since * 2.6) : 0];
      const fill = c.primary ? ss(.3, 1.6, a) : 0;
      // the sheen rides the card's place on the screen, so scrolling sweeps light across the glass
      const sheen = ((r.top + r.height / 2) / innerHeight) * 3.4 - 1.6 + c.mx.v * .3;
      const lift = .55 * hover + 1.2 * (1 - land);
      glass.push({
        card: [cx, cy, r.width / 2 * sc, r.height / 2 * sc], turn: M, eye, rip, touch: [c.mx.v, c.my.v], on: hover, show, seed: c.i * 2.1,
        obj: [lx, ly, S, form], liq: [fill, c.primary ? 0 : pour, c.tint, hover], hue: c.hue, lamp: lampV, layer, blend,
        sheen, lift, rad: c.rad * sc, spin, hot: c.primary ? hover : pour,
      });
      pieces.push({ obj: [cx + q[0] * pk, cy + q[1] * pk, S * pk, 0], turn: R, hue: c.hue, show: ss(.12, .5, a), spin: spin + c.i * 1.7, glint, heat: c.primary ? hover * .9 : pour * .3, layer, blend });
    }
    const grid = sectBorn === null ? 0 : age > 2.2 ? 9 : age;
    g.render({
      t, moved: sect[1] !== lastY, clip, cards: glass, pieces,
      paper: { field: "field", sect, sun: [sec.left + L.sun.x, sect[1] + L.sun.y, L.sunR, 0], lamp: lampV, grid: [L.grid[0], L.grid[1], grid], reach, hush: [sec.left + L.meta[0], sect[1] + L.meta[1], L.meta[2], L.meta[3]], gap: L.small ? 10.5 : 12.5 },
    });
    lastY = sect[1];
  }

  // Never below one canvas pixel per screen pixel on a 1x display; steps down from 2x only if a device struggles.
  const floor = () => Math.min(devicePixelRatio || 1, phone() ? 1.5 : 1.25);
  function fit() {
    const want = Math.min(devicePixelRatio || 1, 2), cap = Math.sqrt(3.6e6 / (L.w * L.h));
    stage.limit = Math.min(stage.limit || 9, Math.max(Math.min(want, cap), Math.min(1, want)));
    stage.gl.resize(L.w, L.h, stage.limit);
  }
  function tick(now) {
    raf = 0;
    const gap = Math.max(0, now - last), dt = Math.min(.05, gap / 1000); last = now; // a frame can be stamped before wake() ran
    clock += dt;
    const kl = 1 - Math.exp(-dt * 10); lamp.x += (lamp.tx - lamp.x) * kl; lamp.y += (lamp.ty - lamp.y) * kl; lamp.on += (lamp.to - lamp.on) * (1 - Math.exp(-dt * 3));
    const r = section.getBoundingClientRect(), visible = r.bottom > 0 && r.top < innerHeight;
    // Judged on the median frame, after the entrance, so one stall never costs resolution.
    if (sectBorn !== null && clock - sectBorn > 4 && visible && gaps.push(gap) >= 90) {
      const median = gaps.sort((a, b) => a - b)[45]; gaps.length = 0;
      if (median > 21 && stage.limit > floor()) { stage.limit = Math.max(floor(), stage.limit * .86); fit(); }
    }
    if (visible) frame(dt);
    if (calm.matches ? idle-- > 0 : !document.hidden && visible) raf = requestAnimationFrame(tick);
  }
  function wake() { idle = 12; if (!raf && stage.ready) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", wake);
  calm.addEventListener("change", wake);

  // The words never wait for the GPU. The cards wait for the glass, but not for long:
  // a slow first compile shows the still cards, and the glass takes over when it is ready.
  let shown = false;
  function showCards() {
    if (shown) return; shown = true;
    root.classList.add("ready"); cards.forEach((c) => seen.observe(c.li));
    setTimeout(() => { replay.hidden = false; }, 3200);
  }
  async function start() {
    await document.fonts.ready;
    measure();
    seen.observe($(".headline"));
    const late = setTimeout(showCards, 2500);
    try {
      if (!PACK) throw Error("pack.js missing");
      const g = stage.gl = new window.wcCta.Stage(canvas);
      g.onlost = () => root.classList.remove("gl-on");
      await Promise.all([g.programs(phone()), g.fields(PACK.fields)]);
      fit(); stage.ready = true; root.classList.add("gl-on");
    } catch (err) { console.warn("Daylight Glass: showing the still version.", err); }
    clearTimeout(late); showCards(); wake();
    if (query.has("hold")) setTimeout(() => cards[+query.get("hold")]?.on(1), 2600);
  }
  let pending;
  addEventListener("resize", () => {
    clearTimeout(pending);
    pending = setTimeout(() => { measure(); if (stage.ready) { stage.limit = 9; fit(); } }, 120);
  });
  // For screenshots: ?hold=1 holds a card in its reached-for state; __cta.seek(t) jumps the clock.
  window.__cta = { cards, seek: (v) => { clock = v; wake(); }, get dpr() { return stage.gl?.dpr; }, hold: (i, v = 1) => cards[i]?.on(v), lamp };
  start();
})();
