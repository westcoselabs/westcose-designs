export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Rises past its mark and settles back, like an app opening. */
export const backOut = (t: number) => (t >= 1 ? 1 : 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2);

export class Spring {
  v: number;
  to: number;
  private s = 0;
  constructor(v: number, private k: number, private c: number) {
    this.v = this.to = v;
  }
  set(v: number) {
    this.v = this.to = v;
    this.s = 0;
  }
  step(dt: number) {
    if (this.still) return;
    for (let n = Math.ceil(dt / 0.006), h = dt / n; n > 0; n--) {
      this.s += ((this.to - this.v) * this.k - this.s * this.c) * h;
      this.v += this.s * h;
    }
    if (Math.abs(this.v - this.to) < 0.0006 && Math.abs(this.s) < 0.006) this.set(this.to);
  }
  get still() {
    return this.s === 0 && this.v === this.to;
  }
}

/** The same curve as CSS cubic-bezier(). */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const at = (a: number, b: number, t: number) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 7; i++) {
      const slope = (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;
      if (Math.abs(slope) < 1e-4) break;
      t = clamp(t - (at(x1, x2, t) - x) / slope);
    }
    return at(y1, y2, t);
  };
};
