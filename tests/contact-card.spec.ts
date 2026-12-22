import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const phone = { width: 390, height: 664 };
async function openCard(page: Page) {
  await page.goto("/contact-us/");
  await page.waitForSelector(".wc-contact[data-side]");
  await page.getByRole("button", { name: "Write your card" }).click();
  await page.waitForSelector(".wc-contact[data-landed]");
}
async function fill(page: Page) {
  await page.getByLabel("Your note").fill("Three hot sauce labels. We have the bottle template.");
  await page.getByLabel("Your name").fill("Riley O’Neil");
  await page.getByRole("textbox", { name: "Email" }).fill("riley@example.com");
}

for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["phone", phone]] as const) {
  test(`a card can be written, corrected and mailed on ${name}`, async ({ page }) => {
    const sent: Record<string, string>[] = [];
    await page.route("**/api/note/", async (route) => {
      sent.push(route.request().postDataJSON());
      await route.fulfill({ json: { ok: true, reference: "7C90A11F", confirmed: true } });
    });
    await page.setViewportSize(viewport);
    await openCard(page);
    const send = page.getByRole("button", { name: "Mail it" });
    await send.click();
    await expect(page.getByLabel("Your note")).toBeFocused();
    await expect(page.getByText("Write a few words first.")).toBeVisible();

    await page.getByRole("radio", { name: "Packaging" }).check();
    await fill(page);
    await page.getByRole("radio", { name: "Text" }).check();
    await send.click();
    await expect(page.getByText("Add a number to text.")).toBeVisible();
    expect(sent).toHaveLength(0);

    await page.getByLabel("Phone").fill("(661) 555-0142");
    await send.click();
    await expect(page.getByRole("heading", { name: "It’s in the mail." })).toBeFocused();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ topic: "packaging", name: "Riley O’Neil", email: "riley@example.com", phone: "(661) 555-0142", reply: "text", website: "" });
    await expect(page.locator(".receipt")).toContainText("7C90A11F");
    await expect(page.locator(".receipt")).toContainText("I’ll text (661) 555-0142");
    expect(page.url()).not.toContain("riley");

    await page.getByRole("button", { name: "Write another" }).click();
    await page.waitForSelector(".wc-contact[data-landed]");
    await expect(page.getByLabel("Your note")).toHaveValue("");
    await expect(page.getByLabel("Your name")).toHaveValue("Riley O’Neil");
  });
}

test("a returned card keeps its words, and retries as the same card", async ({ page }) => {
  const ids: string[] = [];
  await page.route("**/api/note/", async (route) => {
    ids.push(route.request().postDataJSON().submissionId);
    await route.fulfill({ status: 502, json: { ok: false, message: "That didn’t go through." } });
  });
  await page.setViewportSize(phone);
  await openCard(page);
  await fill(page);
  await page.getByRole("button", { name: "Mail it" }).click();
  await expect(page.locator(".returned")).toContainText("That didn’t go through.");
  await expect(page.getByRole("button", { name: "open it as an email" })).toBeVisible();
  // the card grew to fit the message instead of squeezing the form
  const [card, message, send] = await Promise.all([".card", ".returned", ".send"].map((part) => page.locator(part).boundingBox()));
  expect(message!.y + message!.height).toBeLessThanOrEqual(card!.y + card!.height);
  expect(message!.y).toBeGreaterThanOrEqual(send!.y + send!.height);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect.poll(() => ids.length).toBe(2);
  expect(ids[1]).toBe(ids[0]);
  await expect(page.locator(".returned")).toBeVisible();
  await page.getByLabel("Your note").fill("Four hot sauce labels now. We have the bottle template.");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect.poll(() => ids.length).toBe(3);
  expect(ids[2]).not.toBe(ids[0]);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`nothing on the card is clipped at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 700 ? 640 : 760 });
    await openCard(page);
    const card = (await page.locator(".card").boundingBox())!;
    for (const part of [".back textarea", ".who", ".reply", ".send", ".corner"]) {
      const box = (await page.locator(part).boundingBox())!;
      expect(box.x, part).toBeGreaterThanOrEqual(card.x);
      expect(box.x + box.width, part).toBeLessThanOrEqual(card.x + card.width);
      expect(box.y + box.height, part).toBeLessThanOrEqual(card.y + card.height);
    }
    const rows = await page.locator(".reply label").evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(new Set(rows).size, "reply choices share one row").toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("reduced motion shows both sides, mails without animation and passes axe", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.route("**/api/note/", (route) => route.fulfill({ json: { ok: true, reference: "7C90A11F", confirmed: false } }));
  await page.goto("/contact-us/");
  await page.waitForSelector(".wc-contact[data-side]");
  await expect(page.locator(".front canvas")).toBeVisible();
  const scan = () => new AxeBuilder({ page }).include(".wc-contact").analyze();
  expect((await scan()).violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  await fill(page);
  await page.getByRole("button", { name: "Mail it" }).click();
  await expect(page.getByRole("heading", { name: "It’s in the mail." })).toBeVisible();
  await expect(page.getByText("the confirmation email didn’t send")).toBeVisible();
  expect((await scan()).violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
});
