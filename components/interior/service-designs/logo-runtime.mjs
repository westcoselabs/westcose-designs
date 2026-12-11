import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { createDesignScope } from "./design-scope";
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";

export function mountDesign(root) {
  const { $, $$, run, listen, delay, observe, frameRequest, cancelFrame, onCleanup, signal, dispose } =
    createDesignScope(root);
  const refresh = run(() => ScrollTrigger.refresh());

  try {
    run(() => {
      const clamp = (value, minimum = 0, maximum = 1) => Math.min(maximum, Math.max(minimum, value));
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lerp = (a, b, t) => a + (b - a) * t;
      const desktop = matchMedia("(min-width: 981px)");
      const PM = "/api/proof-media/";
      const IMG = `${PM}service-logo-`;
      let unlockDialog = () => {};

      const imgs = {};
      const loadSrc = (src) =>
        imgs[src] ||
        (imgs[src] = new Promise((res, rej) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = rej;
          im.src = src;
        }));
      const loadLogo = (n) => loadSrc(`${IMG}${n}.webp`);
      const setMask = (el, url) => el.style.setProperty("--mask", `url("${url}")`);
      /* show a region (source pixels) of an image as an element's background */
      function setCrop(el, url, W, H, x, y, w, h) {
        el.style.backgroundImage = `url("${url}")`;
        el.style.backgroundSize = `${(W / w) * 100}% ${(H / h) * 100}%`;
        el.style.backgroundPosition = `${(x / (W - w)) * 100}% ${(y / (H - h)) * 100}%`;
      }

      function makeGL(canvas, frag) {
        const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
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
        return { gl, u };
      }
      /* full-screen shader that only runs while its canvas is on screen */
      function shaderLoop(canvas, frag, { scale = 0.5, setUniforms } = {}) {
        const G = makeGL(canvas, frag);
        if (!G) return;
        const { gl, u } = G;
        let vis = false,
          raf = 0;
        const t0 = performance.now();
        const size = () => {
          const s = Math.min(devicePixelRatio, 1.5) * scale;
          canvas.width = Math.round(canvas.clientWidth * s);
          canvas.height = Math.round(canvas.clientHeight * s);
          gl.viewport(0, 0, canvas.width, canvas.height);
        };
        size();
        listen(window, "resize", size);
        const frame = () => {
          gl.uniform2f(u.u_resolution, canvas.width, canvas.height);
          gl.uniform1f(u.u_time, reduce ? 6 : (performance.now() - t0) / 1000);
          if (setUniforms) setUniforms(gl, u);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (vis && !reduce) raf = frameRequest(frame);
        };
        observe(canvas, ([en]) => {
          vis = en.isIntersecting;
          cancelFrame(raf);
          if (vis) frame();
        });
      }

      /* ===== HERO — liquid-glass loupe over a drifting wall of marks (optics from design/glass-lens.glsl) ===== */
      const POOL = {
        "ryde-round": "Ryde — Roundel",
        "ur-circle": "Undr Ridn — Brush mark",
        "vested-hex": "Vested — Hex badge",
        "proformance-circle": "Proformance — Roundel",
        "eightysixd-heritage": "Eighty Sixd — Heritage seal",
        klean: "Klean — Wordmark",
        "eg-collective": "EG Collective — Lockup",
        "smoke-bomb": "Smoke Bomb — Mascot",
        "eightysixd-head": "Eighty Sixd — Icon",
        "full-cycle-orange": "Full Cycle — Script",
        remedies: "Remedies — Wordmark",
        "ryde-box": "Ryde — Box mark",
        "vested-shield": "Vested — Shield",
        "proformance-badge": "Proformance — Badge",
        "eightysixd-axes": "Eighty Sixd — Axes crest",
        "ur-box": "Undr Ridn — Box mark",
        "active-lifestyle": "Active Lifestyle — Badge",
        "patch-logo": "WestCose — Seal",
        "visionary-script": "Visionary — Script",
        "nineteenth-hole": "19th Hole — Lockup",
        "full-cycle-sky": "Full Cycle — Sky",
        "vested-badge": "Vested — Badge",
        "eightysixd-85d": "Eighty Sixd — Monogram",
      };
      const INVERT = new Set(["visionary-script", "nineteenth-hole"]);
      const WALL_FRAG = `precision highp float;
      uniform sampler2D u_atlas; uniform vec2 u_res; uniform float u_dpr; uniform vec2 u_atlasSize; uniform float u_scale;
      uniform float u_tile; uniform float u_stripW; uniform float u_rows; uniform float u_off[8];
      uniform vec2 u_lens; uniform float u_R; uniform float u_zoom; uniform vec2 u_vel; uniform float u_time; uniform float u_show;
      float rowOff(float r){float o=0.;for(int i=0;i<8;i++){if(float(i)==r)o=u_off[i];}return o;}
      vec4 wall(vec2 p){float r=floor(p.y/u_tile);float rr=mod(r,u_rows);float x=mod(p.x+rowOff(rr),u_stripW);
        return texture2D(u_atlas,vec2(x,rr*u_tile+mod(p.y,u_tile))*u_scale/u_atlasSize);}
      vec3 field(vec2 uv,float t){float v=sin(uv.x*3.+t)+sin(uv.y*3.7-t*.8)+sin((uv.x+uv.y)*2.3+t*.6)+sin(length(uv-.5)*6.-t);v*=.25;
        vec3 c=mix(vec3(.040,.044,.044),vec3(.062,.098,.082),smoothstep(-.6,.9,v));
        return mix(c,vec3(.15,.075,.045),smoothstep(.35,1.,sin(uv.x*2.1-t*.7+v*2.))*.45);}
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float surfaceHeight(float t){float s=1.-t;float s4=s*s*s*s;return pow(1.-s4,.25);}
      float refractDisp(float sinI,float slope,float n){float sinR=clamp(sinI/n,-.9999,.9999);return sinR*inversesqrt(1.-sinR*sinR)-slope;}
      void main(){
        vec2 css=u_res/u_dpr; vec2 p=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y)/u_dpr;
        vec2 uv=p/css; float t=u_time*.12;
        vec3 base=field(uv*vec2(1.6,1.),t);
        vec4 w=wall(p); float lum=dot(w.rgb,vec3(.299,.587,.114));
        vec3 outC=mix(base,mix(vec3(lum),w.rgb,.12)*.40,w.a*.9);
        vec2 q=p-u_lens; float sp=length(u_vel); vec2 vd=sp>.001?u_vel/sp:vec2(1.,0.);
        float st=clamp(sp*.010,0.,.24);
        vec2 ql=vec2(dot(q,vd)/(1.+st),dot(q,vec2(-vd.y,vd.x))*(1.+st*.45));
        float dist=length(ql); float R=u_R*u_show; float d=R-dist;
        outC*=1.-(1.-smoothstep(0.,46.,-d))*step(d,0.)*.38;
        vec3 col=outC;
        if(d>-1.5&&R>1.){
          float edgeW=R*.42; float tt=clamp(d/edgeW,0.,1.);
          float slope=min((surfaceHeight(clamp(tt+.002,0.,1.))-surfaceHeight(clamp(tt-.002,0.,1.)))/.004,14.);
          float sinI=slope*inversesqrt(1.+slope*slope);
          vec2 outward=dist>.001?q/length(q):vec2(0.); float k=9.;
          float dR=-refractDisp(sinI,slope,1.30)*k, dG=-refractDisp(sinI,slope,1.34)*k, dB=-refractDisp(sinI,slope,1.38)*k;
          vec2 c=u_lens+q/u_zoom;
          vec4 sR=wall(c+outward*dR), sG=wall(c+outward*dG), sB=wall(c+outward*dB);
          vec3 lb=field((c/css)*vec2(1.6,1.),t)*1.35+vec3(.03,.032,.03);
          vec3 inC=vec3(mix(lb.r,sR.r,sR.a),mix(lb.g,sG.g,sG.a),mix(lb.b,sB.b,sB.a));
          vec3 N=normalize(vec3(outward*slope*.55,1.)); vec3 Rf=reflect(-normalize(vec3(-.55,-.65,.75)),N);
          inC+=vec3(pow(max(Rf.z,0.),36.)*.55+pow(1.-N.z,2.2)*.22);
          inC+=vec3(1.)*exp(-pow(d*.9,2.))*.32;
          col=mix(outC,inC,smoothstep(-1.,1.,d));
        }
        col+=(hash(gl_FragCoord.xy+fract(u_time)*91.7)-.5)*.035;
        gl_FragColor=vec4(col,1.);
      }`;
      function wallHero({ canvas, tag, name, zoom }) {
        if (reduce) return;
        const G = makeGL(canvas, WALL_FRAG);
        if (!G) return;
        const { gl, u } = G,
          hero = canvas.closest("section");
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) =>
          gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE),
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE),
          names = Object.keys(POOL),
          N = 8;
        let tile = 200,
          rows = 5,
          scale = 2,
          layout = [],
          atlasW = 1,
          atlasH = 1;
        const off = new Float32Array(8);
        async function build() {
          const ims = await Promise.all(names.map((name) => loadLogo(name).catch(() => null)));
          if (signal.aborted) return;
          tile = Math.round(clamp(innerWidth * 0.15, 150, 236));
          rows = Math.min(8, Math.ceil(canvas.clientHeight / tile) + 1);
          scale = Math.min(2, maxTex / (N * tile));
          atlasW = Math.round(N * tile * scale);
          atlasH = Math.round(rows * tile * scale);
          const c = document.createElement("canvas");
          c.width = atlasW;
          c.height = atlasH;
          const x = c.getContext("2d");
          x.scale(scale, scale);
          layout = [];
          let k = 0;
          for (let r = 0; r < rows; r++) {
            const row = [];
            for (let i = 0; i < N; i++) {
              const idx = (k++ * 7 + r * 3) % names.length,
                n = names[idx];
              row.push(n);
              const ox = i * tile,
                oy = r * tile;
              x.strokeStyle = "rgba(236,232,220,.07)";
              x.strokeRect(ox + 0.5, oy + 0.5, tile - 1, tile - 1);
              x.fillStyle = "rgba(236,232,220,.35)";
              [
                [6, 6],
                [tile - 6, 6],
                [6, tile - 6],
                [tile - 6, tile - 6],
              ].forEach(([a, b]) => {
                x.fillRect(ox + a - 4, oy + b, 8, 1);
                x.fillRect(ox + a, oy + b - 4, 1, 8);
              });
              x.font = `500 ${Math.round(tile * 0.045)}px "JetBrains Mono", monospace`;
              x.fillStyle = "rgba(236,232,220,.42)";
              x.textBaseline = "top";
              x.fillText(
                `${String.fromCharCode(65 + r)}-${String(i + 1).padStart(2, "0")}`,
                ox + 14,
                oy + 14,
              );
              x.fillStyle = "rgba(236,232,220,.62)";
              x.textBaseline = "bottom";
              x.fillText(POOL[n].toUpperCase().slice(0, 26), ox + 14, oy + tile - 12);
              const im = ims[idx];
              if (!im) continue;
              const box = tile * 0.58,
                s = Math.min(box / im.naturalWidth, box / im.naturalHeight),
                w = im.naturalWidth * s,
                h = im.naturalHeight * s;
              x.filter = INVERT.has(n) ? "invert(.9)" : "none";
              x.drawImage(im, ox + (tile - w) / 2, oy + (tile - h) / 2 - tile * 0.03, w, h);
              x.filter = "none";
            }
            layout.push(row);
          }
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
          for (let r = 0; r < 8; r++) off[r] = (r * 137) % (N * tile);
        }
        let dpr = 1;
        const size = () => {
          dpr = Math.min(devicePixelRatio || 1, 1.75);
          canvas.width = Math.round(canvas.clientWidth * dpr);
          canvas.height = Math.round(canvas.clientHeight * dpr);
          gl.viewport(0, 0, canvas.width, canvas.height);
        };
        const lens = {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          tx: 0,
          ty: 0,
          R: 160,
          tR: 160,
          zoom: 2.2,
          tZoom: 2.2,
          show: 0,
          idle: true,
        };
        const baseR = () => clamp(innerWidth * 0.12, 96, 190);
        let lastMove = 0;
        size();
        lens.x = lens.tx = canvas.clientWidth * 0.68;
        lens.y = lens.ty = canvas.clientHeight * 0.45;
        lens.R = lens.tR = baseR();
        let rt;
        listen(window, "resize", () => {
          clearTimeout(rt);
          rt = delay(() => {
            size();
            lens.tR = baseR();
            build();
          }, 150);
        });
        listen(hero, "pointermove", (e) => {
          const r = canvas.getBoundingClientRect();
          lens.tx = e.clientX - r.left;
          lens.ty = e.clientY - r.top;
          lens.idle = false;
          lastMove = performance.now();
        });
        listen(hero, "pointerdown", (e) => {
          if (e.target.closest("a")) return;
          lens.tR = baseR() * 1.32;
          lens.tZoom = 3.1;
        });
        listen(window, "pointerup", () => {
          lens.tR = baseR();
          lens.tZoom = 2.2;
        });
        listen(hero, "pointerleave", () => {
          lens.idle = true;
        });
        let vis = true,
          raf = 0,
          last = performance.now();
        const t0 = last;
        function frame(now) {
          const dt = Math.min((now - last) / 1000, 1 / 20);
          last = now;
          const t = (now - t0) / 1000;
          if (lens.idle || now - lastMove > 4000) {
            const W = canvas.clientWidth,
              H = canvas.clientHeight;
            lens.tx = W * (0.66 + 0.16 * Math.sin(t * 0.31));
            lens.ty = H * (0.44 + 0.2 * Math.sin(t * 0.47 + 1.2));
          }
          const k = 120,
            c = 2 * Math.sqrt(k) * 0.78;
          lens.vx += ((lens.tx - lens.x) * k - lens.vx * c) * dt;
          lens.vy += ((lens.ty - lens.y) * k - lens.vy * c) * dt;
          lens.x += lens.vx * dt;
          lens.y += lens.vy * dt;
          lens.R = lerp(lens.R, lens.tR, 1 - Math.exp(-dt * 10));
          lens.zoom = lerp(lens.zoom, lens.tZoom, 1 - Math.exp(-dt * 8));
          lens.show = lerp(lens.show, 1, 1 - Math.exp(-dt * 3));
          if (!reduce) for (let r = 0; r < 8; r++) off[r] += (r % 2 ? -1 : 1) * (12 + r * 3.5) * dt;
          gl.uniform1i(u.u_atlas, 0);
          gl.uniform2f(u.u_res, canvas.width, canvas.height);
          gl.uniform1f(u.u_dpr, dpr);
          gl.uniform2f(u.u_atlasSize, atlasW, atlasH);
          gl.uniform1f(u.u_scale, scale);
          gl.uniform1f(u.u_tile, tile);
          gl.uniform1f(u.u_stripW, N * tile);
          gl.uniform1f(u.u_rows, rows);
          gl.uniform1fv(u.u_off, off);
          gl.uniform2f(u.u_lens, lens.x, lens.y);
          gl.uniform1f(u.u_R, lens.R);
          gl.uniform1f(u.u_zoom, lens.zoom);
          gl.uniform2f(u.u_vel, lens.vx * 0.016, lens.vy * 0.016);
          gl.uniform1f(u.u_time, t);
          gl.uniform1f(u.u_show, lens.show);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          hero.classList.add("has-wall");
          if (layout.length && tag) {
            const r = Math.floor(lens.y / tile),
              rr = ((r % rows) + rows) % rows,
              sw = N * tile,
              xx = (((lens.x + off[rr]) % sw) + sw) % sw;
            const n = layout[rr][Math.floor(xx / tile)];
            if (name.textContent !== POOL[n]) name.textContent = POOL[n];
            zoom.textContent =
              "×" +
              lens.zoom.toFixed(1) +
              " · " +
              String.fromCharCode(65 + rr) +
              "-" +
              String(Math.floor(xx / tile) + 1).padStart(2, "0");
            const tx = Math.min(lens.x + lens.R * 0.62, canvas.clientWidth - tag.offsetWidth - 16),
              ty = Math.min(lens.y + lens.R * 0.62, canvas.clientHeight - tag.offsetHeight - 16);
            tag.style.transform = `translate(${tx}px,${ty}px)`;
            tag.style.opacity = lens.show;
          }
          if (vis) raf = frameRequest(frame);
        }
        build()
          .then(
            run(() =>
              observe(canvas, ([en]) => {
                vis = en.isIntersecting;
                cancelFrame(raf);
                if (vis) {
                  last = performance.now();
                  raf = frameRequest(frame);
                }
              }),
            ),
          )
          .catch(() => {});
        document.fonts.ready.then(
          run(() => {
            if (reduce) return;
            gsap.from($$(".h1 .ln>span", hero), {
              yPercent: 110,
              duration: 1.3,
              stagger: 0.1,
              ease: "expo.out",
              delay: 0.2,
            });
            gsap.from($$(".hero-copy .eyebrow, .hero-copy .lede, .hero-copy .cta-row, .hero-hint", hero), {
              y: 20,
              autoAlpha: 0,
              duration: 1,
              stagger: 0.08,
              ease: "power3.out",
              delay: 0.55,
            });
          }),
        );
      }

      /* ===== depth of field follows the scroll (concept D) ===== */
      function focusSteps(steps, trigger) {
        if (reduce) return;
        const upd = () => {
          const vh = innerHeight;
          steps.forEach((s) => {
            const r = s.getBoundingClientRect(),
              a = Math.abs((r.top + r.height / 2 - vh / 2) / vh);
            s.style.filter = `blur(${Math.min(12, Math.max(0, a - 0.08) * 30).toFixed(2)}px)`;
            s.style.opacity = (1 - Math.min(0.75, a * 1.4)).toFixed(3);
          });
        };
        ScrollTrigger.create({
          trigger,
          start: "top bottom",
          end: "bottom top",
          onUpdate: upd,
          onToggle: upd,
        });
        upd();
      }

      /* ===== loupe: hover any [data-loupe] element to read it up close ===== */
      function loupe() {
        const lp = $("#loupe");
        if (!lp) return;
        let on = null;
        const Z = 2.6,
          D = 250;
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
              lp.classList.add("on");
            }
            const r = el.getBoundingClientRect();
            let x = e.clientX - r.left,
              y = e.clientY - r.top,
              bw = r.width,
              bh = r.height,
              ox = 0,
              oy = 0;
            if (el.dataset.crop) {
              // element shows a crop of a larger sheet: data-crop="x,y,w,h[,sheetW,sheetH]"
              const [cx, cy, cw, ch, SW = 1237, SH = 1600] = el.dataset.crop.split(",").map(Number),
                sx = r.width / cw,
                sy = r.height / ch;
              bw = SW * sx;
              bh = SH * sy;
              ox = cx * sx;
              oy = cy * sy;
            }
            lp.style.left = e.clientX + "px";
            lp.style.top = e.clientY + "px";
            lp.style.backgroundSize = `${bw * Z}px ${bh * Z}px`;
            lp.style.backgroundPosition = `${-((x + ox) * Z - D / 2)}px ${-((y + oy) * Z - D / 2)}px`;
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

      /* ===== split a mark into layer masks by hue/saturation/value ===== */
      function hueMasks(src, fns, S = 800) {
        return loadSrc(src).then((im) => {
          const k = S / Math.max(im.naturalWidth, im.naturalHeight),
            W = Math.round(im.naturalWidth * k),
            H = Math.round(im.naturalHeight * k);
          const c = document.createElement("canvas");
          c.width = W;
          c.height = H;
          const x = c.getContext("2d", { willReadFrequently: true });
          x.drawImage(im, 0, 0, W, H);
          const src = x.getImageData(0, 0, W, H).data,
            outs = fns.map(() => new ImageData(W, H));
          for (let i = 0; i < src.length; i += 4) {
            const r = src[i] / 255,
              g = src[i + 1] / 255,
              b = src[i + 2] / 255,
              a = src[i + 3] / 255;
            const mx = Math.max(r, g, b),
              mn = Math.min(r, g, b),
              d = mx - mn,
              s = mx ? d / mx : 0;
            let h = 0;
            if (d) {
              h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
              h *= 60;
              if (h < 0) h += 360;
            }
            fns.forEach((fn, j) => {
              const o = outs[j].data;
              o[i] = o[i + 1] = o[i + 2] = 255;
              o[i + 3] = Math.round(a * fn(h, s, mx) * 255);
            });
          }
          return outs.map((d) => {
            x.clearRect(0, 0, W, H);
            x.putImageData(d, 0, 0);
            return c.toDataURL("image/png");
          });
        });
      }
      /* draw a mark at n px and blow it up with its pixel grid */
      function pixelCheck(cv, src, n, bg) {
        loadSrc(src)
          .then(
            run((im) => {
              const x = cv.getContext("2d"),
                S = cv.width,
                o = document.createElement("canvas");
              o.width = o.height = n;
              const ox = o.getContext("2d"),
                k = Math.min(n / im.naturalWidth, n / im.naturalHeight) * 0.92,
                w = im.naturalWidth * k,
                h = im.naturalHeight * k;
              ox.fillStyle = bg;
              ox.fillRect(0, 0, n, n);
              ox.imageSmoothingQuality = "high";
              ox.drawImage(im, (n - w) / 2, (n - h) / 2, w, h);
              x.imageSmoothingEnabled = false;
              x.drawImage(o, 0, 0, S, S);
              x.strokeStyle = "rgba(12,12,11,.12)";
              x.beginPath();
              for (let i = 0; i <= n; i++) {
                const p = Math.round((i * S) / n) + 0.5;
                x.moveTo(p, 0);
                x.lineTo(p, S);
                x.moveTo(0, p);
                x.lineTo(S, p);
              }
              x.stroke();
            }),
          )
          .catch(() => {});
      }

      /* ===== finalize & prepare: explode four layers, lock them one by one, collapse, fan out the files ===== */
      function finalizeStack({
        section,
        pin,
        stack,
        stage,
        steps,
        cards,
        composite,
        pairLast = true,
        end = "+=210%",
      }) {
        const screens = $$(".screen", stack);
        // the lift/shrink lives on a wrapper so it never overwrites the stack's 3D tilt
        const lift = document.createElement("div");
        lift.className = "sep-lift";
        stack.before(lift);
        lift.appendChild(stack);
        const cw = () => Math.min(stack.offsetWidth * 0.34, (stage.clientWidth - 30) / 4.5);
        const sizeCards = () => cards[0].parentElement.style.setProperty("--cw", cw() + "px");
        sizeCards();
        listen(window, "resize", sizeCards);
        let cur = -2;
        const setStep = (i) => {
          if (i === cur) return;
          cur = i;
          steps.forEach((s, j) => s.classList.toggle("on", j === i));
          screens.forEach((s, j) =>
            s.classList.toggle("dim", i >= 0 && i < 3 && !(j === i || (pairLast && i === 2 && j === 3))),
          );
        };
        const tl = gsap
          .timeline({ defaults: { ease: "none" } })
          .to(stack, { "--rx": 58, "--rz": -36, "--frame": 1, duration: 1, ease: "power2.inOut" })
          .to(stack, { "--gap": () => (desktop.matches ? 90 : 56), duration: 1, ease: "power2.inOut" }, 0.5)
          .to({}, { duration: 2.1 })
          .to(stack, { "--gap": 0, duration: 0.7, ease: "power2.inOut" })
          .to(stack, { "--rx": 0, "--rz": 0, "--frame": 0, duration: 0.7, ease: "power2.inOut" }, "<.15")
          .to(composite, { autoAlpha: 1, duration: 0.3 }, "-=.25")
          .set(screens, { autoAlpha: 0 })
          .to(
            lift,
            { scale: 0.6, y: () => -stack.offsetHeight * 0.22, duration: 0.8, ease: "power3.inOut" },
            "+=.15",
          )
          .fromTo(
            cards,
            { autoAlpha: 0, x: 0, y: () => -stack.offsetHeight * 0.1, rotate: 0, scale: 0.5 },
            {
              autoAlpha: 1,
              x: (i) => (i - 1.5) * cw() * 1.1,
              y: () => stack.offsetHeight * 0.32,
              rotate: (i) => (i - 1.5) * 5,
              scale: 1,
              duration: 0.9,
              stagger: 0.08,
              ease: "back.out(1.4)",
            },
            "<.3",
          )
          .to({}, { duration: 0.5 });
        tl.eventCallback("onUpdate", () => {
          const t = tl.time();
          setStep(t < 1.5 ? -1 : t < 2.2 ? 0 : t < 2.9 ? 1 : t < 3.6 ? 2 : t < 4.9 ? -1 : 3);
        });
        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end,
          pin,
          scrub: reduce ? true : 0.7,
          animation: tl,
          invalidateOnRefresh: true,
        });
      }

      /* ===== handoff kit intro ===== */
      function kitIntro() {
        gsap.from(".kit .k", {
          y: 50,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: { trigger: ".kit-grid", start: "top 80%" },
        });
        $$(".vec-anim path").forEach((p) => {
          const l = p.getTotalLength();
          gsap.fromTo(
            p,
            { strokeDasharray: l, strokeDashoffset: l },
            {
              strokeDashoffset: 0,
              duration: 1.6,
              ease: "power2.inOut",
              scrollTrigger: { trigger: p.closest("svg"), start: "top 85%" },
            },
          );
        });
      }

      /* ===== lightbox ===== */
      function openSheet(src, full, title, sub) {
        const lb = $("#lb"),
          img = $("#lbImg");
        if (!lb) return;
        img.src = src;
        img.alt = title;
        img.dataset.loupe = full;
        $("#lbTitle").textContent = title;
        $("#lbSub").textContent = sub || "Hover to inspect";
        lb.showModal();
        unlockDialog = lockInteractionScroll();
        const lp = $("#loupe");
        if (lp) lb.appendChild(lp); // the dialog sits in the top layer
        if (!reduce)
          gsap.fromTo(
            lb,
            { scale: 0.94, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: 0.45, ease: "power3.out", clearProps: "transform" },
          );
      }
      (() => {
        const lb = $("#lb");
        if (!lb) return;
        onCleanup(() => {
          if (lb.open) lb.close();
          unlockDialog();
        });
        listen(lb, "close", () => {
          unlockDialog();
          const lp = $("#loupe");
          if (lp) {
            lp.classList.remove("on");
            root.appendChild(lp);
          }
        });
        listen($("#lbClose"), "click", () => lb.close());
        listen(lb, "click", (e) => {
          if (e.target === lb) lb.close();
        });
      })();

      /* ===== under the glass gallery (concept D) ===== */
      const CASE = [
        ["ur-circle", "Undr Ridn", "Brush monogram set", "sheet-02", "#0c0c0b"],
        ["eightysixd-axes", "Eighty Sixd", "Heritage seals, icons and caps", "sheet-03", "#ece8dc"],
        ["visionary-script", "Visionary", "Script, monogram and colorways", "sheet-01", "#ece8dc"],
        ["ryde-box", "Ryde", "Twelve lockups, one attitude", "sheet-13", "#0c0c0b"],
        ["active-lifestyle", "Active Lifestyle", "Palm badge and script system", "sheet-05", "#b7b3a7"],
        ["smoke-bomb", "Smoke Bomb", "Mascot mark explorations", "sheet-08", "#0c0c0b"],
        ["eg-collective", "EG Collective", "Graffiti lockups and stamps", "sheet-09", "#0c0c0b"],
        ["remedies", "Klean · Remedies", "Wordmarks with full-color badges", "sheet-12", "#0c0c0b"],
      ];
      function gallery(grid, items = CASE) {
        grid.innerHTML = items
          .map(
            ([f, t, sub, , bg], i) => `
          <button class="tile glass" data-i="${i}" aria-label="Open ${t} family sheet">
            <span class="sheen"></span>
            <span class="top mono"><span>${String(i + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}</span><span class="open"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/></svg></span></span>
            <span class="art" style="--tb:${bg}"><img src="${IMG}${f}.webp" alt="" loading="lazy"></span>
            <span class="bot"><b>${t}</b></span>
            <span class="mono" style="color:var(--muted);font-size:10px">${sub}</span>
          </button>`,
          )
          .join("");
        $$(".tile", grid).forEach((tile) => {
          const rx = gsap.quickTo(tile, "rotationY", { duration: 0.5, ease: "power3" }),
            ry = gsap.quickTo(tile, "rotationX", { duration: 0.5, ease: "power3" });
          listen(tile, "pointermove", (e) => {
            const r = tile.getBoundingClientRect(),
              x = (e.clientX - r.left) / r.width,
              y = (e.clientY - r.top) / r.height;
            tile.style.setProperty("--mx", x * 100 + "%");
            tile.style.setProperty("--my", y * 100 + "%");
            if (!reduce) {
              rx((x - 0.5) * 14);
              ry((0.5 - y) * 12);
            }
          });
          listen(tile, "pointerleave", () => {
            rx(0);
            ry(0);
          });
          listen(tile, "click", () => {
            const [, t, sub, sheet] = items[+tile.dataset.i];
            openSheet(`${IMG}${sheet}.webp`, `${IMG}${sheet}.webp`, t, sub);
          });
        });
        if (!reduce)
          gsap.from($$(".tile", grid), {
            y: 60,
            autoAlpha: 0,
            duration: 1,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: { trigger: grid, start: "top 85%" },
          });
      }

      /* ===== CTA aurora (design/aurora.glsl) + blurred headline pulled into focus ===== */
      const AURORA = `precision highp float;
      uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse;
      const vec3 C1=vec3(.043,.047,.047); const vec3 C2=vec3(.11,.22,.18); const vec3 C3=vec3(.55,.24,.12); const vec3 C4=vec3(.17,.20,.25);
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float octave(vec2 p,float t){float v=sin(p.x*3.+t);v+=sin(p.y*3.7-t*.8);v+=sin((p.x+p.y)*2.3+t*.6);v+=sin(length(p-.5)*6.-t);return v*.25;}
      float fbm(vec2 p,float t){float v=0.,a=.65;for(int i=0;i<3;i++){v+=octave(p,t)*a;p*=2.;t*=1.2;a*=.5;}return v;}
      float flowField(vec2 p,float t,out float warp){vec2 q=vec2(fbm(p,t),fbm(p+vec2(5.2,1.3),t));vec2 r=vec2(fbm(p+1.8*q+vec2(1.7,9.2),t*.6),fbm(p+1.8*q+vec2(8.3,2.8),t*.6));warp=length(r);return fbm(p+2.*r,t);}
      float ease(float x){return x*x*x*(x*(x*6.-15.)+10.);}
      vec3 pal(float t){float s=fract(t)*4.;float f=ease(fract(s));if(s<1.)return mix(C1,C2,f);if(s<2.)return mix(C2,C3,f);if(s<3.)return mix(C3,C4,f);return mix(C4,C1,f);}
      void main(){
        vec2 uv=gl_FragCoord.xy/u_resolution;
        float ang=radians(35.+u_mouse.x*40.); vec2 dir=vec2(cos(ang),sin(ang));
        float g=dot(uv-.5,dir)+.5; float t=u_time*.16; float warp;
        float flow=flowField(uv*vec2(u_resolution.x/u_resolution.y,1.)*.55+dir*.5*t,t,warp)*.7;
        vec3 col=pal(g*.3+t+flow);
        col+=smoothstep(.5,1.4,warp)*.12*vec3(.95,.9,.85);
        col*=.72+.2*smoothstep(1.3,0.,warp);
        float vig=smoothstep(1.2,.25,length((uv-.5)*vec2(u_resolution.x/u_resolution.y,1.)));
        col*=mix(.4,.88,vig);
        col+=(hash(gl_FragCoord.xy+fract(u_time))-.5)*.04;
        gl_FragColor=vec4(col,1.);
      }`;
      function aurora(canvas) {
        let mx = 0.5,
          tmx = 0.5;
        listen(canvas.parentElement, "pointermove", (e) => {
          tmx = e.clientX / innerWidth;
        });
        shaderLoop(canvas, AURORA, {
          setUniforms: (gl, u) => {
            mx += (tmx - mx) * 0.03;
            gl.uniform2f(u.u_mouse, mx, 0.5);
          },
        });
      }
      function blurHeadline(els, trigger) {
        gsap.fromTo(
          els,
          { "--b": "16px", "--o": 0.35 },
          {
            "--b": "0px",
            "--o": 1,
            stagger: 0.15,
            ease: "none",
            scrollTrigger: { trigger, start: "top 80%", end: "center 55%", scrub: true },
          },
        );
      }

      wallHero({ canvas: $("#wall"), tag: $("#lensTag"), name: $("#lensName"), zoom: $("#lensZoom") });
      if (!reduce) focusSteps($$(".fstep"), $(".focus"));
      loupe();

      /* ===== ROUND 1 — the presentation fans out, two routes pull free ===== */
      (function round1() {
        if (reduce) return;
        const pages = $$(".r1-stage .pg"),
          A = $("#pgA"),
          B = $("#pgB"),
          blanks = pages.filter((p) => p.classList.contains("blank")),
          stage = $("#r1Stage");
        const W = () => A.offsetWidth,
          H = () => A.offsetHeight;
        const fit = () => Math.min(0.96, (stage.clientWidth - 30) / (2 * W() + 24));
        const half = () => (W() * fit()) / 2 + 12;
        pages.forEach((p, i) =>
          gsap.set(p, {
            x: (i - 3) * 3,
            y: (3 - i) * 3,
            rotate: (i - 3) * 0.8,
            zIndex: 10 - Math.abs(i - 3) + (p.classList.contains("blank") ? 0 : 5),
          }),
        );
        const placeTags = () => {
          const st = stage.getBoundingClientRect();
          [
            [A, "#routeA"],
            [B, "#routeB"],
          ].forEach(([p, t]) => {
            const r = p.getBoundingClientRect();
            const el = $(t);
            el.style.left = r.left - st.left + 14 + "px";
            el.style.top = r.bottom - st.top - 70 + "px";
          });
        };
        const tl = gsap
          .timeline({ defaults: { ease: "power2.inOut" }, onUpdate: placeTags })
          .to(pages, {
            rotate: (i) => (i - 3) * 8,
            x: (i) => (i - 3) * 22,
            y: (i) => Math.abs(i - 3) * 14,
            duration: 1,
          })
          .to(
            blanks,
            {
              y: () => H() * 0.5,
              x: (i) => stage.clientWidth / 2 - W() * 0.2 + i * 6,
              rotate: (i) => 6 + i * 3,
              scale: 0.26,
              opacity: 0.85,
              duration: 1.2,
            },
            1.2,
          )
          .to(A, { x: () => -half(), y: 0, rotate: -1.5, scale: fit, duration: 1.2 }, 1.2)
          .to(B, { x: () => half(), y: 0, rotate: 1.5, scale: fit, duration: 1.2 }, 1.2)
          .fromTo("#routeA", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 }, 2.3)
          .fromTo("#routeB", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 }, 2.45)
          .to({}, { duration: 0.8 });
        ScrollTrigger.create({
          trigger: ".r1",
          start: "top top",
          end: "+=200%",
          pin: ".r1-pin",
          scrub: reduce ? true : 0.7,
          animation: tl,
          invalidateOnRefresh: true,
          onRefresh: placeTags,
        });
      })();

      /* ===== ROUND 2 — highlight the picks on the sheet, collect them, show the refined seal ===== */
      (function picks() {
        const SW = 1237,
          SH = 1600;
        setCrop($("#kSeal"), PM + "gf-early-seal.webp", SW, SH, 556, 352, 532, 463);
        setCrop($("#kIcon"), PM + "gf-early-seal.webp", SW, SH, 198, 896, 421, 136);
        setCrop($("#kPal"), PM + "gf-early-seal.webp", SW, SH, 179, 698, 390, 186);
        setCrop($("#kResult"), PM + "gf-refinements.webp", SW, SH, 599, 271, 520, 520);
        if (reduce) return;
        const hls = $$("#psheet .hl"),
          picks = $$("#tray .pick"),
          steps = $$("#psteps li"),
          n = $("#pickN");
        let cur = -1;
        const setStep = (i) => {
          if (i === cur) return;
          cur = i;
          steps.forEach((s, j) => s.classList.toggle("on", j === i));
        };
        const tl = gsap.timeline({ defaults: { ease: "power2.out" } }).to({}, { duration: 0.4 });
        hls.forEach((h, i) => {
          tl.fromTo(
            h,
            { opacity: 0, scale: 1.12 },
            { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" },
            0.4 + i * 0.9,
          ).fromTo(picks[i], { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5 }, 0.7 + i * 0.9);
        });
        tl.to(
          picks,
          { opacity: 0, y: (i) => [70, 0, -70][i], scale: 0.92, duration: 0.5, ease: "power2.in" },
          3.4,
        )
          .to(hls, { opacity: 0.3, duration: 0.4 }, 3.4)
          .fromTo(
            "#result",
            { opacity: 0, scale: 0.9 },
            { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)" },
            3.8,
          )
          .fromTo(
            "#result .notes span",
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, stagger: 0.15, duration: 0.3 },
            4.6,
          )
          .to({}, { duration: 0.8 });
        tl.eventCallback("onUpdate", () => {
          // follows the scrubbed playhead
          const t = tl.time();
          n.textContent = `${clamp(Math.floor((t - 0.55) / 0.9) + 1, 0, 3)} / 3`;
          setStep(t < 3.4 ? 0 : t < 4.5 ? 1 : 2);
        });
        ScrollTrigger.create({
          trigger: ".picks",
          start: "top top",
          end: "+=220%",
          pin: ".picks-pin",
          scrub: reduce ? true : 0.6,
          animation: tl,
        });
      })();

      /* ===== FINALIZE & PREPARE — seal layers by hue, lock them, then fan out the versions ===== */
      const sealMasks = reduce
        ? Promise.resolve([])
        : hueMasks(`${PM}greenfield-seal.webp`, [
            (h, s, v) => (h > 95 && h < 210 ? 1 : 0) * clamp((s - 0.15) / 0.2) * (v < 0.7 ? 1 : 0), // emerald
            (h, s, v) => clamp((s - 0.25) / 0.2) * clamp((v - 0.3) / 0.2) * (h > 18 && h < 70 ? 1 : 0), // gold
            (h, s, v) => clamp((0.3 - s) / 0.15) * clamp((v - 0.55) / 0.15), // cream lettering
          ]);
      sealMasks.then(run((m) => m.forEach((u, i) => setMask($("#ink" + i), u)))).catch(() => {});
      pixelCheck($("#pxCv"), `${PM}greenfield-seal.webp`, 40, "#ece8dc");
      if (!reduce)
        finalizeStack({
          section: ".sep",
          pin: ".sep-pin",
          stack: $("#sepStack"),
          stage: $("#sepStage"),
          steps: $$("#steps li"),
          cards: $$("#vcards .vcard"),
          composite: "#composite",
          pairLast: true,
        });

      /* ===== THE SIGNATURE — start in the tree, pull back to the seal ===== */
      (function finalSeal() {
        if (reduce) return;
        sealMasks.then(run((m) => setMask($("#foil"), m[1]))).catch(() => {});
        const leafN = $("#leafN"),
          cnt = { n: 0 };
        const foilOn = (on) => {
          on = on && !reduce;
          const f = $("#foil");
          f.style.visibility = on ? "visible" : "hidden";
          f.style.animationPlayState = on ? "running" : "paused";
        };
        const tl = gsap
          .timeline({ defaults: { ease: "none" } })
          .fromTo("#sealZoom", { scale: 4.4 }, { scale: 1, duration: 3, ease: "power2.inOut" })
          .to(
            cnt,
            {
              n: 14,
              duration: 1.4,
              ease: "power1.out",
              onUpdate: () => (leafN.textContent = Math.round(cnt.n)),
            },
            0.1,
          )
          .from("#finalCopy", { y: 40, autoAlpha: 0, duration: 0.8 }, 2.3)
          .from("#finalMeta", { y: 20, autoAlpha: 0, duration: 0.6 }, 2.6)
          .to({}, { duration: 0.6 });
        ScrollTrigger.create({
          trigger: ".final",
          start: "top top",
          end: "+=180%",
          pin: ".final-pin",
          scrub: reduce ? true : 0.8,
          animation: tl,
          onUpdate: (s) => foilOn(s.progress > 0.72),
          onToggle: (s) => {
            if (!s.isActive) foilOn(false);
          },
        });
        const s3 = $("#seal3d"),
          rx = gsap.quickTo(s3, "rotationY", { duration: 0.8, ease: "power3" }),
          ry = gsap.quickTo(s3, "rotationX", { duration: 0.8, ease: "power3" });
        listen($(".final-pin"), "pointermove", (e) => {
          if (reduce) return;
          const x = e.clientX / innerWidth - 0.5,
            y = e.clientY / innerHeight - 0.5;
          rx(x * 18);
          ry(-y * 14);
        });
      })();

      if (!reduce) kitIntro();
      gallery($("#caseGrid"));
      aurora($("#aurora"));
      if (!reduce) blurHeadline($$("#ctaH .blur"), $(".cta"));
      root.classList.toggle("has-motion", !reduce);
    })();
    refresh();
    document.fonts.ready.then(refresh);
  } catch (error) {
    dispose();
    throw error;
  }

  return dispose;
}
