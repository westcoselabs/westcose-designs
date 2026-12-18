/* Recaptures the client sites for web-design-c.html. Run from the repo root:
     node design/page-concepts/assets/web/capture.mjs [riley estate trends barber strands labs]
   full-*   the whole homepage at desktop and phone width
   w/<site>-<width>   the first screen at every width in between, for the resizable window */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
const OUT = "design/page-concepts/assets/web/", WIDTHS = [1380, 1320, 1260, 1200, 1140, 1080, 1030, 980, 930, 880, 830, 790, 750, 700, 650, 600, 550, 500, 460, 425];
const SITES = { riley: "https://simply-decorated.vercel.app/", estate: "https://estatesalesbakersfield.com/", trends: "https://trendsautocollision.com/", barber: "https://barberrefinery.com/", strands: "https://strandscompany.com/" };
/* two favicons that don't read at 16px, so use the brand file */
const file = f => "data:image/svg+xml;base64," + readFileSync(f).toString("base64"), ICONS = existsSync("../trends-frontend/public/brand/trends-logo.svg") ? { trends: file("../trends-frontend/public/brand/trends-logo.svg") } : {};
const only = process.argv.slice(2), want = n => !only.length || only.includes(n); mkdirSync(OUT + "w", { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const open = async (url, w, h, scale = 1) => { const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: w < 600, hasTouch: w < 600 }), p = await c.newPage(); await p.goto(url, { waitUntil: "load", timeout: 60000 }); await p.waitForTimeout(5000); const x = p.getByRole("button", { name: /^(decline all cookies|decline|reject all)$/i }).first(); if (await x.isVisible().catch(() => false)) { await x.click(); await p.waitForTimeout(600); } await p.addStyleTag({ content: "iframe[title='SQUIRE Booking Widget']{display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}" }); return p; };
const stroll = p => p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 260) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 260)); } scrollTo({ top: 0, behavior: "instant" }); await new Promise(r => setTimeout(r, 1800)); });
for (const [n, url] of Object.entries(SITES)) if (want(n)) {
  for (const [w, h, s] of [[1440, 900, 1], [390, 844, 2]]) { const p = await open(url, w, h, s); await stroll(p); const shot = await p.screenshot({ fullPage: true }), m = await sharp(shot).metadata(); await sharp(shot).extract({ left: 0, top: 0, width: m.width, height: Math.min(m.height, w > 600 ? 4600 : 8200) }).resize(w > 600 ? 1440 : 640).webp({ quality: 74, effort: 5 }).toFile(`${OUT}full-${n}-${w}.webp`); console.log(n, w, m.width, m.height); await p.context().close(); }
  await sharp(`${OUT}full-${n}-1440.webp`).extract({ left: 0, top: 0, width: 1440, height: 900 }).resize(1100).webp({ quality: 76 }).toFile(`${OUT}top-${n}.webp`);
  await sharp(`${OUT}full-${n}-390.webp`).extract({ left: 0, top: 0, width: 640, height: 1385 }).resize(440).webp({ quality: 76 }).toFile(`${OUT}top-${n}-phone.webp`);
  const p = await open(url, 1440, 900); const icon = await p.evaluate(() => { const l = [...document.querySelectorAll("link[rel~='icon'],link[rel='apple-touch-icon']")].map(x => x.href); return l.find(h => /svg/.test(h)) || l.at(-1) || "/favicon.ico"; });
  const q = await browser.newPage({ viewport: { width: 64, height: 64 } }); await q.setContent(`<style>body{margin:0}img{width:64px;height:64px;object-fit:contain}</style><img src="${ICONS[n] || new URL(icon, url).href}">`); await q.waitForTimeout(1500); await sharp(await q.screenshot({ omitBackground: true })).webp().toFile(`${OUT}icon-${n}.webp`); await q.close(); {} for (const w of WIDTHS) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(n === "barber" ? 2200 : 900); await sharp(await p.screenshot()).resize(Math.round(w * .72)).webp({ quality: 66, effort: 5 }).toFile(`${OUT}w/${n}-${w}.webp`); } await p.context().close();
}
if (want("labs")) for (const [w, h, s, f] of [[1600, 1000, 1, "labs"]]) { const p = await open("https://westcoselabs.com/", w, h, s); const x = p.getByRole("button", { name: /close/i }).first(); if (await x.isVisible().catch(() => false)) { await x.click(); await p.waitForTimeout(700); } await p.mouse.move(w - 5, h / 2); await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}${f}.webp`); await p.context().close(); console.log(f); }
await browser.close();
