/* Daylight Glass: one WebGL2 stage for the closing call to action.
 * It draws the paper, the glass slabs lying on it and the liquid chrome icons.
 * Words, links and focus stay in the DOM, on top of the canvas.
 *
 * Ported from the downloaded files in design/, by way of the Molten hero:
 *   hero-liquid-field.glsl  the warped flow that steers the engraved lines on the paper
 *   rounded-glass.glsl      refraction by IOR, dispersion, the lip and the caustic
 *   chrome.glsl             the studio the chrome and the glass bevels reflect
 *   liquid-chrome.glsl      the 24-step spectral rim
 *   auro-bevel.glsl         the molten ember inside the Start a Project slab
 */

const HEAD = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 px; out vec4 o;
uniform vec2 res; uniform float t, dpr;
const vec3 INK=vec3(.047,.047,.043), EMBER=vec3(.945,.353,.09), CREAM=vec3(1.,.92,.78), PAPER=vec3(.925,.910,.863);
float hash(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float sat(float x){ return clamp(x,0.,1.); }
float bell(float x,float w){ x/=w; return exp(-x*x); }
vec3 dither(vec3 c){ return c+(hash(gl_FragCoord.xy)-.5)/170.; }
`;

const METAL = `
vec3 key(int k){
  const vec3 K[24]=vec3[24](vec3(182,110,39),vec3(42,22,16),vec3(22,14,31),vec3(27,51,109),vec3(94,146,212),vec3(228,249,254),vec3(251,255,254),vec3(255),vec3(255,255,254),vec3(254,250,243),vec3(227,217,209),vec3(202,176,172),
  vec3(111,82,47),vec3(104,85,157),vec3(203,182,110),vec3(142,84,38),vec3(49,28,24),vec3(21,30,59),vec3(40,98,133),vec3(134,151,232),vec3(217,241,220),vec3(228,158,184),vec3(176,251,255),vec3(255,252,171));
  return K[((k%24)+24)%24]/255.; }
vec3 spectral(float a){ float k=(a+3.14159265)*3.81971863; return mix(key(int(floor(k))),key(int(floor(k))+1),smoothstep(0.,1.,fract(k))); }
float stripe(float ph,float w,float f){ return 1.-smoothstep(w-f,w+f,abs(fract(ph)-.5)); }
// A studio at sundown: dark floor, a burning horizon, cream haze, two softboxes.
vec3 studio(vec3 r,float spin,vec3 tint){
  float e=-r.y+.16, az=atan(r.x,r.z+1e-4)+spin;
  vec3 ground=mix(vec3(.86,.36,.11),vec3(.055,.044,.042),smoothstep(0.,-.26,e));
  ground=mix(ground,vec3(.36,.40,.42),smoothstep(-.34,-.95,e));
  vec3 sky=mix(vec3(1.,.93,.82),vec3(.56,.60,.62),smoothstep(0.,.30,e));
  sky=mix(sky,mix(vec3(.075,.10,.11),tint*.16,.35),smoothstep(.22,.74,e));
  sky=mix(sky,vec3(.52,.55,.56),smoothstep(.86,1.16,e)*.7);
  vec3 c=mix(ground,sky,smoothstep(-.022,.022,e));
  float box=stripe(az*.15915494*2.,.12,.035)*smoothstep(.04,.16,e)*(1.-smoothstep(.92,1.05,e));
  c+=vec3(1.,.985,.96)*box*.95;
  c+=tint*stripe(az*.15915494*3.+.31,.05,.05)*smoothstep(.1,.3,e)*.55;
  c=mix(c,vec3(.06),sat(-r.z)*sat(-r.z)*.7);
  return c; }
vec3 knee(vec3 c){ vec3 h=max(c-.75,0.); return min(c,vec3(.75))+h/(1.+2.*h); }
// Daylight keeps paper-white whites: only light above white is rolled off.
vec3 soft(vec3 c){ vec3 h=max(c-.92,0.); return min(c,vec3(.92))+h/(1.+4.*h); }
// auro-bevel: amber surface that flows, lit from the top left.
vec3 ember(vec2 uv,float dist,vec2 inward,float bev,float time,vec2 touch,float heat){
  float sh=1.-sat(dist/bev), z=sqrt(max(.001,1.-sh*sh));
  vec3 n=normalize(vec3(-inward*sh*.85,z));
  vec2 q=uv+inward*sh*.024;
  q+=vec2(.05*sin(q.y*5.+time),.085*sin(q.x*5.5-time*.8));
  float warm=exp(-pow((q.y-.60)/.34,2.))*(1.-smoothstep(.35,1.1,q.x));
  vec3 c=mix(vec3(1.,.735,.40),vec3(1.,.42,.06),sat(warm*.95+.18));
  c=mix(c,vec3(.93,.25,.03),sat(smoothstep(.55,1.15,q.y)*.75));
  c=mix(c,vec3(1.,.90,.70),bell(length((uv-touch)*vec2(1.,.45)),.22)*heat);
  vec3 l=normalize(vec3(-.45,.75,.8));
  c*=1.-.2*sh+.22*sh*dot(n,l);
  c+=vec3(1.,.9,.74)*pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),22.)*sh*.5;
  return c; }
`;

// The flow field, anchored to the section so the lines travel with the page.
const FIELD = `
uniform float drift; uniform vec2 org;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float v=0.,a=.5; mat2 m=mat2(.8,.6,-.6,.8);
  for(int i=0;i<OCT;i++){ v+=a*noise(p); p=m*p*2.02; a*=.42; } return v; }
void main(){
  vec2 p=vec2((px.x-org.x)/res.y+drift,1.-(px.y-org.y)/res.y)*1.1; float s=t*.045;
  vec2 q=vec2(fbm(p+vec2(0.,s)),fbm(p+vec2(5.2,1.3-s*.7)));
  vec2 r=vec2(fbm(p+2.1*q+vec2(1.7,9.2)+s*.45),fbm(p+2.1*q+vec2(8.3,2.8)-s*.35));
  o=vec4(fbm(p+1.7*r),r,1.); }`;

// ---- the paper: bone stock, the column grid, and an engraving that glows round the sticker
const PAPER_SRC = `
uniform sampler2D field; uniform vec4 sect, sun, hush; uniform vec3 lamp, grid; uniform float reach, gap;
vec4 cubic(float v){ vec4 n=vec4(1.,2.,3.,4.)-v,s=n*n*n; float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; }
vec4 smoothField(vec2 uv){ vec2 ts=vec2(textureSize(field,0)); vec2 c=uv*ts-.5,f=fract(c); c-=f;
  vec4 a=cubic(f.x),b=cubic(f.y); vec4 k=c.xxyy+vec2(-.5,1.5).xyxy; vec4 s=vec4(a.xz+a.yw,b.xz+b.yw);
  vec4 w=k+vec4(a.yw,b.yw)/s; w/=ts.xxyy; float x=s.x/(s.x+s.y),y=s.z/(s.z+s.w);
  return mix(mix(textureLod(field,w.yw,0.),textureLod(field,w.xw,0.),x),mix(textureLod(field,w.yz,0.),textureLod(field,w.xz,0.),x),y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y); }
float ruled(float v,float weight){ float w=fwidth(v)*.75, l=abs(fract(v)-.5);
  return (1.-smoothstep(weight-w,weight+w,l))*smoothstep(.55,.2,w); }
void main(){
  vec2 uv=gl_FragCoord.xy/(res*dpr); vec4 F=smoothField(uv);
  vec2 q=px-sect.xy;
  vec3 c=PAPER;
  // stock: a slow mottle and a fine tooth
  float m=vn(q*.011)*.55+vn(q*.043+7.)*.3+vn(q*.17-3.)*.15;
  c*=1.+(m-.5)*.028+(hash(floor(q*dpr))-.5)*.016;
  // the sticker is the sun of this page; r counts in sticker radii
  float r=length(px-sun.xy)/sun.z, lit=exp(-max(r-1.,0.)*.62);
  c=mix(c,vec3(1.,.84,.66),exp(-max(r-1.,0.)*.8)*.16);
  // engraved lines: their weight carries the light, the way an engraver would do it
  vec2 ld=(px-lamp.xy)/220.; float lp=lamp.z*exp(-dot(ld,ld));
  float v=F.x*7.+q.y/gap;
  float l=ruled(v,.040+.21*lit*(.55+.9*F.z)+.05*lp);
  // when the section arrives, the lines are etched outward from the sticker, each at its own pace
  float front=reach-r+(hash(vec2(floor(v),7.))-.5)*1.3;
  l*=smoothstep(0.,.45,front);
  // the small type in the meta row keeps clean paper under it
  vec2 hq=abs(px-hush.xy-hush.zw*.5)-hush.zw*.5; l*=mix(1.,.22,smoothstep(6.,0.,max(hq.x,hq.y)));
  float warm=smoothstep(.10,.62,lit+F.y*.14-.05+lp*.3);
  vec3 ink=mix(vec3(.17,.16,.14),vec3(.93,.34,.07),warm);
  c=mix(c,ink,l*mix(.058,.50,warm));
  c+=vec3(1.,.48,.14)*bell(front-.3,.3)*l*.5*step(reach,40.);
  // the column grid, drawn down from the middle column outwards
  float sp=(grid.y-grid.x)/12., ci=(px.x-grid.x)/sp, nc=floor(ci+.5), dx=abs(ci-nc)*sp;
  float grow=sat((grid.z-abs(nc-6.)*.05)/1.4); grow=grow*grow*(3.-2.*grow);
  float col=(1.-smoothstep(.5,.5+1./dpr,dx))*step(0.,nc)*step(nc,12.)*step(q.y,grow*sect.w);
  c=mix(c,INK,col*.06);
  o=vec4(dither(c),1.); }`;

const COPY = `uniform sampler2D scene; void main(){ o=vec4(texelFetch(scene,ivec2(gl_FragCoord.xy),0).rgb,1.); }`;

const GLASSLIB = `
uniform sampler2D scene;
vec3 behind(vec2 p,float lod){ vec2 u=clamp(vec2(p.x/res.x,1.-p.y/res.y),.002,.998); return textureLod(scene,u,lod+log2(dpr)).rgb; }
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec2 boxOut(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; vec2 g=q.x>0.&&q.y>0.?normalize(q):(q.x>q.y?vec2(1,0):vec2(0,1)); return g*mix(vec2(1.),sign(p),step(vec2(.0001),abs(p))); }
`;
// Fields hold u where z*z = k*u is the surface, so a mix of two fields is a melt.
const SHAPES = `
uniform highp sampler2DArray fields;
uniform vec2 layer, blend; const float K=1.44;
float shape(vec2 q){
  vec2 u=q*.5+.5, c=clamp(u,.004,.996); float off=length(u-c)*2.;
  float a=textureLod(fields,vec3(c,layer.x),0.).r;
  if(blend.x>.001) a=mix(a,textureLod(fields,vec3(c,layer.y),0.).r,blend.x);
  a-=off*.3;
  if(blend.y>.001){
    float s=(.30-dot(q,q))*.16, h=sat(.5+.5*(a-s)/.05);
    a=mix(a,mix(s,a,h)+.05*h*(1.-h),blend.y)+blend.y*.008*sin(q.x*6.+t*4.)*sin(q.y*5.-t*3.2); }
  return a; }`;

// ---- a slab of glass lying on the paper
const CARD =
  METAL +
  GLASSLIB +
  SHAPES +
  `
uniform vec4 card, rip, obj, liq; uniform mat3 turn; uniform vec2 touch; uniform vec3 hue, lamp;
uniform float on, show, eye, seed, sheen, lift, rad, spin, hot;
// liq: x the level it is filled to (rises from the floor), y a pour from the icon, z how much of the card's own hue, w heat
vec2 bend(vec2 outward,float k,float power,float ior){ float a=asin(min(k,.999)); float m=sin(a/(1.+(ior-1.)*power)); return -outward*(k-m); }
void main(){
  vec2 s=px-card.xy, b=card.zw; float R=rad;
  // The same perspective() the browser applies to the words, so the two stay locked.
  vec3 n3=turn*vec3(0,0,1); float lam=eye*n3.z/max(eye*n3.z-dot(n3.xy,s),1.);
  vec2 p=(transpose(turn)*vec3(s*lam,eye*(1.-lam))).xy;
  float d=box(p,b,R), aa=.75/dpr, full=max(liq.x,liq.y);

  // On the paper: the slab's shadow, and the light it gathers and lays down past its far edge.
  if(d>aa){
    float ds=box(p-vec2(0.,8.+12.*lift),b-5.,R);
    float sa=(.13+.06*lift)*exp(-max(ds,0.)/(14.+14.*lift))+.13*exp(-max(d,0.)/2.4)*(1.-.7*lift);
    float dc=box(p-vec2(0.,4.+8.*lift),b-2.,R);
    float ca=bell(dc-2.5-3.5*lift,3.4)*sat(.25+.95*boxOut(p,b,R).y)*(.34+.5*full);
    vec3 cc=mix(vec3(1.3,1.22,1.08),mix(vec3(1.45,.66,.16),hue*1.35+.1,liq.z),full);
    ca*=smoothstep(0.,3.,d); sa*=smoothstep(-1.,2.,d)*(1.-ca);
    // a held card throws a little of its colour round it
    float glow=exp(-d/18.)*on*.10*full;
    o=vec4(vec3(.10,.07,.05)*sa+cc*(ca+glow),sa+ca+glow)*show; return; }

  float dist=-d; vec2 outw=boxOut(p,b,R), uv=p/b*.5+.5;
  float bw=min(24.,b.y*.34), k=1.-sat(dist/bw), z=sqrt(max(1.-k*k,.001));
  vec2 w=p/b.y*2.1+seed; float tm=t*.3;
  vec2 wav=vec2(cos(w.x*1.4+tm)*sin(w.y+tm*.7),sin(w.x*1.4+tm)*cos(w.y+tm*.7));
  vec2 rd=p-rip.xy; float rl=length(rd)+.01, fr=rl-rip.z; float ring=exp(-fr*fr/900.)*rip.w; vec2 rn=rd/rl*cos(fr*.14)*ring;
  // a thick edge and a clear middle
  vec2 off=bend(outw,k,5.5,1.45)*bw*2.4+wav*1.3*(1.-k)+rn*12.;
  off=turn[0].xy*off.x+turn[1].xy*off.y;
  float disp=.12+.6*k+ring*.3, lod=.25+k*1.4;
  vec3 c=vec3(behind(px+off*(1.+disp*.45),lod).r,behind(px+off,lod).g,behind(px+off*(1.-disp*.45),lod).b);
  c=mix(c,behind(px+off*.6,3.4),.32);
  // milky acrylic, a touch more where the words sit
  c=mix(c,vec3(.978,.974,.962),.30+.12*smoothstep(.25,.95,uv.y));
  c*=vec3(.976,.991,.987);
  // each slab keeps a pool of its own colour, lit from underneath
  vec2 pq=uv+.05*vec2(sin(uv.y*5.+t*.7+seed),sin(uv.x*5.5-t*.55));
  float pool=exp(-pow((pq.x-.5-touch.x*.1)/.48,2.)-pow((pq.y-1.04)/.55,2.));
  c=mix(c,c*mix(vec3(1.),hue*1.2+.04,.72),pool*(.52+.25*on));

  // The liquid inside: Start a Project is full of ember, the others fill from their icon when you reach for them.
  float wall=6., inner=smoothstep(-.8,.8,dist-wall);
  float surf=mix(b.y+10.,-b.y-10.,liq.x)+(sin(p.x*.045+t*2.1+seed)*4.+sin(p.x*.11-t*3.)*1.4)*sin(liq.x*3.14159);
  float lev=smoothstep(-1.,1.,p.y-surf)*step(.001,liq.x);
  vec2 sq=p-obj.xy; float an=atan(sq.y,sq.x), wob=sin(liq.y*3.14159);
  float pd=length(sq*vec2(1.,mix(1.,.82,liq.y)))-liq.y*(length(b)*2.+24.)-(sin(an*5.+t*3.)*4.+sin(an*3.-t*2.)*2.5)*wob;
  float pm=smoothstep(1.,-1.,pd)*step(.001,liq.y);
  float fm=max(lev,pm)*inner;
  if(fm>.001){
    vec3 m=ember(uv,max(dist-wall,0.),-outw,min(20.,b.y*.26),t*.6+seed,touch*.5+.5,liq.w*.7);
    // slow molten currents under the surface
    vec2 fq=p/b.y;
    float cur=(.5+.5*sin(fq.x*2.6+sin(fq.y*2.2-t*.5+seed)*1.5+t*.32))*(.5+.5*sin(fq.y*3.1+sin(fq.x*1.7+t*.4)*1.3-t*.23));
    m*=.92+.16*cur; m+=vec3(1.,.62,.25)*pow(cur,4.)*.10;
    if(liq.z>.001){ float L=dot(m,vec3(.3,.55,.15)); m=mix(m,hue*(.50+.72*L)+.07+vec3(1.)*pow(L,5.)*.30,liq.z); }
    // the liquid darkens a little where it meets the wall
    m*=1.-.18*bell(dist-wall,2.5);
    c=mix(c,m,fm);
    float edge=max(bell(p.y-surf,1.7)*sin(liq.x*3.14159)*lev,bell(pd+1.,2.2)*wob)*inner;
    c+=vec3(1.,.93,.80)*edge*.55;
    // embers rise through it
    for(int i=0;i<6;i++){ float fi=float(i), h=hash(vec2(fi*3.7,seed*9.+3.)), life=fract(t*(.16+.12*h)+h*7.3);
      vec2 sp=vec2((h-.5)*b.x*1.7+sin(t*1.3+fi*2.1)*b.x*.05,b.y*.95-life*b.y*2.2);
      vec2 dd=(p-sp)*vec2(1.,.6); float sz=1.1+1.3*h+hot*.6;
      c+=mix(mix(vec3(1.,.55,.18),hue,liq.z),CREAM,.6)*exp(-dot(dd,dd)/(sz*sz))*(1.-life)*smoothstep(0.,.12,life)*fm*(.8+.8*hot); }
  }

  // The bevel reflects the room: bright above, then the burning horizon and the dark floor below.
  vec3 N=turn*normalize(vec3(outw*k*1.25,z)), r=reflect(vec3(0,0,-1),N);
  float fres=pow(1.-z,1.6);
  c=mix(c,studio(r,spin+seed,hue),fres*.62);
  // where the side meets the paper, the edge goes dark
  c*=1.-.30*bell(dist-.6,.85);
  // lip, comet and fresnel
  vec2 tp=touch*b; float near=exp(-dot(p-tp,p-tp)/(b.y*b.y*1.1))*on;
  vec2 ld=normalize(mix(vec2(-.35,-1.),tp-p+vec2(.01,0.),.55*on));
  float top=pow(max(dot(outw,ld),0.),3.), bot=pow(max(dot(outw,-ld),0.),4.);
  float lip=bell(dist-1.6,1.1), inl=bell(dist-5.5,3.);
  float ang=atan(p.y/b.y,p.x/b.x);
  vec3 rim=mix(mix(vec3(1.),hue,.18),spectral(ang+t*.22*(.35+on)+seed),.26+.46*on);
  // at rest a light travels slowly round the rim; the pointer's lamp warms the near side
  float cp=fract(ang*.15915494+.5-t*.05+seed*.29), comet=(exp(-cp*70.)+exp(-(1.-cp)*5.)*.45)*(1.-.5*on);
  vec2 lv=lamp.xy-px; float lampN=lamp.z*exp(-length(lv)/300.)*(.35+.65*sat(dot(outw,lv/max(length(lv),1.))));
  c+=rim*lip*(.22+top*.85+bot*.25+comet*1.05+(near+lampN)*.75);
  c+=rim*inl*(top*.10+comet*.18+lampN*.10);
  // a sheen crosses the face as the card travels up the screen
  float sx=(p.x*.55-p.y)/b.y-sheen;
  c+=vec3(1.,.99,.96)*(bell(sx,.24)*.09+bell(sx-.44,.05)*.12)*z*(1.-.4*full);
  c+=mix(hue,vec3(1.),.5)*near*.08;
  c+=CREAM*ring*.10*abs(cos(fr*.14));
  // the chrome's shadow, cast on the glass below it
  vec2 oc=p-obj.xy; float sh=smoothstep(-.12,.05,shape((oc-vec2(obj.z*.10,obj.z*.22))/obj.z));
  c*=1.-.20*sh*obj.w;
  float a=smoothstep(aa,-aa,d);
  o=vec4(dither(soft(c))*a,a)*show; }`;

// ---- the liquid chrome icon, ray-marched through its field
const PIECE =
  METAL +
  GLASSLIB +
  SHAPES +
  `
uniform vec4 obj; uniform mat3 turn; uniform vec3 hue; uniform float show, spin, glint, heat;
void main(){
  vec2 s=(px-obj.xy)/obj.z; const float E=4.2;
  mat3 inv=transpose(turn); vec3 ro=inv*vec3(0,0,E), wd=normalize(vec3(s,-E)), rd=inv*wd;
  vec3 id=1./(rd+vec3(equal(rd,vec3(0)))*1e-5), a0=(-vec3(1.03,1.03,.46)-ro)*id, a1=(vec3(1.03,1.03,.46)-ro)*id;
  vec3 mn=min(a0,a1), mx=max(a0,a1); float tn=max(max(mn.x,mn.y),mn.z), tf=min(min(mx.x,mx.y),mx.z);
  if(tn>=tf){ o=vec4(0); return; }
  // Walk to the seam plane first, then through it: the outline is always exact.
  float tz=clamp(-ro.z*id.z,tn,tf), best=1e3, bt=tz, hit=-1., lo=tn;
  for(int i=0;i<=26&&hit<0.;i++){
    float f=float(i)/13.; float T=f<=1.?mix(tn,tz,f):mix(tz,tf,f-1.);
    vec3 p=ro+rd*T; float F=p.z*p.z-K*shape(p.xy);
    if(F<0.) hit=T; else { if(F<best){best=F;bt=T;} lo=T; } }
  float al=1.;
  if(hit>=0.){ float h=hit; for(int i=0;i<6;i++){ float m=(lo+h)*.5; vec3 p=ro+rd*m; if(p.z*p.z-K*shape(p.xy)<0.) h=m; else lo=m; } bt=h; }
  vec3 p=ro+rd*bt; const float e=.0135;
  vec2 g=vec2(shape(p.xy+vec2(e,0))-shape(p.xy-vec2(e,0)),shape(p.xy+vec2(0,e))-shape(p.xy-vec2(0,e)))/(2.*e);
  if(hit<0.){ float D=best/max(sqrt(K*K*dot(g,g)+4.*p.z*p.z),.02); al=1.-sat(D*obj.z*dpr*.9); if(al<=0.){ o=vec4(0); return; } }
  vec3 n=normalize(vec3(-K*g,2.*p.z+1e-4)), N=turn*n; if(dot(N,wd)>0.) N=normalize(N-wd*dot(N,wd)*1.02);
  vec3 r=reflect(wd,N); float u=shape(p.xy), fres=pow(1.-sat(-dot(N,wd)),4.);
  vec3 met=studio(r,spin,hue);
  vec3 seen=behind(px+r.xy*vec2(150.,110.),4.6);
  met=mix(met,seen*1.08+met*.3,.24)+vec3(1.,.94,.84)*fres*.35;
  met*=mix(.80,1.,smoothstep(0.,.004,u));
  // Chrome takes heat where the hand is.
  met=mix(met,met*vec3(1.,.66,.36)+vec3(.12,.02,0.),heat*.55);
  vec3 c=met;
  // a sheen crosses the piece as it lands
  if(p.z>0.) c+=vec3(1.,.95,.86)*(bell(p.x*.8-p.y*.6-glint,.05)*.42+bell(p.x*.8-p.y*.6-glint+.16,.018)*.30);
  o=vec4(dither(knee(c))*al,al)*show; }`;

const image = (src) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () =>
      i.decode
        ? i.decode().then(
            () => ok(i),
            () => ok(i),
          )
        : ok(i);
    i.onerror = no;
    i.src = src;
  });

export class Stage {
  constructor(canvas, signal) {
    this.canvas = canvas;
    const gl = (this.gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    }));
    if (!gl) throw Error("WebGL2 unavailable");
    this.float = !!(
      gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")
    );
    this.tex = {};
    this.prog = {};
    this.frame = 0;
    this.dpr = 1;
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    this.vs = this.shader(
      gl.VERTEX_SHADER,
      `#version 300 es
      layout(location=0) in vec2 a; uniform vec4 quad; uniform vec2 res; out vec2 px;
      void main(){ px=quad.xy+a*quad.zw; vec2 c=px/res*2.-1.; gl_Position=vec4(c.x,-c.y,0.,1.); }`,
    );
    this.bgF = gl.createFramebuffer();
    this.bgS = gl.createFramebuffer();
    this.lost = false;
    canvas.addEventListener(
      "webglcontextlost",
      (e) => {
        e.preventDefault();
        this.lost = true;
        this.onlost?.();
      },
      { signal },
    );
  }
  dispose() {
    this.lost = true;
    const gl = this.gl;
    for (const tex of Object.values(this.tex)) gl.deleteTexture(tex);
    for (const { p } of Object.values(this.prog)) gl.deleteProgram(p);
    gl.deleteBuffer(this.buffer);
    gl.deleteShader(this.vs);
    gl.deleteVertexArray(this.vao);
    gl.deleteFramebuffer(this.bgF);
    gl.deleteFramebuffer(this.bgS);
  }
  shader(type, src) {
    const { gl } = this,
      s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  // Compile in parallel where the driver can, and wait without blocking the page.
  async programs(phone) {
    const { gl } = this,
      src = {
        field: FIELD.replace("OCT", phone ? "3" : "4"),
        paper: PAPER_SRC,
        copy: COPY,
        card: CARD,
        piece: PIECE,
      };
    const ext = gl.getExtension("KHR_parallel_shader_compile"),
      jobs = Object.entries(src).map(([name, body]) => {
        const p = gl.createProgram(),
          f = this.shader(gl.FRAGMENT_SHADER, HEAD + body);
        gl.attachShader(p, this.vs);
        gl.attachShader(p, f);
        gl.linkProgram(p);
        gl.deleteShader(f);
        this.prog[name] = { p };
        return { name, p, f };
      });
    for (const { name, p, f } of jobs) {
      while (!this.lost && ext && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))
        await new Promise((r) => setTimeout(r, 16));
      if (this.lost) return;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw Error(name + ": " + (gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p)));
      const loc = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const u = gl.getActiveUniform(p, i);
        loc[u.name.replace("[0]", "")] = { at: gl.getUniformLocation(p, u.name), type: u.type };
      }
      this.prog[name] = { p, loc };
    }
  }
  filter(target, mips) {
    const { gl } = this;
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  // The icon fields: a 3 x 2 sheet of 256px tiles, 16 bits split over red and green.
  async fields(src) {
    const { gl } = this,
      img = await image(src),
      N = 256,
      n = 6;
    if (this.lost) return;
    const cv = document.createElement("canvas"),
      cx = cv.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" });
    cv.width = img.width;
    cv.height = img.height;
    cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, cv.width, cv.height).data,
      data = new Float32Array(N * N * n);
    for (let i = 0; i < n; i++)
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const j = ((((i / 3) | 0) * N + y) * cv.width + (i % 3) * N + x) * 4;
          data[(i * N + y) * N + x] = (d[j] * 256 + d[j + 1]) / 65535 - 0.5;
        }
    this.tex.fields = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex.fields);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R16F, N, N, n, 0, gl.RED, gl.FLOAT, data);
    this.filter(gl.TEXTURE_2D_ARRAY, false);
  }
  resize(w, h, dpr) {
    const { gl } = this,
      W = Math.max(1, Math.round(w * dpr)),
      H = Math.max(1, Math.round(h * dpr));
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    if (this.canvas.width === W && this.canvas.height === H && this.tex.scene) return;
    this.canvas.width = W;
    this.canvas.height = H;
    const make = (name, fbo, fmt, w2, h2, mips) => {
      gl.deleteTexture(this.tex[name] || null);
      const tx = (this.tex[name] = gl.createTexture());
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texStorage2D(
        gl.TEXTURE_2D,
        mips ? Math.floor(Math.log2(Math.max(w2, h2))) + 1 : 1,
        fmt,
        w2,
        h2,
      );
      this.filter(gl.TEXTURE_2D, mips);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
    };
    this.fw = Math.max(2, Math.round(w / 3));
    this.fh = Math.max(2, Math.round(h / 3));
    make("field", this.bgF, this.float ? gl.RGBA16F : gl.RGBA8, this.fw, this.fh, false);
    make("scene", this.bgS, gl.RGBA8, W, H, true);
    this.frame = 0;
  }
  draw(name, quad, set) {
    const { gl } = this,
      { p, loc } = this.prog[name];
    gl.useProgram(p);
    const all = { quad, res: [this.w, this.h], t: this.t, dpr: this.dpr, ...set };
    let unit = 0;
    for (const key in loc) {
      const { at, type } = loc[key],
        v = all[key];
      if (type === gl.SAMPLER_2D || type === gl.SAMPLER_2D_ARRAY) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(
          type === gl.SAMPLER_2D ? gl.TEXTURE_2D : gl.TEXTURE_2D_ARRAY,
          this.tex[v || key],
        );
        gl.uniform1i(at, unit++);
      } else if (v === undefined) continue;
      else if (type === gl.FLOAT) gl.uniform1f(at, v);
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v);
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v);
      else if (type === gl.FLOAT_VEC4) gl.uniform4fv(at, v);
      else if (type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(at, false, v);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  render(f) {
    if (this.lost) return;
    const { gl } = this,
      full = [0, 0, this.w, this.h];
    this.t = f.t;
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    // The flow is slow: every other frame is plenty, unless the page moved under it.
    const n = this.frame++;
    if (n % 2 === 0 || f.moved) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bgF);
      gl.viewport(0, 0, this.fw, this.fh);
      this.draw("field", full, { drift: f.drift || 0, org: f.paper.sect.slice(0, 2) });
    }
    // Only the part of the canvas that is on screen is painted.
    const d = this.dpr,
      [, y, , h] = f.clip,
      top = Math.max(0, y),
      bottom = Math.min(this.h, y + h);
    if (bottom <= top) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      0,
      Math.floor((this.h - bottom) * d),
      this.canvas.width,
      Math.ceil((bottom - top) * d) + 1,
    );
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.bgS);
    this.draw("paper", full, f.paper);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex.scene);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.draw("copy", full);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const c of f.cards)
      if (c.show > 0.002) {
        const m = 72;
        this.draw(
          "card",
          [
            c.card[0] - c.card[2] - m,
            c.card[1] - c.card[3] - m,
            (c.card[2] + m) * 2,
            (c.card[3] + m) * 2,
          ],
          c,
        );
      }
    for (const c of f.pieces)
      if (c.show > 0.002) {
        const r = c.obj[2] * 1.22;
        this.draw("piece", [c.obj[0] - r, c.obj[1] - r, r * 2, r * 2], c);
      }
  }
}
