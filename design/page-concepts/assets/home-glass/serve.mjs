// Optional loopback server for reviewing these three file://-compatible pages.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const allowed = new Set([
  ...["a","b","c"].map(x => `design/page-concepts/home-${x}.html`),
  ...["sources.js","home.css","home.js","optics.js"].map(x => `design/page-concepts/assets/home-glass/${x}`),
  ...["oswald","manrope","jetbrains-mono"].map(x => `app/fonts/${x}-latin.woff2`),
  ...[1,2,3,4].map(x => `public/experience/illustrations/illustration-0${x}.webp`),
  "styles/tokens.css","styles/liquid-navigation.css","public/optics/menu-glass.js",
  "public/brand/westcose-monogram-reversed.svg",
  "public/experience/hero/coastal-hero-desktop.png","public/experience/hero/coastal-hero-mobile.webp"
]);
const types = {
  ".css":"text/css", ".js":"text/javascript", ".woff2":"font/woff2", ".html":"text/html; charset=utf-8",
  ".svg":"image/svg+xml", ".png":"image/png", ".webp":"image/webp"
};
const port = Number(process.argv[2] || 4317);
createServer(async (req,res) => {
  const file = req.url.split("?")[0].slice(1);
  if (!file) return res.writeHead(302,{Location:"/design/page-concepts/home-a.html"}).end();
  if (!allowed.has(file)) return res.writeHead(404).end();
  try {
    const data = await readFile(new URL("../../../../" + file, import.meta.url));
    res.writeHead(200,{"Content-Type":types[extname(file)],"Cache-Control":"no-store"});
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port,"127.0.0.1", () => console.log(`WestCose hero studies at http://127.0.0.1:${port}/`));
