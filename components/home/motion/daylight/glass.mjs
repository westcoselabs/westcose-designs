import { Stage } from "./stage.mjs";

export function mountGlass(section) {
  const abort = new AbortController();
  const { signal } = abort;
  const listen = (target, event, handler, options) =>
    target.addEventListener(event, handler, { ...options, signal });
  const $ = (s, n = section) => n.querySelector(s),
    all = (s, n = section) => [...n.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, v) => {
    const k = clamp((v - a) / (b - a));
    return k * k * (3 - 2 * k);
  };
  const narrow = matchMedia("(max-width: 759px)"),
    phone = () => narrow.matches;
  const SPEC = {
    start: { a: 0, b: 1, hue: [1, 0.4, 0.1], primary: true, tint: 0 },
    call: { a: 2, b: 3, hue: [0.16, 0.7, 0.7], primary: false, tint: 1 },
    email: { a: 4, b: 5, hue: [1, 0.68, 0.26], primary: false, tint: 1 },
  };

  class Spring {
    constructor(v = 0, k = 150, c = 19) {
      this.v = this.to = v;
      this.s = 0;
      this.k = k;
      this.c = c;
    }
    step(dt) {
      for (let n = Math.ceil(dt / 0.008), h = dt / n; n > 0; n--) {
        this.s += ((this.to - this.v) * this.k - this.s * this.c) * h;
        this.v += this.s * h;
      }
      return this.v;
    }
  }

  const canvas = $("canvas"),
    sticker = $(".wc-daylight__sticker");
  let clock = 0;
  const cards = all(".wc-daylight__card").map((li, i) => {
    const el = $("a", li),
      spec = SPEC[li.dataset.way];
    return {
      li,
      el,
      i,
      face: $(".wc-daylight__face", el),
      glyph: $(".wc-daylight__glyph", el),
      ...spec,
      hover: new Spring(0, 130, 20),
      pour: new Spring(0, 64, 13),
      press: new Spring(0, 420, 26),
      rx: new Spring(0, 110, 15),
      ry: new Spring(0, 110, 15),
      mx: new Spring(0, 130, 22),
      my: new Spring(0, 130, 22),
      rip: { x: 0, y: 0, at: -9 },
      born: null,
      landed: false,
      glintAt: -9,
      touchTimer: 0,
    };
  });

  for (const c of cards) {
    const { el } = c;
    const local = (e) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2, r };
    };
    const on = (v) => {
      c.hover.to = v;
      if (!c.primary) c.pour.to = v;
      c.li.classList.toggle("poured", !!v && !c.primary);
      wake();
    };
    listen(el, "pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      const { x, y } = local(e);
      c.rip = { x, y, at: clock };
      on(1);
    });
    listen(el, "pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const { x, y, r } = local(e),
        u = clamp(x / (r.width / 2), -1, 1),
        v = clamp(y / (r.height / 2), -1, 1);
      c.mx.to = u;
      c.my.to = v;
      c.ry.to = u * 0.1;
      c.rx.to = -v * (r.width > r.height * 1.8 ? 0.16 : 0.11);
    });
    listen(el, "pointerleave", () => {
      if (!el.matches(":focus-visible")) on(0);
      c.rx.to = c.ry.to = c.mx.to = c.my.to = 0;
    });
    listen(el, "pointerdown", (e) => {
      const { x, y, r } = local(e);
      c.rip = { x, y, at: clock };
      c.press.to = 1;
      if (e.pointerType === "touch") {
        clearTimeout(c.touchTimer);
        c.mx.v = c.mx.to = clamp(x / (r.width / 2), -1, 1);
        c.my.v = c.my.to = clamp(y / (r.height / 2), -1, 1);
        on(1);
      }
      wake();
    });
    for (const t of ["pointerup", "pointercancel"])
      listen(el, t, (e) => {
        c.press.to = 0;
        if (e.pointerType === "touch") c.touchTimer = setTimeout(() => on(0), 900);
      });
    listen(el, "focus", () => {
      if (el.matches(":focus-visible")) on(1);
    });
    listen(el, "blur", () => on(0));
    listen(el, "dragstart", (e) => e.preventDefault());
  }

  // ---- layout, measured once per resize
  let L = { w: 1, h: 1 };
  function measure() {
    L.w = canvas.clientWidth;
    L.h = canvas.clientHeight;
    L.small = phone();
    const sec = section.getBoundingClientRect(),
      st = sticker.getBoundingClientRect();
    L.sun = { x: st.left + st.width / 2 - sec.left, y: st.top + st.height / 2 - sec.top };
    L.sunR = sticker.offsetWidth / 2; // the sticker is still scaled to nothing before it arrives
    L.meta = all(".wc-daylight__meta p")
      .map((m) => {
        const r = m.getBoundingClientRect();
        return [r.left - sec.left, r.top - sec.top, r.width, r.height];
      })
      .filter((r) => r[2] > 0)
      .pop(); // phones hide the second line
    const cols = all(".wc-daylight__grid span");
    L.grid = [
      cols[0].getBoundingClientRect().left,
      cols[cols.length - 1].getBoundingClientRect().left + 1,
    ];
    for (const c of cards) {
      const keep = c.face.style.transform;
      c.face.style.transform = "none";
      const r = c.el.getBoundingClientRect(),
        g = c.glyph.getBoundingClientRect();
      c.icon = {
        x: g.left + g.width / 2 - (r.left + r.width / 2),
        y: g.top + g.height / 2 - (r.top + r.height / 2),
        s: g.width / 2,
      };
      c.rad = parseFloat(getComputedStyle(c.el).borderTopLeftRadius) || 28;
      c.face.style.transform = keep;
    }
    wake();
  }

  // column-major, CSS axes: rotateX(rx) rotateY(ry)
  const turn = (rx, ry) => {
    const a = Math.cos(rx),
      b = Math.sin(rx),
      c = Math.cos(ry),
      d = Math.sin(ry);
    return [c, b * d, -a * d, 0, a, b, d, -b * c, a * c];
  };
  const spinZ = (m, r) => {
    const c = Math.cos(r),
      s = Math.sin(r);
    return [
      m[0] * c + m[3] * s,
      m[1] * c + m[4] * s,
      m[2] * c + m[5] * s,
      m[3] * c - m[0] * s,
      m[4] * c - m[1] * s,
      m[5] * c - m[2] * s,
      m[6],
      m[7],
      m[8],
    ];
  };

  // One melt there and back per cycle, each card on its own beat, counted from when it landed.
  function cycle(c, age) {
    const T = 8.4,
      k = Math.max(0, age) + 8.66 - c.i * 1.3,
      p = (k % T) / T,
      n = Math.floor(k / T);
    const up = ss(0.34, 0.49, p),
      down = ss(0.84, 0.99, p),
      x = p < 0.6 ? clamp((p - 0.34) / 0.15) : clamp((p - 0.84) / 0.15);
    return { m: up - down, melt: Math.sin(Math.PI * x) ** 0.8 || 0, turns: n * 2 + up + down };
  }

  // ---- the pointer is a lamp held over the paper; Android tilts the glass with the phone
  const lamp = { x: 0, y: 0, tx: 0, ty: 0, on: 0, to: 0 },
    aim = { x: 0, y: 0 },
    tilt = { x: 0, y: 0 };
  listen(
    section,
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      if (lamp.on < 0.02) {
        lamp.x = e.clientX;
        lamp.y = e.clientY;
      }
      lamp.tx = e.clientX;
      lamp.ty = e.clientY;
      lamp.to = 1;
      wake();
    },
    { passive: true },
  );
  listen(section, "pointerleave", () => {
    lamp.to = 0;
  });
  if (
    typeof DeviceOrientationEvent !== "undefined" &&
    typeof DeviceOrientationEvent.requestPermission !== "function"
  ) {
    listen(window, "deviceorientation", (e) => {
      if (e.gamma === null || !phone()) return;
      aim.x = clamp(e.gamma / 28, -1, 1);
      aim.y = clamp((e.beta - 50) / 28, -1, 1);
    });
  }

  // ---- arrival
  let sectBorn = null;
  const seen = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        if (en.target.classList.contains("wc-daylight__headline")) {
          if (sectBorn === null) {
            sectBorn = clock;
            section.classList.add("in");
          }
        } else {
          const c = cards.find((k) => k.li === en.target);
          if (c && c.born === null) {
            const early = cards.filter((k) => k.born !== null && clock - k.born < 0.3).length;
            c.born = Math.max(clock + early * 0.13, (sectBorn ?? clock) + 0.55);
            c.arrivalTimer = setTimeout(
              () => c.li.classList.add("in"),
              Math.max(0, (c.born - clock) * 1000),
            );
          }
        }
        seen.unobserve(en.target);
      }
      wake();
    },
    { threshold: 0.35 },
  );
  // ---- drawing
  const stage = {};
  let last = 0,
    raf = 0,
    lastY = null;
  const gaps = [];
  function frame(dt) {
    const g = stage.gl,
      cv = canvas.getBoundingClientRect(),
      top = cv.top,
      sec = section.getBoundingClientRect();
    const t = clock;
    const sect = [sec.left, sec.top - top, sec.width, sec.height];
    const y0 = Math.max(0, -top),
      clip = [0, y0, L.w, Math.min(L.h, innerHeight - top) - y0];
    const age = sectBorn === null ? -1 : clock - sectBorn;
    const reach = sectBorn === null ? 0 : age > 3.6 ? 99 : Math.max(0, (age - 0.05) * 9.5);
    const lampV = [lamp.x, lamp.y - top, phone() ? 0 : lamp.on * 0.9];
    const k = 1 - Math.exp(-dt * 3);
    tilt.x += (aim.x - tilt.x) * k;
    tilt.y += (aim.y - tilt.y) * k;
    const spin = clock * 0.05 + scrollY * 0.0012;

    const eye = 1100,
      glass = [],
      pieces = [];
    for (const c of cards) {
      const r = c.el.getBoundingClientRect(),
        cx = r.left + r.width / 2,
        cy = r.top + r.height / 2 - top;
      const a = c.born === null ? -1 : clock - c.born;
      const show = ss(0, 0.45, a),
        land = ss(0, 1.0, a);
      const hover = clamp(c.hover.step(dt)),
        pour = clamp(c.pour.step(dt)),
        press = c.press.step(dt);
      const rx = c.rx.step(dt) - tilt.y * 0.05,
        ry = c.ry.step(dt) + tilt.x * 0.06;
      c.mx.step(dt);
      c.my.step(dt);
      const sc = 1 + 0.05 * (1 - land) - 0.018 * press;
      const M = turn(rx, ry);
      c.face.style.transform = `perspective(${eye}px) matrix3d(${M[0]},${M[1]},${M[2]},0,${M[3]},${M[4]},${M[5]},0,${M[6]},${M[7]},${M[8]},0,0,0,0,1) scale(${sc.toFixed(4)})`;
      c.face.style.opacity = show.toFixed(3);
      if (r.bottom < top - 80 || r.top > top + L.h + 80 || show < 0.002) continue;

      // the icon: a drop that pulls itself into the first shape as the slab lands, then melts on its beat
      const cyc = cycle(c, a - 0.9),
        form = ss(0.25, 1.2, a);
      const S = c.icon.s * mix(0.5, 1, form) * sc * (1 + 0.05 * hover);
      const bob = Math.sin(clock * 1.1 + c.i * 1.6) * c.icon.s * 0.035;
      const lx = c.icon.x * sc,
        ly = c.icon.y * sc + bob,
        depth = 18 + 16 * hover;
      const q = [
          M[0] * lx + M[3] * ly + M[6] * depth,
          M[1] * lx + M[4] * ly + M[7] * depth,
          M[2] * lx + M[5] * ly + M[8] * depth,
        ],
        pk = eye / (eye - q[2]);
      const sway = 0.38 * Math.sin(clock * 0.62 + c.i * 1.3),
        lean = 0.1 * Math.sin(clock * 0.47 + c.i);
      let R = turn(lean + rx * 1.7, sway + cyc.turns * Math.PI * 2 + ry * 1.7);
      R = spinZ(R, 0.05 * Math.sin(clock * 0.8 + c.i));
      const layer = [c.a, c.b],
        blend = [cyc.m, Math.min(1, Math.max(cyc.melt, 1 - form))];
      if (a > 1.05 && !c.landed) {
        c.landed = true;
        c.glintAt = clock;
      }
      const gt = clock - c.glintAt,
        glint = gt < 1.1 ? gt * 3.6 - 1.9 : 9;
      const since = clock - c.rip.at,
        rip = [c.rip.x * sc, c.rip.y * sc, since * 420, since < 1.6 ? Math.exp(-since * 2.6) : 0];
      const fill = c.primary ? ss(0.3, 1.6, a) : 0;
      // the sheen rides the card's place on the screen, so scrolling sweeps light across the glass
      const sheen = ((r.top + r.height / 2) / innerHeight) * 3.4 - 1.6 + c.mx.v * 0.3;
      const lift = 0.55 * hover + 1.2 * (1 - land);
      glass.push({
        card: [cx, cy, (r.width / 2) * sc, (r.height / 2) * sc],
        turn: M,
        eye,
        rip,
        touch: [c.mx.v, c.my.v],
        on: hover,
        show,
        seed: c.i * 2.1,
        obj: [lx, ly, S, form],
        liq: [fill, c.primary ? 0 : pour, c.tint, hover],
        hue: c.hue,
        lamp: lampV,
        layer,
        blend,
        sheen,
        lift,
        rad: c.rad * sc,
        spin,
        hot: c.primary ? hover : pour,
      });
      pieces.push({
        obj: [cx + q[0] * pk, cy + q[1] * pk, S * pk, 0],
        turn: R,
        hue: c.hue,
        show: ss(0.12, 0.5, a),
        spin: spin + c.i * 1.7,
        glint,
        heat: c.primary ? hover * 0.9 : pour * 0.3,
        layer,
        blend,
      });
    }
    const grid = sectBorn === null ? 0 : age > 2.2 ? 9 : age;
    g.render({
      t,
      moved: sect[1] !== lastY,
      clip,
      cards: glass,
      pieces,
      paper: {
        field: "field",
        sect,
        sun: [sec.left + L.sun.x, sect[1] + L.sun.y, L.sunR, 0],
        lamp: lampV,
        grid: [L.grid[0], L.grid[1], grid],
        reach,
        hush: [sec.left + L.meta[0], sect[1] + L.meta[1], L.meta[2], L.meta[3]],
        gap: L.small ? 10.5 : 12.5,
      },
    });
    lastY = sect[1];
  }

  // Leave capacity for the orbit while the contact scene is entering.
  const floor = () => Math.min(devicePixelRatio || 1, phone() ? 1 : 1.25);
  function fit() {
    const want = Math.min(devicePixelRatio || 1, phone() ? 1.5 : 2),
      cap = Math.sqrt(3.6e6 / (L.w * L.h));
    stage.limit = Math.min(stage.limit || 9, Math.max(Math.min(want, cap), Math.min(1, want)));
    stage.gl.resize(L.w, L.h, stage.limit);
  }
  function tick(now) {
    raf = 0;
    const gap = Math.max(0, now - last),
      dt = Math.min(0.05, gap / 1000);
    last = now; // a frame can be stamped before wake() ran
    clock += dt;
    const kl = 1 - Math.exp(-dt * 10);
    lamp.x += (lamp.tx - lamp.x) * kl;
    lamp.y += (lamp.ty - lamp.y) * kl;
    lamp.on += (lamp.to - lamp.on) * (1 - Math.exp(-dt * 3));
    const r = section.getBoundingClientRect(),
      visible = r.bottom > 0 && r.top < innerHeight;
    // Judged on the median frame, after the entrance, so one stall never costs resolution.
    if (sectBorn !== null && clock - sectBorn > 4 && visible && gaps.push(gap) >= 90) {
      const median = gaps.sort((a, b) => a - b)[45];
      gaps.length = 0;
      if (median > 21 && stage.limit > floor()) {
        stage.limit = Math.max(floor(), stage.limit * 0.86);
        fit();
      }
    }
    if (visible) frame(dt);
    if (!document.hidden && visible) raf = requestAnimationFrame(tick);
  }
  function wake() {
    if (!raf && stage.ready) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  listen(window, "scroll", wake, { passive: true });
  listen(document, "visibilitychange", wake);
  const resize = new ResizeObserver(() => {
    if (!stage.ready) return;
    const oldWidth = L.w;
    measure();
    if (oldWidth !== L.w) stage.limit = 9;
    fit();
  });

  function dispose() {
    if (signal.aborted) return;
    abort.abort();
    cancelAnimationFrame(raf);
    seen.disconnect();
    resize.disconnect();
    stage.gl?.dispose();
    section.classList.remove("gl-on", "entering", "in");
    for (const c of cards) {
      clearTimeout(c.touchTimer);
      clearTimeout(c.arrivalTimer);
      c.li.classList.remove("in", "poured");
      c.face.removeAttribute("style");
    }
  }

  async function start() {
    const g = (stage.gl = new Stage(canvas, signal));
    g.onlost = dispose;
    await Promise.all([
      document.fonts.ready,
      g.programs(phone()),
      g.fields("/experience/daylight-fields.png"),
    ]);
    if (signal.aborted || g.lost) return;
    measure();
    fit();
    stage.ready = true;
    resize.observe(canvas);
    resize.observe(section);
    // A direct link or slow GPU may already have put the cards on screen.
    // Never hide content the visitor has started reading.
    const entering = section.getBoundingClientRect().top >= innerHeight;
    if (entering) {
      section.classList.add("entering");
      seen.observe($(".wc-daylight__headline"));
      cards.forEach((c) => seen.observe(c.li));
    } else {
      sectBorn = -10;
      for (const c of cards) {
        c.born = -10;
        c.landed = true;
      }
    }
    section.classList.add("gl-on");
    wake();
  }
  start().catch(dispose);
  return dispose;
}
