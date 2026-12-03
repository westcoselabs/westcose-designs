"use client";

import { useRef, type ReactNode } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { driveLoopWithScroll } from "@/lib/motion/scroll-velocity-loop";

const MOTION_QUERY =
  "(prefers-reduced-motion: no-preference) and (forced-colors: none)";

/** Scene 07 choreography. The entrance plays once the paper is mostly on
 * screen and rewinds above it; the headline drift and the sticker's spin stay
 * tied to scroll. Without motion every element simply rests in place. */
export function DaylightSceneMotion({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      const section = scope?.closest<HTMLElement>("[data-home-scene-id]");
      if (!scope || !section) return;

      const media = gsap.matchMedia();
      media.add(MOTION_QUERY, () => {
        const q = gsap.utils.selector(scope);

        const intro = gsap.timeline({
          paused: true,
          defaults: { ease: "expo.out" },
        });
        intro
          // Paper grid draws down from the centre column outwards.
          .fromTo(
            q(".wc-daylight__grid span"),
            { scaleY: 0 },
            {
              scaleY: 1,
              duration: 1.6,
              ease: "power3.inOut",
              stagger: { each: 0.04, from: "center" },
            },
            0,
          )
          .fromTo(
            q("[data-daylight-meta]"),
            { "--wc-daylight-rule": 0 },
            { "--wc-daylight-rule": 1, duration: 1.3, ease: "power3.inOut" },
            0.1,
          )
          .fromTo(
            q("[data-daylight-meta] > p"),
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1 },
            0.2,
          )
          // Each headline line rises out of its own mask.
          .fromTo(
            q("[data-daylight-line] > span"),
            { yPercent: 112, rotate: 3 },
            { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.12 },
            0.25,
          )
          .fromTo(
            q("[data-daylight-period]"),
            { scale: 0, yPercent: -140 },
            { scale: 1, yPercent: 0, duration: 0.8, ease: "back.out(3)" },
            0.95,
          )
          .fromTo(
            q("[data-daylight-sticker]"),
            { scale: 0, rotate: -170 },
            { scale: 1, rotate: -8, duration: 1.3, ease: "back.out(1.5)" },
            0.6,
          )
          .fromTo(
            q("[data-daylight-intro] > *"),
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 },
            0.75,
          )
          .fromTo(
            q("[data-daylight-way], .wc-daylight__ways"),
            { "--wc-way-rule": 0 },
            {
              "--wc-way-rule": 1,
              duration: 1.1,
              ease: "power3.inOut",
              stagger: 0.1,
            },
            0.7,
          )
          .fromTo(
            q(".wc-daylight__way"),
            { autoAlpha: 0, yPercent: 35 },
            { autoAlpha: 1, yPercent: 0, duration: 1, stagger: 0.1 },
            0.85,
          );

        const entrance = ScrollTrigger.create({
          trigger: section,
          start: "top 65%",
          onEnter: () => intro.play(),
          onLeaveBack: () => intro.reverse(),
        });
        // Arriving from a deep link or a reload below the scene: show it set.
        if (entrance.progress === 1) intro.progress(1);

        // Kinetic type: the two lines slide past each other through the scene.
        const drift = {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        };
        const [firstLine, secondLine] = q("[data-daylight-line]");
        gsap.fromTo(
          firstLine,
          { xPercent: 2.5 },
          { xPercent: -3, ease: "none", scrollTrigger: drift },
        );
        gsap.fromTo(
          secondLine,
          { xPercent: -2 },
          { xPercent: 2.5, ease: "none", scrollTrigger: { ...drift } },
        );

        const spin = gsap.to(q("[data-daylight-ring]"), {
          rotate: 360,
          duration: 18,
          ease: "none",
          repeat: -1,
          transformOrigin: "50% 50%",
        });
        driveLoopWithScroll(spin, section);
      });

      return () => media.revert();
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} className="wc-daylight__motion">
      {children}
    </div>
  );
}
