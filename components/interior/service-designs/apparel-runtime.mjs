import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { createDesignScope } from "./design-scope";
import DATA from "./apparel-sticker-data.json";

export function mountDesign(root) {
  const {
    $,
    $$,
    run,
    listen,
    delay,
    repeat,
    stopRepeating,
    observe,
    frameRequest,
    cancelFrame,
    onCleanup,
    signal,
    dispose,
  } = createDesignScope(root);
  const refresh = run(() => ScrollTrigger.refresh());

  try {
    run(() => {
      const clamp = (value, minimum = 0, maximum = 1) => Math.min(maximum, Math.max(minimum, value));
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fine = matchMedia("(hover: hover) and (pointer: fine)");
      const PM = "/api/proof-media/";
      const PUB = "/experience/apparel/";
      const GEN = `${PM}service-apparel-`;
      const STK = (key) => `${PM}dead-coast-stickers-${key}.webp`;

      const mm = gsap.matchMedia(root);
      onCleanup(() => mm.revert());

      function heroIntro(scope = root) {
        document.fonts.ready.then(
          run(() => {
            if (reduce) return;
            gsap.from($$(".h1 .ln>span", scope), {
              yPercent: 110,
              duration: 1.3,
              stagger: 0.1,
              ease: "expo.out",
              delay: 0.15,
            });
            gsap.from($$("[data-intro]", scope), {
              y: 22,
              autoAlpha: 0,
              duration: 1,
              stagger: 0.08,
              ease: "power3.out",
              delay: 0.5,
            });
          }),
        );
      }
      function rise(sel = "[data-rise]") {
        if (reduce) return;
        $$(sel).forEach((el) =>
          gsap.from(el.dataset.rise === "kids" ? el.children : el, {
            y: 46,
            autoAlpha: 0,
            duration: 1,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 86%" },
          }),
        );
      }
      function split(el) {
        // words in masks, for scroll reveals
        if (el.dataset.done) return $$(".w>span", el);
        el.dataset.done = 1;
        const walk = (n) =>
          [...n.childNodes].forEach((c) => {
            if (c.nodeType === 3) {
              const frag = document.createDocumentFragment();
              c.textContent.split(/(\s+)/).forEach((w) => {
                if (!w) return;
                if (/^\s+$/.test(w)) frag.append(w);
                else {
                  const s = document.createElement("span");
                  s.className = "w";
                  s.innerHTML = `<span>${w}</span>`;
                  frag.append(s);
                }
              });
              c.replaceWith(frag);
            } else if (c.nodeType === 1 && !c.classList.contains("w")) walk(c);
          });
        walk(el);
        return $$(".w>span", el);
      }
      function splitReveal(sel = "[data-split]") {
        $$(sel).forEach((el) => {
          const w = split(el);
          if (reduce) return;
          gsap.from(w, {
            yPercent: 110,
            duration: 1.1,
            stagger: 0.035,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 82%" },
          });
        });
      }
      function magnets(sel = ".btn") {
        if (reduce || !fine.matches) return;
        $$(sel).forEach((b) => {
          const x = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }),
            y = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
          listen(b, "pointermove", (e) => {
            const r = b.getBoundingClientRect();
            x((e.clientX - r.left - r.width / 2) * 0.18);
            y((e.clientY - r.top - r.height / 2) * 0.3);
          });
          listen(b, "pointerleave", () => {
            x(0);
            y(0);
          });
        });
      }
      function loupe() {
        let lp = $("#loupe");
        if (!lp) {
          lp = document.createElement("div");
          lp.className = "loupe";
          lp.id = "loupe";
          lp.innerHTML = "<b></b>";
          root.appendChild(lp);
        }
        let on = null;
        const Z = 2.6,
          D = 250,
          lab = lp.querySelector("b");
        listen(
          root,
          "pointermove",
          (e) => {
            const el = e.target.closest && e.target.closest("[data-loupe]");
            if (!el || e.pointerType === "touch") {
              if (on) {
                lp.classList.remove("on");
                on = null;
              }
              return;
            }
            if (on !== el) {
              on = el;
              lp.style.backgroundImage = `url("${el.dataset.loupe}")`;
              lp.style.backgroundColor = el.dataset.loupeBg || "#fff";
              lp.classList.add("on");
              lab.textContent = el.dataset.loupeLabel || "";
            }
            const r = el.getBoundingClientRect(),
              Zz = +el.dataset.loupeZoom || Z;
            lp.style.left = e.clientX + "px";
            lp.style.top = e.clientY + "px";
            lp.style.backgroundSize = `${r.width * Zz}px ${r.height * Zz}px`;
            lp.style.backgroundPosition = `${-((e.clientX - r.left) * Zz - D / 2)}px ${-((e.clientY - r.top) * Zz - D / 2)}px`;
          },
          { passive: true },
        );
        listen(
          window,
          "scroll",
          () => {
            if (on) {
              lp.classList.remove("on");
              on = null;
            }
          },
          { passive: true },
        );
      }

      /* ===== WebGL ===== */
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
      function tex(gl, unit, src, { w, h, filter = "LINEAR", repeat = false, flip = false } = {}) {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl[filter]);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl[filter]);
        const wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
        if (src instanceof Uint8Array)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        return t;
      }
      const mouse = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5 };
      listen(
        window,
        "pointermove",
        (e) => {
          mouse.x = e.clientX / innerWidth;
          mouse.y = 1 - e.clientY / innerHeight;
        },
        { passive: true },
      );
      /* full-bleed shader that only renders while on screen */
      function shaderLoop(canvas, frag, { scale = 0.5, setUniforms, init, glOpts } = {}) {
        const G = makeGL(canvas, frag, glOpts);
        if (!G) {
          canvas.classList.add("nogl");
          return null;
        }
        const { gl, u } = G;
        let vis = false,
          raf = 0,
          ready = !init;
        const t0 = performance.now();
        const size = () => {
          const s = Math.min(devicePixelRatio, 1.5) * scale;
          canvas.width = Math.max(1, Math.round(canvas.clientWidth * s));
          canvas.height = Math.max(1, Math.round(canvas.clientHeight * s));
          gl.viewport(0, 0, canvas.width, canvas.height);
        };
        size();
        listen(window, "resize", size);
        const frame = () => {
          if (!ready || signal.aborted) return;
          mouse.sx += (mouse.x - mouse.sx) * 0.06;
          mouse.sy += (mouse.y - mouse.sy) * 0.06;
          if (u.u_resolution) gl.uniform2f(u.u_resolution, canvas.width, canvas.height);
          if (u.u_time) gl.uniform1f(u.u_time, reduce ? 6 : (performance.now() - t0) / 1000);
          if (u.u_mouse) gl.uniform2f(u.u_mouse, mouse.sx, mouse.sy);
          if (setUniforms) setUniforms(gl, u, canvas);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (vis && !reduce) raf = frameRequest(frame);
        };
        if (init)
          Promise.resolve(init(gl, u))
            .then(
              run(() => {
                ready = true;
                size();
                if (vis) {
                  cancelFrame(raf);
                  frame();
                }
              }),
            )
            .catch(() => canvas.classList.add("nogl"));
        observe(canvas, ([en]) => {
          vis = en.isIntersecting;
          cancelFrame(raf);
          if (vis) frame();
        });
        return {
          gl,
          u,
          redraw: () => {
            if (!vis || reduce) frame();
          },
          size,
        };
      }
      const hex = (h) => {
        const n = parseInt(h.slice(1), 16);
        return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
      };
      const loadImg = (src) =>
        new Promise((res, rej) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = rej;
          im.src = src;
        });

      const FILM_FRAG = `precision highp float;
      uniform vec2 u_resolution; uniform float u_time; uniform sampler2D u_image; uniform vec2 u_texSize; uniform vec2 u_mouse;
      uniform float u_leakIntensity; uniform vec3 u_leakColor1; uniform vec3 u_leakColor2; uniform float u_seed; uniform vec3 u_bg; uniform float u_fit; uniform float u_shift; uniform float u_dark;
      float hash21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
      float hash11(float n){return fract(sin(n*12.9898)*43758.5453123);}
      float osc(float x){return .5+.5*sin(x);}
      float vnoise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*vnoise(p);p=m*p;a*=.5;}return v;}
      vec3 toLinear(vec3 c){return pow(max(c,0.),vec3(2.2));}
      vec3 toSRGB(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
      float edgeWash(vec2 p,int edge,float reach,float bend){float d=(edge==0)?p.x:(edge==1)?(1.-p.x):(edge==2)?(1.-p.y):p.y;float along=(edge<2)?p.y:p.x;
        d+=sin(along*(2.5+bend*4.)+bend*10.)*.07;return exp(-pow(max(d,0.)/reach,1.5));}
      float dustLayer(vec2 frag,float scale,float thresh){vec2 cell=floor(frag/scale);if(hash21(cell+.5)<thresh)return 0.;
        vec2 center=(cell+vec2(hash21(cell+3.1),hash21(cell+5.9)))*scale;float rad=1.+2.*hash21(cell+9.2);vec2 d=frag-center;d.x*=.8+.4*hash21(cell+13.7);
        float dist=length(d)+(fbm(frag*.9+cell*2.)-.5)*rad*.45;return (1.-smoothstep(rad*.6,rad,dist))*(.2+.8*hash21(cell+11.3));}
      vec3 leakField(vec2 p,float seed){
        float tx=.65+.55*fbm(p*1.6);vec3 leak=vec3(0.);
        for(int i=0;i<3;i++){
          float b0=seed*19.19+float(i)*7.123;float type=hash11(b0+2.1);float rx=hash11(b0+3.9)+.08*sin(u_time*.21+float(i));
          float rw=hash11(b0+4.5);float rs=hash11(b0+6.7);float ra=hash11(b0+9.4);float strength=.5+hash11(b0+8.2)*.4;
          vec3 c=toLinear(mix(u_leakColor1,u_leakColor2,step(.5,hash11(b0+4.1))));float heat;
          if(type<.6){float a=p.y*(1.8+hash11(b0+5.3)*2.5)+hash11(b0+1.1)*6.28+u_time*.15;float cx=rx+.06*sin(a);float bw=(.06+rw*.18)*mix(1.,.6+.8*osc(a*1.2),.5);
            float dxg=(p.x-cx)/bw;float dxc=(p.x-cx-bw*.22*sin(a*1.5))/(bw*(.18+.22*osc(a*1.8)));
            float hotEnd=(rs<.5)?p.y:1.-p.y;heat=(exp(-dxg*dxg*1.25)*.7+exp(-dxc*dxc)*(.7+.9*osc(a*1.1))*1.3)*(.45+.55*hotEnd);}
          else{int edge=int(min(floor(ra*4.),3.));float reach=.22+rs*.4;heat=edgeWash(p,edge,reach,ra)*.7+edgeWash(p,edge,reach*.4,ra)*1.3;}
          leak+=c*heat*strength*tx;}
        return leak*u_leakIntensity;}
      void main(){
        vec2 p=gl_FragCoord.xy/u_resolution;
        float fa=u_resolution.x/u_resolution.y,ta=u_texSize.x/u_texSize.y;
        vec2 sc=(fa>ta)?vec2(1.,ta/fa):vec2(fa/ta,1.);sc*=u_fit;
        vec2 uv=(p-vec2(.5+u_shift,.5))*sc+.5+(u_mouse-.5)*vec2(-.012,.01);uv.y=1.-uv.y;
        vec4 img=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?vec4(0.):texture2D(u_image,uv);
        vec3 base=mix(u_bg,img.rgb*(1.-u_dark),img.a);
        float ab=.008;vec3 leak=vec3(leakField(p+vec2(ab,0.),u_seed).r,leakField(p,u_seed).g,leakField(p-vec2(ab,0.),u_seed).b);
        float lmax=max(max(leak.r,leak.g),leak.b);leak+=vec3(max(lmax-1.,0.))*.8;
        vec3 col=toSRGB(toLinear(base)+leak);
        float dust=dustLayer(gl_FragCoord.xy+floor(u_time*8.)*37.,11.,.965)+dustLayer(gl_FragCoord.xy,19.,.955);col+=vec3(dust)*.35;
        float lum=dot(col,vec3(.299,.587,.114));vec3 g=vec3(hash21(gl_FragCoord.xy+fract(u_time)*61.),hash21(gl_FragCoord.xy+19.3),hash21(gl_FragCoord.xy+47.1));
        g=mix(vec3(dot(g,vec3(.3333))),g,.25)-.5;col+=g*.11*(.5+lum*(1.-lum)*2.);
        float vig=smoothstep(1.3,.3,length((p-.5)*vec2(fa,1.)));col*=mix(.5,1.,vig);
        gl_FragColor=vec4(clamp(col,0.,1.),1.);
      }`;

      function film(
        canvas,
        src,
        {
          c1 = "#ff3b1e",
          c2 = "#ffb347",
          intensity = 0.8,
          seed = 2,
          bg = "#0c0c0b",
          fit = 1,
          shift = 0,
          dark = 0.25,
        } = {},
      ) {
        let tw = 1,
          th = 1;
        return shaderLoop(canvas, FILM_FRAG, {
          scale: 0.6,
          init: (gl) =>
            loadImg(src).then(
              run((im) => {
                canvas.classList.remove("nogl");
                tw = im.naturalWidth;
                th = im.naturalHeight;
                tex(gl, 0, im);
              }),
            ),
          setUniforms: (gl, u) => {
            gl.uniform1i(u.u_image, 0);
            gl.uniform2f(u.u_texSize, tw, th);
            gl.uniform1f(u.u_leakIntensity, intensity);
            gl.uniform3fv(u.u_leakColor1, hex(c1));
            gl.uniform3fv(u.u_leakColor2, hex(c2));
            gl.uniform1f(u.u_seed, seed);
            gl.uniform3fv(u.u_bg, hex(bg));
            gl.uniform1f(u.u_fit, fit);
            gl.uniform1f(u.u_shift, shift);
            gl.uniform1f(u.u_dark, dark);
          },
        });
      }

      /* ===== sticker / object pile — the sticker-wall physics, generalised =====
         defs: [{ src | html, w: base width (px), label, die: true|false, k: collider factor }] */
      function pile(
        layer,
        defs,
        {
          count = 12,
          base = () => clamp(innerWidth * 0.11, 96, 190),
          section,
          kickOnReturn = true,
          clickSpawn = true,
          cap = 30,
          wallTop = false,
        } = {},
      ) {
        const bodies = [];
        let W = 0,
          H = 0,
          z = 10,
          running = false,
          spawnI = 0;
        const bounds = () => {
          W = layer.clientWidth;
          H = layer.clientHeight;
        };
        bounds();
        listen(window, "resize", bounds);
        const sizes = {};
        async function spawn(def, x, y, o = {}) {
          let w = Math.round(base() * (def.w || 1) * (o.scale || 0.88 + Math.random() * 0.24)),
            h = w;
          const el = document.createElement("button");
          el.type = "button";
          el.className = "pb " + (def.die === false ? "flat" : "die");
          el.style.zIndex = ++z;
          if (def.html) {
            el.innerHTML = `<div class="pbx">${def.html}</div>`;
            h = Math.round(w * (def.ratio || 1));
          } else {
            const r =
              sizes[def.src] ||
              (sizes[def.src] = await loadImg(def.src)
                .then((im) => im.naturalHeight / im.naturalWidth)
                .catch(() => 1));
            h = Math.round(w * r);
            if (h > w * 1.25) {
              w = Math.round((w * 1.25 * w) / h);
              h = Math.round(w * r);
            }
            el.innerHTML = `<img src="${def.src}" alt="${def.label || ""}" draggable="false">`;
          }
          if (signal.aborted) return;
          if (def.bw) el.style.setProperty("--bw", def.bw + "px");
          el.style.width = w + "px";
          el.style.height = h + "px";
          layer.appendChild(el);
          const b = {
            el,
            def,
            x,
            y,
            vx: o.vx ?? (Math.random() - 0.5) * 200,
            vy: o.vy ?? 0,
            a: o.a ?? (Math.random() - 0.5) * 0.8,
            va: (Math.random() - 0.5) * 4,
            w,
            h,
            r: Math.min(w, h) * (def.k || 0.44),
            drag: false,
          };
          bodies.push(b);
          if (bodies.length > cap) {
            const old = bodies.shift();
            gsap.to(old.el, { scale: 0, autoAlpha: 0, duration: 0.3, onComplete: () => old.el.remove() });
          }
          if (def.onTap)
            listen(el, "click", (event) => {
              if (event.detail === 0) def.onTap(b);
            });
          bindDrag(b);
          render(b);
          start();
          return b;
        }
        const render = (b) =>
          (b.el.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px,0) rotate(${b.a.toFixed(3)}rad)`);
        function step(dt) {
          const G = 2600,
            e = 0.22;
          for (const b of bodies) {
            if (b.drag) continue;
            b.vy += G * dt;
            b.vx *= 0.999;
            b.va *= 0.992;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.a += b.va * dt;
          }
          for (let it = 0; it < 3; it++) {
            for (let i = 0; i < bodies.length; i++)
              for (let j = i + 1; j < bodies.length; j++) {
                const p = bodies[i],
                  q = bodies[j],
                  dx = q.x - p.x,
                  dy = q.y - p.y,
                  rs = p.r + q.r,
                  d2 = dx * dx + dy * dy;
                if (d2 >= rs * rs || d2 === 0) continue;
                const d = Math.sqrt(d2),
                  nx = dx / d,
                  ny = dy / d,
                  ov = rs - d,
                  mp = p.drag ? 0 : 1,
                  mq = q.drag ? 0 : 1,
                  tot = mp + mq;
                if (!tot) continue;
                p.x -= (nx * ov * mp) / tot;
                p.y -= (ny * ov * mp) / tot;
                q.x += (nx * ov * mq) / tot;
                q.y += (ny * ov * mq) / tot;
                const rvx = q.vx - p.vx,
                  rvy = q.vy - p.vy,
                  vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  const jn = (-(1 + e) * vn) / tot;
                  p.vx -= jn * nx * mp;
                  p.vy -= jn * ny * mp;
                  q.vx += jn * nx * mq;
                  q.vy += jn * ny * mq;
                  const vt = rvx * -ny + rvy * nx;
                  p.va -= (vt / p.r) * 0.08 * mp;
                  q.va += (vt / q.r) * 0.08 * mq;
                }
              }
            for (const b of bodies) {
              if (b.drag) continue;
              if (b.x - b.r < 0) {
                b.x = b.r;
                b.vx = Math.abs(b.vx) * 0.35;
              }
              if (b.x + b.r > W) {
                b.x = W - b.r;
                b.vx = -Math.abs(b.vx) * 0.35;
              }
              if (wallTop && b.y - b.r < 0 && b.vy < 0) {
                b.y = b.r;
                b.vy = -b.vy * 0.3;
              }
              if (b.y + b.r > H) {
                b.y = H - b.r;
                if (b.vy > 0) b.vy = -b.vy * e;
                b.vx *= 0.94;
                b.va = b.va * 0.7 + (b.vx / b.r) * 0.3;
                if (Math.abs(b.vy) < 30) b.vy = 0;
              }
            }
          }
        }
        let last = 0,
          raf = 0,
          visible = true;
        function loop(now) {
          const dt = Math.min((now - last) / 1000, 1 / 30);
          last = now;
          for (let s = 0; s < 4; s++) step(dt / 4);
          bodies.forEach(render);
          if (running && visible) raf = frameRequest(loop);
        }
        function start() {
          if (!running && !reduce) {
            running = true;
            last = performance.now();
            raf = frameRequest(loop);
          }
        }
        observe(layer, ([en]) => {
          visible = en.isIntersecting;
          if (visible && running) {
            cancelFrame(raf);
            last = performance.now();
            raf = frameRequest(loop);
          }
        });
        function bindDrag(b) {
          let ox = 0,
            oy = 0,
            lt = 0,
            lx = 0,
            ly = 0;
          listen(b.el, "pointerdown", (e) => {
            e.preventDefault();
            e.stopPropagation();
            b.el.setPointerCapture(e.pointerId);
            const r = layer.getBoundingClientRect();
            ox = e.clientX - r.left - b.x;
            oy = e.clientY - r.top - b.y;
            lt = performance.now();
            lx = b.x;
            ly = b.y;
            b.drag = true;
            b.vx = b.vy = 0;
            b.el.classList.add("drag");
            b.el.style.zIndex = ++z;
            start();
          });
          listen(b.el, "pointermove", (e) => {
            if (!b.drag) return;
            const r = layer.getBoundingClientRect(),
              now = performance.now(),
              dt = Math.max((now - lt) / 1000, 1 / 240);
            const nx = clamp(e.clientX - r.left - ox, b.r, W - b.r),
              ny = clamp(e.clientY - r.top - oy, -H, H - b.r);
            b.vx = b.vx * 0.5 + ((nx - lx) / dt) * 0.5;
            b.vy = b.vy * 0.5 + ((ny - ly) / dt) * 0.5;
            b.va = b.vx / 900;
            b.x = nx;
            b.y = ny;
            lx = nx;
            ly = ny;
            lt = now;
            if (reduce) render(b);
          });
          const up = () => {
            if (!b.drag) return;
            b.drag = false;
            b.el.classList.remove("drag");
            b.vx = clamp(b.vx, -3200, 3200);
            b.vy = clamp(b.vy, -3200, 3200);
            if (b.def.onTap && Math.hypot(b.x - lx, b.y - ly) < 2) b.def.onTap(b);
          };
          listen(b.el, "pointerup", up);
          listen(b.el, "pointercancel", up);
        }
        if (clickSpawn)
          listen(layer, "click", (e) => {
            if (e.target !== layer) return;
            const r = layer.getBoundingClientRect();
            spawn(defs[spawnI++ % defs.length], e.clientX - r.left, e.clientY - r.top, {
              vy: -500,
              vx: (Math.random() - 0.5) * 400,
            });
          });
        const n =
          innerWidth < 700 ? Math.ceil(count * 0.6) : innerWidth < 1100 ? Math.ceil(count * 0.8) : count;
        const ready = (document.fonts ? document.fonts.ready : Promise.resolve()).then(
          () =>
            new Promise((res) => {
              for (let i = 0; i < n; i++) {
                const def = defs[i % defs.length];
                spawnI = i + 1;
                const x = W * (0.08 + 0.84 * ((i * 0.618) % 1));
                delay(
                  () => {
                    spawn(def, x, -160 - Math.random() * 200, { vy: 200 + Math.random() * 300 });
                    if (i === n - 1) res();
                  },
                  reduce ? 0 : 450 + i * 130,
                );
              }
              if (reduce)
                delay(() => {
                  for (let k = 0; k < 900; k++) step(1 / 240);
                  bodies.forEach(render);
                }, 700);
            }),
        );
        const kick = (f = 1) => {
          bodies.forEach((b) => {
            b.vy -= (500 + Math.random() * 700) * f;
            b.vx += (Math.random() - 0.5) * 600 * f;
            b.va += (Math.random() - 0.5) * 6 * f;
          });
          start();
        };
        if (kickOnReturn && section)
          ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "bottom 30%",
            onEnterBack: () => kick(),
          });
        return { spawn, bodies, kick, ready, step, render: () => bodies.forEach(render) };
      }

      /* Summer 2026: the homepage mixer's fronts and backs (lib/home/apparel-manifest.ts) ---------- */
      const FRONTS = [
        {
          id: "westcose-or-nothing",
          title: "WestCose or Nothing",
          src: PUB + "front-westcose-or-nothing.webp",
          alt: "Black tee, front, with a small cream WestCose or Nothing crest on the left chest.",
          placement: "Left chest · 3.5 in",
          method: "Screen",
          print: { x: 61.3, y: 28.1 },
        },
        {
          id: "westcose-designs",
          title: "WestCose Designs",
          src: PUB + "front-westcose-designs.webp",
          alt: "Black tee, front, with a small cream WestCose Designs sign badge on the left chest.",
          placement: "Left chest · 3.5 in",
          method: "Screen",
          print: { x: 62.3, y: 28.2 },
        },
        {
          id: "motel",
          title: "Motel chest hit",
          src: PUB + "front-westcose-motel.webp",
          alt: "Black tee, front, with a small full-color WestCose motel and wave badge on the left chest.",
          placement: "Left chest · 3.5 in",
          method: "DTF",
          print: { x: 62.6, y: 27.7 },
        },
      ];
      const BACKS = [
        {
          id: "westcose-or-nothing",
          title: "WestCose or Nothing",
          src: PUB + "back-westcose-or-nothing.webp",
          alt: "Black tee, back, with a large cream blackletter WestCose or Nothing graphic and skull wave.",
          placement: "Full back · 12 in",
          method: "Screen",
          area: [34, 17, 68, 45],
        },
        {
          id: "westcose-designs",
          title: "WestCose Designs sign",
          src: PUB + "back-westcose-designs.webp",
          alt: "Black tee, back, with a large cream roadside sign graphic reading WestCose Designs, open 24 hours.",
          placement: "Full back · 12 in",
          method: "Screen",
          area: [36, 13, 66, 62],
        },
        {
          id: "low-tide-high-risk",
          title: "Low Tide High Risk",
          src: PUB + "back-low-tide-high-risk.webp",
          alt: "Black tee, back, with a full-color illustration of a tattooed woman in sunglasses beneath a WestCose headline.",
          placement: "Full back · 12 in",
          method: "DTF",
          area: [37, 15, 65, 57],
        },
      ];
      /* a pairing is "matched" only when front and back are the same released design */
      const matched = (f, b) => FRONTS[f].id === BACKS[b].id;
      const PAIRS = [
        { f: 0, b: 0 },
        { f: 1, b: 1 },
      ];

      /* ---------- the closer view: flat art, intended art setup, matching product / campaign image ---------- */
      const DESIGNS = {
        "westcose-or-nothing": {
          title: "WestCose or Nothing",
          method: "Screen print",
          role: "Starting screen-print example",
          flat: PM + "westcose-art-west-cose-or-nothing.webp",
          setup:
            "One spot ink in cream. On a black blank the printer lays a white underbase first, so the cream reads at full strength.",
          sizes: [
            ["Back", "12 in wide"],
            ["Chest", "3.5 in"],
          ],
          inks: ["#cdc3b7"],
          scene: {
            src: PM + "westcose-summer-2026-westcose-or-nothing-storefront.webp",
            cap: "Summer 2026 campaign · storefront",
          },
        },
        "westcose-designs": {
          title: "WestCose Designs sign",
          method: "Screen print",
          role: "One-color sign graphic",
          flat: PM + "westcose-art-vintage-sign.webp",
          setup:
            "A single cream ink for the stacked roadside sign. The chest badge reuses the top of the sign at 3.5 in.",
          sizes: [
            ["Back", "12 in wide"],
            ["Chest", "3.5 in"],
          ],
          inks: ["#e8dcc0"],
          scene: {
            src: PM + "westcose-summer-2026-westcose-designs-night.webp",
            cap: "Summer 2026 campaign · night",
          },
        },
        "low-tide-high-risk": {
          title: "Low Tide High Risk",
          method: "DTF",
          role: "Detailed full-color example",
          flat: PM + "westcose-art-low-tide-high-risk.webp",
          setup:
            "Full color with fine linework and soft shading — set up as one direct-to-film transfer, exported at finished size on a transparent background.",
          sizes: [["Back", "12 in wide"]],
          inks: ["#f2e3b6", "#e0633a", "#2f8f8b", "#e9a23b", "#c23a2e"],
          scene: {
            src: PM + "westcose-summer-2026-low-tide-high-risk-motel.webp",
            cap: "Summer 2026 campaign · motel",
          },
        },
        motel: {
          title: "Motel chest hit",
          method: "DTF",
          role: "Full-color chest badge",
          flat: PM + "westcose-art-coastal-misfits.webp",
          setup:
            "A full-color badge at chest size. The wave and motel sign are kept bold enough to hold together at 3.5 in.",
          sizes: [["Chest", "3.5 in"]],
          inks: ["#e9dcc0", "#d9542f", "#3c8c86", "#f0b54a"],
          scene: { src: PM + "westcose-summer-2026-motel-front-flat-lay.webp", cap: "Flat lay" },
        },
      };

      /* ---------- Summer 2025 range pieces, with print zones and what gets in the way (percent of the image) ---------- */
      const RANGE = {
        teeBack: {
          src: PM + "westcose-summer-2025-surf-turf-back.webp",
          title: "Tee · back",
          art: "Surf & Turf",
          ratio: 1,
          mark: [50.5, 35, 17],
          zone: [33, 14, 68, 56],
          note: "The full illustration gets the back — the widest flat panel on the shirt.",
          size: "Full back",
        },
        teeFront: {
          src: PM + "westcose-summer-2025-surf-turf-front.webp",
          title: "Tee · chest",
          art: "Surf & Turf chest",
          ratio: 1,
          mark: [62.4, 27, 6],
          zone: [55, 20, 70, 35],
          note: "The chest hit is the simplified version: the arc type and monogram, no skeleton.",
          size: "Left chest",
        },
        hoodie: {
          src: PM + "westcose-summer-2025-brown-hoodie.webp",
          title: "Pullover hoodie",
          art: "WestCose emblem",
          ratio: 1600 / 1080,
          mark: [69, 50.6, 8.5],
          obstacle: { kind: "pocket", d: "M18 72 L61 72 L61 100", label: "Pouch pocket" },
          note: "The pouch pocket and drawcords box in the chest — the emblem sits between them, above the pocket seam.",
          size: "Left chest",
        },
        zip: {
          src: PM + "westcose-summer-2025-black-zip-patch.webp",
          title: "Zip hoodie",
          art: "WestCose emblem",
          ratio: 1600 / 960,
          mark: [59, 47.7, 8],
          obstacle: { kind: "zipper", d: "M57 34 L0 58", label: "Zipper" },
          note: "A zipper splits the chest, so the emblem moves onto one panel and stays small enough to clear the seam.",
          size: "Left panel",
        },
      };

      /* ---------- Dead Coast stickers (game sticker artwork) ---------- */
      const STICKERS = [
        ["local-menace", "Local Menace"],
        ["gull-in-sunglasses", "Gull in sunglasses"],
        ["drunk-seagull-social-club", "Drunk Seagull Social Club"],
        ["dead-coast-lettering", "Dead Coast lettering"],
        ["beware-of-the-locals", "Beware of the Locals"],
        ["fish-chips", "Fish & Chips"],
        ["off-duty", "Off Duty"],
        ["gullty-as-charged", "Gullty as Charged"],
        ["dead-coast-pier", "Dead Coast Pier"],
        ["diving-gull", "Diving gull"],
        ["pier-pressure", "Pier Pressure"],
        ["cooler-raid", "Cooler raid"],
        ["beach-chair", "Beach chair"],
        ["fishbones", "Fishbones"],
        ["gull-with-a-can", "Gull with a can"],
        ["spilled-drink", "Spilled drink"],
      ].map(([key, label]) => ({ key, label, src: STK(key), cut: DATA.cuts[key] }));

      function dieCut(fig, item, { blade = true, label } = {}) {
        const c = item.cut;
        if (!c) return { play() {}, reset() {} };
        const [vw, vh] = c.vb;
        fig.classList.add("dc");
        fig.innerHTML = `<div class="dc-in" style="aspect-ratio:${vw}/${vh}">
            <img src="${item.src}" alt="${item.label} sticker artwork" draggable="false">
            <svg viewBox="0 0 ${vw} ${vh}" aria-hidden="true"><path class="dc-shadow" d="${c.d}"/><path class="dc-cut" d="${c.d}"/>${blade ? '<g class="dc-blade"><circle r="9"/><circle r="22" class="halo"/></g>' : ""}</svg>
          </div>${label ? `<figcaption class="dc-cap">${label}</figcaption>` : ""}`;
        const path = $(".dc-cut", fig),
          sh = $(".dc-shadow", fig),
          bl = $(".dc-blade", fig),
          img = $("img", fig);
        const L = path.getTotalLength();
        path.style.strokeDasharray = `${L} ${L}`;
        sh.style.strokeDasharray = `${L} ${L}`;
        const st = { p: 0 };
        let tw;
        const draw = () => {
          const off = L * (1 - st.p);
          path.style.strokeDashoffset = off;
          sh.style.strokeDashoffset = off;
          if (bl) {
            const pt = path.getPointAtLength(L * st.p);
            bl.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
            bl.style.opacity = st.p > 0 && st.p < 1 ? 1 : 0;
          }
        };
        const reset = () => {
          tw?.kill();
          st.p = 0;
          draw();
          fig.classList.remove("cut");
          gsap.set(img, { clearProps: "transform" });
        };
        const play = (dur = 2.2) => {
          reset();
          if (reduce) {
            st.p = 1;
            draw();
            fig.classList.add("cut");
            return;
          }
          tw = gsap.to(st, {
            p: 1,
            duration: dur,
            ease: "power1.inOut",
            onUpdate: draw,
            onComplete: () => {
              fig.classList.add("cut");
              gsap.fromTo(
                fig.querySelector(".dc-in"),
                { y: 0, rotate: 0 },
                { y: -10, rotate: -2, duration: 0.5, ease: "back.out(2)", yoyo: true, repeat: 1 },
              );
            },
          });
        };
        draw();
        return { play, reset, length: L };
      }

      /* ---------- annotation overlay for a product image: zone, mark ring(s), obstacle ---------- */
      function annotate(wrap, r, { ring = true } = {}) {
        const H = 100 * r.ratio;
        const ringEl = (m, cls = "") =>
          `<g class="an-mark ${cls}"><circle cx="${m[0]}" cy="${m[1] * r.ratio}" r="${m[2]}" class="an-ring"/><circle cx="${m[0]}" cy="${m[1] * r.ratio}" r="${m[2] + 3}" class="an-pulse"/></g>`;
        const scaleD = (d) =>
          d.replace(/([0-9.]+) ([0-9.]+)/g, (_, x, y) => `${x} ${(+y * r.ratio).toFixed(1)}`);
        let s = `<svg class="an" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">`;
        if (r.zone)
          s += `<rect class="an-zone" x="${r.zone[0]}" y="${r.zone[1] * r.ratio}" width="${r.zone[2] - r.zone[0]}" height="${(r.zone[3] - r.zone[1]) * r.ratio}" rx="1"/>`;
        if (r.obstacle) s += `<path class="an-ob" d="${scaleD(r.obstacle.d)}"/>`;
        if (ring) {
          s += ringEl(r.mark);
          if (r.mark2) s += ringEl(r.mark2, "b");
        }
        s += "</svg>";
        wrap.insertAdjacentHTML("beforeend", s);
        return $(".an", wrap);
      }

      const SOURCING = [
        {
          t: "Samples & short runs",
          d: "The studio runs an in-house direct-to-film operation for samples and short runs.",
          tag: "In-house · DTF",
        },
        {
          t: "Bulk tee orders",
          d: "Blank sourcing and coordinated access to bulk tee ordering for bigger runs.",
          tag: "Coordinated",
        },
        {
          t: "Embroidery, patches & stickers",
          d: "Produced through vendors. Who handles physical proofs and production is agreed per project.",
          tag: "Vendor-produced",
        },
      ];
      const ASK = [
        ["Audience or use", "Who wears it, and where — a team, a launch, a shop drop, an event."],
        ["Product types", "Tees, sweatshirts, hats, patches, stickers, or a mix."],
        ["Existing art", "A mark or drawing to build from — or start from a new concept."],
        ["Placements & colorways", "Chest, back, sleeve or crown, and the blank colors you picture."],
        ["Rough quantities", "Per style and size, even as a range."],
        ["Printer requirements", "If you already have a printer, their file specs."],
      ];

      const M = {
        SOURCING,
        ASK,
        DATA,
        GEN,
        FRONTS,
        BACKS,
        PAIRS,
        DESIGNS,
        RANGE,
        STICKERS,
        matched,
        dieCut,
        annotate,
      };
      const DESK = "(min-width: 981px) and (prefers-reduced-motion: no-preference)";
      const STACK = "(min-width: 981px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
      const once = (trigger, fn, start = "top 78%") =>
        ScrollTrigger.create({ trigger, start, end: "max", once: true, onEnter: run(fn) });

      /* ================= 1 · sundown: dealt onto the table, then dive into the print as night falls ================= */
      function hero() {
        const sec = $("#top"),
          items = $$("#table .it"),
          [hood, tee, cap, stk] = items,
          tags = $$("#table .tag");
        const rot = { hood: 6, tee: -3, cap: -9, stk: 11 };
        items.forEach((el) => gsap.set(el, { rotation: rot[el.classList[1]] }));
        heroIntro(sec);
        document.fonts.ready.then(
          run(() => {
            if (reduce) return;
            items.forEach((el, i) =>
              gsap.from(el.querySelector(".it-p"), {
                y: -innerHeight * 1.05,
                rotation: [-28, 14, -40, 48][i],
                duration: 1.25,
                ease: "back.out(1.1)",
                delay: 0.3 + [0.24, 0, 0.42, 0.6][i],
              }),
            );
            gsap.from(tags, {
              autoAlpha: 0,
              scale: 0.7,
              duration: 0.6,
              ease: "back.out(2)",
              stagger: 0.1,
              delay: 1.5,
            });
            gsap.from(".sun", { yPercent: 40, autoAlpha: 0, duration: 1.8, ease: "expo.out", delay: 0.1 });
            gsap.from("#heroCap", { autoAlpha: 0, y: 10, duration: 0.6, delay: 1.6 });
          }),
        );
        if (fine.matches && !reduce) {
          const q = items.map((el) => ({
            d: +el.dataset.d,
            x: gsap.quickTo(el.querySelector(".float"), "x", { duration: 1, ease: "power3" }),
            y: gsap.quickTo(el.querySelector(".float"), "y", { duration: 1, ease: "power3" }),
          }));
          listen(
            window,
            "pointermove",
            (e) => {
              const nx = e.clientX / innerWidth - 0.5,
                ny = e.clientY / innerHeight - 0.5;
              q.forEach((o) => {
                o.x(-nx * o.d);
                o.y(-ny * o.d * 0.6);
              });
            },
            { passive: true },
          );
        }
        /* phones: one caption line names each piece in turn; tap a piece to name it */
        const order = [tee, hood, cap, stk],
          capEl = $("#heroCap");
        let ci = 0,
          ctimer = 0;
        const say = (i) => {
          ci = i;
          const el = order[i],
            t = $(".tag", el);
          capEl.innerHTML = `<i>${i + 1}</i><b>${$("b", t).textContent}</b><span>${t.lastChild.textContent}</span>`;
          items.forEach((x) => x.classList.toggle("hi", x === el));
          if (!reduce)
            gsap.fromTo(
              capEl.children,
              { autoAlpha: 0, y: 8 },
              { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, ease: "power3.out" },
            );
        };
        mm.add("(max-width: 980px)", () => {
          say(0);
          if (!reduce) ctimer = repeat(() => say((ci + 1) % order.length), 2600);
          const tap = (e) => {
            const el = e.currentTarget;
            stopRepeating(ctimer);
            say(order.indexOf(el));
          };
          items.forEach((el) => listen(el, "click", tap));
          return () => {
            stopRepeating(ctimer);
            items.forEach((el) => {
              el.removeEventListener("click", tap);
              el.classList.remove("hi");
            });
          };
        });
        /* the dive: the pieces scatter, the tee comes to the centre and we fall into its print */
        const PX = 0.51,
          PY = 0.36; // print centre on the back mockup
        const base = () => {
          let x = 0,
            y = 0,
            el = tee;
          while (el && el !== sec) {
            x += el.offsetLeft;
            y += el.offsetTop;
            el = el.offsetParent;
          }
          return { x, y, w: tee.offsetWidth, h: tee.offsetHeight };
        };
        const tone = (st) => {
          sec.dataset.navSurface = st.progress > 0.36 ? "dark" : "light";
        };
        const dive = (tl, fly) => {
          tl.to(fly.copy, { y: -90, autoAlpha: 0, duration: 0.22, stagger: 0.02 }, 0)
            .to(tags, { autoAlpha: 0, duration: 0.08 }, 0)
            .to(hood, fly.hood, 0)
            .to(cap, fly.cap, 0)
            .to(stk, fly.stk, 0)
            .to(".sun", { yPercent: 70, scale: 1.5, autoAlpha: 0, duration: 0.36 }, 0)
            .to(
              tee,
              {
                x: () => {
                  const b = base();
                  return innerWidth / 2 - (b.x + b.w * PX);
                },
                y: () => {
                  const b = base();
                  return innerHeight / 2 - (b.y + b.h * PY);
                },
                rotation: 0,
                duration: 0.3,
                ease: "power1.inOut",
              },
              0,
            )
            .to(
              tee,
              { scale: () => (innerHeight * 0.9) / (base().h * 0.42), duration: 0.34, ease: "power2.in" },
              0.2,
            )
            .to("#heroPin", { backgroundColor: "#0b0a0d", duration: 0.16 }, 0.3)
            .fromTo(
              "#zoom",
              { autoAlpha: 0, scale: 0.86 },
              { autoAlpha: 1, scale: 1, duration: 0.16, ease: "power2.out", immediateRender: false },
              0.44,
            )
            .to(tee, { autoAlpha: 0, duration: 0.06 }, 0.56);
          return tl;
        };
        mm.add("(min-width: 981px) and (prefers-reduced-motion: no-preference)", () => {
          gsap.set(tee, { transformOrigin: `${PX * 100}% ${PY * 100}%` });
          gsap.set(["#zoom", "#zoomCopy"], { autoAlpha: 0 });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: sec,
              start: "top top",
              end: "+=180%",
              pin: true,
              scrub: 0.7,
              invalidateOnRefresh: true,
              onUpdate: tone,
            },
          });
          dive(tl, {
            copy: ".hero-copy",
            hood: { x: "26vw", y: "-46vh", rotation: 34, duration: 0.34 },
            cap: { x: "-40vw", y: "40vh", rotation: -55, duration: 0.34 },
            stk: { x: "30vw", y: "52vh", rotation: 80, duration: 0.34 },
          })
            .to(
              "#zoom",
              {
                x: () => -Math.min(innerWidth * 0.2, innerWidth / 2 - innerHeight * 0.36 - 40),
                duration: 0.2,
                ease: "power2.inOut",
              },
              0.64,
            )
            .fromTo(
              "#zoomCopy",
              { autoAlpha: 0, y: 50 },
              { autoAlpha: 1, y: 0, duration: 0.16, immediateRender: false },
              0.72,
            )
            .to({}, { duration: 0.14 });
          return () => gsap.set(tee, { clearProps: "transformOrigin" });
        });
        mm.add("(max-width: 980px) and (prefers-reduced-motion: no-preference)", () => {
          gsap.set(tee, { transformOrigin: `${PX * 100}% ${PY * 100}%` });
          gsap.set(["#zoom", "#zoomCopy"], { autoAlpha: 0 });
          /* where the flat art settles: pinned under the header, scaled to leave room for the copy below it */
          const zfit = () => {
            const z = $("#zoom"),
              zc = $("#zoomCopy"),
              room = zc.offsetTop - 78 - 18;
            return Math.min(1, room / z.offsetHeight);
          };
          const zy = () => {
            const z = $("#zoom"),
              s = zfit();
            return 78 + (z.offsetHeight * s) / 2 - innerHeight / 2;
          };
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: sec,
              start: "top top",
              end: "+=150%",
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: tone,
            },
          });
          dive(tl, {
            copy: [".hc-top", "#heroCap", ".hc-bot"],
            hood: { x: "46vw", y: "-34vh", rotation: 34, duration: 0.34 },
            cap: { x: "-56vw", y: "30vh", rotation: -55, duration: 0.34 },
            stk: { x: "50vw", y: "40vh", rotation: 80, duration: 0.34 },
          })
            .to("#zoom", { y: zy, scale: zfit, duration: 0.2, ease: "power2.inOut" }, 0.64)
            .fromTo(
              "#zoomCopy",
              { autoAlpha: 0, y: 40 },
              { autoAlpha: 1, y: 0, duration: 0.16, immediateRender: false },
              0.72,
            )
            .to({}, { duration: 0.12 });
          return () => gsap.set(tee, { clearProps: "transformOrigin" });
        });
      }

      /* ================= 2 · featured: matched pair, mix, closer view ================= */
      function featured() {
        const st = { f: 0, b: 0, mix: false };
        const fImg = $("#fImg"),
          bImg = $("#bImg"),
          pair = $("#pair"),
          stage = $("#stage");
        [...M.FRONTS, ...M.BACKS].forEach((i) => {
          const im = new Image();
          im.src = i.src;
        });
        const put = (img, it) => {
          img.src = it.src;
          img.alt = it.alt;
        };
        put(fImg, M.FRONTS[0]);
        put(bImg, M.BACKS[0]);
        const swaps = {};
        function swap(side, dir = 1) {
          const img = side === "f" ? fImg : bImg,
            it = side === "f" ? M.FRONTS[st.f] : M.BACKS[st.b];
          if (reduce) return put(img, it);
          swaps[side]?.kill();
          swaps[side] = gsap
            .timeline()
            .to(img, { xPercent: -14 * dir, autoAlpha: 0, duration: 0.2, ease: "power2.in" })
            .add(() => put(img, it))
            .fromTo(
              img,
              { xPercent: 14 * dir, autoAlpha: 0 },
              { xPercent: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out", immediateRender: false },
            );
        }
        function sync(from) {
          const F = M.FRONTS[st.f],
            B = M.BACKS[st.b],
            match = M.matched(st.f, st.b);
          $("#fRing").style.setProperty("--x", F.print.x + "%");
          $("#fRing").style.setProperty("--y", F.print.y + "%");
          const a = B.area,
            ar = $("#bArea");
          Object.assign(ar.style, {
            left: a[0] + "%",
            top: a[1] + "%",
            width: a[2] - a[0] + "%",
            height: a[3] - a[1] + "%",
          });
          $("#fT").textContent = F.title;
          $("#fM").textContent = `${F.placement} · ${F.method}`;
          $("#fN").textContent = `${st.f + 1} / 3`;
          $("#bT").textContent = B.title;
          $("#bM").textContent = `${B.placement} · ${B.method}`;
          $("#bN").textContent = `${st.b + 1} / 3`;
          stage.classList.toggle("mixed", !match);
          $("#verdict").innerHTML = match
            ? "<b>Matched pair</b><span>The released front and back of one design.</span>"
            : "<b>Preview mix</b><span>A combination to explore, not a released pairing. Each side keeps its original product view.</span>";
          $$("[data-pair]").forEach((b) =>
            b.setAttribute(
              "aria-pressed",
              String(!st.mix && M.PAIRS[+b.dataset.pair].f === st.f && M.PAIRS[+b.dataset.pair].b === st.b),
            ),
          );
          $("[data-mix]").setAttribute("aria-pressed", String(st.mix));
          pair.classList.toggle("mixing", st.mix);
          const k = from === "f" ? (F.id === "motel" ? "motel" : F.id) : B.id;
          if (k !== cur) show(k);
        }
        $$("[data-pair]").forEach((b) =>
          listen(b, "click", () => {
            const p = M.PAIRS[+b.dataset.pair];
            st.mix = false;
            const df = p.f !== st.f,
              db = p.b !== st.b;
            st.f = p.f;
            st.b = p.b;
            if (df) swap("f");
            if (db) swap("b");
            sync("b");
          }),
        );
        listen($("[data-mix]"), "click", () => {
          st.mix = !st.mix;
          sync();
        });
        $$("[data-cyc]").forEach((b) =>
          listen(b, "click", () => {
            const s = b.dataset.cyc,
              d = +b.dataset.dir;
            st.mix = true;
            st[s] = (st[s] + d + 3) % 3;
            swap(s, d);
            sync(s);
          }),
        );
        $$("[data-side]").forEach((b) =>
          listen(b, "click", () => {
            $("#card").classList.toggle("flip", b.dataset.side === "b");
            $$("[data-side]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          }),
        );
        mm.add("(min-width: 981px) and (prefers-reduced-motion: no-preference)", () => {
          gsap.set(".face.b", { transformPerspective: 1600 });
          gsap
            .timeline({ scrollTrigger: { trigger: stage, start: "top 88%", end: "top 22%", scrub: 0.8 } })
            .from(".face.f", { xPercent: 54, ease: "none" }, 0)
            .from(".face.b", { xPercent: -54, rotationY: -180, ease: "none" }, 0)
            .from(
              ["#fRing", "#bArea"],
              { autoAlpha: 0, scale: 0.5, duration: 0.25, ease: "back.out(2)" },
              0.75,
            );
        });
        /* closer view */
        const keys = Object.keys(M.DESIGNS);
        let cur = null;
        $("#tabs").innerHTML = keys
          .map(
            (k, i) =>
              `<button class="chip" aria-pressed="false" data-k="${k}"><i>0${i + 1}</i> ${M.DESIGNS[k].title}</button>`,
          )
          .join("");
        $$("#tabs button").forEach((b) => listen(b, "click", () => show(b.dataset.k)));
        const panels = $$("#cv>*");
        gsap.set(panels, { clipPath: "inset(0 0 0% 0 round 24px)" });
        function fill(k) {
          const D = M.DESIGNS[k];
          const art = $("#cvArt");
          art.src = D.flat;
          art.alt = `${D.title} flat artwork`;
          art.dataset.loupe = D.flat;
          art.dataset.loupeLabel = D.title;
          $("#cvArtCap").textContent = `${D.title} · flat art`;
          const me = $("#cvMethod");
          me.textContent = D.method;
          me.classList.toggle("dtf", D.method === "DTF");
          $("#cvTitle").textContent = D.title;
          $("#cvRole").textContent = D.role;
          $("#cvSetup").textContent = D.setup;
          $("#cvSizes").innerHTML =
            D.sizes.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("") +
            `<dt>Method</dt><dd>${D.method}</dd>`;
          $("#cvInks").innerHTML =
            D.inks.map((c) => `<i style="background:${c}"></i>`).join("") +
            `<span class="mono">${D.inks.length === 1 ? "1 spot ink" : "Full color"}</span>`;
          const sc = $("#cvScene");
          sc.src = D.scene.src;
          sc.alt = `${D.title}: ${D.scene.cap}`;
          $("#cvSceneCap").textContent = D.scene.cap;
        }
        let panelTransition;
        function show(k) {
          if (k === cur) return;
          const first = cur === null;
          cur = k;
          $$("#tabs button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
          if (first || reduce) return fill(k);
          panelTransition?.kill();
          panelTransition = gsap
            .timeline()
            .to(panels, {
              clipPath: "inset(0 0 100% 0 round 24px)",
              duration: 0.3,
              stagger: 0.05,
              ease: "power2.in",
            })
            .add(() => fill(k))
            .to(panels, {
              clipPath: "inset(0 0 0% 0 round 24px)",
              duration: 0.6,
              stagger: 0.07,
              ease: "power3.out",
            });
        }
        sync("b");
      }

      /* ================= 3 · the range: four aisles, each held while you look ================= */
      function aisles() {
        const rooms = $$(".room"),
          dwells = $$(".dwell");
        mm.add(STACK, () => {
          rooms.slice(0, -1).forEach((r, i) =>
            gsap
              .timeline({
                scrollTrigger: { trigger: dwells[i], start: "bottom bottom", end: "bottom top", scrub: true },
              })
              .to($(".room-in", r), { scale: 0.92, y: 30, ease: "none" }, 0)
              .to($(".shade", r), { opacity: 0.7, ease: "none" }, 0),
          );
        });
        scan();
        hats();
        stickers();
        pattern();
      }
      /* aisle 1 · a placement scanner sweeps the garments */
      function scan() {
        const box = $("#scan"),
          order = ["teeBack", "teeFront", "hoodie", "zip"];
        const labs = { hoodie: [40, 68, "Pouch pocket"], zip: [22, 44, "Zipper"] };
        box.insertAdjacentHTML(
          "beforeend",
          order
            .map((k) => {
              const r = M.RANGE[k];
              return `<figure class="gc" data-k="${k}" style="--ar:${(1 / r.ratio).toFixed(4)}"><div class="gc-img"><img src="${r.src}" alt="${r.title}, ${r.art}" loading="lazy">${labs[k] ? `<span class="an-lab" style="left:${labs[k][0]}%;top:${labs[k][1]}%">${labs[k][2]}</span>` : ""}</div>
            <figcaption><span class="mono" style="color:var(--amber)">${r.size}</span><br><b>${r.title}</b><p>${r.note}</p></figcaption></figure>`;
            })
            .join(""),
        );
        const cards = $$(".gc", box);
        cards.forEach((c) => M.annotate($(".gc-img", c), M.RANGE[c.dataset.k]));
        $(".a1-h>div:last-child").insertAdjacentHTML(
          "beforeend",
          '<p class="src mock" style="margin-top:10px">Summer 2025 · Surf &amp; Turf tee and the WestCose emblem pieces</p>',
        );
        const laser = $("#laser");
        const at = (x) =>
          cards.forEach((c) => {
            const im = $(".gc-img", c),
              l = c.offsetLeft,
              w = im.offsetWidth,
              r = M.RANGE[c.dataset.k];
            const v = clamp((x - l) / w) * 100;
            c.style.setProperty("--rv", v + "%");
            const hit = x >= l + (w * r.mark[0]) / 100;
            if (hit !== c.classList.contains("hit")) c.classList.toggle("hit", hit);
          });
        mm.add(STACK, () => {
          const span = () => {
            const a = cards[0].offsetLeft - 20,
              b = cards[cards.length - 1].offsetLeft + cards[cards.length - 1].offsetWidth + 20;
            return [a, b];
          };
          const st = { p: 0 };
          at(-1);
          gsap
            .timeline({
              scrollTrigger: {
                trigger: $(".dwell")[0],
                start: "top 92%",
                end: "bottom bottom",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            })
            .to(laser, { autoAlpha: 1, duration: 0.05 }, 0)
            .to(
              st,
              {
                p: 1,
                duration: 1,
                ease: "none",
                onUpdate: () => {
                  const [a, b] = span(),
                    x = a + (b - a) * st.p;
                  laser.style.transform = `translateX(${x}px)`;
                  at(x);
                },
              },
              0,
            )
            .to(laser, { autoAlpha: 0, duration: 0.05 }, 1);
          return () => at(1e6);
        });
        mm.add("(max-width: 980px), (max-height: 699px), (prefers-reduced-motion: reduce)", () => at(1e6));
      }
      /* aisle 2 · both marks on the same three crowns; the row in focus gets the running stitch */
      const HATS = {
        11: ["Script in a ring", "The full script closed into a round badge, white on the black crown."],
        12: ["LD shield", "Just the LD monogram in a shield: the compact mark, nothing else."],
        13: [
          "Script on a patch",
          "On a white crown the script moves onto a black patch to keep its contrast.",
        ],
        14: ["Shield patch", "A tan shield patch carries the monogram; the patch edge does the framing."],
        21: ["Full script", "The Lafferty Daniels script straight on the crown, with nothing framing it."],
        22: [
          "Script with the flag",
          "The widest version, the flag riding over the script across both front panels.",
        ],
        23: [
          "Outlined script patch",
          "An outlined version of the script on a black patch, for a white crown.",
        ],
        24: [
          "Block-letter patch",
          "The name in block letters on a framed patch: a sharper read than the script.",
        ],
        31: ["Side flag", "Only a compact mark fits the side panel. Here, the little flag."],
        32: ["Side monogram", "The LD monogram in white on the side panel of a black crown."],
        33: ["Side monogram · white crown", "The same monogram, in black, on a white crown."],
        34: ["Side flag · white crown", "The flag in black line on a white crown's side panel."],
      };
      const CAPROWS = [
        {
          crown: "Black crown",
          sw: "#1b1b1c",
          rule: "Crown contrast",
          verdict: "Both marks stitch straight on, in white.",
          s: ["21", "22", "11"],
          m: ["12"],
        },
        {
          crown: "White crown",
          sw: "#f4f2ee",
          rule: "Clean patch edge",
          verdict: "Both move onto a patch for contrast and a clean edge.",
          s: ["13", "23", "24"],
          m: ["14"],
        },
        {
          crown: "Side panel",
          sw: "linear-gradient(90deg,#1b1b1c 50%,#f4f2ee 50%)",
          rule: "Stitchable detail",
          verdict: "Only the compact mark fits and still stitches cleanly.",
          s: null,
          m: ["32", "31", "33", "34"],
        },
      ];
      const CYC =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>';
      function hats() {
        const mx = $("#mx"),
          rb = $$("#rules button"),
          src = (k) => M.GEN + `ld-cap-${k}.webp`;
        const cell = (list, row, col) => {
          if (!list)
            return `<div class="cell no" role="cell"><div class="ci"><img src="${src("21")}" alt=""></div><div class="nofit"><b>Won't stitch here</b><span>The script needs the width of the front panels. Shrunk to a side panel, its letter spaces fill in with thread.</span></div></div>`;
          const k = list[0],
            n = list.length;
          const tg = n > 1 ? "button" : "div";
          return `<${tg} class="cell" role="cell" data-row="${row}" data-col="${col}" data-i="0"><span class="ci"><img src="${src(k)}" alt="${HATS[k][0]}: ${HATS[k][1]}" data-loupe="${src(k)}" data-loupe-label="${HATS[k][0]}" data-loupe-bg="#ffffff" loading="lazy"></span><span class="cf"><b>${HATS[k][0]}</b>${n > 1 ? `<em>${CYC}<span>1 / ${n}</span></em>` : ""}</span></${tg}>`;
        };
        mx.innerHTML =
          `<div class="mx-c0" aria-hidden="true"></div><div class="mx-h" role="columnheader"><b>Full script</b><span class="mono">Lafferty Daniels lettering</span></div><div class="mx-h" role="columnheader"><b>Compact mark</b><span class="mono">LD monogram · flag</span></div>` +
          CAPROWS.map(
            (r, i) =>
              `<div class="mx-row" data-row="${i}" role="row"><div class="mx-lab" role="rowheader"><span class="mono"><i>0${i + 1}</i>${r.rule}</span><b><s style="background:${r.sw}"></s>${r.crown}</b><em>${r.verdict}</em></div>${cell(r.s, i, "s")}${cell(r.m, i, "m")}</div>`,
          ).join("");
        const rows = $$(".mx-row", mx);
        /* tap a cap: the next version from the sheet turns into place */
        $$("button.cell", mx).forEach((b) =>
          listen(b, "click", () => {
            const list = CAPROWS[+b.dataset.row][b.dataset.col],
              i = (+b.dataset.i + 1) % list.length,
              k = list[i],
              img = $("img", b);
            b.dataset.i = i;
            setRow(+b.dataset.row);
            const put = () => {
              img.src = src(k);
              img.alt = `${HATS[k][0]}: ${HATS[k][1]}`;
              img.dataset.loupe = src(k);
              img.dataset.loupeLabel = HATS[k][0];
              $(".cf b", b).textContent = HATS[k][0];
              $(".cf em span", b).textContent = `${i + 1} / ${list.length}`;
            };
            if (reduce) return put();
            gsap
              .timeline()
              .to(img, { rotationY: 80, autoAlpha: 0.2, duration: 0.18, ease: "power2.in" })
              .add(put)
              .to(img, { rotationY: 0, autoAlpha: 1, duration: 0.55, ease: "back.out(1.7)" });
          }),
        );
        /* the row in focus: by the rules list, by a tap, or by scrolling while the aisle is held */
        let cur = -1;
        function setRow(i) {
          if (i === cur) return;
          cur = i;
          rows.forEach((r, k) => r.classList.toggle("on", k === i));
          rb.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
        }
        rb.forEach((b) =>
          listen(b, "click", () => {
            reveal(+b.dataset.row);
            setRow(+b.dataset.row);
          }),
        );
        rows.forEach((r, i) => listen(r, "pointerenter", () => setRow(i)));
        /* rows are stitched in one at a time */
        const shown = new Set();
        function reveal(i) {
          if (shown.has(i)) return;
          shown.add(i);
          const parts = [$(".mx-lab", rows[i]), ...$$(".cell", rows[i])];
          if (reduce) return gsap.set(parts, { autoAlpha: 1 });
          gsap.fromTo(
            parts,
            { autoAlpha: 0, y: 34, rotation: () => gsap.utils.random(-5, 5) },
            { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, stagger: 0.09, ease: "back.out(1.5)" },
          );
        }
        setRow(0);
        mm.add(STACK, () => {
          gsap.set($$(".mx-lab, .cell", mx), { autoAlpha: 0 });
          shown.clear();
          once($(".dwell")[0], () => reveal(0), "bottom 62%");
          ScrollTrigger.create({
            trigger: $$(".dwell")[1],
            start: "top bottom",
            end: "bottom bottom",
            onUpdate: (s) => {
              const p = s.progress;
              if (p > 0.16) reveal(1);
              if (p > 0.46) reveal(2);
              setRow(p < 0.3 ? 0 : p < 0.62 ? 1 : 2);
            },
            onRefresh: (s) => {
              if (s.progress > 0.99) [0, 1, 2].forEach(reveal);
            },
          });
          return () => {
            gsap.set($$(".mx-lab, .cell", mx), { clearProps: "all" });
            [0, 1, 2].forEach((i) => shown.add(i));
          };
        });
        mm.add("(max-width: 980px), (max-height: 699px), (prefers-reduced-motion: reduce)", () => {
          if (reduce) return [0, 1, 2].forEach(reveal);
          rows.forEach((r, i) => {
            gsap.set([$(".mx-lab", r), ...$$(".cell", r)], { autoAlpha: 0 });
            once(
              $(".mx-lab", r),
              () => {
                reveal(i);
                setRow(i);
              },
              "top 82%",
            );
          });
        });
      }
      /* aisle 3 · a sticker slap wall; tap one to trace its die-cut */
      function stickers() {
        const fig = $("#dcFig");
        let dc = null;
        function sel(s, play = true) {
          dc?.reset();
          dc = M.dieCut(fig, s);
          $("#dcPts").textContent = s.cut ? s.cut.pts : "—";
          $("#dcName").textContent = s.label;
          if (play) dc.play(1.8);
        }
        listen($("#dcAgain"), "click", () => dc && dc.play(1.8));
        sel(
          M.STICKERS.find((s) => s.key === "local-menace"),
          false,
        );
        const defs = M.STICKERS.map((s) => ({
          src: s.src,
          label: s.label,
          die: true,
          w: 1,
          k: 0.4,
          onTap: () => sel(s),
        }));
        const choices = $("#stickerChoices");
        choices.innerHTML = M.STICKERS.map(
          (s) =>
            `<button type="button" aria-label="Trace ${s.label}"><img src="${s.src}" alt="" loading="lazy"></button>`,
        ).join("");
        $$("button", choices).forEach((button, i) => listen(button, "click", () => sel(M.STICKERS[i])));
        if (reduce) dc.play();
        once(
          $("#aisle3"),
          () => {
            if (!reduce)
              pile($("#slap"), defs, {
                count: 16,
                base: () => clamp(innerWidth * 0.1, 96, 184),
                section: $("#aisle3"),
                kickOnReturn: false,
                clickSpawn: true,
                cap: 26,
              });
            delay(() => dc && dc.play(2.2), reduce ? 0 : 900);
            delay(() => $("#slapSign").classList.add("on"), reduce ? 0 : 1400);
          },
          "top 78%",
        );
      }
      /* aisle 4 · the flag becomes a repeat, the repeat becomes a polo */
      function pattern() {
        const steps = $$("#psteps li"),
          tag = $("#pvTag"),
          T = ["01 · The mark", "02 · The repeat", "03 · Polo and cap"];
        const setStep = (i) => {
          steps.forEach((s, k) => s.classList.toggle("on", k === i));
          tag.textContent = T[i];
        };
        mm.add(STACK, () => {
          gsap.set("#pvRep", { "--r": "0%", backgroundSize: "260%" });
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: $$(".dwell")[3],
                start: "top 75%",
                end: "bottom bottom",
                scrub: 0.7,
                onUpdate: (s) => setStep(s.progress < 0.34 ? 0 : s.progress < 0.66 ? 1 : 2),
              },
            })
            .to("#pvFlag", { scale: 0.16, duration: 0.3, ease: "power2.in" }, 0.1)
            .to("#pvRep", { "--r": "150%", backgroundSize: "100%", duration: 0.34, ease: "power2.out" }, 0.2)
            .to("#pvFlag", { autoAlpha: 0, duration: 0.06 }, 0.36)
            .fromTo(
              "#pvPolo",
              { opacity: 0, yPercent: 12 },
              { opacity: 1, yPercent: 0, duration: 0.22, ease: "power2.out" },
              0.66,
            )
            .to({}, { duration: 0.1 });
        });
        mm.add("(max-width: 980px), (max-height: 699px), (prefers-reduced-motion: reduce)", () => {
          gsap.set("#pvFlag", { autoAlpha: 0 });
          gsap.set("#pvPolo", { opacity: 1 });
          setStep(2);
        });
        if (!reduce) {
          const roll = gsap.to("#cwT", {
            yPercent: -50,
            ease: "none",
            duration: 50,
            repeat: -1,
            paused: true,
          });
          observe($("#cwT"), ([entry]) => (entry.isIntersecting ? roll.play() : roll.pause()));
        }
      }

      /* ================= 4 · Surf & Turf on one roll of film ================= */
      function strip() {
        const reel = $("#reel"),
          frs = $$(".fr", reel),
          pin = $(".strip-pin"),
          hud = $$("#hud span:not(.bar)");
        const ink = M.DATA.plates["surf-turf"];
        if (ink) $("#inkSw").style.background = ink.ink;
        const checks = $$("#check li");
        const tick = (p) => checks.forEach((li, i) => li.classList.toggle("on", p > 0.12 + i * 0.17));
        /* the print pass: underbase, flash, cream */
        const printTL = () => {
          const pass = $("#pass"),
            st = { p: 0 };
          const upd = () => {
            const t = st.p * 2.6;
            tick(st.p);
            pass.textContent =
              t <= 0
                ? "Black blank"
                : t < 1.06
                  ? "Pass 1 · White underbase"
                  : t < 1.5
                    ? "Flash cure"
                    : t < 2.56
                      ? "Pass 2 · Cream"
                      : "Printed · 2 screens";
            $("#p1").classList.toggle("on", t > 0.02);
            $("#p2").classList.toggle("on", t > 1.53);
          };
          return gsap
            .timeline({ defaults: { ease: "none" } })
            .to(st, { p: 1, duration: 2.6, onUpdate: upd }, 0)
            .to("#mesh", { opacity: 0.85, duration: 0.15 }, 0)
            .fromTo("#sq", { left: "-8%" }, { left: "103%", duration: 0.9 }, 0.15)
            .fromTo(
              "#plU",
              { clipPath: "inset(0 100% 0 0)" },
              { clipPath: "inset(0 -2% 0 0)", duration: 0.9 },
              0.15,
            )
            .to("#mesh", { opacity: 0, duration: 0.1 }, 1.06)
            .to("#flash", { opacity: 1, duration: 0.12 }, 1.1)
            .to("#flash", { opacity: 0, duration: 0.2 }, 1.3)
            .to("#mesh", { opacity: 0.85, duration: 0.12 }, 1.5)
            .fromTo("#sq", { left: "-8%" }, { left: "103%", duration: 0.9, immediateRender: false }, 1.62)
            .fromTo(
              "#plI",
              { clipPath: "inset(0 100% 0 0)" },
              { clipPath: "inset(0 -2% 0 0)", duration: 0.9 },
              1.62,
            )
            .to("#mesh", { opacity: 0, duration: 0.12 }, 2.52);
        };
        /* DTF: on film, pressed, peeled */
        const peelTL = () => {
          const s = $("#dtfState"),
            st = { t: 0 };
          return gsap
            .timeline({ defaults: { ease: "none" } })
            .to(
              st,
              {
                t: 1.6,
                duration: 1.6,
                onUpdate: () => {
                  s.textContent =
                    st.t < 0.4
                      ? "On film · transparent background"
                      : st.t < 1.3
                        ? "Pressed onto a black blank"
                        : "Film peeled · the print stays";
                },
              },
              0,
            )
            .to("#fab", { opacity: 1, duration: 0.3 }, 0.35)
            .to("#heat", { opacity: 1, duration: 0.15 }, 0.4)
            .to("#heat", { opacity: 0, duration: 0.25 }, 0.62)
            .fromTo(
              "#film",
              { rotationY: 0, x: 0 },
              { rotationY: -118, x: -8, duration: 0.6, ease: "power1.in" },
              0.85,
            );
        };
        /* proofs: dimensions draw on, then the stamp */
        const proofTL = () => {
          const tl = gsap.timeline();
          $$(".dim .d").forEach((p) => {
            const l = p.getTotalLength();
            tl.fromTo(
              p,
              { strokeDasharray: l, strokeDashoffset: l },
              { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" },
              0,
            );
          });
          return tl
            .fromTo(".dim text", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, stagger: 0.08 }, 0.3)
            .fromTo(
              "#okStamp",
              { scale: 2.4, autoAlpha: 0, rotation: -24 },
              { scale: 1, autoAlpha: 0.92, rotation: -10, duration: 0.3, ease: "back.out(2.2)" },
              0.7,
            );
        };
        mm.add(DESK, () => {
          const X = (i) => () => -(frs[i].offsetLeft + frs[i].offsetWidth / 2 - pin.clientWidth / 2);
          const stops = () => frs.map((f, i) => X(i)());
          const setHud = () => {
            const x = gsap.getProperty(reel, "x"),
              s = stops();
            let n = 0,
              d = 1e9;
            s.forEach((v, i) => {
              if (Math.abs(v - x) < d) {
                d = Math.abs(v - x);
                n = i;
              }
            });
            const k = [0, 1, 2, 2, 3][n];
            hud.forEach((h, i) => h.classList.toggle("on", i === k));
          };
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: "#strip",
              start: "top top",
              end: () => "+=" + innerHeight * 6,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
              onUpdate: (s) => {
                $("#hudBar").style.transform = `scaleX(${s.progress})`;
                setHud();
              },
            },
          });
          tl.fromTo(reel, { x: X(0) }, { x: X(0), duration: 0.5 })
            .to(reel, { x: X(1), duration: 1, ease: "power2.inOut" })
            .add(proofTL())
            .to({}, { duration: 0.4 })
            .to(reel, { x: X(2), duration: 1, ease: "power2.inOut" })
            .add(printTL())
            .to(reel, { x: X(3), duration: 1, ease: "power2.inOut" })
            .add(peelTL())
            .to(reel, { x: X(4), duration: 1, ease: "power2.inOut" })
            .to({}, { duration: 0.6 });
          return () => {
            gsap.set(reel, { clearProps: "transform" });
          };
        });
        mm.add("(max-width: 980px)", () => {
          if (reduce) return;
          gsap.timeline({ scrollTrigger: { trigger: "#sheet", start: "top 70%" } }).add(proofTL());
          gsap
            .timeline({ scrollTrigger: { trigger: "#bed", start: "top 70%", end: "bottom 35%", scrub: 0.6 } })
            .add(printTL());
          gsap
            .timeline({
              scrollTrigger: { trigger: "#dtfv", start: "top 70%", end: "bottom 40%", scrub: 0.6 },
            })
            .add(peelTL());
        });
        if (reduce) {
          gsap.set(["#plU", "#plI"], { clipPath: "inset(0 -2% 0 0)" });
          gsap.set("#sq", { autoAlpha: 0 });
          gsap.set("#okStamp", { autoAlpha: 0.92 });
          gsap.set("#fab", { opacity: 1 });
          gsap.set("#film", { autoAlpha: 0 });
          $("#pass").textContent = "Printed · 2 screens";
          $("#dtfState").textContent = "Film peeled · the print stays";
          tick(1);
          $$(".plist li").forEach((li) => li.classList.add("on"));
        } else
          gsap.from(".f1 .poster img", {
            clipPath: "inset(100% 0 0 0)",
            duration: 1.4,
            ease: "expo.out",
            scrollTrigger: { trigger: "#strip", start: "top 70%" },
          });
        /* crops for each channel */
        const C = [
          ["Listing · 1:1", 0, 10, 100, 80],
          ["Feed · 4:5", 0, 0, 100, 100],
          ["Story · 9:16", 14.8, 0, 70.3, 100],
          ["Banner · 1.91:1", 0, 24, 100, 41.9],
        ];
        const fr = $("#cropFrame"),
          lab = $("#cropLab"),
          setC = (c) => ({ left: c[1] + "%", top: c[2] + "%", width: c[3] + "%", height: c[4] + "%" });
        gsap.set(fr, setC(C[0]));
        if (!reduce) {
          const tl = gsap.timeline({ repeat: -1, paused: true });
          C.slice(1)
            .concat([C[0]])
            .forEach((c) =>
              tl.to(
                fr,
                Object.assign(setC(c), {
                  duration: 0.9,
                  ease: "power3.inOut",
                  onStart: () => (lab.textContent = c[0]),
                }),
                "+=1.3",
              ),
            );
          ScrollTrigger.create({
            trigger: "#strip",
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => (s.isActive ? tl.play() : tl.pause()),
          });
        }
      }

      /* ================= 5 · the handoff: pick where a file is going ================= */
      const ICON = {
        printer:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg>',
        listing:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16l-1.5 12.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M8.5 7a3.5 3.5 0 0 1 7 0"/></svg>',
        social:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/></svg>',
        archive:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 4h18v5H3zM5 9v10.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4"/></svg>',
      };
      const FOLDER =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2.5h9A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg>';
      const PDF =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
      const KIT = [
        {
          t: "Artwork",
          d: "The agreed original designs, plus editable source formats where scoped.",
          files: [
            ["SurfTurf_Back_Master.ai", "Editable source · full back", "archive"],
            ["SurfTurf_Chest_Master.ai", "Editable source · chest version", "archive"],
            ["SurfTurf_Artwork.pdf", "Vector PDF of both placements", "archive"],
          ],
        },
        {
          t: "Production",
          d: "Sized exports, separations, the light-blank variant, the approval proof and the placement sheet.",
          files: [
            ["SurfTurf_Back_12in_Seps.pdf", "One film per ink: white underbase, then cream", "printer"],
            ["SurfTurf_Chest_3.5in_DTF.png", "Full-color chest art, transparent, at size", "printer"],
            ["SurfTurf_Chest_LightBlank.pdf", "Dark-ink variant for light blanks", "printer"],
            ["SurfTurf_Placement_Sheet.pdf", "Blank, placement, dimensions, art version", "printer"],
            ["SurfTurf_Approval_Proof_v3.pdf", "The signed-off proof the run is matched to", "printer"],
          ],
        },
        {
          t: "Launch",
          d: "The quoted mockups, listing imagery and social or ad crops.",
          files: [
            ["SurfTurf_Front_Mockup.png", "Front view on the chosen blank", "listing"],
            ["SurfTurf_Back_Mockup.png", "Back view on the chosen blank", "listing"],
            ["SurfTurf_Listing_1x1.jpg", "Square main image for the product page", "listing"],
            ["SurfTurf_Social_4x5.jpg", "Feed post crop", "social"],
            ["SurfTurf_Story_9x16.jpg", "Story crop", "social"],
          ],
        },
      ];
      const TYPE = { ai: "#ff9a3c", pdf: "#ef5f4f", png: "#57d8c6", jpg: "#9fc5d3" };
      const TO = {
        printer: {
          t: "Your printer",
          c: "var(--amber)",
          say: "Everything needed to run the job: one film per ink for screen print, the sized transparent file for DTF, and the sheet that says exactly where it goes.",
          cap: ["demo", "Sample separation and export from the approved Surf & Turf art"],
        },
        listing: {
          t: "Product listing",
          c: "var(--teal)",
          say: "The pictures that go straight onto the product page: a square main image, then the front and back on the chosen blank.",
          cap: ["mock", "Surf & Turf product views, laid out as a listing"],
        },
        social: {
          t: "Social & ads",
          c: "var(--pink)",
          say: "Crops cut from the campaign images and sized for the channel: a 4:5 feed post and a 9:16 story.",
          cap: ["styled", "Summer 2025 campaign images, cropped per channel"],
        },
        archive: {
          t: "Your files",
          c: "var(--blue)",
          say: "The masters stay with you, so the art can be reprinted, resized or reworked for the next drop.",
          cap: ["art", "Surf & Turf · the full illustration and the chest version"],
        },
      };
      function bayVis(k) {
        const S = PM,
          fig = (f, src, alt, cls = "", lab) =>
            `<figure class="${cls}" data-f="${f}"><img src="${src}" alt="${alt}"><figcaption>${lab || f.replace("SurfTurf_", "")}</figcaption></figure>`;
        if (k === "printer")
          return `<div class="bv bv-pr">${fig("SurfTurf_Back_12in_Seps.pdf", GEN + "surf-turf-under.webp", "Plate 1, the white underbase", "", "Seps · plate 1")}${fig("SurfTurf_Back_12in_Seps.pdf", GEN + "surf-turf-ink.webp", "Plate 2, the cream ink", "", "Seps · plate 2")}${fig("SurfTurf_Chest_3.5in_DTF.png", S + "westcose-summer-2025-surf-turf-chest-art.webp", "Chest art on a transparent background", "chk", "Chest DTF.png")}</div>`;
        if (k === "listing")
          return `<div class="bv bv-li">${fig("SurfTurf_Listing_1x1.jpg", S + "westcose-summer-2025-surf-turf-deck.webp", "Square listing image of the tee on a boat deck", "main")}${fig("SurfTurf_Front_Mockup.png", S + "westcose-summer-2025-surf-turf-front.webp", "Front mockup", "lt")}${fig("SurfTurf_Back_Mockup.png", S + "westcose-summer-2025-surf-turf-back.webp", "Back mockup", "lt")}</div>`;
        if (k === "social")
          return `<div class="bv bv-so">${fig("SurfTurf_Social_4x5.jpg", S + "westcose-summer-2025-surf-turf-deck.webp", "Feed crop of the tee on a boat deck", "p45")}${fig("SurfTurf_Story_9x16.jpg", S + "westcose-summer-2025-surf-turf-campaign.webp", "Story crop of the campaign image", "p916")}</div>`;
        return `<div class="bv bv-ar">${fig("SurfTurf_Back_Master.ai", PM + "westcose-art-surf-turf.webp", "The full Surf and Turf illustration", "big")}${fig("SurfTurf_Chest_Master.ai", S + "westcose-summer-2025-surf-turf-chest-art.webp", "The chest version", "ch")}<span class="pdf" data-f="SurfTurf_Artwork.pdf">${PDF}Artwork.pdf · both placements, vector</span></div>`;
      }
      function board() {
        const kit = $("#kit"),
          groups = $("#kitGroups"),
          bay = $("#bay"),
          dq = $("#kitQ");
        const all = KIT.flatMap((g) => g.files),
          keys = Object.keys(TO);
        dq.insertAdjacentHTML(
          "beforeend",
          keys
            .map(
              (k) =>
                `<button class="chip" aria-pressed="false" data-d="${k}" style="--dc:${TO[k].c}"><i></i>${TO[k].t}<em>${all.filter((f) => f[2] === k).length}</em></button>`,
            )
            .join(""),
        );
        const row = (f) => {
          const ext = f[0].split(".").pop();
          return `<li class="fi" tabindex="0" data-d="${f[2]}" data-f="${f[0]}" style="--dc:${TO[f[2]].c}"><span class="ft" style="--tc:${TYPE[ext]}">${ext.toUpperCase()}</span><div><b>${f[0].replace(/_/g, "_<wbr>")}</b><span>${f[1]}</span><em class="to">${ICON[f[2]]}${TO[f[2]].t}</em></div></li>`;
        };
        groups.innerHTML = KIT.map(
          (g) =>
            `<div class="grp"><header><span class="gi">${FOLDER}</span><div><h3>${g.t}</h3><span class="mono">${g.files.length} files</span></div></header><p class="gd">${g.d}</p><ul class="fl-list">${g.files.map(row).join("")}</ul></div>`,
        ).join("");
        const rows = $$(".fi", groups);
        let cur = null,
          auto = true,
          timer = 0;
        function mark(file) {
          rows.forEach((li) => li.classList.toggle("me", li === file));
          $$("[data-f]", bay).forEach((f) =>
            f.classList.toggle("me", !!file && f.dataset.f === file.dataset.f),
          );
        }
        function pick(k, file = null) {
          if (k !== cur) {
            cur = k;
            const D = TO[k],
              list = all.filter((f) => f[2] === k);
            kit.classList.add("pick");
            kit.style.setProperty("--dc", D.c);
            rows.forEach((li) => li.classList.toggle("hit", li.dataset.d === k));
            $$(".grp", groups).forEach((g) => g.classList.toggle("off", !$(`.fi[data-d="${k}"]`, g)));
            $$("button", dq).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.d === k)));
            bay.innerHTML = `<div class="bay-h"><span class="ic">${ICON[k]}</span><div><small class="mono">Goes to · ${list.length} files</small><b>${D.t}</b></div></div><p class="bay-say">${D.say}</p>${bayVis(k)}<ul class="bay-files">${list.map((f) => `<li><i></i>${f[0]}</li>`).join("")}</ul><p class="src ${D.cap[0]}">${D.cap[1]}</p>`;
            if (!reduce)
              gsap.from(bay.children, {
                autoAlpha: 0,
                y: 14,
                duration: 0.55,
                stagger: 0.05,
                ease: "power3.out",
              });
            if (!reduce)
              gsap.from($$(".bv>*", bay), {
                scale: 0.92,
                autoAlpha: 0,
                duration: 0.6,
                stagger: 0.07,
                ease: "back.out(1.6)",
                delay: 0.1,
              });
          }
          mark(file);
        }
        const stop = () => {
          auto = false;
          stopRepeating(timer);
        };
        $$("button", dq).forEach((b) =>
          listen(b, "click", () => {
            stop();
            pick(b.dataset.d);
          }),
        );
        rows.forEach((li) => {
          const go = () => {
            stop();
            pick(li.dataset.d, li);
          };
          listen(li, "click", go);
          listen(li, "focus", go);
          if (fine.matches) listen(li, "pointerenter", go);
        });
        pick("printer");
        if (!reduce)
          ScrollTrigger.create({
            trigger: kit,
            start: "top 70%",
            end: "bottom 30%",
            onToggle: (s) => {
              stopRepeating(timer);
              if (s.isActive && auto)
                timer = repeat(() => {
                  if (auto) pick(keys[(keys.indexOf(cur) + 1) % keys.length]);
                }, 4600);
            },
          });
        /* the folder unzips: three folders deal out of one stack as the kit arrives */
        mm.add(DESK, () => {
          const g = $$(".grp", groups);
          gsap
            .timeline({ scrollTrigger: { trigger: kit, start: "top 92%", end: "top 38%", scrub: 0.8 } })
            .from(
              g,
              {
                x: (i) => (1 - i) * g[0].offsetWidth * 1.04,
                y: 70,
                rotation: (i) => [-7, 3, 9][i],
                scale: 0.9,
                ease: "power2.out",
                stagger: 0.04,
              },
              0,
            )
            .from(bay, { x: 70, rotation: 3, autoAlpha: 0, ease: "power2.out" }, 0.25);
        });
        if (!reduce)
          once(
            kit,
            () =>
              gsap.from(
                rows.map((r) => r.children),
                { autoAlpha: 0, x: -12, duration: 0.5, stagger: 0.035, ease: "power3.out" },
              ),
            "top 62%",
          );
        /* sourcing: the run picks the route */
        const Q = [
          ["A few samples", 0],
          ["A short run", 0],
          ["A bigger tee order", 1],
          ["Hats, patches or stickers", 2],
        ];
        $("#runQ").insertAdjacentHTML(
          "beforeend",
          Q.map(
            (q, i) => `<button class="chip" aria-pressed="${i === 0}" data-q="${i}">${q[0]}</button>`,
          ).join(""),
        );
        $("#routes").innerHTML = M.SOURCING.map(
          (s) => `<div class="route"><em class="mono">${s.tag}</em><b>${s.t}</b><p>${s.d}</p></div>`,
        ).join("");
        const routes = $$(".route");
        const pickQ = (i) => {
          $$("#runQ [data-q]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.q === i)));
          routes.forEach((r, k) => {
            r.classList.remove("lit");
            if (k === Q[i][1]) {
              void r.offsetWidth;
              r.classList.add("lit");
            }
          });
        };
        $$("#runQ [data-q]").forEach((b) => listen(b, "click", () => pickQ(+b.dataset.q)));
        once("#routes", () => pickQ(0), "top 80%");
        $("#ask").innerHTML = M.ASK.map(
          (a, i) => `<li><i>0${i + 1}</i><div><b>${a[0]}</b><span>${a[1]}</span></div></li>`,
        ).join("");
      }

      /* ================= close: open late, under a light leak ================= */
      function closing() {
        const c = $("#leak");
        if (!reduce) {
          const wide = innerWidth > 980,
            fa = innerWidth / innerHeight,
            ta = 1122 / 1402;
          film(c, "/api/proof-media/westcose-summer-2026-low-tide-high-risk-motel.webp", {
            c1: "#ff513c",
            c2: "#ffb547",
            intensity: 0.7,
            seed: 3.7,
            bg: "#0b0a0d",
            fit: wide ? (fa / ta) * 1.04 : 1,
            shift: wide ? 0.26 : 0,
            dark: 0.25,
          });
        } else c.classList.add("nogl");
        once("#start", () => $("#late").classList.add("on"), "top 55%");
      }

      hero();
      featured();
      aisles();
      strip();
      board();
      closing();
      root.classList.add("is-enhanced");
      splitReveal();
      rise();
      magnets();
      loupe();
    })();
    refresh();
    document.fonts.ready.then(refresh);
  } catch (error) {
    dispose();
    throw error;
  }

  return dispose;
}
