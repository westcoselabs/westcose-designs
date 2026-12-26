"use client";

import { useRef, type ReactNode } from "react";

import { LIQUID_HANDOFF_DRIFT, phase } from "@/lib/home/cinematic-motion";
import { useHomeExperience } from "@/lib/home/home-experience-context";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { useReducedMotionPreference } from "@/lib/motion/use-reduced-motion";

// While the rail rises over the departing hero, the track trails in from the
// right by this fraction of the viewport, as if pulled by the liquid current.
const APPROACH_OFFSET = 0.5;
// Additional liquid drift across the rail's travel, continuing the handoff.
const RAIL_DRIFT = 1;
const RAIL_TRAVEL_START = 0.1;
const RAIL_TRAVEL_END = 0.7;
const HANDOFF_START = 0.85;

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  return [
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255,
  ];
}

export function IllustrationRailMotion({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(-1);
  const prefersReducedMotion = useReducedMotionPreference();
  const { setLiquidAccent, setLiquidDrift, setLiquidEnergy } =
    useHomeExperience();

  useGSAP(
    () => {
      const scope = scopeRef.current;
      const scene = scope?.closest<HTMLElement>("[data-home-scene-id]");
      const viewport = scope?.querySelector<HTMLElement>(
        "[data-illustration-viewport]",
      );
      const track = scope?.querySelector<HTMLElement>(
        "[data-illustration-track]",
      );
      const artworks = gsap.utils.toArray<HTMLElement>(
        "[data-illustration-item]",
        scope ?? undefined,
      );
      const artworkPlanes = gsap.utils.toArray<HTMLElement>(
        "[data-illustration-plane]",
        scope ?? undefined,
      );
      const finalPlane = artworkPlanes.at(-1);
      const header = scope?.querySelector<HTMLElement>(
        ".wc-scene-illustrations__header",
      );
      const handoff = scope?.querySelector<HTMLElement>(
        "[data-illustration-handoff]",
      );

      if (!scope || !scene || !viewport || !track || artworks.length === 0) {
        return;
      }

      if (prefersReducedMotion) {
        gsap.set(track, { clearProps: "transform" });
        artworks.forEach((artwork) => {
          artwork.style.removeProperty("--wc-artwork-focus");
          artwork.removeAttribute("data-active");
        });
        return;
      }

      const setTrackX = gsap.quickSetter(track, "x", "px");
      const otherArtworks = artworks.slice(0, -1);
      let handoffActive = false;
      let startX = 0;
      let endX = 0;
      let width = 1,
        height = 1;
      let centers: number[] = [];
      let spatial = false;

      const measure = () => {
        width = viewport.clientWidth;
        height = viewport.clientHeight;
        centers = artworks.map(
          (item) => item.offsetLeft + item.offsetWidth / 2,
        );
        spatial =
          width >= 768 && CSS.supports("transform-style", "preserve-3d");
        const viewportCenter = width / 2;
        const firstArtwork = artworks[0];
        const lastArtwork = artworks.at(-1);

        if (!firstArtwork || !lastArtwork) {
          return;
        }

        startX =
          viewportCenter -
          (firstArtwork.offsetLeft + firstArtwork.offsetWidth / 2);
        endX =
          viewportCenter -
          (lastArtwork.offsetLeft + lastArtwork.offsetWidth / 2);
      };

      const setActiveArtwork = (index: number) => {
        if (index === activeIndexRef.current) {
          return;
        }

        activeIndexRef.current = index;

        artworks.forEach((artwork, artworkIndex) => {
          const isActive = artworkIndex === index;
          artwork.toggleAttribute("data-active", isActive);

          if (isActive) {
            const accent = artwork.dataset.accent;
            if (accent) setLiquidAccent(hexToRgb(accent));
          }
        });
      };

      // approachProgress covers the 100svh where the stage rises into view;
      // sceneProgress covers the pinned stretch after it.
      const render = (sceneProgress: number, approachProgress: number) => {
        const arrival = gsap.parseEase("sine.out")(approachProgress);
        const headerIn = gsap.parseEase("power2.out")(
          gsap.utils.clamp(0, 1, (approachProgress - 0.5) / 0.5),
        );
        const linear = gsap.utils.clamp(
          0,
          1,
          (sceneProgress - RAIL_TRAVEL_START) /
            (RAIL_TRAVEL_END - RAIL_TRAVEL_START),
        );
        // Round off only the start and end of travel, leaving the middle
        // close to linear so the artwork follows the scroll position.
        const railProgress = linear * 0.68 + phase(linear, 0, 1) * 0.32;
        const trackX =
          gsap.utils.interpolate(startX, endX, railProgress) +
          (1 - arrival) * width * APPROACH_OFFSET;
        const viewportCenter = width / 2;
        let nearestIndex = 0;
        let nearestDistance = Number.POSITIVE_INFINITY;

        setTrackX(trackX);

        artworks.forEach((artwork, index) => {
          const artworkCenter = centers[index] + trackX;
          const distance = Math.abs(artworkCenter - viewportCenter);
          const normalizedDistance = distance / Math.max(width, 1);
          const focus = gsap.utils.clamp(0, 1, 1 - normalizedDistance * 1.8);

          artwork.style.setProperty("--wc-artwork-focus", focus.toFixed(3));

          if (distance < nearestDistance) {
            nearestDistance = distance;
            nearestIndex = index;
          }
        });

        setActiveArtwork(nearestIndex);
        const transitionProgress = gsap.utils.clamp(
          0,
          1,
          (sceneProgress - HANDOFF_START) / (1 - HANDOFF_START),
        );
        const holdProgress = gsap.utils.clamp(
          0,
          1,
          (sceneProgress - RAIL_TRAVEL_END) / (HANDOFF_START - RAIL_TRAVEL_END),
        );
        const tiltProgress = gsap.parseEase("power2.inOut")(
          gsap.utils.clamp(0, 1, transitionProgress / 0.52),
        );
        const dropProgress = gsap.parseEase("power2.in")(
          gsap.utils.clamp(0, 1, (transitionProgress - 0.26) / 0.74),
        );
        const supportsSpatialTransition = spatial;
        const peeling = scene.dataset.peel === "true";
        viewport.style.opacity = String(phase(approachProgress, 0.14, 0.7));

        scope.toggleAttribute(
          "data-transition-active",
          transitionProgress > 0.001,
        );

        // During horizontal travel CSS owns print scale and opacity. Only
        // write the 3D transforms during the drop, and release them on rewind.
        if (finalPlane && transitionProgress > 0) {
          gsap.set(finalPlane, {
            y: peeling ? 0 : dropProgress * height * 1.06,
            rotationX:
              supportsSpatialTransition && !peeling ? tiltProgress * 68 : 0,
            rotationZ:
              supportsSpatialTransition && !peeling ? tiltProgress * -2.5 : 0,
            z: supportsSpatialTransition && !peeling ? tiltProgress * -260 : 0,
            scale: peeling ? 1 : 1 - tiltProgress * 0.09,
            transformOrigin: "50% 72%",
            force3D: supportsSpatialTransition,
          });
          gsap.set(otherArtworks, {
            opacity: Math.max(0, 1 - tiltProgress),
            scale: 1 - tiltProgress * 0.1,
            z: supportsSpatialTransition && !peeling ? tiltProgress * -380 : 0,
            force3D: supportsSpatialTransition,
          });
        } else if (finalPlane && handoffActive) {
          gsap.set(otherArtworks, { clearProps: "opacity,transform" });
          gsap.set(finalPlane, { clearProps: "transform,transformOrigin" });
        }
        handoffActive = transitionProgress > 0;

        if (header) {
          gsap.set(header, {
            opacity: headerIn * (1 - tiltProgress),
            y: (1 - headerIn) * 28 + tiltProgress * -24,
          });
        }

        gsap.set(viewport, {
          perspectiveOrigin: `50% ${50 + tiltProgress * 34}%`,
        });

        if (handoff) {
          handoff.style.setProperty(
            "--wc-handoff-progress",
            dropProgress.toFixed(3),
          );
        }

        // The hero owns the liquid until the rail pins.
        if (approachProgress < 1) return;

        setLiquidDrift(LIQUID_HANDOFF_DRIFT + railProgress * RAIL_DRIFT);
        setLiquidEnergy(
          0.18 +
            Math.sin(railProgress * Math.PI) * 0.2 +
            holdProgress * 0.08 +
            tiltProgress * 0.12 +
            dropProgress * 0.08,
        );
      };

      let approachProgress = 0;
      let sceneProgress = 0;
      const update = () => render(sceneProgress, approachProgress);

      measure();
      update();

      const approachTrigger = ScrollTrigger.create({
        trigger: scene,
        start: "top bottom",
        end: "top top",
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          approachProgress = self.progress;
          measure();
          update();
        },
        onUpdate: (self) => {
          approachProgress = self.progress;
          update();
        },
      });

      const trigger = ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: () =>
          "+=" + Math.max(1, scene.offsetHeight - viewport.offsetHeight),
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          sceneProgress = self.progress;
          measure();
          update();
        },
        onUpdate: (self) => {
          sceneProgress = self.progress;
          update();
        },
      });

      // The scene controller refreshes the whole sequence once per layout change.
      const observer = new ResizeObserver(() => {
        measure();
        update();
      });
      observer.observe(track);
      observer.observe(viewport);

      return () => {
        observer.disconnect();
        approachTrigger.kill();
        trigger.kill();
        gsap.set(track, { clearProps: "transform" });
        gsap.set([viewport, header, ...artworks, ...artworkPlanes], {
          clearProps: "opacity,transform,perspective-origin",
        });
        artworks.forEach((artwork) => {
          artwork.style.removeProperty("--wc-artwork-focus");
          artwork.removeAttribute("data-active");
        });
        handoff?.style.removeProperty("--wc-handoff-progress");
        scope.removeAttribute("data-transition-active");
        activeIndexRef.current = -1;
      };
    },
    {
      scope: scopeRef,
      dependencies: [
        prefersReducedMotion,
        setLiquidAccent,
        setLiquidDrift,
        setLiquidEnergy,
      ],
      revertOnUpdate: true,
    },
  );

  return (
    <div ref={scopeRef} className="wc-scene-illustrations__motion">
      {children}
    </div>
  );
}
