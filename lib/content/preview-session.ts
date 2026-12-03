import "server-only";
import { cookies } from "next/headers";
import { PREVIEW_COOKIE, verifyPreviewToken } from "./preview-token";
export async function validPreviewSession() {
  return verifyPreviewToken(
    (await cookies()).get(PREVIEW_COOKIE)?.value,
    process.env.SANITY_PREVIEW_SECRET,
  );
}
