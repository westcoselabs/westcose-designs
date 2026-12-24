/** Render the selected PDF regions privately, then export responsive WebP artwork. */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Pass art IDs for a targeted re-export after adjusting a crop.
const requested = new Set(process.argv.slice(2));
const root = path.join(process.env.DESIGNS_ARCHIVE || "C:/Users/citry/iCloudDrive/Desktop/Designs", "Greenfield");
const temp = "output/release/greenfield";
const dest = "content/proof-media";
fs.mkdirSync(temp, {recursive:true});
execFileSync("python", ["scripts/render-greenfield.py",root,temp,...requested], {stdio:"inherit",windowsHide:true});
const selected = JSON.parse(fs.readFileSync(temp+"/selection.json","utf8"));
const manifestFile = "content/proof-media-manifest.json";
const previous = JSON.parse(fs.readFileSync(manifestFile,"utf8"));
const hash = input => createHash("sha256").update(input).digest("hex");
const hashes = new Map();
const records = [];
async function exportArt(id, input, source, sourceHash, provenance) {
  for (const [suffix, size, quality] of [["",1440,91],["-small",560,85],["-full",2280,94]]) {
    const file = "logo-design/greenfield/"+id+suffix+".webp";
    const { data, info } = await sharp(input)
      .resize(size,size,{fit:"inside",withoutEnlargement:true})
      .webp({quality,effort:4,smartSubsample:true}).toBuffer({resolveWithObject:true});
    fs.writeFileSync(path.join(dest,file),data);
    records.push({id:id+suffix,file,width:info.width,height:info.height,bytes:data.length,
      provenance,source,sourceHash,outputHash:hash(data),approval:"review-required"});
  }
}
for(const [id,item] of Object.entries(selected)){
  if (requested.size && !requested.has(id)) continue;
  const file = path.join(root,item.file);
  if(!hashes.has(file)) hashes.set(file,hash(fs.readFileSync(file)));
  const png = item.page ? path.join(temp,id+".png") : file;
  await exportArt(id,png,"Greenfield/"+item.file+(item.page?"#page="+item.page:""),hashes.get(file),item.credit);
}
// Detail windows are taken directly from the same vector used for the hero.
const seal = "School District/Logo Assets/Vectors/Vectors-01.svg";
for (const [id, x, y, w, h] of [
  ["gusd-tree", 144, 117, 352, 250],
  ["gusd-heritage", 51, 368, 538, 152],
]) {
  if (requested.size && !requested.has(id)) continue;
  const svg = fs.readFileSync(path.join(root,seal));
  const pixels = await sharp(svg, {density:360}).resize(4480,4480).png().toBuffer();
  const region = await sharp(pixels).extract({left:x*7,top:y*7,width:w*7,height:h*7}).png().toBuffer();
  await exportArt(id,region,"Greenfield/"+seal,hash(svg),"Original");
}
// The school card is a typeset arrangement of six actual exports, at equal optical sizes.
const ids=["community","sites-ollivier","fairview","horizon","sites-eagles","sites-valle"];
if (!requested.size || requested.has("sites-cover") || ids.some(id=>requested.has(id))) {
const tiles=await Promise.all(ids.map(async(id,i)=>{
  const row=[...records,...previous].find(r=>r.id===id);
  const {data,info}=await sharp(path.join(dest,row.file)).resize(620,620,{fit:"inside"}).png().toBuffer({resolveWithObject:true});
  return {input:data,left:i%3*760+Math.floor((760-info.width)/2),top:Math.floor(i/3)*760+Math.floor((760-info.height)/2)};
}));
const cover=await sharp({create:{width:2280,height:1520,channels:4,background:"#00000000"}}).composite(tiles).png().toBuffer();
await exportArt("sites-cover",cover,ids.join(", "),hash(cover),"Adapted");
}
const updated = new Map([...previous, ...records].map(row => [row.id, row]));
for (const id of requested) {
  if (!records.some(row => row.id === id)) throw new Error("Unknown Greenfield artwork " + id);
}
for(const r of updated.values()) if(/^(community|crescent|fairview|granite|horizon|planz)(-small|-full)?$/.test(r.id)) r.provenance="Adapted";
fs.writeFileSync(manifestFile,JSON.stringify([...updated.values()],null,2)+"\n");
console.log(records.length,"review files",Math.round(records.reduce((a,b)=>a+b.bytes,0)/1024),"KiB");
