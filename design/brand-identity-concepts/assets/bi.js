/* Shared runtime for the Brand Identity landing concepts 01–03 (WestCose Designs prototypes).
   Needs gsap, ScrollTrigger, Lenis and assets/lafferty.js loaded first. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = matchMedia("(min-width: 981px)");
const LD = window.WC_KIT || window.WC_LD || {}; // concepts 04–06 load WestCose's own kit (westcose.js)
const PM = "../../content/proof-media/logo-design/lafferty-daniels/";
const IMG = "../images/logo-service/";
gsap.registerPlugin(ScrollTrigger);

/* inquiry links: real route on the site, email when opened from disk */
const MAIL = "mailto:hello@westcosedesigns.com?subject=" + encodeURIComponent("Brand kit — WestCose Designs");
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
const loadLD = k => loadSrc(LD[k].src);
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
/* show a region (source pixels) of an image as an element's background */
function setCrop(el, url, W, H, x, y, w, h) {
  el.style.backgroundImage = `url("${url}")`;
  el.style.backgroundSize = `${W / w * 100}% ${H / h * 100}%`;
  el.style.backgroundPosition = `${x / (W - w) * 100}% ${y / (H - h) * 100}%`;
  el.style.backgroundRepeat = "no-repeat";
}

/* ===== how much of each pixel belongs to a mark (white fills of the flag and patch count as holes) ===== */
function coverage(key, r, g, b, a) {
  if (key === "flag" || key === "emblem") {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), white = clamp((mn - .72) / .18) * clamp(1 - (mx - mn) * 6);
    return a * (1 - white);
  }
  return a;
}
function raster(key, S, pad) {
  return loadLD(key).then(im => {
    const c = document.createElement("canvas"); c.width = c.height = S;
    const x = c.getContext("2d", { willReadFrequently: true });
    const box = S * (1 - 2 * pad), k = Math.min(box / im.naturalWidth, box / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    x.drawImage(im, (S - w) / 2, (S - h) / 2, w, h);
    return { c, x, d: x.getImageData(0, 0, S, S).data };
  });
}
/* white-on-transparent mask of a mark, for one-colour treatments via CSS mask */
const masks = {};
function inkMask(key, S = 700) {
  return masks[key] || (masks[key] = loadLD(key).then(im => {
    const k = S / Math.max(im.naturalWidth, im.naturalHeight), W = Math.round(im.naturalWidth * k), H = Math.round(im.naturalHeight * k);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H);
    const id = x.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const a = coverage(key, d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, d[i + 3] / 255); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * 255); }
    x.putImageData(id, 0, 0); return c.toDataURL("image/png");
  }));
}
function applyMasks(root = document) {
  $$("[data-ink]", root).forEach(el => inkMask(el.dataset.ink).then(u => el.style.setProperty("--mask", `url("${u}")`)));
}

/* ===== signed distance fields (Felzenszwalb–Huttenlocher EDT), positive inside, in texels ===== */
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
const sdfs = {};
function sdf(key, S = 512, pad = .1) {
  const id = key + S + pad;
  return sdfs[id] || (sdfs[id] = raster(key, S, pad).then(({ d }) => {
    const N = S * S, inside = new Uint8Array(N), gi = new Float64Array(N), go = new Float64Array(N), out = new Float32Array(N);
    for (let i = 0; i < N; i++) { inside[i] = coverage(key, d[i * 4] / 255, d[i * 4 + 1] / 255, d[i * 4 + 2] / 255, d[i * 4 + 3] / 255) > .5 ? 1 : 0; gi[i] = inside[i] ? INF : 0; go[i] = inside[i] ? 0 : INF; }
    edt(gi, S); edt(go, S);
    for (let i = 0; i < N; i++) out[i] = inside[i] ? Math.sqrt(gi[i]) - .5 : -(Math.sqrt(go[i]) - .5);
    return out;
  }));
}
/* up to four fields packed into the RGBA channels of one texture */
function packSDF(fields, S, range) {
  const px = new Uint8Array(S * S * 4);
  for (let i = 0; i < S * S; i++) for (let c = 0; c < 4; c++) px[i * 4 + c] = fields[c] ? Math.round(clamp(.5 + fields[c][i] / (2 * range)) * 255) : 0;
  return px;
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
function texFrom(gl, src, { repeat = false } = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return t;
}
/* full-screen shader that only runs while its canvas is on screen */
function shaderLoop(canvas, frag, { scale = .5, setUniforms, init } = {}) {
  const G = makeGL(canvas, frag); if (!G) return;
  const { gl, u } = G; let vis = false, raf = 0; const t0 = performance.now();
  const size = () => { const s = Math.min(devicePixelRatio, 1.5) * scale; canvas.width = Math.max(1, Math.round(canvas.clientWidth * s)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * s)); gl.viewport(0, 0, canvas.width, canvas.height); };
  size(); addEventListener("resize", size);
  init && init(gl, u);
  const frame = () => {
    gl.uniform2f(u.u_resolution, canvas.width, canvas.height); gl.uniform1f(u.u_time, reduce ? 6 : (performance.now() - t0) / 1000);
    setUniforms && setUniforms(gl, u, canvas);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (vis && !reduce) raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(([en]) => { vis = en.isIntersecting; cancelAnimationFrame(raf); if (vis) frame(); }).observe(canvas);
  return G;
}

/* ===== shape shaders: the marks as live material (design/mercury-shape.glsl, design/aurora-shape.glsl) ===== */
const SHAPE_HEAD = `precision highp float;
uniform vec2 u_res; uniform float u_dpr; uniform sampler2D u_sdf; uniform vec4 u_w; uniform vec3 u_box;
uniform float u_range; uniform float u_texN; uniform float u_time; uniform float u_melt;
uniform vec2 u_mouse; uniform vec4 u_rip; uniform vec3 u_c1; uniform vec3 u_c2; uniform vec3 u_c3; uniform vec3 u_c4;
uniform vec3 u_ink; uniform vec3 u_bg; uniform float u_flat; uniform float u_fill; uniform float u_glow;
float sdT(vec2 b){vec2 t=vec2(b.x,1.-b.y);if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)return -u_range;return (dot(texture2D(u_sdf,t),u_w)-.5)*2.*u_range;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 boxUV(vec2 p){return (p-(u_box.xy-u_box.z*.5))/u_box.z;}
float meltAt(vec2 b,float t){return u_melt*(sin(b.x*23.+t*3.)*sin(b.y*19.-t*2.4)+.6*sin((b.x+b.y)*31.-t*4.))*u_range*.32;}
`;
const MERC_FRAG = SHAPE_HEAD + `
float field(vec2 p,float t){vec2 q=p*1.8;vec2 acc=vec2(0.);
  for(int i=0;i<4;i++){float fi=float(i)+2.;q+=.48*sin(length(q)*1.4*fi-t+acc)/fi;acc.x+=cos(fi+acc.y*.7+q.x*1.6+t);acc.y+=sin(q.y*(fi+.5)+acc.x+t);}
  float ph=length(q+acc.yx*.25)*1.6;return clamp(.5+.5*sin(ph)+.16*sin(ph*2.3+1.7),0.,1.);}
vec3 pal(float v){float x=clamp(v,0.,1.)*3.;float s=min(floor(x),2.);float t=x-s;t=t*t*(3.-2.*t);
  if(s>=2.)return mix(u_c3,u_c4,t);if(s>=1.)return mix(u_c2,u_c3,t);return mix(u_c1,u_c2,t);}
void main(){
  vec2 p=gl_FragCoord.xy;float t=u_time*.45;
  vec2 rv=p-u_rip.xy;float rd=length(rv);
  float wave=u_rip.w*sin(rd/(16.*u_dpr)-u_rip.z*11.)*exp(-u_rip.z*1.7)*exp(-rd/(260.*u_dpr))*smoothstep(u_rip.z*900.*u_dpr+40.,u_rip.z*900.*u_dpr-120.,rd);
  vec2 q=p+(rd>.5?rv/rd:vec2(0.))*wave*16.*u_dpr;
  vec2 b=boxUV(q);float k=u_box.z/u_texN;
  float d=sdT(b)+meltAt(b,t);float dpx=d*k;
  vec2 uv=p/u_res;vec2 sp=(uv-.5)*2.;sp.x*=u_res.x/u_res.y;
  vec2 mo=(u_mouse/u_res-.5)*2.;
  float sh=sdT(b+vec2(-mo.x*.012,-.028))*k;
  vec3 bg=u_bg*(1.-smoothstep(-46.*u_dpr,8.*u_dpr,sh)*.55*(1.-u_flat));
  float near=exp(-max(-dpx,0.)/(70.*u_dpr))*(1.-u_flat)*u_glow;
  if(near>.02)bg+=pal(field(sp*.6,t*.6))*.07*near;
  if(dpx<-1.5||u_fill<.001){gl_FragColor=vec4(bg+(hash(p+fract(u_time)*91.7)-.5)*.03,1.);return;}
  float e=1.6/u_texN;
  vec2 g=vec2(sdT(b+vec2(e,0.))-sdT(b-vec2(e,0.)),sdT(b+vec2(0.,e))-sdT(b-vec2(0.,e)));
  float gl=length(g);vec2 inward=gl>1e-4?g/gl:vec2(0.);
  float reach=max(u_box.z*.034,1.);float depth=max(dpx,0.);
  float lat=exp(-depth/reach)*.985;
  vec3 N=normalize(vec3(-inward*lat,sqrt(max(1.-lat*lat,0.))));
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  float v=field(sp*.85+R.xy*.62+mo*.28,t);
  float rim=1.-smoothstep(0.,reach*.45,depth);v=mix(v,1.,rim*rim*.55);
  vec3 merc=pal(v);
  vec3 L=normalize(vec3(mo.x*1.2,mo.y*1.2,1.));
  merc+=pow(max(dot(reflect(-L,N),vec3(0.,0.,1.)),0.),42.)*.55;
  merc+=pow(1.-N.z,2.)*.08;
  vec3 inC=mix(merc,u_ink,u_flat);
  float a=smoothstep(-1.,1.,dpx)*u_fill;
  vec3 col=mix(bg,inC,a);
  col+=(hash(p+fract(u_time)*91.7)-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`;
const AURA_FRAG = SHAPE_HEAD + `
float octave(vec2 p,float t){float v=sin(p.x*3.+t);v+=sin(p.y*3.7-t*.8);v+=sin((p.x+p.y)*2.3+t*.6);v+=sin(length(p-.5)*6.-t);return v*.25;}
float fbm(vec2 p,float t){float v=0.,a=.65;for(int i=0;i<3;i++){v+=octave(p,t)*a;p*=2.;t*=1.2;a*=.5;}return v;}
float flowField(vec2 p,float t,out float warp){vec2 q=vec2(fbm(p,t),fbm(p+vec2(5.2,1.3),t));vec2 r=vec2(fbm(p+1.8*q+vec2(1.7,9.2),t*.6),fbm(p+1.8*q+vec2(8.3,2.8),t*.6));warp=length(r);return fbm(p+2.*r,t);}
float ease(float x){return x*x*x*(x*(x*6.-15.)+10.);}
vec3 pal(float t){float s=fract(t)*4.;float f=ease(fract(s));if(s<1.)return mix(u_c1,u_c2,f);if(s<2.)return mix(u_c2,u_c3,f);if(s<3.)return mix(u_c3,u_c4,f);return mix(u_c4,u_c1,f);}
void main(){
  vec2 p=gl_FragCoord.xy;vec2 uv=p/u_res;
  vec2 b=boxUV(p);float k=u_box.z/u_texN;float t=u_time*.2;
  float dpx=(sdT(b)+meltAt(b,t))*k;float d=-dpx/u_res.y;
  float edge=sign(d)*(1.-exp(-abs(d)/.1))*1.3;
  float ang=radians(35.+(u_mouse.x/u_res.x-.5)*70.);vec2 dir=vec2(cos(ang),sin(ang));
  float grad=dot(uv-.5,dir)+.5;float warp;
  float flow=flowField(uv*vec2(u_res.x/u_res.y,1.)*.55+dir*.5*t,t,warp)*.6;
  vec3 color=pal(grad*.3+t+edge+flow);
  color+=smoothstep(.5,1.4,warp)*.18*vec3(.95,.92,.88);
  color*=.78+.22*smoothstep(1.3,0.,warp);
  float aa=1.5/u_res.y;float mask=(1.-smoothstep(-aa,aa,d))*u_fill;
  float rim=smoothstep(-.03,0.,d+flow*.06);color+=rim*rim*rim*.3*vec3(1.,.93,.85);
  vec3 outside=u_bg*(1.+.15*u_glow)+pal(grad*.3+t+flow)*.07*u_glow*exp(-max(d,0.)*5.);
  color=mix(u_bg,color,u_fill);
  vec3 col=mix(outside,color,mask);
  float vig=smoothstep(1.3,.2,length((uv-.5)*vec2(u_res.x/u_res.y,1.)));col*=mix(.55,1.,vig);
  col+=(hash(p+fract(u_time))-.5)*.04;
  gl_FragColor=vec4(col,1.);
}`;
const PAL = {
  chrome: ["#07080a", "#2b3331", "#aab3ae", "#f6f1e6"],
  pantone: ["#081419", "#2f6476", "#9dc6d4", "#f1fbfd"],
  flag: ["#001417", "#0d6b7a", "#3bdcff", "#d9f7ff"],
  maroon: ["#120403", "#541710", "#b04a35", "#ffe1d3"],
  gold: ["#140f06", "#5e4519", "#c9a24a", "#fff1c9"],
  warm: ["#0b0c0c", "#3b2016", "#e18453", "#ffe6d6"],
  aurora: ["#141a18", "#1b6b5a", "#e18453", "#3a5f7a"]
};
/* forms: up to four LD keys, morphed through their distance fields */
function shape(canvas, { frag = MERC_FRAG, forms = ["mark"], box, S = 512, range = 24, pad = .1, palette = "chrome", bg = "#0b0c0c", glow = 1, fill = 1, scale = 1, pointer = canvas.closest("section"), ripple = true } = {}) {
  const G = makeGL(canvas, frag); if (!G) return null;
  const { gl, u } = G, n = forms.length;
  const st = { f: 0, melt: 0, flat: 0, fill, glow, ink: hex("#0c0c0b"), tink: hex("#0c0c0b"), bg: hex(bg), tbg: hex(bg), c: PAL[palette].map(hex), tc: PAL[palette].map(hex), mx: 0, my: 0, tmx: 0, tmy: 0, rip: [0, 0, 9, 0], ready: false };
  const ease3 = (a, b, k) => a.forEach((v, j) => a[j] = v + (b[j] - v) * k);
  let dpr = 1, raf = 0, vis = false, q = 1, slow = 0, lastT = 0; const t0 = performance.now();
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.6) * scale * q; canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr)); gl.viewport(0, 0, canvas.width, canvas.height); };
  /* adaptive resolution: drop the render scale while frames run long */
  const adapt = now => { const dt = now - lastT; lastT = now; if (dt > 0 && dt < 500) { slow = dt > 32 ? slow + 1 : Math.max(0, slow - 1); if (slow > 20 && q > .4) { q = Math.max(.4, q * .78); slow = 0; size(); } } };
  size(); addEventListener("resize", size);
  st.tmx = st.mx = canvas.width * .5; st.tmy = st.my = canvas.height * .5;
  Promise.all(forms.map(k => sdf(k, S, pad))).then(fs => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, packSDF(fs, S, range));
    st.ready = true; if (vis) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  });
  if (pointer) {
    pointer.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); st.tmx = (e.clientX - r.left) * dpr; st.tmy = (r.bottom - e.clientY) * dpr; });
    if (ripple) pointer.addEventListener("pointerdown", e => { if (e.target.closest("a,button,input,label")) return; api.ripple(e.clientX, e.clientY); });
  }
  const circ = (a, b) => { const d = Math.abs(((a - b) % n + n) % n); return Math.min(d, n - d); };
  function frame(now) {
    const t = (now - t0) / 1000; adapt(now);
    st.mx += (st.tmx - st.mx) * .06; st.my += (st.tmy - st.my) * .06;
    const k = reduce ? 1 : .06; st.c.forEach((c, i) => ease3(c, st.tc[i], k)); ease3(st.ink, st.tink, k); ease3(st.bg, st.tbg, k);
    st.rip[2] += 1 / 60;
    const w = [0, 0, 0, 0]; for (let i = 0; i < n; i++) w[i] = Math.max(0, 1 - circ(st.f, i));
    const fr = ((st.f % 1) + 1) % 1, melt = Math.sin(Math.PI * fr) * .9 + st.melt;
    const b = box(canvas.clientWidth, canvas.clientHeight);
    gl.uniform2f(u.u_res, canvas.width, canvas.height); gl.uniform1f(u.u_dpr, dpr); gl.uniform1i(u.u_sdf, 0);
    gl.uniform4f(u.u_w, w[0], w[1], w[2], w[3]); gl.uniform3f(u.u_box, b.x * dpr, canvas.height - b.y * dpr, b.s * dpr);
    gl.uniform1f(u.u_range, range); gl.uniform1f(u.u_texN, S); gl.uniform1f(u.u_time, reduce ? 4 : t); gl.uniform1f(u.u_melt, reduce ? 0 : melt);
    gl.uniform2f(u.u_mouse, st.mx, st.my); gl.uniform4f(u.u_rip, st.rip[0], st.rip[1], st.rip[2], st.rip[3]);
    ["u_c1", "u_c2", "u_c3", "u_c4"].forEach((k, i) => u[k] && gl.uniform3fv(u[k], st.c[i]));
    u.u_ink && gl.uniform3fv(u.u_ink, st.ink); gl.uniform3fv(u.u_bg, st.bg);
    u.u_flat && gl.uniform1f(u.u_flat, st.flat); gl.uniform1f(u.u_fill, st.fill); gl.uniform1f(u.u_glow, st.glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (vis && !reduce) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([en]) => { vis = en.isIntersecting; cancelAnimationFrame(raf); if (vis && st.ready) raf = requestAnimationFrame(frame); }).observe(canvas);
  const api = {
    st, forms,
    go(i, dur = 1.4) { let tgt = i; const d = tgt - st.f; if (d > n / 2) tgt -= n; if (d < -n / 2) tgt += n; return gsap.to(st, { f: tgt, duration: reduce ? 0 : dur, ease: "power2.inOut", onComplete: () => { st.f = ((st.f % n) + n) % n; } }); },
    palette(name) { st.tc = PAL[name].map(hex); },
    treat({ flat, ink, bg }) { if (flat != null) gsap.to(st, { flat, duration: reduce ? 0 : .8, ease: "power2.inOut" }); if (ink) st.tink = hex(ink); if (bg) st.tbg = hex(bg); },
    ripple(cx, cy, amp = 1) { const r = canvas.getBoundingClientRect(); st.rip = [(cx - r.left) * dpr, (r.bottom - cy) * dpr, 0, amp]; },
    redraw() { if (st.ready) requestAnimationFrame(frame); }
  };
  return api;
}

/* ===== loupe: hover any [data-loupe] element to read it up close ===== */
function loupe() {
  const lp = $("#loupe"); if (!lp) return; let on = null; const Z = 2.4, D = 250;
  const lab = lp.querySelector("b");
  document.addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest("[data-loupe]");
    if (!el || e.pointerType === "touch") { if (on) { lp.classList.remove("on"); on = null; } return; }
    if (on !== el) { on = el; lp.style.backgroundImage = `url("${el.dataset.loupe}")`; lp.style.backgroundColor = el.dataset.loupeBg || "#fff"; lp.classList.add("on"); }
    const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    lp.style.left = e.clientX + "px"; lp.style.top = e.clientY + "px";
    lp.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
    lp.style.backgroundPosition = `${-(x * Z - D / 2)}px ${-(y * Z - D / 2)}px`;
    if (lab) { const z = el.dataset.zones ? zoneAt(el, x / r.width, y / r.height) : ""; if (lab.textContent !== z) lab.textContent = z; }
  }, { passive: true });
  addEventListener("scroll", () => { if (on) { lp.classList.remove("on"); on = null; } }, { passive: true });
}
function zoneAt(el, fx, fy) {
  const z = CAPS.find(c => fx >= c.x && fx <= c.x + c.w && fy >= c.y && fy <= c.y + c.h);
  return z ? `${z.place} · ${z.sig}` : "";
}

/* ===== the cap application board (Brand Kit/Lafferty-04.jpg), positions as fractions of the sheet ===== */
const HW = 2400, HH = 1350;
const cell = (c, r) => ({ x: [85, 650, 1205, 1775][c] / HW, y: [50, 490, 930][r] / HH, w: 560 / HW, h: 400 / HH });
const CAPS = [
  Object.assign(cell(0, 0), { place: "Crown", sig: "Circle seal, one color", tags: ["crown", "patch", "script"], crop: [230, 150, 240, 165] }),
  Object.assign(cell(1, 0), { place: "Crown", sig: "LD shield badge", tags: ["crown", "mono"], crop: [850, 150, 130, 175] }),
  Object.assign(cell(2, 0), { place: "Crown", sig: "Script box patch", tags: ["crown", "script"], crop: [1360, 180, 215, 120] }),
  Object.assign(cell(3, 0), { place: "Crown", sig: "LD shield, leather", tags: ["crown", "mono"], crop: [1930, 165, 175, 165] }),
  Object.assign(cell(0, 1), { place: "Crown", sig: "Script + Daniels", tags: ["crown", "script"], crop: [225, 585, 240, 130] }),
  Object.assign(cell(1, 1), { place: "Crown", sig: "Script with flag", tags: ["crown", "script", "flag"], crop: [780, 600, 260, 140] }),
  Object.assign(cell(2, 1), { place: "Crown", sig: "Bubble script patch", tags: ["crown", "script"], crop: [1355, 615, 225, 135] }),
  Object.assign(cell(3, 1), { place: "Crown", sig: "Block lockup patch", tags: ["crown"], crop: [1950, 635, 170, 105] }),
  Object.assign(cell(0, 2), { place: "Side panel", sig: "Flag", tags: ["side", "flag"], crop: [245, 1105, 105, 95] }),
  Object.assign(cell(1, 2), { place: "Side panel", sig: "LD monogram", tags: ["side", "mono"], crop: [818, 1118, 100, 90] }),
  Object.assign(cell(2, 2), { place: "Side panel", sig: "LD monogram, outline", tags: ["side", "mono"], crop: [1350, 1122, 75, 78] }),
  Object.assign(cell(3, 2), { place: "Side panel", sig: "Flag", tags: ["side", "flag"], crop: [1925, 1100, 110, 100] })
];
const capCrop = (el, i, src = PM + "lafferty-hats-full.webp") => { const [x, y, w, h] = CAPS[i].crop; setCrop(el, src, HW, HH, x, y, w, h); };

/* ===== hero intro: lines rise, supporting copy follows ===== */
function heroIntro(scope) {
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (reduce) return;
    gsap.from($$(".h1 .ln>span", scope), { yPercent: 110, duration: 1.3, stagger: .1, ease: "expo.out", delay: .2 });
    gsap.from($$("[data-intro]", scope), { y: 20, autoAlpha: 0, duration: 1, stagger: .08, ease: "power3.out", delay: .55 });
  });
}
/* header nav follows the section on screen */
function navSpy() {
  const links = $$(".hd nav a");
  links.forEach(a => { const t = $(a.getAttribute("href")); if (t) ScrollTrigger.create({ trigger: t, start: "top 45%", end: "bottom 45%", onToggle: s => a.classList.toggle("on", s.isActive) }); });
}
/* magnetic buttons */
function magnets(sel = ".btn") {
  if (reduce || !matchMedia("(hover:hover)").matches) return;
  $$(sel).forEach(b => {
    const x = gsap.quickTo(b, "x", { duration: .5, ease: "power3" }), y = gsap.quickTo(b, "y", { duration: .5, ease: "power3" });
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .18); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener("pointerleave", () => { x(0); y(0); });
  });
}

window.WC = { $, $$, clamp, lerp, reduce, desktop, LD, PM, IMG, lenis, loadSrc, loadLD, hex, setCrop, coverage, inkMask, applyMasks, sdf, makeGL, texFrom, shaderLoop, shape, MERC_FRAG, AURA_FRAG, PAL, loupe, CAPS, HW, HH, capCrop, heroIntro, navSpy, magnets };
})();
