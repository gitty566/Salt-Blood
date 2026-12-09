// Seeded, serializable RNG (sfc32). The whole state is four uint32s, so it lives
// inside the save and a reloaded game continues the exact same random stream.

function hashSeed(seed) {
  // xmur3: turns any string/number into 4 well-mixed uint32 seeds
  const str = String(seed);
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const out = [];
  for (let i = 0; i < 4; i++) {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    out.push(h >>> 0);
  }
  return out;
}

export class Rng {
  /** @param {string|number|number[]} seedOrState */
  constructor(seedOrState = Date.now()) {
    this.s = Array.isArray(seedOrState) ? seedOrState.map((x) => x >>> 0) : hashSeed(seedOrState);
    if (!Array.isArray(seedOrState)) for (let i = 0; i < 12; i++) this.next(); // warm up
  }
  /** float in [0,1) */
  next() {
    let [a, b, c, d] = this.s;
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    this.s = [a >>> 0, b >>> 0, c >>> 0, d >>> 0];
    return (t >>> 0) / 4294967296;
  }
  /** integer in [lo, hi] inclusive */
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  range(lo, hi) { return lo + this.next() * (hi - lo); }
  chance(p) { return this.next() < p; }
  pick(arr) { return arr.length ? arr[Math.floor(this.next() * arr.length)] : undefined; }
  /** weighted pick: items is [[value, weight], ...] or objects with .w via getW */
  wpick(items, getW = (x) => x[1], getV = (x) => x[0]) {
    let total = 0;
    for (const it of items) total += Math.max(0, getW(it));
    if (total <= 0) return undefined;
    let r = this.next() * total;
    for (const it of items) {
      r -= Math.max(0, getW(it));
      if (r < 0) return getV(it);
    }
    return getV(items[items.length - 1]);
  }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  /** d20 + bonus vs dc. Returns { ok, roll, total, margin, crit } */
  check(bonus, dc) {
    const roll = this.int(1, 20);
    const total = roll + bonus;
    return { ok: roll === 20 || (roll !== 1 && total >= dc), roll, total, margin: total - dc, crit: roll === 20 ? 1 : roll === 1 ? -1 : 0 };
  }
  /** normal-ish value via sum of 3 uniforms, mean m, spread s */
  gauss(m = 0, s = 1) { return m + s * ((this.next() + this.next() + this.next()) - 1.5) * 1.414; }
  /** independent child stream (e.g. for world generation) without disturbing this one much */
  fork(label = "") { return new Rng(`${this.s.join(".")}:${label}:${this.next()}`); }
  get state() { return this.s.slice(); }
}
