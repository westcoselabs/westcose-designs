"use client";

import { useRef, type ReactNode } from "react";

import { gsap, useGSAP } from "@/lib/motion/gsap";

const MOTION_QUERY =
  "(prefers-reduced-motion: no-preference) and (forced-colors: none)";

/** The reveal follows the departing identity boards in both directions. */
export function ApparelSceneMotion({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      if (!scope) return;

      const media = gsap.matchMedia();

      media.add(MOTION_QUERY, () => {
        const reveals = gsap.utils.toArray<HTMLElement>(
          "[data-apparel-reveal]",
          scope,
        );
        const kitItems = gsap.utils.toArray<HTMLElement>(
          "[data-apparel-kit-item]",
          scope,
        );

        const reveal = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: scope,
            start: "top 94%",
            end: "top 12%",
            scrub: true,
          },
        });

        reveal
          .fromTo(
            reveals,
            { opacity: 0, y: 32, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.08 },
          )
          .fromTo(
            kitItems,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.05 },
            "-=0.45",
          );

        return () => {
          reveal.scrollTrigger?.kill();
          reveal.kill();
          gsap.set([...reveals, ...kitItems], {
            clearProps: "opacity,visibility,transform",
          });
        };
      });

      return () => media.revert();
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} className="wc-apparel__motion">
      {children}
    </div>
  );
}
