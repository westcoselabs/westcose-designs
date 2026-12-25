import { controlLensMarkup } from "@/components/ui/control-lens";
import { gamePerks } from "@/lib/interior/game-perks";

const firstPerk = gamePerks[0];

export const gameMarkup = `
<!-- ================= 1 · BUILD YOUR DEAD COAST LOADOUT ================= -->
<section class="hero" id="top" aria-label="Build your Dead Coast loadout" data-tone="dark" data-nav-surface="dark">
  <div class="lo" id="lo" data-dept="apparel" data-side="back">
    <div class="lo-top">
      <div class="lo-brand"><img src="/api/proof-media/service-game-lo-crest.svg" alt="" width="40" height="40"><span>WestCose <b>Shop</b><small>Decks / Threads / Coastal culture</small></span></div>
      <div class="lo-tagline"><span class="lo-check" aria-hidden="true"></span> Good people. Bad decisions.</div>
      <a class="lo-play" href="https://world.westcose.com" target="_blank" rel="noopener">Play WestCose World <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
    </div>

    <aside class="lo-side">
      <div class="lo-intro">
        <h1 tabindex="-1" class="lo-k">Game artwork · WestCose World</h1>
        <div tabindex="-1" class="lo-h1"><span class="s">Build your</span><em>Dead Coast</em><em>loadout.</em></div>
        <p class="lo-lede"><b>Pick a deck, choose a shirt, and flip the skater to see the back print.</b> This is how players try the original boards and tees in WestCose World.</p>
      </div>
      <nav class="lo-depts" aria-label="Shop departments">
        <button class="lo-dept" data-dept="apparel" aria-pressed="true"><i>01</i><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg><span><b>Apparel</b><small>Wear your weird.</small></span><svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>
        <button class="lo-dept" data-dept="boards" aria-pressed="false"><i>02</i><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="1.5" width="8" height="21" rx="4" transform="rotate(26 12 12)"/><path d="m10 6 3 1.5M8 16l3 1.5"/></svg><span><b>Boards</b><small>Art under your feet.</small></span><svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>
      </nav>
      <div class="lo-mix" aria-live="polite">
        <div class="lo-mix-h"><b>The Current Mix</b><span>02 items</span></div>
        <div class="lo-mix-r"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg><span data-mix="shirt">Dead Coast Social Club</span><svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M20 6 9 17l-5-5"/></svg></div>
        <div class="lo-mix-r"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="1.5" width="8" height="21" rx="4" transform="rotate(26 12 12)"/><path d="m10 6 3 1.5M8 16l3 1.5"/></svg><span data-mix="board">Collage / Never Nothing</span><svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M20 6 9 17l-5-5"/></svg></div>
        <div class="lo-status" data-status>Previewing changes</div>
      </div>
    </aside>

    <div class="lo-stage" role="group" aria-label="Your setup preview">
      <div class="lo-sun" aria-hidden="true"></div>
      <div class="lo-back" aria-hidden="true">Never<em>Nothing.</em></div>
      <span class="lo-tagv" aria-hidden="true">Same salt. Different day.</span>
      <svg class="lo-marker m1" viewBox="0 0 240 80" fill="none" aria-hidden="true"><path d="M8 50 43 19 31 58 78 13 62 60 112 12M108 51c-14 16-27 18-25 5 3-15 33-42 51-39 14 3-7 18-22 17M140 18l16 35 30-38M138 57l50-40M191 20l-5 35 32-24-10 37 24-13" stroke="currentColor" stroke-width="6" stroke-linecap="square" stroke-linejoin="round"/></svg>
      <div class="st-sk"><figure class="lo-frame"><img data-skater src="/api/proof-media/service-game-lo-westcose-social-club-back.webp" alt="Skater wearing Dead Coast Social Club, back view" width="480" height="560"><figcaption><span>Fitted preview</span><span data-side-l>Back</span></figcaption></figure></div>
      <div class="st-dk"><div class="lo-deck"><img data-deck src="/api/proof-media/service-game-lo-westcose-collage-never-nothing.webp" alt="Collage / Never Nothing deck" width="320" height="960"></div></div>
      <div class="st-stamp" aria-hidden="true">Your setup</div>
      <div class="st-cap lo-cap"><span data-cap-k>Fit check</span><b data-cap-n>Dead Coast Social Club</b></div>
      <div class="st-sides lo-sides" role="group" aria-label="Show the shirt from"><button data-side="front" aria-pressed="false">Front</button><button data-side="back" aria-pressed="true">Back</button></div>
      <div class="lo-toast" id="toast" role="status"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg><span><b>Setup equipped</b> in this preview</span></div>
    </div>

    <div class="lo-pick">
      <div class="lo-sel"><span data-sel-b>WestCose / Original tee</span><b data-sel-n>Dead Coast Social Club</b><p data-sel-d>Motel chest print · Social Club back</p></div>
      <div class="lo-inv">
        <div class="lo-inv-h"><b data-inv-t>The Threads</b><span data-inv-c>03 of 25 designs</span></div>
        <div class="lo-tiles" data-tiles="apparel" role="radiogroup" aria-label="Choose a shirt">
          <label class="lo-tile is-picked"><input type="radio" name="lo-shirt" value="westcose-social-club" checked aria-label="Dead Coast Social Club"><span class="tv"><span class="ix">WC / 02</span><img loading="lazy" decoding="async" src="/api/proof-media/service-game-lo-westcose-social-club-art.webp" alt=""><span class="stamp">✓ Picked</span></span><span class="nm">Dead Coast Social Club</span><span class="lo-tile-st">Ready to equip</span></label>
          <label class="lo-tile"><input type="radio" name="lo-shirt" value="dead-coast-gullty-as-charged" aria-label="Gullty as Charged"><span class="tv"><span class="ix">WC / 07</span><img loading="lazy" decoding="async" src="/api/proof-media/service-game-lo-dead-coast-gullty-as-charged-art.webp" alt=""><span class="stamp">✓ Picked</span></span><span class="nm">Gullty as Charged</span><span class="lo-tile-st">Dead Coast</span></label>
          <label class="lo-tile"><input type="radio" name="lo-shirt" value="perks-kick-push" aria-label="Kick Push"><span class="tv"><span class="ix">WC / 22</span><img loading="lazy" decoding="async" src="/api/proof-media/service-game-lo-perks-kick-push-art.webp" alt=""><span class="stamp">✓ Picked</span></span><span class="nm">Kick Push</span><span class="lo-tile-st">Perks</span></label>
        </div>
        <div class="lo-tiles" data-tiles="boards" role="radiogroup" aria-label="Choose a board" hidden>
          <label class="lo-tile is-picked"><input type="radio" name="lo-board" value="westcose-collage-never-nothing" checked aria-label="Collage / Never Nothing"><span class="tv"><span class="ix">WC / 06</span><img loading="lazy" decoding="async" src="/api/proof-media/service-game-lo-westcose-collage-never-nothing.webp" alt=""><span class="stamp">✓ Picked</span></span><span class="nm">Collage / Never Nothing</span><span class="lo-tile-st">Ready to equip</span></label>
          <label class="lo-tile"><input type="radio" name="lo-board" value="dead-coast-mascot-classic" aria-label="Mascot Classic"><span class="tv"><span class="ix">WC / 11</span><img loading="lazy" decoding="async" src="/api/proof-media/service-game-lo-dead-coast-mascot-classic.webp" alt=""><span class="stamp">✓ Picked</span></span><span class="nm">Mascot Classic</span><span class="lo-tile-st">Dead Coast</span></label>
          <label class="lo-tile"><input type="radio" name="lo-board" value="dead-coast-keep-out" aria-label="Keep Out"><span class="tv"><span class="ix">WC / 02</span><img loading="lazy" decoding="async" src="/api/proof-media/service-game-lo-dead-coast-keep-out.webp" alt=""><span class="stamp">✓ Picked</span></span><span class="nm">Keep Out</span><span class="lo-tile-st">Dead Coast</span></label>
        </div>
      </div>
      <div class="lo-more"><span>Three of each, from the game’s full counter.</span><a href="#decks">All twelve decks ↓</a></div>
    </div>

    <div class="lo-foot">
      <div class="lo-src"><span><b>Demonstration</b> · the in-game Loadout, rebuilt with the game’s fitted previews and deck art</span><span class="keys"><kbd>← →</kbd> Browse <kbd>Tab</kbd> Move</span></div>
      <span class="lo-slogan">Push. Kick. Repeat.</span>
      <button class="lo-equip" data-equip aria-label="Equip preview"><span><small>Your gear. Your rules.</small><strong>Equip preview</strong></span><span class="ei"><svg class="n" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17 17 7M8 7h9v9"/></svg><svg class="y" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg></span></button>
    </div>
  </div>
</section>

<!-- ================= 1b · THE REAL LOADOUT ================= -->
<section class="real" id="real" aria-label="The Loadout in the game" data-tone="dark" data-nav-surface="dark">
  <div class="real-pin" id="realPin">
    <div class="real-entry">
      <div class="real-console">
        <div class="screen" id="screen">
          <span class="scr-tag"><i></i> In-game capture · WestCose World</span>
          <div id="frames"></div>
          <svg class="ann" id="ann" viewBox="0 0 1440 900" aria-hidden="true"></svg>
        </div>
        <div class="real-side">
          <div><h2 class="eyebrow mono" style="margin-bottom:14px">The same counter, in the game</h2><div class="h2">Open it.<br>Pick. <em style="color:var(--paint)">Equip.</em></div></div>
          <p class="lede">Above is a stand-in built for this page. This is the Loadout itself, captured from a local build: opening the counter, picking a board and a shirt, previewing both, and equipping the setup.</p>
          <ol class="steps" id="steps"></ol>
          <div class="real-m" id="realM" aria-live="polite"></div>
          <div class="decide" id="decide" aria-live="polite"></div>
        </div>
        <div class="real-bar" aria-hidden="true"><i id="realBar"></i></div>
      </div>
      <div class="deck-cut" aria-hidden="true"><img loading="lazy" decoding="async" alt="" src="/api/proof-media/service-game-lo-westcose-collage-never-nothing.webp"></div>
    </div>
  </div>
</section>

<!-- ================= 2 · THE DECK WALL ================= -->
<section class="wall" id="decks" aria-label="The deck wall" data-tone="light" data-nav-surface="light">
  <div class="wall-pin" id="wallPin">
    <div class="wall-head">
      <div><h2 class="eyebrow mono" style="margin-bottom:14px;color:#6a675f">02 — The decks behind the picker</h2><div class="h2">The Deck Wall.</div></div>
      <p class="lede">The game’s board counter, extended. Twelve decks from the archive at the same height, each one tagged with the name it carries in the Loadout. Tap any deck for the full art.</p>
      <div class="wall-ct" aria-hidden="true"><span id="wallN">01</span> / 12<small>Archive decks</small></div>
    </div>
    <div class="track" id="track"></div>
    <div class="wall-hint" aria-hidden="true"><span>Scroll the wall</span><span class="bar"><i id="wallBar"></i></span><span>Matched by eye against the game inventory</span></div>
  </div>
</section>

<!-- ================= 2b · CLOSE STUDIES ================= -->
<section class="study" id="study" aria-label="Close study: the seagull deck" data-tone="light" data-nav-surface="light">
  <div class="study-pin" id="deckPin">
    <div class="study-copy">
      <h2 class="eyebrow mono">Close study · Seagull Mascot</h2>
      <div class="h2" data-split>Nose up.<br>Crop marked.</div>
      <p class="lede">The archive deck is <b>Mascot Classic</b> in the Loadout: same title, same art. On its way into the game it becomes a padded texture, then a preview that shows only what the board’s rounded ends keep.</p>
      <dl><dt>Artwork</dt><dd>320 × 960 runtime flat, nose at the top</dd><dt>Texture</dt><dd>512 × 1024, art stretched to fill, padding past the crop</dd><dt>Preview</dt><dd>The silhouette a player sees in the picker</dd></dl>
    </div>
    <div class="trio" id="trio">
      <figure class="tr"><div class="im"><img loading="lazy" decoding="async" src="/api/proof-media/deck-flat.webp" alt="Seagull Mascot deck, full design" data-loupe="/api/proof-media/deck-flat-full.webp" data-loupe-label="Full design">
        <svg viewBox="0 0 320 960" preserveAspectRatio="none" aria-hidden="true"><path class="nose-a" d="M160 -60V-150M126 -116l34-34 34 34"/><text class="nose" x="160" y="-170" text-anchor="middle">nose</text></svg></div>
        <figcaption><b>Full design</b><span>Original artwork · 320 × 960</span></figcaption></figure>
      <figure class="tr"><div class="im"><img loading="lazy" decoding="async" src="/api/proof-media/deck-map.webp" alt="Seagull Mascot padded texture" data-loupe="/api/proof-media/deck-map-full.webp" data-loupe-label="Padded texture">
        <svg viewBox="0 0 512 1024" preserveAspectRatio="none" aria-hidden="true"><rect class="crop" x="10" y="8" width="492" height="1008" rx="246" ry="170"/><line class="dim-l" x1="0" y1="-30" x2="512" y2="-30"/><text class="dim" x="256" y="-44" text-anchor="middle">512</text></svg></div>
        <figcaption><b>Padded texture</b><span>Rounded crop marked in red</span></figcaption></figure>
      <figure class="tr"><div class="im"><img loading="lazy" decoding="async" src="/api/proof-media/deck-preview.webp" alt="Seagull Mascot silhouette preview" data-loupe="/api/proof-media/deck-preview-full.webp" data-loupe-label="Silhouette preview"></div>
        <figcaption><b>Silhouette preview</b><span>What the picker shows</span></figcaption></figure>
    </div>
  </div>
  <div class="study-pin" id="shirtPin">
    <div class="study-copy">
      <h2 class="eyebrow mono">Close study · Dead Coast Social Club</h2>
      <div class="h2" data-split>Flat art to<br>UV atlas to<br>skater.</div>
      <p class="lede">The shirt from the top of the page, taken apart. The same Social Club artwork appears in all three frames: the flat file, its place on the shirt texture, and the fitted skater.</p>
      <div class="why"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M30 12a12 12 0 1 0 2 10"/><path d="M33 5v8h-8"/></svg><div><b>Why it’s upside down</b><span>The shirt’s back panel is unwrapped upside down in its UV layout. The print goes in rotated 180°, so it reads upright once it wraps the skater.</span></div></div>
      <div class="stage-names" id="uvNames"><span class="chip on">Flat art</span><span class="chip">UV atlas</span><span class="chip">On the skater</span></div>
    </div>
    <div class="uv" id="uv">
      <span class="lbl" id="uvLbl">Original artwork · flat</span>
      <img loading="lazy" decoding="async" class="atlas" src="/api/proof-media/shirt-atlas.webp" alt="Shirt UV atlas with the Social Club back print rotated 180 degrees">
      <span class="isle"><span>back panel island</span></span><span class="chest"><span>chest</span></span>
      <img loading="lazy" decoding="async" class="skater" src="/api/proof-media/shirt-game.webp" alt="Skater wearing the Social Club shirt in game">
      <div class="flat"><img loading="lazy" decoding="async" src="/api/proof-media/shirt-art.webp" alt="Dead Coast Social Club back artwork, flat"></div>
    </div>
  </div>
</section>

<!-- ================= 3 · ART FOR THE WALLS ================= -->
<section class="walls sec" id="walls" aria-label="Art for the walls" data-tone="light" data-nav-surface="light">
  <div class="sec-head" style="margin-bottom:0">
    <div><h2 class="eyebrow mono" style="color:#55534c">03 — Art for the walls</h2><div class="h2" data-split style="margin-top:18px">WestCose<br>or nothing.</div></div>
    <p class="lede d">From player gear to the graphics that make the town recognizable. The feature piece first, then each graphic with the surface it was drawn for.</p>
  </div>
  <div class="spray" id="spray">
    <svg viewBox="0 0 1600 900" role="img" aria-label="WestCose or Nothing feature artwork">
      <defs><filter id="sprayBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter><mask id="sprayMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect width="1600" height="900" fill="#000"/><g id="sprayDots" filter="url(#sprayBlur)" fill="#fff"></g></mask></defs>
      <image data-wall-art="/api/proof-media/dead-coast-building-art-westcose-or-nothing.webp" width="1600" height="900" mask="url(#sprayMask)"/>
    </svg>
    <div class="cap"><span class="src art">WestCose or Nothing · feature wall</span><span class="src">Revealed as you scroll</span></div>
  </div>
  <div class="paste" id="paste"></div>
  <div class="store">
    <figure><img src="/api/proof-media/shop-front.webp" alt="The WestCose shop front in WestCose Courtyard, in game" loading="lazy"><span class="scr-tag" style="color:#c9c5b8"><i style="background:#9aa39e;box-shadow:none;animation:none"></i> In-game capture · WestCose Courtyard</span></figure>
    <div><h3 class="eyebrow mono" style="color:#55534c;margin-bottom:14px">Where the banner lives</h3><div class="h3" style="font-size:clamp(28px,2.6vw,40px);margin-bottom:14px">The shop is the backdrop for all of it.</div><p style="color:#3d3a33;max-width:46ch">The banner, stencils and gallery pieces dress the courtyard around the counter you just used. Close in-game details of each piece are the next captures to add; until then each graphic is shown flat with its intended surface named.</p></div>
  </div>
</section>

<!-- ================= 4 · STICKERS ================= -->
<section class="stk night-sec" id="stickers" aria-label="Dead Coast sticker collection" data-tone="dark" data-nav-surface="dark">
  <div class="sec-head">
    <div><h2 class="eyebrow mono">04 — Dead Coast sticker collection</h2><div class="h2" data-split>Sixteen stickers.<br><em>One</em> you can wear.</div></div>
    <p class="lede">The whole sheet, dropped on grip tape. Throw them around; tap one to read it properly. Gullty as Charged is the sticker and the shirt from the shop window.</p>
  </div>
  <div class="stk-grid">
    <div>
      <div class="mat" id="mat"><div class="mat-hint"><b>Grip tape</b><span>Drag · throw · tap to open · tap the tape for more</span></div><div class="pile" id="pile"></div></div>
      <div class="sheet" id="sheet"><span>Open any sticker</span></div>
    </div>
    <div class="side">
      <div class="gcard">
        <div class="g-pair"><img class="g-st" src="/api/proof-media/dead-coast-stickers-gullty-as-charged.webp" alt="Gullty as Charged sticker" loading="lazy"><figure class="g-tee"><img src="/api/proof-media/service-game-lo-dead-coast-gullty-as-charged-back.webp" alt="Skater wearing the Gullty as Charged shirt, back view" loading="lazy"><figcaption>In the Loadout · WC / 07</figcaption></figure></div>
        <h3 class="eyebrow mono" style="color:#b9cfa0">Sticker → shirt</h3>
        <div class="h3">Gullty as Charged</div>
        <p>The mugshot gull holds its own as a die-cut sticker and as a full back print. Same drawing, two jobs: a silhouette that cuts cleanly, and lettering that still reads across a skater’s shoulders.</p>
        <button class="btn btn-accent" id="tryOn" data-wc-control="primary">${controlLensMarkup}Try on the shirt<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>
      </div>
      <div class="minis" id="minis"></div>
    </div>
  </div>
</section>

<!-- ================= 5 · TWO IDENTITIES ================= -->
<section class="ids night-sec" id="identity" aria-label="Two identities within Dead Coast" data-tone="dark" data-nav-surface="dark">
  <div class="sec-head">
    <div><h2 class="eyebrow mono">05 — Two identities within Dead Coast</h2><div class="h2" data-split>The town<br>has <em>a mascot.</em></div></div>
    <p class="lede">Dead Coast is a small family of marks: the seagull, the lettering, the lockup that puts them together, and the signpost that hangs it in the world. They light up across town wherever a player can stand.</p>
  </div>
  <div class="marks" id="marks"></div>
  <div class="places-h"><h3 class="h3">Where Dead Coast shows up</h3><span class="src">The pier, a deck, a sticker</span></div>
  <div class="places">
    <figure class="pier-site"><div class="pi"><img src="/api/proof-media/pier-game.webp" alt="The Dead Coast Pier sign on the boardwalk, in game" loading="lazy"></div><figcaption><b>On the pier</b><span class="src render">The boardwalk arch</span></figcaption></figure>
    <figure class="deck"><img src="/api/proof-media/service-game-decks-seagull-mascot.webp" alt="Seagull Mascot deck" loading="lazy"><figcaption><b>On a deck</b><span class="src art">Seagull Mascot</span></figcaption></figure>
    <figure class="stick"><img src="/api/proof-media/dead-coast-stickers-dead-coast-pier.webp" alt="Dead Coast Pier sticker" loading="lazy"><figcaption><b>On a sticker</b><span class="src art">Dead Coast Pier</span></figcaption></figure>
  </div>
</section>

<section class="rc night-sec" id="reclamation" aria-label="The Reclamation Center" data-tone="dark" data-nav-surface="dark">
  <div class="tubes" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="rc-in">
    <div class="sec-head">
      <div><h2 class="eyebrow mono" style="color:#9fc0c9">The other identity</h2><div class="h2">Then the<br><em>water authority.</em></div></div>
      <p class="lede">Across town the lights are fluorescent and the tone changes. The WestCose Reclamation Authority speaks in a formal signature, numbered signage and public-service posters, the kind of civic branding that makes the outbreak hit harder when it arrives.</p>
    </div>
    <div class="rc-sig">
      <div class="sig"><img src="/api/proof-media/dead-coast-reclamation-branding-horizontal-signature.webp" alt="WestCose Reclamation Authority horizontal signature" loading="lazy"></div>
      <div class="badge"><img src="/api/proof-media/dead-coast-reclamation-branding-authority-badge.webp" alt="Reclamation Authority badge" loading="lazy"></div>
    </div>
    <div class="signs" id="signs"></div>
  </div>
</section>
<section class="siren" id="outbreak" aria-label="From civic poster to outbreak poster" data-tone="dark" data-nav-surface="dark">
  <div class="sr-pin" id="srPin">
    <div class="sr-c sr-c1">
      <div class="sr-copy">
        <h2 class="eyebrow mono">Public service</h2>
        <div class="h2">Every drop<br>deserves a<br><em>second chance.</em></div>
        <p class="lede">Cheerful water drops, clean pipes, a sunrise over the plant. The Authority’s posters sell the town on its own treatment works.</p>
        <span class="src art">Company posters · Every Drop, Keep the Coast Clean, Making Waves</span>
      </div>
      <div class="sr-wall">
        <img class="cv l" src="/api/proof-media/dead-coast-company-posters-keep-the-coast-clean.webp" alt="Keep the Coast Clean poster" loading="lazy">
        <img class="cv m" src="/api/proof-media/dead-coast-company-posters-every-drop-deserves-a-second-chance.webp" alt="Every Drop Deserves a Second Chance poster" loading="lazy">
        <img class="cv r" src="/api/proof-media/dead-coast-company-posters-making-waves.webp" alt="Making Waves poster" loading="lazy">
      </div>
    </div>
    <div class="sr-c sr-c2" aria-hidden="true">
      <div class="sr-copy">
        <h2 class="eyebrow mono">Outbreak</h2>
        <div class="h2">Quarantine<br><em>division.</em></div>
        <p class="lede">Same plant, same palette, gone sour. The outbreak posters go up over the civic ones, so the setting tells the story before anything moves.</p>
        <span class="src art">Zombie posters · Quarantine Division, The Night Shift, Surf Skate Zombie</span>
      </div>
      <div class="sr-wall">
        <img class="zq" src="/api/proof-media/dead-coast-zombie-posters-quarantine-division.webp" alt="Quarantine Division poster" loading="lazy">
        <img src="/api/proof-media/dead-coast-zombie-posters-the-night-shift.webp" alt="The Night Shift poster" loading="lazy">
        <img src="/api/proof-media/dead-coast-zombie-posters-surf-skate-zombie.webp" alt="Surf Skate Zombie poster" loading="lazy">
      </div>
    </div>
    <div class="sr-t" role="group" aria-label="Show the posters" data-wc-control="group">${controlLensMarkup}
      <button aria-pressed="true">Public service</button>
      <button aria-pressed="false">Outbreak</button>
    </div>
  </div>
</section>

<!-- ================= 6 · PERKS ================= -->
<section class="perks sec" id="perks" aria-label="The seven perks of Outbreak Reclamation" data-tone="dark" data-nav-surface="dark">
  <div class="perk-feature">
    <div class="perk-intro">
      <h2 class="eyebrow mono">06 — Outbreak · Reclamation</h2>
      <div class="h2" data-split>Seven sodas.<br><em>Seven perks.</em></div>
      <p class="lede">We drew seven perk icons for WestCose World’s zombie survival mode. Spend points at a vending machine and finish the soda to activate a perk. The icon above the machine stays on your HUD until you go down.</p>
    </div>
    <figure class="perk-scene">
      <button class="perk-shot" aria-haspopup="dialog">
        <img src="${firstPerk.machine}" alt="${firstPerk.machineAlt}" width="1280" height="800" loading="lazy">
        <span class="mono">Enlarge <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 9V14H7M9 2H14V7M14 2L9 7M2 14L7 9"/></svg></span>
      </button>
      <figcaption>
        <div class="mono"><span>In-game capture</span><b data-room>${firstPerk.room}</b></div>
        <p class="perk-credit">We added signs, artwork and weathered finishes to <a href="https://sketchfab.com/3d-models/vending-machine-ps1-low-poly-1dd16274855e4da7b6dc332a30bf438c" target="_blank" rel="noopener">Vending Machine – PS1 Low Poly by Wersaus33</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>
      </figcaption>
    </figure>
    <div class="perk-picker">
      <p class="mono">Pick an icon to see its machine</p>
      <div class="perk-choices" role="group" aria-label="Perk machines">
        ${gamePerks.map((perk, index) => `
          <button aria-label="${perk.name}" title="${perk.name}" aria-pressed="${index === 0}" aria-controls="perkDetail">
            <img src="${perk.hud}" alt="" width="44" height="53" loading="lazy">
          </button>`).join("")}
      </div>
      <div class="perk-detail" id="perkDetail" aria-live="polite" aria-atomic="true">
        <h3 class="h3">${firstPerk.name}</h3>
        <b class="mono">${firstPerk.price}</b>
        <p>${firstPerk.description}</p>
      </div>
    </div>
  </div>

  <div class="dbrs" id="dbrs">
    <div class="sec-head">
      <div>
        <h2 class="eyebrow mono">Machine artwork &amp; HUD icons</h2>
        <div class="h2" data-split>Read it <em>on the run.</em></div>
      </div>
      <p class="lede">Each soda gets a full illustration on the machine. For the sign and the row of active perks on screen, we kept one detail you can spot mid-wave. A life ring means a second chance. Skate shoes mean speed.</p>
    </div>
    <div class="perk-tools">
      <span class="mono">Select a design to enlarge</span>
      <div class="sizes" role="group" aria-label="Compare HUD icon sizes" data-wc-control="group">${controlLensMarkup}
        <button data-sz="hud" aria-pressed="true">HUD 44 × 53</button>
        <button data-sz="touch" aria-pressed="false">Touch 24 × 30</button>
      </div>
    </div>
    <div class="seven" id="seven" data-size="hud" data-rise="kids">
      ${gamePerks.map(perk => `
        <button class="pk" aria-haspopup="dialog">
          <img class="pk-panel" src="${perk.thumbnail}" alt="" loading="lazy">
          <span class="pk-icon"><img src="${perk.hud}" alt="" width="44" height="53" loading="lazy"></span>
          <span class="pk-copy"><b>${perk.name}</b><span>${perk.effect}</span></span>
        </button>`).join("")}
    </div>
  </div>

  <aside class="perk-shop" aria-label="Perk shirts in the WestCose Shop">
    <div>
      <h3 class="eyebrow mono">After the round · WestCose Shop</h3>
      <div class="h3">Wear your favorite perk.</div>
      <p>Want to wear the perk that saved your run? We made a tee for every soda, with the icon on the chest and the machine art across the back.</p>
      <p>Next time you play, open <b>Apparel → Perks</b> in the WestCose Shop. Pick a tee and choose <b>Equip setup</b> to put it on your skater. You’ll still need the soda for the perk.</p>
      <a class="mono" href="https://world.westcose.com" target="_blank" rel="noopener">Play WestCose World ↗</a>
    </div>
    <figure class="perk-tee">
      <img src="${firstPerk.front}" alt="${firstPerk.name} chest icon" width="480" height="560" loading="lazy">
      <img src="${firstPerk.back}" alt="${firstPerk.name} back print" width="480" height="560" loading="lazy">
      <figcaption>
        <button aria-label="Previous perk shirt">←</button>
        <span class="mono" aria-live="polite">${firstPerk.name} · Front &amp; back</span>
        <button aria-label="Next perk shirt">→</button>
      </figcaption>
    </figure>
  </aside>
</section>

<!-- ================= 7 · MORE PRODUCTION + WORK WITH WESTCOSE ================= -->
<section class="work sec" id="production" aria-label="More production work" data-tone="light" data-nav-surface="light">
  <div class="sec-head">
    <div><h2 class="eyebrow mono" style="color:#6a675f">07 — More production</h2><div class="h2" data-split style="margin-top:18px">From lettering<br>to boardwalk.</div></div>
    <p class="lede d">The Dead Coast Pier sign, credited stage by stage, and a 2D sprite study from CITRYN Fight Club.</p>
  </div>
  <div class="pier" id="pier">
    <figure><div class="im fit" style="background:#fff"><img src="/api/proof-media/pier-artwork.webp" alt="Dead Coast Pier lettering artwork" loading="lazy"></div><i>01</i><b>Pier lettering</b><span>Drawn by WestCose</span></figure>
    <figure><div class="im gy"><img src="/api/proof-media/pier-raw.webp" alt="Generated pier sign top, untextured" loading="lazy"></div><i>02</i><b>Generated sign top</b><span>Generated from the lettering</span></figure>
    <figure><div class="im gy"><img src="/api/proof-media/pier-model.webp" alt="Pier sign model with posts" loading="lazy"></div><i>03</i><b>Blender assembly</b><span>Posts, arch and sign joined</span></figure>
    <figure><div class="im gy"><img src="/api/proof-media/pier-assembled.webp" alt="Assembled pier sign" loading="lazy"></div><i>04</i><b>Assembled</b><span>Ready for the scene</span></figure>
    <figure><div class="im"><img src="/api/proof-media/pier-game.webp" alt="Pier sign in game" loading="lazy"></div><i>05</i><b>In the game</b><span class="src render" style="font-size:9px">Boardwalk</span></figure>
  </div>
  <div class="pier-line" aria-hidden="true"><i id="pierLine"></i></div>
  <div class="ftr">
    <div><span class="pend">Authorship and use pending</span><h3 class="h3" style="font-size:clamp(28px,2.6vw,40px);margin:14px 0 12px">CITRYN Fight Club · Tom’s run</h3><p style="color:#47453f;margin-bottom:16px">A working run strip, the runtime sheet it became, and a match capture. Shown for review while authorship and usage rights are checked.</p><div class="runner" role="img" aria-label="Run cycle playing from the runtime sheet"><div class="gr"></div><div class="sp"></div></div></div>
    <div class="ftr-strip"><img src="/api/proof-media/fighter-source.webp" alt="Working run strip" loading="lazy"><span class="src pending">Working run strip</span><img src="/api/proof-media/fighter-export.webp" alt="Runtime sprite sheet" loading="lazy"><span class="src pending">Runtime sheet · 8 frames</span><img class="sc" src="/api/proof-media/fighter-scene.webp" alt="CITRYN Fight Club match capture" loading="lazy"><span class="src pending">Match capture</span></div>
  </div>
</section>

<section class="hire sec" id="start" aria-label="Work with WestCose" data-tone="light" data-nav-surface="light">
  <div class="sun" aria-hidden="true"></div>
  <div class="sec-head">
    <div><h2 class="eyebrow mono">Work with WestCose · sunrise</h2><div class="h2" data-split style="margin-top:18px">Art that ships<br>in the <em>build.</em></div></div>
    <p class="lede">Bring the engine and the scene. The work comes back as files the game can load, with notes on where each one goes and a proof from inside the build whenever the project allows it.</p>
  </div>
  <div class="hire-grid" data-rise="kids">
    <div class="hire-card"><h3>Commission</h3><ul><li>Game UI and HUD art</li><li>Original gear graphics: decks, shirts, stickers</li><li>In-world identity and signage</li><li>Textures for a supplied mesh</li><li>Sprite frames</li></ul></div>
    <div class="hire-card"><h3>Bring</h3><ul><li>The engine and target dimensions</li><li>The scene it lives in</li><li>Any mesh or UV template</li><li>The animation list or UI states</li></ul></div>
    <div class="hire-card"><h3>Receive</h3><ul><li>The agreed exports</li><li>Placement or state notes</li><li>Source files, where scoped</li><li>An in-game proof when the project allows it</li></ul></div>
  </div>
  <div class="hire-cta">
    <h2 class="h2">Build the<br>next loadout.</h2>
    <div class="cta-row"><a class="btn btn-ink" href="/start-a-project/?service=game-artwork" data-wc-control="primary">${controlLensMarkup}Discuss game artwork<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a><a class="btn btn-line" href="https://world.westcose.com" target="_blank" rel="noopener" data-wc-control="secondary">${controlLensMarkup}<span>Play WestCose World</span><svg aria-hidden="true" class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
  </div>
</section>
<div class="loupe" id="loupe" aria-hidden="true"><b></b></div>
`;
