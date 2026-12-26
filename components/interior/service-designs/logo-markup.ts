import { controlLensMarkup } from "@/components/ui/control-lens";

export const logoMarkup = `
<!-- ===== 01 HERO · liquid-glass loupe over the studio's wall of marks ===== -->
<section class="hero" id="top" data-nav-surface="dark" aria-label="Logo design">
  <div class="wall-fallback" aria-hidden="true"><img src="/api/proof-media/service-logo-ryde-round.webp" alt=""><img src="/api/proof-media/service-logo-ur-circle.webp" alt=""><img src="/api/proof-media/service-logo-vested-hex.webp" alt=""><img src="/api/proof-media/service-logo-proformance-circle.webp" alt=""><img src="/api/proof-media/service-logo-eightysixd-heritage.webp" alt=""><img src="/api/proof-media/service-logo-klean.webp" alt=""><img src="/api/proof-media/service-logo-eg-collective.webp" alt=""><img src="/api/proof-media/service-logo-smoke-bomb.webp" alt=""><img src="/api/proof-media/service-logo-remedies.webp" alt=""><img src="/api/proof-media/service-logo-ryde-box.webp" alt=""><img src="/api/proof-media/service-logo-active-lifestyle.webp" alt=""><img src="/api/proof-media/service-logo-patch-logo.webp" alt=""></div>
  <canvas id="wall" aria-hidden="true"></canvas>
  <div class="hero-scrim"></div>
  <div class="lens-tag glass" id="lensTag" aria-hidden="true"><b id="lensZoom">×2.2</b><span id="lensName"></span></div>
  <div class="hero-copy">
    <h1 tabindex="-1" class="eyebrow mono">Custom logo design in Bakersfield, CA</h1>
    <div class="h1">
      <span class="ln"><span>A good logo</span></span>
      <span class="ln"><span>survives the</span></span>
      <span class="ln"><span><em>close</em> look.</span></span>
    </div>
    <p class="lede">Custom logo design that starts with several distinct directions, narrows with your feedback and finishes as one signature in color, in one color and in every file you need.</p>
    <div class="cta-row">
      <a class="btn btn-solid" href="/start-a-project/?service=logo-design" data-wc-control="primary">${controlLensMarkup}Start a logo project <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
      <a class="btn glass" href="#rounds" data-wc-control="secondary">${controlLensMarkup}See a real project</a>
    </div>
  </div>
  <p class="hero-hint mono"><b>Move</b> to inspect<br><b>Hold</b> to zoom</p>
</section>

<!-- ===== 02 PROCESS · pulled into focus ===== -->
<section class="focus" id="process">
  <div class="focus-head"><div><h2 class="eyebrow mono">The process</h2><div class="h2" style="margin-top:18px">Pulled into<br><em>focus.</em></div></div><p class="lede">Four stages. Each one narrows the field until a single mark is sharp.</p></div>
  <article class="fstep"><span class="ap">f/1.4</span><h3>Tell us what<br>it’s for</h3><div class="txt"><p>Wide open. Before anything is drawn, we learn what the mark has to do.</p><ul><li>Brand name</li><li>Who it’s for</li><li>Where it’ll be used</li><li>Existing artwork</li><li>What it must keep</li></ul></div></article>
  <article class="fstep"><span class="ap">f/2.8</span><h3>React to several<br>directions</h3><div class="txt"><p>Your first presentation lays out distinct directions side by side, each with notes on what it’s for. You react to real options and decide which to develop.</p></div></article>
  <article class="fstep"><span class="ap">f/5.6</span><h3>Pick, combine,<br>refine</h3><div class="txt"><p>Tell us what’s working. Favorite parts can come from different directions. We combine them, refine, and repeat until one direction stands out.</p></div></article>
  <article class="fstep"><span class="ap">f/11</span><h3>Finalize the<br>files</h3><div class="txt"><p>Lettering, spacing, color and small-size reproduction get locked. Then the logo is prepared in every version you’ll use.</p></div></article>
</section>

<!-- ===== 03 ROUND 1 · a real project ===== -->
<section class="r1" id="rounds">
  <div class="r1-pin">
    <div class="r1-copy">
      <h2 class="eyebrow mono">A real project · Greenfield Union School District</h2>
      <div class="h2">Round one:<br>real <em>options.</em></div>
      <p class="lede">Greenfield’s first presentation laid two main routes side by side, each with notes on what it’s for, plus a few extra ideas worth a look.</p>
      <ul class="legend">
        <li><b>A</b><span><strong>Circular seal.</strong> Leans into tradition, with easy color swaps for letterhead and seals.</span></li>
        <li><b>B</b><span><strong>Shield.</strong> Built as the primary mark for official documents, board materials and building signage.</span></li>
      </ul>
      <p class="yourjob"><b>Your move</b><span>Tell us what you like. It might be a shape from one route, a symbol from another, or a color.</span></p>
      <p class="hintl mono">Hover a sheet to read the notes</p>
    </div>
    <div class="r1-stage" id="r1Stage">
      <div class="pg blank" data-n="1"></div>
      <div class="pg blank" data-n="2"></div>
      <div class="pg" id="pgA"><img loading="lazy" decoding="async" src="/api/proof-media/gf-early-seal.webp" alt="Greenfield round one, circular seal concept sheet with notes" data-loupe="/api/proof-media/gf-early-seal-full.webp"></div>
      <div class="pg" id="pgB"><img loading="lazy" decoding="async" src="/api/proof-media/gf-early-shield.webp" alt="Greenfield round one, shield concept sheet with notes" data-loupe="/api/proof-media/gf-early-shield-full.webp"></div>
      <div class="pg blank" data-n="5"></div>
      <div class="pg blank" data-n="6"></div>
      <div class="pg blank" data-n="7"></div>
      <div class="route glass" id="routeA"><b>Route A</b><span>Circular seal</span></div>
      <div class="route glass" id="routeB"><b>Route B</b><span>Shield</span></div>
      <span class="r1-count mono">First presentation · 7 pages</span>
    </div>
  </div>
</section>

<!-- ===== 04 ROUND 2 · you pick, we refine ===== -->
<section class="picks" id="picks">
  <div class="picks-pin">
    <div class="picks-copy">
      <h2 class="eyebrow mono">Round two · Greenfield</h2>
      <div class="h2">You pick.<br>We <em>refine.</em></div>
      <p class="lede">Feedback doesn’t have to choose a whole logo. Round two kept the pieces that were working and combined them into one seal.</p>
      <ol class="psteps" id="psteps">
        <li><span class="n">1</span><div><b>Pick what’s working</b><span>The circular seal, the book-and-tree symbol, the emerald and gold.</span></div></li>
        <li><span class="n">2</span><div><b>We combine the picks</b><span>The favorites come together in one refined seal.</span></div></li>
        <li><span class="n">3</span><div><b>Notes, then the next round</b><span>Notes go straight onto the sheet, and the next round answers them.</span></div></li>
      </ol>
    </div>
    <div class="picks-stage">
      <div class="psheet" id="psheet">
        <img loading="lazy" decoding="async" src="/api/proof-media/gf-early-seal.webp" alt="Greenfield round-one circular seal sheet" data-loupe="/api/proof-media/gf-early-seal-full.webp">
        <div class="hl" style="left:45%;top:22%;width:43%;height:33.5%"><i>♥ Picked · the seal</i></div>
        <div class="hl below" style="left:16%;top:56%;width:34%;height:9%"><i>♥ Picked · the symbol</i></div>
        <div class="hl" style="left:14.5%;top:43.6%;width:31.5%;height:12%"><i>♥ Picked · the colors</i></div>
      </div>
      <div class="tray" id="tray">
        <p class="tray-title mono"><span>Your picks</span><span id="pickN">0 / 3</span></p>
        <div class="pick glass"><div class="crop" id="kSeal" style="aspect-ratio:1.15"></div><span class="lab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 12.5l5 5L20 6"/></svg>Circular seal</span></div>
        <div class="pick glass"><div class="crop" id="kIcon" style="aspect-ratio:3.1"></div><span class="lab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 12.5l5 5L20 6"/></svg>Book with tree</span></div>
        <div class="pick glass"><div class="crop" id="kPal" style="aspect-ratio:2.1"></div><span class="lab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 12.5l5 5L20 6"/></svg>Emerald + gold</span></div>
        <div class="result" id="result">
          <p class="mono" style="color:var(--warm)">Round two · combined</p>
          <div class="crop" id="kResult" data-loupe="/api/proof-media/gf-refinements-full.webp" data-crop="599,271,520,520" role="img" aria-label="Round two seal: circular seal with the book and tree in emerald and gold, with hand-written notes"></div>
          <b>One seal, refined</b>
          <div class="notes"><span>“Bold font”</span><span>“Add 3 stars”</span><span>“4 versions”</span></div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ===== 05 FINALIZE & PREPARE ===== -->
<section class="sep" id="finalize">
  <div class="sep-pin">
    <div class="sep-copy">
      <h2 class="eyebrow mono">Finalize and prepare</h2>
      <div class="h2">Lock it in.<br><em>Pack it up.</em></div>
      <p class="lede">Once a direction wins, every detail gets locked. Then the finished logo is prepared in each version you’ll use.</p>
      <ol class="steps" id="steps">
        <li><span class="n">01</span><div><b>Color</b><p>Regal Emerald and Rich Gold, carried through as a refined gold gradient.</p></div></li>
        <li><span class="n">02</span><div><b>Details</b><p>Fourteen leaves on the tree, one for each school in the district.</p></div></li>
        <li><span class="n">03</span><div><b>Lettering &amp; spacing</b><p>Bolder serif lettering, three stars under the tagline, type balanced around a strong edge.</p></div></li>
        <li><span class="n">04</span><div><b>The files</b><p>Full color, one color, reversed and a small-size check. Files are exported for print and screen.</p></div></li>
      </ol>
    </div>
    <div class="sep-stage" id="sepStage">
      <div class="sep-stack" id="sepStack">
        <div class="screen" style="--i:0"><div class="ink" id="ink0"></div><span class="tag mono">Layer 01 · Emerald</span></div>
        <div class="screen" style="--i:1"><div class="ink" id="ink1"></div><span class="tag mono">Layer 02 · Gold</span></div>
        <div class="screen" style="--i:2"><div class="ink" id="ink2"></div><span class="tag mono">Layer 03 · Lettering</span></div>
        <div class="screen" style="--i:3"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.3"/><circle cx="50" cy="50" r="41"/><circle cx="50" cy="50" r="31.5" class="f"/><line x1="-6" y1="63.5" x2="106" y2="63.5"/><line x1="-6" y1="72" x2="106" y2="72"/><line x1="50" y1="-6" x2="50" y2="106" class="f"/><line x1="-6" y1="50" x2="106" y2="50" class="f"/><circle cx="50" cy="50" r="1.6"/></svg><span class="tag mono">Layer 04 · Spacing</span></div>
        <div class="composite" id="composite"><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-seal.webp" alt="The finished Greenfield seal"></div>
      </div>
      <div class="vcards" id="vcards">
        <div class="vcard glass"><div class="v dark"><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-seal.webp" alt=""></div><b>Full color</b><small>AI · EPS · PDF</small></div>
        <div class="vcard glass"><div class="v bone"><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-mono.webp" alt=""></div><b>One color</b><small>Embroidery · stamps</small></div>
        <div class="vcard glass"><div class="v ink"><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-mono.webp" alt=""></div><b>Reversed</b><small>Dark backgrounds</small></div>
        <div class="vcard glass"><div class="v px"><canvas id="pxCv" width="400" height="400" aria-hidden="true"></canvas></div><b>Small size</b><small>Checked at 40 px</small></div>
      </div>
    </div>
  </div>
</section>

<!-- ===== 06 THE SIGNATURE ===== -->
<section class="final" id="final">
  <div class="final-pin">
    <div class="leafcount mono"><b id="leafN">14</b><span>leaves<br>14 schools</span></div>
    <div class="final-stage">
      <div class="seal3d" id="seal3d"><div class="seal-zoom" id="sealZoom"><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-seal-full.webp" alt="Greenfield Union School District final seal: tree with fourteen leaves over an open book, emerald and gold"><div class="foil" id="foil"></div></div></div>
    </div>
    <div class="final-copy" id="finalCopy">
      <h2 class="eyebrow mono">The signature</h2>
      <div class="h2">One seal.<br><em>Fourteen</em><br>schools.</div>
    </div>
    <div class="final-meta mono" id="finalMeta"><span>Greenfield Union School District</span><span>District seal · final</span><a href="/portfolio/greenfield/">See the full Greenfield story →</a></div>
  </div>
</section>

<!-- ===== 07 HANDOFF ===== -->
<section class="kit" id="handoff">
  <div class="kit-head"><div><h2 class="eyebrow mono">What you take home</h2><div class="h2" style="margin-top:18px">One logo.<br><em>Every</em> file.</div></div><p class="lede">The handoff for a logo project. Pricing, timing and revision rounds are set in your quote.</p></div>
  <div class="kit-grid">
    <div class="k glass w3"><div class="vis color"><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-seal.webp" alt="Final logo in agreed color"></div><b>Final logo · agreed color</b><p>The approved signature in its finished palette.</p></div>
    <div class="k glass w3"><div class="vis mono"><div><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-mono.webp" alt="One-color version, dark on light"></div><div><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-mono.webp" alt="One-color version reversed"></div></div><b>One-color versions</b><p>Dark on light and reversed, for embroidery, stamps and single-ink print.</p></div>
    <div class="k glass w2"><div class="vis vec"><svg viewBox="0 0 200 120" aria-hidden="true" class="vec-anim"><path d="M20 90 C 40 20, 90 10, 100 60 S 160 110, 180 30" fill="none" stroke="#ece8dc" stroke-width="2"/><g stroke="#e18453" stroke-width="1"><line x1="20" y1="90" x2="40" y2="20"/><line x1="100" y1="60" x2="90" y2="10"/><line x1="100" y1="60" x2="110" y2="110"/><line x1="180" y1="30" x2="160" y2="110"/></g><g fill="#0b0c0c" stroke="#e18453" stroke-width="1.5"><rect x="16" y="86" width="8" height="8"/><rect x="96" y="56" width="8" height="8"/><rect x="176" y="26" width="8" height="8"/></g><g fill="#e18453"><circle cx="40" cy="20" r="3"/><circle cx="90" cy="10" r="3"/><circle cx="110" cy="110" r="3"/><circle cx="160" cy="110" r="3"/></g></svg></div><b>Editable vector</b><p>Source artwork that scales to any size.</p><div class="fmt"><span>AI</span><span>EPS</span><span>SVG</span></div></div>
    <div class="k glass w2"><div class="vis pdf"><svg viewBox="0 0 120 120" width="62%" aria-hidden="true"><g stroke="#0c0c0b" stroke-width="1"><path d="M22 14v8M14 22h8M98 14v8M98 22h8M22 98v8M14 98h8M98 98v8M98 98h8"/></g><rect x="26" y="26" width="68" height="68" fill="#fbfaf7" stroke="#0c0c0b" stroke-width="1"/><image href="/api/proof-media/greenfield-seal-small.webp" x="36" y="36" width="48" height="48"/><text x="60" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" fill="#0c0c0b">PRINT · CMYK</text></svg></div><b>Print PDF</b><p>Ready for the printer, the sign shop and the embroiderer.</p><div class="fmt"><span>PDF</span></div></div>
    <div class="k glass w2"><div class="vis png"><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-seal.webp" alt="Transparent digital export"></div><b>Transparent exports</b><p>Clean edges on any background for web, social, and slides.</p><div class="fmt"><span>PNG</span><span>SVG</span></div></div>
    <div class="k glass xlink w6"><div class="xl"><div class="vis"><img loading="lazy" decoding="async" src="/api/proof-media/greenfield-lockup.webp" alt="Greenfield Union horizontal lockup"></div><div style="display:flex;flex-direction:column;gap:12px;align-items:flex-start"><b>Need the whole system?</b><p>Horizontal and vertical lockups, palettes, type, patterns and applications come together in a Brand Identity kit.</p><a class="btn glass" href="/services/brand-identity/" style="height:46px" data-wc-control="secondary">${controlLensMarkup}Explore Brand Identity <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div></div></div>
  </div>
</section>

<!-- ===== 08 UNDER THE GLASS ===== -->
<section class="case" id="work">
  <div class="case-head">
    <div><h2 class="eyebrow mono">Under the glass</h2><div class="h2" style="margin-top:18px">More marks,<br>more <em>rounds.</em></div></div>
    <p class="lede">Every identity ships with the alternates around it. Open a family sheet and run the loupe over it.</p>
  </div>
  <div class="case-grid" id="caseGrid"></div>
  <div class="case-foot"><a class="btn glass" href="/portfolio/" data-wc-control="secondary">${controlLensMarkup}See all work <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
</section>

<!-- ===== 09 FAQ ===== -->
<section class="faq">
  <div><h2 class="eyebrow mono">Questions</h2><div class="h2" style="margin-top:18px">Looked at<br><em>closely.</em></div></div>
  <div>
    <details><summary>What should I bring?<i></i></summary><p>Your brand name, who it’s for, where the logo will be used, any existing artwork, and anything the new mark needs to keep, such as a color, a symbol, a founding year.</p></details>
    <details><summary>How many directions and rounds?<i></i></summary><p>The first presentation gives you several distinct directions to discuss. Greenfield’s project ran four presentations; your scope, timing and number of revision rounds are set in your quote.</p></details>
    <details><summary>Do I need a logo or a full brand kit?<i></i></summary><p>A logo project finishes one signature with its color and one-color versions. If you need lockups, palettes, type, patterns and applications, look at <a href="/services/brand-identity/">Brand Identity</a>.</p></details>
    <details><summary>Can you refine a logo I already have?<i></i></summary><p>Yes. Share the editable artwork and tell us what needs to stay. The brief can focus on improving what you already have.</p></details>
  </div>
</section>

<!-- ===== 10 CTA ===== -->
<section class="cta" id="start">
  <canvas id="aurora" aria-hidden="true"></canvas>
  <div class="cta-in">
    <p class="eyebrow mono">Now booking · Winter ’27</p>
    <h2 class="cta-h" id="ctaH"><span class="blur">Bring it</span><span class="blur">into focus.</span></h2>
    <p>Tell us the name, who it’s for and where it has to live. Your first round arrives as a set of distinct directions.</p>
    <div class="btns">
      <a class="btn btn-solid" href="/start-a-project/?service=logo-design" data-wc-control="primary">${controlLensMarkup}Start a logo project <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
      <a class="btn glass" href="/services/brand-identity/" data-wc-control="secondary">${controlLensMarkup}Need a full brand kit?</a>
    </div>
  </div>
</section>
<dialog class="lb" id="lb" aria-labelledby="lbTitle">
  <div class="lb-view"><img loading="lazy" decoding="async" id="lbImg" alt=""></div>
  <div class="lb-meta"><div><b id="lbTitle"></b><p class="mono" id="lbSub" style="color:var(--muted);margin-top:4px">Hover to inspect</p></div><button class="lb-close mono" id="lbClose">Close</button></div>
</dialog>
<div class="loupe" id="loupe" aria-hidden="true"></div>
`;
