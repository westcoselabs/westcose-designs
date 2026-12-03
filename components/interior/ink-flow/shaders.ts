// Optics, drawing reveal and liquid ink from the approved Ink Flow study.
export const HERO_FRAG = `precision highp float;
uniform sampler2D u_art; uniform vec2 u_res; uniform float u_dpr; uniform vec4 u_box;
uniform vec2 u_lens; uniform float u_R; uniform vec2 u_vel; uniform float u_time; uniform float u_show; uniform float u_mode;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec4 art(vec2 p){vec2 uv=(p-u_box.xy)/u_box.zw;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return vec4(0.);return texture2D(u_art,uv);}
vec3 room(vec2 p,vec2 css){vec2 c=u_box.xy+u_box.zw*vec2(.5,.45);float g=exp(-pow(length((p-c)/css.y)*1.7,2.));
  return mix(vec3(.040,.044,.044),vec3(.115,.092,.074),g);}
vec2 fu(vec2 p){return (p-u_box.xy)/u_box.zw*vec2(1252.,1600.);}
vec3 paper(vec2 f){vec2 g=abs(fract(f/40.)-.5);float l=1.-smoothstep(.0,.035,min(g.x,g.y));return mix(vec3(.958,.944,.905),vec3(.62,.78,.92),l*.42);}
float inkK(vec4 a){float l=dot(a.rgb,vec3(.299,.587,.114));return a.a*(1.-smoothstep(.12,.30,l));}
float surfaceHeight(float t){float s=1.-t;float s4=s*s*s*s;return pow(1.-s4,.25);}
void main(){
  vec2 css=u_res/u_dpr;vec2 p=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y)/u_dpr;
  vec4 a=art(p);vec3 outC=mix(room(p,css),a.rgb,a.a);
  vec2 q=p-u_lens;float sp=length(u_vel);vec2 vd=sp>.001?u_vel/sp:vec2(1.,0.);
  float st=clamp(sp*.010,0.,.24);
  vec2 ql=vec2(dot(q,vd)/(1.+st),dot(q,vec2(-vd.y,vd.x))*(1.+st*.45));
  float dist=length(ql);float R=u_R*u_show;float d=R-dist;
  outC*=1.-(1.-smoothstep(0.,46.,-d))*step(d,0.)*.42;
  vec3 col=outC;
  if(d>-1.5&&R>1.){
    float edgeW=R*.42;float tt=clamp(d/edgeW,0.,1.);
    float slope=min((surfaceHeight(clamp(tt+.002,0.,1.))-surfaceHeight(clamp(tt-.002,0.,1.)))/.004,14.);
    vec2 outward=dist>.001?q/length(q):vec2(0.);
    // Change the finish at the same artwork pixel, including around the glass rim.
    vec3 inkC=mix(paper(fu(p)),vec3(.05,.05,.046),inkK(a));
    vec3 colC=mix(room(p,css)*1.25,a.rgb,a.a);
    vec3 inC=mix(inkC,colC,u_mode);
    vec3 N=normalize(vec3(outward*slope*.55,1.));vec3 Rf=reflect(-normalize(vec3(-.55,-.65,.75)),N);
    inC+=vec3(pow(max(Rf.z,0.),36.)*.55+pow(1.-N.z,2.2)*.22);
    inC+=vec3(1.)*exp(-pow(d*.9,2.))*.32;
    col=mix(outC,inC,smoothstep(-1.,1.,d));
  }
  col+=(hash(gl_FragCoord.xy+fract(u_time)*91.7)-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`;

export const INK_FRAG = `precision highp float;
uniform vec2 u_res; uniform sampler2D u_line; uniform sampler2D u_char; uniform sampler2D u_final; uniform sampler2D u_t1; uniform sampler2D u_t2;
uniform vec2 u_cs; uniform vec2 u_s; uniform vec2 u_t;
uniform float u_l; uniform float u_f; uniform float u_c; uniform float u_sc; uniform float u_paper; uniform float u_fig; uniform float u_ghost; uniform float u_time;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
void over(inout vec4 dst,vec3 c,float a){dst.rgb=c*a+dst.rgb*(1.-a);dst.a=a+dst.a*(1.-a);}
void main(){
  vec2 f=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y)/u_res*vec2(1252.,1600.);
  vec2 dl=f-u_t;vec2 cp=vec2((u_cs.x*dl.x+u_cs.y*dl.y)/u_s.x,(-u_cs.y*dl.x+u_cs.x*dl.y)/u_s.y);
  vec2 cuv=cp/vec2(1196.,1600.);
  bool inC=cuv.x>=0.&&cuv.y>=0.&&cuv.x<=1.&&cuv.y<=1.;
  vec4 t1=inC?texture2D(u_t1,cuv):vec4(1.,1.,0.,0.);
  vec4 t2=inC?texture2D(u_t2,cuv):vec4(0.);
  vec4 ch=inC?texture2D(u_char,cuv):vec4(1.);
  vec4 ln=inC?texture2D(u_line,cuv):vec4(1.);
  vec2 fuv=f/vec2(1252.,1600.);
  vec4 fi=texture2D(u_final,fuv);
  vec4 o=vec4(vec3(.957,.944,.906)*u_paper,u_paper);
  /* composition ghost */
  float gl=dot(fi.rgb,vec3(.3,.59,.11));over(o,vec3(.62,.6,.56)+gl*.2,fi.a*u_ghost*.16);
  /* scene, revealed like wet paint running down */
  float col=floor(f.x/30.);float xc=fract(f.x/30.)-.5;
  float ext=pow(hash(col+3.),3.)*.17*(1.-smoothstep(.22,.5,abs(xc)));
  float front=u_sc*1.38-.2+ext;float m=smoothstep(0.,.005,front-fuv.y);
  vec3 fc=fi.rgb+exp(-pow((front-fuv.y)*160.,2.))*.35*step(.001,u_sc)*step(u_sc,.999);
  over(o,fc,fi.a*m);
  /* figure layers */
  float fig=u_fig;
  float rt=t1.g*255.;float frev=clamp((u_f*254.-rt+1.)/5.,0.,1.)*step(rt,254.5);
  float wet=frev*(1.-clamp((u_f*254.-rt+1.)/16.,0.,1.));
  over(o,t2.rgb+wet*.18,t2.a*frev*fig);
  float cw=smoothstep(0.,.06,u_c*1.3-(cuv.y*.85+cuv.x*.15));
  over(o,vec3(.04),t1.b*smoothstep(0.,.3,u_f)*(1.-cw)*fig);
  float figA=smoothstep(.2,.8,t1.a);
  over(o,ch.rgb,figA*cw*fig);
  float lt=t1.r*255.;float lr=clamp((u_l*254.-lt+1.)/3.,0.,1.)*step(lt,254.5);
  float dark=clamp((1.-dot(ln.rgb,vec3(.299,.587,.114)))*1.3,0.,1.);
  float tip=lr*(1.-clamp((u_l*254.-lt+1.)/14.,0.,1.))*step(u_l,.999);
  over(o,mix(vec3(.05,.05,.045),vec3(.88,.45,.24),tip),dark*lr*fig);
  gl_FragColor=o;
}`;

export const LIQUID_FRAG = `precision highp float;
uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse;
uniform vec3 u_base; uniform vec3 u_cold; uniform vec3 u_warm; uniform vec3 u_hot; uniform float u_seam;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.02;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/u_resolution;float aspect=u_resolution.x/max(u_resolution.y,1.);
  vec2 p=vec2(uv.x*aspect,uv.y)*1.85+(u_mouse-.5)*.35;float t=u_time*.09;
  vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3-t*.7)));
  vec2 r=vec2(fbm(p+3.2*q+vec2(1.7,9.2)+t*.45),fbm(p+3.2*q+vec2(8.3,2.8)-t*.35));
  float f=fbm(p+3.2*r);
  float depth=smoothstep(.15,.95,f);float heat=smoothstep(.35,1.05,r.x+f*.55);float cool=smoothstep(.2,.85,r.y);
  vec3 col=u_base;
  col=mix(col,u_cold,cool*.72*(1.-uv.y*.35));
  col=mix(col,u_warm,heat*.78*smoothstep(.05,.85,uv.x));
  col=mix(col,u_hot,pow(depth,3.)*.5);
  float seamY=u_seam+.035*sin(uv.x*3.1+t*2.)+.02*(f-.5);
  col+=u_hot*exp(-pow((uv.y-seamY)*34.,2.))*.65*(.35+.65*smoothstep(0.,.6,uv.x));
  col+=vec3(1.)*exp(-pow((uv.y-seamY)*190.,2.))*.12;
  float vig=smoothstep(1.35,.25,length((uv-.5)*vec2(aspect,1.)));col*=mix(.42,1.,vig);
  col+=(hash(gl_FragCoord.xy+fract(u_time)*91.7)-.5)*.045;
  col=max(col,u_base*.85);
  gl_FragColor=vec4(col,1.);
}`;
