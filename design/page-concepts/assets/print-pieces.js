/* Open Studio — one coordinated example carried through card, flyer, sign (WestCose's own print study).
   Every text element carries data-pt: its physical point size on the printed piece. Sizes render with
   container-query units, so a piece looks identical at any on-screen width. */
(() => {
  const KIT = "../brand-identity-concepts/assets/wc/";
  const G = "#233a32", C = "#f1eacd", P = "#f19964";
  const st = document.createElement("style");
  st.textContent = `.pc{position:relative;container-type:inline-size;overflow:hidden;border-radius:2px;font-family:Manrope,sans-serif;line-height:1.15}
  .pc>*{position:absolute}.pc .d{font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase;line-height:.86;letter-spacing:-.005em}
  .pc .m{font-family:"JetBrains Mono",monospace;letter-spacing:.08em;text-transform:uppercase}
  .pc img{display:block;max-width:none}.pc [data-pt]{transition:filter .25s,opacity .25s}
  .pc .qr{background:conic-gradient(from 90deg at 30% 30%,currentColor 25%,transparent 0) 0 0/24% 24%,repeating-linear-gradient(90deg,currentColor 0 9%,transparent 9% 15%);border:.6cqw solid currentColor;opacity:.85}`;
  document.head.appendChild(st);
  const fs = (pt, W) => `font-size:${(pt / 72 / W * 100).toFixed(3)}cqw`;
  const T = (pt, W, txt, cls = "", style = "") => `<span data-pt="${pt}" class="${cls}" style="${fs(pt, W)};${style}">${txt}</span>`;

  const pieces = {
    cardFront: () => { const W = 3.5; return `<div class="pc" data-w="${W}" style="aspect-ratio:3.5/2;background:${G};color:${C}">
      <img src="${KIT}script-white.svg" alt="WestCose" style="left:8%;top:13%;width:46%">
      <div style="left:8%;bottom:15%;display:flex;flex-direction:column;gap:1.4cqw">${T(12, W, "Brandon Francis", "d")}${T(7.5, W, "Designer &amp; illustrator", "", "opacity:.85")}</div>
      <i style="right:8%;bottom:16%;width:9%;aspect-ratio:1;border-radius:50%;background:${P}"></i></div>`; },
    cardBack: () => { const W = 3.5; return `<div class="pc" data-w="${W}" style="aspect-ratio:3.5/2;background:${C};color:${G}">
      ${T(6, W, "Logos · Identity · Apparel · Print", "m", "left:8%;top:13%")}
      <div style="left:8%;bottom:14%;display:flex;flex-direction:column;gap:1.6cqw">${T(8, W, "hello@westcosedesigns.com", "", "font-weight:600")}${T(8, W, "westcosedesigns.com")}${T(8, W, "Bakersfield, CA")}</div>
      <img src="${KIT}mono.svg" alt="" style="right:8%;top:50%;translate:0 -50%;width:24%"></div>`; },
    flyer: () => { const W = 8.5; return `<div class="pc" data-w="${W}" style="aspect-ratio:8.5/11;background:${G};color:${C}">
      <img src="${KIT}script-white.svg" alt="WestCose" style="left:8%;top:5%;width:30%">
      <div style="left:8%;top:17%;display:flex;flex-direction:column">${T(150, W, "Open", "d")}${T(150, W, "Studio", "d")}</div>
      ${T(30, W, "Meet the designer", "d", `left:8%;top:52%;color:${P};letter-spacing:.01em`)}
      <i style="left:8%;right:8%;top:58.5%;height:.35cqw;background:${C};opacity:.35"></i>
      <div style="left:8%;top:61.5%;display:flex;flex-direction:column;gap:2cqw">${T(24, W, "Sat · 10 AM – 4 PM", "d")}${T(13, W, "Logo design · Brand identity · Apparel · Print")}${T(13, W, "Bakersfield, CA")}</div>
      <i class="qr" style="left:8%;bottom:6%;width:15%;aspect-ratio:1;color:${C}"></i>
      ${T(10, W, "westcosedesigns.com · hello@westcosedesigns.com", "", "left:27%;bottom:7%;opacity:.8")}
      <i style="right:8%;top:51%;width:11%;aspect-ratio:1;border-radius:50%;background:${P}"></i></div>`; },
    sign: () => { const W = 24; return `<div class="pc" data-w="${W}" style="aspect-ratio:24/36;background:${G};color:${C}">
      <img src="${KIT}script-white.svg" alt="WestCose" style="left:9%;top:6%;width:42%">
      <div style="left:9%;top:21%;display:flex;flex-direction:column">${T(400, W, "Open", "d")}${T(400, W, "Studio", "d")}</div>
      <div style="left:9%;top:63%;display:flex;align-items:center;gap:4cqw">${T(180, W, "Today 10–4", "d", `color:${P}`)}</div>
      <svg viewBox="0 0 100 60" style="right:9%;top:76%;width:26%" aria-hidden="true"><path d="M4 30H84M60 6L88 30L60 54" fill="none" stroke="${P}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>
      ${T(64, W, "westcosedesigns.com", "", "left:9%;bottom:6%;opacity:.85;font-weight:600")}</div>`; },
    postcard: () => { const W = 6; return `<div class="pc" data-w="${W}" style="aspect-ratio:6/4;background:${C};color:${G}">
      <div style="left:0;top:0;bottom:0;width:52%;background:${G}"></div>
      <div style="left:6%;top:12%;display:flex;flex-direction:column;color:${C}">${T(54, W, "Open", "d")}${T(54, W, "Studio", "d")}</div>
      ${T(14, W, "Meet the designer", "d", `left:6%;bottom:12%;color:${P}`)}
      <div style="left:58%;top:14%;display:flex;flex-direction:column;gap:2.4cqw">${T(16, W, "Sat · 10–4", "d")}${T(9, W, "Bakersfield, CA")}${T(9, W, "westcosedesigns.com")}</div>
      <i style="right:7%;bottom:12%;width:12%;aspect-ratio:1;border-radius:50%;background:${P}"></i></div>`; },
    sticker: () => { const W = 3; return `<div class="pc" data-w="${W}" style="aspect-ratio:1;border-radius:50%;background:${G};color:${C};display:grid;place-items:center">
      <div style="position:static;display:flex;flex-direction:column;align-items:center;gap:2cqw;text-align:center"><img src="${KIT}script-white.svg" alt="" style="position:static;width:60cqw">${T(22, W, "Open Studio", "d", `position:static;color:${P}`)}</div></div>`; }
  };
  window.WC_PRINT = { pieces, colors: { G, C, P }, KIT };
})();
