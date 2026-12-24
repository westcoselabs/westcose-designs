/* Version E on the live site: writes the menu's artwork from version D's pack into public/experience/menu/,
 * and where the lenses sit in the portrait into components/navigation/phone-menu/art.json.
 * Run from the repo root, after d/bake.mjs:  node design/page-concepts/assets/menu/e/live-art.mjs */
import fs from "node:fs";
import vm from "node:vm";
import sharp from "sharp";

const box = { window: {} };
vm.runInNewContext(fs.readFileSync("design/page-concepts/assets/menu/d/pack.js", "utf8"), box);
const { art, names, tiles, size, face, map, me } = box.window.MENU_PACK, out = "public/experience/menu/";
const bytes = (uri) => Buffer.from(uri.slice(uri.indexOf(",") + 1), "base64");
fs.mkdirSync(out, { recursive: true });

// Phones never show the portrait wider than about 1,200 real pixels, and tablets are fine with 1,800 of the pack's 2,600.
for (const [file, width] of [["face-phone.webp", 1200], ["face.webp", 1800]])
  await sharp(bytes(face)).resize(width).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(out + file);
fs.writeFileSync(out + "map.png", bytes(map));
fs.writeFileSync(out + "brandon.webp", bytes(me));
names.forEach((name, i) => fs.writeFileSync(`${out}lens-${name}.webp`, bytes(tiles[i])));
// The three prints on the Portfolio button are at most 48 px wide.
for (const name of ["bigwave", "golf", "lowriders"])
  await sharp(bytes(tiles[names.indexOf(name)])).resize(150, 150, { fit: "cover" }).webp({ quality: 82 }).toFile(`${out}print-${name}.webp`);

fs.writeFileSync("components/navigation/phone-menu/art.json", JSON.stringify({ size: art.size, span: art.span, lenses: art.lenses, tile: size, names }, null, 2) + "\n");
const files = fs.readdirSync(out), kb = (f) => fs.statSync(out + f).size / 1024;
console.log(files.length, "files,", Math.round(files.reduce((n, f) => n + kb(f), 0)), "KB; portrait", Math.round(kb("face-phone.webp")), "and", Math.round(kb("face.webp")), "KB");
