// Run from the repo root.
//   node design/page-concepts/assets/web/glass/bake-glass.mjs packs    the same pictures as text, for opening the page straight from the folder
//   node design/page-concepts/assets/web/glass/bake-glass.mjs stills   what shows while the glass loads, and for anyone who has asked for less motion
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { chromium } from "playwright"; import sharp from "sharp";
const root = process.cwd(), web = "design/page-concepts/assets/web/", out = web + "glass/", job = process.argv[2];
if (job !== "stills") {
  const pack = (name, files) => { const text = "window.GLASS_PACK=Object.assign(window.GLASS_PACK||{}," + JSON.stringify(Object.fromEntries(files.map(f => [f, "data:image/webp;base64," + fs.readFileSync(web + f).toString("base64")]))) + ");\n"; fs.writeFileSync(`${out}pack-${name}.js`, text); console.log(`pack-${name}.js`, files.length, "pictures", (text.length / 1024).toFixed(0) + " KB"); };
  const sites = ["riley", "estate", "trends", "barber", "strands"];
  pack("core", [...sites.flatMap(s => [`top-${s}.webp`, `top-${s}-phone.webp`]), ...fs.readdirSync(web + "drive").filter(f => /^tile-.*\.webp$/.test(f)).map(f => "drive/" + f)]);
  for (const s of sites) pack(s, fs.readdirSync(out + "w").filter(f => f.startsWith(s + "-")).map(f => "glass/w/" + f));
}
if (job !== "packs") {
  const types = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", webp: "image/webp", woff2: "font/woff2" };
  const server = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split("?")[0])), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": types[q.url.split("?")[0].split(".").pop()] || "application/octet-stream" }); r.end(d); })).listen(0);
  await new Promise(ok => server.once("listening", ok));
  const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  for (const [name, options] of [["wide", { viewport: { width: 1600, height: 900 } }], ["tall", { viewport: { width: 412, height: 760 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true }]]) {
    const page = await (await browser.newContext(options)).newPage(); await page.goto(`http://localhost:${server.address().port}/design/page-concepts/web-design-e.html`);
    await page.waitForFunction(() => document.documentElement.dataset.glass === "loaded", null, { timeout: 60000 });
    await page.addStyleTag({ content: ".bar, .versions, .opening, .finale, .shade, .side { visibility: hidden !important; } .show .pin::after { display: none !important; }" });
    for (const [shot, at] of [["start", 0], ["wall", 1]]) {
      await page.evaluate(at => { const g = window.__glass; g.go(at ? g.LAST + g.LABS : 0); g.hero.a = 0; g.hero.t = 0; g.hero.next = 1e9; }, at); await page.waitForTimeout(1800);
      const file = `${out}${shot}-${name}.webp`; await sharp(await page.screenshot({ timeout: 60000 })).webp({ quality: 82 }).toFile(file); console.log(shot, name, (fs.statSync(file).size / 1024).toFixed(0) + " KB");
    }
  }
  await browser.close(); server.close();
}
