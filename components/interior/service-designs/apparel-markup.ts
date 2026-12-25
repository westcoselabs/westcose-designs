import { controlLensMarkup } from "@/components/ui/control-lens";

export const apparelMarkup = `
<div class="grainfx" aria-hidden="true"></div>

<!-- ============ 1 · WHAT PEOPLE TAKE HOME ============ -->
<section class="hero" id="top" data-nav-surface="light">
  <div class="hero-pin grain" id="heroPin">
    <div class="hero-copy">
      <div class="hc-top">
        <h1 tabindex="-1" class="eyebrow mono" data-intro>Apparel &amp; merch design</h1>
        <div class="h1"><span class="ln"><span>Apparel</span></span><span class="ln"><span>and merch</span></span><span class="ln"><span>worth <em>keeping.</em></span></span></div>
      </div>
      <div class="hc-bot">
        <p class="lede" data-intro>I draw original graphics and build them into tees, sweatshirts, hats, patches and stickers. You see how the artwork sits on each piece, then get the approved designs and files set up for production.</p>
        <div class="cta-row" data-intro>
          <a class="btn btn-ink" href="/start-a-project/?service=apparel-merchandise" data-wc-control="primary">${controlLensMarkup}Design a merch collection<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
          <a class="btn btn-line dk" href="#featured" data-wc-control="secondary">${controlLensMarkup}<span>Explore the featured collection</span></a>
        </div>
      </div>
    </div>
    <div class="hero-table" id="table" aria-label="Pieces from WestCose collections">
      <div class="sun" aria-hidden="true"></div>
      <figure class="it hood" data-d="14"><div class="it-p"><div class="float"><img src="/api/proof-media/westcose-summer-2025-brown-hoodie-small.webp" alt="Brown pullover hoodie with the WestCose emblem on the chest"></div></div><figcaption class="tag"><b>Pullover hoodie</b>Summer 2025 · mockup</figcaption></figure>
      <figure class="it tee" data-d="26"><div class="it-p"><div class="float"><img src="/experience/apparel/back-low-tide-high-risk.webp" alt="Black tee, back, with the full-color Low Tide High Risk illustration"></div></div><figcaption class="tag"><b>Low Tide High Risk</b>Summer 2026 · tee back · mockup</figcaption></figure>
      <figure class="it cap" data-d="40"><div class="it-p"><div class="float"><img src="/api/proof-media/service-apparel-patch-cap-02.webp" alt="Black trucker cap with the round WestCose patch"></div></div><figcaption class="tag"><b>Patch cap</b>WestCose cap proof · mockup</figcaption></figure>
      <figure class="it stk" data-d="54"><div class="it-p"><div class="float"><img src="/api/proof-media/dead-coast-stickers-local-menace.webp" alt="Local Menace die-cut sticker artwork"></div></div><figcaption class="tag"><b>Local Menace</b>Dead Coast · game sticker artwork</figcaption></figure>
    </div>
    <p class="hero-cap" id="heroCap" aria-hidden="true"></p>
    <div class="zoom" id="zoom" aria-hidden="true"><img src="/api/proof-media/westcose-art-low-tide-high-risk.webp" alt=""></div>
    <div class="zoom-copy" id="zoomCopy">
      <h2 class="eyebrow mono" style="color:#b9b4a6">Low Tide High Risk · the flat art</h2>
      <div class="h2">Every piece<br>starts as a <em>drawing.</em></div>
      <p>Lettering, illustration and a palette drawn for the shirt — then sized, separated and set up for the way it will be printed.</p>
      <p class="src art">WestCose illustration · printed as the Summer 2026 back</p>
    </div>
  </div>
</section>

<!-- ============ 2 · FEATURED COLLECTION ============ -->
<section class="feat" id="featured" data-nav-surface="dark">
  <div class="feat-head">
    <div>
      <h2 class="eyebrow mono">01 — Featured collection · WestCose Shop, Summer 2026</h2>
      <div class="h2" data-split>Built to<br><em>be worn.</em></div>
    </div>
    <div>
      <p class="lede">Original tee graphics drawn in-house, then prepped for screen print or DTF, so the design hits as hard on cotton as it did on screen. Start with a matched pair: the chest hit names the brand at a glance, the back gives the illustration room.</p>
      <ol class="xp" data-rise="kids">
        <li><i>01</i><b>Illustration</b><span>Drawn in-house, never stock</span></li>
        <li><i>02</i><b>Lettering &amp; type</b><span>Wordmarks with attitude</span></li>
        <li><i>03</i><b>Print prep</b><span>Screen seps and DTF files</span></li>
        <li><i>04</i><b>Sourcing</b><span>Blanks for every budget</span></li>
      </ol>
    </div>
  </div>

  <div class="pair" id="pair">
    <div class="pair-bar">
      <div class="seg" role="group" aria-label="Pairings" data-wc-control="group">${controlLensMarkup}
        <span class="mono lbl">Matched pairs</span>
        <button class="chip" aria-pressed="true" data-pair="0">WestCose or Nothing</button>
        <button class="chip" aria-pressed="false" data-pair="1">WestCose Designs</button>
        <button class="chip mixbtn" aria-pressed="false" data-mix>Mix front &amp; back</button>
      </div>
      <div class="side-tog" role="group" aria-label="Side shown" data-wc-control="group">${controlLensMarkup}
        <button class="chip" aria-pressed="true" data-side="f">Front</button><button class="chip" aria-pressed="false" data-side="b">Back</button>
      </div>
    </div>
    <div class="stage" id="stage">
      <div class="card" id="card">
        <figure class="face f">
          <div class="tee-wrap"><img loading="lazy" decoding="async" id="fImg" src="/experience/apparel/front-westcose-or-nothing.webp" alt=""><span class="ring" id="fRing"><em>Chest hit · 3.5 in</em></span></div>
          <figcaption><span class="mono">Front</span><b id="fT">WestCose or Nothing</b><small id="fM">Left chest · 3.5 in · Screen</small>
            <span class="cyc"><button data-cyc="f" data-dir="-1" aria-label="Previous front design"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg></button><span class="mono" id="fN">1 / 3</span><button data-cyc="f" data-dir="1" aria-label="Next front design"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg></button></span>
          </figcaption>
        </figure>
        <figure class="face b">
          <div class="tee-wrap"><img loading="lazy" decoding="async" id="bImg" src="/experience/apparel/back-westcose-or-nothing.webp" alt=""><span class="area" id="bArea"><em>Full back · 12 in</em></span></div>
          <figcaption><span class="mono">Back</span><b id="bT">WestCose or Nothing</b><small id="bM">Full back · 12 in · Screen</small>
            <span class="cyc"><button data-cyc="b" data-dir="-1" aria-label="Previous back design"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg></button><span class="mono" id="bN">1 / 3</span><button data-cyc="b" data-dir="1" aria-label="Next back design"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg></button></span>
          </figcaption>
        </figure>
      </div>
      <span class="stamp" aria-hidden="true">Preview mix</span>
      <div class="verdict" id="verdict" aria-live="polite"><b>Matched pair</b><span>The released front and back of one design.</span></div>
      <p class="src mock" style="text-align:center;margin-top:6px">Summer 2026 product views · the homepage mixer's artwork</p>
    </div>
    <div class="feat-cta"><a class="btn btn-accent" href="/start-a-project/?service=apparel-merchandise" data-wc-control="primary">${controlLensMarkup}Design a merch collection<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a><a class="btn btn-line" href="/shop/" data-wc-control="secondary">${controlLensMarkup}<span>Shop and order help</span><svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
  </div>

  <div class="closer" id="closer">
    <div class="closer-head">
      <div><h3 class="eyebrow mono" style="margin-bottom:12px">Closer view</h3><div class="h3" data-split>The flat art, the setup, the shot.</div></div>
      <div class="tabs" role="group" aria-label="Designs" id="tabs"></div>
    </div>
    <div class="cv" id="cv" role="tabpanel">
      <figure class="cv-art"><div class="frame"><img loading="lazy" decoding="async" id="cvArt" alt="" data-loupe-bg="#0a0a09"></div><figcaption class="src art" id="cvArtCap"></figcaption></figure>
      <div class="cv-notes">
        <span class="method mono" id="cvMethod"></span>
        <h4 class="h3" id="cvTitle"></h4>
        <p class="mono role" id="cvRole"></p>
        <p id="cvSetup"></p>
        <dl id="cvSizes"></dl>
        <div class="inks" id="cvInks"></div>
        <p class="note">The method shown is the intended art setup for each design.</p>
      </div>
      <figure class="cv-scene"><img loading="lazy" decoding="async" id="cvScene" alt=""><figcaption class="src styled" id="cvSceneCap"></figcaption></figure>
    </div>
  </div>
</section>

<!-- ============ 3 · BUILD OUT THE RANGE ============ -->
<section class="range-h" id="range" data-nav-surface="dark">
  <div class="sec-head" style="margin-bottom:0">
    <div><h2 class="eyebrow mono">02 — Build out the range</h2><div class="h2" data-split>Good logos end up <em>everywhere.</em></div></div>
    <p class="lede">The <a href="/logo-design/">logo page</a> shows how a mark is made. This is what can be made with it, or with artwork drawn just for the collection. Four aisles, four ways the art changes for the piece.</p>
  </div>
</section>
<section class="rooms" id="rooms">
  <article class="room a1" id="aisle1" data-nav-surface="dark"><div class="room-in">
    <div class="a1-h">
      <div><span class="rno"><b>1</b>Aisle one</span><h2 class="eyebrow mono">Tees &amp; sweatshirts · WestCose Shop, Summer 2025</h2><div class="h2" data-split>Same art,<br>new <em>garment.</em></div></div>
      <div><p class="lede">A tee gives the art a flat chest and a wide back. A hoodie brings a pouch pocket and drawcords; a zip splits the chest down the middle. Each one moves the art and sets its size.</p>
        <div class="legend2 mono"><span><i class="lg-z"></i>Print zone</span><span><i class="lg-r"></i>Placement</span><span><i class="lg-o"></i>In the way</span></div></div>
    </div>
    <div class="scan" id="scan"><span class="laser" id="laser" aria-hidden="true"></span></div>
  </div><span class="shade"></span></article>
  <div class="dwell"></div>

  <article class="room a2" id="aisle2" data-nav-surface="dark"><div class="room-in">
    <div>
      <span class="rno"><b>2</b>Aisle two</span>
      <h2 class="eyebrow mono">Hats &amp; patches · Lafferty Daniels cap sheet</h2>
      <div class="h2" data-split>Full script or<br>compact <em>mark.</em></div>
      <p class="lede" style="margin-top:16px">A crown is curved, seamed and small. Put both marks on the same three crowns and the choice makes itself: the script wants the front panels, the compact mark goes anywhere.</p>
      <ol class="rules" id="rules">
        <li><button aria-pressed="true" data-row="0"><i>01</i><span><b>Crown contrast</b><span>On a black crown the thread goes white, so either mark reads straight off the cap.</span></span></button></li>
        <li><button aria-pressed="false" data-row="1"><i>02</i><span><b>Clean patch edge</b><span>On a white crown the art moves onto a patch. The patch brings its own contrast and a finished border.</span></span></button></li>
        <li><button aria-pressed="false" data-row="2"><i>03</i><span><b>Stitchable detail</b><span>A side panel is tiny. Only the compact mark keeps its spaces open enough to stitch there.</span></span></button></li>
      </ol>
    </div>
    <div>
      <div class="mx" id="mx" role="table" aria-label="The full script and the compact mark on three crowns"></div>
      <p class="src mock mx-src">Lafferty Daniels cap sheet · hover to look closer, tap a cap for its other versions</p>
    </div>
  </div><span class="shade"></span></article>
  <div class="dwell"></div>

  <article class="room a3" id="aisle3" data-nav-surface="dark"><div class="room-in">
    <div class="a3-copy">
      <span class="rno" style="align-self:flex-start"><b>3</b>Aisle three</span>
      <h2 class="eyebrow mono">Stickers · Dead Coast</h2>
      <div class="h2" data-split>The drawing<br>decides the <em>edge.</em></div>
      <p class="lede" style="margin-top:16px">A die-cut sticker follows the outline of the art with an even border, so the shape of the drawing becomes the shape of the sticker. Throw them around, then tap one to trace its cut.</p>
      <div class="cutbox">
        <figure id="dcFig"></figure>
        <div class="cutinfo mono"><span><i></i>Cut path</span><b id="dcName">Local Menace</b><span>Traced in <span id="dcPts" style="color:#fff">0</span> points</span><button class="again" id="dcAgain">Cut again</button></div>
      </div>
      <div class="sticker-choices" aria-label="Choose a sticker to trace" id="stickerChoices"></div>
      <p class="src demo" style="margin-top:10px">Game sticker artwork · cut path traced from the artwork's edge</p>
    </div>
    <div class="slap" id="slap"><p class="hint mono">Drag · throw · tap one to trace it</p><span class="neon sneon" id="slapSign" aria-hidden="true">Stick around</span></div>
  </div><span class="shade"></span></article>
  <div class="dwell"></div>

  <article class="room a4" id="aisle4" data-nav-surface="dark"><div class="room-in">
    <div>
      <span class="rno"><b>4</b>Aisle four</span>
      <h2 class="eyebrow mono">Patterned apparel · Lafferty Daniels · Waterbury</h2>
      <div class="h2" data-split>One flag,<br>the whole <em>shirt.</em></div>
      <ol class="psteps" id="psteps">
        <li class="on"><b>The mark</b><p>Waterbury's little flag, drawn as a single, simple shape.</p></li>
        <li><b>The repeat</b><p>Tiled into a repeat it carries the identity across a big surface: flags up close, a texture in the club's blue from across the room.</p></li>
        <li><b>Polo and cap</b><p>The polo takes the pattern; the cap gets a patch in the same blue, so the pair reads as one collection.</p></li>
      </ol>
      <span class="pms mono"><i></i>Pantone P 120-1 C + White</span>
    </div>
    <div class="pat-view" id="patView">
      <div class="pv-rep" id="pvRep"></div>
      <img loading="lazy" decoding="async" class="pv-flag" id="pvFlag" src="/api/proof-media/ld-flag.webp" alt="Waterbury flag mark">
      <img loading="lazy" decoding="async" class="pv-polo" id="pvPolo" src="/api/proof-media/lafferty-polo.webp" alt="Waterbury polo and cap flat with Pantone swatches">
      <span class="pv-tag mono" id="pvTag">01 · The mark</span>
    </div>
    <figure class="cw" style="margin:0"><div class="cw-t" id="cwT"><img loading="lazy" decoding="async" src="/api/proof-media/ld-colorways.webp" alt="Twelve patterned polo colorways"><img loading="lazy" decoding="async" src="/api/proof-media/ld-colorways.webp" alt="" aria-hidden="true"></div><figcaption class="src mock">Summer 2024 colorways</figcaption></figure>
  </div><span class="shade"></span></article>
  <div class="dwell long"></div>
</section>

<!-- ============ 4 · BETWEEN THE IDEA AND THE PRINT ============ -->
<section class="proc-h" id="process" data-nav-surface="dark">
  <div class="sec-head" style="margin-bottom:0">
    <div><h2 class="eyebrow mono">03 — Between the idea and the print · Surf &amp; Turf, Summer 2025</h2><div class="h2" data-split>One project,<br>start to <em>finish.</em></div></div>
    <p class="lede">Surf &amp; Turf has a full back illustration, a chest version and matching tee mockups, so it can show every step on one roll: the drawing, the proofs, the print files and the images that sell it.</p>
  </div>
</section>
<section class="strip" id="strip" data-nav-surface="dark">
  <div class="strip-pin">
    <div class="reel" id="reel">
      <article class="fr" id="fr1"><span class="edge mono">WESTCOSE 400 ▸ 01</span>
        <header class="fr-h"><i class="fr-n">01</i><div><h3 class="h3">Original design</h3><p>Custom illustration and lettering drawn from a brief, or existing brand art developed into a family of graphics, with the front, back and any other placements planned as a set.</p></div></header>
        <div class="fr-b f1">
          <figure class="poster"><img loading="lazy" decoding="async" src="/api/proof-media/westcose-art-surf-turf.webp" alt="Surf and Turf full illustration: a skeleton carrying a surfboard and a fishing rod"><figcaption class="src art">Surf &amp; Turf · the full illustration</figcaption></figure>
          <svg class="arrow" viewBox="0 0 110 60" aria-hidden="true"><path d="M4 30h96M88 18l12 12-12 12"/><text x="4" y="16">Simplify</text><text x="4" y="54">for 3.5 in</text></svg>
          <div class="f1-side">
            <figure class="chest"><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-chest-art.webp" alt="Surf and Turf chest version: arc lettering around the WC monogram"></figure>
            <p>The chest version keeps the arc lettering and swaps the skeleton for the monogram, so it still reads at 3.5 in.</p>
            <p class="src art">Chest version · Summer 2025</p>
          </div>
        </div>
      </article>

      <article class="fr" id="fr2"><span class="edge mono">WESTCOSE 400 ▸ 02</span>
        <header class="fr-h"><i class="fr-n">02</i><div><h3 class="h3">Mockups &amp; proofs</h3><p>The design is placed on the selected blanks, scale and position compared, and color and detail adjusted for the garment. Placements and colorways are agreed before production.</p></div></header>
        <div class="fr-b f2">
          <figure><div class="col"><div class="tile"><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-front.webp" alt="Surf and Turf tee, front"></div><div class="tile"><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-back.webp" alt="Surf and Turf tee, back"></div></div><figcaption class="src mock">Front and back</figcaption></figure>
          <figure><div class="col"><div class="tile dk"><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-chest-art.webp" alt="Chest art in cream on a black blank"><span>Black blank · cream ink</span></div><div class="tile lt"><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-chest-art.webp" alt="Chest art in a dark ink on a bone blank"><span>Bone blank · dark ink</span></div></div><figcaption class="src demo">Ink flipped for a light blank</figcaption></figure>
          <div class="sheet" id="sheet">
            <div class="sheet-h"><b>Approval sheet<br>Surf &amp; Turf · back</b><span class="mono">Proof v3 · example</span></div>
            <div class="sheet-fig">
              <img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-back.webp" alt="Surf and Turf back proof with placement dimensions">
              <svg class="dim" viewBox="0 0 100 100" aria-hidden="true">
                <path class="d" d="M33 60 V64 M68 60 V64 M33 62 H68"/><text x="42" y="68">12 IN WIDE</text>
                <path class="d" d="M74 9 H78 M74 14 H78 M76 9 V14"/><text x="79" y="12.8">3 IN</text>
                <path class="d" d="M27 14 V56 M25 14 H29 M25 56 H29"/><text x="13" y="36">14 IN</text>
              </svg>
            </div>
            <dl class="spec">
              <dt>Blank</dt><dd>Black crew tee</dd>
              <dt>Placement</dt><dd>Full back, centered</dd>
              <dt>From collar</dt><dd>3 in</dd>
              <dt>Print size</dt><dd>12 × 14 in</dd>
              <dt>Art</dt><dd>Back v3 · one ink</dd>
              <dt>Ink</dt><dd>Cream over white</dd>
            </dl>
            <p class="src ex">Dimensions and blank illustrate the format; real jobs carry the confirmed specs</p>
            <span class="ok-stamp" id="okStamp">Approved</span>
          </div>
        </div>
      </article>

      <article class="fr" id="fr3"><span class="edge mono">WESTCOSE 400 ▸ 03A</span>
        <header class="fr-h"><i class="fr-n">03</i><div><h3 class="h3">Print-ready setup · screen print</h3><p>Final output size is set and fine lines, knockouts, transparency and the vendor's format checked. Spot-color screen print gets one separation per ink, with any underbase reviewed with the printer.</p></div></header>
        <div class="fr-b f3">
          <div class="bed" id="bed">
            <div class="mesh" id="mesh"></div>
            <img loading="lazy" decoding="async" class="pl u" id="plU" src="/api/proof-media/service-apparel-surf-turf-under.webp" alt="Plate 1, white underbase">
            <img loading="lazy" decoding="async" class="pl i" id="plI" src="/api/proof-media/service-apparel-surf-turf-ink.webp" alt="Plate 2, cream ink">
            <div class="flash" id="flash"></div>
            <div class="sq" id="sq" aria-hidden="true"><i></i></div>
            <span class="pass mono" id="pass">Black blank</span>
          </div>
          <div class="f3-side">
            <ol class="plist">
              <li id="p1"><i style="background:#fff"></i><b>Plate 1 · White underbase</b><span>Choked just inside the cream, so it never peeks out</span></li>
              <li id="p2"><i id="inkSw" style="background:#dcd2b8"></i><b>Plate 2 · Cream</b><span>The one spot ink in the design</span></li>
            </ol>
            <ul class="check" id="check">
              <li><svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="10"/><path d="M6 11.5l3.3 3.2L16 7.8"/></svg><span><b>Final output size</b> — 12 in back, 3.5 in chest</span></li>
              <li><svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="10"/><path d="M6 11.5l3.3 3.2L16 7.8"/></svg><span><b>Fine lines</b> — held above the printer's minimum at size</span></li>
              <li><svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="10"/><path d="M6 11.5l3.3 3.2L16 7.8"/></svg><span><b>Knockouts</b> — the black shirt shows through the linework</span></li>
              <li><svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="10"/><path d="M6 11.5l3.3 3.2L16 7.8"/></svg><span><b>Transparency</b> — clean edges, no stray pixels</span></li>
              <li><svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="10"/><path d="M6 11.5l3.3 3.2L16 7.8"/></svg><span><b>Vendor format</b> — files exported to the printer's spec</span></li>
            </ul>
            <p class="src demo">Sample separation made from the approved Surf &amp; Turf art, not the job's production film. The print pass is illustrated.</p>
          </div>
        </div>
      </article>

      <article class="fr" id="fr4"><span class="edge mono">WESTCOSE 400 ▸ 03B</span>
        <header class="fr-h"><i class="fr-n">03</i><div><h3 class="h3">Print-ready setup · DTF</h3><p>Detailed, full-color art skips the separations: DTF gets one sized, full-color export with transparency, which the printer prints to film and presses onto the blank.</p></div></header>
        <div class="fr-b f4">
          <div class="dtfv" id="dtfv"><div class="fab" id="fab"></div><img loading="lazy" decoding="async" src="/api/proof-media/service-apparel-lthr-dtf.webp" alt="Low Tide High Risk artwork exported with a transparent background"><div class="heat" id="heat"></div><div class="film" id="film"></div><span class="pass mono" id="dtfState">On film · transparent background</span></div>
          <div class="f4-side">
            <p class="mono" style="color:var(--amber)">DTF export · Low Tide High Risk</p>
            <p>Fine linework and soft shading in full color. Instead of a plate per ink it is exported once, at finished size, with the background knocked out to transparency.</p>
            <dl class="spec2"><dt>Export</dt><dd>12 in wide, at size</dd><dt>Background</dt><dd>Transparent</dd><dt>Color</dt><dd>Full color · one file</dd></dl>
            <div class="ruler12"><span>0</span><i></i><span>12 in</span></div>
            <p class="src demo">Black knocked out to transparency from the approved art; the press and peel are illustrated</p>
          </div>
        </div>
      </article>

      <article class="fr" id="fr5"><span class="edge mono">WESTCOSE 400 ▸ 04</span>
        <header class="fr-h"><i class="fr-n">04</i><div><h3 class="h3">Product &amp; launch images</h3><p>Once the artwork is approved, the views needed to list, promote or sell the piece: a flat lay, product mockups and campaign crops, scoped to the client's channels.</p></div></header>
        <div class="fr-b f5">
          <figure class="crop"><div class="cs" id="cropStage"><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-deck.webp" alt="Surf and Turf tee laid on a boat deck"><div class="crop-frame" id="cropFrame"><b id="cropLab">Listing · 1:1</b></div></div><figcaption class="src styled">On deck · example crops per channel</figcaption></figure>
          <figure class="camp"><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-campaign.webp" alt="Surf and Turf campaign image with front and back tees"><figcaption class="src styled">Campaign image</figcaption></figure>
          <div class="f5-col">
            <figure><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-surf-turf-front.webp" alt="Surf and Turf tee front mockup"><figcaption class="src mock">Product view</figcaption></figure>
            <figure><img loading="lazy" decoding="async" src="/api/proof-media/westcose-summer-2025-sunshine-shadows-flat-lay.webp" alt="Sunshine and Shadows tees as a flat lay"><figcaption class="src flat">Summer 2025</figcaption></figure>
          </div>
        </div>
      </article>
    </div>
    <div class="strip-hud mono" id="hud"><span class="on">01 Original design</span><span>02 Mockups &amp; proofs</span><span>03 Print-ready setup</span><span>04 Product &amp; launch</span><span class="bar"><i id="hudBar"></i></span></div>
  </div>
</section>

<!-- ============ 5 · FROM PROOF TO HANDOFF ============ -->
<section class="handoff" id="handoff" data-nav-surface="dark">
  <div class="sec-head">
    <div><h2 class="eyebrow mono">04 — From proof to handoff</h2><div class="h2" data-split>Which file<br>goes <em>where.</em></div></div>
    <p class="lede">The kit is grouped by what you do with it: the artwork you keep, the production files your printer needs, and the launch images for the listing and feed. Here is a sample handoff for Surf &amp; Turf: pick where a file is going and see exactly what goes there.</p>
  </div>
  <div class="kit" id="kit">
    <div class="kit-top">
      <div class="kit-name"><span class="fold" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2.5h9A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg></span><div><span class="mono">Sample handoff · 3 folders · 13 files</span><b>WestCose_SurfTurf_SS25 /</b></div></div>
      <div class="kit-q" role="group" aria-label="Where is the file going?" id="kitQ"><span class="mono lbl">Where's it going?</span></div>
    </div>
    <div class="kit-body">
      <aside class="bay" id="bay" aria-live="polite"></aside>
      <div class="groups" id="kitGroups"></div>
    </div>
  </div>
  <p class="src demo hf-note">Sample handoff · file names are illustrative and what's included is scoped per project</p>

  <div class="routes-h">
    <div><h3 class="eyebrow mono">Sourcing &amp; run size</h3><div class="h3">The run picks the route.</div></div>
    <p class="lede" style="max-width:52ch">Quantities, methods and vendor responsibilities are confirmed per project, including who handles physical proofs.</p>
  </div>
  <div class="seg" role="group" aria-label="What are you making?" id="runQ"><span class="mono lbl">What are you making?</span></div>
  <div class="routes" id="routes"></div>
</section>

<!-- ============ CLOSE ============ -->
<section class="close" id="start" data-nav-surface="dark">
  <canvas class="nogl" id="leak" aria-hidden="true"></canvas>
  <div class="close-in">
    <span class="neon late" id="late" aria-hidden="true">Open late</span>
    <p class="eyebrow mono">Start a collection</p>
    <h2 class="cta-h" data-split>Design a merch <em>collection.</em></h2>
    <p class="lede">The project can start from a concept or from a mark you already have. Send what you know, rough is fine:</p>
    <ol class="ask" id="ask"></ol>
    <div class="cta-row" style="margin-top:28px"><a class="btn btn-accent" href="/start-a-project/?service=apparel-merchandise" data-wc-control="primary">${controlLensMarkup}Design a merch collection<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a><a class="btn btn-line" href="/shop/" data-wc-control="secondary">${controlLensMarkup}<span>Shop and order help</span><svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
  </div>
  <p class="src styled close-src">Summer 2026 campaign · motel</p>
</section>
`;
