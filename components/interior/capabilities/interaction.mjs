import { createStage } from "./stage.mjs";

export function mountCapabilities(page, signal) {
  const $ = (selector) => page.querySelector(selector);
  const $$ = (selector) => Array.from(page.querySelectorAll(selector));
  const listen = (target, event, handler, options) =>
    target.addEventListener(event, handler, { ...options, signal });
  const clamp = (value, low = 0, high = 1) =>
    Math.min(high, Math.max(low, value));
  const mix = (from, to, progress) => from + (to - from) * progress;
  const ease = (t) => t * t * (3 - 2 * t);
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* ---------- what you can hire me for: the picture follows the row ---------- */
  {
    const jobs = $$(".job"),
      figs = $$(".shelf figure"),
      shelf = $(".shelf > div");
    let now = -1,
      z = 1;

    const show = (i) => {
      if (i === now) return;
      const first = now < 0,
        f = figs[i];
      now = i;
      jobs.forEach((j, k) => j.classList.toggle("on", k === i));
      f.style.zIndex = ++z;
      if (!first && !still)
        f.animate(
          [
            { clipPath: "polygon(128% 0, 128% 0, 100% 100%, 100% 100%)" },
            { clipPath: "polygon(0 0, 128% 0, 100% 100%, -28% 100%)" },
          ],
          { duration: 720, easing: "cubic-bezier(.6,0,.1,1)" },
        );
      figs.forEach((g, k) => g.setAttribute("aria-hidden", k !== i));
    };
    show(0);
    let held = 0;
    const pick = () => {
      if (performance.now() < held) return;
      const mid = innerHeight * 0.46;
      let best = 0,
        d = 1e9;
      jobs.forEach((j, i) => {
        const r = j.getBoundingClientRect(),
          q = Math.abs((r.top + r.bottom) / 2 - mid);
        if (q < d) {
          d = q;
          best = i;
        }
      });
      const r = shelf.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) show(best);
    };
    listen(window, "scroll", pick, { passive: true });
    jobs.forEach((j, i) => {
      listen(j, "pointerenter", (e) => {
        if (e.pointerType === "mouse") {
          held = performance.now() + 500;
          show(i);
        }
      });
      listen(j, "focusin", () => {
        held = performance.now() + 500;
        show(i);
      });
    });
  }

  /* ---------- the stage ---------- */
  const make = $("#make"),
    pin = $(".pin"),
    bandA = $("[data-host=logo]"),
    bandB = $("[data-host=name]"),
    canvas = document.createElement("canvas"),
    tabs = $$(".tabs a"),
    tabRow = $(".tabs"),
    opening = $(".opening"),
    tools = $$(".tool"),
    hint = $(".hint");
  canvas.setAttribute("aria-hidden", "true");
  const small = matchMedia("(max-width: 820px)");
  const source = Array.from(document.styleSheets)
    .flatMap((sheet) => {
      try {
        return Array.from(sheet.cssRules, (rule) => rule.cssText).filter(
          (rule) => rule.includes(".wc-capabilities"),
        );
      } catch {
        return [];
      }
    })
    .join(" ");
  let S;
  try {
    S = createStage(canvas, { source, small: small.matches });
  } catch {
    return;
  }
  bandA.insertBefore(canvas, hint);
  const N = 7,
    HERO = [
      0.144, 0.296, 0.464, 0.6, 0.736, 0.862,
    ]; /* where the seams rest across the word */
  const IN = 0.8,
    HOLD = 0.85,
    SWEEP = 0.5,
    STEP = HOLD + SWEEP,
    LEN = IN + STEP * N - SWEEP + 0.12;
  const flow = !still;
  make.classList.add("live");
  if (flow) {
    make.classList.add("flow");
    make.style.height = `${(LEN + 1) * 100}lvh`;
  }

  let y = 0,
    picked = -1,
    active = -2,
    host = "logo",
    raf = 0,
    last = 0,
    hover = -1,
    dpr = Math.min(devicePixelRatio || 1, 2),
    pan = 0,
    slow = 0,
    frames = 0,
    born = performance.now(),
    bornB = 0;
  const own = {},
    rest = [...HERO],
    say = {};
  const startOf = (k) => IN + k * STEP;

  function size() {
    const b = host === "logo" ? bandA : bandB,
      w = b.clientWidth,
      h = b.clientHeight;
    if (!w || !h) return;
    const cap = Math.sqrt(1.9e6 / (w * h));
    S.resize(w, h, Math.min(dpr, cap, 2));
  }
  /* on a phone the logo is bigger than the screen and the camera travels along it */
  function view(panTo) {
    const b = host === "name" && S.bounds ? S.bounds : [0, 500],
      fitW = (S.w * 0.84) / (b[1] - b[0]),
      fitH =
        (S.h * (host === "name" ? 0.74 : small.matches ? 0.56 : 0.64)) / 151,
      close = fitH > fitW * 1.15 && host === "logo";
    const k = close ? fitH : Math.min(fitW * (small.matches ? 1.08 : 1), fitH),
      half = S.w / 2 / k;
    S.view.k = k;
    S.view.y = 75.5 - (host === "logo" ? (small.matches ? 26 : 30) : 0) / k;
    const lo = -22 + half,
      hi = 522 - half;
    S.view.x = close ? mix(lo, hi, panTo) : (b[0] + b[1]) / 2;
    return close;
  }
  const text = (el, v) => {
    if (say[el.id] !== v) {
      say[el.id] = v;
      el.textContent = v;
    }
  };
  const slide = (el, v) => {
    el.value = v;
    el.style.setProperty(
      "--at",
      ((el.value - el.min) / (el.max - el.min)) * 100 + "%",
    );
  };
  const press = (els, test) =>
    els.forEach((b) => b.setAttribute("aria-pressed", String(!!test(b))));

  /* dials */
  const tail = $("#tail"),
    register = $("#register"),
    sew = $("#sew"),
    turn = $("#turn"),
    cell = $("#cell"),
    undo = $("[data-undo]"),
    carry = $("[data-carry]"),
    wipe = $("[data-wipe]");
  const layerBtns = $$("[data-layer]"),
    plateBtns = $$("[data-plate]"),
    wireBtns = $$("[data-wire]");
  let ink = "#26282c",
    settle = 0,
    plates = [1, 1, 1, 1],
    touched = {};
  text($("#points"), `${S.anchors} points`);
  const changed = () => {
    undo.disabled = !S.edited;
    carry.hidden = !S.edited;
  };
  const later = () => {
    clearTimeout(settle);
    settle = setTimeout(() => S.settle(), 160);
  };
  tail.oninput = () => {
    S.stretch(tail.value / 100);
    changed();
    later();
    tail.style.setProperty("--at", tail.value + "%");
    touched[1] = 1;
  };
  undo.onclick = () => {
    S.reset();
    tail.value = 0;
    tail.style.setProperty("--at", "0%");
    changed();
  };
  $$("[data-ink]").forEach(
    (b, i, all) =>
      (b.onclick = () => {
        ink = b.dataset.ink;
        press(all, (q) => q === b);
      }),
  );
  wipe.onclick = () => {
    S.wipe();
    wipe.disabled = true;
  };
  layerBtns.forEach(
    (b, i) =>
      (b.onclick = () => {
        own[2] =
          own[2] ||
          layerBtns.map((q) => +(q.getAttribute("aria-pressed") === "true"));
        own[2][i] ^= 1;
      }),
  );
  register.oninput = () => {
    own[3] = 1 - register.value / 100;
  };
  plateBtns.forEach(
    (b, i) =>
      (b.onclick = () => {
        plates[i] ^= 1;
        press(plateBtns, (q) => plates[q.dataset.plate]);
      }),
  );
  sew.oninput = () => {
    own[4] = sew.value / 1000;
  };
  $$("[data-thread]").forEach(
    (b, i, all) =>
      (b.onclick = () => {
        S.thread(...b.dataset.thread.split(",").map(Number));
        press(all, (q) => q === b);
      }),
  );
  turn.oninput = () => {
    own[5] = { y: (turn.value * Math.PI) / 180, x: own[5] ? own[5].x : -0.06 };
    touched[5] = 1;
  };
  wireBtns.forEach(
    (b) =>
      (b.onclick = () => {
        own.wire = +b.dataset.wire;
      }),
  );
  cell.oninput = () => {
    own.cell = +cell.value;
  };
  $$("[data-accent]").forEach(
    (b, i, all) =>
      (b.onclick = () => {
        const [a, c] = b.dataset.accent.split(","),
          root = page.style;
        root.setProperty("--wc-signal", a);
        root.setProperty("--wc-signal-bright", c);
        S.accent(
          ...[1, 3, 5].map((k) => parseInt(a.slice(k, k + 2), 16) / 255),
        );
        press(all, (q) => q === b);
      }),
  );

  /* tabs and links go to a stage; without pinned scrolling they switch it in place */
  const ids = tools.map((t) => t.id);
  function go(k, smooth = true) {
    if (!flow) {
      picked = k;
      if (k >= 0) pin.scrollIntoView({ behavior: "instant" });
      tick();
      return;
    }
    scrollTo({
      top:
        scrollY +
        make.getBoundingClientRect().top +
        (k < 0 ? 0 : startOf(k) + HOLD * 0.93) * pin.offsetHeight,
      behavior: smooth ? "smooth" : "instant",
    });
  }
  listen(page, "click", (e) => {
    const a = e.target.closest("a[href^='#']");
    if (
      !a ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    const k = ids.indexOf(a.hash.slice(1));
    if (k < 0) return;
    e.preventDefault();
    // These anchors select a scroll position within one sticky panel.
    // Keep the site's document-level anchor handler from scrolling to the panel itself.
    e.stopPropagation();
    history.replaceState(history.state, "", a.hash);
    go(
      k,
      Math.abs(a.getBoundingClientRect().top) < innerHeight &&
        make.getBoundingClientRect().bottom > 0,
    );
  });
  tabs.forEach((t, i) => {
    listen(t, "pointerenter", () => {
      hover = i;
    });
    listen(t, "pointerleave", () => {
      hover = -1;
    });
    listen(t, "focus", () => {
      hover = i;
    });
    listen(t, "blur", () => {
      hover = -1;
    });
  });

  function activate(k) {
    if (k === active) return;
    active = k;
    opening.classList.toggle("on", k < 0);
    opening.inert = k >= 0;
    tools.forEach((t, i) => {
      t.classList.toggle("on", i === k);
      t.inert = i !== k;
    });
    tabs.forEach((t, i) =>
      i === k
        ? t.setAttribute("aria-current", "true")
        : t.removeAttribute("aria-current"),
    );
    for (const q of [2, 3, 4, 5, "wire", "cell"]) if (q !== k) delete own[q];
    S.hot(null);
    bandA.dataset.can =
      k < 0 ? "open" : { 0: "draw", 1: "grab", 5: "turn" }[k] || "";
    const h = { 0: "Draw on it", 1: "Drag a point", 5: "Drag to turn" }[k];
    hint.classList.toggle("up", !!h && !touched[k]);
    if (h) hint.textContent = h;
  }

  function frame(now) {
    raf = 0;
    if (signal.aborted || document.hidden) return;
    const dt = Math.min(50, now - last || 16);
    last = now;
    const t = now / 1000;
    const a = bandA.getBoundingClientRect(),
      b = bandB.getBoundingClientRect(),
      seeA = a.bottom > 0 && a.top < innerHeight,
      seeB = b.bottom > 0 && b.top < innerHeight;
    const want = seeA || !seeB ? "logo" : "name";
    if (want !== host) {
      host = want;
      (host === "logo" ? bandA : bandB).insertBefore(
        canvas,
        host === "logo" ? hint : null,
      );
      S.selectMark(host);
      size();
      if (host === "name" && !bornB) bornB = now;
    }
    if (!seeA && !seeB)
      return; /* nothing on screen: stop until the next scroll */
    if (host === "logo") logoFrame(t, dt, now);
    else nameFrame(t, now);
    /* paper, vector, print, thread and code hold still, so leave the last picture up until something moves */
    const now2 =
      host === "logo" && [0, 1, 3, 4, 6].includes(active)
        ? [
            y,
            pan,
            S.w,
            S.h,
            S.spin.y,
            own[3],
            own[4],
            own.cell,
            ...S.seams,
            ...S.layers,
            ...S.plates,
          ].join()
        : "";
    if (!now2 || now2 !== say.sig || S.dirty) S.render(still ? 0 : t);
    say.sig = now2;
    canvas.classList.add("up");
    /* if the GPU can't keep up, draw fewer pixels */
    if (!still) {
      frames++;
      slow += dt > 22 ? 1 : 0;
      if (frames === 50) {
        if (slow > 30 && dpr > 0.7) {
          dpr = Math.max(0.65, Math.min(dpr, 2) * 0.8);
          size();
        }
        frames = slow = 0;
      }
    }
    if (!still || S.dirty) tick();
  }
  const tick = () => {
    if (!signal.aborted && !raf) raf = requestAnimationFrame(frame);
  };

  function logoFrame(t, dt, now) {
    const goal = flow
      ? clamp(-make.getBoundingClientRect().top / pin.offsetHeight, 0, LEN)
      : picked < 0
        ? 0
        : startOf(picked) + HOLD;
    y =
      !flow || Math.abs(goal - y) > 3
        ? goal
        : mix(y, goal, 1 - Math.exp(-dt / 70));
    if (Math.abs(goal - y) < 0.0004) y = goal;
    const lead = clamp((y - 0.06) / (IN - 0.06)),
      k = clamp(Math.floor((y - IN) / STEP), 0, N - 1),
      local = y - startOf(k),
      sweep = k < N - 1 ? clamp((local - HOLD) / SWEEP) : 0;
    const q = (i) =>
        clamp((y - (startOf(i) - SWEEP * 0.42)) / (HOLD * 0.86 + SWEEP * 0.42)),
      hero = y < IN;

    /* camera */
    const drift = 0.5 - 0.5 * Math.cos(((now - born) / 1000) * 0.42),
      inHold = clamp(local / HOLD);
    pan = still
      ? 0
      : hero
        ? mix(drift, 0, ease(lead))
        : mix(ease(inHold), 0, ease(sweep));
    if (k === N - 1 && !hero) pan = ease(inHold);
    if (host === "logo" && hero && lead === 0) say.pan = drift;
    else if (hero) pan = mix(say.pan || 0, 0, ease(lead));
    const close = view(pan),
      [L, R] = S.ends;

    /* seams */
    const share = HERO.concat(1).map((v, i) => v - (i ? HERO[i - 1] : 0)),
      wide = close ? 0 : 1;
    let sum = 0;
    const w = share.map((v, i) => v * (hover === i && lead === 0 ? 1.75 : 1));
    const tot = w.reduce((p, c) => p + c, 0);
    const intro = still ? 1 : 1 - (1 - clamp((now - born - 150) / 1300)) ** 4;
    for (let i = 0; i < 6; i++) {
      sum += w[i];
      rest[i] = mix(
        rest[i],
        wide && hover >= 0 ? sum / tot : HERO[i],
        1 - Math.exp(-dt / 110),
      );
      const home =
          rest[i] * 500 + (still ? 0 : Math.sin(t * 0.7 + i * 1.1) * 2.2),
        from = mix(R + 30 * i, home, intro);
      if (hero)
        S.seams[i] = mix(from, R + 4, io(clamp(lead * 1.5 - (5 - i) * 0.1)));
      else
        S.seams[i] =
          i < k ? L - 4 : i > k ? R + 4 : mix(R + 4, L - 4, io(sweep));
    }
    S.edge = hero
      ? ease(clamp(lead * 6)) * ease(clamp((1 - lead) * 6))
      : sweep > 0 && sweep < 1
        ? 1
        : 0;

    /* what each material is doing */
    S.draw =
      hero && lead === 0
        ? 1
        : mix(0.42, 1.05, clamp((y - 0.06) / (IN + HOLD * 0.5)));
    S.pop = hero ? 1 : clamp(q(1) * 1.8);
    for (let i = 0; i < 5; i++) {
      const v = own[2] ? own[2][i] : hero ? 1 : clamp(q(2) * 6.4 - i * 1.05),
        n = S.layers[i];
      S.layers[i] = own[2] && !still ? mix(n, v, 1 - Math.exp(-dt / 70)) : v;
    }
    const apart =
      own[3] != null ? own[3] : hero ? 0 : 1 - io(clamp(q(3) * 1.15));
    S.spread = apart;
    plates.forEach((v, i) => {
      S.plates[i] = still ? v : mix(S.plates[i], v, 1 - Math.exp(-dt / 70));
    });
    const sewn = own[4] != null ? own[4] : hero ? 1 : clamp(q(4) * 1.04 - 0.02);
    S.sew = sewn;
    const spinTo =
      own[5] ||
      (hero
        ? { y: -0.24 + (still ? 0 : Math.sin(t * 0.6) * 0.05), x: -0.06 }
        : { y: mix(-0.75, 0.26, ease(q(5))), x: mix(-0.16, -0.05, q(5)) });
    S.spin.y = still
      ? spinTo.y
      : mix(S.spin.y, spinTo.y, 1 - Math.exp(-dt / 60));
    S.spin.x = still
      ? spinTo.x
      : mix(S.spin.x, spinTo.x, 1 - Math.exp(-dt / 60));
    const wireAt =
      own.wire != null
        ? own.wire
          ? L
          : R
        : hero
          ? 1e4
          : mix(L, R, clamp(q(5) * 1.7 - 0.35));
    say.wire =
      own.wire != null && say.wire != null
        ? mix(say.wire, wireAt, 1 - Math.exp(-dt / 110))
        : wireAt;
    S.wire = say.wire;
    S.type = hero ? 1 : clamp(q(6) * 1.5);
    const px = own.cell || 6;
    S.cell =
      (px / (2.9 * 2.42)) * (2.42 / S.view.k) * (small.matches ? 1.1 : 1);

    activate(flow ? (y < IN * 0.55 ? -1 : sweep > 0.5 ? k + 1 : k) : picked);

    /* tabs slide from under their slice into a row */
    const W = tabRow.clientWidth,
      under = Math.abs(W - S.w) < 3,
      set = under ? ease(clamp(lead * 1.25)) : 1,
      bottom = S.view.y + S.h / 2 / S.view.k,
      at = (i) =>
        i <= 0
          ? 0
          : i >= N
            ? W
            : clamp(
                S.toScreen(S.seams[i - 1] - 0.34 * (bottom - 75.5), 0)[0],
                0,
                W,
              ),
      pads = small.matches ? 10 : 0,
      cw = (W - pads * 2) / N;
    if (say.set !== 1 || set < 1 || say.W !== W)
      for (let i = 0; i < N; i++) {
        const l = small.matches ? pads + i * cw : mix(at(i), i * cw, set),
          r = small.matches
            ? pads + (i + 1) * cw
            : mix(at(i + 1), (i + 1) * cw, set);
        tabs[i].style.transform = `translateX(${l.toFixed(1)}px)`;
        tabs[i].style.width = Math.max(0, r - l).toFixed(1) + "px";
        tabs[i].style.paddingLeft = small.matches
          ? ""
          : (i
              ? 14
              : Math.max(
                  14,
                  parseFloat(getComputedStyle(opening).paddingLeft),
                )) + "px";
      }
    say.set = set;
    say.W = W;
    const mid = S.view.x,
      lit = close && hero ? [...S.seams].filter((s) => s < mid).length : hover;
    tabs.forEach((el, i) =>
      el.classList.toggle("lit", active < 0 && lit === i),
    );

    /* readouts */
    if (active === 2) press(layerBtns, (b) => S.layers[b.dataset.layer] > 0.5);
    if (active === 3) {
      slide(register, Math.round((1 - apart) * 100));
      text(
        $("#off"),
        apart < 0.01 ? "In register" : `${(apart * 4.2).toFixed(1)} mm off`,
      );
    }
    if (active === 4) {
      slide(sew, Math.round(sewn * 1000));
      text(
        $("#count"),
        `${Math.round(S.stitches * sewn).toLocaleString("en-US")} of ${S.stitches.toLocaleString("en-US")}`,
      );
    }
    if (active === 5) {
      const d = Math.round((S.spin.y * 180) / Math.PI);
      slide(turn, d);
      text($("#deg"), `${d}°`);
      press(
        wireBtns,
        (b) => +b.dataset.wire === (own.wire != null ? own.wire : 0),
      );
    }
    if (active === 6) {
      slide(cell, px);
      text($("#size"), `${px}px`);
    }
  }

  function nameFrame(t, now) {
    view(0.5);
    const [, R] = S.ends,
      p = still ? 1 : clamp((now - bornB) / 1500),
      e = 1 - (1 - p) ** 4,
      b = S.bounds || [10, 490];
    for (let i = 0; i < 6; i++)
      S.seams[i] = mix(
        R + 4,
        mix(b[0], b[1], HERO[i]) +
          (still ? 0 : Math.sin(t * 0.7 + i * 1.1) * 2.2),
        still ? 1 : 1 - (1 - clamp(p * 1.4 - i * 0.06)) ** 4,
      );
    S.edge = 0;
    S.draw = 1;
    S.pop = e;
    S.layers.fill(1);
    S.spread = (1 - e) * 0.8;
    S.plates.fill(1);
    S.sew = still ? 1 : clamp((now - bornB - 200) / 1700);
    S.wire = 1e4;
    S.type = still ? 1 : clamp((now - bornB) / 1600);
    S.spin.y = -0.24 + (still ? 0 : Math.sin(t * 0.6) * 0.05);
    S.spin.x = -0.06;
    S.cell = 6 / (2.9 * S.view.k);
  }

  /* ---------- hands on the canvas ---------- */
  let held = null,
    from = null;
  const where = (e) => {
    const r = canvas.getBoundingClientRect();
    return S.toMark(e.clientX - r.left, e.clientY - r.top);
  };
  const sliceAt = (p) => {
    const u = p[0] + 0.34 * (p[1] - 75.5);
    return [...S.seams].filter((s) => s < u).length;
  };
  const used = (k) => {
    touched[k] = 1;
    hint.classList.remove("up");
  };
  listen(canvas, "pointerdown", (e) => {
    if (host !== "logo") return;
    const p = where(e);
    from = [e.clientX, e.clientY];
    if (active === 0) held = { k: 0, p, at: e.timeStamp, w: 1.6 };
    if (active === 1) {
      const a = S.grab(...p, 18 / S.view.k);
      if (a) {
        held = { k: 1, a };
        S.hot(a);
      }
    }
    if (active === 5) held = { k: 5, x: S.spin.x, y: S.spin.y };
    if (held) {
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add("held");
    }
  });
  listen(canvas, "pointermove", (e) => {
    if (host !== "logo") return;
    const p = where(e);
    if (!held) {
      if (e.pointerType === "mouse") {
        if (active < 0) hover = sliceAt(p);
        else {
          hover = -1;
          if (active === 1) {
            const a = S.grab(...p, 12 / S.view.k);
            S.hot(a);
            canvas.classList.toggle("over", !!a);
          }
        }
      }
      return;
    }
    if (held.k === 0) {
      const d = Math.hypot(p[0] - held.p[0], p[1] - held.p[1]);
      if (d < 0.4) return;
      const v = d / Math.max(4, e.timeStamp - held.at),
        w =
          e.pointerType === "pen" && e.pressure
            ? 0.6 + e.pressure * 4
            : clamp(3 - v * 2.2, 0.9, 3);
      held.w = mix(held.w, w, 0.3);
      S.stroke(held.p, p, held.w, ink);
      held.p = p;
      held.at = e.timeStamp;
      wipe.disabled = false;
      used(0);
    }
    if (held.k === 1) {
      held.a = S.move(held.a, ...p);
      changed();
      used(1);
    }
    if (held.k === 5) {
      own[5] = {
        y: clamp(held.y + (e.clientX - from[0]) * 0.006, -1.05, 1.05),
        x: clamp(held.x + (e.clientY - from[1]) * 0.004, -0.5, 0.5),
      };
      used(5);
    }
  });
  const drop = () => {
    if (held && held.k === 1) S.settle();
    held = null;
    canvas.classList.remove("held");
  };
  listen(canvas, "pointerup", (e) => {
    const tap =
      from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 6;
    if (!held && active < 0 && host === "logo" && tap) go(sliceAt(where(e)));
    drop();
  });
  listen(canvas, "pointercancel", drop);
  listen(canvas, "pointerleave", () => {
    if (!held) {
      hover = -1;
      S.hot(null);
    }
  });

  /* ---------- your turn ---------- */
  const who = $("#who");
  let wait = 0;
  let latestName = "";
  const letters = async (value) => {
    latestName = value;
    await document.fonts
      .load("100px CapabilitiesScript", value)
      .catch(() => {});
    if (signal.aborted || value !== latestName) return;
    S.setText(value);
    S.selectMark(host);
    bornB = performance.now();
    tick();
  };
  listen(who, "input", () => {
    clearTimeout(wait);
    wait = setTimeout(() => letters(who.value.trim() || "Your Name"), 260);
  });
  const initialName = () => {
    if (!latestName && !signal.aborted)
      letters(who.value.trim() || "Your Name");
  };
  const idle = window.requestIdleCallback?.(initialName, { timeout: 2000 });
  if (idle === undefined) wait = setTimeout(initialName, 250);

  listen(window, "scroll", tick, { passive: true });
  listen(window, "resize", () => {
    size();
    say.W = 0;
    tick();
  });
  listen(document, "visibilitychange", () => {
    last = 0;
    tick();
  });
  listen(page, "input", tick);
  listen(page, "click", tick);
  listen(canvas, "pointermove", tick);
  listen(canvas, "pointerup", tick);
  size();
  const followHash = () => {
    const index = ids.indexOf(location.hash.slice(1));
    if (index >= 0) go(index, false);
  };
  if (ids.includes(location.hash.slice(1))) {
    born -= 5000;
    followHash();
    document.fonts.ready.then(() => {
      if (!signal.aborted) followHash();
    });
  }
  listen(window, "hashchange", followHash);
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(raf);
      clearTimeout(wait);
      clearTimeout(settle);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      S.dispose();
      canvas.remove();
      make.classList.remove("live", "flow");
      make.style.removeProperty("height");
      for (const panel of [opening, ...tools]) panel.inert = false;
    },
    { once: true },
  );
  tick();
}
