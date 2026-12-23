"use client";
import { useSyncExternalStore } from "react";
import { consentEvent, consentKey } from "./events";
export function analyticsAllowed() {
  if (typeof navigator === "undefined") return false;
  return (
    !(navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl && navigator.doNotTrack !== "1"
  );
}
function snapshot() {
  if (!analyticsAllowed()) return "blocked";
  try {
    const choice = localStorage.getItem(consentKey);
    return choice === "granted" || choice === "denied" ? choice : "undecided";
  } catch {
    return "unavailable";
  }
}
function subscribe(update: () => void) {
  window.addEventListener(consentEvent, update);
  window.addEventListener("storage", update);
  window.addEventListener("pageshow", update);
  return () => {
    window.removeEventListener(consentEvent, update);
    window.removeEventListener("storage", update);
    window.removeEventListener("pageshow", update);
  };
}
export function useAnalyticsConsent() {
  return useSyncExternalStore(subscribe, snapshot, () => "denied");
}
