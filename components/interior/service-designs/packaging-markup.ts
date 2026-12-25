import { controlLensMarkup } from "@/components/ui/control-lens";

export const packagingMarkup = `
<!-- ============ 1 · See the package before it goes to press ============ -->
<section class="hero" id="top" data-tone="dark" data-nav-surface="dark" aria-labelledby="hH">
  <div class="hero-copy">
    <h1 tabindex="-1" class="eyebrow mono" data-intro>Packaging &amp; label design</h1>
    <div tabindex="-1" class="h1" id="hH"><span class="ln"><span>See how it</span></span><span class="ln"><span>will <span class="w-print">print,</span></span></span><span class="ln"><span><span class="w-cut">cut</span> and <span class="w-fold">fold.</span></span></span></div>
    <p class="lede" id="lede" data-intro>I design labels and packaging artwork on your printer’s template and prepare an approval proof you can check before production.</p>
    <p class="key mono" data-intro aria-hidden="true"><span><i></i>Print</span><span class="kc"><i></i>Cut</span><span class="kf"><i></i>Fold</span></p>
    <div class="cta-row" data-intro><a class="btn btn-accent" href="/start-a-project/?service=packaging-labels" data-wc-control="primary">${controlLensMarkup}Start a packaging project<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a><a class="btn btn-line" href="#open" data-wc-control="secondary">${controlLensMarkup}Inspect the dieline ↓</a></div>
    <p class="cap mono" id="cap" data-intro><i></i><span>Studio concept · Dead Coast Sticker Pack, with artwork from WestCose World</span></p>
  </div>
  <div class="hero-stage" id="heroStage">
    <div class="tt" id="tt" aria-hidden="true"><i class="disc"></i><i class="ticks"></i><i class="ring"></i></div>
    <div class="carton" id="hc" role="img" aria-label="The Dead Coast Sticker Pack in its night colorway: an assembled tuck-end carton with a seal label over the top flap. Front, side and top carry the artwork. Drag to turn it."></div>
    <svg class="conn" id="conn" aria-hidden="true"></svg>
    <figure class="coin" id="coin" aria-label="The coordinating seal label, 1.5 inches across"><div class="coin-w"><div class="coin-in"><div class="coin-f"></div><div class="coin-b">PEEL</div></div></div><figcaption><b>Seal label</b>Ø 1.5 in · its own template</figcaption></figure>
    <figure class="detail glass" id="detail"><div class="win"><div class="carton" id="lc" aria-hidden="true"></div></div><figcaption><b>Close detail</b>The seal wraps over the tuck flap</figcaption></figure>
    <p class="drag mono">Drag to turn</p>
  </div>
</section>

<!-- ============ 2 · Open up the carton ============ -->
<section class="open" id="open" data-tone="dark" data-nav-surface="dark" aria-labelledby="oH">
  <div class="open-pin" id="openPin">
    <div class="open-side">
      <h2 class="eyebrow mono">01 — Open up the carton</h2>
      <div class="h2" id="oH">Take it apart.<br><em>Lay it flat.</em></div>
      <p class="lede">Keep scrolling: the seal lifts, the panels separate and the carton unfolds onto the printer’s template with the lines that cut, fold and glue it.</p>
      <div class="views" id="views" data-v="0" role="group" aria-label="Carton view" data-wc-control="group">${controlLensMarkup}<i class="thumb"></i><button aria-pressed="true" data-v="0">Finished</button><button aria-pressed="false" data-v="1">Flat template</button></div>
      <div class="calls-w" id="callsW"><ol class="calls" id="calls"></ol><p class="src concept st-src">Dead Coast Sticker Pack · illustrative dieline; the printer supplies the production template</p></div>
    </div>
    <div class="tools glass" id="tools" role="group" aria-label="Template layers" data-wc-control="group">${controlLensMarkup}
      <span class="mono">Layers</span>
      <button aria-pressed="true" data-ly="art"><i class="sw sw-art"></i>Artwork</button>
      <button aria-pressed="true" data-ly="cut"><i class="sw sw-cut"></i>Cut</button>
      <button aria-pressed="true" data-ly="fold"><i class="sw sw-fold"></i>Fold</button>
      <button aria-pressed="true" data-ly="glue"><i class="sw sw-glue"></i>Glue</button>
      <button aria-pressed="true" data-ly="pins"><i class="sw sw-pin"></i>Callouts</button>
    </div>
    <div class="open-stage" id="openStage">
      <span class="st-tag mono" id="stTag">Finished · as it ships</span>
      <div class="carton" id="oc" role="img" aria-label="The carton coming apart: the seal lifts, the panels separate, and it unfolds into the flat printer's template with cut, fold and glue lines"></div>
      <div class="tags" id="tags" aria-hidden="true"></div>
      <div class="pins" id="pins"></div>
      <p class="tip" id="tip" aria-live="polite"></p>
    </div>
    <div class="tl" id="tl" role="group" aria-label="Steps">
      <div class="tl-track"><i class="tl-fill"></i></div>
      <button data-p="0">Finished</button><button data-p=".16">Seal<span> off</span></button><button data-p=".34">Explode<span>d</span></button><button data-p=".66">Unfold<span>ed</span></button><button data-p="1">Flat</button>
    </div>
  </div>
  <figure class="rm-flat" id="rmFlat" aria-label="The flat template with callouts A, B and C"><div id="rmSvg"></div><div class="pins" id="rmPins"></div></figure>
</section>

<!-- ============ 3 · Check the label at the edge ============ -->
<section class="edge sec" id="edge" data-tone="dark" data-nav-surface="dark" aria-labelledby="eH">
  <div class="sec-head">
    <div><h2 class="eyebrow mono">02 — Check the label at the edge</h2><div class="h2" id="eH" data-split>Move the cutter.<br><em>Watch the edge.</em></div></div>
    <p class="lede">A die can land slightly off its line. Slide the cut off-center to see why background art runs into the bleed and copy stays inside the safe area. The offset is exaggerated so you can see it.</p>
  </div>
  <div class="cmp">
    <figure class="tile"><div class="lbx" id="nom"></div><figcaption><b>Nominal trim</b><span>Example values</span></figcaption></figure>
    <figure class="tile">
      <div class="lbx"><span class="live-badge mono" id="liveBadge">Offset 0.0000 in</span><div id="live"></div></div>
      <div class="slide glass">
        <label class="mono" for="off">Die offset · illustrative <b id="offV">0.0000 in</b></label>
        <input type="range" id="off" min="0" max="50" step="1" value="0" aria-valuetext="0.000 inches">
        <div class="stops"><button data-v="0">Nominal</button><button data-v="25">0.025 in</button><button data-v="50">0.050 in</button></div>
      </div>
    </figure>
    <aside class="ctl glass" aria-label="Label setup">
      <div class="meter">
        <div class="m mo"><span class="mono">Die offset</span><b id="mO">0.0000 in</b><i><s id="bO"></s></i></div>
        <div class="m" id="rowB"><span class="mono">Bleed left past the cut</span><b id="mB">0.0625 in</b><i><s id="bB"></s></i></div>
        <div class="m" id="rowC"><span class="mono">Copy to the cut</span><b id="mC">0.1250 in</b><i><s id="bC"></s></i></div>
      </div>
      <p class="verdict" id="verdict" aria-live="polite"></p>
      <div class="seg2"><span class="mono">Background art</span><div role="group"><button aria-pressed="true" data-k="bleed" data-v="1">Into the bleed</button><button aria-pressed="false" data-k="bleed" data-v="0">Stops at the trim</button></div></div>
      <div class="seg2"><span class="mono">Ring copy</span><div role="group"><button aria-pressed="true" data-k="edge" data-v="0">Inside the safe area</button><button aria-pressed="false" data-k="edge" data-v="1">Near the edge</button></div></div>
      <div><button class="chip" aria-pressed="true" id="guides">Show guides</button></div>
      <div class="actual"><span class="disc" id="actual" aria-hidden="true"></span><div><b>Actual size</b><p>Ø 1.500 in at 100% zoom on a standard display. Dimensions on the drawings are example values.</p></div></div>
    </aside>
  </div>
  <div class="specs">
    <article class="spec glass" id="specSub"></article>
    <article class="spec glass" id="specCol"></article>
  </div>
  <div class="platesw">
    <div class="row"><button class="btn btn-line" id="platesBtn" aria-expanded="false" aria-controls="fan">Show plate view</button><span class="studies"><a href="/api/proof-media/service-packaging-label.svg">Blank label study ↗</a><a href="/api/proof-media/service-packaging-carton.svg">Blank carton study ↗</a></span></div>
    <div class="fan" id="fan" hidden></div>
    <p class="note" id="platesNote">Named cut and technical layers, overprint and output visibility follow the vendor’s workflow.</p>
  </div>
</section>

<!-- ============ 4 · Approve the proof and hand it off ============ -->
<section class="proofs sec" id="proof" data-tone="dark" data-nav-surface="dark" aria-labelledby="pH">
  <div class="sec-head">
    <div><h2 class="eyebrow mono">03 — Approve the proof and hand it off</h2><div class="h2" id="pH" data-split>Check it on the proof.<br><em>Ship a checked file.</em></div></div>
    <p class="lede">You check a dimensioned proof of the worked example. The printer receives a vendor-ready PDF that has already been through preflight.</p>
  </div>
  <div class="desk">
    <div>
      <div class="lt" data-rise>
        <div class="sheet-w" id="sheetW"><div class="sheet" id="sheet"></div><div class="lens" id="lens" aria-hidden="true"><div class="lens-in" id="lensIn"></div><i></i></div></div>
      </div>
      <p class="pv-cap"><b>Dimensioned approval proof</b><span>Sample proof · drag the loupe</span></p>
      <div class="you">
        <h3>You check the proof <span>On paper</span></h3>
        <div class="ckb" id="ckb" role="group" aria-label="Proof checks"></div>
        <p class="ckd" id="ckd" aria-live="polite"></p>
        <p class="ready mono" id="ready">All four checked · ready to sign (sample)</p>
      </div>
    </div>
    <div class="desk-side">
      <figure class="pdf" data-rise><div class="pdfc glass" id="pdfc"></div><figcaption><b>Vendor-ready PDF</b><span>Cover page · example</span></figcaption></figure>
      <figure class="pf" data-rise><div class="pfc glass" id="pfc"></div><figcaption><b>Preflight detail</b><span>Front and side corner</span></figcaption></figure>
    </div>
  </div>
  <div class="ck glass" id="ckFileW"><h3>Brandon checks the file <span>Before it ships</span></h3><ul id="ckFile"></ul></div>
  <p class="scope" id="scope">Sample proof. Source files and physical proof coordination follow the agreed scope.</p>
</section>

<!-- ============ Start a packaging project ============ -->
<section class="start" id="start" data-tone="dark" data-nav-surface="dark" aria-labelledby="sH">
  <svg class="neon" id="neon" aria-hidden="true"></svg>
  <div class="start-in">
    <h2 class="eyebrow mono">Packaging &amp; Labels</h2>
    <div class="h2" id="sH" data-split>Start a packaging <em>project.</em></div>
    <p class="lede">Bring an approved design or a package that still needs its look. Artwork development and production setup are scoped to the job.</p>
    <div class="cta-row"><a class="btn btn-accent" href="/start-a-project/?service=packaging-labels" data-wc-control="primary">${controlLensMarkup}Start a packaging project<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
  </div>
  <div class="ticket glass" data-rise>
    <div class="tq"><h3>What helps at the start</h3><ol id="ask"><li><div><b>What are you making?</b><span>A carton, a label, a sleeve or a set.</span></div></li><li><div><b>Which versions do you need?</b><span>Flavors, sizes, scents or languages.</span></div></li><li><div><b>Is there an existing brand or artwork?</b><span>Or does the package need its look developed?</span></div></li><li><div><b>Has your printer sent a template?</b><span>If so, it sets the dieline and the measurements.</span></div></li></ol></div>
    <div class="tb"><h3>Send these if you have them</h3><ul id="bring"><li>Supplied dimensions</li><li>Material</li><li>Print process</li><li>Required copy</li></ul><p id="early">An early project can start with the product and the format you have in mind. Final production dimensions and output requirements come from your printer.</p><a class="btn btn-solid" href="/start-a-project/?service=packaging-labels" data-wc-control="primary">${controlLensMarkup}Start a packaging project<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
  </div>
  
</section>
`;
