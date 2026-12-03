"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { SpeedInsights } from "@vercel/speed-insights/next";
import {
  analyticsEvent,
  consentKey,
  type StudioEvent,
} from "@/lib/analytics/events";
import { serviceRoutes } from "@/lib/interior/routes";
import { analyticsAllowed, useAnalyticsConsent } from "@/lib/analytics/consent";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};
export function SiteAnalytics({
  enabled,
  measurementId,
  speedInsights,
  paths,
}: {
  enabled: boolean;
  measurementId: string;
  speedInsights: boolean;
  paths: string[];
}) {
  const pathname = usePathname();
  const consented = useAnalyticsConsent() === "granted";
  const configured = useRef(false);
  const lastPage = useRef<string | null>(null);
  const known = new Set(paths);
  const safePath = known.has(pathname) ? pathname : null;
  const active = enabled && consented;
  useEffect(() => {
    if (!enabled || !/^G-[A-Z0-9]+$/.test(measurementId)) return;
    const win = window as unknown as AnalyticsWindow;
    win[`ga-disable-${measurementId}`] = !active;
    if (!active || !safePath) {
      lastPage.current = null;
      // On withdrawal stop dispatch, remove GA cookies, then reload to unload vendor listeners.
      return;
    }
    win.dataLayer ||= [];
    // gtag's documented queue expects Arguments objects rather than arbitrary event objects.
    win.gtag ||= function () {
      // eslint-disable-next-line prefer-rest-params
      win.dataLayer!.push(arguments);
    };
    win.gtag("set", {
      page_location: `https://westcosedesigns.com${safePath}`,
      page_referrer: "",
    });
    if (!configured.current) {
      win.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      win.gtag("js", new Date());
      win.gtag("config", measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: "https://westcosedesigns.com/",
        page_referrer: "",
      });
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      script.dataset.westcoseAnalytics = "true";
      document.head.appendChild(script);
      configured.current = true;
    }
    if (safePath && lastPage.current !== safePath) {
      win.gtag("event", "page_view", {
        page_location: `https://westcosedesigns.com${safePath}`,
        page_referrer: "",
        page_title: safePath,
      });
      lastPage.current = safePath;
    }
  }, [active, enabled, measurementId, safePath]);
  useEffect(() => {
    if (!active || !safePath || !/^G-[A-Z0-9]+$/.test(measurementId)) return;
    const win = window as unknown as AnalyticsWindow;
    const measure = (event: Event) => {
      const detail = (event as CustomEvent).detail as {
        name: StudioEvent;
        params?: { service?: string };
      };
      const allowed = analyticsEvent(detail?.name, detail?.params?.service);
      if (allowed)
        win.gtag?.("event", allowed.name, {
          ...allowed.params,
          page_location: `https://westcosedesigns.com${safePath}`,
          page_referrer: "",
        });
    };
    const click = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (!link) return;
      let name: StudioEvent | undefined;
      const href = new URL(link.href, location.href);
      const service = Object.entries(serviceRoutes).find(
        ([, path]) => path === pathname,
      )?.[0];
      if (href.protocol === "mailto:") name = "email_intent";
      else if (
        href.origin === location.origin &&
        href.pathname === "/api/capabilities/"
      )
        name = "capabilities_download_intent";
      else if (
        service &&
        href.origin === location.origin &&
        /^\/portfolio\/[^/]+\/$/.test(href.pathname)
      )
        name = "service_case_study";
      if (name)
        measure(
          new CustomEvent("westcose:measure", {
            detail: analyticsEvent(name, service),
          }),
        );
    };
    window.addEventListener("westcose:measure", measure);
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("westcose:measure", measure);
      document.removeEventListener("click", click);
    };
  }, [active, safePath, measurementId, pathname]);
  return active && speedInsights && safePath ? (
    <SpeedInsights
      beforeSend={(event) => {
        try {
          if (
            !analyticsAllowed() ||
            localStorage.getItem(consentKey) !== "granted"
          )
            return null;
        } catch {
          return null;
        }
        const path = new URL(event.url).pathname;
        return paths.includes(path)
          ? { ...event, url: `https://westcosedesigns.com${path}` }
          : null;
      }}
    />
  ) : null;
}
