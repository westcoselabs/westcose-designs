/* web-design-e.html: the glass. One full-screen shader follows a ray from the eye through every pixel, finds the pane of glass
   it meets, bends it at the rounded edge, then bounces it off the floor. Everything is in CSS pixels with y pointing down, and the
   rotations are CSS rotations, so the real HTML tabs can be laid on the same pane with an ordinary transform. */

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;precision highp sampler2DArray;
out vec4 O;
uniform vec2 uRes;uniform float uPx,uTime;uniform vec3 uEye;uniform float uFloor;
/* the pane: centre, two axes, normal, scale; A is the browser and B is the phone, both cut from the same glass */
uniform vec3 uGc,uGx,uGy,uGn;uniform float uGs,uGa;
uniform vec4 uA,uB;uniform float uAr,uBr,uBar,uRimA,uRimB,uK,uBon;
/* pages: T = width of the screen in the site's own px, how far down, how tall the picture is */
uniform sampler2D uPa,uPb,uMa,uMb;uniform vec3 uPaT,uPbT,uMaT,uMbT;uniform float uPw,uMw;
uniform sampler2DArray uTops,uTiles,uAmb;uniform vec3 uLight;uniform float uShine;
uniform vec4 uTab;uniform float uTabOn,uSquash;
uniform int uGhosts;uniform vec3 uHc[4],uHx[4],uHy[4],uHn[4];uniform vec4 uHs[4],uHl[4];uniform vec2 uHh;
uniform float uWon,uWs,uWoff,uHotK;uniform vec3 uWc,uWx,uWy,uWn;uniform vec2 uWcell,uHot;uniform float uWgap,uWblue;

float box(vec2 p,vec2 c,vec2 h,float r){r=min(r,min(h.x,h.y));vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smin(float a,float b,float k){if(k<.5)return min(a,b);float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
/* the room: a long soft lamp overhead, an ember strip to the left, a sea-green one to the right */
vec3 room(vec3 r){float up=-r.y;vec3 c=vec3(.012,.016,.018);
  c+=vec3(1.,.97,.93)*1.9*smoothstep(.22,.62,up)*smoothstep(1.,.25,abs(r.x));
  c+=vec3(1.,.40,.12)*1.25*smoothstep(-.28,-.75,r.x)*smoothstep(.95,.15,abs(up+.1));
  c+=vec3(.22,.86,.82)*.85*smoothstep(.28,.8,r.x)*smoothstep(.95,.15,abs(up+.1));
  c+=vec3(.9,.95,1.)*.32*smoothstep(.35,.9,-up);return c;}
/* the colour a page throws into the room, taken from the page itself */
vec3 glow(vec2 uv){uv=clamp(uv,0.,1.)*vec2(8.,5.)-.5;vec2 f=fract(uv);uv=(floor(uv)+f*f*f*(f*(f*6.-15.)+10.)+.5)/vec2(8.,5.);return mix(texture(uAmb,vec3(uv,uLight.x)).rgb,texture(uAmb,vec3(uv,uLight.y)).rgb,smoothstep(0.,1.,uLight.z));}

vec3 page(sampler2D s,vec3 T,vec2 p,float w,float lod){vec2 uv=vec2(p.x/w,(T.y+p.y*T.x/w)/T.z);float tw=float(textureSize(s,0).x);return textureLod(s,clamp(uv,.001,.999),max(0.,log2(tw/w)+lod)).rgb;}
/* where the roll of liquid is along a page: negative is still the old page, positive is already the new one */
float roll(vec2 p,vec2 size,float go,out float R,out float swell){
  if(go<=.0001){R=1.;swell=0.;return -9.;}if(go>=.9999){R=1.;swell=0.;return 9.;}
  float lean=size.y*.20;R=clamp(size.x*.17,38.,104.);swell=sin(3.14159*go);
  float x=mix(size.x+R+lean,-R-lean,go)+lean*(p.y/size.y-.5)*2.+sin(p.y*.016+uTime*1.7)*R*.16*swell+sin(p.y*.037-uTime*2.3)*R*.06*swell;return (p.x-x)/R;}
/* a glass rod lying on the page: the new page is inside it, squeezed towards the edges, and the old one slips under its skin.
   Always the same four looks at the pictures, so the shader stays small enough to compile quickly. */
vec3 pages(sampler2D a,vec3 Ta,sampler2D b,vec3 Tb,vec2 p,vec2 size,float go,float lod){
  float R,swell,u=roll(p,size,go,R,swell),rod=step(abs(u),.9999),n2=sqrt(max(1.-u*u*rod,.03)),k=.62*R*(1.-n2)*sign(u)*rod,L=lod+log2(1.+.62*abs(u)*rod/n2);
  vec3 c=vec3(page(b,Tb,p+vec2(k*.91,0.),size.x,L).r,page(b,Tb,p+vec2(k,0.),size.x,L).g,page(b,Tb,p+vec2(k*1.09,0.),size.x,L).b);
  c=mix(c,page(a,Ta,p+vec2(k*.5,0.),size.x,L+.6*rod)*(1.-.34*swell*(1.-rod)*exp(min(0.,(u+1.)*1.9))),smoothstep(-.58,-.98,u));
  float nx=clamp(u,-1.,1.)*.93,nz=sqrt(1.-nx*nx),f=.06+.94*pow(1.-nz,3.);vec3 r=reflect(vec3(0.,0.,-1.),vec3(nx,-.10,nz));
  vec3 wet=c*(1.-.34*pow(min(abs(u),1.),6.))+room(r)*f*.9+vec3(.55*exp(-pow((u+.47)/.05,2.))+.22*exp(-pow((u-.60)/.035,2.)))*(.55+.45*sin(p.y*.012+uTime));return mix(c,wet,rod);}
/* just the colour there, for the edges of the glass to pick up */
vec3 tint2(sampler2D a,vec3 Ta,sampler2D b,vec3 Tb,vec2 p,vec2 size,float go,float lod){float R,w,u=roll(p,size,go,R,w);return mix(page(a,Ta,p,size.x,lod),page(b,Tb,p,size.x,lod),smoothstep(-1.,.2,u));}

float dA(vec2 q){float e=uSquash*cos(clamp((q.y-uA.y)/uA.w,-1.,1.)*1.5708);return box(q,uA.xy,uA.zw+vec2(e,0.),uAr);}
float dB(vec2 q){return uBon<.01?1e5:box(q,uB.xy,uB.zw,uBr);}
float body(vec2 q){return smin(dA(q),dB(q),uK);}
/* what is on the glass at q, clamped to the nearest screen */
bool onPhone(vec2 q){float b=dB(q);return uBon>.01&&(b<=0.||b<dA(q));}
vec4 screenA(){return vec4(uA.xy-uA.zw+vec2(uRimA,max(uBar,uRimA)),uA.zw*2.-vec2(uRimA*2.,max(uBar,uRimA)+uRimA));}
vec4 screenB(){return vec4(uB.xy-uB.zw+uRimB,max(uB.zw*2.-uRimB*2.,vec2(1.)));}
vec3 shown(vec2 q,float lod){vec4 s=onPhone(q)?screenB():screenA();vec2 p=clamp(q-s.xy,vec2(0.),s.zw);
  if(onPhone(q))return pages(uMa,uMaT,uMb,uMbT,p,s.zw,uMw,lod);return pages(uPa,uPaT,uPb,uPbT,p,s.zw,uPw,lod);}
vec3 hue(vec2 q,float lod){vec4 s=onPhone(q)?screenB():screenA();vec2 p=clamp(q-s.xy,vec2(0.),s.zw);
  if(onPhone(q))return tint2(uMa,uMaT,uMb,uMbT,p,s.zw,uMw,lod);return tint2(uPa,uPaT,uPb,uPbT,p,s.zw,uPw,lod);}
float screens(vec2 q,float soft){
  vec2 c=uA.xy+vec2(0.,(max(uBar,uRimA)-uRimA)*.5),h=uA.zw-vec2(uRimA,(max(uBar,uRimA)+uRimA)*.5);float a=box(q,c,h,max(3.,uAr-uRimA)),b=uBon<.01?1e5:box(q,uB.xy,uB.zw-uRimB,max(3.,uBr-uRimB));
  float wa=smoothstep(soft,-soft,a)*smoothstep(-soft,soft,dB(q)-2.),wb=smoothstep(soft,-soft,b);return max(wa,wb);}

/* the browser and the phone, seen straight on or in the floor */
vec4 pane(vec3 o,vec3 d,float far,float soft,bool full,out float away,out vec2 at){
  away=1e5;at=vec2(0.);float dn=dot(d,uGn);if(dn>-1.||uGa<.003)return vec4(0.);
  float t=dot(uGc-o,uGn)/dn;if(t<=0.)return vec4(0.);
  vec3 p=o+t*d-uGc;vec2 q=vec2(dot(p,uGx),dot(p,uGy))/uGs;at=q;float px=(far+t)/uGs*uPx+soft,e=body(q);away=e;
  vec2 slip=vec2(dot(d,uGx),dot(d,uGy))/(-dn);float thick=15.;vec2 qb=q+slip*thick;float back=full?body(qb):1e5;
  float front=smoothstep(px*.75,-px*.75,e),side=full?smoothstep(px*.75,-px*.75,min(back,body(q+slip*thick*.5)))*(1.-front):0.;
  if(front+side<.003)return vec4(0.);
  float bev=13.,s=clamp(1.+e/bev,0.,1.);vec2 g=vec2(0.,-1.);
  if(s>0.||side>0.){vec2 h=vec2(1.2,0.);vec2 c=side>.5?qb:q;g=vec2(body(c+h)-body(c-h),body(c+h.yx)-body(c-h.yx));g/=max(length(g),.001);}
  float lod=log2(max((far+t)/uGs*uPx,.35)),blur=soft>0.?log2(1.+soft*.8):0.;
  float scr=screens(q,px*.7);vec3 c;
  if(!full){c=mix(vec3(.05,.06,.062)+glow((q-uA.xy)/(uA.zw*2.)+.5)*.10,shown(q,lod+blur),scr);return vec4(c,1.)*front*uGa;}
  /* the glass itself */
  vec3 rd=normalize(d);float curve=1.-sqrt(1.-s*s);
  vec2 in1=q-g*(10.+34.*curve);vec3 pick=hue(in1+g*5.,lod+3.2),pick2=hue(in1-g*5.,lod+3.2);pick=vec3(pick.r,(pick.g+pick2.g)*.5,pick2.b);
  vec3 amb=glow((q-uA.xy)/(uA.zw*2.)+.5);float top=smoothstep(uA.y-uA.w+uBar+4.,uA.y-uA.w+uBar-10.,q.y)*step(12.,uBar);
  vec3 glass=mix(vec3(.047,.058,.062),amb,.13)+vec3(.10,.115,.12)*.35*smoothstep(uA.y-uA.w+uBar,uA.y-uA.w,q.y)*top;
  glass=mix(glass,pick,(.30+.45*s)*(1.-.72*top*(1.-s)));
  /* the drop of brighter glass that sits on the open tab */
  if(uTabOn>.01){float td=box(q,uTab.xy,uTab.zw,99.);if(td<8.){float ti=smoothstep(px,-px,td),ts=clamp(1.+td/9.,0.,1.);vec2 tg=vec2(box(q+vec2(1.,0.),uTab.xy,uTab.zw,99.)-td,box(q+vec2(0.,1.),uTab.xy,uTab.zw,99.)-td);tg/=max(length(tg),.001);
    vec3 tn=normalize(vec3(tg*ts*ts*1.3,1.)),tr=reflect(rd,normalize(uGx*tn.x+uGy*tn.y+uGn*tn.z));vec3 tc=glass*1.15+vec3(.115,.122,.124)+amb*.10+room(tr)*(.10+.75*pow(ts,3.));tc+=vec3(1.)*(.62*smoothstep(-.1,-.95,tg.y)+.22*smoothstep(.3,1.,tg.y))*exp(-pow((td+1.3)/.9,2.));
    glass=mix(glass*(1.-.35*uTabOn*smoothstep(7.,0.,td)*(1.-ti)),tc,ti*uTabOn);}}
  vec3 N=normalize(uGx*g.x*s*s*1.55+uGy*g.y*s*s*1.55+uGn),r=reflect(rd,N);float fr=.045+.95*pow(clamp(1.-dot(-rd,N),0.,1.),4.);
  vec3 spec=room(r)*(fr+.34*s*s);glass+=spec;
  glass+=vec3(1.,.99,.97)*exp(-pow((e+1.25)/.85,2.))*(.12+.80*smoothstep(.15,1.,-g.y)+.40*smoothstep(.2,1.,g.y)+.26*abs(g.x));
  /* where the phone lies over the browser it keeps a bright edge of its own */
  if(uBon>.01){float b=dB(q),in2=smoothstep(2.,-9.,dA(q));if(in2>0.&&b<10.){vec2 bg=vec2(dB(q+vec2(1.,0.))-b,dB(q+vec2(0.,1.))-b);glass+=vec3(1.,.99,.97)*exp(-pow((b+1.25)/.85,2.))*(.12+.80*smoothstep(.15,1.,-bg.y)+.40*smoothstep(.2,1.,bg.y)+.40*abs(bg.x))*in2;}}
  /* the screen, under a breath of reflection */
  vec3 pic=shown(q,lod-.35);vec3 r0=reflect(rd,uGn);float sheen=smoothstep(.0,1.,sin((q.x*.62+q.y)/max(uA.w,200.)*1.15-1.1-r0.x*3.2)*.5+.5);
  pic=pic*(.985-.03*lum(pic))+vec3(.95,.98,1.)*(.030*pow(sheen,3.)+.05*uShine*pow(sheen,9.));
  float inner=smoothstep(0.,1.,scr);c=mix(glass,pic,inner);
  float lip=screens(q,3.4);c*=1.-.35*(lip*(1.-lip)*4.)*(1.-.5*lum(pic));
  if(side>0.){vec3 sn=normalize(uGx*g.x+uGy*g.y+uGn*.15);vec3 sc=mix(vec3(.10,.125,.13),hue(q-g*26.,lod+4.),.34)*.75+room(reflect(rd,sn))*.42;float depth=clamp(e/max(length(slip)*thick,.5),0.,1.);sc*=.55+.75*smoothstep(.55,1.,depth)+.35*smoothstep(.2,.0,depth);c=mix(sc,c,front/(front+side));}
  float a=max(front,side);return vec4(c*a,a)*uGa;}

/* the other sites, waiting behind as plates of the same glass */
vec4 ghost(int i,vec3 o,vec3 d,float far,float soft,bool full){
  if(uHl[i].x<.003)return vec4(0.);float dn=dot(d,uHn[i]);if(dn>-1.)return vec4(0.);float t=dot(uHc[i]-o,uHn[i])/dn;if(t<=0.)return vec4(0.);
  vec3 p=o+t*d-uHc[i];float S=uHs[i].x;vec2 q=vec2(dot(p,uHx[i]),dot(p,uHy[i]))/S;float px=(far+t)/S*uPx+soft+uHs[i].y,e=box(q,vec2(0.),uHh,18.);
  float f=smoothstep(px*.8,-px*.8,e);if(f<.003)return vec4(0.);
  float m=9.,bar=22.;vec2 s=uHh*2.-vec2(m*2.,bar+m),u=(q+uHh-vec2(m,bar))/s;float scr=smoothstep(px*.8,-px*.8,box(q,vec2(0.,(bar-m)*.5),s*.5,10.));
  float lod=log2(1100./s.x*(far+t)/S*uPx)+log2(1.+(soft+uHs[i].y)*.55)-.2;u=clamp(u,.002,.998);
  vec3 c=mix(textureLod(uTops,vec3(u,uHl[i].y),max(lod,0.)).rgb,textureLod(uTops,vec3(u,uHl[i].z),max(lod,0.)).rgb,uHl[i].w);
  vec3 w=mix(textureLod(uTops,vec3(u,uHl[i].y),6.).rgb,textureLod(uTops,vec3(u,uHl[i].z),6.).rgb,uHl[i].w);vec3 glass=vec3(.05,.062,.066)+w*.42;
  if(full){vec2 g=vec2(box(q+vec2(1.,0.),vec2(0.),uHh,18.)-e,box(q+vec2(0.,1.),vec2(0.),uHh,18.)-e);glass+=vec3(1.)*exp(-pow((e+1.4)/(1.+uHs[i].y*.5),2.))*(.14+.62*smoothstep(.2,1.,-g.y)+.22*abs(g.x));}
  c=mix(glass,c*.93,scr)*uHs[i].z;return vec4(c*f,f)*uHl[i].x;}

/* everything at Labs, as one wall */
vec4 wall(vec3 o,vec3 d,float far,float soft,bool full){
  if(uWon<=0.)return vec4(0.);float dn=dot(d,uWn);if(dn>-1.)return vec4(0.);float t=dot(uWc-o,uWn)/dn;if(t<=0.)return vec4(0.);
  vec3 p=o+t*d-uWc;vec2 q=vec2(dot(p,uWx)/uWs-uWoff,dot(p,uWy)/uWs);vec2 id=floor(q/uWcell+.5);if(id.y<-2.||id.y>1.)return vec4(0.);
  float order=length(id*vec2(.8,1.))*.085+hash(id)*.16,on=smoothstep(order,order+.34,uWon*1.5);if(id==vec2(0.))on=smoothstep(.02,.10,uWon);
  vec2 l=q-id*uWcell;float hot=full&&id==uHot?uHotK:0.,grow=mix(.72,1.,on)+hot*.045;l/=grow;vec2 h=(uWcell-uWgap)*.5;float depth=t/1.,blur=soft+max(0.,depth-1.35)*2.2*(full?1.:1.6),px=(far+t)/uWs*uPx+blur,e=box(l,vec2(0.),h,13.);
  float layer=mod(id.x*5.+id.y*3.+260.,13.);vec2 u=(l+h-6.)/(h*2.-12.);
  vec3 w=textureLod(uTiles,vec3(clamp(u,.06,.94),layer),5.).rgb;float fade=exp(-max(0.,depth-1.1)*.85)*on;
  float f=smoothstep(px*.8,-px*.8,e);vec3 halo=w*(.42*exp(-max(e,0.)/12.)+.10*exp(-max(e,0.)/46.))*(1.-f)*fade;
  if(f<.003)return vec4(halo,0.)*(full?1.:.5);
  float scr=smoothstep(px*.8,-px*.8,box(l,vec2(0.),h-6.,8.)),lod=log2(640./(h.x*2.)*(far+t)/uWs*uPx)+log2(1.+blur*.7)-.25;
  vec3 c=textureLod(uTiles,vec3(clamp(u,.003,.997),layer),max(0.,lod)).rgb*(.80+.28*hot);vec3 glass=vec3(.05,.07,.085)+w*.42;
  if(full){vec2 g=vec2(box(l+vec2(1.,0.),vec2(0.),h,13.)-e,box(l+vec2(0.,1.),vec2(0.),h,13.)-e);glass+=vec3(.92,.97,1.)*exp(-pow((e+1.3)/(1.+blur*.5),2.))*(.16+.70*smoothstep(.2,1.,-g.y)+.30*smoothstep(.2,1.,g.y)+.25*abs(g.x)+hot*.5);}
  c=mix(glass,c,scr)*fade;return vec4(c*f+halo,f*on);}

void over(inout vec4 a,vec4 b){a+=b*(1.-a.a);}
void main(){
  vec2 sc=vec2(gl_FragCoord.x*uPx,uRes.y-gl_FragCoord.y*uPx);vec3 d=vec3(sc-uEye.xy,-uEye.z);
  float away,ra;vec2 at,rat;vec4 c=pane(uEye,d,0.,0.,true,away,at);
  if(c.a<.995)for(int i=0;i<uGhosts;i++){if(c.a<.995)over(c,ghost(i,uEye,d,0.,0.,true));}
  if(c.a<.995)over(c,wall(uEye,d,0.,0.,true));
  if(c.a<.995){
    /* the room behind: nearly black, with a floor that starts at eye height */
    float hor=sc.y-uEye.y;vec3 b=mix(vec3(.030,.036,.038),vec3(.014,.015,.015),smoothstep(0.,uRes.y*.55,abs(hor)));
    b+=mix(vec3(0.),vec3(.018,.050,.105),uWblue)*(1.-smoothstep(0.,uRes.y*.75,abs(hor+uRes.y*.1)));
    vec2 hs=uA.zw;vec3 tint=glow(((at-uA.xy)/(hs*2.))*.62+.5)*vec3(1.05,1.,.93);float dd=max(away,0.)*uGs;
    float H=max(hs.y,hs.x*.6)*uGs;vec3 air=tint*(.15*exp(-dd/(H*.16))+.23*exp(-dd/(H*.80)))*uGa;
    if(hor>0.){float t=(uFloor-uEye.y)/d.y;vec3 X=uEye+t*d,rd=vec3(d.x,-d.y,d.z);
      /* the polish is not perfect: the mirror frays a little more the higher the thing it shows */
      float rough=(hash(floor(gl_FragCoord.xy))-.5);
      float lift=max(0.,(X.z-uGc.z)*-d.y/d.z);vec4 m=vec4(0.);float so=1.2+abs(lift)*.055;rd.x+=rough*so*.9;
      m=pane(X,rd,t,so,false,ra,rat);for(int i=0;i<uGhosts;i++){if(m.a<.98)over(m,ghost(i,X,rd,t,so+2.,false));}if(m.a<.98)over(m,wall(X,rd,t,so*.7,false));
      float fr=.16+.50*pow(1.-clamp(normalize(d).y,0.,1.),5.);float sink=exp(-abs(lift)/(uRes.y*.30));
      vec2 fl=vec2(X.x-uGc.x-uGx.x*uA.x*uGs,(X.z-uGc.z))/vec2(hs.x*uGs+90.,230.);float pool=exp(-dot(fl,fl)*.62);
      b=mix(b,b*.72,.6)+m.rgb*fr*sink+glow(vec2(clamp(fl.x*.5+.5,0.,1.),.9))*pool*.115*uGa;
      b+=vec3(.02,.06,.12)*uWblue*exp(-hor/(uRes.y*.25))*.5;}
    c.rgb+=(b+air)*(1.-c.a);}
  /* a filmic shoulder keeps the white sites from clipping, and a grain of noise keeps the dark from banding */
  vec3 k=c.rgb;k=mix(k,1.-exp(-k*1.9),smoothstep(.96,1.5,max(k.r,max(k.g,k.b)))*.6);
  float n=hash(gl_FragCoord.xy+fract(uTime)*61.)+hash(gl_FragCoord.yx+fract(uTime)*37.)-1.;O=vec4(k+n/255.*1.3,1.);}`;

/* CSS order: rotateY, then rotateX, then rotateZ */
export function basis(ry, rx, rz) {
  const a = (ry * Math.PI) / 180,
    b = (rx * Math.PI) / 180,
    c = (rz * Math.PI) / 180,
    ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cc = Math.cos(c),
    sc = Math.sin(c);
  const turn = (x, y, z) => {
    const x1 = x * cc - y * sc,
      y1 = x * sc + y * cc,
      y2 = y1 * cb - z * sb,
      z2 = y1 * sb + z * cb;
    return [x1 * ca + z2 * sa, y2, -x1 * sa + z2 * ca];
  };
  return { x: turn(1, 0, 0), y: turn(0, 1, 0), n: turn(0, 0, 1) };
}

export function createGlassPane(canvas, signal) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const build = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    },
    prog = gl.createProgram(),
    vs = build(gl.VERTEX_SHADER, VERT),
    fs = build(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  const later = gl.getExtension("KHR_parallel_shader_compile"),
    U = {};
  const ready = new Promise((ok, no) => {
    const look = () => {
      if (signal.aborted) return no(signal.reason);
      if (later && !gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR))
        return setTimeout(look, 16);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
        return no(
          new Error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog)),
        );
      gl.useProgram(prog);
      for (
        let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
        i < n;
        i++
      ) {
        const a = gl.getActiveUniform(prog, i).name.replace("[0]", "");
        U[a] = gl.getUniformLocation(prog, a);
      }
      ok();
    };
    look();
  });
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  /* ---------- pictures ---------- */
  const MAX = gl.getParameter(gl.MAX_TEXTURE_SIZE),
    soft = (t) => {
      gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
  const picture = (bitmap) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      bitmap,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    soft(gl.TEXTURE_2D);
    return t;
  };
  const stack = (w, h, n, levels) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, w, h, n);
    soft(gl.TEXTURE_2D_ARRAY);
    if (levels === 1)
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };
  const tops = stack(1100, 688, 5, 8),
    tiles = stack(640, 400, 13, 8),
    ambs = stack(8, 5, 6, 1);
  const put = (t, i, source, mips) => {
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texSubImage3D(
      gl.TEXTURE_2D_ARRAY,
      0,
      0,
      0,
      i,
      source.width,
      source.height,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      source,
    );
    if (mips) gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  };
  /* 8 by 5 patches of a page's own colour, lifted so that even the black sites light the room */
  function light(i, source, floor = 0.34) {
    const a = document.createElement("canvas"),
      x = a.getContext("2d", { willReadFrequently: true });
    a.width = 64;
    a.height = 40;
    x.imageSmoothingQuality = "high";
    x.drawImage(
      source,
      0,
      0,
      source.width,
      Math.min(source.height, source.width * 0.625),
      0,
      0,
      64,
      40,
    );
    const p = x.getImageData(0, 0, 64, 40).data,
      out = new ImageData(8, 5),
      cell = [];
    let mean = 0;
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 8; c++) {
        const s = [0, 0, 0];
        let w = 0;
        for (let y = 0; y < 8; y++)
          for (let q = 0; q < 8; q++) {
            const k = ((r * 8 + y) * 64 + c * 8 + q) * 4,
              hi = Math.max(p[k], p[k + 1], p[k + 2]),
              lo = Math.min(p[k], p[k + 1], p[k + 2]),
              v = 1 + (hi - lo) * 0.09;
            s[0] += p[k] * v;
            s[1] += p[k + 1] * v;
            s[2] += p[k + 2] * v;
            w += v;
          }
        const m = s.map((n) => n / w / 255);
        cell.push(m);
        mean += (m[0] + m[1] + m[2]) / 120;
      }
    const all = [0, 1, 2].map(
        (j) =>
          cell.reduce(
            (t, c) => t + c[j] * (0.02 + Math.max(...c) - Math.min(...c)),
            0,
          ) /
          cell.reduce((t, c) => t + 0.02 + Math.max(...c) - Math.min(...c), 0),
      ),
      lift = Math.max(1, floor / Math.max(mean, 0.03));
    cell.forEach((c, k) => {
      const m = c.map((v, j) => v * 0.5 + all[j] * 0.5),
        g = (m[0] + m[1] + m[2]) / 3;
      m.forEach((v, j) => {
        out.data[k * 4 + j] = Math.min(
          255,
          Math.max(0, (g + (v - g) * 2.1) * Math.min(lift, 5) * 255),
        );
      });
      out.data[k * 4 + 3] = 255;
    });
    put(ambs, i, out);
  }
  const flat = (rgb) =>
      picture(new ImageData(new Uint8ClampedArray([...rgb, 255]), 1, 1)),
    none = flat([20, 22, 22]);

  let dpr = 1,
    want = 1,
    css = { w: 1, h: 1 },
    slow = 0,
    count = 0;
  const fit = () => {
    canvas.width = Math.round(css.w * dpr);
    canvas.height = Math.round(css.h * dpr);
  };
  function size(w, h, most) {
    css = { w, h };
    want = Math.min(devicePixelRatio || 1, most);
    if (dpr > want || count === 0) dpr = want;
    fit();
  }
  const f1 = (n, v) => gl.uniform1f(U[n], v),
    f2 = (n, v) => gl.uniform2f(U[n], ...v),
    f3 = (n, v) => gl.uniform3f(U[n], ...v),
    f4 = (n, v) => gl.uniform4f(U[n], ...v);
  const bind = (n, unit, t, kind = gl.TEXTURE_2D) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(kind, t || none);
    gl.uniform1i(U[n], unit);
  };

  function draw(s, time, dt) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);
    f2("uRes", [css.w, css.h]);
    f1("uPx", css.w / canvas.width);
    f1("uTime", time % 600);
    f3("uEye", s.eye);
    f1("uFloor", s.floor);
    const g = basis(s.g.ry, s.g.rx, s.g.rz);
    f3("uGc", [s.g.x, s.g.y, s.g.z]);
    f3("uGx", g.x);
    f3("uGy", g.y);
    f3("uGn", g.n);
    f1("uGs", s.g.s);
    f1("uGa", s.g.a);
    f4("uA", s.A);
    f4("uB", s.B);
    f1("uAr", s.ar);
    f1("uBr", s.br);
    f1("uBar", s.bar);
    f1("uRimA", s.rim);
    f1("uRimB", s.rimB);
    f1("uK", s.k);
    f1("uBon", s.phone ? 1 : 0);
    f1("uSquash", s.squash);
    f1("uShine", s.shine);
    for (const [n, unit, q] of [
      ["uPa", 0, s.pa],
      ["uPb", 1, s.pb],
      ["uMa", 2, s.ma],
      ["uMb", 3, s.mb],
    ]) {
      bind(n, unit, q && q.tex);
      f3(n + "T", q ? [q.W, q.top, q.tall] : [1440, 0, 900]);
    }
    f1("uPw", s.wave);
    f1("uMw", s.waveB);
    bind("uTops", 4, tops, gl.TEXTURE_2D_ARRAY);
    bind("uTiles", 5, tiles, gl.TEXTURE_2D_ARRAY);
    bind("uAmb", 6, ambs, gl.TEXTURE_2D_ARRAY);
    f3("uLight", s.light);
    f4("uTab", s.tab);
    f1("uTabOn", s.tabOn);
    gl.uniform1i(U.uGhosts, s.ghosts.length);
    if (s.ghosts.length) {
      const b = s.ghosts.map((h) => basis(h.ry, h.rx, h.rz)),
        flatten = (list, n) => {
          const a = new Float32Array(4 * n);
          a.set(list.flat());
          return a;
        };
      gl.uniform3fv(
        U.uHc,
        flatten(
          s.ghosts.map((h) => [h.x, h.y, h.z]),
          3,
        ),
      );
      gl.uniform3fv(
        U.uHx,
        flatten(
          b.map((v) => v.x),
          3,
        ),
      );
      gl.uniform3fv(
        U.uHy,
        flatten(
          b.map((v) => v.y),
          3,
        ),
      );
      gl.uniform3fv(
        U.uHn,
        flatten(
          b.map((v) => v.n),
          3,
        ),
      );
      gl.uniform4fv(
        U.uHs,
        flatten(
          s.ghosts.map((h) => [h.s, h.blur, h.dim, 0]),
          4,
        ),
      );
      gl.uniform4fv(
        U.uHl,
        flatten(
          s.ghosts.map((h) => [h.a, h.from, h.to, h.mix]),
          4,
        ),
      );
      f2("uHh", s.ghostHalf);
    }
    f1("uWon", s.wall.on);
    f1("uWblue", s.wall.blue);
    if (s.wall.on > 0) {
      const w = basis(s.wall.ry, s.wall.rx, s.wall.rz);
      f3("uWc", [s.wall.x, s.wall.y, s.wall.z]);
      f3("uWx", w.x);
      f3("uWy", w.y);
      f3("uWn", w.n);
      f1("uWs", s.wall.s);
      f1("uWoff", s.wall.off);
      f2("uWcell", s.wall.cell);
      f1("uWgap", s.wall.gap);
      f2("uHot", s.wall.hot || [99, 99]);
      f1("uHotK", s.wall.hotK);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* if a machine can't keep up, trade pixels for frames */
    if (dt > 0 && dt < 250) {
      count++;
      if (dt > 25) slow++;
      if (count >= 45) {
        if (slow > 22 && dpr > 0.7) {
          dpr = Math.max(0.7, dpr * 0.84);
          fit();
        }
        count = 1;
        slow = 0;
      }
    }
  }
  function dispose() {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(prog);
    gl.deleteVertexArray(vao);
    for (const texture of [tops, tiles, ambs, none]) gl.deleteTexture(texture);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return {
    dispose,
    MAX,
    ready,
    picture,
    drop: (t) => gl.deleteTexture(t),
    flat,
    top: (i, b) => put(tops, i, b, true),
    tile: (i, b) => put(tiles, i, b, false),
    tilesDone: () => {
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tiles);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    },
    light,
    size,
    draw,
    get dpr() {
      return dpr;
    },
  };
}
