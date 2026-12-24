/* Gathers the mockup into one self-contained folder, for a private link to try on a real phone.
 * Run from the repo root:  node design/page-concepts/assets/menu/share.mjs <output folder>
 *   index.html  the phone itself on a phone, or the framed phone with the notes on a wider screen
 *   phone.html  the phone inside that frame */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const out = path.resolve(process.argv[2]), from = "design/page-concepts/assets/menu/";
const read = (f) => fs.readFileSync(f, "utf8"), write = (f, s) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), s); };
const swap = (s, pairs) => pairs.reduce((s, [a, b]) => { if (!s.includes(a)) throw Error("Not found: " + a); return s.replaceAll(a, b); }, s);
const font = (f) => "data:font/woff2;base64," + fs.readFileSync("app/fonts/" + f).toString("base64");

const html = swap(read("design/page-concepts/mobile-menu-a.html"), [
  [", viewport-fit=cover", ""], ["../../public/brand/", "brand/"], ["../../styles/", "css/"], ["assets/menu/menu.css", "css/menu.css"],
  ["assets/menu/pages/", "pages/"], ["assets/home-glass/", "js/"], ["assets/menu/", "js/"],
  ["</title>", `</title>\n  <meta name="claude:search" content="An interactive mockup of a phone menu for WestCose Designs, called The Pour. Open the menu and liquid glass runs down the screen and splits into Portfolio, Services and Contact. Tap or slide to choose. On a computer it shows the menu inside a phone frame, with visitor questions to try. Dark, with chrome, blue and orange glass. Also: mobile navigation prototype, liquid glass menu.">`],
]);
write("index.html", html);
write("phone.html", html.replace(/document\.documentElement\.dataset\.view = .*;/, 'document.documentElement.dataset.view = "phone";'));
write("css/menu.css", swap(read(from + "menu.css"), [["../../../../app/fonts/oswald-latin.woff2", font("oswald-latin.woff2")], ["../../../../app/fonts/manrope-latin.woff2", font("manrope-latin.woff2")]]));
write("js/menu.js", swap(read(from + "menu.js"), [["../../public/optics/", "js/"], ["assets/menu/pages/", "pages/"], ['location.pathname.split("/").pop() + "?frame"', '"phone.html"']]));
// only the one shader the bar's glass is made from
const box = { window: {} }; vm.runInNewContext(read("design/page-concepts/assets/home-glass/sources.js"), box);
write("js/sources.js", "window.wcGlassSources = " + JSON.stringify({ shaders: { "liquid-glass-2": box.window.wcGlassSources.shaders["liquid-glass-2"] } }, null, 1) + ";\n");
for (const f of ["engine.js", "pack.js", "metal.js"]) write("js/" + f, read(from + f));
write("js/menu-glass.js", read("public/optics/menu-glass.js"));
for (const f of ["tokens.css", "liquid-navigation.css"]) write("css/" + f, read("styles/" + f));
for (const f of ["westcose-monogram.svg", "westcose-monogram-reversed.svg"]) write("brand/" + f, read("public/brand/" + f));
for (const f of fs.readdirSync(from + "pages")) write("pages/" + f, fs.readFileSync(from + "pages/" + f));
const all = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name));
console.log(all.length, "files,", (all.reduce((n, f) => n + fs.statSync(f).size, 0) / 1048576).toFixed(1), "MB in", out);
