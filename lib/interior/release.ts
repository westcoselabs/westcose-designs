import { releaseApproved } from "../release/approval";

/** Proof routes are opt-in and never exposed by an ordinary production build. */
export function interiorPreviewEnabled(env: NodeJS.ProcessEnv = process.env) {
  return (
    env.NODE_ENV === "development" ||
    (env.WESTCOSE_INTERIOR_PREVIEW === "1" &&
      Boolean(env.WESTCOSE_PREVIEW_USER) &&
      Boolean(env.WESTCOSE_PREVIEW_PASSWORD))
  );
}

export function interiorPublicEnabled(env: NodeJS.ProcessEnv = process.env) {
  return (
    env.WESTCOSE_INTERIOR_PUBLIC === "1" &&
    env.NODE_ENV === "production" &&
    env.VERCEL_ENV !== "preview" &&
    env.WESTCOSE_INTERIOR_PREVIEW !== "1" &&
    releaseApproved()
  );
}

export function interiorRoutesEnabled(env: NodeJS.ProcessEnv = process.env) {
  return interiorPreviewEnabled(env) || interiorPublicEnabled(env);
}

export function isIndexableEnvironment(env: NodeJS.ProcessEnv = process.env) {
  return (
    env.SITE_INDEXABLE === "1" &&
    interiorPublicEnabled(env) &&
    env.NODE_ENV === "production" &&
    env.VERCEL_ENV !== "preview" &&
    env.WESTCOSE_INTERIOR_PREVIEW !== "1"
  );
}
