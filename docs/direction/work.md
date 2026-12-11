# Work · finished pieces and the decisions behind them

**Page** `/portfolio/` · **Brand stories** `/portfolio/[slug]/`

Lead with work someone would stop to look at. Then let them see what Brandon did, what changed during design, and how they could commission something similar. A visitor who already knows a brand or service should be able to reach it directly.

## What the mockups leave out

| Mockup | Carry forward | Change for the next pass |
| --- | --- | --- |
| [A · Every brand, opened up](../../design/page-concepts/work-a.html) | Artwork-forward covers, four featured stories and links to specific chapters. | Give one project the opening frame and show a finished application immediately. Let each featured cover tell visitors what they’ll see inside. |
| [B · The work, brand by brand](../../design/page-concepts/work-b.html) | Visible market filters, brand search, client and studio labels, and the return to the same row. | Put the strongest artwork before the archive controls. Use featured stories and a quick route to all work in the opening, with the filterable index one section down. |

## Page sequence

### 1. Open on a finished piece people can picture using

Lead with **MNT’s Golfing Bear**. Give the full illustration room next to its matching shirt mockup, with a caption that credits Brandon’s illustration and apparel artwork. Use **See the Golfing Bear story** as the direct link to the case and **Browse all work** to take visitors to the archive. The other featured stories can sit beside or immediately beneath the lead and open their own chapters. Each has a specific reason to click.

> **Design in use.** See the illustration on the shirt, the identity across a school district, and the art players choose inside a game.

| Featured proof | What the visitor can open |
| --- | --- |
| **MNT** | The drawing and color layers, then the final illustration on a shirt. |
| **Greenfield** | A finished district seal and the rounds that shaped it, alongside related school marks. |
| **Lafferty Daniels** | The Waterbury pattern and the different jobs the repeat and signature do on a polo and cap. |
| **WestCose World** | The game’s original artwork in the skater Loadout, on a board, and in a playable scene. Identify it as a studio project. |

### 2. Find work like yours

Include all 27 entries in the existing curated archive, with artwork, project name and a specific contribution on each cover. Let visitors filter by brand, discipline or audience and see the active choices, match count and reset at the results. Use the six Studio audience labels. Give direct audience links a clear landing state in the filtered directory. Keep client work and studio work identifiable. Preview covers and visible names serve browsing on every device. The design can add a compact list if the full archive is harder to scan on phones.

Retain shareable filters, using the current `service` query key for discipline and preserving established audience, brand and legacy industry links. Build the count from the available projects. Honor the curation order and exclusions, and use confirmed dates for any visible dates. The export or archive modification timestamp can guide curation. [Audience links](studio.md#who-we-serve) · [Curation records](../../content/portfolio-curation.json)

### 3. Let the project carry the inquiry

Inside a brand story, open on the finished piece and a concise brief and role. Group work by actual engagement, collection or season. Follow a visible decision from the early material to the applied design and give each chapter a stable anchor. Keep a compact way to jump to the artwork, development and applications that are actually present. Use a caption to explain what changed or how a piece was used.

Put a contextual action near the finished application. On MNT, **Start an illustration project** opens `/start-a-project/?service=illustration&project=mnt` with Illustration selected and MNT available as a removable reference. On Lafferty’s Waterbury chapter, **Start an apparel project** carries Apparel & Merch and the Lafferty story. Use a general **Start a project** link when a brand spans several disciplines and the chapter provides no clear match. At the bottom of the directory, offer **Start a project** for someone ready to reach out and **Explore services** for someone choosing a deliverable. [Start a Project brief](start-a-project.md) · [Services index brief](services-index.md)

## Viewer and return behavior

Keep an identifiable return control within stories entered from Work. Preserve the original card, filters, keyboard focus and scroll position. Use the same content for the overlay and the standalone, shareable story. The family-sheet section of Under the Glass is the detail interaction reference. [Under the Glass](../../design/logo-concepts/d-loupe.html#work)

On desktop the complete story scrolls inside a wide, centered dialog. On a phone it opens at roughly 70% of the available height. Drag the handle up or choose **Expand** to fill the screen. Drag down or choose **Collapse** to return to the shorter height. Swipes in the artwork scroll the story. Changing drawer height preserves the chapter and reading position. Close works at both sizes.

Give dense concept sheets, linework, patterns and texture maps an explicit **Inspect detail** control. A pointer can move the magnifier. Touch and keyboard users can inspect the same detail without hovering or dragging the drawer. Keep the full composition available for context. Fetch the larger image on request. A failed detail image should leave the ordinary image and story readable.

All cards link to the canonical brand URL. Back closes the viewer, Forward reopens it, and refresh or a new tab renders the standalone story. A URL with a chapter fragment lands at that chapter. Ordinary links and server-rendered content support visitors browsing with JavaScript disabled. The directory needs covers and card information on first load. The selected brand supplies its own chapters and larger assets when opened.

## Evidence for the next design pass

- Verify that the featured cover, caption and chapter refer to the same engagement, and that renders and mockups are labeled accurately. Use the prepared project artwork and let the latest approved curation supply the remaining directory.
- Follow the Golf filter to Waterbury, open and close the phone drawer, and verify that focus returns to the same cover. Open that same story as a direct link and check that its brief action reaches the correct inquiry with the intended reference.

## Four pilot stories

### Greenfield Union School District · `greenfield`

Open on the district seal. In **District concepts**, show the circular-seal and shield sheets side by side from the first presentation. In **Refinement**, use the annotated tree-and-book seal from the second presentation, the selected type and palette, and comparable details from rounds three and four. In **School identities**, show how individual marks sit within the district family. Use a district application such as a letterhead or card proof when its attribution and use are confirmed. The numbered presentations document this engagement and can teach the Logo Design process without making four rounds a universal package promise.

### Lafferty Daniels · `lafferty-daniels`

Open on the Waterbury finished polo and hat presentation. In **Waterbury**, show the original flag repeat, a legible repeat detail, then the polo and cap together. Describe how surface area changes the scale of the pattern and mark. In **Brand kit**, pair the script, reversed signature, flag monogram and patch emblem. In **Seasonal golf wear**, follow with the Summer 2024 polo colorway sheet. Keep Waterbury and Summer 2024 visibly identified as separate collections.

### MNT · `mnt`

Open on the completed Golfing Bear. The **Golfing Bear** chapter contains the isolated body-and-club linework, the character-color layers, the complete landscape and the shirt mockup. The original pencil or Procreate sketch still needs Brandon’s identification. The embedded golfer is a pose reference. In **Surf and hockey**, identify each illustration individually. In **Halloween**, show Pumpkin Head and Headless Horseman as distinct works. Use the golf sequence for the Illustration service. The broader family belongs here.

### Dead Coast / WestCose World · `westcose-world`

Use an in-game view to introduce the studio project. **In-game apparel** follows one graphic from flat art to shirt atlas to the dressed character. **Deck graphics** pairs the same Dead Coast graphic with its exported texture and deck preview. **Pier signage** follows artwork through model preparation and assembly into its actual scene. Include the playable World link and retain original, generated, adapted and third-party credits. Label a cutout, render or promotional image according to what it actually shows.

The Dead Coast archive adds nine galleries for deck artwork, perk designs, perk icons, building graphics, Reclamation Center branding, company posters, zombie posters, stickers and the game identity. The [extraction guide](asset-extraction.md#dead-coast-and-westcose-illustration) maps each gallery to its final source folder.

## Inventory for all 27 project URLs

The slug in each row completes `/portfolio/[slug]/`. Source folders are relative to the iCloud Designs root. Working files and review exports are evidence for an editor. Publication and attribution decisions are recorded separately. The four pilot rows point to the detailed sequences above.

| Brand URL slug | Archive folder and a source to open | Chapter and artwork to gather |
| --- | --- | --- |
| `greenfield` | Greenfield<br>`School District/Presentation.pdf, pp. 3–4` | District identity, four presentation rounds, school marks and stationery. |
| `lafferty-daniels` | Lafferty Daniels<br>`Waterbury/Final/Flag Polo and Hat-01.jpg` | Waterbury repeat and polo, brand kit and patch system, seasonal golf wear. |
| `mnt` | MNT<br>`Golf/Golfing Bear.ai, artboard 1` | Golfing Bear layers and tee, surf and hockey variants, Halloween artwork. |
| `westcose-world` | WestCoseDesigns/Dead Coast + game repository<br>`Dead Coast Seagull Mascot Logo.psd` | In-game apparel, deck graphics, pier sign, scene and credits. |
| `vested` | Vested<br>`Vested Barber Shirts.jpg` | Show the clothing signature and alternate lockups, then the barber-shirt graphic. |
| `full-cycle-glass` | Full Cycle Glass<br>`Final/Full Cycle.png` | Pair the wordmark colorway sheet with the final signature and show legibility on its intended grounds. |
| `hillbilly-flannel` | Hillbilly Flannel<br>`ideas-01.jpg` through `ideas-06.jpg`, `Pattern 2.png` and `Final` | Show the six ideas, one hat pattern and three finished graphics. |
| `eightysixd` | 86'D<br>`86'd & CO hats official.jpg` | Map the identity family to the cap presentation. Identify which mark occupies the smaller placement. |
| `nineteenth-hole` | 19th Hole<br>`Patch Final/19th patch.jpg` | Show the golf mark family and a close view of the patch design. |
| `kern-energy` | Kern Energy<br>`Ideas/closer/final/Hydrogen Recovery_ Energy in Motion.png` | Keep the principal Hydrogen Recovery poster and its alternate together. Describe illustration and composition as concept work. |
| `west-coast-construction` | West Coast Construction<br>`WCC Ideas-01.jpg` | Follow the ideas sheet to the saw-blade signature, door hanger and workwear artwork. |
| `simply-decorated` | Simply Decorated + website repository<br>`Flyers/estate flyer 13 Print.jpg` | Separate the birdcage identity and estate-sale print work from the responsive website chapter. Credit the underlying photography. |
| `proformance` | Proformance<br>`Designs/Performance Diesel-02.jpg` | Show diesel lettering and turbo illustration followed by the Dyno Night flyer. |
| `nutra-zone` | Nutra Zone<br>`Final Designs`, `Final Tren Twins/Social Media` and `Death Metal` | Show the logo and apparel designs, Tren Twins event graphics and Death Metal collection in three chapters. |
| `cal-coast` | Cal Coast<br>`60 years-02.jpg` | Follow the truck and industrial landscape through the anniversary illustration variants. |
| `strands-co` | Strands Co<br>`Hats-01.jpg` | Show the collection sheet, coordinated sweatsuit and headwear as named applications. |
| `puck-heads` | Puck Heads<br>`Puck Head Jersey 2-01.jpg` | Follow the hockey character to jersey placement, using the alternate jersey proof where it shows a meaningful change. |
| `westcose-illustration` | OneDrive Desktop/Portfolio | Show selected posters, characters, automotive art, studio marks and client illustrations. |
| `hog` | Hog<br>`Hog 2-02.jpg` | Use the public brand name Line Hawg. Show the lineman illustration, lettering and compact patch. |
| `lobos` | Lobos<br>`Lobos Ideas-01.jpg` | Pair wolf-and-tools concepts with the final Lobos Construction signature. |
| `purple-riot` | Purple Riot<br>`Purple riot-02.jpg` | Trace lettering and illustrated elements across concept artwork and the apparel composition. |
| `yorba` | Yorba<br>`V2/Presentation 2.pdf, pp. 1–2` | Use the selected V2 presentation pages to compare terrain symbols and type. Describe them as concept presentations. |
| `runnin-rowdy` | Runnin' Rowdy<br>`Final/Runnin Rowdy-04.png` | Show the script signature, slanted frame and a second final variation at comparable scale. |
| `conspiracy-cards` | Conspiracy Cards<br>`Final/Mock Display.png` | Connect emblem and lettering to the retail display mockup and themed box designs. |
| `lamberts-mobile-mechanic` | Lamberts Mobile Mechanic<br>`Lamberts Mobile Mechanic 2-01.jpg` | Compare the concept sheet with the finished badge and compact monogram. |
| `grape` | GRAPE<br>`Grape Text Solar.png` | Distinguish the Solar Project lettering from the illustrated graphic treatments. |
| `boss-plumbing` | Boss Plumbing<br>`Boss Plumbing-02.jpg` | Follow the BP monogram and wordmark into the vehicle-wrap presentation. Describe the mockup as a design proof. |

Keep Med-Ed Angels and KW Investigations excluded from logo-design attribution. Garces High School remains deferred. Respect the existing secondary placement of Vested, 19th Hole and Full Cycle Glass within the archive. Use the project inventory for the current 27 before adding brands from the wider archive. [Curation decisions](../../content/portfolio-curation.json) · [Source directories](../../content/portfolio-date-evidence.json) · [Export workflow](asset-extraction.md)
