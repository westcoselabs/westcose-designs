import { controlLensMarkup } from "@/components/ui/control-lens";
import { briefUrl, serviceRoutes } from "@/lib/interior/routes";

const arrow =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const cardFront = `<div class="piece card card-front">
    <img src="/api/proof-media/service-identity-script-white.svg" alt="WestCose Design Company">
  </div>`;
const cardBack = `<div class="piece card card-back">
    <img src="/api/proof-media/service-identity-mono.svg" alt="">
    <div>
      <b>Brandon Francis</b>
      <small>Designer &amp; Illustrator</small>
      <span>westcose.co@gmail.com</span>
      <span>westcosedesigns.com</span>
    </div>
  </div>`;

const designs = [
  ["", "open-house-flyer", "Open house", "Event flyer"],
  ["plastic", "plastic-card-red", "WestCose", "Business card artwork"],
  ["display", "industrial-safety-display", "American Safety", "Display mockup"],
  ["", "london-photo-flyer", "London Photo Studio", "Studio flyer"],
  ["", "moving-sale-flyer", "Moving sale", "Event flyer"],
  ["display", "real-estate-banners", "Dream House Lending", "Banner layouts"],
  ["", "dyno-night-flyer", "Dyno Night", "Event flyer"],
  ["plastic", "plastic-card-blue", "WestCose", "Vertical card artwork"],
  ["display", "eagle-window-graphics", "Eagle", "Window graphics"],
  ["", "kitchen-remodel-flyer", "Kitchen remodel", "Services flyer"],
  ["", "painstop-flyer", "Pain Stop", "Clinic flyer"],
  ["display", "green-information-banners", "Aspire", "Banner layouts"],
  ["", "invisalign-flyer", "Superior Smiles", "Event flyer"],
  ["", "home-services-flyer", "Home services", "Services flyer"],
];
const stickers = {
  "gullty-as-charged": "Gullty as Charged",
  "local-menace": "Local Menace",
  "off-duty": "Off Duty",
  "pier-pressure": "Pier Pressure",
  "fish-chips": "Fish &amp; Chips",
  "beware-of-the-locals": "Beware of the Locals",
  fishbones: "Fishbones",
  "gull-in-sunglasses": "Gull in Sunglasses",
  "dead-coast-pier": "Dead Coast Pier",
  "drunk-seagull-social-club": "Drunk Seagull Social Club",
  "beach-chair": "Beach Chair",
  "spilled-drink": "Spilled Drink",
  "cooler-raid": "Cooler Raid",
  "gull-with-a-can": "Gull with a Can",
  "diving-gull": "Diving Gull",
  "dead-coast-lettering": "Dead Coast Lettering",
};

// Keep the full-size files available as links before the viewer loads.
function artwork(style: string, slug: string, title: string, kind: string) {
  const sticker = style === "sticker";
  const src = "/api/proof-media/" + (sticker ? "dead-coast-stickers-" : "westcose-stationery-") + slug;
  return `<figure class="${style}"${sticker ? " hidden" : ""}>
    <a href="${src}-full.webp" ${sticker ? `data-sticker="${slug}"` : ""} aria-haspopup="dialog" aria-label="Enlarge ${title} ${kind}">
      <img src="${src}-small.webp" loading="lazy" alt="${title}, ${kind}">
    </a>
    <figcaption><b>${title}</b>${sticker ? "View artwork and cut path" : kind}</figcaption>
  </figure>`;
}
const printGallery = designs
  .map(([style, slug, title, kind]) => artwork(style, slug, title, kind))
  .join("");
const stickerGallery = Object.entries(stickers)
  .map(([slug, title]) => artwork("sticker", slug, title, "Dead Coast sticker"))
  .join("");

export const printMarkup = `
  <section class="hero" id="top" aria-labelledby="headline">
    <div class="wall">
      <div class="poster">
        <div id="headline" tabindex="-1">
          <span class="line first"><span>Good</span> design</span>
          <span class="line outline">ends up</span>
          <span class="line">everywhere<span class="stop">.</span></span>
        </div>
        <button type="button" class="replay" aria-label="Drop again" title="Drop the stickers again">
          <img src="/api/proof-media/service-identity-patch.svg" alt="" width="1080" height="1080" draggable="false" fetchpriority="high">
          <span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>Drop again</span>
        </button>
      </div>
      <div class="fall-zone" aria-hidden="true"><div class="landing"></div></div>
    </div>
    <div class="hero-foot" data-nav-surface="light">
      <div><h1 class="mono print-kicker" tabindex="-1">Print design</h1><p>I design <strong>business cards, flyers, signs and stickers.</strong> You get print&#8209;ready files for the printer you choose.</p></div>
      <span class="mono">Drag to toss · Click to add</span>
      <a class="btn btn-accent" href="${briefUrl("print-design")}" data-wc-control="primary">${controlLensMarkup}Start a print project${arrow}</a>
    </div>
  </section>

  <section id="brief" aria-labelledby="brief-title">
    <div class="wrap split">
      <div>
        <p class="label mono"><span>01</span> The brief</p>
        <h2 class="h2" id="brief-title">What to <em>bring.</em></h2>
        <p class="lede">A single sticker or a whole event? Tell me what people should notice first and where they’ll see it. Rough notes are fine.</p>
      </div>
      <div class="clipboard">
        <ul class="brief-list paper" aria-label="Project checklist">
          <li><label><input type="checkbox"><span><strong>Format and size</strong>What you need and where it will go.</span></label></li>
          <li><label><input type="checkbox"><span><strong>Wording</strong>Names, dates, contact details and the offer.</span></label></li>
          <li><label><input type="checkbox"><span><strong>Artwork</strong>Your logo, photos and brand colors.</span></label></li>
          <li><label><input type="checkbox"><span><strong>Printer’s specs</strong>A template or file requirements, if you have them.</span></label></li>
        </ul>
      </div>
    </div>
  </section>

  <section class="study light paper" id="study" data-nav-surface="light" aria-labelledby="study-title">
    <div class="wrap comparison">
      <div class="study-title">
        <p class="label mono"><span>02</span> Open Studio design study</p>
        <h2 class="h2" id="study-title">One event.<br>Four designs.</h2>
      </div>
      <div class="options" role="group" aria-label="Compare Open Studio designs" data-wc-control="group">${controlLensMarkup}
        <button type="button" aria-pressed="true" data-format="flyer">Flyer</button>
        <button type="button" aria-pressed="false" data-format="sign">Sign</button>
        <button type="button" aria-pressed="false" data-format="duplex">Card</button>
        <button type="button" aria-pressed="false" data-format="sticker">Sticker</button>
      </div>
      <div class="artboard cork">
        <div data-piece="flyer">
          <div class="pinned">
            <div class="piece flyer">
              <img class="wave" src="/api/proof-media/westcose-art-wavey.webp" alt="WestCose Designs wave and palm tree illustration" loading="lazy">
              <b>Open Studio</b>
              <div class="event">
                <strong>Meet the artist</strong>
                <small>Sat, June 12 · 10 AM to 4 PM</small>
                <span>Bakersfield, CA</span>
              </div>
            </div>
          </div>
        </div>
        <div data-piece="sign" aria-hidden="true">
          <div class="pinned">
            <div class="piece sign"><div><b>Open Studio</b><strong aria-label="to the right">→</strong></div></div>
          </div>
        </div>
        <div data-piece="duplex" aria-hidden="true">
          <div class="pinned">${cardFront}</div>
          <div class="pinned">${cardBack}</div>
        </div>
        <div data-piece="sticker" aria-hidden="true">
          <img class="giveaway" src="/api/proof-media/service-identity-patch.svg" width="1080" height="1080" alt="WestCose Designs circular monogram sticker with a gold rim">
        </div>
      </div>
      <div class="caption" aria-live="polite" aria-atomic="true">
        <div data-info="flyer">
          <span class="mono">Event flyer · 8.5 × 11 in</span>
          <h3 class="h3">Why should I go?</h3>
          <p>The wave shows the kind of art visitors will see. The date and time sit right below it.</p>
        </div>
        <div data-info="sign" hidden>
          <span class="mono">Directional sign · 36 × 12 in</span>
          <h3 class="h3">Which way is it?</h3>
          <p>From across the street, visitors need the event name and a big arrow. I leave the details on the flyer.</p>
        </div>
        <div data-info="sticker" hidden>
          <span class="mono">Round sticker · 3 in</span>
          <h3 class="h3">What can I take home?</h3>
          <p>A bold studio badge works on a laptop or water bottle. I keep the lettering clear of the cut line.</p>
        </div>
        <div data-info="duplex" hidden>
          <span class="mono">Business card · 3.5 × 2 in</span>
          <h3 class="h3">How do I get in touch?</h3>
          <p>The logo helps visitors remember the studio. My name, email and website are together on the back for later.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="delivery" id="handoff" aria-labelledby="proof-title">
    <div class="wrap">
      <div class="intro">
        <p class="label mono"><span>03</span> Proof and file setup</p>
        <h2 class="h2" id="proof-title">What you <em>get.</em></h2>
      </div>
      <figure class="proof paper">
        <div class="proof-top">
          <h3 class="h3">Sample proof</h3>
          <span class="mono">Card · 3.5 × 2 in</span>
        </div>
        <div class="preview">
          <div class="bleed"><div class="turn" data-piece="duplex">${cardFront}${cardBack}</div></div>
          <span class="mono side" aria-live="polite">Front</span>
        </div>
        <div class="proof-actions">
          <button type="button" id="flip">Flip card</button>
          <button type="button" id="guides" aria-pressed="false" aria-controls="setup">Show guides</button>
        </div>
        <figcaption aria-live="polite">
          <div id="example"><b>open-studio-card.pdf</b>One print-ready PDF with the front and back on separate pages.</div>
          <div id="setup" hidden><b>Example setup · ⅛ in bleed</b>The orange edge shows where the background extends past the card. Text stays inside the dashed line.</div>
        </figcaption>
      </figure>
      <dl class="steps">
        <dt>A digital proof</dt>
        <dd>I send you the layout to review. Check the wording, contact details and size before you approve it.</dd>
        <dt>Print-ready PDFs</dt>
        <dd>Once you approve the design, I set up each file to match your printer’s template, bleed and color requirements.</dd>
        <dt>You choose the printer</dt>
        <dd>You send the files to your print shop or sign maker. They handle printing and delivery.</dd>
      </dl>
    </div>
  </section>

  <section class="work" id="work" aria-labelledby="work-title">
    <div class="wrap work-head">
      <div>
        <p class="label mono"><span>04</span> Selected work</p>
        <h2 class="h2" id="work-title">Off the <em>board.</em></h2>
      </div>
      <div class="work-nav">
        <button type="button" aria-label="Previous design" aria-controls="rack" disabled>${arrow}</button>
        <button type="button" aria-label="Next design" aria-controls="rack">${arrow}</button>
      </div>
    </div>
    <div class="wrap work-filter" role="group" aria-label="Portfolio collection" data-wc-control="group">${controlLensMarkup}
      <button type="button" aria-pressed="true" data-collection="print">Cards, flyers &amp; signs</button>
      <button type="button" aria-pressed="false" data-collection="stickers">Stickers</button>
    </div>
    <div class="rack" id="rack" aria-label="Print design portfolio" role="region">
      ${printGallery}
      ${stickerGallery}
    </div>
    <dialog aria-label="Enlarged artwork" data-lenis-prevent>
      <form method="dialog">
        <button type="button" class="trace-button" aria-pressed="false" hidden>Show cut path</button>
        <button autofocus>Close</button>
      </form>
      <figure>
        <div class="art"><img alt=""><svg aria-hidden="true"><path pathLength="1"/><path pathLength="1"/></svg></div>
        <figcaption hidden><b></b><span>This sample cut path shows your printer where the sticker ends.</span></figcaption>
      </figure>
    </dialog>
  </section>

  <section class="light paper" data-nav-surface="light" id="questions" aria-labelledby="faq-title">
    <div class="wrap faq">
      <div>
        <p class="label mono"><span>05</span> Questions</p>
        <h2 class="h2" id="faq-title">Before you<br> order.</h2>
      </div>
      <div>
        <details>
          <summary>Do you print business cards?<i></i></summary>
          <p>No. I design the card and prepare the files. You order the cards directly from your printer. Flyers, signs and stickers work the same way.</p>
        </details>
        <details>
          <summary>Do I need a printer picked out?<i></i></summary>
          <p>We can start with the design. Before I export your final files, send me your printer’s template or a link to the product you plan to order.</p>
        </details>
        <details>
          <summary>Can I start with just one piece?<i></i></summary>
          <p>Yes. We can start with a single flyer, card, sign or sticker and adapt the design to other sizes later.</p>
        </details>
        <details>
          <summary>Can you set up a custom-shaped sticker?<i></i></summary>
          <p>Yes. I prepare the artwork and cut path to match your sticker printer’s template. Send the finished size and any file instructions they’ve given you.</p>
        </details>
        <details>
          <summary>Can I reuse the files?<i></i></summary>
          <p>Yes. If the size and printer’s requirements stay the same, you can send the approved PDFs again for a reprint.</p>
        </details>
        <details>
          <summary>What about labels or boxes?<i></i></summary>
          <p>For artwork that fits a label template or a carton dieline, see <a href="${serviceRoutes["packaging-labels"]}">Packaging &amp; Labels</a>.</p>
        </details>
      </div>
    </div>
  </section>

  <section class="closing" id="start" data-nav-surface="dark">
    <div class="cork">
      <div class="invite pinned">
        <div class="invite-text paper">
          <h2 class="h2">Let’s get it<br> ready for print.</h2>
          <p>Tell me what you need designed, where it’ll go and when you need the files.</p>
          <a class="btn btn-ink" href="${briefUrl("print-design")}" data-wc-control="primary">${controlLensMarkup}Start a print project${arrow}</a>
        </div>
        <div class="tabs">${'<button type="button" aria-label="Tear off a westcosedesigns.com tab">westcosedesigns.com</button>'.repeat(10)}</div>
      </div>
    </div>
  </section>

<!-- Pier Pressure has a disconnected white border at the bottom of the source.
     Trace the connected artwork before expanding the edge (400 px grid, 4 px offset). -->
<svg width="0" height="0" aria-hidden="true" style="position:absolute">
  <defs>
    <clipPath id="pier-edge" clipPathUnits="objectBoundingBox">
      <path transform="scale(.001 0.0013245033112582781)" d="M431.3 -8.8C450.8 -9.6 504.2 -4.2 526.3 1.3C548.3 6.7 553.8 16.3 563.8 23.8C573.8 31.3 563.8 42.5 586.3 46.3C608.8 50.0 673.8 43.8 698.8 46.3C723.8 48.8 725.4 55.4 736.3 61.3C747.1 67.1 752.5 70.4 763.8 81.3C775.0 92.1 792.9 122.1 803.8 126.3C814.6 130.4 820.0 109.6 828.8 106.3C837.5 102.9 848.3 103.3 856.3 106.3C864.2 109.2 871.3 114.6 876.3 123.8C881.3 132.9 884.2 140.8 886.3 161.3C888.3 181.7 886.7 228.8 888.8 246.3C890.8 263.8 897.1 258.8 898.8 266.3C900.4 273.8 895.0 284.6 898.8 291.3C902.5 297.9 917.1 298.3 921.3 306.3C925.4 314.2 921.3 330.4 923.8 338.8C926.3 347.1 934.6 347.5 936.3 356.3C937.9 365.0 936.3 383.3 933.8 391.3C931.3 399.2 922.9 392.5 921.3 403.8C919.6 415.0 919.2 446.7 923.8 458.8C928.3 470.8 944.6 470.8 948.8 476.3C952.9 481.7 947.1 487.1 948.8 491.3C950.4 495.4 956.7 495.0 958.8 501.3C960.8 507.5 959.2 521.7 961.3 528.8C963.3 535.8 969.6 537.1 971.3 543.8C972.9 550.4 972.9 562.1 971.3 568.8C969.6 575.4 962.5 577.5 961.3 583.8C960.0 590.0 965.0 599.2 963.8 606.3C962.5 613.3 952.9 617.5 953.8 626.3C954.6 635.0 966.3 650.8 968.8 658.8C971.3 666.7 971.7 666.7 968.8 673.8C965.8 680.8 957.1 695.4 951.3 701.3C945.4 707.1 941.3 707.5 933.8 708.8C926.3 710.0 913.8 705.0 906.3 708.8C898.8 712.5 897.5 727.1 888.8 731.3C880.0 735.4 862.1 731.7 853.8 733.8C845.4 735.8 847.9 742.1 838.8 743.8C829.6 745.4 812.9 745.4 798.8 743.8C784.6 742.1 767.1 733.3 753.8 733.8C740.4 734.2 729.6 744.2 718.8 746.3C707.9 748.3 699.2 748.8 688.8 746.3C678.3 743.8 672.9 733.3 656.3 731.3C639.6 729.2 602.9 735.0 588.8 733.8C574.6 732.5 583.3 725.0 571.3 723.8C559.2 722.5 529.6 728.3 516.3 726.3C502.9 724.2 502.5 711.7 491.3 711.3C480.0 710.8 462.9 721.7 448.8 723.8C434.6 725.8 417.5 725.0 406.3 723.8C395.0 722.5 387.9 716.3 381.3 716.3C374.6 716.3 373.8 722.5 366.3 723.8C358.8 725.0 344.6 721.7 336.3 723.8C327.9 725.8 327.1 734.2 316.3 736.3C305.4 738.3 283.8 738.3 271.3 736.3C258.8 734.2 257.9 724.6 241.3 723.8C224.6 722.9 186.3 732.1 171.3 731.3C156.3 730.4 162.1 720.8 151.3 718.8C140.4 716.7 116.7 721.3 106.3 718.8C95.8 716.3 101.3 705.4 88.8 703.8C76.3 702.1 44.2 710.4 31.3 708.8C18.3 707.1 15.4 705.4 11.3 693.8C7.1 682.1 5.4 650.8 6.3 638.8C7.1 626.7 16.3 627.1 16.3 621.3C16.3 615.4 7.9 610.8 6.3 603.8C4.6 596.7 3.3 587.1 6.3 578.8C9.2 570.4 20.8 562.9 23.8 553.8C26.7 544.6 20.4 533.3 23.8 523.8C27.1 514.2 41.7 505.4 43.8 496.3C45.8 487.1 37.5 479.6 36.3 468.8C35.0 457.9 34.6 441.3 36.3 431.3C37.9 421.3 45.0 432.1 46.3 408.8C47.5 385.4 37.5 317.5 43.8 291.3C50.0 265.0 69.6 261.3 83.8 251.3C97.9 241.3 123.3 237.9 128.8 231.3C134.2 224.6 118.8 219.6 116.3 211.3C113.8 202.9 111.3 190.4 113.8 181.3C116.3 172.1 120.4 161.3 131.3 156.3C142.1 151.3 165.0 147.9 178.8 151.3C192.5 154.6 205.0 173.3 213.8 176.3C222.5 179.2 227.5 174.6 231.3 168.8C235.0 162.9 231.7 150.0 236.3 141.3C240.8 132.5 244.2 123.8 258.8 116.3C273.3 108.8 310.8 106.7 323.8 96.3C336.7 85.8 329.2 67.1 336.3 53.8C343.3 40.4 354.2 24.2 366.3 16.3C378.3 8.3 397.9 10.4 408.8 6.3C419.6 2.1 411.7 -7.9 431.3 -8.8Z"/>
    </clipPath>
  </defs>
</svg>
`;
