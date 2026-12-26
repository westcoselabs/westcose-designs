import { Stage } from "./stage.mjs";
import { PAGE_COVER_EVENT, pageCovered } from "../../../../lib/motion/page-cover";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const root = "/experience/hero/molten/";
const portrait = matchMedia("(max-aspect-ratio: 1/1)");
const phone = () => portrait.matches;
class Spring {
  constructor(v = 0, k = 150, c = 19) {
    this.v = this.to = v;
    this.s = 0;
    this.k = k;
    this.c = c;
  }
  step(dt) {
    if (dt <= 0 || (this.s === 0 && this.v === this.to)) return this.v;
    for (let n = Math.ceil(dt / 0.008), h = dt / n; n > 0; n--) {
      this.s += ((this.to - this.v) * this.k - this.s * this.c) * h;
      this.v += this.s * h;
    }
    if (Math.abs(this.v - this.to) < 0.0001 && Math.abs(this.s) < 0.001) {
      this.v = this.to;
      this.s = 0;
    }
    return this.v;
  }
}

// Two one-dimensional distance transforms turn the actual, locally typeset
// word into a signed distance field. Rebuild only when its metrics change.
function edt(g, off, stride, n, f, v, z) {
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  f[0] = g[off];
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    f[q] = g[off + q * stride];
    const q2 = q * q;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  for (let q = 0, k = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k],
      d = q - r;
    g[off + q * stride] = f[r] + d * d;
  }
}
function distance(px, w, h, scale) {
  // signed, + inside, in CSS pixels
  const n = w * h,
    outer = new Float64Array(n),
    inner = new Float64Array(n),
    m = Math.max(w, h) + 1;
  const f = new Float64Array(m),
    v = new Uint16Array(m),
    z = new Float64Array(m + 1);
  for (let i = 0; i < n; i++) {
    const a = px[i * 4 + 3] / 255;
    if (a >= 1) {
      outer[i] = 0;
      inner[i] = 1e20;
    } else if (a <= 0) {
      outer[i] = 1e20;
      inner[i] = 0;
    } else {
      const d = 0.5 - a;
      outer[i] = d > 0 ? d * d : 0;
      inner[i] = d < 0 ? d * d : 0;
    }
  }
  for (const g of [outer, inner]) {
    for (let x = 0; x < w; x++) edt(g, x, w, h, f, v, z);
    for (let y = 0; y < h; y++) edt(g, y * w, 1, w, f, v, z);
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (Math.sqrt(inner[i]) - Math.sqrt(outer[i])) / scale;
  return out;
}
const turn = (rx, ry) => {
  // rotateX(rx) rotateY(ry), column-major, CSS axes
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

// One stage for the coast, the title, the controls and their reflections.
export function mountMolten(stageEl, ready, failed) {
  const $ = (s, n = stageEl) => n.querySelector(s),
    all = (s, n = stageEl) => [...n.querySelectorAll(s)];
  const copy = $(".copy"),
    deck = $(".deck"),
    dots = all(".dots button"),
    molten = $(".wc-hero-display span:last-child"),
    canvas = $("canvas");
  const heroStage = { gl: new Stage(canvas), ready: false };
  const abort = new AbortController();
  const listen = (el, type, fn, options = {}) =>
    el.addEventListener(type, fn, { ...options, signal: abort.signal });
  let playing = false,
    progress = 0,
    dirty = true,
    clock = 0,
    raf = 0,
    last = 0,
    born = null,
    typeAt = null;
  let L = { pitch: 260 },
    resizeFrame = 0,
    generation = 0;
  const button = {
    el: $(".btn"),
    flood: new Spring(0, 62, 15),
    hover: new Spring(0, 130, 22),
    press: new Spring(0, 420, 26),
    tx: new Spring(0, 160, 24),
    ty: new Spring(0, 160, 24),
  };
  const light = (level) => {
    button.flood.to = button.hover.to = level;
    if (!level) button.press.to = 0;
  };
  listen(button.el, "pointerenter", (e) => {
    if (e.pointerType !== "touch") light(1);
  });
  listen(button.el, "pointerleave", () => {
    if (!button.el.matches(":focus-visible")) light(0);
  });
  listen(button.el, "pointermove", (e) => {
    if (!L.cta) return;
    button.tx.to = ((e.clientX - L.cta.x) / L.cta.w) * 2 - 1;
    button.ty.to = ((e.clientY - L.cta.y) / L.cta.h) * 2 - 1;
  });
  listen(button.el, "pointerdown", () => {
    button.press.to = 1;
    light(1);
  });
  for (const type of ["pointerup", "pointercancel"])
    listen(button.el, type, (e) => {
      button.press.to = 0;
      if (e.pointerType === "touch") light(0);
    });
  listen(button.el, "focus", () => light(1));
  listen(button.el, "blur", () => light(0));
  function buttonDraw(dt, box, show) {
    const b = button;
    return {
      card: [box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2],
      state: [clamp(b.flood.step(dt)), clamp(b.hover.step(dt)), b.press.step(dt)],
      touch: [b.tx.step(dt), b.ty.step(dt)],
      seed: 1.7,
      light: 0,
      beadOn: 1,
      show,
    };
  }
  // ---- cards
  // Each icon is liquid metal that melts between two shapes, then pours into the finished piece.
  const SPEC = [
    { a: 0, b: 1, art: 8, half: 0.88, fit: 1.0, hue: [1.0, 0.66, 0.24] },
    { a: 2, b: 3, art: 9, half: 0.95, fit: 1.22, hue: [1.0, 0.38, 0.09] },
    { a: 4, b: 5, art: 10, half: 0.95, fit: 1.22, hue: [0.22, 0.78, 0.8] },
    { a: 6, b: 7, art: 11, half: 0.62, fit: 1.42, hue: [1.0, 0.8, 0.48] },
  ];
  const cards = all(".card").map((el, i) => ({
    el,
    i,
    ...SPEC[i],
    open: new Spring(0, 135, 17),
    fin: new Spring(0, 34, 11.4),
    rx: new Spring(0, 110, 15),
    ry: new Spring(0, 110, 15),
    mx: new Spring(0, 130, 22),
    my: new Spring(0, 130, 22),
    rip: { x: 0, y: 0, at: -9 },
    in: new Spring(0, 60, 12.5),
    glintAt: -9,
    landed: false,
  }));
  let active = -1;
  function setActive(i) {
    if (i === active) return;
    active = i;
    dots.forEach((dot, j) => dot.setAttribute("aria-pressed", String(j === i)));
    cards.forEach((c, j) => {
      c.open.to = c.fin.to = j === i ? 1 : 0;
      c.el.classList.toggle("open", j === i);
      if (j !== i) {
        c.rx.to = c.ry.to = c.mx.to = c.my.to = 0;
      }
    });
    wake();
  }
  for (const c of cards) {
    listen(c.el, "pointerenter", (e) => {
      if (e.pointerType === "touch" || phone()) return;
      const r = c.el.getBoundingClientRect();
      c.rip = {
        x: e.clientX - r.left - r.width / 2,
        y: e.clientY - r.top - r.height / 2,
        at: clock,
      };
      setActive(c.i);
    });
    listen(c.el, "pointermove", (e) => {
      if (e.pointerType === "touch" || phone()) return;
      const r = c.box;
      if (!r) return;
      const x = clamp((e.clientX - r.left) / r.width) * 2 - 1,
        y = clamp((e.clientY - r.top) / r.height) * 2 - 1;
      c.mx.to = x;
      c.my.to = y;
      c.ry.to = x * 0.135;
      c.rx.to = -y * 0.12;
    });
    listen(c.el, "pointerleave", (e) => {
      if (e.pointerType !== "touch" && !phone() && !c.el.matches(":focus-visible")) setActive(-1);
    });
    listen(c.el, "focus", () => {
      if (c.el.matches(":focus-visible")) {
        select(c.i);
      }
    });
    listen(c.el, "blur", () => {
      if (!phone()) setActive(-1);
    });
    listen(c.el, "click", (e) => {
      if (dragged && e.detail) {
        dragged = false;
        e.preventDefault();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.detail) return;
      if (phone() && c.i !== Math.round(slide.to)) {
        e.preventDefault();
        select(c.i);
      } else if (!phone() && e.pointerType === "touch" && active !== c.i) {
        e.preventDefault();
        setActive(c.i);
      }
    });
    listen(c.el, "dragstart", (e) => e.preventDefault());
  }

  // Phones: the same cards as a deck you swipe. The middle one is the open one.
  const slide = new Spring(0, 120, 18);
  let drag = null,
    dragged = false,
    touched = false;
  function select(i) {
    touched = true;
    slide.to = i;
    setActive(i);
    wake();
  }
  listen(deck, "keydown", (e) => {
    if (!phone()) return;
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = clamp(Math.round(slide.to) + dir, 0, cards.length - 1);
    select(next);
    cards[next].el.focus({ preventScroll: true });
  });
  listen(deck, "pointerdown", (e) => {
    if (!phone() || !e.isPrimary) return;
    touched = true;
    slide.to = Math.round(slide.to);
    drag = {
      x: e.clientX,
      y: e.clientY,
      from: slide.v,
      last: e.clientX,
      at: performance.now(),
      v: 0,
      id: e.pointerId,
    };
    dragged = false;
  });
  listen(window, "pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      now = performance.now();
    if (!dragged && Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
    if (Math.abs(dx) > 7 && !dragged) {
      dragged = true;
      deck.setPointerCapture?.(e.pointerId);
      setActive(-1);
    }
    drag.v = mix(drag.v, (e.clientX - drag.last) / Math.max(1, now - drag.at), 0.4);
    drag.last = e.clientX;
    drag.at = now;
    if (dragged) {
      slide.v = slide.to = clamp(drag.from - dx / L.pitch, -0.35, 3.35);
      slide.s = 0;
    }
    wake();
  });
  for (const t of ["pointerup", "pointercancel"])
    listen(window, t, (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (dragged)
        slide.to = clamp(Math.round(slide.v - clamp((drag.v * 170) / L.pitch, -0.65, 0.65)), 0, 3);
      drag = null;
    });
  dots.forEach((d, i) =>
    listen(d, "click", () => {
      select(i);
    }),
  );

  function buildType() {
    const g = heroStage.gl;
    if (!g || !molten) return;
    const b = $("b", molten),
      node = b.firstChild,
      cs = getComputedStyle(b),
      size = parseFloat(cs.fontSize),
      S = 2;
    const br = b.getBoundingClientRect(),
      probe = document.createElement("i");
    probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    b.append(probe);
    const base = probe.getBoundingClientRect().top - br.top;
    probe.remove();
    const pad = Math.ceil(size * 0.32),
      W = Math.ceil((br.width + pad * 2) * S),
      H = Math.ceil((br.height + pad * 2) * S);
    const key = [W, H, size, base].join("/");
    if (L.type?.key !== key) {
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const cx = cv.getContext("2d", { willReadFrequently: true });
      cx.font = `${cs.fontWeight} ${size * S}px ${cs.fontFamily}`;
      cx.fillStyle = "#fff";
      cx.textBaseline = "alphabetic";
      const r = document.createRange(),
        text = node.textContent;
      for (let i = 0; i < text.length; i++) {
        r.setStart(node, i);
        r.setEnd(node, i + 1);
        cx.fillText(
          text[i].toUpperCase(),
          (r.getBoundingClientRect().left - br.left + pad) * S,
          (base + pad) * S,
        );
      }
      L.capH = cx.measureText("R").actualBoundingBoxAscent / S;
      g.glyphs("glyphs", distance(cx.getImageData(0, 0, W, H).data, W, H, S), W, H);
    }
    const capH = L.capH;
    // where the box sits once the copy is at rest
    const sr = molten.getBoundingClientRect(),
      off = new DOMMatrix(getComputedStyle(copy).transform),
      top = stageEl.getBoundingClientRect().top;
    L.type = {
      key,
      x: sr.left - off.e - pad,
      y: sr.top - top - off.f - pad,
      w: W / S,
      h: H / S,
      size,
      cap: [(pad + base - capH) / (H / S), (pad + base) / (H / S)],
    };
  }

  function measure() {
    const w = stageEl.clientWidth,
      h = stageEl.clientHeight,
      small = phone();
    const off = new DOMMatrix(getComputedStyle(copy).transform);
    const top = stageEl.getBoundingClientRect().top;
    const local = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - off.e, y: r.top - top - off.f, w: r.width, h: r.height };
    };
    const cta = local($(".btn", copy)),
      gut = copy.offsetLeft;
    const headline = Math.max(
      ...all(".wc-hero-display b").map((b) => {
        const r = document.createRange();
        r.selectNodeContents(b);
        return r.getBoundingClientRect().right - off.e;
      }),
    );
    L = { w, h, small, cta, gut, headline, type: L.type, capH: L.capH };
    L.words = cards.map((c) => {
      const r = $(".words", c.el);
      return r.offsetHeight + parseFloat(getComputedStyle(r).bottom);
    });
    if (small) {
      L.cw = Math.min(Math.max(w * 0.76, Math.min(w - 46, 268)), 355);
      L.ch = clamp(h * 0.2, 102, 176);
      L.pitch = L.cw + 12;
      L.by =
        h -
        Math.max(36, parseFloat(getComputedStyle(stageEl).getPropertyValue("--safe")) + 36 || 0);
      // Fit the face between the button and the badge. Let the bottom
      // of the illustration continue behind the transparent card.
      const hair = cta.y - Math.min(22, h * 0.028);
      const chin = L.by - Math.max(...L.words) - L.ch * 0.83;
      const aspect = 0.9007;
      const minWidth = Math.min(w * 1.06, h * 0.565);
      L.art = { w: clamp((chin - hair) / (0.59 * aspect), minWidth, w * 1.3) };
      L.art.h = L.art.w * aspect;
      L.art.x = (w - L.art.w) / 2;
      L.art.y = Math.max(hair, chin - L.art.h * 0.6);
      // Leave clearance for the bob and perspective of the open badge.
      L.badgeTop = L.art.y + L.art.h * 0.58 + 10;
      L.unit = L.ch;
    } else {
      L.gap = clamp(w * 0.011, 7, 20);
      L.ch = clamp(h * 0.205, 65, 214);
      L.by = h - clamp(h * 0.036, 10, 46);
      const ah = Math.max(h * (h < 530 ? 0.79 : 0.862), w * 0.33),
        aw = ah * 2.0967;
      L.art = {
        h: ah,
        w: aw,
        x: Math.max(w - aw * 0.93, headline * 0.985 - aw * 0.388),
        y: h * (h < 530 ? 0.19 : 0.118),
      };
      L.unit = L.ch;
    }
    if (heroStage.ready) buildType();
  }
  const aim = { x: 0, y: 0 },
    par = { x: 0, y: 0 },
    lamp = { x: 0, y: 0, tx: 0, ty: 0, on: 0, to: 0 };
  listen(
    window,
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || progress >= 1) return;
      aim.x = (e.clientX / innerWidth) * 2 - 1;
      aim.y = (e.clientY / innerHeight) * 2 - 1;
      if (lamp.on < 0.02) {
        lamp.x = e.clientX;
        lamp.y = e.clientY;
      }
      lamp.tx = e.clientX;
      lamp.ty = e.clientY;
      lamp.to = 1;
    },
    { passive: true },
  );
  listen(document.documentElement, "pointerleave", () => {
    lamp.to = 0;
  });
  function cycle(i) {
    // 0 = first shape, 1 = second, with the melt between them
    const T = 9.6,
      p = ((clock + 5 + i * 2.4) % T) / T,
      n = Math.floor((clock + 5 + i * 2.4) / T);
    const up = ss(0.34, 0.49, p),
      down = ss(0.84, 0.99, p),
      x = p < 0.6 ? clamp((p - 0.34) / 0.15) : clamp((p - 0.84) / 0.15);
    return { m: up - down, melt: Math.sin(Math.PI * x) ** 0.8 || 0, turns: n * 2 + up + down };
  }

  function drawHero(dt) {
    const g = heroStage.gl,
      { w, h, small } = L,
      t = clock;
    const e = clamp((progress - 0.18) / 0.74);
    const age = born === null ? 0.38 : clock - born;
    const k = 1 - Math.exp(-dt * 4.5);
    par.x += (aim.x - par.x) * k;
    par.y += (aim.y - par.y) * k;
    const lampV = [lamp.x, lamp.y, small ? 0 : lamp.on * 0.9];
    // Scrolling moves the camera in, never across: the picture always overfills the frame.
    const z = 1 + 0.06 * ss(0, 1, e) + 0.035 * (1 - ss(0, 2.2, age)),
      ax = w * 0.6,
      ay = h * 0.52;
    const A = L.art,
      rect = [ax + (A.x - ax) * z, ay + (A.y - ay) * z, A.w * z, A.h * z];
    const gone = ss(0.12, 0.58, e),
      lift = -h * 0.1 * e;
    copy.style.transform = `translate3d(0,${lift.toFixed(2)}px,0)`;
    copy.style.opacity = (1 - gone).toFixed(3);
    copy.style.visibility = gone > 0.99 ? "hidden" : "";

    // the headline's last word turns molten once it has arrived
    const type = [];
    if (L.type && g.tex.glyphs && g.prog.type) {
      if (typeAt === null && age > 1.55) {
        typeAt = clock;
        molten.classList.add("molten");
      }
      if (typeAt !== null) {
        const T = L.type;
        type.push({
          box: [T.x, T.y + lift, T.w, T.h],
          cap: T.cap,
          size: T.size,
          heat: ss(0, 1.7, clock - typeAt),
          lamp: lampV,
          show: 1 - gone,
        });
      }
    }

    // cards
    const open = cards.map((c) => c.open.step(dt));
    const slots_ = [];
    if (small) {
      slide.step(dt);
      // once, after the entrance, the deck shows that it moves
      if (!touched && age > 2.7 && age < 3.6)
        slide.to = 0.22 * (ss(2.7, 2.98, age) - ss(2.99, 3.4, age));
      if (!drag && age > 1.4 && Math.abs(slide.v - slide.to) < 0.12)
        setActive(clamp(Math.round(slide.to), 0, 3));
      cards.forEach((c, i) => {
        const d = i - slide.v,
          far = clamp(Math.abs(d)),
          s = 1 - 0.1 * far;
        slots_.push({
          w: L.cw * s,
          h: L.ch * s,
          x: w / 2 + d * L.pitch - Math.sign(d) * far * 4,
          b: L.by - L.ch * 0.05 * far,
          ry: clamp(d, -1, 1) * -0.34,
        });
      });
      dots.forEach((d, i) => {
        const n = 1 - clamp(Math.abs(i - slide.v));
        d.firstElementChild.style.width = (6 + 16 * n).toFixed(1) + "px";
        d.style.opacity = (0.34 + 0.66 * n).toFixed(2);
      });
    } else {
      const room = w - L.gut * 2 - L.gap * 3,
        sum = open.reduce((a, b) => a + 1 + 0.46 * b, 0);
      let x = L.gut;
      cards.forEach((c, i) => {
        const cw = (room * (1 + 0.46 * open[i])) / sum;
        slots_.push({ w: cw, h: L.ch * (1 + 0.22 * open[i]), x: x + cw / 2, b: L.by, ry: 0 });
        x += cw + L.gap;
      });
    }
    const eye = 1100,
      glass = [],
      pieces = [],
      hazeAt = [w / 2, h, 1, 0],
      hue = [0, 0, 0];
    cards.forEach((c, i) => {
      const s = slots_[i],
        fin = c.fin.step(dt),
        f = clamp(fin),
        o = clamp(open[i], 0, 1.2);
      if (born !== null && age > 0.25 + i * 0.11) c.in.to = 1;
      const rise = c.in.step(dt),
        sink = ss(0.06 + i * 0.035, 0.46 + i * 0.035, e),
        show = clamp(rise * 1.4) * (1 - sink);
      const cx = s.x,
        cy = s.b - s.h / 2 + (1 - rise) * h * 0.22 + sink * h * 0.16;
      const M = turn(c.rx.step(dt), c.ry.step(dt) + s.ry);
      c.mx.step(dt);
      c.my.step(dt);
      c.box = { left: cx - s.w / 2, top: cy - s.h / 2, width: s.w, height: s.h };
      c.el.style.width = s.w + "px";
      c.el.style.height = s.h + "px";
      c.el.style.opacity = show.toFixed(3);
      c.el.style.visibility = show < 0.01 ? "hidden" : "";
      c.el.style.transform = `translate3d(${cx - s.w / 2}px,${cy - s.h / 2}px,0) perspective(${eye}px) matrix3d(${M[0]},${M[1]},${M[2]},0,${M[3]},${M[4]},${M[5]},0,${M[6]},${M[7]},${M[8]},0,0,0,0,1)`;

      // the piece: rests at the card's shoulder, opens out of its top
      const cyc = cycle(i),
        S0 = Math.min(L.unit * 0.44, s.w * 0.32);
      const textTop = s.h / 2 - L.words[i];
      let S1 = L.unit * 0.7 * c.fit;
      if (small) {
        const room = L.by - L.words[i] - L.badgeTop;
        S1 = Math.min(L.unit * 0.53 * Math.min(c.fit, 1.3), s.w * 0.4, room / (2 * c.half));
      } else if (i === 0) S1 = Math.min(S1, (cy + textTop - (L.cta.y + L.cta.h) - 30) / 2 / c.half);
      else S1 = Math.min(S1, room4(s, c));
      S1 = Math.max(L.unit * 0.23, S1);
      const S = mix(S0, S1, f),
        bob = Math.sin(clock * 1.1 + i * 1.6) * L.unit * 0.016;
      const lx = mix(s.w / 2 - S0 * 1.02, 0, ss(0, 1, f)),
        ly = mix(-s.h / 2 + S0 * 0.46, textTop - 4 - S1 * c.half, f) + bob;
      const depth = 46 * f,
        q = [
          M[0] * lx + M[3] * ly + M[6] * depth,
          M[1] * lx + M[4] * ly + M[7] * depth,
          M[2] * lx + M[5] * ly + M[8] * depth,
        ],
        pk = eye / (eye - q[2]);
      const ox = cx + q[0] * pk,
        oy = cy + q[1] * pk;
      const pour = Math.sin(Math.PI * clamp(f)),
        hatch = 1 - clamp((rise - 0.3) * 1.5);
      const sway = 0.4 * Math.sin(clock * 0.62 + i * 1.3),
        lean = 0.1 * Math.sin(clock * 0.47 + i);
      const yaw =
        mix(sway + cyc.turns * Math.PI * 2, Math.round(cyc.turns) * Math.PI * 2, f) +
        fin * Math.PI * 2 +
        c.ry.v * 1.7 +
        s.ry * 0.8;
      let R = turn(mix(lean, 0, f) + c.rx.v * 1.7, yaw);
      R = spinZ(R, mix(0.05 * Math.sin(clock * 0.8 + i), 0, f));
      // leaving, the metal slumps back into a drop
      const blend = [
          cyc.m,
          Math.min(1, Math.max(cyc.melt * (1 - f), pour, hatch, sink * 1.15)),
          ss(0.18, 0.72, f),
        ],
        layer = [c.a, c.b, c.art];
      const since = clock - c.rip.at,
        ripple = [c.rip.x, c.rip.y, since * 420, since < 1.6 ? Math.exp(-since * 2.6) : 0];
      if (fin > 0.9 && !c.landed) {
        c.landed = true;
        c.glintAt = clock;
      } else if (fin < 0.4) c.landed = false;
      const gl = clock - c.glintAt,
        glint = gl < 1.1 ? gl * 3.6 - 1.9 : 9;
      const shared = { layer, blend, hue: c.hue, show };
      if (show > 0.002 && cx + s.w * 0.7 > 0 && cx - s.w * 0.7 < w)
        glass.push({
          ...shared,
          card: [cx, cy, s.w / 2, s.h / 2],
          turn: M,
          eye,
          rip: ripple,
          touch: [c.mx.v, c.my.v],
          on: o > 1 ? 1 : o,
          seed: i * 2.1,
          obj: [lx, ly, S, 0],
          z: f,
          lamp: lampV,
        });
      pieces.push({
        ...shared,
        obj: [ox, oy, S * pk, 0],
        turn: R,
        fin: f,
        spin: clock * 0.42 + i,
        art: i,
        z: f,
        glint,
      });
      const p = f * show;
      if (p > hazeAt[3]) {
        hazeAt[0] = ox;
        hazeAt[1] = oy;
        hazeAt[2] = L.unit * (small ? 1.5 : 2.2);
        hazeAt[3] = p * (small ? 0.6 : 1);
        hue.splice(0, 3, ...c.hue);
      }
    });
    glass.sort((a, b) => a.z - b.z);
    pieces.sort((a, b) => a.z - b.z);

    const btns = [buttonDraw(dt, { ...L.cta, y: L.cta.y + lift }, (1 - gone) * ss(0.3, 1, age))];
    const hidden = e >= 0.6;
    if (deck.inert !== hidden) deck.inert = hidden;
    stageEl.style.setProperty("--dots", 1 - ss(0.1, 0.48, e));
    g.render({
      t,
      drift: e * 0.22,
      cards: glass,
      pieces,
      buttons: btns,
      type,
      force: dirty,
      interval: heroStage.slow ? 1 / 31 : 0,
      scene: {
        field: "field",
        art: "art",
        letters: "letters",
        fx: "fx",
        rect,
        par: [par.x, par.y],
        sun: small ? [0.902, 0.4996, 0.05, 0] : [0.693, 0.5289, 0.0221, 0],
        spark: small ? [0.673, 0.504, 0.068, 0.547] : [0.5811, 0.4288, 0.786, 0.3515],
        haze: hazeAt,
        hazeInk: hue,
        out_: ss(0.3, 1, e) * 0.28,
        phone: small ? 1 : 0,
        textw: small ? 1 : L.headline,
        floorY: small ? L.by - L.ch * 0.55 : h * 0.93,
        live: 1,
        lettersOn: small ? 0 : 1,
        intro: age,
        lamp: lampV,
      },
    });
    dirty = false;
  }
  function room4(s, c) {
    return Math.min(s.w * 0.49, (s.b - L.h * 0.42) / 2 / c.half);
  }
  const gl = heroStage.gl;
  const gaps = [];
  function fit(reset) {
    if (reset) {
      heroStage.limit = Math.max(
        1,
        Math.min(devicePixelRatio || 1, L.small ? 1.5 : 2, Math.sqrt(3100000 / (L.w * L.h))),
      );
      heroStage.slow = false;
      gaps.length = 0;
    }
    gl.resize(L.w, L.h, heroStage.limit);
    dirty = true;
  }
  function wake() {
    const live =
      heroStage.ready && playing && progress < 0.915 && !document.hidden && !pageCovered() && !abort.signal.aborted;
    if (!live) {
      cancelAnimationFrame(raf);
      raf = last = 0;
    } else if (!raf) raf = requestAnimationFrame(tick);
    const value = String(live);
    if (stageEl.dataset.running !== value) stageEl.dataset.running = value;
  }
  function tick(time) {
    raf = 0;
    const gap = last ? Math.max(0, time - last) : 0,
      dt = Math.min(0.064, gap / 1000);
    last = time;
    clock += dt;
    const k = 1 - Math.exp(-dt * 10);
    lamp.x += (lamp.tx - lamp.x) * k;
    lamp.y += (lamp.ty - lamp.y) * k;
    lamp.on += (lamp.to - lamp.on) * (1 - Math.exp(-dt * 3));
    try {
      if (clock > 2.5 && gap > 0 && gaps.push(gap) >= 72) {
        const median = gaps.sort((a, b) => a - b)[36];
        gaps.length = 0;
        if (median > 21) {
          if (heroStage.limit > 1) {
            heroStage.limit = Math.max(1, heroStage.limit - 0.25);
            fit(false);
          } else heroStage.slow = true;
        }
      }
      drawHero(dt);
      wake();
    } catch (error) {
      failed(error);
    }
  }
  function show() {
    if (playing) return;
    playing = true;
    born = 0;
    wake();
  }
  function update(value) {
    dirty = dirty || progress !== value;
    progress = value;
    if (pendingResize && progress < 0.915 && !resizeFrame)
      resizeFrame = requestAnimationFrame(resize);
    wake();
  }
  let pendingResize = false;
  function resize() {
    resizeFrame = 0;
    if (!heroStage.ready) return;
    // A toolbar animation further down the page must not redraw the hero.
    pendingResize = progress >= 0.915;
    if (pendingResize) return;
    try {
      const old = L.small, oldWidth = L.w;
      measure();
      if (old !== L.small) {
        setActive(-1);
        drag = null;
        dragged = false;
        slide.v = slide.to = slide.s = 0;
        loadCoast().catch(failed);
      }
      fit(oldWidth !== L.w || old !== L.small);
      drawHero(0);
      wake();
    } catch (error) {
      failed(error);
    }
  }
  async function loadCoast() {
    const id = ++generation,
      suffix = phone() ? "-phone" : "";
    const [art, fx] = await Promise.all(
      ["coast", "fx"].map(async (name) => {
        const img = new Image();
        img.src = root + name + suffix + ".webp";
        await img.decode();
        return img;
      }),
    );
    if (abort.signal.aborted || id !== generation) return;
    await Promise.all([gl.texture("art", art), gl.texture("fx", fx)]);
    dirty = true;
  }
  const ro = new ResizeObserver(() => {
    if (!resizeFrame) resizeFrame = requestAnimationFrame(resize);
  });
  listen(document, "visibilitychange", wake);
  listen(window, PAGE_COVER_EVENT, wake);
  async function start() {
    await Promise.all([
      document.fonts.ready,
      gl.programs(phone()),
      loadCoast(),
      gl.texture("letters", root + "letters.png"),
      gl.metal(root + "fields.png", root + "works.webp"),
    ]);
    if (abort.signal.aborted) return;
    measure();
    fit(true);
    buildType();
    if (abort.signal.aborted || gl.gl.isContextLost()) return;
    heroStage.ready = true;
    drawHero(0);
    stageEl.dataset.molten = "ready";
    ro.observe(stageEl);
    ro.observe(copy);
    ready();
    wake();
  }
  start().catch((error) => {
    if (!abort.signal.aborted) failed(error);
  });
  function dispose() {
    if (abort.signal.aborted) return;
    abort.abort();
    ro.disconnect();
    cancelAnimationFrame(resizeFrame);
    cancelAnimationFrame(raf);
    gl.dispose();
    delete stageEl.dataset.molten;
    delete stageEl.dataset.running;
    molten.classList.remove("molten");
    deck.inert = false;
    copy.removeAttribute("style");
    for (const c of cards) {
      c.el.removeAttribute("style");
      c.el.classList.remove("open");
    }
  }
  return { show, update, dispose };
}
