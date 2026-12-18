# Where logo, illustration, apparel and print artwork lives

Start in the [logo design library](../../content/proof-media/logo-design/) or the [illustration library](../../content/proof-media/illustration/). Each folder inside identifies a client or studio collection. These are the website’s private review images. The same image can appear on several pages.

Use [the portfolio selection](../../content/portfolio-preview.json) to arrange work by finished design or brief. Keep related variants and mockups together and preserve Dead Coast as a single game collection. Individual illustration projects appear in the grid, while the original collection URL still serves existing links.

| Looking for | Location |
| --- | --- |
| Logo concepts, lettering, identity systems and their applications | [Logo design → client](../../content/proof-media/logo-design/) |
| Blue Collar Country Club marks and alternate lockups | [Blue Collar](../../content/proof-media/logo-design/blue-collar/) |
| Runnin’ Rowdy headwear designs and illustrated badges | [Runnin’ Rowdy](../../content/proof-media/logo-design/runnin-rowdy/). The illustrated badges share the client’s logo folder and sit in `illustrated-badges`. |
| Hillbilly Flannel ideas and finished graphics | [Hillbilly Flannel](../../content/proof-media/logo-design/hillbilly-flannel/), with `ideas` and `final-artwork`. |
| Nutra Zone’s three engagements | [Nutra Zone](../../content/proof-media/logo-design/nutra-zone/), with `final-designs`, `tren-twins` and `death-metal`. |
| Illustration, characters, patterns and illustrated scenes | [Illustration → client](../../content/proof-media/illustration/) |
| Finish FX illustrations, mockups and vehicle wrap | [Finish FX](../../content/proof-media/illustration/finish-fx/), with `babies`, `snake-gun` and `van`. |
| WestCose Illustration on the portfolio and Illustration service pages | [WestCose portfolio](../../content/proof-media/illustration/westcose-portfolio/), grouped into `characters`, `posters`, `automotive`, `studio-marks` and `client-art`. The page URL is `/portfolio/westcose-illustration/`. |
| Dead Coast game artwork, including its logo and wall graphics | [Dead Coast / WestCose World](../../content/proof-media/illustration/westcose-world/). The page URL is `/portfolio/westcose-world/`. See the [source-to-folder map](asset-extraction.md#dead-coast-and-westcose-illustration). |
| WestCose shop products and apparel campaign photography | [Studio apparel](../../content/proof-media/apparel/westcose-shop/) |
| WestCose seasonal T-shirt artwork, garment mockups and styled views | [Summer 2025](../../content/proof-media/apparel/westcose-shop/summer-2025/) and [Summer 2026](../../content/proof-media/apparel/westcose-shop/summer-2026/). Use `artwork` for stand-alone graphics, `mockups` for product views and `campaign` for styled views. |
| Business cards, flyers, banners and signage | [WestCose stationery](../../content/proof-media/print-design/westcose-stationery/), with `business-cards`, `flyers` and `signs`. |
| Website screen captures, print studies and portraits | [Web interface](../../content/proof-media/web-interface/), [Print design](../../content/proof-media/print-design/) and [Editorial](../../content/proof-media/editorial/) |
| The exact iCloud filename, PDF page or Illustrator layer for a showcase import | [Source selections](../../content/showcase-sources.json) |
| A served image’s actual file, dimensions, source hash and review status | [Review media manifest](../../content/proof-media-manifest.json) |
| Other proof media such as web captures, print studies and 3D models | [Other stills](../../content/proof-media/) and [motion and models](../../content/proof-motion/) |

## Add or reuse a piece

1. Search the manifest for the client, source filename or existing asset ID. For a new selection, choose a stable ID such as `runnin-rowdy-desert-club`. Use a number when it identifies a numbered source series, as in `conspiracy-cards-idea-03`.
2. Give the selection a `brand` (client or collection), a `discipline` from the library above and, for larger collections, a `folder` for the artwork family. Use lowercase hyphenated names. Keep pieces from one identity project together when the site features them in several services. Keep Dead Coast’s game identity with its game artwork.
3. Run the [extraction workflow](asset-extraction.md#run-a-client-import). The exporter writes the regular, `-small` and `-full` WebPs together under `content/proof-media/<discipline>/<brand>/`, followed by the optional `folder`. It records each relative file path in the manifest.
4. Reference the stable URL `/api/proof-media/<id>.webp` in page content. For example, `/api/proof-media/runnin-rowdy-desert-club.webp` resolves to `logo-design/runnin-rowdy/runnin-rowdy-desert-club.webp`. The route checks preview access and looks up the ID before reading the file. Use the same ID for every placement.
5. Add the artwork to the project or service’s versioned content. [WestCose Illustration and client portfolio entries](../../content/phase5-projects.json), [Logo Design and Illustration services](../../content/phase5-services.json), and [Dead Coast and Brand Identity](../../content/editorial-fixtures.json) hold these selections. The Illustration service renders its workshop and additional gallery sections. Run `npm run cms:catalog` to refresh the Studio picker. Check the small and full versions on the local page.

## Other folders you may encounter

- **Masters.** The iCloud client archive holds editable files, presentations and source PNGs. The repository also preserves earlier [logo source sheets](../../portfolio/Logo%20Design/), [studio marks](../../portfolio/Westcose%20logos/) and [illustration originals](../../illustrations/). Record the master in the selection inventory when making a new web version.
- **Design prototypes.** [Logo concepts](../../design/logo-concepts/), [Brand Identity concepts](../../design/brand-identity-concepts/) and [Illustration concepts](../../design/illustration-concepts/) contain local design studies. [Logo service crops](../../design/images/logo-service/) and embedded previews support those studies. A prototype opened from disk uses a relative file path, so update its references when moving a derivative.
- **Public assets.** [Studio branding](../../public/brand/) and [homepage scene assets](../../public/experience/) have existing public URLs. The [legacy media tree](../../public/wp-content/) preserves migrated URLs. Client review imports belong in the private libraries above. Publication uses the project’s existing media approval workflow.
