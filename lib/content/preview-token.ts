import { createHmac, timingSafeEqual } from "node:crypto";
export const PREVIEW_COOKIE = "westcose_editor_preview";
export const PREVIEW_SECONDS = 3600;
export function sameSecret(value: string, expected: string) {
  const digest = (text: string) =>
    createHmac("sha256", "westcose-secret-comparison").update(text).digest();
  return timingSafeEqual(digest(value), digest(expected));
}
export function createPreviewToken(secret: string, now = Date.now()) {
  const expires = String(Math.floor(now / 1000) + PREVIEW_SECONDS);
  return `${expires}.${createHmac("sha256", secret).update(expires).digest("base64url")}`;
}
export function verifyPreviewToken(
  token: string | undefined,
  secret: string | undefined,
  now = Date.now(),
) {
  if (!token || !secret || secret.length < 32) return false;
  const [expires, signature, extra] = token.split(".");
  if (extra || !/^\d{10}$/.test(expires) || !signature) return false;
  const seconds = Math.floor(now / 1000);
  if (Number(expires) <= seconds || Number(expires) > seconds + PREVIEW_SECONDS)
    return false;
  return sameSecret(
    signature,
    createHmac("sha256", secret).update(expires).digest("base64url"),
  );
}
