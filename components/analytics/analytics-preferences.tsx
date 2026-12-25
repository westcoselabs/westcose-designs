"use client";
import { ControlLens } from "@/components/ui/control-lens";
import { useState } from "react";
import { consentKey, consentEvent } from "@/lib/analytics/events";
import { useAnalyticsConsent } from "@/lib/analytics/consent";
import { useEnhanced } from "@/lib/interior/enhancement";
export function AnalyticsPreferences({ enabled }: { enabled: boolean }) {
  const consent = useAnalyticsConsent();
  const enhanced = useEnhanced();
  const [failed, setFailed] = useState(false);
  const choice = failed ? "unavailable" : consent;
  const available = enhanced && consent !== "blocked";
  function choose(value: string) {
    try {
      localStorage.setItem(consentKey, value);
    } catch {
      setFailed(true);
      return;
    }
    setFailed(false);
    window.dispatchEvent(new Event(consentEvent));
    if (value === "denied") {
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.trim().split("=")[0];
        if (/^_ga(?:_|$)|^_gid$|^_gat/.test(name)) {
          for (const domain of [
            "",
            `; domain=${location.hostname}`,
            "; domain=.westcosedesigns.com",
          ])
            document.cookie = `${name}=; Max-Age=0; path=/${domain}; SameSite=Lax`;
        }
      }
      window.location.reload();
    }
  }
  return (
    <section className="wi-section" aria-labelledby="analytics-choice">
      <h2 id="analytics-choice">Your analytics choice.</h2>
      <p>
        With your permission, Google Analytics uses cookies to measure page
        visits and actions such as starting a brief or sending an inquiry.
        We keep form answers out of these events. You can change your choice
        here at any time.
      </p>
      <div
        className="wi-segmented"
        role="group"
        aria-label="Optional analytics"
        data-wc-control="group"
      >
        <ControlLens />
        <button
          type="button"
          disabled={!enabled || !available}
          aria-pressed={choice === "granted"}
          onClick={() => choose("granted")}
        >
          Allow optional analytics
        </button>
        <button
          type="button"
          disabled={!enabled}
          aria-pressed={choice !== "granted"}
          onClick={() => choose("denied")}
        >
          Keep analytics off
        </button>
      </div>
      <p role="status">
        {!enabled
          ? "Optional analytics are currently off."
          : !available
            ? "Your browser’s privacy preference keeps analytics off."
            : choice === "unavailable"
              ? "Your browser could not save this choice. Analytics remain off."
              : choice === "granted"
                ? "Optional analytics are allowed on this browser."
                : "Optional analytics are off on this browser."}
      </p>
    </section>
  );
}
