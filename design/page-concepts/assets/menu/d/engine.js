/* Version D's drawing: the Low Tide portrait, what its sunglasses reflect, the homepage's ruled ink lines, and the molten Portfolio button.
 * One canvas over the page. Inside the left lens it can be see-through, which is how the page ends up in the reflection.
 * The ruled sky and the molten finish follow components/home/motion/molten (stage.mjs), so the menu and the homepage match. */
(() => {
"use strict";
const PACK = window.MENU_PACK, { art: ART, size: [TW, TH] } = PACK, [AW, AH] = ART.size;
const lens = (i) => { const [a, b, c, d] = ART.lenses[i], r = AH / AW; return [(a + c) / 2, (b + d) / 2 * r, (c - a) / 2, (d - b) / 2 * r]; };
// everything in the picture is measured in widths of the picture
const GEO = { lens: [lens(0), lens(1)], tall: AH / AW, tip: [0.6195, 0.7535] };
const f = (n) => n.toFixed(5), v4 = (a) => `vec4(${a.map(f).join(",")})`;

const VERT = `#version 300 es
layout(location=0) in vec2 a; uniform vec4 quad; uniform vec2 res; out vec2 px;
void main(){ px=quad.xy+a*quad.zw; vec2 c=px/res*2.-1.; gl_Position=vec4(c.x,-c.y,0.,1.); }`;

const SCENE = PACK.HEAD + `
uniform sampler2D face, map; uniform sampler2DArray looks;
uniform vec3 cam, lamp; uniform vec2 par, fade, roll; uniform vec4 seen; uniform float live, dive, lean, wake;
const vec4 L0=${v4(GEO.lens[0])}, L1=${v4(GEO.lens[1])}; const float TALL=${f(GEO.tall)}, PX=${f(AW)}, SPAN=${f(ART.span)};
float n1(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }

// Ruled lines, as on the homepage: their weight carries the light, the way an engraver would do it.
vec3 ruledSky(vec2 p,vec2 sun,float unit,float dim){
  vec2 d=(p-sun)/unit; float r=length(d*vec2(.72,1.)), s=t*.35*live;
  float F=sin(p.x*.0105+s*.5+1.4*sin(p.y*.0062-s*.3))+.6*sin(p.x*.021-s*.4+p.y*.011+2.);
  vec3 c=mix(vec3(.36,.125,.035),vec3(.034,.066,.070),smoothstep(.02,.80,r+F*.05-.04)); c=mix(c,INK,smoothstep(.45,1.3,r));
  float lit=exp(-r*1.8), v=p.y/9.2+F*1.35; vec2 ld=(p-lamp.xy)/vec2(190.,58.); float lp=lamp.z*exp(-dot(ld,ld));
  float weight=.030+.17*lit*(.75+.5*sin(p.x*.013+s))+.05*lp, w=max(fwidth(v)*.75,1e-4), l=1.-smoothstep(weight-w,weight+w,abs(fract(v)-.5));
  vec3 ink=mix(vec3(.11,.30,.32),vec3(.98,.42,.12),smoothstep(.02,.50,lit+F*.04)); ink=mix(ink,vec3(1.,.72,.40),smoothstep(.55,.95,lit));
  return c*dim+ink*l*(.11+.34*lit)*dim+vec3(1.,.56,.24)*lp*(.045+.42*l); }

// What one lens shows. Two pictures side by side: turning the head slides one away and brings the next in.
vec4 look(float k,vec2 a,vec4 L,float shift){
  if(k<-.5) return vec4(0.);                                     // the page itself, seen through the canvas
  vec2 q=(a-L.xy)/L.zw, hv=vec2(max(L.z,L.w*${f(TW / TH)}),0.); hv.y=hv.x*${f(TH / TW)};
  vec2 u=(a-L.xy)/hv; u*=.985-.05*(1.-min(dot(q,q),1.)); u.x+=shift; u+=par*vec2(-.006,-.006);
  return vec4(textureGrad(looks,vec3(u*.5+.5,k),dFdx(a)/hv*.42,dFdy(a)/hv*.42).rgb,1.); }
vec4 glass(vec2 a,vec4 L,vec2 ks,float s,float d,float seed){
  vec2 q=(a-L.xy)/L.zw; float edge=1.32-s*2.75+.20*q.y*q.y, e=sat((q.x-edge)*22./(1.+18.*step(s,.0))+.5); if(s>=1.) e=1.; if(s<=0.) e=0.;
  vec4 A=look(ks.x,a,L,s*.55), B=look(ks.y,a,L,-(1.-s)*.75), c=mix(A,B,e);
  c.rgb*=vec3(1.05,1.01,.96);
  c.rgb+=vec3(1.,.66,.34)*.07*smoothstep(.3,-1.,q.y)*c.a;       // sky on the upper half of the glass
  c.rgb*=1.-.20*smoothstep(.1,1.,q.y);
  float calm=1.-dive;
  c+=vec4(1.,.90,.70,1.)*bell(q.x-edge,.05)*.75*step(.001,s)*step(s,.999)*vec4(1.,1.,1.,.0);
  // the inked shadow just inside the frame, a little uneven like the rest of the drawing
  float in_=9.+5.*n1(a*46.+seed), rim=smoothstep(in_-3.,in_+4.,d); c=mix(vec4(INK*.8,1.),c,rim);
  // two flat highlights, the way the artist lights a surface, and a glint that crosses now and then
  float ang=atan(q.y,q.x), arc=sat(1.-abs(ang+2.20)/.62), thick=6.5*sqrt(arc), aw=PX/(cam.z*dpr);
  float hl=smoothstep(aw,-aw,abs(d-25.)-thick)*step(.001,arc); arc=sat(1.-abs(ang+1.28)/.13); hl=max(hl,smoothstep(aw,-aw,abs(d-25.)-5.*sqrt(arc))*step(.001,arc));
  float sw=fract(t*.125+.35*step(1.,seed)*.12)*5.2-1.6, g=q.x*.9+q.y*.55; float gl=(smoothstep(.15,.13,abs(g-sw))*.15+smoothstep(.045,.03,abs(g-sw+.27))*.13)*live*rim;
  hl=hl*.88*calm; c=mix(c,vec4(1.,.95,.83,1.),hl); c.rgb+=vec3(1.,.9,.72)*gl*calm*c.a;
  return c; }

void main(){
  vec2 p=px; float aa=.8/dpr, aw=PX/(cam.z*dpr); vec2 a=L0.xy+(p-cam.xy)/cam.z;
  float cut=smoothstep(fade.x,fade.y,p.y+10.*sin(p.x*.012+1.)*(1.-dive));
  vec4 o4=vec4(0.); vec3 c=vec3(0.); float alpha=1.;
  vec2 sun=vec2(res.x*.70,fade.x*.46);

  // the near parts of the face move further than what is behind them
  vec2 fd=(a-vec2(.42,.47))/vec2(.46,.44); float near=.18+.62*exp(-dot(fd,fd)*1.3)+.30*exp(-pow((a.y-.45)/.12,2.)*1.2)*step(a.x,.9);
  a-=par*near/cam.z*(1.-dive);
  vec2 uv=vec2(a.x,a.y/TALL); vec4 A=vec4(0.); vec3 m=vec3(0.);
  if(cut<.999&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
    m=textureLod(map,uv,0.).rgb;
    float rise=sat((.74-a.y)/.7);                                 // the smoke curls, more the higher it gets
    vec2 w=m.b*live*vec2(sin(a.y*27.+t*1.2+1.3*sin(a.y*11.+t*.6)),.5*cos(a.y*19.+t*1.05))*(.0008+.0060*rise);
    A=texture(face,uv+w,-.45); }
  if(A.a<.999||cut>.001) c=ruledSky(p,sun,res.x*.92,mix(1.,.62,cut));
  vec3 sky=c;
  c=c*(1.-A.a)+A.rgb;
  // a warm edge where the light behind catches the drawing, and the cigarette's glow
  vec2 tip=(a-vec2(${GEO.tip.map(f).join(",")}))*vec2(1.,1.); float puff=.72+.28*sin(t*1.7)*live+.12*sin(t*7.3)*live;
  c+=vec3(1.,.36,.06)*exp(-dot(tip,tip)*5200.)*puff*A.a*(1.+.8*lean)+vec3(1.,.30,.05)*exp(-dot(tip,tip)*240.)*.17*puff;

  float d0=(m.r-.5)*2.*SPAN, d1=(m.g-.5)*2.*SPAN;
  if(m.r>.02||m.g>.02){
    bool left=m.r>m.g; float d=left?d0:d1, in_=smoothstep(-aw,aw,d);
    if(in_>0.){ vec4 G=left?glass(a,L0,seen.xy,roll.x,d,0.):glass(a,L1,seen.zw,roll.y,d,7.);
      c=mix(c,G.rgb,in_); alpha=mix(alpha,G.a,in_); } }

  // under the bar the picture steps back; below, it sinks into the ink the list is set on
  float bar=smoothstep(96.,20.,p.y)*(1.-dive); c*=1.-.45*bar;
  c=mix(c,sky*.72,cut); alpha=mix(alpha,1.,cut);
  float side=abs(p.x/res.x-.5)*2.; c*=1.-.30*smoothstep(.72,1.12,side)*(1.-dive)*(1.-cut*.6);
  // the first moment of opening: the glass brightens as you leave it
  c+=vec3(1.,.62,.28)*wake*.10*(1.-alpha);
  c*=wake<0.?1.+wake:1.;
  o=vec4(dither(max(c,0.)),alpha); if(alpha<.003) o=vec4(0.); }`;

// Portfolio: the homepage's Ember button ("View our work"), the width of the phone, with the name pressed into it.
const TYPE = PACK.HEAD + PACK.METAL + `
uniform sampler2D glyphs; uniform vec4 box, slab; uniform float heat, show, live, press;
float sd(vec2 p){ vec2 u=(p-box.xy)/box.zw; return any(greaterThan(abs(u-.5),vec2(.5)))?-20.:textureLod(glyphs,u,0.).r; }
float pill(vec2 p,vec2 b){ return length(vec2(max(abs(p.x)-(b.x-b.y),0.),p.y))-b.y; }
void main(){
  vec2 b=slab.zw*.5-press*vec2(1.5,.8), q=px-slab.xy-slab.zw*.5-vec2(0.,1.5*press); float d=pill(q,b), aa=.75/dpr, a=smoothstep(aa,-aa,d);
  float on=smoothstep(0.,.3,heat*1.5-(q.x/slab.z+.5)*.6);
  // off the button: the light it throws, a thin edge below it, and its shadow
  float lip=pill(q-vec2(0.,4.*(1.-press)),b), under=smoothstep(aa,-aa,lip)*(1.-a);
  float glow=exp(-max(d,0.)/(13.+9.*press))*(.40+.28*press)*on*smoothstep(46.,14.,d), shade=.62*exp(-max(pill(q-vec2(0.,11.),b-3.),0.)/13.)*smoothstep(46.,14.,d);
  vec3 side=mix(vec3(.60,.17,.02),vec3(.30,.07,.01),smoothstep(b.y*.4,b.y+4.,q.y));
  if(a<=0.){ vec3 g=vec3(1.,.34,.07)*glow*(1.-under)+side*under; float al=max(under,shade); if(al<.004&&glow<.004){ o=vec4(0.); return; } o=vec4(dither(g)*show,al*show); return; }
  vec2 e=vec2(.75,0.), out_=normalize(vec2(pill(q+e,b)-pill(q-e,b),pill(q+e.yx,b)-pill(q-e.yx,b))+1e-5), uv=q/b*.5+.5;
  vec3 c=ember(uv,max(-d,0.),-out_,b.y*.62,t*.7*live,0.,vec2(.5+.44*sin(t*.42*live),.3),.22+.55*press);
  // a slow glint, as on the homepage's lettering, and the heat running in from the left as it opens
  float gx=fract(t*.09*live+.35)*3.-1.; c+=vec3(1.,.93,.8)*bell(uv.x-gx+(uv.y-.5)*.10,.030)*.55; float run=heat*1.5-uv.x*.6; c+=vec3(1.,.86,.62)*bell(run-.15,.06)*(1.-heat)*1.3;
  // the letters: ink, sunk a little, with light on their lower edge
  float g=sd(px-vec2(0.,1.5*press)), l=smoothstep(-aa,aa,g), low=smoothstep(-aa,aa,sd(px-vec2(0.,1.5*press+1.5)));
  c+=vec3(1.,.80,.50)*low*(1.-l)*.55; c=mix(c,vec3(.085,.030,.014)+vec3(.16,.05,.01)*sat(1.-g/2.2)*(1.-low),l);
  c=mix(vec3(.957,.380,.114)*(1.-l*.9),c,on);
  o=vec4(mix(side*under,dither(knee(c)),a)*show,max(a,under)*show); }`;

const same = (a, b) => a && a.length === b.length && a.every((v, i) => v === b[i]);
window.MenuShades = class {
  static GEO = GEO;
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) throw Error("WebGL2 unavailable");
    this.khr = gl.getExtension("KHR_parallel_shader_compile"); this.ratio = 3; this.size = null;
    gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const vs = this.shader(gl.VERTEX_SHADER, VERT);
    this.prog = Object.fromEntries(Object.entries({ scene: SCENE, type: TYPE }).map(([k, src]) => { const p = gl.createProgram(), fs = this.shader(gl.FRAGMENT_SHADER, src); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p); return [k, { p, fs }]; }));
    const T = gl.TEXTURE_2D, S = gl.TEXTURE_2D_ARRAY;
    this.tex = { face: this.texture(T), map: this.texture(T), glyphs: this.texture(T), looks: this.texture(S) };
    for (const k of ["face", "map", "glyphs"]) { gl.bindTexture(T, this.tex[k]); gl.texImage2D(T, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    gl.bindTexture(S, this.tex.looks); gl.texStorage3D(S, 7, gl.RGBA8, TW, TH, PACK.tiles.length); gl.texParameteri(S, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
    this.loaded = Promise.all([
      load(PACK.face).then((i) => { gl.bindTexture(T, this.tex.face); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }),
      load(PACK.map).then((i) => { gl.bindTexture(T, this.tex.map); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); }),
      Promise.all(PACK.tiles.map(async (src, i) => { const img = await load(src); gl.bindTexture(S, this.tex.looks); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage3D(S, 0, 0, 0, i, TW, TH, 1, gl.RGBA, gl.UNSIGNED_BYTE, img); })).then(() => { gl.bindTexture(S, this.tex.looks); gl.generateMipmap(S); }),
    ]);
  }
  shader(type, src) { const { gl } = this, s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  texture(kind) {
    const { gl } = this, t = gl.createTexture(); gl.bindTexture(kind, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(kind, k, v);
    return t;
  }
  /* True once both programs have linked. Compiles off the main thread where the driver can. */
  ready() {
    if (this.ok) return true; const { gl, khr } = this, all = Object.values(this.prog);
    if (khr && all.some(({ p }) => !gl.getProgramParameter(p, khr.COMPLETION_STATUS_KHR))) return false;
    for (const it of all) {
      if (!gl.getProgramParameter(it.p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(it.fs) || gl.getProgramInfoLog(it.p));
      it.loc = {}; const n = gl.getProgramParameter(it.p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(it.p, i); it.loc[u.name] = { at: gl.getUniformLocation(it.p, u.name), type: u.type, last: null }; }
    }
    return this.ok = true;
  }
  fit(W, H) {
    const dpr = Math.min(devicePixelRatio || 1, this.ratio), key = [W, H, dpr].join(); if (this.size?.key === key) return;
    this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr); this.size = { key, W, H, dpr };
  }
  /* distances: signed, in CSS pixels, + inside the letters */
  setWord(distances, w, h) { const { gl } = this; gl.bindTexture(gl.TEXTURE_2D, this.tex.glyphs); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, distances); this.word = true; }
  draw(scene, word) {
    const { gl } = this, { W, H, dpr } = this.size; gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    this.pass(this.prog.scene, { ...scene, quad: [0, 0, W, H], res: [W, H], dpr });
    if (word && this.word && word.show > 0.004) this.pass(this.prog.type, { ...word, quad: [word.slab[0] - 46, word.slab[1] - 46, word.slab[2] + 92, word.slab[3] + 92], res: [W, H], dpr, t: scene.t, live: scene.live });
  }
  pass({ p, loc }, values) {
    const { gl } = this; gl.useProgram(p); let unit = 0;
    for (const k in this.tex) if (loc[k]) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(k === "looks" ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, this.tex[k]); values[k] = unit++; }
    gl.activeTexture(gl.TEXTURE0);
    for (const name in values) {
      const u = loc[name]; if (!u) continue; const v = values[name], arr = typeof v === "number" ? [v] : v; if (same(u.last, arr)) continue; u.last = Array.from(arr);
      if (u.type === gl.FLOAT) gl.uniform1fv(u.at, arr); else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, arr); else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, arr); else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, arr); else gl.uniform1i(u.at, arr[0]);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
};
})();
