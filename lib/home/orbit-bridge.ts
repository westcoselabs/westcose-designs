import { ORBIT_BRIDGE_SCALE } from "@/lib/home/orbit-worlds";

/** Centre relative to the starting artwork and still width that the Designs world occupies. */
export type OrbitBridgeTarget = {
  x: number;
  y: number;
  width: number;
};

/** The still travels on both layouts, even when the planets scroll in flow. */
export const ORBIT_BRIDGE_QUERY =
  "(prefers-reduced-motion: no-preference) and (forced-colors: none)";
export const STACKED_ORBIT_QUERY = "(max-width: 63.999rem)";

// In the stacked layout the last quarter of the studio's sticky travel is
// the approach to Explore. Both triggers use the same measured distance.
export function stackedOrbitApproach(studio: HTMLElement) {
  const stage = studio.firstElementChild;
  return stage ? Math.max(0, studio.offsetHeight - stage.clientHeight) / 4 : 0;
}

/** Arrival progress at which the still has landed on the Designs world. */
export const ORBIT_BRIDGE_LANDED = 0.6;
/** After landing, the still and the 3D world crossfade over this window. */
export const ORBIT_BRIDGE_FADE = [0.6, 0.84] as const;
/** The artwork inside the still spans this fraction of the image height. */
export const ORBIT_BRIDGE_CONTENT_HEIGHT = 0.88;

function smoothstep(value: number, start: number, end: number) {
  const progress = Math.min(1, Math.max(0, (value - start) / (end - start)));

  return progress * progress * (3 - 2 * progress);
}

function mix(from: number, to: number, progress: number) {
  return from + (to - from) * progress;
}

// Cache the projection surface relative to the still. Both move with the
// same sticky stage, even when measured before the stage has pinned.
const layouts = new WeakMap<
  HTMLElement,
  {
    surface: HTMLElement;
    width: number;
    height: number;
    left: number;
    top: number;
    stillWidth: number;
  }
>();

export function resetOrbitBridgeLayout(art: HTMLElement) {
  layouts.delete(art);
}

export function getOrbitBridgeLayout(art: HTMLElement, surface: HTMLElement) {
  const cached = layouts.get(art);
  if (cached?.surface === surface) return cached;

  const parent = art.offsetParent;
  if (!(parent instanceof HTMLElement) || !art.offsetWidth) return null;
  const origin = parent.getBoundingClientRect();
  const bounds = surface.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return null;
  const layout = {
    surface,
    width: bounds.width,
    height: bounds.height,
    left: bounds.left - origin.left - art.offsetLeft - art.offsetWidth / 2,
    top: bounds.top - origin.top - art.offsetTop - art.offsetHeight / 2,
    stillWidth: art.offsetWidth,
  };
  layouts.set(art, layout);
  return layout;
}

export function renderOrbitBridgeArt(
  art: HTMLElement,
  arrival: number,
  target: OrbitBridgeTarget | null,
) {
  const width = layouts.get(art)?.stillWidth;
  const travel = smoothstep(arrival, 0, ORBIT_BRIDGE_LANDED);
  const endScale =
    target && width ? target.width / width : ORBIT_BRIDGE_SCALE * 0.42;
  const x = target ? target.x * travel : 0;
  const y = target ? target.y * travel : 0;
  const scale = mix(ORBIT_BRIDGE_SCALE, endScale, travel);

  // 2D, like the studio's own transform, so both rasterize identically.
  art.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(4)})`;
  art.style.opacity = (
    1 - smoothstep(arrival, ORBIT_BRIDGE_FADE[0], ORBIT_BRIDGE_FADE[1])
  ).toFixed(3);
}
