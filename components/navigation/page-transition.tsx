"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";

import { WESTCOSE_MARK_PATH } from "@/lib/home/westcose-mark";
import { gsap } from "@/lib/motion/gsap";

type Options = Pick<ComponentProps<typeof NextLink>, "replace" | "scroll"> & {
  /** False when something else already carries the visitor over, as the phone menu does. */
  cover?: boolean;
};
type Navigate = (href: string, options: Options) => void;
const Navigation = createContext<Navigate | null>(null);
const HomeIntro = createContext(true);
export const useHomeIntro = () => useContext(HomeIntro);

/** Goes to a page of this site the way a TransitionLink would. */
export function useNavigate() {
  const navigate = useContext(Navigation);
  if (!navigate) throw Error("useNavigate needs a PageTransition above it");
  return navigate;
}

const skipMotion = "(prefers-reduced-motion: reduce), (forced-colors: active)";
const compact = "(max-width: 1080px)";
const normalize = (path: string) => path.replace(/\/$/, "") || "/";

// Both Next links and the static HTML in ServiceDesign use the same click rules.
export function usePageLink() {
  const navigate = useContext(Navigation);
  return (event: MouseEvent<HTMLElement>, options: Options = {}) => {
    if (!navigate || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>("a[href]")
      : null;
    if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self") ||
        anchor.matches('[aria-haspopup="dialog"], [role="button"]')) return;
    const url = new URL(anchor.href);
    if (url.origin !== location.origin || url.hash || url.protocol !== location.protocol ||
        normalize(url.pathname) === normalize(location.pathname) ||
        /^\/(api|_next)\//.test(url.pathname) || /\.\w+$/.test(url.pathname)) return;
    event.preventDefault();
    navigate(url.pathname + url.search, options);
  };
}

export function TransitionLink({ onClick, ...props }: ComponentProps<typeof NextLink>) {
  const follow = usePageLink();
  return <NextLink {...props} onClick={event => {
    onClick?.(event);
    if (!props.onNavigate) follow(event, { replace: props.replace, scroll: props.scroll });
  }} />;
}

type Visit = { pathname: string; commit: () => void };

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [directHome, setDirectHome] = useState(pathname === "/");
  // Only a document opened on / gets the cinematic intro, including on reload.
  if (directHome && pathname !== "/") setDirectHome(false);

  const layer = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  const mark = useRef<SVGSVGElement>(null);
  const stopAnimation = useRef<(() => void) | null>(null);
  const pending = useRef<Visit | null>(null);
  const timeout = useRef<number | undefined>(undefined);

  const clearLayer = useCallback(() => {
    stopAnimation.current?.();
    stopAnimation.current = null;
    if (layer.current && !layer.current.hidden) layer.current.hidden = true;
  }, []);

  const cancel = useCallback(() => {
    window.clearTimeout(timeout.current);
    pending.current = null;
    clearLayer();
  }, [clearLayer]);

  useEffect(() => {
    const media = matchMedia(skipMotion);
    const preferenceChanged = () => {
      if (media.matches) {
        clearLayer();
        pending.current?.commit();
      }
    };
    window.addEventListener("popstate", cancel);
    window.addEventListener("pagehide", cancel);
    media.addEventListener("change", preferenceChanged);
    return () => {
      window.removeEventListener("popstate", cancel);
      window.removeEventListener("pagehide", cancel);
      media.removeEventListener("change", preferenceChanged);
      cancel();
    };
  }, [cancel, clearLayer]);

  const navigate = useCallback<Navigate>((href, { replace, scroll, cover: covered = true }) => {
    cancel();
    let sent = false;
    const commit = () => {
      if (sent) return;
      sent = true;
      if (replace) router.replace(href, { scroll });
      else router.push(href, { scroll });
    };
    pending.current = { pathname: normalize(new URL(href, location.href).pathname), commit };

    // Release a stalled animation independently of the router. A slow response
    // still needs to focus the destination when it eventually arrives.
    timeout.current = window.setTimeout(() => {
      clearLayer();
      commit();
      timeout.current = window.setTimeout(cancel, 13000);
    }, 1800);
    if (!covered || !layer.current || matchMedia(skipMotion).matches) {
      commit();
      return;
    }
    router.prefetch(href);
    const duration = matchMedia(compact).matches ? 0.22 : 0.25;
    layer.current.hidden = false;
    const cover = gsap.timeline({ onComplete: commit })
      .fromTo(ink.current, { yPercent: 101 }, { yPercent: 0, duration, ease: "sine.inOut" })
      .fromTo(mark.current, { opacity: 0, y: 12, scale: 0.95 }, {
        opacity: 1, y: 0, scale: 1, duration: duration * 0.45, ease: "sine.out",
      }, duration * 0.55);
    stopAnimation.current = () => cover.kill();
  }, [router, cancel, clearLayer]);

  useLayoutEffect(() => {
    const visit = pending.current;
    if (!visit) return;
    pending.current = null;
    window.clearTimeout(timeout.current);
    if (visit.pathname === normalize(pathname)) {
      const main = document.getElementById("main-content");
      const target = main?.querySelector<HTMLElement>("h1") ?? main;
      if (target && !target.hasAttribute("tabindex")) target.tabIndex = -1;
      target?.focus({ preventScroll: true });
    }
    if (!stopAnimation.current || !ink.current || !mark.current) return;
    stopAnimation.current();
    // Keep the reveal on the compositor, independent of the destination's effects.
    const duration = matchMedia(compact).matches ? 280 : 320;
    const reveal = ink.current.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-101%)" }],
      { duration, easing: "cubic-bezier(0.45, 0.03, 0.33, 1)", fill: "forwards" },
    );
    const lift = mark.current.animate(
      [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-12px)" }],
      { duration: duration * 0.37, easing: "ease-in", fill: "forwards" },
    );
    // Let the new page paint once under cover. A heavy first frame (e.g. Work)
    // would otherwise consume the reveal before any of it is visible.
    reveal.pause();
    lift.pause();
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        reveal.play();
        lift.play();
      });
    });
    reveal.onfinish = clearLayer;
    stopAnimation.current = () => {
      cancelAnimationFrame(frame);
      reveal.onfinish = null;
      reveal.cancel();
      lift.cancel();
    };
  }, [pathname, clearLayer]);

  return (
    <Navigation.Provider value={navigate}>
      <HomeIntro.Provider value={directHome}>{children}</HomeIntro.Provider>
      <div ref={layer} className="wc-ink-wipe" hidden aria-hidden="true">
        <div ref={ink} className="wc-ink-wipe__sheet" />
        <svg ref={mark} viewBox="0 0 481.09 500" fill="currentColor">
          <path d={WESTCOSE_MARK_PATH} />
        </svg>
      </div>
    </Navigation.Provider>
  );
}
