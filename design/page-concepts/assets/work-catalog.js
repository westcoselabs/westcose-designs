/* Local review catalog for C and D. Reuse A/B's project records, but keep the
   newer collections separate from the approved 27 in portfolio-curation.json. */
(() => {
  const bySlug = Object.fromEntries(WC_BRANDS.map(b => [b.s, b]));
  const art = (f, c, bg) => ({ f, c, bg });
  const chapter = (id, t, c, img) => ({ id, t, c, img });
  const illustration = "illustration", apparel = "apparel-merchandise", logo = "logo-design";
  const add = (s, t, role, disc, aud, bg, brief, entries) => {
    const ch = entries.map(([id, heading, note, files]) => chapter(id, heading, note,
      files.map(([key, caption, ground]) => art(
        (s === "blue-collar" ? logo : illustration) + "/" + s + "/" + id + "/" + s + "-" + key, caption, ground))));
    bySlug[s] = {s, t, role, disc, aud, bg, brief, ch, cover: ch[0].img[0], recent: true};
  };
  add("burgersfield", "Burgersfield", "Lowrider illustration and lettering", [illustration, logo], ["lifestyle"], "#261527",
    "Two Impalas frame a roadside sign against a Central Valley sunset. The smaller chest graphic keeps the name and swaps the cars for crossed spatulas.", [
    ["final-artwork", "Lowriders", "The grilles face in opposite directions, leaving the center of the illustration open for the sign.", [
      ["lowrider-composition", "Burgersfield sunset artwork"], ["green-impala", "Green Impala"], ["red-impala", "Red Impala"],
      ["chest-lockup", "California chest graphic"], ["sign-render", "Dimensional sign render", "#e6ddd2"]]]
  ]);
  add("bellefield", "Bellefield", "Desert illustration and shirt graphics", [illustration, apparel], ["industrial-trade"], "#171917",
    "A rattlesnake coils around a broken solar panel in the Mojave. The Joshua tree from the scene becomes a small chest badge.", [
    ["final-artwork", "Mojave artwork", "The large back print holds the landscape. A circular badge reduces it to a single desert silhouette.", [
      ["desert-rattlesnake", "Rattlesnake and solar panels"], ["chest-badge", "Joshua tree chest badge"]]],
    ["mockups", "On the shirt", "The mockup pairs the badge with the full back graphic.", [["tee-mockup", "Front and back shirt mockup"]]]
  ]);
  add("blue-collar", "Blue Collar Country Club", "Golf mascot and lettering", [logo, illustration], ["golf"], "#153c32",
    "A skeleton golfer in work clothes anchors the club lettering. The golf tee gives the smaller wordmark its shape.", [
    ["final-marks", "Club marks", "The character stands on its own or between two lines of lettering.", [
      ["skeleton-lockup", "Club signature"], ["skeleton-mascot", "Golfer mascot"], ["country-club-badge", "Golf tee badge"]]],
    ["alternate-lockups", "Alternate marks", "A full swing and a leaning pose change the silhouette around the name.", [
      ["swinging-golfer", "Swinging golfer badge"], ["graveyard-golfer", "Graveyard golfer"]]]
  ]);
  add("finish-fx", "Finish FX", "Apparel graphics and van wrap", [illustration, apparel, logo, "print-design"], ["industrial-trade"], "#211e1a",
    "Three applications for Finish FX, from a gold snake on a painter’s shield to flame graphics along a van.", [
    ["snake-gun", "Snake and spray gun", "The snake wraps around the spray gun. The shield can carry the illustration or just the FX initials.", [
      ["snake-spray-gun", "Full color shield"], ["snake-monochrome", "One-color version"], ["snake-shield", "FX monogram"], ["snake-tee-mockups", "Shirt mockups"]]],
    ["babies", "Only Babies Need Bottles", "The devil character fills the back of the shirt. A circular Gates of Insanity mark fits on the chest.", [
      ["babies-concept", "Character concept"], ["babies-graphic", "Finished character"], ["babies-gates-badge", "Gates of Insanity"], ["babies-tee-mockups", "Shirt mockups"]]],
    ["van", "Flame wrap", "Two treatments travel different distances along the side panels.", [
      ["van-flames", "Van wrap mockup"], ["van-comparison", "Original van and two wrap options"]]]
  ]);
  add("getting-fishy", "Getting Fishy", "Bluefin character illustration", [illustration], ["lifestyle"], "#132936",
    "The bluefin stretches across the entire character. Red flames behind the skeleton pick out the cool blues in the fish.", [
    ["bluefin", "Bluefin", "A close look at the scales, fin shapes and linework around the skeleton’s hands.", [["bluefin", "Bluefin illustration"]]]
  ]);
  add("gutter-raised", "Gutter Raised", "Living in Sin apparel graphics", [illustration, apparel], ["streetwear"], "#151719",
    "Living in Sin pairs turquoise skulls with cream lettering. The shirt series tests how the individual figures work apart from the main composition.", [
    ["living-in-sin", "Living in Sin", "The lettering, praying skull and winged figure can each hold a separate placement.", [
      ["living-in-sin", "Full illustration"], ["living-in-sin-wordmark", "Two-line signature"], ["winged-demon", "Winged demon"], ["praying-skull", "Praying skull"]]],
    ["mockups", "Shirt placements", "Four front and back pairings show how much detail fits at each scale.", [["tee-mockups", "Shirt mockups"]]]
  ]);
  add("glove-up", "Glove Up", "Boxer character and framing", [illustration], ["lifestyle"], "#292930",
    "A skull-faced boxer in a guard stance, drawn in black and white. The forward glove breaks the frame.", [
    ["final-artwork", "The boxer", "Compare the freestanding character with the framed version.", [["boxer", "Isolated boxer"], ["boxer-framed", "Framed artwork"]]]
  ]);

  const mnt = bySlug.mnt;
  mnt.brief = "Brandon Francis drew Golfing Bear for MNT. A small bear head sits on the chest, leaving the whole back of the shirt for the swing.";
  mnt.ch[0].c = "The body and club establish the swing. Color separates the figure from the trees before the red sky and floating green complete the scene.";
  mnt.ch[0].img[1].c = "Character color layers.";
  mnt.ch[0].img[3].c = "Chest and back placements on the shirt mockup.";
  mnt.ch[2].c = "Pumpkin Head keeps the bear’s silhouette. Headless Horseman fills a separate moonlit scene.";
  const gf = bySlug.greenfield;
  gf.brief = "One district seal connects six distinct school identities. The tree grows from an open book, framed by the district name.";
  gf.ch[1].c = "The second presentation settles on the tree and book. Compare the type, rings and spacing through the third and fourth rounds.";
  gf.ch[2].c = "The color seal becomes a one-ink mark and a horizontal signature for narrower placements.";
  const ld = bySlug["lafferty-daniels"];
  const [water, kit, seasonal] = ld.ch;
  ld.brief = "For Waterbury, a tiny flag repeats across a white polo. The cap trades that pattern for a single tournament mark.";
  ld.cover = water.img[1];
  kit.img.push({...water.img.pop(), c:"Brand kit cap mockups."});
  seasonal.img = [{...kit.img.splice(5, 1)[0], c:"Summer 2024 polo colorways."}];
  seasonal.c = "A separate Summer 2024 collection compares twelve polo treatments on one sheet.";
  water.c = "The polo gives the flag room to repeat. On the shorter crown of the cap, the Waterbury Open name needs one uninterrupted field.";
  water.img[1].c = "Waterbury polo and cap design proof.";
  kit.c = "The script reads across a cap. The flag and patch keep the identity legible in more compact spaces.";
  const world = bySlug["westcose-world"];
  world.brief = "WestCose World is Brandon’s playable studio project. Follow the graphics from flat artwork into the Dead Coast Loadout, onto the skater and out to the pier.";
  const [shirt, deck, pier, identity] = world.ch;
  const capture = (name, c) => ({src: "assets/game/cap/desk-" + name + ".webp", c});
  shirt.img[2].c = "Dressed character preview, back view.";
  shirt.c = "Low Tide, High Risk wraps around the shirt using a texture atlas. The Loadout captures show a second design, Gullty as Charged, from both sides.";
  shirt.img.push(capture("6-front", "Loadout capture, chest placement"), capture("7-back", "Loadout capture, back placement"));
  deck.img[2].c = "Mascot Classic deck cutout.";
  deck.img.push(capture("3-board-picked", "Mascot Classic selected in the Loadout"));
  pier.c = "The sign starts with WestCose lettering. A generated sign top joins a structure prepared in Blender before placement in the scene.";
  identity.img[3].c = "Promotional key art.";
  const gallery = (dir, title, names) => chapter(dir, title, "", names.split(" ").map(key => ({
    f: "illustration/westcose-world/" + dir + "/dead-coast-" + dir + "-" + key,
    c: key.replaceAll("-", " ").replace(/^./, s => s.toUpperCase()),
    pv: ["coastal-crest","world-in-red"].includes(key) ? "Generated" : ""
  })));
  world.ch = [shirt, deck, pier, identity,
    gallery("boards", "Deck artwork", "seagull-mascot wave-rider skeleton-at-sea motel-sunset keep-out skateboard-collage never-nothing coastline-map fish-skeleton coastal-club coastal-crest world-in-red"),
    gallery("perk-art", "Perk designs", "kick-push lifeline pelican-pouch deadeye-drip quick-rack thick-skull trigger-happy"),
    gallery("perk-icons", "Perk icons", "skate-shoes life-ring pelican-pouch deadeye quick-reload diving-helmet automatic-fire"),
    gallery("building-art", "Building graphics", "gallery-wall graffiti-stencil westcose-graffiti graffiti-collage westcose-or-nothing shop-banner studio-collage"),
    gallery("reclamation-branding", "Reclamation Center", "horizontal-signature stacked-signature plant-access process-area process-control authority-badge reclamation-center authority-sign plant-stencil"),
    gallery("company-posters", "Company posters", "every-drop-deserves-a-second-chance keep-the-coast-clean making-waves nothing-goes-to-waste-clean-water nothing-goes-to-waste-treatment-plant we-do-the-dirty-work"),
    gallery("zombie-posters", "Zombie posters", "good-dogs-bad-water night-shift-worker nothing-goes-to-waste-outfall nothing-goes-to-waste-operator quarantine-division surf-skate-zombie the-night-shift"),
    gallery("stickers", "Stickers", "diving-gull dead-coast-lettering fish-chips gullty-as-charged local-menace beware-of-the-locals fishbones pier-pressure spilled-drink gull-with-a-can beach-chair drunk-seagull-social-club off-duty dead-coast-pier cooler-raid gull-in-sunglasses")
  ];

  const studio = bySlug["westcose-illustration"];
  const summer = (name, c, kind="campaign") => art("apparel/westcose-shop/summer-2026/" + kind + "/westcose-summer-2026-" + name, c);
  const summer25 = (name, c, kind="campaign") => art("apparel/westcose-shop/summer-2025/" + kind + "/westcose-summer-2025-" + name, c);
  studio.ch.unshift(chapter("low-tide", "Low Tide, High Risk", "The poster’s tight crop keeps the sunglasses and skulls together within the back print. The motel appears in the artwork and again in the Summer 2026 campaign.", [
    {...studio.cover, c:"Original poster composition"}, summer("low-tide-high-risk-back","Back print mockup","mockups"),
    summer("low-tide-high-risk-motel","Summer 2026 campaign, motel"), summer("low-tide-high-risk-room","Summer 2026 campaign, room")
  ]), chapter("summer-2026", "Summer 2026", "The stacked sign and the arched WestCose or Nothing lettering use a single light ink on black.", [
    summer("westcose-designs-sign-flat-lay","Sign graphic, flat lay","mockups"), summer("westcose-designs-night","Night campaign"),
    summer("westcose-or-nothing-flat-lay","WestCose or Nothing, flat lay","mockups"), summer("westcose-or-nothing-storefront","Storefront campaign")
  ]), chapter("summer-2025", "Summer 2025", "The Surf & Turf collection puts a small chest graphic opposite the larger illustration. Sunshine Shadows pairs sunflowers with skulls.", [
    summer25("surf-turf-chest-art","Surf & Turf chest art","artwork"), summer25("surf-turf-back","Surf & Turf back print","mockups"),
    summer25("surf-turf-campaign","Surf & Turf campaign"), summer25("surf-turf-deck","Surf & Turf deck campaign"),
    summer25("sunshine-shadows-flat-lay","Sunshine Shadows, flat lay","mockups"), summer25("sunshine-shadows-surfboard","Sunshine Shadows campaign")
  ]));
  studio.ch.find(c => c.id === "posters").img.shift();
  const card = bySlug["conspiracy-cards"];
  const [mark, display, boxes] = card.ch[1].img;
  card.cover = display;
  card.ch[1].img = [{...mark,c:"Eye emblem and lettering."}, {...display,c:"Retail display mockup."}, {...boxes,c:"Moon Landing box treatments."}];
  bySlug.grape.ch[0].img.forEach((img,i) => img.c = ["Solar Project illustration","Lettering studies","Illustrated poster treatment"][i]);
  bySlug.hog.ch[0].img[1].c="Compact patch artwork";
  bySlug.hog.ch[0].img[2].c="JL Edition lettering around the lineman";
  bySlug.yorba.ch[0].c="Two concept presentations explore how the terrain can form the letter Y.";
  bySlug.vested.ch[0].img[0].c="Barber shirt mockups";
  gf.ch[2].img[1].c="One-color seal";
  bySlug["full-cycle-glass"].ch[0].img[0].c="Red and white signature";
  bySlug["kern-energy"].brief = "Two Hydrogen Recovery poster concepts frame an industrial landscape with bold lettering.";
  bySlug["full-cycle-glass"].brief = "A layered script wordmark for Full Cycle Glass Gallery, with alternate color treatments.";
  const serviceArt = (key,c,bg) => ({src: "../../content/proof-media/service-designs/service-logo-"+key+".webp", c,bg});
  bySlug["full-cycle-glass"].ch[0].c = "The outline changes with the background to hold the edge of the script.";
  bySlug["full-cycle-glass"].ch[0].img.push(serviceArt("full-cycle-orange","Orange lettering"), serviceArt("full-cycle-sky","Blue lettering"));
  bySlug.vested.ch[0].img.unshift(serviceArt("vested-shield","Shield signature"),serviceArt("vested-hex","Hexagonal lockup"),serviceArt("vested-badge","Badge variation"));
  const caps = bySlug.eightysixd;
  caps.brief = "Crossed axes, a helmet and compact lettering give 86’D several options for headwear.";
  caps.ch[0] = chapter("caps","Marks for headwear","The helmet reduces the identity to one recognizable silhouette.",[
    serviceArt("eightysixd-head","Helmet mark"), serviceArt("eightysixd-axes","Crossed axes"), serviceArt("eightysixd-heritage","Heritage lettering"), {...caps.cover,c:"Lettering study"}
  ]);
  bySlug["nineteenth-hole"].ch[0].img.unshift(serviceArt("nineteenth-hole","Golf flag signature"));
  bySlug["nineteenth-hole"].ch[0].img[1].c = "Shield patch artwork.";
  bySlug["simply-decorated"].ch[1].c = "The birdcage signature anchors the estate-sale flyer. Photography belongs to the original photographer.";
  WC_DISC["web-interface"] = WC_DISC["web-design"];
  delete WC_DISC["web-design"];
  for (const b of Object.values(bySlug)) {
    b.disc = b.disc.map(k => k === "web-design" ? "web-interface" : k);
    if (!b.brief) b.brief = b.d;
    for (const c of b.ch) for (const m of c.img) {
      if (!m.c) m.c = m.f.split("/").pop().replace(/^(westcose-art|runnin-rowdy|nutra-zone|conspiracy-cards)-/, "").replaceAll("-", " ").replace(/\b\w/g, s => s.toUpperCase()).replace(/^Rr /,"RR ");
    }
  }
  window.workProjects = bySlug;
})();
