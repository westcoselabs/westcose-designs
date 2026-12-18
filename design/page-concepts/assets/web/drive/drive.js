/* web-design-d.html: scroll position in, camera and captions out. The scene itself is road.js. */
(() => {
"use strict";
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], root = document.documentElement;

/* header */
const bar = $(".bar"), menu = $("#menu"), hamb = $(".hamb"); let was = 0;
addEventListener("scroll", () => { const y = scrollY; if (Math.abs(y - was) > 2) { bar.classList.toggle("away", y > was && y > 400); was = y; } root.classList.toggle("scrolled", y > 120); }, { passive: true });
hamb.onclick = () => hamb.setAttribute("aria-expanded", menu.classList.toggle("show"));
document.addEventListener("keydown", e => { if (e.key === "Escape") { $(".dropdown").open = false; menu.classList.remove("show"); hamb.setAttribute("aria-expanded", "false"); } });

/* guide signs light up where the headlights (the pointer, or the scroll on a phone) hit them */
const guides = all(".guide"), still = matchMedia("(prefers-reduced-motion: reduce)"), fine = matchMedia("(hover: hover) and (pointer: fine)");
if (fine.matches) $(".guides").addEventListener("pointermove", e => guides.forEach(g => { const b = g.getBoundingClientRect(); g.style.setProperty("--mx", e.clientX - b.left + "px"); g.style.setProperty("--my", e.clientY - b.top + "px"); }));
const sweep = () => guides.forEach(g => { const b = g.getBoundingClientRect(); if (b.bottom < -200 || b.top > innerHeight + 200) return; g.style.setProperty("--my", innerHeight * .5 - b.top + "px"); });
addEventListener("scroll", sweep, { passive: true }); sweep();

/* a few letters never sit straight on a reader board */
all(".letters b i").forEach((l, n) => { const k = Math.sin(n * 12.9898) * 43758.5, f = k - Math.floor(k); if (f > .7) { l.style.setProperty("--r", ((f - .85) * 16).toFixed(1) + "deg"); l.style.setProperty("--y", ((f - .8) * .12).toFixed(3) + "em"); } });

/* keys swing with the scroll, and when you touch them */
const fobs = all(".fob").map((el, i) => { const o = { el, a: 0, v: 0, k: 1 + i * .13 }; el.parentElement.addEventListener("pointerenter", () => { o.v += (i % 2 ? -1 : 1) * 95; swing(); }); return o; });
let swinging = 0, sy = scrollY, st = 0, keysIn = false;
function swing() { if (!swinging && !still.matches) { st = performance.now(); swinging = requestAnimationFrame(tick); } }
function tick(t) {
  const dt = Math.min(.033, (t - st) / 1000); st = t; let live = false;
  fobs.forEach(o => { o.v += (-46 * o.k * o.a - 1.5 * o.v) * dt; o.a = Math.max(-26, Math.min(26, o.a + o.v * dt)); if (Math.abs(o.a) + Math.abs(o.v) * .1 > .04) live = true; o.el.style.setProperty("--swing", o.a.toFixed(2) + "deg"); });
  swinging = live ? requestAnimationFrame(tick) : 0;
}
new IntersectionObserver(([e]) => { keysIn = e.isIntersecting; }).observe($(".keys"));
addEventListener("scroll", () => { const d = scrollY - sy; sy = scrollY; if (keysIn) { fobs.forEach((o, i) => { o.v += Math.max(-30, Math.min(30, d * .45)) * (i % 2 ? -1 : 1); }); swing(); } }, { passive: true });

/* ================= the drive ================= */
const section = $(".drive"), canvas = $(".drive canvas"), opening = $(".opening"), shade = $(".shade"), labs = $("#labs"), route = $(".route"), links = all(".route a");
const SITES = [
  { id: "riley", tint: 0xd9a767, ink: "#ffb45e", plate: "SIMPLY DECORATED", travel: 1.55 },
  { id: "estate", tint: 0xd8902a, ink: "#ffa02e", plate: "ESTATE SALES", star: true, travel: 1.7 },
  { id: "trends", tint: 0xe0262c, ink: "#ff4538", plate: "TRENDS COLLISION", travel: 1.5 },
  { id: "barber", tint: 0xdcab45, ink: "#ffc24b", plate: "BARBER REFINERY", pole: true, travel: 1.6 },
  { id: "strands", tint: 0xe58ba6, ink: "#ff9db7", plate: "STRANDS CO.", star: true, travel: 1.9 },
];
const articles = SITES.map(s => document.getElementById(s.id));
if (still.matches || !window.CoastRoad || !window.Drive3D || !document.createElement("canvas").getContext("webgl2")) return;
const { clamp, smooth, ease, mix } = window.CoastRoad.math;
const upright = matchMedia("(max-width: 820px), (max-aspect-ratio: 1/1)"), tall = upright.matches; upright.addEventListener("change", () => location.reload());
const disk = location.protocol === "file:", base = "assets/web/";
if (!tall) articles.forEach((a, i) => a.classList.toggle("right", i % 2 === 1));

/* the script of the trip, in hundredths of a screen */
const TRAVEL = tall ? 58 : 66, HOLD = tall ? 50 : 60, START = 10, LEAVE = tall ? 74 : 86, REST = tall ? 62 : 74;
const holds = SITES.map((_, i) => START + TRAVEL + i * (TRAVEL + HOLD)), exitAt = holds.at(-1) + HOLD + LEAVE, TOTAL = exitAt + REST;
section.classList.add("live"); section.style.height = `calc(${TOTAL}lvh + 100lvh)`;

let road, vh = 1, cur = 0, target = 0, run = false, seen = false, last = 0, mx = 0, my = 0, tx = 0, ty = 0, active = -9, stopU, endU, words;
const pack = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = base + "drive/" + src; s.onload = ok; s.onerror = no; document.head.append(s); });
const picture = name => new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = no; i.src = disk ? window.DRIVE_PACK[name] : base + name; });
const measure = () => { vh = section.offsetHeight / (TOTAL + 100); const c = canvas.getBoundingClientRect(); road.resize(Math.round(c.width), Math.round(c.height), tall ? words = room() : 0); stopU = road.stopU(); endU = road.exitU(); };
/* on a phone the words sit at the bottom: tell the scene how much sky is left above them */
const room = () => { const top = (el, gap) => { let y = -gap; for (let n = el.querySelector(el === opening ? "h1" : ".where"); n && n !== section.firstElementChild; n = n.offsetParent) y += n.offsetTop; return y; }, under = bar.offsetHeight + bar.offsetTop + 6; return { hero: [under, top(opening, 14)], stops: articles.map(a => [14, top(a, 16)]), labs: [12, top(labs, 14)] }; };
const spot = () => clamp((scrollY - section.offsetTop) / vh, 0, TOTAL + 60);

/** everything the scene needs to know for a place on the page */
function script(p) {
  const s = { u: 0, stop: [0, 0, 0, 0, 0], read: [0, 0, 0, 0, 0], exit: 0, hero: 0, night: 0, rush: 0, moon: 0, open: 0, mx, my };
  s.night = smooth(START + TRAVEL * .4, holds[3], p);
  SITES.forEach((_, i) => { s.read[i] = smooth(holds[i] + HOLD * .10, holds[i] + HOLD, p); });
  if (p <= START) { s.u = p / START * .35; s.hero = 1; return s; }
  for (let i = 0; i <= SITES.length; i++) {
    const more = i < SITES.length, from = i ? holds[i - 1] + HOLD : START, to = more ? holds[i] : exitAt; if (more && p > to + HOLD) continue;
    const t = clamp((p - from) / (to - from)), a = i ? stopU[i - 1] : .35, b = more ? stopU[i] : endU;
    s.u = mix(a, b, ease(t)); s.rush = Math.pow(Math.sin(Math.PI * t), 2);
    if (i) s.stop[i - 1] = 1 - smooth(0, .46, t); else s.hero = 1 - smooth(0, .5, t);
    if (more) s.stop[i] = smooth(.52, 1, t); else { s.exit = smooth(.5, 1, t); s.open = smooth(.62, 1, t); s.moon = clamp((p - from - (to - from) * .42) / ((to - from) * .58 + REST * .45)); }
    break;
  }
  return s;
}

function captions(p) {
  const h = clamp(p / 26); opening.style.opacity = 1 - smooth(.15, 1, h); opening.style.transform = tall ? `translateY(${h * -30}px)` : `translateX(${h * -70}px)`; opening.style.visibility = h >= 1 ? "hidden" : "visible";
  let now = p < 24 ? -1 : -3; holds.forEach((a, i) => { if (p > a - TRAVEL * .2 && p < a + HOLD + 5) now = i; }); if (p > exitAt - LEAVE * .24) now = 5;
  const next = Math.max(0, holds.findIndex(a => a > p) + 1 || 6) - 1, key = now === -3 ? 10 + next : now;
  if (key !== active) {
    active = key; const side = now >= 0 && now < 5 && !tall && now % 2; shade.style.setProperty("--right", side ? 1 : 0); if (tall && road && now !== -3) shade.style.setProperty("--words", shade.offsetHeight - (now < 0 ? words.hero : now === 5 ? words.labs : words.stops[now])[1] + "px"); shade.style.setProperty("--left", side ? 0 : now === -3 ? .3 : 1);
    articles.forEach((a, i) => a.classList.toggle("on", i === now)); labs.classList.toggle("on", now === 5);
    links.forEach((l, i) => i === (now === -3 ? next : now) + 1 ? l.setAttribute("aria-current", "step") : l.removeAttribute("aria-current"));
  }
  const marks = [0, ...holds.map(x => x + HOLD * .4), exitAt]; let at = 0; for (let i = 1; i < marks.length; i++) at += clamp((p - marks[i - 1]) / (marks[i] - marks[i - 1])); route.style.setProperty("--at", (at / (marks.length - 1)).toFixed(4));
}

function frame(t) {
  if (!run) return; requestAnimationFrame(frame); const dt = last ? (t - last) / 1000 : .016; last = t; const k = 1 - Math.exp(-Math.min(dt, .1) * 7.5);
  target = spot(); cur += (target - cur) * k; if (Math.abs(target - cur) < .01) cur = target; mx += (tx - mx) * k * .5; my += (ty - my) * k * .5;
  captions(cur); road.draw(script(cur), t / 1000, dt);
}
const wake = () => { const go = seen && !document.hidden && road; if (go && !run) { run = true; last = 0; requestAnimationFrame(frame); } else if (!go) run = false; };

/* links along the route land where each sign has stopped moving */
const landing = { top: 0, labs: exitAt + REST * .5 }; SITES.forEach((s, i) => { landing[s.id] = holds[i] + HOLD * .16; });
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const id = a.hash.slice(1); if (!(id in landing)) return; e.preventDefault(); scrollTo({ top: id === "top" ? 0 : section.offsetTop + landing[id] * vh, behavior: "smooth" }); });

async function start() {
  await Promise.all([document.fonts.load("700 150px Display"), disk ? pack("pack-art.js") : 0]);
  road = window.CoastRoad(canvas, { tall, sites: SITES }); if (!road) throw new Error("no WebGL"); measure();
  const suffix = tall ? "-phone" : "", art = ["palm-a", "palm-b", "palm-c", "sunset", "wagon", "shield", "gull-0", "gull-1", "gull-2", "bush-a", "bush-b", "exit"], first = ["riley", "barber", "estate"];
  await Promise.all([...art.map(n => picture(`drive/${n}.webp`).then(i => road.setCut(n, i))), ...first.map((n, k) => picture(`top-${n}.webp`).then(i => road.setHero(k, i)))]);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { rootMargin: "80px" }).observe(section); document.addEventListener("visibilitychange", wake);
  cur = target = spot(); captions(cur); road.draw(script(cur), performance.now() / 1000, 0); section.classList.add("ready"); seen = true; wake();
  if (fine.matches) addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let w = innerWidth, hh = innerHeight; addEventListener("resize", () => { if (innerWidth === w && (tall || innerHeight === hh)) return; w = innerWidth; hh = innerHeight; measure(); });
  const hash = location.hash.slice(1); if (hash && hash !== "top" && hash in landing) scrollTo({ top: section.offsetTop + landing[hash] * vh, behavior: "instant" });
  /* first screens, then whole pages, then the planet; one at a time so nothing stutters */
  const rest = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 5; i++) { const n = SITES[i].id; if (!tall) road.setSite(i, "phone", await picture(`top-${n}-phone.webp`)); road.setSite(i, "page", await picture(`top-${n}${suffix}.webp`)); }
  if (disk) await Promise.all([tall ? 0 : pack("pack-desktop.js"), pack("pack-phone.js")]);
  for (let i = 0; i < 5; i++) { const n = SITES[i].id; await rest(120); if (tall) { road.setSite(i, "page", await picture(`full-${n}-390.webp`)); continue; } road.setSite(i, "page", await picture(`full-${n}-1440.webp`)); await rest(90); road.setSite(i, "phone", await picture(`full-${n}-390.webp`)); }
  let buffer; if (disk) { await pack("pack-labs.js"); buffer = Uint8Array.from(atob(window.DRIVE_LABS), c => c.charCodeAt(0)).buffer; } else buffer = await (await fetch("../../public/experience/orbit/models/wc_building_westcose_labs_01_server_satellite_refined.web-compact.glb")).arrayBuffer();
  await road.setLabs(buffer); window.__drive = { repaint: () => road.draw(script(cur), 0, 0), road, holds, exitAt, TOTAL, HOLD, jump: p => { scrollTo({ top: section.offsetTop + p * vh, behavior: "instant" }); cur = p; } }; root.dataset.drive = "loaded";
}
start().catch(e => { console.warn("Showing the still version", e); section.classList.remove("live", "ready"); section.style.height = ""; });
})();
