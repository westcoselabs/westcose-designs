import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const readJson = async file => JSON.parse(await fs.readFile(file, "utf8"));
const inventory = await readJson("content/showcase-sources.json");
const manifestPath = "content/proof-media-manifest.json";

const directory = path.resolve("content/proof-media");
const selected = process.argv.slice(2);
const byBrand = selected[0] === "--brand";
if (byBrand && selected.length !== 2) throw Error("Use --brand followed by one project slug");
const recipes = inventory.assets.filter(asset => asset.export && (
  byBrand ? asset.brand === selected[1] : !selected.length || selected.includes(asset.id)
));
if (!recipes.length || (!byBrand && selected.some(id => !recipes.some(recipe => recipe.id === id)))) {
  throw Error("Unknown export ID or brand");
}
const hash = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const profiles = [["",1600,88],["-small",640,80],["-full",2400,88]];
const disciplines = new Set([
  "logo-design", "illustration", "apparel", "web-interface", "print-design", "editorial",
]);
const scratch = await fs.mkdtemp(path.join(os.tmpdir(),"westcose-art-"));
const lock = await fs.open(manifestPath+".lock", "wx");
let updated = 0;
try {
  const manifest = await readJson(manifestPath);
  for (const asset of recipes) {
    try {
      const root = inventory.roots[asset.root];
      const base = path.resolve(process.env[root.env] || root.path);
      const source = path.resolve(base, asset.file);
      const rel = path.relative(base, source);
      if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) throw Error("Source outside selected root");
      const raw = await fs.readFile(source);
      const sourceHash = hash(raw);
      const recipeHash = hash(JSON.stringify([sourceHash,asset.page,asset.layers,asset.crop,profiles,"webp-srgb-v1"]));
      const parts = [asset.discipline, asset.brand, ...(asset.folder ? asset.folder.split("/") : [])];
      if (!disciplines.has(asset.discipline) ||
          parts.some(part => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(part)) ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(asset.id)) throw Error("Invalid artwork folder or ID");
      const folder = parts.join("/");
      const outputFile = suffix => path.posix.join(folder, asset.id + suffix + ".webp");
      const current = profiles.map(([suffix]) => manifest.find(item => item.id === asset.id+suffix));
      if (current.every((row, i) => row?.recipeHash === recipeHash && row.file === outputFile(profiles[i][0])) && (await Promise.all(current.map(async row => {
        try {return hash(await fs.readFile(path.join(directory,row.file)))===row.outputHash;} catch {return false;}
      }))).every(Boolean)) continue;
      let input=raw;
      if (asset.page) {
        let pdf=source;
        if(asset.layers) {
          pdf=path.join(scratch,"layers.pdf");
          execFileSync(process.env.PORTFOLIO_PYTHON || "python", ["scripts/export-pdf-layers.py",source,pdf,JSON.stringify(asset.layers)],{windowsHide:true});
        }
        const prefix=path.join(scratch,"page");
        execFileSync("pdftoppm",["-f",String(asset.page),"-l",String(asset.page),"-singlefile","-scale-to","2400","-png",pdf,prefix],{windowsHide:true,stdio:"inherit"});
        input=await fs.readFile(prefix+".png");
      }
      const ready=[];
      for(const [suffix,size,quality] of profiles) {
        let image=sharp(input,{limitInputPixels:268402689}).rotate();
        if(asset.crop) image=image.extract(asset.crop);
        const {data,info}=await image.toColourspace("srgb").resize(size,size,{fit:"inside",withoutEnlargement:true}).webp({quality}).toBuffer({resolveWithObject:true});
        const id=asset.id+suffix,file=outputFile(suffix);
        const row={id,file,width:info.width,height:info.height,bytes:info.size,source,sourceHash,recipeHash,outputHash:hash(data),provenance:asset.provenance||"Unverified",approval:"review-required"};
        if(asset.page) row.sourcePage=asset.page;
        ready.push({row,data});
      }
      for(const {row,data} of ready) {
        const final=path.join(directory,row.file);
        await fs.mkdir(path.dirname(final), { recursive: true });
        await fs.writeFile(final+".tmp",data);await fs.rename(final+".tmp",final);
        const i=manifest.findIndex(item=>item.id===row.id);
        if(i<0) manifest.push(row);else manifest[i]=row;
      }
      updated++;
    } catch(error) { console.error(asset.id+": "+error.message);process.exitCode=1; }
  }
  if(updated) {
    await fs.writeFile(manifestPath+".tmp",JSON.stringify(manifest,null,2)+"\n");
    await fs.rename(manifestPath+".tmp",manifestPath);
  }
  console.log(updated+" artwork sets exported from "+recipes.length+" selections.");
} finally {
  await lock.close();await fs.unlink(manifestPath+".lock");
  await fs.rm(scratch,{recursive:true,force:true});
}
