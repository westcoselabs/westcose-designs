import fs from "node:fs/promises";
import crypto from "node:crypto";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const capabilities = JSON.parse(
  await fs.readFile("content/capabilities.json", "utf8"),
);
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1200, height: 1200 },
  });
  console.log("Loading the print composition.");
  const response = await page.goto(
    `${process.env.QA_URL || "http://127.0.0.1:3011"}/capabilities/?format=print`,
    { waitUntil: "networkidle" },
  );
  if (response?.status() !== 200)
    throw Error(`Print composition returned ${response?.status()}`);
  console.log("Waiting for fonts and selected artwork.");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.querySelectorAll(".wi-deck img")).map((image) =>
        image.decode(),
      ),
    );
  });
  await page.emulateMedia({ media: "print" });
  const overlaps = await page.locator(".wi-deck-page").evaluateAll((pages) =>
    pages.flatMap((page, index) => {
      const footer = page
        .querySelector(".wi-deck-footer")
        .getBoundingClientRect();
      return Array.from(page.children)
        .filter((child) => !child.classList.contains("wi-deck-footer"))
        .filter(
          (child) => child.getBoundingClientRect().bottom > footer.top - 12,
        )
        .map((child) => `Page ${index + 1}: ${child.tagName} overlaps footer`);
    }),
  );
  if (overlaps.length) throw Error(overlaps.join("\n"));
  console.log("Writing the tagged PDF.");
  await fs.mkdir("output/pdf", { recursive: true });
  const output = "output/pdf/westcose-capabilities-review.pdf";
  const pdf = await page.pdf({
    path: output,
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
    outline: true,
  });
  const files = [
    "content/capabilities.json",
    "content/editorial-fixtures.json",
    "content/phase5-projects.json",
    "content/phase5-services.json",
    "components/interior/capabilities-deck.tsx",
    "styles/capabilities-print.css",
    "app/fonts/oswald-latin.woff2",
    "app/fonts/manrope-latin.woff2",
  ];
  const original = JSON.parse(
    await fs.readFile("content/editorial-fixtures.json", "utf8"),
  );
  const extraProjects = JSON.parse(
    await fs.readFile("content/phase5-projects.json", "utf8"),
  );
  const mediaManifest = JSON.parse(await fs.readFile("content/proof-media-manifest.json", "utf8"));
  for (const slug of capabilities.projects) {
    const project = [...original.projects, ...extraProjects].find(
      (item) => item.slug === slug,
    );
    if (!project) throw Error(`Missing capabilities project: ${slug}`);
    const src = project.hero.src;
    if (src.startsWith("/api/proof-media/")) {
      const row = mediaManifest.find(item => item.id + ".webp" === src.split("/").pop());
      if (!row) throw Error(`Unknown review artwork: ${src}`);
      files.push(`content/proof-media/${row.file}`);
    }
    else if (src.startsWith("/") && !src.startsWith("//"))
      files.push(`public${src}`);
    else
      throw Error(
        "The local review PDF requires a versioned local hero asset.",
      );
  }
  const sourceHashes = {};
  for (const file of files)
    sourceHashes[file] = crypto
      .createHash("sha256")
      .update(await fs.readFile(file))
      .digest("hex");
  await fs.writeFile(
    "content/capabilities-pdf-manifest.json",
    JSON.stringify(
      {
        revision: capabilities.revision,
        publication: capabilities.publication,
        file: output,
        bytes: pdf.length,
        sha256: crypto.createHash("sha256").update(pdf).digest("hex"),
        sourceHashes,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    `Created ${output} (${pdf.length} bytes), with tags and a document outline.`,
  );
} finally {
  await browser.close();
}
