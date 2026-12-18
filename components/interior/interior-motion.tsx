"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Pointer label for portfolio artwork. Forward navigation focus lives in PageTransition. */
export function InteriorMotion() {
  const pathname = usePathname();
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main.wc-interior");
    if (!main) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    const hide = () => {
      if (label.current) label.current.hidden = true;
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const move = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches || event.pointerType !== "mouse") {
        hide();
        return;
      }
      const target =
        event.target instanceof Element
          ? event.target.closest(".wi-project__art")
          : null;
      if (!target || !main.contains(target)) {
        hide();
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!label.current) return;
        label.current.hidden = false;
        label.current.style.transform = `translate3d(${Math.min(innerWidth - 90, event.clientX + 18)}px,${Math.min(innerHeight - 50, event.clientY + 18)}px,0)`;
      });
    };
    const preference = () => hide();
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("keydown", hide);
    document.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("blur", hide);
    reduced.addEventListener("change", preference);
    fine.addEventListener("change", hide);
    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("keydown", hide);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("blur", hide);
      reduced.removeEventListener("change", preference);
      fine.removeEventListener("change", hide);
    };
  }, [pathname]);
  return (
    <span ref={label} className="wi-pointer-label" aria-hidden="true" hidden>
      View ↗
    </span>
  );
}
