import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Explicit, read-only visual review. Contact sheets stay in the ignored QA folder.
const root = "C:/Users/citry/iCloudDrive/Desktop/Designs";
const groups = {
  features: [
    "Kern Energy/Ideas/closer/final/Retro Desert Refinery in a Geometric Frame.png",
    "Kern Energy/Ideas/closer/final/Hydrogen Recovery_ Energy in Motion.png",
    "Kern Energy/Ideas/closer/final/Hydrogen Recovery_ Clean Energy Innovation.png",
    "Lafferty Daniels/Brand Kit/Logo Design/Logo.png",
    "Lafferty Daniels/Brand Kit/Logo Design/Script Logo.png",
    "Lafferty Daniels/Waterbury/Final/Flag Polo and Hat-01.jpg",
    "Lafferty Daniels/Waterbury/Final/Pattern.jpg",
    "Lafferty Daniels/Brand Kit/Lafferty-04.jpg",
    "Off Label/Design Files/Hero.jpg",
    "Off Label/1_Bottle Labels/Done/cellular-family.webp",
    "Off Label/Mock Ups/NAD+ 500MG.jpg",
    "West Coast Construction/Final/WCC Final-01.jpg",
    "West Coast Construction/Final/WCC Final-03.png",
    "West Coast Construction/Hangers/NA Door Hangers, 3.5x8.5 - Neighbors-01.png",
    "West Coast Construction/WCC Shirts-01.jpg",
  ],
  plates: [
    "Simply Decorated/Website/Simply Decorated by Riley.png",
    "Simply Decorated/Flyers/estate flyer 13 Print.jpg",
    "Proformance/PD Back Designs Final-14/PD Back Designs Final-01.jpg",
    "Proformance/Flyers/Dyno Night Flyer Light-02.jpg",
    "Med Ed. Angels/Logos/MedEd.png",
    "Med Ed. Angels/Logos/Angel.png",
    "Nutra Zone/Nutra Zone Icon.png",
    "Nutra Zone/Final Tren Twins/Social Media/Tren Twins-01.jpg",
    "MNT/Surf bear/Bear-01.jpg",
    "MNT/Golf/Final.png",
    "Cal Coast/60 years-03.jpg",
    "Cal Coast/Truck v3.jpg",
    "Strands Co/Strands mock ups-01.jpg",
    "Strands Co/Sweat Suit-02.jpg",
    "Fur Fresh/Final/Fur Fresh-01.png",
    "Puck Heads/Puck Head Jersey-01.jpg",
    "Puck Heads/Mockups/PuckHead2-01.jpg",
    "Iron Squad/Iron Squad/Iron Squad-01.png",
    "Iron Squad/Mock Ups-01.jpg",
    "KW Investigations/Logo Files/KW Investigations-01.png",
    "Garces High School/lights out-01.jpg",
    "Garces High School/logo_outline.png",
  ],
};
const output = "scrollcraft/builds/interiors/qa/phase5";
await fs.mkdir(output, { recursive: true });
for (const [group, files] of Object.entries(groups)) {
  const columns = 4,
    cellW = 360,
    cellH = 320,
    composites = [];
  for (const [index, relative] of files.entries()) {
    console.log(`Inspecting ${group} ${index + 1}: ${relative}`);
    const tile = await sharp(await fs.readFile(path.join(root, relative)), {
      limitInputPixels: 268402689,
    })
      .rotate()
      .resize(340, 265, { fit: "contain", background: "#e9e5dc" })
      .flatten({ background: "#e9e5dc" })
      .png()
      .toBuffer();
    const title = `${index + 1}. ${relative.split("/")[0]}`.replaceAll(
      "&",
      "&amp;",
    );
    const label = Buffer.from(
      `<svg width="340" height="40"><rect width="340" height="40" fill="#ffffff"/><text x="8" y="26" font-size="16" font-family="Arial">${title}</text></svg>`,
    );
    const left = (index % columns) * cellW + 10,
      top = Math.floor(index / columns) * cellH + 10;
    composites.push(
      { input: tile, left, top },
      { input: label, left, top: top + 265 },
    );
  }
  await sharp({
    create: {
      width: columns * cellW,
      height: Math.ceil(files.length / columns) * cellH,
      channels: 3,
      background: "#aaa",
    },
  })
    .composite(composites)
    .png()
    .toFile(`${output}/${group}-contact-sheet.png`);
}
await fs.writeFile(
  `${output}/candidate-paths.json`,
  JSON.stringify(groups, null, 2),
);
console.log("Two candidate contact sheets prepared.");
