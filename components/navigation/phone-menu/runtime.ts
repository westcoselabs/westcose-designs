/**
 * How the phone menu moves. Opening pulls back from the page until you see it through the sunglasses
 * of the homepage's Low Tide portrait. The lenses reflect whatever is under your thumb, and letting
 * go takes you through the glass onto that page.
 *
 * engine.mjs draws it, the DOM holds the links, and this file decides where everything is. Until the
 * drawing is ready, and wherever it can't run, the same menu shows as a still picture with CSS glass.
 */
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";
import { coverPage } from "@/lib/motion/page-cover";
import type { PhoneMenuGlass } from "./engine.mjs";
import { castLetters, type Letters } from "./letters";
import { idleLooks, looks, type Look } from "./looks";
import { backOut, bezier, clamp, mix, smooth, Spring } from "./motion";

const PHONE = "(max-width: 1080px)";
const CALM = "(prefers-reduced-motion: reduce)";
const PLAIN = "(prefers-contrast: more), (prefers-reduced-transparency: reduce), (forced-colors: active)";
/** The lens is see-through: the page itself shows. */
const HOLE = -1;
/** Seconds each pair of pictures stays while nothing is pointed at. */
const REST = 3.6;
/** Device pixels per CSS pixel, from sharpest to fastest. */
const DETAIL = [3, 2.5, 2, 1.6, 1.25];
const PULL = bezier(0.34, 0.02, 0.14, 1);
const PLUNGE = bezier(0.5, 0, 0.18, 1);
const DRIFT = bezier(0.2, 0.6, 0.3, 1);

type Box = { x: number; y: number; w: number; h: number };
/** `lift` is the piece it rises with. */
type Item = Box & { el: HTMLElement; fixed: boolean; lift?: { t: number; y: number; o: number } };
type Parts = {
  pane: HTMLElement;
  work: HTMLElement;
  slab: HTMLElement;
  word: HTMLElement;
  dock: HTMLElement;
  cards: HTMLElement[];
  links: HTMLAnchorElement[];
  /** Tapping the Services heading counts as See all. */
  title: HTMLElement | null;
  all: HTMLElement | null;
  rising: { el: HTMLElement; t: number; y: number; o: number; was: string }[];
};
type Layout = {
  W: number;
  H: number;
  /** Where the left lens rests, and how wide the portrait is. */
  C: { x: number; y: number };
  Z: number;
  word: Box;
  slab: Box;
  corner: number;
  dock: Box;
  cards: Box[];
  items: Item[];
  fade: [number, number];
};
/**
 * closed → opening → open → closing → closed, or from open:
 * leaving (waiting for the next page) → arriving (letting it settle) → diving (through the lens) → closed.
 */
type Phase = "closed" | "opening" | "open" | "closing" | "leaving" | "arriving" | "diving";

export type PhoneMenuHost = {
  root: HTMLElement;
  nav: HTMLElement;
  /** Puts the menu's contents in the DOM. They aren't needed until someone is about to use them. */
  fill(): void;
  onOpenChange(open: boolean): void;
  /** Goes to another page of the site, behind the ink wipe if `cover`. */
  go(href: string, cover: boolean): void;
  prefetch(href: string): void;
};
export type PhoneMenu = ReturnType<typeof mountPhoneMenu>;

const path = (url: URL | Location) => url.pathname.replace(/\/$/, "");
const modified = (e: MouseEvent) => e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;

export function mountPhoneMenu(host: PhoneMenuHost) {
  const { root, nav } = host;
  const abort = new AbortController();
  const { signal } = abort;
  const phone = matchMedia(PHONE), calm = matchMedia(CALM), plain = matchMedia(PLAIN);

  let parts: Parts | null = null;
  let at: Layout | null = null;
  let open = false;
  let phase: Phase = "closed";
  let raf = 0, last = 0, lastPaint = 0;
  let clock = 0, since = 0;

  /* ---------- the drawing: loaded when the page has gone quiet, or at the first touch ---------- */
  let glass: PhoneMenuGlass | null = null;
  let geo: number[][] = [], tall = 1;
  let names: string[] = [];
  let loading = false, art = false;
  let letters: Letters | null = null, lettersFor = "";

  function drawable() {
    if (!glass || !art || plain.matches) return false;
    try {
      return glass.ready();
    } catch (error) {
      giveUp(error);
      return false;
    }
  }
  /** The still version takes over, now and for the rest of the visit. */
  function giveUp(error?: unknown) {
    if (error) console.warn("Phone menu: showing the still version.", error);
    const spent = glass;
    glass = null;
    spent?.dispose();
    if (phase === "closed" || signal.aborted) return;
    if (phase !== "open" && phase !== "opening") return shut();
    phase = "open";
    root.classList.remove("drawn");
    root.classList.add("plain");
    coverPage(true);
    settleIn();
  }
  async function load() {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (loading || plain.matches || connection?.saveData) return;
    loading = true;
    try {
      const engine = await import("./engine.mjs");
      if (signal.aborted) return;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.addEventListener("webglcontextlost", () => giveUp(), { signal });
      geo = engine.GEO.lens;
      tall = engine.GEO.tall;
      names = engine.LOOKS;
      glass = new engine.PhoneMenuGlass(canvas);
      root.prepend(canvas);
      await glass.loaded;
      await document.fonts.ready;
      art = true;
      while (glass && !drawable() && !signal.aborted) await new Promise((done) => setTimeout(done, 60));
      if (signal.aborted || !glass) return;
      if (phase === "closed") rehearse();
      else if (phase === "open" && !pointer) upgrade();
    } catch (error) {
      if (!signal.aborted) giveUp(error);
    }
  }
  /** Draw everything once out of sight, so the first tap doesn't pay for it. */
  function rehearse() {
    if (!parts || !phone.matches) return;
    measure();
    if (!at) return;
    dive.v = 0;
    settleIn();
    paint();
    dive.v = 1;
    root.classList.add("warm", "drawn");
    let frames = 8;
    const step = () => {
      if (signal.aborted) return;
      if (phase === "closed" && --frames) return void requestAnimationFrame(step);
      root.classList.remove("warm");
      if (phase === "closed") root.classList.remove("drawn");
    };
    requestAnimationFrame(step);
  }
  /** The menu was opened before the drawing was ready. The picture is the same, so it can simply come alive. */
  function upgrade() {
    measure();
    if (!at) return;
    root.classList.remove("plain");
    root.classList.add("drawn");
    dive.v = dive.to = 0;
    heat = 0;
    since = clock;
    reset(lenses[0], id("seaside"));
    reset(lenses[1], id("bones"));
    idle = { at: 0, up: clock };
    glass?.loadLooks(order());
    coverPage(true);
    paint();
    wake();
  }
  let later: ReturnType<typeof setTimeout> | undefined;
  function whenQuiet() {
    clearTimeout(later);
    if (loading || signal.aborted || !phone.matches) return;
    const { readyState, documentElement } = document;
    if (readyState !== "complete" || documentElement.dataset.homeOpening === "pending")
      return void (later = setTimeout(whenQuiet, 700));
    later = setTimeout(() => {
      const start = () => {
        if (signal.aborted || !phone.matches) return;
        fill();
        load();
      };
      if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 4000 });
      else start();
    }, 1200);
  }

  /* ---------- what the lenses show ---------- */
  type Lens = { a: number; b: number; s: number; want: number; wait: number };
  const lens = (): Lens => ({ a: HOLE, b: HOLE, s: 1, want: HOLE, wait: 0 });
  const lenses = [lens(), lens()] as const;
  const id = (name: string) => names.indexOf(name);
  function reset(l: Lens, k: number) {
    l.a = l.b = l.want = k;
    l.s = 1;
    l.wait = 0;
  }
  function see(left: number, right: number) {
    [left, right].forEach((k, i) => {
      lenses[i].want = k;
      lenses[i].wait = i * 0.07;
    });
    glass?.hurry([left, right]);
  }
  const seePair = ([left, right]: readonly [string, string]) => see(id(left), id(right));
  const order = () => [...new Set([...idleLooks, ...Object.values(looks)].flat())].map(id);
  function turnHead(dt: number) {
    const quick = phase === "closing" || phase === "arriving" || phase === "diving";
    for (const l of lenses) {
      if ((l.wait -= dt) > 0) continue;
      if (l.s >= 1) {
        // A picture that hasn't arrived yet keeps the last one up a little longer.
        if (l.want === l.b || (l.want !== HOLE && !glass?.got.has(l.want))) continue;
        l.a = l.b;
        l.b = l.want;
        l.s = calm.matches ? 1 : 0.0001;
      } else l.s = Math.min(1, l.s + dt / (quick ? 0.17 : hot ? 0.27 : 0.62));
    }
  }

  /* ---------- how far through the glass we are: 0 looking at the portrait, 1 on the page ---------- */
  const dive = { v: 1, from: 1, to: 1, at: 1, time: 1, ease: PULL };
  function travel(to: number, time: number, ease: (x: number) => number) {
    Object.assign(dive, { from: dive.v, to, at: 0, time: Math.max(0.12, time), ease });
  }
  const move = {
    px: new Spring(0, 40, 12), py: new Spring(0, 40, 12),
    lean: new Spring(0, 90, 17), press: new Spring(0, 160, 20),
    lx: new Spring(0, 220, 26), ly: new Spring(0, 220, 26), lamp: new Spring(0, 90, 18),
  };
  let gone = 0, heat = 0;
  let hot: HTMLElement | null = null;
  let held = false;
  let idle = { at: 0, up: 0 };

  /* ---------- the pieces come up one after another, like an app opening ---------- */
  function rise() {
    for (const g of parts?.rising ?? []) {
      // Never quite invisible, so the browser has each piece drawn before it shows.
      g.o = Math.max(0.004, smooth(0, 0.42, g.t)) * (1 - gone);
      g.y = (1 - backOut(g.t)) * 34 + gone * gone * 26;
      const now = g.o >= 1 && g.y === 0 ? "" : g.y.toFixed(2) + "," + g.o.toFixed(3);
      if (now === g.was) continue;
      g.was = now;
      g.el.style.transform = g.y ? `translateY(${g.y.toFixed(2)}px)` : "";
      g.el.style.opacity = g.o >= 1 ? "" : String(g.o);
    }
  }
  function settleIn() {
    gone = 0;
    for (const g of parts?.rising ?? []) g.t = 1;
    rise();
  }

  function fill() {
    if (parts) return;
    host.fill();
    const one = (selector: string) => nav.querySelector<HTMLElement>(selector);
    const pane = one(".pane"), work = one(".work"), slab = one(".slab"), word = one(".word"), dock = one(".tabs");
    if (!pane || !work || !slab || !word || !dock) return;
    parts = {
      pane, work, slab, word, dock,
      title: one(".services h2"),
      all: one(".all"),
      cards: [...nav.querySelectorAll<HTMLElement>(".glass")],
      links: [...nav.querySelectorAll("a")],
      rising: [...nav.querySelectorAll<HTMLElement>("[data-rise]")].map((el) => ({ el, t: 0, y: 0, o: 0, was: "" })),
    };
  }

  /* ---------- where everything is ---------- */
  function measure() {
    if (!parts) return;
    const { pane, work, slab, word, dock, cards, links, title, all, rising } = parts;
    const W = root.clientWidth, H = root.clientHeight, y = pane.scrollTop;
    if (!W || !H) return;
    root.classList.remove("scrolls");
    root.classList.toggle("scrolls", pane.scrollHeight > pane.clientHeight + 1);
    // Measure where things land, not where they are on the way.
    for (const g of rising) g.el.style.transform = "";
    const from = root.getBoundingClientRect();
    const box = (el: HTMLElement, scroll = y): Box => {
      const b = el.getBoundingClientRect();
      return { x: b.left - from.left, y: b.top - from.top + scroll, w: b.width, h: b.height };
    };
    const bar = document.querySelector("[data-site-header] .bar")?.getBoundingClientRect();
    const sky = bar ? bar.bottom - from.top : 74, s = box(slab), room = s.y - sky;
    // Beside the lists on a wide screen, across the top on a phone.
    const span = getComputedStyle(pane).display === "grid" ? s.x + s.w + 24 : W;
    const Z = span * 1.098 * clamp(0.8 + room / 900, 0.93, 0.965);
    const [lx = 0, ly = 0] = geo[0] ?? [];
    const C = {
      x: span / 2 + (lx - 0.4984) * Z + (span * 1.098 - Z) * 0.02,
      y: sky + clamp(room * 0.1 - 13, 3, 46) + (ly - 0.2985) * Z,
    };
    // The portrait goes dark under the lists, and always before its own lower edge.
    const foot = Math.min(s.y + s.h + H * 0.46, C.y + (tall - ly) * Z - 12);
    at = {
      W, H, Z, C,
      word: box(word),
      slab: s,
      corner: parseFloat(getComputedStyle(slab).borderRadius),
      dock: box(dock, 0),
      cards: cards.map((el) => box(el, el === dock ? 0 : y)),
      items: links.map((el) => ({
        el,
        fixed: dock.contains(el),
        lift: rising.find((g) => g.el.contains(el)),
        ...box(el, dock.contains(el) ? 0 : y),
      })),
      fade: [Math.min(s.y + s.h + H * 0.1, foot - H * 0.2), foot],
    };
    // The picture above Portfolio belongs to its button.
    if (title && all) at.items.push({ el: all, fixed: false, lift: rising[1], ...box(title) });
    const key = [W, H, devicePixelRatio, word.offsetWidth, getComputedStyle(word).fontSize].join();
    if (glass && key !== lettersFor && work.isConnected) {
      letters = castLetters(word);
      if (letters) glass.setWord(letters.distances, letters.width, letters.height);
      lettersFor = key;
    }
    for (const g of rising) g.was = "-";
    rise();
  }
  /** Where the left lens sits on screen, and how wide the portrait is, k of the way through the glass. */
  function camera({ W, H, C, Z }: Layout, k: number) {
    const [, , rx, ry] = geo[0], lean = 1 + 0.055 * move.lean.v * (1 - k);
    const through = Math.max(H / 2 / (ry * 0.84), W / 2 / (rx * 0.68)), m = mix(k, k * k * (3 - 2 * k), 0.5);
    return [
      mix(C.x - (W * 0.5 - C.x) * (lean - 1), W / 2, m),
      mix(C.y + 4 * move.lean.v, H / 2, m),
      Z * Math.pow(through / Z, k) * lean,
    ];
  }

  /* ---------- opening and closing ---------- */
  let release: (() => void) | null = null;
  /** The rest of the page is out of reach while the menu covers it. */
  function hold() {
    if (release) return;
    const unlock = lockInteractionScroll();
    const others = [...(root.parentElement?.children ?? [])].filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el !== root && !el.inert && !el.matches("[data-site-header], script, style, .wc-ink-wipe"),
    );
    for (const el of others) el.inert = true;
    document.documentElement.toggleAttribute("data-wc-phone-menu", true);
    release = () => {
      release = null;
      for (const el of others) el.inert = false;
      document.documentElement.toggleAttribute("data-wc-phone-menu", false);
      unlock();
    };
  }
  function setOpen(value: boolean) {
    if (open === value) return;
    open = value;
    nav.inert = !value;
    host.onOpenChange(value);
  }
  function openMenu() {
    if (open || !phone.matches) return;
    fill();
    load();
    if (!parts) return;
    const fresh = phase === "closed";
    if (fresh) parts.pane.scrollTop = 0;
    hold();
    setOpen(true);
    root.classList.remove("plain", "warm");
    root.classList.add("open");
    since = clock;
    idle = { at: 0, up: clock };
    if (!drawable()) {
      root.classList.add("plain");
      phase = "open";
      coverPage(true);
      settleIn();
      measure();
      return;
    }
    gone = 0;
    if (fresh) for (const g of parts.rising) g.t = 0;
    measure();
    root.classList.add("drawn");
    if (fresh) {
      for (const spring of Object.values(move)) spring.set(0);
      heat = 0;
      dive.v = dive.to = 1;
      reset(lenses[0], HOLE);
      reset(lenses[1], id("bones"));
    }
    phase = "opening";
    if (calm.matches) {
      dive.v = dive.to = 0;
      dive.at = heat = 1;
      settleIn();
      seePair(idleLooks[0]);
    } else travel(0, 0.88 * Math.max(0.45, dive.v), PULL);
    wake();
  }
  function closeMenu() {
    if (!open) return;
    setOpen(false);
    glass?.rest();
    cool();
    root.classList.remove("waiting");
    clearTimeout(patience);
    if (!drawn() || calm.matches) return shut();
    phase = "closing";
    since = clock;
    coverPage(false);
    see(HOLE, id("bones"));
    travel(1, 0.56 * Math.max(0.45, 1 - dive.v), PLUNGE);
    wake();
  }
  function shut() {
    setOpen(false);
    clearTimeout(patience);
    cancelAnimationFrame(raf);
    raf = 0;
    phase = "closed";
    dive.v = dive.to = dive.at = 1;
    pointer = null;
    root.classList.remove("open", "drawn", "plain", "waiting", "warm");
    cool();
    settleIn();
    coverPage(false);
    release?.();
  }
  const drawn = () => !!glass && root.classList.contains("drawn");

  /* ---------- going somewhere ---------- */
  let patience: ReturnType<typeof setTimeout> | undefined;
  let passing = false;
  let native: HTMLElement | null = null;
  /** Lets the browser, or the link's own handler, follow it as an ordinary click. */
  function pass(el: HTMLElement) {
    passing = true;
    el.click();
    passing = false;
  }
  /** Another page of this site: hold the picture of it in the lenses until it is there, then go through. */
  function leave(href: string) {
    phase = "leaving";
    since = clock;
    root.classList.remove("waiting");
    clearTimeout(patience);
    // The next page needs the connection now. Only the picture of it still matters here.
    glass?.rest();
    glass?.hurry(lenses.map((l) => l.want));
    const covered = !drawn() || calm.matches;
    if (!covered) {
      travel(0.1, 1.5, DRIFT);
      wake();
    }
    patience = setTimeout(() => {
      root.classList.add("waiting");
      patience = setTimeout(closeMenu, 9000);
    }, 650);
    host.go(href, covered);
  }
  const inside = (url: URL) => url.origin === location.origin && !url.hash;
  function choose(el: HTMLAnchorElement, tapped: boolean) {
    if (phase !== "open" && phase !== "opening") return;
    const url = new URL(el.href);
    aim(el, true);
    if (!inside(url)) {
      // Another site, a call, a text or an email. Leave the tap itself to the browser when there was one.
      if (url.origin === location.origin) shut();
      if (tapped && open) native = el;
      else pass(el);
      setTimeout(() => {
        if (hot === el && phase === "open") settle();
      }, 1200);
    } else if (path(url) === path(location)) {
      closeMenu();
      pass(el);
    } else leave(url.href);
  }
  /** A link in the bar above the menu. True if the menu is taking the visitor there itself. */
  function follow(el: HTMLAnchorElement) {
    if (!open) return false;
    const url = new URL(el.href);
    if (phase === "leaving") return true;
    if (inside(url) && path(url) !== path(location)) {
      cool();
      leave(url.href);
      return true;
    }
    closeMenu();
    return false;
  }
  /** The page has changed. Runs before the new one paints or takes focus. */
  function arrived() {
    if (phase === "closed") return;
    const ours = phase === "leaving" && drawn() && !calm.matches;
    if (!ours) return shut();
    clearTimeout(patience);
    root.classList.remove("waiting");
    release?.();
    coverPage(false);
    setOpen(false);
    phase = "arriving";
    since = clock;
    steady = 0;
    landed = performance.now();
    wake();
  }
  let steady = 0, landed = 0;

  /* ---------- your thumb ---------- */
  let pointer: { id: number; x: number; y: number; el: HTMLAnchorElement | null; slid: boolean } | null = null;
  function cool() {
    hot?.classList.remove("hot");
    hot = null;
    held = false;
    move.lean.to = move.press.to = move.lamp.to = 0;
  }
  function aim(el: HTMLElement, down: boolean) {
    const item = at?.items.find((it) => it.el === el);
    if (!at || !item) return;
    if (el !== hot) {
      if (down && held) navigator.vibrate?.(8);
      hot?.classList.remove("hot");
      el.classList.add("hot");
      if (down && el instanceof HTMLAnchorElement && inside(new URL(el.href))) host.prefetch(el.href);
    }
    hot = el;
    held = down;
    const big = el === parts?.work, y = item.fixed ? 0 : (parts?.pane.scrollTop ?? 0);
    move.lean.to = 1;
    move.press.to = big ? 1 : 0;
    move.lamp.to = big ? 0 : 1;
    move.lx.to = item.x + item.w / 2;
    move.ly.to = item.y + item.h / 2 - y;
    if (move.lamp.v < 0.05) {
      move.lx.set(move.lx.to);
      move.ly.set(move.ly.to);
    }
    const look = looks[el.dataset.look as Look];
    if (look) seePair(look);
    wake();
  }
  /** Nothing under your thumb: the drawing's own reflections come back. */
  function settle() {
    cool();
    move.px.to = move.py.to = 0;
    if (phase === "open" || (phase === "opening" && dive.v < 0.05)) {
      seePair(idleLooks[0]);
      idle = { at: 0, up: clock };
    }
    wake();
  }
  function under(x: number, y: number) {
    if (!at || !parts) return null;
    const tabs = y > at.dock.y - 3, inPane = y + parts.pane.scrollTop;
    let best: HTMLElement | null = null, near = 9;
    for (const it of at.items) {
      if (it.fixed !== tabs) continue;
      // On its way up, a piece is where you see it. Before it shows, it's where you know it will be.
      const rise = it.lift && it.lift.o > 0.35 ? it.lift.y : 0;
      const dx = Math.max(it.x - x, x - it.x - it.w, 0), v = (tabs ? y : inPane) - rise;
      const d = Math.hypot(dx, Math.max(it.y - v, v - it.y - it.h, 0));
      if (d < near) {
        near = d;
        best = it.el;
      }
    }
    return best as HTMLAnchorElement | null;
  }
  const spot = (e: PointerEvent): [number, number] => {
    const b = root.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  /** The portrait turns a little towards your finger. */
  function track(x: number, y: number) {
    if (!at || calm.matches) return;
    move.px.to = clamp((x / at.W) * 2 - 1, -1, 1) * 9;
    move.py.to = clamp((y - at.C.y) / (at.H * 0.5), -1, 1) * 6;
    wake();
  }
  const usable = () => open && (phase === "open" || phase === "opening");

  // Taps are answered as the finger lifts. The browser then sends a click for the same tap, sometimes
  // late on a busy phone, so that one is ignored however long it takes. Clicks from a keyboard or a
  // screen reader have no finger behind them.
  let finger = false, chose = false;
  addEventListener("pointerdown", () => { finger = chose = false; native = null; }, { capture: true, signal });
  addEventListener("pointerup", () => { finger = true; }, { capture: true, signal });
  const echo = (e: MouseEvent) => finger && e.detail !== 0;
  // If the menu is gone by then, that click would land on whatever is now under the thumb.
  addEventListener("click", (e) => {
    if (!chose || !e.isTrusted || !echo(e) || nav.contains(e.target as Node)) return;
    chose = false;
    e.preventDefault();
    e.stopPropagation();
  }, { capture: true, signal });

  nav.addEventListener("pointerdown", (e) => {
    if (!usable() || e.button || modified(e)) return;
    const [x, y] = spot(e), el = under(x, y);
    pointer = { id: e.pointerId, x, y, el, slid: false };
    if (el) aim(el, true);
    else settle();
    track(x, y);
    if (e.pointerType === "mouse") e.preventDefault();
  }, { signal });
  nav.addEventListener("pointermove", (e) => {
    if (!usable() || (!pointer && e.pointerType !== "mouse")) return;
    const [x, y] = spot(e);
    // What you pressed stays chosen until you slide, even if it is still moving into place.
    if (pointer) pointer.slid ||= Math.hypot(x - pointer.x, y - pointer.y) > 8;
    const el = pointer && !pointer.slid ? pointer.el : under(x, y);
    if (el !== hot || held !== !!pointer) {
      if (el) aim(el, !!pointer);
      else settle();
    }
    track(x, y);
  }, { signal });
  nav.addEventListener("pointerup", (e) => {
    const down = pointer;
    if (!down || down.id !== e.pointerId) return;
    pointer = null;
    if (!usable()) return;
    const el = down.slid ? under(...spot(e)) : down.el;
    if (el) {
      chose = true;
      const lift = at?.items.find((it) => it.el === el)?.lift;
      choose(el, !down.slid && (e.target as Element).closest("a") === el && (lift?.t ?? 1) >= 1);
    } else settle();
  }, { signal });
  nav.addEventListener("pointercancel", () => {
    pointer = null;
    if (usable()) settle();
  }, { signal });
  nav.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !pointer && usable()) settle();
  }, { signal });
  nav.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
  // Runs before React's own click handling, which leaves a prevented click alone.
  nav.addEventListener("click", (e) => {
    const el = (e.target as Element).closest("a");
    if (!el || passing || modified(e)) return;
    if (native === el) {
      native = null;
      return;
    }
    e.preventDefault();
    if (!echo(e)) choose(el, false);
  }, { signal });
  nav.addEventListener("focusin", (e) => {
    const el = e.target as HTMLElement;
    if (usable() && el.matches("a:focus-visible")) aim(el, false);
  }, { signal });
  // Scroll events don't bubble, so catch the pane's on the way down.
  nav.addEventListener("scroll", () => {
    if (hot) aim(hot, held);
    wake();
  }, { capture: true, passive: true, signal });
  // Holding is how you slide to a choice, so it mustn't open the browser's own link menu.
  nav.addEventListener("contextmenu", (e) => {
    if (pointer) e.preventDefault();
  }, { signal });

  /**
   * The menu button: tap it, or press, slide straight to what you want and let go. It answers the
   * finger lifting, not the click: browsers drop the click of a tap made just after a flick.
   */
  function bindToggle(toggle: HTMLButtonElement) {
    const off = new AbortController(), options = { signal: off.signal };
    let grip: { x: number; y: number; live: boolean; was: boolean; timer?: ReturnType<typeof setTimeout> } | null = null;
    const grab = () => {
      if (!grip || open) return;
      openMenu();
      grip.live = open;
    };
    const within = (e: PointerEvent) => {
      const b = toggle.getBoundingClientRect();
      return e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 14 && e.clientY < b.bottom + 14;
    };
    toggle.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      clearTimeout(grip?.timer);
      if (phase === "closed") {
        // The finger is down: get the pieces ready before it lifts.
        fill();
        load();
        if (drawable()) root.classList.add("warm");
      }
      grip = { x: e.clientX, y: e.clientY, live: false, was: open, timer: open ? undefined : setTimeout(grab, 230) };
      toggle.setPointerCapture(e.pointerId);
    }, options);
    toggle.addEventListener("pointermove", (e) => {
      if (!grip || grip.was) return;
      if (!grip.live && Math.hypot(e.clientX - grip.x, e.clientY - grip.y) > 12) {
        clearTimeout(grip.timer);
        grab();
      }
      if (!grip.live || !usable()) return;
      const [x, y] = spot(e), el = under(x, y);
      if (el !== hot) {
        if (el) aim(el, true);
        else settle();
      }
      track(x, y);
    }, options);
    toggle.addEventListener("pointerup", (e) => {
      const held = grip;
      grip = null;
      if (!held) return;
      clearTimeout(held.timer);
      if (held.live) {
        const el = under(...spot(e));
        if (el) choose(el, false);
        else settle();
      } else if (!within(e)) root.classList.remove("warm");
      else if (held.was) closeMenu();
      else openMenu();
    }, options);
    toggle.addEventListener("pointercancel", () => {
      root.classList.remove("warm");
      clearTimeout(grip?.timer);
      grip = null;
    }, options);
    toggle.addEventListener("click", (e) => {
      if (echo(e)) return;
      if (open) closeMenu();
      else openMenu();
    }, options);
    toggle.addEventListener("contextmenu", (e) => {
      if (grip) e.preventDefault();
    }, options);
    escape = () => toggle.focus({ preventScroll: true });
    return () => {
      clearTimeout(grip?.timer);
      off.abort();
    };
  }
  let escape = () => {};
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !open) return;
    e.preventDefault();
    closeMenu();
    escape();
  }, { signal });

  // Android reports the phone's tilt. iOS asks permission first, which a menu shouldn't do.
  let level: { b: number; g: number } | null = null;
  if (matchMedia("(pointer: coarse)").matches)
    addEventListener("deviceorientation", (e) => {
      if (e.beta == null || e.gamma == null || !open || !drawn()) return;
      level ??= { b: e.beta, g: e.gamma };
      // However the phone is held for a while becomes level.
      level.b += (e.beta - level.b) * 0.01;
      level.g += (e.gamma - level.g) * 0.01;
      if (held) return;
      move.px.to = clamp((e.gamma - level.g) / 22, -1, 1) * 9;
      move.py.to = clamp((e.beta - level.b) / 22, -1, 1) * 6;
      wake();
    }, { signal });

  /* ---------- every frame ---------- */
  function wake() {
    if (raf || phase === "closed" || !drawn()) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  const gaps: number[] = [];
  let detail = 0, crawl = 0;
  function frame(now: number) {
    raf = 0;
    const gap = Math.max(0, now - last) / 1000, dt = Math.min(gap, 0.04);
    last = now;
    clock += dt;
    if (phase === "arriving") {
      // Let the new page draw itself first, so that going through the glass isn't what stutters.
      steady = gap < 0.034 ? steady + 1 : 0;
      if (steady > 2 || now - landed > 300) {
        phase = "diving";
        since = clock;
        see(HOLE, lenses[1].b);
        lenses[0].wait = 0;
        travel(1, 0.54, PLUNGE);
      }
    }
    // A phone that can't draw it at even a dozen frames a second gets the still version, not slow motion.
    crawl = (phase === "opening" || phase === "open") && gap > 0.08 ? crawl + 1 : Math.max(0, crawl - 1);
    if (crawl > 9) return giveUp();
    advance(dt);
    if ((phase as Phase) === "closed") return;
    const moving = phase !== "open" || held || clock - since < 1.8 ||
      lenses.some((l) => l.s < 1) || !Object.values(move).every((s) => s.still);
    // At rest only the smoke, the lines and a glint are moving, so forty pictures a second is plenty.
    if (moving || now - lastPaint > 22) {
      paint();
      lastPaint = now;
      if (moving && phase !== "arriving" && gaps.push(gap) >= 40) {
        gaps.sort((a, b) => a - b);
        if (glass && gaps[20] > 0.027 && detail < DETAIL.length - 1) glass.ratio = DETAIL[++detail];
        gaps.length = 0;
      }
    }
    if (calm.matches && !moving) return;
    raf = requestAnimationFrame(frame);
  }
  function advance(dt: number) {
    const age = clock - since, going = phase === "closing" || phase === "diving";
    if (dive.at < 1) {
      dive.at = Math.min(1, dive.at + dt / dive.time);
      dive.v = dive.at < 1 ? mix(dive.from, dive.to, dive.ease(dive.at)) : dive.to;
    }
    if (phase === "opening" && age > 1.35) {
      // The page you were on stays in the lens for a beat, so you see where you are.
      phase = "open";
      glass?.loadLooks(order());
      if (!hot) {
        seePair(idleLooks[0]);
        idle = { at: 0, up: clock };
      }
    }
    if (phase === "open" && !hot && !calm.matches && clock - idle.up > REST) {
      idle = { at: (idle.at + 1) % idleLooks.length, up: clock };
      seePair(idleLooks[idle.at]);
    }
    turnHead(dt);
    if ((phase === "open" || phase === "leaving") && lenses.every((l) => l.b !== HOLE && (l.s >= 1 || l.a !== HOLE)))
      coverPage(true);
    for (const spring of Object.values(move)) spring.step(dt);
    if (going) gone = Math.min(1, gone + dt / 0.13);
    else {
      gone = 0;
      parts?.rising.forEach((g, i) => {
        if (phase !== "opening" || age > 0.3 + i * 0.065) g.t = Math.min(1, g.t + dt / 0.46);
      });
      if (phase !== "opening" || age > 0.4) heat = Math.min(1, heat + dt / 0.85);
    }
    rise();
    if (going && dive.at >= 1) shut();
  }
  function paint() {
    if (!glass || !at || !parts) return;
    const { W, H, slab, word, dock, cards, corner, fade } = at, { rising, pane } = parts;
    const y = pane.scrollTop, k = dive.v, still = calm.matches, [l, r] = lenses;
    const cam = camera(at, k), sink = smooth(0.05, 0.74, k) * (H * 1.25 - fade[0]);
    const turn = (s: number) => (s >= 1 ? 1 : s * s * (3 - 2 * s));
    cam[1] -= y * 0.6 * (1 - k);
    glass.fit(W, H);
    glass.draw({
      t: still ? 2 : clock % 3000,
      live: still ? 0 : 1,
      dive: k,
      lean: move.lean.v,
      cam,
      par: [move.px.v + (still ? 0 : Math.sin(clock * 0.5) * 1.6), move.py.v + (still ? 0 : Math.cos(clock * 0.37) * 1.2)],
      fade: [fade[0] - y + sink, fade[1] - y + sink * 1.15],
      clip: root.classList.contains("scrolls") ? [dock.y - 24, dock.y - 8] : [1e5, 2e5],
      "cards[0]": cards.flatMap((c, i) => [c.x, c.y - (i === 2 ? 0 : y) + rising[i + 1].y, c.w, c.h]),
      cardOn: rising.slice(1).map((g) => g.o),
      lamp: [move.lx.v, move.ly.v, move.lamp.v],
      seen: [l.a, l.b, r.a, r.b],
      roll: [turn(l.s), turn(r.s)],
    }, !!letters && {
      box: [word.x - letters.pad, word.y - letters.pad - y + rising[0].y, letters.w, letters.h],
      slab: [slab.x, slab.y - y + rising[0].y, slab.w, slab.h],
      rad: corner,
      heat,
      show: rising[0].o,
      press: move.press.v,
    });
  }

  /* ---------- start ---------- */
  const resized = new ResizeObserver(() => {
    if (phase === "closed") return;
    measure();
    if (hot) aim(hot, held);
    wake();
  });
  resized.observe(root);
  phone.addEventListener("change", () => {
    if (!phone.matches) shut();
    else whenQuiet();
  }, { signal });
  // Coming back with the browser's back button finds the page exactly as it was left.
  addEventListener("pageshow", (e) => {
    if (e.persisted) shut();
  }, { signal });
  whenQuiet();

  return {
    bindToggle,
    follow,
    arrived,
    close: closeMenu,
    dispose() {
      shut();
      abort.abort();
      clearTimeout(later);
      resized.disconnect();
      const canvas = root.querySelector(":scope > canvas");
      glass?.dispose();
      glass = null;
      canvas?.remove();
    },
  };
}
