/* The poured menu, drawn on one canvas under the header.
 *   field  the hero's slow flow; it only steers the engraved lines
 *   back   dusk: ink sky and ruled lines, lit by a sun that sits behind Contact and leans toward your thumb
 *   slabs  glass, chrome and ember, poured out of the bar and pulled apart like drops
 *   top    the finished picture with the words on it, and the drop of glass that follows your thumb
 * The words are painted into a texture so the drop can really bend them. The links stay in the page. */
(() => {
"use strict";
const { HEAD, METAL, art: ART } = window.MENU_PACK;
const N = 5, PILLS = 4;

const VERT = `#version 300 es
layout(location=0) in vec2 a; uniform vec2 res; out vec2 px;
void main(){ px=vec2(a.x,1.-a.y)*res; gl_Position=vec4(a*2.-1.,0.,1.); }`;

const LIB = `
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec2 boxOut(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; vec2 g=q.x>0.&&q.y>0.?normalize(q):(q.x>q.y?vec2(1,0):vec2(0,1)); return g*mix(vec2(1.),sign(p),step(vec2(.0001),abs(p))); }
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
uniform sampler2D field; uniform vec2 sun; uniform vec3 lamp; uniform vec4 fire; uniform float fill, reach;
vec4 cubic(float v){ vec4 n=vec4(1.,2.,3.,4.)-v,s=n*n*n; float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; }
vec4 smoothField(vec2 uv){ vec2 ts=vec2(textureSize(field,0)); vec2 c=uv*ts-.5,f=fract(c); c-=f;
  vec4 a=cubic(f.x),b=cubic(f.y); vec4 k=c.xxyy+vec2(-.5,1.5).xyxy; vec4 s=vec4(a.xz+a.yw,b.xz+b.yw);
  vec4 w=k+vec4(a.yw,b.yw)/s; w/=ts.xxyy; float x=s.x/(s.x+s.y),y=s.z/(s.z+s.w);
  return mix(mix(textureLod(field,w.yw,0.),textureLod(field,w.xw,0.),x),mix(textureLod(field,w.yz,0.),textureLod(field,w.xz,0.),x),y); }
float ruled(float v,float weight){ float w=fwidth(v)*.75, l=abs(fract(v)-.5);
  return (1.-smoothstep(weight-w,weight+w,l))*smoothstep(.55,.2,w); }
void main(){
  vec4 F=smoothField(vec2(px.x/res.x,1.-px.y/res.y)); float unit=res.y*.92;
  vec2 d=(px-sun)/unit; float r=length(d*vec2(.80,1.02));
  vec3 c=mix(vec3(.42,.145,.035),vec3(.030,.070,.078),smoothstep(.0,.44,r+F.y*.22-.1));
  c=mix(c,vec3(.022,.026,.030),smoothstep(.36,1.0,r));
  float lit=exp(-r*2.5), v=F.x*9.+(px.y/unit)*46.;
  vec2 ld=(px-lamp.xy)/unit; float lp=lamp.z*exp(-dot(ld,ld)*26.)*(1.-.75*smoothstep(.15,.6,lit));
  float l=ruled(v,.034+.20*lit*(.45+F.z)+.09*lp);
  float front=reach-r+(hash(vec2(floor(v),7.))-.5)*.16; l*=smoothstep(0.,.05,front);
  vec3 ink=mix(vec3(.13,.36,.39),vec3(1.,.44,.12),smoothstep(.02,.50,lit+F.y*.25-.1)); ink=mix(ink,vec3(1.,.76,.44),smoothstep(.55,.95,lit));
  float calm=mix(1.,.34,smoothstep(fire.y+fire.w-10.,fire.y+fire.w+70.,px.y)); c*=mix(1.,.30,smoothstep(1.,.34,calm)); c+=ink*l*(.15+.30*lit)*calm+(mix(TEAL,CREAM,.45)*.42*lp+vec3(1.,.5,.16)*bell(front-.035,.03)*1.2*step(reach,1.6))*l;
  c+=vec3(.05,.17,.21)*lp*.8;
  // the ember in Contact lights the air round it, and its neighbours' glass
  float de=max(box(px-fire.xy,fire.zw,24.),0.);
  c+=(vec3(1.,.40,.09)*exp(-de/26.)*.42+vec3(1.,.36,.08)*exp(-de/90.)*.13)*fill;
  o=vec4(dither(c),1.); }`;

const SLABS = METAL + LIB + `
uniform sampler2D back; uniform highp sampler2DArray arts; uniform float scale;
uniform vec4 rect[${N}], st[${N}], pill[${PILLS}]; uniform float rad[${N}]; uniform vec2 pst[${PILLS}];
uniform vec4 bar, orbAt, art; uniform vec2 sun, touch, tilt; uniform float melt, slosh, still, sheen;
// rect: centre, half size. st: x growth, y under the thumb, z pressed, w how far its own material has risen
// orbAt: centre, radius, how far it has popped in. art: layer from, layer to, mix, beat.
vec3 behind(vec2 p,float lod){ return textureLod(back,clamp(vec2(p.x/res.x,1.-p.y/res.y),.002,.998),lod+log2(scale)).rgb; }
vec2 bend(vec2 outward,float k,float power,float ior){ float a=asin(min(k,.999)); float m=sin(a/(1.+(ior-1.)*power)); return -outward*(k-m); }

// The menu button's liquid chrome (components/navigation/menu-metal.mjs).
vec3 chrome(vec2 p,vec2 b,float dist,vec2 outw,float bev,vec2 push,float held){
  float k=1.-sat(dist/bev), z=sqrt(max(1.-k*k,.0008)); vec2 q=p/b.y;
  vec2 liq=.10*vec2(sin(q.x*1.3+t*.8+4.2)+.5*sin(q.y*2.3-t),sin(q.x*1.9-t*.7)+.4*cos(q.x*3.1+t*.5));
  vec2 tv=q-(touch-rect[0].xy)/b.y; liq+=-tv*exp(-dot(tv,tv)*1.6)*.30*held+vec2(0.,slosh*.22);
  vec3 n=normalize(vec3(outw*k*1.15+liq*(1.-k*.5)+push,z+.12));
  vec3 r=reflect(normalize(vec3(tilt*.30,-1.)),n); float e=-r.y;
  vec3 c=mix(vec3(.80),vec3(1.,.99,.975),smoothstep(-.35,.15,e));
  c=mix(c,vec3(.70,.74,.78),smoothstep(.2,.62,e)); c=mix(c,vec3(.12,.135,.16),smoothstep(.66,.86,e)*.78); c=mix(c,vec3(1.),smoothstep(.9,.98,e)*.8);
  c=mix(c,vec3(.36,.63,1.),smoothstep(-.42,-.62,e)*.75);
  c=mix(c,vec3(.03,.055,.11),smoothstep(-.64,-.88,e)*.9);
  // the sun below catches its lower lip
  c=mix(c,mix(vec3(.34,.56,.92),vec3(1.,.55,.24),.55),smoothstep(-.93,-1.,e)*.6);
  c+=stripe(atan(r.x,r.z)*.32+t*.06+.2,.10,.06)*.28*(1.-k);
  return c; }

// The portfolio orb, now a crystal ball: finished work floats in the blue glass.
vec3 crystal(vec2 u,vec3 nn,float beat){
  float zz=nn.z, r2=dot(u,u), sw=sin(art.z*3.14159);
  vec2 s=rot(t*.45)*(u*(1.-.3*zz)+vec2(0.,slosh*.3));
  float f=vn(s*2.2+vec2(t*.33,-t*.21))*.62+vn(rot(-t*.8)*s*4.4+7.3)*.38;
  vec3 c=mix(vec3(.0,.05,.28),vec3(.02,.34,.96),smoothstep(.2,.62,f));
  c+=vec3(.42,.86,1.)*bell(f-.62,.10)*.42*zz;
  c+=vec3(.35,.78,1.)*bell(length((u-vec2(.16,.48))*vec2(1.,1.35)),.46)*(.5+.6*beat+.8*sw);
  // the glass magnifies the middle of the piece and pulls it round toward the rim
  vec2 a=rot(sw*1.1*(1.-r2))*u*(1.-.22*sw)*mix(.92,1.04,r2)+(vec2(f)-.5)*.34*sw;
  float m=smoothstep(.0,1.,art.z*1.7-.35-vn(u*3.+9.)*.7*(1.-art.z)*step(.001,art.z));
  vec2 au=a*.5+.5; float lod=log2(max(320./(orbAt.z*2.*scale),1.))*.6;
  vec4 A=mix(textureLod(arts,vec3(au,art.x),lod),textureLod(arts,vec3(au,art.y),lod),m);
  A*=step(0.,au.x)*step(au.x,1.)*step(0.,au.y)*step(au.y,1.);
  c=mix(c*(1.-A.a)+A.rgb,c,sw*.55);
  c*=.60+.46*zz;
  c=mix(c,vec3(.40,.78,1.),pow(1.-zz,2.4)*.72);
  c=mix(c,mix(vec3(.94,.97,1.),vec3(.10,.13,.19),smoothstep(-.25,.35,nn.y)),pow(1.-zz,3.)*.30);
  float win=smoothstep(.20,0.,length((u-vec2(-.36,-.60)-tilt*.10)*vec2(1.,1.9))-.12);
  c=mix(c,vec3(1.),win*.62);
  c+=pow(sat(dot(nn,normalize(vec3(-.45-tilt.x*.3,-.70-tilt.y*.3,.62)))),60.)*.7;
  c+=vec3(.55,.86,1.)*pow(sat(dot(nn,normalize(vec3(.42,.72,.42)))),9.)*.28;
  return c+vec3(.08,.3,.8)*beat*.22; }

// Clear, dark glass. Dark enough to read on, clear enough to see the lines swim through it.
vec3 glass(vec2 p,vec2 b,float dist,vec2 outw,float held){
  float bw=min(22.,b.y*.62), k=1.-sat(dist/bw), z=sqrt(max(1.-k*k,.001));
  vec2 w=p/90.; vec2 wav=vec2(cos(w.x*1.4+t*.3)*sin(w.y+t*.2),sin(w.x*1.4+t*.3)*cos(w.y+t*.2));
  vec2 off=bend(outw,k,5.5,1.45)*bw*2.6+wav*2.*(1.-k);
  float disp=.05+.26*k;
  vec3 c=vec3(behind(px+off*(1.+disp*.4),k).r,behind(px+off,k).g,behind(px+off*(1.-disp*.4),k).b);
  c=mix(c,behind(px+off*.5,4.4),b.y<34.?.74:.50);
  c=c*(.74+.22*held)+vec3(.020,.026,.030)+vec3(.022,.040,.046)*held;
  // however bright it gets behind, the glass stays dark enough to read on
  float lum=dot(c,vec3(.3,.59,.11)); c*=lum>.17?(.17+(lum-.17)*.22)/lum:1.;
  // light along the lip: cool from above, warm on whichever side faces the sun
  vec2 ts=normalize(sun-px+.001); float near=exp(-length(sun-px)/(res.y*.42));
  float up=sat(-outw.y*.9-outw.x*.35), down=sat(dot(outw,ts));
  c+=vec3(.86,.95,1.)*(bell(dist-1.1,.95)*(.20+.72*up)+pow(k,3.)*up*.13);
  c+=vec3(1.,.56,.24)*(bell(dist-1.1,1.1)*1.15+pow(k,2.4)*.42)*down*near;
  vec3 n=normalize(vec3(outw*k,z)); c+=vec3(.9,.97,1.)*pow(sat(dot(n,normalize(vec3(-.4-tilt.x*.4,-.75-tilt.y*.4,.55)))),26.)*.35*k;
  c+=vec3(.75,.92,1.)*bell(px.x/res.x-sheen+(px.y/res.y-.5)*.35,.055)*.16;
  return c; }

void main(){
  vec2 p=px; vec3 c=texture(back,vec2(p.x/res.x,1.-p.y/res.y)).rgb;
  float D=1e4, near=1e4; vec2 O=vec2(0.,1.); int id=0;
  if(melt>.4){ D=box(p-bar.xy,bar.zw,bar.w); O=boxOut(p-bar.xy,bar.zw,bar.w); }
  for(int i=0;i<${N};i++){
    vec2 q=p-rect[i].xy, b=rect[i].zw; float d=box(q,b,rad[i]); if(d<near){ near=d; id=i; }
    if(melt>.4){ vec2 ou=boxOut(q,b,rad[i]); float h=sat(.5+.5*(D-d)/melt); D=mix(D,d,h)-melt*h*(1.-h); O=mix(O,ou,h)+1e-4; }
    else if(d<D){ D=d; O=boxOut(q,b,rad[i]); } }
  O=normalize(O);
  vec4 R=rect[id], S=st[id]; vec2 q=p-R.xy, b=R.zw; float aa=.75/scale;
  float own=smoothstep(.55,1.,S.x);

  if(D>aa){
    c*=1.-.50*exp(-max(D-1.,0.)/6.)*own;
    if(id==0) c+=vec3(.20,.55,1.)*(.10+.26*S.y)*exp(-D/9.)*own*(.35+1.3*exp(-length(p-orbAt.xy)/(b.y*1.5)));
    o=vec4(c,1.); return; }

  float dist=-D, A=smoothstep(aa,-aa,D); vec3 g=glass(q,b,dist,O,S.y);

  if(id==0&&own>0.){
    vec2 oq=p-orbAt.xy; float ph=art.w, beat=exp(-ph*8.)*(1.-still)*orbAt.w, br=orbAt.z*orbAt.w*(1.+.035*beat+.03*S.y);
    float L=length(oq*vec2(1.,1.15)), w=8.+16.*ph, rx=(L-br-ph*b.x*1.7)/w, amp=pow(1.-ph,1.6)*smoothstep(0.,.04,ph)*(1.-still)*orbAt.w;
    vec3 m=chrome(q,b,dist,O,b.y*.82,normalize(oq+1e-4)*(-2.*rx*exp(-rx*rx))*.22*amp,S.y);
    // keep the metal bright where the word is pressed into it
    float word=exp(-pow(q.y/(b.y*.56),4.))*smoothstep(-b.x+b.y*.1,-b.x+b.y*.75,q.x)*smoothstep(-b.y*.1,-b.y*1.1,q.x-(orbAt.x-R.x)+orbAt.z);
    m=mix(m,max(m,vec3(.80,.84,.90)),word*.82);
    m=mix(m,m*vec3(.55,.80,1.15)+vec3(.04,.16,.36),exp(-rx*rx)*.55*amp);
    float nr=max(length(oq)-br,0.), spill=exp(-nr/(b.y*(.32+.16*beat+.2*S.y)))*(.62+.3*beat+.2*S.y)*orbAt.w;
    m=mix(m,m*vec3(.40,.70,1.22)+vec3(0.,.05,.17),sat(spill)); m+=vec3(.25,.62,1.)*exp(-nr/(b.y*.16))*(.22+.3*beat)*orbAt.w;
    m+=vec3(1.,.98,.95)*bell(q.x/b.x*.5+.5-sheen+(q.y/b.y)*.15,.05)*.6;
    float rd=length(oq)-br, om=smoothstep(aa,-aa,rd);
    vec2 u=oq/max(br,1.); vec3 nn=vec3(u,sqrt(max(1.-dot(u,u),.02))); nn=normalize(nn);
    m*=1.-.42*exp(-max(rd,0.)/3.)*(1.-om)*orbAt.w;
    m=mix(m,crystal(u,nn,beat),om); m*=1.-.10*S.z;
    g=mix(g,knee(m),own); }

  if(id==2&&S.w>.001){
    // ember rises from the floor of the slab, then keeps moving slowly
    float surf=mix(b.y+12.,-b.y-12.,S.w)+(sin(q.x*.045+t*2.1)*5.+sin(q.x*.11-t*3.)*1.6)*sin(S.w*3.14159);
    float lev=smoothstep(-1.,1.,q.y-surf);
    vec2 uv=q/b*.5+.5, fq=q/b.y;
    vec3 m=ember(uv,dist,-O,min(20.,b.y*.3),t*.55+1.,0.,(touch-R.xy)/b*.5+.5,S.y*.45);
    float cur=(.5+.5*sin(fq.x*2.6+sin(fq.y*2.2-t*.5)*1.5+t*.32))*(.5+.5*sin(fq.y*3.1+sin(fq.x*1.7+t*.4)*1.3-t*.23));
    m*=.92+.16*cur; m+=vec3(1.,.62,.25)*pow(cur,4.)*.12; m=max(mix(vec3(dot(m,vec3(.3,.55,.15))),m,1.20)*1.07,0.);
    m+=vec3(1.,.97,.90)*bell(uv.x-sheen+(uv.y-.5)*.25,.05)*.30;
    m+=vec3(1.,.93,.80)*bell(q.y-surf,1.7)*sin(S.w*3.14159)*.6;
    // four drops of smoked glass sit in it
    float pd=1e4; vec2 po=vec2(0.,1.); vec4 P=pill[0]; vec2 ps=pst[0];
    for(int i=0;i<${PILLS};i++){ vec2 pq=p-pill[i].xy, pb=pill[i].zw*(1.-.035*pst[i].y); float d=box(pq,pb,18.); if(d<pd){ pd=d; po=boxOut(pq,pb,18.); P=pill[i]; ps=pst[i]; } }
    m*=1.-.34*exp(-max(pd+1.,0.)/5.)*step(0.,pd)*smoothstep(-3.,4.,p.y-P.y+P.w);
    float pm=smoothstep(aa,-aa,pd);
    if(pm>0.){ float di=-pd, k=1.-sat(di/13.);
      vec3 dk=mix(vec3(.034,.017,.012),vec3(.155,.050,.016),pow(sat(.5+(p.y-P.y)/P.w*.5),1.6)); dk+=m*.055;
      dk+=vec3(1.,.42,.10)*(pow(k,2.2)*.42+bell(di-1.4,1.2)*.62)*sat(po.y*.85+.18);
      dk+=vec3(1.,.90,.78)*(bell(di-1.2,.9)*.55+pow(k,3.)*.16)*sat(-po.y*.95+.05);
      dk+=vec3(1.,.50,.16)*(.20+.10*sin(t*3.))*ps.x*exp(-dot((p-P.xy)/P.zw,(p-P.xy)/P.zw)*1.1);
      m=mix(m,dk,pm); }
    m*=1.-.08*S.z;
    g=mix(g,knee(m),lev*own); }

  o=vec4(dither(mix(c,g,A)),1.); }`;

const TOP = LIB + `
uniform sampler2D slabs, words; uniform vec4 rect[${N}], home[${N}]; uniform float shown[${N}], restShown; uniform vec2 wordsAt;
uniform vec4 lens, lensK, tub, tubK; uniform vec2 from; uniform float pour, far;
// lens: centre, half size. lensK: radius, strength, magnify, held. tub: the drop that opens onto the next page.
vec4 type(vec2 p){
  float a=restShown; vec2 q=p;
  for(int i=0;i<${N};i++){ vec2 h=abs(p-home[i].xy)-home[i].zw; if(max(h.x,h.y)<0.){
    float x=(p.x-home[i].x)/home[i].z*.5+.5; a=sat(shown[i]*1.6-x*.6); q=p-vec2(0.,(1.-a)*9.)-(rect[i].xy-home[i].xy)*step(shown[i],.999); break; } }
  return texture(words,vec2(q.x/res.x,(q.y+wordsAt.y)/wordsAt.x))*a; }
vec3 picture(vec2 p,vec3 veil){ vec3 c=texture(slabs,vec2(p.x/res.x,1.-p.y/res.y)).rgb+veil; vec4 w=type(p); return c*(1.-w.a)+w.rgb; }
void main(){
  vec2 p=px; vec3 c=picture(p,vec3(0.)); float a=1.;
  if(lensK.y>.004){
    vec2 q=p-lens.xy, b=lens.zw; float d=box(q,b,lensK.x), s=lensK.y, aa=.75/dpr;
    c*=1.-.30*s*exp(-max(box(q-vec2(0.,5.),b-2.,lensK.x),0.)/9.)*step(0.,d);
    if(d<aa){
      float bw=min(12.,b.y*.6), k=1.-sat(-d/bw); vec2 ou=boxOut(q,b,lensK.x);
      vec2 m=lens.xy+q/(1.+lensK.z*s); vec2 e=ou*k*k*k*bw*1.9*s; float sp=.22*k*k*s;
      vec3 veil=mix(vec3(.16,.30,.34),vec3(.95,.98,1.),.35)*(.11+.07*lensK.w)*(1.-.35*(q.y/b.y))*s;
      vec3 g=vec3(picture(m+e*(1.+sp),veil).r,picture(m+e,veil).g,picture(m+e*(1.-sp),veil).b);
      vec2 l=normalize(vec2(-.42,-.9)); float f=dot(ou,l);
      g+=vec3(.92,.97,1.)*bell(d+1.3,1.15)*(.40+.75*abs(f))*s;
      g+=vec3(.80,.93,1.)*pow(k,3.)*(.09+.26*sat(f)+.20*sat(-f))*s;
      c=mix(c,g,smoothstep(aa,-aa,d)*min(1.,s*3.)); } }
  // the pour: ink runs out of the menu button and over the page
  vec2 v=p-from; float r=length(v), an=atan(v.y,v.x), wb=sin(min(pour,1.)*3.14159);
  float e=r+(sin(an*7.+t*2.)*11.+sin(an*13.-t*3.)*5.)*wb-pour*far;
  a*=smoothstep(1.,-1.,e); c+=vec3(1.,.62,.30)*(bell(e+3.,2.6)*.95+exp(min(e,0.)/22.)*.30)*step(e,1.)*sat(wb*1.6);
  // choosing: the drop you touched swells, and the page is inside it
  if(tubK.y>.004){ vec2 q=p-tub.xy; float d=box(q,tub.zw,tubK.x), k=1.-sat(-d/26.); vec2 ou=boxOut(q,tub.zw,tubK.x);
    c*=1.-.35*exp(-max(d,0.)/14.)*step(0.,d);
    float lip=bell(d+1.4,1.3)*(.45+.55*abs(dot(ou,normalize(vec2(-.42,-.9)))))+pow(k,3.)*.24, in_=smoothstep(.75/dpr,-.75/dpr,d)*tubK.y;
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
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 8, gl.RGBA8, 320, 320, ART.length);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, w, gl.CLAMP_TO_EDGE);
    this.loaded = Promise.all(ART.map(async (src, i) => {
      const img = new Image(); img.src = src; await img.decode();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.arts);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 320, 320, 1, gl.RGBA, gl.UNSIGNED_BYTE, img);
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
