/* Version C: a living screen print, drawn in one pass under the header.
 * Far to near: the sky in rings of ink around the sun, two palms, open water, the surf, and the sand.
 * The water's surface is simulated in menu.js and handed over as heights, so words ride it and a thumb moves it.
 * The words are painted into a texture; the links stay in the page. */
(() => {
"use strict";
const { HEAD, art: ART, size: SIZE } = window.MENU_PACK;
const VERT = `#version 300 es
layout(location=0) in vec2 a; uniform vec2 res; out vec2 px;
void main(){ px=vec2(a.x,1.-a.y)*res; gl_Position=vec4(a*2.-1.,0.,1.); }`;

const FRAG = HEAD + `
vec3 sea[3], sunInk, light, night;
uniform sampler2D surf, words, flora, noise; uniform sampler2DArray arts;
uniform vec4 base, lift, shown;      // for the four layers: where the crest rests, how much it is chosen, how far its words have surfaced
uniform highp sampler2D inks;        // this sunset's inks: the sun, its light, seven for the sky, three for the sea
uniform vec4 sun, home, face;        // sun: centre, radius, how far up. home: the rings' centre, first ring, ring width. face: centre, radius, art
uniform vec3 art;                    // which piece, its tilt, how much the sun is chosen
uniform vec4 spot; uniform vec3 spotK;   // the word under your thumb: centre, half size; strength, corner, layer
uniform vec4 glow; uniform float glowK;  // the service this sun belongs to
uniform vec2 wordsAt, floraAt, touch; uniform float tide, still, poke;
uniform vec4 wash; uniform vec3 iris;    // choosing: the wave that carries the next page in (top, bottom, on, layer), or the sun opening

// Noise comes from a small tile, so the program stays short and a phone can prepare it quickly.
float vn(vec2 p){ vec2 i=floor(p),f=p-i; return textureLod(noise,(i+f*f*(3.-2.*f)+.5)/128.,0.).r; }
float fbm(vec2 p){ return vn(p)*.62+vn(p*2.1+7.3)*.38; }
// Printed tone: dots of ink that swell until they join. v 0..1 is how much of the paper they cover.
float dots(vec2 p,float cell,float v){ vec2 q=rot(.46)*p/cell; float d=length(fract(q)-.5), a=.8/(cell*dpr); return smoothstep(a,-a,d-.74*sqrt(sat(v))+.02); }
float line(float x,float w,float a){ return 1.-smoothstep(w-a,w+a,abs(x)); }
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }

vec3 sky(int i){ return texelFetch(inks,ivec2(2+i,0),0).rgb; }
vec3 skyAt(vec2 p){
  vec2 v=p-home.xy; float r=length(v*vec2(1.,1.04)), a=atan(v.y,v.x);
  float q=max((r-home.z)/home.w,-.25)+(vn(vec2(a*2.2+9.,t*.05))-.5)*.34+(vn(vec2(a*7.,3.+t*.03))-.5)*.10+.06*sin(t*.5)+(1.-sun.w)*1.55;
  q=clamp(q,0.,5.999); int i=int(floor(q)); float f=fract(q);
  vec3 c=mix(sky(i),sky(i+1),dots(p,3.6,smoothstep(.30,1.02,f)));
  c+=light*exp(-max(q,0.)*1.5)*.10*sun.w;
  return c*mix(.88,1.,sun.w); }

// A bank of cloud: flat below, billowed above.
float cloud(vec2 p,vec2 c,vec2 s){ vec2 q=(p-c)/s; float top=.42+.58*pow(fbm(vec2(p.x*.045+c.y,c.x*.01)),1.2); top*=sqrt(max(1.-q.x*q.x,0.)); float y=-q.y; return smoothstep(0.,1.2/s.y,top-y)*smoothstep(0.,1.2/s.y,y+.10*sqrt(max(1.-q.x*q.x,0.)))*step(abs(q.x),1.); }
float gull(vec2 p,vec2 c,float s,float ph){ vec2 q=(p-c)/s; float x=abs(q.x); if(x>1.||abs(q.y)>1.) return 0.; float fl=sin(t*3.2+ph)*.5+.35, y=-fl*sin(x*2.3)*.62+x*x*.25; return smoothstep(1.4/s,0.,abs(q.y-y)-.10*(1.-x)); }

vec3 sunAt(vec2 p,vec3 c){
  float R=sun.z; vec2 u=(p-sun.xy)/R; u.x+=sin(p.y*.55+t*3.1)*.010*smoothstep(.45,1.,u.y)*(1.-still);
  float r=length(u), aa=.8/(R*dpr); if(r>1.6) return c;
  c+=light*exp(-max(r-1.,0.)*5.5)*(.16+.14*art.z)*sun.w*step(1.,r);
  if(r>1.+aa) return c;
  vec3 g=mix(sunInk*1.05,sunInk*.93,smoothstep(-1.,1.,u.y));
  vec2 w=rot(art.y)*u*.5*.985+.5; vec4 A=textureLod(arts,vec3(w,art.x),log2(max(${SIZE}./(R*2.*dpr),1.))*.6); g=g*(1.-A.a)+A.rgb;
  g*=1.-.16*smoothstep(.86,1.,r); g=mix(g,mix(sunInk,vec3(1.),.45),line((r-.985)*R,.8,.7/dpr)*.85);
  return mix(c,g,smoothstep(aa,-aa,r-1.)); }

// One sheet of water. d: how far under the crest. k: which sheet. Cut strokes follow the crest like a woodblock print.
vec3 water(vec2 p,float d,float slope,int k,vec3 top,vec3 deep,float up){
  float fk=float(k), dir=k==1?-1.:1., near=exp(-abs(p.x-sun.x)/(sun.z*1.5)), tm=t*dir*(.10+.05*fk);
  vec3 c=mix(top,deep,dots(p,3.2,smoothstep(-2.,58.+fk*8.,d+(fbm(vec2(p.x*.016+tm,d*.02+fk*5.))-.5)*44.)));
  c+=light*exp(-max(d,0.)/11.)*(.10+.22*near*(k==0?1.:.55))*sun.w+top*up*(k==2?.10:.38);
  // strokes
  float warp=(fbm(vec2(p.x*.017-tm*1.4,d*.028+fk*7.))-.5)*26., n=(d+warp)/(8.6+d*.055), id=floor(n+.5), l=n-id;
  float brk=vn(vec2(p.x*.030-tm*2.4+id*5.1,id*3.7+fk*11.)), th=.17*smoothstep(.46,.86,brk)*exp(-d/62.)*step(.5,id), aw=1.5/((8.6+d*.055)*dpr);
  vec3 ink=mix(top*1.5+.05,light,.30*near*sun.w+.10);
  c=mix(c,ink,(1.-smoothstep(th-aw*.5,th+aw*.5,abs(l)))*step(.004,th)*(k==0?.62:.42));
  // foam: thick where the crest leans, thinning to a thread
  float cap=1.7+7.5*pow(vn(vec2(p.x*.040+tm*2.,fk*9.+t*.06)),2.6)+5.*sat(slope*dir*1.6)+2.*up;
  cap+=1.6*sin(p.x*.55+vn(vec2(p.x*.09,fk))*9.)*smoothstep(3.,8.,cap);
  float a=.8/dpr, foam=1.-smoothstep(cap-a,cap+a,d);
  float thread=line(d-cap-4.6-3.*vn(vec2(p.x*.05+tm,fk+3.)),.55+.5*up,a)*smoothstep(.40,.62,vn(vec2(p.x*.028+tm*2.6,fk+20.)));
  vec3 cream=mix(vec3(1.,.955,.86),light,.10+.22*near*sun.w);
  return mix(c,cream,max(foam,thread*.75)); }

// Lace: what a wave leaves on the sand.
float lace(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o2=vec2(hash(i+g),hash(i+g+19.7)); o2=.5+.42*sin(t*.35+6.283*o2); float d=length(g+o2-f); if(d<a){ b=a; a=d; } else if(d<b) b=d; }
  return b-a; }
vec3 sandAt(vec2 p,float d,float up){
  vec3 dry=vec3(.955,.865,.705), wet=vec3(.765,.580,.420);
  float grain=hash(floor(p*2.)+3.), rip=sin((p.y+fbm(p*vec2(.018,.05))*34.)*.42);
  vec3 c=dry*(1.-.035*rip*smoothstep(20.,70.,d))-(grain-.5)*.050;
  c=mix(c,wet,dots(p,3.0,1.05-smoothstep(2.,24.+9.*fbm(vec2(p.x*.02,2.)),d)));       // still wet from the last wave
  c=mix(c,c*mix(vec3(1.),light,.35),.30);
  c+=vec3(.10,.05,0.)*up;
  return c*(1.-.30*exp(-max(d,0.)/3.)); }

vec4 type(vec2 p,vec4 H,vec4 D){
  int k=D.w>0.?3:D.z>0.?2:D.y>0.?1:0; float s=shown[k], y=p.y+(k==3?0.:H[k]*.55)-lift[k]*2.; if(s<=0.||D.x<-14.) return vec4(0.);
  float a=sat(s*1.8-(p.x/res.x)*.8); a=a*a*(3.-2.*a); float w=1.-a;
  vec2 q=vec2(p.x+sin(p.y*.32+t*7.)*5.*w,y-w*15.); vec4 T=textureLod(words,vec2(q.x/res.x,(q.y+wordsAt.y)/wordsAt.x),0.)*a;
  vec3 gold=vec3(1.,.80,.36);
  if(k==0) T.rgb*=mix(vec3(1.),mix(vec3(1.),light*1.12,.55),smoothstep(base.x+30.,base.y-2.,p.y));
  if(k<3){ T.rgb=mix(T.rgb,gold*T.a,lift[k]*.80); T.rgb=mix(T.rgb,gold*T.a,glowK*smoothstep(4.,-4.,box(q-glow.xy,glow.zw,8.))); }
  if(spotK.x>.01&&int(spotK.z)==k){ float in_=smoothstep(3.,-3.,box(q-spot.xy,spot.zw,spotK.y)); T.rgb=mix(T.rgb,(k==3?vec3(.10,.05,.03):gold)*T.a,in_*spotK.x); }
  return T; }

void main(){
  vec2 p=px; float aa=.8/dpr; vec3 c=vec3(0.); float alpha=1.;
  sunInk=texelFetch(inks,ivec2(0,0),0).rgb; light=texelFetch(inks,ivec2(1,0),0).rgb; night=sky(6); sea[0]=texelFetch(inks,ivec2(9,0),0).rgb; sea[1]=texelFetch(inks,ivec2(10,0),0).rgb; sea[2]=texelFetch(inks,ivec2(11,0),0).rgb;
  vec4 H=textureLod(surf,vec2(p.x/res.x,.5),0.), S=(textureLod(surf,vec2((p.x+3.)/res.x,.5),0.)-H)/3.;
  vec4 crest=base-H-lift*vec4(0.,5.,5.,4.), D=p.y-crest; float fx=0.;

  // ---- the sky, and the sun with the work printed on it
  if(D.x<1.5){
    c=skyAt(p); float R=home.z;
    float cl=cloud(p,vec2(mod(home.x-R*1.75+t*2.2+260.,res.x+260.)-130.,home.y+R*.10),vec2(R*.95,R*.20)); c=mix(c,mix(sky(1),vec3(1.,.95,.86),.30)*mix(.6,1.,sun.w),cl*.85);
    c=sunAt(p,c);
    cl=cloud(p,vec2(mod(home.x+R*1.25-t*3.+300.,res.x+300.)-150.,home.y+R*.66),vec2(R*1.05,R*.17)); c=mix(c,mix(sky(0),vec3(1.,.95,.86),.45)*mix(.6,1.,sun.w),cl*.92);
    float g=0.; g+=gull(p,vec2(res.x*.800+sin(t*.13)*8.,home.y-R*.74+cos(t*.21)*4.),9.5,0.); g+=gull(p,vec2(res.x*.865+sin(t*.11+1.)*9.,home.y-R*.58+cos(t*.17)*4.),6.5,2.); g+=gull(p,vec2(res.x*.325+sin(t*.09+4.)*5.,home.y-R*.93+cos(t*.19)*3.),6.,4.);
    c=mix(c,night*.55,sat(g));
    // palms and headland, cut from the darkest ink
    float hgt=sat((base.x-p.y)/max(floraAt.y,1.)); vec2 fp=p+vec2(sin(t*.8+p.x*.004)*7.*hgt*hgt+sin(t*2.1+p.y*.09)*.7*hgt,sin(t*1.7+p.x*.08)*.6*hgt)*(1.-still);
    vec2 fuv=vec2(fp.x/res.x,(fp.y-floraAt.x)/floraAt.y); vec4 F=fuv.y>0.&&fuv.y<1.?textureLod(flora,fuv,0.):vec4(0.);
    c=mix(c,mix(sky(4),sky(5),.35)+light*.10*sun.w,F.g); c=mix(c,night*.62+light*.03,F.r);
    c*=1.-.30*exp(min(D.x,0.)/5.); }

  // ---- the sea: each pixel belongs to one sheet, and every sheet starts in foam, so one drawing of water serves them all
  float roll=wash.z>0.?p.y-wash.x-sin(p.x*.019+t*2.4)*10.-(fbm(vec2(p.x*.028,t))-.5)*30.:-1e3, back=wash.z>0.?p.y-wash.y-sin(p.x*.023-t*2.)*9.-(fbm(vec2(p.x*.031,t+9.))-.5)*34.:-1e3;
  float edge=1e3; if(tide<1.) edge=p.y-mix(res.y+50.,-120.,tide)-sin(p.x*.021+t*2.1)*9.-sin(p.x*.047-t*2.9)*5.-(fbm(vec2(p.x*.03,t*.9))-.5)*26.;
  bool rolling=roll>0.; int k=D.z>0.?2:D.y>0.?1:0; float dk=k==2?D.z:k==1?D.y:D.x, nx=k==2?D.w:k==1?D.z:D.y; vec3 foam=mix(vec3(1.,.955,.86),light,.12);
  // lace, drawn once for whichever edge is here
  float lc=1.; { vec2 lu=vec2(0.); bool on=false; if(edge<74.&&edge>-1.){ lu=vec2(p.x*.050,edge*.060); on=true; } else if(back>-80.&&back<1.){ lu=vec2(p.x*.050,back*.055); on=true; } else if(k==2&&D.w>-16.&&D.w<1.){ lu=vec2(p.x*.070,D.w*.125)+vec2(t*.05,0.); on=true; } if(on) lc=lace(lu); }
  vec3 w=vec3(0.);
  if(rolling||(D.x>-1.5&&D.w<1.5)){
    vec3 a=k==0?mix(sea[0],light,.10):k==1?mix(sea[1],sea[0],.55):mix(sea[2]*.93,vec3(.45,.82,.74),.05), b=k==0?sea[0]*.62:k==1?sea[1]*.74:sea[2]*.76; float d=dk, after=0., up=k==0?lift.x:k==1?lift.y:lift.z, sl=k==0?S.x:k==1?S.y:S.z; int kk=k;
    if(rolling){ vec3 m=wash.w<.5?sea[0]:wash.w<1.5?mix(sea[1],sea[0],.45):sea[2]; // a set of rollers, each with its own shape
      #define CREST(n) ((n)<.5?0.:(n)*112.+15.*sin(p.x*.0165+(n)*2.4)+9.*sin(p.x*.041-(n)*1.7+t*1.4))
      float set=floor(roll/112.); if(roll>=CREST(set+1.)) set+=1.; else if(set>.5&&roll<CREST(set)) set-=1.; d=roll-CREST(set); after=CREST(set+1.)-roll; m*=1.-.10*min(set,3.); a=m*1.16; b=m*.74; up=sl=0.; kk=1+int(mod(set,3.)); }
    w=water(p,d,sl,kk,a,b,up); if(rolling) w*=1.-.42*exp(-max(after,0.)/10.); }
  if(D.x>-1.5&&D.w<1.5){
    vec3 v=w; if(k==0){ // the sun's path on the water
      float path=exp(-pow((p.x-sun.x)/(sun.z*(.30+max(D.x,0.)*.010)),2.)), row=floor(D.x/4.2), gl=vn(vec2(p.x*.085+row*17.3,row*2.7-t*1.3));
      v=mix(v,mix(light,sunInk,.6),line(fract(D.x/4.2)-.5,.24*smoothstep(.52,.80,gl)*path,.12)*step(.02,path)*smoothstep(4.,12.,D.x)*.80*sun.w); }
    else c=k==1?sea[0]*.36:sea[1]*.43;
    if(k==2){ float shoal=smoothstep(-19.,-1.,D.w); v=mix(v,mix(sea[2]*1.35,vec3(.62,.80,.66),.45),dots(p,3.2,shoal*.92));
      v=mix(v,vec3(1.,.97,.90),smoothstep(.085+.10*shoal,.03,lc)*smoothstep(-15.,-5.,D.w)*.92); float lip=3.4+3.6*vn(vec2(p.x*.06,t*.25)); v=mix(v,vec3(1.,.98,.93),smoothstep(-lip-aa,-lip+aa,D.w)); }
    else { v*=1.-.42*exp(min(nx,0.)/9.); }
    // Brandon, afloat in a life ring: the next wave hides its foot
    vec2 q=p-face.xy; float r=length(q), R=face.z; if(k<2&&R>1.&&r<R*1.5){
      vec2 u=rot(-atan(textureLod(surf,vec2((face.x+R)/res.x,.5),0.).z-textureLod(surf,vec2((face.x-R)/res.x,.5),0.).z,2.*R)*.9+sin(t*.9)*.05*(1.-still))*q; float ang=atan(u.y,u.x), in_=R*.74, m=(r-in_)/(R-in_);
      v*=1.-.40*exp(-max(length(q-vec2(0.,4.))-R,0.)/6.)*smoothstep(-2.,2.,r-R);
      vec3 rg=mix(vec3(.99,.95,.87),vec3(.93,.33,.10),smoothstep(-.04,.04,sin(ang*4.+.78))); rg*=.80+.28*sqrt(max(1.-pow(m*2.-1.,2.),0.))-.10*(u.y/R);
      vec3 ph=textureLod(arts,vec3(u/in_*.5+.5,face.w),log2(max(${SIZE}./(in_*2.*dpr),1.))*.6).rgb*(1.-.35*smoothstep(in_-7.,in_,r));
      v=mix(v,mix(ph,rg,smoothstep(-aa,aa,r-in_)),smoothstep(aa,-aa,r-R)*(1.-.30*exp(min(nx,0.)/6.))); }
    c=mix(c,v,smoothstep(-aa,aa,dk)); if(k<2) c=mix(c,foam,smoothstep(-aa,aa,nx)); }
  if(D.w>-1.5) c=mix(c,sandAt(p,D.w,lift.w),smoothstep(-aa,aa,D.w));

  // ---- the word under your thumb: a ring spreading on the water, a warm print on the sand
  if(spotK.x>.01){ vec2 q=p-spot.xy; int k=int(spotK.z); q.y+=k==3?0.:H[k]*.55; float d=box(q,spot.zw,spotK.y)+(fbm(p*.06+t*.35)-.5)*3.4;
    if(k==3) c=mix(c,vec3(1.,.655,.27),smoothstep(aa,-aa,d)*spotK.x);
    else { c=mix(c,c*.60,smoothstep(1.,-3.,d)*spotK.x*.75); c=mix(c,vec3(1.,.96,.87),line(d,1.1,aa)*spotK.x); c=mix(c,vec3(1.,.96,.87),line(d-5.5-1.5*sin(t*2.),.55,aa)*.55*smoothstep(.35,.6,vn(vec2(atan(q.y,q.x)*2.4,t*.4)))*spotK.x); } }
  if(glowK>.01){ vec2 q=(p-glow.xy)/(glow.zw*vec2(1.1,1.2)); c+=light*exp(-dot(q,q)*1.1)*.16*glowK*step(0.,D.y); }
  vec4 T=type(p,H,D); c=c*(1.-T.a)+T.rgb;

  // ---- paper: a little tooth, and specks the ink missed
  float sp=hash(floor(p*1.6)+41.); c+=(hash(gl_FragCoord.xy)-.5)*.022; c=mix(c,c+.10,step(.9965,sp));

  // ---- the tide. Above its edge is the page; its first yards are all foam
  if(edge<120.){
    float d=edge, body=1.-smoothstep(26.,96.,d); vec3 v=mix(mix(sea[2]*1.25,vec3(.62,.84,.74),.35),sea[1],smoothstep(0.,90.,d));
    v=mix(v,vec3(1.,.97,.90),smoothstep(.17-.0018*d,.05-.0006*d,lc)*step(d,74.)); v=mix(v,vec3(1.,.98,.93),smoothstep(9.,6.,d));
    c=mix(c,v,body); alpha=smoothstep(-aa,aa,d); c*=alpha; alpha+=.42*exp(min(d,0.)/14.)*(1.-alpha); }
  // ---- choosing: the wave you touched rolls up the screen and the next page is behind it
  if(wash.z>0.){
    w=mix(w,vec3(1.,.97,.90),smoothstep(.20,.05,lc)*smoothstep(-78.,-8.,back)*step(-80.,back)); w=mix(w,vec3(1.,.98,.93),smoothstep(-9.,-6.,back));
    c*=1.-.40*exp(min(roll,0.)/12.); if(rolling) c=mix(c,w,smoothstep(-aa,aa,roll)); float out_=smoothstep(-aa,aa,back); alpha=mix(alpha,.40*exp(-max(back,0.)/16.)*out_,out_); c*=1.-out_; }
  if(iris.z>0.){ float d=length(p-iris.xy)-iris.z, in_=smoothstep(aa,-aa,d); c+=light*exp(-max(d,0.)/26.)*.55; c=mix(c,mix(sunInk,vec3(1.),.25),smoothstep(7.,5.,abs(d))); float cut=smoothstep(aa,-aa,d+6.); alpha*=1.-cut; c*=1.-cut; }
  o=vec4(c,alpha); }`;

const same = (a, b) => a && a.length === b.length && a.every((v, i) => v === b[i]);
window.MenuPoster = class {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) throw Error("WebGL2 unavailable");
    this.khr = gl.getExtension("KHR_parallel_shader_compile");
    gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const p = this.p = gl.createProgram(); this.fs = this.shader(gl.FRAGMENT_SHADER, FRAG); gl.attachShader(p, this.shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, this.fs); gl.linkProgram(p);
    this.ratio = 3; this.size = null;
    this.tex = { surf: this.texture(), words: this.texture(), flora: this.texture(), noise: this.texture(), inks: this.texture() };
    for (const t of Object.values(this.tex)) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    let seed = 9; const tile = new Uint8Array(128 * 128).map(() => (seed = seed * 48271 % 2147483647) >> 8 & 255);
    gl.bindTexture(gl.TEXTURE_2D, this.tex.noise); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 128, 0, gl.RED, gl.UNSIGNED_BYTE, tile); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.REPEAT);
    this.arts = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.arts);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 8, gl.RGBA8, SIZE, SIZE, ART.length); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, w, gl.CLAMP_TO_EDGE);
    this.loaded = Promise.all(ART.map(async (src, i) => {
      const img = new Image(); img.src = src; await img.decode();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.arts); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, SIZE, SIZE, 1, gl.RGBA, gl.UNSIGNED_BYTE, img);
    })).then(() => { gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.arts); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); });
  }
  shader(type, src) { const { gl } = this, s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  texture() {
    const { gl } = this, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  /* True once the program has linked. Compiles off the main thread where the driver can. */
  ready() {
    if (this.ok) return true; const { gl, p, khr } = this;
    if (khr && !gl.getProgramParameter(p, khr.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(this.fs) || gl.getProgramInfoLog(p));
    this.loc = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); this.loc[u.name.replace("[0]", "")] = { at: gl.getUniformLocation(p, u.name), type: u.type, last: null }; }
    return this.ok = true;
  }
  fit(W, H) {
    const dpr = Math.min(devicePixelRatio || 1, this.ratio), key = [W, H, dpr].join(); if (this.size?.key === key) return;
    this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr); this.size = { key, W, H, dpr };
  }
  put(name, canvas) { const { gl } = this; gl.bindTexture(gl.TEXTURE_2D, this.tex[name]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); }
  setWords(canvas) { this.put("words", canvas); }
  setFlora(canvas) { this.put("flora", canvas); }
  /* heights: four layers side by side per column */
  setSurface(heights) { const { gl } = this; gl.bindTexture(gl.TEXTURE_2D, this.tex.surf); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, heights.length / 4, 1, 0, gl.RGBA, gl.FLOAT, heights); }
  setInks(inks) { const { gl } = this; gl.bindTexture(gl.TEXTURE_2D, this.tex.inks); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, inks.length / 4, 1, 0, gl.RGBA, gl.FLOAT, inks); }
  draw(values) {
    const { gl } = this, { W, H, dpr } = this.size; gl.useProgram(this.p); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    let unit = 0; const set = { ...values, res: [W, H], dpr };
    for (const [k, t] of Object.entries({ ...this.tex, arts: this.arts })) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(k === "arts" ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, t); set[k] = unit++; }
    gl.activeTexture(gl.TEXTURE0);
    for (const name in set) {
      const u = this.loc[name]; if (!u) continue; const v = set[name], arr = typeof v === "number" ? [v] : v; if (same(u.last, arr)) continue; u.last = Array.from(arr);
      if (u.type === gl.FLOAT) gl.uniform1fv(u.at, arr); else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, arr); else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, arr); else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, arr); else gl.uniform1i(u.at, arr[0]);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
};
})();
