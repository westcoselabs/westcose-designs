"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { LIQUID_HANDOFF_DRIFT, phase } from "@/lib/home/cinematic-motion";
import { useHomeExperience } from "@/lib/home/home-experience-context";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { useReducedMotionPreference } from "@/lib/motion/use-reduced-motion";
import type { MoltenPlayer } from "./molten/hero.mjs";

export function LiquidHeroReveal({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const player = useRef<MoltenPlayer | null>(null);
  const progress = useRef(0);
  const { openingComplete, reportHeroVisualReady, setLiquidDrift } = useHomeExperience();
  const reduced = useReducedMotionPreference();

  useEffect(() => {
    const scope = scopeRef.current;
    const canvas = scope?.querySelector("canvas");
    if (!scope || !canvas) return;
    const staticMode = matchMedia(
      "(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce), (prefers-contrast: more)",
    );
    let version = 0;
    const stop = () => {
      version++;
      player.current?.dispose();
      player.current = null;
    };
    const fallback = (event?: Event) => {
      event?.preventDefault();
      stop();
      reportHeroVisualReady();
    };
    const start = async () => {
      stop();
      if (staticMode.matches) {
        reportHeroVisualReady();
        return;
      }
      const current = version;
      const fail = (error: unknown) => {
        if (version !== current) return;
        if (process.env.NODE_ENV !== "production") console.warn("Molten still artwork", error);
        fallback();
      };
      try {
        const { mountMolten } = await import("./molten/hero.mjs");
        if (version !== current) return;
        player.current = mountMolten(
          scope,
          () => {
            if (version !== current) return;
            reportHeroVisualReady();
            if (
              scope.closest('[data-opening-complete="true"]') ||
              document.querySelector('[data-phase="aperture"]')
            )
              player.current?.show();
          },
          fail,
        );
        player.current.update(progress.current);
      } catch (error) {
        fail(error);
      }
    };
    const enter = () => player.current?.show();
    staticMode.addEventListener("change", start);
    canvas.addEventListener("webglcontextlost", fallback);
    canvas.addEventListener("webglcontextrestored", start);
    scope.addEventListener("wc:aperture", enter);
    void start();
    return () => {
      stop();
      staticMode.removeEventListener("change", start);
      canvas.removeEventListener("webglcontextlost", fallback);
      canvas.removeEventListener("webglcontextrestored", start);
      scope.removeEventListener("wc:aperture", enter);
    };
  }, [reportHeroVisualReady]);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      const scene = scope?.closest<HTMLElement>("[data-home-scene-id]");
      if (!scope || !scene || !openingComplete || reduced) return;
      player.current?.show();
      const render = (trigger: ScrollTrigger) => {
        const p = (progress.current = trigger.progress);
        const fade = phase(p, 0.43, 0.915);
        const away = p > 0.63;
        if (scope.inert !== away) scope.inert = away;
        scope.style.opacity = String(1 - fade);
        scope.style.setProperty("--push", String(1 + 0.045 * phase(p, 0.04, 0.85)));
        if (p < 1 || window.scrollY <= trigger.end + 1)
          setLiquidDrift(LIQUID_HANDOFF_DRIFT * phase(p, 0.34, 1));
        scope.toggleAttribute("data-covered", p < 0.38);
        player.current?.update(p);
      };
      const trigger = ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: () => "+=" + Math.max(1, scene.offsetHeight - scope.offsetHeight),
        onRefresh: render,
        onUpdate: render,
      });
      render(trigger);
      return () => {
        trigger.kill();
        scope.inert = false;
        scope.removeAttribute("data-covered");
        scope.style.removeProperty("opacity");
        scope.style.removeProperty("--push");
        progress.current = 0;
      };
    },
    {
      scope: scopeRef,
      dependencies: [openingComplete, reduced, setLiquidDrift],
      revertOnUpdate: true,
    },
  );

  return (
    <div ref={scopeRef} className="wc-scene-liquid__reveal wc-molten">
      {children}
    </div>
  );
}
