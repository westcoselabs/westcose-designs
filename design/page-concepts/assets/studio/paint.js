/* Studio H · Fresh Paint. Scroll drives the camera along the wall; everything else is ordinary page. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const press = (el, on) => el.setAttribute("aria-pressed", String(on));
  const DONE = 1.3;
  if (!still) root.classList.add("paint", "live");
  // The pins change the page height, so land on a shared link only once they are in place.
  if (location.hash && $(location.hash)) document.fonts.ready.then(() => $(location.hash).scrollIntoView({ behavior: "instant" }));

  /* ---- header ---- */
  const bar = $(".bar"), menu = $("#menu"), hamb = $(".hamb");
  hamb.onclick = () => hamb.setAttribute("aria-expanded", String(menu.classList.toggle("show")));
  menu.addEventListener("click", e => { if (e.target.closest("a")) { menu.classList.remove("show"); hamb.setAttribute("aria-expanded", "false"); $(".dropdown").open = false; } });
  addEventListener("keydown", e => { if (e.key === "Escape") { menu.classList.remove("show"); hamb.setAttribute("aria-expanded", "false"); $(".dropdown").open = false; } });
  addEventListener("click", e => { if (!e.target.closest(".dropdown")) $(".dropdown").open = false; });

  /* ---- the wall ---- */
  const section = $(".wall"), view = $(".wall-view"), hero = $(".hero"), beats = [".beat-cose", ".beat-west", ".beat-designs"].map(s => $(s));
  const hosts = { open: $('[data-host="open"]'), close: $('[data-host="close"]') }, again = $(".again"), cans = $(".cans"), replay = $(".replay");
  const canvas = document.createElement("canvas"); canvas.ariaHidden = "true";
  let wall = null, where = "open", intro = still ? 1 : 0, target = 0, p = 0, replayAt = 0, pointer = [0, 0];

  // Where the camera stands, for any screen shape. x and y are wall units, z is pixels per unit.
  function shots(w, h) {
    const tall = w < h * .9, low = tall && h < 740;
    const wholeZ = tall ? w * 1.02 / 1672 : Math.min(w * .93 / 1672, h * .7 / 941);
    const coseZ = tall ? w * .98 / 850 : Math.min(w * .56 / 830, h * .84 / 941);
    const heroZ = tall ? Math.min(w * 1.3, h * .62) / 1180 : Math.max(h / 1046, w / 1900);
    return {
      hero: tall ? { x: 2410, y: 36 + (h / 2 - Math.max(h * .1, 80)) / heroZ, z: heroZ } : { x: 2404 - w * .185 / heroZ, y: 43 + (h / 2 - 106) / heroZ, z: heroZ },
      cose: tall ? { x: 1262, y: 470 + h * (low ? .15 : .09) / coseZ, z: coseZ } : { x: 1680 - w * .475 / coseZ, y: 480, z: coseZ },
      west: tall ? { x: 455, y: 470 + h * .08 / (w * .98 / 950), z: w * .98 / 950 } : null,
      whole: { x: 836, y: 470 + h * (tall ? .045 : .075) / wholeZ, z: wholeZ },
      end: { x: 836, y: 470 + h * (low ? .2 : tall ? .14 : .13) / (wholeZ * (tall ? 1 : .94)), z: wholeZ * (tall ? 1 : .94) },
      // The last look: name, portrait and anything the visitor added, all on one wall.
      all: tall ? null : (z => ({ x: 1455, y: 20 + h * .43 / z, z }))(Math.min(w * .95 / 2960, h * .64 / 1200))
    };
  }
  const between = (a, b, t) => { t = ease(t); const z = Math.exp(mix(Math.log(a.z), Math.log(b.z), t)); return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z }; };

  function pose() {
    if (!wall) return;
    const [w, h] = wall.size, s = shots(w, h);
    let cam, paint;
    if (where === "close") { cam = s.all ? between(s.end, s.all, span(-again.getBoundingClientRect().top / h, -.62, 0)) : s.end; paint = { sun: DONE, face: DONE, cose: 1, west: 1, designs: 1, shade: 0 }; }
    else {
      cam = s.hero;
      if (s.west) cam = p < .34 ? between(s.hero, s.cose, span(p, .07, .3)) : p < .66 ? between(s.cose, s.west, span(p, .47, .6)) : between(s.west, s.whole, span(p, .72, .84));
      else cam = p < .4 ? between(s.hero, s.cose, span(p, .07, .31)) : between(s.cose, s.whole, span(p, .48, .7));
      const re = replayAt ? (performance.now() - replayAt) / 2900 : 0;
      if (re >= 1) replayAt = 0;
      paint = {
        sun: clamp(intro / .5) * DONE, face: clamp((intro - .22) / .78) * DONE,
        cose: span(p, .18, .43), west: replayAt ? clamp(re / .72) : span(p, .51, .74), designs: replayAt ? clamp((re - .7) / .3) : span(p, .8, .91),
        shade: 1 - span(p, .05, .2)
      };
    }
    // The lamp hangs up and to the left of the frame and leans a little with the pointer.
    wall.set({ ...cam, ...paint, lx: cam.x + ((where === "close" ? .03 : -.1) + pointer[0] * .16) * w / cam.z, ly: cam.y + (-.46 + pointer[1] * .12) * h / cam.z, lz: 430 + 180 * (h / cam.z / 1100), reach: where === "close" ? Math.max(980, Math.min(w, h * 1.7) / cam.z * .62) : 980 });
  }

  const live = () => root.classList.contains("live");
  // No WebGL: the wall becomes a normal screen, with the finished lettering and the story below it.
  function goFlat() {
    root.classList.remove("live"); wall = null; canvas.remove(); cans.hidden = replay.hidden = true;
    for (const el of [hero, ...beats]) el.removeAttribute("style");
  }
  function copy() {
    if (!live()) return;
    const out = span(p, .02, .12);
    hero.style.opacity = 1 - out; hero.style.translate = `${out * 90}px 0`; hero.style.visibility = out === 1 ? "hidden" : "";
    [[.22, .29, .46, .51], [.55, .61, .75, .79], [.83, .89, 2, 3]].forEach(([a, b, c, d], i) => {
      const o = Math.min(span(p, a, b), 1 - span(p, c, d));
      beats[i].style.opacity = o; beats[i].style.transform = `translateY(${(1 - span(p, a, b)) * 26}px)`; beats[i].classList.toggle("on", o > .02);
    });
    cans.style.opacity = 1 - span(p, .06, .12); cans.style.visibility = p > .12 ? "hidden" : "";
  }

  let ticking = 0, last = 0;
  function tick(now) {
    ticking = 0;
    const dt = Math.min(60, now - (last || now)); last = now;
    let busy = false;
    if (!still && intro < 1 && wall) { intro = Math.min(1, intro + dt / 2700); busy = true; }
    const d = target - p; p = Math.abs(d) < .0004 ? target : p + d * (1 - Math.exp(-dt / 95));
    if (p !== target || replayAt) busy = true;
    pose(); copy();
    if (busy) run(); else last = 0;
  }
  const run = () => { ticking ||= requestAnimationFrame(tick); };

  /* ---- spraying ---- */
  let color = "#ff5a0a", held = null;
  const swatches = all(".can");
  swatches.forEach(b => b.onclick = () => { color = b.dataset.color; swatches.forEach(x => press(x, x === b)); });
  const clean = $(".clean"), touch = $("[data-touch]"), yours = $(".yours");
  const painted = on => { clean.hidden = !on; yours.hidden = !on || innerWidth < innerHeight * .9; };
  clean.onclick = () => { wall?.clear(); painted(false); };
  touch.onclick = () => { const on = !view.classList.contains("touch"); view.classList.toggle("touch", on); press(touch, on); touch.textContent = on ? "Done painting" : "Paint on it"; };
  function paintable(el) {
    const at = e => { const r = el.getBoundingClientRect(); return wall.toWall(e.clientX - r.left, e.clientY - r.top); };
    el.addEventListener("pointerdown", e => {
      if (!wall || e.button || e.target.closest("a,button") || (e.pointerType !== "mouse" && !view.classList.contains("touch"))) return;
      if (e.pointerType !== "mouse" && el !== view) return;
      e.preventDefault(); const [x, y] = at(e); held = { id: e.pointerId, x, y, sat: 0 };
      el.setPointerCapture(e.pointerId); dot(); painted(true);
    });
    el.addEventListener("pointermove", e => {
      if (!held || e.pointerId !== held.id) return;
      const [x, y] = at(e), r = 30 / wall.state.z, moved = Math.hypot(x - held.x, y - held.y);
      if (moved < r * .12) return;
      wall.spray(held.x, held.y, x, y, color, r); held.x = x; held.y = y; held.sat = Math.max(0, held.sat - moved / r * .5);
    });
    // Hold still and it builds up, then runs.
    function dot() {
      if (!held || !wall) return;
      const r = 30 / wall.state.z;
      wall.spray(held.x, held.y, held.x, held.y, color, r);
      if ((held.sat += .22) > 3.4) { wall.run(held.x, held.y, color, r); held.sat = 1.8; }
      setTimeout(dot, 45);
    }
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(type, () => { held = null; });
  }
  paintable(view); if (!still) paintable(again);

  replay.onclick = () => { replayAt = performance.now(); run(); };

  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || still) return;
    pointer = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1];
    root.style.setProperty("--mx", pointer[0].toFixed(3)); root.style.setProperty("--my", pointer[1].toFixed(3));
    if (wall && !held) run();
  }, { passive: true });

  const start = () => (window.createWall ? window.createWall(canvas) : Promise.resolve(null)).then(made => {
    if (!made) return goFlat();
    wall = made; hosts.open.append(canvas); cans.hidden = false; if (!still) replay.hidden = false;
    wall.resize(); run(); requestAnimationFrame(() => canvas.classList.add("lit"));
    new ResizeObserver(() => { wall.resize(); run(); }).observe(canvas);
    // One wall, two places on the page. The same canvas is carried down to the last section.
    if (!still) new IntersectionObserver(([e]) => {
      const next = e.isIntersecting || e.boundingClientRect.top < 0 ? "close" : "open";
      if (next !== where) { where = next; hosts[where].append(canvas); wall.resize(); run(); }
    }, { rootMargin: "60% 0px" }).observe(again);
    new IntersectionObserver(([e]) => { wall?.show(e.isIntersecting); if (e.isIntersecting) run(); }, { rootMargin: "10% 0px" }).observe(canvas);
  }).catch(goFlat);
  canvas.addEventListener("wall-lost", goFlat);
  start();

  /* ---- gates ---- */
  const street = $(".street"), gates = all(".gate").map(el => ({ el, open: still ? 1 : 0, forced: null, button: $(".pull", el) }));
  const pinned = matchMedia("(min-width:901px) and (min-height:740px)");
  function setGate(g, open) {
    if (g.open === open) return; g.open = open;
    g.el.style.setProperty("--open", open.toFixed(4)); g.el.classList.toggle("lit", open > .5); press(g.button, open > .5);
  }
  gates.forEach(g => {
    if (still) g.el.classList.add("lit"); else press(g.button, false);
    g.button.onclick = () => {
      const from = g.open, to = from > .5 ? 0 : 1, t0 = performance.now(); g.forced = from;
      (function roll(now) { const t = still ? 1 : clamp((now - t0) / 900); g.forced = mix(from, to, t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); setGate(g, g.forced); if (t < 1) requestAnimationFrame(roll); })(t0);
    };
  });

  // Arriving from a link, roll the gates up rather than leaving them shut.
  const rollUp = () => { if (!still) gates.forEach((g, i) => setTimeout(() => { if (g.open < .5) g.button.click(); }, 350 + i * 260)); };
  all('a[href="#studios"]').forEach(a => a.addEventListener("click", rollUp)); if (location.hash === "#studios") rollUp();

  /* ---- Never Nothing, World, and the pieces that only need to arrive ---- */
  const never = $(".never"), deck = $(".deck"), board = $(".deck-3d"), [left, right] = all(".side"), planet = $(".planet");
  // The deck zooms a long way. As fixed-size canvases its layers are only ever moved, never redrawn, which keeps the scroll smooth.
  if (!still) all("img", board).forEach(img => {
    const swap = () => { const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; c.className = img.className; c.style.cssText = img.style.cssText;
      if (img.alt) { c.setAttribute("role", "img"); c.setAttribute("aria-label", img.alt); } else c.ariaHidden = "true";
      c.getContext("2d").drawImage(img, 0, 0); img.replaceWith(c); };
    img.decode().then(swap).catch(() => {});
  });
  let y0 = scrollY;
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    bar.classList.toggle("away", y > y0 && y > 160); if (Math.abs(y - y0) > 4) y0 = y;
    if (still) return;
    if (where === "close" && wall) run();
    const r = section.getBoundingClientRect();
    target = clamp(-r.top / (r.height - vh)); if (r.bottom > -vh) run();
    const s = street.getBoundingClientRect();
    if (s.bottom > -vh && s.top < vh * 1.5) gates.forEach((g, i) => {
      if (g.forced !== null) return;
      let o;
      if (pinned.matches) o = span(-s.top / (s.height - vh), .04 + i * .22, .36 + i * .22);
      else { const b = g.button.getBoundingClientRect(); o = span(vh * .82 - b.top, 0, vh * .42); }
      setGate(g, ease(o));
    });
    const n = never.getBoundingClientRect();
    if (n.bottom > 0 && n.top < vh) {
      const t = clamp(-n.top / (n.height - vh)), out = ease(span(t, .1, .66)), narrow = innerWidth < 761;
      const box = deck.offsetWidth, near = narrow ? innerWidth * 1.34 / box : Math.min(innerWidth * .74 / box, 4.6);
      const size = Math.exp(mix(Math.log(near), Math.log(narrow ? .9 : 1), out));
      // At first the words sit in the middle of the screen; as the board shrinks it settles upright.
      const lift = (1 - out) * -.27 * deck.offsetHeight;
      board.style.transform = `translateY(${lift}px) scale(${size / 3}) rotateY(${mix(-16, 14, span(t, .1, 1)) + (out > .95 ? pointer[0] * 9 : 0)}deg) rotateX(${mix(9, 0, out)}deg) rotateZ(${mix(-5, narrow ? 0 : 3, out)}deg)`;
      const a = narrow ? Math.min(span(t, .34, .46), 1 - span(t, .66, .73)) : span(t, .42, .6), b = narrow ? span(t, .76, .88) : span(t, .64, .84);
      left.style.opacity = a; left.style.translate = `${narrow ? 0 : (1 - a) * -40}px 0`; right.style.opacity = b; right.style.translate = `${narrow ? 0 : (1 - b) * 40}px 0`;
      deck.style.filter = narrow ? `brightness(${mix(1, .32, Math.max(a, b * .75))})` : "";
    }
    const w = planet.getBoundingClientRect();
    if (w.bottom > 0 && w.top < vh) planet.style.setProperty("--zoom", (innerWidth < 761 ? 1 : .98) + .26 * span(vh - w.top, 0, vh + w.height));
  }
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); pinned.addEventListener("change", onScroll);
  document.fonts.ready.then(onScroll); onScroll();

  all(".sheet-up").forEach(s => { if (still) return s.classList.add("up"); });
  if (!still) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; if (innerWidth > 1100) { all(".sheet-up").forEach(s => s.classList.add("up")); o.disconnect(); } }, { threshold: .15 }).observe($(".sheets"));
  if (!still) addEventListener("scroll", function reveal() {
    const left = all(".sheet-up:not(.up)"); if (!left.length) return removeEventListener("scroll", reveal);
    if (innerWidth <= 1100) left.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .82) s.classList.add("up"); });
  }, { passive: true });

  /* ---- résumé ---- */
  const jobs = all(".job"), scenes = all(".scene"), steps = all("[data-step]"), note = $(".note");
  const notes = { layout: "“I started by drawing the marks and making the marketing pieces.”", web: "“Then I started building the sites those pieces sent people to.”", it: "“Now I’m responsible for all three.”" };
  const stacked = matchMedia("(max-width:900px) and (max-aspect-ratio:13/10)");
  let step = "it", shown = "", chosen = 0;
  function stage(job) {
    const name = job === jobs[0] ? step : job.dataset.stage;
    jobs.forEach(j => j.classList.toggle("on", j === job));
    if (name === shown) return; shown = name;
    scenes.forEach(s => s.classList.toggle("on", s.dataset.scene === name));
  }
  steps.forEach(b => b.onclick = () => { step = b.dataset.step; steps.forEach(x => press(x, x === b)); note.textContent = notes[step]; chosen = Date.now(); stage(jobs[0]); });
  jobs.forEach(j => { $("h3 button", j).onclick = () => { chosen = Date.now(); if (shown === j.dataset.stage) { shown = ""; scenes.forEach(s => s.classList.remove("on")); void j.offsetWidth; } stage(j); }; });
  stage(jobs[0]);
  addEventListener("scroll", () => {
    if (Date.now() - chosen < 1200) return;
    const line = innerHeight * (stacked.matches ? .7 : .52);
    let now = jobs[0]; for (const j of jobs) if (j.getBoundingClientRect().top < line) now = j;
    if (now.getBoundingClientRect().top < innerHeight * 2) stage(now);
  }, { passive: true });
  $("[data-print]").onclick = () => print();
  const text = $("[data-text]");
  text.onclick = () => { const on = document.body.classList.toggle("plain"); press(text, on); $("span", text).textContent = on ? "Show the desk" : "Read as text"; };

  /* ---- who I work with ---- */
  const slap = $(".slap"), pic = $("img", slap);
  all("[data-thumb]").forEach(a => {
    const show = () => { if (pic.getAttribute("src") === a.dataset.thumb) return; pic.src = a.dataset.thumb; slap.classList.remove("hit"); void slap.offsetWidth; if (!still) slap.classList.add("hit"); };
    a.addEventListener("pointerenter", show); a.addEventListener("focus", show);
  });
})();
