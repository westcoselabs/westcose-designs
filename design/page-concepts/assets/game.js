/* Game Artwork round 2 (C, D): shared data, the Loadout excerpt and a lightbox. Needs site.js first (window.WC).
   Names follow the game inventory: src/features/world/wardrobe/shirt-designs.ts, skate/deck-skins.ts and
   outbreak/maps/reclamation-layout.ts in the adjacent westcose-world checkout. */
(() => {
"use strict";
const { $, $$, PM, reduce } = WC;
const WW = PM + "illustration/westcose-world/", G = "assets/game/";
const ww = (dir, key, size = "") => `${WW}${dir}/dead-coast-${dir}-${key}${size}.webp`;

/* ===== the Loadout excerpt: three shirts, three decks ===== */
const SHIRTS = [
  { id: "westcose-social-club", name: "Dead Coast Social Club", brand: "WestCose", detail: "Motel chest print · Social Club back" },
  { id: "dead-coast-gullty-as-charged", name: "Gullty as Charged", brand: "Dead Coast", detail: "Small left chest print · Large back print" },
  { id: "perks-kick-push", name: "Kick Push", brand: "Perks", detail: "Left chest perk icon · Large matching perk back print" }
].map(s => Object.assign(s, { front: `${G}lo/${s.id}-front.webp`, back: `${G}lo/${s.id}-back.webp`, art: `${G}lo/${s.id}-art.webp` }));
const BOARDS = [
  { id: "westcose-collage-never-nothing", name: "Collage / Never Nothing", brand: "WestCose", archive: "skateboard-collage" },
  { id: "dead-coast-mascot-classic", name: "Mascot Classic", brand: "Dead Coast", archive: "seagull-mascot" },
  { id: "dead-coast-keep-out", name: "Keep Out", brand: "Dead Coast", archive: "keep-out" }
].map(b => Object.assign(b, { art: `${G}lo/${b.id}.webp` }));

/* ===== the twelve archive decks, each matched by eye to its in-game deck ===== */
const DECKS = [
  ["skateboard-collage", "Skateboard Collage", "Collage / Never Nothing", "WestCose"],
  ["seagull-mascot", "Seagull Mascot", "Mascot Classic", "Dead Coast"],
  ["keep-out", "Keep Out", "Keep Out", "Dead Coast"],
  ["never-nothing", "Never Nothing", "Seagull / Never Nothing", "Dead Coast"],
  ["wave-rider", "Wave Rider", "High Tide", "Dead Coast"],
  ["motel-sunset", "Motel Sunset", "Motel Sunset", "WestCose"],
  ["coastal-club", "Coastal Club", "Coastal Misfits", "WestCose"],
  ["fish-skeleton", "Fish Skeleton", "Fishbone", "WestCose"],
  ["skeleton-at-sea", "Skeleton at Sea", "Undertow", "Dead Coast"],
  ["coastal-crest", "Coastal Crest", "Red Sunset", "WestCose"],
  ["coastline-map", "Coastline Map", "Topographic Map", "Dead Coast"],
  ["world-in-red", "World in Red", "Lighthouse Wave", "WestCose"]
].map(([key, title, game, brand]) => ({ key, title, game, brand, src: `${G}decks/${key}.webp`, full: ww("boards", key, "-full") }));
const RUNTIME = { flat: `${WW}boards/runtime/deck-flat.webp`, map: `${WW}boards/runtime/deck-map.webp`, preview: `${WW}boards/runtime/deck-preview.webp` };
const SHIRT_STUDY = { art: `${WW}apparel/shirt-art.webp`, atlas: `${WW}apparel/shirt-atlas.webp`, game: `${WW}apparel/shirt-game.webp` };

/* ===== sixteen stickers ===== */
const STICKERS = [
  ["gullty-as-charged", "Gullty as Charged", "Mugshot gull · also a shirt in the Loadout"],
  ["diving-gull", "Diving Gull", "Character art · the zombie gull mid-dive"],
  ["dead-coast-lettering", "Dead Coast Lettering", "Wordmark · drip lettering"],
  ["local-menace", "Local Menace", "Badge · round lockup"],
  ["beware-of-the-locals", "Beware of the Locals", "Sign · clawed warning plate"],
  ["drunk-seagull-social-club", "Drunk Seagull Social Club", "Sign · neon bar marquee"],
  ["off-duty", "Off Duty", "Character art · float ring"],
  ["pier-pressure", "Pier Pressure", "Sign · pier plank lettering"],
  ["dead-coast-pier", "Dead Coast Pier", "Badge · pier at sunset"],
  ["fish-chips", "Fish & Chips", "Lettering · basket of bones"],
  ["fishbones", "Fishbones", "Character art · crossed fishbones"],
  ["gull-in-sunglasses", "Gull in Sunglasses", "Character art · portrait"],
  ["gull-with-a-can", "Gull with a Can", "Character art · full figure"],
  ["beach-chair", "Beach Chair", "Character art · scene"],
  ["cooler-raid", "Cooler Raid", "Character art · scene"],
  ["spilled-drink", "Spilled Drink", "Character art · full figure"]
].map(([key, title, note]) => ({ key, title, note, src: ww("stickers", key), sm: ww("stickers", key, "-small") }));

/* ===== seven perks: full art, icon art and the runtime HUD file ===== */
const PERKS = [
  ["trigger-happy", "Trigger Happy", "automatic-fire", "Automatic-fire icon", "#ee7628", 2000],
  ["lifeline", "Lifeline", "life-ring", "Life ring", "#39b6d1", 500],
  ["quick-rack", "Quick Rack", "quick-reload", "Quick-reload icon", "#a8d637", 3000],
  ["kick-push", "Kick Push", "skate-shoes", "Skate shoes", "#efbf19", 2000],
  ["thick-skull", "Thick Skull", "diving-helmet", "Diving helmet", "#cf332d", 2500],
  ["pelican-pouch", "Pelican Pouch", "pelican-pouch", "Pelican pouch", "#66c4a8", 4000],
  ["deadeye-drip", "Deadeye Drip", "deadeye", "Deadeye icon", "#a64ae0", 1000]
].map(([key, name, icon, iconName, color, cost]) => ({ key, name, iconName, color, cost,
  art: ww("perk-art", key), artSm: ww("perk-art", key, "-small"), icon: ww("perk-icons", icon), hud: `${G}hud/${key}.webp` }));

const BUILDING = {
  hero: ww("building-art", "westcose-or-nothing"), heroFull: ww("building-art", "westcose-or-nothing", "-full"),
  banner: ww("building-art", "shop-banner"), stencil: ww("building-art", "graffiti-stencil"), graffiti: ww("building-art", "westcose-graffiti"),
  collage: ww("building-art", "graffiti-collage"), gallery: ww("building-art", "gallery-wall"), studio: ww("building-art", "studio-collage")
};
const MARKS = { mascot: ww("logo", "seagull-mascot"), lockup: ww("logo", "dead-coast-mascot-lockup"), signpost: ww("logo", "wooden-signpost"), lettering: ww("stickers", "dead-coast-lettering") };
const RC = { badge: ww("reclamation-branding", "authority-badge"), sign: ww("reclamation-branding", "authority-sign"), horizontal: ww("reclamation-branding", "horizontal-signature"),
  stacked: ww("reclamation-branding", "stacked-signature"), center: ww("reclamation-branding", "reclamation-center"), access: ww("reclamation-branding", "plant-access"),
  stencil: ww("reclamation-branding", "plant-stencil"), area: ww("reclamation-branding", "process-area"), control: ww("reclamation-branding", "process-control") };
const POSTERS = {
  everyDrop: ww("company-posters", "every-drop-deserves-a-second-chance"), keepClean: ww("company-posters", "keep-the-coast-clean"), waves: ww("company-posters", "making-waves"),
  dirtyWork: ww("company-posters", "we-do-the-dirty-work"), wasteWater: ww("company-posters", "nothing-goes-to-waste-clean-water"),
  quarantine: ww("zombie-posters", "quarantine-division"), nightShift: ww("zombie-posters", "the-night-shift"), nightWorker: ww("zombie-posters", "night-shift-worker"),
  surfSkate: ww("zombie-posters", "surf-skate-zombie"), outfall: ww("zombie-posters", "nothing-goes-to-waste-outfall"), dogs: ww("zombie-posters", "good-dogs-bad-water")
};
const PIER = ["artwork", "raw", "model", "assembled", "game"].reduce((o, k) => (o[k] = `${WW}pier-sign/pier-${k}.webp`, o), {});
const CITRYN = ["source", "export", "scene"].reduce((o, k) => (o[k] = `${PM}illustration/citryn-fight-club/fighter-${k}.webp`, o), {});
const CAPTURES = [
  ["desk-1-open", "Open the counter", "The Loadout opens on Apparel with the current shirt and board already in the mix."],
  ["desk-2-boards", "Switch to Boards", "The same setup carries over. The board steps forward; the shirt stays on the skater."],
  ["desk-3-board-picked", "Pick a board", "Mascot Classic is marked Picked and its deck art fills the stage."],
  ["desk-4-apparel", "Back to Apparel", "The board pick holds in The Current Mix while the shirts come back."],
  ["desk-5-shirt-picked", "Pick a shirt", "Gullty as Charged goes straight onto the skater, back print first."],
  ["desk-6-front", "Front", "Front shows the small chest print."],
  ["desk-7-back", "Back", "Back shows the large print. Two placements, one tap apart."],
  ["desk-8-equipped", "Equip setup", "The button turns to Setup Equipped and the tiles read Equipped."]
].map(([key, t, d]) => ({ key, t, d, src: `${G}cap/${key}.webp` }));
const CAPTURE_MOBILE = `${G}cap/mob-1-open.webp`;
const WORLD = "https://world.westcose.com";

/* ===== Loadout controller =====
   Markup hooks inside [data-lo]: [data-dept] buttons, [data-tiles="apparel|boards"] radio groups,
   [data-skater] img, [data-deck] img, [data-side] buttons, [data-mix="shirt|board"], [data-cap-k] [data-cap-n],
   [data-sel-b] [data-sel-n] [data-sel-d], [data-equip], [data-status]. The page ships the opening pairing in HTML. */
function Loadout(root, { onChange, onEquip } = {}) {
  const S = { dept: "apparel", shirt: SHIRTS[0].id, board: BOARDS[0].id, side: "back", equipped: null };
  const shirt = () => SHIRTS.find(s => s.id === S.shirt), board = () => BOARDS.find(b => b.id === S.board);
  const q = s => $(s, root), qa = s => $$(s, root);
  const preload = [...SHIRTS.flatMap(s => [s.front, s.back]), ...BOARDS.map(b => b.art)]; preload.forEach(src => { const i = new Image(); i.src = src; });
  const swap = (img, src, alt, from = {}) => {
    if (!img || img.getAttribute("src") === src) { if (img) img.alt = alt; return; }
    if (reduce) { img.src = src; img.alt = alt; return; }
    gsap.timeline().to(img, Object.assign({ autoAlpha: 0, duration: .14, ease: "power2.in" }, from.out || {}))
      .add(() => { img.src = src; img.alt = alt; })
      .fromTo(img, Object.assign({ autoAlpha: 0 }, from.in || { scale: .96 }), { autoAlpha: 1, scale: 1, x: 0, y: 0, rotation: 0, duration: .45, ease: "back.out(1.6)" });
  };
  function render(why) {
    const sh = shirt(), bd = board(), pending = !S.equipped || S.equipped.shirt !== S.shirt || S.equipped.board !== S.board;
    root.dataset.dept = S.dept; root.dataset.side = S.side; root.classList.toggle("is-equipped", !pending);
    qa("[data-dept]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.dept === S.dept)));
    qa("[data-tiles]").forEach(g => { g.hidden = g.dataset.tiles !== S.dept; });
    qa("[data-tiles] input").forEach(i => {
      const kind = i.closest("[data-tiles]").dataset.tiles, picked = kind === "apparel" ? S.shirt : S.board, eq = S.equipped && (kind === "apparel" ? S.equipped.shirt : S.equipped.board);
      i.checked = i.value === picked; const t = i.closest(".lo-tile"); t.classList.toggle("is-picked", i.checked);
      const st = $(".lo-tile-st", t); if (st) st.textContent = eq === i.value ? "✓ Equipped" : i.checked ? "Ready to equip" : (kind === "apparel" ? SHIRTS : BOARDS).find(x => x.id === i.value).brand;
    });
    qa("[data-side]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.side === S.side)));
    swap(q("[data-skater]"), sh[S.side], `Skater wearing ${sh.name}, ${S.side} view`, why === "side" ? { out: { scaleX: .2 }, in: { scaleX: .2 } } : {});
    swap(q("[data-deck]"), bd.art, `${bd.name} deck`, { in: { y: 30, rotation: 4 } });
    const ms = q('[data-mix="shirt"]'), mb = q('[data-mix="board"]'); if (ms) ms.textContent = sh.name; if (mb) mb.textContent = bd.name;
    const ck = q("[data-cap-k]"), cn = q("[data-cap-n]");
    if (ck) ck.textContent = S.dept === "apparel" ? "Fit check" : "Deck check"; if (cn) cn.textContent = S.dept === "apparel" ? sh.name : bd.name;
    const sel = S.dept === "apparel" ? sh : bd;
    const sb = q("[data-sel-b]"), sn = q("[data-sel-n]"), sd = q("[data-sel-d]");
    if (sb) sb.textContent = `${sel.brand} / ${S.dept === "apparel" ? "Original tee" : "Artist deck"}`; if (sn) sn.textContent = sel.name;
    if (sd) sd.textContent = S.dept === "apparel" ? sh.detail : "Original artwork. Ready for your next session.";
    const eq = q("[data-equip]");
    if (eq) { eq.setAttribute("aria-label", pending ? "Equip preview" : "Setup equipped in this preview"); $("small", eq).textContent = pending ? "Your gear. Your rules." : "Looking good."; $("strong", eq).textContent = pending ? "Equip preview" : "Setup equipped"; }
    const st = q("[data-status]"); if (st) st.textContent = pending ? "Previewing changes" : "Setup equipped in this preview";
    onChange && onChange(Object.assign({}, S, { shirtItem: sh, boardItem: bd, pending, why }));
  }
  qa("[data-dept]").forEach(b => b.addEventListener("click", () => { if (S.dept === b.dataset.dept) return; S.dept = b.dataset.dept; render("dept"); }));
  qa("[data-tiles] input").forEach(i => i.addEventListener("change", () => {
    const kind = i.closest("[data-tiles]").dataset.tiles; if (kind === "apparel") S.shirt = i.value; else S.board = i.value; render("pick");
  }));
  qa("[data-side]").forEach(b => b.addEventListener("click", () => { if (S.side === b.dataset.side) return; S.side = b.dataset.side; render("side"); }));
  const eqb = q("[data-equip]");
  eqb && eqb.addEventListener("click", () => {
    const was = S.equipped; S.equipped = { shirt: S.shirt, board: S.board };
    if (was && was.shirt === S.shirt && was.board === S.board) return;
    render("equip"); onEquip && onEquip({ shirtItem: shirt(), boardItem: board() });
  });
  render("init");
  return {
    state: S, shirt, board,
    select(kind, id, side) { S.dept = kind; if (kind === "apparel") S.shirt = id; else S.board = id; if (side) S.side = side; render("pick"); },
    set(k, v) { S[k] = v; render(k); }
  };
}

/* ===== lightbox: open any image large, with a title and an optional action ===== */
function lightbox() {
  let el = $("#lbx");
  if (!el) {
    el = document.createElement("div"); el.id = "lbx"; el.className = "lbx"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.hidden = true;
    el.innerHTML = `<div class="lbx-bg" data-close></div><figure class="lbx-f"><div class="lbx-img"><img alt=""></div><figcaption><span class="mono lbx-k"></span><b class="lbx-t"></b><span class="lbx-d"></span><span class="lbx-a"></span></figcaption>
      <div class="lbx-nav"><button class="lbx-p" aria-label="Previous">←</button><button class="lbx-n" aria-label="Next">→</button><button class="lbx-x" data-close aria-label="Close">✕</button></div></figure>`;
    document.body.appendChild(el);
  }
  let list = [], i = 0, last = null;
  const img = $("img", el);
  const show = k => {
    i = (k + list.length) % list.length; const it = list[i];
    img.src = it.src; img.alt = it.alt || it.t; el.style.setProperty("--lbx-bg", it.bg || "#14110f");
    $(".lbx-k", el).textContent = it.k || ""; $(".lbx-t", el).textContent = it.t; $(".lbx-d", el).textContent = it.d || "";
    const a = $(".lbx-a", el); a.innerHTML = ""; if (it.action) { const b = document.createElement("button"); b.className = "btn btn-accent"; b.textContent = it.action.label; b.addEventListener("click", () => { close(); it.action.run(); }); a.appendChild(b); }
    $(".lbx-p", el).hidden = $(".lbx-n", el).hidden = list.length < 2;
    if (!reduce) gsap.fromTo(img, { scale: .94, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .4, ease: "power3.out" });
  };
  const close = () => { el.hidden = true; document.documentElement.classList.remove("lbx-on"); WC.lenis && WC.lenis.start(); last && last.focus(); };
  $$("[data-close]", el).forEach(b => b.addEventListener("click", close));
  $(".lbx-p", el).addEventListener("click", () => show(i - 1)); $(".lbx-n", el).addEventListener("click", () => show(i + 1));
  document.addEventListener("keydown", e => { if (el.hidden) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
  return { open(items, k = 0) { list = items; last = document.activeElement; el.hidden = false; document.documentElement.classList.add("lbx-on"); WC.lenis && WC.lenis.stop(); show(k); $(".lbx-x", el).focus(); }, close };
}

window.GAME = { WW, G, SHIRTS, BOARDS, DECKS, RUNTIME, SHIRT_STUDY, STICKERS, PERKS, BUILDING, MARKS, RC, POSTERS, PIER, CITRYN, CAPTURES, CAPTURE_MOBILE, WORLD, Loadout, lightbox };
})();
