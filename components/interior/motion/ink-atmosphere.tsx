"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

import { gsap } from "@/lib/motion/gsap";

const ATMOSPHERE_QUERY = "(prefers-reduced-motion: reduce), (forced-colors: active)";
function subscribePreference(callback: () => void) {
  const query = window.matchMedia(ATMOSPHERE_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const canAnimate = () => !window.matchMedia(ATMOSPHERE_QUERY).matches;

const VERTEX = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

/* A slow warped-noise field under ink openings: the project's own color
 * breathing through black, a faint horizon seam and film grain. */
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec3 u_accent;
uniform float u_scroll;
uniform float u_energy;
out vec4 out_color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 2.02;
    amp *= 0.5;
  }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y + u_scroll * 0.25) * 1.6;
  float t = u_time * 0.06;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3 - t * 0.6)));
  vec2 r = vec2(
    fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * 0.4),
    fbm(p + 3.2 * q + vec2(8.3, 2.8) - t * 0.3));
  float f = fbm(p + 3.2 * r);

  vec3 base = vec3(0.047, 0.047, 0.043);
  float glow = smoothstep(0.25, 0.95, f) * u_energy;
  float warm = smoothstep(0.3, 1.0, r.x + f * 0.5);
  vec3 color = base;
  color = mix(color, u_accent * 0.55, glow * 0.9 * smoothstep(0.0, 0.8, 1.0 - uv.y * 0.6));
  color = mix(color, u_accent, pow(warm, 3.0) * 0.28 * u_energy);

  float seamY = 0.42 + 0.03 * sin(uv.x * 2.4 + t * 1.8) + 0.02 * (f - 0.5);
  float seam = exp(-pow((uv.y - seamY) * 22.0, 2.0));
  color += u_accent * seam * 0.22 * u_energy;

  float vignette = smoothstep(1.4, 0.3, length((uv - 0.5) * vec2(aspect, 1.0)));
  color *= mix(0.55, 1.0, vignette);

  float grain = hash(gl_FragCoord.xy + fract(u_time) * 71.3) - 0.5;
  color += grain * 0.045;
  color = max(color, base * 0.8);
  out_color = vec4(color, 1.0);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0.72, 0.34, 0.18];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Ink atmosphere behind an opening. Draws only while on screen, renders one
 * CSS fallback under reduced motion, and leaves a gradient beneath it so
 * the composition holds without WebGL.
 */
export function InkAtmosphere({
  accent = "#b9572f",
  energy = 1,
  className = "",
}: {
  accent?: string;
  energy?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const enabled = useSyncExternalStore(subscribePreference, canAnimate, () => false);
  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    if (!enabled) { root.dataset.renderer = "fallback"; return; }
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
      stencil: false,
    });
    if (!gl) {
      root.dataset.renderer = "fallback";
      return;
    }
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      root.dataset.renderer = "fallback";
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      root.dataset.renderer = "fallback";
      return;
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uAccent = gl.getUniformLocation(program, "u_accent");
    const uScroll = gl.getUniformLocation(program, "u_scroll");
    const uEnergy = gl.getUniformLocation(program, "u_energy");
    const rgb = hexToRgb(accent);
    gl.uniform3f(uAccent, rgb[0], rgb[1], rgb[2]);
    gl.uniform1f(uEnergy, energy);

    let elapsed = 0;
    let last: number | null = null;
    let attached = false;
    let visible = false;
    let lost = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1) * 0.5;
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };
    const draw = () => {
      if (lost) return;
      const rect = root.getBoundingClientRect();
      const scroll = Math.min(1, Math.max(0, -rect.top / Math.max(rect.height, 1)));
      gl.useProgram(program);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed / 1000);
      gl.uniform1f(uScroll, scroll);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const frame = (time: number) => {
      const ms = time * 1000;
      if (last !== null) elapsed += Math.min(ms - last, 100);
      last = ms;
      draw();
    };
    const sync = () => {
      const run = visible && !document.hidden && !lost;
      if (run && !attached) {
        last = null;
        gsap.ticker.add(frame);
        attached = true;
      } else if (!run && attached) {
        gsap.ticker.remove(frame);
        attached = false;
      }
    };
    const intersection = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    const resizer = new ResizeObserver(() => {
      resize();
      draw();
    });
    const contextLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      sync();
      root.dataset.renderer = "fallback";
    };
    resize();
    elapsed = 4000;
    draw();
    root.dataset.renderer = "webgl";
    intersection.observe(root);
    resizer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("webglcontextlost", contextLost);
    return () => {
      if (attached) gsap.ticker.remove(frame);
      intersection.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", contextLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [accent, energy, enabled]);

  return (
    <div
      ref={rootRef}
      className={`wi-atmosphere ${className}`}
      data-wi-atmosphere
      data-renderer="fallback"
      aria-hidden="true"
      style={{ "--wi-atmosphere-accent": accent } as React.CSSProperties}
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
