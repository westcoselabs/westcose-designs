/* First screens of the five sites at every width between phone and desktop, for the glass window in web-design-e.html.
   Run from the repo root: node design/page-concepts/assets/web/glass/capture-widths.mjs [riley estate trends barber strands] */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
const OUT = "design/page-concepts/assets/web/glass/w/";
const FINE = [1410, 1380, 1350, 1320, 1290, 1260, 1230, 1200, 1170, 1140, 1110, 1080, 1050, 1023, 995, 965, 935, 905, 875, 845, 815, 785, 767, 740, 712, 685, 658, 630, 602, 575, 548, 520, 494, 468, 442, 416];
const COARSE = [1380, 1320, 1260, 1200, 1140, 1080, 1030, 980, 930, 880, 830, 790, 750, 700, 650, 600, 550, 500, 460, 425];
const SITES = { riley: "https://simply-decorated.vercel.app/", estate: "https://estatesalesbakersfield.com/", trends: "https://trendsautocollision.com/", barber: "https://barberrefinery.com/", strands: "https://strandscompany.com/" };
const only = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const [name, url] of Object.entries(SITES)) {
  if (only.length && !only.includes(name)) continue;
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); await page.goto(url, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(5000);
  const no = page.getByRole("button", { name: /^(decline all cookies|decline|reject all)$/i }).first(); if (await no.isVisible().catch(() => false)) { await no.click(); await page.waitForTimeout(600); }
  await page.addStyleTag({ content: "iframe[title='SQUIRE Booking Widget']{display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}" });
  let total = 0;
  for (const w of name === "riley" ? FINE : COARSE) {
    await page.setViewportSize({ width: w, height: 900 }); await page.waitForTimeout(name === "barber" ? 2200 : 900);
    const shot = await sharp(await page.screenshot()).webp({ quality: 74, effort: 5 }).toBuffer(); total += shot.length; writeFileSync(`${OUT}${name}-${w}.webp`, shot);
  }
  console.log(name, Math.round(total / 1024) + " KB"); await page.context().close();
}
await browser.close();
