/* Packs version D's artwork: the portrait (from bake-art.py) and one small picture per lens for every choice.
 * Run from the repo root:  node design/page-concepts/assets/menu/d/bake.mjs [--preview file.png] */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url)), root = process.cwd(), A = "design/page-concepts/assets/";
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(A + "drawer/projects.js", "utf8"), box);
const work = (id) => { const f = box.window.WORK.media[id]?.[0]; if (!f) throw Error("No piece called " + id); return "content/proof-media/" + f; };
const W = 400, H = 360, art = JSON.parse(fs.readFileSync(path.join(here, "art.json"), "utf8"));

/* at: [centre x, centre y, share of the picture's width] of a picture that fills the lens.
   cut: a piece with a clear background, set on engraved rays. */
const TILES = {
  // what is drawn in the sunglasses on the homepage
  seaside: { lens: 0 }, bones: { lens: 1 },
  kraken: { file: work("westcose-art-kraken"), at: [0.5, 0.49, 0.74] },
  motel: { file: A + "contact/stamp.webp", at: [0.57, 0.5, 1] },
  golf: { file: work("mnt-golf"), cut: 1.02, on: "#5b1f12" },
  crows: { file: work("westcose-art-crows"), at: [0.5, 0.56, 0.78] },
  vibes: { file: work("westcose-art-just-vibes"), at: [0.5, 0.45, 0.82] },
  wavey: { file: work("westcose-art-wavey"), at: [0.5, 0.49, 0.92] },
  chevy: { file: "portfolio/60s chevy.png", at: [0.5, 0.5, 1] },
  floatin: { file: work("westcose-art-floatin"), at: [0.5, 0.33, 0.9] },
  bigwave: { file: work("dead-coast-building-art-gallery-wall"), at: [0.42, 0.24, 0.35] },
  pizza: { file: work("westcose-death-by-pizza"), at: [0.5, 0.52, 0.78] },
  patch: { file: A + "home-molten/art/emblem.png", cut: 0.92, on: "#7a3210" },
  bee: { file: work("community"), cut: 0.94, on: "#0b2226" },
  lowriders: { file: work("burgersfield-lowrider-composition"), at: [0.5, 0.53, 0.98], under: "#2a1026" },
  secret: { file: work("conspiracy-cards-idea-07"), at: [0.5, 0.52, 0.94], under: "#0c1118" },
  praying: { file: work("gutter-raised-praying-skull"), cut: 1.3, on: "#5b1f12", y: 0.62 },
  walk: { file: work("westcose-summer-2026-low-tide-high-risk-motel"), at: [0.56, 0.38, 0.72] },
  sunshine: { file: work("westcose-summer-2025-sunshine-shadows-flat-lay"), at: [0.5, 0.68, 0.7] },
  carton: { file: "design/contact-card/carton.webp", cut: 1.16, on: "#0e3437", y: 0.54 },
  gull: { file: work("dead-coast-stickers-diving-gull"), cut: 0.98, on: "#7a3210" },
  waves: { file: work("dead-coast-company-posters-making-waves"), at: [0.5, 0.36, 0.96] },
  london: { file: work("westcose-stationery-london-photo-flyer"), at: [0.5, 0.36, 0.98] },
  barber: { file: A + "web/top-barber.webp", at: [0.29, 0.5, 0.56] },
  estate: { file: A + "web/top-estate.webp", at: [0.5, 0.52, 0.72] },
  island: { file: A + "studio/coast-key-art-v2.webp", at: [0.5, 0.47, 0.6] },
  diver: { file: work("dead-coast-perk-art-thick-skull"), cut: 1.02, on: "#0e3437" },
  brandon: { wall: [0.34, 0.5, 0.5], portrait: true }, tag: { wall: [0.72, 0.48, 0.58] },
  postcard: { file: A + "menu/pages/contact.webp", at: [0.49, 0.735, 0.92] },
  sign: { file: work("westcose-art-vintage-sign"), at: [0.5, 0.36, 0.74] },
  letters: { file: A + "contact/letters.webp", at: [0.5, 0.5, 0.92] },
  seven: { file: "public/experience/capabilities/all.webp", at: [0.5, 0.5, 0.9] },
  neon: { file: "public/experience/capabilities/2.webp", at: [0.27, 0.5, 0.5] },
  shop: { file: work("shop-front"), at: [0.5, 0.42, 0.7] },
  liquor: { file: work("westcose-summer-2026-westcose-or-nothing-storefront"), at: [0.52, 0.42, 0.86] },
  labs: { file: A + "web/labs.webp", at: [0.3, 0.42, 0.6] },
  world: { file: A + "web/world.webp", at: [0.5, 0.5, 0.62] },
};
const crop = (img, m, [cx, cy, share], w = W, h = H) => {
  const cw = Math.min(Math.round(m.width * share), m.width, Math.floor(m.height * w / h)), ch = Math.round(cw * h / w);
  return img.extract({ left: Math.max(0, Math.min(m.width - cw, Math.round(cx * m.width - cw / 2))), top: Math.max(0, Math.min(m.height - ch, Math.round(cy * m.height - ch / 2))), width: cw, height: ch }).resize(w, h);
};
const rays = (hue) => Buffer.from(`<svg width="${W}" height="${H}"><defs><radialGradient id="g" cy=".55" r=".75"><stop stop-color="${hue}"/><stop offset="1" stop-color="#0b0908"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><g fill="#ff9a4a" opacity=".13">${Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2, b = a + Math.PI / 32, p = (t) => `${W / 2 + Math.cos(t) * 420},${H * 0.55 + Math.sin(t) * 420}`; return `<path d="M${W / 2},${H * 0.55}L${p(a)}L${p(b)}Z"/>`; }).join("")}</g></svg>`);

async function tile(s) {
  if (s.lens !== undefined) {
    const f = path.join(here, "face.webp"), m = await sharp(f).metadata(), [a, b, c, d] = art.lenses[s.lens], w = (c - a) * m.width, h = (d - b) * m.height, cw = Math.max(w, h * W / H), ch = cw * H / W;
    return sharp(f).extract({ left: Math.round((a + c) / 2 * m.width - cw / 2), top: Math.round((b + d) / 2 * m.height - ch / 2), width: Math.round(cw), height: Math.round(ch) }).resize(W, H).flatten({ background: "#0b0908" }).png().toBuffer().then((pic) => {
      // only the glass: the frame around it stays out of the way when the picture slides past
      const loop = art.loops[s.lens].map(([x, y]) => `${((x * m.width - (a + c) / 2 * m.width) / cw + 0.5) * W},${((y * m.height - (b + d) / 2 * m.height) / ch + 0.5) * H}`).join(" ");
      return sharp({ create: { width: W, height: H, channels: 4, background: "#0b0908" } }).composite([{ input: pic }, { input: Buffer.from(`<svg width="${W}" height="${H}"><mask id="m"><rect width="100%" height="100%" fill="#fff"/><polygon points="${loop}" fill="#000" stroke="#000" stroke-width="3"/></mask><rect width="100%" height="100%" fill="#0b0908" mask="url(#m)"/></svg>`) }]);
    });
  }
  if (s.wall) {
    const brick = await crop(sharp(A + "studio/paint/wall.webp"), { width: 1024, height: 1024 }, [0.5, 0.5, 0.55]).modulate({ brightness: 0.8 }).toBuffer(), piece = await crop(sharp(A + "studio/paint/piece.webp"), { width: 1500, height: 844 }, s.wall).png().toBuffer(), layers = [{ input: piece }];
    if (s.portrait) {
      const p = await sharp(A + "studio/paint/portrait.webp").extract({ left: 210, top: 70, width: 520, height: 560 }).resize({ height: 372 }).png().toBuffer(), pm = await sharp(p).metadata();
      layers.push({ input: await outlined(p, 5), left: Math.round(W * 0.52 - pm.width / 2) - 12, top: 18 - 12 });
    }
    return sharp({ create: { width: W, height: H, channels: 4, background: "#0b0908" } }).composite([{ input: brick }, ...await Promise.all(layers.map(fitIn))]);
  }
  if (s.cut) {
    const piece = await sharp(await sharp(s.file).trim({ threshold: 6 }).toBuffer()).resize({ height: Math.round(H * s.cut * 0.9), width: Math.round(W * s.cut * 0.96), fit: "inside" }).png().toBuffer(), m = await sharp(piece).metadata();
    return sharp(rays(s.on)).composite([await fitIn({ input: piece, left: Math.round((W - m.width) / 2), top: Math.round(H * (s.y ?? 0.5) - m.height / 2) })]);
  }
  return crop(sharp(s.file), await sharp(s.file).metadata(), s.at).flatten({ background: s.under ?? "#0b0908" });
}
// sharp won't composite past an edge, so anything that overhangs is trimmed first
async function fitIn({ input, left = 0, top = 0 }) {
  const m = await sharp(input).metadata(), x = Math.max(0, -left), y = Math.max(0, -top);
  return { input: await sharp(input).extract({ left: x, top: y, width: Math.min(m.width - x, W - Math.max(0, left)), height: Math.min(m.height - y, H - Math.max(0, top)) }).png().toBuffer(), left: Math.max(0, left), top: Math.max(0, top) };
}
// the orange sticker line the Studio page draws round the same portrait
async function outlined(input, px, pad = 12) {
  const big = await sharp(input).extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#0000" }).png().toBuffer(), m = await sharp(big).metadata();
  const a = await sharp(big).extractChannel(3).raw().toBuffer(), line = Buffer.alloc(m.width * m.height * 4), r = Math.ceil(px);
  for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) {
    let v = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= m.width || Y >= m.height) continue; v = Math.max(v, a[Y * m.width + X] * Math.min(1, Math.max(0, px + 0.5 - Math.hypot(i, j)))); }
    const o = (y * m.width + x) * 4; line[o] = 241; line[o + 1] = 90; line[o + 2] = 23; line[o + 3] = v;
  }
  return sharp(line, { raw: { width: m.width, height: m.height, channels: 4 } }).composite([{ input: big }]).png().toBuffer();
}
const names = Object.keys(TILES), uri = (b, type = "webp") => `data:image/${type};base64,` + b.toString("base64");
const tiles = await Promise.all(names.map(async (n) => (await tile(TILES[n])).removeAlpha().webp({ quality: 80 }).toBuffer()));

const icon = (name, weight = "regular") => { const s = fs.readFileSync(`node_modules/@phosphor-icons/react/dist/defs/${name}.es.js`, "utf8"); return s.slice(s.indexOf(`"${weight}"`)).match(/d: "([^"]+)"/)[1]; };
const icons = { call: icon("Phone"), text: icon("ChatCircleText"), email: icon("EnvelopeSimple") };
const { HEAD, METAL } = await import(pathToFileURL(path.join(root, "components/home/motion/molten/glsl.mjs")));
const bust = await outlined(await sharp(A + "studio/paint/portrait.webp").extract({ left: 210, top: 70, width: 520, height: 560 }).resize({ height: 300 }).png().toBuffer(), 5), bm = await sharp(bust).metadata();
const me = await sharp(bust).extract({ left: 0, top: 0, width: bm.width, height: 310 }).webp({ quality: 84 }).toBuffer();   // cut straight, so it stands on the row's line
// The postage stamps at the foot of the menu: [picture, centre x, centre y, share of its width]
const STAMPS = {
  capabilities: ["public/experience/capabilities/2.webp", 0.28, 0.5, 0.52], shop: [work("shop-front"), 0.5, 0.4, 0.62],
  labs: [A + "web/top-estate.webp", 0.5, 0.52, 0.66], world: [A + "studio/coast-key-art-v2.webp", 0.5, 0.47, 0.6],
};
const stamps = Object.fromEntries(await Promise.all(Object.entries(STAMPS).map(async ([k, [f, ...at]]) => [k, uri(await crop(sharp(f), await sharp(f).metadata(), at, 270, 210).flatten({ background: "#0b0908" }).webp({ quality: 82 }).toBuffer())])));
const read = (f) => fs.readFileSync(path.join(here, f));
fs.writeFileSync(path.join(here, "pack.js"), "// Generated by d/bake.mjs. Icons: Phosphor (MIT).\nwindow.MENU_PACK = " + JSON.stringify({
  size: [W, H], names, tiles: tiles.map((b) => uri(b)), face: uri(read("face.webp")), map: uri(read("map.png"), "png"), me: uri(me), stamps, art, icons, HEAD, METAL }) + ";\n");

if (process.argv.includes("--preview")) {
  const cells = tiles.map((input, i) => ({ input, left: (i % 8) * (W + 6), top: Math.floor(i / 8) * (H + 6) }));
  const sheet = await sharp({ create: { width: 8 * (W + 6), height: Math.ceil(tiles.length / 8) * (H + 6), channels: 3, background: "#777" } }).composite(cells).png().toBuffer();
  await sharp(sheet).resize(1900).toFile(process.argv[process.argv.indexOf("--preview") + 1]);
}
console.log("d/pack.js", Math.round(fs.statSync(path.join(here, "pack.js")).size / 1024) + " KB,", names.length, "lens pictures");
