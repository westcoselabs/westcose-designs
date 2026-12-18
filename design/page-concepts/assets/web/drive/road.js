/* The coast highway behind web-design-d.html.
   One road, one camera. Everything is drawn the way the WestCose art is drawn: black first, then engraved
   lines in orange, teal and cream. The palms, sunset, wagon, plants, gulls and signs are cut from that art
   (bake-art.py); the sky, hills, sea and asphalt are line shaders. Only the websites are full color.
   Distances are metres. u runs along the road, l across it (right is positive). */
(() => {
"use strict";
const T = window.Drive3D;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const bendX = u => 13 * Math.sin(u / 55), bend = u => Math.atan(13 / 55 * Math.cos(u / 55));
/** road coordinates to world */
const at = (u, l, y = 0) => { const a = bend(u); return new T.Vector3(bendX(u) + l * Math.cos(a), y, -u + l * Math.sin(a)); };

const NOISE = `
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
/* one row of broken pen strokes: p.x along the stroke, p.y across the rows */
float pen(vec2 p,float w,float dens,float aa){float r=floor(p.y),f=p.y-r-.5;float x=p.x*(.6+.8*h1(r+3.1))+h1(r)*37.;float i=floor(x),g=x-i,k=h2(vec2(i,r));
 float len=.25+.7*h2(vec2(r,i+9.));float ed=smoothstep(0.,.16,g)*smoothstep(len,len-.2,g);float y=abs(f-(h2(vec2(i+4.,r))-.5)*.5);
 return smoothstep(w*ed+aa,w*ed-aa*.5,y)*step(1.-dens,k)*step(.001,ed);}`;
const ORANGE = "vec3(.945,.353,.09)", AMBER = "vec3(.95,.60,.17)", TEAL = "vec3(.07,.40,.41)", CREAM = "vec3(.955,.90,.79)";

/* the two nearest lit signs: used for reflections on the road and for light on whatever stands beside them */
const lit = { uGlowP: { value: [new T.Vector3(), new T.Vector3(), new T.Vector3()] }, uGlowC: { value: [new T.Color(0), new T.Color(0), new T.Color(0)] } };
const shared = { uTime: { value: 0 }, uNight: { value: 0 }, uSun: { value: new T.Vector3(0, 0, 1) }, uMoon: { value: new T.Vector3(0, 0, 0) }, uLand: { value: 1 }, uOpen: { value: 0 } };

/* ---------- sky and hills ---------- */
const SKY_V = `varying vec3 vDir;uniform mat4 uInv;uniform mat4 uCam;void main(){vec4 p=uInv*vec4(position.xy,1.,1.);vDir=mat3(uCam)*(p.xyz/p.w);gl_Position=vec4(position.xy,.99999,1.);}`;
const SKY_F = `precision highp float;varying vec3 vDir;uniform float uTime,uNight,uLand;uniform vec3 uSun,uMoon;${NOISE}
void main(){vec3 d=normalize(vDir);float az=atan(d.x,-d.z),e=asin(clamp(d.y,-1.,1.));float s=az-uSun.x;
 vec3 top=mix(vec3(.020,.023,.025),vec3(.012,.016,.021),uNight),mid=mix(vec3(.040,.128,.140),vec3(.020,.070,.088),uNight);
 vec3 c=mix(mid,top,smoothstep(0.,.5,e));
 float near=exp(-s*s*1.15),day=1.-uNight*.93;
 float I=near*exp(-max(e,0.)*6.4)*day;
 c=mix(c,vec3(.40,.105,.022),clamp(I*.86,0.,1.));
 /* engraved gradient: the stroke gets thicker toward the sun */
 float n=e*118.+vn(vec2(az*7.,e*16.))*1.5,fr=abs(fract(n)-.5)*2.,row=floor(n),aa=fwidth(n)*1.4;
 float brk=smoothstep(.30,.62,vn(vec2(az*13.+row*5.3,row*1.7)));float th=clamp(I*1.35-.13,0.,.82)*mix(brk,1.,smoothstep(.45,.95,I));
 c=mix(c,mix(${ORANGE},${AMBER},smoothstep(.45,1.1,I)),smoothstep(th+aa,th-aa,fr)*step(.02,th)*smoothstep(.9,.35,aa));
 float tt=clamp((.30-e)*1.1,0.,.3)*(1.-near*.9)*smoothstep(.42,.8,vn(vec2(az*9.+row*3.3,row*2.1)));
 c=mix(c,${TEAL}*(.62+.3*uNight),smoothstep(tt+aa,tt-aa,fr)*step(.02,tt)*smoothstep(.9,.35,aa));
 /* stars */
 vec2 g=vec2(az*46.,e*46.),id=floor(g),q=fract(g)-.5;float k=h2(id);q-=(vec2(h2(id+7.),h2(id+13.))-.5)*.7;
 float tw=.65+.35*sin(uTime*1.7+k*60.);c+=vec3(.95,.92,.82)*smoothstep(.055+.05*h2(id+2.),0.,length(q))*step(.90-.05*uNight,k)*smoothstep(.10,.34,e)*(.25+.75*uNight)*tw*(1.-near*.6*day);
 /* light from the Labs planet */
 float m=length(vec2(az-uMoon.x,(e-uMoon.y)*1.05));c+=vec3(.05,.19,.34)*exp(-m*m*7.)*uMoon.z+vec3(.02,.06,.10)*exp(-m*1.7)*uMoon.z;
 /* two ridges of hills, hatched downhill */
 float side=smoothstep(.10,.62,az)*smoothstep(2.9,1.6,az)+uLand*smoothstep(-.16,-.52,az)*smoothstep(-2.9,-1.6,az);
 for(int i=0;i<2;i++){float fi=float(i);float h=(.026+.088*vn(vec2(az*(2.3+fi*1.4)+fi*9.,1.))+.018*vn(vec2(az*13.+fi*5.,2.)))*(1.-fi*.42)*side-.002;
  if(e<h){float dn=(h-e);float q2=az*(150.-fi*30.)+dn*(170.*(vn(vec2(az*7.+fi*3.,3.))-.5)+60.);float f2=abs(fract(q2)-.5)*2.,a2=fwidth(q2)*1.3;float l=smoothstep(.12,.0,dn)*.36*smoothstep(.46,.80,vn(vec2(az*34.+fi*9.,dn*95.)));
   vec3 ink=mix(${TEAL}*.50,${ORANGE}*.62,clamp(near*1.3*day,0.,1.));c=mix(vec3(.013,.016,.017),ink,smoothstep(l+a2,l-a2,f2)*step(.02,l)*smoothstep(1.,.4,a2));
   c=mix(c,mix(${TEAL}*.8,${AMBER},clamp(near*1.6*day,0.,1.)),smoothstep(.0026,.0008,dn)*.85);}}
 gl_FragColor=vec4(c,1.);}`;

/* ---------- ground: asphalt, dirt, guard line, sea ---------- */
const GROUND_F = `precision highp float;varying vec3 vP;uniform float uTime,uNight;uniform vec3 uSun,uMoon;uniform vec3 uGlowP[3];uniform vec3 uGlowC[3];
uniform sampler2D uMirT[2];uniform vec3 uMirP[2];uniform vec3 uMirN[2];uniform vec3 uMirX[2];uniform vec4 uMirS[2];uniform vec2 uMirO[2];${NOISE}
/* strokes keep their size on screen: crossfade between octaves as they get farther away */
float strokes(float x,float u,float dist,float across,float w,float dens){float lod=max(log2(max(dist,5.)/5.),0.),b=floor(lod),f=lod-b;float a=fwidth(u)*1.1;
 float s0=exp2(-b),s1=s0*.5;return mix(pen(vec2(x*s0*across,u*s0*3.2),w,dens,a*s0*3.2),pen(vec2(x*s1*across,u*s1*3.2+40.),w,dens,a*s1*3.2),f)*smoothstep(190.,60.,dist);}
vec3 mirror(int i,sampler2D t,vec3 V,float rough){vec3 R=vec3(V.x,-V.y,V.z);float dn=dot(R,uMirN[i]);if(dn>-.02)return vec3(0.);float k=dot(uMirP[i]-vP,uMirN[i])/dn;if(k<0.)return vec3(0.);
 vec3 h=vP+R*k-uMirP[i];vec2 q=vec2(dot(h,uMirX[i])+rough*.5,h.y+rough*1.4)/uMirS[i].xy;if(abs(q.x)>.53||abs(q.y)>.56)return vec3(0.);
 float ed=smoothstep(.53,.44,abs(q.x))*smoothstep(.56,.42,abs(q.y));vec2 uv=vec2(q.x+.5,1.-(uMirO[i].x+(.5-q.y)*uMirO[i].y));return texture2D(t,uv,3.2).rgb*ed*uMirS[i].z;}
void main(){float u=-vP.z,sl=13./55.*cos(u/55.),l=(vP.x-13.*sin(u/55.))/sqrt(1.+sl*sl);vec3 V=vP-cameraPosition;float dist=length(V.xz),az=atan(V.x,-V.z);V=normalize(V);
 float s=az-uSun.x,m=az-uMoon.x,day=1.-uNight*.93,al=fwidth(l)*1.1,au=fwidth(u)*1.1;float shore=mix(240.,9.5,smoothstep(34.,104.,u))+vn(vec2(u*.22,3.))*1.6;
 float near=exp(-s*s*5.)*day,moon=exp(-m*m*16.)*uMoon.z;vec3 c;
 float road=smoothstep(4.35+al,4.35-al,abs(l));
 if(l<-shore){/* sea */
  c=mix(vec3(.010,.034,.040),vec3(.007,.022,.031),uNight);float w=u+vn(vec2(l*.16,u*.10+uTime*.16))*5.;float x=l+uTime*.35;
  float a=strokes(x,w,dist,.42,.20,.60),b=strokes(x+50.,w*1.13+9.,dist,.30,.11,.42);
  c=mix(c,${TEAL}*(.95-.25*uNight),a);c=mix(c,${CREAM}*.8,b*.5*smoothstep(150.,24.,dist));
  float g=strokes(x*.8+20.,w*1.4+3.,dist,.5,.30,clamp(near*1.5,0.,1.));c=mix(c,mix(${ORANGE},${AMBER},near),g*smoothstep(.12,.5,near));c+=vec3(.20,.055,.012)*near*near;
  float b2=strokes(x*.8+70.,w*1.3+13.,dist,.5,.30,clamp(moon*1.4,0.,1.));c=mix(c,vec3(.30,.72,1.),b2*smoothstep(.1,.6,moon)*.9);c+=vec3(.01,.05,.09)*moon;
  c=mix(c,${CREAM}*.9,smoothstep(.55,.0,abs(-shore-l-.5-.5*sin(uTime*.7+u*.35))*(.7+vn(vec2(u*2.2,uTime*.2))))*.8);
 }else{/* dirt and scrub */
  c=vec3(.017,.017,.016);float sc=strokes(l,u,dist,1.5,.12,.34);c=mix(c,mix(${TEAL}*.55,${ORANGE}*.62,clamp(near*1.7+.22,0.,1.)),sc*(.85-.35*uNight));}
 /* asphalt */
 vec3 r=vec3(.021,.021,.022);float wet=.35+.65*smoothstep(.30,.75,vn(vec2(l*.55,u*.16)));
 float rs=strokes(l,u,dist,.85,.13,.62);
 vec3 ref=vec3(0.);float rough=(vn(vec2(l*3.,u*9.))-.5)*1.1;
 ref+=mirror(0,uMirT[0],V,rough);ref+=mirror(1,uMirT[1],V,rough);
 float fres=.30+.70*pow(1.-clamp(-V.y,0.,1.),2.);
 r+=ref*fres*wet*(.34+.9*rs);
 r=mix(r,mix(${ORANGE}*.55,${AMBER},near),rs*clamp(near*.95+.10*day,0.,1.));r+=vec3(.24,.07,.016)*near*near*wet*.7;
 r=mix(r,vec3(.30,.68,.95),rs*clamp(moon*.8,0.,1.));
 float edge=smoothstep(.075+al,.075-al,abs(abs(l)-3.85));r=mix(r,${CREAM}*(.66+.3*vn(vec2(u*6.,l*9.))),edge*.9);
 float dash=smoothstep(.5+au*.12,.5-au*.12,abs(fract(u/8.5)-.5)*2.)*smoothstep(.10+al,.10-al,abs(l));r=mix(r,${AMBER}*(.78+.22*vn(vec2(u*7.,1.))),dash);
 c=mix(c,r,road);
 /* pools of light under the signs, and our own headlights */
 for(int i=0;i<3;i++){vec2 q=vP.xz-uGlowP[i].xz;float k=exp(-dot(q,q)/46.);c+=uGlowC[i]*k*(.10+.55*(road>.5?rs:strokes(l+9.,u,dist,1.5,.14,.4)));}
 float beam=smoothstep(2.,9.,dist)*smoothstep(34.,8.,dist)*exp(-pow(l*.2,2.));c*=1.+beam*1.1*(.35+.65*uNight);c+=vec3(.028,.025,.019)*beam*uNight;
 vec3 hz=mix(mix(vec3(.040,.128,.140),vec3(.020,.070,.088),uNight),vec3(.40,.105,.022),clamp(exp(-s*s*1.15)*day*.86,0.,1.))*(l<-shore?.75:.30);
 c=mix(c,hz,smoothstep(110.,620.,dist));
 gl_FragColor=vec4(c,1.);}`;

/* ---------- cut-outs ---------- */
const CUT_V = `varying vec2 vUv;varying vec3 vW;uniform vec2 uSize;uniform float uFlip,uLean;void main(){vUv=vec2(mix(uv.x,1.-uv.x,uFlip),uv.y);vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
 vec3 f=cameraPosition-o;f.y=0.;f=normalize(f);vec3 r=vec3(f.z,0.,-f.x);float w=uv.y*uv.y*uLean;vW=o+r*((uv.x-.5)*uSize.x+w)+vec3(0.,uv.y*uSize.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
const CUT_F = `varying vec2 vUv;varying vec3 vW;uniform sampler2D map;uniform float uNight,uGain;uniform vec3 uGlowP[3];uniform vec3 uGlowC[3];
void main(){vec4 t=texture2D(map,vUv);float a=clamp((t.a-.5)/max(fwidth(t.a),.0001)+.5,0.,1.);if(a<.02)discard;vec3 c=t.rgb*mix(1.,.50,uNight);
 for(int i=0;i<3;i++){vec3 q=vW-uGlowP[i];c+=t.rgb*uGlowC[i]*2.1*exp(-dot(q,q)/90.);}
 float d=length(vW-cameraPosition);c+=t.rgb*.55*exp(-d*d/150.)*uNight;c=mix(c,vec3(.02,.035,.04),smoothstep(60.,260.,d)*.75);gl_FragColor=vec4(c*uGain,a);}`;

/* ---------- sign hardware ---------- */
const BOX_V = `varying vec2 vQ;varying vec2 vD;varying vec3 vW;uniform vec3 uSize;void main(){vec3 n=abs(normal);vD=n.x>.5?uSize.zy:(n.y>.5?uSize.xz:uSize.xy);vQ=uv*vD;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const BOX_F = `precision highp float;varying vec2 vQ;varying vec2 vD;varying vec3 vW;uniform vec3 uInk,uFill;uniform float uNight;uniform vec3 uGlowP[3];uniform vec3 uGlowC[3];${NOISE}
void main(){float a=max(fwidth(vQ.x),fwidth(vQ.y));vec2 e=min(vQ,vD-vQ);float ed=min(e.x,e.y);float tall=step(vD.x,vD.y);vec2 q=tall>.5?vec2(vQ.y,vQ.x):vQ;
 float h=pen(vec2(q.x*1.3,q.y*9.),.17,.5,a*9.)*smoothstep(.5,.2,a*9.);vec3 c=uFill+uInk*h*.55;c=mix(c,uInk,smoothstep(.030+a,.030-a*.5,abs(ed-.045)));c*=mix(1.,.62,uNight);
 for(int i=0;i<3;i++){vec3 d=vW-uGlowP[i];c+=(c*3.+.02)*uGlowC[i]*exp(-dot(d,d)/60.);}gl_FragColor=vec4(c,1.);}`;
const FRAME_F = `precision highp float;varying vec2 vUv;uniform vec2 uHalf;uniform float uTime,uPower,uBulbs,uRim;uniform vec3 uTint;
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
void main(){vec2 p=(vUv-.5)*2.*uHalf;float s=rr(p,uHalf,.46*uRim),a=fwidth(s)*1.1;float k=uRim;float al=smoothstep(a,-a,s);if(al<.01)discard;vec3 c=vec3(.016,.017,.017);
 float tube=abs(s+.13*k);c+=vec3(.955,.90,.79)*exp(-tube*tube/(.018*k*k))*.24*uPower;c=mix(c,mix(vec3(.5,.46,.4),vec3(1.,.95,.85),uPower),smoothstep(.052*k+a,.052*k-a,tube));
 c=mix(c,uTint*mix(.4,1.,uPower),smoothstep(.018+a,.018-a,abs(s+.50*k)));
 if(uBulbs>.5){bool h=uHalf.y-abs(p.y)<uHalf.x-abs(p.x);float t=h?p.x*sign(p.y):-p.y*sign(p.x),lim=h?uHalf.x:uHalf.y;float n=t/.44,i=floor(n);
  if(abs((i+.5)*.44)<lim-.52){float d=length(vec2((fract(n)-.5)*.44,s+.31));float on=mix(.42,1.,step(.5,fract(i/3.+uTime*.85)))*uPower;c+=vec3(1.,.62,.24)*exp(-d*d*95.)*.5*on;c=mix(c,mix(vec3(.42,.2,.08),vec3(1.,.87,.62),on),smoothstep(.072+a,.072-a,d));}}
 gl_FragColor=vec4(c,al);}`;
const PLANE_V = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
/* a window onto a tall page: uSpan.x = how far down, uSpan.y = how much shows */
const PAGE_F = `precision highp float;varying vec2 vUv;uniform sampler2D map;uniform vec2 uSpan,uHalf;uniform float uPower,uCorner;
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
void main(){float s=rr((vUv-.5)*2.*uHalf,uHalf,uCorner),a=fwidth(s);float al=smoothstep(a,-a,s);if(al<.01)discard;vec3 c=texture2D(map,vec2(vUv.x,1.-(uSpan.x+(1.-vUv.y)*uSpan.y))).rgb;
 c*=mix(.10,1.,uPower);c*=.93+.07*smoothstep(0.,.4,vUv.y);gl_FragColor=vec4(c,al);}`;
const HALO_F = `varying vec2 vUv;uniform vec3 uTint;uniform float uPower;void main(){vec2 q=(vUv-.5)*2.;float r=length(q*vec2(1.,1.08));gl_FragColor=vec4(uTint*pow(max(1.-r,0.),2.1)*.50*uPower,1.);}`;
const DECAL_F = `varying vec2 vUv;uniform sampler2D map;uniform float uPower;void main(){vec4 t=texture2D(map,vUv);if(t.a<.02)discard;gl_FragColor=vec4(t.rgb/max(t.a,.001)*mix(.35,1.,uPower),t.a);}`;
/* three-sided slats, the way the old rotating billboards work */
const SLAT_V = `attribute float aI;varying vec2 vUv;varying float vFace;varying float vL;uniform float uTurn,uN,uW;void main(){float w=uW/uN;float t=clamp(fract(uTurn)*2.3-aI/uN*1.1,0.,1.);t=t*t*(3.-2.*t);float a=-(floor(uTurn)+t)*2.0943951;
 float f=floor(position.z+.5);float b=a+f*2.0943951;float rad=w*.28868;vec3 p=vec3(position.x*w,position.y,rad);p=vec3(p.x*cos(b)+p.z*sin(b),p.y,-p.x*sin(b)+p.z*cos(b));
 vL=cos(b);vFace=mod(f,3.);vUv=vec2((aI+position.x+.5)/uN,uv.y);p.x+=(aI+.5)*w-uW*.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const SLAT_F = `precision highp float;varying vec2 vUv;varying float vFace;varying float vL;uniform sampler2D uA,uB,uC;uniform float uPower;void main(){if(vL<.02)discard;vec3 c=vFace<.5?texture2D(uA,vUv).rgb:(vFace<1.5?texture2D(uB,vUv).rgb:texture2D(uC,vUv).rgb);
 gl_FragColor=vec4(c*mix(.12,1.,uPower)*mix(.12,1.,pow(clamp(vL,0.,1.),1.6)),1.);}`;
const RAIL_F = `precision highp float;varying vec2 vUv;varying vec3 vW;uniform float uNight;uniform vec3 uGlowP[3];uniform vec3 uGlowC[3];void main(){float u=vUv.x,y=vUv.y,ay=fwidth(y)*1.1,au=fwidth(u)*1.1;vec3 c=vec3(.02,.022,.022);float al=step(.46,y);
 float ln=max(smoothstep(.030+ay,.030-ay,abs(y-.95)),max(smoothstep(.022+ay,.022-ay,abs(y-.72)),smoothstep(.026+ay,.026-ay,abs(y-.50))));c=mix(c,mix(vec3(.80,.62,.40),vec3(.42,.44,.42),uNight),ln);
 float g=abs(fract(u/3.2)-.5)*3.2;float post=smoothstep(.09+au,.09-au,g);if(y<.46){if(post<.05)discard;al=post;c=mix(c,vec3(.45,.26,.10),smoothstep(.02+au,.02-au,abs(g-.07)));}
 float d=length(vec2(g,(y-.72)*.9));c=mix(c,vec3(1.,.50,.14),smoothstep(.085,.05,d));
 for(int i=0;i<3;i++){vec3 q=vW-uGlowP[i];c+=c*uGlowC[i]*2.*exp(-dot(q,q)/90.);}gl_FragColor=vec4(c,al);}`;
const RAIL_V = `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;

/* ================================================================================================= */
window.CoastRoad = function CoastRoad(canvas, opt) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const R = new T.WebGLRenderer({ canvas, context: gl, antialias: true }); R.setClearColor(0x0c0c0b, 1); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.25;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .3, 2400), tall = opt.tall, sites = opt.sites;
  const maxAniso = Math.min(8, R.capabilities.getMaxAnisotropy());
  const mat = (v, f, u, o = {}) => new T.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: u, ...o });
  const tex = (img, mips = true) => { const t = new T.Texture(img); t.colorSpace = T.NoColorSpace; t.anisotropy = maxAniso; t.generateMipmaps = mips; t.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter; t.needsUpdate = true; return t; };
  const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 4; const x = c.getContext("2d"); x.fillStyle = "#171817"; x.fillRect(0, 0, 4, 4); return tex(c, false); })();
  /* blended, but drawn before everything solid: 5 custom, 204 source alpha, 205 one minus it */
  const BEHIND = { blending: 5, blendSrc: 204, blendDst: 205, depthWrite: false, depthTest: false };
  const add = (g, m, parent = scene, order = 0) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; parent.add(o); return o; };
  const UNIT = new T.PlaneGeometry(1, 1), CUBE = new T.BoxGeometry(1, 1, 1), FOOT = new T.PlaneGeometry(1, 1).translate(0, .5, 0);

  const sky = add(new T.PlaneGeometry(2, 2), mat(SKY_V, SKY_F, { ...shared, uInv: { value: cam.projectionMatrixInverse }, uCam: { value: cam.matrixWorld } }, { depthWrite: false, depthTest: false }), scene, -10);
  const mir = { uMirT: { value: [blank, blank] }, uMirP: { value: [new T.Vector3(), new T.Vector3()] }, uMirN: { value: [new T.Vector3(0, 0, 1), new T.Vector3(0, 0, 1)] }, uMirX: { value: [new T.Vector3(1, 0, 0), new T.Vector3(1, 0, 0)] }, uMirS: { value: [new T.Vector4(1, 1, 0, 0), new T.Vector4(1, 1, 0, 0)] }, uMirO: { value: [new T.Vector2(0, 1), new T.Vector2(0, 1)] } };
  const ground = add(new T.PlaneGeometry(1800, 1800).rotateX(-Math.PI / 2), mat(`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, GROUND_F, { ...shared, ...lit, ...mir }), scene, -5);

  /* ---------- signs ---------- */
  const signs = [], box = (parent, w, h, d, x, y, z, ink = 0xd9681c, fill = 0x0b0c0c) => { const m = add(CUBE, mat(BOX_V, BOX_F, { ...shared, ...lit, uSize: { value: new T.Vector3(w, h, d) }, uInk: { value: new T.Color().setHex(ink, T.NoColorSpace) }, uFill: { value: new T.Color().setHex(fill, T.NoColorSpace) } }), parent); m.scale.set(w, h, d); m.position.set(x, y, z); return m; };
  const hex = h => new T.Color().setHex(h, T.NoColorSpace);
  function plate(lines, tint, star) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), px = 150; x.font = `700 ${px}px Display, "Arial Narrow", sans-serif`;
    const w = x.measureText(lines[0]).width, S = star ? 150 : 0; c.width = Math.ceil(w + 130 + S); c.height = 300; const X = S + 10, Y = 46, W = c.width - X - 12, H = 206;
    x.lineJoin = "round"; const rr = (i, r) => { x.beginPath(); x.roundRect(X + i, Y + i, W - 2 * i, H - 2 * i, r); };
    rr(0, 52); x.fillStyle = "#0b0c0c"; x.fill(); rr(13, 42); x.lineWidth = 11; x.strokeStyle = "#f4e6ca"; x.stroke(); rr(27, 30); x.lineWidth = 3; x.strokeStyle = tint; x.stroke();
    x.font = `700 ${px}px Display, "Arial Narrow", sans-serif`; x.textBaseline = "middle"; x.fillStyle = tint; x.shadowColor = tint; x.shadowBlur = 18; x.fillText(lines[0], X + 56, Y + H / 2 + 8); x.shadowBlur = 0;
    if (star) { x.translate(S * .78, 150); x.rotate(-.12); for (const [r, col] of [[1, "#0b0c0c"], [.84, tint]]) { x.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, q = (i % 2 ? .28 : (i % 4 ? .74 : 1)) * 138 * r + (r === 1 ? 5 : 0); x.lineTo(Math.cos(a - Math.PI / 2) * q, Math.sin(a - Math.PI / 2) * q); } x.closePath(); x.fillStyle = col; x.fill(); } }
    return c;
  }
  function makeSign(s) {
    const g = new T.Group(), { w: W, h: H } = s, M = .62, tint = hex(s.tint), base = s.base, cy = base + H / 2; g.position.copy(at(s.u, s.l)); g.rotation.y = -bend(s.u) + s.yaw; g.updateMatrixWorld(); scene.add(g);
    const P = { value: 0 }, span = { value: new T.Vector2(0, 1) };
    for (const x of (W > 6 ? [-W * .32, W * .32] : [0])) box(g, .42, base + H + .2, .42, x, (base + H + .2) / 2, -.75);
    if (W > 6) { box(g, .34, base, .34, 0, base / 2, -.75); box(g, W + .5, .13, .95, 0, base - M - .18, .42, 0xc8662a); }
    box(g, W + 2 * M - .30, H + 2 * M - .30, .62, 0, cy, -.345, 0xe07a2c, 0x073b3e);
    const halo = add(UNIT, mat(PLANE_V, HALO_F, { uTint: { value: tint }, uPower: P }, { transparent: true, blending: T.AdditiveBlending, depthWrite: false }), g, 3); halo.scale.set(W * 2.5, H * 2.6, 1); halo.position.set(0, cy, -1.2);
    const frame = add(UNIT, mat(PLANE_V, FRAME_F, { ...shared, uHalf: { value: new T.Vector2(W / 2 + M, H / 2 + M) }, uTint: { value: tint }, uPower: P, uBulbs: { value: 1 }, uRim: { value: 1 } }, { transparent: true }), g, 4); frame.scale.set(W + 2 * M, H + 2 * M, 1); frame.position.set(0, cy, 0);
    let page;
    if (s.slats) {
      const N = s.slats, geo = new T.BufferGeometry(), pos = [], uv = [], ai = []; for (let i = 0; i < N; i++) for (let f = 0; f < 3; f++) for (const [x, y] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 0], [.5, 1], [-.5, 1]]) { pos.push(x, (y - .5) * H, f); uv.push(x + .5, y); ai.push(i); }
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute("uv", new T.BufferAttribute(new Float32Array(uv), 2)); geo.setAttribute("aI", new T.BufferAttribute(new Float32Array(ai), 1));
      page = add(geo, mat(SLAT_V, SLAT_F, { uA: { value: blank }, uB: { value: blank }, uC: { value: blank }, uTurn: { value: 0 }, uN: { value: N }, uW: { value: W }, uPower: P }), g, 5); page.position.set(0, cy, .05);
    } else {
      page = add(UNIT, mat(PLANE_V, PAGE_F, { map: { value: blank }, uSpan: span, uHalf: { value: new T.Vector2(W / 2, H / 2) }, uPower: P, uCorner: { value: .12 } }, { transparent: true }), g, 5); page.scale.set(W, H, 1); page.position.set(0, cy, .03);
    }
    if (s.plate) { const c = plate([s.plate], s.ink || "#ff7a2f", s.star), t = tex(c), ph = s.plateH || 1.5, pw = ph * c.width / c.height; const p = add(UNIT, mat(PLANE_V, DECAL_F, { map: { value: t }, uPower: P }, { transparent: true }), g, 7); p.scale.set(pw, ph, 1); p.position.set(s.plateX === undefined ? -W / 2 - M + pw / 2 - (s.star ? .55 : .1) : s.plateX, base + H + M + ph * .22, .22); p.rotation.z = .018; }
    let phone, pspan = { value: new T.Vector2(0, 1) };
    if (s.phone) { const pw = 2.32, ph = 4.94, q = new T.Group(); q.position.set(s.phone * (W / 2 + .05), 0, 1.5); q.rotation.y = -s.phone * .10; g.add(q); const py = base + ph / 2 - 1.15; box(q, .26, py, .26, 0, py / 2, -.3); box(q, pw + .28, ph + .28, .34, 0, py, -.19, 0xe07a2c, 0x073b3e);
      const f = add(UNIT, mat(PLANE_V, FRAME_F, { ...shared, uHalf: { value: new T.Vector2(pw / 2 + .24, ph / 2 + .24) }, uTint: { value: tint }, uPower: P, uBulbs: { value: 0 }, uRim: { value: .62 } }, { transparent: true }), q, 8); f.scale.set(pw + .48, ph + .48, 1);f.position.y = py;
      phone = add(UNIT, mat(PLANE_V, PAGE_F, { map: { value: blank }, uSpan: pspan, uHalf: { value: new T.Vector2(pw / 2, ph / 2) }, uPower: P, uCorner: { value: .2 } }, { transparent: true }), q, 9); phone.scale.set(pw, ph, 1); phone.position.set(0, py, .02); }
    if (s.pole) { const pole = add(CUBE, mat(PLANE_V, `varying vec2 vUv;uniform float uTime,uPower;void main(){float f=fract(vUv.y*3.2+vUv.x*.42-uTime*.35);vec3 c=f<.25?vec3(.80,.10,.08):(f<.5?vec3(.95,.91,.82):(f<.75?vec3(.06,.36,.40):vec3(.95,.91,.82)));c*=.55+.55*sin(vUv.x*3.1416);gl_FragColor=vec4(c*mix(.3,1.,uPower),1.);}`, { ...shared, uPower: P }), g, 6); pole.scale.set(.42, 3.1, .42); pole.position.set(s.pole * (W / 2 + M + .42), cy + .5, .1); box(g, .6, .22, .6, s.pole * (W / 2 + M + .42), cy + 2.16, .1, 0xf0dcb8); box(g, .6, .22, .6, s.pole * (W / 2 + M + .42), cy - 1.16, .1, 0xf0dcb8); }
    const n = new T.Vector3(0, 0, 1).applyQuaternion(g.quaternion), x = new T.Vector3(1, 0, 0).applyQuaternion(g.quaternion), centre = new T.Vector3(0, cy, 0).applyMatrix4(g.matrixWorld);
    const sign = { ...s, g, P, page, phone, span, pspan, n, x, centre, cy, tintC: tint, want: 0 }; signs.push(sign); return sign;
  }

  /* where the camera pulls over for each sign */
  const look = new T.Matrix4(), UP = new T.Vector3(0, 1, 0);
  const aim = (p, t) => new T.Quaternion().setFromRotationMatrix(look.lookAt(p, t, UP));
  function shoulder(s, dist, dx, y) { const p = new T.Vector3(dx, y, dist).applyMatrix4(s.g.matrixWorld), t = s.centre.clone(); t.y += s.aimY || 0; return { p, q: aim(p, t) }; }

  const W = tall ? 5.0 : 9.6, H = tall ? 6.3 : 6, GAP = tall ? 58 : 62, FIRST = 78;
  const hero = makeSign({ u: tall ? 25 : 24.5, l: tall ? 4.4 : 9.4, yaw: tall ? -.10 : -.30, w: tall ? 7.4 : 10, h: tall ? 4.625 : 6.25, base: tall ? 6.1 : 3.5, tint: 0xf15a17, slats: tall ? 16 : 22, plate: tall ? "WEST COSE WEB DESIGN" : "WEST COSE WEB DESIGN", star: true, plateH: tall ? 1.5 : 1.75, ink: "#ff7d31" });
  sites.forEach((s, i) => { const side = tall ? 1 : (i % 2 ? -1 : 1); s.side = side; s.sign = makeSign({ u: FIRST + i * GAP, l: side * (tall ? 7.2 : 9.6), yaw: -side * (tall ? .34 : .40), w: W, h: H, base: tall ? 3.1 : 2.7, tint: s.tint, ink: s.ink, plate: s.plate, star: s.star, plateH: tall ? 1.15 : 1.5, phone: tall ? 0 : side, pole: s.pole ? -side : 0 }); });
  const END = FIRST + sites.length * GAP + 26;

  /* ---------- roadside, cut from the WestCose art ---------- */
  const cuts = {}; const cutMat = name => cuts[name] || (cuts[name] = { value: blank });
  function cut(name, h, u, l, o = {}) { const m = add(FOOT, mat(CUT_V, CUT_F, { ...shared, ...lit, map: cutMat(name), uSize: { value: new T.Vector2(h * o.r, h) }, uFlip: { value: o.flip ? 1 : 0 }, uLean: { value: 0 }, uGain: { value: o.gain || 1 } }, { transparent: !!o.soft, alphaToCoverage: !o.soft }), scene, o.order || 0); m.position.copy(at(u, l, o.y || 0)); m.userData = { u, sway: o.sway ? 1 : 0, k: hash(u * 3.7 + l), h }; return m; }
  const R_ = { "palm-a": 648 / 1215, "palm-b": 456 / 1394, "palm-c": 344 / 886, "bush-a": 600 / 570, "bush-b": 237 / 494, wagon: 1201 / 544, shield: 390 / 339, exit: 1125 / 1935 }, things = [];
  const palm = (k, h, u, l, flip) => things.push(cut("palm-" + k, h, u, l, { r: R_["palm-" + k], flip, sway: 1, y: -.2 }));
  const bush = (k, h, u, l, flip) => things.push(cut("bush-" + k, h, u, l, { r: R_["bush-" + k], flip, y: -.25 }));
  if (tall) { palm("a", 13, 33, -6.6, 1); palm("b", 11.5, 44, -8.5, 0); palm("b", 12, 40, 12, 1); }
  else { palm("a", 14.5, 31, 19.5, 0); palm("b", 12.5, 37, 2.2 + 13.5, 1); palm("b", 12.5, 72, -10.5, 0); palm("c", 8.6, 76, -14, 1); palm("a", 12, 60, 11, 1); bush("a", 2.5, 12.5, 12.8, 0); bush("b", 2.2, 15.5, 5.6, 1); }
  const clearOf = (u, l) => signs.every(s => { const d = s.u - u; return s === hero ? u > s.u + 2 || d > 30 : !(d > -3 && d < 24 && Math.sign(l) === Math.sign(s.l)) && !(d > 4 && d < 22); });
  let n = 0; for (let u = 54; u < END + 70; u += 3.6) for (const side of [-1, 1]) { const k = hash(++n), q = hash(n + 500), l = side * ((side < 0 && u > 84 ? 6.4 : 6.6) + q * (side > 0 ? 9 : 2.2)); if (!clearOf(u, l) || (u > END - 34 && u < END + 24) || (tall && u > END - 44 && k < .62)) continue; if (k < .46) palm("abc"[Math.floor(hash(n + 90) * 2.99)], 9 + 4.5 * hash(n + 40), u, l, hash(n + 70) > .5); else if (k > .62) bush(hash(n + 20) > .4 ? "a" : "b", 1.5 + 1.5 * hash(n + 30), u, l * .94, hash(n + 60) > .5); }
  signs.slice(1).forEach((s, i) => { const d = Math.sign(s.l); palm("ab"[i % 2], 13 + i % 3, s.u + 5, s.l + d * (tall ? 4 : 8.5), i % 2); if (!tall) palm("c", 9.5, s.u + 9, s.l - d * 6.6, !(i % 2)); bush("a", 2.1, s.u - .6, s.l - d * (tall ? 2.6 : 5.4), i % 2); bush("b", 2.0, s.u - 1, s.l + d * 4.4, !(i % 2)); });
  const wagon = cut("wagon", tall ? 2.3 : 2.55, tall ? 15.5 : 16.2, tall ? 5.5 : 8.2, { r: R_.wagon, y: -.05 });
  const beams = add(UNIT, mat(PLANE_V, `varying vec2 vUv;uniform float uPower;void main(){vec2 p=vUv*vec2(2.2,1.);float a=0.;for(int i=0;i<2;i++){vec2 c=vec2(i==0?.70:1.78,.5);float r=length((p-c)*vec2(.8,1.));a+=(.05/(r*r*9.+.03)+.5*exp(-r*r*26.))*smoothstep(.5,.0,r);}gl_FragColor=vec4(vec3(1.,.80,.46)*a*.42*uPower,1.);}`, { uPower: { value: 1 } }, { transparent: true, blending: T.AdditiveBlending, depthWrite: false }), scene, 10);
  const shield = cut("shield", 1.55, tall ? 12 : 20.5, tall ? -4.9 : -5.6, { r: R_.shield, y: 1.5 }); const sp = box(scene, .1, 1.6, .1, 0, 0, 0, 0xd9a15a); sp.position.copy(at(tall ? 12 : 20.5, tall ? -4.9 : -5.6, .75)); sp.position.z -= .06;

  /* oil pumps: this is Bakersfield, after all */
  const inkArt = (w, h, ox, oy, paint) => { const c = document.createElement("canvas"); c.width = w * 100; c.height = h * 100; const x = c.getContext("2d"); x.translate(ox * 100, (h - oy) * 100); x.scale(100, -100); x.lineJoin = x.lineCap = "round";
    const go = (pts, fill, ink, wide = .055, shut = true) => { x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); if (shut) x.closePath(); x.lineWidth = wide * 2 + .16; x.strokeStyle = "#0b0c0c"; x.stroke(); if (fill) { x.fillStyle = fill; x.fill(); } x.lineWidth = wide; x.strokeStyle = ink; x.stroke(); }; paint(x, go); return { c, w, h, ox, oy }; };
  const PUMP = (() => { const O = "#f0862a", Y = "#ffc46a", T_ = "#0d5a5c", K = "#0b0c0c"; return {
    frame: inkArt(7.4, 4.5, 3.9, .1, (x, go) => {
      go([[-3.2, 0], [-3.2, .95]], 0, O, .09, false); go([[-3.45, .62], [-2.95, .62]], 0, O, .12, false); go([[-3.2, .9], [-3.2, 3.5]], 0, Y, .03, false);
      go([[-2.2, 0], [3.1, 0], [3.1, .28], [-2.2, .28]], K, O); for (let i = -2; i < 3; i += .42) go([[i, .07], [i + .2, .2]], 0, "#9c4a14", .025, false);
      go([[1.25, .3], [2.85, .3], [2.7, 1.35], [2.4, 1.95], [1.8, 1.95], [1.4, 1.35]], T_, Y, .05); for (let i = 0; i < 5; i++) go([[1.5 + i * .05, .5 + i * .17], [2.05 + i * .02, .5 + i * .17]], 0, "#f0862a", .022, false);
      go([[.35, .3], [1.05, .3], [1.05, .85], [.35, .85]], K, O, .045); go([[-.55, 1.1], [.55, 1.1]], 0, O, .06, false); go([[-.36, 2.05], [.36, 2.05]], 0, O, .05, false); go([[-.8, .35], [.36, 2.05]], 0, O, .04, false); go([[.8, .35], [-.36, 2.05]], 0, O, .04, false);
      for (const d of [-1, 1]) go([[d * 1.02, .28], [d * .80, .28], [d * .04, 3.75], [d * .20, 3.75]], K, O, .05); go([[-.34, 3.7], [.34, 3.7], [.2, 4.02], [-.2, 4.02]], K, Y, .05); }),
    beam: inkArt(6.6, 2.8, 3.6, 1.5, (x, go) => {
      go([[-2.75, -.16], [2.35, -.16], [2.5, .0], [2.35, .2], [-2.75, .2]], T_, Y, .05); go([[-2.5, .02], [2.2, .02]], 0, O, .025, false);
      const head = []; for (let a = -24; a <= 22; a += 4) head.push([-3.24 * Math.cos(a * Math.PI / 180), 3.24 * Math.sin(a * Math.PI / 180)]); head.push([-2.62, 1.05], [-2.5, .2], [-2.5, -.2], [-2.78, -1.1]); go(head, "#d9520f", Y, .05); for (let a = -18; a <= 18; a += 6) { const c = Math.cos(a * Math.PI / 180), q = Math.sin(a * Math.PI / 180); go([[-3.1 * c, 3.1 * q], [-2.82 * c, 2.82 * q]], 0, K, .02, false); }
      x.beginPath(); x.arc(0, 0, .17, 0, 7); x.fillStyle = K; x.fill(); x.lineWidth = .05; x.strokeStyle = Y; x.stroke(); }),
    crank: inkArt(1.5, 2.1, .75, .4, (x, go) => { go([[-.15, -.2], [.15, -.2], [.2, .5], [.58, .72], [.62, 1.25], [.3, 1.5], [-.3, 1.5], [-.62, 1.25], [-.58, .72], [-.2, .5]], "#d9520f", Y, .05); x.beginPath(); x.arc(0, 0, .1, 0, 7); x.fillStyle = Y; x.fill(); }),
    rod: inkArt(.5, 2.4, .25, 0, (x, go) => go([[0, .1], [0, 2.3]], 0, Y, .07, false)) }; })();
  const pumpLit = { value: 1 }, pumps = []; (tall ? [[60, -13, 1.1], [84, -30, 1.5]] : [[52, -21, 1.3], [80, -40, 1.7], [112, 52, 1.8]]).forEach(([u, l, k], i) => {
    const g = new T.Group(); g.position.copy(at(u, l)); g.rotation.y = [.22, .3, -.3][i]; g.scale.setScalar(k); scene.add(g);
    const part = (a, x, y, z) => { const m = add(new T.PlaneGeometry(a.w, a.h).translate(a.w / 2 - a.ox, a.h / 2 - a.oy, 0), mat(PLANE_V, `varying vec2 vUv;uniform sampler2D map;uniform float uNight,uLit;void main(){vec4 t=texture2D(map,vUv);if(t.a<.35)discard;gl_FragColor=vec4(t.rgb*mix(.9,.4,uNight)*uLit,1.);}`, { ...shared, uLit: pumpLit, map: { value: a.t || (a.t = tex(a.c)) } }, { side: T.DoubleSide }), g); m.position.set(x, y, z); return m; };
    part(PUMP.frame, 0, 0, 0); pumps.push({ u, g, rod: part(PUMP.rod, 2.1, 1.6, .06), beam: part(PUMP.beam, 0, 3.95, .12), crank: part(PUMP.crank, 2.1, 1.6, .18), k: i * 1.9 }); });

  /* guard rail on the sea side */
  { const p = [], uv = [], ix = []; let j = 0; for (let u = 88; u <= END + 60; u += 2) { const a = at(u, -5.35, .02), b = at(u, -5.35, .92); p.push(a.x, a.y, a.z, b.x, b.y, b.z); uv.push(u, 0, u, 1); if (j) ix.push(j - 2, j - 1, j, j, j - 1, j + 1); j += 2; } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); add(g, mat(RAIL_V, RAIL_F, { ...shared, ...lit }, { side: T.DoubleSide, alphaToCoverage: true }), scene, 1); }
  /* power line */
  { const pts = [], cross = []; let last; for (let u = 30; u < END + 90; u += 24) { const l = u < 50 ? 25 : 18.5; const pole = box(scene, .22, 10.5, .22, 0, 0, 0, 0x8a4517); pole.position.copy(at(u, l, 5.2)); pole.rotation.y = -bend(u); const arm = box(scene, 2.6, .18, .18, 0, 0, 0, 0x8a4517); arm.position.copy(at(u, l, 9.7)); arm.rotation.y = -bend(u); const tips = [-1.2, 0, 1.2].map(o => at(u, l + o, 9.85)); if (last) tips.forEach((t, i) => { let a = last[i]; for (let k = 1; k <= 12; k++) { const f = k / 12, q = last[i].clone().lerp(t, f); q.y -= 1.5 * 4 * f * (1 - f); pts.push(a.x, a.y, a.z, q.x, q.y, q.z); a = q; } }); last = tips; } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(pts), 3)); const L = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x5a2a0c, transparent: true, opacity: .8, toneMapped: false })); L.frustumCulled = false; scene.add(L); }

  /* the sun and its clouds sit at infinity; the sea line cuts them off */
  const sunset = add(UNIT, mat(`varying vec2 vUv;varying float vY;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y-cameraPosition.y;gl_Position=projectionMatrix*viewMatrix*w;}`, `varying vec2 vUv;varying float vY;uniform sampler2D map;uniform float uNight;void main(){if(vY<.4)discard;vec4 t=texture2D(map,vUv);if(t.a<.02)discard;float red=smoothstep(.35,.8,t.r-t.g*.5);vec3 c=t.rgb;c=mix(c,mix(vec3(1.,.36,.10),vec3(1.,.80,.46),smoothstep(60.,4.,vY)*.0+smoothstep(.15,.95,vUv.y)),red*.62);gl_FragColor=vec4(c*mix(1.,.42,uNight),t.a*(1.-smoothstep(.75,1.,uNight)));}`, { ...shared, map: cutMat("sunset") }, BEHIND), scene, -8);
  const gulls = [0, 1, 2, 0, 1].map((k, i) => { const m = add(UNIT, mat(PLANE_V, `varying vec2 vUv;uniform sampler2D map;uniform float uNight;void main(){vec4 t=texture2D(map,vUv);if(t.a<.1)discard;gl_FragColor=vec4(t.rgb*mix(1.,.55,uNight),t.a);}`, { ...shared, map: cutMat("gull-" + k) }, BEHIND), scene, -7); m.userData = { k: i, r: [1.95, 2.3, 2.7, 1.95, 2.3][i] }; return m; });

  /* ---------- the exit ---------- */
  const exitSign = cut("exit", tall ? 10.6 : 11.4, END, tall ? 5.0 : 7.4, { r: R_.exit, y: -.3, soft: 1, order: 6, gain: 1 });
  exitSign.material.fragmentShader = `varying vec2 vUv;varying vec3 vW;uniform sampler2D map;uniform float uTime,uOpen;void main(){vec4 t=texture2D(map,vUv);if(t.a<.02)discard;vec3 c=t.rgb;float l=max(c.r,max(c.g,c.b));vec3 dim=c*.30;float row=1.-vUv.y;float labs=step(.315,row)*step(row,.505);vec3 neon=mix(c,vec3(.52,.84,1.)*l*1.12,labs*smoothstep(.3,.7,l));
   float lag=smoothstep(row*.75,row*.75+.16,uOpen*1.1);float fl=lag*(.93+.07*sin(uTime*31.)*step(.97,fract(sin(floor(uTime*9.)*12.9)*437.5)));c=mix(dim,neon,fl);c=mix(c,vec3(.02,.022,.024)+vec3(.02,.07,.12)*uOpen,(1.-smoothstep(.1,.35,l))*.8);gl_FragColor=vec4(c,t.a);}`;
  const planet = new T.Group(); planet.visible = false; scene.add(planet);
  const planetLights = [new T.AmbientLight(0xbcd8ee, .7), new T.DirectionalLight(0xcfe6ff, 2.9), new T.DirectionalLight(0xff9a5c, 3.4), new T.PointLight(0x58b4ff, 5200, 140, 1.6)]; planetLights.forEach(l => scene.add(l)); let labsReady = false, warm = false;

  /* ---------- pictures ---------- */
  const setCut = (name, img) => { cutMat(name).value = tex(img); };
  function setSite(i, kind, img) {
    const s = sites[i].sign, t = tex(img); R.initTexture(t); const a = img.naturalWidth / img.naturalHeight;
    if (kind === "phone" && !tall) { const m = s.phone.material.uniforms; m.map.value = t; s.phoneShow = a / (2.32 / 4.94); s.pspan.value.set(0, Math.min(1, s.phoneShow)); }
    else { const m = s.page.material.uniforms, old = m.map.value; m.map.value = t; s.show = Math.min(1, a / (s.w / s.h)); s.span.value.set(0, s.show); if (old !== blank) old.dispose(); }
  }
  const setHero = (k, img) => { const t = tex(img); hero.page.material.uniforms["u" + "ABC"[k]].value = t; };
  function setLabs(buffer) {
    /* every costly step gets its own frame, so the road never stutters while the planet is getting ready */
    const breathe = () => new Promise(r => setTimeout(r, 60)), loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder); return loader.parseAsync(buffer, "").then(async ({ scene: model }) => {
      await breathe();
      const b = new T.Box3().setFromObject(model, true), size = b.getSize(new T.Vector3()); model.position.sub(b.getCenter(new T.Vector3())); const inner = new T.Group(); inner.add(model); inner.scale.setScalar(1 / Math.max(size.x, size.y, size.z)); planet.add(inner); planet.userData.inner = inner;
      const pm = new T.PMREMGenerator(R), room = new T.RoomEnvironment(), env = pm.fromScene(room, .04).texture; room.dispose(); pm.dispose(); await breathe();
      const maps = new Set();
      model.traverse(m => { if (m.isMesh) { m.frustumCulled = false; [m.material].flat().forEach(x => { x.envMap = env; x.envMapIntensity = .85; if (x.emissiveMap || x.emissive?.getHex()) x.emissiveIntensity = 1.6; Object.values(x).forEach(v => v?.isTexture && v !== env && maps.add(v)); }); } });
      for (const t of maps) { R.initTexture(t); await breathe(); }
      await R.compileAsync(inner, cam, scene); await breathe(); warm = true;
    }).catch(e => console.warn("Labs planet", e));
  }

  /* ---------- camera ---------- */
  const heroPose = { u: 0 }, size = { w: 1, h: 1 }; let dpr = 1, slow = 0, frames = 0;
  let room = null;
  function resize(w, h, free) { size.w = w; size.h = h; room = free || null; dpr = Math.min(devicePixelRatio || 1, tall ? 1.75 : 1.6); R.setPixelRatio(dpr); R.setSize(w, h, false); poses(); }
  const stops = [];
  function poses() {
    stops.length = 0; const half = Math.tan((tall ? 25 : 21) * Math.PI / 180), asp = size.w / size.h;
    sites.forEach((s, i) => { const g = s.sign; let d, p; if (tall) { const [y0, y1] = room.stops[i], f = (y1 - y0) / size.h; d = Math.max((g.w + 1.5) / (2 * half * asp * .94), (g.h + 2.7) / (2 * half * f)); p = shoulder(g, d, -.9, 2.5); p.x = 0; p.y = .5 - (y0 + y1) / 2 / size.h - .55 / (2 * half * d); } else { d = Math.max(g.w / (2 * half * asp * .475), g.h / (2 * half * .60)); p = shoulder(g, d, -s.side * 2.5, 2.45); p.x = s.side * .155; p.y = -.015; } p.u = g.u - d; stops.push(p); });
    if (!tall) return;
    /* where a point lands on the screen from a given spot, 0 to 1 from the top left */
    const seen = (p, q, v) => { probe.fov = 50; probe.aspect = asp; probe.updateProjectionMatrix(); probe.position.copy(p); probe.quaternion.copy(q); probe.updateMatrixWorld(); const n = v.clone().project(probe); return { x: n.x / 2 + .5, y: .5 - n.y / 2 }; };
    { const p = at(-2, 1, 1.75), q = aim(p, at(26, 1.9, 5.1)), v = hero.centre.clone(); v.y += .7; const a = seen(p, q, v); upright.hero = { x: .655 - a.x, y: a.y - (room.hero[0] + room.hero[1]) / 2 / size.h }; }
    { const h = 10.6, f = (room.labs[1] - room.labs[0]) / size.h, d = h / (2 * half * f), p = at(END - d, .6, 2.2), q = aim(p, at(END, 2.6, 5.6)), a = seen(p, q, at(END, 5, h / 2 - .3)), w = h * R_.exit / (2 * half * d * asp), y = (room.labs[0] + room.labs[1]) / 2 / size.h;
      upright.exit = { d, p, q, x: 1 - w / 2 - .03 - a.x, y: a.y - y }; const free = 1 - w - .03, v = new T.Vector3((free * .50 + .01 - upright.exit.x) * 2 - 1, 1 - (y + .015 + upright.exit.y) * 2, .5).unproject(probe).sub(p).normalize();
      const flat = Math.hypot(v.x, v.z); upright.planet = { a: Math.atan2(v.x, -v.z), pe: v.y / flat, r: Math.min(free * asp, f) * 1.02 * 2 * half * 120 / flat }; }
  }
  const probe = new T.PerspectiveCamera(50, 1, .3, 2400), upright = {};
  const landscape = { d: 16.5, p: at(END - 16.5, .4, 2.2), x: .15, y: 0 }; landscape.q = aim(landscape.p, at(END, 3.2, 5.9));
  const pose = { p: new T.Vector3(), q: new T.Quaternion(), x: 0, y: 0 }, tp = new T.Vector3(), tq = new T.Quaternion();
  function drivePose(u, bob) { const p = at(u, 1.5, 2.0 + bob), t = at(u + 26, .9, 2.35); return { p, q: aim(p, t) }; }

  /** state: { u, stop: [weights], read: [0..1], exit, hero, night, rush, mx, my } */
  function draw(st, time, dt) {
    shared.uTime.value = time; shared.uNight.value = st.night; shared.uLand.value = 1 - smooth(20, 92, st.u); shared.uOpen.value = st.open;
    cam.fov = mix(tall ? 50 : 42, tall ? 60 : 54, st.rush); const d = drivePose(st.u, Math.sin(st.u * .9) * .018 * st.rush + .0);
    pose.p.copy(d.p); pose.q.copy(d.q); pose.x = 0; pose.y = 0;
    if (st.hero > 0) { const p = at(-2 + st.u, tall ? 1.0 : 1.2, tall ? 1.75 : 1.7), t = at(26 + st.u, tall ? 1.9 : 3.4, tall ? 5.1 : 4.35); pose.p.lerp(p, st.hero); pose.q.slerp(aim(p, t), st.hero); pose.x = (tall ? upright.hero.x : .155) * st.hero; pose.y = (tall ? upright.hero.y : 0) * st.hero; }
    stops.forEach((s, i) => { const w = st.stop[i]; if (w > 0) { pose.p.lerp(s.p, w); pose.q.slerp(s.q, w); pose.x = mix(pose.x, s.x, w); pose.y = mix(pose.y, s.y, w); } });
    const ex = st.exit; if (ex > 0) { const e = tall ? upright.exit : landscape; pose.p.lerp(e.p, ex); pose.q.slerp(e.q, ex); pose.x = mix(pose.x, e.x, ex); pose.y = mix(pose.y, e.y, ex); }
    const sway = 1 - st.rush * .6; cam.position.copy(pose.p); cam.quaternion.copy(pose.q); tp.set(1, 0, 0).applyQuaternion(pose.q); cam.position.addScaledVector(tp, st.mx * .55 * sway); cam.position.y += st.my * -.22 * sway; tq.setFromAxisAngle(UP, st.mx * -.012); cam.quaternion.premultiply(tq);
    cam.aspect = size.w / size.h; cam.setViewOffset(size.w, size.h, -pose.x * size.w, pose.y * size.h, size.w, size.h); cam.updateMatrixWorld();
    ground.position.set(cam.position.x, 0, cam.position.z);

    /* sun low and left of the road's end, sinking; gulls over it */
    const az = (tall ? -.02 : .135) - st.night * .30, fall = mix(0, -.17, smooth(.05, .9, st.night)); shared.uSun.value.set(az, fall, 1); const D = 900, sw = D * (tall ? .50 : .54), sh = sw * 334 / 1133; sunset.visible = st.night < .99;
    sunset.position.set(cam.position.x + Math.sin(az) * D, cam.position.y + D * Math.tan(fall) + sh * .5 - sh * .015, cam.position.z - Math.cos(az) * D); sunset.scale.set(sw, sh, 1); sunset.rotation.y = -az;
    gulls.forEach(g => { const k = g.userData.k, t = time * .018 + k * .21, a = az - .34 + ((t + k * .17) % 1) * .9, e = .16 + .035 * k + .012 * Math.sin(time * .5 + k * 2); const q = 300; g.position.set(cam.position.x + Math.sin(a) * q, cam.position.y + q * e, cam.position.z - Math.cos(a) * q); const s = (5.2 - k * .55) * (1 + .05 * Math.sin(time * 5 + k)); g.scale.set(s * g.userData.r, s * (1 + .12 * Math.sin(time * 4.4 + k * 1.7)), 1); g.visible = st.night < .85; g.rotation.y = -a; });

    /* lights on as we get near */
    signs.forEach(s => { const ahead = s.u - cam.position.z * -1; const on = s === hero ? 1 : smooth(GAP * .98, GAP * .62, ahead); s.P.value = on < 1 && on > .05 ? on * (.72 + .28 * Math.sin(time * 43 + s.u) * Math.sin(time * 17)) : on; s.g.visible = ahead > -12 && ahead < 190; });
    if (hero.g.visible) { const turn = time / 4.4; hero.page.material.uniforms.uTurn.value = Math.floor(turn) + smooth(.60, 1, turn % 1) * .999; }
    sites.forEach((s, i) => { const r = st.read[i], g = s.sign; if (g.show) g.span.value.set(clamp(r * s.travel * g.show, 0, 1 - g.show), g.show); if (g.phoneShow) g.pspan.value.set(clamp(r * s.travel * .9 * g.phoneShow, 0, 1 - g.phoneShow), g.phoneShow); });
    const order = signs.filter(s => s.g.visible).sort((a, b) => a.centre.distanceToSquared(cam.position) - b.centre.distanceToSquared(cam.position));
    for (let i = 0; i < 3; i++) { const s = order[i]; lit.uGlowP.value[i].set(0, -999, 0); lit.uGlowC.value[i].setRGB(0, 0, 0); if (s) { lit.uGlowP.value[i].copy(s.centre).addScaledVector(s.n, 3); lit.uGlowP.value[i].y = s.cy * .55; const c = lit.uGlowC.value[i].copy(s.tintC), p = s.P.value * .62; c.r *= p; c.g *= p; c.b *= p; } }
    if (st.open > 0) { lit.uGlowP.value[2].copy(at(END - 2, tall ? 5 : 7.4, 3)); lit.uGlowC.value[2].setRGB(.16 * st.open, .42 * st.open, .62 * st.open); }
    for (let i = 0; i < 2; i++) { const s = order[i]; mir.uMirS.value[i].z = 0; if (!s) continue; mir.uMirT.value[i] = s === hero ? hero.page.material.uniforms["u" + "ABC"[Math.round(hero.page.material.uniforms.uTurn.value) % 3]].value : s.page.material.uniforms.map.value; mir.uMirP.value[i].copy(s.centre); mir.uMirN.value[i].copy(s.n); mir.uMirX.value[i].copy(s.x); mir.uMirS.value[i].set(s.w, s.h, s.P.value * .85, 0); mir.uMirO.value[i].set(s === hero ? 0 : s.span.value.x, s === hero ? 1 : s.span.value.y); }
    things.forEach(m => { const a = m.userData.u + cam.position.z; m.visible = a > -3 && a < 170; if (m.userData.sway) m.material.uniforms.uLean.value = Math.sin(time * .7 + m.userData.k * 9) * .10 * m.userData.h * .1; });
    pumpLit.value = 1 - st.hero * .72; pumps.forEach(p => { p.g.visible = p.u + cam.position.z > -6; const a = time * .9 + p.k, px = 2.1 + .62 * Math.cos(a), py = 1.6 + .62 * Math.sin(a), lean = Math.asin((.62 * Math.sin(a) - .02) / 2.3), x = 2.3 * Math.cos(lean), y = 3.95 + 2.3 * Math.sin(lean); p.beam.rotation.z = lean; p.crank.rotation.z = a - Math.PI / 2; p.rod.position.set(px, py, .06); p.rod.rotation.z = Math.atan2(px - x, y - py); p.rod.scale.y = Math.hypot(x - px, y - py) / 2.4; });
    wagon.visible = shield.visible = sp.visible = beams.visible = st.u < 24; if (beams.visible) { const c = wagon.position, f = tp.copy(cam.position).sub(c).setY(0).normalize(), wh = tall ? 2.3 : 2.55, ww = wh * R_.wagon; beams.position.set(c.x + f.z * ww * .277, wh * .475, c.z - f.x * ww * .277).addScaledVector(f, .12); beams.scale.set(ww * .62, ww * .62 / 2.2, 1); beams.rotation.y = Math.atan2(f.x, f.z); beams.material.uniforms.uPower.value = .9 + .1 * Math.sin(time * 6); }

    /* Labs comes up where the sun went down */
    planet.visible = labsReady && st.moon > .002; exitSign.visible = cam.position.z < -(END - 120);
    const far = 120, r = tall ? upright.planet.r : 45, pe = mix(-.34, tall ? upright.planet.pe : .205, ease(clamp(st.moon))); shared.uMoon.value.set(0, 0, 0);
    if (st.moon > 0) { const a = tall ? upright.planet.a : bend(END - 16) - .022; planet.position.set(cam.position.x + Math.sin(a) * far, cam.position.y + far * pe, cam.position.z - Math.cos(a) * far); shared.uMoon.value.set(a, pe, smooth(0, 1, st.moon)); planet.scale.setScalar(r); if (planet.userData.inner) planet.userData.inner.rotation.set(.16, -a - .12 + (1 - st.moon) * -1.5 + Math.sin(time * .13) * .14, .02); planetLights[1].position.set(-40, 50, 60).add(cam.position); planetLights[2].position.set(60, -20, -80).add(cam.position); planetLights[3].position.copy(planet.position).lerp(cam.position, .42); }
    /* one speck-sized dress rehearsal uploads the geometry before anyone is looking */
    if (warm) { warm = false; labsReady = true; planet.visible = true; planet.scale.setScalar(.0001); planet.position.copy(cam.position).addScaledVector(tp.set(0, 0, -1).applyQuaternion(cam.quaternion), 50); }
    R.render(scene, cam);
    /* if the machine can't keep up, trade pixels for frames */
    if (dt > 0 && dt < .25) { frames++; slow += dt > .030 ? 1 : 0; if (frames >= 50) { if (slow > 28 && dpr > .8) { dpr = Math.max(.8, dpr * .82); R.setPixelRatio(dpr); R.setSize(size.w, size.h, false); } frames = slow = 0; } }
  }
  return { draw, resize, setCut, setSite, setHero, setLabs, stopU: () => stops.map(s => s.u), exitU: () => END - (tall ? upright.exit.d : 16.5), END, FIRST, GAP, R, get dpr() { return dpr; } };
};
window.CoastRoad.math = { clamp, mix, smooth, ease };
})();
