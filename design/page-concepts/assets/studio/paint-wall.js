/* Studio H · Fresh Paint. The wall itself: lit brick, Brandon's lettering applied in passes, and whatever
   the visitor sprays on top. Art comes from paint/art.js (built by export-paint.py).
   Units: one wall unit is one pixel of the 1672 × 941 lettering, whose top-left corner is 0,0. */
window.createWall = async function (canvas) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl || !window.PAINT) return null;
  const USER = { x: -260, y: -420, w: 3600, h: 1800, s: .56 };   // the part of the wall a visitor can paint

  const vert = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const frag = `#version 300 es
  precision highp float;
  uniform vec2 uRes, uCam; uniform float uZ; uniform vec3 uLamp; uniform vec4 uUser;
  uniform float pSun, pFace, pCose, pWest, pDes, uShade;
  uniform sampler2D tPaint, tLine, tFace, tNorm, tAlb, tUser;
  out vec4 o;
  const vec3 CREAM = vec3(.905,.790,.610), ORANGE = vec3(.965,.095,.004), AMBER = vec3(.98,.23,.015), TEAL = vec3(.006,.235,.205), INK = vec3(.0035,.004,.0045);

  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }

  // A can moving back and forth across a box. x: how much paint has landed here, y: how wet it still is.
  vec2 spray(vec2 uv, float rows, float t){
    float y = (uv.y + uv.x * .06) * rows, base = floor(y); vec2 r = vec2(0.);
    for (float k = -1.; k <= 1.; k++) {
      float i = base + k, d = y - (i + .5 + .16 * sin(uv.x * 7. + i * 2.4));
      float x = mod(i, 2.) < .5 ? uv.x : 1. - uv.x;
      float at = clamp((i + x) / rows, 0., 1.) * .86, g = exp(-d * d * 2.1), on = smoothstep(at, at + .1, t);
      r.x += g * on; r.y = max(r.y, g * on * (1. - smoothstep(at + .06, at + .34, t)));
    }
    return r;
  }
  float land(float s, float n){ return smoothstep(.10 + .52 * n, .34 + .52 * n, s); }
  float line(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
  float box(vec2 uv){ vec2 s = step(vec2(0.), uv) * step(uv, vec2(1.)); return s.x * s.y; }

  void main(){
    vec2 css = vec2(gl_FragCoord.x, uRes.y * 1. - gl_FragCoord.y) / uRes;
    vec2 w = (css - .5) * vec2(uUser.x, uUser.y) / uZ + uCam;
    vec4 nh = texture(tNorm, w / 1024.);
    float h = nh.b, grit = noise(w * .55), dust = noise(w * .21 + 9.);
    float n = clamp(grit * .62 + dust * .5 - .06, 0., 1.);
    float hold = mix(.66, 1., smoothstep(.22, .5, h));          // paint sits thinner down in the mortar
    vec3 col = pow(texture(tAlb, w / 1024.).rgb, vec3(2.2)) * (.62 + .85 * noise(w * .0019 + 3.));
    float cover = 0., wet = 0., skin = 0., a; vec2 s;

    // ---- behind the portrait: a sun, and two passes of teal
    if (w.x > 1560. && pSun > 0.) {
      s = spray((w - vec2(1640., 60.)) / vec2(760., 900.), 5., pSun * 1.2 - .12);
      float l1 = line(w, vec2(1800., 905.), vec2(2180., 610.)), l2 = line(w, vec2(1740., 790.), vec2(2060., 560.)), l3 = line(w, vec2(2620., 760.), vec2(2960., 520.));
      float tl = min(min(l1 - 52., l2 - 24.), l3 - 46.) + (noise(w * .018) - .5) * 22.;
      a = land(s.x, n) * max(smoothstep(8., -10., tl), .55 * smoothstep(70., -10., tl) * smoothstep(.35, .75, grit)) * hold;
      float ci = floor(w.x / 39.), cx = (ci + .3 + .4 * hash(vec2(ci, 3.))) * 39., run = 60. + 250. * hash(vec2(ci, 8.));
      col = mix(col, TEAL, a); cover = max(cover, a); wet = max(wet, a * s.y);

      vec2 c = w - vec2(2404., 500.); float r = length(c) + (noise(w * .03) - .5) * 12.;
      s = spray((c + 470.) / 940., 7., pSun);
      a = land(s.x, n) * max(smoothstep(436., 424., r), .5 * smoothstep(520., 420., r) * smoothstep(.5, .85, grit));
      // runs, where the can stayed too long
      float edge = 500. + sqrt(max(0., 424.*424. - (cx - 2404.)*(cx - 2404.)));
      float len = run * smoothstep(.75, 1.3, pSun) * step(.52, hash(vec2(ci, 5.))) * step(abs(cx - 2404.), 400.);
      float dr = smoothstep(4.6, 2.8, abs(w.x - cx) - 1.4 * smoothstep(len - 16., len, w.y - edge)) * step(edge - 30., w.y) * smoothstep(edge + len + 3., edge + len - 3., w.y);
      a = max(a, dr * step(1., len)) * hold;
      col = mix(col, mix(ORANGE, AMBER, smoothstep(220., -420., c.y + (n - .5) * 60.)), a); cover = max(cover, a); wet = max(wet, a * s.y);
    }
    // ---- the portrait, cream over black
    vec2 f = (w - vec2(1814., 36.)) / 1180.;
    if (pFace > 0. && f.x > -.05 && f.x < 1.05 && f.y > -.05 && f.y < 1.1) {
      vec4 F = texture(tFace, clamp(f, .002, .998)); float foot = smoothstep(1., .93, f.y + (noise(vec2(w.x * .03, 2.)) - .5) * .09);
      s = spray(f * vec2(1.25, 1.) - vec2(.12, .05), 6., pFace * 1.1);
      a = land(s.x, n) * foot * max(F.g, .62 * smoothstep(.12, .5, F.b) * smoothstep(.25, .7, grit));
      col = mix(col, INK, a * hold); cover = max(cover, a);
      s = spray(f * vec2(1.25, 1.) - vec2(.12, .05), 8., pFace * 1.1 - .22);
      float L = pow(F.r, 2.05) * F.g;                             // the photograph's own tones, in cream paint
      a = land(s.x, n * .8) * foot * mix(.8, 1., hold); skin = a * F.g;
      col = mix(col, mix(INK * 3., CREAM * 1.06, smoothstep(0., .93, L)), a * F.g); wet = max(wet, a * s.y * F.g);
      // a crown, like the one on the lettering
      vec2 k = mat2(.97, .242, -.242, .97) * (w - vec2(2400., 104.)) / .74;
      float m = min(min(min(line(k, vec2(-128., 62.), vec2(-150., -42.)), line(k, vec2(-150., -42.), vec2(-66., 14.))), min(line(k, vec2(-66., 14.), vec2(0., -82.)), line(k, vec2(0., -82.), vec2(66., 14.)))), min(min(line(k, vec2(66., 14.), vec2(150., -42.)), line(k, vec2(150., -42.), vec2(128., 62.))), line(k, vec2(128., 62.), vec2(-128., 62.))));
      m = min(m, min(min(length(k - vec2(-150., -42.)), length(k - vec2(0., -82.))), length(k - vec2(150., -42.))) - 10.) + (n - .5) * 3.;
      float on = smoothstep(0., 1., pFace * 3.2 - 2.6 - (k.x + 160.) / 640.);
      a = on * smoothstep(17., 13., m) * hold; col = mix(col, INK, a);
      a = on * smoothstep(10., 7., m) * hold; col = mix(col, CREAM, a); cover = max(cover, a); wet = max(wet, a * (1. - smoothstep(1., 1.3, pFace)));
    }
    // ---- the lettering: fill, teal, orange, then the outline last, the way it goes up
    vec2 uv = w / vec2(1672., 941.);
    if (box(uv) > 0. && max(max(pCose, pWest), pDes) > 0.) {
      vec3 P = texture(tPaint, uv).rgb, N3 = texture(tLine, uv).rgb;
      vec3 reg = vec3(clamp(1. - N3.g - N3.b, 0., 1.), N3.g, N3.b);
      float t = max(0., dot(reg, vec3(pWest, pCose, pDes)) - .07) * 1.62;
      vec2 q = reg.z > .5 ? (w - vec2(1090., 690.)) / vec2(582., 251.) : reg.y > .5 ? (w - vec2(850., 0.)) / vec2(822., 941.) : w / vec2(960., 941.);
      float rows = reg.z > .5 ? 2. : 5.;
      s = spray(q, rows, t * 1.5);               a = P.r * land(s.x, n) * mix(.84, 1., hold); col = mix(col, CREAM * (.93 + .12 * dust), a); cover = max(cover, a); wet = max(wet, a * s.y);
      s = spray(q.yx, rows, t * 1.5 - .34);      a = P.g * land(s.x, n) * hold; col = mix(col, TEAL, a); cover = max(cover, a); wet = max(wet, a * s.y);
      s = spray(q, rows, t * 1.5 - .62);         a = P.b * land(s.x, n) * hold; col = mix(col, ORANGE, a); cover = max(cover, a); wet = max(wet, a * s.y);
      s = spray(q, rows - 1., t * 1.5 - .86);    a = N3.r * land(s.x, n * .7) * hold; col = mix(col, INK, a); cover = max(cover, a); wet = max(wet, a * s.y * .7);
    }
    // ---- the visitor
    vec2 vuv = (w - vec2(${USER.x}., ${USER.y}.)) / vec2(${USER.w}., ${USER.h}.);
    if (box(vuv) > 0.) {
      vec4 U = texture(tUser, vuv);
      if (U.a > .004) { vec3 ink = pow(clamp(U.rgb / U.a, 0., 1.), vec3(2.2)); a = smoothstep(.03, .72, U.a) * hold; col = mix(col, ink, a); cover = max(cover, a); wet = max(wet, a * .3); }
    }
    // ---- one street lamp, and the sky
    vec3 N = normalize(vec3((nh.rg * 2. - 1.) * mix(mix(1.12, .74, cover), .42, skin), .62));
    vec3 toL = vec3(uLamp.xy - w, uLamp.z); float dist = length(toL); toL /= dist;
    float diff = max(dot(N, toL), 0.), fall = 1. / (1. + pow(dist / uUser.z, 2.6));
    vec3 light = vec3(.105, .135, .165) * (.7 + .5 * N.z) + vec3(2.95, 2.40, 1.80) * diff * fall;
    float ao = mix(mix(.42, 1., smoothstep(.12, .46, h)), 1., skin * .52);
    vec3 H = normalize(toL + vec3(0., 0., 1.));
    col = col * light * ao + vec3(1., .86, .68) * pow(max(dot(N, H), 0.), 46.) * (wet * .55 + cover * .02) * fall * ao;
    vec2 e = css - .5; col *= 1. - dot(e, e) * .85;
    col *= mix(1., smoothstep(-.12, .62, css.x) * .62 + .38, uShade);
    col = col / (1. + max(max(col.r, col.g), col.b) * .16);
    o = vec4(pow(col, vec3(1. / 2.2)) + (hash(gl_FragCoord.xy) - .5) / 160., 1.);
  }`;
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = new Proxy({}, { get: (c, k) => c[k] ??= gl.getUniformLocation(prog, k) });

  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const art = await Promise.all(["paint", "line", "face", "normal", "albedo"].map(k => load(window.PAINT[k])));
  function texture(unit, name, source, wrap, mips) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(U[name], unit); return t;
  }
  ["tPaint", "tLine", "tFace", "tNorm", "tAlb"].forEach((n, i) => texture(i, n, art[i], i > 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE, true));

  // ---- visitor paint: a canvas the size of the wall
  const pad = document.createElement("canvas"); pad.width = USER.w * USER.s; pad.height = USER.h * USER.s;
  const ctx = pad.getContext("2d");
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const userTex = texture(5, "tUser", pad, gl.CLAMP_TO_EDGE, false);
  const sprites = {};
  function sprite(color) {                                        // one puff: a soft core with loose specks around it
    if (sprites[color]) return sprites[color];
    const c = sprites[color] = document.createElement("canvas"); c.width = c.height = 160;
    const x = c.getContext("2d"), g = x.createRadialGradient(80, 80, 0, 80, 80, 58);
    x.fillStyle = color; x.globalAlpha = .5; x.beginPath();
    for (let i = 0; i < 900; i++) { const r = Math.pow(Math.random(), .72) * 76, t = Math.random() * 6.2832; x.rect(80 + Math.cos(t) * r, 80 + Math.sin(t) * r, 1.3, 1.3); }
    x.fill(); x.globalAlpha = .34; g.addColorStop(0, color); g.addColorStop(1, color + "00"); x.fillStyle = g; x.fillRect(0, 0, 160, 160);
    return c;
  }
  const runs = []; let fresh = false, marks = 0;
  const toPad = (x, y) => [(x - USER.x) * USER.s, (y - USER.y) * USER.s];

  const state = { x: 2120, y: 430, z: .86, sun: 0, face: 0, cose: 0, west: 0, designs: 0, lx: 1700, ly: -120, lz: 560, reach: 980, shade: 1 };
  let w = 1, h = 1, frame = 0, need = true, visible = true;
  function draw() {
    frame = 0; if (!visible) return;
    for (let i = runs.length - 1; i >= 0; i--) {
      const r = runs[i]; const [x, y] = toPad(r.x, r.y);
      ctx.globalAlpha = .9; ctx.fillStyle = r.color; ctx.beginPath(); ctx.arc(x, y, r.r * USER.s, 0, 7); ctx.fill();
      r.y += r.v; r.v *= .988; r.r *= .9965; fresh = true;
      if ((r.left -= r.v) < 0 || r.v < .18) runs.splice(i, 1);
    }
    if (fresh) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, userTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad); fresh = false; need = true; }
    if (need) {
      need = false;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform4f(U.uUser, w, h, state.reach, 0);
      gl.uniform2f(U.uCam, state.x, state.y); gl.uniform1f(U.uZ, state.z); gl.uniform3f(U.uLamp, state.lx, state.ly, state.lz); gl.uniform1f(U.uShade, state.shade);
      gl.uniform1f(U.pSun, state.sun); gl.uniform1f(U.pFace, state.face); gl.uniform1f(U.pCose, state.cose); gl.uniform1f(U.pWest, state.west); gl.uniform1f(U.pDes, state.designs);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (runs.length) wake();
  }
  function wake() { frame ||= requestAnimationFrame(draw); }
  function resize() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    w = r.width; h = r.height;
    const d = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.5, 2300 / w);
    const W = Math.round(w * d), H = Math.round(h * d);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    need = true; wake();
  }
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); canvas.dispatchEvent(new CustomEvent("wall-lost", { bubbles: true })); });
  return {
    state, resize,
    get size() { return [w, h]; },
    get marks() { return marks; },
    set(values) { Object.assign(state, values); need = true; wake(); },
    show(on) { visible = on; if (on) { need = true; wake(); } },
    toWall: (px, py) => [(px - w / 2) / state.z + state.x, (py - h / 2) / state.z + state.y],
    spray(x0, y0, x1, y1, color, radius) {
      const s = sprite(color), dist = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(dist / (radius * .22)));
      const size = radius * 2.7 * USER.s;
      for (let i = 1; i <= steps; i++) {
        const [x, y] = toPad(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps);
        ctx.save(); ctx.globalAlpha = .62; ctx.translate(x, y); ctx.rotate(Math.random() * 6.28); ctx.drawImage(s, -size / 2, -size / 2, size, size); ctx.restore();
      }
      marks++; fresh = true; wake();
    },
    run(x, y, color, radius) { if (runs.length < 60) runs.push({ x: x + (Math.random() - .5) * radius * .9, y, r: 3.2 + Math.random() * 2.2, v: 2.2 + Math.random() * 2.4, left: 60 + Math.random() * 260, color }); wake(); },
    clear() { ctx.clearRect(0, 0, pad.width, pad.height); runs.length = 0; marks = 0; fresh = true; wake(); }
  };
};
