import { serviceRoutes } from "../interior/routes";
export const consentKey = "westcose-analytics-consent-v1";
export const consentEvent = "westcose:analytics-consent";
export type StudioEvent =
  | "brief_start"
  | "inquiry_accepted"
  | "email_intent"
  | "capabilities_download_intent"
  | "service_case_study";
const names = new Set<StudioEvent>([
  "brief_start",
  "inquiry_accepted",
  "email_intent",
  "capabilities_download_intent",
  "service_case_study",
]);
/** Only allowlisted event names and service slugs; never form values or arbitrary URLs. */
export function analyticsEvent(name: StudioEvent, service?: string) {
  if (!names.has(name)) return null;
  return {
    name,
    params: service && Object.hasOwn(serviceRoutes, service) ? { service } : {},
  };
}
export function measuredPath(pathname: string) {
  // Unknown route segments could contain visitor data. Known content paths are supplied by the server.
  return pathname.startsWith("/") && !/[?#\\]/.test(pathname) ? pathname : null;
}
export function emitStudioEvent(name: StudioEvent, service?: string) {
  if (typeof window === "undefined") return;
  const event = analyticsEvent(name, service);
  if (event)
    window.dispatchEvent(
      new CustomEvent("westcose:measure", { detail: event }),
    );
}
