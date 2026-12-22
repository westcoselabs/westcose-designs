import { basis, createGlassPane } from "./web-glass-pane.mjs";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = (t) => t * t * (3 - 2 * t),
  io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  lag = (dt, ms) => 1 - Math.exp(-dt / ms);
const FINE = [
    1410, 1380, 1350, 1320, 1290, 1260, 1230, 1200, 1170, 1140, 1110, 1080,
    1050, 1023, 995, 965, 935, 905, 875, 845, 815, 785, 767, 740, 712, 685, 658,
    630, 602, 575, 548, 520, 494, 468, 442, 416,
  ],
  COARSE = [
    1380, 1320, 1260, 1200, 1140, 1080, 1030, 980, 930, 880, 830, 790, 750, 700,
    650, 600, 550, 500, 460, 425,
  ];
/* deep: how far down each homepage the scroll goes, at desktop and phone width, in that page's own pixels */
const SITES = [
  { id: "riley", deep: [0, 520], widths: FINE },
  { id: "estate", deep: [230, 130], widths: COARSE },
  { id: "trends", deep: [1900, 1750], widths: COARSE },
  { id: "barber", deep: [1850, 1900], widths: COARSE },
  { id: "strands", deep: [1900, 1700], widths: COARSE },
];
const TILES = [
  ["strands", "projects"],
  ["world", "projects/westcose-world"],
  ["barber", "projects/barber-refinery"],
  ["fight", "projects/citryn-fight-club"],
  ["estate", "projects/estate-sales-bakersfield"],
  ["shitbird", "games/shitbird"],
  ["riley", "projects/simply-decorated"],
  ["forms", "projects/gitpress-forms"],
  ["trends", "projects/trends-collision"],
  ["loot", "games/arcade/low-tide-loot"],
  ["fma", "projects/first-medical-associates"],
  ["doopify", "projects/doopify"],
  ["os", "projects/westcose-labs-os"],
];

export function mountGlass(show, compact, onFailure) {
  const $ = (s, parent = show) => parent.querySelector(s);
  const $$ = (s, parent = show) => [...parent.querySelectorAll(s)];
  const controller = new AbortController();
  const { signal } = controller;
  const on = (target, name, callback, options) =>
    target.addEventListener(name, callback, { ...options, signal });
  const canvas = $("canvas");
  const glass = createGlassPane(canvas, signal);
  if (!glass) return;
  const m = compact;
  const files = new Map();
  function blob(file) {
    if (!files.has(file)) {
      files.set(
        file,
        fetch("/website-design/media/" + file, { signal }).then((response) => {
          if (!response.ok)
            throw new Error("Missing web design capture: " + file);
          return response.blob();
        }),
      );
    }
    return files.get(file);
  }
  const shots = new Map();
  let stamp = 0,
    dirty = true;
  function shot(key, f, W, crop) {
    const have = shots.get(key);
    if (have) {
      have.used = ++stamp;
      return have;
    }
    const q = { key, W, used: ++stamp, tex: null, tall: 1, top: 0 };
    shots.set(key, q);
    q.wait = blob(f)
      .then((b) => createImageBitmap(b))
      .then(async (b) => {
        const scale = b.width / W,
          high = Math.min(b.height, Math.round(crop * scale), glass.MAX);
        if (high < b.height) {
          const c = await createImageBitmap(b, 0, 0, b.width, high);
          b.close();
          b = c;
        }
        if (signal.aborted || !shots.has(key)) return b.close();
        q.tex = glass.picture(b);
        q.tall = b.height / scale;
        b.close();
        dirty = true;
        tidy();
      })
      .catch(() => {
        if (!signal.aborted) onFailure();
      });
    return q;
  }
  /* pages are big: let go of the ones that have not been looked at for longest */
  function tidy() {
    for (const [test, most] of [
      [/^(page|long)/, m ? 5 : 7],
      [/^w/, 16],
    ]) {
      const held = [...shots.values()]
        .filter((q) => q.tex && test.test(q.key))
        .sort((a, b) => a.used - b.used);
      while (held.length > most) {
        const q = held.shift();
        glass.drop(q.tex);
        shots.delete(q.key);
      }
    }
  }
  const top = (i) => shot("top" + i, `top-${SITES[i].id}.webp`, 1440, 900),
    ptop = (i) => shot("ptop" + i, `top-${SITES[i].id}-phone.webp`, 390, 844);
  const page = (i) =>
      shot("page" + i, `full-${SITES[i].id}-1440.webp`, 1440, 2950),
    long = (i) => shot("long" + i, `full-${SITES[i].id}-390.webp`, 390, 2800),
    at = (i, w) => shot("w" + i + "-" + w, `${SITES[i].id}-${w}.webp`, w, 900);
  const view = (q, y = 0) =>
    q && q.tex
      ? {
          tex: q.tex,
          W: q.W,
          top: clamp(y, 0, Math.max(0, q.tall - 60)),
          tall: q.tall,
        }
      : null;
  /* the best picture we hold of site i on a screen W wide, scrolled down by y */
  function look(i, W, y, hero) {
    if (W > 1425) return view(hero ? top(i) : page(i), y) || view(top(i), y);
    if (W < 403) return view(long(i), y) || view(ptop(i), y);
    const list = SITES[i].widths;
    let k = 0;
    list.forEach((w, n) => {
      if (Math.abs(Math.log(w / W)) < Math.abs(Math.log(list[k] / W))) k = n;
    });
    for (const n of [k, k + 1, k - 1, k + 2, k - 2, k + 3])
      if (list[n]) at(i, list[n]);
    let best = null,
      d = 9;
    for (const q of shots.values()) {
      if (
        !q.tex ||
        !(
          q.key.startsWith("w" + i + "-") ||
          q.key === "top" + i ||
          q.key === "long" + i
        )
      )
        continue;
      const e = Math.abs(Math.log(q.W / W));
      if (e < d) {
        d = e;
        best = q;
      }
    }
    return view(best, 0);
  }

  /* ---------- the timeline, in screens of scroll ---------- */
  const OPEN = 1,
    SHRINK = [1.35, 2.85],
    PHONE = 3.35,
    SPLIT = m ? 0.55 : 1.15,
    HOLD = 1.1,
    TURN = 0.55;
  const from = (k) => (k ? PHONE + SPLIT + (k - 1) * (HOLD + TURN) : OPEN),
    LAST = from(4) + HOLD,
    LABS = 1.35,
    LEN = LAST + LABS + 0.5;

  const pin = $(".pin"),
    opening = $(".opening"),
    finale = $(".finale"),
    side = $(".side"),
    chrome = $(".chrome"),
    tabs = $$(".chrome a"),
    read = $(".chrome output"),
    grip = $(".grip"),
    hint = $(".hint"),
    arts = $$(".site"),
    range = $("#web-screen-width"),
    says = $$("#riley [data-at]"),
    tip = $(".tip"),
    shade = $(".shade");
  let vw = 1,
    vh = 1,
    G = {},
    y = 0,
    raf = 0,
    last = 0,
    active = -1,
    phase = "",
    W = 1440,
    own = null,
    pull = null,
    used = false,
    mx = 0,
    my = 0,
    tx = 0,
    ty = 0,
    seen = false,
    sig = "",
    squash = 0,
    hotId = null,
    hotK = 0,
    started = 0,
    live = false;
  const hero = { a: 0, b: 0, t: 0, next: 4200, fast: false };

  function size() {
    const box = pin.getBoundingClientRect();
    vw = box.width;
    vh = box.height;
    const sv = innerHeight < vh ? innerHeight : vh,
      pad = side.offsetLeft,
      P = Math.max(1100, vw * 1.15);
    glass.size(vw, vh, m ? 2 : 1.6);
    const C = m ? 46 : 54,
      rim = m ? 7 : 9,
      rimB = m ? 5 : 8,
      gap = m ? 14 : 28;
    if (m) {
      const floor = sv - side.offsetHeight - 30,
        w = Math.min(vw - 28, 780),
        top = 16,
        h1 = floor - 8 - top - rim * 2,
        h0 = (w - rim * 2) / 1.6;
      G = {
        sv,
        P,
        C,
        rim,
        rimB,
        gap,
        floor,
        cx: vw / 2,
        big: w - rim * 2,
        dock: w - rim * 2,
        h1,
        w1: Math.min(w - rim * 2, vw > 560 ? h1 * 0.72 : 1e4),
      };
      G.h0 = Math.min(h0, h1 - C);
      G.ph = (G.h0 + C + rim) * 0.9;
    } else {
      const left = side.offsetLeft + side.offsetWidth + vw * 0.045,
        area = vw - Math.max(pad, 40) - left;
      let pw = 200,
        dock = 600;
      for (let i = 0; i < 6; i++) {
        dock = Math.min(area - gap - pw - rim * 2, (vh * 0.8 - C - rim) * 1.6);
        pw = (dock / 1.6 + C + rim) * 0.86 * 0.482;
      }
      const h = dock / 1.6 + C + rim,
        foot = vh * 0.472 + h / 2,
        floor = foot + 12,
        big = Math.max(
          dock,
          Math.min(area * 0.93, (foot - 54 - C - rim) * 1.6),
        );
      G = {
        sv,
        P,
        C,
        rim,
        rimB,
        gap,
        floor,
        area,
        left,
        cx: left + area / 2,
        dock,
        big,
        ph: h * 0.86,
        h1: Math.min(foot - 34 - rim * 2, 720),
      };
      G.row = left + (area - (dock + rim * 2 + gap + pw)) / 2;
    }
    G.pw = ((G.ph - rimB * 2) * 390) / 844 + rimB * 2;
    G.eye = [vw * 0.5, m ? vh * 0.4 : vh * 0.44, P];
    G.foot = G.floor - (m ? 8 : 12);
    /* where the glass stands in the opening: as large as the room beside the words allows */
    const f = frameFor(1440, G.big),
      low = m
        ? $(".opening .actions").getBoundingClientRect().bottom - box.top
        : 0,
      total = f.w + G.gap * 1.3 + G.pw;
    if (m) {
      const rise = Math.min(44, sv * 0.06),
        free = sv - low - rise - 52;
      G.hero = fitted(
        { x: 0, y: 0, z: 0, rx: 2, ry: -20, rz: 0, s: 1, a: 1 },
        total,
        f.h,
        14,
        vw - 12,
        Math.max(120, free),
      );
      G.rise = rise;
      G.hero.y = low + rise + 12 + f.h * G.hero.s * 0.53;
      G.heroFloor = G.hero.y + f.h * G.hero.s * 0.5 + 10;
    } else {
      const l =
        opening.offsetLeft +
        Math.max(
          ...$$(".opening .web-display > span").map((e) => e.offsetLeft + e.offsetWidth),
        ) +
        vw * 0.028;
      G.hero = fitted(
        { x: 0, y: vh * 0.555, z: 0, rx: 2, ry: -24, rz: 0, s: 1, a: 1 },
        total,
        f.h,
        l,
        vw - Math.max(26, vw * 0.022),
        vh * 0.6,
      );
      G.heroFloor = G.hero.y + f.h * G.hero.s * 0.5 + 20;
    }
    const cw = m ? vw * 0.46 : clamp(vw * 0.205, 220, 430),
      ch = cw * 0.655;
    G.cell = [cw, ch];
    G.wall = m
      ? { x: vw * 0.52, y: sv * 0.225, z: -60, rx: 0, ry: -24, rz: 0, s: 1 }
      : { x: vw * 0.715, y: vh * 0.5, z: -140, rx: 0, ry: -31, rz: 0, s: 1 };
    G.wallFloor = G.wall.y + ch * 1.5 + 14;
    if (m) shade.style.setProperty("--floor", G.floor + "px");
    dirty = true;
  }
  /* turn it, then size and slide it until its corners touch the room it has */
  function fitted(p, w, h, l, r, tall) {
    const b = basis(p.ry, p.rx, 0),
      across = () => {
        const xs = [];
        let high = 0;
        for (const i of [-1, 1]) {
          const ys = [];
          for (const j of [-1, 1]) {
            const q = [0, 1, 2].map(
                (n) => ((b.x[n] * i * w) / 2 + (b.y[n] * j * h) / 2) * p.s,
              ),
              k = G.P / (G.P - q[2] - p.z);
            xs.push(G.eye[0] + (p.x + q[0] - G.eye[0]) * k);
            ys.push((p.y + q[1] - G.eye[1]) * k);
          }
          high = Math.max(high, ys[1] - ys[0]);
        }
        return [Math.min(...xs), Math.max(...xs), high];
      };
    p.x = (l + r) / 2;
    p.s = 0.6;
    for (let i = 0; i < 14; i++) {
      const [a, c, high] = across();
      p.s *= Math.min((r - l) / (c - a), tall / high);
      const [d, e] = across();
      p.x += (l + r) / 2 - (d + e) / 2;
    }
    return p;
  }
  /* outer size of the window for a given screen width */
  function frameFor(W, base) {
    const t = (1440 - W) / 1050,
      w = m ? mix(base, G.w1, t) : W * mix(base / 1440, G.h1 / 844, t),
      h0 = m ? G.h0 : base / 1.6,
      b = m ? 0 : clamp((470 - W) / 74),
      bar = G.C * (1 - b),
      h = m ? mix(h0, G.h1 - G.C, t) : mix(h0, G.h1, t);
    return {
      w: w + G.rim * 2,
      h: Math.min(h + Math.max(bar, G.rim) + G.rim, m ? 1e4 : G.foot - 26),
      b,
      bar,
    };
  }
  function widthFor(w, base) {
    let a = 390,
      b = 1440;
    for (let i = 0; i < 18; i++) {
      const c = (a + b) / 2;
      if (frameFor(c, base).w < w) a = c;
      else b = c;
    }
    return (a + b) / 2;
  }

  function setPhase(p) {
    if (p === phase) return;
    phase = pin.dataset.phase = p;
    opening.inert = p !== "open";
    side.inert = chrome.inert = p !== "sites";
    finale.inert = p !== "labs";
  }
  function activate(k) {
    if (k === active) return;
    active = k;
    own = null;
    arts.forEach((a, i) => {
      a.classList.toggle("on", i === k);
      a.inert = i !== k;
    });
    tabs.forEach((t, i) =>
      i === k
        ? t.setAttribute("aria-current", "true")
        : t.removeAttribute("aria-current"),
    );
    if (live) {
      page(k);
      long(k);
      if (SITES[k + 1]) {
        page(k + 1);
        long(k + 1);
      }
    }
  }

  /* while nobody scrolls, the opening turns through all five sites */
  function wander(dt, resting) {
    if (hero.t > 0) {
      hero.t = Math.min(1, hero.t + dt / (hero.fast ? 520 : 1500));
      if (hero.t >= 1) {
        hero.a = hero.b;
        hero.t = 0;
        hero.next = 3600;
      }
    } else if (!resting) {
      if (hero.a) {
        hero.b = 0;
        hero.fast = true;
        hero.t = 0.001;
      }
    } else if ((hero.next -= dt) < 0) {
      const n = (hero.a + 1) % 5;
      if (top(n).tex && ptop(n).tex) {
        hero.b = n;
        hero.fast = false;
        hero.t = 0.001;
        top((n + 1) % 5);
        ptop((n + 1) % 5);
      }
    }
  }

  /* tab i hands over to tab j; before the other windows have folded in, theirs take no room */
  function layTabs(w, i, j, f, shown, room4) {
    const pad = 8,
      full = m ? 34 : 38,
      one = full * room4,
      room = w - pad * 2 - (m ? 0 : 92),
      space = room - full * 4 - 8,
      wide =
        space < 150
          ? Math.max(40, 40 + ((space - 90) * 110) / 60)
          : Math.min(space, m ? 230 : 262),
      name = clamp((wide - 110) / 40),
      xs = [];
    let x = pad;
    tabs.forEach((t, n) => {
      const k = i === j ? +(n === i) : n === i ? 1 - f : n === j ? f : 0,
        ww = mix(one, wide, ease(k));
      xs.push([x, ww]);
      t.style.width = ww.toFixed(1) + "px";
      t.style.transform = `translateX(${x.toFixed(1)}px)`;
      t.style.setProperty(
        "--k",
        (0.45 + (k - 0.45) * (k > 0.45 ? name : 1)).toFixed(3),
      );
      x += ww + 2 * Math.max(k, room4);
    });
    const lead = ease(clamp(f * 1.5)),
      trail = ease(clamp(f * 1.5 - 0.5)),
      l = mix(xs[i][0], xs[j][0], j > i ? trail : lead),
      r = mix(xs[i][0] + xs[i][1], xs[j][0] + xs[j][1], j > i ? lead : trail);
    chrome.style.opacity = shown;
    return { l, r, xs };
  }

  function frame(now) {
    raf = 0;
    if (!seen || document.hidden) return;
    const dt = Math.min(60, now - last || 16),
      real = now - last;
    last = now;
    const box = show.getBoundingClientRect(),
      time = now / 1000;
    const goal = clamp(-box.top / vh, 0, LEN);
    y = Math.abs(goal - y) > 3.2 ? goal : mix(y, goal, lag(dt, 80));
    if (Math.abs(goal - y) < 0.0004) y = goal;
    const seg = (a, b) => clamp((y - a) / (b - a)),
      open = seg(0, OPEN),
      go = io(clamp(open * 1.08)),
      labs = seg(LAST, LAST + LABS),
      L = io(clamp(labs * 1.18));

    /* which site, and how far into the change to the next one */
    let k = 0,
      turn = 0;
    const split = seg(PHONE, PHONE + SPLIT);
    if (y >= PHONE && y < PHONE + SPLIT) turn = split;
    else if (y >= PHONE) {
      k = clamp(Math.floor((y - PHONE - SPLIT) / (HOLD + TURN)) + 1, 1, 4);
      if (k < 4) turn = clamp((y - from(k) - HOLD) / TURN);
    }
    const next = Math.min(4, k + 1),
      swap = k === 0 && y >= PHONE,
      deep = (i) =>
        i
          ? ease(clamp((y - from(i) - 0.05) / (HOLD - 0.08)))
          : ease(seg(SHRINK[1] + 0.05, PHONE));
    setPhase(labs > 0.16 ? "labs" : open > 0.56 ? "sites" : "open");
    pin.toggleAttribute("data-pinned", open > 0.5 && box.bottom > vh * 0.9);
    activate(turn > (swap && !m ? 0.42 : 0.5) ? next : k);
    wander(dt, open < 0.02 && live);
    tx = mix(tx, mx, lag(dt, 220));
    ty = mix(ty, my, lag(dt, 220));

    /* screen width. The scroll narrows Riley's site; the edge or the slider narrows any of them */
    const part = swap && !m,
      dock = !m && y >= PHONE + SPLIT,
      grow = part ? io(clamp((split - 0.44) / 0.56)) : 0,
      plan = m
        ? mix(1440, 390, io(seg(...SHRINK)))
        : part
          ? mix(390, 1440, grow)
          : dock
            ? 1440
            : mix(1440, 390, io(seg(...SHRINK)));
    if (own && pull === null && Math.abs(y - own.y) > 0.2) own = null;
    const aim = own ? own.W : plan,
      before = W;
    W = mix(
      W,
      aim,
      pull !== null
        ? 0.55
        : part || Math.abs(aim - W) > 700
          ? lag(dt, 30)
          : lag(dt, 60),
    );
    if (Math.abs(aim - W) < 0.5) W = aim;
    squash = mix(squash, clamp(((W - before) / dt) * 5, -7, 7), lag(dt, 90));
    if (Math.abs(squash) < 0.02) squash = 0;

    const base = part ? mix(G.big, G.dock, grow) : dock ? G.dock : G.big,
      r = frameFor(W, base),
      foot = G.foot,
      idle = 1 - go;
    const s = {
      eye: [G.eye[0], G.eye[1], G.P],
      floor: mix(mix(G.heroFloor, G.floor, go), G.wallFloor, L),
      g: null,
      A: null,
      B: [0, 0, 1, 1],
      ar: mix(m ? 20 : 22, m ? 26 : 40, r.b),
      br: m ? 20 : 34 * Math.min(1, G.ph / 420),
      bar: r.bar,
      rim: G.rim,
      rimB: G.rimB,
      k: 0,
      phone: false,
      squash,
      shine: idle,
      ghosts: [],
      ghostHalf: [1, 1],
      wave: 0,
      waveB: 0,
      tab: [0, 0, 0, 0],
      tabOn: 0,
      light: [0, 0, 0],
      wall: { on: 0, blue: ease(clamp(labs * 1.4)) },
    };

    /* where the window stands */
    const local = dock ? G.row + (G.dock + G.rim * 2) / 2 - G.cx : 0;
    let ax = local,
      ah = r.h,
      aw = r.w;
    const home = { x: G.cx, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, a: 1 };
    if (part) {
      const off = io(clamp(split / 0.46));
      ax = mix(
        mix(0, -aw * 0.3, off),
        G.row + (G.dock + G.rim * 2) / 2 - G.cx,
        grow,
      );
    }
    /* opening: browser and phone side by side on one tilted plane. Local y is measured from the middle of the window */
    const H = { ...G.hero };
    H.ry += tx * 7;
    H.rx += -ty * 3 + Math.sin(time * 0.55) * 0.35;
    H.ry += Math.sin(time * 0.42) * 0.9;
    const midA = (G.pw + G.gap * 1.3) / 2;
    const pose = {
      x: mix(H.x, home.x, go),
      y: mix(H.y, foot - ah / 2, go),
      z: 0,
      rx: H.rx * idle,
      ry: H.ry * idle,
      rz: 0,
      s: mix(H.s, 1, go),
      a: 1,
    };
    s.A = [mix(midA, ax, go), 0, aw / 2, ah / 2];
    if (open < 1 && k === 0) {
      const gone = io(clamp(open * 1.9)),
        hw = G.pw / 2,
        hh = G.ph / 2,
        x0 = midA - aw / 2 - G.gap * 1.3 - hw,
        edge = s.A[0] - aw / 2 + 26;
      s.phone = gone < 0.985;
      s.B = [
        mix(x0 + (s.A[0] - midA), edge, gone),
        mix((ah - G.ph) / 2, 0, gone),
        Math.max(0.5, hw * (1 - gone)),
        Math.max(0.5, hh * (1 - gone)),
      ];
      s.k = G.gap * 2.6 * Math.sin(Math.PI * clamp(gone * 1.1));
      s.br *= 1 - gone * 0.6;
    }
    if (part || dock) {
      const n = part ? split : 1,
        off = io(clamp(n / 0.62)),
        big = frameFor(390, G.big),
        bw = mix(big.w, G.pw, ease(clamp((n - 0.3) / 0.6))),
        bh = mix(big.h, G.ph, ease(clamp((n - 0.3) / 0.6))),
        x1 = G.row + G.dock + G.rim * 2 + G.gap + G.pw / 2 - G.cx;
      const keep = dock ? 1 - ease(clamp((1400 - W) / 190)) : 1,
        melt = 1 - keep;
      let bx = mix(0, x1, off),
        by = ah / 2 - bh / 2;
      s.phone = keep > 0.01 && labs < 0.6;
      s.B = [
        mix(bx, ax + aw / 2 - 6, melt),
        by + melt * bh * 0.2,
        (bw / 2) * Math.max(0.02, keep),
        (bh / 2) * Math.max(0.02, keep),
      ];
      const apart = s.B[0] - ax - aw / 2 - bw / 2;
      s.k = part
        ? 120 *
          ease(clamp((apart + 70) / 70)) *
          (1 - ease(clamp((apart - 16) / 70)))
        : 60 * Math.sin(Math.PI * melt);
      s.br = mix(40, s.br, ease(clamp((n - 0.3) / 0.6)));
    }
    s.g = pose;

    /* pull back: the window was one tile in a wall of everything at Labs */
    const drift =
      labs > 0
        ? (labs * 46 + Math.max(0, time - started) * 5) % (G.cell[0] * 13)
        : 0;
    if (labs <= 0) started = time;
    if (labs > 0) {
      const w = G.wall,
        gapW = m ? 12 : 20,
        tw = G.cell[0] - gapW,
        th = G.cell[1] - gapW,
        ax3 = basis(w.ry + tx * 5, w.rx, 0).x,
        far = {
          x: w.x + ax3[0] * drift * w.s,
          y: w.y + ax3[1] * drift,
          z: w.z + ax3[2] * drift,
        };
      s.bar = r.bar * (1 - ease(clamp(labs * 2.6)));
      const hT = (aw * th) / tw;
      ah = mix(ah, hT, L);
      s.A = [mix(ax, 0, L), mix((r.h - ah) / 2, 0, L), aw / 2, ah / 2];
      const up = Math.sin(Math.PI * L) * 60;
      s.g = {
        x: mix(pose.x, far.x, L),
        y: mix(pose.y, far.y, L),
        z: mix(0, far.z, L) + up,
        rx: w.rx * L,
        ry: (w.ry + tx * 5) * L,
        rz: 0,
        s: mix(1, (tw / aw) * w.s, L),
        a: 1 - ease(clamp((L - 0.955) / 0.04)),
      };
      if (s.phone) {
        const q = ease(clamp(labs * 2.1));
        s.B = [
          mix(s.B[0], s.A[0] + aw / 2 - 8, q),
          mix(s.B[1], 0, q),
          s.B[2] * Math.max(0.02, 1 - q),
          s.B[3] * Math.max(0.02, 1 - q),
        ];
        s.k = 70 * Math.sin(Math.PI * q);
        s.phone = q < 0.97;
      }
      s.wall = {
        ...w,
        ry: w.ry + tx * 5,
        on: clamp((labs - 0.2) / 0.62),
        off: drift,
        cell: G.cell,
        gap: gapW,
        blue: ease(clamp(labs * 1.5)),
        hot: hotId,
        hotK,
      };
      s.rim = mix(G.rim, 9, L);
    }

    /* the pages on the glass */
    const heroOn = open < 0.5 || hero.t > 0 || hero.a > 0,
      topOf = (i) =>
        deep(i) *
        SITES[i].deep[W > 900 ? 0 : 1] *
        (W > 1425 || W < 403 ? 1 : 0) *
        (1 - L);
    if (heroOn && k === 0 && !swap) {
      s.pa = look(hero.a, W, 0, true);
      s.pb = look(hero.b, W, 0, true);
      s.wave = hero.t ? io(hero.t) * 0.6 + ease(hero.t) * 0.4 : 0;
      s.ma = view(ptop(hero.a));
      s.mb = view(ptop(hero.b));
      s.waveB = ease(clamp(hero.t * 1.25 - 0.02));
      s.light = [hero.a, hero.b, hero.t];
    } else if (part) {
      s.pa = look(1, W, 0);
      s.wave = 0;
      s.ma = view(long(0), 520) || view(ptop(0));
      s.mb = view(long(1), 0) || view(ptop(1));
      s.waveB = ease(clamp((split - 0.62) / 0.36));
      s.light = [0, 1, ease(clamp((split - 0.2) / 0.6))];
    } else {
      const w = ease(turn);
      s.pa = look(k, W, topOf(k));
      s.pb = turn ? look(next, W, topOf(next)) : null;
      s.wave = w;
      if (dock) {
        s.ma = view(long(k), deep(k) * SITES[k].deep[1]) || view(ptop(k));
        s.mb = turn ? view(long(next), 0) || view(ptop(next)) : null;
        s.waveB = ease(clamp(turn * 1.18 - 0.16));
      }
      s.light = [k, next, w];
    }
    if (labs > 0) s.light = [4, 5, ease(clamp(labs * 1.6))];

    /* the other four windows fold into the tabs */
    const inHero = heroOn && !swap && k === 0,
      tab = layTabs(
        aw,
        inHero ? hero.a : k,
        inHero ? hero.b : next,
        inHero
          ? ease(hero.t)
          : swap
            ? m
              ? turn
              : ease(clamp((split - 0.3) / 0.4))
            : turn,
        (1 - r.b) * (1 - ease(clamp(labs * 5))),
        io(clamp(open * 1.6)),
      );
    if (open < 1) {
      s.ghostHalf = [aw / 2, r.h / 2];
      const shift = hero.t ? ease(hero.t) : 0;
      for (let i = 0; i < 4; i++) {
        const n = i + 1,
          p = io(clamp(open * 1.55 - 0.06 - (3 - i) * 0.11)),
          sx = tab.xs[n],
          lx = s.A[0] - aw / 2 + sx[0] + sx[1] / 2,
          ly = -ah / 2 + r.bar / 2,
          t = { x: pose.x + lx * pose.s, y: pose.y + ly * pose.s },
          o = m
            ? { x: n * vw * 0.022, y: -n * G.rise * 0.17 }
            : { x: n * vw * 0.03, y: -n * vh * 0.058 };
        s.ghosts.push({
          x: mix(
            H.x + midA * H.s * Math.cos((H.ry * Math.PI) / 180) + o.x,
            t.x,
            p,
          ),
          y: mix(H.y + o.y, t.y, p),
          z: mix(
            -n * (m ? 46 : 130) - midA * H.s * Math.sin((H.ry * Math.PI) / 180),
            2,
            p,
          ),
          rx: H.rx * (1 - p),
          ry: H.ry * (1 - p),
          rz: 0,
          s: mix(H.s, (sx[1] - 6) / aw, p),
          blur: n * (m ? 0.55 : 0.9) * (1 - p),
          dim: mix(0.8 - n * 0.13, 0.9, p),
          a: 1 - ease(clamp((p - 0.72) / 0.28)),
          from: (hero.a + n) % 5,
          to: (hero.b + n) % 5,
          mix: hero.t ? shift : 0,
        });
      }
      s.ghosts = s.ghosts.filter((g) => g.a > 0.004);
    }
    s.tabOn = Math.min(1, s.bar / 30);
    const inset = m ? 6 : 8;
    s.tab = [
      s.A[0] - aw / 2 + (tab.l + tab.r) / 2,
      s.A[1] - ah / 2 + s.bar / 2 + 1,
      Math.max(4, (tab.r - tab.l) / 2),
      Math.max(3, s.bar / 2 - inset),
    ];

    /* the HTML on the same pane */
    const g = s.g,
      css = `translate(${G.eye[0]}px,${G.eye[1].toFixed(1)}px) perspective(${G.P.toFixed(0)}px) translate(${-G.eye[0]}px,${(-G.eye[1]).toFixed(1)}px) translate3d(${g.x.toFixed(2)}px,${g.y.toFixed(2)}px,${g.z.toFixed(2)}px) rotateY(${g.ry.toFixed(3)}deg) rotateX(${g.rx.toFixed(3)}deg) scale(${g.s.toFixed(4)}) translate(${(s.A[0] - aw / 2).toFixed(2)}px,${(s.A[1] - ah / 2).toFixed(2)}px)`;
    chrome.style.transform = css;
    chrome.style.width = aw.toFixed(1) + "px";
    chrome.style.height = s.bar.toFixed(1) + "px";
    chrome.style.visibility =
      chrome.style.opacity < 0.02 ? "hidden" : "visible";
    tabs.forEach((t, i) =>
      t.style.setProperty(
        "--in",
        open >= 1
          ? 1
          : i && !(i === hero.a || i === hero.b)
            ? clamp(
                (io(clamp(open * 1.55 - 0.06 - (4 - i) * 0.11)) - 0.8) * 5,
              ).toFixed(2)
            : 1,
      ),
    );
    const pullable =
      !m && phase === "sites" && open >= 1 && r.b < 0.6 && !turn && !labs;
    if (!m) {
      grip.style.transform = `translate(${(g.x + s.A[0] + aw / 2 - 17).toFixed(1)}px,${(g.y - ah / 2 + s.bar).toFixed(1)}px)`;
      grip.style.height = ah - s.bar + "px";
      grip.classList.toggle("on", pullable);
      hint.classList.toggle("up", pullable && !used && y < SHRINK[0] + 0.3);
    }
    const n = Math.round(W);
    if (+range.value !== n || read.dataset.n !== String(n)) {
      read.dataset.n = n;
      read.textContent = n + " px";
      range.value = n;
      range.style.setProperty("--at", (n - 390) / 10.5 + "%");
      range.setAttribute("aria-valuetext", n + " pixels wide");
      says[0].classList.toggle("on", W > 700);
      says[1].classList.toggle("on", W <= 700);
      range.parentElement.dataset.kind =
        W < 600 ? "phone" : W < 1024 ? "tablet" : "desktop";
    }
    opening.style.opacity = 1 - clamp(open * 2.5);
    opening.style.transform = `translateY(${(-open * 80).toFixed(1)}px)`;
    opening.style.visibility = open > 0.42 ? "hidden" : "";
    finale.classList.toggle("on", labs > 0.62);
    shade.style.opacity =
      labs > 0
        ? m
          ? 1
          : ease(clamp(labs * 1.5))
        : m && phase === "sites"
          ? ease(clamp((open - 0.56) / 0.3))
          : idle;

    if (hotId) hotK = mix(hotK, 1, lag(dt, 90));
    else hotK = mix(hotK, 0, lag(dt, 90));
    /* a pane that is not moving does not need drawing again */
    const moving =
        open < 1 ||
        labs > 0 ||
        turn > 0 ||
        squash ||
        hero.t ||
        y !== goal ||
        W !== aim,
      now2 = [W.toFixed(1), y.toFixed(4)].join();
    if (moving || dirty || now2 !== sig) {
      sig = now2;
      dirty = false;
      glass.draw(s, time, real);
    }
    tick();
  }

  function tick() {
    if (!raf && live) raf = requestAnimationFrame(frame);
  }

  /* ---------- hands ---------- */
  on(grip, "pointerdown", (e) => {
    const d = y >= PHONE + SPLIT - 0.01;
    pull = {
      x: e.clientX,
      w: frameFor(W, d ? G.dock : G.big).w,
      base: d ? G.dock : G.big,
    };
    own = { W, y };
    used = true;
    grip.setPointerCapture(e.pointerId);
    pin.classList.add("pulling");
    e.preventDefault();
  });
  on(grip, "pointermove", (e) => {
    if (pull)
      own = { W: widthFor(pull.w + (e.clientX - pull.x) * 2, pull.base), y };
  });
  for (const n of ["pointerup", "pointercancel"])
    on(grip, n, () => {
      pull = null;
      pin.classList.remove("pulling");
    });
  on(range, "input", () => {
    own = { W: +range.value, y };
    used = true;
  });

  /* the wall is a set of links too: follow the pointer's ray to the tile it lands on */
  function tileAt(cx, cy) {
    const b = pin.getBoundingClientRect(),
      w = G.wall,
      o = G.eye,
      d = [cx - b.left - o[0], cy - b.top - o[1], -G.P],
      v = basis(w.ry + tx * 5, w.rx, 0),
      dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2],
      rel = [w.x - o[0], w.y - o[1], w.z - G.P],
      t = dot(rel, v.n) / dot(d, v.n);
    if (t <= 0) return null;
    const p = d.map((q, i) => q * t - rel[i]),
      labs = clamp((y - LAST) / LABS),
      drift =
        (labs * 46 + Math.max(0, performance.now() / 1000 - started) * 5) %
        (G.cell[0] * 13),
      q = [dot(p, v.x) - drift, dot(p, v.y)],
      id = q.map((n, i) => Math.floor(n / G.cell[i] + 0.5));
    if (id[1] < -2 || id[1] > 1) return null;
    const l = q.map((n, i) => Math.abs(n - id[i] * G.cell[i]));
    if (l[0] > G.cell[0] / 2 - 10 || l[1] > G.cell[1] / 2 - 10) return null;
    return { id, tile: TILES[(((id[0] * 5 + id[1] * 3) % 13) + 13) % 13] };
  }
  on(
    pin,
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
      const hit =
        phase === "labs" && !e.target.closest("a")
          ? tileAt(e.clientX, e.clientY)
          : null;
      hotId = hit && hit.id;
      pin.classList.toggle("over", !!hit);
      if (hit) {
        tip.textContent = {
          strands: "Strands Co.",
          world: "WestCose World",
          barber: "Barber Refinery",
          fight: "Citryn Fight Club",
          estate: "Estate Sales Bakersfield",
          shitbird: "Shitbird",
          riley: "Simply Decorated",
          forms: "GitPress Forms",
          trends: "Trends Collision",
          loot: "Low Tide Loot",
          fma: "First Medical Associates",
          doopify: "Doopify",
          os: "WestCose Labs OS",
        }[hit.tile[0]];
        tip.style.transform = `translate(${e.clientX + 16}px,${e.clientY - pin.getBoundingClientRect().top + 18}px)`;
      }
    },
    { passive: true },
  );
  on(pin, "pointerleave", () => {
    hotId = null;
    pin.classList.remove("over");
    mx = my = 0;
  });
  on(pin, "click", (e) => {
    if (e.target.closest("a, button, input, label")) return;
    if (phase === "labs") {
      const hit = tileAt(e.clientX, e.clientY);
      if (hit) open2(hit.tile[1]);
    } else if (phase === "open" && !e.target.closest(".opening > *")) jump(0);
  });
  const open2 = (path) =>
    window.open("https://westcoselabs.com/" + path, "_blank", "noopener");

  const ids = SITES.map((s) => s.id),
    jump = (k, smooth = true) =>
      scrollTo({
        top:
          show.getBoundingClientRect().top +
          scrollY +
          (k ? from(k) + 0.03 : OPEN + 0.06) * vh,
        behavior: smooth ? "smooth" : "instant",
      });
  on(show, "click", (e) => {
    const a = e.target.closest("a[href^='#']");
    if (
      !live ||
      !a ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    )
      return;
    const k = ids.indexOf(a.hash.slice(1));
    if (k < 0) return;
    e.preventDefault();
    e.stopPropagation();
    history.replaceState(history.state, "", a.hash);
    jump(k);
  });
  let lw = 0,
    lh = 0;
  on(window, "resize", () => {
    if (!live || (innerWidth === lw && innerHeight === lh)) return;
    lw = innerWidth;
    lh = innerHeight;
    size();
  });

  let observer;
  async function bitmap(file) {
    const image = await createImageBitmap(await blob(file));
    if (signal.aborted) {
      image.close();
      throw signal.reason;
    }
    return image;
  }
  async function start() {
    await Promise.all([
      glass.ready,
      document.fonts.ready,
      top(0).wait,
      ptop(0).wait,
      ...SITES.map(async (site, index) => {
        const image = await bitmap(`top-${site.id}.webp`);
        glass.top(index, image);
        glass.light(index, image);
        image.close();
      }),
    ]);
    if (signal.aborted) return;
    const light = document.createElement("canvas");
    light.width = 160;
    light.height = 100;
    const ctx = light.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 160, 100);
    gradient.addColorStop(0, "#17406e");
    gradient.addColorStop(1, "#0b2340");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 160, 100);
    glass.light(5, light, 0.2);
    const oldBottom = show.getBoundingClientRect().bottom;
    show.classList.add("live");
    show.style.height = `${(LEN + 1) * 100}lvh`;
    size();
    setPhase("open");
    activate(0);
    // Preserve the reader's place below the showcase if enhancement arrives late.
    if (oldBottom <= 0)
      scrollBy({
        top: show.getBoundingClientRect().bottom - oldBottom,
        behavior: "instant",
      });
    else {
      const index = ids.indexOf(location.hash.slice(1));
      if (index >= 0) jump(index, false);
    }
    y = clamp(-show.getBoundingClientRect().top / vh, 0, LEN);
    observer = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting;
        if (!seen) pin.removeAttribute("data-pinned");
        last = performance.now();
        tick();
      },
      { rootMargin: "60px" },
    );
    observer.observe(show);
    on(document, "visibilitychange", () => {
      last = performance.now();
      tick();
    });
    live = true;
    seen = true;
    frame(performance.now());
    show.classList.add("ready");
    // Prime the phone captures for the opening carousel. Intermediate widths
    // and full pages are requested as the visitor moves through the showcase.
    for (let i = 1; i < SITES.length && !signal.aborted; i++)
      await ptop(i).wait;
    for (let i = 0; i < TILES.length && !signal.aborted; i++) {
      const image = await bitmap(`tile-${TILES[i][0]}.webp`);
      glass.tile(i, image);
      image.close();
    }
    if (!signal.aborted) {
      glass.tilesDone();
      dirty = true;
    }
  }
  on(canvas, "webglcontextlost", onFailure);
  start().catch(() => {
    if (!signal.aborted) onFailure();
  });
  return () => {
    controller.abort();
    live = false;
    observer?.disconnect();
    cancelAnimationFrame(raf);
    for (const shot of shots.values()) if (shot.tex) glass.drop(shot.tex);
    shots.clear();
    files.clear();
    glass.dispose();
  };
}
