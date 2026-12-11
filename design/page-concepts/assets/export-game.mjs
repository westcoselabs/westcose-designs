// Writes assets/game/* for the Game Artwork round-2 concepts (C, D).
//   · the twelve archive decks, cropped to the board and cut to its rounded outline so they stand at one height
//   · the Loadout excerpt's art, copied from the adjacent westcose-world checkout:
//       fitted skater previews (front + back), shirt artwork tiles, deck previews, runtime HUD perk icons
//   · the in-game Loadout captures, taken by assets/capture-loadout.mjs from a local dev build
// Run from the repo root: node design/page-concepts/assets/export-game.mjs [captureDir]
import sharp from "sharp";
import { mkdirSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const WW = join(root, "content/proof-media/illustration/westcose-world");
const GAME = join(root, "../westcose-world/public");
const OUT = join(here, "game");
["decks", "lo", "hud", "cap"].forEach(d => mkdirSync(join(OUT, d), { recursive: true }));

/* ---------- 1 · archive decks: find the board on its backdrop, crop, cut the rounded ends ---------- */
const DECKS = ["coastal-club", "coastal-crest", "coastline-map", "fish-skeleton", "keep-out", "motel-sunset", "never-nothing", "seagull-mascot", "skateboard-collage", "skeleton-at-sea", "wave-rider", "world-in-red"];
async function deck(key) {
  const src = join(WW, "boards", `dead-coast-boards-${key}-full.webp`);
  const { data: d, info: { width: w, height: h } } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => { const i = (y * w + x) * 3; return [d[i], d[i + 1], d[i + 2]]; };
  const corners = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]].map(([x, y]) => px(x, y));
  const bg = [0, 1, 2].map(c => corners.map(p => p[c]).sort((a, b) => a - b)[1]);
  const diff = (x, y) => { const p = px(x, y); return Math.max(...p.map((v, c) => Math.abs(v - bg[c]))) > 46; };
  const col = new Array(w).fill(0);
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y += 2) col[x] += diff(x, y);
  const m = Math.max(4, Math.round(w * .012)), cx = col.map((v, x) => x > m && x < w - 1 - m && v / (h / 2) > .22); // skips hairline borders on the backdrop
  let x0 = cx.indexOf(true), x1 = cx.lastIndexOf(true);
  const row = new Array(h).fill(0);
  for (let y = 0; y < h; y++) for (let x = x0; x <= x1; x += 2) row[y] += diff(x, y);
  const ry = row.map((v, y) => y > 3 && y < h - 4 && v / ((x1 - x0) / 2) > .05);
  let y0 = ry.indexOf(true), y1 = ry.lastIndexOf(true);
  x0 += 1; x1 -= 1; y0 += 1; y1 -= 1;
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, H = 1100, W = Math.round(cw * H / ch), r = W / 2;
  const mask = Buffer.alloc(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const yy = y < r ? r - y : y > H - r ? y - (H - r) : 0, xx = x + .5 - r;
    const dist = Math.sqrt(xx * xx + yy * yy) - (r - .8);
    mask[y * W + x] = Math.round(255 * Math.min(1, Math.max(0, .5 - dist)));
  }
  const img = await sharp(src).extract({ left: x0, top: y0, width: cw, height: ch }).resize(W, H).removeAlpha().raw().toBuffer();
  const rgba = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { rgba[i * 4] = img[i * 3]; rgba[i * 4 + 1] = img[i * 3 + 1]; rgba[i * 4 + 2] = img[i * 3 + 2]; rgba[i * 4 + 3] = mask[i]; }
  await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toFile(join(OUT, "decks", `${key}.webp`));
  console.log("  deck", key, `${cw}x${ch} → ${W}x${H}`, "ratio", (ch / cw).toFixed(2));
}

/* ---------- 2 · the Loadout excerpt's art, from the game ---------- */
const SHIRTS = ["westcose-social-club", "dead-coast-gullty-as-charged", "perks-kick-push"];
const LO_DECKS = ["westcose-collage-never-nothing", "dead-coast-mascot-classic", "dead-coast-keep-out"];
const HUD = { "trigger-happy": "double", lifeline: "float", "quick-rack": "wobble", "kick-push": "longboard", "thick-skull": "barnacle", "pelican-pouch": "pelican", "deadeye-drip": "snake" };
function copy(from, to) { if (!existsSync(from)) return console.warn("  missing", from); copyFileSync(from, to); console.log("  copied", to.slice(OUT.length + 1)); }

async function loadout() {
  for (const id of SHIRTS) {
    for (const s of ["front", "back"]) copy(join(GAME, "textures/shirts/previews", `${id}-${s}.webp`), join(OUT, "lo", `${id}-${s}.webp`));
    await sharp(join(GAME, "textures/shirts/artwork", `${id}.webp`)).resize({ width: 520, withoutEnlargement: true }).webp({ quality: 86 }).toFile(join(OUT, "lo", `${id}-art.webp`));
  }
  for (const id of LO_DECKS) copy(join(GAME, "textures/skateboards/previews/artwork", `${id}.webp`), join(OUT, "lo", `${id}.webp`));
  for (const [k, id] of Object.entries(HUD)) copy(join(GAME, "world/outbreak/perks", `${id}.webp`), join(OUT, "hud", `${k}.webp`));
  copy(join(GAME, "brand/westcose-designs.svg"), join(OUT, "lo", "crest.svg"));
  await sharp(join(GAME, "brand/Seagull.webp")).resize({ width: 420 }).webp({ quality: 88 }).toFile(join(OUT, "lo", "seagull.webp"));
}

/* ---------- 3 · captures (PNG from capture-loadout.mjs → webp) ---------- */
async function captures(dir) {
  if (!dir || !existsSync(dir)) return console.log("  no capture dir given, keeping assets/game/cap as is");
  for (const f of readdirSync(dir).filter(f => f.endsWith(".png"))) {
    const mob = f.startsWith("mob");
    await sharp(join(dir, f)).resize({ width: mob ? 780 : 1800 }).webp({ quality: 84 }).toFile(join(OUT, "cap", f.replace(".png", ".webp")));
    console.log("  capture", f);
  }
}

console.log("decks"); for (const k of DECKS) await deck(k);
console.log("loadout"); await loadout();
console.log("captures"); await captures(process.argv[2]);
