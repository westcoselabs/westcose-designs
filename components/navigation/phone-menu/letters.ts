/** Exact squared distances along one row or column (Felzenszwalb and Huttenlocher). */
function transform(
  g: Float64Array, offset: number, stride: number, n: number,
  f: Float64Array, v: Uint16Array, z: Float64Array,
) {
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  f[0] = g[offset];
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    f[q] = g[offset + q * stride];
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  for (let q = 0, k = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k], d = q - r;
    g[offset + q * stride] = f[r] + d * d;
  }
}

export type Letters = { distances: Float32Array; width: number; height: number; pad: number; w: number; h: number };

/** A word's letters exactly where the page sets them, as signed distances in CSS pixels, so they can be pressed into metal. */
export function castLetters(word: HTMLElement): Letters | null {
  const at = word.getBoundingClientRect(), style = getComputedStyle(word), size = parseFloat(style.fontSize);
  const pad = size * 0.32, w = at.width + pad * 2, h = at.height + pad * 2;
  const scale = Math.min(2, Math.max(1.5, devicePixelRatio || 1));
  const canvas = document.createElement("canvas"), pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen || !at.width) return null;
  const W = (canvas.width = Math.round(w * scale)), H = (canvas.height = Math.round(h * scale));
  pen.scale(W / w, H / h);
  pen.fillStyle = "#fff";
  pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const rise = pen.measureText("H").fontBoundingBoxAscent, range = document.createRange();
  const walk = document.createTreeWalker(word, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null)
    for (let i = 0; i < node.data.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      if (box.width) pen.fillText(node.data[i].toUpperCase(), box.left - at.left + pad, box.top - at.top + pad + rise);
    }

  const N = W * H, M = Math.max(W, H) + 1, pixels = pen.getImageData(0, 0, W, H).data;
  const outside = new Float64Array(N), inside = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const a = pixels[i * 4 + 3] / 255, d = 0.5 - a;
    if (a >= 1) inside[i] = 1e20;
    else if (a <= 0) outside[i] = 1e20;
    else {
      outside[i] = d > 0 ? d * d : 0;
      inside[i] = d < 0 ? d * d : 0;
    }
  }
  const f = new Float64Array(M), v = new Uint16Array(M), z = new Float64Array(M + 1);
  for (const g of [outside, inside]) {
    for (let x = 0; x < W; x++) transform(g, x, W, H, f, v, z);
    for (let y = 0; y < H; y++) transform(g, y * W, 1, W, f, v, z);
  }
  const distances = new Float32Array(N);
  for (let i = 0; i < N; i++) distances[i] = (Math.sqrt(inside[i]) - Math.sqrt(outside[i])) / scale;
  return { distances, width: W, height: H, pad, w, h };
}
