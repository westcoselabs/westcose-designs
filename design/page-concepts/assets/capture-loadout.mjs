// Captures the in-game Loadout flow from a local westcose-world dev build (npx next dev --port 3333 in ../westcose-world).
// Run from the repo root: node design/page-concepts/assets/capture-loadout.mjs <outDir>, then export-game.mjs <outDir>.
// Chrome needs --use-angle=d3d11 on Windows or the WebGL skater never draws in headless screenshots.
import { chromium } from "playwright";
const OUT = process.argv[2], URL = "http://127.0.0.1:3333/world/shop-concepts";
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
async function run(name, viewport, steps) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  page.on("console", m => m.type() === "error" && console.log("console:", m.text().slice(0, 160)));
  await page.goto(URL, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector(".avatar-loading", { state: "detached", timeout: 90000 }).catch(() => console.log("avatar still loading"));
  await page.waitForTimeout(2500);
  for (const [label, fn] of steps) { if (fn) await fn(page); await page.waitForTimeout(1600); await page.screenshot({ path: `${OUT}/${name}-${label}.png`, timeout: 60000 }); console.log("shot", name, label); }
  await page.close();
}
const dept = n => p => p.locator(".concept-departments button").nth(n).click();
const pick = name => p => p.getByRole("radio", { name }).check({ force: true });
await run("desk", { width: 1440, height: 900 }, [
  ["1-open", null],
  ["2-boards", dept(1)],
  ["3-board-picked", pick("MASCOT CLASSIC")],
  ["4-apparel", dept(0)],
  ["5-shirt-picked", pick("Gullty as Charged")],
  ["6-front", p => p.getByRole("button", { name: "Front", exact: true }).click()],
  ["7-back", p => p.getByRole("button", { name: "Back", exact: true }).click()],
  ["8-equipped", p => p.getByRole("button", { name: "Equip setup" }).click()],
]);
await run("mob", { width: 390, height: 844 }, [["1-open", null]]);
await browser.close();
