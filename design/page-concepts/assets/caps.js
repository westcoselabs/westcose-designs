/* Capabilities (docs/direction/studio.md): every tool is paired with concrete outputs, and each group points at
   the most relevant service. im = evidence from content/proof-media (or this folder); none = no exported example yet. */
(() => {
const PM = "../../content/proof-media/";
const P = f => PM + f + ".webp", Ps = f => PM + f + "-small.webp";
window.WC_CAPS = [
 { k: "ai", t: "Adobe Illustrator", ab: "Ai", c: "#ff9a00", svc: "logo-design", also: "packaging-labels", file: "greenfield-rounds.ai",
   out: [["Multi-artboard concept sheets", "logo-design/greenfield/gf-early-seal"], ["Vector signatures", "logo-design/lafferty-daniels/lafferty-script"],
     ["Colour separations", "logo-design/lafferty-daniels/ld-colorways"], ["Repeat patterns", "logo-design/lafferty-daniels/lafferty-pattern"],
     ["Dielines", "print-design/studio/studies/print-carton"], ["Print exports", "print-design/studio/studies/print-collateral"]] },
 { k: "ps", t: "Adobe Photoshop", ab: "Ps", c: "#31a8ff", svc: "apparel-merchandise", file: "summer-2026-mockups.psd",
   out: [["Layered garment mockups", "apparel/westcose-shop/summer-2026/mockups/westcose-summer-2026-westcose-or-nothing-flat-lay"], ["Image treatments", "apparel/westcose-shop/summer-2026/campaign/westcose-summer-2026-low-tide-high-risk-motel"],
     ["Product imagery", "apparel/westcose-shop/shop-hat"], ["Texture preparation", "illustration/westcose-world/apparel/shirt-atlas"]] },
 { k: "pc", t: "Procreate", ab: "Pc", c: "#e6e6e6", svc: "illustration", file: "golfing-bear.procreate",
   out: [["Concept sketches", null], ["Linework", "illustration/mnt/mnt-linework"], ["Detailed hand-drawn compositions", "illustration/mnt/mnt-golf"]] },
 { k: "vs", t: "VS Code · HTML · CSS", ab: "&lt;/&gt;", c: "#3b9cf0", svc: "web-design", file: "index.html",
   out: [["Responsive page structures", "@assets/labs/first-medical-associates-desktop.webp"], ["Component styles", "@assets/labs/estate-sales-bakersfield-desktop.webp"], ["Desktop and mobile layouts", "@assets/labs/first-medical-associates-mobile.webp"]] },
 { k: "nx", t: "Next.js", ab: "N", c: "#ffffff", svc: "web-design", file: "app/page.tsx",
   /* Next.js builds per the Labs list: Barber Refinery (live) and Trends Collision Center (redesign preview) */
   out: [["Working websites", "@assets/labs/barber-refinery-desktop.webp"], ["Reusable page structures", "@assets/labs/trends-collision-desktop.webp"], ["Media delivery and navigation", "@assets/labs/barber-refinery-mobile.webp"]] },
 { k: "ga", t: "Game art production", ab: "3D", c: "#5fd4a4", svc: "game-artwork", file: "dead-coast.scene",
   out: [["Aligned sprite frames", null], ["Texture atlases", "illustration/westcose-world/boards/runtime/deck-map"], ["Mesh placement", "illustration/westcose-world/apparel/shirt-game"],
     ["Model previews", "illustration/westcose-world/pier-sign/pier-model"], ["In-game checks", "illustration/westcose-world/pier-sign/pier-game"]] },
 { k: "dtf", t: "Print production & DTF", ab: "DTF", c: "#ec5b2a", svc: "print-design", also: "apparel-merchandise", file: "preflight-report.pdf",
   out: [["Supplier-spec preflight", "print-design/studio/studies/print-label"], ["Bleed and colour setup", "print-design/westcose-stationery/business-cards/westcose-stationery-plastic-card-blue"],
     ["Garment placement", "apparel/westcose-shop/summer-2025/mockups/westcose-summer-2025-surf-turf-back"], ["Small in-house print runs", null]] }
];
/* the service each output feeds most directly (falls back to the tool's own svc) */
window.WC_CAPS_FOR = { "Multi-artboard concept sheets": "logo-design", "Vector signatures": "logo-design", "Colour separations": "apparel-merchandise", "Repeat patterns": "brand-identity",
  "Dielines": "packaging-labels", "Print exports": "print-design", "Texture preparation": "game-artwork", "Supplier-spec preflight": "packaging-labels",
  "Bleed and colour setup": "print-design", "Garment placement": "apparel-merchandise", "Small in-house print runs": "apparel-merchandise" };
window.WC_CAPS_IMG = (f, small) => !f ? null : f[0] === "@" ? f.slice(1) : (small ? Ps(f) : P(f));
})();
