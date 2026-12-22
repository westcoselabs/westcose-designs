import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { noteReference, studioNotice, visitorReceipt } from "@/lib/mail/contact-note";
import { Resend } from "resend";
import { contactNoteSchema } from "@/lib/validation/contact-note";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BYTES = 16_000;
const WINDOW_MS = 10 * 60_000;
const LIMITS = { ip: 10, email: 4 };

// Best effort, per server instance. A firewall rule on the host is the durable limit.
const attempts = new Map<string, { count: number; resetAt: number }>();

function reply(status: number, body: object, headers?: HeadersInit) {
  const response = NextResponse.json(body, { status, headers });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
const fail = (status: number, message: string, headers?: HeadersInit) => reply(status, { ok: false, message }, headers);

/** Seconds to wait, or 0 when this attempt is allowed. */
function limited(kind: keyof typeof LIMITS, value: string) {
  const now = Date.now();
  for (const [key, entry] of attempts) if (entry.resetAt <= now) attempts.delete(key);
  const key = kind + createHash("sha256").update(value).digest("hex");
  const entry = attempts.get(key) ?? { count: 0, resetAt: now + WINDOW_MS };
  if (entry.count >= LIMITS[kind]) return Math.ceil((entry.resetAt - now) / 1000);
  entry.count += 1;
  attempts.set(key, entry);
  return 0;
}

function fromThisSite(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (request.headers.get("host") ?? new URL(request.url).host);
  } catch {
    return false;
  }
}

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function POST(request: Request) {
  if (!fromThisSite(request)) return fail(403, "Send the card from the WestCose website.");
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json"))
    return fail(415, "The card could not be read.");

  let body: unknown;
  try {
    const raw = await readBody(request);
    if (raw === null) return fail(413, "That note is too long to send.");
    body = JSON.parse(raw);
  } catch {
    return fail(400, "The card could not be read.");
  }

  // People never see this field. Answer normally so a bot learns nothing.
  if (body && typeof body === "object" && "website" in body && body.website)
    return reply(200, { ok: true, reference: "RECEIVED", confirmed: false });

  const parsed = contactNoteSchema.safeParse(body);
  if (!parsed.success)
    return reply(422, {
      ok: false,
      message: "Check the highlighted lines.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    });
  const note = parsed.data;

  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  const wait = (ip && limited("ip", ip)) || limited("email", note.email.toLowerCase());
  if (wait)
    return fail(429, "That’s a few cards in a row. Give it ten minutes, or email me directly.", { "Retry-After": String(wait) });

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  if (!apiKey || !from || !to) {
    console.error("Contact note delivery is not configured.");
    return fail(503, "The mailbox isn’t taking cards right now.");
  }

  const resend = new Resend(apiKey);
  // Separate keys let us retry a dropped response without duplicating either email.
  try {
    const notice = await resend.emails.send(
      { from, to, replyTo: note.email, ...studioNotice(note) },
      { idempotencyKey: "contact-card-" + note.submissionId },
    );
    if (notice.error || !notice.data?.id) throw new Error("Notice rejected");
  } catch {
    console.error("Contact card delivery failed.");
    return fail(502, "That didn’t go through.");
  }

  // The studio already has the card. Never ask the visitor to re-send it if only the receipt fails.
  let confirmed = false;
  try {
    const receipt = await resend.emails.send(
      {
        from, to: note.email, replyTo: to,
        headers: { "Auto-Submitted": "auto-replied" },
        ...visitorReceipt(note),
      },
      { idempotencyKey: "contact-receipt-" + note.submissionId },
    );
    confirmed = !receipt.error && Boolean(receipt.data?.id);
  } catch {
    // Log no provider payload or visitor data.
  }
  if (!confirmed) console.error("Contact card receipt failed.");
  return reply(200, { ok: true, reference: noteReference(note.submissionId), confirmed });
}
