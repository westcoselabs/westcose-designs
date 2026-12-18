# Asset extraction · from the studio archive to Work

The smallest useful selection is a specific piece of artwork in a named chapter. For example, “Waterbury polo / repeat tile / Pattern.jpg” tells an editor where an image belongs and what it proves. “Lafferty image 2” loses that connection as soon as the gallery is reordered.

The first pass covers the 27 entries in the Work guide. The source archive stays the master. Website media consists of selected, reproducible derivatives. [27-project inventory](work.md) · [Machine-readable selections](../../content/showcase-sources.json) · [Existing review-media records](../../content/proof-media-manifest.json)

## Source locations

| Root | What to read |
| --- | --- |
| iCloud Designs | `C:\Users\citry\iCloudDrive\Desktop\Designs`. Use the client folder, then its presentations, editable artwork, final files and mockups. |
| Studio archive | `WestCoseDesigns\Website` holds seasonal catalog, product and campaign imagery. `WestCoseDesigns\Dead Coast` holds game artwork. `WestCoseDesigns\Headshot` holds portraits. Choose individual files. |
| OneDrive portfolio | `C:\Users\citry\OneDrive\Desktop\Portfolio` holds the artwork for WestCose Illustration. The exporter uses the `portfolio` root and supports the `WESTCOSE_PORTFOLIO` environment variable. |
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

## Run a client import

From the repository root, use the showcase exporter after installing the project dependencies. The default Designs root is the Windows iCloud location above. On another workstation, set `DESIGNS_ARCHIVE` to the local Designs folder. Download the selected iCloud files locally before exporting.

```powershell
npm run assets:showcase -- --brand conspiracy-cards
npm run assets:showcase -- --brand runnin-rowdy
npm run assets:showcase -- --brand hillbilly-flannel
npm run assets:showcase -- --brand nutra-zone
```

To refresh individual pieces, pass their IDs, for example `npm run assets:showcase -- conspiracy-cards-idea-03 runnin-rowdy-dust-club`. The brand command includes every exportable selection registered for that client. Running with no arguments processes the whole showcase inventory and may require the other archive roots. A repeat run checks the source, recipe and output hashes and reports zero exports when the files match. Read any per-asset errors, restore access to the named source, then retry the same selection.

| Client | Selected files in its iCloud folder | How the selection was made |
| --- | --- | --- |
| Conspiracy Cards | `ideas (1).png` through `ideas (13).png` | Keep the numbered logo studies in source order. The final identity, display mockup and box graphics already have separate portfolio records. |
| Runnin’ Rowdy | `emblems (12), (17), (1), (55).png` (four separate PNGs) | Page 3 of `Runnin' Rowdy/Presentation.pdf`, left to right: collegiate wordmark, Beer Run Crew, Desert Club, RR badge. |
| Runnin’ Rowdy | `emblems (15), (24), (16), (11).png` | Page 4, left to right: script wordmark, RR shield, speed wordmark, utility wordmark. |
| Runnin’ Rowdy | `emblems (20).png` and `emblems (21).png` | Page 2: Dust Club truck and After Dark desert road, selected for their illustration detail. |

For these Runnin’ Rowdy recipes, `file` points to the main-folder PNG and `reference.file` and `reference.page` identify the visual evidence. The exporter reads the PNG. A top-level `page` instead means render that page of the source PDF. Hat mockups document design concepts. They do not establish which designs went into production.

## Hillbilly Flannel and Nutra Zone

The paths below are relative to the client folder in iCloud Designs. Each selected file has its own record in [showcase-sources.json](../../content/showcase-sources.json).

| Collection | Source and selection | Gallery folder |
| --- | --- | --- |
| Hillbilly Flannel ideas | `ideas-01.jpg` through `ideas-06.jpg` in source order | `ideas` |
| Hillbilly Flannel finals | `Pattern 2.png` for the single hat pattern, plus `Final/Bottle Final.png` and `Final/Bottle No Words.png` for Liquid Courage | `final-artwork` |
| Nutra Zone logos and apparel | The 14 individual JPGs in `Final Designs` and the garment views in `Mock Ups/Nutra Zone Mock Ups-05.jpg` inside that folder | `final-designs/marks` and `final-designs/mockups` |
| Tren Twins meet-and-greet | `Final Tren Twins/Social Media`, with six individual `Tren Twins social-03.jpg` through `-08.jpg` graphics and three `Tren Twins social 2-01.png` through `-03.png` transparent shirt mockups | `tren-twins/social` and `tren-twins/mockups` |
| Death Metal | `Death Metal`, with `Death Metal Social-02.jpg`, `Death Metal Social-04.jpg` and `Death Metal-01.jpg` | `death-metal` |

Lead the Hillbilly Flannel identity with the blue and white Our Roots Run Deep badge (`ideas-04.jpg`). Keep Last Night and its off-white shirt proof out of the portfolio. The archive includes files that were stored with the wrong client.

See [artwork organization](artwork-organization.md) for the output folders, naming rule and page integration.

## Dead Coast and WestCose Illustration

The selected source filenames, titles and output folders are recorded per piece in [showcase-sources.json](../../content/showcase-sources.json). To refresh the collections, run these commands one at a time.

```powershell
npm run assets:showcase -- --brand westcose-portfolio
npm run assets:showcase -- --brand westcose-world
```

The first command reads the 42 selected OneDrive works. The five groups cover characters, posters, automotive artwork, studio marks and client art. The previous portfolio saved in that folder supplies titles where the same work can be identified. The website mockups, backgrounds and additional sizes remain in the source archive.

The second command refreshes the selected iCloud finals and three existing game-repository deck exports. The table gives paths relative to `Designs/WestCoseDesigns/Dead Coast/` and destination folders relative to `content/proof-media/illustration/westcose-world/`. Preserve the source archive's spelling in recipes.

| iCloud source | Gallery folder | Selected pieces |
| --- | --- | ---: |
| `boards/Final` | `boards` | 12 |
| `Perks/Final` | `perk-art` and `perk-icons` | 7 designs and 7 icons |
| `Posters/Building Artwork/Final` | `building-art` | 7 |
| `Posters/Branding` | `reclamation-branding` | 9 |
| `Posters/company prropaganda` | `company-posters` | 6 |
| `Posters/zombies` | `zombie-posters` | 7 |
| `Posters/Building Artwork/stickers` | `stickers` | 16 |
| `Dead Coast Logo` | `logo` | 3 |

Game-ready deck studies live in `boards/runtime`. Existing shirt studies, pier signage, game captures and key art live beside the new galleries in their own folders. Models and video use the existing `content/proof-motion/` library. To refresh a single archive selection without the game checkout, pass its ID, for example `npm run assets:showcase -- dead-coast-logo-seagull-mascot`.

## WestCose summer apparel

The sources are `WestCoseDesigns/Website/Summer 2025` and `WestCoseDesigns/Website/Summer 2026` under iCloud Designs. Run `npm run assets:showcase -- --brand westcose-shop` to refresh the seasonal selections. Each source filename and output folder is recorded in [showcase-sources.json](../../content/showcase-sources.json).

| Season | Imports | Library |
| --- | --- | --- |
| 2025 | 1 stand-alone chest graphic, 6 garment mockups and 4 styled views. Reuse `shop-flat` for the off-white front and back flat lay also found in the 2024 archive. | [Summer 2025](../../content/proof-media/apparel/westcose-shop/summer-2025/) |
| 2026 | 6 transparent front and back mockups, 3 styled flat lays and 5 campaign views. Reuse the WestCose Illustration artwork for the stand-alone Low Tide High Risk design. | [Summer 2026](../../content/proof-media/apparel/westcose-shop/summer-2026/) |

Use `westcose-art-sunshine-shadows` and `westcose-art-surf-turf` for the stand-alone 2025 illustrations and `westcose-art-low-tide-high-risk` for the 2026 illustration. The summer folders also contain Illustrator masters and alternate exports. The six numbered 2026 WebPs correspond to the homepage apparel mockups in `public/experience/apparel/`.

## Stationery and client artwork

Use `npm run assets:showcase -- --brand westcose-stationery` to refresh the print selection. The 19 flyer pages are 2, 3, 4, 6, 9, 10, 11, 12, 13, 14, 16, 18, 19, 21, 22, 26, 28, 29 and 30 of `Corporate Designs.pdf`. Keep the page 10 treatment with the existing Proformance Dyno Night artwork. Simply Decorated uses `simply-flyer` separately.

The signs use pages 8, 15 and 20 of that PDF and page 4 of `Presentation.pdf`. Both PDFs live in `WestCoseDesigns/Website/Stationary Portfolio`. The two plastic business card fronts come from `WestCoseDesigns/Promotional`.

| Brand for the exporter | Selected artwork | Library |
| --- | --- | --- |
| `bellefield` | Final desert illustration, Mojave badge and a shirt presentation from `Bellefield` | [Bellefield](../../content/proof-media/illustration/bellefield/) |
| `blue-collar` | Three final Country Club marks and two alternate lockups from `Blue Collar` | [Blue Collar](../../content/proof-media/logo-design/blue-collar/) |
| `burgersfield` | Final lowrider composition, two individual cars, chest lockup and sign render from `Burgersfield` | [Burgersfield](../../content/proof-media/illustration/burgersfield/) |
| `finish-fx` | Four Babies pieces, four Snake Gun pieces and two Van views from their respective folders in `Finish FX` | [Finish FX](../../content/proof-media/illustration/finish-fx/) |
| `getting-fishy` | `Getting Fishy/get/Bluefin 2 final.jpg` | [Getting Fishy](../../content/proof-media/illustration/getting-fishy/) |
| `glove-up` | The transparent boxer and framed boxer in `Glove Up/Final` | [Glove Up](../../content/proof-media/illustration/glove-up/) |
| `gutter-raised` | Living in Sin graphics, character art and a garment mockup sheet from `Gutter Raised` | [Gutter Raised](../../content/proof-media/illustration/gutter-raised/) |

Refresh a client with `npm run assets:showcase -- --brand <brand>`. The [source inventory](../../content/showcase-sources.json) lists the exact filenames, page numbers and destination folders.

## Exporter details

The local prototype includes a selected-asset exporter, source inventory and private proof-media manifest. The exporter accepts stable asset IDs, reads only the selected sources and writes review derivatives. The file-selection guide above also applies when an editor exports directly from Adobe. [Exporter](../../scripts/prepare-showcase-assets.mjs) · [Layer extraction helper](../../scripts/export-pdf-layers.py)

For a future approved asset pass, this command selects only the two Lafferty pieces shown here.

```powershell
node scripts/prepare-showcase-assets.mjs ld-emblem ld-colorways
```

The exporter uses Sharp for image outputs and Poppler for PDF-compatible artboards. A selected layer export also requires a Python installation with pypdf, set through `PORTFOLIO_PYTHON`. Root overrides in the selection inventory allow another workstation to use its own iCloud and project locations. Resolve cloud placeholders, missing fonts, changed layer names or missing links per asset. Keep the existing review derivative available until its replacement can be inspected.
