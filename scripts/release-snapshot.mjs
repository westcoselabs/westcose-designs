import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const root = path.resolve(".git/westcose-release-snapshots", stamp);
const candidates = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
  { encoding: "utf8" },
)
  .split("\0")
  .filter(Boolean);
const files = [];
for (const file of [...new Set(candidates)]) {
  // Never copy local secrets, caches, dependencies or raw client archives into a release snapshot.
  if (
    /(^|\/)(node_modules|\.next|\.vercel|Portfolio|illustrations|scenes)(\/|$)|(^|\/)\.env(?!\.example$)|\.(pem|key)$/i.test(
      file,
    )
  )
    continue;
  const source = path.resolve(file);
  if (!source.startsWith(process.cwd() + path.sep))
    throw Error(`Unsafe snapshot path: ${file}`);
  const stat = await fs.lstat(source).catch(() => null);
  if (!stat?.isFile() || stat.isSymbolicLink()) continue;
  const bytes = await fs.readFile(source),
    destination = path.join(root, "files", file);
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, bytes);
  const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
  const copied = crypto
    .createHash("sha256")
    .update(await fs.readFile(destination))
    .digest("hex");
  if (copied !== sha256) throw Error(`Snapshot verification failed: ${file}`);
  files.push({ path: file, sha256, bytes: bytes.length });
}
const manifest = {
  createdAt: new Date().toISOString(),
  gitHead: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim(),
  files,
};
await fs.writeFile(
  path.join(root, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(
  `Verified ${files.length} files at ${root}. This source snapshot does not replace WordPress/database/media backups or a host rollback rehearsal.`,
);
