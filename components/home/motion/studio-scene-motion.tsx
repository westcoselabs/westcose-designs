"use client";

import { useRef, type ReactNode } from "react";

import { MOBILE_MOTION_QUERY } from "@/lib/home/cinematic-motion";
import { STACKED_ORBIT_QUERY, stackedOrbitApproach } from "@/lib/home/orbit-bridge";
import { ORBIT_BRIDGE_SCALE } from "@/lib/home/orbit-worlds";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/** The pullback ends where the orbit animation picks up the same still. */
export function StudioSceneMotion({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      const section = scope?.closest<HTMLElement>("[data-home-scene-id]");
      if (!scope || !section) return;

      const media = gsap.matchMedia();
      const stacked = window.matchMedia(STACKED_ORBIT_QUERY);
      media.add(
        {
          desktop:
            "(min-width: 48rem) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
          phone: MOBILE_MOTION_QUERY,
        },
        (context) => {
          // Phones centre the close-up above the copy; desktop offsets it right.
          const phone = Boolean(context.conditions?.phone);
          gsap.fromTo(
            scope,
            { "--wc-studio-shade": 1 },
            {
              "--wc-studio-shade": 0,
              ease: "sine.inOut",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "top 12%",
                scrub: true,
              },
            },
          );
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => {
                const approach = stacked.matches ? stackedOrbitApproach(section) : 0;
                return "+=" + Math.max(1, section.offsetHeight - scope.offsetHeight - approach);
              },
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          // The art tween ends exactly at progress 1: that frame is the bridge.
          timeline
            .fromTo(
              ".wc-studio__art",
              { scale: 1.6, xPercent: phone ? 0 : 9, yPercent: phone ? 14 : 10 },
              {
                scale: ORBIT_BRIDGE_SCALE,
                xPercent: 0,
                yPercent: 0,
                duration: 0.9,
                ease: "power1.inOut",
              },
              0.1,
            )
            .to(".wc-studio__caption", { autoAlpha: 0, duration: 0.12 }, 0.12)
            .to("[data-studio-copy]", { autoAlpha: 0, y: -24, duration: 0.18 }, 0.22)
            .fromTo(
              "[data-studio-transition]",
              { autoAlpha: 0, y: 24 },
              { autoAlpha: 1, y: 0, duration: 0.2 },
              0.5,
            );
        },
      );
      return () => media.revert();
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} className="wc-studio">
      {children}
    </div>
  );
}
