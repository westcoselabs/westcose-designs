/* The contact card's motion. Scrolling stands the card up and turns it over. Mailing it turns the
   card back to the picture side and drops it through the letter slot. All state for CSS is on the
   root element's data attributes: data-side, data-landed and data-mail. */
import { createFront, paintDusk } from "./postcard-art";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rad = (d: number) => (d * Math.PI) / 180;

export const WIDE = "(min-width: 900px) and (min-aspect-ratio: 1/1)";
const STILL = "(prefers-reduced-motion: reduce)";

type Spring = { x: number; v: number; to: number; k: number; c: number };
const spring = (x: number, k: number, c: number): Spring => ({ x, v: 0, to: x, k, c });

export type Postcard = {
  /** Scroll to one side of the card. */
  show: (side: "front" | "back", focus?: boolean) => void;
  /** Drop the card through the slot. Resolves when it is gone. */
  mail: () => Promise<void>;
  /** Make room for something new on the back, such as an error. */
  refit: () => void;
  /** Put a fresh card down, ready to write on. */
  restart: () => void;
  dispose: () => void;
};

export function createPostcard(root: HTMLElement, onSide: (side: "front" | "back") => void): Postcard {
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const post = $(".post"), pin = $(".pin"), head = $(".head"), stage = $(".stage"), card = $(".card");
  const shade = $(".shadow"), turn = $(".turn"), front = $(".front"), back = $(".back");
  const dusk = $<HTMLCanvasElement>(".dusk"), mouth = $(".mouth"), probe = $(".probe");
  const note = $<HTMLTextAreaElement>("textarea");
  const bar = document.querySelector<HTMLElement>("[data-site-header] .wc-liquid-header__shell");
  const wideQuery = matchMedia(WIDE), stillQuery = matchMedia(STILL);
  const quit = new AbortController();
  const on = (target: EventTarget, type: string, run: (event: never) => void, options: AddEventListenerOptions = {}) =>
    target.addEventListener(type, run as EventListener, { ...options, signal: quit.signal });

  const styles = getComputedStyle(root);
  let still = stillQuery.matches;
  const art = createFront(
    $<HTMLCanvasElement>(".front canvas"),
    { display: styles.getPropertyValue("--wc-font-display"), script: "Yellowtail" },
    still,
  );

  /* ---------------------------------------------------------------- layout */

  let W = 0, H = 0, cy = 0, s0 = .9, ty0 = 0, rz0 = -3.5, rx0 = 10, lift = 90, wide = false, run = 1;
  let phases = [0, .3, .36, .7];
  let duskKey = "";

  /** The card is as tall as its form needs, so nothing on the back ever scrolls or clips. */
  function formHeight() {
    back.style.height = "auto";
    back.style.bottom = "auto";
    const height = back.offsetHeight;
    back.style.height = back.style.bottom = "";
    return height;
  }

  function measure() {
    const vw = document.documentElement.clientWidth, vh = probe.offsetHeight;
    wide = wideQuery.matches;
    const pad = Math.max(20, (vw - 1224) / 2);
    const top = (bar ? bar.getBoundingClientRect().bottom : 84) + 14, tb = turn.offsetHeight || 44;
    card.classList.toggle("land", wide);
    let cx = vw / 2, pinHeight = vh;

    if (wide) {
      const left = pad + head.offsetWidth + Math.min(80, vw * .05), room = vw - pad - left;
      W = Math.round(still ? Math.min(760, vw - pad * 2) : Math.max(520, Math.min(room, (vh - top - tb - 40) * 1.5, 800)));
      cx = still ? vw / 2 : left + room / 2;
    } else {
      W = Math.min(vw - 28, 460);
    }
    post.style.setProperty("--w", `${W}px`);
    H = Math.round(Math.max(wide ? W / 1.5 : W * 1.42, formHeight()));
    post.style.setProperty("--h", `${H}px`);

    if (!still) {
      const gap = 14, block = H + gap + tb;
      const y = top + Math.max(0, (vh - top - 16 - block) / 2);
      pinHeight = Math.max(vh, Math.ceil(y + block + 26));
      // whole pixels, so the form's text is never drawn between two
      const x = Math.round(cx - W / 2);
      cx = x + W / 2;
      cy = Math.round(y) + H / 2;
      if (wide) { s0 = .94; ty0 = 24; rz0 = 3.2; rx0 = 14; lift = 150; phases = [0, .22, .28, .62]; }
      else {
        s0 = .9; rz0 = -3.5; rx0 = 10; lift = 90; phases = [0, .3, .36, .72];
        ty0 = Math.max(0, head.offsetTop + head.offsetHeight + 26 + (H * s0) / 2 - cy);
      }
      post.style.setProperty("--cx", `${cx}px`);
      post.style.setProperty("--cy", `${cy}px`);
      // On a phone the card runs past the fold. The button stays on screen over the picture side.
      post.style.setProperty("--turn-front", `${Math.min(cy + H / 2 + gap, vh - tb - 18)}px`);
      post.style.setProperty("--turn-back", `${cy + H / 2 + gap}px`);
      stage.style.perspective = `${Math.round(Math.max(1100, H * 2.6))}px`;
      if (mode !== "gone") {
        pin.style.height = `${pinHeight}px`;
        post.style.height = `${Math.round(pinHeight + vh * (wide ? 1 : 1.15))}px`;
        run = Math.max(1, post.offsetHeight - pin.offsetHeight);
      }
    }

    const horizon = Math.round(vh * (wide ? .84 : .87)), full = Math.max(pinHeight, pin.offsetHeight);
    pin.style.setProperty("--horizon", `${horizon}px`);
    if (duskKey !== `${vw}x${full}`) {
      duskKey = `${vw}x${full}`;
      paintDusk(dusk, vw, full, horizon, wide ? cx : vw * .5);
    }
    art.size(W, H);
  }

  /* ---------------------------------------------------------------- motion */

  const rise = spring(0, 90, 19), ang = spring(0, 130, 17.5), tx = spring(0, 70, 14), ty = spring(0, 70, 14);
  const hov = spring(0, 90, 18), press = spring(0, 320, 32), gx = spring(0, 40, 12), gy = spring(0, 40, 12), fall = spring(0, 60, 10.5);
  const springs = [rise, ang, tx, ty, hov, press, gx, gy, fall];
  const started = performance.now();
  let raf = 0, last = 0, lastPaint = 0, visible = true, side: "front" | "back" = "front", landed = false;
  let mode: "read" | "mail" | "gone" = "read";
  let wantsFocus = false;
  // A scroll the card makes itself. The browser's smooth scroll stops whenever the layout or Lenis changes.
  let trip: { from: number; to: number; start: number } | null = null;

  const progress = () => clamp(-post.getBoundingClientRect().top / run);
  const pageTop = () => post.getBoundingClientRect().top + scrollY;
  const jump = (y: number) => scrollTo({ top: y, behavior: "instant" });
  function wake() {
    if (!raf && !still && visible && mode !== "gone") raf = requestAnimationFrame(mode === "mail" ? mailFrame : frame);
  }

  function setSide(next: "front" | "back") {
    if (next === side) return;
    side = next;
    root.dataset.side = next;
    onSide(next);
  }

  /** At rest on the back the card leaves 3D entirely: an ordinary form, with sharp text and a caret in the right place. */
  function setLanded(next: boolean) {
    if (next === landed) return;
    landed = next;
    root.toggleAttribute("data-landed", next);
    if (next && wantsFocus) { wantsFocus = false; note.focus({ preventScroll: true }); }
  }

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(1 / 30, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    if (trip) {
      trip.start ||= now;
      const k = clamp((now - trip.start) / 900);
      jump(lerp(trip.from, pageTop() + trip.to * run, inOut(k)));
      if (k === 1) trip = null;
    }
    const t = (now - started) / 1000, p = progress(), [r0, r1, f0, f1] = phases;
    // While someone is typing, a stray scroll must not turn the card away from them.
    const hold = back.contains(document.activeElement);
    rise.to = hold ? 1 : inOut(clamp((p - r0) / (r1 - r0)));
    ang.to = hold ? 180 : inOut(clamp((p - f0) / (f1 - f0))) * 180;
    if (side === "back") tx.to = ty.to = hov.to = gx.to = gy.to = 0;
    for (let k = 0; k < 2; k++) for (const s of springs) { s.v += ((s.k * (s.to - s.x) - s.c * s.v) * dt) / 2; s.x += (s.v * dt) / 2; }

    const R = rise.x, A = ang.x, D = fall.x, edge = Math.abs(Math.sin(rad(A)));
    const idle = (1 - clamp(R * 1.4)) * (1 - hov.x);
    const s = lerp(s0, 1, R) * (1 - press.x * .02);
    const y = lerp(ty0, 0, R) + Math.sin(t * 1.2) * 3 * idle + (1 - D) * 170;
    const z = edge * lift;
    const rz = lerp(rz0, 0, R) + edge * (wide ? -2 : 2.5) + Math.sin(t * .7) * .6 * idle - (1 - D) * 10;
    const rx = lerp(rx0, 0, R) - edge * 7 - ty.x * 6 - gy.x * 3.5;
    const ry = A + tx.x * 8 + gx.x * 4;
    const settled = springs.every((q) => Math.abs(q.to - q.x) < (q === ang ? .05 : .001) && Math.abs(q.v) < (q === ang ? .3 : .006));

    setLanded(A > 179.7 && R > .998 && D > .998 && ang.to === 180);
    card.style.transform = landed
      ? "none"
      : `translate3d(0,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateZ(${rz.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${s.toFixed(4)})`;
    card.style.opacity = clamp(D * 2.5).toFixed(3);
    castShadow(y, z, s, Math.abs(Math.cos(rad(A))), clamp(D) * (.9 - edge * .4));

    if (!wide) {
      const o = 1 - clamp(R * 1.8);
      head.style.opacity = o.toFixed(3);
      head.style.transform = `translate3d(0,${(-R * 40).toFixed(1)}px,0)`;
      head.style.visibility = o < .02 ? "hidden" : "";
    }
    const tv = clamp((R - .6) / .3) * clamp(D);
    turn.style.opacity = tv.toFixed(3);
    turn.style.pointerEvents = tv > .5 ? "" : "none";

    setSide(A > 90 ? "back" : "front");
    const fw = clamp(edge * 4);
    card.style.setProperty("--gf", lerp(.5 + tx.x * .45, clamp(A / 90), fw).toFixed(3));
    card.style.setProperty("--gb", lerp(.5, clamp((A - 90) / 90), fw).toFixed(3));
    card.style.setProperty("--go", landed ? "0" : Math.max(edge * 1.1, hov.x * .6).toFixed(3));

    const busy = hov.x > .01 || press.x > .01 || Math.abs(gx.v) + Math.abs(gy.v) > .02;
    if (A < 92 && art.built() && now - lastPaint > (busy || art.fading() ? 15 : 32)) {
      lastPaint = now;
      art.paint(t, -(tx.x + gx.x), -(ty.x + gy.x));
    }
    if (trip || !settled || A < 92) wake();
  }

  function castShadow(y: number, z: number, s: number, cos: number, opacity: number) {
    const grow = z / 700;
    shade.style.transform = `translate3d(0,${(y + 16 + z * .45).toFixed(2)}px,0) scale(${((.94 + grow) * (.3 + .7 * cos) * s).toFixed(4)},${((.92 + grow) * s).toFixed(4)})`;
    shade.style.opacity = opacity.toFixed(3);
  }

  function show(to: "front" | "back", focus = false) {
    if (mode !== "read") return;
    if (still) { if (to === "back") note.focus(); return; }
    const [, r1, f0, f1] = phases;
    wantsFocus = focus && to === "back";
    if (to === "front" && back.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    trip = { from: scrollY, to: to === "back" ? Math.min(1, f1 + .06) : (r1 + f0) / 2, start: 0 };
    if (wantsFocus && landed) { wantsFocus = false; note.focus({ preventScroll: true }); }
    wake();
  }

  /* ---------------------------------------------------------------- into the mail */

  let mailStart = 0, mailDone: (() => void) | null = null, from = { scroll: 0, target: 0 }, slot = { x: 0, y: 0, k: .5 };

  function mailFrame(now: number) {
    raf = 0;
    if (!mailStart) mailStart = now;
    const t = (now - mailStart) / 1000;
    const lifted = inOut(clamp((t - .5) / 1.05)), dropped = Math.pow(clamp((t - 1.72) / .55), 2.2);
    if (t > .5 && landed) { setLanded(false); art.paint(0, 0, 0); }
    // Bring the slot's part of the page into view with the card, so nothing moves on its own.
    if (lifted < 1) jump(lerp(from.scroll, from.target, lifted));

    const half = (H * slot.k) / 2, above = slot.y - half - 20, below = slot.y + half + 14;
    const y = lerp(lerp(0, above - cy, lifted), below - cy, dropped);
    const x = slot.x * lifted, k = lerp(1, slot.k, lifted), arc = Math.sin(lifted * Math.PI);
    const A = 180 + 180 * lifted;
    if (!landed)
      card.style.transform = `translate3d(${x.toFixed(2)}px,${(y - arc * 30).toFixed(2)}px,${(arc * 140).toFixed(2)}px) rotateZ(${(arc * -5).toFixed(2)}deg) rotateX(${(arc * -8).toFixed(2)}deg) rotateY(${A.toFixed(2)}deg) scale(${k.toFixed(4)})`;
    castShadow(y, arc * 140, k, Math.abs(Math.cos(rad(A))), .8 * (1 - lifted));
    card.style.setProperty("--gf", clamp((A - 270) / 90).toFixed(3));
    card.style.setProperty("--go", (arc * 1.1).toFixed(3));
    if (t > 1.66) stage.style.clipPath = `inset(0 0 ${pin.offsetHeight - slot.y}px 0)`;
    root.dataset.mail = t < .42 ? "stamp" : t < 1.5 ? "lift" : t < 2.24 ? "open" : "shut";

    if (t < 2.6) { wake(); return; }
    mode = "gone";
    root.dataset.mail = "gone";
    // One screen is enough for the receipt. The pin is already at the top of it, so this is not visible.
    post.style.height = pin.style.height = "";
    jump(pageTop());
    mailDone?.();
    mailDone = null;
  }

  function mail() {
    (document.activeElement as HTMLElement | null)?.blur();
    if (still) { mode = "gone"; root.dataset.mail = "gone"; return Promise.resolve(); }
    const box = mouth.getBoundingClientRect(), frameBox = pin.getBoundingClientRect(), stageX = card.offsetLeft + W / 2;
    slot = {
      x: box.left - frameBox.left + box.width / 2 - stageX,
      y: box.top - frameBox.top + box.height / 2,
      k: Math.min((box.width * .8) / W, (wide ? 250 : 190) / H),
    };
    trip = null;
    from = { scroll: scrollY, target: pageTop() + run };
    mode = "mail";
    mailStart = 0;
    visible = true;
    cancelAnimationFrame(raf);
    raf = 0;
    return new Promise<void>((resolve) => { mailDone = resolve; wake(); });
  }

  function restart() {
    mode = "read";
    delete root.dataset.mail;
    stage.style.clipPath = "";
    measure();
    if (still) { note.focus(); return; }
    Object.assign(ang, { x: 180, v: 0 });
    Object.assign(rise, { x: 1, v: 0 });
    jump(pageTop() + Math.min(1, phases[3] + .06) * run);
    wantsFocus = matchMedia("(pointer: fine)").matches;
    wake();
  }

  /* ---------------------------------------------------------------- touch, pointer, tilt */

  const aim = (event: PointerEvent) => {
    const r = card.getBoundingClientRect();
    tx.to = clamp(((event.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    ty.to = clamp(((event.clientY - r.top) / r.height) * 2 - 1, -1, 1);
  };
  on(card, "pointermove", (event: PointerEvent) => {
    if (event.pointerType === "mouse" && side === "front") { aim(event); hov.to = 1; wake(); }
  });
  on(card, "pointerleave", (event: PointerEvent) => {
    if (event.pointerType === "mouse") { tx.to = ty.to = hov.to = press.to = 0; wake(); }
  });
  on(front, "pointerdown", (event: PointerEvent) => {
    press.to = 1;
    if (event.pointerType !== "mouse") { aim(event); tx.to *= .8; ty.to *= .8; hov.to = 1; }
    wake();
  });
  const release = (event: PointerEvent) => {
    press.to = 0;
    if (event.pointerType !== "mouse") tx.to = ty.to = hov.to = 0;
    wake();
  };
  on(window, "pointerup", release);
  on(window, "pointercancel", release);
  on(front, "click", () => show("back", matchMedia("(pointer: fine)").matches));
  on(back, "focusin", wake);
  on(back, "focusout", () => setTimeout(wake));

  if (matchMedia("(pointer: coarse)").matches && "DeviceOrientationEvent" in window) {
    let restG: number | null = null, restB = 0;
    const quiet = (v: number) => (Math.abs(v) < .03 ? 0 : v);
    on(window, "deviceorientation", (event: DeviceOrientationEvent) => {
      if (event.gamma == null || event.beta == null || side === "back") return;
      if (restG === null) { restG = event.gamma; restB = event.beta; }
      restG += (event.gamma - restG) * .02;
      restB += (event.beta - restB) * .02;
      gx.to = quiet(clamp((event.gamma - restG) / 18, -1, 1));
      gy.to = quiet(clamp((event.beta - restB) / 18, -1, 1));
      wake();
    }, { passive: true });
  }

  /* ---------------------------------------------------------------- start */

  root.dataset.side = "front";
  measure();

  // Height changes on a phone are the address bar and the keyboard. Neither should move the card.
  let width = innerWidth, timer = 0;
  const remeasure = () => { clearTimeout(timer); timer = window.setTimeout(() => { if (mode !== "mail") { measure(); wake(); } }, 100); };
  on(window, "resize", () => {
    if (innerWidth === width && matchMedia("(pointer: coarse)").matches) return;
    width = innerWidth;
    remeasure();
  });
  void document.fonts.ready.then(() => { if (!quit.signal.aborted) remeasure(); });
  on(stillQuery, "change", () => {
    still = stillQuery.matches;
    for (const element of [post, pin, card, head, turn, shade, stage]) element.removeAttribute("style");
    setLanded(false);
    measure();
    wake();
  });
  on(window, "scroll", wake, { passive: true });
  // The visitor's own scrolling always wins.
  for (const type of ["wheel", "touchmove", "keydown"]) on(window, type, () => { trip = null; }, { passive: true });
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  observer.observe(post);
  const reveal = () => { fall.to = 1; wake(); };
  art.then(() => { art.paint(0, 0, 0); reveal(); });
  const fallback = window.setTimeout(reveal, 3000);
  if (location.hash === "#write" && !still) {
    Object.assign(fall, { x: 1, to: 1 });
    requestAnimationFrame(() => jump(pageTop() + Math.min(1, phases[3] + .06) * run));
  }

  return {
    show,
    mail,
    refit() { if (mode === "read") { measure(); wake(); } },
    restart,
    dispose() {
      quit.abort();
      observer.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      clearTimeout(fallback);
      art.dispose();
      mailDone?.();
    },
  };
}
