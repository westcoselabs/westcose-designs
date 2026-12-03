import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const phase = process.argv[2] || 'after';
const base = process.env.QA_URL || 'http://127.0.0.1:3011';
const dir = `scrollcraft/builds/interiors/qa/redesign/${phase}`;
await fs.mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
await page.addInitScript(() => {
  window.__lcp = 0;
  new PerformanceObserver(list => { window.__lcp = list.getEntries().at(-1)?.startTime || 0; }).observe({ type: 'largest-contentful-paint', buffered: true });
});
const results = [];
for (const route of ['/portfolio/', '/services/', '/portfolio/greenfield/']) {
  // Warm the development compiler before comparable measurements.
  const response = await page.goto(base + route);
  if (response.status() !== 200) throw Error(`${route}: expected 200, got ${response.status()}`);
  await page.reload({ waitUntil: 'networkidle' });
  await page.screenshot({ path: `${dir}/${route.split('/').filter(Boolean).join('-')}.png` });
  results.push({ route, ...await page.evaluate(() => ({
    lcp: window.__lcp,
    resources: performance.getEntriesByType('resource').length,
    transferred: performance.getEntriesByType('resource').reduce((sum, entry) => sum + entry.transferSize, 0),
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
  })) });
}
await fs.writeFile(`${dir}/metrics.json`, JSON.stringify({ base, phase, results }, null, 2));
await browser.close();
console.log(JSON.stringify(results));
