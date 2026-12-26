import { gsap, ScrollTrigger } from "@/lib/motion/gsap";

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const loadImg = (src) =>
  new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });

/* ===== sticker / object pile · the sticker-wall physics, generalised =====
   defs: [{ src | html, w: base width (px), label, die: true|false, k: collider factor }] */
export function mountStickerPile(
  { listen, delay, observe, frameRequest, cancelFrame, signal },
  layer,
  defs,
  {
    count = 12,
    base = () => clamp(innerWidth * 0.11, 96, 190),
    section,
    kickOnReturn = true,
    clickSpawn = true,
    cap = 30,
    wallTop = false,
    spinOnContact = true,
  } = {},
) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bodies = [];
  let W = 0,
    H = 0,
    z = 10,
    running = false,
    spawnI = 0;
  const bounds = () => {
    W = layer.clientWidth;
    H = layer.clientHeight;
  };
  bounds();
  listen(window, "resize", bounds);
  const sizes = {};
  async function spawn(def, x, y, o = {}) {
    let w = Math.round(base() * (def.w || 1) * (o.scale || 0.88 + Math.random() * 0.24)),
      h = w;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "pb " + (def.die === false ? "flat" : "die");
    el.style.zIndex = ++z;
    if (def.html) {
      el.innerHTML = `<div class="pbx">${def.html}</div>`;
      h = Math.round(w * (def.ratio || 1));
    } else {
      const r =
        sizes[def.src] ||
        (sizes[def.src] = await loadImg(def.src)
          .then((im) => im.naturalHeight / im.naturalWidth)
          .catch(() => 1));
      h = Math.round(w * r);
      if (h > w * 1.25) {
        w = Math.round((w * 1.25 * w) / h);
        h = Math.round(w * r);
      }
      el.innerHTML = `<img src="${def.src}" alt="${def.label || ""}" draggable="false">`;
    }
    if (signal.aborted) return;
    if (def.bw) el.style.setProperty("--bw", def.bw + "px");
    el.style.width = w + "px";
    el.style.height = h + "px";
    layer.appendChild(el);
    const b = {
      el,
      def,
      x,
      y,
      vx: o.vx ?? (Math.random() - 0.5) * 200,
      vy: o.vy ?? 0,
      a: o.a ?? (Math.random() - 0.5) * 0.8,
      va: (Math.random() - 0.5) * 4,
      w,
      h,
      r: Math.min(w, h) * (def.k || 0.44),
      drag: false,
    };
    bodies.push(b);
    if (bodies.length > cap) {
      const old = bodies.shift();
      gsap.to(old.el, { scale: 0, autoAlpha: 0, duration: 0.3, onComplete: () => old.el.remove() });
    }
    if (def.onTap)
      listen(el, "click", (event) => {
        if (event.detail === 0) def.onTap(b);
      });
    bindDrag(b);
    render(b);
    start();
    return b;
  }
  const render = (b) =>
    (b.el.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px,0) rotate(${b.a.toFixed(3)}rad)`);
  function step(dt) {
    const G = 2600,
      e = 0.22;
    for (const b of bodies) {
      if (b.drag) continue;
      b.vy += G * dt;
      b.vx *= 0.999;
      b.va *= 0.992;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
    }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < bodies.length; i++)
        for (let j = i + 1; j < bodies.length; j++) {
          const p = bodies[i],
            q = bodies[j],
            dx = q.x - p.x,
            dy = q.y - p.y,
            rs = p.r + q.r,
            d2 = dx * dx + dy * dy;
          if (d2 >= rs * rs || d2 === 0) continue;
          const d = Math.sqrt(d2),
            nx = dx / d,
            ny = dy / d,
            ov = rs - d,
            mp = p.drag ? 0 : 1,
            mq = q.drag ? 0 : 1,
            tot = mp + mq;
          if (!tot) continue;
          p.x -= (nx * ov * mp) / tot;
          p.y -= (ny * ov * mp) / tot;
          q.x += (nx * ov * mq) / tot;
          q.y += (ny * ov * mq) / tot;
          const rvx = q.vx - p.vx,
            rvy = q.vy - p.vy,
            vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const jn = (-(1 + e) * vn) / tot;
            p.vx -= jn * nx * mp;
            p.vy -= jn * ny * mp;
            q.vx += jn * nx * mq;
            q.vy += jn * ny * mq;
            if (spinOnContact) {
              const vt = rvx * -ny + rvy * nx;
              p.va -= (vt / p.r) * 0.08 * mp;
              q.va += (vt / q.r) * 0.08 * mq;
            } else {
              if (!p.drag) p.va = 0;
              if (!q.drag) q.va = 0;
            }
          }
        }
      for (const b of bodies) {
        if (b.drag) continue;
        if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx = Math.abs(b.vx) * 0.35;
        }
        if (b.x + b.r > W) {
          b.x = W - b.r;
          b.vx = -Math.abs(b.vx) * 0.35;
        }
        if (wallTop && b.y - b.r < 0 && b.vy < 0) {
          b.y = b.r;
          b.vy = -b.vy * 0.3;
        }
        if (b.y + b.r > H) {
          b.y = H - b.r;
          if (b.vy > 0) b.vy = -b.vy * e;
          b.vx *= 0.94;
          b.va = spinOnContact ? b.va * 0.7 + (b.vx / b.r) * 0.3 : 0;
          if (Math.abs(b.vy) < 30) b.vy = 0;
        }
      }
    }
  }
  let last = 0,
    raf = 0,
    visible = true;
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    for (let s = 0; s < 4; s++) step(dt / 4);
    bodies.forEach(render);
    if (running && visible) raf = frameRequest(loop);
  }
  function start() {
    if (!running && !reduce) {
      running = true;
      last = performance.now();
      raf = frameRequest(loop);
    }
  }
  observe(layer, ([en]) => {
    visible = en.isIntersecting;
    if (visible && running) {
      cancelFrame(raf);
      last = performance.now();
      raf = frameRequest(loop);
    }
  });
  function bindDrag(b) {
    let downX = 0, downY = 0, moved = false;
    let ox = 0,
      oy = 0,
      lt = 0,
      lx = 0,
      ly = 0;
    listen(b.el, "pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      downX = e.clientX;
      downY = e.clientY;
      moved = false;
      e.preventDefault();
      e.stopPropagation();
      b.el.setPointerCapture(e.pointerId);
      const r = layer.getBoundingClientRect();
      ox = e.clientX - r.left - b.x;
      oy = e.clientY - r.top - b.y;
      lt = performance.now();
      lx = b.x;
      ly = b.y;
      b.drag = true;
      b.vx = b.vy = 0;
      b.el.classList.add("drag");
      b.el.style.zIndex = ++z;
      start();
    });
    listen(b.el, "pointermove", (e) => {
      if (!b.drag || !e.isPrimary) return;
      moved ||= Math.hypot(e.clientX - downX, e.clientY - downY) > 6;
      const r = layer.getBoundingClientRect(),
        now = performance.now(),
        dt = Math.max((now - lt) / 1000, 1 / 240);
      const nx = clamp(e.clientX - r.left - ox, b.r, W - b.r),
        ny = clamp(e.clientY - r.top - oy, -H, H - b.r);
      b.vx = b.vx * 0.5 + ((nx - lx) / dt) * 0.5;
      b.vy = b.vy * 0.5 + ((ny - ly) / dt) * 0.5;
      b.va = b.vx / 900;
      b.x = nx;
      b.y = ny;
      lx = nx;
      ly = ny;
      lt = now;
      if (reduce) render(b);
    });
    const up = (event) => {
      if (!b.drag) return;
      b.drag = false;
      b.el.classList.remove("drag");
      b.vx = clamp(b.vx, -3200, 3200);
      b.vy = clamp(b.vy, -3200, 3200);
      if (!spinOnContact) b.va = clamp(b.va, -2, 2);
      if (event.type === "pointerup" && !moved) b.def.onTap?.(b);
    };
    listen(b.el, "pointerup", up);
    listen(b.el, "pointercancel", up);
  }
  if (clickSpawn)
    listen(layer, "click", (e) => {
      if (e.target !== layer) return;
      const r = layer.getBoundingClientRect();
      spawn(defs[spawnI++ % defs.length], e.clientX - r.left, e.clientY - r.top, {
        vy: -500,
        vx: (Math.random() - 0.5) * 400,
      });
    });
  const n =
    innerWidth < 700 ? Math.ceil(count * 0.6) : innerWidth < 1100 ? Math.ceil(count * 0.8) : count;
  const ready = (document.fonts ? document.fonts.ready : Promise.resolve()).then(
    () =>
      new Promise((res) => {
        for (let i = 0; i < n; i++) {
          const def = defs[i % defs.length];
          spawnI = i + 1;
          const x = W * (0.08 + 0.84 * ((i * 0.618) % 1));
          delay(
            () => {
              spawn(def, x, -160 - Math.random() * 200, { vy: 200 + Math.random() * 300 });
              if (i === n - 1) res();
            },
            reduce ? 0 : 450 + i * 130,
          );
        }
        if (reduce)
          delay(() => {
            for (let k = 0; k < 900; k++) step(1 / 240);
            bodies.forEach(render);
          }, 700);
      }),
  );
  const kick = (f = 1) => {
    bodies.forEach((b) => {
      b.vy -= (500 + Math.random() * 700) * f;
      b.vx += (Math.random() - 0.5) * 600 * f;
      b.va += (Math.random() - 0.5) * 6 * f;
    });
    start();
  };
  if (kickOnReturn && section)
    ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom 30%",
      onEnterBack: () => kick(),
    });
  return { spawn, bodies, kick, ready, step, render: () => bodies.forEach(render) };
}
