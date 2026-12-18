/* Labs project tiles and the double-click packs for web-design-d.html. Run from the repo root:
     node design/page-concepts/assets/web/drive/bake-tiles.mjs
   Tiles come from the neighbouring westcose-labs checkout. The packs hold the same images as data URIs,
   because a page opened straight from disk may not hand image files to WebGL. */
import { readFileSync, writeFileSync, statSync } from "node:fs";
import sharp from "sharp";
const D = "design/page-concepts/assets/web/", O = D + "drive/", L = "../westcose-labs/public/", P = L + "images/projects/";
const tiles = { barber: D + "top-barber.webp", fma: P + "first-medical-associates-desktop.webp", riley: D + "top-riley.webp", trends: D + "top-trends.webp", estate: D + "top-estate.webp", strands: D + "top-strands.webp", doopify: P + "doopify.webp", forms: P + "gitpress-forms.webp", os: P + "westcose-labs-os-cover.webp", world: P + "westcose-world/coast-key-art-v3.webp", fight: P + "citryn-fight-club.webp", shitbird: L + "games/shitbird/cover.webp", loot: L + "games/low-tide-loot/cover.webp" };
for (const [n, f] of Object.entries(tiles)) await sharp(f).resize(640, 400, { fit: "cover", position: ["fight", "world", "os", "doopify"].includes(n) ? "centre" : "top" }).webp({ quality: 78 }).toFile(`${O}tile-${n}.webp`);
await sharp("portfolio/background.png").extract({ left: 0, top: 380, width: 941, height: 712 }).resize(1600).webp({ quality: 80 }).toFile(O + "wave.webp");
const uri = f => `data:image/webp;base64,${readFileSync(f).toString("base64")}`;
const pack = (file, names) => { writeFileSync(O + file, `window.DRIVE_PACK=Object.assign(window.DRIVE_PACK||{},${JSON.stringify(Object.fromEntries(names.map(n => [n, uri(D + n)])))});`); console.log(file, Math.round(statSync(O + file).size / 1024) + " KB"); };
const S = ["riley", "estate", "trends", "barber", "strands"];
pack("pack-art.js", [...["palm-a", "palm-b", "palm-c", "sunset", "wagon", "shield", "gull-0", "gull-1", "gull-2", "bush-a", "bush-b", "exit"].map(n => `drive/${n}.webp`), ...S.map(s => `top-${s}.webp`), ...S.map(s => `top-${s}-phone.webp`)]);
pack("pack-desktop.js", S.map(s => `full-${s}-1440.webp`));
pack("pack-phone.js", S.map(s => `full-${s}-390.webp`));
const glb = "public/experience/orbit/models/wc_building_westcose_labs_01_server_satellite_refined.web-compact.glb";
writeFileSync(O + "pack-labs.js", `window.DRIVE_LABS="${readFileSync(glb).toString("base64")}";`);
