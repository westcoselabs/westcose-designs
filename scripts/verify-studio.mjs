import { spawn } from "node:child_process";
const env = {
  ...process.env,
  CI: "1",
  SANITY_STUDIO_PROJECT_ID: "offlinecheck",
  SANITY_STUDIO_DATASET: "editorial",
  SANITY_STUDIO_PREVIEW_ORIGIN: "http://127.0.0.1:3011",
};
for (const args of [
  ["schema", "extract", "--path", "schema.json", "--force"],
  ["build"],
]) {
  const status = await new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ["node_modules/sanity/bin/sanity", ...args],
      { cwd: "studio", env, windowsHide: true, stdio: "inherit" },
    );
    child.on("error", reject);
    child.on("exit", resolve);
  });
  if (status !== 0) process.exit(Number(status) || 1);
}
console.log(
  "Offline Studio schema extraction and build passed. This does not verify a live Sanity project or editor login.",
);
