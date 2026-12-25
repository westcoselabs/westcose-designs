/* Pencil supplies a signed-distance field and a backdrop texture. For HTML the
 * browser owns the backdrop, so we bake the shader's rim and its refraction
 * sampling offsets, then let the compositor sample the live page on scroll. */
(() => {
  const tag = "wc-menu-lens";
  if (customElements.get(tag)) return;
  const ns = "http://www.w3.org/2000/svg";
  const preference = matchMedia(
    "(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)",
  );
  let renderer,
    serial = 0;

  function makeRenderer(source) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
    });
    if (!gl || !gl.getExtension("OES_texture_float")) return null;
    function compile(type, code) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const vertex = compile(
      gl.VERTEX_SHADER,
      "attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}",
    );
    function program(fragment) {
      const p = gl.createProgram();
      const shader = compile(gl.FRAGMENT_SHADER, fragment);
      gl.attachShader(p, vertex);
      gl.attachShader(p, shader);
      gl.bindAttribLocation(p, 0, "pos");
      gl.linkProgram(p);
      gl.deleteShader(shader);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw Error(gl.getProgramInfoLog(p));
      return p;
    }
    const lighting = program(source);
    // Probe the original spectral loop for its weighted offset on each axis.
    // The production lighting pass above compiles the supplied file verbatim.
    const sample = /vec3 c = texture2D\(u_backdrop,[^;]+;/;
    if (!sample.test(source)) throw Error("Unrecognized glass sampling stage");
    const probe = program(
      source
        .replace("const int N", "uniform vec2 axis; const int N")
        .replace(sample, "vec3 c = vec3(0.5 + dot(off,axis)/(2.2*bw));")
        .replace("col *= u_tint;", "gl_FragColor=vec4(col,1.0); return;"),
    );
    gl.deleteShader(vertex);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    function texture(unit) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
      for (const method of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, method, gl.NEAREST);
    }
    texture(1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255]),
    );
    texture(0);

    return (width, height, radius) => {
      if (gl.isContextLost()) return null;
      const ratio = Math.min(1, 800 / width, 750 / height);
      const w = (canvas.width = Math.max(2, Math.round(width * ratio)));
      const h = (canvas.height = Math.max(2, Math.round(height * ratio)));
      const r = Math.min(radius * ratio, w / 2, h / 2);
      const bevel = Math.min(101.68 * ratio, h * 0.4, r * 0.92);
      const field = new Float32Array(w * h * 4);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4,
            cx = x + 0.5 - w / 2,
            cy = y + 0.5 - h / 2;
          const qx = Math.abs(cx) - w / 2 + r,
            qy = Math.abs(cy) - h / 2 + r;
          const ax = Math.max(qx, 0),
            ay = Math.max(qy, 0),
            len = Math.hypot(ax, ay);
          field[i] = r - len - Math.min(Math.max(qx, qy), 0);
          field[i + 1] = -Math.sign(cx) * (len ? ax / len : Number(qx > qy));
          field[i + 2] = -Math.sign(cy) * (len ? ay / len : Number(qy >= qx));
        }
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        w,
        h,
        0,
        gl.RGBA,
        gl.FLOAT,
        field,
      );
      gl.viewport(0, 0, w, h);
      function draw(p, x, y) {
        gl.useProgram(p);
        const loc = (name) => gl.getUniformLocation(p, name);
        gl.uniform2f(loc("u_resolution"), w, h);
        gl.uniform1i(loc("u_shape"), 0);
        gl.uniform1i(loc("u_backdrop"), 1);
        gl.uniform3f(loc("u_tint"), 1, 1, 1);
        gl.uniform2f(loc("axis"), x, y);
        for (const [name, value] of Object.entries({
          u_bevel: bevel,
          u_frost: 0,
          u_refract: 2.1,
          u_caustics: 0.14,
          u_lightAngle: 97.2,
          u_highlight: 0.6,
          u_fresnel: 1.5,
          u_ior: 1.182,
          u_disp: 0,
        }))
          gl.uniform1f(loc(name), value);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const output = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, output);
        return output;
      }
      const light = draw(lighting, 0, 0),
        dx = draw(probe, 1, 0),
        dy = draw(probe, 0, -1);
      const bitmap = document.createElement("canvas");
      bitmap.width = w;
      bitmap.height = h;
      const ctx = bitmap.getContext("2d"),
        data = ctx.createImageData(w, h);
      function encode(isRim) {
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4,
              j = ((h - y - 1) * w + x) * 4;
            if (isRim) {
              // Keep the light and caustic pattern, with its brightness in alpha.
              // The only color seen through the material comes from the page.
              data.data[i] = data.data[i + 1] = data.data[i + 2] = 255;
              data.data[i + 3] =
                0.2126 * light[j] +
                0.7152 * light[j + 1] +
                0.0722 * light[j + 2];
            } else {
              data.data[i] = dx[j + 1];
              data.data[i + 1] = dy[j + 1];
              data.data[i + 3] = 255;
            }
          }
        ctx.putImageData(data, 0, 0);
        return bitmap.toDataURL();
      }
      return {
        rim: encode(true),
        displacement: encode(false),
        scale: (2.2 * bevel) / ratio,
      };
    };
  }

  class MenuLens extends HTMLElement {
    connectedCallback() {
      this.surface = this.parentElement;
      this.svg = document.createElementNS(ns, "svg");
      this.svg.setAttribute("width", "0");
      this.svg.setAttribute("height", "0");
      this.append(this.svg);
      this.idForFilter = "wc-menu-optics-" + ++serial;
      // The optically active surface keeps its full size during a reveal.
      // ResizeObserver runs before paint, so a new section gets its own maps
      // without a delayed switch from the previous section's reflections.
      this.schedule = () => this.paint();
      this.observer = new ResizeObserver(this.schedule);
      this.observer.observe(this.surface);
      preference.addEventListener("change", this.schedule);
    }
    paint() {
      const el = this.surface,
        w = el.offsetWidth,
        h = el.offsetHeight;
      if (preference.matches) {
        this.key = "";
        el.style.removeProperty("--glass-rim");
        el.style.removeProperty("--live-optics");
        return;
      }
      if (w < 4 || h < 12) return;
      const r = Math.min(parseFloat(getComputedStyle(el).borderRadius), h / 2);
      const key = [w, h, r].join(",");
      if (key === this.key) return;
      this.key = key;
      try {
        if (renderer === undefined)
          renderer = makeRenderer(
            document.getElementById("wc-menu-shader").textContent,
          );
        const lens = renderer?.(w, h, r);
        if (!lens) return;
        el.style.setProperty("--glass-rim", "url(" + lens.rim + ")");
        if (!/Chrome\//.test(navigator.userAgent)) return;
        // A single displacement bends all three channels together. In particular,
        // black type behind the lower bevel stays black as the page scrolls.
        this.svg.innerHTML = `<filter id="${this.idForFilter}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feImage href="${lens.displacement}" width="${w}" height="${h}" preserveAspectRatio="none" result="offset"/>
          <feDisplacementMap in="SourceGraphic" in2="offset" scale="${lens.scale * (el.dataset.wcControl === "secondary" ? 0.5 : 1)}" xChannelSelector="R" yChannelSelector="G"/>
        </filter>`;
        el.style.setProperty("--live-optics", "url(#" + this.idForFilter + ")");
      } catch (error) {
        console.warn("Menu lens using native glass fallback", error);
      }
    }
    disconnectedCallback() {
      this.observer.disconnect();
      preference.removeEventListener("change", this.schedule);
      this.svg.remove();
      this.key = "";
    }
  }
  customElements.define(tag, MenuLens);
})();
