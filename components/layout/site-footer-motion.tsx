"use client";

import { useRef, type ReactNode } from "react";

import { gsap, useGSAP } from "@/lib/motion/gsap";
import { driveLoopWithScroll } from "@/lib/motion/scroll-velocity-loop";

const MOTION_QUERY =
  "(prefers-reduced-motion: no-preference) and (forced-colors: none)";

/** Footer choreography: the tape snaps across the seam and drifts with the
 * scroll, the directory rises in, and the wordmark surfaces into its crop as
 * the page bottoms out. Without motion the footer simply rests in place. */
export function SiteFooterMotion({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      if (!scope) return;

      const media = gsap.matchMedia();
      media.add(MOTION_QUERY, () => {
        const q = gsap.utils.selector(scope);

        gsap.fromTo(
          q("[data-footer-tape]"),
          { clipPath: "inset(0% 100% 0% 0%)", rotate: 0 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            rotate: -2,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: {
              trigger: scope,
              start: "top 92%",
              toggleActions: "play none none reverse",
            },
          },
        );

        const loop = gsap.to(q("[data-footer-tape-track]"), {
          xPercent: -50,
          duration: 38,
          ease: "none",
          repeat: -1,
        });
        driveLoopWithScroll(loop, scope);

        gsap.fromTo(
          q("[data-footer-reveal]"),
          { autoAlpha: 0, y: 32 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: {
              trigger: scope,
              start: "top 70%",
              toggleActions: "play none none reverse",
            },
          },
        );

        const [wordmark] = q(".wc-site-footer__wordmark");
        gsap.fromTo(
          q("[data-footer-letter]"),
          { yPercent: 100 },
          {
            yPercent: 0,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: {
              trigger: wordmark,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0.6,
            },
          },
        );
      });

      return () => media.revert();
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} className="wc-site-footer__motion">
      {children}
    </div>
  );
}
