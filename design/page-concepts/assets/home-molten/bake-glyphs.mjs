// Step 1 of 2. Rasterises the icon silhouettes and the patch logo.
// From the repository root: node design/page-concepts/assets/home-molten/bake-glyphs.mjs [patch-logo.svg]
// Then: python design/page-concepts/assets/home-molten/bake.py
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const out = new URL("./art/glyphs/", import.meta.url);
await mkdir(out, { recursive: true });
const file = (name) => fileURLToPath(new URL(name, out));
const save = (name, svg) => sharp(Buffer.from(svg), { density: 288 }).resize(1024, 1024, { fit: "contain", background: "#0000" }).png().toFile(file(name + ".png"));

const wrap = (body, box = "0 0 256 256") => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="${box}">${body}</svg>`;

// Drawn for this page: fuller shapes hold a better reflection than icon outlines.
const r = (x, y, w, h, q) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}"/>`;
await save("browser", wrap(`<path fill-rule="evenodd" d="M44 46h168a22 22 0 0 1 22 22v120a22 22 0 0 1-22 22H44a22 22 0 0 1-22-22V68a22 22 0 0 1 22-22Z
  M46 92h164a6 6 0 0 1 6 6v86a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V98a6 6 0 0 1 6-6Z"/>${r(54, 106, 76, 72, 10)}${r(142, 106, 60, 30, 10)}${r(142, 148, 60, 30, 10)}`));
await save("phone", wrap(`<path fill-rule="evenodd" d="M92 18h72a26 26 0 0 1 26 26v168a26 26 0 0 1-26 26H92a26 26 0 0 1-26-26V44a26 26 0 0 1 26-26Z
  M96 46h64a8 8 0 0 1 8 8v148a8 8 0 0 1-8 8H96a8 8 0 0 1-8-8V54a8 8 0 0 1 8-8Z"/>${r(99, 58, 58, 62, 10)}${r(99, 132, 58, 26, 10)}${r(99, 170, 58, 26, 10)}`));
await save("tee", wrap(`<path d="M92 30C100 50 112 58 128 58s28-8 36-28c16 4 32 12 44 22 14 12 26 36 36 60 2 6 0 10-5 13l-30 16c-5 2-9 0-11-4l-6-12v66c0 8-5 12-12 12H76c-7 0-12-4-12-12v-66l-6 12c-2 4-6 6-11 4l-30-16c-5-3-7-7-5-13 10-24 22-48 36-60 12-10 28-18 44-22Z"/>`));
await save("hanger", wrap(`<path fill="none" stroke="#000" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" d="M100 54a27 27 0 1 1 41 24c-9 5-13 11-13 19v9M128 106 30 166c-17 11-10 32 9 32h178c19 0 26-21 9-32L128 106"/>`));
await save("skull", wrap(`<path fill-rule="evenodd" d="M128 14c62 0 104 42 104 98 0 30-12 50-30 64-5 4-7 8-7 14v10c0 9-5 14-13 15l-6 1v14c0 8-4 12-11 12s-11-4-11-12v-12h-10v14c0 8-5 12-12 12h-8c-7 0-12-4-12-12v-14h-10v12c0 8-4 12-11 12s-11-4-11-12v-14l-6-1c-8-1-13-6-13-15v-10c0-6-2-10-7-14-18-14-30-34-30-64C24 56 66 14 128 14Z
  M58 124c0-18 14-27 31-24 15 3 24 13 22 29-2 17-15 28-31 26-14-2-22-13-22-31Z M198 124c0-18-14-27-31-24-15 3-24 13-22 29 2 17 15 28 31 26 14-2 22-13 22-31Z
  M128 148c6 0 14 17 15 25 1 7-4 10-8 7l-7-5-7 5c-4 3-9 0-8-7 1-8 9-25 15-25Z"/>`));
await save("nib", wrap(`<g transform="rotate(45 128 128)"><path fill-rule="evenodd" d="M128 248c-5 0-8-5-10-12-10-34-26-58-44-84-5-8-6-16-3-25l19-57h76l19 57c3 9 2 17-3 25-18 26-34 50-44 84-2 7-5 12-10 12Z
  M124 206v-62a17 17 0 1 1 8 0v62a4 4 0 0 1-8 0Z"/>${r(86, 12, 84, 44, 14)}</g>`));
// The eight-point star off the motel sign.
const star = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8, q = i % 2 ? 37 : i % 4 ? 76 : 118;
  return `${(128 + Math.sin(a) * q).toFixed(1)},${(128 - Math.cos(a) * q).toFixed(1)}`;
}).join(" ");
await save("star", wrap(`<polygon points="${star}" stroke="#000" stroke-width="13" stroke-linejoin="round"/>`));

const mono = await readFile(new URL("../../../../public/brand/westcose-monogram.svg", import.meta.url), "utf8");
await save("monogram", wrap(`<g transform="translate(41 38) scale(.36)">${mono.slice(mono.indexOf("<path"), mono.lastIndexOf("</svg>"))}</g>`));
if (process.argv[2]) await sharp(process.argv[2], { density: 300 }).resize(720, 720, { fit: "contain", background: "#0000" }).png().toFile(file("../emblem.png"));
