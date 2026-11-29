import {
  Rational
} from "./chunk-mzfj4et8.js";

// ../shelf/discrete/src/counting.js
class DiscreteError2 extends Error {
  constructor(code, message) {
    super(message);
    this.name = "DiscreteError";
    this.code = code;
  }
}
var refuse2 = (code, message) => {
  throw new DiscreteError2(code, message);
};
function whole(x, what = "argument") {
  if (typeof x === "bigint")
    return x;
  if (typeof x === "number" && Number.isInteger(x))
    return BigInt(x);
  if (typeof x === "string" && /^\s*-?\d+\s*$/.test(x))
    return BigInt(x.trim());
  if (x && typeof x.numerator === "bigint" && x.denominator === 1n)
    return x.numerator;
  throw new TypeError(`${what} must be a whole number, not ${typeof x === "string" ? JSON.stringify(x) : String(x)}`);
}
function natural(x, what = "argument") {
  const n = whole(x, what);
  if (n < 0n)
    throw new RangeError(`${what} must not be negative: ${n}`);
  return n;
}
function size(x, what = "argument", max = 1e5) {
  const n = natural(x, what);
  if (n > BigInt(max))
    refuse2("too-large", `${what} = ${n} is too large here (the limit is ${max})`);
  return Number(n);
}
var factCache = [1n];
function factorial2(n) {
  const m = size(n, "n");
  for (let i = factCache.length;i <= m; i++)
    factCache.push(factCache[i - 1] * BigInt(i));
  return factCache[m];
}
function doubleFactorial2(n) {
  let m = natural(n, "n");
  let out = 1n;
  for (;m > 1n; m -= 2n)
    out *= m;
  return out;
}
function fallingFactorial2(n, k) {
  let m = whole(n, "n");
  const j = size(k, "k");
  let out = 1n;
  for (let i = 0;i < j; i++, m -= 1n)
    out *= m;
  return out;
}
function risingFactorial2(n, k) {
  let m = whole(n, "n");
  const j = size(k, "k");
  let out = 1n;
  for (let i = 0;i < j; i++, m += 1n)
    out *= m;
  return out;
}
function binomial3(n, k) {
  const m = whole(n, "n");
  let j = whole(k, "k");
  if (j < 0n)
    return 0n;
  if (m < 0n)
    return (j % 2n ? -1n : 1n) * binomial3(j - m - 1n, j);
  if (j > m)
    return 0n;
  if (j > m - j)
    j = m - j;
  let out = 1n;
  for (let i = 1n;i <= j; i++)
    out = out * (m - j + i) / i;
  return out;
}
function multinomial2(...ks) {
  const parts = (ks.length === 1 && Array.isArray(ks[0]) ? ks[0] : ks).map((k) => natural(k, "each part"));
  let total = 0n;
  let out = 1n;
  for (const k of parts) {
    total += k;
    out *= binomial3(total, k);
  }
  return out;
}
function multichoose2(n, k) {
  const m = natural(n, "n");
  const j = natural(k, "k");
  if (m === 0n)
    return j === 0n ? 1n : 0n;
  return binomial3(m + j - 1n, j);
}
var rowCache = { s2: [[1n]], s1: [[1n]] };
function stirlingRow(kind, n) {
  const rows = rowCache[kind];
  for (let i = rows.length;i <= n; i++) {
    const prev = rows[i - 1];
    const row = Array(i + 1).fill(0n);
    for (let k = 1;k <= i; k++)
      row[k] = (prev[k - 1] ?? 0n) + (kind === "s2" ? BigInt(k) : BigInt(i - 1)) * (prev[k] ?? 0n);
    rows.push(row);
  }
  return rows[n];
}
function stirling22(n, k) {
  const m = size(n, "n", 3000);
  const j = whole(k, "k");
  return j < 0n || j > BigInt(m) ? 0n : stirlingRow("s2", m)[Number(j)];
}
function stirling12(n, k, { signed = false } = {}) {
  const m = size(n, "n", 3000);
  const j = whole(k, "k");
  if (j < 0n || j > BigInt(m))
    return 0n;
  const v = stirlingRow("s1", m)[Number(j)];
  return signed && (m - Number(j)) % 2 ? -v : v;
}
function bell2(n) {
  const m = size(n, "n", 3000);
  return stirlingRow("s2", m).reduce((a, b) => a + b, 0n);
}
function surjections2(n, k) {
  const j = size(k, "k", 3000);
  return factorial2(j) * stirling22(n, j);
}
function catalan2(n) {
  const m = natural(n, "n");
  return binomial3(2n * m, m) / (m + 1n);
}
function fibonacci2(n) {
  const m = whole(n, "n");
  if (m < 0n)
    return (-m % 2n ? 1n : -1n) * fibonacci2(-m);
  let a = 0n;
  let b = 1n;
  for (const bit of m.toString(2)) {
    const c = a * (2n * b - a);
    const d = a * a + b * b;
    [a, b] = bit === "1" ? [d, c + d] : [c, d];
  }
  return a;
}
function lucas2(n) {
  const m = whole(n, "n");
  return fibonacci2(m - 1n) + fibonacci2(m + 1n);
}
function derangements2(n) {
  const m = size(n, "n");
  let a = 1n;
  let b = 0n;
  if (m === 0)
    return a;
  for (let i = 2;i <= m; i++)
    [a, b] = [b, BigInt(i - 1) * (a + b)];
  return b;
}
function eulerian2(n, k) {
  const m = size(n, "n", 3000);
  const j = whole(k, "k");
  if (m === 0)
    return j === 0n ? 1n : 0n;
  if (j < 0n || j >= BigInt(m))
    return 0n;
  let row = [1n];
  for (let i = 2;i <= m; i++) {
    const next = Array(i).fill(0n);
    for (let t = 0;t < i; t++)
      next[t] = BigInt(t + 1) * (row[t] ?? 0n) + BigInt(i - t) * (row[t - 1] ?? 0n);
    row = next;
  }
  return row[Number(j)];
}
var partCache = new Map;
function partsBounded(n, k, m) {
  if (k === 0)
    return n === 0 ? 1n : 0n;
  if (n < k || m < 1 || n > k * m)
    return 0n;
  if (m > n - k + 1)
    m = n - k + 1;
  if (k === 1)
    return 1n;
  const key = `${n},${k},${m}`;
  let v = partCache.get(key);
  if (v !== undefined)
    return v;
  v = 0n;
  for (let f = m;f * k >= n; f--)
    v += partsBounded(n - f, k - 1, f);
  if (partCache.size > 400000)
    partCache.clear();
  partCache.set(key, v);
  return v;
}
var pCache = [1n];
function partitionCount2(n, k) {
  if (k !== undefined) {
    const m = size(n, "n", 2000);
    const j = whole(k, "k");
    return j < 0n || j > BigInt(m) ? 0n : partsBounded(m, Number(j), m);
  }
  const m = size(n, "n", 20000);
  for (let i = pCache.length;i <= m; i++) {
    let s = 0n;
    for (let j = 1;; j++) {
      const g1 = j * (3 * j - 1) / 2;
      if (g1 > i)
        break;
      const g2 = j * (3 * j + 1) / 2;
      const t = pCache[i - g1] + (g2 <= i ? pCache[i - g2] : 0n);
      s += j % 2 ? t : -t;
    }
    pCache.push(s);
  }
  return pCache[m];
}
function compositionCount2(n, k) {
  const m = natural(n, "n");
  if (k === undefined)
    return m === 0n ? 1n : 1n << m - 1n;
  const j = whole(k, "k");
  if (m === 0n)
    return j === 0n ? 1n : 0n;
  return binomial3(m - 1n, j - 1n);
}
function pascalRow2(n) {
  const m = size(n, "n", 5000);
  const row = [1n];
  for (let k = 1;k <= m; k++)
    row.push(row[k - 1] * BigInt(m - k + 1) / BigInt(k));
  return row;
}
function inclusionExclusion2(sets, { universe } = {}) {
  const list = sets.map((s) => s instanceof Set ? s : new Set(s));
  const m = list.length;
  if (m > 20)
    refuse2("too-large", "inclusion and exclusion over more than 20 sets has over a million terms; use sieve() with a formula for the intersections");
  const sums = Array(m).fill(0n);
  const counts = Array(m).fill(0n);
  const walk = (start, chosen, inter) => {
    for (let i = start;i < m; i++) {
      const next = [];
      for (const x of inter ?? list[i])
        if (list[i].has(x))
          next.push(x);
      sums[chosen] += BigInt(next.length);
      counts[chosen] += 1n;
      if (next.length)
        walk(i + 1, chosen + 1, next);
      else {
        for (let extra = 1;extra <= m - i - 1; extra++)
          counts[chosen + extra] += binomial3(m - i - 1, extra);
      }
    }
  };
  walk(0, 0, null);
  const terms = sums.map((sum, j) => ({ size: j + 1, sign: j % 2 ? -1 : 1, sum, count: counts[j] }));
  const union = terms.reduce((s, t) => s + BigInt(t.sign) * t.sum, 0n);
  const out = { union, terms };
  if (universe !== undefined) {
    const total = typeof universe === "number" || typeof universe === "bigint" ? natural(universe, "universe") : BigInt(universe instanceof Set ? universe.size : universe.length);
    out.none = total - union;
  }
  return out;
}
function sieve2(m, sizeOf) {
  const count = size(m, "the number of properties", 1e4);
  const terms = [];
  let none = 0n;
  for (let k = 0;k <= count; k++) {
    const each = whole(sizeOf(k), "sizeOf(k)");
    const sum = binomial3(count, k) * each;
    terms.push({ size: k, sign: k % 2 ? -1 : 1, each, choices: binomial3(count, k), sum });
    none += k % 2 ? -sum : sum;
  }
  const all = terms[0].sum;
  return { all, none, union: all - none, terms };
}
function pigeonhole2(items, holes) {
  const n = natural(items, "items");
  const h = natural(holes, "holes");
  if (h === 0n)
    throw new RangeError("there must be at least one hole");
  const atLeast = (n + h - 1n) / h;
  return { atLeast, atMost: n / h, forced: atLeast >= 2n, statement: `${n} items in ${h} boxes: some box holds at least ${atLeast}` };
}
function collision2(items, key = (x) => x) {
  const seen = new Map;
  let i = 0;
  for (const item of items) {
    const k = key(item);
    const id = typeof k === "object" && k !== null ? JSON.stringify(k, (_, v) => typeof v === "bigint" ? `${v}n` : v) : k;
    if (seen.has(id)) {
      const first = seen.get(id);
      return { key: k, items: [first.item, item], indices: [first.i, i] };
    }
    seen.set(id, { item, i });
    i++;
  }
  return null;
}
// ../shelf/discrete/src/random.js
var rotl = (x, k) => (x << k | x >>> 32 - k) >>> 0;
function seedWords(seed) {
  let bytes;
  if (typeof seed === "string")
    bytes = new TextEncoder().encode(seed);
  else {
    let n = whole(seed, "the seed");
    const neg = n < 0n;
    if (neg)
      n = -n;
    const out = [neg ? 1 : 0];
    do {
      out.push(Number(n & 0xffn));
      n >>= 8n;
    } while (n > 0n);
    bytes = Uint8Array.from(out);
  }
  let h = 2166136261;
  for (const b of bytes)
    h = Math.imul(h ^ b, 16777619) >>> 0;
  h = (h ^ bytes.length) >>> 0;
  const words = [];
  for (let i = 0;i < 4; i++) {
    h = h + 2654435769 >>> 0;
    let z = h;
    z = Math.imul(z ^ z >>> 16, 2246822507) >>> 0;
    z = Math.imul(z ^ z >>> 13, 3266489909) >>> 0;
    words.push((z ^ z >>> 16) >>> 0);
  }
  if (words.every((w) => w === 0))
    words[0] = 1;
  return words;
}
var asFraction = (p) => {
  if (p instanceof Rational)
    return p;
  if (typeof p === "bigint")
    return new Rational(p);
  if (typeof p === "number")
    return new Rational(String(p));
  if (typeof p === "string")
    return new Rational(p.trim());
  if (p && typeof p.numerator === "bigint")
    return new Rational(p.numerator, p.denominator);
  throw new TypeError(`cannot read ${p} as a fraction`);
};

class Random2 {
  #s;
  constructor(seed = 0) {
    this.#s = Array.isArray(seed) && seed.length === 4 ? seed.map((w) => w >>> 0) : seedWords(seed);
    if (this.#s.every((w) => w === 0))
      throw new RangeError("the state must not be all zeros");
  }
  u32() {
    const s = this.#s;
    const result = Math.imul(rotl(Math.imul(s[1], 5) >>> 0, 7), 9) >>> 0;
    const t = s[1] << 9 >>> 0;
    s[2] = (s[2] ^ s[0]) >>> 0;
    s[3] = (s[3] ^ s[1]) >>> 0;
    s[1] = (s[1] ^ s[2]) >>> 0;
    s[0] = (s[0] ^ s[3]) >>> 0;
    s[2] = (s[2] ^ t) >>> 0;
    s[3] = rotl(s[3], 11);
    return result;
  }
  bits(k) {
    let out = 0n;
    let left = k;
    while (left >= 32) {
      out = out << 32n | BigInt(this.u32());
      left -= 32;
    }
    if (left > 0)
      out = out << BigInt(left) | BigInt(this.u32() >>> 32 - left);
    return out;
  }
  int(n) {
    const big = typeof n === "bigint";
    const m = natural(n, "n");
    if (m === 0n)
      throw new RangeError("int(n) needs n ≥ 1");
    if (!big && m <= 0x100000000n) {
      const mm = Number(m);
      const limit = 4294967296 - 4294967296 % mm;
      for (;; ) {
        const r = this.u32();
        if (r < limit)
          return r % mm;
      }
    }
    const k = (m - 1n).toString(2).length;
    for (;; ) {
      const r = this.bits(m === 1n ? 0 : k);
      if (r < m)
        return big ? r : Number(r);
    }
  }
  between(lo, hi) {
    const a = whole(lo, "lo");
    const b = whole(hi, "hi");
    if (b < a)
      throw new RangeError("between(lo, hi) needs lo ≤ hi");
    const r = a + this.int(b - a + 1n);
    return typeof lo === "bigint" || typeof hi === "bigint" ? r : Number(r);
  }
  bool(p = "1/2") {
    const q = asFraction(p);
    if (q.numerator < 0n || q.numerator > q.denominator)
      throw new RangeError("a probability lies between 0 and 1");
    return this.int(q.denominator) < q.numerator;
  }
  rational(denominator = 1n << 53n) {
    const d = natural(denominator, "the denominator");
    return new Rational(this.int(d), d);
  }
  float() {
    return Number(this.bits(53)) / 2 ** 53;
  }
  pick(items) {
    if (!items.length)
      throw new RangeError("cannot pick from nothing");
    return items[this.int(items.length)];
  }
  shuffle(items) {
    const a = [...items];
    for (let i = a.length - 1;i > 0; i--) {
      const j = this.int(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  sample(items, k) {
    const a = [...items];
    if (k > a.length)
      throw new RangeError(`cannot take ${k} distinct elements from ${a.length}`);
    for (let i = 0;i < k; i++) {
      const j = i + this.int(a.length - i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, k);
  }
  weightedIndex(weights) {
    const ws = weights.map(asFraction);
    if (ws.some((w) => w.numerator < 0n))
      throw new RangeError("weights must not be negative");
    const den = ws.reduce((l, w) => l * w.denominator / gcd(l, w.denominator), 1n);
    const ints = ws.map((w) => w.numerator * den / w.denominator);
    const total = ints.reduce((a, b) => a + b, 0n);
    if (total === 0n)
      throw new RangeError("the weights are all zero");
    let r = this.int(total);
    for (let i = 0;i < ints.length; i++) {
      if (r < ints[i])
        return i;
      r -= ints[i];
    }
    throw new Error("unreachable");
  }
  weighted(items, weights) {
    if (items.length !== weights.length)
      throw new RangeError("one weight for each item");
    return items[this.weightedIndex(weights)];
  }
  fork(label = "") {
    return new Random2(`${this.#s.join(",")}/${label}`);
  }
  get state() {
    return [...this.#s];
  }
  clone() {
    return new Random2(this.state);
  }
}
var gcd = (a, b) => {
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var rng2 = (seed = 0) => new Random2(seed);

// ../shelf/discrete/src/enumerate.js
var big = (x) => BigInt(x);
function ground(spec, what = "the set") {
  if (Array.isArray(spec)) {
    const index = new Map;
    spec.forEach((x, i) => {
      if (index.has(x))
        throw new RangeError(`${what} lists ${String(x)} twice; items must be distinct`);
      index.set(x, i);
    });
    return { n: spec.length, item: (i) => spec[i], indexOf: (x) => index.has(x) ? index.get(x) : refuse2("not-in-family", `${String(x)} is not one of the items`) };
  }
  const n = size(spec, what, 1e5);
  return {
    n,
    item: (i) => i + 1,
    indexOf: (x) => {
      const v = Number(x);
      if (!Number.isInteger(v) || v < 1 || v > n)
        refuse2("not-in-family", `${String(x)} is not one of 1…${n}`);
      return v - 1;
    }
  };
}

class Family2 {
  constructor({ name, count, unrank, rank, order, iterate }) {
    this.name = name;
    this.count = count;
    this.order = order ?? "lexicographic";
    this._unrank = unrank;
    this._rank = rank;
    this._iterate = iterate;
    Object.freeze(this);
  }
  unrank(i) {
    let k = whole(i, "the rank");
    if (k < 0n)
      k += this.count;
    if (k < 0n || k >= this.count)
      throw new RangeError(`rank ${i} is outside 0…${this.count - 1n} (${this.name})`);
    return this._unrank(k);
  }
  at(i) {
    return this.unrank(i);
  }
  rank(object) {
    if (!this._rank)
      refuse2("no-rank", `${this.name} has no ranking`);
    return this._rank(object);
  }
  has(object) {
    try {
      this._rank(object);
      return true;
    } catch (e) {
      if (e instanceof DiscreteError2 || e instanceof RangeError || e instanceof TypeError)
        return false;
      throw e;
    }
  }
  random(generator) {
    if (this.count === 0n)
      throw new RangeError(`${this.name} is empty`);
    const r = generator instanceof Random2 ? generator : new Random2(generator ?? 0);
    return this._unrank(r.int(this.count));
  }
  first(n = 10) {
    return this.slice(0, n);
  }
  slice(from = 0, to = this.count) {
    let a = whole(from, "from");
    let b = whole(to, "to");
    if (a < 0n)
      a = 0n;
    if (b > this.count)
      b = this.count;
    if (b - a > 1000000n)
      refuse2("too-large", `that is ${b - a} objects; take a smaller slice`);
    const out = [];
    if (this._iterate && a === 0n) {
      for (const x of this._iterate()) {
        if (big(out.length) >= b)
          break;
        out.push(x);
      }
      return out;
    }
    for (let i = a;i < b; i++)
      out.push(this._unrank(i));
    return out;
  }
  toArray() {
    return this.slice(0n, this.count);
  }
  *[Symbol.iterator]() {
    if (this._iterate)
      yield* this._iterate();
    else
      for (let i = 0n;i < this.count; i++)
        yield this._unrank(i);
  }
  toString() {
    return `${this.name}: ${this.count} objects`;
  }
}
function permutations2(spec, k) {
  const g = ground(spec);
  const n = g.n;
  const kk = k === undefined ? n : size(k, "k");
  const count = kk > n ? 0n : factorial2(n) / factorial2(n - kk);
  const weight = (p) => factorial2(n - p - 1) / factorial2(n - kk);
  const unrank = (r) => {
    const pool = Array.from({ length: n }, (_, i) => i);
    const out = [];
    for (let p = 0;p < kk; p++) {
      const w = weight(p);
      const d = Number(r / w);
      r %= w;
      out.push(g.item(pool.splice(d, 1)[0]));
    }
    return out;
  };
  const rank = (obj) => {
    if (!Array.isArray(obj) || obj.length !== kk)
      refuse2("not-in-family", `an arrangement of ${kk} items is needed`);
    const pool = Array.from({ length: n }, (_, i) => i);
    let r = 0n;
    obj.forEach((x, p) => {
      const d = pool.indexOf(g.indexOf(x));
      if (d < 0)
        refuse2("not-in-family", `${String(x)} appears twice`);
      pool.splice(d, 1);
      r += big(d) * weight(p);
    });
    return r;
  };
  const iterate = kk !== n ? undefined : function* all() {
    const a = Array.from({ length: n }, (_, i) => i);
    for (;; ) {
      yield a.map(g.item);
      let i = n - 2;
      while (i >= 0 && a[i] > a[i + 1])
        i--;
      if (i < 0)
        return;
      let j = n - 1;
      while (a[j] < a[i])
        j--;
      [a[i], a[j]] = [a[j], a[i]];
      for (let lo = i + 1, hi = n - 1;lo < hi; lo++, hi--)
        [a[lo], a[hi]] = [a[hi], a[lo]];
    }
  };
  return new Family2({ name: kk === n ? `permutations of ${n}` : `arrangements of ${kk} out of ${n}`, count, unrank, rank, iterate });
}
function derangeCompletions(r, j) {
  let s = 0n;
  for (let i = 0;i <= j; i++) {
    const t = binomial3(j, i) * factorial2(r - i);
    s += i % 2 ? -t : t;
  }
  return s;
}
function derangements3(spec) {
  const g = ground(spec);
  const n = g.n;
  const completions = (p, used) => {
    let j = 0;
    for (let q = p + 1;q < n; q++)
      if (!used[q])
        j++;
    return derangeCompletions(n - p - 1, j);
  };
  const count = derangeCompletions(n, n);
  const unrank = (r) => {
    const used = Array(n).fill(false);
    const out = [];
    for (let p = 0;p < n; p++) {
      for (let v = 0;v < n; v++) {
        if (used[v] || v === p)
          continue;
        used[v] = true;
        const c = completions(p, used);
        if (r < c) {
          out.push(g.item(v));
          break;
        }
        r -= c;
        used[v] = false;
      }
    }
    return out;
  };
  const rank = (obj) => {
    if (!Array.isArray(obj) || obj.length !== n)
      refuse2("not-in-family", `a permutation of ${n} items is needed`);
    const used = Array(n).fill(false);
    let r = 0n;
    obj.forEach((x, p) => {
      const target = g.indexOf(x);
      if (target === p)
        refuse2("not-in-family", `${String(x)} is a fixed point`);
      if (used[target])
        refuse2("not-in-family", `${String(x)} appears twice`);
      for (let v = 0;v < target; v++) {
        if (used[v] || v === p)
          continue;
        used[v] = true;
        r += completions(p, used);
        used[v] = false;
      }
      used[target] = true;
    });
    return r;
  };
  return new Family2({ name: `derangements of ${n}`, count, unrank, rank });
}
function combinations2(spec, k) {
  const g = ground(spec);
  const n = g.n;
  const kk = size(k, "k");
  const count = binomial3(n, kk);
  const unrankIdx = (r) => {
    const out = [];
    let v = 0;
    for (let p = 0;p < kk; p++) {
      for (;; v++) {
        const c = binomial3(n - v - 1, kk - p - 1);
        if (r < c)
          break;
        r -= c;
      }
      out.push(v++);
    }
    return out;
  };
  const rankIdx = (idx) => {
    let r = 0n;
    let v = 0;
    idx.forEach((x, p) => {
      if (x < v)
        refuse2("not-in-family", "the elements of a combination are listed in increasing order, without repeats");
      for (;v < x; v++)
        r += binomial3(n - v - 1, kk - p - 1);
      v = x + 1;
    });
    return r;
  };
  const rank = (obj) => {
    if (!Array.isArray(obj) || obj.length !== kk)
      refuse2("not-in-family", `a selection of ${kk} items is needed`);
    return rankIdx(obj.map(g.indexOf));
  };
  const iterate = function* all() {
    if (kk > n)
      return;
    const a = Array.from({ length: kk }, (_, i) => i);
    for (;; ) {
      yield a.map(g.item);
      let i = kk - 1;
      while (i >= 0 && a[i] === n - kk + i)
        i--;
      if (i < 0)
        return;
      a[i]++;
      for (let j = i + 1;j < kk; j++)
        a[j] = a[j - 1] + 1;
    }
  };
  return new Family2({ name: `${kk}-element subsets of ${n}`, count, unrank: (r) => unrankIdx(r).map(g.item), rank, iterate });
}
function multisets2(spec, k) {
  const g = ground(spec);
  const n = g.n;
  const kk = size(k, "k");
  const inner = n === 0 ? null : combinations2(n + kk - 1, kk);
  const count = n === 0 ? kk === 0 ? 1n : 0n : inner.count;
  const unrank = (r) => inner ? inner._unrank(r).map((c, i) => g.item(c - 1 - i)) : [];
  const rank = (obj) => {
    if (!Array.isArray(obj) || obj.length !== kk)
      refuse2("not-in-family", `a selection of ${kk} items is needed`);
    const idx = obj.map(g.indexOf);
    for (let i = 1;i < kk; i++)
      if (idx[i] < idx[i - 1])
        refuse2("not-in-family", "a multiset is listed in non-decreasing order");
    return inner ? inner._rank(idx.map((m, i) => m + i + 1)) : 0n;
  };
  return new Family2({ name: `multisets of size ${kk} from ${n}`, count, unrank, rank });
}
function subsets2(spec, { order = "binary" } = {}) {
  const g = ground(spec);
  const n = g.n;
  const count = 1n << big(n);
  const fromMask = (m) => {
    const out = [];
    for (let i = 0;i < n; i++)
      if (m >> big(i) & 1n)
        out.push(g.item(i));
    return out;
  };
  const toMask = (obj) => {
    if (!Array.isArray(obj))
      refuse2("not-in-family", "a subset is given as an array");
    let m = 0n;
    for (const x of obj) {
      const bit = 1n << big(g.indexOf(x));
      if (m & bit)
        refuse2("not-in-family", `${String(x)} appears twice`);
      m |= bit;
    }
    return m;
  };
  if (order === "binary")
    return new Family2({ name: `subsets of ${n}`, order, count, unrank: fromMask, rank: toMask });
  if (order === "gray") {
    const ungray = (gcode) => {
      let b = 0n;
      for (;gcode > 0n; gcode >>= 1n)
        b ^= gcode;
      return b;
    };
    return new Family2({ name: `subsets of ${n}, one change at a time`, order, count, unrank: (r) => fromMask(r ^ r >> 1n), rank: (obj) => ungray(toMask(obj)) });
  }
  if (order === "size") {
    const before = (k) => {
      let s = 0n;
      for (let j = 0;j < k; j++)
        s += binomial3(n, j);
      return s;
    };
    const unrank = (r) => {
      let k = 0;
      for (;; k++) {
        const c = binomial3(n, k);
        if (r < c)
          break;
        r -= c;
      }
      return combinations2(spec, k)._unrank(r);
    };
    const rank = (obj) => {
      if (!Array.isArray(obj))
        refuse2("not-in-family", "a subset is given as an array");
      const sorted = [...obj].sort((a, b) => g.indexOf(a) - g.indexOf(b));
      return before(sorted.length) + combinations2(spec, sorted.length)._rank(sorted);
    };
    return new Family2({ name: `subsets of ${n}, by size`, order, count, unrank, rank });
  }
  throw new RangeError(`unknown order ${order}: use "binary", "gray" or "size"`);
}
function words2(spec, k) {
  const g = ground(spec, "the alphabet");
  const n = big(g.n);
  const kk = size(k, "k");
  const count = n ** big(kk);
  const unrank = (r) => {
    const out = Array(kk);
    for (let p = kk - 1;p >= 0; p--) {
      out[p] = g.item(Number(r % n));
      r /= n;
    }
    return out;
  };
  const rank = (obj) => {
    const letters = typeof obj === "string" ? [...obj] : obj;
    if (!Array.isArray(letters) || letters.length !== kk)
      refuse2("not-in-family", `a word of length ${kk} is needed`);
    return letters.reduce((r, x) => r * n + big(g.indexOf(x)), 0n);
  };
  return new Family2({ name: `words of length ${kk} over ${g.n} letters`, count, unrank, rank });
}
function product3(...factors) {
  const fs = factors.map((f) => f instanceof Family2 ? f : Array.isArray(f) ? { count: big(f.length), _unrank: (r) => f[Number(r)], _rank: (x) => f.indexOf(x) >= 0 ? big(f.indexOf(x)) : refuse2("not-in-family", `${String(x)} is not in a factor`) } : refuse2("bad-argument", "product takes arrays and families"));
  const count = fs.reduce((c, f) => c * f.count, 1n);
  const unrank = (r) => {
    const out = Array(fs.length);
    for (let p = fs.length - 1;p >= 0; p--) {
      out[p] = fs[p]._unrank(r % fs[p].count);
      r /= fs[p].count;
    }
    return out;
  };
  const rank = (obj) => {
    if (!Array.isArray(obj) || obj.length !== fs.length)
      refuse2("not-in-family", `one object from each of the ${fs.length} factors is needed`);
    return obj.reduce((r, x, p) => r * fs[p].count + fs[p]._rank(x), 0n);
  };
  return new Family2({ name: `product of ${fs.length} families`, count, unrank, rank });
}
function compositions2(n, k, { zero = false } = {}) {
  const total = size(n, "n");
  if (k === undefined) {
    if (zero)
      throw new RangeError("compositions with zero parts need a number of parts k");
    const count = total === 0 ? 1n : 1n << big(total - 1);
    const unrank = (r) => {
      const out = [];
      let part = 1;
      for (let gap = total - 2;gap >= 0; gap--) {
        if (r >> big(gap) & 1n)
          part++;
        else {
          out.push(part);
          part = 1;
        }
      }
      if (total > 0)
        out.push(part);
      return out;
    };
    const rank = (obj) => {
      checkParts(obj, total, 1);
      let r = 0n;
      let gap = total - 2;
      obj.forEach((part, i) => {
        for (let j = 1;j < part; j++, gap--)
          r |= 1n << big(gap);
        if (i < obj.length - 1)
          gap--;
      });
      return r;
    };
    return new Family2({ name: `compositions of ${total}`, count, unrank, rank });
  }
  const kk = size(k, "k");
  const min = zero ? 0 : 1;
  const ways = (rest, parts) => {
    if (parts === 0)
      return rest === 0 ? 1n : 0n;
    const free = rest - parts * min;
    return free < 0 ? 0n : binomial3(free + parts - 1, parts - 1);
  };
  const count = ways(total, kk);
  const unrank = (r) => {
    const out = [];
    let rest = total;
    for (let p = 0;p < kk; p++) {
      for (let v = min;; v++) {
        const c = ways(rest - v, kk - p - 1);
        if (r < c) {
          out.push(v);
          rest -= v;
          break;
        }
        r -= c;
      }
    }
    return out;
  };
  const rank = (obj) => {
    checkParts(obj, total, min);
    if (obj.length !== kk)
      refuse2("not-in-family", `exactly ${kk} parts are needed`);
    let r = 0n;
    let rest = total;
    obj.forEach((part, p) => {
      for (let v = min;v < part; v++)
        r += ways(rest - v, kk - p - 1);
      rest -= part;
    });
    return r;
  };
  return new Family2({ name: `compositions of ${total} into ${kk} parts${zero ? ", zeros allowed" : ""}`, count, unrank, rank });
}
function checkParts(obj, total, min) {
  if (!Array.isArray(obj) || obj.some((p) => !Number.isInteger(p) || p < min))
    refuse2("not-in-family", `parts must be whole numbers ≥ ${min}`);
  if (obj.reduce((a, b) => a + b, 0) !== total)
    refuse2("not-in-family", `the parts must add to ${total}`);
}
function partitions2(n, k) {
  const total = size(n, "n", 2000);
  const exact = k === undefined ? null : size(k, "k");
  const ways = (rest, cap, parts) => {
    if (parts !== null)
      return partsBounded(rest, parts, cap);
    let s = 0n;
    for (let j = rest === 0 ? 0 : 1;j <= rest; j++)
      s += partsBounded(rest, j, cap);
    return s;
  };
  const anyCache = new Map;
  const waysAny = (rest, cap) => {
    const key = rest * 4096 + Math.min(cap, rest);
    if (!anyCache.has(key))
      anyCache.set(key, ways(rest, cap, null));
    return anyCache.get(key);
  };
  const w = (rest, cap, parts) => parts === null ? waysAny(rest, cap) : ways(rest, cap, parts);
  const count = w(total, total, exact);
  const unrank = (r) => {
    const out = [];
    let rest = total;
    let cap = total;
    let parts = exact;
    while (rest > 0) {
      for (let f = Math.min(cap, rest);; f--) {
        const c = w(rest - f, f, parts === null ? null : parts - 1);
        if (r < c) {
          out.push(f);
          rest -= f;
          cap = f;
          if (parts !== null)
            parts--;
          break;
        }
        r -= c;
      }
    }
    return out;
  };
  const rank = (obj) => {
    checkParts(obj, total, 1);
    if (exact !== null && obj.length !== exact)
      refuse2("not-in-family", `exactly ${exact} parts are needed`);
    let r = 0n;
    let rest = total;
    let cap = total;
    let parts = exact;
    for (const part of obj) {
      if (part > cap)
        refuse2("not-in-family", "the parts of a partition are listed largest first");
      for (let f = Math.min(cap, rest);f > part; f--)
        r += w(rest - f, f, parts === null ? null : parts - 1);
      rest -= part;
      cap = part;
      if (parts !== null)
        parts--;
    }
    return r;
  };
  return new Family2({ name: exact === null ? `partitions of ${total}` : `partitions of ${total} into ${exact} parts`, order: "largest part first", count, unrank, rank });
}
function setPartitions2(spec, k) {
  const g = ground(spec);
  const n = g.n;
  const exact = k === undefined ? null : size(k, "k");
  const cache = new Map;
  const ways = (r, m) => {
    if (exact !== null && m > exact)
      return 0n;
    if (r === 0)
      return exact === null || m === exact ? 1n : 0n;
    const key = r * 65536 + m;
    let v = cache.get(key);
    if (v === undefined) {
      v = big(m) * ways(r - 1, m) + ways(r - 1, m + 1);
      cache.set(key, v);
    }
    return v;
  };
  if (n > 3000)
    refuse2("too-large", "set partitions of more than 3000 elements are not ranked here");
  const count = ways(n, 0);
  const unrank = (r) => {
    const blocks = [];
    for (let i = 0;i < n; i++) {
      const m = blocks.length;
      const each = ways(n - i - 1, m);
      const into = m === 0 || each === 0n ? big(m) : r / each;
      if (into < big(m)) {
        blocks[Number(into)].push(g.item(i));
        r -= into * each;
      } else {
        r -= big(m) * each;
        blocks.push([g.item(i)]);
      }
    }
    return blocks;
  };
  const rank = (obj) => {
    if (!Array.isArray(obj) || obj.some((b) => !Array.isArray(b) || b.length === 0))
      refuse2("not-in-family", "a set partition is an array of non-empty blocks");
    const blockOf = Array(n).fill(-1);
    obj.forEach((b, j) => b.forEach((x) => {
      const i = g.indexOf(x);
      if (blockOf[i] !== -1)
        refuse2("not-in-family", `${String(x)} is in two blocks`);
      blockOf[i] = j;
    }));
    if (blockOf.includes(-1))
      refuse2("not-in-family", "every element must be in a block");
    if (exact !== null && obj.length !== exact)
      refuse2("not-in-family", `exactly ${exact} blocks are needed`);
    const label = new Map;
    let r = 0n;
    for (let i = 0;i < n; i++) {
      const m = label.size;
      if (!label.has(blockOf[i])) {
        r += big(m) * ways(n - i - 1, m);
        label.set(blockOf[i], m);
      } else
        r += big(label.get(blockOf[i])) * ways(n - i - 1, m);
    }
    return r;
  };
  return new Family2({ name: exact === null ? `partitions of a ${n}-set` : `partitions of a ${n}-set into ${exact} blocks`, order: "restricted growth", count, unrank, rank });
}
function dyckWords2(n, { open = "(", close = ")" } = {}) {
  const pairs = size(n, "n", 5000);
  const cache = new Map;
  const ways = (left, height) => {
    if (left === 0)
      return 1n;
    const key = left * 16384 + height;
    let v = cache.get(key);
    if (v === undefined) {
      v = ways(left - 1, height + 1) + (height > 0 ? ways(left, height - 1) : 0n);
      cache.set(key, v);
    }
    return v;
  };
  const count = ways(pairs, 0);
  const unrank = (r) => {
    let out = "";
    let left = pairs;
    let height = 0;
    while (left > 0 || height > 0) {
      const c = left > 0 ? ways(left - 1, height + 1) : 0n;
      if (r < c) {
        out += open;
        left--;
        height++;
      } else {
        r -= c;
        out += close;
        height--;
      }
    }
    return out;
  };
  const rank = (obj) => {
    const s = Array.isArray(obj) ? obj.join("") : String(obj);
    if (s.length !== 2 * pairs)
      refuse2("not-in-family", `a string of ${pairs} pairs of brackets is needed`);
    let r = 0n;
    let left = pairs;
    let height = 0;
    for (const ch of s) {
      if (ch === open) {
        if (left === 0)
          refuse2("not-in-family", "too many opening brackets");
        left--;
        height++;
      } else if (ch === close) {
        if (height === 0)
          refuse2("not-in-family", "a closing bracket with nothing open");
        if (left > 0)
          r += ways(left - 1, height + 1);
        height--;
      } else
        refuse2("not-in-family", `unexpected character ${ch}`);
    }
    return r;
  };
  return new Family2({ name: `balanced strings of ${pairs} pairs of brackets`, count, unrank, rank });
}
export { DiscreteError2, refuse2, size, factorial2, doubleFactorial2, fallingFactorial2, risingFactorial2, binomial3, multinomial2, multichoose2, stirling22, stirling12, bell2, surjections2, catalan2, fibonacci2, lucas2, derangements2, eulerian2, partitionCount2, compositionCount2, pascalRow2, inclusionExclusion2, sieve2, pigeonhole2, collision2, Random2, rng2, Family2, permutations2, derangements3, combinations2, multisets2, subsets2, words2, product3, compositions2, partitions2, setPartitions2, dyckWords2 };

//# debugId=CAD957C8A5CFEC9D64756E2164756E21
//# sourceMappingURL=chunk-v2ks5y28.js.map
