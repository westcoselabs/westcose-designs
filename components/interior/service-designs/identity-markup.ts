import { controlLensMarkup } from "@/components/ui/control-lens";

export const identityMarkup = `
<!-- ===== 01 THE BOOK · hero, then the kit opens and its pages pop up ===== -->
<section class="bk" id="top" aria-label="Brand identity">
  <div class="bk-pin">
    <div class="hero-copy" id="heroCopy">
      <h1 tabindex="-1" class="eyebrow mono" data-intro>Brand identity design</h1>
      <div tabindex="-1" class="h1">
        <span class="ln"><span>The logo is</span></span>
        <span class="ln"><span><em>page one.</em></span></span>
      </div>
      <p class="lede" data-intro>A logo project gives you the mark. A brand kit is optional and quoted individually. It’s the rest of the book: which script goes on which cap, what fills the patch, how the repeat lines up, and every file, named. This one is WestCose’s own.</p>
      <div class="decide" data-intro aria-label="How brand identity is bought">
        <div class="step glass"><i>Step 01 · Logo project</i><b><span class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M4 12.5l5 5L20 6"/></svg></span>The mark</b><span>Establishes the signature.</span></div>
        <span class="plus" aria-hidden="true">+</span>
        <div class="step glass now"><i>Step 02 · This page</i><b>The brand kit</b><span>Optional. Quoted individually.</span></div>
      </div>
      <div class="cta-row" data-intro>
        <a class="btn btn-solid" href="/start-a-project/?service=brand-identity" data-wc-control="primary">${controlLensMarkup}Request a brand kit <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
        <a class="btn glass" href="#family" data-wc-control="secondary">${controlLensMarkup}See the logo family</a>
      </div>
    </div>

    <div class="stage">
      <div class="bookwrap" id="bookwrap">
        <div class="book" id="book">
          <div class="shadow"></div>

          <!-- leaf 0 · cover / inside cover -->
          <div class="leaf">
            <div class="face cover"><canvas id="foil" aria-hidden="true"></canvas>
              <div class="pg"><span class="top">WESTCOSE DESIGNS</span><div class="bot"><span class="vol">Brand Kit</span><span class="by">Logo family · Visual system · Applications · Files</span></div></div>
              <div class="band" id="band"><span>Optional package</span><i></i><span>Quoted individually</span></div>
            </div>
            <div class="face back endp"><span class="ep"></span><div class="pg">
              <div class="plate">
                <div class="run" style="border:0;padding:0"><span>Inside cover</span><span>Before page one</span></div>
                <h3 class="sec"><small>What you bring</small>Your approved<br>logo files.</h3>
                <p class="ptxt">The kit starts where the logo project ends, with the approved artwork, or the editable files you already have. These are WestCose’s, from its Logos/svg folder.</p>
              </div>
              <div class="pocket-wrap">
                <div class="fcard"><span class="th"><img src="/api/proof-media/service-identity-script.svg" alt="WestCose horizontal script"></span><b>WestCose logo NEW.svg</b><span>Horizontal script</span></div>
                <div class="fcard"><span class="th"><img src="/api/proof-media/service-identity-mono.svg" alt="W monogram"></span><b>W.svg</b><span>Monogram</span></div>
                <div class="fcard"><span class="th"><img src="/api/proof-media/service-identity-patch.svg" alt="Circular patch emblem"></span><b>Patch Logo-01.svg</b><span>Emblem</span></div>
                <div class="pocket"><b>Approved logo</b><span>Hover a file · then list the places →</span></div>
              </div>
            </div></div>
          </div>

          <!-- leaf 1 · first places / decision 01 text -->
          <div class="leaf">
            <div class="face"><div class="pg">
              <div class="run"><span>p. 01</span><span>The first places</span></div>
              <h3 class="sec"><small>And where it goes first</small>Tick the<br>first places.</h3>
              <ul class="check" id="places"></ul>
              <p class="margin-note">Every place you tick becomes a decision in the kit. WestCose ticked three. They’re the next three spreads.</p>
              <span class="pno">01</span>
            </div></div>
            <div class="face back"><div class="pg">
              <div class="run"><span>WestCose · Brand kit</span><span>Decision 01 · Cap</span></div>
              <h3 class="sec"><small>Decision 01 · The cap</small>Which script<br>for which crown?</h3>
              <div class="sv">
                <div style="background:#fff"><img src="/api/proof-media/service-identity-script.svg" alt="Black script"></div>
                <div style="background:#1d1b1c"><img src="/api/proof-media/service-identity-script-white.svg" alt="Reversed white script"></div>
              </div>
              <table class="ctab" id="ctab" aria-label="Contrast of each script on each crown"></table>
              <p class="ptxt">The crown color decides which version stays legible. The kit names the pairing, so whoever orders the next run stitches the right one.</p>
              <span class="srcl">Logos/svg/WestCose logo NEW.svg · reversed version is the same vector in white</span>
              <span class="pno">02</span>
            </div></div>
          </div>

          <!-- leaf 2 · the cap pop-up / decision 02 text -->
          <div class="leaf" id="leafCap">
            <div class="face" id="capPage"><div class="pg">
              <div class="run"><span>p. 03</span><span>Proof · pull the tab</span></div>
              <div class="popbase"><span class="pshade" id="pshade"></span><span class="pslot"></span>
                <div class="pop" id="pop">
                  <div class="card"><div class="slats" id="slats"></div><span class="pstamp" id="pstamp">✓ Proof</span><span class="pcapt" id="pcapt">Hats 2022-05.jpg</span></div>
                </div>
              </div>
              <div class="pcap">
                <div class="ptrack" id="capTrack" role="slider" aria-label="Crown color" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0" tabindex="0"><span>Grey crown</span><span>Dark heather</span><b class="ptab" id="capTab">Pull</b></div>
                <div class="prow"><span class="lab" id="capLab"><b>Grey crown</b> · black script</span><button class="pbtn" id="swap" aria-pressed="false">Swap the script</button></div>
              </div>
              <span class="pno">03</span>
            </div></div>
            <div class="face back"><div class="pg">
              <div class="run"><span>WestCose · Brand kit</span><span>Decision 02 · Patch</span></div>
              <h3 class="sec"><small>Decision 02 · The patch</small>What fills<br>the center?</h3>
              <div class="monofig"><div class="mf"><img src="/api/proof-media/service-identity-mono.svg" alt="W monogram"><svg id="monoGrid" viewBox="0 0 481.09 500" aria-hidden="true"></svg></div></div>
              <div class="mopts" id="mopts">
                <button class="mopt" aria-pressed="true" data-c="#000000"><img src="/api/proof-media/service-identity-mono.svg" alt=""><span>Black<br>W.svg</span></button>
                <button class="mopt" aria-pressed="false" data-c="#d5a75a"><img src="/api/proof-media/service-identity-mono-gold.svg" alt=""><span>Gold<br>#D5A75A</span></button>
                <button class="mopt dk" aria-pressed="false" data-c="#ffffff"><img src="/api/proof-media/service-identity-mono-white.svg" alt=""><span>Reversed<br>white</span></button>
              </div>
              <p class="ptxt">The compact monogram fills the patch’s center while the studio name wraps around the edge. Pick a monogram to preview it in the patch.</p>
              <span class="srcl">Logos/svg/W.svg · gold sampled from WC mono Gold-02.png · grid measured from W.svg</span>
              <span class="pno">04</span>
            </div></div>
          </div>

          <!-- leaf 3 · volvelle / decision 03 close crop -->
          <div class="leaf">
            <div class="face"><div class="pg">
              <div class="run"><span>p. 05</span><span>Spin the ring</span></div>
              <div class="vv" id="vv" aria-label="Patch emblem: drag to spin the ring">
                <span class="disc"></span>
                <div id="vvBase"></div>
                <div id="vvRing" class="ring"></div>
                <span class="rivet"></span>
                <span class="reg">▼ Registered</span>
              </div>
              <div style="display:flex;justify-content:space-between;gap:2cqw">
                <span class="vcall">Gold accent · ring</span><span class="vcall">Name wraps the edge</span><span class="vcall">Monogram centered</span>
              </div>
              <p class="lab"><b>Applied</b> · one emblem works on every crown because its white field and gold ring carry their own contrast</p>
              <div class="pcaps" id="pcaps"></div>
              <span class="srcl" style="margin-top:0">Logos/svg/Patch Logo-01.svg · Website/Summer 2024/SummerFall Hats 2024-02…05</span>
              <span class="pno">05</span>
            </div></div>
            <div class="face back"><div class="pg">
              <div class="run"><span>WestCose · Brand kit</span><span>Decision 03 · Repeat</span></div>
              <h3 class="sec"><small>Decision 03 · The repeat</small>Up close.</h3>
              <div class="win"><canvas id="closeCv" aria-label="Close crop of the WestCose repeat: the script, a rule, the monogram"></canvas></div>
              <div class="winlab"><span>Script</span><span>·</span><span>Rule</span><span>·</span><span>Monogram</span><span>·</span><span>Rule</span></div>
              <p class="ptxt">The repeat is the script alternating with the monogram, joined by a rule. Pull the tab on the next page to see how the rows line up.</p>
              <span class="srcl">Logos/svg/pattern-02.svg · close crop of the swatch</span>
              <span class="pno">06</span>
            </div></div>
          </div>

          <!-- leaf 4 · full repeat / contents -->
          <div class="leaf">
            <div class="face"><div class="pg">
              <div class="run"><span>p. 07</span><span>Pull back</span></div>
              <div class="rep"><canvas id="farCv" aria-label="The full WestCose repeat with row guides"></canvas></div>
              <div class="ptrack" id="patTrack" role="slider" aria-label="Zoom from close crop to full repeat" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0" tabindex="0"><span>Close crop</span><span>Full repeat</span><b class="ptab" id="patTab">Pull</b></div>
              <div class="prow"><div class="flip" data-wc-control="group">${controlLensMarkup}<button class="pbtn" data-k="dark" aria-pressed="true">Dark on light</button><button class="pbtn" data-k="light" aria-pressed="false">Light on dark</button></div><span class="lab" id="patLab">pattern-02.svg</span></div>
              <div class="specs"><div><b>Rows</b><span>Every 36 units</span></div><div><b>Offset</b><span>Row B shifts ½ tile</span></div><div><b>Lines up</b><span>Script over monogram</span></div></div>
              <span class="pno">07</span>
            </div></div>
            <div class="face back"><div class="pg">
              <div class="run"><span>WestCose · Brand kit</span><span>Contents</span></div>
              <h3 class="sec"><small>The package</small>What’s in<br>the kit.</h3>
              <div class="divs" id="divs"></div>
              <p class="fine">One optional package, built on your approved logo and quoted individually. Pricing, timing and revision rounds are set in your quote.</p>
              <span class="pno">08</span>
            </div></div>
          </div>

          <!-- leaf 5 · handoff / back cover -->
          <div class="leaf">
            <div class="face"><div class="pg">
              <div class="run"><span>p. 09</span><span>The handoff</span></div>
              <h3 class="sec" style="font-size:4.8cqh"><small>Every file, named</small>Who’s it for?</h3>
              <div class="hf" id="hf">
                <div class="dests" id="dests"></div>
                <div id="treeHost"></div>
                <p class="why" id="why"></p>
              </div>
              <div class="fin"><span class="lab"><b>Example structure</b><br>names are set per kit</span><a href="/start-a-project/?service=brand-identity" style="margin-left:auto">Request a brand kit</a></div>
              <span class="pno">09</span>
            </div></div>
            <div class="face back backcover"></div>
          </div>

          <nav class="tabs" id="tabs" aria-label="Kit chapters">
            <button class="tab" data-s="1">Start</button><button class="tab" data-s="2">01 Cap</button><button class="tab" data-s="3">02 Patch</button><button class="tab" data-s="4">03 Repeat</button><button class="tab" data-s="5">Files</button>
          </nav>
        </div>
      </div>
    </div>
    <div class="counter mono" id="counter"><b id="cN">01</b><span id="cT">Spread 01 / 05 · Start</span></div>
    <p class="hint mono" id="hint"><i></i>Scroll to open the kit</p>
  </div>
</section>

<!-- ===== 02 LOGO FAMILY ===== -->
<section data-nav-surface="dark" class="fam" id="family">
  <div class="sec-head">
    <div><h2 class="eyebrow mono">Chapter 01 of the kit</h2><div class="h2" style="margin-top:18px">The logo<br><em>family.</em></div></div>
    <p class="lede">A cap needs a clear signature. A patch needs a compact mark. See how the WestCose script and monogram work across the kit.</p>
  </div>
  <div class="fgrid" id="fgrid">
    <div class="fc"><span class="art"><img loading="lazy" decoding="async" src="/api/proof-media/service-identity-script.svg" alt="Horizontal script, black"></span><b>Horizontal</b><span class="f">WestCose logo NEW.svg · black</span></div>
    <div class="fc"><span class="art dk"><img loading="lazy" decoding="async" src="/api/proof-media/service-identity-script-white.svg" alt="Horizontal script, reversed"></span><b>Reversed</b><span class="f">Same vector in white · dark crowns, dark headers</span></div>
    <div class="fc"><span class="art"><img loading="lazy" decoding="async" src="/api/proof-media/service-identity-mono.svg" alt="W monogram, black" style="max-height:62%"></span><b>Monogram</b><span class="f">W.svg · black</span></div>
    <div class="fc"><span class="art dk"><img loading="lazy" decoding="async" src="/api/proof-media/service-identity-mono-gold.svg" alt="W monogram, gold" style="max-height:62%"></span><b>Monogram, gold</b><span class="f">W.svg · #D5A75A</span></div>
    <div class="fc"><span class="art"><img loading="lazy" decoding="async" src="/api/proof-media/service-identity-patch.svg" alt="Circular emblem, full color" style="max-height:72%"></span><b>Emblem</b><span class="f">Patch Logo-01.svg · gold ring</span></div>
    <div class="fc"><span class="art"><img loading="lazy" decoding="async" src="/api/proof-media/service-identity-patch-cut.svg" alt="Circular emblem, one color cut" style="max-height:72%"></span><b>Emblem, 1-color</b><span class="f">Patch Logo cut.svg · vinyl &amp; engraving</span></div>
    <div class="fc"><span class="art"><img loading="lazy" decoding="async" src="/api/proof-media/service-identity-arrow-badge.svg" alt="Script inside a chevron badge"></span><b>Badge</b><span class="f">westcose-arrow.svg</span></div>
    <div class="fc"><span class="art dk"><img loading="lazy" decoding="async" src="/api/proof-media/service-identity-alternate.svg" alt="Arched alternate wordmark"></span><b>Alternate</b><span class="f">alternate-01.svg</span></div>
    <div class="fc"><span class="art tile-dark" role="img" aria-label="Black script and monogram on a white ground"></span><b>Repeat, dark</b><span class="f">pattern-02.svg · light fabric</span></div>
    <div class="fc"><span class="art tile-light" role="img" aria-label="White script and monogram on a black ground"></span><b>Repeat, light</b><span class="f">pattern-01.svg · dark fabric</span></div>
  </div>
  <div class="fam-foot">
    <p class="open-note"><b>Alternates</b>The badge and arched wordmark are studies. Their use in the kit is still open.</p>
    <div class="open-note" style="justify-content:space-between;align-items:center"><span>No mark yet? A logo project establishes it. The kit builds on it.</span><a class="btn glass" href="/logo-design/" style="height:44px" data-wc-control="secondary">${controlLensMarkup}Logo Design <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
  </div>
</section>

<!-- ===== 03 FAQ ===== -->
<section class="faq" id="faq">
  <div><h2 class="eyebrow mono">Questions</h2><div class="h2" style="margin-top:18px">Read the<br><em>fine print.</em></div></div>
  <div>
    <details><summary>Do I need a logo first?<i></i></summary><p>Yes. The kit builds on an approved mark. If you don’t have one yet, a <a href="/logo-design/">logo project</a> establishes it. If you do, bring the editable files.</p></details>
    <details><summary>What goes on the list of first places?<i></i></summary><p>Wherever the mark has to show up first: caps, patches, an all-over print, tees, your website, signs. Each one becomes a decision the kit settles, like which script goes on which crown.</p></details>
    <details><summary>How is a brand kit priced?<i></i></summary><p>It’s one optional package, quoted individually from your logo files and your list. Pricing, timing and revision rounds are set in your quote.</p></details>
    <details><summary>Will my printer know what to do with it?<i></i></summary><p>That’s what the handoff is for: editable sources, print vectors and PDFs, and clearly named screen exports. Production colors are confirmed with your printer.</p></details>
  </div>
</section>

<!-- ===== 04 CTA ===== -->
<section class="cta" id="request">
  <canvas id="aurora" aria-hidden="true"></canvas>
  <div class="cta-in">
    <p class="eyebrow mono">Brand identity · individually quoted</p>
    <h2 class="cta-h"><span>Request a</span><span><em>brand kit.</em></span></h2>
    <p>Send your approved logo files and the first places it has to go. We’ll quote the rest of the book.</p>
    <div class="btns">
      <a class="btn btn-solid" href="/start-a-project/?service=brand-identity" data-wc-control="primary">${controlLensMarkup}Request a brand kit <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
      <a class="btn glass" href="/logo-design/" data-wc-control="secondary">${controlLensMarkup}Need the logo first?</a>
    </div>
  </div>
</section>
<div class="loupe" id="loupe" aria-hidden="true"><b></b></div>
`;
