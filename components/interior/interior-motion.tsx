"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Enhances ordinary links; never intercepts routing, inserts waits or hides content. */
export function InteriorMotion() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const pending = useRef<{ pathname: string; time: number } | null>(null);
  const history = useRef(false);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const remember = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (!target || target.target || target.hasAttribute("download")) return;
      const destination = new URL(target.href, location.href);
      if (
        destination.origin !== location.origin ||
        destination.hash ||
        destination.pathname === location.pathname ||
        destination.pathname === "/" ||
        destination.pathname.startsWith("/api/")
      )
        return;
      pending.current = {
        pathname: destination.pathname.replace(/\/$/, ""),
        time: performance.now(),
      };
      history.current = false;
    };
    const pop = () => {
      history.current = true;
      pending.current = null;
    };
    document.addEventListener("click", remember, true);
    window.addEventListener("popstate", pop);
    return () => {
      document.removeEventListener("click", remember, true);
      window.removeEventListener("popstate", pop);
    };
  }, []);
  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main.wc-interior");
    if (!main) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const expected = pending.current;
    const forward =
      previous.current !== pathname &&
      !history.current &&
      expected?.pathname === pathname.replace(/\/$/, "") &&
      performance.now() - expected.time < 15000;
    if (forward)
      main.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    previous.current = pathname;
    pending.current = null;
    history.current = false;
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
