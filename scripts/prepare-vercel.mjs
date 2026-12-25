import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// Previews use the private source tree. Only production needs the public catalog.
if (process.env.VERCEL_ENV !== "production") process.exit(0);
assert.equal(process.env.WESTCOSE_INTERIOR_PUBLIC, "1", "Missing public release setting");
assert.equal(process.env.WESTCOSE_INTERIOR_PREVIEW, "0", "Disable preview for production");
assert.equal(process.env.SITE_INDEXABLE, "1", "Missing production indexing setting");

// The manual release path already supplies an isolated, approved package.
if (fs.existsSync("content/approved-directory.json")) process.exit(0);
assert(
  process.env.VERCEL === "1" && process.env.CI && process.env.VERCEL_GIT_COMMIT_SHA,
  "Only prepare the source tree in a disposable Vercel Git build",
);

execFileSync(process.execPath, [
  "--conditions=react-server", "--import", "tsx", "scripts/package-design.mjs",
], { stdio: "inherit" });

// Next and Vercel both need the final public assets, routes and runtime files
// at the project root. Keep originals out of the app and its TypeScript inputs.
const base = path.resolve("output/recovery");
const site = fs.readFileSync(path.join(base, "design.txt"), "utf8").trim();
assert.equal(path.dirname(path.dirname(site)), base);
assert.equal(path.basename(site), "site");
assert(fs.existsSync(path.join(site, "content/approved-directory.json")));
const source = path.join(path.dirname(site), "source");
fs.mkdirSync(source);
for (const entry of fs.readdirSync(site, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const name = entry.name;
  fs.renameSync(name, path.join(source, name));
  fs.renameSync(path.join(site, name), name);
}
if (fs.existsSync("tests")) fs.renameSync("tests", path.join(source, "tests"));
