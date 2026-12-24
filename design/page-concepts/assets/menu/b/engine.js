/* Version B of the poured menu, drawn on one canvas under the header.
 *   field  the hero's slow flow; it only steers the engraved lines
 *   back   night water in engraved lines. Drops landing and fingers touching send rings through it;
 *          Contact lights it ember from one side and Start a Project lights it blue from the other
 *   slabs  Portfolio's liquid chrome with a crystal drop hanging from it, About's glass, and the two jewels
 *   top    the words, the service that lights up with the orb, and the drop of glass that follows your thumb
 * The words are painted into a texture so the glass can really bend them. The links stay in the page. */
(() => {
"use strict";
const { HEAD, METAL, art: ART, size: SIZE } = window.MENU_PACK;
const N = 5, WORDS = 7, RINGS = 3;

const VERT = `#version 300 es
layout(location=0) in vec2 a; uniform vec2 res; out vec2 px;
void main(){ px=vec2(a.x,1.-a.y)*res; gl_Position=vec4(a*2.-1.,0.,1.); }`;

// Corners ease into their sides like a real lens (a superellipse), and turn truly round on a pill.
const LIB = `
float soft(vec2 b,float r){ return mix(2.7,2.,smoothstep(.72,1.,r/min(b.x,b.y))); }
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r, m=max(q,0.); float n=soft(b,r); return pow(pow(m.x,n)+pow(m.y,n),1./n)+min(max(q.x,q.y),0.)-r; }
vec2 boxOut(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; float n=soft(b,r); vec2 g=q.x>0.&&q.y>0.?normalize(pow(q,vec2(n-1.))):(q.x>q.y?vec2(1,0):vec2(0,1)); return g*mix(vec2(1.),sign(p),step(vec2(.0001),abs(p))); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y); }
`;

const FIELD = `
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float v=0.,a=.5; mat2 m=mat2(.8,.6,-.6,.8); for(int i=0;i<3;i++){ v+=a*noise(p); p=m*p*2.02; a*=.42; } return v; }
void main(){ vec2 p=vec2(px.x/res.y,1.-px.y/res.y)*1.25+3.; float s=t*.05;
  vec2 q=vec2(fbm(p+vec2(0.,s)),fbm(p+vec2(5.2,1.3-s*.7)));
  vec2 r=vec2(fbm(p+2.1*q+vec2(1.7,9.2)+s*.45),fbm(p+2.1*q+vec2(8.3,2.8)-s*.35));
  o=vec4(fbm(p+1.7*r),r,1.); }`;

const BACK = LIB + `
uniform sampler2D field; uniform vec3 lamp; uniform vec4 fire, sea, orbAt, quiet[2], ring[${RINGS}]; uniform vec2 fill; uniform float reach;
vec4 cubic(float v){ vec4 n=vec4(1.,2.,3.,4.)-v,s=n*n*n; float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; }
vec4 smoothField(vec2 uv){ vec2 ts=vec2(textureSize(field,0)); vec2 c=uv*ts-.5,f=fract(c); c-=f;
  vec4 a=cubic(f.x),b=cubic(f.y); vec4 k=c.xxyy+vec2(-.5,1.5).xyxy; vec4 s=vec4(a.xz+a.yw,b.xz+b.yw);
  vec4 w=k+vec4(a.yw,b.yw)/s; w/=ts.xxyy; float x=s.x/(s.x+s.y),y=s.z/(s.z+s.w);
  return mix(mix(textureLod(field,w.yw,0.),textureLod(field,w.xw,0.),x),mix(textureLod(field,w.yz,0.),textureLod(field,w.xz,0.),x),y); }
float ruled(float v,float weight){ float w=fwidth(v)*.75, l=abs(fract(v)-.5);
  return (1.-smoothstep(weight-w,weight+w,l))*smoothstep(.6,.25,w); }
void main(){
  vec4 F=smoothField(vec2(px.x/res.x,1.-px.y/res.y)); float unit=res.y;
  // rings: where a drop lands, or a finger touches
  float push=0., crest=0.;
  for(int i=0;i<${RINGS};i++){ float L=length((px-ring[i].xy)*vec2(1.,1.5)), x=(L-ring[i].z)/30.; float e=exp(-x*x)*ring[i].w; push+=sin(x*2.6)*e; crest+=e; }
  float df=max(box(px-fire.xy,fire.zw,24.),0.)/unit, ds=max(box(px-sea.xy,sea.zw,24.),0.)/unit;
  float nf=exp(-df*16.)*fill.x, ns=exp(-ds*16.)*fill.y, wf=exp(-df*5.)*fill.x, ws=exp(-ds*5.)*fill.y;
  float no=exp(-max(length(px-orbAt.xy)-orbAt.z,0.)/unit*13.)*orbAt.w;
  vec3 c=mix(vec3(.018,.026,.034),vec3(.024,.030,.040),px.y/unit);
  c+=vec3(1.,.33,.06)*(nf*.26+wf*.105)+vec3(.05,.34,1.)*(ns*.24+ws*.085+no*.09);
  vec2 ld=(px-lamp.xy)/unit; float lp=lamp.z*exp(-dot(ld,ld)*34.);
  float v=F.x*8.5+(px.y/unit)*58.+push*.85;
  float l=ruled(v,.028+.045*F.z+.065*max(nf,ns)+.10*lp+.13*crest);
  float r=length(px-lamp.xy)/unit, front=reach-length((px-vec2(res.x*.9,40.))/unit)+(hash(vec2(floor(v),7.))-.5)*.16; l*=smoothstep(0.,.05,front);
  // the lines go quiet behind bare words, and between the two jewels
  for(int i=0;i<2;i++) l*=1.-(.72-.45*min(crest,1.))*smoothstep(26.,-10.,box(px-quiet[i].xy,quiet[i].zw,20.));
  l*=1.-.85*min(nf,ns);
  vec3 ink=vec3(.20,.42,.48)*.30+vec3(1.,.46,.14)*(nf*.55+wf*.26)+vec3(.16,.56,1.)*(ns*.55+ws*.24+no*.22)+vec3(.55,.85,.92)*(lp*.34+crest*.52);
  c+=ink*l+vec3(.55,.85,1.)*bell(front-.035,.03)*l*.8*step(reach,1.7)+vec3(.05,.13,.17)*(lp*.7+crest*.35);
  o=vec4(dither(c),1.); }`;

const SLABS = METAL + LIB + `
uniform sampler2D back; uniform highp sampler2DArray arts; uniform float scale;
uniform vec4 rect[${N}], st[${N}]; uniform float rad[${N}]; uniform vec3 neck[${N}];
uniform vec4 orbAt, art, face; uniform vec2 fill, touch, tilt, sway; uniform float slosh, still, sheen, hold;
// rect: centre, half size. st: x growth, y under the thumb, z pressed. neck: where the drop hangs from, and how thick its thread still is.
// orbAt: centre, radius, how far it has dropped in. art: layer from, layer to, mix, beat. face: centre, radius, layer.
vec3 behind(vec2 p,float lod){ return textureLod(back,clamp(vec2(p.x/res.x,1.-p.y/res.y),.002,.998),lod+log2(scale)).rgb; }
vec2 bend(vec2 outward,float k,float power,float ior){ float a=asin(min(k,.999)); float m=sin(a/(1.+(ior-1.)*power)); return -outward*(k-m); }
vec4 piece(vec2 u,float layer,float lod){ vec2 a=u*.5+.5; return textureLod(arts,vec3(a,layer),lod); }

// Liquid chrome. n1/k1: its outer edge; n2/k2: the lip it makes where it wraps the crystal.
vec3 chrome(vec2 p,vec2 b,vec2 n1,float k1,vec2 n2,float k2,vec2 push,float held){
  vec2 q=p/b.y; float k=max(k1,k2), z=sqrt(max(1.-k*k,.0008));
  vec2 liq=.10*vec2(sin(q.x*1.3+t*.8+4.2)+.5*sin(q.y*2.3-t),sin(q.x*1.9-t*.7)+.4*cos(q.x*3.1+t*.5));
  vec2 tv=q-(touch-rect[0].xy)/b.y; liq+=-tv*exp(-dot(tv,tv)*1.6)*.30*held+vec2(0.,slosh*.22);
  vec3 n=normalize(vec3(n1*k1*1.15+n2*k2*1.05+liq*(1.-k*.5)+push,z+.12));
  vec3 r=reflect(normalize(vec3(tilt*.30,-1.)),n); float e=-r.y;
  vec3 c=mix(vec3(.80),vec3(1.,.99,.975),smoothstep(-.35,.15,e));
  c=mix(c,vec3(.70,.74,.78),smoothstep(.2,.62,e)); c=mix(c,vec3(.12,.135,.16),smoothstep(.66,.86,e)*.78); c=mix(c,vec3(1.),smoothstep(.9,.98,e)*.8);
  c=mix(c,vec3(.36,.63,1.),smoothstep(-.42,-.62,e)*.75); c=mix(c,vec3(.03,.055,.11),smoothstep(-.64,-.88,e)*.9);
  c=mix(c,vec3(.24,.40,.70),smoothstep(-.88,-1.,e)*.55);
  c+=stripe(atan(r.x,r.z)*.32+t*.06+.2,.10,.06)*.28*(1.-k)*smoothstep(.80,.45,abs(e));
  return c; }

// The crystal: finished work floating in deep blue glass, split into colour toward the rim.
vec3 crystal(vec2 u,vec3 nn,float beat,float R){
  float zz=nn.z, r2=dot(u,u), sw=sin(art.z*3.14159);
  vec2 s=rot(t*.35)*(u*(1.-.3*zz)+vec2(0.,slosh*.3));
  float f=vn(s*2.2+vec2(t*.33,-t*.21))*.62+vn(rot(-t*.7)*s*4.4+7.3)*.38;
  vec3 c=mix(vec3(.004,.030,.20),vec3(.02,.30,.90),smoothstep(.22,.66,f));
  c+=vec3(.42,.86,1.)*bell(f-.62,.10)*.40*zz;
  c+=vec3(.35,.78,1.)*bell(length((u-vec2(.14,.55))*vec2(1.,1.35)),.46)*(.42+.5*beat+.8*sw);
  vec2 a=rot(sw*1.2*(1.-r2))*u*(1.-.24*sw)*mix(.89,.96,r2*r2)+(vec2(f)-.5)*.36*sw-(sway+tilt*.6)*.055*(1.-r2);
  float m=smoothstep(0.,1.,art.z*1.7-.35-vn(u*3.+9.)*.7*(1.-art.z)*step(.001,art.z)), lod=log2(max(${SIZE}./(R*2.*scale),1.))*.7, sp=.030*r2*r2;
  vec4 A=mix(piece(a,art.x,lod),piece(a,art.y,lod),m);
  A.r=mix(piece(a*(1.-sp),art.x,lod).r,piece(a*(1.-sp),art.y,lod).r,m); A.b=mix(piece(a*(1.+sp),art.x,lod).b,piece(a*(1.+sp),art.y,lod).b,m);
  c=mix(c*(1.-A.a)+A.rgb,c,sw*.55);
  c*=.52+.56*smoothstep(0.,.72,zz);
  // light gathers along the lower rim, opposite the window
  c+=vec3(.30,.70,1.)*pow(sat(1.-zz),2.2)*(.30+.62*smoothstep(-.1,.9,nn.y))*(1.+.4*beat);
  c=mix(c,mix(vec3(.92,.96,1.),vec3(.10,.13,.19),smoothstep(-.25,.35,nn.y)),pow(1.-zz,3.2)*.30);
  vec2 wq=u-vec2(-.30,-.66)-tilt*.10; wq=rot(.42)*wq; float win=smoothstep(.10,0.,length(wq*vec2(.62,1.55))-.13);
  c=mix(c,vec3(1.),win*.58);
  c+=pow(sat(dot(nn,normalize(vec3(-.50-tilt.x*.3,-.62-tilt.y*.3,.55)))),80.)*.55+vec3(.60,.88,1.)*pow(sat(dot(nn,normalize(vec3(.46,.70,.40)))),14.)*.34;
  return c; }

// Clear night glass, for About and the quick row.
vec3 glass(vec2 b,float dist,vec2 outw,float held){
  float bw=min(15.,b.y*.5), k=1.-sat(dist/bw);
  vec2 off=bend(outw,k,5.5,1.45)*bw*2.2; float disp=.05+.22*k;
  vec3 c=vec3(behind(px+off*(1.+disp*.4),k).r,behind(px+off,k).g,behind(px+off*(1.-disp*.4),k).b);
  c=mix(c,behind(px+off*.5,4.8),mix(.93,.30,smoothstep(.25,.85,k)))*(.90+.2*held)+vec3(.022,.028,.033)+vec3(.020,.036,.042)*held;
  float lum=dot(c,vec3(.3,.59,.11)); c*=lum>.16?(.16+(lum-.16)*.22)/lum:1.;
  float up=sat(-outw.y*.9-outw.x*.35);
  vec3 near=behind(px+outw*16.,4.)*2.2;
  c+=vec3(.86,.95,1.)*(bell(dist-1.,.8)*(.13+.60*up)+pow(k,3.)*up*.09)+near*(bell(dist-1.,1.)*.9+pow(k,2.4)*.22)*sat(dot(outw,vec2(.1,.99))+.25);
  c+=vec3(.75,.92,1.)*bell(px.x/res.x-sheen+(px.y/res.y-.5)*.35,.055)*.10;
  return c; }

// One jewel, cut twice: ember for Contact, sapphire for Start a Project.
vec3 jewel(vec2 q,vec2 b,float dist,vec2 outw,bool cool,vec3 S,float seed){
  float bev=min(24.,b.y*.52), sh=1.-sat(dist/bev), z=sqrt(max(.001,1.-sh*sh)); vec3 n=normalize(vec3(outw*sh*.85,z));
  vec2 uv=q/b*.5+.5, w=q/52.-outw*sh*.35; float tm=t*.55+seed;
  w+=vec2(.16*sin(w.y*2.1+tm),.22*sin(w.x*1.7-tm*.8)+slosh*.2);
  vec3 hi=cool?vec3(.47,.83,1.):vec3(1.,.80,.42), mid=cool?vec3(.17,.58,1.):vec3(1.,.52,.13), low=cool?vec3(.09,.44,1.):vec3(.94,.24,.03);
  vec3 c=mix(hi,mid,smoothstep(-.10,.52,uv.y+.10*sin(w.x*1.4+tm*.6))); c=mix(c,low,smoothstep(.62,1.12,uv.y+.07*sin(w.x*2.1-tm)));
  // currents of light turning over inside
  float cf=vn(vec2(w.x*1.5-tm*.55,w.y*1.3+tm*.2))*.62+vn(vec2(w.x*3.1+tm*.4,w.y*2.7-tm*.25)+3.7)*.38;
  c+=(cool?vec3(.32,.66,.70):vec3(.55,.42,.20))*smoothstep(.54,.86,cf)*.42*(1.-sh*.7);
  vec2 tq=(px-touch)/62.; c+=(cool?vec3(.40,.45,.35):vec3(.42,.36,.30))*exp(-dot(tq,tq))*S.y*.75;
  vec3 l=normalize(vec3(-.45+tilt.x*.4,-.75+tilt.y*.4,.8));
  c*=1.-.20*sh+.20*sh*dot(n,l);
  c+=(cool?vec3(.86,.95,1.):vec3(1.,.93,.80))*(pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),24.)*sh*.55+bell(dist-1.4,1.)*(.18+.62*sat(-outw.y)));
  c+=(cool?vec3(.22,.62,1.):vec3(1.,.52,.16))*pow(sh,2.2)*sat(outw.y*.9+.1)*.42;
  c=mix(c,vec3(1.),bell(uv.y-.13-tilt.y*.05,.07)*smoothstep(.03,.24,uv.x)*smoothstep(.97,.72,uv.x)*.16);
  c+=vec3(1.)*bell(px.x/res.x-sheen+(px.y/res.y-.75)*.6,.05)*.22;
  return c*(1.-.08*S.z); }

float smin(float a,float b,float k,inout vec2 na,vec2 nb){ float h=sat(.5+.5*(a-b)/k); na=normalize(mix(na,nb,h)+1e-4); return mix(a,b,h)-k*h*(1.-h); }

void main(){
  vec2 p=px; vec3 c=texture(back,vec2(p.x/res.x,1.-p.y/res.y)).rgb;
  float D=1e4, d0=1e4, aa=.75/scale; vec2 O=vec2(0.,1.); int id=0;
  vec2 oq=p-orbAt.xy; float L=length(oq), R=orbAt.z, collar=R+R*.105; vec2 od=oq/max(L,.001);
  for(int i=0;i<${N};i++){
    vec2 q=p-rect[i].xy, b=rect[i].zw; float d=box(q,b,rad[i]); vec2 ou=boxOut(q,b,rad[i]);
    if(neck[i].z>.4){ vec2 s=rect[i].xy-neck[i].xy, e=p-neck[i].xy; float h=sat(dot(e,s)/dot(s,s)); vec2 v=e-s*h; float vl=length(v); d=smin(d,vl-neck[i].z*(.55+1.5*pow(1.-h,4.)+.5*pow(h,4.)),16.,ou,v/max(vl,.01)); }
    if(i==0){ d0=d; if(orbAt.w>.02) d=smin(d,L-collar*orbAt.w,20.,ou,od); }
    if((d<D&&!(i==4&&id>1&&D<0.))||(d<0.&&(i==2||i==3)&&id==1)){ D=d; O=ou; id=i; } }   // the jewels pass in front of the glass
  vec4 T=rect[id], S=st[id]; vec2 q=p-T.xy, b=T.zw; float own=smoothstep(.15,.6,S.x), beat=exp(-art.w*9.)*(1.-still)*orbAt.w;

  c*=1.-.46*exp(-max(D-1.,0.)/6.)*own;
  if(id==0) c+=vec3(.20,.55,1.)*(.09+.22*S.y+.10*beat)*exp(-max(D,0.)/10.)*(.25+1.4*exp(-max(L-collar,0.)/16.));
  if(D>aa){ o=vec4(c,1.); return; }

  float dist=-D, A=smoothstep(aa,-aa,D); vec3 g;
  if(id==0){
    float inner=L-R*orbAt.w, hang=smoothstep(-16.,6.,d0)*step(.02,orbAt.w);
    // shaded from a softened copy of the shape, so the reflections run round the ends without a crease
    vec2 a=abs(q)-b+rad[0], sg=q/sqrt(q*q+vec2(900.,.01)); a.x=.5*(a.x+sqrt(a.x*a.x+420.)); a.y=max(a.y,0.); vec2 ns=normalize(a+1e-4)*sg;
    float ds=length(a)-rad[0]; if(orbAt.w>.02) ds=smin(ds,L-collar*orbAt.w,30.,ns,od);
    float k1=1.-sat(-ds/mix(b.y*.82,max(collar-R,2.)*.95,hang)), k2=orbAt.w>.02?1.-sat(max(inner,0.)/mix(13.,max(collar-R,2.)*.6,hang)):0.;
    float w=8.+18.*art.w, rx=(max(inner,0.)-art.w*b.x*1.5)/w, amp=pow(1.-art.w,1.6)*smoothstep(0.,.04,art.w)*(1.-still)*orbAt.w;
    g=chrome(q,b,ns,k1,-od,k2,od*(-2.*rx*exp(-rx*rx))*.20*amp,S.y);
    float word=exp(-pow(q.y/(b.y*.60),4.))*smoothstep(-b.x+b.y*.1,-b.x+b.y*.75,q.x)*smoothstep(4.,34.,inner)*(1.-hang);
    g=mix(g,max(g,vec3(.82,.85,.91)),word*.85);
    g=mix(g,g*vec3(.55,.80,1.15)+vec3(.04,.16,.36),exp(-rx*rx)*.45*amp);
    float spill=exp(-max(inner,0.)/(9.+10.*beat+8.*S.y))*orbAt.w; g=mix(g,g*vec3(.44,.72,1.20)+vec3(0.,.05,.16),sat(spill*.75));
    g+=vec3(1.,.98,.95)*bell(px.x/res.x-sheen+(q.y/b.y)*.05,.045)*.5*(1.-hang);
    g=knee(g)*(1.-.10*S.z);
    g*=1.-.42*exp(-max(inner,0.)/1.6)*step(.02,orbAt.w);
    float om=smoothstep(aa,-aa,inner)*step(.02,orbAt.w);
    if(om>0.){ vec2 u=oq/max(R*orbAt.w,1.); vec3 nn=vec3(u,sqrt(max(1.-dot(u,u),.015))); g=mix(g*(1.-.5*om),knee(crystal(u,normalize(nn),beat,R)),om); } }
  else if(id==2||id==3){ g=knee(jewel(q,b,dist,O,id==3,S.xyz,id==3?1.7:5.1)); }
  else {
    g=glass(b,dist,O,S.y);
    if(id==1){ vec2 fq=p-face.xy; float fl=length(fq), fr=face.z, fm=smoothstep(aa,-aa,fl-fr);
      g*=1.-.35*exp(-max(fl-fr,0.)/4.)*(1.-fm);
      g+=vec3(.92,.97,1.)*bell(fl-fr-1.6,.9)*(.30+.5*sat(-fq.y/fr))*own;
      if(fm>0.){ vec2 u=fq/fr; float r2=dot(u,u), z=sqrt(max(1.-r2,.02)); vec4 P=piece(u*mix(.90,1.,r2)-(sway+tilt*.6)*.03,face.w,log2(max(${SIZE}./(fr*2.*scale),1.))*.7);
        vec3 h=P.rgb*(.66+.42*smoothstep(0.,.7,z))+vec3(1.,.55,.22)*pow(1.-z,2.4)*.35*sat(u.y+.6)+pow(sat(dot(normalize(vec3(u,z)),normalize(vec3(-.45,-.66,.60)))),46.)*.55;
        g=mix(g,h,fm*own); } }
    // the quick row is one piece of glass, scored into three
    if(id==4){ float third=b.x*2./3., x=abs(abs(q.x)-third*.5); g+=vec3(.62,.80,.86)*.20*smoothstep(1.1/scale+.35,.2,x)*smoothstep(b.y*.62,b.y*.30,abs(q.y))*own; } }
  o=vec4(dither(mix(c,g,A)),1.); }`;

const TOP = LIB + `
uniform sampler2D slabs, words; uniform vec4 home[${WORDS}]; uniform vec3 shown[${WORDS}]; uniform vec2 wordsAt;
uniform vec4 lens, lensK, tub, tubK, glow; uniform vec2 from; uniform float pour, far, glowK;
// home: where each group of words lives. shown: how far it has arrived, and how far its slab still is from home.
// lens: centre, half size. lensK: radius, strength, magnify, held. glow: the service that belongs to the piece in the orb.
vec4 type(vec2 p){
  float a=0.; vec2 q=p;
  for(int i=0;i<${WORDS};i++){ vec2 h=abs(p-home[i].xy)-home[i].zw; if(max(h.x,h.y)<0.){
    vec2 u=(p-home[i].xy)/home[i].zw*.5+.5; float w=i==1?u.y*.75+u.x*.25:u.x; a=sat(shown[i].x*1.7-w*.7); a=a*a*(3.-2.*a);
    q=p-shown[i].yz-vec2(0.,(1.-a)*7.); break; } }
  vec4 w=texture(words,vec2(q.x/res.x,(q.y+wordsAt.y)/wordsAt.x))*a;
  if(glowK>.004){ float m=smoothstep(3.,-3.,box(p-glow.xy,glow.zw,10.)); w.rgb=mix(w.rgb,vec3(1.,.985,.95)*w.a,m*glowK*.9); }
  return w; }
vec3 picture(vec2 p,vec3 veil){ vec3 c=texture(slabs,vec2(p.x/res.x,1.-p.y/res.y)).rgb+veil; vec4 w=type(p); return c*(1.-w.a)+w.rgb; }
void main(){
  vec2 p=px; vec3 lit=vec3(0.);
  if(glowK>.004){ vec2 g=(p-glow.xy)/(glow.zw*vec2(1.05,1.25)); lit=vec3(.05,.17,.24)*exp(-dot(g,g)*1.25)*glowK*1.15; }
  vec3 c=picture(p,lit); float a=1.;
  if(lensK.y>.004){
    vec2 q=p-lens.xy, b=lens.zw; float d=box(q,b,lensK.x), s=lensK.y, aa=.75/dpr;
    c*=1.-.32*s*exp(-max(box(q-vec2(0.,5.),b-2.,lensK.x),0.)/9.)*step(0.,d);
    if(d<aa){
      float bw=min(12.,b.y*.6), k=1.-sat(-d/bw); vec2 ou=boxOut(q,b,lensK.x);
      vec2 m=lens.xy+q/(1.+lensK.z*s), e=ou*k*k*k*bw*1.9*s; float sp=.24*k*k*s;
      vec3 veil=vec3(.42,.52,.58)*(.10+.07*lensK.w)*(1.-.35*(q.y/b.y))*s;
      vec3 g=vec3(picture(m+e*(1.+sp),veil).r,picture(m+e,veil).g,picture(m+e*(1.-sp),veil).b);
      float f=dot(ou,normalize(vec2(-.42,-.9)));
      g+=vec3(.92,.97,1.)*bell(d+1.2,1.)*(.34+.72*abs(f))*s+vec3(.80,.93,1.)*pow(k,3.)*(.07+.24*sat(f)+.18*sat(-f))*s;
      c=mix(c,g,smoothstep(aa,-aa,d)*min(1.,s*3.)); } }
  // the pour: night runs out of the menu button and over the page
  vec2 v=p-from; float r=length(v), an=atan(v.y,v.x), wb=sin(min(pour,1.)*3.14159);
  float e=r+(sin(an*6.+t*2.)*12.+sin(an*11.-t*3.)*5.)*wb-pour*far;
  a*=smoothstep(1.,-1.,e); c+=(vec3(.80,.93,1.)*bell(e+2.4,1.7)*.95+vec3(.20,.55,1.)*exp(min(e,0.)/20.)*.30)*step(e,1.)*sat(wb*1.6);
  // choosing: the drop you touched swells, and the page is inside it
  if(tubK.y>.004){ vec2 q=p-tub.xy; float d=box(q,tub.zw,tubK.x), k=1.-sat(-d/30.); vec2 ou=boxOut(q,tub.zw,tubK.x);
    c*=1.-.40*exp(-max(d,0.)/16.)*step(0.,d);
    float lip=bell(d+1.4,1.2)*(.45+.55*abs(dot(ou,normalize(vec2(-.42,-.9)))))+pow(k,3.)*.22, in_=smoothstep(.75/dpr,-.75/dpr,d)*tubK.y;
    lip*=tubK.z; c=mix(c,vec3(.93,.97,1.),in_); a*=mix(1.,lip,in_); }
  o=vec4(c*a,a); }`;

const same = (a, b) => a && a.length === b.length && a.every((v, i) => v === b[i]);

window.MenuGlass = class {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) throw Error("WebGL2 unavailable");
    this.float = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float");
    gl.getExtension("OES_texture_float_linear");
    this.khr = gl.getExtension("KHR_parallel_shader_compile");
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const vs = this.shader(gl.VERTEX_SHADER, VERT);
    this.programs = {};
    for (const [name, src] of Object.entries({ field: FIELD, back: BACK, slabs: SLABS, top: TOP })) {
      const p = gl.createProgram(), fs = this.shader(gl.FRAGMENT_SHADER, HEAD + src);
      gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
      this.programs[name] = { p, fs, loc: null };
    }
    this.scale = 2; this.ratio = 3; this.size = null; this.tick = 0;
    this.words = this.texture(gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    this.arts = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.arts);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 8, gl.RGBA8, SIZE, SIZE, ART.length);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, w, gl.CLAMP_TO_EDGE);
    this.loaded = Promise.all(ART.map(async (src, i) => {
      const img = new Image(); img.src = src; await img.decode();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.arts);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, SIZE, SIZE, 1, gl.RGBA, gl.UNSIGNED_BYTE, img);
    })).then(() => { gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.arts); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); });
  }
  shader(type, src) { const { gl } = this, s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  texture(filter) {
    const { gl } = this, tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  /* True once every program has linked. Compiles off the main thread where the driver can. */
  ready() {
    if (this.ok) return true;
    const { gl, khr } = this, all = Object.values(this.programs);
    if (khr && !all.every(({ p }) => gl.getProgramParameter(p, khr.COMPLETION_STATUS_KHR))) return false;
    for (const [name, it] of Object.entries(this.programs)) {
      if (!gl.getProgramParameter(it.p, gl.LINK_STATUS)) throw Error(name + ": " + (gl.getShaderInfoLog(it.fs) || gl.getProgramInfoLog(it.p)));
      it.loc = {}; const n = gl.getProgramParameter(it.p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(it.p, i), key = u.name.replace("[0]", ""); it.loc[key] = { at: gl.getUniformLocation(it.p, u.name), type: u.type, last: null }; }
    }
    return this.ok = true;
  }
  target(w, h, float, mips) {
    const { gl } = this, tex = this.texture(mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR), fb = gl.createFramebuffer();
    gl.texStorage2D(gl.TEXTURE_2D, mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, float ? gl.RGBA16F : gl.RGBA8, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h, mips };
  }
  fit(W, H) {
    const dpr = Math.min(devicePixelRatio || 1, this.ratio), s = Math.min(dpr, this.scale), key = [W, H, dpr, s].join();
    if (this.size?.key === key) return;
    const { gl } = this;
    for (const it of Object.values(this.targets || {})) { gl.deleteTexture(it.tex); gl.deleteFramebuffer(it.fb); }
    this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr);
    const w = Math.round(W * s), h = Math.round(H * s), fh = 128;
    this.targets = { field: this.target(Math.max(24, Math.round(fh * W / H)), fh, this.float), back: this.target(w, h, false, true), slabs: this.target(w, h, false) };
    this.size = { key, W, H, dpr, s: w / W }; this.tick = 0;
  }
  setWords(canvas) {
    const { gl } = this; gl.bindTexture(gl.TEXTURE_2D, this.words); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  }
  set(it, values) {
    const { gl } = this;
    for (const name in values) {
      const u = it.loc[name]; if (!u) continue;
      const v = values[name], arr = typeof v === "number" ? [v] : v;
      if (same(u.last, arr)) continue; u.last = Array.from(arr);
      if (u.type === gl.FLOAT) gl.uniform1fv(u.at, arr); else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, arr);
      else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, arr); else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, arr); else gl.uniform1i(u.at, arr[0]);
    }
  }
  pass(name, out, values, textures = {}) {
    const { gl } = this, it = this.programs[name];
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fb : null);
    gl.viewport(0, 0, out ? out.w : this.canvas.width, out ? out.h : this.canvas.height);
    gl.useProgram(it.p); let unit = 0;
    for (const [key, tex] of Object.entries(textures)) {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(key === "arts" ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, tex);
      this.set(it, { [key]: unit++ });
    }
    gl.activeTexture(gl.TEXTURE0);
    this.set(it, values); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (out?.mips) { gl.bindTexture(gl.TEXTURE_2D, out.tex); gl.generateMipmap(gl.TEXTURE_2D); }
  }
  draw(u) {
    const { W, H, dpr, s } = this.size, T = this.targets, base = { res: [W, H], t: u.t };
    if (this.tick++ % 2 === 0) this.pass("field", T.field, { ...base, dpr: 1 });
    this.pass("back", T.back, { ...base, ...u, dpr: s }, { field: T.field.tex });
    this.pass("slabs", T.slabs, { ...base, ...u, dpr: s, scale: s }, { back: T.back.tex, arts: this.arts });
    this.pass("top", null, { ...base, ...u, dpr }, { slabs: T.slabs.tex, words: this.words });
  }
};
})();
