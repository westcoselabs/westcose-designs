/* The stage behind capabilities-e.html.
   One logo, seven materials, one canvas. The logo is the vector in mark.json; every material is worked out from it
   while the page runs (no pictures of the logo are loaded):
     0 sketch · 1 vector · 2 neon on brick · 3 ink plates · 4 thread · 5 metal · 6 characters
   Six seams cut the canvas into seven. Moving the seams is the whole transition.
   Units: the logo is 500 wide and 151 tall, y down. u = x + SLANT * (y - MID) runs along the slanted seams. */
import * as T from "three";
import M from "./mark.json";
const W = 500,
  H = 151,
  MID = 75.5,
  PAD = 44,
  SLANT = 0.34;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- distance field ---------- */
const cv = document.createElement("canvas"),
  cx = cv.getContext("2d", { willReadFrequently: true });
const INF = 1e20;
function edt(g, w, h) {
  const n = Math.max(w, h),
    f = new Float32Array(n),
    v = new Uint16Array(n),
    z = new Float32Array(n + 1);
  const run = (off, step, len) => {
    for (let q = 0; q < len; q++) f[q] = g[off + q * step];
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1, s; q < len; q++) {
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    for (let q = 0, j = 0; q < len; q++) {
      while (z[j + 1] < q) j++;
      const r = v[j],
        d = q - r;
      g[off + q * step] = f[r] + d * d;
    }
  };
  for (let x = 0; x < w; x++) run(x, w, h);
  for (let y = 0; y < h; y++) run(y * w, 1, w);
}
function field(paint, s) {
  const w = Math.round((W + 2 * PAD) * s),
    h = Math.round((H + 2 * PAD) * s),
    n = w * h;
  cv.width = w;
  cv.height = h;
  cx.setTransform(s, 0, 0, s, PAD * s, PAD * s);
  cx.fillStyle = cx.strokeStyle = "#fff";
  paint(cx);
  const px = cx.getImageData(0, 0, w, h).data,
    o = new Float32Array(n),
    i = new Float32Array(n),
    d = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const a = px[k * 4 + 3] / 255,
      e = 0.5 - a;
    o[k] = a >= 1 ? 0 : a <= 0 ? INF : e > 0 ? e * e : 0;
    i[k] = a >= 1 ? INF : a <= 0 ? 0 : e < 0 ? e * e : 0;
  }
  edt(o, w, h);
  edt(i, w, h);
  for (let k = 0; k < n; k++) d[k] = (Math.sqrt(o[k]) - Math.sqrt(i[k])) / s;
  return { d, w, h, s };
}
const probe = (f, x, y) => {
  const a = clamp((x + PAD) * f.s - 0.5, 0, f.w - 1.001),
    b = clamp((y + PAD) * f.s - 0.5, 0, f.h - 1.001);
  const i = a | 0,
    j = b | 0,
    u = a - i,
    v = b - j,
    k = j * f.w + i,
    d = f.d;
  return (
    (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) +
    (d[k + f.w] * (1 - u) + d[k + f.w + 1] * u) * v
  );
};

/* ---------- outlines ---------- */
const copy = (cs) => cs.map((c) => c.map((p) => p.slice()));
function tracePath(c, contour) {
  c.moveTo(contour[0][0], contour[0][1]);
  for (let i = 1; i < contour.length; i++) {
    const s = contour[i];
    c.bezierCurveTo(s[0], s[1], s[2], s[3], s[4], s[5]);
  }
  c.closePath();
}
const paintGroups = (cs, groups) => (c) =>
  groups.forEach((g) => {
    c.beginPath();
    g.forEach((i) => tracePath(c, cs[i]));
    c.fill("evenodd");
  });

/* marching squares, for letters that arrive as a font instead of a drawing */
function contoursOf(f, step) {
  const nx = Math.floor((W + 2 * PAD) / step),
    ny = Math.floor((H + 2 * PAD) / step),
    at = new Float32Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++)
      at[j * (nx + 1) + i] = probe(f, i * step - PAD, j * step - PAD);
  const next = new Map(),
    pt = new Map();
  const edge = (i, j, dir) => {
    const key = (j * (nx + 1) + i) * 2 + dir;
    if (!pt.has(key)) {
      const a = at[j * (nx + 1) + i],
        b = dir ? at[(j + 1) * (nx + 1) + i] : at[j * (nx + 1) + i + 1],
        t = a / (a - b);
      pt.set(
        key,
        dir
          ? [i * step - PAD, (j + t) * step - PAD]
          : [(i + t) * step - PAD, j * step - PAD],
      );
    }
    return key;
  };
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * (nx + 1) + i;
      const c =
        (at[k] < 0 ? 8 : 0) |
        (at[k + 1] < 0 ? 4 : 0) |
        (at[k + nx + 2] < 0 ? 2 : 0) |
        (at[k + nx + 1] < 0 ? 1 : 0);
      if (!c || c === 15) continue;
      const t = () => edge(i, j, 0),
        b = () => edge(i, j + 1, 0),
        l = () => edge(i, j, 1),
        r = () => edge(i + 1, j, 1),
        go = (p, q) => next.set(p, q);
      switch (c) {
        case 1:
          go(l(), b());
          break;
        case 2:
          go(b(), r());
          break;
        case 3:
          go(l(), r());
          break;
        case 4:
          go(r(), t());
          break;
        case 5:
          go(l(), t());
          go(r(), b());
          break;
        case 6:
          go(b(), t());
          break;
        case 7:
          go(l(), t());
          break;
        case 8:
          go(t(), l());
          break;
        case 9:
          go(t(), b());
          break;
        case 10:
          go(t(), r());
          go(b(), l());
          break;
        case 11:
          go(t(), r());
          break;
        case 12:
          go(r(), l());
          break;
        case 13:
          go(r(), b());
          break;
        case 14:
          go(b(), l());
          break;
      }
    }
  const out = [];
  while (next.size) {
    let k = next.keys().next().value;
    const ring = [];
    while (next.has(k)) {
      ring.push(pt.get(k));
      const q = next.get(k);
      next.delete(k);
      k = q;
    }
    if (ring.length > 8) out.push(ring);
  }
  return out;
}
const area = (r) =>
  r.reduce((s, p, i) => {
    const q = r[(i + 1) % r.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0) / 2;
const inside = (p, r) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i],
      b = r[j];
    if (
      a[1] > p[1] !== b[1] > p[1] &&
      p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]
    )
      c = !c;
  }
  return c;
};

/* ---------- shaders ---------- */
const HEAD = `
uniform vec2 uRes; uniform vec3 uView; uniform float uT;
vec2 here(){ return uView.xy+(gl_FragCoord.xy-.5*uRes)*vec2(1.,-1.)*uView.z; }
float along(vec2 p){ return p.x+${SLANT}*(p.y-${MID}); }
`;
const FULL = `void main(){ gl_Position=vec4(position.xy,0.,1.); }`;
const SURFACE =
  HEAD +
  `
uniform float uSeam[6]; uniform sampler2D uField,uWall,uAtlas,uCode,uInk;
uniform float uDraw,uLayer[5],uSpread,uPlate[4],uSew,uType,uCell,uEdge; uniform vec3 uAccent; uniform vec2 uNeedle;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.5+vn(p*2.03+7.)*.28+vn(p*4.1+3.)*.15+vn(p*8.3)*.07; }
float sd(vec2 p){ vec2 q=clamp(p,vec2(${-PAD + 1}.),vec2(${W + PAD - 1}.,${H + PAD - 1}.)); return texture2D(uField,(q+${PAD}.)/vec2(${W + 2 * PAD}.,${H + 2 * PAD}.)).r+length(p-q); }
float ln(float d,float w,float px){ return 1.-smoothstep(w-px*.6,w+px*.6,abs(d)); }

vec3 sketch(vec2 p,float px){
  float tooth=vn(p*3.1)*.55+vn(p*7.3+4.)*.45, u=along(p);
  vec3 c=vec3(.918,.886,.812)*(.955+.07*fbm(p*.9)+.03*(tooth-.5));
  float guide=ln(p.y-1.,.22,px)+ln(p.y-62.,.22,px)+ln(p.y-113.,.22,px)+ln(p.y-150.,.22,px);
  guide+=ln((fract((p.x+.42*p.y)/46.)-.5)*46.,.18,px)*.8;
  c=mix(c,vec3(.36,.60,.74),clamp(guide,0.,1.)*.34*(.5+.7*tooth));
  vec2 w=(vec2(vn(p*.11+3.),vn(p*.11+19.))-.5)*3.;
  float a=sd(p+w*.8),b=sd(p-w*.9+.35),e=sd(p+w.yx*1.5);
  float front=uDraw*700.-60.+14.*(vn(vec2(p.y*.12,2.))-.5);
  float on=smoothstep(front,front-16.,u), on2=smoothstep(front-60.,front-115.,u+12.*vn(p*.1));
  float line=(1.-smoothstep(.35,1.3,abs(a)))*.95+(1.-smoothstep(.2,1.,abs(b)))*.75*on2+(1.-smoothstep(.1,.8,abs(e-.4)))*.4;
  float q1=(p.x*.80+p.y*.60+1.2*vn(p*.10))*.42, q2=(p.x*.64-p.y*.77+1.2*vn(p*.09+9.))*.36, low=smoothstep(60.,138.,p.y+34.*(vn(p*.035)-.3));
  float s1=vn(vec2(floor(q1)*5.3,(p.y*.80-p.x*.60)*.075)), s2=vn(vec2(floor(q2)*3.7+40.,(p.y*.64+p.x*.77)*.07));
  float hat=(1.-smoothstep(.10,.36,abs(fract(q1)-.5)))*smoothstep(.12,.5,s1)*.85+(1.-smoothstep(.06,.30,abs(fract(q2)-.5)))*smoothstep(.38,.62,s2)*.8*low+.16*low;
  float shade=mix(.5,1.15,smoothstep(20.,120.,p.y+26.*vn(p*.04)));
  float fill=smoothstep(-.1,-1.4,a)*hat*shade*on2;
  float g=clamp(line*on+fill*.8,0.,1.)*mix(.42,1.,smoothstep(.22,.62,tooth));
  c=mix(c,vec3(.135,.14,.16),g*.96);
  vec4 k=texture2D(uInk,(p+${PAD}.)/vec2(${W + 2 * PAD}.,${H + 2 * PAD}.));
  vec2 ok=step(vec2(${-PAD}.),p)*step(p,vec2(${W + PAD}.,${H + PAD}.));
  float ka=k.a*ok.x*ok.y*mix(.5,1.,smoothstep(.2,.55,tooth));
  return mix(c,k.rgb/max(k.a,.001)*(.9+.2*tooth),ka);
}
vec3 vector(vec2 p,float px){
  float d=sd(p); vec3 c=vec3(.072,.078,.09);
  vec2 g=abs(fract(p/10.-.5)-.5)*10., G=abs(fract(p/50.-.5)-.5)*50.;
  c+=.022*(1.-smoothstep(0.,px*1.1,min(g.x,g.y)))+.035*(1.-smoothstep(0.,px*1.1,min(G.x,G.y)));
  c=mix(c,mix(c,vec3(.22,.47,.82),.42),smoothstep(px,-px,d));
  return mix(c,vec3(.42,.70,1.),ln(d,px*1.,px));
}
vec3 neon(vec2 p,float px){
  float d=sd(p); vec2 q=floor(p/5.);
  vec3 check=vec3(mod(q.x+q.y,2.)<1.?.20:.155);
  vec3 brick=texture2D(uWall,p/212.).rgb;
  float lum=dot(brick,vec3(.33));
  vec3 c=mix(check,brick*.34,uLayer[0]);
  float s=smoothstep(5.,-3.,sd(p-vec2(3.5,6.)));
  c*=1.-.72*s*uLayer[1];
  float t1=abs(d+3.1)-1.05, t2=abs(d-4.8)-.6, in1=smoothstep(1.,-5.,d);
  float hum=.94+.06*sin(uT*31.)*sin(uT*7.3);
  float g1=exp(-max(t1,0.)/1.1)*.55+exp(-max(t1,0.)/5.)*.34*(1.-.5*in1)+exp(-max(d,0.)/34.)*.44*(1.-.62*in1), g2=exp(-max(t2,0.)/1.1)*.5+exp(-max(t2,0.)/14.)*.42;
  vec3 o=vec3(1.,.33,.07),te=vec3(.13,.83,.77);
  c+=(mix(vec3(.10),brick*2.1+lum*.5,uLayer[0])*(g1*o*1.2+g2*te*.75)+o*g1*g1*.25+te*g2*g2*.15)*uLayer[3]*hum;
  float b1=smoothstep(px,-px,t1), b2=smoothstep(px,-px,t2);
  vec3 lit1=mix(o,vec3(1.,.93,.80),smoothstep(0.,-.8,t1)*mix(.35,1.,uLayer[3])), lit2=mix(te,vec3(.88,1.,.98),smoothstep(.1,-.5,t2)*mix(.4,1.,uLayer[3]));
  c=mix(c,lit1,b1*uLayer[2]); c=mix(c,lit2,b2*uLayer[2]);
  c+=(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)*.085*uLayer[4];
  return c;
}
float dots(vec2 p,float ang,float tone,float cell,float px){
  float s=sin(ang),k=cos(ang); vec2 q=mat2(k,-s,s,k)*p/cell*6.28318;
  float v=.5+.25*(cos(q.x)+cos(q.y)), aa=max(px/cell*1.5,.02);
  return smoothstep(1.-tone-aa,1.-tone+aa,v);
}
float block(vec2 p){ float m=1e3; for(int i=0;i<8;i++) m=min(m,sd(p-vec2(1.05,.92)*float(i)*1.45)); return m; }
float marks(vec2 p,float px){
  vec2 q=vec2(min(abs(p.x+26.),abs(p.x-526.)),p.y-75.5); float r=length(q), m=ln(r-4.,.28,px)+(abs(q.x)<7.&&abs(q.y)<7.?ln(q.x,.22,px)+ln(q.y,.22,px):0.);
  vec2 c=vec2(abs(p.x-250.)-268.,abs(p.y-75.5)-92.); m+=(c.x>2.&&c.x<13.?ln(c.y,.2,px):0.)+(c.y>2.&&c.y<13.?ln(c.x,.2,px):0.);
  return clamp(m,0.,1.);
}
vec3 plates(vec2 p,float px){
  vec3 c=vec3(.945,.917,.850)*(.97+.05*fbm(p*.8)); float k=uSpread;
  float sp=mix(.86,1.,smoothstep(.16,.5,vn(p*2.3)));
  vec2 a=p-vec2(-17.,13.)*k,b=p-vec2(15.,-12.)*k,r=p-vec2(22.,9.)*k,q=p-vec2(-9.,-15.)*k;
  float wa=smoothstep(px,-px,block(a)-.5)*smoothstep(-px,px,sd(a)+.9)*dots(a,.785,mix(1.,.40,smoothstep(40.,168.,a.y+a.x*.04)),3.1,px);
  float A=max(wa,marks(a,px))*uPlate[0]*sp;
  float B=max(smoothstep(px,-px,sd(b)-.7),marks(b,px))*uPlate[1]*sp;
  float R=max(smoothstep(px,-px,sd(r)-.3)*dots(r,1.309,clamp((r.y-2.)/122.,.10,.98),2.7,px),marks(r,px))*uPlate[2]*sp;
  float dk=sd(q),bl=block(q);
  float K=max(max(smoothstep(px,-px,abs(dk-.5)-.95),smoothstep(px,-px,abs(bl-.9)-.55)),marks(q,px))*uPlate[3]*sp;
  c*=mix(vec3(1.),vec3(.06,.56,.56),A); c*=mix(vec3(1.),vec3(1.,.79,.17),B); c*=mix(vec3(1.),vec3(.94,.25,.20),R); c*=mix(vec3(1.),vec3(.10,.095,.10),K);
  return c;
}
vec3 cloth(vec2 p,float px){
  float a=(p.x+p.y)*2.55,b=(p.x-p.y)*2.55, tw=.5+.5*sin(a+.8*sin(b));
  vec2 l=(p-vec2(190.,30.))/vec2(330.,190.); float lit=exp(-dot(l,l));
  vec3 c=vec3(.070,.078,.088)*(.42+.95*tw)*(.55+.9*lit)*(.8+.4*fbm(p*1.9));
  float d=sd(p), dash=step(.42,fract((p.x*.6-p.y)*.16));
  c=mix(c,vec3(.82,.80,.74),ln(d,.42,px)*.5*dash*(1.-smoothstep(.97,1.,uSew)));
  float r=length(p-uNeedle); c+=vec3(1.,.45,.15)*(ln(r-5.5,.45,px)+smoothstep(1.4,.6,r))*step(.002,uSew)*step(uSew,.998);
  return c;
}
vec3 studio(vec2 p,float px){
  vec3 c=mix(vec3(.020,.034,.046),vec3(.012,.013,.017),smoothstep(-40.,120.,p.y));
  float t=(p.y+10.)/60.; c+=vec3(.10,.30,.33)*.20*exp(-t*t);
  float h=p.y-133.,f=h/(h<0.?30.:15.),w=(p.x-270.)/260.; c+=vec3(1.,.36,.10)*.22*exp(-f*f)*exp(-w*w);
  float z=26./(max(h,0.)+1.5),x=(p.x-250.)*z*.055,z4=z*4.;
  float g=max(1.-smoothstep(0.,fwidth(x)*1.1,abs(fract(x-.5)-.5)),1.-smoothstep(0.,fwidth(z4)*1.1,abs(fract(z4-.5)-.5)));
  return c+vec3(.30,.62,.64)*g*.28*smoothstep(0.,16.,h);
}
vec3 chars(vec2 p,float px){
  vec2 cell=vec2(2.9,5.2)*uCell, q=(p+${PAD}.)/cell, id=floor(q), f=fract(q);
  float ch=floor(texture2D(uCode,(mod(id+vec2(0.,3.),vec2(128.,64.))+.5)/vec2(128.,64.)).r*255.+.5);
  vec2 sheet=vec2(16.,6.), at=vec2(mod(ch,16.),floor(ch/16.)), uv=(at+clamp(f,.02,.98))/sheet;
  float a=textureGrad(uAtlas,uv,dFdx(p)/cell/sheet,dFdy(p)/cell/sheet).r;
  float e=sd(p), in1=smoothstep(px,-px,e), n=h1(vec2(floor(id.x/6.+h1(vec2(id.y,3.))*5.),id.y));
  vec3 hot=n<.5?uAccent:n<.74?vec3(.47,.84,.80):vec3(.93,.91,.86);
  vec2 size=vec2(${W + 2 * PAD}.,${H + 2 * PAD}.)/cell; float t=(id.y+clamp(q.x/size.x,0.,1.))/size.y, typed=step(t,uType*1.02);
  vec3 c=vec3(.034,.046,.060); c=mix(c,vec3(.115,.165,.215),a*(.7+.3*n));
  c=mix(c,hot,clamp(a*1.25,0.,1.)*in1*typed); c+=uAccent*in1*typed*.17; c+=uAccent*typed*.75*(1.-smoothstep(px*.6,px*1.8,abs(e)));
  float cur=step(abs(t-uType*1.02),.55/size.y/size.x)*step(.002,uType)*step(uType,.985);
  return mix(c,vec3(1.,.95,.88),cur);
}
void main(){
  vec2 p=here(); float u=along(p),px=uView.z,m=0.,near=1e4,lft=1e4;
  for(int i=0;i<6;i++){ float s=u-uSeam[i]; m+=step(0.,s); near=min(near,abs(s)); if(s>=0.) lft=min(lft,s); }
  near*=.947; lft*=.947;
  vec3 c;
  if(m<.5) c=sketch(p,px); else if(m<1.5) c=vector(p,px); else if(m<2.5) c=neon(p,px); else if(m<3.5) c=plates(p,px);
  else if(m<4.5) c=cloth(p,px); else if(m<5.5) c=studio(p,px); else c=chars(p,px);
  c*=1.-.42*exp(-lft/(px*9.));
  c=mix(c,mix(vec3(.047,.047,.043),vec3(1.,.95,.86),uEdge),1.-smoothstep(px*(1.1+.5*uEdge),px*(2.1+.6*uEdge),near));
  c+=vec3(1.,.42,.12)*exp(-near/(px*26.))*uEdge*.5;
  gl_FragColor=vec4(c,1.);
}`;
const SPAN = `uniform vec2 uSpan; void keep(){ float u=along(here()); if(u<uSpan.x||u>uSpan.y) discard; }`;
const CLIP = `uniform vec2 uRes; uniform vec3 uView; vec4 clipAt(vec2 p){ return vec4((p-uView.xy)/uView.z/(.5*uRes)*vec2(1.,-1.),0.,1.); }`;
/* one quad per stitch, lit as a round twisted thread that bows over the padding */
const SEWN_V =
  CLIP +
  `
attribute vec4 seg; attribute vec3 thr; uniform float uFat; uniform vec2 uShift; varying vec2 vDir; varying float vA,vS,vL,vR;
void main(){ vec2 a=seg.xy,b=seg.zw,d=b-a; float l=max(length(d),.001); d/=l; vec2 n=vec2(-d.y,d.x);
  vec2 p=mix(a-d*uFat*.5,b+d*uFat*.5,position.x)+n*position.y*uFat+uShift;
  vDir=d; vA=mix(thr.x,thr.y,position.x); vS=position.y; vL=thr.z; vR=fract(sin(dot(seg.xy,vec2(12.98,78.23)))*43758.5); gl_Position=clipAt(p); }`;
const SEWN_F =
  HEAD +
  SPAN +
  `
uniform vec3 uThread; uniform float uShade; varying vec2 vDir; varying float vA,vS,vL,vR;
void main(){ keep(); if(uShade>.5){ gl_FragColor=vec4(0.,0.,0.,.11*(1.-vS*vS)); return; }
  float edge=min(vA,1.-vA)*vL; vec2 n=vec2(-vDir.y,vDir.x); float bow=(vA-.5)*.9*smoothstep(1.,6.,vL);
  vec3 nor=normalize(vec3(n*vS*.85+vDir*bow,sqrt(max(0.,1.-vS*vS*.75)))), L=normalize(vec3(-.30,-.52,.80)), h=normalize(L+vec3(0.,0.,1.));
  vec3 t=normalize(vec3(vDir+n*.28,-bow*.8)); float th=dot(t,h), sheen=pow(max(0.,1.-th*th),22.);
  float ply=.88+.12*sin(vA*vL*3.4+vS*3.), dif=max(dot(nor,L),0.);
  vec3 c=uThread*(.16+.88*dif)*ply*(.90+.18*vR)+mix(uThread,vec3(1.),.55)*sheen*.22;
  c*=mix(.34,1.,smoothstep(0.,2.6,edge))*mix(.62,1.,1.-vS*vS);
  gl_FragColor=vec4(c,1.); }`;
const SWELL = `#include <normal_fragment_maps>
{ vec2 b=vec2(${W + 2 * PAD}.,${H + 2 * PAD}.); vec2 g=vec2(0.); float d=0.;
  for(int i=0;i<3;i++){ float e=1.+float(i)*1.1; vec2 x=vec2(e,0.)/b,y=vec2(0.,e)/b,uv=(vM+${PAD}.)/b; float l=texture2D(uField,uv-x).r,r=texture2D(uField,uv+x).r,u=texture2D(uField,uv-y).r,o=texture2D(uField,uv+y).r; g+=vec2(r-l,o-u)/(2.*e); d+=(l+r+u+o)*.25; }
  g/=3.; d/=3.; vec3 nz=normalize(cross(vTy,vTx)), side=normalize(vTx*g.x+vTy*g.y+nz*1e-4); float c=clamp(dot(normal,nz),-1.,1.);
  vec3 soft=side*sqrt(1.-c*c)+nz*c; float k=1.-smoothstep(0.,10.5,-d); soft+=side*min(length(g),1.)*k*k*1.15*smoothstep(.90,.995,abs(c));
  normal=normalize(soft); }`;
/* anchor points (0), handle ends (1) and handle arms (2), all a fixed size on screen */
const BITS_V =
  CLIP +
  `
attribute vec4 bit; attribute vec2 kind; uniform float uPop,uDpr,uBig; uniform vec2 uHot; varying vec2 vQ; varying float vK,vH;
void main(){ vec2 a=bit.xy,b=bit.zw; vK=kind.x; float wait=clamp(uPop*1.6-kind.y*.6,0.,1.), z=wait*wait*(3.-2.*wait); vQ=position.xy; vec4 c;
  vH=1.-step(.6,distance(a,uHot));
  if(vK>1.5){ b=mix(a,b,z); vec2 d=normalize(b-a+1e-5),n=vec2(-d.y,d.x); c=clipAt(mix(a,b,position.x)); c.xy+=n*vec2(1.,-1.)*position.y*.62*uDpr/(.5*uRes); }
  else { vec2 at=vK>.5?mix(b,a,z):a; float s=(vK>.5?2.5:3.7+vH*2.6)*uDpr*uBig*z; c=clipAt(at); c.xy+=vec2(position.x*2.-1.,position.y)*s/(.5*uRes); }
  gl_Position=c; }`;
const BITS_F =
  HEAD +
  SPAN +
  `varying vec2 vQ; varying float vK,vH;
void main(){ keep(); vec3 blue=vec3(.42,.70,1.); if(vK>1.5){ gl_FragColor=vec4(blue,.5); return; }
  vec2 q=vec2(vQ.x*2.-1.,vQ.y); if(vK>.5){ if(length(q)>1.) discard; gl_FragColor=vec4(blue,1.); return; }
  float e=max(abs(q.x),abs(q.y)); gl_FragColor=vec4(mix(vH>.5?vec3(1.,.42,.12):vec3(.98),blue*.8,step(.62,e)),1.); }`;

export function createStage(canvas, opt) {
  let disposed = false;
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: false,
  });
  gl.autoClear = false;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.12;
  const V2 = T.Vector2,
    C3 = (r, g, b) => new T.Vector3(r, g, b);
  const blank = new T.DataTexture(new Uint8Array(4), 1, 1);
  blank.needsUpdate = true;

  /* shared by every draw */
  const base = {
    uRes: { value: new V2(1, 1) },
    uView: { value: C3(250, MID, 1) },
    uT: { value: 0 },
  };
  const U = {
    ...base,
    uSeam: { value: new Float32Array(6) },
    uField: { value: null },
    uWall: { value: blank },
    uAtlas: { value: null },
    uCode: { value: null },
    uInk: { value: null },
    uDraw: { value: 1 },
    uLayer: { value: new Float32Array([1, 1, 1, 1, 1]) },
    uSpread: { value: 0 },
    uPlate: { value: new Float32Array([1, 1, 1, 1]) },
    uSew: { value: 1 },
    uType: { value: 1 },
    uCell: { value: 1 },
    uEdge: { value: 0 },
    uAccent: { value: C3(0.945, 0.353, 0.09) },
    uNeedle: { value: new V2(-999, -999) },
  };
  const uThread = { value: C3(0.93, 0.9, 0.83) },
    uWireU = { value: 1e4 };

  /* the surface every material is painted on */
  const flat = new T.Scene(),
    eye = new T.PerspectiveCamera();
  const sheet = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: U,
      vertexShader: FULL,
      fragmentShader: SURFACE,
      depthTest: false,
      depthWrite: false,
    }),
  );
  sheet.frustumCulled = false;
  flat.add(sheet);

  /* brick, inlined so the page also works opened from disk */
  const wall = new Image();
  wall.onload = () => {
    const t = new T.Texture(wall);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = T.NoColorSpace;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    U.uWall.value = t;
    api.dirty = true;
  };
  wall.src = M.wall;

  /* characters: an atlas of printable ASCII, and the page's own stylesheet to fill the grid with */
  const ac = document.createElement("canvas");
  ac.width = 16 * 40;
  ac.height = 6 * 72;
  const ax = ac.getContext("2d"),
    atlas = new T.CanvasTexture(ac);
  atlas.flipY = false;
  atlas.colorSpace = T.NoColorSpace;
  atlas.minFilter = T.LinearMipmapLinearFilter;
  atlas.generateMipmaps = true;
  U.uAtlas.value = atlas;
  const setType = () => {
    if (disposed) return;
    ax.fillStyle = "#000";
    ax.fillRect(0, 0, ac.width, ac.height);
    ax.fillStyle = "#fff";
    ax.font =
      "700 55px CapabilitiesMono, ui-monospace, Menlo, Consolas, monospace";
    ax.textAlign = "center";
    for (let i = 1; i < 95; i++)
      ax.fillText(
        String.fromCharCode(32 + i),
        (i % 16) * 40 + 20,
        (i >> 4) * 72 + 53,
      );
    atlas.needsUpdate = true;
    api.dirty = true;
  };
  const src =
      (opt.source || "").replace(/\s+/g, " ").replace(/[^\x20-\x7e]/g, "") ||
      "westcose ",
    codes = new Uint8Array(128 * 64 * 4);
  for (let i = 0; i < 128 * 64; i++) {
    codes[i * 4] = src.charCodeAt(i % src.length) - 32;
    codes[i * 4 + 3] = 255;
  }
  const ct = new T.DataTexture(codes, 128, 64);
  ct.minFilter = ct.magFilter = T.NearestFilter;
  ct.needsUpdate = true;
  U.uCode.value = ct;

  /* the visitor's drawing */
  const pad = document.createElement("canvas");
  pad.width = (W + 2 * PAD) * 2;
  pad.height = (H + 2 * PAD) * 2;
  const pen = pad.getContext("2d");
  pen.setTransform(2, 0, 0, 2, PAD * 2, PAD * 2);
  pen.lineCap = pen.lineJoin = "round";
  const clear = new T.DataTexture(new Uint8Array(4), 1, 1);
  clear.needsUpdate = true;
  const inkT = new T.CanvasTexture(pad);
  inkT.flipY = false;
  inkT.premultiplyAlpha = true;
  inkT.colorSpace = T.NoColorSpace;
  inkT.generateMipmaps = false;
  inkT.minFilter = T.LinearFilter;
  U.uInk.value = inkT;

  /* instanced quads: thread and anchor points */
  const quad = () => {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      "position",
      new T.BufferAttribute(
        new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]),
        3,
      ),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.instanceCount = 0;
    return g;
  };
  const layer = (g, vs, fs, u, blend) => {
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader: vs,
        fragmentShader: fs,
        transparent: !!blend,
        depthTest: false,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    m.frustumCulled = false;
    const s = new T.Scene();
    s.add(m);
    return s;
  };
  const span4 = { value: new V2() },
    span1 = { value: new V2() },
    span5 = { value: new V2() };
  const sewU = { ...base, uSpan: span4, uThread };
  const anchorsU = {
    ...base,
    uSpan: span1,
    uPop: { value: 1 },
    uDpr: { value: 1 },
    uBig: { value: 1 },
    uHot: { value: new V2(-999, -999) },
  };

  /* metal: a small sunset to reflect */
  const envScene = new T.Scene();
  envScene.add(
    new T.Mesh(
      new T.SphereGeometry(50, 48, 32),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader:
          "varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: `varying vec3 v; void main(){ float y=v.y; vec3 c=mix(vec3(.02,.10,.13),vec3(.16,.62,.66),smoothstep(.95,.18,y)); c=mix(c,vec3(1.7,1.15,.62),smoothstep(.22,.03,y)); c=mix(c,vec3(1.5,.34,.06),smoothstep(.05,-.015,y)); c=mix(c,vec3(.045,.022,.026),smoothstep(-.02,-.08,y)); c=mix(c,vec3(.34,.12,.05),smoothstep(-.12,-.75,y)); gl_FragColor=vec4(c,1.); }`,
      }),
    ),
  );
  const lamp = (x, y, z, w, h, k) => {
    const b = new T.Mesh(
      new T.BoxGeometry(w, h, 0.5),
      new T.MeshBasicMaterial({ color: new T.Color(k, k * 0.96, k * 0.88) }),
    );
    b.position.set(x, y, z);
    b.lookAt(0, 0, 0);
    envScene.add(b);
  };
  lamp(-16, 18, 14, 12, 3, 9);
  lamp(20, 10, 16, 3, 12, 6);
  lamp(-24, 2, -6, 2, 16, 4);
  const generator = new T.PMREMGenerator(gl);
  const environment = generator.fromScene(envScene, 0.012);
  const env = environment.texture;
  generator.dispose();
  envScene.traverse((object) => {
    object.geometry?.dispose();
    object.material?.dispose();
  });
  const clipIn = (mat, wire) => {
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, base, {
        uSpan: span5,
        uWireU,
        uField: U.uField,
      });
      if (!wire) {
        s.vertexShader = s.vertexShader
          .replace(
            "#include <common>",
            "#include <common>\nvarying vec2 vM; varying vec3 vTx,vTy;",
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>\n vM=vec2(position.x+${W / 2}.,${MID}-position.y); vTx=normalMatrix*vec3(1.,0.,0.); vTy=normalMatrix*vec3(0.,-1.,0.);`,
          );
        s.fragmentShader = s.fragmentShader.replace(
          "#include <normal_fragment_maps>",
          SWELL,
        );
      }
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\n" +
            HEAD +
            "uniform vec2 uSpan; uniform float uWireU;" +
            (wire
              ? ""
              : "uniform sampler2D uField; varying vec2 vM; varying vec3 vTx,vTy;"),
        )
        .replace(
          "#include <clipping_planes_fragment>",
          `{ float u_=along(here()); if(u_<uSpan.x||u_>uSpan.y||u_${wire ? "<" : ">"}uWireU) discard; }`,
        );
    };
    mat.customProgramCacheKey = () => "mark" + wire;
    return mat;
  };
  const metal = clipIn(
    new T.MeshPhysicalMaterial({
      color: 0xfff6ea,
      metalness: 1,
      roughness: 0.13,
      envMap: env,
      envMapIntensity: 1.25,
      clearcoat: 0.5,
      clearcoatRoughness: 0.08,
    }),
    false,
  );
  const wires = clipIn(
    new T.MeshBasicMaterial({
      color: 0x78d5cd,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    }),
    true,
  );
  const solid = new T.Scene(),
    spin = new T.Group(),
    body = new T.Mesh(new T.BufferGeometry(), metal),
    cage = new T.Mesh(body.geometry, wires);
  spin.add(body, cage);
  solid.add(spin);

  /* ---------- a mark = everything worked out from one set of outlines ---------- */
  const toTexture = (f) => {
    const a = new Uint16Array(f.d.length);
    for (let k = 0; k < a.length; k++)
      a[k] = T.DataUtils.toHalfFloat(clamp(f.d[k], -200, 200));
    const t = new T.DataTexture(a, f.w, f.h, T.RedFormat, T.HalfFloatType);
    t.unpackAlignment = 1;
    t.minFilter = t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
    return t;
  };
  function Mark() {
    const g4 = quad(),
      g1 = quad();
    return {
      tex: null,
      geo: null,
      g4,
      g1,
      count: 0,
      segs: null,
      sewn: layer(g4, SEWN_V, SEWN_F, {
        ...sewU,
        uFat: { value: 0.86 },
        uShift: { value: new V2() },
        uShade: { value: 0 },
      }),
      shade: layer(
        g4,
        SEWN_V,
        SEWN_F,
        {
          ...sewU,
          uFat: { value: 3.4 },
          uShift: { value: new V2(2.2, 3.4) },
          uShade: { value: 1 },
        },
        true,
      ),
      bits: layer(g1, BITS_V, BITS_F, anchorsU, true),
      setField(f) {
        if (this.tex) this.tex.dispose();
        this.tex = toTexture(f);
      },
      setThread(a) {
        const n = a.length / 4,
          t = new Float32Array(n * 3),
          len = (i) =>
            Math.hypot(a[i * 4 + 2] - a[i * 4], a[i * 4 + 3] - a[i * 4 + 1]);
        for (let i = 0; i < n;) {
          let j = i,
            sum = len(i);
          for (; j + 1 < n; j++) {
            const p = j * 4,
              q = p + 4;
            if (Math.abs(a[p + 2] - a[q]) + Math.abs(a[p + 3] - a[q + 1]) > 0.2)
              break;
            const c =
              ((a[p + 2] - a[p]) * (a[q + 2] - a[q]) +
                (a[p + 3] - a[p + 1]) * (a[q + 3] - a[q + 1])) /
              (len(j) * len(j + 1) + 1e-6);
            if (c < 0.8) break;
            sum += len(j + 1);
          }
          for (let k = i, at = 0; k <= j; k++) {
            const l = len(k);
            t.set([at / sum, (at + l) / sum, sum], k * 3);
            at += l;
          }
          i = j + 1;
        }
        this.segs = a;
        this.count = n;
        g4.setAttribute("seg", new T.InstancedBufferAttribute(a, 4));
        g4.setAttribute("thr", new T.InstancedBufferAttribute(t, 3));
      },
      setBits(list) {
        const a = new Float32Array(list.length * 4),
          k = new Float32Array(list.length * 2);
        list.forEach((b, i) => {
          a.set(b.at, i * 4);
          k[i * 2] = b.kind;
          k[i * 2 + 1] = clamp(b.at[0] / W);
        });
        g1.setAttribute("bit", new T.InstancedBufferAttribute(a, 4));
        g1.setAttribute("kind", new T.InstancedBufferAttribute(k, 2));
        g1.instanceCount = list.length;
      },
      setShapes(shapes, curveSegments) {
        if (this.geo) this.geo.dispose();
        this.geo = new T.ExtrudeGeometry(shapes, {
          depth: 24,
          bevelEnabled: true,
          bevelThickness: 3,
          bevelSize: 1.5,
          bevelOffset: -1.1,
          bevelSegments: 4,
          curveSegments,
        });
        this.geo.translate(-W / 2, 0, -12);
      },
    };
  }
  const Y = (y) => MID - y;

  /* --- the logo --- */
  const logo = Mark();
  let outline = copy(M.contours),
    edited = false,
    points = [];
  const raw = new Int16Array(
      Uint8Array.from(atob(M.stitches), (c) => c.charCodeAt(0)).buffer,
    ),
    sewn0 = Float32Array.from(raw, (v) => v / M.stitchUnit);
  function bitsOf(cs) {
    const arms = [],
      ends = [],
      pts = [];
    const handle = (x, y, hx, hy) => {
      if (Math.hypot(hx - x, hy - y) < 2) return;
      arms.push({ kind: 2, at: [x, y, hx, hy] });
      ends.push({ kind: 1, at: [hx, hy, x, y] });
    };
    cs.forEach((c, ci) => {
      for (let j = 1; j < c.length; j++) {
        const s = c[j],
          n = c[j + 1] || c[1],
          x = s[4],
          y = s[5];
        if (!s[6]) handle(x, y, s[2], s[3]);
        if (!n[6]) handle(x, y, n[0], n[1]);
        pts.push({ kind: 0, at: [x, y, x, y], c: ci, j });
      }
    });
    return { all: [...arms, ...ends, ...pts], pts };
  }
  const shapesOf = (cs, groups) =>
    groups.map((g) => {
      const make = (P, c) => {
        const s = new P();
        s.moveTo(c[0][0], Y(c[0][1]));
        for (let i = 1; i < c.length; i++) {
          const q = c[i];
          if (q[6]) s.lineTo(q[4], Y(q[5]));
          else s.bezierCurveTo(q[0], Y(q[1]), q[2], Y(q[3]), q[4], Y(q[5]));
        }
        return s;
      };
      const s = make(T.Shape, cs[g[0]]);
      g.slice(1).forEach((i) => s.holes.push(make(T.Path, cs[i])));
      return s;
    });
  /* thread follows the outline: each stitch end takes the movement of the nearest bit of edge */
  const edgeOf = (cs) => {
    const a = [];
    cs.forEach((c) => {
      let x = c[0][0],
        y = c[0][1];
      for (let j = 1; j < c.length; j++) {
        const s = c[j];
        for (let t = 0.25; t <= 1; t += 0.25) {
          const i = 1 - t;
          a.push(
            i * i * i * x +
              3 * i * i * t * s[0] +
              3 * i * t * t * s[2] +
              t * t * t * s[4],
            i * i * i * y +
              3 * i * i * t * s[1] +
              3 * i * t * t * s[3] +
              t * t * t * s[5],
          );
        }
        x = s[4];
        y = s[5];
      }
    });
    return a;
  };
  const edge0 = edgeOf(M.contours);
  function pullThread() {
    const e1 = edgeOf(outline),
      moved = [],
      still = [];
    for (let i = 0; i < e1.length; i += 2) {
      const dx = e1[i] - edge0[i],
        dy = e1[i + 1] - edge0[i + 1];
      if (Math.abs(dx) + Math.abs(dy) > 0.05)
        moved.push(edge0[i], edge0[i + 1], dx, dy);
      else if (i % 6 === 0) still.push(edge0[i], edge0[i + 1]);
    }
    if (!moved.length) return logo.setThread(sewn0);
    const a = sewn0.slice();
    for (let i = 0; i < a.length; i += 2) {
      let b = 1e9,
        bx = 0,
        by = 0,
        s = 1e9;
      for (let k = 0; k < moved.length; k += 4) {
        const d = (a[i] - moved[k]) ** 2 + (a[i + 1] - moved[k + 1]) ** 2;
        if (d < b) {
          b = d;
          bx = moved[k + 2];
          by = moved[k + 3];
        }
      }
      if (b > 400) continue;
      for (let k = 0; k < still.length; k += 2) {
        const d = (a[i] - still[k]) ** 2 + (a[i + 1] - still[k + 1]) ** 2;
        if (d < s) s = d;
      }
      const w = Math.sqrt(s) / (Math.sqrt(s) + Math.sqrt(b) + 0.01);
      a[i] += bx * w;
      a[i + 1] += by * w;
    }
    logo.setThread(a);
  }
  function build(fine) {
    logo.setField(
      field(
        paintGroups(outline, M.groups),
        fine ? (opt.small ? 1.7 : 2.3) : 1.15,
      ),
    );
    const b = bitsOf(outline);
    points = b.pts;
    logo.setBits(b.all);
    if (fine) {
      logo.setShapes(shapesOf(outline, M.groups), 4);
      pullThread();
    }
    api.dirty = true;
  }

  /* --- somebody else's name, in a stock script --- */
  const name = Mark();
  let named = "";
  function setText(str) {
    str = str.trim().slice(0, 18);
    if (!str || str === named) return;
    named = str;
    const font = "100px CapabilitiesScript, cursive";
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.font = font;
    const m = cx.measureText(str),
      wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const k = Math.min(478 / wide, 142 / tall),
      ox = 250 - (wide * k) / 2 + m.actualBoundingBoxLeft * k,
      oy =
        MID +
        ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k) / 2;
    const f = field(
      (c) => {
        c.translate(ox, oy);
        c.scale(k, k);
        c.font = font;
        c.lineWidth = 2.6 / k;
        c.lineJoin = "round";
        c.fillText(str, 0, 0);
        c.strokeText(str, 0, 0);
      },
      opt.small ? 1.7 : 2.3,
    );
    name.setField(f);
    const left = (r) => Math.min(...r.map((p) => p[0])),
      rings = contoursOf(f, 1.1).sort((a, b) => left(a) - left(b));
    if (!rings.length) return;
    const big = Math.sign(
      area(
        rings.reduce((a, b) => (Math.abs(area(a)) > Math.abs(area(b)) ? a : b)),
      ),
    );
    const outer = rings.filter((r) => Math.sign(area(r)) === big),
      holes = rings.filter(
        (r) => Math.sign(area(r)) !== big && Math.abs(area(r)) > 3,
      ),
      vs = (r) => r.map((p) => new V2(p[0], Y(p[1])));
    name.setShapes(
      outer.map((r) => {
        const s = new T.Shape(vs(r));
        holes
          .filter((h) => inside(h[0], r))
          .forEach((h) => s.holes.push(new T.Path(vs(h))));
        return s;
      }),
      1,
    );
    /* satin stitch: from each point on the edge, straight across the stroke to the other side */
    const st = [],
      bits = [],
      pts = [];
    rings.forEach((r) => {
      let carry = 0,
        turn = 0,
        gone = 99,
        odd = 0;
      for (let i = 0; i < r.length; i++) {
        const p = r[i],
          q = r[(i + 1) % r.length],
          o = r[(i - 1 + r.length) % r.length],
          L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (L < 1e-4) continue;
        gone += L;
        const bend =
          Math.atan2(q[1] - p[1], q[0] - p[0]) -
          Math.atan2(p[1] - o[1], p[0] - o[0]);
        turn += Math.atan2(Math.sin(bend), Math.cos(bend));
        if ((Math.abs(turn) > 0.85 && gone > 5) || gone > 46) {
          const dx = q[0] - o[0],
            dy = q[1] - o[1],
            l = Math.hypot(dx, dy) || 1,
            h = Math.min(gone * 0.36, 11);
          [1, -1].forEach((s) => {
            const e = [p[0] + (dx / l) * h * s, p[1] + (dy / l) * h * s];
            bits.push(
              { kind: 2, at: [...p, ...e] },
              { kind: 1, at: [...e, ...p] },
            );
          });
          pts.push({ kind: 0, at: [...p, ...p] });
          turn = 0;
          gone = 0;
        }
        for (; carry < L; carry += 0.95) {
          const x = p[0] + ((q[0] - p[0]) * carry) / L,
            y = p[1] + ((q[1] - p[1]) * carry) / L,
            gx = probe(f, x + 0.6, y) - probe(f, x - 0.6, y),
            gy = probe(f, x, y + 0.6) - probe(f, x, y - 0.6),
            g = Math.hypot(gx, gy) || 1;
          let t = 1;
          while (t < 36 && probe(f, x - (gx / g) * t, y - (gy / g) * t) < 0)
            t += 0.5;
          if (t > 1.5 && t < 36) {
            const ex = x - (gx / g) * t,
              ey = y - (gy / g) * t;
            odd ^= 1;
            if (odd) st.push(x, y, ex, ey);
            else st.push(ex, ey, x, y);
          }
        }
        carry -= L;
      }
    });
    name.setThread(new Float32Array(st));
    name.setBits([...bits, ...pts]);
    api.bounds = [left(rings[0]), Math.max(...rings.flat().map((p) => p[0]))];
    api.dirty = true;
  }

  let mark = logo;
  const api = {
    dirty: true,
    seams: U.uSeam.value,
    view: { x: 250, y: MID, k: 2 },
    spin: { x: 0, y: 0 },
    pop: 1,
    w: 1,
    h: 1,
    dpr: 1,
    /* the dials: what each material is doing right now */
    set draw(v) {
      U.uDraw.value = v;
    },
    layers: U.uLayer.value,
    set spread(v) {
      U.uSpread.value = v;
    },
    plates: U.uPlate.value,
    set sew(v) {
      U.uSew.value = v;
    },
    set type(v) {
      U.uType.value = v;
    },
    set cell(v) {
      U.uCell.value = v;
    },
    set edge(v) {
      U.uEdge.value = v;
    },
    set wire(v) {
      uWireU.value = v;
    },
    thread(r, g, b) {
      uThread.value.set(r, g, b);
      this.dirty = true;
    },
    accent(r, g, b) {
      U.uAccent.value.set(r, g, b);
      this.dirty = true;
    },
    get anchors() {
      return points.length;
    },
    get stitches() {
      return mark.count;
    },
    selectMark(which) {
      const m = which === "name" ? name : logo;
      if (m !== mark && m.tex) {
        mark = m;
        U.uInk.value = m === logo ? inkT : clear;
        this.dirty = true;
      }
      return mark === m;
    },
    setText,
    resize(w, h, dpr) {
      gl.setPixelRatio(dpr);
      gl.setSize(w, h, false);
      this.w = w;
      this.h = h;
      this.dpr = dpr;
      base.uRes.value.set(canvas.width, canvas.height);
      this.dirty = true;
    },
    /* the seam positions at which a seam has just left the picture, left and right */
    get ends() {
      const a = this.w / 2 / this.view.k,
        b = (this.h / 2 / this.view.k + Math.abs(this.view.y - MID)) * SLANT;
      return [this.view.x - a - b - 6, this.view.x + a + b + 6];
    },
    toMark(x, y) {
      return [
        this.view.x + (x - this.w / 2) / this.view.k,
        this.view.y + (y - this.h / 2) / this.view.k,
      ];
    },
    toScreen(x, y) {
      return [
        this.w / 2 + (x - this.view.x) * this.view.k,
        this.h / 2 + (y - this.view.y) * this.view.k,
      ];
    },
    stroke(a, b, w, color) {
      pen.strokeStyle = color;
      pen.lineWidth = w;
      pen.globalAlpha = 0.9;
      pen.beginPath();
      pen.moveTo(a[0], a[1]);
      pen.lineTo(b[0], b[1]);
      pen.stroke();
      inkT.needsUpdate = true;
      this.dirty = true;
    },
    wipe() {
      pen.save();
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, pad.width, pad.height);
      pen.restore();
      inkT.needsUpdate = true;
      this.dirty = true;
    },
    grab(x, y, r) {
      let best = null,
        d = r;
      points.forEach((p) => {
        const q = Math.hypot(p.at[0] - x, p.at[1] - y);
        if (q < d) {
          d = q;
          best = p;
        }
      });
      return best;
    },
    hot(p) {
      anchorsU.uHot.value.set(p ? p.at[0] : -999, p ? p.at[1] : -999);
      this.dirty = true;
    },
    /* pulls the point and, more gently, the curve around it, so a drag bends the letter instead of spiking it */
    move(p, x, y) {
      x = clamp(x, -PAD + 6, W + PAD - 6);
      y = clamp(y, -PAD + 6, H + PAD - 6);
      if (!p.base) {
        p.base = copy(outline);
        p.from = [p.at[0], p.at[1]];
      }
      const dx = x - p.from[0],
        dy = y - p.from[1],
        R = 30;
      outline = copy(p.base);
      outline.forEach((c) =>
        c.forEach((s, i) => {
          for (let k = 0; k < (i ? 6 : 2); k += 2) {
            const q = Math.hypot(s[k] - p.from[0], s[k + 1] - p.from[1]) / R,
              w = q < 1 ? (1 - q * q) ** 2 : 0;
            s[k] += dx * w;
            s[k + 1] += dy * w;
          }
        }),
      );
      p.at = [x, y];
      edited = true;
      build(false);
      this.hot(p);
      return p;
    },
    stretch(t) {
      outline = copy(M.contours);
      const w = (x) => {
        const v = clamp((x - 462) / 38);
        return v * v * (3 - 2 * v);
      };
      outline[1].forEach((s, i) => {
        for (let k = 0; k < (i ? 6 : 2); k += 2) {
          const q = w(s[k]);
          s[k] += 34 * t * q;
          s[k + 1] -= 21 * t * q * q;
        }
      });
      edited = t > 0;
      build(false);
    },
    settle() {
      build(true);
    },
    get edited() {
      return edited;
    },
    reset() {
      outline = copy(M.contours);
      edited = false;
      this.hot(null);
      build(true);
    },
    render(time) {
      const v = this.view,
        s = this.seams,
        [lo, hi] = this.ends,
        span = (i) => [i ? s[i - 1] : -1e4, i < 6 ? s[i] : 1e4],
        seen = (i) => {
          const [a, b] = span(i);
          return b > a + 0.01 && a < hi && b > lo;
        };
      base.uView.value.set(v.x, v.y, 1 / (v.k * this.dpr));
      base.uT.value = time;
      U.uField.value = mark.tex;
      const n = Math.round(mark.count * U.uSew.value),
        q = mark.segs;
      mark.g4.instanceCount = n;
      if (n && q) U.uNeedle.value.set(q[n * 4 - 2], q[n * 4 - 1]);
      else U.uNeedle.value.set(-999, -999);
      gl.clear();
      gl.render(flat, eye);
      if (seen(1) && this.pop > 0) {
        span1.value.set(...span(1));
        anchorsU.uPop.value = this.pop;
        anchorsU.uDpr.value = this.dpr;
        anchorsU.uBig.value = clamp(v.k / 2.4, 0.72, 1.15);
        gl.render(mark.bits, eye);
      }
      if (seen(4) && n) {
        span4.value.set(...span(4));
        gl.render(mark.shade, eye);
        gl.render(mark.sewn, eye);
      }
      if (seen(5) && mark.geo) {
        span5.value.set(...span(5));
        if (body.geometry !== mark.geo)
          body.geometry = cage.geometry = mark.geo;
        const D = 820;
        eye.aspect = this.w / this.h;
        eye.fov = (2 * Math.atan(this.h / 2 / v.k / D) * 180) / Math.PI;
        eye.near = 200;
        eye.far = 1600;
        eye.position.set(v.x - W / 2, MID - v.y, D);
        eye.updateProjectionMatrix();
        spin.rotation.set(this.spin.x, this.spin.y, 0);
        cage.visible = uWireU.value < hi;
        body.visible = uWireU.value > lo;
        gl.clearDepth();
        gl.render(solid, eye);
      }
      this.dirty = false;
    },
  };
  build(true);
  setType();
  if (document.fonts)
    document.fonts.load("700 40px CapabilitiesMono").then(setType, () => {});
  api.dispose = () => {
    disposed = true;
    wall.onload = null;
    const resources = new Set([
      blank,
      clear,
      ct,
      atlas,
      inkT,
      environment,
      U.uWall.value,
      metal,
      wires,
    ]);
    for (const item of [logo, name]) {
      resources.add(item.tex);
      resources.add(item.geo);
      for (const scene of [item.sewn, item.shade, item.bits, flat, solid]) {
        scene.traverse((object) => {
          resources.add(object.geometry);
          resources.add(object.material);
        });
      }
    }
    resources.forEach((resource) => resource?.dispose());
    gl.dispose();
    gl.forceContextLoss();
  };
  return api;
}
