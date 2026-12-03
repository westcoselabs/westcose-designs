"use client";

import { gsap, ScrollTrigger } from "@/lib/motion/gsap";

const MAX_BOOST = 7;
const VELOCITY_PER_STEP = 260;

/** Keeps an endless loop moving with the page while `trigger` is on screen:
 * a scroll flick speeds it up, scrolling back up runs it in reverse, and it
 * eases back to resting speed. Create it inside a gsap context so it reverts. */
export function driveLoopWithScroll(loop: gsap.core.Tween, trigger: Element) {
  // Start deep into the repeat so reversing never runs out of timeline.
  loop.totalTime(loop.duration() * 1000);

  return ScrollTrigger.create({
    trigger,
    start: "top bottom",
    end: "bottom top",
    onUpdate(self) {
      const direction = self.direction;
      const boost = gsap.utils.clamp(
        1,
        MAX_BOOST,
        1 + Math.abs(self.getVelocity()) / VELOCITY_PER_STEP,
      );

      gsap.to(loop, {
        timeScale: boost * direction,
        duration: 0.18,
        overwrite: true,
        onComplete: () => {
          gsap.to(loop, {
            timeScale: direction,
            duration: 1.2,
            ease: "power2.out",
            overwrite: true,
          });
        },
      });
    },
  });
}
