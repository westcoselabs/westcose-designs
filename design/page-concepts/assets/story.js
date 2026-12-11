/* Work brand story viewer, shared by both Work proposals (docs/direction/work.md).
   Desktop: a wide centred dialog that scrolls on its own. Phone (≤760px): a drawer at ~70% height —
   drag the handle or use Expand / Collapse; reading position is kept. Back closes, Forward reopens,
   ?story=slug#chapter on first load renders the standalone story. Dense sheets get "Inspect detail".
   Needs site.js + brands.js. Theme it per page with the --sv-* custom properties. */
(() => {
"use strict";
const { $, $$, PM, reduce, inquiry, clamp } = WC;
const B = window.WC_BRANDS, D = window.WC_DISC, A = window.WC_AUD;
const bySlug = Object.fromEntries(B.map(b => [b.s, b]));
const img = (f, v = "") => `${PM}${f}${v}.webp`;
const INQ = { "web-design": "web-interface" };
const phone = matchMedia("(max-width: 760px)");

document.head.insertAdjacentHTML("beforeend", `<style>
html{scrollbar-gutter:stable}
:where(.sv){--sv-bg:#121311;--sv-fg:#ece8dc;--sv-mute:#9a968b;--sv-line:rgba(236,232,220,.12);--sv-acc:var(--accent);--sv-card:#1b1c1a;--sv-chip:rgba(236,232,220,.08)}
.sv{position:fixed;inset:0;z-index:120;visibility:hidden;pointer-events:none}
.sv.on{visibility:visible;pointer-events:auto}
.sv-back{position:absolute;inset:0;background:rgba(8,8,7,.66);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity .35s}
.sv.on .sv-back{opacity:1}
.sv-box{position:absolute;inset:0;margin:auto;width:min(1200px,calc(100vw - 48px));height:min(92svh,1040px);display:flex;flex-direction:column;border-radius:28px;overflow:hidden;
  background:var(--sv-bg);color:var(--sv-fg);box-shadow:0 50px 140px rgba(0,0,0,.55),0 0 0 1px var(--sv-line)}
.sv-bar{flex:none;display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--sv-line);background:var(--sv-bg);position:relative;z-index:2}
.sv-ret{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px 0 12px;border-radius:999px;background:var(--sv-fg);color:var(--sv-bg);font-family:var(--mono);font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;flex:none}
.sv-ret svg{width:15px;height:15px;transform:scaleX(-1)}
.sv-ch{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;flex:1;min-width:0;mask-image:linear-gradient(90deg,#000 92%,transparent)}
.sv-ch::-webkit-scrollbar{display:none}
.sv-ch a{flex:none;height:34px;display:flex;align-items:center;padding:0 13px;border-radius:999px;font-family:var(--mono);font-size:10.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--sv-mute);transition:background .2s,color .2s}
.sv-ch a:hover{color:var(--sv-fg)}.sv-ch a.on{background:var(--sv-chip);color:var(--sv-fg)}
.sv-size{display:none;height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--sv-line);font-family:var(--mono);font-size:10.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;flex:none}
.sv-x{width:40px;height:40px;border-radius:50%;border:1px solid var(--sv-line);display:grid;place-items:center;flex:none}
.sv-x svg{width:14px;height:14px}
.sv-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.sv-scroll:focus{outline:none}
.sv-handle{display:none}
.sv-hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(22px,3vw,48px);padding:clamp(20px,3vw,40px);align-items:end}
.sv-cover{border-radius:20px;overflow:hidden;background:var(--b-bg,var(--sv-card));aspect-ratio:4/3;display:grid;place-items:center}
.sv-cover img{width:100%;height:100%;object-fit:contain}
.sv-meta .mono{color:var(--sv-acc)}
.sv-meta h2{font-family:var(--display);font-weight:700;text-transform:uppercase;font-size:clamp(40px,5vw,84px);line-height:.88;margin:14px 0 18px;outline:none}
.sv-meta p{color:var(--sv-mute);font-size:16px;max-width:46ch}
.sv-dl{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin-top:22px;padding-top:18px;border-top:1px solid var(--sv-line);font-size:14px}
.sv-dl dt{font-family:var(--mono);font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--sv-mute);padding-top:3px}
.sv-own{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:var(--sv-acc);color:#0c0c0b;font-family:var(--mono);font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.sv-chap{padding:clamp(26px,4vw,56px) clamp(20px,3vw,40px);border-top:1px solid var(--sv-line);scroll-margin-top:8px}
.sv-chap header{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 18px;align-items:baseline;margin-bottom:22px}
.sv-chap header i{font-style:normal;font-family:var(--mono);font-size:11px;color:var(--sv-acc)}
.sv-chap h3{font-family:var(--display);font-weight:600;text-transform:uppercase;font-size:clamp(26px,2.6vw,40px);line-height:1}
.sv-chap header p{grid-column:2;color:var(--sv-mute);max-width:62ch}
.sv-chap header a{grid-column:2;justify-self:start;font-family:var(--mono);font-size:10px;letter-spacing:.08em;color:var(--sv-mute);text-transform:uppercase}
.sv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.sv-grid figure{margin:0;display:flex;flex-direction:column;gap:8px}
.sv-grid figure.wide{grid-column:span 2}
.sv-grid figure.solo{grid-column:1/-1}
.sv-im{position:relative;border-radius:14px;overflow:hidden;background:var(--b-bg,var(--sv-card));display:grid;place-items:center}
.sv-im img{width:100%;height:100%;object-fit:contain}
.sv-grid figcaption{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;font-size:13px;color:var(--sv-mute)}
.sv-pv{font-family:var(--mono);font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;opacity:.75}
.sv-ins{flex:none;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:999px;border:1px solid var(--sv-line);font-family:var(--mono);font-size:9.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--sv-fg)}
.sv-ins svg{width:12px;height:12px}
.sv-ins[aria-pressed="true"]{background:var(--sv-acc);color:#0c0c0b;border-color:var(--sv-acc)}
figure.insp .sv-im{cursor:none;touch-action:none;outline:2px solid var(--sv-acc);outline-offset:2px}
.sv-lens{position:absolute;width:210px;height:210px;margin:-105px 0 0 -105px;border-radius:50%;pointer-events:none;background-repeat:no-repeat;background-color:#fff;
  box-shadow:0 0 0 2px var(--sv-acc),0 18px 50px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.4)}
.sv-lens.wait::after{content:"Loading detail…";position:absolute;inset:0;display:grid;place-items:center;font-family:var(--mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#555}
.sv-note{font-family:var(--mono);font-size:10px;letter-spacing:.06em;color:var(--sv-acc)}
.sv-pending{border:1px dashed var(--sv-line);border-radius:14px;padding:28px;color:var(--sv-mute);font-family:var(--mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;text-align:center}
.sv-end{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding:clamp(26px,4vw,50px) clamp(20px,3vw,40px) 40px;border-top:1px solid var(--sv-line)}
.sv-next{display:flex;flex-direction:column;gap:4px;text-align:right}
.sv-next span{font-family:var(--mono);font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--sv-mute)}
.sv-next b{font-family:var(--display);font-weight:700;text-transform:uppercase;font-size:clamp(24px,2.6vw,38px);line-height:1}
.sv .btn-line:hover span,.sv .btn-line:hover svg{filter:none}
@media (max-width:760px){
  .sv-box{inset:auto 0 0 0;margin:0;width:100%;height:70dvh;border-radius:22px 22px 0 0;transition:height .42s var(--ease)}
  .sv.full .sv-box{height:100dvh;border-radius:0}
  .sv.dragging .sv-box{transition:none}
  .sv-handle{display:block;flex:none;height:22px;display:grid;place-items:center;cursor:grab;touch-action:none}
  .sv-handle i{width:44px;height:5px;border-radius:9px;background:var(--sv-mute);opacity:.6}
  .sv-bar{flex-wrap:wrap;padding:4px 12px 10px;touch-action:none}
  .sv-ch{order:3;flex-basis:100%}
  .sv-size{display:inline-flex;align-items:center;margin-left:auto}
  .sv-ret{height:36px}
  .sv-hero{grid-template-columns:1fr}
  .sv-grid{grid-template-columns:1fr 1fr}.sv-grid figure.wide{grid-column:1/-1}
  .sv-grid figcaption{flex-direction:column;gap:6px}
}
/* standalone story (direct link / refresh / new tab) */
body.sv-alone main{display:none}
.sv.alone{position:relative;inset:auto;visibility:visible;pointer-events:auto;z-index:1;padding-top:88px}
.sv.alone .sv-back,.sv.alone .sv-handle,.sv.alone .sv-x,.sv.alone .sv-size{display:none}
.sv.alone .sv-box{position:relative;inset:auto;margin:0;width:auto;height:auto;border-radius:0;box-shadow:none;min-height:100svh}
.sv.alone .sv-bar{position:sticky;top:86px;margin:0 var(--gut);border:1px solid var(--sv-line);border-radius:999px}
.sv.alone .sv-scroll{overflow:visible}
</style>`);

const ARW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const X = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 2l10 10M12 2 2 12"/></svg>';
const MAG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.5"/><path d="m10.4 10.4 3.6 3.6M7 5v4M5 7h4"/></svg>';

const el = document.createElement("div");
el.className = "sv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "svT"); el.setAttribute("aria-hidden", "true");
el.innerHTML = `<div class="sv-back"></div><div class="sv-box">
  <div class="sv-handle" aria-hidden="true"><i></i></div>
  <div class="sv-bar">
    <a class="sv-ret" href="#">${ARW}<span>All work</span></a>
    <nav class="sv-ch" aria-label="Chapters"></nav>
    <button class="sv-size" type="button" aria-label="Expand the story to full height">Expand</button>
    <button class="sv-x" type="button" aria-label="Close and return to the card">${X}</button>
  </div>
  <div class="sv-scroll" data-lenis-prevent tabindex="-1"></div></div>`;
document.body.appendChild(el);
const box = $(".sv-box", el), scroller = $(".sv-scroll", el), chNav = $(".sv-ch", el), sizeB = $(".sv-size", el);
let cur = null, lastCard = null, pushed = false, alone = false, spy = null;

const svcName = k => D[k] || k;
function render(b, chapter) {
  cur = b;
  el.style.setProperty("--b-bg", b.bg || "");
  chNav.innerHTML = b.ch.map(c => `<a href="?story=${b.s}#${c.id}" data-ch="${c.id}">${c.t}</a>`).join("");
  const i = B.indexOf(b), nx = B[(i + 1) % B.length];
  const own = b.own ? `<span class="sv-own">Studio-owned</span>` : `<span class="mono">Client work</span>`;
  scroller.innerHTML = `
    <header class="sv-hero">
      <div class="sv-cover"><img src="${img(b.cover.f)}" width="${b.cover.w}" height="${b.cover.h}" alt="${b.t} — finished piece"></div>
      <div class="sv-meta">${own}
        <h2 id="svT" tabindex="-1">${b.t}</h2>
        <p>${b.brief || b.d}</p>
        <dl class="sv-dl"><dt>Role</dt><dd>${b.role}</dd>
          <dt>Services</dt><dd>${b.disc.map(svcName).join(" · ")}</dd>
          ${b.aud.length ? `<dt>Audience</dt><dd>${b.aud.map(a => A[a]).join(" · ")}</dd>` : ""}
          <dt>Chapters</dt><dd>${b.ch.length}</dd></dl>
      </div>
    </header>
    ${b.ch.map((c, n) => `<section class="sv-chap" id="ch-${c.id}" data-ch="${c.id}" aria-labelledby="h-${c.id}">
      <header><i>${String(n + 1).padStart(2, "0")}</i><h3 id="h-${c.id}">${c.t}</h3>${c.c ? `<p>${c.c}</p>` : ""}<a href="?story=${b.s}#${c.id}" data-anchor="${c.id}">#${c.id}</a></header>
      ${c.img.length ? `<div class="sv-grid">${c.img.map(m => {
        const r = m.w / m.h, wide = c.img.length === 1 ? "solo" : r > 1.55 ? "wide" : "";
        return `<figure class="${wide}" data-f="${m.f}"><div class="sv-im" style="aspect-ratio:${m.w}/${m.h}${m.bg ? `;background:${m.bg}` : ""}"><img src="${img(m.f)}" width="${m.w}" height="${m.h}" loading="lazy" alt="${(m.c || c.t).replace(/"/g, "")} — ${b.t}"></div>
          <figcaption><span>${m.c || ""}${m.pv ? ` <span class="sv-pv">· ${m.pv}</span>` : ""}</span>${m.i ? `<button class="sv-ins" type="button" aria-pressed="false">${MAG}<span>Inspect detail</span></button>` : ""}</figcaption></figure>`;
      }).join("")}</div>` : `<div class="sv-pending">Artwork pending export · listed in open items</div>`}
    </section>`).join("")}
    <footer class="sv-end">
      <div class="cta-row">
        <a class="btn btn-accent" href="${inquiry(INQ[b.disc[0]] || b.disc[0])}">Start a similar project ${ARW}</a>
        ${b.ext ? `<a class="btn btn-line" href="${b.ext}" target="_blank" rel="noopener">Play WestCose World <svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>` : ""}
      </div>
      <a class="sv-next" href="?story=${nx.s}" data-next="${nx.s}"><span>Next brand</span><b>${nx.t} →</b></a>
    </footer>`;
  document.title = `${b.t} — Work · ${document.title.split(" · ").pop()}`;
  bindSpy();
  requestAnimationFrame(() => {
    if (chapter && $("#ch-" + CSS.escape(chapter), scroller)) goChapter(chapter, false);
    else scroller.scrollTop = 0;
  });
}
const baseTitle = document.title;

function goChapter(id, smooth = true) {
  const t = $("#ch-" + CSS.escape(id), scroller); if (!t) return;
  if (alone) { (WC.lenis ? WC.lenis.scrollTo(t, { offset: -150, duration: smooth ? 1.2 : 0, immediate: !smooth }) : t.scrollIntoView()); }
  else scroller.scrollTo({ top: t.offsetTop - 4, behavior: smooth && !reduce ? "smooth" : "auto" });
  const u = new URL(location.href); u.hash = id; history.replaceState(history.state, "", u);
}
function bindSpy() {
  spy && spy.disconnect();
  const marks = $$(".sv-chap", scroller), links = $$("a", chNav);
  spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(a => a.classList.toggle("on", a.dataset.ch === e.target.dataset.ch)); const on = $(`a.on`, chNav); on && chNav.scrollTo({ left: on.offsetLeft - 20, behavior: "smooth" }); } }),
    { root: alone ? null : scroller, rootMargin: "-20% 0px -70% 0px" });
  marks.forEach(m => spy.observe(m));
}

/* ----- open / close ----- */
function lock(on) { if (WC.lenis) on ? WC.lenis.stop() : WC.lenis.start(); else document.documentElement.style.overflow = on ? "hidden" : ""; }
function open(slug, { chapter = "", card = null, push = true } = {}) {
  const b = bySlug[slug]; if (!b) return;
  if (card) lastCard = card;
  render(b, chapter);
  if (push) { const u = new URL(location.href); u.searchParams.set("story", slug); u.hash = chapter || ""; history.pushState({ story: slug }, "", u); pushed = true; }
  if (el.classList.contains("on")) return;
  el.classList.add("on"); el.classList.remove("full"); el.setAttribute("aria-hidden", "false"); sizeB.textContent = "Expand";
  lock(true);
  if (!reduce) gsap.fromTo(box, phone.matches ? { yPercent: 100 } : { y: 50, scale: .97, autoAlpha: 0 }, { yPercent: 0, y: 0, scale: 1, autoAlpha: 1, duration: .6, ease: "expo.out" });
  setTimeout(() => $("#svT", el).focus({ preventScroll: true }), 30);
  document.dispatchEvent(new CustomEvent("story:open", { detail: b }));
}
function close({ pop = false } = {}) {
  if (!el.classList.contains("on")) return;
  if (!pop && pushed) { history.back(); return; } // popstate finishes the close
  if (!pop) { const u = new URL(location.href); u.searchParams.delete("story"); u.hash = ""; history.replaceState(null, "", u); }
  pushed = false; exitInspect();
  const done = () => { el.classList.remove("on", "full"); el.setAttribute("aria-hidden", "true"); gsap.set(box, { clearProps: "all" }); lock(false); document.title = baseTitle;
    if (lastCard) lastCard.focus({ preventScroll: true }); document.dispatchEvent(new CustomEvent("story:close", { detail: cur })); cur = null; };
  if (reduce) done(); else gsap.to(box, phone.matches ? { yPercent: 100, duration: .4, ease: "power3.in", onComplete: done } : { y: 30, autoAlpha: 0, duration: .3, ease: "power2.in", onComplete: done });
}
addEventListener("popstate", () => {
  const s = new URL(location.href).searchParams.get("story");
  if (alone) { location.reload(); return; }
  if (s && bySlug[s]) { pushed = true; if (!cur || cur.s !== s) open(s, { chapter: location.hash.slice(1), push: false }); }
  else close({ pop: true });
});

/* ----- delegated clicks ----- */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-story]");
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); open(a.dataset.story, { chapter: a.dataset.chapter || "", card: a.closest("[data-card]") || a }); return; }
  if (!el.contains(e.target)) return;
  const ch = e.target.closest(".sv-ch a,[data-anchor]");
  if (ch) { e.preventDefault(); goChapter(ch.dataset.ch || ch.dataset.anchor); return; }
  const nx = e.target.closest("[data-next]");
  if (nx) { e.preventDefault(); exitInspect(); if (alone) { location.href = nx.getAttribute("href"); return; } render(bySlug[nx.dataset.next]); const u = new URL(location.href); u.searchParams.set("story", nx.dataset.next); u.hash = ""; history.replaceState({ story: nx.dataset.next }, "", u); scroller.scrollTop = 0; $("#svT", el).focus({ preventScroll: true }); return; }
  if (e.target.closest(".sv-ret") && !alone) { e.preventDefault(); close(); return; }
  if (e.target.closest(".sv-x") || e.target.classList.contains("sv-back")) { close(); return; }
  const ins = e.target.closest(".sv-ins"); if (ins) { inspect(ins.closest("figure"), ins); return; }
});
document.addEventListener("keydown", e => {
  if (!el.classList.contains("on") || alone) return;
  if (e.key === "Escape") { if (insp) { exitInspect(true); return; } e.preventDefault(); close(); return; }
  if (e.key === "Tab") { // keep focus inside the dialog
    const f = $$('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])', box).filter(x => x.offsetParent !== null);
    if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ----- phone drawer: handle drag + Expand / Collapse, reading position kept ----- */
function setFull(on) {
  const top = scroller.scrollTop;
  el.classList.toggle("full", on); sizeB.textContent = on ? "Collapse" : "Expand";
  sizeB.setAttribute("aria-label", on ? "Collapse the story to the shorter height" : "Expand the story to full height");
  scroller.scrollTop = top; setTimeout(() => scroller.scrollTop = top, 460);
}
sizeB.addEventListener("click", () => setFull(!el.classList.contains("full")));
(() => {
  let y0 = 0, h0 = 0, on = false;
  const down = e => { if (!phone.matches || alone || e.target.closest("a,button")) return; on = true; y0 = e.clientY; h0 = box.getBoundingClientRect().height; el.classList.add("dragging"); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => { if (!on) return; box.style.height = clamp(h0 - (e.clientY - y0), innerHeight * .4, innerHeight) + "px"; };
  const up = e => { if (!on) return; on = false; el.classList.remove("dragging"); const dy = e.clientY - y0; box.style.height = "";
    if (dy < -40) setFull(true); else if (dy > 40) setFull(false); };
  [$(".sv-handle", el), $(".sv-bar", el)].forEach(h => { h.addEventListener("pointerdown", down); h.addEventListener("pointermove", move); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up); });
})();

/* ----- Inspect detail: pointer moves the lens; touch drags it; arrows / +/- for keyboard ----- */
let insp = null;
function inspect(fig, btn) {
  if (insp && insp.fig === fig) { exitInspect(true); return; }
  exitInspect();
  const wrap = $(".sv-im", fig), base = $("img", wrap), lens = document.createElement("div");
  lens.className = "sv-lens wait"; wrap.appendChild(lens); fig.classList.add("insp");
  btn.setAttribute("aria-pressed", "true"); $("span", btn).textContent = "Close detail";
  wrap.tabIndex = 0; wrap.setAttribute("aria-label", "Detail view. Arrow keys move the magnifier, plus and minus change the zoom, Escape closes it."); wrap.focus({ preventScroll: true });
  const S = insp = { fig, btn, wrap, lens, x: .5, y: .5, z: 0, ok: false, drag: false };
  const full = new Image();
  full.onload = () => { if (insp !== S) return; S.ok = true; lens.classList.remove("wait"); lens.style.backgroundImage = `url("${full.src}")`; S.z = clamp(full.naturalWidth / wrap.clientWidth, 2, 4.5); draw(); };
  full.onerror = () => { if (insp !== S) return; const n = document.createElement("span"); n.className = "sv-note"; n.textContent = "Detail image unavailable — the standard image stays readable."; $("figcaption", fig).prepend(n); exitInspect(); };
  full.src = img(fig.dataset.f, "-full");
  const draw = () => {
    const W = wrap.clientWidth, H = wrap.clientHeight, L = 210;
    // the image is contained: map lens to the drawn image rect
    const r = base.naturalWidth ? Math.min(W / base.naturalWidth, H / base.naturalHeight) : 1, iw = (base.naturalWidth || W) * r, ih = (base.naturalHeight || H) * r, ox = (W - iw) / 2, oy = (H - ih) / 2;
    const px = ox + S.x * iw, py = oy + S.y * ih; lens.style.left = px + "px"; lens.style.top = py + "px";
    if (!S.ok) return; const z = S.z;
    lens.style.backgroundSize = `${iw * z}px ${ih * z}px`; lens.style.backgroundPosition = `${-(S.x * iw * z - L / 2)}px ${-(S.y * ih * z - L / 2)}px`;
  };
  const at = e => { const r = wrap.getBoundingClientRect(); const W = r.width, H = r.height, k = base.naturalWidth ? Math.min(W / base.naturalWidth, H / base.naturalHeight) : 1, iw = (base.naturalWidth || W) * k, ih = (base.naturalHeight || H) * k;
    S.x = clamp((e.clientX - r.left - (W - iw) / 2) / iw); S.y = clamp((e.clientY - r.top - (H - ih) / 2) / ih); draw(); };
  S.pm = e => { if (e.pointerType !== "touch" || S.drag) at(e); };
  S.pd = e => { if (e.pointerType === "touch") { S.drag = true; wrap.setPointerCapture(e.pointerId); at(e); } };
  S.pu = () => S.drag = false;
  S.kd = e => { const st = .04, k = e.key;
    if (k === "ArrowLeft") S.x = clamp(S.x - st); else if (k === "ArrowRight") S.x = clamp(S.x + st); else if (k === "ArrowUp") S.y = clamp(S.y - st); else if (k === "ArrowDown") S.y = clamp(S.y + st);
    else if (k === "+" || k === "=") S.z = clamp(S.z * 1.2, 1.5, 6); else if (k === "-") S.z = clamp(S.z / 1.2, 1.5, 6); else return; e.preventDefault(); draw(); };
  wrap.addEventListener("pointermove", S.pm); wrap.addEventListener("pointerdown", S.pd); wrap.addEventListener("pointerup", S.pu); wrap.addEventListener("keydown", S.kd);
  draw();
}
function exitInspect(focusBtn) {
  if (!insp) return; const S = insp; insp = null;
  S.lens.remove(); S.fig.classList.remove("insp"); S.btn.setAttribute("aria-pressed", "false"); $("span", S.btn).textContent = "Inspect detail";
  S.wrap.removeEventListener("pointermove", S.pm); S.wrap.removeEventListener("pointerdown", S.pd); S.wrap.removeEventListener("pointerup", S.pu); S.wrap.removeEventListener("keydown", S.kd);
  S.wrap.removeAttribute("tabindex"); S.wrap.removeAttribute("aria-label"); if (focusBtn) S.btn.focus({ preventScroll: true });
}

/* ----- first load: ?story= renders the standalone page ----- */
const first = new URL(location.href).searchParams.get("story");
if (first && bySlug[first]) {
  alone = true; document.body.classList.add("sv-alone"); el.classList.add("alone", "on"); el.removeAttribute("aria-modal"); el.setAttribute("role", "region"); el.setAttribute("aria-hidden", "false");
  const fsel = document.querySelector("footer.sf"); fsel ? fsel.before(el) : document.body.appendChild(el);
  const u = new URL(location.href); u.searchParams.delete("story"); u.hash = ""; $(".sv-ret", el).href = u.pathname.split("/").pop() + u.search;
  render(bySlug[first], location.hash.slice(1));
  document.body.dataset.tone = "dark";
}

window.WC_STORY = { open, close, get current() { return cur; }, bySlug, img, isAlone: () => alone };
})();
