/* The menu's two calls to action, cast in the hero button's metals.
 *   brief      Start a Project: blue glass with a chrome bead. Hover or press, and the chrome
 *              pours out of the bead across the button, as it does on the hero's button.
 *   portfolio  Portfolio, in the phone menu: liquid chrome with a big blue orb that glows and
 *              beats, each beat sending a ripple through the chrome. Press, and the blue pours out.
 * Each button gets a small canvas behind its label; the label, link and focus stay in the DOM.
 * The header remounts on every route change, so a context is kept for a while after unmount.
 */
import { HEAD, METAL } from "../home/motion/molten/glsl.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
class Spring {
  constructor(v = 0, k = 150, c = 19) {
    this.v = this.to = v;
    this.s = 0;
    this.k = k;
    this.c = c;
  }
  step(dt) {
    if (dt <= 0 || (this.s === 0 && this.v === this.to)) return this.v;
    for (let n = Math.ceil(dt / 0.008), h = dt / n; n > 0; n--) {
      this.s += ((this.to - this.v) * this.k - this.s * this.c) * h;
      this.v += this.s * h;
    }
    if (Math.abs(this.v - this.to) < 0.0001 && Math.abs(this.s) < 0.001) {
      this.v = this.to;
      this.s = 0;
    }
    return this.v;
  }
  get settled() {
    return this.s === 0 && this.v === this.to;
  }
}

const VERT = `#version 300 es
layout(location=0) in vec2 a; uniform vec2 res; out vec2 px;
void main(){ px=a*res; gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.); }`;

// 0 Start a Project  1 Portfolio
const FRAG =
  METAL +
  `
uniform vec4 card; uniform vec3 state; uniform vec2 touch; uniform vec2 tilt; uniform float show, seed, pop, glint, tease, slosh, edge, still;
// state: flood 0-1, hover 0-1, press 0-1. glint: where a sheen crosses (0-1 across, off past 1.5).
// tease: the bar button's chrome swells out of its bead now and then. edge: how far the canvas
// reaches past the button. slosh: the liquid lagging a scroll (-1 to 1). tilt: the phone's tilt (-1 to 1).
// The hero's chrome reflects a sunset; in the menu its horizon takes the blue of the menu's light.
const float COOL=1.;
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec2 boxOut(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; vec2 g=q.x>0.&&q.y>0.?normalize(q):(q.x>q.y?vec2(1,0):vec2(0,1)); return g*mix(vec2(1.),sign(p),step(vec2(.0001),abs(p))); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y); }
// The hero button's liquid chrome. bend tilts the surface further, for the orb's ripples.
vec3 metal(vec2 p,vec2 b,float dist,vec2 outw,float bev,vec2 bend){
  float k=1.-sat(dist/bev), z=sqrt(max(1.-k*k,.0008)); vec2 q=p/b.y;
  vec2 liq=.10*vec2(sin(q.x*1.3+t*.8+seed)+.5*sin(q.y*2.3-t),sin(q.x*1.9-t*.7)+.4*cos(q.x*3.1+t*.5));
  vec2 tv=q-touch*b/b.y; liq+=-tv*exp(-dot(tv,tv)*1.6)*.30*state.y+vec2(0.,slosh*.22);
  vec3 n=normalize(vec3(outw*k*1.15+liq*(1.-k*.5)+bend,z+.12));
  vec3 r=reflect(normalize(vec3(tilt*.30,-1.)),n);
  float e=-r.y; vec3 c=mix(vec3(.80,.80,.80),vec3(1.,.99,.975),smoothstep(-.35,.15,e));
  c=mix(c,vec3(.70,.74,.78),smoothstep(.2,.62,e)); c=mix(c,vec3(.12,.135,.16),smoothstep(.66,.86,e)*.78); c=mix(c,vec3(1.),smoothstep(.9,.98,e)*.8);
  c=mix(c,mix(vec3(.95,.60,.32),vec3(.36,.63,1.),COOL),smoothstep(-.42,-.62,e)*.75);
  c=mix(c,mix(vec3(.10,.075,.07),vec3(.03,.055,.11),COOL),smoothstep(-.64,-.88,e)*.9);
  c=mix(c,mix(vec3(.8,.5,.3),vec3(.34,.56,.92),COOL),smoothstep(-.93,-1.,e)*.6);
  float st=stripe(atan(r.x,r.z)*.32+t*.06+.2,.10,.06); c+=st*.28*(1.-k);
  return c; }
// The hero's ember, cast in blue glass: deep cobalt lit from inside, under a lacquered lip.
vec3 sapphire(vec2 uv,float dist,vec2 inward,float bev,float time,vec2 tc,float heat){
  float sh=1.-sat(dist/bev), z=sqrt(max(.001,1.-sh*sh));
  vec3 n=normalize(vec3(-inward*sh*.85,z));
  vec2 q=uv+inward*sh*.024;
  q+=vec2(.05*sin(q.y*5.+time),.085*sin(q.x*5.5-time*.8)+slosh*.07);
  float warm=exp(-pow((q.y-.60)/.34,2.))*(1.-smoothstep(.35,1.1,q.x));
  vec3 c=mix(vec3(.46,.80,1.),vec3(.15,.53,1.),sat(warm*.95+.18));
  c=mix(c,vec3(.02,.24,.78),sat(smoothstep(.55,1.15,q.y)*.7));
  // a current of light drifts through the glass
  float cf=vn(vec2(q.x*3.2-time*.42,q.y*2.4+time*.17))*.65+vn(vec2(q.x*6.1+time*.3,q.y*5.-time*.2)+3.7)*.35;
  c+=vec3(.36,.80,1.)*smoothstep(.55,.85,cf)*.20*(1.-sh*.6);
  c=mix(c,vec3(.86,.97,1.),bell(length((uv-tc)*vec2(1.,.45)),.22)*heat);
  vec3 l=normalize(vec3(-.45+tilt.x*.4,.75+tilt.y*.4,.8));
  c*=1.-.2*sh+.22*sh*dot(n,l);
  c+=vec3(.86,.95,1.)*pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),22.)*sh*.5;
  c+=exp(-dist/1.5)*mix(vec3(.05,.22,.55),vec3(.45,.55,.62),1.-uv.y)*.75;
  // lacquer: a broad reflection across the top, and a bright lip just inside the upper edge
  c=mix(c,vec3(.80,.93,1.),bell(uv.y-.20-tilt.y*.05,.085)*smoothstep(.02,.22,uv.x)*smoothstep(.98,.78,uv.x)*.20);
  c+=vec3(.75,.92,1.)*bell(dist-2.,1.1)*smoothstep(.62,.08,uv.y)*.40;
  return c; }
#if KIND==1
// The portfolio orb: blue glass with a slow current inside it, lit from within.
vec3 orb(vec2 u,vec3 nn,float beat){
  float zz=nn.z;
  vec2 s=rot(t*.45)*(u*(1.-.3*zz)+vec2(0.,slosh*.3));
  float f=vn(s*2.2+vec2(t*.33,-t*.21))*.62+vn(rot(-t*.8)*s*4.4+7.3)*.38;
  vec3 c=mix(vec3(.0,.05,.30),vec3(.02,.36,1.),smoothstep(.2,.62,f));
  // threads of light in the current
  c+=vec3(.42,.86,1.)*bell(f-.62,.10)*.42*zz;
  c=mix(c,vec3(.62,.94,1.),smoothstep(.7,.95,f)*.6);
  // light gathers low in the glass, across from the window
  c+=vec3(.35,.78,1.)*bell(length((u-vec2(.16,.48))*vec2(1.,1.35)),.46)*(.9+.7*beat);
  c*=.58+.5*zz;
  c=mix(c,vec3(.52,.86,1.),pow(1.-zz,2.6)*.6);
  // its rim mirrors the chrome round it
  c=mix(c,mix(vec3(.94,.97,1.),vec3(.10,.13,.19),smoothstep(-.25,.35,nn.y)),pow(1.-zz,3.)*.32);
  // a spark rides round inside the rim
  float ra=t*1.35; vec2 sp=vec2(cos(ra),sin(ra))*.80;
  c+=vec3(.80,.96,1.)*(bell(length(u-sp),.13)*.75+bell(length(u-sp),.05)*.9);
  float win=smoothstep(.16,0.,length((u-vec2(-.33,-.42)-tilt*.10)*vec2(1.,1.55))-.10);
  c=mix(c,vec3(1.),win*.80);
  c+=pow(sat(dot(nn,normalize(vec3(-.45-tilt.x*.3,-.65-tilt.y*.3,.75)))),70.)*1.2;
  return c+vec3(.08,.3,.8)*beat*.35; }
#endif
void main(){
  vec2 p=px-card.xy, b=card.zw*(1.-.022*state.z); float R=b.y, d=box(p,b,R), aa=.75/dpr;
  float fl=state.x;
  vec3 hot=vec3(.25,.62,1.);
#if KIND==0
  // now and then the chrome bead swells and shivers, as if about to pour
  vec2 bc=vec2(-b.x+b.y*.96,0.); float br=b.y*.25*(1.+.42*tease*(1.-fl)), beat=0.;
  float gl=(.30+.30*state.y+.16*tease)*(.93+.07*sin(t*1.7));
#else
  // The orb beats every 3.6 seconds. Each beat swells it and sends a ripple through the chrome.
  float ph=fract(t/3.6), beat=exp(-ph*8.)*(1.-still)*pop;
  vec2 bc=vec2(b.x-b.y*1.12,0.)+vec2(sin(t*1.1),sin(t*1.7+1.))*.8*(1.-still);
  float br=b.y*.58*pop*(1.+.07*beat);
  float gl=(.22+.22*state.y+.25*beat)*(.35+1.4*exp(-length(p-bc)/(b.y*1.3)));
#endif
  float ease=fl*fl*(3.-2.*fl);
  float sh=.42*exp(-max(box(p-vec2(0.,5.),b-3.,R),0.)/7.);
  if(d>aa){
    vec3 g=hot*gl*exp(-d/(5.+6.*state.y))*smoothstep(edge,edge*.3,d);
    o=vec4(g,max(sh*smoothstep(edge,edge*.4,d)*smoothstep(-1.,4.,d),max(g.b,max(g.r,g.g))))*show; return; }
  float dist=-d, A=smoothstep(aa,-aa,d); vec2 outw=boxOut(p,b,R), uv=p/b*.5+.5, tu=touch*.5+.5;
  vec2 q=p-bc; float an=atan(q.y,q.x);
#if KIND==0
  float idle=1.+(.10*sin(an*2.+t*2.3+seed)+.06*sin(an*3.-t*1.7))*(1.+1.2*abs(slosh))+.07*tease*sin(an*4.+t*9.);
#else
  float idle=1.+(.034*sin(an*2.+t*2.3+seed)+.02*sin(an*3.-t*1.7))*(1.+2.5*abs(slosh))*(1.-still);
#endif
  float reach=mix(br,2.*b.x+b.y,ease);
  float front=sin(q.y*.11+t*4.)*3.4+sin(q.y*.19-t*3.)*1.6;
  float bead=length(q*vec2(1.,mix(1.,.72,fl)))-reach*mix(idle,1.,fl)-front*sin(fl*3.14159);
  vec3 base, pour;
  // a sheen crosses the button: as the menu opens, and with each tease
  float sheen=bell(uv.x-glint+(uv.y-.5)*.3,.05);
#if KIND==0
  base=sapphire(uv,dist,-outw,b.y*.62,t*.75+seed,tu,state.y*.6)+vec3(.85,.96,1.)*sheen*.30;
  pour=metal(p,b,dist,outw,b.y*.82,vec2(0.));
#else
  // the ripple: a soft swell of blue light rolling out of the orb through the chrome
  float L=length(q*vec2(1.,1.15)), w=8.+16.*ph, rx=(L-br-ph*b.x*1.7)/w;
  float amp=pow(1.-ph,1.6)*smoothstep(0.,.04,ph)*(1.-fl)*(1.-still)*pop;
  base=metal(p,b,dist,outw,b.y*.82,normalize(q+1e-4)*(-2.*rx*exp(-rx*rx))*.22*amp);
  base=mix(base,base*vec3(.55,.80,1.15)+vec3(.04,.16,.36),exp(-rx*rx)*.55*amp);
  // the orb lights the chrome round it, and focuses a caustic on it just below
  float near=max(length(q)-br,0.), spill=exp(-near/(b.y*(.34+.16*beat)))*(.62+.3*beat)*pop;
  base=mix(base,base*vec3(.40,.70,1.22)+vec3(0.,.05,.17),sat(spill));
  base+=hot*exp(-near/(b.y*.16))*(.22+.3*beat)*pop;
  vec2 cq=(q-vec2(br*.25,br*.98))/vec2(br*1.05,br*.34);
  base+=vec3(.40,.82,1.)*exp(-dot(cq,cq))*(.30+.25*beat)*pop;
  base+=vec3(1.,.98,.95)*sheen*.6;
  pour=sapphire(uv,dist,-outw,b.y*.62,t*.75+seed,tu,state.y*.6);
#endif
  vec3 c=base;
  if(fl>.001){
    float m=smoothstep(aa,-aa,bead), bd=-bead;
    c*=1.-.4*exp(-max(bead,0.)/5.)*(1.-m);
    c=mix(c,pour+vec3(1.,.95,.86)*bell(bd-2.,1.5)*.45*sin(fl*3.14159),m); }
  // At rest the bead holds the other finish; once it has poured, the two have traded places.
  float swap=smoothstep(.62,1.,fl), grow=max(1.-smoothstep(0.,.12,fl),swap);
  if(grow>.01){
    float rr=br*grow, rd=length(q)-rr*idle, m=smoothstep(aa,-aa,rd);
    vec2 u=q/max(rr*idle,1.);
    vec3 nn=vec3(u,0.); nn.z=sqrt(max(1.-dot(u,u),.02)); nn=normalize(nn);
    float hi=pow(sat(dot(nn,normalize(vec3(-.45-tilt.x*.3,-.65-tilt.y*.3,.75)))),16.);
    vec3 chrome=mix(vec3(1.),vec3(.15,.12,.12),smoothstep(-.35,.75,nn.y)); chrome=mix(chrome,mix(vec3(1.,.62,.34),vec3(.55,.80,1.),COOL),smoothstep(.55,.95,nn.y)*.8);
    chrome=mix(chrome,vec3(.45,.48,.50),smoothstep(-.6,-.95,nn.y)*.7)+hi*.8;
    vec3 dd;
#if KIND==0
    dd=swap>.5?mix(vec3(.62,.90,1.),vec3(.02,.30,.90),sat(nn.y*.9+.35))+vec3(.9,.97,1.)*hi*.9+vec3(.35,.75,1.)*smoothstep(.75,1.,nn.y)*.35:chrome;
    c*=1.-.42*exp(-max(rd,0.)/4.)*(1.-m)*grow;
#else
    dd=swap>.5?chrome:orb(u,nn,beat);
    c*=1.-.30*exp(-max(rd,0.)/2.5)*(1.-m)*grow;
#endif
    c=mix(c,dd,m); }
  c*=1.-.10*state.z;
  o=vec4(dither(knee(c))*A,A+(1.-A)*sh)*show; }`;

const KINDS = {
  brief: { id: 0, margin: 22, seed: 1.7 },
  portfolio: { id: 1, margin: 10, seed: 4.2 },
};
const UNIFORMS = ["res", "t", "dpr", "card", "state", "touch", "show", "seed", "pop", "glint", "tease", "slosh", "tilt", "edge", "still"];
const T0 = performance.now();
// Start a Project invites a press every few seconds: a little chrome swells out of the bead
// and a sheen crosses the glass. The first comes once the page has settled.
const INVITE = { first: 3.5, every: 7.5 };
const kept = new Map();

// The nearest ancestor that scrolls: the phone menu's sheet, or else the page.
function scroller(el) {
  for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const y = getComputedStyle(n).overflowY;
    if (y === "auto" || y === "scroll") return n;
  }
  return null;
}

function build(kind) {
  const canvas = document.createElement("canvas");
  canvas.className = "metal";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) throw Error("WebGL2 unavailable");
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT),
    fs = shader(gl.FRAGMENT_SHADER, HEAD.replace("\n", `\n#define KIND ${KINDS[kind].id}\n`) + FRAG),
    p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return { canvas, gl, p, vs, fs, vao, ext: gl.getExtension("KHR_parallel_shader_compile"), loc: null };
}
// Compiles off the main thread where the driver can; draws once linked.
function ready(ctx) {
  if (ctx.loc) return true;
  const { gl, p } = ctx;
  if (ctx.ext && !gl.getProgramParameter(p, ctx.ext.COMPLETION_STATUS_KHR)) return false;
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error(gl.getShaderInfoLog(ctx.fs) || gl.getShaderInfoLog(ctx.vs) || gl.getProgramInfoLog(p));
  ctx.loc = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(p, name)]));
  return true;
}
const lose = (ctx) => ctx.gl.getExtension("WEBGL_lose_context")?.loseContext();

export function mountMenuMetal(host, kind) {
  const spec = KINDS[kind];
  let ctx = kept.get(kind);
  kept.delete(kind);
  if (ctx) clearTimeout(ctx.timer);
  if (!ctx || ctx.gl.isContextLost()) ctx = build(kind);
  const { canvas, gl } = ctx;
  host.append(canvas);

  const abort = new AbortController();
  const listen = (el, type, fn, options = {}) =>
    el.addEventListener(type, fn, { ...options, signal: abort.signal });
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const orb = kind === "portfolio";
  const s = {
    flood: new Spring(0, 62, 15),
    hover: new Spring(0, 130, 22),
    press: new Spring(0, 420, 26),
    tx: new Spring(0, 160, 24),
    ty: new Spring(0, 160, 24),
    // the orb drops in with a little overshoot when the menu opens
    pop: new Spring(orb ? 0 : 1, 150, 9.5),
    // the liquid lags behind a scroll, then sloshes back past level before it settles
    slosh: new Spring(0, 70, 5.5),
    gx: new Spring(0, 40, 12),
    gy: new Spring(0, 40, 12),
  };
  const born = performance.now();
  let raf = 0,
    last = 0,
    tick = 0,
    size = null,
    box = null,
    visible = true,
    drawn = false,
    dead = false;
  const wake = () => {
    if (!raf && !dead) raf = requestAnimationFrame(frame);
  };

  const light = (level) => {
    s.flood.to = s.hover.to = level;
    if (!level) s.press.to = 0;
    wake();
  };
  listen(host, "pointerenter", (e) => {
    if (e.pointerType === "touch") return;
    s.flood.k = 62;
    s.flood.c = 15;
    light(1);
  });
  listen(host, "pointerleave", () => {
    if (!host.matches(":focus-visible")) light(0);
  });
  listen(host, "pointermove", (e) => {
    const r = host.getBoundingClientRect();
    s.tx.to = ((e.clientX - r.left) / r.width) * 2 - 1;
    s.ty.to = ((e.clientY - r.top) / r.height) * 2 - 1;
    wake();
  });
  listen(host, "pointerdown", (e) => {
    // Under a finger the pour is quicker, so it shows before the page moves on.
    const finger = e.pointerType === "touch";
    s.flood.k = finger ? 150 : 62;
    s.flood.c = finger ? 21 : 15;
    s.press.to = 1;
    light(1);
  });
  for (const type of ["pointerup", "pointercancel"])
    listen(host, type, (e) => {
      s.press.to = 0;
      if (e.pointerType === "touch") light(0);
      wake();
    });
  listen(host, "focus", () => light(1));
  listen(host, "blur", () => light(0));
  listen(canvas, "webglcontextlost", () => stop(true));

  const pane = scroller(host);
  let lastY = null,
    scrolledAt = 0;
  listen(
    pane || window,
    "scroll",
    () => {
      const y = pane ? pane.scrollTop : scrollY;
      if (lastY !== null) s.slosh.to = clamp((y - lastY) / 24, -1, 1);
      lastY = y;
      scrolledAt = performance.now();
      wake();
    },
    { passive: true },
  );
  // On Android the reflections follow the phone as it tilts. iOS sends no tilt without asking
  // permission, which a menu button shouldn't do, so there the metal keeps to its own slow drift.
  if (matchMedia("(pointer: coarse)").matches && typeof DeviceOrientationEvent !== "undefined") {
    let level = null;
    listen(window, "deviceorientation", (e) => {
      if (e.beta == null || e.gamma == null) return;
      level ??= { b: e.beta, g: e.gamma };
      // however the phone is held for a while becomes level
      level.b += (e.beta - level.b) * 0.01;
      level.g += (e.gamma - level.g) * 0.01;
      const gx = clamp((e.gamma - level.g) / 22, -1, 1),
        gy = clamp((e.beta - level.b) / 22, -1, 1);
      if (Math.abs(gx - s.gx.to) + Math.abs(gy - s.gy.to) < 0.02) return;
      s.gx.to = gx;
      s.gy.to = gy;
      wake();
    });
  }
  listen(calm, "change", wake);

  const ro = new ResizeObserver(([entry]) => {
    const b = entry.borderBoxSize?.[0];
    box = b ? { w: b.inlineSize, h: b.blockSize } : { w: host.offsetWidth, h: host.offsetHeight };
    wake();
  });
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  io.observe(host);

  // Size the canvas just before drawing into it: resizing clears it.
  function fit() {
    if (!box || !box.w || !box.h) return false;
    const M = spec.margin,
      W = box.w + 2 * M,
      H = box.h + 2 * M,
      ratio = Math.min(devicePixelRatio || 1, 3),
      pw = Math.round(W * ratio),
      ph = Math.round(H * ratio);
    if (!size || size.W !== W || size.H !== H)
      canvas.style.cssText = `left:${-M}px;top:${-M}px;width:${W}px;height:${H}px`;
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    size = { w: box.w, h: box.h, W, H, dpr: pw / W };
    return true;
  }

  function frame(now) {
    raf = 0;
    if (dead) return;
    try {
      if (!ready(ctx)) return wake();
    } catch (error) {
      console.warn("Menu buttons: showing the CSS finish.", error);
      return stop(true);
    }
    const dt = clamp((now - (last || now)) / 1000, 0, 0.05),
      age = (now - born) / 1000,
      still = calm.matches;
    last = now;
    if (orb && (still || age > 0.12)) s.pop.to = 1;
    if (now - scrolledAt > 90) s.slosh.to = 0;
    const flood = clamp(s.flood.step(dt)),
      hover = clamp(s.hover.step(dt)),
      press = s.press.step(dt),
      tx = s.tx.step(dt),
      ty = s.ty.step(dt),
      pop = still ? 1 : Math.max(0, s.pop.step(dt)),
      slosh = still ? 0 : s.slosh.step(dt),
      gx = still ? 0 : s.gx.step(dt),
      gy = still ? 0 : s.gy.step(dt);
    const settled = Object.values(s).every((spring) => spring.settled),
      opening = orb && !still && age < 1.7;
    let tease = 0,
      glint = opening ? -0.4 + (age - 0.3) * 1.5 : 3;
    if (!orb && !still && !s.flood.to) {
      const since = (now - T0) / 1000 - INVITE.first;
      if (since > 0) {
        const k = since % INVITE.every;
        tease = Math.exp(-(((k - 0.7) / 0.42) ** 2));
        if (k > 0.2 && k < 1.7) glint = -0.35 + (k - 0.2) * 1.15;
      }
    }
    const inviting = tease > 0.003 || glint < 2;
    // At rest the liquid only drifts, so every other frame is enough.
    const skip = drawn && settled && !opening && !inviting && !still && tick++ % 2;
    if (visible && !skip && fit()) {
      const L = ctx.loc,
        M = spec.margin,
        { w, h, W, H, dpr } = size;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(ctx.p);
      gl.bindVertexArray(ctx.vao);
      gl.uniform2f(L.res, W, H);
      gl.uniform1f(L.t, still ? 1.2 : (Math.max(0, orb ? now - born : now - T0) / 1000) % 3200);
      gl.uniform1f(L.dpr, dpr);
      gl.uniform4f(L.card, M + w / 2, M + h / 2, w / 2, h / 2);
      gl.uniform3f(L.state, flood, hover, press);
      gl.uniform2f(L.touch, tx, ty);
      gl.uniform1f(L.show, 1);
      gl.uniform1f(L.seed, spec.seed);
      gl.uniform1f(L.pop, pop);
      gl.uniform1f(L.glint, glint);
      gl.uniform1f(L.tease, tease);
      gl.uniform1f(L.slosh, slosh);
      gl.uniform2f(L.tilt, gx, gy);
      gl.uniform1f(L.edge, M);
      gl.uniform1f(L.still, still ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!drawn) {
        drawn = true;
        host.dataset.metal = "on";
      }
    }
    // Under reduced motion it holds still and only redraws while something changes.
    if (visible && !(still && settled && drawn)) wake();
  }

  function stop(drop) {
    if (dead) return;
    dead = true;
    abort.abort();
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    delete host.dataset.metal;
    canvas.remove();
    if (drop || gl.isContextLost()) return lose(ctx);
    const old = kept.get(kind);
    if (old) lose(old);
    kept.set(kind, ctx);
    ctx.timer = setTimeout(() => {
      if (kept.get(kind) !== ctx) return;
      kept.delete(kind);
      lose(ctx);
    }, 30000);
  }
  wake();
  return { dispose: () => stop(false) };
}
