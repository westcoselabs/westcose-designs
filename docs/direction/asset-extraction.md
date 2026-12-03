# Asset extraction · from the studio archive to Work

The smallest useful selection is a specific piece of artwork in a named chapter. For example, “Waterbury polo / repeat tile / Pattern.jpg” tells an editor where an image belongs and what it proves. “Lafferty image 2” loses that connection as soon as the gallery is reordered.

The first pass covers the 31 entries in the Work guide. The source archive stays the master. Website media consists of selected, reproducible derivatives. [31-brand inventory](work.md) · [Machine-readable selections](../../content/showcase-sources.json) · [Existing review-media records](../../content/proof-media-manifest.json)

## Source locations

| Root | What to read |
| --- | --- |
| iCloud Designs | `C:\Users\citry\iCloudDrive\Desktop\Designs`. Use the client folder, then its presentations, editable artwork, final files and mockups. |
| Studio archive | `WestCoseDesigns\Website` holds seasonal catalog, product and campaign imagery. `WestCoseDesigns\Dead Coast` holds game artwork. `WestCoseDesigns\Headshot` holds portraits. Choose individual files. |
| Fight Club sources | `D:\Projects\game-files` for character working files and `D:\Projects\CITRYN-FIGHT-CLUB\assets` for runtime strips and environments. |
| World sources | `D:\Projects\westcose-world\public\textures` for shirt and skateboard exports. Use the corresponding model or a matching scene capture to show how a texture fits. |
| Website and game captures | `D:\Projects\simply-decorated\migration\screenshots` contains a matching desktop/phone pair. `D:\Projects\westcose-labs\public\images\projects\westcose-world` contains documented shirt and pier views. |
| Repository studies | `design/print-studies` holds neutral label, carton and collateral studies. `design/game-art` holds the local Fight Club match capture. |

## What to record for a selection

| Field | Purpose |
| --- | --- |
| Brand, chapter and concept | Keep work from the same engagement or collection together. Preserve distinct seasonal collections even when the same mark appears in both. |
| Stage and intended use | Identify sketch, concept, revision, final, production file or mockup. Assign its use as cover, full sheet, detail crop, application or contextual capture. |
| Source and selector | Record root alias, relative filename and version. Use one-based PDF page numbers. For Illustrator optional-content layers record both layer name and zero-based index. For a Photoshop comp identify document and exact comp/layer. A flattened image uses the complete file unless a crop is specified. |
| Crop, export and identity | Preserve the source hash, selected crop or visible layers, output settings and resulting dimensions. Give the asset a stable ID that can be reused on a service page. |
| Attribution and copy | Record creator or contribution, original/generated/adapted/sourced status, review status, useful alt text and a short caption. Keep contact notes, invoices, references and private source paths out of visitor-facing content. |

## Assisted export workflow

1. **Start with the story.** Name the brand, chapter, concept and stage. Find a source that demonstrates the claim. If one is missing, record the gap and continue preparing the other pieces.
2. **Inspect before exporting.** For a multipage presentation, review page thumbnails together. For a complex Illustrator file, inspect its artboards and layers. Check the artwork visually against the finished piece. A file labeled “Final” or a hidden image is insufficient evidence that it is the original drawing.
3. **Choose the extraction path.** Use an existing final image when it captures the required state. Render only the selected pages of PDF-compatible AI or PDF files. For a visible-layer study, work on a temporary copy. When native effects, linked assets, fonts or Photoshop smart objects are essential, use Illustrator or Photoshop and export the specific artboard or layer comp to a review location. Record that manual selection so the web-sizing step is still repeatable.
4. **Prepare for reading.** Use the full sheet for context. Make a separate detail crop when lettering, print lines or repeated elements would otherwise be too small. Produce sRGB web images at up to 640, 1600 and 2400 pixels for small, ordinary and inspection uses. Preserve transparency where necessary and check white marks on a suitable background. Original print color specifications stay with the print files.
5. **Review privately.** Compare the cover, process images and final application as one sequence. Check attribution, orientation, detail legibility, crop, color and caption. A candidate can appear in the local review collection while its publication decision is pending.
6. **Update only what changed.** A changed source, artboard, layer, crop or export recipe requires new derivatives and another visual check. An unchanged selection should retain its IDs and edited copy. Site rendering uses prepared media independently of the workstation and iCloud.

## Reproducible selections from the pilots

| Story | Source and exact selection | What it establishes |
| --- | --- | --- |
| Greenfield first round | `Greenfield/School District/Presentation.pdf`, pages 3 and 4 | Circular seal and shield alternatives from the same seven-page presentation. |
| Greenfield refinement | `Presentation 2.pdf`, pages 3 and 4, then page 2 of `Presentation 3.pdf` and `Presentation 4.pdf`, all in the district folder | Annotated refinement, selected type and color, then later seal variants. |
| Lafferty Waterbury | `Lafferty Daniels/Waterbury/Final/Pattern.jpg` and `Flag Polo and Hat-01.jpg` | The flag motif shown as a flat repeat and on the corresponding garments. |
| Lafferty identity and seasonal work | `Brand Kit/Logo Design/Flag.png`, `Circle Patch-01.png`, `Script Logo White.png`, and `Summer 2024/Summer Patterns mock ups-01.jpg` under Lafferty Daniels | Different forms of the identity and a separately identified seasonal polo sheet. |
| MNT linework | `MNT/Golf/Golfing Bear.ai`, artboard/page 1. Optional-content group 17 “Vector layer” with group 12 “Layer 18” | Isolated drawn outline of the golfer’s body and the club. |
| MNT character color | Same artboard. Groups 13 “Vector layer”, 14 “Image layer Image” and 12 “Layer 18” | Bear head, clothing and club at the same scale as the linework. |
| MNT final and apparel | `MNT/Golf/Final.png` and page 1 of `MNT/Golf/Mock ups.ai` | Finished scene and a shirt-back presentation from the same concept. |
| World apparel | `shirt-art.webp`, `shirt-atlas.webp` and `shirt-game.webp` in the Labs World capture folder | Flat graphic, UV atlas and on-character result. Keep their existing provenance labels. |
| World deck | `textures/skateboards/previews/artwork/dead-coast-mascot-classic.webp`, the matching runtime texture and `previews/dead-coast-mascot-classic-cutout.png` beneath the World public folder | Deck artwork, texture layout and silhouette preview. Use the shirt or pier series for a verified in-game comparison. |
| Fight Club | `New sprites/tom run sprite.png` in game-files, `assets/Tom/tom-run.png` in Fight Club and `design/game-art/tom-in-game.png` in this repository | A working character strip, its runtime counterpart and Tom running in a local Tom vs Brandon match. |
| Simply Decorated | `fullscreen-hero-desktop.png` and `fullscreen-hero-mobile.png` in the website’s migration screenshots | A matching view of one homepage at two screen widths. |

**Open source item.** Identify the original Golfing Bear pencil or Procreate sketch with Brandon. The original Illustrator file contains useful vector linework and an embedded golfer pose reference. The source of the earliest drawing is still unconfirmed. The layered exports can be captioned truthfully in the meantime.

## WestCose Designs brand kit

Use these studio-owned assets for the [Brand Identity service](services.md#brand-identity). Paths below are relative to the iCloud `Designs/WestCoseDesigns/` folder.

| Use | Source files | Selection |
| --- | --- | --- |
| Horizontal signature | `Logos/svg/WestCose logo NEW.svg` and `Logos/WestCose WHite logo.png` | Pair the black and white scripts on contrasting backgrounds. Keep the “Design Company” line legible. |
| Compact monogram and emblem | `Logos/svg/W.svg`, `Logos/WC mono Gold-02.png` and `Logos/svg/Patch Logo-01.svg` | Compare the standalone monogram in black and gold with its placement inside the circular patch. |
| Repeat | `Logos/svg/pattern-01.svg` and `Logos/svg/pattern-02.svg` | Prepare the light and dark artwork on contrasting grounds. Take the detail and full view from the same file so visitors can trace the alternating script and monogram. |
| Cap application | `Website/Hats 2022/Hats 2022-05.jpg` and `Website/Hats 2022/Hats 2022-07.jpg` | Use the gray cap with black script and the dark heather cap with white script as a paired placement proof. |

**Still to source.** Ask Brandon for the approved stacked artwork and the type specification for this identity. Catalog `Logos/WestCose logo Square-01.png` as a horizontal signature on a square canvas.

## Operator reference for the paused prototype

The local prototype includes a selected-asset exporter, source inventory and private proof-media manifest. The exporter accepts stable asset IDs, reads only the selected sources and writes review derivatives. The file-selection guide above also applies when an editor exports directly from Adobe. [Exporter](../../scripts/prepare-showcase-assets.mjs) · [Layer extraction helper](../../scripts/export-pdf-layers.py)

For a future approved asset pass, this command selects only the two Lafferty pieces shown here.

```powershell
node scripts/prepare-showcase-assets.mjs ld-emblem ld-colorways
```

The exporter uses Sharp for image outputs and Poppler for PDF-compatible artboards. A selected layer export also requires a Python installation with pypdf, set through `PORTFOLIO_PYTHON`. Root overrides in the selection inventory allow another workstation to use its own iCloud and project locations. Resolve cloud placeholders, missing fonts, changed layer names or missing links per asset. Keep the existing review derivative available until its replacement can be inspected.
