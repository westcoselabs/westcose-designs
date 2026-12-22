// Run in a dedicated process with node --import tsx --test scripts/test-contact.mjs.
// The real route and SDK run here. The network boundary is always mocked.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { POST } from "../app/api/contact/route.ts";

const url = "https://westcosedesigns.com/api/contact/";
const data = {
  name: "Review <Client>",
  projectType: "Logo Design",
  email: "requester@example.com",
  submissionId: randomUUID(),
  projectSummary: "Packaging and signage for a new bakery <test>.",
};
const submit = (body, origin = new URL(url).origin) =>
  POST(
    new Request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", origin },
      body: JSON.stringify(body),
    }),
  );

test("brief delivery, reply routing, safe retries and failure handling", async (t) => {
  const calls = [];
  let status = 200;
  t.mock.method(globalThis, "fetch", async (endpoint, options) => {
    calls.push({
      endpoint,
      headers: new Headers(options.headers),
      batch: JSON.parse(options.body),
    });
    return status === 200
      ? Response.json({ data: [{ id: "notification" }, { id: "receipt" }] })
      : Response.json(
          { message: "Synthetic failure", name: "validation_error" },
          { status },
        );
  });
  delete process.env.RESEND_API_KEY;
  process.env.CONTACT_FROM_EMAIL =
    "WestCose Designs <hello@briefs.westcosedesigns.com>";
  process.env.CONTACT_TO_EMAIL = "westcose.co@gmail.com";
  assert.equal((await submit(data)).status, 503);
  process.env.RESEND_API_KEY = "mock_test_only";
  assert.equal((await submit(data, "https://example.com")).status, 403);
  assert.equal((await submit({ ...data, email: "invalid" })).status, 422);
  assert.equal((await submit({ ...data, website: "fake" })).status, 200);
  assert.equal(calls.length, 0);

  const response = await submit(data);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    submissionId: data.submissionId,
  });
  assert.equal(calls.length, 1);
  const { endpoint, headers, batch } = calls[0];
  assert.equal(endpoint, "https://api.resend.com/emails/batch");
  assert.equal(headers.get("x-batch-validation"), "strict");
  assert.equal(
    headers.get("idempotency-key"),
    "project-inquiry-" + data.submissionId,
  );
  assert.equal(batch.length, 2);
  const [notice, confirmation] = batch;
  for (const email of batch) {
    assert.equal(email.from, process.env.CONTACT_FROM_EMAIL);
    assert.ok(email.text.includes(data.submissionId));
    assert.doesNotMatch(email.html, /<Client>|<test>/);
  }
  assert.equal(notice.to, process.env.CONTACT_TO_EMAIL);
  assert.equal(notice.reply_to, data.email);
  assert.ok(notice.text.includes(data.projectSummary));
  assert.equal(confirmation.to, data.email);
  assert.equal(confirmation.reply_to, process.env.CONTACT_TO_EMAIL);
  assert.ok(!confirmation.text.includes(data.projectSummary));

  status = 422;
  t.mock.method(console, "error", () => {});
  const failure = await submit(data);
  assert.equal(failure.status, 502);
  assert.equal((await failure.json()).ok, false);
  assert.equal(
    calls[1].headers.get("idempotency-key"),
    headers.get("idempotency-key"),
  );
});
