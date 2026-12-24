/* Shared runtime for the WestCose Designs page concepts.
   Needs assets/libs.js first (gsap, ScrollTrigger, Lenis). Exposes window.WC. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = matchMedia("(min-width: 981px)");
const fine = matchMedia("(hover:hover) and (pointer:fine)");
gsap.registerPlugin(ScrollTrigger);
["Flip", "Draggable", "SplitText", "InertiaPlugin", "Observer"].forEach(p => window[p] && gsap.registerPlugin(window[p]));

const PM = "../../content/proof-media/";
const ARW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const EXT = '<svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const CHEV = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1.5 3.5 5 7l3.5-3.5"/></svg>';

/* ===== the site map, as agreed in docs/direction/README.md =====
   a/b: the two proposals in this folder · done: an approved or finished concept elsewhere in design/ */
const PAGES = {
  "work":                { t: "Work", route: "/portfolio/", a: "work-a.html", b: "work-b.html", c: "work-c.html", e: "work-d.html", x: "work-e.html", f: "work-f.html", g: "work-g.html", r2: "Design in Use|Dashboard|Color Rooms|Scroll & Stop|Flat File" },
  "services":            { t: "All services", route: "/services/", a: "services-a.html", b: "services-b.html" },
  "logo-design":         { t: "Logo Design", route: "/logo-design/", done: "../logo-concepts/f-design-rounds.html", d: "Design rounds narrowed to one final mark" },
  "brand-identity":      { t: "Brand Identity", route: "/services/brand-identity/", done: "../brand-identity-concepts/index.html", d: "Lockups, palettes, patterns and the kit" },
  "illustration":        { t: "Illustration", route: "/illustration-design/", done: "../illustration-concepts/01-ink-flow.html", d: "Detailed drawings for apparel and print" },
  "web-design":          { t: "Web Design", route: "/website-design/", a: "web-design-a.html", b: "web-design-b.html", c: "web-design-c.html", e: "web-design-d.html", x: "web-design-e.html", r2: "One Browser|Coast Highway|Liquid Glass", d: "Responsive websites, built at WestCose Labs" },
  "game-artwork":        { t: "Game Artwork", route: "/services/game-artwork/", a: "game-artwork-a.html", b: "game-artwork-b.html", c: "game-artwork-c.html", e: "game-artwork-d.html", r2: "Counter|Night Shift", d: "Textures, sprites and props, checked in-game" },
  "apparel-merchandise": { t: "Apparel & Merch", route: "/services/apparel-merchandise/", a: "apparel-a.html", b: "apparel-b.html", c: "apparel-c.html", e: "apparel-d.html", x: "apparel-e.html", r2: "Everywhere|After Hours|Sundown", d: "Garment artwork, proofs and DTF printing" },
  "packaging-labels":    { t: "Packaging & Labels", route: "/services/packaging-labels/", a: "packaging-a.html", b: "packaging-b.html", c: "packaging-c.html", e: "packaging-d.html", r2: "Light Booth|Exploded View", d: "Cartons, labels and approval proofs" },
  "print-design":        { t: "Business Cards, Flyers & Signs", route: "/services/print-design/", a: "print-a.html", b: "print-b.html", d: "Cards, flyers and signs, ready for the printer" },
  "studio":              { t: "About Brandon", route: "/studio/", a: "studio-a.html", b: "studio-b.html", c: "studio-c.html", e: "studio-d.html", x: "studio-e.html", f: "studio-f.html", g: "studio-g.html", h: "studio-h.html", r2: "Proof Sheet|Studio Wall|Studio Row|Desktop|After Hours|Fresh Paint" },
  "capabilities":        { t: "Capabilities", route: "/capabilities/", a: "capabilities-a.html", b: "capabilities-b.html", c: "capabilities-c.html", e: "capabilities-d.html", x: "capabilities-e.html", r2: "Proof Table|Back Print|I Can Make That" },
  "start-a-project":     { t: "Start a Project", route: "/start-a-project/", a: "start-a-project-a.html", b: "start-a-project-b.html", c: "start-a-project-c.html", e: "start-a-project-d.html", r2: "Print Ticket|Studio Hours" }
};
const GROUPS = [
  ["Identity", ["logo-design", "brand-identity"]],
  ["Illustration & digital", ["illustration", "web-design", "game-artwork"]],
  ["Apparel & print", ["apparel-merchandise", "packaging-labels", "print-design"]]
];
const EXTERNAL = {
  labs: { t: "WestCose Labs", url: "https://westcoselabs.com", d: "Web development, projects and GitHub" },
  shop: { t: "WestCose Shop", url: "https://shop.westcose.com", d: "Studio apparel and products" },
  world: { t: "WestCose World", url: "https://world.westcose.com", d: "The playable game, artwork in context" }
};
const href = k => { const p = PAGES[k]; return k === "work" ? p.e : p ? (p.x || p.c || p.a || p.done) : "#"; };
const body = document.body;
const PAGE = body.dataset.page || "", CONCEPT = body.dataset.concept || "";
const SERVICE_OF = { "web-design": "web-interface", "apparel-merchandise": "apparel-merchandise", "print-design": "print-design" };
const inquiry = slug => `${href("start-a-project")}?service=${encodeURIComponent(SERVICE_OF[slug] || slug)}`;

/* ===== header ===== */
function header() {
  const h = $(".sh"); if (!h) return;
  h.classList.add("glass");
  const cur = k => k === PAGE ? " cur" : "";
  const svcLinks = GROUPS.map(([g, ks]) => `<div class="sh-grp"><h6>${g}</h6>${ks.map(k => `<a class="${cur(k)}" href="${href(k)}"><b>${PAGES[k].t}${PAGES[k].done ? "" : ""}</b><span>${PAGES[k].d}</span></a>`).join("")}</div>`).join("");
  h.innerHTML = `
    <a class="sh-brand" href="index.html" aria-label="WestCose Designs — page concepts index"><img src="../images/logo-service/patch-logo.webp" alt="" width="40" height="40"><span>WestCose<br>Designs</span></a>
    <nav class="sh-nav" aria-label="Main">
      <a class="${cur("work")}" href="${href("work")}">Work</a>
      <div class="sh-dd"><button aria-expanded="false" aria-controls="ddSvc" class="${PAGES[PAGE] && (GROUPS.some(g => g[1].includes(PAGE)) || PAGE === "services") ? "cur" : ""}">Services ${CHEV}</button>
        <div class="sh-panel svc" id="ddSvc">${svcLinks}<a class="sh-all" href="${href("services")}"><span>All services · how each one works</span>${ARW.replace("<svg", '<svg class="ico"')}</a></div></div>
      <div class="sh-dd"><button aria-expanded="false" aria-controls="ddStd" class="${["studio", "capabilities"].includes(PAGE) ? "cur" : ""}">Studio ${CHEV}</button>
        <div class="sh-panel std" id="ddStd">
          <div class="sh-grp"><h6>Studio</h6>
            <a class="${cur("studio")}" href="${href("studio")}"><b>About Brandon</b><span>Résumé and the WestCose studios</span></a>
            <a class="${cur("capabilities")}" href="${href("capabilities")}"><b>Capabilities</b><span>Tools, paired with what they make</span></a></div>
          <div class="sh-grp"><h6>From the Studio</h6>${Object.values(EXTERNAL).map(e => `<a href="${e.url}" target="_blank" rel="noopener"><b>${e.t} ${EXT}</b><span>${e.d}</span></a>`).join("")}</div>
        </div></div>
    </nav>
    <div style="display:flex;gap:8px;align-items:center">
      <a class="btn btn-accent sh-cta" href="${PAGE === "start-a-project" ? "#brief" : (SERVICE_OF[PAGE] || GROUPS.some(g => g[1].includes(PAGE)) ? inquiry(SERVICE_OF[PAGE] || PAGE) : href("start-a-project"))}">Start a Project</a>
      <button class="sh-burger" aria-label="Open menu" aria-expanded="false"><span></span></button>
    </div>`;
  const dds = $$(".sh-dd", h);
  const close = except => dds.forEach(d => { if (d !== except) { d.classList.remove("open"); $("button", d).setAttribute("aria-expanded", "false"); } });
  dds.forEach(d => {
    const b = $("button", d); let t = 0;
    const open = () => { clearTimeout(t); close(d); d.classList.add("open"); b.setAttribute("aria-expanded", "true"); };
    b.addEventListener("click", () => d.classList.contains("open") ? close() : open());
    if (fine.matches) { d.addEventListener("pointerenter", open); d.addEventListener("pointerleave", () => { t = setTimeout(() => close(), 180); }); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { close(); sheet.classList.remove("open"); } });
  document.addEventListener("click", e => { if (!e.target.closest(".sh-dd")) close(); });
  /* phone sheet */
  const sheet = document.createElement("div"); sheet.className = "sh-sheet"; sheet.setAttribute("aria-label", "Menu");
  sheet.innerHTML = `<a href="${href("work")}">Work</a>${GROUPS.map(([g, ks]) => `<div class="sub"><h6>${g}</h6>${ks.map(k => `<a href="${href(k)}">${PAGES[k].t}</a>`).join("<br>")}</div>`).join("")}
    <a href="${href("services")}">All services</a><div class="sub"><h6>Studio</h6><a href="${href("studio")}">About Brandon</a><br><a href="${href("capabilities")}">Capabilities</a></div>
    <div class="sub"><h6>From the Studio</h6>${Object.values(EXTERNAL).map(e => `<a href="${e.url}" target="_blank" rel="noopener">${e.t} ↗</a>`).join("<br>")}</div>
    <a class="btn btn-accent" style="align-self:flex-start" href="${href("start-a-project")}">Start a Project</a>`;
  document.body.appendChild(sheet);
  const bg = $(".sh-burger", h);
  bg.addEventListener("click", () => { const o = sheet.classList.toggle("open"); bg.setAttribute("aria-expanded", o); lenis && (o ? lenis.stop() : lenis.start()); });
  /* tone follows the section under the header */
  const setTone = t => h.dataset.tone = t || "dark";
  setTone(body.dataset.tone);
  $$("[data-tone]").forEach(s => { if (s === body) return; ScrollTrigger.create({ trigger: s, start: "top 44px", end: "bottom 44px", onToggle: st => st.isActive && setTone(s.dataset.tone) }); });
}

/* ===== footer ===== */
function footer() {
  const f = $(".sf"); if (!f) return;
  const tape = (f.dataset.tape || "Start a project|Logos|Identities|Illustration|Websites|Game art|Apparel|Packaging|Print").split("|");
  const t = tape.map(x => `<span>${x}</span>`).join("");
  f.innerHTML = `<div class="sf-tape" aria-hidden="true"><div>${t}${t}${t}${t}</div></div>
    <div class="sf-in">
      <div><p class="sf-big">Got something<br>to make?<br><a href="${href("start-a-project")}">Start a project</a></p>
        <p class="mono" style="margin-top:22px;color:var(--muted)">Bakersfield, CA · <a href="mailto:hello@westcosedesigns.com" style="color:var(--soft)">hello@westcosedesigns.com</a></p></div>
      <div><h6>Work</h6><ul><li><a href="${href("work")}">All brands</a></li><li><a href="${href("work")}#featured">Featured work</a></li><li><a href="${href("services")}">All services</a></li></ul></div>
      <div><h6>Services</h6><ul>${GROUPS.flatMap(g => g[1]).map(k => `<li><a href="${href(k)}">${PAGES[k].t}</a></li>`).join("")}</ul></div>
      <div><h6>Studio</h6><ul><li><a href="${href("studio")}">About Brandon</a></li><li><a href="${href("capabilities")}">Capabilities</a></li><li><a href="#">Contact</a></li><li><a href="#">Privacy</a></li></ul></div>
      <div><h6>From the Studio</h6><ul>${Object.values(EXTERNAL).map(e => `<li><a href="${e.url}" target="_blank" rel="noopener">${e.t} ↗</a></li>`).join("")}</ul></div>
    </div>
    <div class="sf-base mono"><span>© 2026 WestCose Designs</span><span>${(PAGES[PAGE] || {}).t || ""} — ${document.title.split("·").pop().trim()}</span></div>`;
}

/* ===== concept switcher: index · A · B ===== */
function switcher() {
  const p = PAGES[PAGE]; if (!p || !p.a) return;
  const el = document.createElement("nav"); el.className = "cx"; el.setAttribute("aria-label", "Concept switcher");
  const names = (body.dataset.names || "A|B").split("|");
  el.innerHTML = `<a class="idx" href="index.html" title="All page concepts">▦ Index</a><span class="pg">${p.t} · ${p.route}</span>
    <a class="${CONCEPT === "a" ? "on" : ""}" href="${p.a}" title="${names[0]}">A<span class="nm"> · ${names[0]}</span></a><a class="${CONCEPT === "b" ? "on" : ""}" href="${p.b}" title="${names[1]}">B<span class="nm"> · ${names[1]}</span></a>${p.c ? `<span class="r2">Round 2</span><a class="${CONCEPT === "c" ? "on" : ""}" href="${p.c}" title="${p.r2.split("|")[0]}">C<span class="nm"> · ${p.r2.split("|")[0]}</span></a>${p.e ? `<a class="${CONCEPT === "d" ? "on" : ""}" href="${p.e}" title="${p.r2.split("|")[1]}">D<span class="nm"> · ${p.r2.split("|")[1]}</span></a>` : ""}${p.x ? `<a class="${CONCEPT === "e" ? "on" : ""}" href="${p.x}" title="${p.r2.split("|")[2]}">E<span class="nm"> · ${p.r2.split("|")[2]}</span></a>` : ""}` : ""}
    ${p.f ? `<a href="${p.f}" title="${p.r2.split("|")[3]}">F<span class="nm"> · ${p.r2.split("|")[3]}</span></a>` : ""}
    ${p.g ? `<a href="${p.g}" title="${p.r2.split("|")[4]}">G<span class="nm"> · ${p.r2.split("|")[4]}</span></a>` : ""}
    ${p.h ? `<a href="${p.h}" title="${p.r2.split("|")[5]}">H<span class="nm"> · ${p.r2.split("|")[5]}</span></a>` : ""}
    <button class="cx-min" aria-label="Minimise switcher">–</button>`;
  document.body.appendChild(el);
  $(".cx-min", el).addEventListener("click", () => el.classList.toggle("min"));
}

/* ===== links that point at the inquiry or other pages ===== */
function links() {
  $$("[data-inquiry]").forEach(a => a.href = inquiry(a.dataset.inquiry));
  $$("[data-page-link]").forEach(a => a.href = href(a.dataset.pageLink));
  $$("[data-btn]").forEach(a => { if (!a.querySelector("svg")) a.insertAdjacentHTML("beforeend", a.dataset.btn === "ext" ? EXT : ARW); });
}

/* ===== smooth scroll ===== */
let lenis = null;
function smooth() {
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: .1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute("href").length < 2) return;
    const t = $(a.getAttribute("href")); if (!t) return;
    e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.4 }) : t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });
}

/* ===== motion helpers ===== */
function heroIntro(scope = document) {
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (reduce) return;
    gsap.from($$(".h1 .ln>span", scope), { yPercent: 110, duration: 1.3, stagger: .1, ease: "expo.out", delay: .15 });
    gsap.from($$("[data-intro]", scope), { y: 22, autoAlpha: 0, duration: 1, stagger: .08, ease: "power3.out", delay: .5 });
  });
}
function rise(sel = "[data-rise]") {
  if (reduce) return;
  $$(sel).forEach(el => gsap.from(el.dataset.rise === "kids" ? el.children : el, { y: 46, autoAlpha: 0, duration: 1, stagger: .07, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 86%" } }));
}
function split(el) { // words in masks, for scroll reveals
  if (el.dataset.done) return $$(".w>span", el); el.dataset.done = 1;
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement("span"); s.className = "w"; s.innerHTML = `<span>${w}</span>`; frag.append(s); } });
      c.replaceWith(frag);
    } else if (c.nodeType === 1 && !c.classList.contains("w")) walk(c);
  });
  walk(el); return $$(".w>span", el);
}
function splitReveal(sel = "[data-split]") {
  $$(sel).forEach(el => { const w = split(el); if (reduce) return; gsap.from(w, { yPercent: 110, duration: 1.1, stagger: .035, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 82%" } }); });
}
function magnets(sel = ".btn") {
  if (reduce || !fine.matches) return;
  $$(sel).forEach(b => {
    const x = gsap.quickTo(b, "x", { duration: .5, ease: "power3" }), y = gsap.quickTo(b, "y", { duration: .5, ease: "power3" });
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .18); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener("pointerleave", () => { x(0); y(0); });
  });
}
function count(el, to, { dur = 1.4, dec = 0, suffix = "" } = {}) {
  const o = { v: 0 }; gsap.to(o, { v: to, duration: reduce ? 0 : dur, ease: "power2.out", onUpdate: () => el.textContent = o.v.toFixed(dec) + suffix });
}

/* ===== loupe: hover any [data-loupe] element ===== */
function loupe() {
  let lp = $("#loupe"); if (!lp) { lp = document.createElement("div"); lp.className = "loupe"; lp.id = "loupe"; lp.innerHTML = "<b></b>"; document.body.appendChild(lp); }
  let on = null; const Z = 2.6, D = 250, lab = lp.querySelector("b");
  document.addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest("[data-loupe]");
    if (!el || e.pointerType === "touch") { if (on) { lp.classList.remove("on"); on = null; } return; }
    if (on !== el) { on = el; lp.style.backgroundImage = `url("${el.dataset.loupe}")`; lp.style.backgroundColor = el.dataset.loupeBg || "#fff"; lp.classList.add("on"); lab.textContent = el.dataset.loupeLabel || ""; }
    const r = el.getBoundingClientRect(), Zz = +el.dataset.loupeZoom || Z;
    lp.style.left = e.clientX + "px"; lp.style.top = e.clientY + "px";
    lp.style.backgroundSize = `${r.width * Zz}px ${r.height * Zz}px`;
    lp.style.backgroundPosition = `${-((e.clientX - r.left) * Zz - D / 2)}px ${-((e.clientY - r.top) * Zz - D / 2)}px`;
  }, { passive: true });
  addEventListener("scroll", () => { if (on) { lp.classList.remove("on"); on = null; } }, { passive: true });
}

/* ===== WebGL ===== */
function makeGL(canvas, frag, opts = {}) {
  const gl = canvas.getContext("webgl", Object.assign({ antialias: false, alpha: false, premultipliedAlpha: false }, opts));
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(pr, i); u[info.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(pr, info.name); }
  return { gl, u, pr };
}
function tex(gl, unit, src, { w, h, filter = "LINEAR", repeat = false, flip = false } = {}) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl[filter]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl[filter]);
  const wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
  if (src instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  return t;
}
const mouse = { x: .5, y: .5, sx: .5, sy: .5 };
addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth; mouse.y = 1 - e.clientY / innerHeight; }, { passive: true });
/* full-bleed shader that only renders while on screen */
function shaderLoop(canvas, frag, { scale = .5, setUniforms, init, glOpts } = {}) {
  const G = makeGL(canvas, frag, glOpts); if (!G) { canvas.classList.add("nogl"); return null; }
  const { gl, u } = G; let vis = false, raf = 0, ready = !init; const t0 = performance.now();
  const size = () => { const s = Math.min(devicePixelRatio, 1.5) * scale; canvas.width = Math.max(1, Math.round(canvas.clientWidth * s)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * s)); gl.viewport(0, 0, canvas.width, canvas.height); };
  size(); addEventListener("resize", size);
  const frame = () => {
    if (!ready) return;
    mouse.sx += (mouse.x - mouse.sx) * .06; mouse.sy += (mouse.y - mouse.sy) * .06;
    u.u_resolution && gl.uniform2f(u.u_resolution, canvas.width, canvas.height);
    u.u_time && gl.uniform1f(u.u_time, reduce ? 6 : (performance.now() - t0) / 1000);
    u.u_mouse && gl.uniform2f(u.u_mouse, mouse.sx, mouse.sy);
    setUniforms && setUniforms(gl, u, canvas);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (vis && !reduce) raf = requestAnimationFrame(frame);
  };
  if (init) Promise.resolve(init(gl, u)).then(() => { ready = true; size(); if (vis) { cancelAnimationFrame(raf); frame(); } });
  new IntersectionObserver(([en]) => { vis = en.isIntersecting; cancelAnimationFrame(raf); if (vis) frame(); }).observe(canvas);
  return { gl, u, redraw: () => { if (!vis || reduce) frame(); }, size };
}
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });

/* hero-liquid-field.glsl — domain-warped fbm with a glowing seam */
const LIQUID_FRAG = `precision highp float;
uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse;
uniform vec3 u_base; uniform vec3 u_cold; uniform vec3 u_warm; uniform vec3 u_hot; uniform float u_seam;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.02;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/u_resolution;float aspect=u_resolution.x/max(u_resolution.y,1.);
  vec2 p=vec2(uv.x*aspect,uv.y)*1.85+(u_mouse-.5)*.35;float t=u_time*.09;
  vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3-t*.7)));
  vec2 r=vec2(fbm(p+3.2*q+vec2(1.7,9.2)+t*.45),fbm(p+3.2*q+vec2(8.3,2.8)-t*.35));
  float f=fbm(p+3.2*r);
  float depth=smoothstep(.15,.95,f);float heat=smoothstep(.35,1.05,r.x+f*.55);float cool=smoothstep(.2,.85,r.y);
  vec3 col=u_base;
  col=mix(col,u_cold,cool*.72*(1.-uv.y*.35));
  col=mix(col,u_warm,heat*.78*smoothstep(.05,.85,uv.x));
  col=mix(col,u_hot,pow(depth,3.)*.5);
  float seamY=u_seam+.035*sin(uv.x*3.1+t*2.)+.02*(f-.5);
  col+=u_hot*exp(-pow((uv.y-seamY)*34.,2.))*.65*(.35+.65*smoothstep(0.,.6,uv.x));
  col+=vec3(1.)*exp(-pow((uv.y-seamY)*190.,2.))*.12;
  float vig=smoothstep(1.35,.25,length((uv-.5)*vec2(aspect,1.)));col*=mix(.42,1.,vig);
  col+=(hash(gl_FragCoord.xy+fract(u_time)*91.7)-.5)*.045;
  col=max(col,u_base*.85);
  gl_FragColor=vec4(col,1.);
}`;
/* aurora.glsl — flowing four-colour field */
const AURORA_FRAG = `precision highp float;
uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse; uniform float u_speed; uniform float u_angle; uniform float u_dim;
uniform vec3 u_c1; uniform vec3 u_c2; uniform vec3 u_c3; uniform vec3 u_c4;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float octave(vec2 p,float t){float v=sin(p.x*3.+t);v+=sin(p.y*3.7-t*.8);v+=sin((p.x+p.y)*2.3+t*.6);v+=sin(length(p-.5)*6.-t);return v*.25;}
float fbm(vec2 p,float t){float v=0.,a=.65;for(int i=0;i<3;i++){v+=octave(p,t)*a;p*=2.;t*=1.2;a*=.5;}return v;}
float flowField(vec2 p,float t,out float warp){vec2 q=vec2(fbm(p,t),fbm(p+vec2(5.2,1.3),t));vec2 r=vec2(fbm(p+1.8*q+vec2(1.7,9.2),t*.6),fbm(p+1.8*q+vec2(8.3,2.8),t*.6));warp=length(r);return fbm(p+2.*r,t);}
float ease(float x){return x*x*x*(x*(x*6.-15.)+10.);}
vec3 pal(float t){float s=fract(t)*4.;float f=ease(fract(s));if(s<1.)return mix(u_c1,u_c2,f);if(s<2.)return mix(u_c2,u_c3,f);if(s<3.)return mix(u_c3,u_c4,f);return mix(u_c4,u_c1,f);}
void main(){
  vec2 uv=gl_FragCoord.xy/u_resolution;
  float ang=radians(u_angle+(u_mouse.x-.5)*60.);vec2 dir=vec2(cos(ang),sin(ang));
  float g=dot(uv-.5,dir)+.5;float t=u_time*u_speed;float warp;
  float flow=flowField(uv*vec2(u_resolution.x/u_resolution.y,1.)*.55+dir*.5*t,t,warp)*.6;
  vec3 c=pal(g*.3+t+flow);
  c+=smoothstep(.5,1.4,warp)*.18*vec3(.9,.95,1.);
  c*=.78+.22*smoothstep(1.3,0.,warp);
  float vig=smoothstep(1.4,.2,length((uv-.5)*vec2(u_resolution.x/u_resolution.y,1.)));c*=mix(1.-u_dim,1.,vig);
  c+=(hash(gl_FragCoord.xy+fract(u_time))-.5)*.04;
  gl_FragColor=vec4(c,1.);
}`;
/* aurora-shape.glsl — aurora inside a distance field (u_box: centre xy + size in px) */
const AURA_FRAG = `precision highp float;
uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse; uniform sampler2D u_sdf; uniform float u_range; uniform float u_texN; uniform float u_aspect;
uniform vec3 u_box; uniform vec3 u_c1; uniform vec3 u_c2; uniform vec3 u_c3; uniform vec3 u_c4; uniform vec3 u_bg; uniform float u_fill;
float sdT(vec2 b){vec2 t=vec2(b.x,1.-b.y);if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)return -u_range;return (texture2D(u_sdf,t).r-.5)*2.*u_range;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float octave(vec2 p,float t){float v=sin(p.x*3.+t);v+=sin(p.y*3.7-t*.8);v+=sin((p.x+p.y)*2.3+t*.6);v+=sin(length(p-.5)*6.-t);return v*.25;}
float fbm(vec2 p,float t){float v=0.,a=.65;for(int i=0;i<3;i++){v+=octave(p,t)*a;p*=2.;t*=1.2;a*=.5;}return v;}
float flowField(vec2 p,float t,out float warp){vec2 q=vec2(fbm(p,t),fbm(p+vec2(5.2,1.3),t));vec2 r=vec2(fbm(p+1.8*q+vec2(1.7,9.2),t*.6),fbm(p+1.8*q+vec2(8.3,2.8),t*.6));warp=length(r);return fbm(p+2.*r,t);}
float ease(float x){return x*x*x*(x*(x*6.-15.)+10.);}
vec3 pal(float t){float s=fract(t)*4.;float f=ease(fract(s));if(s<1.)return mix(u_c1,u_c2,f);if(s<2.)return mix(u_c2,u_c3,f);if(s<3.)return mix(u_c3,u_c4,f);return mix(u_c4,u_c1,f);}
void main(){
  vec2 p=gl_FragCoord.xy;vec2 uv=p/u_resolution;
  vec2 b=(p-(u_box.xy-vec2(u_box.z,u_box.z/u_aspect)*.5))/vec2(u_box.z,u_box.z/u_aspect);float k=u_box.z/u_texN;float t=u_time*.2;
  float dpx=sdT(b)*k;float d=-dpx/u_resolution.y;
  float edge=sign(d)*(1.-exp(-abs(d)/.1))*1.3;
  float ang=radians(35.+(u_mouse.x-.5)*70.);vec2 dir=vec2(cos(ang),sin(ang));
  float grad=dot(uv-.5,dir)+.5;float warp;
  float flow=flowField(uv*vec2(u_resolution.x/u_resolution.y,1.)*.55+dir*.5*t,t,warp)*.6;
  vec3 color=pal(grad*.3+t+edge+flow);
  color+=smoothstep(.5,1.4,warp)*.18*vec3(.95,.92,.88);
  color*=.78+.22*smoothstep(1.3,0.,warp);
  float aa=1.5/u_resolution.y;float mask=(1.-smoothstep(-aa,aa,d))*u_fill;
  float rim=smoothstep(-.03,0.,d+flow*.06);color+=rim*rim*rim*.3*vec3(1.,.93,.85);
  vec3 outside=u_bg*1.1+pal(grad*.3+t+flow)*.07*exp(-max(d,0.)*5.);
  vec3 col=mix(outside,color,mask);
  float vig=smoothstep(1.3,.2,length((uv-.5)*vec2(u_resolution.x/u_resolution.y,1.)));col*=mix(.6,1.,vig);
  col+=(hash(p+fract(u_time))-.5)*.04;
  gl_FragColor=vec4(col,1.);
}`;
/* film-leak.glsl — light leaks, grain and dust over an image */
const FILM_FRAG = `precision highp float;
uniform vec2 u_resolution; uniform float u_time; uniform sampler2D u_image; uniform vec2 u_texSize; uniform vec2 u_mouse;
uniform float u_leakIntensity; uniform vec3 u_leakColor1; uniform vec3 u_leakColor2; uniform float u_seed; uniform vec3 u_bg; uniform float u_fit; uniform float u_shift; uniform float u_dark;
float hash21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float hash11(float n){return fract(sin(n*12.9898)*43758.5453123);}
float osc(float x){return .5+.5*sin(x);}
float vnoise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*vnoise(p);p=m*p;a*=.5;}return v;}
vec3 toLinear(vec3 c){return pow(max(c,0.),vec3(2.2));}
vec3 toSRGB(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
float edgeWash(vec2 p,int edge,float reach,float bend){float d=(edge==0)?p.x:(edge==1)?(1.-p.x):(edge==2)?(1.-p.y):p.y;float along=(edge<2)?p.y:p.x;
  d+=sin(along*(2.5+bend*4.)+bend*10.)*.07;return exp(-pow(max(d,0.)/reach,1.5));}
float dustLayer(vec2 frag,float scale,float thresh){vec2 cell=floor(frag/scale);if(hash21(cell+.5)<thresh)return 0.;
  vec2 center=(cell+vec2(hash21(cell+3.1),hash21(cell+5.9)))*scale;float rad=1.+2.*hash21(cell+9.2);vec2 d=frag-center;d.x*=.8+.4*hash21(cell+13.7);
  float dist=length(d)+(fbm(frag*.9+cell*2.)-.5)*rad*.45;return (1.-smoothstep(rad*.6,rad,dist))*(.2+.8*hash21(cell+11.3));}
vec3 leakField(vec2 p,float seed){
  float tx=.65+.55*fbm(p*1.6);vec3 leak=vec3(0.);
  for(int i=0;i<3;i++){
    float b0=seed*19.19+float(i)*7.123;float type=hash11(b0+2.1);float rx=hash11(b0+3.9)+.08*sin(u_time*.21+float(i));
    float rw=hash11(b0+4.5);float rs=hash11(b0+6.7);float ra=hash11(b0+9.4);float strength=.5+hash11(b0+8.2)*.4;
    vec3 c=toLinear(mix(u_leakColor1,u_leakColor2,step(.5,hash11(b0+4.1))));float heat;
    if(type<.6){float a=p.y*(1.8+hash11(b0+5.3)*2.5)+hash11(b0+1.1)*6.28+u_time*.15;float cx=rx+.06*sin(a);float bw=(.06+rw*.18)*mix(1.,.6+.8*osc(a*1.2),.5);
      float dxg=(p.x-cx)/bw;float dxc=(p.x-cx-bw*.22*sin(a*1.5))/(bw*(.18+.22*osc(a*1.8)));
      float hotEnd=(rs<.5)?p.y:1.-p.y;heat=(exp(-dxg*dxg*1.25)*.7+exp(-dxc*dxc)*(.7+.9*osc(a*1.1))*1.3)*(.45+.55*hotEnd);}
    else{int edge=int(min(floor(ra*4.),3.));float reach=.22+rs*.4;heat=edgeWash(p,edge,reach,ra)*.7+edgeWash(p,edge,reach*.4,ra)*1.3;}
    leak+=c*heat*strength*tx;}
  return leak*u_leakIntensity;}
void main(){
  vec2 p=gl_FragCoord.xy/u_resolution;
  float fa=u_resolution.x/u_resolution.y,ta=u_texSize.x/u_texSize.y;
  vec2 sc=(fa>ta)?vec2(1.,ta/fa):vec2(fa/ta,1.);sc*=u_fit;
  vec2 uv=(p-vec2(.5+u_shift,.5))*sc+.5+(u_mouse-.5)*vec2(-.012,.01);uv.y=1.-uv.y;
  vec4 img=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?vec4(0.):texture2D(u_image,uv);
  vec3 base=mix(u_bg,img.rgb*(1.-u_dark),img.a);
  float ab=.008;vec3 leak=vec3(leakField(p+vec2(ab,0.),u_seed).r,leakField(p,u_seed).g,leakField(p-vec2(ab,0.),u_seed).b);
  float lmax=max(max(leak.r,leak.g),leak.b);leak+=vec3(max(lmax-1.,0.))*.8;
  vec3 col=toSRGB(toLinear(base)+leak);
  float dust=dustLayer(gl_FragCoord.xy+floor(u_time*8.)*37.,11.,.965)+dustLayer(gl_FragCoord.xy,19.,.955);col+=vec3(dust)*.35;
  float lum=dot(col,vec3(.299,.587,.114));vec3 g=vec3(hash21(gl_FragCoord.xy+fract(u_time)*61.),hash21(gl_FragCoord.xy+19.3),hash21(gl_FragCoord.xy+47.1));
  g=mix(vec3(dot(g,vec3(.3333))),g,.25)-.5;col+=g*.11*(.5+lum*(1.-lum)*2.);
  float vig=smoothstep(1.3,.3,length((p-.5)*vec2(fa,1.)));col*=mix(.5,1.,vig);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

/* ===== signed distance field from a canvas silhouette (for aurora-shape) ===== */
const INF = 1e20;
function edt1(f, n, d, v, z) { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1; q < n; q++) { let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; } }
function edt(g, W, H) { const N = Math.max(W, H), f = new Float64Array(N), d = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1);
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = g[y * W + x]; edt1(f, H, d, v, z); for (let y = 0; y < H; y++) g[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = g[y * W + x]; edt1(f, W, d, v, z); for (let x = 0; x < W; x++) g[y * W + x] = d[x]; } }
/* draw(ctx, W, H) paints the silhouette in opaque pixels */
function sdfFrom(draw, W = 1024, H = 512, range = 24) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); draw(x, W, H);
  const d = x.getImageData(0, 0, W, H).data, N = W * H, gi = new Float64Array(N), go = new Float64Array(N), px = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) { const ins = d[i * 4 + 3] > 127; gi[i] = ins ? INF : 0; go[i] = ins ? 0 : INF; }
  edt(gi, W, H); edt(go, W, H);
  for (let i = 0; i < N; i++) { const sd = d[i * 4 + 3] > 127 ? Math.sqrt(gi[i]) - .5 : -(Math.sqrt(go[i]) - .5); const v = Math.round(clamp(.5 + sd / (2 * range)) * 255); px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = px[i * 4 + 3] = v; }
  return { px, W, H, range };
}
/* aurora inside big display type — the shape is the headline itself */
function auroraText(canvas, lines, { colors, bg = "#0c0c0b", font = "700 200px Oswald", lh = .9, width = .86 } = {}) {
  let S = null, box = [0, 0, 1];
  const build = () => {
    S = sdfFrom((x, W, H) => {
      x.fillStyle = "#000"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = font;
      const n = lines.length, fs = parseFloat(font.match(/(\d+)px/)[1]);
      lines.forEach((l, i) => { const w = x.measureText(l).width, k = Math.min(1, W * .96 / w); x.save(); x.translate(W / 2, H / 2 + (i - (n - 1) / 2) * fs * lh); x.scale(k, k); x.fillText(l, 0, 0); x.restore(); });
    }, 1024, Math.round(1024 * Math.min(1, lines.length * .34)), 26);
  };
  const run = shaderLoop(canvas, AURA_FRAG, {
    scale: .6,
    init: gl => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { build(); tex(gl, 0, S.px, { w: S.W, h: S.H }); }),
    setUniforms: (gl, u, c) => {
      const w = c.width * width; gl.uniform3f(u.u_box, c.width / 2, c.height / 2, w); gl.uniform1f(u.u_aspect, S.W / S.H);
      gl.uniform1i(u.u_sdf, 0); gl.uniform1f(u.u_range, S.range); gl.uniform1f(u.u_texN, S.W); gl.uniform1f(u.u_fill, 1);
      ["u_c1", "u_c2", "u_c3", "u_c4"].forEach((k, i) => gl.uniform3fv(u[k], hex(colors[i]))); gl.uniform3fv(u.u_bg, hex(bg));
    }
  });
  return run;
}
function aurora(canvas, colors, { speed = .18, angle = 35, dim = .45, scale = .5 } = {}) {
  return shaderLoop(canvas, AURORA_FRAG, { scale, setUniforms: (gl, u) => {
    ["u_c1", "u_c2", "u_c3", "u_c4"].forEach((k, i) => gl.uniform3fv(u[k], hex(colors[i])));
    gl.uniform1f(u.u_speed, speed); gl.uniform1f(u.u_angle, angle); gl.uniform1f(u.u_dim, dim);
  } });
}
function liquid(canvas, { base, cold, warm, hot, seam = .3 }) {
  return shaderLoop(canvas, LIQUID_FRAG, { scale: .5, setUniforms: (gl, u) => {
    gl.uniform3fv(u.u_base, hex(base)); gl.uniform3fv(u.u_cold, hex(cold)); gl.uniform3fv(u.u_warm, hex(warm)); gl.uniform3fv(u.u_hot, hex(hot)); gl.uniform1f(u.u_seam, seam);
  } });
}
/* film-leak over an image — the src must be a data URI (WebGL won't read file:// pixels) */
function film(canvas, src, { c1 = "#ff3b1e", c2 = "#ffb347", intensity = .8, seed = 2, bg = "#0c0c0b", fit = 1, shift = 0, dark = .25 } = {}) {
  let tw = 1, th = 1;
  return shaderLoop(canvas, FILM_FRAG, { scale: .6,
    init: gl => loadImg(src).then(im => { tw = im.naturalWidth; th = im.naturalHeight; tex(gl, 0, im); }),
    setUniforms: (gl, u) => {
      gl.uniform1i(u.u_image, 0); gl.uniform2f(u.u_texSize, tw, th); gl.uniform1f(u.u_leakIntensity, intensity);
      gl.uniform3fv(u.u_leakColor1, hex(c1)); gl.uniform3fv(u.u_leakColor2, hex(c2)); gl.uniform1f(u.u_seed, seed);
      gl.uniform3fv(u.u_bg, hex(bg)); gl.uniform1f(u.u_fit, fit); gl.uniform1f(u.u_shift, shift); gl.uniform1f(u.u_dark, dark);
    } });
}

/* ===== sticker / object pile — the sticker-wall physics, generalised =====
   defs: [{ src | html, w: base width (px), label, die: true|false, k: collider factor }] */
function pile(layer, defs, { count = 12, base = () => clamp(innerWidth * .11, 96, 190), section, kickOnReturn = true, clickSpawn = true, cap = 30, wallTop = false } = {}) {
  const bodies = []; let W = 0, H = 0, z = 10, running = false, spawnI = 0;
  const bounds = () => { W = layer.clientWidth; H = layer.clientHeight; };
  bounds(); addEventListener("resize", bounds);
  const sizes = {};
  async function spawn(def, x, y, o = {}) {
    let w = Math.round(base() * (def.w || 1) * (o.scale || (.88 + Math.random() * .24))), h = w;
    const el = document.createElement("div"); el.className = "pb " + (def.die === false ? "flat" : "die"); el.style.zIndex = ++z;
    if (def.html) { el.innerHTML = `<div class="pbx">${def.html}</div>`; h = Math.round(w * (def.ratio || 1)); }
    else {
      const r = sizes[def.src] || (sizes[def.src] = await loadImg(def.src).then(im => im.naturalHeight / im.naturalWidth).catch(() => 1));
      h = Math.round(w * r); if (h > w * 1.25) { w = Math.round(w * 1.25 * w / h); h = Math.round(w * r); }
      el.innerHTML = `<img src="${def.src}" alt="${def.label || ""}" draggable="false">`;
    }
    if (def.bw) el.style.setProperty("--bw", def.bw + "px");
    el.style.width = w + "px"; el.style.height = h + "px"; layer.appendChild(el);
    const b = { el, def, x, y, vx: o.vx ?? (Math.random() - .5) * 200, vy: o.vy ?? 0, a: o.a ?? (Math.random() - .5) * .8, va: (Math.random() - .5) * 4, w, h, r: Math.min(w, h) * (def.k || .44), drag: false };
    bodies.push(b);
    if (bodies.length > cap) { const old = bodies.shift(); gsap.to(old.el, { scale: 0, autoAlpha: 0, duration: .3, onComplete: () => old.el.remove() }); }
    bindDrag(b); render(b); start(); return b;
  }
  const render = b => b.el.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px,0) rotate(${b.a.toFixed(3)}rad)`;
  function step(dt) {
    const G = 2600, e = .22;
    for (const b of bodies) { if (b.drag) continue; b.vy += G * dt; b.vx *= .999; b.va *= .992; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        const p = bodies[i], q = bodies[j], dx = q.x - p.x, dy = q.y - p.y, rs = p.r + q.r, d2 = dx * dx + dy * dy;
        if (d2 >= rs * rs || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = rs - d, mp = p.drag ? 0 : 1, mq = q.drag ? 0 : 1, tot = mp + mq; if (!tot) continue;
        p.x -= nx * ov * mp / tot; p.y -= ny * ov * mp / tot; q.x += nx * ov * mq / tot; q.y += ny * ov * mq / tot;
        const rvx = q.vx - p.vx, rvy = q.vy - p.vy, vn = rvx * nx + rvy * ny;
        if (vn < 0) { const jn = -(1 + e) * vn / tot; p.vx -= jn * nx * mp; p.vy -= jn * ny * mp; q.vx += jn * nx * mq; q.vy += jn * ny * mq; const vt = rvx * -ny + rvy * nx; p.va -= vt / p.r * .08 * mp; q.va += vt / q.r * .08 * mq; }
      }
      for (const b of bodies) {
        if (b.drag) continue;
        if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * .35; }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .35; }
        if (wallTop && b.y - b.r < 0 && b.vy < 0) { b.y = b.r; b.vy = -b.vy * .3; }
        if (b.y + b.r > H) { b.y = H - b.r; if (b.vy > 0) b.vy = -b.vy * e; b.vx *= .94; b.va = b.va * .7 + (b.vx / b.r) * .3; if (Math.abs(b.vy) < 30) b.vy = 0; }
      }
    }
  }
  let last = 0, raf = 0, visible = true;
  function loop(now) { const dt = Math.min((now - last) / 1000, 1 / 30); last = now; for (let s = 0; s < 4; s++) step(dt / 4); bodies.forEach(render); if (running && visible) raf = requestAnimationFrame(loop); }
  function start() { if (!running && !reduce) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && running) { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(layer);
  function bindDrag(b) {
    let ox = 0, oy = 0, lt = 0, lx = 0, ly = 0;
    b.el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); b.el.setPointerCapture(e.pointerId); const r = layer.getBoundingClientRect(); ox = e.clientX - r.left - b.x; oy = e.clientY - r.top - b.y; lt = performance.now(); lx = b.x; ly = b.y; b.drag = true; b.vx = b.vy = 0; b.el.classList.add("drag"); b.el.style.zIndex = ++z; start(); });
    b.el.addEventListener("pointermove", e => { if (!b.drag) return; const r = layer.getBoundingClientRect(), now = performance.now(), dt = Math.max((now - lt) / 1000, 1 / 240);
      const nx = clamp(e.clientX - r.left - ox, b.r, W - b.r), ny = clamp(e.clientY - r.top - oy, -H, H - b.r);
      b.vx = b.vx * .5 + (nx - lx) / dt * .5; b.vy = b.vy * .5 + (ny - ly) / dt * .5; b.va = b.vx / 900; b.x = nx; b.y = ny; lx = nx; ly = ny; lt = now; if (reduce) render(b); });
    const up = () => { if (!b.drag) return; b.drag = false; b.el.classList.remove("drag"); b.vx = clamp(b.vx, -3200, 3200); b.vy = clamp(b.vy, -3200, 3200); if (b.def.onTap && Math.hypot(b.x - lx, b.y - ly) < 2) b.def.onTap(b); };
    b.el.addEventListener("pointerup", up); b.el.addEventListener("pointercancel", up);
  }
  if (clickSpawn) layer.addEventListener("click", e => { if (e.target !== layer) return; const r = layer.getBoundingClientRect(); spawn(defs[spawnI++ % defs.length], e.clientX - r.left, e.clientY - r.top, { vy: -500, vx: (Math.random() - .5) * 400 }); });
  const n = innerWidth < 700 ? Math.ceil(count * .6) : innerWidth < 1100 ? Math.ceil(count * .8) : count;
  const ready = (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => new Promise(res => {
    for (let i = 0; i < n; i++) { const def = defs[i % defs.length]; spawnI = i + 1; const x = W * (.08 + .84 * ((i * .618) % 1));
      setTimeout(() => { spawn(def, x, -160 - Math.random() * 200, { vy: 200 + Math.random() * 300 }); if (i === n - 1) res(); }, reduce ? 0 : 450 + i * 130); }
    if (reduce) setTimeout(() => { for (let k = 0; k < 900; k++) step(1 / 240); bodies.forEach(render); }, 700);
  }));
  const kick = (f = 1) => { bodies.forEach(b => { b.vy -= (500 + Math.random() * 700) * f; b.vx += (Math.random() - .5) * 600 * f; b.va += (Math.random() - .5) * 6 * f; }); start(); };
  if (kickOnReturn && section) ScrollTrigger.create({ trigger: section, start: "top top", end: "bottom 30%", onEnterBack: () => kick() });
  return { spawn, bodies, kick, ready, step, render: () => bodies.forEach(render) };
}

/* ===== boot ===== */
smooth(); header(); footer(); switcher(); links();
let hidden = false;
if (lenis) lenis.on("scroll", ({ direction, scroll }) => { const h = $(".sh"); if (!h || body.dataset.keepHeader) return; const hide = direction > 0 && scroll > innerHeight * .9; if (hide !== hidden) { hidden = hide; h.classList.toggle("hide", hide); } });
addEventListener("load", () => ScrollTrigger.refresh());

window.WC = { $, $$, clamp, lerp, reduce, desktop, fine, PM, ARW, EXT, PAGES, EXTERNAL, inquiry, href, get lenis() { return lenis; },
  heroIntro, rise, split, splitReveal, magnets, count, loupe, makeGL, tex, shaderLoop, hex, loadImg, mouse,
  LIQUID_FRAG, AURORA_FRAG, AURA_FRAG, FILM_FRAG, sdfFrom, auroraText, aurora, liquid, film, pile };
})();
