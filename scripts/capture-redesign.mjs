import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const base = process.env.QA_URL || 'http://127.0.0.1:3011';
const dir = 'scrollcraft/builds/interiors/qa/redesign/visual';
await fs.mkdir(dir, { recursive: true });
const read = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const original = await read('content/editorial-fixtures.json');
const projects = [...original.projects, ...await read('content/phase5-projects.json')];
const editorial = await read('content/editorial-pages.json');
const flatServices = { 'logo-design': '/logo-design/', illustration: '/illustration-design/', 'web-interface': '/website-design/' };
const services = [...original.services, ...await read('content/phase5-services.json')];
const allRoutes = ['/portfolio/', '/services/', '/industries/', '/insights/', '/capabilities/', '/start-a-project/', ...projects.map(p => `/portfolio/${p.slug}/`), ...services.map(s => flatServices[s.slug] || `/services/${s.slug}/`), ...editorial.map(d => d.type === 'industry' ? `/industries/${d.slug}/` : d.type === 'article' ? `/insights/${d.slug}/` : `/${d.slug}/`), '/redesign-misprint/'];
const routes = process.env.QA_ROUTES ? allRoutes.filter(route => process.env.QA_ROUTES.split(',').includes(route)) : allRoutes;
const widths = process.env.QA_WIDTHS ? process.env.QA_WIDTHS.split(',').map(Number) : [1440, 1024, 768, 390, 320];
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ reducedMotion: 'reduce' });
const results = (process.env.QA_ROUTES || process.env.QA_WIDTHS) ? (await read(`${dir}/report.json`)).filter(entry => !(routes.includes(entry.route) && widths.includes(entry.width))) : [];
const errors = [];
page.on('pageerror', error => errors.push(error.message));
try {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const slug = route.split('/').filter(Boolean).join('-');
      const response = await page.goto(base + route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const mainHeight = await page.locator('main').evaluate(node => node.getBoundingClientRect().height);
      const entry = { route, width, status: response.status(), views: [] };
      for (const [label, top] of [['opening', 0], ['middle', Math.max(0, (mainHeight - 900) / 2)], ['ending', Math.max(0, mainHeight - 650)]]) {
        await page.evaluate(top => scrollTo(0, top), top);
        await page.locator('main img').evaluateAll(images => Promise.all(images.filter(img => { const r = img.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).map(img => img.decode().catch(() => null))));
        const file = `${width}-${slug}-${label}.jpg`;
        await page.screenshot({ path: `${dir}/${file}`, type: 'jpeg', quality: 75 });
        entry.views.push({ label, file, ...await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          broken: Array.from(document.querySelectorAll('main img')).filter(img => img.complete && !img.naturalWidth).map(img => img.currentSrc),
          titleOverflow: Array.from(document.querySelectorAll('main h1, main h1 .wi-line')).some(node => node.scrollWidth > node.clientWidth + 2),
        })) });
      }
      entry.errors = errors.splice(0);
      results.push(entry);
    }
    console.log(`Captured ${width}px: ${routes.length} routes, opening/middle/ending.`);
    await fs.writeFile(`${dir}/report.json`, JSON.stringify(results, null, 2));
  }
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + '/portfolio/');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.screenshot({ path: `${dir}/menu-${width}.png` });
    await page.keyboard.press('Escape');
  }
  const failures = results.filter(r => r.status !== (r.route === '/redesign-misprint/' ? 404 : 200) || r.errors.length || r.views.some(v => v.overflow || v.titleOverflow || v.broken.length));
  console.log(JSON.stringify({ routes: routes.length, widths: 5, captures: results.length * 3, failures }, null, 2));
  await fs.writeFile(`${dir}/failures.json`, JSON.stringify(failures, null, 2));
} finally { await browser.close(); }
