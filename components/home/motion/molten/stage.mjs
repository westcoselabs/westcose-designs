/* Molten: one WebGL2 stage that draws the hero, its glass, its metal and its buttons.
 * Text, links and focus stay in the DOM, on top of the canvas.
 *
 * The optics are ported from the downloaded files in design/:
 *   hero-liquid-field.glsl  the warped flow field. Here it only steers the sky; the
 *                           sky itself is ruled ink lines drawn at full resolution.
 *   rounded-glass.glsl      refraction by IOR, dispersion, absorption, lip and caustic
 *   chrome.glsl             studio environment: horizon, sky, ground, softbox stripes
 *   liquid-chrome.glsl      the 24-step spectral rim
 *   auro-bevel.glsl         the flowing amber surface
 */

import { HEAD, METAL } from "./glsl.mjs";

const FIELD = `
uniform float drift;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float v=0.,a=.5; mat2 m=mat2(.8,.6,-.6,.8);
  for(int i=0;i<OCT;i++){ v+=a*noise(p); p=m*p*2.02; a*=.42; } return v; }
void main(){
  vec2 p=vec2(px.x/res.y+drift,1.-px.y/res.y)*1.25; float s=t*.05;
  vec2 q=vec2(fbm(p+vec2(0.,s)),fbm(p+vec2(5.2,1.3-s*.7)));
  vec2 r=vec2(fbm(p+2.1*q+vec2(1.7,9.2)+s*.45),fbm(p+2.1*q+vec2(8.3,2.8)-s*.35));
  o=vec4(fbm(p+1.7*r),r,1.); }`;

// ---- the picture: sky, lettering, artwork and everything alive inside it
const SCENE = `
uniform sampler2D field, art, letters, fx;
uniform vec4 rect, sun, spark, haze; uniform vec2 par; uniform vec3 hazeInk, lamp;
uniform float out_, phone, textw, floorY, live, lettersOn, intro;
vec4 cubic(float v){ vec4 n=vec4(1.,2.,3.,4.)-v,s=n*n*n; float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; }
vec4 smoothField(vec2 uv){ vec2 ts=vec2(textureSize(field,0)); vec2 c=uv*ts-.5,f=fract(c); c-=f;
  vec4 a=cubic(f.x),b=cubic(f.y); vec4 k=c.xxyy+vec2(-.5,1.5).xyxy; vec4 s=vec4(a.xz+a.yw,b.xz+b.yw);
  vec4 w=k+vec4(a.yw,b.yw)/s; w/=ts.xxyy; float x=s.x/(s.x+s.y),y=s.z/(s.z+s.w);
  return mix(mix(textureLod(field,w.yw,0.),textureLod(field,w.xw,0.),x),mix(textureLod(field,w.yz,0.),textureLod(field,w.xz,0.),x),y); }
// Ruled lines. Their weight carries the light, the way an engraver would do it.
float ruled(float v,float weight){ float w=fwidth(v)*.75, l=abs(fract(v)-.5);
  return (1.-smoothstep(weight-w,weight+w,l))*smoothstep(.55,.2,w); }
vec3 sky(vec2 p,vec2 sunPx,float unit,vec4 F,float dim,float reach){
  vec2 d=(p-sunPx)/unit; float r=length(d*vec2(.66,1.05));
  vec3 c=mix(vec3(.36,.125,.035),vec3(.034,.066,.070),smoothstep(.02,.74,r+F.y*.22-.1));
  c=mix(c,INK,smoothstep(.42,1.25,r));
  float lit=exp(-r*1.9), v=F.x*8.5+(p.y/unit)*40.;
  // the pointer is a lamp held over the engraving
  vec2 ld=(p-lamp.xy)/unit; float lp=lamp.z*exp(-dot(ld,ld)*6.);
  float l=ruled(v,.030+.20*lit*(.45+1.*F.z)+.07*lp);
  // when the page opens, the lines are etched outward from the sun, each at its own pace
  float front=reach-r+(hash(vec2(floor(v),7.))-.5)*.16;
  l*=smoothstep(0.,.05,front);
  vec3 ink=mix(vec3(.11,.30,.32),vec3(.98,.42,.12),smoothstep(.02,.55,lit+F.y*.25-.1));
  ink=mix(ink,vec3(1.,.72,.40),smoothstep(.55,.95,lit));
  return c*dim+ink*l*(.11+.34*lit)*dim+(mix(TEAL,CREAM,.45)*.34*lp+vec3(1.,.5,.16)*bell(front-.035,.03)*1.4*step(reach,3.))*l*dim; }
float at(vec2 p,vec2 c,float r){ return exp(-dot(p-c,p-c)/(r*r)); }
void main(){
  vec2 uv=gl_FragCoord.xy/(res*dpr); vec4 F=smoothField(uv);
  vec3 c;
  vec2 sunPx=rect.xy+sun.xy*rect.zw; float H=rect.w;
  float side=phone>.5?1.:mix(.16,1.,smoothstep(textw*.35,textw*1.25,px.x));
  float ground=smoothstep(floorY-.16*H,floorY+.05*H,px.y);
  c=sky(px,sunPx,H*(phone>.5?1.25:1.),F,1.,max(intro-.12,0.)*1.45);
  c=mix(INK*.75,c,side*(1.-ground*.94));

  // Outlined lettering sits behind the figure, with a current running through it.
  vec2 lu=(px-rect.xy-par*-7.)/rect.zw;
  if(lettersOn>.5&&lu.y<.5&&lu.x>0.&&lu.x<1.){
    float ign=sat((intro-1.0-lu.x*.95)/.2); ign*=ign<1.?step(.38,hash(vec2(floor(intro*16.),floor(lu.x*11.)))):1.;
    float l=texture(letters,lu).r*ign, halo=textureLod(letters,lu,4.5).r*ign;
    float run=fract(t*.085)*1.9-.35, pulse=bell(lu.x-run,.085)*live;
    float base=mix(.13,.86,smoothstep(.34,.52,lu.x)); pulse*=.35+.65*smoothstep(.2,.5,lu.x);
    c=mix(c,mix(EMBER*.95,vec3(1.,.80,.50),pulse),l*sat(base+pulse*.9)*side);
    c+=vec3(1.,.36,.08)*halo*(.10*base+pulse*.85)*side; }

  vec2 au=(px-rect.xy)/rect.zw;
  if(au.x>-.02&&au.x<1.02&&au.y>-.02&&au.y<1.02){
    vec3 before=c;
    vec3 m=texture(fx,vec2(au.x,clamp(au.y,0.,1.)*.5)).rgb;
    au-=par*(m.r-.36)*vec2(17.,11.)/rect.zw;
    // smoke curls, water rolls
    float rise=sat((.43-au.y)/.4);
    au+=m.g*live*vec2(sin(au.y*46.+t*1.25+1.3*sin(au.y*19.+t*.6)),.5*cos(au.y*33.+t*1.1))*(.0007+.0034*rise)*(phone>.5?1.7:1.);
    vec3 k=texture(fx,vec2(au.x,.5+clamp(au.y,.004,1.)*.5)).rgb;
    au+=k.g*live*vec2(sin(au.y*90.-t*1.4+au.x*30.),cos(au.x*70.+t*1.1))*.0011;
    vec4 A=texture(art,au,-.35);
    vec3 a=A.rgb;
    float buzz=1.-live*.55*step(.965,hash(vec2(floor(t*11.),3.)))*step(.5,hash(vec2(floor(t*.9),7.)));
    float hum=.5+.5*sin(t*2.1);
    a*=1.+m.b*(.42*buzz-.06)*(.9+.1*hum);
    a+=a*k.b*(.55+.35*sin(t*3.1+au.x*60.)*live);
    a+=k.g*a*.35*sin(au.x*120.+t*1.6)*live;
    // a reflection crosses the sunglasses
    float sw=fract(t*.11)*2.2-.5, g=(au.x-(phone>.5?.38:.46))/(phone>.5?.37:.14)+(au.y-.3)*1.6;
    a+=k.r*A.a*vec3(1.,.93,.82)*(bell(g-sw,.055)*.55+bell(g-sw+.17,.02)*.4)*live;
    c=c*(1.-A.a)+a;
    vec2 hp=vec2(au.x*rect.z/rect.w,au.y), hs=vec2(rect.z/rect.w,1.);
    float neon=textureLod(fx,vec2(au.x,min(au.y,.98)*.5),5.).b;
    c+=vec3(1.,.36,.10)*neon*.34*buzz;
    c+=vec3(1.,.42,.12)*at(hp,spark.xy*hs,.010+.004*hum)*(.7+.3*sin(t*1.7))+vec3(1.,.3,.05)*at(hp,spark.xy*hs,.04)*.22*(.6+.4*sin(t*1.7));
    c+=vec3(1.,.62,.26)*at(hp,sun.xy*hs,sun.z*3.4)*(.15+.03*sin(t*.8));
    vec2 sp=(hp-spark.zw*hs)*38.; float tw=.55+.45*sin(t*1.9);
    c+=vec3(1.,.74,.34)*(exp(-abs(sp.x)*7.-abs(sp.y)*1.5)+exp(-abs(sp.y)*7.-abs(sp.x)*1.5))*tw*.7;
    // On arrival the picture develops: the light comes first, the shadows last.
    if(intro<2.){
      float dev=sat((intro-.4)/1.25)*1.14-.05, lum=dot(A.rgb,vec3(.3,.55,.15))/max(A.a,.03);
      float th=(1.-lum)*.86+.07*hash(floor(au*vec2(260.,150.)));
      c=mix(before,c,smoothstep(th-.06,th+.02,dev))+vec3(1.,.45,.12)*bell(dev-th,.03)*A.a*1.3; } }

  // light thrown by the open card
  vec2 hz=(px-haze.xy)/haze.z; float L=dot(c,vec3(.3,.55,.15));
  c+=hazeInk*exp(-dot(hz,hz)*2.2)*haze.w*(.10+.75*L);
  c=mix(c,INK*.75,ground*.82*(1.-smoothstep(textw*.2,textw*1.2,px.x)*.18));
  float vig=length((uv-vec2(.56,.52))*vec2(1.05,.95)); c*=1.-.42*smoothstep(.42,.95,vig);
  c=mix(c,INK*.8,out_);
  o=vec4(dither(max(c,0.)),1.); }`;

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
uniform vec3 layer, blend; const float K=1.44;
float shape(vec2 q){
  vec2 u=q*.5+.5, c=clamp(u,.004,.996); float off=length(u-c)*2.;
  float a=0.;
  if(blend.z<.999){ a=textureLod(fields,vec3(c,layer.x),0.).r; if(blend.x>.001) a=mix(a,textureLod(fields,vec3(c,layer.y),0.).r,blend.x); }
  if(blend.z>.001) a=mix(a,textureLod(fields,vec3(c,layer.z),0.).r,blend.z);
  a-=off*.3;
  if(blend.y>.001){
    float s=(.34-dot(q,q))*.21, h=sat(.5+.5*(a-s)/.05);
    a=mix(a,mix(s,a,h)+.05*h*(1.-h),blend.y)+blend.y*.010*sin(q.x*6.+t*4.)*sin(q.y*5.-t*3.2); }
  return a; }`;

const CARD =
  METAL +
  GLASSLIB +
  SHAPES +
  `
uniform vec4 card, tilt4, rip, obj; uniform mat3 turn; uniform vec2 touch; uniform vec3 hue, lamp;
uniform float on, show, eye, seed;
vec2 bend(vec2 outward,float k,float power,float ior){ float a=asin(min(k,.999)); float m=sin(a/(1.+(ior-1.)*power)); return -outward*(k-m); }
void main(){
  vec2 s=px-card.xy, b=card.zw; float R=min(30.,b.y*.36);
  // Same perspective() the browser applies to the text, so the two stay locked.
  vec3 n3=turn*vec3(0,0,1); float lam=eye*n3.z/max(eye*n3.z-dot(n3.xy,s),1.);
  vec2 p=(transpose(turn)*vec3(s*lam,eye*(1.-lam))).xy;
  float d=box(p,b,R), aa=.75/dpr;
  float shadow=.62*exp(-max(box(p-vec2(0.,16.),b-4.,R),0.)/22.)*smoothstep(-2.,6.,d);
  if(d>aa){ vec3 g=hue*exp(-d/(14.+24.*on))*on*.36*smoothstep(106.,30.,d); o=vec4(g,shadow*.8)*show; return; }
  float dist=-d; vec2 outw=boxOut(p,b,R), uv=p/b*.5+.5;
  float bw=20.+5.*on, k=1.-sat(dist/bw), z=sqrt(max(1.-k*k,.001));
  vec2 w=p/b.y*2.1+seed; float tm=t*.35;
  vec2 wav=vec2(cos(w.x*1.4+tm)*sin(w.y+tm*.7),sin(w.x*1.4+tm)*cos(w.y+tm*.7));
  vec2 rd=p-rip.xy; float rl=length(rd)+.01, fr=rl-rip.z; float ring=exp(-fr*fr/900.)*rip.w; vec2 rn=rd/rl*cos(fr*.14)*ring;
  // thick edge, clear middle
  vec2 off=bend(outw,k,5.5,1.34)*bw*1.9 - p*.045*(1.-k) + wav*2.2 + rn*15.;
  vec2 ax=turn[0].xy, ay=turn[1].xy; off=ax*off.x+ay*off.y;
  float lod=1.15+k*.5-on*.1, disp=.16+.45*k+ring*.3;
  vec3 c=vec3(behind(px+off*(1.+disp*.35),lod).r,behind(px+off,lod).g,behind(px+off*(1.-disp*.35),lod).b);
  vec3 haze=behind(px+off*.5,5.2);
  c=mix(c,haze,.26);
  float path=.35+.65*z;
  c*=exp(-(1.-vec3(.79,.91,.88))*.5*path);
  float low=smoothstep(.1,.95,uv.y);
  c=mix(c,vec3(.024,.028,.029),.26+.38*low+.18*on);
  c+=vec3(.75,.95,1.)*(.050*exp(-uv.y*3.2)+.018)*(1.-.5*on);
  // amber swell from auro-bevel, in the card's own colour, lit from underneath
  vec2 q=uv+.05*vec2(sin(uv.y*5.+t*.7+seed),sin(uv.x*5.5-t*.55));
  float pool=exp(-pow((q.x-.5-touch.x*.1)/.46,2.)-pow((q.y-1.02)/.62,2.));
  c+=hue*pool*(.085+.40*on)*(.8+.2*sin(t*.9+seed));
  // engraved rays behind the finished piece
  vec2 oc=p-obj.xy; float ol=length(oc), an=atan(oc.y,oc.x)/6.2831853;
  float rays=abs(fract(an*44.+t*.035)-.5)*2., rw=fwidth(an*44.)*1.6; rw=min(rw,.5);
  c+=hue*(1.-smoothstep(.34-rw,.34+rw,rays))*smoothstep(obj.z*.35,obj.z*.9,ol)*exp(-ol/(obj.z*1.25))*(.10+.52*on);
  c+=mix(hue,CREAM,.35)*exp(-ol*ol/(obj.z*obj.z*.9))*on*.26;
  // the piece's shadow, cast on the glass
  vec2 sq=(oc-vec2(obj.z*.07,obj.z*.15))/obj.z; float sh=smoothstep(-.13,.045,shape(sq));
  c*=1.-.62*sh;
  // embers rise off the poured piece
  if(on>.01) for(int i=0;i<7;i++){ float fi=float(i), h=hash(vec2(fi*3.7,seed*9.+3.)), life=fract(t*(.20+.14*h)+h*7.3);
    vec2 sp=obj.xy+vec2((h-.5)*obj.z*1.7+sin(t*1.3+fi*2.1)*obj.z*.10,obj.z*.55-life*obj.z*2.5);
    vec2 dd=(p-sp)*vec2(1.,.6); float sz=1.1+1.2*h;
    c+=mix(hue,CREAM,.55)*exp(-dot(dd,dd)/(sz*sz))*(1.-life)*smoothstep(0.,.12,life)*on*1.1; }
  // light follows the pointer
  vec2 tp=touch*b; float near=exp(-dot(p-tp,p-tp)/(b.y*b.y*1.1))*on;
  c+=(hue*.4+.14)*near*.45;
  // lip, caustic, fresnel
  vec2 ld=normalize(mix(vec2(-.35,-1.),tp-p+vec2(.01,0.),.55*on));
  float top=pow(max(dot(outw,ld),0.),3.), bot=pow(max(dot(outw,-ld),0.),4.);
  float lip=bell(dist-1.5,1.15), inner=bell(dist-5.,3.2);
  float ang=atan(p.y/b.y,p.x/b.x);
  vec3 rim=mix(vec3(.86,.93,.93),spectral(ang+t*.22*(.35+on)+seed),.30+.50*on);
  float edgeNear=exp(-length(p-tp)/(b.y*.75))*on;
  // at rest a light travels slowly round the rim; the pointer's lamp warms the near side
  float cp=fract(ang*.15915494+.5-t*.05+seed*.29), comet=(exp(-cp*70.)+exp(-(1.-cp)*5.)*.45)*(1.-.55*on);
  vec2 lv=lamp.xy-px; float lampN=lamp.z*exp(-length(lv)/300.)*(.35+.65*sat(dot(outw,lv/max(length(lv),1.))));
  c+=rim*lip*(.20+top*.95+bot*.55+edgeNear*1.2+comet*1.15+lampN*.9);
  c+=rim*inner*(top*.20+edgeNear*.28+comet*.22+lampN*.15);
  c+=mix(vec3(1.),hue,.6)*bell(dist-bw*.6,bw*.28)*(bot*.16+.12*on*smoothstep(.3,1.,uv.y));
  c+=pow(1.-z,3.)*.10+ring*.10*CREAM*abs(cos(fr*.14));
  float a=smoothstep(aa,-aa,d);
  o=vec4(dither(knee(c))*a,a+(1.-a)*shadow*.8)*show; }`;

const PIECE =
  METAL +
  GLASSLIB +
  SHAPES +
  `
uniform sampler2DArray works;
uniform vec4 obj; uniform mat3 turn; uniform vec3 hue; uniform float fin, show, spin, art, glint;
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
  met=mix(met,seen*1.7+met*.35,.22)+vec3(1.,.94,.84)*fres*.35;
  met*=mix(.80,1.,smoothstep(0.,.004,u));
  vec3 c=met;
  if(fin>.001&&p.z>0.){
    vec2 tu=p.xy*.5+.5; vec4 W=texture(works,vec3(tu,art),-.5); vec3 alb=W.rgb/max(W.a,.02);
    float nz=.5+.5*sin(p.x*5.+sin(p.y*4.+2.))*sin(p.y*6.-1.);
    float wipe=smoothstep(0.,.14,fin*1.5-.2-(p.y*-.5+.5)*.8-nz*.3);
    float face=smoothstep(.55,.9,W.a)*wipe;
    vec3 l=normalize(vec3(-.4,-.7,.9)); float dif=sat(dot(N,l));
    vec3 lit=alb*(.66+.46*dif)+studio(r,spin,hue)*(.045+.5*fres)*mix(.55,1.,hue.b);
    lit+=hue*pow(1.-sat(N.z),2.)*.35;
    float front=bell(fin*1.5-.2-(p.y*-.5+.5)*.8-nz*.3,.09)*(1.-fin);
    c=mix(met,lit,face)+CREAM*front*.9; }
  // a sheen crosses the piece as it lands
  if(p.z>0.) c+=vec3(1.,.95,.86)*(bell(p.x*.8-p.y*.6-glint,.05)*.42+bell(p.x*.8-p.y*.6-glint+.16,.018)*.30);
  o=vec4(dither(knee(c))*al,al)*show; }`;

// Ember uses the same chrome lighting as the cast icons.
// 0 ember  1 glass  2 chrome  3 neon  4 ink  5 holo foil  6 patch  7 sticker
const BUTTON =
  METAL +
  GLASSLIB +
  `
uniform vec4 card; uniform vec3 state, tint; uniform vec2 touch; uniform float show, seed, light, beadOn;
// beadOn 0: the button has no dot (the menu's button); the pour still starts from where it would sit
// state: flood 0-1, hover 0-1, press 0-1
vec3 metal(vec2 p,vec2 b,float dist,vec2 outw,float bev){
  float k=1.-sat(dist/bev), z=sqrt(max(1.-k*k,.0008)); vec2 q=p/b.y;
  vec2 liq=.10*vec2(sin(q.x*1.3+t*.8+seed)+.5*sin(q.y*2.3-t),sin(q.x*1.9-t*.7)+.4*cos(q.x*3.1+t*.5));
  vec2 tv=q-touch*b/b.y; liq+=-tv*exp(-dot(tv,tv)*1.6)*.30*state.y;
  vec3 n=normalize(vec3(outw*k*1.15+liq*(1.-k*.5),z+.12));
  vec3 r=reflect(vec3(0,0,-1),n);
  float e=-r.y; vec3 c=mix(vec3(.80,.79,.77),vec3(1.,.985,.95),smoothstep(-.35,.15,e));
  c=mix(c,vec3(.70,.74,.76),smoothstep(.2,.62,e)); c=mix(c,vec3(.14,.14,.15),smoothstep(.66,.86,e)*.85); c=mix(c,vec3(1.),smoothstep(.9,.98,e)*.8);
  c=mix(c,vec3(.95,.60,.32),smoothstep(-.42,-.62,e)*.75); c=mix(c,vec3(.10,.075,.07),smoothstep(-.64,-.88,e)*.9); c=mix(c,vec3(.8,.5,.3),smoothstep(-.93,-1.,e)*.6);
  float st=stripe(atan(r.x,r.z)*.32+t*.06+.2,.10,.06); c+=st*.28*(1.-k);
  return c; }
void main(){
  vec2 p=px-card.xy, b=card.zw*(1.-.022*state.z); float R=b.y, d=box(p,b,R), aa=.75/dpr;
  float sh=.50*exp(-max(box(p-vec2(0.,9.),b-3.,R),0.)/12.)*mix(1.,.34,light);
  float fl=state.x, ease=fl*fl*(3.-2.*fl);
  if(d>aa){
    vec3 hot=vec3(0); float gl=0.;
    hot=vec3(1.,.36,.07); gl=.30+.30*state.y;
    gl*=exp(-d/(9.+11.*state.y))*smoothstep(50.,16.,d)*(1.-light*.75);
    vec3 g=hot*gl;
    o=vec4(g,max(sh*smoothstep(50.,20.,d),gl*.2)*smoothstep(-1.,4.,d))*show; return; }
  float dist=-d, A=smoothstep(aa,-aa,d); vec2 outw=boxOut(p,b,R), uv=p/b*.5+.5, tu=touch*.5+.5, tp=touch*b;
  // The bead, and the flood it becomes.
  vec2 bc=vec2(-b.x+b.y*.96,0.); float br=b.y*.25;
  vec2 q=p-bc; float an=atan(q.y,q.x);
  float idle=1.+.10*sin(an*2.+t*2.3+seed)+.06*sin(an*3.-t*1.7);
  vec3 c;
  float reach=mix(br*beadOn,2.*b.x+b.y,ease);
  float front=sin(q.y*.11+t*4.)*3.4+sin(q.y*.19-t*3.)*1.6;
  float bead=length(q*vec2(1.,mix(1.,.72,fl)))-reach*mix(idle,1.,fl)-front*sin(fl*3.14159);
  vec3 base, pour;
  base=ember(uv,dist,-outw,b.y*.62,t*.75+seed,0.,tu,state.y*.6); pour=metal(p,b,dist,outw,b.y*.82);
  c=base;
  if(fl>.001){
    float m=smoothstep(aa,-aa,bead), bd=-bead;
    c*=1.-.4*exp(-max(bead,0.)/5.)*(1.-m)*(1.-light*.5);
    c=mix(c,pour+vec3(1.,.95,.86)*bell(bd-2.,1.5)*.45*sin(fl*3.14159),m); }
  float swap=smoothstep(.62,1.,fl), grow=max(1.-smoothstep(0.,.12,fl),swap)*beadOn;
  // At rest the bead holds the hover finish; once it has poured, the two have traded places.
  if(grow>.01){
    float rr=br*grow, rd=length(q)-rr*idle, m=smoothstep(aa,-aa,rd);
    vec3 nn=vec3(q/max(rr*idle,1.),0.); nn.z=sqrt(max(1.-dot(nn.xy,nn.xy),.02)); nn=normalize(nn);
    bool hotBead=swap>.5;
    float hi=pow(sat(dot(nn,normalize(vec3(-.45,-.65,.75)))),16.); vec3 dd;
    if(hotBead) dd=mix(vec3(1.,.62,.20),vec3(.84,.18,.015),sat(nn.y*.9+.35))+vec3(1.,.95,.8)*hi*.9+vec3(1.,.55,.15)*smoothstep(.75,1.,nn.y)*.35;
    else { dd=mix(vec3(1.),vec3(.15,.12,.12),smoothstep(-.35,.75,nn.y)); dd=mix(dd,vec3(1.,.62,.34),smoothstep(.55,.95,nn.y)*.8); dd=mix(dd,vec3(.45,.48,.50),smoothstep(-.6,-.95,nn.y)*.7)+hi*.8; }
    c*=1.-.42*exp(-max(rd,0.)/4.)*(1.-m)*grow; c=mix(c,dd,m); }

  c*=1.-.10*state.z;
  o=vec4(dither(knee(c))*A,A+(1.-A)*sh)*show; }`;

// The molten headline: a signed-distance field of the word, drawn exactly where the DOM text sits.
const TYPE =
  METAL +
  `
uniform sampler2D glyphs; uniform vec4 box; uniform vec3 lamp; uniform vec2 cap; uniform float heat, show, size;
float sd(vec2 u){ return textureLod(glyphs,u,0.).r; }
void main(){
  vec2 u=(px-box.xy)/box.zw; float s=sd(u), aa=.7/dpr, a=smoothstep(-aa,aa,s);
  float glow=exp(-max(-s,0.)/(size*.10))*(1.-a);
  if(a<=0.&&glow<.004){ o=vec4(0); return; }
  vec2 e=vec2(1.2/box.z,0.), f=vec2(0.,1.2/box.w);
  vec2 g=vec2(sd(u+e)-sd(u-e),sd(u+f)-sd(u-f)), inward=g/max(length(g),1e-5);
  float bev=size*.075, H=heat*1.6-u.x*.55, on=smoothstep(0.,.3,H);
  vec2 wu=vec2(u.x,(u.y-cap.x)/(cap.y-cap.x)), lu=(lamp.xy-box.xy)/box.zw; lu.y=(lu.y-cap.x)/(cap.y-cap.x);
  vec3 m=ember(wu,max(s,0.),inward,bev,t*.55,0.,lu,lamp.z*.85);
  m=mix(m,m*vec3(1.,.80,.60),.45*smoothstep(.15,.7,wu.y));   // keep it the brand's orange, deepest at the foot
  // a slow glint crosses the letters, and the ignition runs ahead of the heat
  float gx=fract(t*.085+.3)*2.8-.9;
  m+=vec3(1.,.93,.8)*bell(u.x-gx+(wu.y-.5)*.06,.022)*.6*(1.-.5*sat(s/bev));
  m+=vec3(1.,.86,.62)*bell(H-.15,.06)*(1.-heat)*1.3;
  vec3 c=mix(vec3(.957,.380,.114),m,on);
  o=vec4((dither(knee(c))*a+vec3(1.,.34,.07)*glow*.22*on)*show,a*show); }`;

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
  constructor(canvas) {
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
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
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
        scene: SCENE,
        copy: COPY,
        card: CARD,
        piece: PIECE,
        type: TYPE,
        button: BUTTON,
      };
    const ext = gl.getExtension("KHR_parallel_shader_compile"),
      jobs = Object.keys(src).map((name) => {
        const p = gl.createProgram(),
          f = this.shader(gl.FRAGMENT_SHADER, HEAD + src[name]);
        gl.attachShader(p, this.vs);
        gl.attachShader(p, f);
        gl.linkProgram(p);
        gl.deleteShader(f);
        return { name, p, f };
      });
    for (const { name, p, f } of jobs) {
      while (
        ext &&
        !this.lost &&
        !gl.isContextLost() &&
        !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)
      )
        await new Promise((r) => setTimeout(r, 16));
      if (this.lost || gl.isContextLost()) {
        gl.deleteProgram(p);
        continue;
      }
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
  async texture(name, src, mips = true) {
    const { gl } = this,
      img = typeof src === "string" ? await image(src) : src;
    if (this.lost) return;
    gl.deleteTexture(this.tex[name] || null);
    const tex = (this.tex[name] = gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    this.filter(gl.TEXTURE_2D, mips);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso && mips) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  // A field of floats, such as the headline's signed distances. Not premultiplied.
  glyphs(name, data, w, h) {
    const { gl } = this;
    gl.deleteTexture(this.tex[name] || null);
    const tex = (this.tex[name] = gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, data);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    this.filter(gl.TEXTURE_2D, false);
  }
  filter(target, mips) {
    const { gl } = this;
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  async metal(fieldSrc, worksSrc) {
    const { gl } = this,
      [fi, wi] = await Promise.all([image(fieldSrc), image(worksSrc)]);
    if (this.lost) return;
    const cv = document.createElement("canvas"),
      cx = cv.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" });
    cv.width = fi.width;
    cv.height = fi.height;
    cx.drawImage(fi, 0, 0);
    const d = cx.getImageData(0, 0, cv.width, cv.height).data,
      N = 256,
      data = new Float32Array(N * N * 12);
    for (let i = 0; i < 12; i++)
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const j = ((((i / 4) | 0) * N + y) * cv.width + (i % 4) * N + x) * 4;
          data[(i * N + y) * N + x] = (d[j] * 256 + d[j + 1]) / 65535 - 0.5;
        }
    this.tex.fields = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex.fields);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R16F, N, N, 12, 0, gl.RED, gl.FLOAT, data);
    this.filter(gl.TEXTURE_2D_ARRAY, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const S = 640;
    cv.width = cv.height = S;
    this.tex.works = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex.works);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, S, S, 4);
    for (let i = 0; i < 4; i++) {
      cx.clearRect(0, 0, S, S);
      cx.drawImage(wi, (i % 2) * S, (i >> 1) * S, S, S, 0, 0, S, S);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    this.filter(gl.TEXTURE_2D_ARRAY, true);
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
        mips ? Math.min(8, Math.floor(Math.log2(Math.max(w2, h2))) + 1) : 1,
        fmt,
        w2,
        h2,
      );
      this.filter(gl.TEXTURE_2D, mips);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error("Incomplete Molten framebuffer");
    };
    // Only the low frequency warp runs on a coarse grid. Ink lines, refraction,
    // highlights, textures and type are all shaded at the canvas pixel density.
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
      else if (type === gl.FLOAT) {
        if (Array.isArray(v)) gl.uniform1fv(at, v);
        else gl.uniform1f(at, v);
      } else if (type === gl.INT) gl.uniform1i(at, v);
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
    // The flow is slow; every other frame is plenty. It is sampled bicubically.
    const n = this.frame++;
    const paint = !n || f.force || f.t - this.lastPaint >= (f.interval || 0);
    if (paint && (n === 0 || f.t - this.lastField >= 0.032 || f.force)) {
      this.lastField = f.t;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bgF);
      gl.viewport(0, 0, this.fw, this.fh);
      this.draw("field", full, { drift: f.drift || 0 });
    }
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (paint) {
      this.lastPaint = f.t;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bgS);
      this.draw("scene", full, f.scene);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.scene);
      if (f.cards.length) gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.draw("copy", full);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const y of f.type || [])
      if (y.show > 0.002 && this.prog.type && this.tex.glyphs) this.draw("type", y.box, y);
    for (const c of f.cards || [])
      if (c.show > 0.002) {
        const m = 68;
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
    for (const c of f.pieces || [])
      if (c.show > 0.002) {
        const r = c.obj[2] * 1.22;
        this.draw("piece", [c.obj[0] - r, c.obj[1] - r, r * 2, r * 2], c);
      }
    for (const b of f.buttons || [])
      if (b.show > 0.002 && this.prog.button) {
        const m = 52;
        this.draw(
          "button",
          [
            b.card[0] - b.card[2] - m,
            b.card[1] - b.card[3] - m,
            (b.card[2] + m) * 2,
            (b.card[3] + m) * 2,
          ],
          b,
        );
      }
  }
}
