/* web-design-c.html: one browser window, five real sites.
   Every picture in the window is a capture made by capture.mjs at that exact width, so narrowing it shows the site's own layout. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3, lag = (dt, ms) => 1 - Math.exp(-dt / ms);

/* ---------- site header, as on Studio ---------- */
const bar = $(".bar"), menu = $("#menu"), hamb = $(".hamb"); let was = 0, rest = 0, quiet = false;
/* inside the pinned section the header steps aside again, so it never sits on the browser tabs */
const aside = () => { if (document.body.classList.contains("pinned") && !menu.classList.contains("show") && !$(".dropdown").open && !bar.matches(":hover, :focus-within")) bar.classList.add("away"); };
hamb.onclick = () => hamb.setAttribute("aria-expanded", menu.classList.toggle("show"));
document.addEventListener("click", e => { const d = $(".dropdown"); if (!d.contains(e.target)) d.open = false; });
document.addEventListener("keydown", e => { if (e.key === "Escape") { $(".dropdown").open = false; menu.classList.remove("show"); hamb.setAttribute("aria-expanded", "false"); } });
addEventListener("scroll", () => { const n = scrollY; bar.classList.toggle("away", n > 110 && (n > was || quiet) && !menu.classList.contains("show")); was = n; clearTimeout(rest); rest = setTimeout(() => { quiet = false; aside(); }, 1400); document.body.classList.toggle("scrolled", n > 60); }, { passive: true });

const show = $(".show"), canvas = $(".win canvas"), ctx = canvas.getContext("2d");
/* with reduced motion the page stays as written: every site at desktop and phone size, one after the other */
if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

const BASE = "assets/web/", WIDTHS = [1380, 1320, 1260, 1200, 1140, 1080, 1030, 980, 930, 880, 830, 790, 750, 700, 650, 600, 550, 500, 460, 425];
/* deep: how far down each homepage the scroll goes at desktop and phone width, in that page's own pixels */
const SITES = [
  { id: "riley", url: "decoratedbyriley.com", bg: "#f7f3ea", deep: [0, 520] },
  { id: "estate", url: "estatesalesbakersfield.com", bg: "#f7f6f2", deep: [1200, 1600] },
  { id: "trends", url: "trendsautocollision.com", bg: "#0a0a0a", deep: [1900, 1750] },
  { id: "barber", url: "barberrefinery.com", bg: "#060708", deep: [1850, 1900] },
  { id: "strands", url: "strandscompany.com", bg: "#f4f4f4", deep: [1900, 1700] }
].map(s => ({ ...s, shots: new Map() }));
const small = matchMedia("(max-width: 820px)");

/* ---------- pictures ---------- */
function load(s, w) {
  if (s.shots.has(w)) return s.shots.get(w).wait;
  const img = new Image(), shot = { w, img, ok: false }; img.src = `${BASE}${w === 1440 || w === 390 ? "full-" : "w/"}${s.id}-${w}.webp`;
  shot.wait = img.decode().then(() => { shot.ok = true; dirty = true; tick(); }, () => {}); s.shots.set(w, shot); return shot.wait;
}
const ends = s => Promise.all([load(s, 1440), load(s, 390)]), between = s => Promise.all(WIDTHS.map(w => load(s, w)));
function pick(s, w, whole) {
  let best = null, d = 1e9;
  for (const q of s.shots.values()) { if (!q.ok || (whole && q.w !== 1440 && q.w !== 390)) continue; const e = Math.abs(Math.log(q.w / w)); if (e < d) { d = e; best = q; } }
  return best;
}
/* draw a site into w by h css px, as it looks on a screen W px wide, scrolled down by top */
function paint(c, s, W, top, w, h) {
  c.fillStyle = s.bg; c.fillRect(0, 0, w, h); const q = pick(s, W, top > 4); if (!q) return;
  const iw = q.img.naturalWidth, ih = q.img.naturalHeight, z = iw / w, y = clamp(top * iw / q.w, 0, Math.max(0, ih - h * z)), sh = Math.min(h * z, ih - y);
  c.drawImage(q.img, 0, y, iw, sh, 0, 0, w, sh / z);
}
/* the next site slides over on a slant, like the seams on the capabilities page */
function wipe(c, t, w, h, a, b) {
  if (t <= 0) return a(); if (t >= 1) return b(); a(); const lean = h * .3, x = mix(w + lean, -lean, io(t));
  c.save(); c.beginPath(); c.moveTo(x + lean, 0); c.lineTo(w + lean * 2, 0); c.lineTo(w + lean * 2, h); c.lineTo(x - lean, h); c.closePath(); c.clip(); b(); c.restore();
  c.strokeStyle = "#ff7a3c"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + lean, 0); c.lineTo(x - lean, h); c.stroke();
}

/* ---------- the timeline, in screens of scroll ---------- */
const OPEN = 1, SHRINK = [1.35, 2.75], PHONE = 3.35, SWAP = .5, HOLD = 1.25, TURN = .42;
const from = k => k ? PHONE + SWAP + (k - 1) * (HOLD + TURN) : OPEN, LAST = from(4) + HOLD, LABS = 1, LEN = LAST + LABS + .55;
show.classList.add("live"); show.style.height = `${(LEN + 1) * 100}svh`;

const pin = $(".pin"), opening = $(".opening"), finale = $(".finale"), copy = $(".copy"), side = $(".side"), os = $(".os"), glowBox = $(".glows"), glows = $$(".glows i");
const win = $(".win"), glass = $(".glass"), tabRow = $(".tabs"), tabs = $$(".tabs a"), urlRow = $(".url"), urlText = $(".url span"), px = $(".url b"), grip = $(".grip"), hint = $(".win .hint"), whole = $(".whole");
const phone = $(".phone"), pcan = $(".phone canvas"), pctx = pcan.getContext("2d"), ghosts = $$(".deck figure"), panes = $$(".pane"), arts = $$(".site"), range = $("#width"), readout = $(".dial output"), says = $$("#riley [data-at]");
let vw = 0, vh = 0, dpr = 1, G = {}, y = 0, raf = 0, last = 0, dirty = true, active = -1, phase = "", own = null, W = 1440, f = 0, pull = null, used = false, docked = false, held = null, mx = 0, my = 0, tx = 0, ty = 0, sig = "";

function size() {
  vw = pin.clientWidth; vh = pin.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); const m = small.matches, pad = parseFloat(getComputedStyle(opening).paddingLeft) || 20;
  if (m) { const C = 70, w = vw - 32, h1 = Math.max(w / 1.6, vh - side.offsetHeight - 44 - C); G = { m, C, pad, w0: w, w1: vw > 560 ? Math.min(w, h1 * .68) : w, h0: w / 1.6, h1, cx: vw / 2, top: 14, Ph: vh * .34, low: opening.offsetTop + $(".actions", opening).offsetTop + $(".actions", opening).offsetHeight, fin: copy.offsetTop }; G.half = (G.h0 + C) * .4; G.hy = Math.max(vh - G.h0 * .4, G.low + 62 + G.half); G.step = clamp((G.hy - G.half - G.low - 14) / 4, 8, 27); }
  else {
    const C = 80, left = pad + side.offsetWidth + vw * .045, area = vw - pad - left, w0 = Math.min(area * .945, (vh - C - 84) * 1.6), h0 = w0 / 1.6, h1 = Math.min(vh - 110, 760);
    G = { m, C, pad, w0, h0, h1, cx: left + area / 2, cx1: left + w0 / 2 + Math.max(0, area * .945 - w0) / 2, cy: vh / 2, ph: Math.min(vh * .5, h0 * .86), Ph: h1 };
  }
  G.pw = G.Ph * 390 / 844; pcan.width = G.pw * dpr; pcan.height = G.Ph * dpr; pcan.style.width = phone.style.width = G.pw + "px"; pcan.style.height = phone.style.height = G.Ph + "px"; phone.style.setProperty("--pw", G.pw + "px");
  const bw = Math.max(G.w0, 420) * (m ? 1 : 1.04), bh = Math.max(G.h0, G.h1); canvas.width = bw * dpr; canvas.height = bh * dpr; canvas.style.width = bw + "px"; canvas.style.height = bh + "px";
  ghosts.forEach(g => { g.style.width = G.w0 + "px"; }); dirty = true; held = null;
}
/* the window for a given screen width; small screens are drawn a little closer up */
function frameFor(W) { const t = (1440 - W) / 1050; return G.m ? { w: mix(G.w0, G.w1, t), h: mix(G.h0, G.h1, t) } : { w: W * mix(G.w0 / 1440, G.h1 / 844, t), h: mix(G.h0, G.h1, t) }; }
function widthFor(w) { let a = 390, b = 1440; for (let i = 0; i < 18; i++) { const c = (a + b) / 2; frameFor(c).w < w ? a = c : b = c; } return (a + b) / 2; }

function setPhase(p) { if (p === phase) return; phase = pin.dataset.phase = p; opening.inert = p !== "open"; side.inert = p !== "sites"; finale.inert = p !== "labs"; tabRow.inert = p !== "sites"; whole.tabIndex = p === "labs" ? 0 : -1; }
function activate(k) {
  if (k === active) return; active = k; own = null; urlText.textContent = SITES[k].url;
  arts.forEach((a, i) => { a.classList.toggle("on", i === k); a.inert = i !== k; }); glows.forEach((g, i) => g.classList.toggle("on", i === k));
  tabs.forEach((t, i) => i === k ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current"));
  if (k) ends(SITES[k]).then(() => between(SITES[k])); if (SITES[k + 1]) ends(SITES[k + 1]);
}

function frame(now) {
  raf = 0; const dt = Math.min(50, now - last || 16), box = show.getBoundingClientRect(); last = now; if (box.bottom < 0 || box.top > innerHeight) { document.body.classList.remove("pinned"); return; }
  const goal = clamp(-box.top / vh, 0, LEN); y = Math.abs(goal - y) > 3 ? goal : mix(y, goal, lag(dt, 75)); if (Math.abs(goal - y) < .0005) y = goal;
  const seg = (a, b) => clamp((y - a) / (b - a)), open = seg(0, OPEN), go = io(clamp(open * 1.12)), labs = seg(LAST, LAST + LABS), L = io(labs), m = G.m;

  /* which site, and how far into the change to the next one */
  let k = 0, turn = 0;
  if (y >= PHONE && y < PHONE + SWAP) turn = seg(PHONE, PHONE + SWAP);
  else if (y >= PHONE) { k = clamp(Math.floor((y - PHONE - SWAP) / (HOLD + TURN)) + 1, 1, 4); if (k < 4) turn = clamp((y - from(k) - HOLD) / TURN); }
  const next = Math.min(4, k + 1), deep = i => i ? ease(clamp((y - from(i) - .06) / (HOLD - .1))) : ease(seg(SHRINK[1], PHONE));
  setPhase(labs > .12 ? "labs" : open > .7 ? "sites" : "open"); document.body.classList.toggle("pinned", open > .7 && box.bottom > vh * .9); activate(turn > .5 ? next : k);

  /* screen width: the scroll narrows Riley's site, the handle or the slider narrows any of them */
  const dock = !m && y >= PHONE, plan = dock ? 1440 : mix(1440, 390, io(seg(...SHRINK)));
  if (dock !== docked) { docked = dock; W = plan; f = 1; }
  if (own && !pull && Math.abs(y - own.y) > .22) own = null;
  const aim = own ? own.W : plan; W = mix(W, aim, pull ? .6 : lag(dt, 55)); if (Math.abs(aim - W) < .6) W = aim;
  f = mix(f, W > 1432 || W < 396 ? 1 : 0, lag(dt, 50)); if (f < .01) f = 0; if (f > .995) f = 1;
  const topOf = i => deep(i) * SITES[i].deep[W > 900 ? 0 : 1] * f;

  /* where the window sits: tilted in the opening, square on while browsing, small on the Labs desktop */
  const r = frameFor(W), b = m ? 0 : clamp((470 - W) / 74), C = G.C * (1 - b), H = r.h + C, set = dock ? k === 0 ? io(clamp(turn * 1.15)) : 1 : 0, cx = mix(G.cx, G.cx1 || G.cx, dock ? 1 : 0), cy = m ? G.top + H / 2 : G.cy, s = now / 1000, idle = 1 - go;
  tx = mix(tx, mx, lag(dt, 180)); ty = mix(ty, my, lag(dt, 180));
  const hero = m ? { x: vw * .55, y: G.hy, s: .8, rx: 16, ry: -19, rz: 4 } : { x: vw * .775, y: vh * .605, s: .92, rx: 9, ry: -25, rz: 3 }, lab = m ? { x: vw * .53, y: Math.max(vh * .25, H * .37 + 12), s: .74 } : { x: vw * .775, y: vh * .3, s: Math.min(vw * .365 / G.w0, vh * .5 / (G.h0 + G.C)) };
  const at = (a, c, d) => mix(mix(a, c, go), d, L), X = at(hero.x, cx, lab.x), Y = at(hero.y, cy, lab.y), Z = at(hero.s, 1, lab.s);
  const tilt = (n, q) => `perspective(1700px) rotateY(${((hero.ry + tx * 5 + Math.sin(s * .5 - n * .25) * 1.1) * q).toFixed(3)}deg) rotateX(${((hero.rx - ty * 3 + Math.sin(s * .7) * .6) * q).toFixed(3)}deg) rotateZ(${(hero.rz * q).toFixed(3)}deg)`;
  const rise = dock && k === 0 ? ease(clamp(turn * 1.6 - .25)) : 1;
  win.style.cssText = `width:${r.w.toFixed(1)}px;height:${H.toFixed(1)}px;opacity:${rise.toFixed(3)};border-radius:${mix(13, 34, b).toFixed(1)}px;box-shadow:0 0 0 ${mix(1, 6, b).toFixed(1)}px ${b > .4 ? "#1b1d1c" : "#ffffff24"},0 44px 110px #000c;transform:translate(${(X - r.w / 2).toFixed(2)}px,${(Y - H / 2 + (1 - rise) * 60).toFixed(2)}px) ${tilt(0, idle)} scale(${(Z * mix(.94, 1, rise)).toFixed(4)})`;
  glass.style.top = C.toFixed(1) + "px"; for (const e of [tabRow, urlRow]) { e.style.opacity = 1 - b; e.style.visibility = b > .98 ? "hidden" : ""; e.style.transform = b ? `translateY(${-G.C * b}px)` : ""; }

  /* the other four windows fold into the tab bar */
  ghosts.forEach((g, i) => {
    const n = i + 1, p = io(clamp(open * 1.5 - .05 - (3 - i) * .12)), tw = r.w / 5, a = { x: hero.x + (m ? 20 : vw * .026) * n, y: hero.y - (m ? G.step : vh * .068) * n, s: hero.s * (1 - n * .045) }, t = { x: cx - r.w / 2 + tw * (n + .5), y: cy - H / 2 + 22, s: tw / G.w0 * .9 };
    g.style.visibility = p >= 1 ? "hidden" : "visible"; g.style.opacity = p > .78 ? 1 - (p - .78) / .22 : 1; g.style.zIndex = 5 - n;
    g.style.transform = `translate(${(mix(a.x, t.x, p) - G.w0 / 2).toFixed(1)}px,${(mix(a.y, t.y, p) - (G.h0 + 26) / 2).toFixed(1)}px) ${tilt(n, 1 - p)} scale(${mix(a.s, t.s, p).toFixed(4)})`;
    tabs[n].style.opacity = clamp(p * 5 - 4);
  });
  opening.style.opacity = 1 - clamp(open * 2.4); opening.style.transform = `translateY(${-open * 90}px)`; opening.style.visibility = open > .45 ? "hidden" : "";

  /* the phone that Riley's site turned into stays on, beside every desktop after it */
  const intro = open < .7, keep = dock ? (1 - clamp((1380 - W) / 160)) * (1 - clamp(labs * 3)) : intro ? 1 : 0;
  phone.style.visibility = keep > .01 ? "visible" : "hidden"; phone.style.opacity = keep;
  if (intro) { const x = vw * (m ? .36 : vh < 560 ? .575 : .517), low = vh * (m ? 1.1 : .965) + ease(clamp(open * 1.7)) * vh * .75; phone.style.transform = `translate(${(x - G.pw).toFixed(1)}px,${(low - G.Ph).toFixed(1)}px) ${tilt(-1.5, idle * .55)} scale(${(m ? 1 : Math.min(vh * .45, vw * .29) / G.Ph).toFixed(4)})`; }
  else if (keep) { const right = mix(G.cx + G.pw / 2, Math.min(vw - 22, cx + G.w0 / 2 + G.pad * 1.6), set), low = mix(cy + G.h1 / 2, Math.min(vh - 20, cy + (G.h0 + G.C) / 2 + vh * .05), set); phone.style.transform = `translate(${(right - G.pw).toFixed(1)}px,${(low - G.h1).toFixed(1)}px) scale(${mix(1, G.ph / G.h1, set).toFixed(4)})`; }
  /* the handle stays clear of the phone */
  if (dock !== held) { held = dock; grip.style.setProperty("--hold", dock ? Math.max(38, (Math.min(vh - 20, cy + (G.h0 + G.C) / 2 + vh * .05) - G.ph - cy + (G.h0 + G.C) / 2 - G.C) / 2) + "px" : "30%"); }

  /* redraw only when something changed */
  const state = [k, turn.toFixed(4), W.toFixed(1), f.toFixed(3), deep(k).toFixed(4), deep(next).toFixed(4), keep > .01].join();
  if (state !== sig || dirty) {
    sig = state; dirty = false; const swap = dock && k === 0; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wipe(ctx, swap ? 1 : turn, r.w, r.h, () => paint(ctx, SITES[k], W, topOf(k), r.w, r.h), () => paint(ctx, SITES[next], W, topOf(next), r.w, r.h));
    if (keep > .01) { const one = i => () => paint(pctx, SITES[i], 390, deep(i) * SITES[i].deep[1], G.pw, G.Ph); pctx.setTransform(dpr, 0, 0, dpr, 0, 0); wipe(pctx, swap ? clamp(turn * 1.8 - .7) : turn, G.pw, G.Ph, one(k), one(next)); }
    const n = Math.round(W); px.textContent = readout.textContent = n + " px"; range.value = n; range.style.setProperty("--at", (n - 390) / 10.5 + "%"); says[0].classList.toggle("on", W > 700); says[1].classList.toggle("on", W <= 700);
  }
  tabs.forEach((t, i) => t.style.setProperty("--go", i === active ? (i ? deep(i) : seg(OPEN, PHONE)).toFixed(3) : 0));
  win.classList.toggle("can-pull", !m && phase === "sites" && open >= 1 && b < .6 && !turn); hint.classList.toggle("up", !used && y < SHRINK[0] + .5);

  /* pull back: it was all running on the Labs desktop */
  os.style.visibility = labs > 0 ? "visible" : "hidden"; os.style.opacity = clamp(labs * 2.2); os.style.transform = `scale(${mix(1.5, 1, L).toFixed(4)})`; glowBox.style.opacity = 1 - clamp(labs * 2); copy.classList.toggle("on", labs > .72);
  panes.forEach((p, i) => { const t = out(clamp((labs - .5 - i * .14) / .34)), w = m ? vw * .43 : vw * (i ? .195 : .16), [px0, py0] = (m ? [[.05, Math.min(.335, (G.fin - w * .95 - 44) / vh)], [.52, Math.min(.365, (G.fin - w * .95 - 22) / vh)]] : [[.593, .575], [.765, .575]])[i]; p.style.width = w + "px"; p.style.opacity = t; p.style.visibility = t ? "visible" : "hidden"; p.style.transform = `translate(${vw * px0}px,${vh * py0 + (1 - t) * 50}px) scale(${mix(.86, 1, t).toFixed(4)})`; });
  if (y !== goal || W !== aim || (f > 0 && f < 1) || idle > .001 || pull || dirty) tick();
}
function tick() { if (!raf) raf = requestAnimationFrame(frame); }

/* ---------- hands ---------- */
grip.addEventListener("pointerdown", e => { pull = e.clientX - (G.cx + frameFor(W).w / 2); own = { W, y }; used = true; aside(); grip.setPointerCapture(e.pointerId); pin.classList.add("pulling"); e.preventDefault(); tick(); });
grip.addEventListener("pointermove", e => { if (pull !== null) { own = { W: widthFor((e.clientX - pull - G.cx) * 2), y }; tick(); } });
for (const n of ["pointerup", "pointercancel"]) grip.addEventListener(n, () => { pull = null; pin.classList.remove("pulling"); tick(); });
win.addEventListener("click", () => { if (phase === "open") jump(0); });
range.addEventListener("input", () => { own = { W: +range.value, y }; used = true; aside(); tick(); });
addEventListener("pointermove", e => { if (e.pointerType === "mouse" && phase === "open") { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });

const ids = SITES.map(s => s.id), jump = (k, smooth = true) => { quiet = true; scrollTo({ top: show.offsetTop + (k ? from(k) + .02 : OPEN + .08) * vh, behavior: smooth ? "smooth" : "instant" }); };
document.addEventListener("click", e => { const a = e.target.closest("a[href^='#']"); if (!a || e.metaKey || e.ctrlKey) return; const k = ids.indexOf(a.hash.slice(1)); if (k < 0) return; e.preventDefault(); history.replaceState(null, "", a.hash); jump(k); });

addEventListener("scroll", tick, { passive: true }); addEventListener("resize", () => { size(); tick(); }); document.addEventListener("visibilitychange", () => { last = 0; tick(); });
setPhase("open"); activate(0); size(); document.fonts.ready.then(() => { size(); tick(); });
ends(SITES[0]).then(() => between(SITES[0])).then(() => SITES.slice(1).reduce((p, s) => p.then(() => ends(s)), Promise.resolve()));
const k0 = ids.indexOf(location.hash.slice(1)); if (k0 >= 0) requestAnimationFrame(() => jump(k0, false));
tick();
})();
