/* Contact, concept A: "Greetings from WestCose".
   A large-letter postcard. Each letter of WESTCOSE is a window onto a piece of the portfolio.
   Scrolling stands the card up and turns it over; the back is a note to Brandon that opens an email draft.
   A classic script, so the page also works opened straight from disk. */
(() => {
  "use strict";

  const EMAIL = "hello@westcosedesigns.com";
  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const inOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const rad = d => d * Math.PI / 180;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  const post = $(".post"), pin = $(".pin"), head = $(".head"), stage = $(".stage"), card = $(".card");
  const shade = $(".shadow"), turn = $(".turn"), turnText = $(".turn span"), bar = $(".bar");
  const front = $(".front"), canvas = $(".front canvas");
  const form = $("form.back"), note = $("#note"), hint = $("#note-hint"), status = $(".status");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)");
  const deskQ = matchMedia("(min-width: 900px) and (min-aspect-ratio: 1/1)");
  const still = motion.matches;
  html.classList.toggle("still", still);
  motion.addEventListener("change", () => location.reload());

  /* ---------------------------------------------------------------- the front, painted */

  function rrect(g, x, y, w, h, r) {
    g.beginPath();
    if (g.roundRect) { g.roundRect(x, y, w, h, r); return; }
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  function palm(g, x, y, h, lean) {
    const tx = x + lean, ty = y - h;
    g.lineCap = "round"; g.lineWidth = Math.max(1.4, h * .045);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * .15, y - h * .6, tx, ty); g.stroke();
    const L = h * .42;
    for (const [dx, up] of [[-1, .05], [-.78, .38], [-.3, .62], [.25, .6], [.72, .4], [1, .06], [.5, -.25], [-.55, -.22]]) {
      const ex = tx + dx * L, ey = ty - up * L * .45 + L * .38, cx = tx + dx * L * .5, cy = ty - up * L * .75 - L * .05;
      g.beginPath(); g.moveTo(tx, ty);
      g.quadraticCurveTo(cx, cy, ex, ey);
      g.quadraticCurveTo(cx, cy + L * .16, tx, ty + h * .03);
      g.fill();
    }
  }

  function derrick(g, x, y, h) {
    const bw = h * .38, tw = h * .07, lx = t => x - bw / 2 + (bw - tw) / 2 * t, rx = t => x + bw / 2 - (bw - tw) / 2 * t;
    g.lineWidth = Math.max(1, h * .028); g.lineCap = "butt";
    g.beginPath();
    g.moveTo(lx(0), y); g.lineTo(lx(1), y - h); g.lineTo(rx(1), y - h); g.lineTo(rx(0), y);
    for (let k = 0; k < 6; k++) {
      const a = k / 6, b = (k + 1) / 6;
      g.moveTo(lx(a), y - h * a); g.lineTo(rx(b), y - h * b);
      g.moveTo(rx(a), y - h * a); g.lineTo(lx(b), y - h * b);
    }
    g.stroke();
    g.fillRect(x - tw, y - h - h * .06, tw * 2, h * .06);
  }

  function linen() {
    const s = 128, c = document.createElement("canvas"), r = rng(3);
    c.width = c.height = s;
    const g = c.getContext("2d");
    for (let k = 0; k < 460; k++) {
      const x = r() * s, y = r() * s, len = 4 + r() * 16, across = k % 2 === 0;
      g.strokeStyle = r() < .5 ? `rgba(255,248,230,${.05 + r() * .1})` : `rgba(40,20,0,${.05 + r() * .11})`;
      g.lineWidth = .5 + r() * .5;
      for (const [ox, oy] of [[0, 0], [-s, 0], [0, -s]]) {
        g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + (across ? len : 0), y + oy + (across ? 0 : len)); g.stroke();
      }
    }
    return c;
  }

  const Front = (() => {
    const make = () => { const c = document.createElement("canvas"); return { c, g: c.getContext("2d") }; };
    const base = make(), fill = make(), top = make(), mask = make(), tmp = make();
    const out = canvas.getContext("2d", { alpha: false });
    const FALLBACK = ["#2d7fb8", "#f0a33a", "#d8452f", "#7a3fa0", "#1f9e93", "#e25d2b", "#f2c14e", "#c8382a"];
    const atlas = new Image();
    let art = 0, artAt = 0, W = 0, H = 0, dpr = 1, pw = 0, ph = 0, key = "", fonts = false, built = false, L = [];
    const waiting = [];

    atlas.decoding = "async";
    atlas.onload = () => { artAt = performance.now(); if (still) { art = 1; paint(0, 0, 0); } };
    atlas.src = "assets/contact/letters.webp";

    const wait = ms => new Promise(r => setTimeout(r, ms));
    Promise.race([Promise.all(["700 100px Display", "600 20px Display", "40px Script"].map(f => document.fonts.load(f))), wait(2500)])
      .catch(() => {})
      .then(() => { fonts = true; build(); });

    const at = k => { const g = k.g; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.shadowColor = "transparent"; return g; };
    const wipe = k => { k.g.setTransform(1, 0, 0, 1, 0, 0); k.g.clearRect(0, 0, pw, ph); return at(k); };
    const blit = (g, src, shadow) => {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      if (shadow) Object.assign(g, shadow);
      g.drawImage(src.c, 0, 0); g.restore();
    };
    const tint = (k, paintWith) => { const g = k.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = paintWith; g.fillRect(0, 0, pw, ph); g.globalCompositeOperation = "source-over"; };

    function build() {
      if (!fonts || !W) return;
      pw = Math.round(W * dpr); ph = Math.round(H * dpr);
      for (const k of [base, fill, top, mask, tmp]) { k.c.width = pw; k.c.height = ph; }
      canvas.width = pw; canvas.height = ph;

      const land = W > H;
      const b = Math.max(8, Math.round(Math.min(W, H) * .036));
      const ix = b, iy = b, iw = W - b * 2, ih = H - b * 2, ir = Math.max(3, b * .3);

      /* where the letters sit */
      const gm = wipe(mask);
      const rows = land ? ["WESTCOSE"] : ["WEST", "COSE"], n = rows.length;
      gm.font = "700 100px Display";
      const cap = (gm.measureText("H").actualBoundingBoxAscent || 80) / 100;
      const adv = ch => gm.measureText(ch).width / 100;
      const track = land ? .035 : .05, depth = .085, gap = .2;
      const rowW = s => [...s].reduce((a, ch) => a + adv(ch), 0) + track * (s.length - 1);
      const areaW = iw * (land ? .93 : .86), areaH = ih * (land ? .54 : .58);
      let f = areaW / (Math.max(...rows.map(rowW)) + depth * .6);
      let sy = (areaH / f - (n - 1) * gap - depth) / (n * cap);
      if (sy < 1) { f = areaH / (n * cap + (n - 1) * gap + depth); sy = 1; }
      sy = Math.min(sy, land ? 1.5 : 1.42);
      const capH = cap * f * sy, blockH = n * capH + (n - 1) * gap * f + depth * f;
      const blockTop = iy + ih * (land ? .55 : .51) - blockH / 2, blockBottom = blockTop + blockH;
      L = [];
      let idx = 0;
      rows.forEach((s, r) => {
        const y = blockTop + capH * (r + 1) + gap * f * r;
        let x = W / 2 - (rowW(s) * f + depth * f * .55) / 2;
        for (const ch of s) { const w = adv(ch) * f; L.push({ ch, x, y, w, top: y - capH, h: capH, i: idx++ }); x += w + track * f; }
      });
      const font = `700 ${f}px Display`, ow = f * .07;
      const glyphs = (g, draw) => {
        g.font = font; g.textBaseline = "alphabetic"; g.lineJoin = "round";
        for (const l of L) { g.save(); g.translate(l.x, l.y); g.scale(1, sy); draw(g, l); g.restore(); }
      };
      glyphs(gm, (g, l) => g.fillText(l.ch, 0, 0));
      const gt = wipe(tmp);
      glyphs(gt, (g, l) => { g.lineWidth = ow * 2; g.strokeText(l.ch, 0, 0); g.fillText(l.ch, 0, 0); });

      /* the scene behind them */
      const g = wipe(base);
      const stock = g.createRadialGradient(W * .4, H * .35, 0, W * .5, H * .5, Math.max(W, H) * .75);
      stock.addColorStop(0, "#faf3e2"); stock.addColorStop(1, "#e7d9bc");
      g.fillStyle = stock; g.fillRect(0, 0, W, H);
      g.save(); rrect(g, ix, iy, iw, ih, ir); g.clip();
      const hz = iy + ih * (land ? .8 : .835);
      const sky = g.createLinearGradient(0, iy, 0, hz);
      [[0, "#120d2b"], [.3, "#33184a"], [.54, "#82284d"], [.72, "#d9473a"], [.87, "#ff7d33"], [1, "#ffb65c"]].forEach(([o, c]) => sky.addColorStop(o, c));
      g.fillStyle = sky; g.fillRect(ix, iy, iw, hz - iy);
      const r = rng(11);
      for (let k = 0; k < 52; k++) {
        const s = r();
        g.fillStyle = `rgba(255,240,220,${.25 + s * .6})`;
        g.beginPath(); g.arc(ix + r() * iw, iy + r() * (hz - iy) * .4, .45 + s * 1.05, 0, 7); g.fill();
      }
      const sr = land ? ih * .5 : iw * .5, scx = W / 2, scy = hz - sr * .3;
      const glow = g.createRadialGradient(scx, scy, sr * .4, scx, scy, sr * 2.2);
      glow.addColorStop(0, "rgba(255,170,80,.6)"); glow.addColorStop(1, "rgba(255,120,60,0)");
      g.fillStyle = glow; g.fillRect(ix, iy, iw, hz - iy);
      const gs = wipe(fill);
      const sun = gs.createLinearGradient(0, scy - sr, 0, scy + sr * .3);
      [[0, "#fff3b8"], [.42, "#ffc25a"], [.78, "#ff6a2b"], [1, "#e8411f"]].forEach(([o, c]) => sun.addColorStop(o, c));
      gs.fillStyle = sun; gs.beginPath(); gs.arc(scx, scy, sr, 0, 7); gs.fill();
      gs.globalCompositeOperation = "destination-out";
      for (let y = scy - sr * .12, k = 0; y < hz; k++) { const th = 1.1 + k * 1.05; gs.fillRect(scx - sr, y, sr * 2, th); y += th + Math.max(3, 10 - k); }
      blit(g, fill);
      g.fillStyle = "rgba(18,6,26,.2)";
      for (let y = iy + 2; y < hz; y += 4.5) g.fillRect(ix, y, iw, .9);
      const ridge = (amp, seed, color, step) => {
        const rr = rng(seed);
        g.fillStyle = color; g.beginPath(); g.moveTo(ix, hz + 2);
        let x = ix; g.lineTo(x, hz - rr() * amp);
        while (x < ix + iw) { x += step * (.6 + rr() * .8); g.lineTo(x, hz - rr() * amp); }
        g.lineTo(ix + iw, hz + 2); g.closePath(); g.fill();
      };
      ridge(ih * .075, 5, "rgba(112,32,64,.92)", iw / 8);
      ridge(ih * .035, 9, "#2a0f18", iw / 15);
      const ground = g.createLinearGradient(0, hz, 0, iy + ih);
      ground.addColorStop(0, "#2a0f12"); ground.addColorStop(1, "#0c0607");
      g.fillStyle = ground; g.fillRect(ix, hz, iw, iy + ih - hz);
      g.strokeStyle = "rgba(255,120,60,.2)"; g.lineWidth = .8;
      for (let k = -9; k <= 9; k++) { g.beginPath(); g.moveTo(scx + k * iw * .012, hz); g.lineTo(scx + k * iw * .17, iy + ih); g.stroke(); }
      /* the 99, running out to the sunset */
      const yb = iy + ih + 2, r0 = iw * .012, r1 = iw * .5;
      g.fillStyle = "#160a0c"; g.beginPath(); g.moveTo(scx - r0, hz); g.lineTo(scx + r0, hz); g.lineTo(scx + r1, yb); g.lineTo(scx - r1, yb); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,150,80,.6)"; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(scx - r0, hz); g.lineTo(scx - r1, yb); g.moveTo(scx + r0, hz); g.lineTo(scx + r1, yb); g.stroke();
      const sheen = g.createLinearGradient(0, hz, 0, yb);
      sheen.addColorStop(0, "rgba(255,170,90,.35)"); sheen.addColorStop(1, "rgba(255,170,90,0)");
      g.fillStyle = sheen; g.beginPath(); g.moveTo(scx - r0, hz); g.lineTo(scx + r0, hz); g.lineTo(scx + r1 * .35, yb); g.lineTo(scx - r1 * .35, yb); g.closePath(); g.fill();
      g.fillStyle = "#ffe7b8";
      for (let k = 0; k < 9; k++) {
        const a = Math.pow(k / 9, 1.7), b = Math.pow((k + .55) / 9, 1.7), y0 = hz + (yb - hz) * a, y1 = hz + (yb - hz) * b;
        const w0 = .4 + (r1 * .018) * a, w1 = .4 + (r1 * .018) * b;
        g.beginPath(); g.moveTo(scx - w0, y0); g.lineTo(scx + w0, y0); g.lineTo(scx + w1, y1); g.lineTo(scx - w1, y1); g.closePath(); g.fill();
      }
      g.fillStyle = g.strokeStyle = "#0b0507";
      palm(g, ix + iw * .07, hz + ih * .012, ih * (land ? .3 : .2), iw * .02);
      palm(g, ix + iw * .15, hz + ih * .014, ih * (land ? .21 : .14), -iw * .016);
      derrick(g, ix + iw * .87, hz + 1, ih * (land ? .17 : .11));
      derrick(g, ix + iw * .95, hz + 1, ih * (land ? .12 : .08));
      g.restore();
      g.strokeStyle = "rgba(70,35,10,.3)"; g.lineWidth = 1; rrect(g, ix + .5, iy + .5, iw - 1, ih - 1, ir); g.stroke();

      /* the block letters: a deep extrusion, then a cream outline */
      const ge = wipe(fill);
      const steps = Math.max(8, Math.ceil(depth * f * dpr / 1.2));
      ge.setTransform(1, 0, 0, 1, 0, 0);
      for (let k = steps; k >= 1; k--) ge.drawImage(tmp.c, k / steps * depth * f * .55 * dpr, k / steps * depth * f * dpr);
      ge.setTransform(dpr, 0, 0, dpr, 0, 0);
      const eg = ge.createLinearGradient(0, blockTop, W * .3, blockBottom);
      eg.addColorStop(0, "#5c1d0b"); eg.addColorStop(1, "#160603");
      tint(fill, eg);
      blit(g, fill, { shadowColor: "rgba(10,2,0,.6)", shadowBlur: 16 * dpr, shadowOffsetX: 4 * dpr, shadowOffsetY: 10 * dpr });
      wipe(fill); blit(fill.g, tmp); tint(fill, "#fff1d6");
      blit(g, fill);

      /* over the art: shading, keyline, banner, script, then the linen */
      const gp = wipe(top);
      const gsh = wipe(fill);
      rows.forEach((s, rI) => {
        const y1 = blockTop + capH * (rI + 1) + gap * f * rI, y0 = y1 - capH;
        const sh = gsh.createLinearGradient(0, y0, 0, y1);
        sh.addColorStop(0, "rgba(255,236,200,.32)"); sh.addColorStop(.1, "rgba(255,236,200,0)");
        sh.addColorStop(.55, "rgba(20,6,0,0)"); sh.addColorStop(1, "rgba(20,6,0,.45)");
        gsh.fillStyle = sh; gsh.fillRect(0, y0 - capH * .1, W, capH * 1.2);
      });
      gsh.setTransform(1, 0, 0, 1, 0, 0); gsh.globalCompositeOperation = "destination-in"; gsh.drawImage(mask.c, 0, 0);
      blit(gp, fill);
      gp.strokeStyle = "rgba(28,10,4,.9)";
      glyphs(gp, (g2, l) => { g2.lineWidth = Math.max(1, f * .014); g2.strokeText(l.ch, 0, 0); });

      gp.save(); rrect(gp, ix, iy, iw, ih, ir); gp.clip();
      const vg = gp.createRadialGradient(W / 2, H * .48, Math.min(iw, ih) * .35, W / 2, H / 2, Math.max(iw, ih) * .78);
      vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(25,6,0,.4)");
      gp.fillStyle = vg; gp.fillRect(ix, iy, iw, ih);
      gp.restore();

      const label = "BAKERSFIELD, CALIFORNIA";
      gp.font = "600 100px Display";
      const spacing = .2, labelW = [...label].reduce((a, ch) => a + gp.measureText(ch).width / 100, 0) + spacing * (label.length - 1);
      const bf = Math.min(iw * .78 / labelW, land ? ih * .06 : iw * .056);
      const bandH = bf * 2.1, bandW = labelW * bf + bf * 2.4;
      const bcy = Math.min(blockBottom + bandH * .32, iy + ih - bandH * .95);
      ribbon(gp, label, W / 2, bcy, bf, bandW, bandH, spacing);

      const gfS = Math.min(land ? ih * .17 : iw * .18, (land ? iw * .42 : iw * .8) / ((gp.font = "100px Script", gp.measureText("Greetings from").width) / 100));
      gp.save();
      gp.translate(ix + iw * (land ? .04 : .05), blockTop - gfS * (land ? .12 : .02));
      gp.rotate(rad(-7));
      gp.font = `${gfS}px Script`; gp.lineJoin = "round";
      Object.assign(gp, { shadowColor: "rgba(15,4,0,.55)", shadowOffsetX: 2 * dpr, shadowOffsetY: 4 * dpr, shadowBlur: 6 * dpr });
      gp.lineWidth = gfS * .14; gp.strokeStyle = "#2a0e06"; gp.strokeText("Greetings from", 0, 0);
      gp.shadowColor = "transparent";
      const sg = gp.createLinearGradient(0, -gfS * .7, 0, 0);
      sg.addColorStop(0, "#fffaf0"); sg.addColorStop(1, "#ffe1a8");
      gp.fillStyle = sg; gp.fillText("Greetings from", 0, 0);
      gp.restore();

      gp.fillStyle = gp.createPattern(linen(), "repeat"); gp.globalAlpha = .8; gp.fillRect(0, 0, W, H); gp.globalAlpha = 1;

      built = true;
      paint(lastT, 0, 0);
      while (waiting.length) waiting.shift()();
    }

    function ribbon(g, text, cx, cy, fs, bw, bh, spacing) {
      const x0 = cx - bw / 2, y0 = cy - bh / 2, tail = fs * 1.7, drop = fs * .55, tuck = fs * .7;
      g.save();
      Object.assign(g, { shadowColor: "rgba(10,2,0,.45)", shadowBlur: 8 * dpr, shadowOffsetY: 4 * dpr });
      g.fillStyle = "#0e5e56";
      for (const s of [-1, 1]) {
        const ex = s < 0 ? x0 : x0 + bw, ty = y0 + drop;
        g.beginPath(); g.moveTo(ex - s * tuck, ty); g.lineTo(ex + s * tail, ty); g.lineTo(ex + s * (tail - fs * .6), ty + bh / 2);
        g.lineTo(ex + s * tail, ty + bh); g.lineTo(ex - s * tuck, ty + bh); g.closePath(); g.fill();
      }
      g.shadowColor = "transparent";
      g.fillStyle = "#073a35";
      for (const s of [-1, 1]) {
        const ex = s < 0 ? x0 : x0 + bw;
        g.beginPath(); g.moveTo(ex, y0 + bh); g.lineTo(ex, y0 + bh + drop); g.lineTo(ex - s * tuck, y0 + bh); g.closePath(); g.fill();
      }
      Object.assign(g, { shadowColor: "rgba(10,2,0,.4)", shadowBlur: 10 * dpr, shadowOffsetY: 5 * dpr });
      const band = g.createLinearGradient(0, y0, 0, y0 + bh);
      band.addColorStop(0, "#2bb9ab"); band.addColorStop(.5, "#16897e"); band.addColorStop(1, "#0f6d64");
      g.fillStyle = band; g.fillRect(x0, y0, bw, bh);
      g.shadowColor = "transparent";
      g.fillStyle = "rgba(255,255,255,.28)";
      g.fillRect(x0, y0 + fs * .2, bw, Math.max(.8, fs * .05)); g.fillRect(x0, y0 + bh - fs * .25, bw, Math.max(.8, fs * .05));
      g.font = `600 ${fs}px Display`; g.textBaseline = "middle"; g.fillStyle = "#fff4dc";
      const widths = [...text].map(ch => g.measureText(ch).width), tw = widths.reduce((a, w) => a + w, 0) + spacing * fs * (text.length - 1);
      let x = cx - tw / 2;
      [...text].forEach((ch, k) => { g.fillText(ch, x, cy + fs * .05); x += widths[k] + spacing * fs; });
      g.restore();
    }

    let lastT = 0;
    function paint(t, px, py) {
      if (!built) return;
      lastT = t;
      if (artAt && art < 1) art = clamp((performance.now() - artAt) / 750);
      const g = wipe(fill);
      const cw = atlas.naturalWidth / 4, ch = atlas.naturalHeight / 2, ia = cw / ch;
      for (const l of L) {
        const pad = l.h * .06, bx = l.x - pad, by = l.top - pad, bw = l.w + pad * 2, bh = l.h + pad * 2;
        if (art < 1) { g.fillStyle = FALLBACK[l.i]; g.fillRect(bx, by, bw, bh); }
        if (art > 0) {
          let dw, dh;
          if (bw / bh > ia) { dw = bw * 1.2; dh = dw / ia; } else { dh = bh * 1.2; dw = dh * ia; }
          const ox = clamp(Math.sin(t * .12 + l.i * 1.9) * .5 + px * .6, -1, 1) * (dw - bw) / 2;
          const oy = clamp(Math.cos(t * .09 + l.i * 2.7) * .5 + py * .6, -1, 1) * (dh - bh) / 2;
          g.globalAlpha = art;
          g.drawImage(atlas, (l.i % 4) * cw, Math.floor(l.i / 4) * ch, cw, ch, bx + (bw - dw) / 2 + ox, by + (bh - dh) / 2 + oy, dw, dh);
          g.globalAlpha = 1;
        }
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(mask.c, 0, 0);
      out.drawImage(base.c, 0, 0); out.drawImage(fill.c, 0, 0); out.drawImage(top.c, 0, 0);
    }

    function size(w, h) {
      const d = Math.min(2, devicePixelRatio || 1), k = `${w}x${h}@${d}`;
      if (k === key) return;
      key = k; W = w; H = h; dpr = d; build();
    }

    return { size, paint, built: () => built, fading: () => artAt > 0 && art < 1, then: fn => (built ? fn() : waiting.push(fn)) };
  })();

  /* ---------------------------------------------------------------- layout */

  let W = 0, H = 0, cx = 0, cy = 0, s0 = .9, ty0 = 0, rz0 = -3.5, rx0 = 10, lift = 90, desk = false, run = 1;
  let phases = [0, .3, .36, .7];

  function measure() {
    const vw = html.clientWidth;
    desk = deskQ.matches;
    const pad = Math.max(20, (vw - 1224) / 2);
    if (still) {
      W = desk ? Math.min(760, vw - pad * 2) : Math.min(vw - 32, 460);
      H = desk ? W / 1.5 : W * 1.5;
    } else {
      const ph = pin.clientHeight, barB = bar.getBoundingClientRect().bottom + 12, tb = turn.offsetHeight || 44;
      if (desk) {
        const left = pad + head.offsetWidth + Math.min(80, vw * .05), right = vw - pad;
        const availW = right - left, availH = ph - barB - tb - 44;
        W = Math.min(availW, availH * 1.5, 800); H = W / 1.5;
        cx = left + availW / 2;
        cy = barB + Math.max(0, (ph - barB - 24 - (H + 16 + tb)) / 2) + H / 2;
        s0 = .94; ty0 = 28; rz0 = 3.2; rx0 = 14; lift = 150;
        phases = [0, .24, .3, .64];
      } else {
        const availH = ph - barB - tb - 30;
        W = Math.min(vw - 32, 460); H = Math.min(W * 1.5, availH);
        if (H < W * 1.1) W = H / 1.1;
        cx = vw / 2;
        cy = barB + Math.max(0, (ph - barB - 14 - (H + 14 + tb)) / 2) + H / 2;
        s0 = .9; rz0 = -3.5; rx0 = 10; lift = 90;
        ty0 = Math.max(0, head.offsetTop + head.offsetHeight + 22 + H * s0 / 2 - cy);
        phases = [0, .3, .36, .7];
      }
      run = Math.max(1, post.offsetHeight - pin.offsetHeight);
      stage.style.perspective = `${Math.round(Math.max(1100, H * 2.6))}px`;
    }
    W = Math.round(W); H = Math.round(H);
    const st = post.style;
    st.setProperty("--w", `${W}px`); st.setProperty("--h", `${H}px`);
    st.setProperty("--cx", `${cx}px`); st.setProperty("--cy", `${cy}px`);
    card.classList.toggle("land", W > H);
    card.classList.toggle("short", W <= H && H < 480);
    Front.size(W, H);
  }

  /* ---------------------------------------------------------------- motion */

  const S = (x, k, c) => ({ x, v: 0, to: x, k, c });
  const rise = S(0, 90, 19), ang = S(0, 130, 17.5), tx = S(0, 70, 14), ty = S(0, 70, 14);
  const hov = S(0, 90, 18), press = S(0, 320, 32), gx = S(0, 40, 12), gy = S(0, 40, 12), drop = S(0, 60, 10.5);
  const springs = [rise, ang, tx, ty, hov, press, gx, gy, drop];
  const T0 = performance.now();
  let raf = 0, last = 0, lastPaint = 0, visible = true, side = "front";

  const progress = () => clamp(-post.getBoundingClientRect().top / run);
  const wake = () => { if (!raf && !still && visible) raf = requestAnimationFrame(frame); };

  function frame(now) {
    raf = 0;
    const dt = Math.min(1 / 30, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    const t = (now - T0) / 1000, p = progress(), [r0, r1, f0, f1] = phases;
    const hold = form.contains(document.activeElement);
    rise.to = hold ? 1 : inOut(clamp((p - r0) / (r1 - r0)));
    ang.to = hold ? 180 : inOut(clamp((p - f0) / (f1 - f0))) * 180;
    if (side === "back") tx.to = ty.to = hov.to = 0;
    for (let k = 0; k < 2; k++) for (const s of springs) { s.v += (s.k * (s.to - s.x) - s.c * s.v) * dt / 2; s.x += s.v * dt / 2; }

    const R = rise.x, A = ang.x, D = drop.x, edge = Math.abs(Math.sin(rad(A)));
    const idle = (1 - clamp(R * 1.4)) * (1 - hov.x);
    const s = lerp(s0, 1, R) * (1 - press.x * .02);
    const y = lerp(ty0, 0, R) + Math.sin(t * 1.2) * 3 * idle + (1 - D) * 170;
    const z = edge * lift;
    const rz = lerp(rz0, 0, R) + edge * (desk ? -2 : 2.5) + Math.sin(t * .7) * .6 * idle - (1 - D) * 10;
    const rx = lerp(rx0, 0, R) - edge * 7 - ty.x * 6 - gy.x * 3.5;
    const ry = A + tx.x * 8 + gx.x * 4;
    /* at rest on either face, land exactly on the axes, so the type and the art stay sharp */
    const snap = (v, at, eps) => (Math.abs(v - at) < eps ? at : v);
    const flat = R > .999 && edge < .006 && hov.x < .002 && Math.abs(gx.x) + Math.abs(gy.x) < .004 && press.x < .002;
    card.style.transform = flat
      ? `translate3d(0,${Math.round(y)}px,0)${A > 90 ? " rotateY(180deg)" : ""}`
      : `translate3d(0,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateZ(${rz.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateY(${snap(ry, 180, .01).toFixed(3)}deg) scale(${snap(s, 1, .0002).toFixed(4)})`;
    card.style.opacity = clamp(D * 2.5).toFixed(3);

    const cosA = Math.abs(Math.cos(rad(A))), grow = z / 700;
    shade.style.transform = `translate3d(0,${(y + 16 + z * .45).toFixed(2)}px,0) scale(${((.94 + grow) * (.3 + .7 * cosA) * s).toFixed(4)},${(.92 + grow).toFixed(4)})`;
    shade.style.opacity = (clamp(D) * (.9 - edge * .4)).toFixed(3);

    if (!desk) {
      const o = 1 - clamp(R * 1.8);
      head.style.opacity = o.toFixed(3);
      head.style.transform = `translate3d(0,${(-R * 40).toFixed(1)}px,0)`;
      head.style.pointerEvents = o < .5 ? "none" : "";
    }
    const tv = clamp((R - .6) / .3) * clamp(D);
    turn.style.opacity = tv.toFixed(3);
    turn.style.transform = `translateY(${((1 - tv) * 12).toFixed(1)}px)`;
    turn.style.pointerEvents = tv > .5 ? "" : "none";

    const back = A > 90;
    if (back !== (side === "back")) {
      side = back ? "back" : "front";
      card.classList.toggle("is-back", back);
      turnText.textContent = back ? "Turn it back" : "Turn it over";
    }
    const fw = clamp(edge * 4);
    card.style.setProperty("--gf", lerp(.5 + tx.x * .45, clamp(A / 90), fw).toFixed(3));
    card.style.setProperty("--gb", lerp(.5, clamp((A - 90) / 90), fw).toFixed(3));
    card.style.setProperty("--go", Math.max(edge * 1.1, hov.x * .6).toFixed(3));

    const busy = hov.x > .01 || press.x > .01 || Math.abs(gx.v) + Math.abs(gy.v) > .02;
    if (A < 92 && Front.built() && (now - lastPaint > (busy || Front.fading() ? 15 : 32))) {
      lastPaint = now;
      Front.paint(t, -(tx.x + gx.x), -(ty.x + gy.x));
    }

    const settled = springs.every(q => Math.abs(q.to - q.x) < (q === ang ? .05 : .0005) && Math.abs(q.v) < (q === ang ? .05 : .0005));
    if (visible && (!settled || A < 92)) raf = requestAnimationFrame(frame);
  }

  function goTo(to) {
    if (still) { if (to === "back") note.focus(); return; }
    const [, r1, f0, f1] = phases;
    if (to === "front" && form.contains(document.activeElement)) document.activeElement.blur();
    const p = to === "back" ? Math.min(1, f1 + .06) : (r1 + f0) / 2;
    scrollTo({ top: post.getBoundingClientRect().top + scrollY + p * run, behavior: "smooth" });
    wake();
  }

  /* ---------------------------------------------------------------- touch, pointer, tilt */

  const aim = e => {
    const r = card.getBoundingClientRect();
    tx.to = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
    ty.to = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
  };
  card.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && side === "front") { aim(e); hov.to = 1; wake(); } });
  card.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { tx.to = ty.to = hov.to = press.to = 0; wake(); } });
  front.addEventListener("pointerdown", e => { press.to = 1; if (e.pointerType !== "mouse") { aim(e); tx.to *= .8; ty.to *= .8; hov.to = 1; } wake(); });
  const release = e => { press.to = 0; if (e.pointerType !== "mouse") tx.to = ty.to = hov.to = 0; wake(); };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  front.addEventListener("click", () => goTo("back"));
  turn.addEventListener("click", () => goTo(side === "back" ? "front" : "back"));
  form.addEventListener("focusin", wake);
  form.addEventListener("focusout", () => setTimeout(wake));

  if (!still && coarse.matches && "DeviceOrientationEvent" in window) {
    let lg = null, lb = null;
    const dz = v => (Math.abs(v) < .03 ? 0 : v);
    addEventListener("deviceorientation", e => {
      if (e.gamma == null || e.beta == null) return;
      if (lg === null) { lg = e.gamma; lb = e.beta; }
      lg += (e.gamma - lg) * .02; lb += (e.beta - lb) * .02;
      gx.to = dz(clamp((e.gamma - lg) / 18, -1, 1));
      gy.to = dz(clamp((e.beta - lb) / 18, -1, 1));
      wake();
    }, { passive: true });
  }

  /* ---------------------------------------------------------------- the note */

  const pm = $(".pm-date"), now = new Date();
  const tspan = (text, dy) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
    s.setAttribute("x", "58"); s.setAttribute("dy", dy); s.textContent = text; return s;
  };
  pm.replaceChildren(tspan(now.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase(), "0"), tspan(String(now.getFullYear()), "12"));

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through to the old way */ }
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.append(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  let hideT = 0;
  function say(...parts) {
    const x = Object.assign(document.createElement("button"), { type: "button", className: "x", textContent: "×" });
    x.setAttribute("aria-label", "Dismiss");
    x.addEventListener("click", () => status.classList.remove("on"));
    status.replaceChildren(...parts.map(p => (typeof p === "string" ? document.createTextNode(p) : p)), x);
    status.classList.add("on");
    clearTimeout(hideT);
    hideT = setTimeout(() => status.classList.remove("on"), 16000);
  }

  note.addEventListener("input", () => { if (!hint.hidden && note.value.trim()) { hint.hidden = true; note.removeAttribute("aria-invalid"); } });
  note.addEventListener("keydown", e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) form.requestSubmit(); });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const text = note.value.trim();
    if (!text) {
      hint.hidden = false; note.setAttribute("aria-invalid", "true"); note.focus();
      form.classList.remove("nudge"); void form.offsetWidth; form.classList.add("nudge");
      return;
    }
    hint.hidden = true; note.removeAttribute("aria-invalid");
    form.classList.remove("posted"); void form.offsetWidth; form.classList.add("posted");
    const url = `mailto:${EMAIL}?subject=${encodeURIComponent("A note from the contact page")}&body=${encodeURIComponent(text.replace(/\r?\n/g, "\r\n"))}`;
    setTimeout(() => {
      location.href = url;
      const btn = Object.assign(document.createElement("button"), { type: "button", textContent: "Copy the note" });
      btn.addEventListener("click", async () => { btn.textContent = (await copy(text)) ? "Copied" : "Couldn’t copy"; });
      say("Your email app should open with the note in it. Nothing opened? ", btn, ` and send it to ${EMAIL}.`);
    }, still ? 0 : 650);
  });

  document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    const ok = await copy(b.dataset.copy);
    b.textContent = ok ? "Copied" : "Couldn’t copy";
    setTimeout(() => { b.textContent = "Copy"; }, 2200);
  }));

  /* ---------------------------------------------------------------- start */

  measure();
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { measure(); wake(); }, 100); });
  if (!still) {
    addEventListener("scroll", wake, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(post);
    let shown = false;
    const show = () => { if (shown) return; shown = true; drop.to = 1; wake(); };
    Front.then(() => { Front.paint(0, 0, 0); show(); });
    setTimeout(show, 3000);
    wake();
  }
})();
