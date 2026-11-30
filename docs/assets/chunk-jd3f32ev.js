import {
  __export,
  Rational,
  RationalInterval,
  Fraction,
  Integer,
  MultiRegion,
  Region3
} from "./chunk-mzfj4et8.js";
import {
  Refinement2
} from "./chunk-gbd06bxx.js";

// ../shelf/analytic/src/elementary.js
var exports_elementary = {};
__export(exports_elementary, {
  acos: () => acos3,
  asin: () => asin3,
  atan: () => atan3,
  cbrt: () => cbrt2,
  cos: () => cos3,
  cosh: () => cosh3,
  erf: () => erf2,
  exp: () => exp3,
  log: () => log3,
  log1p: () => log1p2,
  piIv: () => piIv,
  power: () => power2,
  reciprocal: () => reciprocal2,
  sin: () => sin3,
  sinh: () => sinh3,
  sqrt: () => sqrt5,
  tan: () => tan3,
  tanh: () => tanh3
});

// ../shelf/analytic/src/roots.js
var exports_roots = {};
__export(exports_roots, {
  RationalInterval: () => RationalInterval,
  boxBounder: () => boxBounder,
  extrema: () => extrema2,
  inflections: () => inflections2,
  poles: () => poles2,
  simplestBetween: () => simplestBetween3,
  zeros: () => zeros4
});

// ../shelf/analytic/src/errors.js
class AnalyticError2 extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = "AnalyticError";
    this.code = code;
    this.details = details;
  }
}
function refuse5(code, message, details) {
  throw new AnalyticError2(code, message, details);
}

// ../shelf/analytic/src/rat.js
var ZERO3 = new Rational(0n);
var ONE3 = new Rational(1n);
var TWO3 = new Rational(2n);
var HALF2 = new Rational(1n, 2n);
function rat(n, d = 1n) {
  return new Rational(BigInt(n), BigInt(d));
}
function toQ3(v) {
  if (v instanceof Rational)
    return v;
  if (typeof v === "bigint")
    return new Rational(v);
  if (typeof v === "number") {
    if (!Number.isSafeInteger(v)) {
      refuse5("not-exact", `JS number ${v} is not an exact integer; pass a Rational (R\`...\`) or a string such as "1/10"`);
    }
    return new Rational(BigInt(v));
  }
  if (typeof v === "string")
    return Rational.from(v);
  if (v instanceof Integer)
    return new Rational(v.value);
  if (v instanceof Fraction)
    return new Rational(v.numerator, v.denominator);
  if (v && typeof v === "object" && typeof v.numerator === "bigint" && typeof v.denominator === "bigint") {
    return new Rational(v.numerator, v.denominator);
  }
  refuse5("not-a-number", `expected a rational number, got ${describeValue(v)}`);
}
function describeValue(v) {
  if (v === null || v === undefined)
    return String(v);
  if (typeof v === "object")
    return v.constructor?.name ?? "object";
  return `${typeof v} ${String(v)}`;
}
var lt = (a, b) => a.compareTo(b) < 0;
var le = (a, b) => a.compareTo(b) <= 0;
var gt = (a, b) => a.compareTo(b) > 0;
var ge = (a, b) => a.compareTo(b) >= 0;
var eq = (a, b) => a.compareTo(b) === 0;
var min = (a, b) => le(a, b) ? a : b;
var max = (a, b) => ge(a, b) ? a : b;
var isZero2 = (a) => a.numerator === 0n;
var sign = (a) => a.numerator > 0n ? 1 : a.numerator < 0n ? -1 : 0;
function floorDiv(a, b) {
  if (a >= 0n)
    return a / b;
  return -((-a + b - 1n) / b);
}
function bitLen(n) {
  if (n < 0n)
    n = -n;
  return n === 0n ? 0 : n.toString(2).length;
}
function log2Approx(q) {
  if (q.numerator === 0n)
    return -Infinity;
  return bitLen(q.numerator) - bitLen(q.denominator);
}
function floorDyadic(q, bits) {
  if (bits < 0) {
    const s = 1n << BigInt(-bits);
    return new Rational(floorDiv(q.numerator, q.denominator * s) * s);
  }
  const s = 1n << BigInt(bits);
  return new Rational(floorDiv(q.numerator * s, q.denominator), s);
}
function ceilDyadic(q, bits) {
  return floorDyadic(q.negate(), bits).negate();
}
function roundDyadic(q, bits) {
  const half = bits >= 0 ? new Rational(1n, 1n << BigInt(bits + 1)) : new Rational(1n << BigInt(-bits - 1));
  return floorDyadic(q.add(half), bits);
}
function factorial3(n) {
  let f = 1n;
  for (let i = 2n;i <= BigInt(n); i++)
    f *= i;
  return f;
}
function isqrt(n) {
  if (n < 0n)
    throw new RangeError("isqrt of negative");
  if (n < 2n)
    return n;
  let x = 1n << BigInt(Math.ceil(bitLen(n) / 2));
  while (true) {
    const y = x + n / x >> 1n;
    if (y >= x)
      break;
    x = y;
  }
  while (x * x > n)
    x -= 1n;
  while ((x + 1n) * (x + 1n) <= n)
    x += 1n;
  return x;
}

// ../shelf/analytic/src/interval.js
class Iv {
  constructor(lo, hi = lo) {
    if (gt(lo, hi))
      [lo, hi] = [hi, lo];
    this.lo = lo;
    this.hi = hi;
  }
  static point(q) {
    return new Iv(q, q);
  }
  static sym(r) {
    const a = r.abs();
    return new Iv(a.negate(), a);
  }
  static from(v) {
    if (v instanceof Iv)
      return v;
    if (v instanceof RationalInterval)
      return new Iv(v.low, v.high);
    if (Array.isArray(v) && v.length === 2)
      return new Iv(toQ3(v[0]), toQ3(v[1]));
    if (v && typeof v === "object" && "low" in v && "high" in v && !(v instanceof Rational)) {
      return new Iv(toQ3(v.low), toQ3(v.high));
    }
    return Iv.point(toQ3(v));
  }
  get isPoint() {
    return this.lo.compareTo(this.hi) === 0;
  }
  get width() {
    return this.hi.subtract(this.lo);
  }
  get mid() {
    return this.lo.add(this.hi).divide(new Rational(2n));
  }
  get rad() {
    return this.width.divide(new Rational(2n));
  }
  get mag() {
    return max(this.lo.abs(), this.hi.abs());
  }
  get mig() {
    if (le(this.lo, ZERO3) && le(ZERO3, this.hi))
      return ZERO3;
    return min(this.lo.abs(), this.hi.abs());
  }
  containsZero() {
    return le(this.lo, ZERO3) && le(ZERO3, this.hi);
  }
  contains(other) {
    const o = other instanceof Iv ? other : Iv.point(other);
    return le(this.lo, o.lo) && le(o.hi, this.hi);
  }
  add(o) {
    o = asIv(o);
    return new Iv(this.lo.add(o.lo), this.hi.add(o.hi));
  }
  sub(o) {
    o = asIv(o);
    return new Iv(this.lo.subtract(o.hi), this.hi.subtract(o.lo));
  }
  neg() {
    return new Iv(this.hi.negate(), this.lo.negate());
  }
  mul(o) {
    o = asIv(o);
    if (this.isPoint && o.isPoint)
      return Iv.point(this.lo.multiply(o.lo));
    const p = [this.lo.multiply(o.lo), this.lo.multiply(o.hi), this.hi.multiply(o.lo), this.hi.multiply(o.hi)];
    let lo = p[0];
    let hi = p[0];
    for (const v of p) {
      lo = min(lo, v);
      hi = max(hi, v);
    }
    return new Iv(lo, hi);
  }
  scale(q) {
    return new Iv(this.lo.multiply(q), this.hi.multiply(q));
  }
  recip() {
    if (this.containsZero())
      refuse5("division-by-zero", `cannot take the reciprocal of an interval containing 0 (${this})`);
    return new Iv(this.hi.reciprocal(), this.lo.reciprocal());
  }
  div(o) {
    return this.mul(asIv(o).recip());
  }
  pow(n) {
    if (n === 0)
      return Iv.point(ONE3);
    const a = this.lo.pow(n);
    const b = this.hi.pow(n);
    if (n % 2 === 1)
      return new Iv(a, b);
    if (this.containsZero())
      return new Iv(ZERO3, max(a, b));
    return new Iv(min(a, b), max(a, b));
  }
  hull(o) {
    o = asIv(o);
    return new Iv(min(this.lo, o.lo), max(this.hi, o.hi));
  }
  intersect(o) {
    o = asIv(o);
    const lo = max(this.lo, o.lo);
    const hi = min(this.hi, o.hi);
    if (gt(lo, hi))
      return null;
    return new Iv(lo, hi);
  }
  roundOut(bits, absBits = bits * 2) {
    const m = this.mag;
    if (m.numerator === 0n)
      return this;
    const e = log2Approx(m);
    const b = Math.min(bits - e, absBits);
    const lo = floorDyadic(this.lo, b);
    const hi = ceilDyadic(this.hi, b);
    return new Iv(this.lo.denominator <= lo.denominator ? this.lo : lo, this.hi.denominator <= hi.denominator ? this.hi : hi);
  }
  toRationalInterval() {
    return new RationalInterval(this.lo, this.hi);
  }
  toString() {
    const show = (q, up) => {
      const exact = q.toString();
      if (exact.length <= 24)
        return exact;
      const neg = q.numerator < 0n;
      const a = neg ? q.negate() : q;
      let e = 0;
      let scaled = a;
      const TEN = new Rational(10n);
      while (scaled.compareTo(new Rational(10n ** 10n)) >= 0) {
        scaled = scaled.divide(TEN);
        e++;
      }
      while (scaled.numerator !== 0n && scaled.compareTo(new Rational(10n ** 9n)) < 0) {
        scaled = scaled.multiply(TEN);
        e--;
      }
      let m = scaled.numerator / scaled.denominator;
      if (up !== neg && m * scaled.denominator !== scaled.numerator)
        m += 1n;
      const digits = m.toString();
      const exp = e + digits.length - 1;
      return `${neg ? "-" : ""}${digits[0]}.${digits.slice(1).replace(/0+$/, "") || "0"}${exp ? `e${exp}` : ""}`;
    };
    return `[${show(this.lo, false)}, ${show(this.hi, true)}]`;
  }
}
function asIv(v) {
  return v instanceof Iv ? v : Iv.point(v);
}
var IV_ZERO = Iv.point(ZERO3);
var IV_ONE = Iv.point(ONE3);

// ../shelf/analytic/src/poly.js
function trim(p) {
  let n = p.length;
  while (n > 1 && isZero2(p[n - 1]))
    n--;
  return n === p.length ? p : p.slice(0, n);
}
function add3(p, q) {
  const n = Math.max(p.length, q.length);
  const r = new Array(n);
  for (let i = 0;i < n; i++)
    r[i] = (p[i] ?? ZERO3).add(q[i] ?? ZERO3);
  return trim(r);
}
function sub3(p, q) {
  const n = Math.max(p.length, q.length);
  const r = new Array(n);
  for (let i = 0;i < n; i++)
    r[i] = (p[i] ?? ZERO3).subtract(q[i] ?? ZERO3);
  return trim(r);
}
function scale(p, c) {
  if (isZero2(c))
    return [ZERO3];
  return p.map((a) => a.multiply(c));
}
var isPow2 = (n) => n > 0n && (n & n - 1n) === 0n;
function tz(n) {
  if (n === 0n)
    return Infinity;
  if (n < 0n)
    n = -n;
  return BigInt((n & -n).toString(2).length - 1);
}
function gcd(a, b) {
  if (a < 0n)
    a = -a;
  if (b < 0n)
    b = -b;
  if (isPow2(b)) {
    if (a === 0n)
      return b;
    const k = tz(a);
    const m = tz(b);
    return 1n << (k < m ? k : m);
  }
  if (isPow2(a))
    return gcd(b, a);
  while (b !== 0n)
    [a, b] = [b, a % b];
  return a;
}
function toInt(p) {
  let den = 1n;
  for (const c of p) {
    const d = c.denominator;
    if (d !== den)
      den = den / gcd(den, d) * d;
  }
  return { N: p.map((c) => c.numerator * (den / c.denominator)), den };
}
function mulSplit(p, q, maxDeg) {
  const A = toInt(p);
  const B = toInt(q);
  const prod = new Array(p.length + q.length - 1).fill(0n);
  for (let i = 0;i < p.length; i++) {
    const a = A.N[i];
    if (a === 0n)
      continue;
    for (let j = 0;j < q.length; j++) {
      const b = B.N[j];
      if (b !== 0n)
        prod[i + j] += a * b;
    }
  }
  const den = A.den * B.den;
  const low = [];
  const high = [];
  for (let k = 0;k < prod.length; k++) {
    const v = prod[k] === 0n ? ZERO3 : new Rational(prod[k], den);
    if (k <= maxDeg)
      low.push(v);
    else
      high[k] = v;
  }
  for (let k = 0;k < high.length; k++)
    if (high[k] === undefined)
      high[k] = ZERO3;
  return { low: trim(low.length ? low : [ZERO3]), high };
}
function magBound(p, r) {
  const { N, den } = toInt(p);
  const rn = r.numerator < 0n ? -r.numerator : r.numerator;
  const rd = r.denominator;
  const n = N.length - 1;
  let acc = 0n;
  for (let j = n;j >= 0; j--) {
    const a = N[j] < 0n ? -N[j] : N[j];
    acc = acc * rn + a * rd ** BigInt(n - j);
  }
  return new Rational(acc, den * rd ** BigInt(n));
}
function evaluate3(p, x) {
  let r = ZERO3;
  for (let i = p.length - 1;i >= 0; i--)
    r = r.multiply(x).add(p[i]);
  return r;
}
function shift(p, a) {
  const c = p.slice();
  if (isZero2(a))
    return c;
  const n = c.length;
  for (let i = 0;i < n - 1; i++) {
    for (let j = n - 2;j >= i; j--)
      c[j] = c[j].add(a.multiply(c[j + 1]));
  }
  return c;
}
function derivative(p) {
  if (p.length <= 1)
    return [ZERO3];
  return trim(p.slice(1).map((a, i) => a.multiply(new Rational(BigInt(i + 1)))));
}
function antiderivative(p) {
  return trim([ZERO3, ...p.map((a, i) => a.divide(new Rational(BigInt(i + 1))))]);
}
var binomCache = [];
function binomRow(n) {
  if (binomCache[n])
    return binomCache[n];
  const row = [1n];
  for (let k = 1;k <= n; k++)
    row.push(row[k - 1] * BigInt(n - k + 1) / BigInt(k));
  binomCache[n] = row;
  return row;
}
function bernstein(p, l, h) {
  const n = p.length - 1;
  if (n === 0)
    return { iv: Iv.point(p[0]), tight: true };
  const w = h.subtract(l);
  const q = shift(p, l);
  let wk = ONE3;
  for (let j = 0;j <= n; j++) {
    q[j] = q[j].multiply(wk);
    wk = wk.multiply(w);
  }
  const cn = binomRow(n);
  let lo = null;
  let hi = null;
  const b = new Array(n + 1);
  for (let i = 0;i <= n; i++) {
    const ci = binomRow(i);
    let s = ZERO3;
    for (let j = 0;j <= i; j++) {
      if (isZero2(q[j]))
        continue;
      s = s.add(q[j].multiply(new Rational(ci[j], cn[j])));
    }
    b[i] = s;
    lo = lo === null ? s : min(lo, s);
    hi = hi === null ? s : max(hi, s);
  }
  const ends = [b[0], b[n]];
  const tight = ends.some((e) => eq(e, lo)) && ends.some((e) => eq(e, hi));
  return { iv: new Iv(lo, hi), tight, lowEnd: min(b[0], b[n]), highEnd: max(b[0], b[n]) };
}
function range(p, l, h, { depth = 0, tol = null } = {}) {
  p = trim(p);
  if (p.length === 1)
    return Iv.point(p[0]);
  if (eq(l, h))
    return Iv.point(evaluate3(p, l));
  const pieces = [[l, h, 0]];
  let lo = null;
  let hi = null;
  let attainedLo = null;
  let attainedHi = null;
  const results = [];
  while (pieces.length) {
    const [a, b, d] = pieces.pop();
    const r = bernstein(p, a, b);
    const vLo = r.lowEnd ?? r.iv.lo;
    const vHi = r.highEnd ?? r.iv.hi;
    attainedLo = attainedLo === null ? vLo : min(attainedLo, vLo);
    attainedHi = attainedHi === null ? vHi : max(attainedHi, vHi);
    const over = r.iv.width.subtract(vHi.subtract(vLo));
    if (r.tight || d >= depth || tol && le(over, tol)) {
      results.push(r.iv);
    } else {
      const m = a.add(b).divide(new Rational(2n));
      pieces.push([a, m, d + 1], [m, b, d + 1]);
    }
  }
  for (const iv of results) {
    lo = lo === null ? iv.lo : min(lo, iv.lo);
    hi = hi === null ? iv.hi : max(hi, iv.hi);
  }
  return new Iv(lo, hi);
}
function rangeOn(p, iv, opts) {
  return range(p, iv.lo, iv.hi, opts);
}
function hornerBound(p, iv) {
  let r = Iv.point(p[p.length - 1] ?? ZERO3);
  for (let i = p.length - 2;i >= 0; i--)
    r = r.mul(iv).add(p[i]);
  return r;
}

// ../shelf/analytic/src/points.js
function remembered(f) {
  let seen = new Map;
  return (q, bits = 96) => {
    const key = `${q.numerator}/${q.denominator}@${bits}`;
    let r = seen.get(key);
    if (r === undefined) {
      if (seen.size >= 4096)
        seen = new Map;
      seen.set(key, r = f(q, bits));
    }
    return r;
  };
}
var pow2 = (k) => k >= 0 ? new Rational(1n << BigInt(k)) : new Rational(1n, 1n << BigInt(-k));
function sumSeries(t0, next, tailBound, wp, maxTerms = 1e5) {
  const ulp = pow2(-(wp + 8));
  const eps = pow2(-wp);
  let sum = ZERO3;
  let rounding = ZERO3;
  let t = t0;
  let k = 0;
  while (true) {
    const tail = tailBound(k, t);
    if (tail !== null && le(tail, eps)) {
      return new Iv(sum.subtract(tail).subtract(rounding), sum.add(tail).add(rounding));
    }
    if (k > maxTerms)
      refuse5("budget", "series did not converge within the term budget");
    const tr = roundDyadic(t, wp + 8);
    if (!eq(tr, t))
      rounding = rounding.add(ulp);
    sum = sum.add(tr);
    k += 1;
    t = next(t, k);
  }
}
var EXP_BIG = new Rational(1n << 12n);
var expPoint = remembered(function expPoint(q, bits = 96) {
  if (isZero2(q))
    return Iv.point(ONE3);
  const neg = sign(q) < 0;
  const a = q.abs();
  if (gt(a, EXP_BIG)) {
    if (!neg)
      refuse5("overflow", `exp(${a.toNumber()}) is too large to enclose`);
    return new Iv(ZERO3, new Rational(1n, 1n << 5900n));
  }
  const e = log2Approx(a);
  const s = Math.max(0, e + 3);
  const wp = bits + s + 16;
  const P = BigInt(wp + 16);
  const UNIT = 1n << P;
  const n = a.numerator << P;
  const d = a.denominator << BigInt(s);
  const rl = n / d;
  const ru = n % d === 0n ? rl : rl + 1n;
  let lo = UNIT;
  for (let t = UNIT, k = 1n;t > 0n; k++) {
    t = t * rl / (k << P);
    lo += t;
  }
  let hi = UNIT;
  for (let t = UNIT, k = 1n;; k++) {
    const m = t * ru;
    const den = k << P;
    t = m / den + (m % den === 0n ? 0n : 1n);
    hi += t;
    if (t <= 4n) {
      hi += t;
      break;
    }
  }
  for (let i = 0;i < s; i++) {
    lo = lo * lo >> P;
    hi = -(-(hi * hi) >> P);
  }
  const iv = neg ? new Iv(new Rational(UNIT, hi), new Rational(UNIT, lo)) : new Iv(new Rational(lo, UNIT), new Rational(hi, UNIT));
  return iv.roundOut(bits + 4, 6000);
});
function atanSmall(x, wp) {
  if (bitLen(x.denominator) > wp + 9) {
    const xr = roundDyadic(x, wp + 8);
    const e = pow2(-(wp + 8));
    return atanSmall(xr, wp).add(new Iv(e.negate(), e));
  }
  const x2 = x.multiply(x);
  const slack = pow2(-(wp + 14));
  let p = x;
  const iv = sumSeries(x, (_t, k) => {
    p = roundDyadic(p.multiply(x2), wp + 16).negate();
    return p.divide(new Rational(BigInt(2 * k + 1)));
  }, (k, t) => k === 0 ? null : t.abs().add(slack), wp);
  const e = pow2(-wp);
  return iv.add(new Iv(e.negate(), e));
}
var piCache = new Map;
function piIv(bits = 96) {
  let iv = piCache.get(bits);
  if (iv)
    return iv;
  const wp = bits + 12;
  const a = atanSmall(rat(1, 5), wp).scale(rat(16));
  const b = atanSmall(rat(1, 239), wp).scale(rat(4));
  iv = a.sub(b).roundOut(bits + 4);
  if (piCache.size > 64)
    piCache.clear();
  piCache.set(bits, iv);
  return iv;
}
function atanPoint(q, bits = 96) {
  if (isZero2(q))
    return Iv.point(ZERO3);
  if (sign(q) < 0)
    return atanPoint(q.negate(), bits).neg();
  const wp = bits + 8;
  let iv;
  if (gt(q, TWO3)) {
    iv = piIv(wp).scale(HALF2).sub(atanSmall(q.reciprocal(), wp));
  } else if (gt(q, HALF2)) {
    iv = piIv(wp).scale(rat(1, 4)).add(atanSmall(q.subtract(ONE3).divide(q.add(ONE3)), wp));
  } else {
    iv = atanSmall(q, wp);
  }
  return iv.roundOut(bits + 4);
}
function twoAtanh(z, wp) {
  const z2 = z.multiply(z);
  const q = ONE3.subtract(z2);
  const slack = pow2(-(wp + 14));
  let p = z;
  const iv = sumSeries(z, (_t, k) => {
    p = roundDyadic(p.multiply(z2), wp + 16);
    return p.divide(new Rational(BigInt(2 * k + 1)));
  }, (k, t) => k === 0 ? null : t.abs().add(slack).divide(q), wp);
  const e = pow2(-wp);
  return iv.add(new Iv(e.negate(), e)).scale(TWO3);
}
var ln2Cache = new Map;
function ln2Iv(bits) {
  let iv = ln2Cache.get(bits);
  if (iv)
    return iv;
  iv = twoAtanh(rat(1, 3), bits + 8).roundOut(bits + 4);
  if (ln2Cache.size > 64)
    ln2Cache.clear();
  ln2Cache.set(bits, iv);
  return iv;
}
var logPoint = remembered(function logPoint(q, bits = 96) {
  if (le(q, ZERO3))
    refuse5("domain", `log is undefined at ${q} (needs a positive argument)`);
  if (eq(q, ONE3))
    return Iv.point(ZERO3);
  let k = log2Approx(q);
  let m = q.divide(pow2(k));
  if (ge(m, rat(4, 3))) {
    m = m.divide(TWO3);
    k += 1;
  } else if (lt(m, rat(2, 3))) {
    m = m.multiply(TWO3);
    k -= 1;
  }
  const wp = bits + 8 + bitLen(BigInt(Math.abs(k)));
  let z = m.subtract(ONE3).divide(m.add(ONE3));
  let pad = null;
  if (bitLen(z.denominator) > wp + 8) {
    z = roundDyadic(z, wp + 8);
    const e = new Rational(3n, 1n << BigInt(wp + 8));
    pad = new Iv(e.negate(), e);
  }
  let iv = twoAtanh(z, wp);
  if (pad)
    iv = iv.add(pad);
  if (k !== 0)
    iv = iv.add(ln2Iv(wp).scale(rat(k)));
  return iv.roundOut(bits + 4);
});
var fdiv = (n, d) => n >= 0n ? n / d : -((-n + d - 1n) / d);
var cdiv = (n, d) => -fdiv(-n, d);
function fixMul([a, b], [c, d], W) {
  const p = [a * c, a * d, b * c, b * d];
  let lo = p[0];
  let hi = p[0];
  for (const v of p) {
    if (v < lo)
      lo = v;
    if (v > hi)
      hi = v;
  }
  const s = 1n << W;
  return [fdiv(lo, s), cdiv(hi, s)];
}
var fixAbsMax = ([a, b]) => -a > b ? -a : b;
function sinCosFixed(x, wp) {
  const W = BigInt(wp + 24);
  const n = x.numerator;
  const d = x.denominator;
  const X = [fdiv(n << W, d), cdiv(n << W, d)];
  const sq = fixMul(X, X, W);
  const X2 = [sq[0] < 0n ? 0n : sq[0], sq[1]];
  const x2max = Number(X2[1] >> W) + 1;
  const eps = 1n << 8n;
  const series = (t, first) => {
    let sum = [t[0], t[1]];
    for (let k = 1;; k++) {
      const m = BigInt((first + 2 * k - 1) * (first + 2 * k));
      const p = fixMul(t, X2, W);
      t = [fdiv(-p[1], m), cdiv(-p[0], m)];
      sum = [sum[0] + t[0], sum[1] + t[1]];
      const decreasing = (first + 2 * k + 1) * (first + 2 * k + 2) > x2max;
      const big = fixAbsMax(t);
      if (decreasing && big <= eps)
        return [sum[0] - big, sum[1] + big];
      if (k > 1e5)
        refuse5("budget", "series did not converge within the term budget");
    }
  };
  const den = 1n << W;
  const toIv = ([lo, hi]) => new Iv(new Rational(lo, den), new Rational(hi, den));
  return { sin: toIv(series(X, 1)), cos: toIv(series([den, den], 0)) };
}
var sinCosPoint = remembered(function sinCosPoint(q, bits = 96) {
  if (isZero2(q))
    return { sin: Iv.point(ZERO3), cos: Iv.point(ONE3) };
  let x = q;
  let slack = ZERO3;
  const e = log2Approx(q);
  const wp = bits + 12 + Math.max(0, e);
  if (gt(q.abs(), rat(4))) {
    const pi = piIv(wp + 8);
    const twoPiMid = pi.mid.multiply(TWO3);
    const k = floorDiv(q.divide(twoPiMid).add(HALF2).numerator, q.divide(twoPiMid).add(HALF2).denominator);
    const r = Iv.point(q).sub(pi.scale(new Rational(2n * k)));
    x = roundDyadic(r.mid, wp + 8);
    slack = r.lo.subtract(x).abs();
    const s2 = r.hi.subtract(x).abs();
    if (gt(s2, slack))
      slack = s2;
  }
  const { sin, cos } = sinCosFixed(x, wp);
  const widen = (iv) => isZero2(slack) ? iv : new Iv(iv.lo.subtract(slack), iv.hi.add(slack));
  return { sin: widen(sin).roundOut(bits + 4), cos: widen(cos).roundOut(bits + 4) };
});
function sqrtPoint(q, bits = 96) {
  if (lt(q, ZERO3))
    refuse5("domain", `sqrt is undefined at ${q} (needs a non-negative argument)`);
  if (isZero2(q))
    return Iv.point(ZERO3);
  const n = q.numerator;
  const d = q.denominator;
  const s = BigInt(bits + 8);
  const S = isqrt(n * d << 2n * s);
  const den = d << s;
  if (S * S === n * d << 2n * s)
    return Iv.point(new Rational(S, den));
  return new Iv(new Rational(S, den), new Rational(S + 1n, den)).roundOut(bits + 4);
}
function asinPoint(q, bits = 96) {
  if (gt(q.abs(), ONE3))
    refuse5("domain", `asin and acos need an argument in [-1, 1], got ${q.toNumber()}`);
  if (isZero2(q))
    return Iv.point(ZERO3);
  if (eq(q.abs(), ONE3))
    return piIv(bits + 8).scale(sign(q) > 0 ? HALF2 : HALF2.negate()).roundOut(bits + 4);
  const wp = bits + 16;
  const s = sqrtPoint(ONE3.subtract(q.multiply(q)), wp);
  const t = Iv.point(q).div(s.add(Iv.point(ONE3))).roundOut(wp);
  return new Iv(atanPoint(t.lo, wp).lo, atanPoint(t.hi, wp).hi).scale(TWO3).roundOut(bits + 4);
}
function acosPoint(q, bits = 96) {
  if (eq(q, ONE3))
    return Iv.point(ZERO3);
  return piIv(bits + 8).scale(HALF2).sub(asinPoint(q, bits + 8)).roundOut(bits + 4);
}
function iroot(N, n) {
  if (N < 2n)
    return N;
  const k = BigInt(n);
  let x = 1n << BigInt(Math.ceil(bitLen(N) / n));
  for (;; ) {
    const y = ((k - 1n) * x + N / x ** (k - 1n)) / k;
    if (y >= x)
      break;
    x = y;
  }
  while (x ** k > N)
    x -= 1n;
  while ((x + 1n) ** k <= N)
    x += 1n;
  return x;
}
function rootPoint(q, n, bits = 96) {
  if (n === 2)
    return sqrtPoint(q, bits);
  if (sign(q) < 0) {
    if (n % 2 === 0)
      refuse5("domain", `an even root is undefined at ${q.toNumber()} (needs a non-negative argument)`);
    return rootPoint(q.negate(), n, bits).neg();
  }
  if (isZero2(q))
    return Iv.point(ZERO3);
  const k = BigInt(n);
  const a = q.numerator;
  const d = q.denominator;
  const s = BigInt(bits + 8);
  const N = a * d ** (k - 1n) << k * s;
  const S = iroot(N, n);
  const den = d << s;
  if (S ** k === N)
    return Iv.point(new Rational(S, den));
  return new Iv(new Rational(S, den), new Rational(S + 1n, den)).roundOut(bits + 4);
}
function twoOverSqrtPi(bits) {
  const pi = piIv(bits + 8);
  return new Iv(sqrtPoint(pi.lo, bits + 8).lo, sqrtPoint(pi.hi, bits + 8).hi).recip().scale(TWO3);
}
function erfPoint(q, bits = 96) {
  if (isZero2(q))
    return Iv.point(ZERO3);
  if (sign(q) < 0)
    return erfPoint(q.negate(), bits).neg();
  const q2 = q.multiply(q);
  const growth = Math.ceil(q2.toNumber() * 1.4427) + 1;
  if (growth > bits + 12) {
    return new Iv(ONE3.subtract(pow2(-(bits + 12))), ONE3);
  }
  const wp = bits + growth + 24;
  let x = q;
  let pad = ZERO3;
  if (bitLen(q.denominator) > wp) {
    x = roundDyadic(q, wp + 4);
    pad = pow2(-(wp + 3));
  }
  const x2 = x.multiply(x);
  const slack = pow2(-(wp + 14));
  const kMin = Math.ceil(x2.toNumber()) + 1;
  let p = x;
  const sum = sumSeries(x, (_t, k) => {
    p = roundDyadic(p.multiply(x2).divide(new Rational(BigInt(-k))), wp + 16);
    return p.divide(new Rational(BigInt(2 * k + 1)));
  }, (k, t) => k < kMin ? null : t.abs().add(slack), wp);
  const e = pow2(-(bits + 16)).add(pad);
  return sum.add(new Iv(e.negate(), e)).mul(twoOverSqrtPi(bits + 16)).intersect(new Iv(ZERO3, ONE3)).roundOut(bits + 4);
}

// ../shelf/analytic/src/elementary.js
function compose(g, name, spec) {
  if (!(g instanceof TaylorModel2))
    refuse5("bad-operand", `${name} expects a Taylor model here`);
  const n = g.order;
  const bits = g.bits;
  const c0 = g.coeffs[0];
  const hCoeffs = g.coeffs.slice();
  hCoeffs[0] = ZERO3;
  const h = new TaylorModel2({ domain: g.domain, coeffs: hCoeffs, rem: g.rem, order: 2 * n, bits, notes: g.notes, assumed: g.assumed });
  const hZero = hCoeffs.every(isZero2) && g.rem.isPoint && isZero2(g.rem.lo);
  const Rh = hZero ? IV_ZERO : h.bound(2).hull(IV_ZERO);
  const X = Rh.add(c0);
  const { coeffs, lagrange, rule } = spec(c0, n, X, bits);
  let poly = [ZERO3];
  let rem = lagrange.mul(Rh.pow(n + 1));
  let hk = null;
  for (let k = 0;k <= n; k++) {
    const ck = coeffs[k];
    if (k > 0)
      hk = hk === null ? h : hk.multiply(h);
    const m = ck.isPoint ? ck.lo : roundMid(ck, bits);
    const r = max(ck.hi.subtract(m).abs(), ck.lo.subtract(m).abs());
    if (k === 0) {
      poly = [m];
      if (!isZero2(r))
        rem = rem.add(Iv.sym(r));
      continue;
    }
    if (isZero2(m) && isZero2(r))
      continue;
    const term = hk.multiply(m);
    poly = addPoly(poly, term.coeffs);
    rem = rem.add(term.rem);
    if (!isZero2(r))
      rem = rem.add(Iv.sym(r.multiply(poly_hb(hk).mag)));
  }
  return new TaylorModel2({
    domain: g.domain,
    coeffs: poly,
    rem,
    order: n,
    bits,
    notes: [...g.notes, `${name} (${rule})`],
    assumed: g.assumed
  });
}
function addPoly(p, q) {
  const n = Math.max(p.length, q.length);
  const r = [];
  for (let i = 0;i < n; i++)
    r.push((p[i] ?? ZERO3).add(q[i] ?? ZERO3));
  return r;
}
function roundMid(iv, bits) {
  const m = iv.mid;
  const e = log2Approx(m.abs());
  return roundDyadic(m, bits + 24 - (Number.isFinite(e) ? e : 0));
}
var ivFact = (iv, n) => iv.scale(new Rational(1n, factorial3(n)));
var EXP_LIMIT = new Rational(1n << 16n);
function expSpec(c0, n, X, bits) {
  if (gt(X.hi, EXP_LIMIT))
    refuse5("overflow", `exp argument range reaches ${X.hi.toNumber()}, beyond the supported 2^16`);
  const E = expPoint(c0, bits + 8);
  const coeffs = [];
  for (let k = 0;k <= n; k++)
    coeffs.push(ivFact(E, k));
  const Xr = X.roundOut(40);
  const M = new Iv(expPoint(Xr.lo, 32).lo, expPoint(Xr.hi, 32).hi);
  return { coeffs, lagrange: ivFact(M, n + 1), rule: "Lagrange, |exp^(n+1)| ≤ e^max" };
}
function trigSpec(phase) {
  return (c0, n, X, bits) => {
    const { sin, cos } = sinCosPoint(c0, bits + 8);
    const cyc = [sin, cos, sin.neg(), cos.neg()];
    const coeffs = [];
    for (let k = 0;k <= n; k++)
      coeffs.push(ivFact(cyc[(k + phase) % 4], k));
    return { coeffs, lagrange: ivFact(new Iv(rat(-1), ONE3), n + 1), rule: "Lagrange, |derivatives| ≤ 1" };
  };
}
function logSpec(c0, n, X, bits) {
  if (le(X.lo, ZERO3)) {
    refuse5("domain", `log needs a positive argument, but the argument's range is ${X}`, { range: X.toRationalInterval() });
  }
  const coeffs = [logPoint(c0, bits + 8)];
  let p = ONE3;
  for (let k = 1;k <= n; k++) {
    p = p.multiply(c0);
    const v = new Rational(k % 2 === 1 ? 1n : -1n).divide(p.multiply(new Rational(BigInt(k))));
    coeffs.push(Iv.point(v));
  }
  const s = new Rational(n % 2 === 0 ? 1n : -1n, BigInt(n + 1));
  const lag = X.pow(n + 1).recip().scale(s);
  return { coeffs, lagrange: lag, rule: "Lagrange, argument range bounded away from 0" };
}
function atanSpec(c0, n, X, bits) {
  const coeffs = [atanPoint(c0, bits + 8)];
  const A = ONE3.add(c0.multiply(c0));
  const B = TWO3.multiply(c0);
  const b = [];
  for (let j = 0;j < n; j++) {
    let v = j === 0 ? ONE3 : ZERO3;
    if (j >= 1)
      v = v.subtract(B.multiply(b[j - 1]));
    if (j >= 2)
      v = v.subtract(b[j - 2]);
    b.push(v.divide(A));
  }
  for (let k = 1;k <= n; k++)
    coeffs.push(Iv.point(b[k - 1].divide(new Rational(BigInt(k)))));
  const m = X.mig;
  const den = ONE3.add(m.multiply(m)).pow(Math.floor((n + 1) / 2)).multiply(new Rational(BigInt(n + 1)));
  return { coeffs, lagrange: Iv.sym(den.reciprocal()), rule: "Lagrange, |atan^(k)| ≤ (k−1)!/(1+x²)^(k/2)" };
}
function invSqrtRatios(c, n) {
  const A = ONE3.subtract(c.multiply(c));
  const B = TWO3.multiply(c);
  const r = [ONE3];
  for (let k = 0;k < n; k++) {
    let v = c.add(B.multiply(new Rational(BigInt(k)))).multiply(r[k]);
    if (k >= 1)
      v = v.add(r[k - 1].multiply(new Rational(BigInt(k))));
    r.push(v.divide(A.multiply(new Rational(BigInt(k + 1)))));
  }
  return r;
}
function asinSpec(c0, n, X, bits) {
  const M = X.mag;
  if (gt(M, ONE3))
    refuse5("domain", `asin and acos need an argument in [-1, 1], but the argument's range is ${X}`, { range: X.toRationalInterval() });
  if (eq(M, ONE3))
    refuse5("not-smooth", `asin and acos are not smooth at ±1, and the argument's range ${X} reaches it; split the domain there`, { range: X.toRationalInterval() });
  const S = sqrtPoint(ONE3.subtract(c0.multiply(c0)), bits + 8).recip();
  const r = invSqrtRatios(c0, n);
  const coeffs = [asinPoint(c0, bits + 8)];
  for (let k = 1;k <= n; k++)
    coeffs.push(S.scale(r[k - 1].divide(new Rational(BigInt(k)))));
  const SM = sqrtPoint(ONE3.subtract(M.multiply(M)), 40).recip();
  const top = SM.hi.multiply(invSqrtRatios(M, n)[n]).divide(new Rational(BigInt(n + 1)));
  return { coeffs, lagrange: Iv.sym(top), rule: "Lagrange, |asin^(k)(ξ)| ≤ asin^(k)(max |argument|)" };
}
function erfSpec(c0, n, X, bits) {
  const pi = piIv(bits + 16);
  const scale = new Iv(sqrtPoint(pi.lo, bits + 16).lo, sqrtPoint(pi.hi, bits + 16).hi).recip().scale(TWO3).mul(expPoint(c0.multiply(c0).negate(), bits + 16));
  const g = [ONE3];
  for (let k = 0;k < n; k++) {
    let v = TWO3.multiply(c0).multiply(g[k]).negate();
    if (k >= 1)
      v = v.subtract(TWO3.multiply(g[k - 1]));
    g.push(v.divide(new Rational(BigInt(k + 1))));
  }
  const coeffs = [erfPoint(c0, bits + 8)];
  for (let k = 1;k <= n; k++)
    coeffs.push(scale.scale(g[k - 1].divide(new Rational(BigInt(k)))));
  const sq = sqrtPoint(new Rational((1n << BigInt(n)) * factorial3(n)), 40).hi;
  const top = sq.multiply(new Rational(124n, 100n)).divide(new Rational(factorial3(n + 1)));
  return { coeffs, lagrange: Iv.sym(top), rule: "Lagrange, Cramér's bound on Hermite functions" };
}
function ratPow(x, num, den, bits) {
  const root = den === 1 ? Iv.point(x) : rootPoint(x, den, bits);
  return num >= 0 ? root.pow(num) : root.pow(-num).recip();
}
function powSpec(q) {
  const num = Number(q.numerator);
  const den = Number(q.denominator);
  return (c0, n, X, bits) => {
    if (le(X.lo, ZERO3)) {
      refuse5("not-smooth", `a fractional power is not smooth where its base is 0: the base's range ${X} reaches 0; split the domain there`, { range: X.toRationalInterval() });
    }
    const S = ratPow(c0, num, den, bits + 8);
    const bin = [ONE3];
    for (let k = 1;k <= n + 1; k++)
      bin.push(bin[k - 1].multiply(q.subtract(new Rational(BigInt(k - 1)))).divide(new Rational(BigInt(k))));
    const coeffs = [];
    let p = ONE3;
    for (let k = 0;k <= n; k++) {
      coeffs.push(S.scale(bin[k].divide(p)));
      p = p.multiply(c0);
    }
    const at = (x) => ratPow(x, num, den, 40).scale(x.pow(n + 1).reciprocal());
    return { coeffs, lagrange: at(X.lo).hull(at(X.hi)).scale(bin[n + 1]), rule: "Lagrange, base range bounded away from 0" };
  };
}
function sqrtSpec(c0, n, X, bits) {
  if (le(X.lo, ZERO3)) {
    refuse5("domain", `sqrt models need the argument's range to stay above 0, but it is ${X}`, { range: X.toRationalInterval() });
  }
  const S = sqrtPoint(c0, bits + 8);
  const bin = [ONE3];
  for (let k = 1;k <= n + 1; k++)
    bin.push(bin[k - 1].multiply(HALF2.subtract(new Rational(BigInt(k - 1)))).divide(new Rational(BigInt(k))));
  const coeffs = [];
  let p = ONE3;
  for (let k = 0;k <= n; k++) {
    coeffs.push(S.scale(bin[k].divide(p)));
    p = p.multiply(c0);
  }
  const hiVal = sqrtPoint(X.lo, 32).hi.divide(X.lo.pow(n + 1));
  const loVal = sqrtPoint(X.hi, 32).lo.divide(X.hi.pow(n + 1));
  const lag = new Iv(loVal, hiVal).scale(bin[n + 1]);
  return { coeffs, lagrange: lag, rule: "Lagrange, argument range bounded away from 0" };
}
function recipSpec(c0, n, X) {
  if (X.containsZero()) {
    refuse5("division-by-zero", `cannot divide: the divisor's range ${X} contains 0`, { range: X.toRationalInterval() });
  }
  const coeffs = [];
  let p = c0;
  for (let k = 0;k <= n; k++) {
    coeffs.push(Iv.point(new Rational(k % 2 === 0 ? 1n : -1n).divide(p)));
    p = p.multiply(c0);
  }
  const lag = X.pow(n + 2).recip().scale(new Rational(n % 2 === 0 ? -1n : 1n));
  return { coeffs, lagrange: lag, rule: "Lagrange, divisor range excludes 0" };
}
var exp3 = (g) => compose(g, "exp", expSpec);
var sin3 = (g) => compose(g, "sin", trigSpec(0));
var cos3 = (g) => compose(g, "cos", trigSpec(1));
var log3 = (g) => compose(g, "log", logSpec);
var atan3 = (g) => compose(g, "atan", atanSpec);
var sqrt5 = (g) => compose(g, "sqrt", sqrtSpec);
var reciprocal2 = (g) => compose(g, "1/x", recipSpec);
var log1p2 = (g) => log3(g.add(ONE3));
var tan3 = (g) => sin3(g).divide(cos3(g));
var sinh3 = (g) => exp3(g).subtract(exp3(g.negate())).multiply(HALF2);
var cosh3 = (g) => exp3(g).add(exp3(g.negate())).multiply(HALF2);
var tanh3 = (g) => {
  const e = exp3(g);
  const ei = exp3(g.negate());
  return e.subtract(ei).divide(e.add(ei));
};
var settingsOf = (g) => ({ order: g.order, bits: g.bits });
var asin3 = (g) => compose(g, "asin", asinSpec);
var erf2 = (g) => compose(g, "erf", erfSpec);
var acos3 = (g) => asin3(g).negate().add(TaylorModel2.constant(g.domain, piIv(g.bits + 8).scale(HALF2).toRationalInterval(), settingsOf(g)));
function power2(g, a) {
  const q = a instanceof Rational ? a : new Rational(BigInt(a));
  if (q.denominator === 1n)
    return g.pow(Number(q.numerator));
  if (eq(q, HALF2))
    return sqrt5(g);
  const small = q.denominator <= 64n && q.numerator <= 64n && q.numerator >= -64n;
  const pos = (m) => small ? compose(m, `power ${q}`, powSpec(q)) : exp3(log3(m).multiply(q));
  const r = g.bound(4);
  if (gt(r.lo, ZERO3))
    return pos(g);
  if (lt(r.hi, ZERO3)) {
    if (q.denominator % 2n === 0n)
      refuse5("domain", `a power with an even root needs a non-negative base, but the base's range is ${r}`);
    const m = pos(g.negate());
    return q.numerator % 2n === 0n ? m : m.negate();
  }
  if (r.isPoint && gt(q, ZERO3))
    return TaylorModel2.constant(g.domain, ZERO3, settingsOf(g));
  if (lt(r.lo, ZERO3) && q.denominator % 2n === 0n)
    refuse5("domain", `a power with an even root needs a non-negative base, but the base's range is ${r}`);
  return refuse5("not-smooth", `a fractional power is not smooth where its base is 0: the base's range ${r} contains 0; split the domain there`);
}
var cbrt2 = (g) => power2(g, new Rational(1n, 3n));
function poly_hb(m) {
  return Iv.sym(magBound(m.coeffs, m.domain.t.mag)).add(m.rem);
}

// ../shelf/analytic/src/model.js
var DEFAULTS2 = { order: 12, bits: 96 };

class DomainClass2 {
  constructor(lo, hi, centre) {
    if (gt(lo, hi))
      [lo, hi] = [hi, lo];
    if (centre === undefined)
      centre = lo.add(hi).divide(new Rational(2n));
    if (lt(centre, lo) || gt(centre, hi)) {
      refuse5("centre-outside", `centre ${centre} is not inside the domain [${lo}, ${hi}]`);
    }
    this.lo = lo;
    this.hi = hi;
    this.centre = centre;
    this.t = new Iv(lo.subtract(centre), hi.subtract(centre));
    Object.freeze(this);
  }
  get interval() {
    return new RationalInterval(this.lo, this.hi);
  }
  get width() {
    return this.hi.subtract(this.lo);
  }
  get radius() {
    return this.t.mag;
  }
  contains(x) {
    const v = Iv.from(x);
    return le(this.lo, v.lo) && le(v.hi, this.hi);
  }
  equals(o) {
    return o instanceof DomainClass2 && eq(this.lo, o.lo) && eq(this.hi, o.hi) && eq(this.centre, o.centre);
  }
  toString() {
    return `[${this.lo}, ${this.hi}] about ${this.centre}`;
  }
  toJSON() {
    return { lo: this.lo.toString(), hi: this.hi.toString(), centre: this.centre.toString() };
  }
}
function Domain2(a, b, opts) {
  const isOpts = (v) => v && typeof v === "object" && !Array.isArray(v) && (("centre" in v) || ("center" in v));
  if (a instanceof DomainClass2) {
    const c = (isOpts(b) ? b : opts)?.centre ?? (isOpts(b) ? b : opts)?.center;
    return c === undefined ? a : new DomainClass2(a.lo, a.hi, toQ3(c));
  }
  let iv;
  if (b === undefined || isOpts(b)) {
    opts = b;
    iv = Iv.from(a);
  } else {
    iv = new Iv(toQ3(a), toQ3(b));
  }
  const c = opts?.centre ?? opts?.center;
  return new DomainClass2(iv.lo, iv.hi, c === undefined ? undefined : toQ3(c));
}
Domain2.prototype = DomainClass2.prototype;

class TaylorModel2 {
  constructor({ domain, coeffs, rem = IV_ZERO, order = DEFAULTS2.order, bits = DEFAULTS2.bits, notes = [], assumed = false }) {
    this.domain = domain;
    this.order = order;
    this.bits = bits;
    this.notes = [...new Set(notes)];
    this.assumed = assumed;
    let c = trim(coeffs.length ? coeffs : [ZERO3]);
    let r = rem;
    if (c.length - 1 > order) {
      const high = c.map((v, i) => i > order ? v : ZERO3);
      r = r.add(Iv.sym(magBound(high, domain.t.mag)));
      c = trim(c.slice(0, order + 1));
    }
    const limit = 2 * bits + 64;
    const tm = domain.t.mag;
    let tk = ONE3;
    for (let j = 0;j < c.length; j++) {
      if (bitLen(c[j].denominator) > limit) {
        const e = log2Approx(c[j].abs());
        const d = roundDyadic(c[j], Math.max(bits + 16 - (Number.isFinite(e) ? e : 0), 8));
        const diff = c[j].subtract(d).abs().multiply(tk);
        r = r.add(Iv.sym(diff));
        c[j] = d;
      }
      tk = tk.multiply(tm);
    }
    this.coeffs = c;
    this.rem = r.roundOut(bits + 8);
    Object.freeze(this);
  }
  static x(domain, opts = {}) {
    const D = Domain2(domain);
    return new TaylorModel2({ domain: D, coeffs: [D.centre, ONE3], ...settings(opts), notes: ["x"] });
  }
  static constant(domain, value, opts = {}) {
    const D = Domain2(domain);
    const iv = Iv.from(value);
    if (iv.isPoint)
      return new TaylorModel2({ domain: D, coeffs: [iv.lo], ...settings(opts), notes: ["constant"] });
    const m = iv.mid;
    return new TaylorModel2({ domain: D, coeffs: [m], rem: iv.sub(m), ...settings(opts), notes: ["constant interval"] });
  }
  static polynomial(domain, coefficients, opts = {}) {
    const D = Domain2(domain);
    const p = coefficients.map(toQ3);
    return new TaylorModel2({ domain: D, coeffs: shift(p, D.centre), ...settings(opts), notes: ["polynomial"] });
  }
  get centre() {
    return this.domain.centre;
  }
  get coefficients() {
    return this.coeffs.slice();
  }
  get coefficientsInX() {
    return shift(this.coeffs, this.domain.centre.negate());
  }
  get remainder() {
    return this.rem.toRationalInterval();
  }
  get isExact() {
    return this.rem.isPoint && isZero2(this.rem.lo) && !this.assumed;
  }
  get degree() {
    return this.coeffs.length - 1;
  }
  polyBound(depth = 0) {
    return range(this.coeffs, this.domain.t.lo, this.domain.t.hi, { depth });
  }
  bound(depth = 0) {
    return this.polyBound(depth).add(this.rem);
  }
  at(x, { depth = 6 } = {}) {
    const v = Iv.from(x);
    if (!this.domain.contains(v)) {
      refuse5("outside-domain", `${v.isPoint ? v.lo : v} is outside the model's domain ${this.domain}`);
    }
    const t = v.sub(this.domain.centre);
    const p = t.isPoint ? Iv.point(evaluate3(this.coeffs, t.lo)) : rangeOn(this.coeffs, t, { depth });
    return p.add(this.rem).toRationalInterval();
  }
  range({ depth = 6 } = {}) {
    return this.bound(depth).toRationalInterval();
  }
  #other(o, op) {
    if (o instanceof TaylorModel2) {
      if (!o.domain.equals(this.domain)) {
        refuse5("domain-mismatch", `cannot ${op} models on different domains (${this.domain} and ${o.domain})`);
      }
      return o;
    }
    try {
      return TaylorModel2.constant(this.domain, o, { order: this.order, bits: this.bits });
    } catch (e) {
      if (e instanceof AnalyticError2)
        refuse5("bad-operand", `cannot ${op} a Taylor model and ${describeValue(o)}`);
      throw e;
    }
  }
  #make(coeffs, rem, o, extraNotes = []) {
    return new TaylorModel2({
      domain: this.domain,
      coeffs,
      rem,
      order: o ? Math.min(this.order, o.order) : this.order,
      bits: o ? Math.max(this.bits, o.bits) : this.bits,
      notes: [...this.notes, ...o ? o.notes : [], ...extraNotes],
      assumed: this.assumed || (o ? o.assumed : false)
    });
  }
  add(o) {
    o = this.#other(o, "add");
    return this.#make(add3(this.coeffs, o.coeffs), this.rem.add(o.rem), o);
  }
  subtract(o) {
    o = this.#other(o, "subtract");
    return this.#make(sub3(this.coeffs, o.coeffs), this.rem.sub(o.rem), o);
  }
  negate() {
    return this.#make(this.coeffs.map((c) => c.negate()), this.rem.neg());
  }
  multiply(o) {
    if (!(o instanceof TaylorModel2)) {
      const iv = Iv.from(o);
      if (iv.isPoint) {
        return this.#make(scale(this.coeffs, iv.lo), this.rem.scale(iv.lo));
      }
    }
    o = this.#other(o, "multiply");
    const order = Math.min(this.order, o.order);
    const { low, high } = mulSplit(this.coeffs, o.coeffs, order);
    const t = this.domain.t;
    let rem = high.length ? Iv.sym(magBound(high, t.mag)) : IV_ZERO;
    const bp = Iv.sym(magBound(this.coeffs, t.mag));
    const bq = Iv.sym(magBound(o.coeffs, t.mag));
    rem = rem.add(bp.mul(o.rem)).add(bq.mul(this.rem)).add(this.rem.mul(o.rem));
    return this.#make(low, rem, o);
  }
  divide(o) {
    if (!(o instanceof TaylorModel2)) {
      const iv = Iv.from(o);
      if (iv.isPoint) {
        if (isZero2(iv.lo))
          refuse5("division-by-zero", "division by zero");
        return this.multiply(iv.lo.reciprocal());
      }
    }
    o = this.#other(o, "divide");
    return this.multiply(reciprocal2(o));
  }
  pow(n) {
    n = Number(typeof n === "object" ? toQ3(n).toString() : n);
    if (!Number.isInteger(n))
      refuse5("bad-exponent", `pow needs an integer exponent; use exp(a·log(f)) for ${n}`);
    if (n < 0)
      return reciprocal2(this).pow(-n);
    let result = TaylorModel2.constant(this.domain, ONE3, { order: this.order, bits: this.bits });
    let base = this;
    while (n > 0) {
      if (n & 1)
        result = result.multiply(base);
      n >>= 1;
      if (n)
        base = base.multiply(base);
    }
    return result;
  }
  integrate() {
    const P = antiderivative(this.coeffs);
    const rem = this.rem.mul(this.domain.t);
    return new TaylorModel2({
      domain: this.domain,
      coeffs: P,
      rem,
      order: this.order,
      bits: this.bits,
      notes: [...this.notes, "integrate"],
      assumed: this.assumed
    });
  }
  integral(a = this.domain.lo, b = this.domain.hi) {
    a = toQ3(a);
    b = toQ3(b);
    for (const v of [a, b]) {
      if (!this.domain.contains(v))
        refuse5("outside-domain", `integration limit ${v} is outside ${this.domain}`);
    }
    const P = antiderivative(this.coeffs);
    const c = this.domain.centre;
    const exact = evaluate3(P, b.subtract(c)).subtract(evaluate3(P, a.subtract(c)));
    return Iv.point(exact).add(this.rem.scale(b.subtract(a))).toRationalInterval();
  }
  derivative() {
    if (!(this.rem.isPoint && isZero2(this.rem.lo))) {
      refuse5("derivative-of-model", "the remainder of a Taylor model does not bound the derivative's error; build a model of f' from its formula instead");
    }
    return new TaylorModel2({
      domain: this.domain,
      coeffs: derivative(this.coeffs),
      order: this.order,
      bits: this.bits,
      notes: [...this.notes, "derivative"],
      assumed: this.assumed
    });
  }
  describe() {
    const lines = [
      `Taylor model on ${this.domain}`,
      `  order ${this.order}, degree ${this.degree}, ${this.bits} bits`,
      `  remainder ${fmtIv(this.rem)} (width ${fmtQ(this.rem.width)})`,
      `  built from: ${this.notes.join(", ") || "—"}`
    ];
    if (this.assumed)
      lines.push("  note: uses an assumed bound supplied by the caller (not proven by the library)");
    return lines.join(`
`);
  }
  toString() {
    const c = this.domain.centre;
    const v = isZero2(c) ? "x" : `(x - ${c})`;
    const terms = this.coeffs.map((a, j) => isZero2(a) ? null : j === 0 ? fmtQ(a) : `${fmtQ(a)}·${v}${j > 1 ? "^" + j : ""}`).filter(Boolean);
    return `${terms.join(" + ") || "0"} + ${fmtIv(this.rem)}`;
  }
  toJSON() {
    return {
      type: "TaylorModel",
      domain: this.domain.toJSON(),
      order: this.order,
      coefficients: this.coeffs.map(String),
      remainder: [this.rem.lo.toString(), this.rem.hi.toString()],
      notes: this.notes,
      assumed: this.assumed
    };
  }
}
var TM2 = TaylorModel2;
function settings(opts = {}) {
  return { order: opts.order ?? DEFAULTS2.order, bits: opts.bits ?? DEFAULTS2.bits };
}
function fmtQ(q, digits = 8) {
  if (q.denominator === 1n || q.toString().length <= 16)
    return q.toString();
  const n = q.toNumber();
  return Number.isFinite(n) && n !== 0 ? n.toPrecision(digits) : q.toDecimal(digits);
}
function fmtIv(iv) {
  if (iv.isPoint)
    return `[${fmtQ(iv.lo)}]`;
  return `[${fmtQ(iv.lo)}, ${fmtQ(iv.hi)}]`;
}
// ../shelf/analytic/src/series.js
function series2(domain, spec = {}) {
  const D = Domain2(domain, spec.centre !== undefined ? { centre: spec.centre } : undefined);
  const { order, bits } = settings(spec);
  const p = spec.degree ?? order;
  const coef = typeof spec.coefficient === "function" ? (k) => toQ3(spec.coefficient(k)) : Array.isArray(spec.coefficients) ? (k) => k < spec.coefficients.length ? toQ3(spec.coefficients[k]) : ZERO3 : refuse5("bad-series", "series needs coefficient: k => a_k or coefficients: [...]");
  const a = [];
  for (let k = 0;k <= p; k++)
    a.push(coef(k));
  const r = D.radius;
  const t = D.t;
  const rule = spec.rule ?? (Array.isArray(spec.coefficients) && spec.coefficients.length <= p + 1 ? "exact" : null);
  const look = spec.lookahead ?? 32;
  let rem;
  let assumed = false;
  let note;
  switch (rule) {
    case "exact": {
      rem = Iv.point(ZERO3);
      note = "polynomial";
      break;
    }
    case "lagrange": {
      if (spec.M === undefined)
        refuse5("bad-series", "Lagrange rule needs M ≥ max |f^(p+1)| on the domain");
      const M = toQ3(spec.M).abs();
      rem = Iv.sym(M.multiply(r.pow(p + 1)).divide(new Rational(factorial3(p + 1))));
      assumed = !spec.proven;
      note = `series (Lagrange, M = ${M})`;
      break;
    }
    case "ratio": {
      if (spec.q === undefined)
        refuse5("bad-series", "ratio rule needs q < 1 with |a_{k+1}|·r ≤ q·|a_k| for k > p");
      const q = toQ3(spec.q);
      if (!(ge(q, ZERO3) && lt(q, ONE3)))
        refuse5("hypothesis", `ratio rule needs 0 ≤ q < 1, got ${q}`);
      let prev = coef(p + 1);
      for (let k = p + 2;k <= p + 1 + look; k++) {
        const next = coef(k);
        if (gt(next.abs().multiply(r), q.multiply(prev.abs()))) {
          refuse5("hypothesis", `ratio rule fails at k = ${k - 1}: |a_${k}|·r > q·|a_${k - 1}| on this domain`, { k });
        }
        prev = next;
      }
      const first = coef(p + 1).abs().multiply(r.pow(p + 1));
      rem = Iv.sym(first.divide(ONE3.subtract(q)));
      assumed = !spec.proven;
      note = `series (ratio tail, q = ${q}, checked ${look} terms)`;
      break;
    }
    case "alternating": {
      const tail = [];
      for (let k = p + 1;k <= p + 1 + look; k++)
        tail.push(coef(k));
      const signs = tail.map(sign);
      if (signs.some((s) => s === 0))
        refuse5("hypothesis", "alternating rule needs nonzero tail coefficients");
      if (gt(t.hi, ZERO3) && !signs.every((s, i) => i === 0 || s === -signs[i - 1])) {
        refuse5("hypothesis", "alternating rule fails for x > centre: tail coefficients do not alternate in sign");
      }
      if (lt(t.lo, ZERO3) && !signs.every((s) => s === signs[0])) {
        refuse5("hypothesis", "alternating rule fails for x < centre: tail terms a_k (x−c)^k do not alternate");
      }
      for (let i = 1;i < tail.length; i++) {
        if (gt(tail[i].abs().multiply(r), tail[i - 1].abs())) {
          refuse5("hypothesis", `alternating rule fails: terms grow at k = ${p + 1 + i} on this domain`);
        }
      }
      const first = Iv.point(tail[0]).mul(t.pow(p + 1));
      rem = first.hull(Iv.point(ZERO3));
      assumed = !spec.proven;
      note = `series (alternating, checked ${look} terms)`;
      break;
    }
    case "explicit": {
      if (spec.error === undefined)
        refuse5("bad-series", "explicit rule needs error: an interval or bound for the tail");
      const e = Iv.from(spec.error);
      rem = e.isPoint ? Iv.sym(e.lo) : e;
      assumed = true;
      note = "series (explicit error, assumed)";
      break;
    }
    default:
      refuse5("bad-series", `unknown or missing rule "${rule}": use lagrange, ratio, alternating or explicit`);
  }
  return new TaylorModel2({ domain: D, coeffs: a, rem, order, bits, notes: [note], assumed });
}
// ../shelf/analytic/src/special.js
var RN = (n, d = 1n) => new Rational(BigInt(n), BigInt(d));
var pow22 = (k) => k >= 0 ? new Rational(1n << BigInt(k)) : new Rational(1n, 1n << BigInt(-k));
var BERN = [ONE3, RN(-1, 2)];
function bernoulli3(m) {
  while (BERN.length <= m) {
    const n = BERN.length;
    let s = ZERO3;
    let c = 1n;
    for (let k = 0;k < n; k++) {
      s = s.add(new Rational(c).multiply(BERN[k]));
      c = c * BigInt(n + 1 - k) / BigInt(k + 1);
    }
    BERN.push(s.divide(RN(n + 1)).negate());
  }
  return BERN[m];
}
var FACT = [1n];
var fact = (n) => {
  while (FACT.length <= n)
    FACT.push(FACT[FACT.length - 1] * BigInt(FACT.length));
  return FACT[n];
};
var isInteger = (q) => q.denominator === 1n;
function shiftTo(q, bits, m = 0) {
  const need = RN(Math.ceil(bits / 8) + 6 + 2 * m);
  if (!lt(q, need))
    return 0;
  const gap = need.subtract(q);
  const whole = gap.numerator / gap.denominator;
  return Number(gap.numerator % gap.denominator === 0n ? whole : whole + 1n);
}
function noPole(q, name) {
  if (isInteger(q) && q.numerator <= 0n)
    refuse5("pole", `${name} has a pole at ${q}`);
}
function stirling(y, wp) {
  const pi = piIv(wp);
  const half = new Iv(logPoint(pi.lo.multiply(TWO3), wp).lo, logPoint(pi.hi.multiply(TWO3), wp).hi).scale(HALF2);
  let s = logPoint(y, wp).scale(y.subtract(HALF2)).sub(Iv.point(y)).add(half);
  const y2 = y.multiply(y);
  let ypow = y;
  const eps = pow22(-wp);
  for (let k = 1;; k++) {
    const term = bernoulli3(2 * k).divide(RN(2 * k * (2 * k - 1)).multiply(ypow));
    if (le(term.abs(), eps) || k > 300) {
      const t = term.abs();
      return s.add(new Iv(t.negate(), t)).roundOut(wp, 6000);
    }
    s = s.add(Iv.point(term)).roundOut(wp + 8, 6000);
    ypow = ypow.multiply(y2);
  }
}
function lgammaPoint(q, bits = 96) {
  if (!gt(q, ZERO3))
    refuse5("domain", `lgamma needs a positive argument, got ${q}`);
  if (isInteger(q) && q.numerator <= 2n)
    return Iv.point(ZERO3);
  const wp = bits + 40;
  const N = shiftTo(q, bits);
  let prod = ONE3;
  for (let j = 0;j < N; j++)
    prod = prod.multiply(q.add(RN(j)));
  const L = stirling(q.add(RN(N)), wp);
  return (N ? L.sub(logPoint(prod, wp)) : L).roundOut(bits + 4, 6000);
}
function gammaPoint(q, bits = 96) {
  noPole(q, "gamma");
  if (isInteger(q) && q.numerator <= 2000n)
    return Iv.point(new Rational(fact(Number(q.numerator) - 1)));
  const wp = bits + 40;
  const N = shiftTo(q, bits);
  let prod = ONE3;
  for (let j = 0;j < N; j++)
    prod = prod.multiply(q.add(RN(j)));
  const L = stirling(q.add(RN(N)), wp);
  const G = new Iv(expPoint(L.lo, wp).lo, expPoint(L.hi, wp).hi);
  return G.scale(prod.reciprocal()).roundOut(bits + 4, 6000);
}
function polygammaPoint(m, q, bits = 96) {
  noPole(q, m === 0 ? "digamma" : "polygamma");
  const wp = bits + 40;
  const N = shiftTo(q, bits, m);
  const y = q.add(RN(N));
  const eps = pow22(-wp - 8 * m);
  const y2 = y.multiply(y);
  let s;
  let ypow;
  if (m === 0) {
    s = logPoint(y, wp).sub(Iv.point(y.multiply(TWO3).reciprocal()));
    ypow = y2;
  } else {
    const ym = y.pow(m);
    s = Iv.point(new Rational(fact(m - 1)).divide(ym).add(new Rational(fact(m)).divide(ym.multiply(y).multiply(TWO3))));
    ypow = ym.multiply(y2);
  }
  for (let k = 1;; k++) {
    const term = m === 0 ? bernoulli3(2 * k).divide(RN(2 * k).multiply(ypow)).negate() : bernoulli3(2 * k).multiply(new Rational(fact(2 * k + m - 1), fact(2 * k))).divide(ypow);
    if (le(term.abs(), eps) || k > 300) {
      const t = term.abs();
      s = s.add(new Iv(t.negate(), t));
      break;
    }
    s = s.add(Iv.point(term)).roundOut(wp + 8, 6000);
    ypow = ypow.multiply(y2);
  }
  if (m > 0 && m % 2 === 0)
    s = s.neg();
  if (N) {
    let acc = Iv.point(ZERO3);
    for (let j = 0;j < N; j++)
      acc = acc.add(Iv.point(q.add(RN(j)).pow(m + 1).reciprocal())).roundOut(wp + 8, 6000);
    const c = new Rational(m % 2 === 0 ? -fact(m) : fact(m));
    s = s.add(acc.scale(c));
  }
  return s.roundOut(bits + 4, 6000);
}
var fixed = (r, W) => {
  const n = r.numerator << W;
  const d = r.denominator;
  let lo = n / d;
  if (n < 0n && n % d !== 0n)
    lo -= 1n;
  return [lo, n % d === 0n ? lo : lo + 1n];
};
var cdiv2 = (n, d) => n % d === 0n ? n / d : n / d + 1n;
function besselJPoint(n, q, bits = 96) {
  if (!Number.isInteger(n))
    refuse5("bad-order", "besselJ needs an integer order");
  if (n < 0) {
    const r = besselJPoint(-n, q, bits);
    return n % 2 === 0 ? r : r.neg();
  }
  if (q.numerator === 0n)
    return Iv.point(n === 0 ? ONE3 : ZERO3);
  const x = q.abs();
  if (gt(x, RN(4096)))
    refuse5("too-large", "besselJ is only enclosed for |x| ≤ 4096");
  const W = BigInt(bits + 40 + Math.ceil(1.45 * x.toNumber()));
  const UNIT = 1n << W;
  const [hl, hh] = fixed(x.multiply(x).divide(RN(4)), W);
  let [tl, th] = fixed(x.divide(TWO3).pow(n).divide(new Rational(fact(n))), W);
  let lo = tl;
  let hi = th;
  for (let k = 1;; k++) {
    const d = BigInt(k) * BigInt(k + n);
    tl = tl * hl / (d << W);
    th = cdiv2(th * hh, d << W);
    if (k % 2) {
      lo -= th;
      hi -= tl;
    } else {
      lo += tl;
      hi += th;
    }
    if (th <= 1n && hh * 2n < d * UNIT)
      break;
  }
  let out = new Iv(new Rational(lo - 4n, UNIT), new Rational(hi + 4n, UNIT));
  if (q.numerator < 0n && n % 2)
    out = out.neg();
  return out.intersect(new Iv(RN(-1), ONE3)).roundOut(bits + 4, 6000);
}
function siPoint(q, bits = 96) {
  if (q.numerator === 0n)
    return Iv.point(ZERO3);
  const x = q.abs();
  if (gt(x, RN(4096)))
    refuse5("too-large", "Si is only enclosed for |x| ≤ 4096");
  const W = BigInt(bits + 40 + Math.ceil(1.45 * x.toNumber()));
  const UNIT = 1n << W;
  const [yl, yh] = fixed(x.multiply(x), W);
  let [pl, ph] = fixed(x, W);
  let lo = pl;
  let hi = ph;
  for (let k = 1;; k++) {
    const d = BigInt(2 * k) * BigInt(2 * k + 1);
    pl = pl * yl / (d << W);
    ph = cdiv2(ph * yh, d << W);
    const tl = pl / BigInt(2 * k + 1);
    const th = cdiv2(ph, BigInt(2 * k + 1));
    if (k % 2) {
      lo -= th;
      hi -= tl;
    } else {
      lo += tl;
      hi += th;
    }
    if (ph <= 1n && yh * 2n < d * UNIT)
      break;
  }
  const out = new Iv(new Rational(lo - 4n, UNIT), new Rational(hi + 4n, UNIT));
  return (q.numerator < 0n ? out.neg() : out).roundOut(bits + 4, 6000);
}
function fresnelPoint(q, bits = 96) {
  if (q.numerator === 0n)
    return { S: Iv.point(ZERO3), C: Iv.point(ZERO3) };
  const x = q.abs();
  const zf = Math.PI / 2 * x.toNumber() ** 2;
  if (zf > 3000)
    refuse5("too-large", "the Fresnel integrals are only enclosed for |x| ≤ 43");
  const Wn = bits + 40 + Math.ceil(1.45 * zf);
  const W = BigInt(Wn);
  const UNIT = 1n << W;
  const z = piIv(Wn + 8).scale(x.multiply(x).divide(TWO3));
  const zl = fixed(z.lo, W)[0];
  const zh = fixed(z.hi, W)[1];
  let ql = UNIT;
  let qh = UNIT;
  const sum = { C: [UNIT, UNIT], S: [0n, 0n] };
  for (let j = 1;; j++) {
    ql = ql * zl / (BigInt(j) << W);
    qh = cdiv2(qh * zh, BigInt(j) << W);
    const tl = ql / BigInt(2 * j + 1);
    const th = cdiv2(qh, BigInt(2 * j + 1));
    const target = j % 2 ? sum.S : sum.C;
    if ((j >> 1) % 2) {
      target[0] -= th;
      target[1] -= tl;
    } else {
      target[0] += tl;
      target[1] += th;
    }
    if (qh <= 1n && zh * 2n < BigInt(j) * UNIT)
      break;
  }
  const finish = ([lo, hi]) => {
    const iv = new Iv(new Rational(lo - 8n, UNIT), new Rational(hi + 8n, UNIT)).scale(x);
    return (q.numerator < 0n ? iv.neg() : iv).roundOut(bits + 4, 6000);
  };
  return { S: finish(sum.S), C: finish(sum.C) };
}
function sameGap(v, name) {
  if (le(v.lo, ZERO3)) {
    const n = v.lo.numerator / v.lo.denominator;
    if (le(new Rational(n), v.hi) && n <= 0n)
      refuse5("pole", `${name} has a pole in ${v}`);
  }
}
function polygammaIv(m, v, bits = 96) {
  if (v.isPoint)
    return polygammaPoint(m, v.lo, bits);
  if (m === 0) {
    sameGap(v, "digamma");
    return new Iv(polygammaPoint(0, v.lo, bits).lo, polygammaPoint(0, v.hi, bits).hi);
  }
  if (!gt(v.lo, ZERO3))
    refuse5("domain", "polygamma over an interval needs positive arguments");
  const a = polygammaPoint(m, v.lo, bits);
  const b = polygammaPoint(m, v.hi, bits);
  return a.hull(b);
}
var MIN_GAMMA = new Rational(8856031944n, 10000000000n);
function gammaIv(v, bits = 96) {
  if (v.isPoint)
    return gammaPoint(v.lo, bits);
  sameGap(v, "gamma");
  const a = gammaPoint(v.lo, bits);
  const b = gammaPoint(v.hi, bits);
  const M = max(a.mag, b.mag);
  const positive = gt(a.lo, ZERO3);
  let ends = positive ? new Iv(ZERO3, M) : new Iv(M.negate(), ZERO3);
  if (gt(v.lo, ZERO3))
    ends = new Iv(MIN_GAMMA, max(M, MIN_GAMMA));
  const slope = ends.mul(polygammaIv(0, v, bits));
  const mid = v.mid;
  const mean = gammaPoint(mid, bits).add(slope.mul(new Iv(v.lo.subtract(mid), v.hi.subtract(mid))));
  return (mean.intersect(ends) ?? ends).roundOut(bits + 4, 6000);
}
function lgammaIv(v, bits = 96) {
  if (v.isPoint)
    return lgammaPoint(v.lo, bits);
  if (!gt(v.lo, ZERO3))
    refuse5("domain", `lgamma needs positive arguments, got ${v}`);
  const a = lgammaPoint(v.lo, bits);
  const b = lgammaPoint(v.hi, bits);
  const mid = v.mid;
  const mean = lgammaPoint(mid, bits).add(polygammaIv(0, v, bits).mul(new Iv(v.lo.subtract(mid), v.hi.subtract(mid))));
  const top = max(a.hi, b.hi);
  return new Iv(mean.lo, lt(mean.hi, top) ? mean.hi : top).roundOut(bits + 4, 6000);
}
function lipschitz(point, bound) {
  return (v, bits = 96) => {
    if (v.isPoint)
      return point(v.lo, bits);
    const r = v.rad;
    const c = point(v.mid, bits);
    const iv = new Iv(c.lo.subtract(r), c.hi.add(r));
    return (iv.intersect(new Iv(bound.negate(), bound)) ?? iv).roundOut(bits + 4, 6000);
  };
}
var besselJIv = (n, v, bits) => lipschitz((q, b) => besselJPoint(n, q, b), ONE3)(v, bits);
var siIv = lipschitz(siPoint, RN(1852, 1000));
var fresnelSIv = lipschitz((q, b) => fresnelPoint(q, b).S, RN(72, 100));
var fresnelCIv = lipschitz((q, b) => fresnelPoint(q, b).C, RN(78, 100));
var floorD = (q, b) => floorDyadic(q, b);
var ceilD = (q, b) => ceilDyadic(q, b);
var UNIT = new Iv(ZERO3, ONE3);
var expIv = (v, wp) => new Iv(expPoint(v.lo, wp).lo, expPoint(v.hi, wp).hi);
function positiveSeries(first, ratio, settled, wp, grow) {
  const b = wp + 16 + grow;
  const eps = pow22(-wp);
  let lo = first;
  let hi = first;
  let sumLo = first;
  let sumHi = first;
  for (let n = 1;; n++) {
    if (n > 2000000)
      refuse5("budget", "series did not converge within the term budget");
    const rho = settled(n);
    if (rho !== null) {
      const tail = hi.multiply(rho).divide(ONE3.subtract(rho));
      if (le(tail, eps))
        return new Iv(sumLo, sumHi.add(ceilD(tail, b)));
    }
    const r = ratio(n);
    lo = floorD(lo.multiply(r), b);
    hi = ceilD(hi.multiply(r), b);
    sumLo = sumLo.add(lo);
    sumHi = sumHi.add(hi);
  }
}
function gammaPPoint(a, x, bits = 96) {
  if (!gt(a, ZERO3))
    refuse5("domain", `the incomplete gamma function needs a positive shape, got ${a}`);
  if (lt(x, ZERO3))
    refuse5("domain", `the incomplete gamma function needs x ≥ 0, got ${x}`);
  if (x.numerator === 0n)
    return Iv.point(ZERO3);
  const af = a.toNumber();
  const xf = x.toNumber();
  if (xf > af + 1) {
    const est = ((af - 1) * Math.log(xf) - xf - lgammaFloat(af) + Math.log(xf / (xf - af + 1))) / Math.LN2;
    if (est < -(bits + 12)) {
      const lead = logPoint(x, 64).scale(a.subtract(ONE3)).sub(Iv.point(x)).sub(lgammaPoint(a, 64));
      const factor = x.divide(x.subtract(a).add(ONE3));
      const bound = expIv(lead, 64).scale(factor);
      if (le(bound.hi, pow22(-(bits + 6))))
        return new Iv(ONE3.subtract(bound.hi), ONE3).roundOut(bits + 4, 6000);
    }
  }
  const grow = Math.max(0, Math.ceil(xf * 1.4427)) + 2;
  const wp = bits + 40 + Math.max(0, Math.ceil(Math.log2(af + 1)));
  const sum = positiveSeries(a.reciprocal(), (n) => x.divide(a.add(RN(n))), (n) => {
    const r = x.divide(a.add(RN(n)));
    return lt(r, ONE3) ? r : null;
  }, wp, grow);
  const lead = logPoint(x, wp).scale(a).sub(Iv.point(x)).sub(lgammaPoint(a, wp));
  return (expIv(lead, wp).mul(sum).intersect(UNIT) ?? UNIT).roundOut(bits + 4, 6000);
}
function betaIPoint(x, a, b, bits = 96) {
  if (!gt(a, ZERO3) || !gt(b, ZERO3))
    refuse5("domain", `the incomplete beta function needs positive parameters, got ${a} and ${b}`);
  if (lt(x, ZERO3) || gt(x, ONE3))
    refuse5("domain", `the incomplete beta function needs 0 ≤ x ≤ 1, got ${x}`);
  if (x.numerator === 0n)
    return Iv.point(ZERO3);
  if (x.compareTo(ONE3) === 0)
    return Iv.point(ONE3);
  if (gt(x, HALF2)) {
    const other = betaIPoint(ONE3.subtract(x), b, a, bits);
    return new Iv(ONE3.subtract(other.hi), ONE3.subtract(other.lo));
  }
  const ab = a.add(b);
  const ratio = (n) => x.multiply(ab.add(RN(n - 1))).divide(a.add(RN(n)));
  const [af, bf, xf] = [a.toNumber(), b.toNumber(), x.toNumber()];
  let climb = 0;
  let top = 0;
  for (let n = 1;n < 5000000; n++) {
    const r = xf * (af + bf + n - 1) / (af + n);
    if (r <= 1)
      break;
    climb += Math.log2(r);
    top = Math.max(top, climb);
  }
  const grow = Math.ceil(top) + 2;
  const wp = bits + 40;
  const bLarge = gt(b, ONE3);
  const sum = positiveSeries(ONE3, ratio, (n) => {
    const next = ratio(n + 1);
    const rho = bLarge ? next : max(next, x);
    return lt(rho, ONE3) ? rho : null;
  }, wp, grow);
  const lnB = lgammaPoint(a, wp).add(lgammaPoint(b, wp)).sub(lgammaPoint(ab, wp));
  const lead = logPoint(x, wp).scale(a).add(logPoint(ONE3.subtract(x), wp).scale(b)).sub(lnB);
  return (expIv(lead, wp).scale(a.reciprocal()).mul(sum).intersect(UNIT) ?? UNIT).roundOut(bits + 4, 6000);
}
var LANCZOS = [0.9999999999998099, 676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 0.000009984369578019572, 0.00000015056327351493116];
function gammaFloat(x) {
  if (x < 0.5)
    return Math.PI / (Math.sin(Math.PI * x) * gammaFloat(1 - x));
  if (Number.isInteger(x) && x <= 171) {
    let r = 1;
    for (let k = 2;k < x; k++)
      r *= k;
    return r;
  }
  const y = x - 1;
  let a = LANCZOS[0];
  for (let i = 1;i < 9; i++)
    a += LANCZOS[i] / (y + i);
  const t = y + 7.5;
  return Math.sqrt(2 * Math.PI) * t ** (y + 0.5) * Math.exp(-t) * a;
}
function lgammaFloat(x) {
  if (!(x > 0))
    return NaN;
  if (x < 0.5)
    return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgammaFloat(1 - x);
  const y = x - 1;
  let a = LANCZOS[0];
  for (let i = 1;i < 9; i++)
    a += LANCZOS[i] / (y + i);
  const t = y + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (y + 0.5) * Math.log(t) - t + Math.log(a);
}
function digammaFloat(x) {
  if (Number.isInteger(x) && x <= 0)
    return NaN;
  let s = 0;
  while (x < 8) {
    s -= 1 / x;
    x += 1;
  }
  const i = 1 / (x * x);
  return s + Math.log(x) - 0.5 / x - i * (1 / 12 - i * (1 / 120 - i * (1 / 252 - i * (1 / 240 - i / 132))));
}
function trigammaFloat(x) {
  if (Number.isInteger(x) && x <= 0)
    return NaN;
  let s = 0;
  while (x < 8) {
    s += 1 / (x * x);
    x += 1;
  }
  const i = 1 / (x * x);
  return s + 1 / x + i / 2 + i / x * (1 / 6 - i * (1 / 30 - i * (1 / 42 - i * (1 / 30 - i * 5 / 66))));
}
function besselJFloat(n, x) {
  const N = 2 * Math.ceil(Math.abs(x)) + 2 * Math.abs(n) + 48;
  let s = 0;
  for (let k = 0;k < N; k++) {
    const t = 2 * Math.PI * k / N;
    s += Math.cos(n * t - x * Math.sin(t));
  }
  return s / N;
}
var GX = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363];
var GW = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
function gauss(g, a, b, panels) {
  const h = (b - a) / panels;
  let s = 0;
  for (let k = 0;k < panels; k++) {
    const m = a + (k + 0.5) * h;
    for (let i = 0;i < 4; i++)
      s += GW[i] * (g(m - GX[i] * h / 2) + g(m + GX[i] * h / 2));
  }
  return s * h / 2;
}
var siFloat = (x) => gauss((t) => t === 0 ? 1 : Math.sin(t) / t, 0, x, Math.ceil(Math.abs(x) / 2) + 1);
var fresnelSFloat = (x) => gauss((t) => Math.sin(Math.PI * t * t / 2), 0, x, Math.ceil(x * x) + 2);
var fresnelCFloat = (x) => gauss((t) => Math.cos(Math.PI * t * t / 2), 0, x, Math.ceil(x * x) + 2);

// ../shelf/analytic/src/enclose.js
var out = (iv) => iv.toRationalInterval();
function monotone(pointFn, check) {
  return (x, bits = 96) => {
    const v = Iv.from(x);
    if (check)
      check(v);
    if (v.isPoint)
      return out(pointFn(v.lo, bits));
    return out(new Iv(pointFn(v.lo, bits).lo, pointFn(v.hi, bits).hi));
  };
}
var enclose2 = {
  exp: monotone(expPoint),
  log: monotone(logPoint, (v) => {
    if (le(v.lo, ZERO3))
      refuse5("domain", `log needs positive arguments, got ${v}`);
  }),
  sqrt: monotone(sqrtPoint, (v) => {
    if (lt(v.lo, ZERO3))
      refuse5("domain", `sqrt needs non-negative arguments, got ${v}`);
  }),
  atan: monotone(atanPoint),
  sin(x, bits = 96) {
    const v = Iv.from(x);
    if (v.isPoint)
      return out(sinCosPoint(v.lo, bits).sin);
    if (gt(v.width, rat(6)))
      return out(new Iv(rat(-1), ONE3));
    return pieces(v, bits, sin3, new Iv(rat(-1), ONE3));
  },
  cos(x, bits = 96) {
    const v = Iv.from(x);
    if (v.isPoint)
      return out(sinCosPoint(v.lo, bits).cos);
    if (gt(v.width, rat(6)))
      return out(new Iv(rat(-1), ONE3));
    return pieces(v, bits, cos3, new Iv(rat(-1), ONE3));
  },
  tan(x, bits = 96) {
    const v = Iv.from(x);
    if (v.isPoint) {
      const { sin, cos } = sinCosPoint(v.lo, bits + 8);
      return out(sin.div(cos).roundOut(bits + 4));
    }
    return pieces(v, bits, tan3);
  }
};
var unitCheck = (name) => (v) => {
  if (lt(v.lo, rat(-1)) || gt(v.hi, ONE3))
    refuse5("domain", `${name} needs arguments in [-1, 1], got ${v}`);
};
enclose2.asin = monotone(asinPoint, unitCheck("asin"));
enclose2.acos = (x, bits = 96) => {
  const v = Iv.from(x);
  unitCheck("acos")(v);
  return out(v.isPoint ? acosPoint(v.lo, bits) : new Iv(acosPoint(v.hi, bits).lo, acosPoint(v.lo, bits).hi));
};
enclose2.cbrt = monotone((q, bits) => rootPoint(q, 3, bits));
enclose2.erf = monotone(erfPoint);
enclose2.gamma = (x, bits = 96) => out(gammaIv(Iv.from(x), bits));
enclose2.lgamma = (x, bits = 96) => out(lgammaIv(Iv.from(x), bits));
enclose2.digamma = (x, bits = 96) => out(polygammaIv(0, Iv.from(x), bits));
enclose2.polygamma = (m, x, bits = 96) => out(polygammaIv(m, Iv.from(x), bits));
enclose2.beta = (a, b, bits = 96) => {
  const A = Iv.from(a);
  const B = Iv.from(b);
  return out(gammaIv(A, bits + 8).mul(gammaIv(B, bits + 8)).div(gammaIv(A.add(B), bits + 8)).roundOut(bits + 4));
};
var pointOnly = (v, name, what) => {
  const iv = Iv.from(v);
  if (!iv.isPoint)
    refuse5("unsupported", `${name} takes ${what} as an exact number, not an interval`);
  return iv.lo;
};
enclose2.gammaP = (a, x, bits = 96) => {
  const A = pointOnly(a, "gammaP", "the shape a");
  const v = Iv.from(x);
  return out(v.isPoint ? gammaPPoint(A, v.lo, bits) : new Iv(gammaPPoint(A, v.lo, bits).lo, gammaPPoint(A, v.hi, bits).hi));
};
enclose2.gammaQ = (a, x, bits = 96) => {
  const p = enclose2.gammaP(a, x, bits);
  return new RationalInterval(ONE3.subtract(p.high), ONE3.subtract(p.low));
};
enclose2.betaI = (x, a, b, bits = 96) => {
  const A = pointOnly(a, "betaI", "the parameter a");
  const B = pointOnly(b, "betaI", "the parameter b");
  const v = Iv.from(x);
  return out(v.isPoint ? betaIPoint(v.lo, A, B, bits) : new Iv(betaIPoint(v.lo, A, B, bits).lo, betaIPoint(v.hi, A, B, bits).hi));
};
enclose2.besselJ = (n, x, bits = 96) => out(besselJIv(n, Iv.from(x), bits));
enclose2.Si = (x, bits = 96) => out(siIv(Iv.from(x), bits));
enclose2.fresnelS = (x, bits = 96) => out(fresnelSIv(Iv.from(x), bits));
enclose2.fresnelC = (x, bits = 96) => out(fresnelCIv(Iv.from(x), bits));
enclose2.erfc = (x, bits = 96) => {
  const v = Iv.from(x);
  return out(Iv.point(ONE3).sub(new Iv(erfPoint(v.lo, bits).lo, erfPoint(v.hi, bits).hi)));
};
enclose2.log1p = (x, bits = 96) => enclose2.log(Iv.from(x).add(ONE3), bits);
enclose2.sinh = (x, bits = 96) => {
  const v = Iv.from(x);
  const f = (q) => {
    const e = expPoint(q, bits + 8);
    return e.sub(e.recip()).scale(HALF2);
  };
  return out(v.isPoint ? f(v.lo).roundOut(bits + 4) : new Iv(f(v.lo).lo, f(v.hi).hi));
};
enclose2.cosh = (x, bits = 96) => {
  const v = Iv.from(x);
  const f = (q) => {
    const e = expPoint(q, bits + 8);
    return e.add(e.recip()).scale(HALF2);
  };
  if (v.isPoint)
    return out(f(v.lo).roundOut(bits + 4));
  const a = f(v.lo);
  const b = f(v.hi);
  const lo = v.containsZero() ? ONE3 : lt(a.lo, b.lo) ? a.lo : b.lo;
  return out(new Iv(lo, gt(a.hi, b.hi) ? a.hi : b.hi));
};
enclose2.tanh = (x, bits = 96) => {
  const v = Iv.from(x);
  const f = (q) => {
    const e = expPoint(q.multiply(TWO3), bits + 8);
    return e.sub(ONE3).div(e.add(ONE3));
  };
  return out(v.isPoint ? f(v.lo).roundOut(bits + 4) : new Iv(f(v.lo).lo, f(v.hi).hi));
};
function pieces(v, bits, fn, clamp) {
  const n = Math.max(1, Math.min(64, Math.ceil(v.width.multiply(TWO3).toNumber())));
  const step = v.width.divide(new Rational(BigInt(n)));
  let acc = null;
  for (let i = 0;i < n; i++) {
    const a = v.lo.add(step.multiply(new Rational(BigInt(i))));
    const b = i === n - 1 ? v.hi : a.add(step);
    const m = fn(TaylorModel2.x(Domain2(new Iv(a, b)), { order: 10, bits }));
    const r = m.bound(6);
    acc = acc ? acc.hull(r) : r;
  }
  if (clamp)
    acc = acc.intersect(clamp) ?? acc;
  return out(acc.roundOut(bits + 4));
}
var constants2 = {
  pi: (bits = 96) => out(piIv(bits)),
  e: (bits = 96) => out(expPoint(ONE3, bits))
};
// ../shelf/analytic/src/expr.js
var num2 = (value) => ({ type: "num", value: toRational2(value) });
var v2 = (name) => ({ type: "var", name });
var op2 = (o, ...args) => ({ type: "op", op: o, args });
var call2 = (name, ...args) => ({ type: "call", name, args });
function toRational2(value) {
  if (value instanceof Rational)
    return value;
  if (typeof value === "bigint")
    return new Rational(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value))
      throw new RangeError(`not a finite number: ${value}`);
    return parseDecimalString(String(value));
  }
  if (typeof value === "string")
    return parseDecimalString(value.trim());
  if (value && typeof value.numerator === "bigint")
    return new Rational(value.numerator, value.denominator);
  throw new TypeError(`cannot read ${value} as a rational`);
}
function parseDecimalString(s) {
  const frac = /^([+-]?\d+)\s*\/\s*(\d+)$/.exec(s);
  if (frac)
    return new Rational(BigInt(frac[1]), BigInt(frac[2]));
  const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s);
  if (!m || m[2] === "" && (m[3] ?? "") === "")
    throw new SyntaxError(`not a number: ${s}`);
  const digits = (m[2] || "0") + (m[3] ?? "");
  let n = BigInt(digits) * (m[1] === "-" ? -1n : 1n);
  let d = 10n ** BigInt((m[3] ?? "").length);
  const e = m[4] ? Number(m[4]) : 0;
  if (e > 0)
    n *= 10n ** BigInt(e);
  else if (e < 0)
    d *= 10n ** BigInt(-e);
  return new Rational(n, d);
}
var FUNCTIONS2 = new Set([
  "sin",
  "cos",
  "tan",
  "exp",
  "ln",
  "log",
  "sqrt",
  "abs",
  "min",
  "max",
  "atan",
  "log1p",
  "sinh",
  "cosh",
  "tanh",
  "asin",
  "acos",
  "cbrt",
  "erf",
  "gamma",
  "lgamma",
  "digamma",
  "trigamma",
  "beta",
  "besselJ",
  "Si",
  "fresnelS",
  "fresnelC",
  "erfc",
  "heaviside",
  "dirac"
]);
var BINARY = new Set(["min", "max", "beta", "besselJ"]);
function specialCall(name, args, text) {
  if (BINARY.has(name) !== (args.length === 2))
    throw new SyntaxError(`${name} takes ${BINARY.has(name) ? "two arguments" : "one argument"} in ${text}`);
  if (name === "erfc")
    return op2("-", num2(1), call2("erf", args[0]));
  if (name === "beta")
    return op2("/", op2("*", call2("gamma", args[0]), call2("gamma", args[1])), call2("gamma", op2("+", args[0], args[1])));
  if (name === "besselJ") {
    const n = constantRational(args[0]);
    if (n === null || n.denominator !== 1n)
      throw new SyntaxError(`besselJ(n, x) needs a whole number n in ${text}`);
    return call2("besselJ", num2(n), args[1]);
  }
  return call2(name, ...args);
}
var ALIASES = { arcsin: "asin", arccos: "acos", arctan: "atan", arcsinh: "asinh", arccosh: "acosh", arctanh: "atanh" };
var ONE_ = () => num2(1);
var REWRITES = {
  sec: (u) => op2("/", ONE_(), call2("cos", u)),
  csc: (u) => op2("/", ONE_(), call2("sin", u)),
  cot: (u) => op2("/", call2("cos", u), call2("sin", u)),
  sech: (u) => op2("/", ONE_(), call2("cosh", u)),
  csch: (u) => op2("/", ONE_(), call2("sinh", u)),
  coth: (u) => op2("/", call2("cosh", u), call2("sinh", u)),
  asinh: (u) => call2("log", op2("+", u, call2("sqrt", op2("+", op2("^", u, num2(2)), ONE_())))),
  acosh: (u) => call2("log", op2("+", u, call2("sqrt", op2("-", op2("^", u, num2(2)), ONE_())))),
  atanh: (u) => op2("/", call2("log", op2("/", op2("+", ONE_(), u), op2("-", ONE_(), u))), num2(2))
};
var CONSTANTS2 = new Set(["pi", "e"]);
function parse3(text) {
  const toks = tokenize(text);
  let i = 0;
  const peek = () => toks[i];
  const next = () => toks[i++];
  const expect = (t) => {
    const k = next();
    if (!k || k.t !== t)
      throw new SyntaxError(`expected ${t} at ${k ? k.pos : text.length} in ${text}`);
    return k;
  };
  function expr() {
    let left = term();
    while (peek() && (peek().t === "+" || peek().t === "-")) {
      const o = next().t;
      left = op2(o, left, term());
    }
    return left;
  }
  const startsFactor = (k) => k && (k.t === "num" || k.t === "name" || k.t === "(");
  function term() {
    let left = unary();
    for (;; ) {
      const k = peek();
      if (k && (k.t === "*" || k.t === "/")) {
        next();
        left = op2(k.t, left, unary());
      } else if (startsFactor(k)) {
        left = op2("*", left, power());
      } else
        return left;
    }
  }
  function unary() {
    if (peek() && peek().t === "-") {
      next();
      return op2("neg", unary());
    }
    if (peek() && peek().t === "+") {
      next();
      return unary();
    }
    return power();
  }
  function power() {
    const base = primary();
    if (peek() && peek().t === "^") {
      next();
      return op2("^", base, unary());
    }
    return base;
  }
  function primary() {
    const k = next();
    if (!k)
      throw new SyntaxError(`unexpected end of ${text}`);
    if (k.t === "num")
      return { type: "num", value: parseDecimalString(k.v) };
    if (k.t === "(") {
      const e = expr();
      expect(")");
      return e;
    }
    if (k.t === "name") {
      if (ALIASES[k.v])
        k.v = ALIASES[k.v];
      if (!FUNCTIONS2.has(k.v) && k.v.endsWith("x") && FUNCTIONS2.has(k.v.slice(0, -1)) && !(peek() && peek().t === "(")) {
        return call2(k.v.slice(0, -1), v2("x"));
      }
      if (FUNCTIONS2.has(k.v)) {
        if (peek() && peek().t === "(") {
          next();
          const args = [expr()];
          while (peek() && peek().t === ",") {
            next();
            args.push(expr());
          }
          expect(")");
          return specialCall(k.v, args, text);
        }
        return specialCall(k.v, [power()], text);
      }
      if (REWRITES[k.v]) {
        if (peek() && peek().t === "(") {
          next();
          const arg = expr();
          if (peek() && peek().t === ",")
            throw new SyntaxError(`${k.v} takes one argument in ${text}`);
          expect(")");
          return REWRITES[k.v](arg);
        }
        return REWRITES[k.v](power());
      }
      if (CONSTANTS2.has(k.v))
        return { type: "const", name: k.v };
      if (k.v.length >= 3 && peek() && peek().t === "(" && peek().pos === k.pos + k.v.length) {
        throw new SyntaxError(`unknown function ${k.v} at ${k.pos} in ${text} (write a product with *)`);
      }
      return v2(k.v);
    }
    throw new SyntaxError(`unexpected ${k.t} at ${k.pos} in ${text}`);
  }
  const result = expr();
  if (i < toks.length)
    throw new SyntaxError(`unexpected ${toks[i].t} at ${toks[i].pos} in ${text}`);
  return result;
}
function tokenize(text) {
  const out = [];
  const re = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|([A-Za-z][A-Za-z0-9_]*)|(\*\*|[-+*/^(),]))/y;
  let pos = 0;
  while (pos < text.length) {
    if (/^\s*$/.test(text.slice(pos)))
      break;
    re.lastIndex = pos;
    const m = re.exec(text);
    if (!m)
      throw new SyntaxError(`cannot read ${JSON.stringify(text.slice(pos))}`);
    const at = m.index + (m[0].length - (m[1] ?? m[2] ?? m[3]).length);
    if (m[1] && /^[.\d]/.test(text.slice(re.lastIndex)) && /\./.test(m[1])) {
      throw new SyntaxError(`a number with two decimal points at ${at} in ${text}`);
    }
    if (m[1])
      out.push({ t: "num", v: m[1], pos: at });
    else if (m[2])
      out.push({ t: "name", v: m[2], pos: at });
    else
      out.push({ t: m[3] === "**" ? "^" : m[3], pos: at });
    pos = re.lastIndex;
  }
  return out;
}
function toAst3(x) {
  if (typeof x === "string")
    return parse3(x);
  if (x && typeof x === "object" && typeof x.type === "string")
    return x;
  throw new TypeError("expected an expression string or AST");
}
function freeVariables2(ast, out = new Set) {
  if (ast.type === "var")
    out.add(ast.name);
  else if (ast.args)
    for (const a of ast.args)
      freeVariables2(a, out);
  return out;
}
function constantRational(ast, env = null) {
  switch (ast.type) {
    case "num":
      return ast.value;
    case "var":
      return env && env[ast.name] instanceof Rational ? env[ast.name] : null;
    case "op": {
      const a = ast.args.map((x) => constantRational(x, env));
      if (a.some((q) => q === null))
        return null;
      switch (ast.op) {
        case "+":
          return a[0].add(a[1]);
        case "-":
          return a[0].subtract(a[1]);
        case "*":
          return a[0].multiply(a[1]);
        case "/":
          return isZero2(a[1]) ? null : a[0].divide(a[1]);
        case "neg":
          return a[0].negate();
        case "^": {
          if (a[1].denominator !== 1n)
            return null;
          const k = Number(a[1].numerator);
          if (Math.abs(k) > 4096 || k <= 0 && isZero2(a[0]))
            return null;
          return a[0].pow(k);
        }
      }
    }
  }
  return null;
}
var PREC = { "+": 1, "-": 1, "*": 2, "/": 2, neg: 3, "^": 4 };
function format2(ast) {
  const go = (n, outer = 0, rightSide = false) => {
    let s;
    let p;
    switch (n.type) {
      case "num": {
        const q = n.value;
        s = q.denominator === 1n ? q.numerator.toString() : `${q.numerator}/${q.denominator}`;
        p = q.denominator !== 1n ? 2 : q.numerator < 0n ? 3 : 5;
        break;
      }
      case "var":
      case "const":
        s = n.name;
        p = 5;
        break;
      case "call":
        s = `${n.name}(${n.args.map((a) => go(a)).join(", ")})`;
        p = 5;
        break;
      case "op": {
        p = PREC[n.op];
        if (n.op === "neg")
          s = `-${go(n.args[0], 3)}`;
        else if (n.op === "^")
          s = `${go(n.args[0], 5)}^${go(n.args[1], 3)}`;
        else {
          const sym = n.op === "*" ? "*" : ` ${n.op} `;
          const l = go(n.args[0], p);
          const r = go(n.args[1], p, true);
          s = n.op === "*" || n.op === "/" ? `${l}${n.op === "*" ? "*" : "/"}${r}` : `${l}${sym}${r}`;
        }
        break;
      }
    }
    const needs = p < outer || rightSide && p === outer && (outer === 1 || outer === 2);
    return needs ? `(${s})` : s;
  };
  return go(ast);
}
function erfFloat2(x) {
  const a = Math.abs(x);
  let r;
  if (a < 3) {
    let term = a;
    let sum = a;
    for (let k = 1;k < 120; k++) {
      term *= -a * a / k;
      sum += term / (2 * k + 1);
    }
    r = 2 / Math.sqrt(Math.PI) * sum;
  } else {
    let f = 0;
    for (let k = 60;k >= 1; k--)
      f = k / 2 / (a + f);
    r = 1 - Math.exp(-a * a) / Math.sqrt(Math.PI) / (a + f);
  }
  return x < 0 ? -r : r;
}
var FLOAT_FNS = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log,
  sqrt: Math.sqrt,
  abs: Math.abs,
  atan: Math.atan,
  log1p: Math.log1p,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  asin: Math.asin,
  acos: Math.acos,
  cbrt: Math.cbrt,
  erf: erfFloat2,
  gamma: gammaFloat,
  lgamma: lgammaFloat,
  digamma: digammaFloat,
  trigamma: trigammaFloat,
  Si: siFloat,
  fresnelS: fresnelSFloat,
  fresnelC: fresnelCFloat
};
function compileFloat3(ast) {
  const go = (n) => {
    switch (n.type) {
      case "num": {
        const c = n.value.toNumber();
        return () => c;
      }
      case "const": {
        const c = n.name === "pi" ? Math.PI : Math.E;
        return () => c;
      }
      case "var": {
        const name = n.name;
        return (env) => {
          const x = env[name];
          if (x === undefined)
            throw new ReferenceError(`no value for ${name}`);
          return x;
        };
      }
      case "op": {
        const [a, b] = n.args.map(go);
        switch (n.op) {
          case "+":
            return (e) => a(e) + b(e);
          case "-":
            return (e) => a(e) - b(e);
          case "*":
            return (e) => a(e) * b(e);
          case "/":
            return (e) => a(e) / b(e);
          case "neg":
            return (e) => -a(e);
          case "^": {
            const q = constantRational(n.args[1]);
            if (q !== null && q.denominator !== 1n && q.denominator % 2n === 1n) {
              const ex = q.toNumber();
              const sgn = q.numerator % 2n === 0n ? 1 : -1;
              return (e) => {
                const x = a(e);
                return x < 0 ? sgn * Math.pow(-x, ex) : Math.pow(x, ex);
              };
            }
            return (e) => Math.pow(a(e), b(e));
          }
        }
        break;
      }
      case "call": {
        const [a, b] = n.args.map(go);
        const f = FLOAT_FNS[n.name];
        if (f)
          return (e) => f(a(e));
        if (n.name === "besselJ") {
          const order = Number(n.args[0].value.numerator);
          return (e) => besselJFloat(order, b(e));
        }
        if (n.name === "min")
          return (e) => Math.min(a(e), b(e));
        if (n.name === "max")
          return (e) => Math.max(a(e), b(e));
        break;
      }
    }
    throw new Error(`cannot compile ${n.type} ${n.op ?? n.name ?? ""}`);
  };
  return go(ast);
}
function floatEnv(params = {}) {
  const out = {};
  for (const [k, val] of Object.entries(params)) {
    if (typeof val === "number")
      out[k] = val;
    else {
      const iv = Iv.from(typeof val === "string" ? toRational2(val) : val);
      out[k] = iv.mid.toNumber();
    }
  }
  return out;
}
function modelOf2(ast, env, base) {
  const settings = { order: base.order, bits: base.bits };
  const lift = (val) => val instanceof TaylorModel2 ? val : TaylorModel2.constant(base.domain, val, settings);
  const go = (n) => {
    switch (n.type) {
      case "num":
        return lift(n.value);
      case "const":
        return lift(n.name === "pi" ? constants2.pi(base.bits + 8) : constants2.e(base.bits + 8));
      case "var": {
        const val = env[n.name];
        if (val === undefined)
          refuse5("unbound", `no value for ${n.name}`);
        return lift(typeof val === "string" ? toRational2(val) : val);
      }
      case "op": {
        if (n.op === "^")
          return powerOf(n);
        const [a, b] = n.args.map(go);
        switch (n.op) {
          case "+":
            return a.add(b);
          case "-":
            return a.subtract(b);
          case "*":
            return a.multiply(b);
          case "/":
            return a.divide(b);
          case "neg":
            return a.negate();
        }
        break;
      }
      case "call": {
        const args = n.args.map(go);
        const [a, b] = args;
        switch (n.name) {
          case "ln":
          case "log":
            return log3(a);
          case "abs": {
            const r = a.bound(4);
            if (ge(r.lo, ZERO3))
              return a;
            if (le(r.hi, ZERO3))
              return a.negate();
            return refuse5("not-smooth", `abs is not smooth here: its argument's range ${r} contains 0; split the domain at the zero`);
          }
          case "min":
          case "max": {
            const r = a.subtract(b).bound(4);
            const aBig = ge(r.lo, ZERO3);
            const bBig = le(r.hi, ZERO3);
            if (!aBig && !bBig)
              return refuse5("not-smooth", `${n.name} is not smooth here: its arguments cross; split the domain where they meet`);
            return n.name === "max" === aBig ? a : b;
          }
          default:
            if (exports_elementary[n.name])
              return exports_elementary[n.name](a);
        }
        break;
      }
    }
    return refuse5("bad-expression", `cannot model ${n.type} ${n.op ?? n.name ?? ""}`);
  };
  const powerOf = (n) => {
    const q = constantRational(n.args[1]);
    const a = go(n.args[0]);
    if (q !== null) {
      if (isZero2(q)) {
        const r = a.bound(4);
        if (r.containsZero())
          refuse5("zero-power", "0^0 is undefined: the base of ^0 can be 0 on this domain");
        return lift(ONE3);
      }
      return power2(a, q);
    }
    return exp3(go(n.args[1]).multiply(log3(a)));
  };
  return go(ast);
}
var ZN = () => num2(0n);
var ON = () => num2(1n);
var isNum = (n, q) => n.type === "num" && (q === undefined || n.value.compareTo(toRational2(q)) === 0);
var S = {
  add(a, b) {
    if (isNum(a, 0))
      return b;
    if (isNum(b, 0))
      return a;
    if (a.type === "num" && b.type === "num")
      return num2(a.value.add(b.value));
    if (b.type === "op" && b.op === "neg")
      return S.sub(a, b.args[0]);
    if (b.type === "num" && b.value.numerator < 0n)
      return S.sub(a, num2(b.value.negate()));
    return op2("+", a, b);
  },
  sub(a, b) {
    if (isNum(b, 0))
      return a;
    if (isNum(a, 0))
      return S.neg(b);
    if (a.type === "num" && b.type === "num")
      return num2(a.value.subtract(b.value));
    if (b.type === "op" && b.op === "neg")
      return S.add(a, b.args[0]);
    if (b.type === "num" && b.value.numerator < 0n)
      return S.add(a, num2(b.value.negate()));
    return op2("-", a, b);
  },
  neg(a) {
    if (a.type === "num")
      return num2(a.value.negate());
    if (a.type === "op" && a.op === "neg")
      return a.args[0];
    return op2("neg", a);
  },
  mul(a, b) {
    if (isNum(a, 0) || isNum(b, 0))
      return ZN();
    if (isNum(a, 1))
      return b;
    if (isNum(b, 1))
      return a;
    if (isNum(a, -1))
      return S.neg(b);
    if (isNum(b, -1))
      return S.neg(a);
    if (a.type === "num" && b.type === "num")
      return num2(a.value.multiply(b.value));
    if (b.type === "num")
      return S.mul(b, a);
    if (a.type === "op" && a.op === "neg")
      return S.neg(S.mul(a.args[0], b));
    if (b.type === "op" && b.op === "neg")
      return S.neg(S.mul(a, b.args[0]));
    return op2("*", a, b);
  },
  div(a, b) {
    if (isNum(a, 0))
      return ZN();
    if (isNum(b, 1))
      return a;
    if (a.type === "num" && b.type === "num" && !isZero2(b.value))
      return num2(a.value.divide(b.value));
    if (a.type === "op" && a.op === "neg")
      return S.neg(S.div(a.args[0], b));
    if (a.type === "num" && a.value.numerator < 0n)
      return S.neg(S.div(num2(a.value.negate()), b));
    return op2("/", a, b);
  },
  pow(a, b) {
    if (isNum(b, 1))
      return a;
    if (a.type === "op" && a.op === "^" && a.args[1].type === "num" && b.type === "num" && a.args[1].value.denominator === 1n && b.value.denominator === 1n) {
      return S.pow(a.args[0], num2(a.args[1].value.multiply(b.value)));
    }
    return op2("^", a, b);
  }
};
var depends = (n, name) => freeVariables2(n).has(name);
var TOTAL_CALLS = new Set(["sin", "cos", "exp", "atan", "sinh", "cosh", "tanh", "abs", "min", "max", "cbrt", "erf", "besselJ", "Si", "fresnelS", "fresnelC"]);
function isTotal(n) {
  if (n.type === "num" || n.type === "var" || n.type === "const")
    return true;
  if (n.type === "call")
    return TOTAL_CALLS.has(n.name) && n.args.every(isTotal);
  if (n.op === "/")
    return false;
  if (n.op === "^") {
    const e = n.args[1];
    return e.type === "num" && e.value.denominator === 1n && e.value.numerator > 0n && isTotal(n.args[0]);
  }
  return n.args.every(isTotal);
}
var sameTree = (a, b) => format2(a) === format2(b);
function simplify3(ast) {
  const isPosInt = (e) => e.type === "num" && e.value.denominator === 1n && e.value.numerator > 0n;
  const split = (t) => {
    if (t.type === "num")
      return [t.value, null];
    if (t.type === "op" && t.op === "neg") {
      const [c, core] = split(t.args[0]);
      return [c.negate(), core];
    }
    if (t.type === "op" && t.op === "*") {
      const fs = [];
      const flat = (u) => u.type === "op" && u.op === "*" ? u.args.forEach(flat) : fs.push(u);
      flat(t);
      if (fs[0].type === "num" && fs.length > 1)
        return [fs[0].value, fs.slice(1).reduce((acc, f) => op2("*", acc, f))];
    }
    return [ONE3, t];
  };
  const withCoef = (c, rest) => {
    if (isZero2(c.subtract(ONE3)))
      return rest;
    if (isZero2(c.add(ONE3)))
      return op2("neg", rest);
    const fs = [];
    const flat = (u) => u.type === "op" && u.op === "*" ? u.args.forEach(flat) : fs.push(u);
    flat(rest);
    return fs.reduce((acc, f) => op2("*", acc, f), num2(c));
  };
  const product = (n) => {
    let c = ONE3;
    const fs = [];
    let keepZero = false;
    const push = (base, k) => {
      const hit = fs.find((f) => sameTree(f.base, base));
      if (hit)
        hit.k += k;
      else
        fs.push({ base, k });
    };
    const walk = (t) => {
      if (t.type === "op" && t.op === "*")
        return t.args.forEach(walk);
      if (t.type === "op" && t.op === "neg") {
        c = c.negate();
        return walk(t.args[0]);
      }
      const g = go(t);
      if (g.type === "num")
        c = c.multiply(g.value);
      else if (g.type === "op" && (g.op === "*" || g.op === "neg"))
        walk(g);
      else if (g.type === "op" && g.op === "^" && isPosInt(g.args[1]) && g.args[1].value.numerator < 1000n)
        push(g.args[0], Number(g.args[1].value.numerator));
      else
        push(g, 1);
    };
    n.args.forEach(walk);
    let rest = null;
    for (const f of fs) {
      const t = f.k === 1 ? f.base : op2("^", f.base, num2(BigInt(f.k)));
      rest = rest ? op2("*", rest, t) : t;
      if (!isTotal(f.base))
        keepZero = true;
    }
    if (!rest)
      return num2(c);
    if (isZero2(c))
      return keepZero ? op2("*", ZN(), rest) : ZN();
    return withCoef(c, rest);
  };
  const sum = (n) => {
    const terms = [];
    let constant = ZERO3;
    const walk = (t, sgn) => {
      if (t.type === "op" && t.op === "+") {
        walk(t.args[0], sgn);
        return walk(t.args[1], sgn);
      }
      if (t.type === "op" && t.op === "-") {
        walk(t.args[0], sgn);
        return walk(t.args[1], -sgn);
      }
      if (t.type === "op" && t.op === "neg")
        return walk(t.args[0], -sgn);
      const g = go(t);
      if (g.type === "op" && (g.op === "+" || g.op === "-"))
        return walk(g, sgn);
      let [c, core] = split(g);
      if (sgn < 0)
        c = c.negate();
      if (core === null) {
        if (!terms.some((x) => x.core === null))
          terms.push({ c: ZERO3, core: null });
        constant = constant.add(c);
      } else {
        const hit = terms.find((x) => x.core !== null && sameTree(x.core, core));
        if (hit)
          hit.c = hit.c.add(c);
        else
          terms.push({ c, core });
      }
    };
    walk(n, 1);
    let out = null;
    for (const term of terms) {
      const core = term.core;
      const c = core === null ? constant : term.c;
      if (core === null) {
        if (isZero2(c))
          continue;
        const mag = num2(c.abs());
        if (!out)
          out = num2(c);
        else
          out = c.numerator < 0n ? op2("-", out, mag) : op2("+", out, mag);
        continue;
      }
      if (isZero2(c)) {
        if (isTotal(core))
          continue;
        const z = op2("*", ZN(), core);
        out = out ? op2("+", out, z) : z;
        continue;
      }
      const mag = withCoef(c.abs(), core);
      if (!out)
        out = withCoef(c, core);
      else
        out = c.numerator < 0n ? op2("-", out, mag) : op2("+", out, mag);
    }
    return out ?? ZN();
  };
  const go = (n) => {
    if (n.type !== "op" && n.type !== "call")
      return n;
    if (n.type === "call")
      return call2(n.name, ...n.args.map(go));
    switch (n.op) {
      case "+":
      case "-":
        return sum(n);
      case "*":
        return product(n);
      case "neg":
        return product(op2("*", num2(-1n), n.args[0]));
      case "/": {
        const a = go(n.args[0]);
        const b = go(n.args[1]);
        if (isNum(a, 0) && !isTotal(b))
          return op2("/", a, b);
        const [ca, ua] = split(a);
        const [cb, ub] = split(b);
        if (isZero2(cb))
          return op2("/", a, b);
        const c = ca.divide(cb);
        const q = ub === null ? ua === null ? null : ua : op2("/", ua ?? ON(), ub);
        if (q === null)
          return num2(c);
        if (ua === null && ub !== null)
          return S.div(num2(c), ub);
        return S.mul(num2(c), q);
      }
      case "^": {
        const a = go(n.args[0]);
        const b = go(n.args[1]);
        if (isNum(b, 0))
          return op2("^", a, b);
        if (a.type === "num" && isPosInt(b) && b.value.numerator <= 64n)
          return num2(a.value.pow(Number(b.value.numerator)));
        return S.pow(a, b);
      }
      default:
        return op2(n.op, ...n.args.map(go));
    }
  };
  return go(toAst3(ast));
}
function derivative2(ast, name = "x") {
  const d = (n) => {
    if (!depends(n, name))
      return ZN();
    switch (n.type) {
      case "var":
        return ON();
      case "op": {
        const [a, b] = n.args;
        switch (n.op) {
          case "+":
            return S.add(d(a), d(b));
          case "-":
            return S.sub(d(a), d(b));
          case "neg":
            return S.neg(d(a));
          case "*":
            return S.add(S.mul(d(a), b), S.mul(a, d(b)));
          case "/":
            if (!depends(b, name))
              return S.div(d(a), b);
            return S.div(S.sub(S.mul(d(a), b), S.mul(a, d(b))), S.pow(b, num2(2n)));
          case "^": {
            if (!depends(b, name)) {
              const q = constantRational(b);
              const bm1 = q !== null ? num2(q.subtract(ONE3)) : S.sub(b, ON());
              if (q !== null && isZero2(q.subtract(ONE3)))
                return d(a);
              return S.mul(S.mul(b, S.pow(a, bm1)), d(a));
            }
            if (!depends(a, name))
              return S.mul(S.mul(n, call2("log", a)), d(b));
            return S.mul(n, S.add(S.mul(d(b), call2("log", a)), S.div(S.mul(b, d(a)), a)));
          }
        }
        break;
      }
      case "call": {
        if (n.name === "besselJ") {
          const k = n.args[0].value;
          const x = n.args[1];
          const J = (m) => call2("besselJ", num2(m), x);
          const slope = isZero2(k) ? S.neg(J(ONE3)) : S.div(S.sub(J(k.subtract(ONE3)), J(k.add(ONE3))), num2(2n));
          return S.mul(slope, d(x));
        }
        const [a] = n.args;
        const da = d(a);
        const two = () => num2(2n);
        const halfPi = (u) => S.div(S.mul({ type: "const", name: "pi" }, S.pow(u, two())), two());
        switch (n.name) {
          case "gamma":
            return S.mul(S.mul(n, call2("digamma", a)), da);
          case "lgamma":
            return S.mul(call2("digamma", a), da);
          case "digamma":
            return S.mul(call2("trigamma", a), da);
          case "trigamma":
            return refuse5("unsupported", "the derivative of trigamma is not available");
          case "Si":
            return S.mul(S.div(call2("sin", a), a), da);
          case "fresnelS":
            return S.mul(call2("sin", halfPi(a)), da);
          case "fresnelC":
            return S.mul(call2("cos", halfPi(a)), da);
          case "sin":
            return S.mul(call2("cos", a), da);
          case "cos":
            return S.neg(S.mul(call2("sin", a), da));
          case "tan":
            return S.div(da, S.pow(call2("cos", a), two()));
          case "exp":
            return S.mul(n, da);
          case "ln":
          case "log":
            return S.div(da, a);
          case "log1p":
            return S.div(da, S.add(ON(), a));
          case "sqrt":
            return S.div(da, S.mul(two(), n));
          case "atan":
            return S.div(da, S.add(ON(), S.pow(a, two())));
          case "asin":
            return S.div(da, call2("sqrt", S.sub(ON(), S.pow(a, two()))));
          case "acos":
            return S.neg(S.div(da, call2("sqrt", S.sub(ON(), S.pow(a, two())))));
          case "cbrt":
            return S.div(da, S.mul(num2(3n), S.pow(n, two())));
          case "erf":
            return S.mul(S.div(S.mul(two(), call2("exp", S.neg(S.pow(a, two())))), call2("sqrt", { type: "const", name: "pi" })), da);
          case "sinh":
            return S.mul(call2("cosh", a), da);
          case "cosh":
            return S.mul(call2("sinh", a), da);
          case "tanh":
            return S.div(da, S.pow(call2("cosh", a), two()));
          case "abs":
            return S.mul(S.div(a, n), da);
          case "min":
          case "max":
            return refuse5("not-smooth", `${n.name} has no derivative formula; split the domain where its arguments meet`);
        }
        break;
      }
    }
    return refuse5("bad-expression", `cannot differentiate ${n.type} ${n.op ?? n.name ?? ""}`);
  };
  return d(ast);
}

// ../shelf/analytic/src/ieval.js
var R = (iv, bits) => iv.roundOut(bits, 6000);
function monotone2(pointFn, v, bits, up = true) {
  if (v.isPoint)
    return pointFn(v.lo, bits);
  const a = pointFn(v.lo, bits);
  const b = pointFn(v.hi, bits);
  return up ? new Iv(a.lo, b.hi) : new Iv(b.lo, a.hi);
}
function trig(v, bits, phase) {
  if (gt(v.width, rat(7)))
    return new Iv(rat(-1), ONE3);
  const at = (q) => phase === 0 ? sinCosPoint(q, bits).sin : sinCosPoint(q, bits).cos;
  const a = at(v.lo);
  if (v.isPoint)
    return a;
  const b = at(v.hi);
  let lo = min(a.lo, b.lo);
  let hi = max(a.hi, b.hi);
  const pi = piIv(bits);
  const off = phase === 0 ? pi.scale(HALF2) : Iv.point(ZERO3);
  const k0 = Math.floor((v.lo.toNumber() - off.mid.toNumber()) / Math.PI) - 1;
  const k1 = Math.ceil((v.hi.toNumber() - off.mid.toNumber()) / Math.PI) + 1;
  for (let k = k0;k <= k1; k++) {
    const p = off.add(pi.scale(new Rational(BigInt(k))));
    if (lt(v.hi, p.lo) || gt(v.lo, p.hi))
      continue;
    if (k % 2 === 0)
      hi = ONE3;
    else
      lo = rat(-1);
  }
  return new Iv(max(lo, rat(-1)), min(hi, ONE3));
}
var FNS = {
  exp: (v, b) => monotone2(expPoint, v, b),
  log(v, b) {
    if (le(v.lo, ZERO3))
      refuse5("domain", `log needs positive arguments, got ${v}`);
    return monotone2(logPoint, v, b);
  },
  sqrt(v, b) {
    if (lt(v.lo, ZERO3))
      refuse5("domain", `sqrt needs non-negative arguments, got ${v}`);
    return monotone2(sqrtPoint, v, b);
  },
  atan: (v, b) => monotone2(atanPoint, v, b),
  asin(v, b) {
    if (lt(v.lo, rat(-1)) || gt(v.hi, ONE3))
      refuse5("domain", `asin needs arguments in [-1, 1], got ${v}`);
    return monotone2(asinPoint, v, b);
  },
  acos(v, b) {
    if (lt(v.lo, rat(-1)) || gt(v.hi, ONE3))
      refuse5("domain", `acos needs arguments in [-1, 1], got ${v}`);
    return monotone2(acosPoint, v, b, false);
  },
  cbrt: (v, b) => monotone2((q, bits) => rootPoint(q, 3, bits), v, b),
  erf: (v, b) => monotone2(erfPoint, v, b),
  gamma: gammaIv,
  lgamma: lgammaIv,
  digamma: (v, b) => polygammaIv(0, v, b),
  trigamma: (v, b) => polygammaIv(1, v, b),
  Si: siIv,
  fresnelS: fresnelSIv,
  fresnelC: fresnelCIv,
  sin: (v, b) => trig(v, b, 0),
  cos: (v, b) => trig(v, b, 1),
  tan(v, b) {
    const c = trig(v, b + 8, 1);
    if (c.containsZero())
      refuse5("division-by-zero", `tan has a pole in ${v}`);
    return trig(v, b + 8, 0).div(c);
  },
  log1p: (v, b) => FNS.log(v.add(ONE3), b),
  sinh(v, b) {
    const f = (q) => {
      const e = expPoint(q, b + 8);
      return e.sub(e.recip()).scale(HALF2);
    };
    return monotone2(f, v, b);
  },
  cosh(v, b) {
    const f = (q) => {
      const e = expPoint(q, b + 8);
      return e.add(e.recip()).scale(HALF2);
    };
    const r = f(v.lo).hull(f(v.hi));
    return v.containsZero() ? new Iv(ONE3, r.hi) : r;
  },
  tanh(v, b) {
    const f = (q) => {
      const e = expPoint(q.multiply(TWO3), b + 8);
      return e.sub(ONE3).div(e.add(ONE3));
    };
    return monotone2(f, v, b);
  },
  abs(v) {
    if (ge(v.lo, ZERO3))
      return v;
    if (le(v.hi, ZERO3))
      return v.neg();
    return new Iv(ZERO3, v.mag);
  }
};
function encloseAst2(ast, env, bits = 64) {
  const memo = new Map;
  const go = (n) => {
    if (n.type === "op" || n.type === "call") {
      let r = memo.get(n);
      if (r === undefined)
        memo.set(n, r = eval1(n));
      return r;
    }
    return eval1(n);
  };
  const eval1 = (n) => {
    switch (n.type) {
      case "num":
        return Iv.point(n.value);
      case "const":
        return n.name === "pi" ? piIv(bits) : expPoint(ONE3, bits);
      case "var": {
        const val = env[n.name];
        if (val === undefined)
          refuse5("unbound", `no value for ${n.name}`);
        return val;
      }
      case "op": {
        if (n.op === "^")
          return power(n);
        const [a, b] = n.args.map(go);
        switch (n.op) {
          case "+":
            return R(a.add(b), bits);
          case "-":
            return R(a.sub(b), bits);
          case "*":
            return R(a.mul(b), bits);
          case "/":
            return R(a.div(b), bits);
          case "neg":
            return a.neg();
        }
        break;
      }
      case "call": {
        const args = n.args.map(go);
        if (n.name === "besselJ")
          return R(besselJIv(Number(n.args[0].value.numerator), args[1], bits), bits);
        if (n.name === "min")
          return new Iv(min(args[0].lo, args[1].lo), min(args[0].hi, args[1].hi));
        if (n.name === "max")
          return new Iv(max(args[0].lo, args[1].lo), max(args[0].hi, args[1].hi));
        const f = FNS[n.name === "ln" ? "log" : n.name];
        if (f)
          return R(f(args[0], bits), bits);
        break;
      }
    }
    return refuse5("bad-expression", `cannot enclose ${n.type} ${n.op ?? n.name ?? ""}`);
  };
  const power = (n) => {
    const a = go(n.args[0]);
    const q = constantRational(n.args[1]);
    if (q !== null && q.denominator === 1n) {
      const k = Number(q.numerator);
      if (k === 0) {
        if (a.containsZero())
          refuse5("zero-power", "0^0 is undefined");
        return Iv.point(ONE3);
      }
      return R(k > 0 ? a.pow(k) : a.pow(-k).recip(), bits);
    }
    if (q !== null && q.denominator === 2n && q.numerator === 1n)
      return R(FNS.sqrt(a, bits), bits);
    if (q !== null && q.denominator <= 64n && q.numerator <= 64n && q.numerator >= -64n && (q.denominator % 2n === 1n || ge(a.lo, ZERO3))) {
      const n = Number(q.denominator);
      const k = Number(q.numerator);
      const root = monotone2((x, b) => rootPoint(x, n, b), a, bits + 8);
      return R(k > 0 ? root.pow(k) : root.pow(-k).recip(), bits);
    }
    return R(FNS.exp(go(n.args[1]).mul(FNS.log(a, bits)), bits), bits);
  };
  return go(ast);
}

// ../shelf/analytic/src/rpoly.js
var deg = (p) => p.length === 1 && isZero2(p[0]) ? -Infinity : p.length - 1;
var isZeroPoly = (p) => deg(p) === -Infinity;
var lead = (p) => p[p.length - 1];
function mul3(p, q) {
  if (isZeroPoly(p) || isZeroPoly(q))
    return [ZERO3];
  const r = new Array(p.length + q.length - 1).fill(ZERO3);
  for (let i = 0;i < p.length; i++) {
    if (isZero2(p[i]))
      continue;
    for (let j = 0;j < q.length; j++)
      r[i + j] = r[i + j].add(p[i].multiply(q[j]));
  }
  return trim(r);
}
function divmod(p, q) {
  if (isZeroPoly(q))
    throw new RangeError("division by the zero polynomial");
  let r = trim(p.slice());
  const dq = deg(q);
  if (deg(r) < dq)
    return { quo: [ZERO3], rem: r };
  const quo = new Array(deg(r) - dq + 1).fill(ZERO3);
  const lq = lead(q);
  while (!isZeroPoly(r) && deg(r) >= dq) {
    const k = deg(r) - dq;
    const c = lead(r).divide(lq);
    quo[k] = c;
    const next = r.slice();
    for (let j = 0;j <= dq; j++)
      next[j + k] = next[j + k].subtract(c.multiply(q[j]));
    next.pop();
    r = trim(next.length ? next : [ZERO3]);
  }
  return { quo: trim(quo), rem: r };
}
var monic = (p) => isZeroPoly(p) ? p : scale(p, lead(p).reciprocal());
function gcd6(p, q) {
  let a = trim(p);
  let b = trim(q);
  while (!isZeroPoly(b))
    [a, b] = [b, divmod(a, b).rem];
  return monic(a);
}
function squareFree4(p) {
  const out = [];
  if (deg(p) < 1)
    return out;
  let a = gcd6(p, derivative(p));
  let b = divmod(p, a).quo;
  let c = divmod(derivative(p), a).quo;
  let d = sub3(c, derivative(b));
  for (let i = 1;deg(b) >= 1; i++) {
    a = gcd6(b, d);
    if (deg(a) >= 1)
      out.push({ factor: monic(a), multiplicity: i });
    b = divmod(b, a).quo;
    c = divmod(d, a).quo;
    d = sub3(c, derivative(b));
  }
  return out;
}
function sturm(p) {
  const s = [p, derivative(p)];
  while (deg(s.at(-1)) > 0) {
    const r = divmod(s.at(-2), s.at(-1)).rem;
    if (isZeroPoly(r))
      break;
    s.push(scale(r, new Rational(-1n)));
  }
  return s;
}
function variations(seq, x) {
  let v = 0;
  let last = 0;
  for (const p of seq) {
    const s = sign(evaluate3(p, x));
    if (s === 0)
      continue;
    if (last !== 0 && s !== last)
      v++;
    last = s;
  }
  return v;
}
var sturmCount = (seq, a, b) => variations(seq, a) - variations(seq, b);
var P1 = () => [ONE3];
function rationalFunction(ast, variable, params = {}, maxDegree = 256) {
  const go = (n) => {
    switch (n.type) {
      case "num":
        return { num: [n.value], den: P1() };
      case "var": {
        if (n.name === variable)
          return { num: [ZERO3, ONE3], den: P1() };
        const v = params[n.name];
        return v instanceof Rational ? { num: [v], den: P1() } : null;
      }
      case "op": {
        const [a, b] = n.args.map(go);
        if (!a || n.op !== "neg" && n.op !== "^" && !b)
          return null;
        switch (n.op) {
          case "neg":
            return { num: scale(a.num, new Rational(-1n)), den: a.den };
          case "+":
            return { num: add3(mul3(a.num, b.den), mul3(b.num, a.den)), den: mul3(a.den, b.den) };
          case "-":
            return { num: sub3(mul3(a.num, b.den), mul3(b.num, a.den)), den: mul3(a.den, b.den) };
          case "*":
            return { num: mul3(a.num, b.num), den: mul3(a.den, b.den) };
          case "/":
            if (isZeroPoly(b.num))
              return null;
            return { num: mul3(a.num, b.den), den: mul3(a.den, b.num) };
          case "^": {
            const e = n.args[1];
            if (e.type !== "num" && !(e.type === "op" && e.op === "neg" && e.args[0].type === "num"))
              return null;
            const q = e.type === "num" ? e.value : e.args[0].value.negate();
            if (q.denominator !== 1n)
              return null;
            const k = Number(q.numerator);
            if (k === 0 || Math.abs(k) * Math.max(deg(a.num), deg(a.den), 0) > maxDegree)
              return null;
            let num = P1();
            let den = P1();
            for (let i = 0;i < Math.abs(k); i++) {
              num = mul3(num, a.num);
              den = mul3(den, a.den);
            }
            return k > 0 ? { num, den } : isZeroPoly(num) ? null : { num: den, den: num };
          }
        }
        return null;
      }
    }
    return null;
  };
  const r = go(ast);
  if (!r || deg(r.num) > maxDegree || deg(r.den) > maxDegree)
    return null;
  return r;
}

// ../shelf/analytic/src/holes.js
function summands(ast, sgn = 1, out = []) {
  if (ast.type === "op" && ast.op === "+") {
    summands(ast.args[0], sgn, out);
    summands(ast.args[1], sgn, out);
  } else if (ast.type === "op" && ast.op === "-") {
    summands(ast.args[0], sgn, out);
    summands(ast.args[1], -sgn, out);
  } else if (ast.type === "op" && ast.op === "neg") {
    summands(ast.args[0], -sgn, out);
  } else
    out.push({ ast, sgn });
  return out;
}
function polyAst(p, variable) {
  const x = v2(variable);
  let t = num2(p[p.length - 1]);
  for (let i = p.length - 2;i >= 0; i--)
    t = S.add(S.mul(t, x), isZero2(p[i]) ? num2(0) : num2(p[i]));
  return t;
}
function cancelHoles(ast, variable, params = {}) {
  const terms = summands(ast);
  let N = null;
  let D = null;
  const rest = [];
  let count = 0;
  for (const t of terms) {
    const rf = rationalFunction(t.ast, variable, params);
    if (!rf || deg(rf.den) < 0) {
      rest.push(t);
      continue;
    }
    count++;
    const n = t.sgn < 0 ? scale(rf.num, new Rational(-1n)) : rf.num;
    if (!N)
      [N, D] = [n, rf.den];
    else
      [N, D] = [add3(mul3(N, rf.den), mul3(n, D)), mul3(D, rf.den)];
  }
  if (!count || isZeroPoly(D))
    return null;
  const G = gcd6(N, D);
  if (deg(G) < 1)
    return null;
  let Nr = divmod(N, G).quo;
  let Dr = divmod(D, G).quo;
  const lead = Dr[Dr.length - 1];
  Nr = scale(Nr, lead.reciprocal());
  Dr = scale(Dr, lead.reciprocal());
  let tree = deg(Dr) === 0 ? polyAst(Nr, variable) : op2("/", polyAst(Nr, variable), polyAst(Dr, variable));
  for (const t of rest)
    tree = t.sgn < 0 ? S.sub(tree, t.ast) : S.add(tree, t.ast);
  return { ast: tree, G };
}

// ../shelf/analytic/src/roots.js
var q = (v) => v instanceof Rational ? v : toRational2(typeof v === "object" && v.toString ? v.toString() : v);
var FOUR = new Rational(4n);
function simplestBetween3(lo, hi) {
  lo = toQ3(lo);
  hi = toQ3(hi);
  if (gt(lo, hi))
    [lo, hi] = [hi, lo];
  if (lo.numerator <= 0n && hi.numerator >= 0n)
    return ZERO3;
  if (hi.numerator < 0n)
    return simplestBetween3(hi.negate(), lo.negate()).negate();
  const go = (p, qq, r, s) => {
    const a = p / qq;
    if (a * qq === p)
      return [a, 1n];
    if ((a + 1n) * s <= r)
      return [a + 1n, 1n];
    const [n, d] = go(s, r - a * s, qq, p - a * qq);
    return [a * n + d, n];
  };
  const [n, d] = go(lo.numerator, lo.denominator, hi.numerator, hi.denominator);
  return new Rational(n, d);
}
var middle = (lo, hi) => {
  const w = hi.subtract(lo).divide(FOUR);
  return simplestBetween3(lo.add(w), hi.subtract(w));
};
var ri = (iv) => iv.toRationalInterval();
var record = (r) => Object.freeze(r);
var isNumZero = (n) => n.type === "num" && isZero2(n.value);
function setup(f, interval, opts) {
  let F = fn2(f, { variable: opts.variable, params: opts.params });
  const [a, b] = Array.isArray(interval) ? interval.map(q) : [Iv.from(interval).lo, Iv.from(interval).hi];
  const tol = q(opts.tolerance ?? "1/1000000");
  const params = evalParams(F.params);
  const exactParams = Object.values(params).every((v) => v instanceof Rational);
  const rf = exactParams ? rationalFunction(F.ast, F.variable, params) : null;
  const bits = Math.max(64, bitLen(tol.denominator) - bitLen(tol.numerator) + 40);
  const env = {};
  for (const [k, v] of Object.entries(params))
    env[k] = Iv.from(v);
  const flat = new Rational(1n, 1n << BigInt(opts.flatBits ?? 4 * bits));
  let holes = [];
  if (!rf && exactParams) {
    const c = cancelHoles(F.ast, F.variable, params);
    if (c) {
      holes = rationalFeatures({ num: c.G, den: [ONE3] }, a, b, tol).roots.filter((r) => r.tags.has("zero")).map(placeOf);
      F = fn2(c.ast, { variable: F.variable, params: F.params });
    }
  }
  const st = { F, a, b, tol, rf, bits, env, opts, flat, holes, removable: [] };
  if (!rf && exactParams)
    findRemovable(st, params);
  return st;
}
var MAX_REMOVABLE_ORDER = 3;
var MAX_REMOVABLE_K = 4;
function exactZeroAt(ast, s, c) {
  const y = safe((X) => encloseAst2(ast, { ...s.env, [s.F.variable]: X }, s.bits), Iv.point(c));
  return y && y.isPoint && isZero2(y.lo);
}
function asQuotient(ast, x, params) {
  const ONE_AST = { type: "num", value: ONE3 };
  const isOne = (t) => t.type === "num" && t.value.compareTo(ONE3) === 0;
  const go = (n) => {
    if (n.type === "op") {
      if (n.op === "/") {
        const rv = rationalFunction(n.args[1], x, params);
        if (rv && deg(rv.den) === 0 && deg(rv.num) >= 1) {
          const a = go(n.args[0]);
          return { u: a.u, v: isOne(a.v) ? n.args[1] : S.mul(a.v, n.args[1]) };
        }
        if (n.args[1].type === "num") {
          const a = go(n.args[0]);
          return { u: S.div ? S.div(a.u, n.args[1]) : { type: "op", op: "/", args: [a.u, n.args[1]] }, v: a.v };
        }
        return { u: n, v: ONE_AST };
      }
      if (n.op === "neg") {
        const a = go(n.args[0]);
        return { u: S.neg(a.u), v: a.v };
      }
      if (n.op === "*") {
        const a = go(n.args[0]);
        const b = go(n.args[1]);
        return { u: S.mul(a.u, b.u), v: isOne(a.v) ? b.v : isOne(b.v) ? a.v : S.mul(a.v, b.v) };
      }
      if (n.op === "+" || n.op === "-") {
        const a = go(n.args[0]);
        const b = go(n.args[1]);
        if (isOne(a.v) && isOne(b.v))
          return { u: n, v: ONE_AST };
        const comb = n.op === "+" ? S.add : S.sub;
        if (isOne(b.v))
          return { u: comb(a.u, S.mul(b.u, a.v)), v: a.v };
        if (isOne(a.v))
          return { u: comb(S.mul(a.u, b.v), b.u), v: b.v };
        return { u: comb(S.mul(a.u, b.v), S.mul(b.u, a.v)), v: S.mul(a.v, b.v) };
      }
    }
    return { u: n, v: ONE_AST };
  };
  const q = go(ast);
  return isOne(q.v) ? null : q;
}
function findRemovable(s, params) {
  const q = asQuotient(s.F.ast, s.F.variable, params);
  if (!q)
    return;
  const { u, v } = q;
  const rv = rationalFunction(v, s.F.variable, params);
  if (!rv || deg(rv.den) !== 0 || deg(rv.num) < 1)
    return;
  const roots = rationalFeatures({ num: rv.num, den: [ONE3] }, s.a, s.b, s.tol).roots.filter((r) => r.at && r.tags.has("zero"));
  const x = s.F.variable;
  for (const r of roots) {
    const c = r.at;
    let k = 0;
    let vd = v;
    let ud = u;
    let ok = true;
    while (k <= MAX_REMOVABLE_ORDER && exactZeroAt(vd, s, c)) {
      if (!exactZeroAt(ud, s, c)) {
        ok = false;
        break;
      }
      vd = derivative2(vd, x);
      ud = derivative2(ud, x);
      k++;
    }
    if (!ok || k === 0 || k > MAX_REMOVABLE_ORDER)
      continue;
    const rem = { c, k, u, v, orders: new Map };
    const lim = removableEval(rem, 0, s);
    const value = lim && safe(lim, Iv.point(c));
    if (!value)
      continue;
    rem.value = value;
    s.removable.push(rem);
    s.holes.push({ at: c, lo: c, hi: c });
  }
}
function removableEval(rem, m, s) {
  if (rem.orders.has(m))
    return rem.orders.get(m);
  const x = s.F.variable;
  let result = null;
  try {
    let N = rem.u;
    const dv = derivative2(rem.v, x);
    for (let j = 0;j < m; j++)
      N = S.sub(S.mul(derivative2(N, x), rem.v), S.mul(S.mul({ type: "num", value: new Rational(BigInt(j + 1)) }, N), dv));
    let D = m === 0 ? rem.v : { type: "op", op: "^", args: [rem.v, { type: "num", value: new Rational(BigInt(m + 1)) }] };
    const K = (m + 1) * rem.k;
    let ok = K <= MAX_REMOVABLE_K;
    if (!ok)
      throw new AnalyticError2("budget", "removable order too high");
    for (let j = 0;j < K; j++) {
      if (!exactZeroAt(N, s, rem.c) || !exactZeroAt(D, s, rem.c)) {
        ok = false;
        break;
      }
      N = derivative2(N, x);
      D = derivative2(D, x);
    }
    if (ok) {
      const NK = N;
      const DK = D;
      result = (X) => {
        const env = { ...s.env, [x]: X };
        const d = encloseAst2(DK, env, s.bits);
        if (d.containsZero())
          return null;
        return encloseAst2(NK, env, s.bits).div(d);
      };
    }
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
  }
  rem.orders.set(m, result);
  return result;
}
function boxBounder(F, a, b, bits) {
  const params = evalParams(F.params);
  const env = {};
  for (const [k, v] of Object.entries(params))
    env[k] = Iv.from(v);
  const s = { F, a, b, tol: b.subtract(a).divide(new Rational(1n << 30n)), bits, env, holes: [], removable: [] };
  const evals = [];
  if (lt(a, b) && Object.values(params).every((v) => v instanceof Rational)) {
    try {
      findRemovable(s, params);
      for (const rem of s.removable)
        evals.push({ c: rem.c, f: removableEval(rem, 0, s) });
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
    }
  }
  return (X) => {
    try {
      return encloseAst2(F.ast, { ...env, [F.variable]: X }, bits);
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      for (const r of evals) {
        if (!r.f || lt(r.c, X.lo) || gt(r.c, X.hi))
          continue;
        const y = r.f(X);
        if (y)
          return y;
      }
      throw e;
    }
  };
}
function rfDerivative({ num, den }) {
  return {
    num: sub3(mul3(derivative(num), den), mul3(num, derivative(den))),
    den: mul3(den, den)
  };
}
function reduce({ num, den }) {
  const G = gcd6(num, den);
  const Nr = divmod(num, G).quo;
  const Dr = divmod(den, G).quo;
  return { G, Nr, Dr };
}
var signAt = (p, x) => sign(evaluate3(p, x));
var rfSign = (rf, x) => signAt(rf.num, x) * signAt(rf.den, x);
function isolate(tagged, a, b, tol, tick) {
  let P = [ONE3];
  for (const t of tagged)
    P = mul3(P, t.factor);
  if (deg(P) < 1)
    return [];
  const S2 = divmod(P, gcd6(P, derivative(P))).quo;
  const seq = sturm(S2);
  const val = (x) => evaluate3(S2, x);
  const open = (lo, hi) => sturmCount(seq, lo, hi) - (isZero2(val(hi)) ? 1 : 0);
  const out = [];
  const exactAt = (r) => {
    let w = ONE3;
    let lo = r.subtract(w);
    while (isZero2(val(lo)) || open(lo, r) > 0)
      lo = r.subtract(w = w.divide(TWO3));
    w = ONE3;
    let hi = r.add(w);
    while (isZero2(val(hi)) || open(r, hi) > 0)
      hi = r.add(w = w.divide(TWO3));
    out.push({ at: r, lo, hi });
  };
  const inward = (lo, hi, fromLow) => {
    let w = hi.subtract(lo).divide(TWO3);
    for (;; ) {
      const c = fromLow ? lo.add(w) : hi.subtract(w);
      if (!isZero2(val(c)) && (fromLow ? open(c, hi) : open(lo, c)) === 1)
        return c;
      w = w.divide(TWO3);
    }
  };
  const narrow = (lo, hi) => {
    if (isZero2(val(lo)))
      lo = inward(lo, hi, true);
    if (isZero2(val(hi)))
      hi = inward(lo, hi, false);
    while (gt(hi.subtract(lo), tol)) {
      const m = middle(lo, hi);
      const s = sign(val(m));
      if (s === 0)
        return exactAt(m);
      if (s === sign(val(lo)))
        lo = m;
      else
        hi = m;
    }
    out.push({ lo, hi });
  };
  const solve = (lo, hi) => {
    const c = open(lo, hi);
    if (c === 0)
      return;
    if (c === 1)
      return narrow(lo, hi);
    const m = middle(lo, hi);
    if (isZero2(val(m)))
      exactAt(m);
    solve(lo, m);
    solve(m, hi);
    tick?.();
  };
  if (isZero2(val(a)))
    exactAt(a);
  if (gt(b, a)) {
    solve(a, b);
    if (isZero2(val(b)))
      exactAt(b);
  }
  out.sort((x, y) => x.lo.compareTo(y.lo));
  for (const r of out) {
    r.tags = new Map;
    for (const t of tagged) {
      const hit = r.at ? isZero2(evaluate3(t.factor, r.at)) : signAt(t.factor, r.lo) !== signAt(t.factor, r.hi);
      if (hit)
        r.tags.set(t.tag, Math.max(r.tags.get(t.tag) ?? 0, t.multiplicity));
    }
  }
  return out;
}
function rationalFeatures(rf, a, b, tol, tick) {
  const { G, Nr, Dr } = reduce(rf);
  const tagged = [
    ...squareFree4(Nr).map((f) => ({ ...f, tag: "zero" })),
    ...squareFree4(G).map((f) => ({ ...f, tag: "hole" })),
    ...squareFree4(Dr).map((f) => ({ ...f, tag: "pole" }))
  ];
  return { roots: isolate(tagged, a, b, tol, tick), Nr, Dr };
}
function rfValue(Nr, Dr, r) {
  if (r.at)
    return Iv.point(evaluate3(Nr, r.at).divide(evaluate3(Dr, r.at)));
  const X = new Iv(r.lo, r.hi);
  return hornerBound(Nr, X).div(hornerBound(Dr, X));
}
function placeOf(r) {
  return r.at ? { at: r.at, lo: r.at, hi: r.at } : { lo: r.lo, hi: r.hi };
}
function* everywhereZero(s) {
  return { value: [record({ kind: "everywhere", lo: s.a, hi: s.b })], via: "f is identically zero wherever it is defined" };
}
function* rationalZeros(s) {
  if (isZeroPoly(s.rf.num))
    return yield* everywhereZero(s);
  const { roots } = rationalFeatures(s.rf, s.a, s.b, s.tol);
  yield { done: 1, of: 1, step: "isolated" };
  const out = [];
  for (const r of roots) {
    if (r.tags.has("pole") || r.tags.has("hole") || !r.tags.has("zero"))
      continue;
    out.push(record({ kind: r.at ? "exact" : "sign-change", ...placeOf(r), unique: true, multiplicity: r.tags.get("zero") }));
  }
  return { value: out, via: "exact Sturm isolation of square-free factors" };
}
function* rationalPoles(s) {
  const { roots, Nr, Dr } = rationalFeatures(s.rf, s.a, s.b, s.tol);
  yield { done: 1, of: 1, step: "isolated" };
  const out = [];
  for (const r of roots) {
    if (r.tags.has("pole"))
      out.push(record({ kind: "pole", ...placeOf(r), order: r.tags.get("pole"), unique: true }));
    else if (r.tags.has("hole"))
      out.push(record({ kind: "hole", ...placeOf(r), value: ri(rfValue(Nr, Dr, r)), unique: true }));
  }
  return { value: out, via: "exact Sturm isolation of square-free factors" };
}
function* rationalCritical(s, kind) {
  let d = s.rf;
  const k = kind === "extrema" ? 1 : 2;
  for (let i = 0;i < k; i++)
    d = rfDerivative(d);
  const base = reduce(s.rf);
  if (kind === "extrema" && isZeroPoly(d.num)) {
    const value = ri(Iv.point(evaluate3(base.Nr, s.a.add(s.b).divide(TWO3)).divide(evaluate3(base.Dr, s.a.add(s.b).divide(TWO3)))));
    return { value: [record({ kind: "constant", lo: s.a, hi: s.b, value })], via: "f is constant" };
  }
  if (isZeroPoly(d.num))
    return { value: [], via: "f″ is identically zero" };
  const { roots } = rationalFeatures(d, s.a, s.b, s.tol);
  yield { done: 1, of: 1, step: "isolated" };
  const out = [];
  for (const r of roots) {
    if (!r.tags.has("zero") || r.tags.has("pole") || r.tags.has("hole"))
      continue;
    const left = rfSign(d, r.lo);
    const right = rfSign(d, r.hi);
    const value = ri(rfValue(base.Nr, base.Dr, r));
    if (kind === "extrema") {
      const k2 = left > 0 && right < 0 ? "max" : left < 0 && right > 0 ? "min" : "flat";
      out.push(record({ kind: k2, ...placeOf(r), value, unique: true }));
    } else if (left !== right) {
      out.push(record({ kind: "inflection", ...placeOf(r), value, unique: true }));
    }
  }
  return { value: out, via: "exact Sturm isolation of the derivative's numerator" };
}
function makeEval(ast, s, order) {
  const bits = s.bits;
  const plain = (X) => encloseAst2(ast, { ...s.env, [s.F.variable]: X }, bits);
  if (order === undefined || order > MAX_REMOVABLE_ORDER + 2 || !s.removable.length)
    return plain;
  return (X) => {
    for (const rem of s.removable) {
      const dist = lt(rem.c, X.lo) ? X.lo.subtract(rem.c) : lt(X.hi, rem.c) ? rem.c.subtract(X.hi) : ZERO3;
      if (le(dist, X.width)) {
        const g = removableEval(rem, order, s);
        const H = g && safe(g, new Iv(min(X.lo, rem.c), max(X.hi, rem.c)));
        if (H) {
          const P = isZero2(dist) ? null : safe(plain, X);
          return P ? P.intersect(H) ?? H : H;
        }
      }
    }
    return plain(X);
  };
}
function safe(fnc, X) {
  try {
    return fnc(X);
  } catch (e) {
    if (e instanceof AnalyticError2)
      return null;
    throw e;
  }
}
function* generalZeros(ast, s, { pieces = 16, maxDepth = 48, maxMultiplicity = 4, maxBoxes = 2000, maxMs = 8000, sliceMs = 15, order } = {}) {
  const f = makeEval(ast, s, order);
  const ds = [];
  let cur = ast;
  for (let i = 0;i < maxMultiplicity; i++) {
    try {
      cur = derivative2(cur, s.F.variable);
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      break;
    }
    ds.push(makeEval(cur, s, order === undefined ? undefined : order + i + 1));
  }
  const df = ds[0];
  const out = [];
  const seen = new Set;
  const pointSign = (x) => {
    const y = safe(f, Iv.point(x));
    if (!y)
      return NaN;
    if (y.isPoint && isZero2(y.lo))
      return 0;
    return gt(y.lo, ZERO3) ? 1 : lt(y.hi, ZERO3) ? -1 : null;
  };
  const addExact = (x) => {
    const k = x.toString();
    if (seen.has(k))
      return;
    seen.add(k);
    out.push({ kind: "exact", at: x, lo: x, hi: x, unique: true });
  };
  const atMost = (X) => {
    for (let m = 1;m <= ds.length; m++) {
      const y = safe(ds[m - 1], X);
      if (y && !y.containsZero())
        return m;
    }
    return;
  };
  const finish = (X, sLo, sHi) => {
    const change = sLo !== null && sHi !== null && !Number.isNaN(sLo) && !Number.isNaN(sHi) && sLo * sHi < 0;
    const m = atMost(X);
    const rec = { kind: change ? "sign-change" : "possible", lo: X.lo, hi: X.hi, sLo, sHi };
    if (m !== undefined)
      rec.atMost = m;
    if (change && m === 1)
      rec.unique = true;
    out.push(rec);
  };
  const krawczyk = (X, allowSpill = false) => {
    let unique = false;
    for (let it = 0;it < 60; it++) {
      const m = X.isPoint ? X.lo : middle(X.lo, X.hi);
      const fm = safe(f, Iv.point(m));
      const dX = df ? safe(df, X) : null;
      if (!fm || !dX || dX.containsZero())
        return unique ? X : null;
      if (fm.isPoint && isZero2(fm.lo))
        return { exact: m, X };
      const Y = roundDyadic(ONE3.divide(dX.mid), s.bits);
      const K = Iv.point(m).sub(fm.scale(Y)).add(Iv.point(ONE3).sub(dX.scale(Y)).mul(X.sub(m))).roundOut(s.bits + 16);
      const N = K.intersect(X);
      if (!N)
        return unique ? X : "none";
      if (lt(X.lo, K.lo) && lt(K.hi, X.hi))
        unique = true;
      if (!unique && allowSpill && lt(K.width.multiply(TWO3), X.width) && (lt(K.lo, X.lo) || lt(X.hi, K.hi)))
        return { spill: K };
      if (unique && le(N.width, s.tol))
        return N;
      if (!unique && ge(N.width.multiply(TWO3), X.width))
        return null;
      X = N;
    }
    return unique ? X : null;
  };
  const accept = (k, kbox) => {
    const inside = (u, v) => le(v.lo, u.lo) && le(u.hi, v.hi);
    if (out.some((r) => r.kbox && (inside(k, r.kbox) || inside(r, kbox))))
      return;
    const c = simplestBetween3(k.lo, k.hi);
    if (pointSign(c) === 0)
      return addExact(c);
    const sl = pointSign(k.lo);
    const sh = pointSign(k.hi);
    if (sl === 0)
      addExact(k.lo);
    else if (sh === 0)
      addExact(k.hi);
    else
      out.push({ kind: "sign-change", lo: k.lo, hi: k.hi, unique: true, atMost: 1, sLo: sl, sHi: sh, kbox });
  };
  const stack = [];
  const work = (lo, hi, depth) => {
    const X = new Iv(lo, hi);
    const y = safe(f, X);
    const width = hi.subtract(lo);
    if (y === null) {
      const anyPoint = [lo, middle(lo, hi), hi].some((x) => safe(f, Iv.point(x)) !== null);
      if (!anyPoint || le(width, s.tol) || depth >= maxDepth)
        out.push({ kind: "undefined", lo, hi });
      else
        split(lo, hi, depth);
      return;
    }
    if (!y.containsZero())
      return;
    if (seen.has(lo.toString()) || seen.has(hi.toString())) {
      const dX = df ? safe(df, X) : null;
      if (dX && !dX.containsZero())
        return;
    }
    let k = krawczyk(X, true);
    if (k && k.spill) {
      const w = max(k.spill.width, s.tol.divide(new Rational(4n)));
      const Xs = new Iv(max(s.a, k.spill.lo.subtract(w)), min(s.b, k.spill.hi.add(w)));
      const ks = krawczyk(Xs);
      if (ks && ks !== "none" && !ks.exact && ks.lo) {
        accept(ks, Xs);
        if (lt(lo, Xs.lo))
          stack.push([lo, Xs.lo, depth + 1]);
        if (lt(Xs.hi, hi))
          stack.push([Xs.hi, hi, depth + 1]);
        return;
      }
      if (ks === "none" || ks === null && le(Xs.width, s.tol)) {
        if (ks === null)
          finish(Xs, pointSign(Xs.lo), pointSign(Xs.hi));
        if (lt(lo, Xs.lo))
          stack.push([lo, Xs.lo, depth + 1]);
        if (lt(Xs.hi, hi))
          stack.push([Xs.hi, hi, depth + 1]);
        return;
      }
      k = krawczyk(X);
    }
    if (k === "none")
      return;
    if (k && k.exact) {
      addExact(k.exact);
      if (lt(k.exact, k.X.hi))
        stack.push([k.exact, k.X.hi, depth + 1]);
      if (lt(k.X.lo, k.exact))
        stack.push([k.X.lo, k.exact, depth + 1]);
      return;
    }
    if (k)
      return accept(k, X);
    if (le(y.mag, s.flat) && !(df && safe(df, X) && !safe(df, X).containsZero())) {
      return out.push({ kind: "possible", lo, hi, bound: y.mag, sLo: pointSign(lo), sHi: pointSign(hi) });
    }
    if (le(width, s.tol) || depth >= maxDepth)
      return finish(X, pointSign(lo), pointSign(hi));
    split(lo, hi, depth);
  };
  const split = (lo, hi, depth) => {
    const m = middle(lo, hi);
    if (pointSign(m) === 0)
      addExact(m);
    stack.push([m, hi, depth + 1], [lo, m, depth + 1]);
  };
  const { a, b } = s;
  if (pointSign(a) === 0)
    addExact(a);
  if (pointSign(b) === 0)
    addExact(b);
  const step = b.subtract(a).divide(new Rational(BigInt(pieces)));
  const budget = maxBoxes;
  const tStart = Date.now();
  let capped = false;
  for (let i = 0;i < pieces; i++) {
    const lo = a.add(step.multiply(new Rational(BigInt(i))));
    const hi = i === pieces - 1 ? b : lo.add(step);
    if (i < pieces - 1 && pointSign(hi) === 0)
      addExact(hi);
    if (gt(hi, lo))
      stack.push([lo, hi, 0]);
    let boxes = 0;
    let t0 = Date.now();
    const deadline = t0 + Math.max(50, (maxMs - (t0 - tStart)) / (pieces - i));
    while (stack.length) {
      if (boxes >= budget || Date.now() > deadline) {
        capped = true;
        for (const [l, h] of stack.splice(0))
          out.push({ kind: "possible", lo: l, hi: h, sLo: null, sHi: null, budget: true });
        break;
      }
      const [l, h, d] = stack.pop();
      work(l, h, d);
      boxes++;
      if (Date.now() - t0 > sliceMs) {
        yield { done: i, of: pieces, step: `piece ${i + 1}: ${boxes} boxes` };
        t0 = Date.now();
      }
    }
    yield { done: i + 1, of: pieces, step: "piece", partial: out.map(clean) };
  }
  if (capped)
    out.capped = true;
  return absorbNearExact(mergeAdjacent(out, atMost), ds, atMost, s);
}
function absorbNearExact(list, ds, atMost, s) {
  const exact = list.filter((r) => r.kind === "exact");
  const drop = new Set;
  for (const r of exact) {
    let k = 1;
    for (const d of ds) {
      const y = safe(d, Iv.point(r.at));
      if (y && y.isPoint && isZero2(y.lo))
        k++;
      else
        break;
    }
    const near = new Iv(r.at.subtract(s.tol), r.at.add(s.tol));
    const m = atMost(near);
    if (m !== undefined && m <= k)
      r.multiplicity = k;
    for (const o of list) {
      if (o.kind !== "possible")
        continue;
      if (o.lo.compareTo(r.at) !== 0 && o.hi.compareTo(r.at) !== 0)
        continue;
      const hull = new Iv(min(o.lo, r.at), max(o.hi, r.at));
      const mm = atMost(hull);
      if (mm !== undefined && mm <= k) {
        drop.add(o);
        r.multiplicity = k;
      }
    }
  }
  return list.filter((r) => !drop.has(r));
}
function mergeAdjacent(list, atMost) {
  list.sort((x, y) => x.lo.compareTo(y.lo) || x.hi.compareTo(y.hi));
  const out = [];
  for (const r of list) {
    const last = out.at(-1);
    if (last && last.kind === r.kind && (r.kind === "possible" || r.kind === "undefined") && last.hi.compareTo(r.lo) === 0) {
      last.hi = r.hi;
      last.sHi = r.sHi;
      if (r.kind === "possible") {
        if (last.bound || r.bound)
          last.bound = last.bound && r.bound ? max(last.bound, r.bound) : undefined;
        if (!last.bound)
          delete last.bound;
        const m = atMost(new Iv(last.lo, last.hi));
        if (m === undefined)
          delete last.atMost;
        else
          last.atMost = m;
      }
      continue;
    }
    out.push({ ...r });
  }
  return out;
}
function offHoles(s, list) {
  if (!s.holes.length)
    return list;
  return list.filter((r) => !(r.at && s.holes.some((h) => h.at && h.at.compareTo(r.at) === 0)));
}
function holeRecords(s) {
  const g = makeEval(s.F.ast, s, 0);
  return s.holes.map((h) => {
    const y = safe(g, new Iv(h.lo, h.hi));
    return record({ kind: "hole", ...h, ...y ? { value: ri(y) } : {}, unique: true });
  });
}
var budgetNote = (list) => list.some((r) => r.budget) ? "; work budget hit, so some brackets are left as possible (raise maxBoxes)" : "";
function clean(r) {
  const { sLo, sHi, kbox, ...rest } = r;
  return record(rest);
}
function zeroCore(ast) {
  let power = ONE3;
  let even = false;
  for (;; ) {
    if (ast.type === "call" && ast.name === "cbrt" && ast.args.length === 1) {
      power = power.multiply(new Rational(1n, 3n));
      ast = ast.args[0];
    } else if (ast.type === "call" && (ast.name === "sqrt" || ast.name === "abs") && ast.args.length === 1) {
      if (ast.name === "sqrt")
        power = power.multiply(new Rational(1n, 2n));
      even = true;
      ast = ast.args[0];
    } else if (ast.type === "op" && ast.op === "neg")
      ast = ast.args[0];
    else if (ast.type === "op" && ast.op === "^" && ast.args[1].type === "num" && ast.args[1].value.numerator > 0n) {
      const p = ast.args[1].value;
      power = power.multiply(p);
      if (p.denominator !== 1n || p.numerator % 2n === 0n)
        even = true;
      ast = ast.args[0];
    } else if (ast.type === "op" && ast.op === "*" && ast.args[0].type === "num" && !isZero2(ast.args[0].value))
      ast = ast.args[1];
    else if (ast.type === "op" && ast.op === "*" && ast.args[1].type === "num" && !isZero2(ast.args[1].value))
      ast = ast.args[0];
    else if (ast.type === "op" && ast.op === "/" && ast.args[1].type === "num")
      ast = ast.args[0];
    else
      return { ast, power, even };
  }
}
function* generalZerosStage(s) {
  const core = s.removable.length ? { ast: s.F.ast } : zeroCore(s.F.ast);
  let list = yield* generalZeros(core.ast, s, { ...s.opts, order: core.ast === s.F.ast ? 0 : undefined });
  if (core.ast !== s.F.ast) {
    const f = makeEval(s.F.ast, s);
    list = list.filter((r) => r.kind === "undefined" || safe(f, Iv.point(r.at ?? middle(r.lo, r.hi))) !== null || r.at);
    list = list.map((r) => {
      const { multiplicity, atMost, ...rest } = r;
      const out = { ...rest };
      const intPow = core.power.denominator === 1n ? core.power.numerator : null;
      if (multiplicity !== undefined && intPow)
        out.multiplicity = multiplicity * Number(intPow);
      if (core.even && r.kind === "sign-change")
        out.kind = "isolated";
      return out;
    });
  }
  return { value: offHoles(s, list).map(clean), via: `interval bisection with Krawczyk uniqueness tests${s.holes.length ? "; holes cancelled exactly" : ""}${budgetNote(list)}` };
}
function* generalCritical(s, kind) {
  const k = kind === "extrema" ? 1 : 2;
  let ast = s.F.ast;
  for (let i = 0;i < k; i++)
    ast = derivative2(ast, s.F.variable);
  const next = makeEval(derivative2(ast, s.F.variable), s, k + 1);
  const f0 = makeEval(s.F.ast, s, 0);
  const list = offHoles(s, yield* generalZeros(ast, s, { maxMultiplicity: 2, ...s.opts, order: k }));
  const out = [];
  for (const r of list) {
    if (r.kind === "undefined")
      continue;
    const X = new Iv(r.lo, r.hi);
    const v = safe(f0, X);
    if (!v)
      continue;
    const nx = safe(next, X);
    const proven = r.kind === "exact" || r.kind === "sign-change";
    let label = "possible";
    let unique = false;
    if (proven && nx && !nx.containsZero()) {
      label = kind === "extrema" ? gt(nx.lo, ZERO3) ? "min" : "max" : "inflection";
      unique = true;
    } else if (r.kind === "sign-change" && r.sLo && r.sHi) {
      label = kind === "extrema" ? r.sLo > 0 ? "max" : "min" : "inflection";
      unique = !!r.unique;
    }
    const touching = label === "possible" && r.sLo && r.sHi && r.sLo === r.sHi ? { touching: true } : {};
    out.push(record({ kind: label, ...r.at ? { at: r.at } : {}, lo: r.lo, hi: r.hi, value: ri(v), unique, ...touching }));
  }
  return { value: out, via: `zeros of f${kind === "extrema" ? "′" : "″"} by Krawczyk, classified by f${kind === "extrema" ? "″" : "‴"} or sign changes${budgetNote(list)}` };
}
function poleCandidates(ast, guards = [], out = []) {
  const ONE_AST = { type: "num", value: ONE3 };
  if (ast.type === "op") {
    const [x, y] = ast.args;
    switch (ast.op) {
      case "/":
        out.push({ num: x, den: y, guards });
        poleCandidates(x, [...guards, { ast: y, need: "nonzero" }], out);
        return out;
      case "+":
      case "-":
        poleCandidates(x, [...guards, { ast: y, need: "bounded" }], out);
        poleCandidates(y, [...guards, { ast: x, need: "bounded" }], out);
        return out;
      case "*":
        poleCandidates(x, [...guards, { ast: y, need: "nonzero" }], out);
        poleCandidates(y, [...guards, { ast: x, need: "nonzero" }], out);
        return out;
      case "neg":
        return poleCandidates(x, guards, out);
      case "^": {
        const neg = y.type === "op" && y.op === "neg" && y.args[0].type === "num" && y.args[0].value.denominator === 1n;
        const pos = y.type === "num" && y.value.denominator === 1n && y.value.numerator > 0n;
        if (neg)
          out.push({ num: ONE_AST, den: x, guards });
        else if (pos)
          poleCandidates(x, guards, out);
        return out;
      }
    }
  }
  if (ast.type === "call" && (ast.name === "log" || ast.name === "ln") && ast.args.length === 1) {
    out.push({ num: ONE_AST, den: ast.args[0], guards, source: "log" });
  }
  if (ast.type === "call" && ast.name === "tan") {
    out.push({ num: { type: "call", name: "sin", args: ast.args }, den: { type: "call", name: "cos", args: ast.args }, guards });
  }
  return out;
}
function allDenominators(ast, out = []) {
  if (ast.type === "op" && ast.op === "/")
    out.push(ast.args[1]);
  if (ast.type === "op" && ast.op === "^" && ast.args[1].type === "op" && ast.args[1].op === "neg")
    out.push(ast.args[0]);
  if (ast.type === "call" && ast.name === "tan")
    out.push({ type: "call", name: "cos", args: ast.args });
  for (const a of ast.args ?? [])
    allDenominators(a, out);
  return out;
}
function* generalPoles(s) {
  const out = [];
  const cands = poleCandidates(s.F.ast);
  const dens = allDenominators(s.F.ast);
  const near = (r) => {
    const pad = s.tol;
    return new Iv(r.lo.subtract(pad), r.hi.add(pad));
  };
  const guardsHold = (guards, X) => guards.every((g) => {
    const y = safe(makeEval(g.ast, s), X);
    return y && (g.need === "bounded" || !y.containsZero());
  });
  const key = (r) => `${r.lo}|${r.hi}`;
  const poleKeys = new Set;
  let i = 0;
  for (const { num, den, guards, source } of cands) {
    const list = yield* generalZeros(den, s, { ...s.opts, maxMultiplicity: 2 });
    const numEval = makeEval(num, s);
    for (const r of list) {
      if (r.kind !== "exact" && r.kind !== "sign-change")
        continue;
      const X = near(r);
      const nv = safe(numEval, X);
      if (nv && !nv.containsZero() && guardsHold(guards, X)) {
        const where = r.at ? { at: r.at, lo: r.at, hi: r.at } : { lo: r.lo, hi: r.hi };
        if (!poleKeys.has(key(where))) {
          poleKeys.add(key(where));
          out.push(record({ kind: "pole", ...where, unique: !!r.unique, ...source ? { source } : {} }));
        }
      }
    }
    yield { done: ++i, of: cands.length + dens.length, step: "denominator" };
  }
  out.push(...holeRecords(s));
  for (const den of dens) {
    const list = yield* generalZeros(den, s, { ...s.opts, maxMultiplicity: 2 });
    for (const r of list) {
      if (r.kind !== "exact" && r.kind !== "sign-change")
        continue;
      const where = r.at ? { at: r.at, lo: r.at, hi: r.at } : { lo: r.lo, hi: r.hi };
      const hit = out.some((p) => le(p.lo, where.hi) && le(where.lo, p.hi));
      if (!hit)
        out.push(record({ kind: "undefined", ...where }));
    }
    yield { done: ++i, of: cands.length + dens.length, step: "denominator" };
  }
  out.sort((x, y) => x.lo.compareTo(y.lo));
  return { value: out, via: `zeros of denominators; poles where the blow-up provably reaches f${s.holes.length ? "; holes from the exact gcd of the rational part" : ""}` };
}
function isPiecewise(f, opts) {
  if (f && typeof f === "object" && typeof f.segments === "function")
    return true;
  return (typeof f === "string" || Array.isArray(f)) && fn2(f, { variable: opts.variable, params: opts.params }).segments !== undefined;
}
function quickZeros(F, a, b, n = 512) {
  const g = compileFloat3(F.ast);
  const env = floatEnv(F.params);
  const at = (x) => {
    env[F.variable] = x;
    return g(env);
  };
  const A = a.toNumber();
  const B = b.toNumber();
  const out = [];
  let x0 = A;
  let y0 = at(A);
  if (y0 === 0)
    out.push({ kind: "guess", at: A });
  for (let i = 1;i <= n; i++) {
    const x1 = A + (B - A) * i / n;
    const y1 = at(x1);
    if (y1 === 0)
      out.push({ kind: "guess", at: x1 });
    else if (Number.isFinite(y0) && Number.isFinite(y1) && y0 * y1 < 0) {
      let lo = x0;
      let hi = x1;
      let ylo = y0;
      for (let k = 0;k < 60; k++) {
        const m = (lo + hi) / 2;
        const ym = at(m);
        if (ym === 0 || m === lo || m === hi) {
          lo = hi = m;
          break;
        }
        if (Math.sign(ym) === Math.sign(ylo))
          [lo, ylo] = [m, ym];
        else
          hi = m;
      }
      const mid = (lo + hi) / 2;
      if (Math.abs(at(mid)) < 1e6)
        out.push({ kind: "guess", at: mid });
    }
    x0 = x1;
    y0 = y1;
  }
  return { value: out, trust: "rough" };
}
function quickCritical(F, a, b, k) {
  let d = F;
  for (let i = 0;i < k; i++)
    d = d.derivative();
  const z = quickZeros(d, a, b).value;
  return { value: z.map((g) => ({ kind: "guess", at: g.at, value: F.float(g.at) })), trust: "rough" };
}
function zeros4(f, interval, opts = {}) {
  if (isPiecewise(f, opts))
    return fn2(f, opts).zeros(interval, opts);
  const s = setup(f, interval, opts);
  if (!s.rf && isNumZero(simplify3(s.F.ast)))
    return new Refinement2(() => ({ value: [{ kind: "everywhere", lo: s.a, hi: s.b }], trust: "good" }), () => everywhereZero(s));
  return new Refinement2(() => s.rf && isZeroPoly(s.rf.num) ? { value: [{ kind: "everywhere", lo: s.a, hi: s.b }], trust: "good" } : quickZeros(s.F, s.a, s.b), () => s.rf ? rationalZeros(s) : generalZerosStage(s));
}
function asQuotients(ast) {
  if (!ast.args)
    return ast;
  const args = ast.args.map(asQuotients);
  if (ast.type === "op" && ast.op === "^") {
    const c = constantRational(args[1]);
    if (c && c.numerator < 0n) {
      const one = { type: "num", value: new Rational(1n) };
      return { type: "op", op: "/", args: [one, { type: "op", op: "^", args: [args[0], { type: "num", value: c.negate() }] }] };
    }
  }
  return { ...ast, args };
}
function poles2(f, interval, opts = {}) {
  if (isPiecewise(f, opts))
    return fn2(f, opts).poles(interval, opts);
  const s = setup(f, interval, opts);
  return new Refinement2(() => ({ value: [], trust: "unsure" }), () => s.rf ? rationalPoles(s) : generalPoles({ ...s, F: fn2(asQuotients(s.F.ast), { variable: s.F.variable, params: s.F.params }) }));
}
function extrema2(f, interval, opts = {}) {
  if (isPiecewise(f, opts))
    return fn2(f, opts).extrema(interval, opts);
  const s = setup(f, interval, opts);
  return new Refinement2(() => quickCritical(s.F, s.a, s.b, 1), () => s.rf ? rationalCritical(s, "extrema") : generalCritical(s, "extrema"));
}
function inflections2(f, interval, opts = {}) {
  if (isPiecewise(f, opts))
    return fn2(f, opts).inflections(interval, opts);
  const s = setup(f, interval, opts);
  return new Refinement2(() => quickCritical(s.F, s.a, s.b, 2), () => s.rf ? rationalCritical(s, "inflections") : generalCritical(s, "inflections"));
}

// ../shelf/analytic/src/piecewise.js
var q2 = (v) => v instanceof Rational ? v : typeof v === "number" || typeof v === "string" ? toRational2(v) : toQ3(v);
var EVERYTHING = new Set(["all", "else", "otherwise", "always", ""]);
var CONSTANTS = new Set(["pi", "e"]);
function viaCore(run) {
  try {
    return run();
  } catch (error) {
    if (error instanceof AnalyticError2)
      throw error;
    const message = String(error.message).replace(/^Region: /, "");
    return refuse5(/more than \d+ pieces/.test(message) ? "budget" : "bad-region", message);
  }
}

class Region2 {
  static from(spec, opts = {}) {
    if (spec instanceof Region2)
      return spec;
    return new Region2(spec, opts);
  }
  constructor(spec, { variable = "x", params = {} } = {}) {
    this.variable = variable;
    this.params = evalParams(params);
    if (typeof spec === "function") {
      this.fn = spec;
      this.text = spec.toString();
      this.core = null;
      this.alternatives = null;
      this.integer = null;
      Object.freeze(this);
      return;
    }
    if (spec instanceof Region3)
      spec = spec.text;
    this.text = String(spec).trim();
    const text = EVERYTHING.has(this.text.toLowerCase()) ? `_:${variable}:_` : this.text;
    this.core = viaCore(() => Region3.parse(text, { variable, params: this.params }));
    if (CONSTANTS.has(this.core.integer)) {
      refuse5("bad-region", `bounds must be rational expressions; pi and e are not supported in bounds yet`);
    }
    this.integer = this.core.integer;
    this.alternatives = this.core.alternatives;
    Object.freeze(this);
  }
  match(x) {
    if (this.fn) {
      const r = this.fn(q2(x));
      return r ? { n: null } : null;
    }
    return viaCore(() => this.core.match(q2(x)));
  }
  test(x) {
    return this.match(x) !== null;
  }
  intervals(a, b) {
    if (this.fn)
      return null;
    return viaCore(() => this.core.intervals(q2(a), q2(b)));
  }
  breakpoints(a, b) {
    if (this.fn)
      return null;
    return viaCore(() => this.core.breakpoints(q2(a), q2(b)));
  }
  toString() {
    return this.text;
  }
}
function where2(strings, ...values) {
  let text = strings[0];
  values.forEach((v, i) => text += String(v) + strings[i + 1]);
  return new Region2(text);
}
function parsePiecewiseText2(text) {
  if (!/\bif\b|\botherwise\b/.test(text))
    return null;
  const parts = text.split(/;|\n/).map((s) => s.trim()).filter(Boolean);
  return parts.map((p) => {
    const m = /^(.*?)\s+if\s+(.*)$/.exec(p);
    if (m)
      return [m[2], m[1]];
    const o = /^(.*?)\s+(otherwise|else)$/.exec(p);
    if (o)
      return ["all", o[1]];
    return refuse5("bad-piecewise", `"${p}" should read "rule if region" or "rule otherwise"`);
  });
}

class PiecewiseFunction2 {
  #cache = new Map;
  constructor(pieces, { variable = "x", params = {} } = {}) {
    if (typeof pieces === "string")
      pieces = parsePiecewiseText2(pieces) ?? refuse5("bad-piecewise", "no pieces found");
    this.variable = variable;
    this.params = Object.freeze({ ...params });
    this.pieces = Object.freeze(pieces.map(([region, rule]) => {
      const R = Region2.from(region, { variable, params });
      const ast = typeof rule === "number" || typeof rule === "bigint" ? { type: "num", value: q2(rule) } : rule instanceof AnalyticFunction2 ? rule.ast : toAst3(rule);
      return Object.freeze({ region: R, ast });
    }));
    for (const p of this.pieces) {
      for (const name of freeVariables2(p.ast)) {
        if (name !== variable && !(name in params) && name !== p.region.integer) {
          refuse5("unbound", `${name} has no value in the rule ${format2(p.ast)}`);
        }
      }
    }
    Object.freeze(this);
  }
  toString() {
    return this.pieces.map((p) => `${format2(p.ast)} if ${p.region}`).join("; ");
  }
  with(p) {
    return new PiecewiseFunction2(this.pieces.map((x) => [x.region.fn ?? x.region.text, x.ast]), { variable: this.variable, params: { ...this.params, ...p } });
  }
  rule(i, n = null) {
    const key = `${i}|${n}`;
    let f = this.#cache.get(key);
    if (!f) {
      const p = this.pieces[i];
      const params = { ...this.params };
      if (p.region.integer)
        params[p.region.integer] = new Rational(BigInt(n ?? 0));
      f = new AnalyticFunction2(p.ast, { variable: this.variable, params });
      this.#cache.set(key, f);
    }
    return f;
  }
  locate(x) {
    for (let i = 0;i < this.pieces.length; i++) {
      const m = this.pieces[i].region.match(x);
      if (m)
        return { index: i, n: m.n, f: this.rule(i, m.n) };
    }
    return null;
  }
  float(x) {
    let X;
    try {
      X = toRational2(x);
    } catch {
      return NaN;
    }
    const at = this.locate(X);
    return at ? at.f.float(x) : NaN;
  }
  segments(a, b) {
    a = q2(a);
    b = q2(b);
    const pts = [a, b];
    for (const p of this.pieces) {
      const bp = p.region.breakpoints(a, b);
      if (bp === null)
        refuse5("no-breakpoints", "a region given as a function has no known breakpoints; interval questions need chain regions");
      pts.push(...bp);
    }
    pts.sort((x, y) => x.compareTo(y));
    const uniq = pts.filter((p, i) => i === 0 || p.compareTo(pts[i - 1]) !== 0);
    const out = [];
    const put = (lo, hi, at) => {
      const probe = at ?? lo.add(hi).divide(new Rational(2n));
      const m = this.locate(probe);
      out.push({ lo, hi, at, index: m?.index ?? null, n: m?.n ?? null, f: m?.f ?? null });
    };
    for (let i = 0;i < uniq.length; i++) {
      put(uniq[i], uniq[i], uniq[i]);
      if (i + 1 < uniq.length)
        put(uniq[i], uniq[i + 1], undefined);
    }
    return out;
  }
  derivative() {
    return new PiecewiseFunction2(this.pieces.map((p) => [p.region, derivative2(p.ast, this.variable)]), { variable: this.variable, params: this.params });
  }
  value(x, opts = {}) {
    const X = q2(x);
    const at = this.locate(X);
    if (!at) {
      return new Refinement2(() => ({ value: NaN, trust: "good" }), function* () {
        return refuse5("undefined", `no piece is defined at ${X}`);
      });
    }
    return at.f.value(X, opts);
  }
  range(interval, opts = {}) {
    const I = Iv.from(interval);
    const self = this;
    return new Refinement2(() => {
      const n = 512;
      let lo = Infinity;
      let hi = -Infinity;
      const a = I.lo.toNumber();
      const b = I.hi.toNumber();
      for (let i = 0;i <= n; i++) {
        const y = self.float(a + (b - a) * i / n);
        if (Number.isFinite(y)) {
          lo = Math.min(lo, y);
          hi = Math.max(hi, y);
        }
      }
      return { value: [lo, hi], trust: "rough" };
    }, function* () {
      let acc = null;
      const segs = self.segments(I.lo, I.hi);
      let k = 0;
      for (const s of segs) {
        k++;
        if (!s.f)
          continue;
        let iv;
        if (s.at)
          iv = Iv.from(s.f.value(s.at, { digits: opts.digits ?? 6 }).exact());
        else {
          const r = s.f.range(new Iv(s.lo, s.hi), opts);
          for (const st of r.stages())
            if (st.stage === "progress")
              yield { done: k, of: segs.length, step: "piece", partial: acc?.toRationalInterval() };
          iv = Iv.from(r.exact());
        }
        acc = acc ? acc.hull(iv) : iv;
      }
      if (!acc)
        refuse5("undefined", "no piece is defined on this interval");
      return { value: acc.toRationalInterval(), via: `certified range on ${segs.filter((s) => s.f && !s.at).length} pieces (closures of the pieces)` };
    });
  }
  integral(a, b, opts = {}) {
    const A = q2(a);
    const B = q2(b);
    const self = this;
    return new Refinement2(() => {
      const value = gaussLegendre3((t) => self.float(t), A.toNumber(), B.toNumber(), 64);
      return { value, trust: Number.isFinite(value) ? "rough" : "unsure" };
    }, function* () {
      const [lo, hi, sgn] = lt(A, B) ? [A, B, ONE3] : [B, A, ONE3.negate()];
      let acc = Iv.point(ZERO3);
      const segs = self.segments(lo, hi).filter((s) => !s.at && lt(s.lo, s.hi));
      let k = 0;
      for (const s of segs) {
        if (!s.f)
          refuse5("undefined", `no piece is defined on (${s.lo}, ${s.hi})`);
        acc = acc.add(Iv.from(s.f.integral(s.lo, s.hi, opts).exact()));
        yield { done: ++k, of: segs.length, step: "piece", partial: acc.scale(sgn).toRationalInterval() };
      }
      return { value: acc.scale(sgn).toRationalInterval(), via: `sum of certified integrals over ${segs.length} pieces` };
    });
  }
  breaks(interval, opts = {}) {
    const I = Iv.from(interval);
    const self = this;
    const digits = opts.digits ?? 12;
    const valueOf = (f, x) => {
      if (!f)
        return null;
      try {
        return f.value(x, { digits }).exact();
      } catch (e) {
        if (e instanceof AnalyticError2)
          return null;
        throw e;
      }
    };
    return new Refinement2(() => ({ value: [], trust: "unsure" }), function* () {
      const segs = self.segments(I.lo, I.hi);
      const regionPoints = new Set(self.pieces.flatMap((p) => p.region.breakpoints(I.lo, I.hi).map(String)));
      const out = [];
      for (let i = 0;i < segs.length; i++) {
        const s = segs[i];
        if (!s.at)
          continue;
        const left = valueOf(segs[i - 1]?.f, s.at);
        const right = valueOf(segs[i + 1]?.f, s.at);
        const value = valueOf(s.f, s.at);
        const leftPiece = segs[i - 1]?.index ?? null;
        const rightPiece = segs[i + 1]?.index ?? null;
        const interior = i > 0 && i < segs.length - 1;
        if (!interior && !regionPoints.has(s.at.toString()))
          continue;
        if (interior && leftPiece === rightPiece && leftPiece === s.index && segs[i - 1].n === segs[i + 1].n)
          continue;
        const same = (u, v) => u && v && u.low.compareTo(v.low) === 0 && u.high.compareTo(v.high) === 0 && u.low.compareTo(u.high) === 0;
        const apart = (u, v) => u && v && (lt(u.high, v.low) || lt(v.high, u.low));
        let kind = "unproven";
        if (!left || !right)
          kind = "edge";
        else if (apart(left, right))
          kind = "jump";
        else if (same(left, right))
          kind = value && same(left, value) ? "continuous" : "removable";
        out.push(Object.freeze({ at: s.at, value, left, right, kind, defined: !!value }));
        yield { done: i + 1, of: segs.length, step: "break" };
      }
      return { value: out, via: "one-sided limits from each piece's rule" };
    });
  }
}
for (const name of ["zeros", "extrema", "inflections", "poles"]) {
  PiecewiseFunction2.prototype[name] = function(interval, opts = {}) {
    const I = Iv.from(Array.isArray(interval) ? new Iv(q2(interval[0]), q2(interval[1])) : interval);
    const self = this;
    return new Refinement2(() => {
      const out = [];
      for (const s of self.segments(I.lo, I.hi)) {
        if (!s.f || s.at)
          continue;
        out.push(...exports_roots[name](s.f, [s.lo, s.hi], opts).quick.value);
      }
      return { value: out, trust: "rough" };
    }, function* () {
      const out = [];
      const segs = self.segments(I.lo, I.hi);
      let k = 0;
      for (const s of segs) {
        k++;
        if (!s.f)
          continue;
        if (s.at) {
          if (name === "zeros") {
            try {
              const v = s.f.value(s.at).exact();
              if (isZero2(v.low) && isZero2(v.high))
                out.push(Object.freeze({ kind: "exact", at: s.at, lo: s.at, hi: s.at, unique: true }));
            } catch (e) {
              if (!(e instanceof AnalyticError2))
                throw e;
            }
          }
          continue;
        }
        const list = exports_roots[name](s.f, [s.lo, s.hi], opts).exact();
        for (const r of list) {
          if (r.at && (r.at.compareTo(s.lo) === 0 || r.at.compareTo(s.hi) === 0))
            continue;
          out.push(Object.freeze({ ...r, piece: s.index, ...s.n !== null ? { n: s.n } : {} }));
        }
        yield { done: k, of: segs.length, step: "piece", partial: out.slice() };
      }
      out.sort((x, y) => x.lo.compareTo(y.lo));
      return { value: out, via: `${name} piece by piece on ${segs.filter((s) => s.f && !s.at).length} pieces` };
    });
  };
}
function piecewise2(pieces, opts) {
  return new PiecewiseFunction2(pieces, opts);
}

// ../shelf/analytic/src/multi.js
var q3 = (x) => typeof x === "string" ? toRational2(x) : typeof x === "number" && !Number.isInteger(x) ? toRational2(x) : toQ3(x);
var R2 = (iv, bits) => iv.roundOut(bits, 6000);
var IZ = Iv.point(ZERO3);
var HALF = new Rational(1n, 2n);
function share(ast) {
  const seen = new Map;
  const ids = new Map;
  const go = (node) => {
    let key;
    let made = node;
    if (node.type === "num")
      key = `n${node.value}`;
    else if (node.type === "var" || node.type === "const")
      key = `${node.type[0]}${node.name}`;
    else {
      const args = node.args.map(go);
      key = `${node.type === "op" ? "o" : "c"}${node.op ?? node.name}(${args.map((a) => ids.get(a)).join(",")})`;
      if (args.some((a, i) => a !== node.args[i]))
        made = { ...node, args };
    }
    const have = seen.get(key);
    if (have)
      return have;
    seen.set(key, made);
    ids.set(made, ids.size);
    return made;
  };
  return go(ast);
}
var unaryCache = new Map;
function unaryDerivatives(key, make) {
  let r = unaryCache.get(key);
  if (!r) {
    const f = make(v2("u"));
    const d1 = simplify3(derivative2(f, "u"));
    const d2 = simplify3(derivative2(d1, "u"));
    unaryCache.set(key, r = { f, d1, d2, higher: [f, d1, d2] });
  }
  return r;
}
function unaryOrder(trees, k) {
  while (trees.higher.length <= k)
    trees.higher.push(simplify3(derivative2(trees.higher[trees.higher.length - 1], "u")));
  return trees.higher[k];
}
var FACT2 = [1n];
for (let k = 1n;k <= 40n; k++)
  FACT2.push(FACT2[FACT2.length - 1] * k);
function unaryTaylor(key, make, a0, K, env, bits) {
  const at = { ...env, u: a0 };
  const U = v2("u");
  const scaleK = (iv, k) => iv.scale(new Rational(1n, FACT2[k]));
  if (key === "sqrt")
    key = "pow 1/2";
  if (key === "exp") {
    const e = encloseAst2(call2("exp", U), at, bits);
    return Array.from({ length: K + 1 }, (_, k) => scaleK(e, k));
  }
  if (key === "sin" || key === "cos") {
    const sn = encloseAst2(call2("sin", U), at, bits);
    const cs = encloseAst2(call2("cos", U), at, bits);
    const cycle = [sn, cs, sn.neg(), cs.neg()];
    const shift = key === "sin" ? 0 : 1;
    return Array.from({ length: K + 1 }, (_, k) => scaleK(cycle[(k + shift) % 4], k));
  }
  if (key === "sinh" || key === "cosh") {
    const sh = encloseAst2(call2("sinh", U), at, bits);
    const ch = encloseAst2(call2("cosh", U), at, bits);
    return Array.from({ length: K + 1 }, (_, k) => scaleK(k % 2 === 0 === (key === "sinh") ? sh : ch, k));
  }
  if (key === "recip" || key === "log") {
    const out = [encloseAst2(key === "log" ? call2("log", U) : op2("/", num2(1), U), at, bits)];
    const inv = key === "log" ? encloseAst2(op2("/", num2(1), U), at, bits) : out[0];
    let power = key === "log" ? Iv.point(ONE3) : inv;
    for (let k = 1;k <= K; k++) {
      power = R2(power.mul(inv), bits);
      out.push(key === "log" ? power.scale(new Rational(k % 2 ? 1n : -1n, BigInt(k))) : k % 2 ? power.neg() : power);
    }
    return out;
  }
  if (key.startsWith("pow ")) {
    const c = toRational2(key.slice(4));
    if (c.denominator === 1n && c.numerator >= 0n && c.numerator <= 64n) {
      const n = Number(c.numerator);
      const out = [];
      let binom = 1n;
      for (let k = 0;k <= K; k++) {
        out.push(k > n ? IZ : R2(a0.pow(n - k).scale(new Rational(binom)), bits));
        binom = binom * BigInt(n - k) / BigInt(k + 1);
      }
      return out;
    }
    if (le(a0.lo, ZERO3) && ge(a0.hi, ZERO3))
      refuse5("not-smooth", "a fractional power has no derivative at 0");
    const inv = R2(encloseAst2(op2("/", num2(1), U), at, bits), bits);
    let power = R2(encloseAst2(op2("^", U, num2(c)), at, bits), bits);
    const out = [];
    let binom = ONE3;
    for (let k = 0;k <= K; k++) {
      out.push(power.scale(binom));
      power = R2(power.mul(inv), bits);
      binom = binom.multiply(c.subtract(new Rational(BigInt(k)))).divide(new Rational(BigInt(k + 1)));
    }
    return out;
  }
  const trees = unaryDerivatives(key, make);
  return Array.from({ length: K + 1 }, (_, k) => scaleK(encloseAst2(unaryOrder(trees, k), at, bits), k));
}
function taylorAlong(ast, env, name, bits = 64, K = 4, scale = null) {
  const P = BigInt(bits + 64);
  const UNIT = 1n << P;
  const floor = (r) => {
    const n = r.numerator << P;
    const d = r.denominator;
    const quotient = n / d;
    return n < 0n && n % d !== 0n ? quotient - 1n : quotient;
  };
  const from = (iv) => [floor(iv.lo), -floor(iv.hi.negate())];
  const toIv = ([lo, hi]) => new Iv(new Rational(lo, UNIT), new Rational(hi, UNIT));
  const Z = [0n, 0n];
  const U1 = [UNIT, UNIT];
  const isZero = (x) => x[0] === 0n && x[1] === 0n;
  const zero = () => new Array(K + 1).fill(Z);
  const fdiv = (n, d) => {
    const quotient = n / d;
    return n % d !== 0n && n < 0n !== d < 0n ? quotient - 1n : quotient;
  };
  const cdiv = (n, d) => -fdiv(-n, d);
  const memo = new Map;
  let smooth = true;
  const go = (node) => {
    if (node.type !== "op" && node.type !== "call")
      return eval1(node);
    let r = memo.get(node);
    if (r === undefined)
      memo.set(node, r = eval1(node));
    return r;
  };
  const constant = (val) => {
    const c = zero();
    c[0] = val;
    return c;
  };
  const isConstant = (a) => a.every((x, k) => k === 0 || isZero(x));
  const wsum = (x, y, j, lo0, hi0, w) => {
    let lo = 0n;
    let hi = 0n;
    for (let i = lo0;i <= hi0; i++) {
      const p = x[i];
      const q2 = y[j - i];
      if (isZero(p) || isZero(q2))
        continue;
      const weight = w ? w(i) : 1n;
      if (weight === 0n)
        continue;
      let least;
      let most;
      if (p[0] >= 0n && q2[0] >= 0n) {
        least = p[0] * q2[0];
        most = p[1] * q2[1];
      } else {
        const p1 = p[0] * q2[0];
        const p2 = p[0] * q2[1];
        const p3 = p[1] * q2[0];
        const p4 = p[1] * q2[1];
        least = p1 < p2 ? p1 : p2;
        if (p3 < least)
          least = p3;
        if (p4 < least)
          least = p4;
        most = p1 > p2 ? p1 : p2;
        if (p3 > most)
          most = p3;
        if (p4 > most)
          most = p4;
      }
      if (weight > 0n) {
        lo += least * weight;
        hi += most * weight;
      } else {
        lo += most * weight;
        hi += least * weight;
      }
    }
    return [lo, hi];
  };
  const settle = ([lo, hi], d = 1n) => [fdiv(lo, d << P), cdiv(hi, d << P)];
  const mulI = (x, y) => settle(wsum([x], [y], 0, 0, 0));
  const recipI = (y) => {
    if (y[0] <= 0n && y[1] >= 0n)
      refuse5("division-by-zero", "division by an interval that contains 0");
    const sq = UNIT * UNIT;
    return y[0] > 0n ? [fdiv(sq, y[1]), cdiv(sq, y[0])] : [fdiv(sq, y[1]), cdiv(sq, y[0])];
  };
  const mul = (a, b) => {
    const out = [];
    for (let k = 0;k <= K; k++)
      out.push(settle(wsum(a, b, k, 0, k)));
    return out;
  };
  const neg = (a) => a.map((x) => [-x[1], -x[0]]);
  const addS = (a, b) => a.map((x, k) => [x[0] + b[k][0], x[1] + b[k][1]]);
  const big = (i) => BigInt(i);
  const value = (a0, make) => from(encloseAst2(make(v2("u")), { ...env, u: toIv(a0) }, bits));
  const integrate = (a, b0, gOf) => {
    const b = zero();
    b[0] = b0;
    const g = [];
    for (let j = 1;j <= K; j++) {
      g[j - 1] = gOf(b, j - 1);
      b[j] = settle(wsum(a, g, j, 1, j, big), big(j));
    }
    return b;
  };
  const recipS = (a) => {
    const inv = recipI(a[0]);
    const b = zero();
    b[0] = inv;
    for (let j = 1;j <= K; j++) {
      const t = settle(wsum(a, b, j, 1, j));
      b[j] = mulI([-t[1], -t[0]], inv);
    }
    return b;
  };
  const expS = (a) => integrate(a, value(a[0], (u) => call2("exp", u)), (b, i) => b[i]);
  const logS = (a) => {
    const b = zero();
    b[0] = value(a[0], (u) => call2("log", u));
    const inv = recipI(a[0]);
    for (let j = 1;j <= K; j++) {
      const t = j > 1 ? settle(wsum(b, a, j, 1, j - 1, big), big(j)) : Z;
      b[j] = mulI([a[j][0] - t[1], a[j][1] - t[0]], inv);
    }
    return b;
  };
  const powS = (a, c) => {
    if (c.denominator === 1n && c.numerator >= 0n && c.numerator <= 64n) {
      let out = constant(U1);
      let base = a;
      for (let n = c.numerator;n > 0n; n >>= 1n) {
        if (n & 1n)
          out = mul(out, base);
        if (n > 1n)
          base = mul(base, base);
      }
      return out;
    }
    if (a[0][0] <= 0n && a[0][1] >= 0n)
      refuse5("not-smooth", "a fractional or negative power has no derivative at 0");
    const b = zero();
    b[0] = value(a[0], (u) => op2("^", u, num2(c)));
    const inv = recipI(a[0]);
    for (let j = 1;j <= K; j++) {
      const t = settle(wsum(a, b, j, 1, j, (i) => c.numerator * big(i) - c.denominator * big(j - i)), big(j) * c.denominator);
      b[j] = mulI(t, inv);
    }
    return b;
  };
  const trig = (a, hyperbolic) => {
    const s = zero();
    const c = zero();
    s[0] = value(a[0], (u) => call2(hyperbolic ? "sinh" : "sin", u));
    c[0] = value(a[0], (u) => call2(hyperbolic ? "cosh" : "cos", u));
    for (let j = 1;j <= K; j++) {
      s[j] = settle(wsum(a, c, j, 1, j, big), big(j));
      const t = settle(wsum(a, s, j, 1, j, big), big(j));
      c[j] = hyperbolic ? t : [-t[1], -t[0]];
    }
    return [s, c];
  };
  const one = () => constant(U1);
  const square = (a) => mul(a, a);
  const apply = (fname, a) => {
    switch (fname) {
      case "exp":
        return expS(a);
      case "log":
        return logS(a);
      case "sin":
        return trig(a, false)[0];
      case "cos":
        return trig(a, false)[1];
      case "sinh":
        return trig(a, true)[0];
      case "cosh":
        return trig(a, true)[1];
      case "sqrt":
        return powS(a, new Rational(1n, 2n));
      case "cbrt":
        return powS(a, new Rational(1n, 3n));
      case "log1p":
        return logS(addS(one(), a));
      case "tan":
      case "tanh": {
        const sq = [];
        return integrate(a, value(a[0], (u) => call2(fname, u)), (b, i) => {
          sq[i] = settle(wsum(b, b, i, 0, i));
          const t = fname === "tan" ? sq[i] : [-sq[i][1], -sq[i][0]];
          return i === 0 ? [t[0] + UNIT, t[1] + UNIT] : t;
        });
      }
      case "atan": {
        const g = recipS(addS(one(), square(a)));
        return integrate(a, value(a[0], (u) => call2("atan", u)), (_b, i) => g[i]);
      }
      case "asin":
      case "acos": {
        const g = powS(addS(one(), neg(square(a))), new Rational(-1n, 2n));
        const signed = fname === "asin" ? g : neg(g);
        return integrate(a, value(a[0], (u) => call2(fname, u)), (_b, i) => signed[i]);
      }
      case "fresnelS":
      case "fresnelC": {
        const halfPi = from(encloseAst2(op2("/", { type: "const", name: "pi" }, num2(2)), {}, bits));
        const g = trig(mul(constant(halfPi), square(a)), false)[fname === "fresnelS" ? 0 : 1];
        return integrate(a, value(a[0], (u) => call2(fname, u)), (_b, i) => g[i]);
      }
      case "Si": {
        const g = mul(trig(a, false)[0], recipS(a));
        return integrate(a, value(a[0], (u) => call2("Si", u)), (_b, i) => g[i]);
      }
      case "lgamma":
      case "gamma":
      case "digamma":
      case "trigamma": {
        const a0 = toIv(a[0]);
        const start = fname === "digamma" ? 0 : fname === "trigamma" ? 1 : -1;
        const F = [];
        for (let k = 0;k <= K; k++) {
          const m = start + k;
          const iv = m < 0 ? lgammaIv(a0, bits) : polygammaIv(m, a0, bits);
          F.push(from(iv.scale(new Rational(1n, FACT2[k]))));
        }
        const out = zero();
        out[0] = F[0];
        const tail = a.map((x, k) => k === 0 ? Z : x);
        let power = constant(U1);
        for (let k = 1;k <= K; k++) {
          power = mul(power, tail);
          for (let j = k;j <= K; j++) {
            const t = mulI(F[k], power[j]);
            out[j] = [out[j][0] + t[0], out[j][1] + t[1]];
          }
        }
        return fname === "gamma" ? expS(out) : out;
      }
      case "erf": {
        const factor = from(encloseAst2(op2("/", num2(2), call2("sqrt", { type: "const", name: "pi" })), {}, bits));
        const g = mul(constant(factor), expS(neg(square(a))));
        return integrate(a, value(a[0], (u) => call2("erf", u)), (_b, i) => g[i]);
      }
    }
    return refuse5("bad-expression", `cannot expand ${fname}`);
  };
  const besselS = (a, n) => {
    const a0 = toIv(a[0]);
    const rows = new Map;
    for (let m = n - K;m <= n + K; m++) {
      const row = zero();
      row[0] = from(besselJIv(m, a0, bits));
      rows.set(m, row);
    }
    for (let j = 1;j <= K; j++) {
      for (let m = n - K + j;m <= n + K - j; m++) {
        const below = rows.get(m - 1);
        const above = rows.get(m + 1);
        const diff = [];
        for (let i = 0;i < j; i++)
          diff.push([below[i][0] - above[i][1], below[i][1] - above[i][0]]);
        rows.get(m)[j] = settle(wsum(a, diff, j, 1, j, big), 2n * big(j));
      }
    }
    return rows.get(n);
  };
  const compose = (a, fname, make, run) => {
    if (isConstant(a))
      return constant(value(a[0], make));
    try {
      return run();
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      const out = constant(value(a[0], make));
      smooth = false;
      return out;
    }
  };
  const eval1 = (node) => {
    switch (node.type) {
      case "num":
        return constant(from(Iv.point(node.value)));
      case "const":
        return constant(from(encloseAst2(node, env, bits)));
      case "var": {
        const val = env[node.name];
        if (val === undefined)
          refuse5("unbound", `no value for ${node.name}`);
        const c = constant(from(val));
        if (node.name === name)
          c[1] = scale ? from(Iv.point(scale)) : U1;
        return c;
      }
      case "op": {
        if (node.op === "neg")
          return neg(go(node.args[0]));
        if (node.op === "+")
          return addS(go(node.args[0]), go(node.args[1]));
        if (node.op === "-")
          return addS(go(node.args[0]), neg(go(node.args[1])));
        if (node.op === "*")
          return mul(go(node.args[0]), go(node.args[1]));
        if (node.op === "/") {
          const b = go(node.args[1]);
          return mul(go(node.args[0]), compose(b, "recip", (u) => op2("/", num2(1), u), () => recipS(b)));
        }
        if (node.op === "^") {
          const a = go(node.args[0]);
          const c = constantRational(node.args[1]);
          if (c !== null)
            return compose(a, "pow", (u) => op2("^", u, num2(c)), () => powS(a, c));
          const logu = compose(a, "log", (u) => call2("log", u), () => logS(a));
          const e = mul(go(node.args[1]), logu);
          return compose(e, "exp", (u) => call2("exp", u), () => expS(e));
        }
        break;
      }
      case "call": {
        if (node.name === "min" || node.name === "max" || node.name === "abs") {
          const a = go(node.args[0]);
          if (node.name === "abs") {
            if (a[0][0] >= 0n)
              return a;
            if (a[0][1] <= 0n)
              return neg(a);
            smooth = false;
            return constant([0n, -a[0][0] > a[0][1] ? -a[0][0] : a[0][1]]);
          }
          const b = go(node.args[1]);
          const isMin = node.name === "min";
          if (isMin ? a[0][1] <= b[0][0] : a[0][0] >= b[0][1])
            return a;
          if (isMin ? b[0][1] <= a[0][0] : b[0][0] >= a[0][1])
            return b;
          smooth = false;
          const pick = (x, y) => (isMin ? x < y : x > y) ? x : y;
          return constant([pick(a[0][0], b[0][0]), pick(a[0][1], b[0][1])]);
        }
        if (node.name === "besselJ") {
          const order = Number(node.args[0].value.numerator);
          const a = go(node.args[1]);
          return compose(a, "besselJ", (u) => call2("besselJ", node.args[0], u), () => besselS(a, order));
        }
        const fname = node.name === "ln" ? "log" : node.name;
        const a = go(node.args[0]);
        return compose(a, fname, (u) => call2(fname, u), () => apply(fname, a));
      }
    }
    return refuse5("bad-expression", `cannot evaluate ${node.type} ${node.op ?? node.name ?? ""}`);
  };
  const out = go(ast);
  return smooth ? out.map(toIv) : null;
}
function jet2(ast, env, names, bits = 64, order = 2) {
  const n = names.length;
  const index = new Map(names.map((name, i) => [name, i]));
  let smooth = true;
  const zeros = () => new Array(n).fill(IZ);
  const zeroH = () => Array.from({ length: n }, zeros);
  const constant = (val) => ({ v: val, g: order >= 1 ? zeros() : null, h: order >= 2 ? zeroH() : null });
  const memo = new Map;
  const go = (node) => {
    if (node.type !== "op" && node.type !== "call")
      return eval1(node);
    let r = memo.get(node);
    if (r === undefined)
      memo.set(node, r = eval1(node));
    return r;
  };
  const add = (a, b, sign) => ({
    v: R2(sign > 0 ? a.v.add(b.v) : a.v.sub(b.v), bits),
    g: order >= 1 ? a.g.map((x, i) => R2(sign > 0 ? x.add(b.g[i]) : x.sub(b.g[i]), bits)) : null,
    h: order >= 2 ? a.h.map((row, i) => row.map((x, j) => R2(sign > 0 ? x.add(b.h[i][j]) : x.sub(b.h[i][j]), bits))) : null
  });
  const mul = (a, b) => ({
    v: R2(a.v.mul(b.v), bits),
    g: order >= 1 ? a.g.map((x, i) => R2(x.mul(b.v).add(a.v.mul(b.g[i])), bits)) : null,
    h: order >= 2 ? a.h.map((row, i) => row.map((x, j) => j < i ? null : R2(x.mul(b.v).add(a.g[i].mul(b.g[j])).add(a.g[j].mul(b.g[i])).add(a.v.mul(b.h[i][j])), bits))).map((row, i, all) => row.map((x, j) => j < i ? all[j][i] : x)) : null
  });
  const compose = (a, key, make) => {
    if (order === 0)
      return { v: R2(encloseAst2(make(v2("u")), { ...env, u: a.v }, bits), bits), g: null, h: null };
    let F;
    try {
      F = unaryTaylor(key, make, a.v, order, env, bits);
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      smooth = false;
      F = [encloseAst2(make(v2("u")), { ...env, u: a.v }, bits), IZ, IZ];
    }
    const d1 = F[1];
    const d2 = order >= 2 ? F[2].scale(TWO3) : IZ;
    return {
      v: R2(F[0], bits),
      g: a.g.map((x) => R2(d1.mul(x), bits)),
      h: order >= 2 ? a.h.map((row, i) => row.map((x, j) => R2(d2.mul(a.g[i]).mul(a.g[j]).add(d1.mul(x)), bits))) : null
    };
  };
  const eval1 = (node) => {
    switch (node.type) {
      case "num":
        return constant(Iv.point(node.value));
      case "const":
        return constant(encloseAst2(node, env, bits));
      case "var": {
        const val = env[node.name];
        if (val === undefined)
          refuse5("unbound", `no value for ${node.name}`);
        const out = constant(val);
        const i = index.get(node.name);
        if (i !== undefined && order >= 1)
          out.g[i] = Iv.point(ONE3);
        return out;
      }
      case "op": {
        if (node.op === "neg") {
          const a = go(node.args[0]);
          return { v: a.v.neg(), g: a.g && a.g.map((x) => x.neg()), h: a.h && a.h.map((row) => row.map((x) => x.neg())) };
        }
        if (node.op === "+")
          return add(go(node.args[0]), go(node.args[1]), 1);
        if (node.op === "-")
          return add(go(node.args[0]), go(node.args[1]), -1);
        if (node.op === "*")
          return mul(go(node.args[0]), go(node.args[1]));
        if (node.op === "/") {
          const b = go(node.args[1]);
          return mul(go(node.args[0]), compose(b, "recip", (u) => op2("/", num2(1), u)));
        }
        if (node.op === "^") {
          const c = constantRational(node.args[1]);
          if (c !== null)
            return compose(go(node.args[0]), `pow ${c}`, (u) => op2("^", u, num2(c)));
          const logu = compose(go(node.args[0]), "log", (u) => call2("log", u));
          return compose(mul(go(node.args[1]), logu), "exp", (u) => call2("exp", u));
        }
        break;
      }
      case "call": {
        if (node.name === "min" || node.name === "max") {
          const a = go(node.args[0]);
          const b = go(node.args[1]);
          const pickA = node.name === "min" ? le(a.v.hi, b.v.lo) : ge(a.v.lo, b.v.hi);
          const pickB = node.name === "min" ? le(b.v.hi, a.v.lo) : ge(b.v.lo, a.v.hi);
          if (pickA)
            return a;
          if (pickB)
            return b;
          smooth = false;
          const lo = node.name === "min" ? min(a.v.lo, b.v.lo) : max(a.v.lo, b.v.lo);
          const hi = node.name === "min" ? min(a.v.hi, b.v.hi) : max(a.v.hi, b.v.hi);
          return { v: new Iv(lo, hi), g: a.g, h: a.h };
        }
        if (node.name === "abs") {
          const a = go(node.args[0]);
          if (ge(a.v.lo, ZERO3))
            return a;
          if (le(a.v.hi, ZERO3))
            return { v: a.v.neg(), g: a.g && a.g.map((x) => x.neg()), h: a.h && a.h.map((row) => row.map((x) => x.neg())) };
          smooth = false;
          return { v: new Iv(ZERO3, a.v.mag), g: a.g, h: a.h };
        }
        const name = node.name === "ln" ? "log" : node.name;
        return compose(go(node.args[0]), name, (u) => call2(name, u));
      }
    }
    return refuse5("bad-expression", `cannot evaluate ${node.type} ${node.op ?? node.name ?? ""}`);
  };
  const out = go(ast);
  return { v: out.v, g: out.g, h: out.h, smooth };
}
var substitute = (ast, map) => {
  if (ast.type === "var")
    return map.has(ast.name) ? map.get(ast.name) : ast;
  if (!ast.args)
    return ast;
  return { ...ast, args: ast.args.map((a) => substitute(a, map)) };
};
var affineAst = (bound, names) => {
  let out = num2(bound.constant);
  bound.coefficients.forEach((c, i) => {
    if (c.numerator === 0n)
      return;
    out = op2("+", out, op2("*", num2(c), v2(names[i])));
  });
  return simplify3(out);
};
function singleBounds(bounds, constraints, names, depth) {
  const same = (a, b) => a.constant.equals(b.constant) && a.coefficients.every((c, i) => c.equals(b.coefficients[i]));
  for (let k = 0;k < bounds.length; k++) {
    for (const which of ["lower", "upper"]) {
      const list = bounds[k][which];
      if (list.length < 2)
        continue;
      const [A, B] = list;
      const width = names.length;
      const diff = { coefficients: Array.from({ length: width }, (_, i) => (A.coefficients[i] ?? ZERO3).subtract(B.coefficients[i] ?? ZERO3)), constant: A.constant.subtract(B.constant) };
      const drop = (bs, gone) => bs.map((b, i) => i === k ? { ...b, [which]: b[which].filter((x) => !same(x, gone)) } : b);
      if (diff.coefficients.every((c) => c.numerator === 0n)) {
        const aWins = which === "lower" ? diff.constant.numerator >= 0n : diff.constant.numerator <= 0n;
        return singleBounds(drop(bounds, aWins ? B : A), constraints, names, depth);
      }
      if (depth > 24)
        refuse5("bad-region", "the region has too many competing bounds to cut into simple pieces");
      const out = [];
      for (const sign of [1, -1]) {
        const extra = { coefficients: diff.coefficients.map((c) => sign > 0 ? c : c.negate()), constant: sign > 0 ? diff.constant : diff.constant.negate() };
        const loser = which === "lower" === sign > 0 ? B : A;
        const text = constraintsText([...constraints, extra], names);
        for (const cell of MultiRegion.parse(text, { variables: names }).cells()) {
          if (cell.measure !== null && cell.measure.numerator === 0n)
            continue;
          out.push(...singleBounds(drop(cell.bounds, loser), cell.constraints, names, depth + 1));
        }
      }
      return out;
    }
  }
  return [bounds];
}
function constraintsText(constraints, names) {
  const chains = [];
  for (const { coefficients, constant } of constraints) {
    let j = coefficients.length - 1;
    while (j >= 0 && coefficients[j].numerator === 0n)
      j -= 1;
    if (j < 0)
      continue;
    const c = coefficients[j];
    let rest = `(${constant.negate().divide(c)})`;
    for (let i = 0;i < j; i++)
      if (coefficients[i].numerator !== 0n)
        rest += ` + (${coefficients[i].negate().divide(c)})*${names[i]}`;
    chains.push(c.numerator > 0n ? `(${rest}):${names[j]}:_` : `_:${names[j]}:(${rest})`);
  }
  return chains.join(" && ");
}
function piecesOf(region, names, params) {
  if (typeof region === "string")
    region = MultiRegion.parse(region, { variables: names, params });
  if (region instanceof MultiRegion) {
    if (region.variables.length !== names.length || region.variables.some((name, i) => name !== names[i])) {
      refuse5("bad-region", `the region's variables (${region.variables.join(", ")}) must be the function's (${names.join(", ")}), in the same order`);
    }
    const cells = region.cells();
    for (let i = 0;i < cells.length; i++) {
      for (let j = i + 1;j < cells.length; j++) {
        if (cells[i].alternative === cells[j].alternative)
          continue;
        const apart = cells[i].box.some(([lo, hi], k) => ge(lo, cells[j].box[k][1]) || le(hi, cells[j].box[k][0]));
        if (!apart)
          refuse5("bad-region", "the alternatives joined by || may overlap; give regions that do not overlap, or handle each one separately");
      }
    }
    return cells.flatMap((cell) => singleBounds(cell.bounds, cell.constraints, names, 0)).map((bounds) => bounds.map((b, k) => {
      if (!b.lower.length || !b.upper.length)
        refuse5("bad-region", `the region is not bounded in ${names[k]}`);
      return { name: names[k], lo: affineAst(b.lower[0], names), hi: affineAst(b.upper[0], names) };
    }));
  }
  const sides = Array.isArray(region) ? names.map((_, i) => region[i]) : names.map((name) => region?.[name]);
  return [sides.map((side, k) => {
    let pair = side;
    if (side instanceof RationalInterval)
      pair = [side.low, side.high];
    if (!Array.isArray(pair) || pair.length !== 2)
      refuse5("bad-region", `the region needs [low, high] for ${names[k]}`);
    const tree = (x) => {
      if (typeof x === "string") {
        const t = toAst3(x);
        for (const name of freeVariables2(t)) {
          if (names.indexOf(name) >= k && !(name in params))
            refuse5("bad-region", `the bounds of ${names[k]} may only use the variables before it (${names.slice(0, k).join(", ") || "none"}), not ${name}`);
        }
        return t;
      }
      return num2(q3(x));
    };
    return { name: names[k], lo: tree(pair[0]), hi: tree(pair[1]) };
  })];
}
function flatten(ast, piece, paramEnv, bits) {
  const map = new Map;
  const names = [];
  const box = {};
  let weight = num2(1);
  for (const { name, lo, hi } of piece) {
    const L = substitute(lo, map);
    const H = substitute(hi, map);
    const cl = constantInterval(L, paramEnv, bits);
    const ch = constantInterval(H, paramEnv, bits);
    if (cl && ch && cl.isPoint && ch.isPoint) {
      if (gt(cl.lo, ch.lo))
        refuse5("bad-region", `the bounds of ${name} are reversed`);
      names.push(name);
      box[name] = new Iv(cl.lo, ch.lo);
      continue;
    }
    const s = `${name}′`;
    names.push(s);
    box[s] = new Iv(ZERO3, ONE3);
    const span = op2("-", H, L);
    map.set(name, op2("+", L, op2("*", v2(s), span)));
    weight = op2("*", weight, span);
  }
  return { ast: substitute(ast, map), weight, names, box };
}
function constantInterval(ast, paramEnv, bits) {
  for (const name of freeVariables2(ast))
    if (!(name in paramEnv))
      return null;
  try {
    return encloseAst2(ast, paramEnv, bits);
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
    return null;
  }
}
var tenTo = (d) => new Rational(1n, 10n ** BigInt(d));

class ScalarField2 {
  #float;
  constructor(expression, variables, { params = {} } = {}) {
    this.ast = toAst3(expression);
    if (!Array.isArray(variables) || !variables.length)
      refuse5("bad-variables", 'give the variables in order, such as ["x", "y"]');
    this.variables = Object.freeze([...variables]);
    this.params = Object.freeze({ ...params });
    for (const name of freeVariables2(this.ast)) {
      if (!this.variables.includes(name) && !(name in params))
        refuse5("unbound", `${name} has no value: list it in the variables or pass it in params`);
    }
    Object.freeze(this);
  }
  get dimension() {
    return this.variables.length;
  }
  toString() {
    return format2(this.ast);
  }
  with(p) {
    return new ScalarField2(this.ast, this.variables, { params: { ...this.params, ...p } });
  }
  #same(ast) {
    return new ScalarField2(ast, this.variables, { params: this.params });
  }
  #paramEnv() {
    const env = {};
    for (const [k, val] of Object.entries(this.params))
      env[k] = Iv.from(typeof val === "string" || typeof val === "number" ? q3(val) : val);
    return env;
  }
  #point(p) {
    const list = Array.isArray(p) ? p : this.variables.map((name) => p?.[name]);
    if (list.length !== this.dimension || list.some((x) => x === undefined))
      refuse5("bad-point", `a point needs a value for each of ${this.variables.join(", ")}`);
    return list.map((x) => x instanceof RationalInterval || x instanceof Iv ? Iv.from(x) : Array.isArray(x) ? new Iv(q3(x[0]), q3(x[1])) : Iv.point(q3(x)));
  }
  #env(point) {
    const env = this.#paramEnv();
    this.variables.forEach((name, i) => env[name] = point[i]);
    return env;
  }
  float(p) {
    const f = this.#float ??= compileFloat3(this.ast);
    const env = floatEnv(this.params);
    const list = Array.isArray(p) ? p : this.variables.map((name) => p[name]);
    this.variables.forEach((name, i) => env[name] = Number(list[i]));
    return f(env);
  }
  partial(...names) {
    let ast = this.ast;
    for (const name of names) {
      if (!this.variables.includes(name))
        refuse5("unbound", `${name} is not one of the variables`);
      ast = simplify3(derivative2(ast, name));
    }
    return this.#same(ast);
  }
  gradient() {
    return this.variables.map((name) => this.partial(name));
  }
  hessian() {
    const g = this.gradient();
    return g.map((gi) => this.variables.map((name) => gi.partial(name)));
  }
  laplacian() {
    return this.#same(simplify3(this.variables.map((name) => this.partial(name, name).ast).reduce((a, b) => op2("+", a, b))));
  }
  substitute(values) {
    const map = new Map(Object.entries(values).map(([k, val]) => [k, typeof val === "string" ? toAst3(val) : val?.type ? val : num2(q3(val))]));
    const rest = this.variables.filter((name) => !map.has(name));
    const ast = simplify3(substitute(this.ast, map));
    if (rest.length === 1)
      return new AnalyticFunction2(ast, { variable: rest[0], params: this.params });
    if (rest.length === 0)
      return new AnalyticFunction2(ast, { params: this.params });
    return new ScalarField2(ast, rest, { params: this.params });
  }
  along(curve, { variable: t = "t" } = {}) {
    const map = new Map(this.variables.map((name) => [name, toAst3(String(curve[name]))]));
    return new AnalyticFunction2(simplify3(substitute(this.ast, map)), { variable: t, params: this.params });
  }
  jet(p, { digits = 20, order = 2 } = {}) {
    const point = this.#point(p);
    const r = jet2(this.ast, this.#env(point), this.variables, bitsForDigits2(digits) + 24, order);
    const out = (x) => x.toRationalInterval();
    return {
      value: out(r.v),
      gradient: r.g && r.smooth ? r.g.map(out) : null,
      hessian: r.h && r.smooth ? r.h.map((row) => row.map(out)) : null,
      smooth: r.smooth
    };
  }
  value(p, opts = {}) {
    const digits = opts.digits ?? 20;
    const point = this.#point(p);
    return new Refinement2(() => {
      const value = this.float(point.map((x) => x.mid.toNumber()));
      return { value, trust: Number.isFinite(value) ? "good" : "unsure" };
    }, function* () {
      let bits = Math.max(64, bitsForDigits2(digits) + 16);
      for (let attempt = 1;; attempt++) {
        const r = encloseAst2(this.ast, this.#env(point), bits);
        const narrow = r.isPoint || !r.containsZero() && le(r.width, r.mig.multiply(tenTo(digits))) || r.containsZero() && le(r.width, tenTo(digits * 4));
        if (narrow || bits >= 8192)
          return { value: r.toRationalInterval(), via: r.isPoint ? "exact rational arithmetic" : `certified enclosure at ${bits} bits` };
        yield { done: attempt, of: attempt + 1, step: `bits ${bits}`, partial: r.toRationalInterval() };
        bits *= 2;
      }
    }.bind(this));
  }
  directional(p, direction, opts = {}) {
    const dir = (Array.isArray(direction) ? direction : this.variables.map((name) => direction[name])).map((x) => typeof x === "string" && /[a-z(]/i.test(x) ? toAst3(x) : num2(q3(x)));
    let ast = this.gradient().map((g, i) => op2("*", g.ast, dir[i])).reduce((a, b) => op2("+", a, b));
    if (opts.unit !== false)
      ast = op2("/", ast, call2("sqrt", dir.map((d) => op2("^", d, num2(2))).reduce((a, b) => op2("+", a, b))));
    return this.#same(simplify3(ast)).value(p, opts);
  }
  linearization(p, opts = {}) {
    const point = this.#point(p);
    const j = this.jet(point, { ...opts, order: 1 });
    if (!j.smooth)
      refuse5("not-smooth", "the function is not differentiable at this point");
    const mid = (iv) => num2(iv.low.add(iv.high).divide(TWO3));
    let ast = mid(j.value);
    this.variables.forEach((name, i) => {
      ast = op2("+", ast, op2("*", mid(j.gradient[i]), op2("-", v2(name), num2(point[i].mid))));
    });
    return this.#same(simplify3(ast));
  }
  range(region, opts = {}) {
    const pieces = piecesOf(region, this.variables, this.params);
    return new Refinement2(() => {
      let lo = Infinity;
      let hi = -Infinity;
      for (const s of this.#samples(pieces, opts.samples ?? 24)) {
        if (Number.isNaN(s.value))
          return { value: [NaN, NaN], trust: "unsure" };
        if (s.value < lo)
          lo = s.value;
        if (s.value > hi)
          hi = s.value;
      }
      return { value: [lo, hi], trust: "rough" };
    }, () => rangeStages(this, pieces, this.#paramEnv(), opts));
  }
  integral(region, opts = {}) {
    const pieces = piecesOf(region, this.variables, this.params);
    return new Refinement2(() => {
      let total = 0;
      for (const piece of pieces)
        total += this.#floatIntegral(piece, opts.nodes ?? 12);
      const boxy = pieces.every((piece) => piece.every(({ lo, hi }) => constantRational(lo) !== null && constantRational(hi) !== null));
      return { value: total, trust: !Number.isFinite(total) ? "unsure" : boxy ? "good" : "rough" };
    }, () => integralStages(this, pieces, this.#paramEnv(), opts));
  }
  criticalPoints(box, opts = {}) {
    const [piece] = piecesOf(box, this.variables, this.params);
    const B = piece.map(({ name, lo, hi }) => {
      const a = constantRational(lo);
      const b = constantRational(hi);
      if (a === null || b === null)
        refuse5("bad-region", `criticalPoints needs a box with rational sides (${name})`);
      return new Iv(a, b);
    });
    return new Refinement2(() => ({ value: this.#floatCritical(B, opts), trust: "rough" }), () => criticalStages(this, B, this.#paramEnv(), opts));
  }
  *#samples(pieces, n) {
    const fenv = floatEnv(this.params);
    for (const piece of pieces) {
      const bounds = piece.map(({ lo, hi }) => [compileFloat3(lo), compileFloat3(hi)]);
      const d = piece.length;
      const per = Math.max(3, Math.round(n ** (2 / d)));
      const idx = new Array(d).fill(0);
      for (;; ) {
        const env = { ...fenv };
        const pt = [];
        for (let k = 0;k < d; k++) {
          const a = bounds[k][0](env);
          const b = bounds[k][1](env);
          const x = a + (b - a) * idx[k] / (per - 1);
          env[piece[k].name] = x;
          pt.push(x);
        }
        yield { point: pt, value: this.float(pt) };
        let k = d - 1;
        while (k >= 0 && ++idx[k] === per)
          idx[k--] = 0;
        if (k < 0)
          break;
      }
    }
  }
  #floatIntegral(piece, nodes) {
    const [xs, ws] = gaussNodes(nodes);
    const fenv = floatEnv(this.params);
    const bounds = piece.map(({ lo, hi }) => [compileFloat3(lo), compileFloat3(hi)]);
    const rec = (k, env, pt) => {
      if (k === piece.length)
        return this.float(pt);
      const a = bounds[k][0](env);
      const b = bounds[k][1](env);
      let s = 0;
      for (let i = 0;i < xs.length; i++) {
        const x = (a + b) / 2 + (b - a) / 2 * xs[i];
        s += ws[i] * rec(k + 1, { ...env, [piece[k].name]: x }, [...pt, x]);
      }
      return s * (b - a) / 2;
    };
    return rec(0, fenv, []);
  }
  #floatCritical(B, opts) {
    const g = this.gradient();
    const H = this.hessian();
    const n = this.dimension;
    const per = Math.max(2, Math.round((opts.starts ?? 36) ** (1 / n)));
    const found = [];
    const idx = new Array(n).fill(0);
    const lo = B.map((b) => b.lo.toNumber());
    const hi = B.map((b) => b.hi.toNumber());
    for (;; ) {
      let x = idx.map((i, k) => lo[k] + (hi[k] - lo[k]) * (i + 0.5) / per);
      let ok = false;
      for (let it = 0;it < 40; it++) {
        const gv = g.map((gi) => gi.float(x));
        const Hv = H.map((row) => row.map((h) => h.float(x)));
        const step = solveFloat(Hv, gv);
        if (!step || step.some((s) => !Number.isFinite(s)))
          break;
        x = x.map((xi, k) => xi - step[k]);
        if (Math.max(...step.map(Math.abs)) < 0.000000000001) {
          ok = true;
          break;
        }
      }
      if (ok && x.every((xi, k) => xi >= lo[k] - 0.000000001 && xi <= hi[k] + 0.000000001) && !found.some((p) => p.point.every((pi, k) => Math.abs(pi - x[k]) < 0.0000001))) {
        found.push({ point: x, value: this.float(x) });
      }
      let k = n - 1;
      while (k >= 0 && ++idx[k] === per)
        idx[k--] = 0;
      if (k < 0)
        break;
    }
    return found;
  }
}
function field2(expression, variables, opts) {
  if (expression instanceof ScalarField2)
    return expression;
  return new ScalarField2(expression, variables, opts);
}
function solveFloat(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0;c < n; c++) {
    let best = c;
    for (let r = c + 1;r < n; r++)
      if (Math.abs(M[r][c]) > Math.abs(M[best][c]))
        best = r;
    if (!(Math.abs(M[best][c]) > 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001))
      return null;
    [M[c], M[best]] = [M[best], M[c]];
    for (let r = 0;r < n; r++) {
      if (r === c)
        continue;
      const f = M[r][c] / M[c][c];
      for (let j = c;j <= n; j++)
        M[r][j] -= f * M[c][j];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}
var gaussCache = new Map;
function gaussNodes(n) {
  let r = gaussCache.get(n);
  if (r)
    return r;
  const xs = [];
  const ws = [];
  for (let i = 1;i <= n; i++) {
    let x = Math.cos(Math.PI * (i - 0.25) / (n + 0.5));
    let dp = 1;
    for (let it = 0;it < 60; it++) {
      let p0 = 1;
      let p1 = x;
      for (let k = 2;k <= n; k++)
        [p0, p1] = [p1, ((2 * k - 1) * x * p1 - (k - 1) * p0) / k];
      dp = n * (x * p1 - p0) / (x * x - 1);
      const dx = p1 / dp;
      x -= dx;
      if (Math.abs(dx) < 0.000000000000001)
        break;
    }
    xs.push(x);
    ws.push(2 / ((1 - x * x) * dp * dp));
  }
  gaussCache.set(n, r = [xs, ws]);
  return r;
}
var volume = (box) => box.reduce((s, b) => s.multiply(b.width), ONE3);
var widestSide = (box) => box.reduce((best, b, i) => gt(b.width, box[best].width) ? i : best, 0);
var split = (box, i, at = HALF) => {
  const m = box[i].lo.add(box[i].width.multiply(at));
  return [box.map((b, k) => k === i ? new Iv(b.lo, m) : b), box.map((b, k) => k === i ? new Iv(m, b.hi) : b)];
};
var envOf = (names, box, paramEnv) => {
  const env = { ...paramEnv };
  names.forEach((name, i) => env[name] = box[i]);
  return env;
};
function boxIntegral(ast, names, box, paramEnv, bits, cache) {
  const vol = volume(box);
  const env = envOf(names, box, paramEnv);
  let plain;
  try {
    plain = encloseAst2(ast, env, bits).scale(vol);
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
    return null;
  }
  let side = widestSide(box);
  if (vol.numerator === 0n)
    return { iv: plain, side, smooth: true };
  const rules = [
    { order: 4, divisor: new Rational(120n), error: ZERO3, best: ZERO3, side },
    { order: 6, divisor: new Rational(2688n), error: ZERO3, best: ZERO3, side }
  ];
  try {
    for (let i = 0;i < names.length; i++) {
      const w = box[i].width;
      if (w.numerator === 0n)
        continue;
      const c = taylorAlong(ast, env, names[i], bits, 6);
      if (!c)
        return { iv: plain, side, smooth: false };
      for (const rule of rules) {
        const term = c[rule.order].mag.multiply(w.pow(rule.order)).divide(rule.divisor);
        rule.error = rule.error.add(term);
        if (gt(term, rule.best)) {
          rule.best = term;
          rule.side = i;
        }
      }
    }
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
    return { iv: plain, side, smooth: false };
  }
  const boole = lt(rules[1].error, rules[0].error);
  const { error } = rules[boole ? 1 : 0];
  side = rules[boole ? 1 : 0].side;
  const n = names.length;
  const sixth = (k) => new Rational(BigInt(k), 6n);
  const ninetieth = (k) => new Rational(BigInt(k), 90n);
  const quarter = (b, k) => b.lo.add(b.width.multiply(new Rational(BigInt(k), 4n)));
  const pts = box.map((b) => b.width.numerator === 0n ? [[b.lo, ONE3]] : boole ? [[b.lo, ninetieth(7)], [quarter(b, 1), ninetieth(32)], [b.mid, ninetieth(12)], [quarter(b, 3), ninetieth(32)], [b.hi, ninetieth(7)]] : [[b.lo, sixth(1)], [b.mid, sixth(4)], [b.hi, sixth(1)]]);
  let sum = IZ;
  const idx = new Array(n).fill(0);
  try {
    for (;; ) {
      let weight = ONE3;
      const point = [];
      for (let k = 0;k < n; k++) {
        point.push(pts[k][idx[k]][0]);
        weight = weight.multiply(pts[k][idx[k]][1]);
      }
      const key = point.join(",");
      let val = cache.get(key);
      if (val === undefined) {
        val = encloseAst2(ast, envOf(names, point.map((x) => Iv.point(x)), paramEnv), bits);
        cache.set(key, val);
      }
      sum = sum.add(val.scale(weight));
      let k = n - 1;
      while (k >= 0 && ++idx[k] === pts[k].length)
        idx[k--] = 0;
      if (k < 0)
        break;
    }
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
    return { iv: plain, side, smooth: false };
  }
  const err = error.multiply(vol);
  const simpson = sum.scale(vol).add(new Iv(err.negate(), err));
  return { iv: R2(simpson.intersect(plain) ?? simpson, bits), side, smooth: true };
}

class Heap {
  #a = [];
  get size() {
    return this.#a.length;
  }
  items() {
    return this.#a;
  }
  push(item) {
    const a = this.#a;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = i - 1 >> 1;
      if (a[p].key >= a[i].key)
        break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.#a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;; ) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l].key > a[m].key)
          m = l;
        if (r < a.length && a[r].key > a[m].key)
          m = r;
        if (m === i)
          break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}
function sideByWidth(ast, names, box, paramEnv, bits) {
  let side = widestSide(box);
  let best = null;
  for (let i = 0;i < box.length; i++) {
    if (box[i].width.numerator === 0n)
      continue;
    try {
      const thin = box.map((b, k) => k === i ? Iv.point(b.mid) : b);
      const w = encloseAst2(ast, envOf(names, thin, paramEnv), bits).width;
      if (best === null || lt(w, best)) {
        best = w;
        side = i;
      }
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
    }
  }
  return side;
}
function* integralStages(f, pieces, paramEnv, opts) {
  const digits = opts.digits ?? 6;
  const bits = opts.bits ?? Math.max(64, bitsForDigits2(digits) + 24);
  const maxBoxes = opts.maxBoxes ?? 4000;
  const flats = pieces.map((piece) => {
    const flat = flatten(f.ast, piece, paramEnv, bits);
    return { ...flat, ast: share(simplify3(op2("*", flat.ast, flat.weight))), start: flat.names.map((name) => flat.box[name]), cache: new Map };
  });
  const heap = new Heap;
  let sum = IZ;
  let width = ZERO3;
  let boxes = 0;
  const put = (flat, box, depth) => {
    const value = boxIntegral(flat.ast, flat.names, box, paramEnv, bits, flat.cache);
    boxes += 1;
    if (!value) {
      if (depth >= 40)
        refuse5("not-integrable", `the integrand could not be bounded near ${flat.names.map((name, i) => `${name} = ${box[i].mid.toNumber()}`).join(", ")}`);
      for (const half of split(box, sideByWidth(flat.ast, flat.names, box, paramEnv, bits)))
        put(flat, half, depth + 1);
      return;
    }
    sum = sum.add(value.iv);
    width = width.add(value.iv.width);
    heap.push({ key: value.iv.width.toNumber(), flat, box, value, depth });
  };
  for (const flat of flats)
    put(flat, flat.start, 0);
  let tick = 0;
  for (;; ) {
    const tol = max(ONE3, sum.mig).multiply(tenTo(digits));
    if (le(width, tol) || boxes >= maxBoxes || !heap.size)
      break;
    const item = heap.pop();
    if (item.key === 0 || item.depth >= 200) {
      heap.push({ ...item, key: -1 });
      if (item.key === 0)
        break;
      continue;
    }
    sum = sum.sub(item.value.iv);
    width = width.subtract(item.value.iv.width);
    const side = item.value.smooth ? item.value.side : sideByWidth(item.flat.ast, item.flat.names, item.box, paramEnv, bits);
    for (const half of split(item.box, side))
      put(item.flat, half, item.depth + 1);
    if (++tick % 16 === 0) {
      sum = heap.items().reduce((acc, it) => acc.add(it.value.iv), IZ);
      yield { done: boxes, of: Math.max(maxBoxes, boxes), step: "boxes", partial: R2(sum, bits).toRationalInterval() };
    }
  }
  sum = heap.items().reduce((acc, it) => acc.add(it.value.iv), IZ);
  const out = R2(sum, bits);
  const met = le(out.width, max(ONE3, out.mig).multiply(tenTo(digits)).multiply(TWO3));
  return { value: out.toRationalInterval(), via: `Simpson and Boole rules with derivative bounds on ${heap.size} boxes${met ? "" : " (budget hit: wider than asked)"}` };
}
function boxRange(ast, names, box, paramEnv, bits) {
  const over = jet2(ast, envOf(names, box, paramEnv), names, bits, 1);
  let outer = over.v;
  const centre = box.map((b) => Iv.point(b.mid));
  let c = null;
  try {
    c = encloseAst2(ast, envOf(names, centre, paramEnv), bits);
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
  }
  if (over.smooth && c) {
    let mv = c;
    box.forEach((b, i) => {
      mv = mv.add(over.g[i].mul(new Iv(b.rad.negate(), b.rad)));
    });
    outer = outer.intersect(mv) ?? outer;
  }
  return { outer, c, g: over.smooth ? over.g : null };
}
function* rangeStages(f, pieces, paramEnv, opts) {
  const digits = opts.digits ?? 6;
  const bits = opts.bits ?? Math.max(64, bitsForDigits2(digits) + 24);
  const maxBoxes = opts.maxBoxes ?? 4000;
  const flats = pieces.map((piece) => flatten(f.ast, piece, paramEnv, bits));
  let items = [];
  const make = (flat, box) => {
    try {
      return { flat, box, ...boxRange(flat.ast, flat.names, box, paramEnv, bits) };
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      return refuse5(e.code, `range: the function is not defined on the whole region (${e.message})`);
    }
  };
  for (const flat of flats)
    items.push(make(flat, flat.names.map((name) => flat.box[name])));
  let boxes = items.length;
  for (let round = 1;; round++) {
    let outLo = items[0].outer.lo;
    let outHi = items[0].outer.hi;
    let inLo = null;
    let inHi = null;
    for (const it of items) {
      outLo = min(outLo, it.outer.lo);
      outHi = max(outHi, it.outer.hi);
      if (it.c) {
        inLo = inLo === null ? it.c.hi : min(inLo, it.c.hi);
        inHi = inHi === null ? it.c.lo : max(inHi, it.c.lo);
      }
    }
    const target = max(ONE3, max(outLo.abs(), outHi.abs())).multiply(tenTo(digits));
    const loDone = inLo !== null && le(inLo.subtract(outLo), target);
    const hiDone = inHi !== null && le(outHi.subtract(inHi), target);
    if (loDone && hiDone || boxes >= maxBoxes) {
      const iv = R2(new Iv(outLo, outHi), bits);
      return { value: iv.toRationalInterval(), via: `mean value form on ${boxes} boxes${loDone && hiDone ? "" : " (budget hit: wider than asked)"}` };
    }
    const next = [];
    for (const it of items) {
      const mayMin = inLo === null || le(it.outer.lo, inLo);
      const mayMax = inHi === null || ge(it.outer.hi, inHi);
      if (!mayMin && !mayMax) {
        continue;
      }
      const needs = !loDone && mayMin && le(it.outer.lo.subtract(outLo), target) || !hiDone && mayMax && le(outHi.subtract(it.outer.hi), target);
      const tiny = it.box.every((b) => b.width.numerator === 0n);
      if (!needs || tiny) {
        next.push(it);
        continue;
      }
      let side = widestSide(it.box);
      if (it.g) {
        let best = null;
        it.box.forEach((b, i) => {
          const score = it.g[i].mag.multiply(b.width);
          if (best === null || gt(score, best)) {
            best = score;
            side = i;
          }
        });
        if (best !== null && best.numerator === 0n)
          side = widestSide(it.box);
      }
      for (const half of split(it.box, side)) {
        next.push(make(it.flat, half));
        boxes += 1;
      }
    }
    items = next;
    yield { done: round, of: round + 1, step: `boxes ${boxes}`, partial: new RationalInterval(outLo, outHi) };
  }
}
function pivotSigns(H, bits) {
  let W = H.map((row) => [...row]);
  let pos = 0;
  let neg = 0;
  while (W.length) {
    const n = W.length;
    const p = W.findIndex((row, i) => !row[i].containsZero());
    if (p >= 0) {
      if (gt(W[p][p].lo, ZERO3))
        pos += 1;
      else
        neg += 1;
      const rest = W.map((_, i) => i).filter((i) => i !== p);
      W = rest.map((r) => rest.map((j) => R2(W[r][j].sub(W[r][p].mul(W[p][j]).div(W[p][p])), bits)));
      continue;
    }
    let block = null;
    for (let i = 0;i < n && !block; i++) {
      for (let j = i + 1;j < n && !block; j++) {
        const det = W[i][i].mul(W[j][j]).sub(W[i][j].mul(W[j][i]));
        if (lt(det.hi, ZERO3))
          block = [i, j, det];
      }
    }
    if (!block)
      return [pos, neg, n];
    pos += 1;
    neg += 1;
    const [i, j, det] = block;
    const rest = W.map((_, k) => k).filter((k) => k !== i && k !== j);
    const [a, b, d] = [W[i][i], W[i][j], W[j][j]];
    W = rest.map((r) => rest.map((c) => {
      const [u, w, x, y] = [W[r][i], W[r][j], W[i][c], W[j][c]];
      const t = u.mul(d.mul(x).sub(b.mul(y))).add(w.mul(a.mul(y).sub(b.mul(x))));
      return R2(W[r][c].sub(t.div(det)), bits);
    }));
  }
  return [pos, neg, 0];
}
function* criticalStages(f, B, paramEnv, opts) {
  const digits = opts.digits ?? 12;
  const bits = Math.max(96, bitsForDigits2(digits) + 40);
  const maxBoxes = opts.maxBoxes ?? 6000;
  const names = f.variables;
  const n = names.length;
  const grad = f.gradient().map((g) => g.ast);
  const minWidth = max(ONE3, B.reduce((s, b) => max(s, b.mag), ZERO3)).multiply(new Rational(1n, 1n << 30n));
  const gradOver = (box) => grad.map((g) => jet2(g, envOf(names, box, paramEnv), names, bits, 1));
  const results = [];
  const possible = [];
  const CUT = new Rational(13n, 29n);
  const stack = [B];
  let boxes = 0;
  const krawczyk = (X) => {
    let over;
    let at;
    const c = X.map((b) => Iv.point(b.mid));
    try {
      over = gradOver(X);
      at = grad.map((g) => encloseAst2(g, envOf(names, c, paramEnv), bits));
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      return null;
    }
    if (over.some((j) => !j.smooth))
      return null;
    const J = over.map((j) => j.g);
    const Jm = J.map((row) => row.map((x) => x.mid.toNumber()));
    const Cf = invertFloat(Jm);
    if (!Cf)
      return null;
    const C = Cf.map((row) => row.map((x) => toRational2(Number(x.toPrecision(12)))));
    const out = [];
    for (let i = 0;i < n; i++) {
      let acc = c[i];
      for (let k = 0;k < n; k++)
        acc = acc.sub(at[k].scale(C[i][k]));
      for (let j = 0;j < n; j++) {
        let m = Iv.point(i === j ? ONE3 : ZERO3);
        for (let k = 0;k < n; k++)
          m = m.sub(J[k][j].scale(C[i][k]));
        acc = acc.add(m.mul(new Iv(X[j].rad.negate(), X[j].rad)));
      }
      out.push(R2(acc, bits));
    }
    return out;
  };
  const inside = (K, X) => K.every((k, i) => gt(k.lo, X[i].lo) && lt(k.hi, X[i].hi));
  while (stack.length) {
    const box = stack.pop();
    boxes += 1;
    if (boxes % 32 === 0)
      yield { done: boxes, of: boxes + stack.length, step: "boxes" };
    let over;
    try {
      over = gradOver(box);
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      over = null;
    }
    if (over && over.some((j) => !j.v.containsZero()))
      continue;
    const small = box.every((b) => le(b.width, minWidth));
    const grown = box.map((b) => {
      const pad = b.width.divide(new Rational(8n));
      return new Iv(b.lo.subtract(pad), b.hi.add(pad));
    });
    let K = over ? krawczyk(grown) : null;
    if (K && inside(K, grown)) {
      let X = K;
      for (let it = 0;it < 40; it++) {
        const next = krawczyk(X);
        if (!next)
          break;
        const tighter = next.map((k, i) => k.intersect(X[i]) ?? X[i]);
        const gain = tighter.some((k, i) => lt(k.width.multiply(new Rational(10n)), X[i].width.multiply(new Rational(9n))));
        X = tighter;
        if (!gain)
          break;
      }
      const dup = results.some((r) => {
        if (!r.box.every((b, i) => b.intersect(X[i]) !== null))
          return false;
        const hull = r.box.map((b, i) => b.hull(X[i]));
        if (hull.every((b, i) => le(r.box[i].lo, b.lo) && ge(r.box[i].hi, b.hi)) || hull.every((b, i) => le(X[i].lo, b.lo) && ge(X[i].hi, b.hi)))
          return true;
        const wide = hull.map((b) => {
          const pad = b.width.divide(new Rational(8n));
          return new Iv(b.lo.subtract(pad), b.hi.add(pad));
        });
        const Kh = krawczyk(wide);
        return Kh !== null && inside(Kh, wide);
      });
      if (!dup && X.every((x, i) => ge(x.hi, B[i].lo) && le(x.lo, B[i].hi))) {
        let kind = "degenerate";
        let value = null;
        try {
          const j = jet2(f.ast, envOf(names, X, paramEnv), names, bits, 2);
          value = j.v;
          if (j.smooth) {
            const [pos, neg, unknown] = pivotSigns(j.h, bits);
            if (!unknown)
              kind = neg === 0 ? "min" : pos === 0 ? "max" : "saddle";
          }
        } catch (e) {
          if (!(e instanceof AnalyticError2))
            throw e;
        }
        results.push({ box: X, kind, value });
      }
      continue;
    }
    if (small || boxes >= maxBoxes) {
      possible.push(box);
      continue;
    }
    const side = widestSide(box);
    stack.push(...split(box, side, CUT));
  }
  const out = (iv) => iv.toRationalInterval();
  const records = results.map((r) => ({ kind: r.kind, unique: true, point: r.box.map(out), value: r.value ? out(R2(r.value, bits)) : null }));
  const loose = possible.filter((box) => !results.some((r) => r.box.every((b, i) => b.intersect(box[i]) !== null))).slice(0, 2000);
  const group = loose.map((_, i) => i);
  const find = (i) => {
    while (group[i] !== i)
      i = group[i] = group[group[i]];
    return i;
  };
  for (let i = 0;i < loose.length; i++) {
    for (let j = i + 1;j < loose.length; j++) {
      if (loose[i].every((b, k) => b.intersect(loose[j][k]) !== null))
        group[find(i)] = find(j);
    }
  }
  const hulls = new Map;
  loose.forEach((box, i) => {
    const g = find(i);
    const have = hulls.get(g);
    hulls.set(g, have ? have.map((b, k) => b.hull(box[k])) : box);
  });
  for (const box of hulls.values())
    records.push({ kind: "possible", unique: false, point: box.map(out), value: null });
  records.sort((a, b) => {
    for (let i = 0;i < n; i++) {
      const c = a.point[i].low.compareTo(b.point[i].low);
      if (c)
        return c;
    }
    return 0;
  });
  return { value: records, via: `krawczyk on the gradient, ${boxes} boxes` };
}
function invertFloat(A) {
  const n = A.length;
  const M = A.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)]);
  for (let c = 0;c < n; c++) {
    let best = c;
    for (let r = c + 1;r < n; r++)
      if (Math.abs(M[r][c]) > Math.abs(M[best][c]))
        best = r;
    if (!(Math.abs(M[best][c]) > 0.00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001))
      return null;
    [M[c], M[best]] = [M[best], M[c]];
    const piv = M[c][c];
    for (let j = 0;j < 2 * n; j++)
      M[c][j] /= piv;
    for (let r = 0;r < n; r++) {
      if (r === c)
        continue;
      const fac = M[r][c];
      if (fac === 0)
        continue;
      for (let j = 0;j < 2 * n; j++)
        M[r][j] -= fac * M[c][j];
    }
  }
  const out = M.map((row) => row.slice(n));
  return out.flat().every(Number.isFinite) ? out : null;
}
var asFields = (F, variables, opts) => F.map((c) => field2(c, variables, opts));
function divergence2(F, variables, opts) {
  const fs = asFields(F, variables, opts);
  return new ScalarField2(simplify3(fs.map((c, i) => c.partial(variables[i]).ast).reduce((a, b) => op2("+", a, b))), variables, opts);
}
function curl2(F, variables, opts) {
  const fs = asFields(F, variables, opts);
  const d = (i, j) => fs[i].partial(variables[j]).ast;
  const mk = (ast) => new ScalarField2(simplify3(ast), variables, opts);
  if (fs.length === 2 && variables.length === 2)
    return mk(op2("-", d(1, 0), d(0, 1)));
  if (fs.length !== 3 || variables.length !== 3)
    refuse5("bad-dimension", "curl needs two or three components and as many variables");
  return [mk(op2("-", d(2, 1), d(1, 2))), mk(op2("-", d(0, 2), d(2, 0))), mk(op2("-", d(1, 0), d(0, 1)))];
}
function jacobian3(F, variables, opts) {
  return asFields(F, variables, opts).map((c) => variables.map((name) => c.partial(name)));
}
function lineIntegral2(F, variables, curve, [a, b], opts = {}) {
  const t = opts.variable ?? "t";
  const r = variables.map((name) => toAst3(String(curve[name])));
  const dr = r.map((x) => simplify3(derivative2(x, t)));
  const map = new Map(variables.map((name, i) => [name, r[i]]));
  let ast;
  if (Array.isArray(F)) {
    ast = asFields(F, variables, opts).map((c, i) => op2("*", substitute(c.ast, map), dr[i])).reduce((x, y) => op2("+", x, y));
  } else {
    const speed = call2("sqrt", dr.map((d) => op2("^", d, num2(2))).reduce((x, y) => op2("+", x, y)));
    ast = op2("*", substitute(field2(F, variables, opts).ast, map), speed);
  }
  return new AnalyticFunction2(simplify3(ast), { variable: t, params: opts.params ?? {} }).integral(a, b, opts);
}
function surfaceIntegral2(F, variables, surface, parameters, region, opts = {}) {
  if (variables.length !== 3 || parameters.length !== 2)
    refuse5("bad-dimension", "a surface integral needs three variables and two parameters");
  const r = variables.map((name) => toAst3(String(surface[name])));
  const ru = r.map((x) => simplify3(derivative2(x, parameters[0])));
  const rv = r.map((x) => simplify3(derivative2(x, parameters[1])));
  const cross = [
    op2("-", op2("*", ru[1], rv[2]), op2("*", ru[2], rv[1])),
    op2("-", op2("*", ru[2], rv[0]), op2("*", ru[0], rv[2])),
    op2("-", op2("*", ru[0], rv[1]), op2("*", ru[1], rv[0]))
  ];
  const map = new Map(variables.map((name, i) => [name, r[i]]));
  let ast;
  if (Array.isArray(F)) {
    ast = asFields(F, variables, opts).map((c, i) => op2("*", substitute(c.ast, map), cross[i])).reduce((x, y) => op2("+", x, y));
  } else {
    ast = op2("*", substitute(field2(F, variables, opts).ast, map), call2("sqrt", cross.map((c) => op2("^", c, num2(2))).reduce((x, y) => op2("+", x, y))));
  }
  return new ScalarField2(simplify3(ast), parameters, { params: opts.params ?? {} }).integral(region, opts);
}

// ../shelf/analytic/src/quad.js
function quad1(ast, name, env, a, b, { tol, bits = 96, maxPieces = 3000, order } = {}) {
  if (a.equals(b))
    return { iv: Iv.point(ZERO3), pieces: 0, met: true };
  const tree = share(ast);
  const K = order ?? 14;
  const float = compileFloat3(tree);
  const fenv = {};
  for (const [k, val] of Object.entries(env))
    fenv[k] = val.mid.toNumber();
  const evenWeights = [];
  for (let k = 0;k < K; k += 2)
    evenWeights.push(new Rational(2n, BigInt(k + 1)));
  const last = new Rational(2n, BigInt(K + 1));
  const piece = (lo, hi, depth) => {
    const c = lo.add(hi).divide(TWO3);
    const h = hi.subtract(lo).divide(TWO3);
    const size = Math.abs(float({ ...fenv, [name]: c.toNumber() }));
    const extra = Number.isFinite(size) && size > 0 && size < 1 ? Math.min(900, Math.ceil(-Math.log2(size))) : 0;
    const B = bits + extra;
    const box = new Iv(lo, hi);
    let plain = null;
    try {
      plain = encloseAst2(tree, { ...env, [name]: box }, B).scale(hi.subtract(lo));
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
    }
    let iv = null;
    try {
      const over = taylorAlong(tree, { ...env, [name]: box }, name, B, K, h);
      const at = over && taylorAlong(tree, { ...env, [name]: Iv.point(c) }, name, B, K, h);
      if (over && at) {
        let sum = Iv.point(ZERO3);
        for (let k = 0;k < K; k += 2)
          sum = sum.add(at[k].scale(evenWeights[k / 2]));
        const rest = over[K].mag.multiply(last);
        iv = sum.add(new Iv(rest.negate(), rest)).scale(h);
        if (plain)
          iv = iv.intersect(plain) ?? iv;
      }
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
    }
    iv ??= plain;
    if (!iv) {
      if (depth >= 60)
        refuse5("not-integrable", `the integrand could not be bounded near ${name} = ${c.toNumber()}`);
      return null;
    }
    return { lo, hi, depth, iv: iv.roundOut(B, 6000), key: iv.width.toNumber() };
  };
  const heap = new Heap;
  let count = 0;
  let width = ZERO3;
  const put = (lo, hi, depth) => {
    const p = piece(lo, hi, depth);
    count += 1;
    if (p) {
      width = width.add(p.iv.width);
      return heap.push(p);
    }
    const m = lo.add(hi).divide(TWO3);
    put(lo, m, depth + 1);
    put(m, hi, depth + 1);
  };
  const [lo, hi, sign] = le(a, b) ? [a, b, 1] : [b, a, -1];
  put(lo, hi, 0);
  const total = () => heap.items().reduce((acc, p) => acc.add(p.iv), Iv.point(ZERO3));
  let met = true;
  while (!le(width, tol)) {
    if (count >= maxPieces) {
      met = false;
      break;
    }
    const p = heap.pop();
    if (p.key === 0 || p.depth >= 200) {
      heap.push(p);
      met = false;
      break;
    }
    width = width.subtract(p.iv.width);
    const m = p.lo.add(p.hi).divide(TWO3);
    put(p.lo, m, p.depth + 1);
    put(m, p.hi, p.depth + 1);
  }
  const sum = total();
  return { iv: sign < 0 ? sum.neg() : sum, pieces: heap.size, met };
}

// ../shelf/analytic/src/asymptotic.js
var E0 = Object.freeze({ k: ZERO3, p: ZERO3, m: ZERO3 });
var cmpE = (a, b) => a.k.compareTo(b.k) || a.p.compareTo(b.p) || a.m.compareTo(b.m);
var signE = (e) => Math.sign(cmpE(e, E0));
var addE = (a, b) => ({ k: a.k.add(b.k), p: a.p.add(b.p), m: a.m.add(b.m) });
var subE = (a, b) => ({ k: a.k.subtract(b.k), p: a.p.subtract(b.p), m: a.m.subtract(b.m) });
var scaleE = (a, c) => ({ k: a.k.multiply(c), p: a.p.multiply(c), m: a.m.multiply(c) });
var negE = (a) => scaleE(a, ONE3.negate());
var isZeroQ = (x) => x.numerator === 0n;
var larger = (why) => {
  throw new AnalyticError2("larger-x", why);
};
var pos = (x) => x.numerator > 0n ? x : ZERO3;
var PI = { type: "const", name: "pi" };
function termAt(e, ctx) {
  let r = Iv.point(ONE3);
  if (!isZeroQ(e.k))
    r = r.mul(encloseAst2(call2("exp", num2(e.k.multiply(ctx.X))), {}, ctx.bits));
  if (!isZeroQ(e.p))
    r = r.mul(encloseAst2(op2("^", num2(ctx.X), num2(e.p)), {}, ctx.bits));
  if (!isZeroQ(e.m))
    r = r.mul(encloseAst2(op2("^", num2(ctx.logX.lo), num2(e.m)), {}, ctx.bits).hull(encloseAst2(op2("^", num2(ctx.logX.hi), num2(e.m)), {}, ctx.bits)));
  return r.roundOut(ctx.bits, 6000);
}
function decreasing(e, ctx) {
  const s = signE(e);
  if (s === 0)
    return true;
  if (s > 0)
    return false;
  const logLo = ctx.logX.lo;
  if (e.k.numerator < 0n)
    return le(pos(e.p).divide(ctx.X).add(pos(e.m).divide(ctx.X.multiply(logLo))).add(e.k), ZERO3);
  if (e.p.numerator < 0n)
    return le(e.p.add(pos(e.m).divide(logLo)), ZERO3);
  return true;
}
function supTerm(e, ctx) {
  if (signE(e) === 0)
    return ONE3;
  if (!decreasing(e, ctx))
    larger("a bound does not hold this early");
  return termAt(e, ctx).hi;
}
var up = (x, ctx) => Iv.point(x).roundOut(ctx.bits, 6000).hi;
var envAt = (env, ctx) => env.C.multiply(supTerm(env.e, ctx));
function envSum(envs, ctx) {
  const list = envs.filter((x) => x && !isZeroQ(x.C));
  if (!list.length)
    return null;
  let d = list[0];
  for (const x of list)
    if (cmpE(x.e, d.e) > 0)
      d = x;
  let C = ZERO3;
  for (const x of list)
    C = C.add(x === d ? x.C : x.C.multiply(supTerm(subE(x.e, d.e), ctx)));
  return { C: up(C, ctx), e: d.e };
}
var constNode = (iv) => ({ e: E0, L: iv, osc: false, r: null });
var R3 = (iv, ctx) => iv.roundOut(ctx.bits, 6000);
function spread(n, ctx) {
  if (!n.r)
    return n.L;
  const s = envAt(n.r, ctx);
  return new Iv(n.L.lo.subtract(s), n.L.hi.add(s));
}
function upperEnv(n, ctx) {
  if (!n.osc && n.r && isZeroQ(n.L.mag))
    return { C: n.r.C, e: addE(n.e, n.r.e) };
  return { C: spread(n, ctx).mag, e: n.e };
}
function mul(A, B, ctx) {
  const e = addE(A.e, B.e);
  if (A.osc || B.osc)
    return { e, L: R3(spread(A, ctx).mul(spread(B, ctx)), ctx), osc: true, r: null };
  const envs = [];
  if (B.r)
    envs.push({ C: A.L.mag.multiply(B.r.C), e: B.r.e });
  if (A.r)
    envs.push({ C: B.L.mag.multiply(A.r.C), e: A.r.e });
  if (A.r && B.r)
    envs.push({ C: A.r.C.multiply(B.r.C), e: addE(A.r.e, B.r.e) });
  return { e, L: R3(A.L.mul(B.L), ctx), osc: false, r: envSum(envs, ctx) };
}
function nonzeroSpread(A, ctx, what) {
  const S = spread(A, ctx);
  if (S.containsZero()) {
    if (!A.osc && !A.L.containsZero())
      larger(`${what} is not yet bounded away from 0`);
    refuse5("undecided", `${what} could not be bounded away from 0 near infinity`);
  }
  return S;
}
function recip(A, ctx) {
  const S = nonzeroSpread(A, ctx, "a denominator");
  if (A.osc)
    return { e: negE(A.e), L: R3(S.recip(), ctx), osc: true, r: null };
  const r = A.r ? { C: up(A.r.C.divide(A.L.mig.multiply(S.mig)), ctx), e: A.r.e } : null;
  return { e: negE(A.e), L: R3(A.L.recip(), ctx), osc: false, r };
}
function add(A, B, ctx) {
  let c = cmpE(A.e, B.e);
  if (c < 0) {
    [A, B] = [B, A];
    c = -c;
  }
  if (c === 0) {
    if (A.osc || B.osc)
      return { e: A.e, L: R3(spread(A, ctx).add(spread(B, ctx)), ctx), osc: true, r: null };
    return { e: A.e, L: R3(A.L.add(B.L), ctx), osc: false, r: envSum([A.r, B.r], ctx) };
  }
  const ub = upperEnv(B, ctx);
  const shifted = { C: ub.C, e: subE(ub.e, A.e) };
  if (signE(shifted.e) >= 0) {
    const SA = upperEnv(A, ctx);
    const env = envSum([SA, ub], ctx);
    return { e: env.e, L: new Iv(env.C.negate(), env.C), osc: true, r: null };
  }
  if (A.osc) {
    const s = envAt(shifted, ctx);
    const S = spread(A, ctx);
    return { e: A.e, L: new Iv(S.lo.subtract(s), S.hi.add(s)), osc: true, r: null };
  }
  return { e: A.e, L: A.L, osc: false, r: envSum([A.r, shifted], ctx) };
}
var neg = (A) => ({ ...A, L: A.L.neg() });
function powNode(A, c, ctx) {
  if (isZeroQ(c))
    return constNode(Iv.point(ONE3));
  if (c.denominator === 1n) {
    if (c.numerator < 0n)
      return recip(powNode(A, c.negate(), ctx), ctx);
    if (c.numerator > 512n)
      refuse5("undecided", "the power is too large to follow at infinity");
    let out = null;
    let base = A;
    for (let n = c.numerator;n > 0n; n >>= 1n) {
      if (n & 1n)
        out = out ? mul(out, base, ctx) : base;
      if (n > 1n)
        base = mul(base, base, ctx);
    }
    return out;
  }
  const S = nonzeroSpread(A, ctx, "the base of a fractional power");
  const at = (iv, expo) => encloseAst2(op2("^", v2("u"), num2(expo)), { u: iv }, ctx.bits);
  const e = scaleE(A.e, c);
  if (A.osc)
    return { e, L: R3(at(S, c), ctx), osc: true, r: null };
  const r = A.r ? { C: up(c.abs().multiply(at(S, c.subtract(ONE3)).mag).multiply(A.r.C), ctx), e: A.r.e } : null;
  return { e, L: R3(at(A.L, c), ctx), osc: false, r };
}
function finite(A, ctx) {
  const s = signE(A.e);
  if (s === 0)
    return A;
  if (s > 0)
    return null;
  return { e: E0, L: Iv.point(ZERO3), osc: false, r: upperEnv(A, ctx) };
}
var derivativeTrees = new Map;
function applyF(name, A, ctx) {
  const S = spread(A, ctx);
  const F = call2(name, v2("u"));
  try {
    if (A.osc)
      return { e: E0, L: R3(encloseAst2(F, { u: S }, ctx.bits), ctx), osc: true, r: null };
    const L = R3(encloseAst2(F, { u: A.L }, ctx.bits), ctx);
    if (!A.r)
      return { e: E0, L, osc: false, r: null };
    let d = derivativeTrees.get(name);
    if (!d)
      derivativeTrees.set(name, d = derivative2(F, "u"));
    return { e: E0, L, osc: false, r: { C: up(encloseAst2(d, { u: S }, ctx.bits).mag.multiply(A.r.C), ctx), e: A.r.e } };
  } catch (err) {
    if (err instanceof AnalyticError2 && err.code !== "larger-x" && A.r)
      larger(err.message);
    throw err;
  }
}
function small(name, A, ctx, factor = Iv.point(ONE3)) {
  if (A.osc || A.L.containsZero())
    return applyF(name, finite(A, ctx), ctx);
  const ub = upperEnv(A, ctx);
  if (gt(envAt(ub, ctx), new Rational(1n, 2n)))
    larger("an argument is not yet small");
  const S = spread(A, ctx);
  const r = envSum([A.r, { C: S.mag.multiply(ub.C), e: ub.e }], ctx);
  const f = factor.mag;
  return { e: A.e, L: R3(A.L.mul(factor), ctx), osc: false, r: r && { C: up(r.C.multiply(f), ctx), e: r.e } };
}
function linearIn(ast, name) {
  switch (ast.type) {
    case "num":
      return { a: ZERO3, b: ast.value };
    case "var":
      return ast.name === name ? { a: ONE3, b: ZERO3 } : null;
    case "op": {
      const [x, y] = ast.args.map((n) => linearIn(n, name));
      if (!x || ast.args.length > 1 && !y)
        return null;
      if (ast.op === "neg")
        return { a: x.a.negate(), b: x.b.negate() };
      if (ast.op === "+")
        return { a: x.a.add(y.a), b: x.b.add(y.b) };
      if (ast.op === "-")
        return { a: x.a.subtract(y.a), b: x.b.subtract(y.b) };
      if (ast.op === "*" && isZeroQ(x.a))
        return { a: y.a.multiply(x.b), b: y.b.multiply(x.b) };
      if (ast.op === "*" && isZeroQ(y.a))
        return { a: x.a.multiply(y.b), b: x.b.multiply(y.b) };
      if (ast.op === "/" && isZeroQ(y.a) && !isZeroQ(y.b))
        return { a: x.a.divide(y.b), b: x.b.divide(y.b) };
      return null;
    }
  }
  return null;
}
function expNode(A, ctx, linear) {
  if (linear && !isZeroQ(linear.a)) {
    return { e: { k: linear.a, p: ZERO3, m: ZERO3 }, L: R3(encloseAst2(call2("exp", num2(linear.b)), {}, ctx.bits), ctx), osc: false, r: null };
  }
  if (signE(A.e) <= 0)
    return applyF("exp", finite(A, ctx), ctx);
  const S = spread(A, ctx);
  if (lt(S.hi, ZERO3)) {
    const e1 = subE(A.e, { k: ZERO3, p: ONE3, m: ZERO3 });
    if (signE(e1) >= 0) {
      if (!decreasing(negE(e1), ctx))
        larger("a growth bound does not hold this early");
      const kappa = termAt(e1, ctx).lo.multiply(S.hi.negate());
      return { e: { k: Iv.point(kappa).roundOut(24).lo.negate(), p: ZERO3, m: ZERO3 }, L: new Iv(ZERO3, ONE3), osc: true, r: null };
    }
    const e2 = subE(A.e, { k: ZERO3, p: ZERO3, m: ONE3 });
    if (signE(e2) >= 0) {
      if (!decreasing(negE(e2), ctx))
        larger("a growth bound does not hold this early");
      const qq = termAt(e2, ctx).lo.multiply(S.hi.negate());
      return { e: { k: ZERO3, p: Iv.point(qq).roundOut(24).lo.negate(), m: ZERO3 }, L: new Iv(ZERO3, ONE3), osc: true, r: null };
    }
    refuse5("undecided", "an exponential of a slowly growing argument could not be bounded");
  }
  if (gt(S.lo, ZERO3))
    refuse5("growth", "an exponential of a growing argument has no simple bound here");
  if (!A.osc && !A.L.containsZero())
    larger("the sign of an exponent is not yet settled");
  return refuse5("undecided", "an exponent may oscillate with growing size");
}
function logNode(A, ctx) {
  const S = spread(A, ctx);
  if (le(S.lo, ZERO3)) {
    if (!A.osc && gt(A.L.lo, ZERO3))
      larger("the argument of a logarithm is not yet positive");
    refuse5("undecided", "the argument of a logarithm could not be shown positive near infinity");
  }
  if (!isZeroQ(A.e.m))
    refuse5("undecided", "a logarithm of a logarithm is beyond the growth scale used here");
  let out = applyF("log", { e: E0, L: A.L, osc: A.osc, r: A.r }, ctx);
  if (!isZeroQ(A.e.p))
    out = add({ e: { k: ZERO3, p: ZERO3, m: ONE3 }, L: Iv.point(A.e.p), osc: false, r: null }, out, ctx);
  if (!isZeroQ(A.e.k))
    out = add({ e: { k: ZERO3, p: ONE3, m: ZERO3 }, L: Iv.point(A.e.k), osc: false, r: null }, out, ctx);
  return out;
}
function saturating(name, A, ctx, lim, factor) {
  const s = signE(A.e);
  if (s < 0)
    return small(name, A, ctx, factor);
  if (s === 0)
    return applyF(name, A, ctx);
  const S = spread(A, ctx);
  if (S.containsZero()) {
    if (!A.osc && !A.L.containsZero())
      larger("the sign of an argument is not yet settled");
    return { e: E0, L: new Iv(lim.hi.negate(), lim.hi), osc: true, r: null };
  }
  const L = gt(S.lo, ZERO3) ? lim : lim.neg();
  return { e: E0, L, osc: false, r: { C: up(S.mig.reciprocal(), ctx), e: negE(A.e) } };
}
function polyNode(p, ctx) {
  if (isZeroPoly(p))
    return constNode(Iv.point(ZERO3));
  const d = deg(p);
  const envs = [];
  for (let i = 0;i < d; i++)
    if (!isZeroQ(p[i]))
      envs.push({ C: p[i].abs(), e: { k: ZERO3, p: new Rational(BigInt(i - d)), m: ZERO3 } });
  return { e: { k: ZERO3, p: new Rational(BigInt(d)), m: ZERO3 }, L: Iv.point(p[d]), osc: false, r: envSum(envs, ctx) };
}
function evalNode(ast, ctx) {
  const go = (n) => evalNode(n, ctx);
  if (ast.type === "op") {
    const rf = rationalFunction(ast, ctx.name, {}, 64);
    if (rf)
      return mul(polyNode(rf.num, ctx), recip(polyNode(rf.den, ctx), ctx), ctx);
  }
  if (ast.type === "op" && (ast.op === "*" || ast.op === "/")) {
    const merged = powerForm(ast, ctx.name);
    if (merged)
      return evalNode(merged, ctx);
  }
  switch (ast.type) {
    case "num":
      return constNode(Iv.point(ast.value));
    case "const":
      return constNode(R3(encloseAst2(ast, {}, ctx.bits), ctx));
    case "var": {
      if (ast.name === ctx.name)
        return { e: { k: ZERO3, p: ONE3, m: ZERO3 }, L: Iv.point(ONE3), osc: false, r: null };
      const val = ctx.env[ast.name];
      if (val === undefined)
        refuse5("unbound", `no value for ${ast.name}`);
      return constNode(val);
    }
    case "op": {
      const [a, b] = ast.args;
      switch (ast.op) {
        case "neg":
          return neg(go(a));
        case "+":
          return add(go(a), go(b), ctx);
        case "-":
          return add(go(a), neg(go(b)), ctx);
        case "*":
          return mul(go(a), go(b), ctx);
        case "/":
          return mul(go(a), recipAst(b, ctx), ctx);
        case "^": {
          const c = constantRational(b);
          if (c !== null) {
            if (c.numerator < 0n)
              return recipAst(c.equals(ONE3.negate()) ? a : op2("^", a, num2(c.negate())), ctx);
            if (a.type === "call" && a.name === "exp")
              return go(call2("exp", op2("*", num2(c), a.args[0])));
            return powNode(go(a), c, ctx);
          }
          return go(call2("exp", op2("*", b, call2("log", a))));
        }
      }
      break;
    }
    case "call": {
      const name = ast.name === "ln" ? "log" : ast.name;
      const arg = ast.args[0];
      if (name === "exp")
        return expNode(go(arg), ctx, linearIn(arg, ctx.name));
      if (name === "log") {
        if (arg.type === "op" && arg.op === "+") {
          const one = (n) => n.type === "num" && n.value.equals(ONE3);
          const h = one(arg.args[0]) ? arg.args[1] : one(arg.args[1]) ? arg.args[0] : null;
          if (h) {
            const H = go(h);
            if (signE(H.e) < 0)
              return small("log1p", H, ctx);
          }
        }
        const rf = rationalFunction(arg, ctx.name, {}, 64);
        if (rf && deg(rf.num) === deg(rf.den) && deg(rf.num) >= 0 && rf.num[deg(rf.num)].equals(rf.den[deg(rf.den)])) {
          const diff = trim(sub3(rf.num, rf.den));
          if (isZeroPoly(diff))
            return constNode(Iv.point(ZERO3));
          const H = mul(polyNode(diff, ctx), recip(polyNode(rf.den, ctx), ctx), ctx);
          if (signE(H.e) < 0)
            return small("log1p", H, ctx);
        }
        return logNode(go(arg), ctx);
      }
      const A = go(arg);
      const s = signE(A.e);
      switch (name) {
        case "sqrt":
          return powNode(A, new Rational(1n, 2n), ctx);
        case "cbrt":
          return powNode(A, new Rational(1n, 3n), ctx);
        case "abs": {
          const S = spread(A, ctx);
          if (!A.osc && !S.containsZero())
            return gt(S.lo, ZERO3) ? A : neg(A);
          return { e: A.osc || !A.r || !isZeroQ(A.L.mag) ? A.e : addE(A.e, A.r.e), L: new Iv(ZERO3, upperEnv(A, ctx).C), osc: true, r: null };
        }
        case "sin":
          if (s > 0)
            return { e: E0, L: new Iv(ONE3.negate(), ONE3), osc: true, r: null };
          return s < 0 ? small("sin", A, ctx) : applyF("sin", A, ctx);
        case "cos":
          if (s > 0)
            return { e: E0, L: new Iv(ONE3.negate(), ONE3), osc: true, r: null };
          return applyF("cos", finite(A, ctx), ctx);
        case "tan":
          if (s > 0)
            refuse5("undecided", "tan of a growing argument has poles all the way out");
          return s < 0 ? small("tan", A, ctx) : applyF("tan", A, ctx);
        case "asin":
          if (s > 0)
            refuse5("domain", "asin of a growing argument is not defined");
          return s < 0 ? small("asin", A, ctx) : applyF("asin", A, ctx);
        case "acos":
          if (s > 0)
            refuse5("domain", "acos of a growing argument is not defined");
          return applyF("acos", finite(A, ctx), ctx);
        case "atan":
          return saturating("atan", A, ctx, R3(encloseAst2(op2("/", PI, num2(2)), {}, ctx.bits), ctx));
        case "tanh":
          return saturating("tanh", A, ctx, Iv.point(ONE3));
        case "erf":
          return saturating("erf", A, ctx, Iv.point(ONE3), R3(encloseAst2(op2("/", num2(2), call2("sqrt", PI)), {}, ctx.bits), ctx));
        case "log1p":
          return s < 0 ? small("log1p", A, ctx) : logNode(add(constNode(Iv.point(ONE3)), A, ctx), ctx);
        case "sinh":
        case "cosh": {
          if (s < 0 && name === "sinh")
            return small("sinh", A, ctx);
          if (s <= 0)
            return applyF(name, finite(A, ctx), ctx);
          const half = constNode(Iv.point(new Rational(1n, 2n)));
          const plus = go(call2("exp", arg));
          const minus = go(call2("exp", op2("neg", arg)));
          return mul(half, add(plus, name === "sinh" ? neg(minus) : minus, ctx), ctx);
        }
      }
      break;
    }
  }
  return refuse5("undecided", `${ast.op ?? ast.name ?? ast.type} is not followed out to infinity`);
}
var dependsOn = (ast, name) => ast.type === "var" ? ast.name === name : ast.args ? ast.args.some((a) => dependsOn(a, name)) : false;
function powerForm(ast, name) {
  const plain = [];
  const powers = [];
  const walk = (node, w) => {
    if (node.type === "op") {
      if (node.op === "*")
        return walk(node.args[0], w), walk(node.args[1], w);
      if (node.op === "/")
        return walk(node.args[0], w), walk(node.args[1], -w);
      if (node.op === "^") {
        const [base, e] = node.args;
        const k = constantRational(e);
        if (k !== null && k.denominator === 1n && k.abs().numerator <= 8n && base.type === "op" && (base.op === "*" || base.op === "/" || base.op === "^"))
          return walk(base, w * Number(k.numerator));
        if (k === null && dependsOn(e, name))
          return void powers.push({ base, e, w });
      }
    }
    plain.push({ node, w });
    return;
  };
  walk(ast, 1);
  if (powers.length < 2)
    return null;
  const byDegree = [];
  const constants = [];
  for (const { base, e, w } of powers) {
    const ex = rationalFunction(e, name, {}, 8);
    if (!ex || deg(ex.den) !== 0 || !rationalFunction(base, name, {}, 64))
      return null;
    const W = new Rational(BigInt(w));
    ex.num.forEach((c, j) => {
      const k = c.divide(ex.den[0]).multiply(W);
      if (isZeroQ(k))
        return;
      if (j === 0)
        return void constants.push({ node: base, k });
      if (k.denominator !== 1n || k.abs().numerator > 16n)
        return void (byDegree.bad = true);
      (byDegree[j] ??= []).push({ base, k });
    });
  }
  if (byDegree.bad)
    return null;
  const times = (a, b) => a === null ? b : op2("*", a, b);
  let out = null;
  for (const { node, w } of plain)
    out = w === 1 ? times(out, node) : times(out, op2("^", node, num2(new Rational(BigInt(w)))));
  for (const { node, k } of constants)
    out = times(out, op2("^", node, num2(k)));
  let exponent = null;
  for (let j = 1;j < byDegree.length; j++) {
    if (!byDegree[j])
      continue;
    let Rj = null;
    for (const { base, k } of byDegree[j])
      Rj = times(Rj, k.equals(ONE3) ? base : op2("^", base, num2(k)));
    const rf = rationalFunction(Rj, name, {}, 256);
    if (!rf)
      return null;
    if (deg(trim(sub3(rf.num, rf.den))) === -Infinity)
      continue;
    const term = op2("*", j === 1 ? v2(name) : op2("^", v2(name), num2(new Rational(BigInt(j)))), call2("log", Rj));
    exponent = exponent === null ? term : op2("+", exponent, term);
  }
  if (exponent !== null)
    out = times(out, call2("exp", exponent));
  return out ?? num2(ONE3);
}
function reciprocalTree(ast) {
  if (ast.type === "call" && ast.name === "exp")
    return call2("exp", op2("neg", ast.args[0]));
  if (ast.type === "op" && ast.op === "*")
    return op2("*", reciprocalTree(ast.args[0]), reciprocalTree(ast.args[1]));
  if (ast.type === "op" && ast.op === "/")
    return op2("*", reciprocalTree(ast.args[0]), ast.args[1]);
  if (ast.type === "op" && ast.op === "^")
    return op2("^", ast.args[0], op2("neg", ast.args[1]));
  return op2("/", num2(ONE3), ast);
}
function positiveShape(ast, ctx) {
  if (ast.type === "call" && ast.name === "exp")
    return true;
  if (ast.type === "op" && (ast.op === "*" || ast.op === "/"))
    return positiveShape(ast.args[0], ctx) && positiveShape(ast.args[1], ctx);
  if (ast.type === "op" && ast.op === "^" && constantRational(ast.args[1]) === null)
    return true;
  try {
    const node = evalNode(ast, ctx);
    return !(node.osc && node.L.containsZero()) && gt(spread(node, ctx).lo, ZERO3);
  } catch (e) {
    if (e instanceof AnalyticError2)
      return false;
    throw e;
  }
}
function recipAst(ast, ctx) {
  if (ast.type === "call" && ast.name === "exp")
    return evalNode(call2("exp", op2("neg", ast.args[0])), ctx);
  if (ast.type === "op" && ast.op === "*")
    return mul(recipAst(ast.args[0], ctx), recipAst(ast.args[1], ctx), ctx);
  if (ast.type === "op" && ast.op === "/")
    return mul(recipAst(ast.args[0], ctx), evalNode(ast.args[1], ctx), ctx);
  if (ast.type === "op" && ast.op === "^") {
    const c = constantRational(ast.args[1]);
    if (c !== null && ast.args[0].type === "call" && ast.args[0].name === "exp")
      return evalNode(call2("exp", op2("*", num2(c.negate()), ast.args[0].args[0])), ctx);
    if (c !== null && c.numerator > 0n && c.denominator !== 1n)
      return powNode(evalNode(ast.args[0], ctx), c.negate(), ctx);
  }
  return recip(evalNode(ast, ctx), ctx);
}
function rayContext(name, env, X, bits) {
  return { name, env, X, bits, logX: encloseAst2(call2("log", num2(X)), {}, bits) };
}
function nodeAt(ast, ctx) {
  return evalNode(ast, ctx);
}
function* rays(from = ZERO3) {
  let base = 4n;
  while (le(new Rational(base), from))
    base *= 2n;
  for (let i = 0;i < 9; i++)
    yield new Rational(base << BigInt(i));
  for (const s of [16n, 32n, 64n, 128n, 256n])
    yield new Rational(base << s);
}
function onRay(ast, name, env, bits, use, from = ZERO3) {
  let last = null;
  for (const X of rays(from)) {
    const ctx = rayContext(name, env, X, bits);
    try {
      const out = use(evalNode(ast, ctx), ctx);
      if (out !== undefined)
        return out;
    } catch (e) {
      if (!(e instanceof AnalyticError2) || e.code !== "larger-x" && e.code !== "overflow")
        throw e;
      last = e;
    }
  }
  return refuse5("undecided", `the behaviour of ${format2(ast)} at infinity could not be bounded${last ? ` (${last.message})` : ""}`);
}
function limitAtInfinity(ast, name, env, bits) {
  try {
    return finiteOrSignedLimit(ast, name, env, bits);
  } catch (e) {
    if (!(e instanceof AnalyticError2) || e.code !== "growth")
      throw e;
    const inner = ast.type === "op" && ast.op === "neg" ? ast.args[0] : ast;
    const sign = inner === ast ? 1 : -1;
    let r = null;
    try {
      r = onRay(reciprocalTree(inner), name, env, bits, (found, ctx) => {
        if (signE(found.e) >= 0 && !(found.r && isZeroQ(found.L.mag) && signE(addE(found.e, found.r.e)) < 0))
          return null;
        upperEnv(found, ctx);
        return positiveShape(inner, ctx) ? { kind: "infinite", sign, node: found } : null;
      });
    } catch (e2) {
      if (!(e2 instanceof AnalyticError2))
        throw e2;
    }
    if (r)
      return r;
    throw e;
  }
}
function finiteOrSignedLimit(ast, name, env, bits) {
  return onRay(ast, name, env, bits, (found, ctx) => {
    const node = !found.osc && found.r && isZeroQ(found.L.mag) ? { e: addE(found.e, found.r.e), L: new Iv(found.r.C.negate(), found.r.C), osc: true, r: null } : found;
    const s = signE(node.e);
    if (s < 0) {
      upperEnv(node, ctx);
      return { kind: "finite", iv: Iv.point(ZERO3), node };
    }
    if (s === 0) {
      if (node.osc) {
        if (node.L.isPoint)
          return { kind: "finite", iv: node.L, node };
        refuse5("no-limit", `no limit could be proven: ${format2(ast)} may keep oscillating, or its leading terms cancel`);
      }
      spread(node, ctx);
      return { kind: "finite", iv: node.L, node };
    }
    const S = spread(node, ctx);
    if (S.containsZero()) {
      if (!node.osc && !node.L.containsZero())
        larger("the sign is not yet settled");
      refuse5("no-limit", `no limit could be proven: ${format2(ast)} grows without settling on a sign`);
    }
    return { kind: "infinite", sign: gt(S.lo, ZERO3) ? 1 : -1, node };
  });
}
function describeNode(node, name = "x") {
  const parts = [];
  const q = (x) => x.denominator === 1n ? `${x.numerator}` : `(${x})`;
  if (!isZeroQ(node.e.k))
    parts.push(`exp(${node.e.k.equals(ONE3) ? "" : node.e.k.equals(ONE3.negate()) ? "-" : `${q(node.e.k)}*`}${name})`);
  if (!isZeroQ(node.e.p))
    parts.push(node.e.p.equals(ONE3) ? name : `${name}^${q(node.e.p)}`);
  if (!isZeroQ(node.e.m))
    parts.push(node.e.m.equals(ONE3) ? `log(${name})` : `log(${name})^${q(node.e.m)}`);
  return {
    exp: node.e.k,
    power: node.e.p,
    log: node.e.m,
    coefficient: node.L.toRationalInterval(),
    oscillates: node.osc,
    term: parts.join("*") || "1"
  };
}
function integrable(e) {
  if (!isZeroQ(e.k))
    return e.k.numerator < 0n;
  const c = e.p.compareTo(ONE3.negate());
  if (c !== 0)
    return c < 0;
  return lt(e.m, ONE3.negate());
}
function termTail(e, ctx) {
  const zk = isZeroQ(e.k);
  const zp = isZeroQ(e.p);
  const zm = isZeroQ(e.m);
  if (zk && zm)
    return termAt({ k: ZERO3, p: e.p.add(ONE3), m: ZERO3 }, ctx).scale(e.p.add(ONE3).negate().reciprocal());
  if (zp && zm)
    return termAt(e, ctx).scale(e.k.negate().reciprocal());
  if (zk && e.p.equals(ONE3.negate()))
    return termAt({ k: ZERO3, p: ZERO3, m: e.m.add(ONE3) }, ctx).scale(e.m.add(ONE3).negate().reciprocal());
  const whole = (x) => x.denominator === 1n && x.numerator > 0n && x.numerator <= 16n;
  if (zk && whole(e.m)) {
    const c = e.p.add(ONE3).negate().reciprocal();
    const lower = termTail({ k: ZERO3, p: e.p, m: e.m.subtract(ONE3) }, ctx);
    return termAt({ k: ZERO3, p: e.p.add(ONE3), m: e.m }, ctx).scale(c).add(lower.scale(e.m.multiply(c)));
  }
  if (zm && whole(e.p)) {
    const c = e.k.negate().reciprocal();
    const lower = termTail({ k: e.k, p: e.p.subtract(ONE3), m: ZERO3 }, ctx);
    return termAt(e, ctx).scale(c).add(lower.scale(e.p.multiply(c)));
  }
  return null;
}
function tailUpper(env, ctx) {
  const { e, C } = env;
  const exact = termTail(e, ctx);
  if (exact)
    return exact.hi.multiply(C);
  if (e.k.numerator < 0n) {
    const half = { k: e.k.divide(TWO3), p: e.p, m: e.m };
    if (!decreasing(half, ctx))
      larger("a tail bound does not hold this early");
    return C.multiply(termAt(e, ctx).hi).multiply(TWO3).divide(e.k.negate());
  }
  const p2 = e.p.subtract(ONE3).divide(TWO3);
  if (!decreasing({ k: ZERO3, p: e.p.subtract(p2), m: e.m }, ctx))
    larger("a tail bound does not hold this early");
  return C.multiply(termAt({ k: ZERO3, p: e.p.add(ONE3), m: e.m }, ctx).hi).divide(p2.add(ONE3).negate());
}
function tailOf(node, ctx, text = "the integrand") {
  const ub = upperEnv(node, ctx);
  if (integrable(ub.e)) {
    if (!node.osc && !isZeroQ(node.L.mag)) {
      const I = termTail(node.e, ctx);
      if (I) {
        const rest = node.r ? tailUpper({ C: node.r.C, e: addE(node.e, node.r.e) }, ctx) : ZERO3;
        return { kind: "converges", iv: R3(node.L.mul(I).add(new Iv(rest.negate(), rest)), ctx) };
      }
    }
    const U = up(tailUpper(ub, ctx), ctx);
    const S = spread(node, ctx);
    return { kind: "converges", loose: true, oscillates: node.osc, iv: ge(S.lo, ZERO3) ? new Iv(ZERO3, U) : le(S.hi, ZERO3) ? new Iv(U.negate(), ZERO3) : new Iv(U.negate(), U) };
  }
  const S = spread(node, ctx);
  if (!S.containsZero())
    return { kind: "diverges", sign: gt(S.lo, ZERO3) ? 1 : -1 };
  if (!node.osc && !node.L.containsZero())
    larger("the sign is not yet settled");
  return refuse5("undecided", `could not decide whether the integral converges: ${text} may change sign for ever while its size is not integrable`);
}

// ../shelf/analytic/src/improper.js
var tenTo2 = (d) => new Rational(1n, 10n ** BigInt(d));
var INF = Symbol("inf");
var NEG_INF = Symbol("-inf");
function endpoint(x, q) {
  if (x === Infinity || x === "inf" || x === "+inf" || x === "∞" || x === "+∞" || x === "infinity" || x === "oo")
    return INF;
  if (x === -Infinity || x === "-inf" || x === "-∞" || x === "-infinity" || x === "-oo")
    return NEG_INF;
  return q(x);
}
var isInfinite = (x) => x === INF || x === NEG_INF;
var substitute2 = (ast, name, by) => {
  if (ast.type === "var")
    return ast.name === name ? by : ast;
  if (ast.type === "op" || ast.type === "call")
    return { ...ast, args: ast.args.map((a) => substitute2(a, name, by)) };
  return ast;
};
var paramEnv = (f, evalParams) => {
  const env = {};
  for (const [k, val] of Object.entries(evalParams(f.params)))
    env[k] = Iv.from(val);
  return env;
};
var definedAt = (ast, name, env, x, bits) => {
  try {
    encloseAst2(ast, { ...env, [name]: Iv.point(x) }, bits);
    return true;
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
    return false;
  }
};
function plan(f, A, B, env, bits, singular) {
  const name = f.variable;
  const X = v2(name);
  const pieces = [];
  const defined = (x) => definedAt(f.ast, name, env, x, bits);
  const fromRight = (c, w) => ({ ast: simplify3(op2("/", substitute2(f.ast, name, op2("+", num2(c), op2("/", num2(1), X))), op2("^", X, num2(2)))), from: w.reciprocal(), what: `near ${c}` });
  const fromLeft = (c, w) => ({ ast: simplify3(op2("/", substitute2(f.ast, name, op2("-", num2(c), op2("/", num2(1), X))), op2("^", X, num2(2)))), from: w.reciprocal(), what: `near ${c}` });
  const toInfinity = (from) => ({ ast: f.ast, from, what: "at +∞" });
  const toMinusInfinity = (from) => ({ ast: simplify3(substitute2(f.ast, name, op2("neg", X))), from: from.negate(), what: "at -∞" });
  const finite = (a, b) => {
    if (a.equals(b))
      return;
    const sa = !defined(a);
    const sb = !defined(b);
    if (!sa && !sb)
      pieces.push({ ordinary: true, a, b });
    else if (sa && sb) {
      const m = a.add(b).divide(TWO3);
      pieces.push(fromRight(a, m.subtract(a)), fromLeft(b, b.subtract(m)));
    } else if (sa)
      pieces.push(fromRight(a, b.subtract(a)));
    else
      pieces.push(fromLeft(b, b.subtract(a)));
  };
  const cuts = [...singular].sort((x, y) => x.compareTo(y));
  const inside = (x) => (A === NEG_INF || gt(x, A)) && (B === INF || lt(x, B));
  const marks = cuts.filter(inside);
  if (A === NEG_INF && B === INF && !marks.length)
    marks.push(ZERO3);
  let lo = A;
  for (const m of [...marks, B]) {
    if (lo === NEG_INF && m === INF)
      refuse5("bad-interval", "no cut point");
    if (lo === NEG_INF) {
      if (defined(m))
        pieces.push(toMinusInfinity(m));
      else {
        pieces.push(toMinusInfinity(m.subtract(ONE3)));
        finite(m.subtract(ONE3), m);
      }
    } else if (m === INF) {
      if (defined(lo))
        pieces.push(toInfinity(lo));
      else {
        finite(lo, lo.add(ONE3));
        pieces.push(toInfinity(lo.add(ONE3)));
      }
    } else
      finite(lo, m);
    lo = m;
  }
  return pieces;
}
function* rayStages(f, piece, env, digits, bits, progress) {
  const name = f.variable;
  const tol = tenTo2(digits);
  let chosen = null;
  let tried = 0;
  for (const X of rays(piece.from)) {
    const ctx = rayContext(name, env, X, bits);
    let tail;
    try {
      tail = tailOf(nodeAt(piece.ast, ctx), ctx, format2(piece.ast));
    } catch (e) {
      if (!(e instanceof AnalyticError2) || e.code !== "larger-x" && e.code !== "overflow")
        throw e;
      continue;
    }
    if (tail.kind === "diverges")
      return { diverges: tail.sign };
    chosen = { X, tail: tail.iv };
    tried += 1;
    if (le(tail.iv.width, tol) || tail.loose && tail.oscillates && tried >= 8)
      break;
  }
  if (!chosen)
    refuse5("undecided", `could not bound ${format2(piece.ast)} ${piece.what}`);
  const marks = [piece.from];
  let c = lt(piece.from, TWO3) ? TWO3 : piece.from.multiply(TWO3);
  while (lt(c, chosen.X)) {
    marks.push(c);
    c = c.multiply(TWO3);
  }
  marks.push(chosen.X);
  const each = max(tol, chosen.tail.width).divide(new Rational(BigInt(4 * (marks.length - 1))));
  let sum = chosen.tail;
  let met = le(chosen.tail.width, tol);
  for (let i = 0;i + 1 < marks.length; i++) {
    const part = quad1(piece.ast, name, env, marks[i], marks[i + 1], { tol: each, bits });
    met &&= part.met;
    sum = sum.add(part.iv);
    yield progress(sum);
  }
  return { iv: sum, X: chosen.X, pieces: marks.length - 1, met };
}
function* improperStages(f, A, B, opts, evalParams) {
  const digits = opts.digits ?? 10;
  const bits = Math.max(96, bitsForDigits2(digits) + 40);
  const env = paramEnv(f, evalParams);
  const q = (x) => typeof x === "string" ? toRational2(x) : typeof x === "number" && !Number.isInteger(x) ? toRational2(x) : x instanceof Rational ? x : new Rational(BigInt(x));
  let sign = 1;
  if (A === INF && B !== INF || B === NEG_INF || !isInfinite(A) && !isInfinite(B) && gt(A, B)) {
    [A, B] = [B, A];
    sign = -1;
  }
  if (A === B)
    return { value: Iv.point(ZERO3).toRationalInterval(), via: "empty interval" };
  const pieces = plan(f, A, B, env, bits, (opts.singular ?? []).map(q));
  let total = Iv.point(ZERO3);
  const diverging = [];
  const notes = [];
  let wide = false;
  let done = 0;
  for (const piece of pieces) {
    if (piece.ordinary) {
      const part = quad1(f.ast, f.variable, env, piece.a, piece.b, { tol: tenTo2(digits + 1), bits });
      if (!part.met)
        wide = true;
      total = total.add(part.iv);
    } else {
      const r = yield* rayStages(f, piece, env, digits + 1, bits, (sum) => ({ done: ++done, of: done + 1, step: `tail ${piece.what}`, partial: total.add(sum).toRationalInterval() }));
      if (r.diverges)
        diverging.push({ sign: r.diverges, what: piece.what });
      else {
        if (!r.met)
          wide = true;
        total = total.add(r.iv);
        notes.push(`${piece.what}: tail beyond ${piece.what.startsWith("near") ? `distance 1/${r.X}` : r.X} from the leading behaviour`);
      }
    }
    yield { done: ++done, of: done + 1, step: "pieces", partial: total.toRationalInterval() };
  }
  if (diverging.length) {
    const signs = new Set(diverging.map((d) => d.sign * sign));
    const where = diverging.map((d) => d.what).join(" and ");
    if (signs.size > 1)
      return { value: NaN, via: `diverges ${where}, with opposite signs: no value` };
    return { value: [...signs][0] > 0 ? Infinity : -Infinity, via: `diverges ${where}: the integrand is of one sign there and too large to integrate` };
  }
  const out = sign < 0 ? total.neg() : total;
  return { value: out.roundOut(bits).toRationalInterval(), via: `converges; ${notes.join("; ") || "ordinary integral"}${wide ? " (wider than asked: the tail is only known by a bound)" : ""}` };
}
function improperFloat(f, A, B, gaussLegendre) {
  const g = (x) => f.float(x);
  const ray = (h, from) => gaussLegendre((s) => h(from + s / (1 - s)) / (1 - s) ** 2, 0, 1, 64);
  if (A === NEG_INF && B === INF)
    return ray(g, 0) + ray((x) => g(-x), 0);
  if (B === INF)
    return ray(g, A.toNumber());
  if (A === NEG_INF)
    return ray((x) => g(-x), -B.toNumber());
  if (A === INF)
    return -ray(g, B.toNumber());
  if (B === NEG_INF)
    return -ray((x) => g(-x), -A.toNumber());
  return gaussLegendre(g, A.toNumber(), B.toNumber(), 64);
}
function limitAt(f, where, side, opts, evalParams) {
  const bits = bitsForDigits2(opts.digits ?? 20) + 24;
  const name = f.variable;
  const X = v2(name);
  let ast = f.ast;
  if (where === NEG_INF)
    ast = substitute2(ast, name, op2("neg", X));
  else if (where !== INF)
    ast = substitute2(ast, name, side === "left" ? op2("-", num2(where), op2("/", num2(1), X)) : op2("+", num2(where), op2("/", num2(1), X)));
  const r = limitAtInfinity(simplify3(ast), name, paramEnv(f, evalParams), bits);
  return r.kind === "infinite" ? r.sign > 0 ? Infinity : -Infinity : r.iv.toRationalInterval();
}
function behaviourAt(f, where, opts, evalParams) {
  const bits = bitsForDigits2(opts.digits ?? 20) + 24;
  const name = f.variable;
  const ast = where === NEG_INF ? simplify3(substitute2(f.ast, name, op2("neg", v2(name)))) : f.ast;
  const node = onRay(ast, name, paramEnv(f, evalParams), bits, (n) => n);
  const d = describeNode(node, where === NEG_INF ? `(-${name})` : name);
  return d;
}

// ../shelf/analytic/src/fn.js
var q4 = (v) => typeof v === "string" ? toRational2(v) : typeof v === "number" && !Number.isInteger(v) ? toRational2(v) : toQ3(v);
var tenTo3 = (d) => new Rational(1n, 10n ** BigInt(d));
var SPECIAL = new Set(["gamma", "lgamma", "digamma", "trigamma", "besselJ", "Si", "fresnelS", "fresnelC"]);
var usesSpecial = (ast) => ast.type === "call" && SPECIAL.has(ast.name) || (ast.type === "call" || ast.type === "op") && ast.args.some(usesSpecial);
var describeLimit = (x) => typeof x === "number" ? x > 0 ? "+∞" : "-∞" : `about ${Iv.from(x).mid.toNumber()}`;
function targetWidth(iv, digits) {
  const scale = max(ONE3, iv.mag);
  return scale.multiply(tenTo3(digits));
}
function valueNarrow(iv, digits) {
  if (iv.isPoint)
    return true;
  if (iv.containsZero())
    return false;
  return le(iv.width, iv.mig.multiply(tenTo3(digits)));
}
function evalParams(p) {
  const out = {};
  for (const [k, val] of Object.entries(p))
    out[k] = typeof val === "string" || typeof val === "number" ? q4(val) : val;
  return out;
}

class AnalyticFunction2 {
  #float;
  #regular;
  constructor(expression, { variable = "x", params: p = {} } = {}) {
    this.ast = toAst3(expression);
    this.variable = variable;
    this.params = Object.freeze({ ...p });
    const free = freeVariables2(this.ast);
    for (const name of free) {
      if (name !== variable && !(name in p))
        refuse5("unbound", `${name} has no value: pass it in params, or set variable`);
    }
    Object.freeze(this);
  }
  toString() {
    return format2(this.ast);
  }
  with(p) {
    return new AnalyticFunction2(this.ast, { variable: this.variable, params: { ...this.params, ...p } });
  }
  derivative() {
    return new AnalyticFunction2(simplify3(derivative2(this.ast, this.variable)), { variable: this.variable, params: this.params });
  }
  regular() {
    if (this.#regular === undefined) {
      const p = evalParams(this.params);
      const exact = Object.values(p).every((v) => v instanceof Rational);
      const c = exact ? cancelHoles(this.ast, this.variable, p) : null;
      this.#regular = c ? new AnalyticFunction2(c.ast, { variable: this.variable, params: this.params }) : this;
    }
    return this.#regular;
  }
  float(x) {
    const f = this.#float ??= compileFloat3(this.ast);
    const env = floatEnv(this.params);
    env[this.variable] = x;
    return f(env);
  }
  model(domain, opts = {}) {
    const D = Domain2(domain, opts.centre !== undefined ? { centre: q4(opts.centre) } : undefined);
    const x = TaylorModel2.x(D, { order: opts.order ?? DEFAULTS2.order, bits: opts.bits ?? DEFAULTS2.bits });
    return modelOf2(this.ast, { ...evalParams(this.params), [this.variable]: x }, x);
  }
  value(x, opts = {}) {
    const digits = opts.digits ?? 20;
    const X = Iv.from(typeof x === "number" || typeof x === "string" ? q4(x) : x);
    return new Refinement2(() => {
      const value = this.float(X.mid.toNumber());
      return { value, trust: Number.isFinite(value) ? "good" : "unsure" };
    }, () => valueStages(this, X, digits, opts.maxBits ?? 8192));
  }
  taylor(c, n = 6, opts = {}) {
    if (!Number.isInteger(n) || n < 0 || n > 16)
      refuse5("bad-order", "taylor needs an order between 0 and 16");
    const at = q4(c);
    const bits = bitsForDigits2(opts.digits ?? 20) + 16;
    const quotient = removableQuotient(this, at, n, opts);
    if (quotient)
      return quotient;
    const out = [];
    let g = this;
    let fact = 1n;
    for (let k = 0;k <= n; k++) {
      if (k > 0) {
        g = g.derivative();
        fact *= BigInt(k);
      }
      let v = pointValue(g, at, bits);
      if (!v) {
        try {
          v = Iv.from(g.limit(at, opts));
        } catch (e) {
          if (!(e instanceof AnalyticError2))
            throw e;
          refuse5(e.code, `taylor: the derivative of order ${k} cannot be evaluated at ${at} (${e.message})`);
        }
      }
      out.push(v.scale(new Rational(1n, fact)).toRationalInterval());
    }
    return out;
  }
  limit(c, opts = {}) {
    const where = endpoint(c, q4);
    if (isInfinite(where) || opts.side)
      return limitAt(this, where, opts.side, opts, evalParams);
    const at = where;
    const bits = bitsForDigits2(opts.digits ?? 20) + 16;
    const direct = pointValue(this, at, bits);
    if (direct)
      return direct.toRationalInterval();
    try {
      return boxBounder(this, at.subtract(ONE3), at.add(ONE3), bits)(Iv.point(at)).toRationalInterval();
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      let left;
      let right;
      try {
        left = limitAt(this, at, "left", opts, evalParams);
        right = limitAt(this, at, "right", opts, evalParams);
      } catch (e2) {
        if (!(e2 instanceof AnalyticError2))
          throw e2;
        throw e;
      }
      if (typeof left === "number" || typeof right === "number") {
        if (left === right)
          return left;
        return refuse5("no-limit", `the one-sided limits at ${at} differ (${describeLimit(left)} from the left, ${describeLimit(right)} from the right)`);
      }
      const both = Iv.from(left).intersect(Iv.from(right));
      if (!both)
        refuse5("no-limit", `the one-sided limits at ${at} differ (${describeLimit(left)} from the left, ${describeLimit(right)} from the right)`);
      return Iv.from(left).hull(Iv.from(right)).toRationalInterval();
    }
  }
  asymptotic(at = "inf", opts = {}) {
    const where = endpoint(at, q4);
    if (!isInfinite(where))
      refuse5("bad-point", 'asymptotic(at) takes "inf" or "-inf"');
    return behaviourAt(this, where, opts, evalParams);
  }
  improperIntegral(a, b, opts = {}) {
    const A = endpoint(a, q4);
    const B = endpoint(b, q4);
    return new Refinement2(() => {
      const value = improperFloat(this, A, B, gaussLegendre3);
      return { value, trust: Number.isFinite(value) ? "rough" : "unsure" };
    }, () => improperStages(this, A, B, opts, evalParams));
  }
  range(interval, opts = {}) {
    const I = Iv.from(interval);
    return new Refinement2(() => {
      const n = opts.samples ?? 256;
      let lo = Infinity;
      let hi = -Infinity;
      const a = I.lo.toNumber();
      const b = I.hi.toNumber();
      for (let i = 0;i <= n; i++) {
        const y = this.float(a + (b - a) * i / n);
        if (y < lo)
          lo = y;
        if (y > hi)
          hi = y;
        if (Number.isNaN(y))
          return { value: [NaN, NaN], trust: "unsure" };
      }
      return { value: [lo, hi], trust: "rough" };
    }, () => rangeStages2(this.regular(), I, opts));
  }
  integral(a, b, opts = {}) {
    const A = q4(a);
    const B = q4(b);
    return new Refinement2(() => {
      const value = gaussLegendre3((t) => this.float(t), A.toNumber(), B.toNumber(), 16);
      return { value, trust: Number.isFinite(value) ? "good" : "unsure" };
    }, () => integralStages2(this.regular(), A, B, opts));
  }
}
function removableQuotient(f, at, n, opts) {
  const a = f.ast;
  if (!(a.type === "op" && a.op === "/"))
    return null;
  const sub = (ast) => new AnalyticFunction2(ast, { variable: f.variable, params: f.params });
  const zero = (iv) => iv.low.equals(ZERO3) && iv.high.equals(ZERO3);
  let den;
  try {
    den = sub(a.args[1]).taylor(at, Math.min(16, n + 4), opts);
  } catch (e) {
    if (e instanceof AnalyticError2)
      return null;
    throw e;
  }
  let m = 0;
  while (m < den.length && zero(den[m]))
    m++;
  if (m === 0 || m > 4 || n + m > 16)
    return null;
  let numr;
  try {
    numr = sub(a.args[0]).taylor(at, n + m, opts);
  } catch (e) {
    if (e instanceof AnalyticError2)
      return null;
    throw e;
  }
  if (!numr.slice(0, m).every(zero))
    return null;
  const N = numr.slice(m).map((v) => Iv.from(v));
  const D = den.slice(m, m + n + 1).map((v) => Iv.from(v));
  if (D[0].containsZero())
    return null;
  const out = [];
  for (let k = 0;k <= n; k++) {
    let acc = N[k];
    for (let j = 1;j <= k; j++)
      acc = acc.sub(D[j].mul(out[k - j]));
    out.push(acc.div(D[0]));
  }
  return out.map((v) => v.toRationalInterval());
}
function fn2(expression, opts) {
  if (expression instanceof AnalyticFunction2 || expression instanceof PiecewiseFunction2)
    return expression;
  if (typeof expression === "string" || Array.isArray(expression)) {
    const pieces = Array.isArray(expression) ? expression : parsePiecewiseText2(expression);
    if (pieces)
      return new PiecewiseFunction2(pieces, opts);
  }
  return new AnalyticFunction2(expression, opts);
}
function* valueStages(f, X, digits, maxBits) {
  let bits = Math.max(64, bitsForDigits2(digits) + 16);
  if (X.isPoint && !isZero2(X.lo) && lt(X.lo.abs(), ONE3))
    bits = Math.min(maxBits, bits + Math.max(0, -log2Approx(X.lo.abs())));
  const zeroBits = Math.min(maxBits, 16 * bits);
  const D = Domain2(X);
  for (let attempt = 1;; attempt++) {
    let r;
    try {
      r = X.isPoint ? pointValue(f, X.lo, bits) : null;
      r ??= Iv.from(f.model(D, { order: X.isPoint ? 0 : 8, bits }).range());
    } catch (e) {
      if (!(e instanceof AnalyticError2) || !X.isPoint || bits >= Math.min(maxBits, 1024))
        throw e;
      bits *= 2;
      continue;
    }
    const narrow = valueNarrow(r, digits);
    const zeroish = !narrow && r.containsZero() && bits >= zeroBits && le(r.width, targetWidth(r, digits));
    if (narrow || zeroish || bits >= maxBits) {
      const note = narrow ? "" : zeroish ? " (cannot be told apart from 0; digits are absolute)" : ` (budget hit: ${maxBits} bits)`;
      return { value: r.toRationalInterval(), via: `${r.isPoint ? "exact rational arithmetic" : `certified enclosure at ${bits} bits`}${note}` };
    }
    yield { done: attempt, of: attempt + 1, step: `bits ${bits}`, partial: r.toRationalInterval() };
    bits *= 2;
  }
}
function pointValue(f, x, bits) {
  const env = {};
  for (const [k, val] of Object.entries(evalParams(f.params)))
    env[k] = Iv.from(val);
  env[f.variable] = Iv.point(x);
  try {
    return encloseAst2(f.ast, env, bits + 8);
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
    return null;
  }
}
function* rangeStages2(f, I, opts) {
  const digits = opts.digits ?? 6;
  const order = opts.order ?? 8;
  const bits = opts.bits ?? Math.max(64, bitsForDigits2(digits) + 24);
  const maxPieces = opts.maxPieces ?? 256;
  let bounder = null;
  let rough = 0;
  const piece = (lo, hi) => {
    try {
      const m = f.model(Domain2(new Iv(lo, hi)), { order, bits });
      const outer = m.bound(4);
      const c = Iv.from(m.at(m.domain.centre));
      return { lo, hi, outer, c };
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      bounder ??= boxBounder(f, I.lo, I.hi, bits);
      const outer = bounder(new Iv(lo, hi));
      let c;
      try {
        c = bounder(Iv.point(lo.add(hi).divide(TWO3)));
      } catch (e2) {
        if (!(e2 instanceof AnalyticError2))
          throw e2;
        c = new Iv(outer.hi, outer.lo);
      }
      rough++;
      return { lo, hi, outer, c, rough: true };
    }
  };
  let pieces = [piece(I.lo, I.hi)];
  for (let round = 1;; round++) {
    let U = pieces[0], L = pieces[0], innerHi = pieces[0].c.lo, innerLo = pieces[0].c.hi;
    for (const p of pieces) {
      if (lt(U.outer.hi, p.outer.hi))
        U = p;
      if (lt(p.outer.lo, L.outer.lo))
        L = p;
      innerHi = max(innerHi, p.c.lo);
      innerLo = min(innerLo, p.c.hi);
    }
    const outer = new Iv(L.outer.lo, U.outer.hi);
    const tol = targetWidth(outer, digits);
    const gapHi = U.outer.hi.subtract(innerHi);
    const gapLo = innerLo.subtract(L.outer.lo);
    const done = le(gapHi, tol) && le(gapLo, tol);
    if (done || pieces.length >= maxPieces) {
      const note = done ? "" : `, budget hit at ${maxPieces} pieces`;
      const how = pieces.some((p) => p.rough) ? ", interval bounds where the function is not smooth" : "";
      return { value: outer.toRationalInterval(), via: `Taylor models (order ${order}) on ${pieces.length} piece${pieces.length > 1 ? "s" : ""}${how}${note}` };
    }
    yield { done: pieces.length, of: maxPieces, step: `pieces ${pieces.length}`, partial: outer.toRationalInterval() };
    const split = new Set;
    if (lt(tol, gapHi))
      split.add(U);
    if (lt(tol, gapLo))
      split.add(L);
    const next = [];
    for (const p of pieces) {
      if (!split.has(p))
        next.push(p);
      else {
        const m = p.lo.add(p.hi).divide(TWO3);
        next.push(piece(p.lo, m), piece(m, p.hi));
      }
    }
    pieces = next;
  }
}
function* integralStages2(f, A, B, opts) {
  const digits = opts.digits ?? 12;
  const order = opts.order ?? 12;
  const bits = opts.bits ?? Math.max(64, bitsForDigits2(digits) + 24);
  const maxPieces = opts.maxPieces ?? 256;
  if (A.compareTo(B) === 0)
    return { value: Iv.point(ZERO3).toRationalInterval(), via: "empty interval" };
  if (usesSpecial(f.ast)) {
    const env = {};
    for (const [k, val] of Object.entries(evalParams(f.params)))
      env[k] = Iv.from(val);
    const first = quad1(f.ast, f.variable, env, A, B, { tol: tenTo3(Math.min(digits, 6)), bits });
    yield { done: 1, of: 2, step: "pieces", partial: first.iv.toRationalInterval() };
    const r = quad1(f.ast, f.variable, env, A, B, { tol: targetWidth(first.iv, digits), bits });
    return { value: r.iv.toRationalInterval(), via: `Taylor series (order 14) on ${r.pieces} piece${r.pieces > 1 ? "s" : ""}${r.met ? "" : ", budget hit: wider than asked"}` };
  }
  const [lo, hi, sgn] = lt(A, B) ? [A, B, ONE3] : [B, A, ONE3.negate()];
  let pieces = [{ lo, hi }];
  let bounder = null;
  let rough = false;
  const enclose = (p) => {
    if (p.iv)
      return p.iv;
    try {
      p.iv = Iv.from(f.model(Domain2(new Iv(p.lo, p.hi)), { order, bits }).integral());
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      bounder ??= boxBounder(f, lo, hi, bits);
      p.iv = bounder(new Iv(p.lo, p.hi)).scale(p.hi.subtract(p.lo));
      rough = true;
    }
    return p.iv;
  };
  for (let round = 1;; round++) {
    let total = Iv.point(ZERO3);
    for (const p of pieces)
      total = total.add(enclose(p));
    const tol = targetWidth(total, digits);
    if (le(total.width, tol) || pieces.length >= maxPieces) {
      const note = le(total.width, tol) ? "" : `, budget hit at ${maxPieces} pieces`;
      const how = rough ? ", interval bounds where the function is not smooth" : "";
      return { value: total.scale(sgn).toRationalInterval(), via: `Taylor models (order ${order}) on ${pieces.length} piece${pieces.length > 1 ? "s" : ""}${how}${note}` };
    }
    yield { done: pieces.length, of: maxPieces, step: `pieces ${pieces.length}`, partial: total.scale(sgn).toRationalInterval() };
    const len = hi.subtract(lo);
    const next = [];
    let count = pieces.length;
    for (const p of pieces) {
      const share = tol.multiply(p.hi.subtract(p.lo)).divide(len);
      if (le(p.iv.width, share) || count >= maxPieces)
        next.push(p);
      else {
        count++;
        const m = p.lo.add(p.hi).divide(TWO3);
        next.push({ lo: p.lo, hi: m }, { lo: m, hi: p.hi });
      }
    }
    pieces = next;
  }
}
var GL = (() => {
  const x = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363];
  const w = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
  return { x, w };
})();
function gaussLegendre3(g, a, b, panels = 8) {
  const h = (b - a) / panels;
  let s = 0;
  for (let k = 0;k < panels; k++) {
    const m = a + (k + 0.5) * h;
    for (let i = 0;i < 4; i++) {
      const dx = GL.x[i] * h / 2;
      s += GL.w[i] * (g(m - dx) + g(m + dx));
    }
  }
  return s * h / 2;
}

// ../shelf/analytic/src/ode.js
var q5 = (v) => typeof v === "string" || typeof v === "number" && !Number.isInteger(v) ? toRational2(v) : toQ3(v);
function problem(spec) {
  const system = Array.isArray(spec.y0);
  const y0 = (system ? spec.y0 : [spec.y0]).map((v) => Iv.from(typeof v === "string" || typeof v === "number" ? q5(v) : v));
  const n = y0.length;
  const time = spec.time ?? "t";
  const vars = spec.vars ?? (system ? y0.map((_, i) => `y${i + 1}`) : ["y"]);
  if (vars.length !== n)
    refuse5("bad-ode", `vars has ${vars.length} names but y0 has ${n} values`);
  const params = {};
  for (const [k, val] of Object.entries(spec.params ?? {}))
    params[k] = typeof val === "string" || typeof val === "number" ? q5(val) : val;
  let modelF;
  let floatF = null;
  let variational = null;
  if (typeof spec.f === "function") {
    modelF = (t, ys) => {
      const out = spec.f(t, system ? ys : ys[0]);
      return system ? out : [out];
    };
    if (spec.float)
      floatF = (t, ys) => system ? spec.float(t, ys) : [spec.float(t, ys[0])];
  } else {
    const fs = (system ? spec.f : [spec.f]).map(toAst3);
    if (fs.length !== n)
      refuse5("bad-ode", `f has ${fs.length} components but y0 has ${n} values`);
    for (const ast of fs) {
      for (const name of freeVariables2(ast)) {
        if (name !== time && !vars.includes(name) && !(name in params))
          refuse5("unbound", `${name} has no value: pass it in params`);
      }
    }
    modelF = (t, ys) => {
      const env = { ...params, [time]: t };
      vars.forEach((name, i) => env[name] = ys[i]);
      return fs.map((ast) => modelOf2(ast, env, t));
    };
    try {
      if (spec.track === false)
        refuse5("untracked", "asked not to track the initial value");
      const dF = fs.map((ast) => vars.map((name) => derivative2(ast, name)));
      variational = (t, all) => {
        const ys = all.slice(0, n);
        const env = { ...params, [time]: t };
        vars.forEach((name, i) => env[name] = ys[i]);
        const A = dF.map((row) => row.map((ast) => modelOf2(ast, env, t)));
        const out = fs.map((ast) => modelOf2(ast, env, t));
        for (let i = 0;i < n; i++) {
          for (let k = 0;k < n; k++) {
            let acc = null;
            for (let j = 0;j < n; j++) {
              const term = lift(t.domain, A[i][j], { order: t.order, bits: t.bits }).multiply(all[n + j * n + k]);
              acc = acc ? acc.add(term) : term;
            }
            out.push(acc);
          }
        }
        return out;
      };
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
    }
    const compiled = fs.map(compileFloat3);
    const fenv = floatEnv(spec.params ?? {});
    floatF = (t, ys) => {
      const env = { ...fenv, [time]: t };
      vars.forEach((name, i) => env[name] = ys[i]);
      return compiled.map((g) => g(env));
    };
  }
  return { system, n, y0, vars, time, modelF, floatF, variational };
}
var lift = (D, val, s) => val instanceof TaylorModel2 ? val : TaylorModel2.constant(D, val, s);
function tryStep(pb, t0, h, Y0, { order, bits, attempts = 8 }) {
  const D = Domain2(new Iv(t0, t0.add(h)), { centre: t0 });
  const s = { order, bits };
  const t = TaylorModel2.x(D, s);
  const start = Y0.map((y) => TaylorModel2.constant(D, y.toRationalInterval(), s));
  const F = (ys) => pb.modelF(t, ys).map((m) => lift(D, m, s));
  const phi = (ys) => F(ys).map((g, i) => start[i].add(g.integrate()));
  const strip = (m) => new TaylorModel2({ domain: D, coeffs: m.coeffs, order, bits });
  try {
    let P = Y0.map((y) => TaylorModel2.constant(D, y.mid, s));
    for (let k = 0;k <= order; k++)
      P = phi(P).map(strip);
    const defect = (I) => {
      const Y = P.map((p, i) => new TaylorModel2({ domain: D, coeffs: p.coeffs, rem: I[i], order, bits }));
      return phi(Y).map((T, i) => {
        const diff = new TaylorModel2({ domain: D, coeffs: T.coeffs, order: 2 * order, bits }).subtract(P[i]);
        return diff.bound(2).add(T.rem);
      });
    };
    const tiny = new Rational(1n, 1n << BigInt(Math.min(bits, 200)));
    let I = defect(P.map(() => Iv.point(ZERO3))).map((d) => inflate(d, TWO3, tiny));
    for (let a = 0;a < attempts; a++) {
      const Dn = defect(I);
      if (Dn.every((d, i) => I[i].contains(d))) {
        I = Dn;
        for (let k = 0;k < 2; k++) {
          const Dk = defect(I);
          if (!Dk.every((d, i) => I[i].contains(d)))
            break;
          I = Dk;
        }
        const models = P.map((p, i) => new TaylorModel2({ domain: D, coeffs: p.coeffs, rem: I[i], order, bits, notes: ["ode step (Picard)"] }));
        return { t0, t1: t0.add(h), models };
      }
      I = I.map((iv, i) => inflate(iv.hull(Dn[i]), TWO3, tiny));
      if (I.some((iv, i) => gt(iv.width, BIG.multiply(ONE3.add(Y0[i].mag)))))
        return null;
    }
    return null;
  } catch (e) {
    if (e instanceof AnalyticError2)
      return null;
    throw e;
  }
}
function excessRate(step, Y) {
  let ex = ZERO3;
  step.models.forEach((m, i) => ex = max(ex, m.rem.width.subtract(Y[i].width)));
  step.excess = ex;
  return ex.divide(step.t1.subtract(step.t0));
}
var BIG = new Rational(1n << 10n);
function inflate(iv, factor, tiny) {
  const m = iv.mid;
  const r = iv.rad.multiply(factor).add(tiny);
  return new Iv(m.subtract(r), m.add(r));
}
var ivZero = () => Iv.point(ZERO3);
function boxOf(set) {
  return set.c.map((ci, i) => set.B[i].reduce((acc, b, k) => acc.add(set.r[k].scale(b)), Iv.point(ci)));
}
function inverse(M) {
  const n = M.length;
  const A = M.map((row, i) => [...row, ...row.map((_, j) => i === j ? ONE3 : ZERO3)]);
  for (let c = 0;c < n; c++) {
    let p = c;
    for (let i = c + 1;i < n; i++)
      if (gt(A[i][c].abs(), A[p][c].abs()))
        p = i;
    if (A[p][c].numerator === 0n)
      return null;
    [A[c], A[p]] = [A[p], A[c]];
    const inv = A[c][c].reciprocal();
    A[c] = A[c].map((x) => x.multiply(inv));
    for (let i = 0;i < n; i++) {
      if (i === c || A[i][c].numerator === 0n)
        continue;
      const f = A[i][c];
      A[i] = A[i].map((x, j) => x.subtract(f.multiply(A[c][j])));
    }
  }
  return A.map((row) => row.slice(n));
}
var dyadic = (x) => new Rational(BigInt(Math.round(x * 2 ** 30)), 1n << 30n);
function frameFor(M, r) {
  const n = M.length;
  if (n === 1)
    return [[ONE3]];
  const cols = [];
  for (let k = 0;k < n; k++) {
    const v = M.map((row) => row[k].mid.toNumber() * Math.max(r[k].mag.toNumber(), 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001));
    cols.push(v);
  }
  cols.sort((a, b) => Math.hypot(...b) - Math.hypot(...a));
  const Q = [];
  for (const v0 of cols) {
    const v = v0.slice();
    for (const u of Q) {
      const d = u.reduce((acc, x, i) => acc + x * v[i], 0);
      for (let i = 0;i < n; i++)
        v[i] -= d * u[i];
    }
    const len = Math.hypot(...v);
    if (!(len > 0.000000000001 * Math.hypot(...v0)) || !Number.isFinite(len))
      continue;
    Q.push(v.map((x) => x / len));
  }
  for (let e = 0;Q.length < n && e < n; e++) {
    const v = Array.from({ length: n }, (_, i) => i === e ? 1 : 0);
    for (const u of Q) {
      const d = u[e];
      for (let i = 0;i < n; i++)
        v[i] -= d * u[i];
    }
    const len = Math.hypot(...v);
    if (len > 0.000001)
      Q.push(v.map((x) => x / len));
  }
  if (Q.length < n)
    return null;
  return Array.from({ length: n }, (_, i) => Q.map((u) => dyadic(u[i])));
}
function tightStep(pb, t0, h, set, opts) {
  const n = pb.n;
  const point = tryStep(pb, t0, h, set.c.map((x) => Iv.point(x)), opts);
  if (!point)
    return null;
  const t1 = t0.add(h);
  let excess = ZERO3;
  point.models.forEach((m) => excess = max(excess, m.rem.width));
  const complete = () => {
    const Y = boxOf(set);
    const eye = [];
    for (let i = 0;i < n; i++)
      for (let k = 0;k < n; k++)
        eye.push(Iv.point(i === k ? ONE3 : ZERO3));
    const wide = tryStep({ modelF: pb.variational }, t0, h, [...Y, ...eye], opts);
    if (!wide)
      return null;
    const Jt = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, k) => Iv.from(wide.models[n + i * n + k].at(t1))));
    const yc = point.models.map((m) => Iv.from(m.at(t1)));
    const c1 = yc.map((v) => roundDyadic(v.mid, opts.bits));
    const z = yc.map((v, i) => v.sub(c1[i]));
    const M = Jt.map((row) => set.B[0].map((_, k) => row.reduce((acc, a, j) => acc.add(a.scale(set.B[j][k])), ivZero())));
    let B1 = frameFor(M, set.r);
    let inv = B1 && inverse(B1);
    if (!inv) {
      B1 = c1.map((_, i) => c1.map((_, k) => i === k ? ONE3 : ZERO3));
      inv = B1;
    }
    const r1 = inv.map((row) => {
      let acc = ivZero();
      for (let k = 0;k < n; k++) {
        let m = ivZero();
        for (let j = 0;j < n; j++)
          m = m.add(M[j][k].scale(row[j]));
        acc = acc.add(m.mul(set.r[k]));
      }
      for (let j = 0;j < n; j++)
        acc = acc.add(z[j].scale(row[j]));
      return acc.roundOut(opts.bits);
    });
    return {
      t0,
      t1,
      models: wide.models.slice(0, n),
      excess,
      tight: { point: point.models, J: wide.models.slice(n), B: set.B, r: set.r },
      next: { c: c1, B: B1, r: r1 }
    };
  };
  return { t0, t1, excess, complete };
}

class ODESolution2 {
  constructor(pb, steps, complete, reason) {
    this.steps = steps;
    this.complete = complete;
    this.reason = reason;
    this.system = pb.system;
    this.vars = pb.vars;
    this.reversedFrom = pb.reverse ?? null;
    Object.freeze(this);
  }
  #time(sv) {
    return this.reversedFrom === null || sv === undefined ? sv : this.reversedFrom.subtract(sv);
  }
  get t0() {
    return this.#time(this.steps[0]?.t0);
  }
  get t1() {
    return this.#time(this.steps.at(-1)?.t1);
  }
  at(t) {
    let T = Iv.from(typeof t === "string" || typeof t === "number" ? q5(t) : t);
    if (this.reversedFrom !== null)
      T = new Iv(this.reversedFrom.subtract(T.hi), this.reversedFrom.subtract(T.lo));
    const parts = this.steps.filter((s) => le(s.t0, T.hi) && le(T.lo, s.t1));
    if (!parts.length)
      refuse5("outside-domain", `t = ${typeof t === "object" ? Iv.from(t) : t} is outside the solved span`);
    let acc = null;
    for (const s of parts) {
      const sub = new Iv(max(T.lo, s.t0), lt(T.hi, s.t1) ? T.hi : s.t1);
      let vals = s.models.map((m) => Iv.from(m.at(sub)));
      if (s.tight) {
        const { point, J, B, r } = s.tight;
        const n = point.length;
        vals = vals.map((wide, i) => {
          let acc = Iv.from(point[i].at(sub));
          for (let k = 0;k < n; k++) {
            let m = Iv.point(ZERO3);
            for (let j = 0;j < n; j++)
              m = m.add(Iv.from(J[i * n + j].at(sub)).scale(B[j][k]));
            acc = acc.add(m.mul(r[k]));
          }
          return acc.intersect(wide) ?? acc;
        });
      }
      acc = acc ? acc.map((a, i) => a.hull(vals[i])) : vals;
    }
    const out = acc.map((a) => a.toRationalInterval());
    return this.system ? out : out[0];
  }
  get final() {
    return this.at(this.t1);
  }
  describe() {
    const w = this.steps.at(-1)?.models.map((m) => m.rem.width.toNumber().toExponential(2)).join(", ");
    return `${this.steps.length} validated steps on [${this.t0}, ${this.t1}]${this.complete ? "" : ` (stopped: ${this.reason})`}; last remainder widths ${w}`;
  }
}
function* solveStages(pb, opts) {
  const t0 = q5(opts.t0 ?? 0);
  const until = q5(opts.until);
  if (!gt(until, t0))
    refuse5("bad-ode", "until must be after t0");
  const order = opts.order ?? 10;
  const bits = opts.bits ?? DEFAULTS2.bits;
  const maxSteps = opts.maxSteps ?? 400;
  const minStep = opts.minStep ? q5(opts.minStep) : until.subtract(t0).divide(new Rational(1n << 20n));
  const tol = opts.tol !== undefined ? q5(opts.tol) : new Rational(1n, 1n << 40n);
  const h0 = opts.step ? q5(opts.step) : until.subtract(t0);
  let h = h0;
  let loose = null;
  let tightenings = 0;
  const maxTightenings = opts.maxTightenings ?? 8;
  let t = t0;
  let Y = pb.y0;
  let set = null;
  if (pb.variational && opts.track !== false) {
    const c = pb.y0.map((v) => v.mid);
    set = { c, B: c.map((_, i) => c.map((_, k) => i === k ? ONE3 : ZERO3)), r: pb.y0.map((v, i) => v.sub(c[i])) };
  }
  const steps = [];
  const span = until.subtract(t0);
  while (lt(t, until)) {
    if (steps.length >= maxSteps) {
      return { value: new ODESolution2(pb, steps, false, `budget hit: ${maxSteps} steps`), via: "validated Picard steps (budget hit)" };
    }
    if (gt(t.add(h), until))
      h = until.subtract(t);
    let step = set ? tightStep(pb, t, h, set, { order, bits }) : tryStep(pb, t, h, Y, { order, bits });
    if (step) {
      step.rate = set ? step.excess.divide(h) : excessRate(step, Y);
      if (!le(step.excess, tol)) {
        if (loose && gt(step.rate.multiply(TWO3), loose.rate)) {
          step = loose;
        } else if (tightenings < maxTightenings) {
          loose = step;
          tightenings++;
          h = h.divide(TWO3);
          continue;
        }
      }
    } else if (loose) {
      step = loose;
    } else {
      h = h.divide(TWO3);
    }
    if (!step) {
      if (lt(h, minStep)) {
        return { value: new ODESolution2(pb, steps, false, `no enclosure with step ≥ ${minStep} at t = ${t}`), via: "validated Picard steps (stopped early)" };
      }
      continue;
    }
    if (step.complete) {
      const full = step.complete();
      if (!full) {
        h = step.t1.subtract(step.t0).divide(TWO3);
        loose = null;
        if (lt(h, minStep)) {
          return { value: new ODESolution2(pb, steps, false, `no enclosure with step ≥ ${minStep} at t = ${t}`), via: "validated Picard steps (stopped early)" };
        }
        continue;
      }
      step = full;
    }
    loose = null;
    tightenings = 0;
    h = step.t1.subtract(step.t0);
    steps.push({ t0: step.t0, t1: step.t1, models: step.models, tight: step.tight });
    t = step.t1;
    if (set) {
      set = step.next;
      Y = boxOf(set);
    } else
      Y = step.models.map((m) => Iv.from(m.at(step.t1)));
    const done = Math.round(1000 * t.subtract(t0).divide(span).toNumber());
    yield { done, of: 1000, step: `t = ${t}`, partial: new ODESolution2(pb, steps.slice(), false, "in progress") };
    h = h.multiply(TWO3);
    if (gt(h, h0))
      h = h0;
  }
  return { value: new ODESolution2(pb, steps, true), via: `${steps.length} validated Picard steps (Taylor models, order ${order}${set ? ", initial value tracked" : ""})` };
}
function rk4(pb, t0, t1, steps) {
  const F = pb.floatF;
  const h = (t1 - t0) / steps;
  let y = pb.y0.map((v) => v.mid.toNumber());
  const ts = new Float64Array(steps + 1);
  const ys = pb.y0.map(() => new Float64Array(steps + 1));
  const put = (k, t) => {
    ts[k] = t;
    y.forEach((v, i) => ys[i][k] = v);
  };
  put(0, t0);
  const axpy = (a, x, b) => a.map((v, i) => v + b * x[i]);
  for (let k = 1;k <= steps; k++) {
    const t = t0 + (k - 1) * h;
    const k1 = F(t, y);
    const k2 = F(t + h / 2, axpy(y, k1, h / 2));
    const k3 = F(t + h / 2, axpy(y, k2, h / 2));
    const k4 = F(t + h, axpy(y, k3, h));
    y = y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    put(k, t + h);
  }
  return { t: ts, y: pb.system ? ys : ys[0] };
}
function solve3(spec) {
  let pb = problem(spec);
  const start = q5(spec.t0 ?? 0);
  if (lt(q5(spec.until), start)) {
    const fwd = pb;
    const flip = (run) => (sv, ys) => {
      const st = { order: sv.order, bits: sv.bits };
      return run(sv.negate().add(start), ys).map((m) => lift(sv.domain, m, st).negate());
    };
    pb = { ...fwd, modelF: flip(fwd.modelF), variational: fwd.variational && flip(fwd.variational), reverse: start };
    return new Refinement2(() => {
      if (!fwd.floatF)
        return { value: null, trust: "unsure" };
      const value = rk4(fwd, start.toNumber(), q5(spec.until).toNumber(), spec.previewSteps ?? 200);
      const ys = fwd.system ? value.y : [value.y];
      return { value, trust: ys.every((a) => a.every(Number.isFinite)) ? "good" : "unsure" };
    }, () => solveStages(pb, { ...spec, t0: 0, until: start.subtract(q5(spec.until)) }));
  }
  return new Refinement2(() => {
    if (!pb.floatF)
      return { value: null, trust: "unsure" };
    const value = rk4(pb, q5(spec.t0 ?? 0).toNumber(), q5(spec.until).toNumber(), spec.previewSteps ?? 200);
    const ys = pb.system ? value.y : [value.y];
    const finite = ys.every((a) => a.every(Number.isFinite));
    return { value, trust: finite ? "good" : "unsure" };
  }, () => solveStages(pb, spec));
}
function step(spec) {
  const pb = problem(spec);
  const t0 = q5(spec.t0 ?? 0);
  const h = q5(spec.step);
  const r = tryStep(pb, t0, h, pb.y0, { order: spec.order ?? 10, bits: spec.bits ?? DEFAULTS2.bits });
  if (!r)
    refuse5("no-enclosure", `no validated enclosure for a step of ${h} from t = ${t0}; try a smaller step`);
  return pb.system ? r : { ...r, model: r.models[0] };
}
var ode2 = { solve: solve3, step, ODESolution: ODESolution2 };

// ../shelf/analytic/src/scope.js
var NAMES = ["exp", "log", "log1p", "sqrt", "sin", "cos", "tan", "atan", "asin", "acos", "cbrt", "erf", "sinh", "cosh", "tanh"];
function bitsForDigits2(digits) {
  return Math.ceil(Number(digits) * 3.3219280948873626) + 8;
}
function createScope2(opts = {}) {
  const bits = opts.bits ?? (opts.digits !== undefined ? bitsForDigits2(opts.digits) : DEFAULTS2.bits);
  const order = opts.order ?? DEFAULTS2.order;
  const scope = {};
  for (const name of NAMES) {
    scope[name] = (x) => x instanceof TaylorModel2 ? exports_elementary[name](x) : enclose2[name](x, bits);
  }
  scope.pow = (x, a) => x instanceof TaylorModel2 ? power2(x, toQ3(a)) : refuse5("bad-operand", "pow(x, a) here is for Taylor models; use Core's pow for numbers");
  scope.model = (f, domain, o = {}) => {
    const x = TaylorModel2.x(Domain2(domain), { order: o.order ?? order, bits: o.bits ?? bits });
    const m = f(x);
    return m instanceof TaylorModel2 ? m : TaylorModel2.constant(x.domain, m, { order, bits });
  };
  scope.integral = (f, a, b, o = {}) => {
    const lo = toQ3(a);
    const hi = toQ3(b);
    const n = o.pieces ?? 4;
    const step = hi.subtract(lo).divide(new Rational(BigInt(n)));
    let acc = Iv.point(new Rational(0n));
    for (let i = 0;i < n; i++) {
      const p = lo.add(step.multiply(new Rational(BigInt(i))));
      const q = i === n - 1 ? hi : p.add(step);
      acc = acc.add(Iv.from(scope.model(f, [p, q], o).integral()));
    }
    return acc.toRationalInterval();
  };
  scope.range = (f, interval, o = {}) => {
    const v = Iv.from(interval);
    const n = o.pieces ?? 4;
    const step = v.width.divide(new Rational(BigInt(n)));
    let acc = null;
    for (let i = 0;i < n; i++) {
      const p = v.lo.add(step.multiply(new Rational(BigInt(i))));
      const q = i === n - 1 ? v.hi : p.add(step);
      const r = Iv.from(scope.model(f, [p, q], o).range());
      acc = acc ? acc.hull(r) : r;
    }
    return acc.toRationalInterval();
  };
  scope.pi = constants2.pi(bits);
  scope.e = constants2.e(bits);
  scope.TM = TaylorModel2;
  scope.Domain = Domain2;
  scope.series = (domain, spec) => series2(domain, { order, bits, ...spec });
  scope.fn = (expression, o) => fn2(expression, o);
  scope.d = (expression, o) => fn2(expression, o).derivative();
  scope.ode = { solve: (spec) => ode2.solve({ order, bits, ...spec }), step: (spec) => ode2.step({ order, bits, ...spec }) };
  Object.assign(scope, { zeros: zeros4, poles: poles2, extrema: extrema2, inflections: inflections2 });
  scope.AnalyticError = AnalyticError2;
  scope.bits = bits;
  return scope;
}
export { AnalyticError2, refuse5, ZERO3, ONE3, TWO3, HALF2, toQ3, lt, le, gt, ge, isZero2, roundDyadic, factorial3, Iv, trim, add3, sub3, scale, evaluate3, derivative, exp3, sin3, cos3, log3, atan3, sqrt5, reciprocal2, log1p2, tan3, sinh3, cosh3, tanh3, asin3, erf2, acos3, power2, cbrt2, DEFAULTS2, DomainClass2, Domain2, TaylorModel2, TM2, series2, bernoulli3, enclose2, constants2, num2, v2, op2, call2, toRational2, FUNCTIONS2, CONSTANTS2, parse3, toAst3, freeVariables2, constantRational, format2, erfFloat2, compileFloat3, floatEnv, modelOf2, simplify3, derivative2, encloseAst2, deg, isZeroPoly, mul3, divmod, monic, gcd6, squareFree4, rationalFunction, simplestBetween3, zeros4, poles2, extrema2, inflections2, Region2, where2, parsePiecewiseText2, PiecewiseFunction2, piecewise2, jet2, ScalarField2, field2, divergence2, curl2, jacobian3, lineIntegral2, surfaceIntegral2, quad1, signE, addE, decreasing, envAt, spread, upperEnv, positiveShape, rayContext, nodeAt, tailUpper, tailOf, evalParams, AnalyticFunction2, fn2, gaussLegendre3, ODESolution2, solve3, ode2, bitsForDigits2, createScope2 };

//# debugId=9959FBAB722DE8A564756E2164756E21
//# sourceMappingURL=chunk-jd3f32ev.js.map
