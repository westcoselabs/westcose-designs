/* Shared runtime for the Illustration landing concepts 01–03 (WestCose Designs prototypes).
   Needs gsap, ScrollTrigger, Lenis and assets/mnt.js loaded first. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = matchMedia("(min-width: 981px)");
const M = window.WC_MNT || {};
const PM = "../../content/proof-media/illustration/mnt/";
gsap.registerPlugin(ScrollTrigger);

/* inquiry links: real route on the site, email when opened from disk */
const MAIL = "mailto:hello@westcosedesigns.com?subject=" + encodeURIComponent("Illustration commission — WestCose Designs");
if (location.protocol === "file:") $$("[data-inquiry]").forEach(a => a.href = MAIL);

/* smooth scroll */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
  const t = $(a.getAttribute("href")); if (!t) return;
  e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.4 }) : t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}));

const imgs = {};
const loadSrc = src => imgs[src] || (imgs[src] = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }));
const load = k => loadSrc(M[k].src);
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

/* ===== Golfing Bear geometry =====
   Final art units = mnt-golf.webp (1252 × 1600); the -full export is 1.5×.
   The linework and character-color exports share one crop of the Illustrator artboard (1196 × 1600).
   REG maps that crop onto Final.png: fitted on the bear head, gloves, club and trousers (the trailing shoe was redrawn in the final). */
const FW = 1252, FH = 1600;
const REG = { sx: .835625, sy: .856875, rot: -.7162, tx: 125, ty: -28.5, w: 1196, h: 1600 };
function placeReg(el) {
  Object.assign(el.style, { position: "absolute", left: REG.tx / FW * 100 + "%", top: REG.ty / FH * 100 + "%", width: REG.w * REG.sx / FW * 100 + "%", height: REG.h * REG.sy / FH * 100 + "%", transformOrigin: "0 0", transform: `rotate(${REG.rot}deg)` });
}
/* the shirt-back placement inside the apparel mockup (Mock ups.ai page 1, 1600 × 1600 export), measured by matching the art */
const TEE = { W: 1600, H: 1600, art: { x: 963, y: 111, w: 300, h: 384 }, back: { x: 800, y: 0, w: 640, h: 800 } };
/* the six elements the composition combines (final units) */
const PARTS = [
  { id: "bear", name: "Bear mascot", note: "MNT’s bear head, in gold with halftone shading", e: [462, 358, 196, 178], crop: [272, 178, 380, 360] },
  { id: "swing", name: "Golf swing", note: "A full follow-through, club wrapped behind the head", e: [470, 150, 410, 120], crop: [390, 70, 520, 560] },
  { id: "sun", name: "Setting sun", note: "A red disc cut by cream cloud streaks", e: [443, 533, 372, 330], crop: [50, 395, 350, 310] },
  { id: "pines", name: "Pine trees", note: "Two pines, layered needle shapes in several greens", e: [1012, 470, 236, 486], crop: [790, 50, 455, 650] },
  { id: "green", name: "Floating green", note: "A green on an island of turf, flag and ball in play", e: [600, 1010, 596, 300], crop: [150, 560, 430, 360] },
  { id: "drips", name: "Paint drips", note: "The island melts into drips — a streetwear edge", e: [620, 1440, 566, 150], crop: [80, 1225, 600, 375] }
];
/* close crops for reading line weight (final units) */
const DETAILS = [ // notes: [x, y (fractions of the crop), text]
  { id: "head", name: "Bear head", crop: [330, 200, 320, 320], notes: [[.07, .6, "A heavier contour holds the head’s silhouette"], [.8, .45, "Halftone dots carry the shadow side as solid ink"], [.36, .68, "Tapered strokes set the brow and the expression"]] },
  { id: "shoe", name: "Lead shoe", crop: [400, 980, 300, 300], notes: [[.12, .3, "The same heavy contour wraps the shoe"], [.42, .33, "Tapered strokes draw the laces"], [.33, .6, "Shadows are flat shapes with no outline"]] },
  { id: "pine", name: "Pine needles", crop: [880, 280, 280, 280], notes: [[.55, .42, "Needle clusters layered in several greens"], [.3, .22, "Interior shapes carry no outline"], [.14, .86, "Near-black underneath reads as depth"]] },
  { id: "grip", name: "Gloves & grip", crop: [620, 70, 260, 260], notes: [[.25, .33, "A gold glove over a white one"], [.12, .05, "A light gray keyline rings the whole composition"], [.6, .28, "Contours thin out inside the fingers"]] }
];

/* show a region (source pixels) of an image as an element's background */
function setCrop(el, url, W, H, x, y, w, h) {
  el.style.backgroundImage = `url("${url}")`;
  el.style.backgroundSize = `${W / w * 100}% ${H / h * 100}%`;
  el.style.backgroundPosition = `${w === W ? 0 : x / (W - w) * 100}% ${h === H ? 0 : y / (H - h) * 100}%`;
  el.style.backgroundRepeat = "no-repeat";
}
const finalCrop = (el, [x, y, w, h], full = true) => setCrop(el, PM + (full ? "mnt-golf-full.webp" : "mnt-golf.webp"), FW, FH, x, y, w, h);

/* ===== pixel helpers ===== */
function pixels(im, S) { // draw an image at a max dimension and read it back
  const k = S ? S / Math.max(im.naturalWidth, im.naturalHeight) : 1, W = Math.round(im.naturalWidth * k), H = Math.round(im.naturalHeight * k);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H);
  return { c, x, W, H, id: x.getImageData(0, 0, W, H) };
}
/* white paper → transparent: flood from the border over near-white pixels, so whites inside the outlines survive */
function cutWhite(key, S = 1200, thr = .86) {
  return load(key).then(im => {
    const { c, x, W, H, id } = pixels(im, S), d = id.data, N = W * H, bg = new Uint8Array(N), q = new Int32Array(N);
    const white = i => Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) / 255 > thr;
    let h = 0, t = 0;
    const push = i => { if (!bg[i] && white(i)) { bg[i] = 1; q[t++] = i; } };
    for (let X = 0; X < W; X++) { push(X); push((H - 1) * W + X); }
    for (let Y = 0; Y < H; Y++) { push(Y * W); push(Y * W + W - 1); }
    while (h < t) { const i = q[h++], X = i % W; if (X > 0) push(i - 1); if (X < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < N - W) push(i + W); }
    for (let i = 0; i < N; i++) if (bg[i]) d[i * 4 + 3] = 0;
    x.putImageData(id, 0, 0); return { url: c.toDataURL("image/png"), canvas: c, mask: bg, W, H };
  });
}
/* linework as ink only: alpha from darkness */
function inkOnly(key, S = 1600, color = [12, 12, 11]) {
  return load(key).then(im => {
    const { c, x, id } = pixels(im, S), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const l = (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255; d[i + 3] = Math.round(clamp((1 - l) * 1.25) * 255); d[i] = color[0]; d[i + 1] = color[1]; d[i + 2] = color[2]; }
    x.putImageData(id, 0, 0); return c.toDataURL("image/png");
  });
}
/* split the final into colour families — every opaque pixel lands on exactly one plate, so the stack rebuilds the art exactly */
const PLATES = [
  { id: "key", name: "Key line", ink: "#0c0c0b", test: (h, s, v) => v < .2 },
  { id: "red", name: "Sun red", ink: "#e71d26", test: (h, s, v) => s > .45 && (h < 14 || h > 335) },
  { id: "gold", name: "Bear gold", ink: "#ffb838", test: (h, s, v) => s > .42 && h >= 14 && h < 52 && v > .62 },
  { id: "earth", name: "Soil brown", ink: "#8a6a3e", test: (h, s, v) => s > .2 && h >= 14 && h < 52 },
  { id: "green", name: "Greens", ink: "#578d22", test: (h, s, v) => s > .14 && h >= 52 && h < 190 },
  { id: "neutral", name: "Grays & cream", ink: "#c9c9c9", test: () => true }
];
function hsv(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, s = mx ? d / mx : 0;
  let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, s, mx];
}
function splitPlates(S = 1100, defs = PLATES) {
  return load("golf").then(im => {
    const { c, x, W, H, id } = pixels(im, S), src = id.data, outs = defs.map(() => new ImageData(W, H)), cover = defs.map(() => 0);
    const under = new ImageData(W, H);
    for (let i = 0; i < src.length; i += 4) {
      const a = src[i + 3]; if (!a) continue;
      const [h, s, v] = hsv(src[i] / 255, src[i + 1] / 255, src[i + 2] / 255);
      const k = defs.findIndex(p => p.test(h, s, v)); const o = outs[k].data;
      o[i] = src[i]; o[i + 1] = src[i + 1]; o[i + 2] = src[i + 2]; o[i + 3] = a; cover[k]++;
      if (k !== 0) { const u = under.data; u[i] = u[i + 1] = u[i + 2] = 250; u[i + 3] = a; } // white underbase everywhere ink isn't the key black
    }
    const urls = outs.map(d => { x.clearRect(0, 0, W, H); x.putImageData(d, 0, 0); return c.toDataURL("image/png"); });
    x.clearRect(0, 0, W, H); x.putImageData(under, 0, 0);
    const total = cover.reduce((a, b) => a + b, 0);
    return { urls, underbase: c.toDataURL("image/png"), share: cover.map(n => n / total) };
  });
}

/* ===== signed distance field (Felzenszwalb–Huttenlocher EDT), positive inside, in texels ===== */
const INF = 1e20;
function edt1(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
function edt(g, S) {
  const f = new Float64Array(S), d = new Float64Array(S), v = new Int32Array(S), z = new Float64Array(S + 1);
  for (let x = 0; x < S; x++) { for (let y = 0; y < S; y++) f[y] = g[y * S + x]; edt1(f, S, d, v, z); for (let y = 0; y < S; y++) g[y * S + x] = d[y]; }
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) f[x] = g[y * S + x]; edt1(f, S, d, v, z); for (let x = 0; x < S; x++) g[y * S + x] = d[x]; }
}
/* SDF of the final's silhouette in a square texture, packed to 8 bits */
function silhouetteSDF(S = 512, pad = .08, range = 28) {
  return load("golf").then(im => {
    const c = document.createElement("canvas"); c.width = c.height = S;
    const x = c.getContext("2d", { willReadFrequently: true });
    const box = S * (1 - 2 * pad), k = Math.min(box / im.naturalWidth, box / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    x.drawImage(im, (S - w) / 2, (S - h) / 2, w, h);
    const d = x.getImageData(0, 0, S, S).data, N = S * S, gi = new Float64Array(N), go = new Float64Array(N), px = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) { const ins = d[i * 4 + 3] > 127; gi[i] = ins ? INF : 0; go[i] = ins ? 0 : INF; }
    edt(gi, S); edt(go, S);
    for (let i = 0; i < N; i++) { const sd = d[i * 4 + 3] > 127 ? Math.sqrt(gi[i]) - .5 : -(Math.sqrt(go[i]) - .5); const v = Math.round(clamp(.5 + sd / (2 * range)) * 255); px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = px[i * 4 + 3] = v; }
    return { px, S, range, aspect: w / h };
  });
}

/* ===== WebGL helpers ===== */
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
function tex(gl, unit, src, { w, h, filter = "LINEAR", repeat = false } = {}) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl[filter]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl[filter]);
  const wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
  if (src instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  return t;
}
/* full-screen shader that only runs while its canvas is on screen */
function shaderLoop(canvas, frag, { scale = .5, setUniforms, init, glOpts } = {}) {
  const G = makeGL(canvas, frag, glOpts); if (!G) return null;
  const { gl, u } = G; let vis = false, raf = 0, ready = !init; const t0 = performance.now();
  const size = () => { const s = Math.min(devicePixelRatio, 1.5) * scale; canvas.width = Math.max(1, Math.round(canvas.clientWidth * s)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * s)); gl.viewport(0, 0, canvas.width, canvas.height); };
  size(); addEventListener("resize", size);
  const frame = () => {
    if (!ready) return;
    u.u_resolution && gl.uniform2f(u.u_resolution, canvas.width, canvas.height); u.u_time && gl.uniform1f(u.u_time, reduce ? 6 : (performance.now() - t0) / 1000);
    setUniforms && setUniforms(gl, u, canvas);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (vis && !reduce) raf = requestAnimationFrame(frame);
  };
  if (init) Promise.resolve(init(gl, u)).then(() => { ready = true; if (vis) { cancelAnimationFrame(raf); frame(); } });
  new IntersectionObserver(([en]) => { vis = en.isIntersecting; cancelAnimationFrame(raf); if (vis) frame(); }).observe(canvas);
  return { gl, u, redraw: () => { if (!vis || reduce) frame(); } };
}

/* ===== shaders from design/ ===== */
/* hero-liquid-field.glsl — domain-warped fbm with a glowing seam; colours passed in */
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
/* film-leak.glsl — light leaks, grain, dust and scratches over an image (WebGL1: texture size passed in) */
const FILM_FRAG = `precision highp float;
uniform vec2 u_resolution; uniform float u_time; uniform sampler2D u_image; uniform vec2 u_texSize; uniform vec2 u_mouse;
uniform float u_leakIntensity; uniform vec3 u_leakColor1; uniform vec3 u_leakColor2; uniform float u_seed; uniform vec3 u_bg; uniform float u_fit; uniform float u_shift;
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
  float tex=.65+.55*fbm(p*1.6);vec3 leak=vec3(0.);
  for(int i=0;i<3;i++){
    float b0=seed*19.19+float(i)*7.123;float type=hash11(b0+2.1);float rx=hash11(b0+3.9)+.08*sin(u_time*.21+float(i));
    float rw=hash11(b0+4.5);float rs=hash11(b0+6.7);float ra=hash11(b0+9.4);float strength=.5+hash11(b0+8.2)*.4;
    vec3 c=toLinear(mix(u_leakColor1,u_leakColor2,step(.5,hash11(b0+4.1))));float heat;
    if(type<.6){float a=p.y*(1.8+hash11(b0+5.3)*2.5)+hash11(b0+1.1)*6.28+u_time*.15;float cx=rx+.06*sin(a);float bw=(.06+rw*.18)*mix(1.,.6+.8*osc(a*1.2),.5);
      float dxg=(p.x-cx)/bw;float dxc=(p.x-cx-bw*.22*sin(a*1.5))/(bw*(.18+.22*osc(a*1.8)));
      float hotEnd=(rs<.5)?p.y:1.-p.y;heat=(exp(-dxg*dxg*1.25)*.7+exp(-dxc*dxc)*(.7+.9*osc(a*1.1))*1.3)*(.45+.55*hotEnd);}
    else{int edge=int(min(floor(ra*4.),3.));float reach=.22+rs*.4;heat=edgeWash(p,edge,reach,ra)*.7+edgeWash(p,edge,reach*.4,ra)*1.3;}
    leak+=c*heat*strength*tex;}
  return leak*u_leakIntensity;}
void main(){
  vec2 p=gl_FragCoord.xy/u_resolution;
  float fa=u_resolution.x/u_resolution.y,ta=u_texSize.x/u_texSize.y;
  vec2 sc=(fa>ta)?vec2(fa/ta,1.):vec2(1.,ta/fa);sc/=u_fit;
  vec2 uv=(p-vec2(.5+u_shift,.5))*sc+.5+(u_mouse-.5)*vec2(-.012,.01);uv.y=1.-uv.y;
  vec4 img=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?vec4(0.):texture2D(u_image,uv);
  vec3 base=mix(u_bg,img.rgb,img.a);
  float ab=.008;vec3 leak=vec3(leakField(p+vec2(ab,0.),u_seed).r,leakField(p,u_seed).g,leakField(p-vec2(ab,0.),u_seed).b);
  float lmax=max(max(leak.r,leak.g),leak.b);leak+=vec3(max(lmax-1.,0.))*.8;
  vec3 col=toSRGB(toLinear(base)+leak);
  float dust=dustLayer(gl_FragCoord.xy+floor(u_time*8.)*37.,11.,.965)+dustLayer(gl_FragCoord.xy,19.,.955);col+=vec3(dust)*.35;
  float lum=dot(col,vec3(.299,.587,.114));vec3 g=vec3(hash21(gl_FragCoord.xy+fract(u_time)*61.),hash21(gl_FragCoord.xy+19.3),hash21(gl_FragCoord.xy+47.1));
  g=mix(vec3(dot(g,vec3(.3333))),g,.25)-.5;col+=g*.11*(.5+lum*(1.-lum)*2.);
  float vig=smoothstep(1.3,.3,length((p-.5)*vec2(fa,1.)));col*=mix(.55,1.,vig);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
/* aurora-shape.glsl — flowing aurora inside a shape's distance field */
const AURA_FRAG = `precision highp float;
uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse; uniform sampler2D u_sdf; uniform float u_range; uniform float u_texN;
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
  vec2 b=(p-(u_box.xy-u_box.z*.5))/u_box.z;float k=u_box.z/u_texN;float t=u_time*.2;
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
  vec3 outside=u_bg*1.15+pal(grad*.3+t+flow)*.07*exp(-max(d,0.)*5.);
  vec3 col=mix(outside,color,mask);
  float vig=smoothstep(1.3,.2,length((uv-.5)*vec2(u_resolution.x/u_resolution.y,1.)));col*=mix(.55,1.,vig);
  col+=(hash(p+fract(u_time))-.5)*.04;
  gl_FragColor=vec4(col,1.);
}`;

/* ===== loupe: hover any [data-loupe] element to read it up close =====
   data-crop="x,y,w,h,W,H": the element shows that crop of a W×H source */
function loupe() {
  const lp = $("#loupe"); if (!lp) return; let on = null; const Z = 2.6, D = 250;
  const lab = lp.querySelector("b");
  document.addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest("[data-loupe]");
    if (!el || e.pointerType === "touch") { if (on) { lp.classList.remove("on"); on = null; } return; }
    if (on !== el) { on = el; lp.style.backgroundImage = `url("${el.dataset.loupe}")`; lp.style.backgroundColor = el.dataset.loupeBg || "#fff"; lp.classList.add("on"); if (lab) lab.textContent = el.dataset.loupeLabel || ""; }
    const r = el.getBoundingClientRect();
    let x = e.clientX - r.left, y = e.clientY - r.top, bw = r.width, bh = r.height, ox = 0, oy = 0;
    if (el.dataset.crop) {
      const [cx, cy, cw, ch, SW, SH] = el.dataset.crop.split(",").map(Number), sx = r.width / cw, sy = r.height / ch;
      bw = SW * sx; bh = SH * sy; ox = cx * sx; oy = cy * sy;
    }
    lp.style.left = e.clientX + "px"; lp.style.top = e.clientY + "px";
    lp.style.backgroundSize = `${bw * Z}px ${bh * Z}px`;
    lp.style.backgroundPosition = `${-((x + ox) * Z - D / 2)}px ${-((y + oy) * Z - D / 2)}px`;
  }, { passive: true });
  addEventListener("scroll", () => { if (on) { lp.classList.remove("on"); on = null; } }, { passive: true });
}

/* ===== small shared behaviours ===== */
function heroIntro(scope) {
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (reduce) return;
    gsap.from($$(".h1 .ln>span", scope), { yPercent: 110, duration: 1.3, stagger: .1, ease: "expo.out", delay: .2 });
    gsap.from($$("[data-intro]", scope), { y: 20, autoAlpha: 0, duration: 1, stagger: .08, ease: "power3.out", delay: .55 });
  });
}
function navSpy() {
  const links = $$(".hd nav a");
  links.forEach(a => { const t = $(a.getAttribute("href")); if (t) ScrollTrigger.create({ trigger: t, start: "top 45%", end: "bottom 45%", onToggle: s => a.classList.toggle("on", s.isActive) }); });
}
function magnets(sel = ".btn") {
  if (reduce || !matchMedia("(hover:hover)").matches) return;
  $$(sel).forEach(b => {
    const x = gsap.quickTo(b, "x", { duration: .5, ease: "power3" }), y = gsap.quickTo(b, "y", { duration: .5, ease: "power3" });
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .18); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener("pointerleave", () => { x(0); y(0); });
  });
}
function rise(sel = "[data-rise]") {
  if (reduce) return;
  $$(sel).forEach(el => gsap.from(el.children.length && el.dataset.rise === "kids" ? el.children : el, { y: 46, autoAlpha: 0, duration: 1, stagger: .07, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 84%" } }));
}
/* draw an SVG's strokes in, scrubbed by scroll or played once */
function drawStrokes(svg, opts = {}) {
  const ps = $$(opts.sel || "path,line,circle,ellipse,polyline,rect", svg); delete opts.sel;
  ps.forEach(p => { const l = p.getTotalLength ? p.getTotalLength() : 1000; p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
  return gsap.to(ps, Object.assign({ strokeDashoffset: 0, stagger: .08, duration: 1.2, ease: "power2.inOut" }, opts));
}

window.WC = { $, $$, clamp, lerp, reduce, desktop, M, PM, lenis, loadSrc, load, hex, FW, FH, REG, placeReg, TEE, PARTS, DETAILS, setCrop, finalCrop, pixels, cutWhite, inkOnly, PLATES, splitPlates, silhouetteSDF, makeGL, tex, shaderLoop, LIQUID_FRAG, FILM_FRAG, AURA_FRAG, loupe, heroIntro, navSpy, magnets, rise, drawStrokes };
})();
