// Rasterize the approved layer exports into the two reveal textures used by Ink Flow.
// Stroke arrival follows connected ink. Flat color spreads from the center of each bounded region.
self.onmessage = ({ data: { width, height, line, character } }) => {
  const count = width * height;
  const queue = new Int32Array(count);
  const ink = new Uint8Array(count);
  const white = new Uint8Array(count);
  const flat = new Uint8Array(count);
  const timing = new Uint8ClampedArray(count * 4);
  const colors = new Uint8ClampedArray(count * 4);
  const luminance = (pixels, p) =>
    0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2];
  for (let i = 0; i < count; i++) {
    const p = i * 4;
    ink[i] = luminance(line, p) < 140;
    white[i] = Math.min(character[p], character[p + 1], character[p + 2]) > 219;
    timing[p] = timing[p + 1] = 255;
    timing[p + 2] =
      luminance(character, p) < 77
        ? Math.min(255, (255 - luminance(character, p)) * 1.2)
        : 0;
  }

  // A four-connected flood removes just the white paper touching the edge.
  let tail = 0;
  function paper(i) {
    if (white[i] === 1) {
      white[i] = 2;
      queue[tail++] = i;
    }
  }
  for (let x = 0; x < width; x++) {
    paper(x);
    paper(count - width + x);
  }
  for (let y = 0; y < height; y++) {
    paper(y * width);
    paper((y + 1) * width - 1);
  }
  function neighbors(i, visit, diagonal = false) {
    const x = i % width;
    if (x) visit(i - 1);
    if (x + 1 < width) visit(i + 1);
    if (i >= width) {
      visit(i - width);
      if (diagonal && x) visit(i - width - 1);
      if (diagonal && x + 1 < width) visit(i - width + 1);
    }
    if (i < count - width) {
      visit(i + width);
      if (diagonal && x) visit(i + width - 1);
      if (diagonal && x + 1 < width) visit(i + width + 1);
    }
  }
  for (let head = 0; head < tail; head++) neighbors(queue[head], paper);
  for (let i = 0; i < count; i++) {
    timing[i * 4 + 3] = white[i] === 2 ? 0 : 255;
    flat[i] = white[i] !== 2 && !ink[i] && !timing[i * 4 + 2];
  }

  function reveal(mask, channel) {
    const groups = new Int32Array(count).fill(-1);
    const distance = new Uint32Array(count);
    const regions = [];
    for (let first = 0; first < count; first++) {
      if (!mask[first] || groups[first] !== -1) continue;
      const id = regions.length;
      let n = 1,
        sx = 0,
        sy = 0,
        red = 0,
        green = 0,
        blue = 0;
      queue[0] = first;
      groups[first] = id;
      for (let j = 0; j < n; j++) {
        const i = queue[j],
          p = i * 4;
        sx += i % width;
        sy += Math.floor(i / width);
        red += character[p];
        green += character[p + 1];
        blue += character[p + 2];
        neighbors(
          i,
          (next) => {
            if (mask[next] && groups[next] === -1) {
              groups[next] = id;
              queue[n++] = next;
              distance[next] = distance[i] + 1;
            }
          },
          channel === 0,
        );
      }
      if (channel === 1) {
        const cx = sx / n,
          cy = sy / n;
        let min = Infinity,
          seed = first;
        for (let j = 0; j < n; j++) {
          const i = queue[j],
            d = ((i % width) - cx) ** 2 + (Math.floor(i / width) - cy) ** 2;
          if (d < min) {
            min = d;
            seed = i;
          }
          distance[i] = 0;
          colors.set([red / n, green / n, blue / n, 255], i * 4);
        }
        let end = 1;
        queue[0] = seed;
        distance[seed] = 1;
        for (let j = 0; j < end; j++) {
          const i = queue[j];
          neighbors(i, (next) => {
            if (groups[next] === id && !distance[next]) {
              distance[next] = distance[i] + 1;
              queue[end++] = next;
            }
          });
        }
      }
      regions.push({ id, n, max: Math.max(1, distance[queue[n - 1]]) });
    }
    regions.sort((a, b) => b.n - a.n);
    const ranks = new Int32Array(regions.length);
    const longest = regions.reduce((mx, r) => Math.max(mx, r.max), 1);
    regions.forEach((r, k) => {
      ranks[r.id] = k;
    });
    let high = 1;
    for (let i = 0; i < count; i++)
      if (mask[i]) {
        const rank = ranks[groups[i]] / Math.max(1, regions.length - 1);
        const arrival = Math.round(
          1 + 252 * (0.6 * Math.sqrt(rank) + (0.4 * distance[i]) / longest),
        );
        timing[i * 4 + channel] = arrival;
        high = Math.max(high, arrival);
      }
    for (let i = 0; i < count; i++)
      if (mask[i])
        timing[i * 4 + channel] = Math.round(
          (timing[i * 4 + channel] * 252) / high,
        );
  }
  reveal(ink, 0);
  reveal(flat, 1);
  self.postMessage({ timing, colors, width, height }, [
    timing.buffer,
    colors.buffer,
  ]);
};
