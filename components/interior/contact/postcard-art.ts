/* The contact card's painted parts: the front of the postcard and the dusk behind it. */

type Ctx = CanvasRenderingContext2D;
type Layer = { c: HTMLCanvasElement; g: Ctx };
type Letter = { ch: string; x: number; y: number; w: number; top: number; h: number; i: number };
type Stop = [number, string];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rad = (d: number) => (d * Math.PI) / 180;
const rng = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;

function rrect(g: Ctx, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function palm(g: Ctx, x: number, y: number, h: number, lean: number) {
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

function derrick(g: Ctx, x: number, y: number, h: number) {
  const bw = h * .38, tw = h * .07, lx = (t: number) => x - bw / 2 + (bw - tw) / 2 * t, rx = (t: number) => x + bw / 2 - (bw - tw) / 2 * t;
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
  const g = c.getContext("2d")!;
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

/** The front of the card. Each letter of WESTCOSE is a window onto a piece of the portfolio. */
export function createFront(canvas: HTMLCanvasElement, fonts: { display: string; script: string }, still: boolean) {
  const make = () => { const c = document.createElement("canvas"); return { c, g: c.getContext("2d")! }; };
  const base = make(), fill = make(), top = make(), mask = make(), tmp = make();
  const out = canvas.getContext("2d", { alpha: false })!;
  // Shown until the artwork arrives.
  const FALLBACK = ["#2d7fb8", "#f0a33a", "#d8452f", "#7a3fa0", "#1f9e93", "#e25d2b", "#f2c14e", "#c8382a"];
  const atlas = new Image();
  let art = 0, artAt = 0, W = 0, H = 0, dpr = 1, pw = 0, ph = 0, key = "", ready = false, built = false, gone = false, L: Letter[] = [];
  const waiting: Array<() => void> = [];

  atlas.decoding = "async";
  atlas.onload = () => { artAt = performance.now(); if (still) { art = 1; paint(0, 0, 0); } };
  atlas.src = "/experience/contact/letters.webp";

  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  Promise.race([Promise.all([`700 100px ${fonts.display}`, `600 20px ${fonts.display}`, `40px ${fonts.script}`].map(f => document.fonts.load(f))), wait(2500)])
    .catch(() => {})
    .then(() => { ready = true; build(); });

  const at = (k: Layer) => { const g = k.g; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.shadowColor = "transparent"; return g; };
  const wipe = (k: Layer) => { k.g.setTransform(1, 0, 0, 1, 0, 0); k.g.clearRect(0, 0, pw, ph); return at(k); };
  const blit = (g: Ctx, src: Layer, shadow?: Partial<Ctx>) => {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (shadow) Object.assign(g, shadow);
    g.drawImage(src.c, 0, 0); g.restore();
  };
  const tint = (k: Layer, paintWith: string | CanvasGradient) => { const g = k.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = paintWith; g.fillRect(0, 0, pw, ph); g.globalCompositeOperation = "source-over"; };

  function build() {
    if (gone || !ready || !W) return;
    pw = Math.round(W * dpr); ph = Math.round(H * dpr);
    for (const k of [base, fill, top, mask, tmp]) { k.c.width = pw; k.c.height = ph; }
    canvas.width = pw; canvas.height = ph;

    const land = W > H;
    const b = Math.max(8, Math.round(Math.min(W, H) * .036));
    const ix = b, iy = b, iw = W - b * 2, ih = H - b * 2, ir = Math.max(3, b * .3);

    /* where the letters sit */
    const gm = wipe(mask);
    const rows = land ? ["WESTCOSE"] : ["WEST", "COSE"], n = rows.length;
    gm.font = `700 100px ${fonts.display}`;
    const cap = (gm.measureText("H").actualBoundingBoxAscent || 80) / 100;
    const adv = (ch: string) => gm.measureText(ch).width / 100;
    const track = land ? .035 : .05, depth = .085, gap = .2;
    const rowW = (s: string) => [...s].reduce((a, ch) => a + adv(ch), 0) + track * (s.length - 1);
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
    const font = `700 ${f}px ${fonts.display}`, ow = f * .07;
    const glyphs = (g: Ctx, draw: (g: Ctx, l: Letter) => void) => {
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
    ([[0, "#120d2b"], [.3, "#33184a"], [.54, "#82284d"], [.72, "#d9473a"], [.87, "#ff7d33"], [1, "#ffb65c"]] as Stop[]).forEach(([o, c]) => sky.addColorStop(o, c));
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
    ([[0, "#fff3b8"], [.42, "#ffc25a"], [.78, "#ff6a2b"], [1, "#e8411f"]] as Stop[]).forEach(([o, c]) => sun.addColorStop(o, c));
    gs.fillStyle = sun; gs.beginPath(); gs.arc(scx, scy, sr, 0, 7); gs.fill();
    gs.globalCompositeOperation = "destination-out";
    for (let y = scy - sr * .12, k = 0; y < hz; k++) { const th = 1.1 + k * 1.05; gs.fillRect(scx - sr, y, sr * 2, th); y += th + Math.max(3, 10 - k); }
    blit(g, fill);
    g.fillStyle = "rgba(18,6,26,.2)";
    for (let y = iy + 2; y < hz; y += 4.5) g.fillRect(ix, y, iw, .9);
    const ridge = (amp: number, seed: number, color: string, step: number) => {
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
    gp.font = `600 100px ${fonts.display}`;
    const spacing = .2, labelW = [...label].reduce((a, ch) => a + gp.measureText(ch).width / 100, 0) + spacing * (label.length - 1);
    const bf = Math.min(iw * .78 / labelW, land ? ih * .06 : iw * .056);
    const bandH = bf * 2.1, bandW = labelW * bf + bf * 2.4;
    const bcy = Math.min(blockBottom + bandH * .32, iy + ih - bandH * .95);
    ribbon(gp, label, W / 2, bcy, bf, bandW, bandH, spacing);

    const gfS = Math.min(land ? ih * .17 : iw * .18, (land ? iw * .42 : iw * .8) / ((gp.font = "100px Script", gp.measureText("Greetings from").width) / 100));
    gp.save();
    gp.translate(ix + iw * (land ? .04 : .05), blockTop - gfS * (land ? .12 : .02));
    gp.rotate(rad(-7));
    gp.font = `${gfS}px ${fonts.script}`; gp.lineJoin = "round";
    Object.assign(gp, { shadowColor: "rgba(15,4,0,.55)", shadowOffsetX: 2 * dpr, shadowOffsetY: 4 * dpr, shadowBlur: 6 * dpr });
    gp.lineWidth = gfS * .14; gp.strokeStyle = "#2a0e06"; gp.strokeText("Greetings from", 0, 0);
    gp.shadowColor = "transparent";
    const sg = gp.createLinearGradient(0, -gfS * .7, 0, 0);
    sg.addColorStop(0, "#fffaf0"); sg.addColorStop(1, "#ffe1a8");
    gp.fillStyle = sg; gp.fillText("Greetings from", 0, 0);
    gp.restore();

    gp.fillStyle = gp.createPattern(linen(), "repeat")!; gp.globalAlpha = .8; gp.fillRect(0, 0, W, H); gp.globalAlpha = 1;

    built = true;
    paint(lastT, 0, 0);
    while (waiting.length) waiting.shift()!();
  }

  function ribbon(g: Ctx, text: string, cx: number, cy: number, fs: number, bw: number, bh: number, spacing: number) {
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
    g.font = `600 ${fs}px ${fonts.display}`; g.textBaseline = "middle"; g.fillStyle = "#fff4dc";
    const widths = [...text].map(ch => g.measureText(ch).width), tw = widths.reduce((a, w) => a + w, 0) + spacing * fs * (text.length - 1);
    let x = cx - tw / 2;
    [...text].forEach((ch, k) => { g.fillText(ch, x, cy + fs * .05); x += widths[k] + spacing * fs; });
    g.restore();
  }

  let lastT = 0;
  function paint(t: number, px: number, py: number) {
    if (!built || gone) return;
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

  function size(w: number, h: number) {
    const d = Math.min(2, devicePixelRatio || 1), k = `${w}x${h}@${d}`;
    if (k === key) return;
    key = k; W = w; H = h; dpr = d; build();
  }

  return { size, paint, built: () => built, fading: () => artAt > 0 && art < 1, then: (fn: () => void) => { if (built) fn(); else waiting.push(fn); }, dispose: () => { gone = true; atlas.onload = null; } };
}

/**
 * The valley at dusk, behind the card: the last light on the hills, a power line running out
 * to the sun, palms at the edges. The pumpjacks are separate so they can keep nodding.
 */
export function paintDusk(canvas: HTMLCanvasElement, W: number, H: number, horizon: number, sunX: number) {
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const g = canvas.getContext("2d")!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const u = Math.min(1, W / 1200) * .5 + .5, r = rng(23);

  const sky = g.createLinearGradient(0, 0, 0, horizon);
  ([[0, "#0b0b0d"], [.42, "#120d1c"], [.68, "#2a1330"], [.85, "#5a1f35"], [.95, "#a63d2c"], [1, "#e0672c"]] as Stop[]).forEach(([o, c]) => sky.addColorStop(o, c));
  g.fillStyle = sky; g.fillRect(0, 0, W, horizon + 1);
  for (let k = 0; k < 90; k++) {
    const y = Math.pow(r(), 1.5) * horizon * .66, s = r();
    g.fillStyle = `rgba(255,238,214,${(.12 + s * .5) * (1 - y / horizon)})`;
    g.beginPath(); g.arc(r() * W, y, .4 + s * .9, 0, 7); g.fill();
  }

  const R = Math.min(W * .34, 300) * u;
  const glow = g.createRadialGradient(sunX, horizon, R * .2, sunX, horizon, R * 3.4);
  glow.addColorStop(0, "rgba(255,150,70,.62)"); glow.addColorStop(.35, "rgba(240,90,40,.24)"); glow.addColorStop(1, "rgba(200,60,40,0)");
  g.fillStyle = glow; g.fillRect(0, 0, W, horizon);
  const sun = g.createLinearGradient(0, horizon - R, 0, horizon);
  ([[0, "#ffd98a"], [.5, "#ff9a45"], [1, "#f1501f"]] as Stop[]).forEach(([o, c]) => sun.addColorStop(o, c));
  g.save();
  g.beginPath(); g.rect(0, 0, W, horizon); g.clip();
  g.fillStyle = sun; g.beginPath(); g.arc(sunX, horizon + R * .1, R, 0, 7); g.fill();
  g.clip();
  // the printed bands across the sun, in the sky's own color
  for (let y = horizon - R * .52, k = 0; y < horizon; k++) {
    g.fillStyle = `rgba(120,38,44,${.5 + k * .04})`;
    g.fillRect(sunX - R, y, R * 2, 1.4 + k * 1.1);
    y += Math.max(6, 20 - k * 1.6) * u + 1.4 + k * 1.1;
  }
  g.restore();

  const ridge = (amp: number, seed: number, color: string, step: number) => {
    const q = rng(seed);
    g.fillStyle = color; g.beginPath(); g.moveTo(0, horizon + 2); g.lineTo(0, horizon - amp * q());
    for (let x = 0; x < W;) { x += step * (.5 + q()); g.lineTo(x, horizon - amp * (.2 + q() * .8)); }
    g.lineTo(W, horizon + 2); g.closePath(); g.fill();
  };
  ridge(58 * u, 5, "rgba(74,24,48,.92)", 120 * u);
  ridge(26 * u, 14, "#22101c", 70 * u);

  const land = g.createLinearGradient(0, horizon, 0, horizon + 170);
  ([[0, "#1c0d12"], [.3, "#120a0c"], [1, "#0c0c0b"]] as Stop[]).forEach(([o, c]) => land.addColorStop(o, c));
  g.fillStyle = land; g.fillRect(0, horizon, W, H - horizon);
  const rim = g.createLinearGradient(sunX - R * 2.6, 0, sunX + R * 2.6, 0);
  rim.addColorStop(0, "rgba(255,130,60,0)"); rim.addColorStop(.5, "rgba(255,160,90,.8)"); rim.addColorStop(1, "rgba(255,130,60,0)");
  g.fillStyle = rim; g.fillRect(0, horizon, W, 1.2);

  // the power line, each pole further off than the last
  g.strokeStyle = g.fillStyle = "#0a0607";
  const poles = [0, .3, .52, .68, .8, .88].map((t) => ({
    x: W * -.02 + (sunX - R * .3 - W * -.02) * t, y: horizon + 40 * u * (1 - t), h: 250 * u * Math.pow(1 - t, 1.25) + 12,
  }));
  poles.forEach((p, i) => {
    g.lineWidth = Math.max(1, p.h * .022);
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, p.y - p.h);
    for (const [at, w] of [[.96, .2], [.87, .15]]) { g.moveTo(p.x - p.h * w, p.y - p.h * at); g.lineTo(p.x + p.h * w, p.y - p.h * at); }
    g.stroke();
    const next = poles[i + 1];
    if (!next) return;
    g.lineWidth = Math.max(.5, p.h * .005);
    for (const side of [-.18, .02, .18]) {
      const x0 = p.x + p.h * side, y0 = p.y - p.h * .97, x1 = next.x + next.h * side, y1 = next.y - next.h * .97;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + p.h * .1, x1, y1); g.stroke();
    }
  });
  palm(g, W * .965, horizon + 34 * u, 250 * u, -22 * u);
  palm(g, W * .905, horizon + 26 * u, 170 * u, 14 * u);
}
