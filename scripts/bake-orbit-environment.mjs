// Rebuild when Three.js or the neutral studio lighting changes.
// Run from the project root with node scripts/bake-orbit-environment.mjs.
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

// Resolve the installed Three build without a bundler or an external server.
const modules = new Map([
  ["/three.module.js", import.meta.resolve("three")],
  ["/three.core.js", new URL("three.core.js", import.meta.resolve("three"))],
  ["/room.js", import.meta.resolve("three/addons/environments/RoomEnvironment.js")],
]);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.route("**/*", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>',
      });
    const source = modules.get(path);
    if (!source) return route.abort();
    return route.fulfill({ path: fileURLToPath(source), contentType: "text/javascript" });
  });
  await page.goto("http://localhost/");
  const data = await page.evaluate(async () => {
    const THREE = await import("three");
    const { RoomEnvironment } = await import("/room.js");
    const renderer = new THREE.WebGLRenderer();
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const map = pmrem.fromScene(room, 0.04, 0.1, 100, { size: 128 });
    if (map.width !== 384 || map.height !== 512) throw Error("Unexpected CubeUV layout");
    const pixels = new Uint16Array(map.width * map.height * 4);
    renderer.readRenderTargetPixels(map, 0, 0, map.width, map.height, pixels);
    const values = new Uint16Array(map.width * map.height);
    for (let i = 0; i < values.length; i++) {
      const offset = i * 4;
      if (pixels[offset] !== pixels[offset + 1] || pixels[offset] !== pixels[offset + 2])
        throw Error("This map needs a color encoding");
      values[i] = pixels[offset];
    }
    if (!values.some(Boolean)) throw Error("Empty environment");
    map.dispose();
    pmrem.dispose();
    room.dispose();
    renderer.dispose();
    return Array.from(values);
  });
  await writeFile("public/experience/orbit/studio-light.r16f", Uint16Array.from(data));
} finally {
  await browser.close();
}
