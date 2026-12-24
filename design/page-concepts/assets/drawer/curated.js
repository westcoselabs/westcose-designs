/* Work F: hand-made choices, laid over the generated projects.js.
   room  = [wall color, light on the wall, "light" when the text on it should be dark]
   dive  = optional close-ups: [x, y, share of the artwork's width in view, caption]
   plate = one screen. kinds: cut (floats on color) · bleed (art already on its own flat color) · print (flyer or sheet)
           scene (photo) · tee (turns front to back) · wipe (linework to color) · duo (two halves) */
window.CURATED = (() => {
  const SAND = ["#d8b27c", "#efd2a4", "light"], BLACK = ["#000000", "#000000"];
  return {
    /* shirts cut out of the supplied mockup sheets (assets/showcase/export-tees.py) */
    tees: { "finish-fx-front": [915, 1057], "finish-fx-back": [875, 1037], "bellefield-back": [669, 793], "mnt-front": [971, 1115], "mnt-back": [936, 1106],
      "death-metal-front": [1022, 808], "death-metal-back": [1022, 805], "low-tide-front": [790, 909], "low-tide-back": [767, 907] },
    /* automatic close-ups that landed somewhere dull */
    plain: ["strands-co", "proformance", "westcose-or-nothing", "runnin-rowdy-after-dark", "runnin-rowdy-dust-club"],
    skip: { "finish-fx-babies": [0], "purple-riot": [0], yeti: [2], "coastal-misfits": [0], grape: [2] },
    projects: {
      "finish-fx": { room: ["#5a2c14", "#a05a2a"],
        dive: [[.58, .24, .62, "Open jaw, forked tongue"], [.46, .5, .68, "Coiled around the spray gun"], [.53, .9, .5, "The rattle breaks the shield"]],
        plates: [
          { kind: "duo", items: [
            { title: "One-color version", id: "finish-fx-snake-monochrome", kind: "bleed", room: BLACK },
            { title: "Finish FX shield", id: "finish-fx-snake-shield", kind: "cut", room: SAND }] },
          { kind: "tee", title: "Shield on the chest", back: "Snake across the back", room: ["#c8551f", "#ee8a45", "light"], ids: ["finish-fx-front", "finish-fx-back"] }] },
      "low-tide-high-risk": {
        dive: [[.58, .43, .42, "A skeleton in the lens"], [.79, .37, .36, "A skull in the smoke"], [.2, .69, .36, "The WestCose Motel"]],
        plates: [
          { kind: "tee", title: "Motel crest on the chest", back: "Full print on the back", room: ["#d9481c", "#ff8040", "light"], ids: ["low-tide-front", "low-tide-back"] },
          { kind: "scene", title: "Motel setting", id: "westcose-summer-2026-low-tide-high-risk-motel", at: "52% 40%" },
          { kind: "scene", title: "Room setting", id: "westcose-summer-2026-low-tide-high-risk-room", at: "50% 45%" }] },
      burgersfield: { room: ["#4a1140", "#a12b63"],
        dive: [[.64, .2, .36, "The roadside sign"], [.3, .45, .4, "Pumpjacks and palms"], [.44, .77, .5, "Green Impala, front end up"]],
        plates: [
          { kind: "duo", items: [
            { title: "Red Impala", id: "burgersfield-red-impala", kind: "cut", room: ["#f0a72c", "#ffd267", "light"] },
            { title: "Green Impala", id: "burgersfield-green-impala", kind: "cut", room: ["#cf3527", "#f5674a"] }] },
          { kind: "cut", title: "California chest lockup", id: "burgersfield-chest-lockup", room: ["#0d5257", "#1f8a8d"] },
          { kind: "cut", title: "Dimensional sign", id: "burgersfield-sign-render", room: ["#e8762a", "#ffb35c", "light"] }] },
      /* The live summary also mentions a light beam and small boats, which are not in the artwork. */
      kraken: { summary: "Orange tentacles climb a brick lighthouse while waves break around its base.",
        dive: [[.5, .22, .44, "The lantern room"], [.66, .55, .42, "Suckers, one by one"], [.38, .8, .5, "Waves at the base"]] },
      "sunshine-shadows": {
        dive: [[.4, .33, .56, "Petals around the skull"], [.66, .62, .54, "Gold and shadow"]],
        plates: [
          { kind: "scene", title: "On the hanger", id: "westcose-summer-2025-sunshine-shadows-surfboard", at: "50% 45%" },
          { kind: "scene", title: "Front and back", id: "westcose-summer-2025-sunshine-shadows-flat-lay", at: "50% 55%" }] },
      mnt: { room: ["#e9cf94", "#fbeac2", "light"],
        dive: [[.36, .27, .5, "Eyes on the ball"], [.62, .2, .5, "Top of the follow-through"], [.45, .82, .66, "Drips under the turf"]],
        plates: [
          { kind: "wipe", title: "Linework", back: "Color", room: ["#ffffff", "#ffffff", "light"], ids: ["mnt-linework", "mnt-character"] },
          { kind: "tee", title: "Bear on the chest", back: "Full scene on the back", room: ["#c9281f", "#f05a44"], ids: ["mnt-front", "mnt-back"] }] },
      "getting-fishy": { dive: [[.51, .31, .36, "Under the cap"], [.76, .5, .4, "The bluefin"]] },
      bellefield: { room: ["#15424d", "#2f8189"],
        dive: [[.63, .56, .4, "Fangs out"], [.5, .77, .44, "The broken solar panel"], [.22, .34, .4, "The Joshua tree"]],
        plates: [
          { kind: "cut", title: "Mojave chest badge", id: "bellefield-chest-badge", room: ["#23382a", "#4c7152"] },
          { kind: "cut", title: "Full print on the back", id: "bellefield-back", room: ["#dd9130", "#f8c469", "light"] }] },
      "blue-collar": { room: ["#14402f", "#2f7457"],
        dive: [[.5, .22, .5, "Hard hat and a straw"], [.5, .87, .76, "Country Club script"]],
        plates: [
          { kind: "bleed", title: "Swinging golfer badge", id: "blue-collar-swinging-golfer", room: BLACK },
          { kind: "cut", title: "Country Club badge", id: "blue-collar-country-club-badge", room: ["#1c2b4a", "#3f5c92"] },
          { kind: "bleed", title: "Graveyard golfer", id: "blue-collar-graveyard-golfer", room: BLACK }] },
      "pool-shark": {
        dive: [[.45, .38, .56, "All teeth"], [.36, .82, .56, "High-tops on the move"]],
        plates: [{ kind: "cut", title: "Lining up the break", id: "westcose-art-pool-shark-character", room: ["#a95a1c", "#e09a4c"], edge: true }] },
      "gutter-raised": { room: ["#23183f", "#54418f"],
        dive: [[.24, .34, .36, "The devil"], [.5, .4, .42, "A crown of thorns"], [.76, .36, .36, "The angel"]],
        plates: [
          { kind: "cut", title: "Praying skull", id: "gutter-raised-praying-skull", room: ["#b51f28", "#e9504a"] },
          { kind: "cut", title: "Winged demon", id: "gutter-raised-winged-demon", room: ["#0d565a", "#239396"] }] },
      "nutra-zone-death-metal": {
        dive: [[.3, .33, .5, "Hand-drawn thorns"], [.5, .82, .4, "The NZ mark"]],
        plates: [
          { kind: "bleed", title: "Sword graphic", id: "nutra-zone-death-metal-sword", room: BLACK },
          { kind: "tee", title: "Lettering on the front", back: "Sword down the back", room: ["#7d1512", "#c23a2c"], ids: ["death-metal-front", "death-metal-back"] }] },
      /* 83 pieces on the live page. The drawer shows a selection, about one from each chapter. */
      "westcose-world": { only: ["coast-key-art-v3", "dead-coast-logo-dead-coast-mascot-lockup", "dead-coast-boards-coastal-crest", "dead-coast-boards-motel-sunset", "dead-coast-perk-art-trigger-happy",
        "dead-coast-building-art-westcose-graffiti", "dead-coast-reclamation-branding-authority-sign", "dead-coast-company-posters-keep-the-coast-clean", "dead-coast-zombie-posters-good-dogs-bad-water",
        "dead-coast-stickers-local-menace", "shirt-art", "pier-artwork", "pier-game"] }
    }
  };
})();
