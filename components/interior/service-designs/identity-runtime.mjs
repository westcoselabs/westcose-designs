import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { mountArtwork } from "./artwork-runtime.mjs";
import SV from "./identity-patch.json";
export function mountDesign(element) {
  return mountArtwork(element, (WC) => {
    const {
      signal,
      $$,
      clamp,
      lerp,
      reduce,
      listen,
      watch,
      frameRequest,
      cancelFrame,
      onCleanup,
      breakpoints,
      whenReady,
      delay,
    } = WC;
    const A = "/api/proof-media/service-identity-";
    const K = {
      script: { src: A + "script.svg" },
      capGray: { src: A + "cap-gray.webp" },
      capHeather: { src: A + "cap-heather.webp" },
      patLight: { src: A + "pattern-light-tile.svg" },
      patDark: { src: A + "pattern-dark-tile.svg" },
    };
    const imgs = {};
    const loadSrc = (src) =>
      imgs[src] ||
      (imgs[src] = new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = src;
      }));
    const loadLD = (k) => loadSrc(K[k].src);
    const hex = (h) => {
      const n = parseInt(h.slice(1), 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    };
    /* ===== how much of each pixel belongs to a mark (white fills of the flag and patch count as holes) ===== */
    function coverage(key, r, g, b, a) {
      if (key === "flag" || key === "emblem") {
        const mx = Math.max(r, g, b),
          mn = Math.min(r, g, b),
          white = clamp((mn - 0.72) / 0.18) * clamp(1 - (mx - mn) * 6);
        return a * (1 - white);
      }
      return a;
    }
    function raster(key, S, pad) {
      return loadLD(key).then((im) => {
        const c = document.createElement("canvas");
        c.width = c.height = S;
        const x = c.getContext("2d", { willReadFrequently: true });
        const box = S * (1 - 2 * pad),
          k = Math.min(box / im.naturalWidth, box / im.naturalHeight),
          w = im.naturalWidth * k,
          h = im.naturalHeight * k;
        x.drawImage(im, (S - w) / 2, (S - h) / 2, w, h);
        return { c, x, d: x.getImageData(0, 0, S, S).data };
      });
    }
    /* white-on-transparent mask of a mark, for one-colour treatments via CSS mask */
    /* ===== signed distance fields (Felzenszwalb–Huttenlocher EDT), positive inside, in texels ===== */
    const INF = 1e20;
    function edt1(f, n, d, v, z) {
      let k = 0;
      v[0] = 0;
      z[0] = -INF;
      z[1] = INF;
      for (let q = 1; q < n; q++) {
        let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        while (s <= z[k]) {
          k--;
          s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        }
        k++;
        v[k] = q;
        z[k] = s;
        z[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < n; q++) {
        while (z[k + 1] < q) k++;
        d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
      }
    }
    function edt(g, S) {
      const f = new Float64Array(S),
        d = new Float64Array(S),
        v = new Int32Array(S),
        z = new Float64Array(S + 1);
      for (let x = 0; x < S; x++) {
        for (let y = 0; y < S; y++) f[y] = g[y * S + x];
        edt1(f, S, d, v, z);
        for (let y = 0; y < S; y++) g[y * S + x] = d[y];
      }
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) f[x] = g[y * S + x];
        edt1(f, S, d, v, z);
        for (let x = 0; x < S; x++) g[y * S + x] = d[x];
      }
    }
    const sdfs = {};
    function sdf(key, S = 512, pad = 0.1) {
      const id = key + S + pad;
      return (
        sdfs[id] ||
        (sdfs[id] = raster(key, S, pad).then(({ d }) => {
          const N = S * S,
            inside = new Uint8Array(N),
            gi = new Float64Array(N),
            go = new Float64Array(N),
            out = new Float32Array(N);
          for (let i = 0; i < N; i++) {
            inside[i] =
              coverage(key, d[i * 4] / 255, d[i * 4 + 1] / 255, d[i * 4 + 2] / 255, d[i * 4 + 3] / 255) > 0.5
                ? 1
                : 0;
            gi[i] = inside[i] ? INF : 0;
            go[i] = inside[i] ? 0 : INF;
          }
          edt(gi, S);
          edt(go, S);
          for (let i = 0; i < N; i++) out[i] = inside[i] ? Math.sqrt(gi[i]) - 0.5 : -(Math.sqrt(go[i]) - 0.5);
          return out;
        }))
      );
    }
    /* up to four fields packed into the RGBA channels of one texture */
    function packSDF(fields, S, range) {
      const px = new Uint8Array(S * S * 4);
      for (let i = 0; i < S * S; i++)
        for (let c = 0; c < 4; c++)
          px[i * 4 + c] = fields[c] ? Math.round(clamp(0.5 + fields[c][i] / (2 * range)) * 255) : 0;
      return px;
    }

    /* ===== WebGL helpers ===== */
    function makeGL(canvas, frag, opts = {}) {
      const gl = canvas.getContext(
        "webgl",
        Object.assign({ antialias: false, alpha: false, premultipliedAlpha: false }, opts),
      );
      if (!gl) return null;
      onCleanup(() => gl.getExtension("WEBGL_lose_context")?.loseContext());
      const sh = (t, s) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o));
        return o;
      };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(pr);
      gl.useProgram(pr);
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const u = {};
      const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const info = gl.getActiveUniform(pr, i);
        u[info.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(pr, info.name);
      }
      return { gl, u, pr };
    }
    /* full-screen shader that only runs while its canvas is on screen */
    function shaderLoop(canvas, frag, { scale = 0.5, setUniforms, init } = {}) {
      const G = makeGL(canvas, frag);
      if (!G) return;
      const { gl, u } = G;
      let vis = false,
        raf = 0;
      const t0 = performance.now();
      const size = () => {
        const s = Math.min(devicePixelRatio, 1.5) * scale;
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * s));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * s));
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      size();
      listen(window, "resize", size);
      init?.(gl, u);
      const frame = () => {
        gl.uniform2f(u.u_resolution, canvas.width, canvas.height);
        gl.uniform1f(u.u_time, reduce ? 6 : (performance.now() - t0) / 1000);
        setUniforms?.(gl, u, canvas);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (vis && !reduce) raf = frameRequest(frame);
      };
      watch(IntersectionObserver, ([en]) => {
        vis = en.isIntersecting;
        cancelFrame(raf);
        if (vis) frame();
      }).observe(canvas);
      return G;
    }

    /* ===== shape shaders: the marks as live material (design/mercury-shape.glsl, design/aurora-shape.glsl) ===== */
    const SHAPE_HEAD = `precision highp float;
uniform vec2 u_res; uniform float u_dpr; uniform sampler2D u_sdf; uniform vec4 u_w; uniform vec3 u_box;
uniform float u_range; uniform float u_texN; uniform float u_time; uniform float u_melt;
uniform vec2 u_mouse; uniform vec4 u_rip; uniform vec3 u_c1; uniform vec3 u_c2; uniform vec3 u_c3; uniform vec3 u_c4;
uniform vec3 u_ink; uniform vec3 u_bg; uniform float u_flat; uniform float u_fill; uniform float u_glow;
float sdT(vec2 b){vec2 t=vec2(b.x,1.-b.y);if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)return -u_range;return (dot(texture2D(u_sdf,t),u_w)-.5)*2.*u_range;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 boxUV(vec2 p){return (p-(u_box.xy-u_box.z*.5))/u_box.z;}
float meltAt(vec2 b,float t){return u_melt*(sin(b.x*23.+t*3.)*sin(b.y*19.-t*2.4)+.6*sin((b.x+b.y)*31.-t*4.))*u_range*.32;}
`;
    const MERC_FRAG =
      SHAPE_HEAD +
      `
float field(vec2 p,float t){vec2 q=p*1.8;vec2 acc=vec2(0.);
  for(int i=0;i<4;i++){float fi=float(i)+2.;q+=.48*sin(length(q)*1.4*fi-t+acc)/fi;acc.x+=cos(fi+acc.y*.7+q.x*1.6+t);acc.y+=sin(q.y*(fi+.5)+acc.x+t);}
  float ph=length(q+acc.yx*.25)*1.6;return clamp(.5+.5*sin(ph)+.16*sin(ph*2.3+1.7),0.,1.);}
vec3 pal(float v){float x=clamp(v,0.,1.)*3.;float s=min(floor(x),2.);float t=x-s;t=t*t*(3.-2.*t);
  if(s>=2.)return mix(u_c3,u_c4,t);if(s>=1.)return mix(u_c2,u_c3,t);return mix(u_c1,u_c2,t);}
void main(){
  vec2 p=gl_FragCoord.xy;float t=u_time*.45;
  vec2 rv=p-u_rip.xy;float rd=length(rv);
  float wave=u_rip.w*sin(rd/(16.*u_dpr)-u_rip.z*11.)*exp(-u_rip.z*1.7)*exp(-rd/(260.*u_dpr))*smoothstep(u_rip.z*900.*u_dpr+40.,u_rip.z*900.*u_dpr-120.,rd);
  vec2 q=p+(rd>.5?rv/rd:vec2(0.))*wave*16.*u_dpr;
  vec2 b=boxUV(q);float k=u_box.z/u_texN;
  float d=sdT(b)+meltAt(b,t);float dpx=d*k;
  vec2 uv=p/u_res;vec2 sp=(uv-.5)*2.;sp.x*=u_res.x/u_res.y;
  vec2 mo=(u_mouse/u_res-.5)*2.;
  float sh=sdT(b+vec2(-mo.x*.012,-.028))*k;
  vec3 bg=u_bg*(1.-smoothstep(-46.*u_dpr,8.*u_dpr,sh)*.55*(1.-u_flat));
  float near=exp(-max(-dpx,0.)/(70.*u_dpr))*(1.-u_flat)*u_glow;
  if(near>.02)bg+=pal(field(sp*.6,t*.6))*.07*near;
  if(dpx<-1.5||u_fill<.001){gl_FragColor=vec4(bg+(hash(p+fract(u_time)*91.7)-.5)*.03,1.);return;}
  float e=1.6/u_texN;
  vec2 g=vec2(sdT(b+vec2(e,0.))-sdT(b-vec2(e,0.)),sdT(b+vec2(0.,e))-sdT(b-vec2(0.,e)));
  float gl=length(g);vec2 inward=gl>1e-4?g/gl:vec2(0.);
  float reach=max(u_box.z*.034,1.);float depth=max(dpx,0.);
  float lat=exp(-depth/reach)*.985;
  vec3 N=normalize(vec3(-inward*lat,sqrt(max(1.-lat*lat,0.))));
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  float v=field(sp*.85+R.xy*.62+mo*.28,t);
  float rim=1.-smoothstep(0.,reach*.45,depth);v=mix(v,1.,rim*rim*.55);
  vec3 merc=pal(v);
  vec3 L=normalize(vec3(mo.x*1.2,mo.y*1.2,1.));
  merc+=pow(max(dot(reflect(-L,N),vec3(0.,0.,1.)),0.),42.)*.55;
  merc+=pow(1.-N.z,2.)*.08;
  vec3 inC=mix(merc,u_ink,u_flat);
  float a=smoothstep(-1.,1.,dpx)*u_fill;
  vec3 col=mix(bg,inC,a);
  col+=(hash(p+fract(u_time)*91.7)-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`;
    const PAL = {
      chrome: ["#07080a", "#2b3331", "#aab3ae", "#f6f1e6"],
      pantone: ["#081419", "#2f6476", "#9dc6d4", "#f1fbfd"],
      flag: ["#001417", "#0d6b7a", "#3bdcff", "#d9f7ff"],
      maroon: ["#120403", "#541710", "#b04a35", "#ffe1d3"],
      gold: ["#140f06", "#5e4519", "#c9a24a", "#fff1c9"],
      warm: ["#0b0c0c", "#3b2016", "#e18453", "#ffe6d6"],
      aurora: ["#141a18", "#1b6b5a", "#e18453", "#3a5f7a"],
    };
    /* forms: up to four LD keys, morphed through their distance fields */
    function shape(
      canvas,
      {
        frag = MERC_FRAG,
        forms = ["script"],
        box,
        S = 512,
        range = 24,
        pad = 0.1,
        palette = "chrome",
        bg = "#0b0c0c",
        glow = 1,
        fill = 1,
        scale = 1,
        pointer = canvas.closest("section"),
        ripple = true,
      } = {},
    ) {
      const G = makeGL(canvas, frag);
      if (!G) return null;
      const { gl, u } = G,
        n = forms.length;
      const st = {
        f: 0,
        melt: 0,
        flat: 0,
        fill,
        glow,
        ink: hex("#0c0c0b"),
        tink: hex("#0c0c0b"),
        bg: hex(bg),
        tbg: hex(bg),
        c: PAL[palette].map(hex),
        tc: PAL[palette].map(hex),
        mx: 0,
        my: 0,
        tmx: 0,
        tmy: 0,
        rip: [0, 0, 9, 0],
        ready: false,
      };
      const ease3 = (a, b, k) => a.forEach((v, j) => (a[j] = v + (b[j] - v) * k));
      let dpr = 1,
        raf = 0,
        vis = false,
        q = 1,
        slow = 0,
        lastT = 0;
      const t0 = performance.now();
      const size = () => {
        dpr = Math.min(devicePixelRatio || 1, 1.6) * scale * q;
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      /* adaptive resolution: drop the render scale while frames run long */
      const adapt = (now) => {
        const dt = now - lastT;
        lastT = now;
        if (dt > 0 && dt < 500) {
          slow = dt > 32 ? slow + 1 : Math.max(0, slow - 1);
          if (slow > 20 && q > 0.4) {
            q = Math.max(0.4, q * 0.78);
            slow = 0;
            size();
          }
        }
      };
      size();
      listen(window, "resize", size);
      st.tmx = st.mx = canvas.width * 0.5;
      st.tmy = st.my = canvas.height * 0.5;
      Promise.all(forms.map((k) => sdf(k, S, pad))).then((fs) => {
        if (signal.aborted) return;
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, packSDF(fs, S, range));
        st.ready = true;
        canvas.classList.add("is-rendered");
        if (vis) {
          cancelFrame(raf);
          raf = frameRequest(frame);
        }
      });
      if (pointer) {
        pointer.addEventListener("pointermove", (e) => {
          const r = canvas.getBoundingClientRect();
          st.tmx = (e.clientX - r.left) * dpr;
          st.tmy = (r.bottom - e.clientY) * dpr;
        });
        if (ripple)
          pointer.addEventListener("pointerdown", (e) => {
            if (e.target.closest("a,button,input,label")) return;
            api.ripple(e.clientX, e.clientY);
          });
      }
      const circ = (a, b) => {
        const d = Math.abs((((a - b) % n) + n) % n);
        return Math.min(d, n - d);
      };
      function frame(now) {
        const t = (now - t0) / 1000;
        adapt(now);
        st.mx += (st.tmx - st.mx) * 0.06;
        st.my += (st.tmy - st.my) * 0.06;
        const k = reduce ? 1 : 0.06;
        st.c.forEach((c, i) => ease3(c, st.tc[i], k));
        ease3(st.ink, st.tink, k);
        ease3(st.bg, st.tbg, k);
        st.rip[2] += 1 / 60;
        const w = [0, 0, 0, 0];
        for (let i = 0; i < n; i++) w[i] = Math.max(0, 1 - circ(st.f, i));
        const fr = ((st.f % 1) + 1) % 1,
          melt = Math.sin(Math.PI * fr) * 0.9 + st.melt;
        const b = box(canvas.clientWidth, canvas.clientHeight);
        gl.uniform2f(u.u_res, canvas.width, canvas.height);
        gl.uniform1f(u.u_dpr, dpr);
        gl.uniform1i(u.u_sdf, 0);
        gl.uniform4f(u.u_w, w[0], w[1], w[2], w[3]);
        gl.uniform3f(u.u_box, b.x * dpr, canvas.height - b.y * dpr, b.s * dpr);
        gl.uniform1f(u.u_range, range);
        gl.uniform1f(u.u_texN, S);
        gl.uniform1f(u.u_time, reduce ? 4 : t);
        gl.uniform1f(u.u_melt, reduce ? 0 : melt);
        gl.uniform2f(u.u_mouse, st.mx, st.my);
        gl.uniform4f(u.u_rip, st.rip[0], st.rip[1], st.rip[2], st.rip[3]);
        ["u_c1", "u_c2", "u_c3", "u_c4"].forEach((k, i) => u[k] && gl.uniform3fv(u[k], st.c[i]));
        if (u.u_ink) gl.uniform3fv(u.u_ink, st.ink);
        gl.uniform3fv(u.u_bg, st.bg);
        if (u.u_flat) gl.uniform1f(u.u_flat, st.flat);
        gl.uniform1f(u.u_fill, st.fill);
        gl.uniform1f(u.u_glow, st.glow);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (vis && !reduce) raf = frameRequest(frame);
      }
      watch(IntersectionObserver, ([en]) => {
        vis = en.isIntersecting;
        cancelFrame(raf);
        if (vis && st.ready) raf = frameRequest(frame);
      }).observe(canvas);
      const api = {
        st,
        forms,
        go(i, dur = 1.4) {
          let tgt = i;
          const d = tgt - st.f;
          if (d > n / 2) tgt -= n;
          if (d < -n / 2) tgt += n;
          return gsap.to(st, {
            f: tgt,
            duration: reduce ? 0 : dur,
            ease: "power2.inOut",
            onComplete: () => {
              st.f = ((st.f % n) + n) % n;
            },
          });
        },
        palette(name) {
          st.tc = PAL[name].map(hex);
        },
        treat({ flat, ink, bg }) {
          if (flat != null) gsap.to(st, { flat, duration: reduce ? 0 : 0.8, ease: "power2.inOut" });
          if (ink) st.tink = hex(ink);
          if (bg) st.tbg = hex(bg);
        },
        ripple(cx, cy, amp = 1) {
          const r = canvas.getBoundingClientRect();
          st.rip = [(cx - r.left) * dpr, (r.bottom - cy) * dpr, 0, amp];
        },
        redraw() {
          if (st.ready) frameRequest(frame);
        },
      };
      return api;
    }

    /* screen references sampled from the kit files — print colors are set with the printer */
    const COL = {
      ink: "#231f20",
      black: "#000000",
      white: "#ffffff",
      gold: "#d5a75a",
      ring: "#ce8d2b",
      grey: "#9d9d9d",
      heather: "#4e5253",
    };

    /* ===== contrast (WCAG relative luminance) ===== */
    const lum = (h) => {
      const [r, g, b] = hex(h).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a, b) => {
      const x = lum(a),
        y = lum(b);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
    const verdict = (r) =>
      r >= 4.5
        ? { k: "ok", t: "Stays legible" }
        : r >= 3
          ? { k: "weak", t: "Weak at a distance" }
          : { k: "bad", t: "Disappears" };

    /* ===== the two cap proofs, plus each one recolored with the other script for comparison =====
   Hats 2022-05.jpg = grey crown, black script · Hats 2022-07.jpg = dark heather crown, white script.
   Boxes are the script's area in the 1400 px exports; only pixels of the puff script are changed, so the 3D shading survives. */
    const ss = (a, b, v) => {
      const t = clamp((v - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    let capP = null;
    function capVariants() {
      if (capP) return capP;
      const make = (im, box, fn) => {
        const c = document.createElement("canvas");
        c.width = im.naturalWidth;
        c.height = im.naturalHeight;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(im, 0, 0);
        const s = c.width / 1400,
          [bx, by, bw, bh] = box.map((v) => Math.round(v * s));
        // the studio-white backdrop, flood-filled from the corner, is never recolored (the letters sit inside the crown)
        const all = x.getImageData(0, 0, c.width, c.height).data,
          CW = c.width,
          CH = c.height,
          bg = new Uint8Array(CW * CH),
          stack = [0];
        const white = (j) => all[j * 4] > 244 && all[j * 4 + 1] > 244 && all[j * 4 + 2] > 244;
        while (stack.length) {
          const j = stack.pop();
          if (bg[j] || !white(j)) continue;
          bg[j] = 1;
          const px = j % CW,
            py = (j / CW) | 0;
          if (px > 0) stack.push(j - 1);
          if (px < CW - 1) stack.push(j + 1);
          if (py > 0) stack.push(j - CW);
          if (py < CH - 1) stack.push(j + CW);
        }
        const id = x.getImageData(bx, by, bw, bh),
          d = id.data,
          F = 26 * s;
        for (let i = 0; i < d.length; i += 4) {
          const px = (i >> 2) % bw,
            py = ((i >> 2) / bw) | 0;
          if (bg[(by + py) * CW + bx + px]) continue;
          const edge = clamp(Math.min(px, bw - px, py, bh - py) / F);
          const r = d[i] / 255,
            g = d[i + 1] / 255,
            b = d[i + 2] / 255,
            L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          const [m, v] = fn(L),
            k = m * edge;
          d[i] = (r + (v - r) * k) * 255;
          d[i + 1] = (g + (v - g) * k) * 255;
          d[i + 2] = (b + (v * 1.01 - b) * k) * 255;
        }
        x.putImageData(id, bx, by);
        x.fillStyle = "#fff";
        x.fillRect(c.width * 0.45, c.height * 0.93, c.width * 0.55, c.height * 0.07); // the proof's "COLOR:" caption no longer applies
        return c.toDataURL("image/webp", 0.9);
      };
      return (capP = Promise.all([loadSrc(K.capGray.src), loadSrc(K.capHeather.src)]).then(([g, h]) => ({
        grayBlack: A + "cap-gray.webp",
        heatherWhite: A + "cap-heather.webp",
        grayWhite: make(g, [322, 440, 596, 352], (L) => [ss(0.47, 0.27, L), clamp(0.84 + (L - 0.14) * 1.15)]),
        heatherBlack: make(h, [350, 552, 560, 316], (L) => [ss(0.56, 0.8, L), clamp(0.07 + (L - 0.72) * 0.42)]),
      })));
    }
    const CAP = {
      grey: {
        crown: COL.grey,
        name: "Grey crown",
        proof: "grayBlack",
        wrong: "grayWhite",
        right: "black",
        file: "Website/Hats 2022/Hats 2022-05.jpg",
        label: "COLOR: Grey / Black",
      },
      heather: {
        crown: COL.heather,
        name: "Dark heather crown",
        proof: "heatherWhite",
        wrong: "heatherBlack",
        right: "white",
        file: "Website/Hats 2022/Hats 2022-07.jpg",
        label: "COLOR: Heather Grey / White",
      },
    };

    /* ===== the emblem as applied: Website/Summer 2024/SummerFall Hats 2024-0n.webp (patch on five crowns) ===== */
    const PATCH_CAPS = [
      { f: "patch-cap-02.webp", crown: "Black", c: "#1b1b1c" },
      { f: "patch-cap-03.webp", crown: "Heather charcoal", c: "#55565c" },
      { f: "patch-cap-04.webp", crown: "Heather gray / tan", c: "#a3a3a1" },
      { f: "patch-cap-05.webp", crown: "Heather gray / white", c: "#46484a" },
      { f: "patch-cap-01.webp", crown: "Khaki · heather charcoal", c: "#b49c7c" },
    ];

    /* ===== the repeat — measured from the swatch inside each pattern file (units = Illustrator points) =====
   rows every 36; row B is shifted half a tile so the script in row A sits over the monogram in row B */
    const PAT = {
      dark: {
        key: "patDark",
        file: "Logos/svg/pattern-02.svg",
        w: 144,
        h: 144,
        ground: "#efebe2",
        ink: COL.ink,
        guide: "#b8892f",
        a: { script: 59.5, mono: 131 },
        b: { mono: 59, script: 131.5 },
        label: "Dark artwork · light ground",
      },
      light: {
        key: "patLight",
        file: "Logos/svg/pattern-01.svg",
        w: 136,
        h: 144,
        ground: "#151515",
        ink: "#fff",
        guide: "#d5a75a",
        a: { script: 55.5, mono: 126.6 },
        b: { mono: 58.6, script: 123.5 },
        label: "Light artwork · dark ground",
      },
    };
    /* canvas view of a repeat: zoom 0 = close crop on one script + monogram, 1 = the full repeat */
    function patternView(canvas, { kind = "dark", close = 128, far = 720, guides = true, labels = true } = {}) {
      const x = canvas.getContext("2d"),
        R = 8;
      let P = PAT[kind],
        pat = null,
        dpr = 1;
      const st = { zoom: 0, guides: 0, cx: 0, cy: 0 };
      const tiles = {};
      const load = (k) =>
        tiles[k] ||
        (tiles[k] = loadSrc(K[PAT[k].key].src).then((im) => {
          const c = document.createElement("canvas");
          c.width = PAT[k].w * R;
          c.height = PAT[k].h * R;
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          return c;
        }));
      const size = () => {
        dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
        draw();
      };
      function draw() {
        const W = canvas.width,
          H = canvas.height;
        if (!W || !H) return;
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.fillStyle = P.ground;
        x.fillRect(0, 0, W, H);
        if (!pat) return;
        const z = st.zoom,
          e = z * z * (3 - 2 * z),
          across = close * Math.pow(far / close, e),
          s = W / across;
        // drift the centre from the close-crop pair (row A script + row B monogram) to a tile corner
        const cx = lerp(P.a.script, P.w * 0.5, e),
          cy = lerp(18, P.h * 0.5, e);
        const ox = W / 2 - cx * s,
          oy = H / 2 - cy * s;
        pat.setTransform(new DOMMatrix([s / R, 0, 0, s / R, ox, oy]));
        x.fillStyle = pat;
        x.fillRect(0, 0, W, H);
        const g = st.guides;
        if (!guides || g <= 0) return;
        x.save();
        x.globalAlpha = g;
        x.strokeStyle = P.guide;
        x.fillStyle = P.guide;
        const U = (u, v) => [ox + u * s, oy + v * s],
          lw = Math.max(1, 1.4 * dpr);
        const c0 = Math.floor(-ox / s / P.w) - 1,
          c1 = Math.ceil((W - ox) / s / P.w) + 1,
          r0 = Math.floor(-oy / s / 36) - 1,
          r1 = Math.ceil((H - oy) / s / 36) + 1;
        // row centre lines
        x.lineWidth = lw;
        x.setLineDash([6 * dpr, 6 * dpr]);
        for (let r = r0; r <= r1; r++) {
          const [, y] = U(0, r * 36);
          x.beginPath();
          x.moveTo(0, y);
          x.lineTo(W, y);
          x.stroke();
        }
        // the column where script (row A) meets monogram (row B)
        x.setLineDash([]);
        x.lineWidth = lw * 1.4;
        for (let c = c0; c <= c1; c++) {
          const [cx2] = U(c * P.w + (P.a.script + P.b.mono) / 2, 0);
          x.globalAlpha = g * 0.55;
          x.beginPath();
          x.moveTo(cx2, 0);
          x.lineTo(cx2, H);
          x.stroke();
        }
        // one tile outline
        x.globalAlpha = g;
        x.lineWidth = lw * 1.6;
        const [tx, ty] = U(0, -18);
        x.strokeRect(tx, ty, P.w * s, P.h * s);
        if (labels) {
          x.font = `600 ${Math.round(10.5 * dpr)}px "JetBrains Mono", monospace`;
          x.textBaseline = "bottom";
          const tag = (t, px, py) => {
            const m = x.measureText(t).width + 12 * dpr;
            x.fillStyle = P.guide;
            x.fillRect(px, py - 18 * dpr, m, 18 * dpr);
            x.fillStyle = P.ground;
            x.fillText(t, px + 6 * dpr, py - 4 * dpr);
          };
          tag(`ONE TILE · ${P.w} × ${P.h}`, tx + 4 * dpr, ty - 4 * dpr);
          const [ax, ay] = U(P.w * 0.5, 0),
            [bx, by] = U(P.w * 0.5, 36);
          if (s * 36 > 34 * dpr) {
            tag("ROW A · SCRIPT — MONOGRAM", ax + 8 * dpr, ay - 6 * dpr);
            tag("ROW B · SHIFTED ½ TILE", bx + 8 * dpr, by - 6 * dpr);
          }
        }
        x.restore();
      }
      function setPattern(k) {
        P = PAT[k];
        return load(k).then((c) => {
          pat = x.createPattern(c, "repeat");
          draw();
        });
      }
      setPattern(kind);
      size();
      listen(window, "resize", size);
      return {
        st,
        draw,
        setPattern,
        get kind() {
          return P === PAT.dark ? "dark" : "light";
        },
        size,
      };
    }

    function inlineSVG(key, ns, attrs = "") {
      return (SV[key] || "")
        .replace(/\bst(\d+)\b/g, ns + "$1")
        .replace(/ id="[^"]*"/g, "")
        .replace(/ data-name="[^"]*"/g, "")
        .replace("<svg ", `<svg ${attrs} `);
    }

    /* ===== shared copy: where it goes first, the package, the handoff ===== */
    const PLACES = [
      { t: "Cap crown", s: "Headwear", on: true, d: "cap" },
      { t: "Patch", s: "Emblem", on: true, d: "patch" },
      { t: "All-over repeat", s: "Pattern", on: true, d: "pattern" },
      { t: "Website header", s: "Screen", on: false, d: "web" },
      { t: "Tee chest & back", s: "Apparel", on: false, d: "tee" },
      { t: "Social avatar", s: "Screen", on: false, d: "social" },
      { t: "Signs & print", s: "Print", on: false, d: "print" },
    ];
    const PACKAGE = [
      {
        n: "01",
        t: "Logo family",
        d: "Primary, horizontal and vertical signatures, compact emblem options, black, white, reversed and agreed color variants.",
      },
      {
        n: "02",
        t: "Visual system",
        d: "Complementary palettes, type specifications, repeat patterns and practical guidance on scale, spacing and background choice.",
      },
      {
        n: "03",
        t: "Applications",
        d: "Mockups of the agreed placements, so you can see which assets to use.",
      },
      {
        n: "04",
        t: "File handoff",
        d: "Organized editable sources, print vectors and PDFs, and clearly named screen exports.",
      },
    ];
    /* example handoff structure — file names illustrate the organization; each kit's names are set in the handoff */
    const TREE = [
      {
        d: "01 Logo family",
        f: [
          { id: "script-ai", n: "WestCose-Script_Black.ai", k: "Editable vector" },
          { id: "white-png", n: "WestCose-Script_White.png", k: "Reversed" },
          { id: "mono-ai", n: "WC-Monogram_Black+Gold.ai", k: "Compact" },
          { id: "patch-ai", n: "WestCose-Patch.ai", k: "Emblem" },
          { id: "stacked", n: "Stacked lockup", k: "If needed", open: true },
        ],
      },
      {
        d: "02 Visual system",
        f: [
          { id: "palette", n: "Palette.pdf", k: "Screen + print refs" },
          { id: "type", n: "Type-spec.pdf", k: "If needed", open: true },
          { id: "pattern", n: "Repeat_Light+Dark.svg", k: "Tiles" },
        ],
      },
      {
        d: "03 Applications",
        f: [
          { id: "caps", n: "Cap-proofs.pdf", k: "Placement" },
          { id: "patchmock", n: "Patch-placement.pdf", k: "Placement" },
        ],
      },
      {
        d: "04 Print",
        f: [
          { id: "print-pdf", n: "WestCose-Script_Black_print.pdf", k: "Vector PDF" },
          { id: "patch-pdf", n: "WestCose-Patch_print.pdf", k: "Vector PDF" },
        ],
      },
      {
        d: "05 Screen",
        f: [
          { id: "web-svg", n: "westcose-script-white.svg", k: "Site header" },
          { id: "favicon", n: "wc-monogram.svg", k: "Icon" },
          { id: "avatar", n: "wc-monogram_avatar.png", k: "Avatar" },
        ],
      },
    ];
    const DEST = {
      printer: {
        t: "Printer",
        s: "Flyers, signs, cards",
        hit: ["print-pdf", "palette"],
        why: "Vector PDF + the palette sheet — the printer sets final CMYK or Pantone.",
      },
      maker: {
        t: "Cap & patch maker",
        s: "Embroidery, woven",
        hit: ["script-ai", "white-png", "patch-ai", "caps"],
        why: "Editable vectors to digitize, plus the cap proofs showing which script goes on which crown.",
      },
      web: {
        t: "Website",
        s: "Header, favicon",
        hit: ["web-svg", "favicon"],
        why: "Screen exports: the reversed script for a dark header, the monogram for the browser tab.",
      },
      social: {
        t: "Social",
        s: "Avatar, posts",
        hit: ["avatar", "pattern"],
        why: "The monogram sized for a round avatar, and the repeat for post backgrounds.",
      },
    };
    function treeHTML(cls = "ftree") {
      return (
        `<div class="${cls}">` +
        TREE.map(
          (g) =>
            `<div class="fd"><span class="dn">▸ ${g.d}</span>${g.f.map((f) => `<span class="ff${f.open ? " open" : ""}" data-f="${f.id}"><b>${f.n}</b><i>${f.k}</i></span>`).join("")}</div>`,
        ).join("") +
        "</div>"
      );
    }
    function finder(root, { tree, out, onPick } = {}) {
      const btns = $$("[data-dest]", root),
        files = $$("[data-f]", tree || root);
      const pick = (k) => {
        btns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.dest === k));
        const D = DEST[k];
        files.forEach((f) => f.classList.toggle("hit", D.hit.includes(f.dataset.f)));
        if (out) out.textContent = D.why;
        onPick?.(k, D);
      };
      btns.forEach((b) => b.addEventListener("click", () => pick(b.dataset.dest)));
      return pick;
    }

    /* ===== small helpers ===== */
    const onceVisible = (el, fn, rootMargin = "0px 0px -15% 0px") => {
      const io = watch(
        IntersectionObserver,
        ([e]) => {
          if (e.isIntersecting) {
            io.disconnect();
            fn();
          }
        },
        { rootMargin },
      );
      io.observe(el);
    };

    Object.assign(WC, {
      shape,
      shaderLoop,
      hex,
      COL,
      contrast,
      verdict,
      capVariants,
      CAP,
      PATCH_CAPS,
      patternView,
      inlineSVG,
      PLACES,
      PACKAGE,
      DEST,
      treeHTML,
      finder,
      onceVisible,
      A,
    });

    (() => {
      "use strict";
      const {
        $,
        $$,
        clamp,
        reduce,
        COL,
        contrast,
        verdict,
        capVariants,
        CAP,
        PATCH_CAPS,
        patternView,
        PLACES,
        PACKAGE,
        DEST,
        treeHTML,
        finder,
        inlineSVG,
        A,
      } = WC;
      WC.loupe();
      WC.magnets(".cta .btn, .hero-copy .btn");
      WC.heroIntro($(".hero-copy"));

      /* ===== cover — the horizontal script in live gold foil (design/mercury-shape.glsl optics) ===== */
      WC.shape($("#foil"), {
        forms: ["script"],
        box: (w, h) => ({ x: w / 2, y: h / 2, s: Math.min(w, h) }),
        palette: "gold",
        bg: "#000000",
        glow: 0.3,
        S: 1024,
        range: 18,
        pad: 0.05,
        pointer: $(".bk-pin"),
      });

      /* ===== p.01 — the first places ===== */
      const REF = { cap: "→ pp. 02–03", patch: "→ pp. 04–05", pattern: "→ pp. 06–07" };
      $("#places").innerHTML = PLACES.map(
        (p) =>
          `<li><button type="button" aria-pressed="${p.on}"><span class="bx"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L21 4"/></svg></span><span class="t">${p.t}</span><span class="s${REF[p.d] ? " ref" : ""}">${REF[p.d] || p.s}</span></button></li>`,
      ).join("");
      $$("#places button").forEach((button) =>
        button.addEventListener("click", () =>
          button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true")),
        ),
      );

      /* ===== p.02 — contrast of each script on each crown ===== */
      (function ctab() {
        const crowns = [
            ["Grey crown", COL.grey],
            ["Dark heather", COL.heather],
          ],
          scripts = [
            ["Black script", COL.black],
            ["White script", COL.white],
          ];
        $("#ctab").innerHTML =
          `<tr><th>Crown</th>${scripts.map((s) => `<th>${s[0]}</th>`).join("")}</tr>` +
          crowns
            .map(
              ([n, c]) =>
                `<tr><td><span class="sw" style="background:${c}"></span>${n}</td>${scripts
                  .map(([, s]) => {
                    const r = contrast(c, s),
                      v = verdict(r);
                    return `<td class="r ${v.k}">${r.toFixed(1)}:1 ${v.k === "ok" ? "✓" : "✕"}</td>`;
                  })
                  .join("")}</tr>`,
            )
            .join("");
      })();

      /* ===== a paper pull-tab: drag (or arrow keys) along its track ===== */
      function pullTab(track, tab, onChange, { snap = true, start = 0 } = {}) {
        const st = { p: start };
        const place = () => {
          tab.style.left = `${st.p * (track.clientWidth - tab.offsetWidth)}px`;
          track.setAttribute("aria-valuenow", clamp(st.p).toFixed(2));
          onChange(st.p);
        };
        const from = (e) => {
          const r = track.getBoundingClientRect(),
            w = r.width * (1 - tab.offsetWidth / track.clientWidth);
          return clamp((e.clientX - r.left - (r.width * (tab.offsetWidth / track.clientWidth)) / 2) / w);
        };
        let drag = false;
        track.addEventListener("pointerdown", (e) => {
          drag = true;
          track.setPointerCapture(e.pointerId);
          gsap.killTweensOf(st);
          st.p = from(e);
          place();
        });
        track.addEventListener("pointermove", (e) => {
          if (!drag) return;
          gsap.killTweensOf(st);
          st.p = from(e);
          place();
        });
        const up = () => {
          if (!drag) return;
          drag = false;
          if (snap) gsap.to(st, { p: Math.round(st.p), duration: 0.6, ease: "back.out(1.6)", onUpdate: place });
        };
        track.addEventListener("pointerup", up);
        track.addEventListener("pointercancel", up);
        track.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            gsap.killTweensOf(st);
            gsap.to(st, {
              p: e.key === "ArrowRight" ? 1 : 0,
              duration: 0.7,
              ease: "power2.inOut",
              onUpdate: place,
            });
          }
        });
        listen(window, "resize", place);
        frameRequest(place);
        return {
          st,
          place,
          to: (p, d = 1) => gsap.to(st, { p, duration: d, ease: "power2.inOut", onUpdate: place }),
        };
      }

      /* ===== p.03 — the cap pops up; the pull-tab flips it from crown to crown ===== */
      (function cap() {
        const N = 9,
          slats = $("#slats");
        slats.innerHTML = Array.from(
          { length: N },
          (_, i) => `<span class="sl" style="--i:${i}"><i class="fa"></i><i class="fb"></i></span>`,
        ).join("");
        const sl = $$(".sl", slats),
          stamp = $("#pstamp"),
          capt = $("#pcapt"),
          lab = $("#capLab"),
          swap = $("#swap");
        let V = { grayBlack: A + "cap-gray.webp", heatherWhite: A + "cap-heather.webp" },
          wrong = false,
          p = 0;
        const imgs = () => {
          slats.style.setProperty("--a", `url("${wrong ? V.grayWhite || V.grayBlack : V.grayBlack}")`);
          slats.style.setProperty("--b", `url("${wrong ? V.heatherBlack || V.heatherWhite : V.heatherWhite}")`);
        };
        const label = () => {
          const crown = p > 0.5 ? CAP.heather : CAP.grey,
            scr = wrong ? (crown.right === "black" ? "white" : "black") : crown.right;
          const r = contrast(crown.crown, scr === "black" ? COL.black : COL.white),
            v = verdict(r);
          stamp.textContent = (wrong ? "✕ " : "✓ ") + `${scr} script · ${r.toFixed(1)}:1`;
          stamp.classList.toggle("bad", wrong);
          capt.textContent = wrong ? "Recolored from the proof for comparison" : crown.file.split("/").pop();
          lab.innerHTML = `<b>${crown.name}</b> · ${scr} script — ${v.t.toLowerCase()}`;
        };
        const flip = (q) => {
          p = q;
          sl.forEach((s, i) => {
            const k = clamp(q * 1.5 - i * (0.5 / (N - 1)));
            s.style.setProperty("--r", (k * k * (3 - 2 * k) * 180).toFixed(1));
          });
          label();
        };
        imgs();
        label();
        const tab = pullTab($("#capTrack"), $("#capTab"), flip);
        swap.addEventListener("click", () => {
          wrong = !wrong;
          swap.setAttribute("aria-pressed", wrong);
          imgs();
          label();
        });
        capVariants().then((v) => {
          V = v;
          imgs();
        });
        WC.capTab = tab;
      })();

      /* ===== p.04 — the monogram's 30° construction, measured from W.svg ===== */
      (function grid() {
        const svg = $("#monoGrid"),
          X = 24.054,
          Y = 27.77,
          t = Math.tan(Math.PI / 6);
        let g = '<g class="grid">';
        for (let k = 0; k <= 20; k++) g += `<line x1="${k * X}" y1="0" x2="${k * X}" y2="500"/>`;
        for (let m = -18; m <= 36; m++) {
          g += `<line x1="0" y1="${m * Y}" x2="481.09" y2="${m * Y + 481.09 * t}"/><line x1="0" y1="${m * Y}" x2="481.09" y2="${m * Y - 481.09 * t}"/>`;
        }
        g += "</g>";
        const hex = "240.55,0 481.09,138.89 481.09,361.11 240.55,500 0,361.11 0,138.89";
        svg.innerHTML = `<defs><clipPath id="hexClip"><polygon points="${hex}"/></clipPath></defs><g clip-path="url(#hexClip)">${g}</g><polygon class="hex" points="${hex}"/><text x="250" y="-12">30° grid · module 24 units</text>`;
        const poly = $(".hex", svg),
          L = 1660;
        poly.style.strokeDasharray = L;
        poly.style.strokeDashoffset = L;
        WC.drawGrid = () => {
          gsap.to(poly, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" });
          gsap.fromTo($(".grid", svg), { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 0.4 });
        };
      })();

      /* ===== p.05 — the patch as a volvelle: the name ring spins and always registers back ===== */
      (function volvelle() {
        const vv = $("#vv"),
          base = $("#vvBase"),
          ring = $("#vvRing");
        base.innerHTML = inlineSVG("patchBase", "pb", 'aria-hidden="true"');
        ring.innerHTML = inlineSVG("patchRing", "pr", 'aria-hidden="true"');
        const mono = $("svg path", base);
        $$("#mopts .mopt").forEach((b) =>
          b.addEventListener("click", () => {
            $$("#mopts .mopt").forEach((x) => x.setAttribute("aria-pressed", x === b));
            mono.style.fill = b.dataset.c;
            gsap.fromTo(
              mono,
              { scale: 0.86, transformOrigin: "50% 50%" },
              { scale: 1, duration: 0.7, ease: "elastic.out(1,.5)" },
            );
          }),
        );
        const st = { a: 0 };
        const set = () => (ring.style.transform = `rotate(${st.a}deg)`);
        let d = null;
        const ang = (e) => {
          const r = vv.getBoundingClientRect();
          return (
            (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI
          );
        };
        vv.addEventListener("pointerdown", (e) => {
          gsap.killTweensOf(st);
          d = { a0: ang(e), s0: st.a, last: ang(e), acc: 0 };
          vv.setPointerCapture(e.pointerId);
        });
        vv.addEventListener("pointermove", (e) => {
          if (!d) return;
          let a = ang(e),
            da = a - d.last;
          if (da > 180) da -= 360;
          if (da < -180) da += 360;
          d.acc += da;
          d.last = a;
          st.a = d.s0 + d.acc;
          set();
        });
        const up = () => {
          if (!d) return;
          d = null;
          gsap.to(st, {
            a: Math.round(st.a / 360) * 360,
            duration: 1.8,
            ease: "elastic.out(1,.35)",
            onUpdate: set,
          });
        };
        vv.addEventListener("pointerup", up);
        vv.addEventListener("pointercancel", up);
        WC.spinHint = () =>
          gsap.fromTo(st, { a: -360 }, { a: 0, duration: 2.4, ease: "power3.out", onUpdate: set });
        $("#pcaps").innerHTML = PATCH_CAPS.slice(0, 4)
          .map(
            (c) =>
              `<div style="background-image:url('${A + c.f}')" data-loupe="${A + c.f}" title="${c.crown}" role="img" aria-label="Patch on a ${c.crown} cap"></div>`,
          )
          .join("");
      })();

      /* ===== pp.06–07 — the repeat: a close crop, then pull back ===== */
      const closeV = patternView($("#closeCv"), { kind: "dark", guides: false });
      const farV = patternView($("#farCv"), { kind: "dark", close: 150, far: 760 });
      const patTab = pullTab(
        $("#patTrack"),
        $("#patTab"),
        (p) => {
          farV.st.zoom = p;
          farV.st.guides = clamp((p - 0.45) / 0.4);
          farV.draw();
        },
        { snap: false },
      );
      $$(".flip .pbtn").forEach((b) =>
        b.addEventListener("click", () => {
          $$(".flip .pbtn").forEach((x) => x.setAttribute("aria-pressed", x === b));
          farV.setPattern(b.dataset.k);
          closeV.setPattern(b.dataset.k);
          $("#patLab").textContent = b.dataset.k === "dark" ? "pattern-02.svg" : "pattern-01.svg";
        }),
      );

      /* ===== p.08 — contents as tab dividers ===== */
      const DV = [
        ["#e9dcc0", "pp. 02–05", "6%"],
        ["#d8e0d6", "pp. 04–07", "30%"],
        ["#e6d6cf", "pp. 03–05", "54%"],
        ["#d6dbe3", "p. 09", "78%"],
      ];
      $("#divs").innerHTML = PACKAGE.map(
        (p, i) =>
          `<div class="dv" style="--c:${DV[i][0]};--t:${DV[i][2]}" data-tab="${DV[i][1]}"><span class="n">${p.n}</span><div><b>${p.t}</b><p>${p.d}</p></div></div>`,
      ).join("");

      /* ===== p.09 — the handoff ===== */
      $("#dests").innerHTML = Object.entries(DEST)
        .map(
          ([k, d]) => `<button data-dest="${k}" aria-pressed="false"><b>${d.t}</b><span>${d.s}</span></button>`,
        )
        .join("");
      $("#treeHost").innerHTML = treeHTML();
      $("#treeHost").style.cssText = "flex:1;min-height:0;display:flex";
      finder($("#hf"), { out: $("#why") })("maker");

      /* ===== THE BOOK — opens on scroll; the cap spread tilts the book back so the proof stands up ===== */
      const mm = breakpoints();
      mm.add("(min-width: 981px)", () => {
        const book = $("#book"),
          wrap = $("#bookwrap"),
          leaves = $$(".leaf", book),
          N = leaves.length,
          tabs = $$(".tab"),
          cN = $("#cN"),
          cT = $("#cT");
        const pop = $("#pop"),
          leafCap = $("#leafCap"),
          pshade = $("#pshade"),
          capPg = pop.parentElement;
        leafCap.appendChild(pop); // stand it out of the leaf, not the (flattened) page
        const NAMES = [
          "Cover",
          "Start",
          "01 · The cap",
          "02 · The patch",
          "03 · The repeat",
          "Contents · Files",
        ];
        const TILT = [0, 12, 44, 14, 12, 14],
          ZOOM = [1, 1, 1.06, 1, 1, 1];
        const L = leaves.map((el, i) => ({ el, a: 0, i }));
        const cam = { rx: 0, s: 1 };
        const popAmt = () => {
          const k = clamp((-L[1].a - 120) / 60) * clamp(1 + L[2].a / 35);
          return k * k * (3 - 2 * k);
        };
        const apply = (l) => {
          const turned = l.a < -90;
          l.el.style.setProperty("--a", l.a.toFixed(2));
          l.el.style.setProperty("--z", (turned ? l.i + 1 : N - l.i) * 0.6);
          l.el.style.setProperty("--sh", (Math.sin((Math.abs(l.a) * Math.PI) / 180) * 0.28).toFixed(3));
        };
        L.forEach(apply);
        const tilt = { x: 0, y: 0 },
          base = { p: 1 };
        const rx = gsap.quickTo(tilt, "x", { duration: 0.9, ease: "power3" }),
          ry = gsap.quickTo(tilt, "y", { duration: 0.9, ease: "power3" });
        const pin = $(".bk-pin");
        const onMove = (e) => {
          rx((e.clientX / innerWidth - 0.5) * 2);
          ry((e.clientY / innerHeight - 0.5) * 2);
        };
        if (!reduce) pin.addEventListener("pointermove", onMove);
        const pose = { x: 21, ry: -18, rx: 34, rz: -7, s: 0.8 };
        const render = () => {
          const k = base.p,
            pp = popAmt();
          wrap.style.transform = `translateX(${pose.x}vw) rotateX(${pose.rx + cam.rx - tilt.y * (3 + 4 * k)}deg) rotateY(${pose.ry + tilt.x * (4 + 8 * k)}deg) rotateZ(${pose.rz}deg) scale(${pose.s * cam.s})`;
          pop.style.setProperty("--pop", pp.toFixed(3));
          pop.style.setProperty("--stand", (-(cam.rx + 6)).toFixed(1));
          pop.style.visibility = pp < 0.002 ? "hidden" : "visible";
          pshade.style.setProperty("--pop", pp.toFixed(3));
        };
        gsap.ticker.add(render);
        const state = { open: 0 };
        const tl = gsap
          .timeline({ defaults: { ease: "power2.inOut" } })
          .addLabel("s0")
          .to({}, { duration: 0.35 })
          .to("#heroCopy", { autoAlpha: 0, x: -80, duration: 0.8 }, "lift")
          .to("#hint", { autoAlpha: 0, duration: 0.3 }, "lift")
          .to("#band", { yPercent: 420, rotate: 4, duration: 0.9, ease: "power2.in" }, "lift")
          .to(pose, { x: 0, ry: 0, rx: 0, rz: 0, s: 1, duration: 1 }, "lift")
          .to(base, { p: 0, duration: 1 }, "lift")
          .to("#counter", { autoAlpha: 1, duration: 0.4 }, "lift+=.7");
        L.forEach((l, i) => {
          if (i === N - 1) return;
          tl.to(l, { a: -180, duration: 1, onUpdate: () => apply(l) }, i === 0 ? "lift+=.9" : "+=.7");
          tl.to(cam, { rx: TILT[i + 1], s: ZOOM[i + 1], duration: 1 }, "<");
          if (i === 0)
            tl.to(
              state,
              {
                open: 1,
                duration: 1,
                onUpdate: () => {
                  book.style.setProperty("--open", state.open);
                  $("#tabs").style.setProperty("--open", state.open);
                },
              },
              "<",
            );
          tl.addLabel("s" + (i + 1));
        });
        tl.to({}, { duration: 0.6 });
        const chapterControls = new AbortController();
        const pages = $$(".face", book);
        let cur = -1;
        const seen = {};
        const setSpread = (s) => {
          if (s === cur) return;
          cur = s;
          pages.forEach((page, index) => {
            page.inert = Math.ceil(index / 2) !== s;
          });
          tabs.forEach((t) => {
            const selected = +t.dataset.s === s;
            t.classList.toggle("on", selected);
            t.setAttribute("aria-current", selected ? "page" : "false");
          });
          cN.innerHTML = String(Math.max(1, s)).padStart(2, "0");
          cT.textContent = `Spread ${String(Math.max(1, s)).padStart(2, "0")} / 05 · ${NAMES[s]}`;
          if (reduce || seen[s]) return;
          seen[s] = 1;
          if (s === 2) delay(() => WC.capTab.to(1, 1.1).then(() => WC.capTab.to(0, 1.1)), 700);
          if (s === 3) {
            WC.drawGrid();
            WC.spinHint();
          }
          if (s === 4) gsap.delayedCall(0.6, () => patTab.to(0.35, 1.2));
        };
        setSpread(0);
        tl.eventCallback("onUpdate", () => {
          const t = tl.time();
          let s = 0;
          for (let i = 1; i < N; i++) if (t >= tl.labels["s" + i] - 0.45) s = i;
          setSpread(s);
        });
        const st = ScrollTrigger.create({
          trigger: ".bk",
          start: "top top",
          end: "+=760%",
          pin: ".bk-pin",
          scrub: reduce ? true : 0.9,
          animation: tl,
          invalidateOnRefresh: true,
        });
        const showChapter = (tab) => {
          const time = tl.labels["s" + tab.dataset.s];
          const y = st.start + (st.end - st.start) * (time / tl.duration());
          scrollTo({ top: y, behavior: reduce ? "instant" : "smooth" });
        };
        tabs.forEach((tab, i) => {
          const options = { signal: chapterControls.signal };
          tab.addEventListener("click", () => showChapter(tab), options);
          tab.addEventListener(
            "keydown",
            (event) => {
              const next = {
                ArrowLeft: i - 1,
                ArrowUp: i - 1,
                ArrowRight: i + 1,
                ArrowDown: i + 1,
                Home: 0,
                End: tabs.length - 1,
              }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              const target = tabs[(next + tabs.length) % tabs.length];
              target.focus({ preventScroll: true });
              showChapter(target);
            },
            options,
          );
        });
        return () => {
          gsap.ticker.remove(render);
          pin.removeEventListener("pointermove", onMove);
          wrap.style.transform = "";
          capPg.appendChild(pop);
          pop.style.removeProperty("visibility");
          book.style.removeProperty("--open");
          pages.forEach((face) => (face.inert = false));
          chapterControls.abort();
        };
      });
      mm.add("(max-width: 980px)", () => {
        $("#pop").style.setProperty("--pop", 0);
        if (reduce) return;
        $$(".face:not(.cover)").forEach((f) =>
          gsap.from(f, {
            y: 50,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: f, start: "top 88%" },
          }),
        );
        WC.onceVisible($("#monoGrid"), () => {
          WC.drawGrid();
          WC.spinHint();
        });
      });

      /* ===== LOGO FAMILY — dealt from a fanned hand into the grid ===== */
      (function family() {
        if (reduce) return;
        const cards = $$("#fgrid .fc"),
          grid = $("#fgrid"),
          n = cards.length,
          mid = (n - 1) / 2;
        const m2 = breakpoints();
        m2.add("(min-width: 981px)", () => {
          const off = cards.map(() => ({ x: 0, y: 0 }));
          const measure = () => {
            const g = grid.getBoundingClientRect();
            cards.forEach((c, i) => {
              const r = c.getBoundingClientRect();
              off[i].x = g.left + g.width / 2 - (r.left + r.width / 2) + (i - mid) * 46;
              off[i].y =
                g.top + g.height / 2 - (r.top + r.height / 2) + Math.abs(i - mid) * Math.abs(i - mid) * 7;
            });
          };
          gsap.set(cards, { clearProps: "transform" });
          measure();
          gsap.from(cards, {
            x: (i) => off[i].x,
            y: (i) => off[i].y,
            rotate: (i) => (i - mid) * 6,
            ease: "none",
            stagger: { each: 0.02, from: "center" },
            scrollTrigger: {
              trigger: grid,
              start: "top 92%",
              end: "top 30%",
              scrub: 0.8,
              invalidateOnRefresh: true,
              onRefreshInit: () => {
                gsap.set(cards, { x: 0, y: 0, rotate: 0 });
                measure();
              },
            },
          });
        });
        m2.add("(max-width: 980px)", () => {
          gsap.from(cards, {
            y: 40,
            autoAlpha: 0,
            stagger: 0.05,
            duration: 0.8,
            scrollTrigger: { trigger: grid, start: "top 85%" },
          });
        });
      })();

      /* ===== CTA — design/aurora.glsl, re-colored with the kit (ink, bronze, gold, cream) ===== */
      (function aurora() {
        const FRAG = `precision highp float;
uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse; uniform vec3 u_color1,u_color2,u_color3,u_color4;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float octave(vec2 p,float t){float v=sin(p.x*3.+t);v+=sin(p.y*3.7-t*.8);v+=sin((p.x+p.y)*2.3+t*.6);v+=sin(length(p-.5)*6.-t);return v*.25;}
float fbm(vec2 p,float t){float v=0.,amp=.65;for(int i=0;i<3;i++){v+=octave(p,t)*amp;p*=2.;t*=1.2;amp*=.5;}return v;}
float flowField(vec2 p,float t,out float warp){vec2 q=vec2(fbm(p,t),fbm(p+vec2(5.2,1.3),t));vec2 r=vec2(fbm(p+1.8*q+vec2(1.7,9.2),t*.6),fbm(p+1.8*q+vec2(8.3,2.8),t*.6));warp=length(r);return fbm(p+2.*r,t);}
float ease(float x){return x*x*x*(x*(x*6.-15.)+10.);}
vec3 paletteColor(float t){float seg=fract(t)*4.;float f=ease(fract(seg));if(seg<1.)return mix(u_color1,u_color2,f);if(seg<2.)return mix(u_color2,u_color3,f);if(seg<3.)return mix(u_color3,u_color4,f);return mix(u_color4,u_color1,f);}
void main(){
  vec2 uv=gl_FragCoord.xy/u_resolution;float angle=radians(45.+u_mouse.x*60.);vec2 dir=vec2(cos(angle),sin(angle));
  float gradient=dot(uv-.5,dir)+.5;float t=u_time*.12;vec2 drift=dir*.5*t;float warp;
  float flow=flowField(uv*vec2(u_resolution.x/u_resolution.y,1.)*.55+drift,t,warp)*.6;
  vec3 color=paletteColor(gradient*.3+t+flow);
  color+=smoothstep(.5,1.4,warp)*.18*vec3(1.,.93,.8);color*=.78+.22*smoothstep(1.3,0.,warp);
  float vig=smoothstep(1.25,.2,length((uv-.5)*vec2(u_resolution.x/u_resolution.y,1.)));color*=mix(.35,1.,vig);
  color=mix(color,vec3(.04,.035,.03),.35);
  color+=(hash(gl_FragCoord.xy+fract(u_time))-.5)*.04;gl_FragColor=vec4(color,1.);}`;
        let mx = 0,
          tx = 0;
        $(".cta").addEventListener("pointermove", (e) => (tx = e.clientX / innerWidth - 0.5));
        WC.shaderLoop($("#aurora"), FRAG, {
          scale: 0.55,
          init: (gl, u) => {
            [
              ["u_color1", "#0e0c09"],
              ["u_color2", "#5e4519"],
              ["u_color3", "#d5a75a"],
              ["u_color4", "#2b2a27"],
            ].forEach(([k, h]) => gl.uniform3fv(u[k], WC.hex(h)));
          },
          setUniforms: (gl, u) => {
            mx += (tx - mx) * 0.04;
            gl.uniform2f(u.u_mouse, mx, 0);
          },
        });
        if (!reduce)
          gsap.from(".cta-h span", {
            yPercent: 40,
            autoAlpha: 0,
            filter: "blur(12px)",
            stagger: 0.12,
            ease: "none",
            scrollTrigger: { trigger: ".cta", start: "top 70%", end: "top 20%", scrub: true },
          });
      })();

      whenReady(() => ScrollTrigger.refresh());
    })();
  });
}
