/* Shader pieces shared by the hero stage and the menu buttons: the header every
 * program starts with, and the metals (studio chrome, ember) they are cast in. */

export const HEAD = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 px; out vec4 o;
uniform vec2 res; uniform float t, dpr;
const vec3 INK=vec3(.043,.039,.035), EMBER=vec3(.945,.353,.09), AMBER=vec3(1.,.52,.2), CREAM=vec3(1.,.92,.78), TEAL=vec3(.20,.62,.64);
float hash(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float sat(float x){ return clamp(x,0.,1.); }
float bell(float x,float w){ x/=w; return exp(-x*x); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 dither(vec3 c){ return c+(hash(gl_FragCoord.xy)-.5)/170.; }
`;

// ---- shared materials
export const METAL = `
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
// auro-bevel, with its dark pool and cool rim left adjustable.
vec3 ember(vec2 uv,float dist,vec2 inward,float bev,float time,float pool,vec2 touch,float heat){
  float sh=1.-sat(dist/bev), z=sqrt(max(.001,1.-sh*sh));
  vec3 n=normalize(vec3(-inward*sh*.85,z));
  vec2 q=uv+inward*sh*.024;
  q+=vec2(.05*sin(q.y*5.+time),.085*sin(q.x*5.5-time*.8));
  float warm=exp(-pow((q.y-.60)/.34,2.))*(1.-smoothstep(.35,1.1,q.x));
  vec3 c=mix(vec3(1.,.735,.40),vec3(1.,.42,.06),sat(warm*.95+.18));
  c=mix(c,vec3(.93,.25,.03),sat(smoothstep(.55,1.15,q.y)*.75));
  c=mix(c,vec3(1.,.90,.70),bell(length((uv-touch)*vec2(1.,.45)),.22)*heat);
  c=mix(c,vec3(.06,.018,.008),pool*smoothstep(.15,.8,exp(-pow((q.x-.5)/.42,4.)-pow((q.y-.5)/.42,4.))));
  vec3 l=normalize(vec3(-.45,.75,.8));
  c*=1.-.2*sh+.22*sh*dot(n,l);
  c+=vec3(1.,.9,.74)*pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),22.)*sh*.5;
  c+=exp(-dist/1.5)*mix(vec3(.4,.2,.06),vec3(.5,.46,.36),1.-uv.y)*.75;
  return c; }
`;
