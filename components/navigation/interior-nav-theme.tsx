"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * The capsule follows the surface beneath it: ink sections turn it dark,
 * paper sections turn it light. Nothing here touches the homepage controller;
 * the previous attribute is restored on unmount.
 */
export function InteriorNavTheme() {
  const pathname = usePathname();

  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const main = document.querySelector<HTMLElement>("main.wc-interior");
    if (!header || !main) return;
    const previous = header.getAttribute("data-nav-theme");
    let frame = 0;

    const read = () => {
      frame = 0;
      const shell = header.querySelector<HTMLElement>(".wc-liquid-header__shell");
      const rect = shell?.getBoundingClientRect();
      const y = rect ? rect.top + rect.height / 2 : 48;
      const x = window.innerWidth / 2;
      const stack = document.elementsFromPoint(x, y);
      for (const element of stack) {
        if (header.contains(element)) continue;
        const surface = (element as HTMLElement).closest<HTMLElement>(
          "[data-nav-surface], .wi-ink, .wi-paper",
        );
        if (!surface) continue;
        const theme =
          surface.dataset.navSurface ||
          (surface.classList.contains("wi-ink") ? "dark" : "light");
        if (header.getAttribute("data-nav-theme") !== theme)
          header.setAttribute("data-nav-theme", theme);
        return;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new MutationObserver(schedule);
    observer.observe(main, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      if (previous === null) header.removeAttribute("data-nav-theme");
      else header.setAttribute("data-nav-theme", previous);
    };
  }, [pathname]);

  return null;
}
