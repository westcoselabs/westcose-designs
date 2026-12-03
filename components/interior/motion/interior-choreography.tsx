"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

const MOTION_QUERY = "(prefers-reduced-motion: no-preference) and (forced-colors: none)";
/** Animate artwork pixels, never their frame, controls, or modal hit targets. */
export function InteriorChoreography() {
  const pathname = usePathname();
  const history = useRef(false);
  useEffect(() => {
    const pop = () => { history.current = true; };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useGSAP(() => {
    const main = document.querySelector<HTMLElement>("main.wc-interior");
    if (!main) return;
    const restored = history.current || Boolean(location.hash) || window.scrollY > innerHeight * .6;
    history.current = false;
    if (restored) return;
    const media = gsap.matchMedia();
    media.add(MOTION_QUERY, () => {
      const q = gsap.utils.selector(main);
      const opening = main.querySelector<HTMLElement>("[data-wi-opening]");
      const timeline = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (opening) {
        const o = gsap.utils.selector(opening);
        timeline.fromTo(o(".wi-line > span"), { yPercent: 104 }, { yPercent: 0, duration: .65, stagger: .055, clearProps: "transform" }, 0);
        timeline.fromTo(o(".wi-ticket"), { "--wi-rule": 0 }, { "--wi-rule": 1, duration: .65, ease: "power3.inOut" }, 0);
        timeline.fromTo(o(".wi-artwork__image picture"), { scale: 1.025 }, { scale: 1, duration: .75, clearProps: "transform" }, 0);
      }
      // Hero frames and their Enlarge links remain still throughout.
      q("[data-wi-drift] .wi-artwork__image img").forEach(image => {
        gsap.fromTo(image, { yPercent: -1.5 }, { yPercent: 1.5, ease: "none", scrollTrigger: { trigger: image.closest("figure"), start: "top top", end: "bottom top", scrub: .6 } });
      });
      q("[data-wi-chapter]").forEach(element => {
        gsap.fromTo(element, { xPercent: 3 }, { xPercent: -3, ease: "none", scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: .8 } });
      });
      q("[data-wi-counter]").forEach((element, index) => {
        gsap.fromTo(element, { xPercent: index % 2 ? -1 : 1 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: element.closest("section"), start: "top bottom", end: "center center", scrub: .8 } });
      });
      const reading = main.querySelector("[data-wi-reading]");
      const progress = main.querySelector("[data-wi-progress]");
      if (reading && progress) gsap.fromTo(progress, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: reading, start: "top 60%", end: "bottom 60%", scrub: .4 } });
      q("[data-wi-ring]").forEach(element => {
        gsap.to(element, { rotate: 90, transformOrigin: "50% 50%", ease: "none", scrollTrigger: { trigger: element.closest("section") || element.parentElement, start: "top bottom", end: "bottom top", scrub: .8 } });
      });
      q(".wi-letterbox").forEach(element => {
        timeline.fromTo(element, { "--wi-letterbox": .5 }, { "--wi-letterbox": 0, duration: .7 }, 0);
      });
      const below = (element: Element) => !element.closest("[data-wi-opening], [data-wi-static]") && element.getBoundingClientRect().top > innerHeight;
      q("[data-wi-rule]").filter(below).forEach(element => {
        gsap.fromTo(element, { "--wi-rule": 0 }, { "--wi-rule": 1, duration: .6, ease: "power3.inOut", scrollTrigger: { trigger: element, start: "top 94%", once: true } });
      });
      const headings = q(".wi-section-title h2, .wi-story > h2, .wi-close h2, .wi-section > h2, .wi-service-index__group h2").filter(below);
      headings.forEach(heading => {
        const lines = heading.querySelectorAll(".wi-line > span");
        if (lines.length) gsap.fromTo(lines, { yPercent: 105 }, { yPercent: 0, duration: .6, stagger: .04, clearProps: "transform", scrollTrigger: { trigger: heading, start: "top 94%", once: true } });
      });
      const blocks = q("[data-wi-reveal], .wi-deliverables > div, .wi-process-list > li, .wi-facts > div, .wi-service-index__row").filter(below);
      if (blocks.length) {
        gsap.set(blocks, { y: 16 });
        ScrollTrigger.batch(blocks, { start: "top 96%", once: true, onEnter: batch => gsap.to(batch, { y: 0, duration: .55, stagger: .04, clearProps: "transform", overwrite: true }) });
      }
      const pictures = q(".wi-artwork__image picture").filter(below);
      if (pictures.length) {
        gsap.set(pictures, { clipPath: "inset(0 0 5% 0)" });
        ScrollTrigger.batch(pictures, { start: "top 96%", once: true, onEnter: batch => gsap.to(batch, { clipPath: "inset(0 0 0% 0)", duration: .6, stagger: .04, clearProps: "clipPath", overwrite: true }) });
      }
      let disposed = false;
      let frame = 0;
      const refresh = () => {
        if (disposed || frame) return;
        frame = requestAnimationFrame(() => { frame = 0; if (!disposed) ScrollTrigger.refresh(); });
      };
      const observer = new ResizeObserver(refresh);
      observer.observe(main);
      void document.fonts.ready.then(refresh);
      return () => { disposed = true; observer.disconnect(); cancelAnimationFrame(frame); };
    });
    return () => media.revert();
  }, { dependencies: [pathname], revertOnUpdate: true });
  return null;
}

