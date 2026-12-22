// Contact card delivery. Run with: node --import tsx --test scripts/test-note.mjs
// The real route, templates and Resend SDK run with the HTTP boundary mocked.
import test from "node:test";
import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";
import { POST } from "../app/api/note/route.ts";

const url = "https://westcosedesigns.com/api/note/";
const card = (over = {}) => ({
  submissionId: randomUUID(), topic: "packaging", reply: "text",
  note: "Three hot sauce labels <b>please</b>.\nWe have the template.",
  name: "Riley O’Neil", email: `${randomUUID().slice(0, 8)}@example.com`, phone: "(661) 555-0142", ...over,
});
const send = (body, headers = {}) =>
  POST(new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", host: "westcosedesigns.com", origin: "https://westcosedesigns.com", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));

function mailServer(t) {
  const state = { messages: [], refuse: () => false };
  Object.assign(process.env, {
    RESEND_API_KEY: "mock_only",
    CONTACT_FROM_EMAIL: "WestCose Designs <hello@briefs.westcosedesigns.com>",
    CONTACT_TO_EMAIL: "inbox@example.com",
  });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://api.resend.com/emails");
    const mail = JSON.parse(options.body);
    state.messages.push({ ...mail, key: new Headers(options.headers).get("idempotency-key") });
    return state.refuse(mail.to)
      ? Response.json({ name: "validation_error", message: "Synthetic failure" }, { status: 422 })
      : Response.json({ id: randomUUID() });
  });
  return state;
}

test("a card reaches the studio and the visitor gets a receipt", async (t) => {
  const mail = await mailServer(t);
  const note = card();
  const response = await send(note);
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(result, { ok: true, reference: note.submissionId.replaceAll("-", "").slice(0, 8).toUpperCase(), confirmed: true });
  assert.equal(mail.messages.length, 2);

  const [notice, receipt] = mail.messages;
  assert.equal(notice.to, "inbox@example.com");
  assert.equal(notice.reply_to, note.email);
  assert.equal(notice.from, process.env.CONTACT_FROM_EMAIL);
  assert.equal(notice.key, "contact-card-" + note.submissionId);
  const read = notice.text + notice.html;
  for (const part of ["Three hot sauce labels", "We have the template.", note.email, note.phone, "Text message", "Packaging & labels", result.reference])
    assert.ok(read.includes(part), "missing from the notice: " + part);
  assert.ok(read.includes("&lt;b&gt;please&lt;/b&gt;"), "HTML in the note is escaped");

  assert.equal(receipt.to, note.email);
  assert.equal(receipt.reply_to, "inbox@example.com");
  assert.equal(receipt.key, "contact-receipt-" + note.submissionId);
  assert.equal(receipt.headers["Auto-Submitted"], "auto-replied");
  assert.ok((receipt.text + receipt.html).includes("Hi Riley,"));
  assert.ok(!(receipt.text + receipt.html).includes("hot sauce"), "the receipt never repeats the note");
});

test("a failed receipt still counts, a failed notice does not", async (t) => {
  const mail = await mailServer(t);
  t.mock.method(console, "error", () => {});
  mail.refuse = (to) => to !== "inbox@example.com";
  let response = await send(card());
  assert.equal(response.status, 200);
  assert.equal((await response.json()).confirmed, false);

  mail.refuse = () => true;
  const note = card();
  response = await send(note);
  assert.equal(response.status, 502);
  assert.equal((await response.json()).ok, false);

  mail.refuse = () => false;
  assert.equal((await send(note)).status, 200);
  assert.equal(mail.messages.length, 5);
  assert.equal(mail.messages.at(-2).key, mail.messages.at(-3).key);
});

test("bad cards are refused before any mail is sent", async (t) => {
  const mail = await mailServer(t);
  const errors = async (over) => {
    const response = await send(card(over));
    assert.equal(response.status, 422, JSON.stringify(over));
    return Object.keys((await response.json()).fieldErrors);
  };
  assert.deepEqual(await errors({ email: "riley@invalid" }), ["email"]);
  assert.deepEqual(await errors({ note: "hi" }), ["note"]);
  assert.deepEqual(await errors({ phone: "" }), ["phone"]);
  assert.deepEqual(await errors({ phone: "call me", reply: "email" }), ["phone"]);
  assert.deepEqual(await errors({ name: "Riley\r\nBcc: all@example.com" }), ["name"]);
  assert.deepEqual(await errors({ topic: "nope" }), ["topic"]);
  assert.equal((await send(card(), { origin: "https://example.com" })).status, 403);
  assert.equal((await send(card(), { "content-type": "text/plain" })).status, 415);
  assert.equal((await send("{")).status, 400);
  assert.equal((await send(card({ note: "x".repeat(20_000) }))).status, 413);
  assert.equal((await send(card({ website: "https://spam.example" }))).status, 200);
  assert.equal(mail.messages.length, 0);
});

test("repeat senders wait, and missing settings are reported", async (t) => {
  await mailServer(t);
  t.mock.method(console, "error", () => {});
  const email = "repeat@example.com";
  for (let k = 0; k < 4; k++) assert.equal((await send(card({ email }))).status, 200);
  const blocked = await send(card({ email }));
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("retry-after")) > 0);
  delete process.env.RESEND_API_KEY;
  assert.equal((await send(card())).status, 503);
});
