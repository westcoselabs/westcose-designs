"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/**
 * Liquid glass built from the Pencil `liquid-glass.glsl` optics: a rounded
 * signed-distance field, a circular bevel that bends the backdrop inward
 * (offset = amount · (1 − √(1 − t²))), a 1.2px frost, a lifted luminance
 * curve and a thin key light on the top and bottom edges.
 *
 * The bevel is rasterized to a displacement map and applied to the live page
 * with `backdrop-filter: var(--wc-refraction)` on the parent surface. The rim
 * light is drawn from the same field.
 * Chromium refracts the real backdrop. Other engines keep the frosted tint and
 * the rim, which CSS supplies. Children render crisp above the material.
 */

type Maps = {
  width: number;
  height: number;
  displacement: string;
  rim: string;
  scale: number;
};

const MARGIN = 0.5333;
const BLUR_SIGMA = 1.2;
// Reuse the bar and recent dropdown sizes across route and section changes.
const recentMaps = new Map<string, Maps>();

function bias(u: number, amount: number) {
  return (amount * u) / Math.max(amount * u + (1 - amount) * (1 - u), 1e-5);
}

function lobe(cosAngle: number, spread: number) {
  const cs = Math.cos(spread);
  return Math.min(1, Math.max(0, (cosAngle - cs) / (1 - cs)));
}

function rimLight(
  nx: number,
  ny: number,
  depth: number,
  angle: number,
  spread: number,
) {
  const c = nx * Math.sin(angle) + ny * Math.cos(angle);
  const bevel = Math.min(1, Math.max(0, 1 - 0.75 * depth));
  const key = depth < 1 ? bias(bevel * lobe(c, spread), 0.5) : 0;
  const diffuse = Math.min(1, Math.max(0, 1 - depth / 8));
  return key + bias(diffuse * lobe(c, spread * 0.65), 0.075);
}

/** Signed distance inside a rounded rectangle (positive inside, CSS px). */
function insideDistance(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const hx = width / 2;
  const hy = height / 2;
  const qx = Math.abs(x - hx) - (hx - radius);
  const qy = Math.abs(y - hy) - (hy - radius);
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  const outside = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - radius;
  return -outside;
}

function rasterize(
  width: number,
  height: number,
  radius: number,
): Maps | null {
  const key = `${width}x${height}@${radius}`;
  const cached = recentMaps.get(key);
  if (cached) return cached;
  // One sample per CSS pixel is enough for the 1.2px frost.
  const displacementCanvas = document.createElement("canvas");
  const rimCanvas = document.createElement("canvas");
  displacementCanvas.width = rimCanvas.width = width;
  displacementCanvas.height = rimCanvas.height = height;
  // Both bitmaps go straight back to the CPU for PNG encoding.
  const dctx = displacementCanvas.getContext("2d", { willReadFrequently: true });
  const rctx = rimCanvas.getContext("2d", { willReadFrequently: true });
  if (!dctx || !rctx) return null;

  const r = Math.min(radius, width / 2, height / 2);
  const m = Math.min(width, height) - 2 * MARGIN;
  const amount = Math.min(60, 0.65 * m);
  const bevelHeight = Math.min(20, 0.36 * m);
  const spread =
    (Math.PI / 180) *
    (80 + 10 * Math.min(1, Math.max(0, (m - 96) / 96)));
  const scale = 2 * amount;

  const displacement = dctx.createImageData(width, height);
  const rim = rctx.createImageData(width, height);
  const dd = displacement.data;
  const rd = rim.data;
  const eps = 0.5;
  // Between corners the cross section is constant. Copy complete RGBA
  // pixels along each straight run instead of evaluating the field again.
  const edge = Math.ceil(Math.max(r, bevelHeight) + 2);
  const pixels = [new Uint32Array(dd.buffer), new Uint32Array(rd.buffer)];
  for (let py = 0; py < height; py++) {
    const row = py * width;
    if (py > edge && py < height - edge) {
      for (const map of pixels) map.copyWithin(row, row - width, row);
      continue;
    }
    const y = py + 0.5;
    for (let px = 0; px < width; px++) {
      const x = px + 0.5;
      const i = (row + px) * 4;
      let d = insideDistance(x, y, width, height, r);
      let gx =
        insideDistance(x + eps, y, width, height, r) -
        insideDistance(x - eps, y, width, height, r);
      let gy =
        insideDistance(x, y + eps, width, height, r) -
        insideDistance(x, y - eps, width, height, r);
      const len = Math.hypot(gx, gy) || 1;
      gx /= len;
      gy /= len;
      if (d < 1) d = insideDistance(x + gx, y + gy, width, height, r) - 1;

      const g = Math.max(d - MARGIN, 0);
      const t = Math.min(1, Math.max(0, 1 - g / bevelHeight));
      const offset = amount * (1 - Math.sqrt(1 - t * t));
      const inside = Math.min(1, Math.max(0, (d - 0.5 * MARGIN) / MARGIN));
      const ox = gx * offset * inside;
      const oy = gy * offset * inside;

      dd[i] = Math.round((0.5 + ox / scale) * 255);
      dd[i + 1] = Math.round((0.5 + oy / scale) * 255);
      dd[i + 2] = 128;
      dd[i + 3] = 255;

      // Outward normal; light from the top and the bottom edges.
      const nx = -gx;
      const ny = gy; // canvas y grows downward
      const light =
        rimLight(nx, ny, g, 0, spread) + rimLight(nx, ny, g, Math.PI, spread);
      const alpha = Math.min(1, light * 0.46) * inside;
      rd[i] = 255;
      rd[i + 1] = 255;
      rd[i + 2] = 255;
      rd[i + 3] = Math.round(alpha * 255);
      if (px === edge && width > edge * 2 + 1) {
        for (const map of pixels) map.fill(map[row + px], row + px + 1, row + width - edge);
        px = width - edge - 1;
      }
    }
  }
  dctx.putImageData(displacement, 0, 0);
  rctx.putImageData(rim, 0, 0);
  const maps = {
    width,
    height,
    displacement: displacementCanvas.toDataURL("image/png"),
    rim: rimCanvas.toDataURL("image/png"),
    scale,
  };
  if (recentMaps.size >= 4) recentMaps.delete(recentMaps.keys().next().value!);
  recentMaps.set(key, maps);
  return maps;
}

function detectBackdropRefraction() {
  if (typeof navigator === "undefined") return false;
  const data = (
    navigator as Navigator & {
      userAgentData?: { brands?: { brand: string }[] };
    }
  ).userAgentData;
  if (data?.brands?.some((entry) => /chromium/i.test(entry.brand))) return true;
  const ua = navigator.userAgent;
  return /Chrome\/\d+/.test(ua) && !/Firefox|CriOS|FxiOS|EdgiOS/.test(ua);
}

export type LiquidGlassProps = {
  className?: string;
  /** Corner radius in CSS px. Defaults to the element's computed radius. */
  radius?: number;
  /** 0 disables refraction while keeping the tint and rim. */
  strength?: number;
  children?: ReactNode;
  style?: CSSProperties;
};

export function LiquidGlass({
  className,
  radius,
  strength = 1,
  children,
  style,
}: LiquidGlassProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const filterId = `wc-glass-${id}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [maps, setMaps] = useState<Maps | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const preferences = [
      window.matchMedia("(prefers-reduced-transparency: reduce)"),
      window.matchMedia("(prefers-contrast: more)"),
      window.matchMedia("(forced-colors: active)"),
    ];
    let capable = false;
    let frame = 0;
    const render = () => {
      frame = 0;
      if (!capable) return;
      const rect = root.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width < 12 || height < 12) return;
      const computed = getComputedStyle(root).borderTopLeftRadius;
      const corner =
        radius ?? (parseFloat(computed) || Math.min(width, height) / 2);
      setMaps(rasterize(width, height, corner));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    const preferenceChanged = () => {
      capable = strength > 0 && detectBackdropRefraction() && !preferences.some(query => query.matches);
      if (capable) schedule();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        setMaps(null);
      }
    };
    preferences.forEach(query => query.addEventListener("change", preferenceChanged));
    preferenceChanged();
    return () => {
      preferences.forEach(query => query.removeEventListener("change", preferenceChanged));
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [radius, strength]);

  const active = maps !== null && strength > 0;
  const scale = maps ? maps.scale * strength : 0;

  // A nested backdrop cannot see through an isolated glass surface. Apply
  // the filter to the surface itself and frost the page before bending it.
  useLayoutEffect(() => {
    const surface = rootRef.current?.parentElement;
    if (!active || !surface) return;
    surface.style.setProperty("--wc-refraction", `blur(${BLUR_SIGMA}px) url(#${filterId})`);
    return () => { surface.style.removeProperty("--wc-refraction"); };
  }, [active, filterId]);

  return (
    <div
      ref={rootRef}
      className={["wc-glass-lens", className].filter(Boolean).join(" ")}
      data-refract={active ? "true" : "false"}
      style={style}
      aria-hidden="true"
    >
      {active && (
        <svg className="wc-glass-lens__defs" width="0" height="0" focusable="false">
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
            x="0"
            y="0"
            width={maps.width}
            height={maps.height}
          >
            <feImage
              href={maps.displacement}
              x="0"
              y="0"
              width={maps.width}
              height={maps.height}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={scale}
              xChannelSelector="R"
              yChannelSelector="G"
              result="refracted"
            />
            <feColorMatrix in="refracted" type="saturate" values="1.06" result="vivid" />
            <feComponentTransfer in="vivid">
              <feFuncR type="linear" slope="0.955" intercept="0.125" />
              <feFuncG type="linear" slope="0.955" intercept="0.125" />
              <feFuncB type="linear" slope="0.955" intercept="0.125" />
            </feComponentTransfer>
          </filter>
        </svg>
      )}
      <div className="wc-glass-lens__tint" />
      <div
        className="wc-glass-lens__rim"
        style={maps ? { backgroundImage: `url(${maps.rim})` } : undefined}
      />
      {children}
    </div>
  );
}
