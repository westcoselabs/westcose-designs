/* The phone menu's picture. The homepage's Low Tide portrait, close up, with the menu's cards set on
 * glass in front of it: they bend the drawing at their edges, frost it in the middle, and carry the
 * homepage service cards' bright rim and travelling light (CARD in home/motion/molten/stage.mjs).
 * Portfolio uses the homepage button's movement with the menu's gold finish.
 *
 * It is one canvas over the page. A lens of the sunglasses can be see-through, and that is how the
 * menu opens and closes: you look out at the page through the glass.
 */
import { HEAD, METAL } from "../../home/motion/molten/glsl.mjs";
import { MENU_GOLD } from "../menu-gold.mjs";
import ART from "./art.json";

const ROOT = "/experience/menu/";
const [AW, AH] = ART.size, [TW, TH] = ART.tile;
const lens = ([a, b, c, d]) => [(a + c) / 2, ((b + d) / 2) * (AH / AW), (c - a) / 2, ((d - b) / 2) * (AH / AW)];
/** Everything in the portrait is measured in widths of the portrait: [centre x, centre y, half width, half height]. */
export const GEO = { lens: ART.lenses.map(lens), tall: AH / AW, tip: [0.6195, 0.7535] };
export const LOOKS = ART.names;
const f = (n) => n.toFixed(5), v4 = (a) => `vec4(${a.map(f).join(",")})`;

const VERT = `#version 300 es
layout(location=0) in vec2 a; uniform vec4 quad; uniform vec2 res; out vec2 px;
void main(){ px=quad.xy+a*quad.zw; vec2 c=px/res*2.-1.; gl_Position=vec4(c.x,-c.y,0.,1.); }`;

const SCENE = HEAD + `
uniform sampler2D face, map; uniform sampler2DArray looks;
uniform vec3 cam, lamp; uniform vec2 par, fade, roll; uniform vec4 seen; uniform float live, dive, lean; uniform vec4 cards[3]; uniform vec3 cardOn; uniform vec2 clip;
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

// What is behind the glass, out of focus: the drawing, the sky without its lines, and the glow on the ground.
vec3 ground(vec2 p){ float g=smoothstep(.42,1.05,p.y/res.y); return vec3(.42,.20,.05)*g*g*(.80+.20*sin(p.x*.011+t*.25*live)); }
vec3 behind(vec2 p,float lod){
  vec2 a=L0.xy+(p-cam.xy)/cam.z, uv=vec2(a.x,a.y/TALL), e=smoothstep(vec2(-.02),vec2(.04),uv)*smoothstep(vec2(1.02),vec2(.96),uv);
  float r=length((p-vec2(res.x*.70,fade.x*.55))/(res.x*.92)*vec2(.72,1.)); vec3 c=mix(vec3(.42,.155,.045),vec3(.05,.050,.045),smoothstep(.05,.95,r));
  vec4 A=textureLod(face,clamp(uv,0.,1.),max(lod-log2(PX/float(textureSize(face,0).x)),0.))*e.x*e.y; c=c*(1.-A.a)+A.rgb;
  return mix(c,vec3(.055,.040,.030),smoothstep(fade.x,fade.y,p.y))+ground(p); }
// the same, melted: five looks at it instead of one, so no squares show
vec3 melted(vec2 p,float lod){ float r=exp2(lod)/PX*cam.z*.85; return (behind(p,lod)*2.+behind(p+vec2(r,r*.4),lod)+behind(p+vec2(-r*.4,r),lod)+behind(p+vec2(-r,-r*.4),lod)+behind(p+vec2(r*.4,-r),lod))/6.; }
float rbox(vec2 p,vec2 b,float R){ vec2 q=abs(p)-b+R; return min(max(q.x,q.y),0.)+length(max(q,0.))-R; }
vec3 spectrum(float a){ return .5+.5*cos(a+vec3(0.,2.1,4.2)); }
vec4 pane(vec2 p0,vec4 card,float seed){
  vec2 b=card.zw*.5, p=p0-card.xy-b; float R=min(26.,b.y), d=rbox(p,b,R), aa=.75/dpr;
  float sh=.55*exp(-max(rbox(p-vec2(0.,9.),b-3.,R),0.)/13.)*smoothstep(40.,16.,d);
  if(d>aa) return vec4(0.,0.,0.,sh*smoothstep(-1.,4.,d));
  vec2 e=vec2(.75,0.), outw=normalize(vec2(rbox(p+e,b,R)-rbox(p-e,b,R),rbox(p+e.yx,b,R)-rbox(p-e.yx,b,R))+1e-5), uv=p/b*.5+.5;
  float dist=max(-d,0.), bw=15., k=1.-sat(dist/bw), z=sqrt(max(1.-k*k,.001)), m=sin(asin(min(k,.999))/2.87);
  vec2 off=-outw*(k-m)*bw*2.6-p*.03*(1.-k);
  vec3 c; if(k>.0){ float s=.10+.34*k; c=vec3(behind(p0+off*(1.+s*.35),3.4).r,behind(p0+off,3.4).g,behind(p0+off*(1.-s*.35),3.4).b); } else c=behind(p0+off,3.9);
  c=mix(c,melted(p0+off*.5,5.4),.62*(1.-k*.6)); c*=vec3(.94,.95,.92); c*=.62/(.62+max(dot(c,vec3(.3,.59,.11))-.06,0.));   // bright skin is held back so white type stays easy to read
 
  // Smoked glass with a gold edge. Only shade the panes, leaving the portrait untouched.
  c=mix(c,vec3(.028,.027,.024),.89+.04*uv.y-.19*k*k);
  c+=vec3(1.,.96,.88)*(.045*exp(-dist*.055)*smoothstep(.35,-.8,p.y/b.y)+.055*bell(uv.x+uv.y*.29,.23));
  vec2 q=uv+.05*vec2(sin(uv.y*5.+t*.7*live+seed),sin(uv.x*5.5-t*.55*live)); c+=vec3(1.,.78,.35)*exp(-pow((q.x-.93)/.46,2.)-pow((q.y-1.05)/.5,2.))*.09;
  vec2 ld=(p0-lamp.xy)/vec2(95.,62.); c+=vec3(1.,.79,.38)*exp(-dot(ld,ld))*lamp.z*.17;
  float top=pow(max(dot(outw,normalize(vec2(-.35,-1.))),0.),3.), bot=pow(max(dot(outw,normalize(vec2(.35,1.))),0.),4.), lip=bell(dist-1.4,1.05), inner=bell(dist-4.6,3.), ang=atan(p.y/b.y,p.x/b.x);
  float cp=fract(ang*.15915494+.5-t*.05*live+seed*.29), comet=(exp(-cp*60.)+exp(-(1.-cp)*6.))*.62;
  vec3 rim=mix(vec3(1.,.74,.30),vec3(1.,.95,.76),sat(top+bot+comet)) + .05*spectrum(ang*2.+t*.2*live+seed);
  c+=rim*lip*(.20+top*.72+bot*.45+comet*.85)+rim*inner*(top*.11+comet*.15)+vec3(1.,.79,.40)*bell(dist-9.,4.2)*bot*.08+pow(1.-z,3.)*.07;
  float a=smoothstep(aa,-aa,d); return vec4(c*a,a+(1.-a)*sh); }

void main(){
  vec2 p=px; float aa=.8/dpr, aw=PX/(cam.z*dpr); vec2 a=L0.xy+(p-cam.xy)/cam.z;
  float cut=smoothstep(fade.x,fade.y,p.y+10.*sin(p.x*.012+1.)*(1.-dive));
  vec3 c=vec3(0.); float alpha=1.;
  vec4 G0=vec4(0.); for(int i=0;i<3;i++) if(cardOn[i]>.003){ vec4 K=pane(p,cards[i],float(i)*2.3)*cardOn[i]; if(i<2) K*=1.-smoothstep(clip.x,clip.y,p.y); G0=G0*(1.-K.a)+K; }
  if(G0.a>.996){ o=vec4(dither(G0.rgb),1.); return; }
  vec2 sun=vec2(res.x*.70,fade.x*.55);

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
  c=mix(c,sky*.80,cut)+ground(p)*(1.-dive); alpha=mix(alpha,1.,cut);
  float side=abs(p.x/res.x-.5)*2.; c*=1.-.30*smoothstep(.72,1.12,side)*(1.-dive)*(1.-cut*.6);
  c=max(c,0.)*(1.-G0.a)+G0.rgb; alpha=alpha*(1.-G0.a)+G0.a;
  o=vec4(dither(max(c,0.)),alpha); if(alpha<.003) o=vec4(0.); }`;

// Portfolio: gold with the name pressed into it.
const TYPE = HEAD + METAL + MENU_GOLD + `
uniform sampler2D glyphs; uniform vec4 box, slab; uniform float heat, show, live, press, rad;
float sd(vec2 p){ vec2 u=(p-box.xy)/box.zw; return any(greaterThan(abs(u-.5),vec2(.5)))?-20.:textureLod(glyphs,u,0.).r; }
float pill(vec2 p,vec2 b){ float R=min(rad,b.y); vec2 q=abs(p)-b+R; return min(max(q.x,q.y),0.)+length(max(q,0.))-R; }
void main(){
  vec2 b=slab.zw*.5-press*vec2(1.5,.8), q=px-slab.xy-slab.zw*.5-vec2(0.,1.5*press); float d=pill(q,b), aa=.75/dpr, a=smoothstep(aa,-aa,d);
  float on=smoothstep(0.,.3,heat*1.5-(q.x/slab.z+.5)*.6);
  // off the button: the light it throws, a thin edge below it, and its shadow
  float lip=pill(q-vec2(0.,4.*(1.-press)),b), under=smoothstep(aa,-aa,lip)*(1.-a);
  float glow=exp(-max(d,0.)/(13.+9.*press))*(.40+.28*press)*on*smoothstep(46.,14.,d), shade=.62*exp(-max(pill(q-vec2(0.,11.),b-3.),0.)/13.)*smoothstep(46.,14.,d);
  vec3 side=mix(vec3(.72,.53,.22),vec3(.26,.18,.06),smoothstep(b.y*.4,b.y+4.,q.y));
  if(a<=0.){ vec3 g=vec3(.57,.43,.17)*glow*(1.-under)+side*under; float al=max(under,shade); if(al<.004&&glow<.004){ o=vec4(0.); return; } o=vec4(dither(g)*show,al*show); return; }
  vec2 e=vec2(.75,0.), out_=normalize(vec2(pill(q+e,b)-pill(q-e,b),pill(q+e.yx,b)-pill(q-e.yx,b))+1e-5), uv=q/b*.5+.5;
  vec3 c=ember(uv,max(-d,0.),-out_,b.y*.62,t*.7*live,0.,vec2(.5+.44*sin(t*.42*live),.3),.22+.55*press);
  c=menuGold(uv,c);
  // a slow glint, as on the homepage's lettering, and the heat running in from the left as it opens
  float gx=fract(t*.09*live+.35)*3.-1.; c+=vec3(1.,.93,.8)*bell(uv.x-gx+(uv.y-.5)*.10,.030)*.55; float run=heat*1.5-uv.x*.6; c+=vec3(1.,.86,.62)*bell(run-.15,.06)*(1.-heat)*1.3;
  // the letters: ink, sunk a little, with light on their lower edge
  float g=sd(px-vec2(0.,1.5*press)), l=smoothstep(-aa,aa,g), low=smoothstep(-aa,aa,sd(px-vec2(0.,1.5*press+1.5)));
  c+=vec3(1.,.95,.72)*low*(1.-l)*.55; c=mix(c,vec3(.11,.07,.012)+vec3(.16,.11,.02)*sat(1.-g/2.2)*(1.-low),l);
  c=mix(vec3(.91,.74,.38)*(1.-l*.9),c,on);
  o=vec4(mix(side*under,dither(knee(c)),a)*show,max(a,under)*show); }`;

const same = (a, b) => a && a.length === b.length && a.every((v, i) => v === b[i]);
async function picture(name) {
  const img = new Image();
  img.src = ROOT + name;
  await img.decode();
  return img;
}

export class PhoneMenuGlass {
  constructor(canvas) {
    this.canvas = canvas;
    // Without a real GPU this would crawl, and the menu has a still version for that.
    const gl = (this.gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: true,
    }));
    if (!gl) throw Error("WebGL2 unavailable");
    this.khr = gl.getExtension("KHR_parallel_shader_compile");
    this.ratio = 3;
    this.size = null;
    this.got = new Set();
    this.queue = [];
    this.lines = 0;
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VERT);
    this.programs = Object.entries({ scene: SCENE, type: TYPE }).map(([name, src]) => {
      const p = gl.createProgram(), fs = shader(gl.FRAGMENT_SHADER, src);
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      return (this[name] = { p, fs, loc: {} });
    });

    const T = gl.TEXTURE_2D, S = gl.TEXTURE_2D_ARRAY;
    const texture = (kind) => {
      const t = gl.createTexture();
      gl.bindTexture(kind, t);
      for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(kind, wrap, gl.CLAMP_TO_EDGE);
      for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(kind, filter, gl.LINEAR);
      return t;
    };
    this.tex = { face: texture(T), map: texture(T), glyphs: texture(T), looks: texture(S) };
    for (const name of ["face", "map", "glyphs"]) {
      gl.bindTexture(T, this.tex[name]);
      gl.texImage2D(T, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    }
    gl.bindTexture(S, this.tex.looks);
    gl.texStorage3D(S, 3, gl.RGBA8, TW, TH, LOOKS.length);
    gl.texParameteri(S, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    /** Enough to open the menu: the portrait, and what is drawn in its sunglasses. */
    this.loaded = Promise.all([
      picture(PhoneMenuGlass.portrait()).then((img) => {
        this.fill(this.tex.face, img, true);
        gl.generateMipmap(T);
        gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      }),
      picture("map.png").then((img) => this.fill(this.tex.map, img, false)),
      this.look(LOOKS.indexOf("seaside")),
      this.look(LOOKS.indexOf("bones")),
    ]);
  }
  /** Phones never need more than 1,200 pixels of it. */
  static portrait() {
    return Math.min(innerWidth, innerHeight) > 600 ? "face.webp" : "face-phone.webp";
  }
  fill(texture, img, premultiply) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  }

  /* ---- what the lenses reflect ---- */
  async look(k) {
    const img = await picture(`lens-${LOOKS[k]}.webp`), { gl } = this, S = gl.TEXTURE_2D_ARRAY;
    const small = (this.small ??= document.createElement("canvas")), pen = small.getContext("2d");
    pen.imageSmoothingQuality = "high";
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (let level = 0, w = TW, h = TH, from = img; level < 3; level++, w /= 2, h /= 2) {
      if (level) {
        small.width = w;
        small.height = h;
        pen.drawImage(img, 0, 0, w, h);
        from = small;
      }
      gl.bindTexture(S, this.tex.looks);
      gl.texSubImage3D(S, level, 0, 0, k, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, from);
    }
    this.got.add(k);
  }
  /** The rest arrive once the menu has been opened, a few at a time, in the order given. */
  loadLooks(order) {
    this.queue = [...new Set([...this.queue, ...order])].filter((k) => k >= 0 && !this.got.has(k));
    while (this.lines < Math.min(4, this.queue.length)) this.line();
  }
  async line() {
    this.lines++;
    for (let k; (k = this.queue.shift()) !== undefined; ) {
      if (!this.got.has(k)) await this.look(k).catch(() => {});
      await new Promise(requestAnimationFrame);
    }
    this.lines--;
  }
  /** Someone is pointing at a choice: its pictures go to the front of the line. */
  hurry(looks) {
    this.queue.unshift(...looks);
    this.loadLooks([]);
  }
  /** The next page needs the connection more. */
  rest() {
    this.queue = [];
  }

  /** True once both programs have linked. Compiles off the main thread where the driver can. */
  ready() {
    if (this.linked) return true;
    const { gl, khr } = this;
    if (khr && this.programs.some(({ p }) => !gl.getProgramParameter(p, khr.COMPLETION_STATUS_KHR))) return false;
    for (const it of this.programs) {
      if (!gl.getProgramParameter(it.p, gl.LINK_STATUS))
        throw Error(gl.getShaderInfoLog(it.fs) || gl.getProgramInfoLog(it.p) || "The menu's shaders did not link");
      for (let i = gl.getProgramParameter(it.p, gl.ACTIVE_UNIFORMS); i-- > 0; ) {
        const u = gl.getActiveUniform(it.p, i);
        it.loc[u.name] = { at: gl.getUniformLocation(it.p, u.name), type: u.type, last: null };
      }
    }
    return (this.linked = true);
  }
  fit(W, H) {
    const dpr = Math.min(devicePixelRatio || 1, this.ratio), key = [W, H, dpr].join();
    if (this.size?.key === key) return;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.size = { key, W, H, dpr };
  }
  /** The word's letters as signed distances in CSS pixels, positive inside. */
  setWord(distances, w, h) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.tex.glyphs);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, distances);
  }
  draw(scene, word) {
    const { gl } = this, { W, H, dpr } = this.size, shared = { res: [W, H], dpr, t: scene.t, live: scene.live };
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.pass(this.scene, { ...scene, ...shared, quad: [0, 0, W, H] });
    if (word && word.show > 0.004) {
      const [x, y, w, h] = word.slab;
      this.pass(this.type, { ...word, ...shared, quad: [x - 46, y - 46, w + 92, h + 92] });
    }
  }
  pass({ p, loc }, values) {
    const { gl } = this;
    gl.useProgram(p);
    let unit = 0;
    for (const name in this.tex)
      if (loc[name]) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(name === "looks" ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, this.tex[name]);
        values[name] = unit++;
      }
    gl.activeTexture(gl.TEXTURE0);
    for (const name in values) {
      const u = loc[name];
      if (!u) continue;
      const v = typeof values[name] === "number" ? [values[name]] : values[name];
      if (same(u.last, v)) continue;
      u.last = Array.from(v);
      if (u.type === gl.FLOAT) gl.uniform1fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, v);
      else gl.uniform1i(u.at, v[0]);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  dispose() {
    this.rest();
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
