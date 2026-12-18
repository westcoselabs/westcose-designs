/* Studio & Capabilities, round 2 (docs/direction/studio.md). Shared by studio-c.html and studio-d.html.
   Copy follows the brief's flow: Meet Brandon → Capabilities → Experience and selected clients → Who we serve → From the Studio → Start.
   Images come from content/proof-media (PM) or the Loadout captures in assets/game/cap. */
(() => {
const PM = "../../content/proof-media/";
const md = f => PM + f + ".webp", sm = f => PM + f + "-small.webp";
const CAP = "assets/game/cap/";

const PORTRAIT = { src: md("editorial/studio/portraits/studio-headshot"), small: sm("editorial/studio/portraits/studio-headshot"), alt: "Brandon Francis, studio portrait" };
const INTRO = "I’m Brandon Francis, a designer and illustrator in Bakersfield. I build identities, draw for apparel and print, and develop for the web and games. You’ll work with me from the first brief through the files your printer or developer opens.";

/* the three opening pieces: identity → illustration → digital */
const SPAN = [
  { k: "identity", label: "Identity", t: "Greenfield seal", src: md("logo-design/greenfield/greenfield-seal"), bg: "#eef0ea", cap: "identity" },
  { k: "illustration", label: "Illustration", t: "MNT Golfing Bear shirt", src: md("illustration/mnt/mnt-tee"), bg: "#f2f0ea", crop: "tee", cap: "illustration" },
  { k: "digital", label: "Digital", t: "WestCose World Loadout", src: CAP + "desk-3-board-picked.webp", bg: "#1d2422", cap: "game" }
];

/* MNT geometry (design/illustration-concepts/assets/ill.js):
   the back tee inside the 1600 × 1600 mockup, the print inside it, and REG, which lays the Illustrator linework
   (1196 × 1600 crop) over the finished art (mnt-golf, 1252 × 1600). */
const TEE = { W: 1600, H: 1600, back: { x: 800, y: 0, w: 640, h: 800 }, art: { x: 963, y: 111, w: 300, h: 384 } };
const REG = { sx: .835625, sy: .856875, rot: -.7162, tx: 125, ty: -28.5, w: 1196, h: 1600, FW: 1252, FH: 1600 };

/* the five capabilities: what you need → finished work + one working detail → where to go */
const CAPS = [
  { k: "identity", n: "01", need: "An identity that works across uses", short: "Identity",
    lead: { src: md("logo-design/greenfield/greenfield-seal"), alt: "Greenfield Union School District seal, full color", t: "District seal", who: "Greenfield Union School District", kind: "Final artwork", bg: "#eef0ea" },
    detail: { src: md("logo-design/greenfield/greenfield-mono"), alt: "The same seal prepared in one color", t: "One-color seal", kind: "Prepared version", bg: "#ffffff" },
    sheets: ["gf-early-seal", "gf-refinements", "gf-third", "gf-fourth"].map((f, i) => ({ src: sm("logo-design/greenfield/" + f), t: "Round " + (i + 1) })),
    part: "I developed the district seal over four rounds of presentation sheets, then drew the school marks that sit in its family.",
    decision: "A one-color version was prepared beside the full-color seal, so the same mark holds up wherever an application allows only one ink.",
    commission: "A primary mark with its one-color and horizontal versions, presentation rounds to choose from, and related marks for schools, departments or locations.",
    tools: ["Illustrator · multi-artboard presentation sheets"],
    go: [["logo-design", "Logo Design"], ["brand-identity", "Brand Identity"]], story: ["greenfield", "final-seal", "Greenfield story"] },

  { k: "illustration", n: "02", need: "Original illustration and apparel", short: "Illustration",
    lead: { src: md("illustration/mnt/mnt-tee"), alt: "MNT Golfing Bear printed on the back of a black tee, mockup", t: "Golfing Bear shirt proof", who: "MNT", kind: "Mockup", bg: "#efede6", crop: "tee" },
    detail: { src: md("illustration/mnt/mnt-linework"), final: md("illustration/mnt/mnt-golf"), alt: "Illustrator linework for the bear’s body and club", t: "Illustrator linework", kind: "Vector artboard", bg: "#ffffff" },
    also: { t: "Pattern design, too", d: "Lafferty Daniels’ Waterbury flag repeat at full scale, then on the polo and cap.", imgs: [md("logo-design/lafferty-daniels/lafferty-pattern"), md("logo-design/lafferty-daniels/lafferty-polo")], story: ["lafferty-daniels", "waterbury"] },
    part: "I drew the Golfing Bear and its scene for MNT, then placed the finished art on the back of the shirt.",
    decision: "The body and club were settled as linework before color went in. Compare the two and you’ll find one change: the trailing shoe was redrawn for the final.",
    commission: "A character or scene drawn for your brand, prepared for the garment it prints on.",
    tools: ["Illustrator · linework"],
    go: [["illustration", "Illustration"], ["apparel-merchandise", "Apparel & Merch"]], story: ["mnt", "golfing-bear", "MNT story"] },

  { k: "print", n: "03", need: "Print files a vendor can use", short: "Print",
    lead: { src: md("logo-design/simply-decorated/simply-flyer"), alt: "Simply Decorated by Riley estate-sale flyer", t: "Estate-sale flyer", who: "Simply Decorated by Riley", kind: "Finished flyer", bg: "#e9eef0", credit: "Underlying photography credited to its owner." },
    detail: { proof: "flyer", t: "Dimensioned proof", kind: "Studio study", note: "Studio study, not a client production proof.", spec: [["Finished", "8.5 × 11 in"], ["Bleed", "0.125 in on every edge"], ["Safe area", "0.25 in inside the trim"], ["Color", "CMYK, printer’s profile"], ["Finishing", "Trim to size · stock as quoted by the printer"]] },
    part: "I designed Riley’s estate-sale flyer around her birdcage signature, and I prepare print files to the printer’s own template.",
    decision: "The proof shows where the sheet is cut. The date, location and QR code stay inside the safe area, and the color runs 0.125 in past the trim so no white edge appears after cutting.",
    commission: "Cards, flyers and signs delivered as vendor-ready PDFs, with an approval proof marked for trim, bleed and finishing.",
    deeper: ["packaging-labels", "Packaging preflight, a deeper technical example"],
    tools: ["Illustrator · print exports"],
    go: [["print-design", "Print Design"], ["packaging-labels", "Packaging & Labels"]], story: ["simply-decorated", "estate-sales", "Simply Decorated story"] },

  { k: "web", n: "04", need: "A website with a clear visitor path", short: "Web",
    lead: { src: md("web-interface/simply-decorated/captures/riley-desktop"), alt: "Simply Decorated homepage at desktop width with three service cards", t: "Desktop · three service cards", who: "Simply Decorated by Riley", kind: "Site capture", bg: "#ddd8cf" },
    detail: { src: md("web-interface/simply-decorated/captures/riley-mobile"), alt: "The same homepage on a phone, the services in a dock", t: "Phone · services in a dock", kind: "Site capture", bg: "#ddd8cf" },
    /* regions as fractions of each capture: the three cards (desktop) and the three dock buttons (phone) */
    rings: { desk: [[.033, .68, .292, .278], [.347, .68, .293, .278], [.66, .68, .293, .278]], phone: [[.04, .84, .29, .13], [.355, .84, .29, .13], [.67, .84, .29, .13]], names: ["Home Staging", "Interior Design", "Estate Sales"] },
    part: "I designed Riley’s website alongside her identity and printed pieces.",
    decision: "On desktop, three service cards sit under the introduction. On a phone they become a three-button dock at the bottom of the screen, within reach of a thumb, and the introduction shortens to one sentence.",
    commission: "A site designed at desktop and phone widths, with every service reachable from the first screen.",
    labs: ["https://westcoselabs.com/projects", "Technical details at WestCose Labs"],
    tools: [],
    go: [["web-design", "Web Design"]], story: ["simply-decorated", "website", "Simply Decorated story"] },

  { k: "game", n: "05", need: "Art and interfaces for a playable world", short: "Game",
    lead: { src: CAP + "desk-3-board-picked.webp", alt: "WestCose World Loadout: Mascot Classic deck picked, the skater in the Dead Coast Social Club shirt", t: "The Loadout", who: "WestCose World · studio project", kind: "In-game capture", bg: "#1d2422" },
    detail: { src: md("illustration/westcose-world/apparel/shirt-atlas"), alt: "The shirt texture atlas, back print stored upside down", t: "Shirt texture atlas", kind: "Texture", bg: "#2a2c2a",
      alt2: { src: md("illustration/westcose-world/boards/runtime/deck-map"), t: "Deck texture · 512 × 1024", alt: "The Mascot Classic deck texture" } },
    /* where each texture shows up in the capture (fractions): the skater’s back print and the picked deck */
    spots: { shirt: [.248, .47, .07, .13], deck: [.4, .16, .126, .64] },
    part: "WestCose World is my studio project. I drew the deck and shirt graphics and prepared them as textures for the models you see in the Loadout.",
    decision: "Artwork has to fit the model, not just the screen. The back print sits upside down in the shirt’s atlas because that is how the model’s UV layout unfolds the back panel; on the skater it reads the right way up.",
    commission: "Textures, sprites, signs and interface art prepared for your game’s models and checked in the engine.",
    credits: [["Original artwork", "Brandon · the Dead Coast deck and Dead Coast Social Club shirt graphics"], ["Implementation", "WestCose studio · textures fitted to the deck and shirt models, checked in the Loadout"], ["Adapted", "The skater character and other third-party parts, credited by source · attribution under review"]],
    tools: ["Texture atlases", "In-game checks"],
    go: [["game-artwork", "Game Artwork"]], play: ["https://world.westcose.com", "Play WestCose World"], story: ["westcose-world", "in-game-apparel", "WestCose World story"] }
];

/* concise history — undated until checked against the 2024 résumé document and the 2025 résumé PDF */
const HISTORY = [
  { org: "WestCose Designs", role: "Founder", d: "Identities, illustration, apparel, print, websites and game artwork, plus the studio’s own shop and playable world.", link: ["work", "See the work"] },
  { org: "Citryn Marketing Agency", role: "Websites & marketing", d: "Websites and the marketing materials around them.", link: ["web-design", "Web Design"] },
  { org: "Incognito Designz", role: "Apparel design", d: "Apparel design for clothing brands and sports teams.", link: ["apparel-merchandise", "Apparel & Merch"] },
  { org: "Bakersfield College", role: "Education", d: "Digital Arts degree.", link: null }
];
const HISTORY_NOTE = "Formal names, titles and dates are confirmed against the 2024 and 2025 résumés before anything dated is published.";

/* selected clients with a contribution caption and the Work story they open */
const CLIENTS = [
  { s: "greenfield", t: "Greenfield Union School District", d: "The district seal and the school identities drawn to sit beside it.", img: md("logo-design/greenfield/greenfield-seal"), bg: "#eef0ea", ch: "final-seal" },
  { s: "mnt", t: "MNT", d: "Character illustration and the garment art it prints as.", img: md("illustration/mnt/mnt-golf"), bg: "#101a1b", ch: "golfing-bear" },
  { s: "lafferty-daniels", t: "Lafferty Daniels", d: "Golf patterns, a script signature and apparel presentations.", img: md("logo-design/lafferty-daniels/lafferty-polo"), bg: "#e2ddcf", ch: "waterbury" },
  { s: "simply-decorated", t: "Simply Decorated by Riley", d: "Identity, printed communications and the website.", img: md("logo-design/simply-decorated/simply-mark"), bg: "#e7e5dc", ch: "identity" },
  { s: "westcose-world", t: "WestCose World", d: "Studio work: the game’s artwork, textures and in-world branding.", img: md("illustration/westcose-world/boards/runtime/deck-preview"), bg: "#0f1716", ch: "in-game-apparel", own: 1 }
];

/* who we serve — labels, Work filters and starting examples from the brief */
const AUDIENCES = [
  { k: "streetwear", t: "Streetwear brands", ex: "Vested Clothing Co. and 86’D", s: ["vested", "eightysixd"] },
  { k: "golf", t: "Golf brands", ex: "Lafferty Daniels and 19th Hole", s: ["lafferty-daniels", "nineteenth-hole"] },
  { k: "lifestyle", t: "Lifestyle brands", ex: "Strands California", s: ["strands-co"] },
  { k: "corporate", t: "Corporate identity", ex: "West Coast Construction’s coordinated identity", s: ["west-coast-construction"] },
  { k: "industrial-trade", t: "Industrial & trade", ex: "Kern Energy, Lobos Construction and Boss Plumbing", s: ["kern-energy", "lobos", "boss-plumbing"] },
  { k: "education", t: "School districts & institutions", ex: "Greenfield Union School District", s: ["greenfield"] }
];

const ELSEWHERE = [
  { k: "labs", t: "WestCose Labs", url: "https://westcoselabs.com/projects", host: "westcoselabs.com", d: "Brandon’s websites, original software and game development case studies.", img: "assets/labs/westcose-labs-os-cover.webp" },
  { k: "shop", t: "WestCose Shop", url: "https://shop.westcose.com", host: "shop.westcose.com", d: "Studio apparel and products.", img: md("apparel/westcose-shop/summer-2026/campaign/westcose-summer-2026-westcose-or-nothing-storefront") },
  { k: "world", t: "WestCose World", url: "https://world.westcose.com", host: "world.westcose.com", d: "The playable game, where you can see the artwork in context.", img: md("illustration/westcose-world/key-art/coast-key-art-v3") }
];

/* the Open Studio flyer as a dimensioned approval proof (a studio study; uses WC_PRINT from print-pieces.js) */
function proof(el, { scale = 1 } = {}) {
  const P = window.WC_PRINT; if (!P) return;
  el.classList.add("pf");
  /* sheet = 8.75 × 11.25 in (trim plus bleed) drawn at 86cqw wide: 1 in = 9.8286cqw, bleed 0.125 in = 1.2286cqw, safe 0.25 in further in */
  el.innerHTML = `<div class="pf-sheet">
      <span class="pf-bleed"></span>${P.pieces.flyer()}<span class="pf-safe"></span>
      <svg class="pf-cm" aria-hidden="true"></svg>
      <span class="pf-dim w"><i></i><b>8.5 in</b><i></i></span><span class="pf-dim h"><i></i><b>11 in</b><i></i></span>
      <span class="pf-tag bl">Bleed 0.125 in</span><span class="pf-tag tr">Trim</span><span class="pf-tag sf">Safe area</span>
    </div>`;
  const draw = () => { const svg = el.querySelector(".pf-cm"); const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
    const p = W * .125 / 8.75, g = W * .018, L = W * .05; svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const cm = (x, y, sx, sy) => `M${x} ${y < H / 2 ? -g : H + g}V${y < H / 2 ? -g - L : H + g + L}M${x < W / 2 ? -g : W + g} ${y}H${x < W / 2 ? -g - L : W + g + L}`;
    svg.innerHTML = `<path stroke="currentColor" stroke-width="1" fill="none" d="${cm(p, p)}${cm(W - p, p)}${cm(p, H - p)}${cm(W - p, H - p)}"/>`; };
  requestAnimationFrame(draw); new ResizeObserver(draw).observe(el);
}
/* the proof's CSS, shared so both concepts draw the same marks */
const st = document.createElement("style");
st.textContent = `.pf{position:relative;display:grid;place-items:center;container-type:inline-size;padding:5cqw 0 8cqw}
.pf-sheet{position:relative;width:86cqw;aspect-ratio:8.75/11.25;padding:1.2286cqw;color:#0c0c0b}
.pf-sheet .pc{position:relative;width:100%;box-shadow:0 0 0 1px rgba(12,12,11,.7)}
.pf-bleed{position:absolute;inset:0;background:#233a32;opacity:.55}
.pf-bleed::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.22) 0 3px,transparent 3px 8px)}
.pf-safe{position:absolute;inset:3.6857cqw;border:1.5px dashed #2fae7d;pointer-events:none}
.pf-cm{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;color:#0c0c0b}
.pf-dim{position:absolute;display:flex;align-items:center;gap:1.2cqw;font-family:"JetBrains Mono",monospace;font-size:max(9px,2.5cqw);font-weight:600;letter-spacing:.04em;color:#c4361a;white-space:nowrap}
.pf-dim i{flex:1;background:currentColor;position:relative}
.pf-dim.w{left:1.2286cqw;right:1.2286cqw;top:calc(100% + 3cqw)}.pf-dim.w i{height:1px}
.pf-dim.w i:first-child::before,.pf-dim.w i:last-child::after{content:"";position:absolute;top:-4px;height:9px;width:1px;background:currentColor}
.pf-dim.w i:first-child::before{left:0}.pf-dim.w i:last-child::after{right:0}
.pf-dim.h{top:1.2286cqw;bottom:1.2286cqw;left:calc(100% + 2.4cqw);flex-direction:column}.pf-dim.h i{width:1px}
.pf-dim.h i:first-child::before,.pf-dim.h i:last-child::after{content:"";position:absolute;left:-4px;width:9px;height:1px;background:currentColor}
.pf-dim.h i:first-child::before{top:0}.pf-dim.h i:last-child::after{bottom:0}
.pf-dim.h b{writing-mode:vertical-rl}
.pf-tag{position:absolute;font-family:"JetBrains Mono",monospace;font-size:max(8.5px,2.2cqw);font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:.4em .7em;border-radius:4px;background:#fffdf8;color:#0c0c0b;box-shadow:0 2px 8px rgba(0,0,0,.18);white-space:nowrap}
.pf-tag.bl{left:-1cqw;top:-3.4cqw}.pf-tag.tr{right:3cqw;top:24%;background:#0c0c0b;color:#fffdf8}.pf-tag.sf{left:6cqw;bottom:21%;background:#2fae7d;color:#0c0c0b}
.pf.off .pf-bleed,.pf.off .pf-safe,.pf.off .pf-cm,.pf.off .pf-dim,.pf.off .pf-tag{opacity:0}
.pf-bleed,.pf-safe,.pf-cm,.pf-dim,.pf-tag{transition:opacity .4s}`;
document.head.appendChild(st);

window.STUDIO = { PM, md, sm, PORTRAIT, INTRO, SPAN, TEE, REG, CAPS, HISTORY, HISTORY_NOTE, CLIENTS, AUDIENCES, ELSEWHERE, proof };
})();
