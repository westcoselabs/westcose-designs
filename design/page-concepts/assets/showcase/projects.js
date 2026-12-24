/* Work E · Showcase: the twelve sample projects.
   Roles, summaries and piece names follow content/portfolio-preview.json. The close-up captions are new copy.
   room  = [wall color, light on the wall, "light" when the text on it should be dark]
   dive  = close-ups the scroll flies through: [x, y, share of the artwork's width in view, caption]
   plate = one full-height piece. kinds: cut (floats on color) · bleed (art that is already on black)
           scene (photo, edge to edge) · tee (front turns to back) · wipe (linework to color) · duo (two halves) */
window.SHOWCASE = (() => {
  const T = "assets/showcase/tees/";
  const SAND = ["#d8b27c", "#efd2a4", "light"], BLACK = ["#000000", "#000000"];
  /* id: [folder in content/proof-media, width, height, has a small file, has a full-size file] */
  const MEDIA = {
    "bellefield-chest-badge": ["illustration/bellefield/final-artwork/",1600,1600,1,1],
    "bellefield-desert-rattlesnake": ["illustration/bellefield/final-artwork/",1600,1522,1,1],
    "blue-collar-country-club-badge": ["logo-design/blue-collar/final-marks/",1281,1600,1,1],
    "blue-collar-graveyard-golfer": ["logo-design/blue-collar/alternate-lockups/",1200,1600,1,1],
    "blue-collar-skeleton-lockup": ["logo-design/blue-collar/final-marks/",1200,1600,1,1],
    "blue-collar-swinging-golfer": ["logo-design/blue-collar/alternate-lockups/",1122,1402,1,1],
    "burgersfield-chest-lockup": ["illustration/burgersfield/final-artwork/",1600,1600,1,1],
    "burgersfield-green-impala": ["illustration/burgersfield/final-artwork/",1600,785,1,1],
    "burgersfield-lowrider-composition": ["illustration/burgersfield/final-artwork/",1600,1313,1,1],
    "burgersfield-red-impala": ["illustration/burgersfield/final-artwork/",1600,584,1,1],
    "burgersfield-sign-render": ["illustration/burgersfield/final-artwork/",1600,1252,1,1],
    "finish-fx-snake-monochrome": ["illustration/finish-fx/snake-gun/",1600,1600,1,1],
    "finish-fx-snake-shield": ["illustration/finish-fx/snake-gun/",1350,1600,1,1],
    "finish-fx-snake-spray-gun": ["illustration/finish-fx/snake-gun/",1079,1600,1,1],
    "getting-fishy-bluefin": ["illustration/getting-fishy/bluefin/",1600,1600,1,1],
    "gutter-raised-living-in-sin": ["illustration/gutter-raised/living-in-sin/",1600,1600,1,1],
    "gutter-raised-praying-skull": ["illustration/gutter-raised/living-in-sin/",1091,1600,1,1],
    "gutter-raised-winged-demon": ["illustration/gutter-raised/living-in-sin/",1600,1600,1,1],
    "mnt-character": ["illustration/mnt/",1196,1600,1,1],
    "mnt-golf": ["illustration/mnt/",1252,1600,1,1],
    "mnt-linework": ["illustration/mnt/",1196,1600,1,1],
    "nutra-zone-death-metal-sword": ["logo-design/nutra-zone/death-metal/",1280,1600,1,1],
    "nutra-zone-death-metal-wordmark": ["logo-design/nutra-zone/death-metal/",1280,1600,1,1],
    "westcose-art-kraken": ["illustration/westcose-portfolio/posters/",1280,1600,1,1],
    "westcose-art-low-tide-high-risk": ["illustration/westcose-portfolio/posters/",1280,1600,1,1],
    "westcose-art-pool-shark": ["illustration/westcose-portfolio/characters/",1200,1600,1,1],
    "westcose-art-pool-shark-character": ["illustration/westcose-portfolio/characters/",1067,1600,1,1],
    "westcose-art-sunshine-shadows": ["illustration/westcose-portfolio/posters/",1080,1350,1,1],
    "westcose-summer-2025-sunshine-shadows-flat-lay": ["apparel/westcose-shop/summer-2025/mockups/",1067,1600,1,1],
    "westcose-summer-2025-sunshine-shadows-surfboard": ["apparel/westcose-shop/summer-2025/campaign/",1080,1350,1,1],
    "westcose-summer-2026-low-tide-high-risk-back": ["apparel/westcose-shop/summer-2026/mockups/",1080,1080,1,1],
    "westcose-summer-2026-low-tide-high-risk-motel": ["apparel/westcose-shop/summer-2026/campaign/",1122,1402,1,1],
    "westcose-summer-2026-low-tide-high-risk-room": ["apparel/westcose-shop/summer-2026/campaign/",1122,1402,1,1],
    "westcose-summer-2026-motel-front": ["apparel/westcose-shop/summer-2026/mockups/",1080,1080,1,1],
  };
  const projects = [
    { slug: "finish-fx", title: "Snake & Shield", client: "Finish FX", role: "Illustrated logo & apparel", action: "Start an illustration project",
      summary: "A gold snake wraps around a paint sprayer, breaking the edge of a black shield. The smaller badge puts the FX initials in the foreground.",
      room: ["#5a2c14", "#a05a2a"], art: "finish-fx-snake-spray-gun",
      dive: [[.58, .24, .62, "Open jaw, forked tongue"], [.46, .5, .68, "Coiled around the spray gun"], [.53, .9, .5, "The rattle breaks the shield"]],
      plates: [
        { kind: "duo", items: [
          { title: "One-color version", id: "finish-fx-snake-monochrome", room: BLACK, fill: 1.5 },
          { title: "Finish FX shield", id: "finish-fx-snake-shield", room: SAND }] },
        { kind: "tee", title: "Shield on the chest", back: "Snake across the back", room: ["#c8551f", "#ee8a45", "light"], srcs: [T + "finish-fx-front.webp", T + "finish-fx-back.webp"] }] },
    { slug: "low-tide-high-risk", title: "Low Tide, High Risk", client: "WestCose Designs", role: "Illustration & apparel", action: "Start an illustration project",
      summary: "A motel sign, a breaking wave and the reflection in a pair of sunglasses set the scene. The full print fills the back of the tee, with a small motel crest on the front.",
      room: BLACK, bleed: true, art: "westcose-art-low-tide-high-risk",
      dive: [[.58, .43, .42, "A skeleton in the lens"], [.79, .37, .36, "A skull in the smoke"], [.2, .69, .36, "The WestCose Motel"]],
      plates: [
        { kind: "tee", title: "Motel crest on the chest", back: "Full print on the back", room: ["#d9481c", "#ff8040", "light"], srcs: [T + "low-tide-front.webp", T + "low-tide-back.webp"] },
        { kind: "scene", title: "Motel setting", id: "westcose-summer-2026-low-tide-high-risk-motel", at: "52% 40%" },
        { kind: "scene", title: "Room setting", id: "westcose-summer-2026-low-tide-high-risk-room", at: "50% 45%" }] },
    { slug: "burgersfield", title: "Burgersfield", client: "Burgersfield", role: "Lowrider illustration & lettering", action: "Start an illustration project",
      summary: "Two Impalas frame a roadside sign against a Central Valley sunset. The smaller chest graphic keeps the name and swaps the cars for crossed spatulas.",
      room: ["#4a1140", "#a12b63"], art: "burgersfield-lowrider-composition",
      dive: [[.64, .2, .36, "The roadside sign"], [.3, .45, .4, "Pumpjacks and palms"], [.44, .77, .5, "Green Impala, front end up"]],
      plates: [
        { kind: "duo", items: [
          { title: "Red Impala", id: "burgersfield-red-impala", room: ["#f0a72c", "#ffd267", "light"] },
          { title: "Green Impala", id: "burgersfield-green-impala", room: ["#cf3527", "#f5674a"] }] },
        { kind: "cut", title: "California chest lockup", id: "burgersfield-chest-lockup", room: ["#0d5257", "#1f8a8d"] },
        { kind: "cut", title: "Dimensional sign", id: "burgersfield-sign-render", room: ["#e8762a", "#ffb35c", "light"] }] },
    { slug: "kraken", title: "Kraken", client: "WestCose Designs", role: "Poster illustration", action: "Start an illustration project",
      summary: "Orange tentacles climb a brick lighthouse while waves break around its base.",
      room: BLACK, bleed: true, over: 1.36, art: "westcose-art-kraken",
      dive: [[.5, .22, .44, "The lantern room"], [.66, .55, .42, "Suckers, one by one"], [.38, .8, .5, "Waves at the base"]], plates: [] },
    { slug: "sunshine-shadows", title: "Sunshine & Shadows", client: "WestCose Designs", role: "Illustration & apparel", action: "Start an illustration project",
      summary: "Yellow petals trace the contours of a skull, framed by hand-drawn lettering and deep green foliage.",
      room: BLACK, bleed: true, art: "westcose-art-sunshine-shadows",
      dive: [[.4, .33, .56, "Petals around the skull"], [.66, .62, .54, "Gold and shadow"]],
      plates: [
        { kind: "scene", title: "On the hanger", id: "westcose-summer-2025-sunshine-shadows-surfboard", at: "50% 45%" },
        { kind: "scene", title: "Front and back", id: "westcose-summer-2025-sunshine-shadows-flat-lay", at: "50% 55%" }] },
    { slug: "mnt", title: "Golfing Bear", client: "MNT", role: "Character illustration & apparel", action: "Start an illustration project",
      summary: "The swing starts with a few clean outlines. Color, grass and a striped sunset build out the scene for the back of the shirt.",
      room: ["#e9cf94", "#fbeac2", "light"], art: "mnt-golf",
      dive: [[.36, .27, .5, "Eyes on the ball"], [.62, .2, .5, "Top of the follow-through"], [.45, .82, .66, "Drips under the turf"]],
      plates: [
        { kind: "wipe", title: "Linework", back: "Color", room: ["#ffffff", "#ffffff", "light"], ids: ["mnt-linework", "mnt-character"] },
        { kind: "tee", title: "Bear on the chest", back: "Full scene on the back", room: ["#c9281f", "#f05a44"], srcs: [T + "mnt-front.webp", T + "mnt-back.webp"] }] },
    { slug: "getting-fishy", title: "Getting Fishy", client: "Getting Fishy", role: "Bluefin character illustration", action: "Start an illustration project",
      summary: "The bluefin stretches across the entire character. Red flames behind the skeleton pick out the cool blues in the fish.",
      room: BLACK, bleed: true, art: "getting-fishy-bluefin",
      dive: [[.51, .31, .36, "Under the cap"], [.76, .5, .4, "The bluefin"]], plates: [] },
    { slug: "bellefield", title: "Bellefield", client: "Bellefield", role: "Desert illustration & shirt graphics", action: "Start an illustration project",
      summary: "A rattlesnake coils around a broken solar panel in the Mojave. The Joshua tree from the scene becomes a small chest badge.",
      room: ["#15424d", "#2f8189"], art: "bellefield-desert-rattlesnake",
      dive: [[.63, .56, .4, "Fangs out"], [.5, .77, .44, "The broken solar panel"], [.22, .34, .4, "The Joshua tree"]],
      plates: [
        { kind: "cut", title: "Mojave chest badge", id: "bellefield-chest-badge", fill: 1.34, room: ["#23382a", "#4c7152"] },
        { kind: "cut", title: "Full print on the back", file: T + "bellefield-back.webp", room: ["#dd9130", "#f8c469", "light"] }] },
    { slug: "blue-collar", title: "Blue Collar Country Club", client: "Blue Collar", role: "Skeleton golfer & club marks", action: "Start a project",
      summary: "A skeleton golfer in work clothes anchors the club lettering. The golf tee gives the smaller wordmark its shape.",
      room: ["#14402f", "#2f7457"], art: "blue-collar-skeleton-lockup",
      dive: [[.5, .22, .5, "Hard hat and a straw"], [.5, .87, .76, "Country Club script"]],
      plates: [
        { kind: "bleed", title: "Swinging golfer badge", id: "blue-collar-swinging-golfer", room: BLACK },
        { kind: "cut", title: "Country Club badge", id: "blue-collar-country-club-badge", fill: 1.1, up: -18, room: ["#1c2b4a", "#3f5c92"] },
        { kind: "bleed", title: "Graveyard golfer", id: "blue-collar-graveyard-golfer", room: BLACK }] },
    { slug: "pool-shark", title: "Pool Shark", client: "WestCose Designs", role: "Character & poster", action: "Start an illustration project",
      summary: "A shark lines up the break in a vintage championship poster. The isolated character shows the cue, cap and stance without the lettering.",
      room: BLACK, bleed: true, art: "westcose-art-pool-shark",
      dive: [[.45, .38, .56, "All teeth"], [.36, .82, .56, "High-tops on the move"]],
      plates: [{ kind: "cut", title: "Lining up the break", id: "westcose-art-pool-shark-character", room: ["#a95a1c", "#e09a4c"], edge: true }] },
    { slug: "gutter-raised", title: "Living in Sin", client: "Gutter Raised", role: "Apparel graphics", action: "Start an apparel project",
      summary: "Living in Sin pairs turquoise skulls with cream lettering. The shirt series tests how the individual figures work apart from the main composition.",
      room: ["#23183f", "#54418f"], art: "gutter-raised-living-in-sin",
      dive: [[.24, .34, .36, "The devil"], [.5, .4, .42, "A crown of thorns"], [.76, .36, .36, "The angel"]],
      plates: [
        { kind: "cut", title: "Praying skull", id: "gutter-raised-praying-skull", room: ["#b51f28", "#e9504a"] },
        { kind: "cut", title: "Winged demon", id: "gutter-raised-winged-demon", room: ["#0d565a", "#239396"] }] },
    { slug: "nutra-zone-death-metal", title: "Death Metal", client: "Nutra Zone", role: "Custom lettering & apparel", action: "Start an apparel project",
      summary: "Jagged cream lettering forms a dense silhouette across a black shirt. A matching sword graphic extends the collection.",
      room: BLACK, bleed: true, art: "nutra-zone-death-metal-wordmark",
      dive: [[.3, .33, .5, "Hand-drawn thorns"], [.5, .82, .4, "The NZ mark"]],
      plates: [
        { kind: "bleed", title: "Sword graphic", id: "nutra-zone-death-metal-sword", room: BLACK },
        { kind: "tee", title: "Lettering on the front", back: "Sword down the back", room: ["#7d1512", "#c23a2c"], srcs: [T + "death-metal-front.webp", T + "death-metal-back.webp"] }] }
  ];
  const url = (id, size = "") => `../../content/proof-media/${MEDIA[id][0]}${id}${size}.webp`;
  return { projects, media: id => ({ w: MEDIA[id][1], h: MEDIA[id][2], src: url(id),
    small: MEDIA[id][3] ? url(id, "-small") : url(id), full: MEDIA[id][4] ? url(id, "-full") : url(id) }) };
})();
