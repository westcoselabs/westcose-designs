"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function DaylightSceneMotion({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = scopeRef.current;
    if (!section) return;
    const still = matchMedia(
      "(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-reduced-transparency: reduce), (prefers-contrast: more)",
    );
    let dispose: (() => void) | undefined;
    let active = true;
    async function start() {
      if (!section || !active || still.matches || dispose) return;
      const { mountGlass } = await import("./daylight/glass.mjs");
      if (active && !still.matches && !dispose) dispose = mountGlass(section);
    }
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void start().catch(() => {}); // The server-rendered cards work without WebGL.
      },
      { rootMargin: "150% 0px" },
    );
    function update() {
      near.disconnect();
      dispose?.();
      dispose = undefined;
      if (section && !still.matches) near.observe(section);
    }
    update();
    still.addEventListener("change", update);
    return () => {
      active = false;
      near.disconnect();
      still.removeEventListener("change", update);
      dispose?.();
    };
  }, []);

  return (
    <div ref={scopeRef} className="wc-daylight__motion">
      <canvas className="wc-daylight__canvas" aria-hidden="true" />
      {children}
    </div>
  );
}
