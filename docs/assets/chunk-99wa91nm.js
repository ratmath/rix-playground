import {
  __export,
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  enclose2,
  num2,
  v2,
  op2,
  call2,
  toRational2,
  parse3,
  erfFloat2,
  compileFloat3
} from "./chunk-jd3f32ev.js";

// ../shelf/graphics/src/interval.js
var exports_interval = {};
__export(exports_interval, {
  WHOLE: () => WHOLE,
  abs: () => abs,
  acos: () => acos,
  add: () => add,
  asin: () => asin,
  atan: () => atan,
  bitLength: () => bitLength,
  cbrt: () => cbrt,
  ceilDiv: () => ceilDiv,
  containsZero: () => containsZero,
  context: () => context,
  cos: () => cos,
  cosh: () => cosh,
  div: () => div,
  erf: () => erf,
  exp: () => exp,
  floorDiv: () => floorDiv,
  fromBounds: () => fromBounds,
  fromRational: () => fromRational2,
  hull: () => hull,
  intersect: () => intersect,
  isFinite: () => isFinite,
  isqrt: () => isqrt,
  log: () => log,
  log1p: () => log1p,
  max: () => max,
  min: () => min,
  mul: () => mul,
  neg: () => neg,
  piInterval: () => piInterval,
  powInt: () => powInt,
  powOddRoot: () => powOddRoot,
  powPos: () => powPos,
  recip: () => recip,
  resetClipped: () => resetClipped,
  sin: () => sin,
  sinh: () => sinh,
  special: () => special,
  sqr: () => sqr,
  sqrt: () => sqrt,
  sub: () => sub,
  tan: () => tan,
  tanh: () => tanh,
  toFraction: () => toFraction,
  toNumber: () => toNumber,
  wasClipped: () => wasClipped,
  width: () => width
});
var NEG = -Infinity;
var POS = Infinity;
var isFinite = (v) => typeof v === "bigint";
function floorDiv(a, b) {
  if (b < 0n) {
    a = -a;
    b = -b;
  }
  const q = a / b;
  return a < 0n && q * b !== a ? q - 1n : q;
}
function ceilDiv(a, b) {
  if (b < 0n) {
    a = -a;
    b = -b;
  }
  const q = a / b;
  return a > 0n && q * b !== a ? q + 1n : q;
}
function bitLength(n) {
  if (n < 0n)
    n = -n;
  return n === 0n ? 0 : n.toString(2).length;
}
function isqrt(n) {
  if (n < 0n)
    throw new RangeError("isqrt of a negative number");
  if (n < 2n)
    return n;
  let x = 1n << BigInt((bitLength(n) >> 1) + 1);
  for (;; ) {
    const y = x + n / x >> 1n;
    if (y >= x)
      return x;
    x = y;
  }
}
var contexts = new Map;
function context(k) {
  k = Math.max(8, Math.min(4000, Math.ceil(k)));
  let ctx = contexts.get(k);
  if (!ctx) {
    ctx = { k, K: BigInt(k), one: 1n << BigInt(k), cache: new Map };
    contexts.set(k, ctx);
  }
  return ctx;
}
var WHOLE = Object.freeze({ lo: NEG, hi: POS });
var clipped = false;
function resetClipped() {
  clipped = false;
}
function wasClipped() {
  return clipped;
}
function fromRational2(ctx, n, d = 1n) {
  n = BigInt(n);
  d = BigInt(d);
  const s = n << ctx.K;
  return { lo: floorDiv(s, d), hi: ceilDiv(s, d) };
}
function fromBounds(ctx, loN, loD, hiN, hiD) {
  return { lo: floorDiv(BigInt(loN) << ctx.K, BigInt(loD)), hi: ceilDiv(BigInt(hiN) << ctx.K, BigInt(hiD)) };
}
function width(iv) {
  if (!isFinite(iv.lo) || !isFinite(iv.hi))
    return POS;
  return iv.hi - iv.lo;
}
function hull(a, b) {
  if (!a)
    return b;
  if (!b)
    return a;
  return { lo: a.lo < b.lo ? a.lo : b.lo, hi: a.hi > b.hi ? a.hi : b.hi };
}
function intersect(a, b) {
  if (!a || !b)
    return null;
  const lo = a.lo > b.lo ? a.lo : b.lo;
  const hi = a.hi < b.hi ? a.hi : b.hi;
  return lo > hi ? null : { lo, hi };
}
function containsZero(iv) {
  return iv.lo <= 0n && iv.hi >= 0n;
}
function addE(a, b) {
  if (isFinite(a) && isFinite(b))
    return a + b;
  if (!isFinite(a))
    return a;
  return b;
}
function sgn(v) {
  return v > 0n ? 1 : v < 0n ? -1 : 0;
}
function mulE(ctx, a, b, dir) {
  if (a === 0n || b === 0n)
    return 0n;
  if (!isFinite(a) || !isFinite(b))
    return sgn(a) * sgn(b) > 0 ? POS : NEG;
  const p = a * b;
  return dir < 0 ? p >> ctx.K : -(-p >> ctx.K);
}
function add(ctx, a, b) {
  if (!a || !b)
    return null;
  return { lo: addE(a.lo, b.lo), hi: addE(a.hi, b.hi) };
}
function neg(ctx, a) {
  if (!a)
    return null;
  return { lo: isFinite(a.hi) ? -a.hi : -a.hi, hi: isFinite(a.lo) ? -a.lo : -a.lo };
}
function sub(ctx, a, b) {
  return add(ctx, a, neg(ctx, b));
}
function mul(ctx, a, b) {
  if (!a || !b)
    return null;
  const c = [a.lo, a.hi];
  const d = [b.lo, b.hi];
  let lo = POS;
  let hi = NEG;
  for (const x of c) {
    for (const y of d) {
      const l = mulE(ctx, x, y, -1);
      const h = mulE(ctx, x, y, 1);
      if (l < lo)
        lo = l;
      if (h > hi)
        hi = h;
    }
  }
  return { lo, hi };
}
function sqr(ctx, a) {
  return powInt(ctx, a, 2);
}
function recipPos(ctx, lo, hi) {
  const one2 = ctx.one * ctx.one;
  return {
    lo: isFinite(hi) ? floorDiv(one2, hi) : 0n,
    hi: isFinite(lo) ? ceilDiv(one2, lo) : 0n
  };
}
function recip(ctx, a) {
  if (!a)
    return null;
  if (a.lo > 0n)
    return recipPos(ctx, a.lo, a.hi);
  if (a.hi < 0n)
    return neg(ctx, recipPos(ctx, -a.hi, isFinite(a.lo) ? -a.lo : POS));
  clipped = true;
  if (a.lo === 0n && a.hi === 0n)
    return null;
  if (a.lo === 0n)
    return { lo: isFinite(a.hi) ? floorDiv(ctx.one * ctx.one, a.hi) : 0n, hi: POS };
  if (a.hi === 0n)
    return { lo: NEG, hi: isFinite(a.lo) ? ceilDiv(ctx.one * ctx.one, a.lo) : 0n };
  return WHOLE;
}
function div(ctx, a, b) {
  if (!a || !b)
    return null;
  return mul(ctx, a, recip(ctx, b));
}
function powE(ctx, v, n, dir) {
  if (!isFinite(v))
    return n % 2 === 0 ? POS : v;
  const p = v ** BigInt(n);
  const shift = ctx.K * BigInt(n - 1);
  return dir < 0 ? p >> shift : -(-p >> shift);
}
function powInt(ctx, a, n) {
  if (!a)
    return null;
  if (n === 0)
    return { lo: ctx.one, hi: ctx.one };
  if (n < 0)
    return recip(ctx, powInt(ctx, a, -n));
  if (n === 1)
    return a;
  if (n % 2 === 1)
    return { lo: powE(ctx, a.lo, n, -1), hi: powE(ctx, a.hi, n, 1) };
  if (a.lo >= 0n)
    return { lo: powE(ctx, a.lo, n, -1), hi: powE(ctx, a.hi, n, 1) };
  if (a.hi <= 0n)
    return { lo: powE(ctx, a.hi, n, -1), hi: powE(ctx, a.lo, n, 1) };
  const m = -a.lo > a.hi ? a.lo : a.hi;
  return { lo: 0n, hi: powE(ctx, m, n, 1) };
}
function abs(ctx, a) {
  if (!a)
    return null;
  if (a.lo >= 0n)
    return a;
  if (a.hi <= 0n)
    return neg(ctx, a);
  return { lo: 0n, hi: -a.lo > a.hi ? -a.lo : a.hi };
}
function min(ctx, a, b) {
  if (!a || !b)
    return null;
  return { lo: a.lo < b.lo ? a.lo : b.lo, hi: a.hi < b.hi ? a.hi : b.hi };
}
function max(ctx, a, b) {
  if (!a || !b)
    return null;
  return { lo: a.lo > b.lo ? a.lo : b.lo, hi: a.hi > b.hi ? a.hi : b.hi };
}
function sqrt(ctx, a) {
  if (a && a.lo < 0n)
    clipped = true;
  if (!a || a.hi < 0n)
    return null;
  const lo = a.lo > 0n ? isqrt(a.lo << ctx.K) : 0n;
  let hi;
  if (!isFinite(a.hi))
    hi = POS;
  else {
    const s = a.hi << ctx.K;
    const r = isqrt(s);
    hi = r * r === s ? r : r + 1n;
  }
  return { lo, hi };
}
function guard(ctx, extra = 24) {
  return context(ctx.k + extra);
}
function rescale(from, to, iv) {
  if (!iv)
    return null;
  const s = from.K - to.K;
  return {
    lo: isFinite(iv.lo) ? iv.lo >> s : iv.lo,
    hi: isFinite(iv.hi) ? -(-iv.hi >> s) : iv.hi
  };
}
function lift(from, to, iv) {
  if (!iv)
    return null;
  const s = to.K - from.K;
  return { lo: isFinite(iv.lo) ? iv.lo << s : iv.lo, hi: isFinite(iv.hi) ? iv.hi << s : iv.hi };
}
function atanInv(g, n) {
  let sum = 0n;
  let errUlps = 1n;
  const n2 = n * n;
  let j = 0n;
  let denom = n;
  for (;; ) {
    const term = g.one / ((2n * j + 1n) * denom);
    if (term === 0n)
      break;
    sum += j % 2n === 0n ? term : -term;
    errUlps += 1n;
    j += 1n;
    denom *= n2;
  }
  return { lo: sum - errUlps - 1n, hi: sum + errUlps + 1n };
}
function piInterval(ctx) {
  let v = ctx.cache.get("pi");
  if (v)
    return v;
  const g = guard(ctx, 16);
  const a = atanInv(g, 5n);
  const b = atanInv(g, 239n);
  const lo = 16n * a.lo - 4n * b.hi;
  const hi = 16n * a.hi - 4n * b.lo;
  v = rescale(g, ctx, { lo, hi });
  ctx.cache.set("pi", v);
  return v;
}
function twoAtanh(g, tn, td) {
  let sum = 0n;
  let errUlps = 1n;
  let num = tn;
  let den = td;
  const tn2 = tn * tn;
  const td2 = td * td;
  for (let j = 0n;; j++) {
    const term = g.one * num / (den * (2n * j + 1n));
    if (term === 0n)
      break;
    sum += term;
    errUlps += 1n;
    num *= tn2;
    den *= td2;
    if (j > 100000n)
      break;
  }
  return { lo: 2n * sum - 2n * errUlps, hi: 2n * (sum + errUlps + 2n) };
}
function ln2(ctx) {
  let v = ctx.cache.get("ln2");
  if (v)
    return v;
  v = twoAtanh(ctx, 1n, 3n);
  ctx.cache.set("ln2", v);
  return v;
}
function logPoint(g, m) {
  const bl = bitLength(m);
  const e = BigInt(bl - 1 - g.k);
  const fd = 1n << BigInt(bl - 1);
  const t = twoAtanh(g, m - fd, m + fd);
  const l2 = ln2(g);
  const eLo = e >= 0n ? e * l2.lo : e * l2.hi;
  const eHi = e >= 0n ? e * l2.hi : e * l2.lo;
  return { lo: t.lo + eLo, hi: t.hi + eHi };
}
function log(ctx, a) {
  if (a && a.lo <= 0n)
    clipped = true;
  if (!a || a.hi <= 0n)
    return null;
  const g = guard(ctx);
  const up = lift(ctx, g, a);
  const lo = up.lo > 0n ? logPoint(g, up.lo).lo : NEG;
  const hi = isFinite(up.hi) ? logPoint(g, up.hi).hi : POS;
  return rescale(g, ctx, { lo, hi });
}
function expPoint(g, m) {
  const limit = 2000n * g.one;
  if (m > limit)
    return { lo: g.one << 1000n, hi: POS };
  if (m < -limit)
    return { lo: 0n, hi: 1n };
  let s = 0n;
  const half = g.one >> 1n;
  let am = m < 0n ? -m : m;
  while (am > half) {
    am >>= 1n;
    s += 1n;
  }
  const denShift = g.K + s;
  let sum = 0n;
  let errUlps = 1n;
  let num = 1n;
  let fact = 1n;
  let shift = 0n;
  for (let j = 0n;; j++) {
    if (j > 0n) {
      num *= m;
      fact *= j;
      shift += denShift;
    }
    const full = num << g.K >> shift;
    const term = full / fact;
    if (term === 0n && j > 2n)
      break;
    sum += term;
    errUlps += 2n;
    if (j > 4000n)
      break;
  }
  let lo = sum - errUlps - 2n;
  let hi = sum + errUlps + 2n;
  if (lo < 0n)
    lo = 0n;
  for (let i = 0n;i < s; i++) {
    lo = lo * lo >> g.K;
    hi = -(-(hi * hi) >> g.K);
  }
  return { lo, hi };
}
function exp(ctx, a) {
  if (!a)
    return null;
  const mag = Math.max(bitLengthOf(a.lo), bitLengthOf(a.hi)) - ctx.k;
  const g = guard(ctx, 24 + Math.max(0, mag) * 2);
  const up = lift(ctx, g, a);
  const lo = isFinite(up.lo) ? expPoint(g, up.lo).lo : 0n;
  const hi = isFinite(up.hi) ? expPoint(g, up.hi).hi : POS;
  return rescale(g, ctx, { lo, hi });
}
function bitLengthOf(v) {
  return isFinite(v) ? bitLength(v) : 0;
}
function sinCosSmall(g, t, which) {
  const mid = t.lo + t.hi >> 1n;
  const rad = t.hi - mid + 1n;
  let sum = 0n;
  let errUlps = 1n;
  let term = which === "sin" ? mid : g.one;
  let j = which === "sin" ? 1n : 0n;
  const m2 = mid * mid;
  for (let i = 0n;; i++) {
    if (term === 0n)
      break;
    sum += i % 2n === 0n ? term : -term;
    errUlps += 1n;
    term = term * m2 / (g.one * g.one * (j + 1n) * (j + 2n));
    j += 2n;
    if (i > 2000n)
      break;
  }
  return { lo: sum - errUlps - 1n - rad, hi: sum + errUlps + 1n + rad };
}
function sinNarrow(g, x) {
  const pi = piInterval(g);
  const xf = Number(x.lo >> (g.K > 40n ? g.K - 40n : 0n)) / 2 ** Math.min(g.k, 40);
  const q = BigInt(Math.round(xf / (Math.PI / 2)));
  const qpLo = q >= 0n ? q * pi.lo : q * pi.hi;
  const qpHi = q >= 0n ? q * pi.hi : q * pi.lo;
  const t = { lo: x.lo - ceilDiv(qpHi, 2n), hi: x.hi - floorDiv(qpLo, 2n) };
  const r = (q % 4n + 4n) % 4n;
  if (r === 0n)
    return sinCosSmall(g, t, "sin");
  if (r === 1n)
    return sinCosSmall(g, t, "cos");
  const v = sinCosSmall(g, t, r === 2n ? "sin" : "cos");
  return { lo: -v.hi, hi: -v.lo };
}
function clampUnit(g, iv) {
  return {
    lo: iv.lo < -g.one ? -g.one : iv.lo,
    hi: iv.hi > g.one ? g.one : iv.hi
  };
}
function sin(ctx, a) {
  return sinShift(ctx, a, 0);
}
function cos(ctx, a) {
  return sinShift(ctx, a, 1);
}
function sinShift(ctx, a, quarter) {
  if (!a)
    return null;
  if (!isFinite(a.lo) || !isFinite(a.hi))
    return { lo: -ctx.one, hi: ctx.one };
  if (a.hi - a.lo >= 7n * ctx.one)
    return { lo: -ctx.one, hi: ctx.one };
  const g = guard(ctx);
  const pi = piInterval(g);
  let x = lift(ctx, g, a);
  if (quarter) {
    x = { lo: x.lo + (pi.lo >> 1n), hi: x.hi + ceilDiv(pi.hi, 2n) };
  }
  const lo = sinNarrow(g, { lo: x.lo, hi: x.lo });
  const hi = sinNarrow(g, { lo: x.hi, hi: x.hi });
  let res = hull(lo, hi);
  const scale = 2 ** g.k;
  const xl = Number(x.lo) / scale;
  const xh = Number(x.hi) / scale;
  const j0 = Math.floor((xl - Math.PI / 2) / Math.PI) - 1;
  const j1 = Math.ceil((xh - Math.PI / 2) / Math.PI) + 1;
  for (let j = j0;j <= j1; j++) {
    const J = BigInt(2 * j + 1);
    const cLo = J >= 0n ? floorDiv(J * pi.lo, 2n) : floorDiv(J * pi.hi, 2n);
    const cHi = J >= 0n ? ceilDiv(J * pi.hi, 2n) : ceilDiv(J * pi.lo, 2n);
    if (cHi < x.lo || cLo > x.hi)
      continue;
    const v = j % 2 === 0 ? g.one : -g.one;
    res = hull(res, { lo: v, hi: v });
  }
  return rescale(g, ctx, clampUnit(g, res));
}
function powPos(ctx, a, c) {
  if (a && a.lo < 0n)
    clipped = true;
  if (!a || !c || a.hi < 0n)
    return null;
  const at = (m) => exp(ctx, mul(ctx, c, log(ctx, { lo: m, hi: m })));
  const lo = a.lo > 0n ? at(a.lo).lo : 0n;
  const hi = !isFinite(a.hi) ? POS : a.hi === 0n ? 0n : at(a.hi).hi;
  return { lo, hi };
}
function tan(ctx, a) {
  return div(ctx, sin(ctx, a), cos(ctx, a));
}
function pointOf(ctx, name, m) {
  const key = `${name}:${m}`;
  let r = ctx.cache.get(key);
  if (!r) {
    const iv = enclose2[name](new Rational(m, ctx.one), ctx.k + 8);
    r = { lo: floorDiv(iv.low.numerator << ctx.K, iv.low.denominator), hi: ceilDiv(iv.high.numerator << ctx.K, iv.high.denominator) };
    if (ctx.cache.size > 20000)
      ctx.cache.clear();
    ctx.cache.set(key, r);
  }
  return r;
}
function special(ctx, name, a, order = 0) {
  if (!a)
    return null;
  if (!isFinite(a.lo) || !isFinite(a.hi))
    return WHOLE;
  const key = `${name}${order}:${a.lo}:${a.hi}`;
  let r = ctx.cache.get(key);
  if (r)
    return r;
  try {
    const X = a.lo === a.hi ? new Rational(a.lo, ctx.one) : new RationalInterval(new Rational(a.lo, ctx.one), new Rational(a.hi, ctx.one));
    const bits = ctx.k + 8;
    const iv = name === "besselJ" ? enclose2.besselJ(order, X, bits) : name === "trigamma" ? enclose2.polygamma(1, X, bits) : enclose2[name](X, bits);
    r = { lo: floorDiv(iv.low.numerator << ctx.K, iv.low.denominator), hi: ceilDiv(iv.high.numerator << ctx.K, iv.high.denominator) };
  } catch (e) {
    if (e?.name !== "AnalyticError")
      throw e;
    r = WHOLE;
  }
  if (ctx.cache.size > 20000)
    ctx.cache.clear();
  ctx.cache.set(key, r);
  return r;
}
function increasing(name, atNeg, atPos) {
  return (ctx, a) => {
    if (!a)
      return null;
    const lo = isFinite(a.lo) ? pointOf(ctx, name, a.lo).lo : atNeg(ctx);
    const hi = isFinite(a.hi) ? pointOf(ctx, name, a.hi).hi : atPos(ctx);
    return { lo, hi };
  };
}
var halfPi = (ctx, sign) => {
  const pi = piInterval(ctx);
  return sign < 0 ? floorDiv(-pi.hi, 2n) : ceilDiv(pi.hi, 2n);
};
var atan = increasing("atan", (c) => halfPi(c, -1), (c) => halfPi(c, 1));
var sinh = increasing("sinh", () => NEG, () => POS);
var tanh = increasing("tanh", (c) => -c.one, (c) => c.one);
var cbrt = increasing("cbrt", () => NEG, () => POS);
var erf = increasing("erf", (c) => -c.one, (c) => c.one);
function unitDomain(ctx, a) {
  if (!a)
    return null;
  if (a.lo < -ctx.one || a.hi > ctx.one)
    clipped = true;
  if (a.hi < -ctx.one || a.lo > ctx.one)
    return null;
  return { lo: a.lo < -ctx.one ? -ctx.one : a.lo, hi: a.hi > ctx.one ? ctx.one : a.hi };
}
function asin(ctx, a) {
  const d = unitDomain(ctx, a);
  return d && { lo: pointOf(ctx, "asin", d.lo).lo, hi: pointOf(ctx, "asin", d.hi).hi };
}
function acos(ctx, a) {
  const d = unitDomain(ctx, a);
  return d && { lo: pointOf(ctx, "acos", d.hi).lo, hi: pointOf(ctx, "acos", d.lo).hi };
}
function cosh(ctx, a) {
  const m = abs(ctx, a);
  if (!m)
    return null;
  return { lo: pointOf(ctx, "cosh", m.lo).lo, hi: isFinite(m.hi) ? pointOf(ctx, "cosh", m.hi).hi : POS };
}
function log1p(ctx, a) {
  if (!a)
    return null;
  return log(ctx, add(ctx, a, { lo: ctx.one, hi: ctx.one }));
}
function powOddRoot(ctx, a, p, q) {
  if (!a)
    return null;
  const root = (m, dir) => {
    if (!isFinite(m))
      return m;
    if (m === 0n)
      return 0n;
    if (q === 3)
      return dir < 0 ? pointOf(ctx, "cbrt", m).lo : pointOf(ctx, "cbrt", m).hi;
    const pos = m > 0n ? m : -m;
    const e = fromRational2(ctx, 1n, BigInt(q));
    const r = exp(ctx, mul(ctx, e, log(ctx, { lo: pos, hi: pos })));
    return m > 0n ? dir < 0 ? r.lo : r.hi : dir < 0 ? -r.hi : -r.lo;
  };
  return powInt(ctx, { lo: root(a.lo, -1), hi: root(a.hi, 1) }, p);
}
function toNumber(ctx, v) {
  if (!isFinite(v))
    return v;
  const shift = ctx.k > 52 ? BigInt(ctx.k - 52) : 0n;
  return Number(v >> shift) / 2 ** (ctx.k - Number(shift));
}
function toFraction(ctx, v) {
  return [v, ctx.one];
}

// ../shelf/graphics/src/expr.js
function toAst2(f) {
  if (typeof f === "string")
    return parse3(f);
  if (f && typeof f === "object" && f.ast && typeof f.ast === "object" && typeof f.ast.type === "string")
    return f.ast;
  return f;
}
var SPECIAL = new Set(["gamma", "lgamma", "digamma", "trigamma", "besselJ", "Si", "fresnelS", "fresnelC"]);
var specialFloat = new Map;
function floatSpecial(name, order) {
  const key = `${name}:${order}`;
  if (!specialFloat.has(key)) {
    const f = compileFloat3(name === "besselJ" ? call2("besselJ", num2(order), v2("u")) : call2(name, v2("u")));
    specialFloat.set(key, (u) => f({ u }));
  }
  return specialFloat.get(key);
}
var EXACT_CALLS = new Set(["abs", "min", "max"]);
function oddRootExponent(ast) {
  const c = constValue(ast);
  if (!c || c.denominator === 1n || c.denominator % 2n === 0n)
    return null;
  if (c.denominator > 99n || c.numerator > 4096n || c.numerator < -4096n)
    return null;
  return { p: Number(c.numerator), q: Number(c.denominator) };
}
function isRationalOnly2(ast) {
  switch (ast.type) {
    case "num":
    case "var":
      return true;
    case "const":
    case "call":
      return ast.type === "call" && EXACT_CALLS.has(ast.name) ? ast.args.every(isRationalOnly2) : false;
    case "op":
      if (ast.op === "^")
        return integerExponent(ast.args[1]) !== null && isRationalOnly2(ast.args[0]);
      return ast.args.every(isRationalOnly2);
  }
  return false;
}
function constValue(ast) {
  switch (ast.type) {
    case "num":
      return ast.value;
    case "op": {
      const vals = ast.args.map(constValue);
      if (vals.some((x) => x === null))
        return null;
      const [a, b] = vals;
      switch (ast.op) {
        case "+":
          return a.add(b);
        case "-":
          return a.subtract(b);
        case "*":
          return a.multiply(b);
        case "/":
          return b.numerator === 0n ? null : a.divide(b);
        case "neg":
          return a.negate();
        case "^": {
          if (b.denominator !== 1n || b.numerator > 4096n || b.numerator < -4096n)
            return null;
          if (a.numerator === 0n && b.numerator <= 0n)
            return null;
          return a.pow(Number(b.numerator));
        }
      }
    }
  }
  return null;
}
function integerExponent(ast) {
  const c = constValue(ast);
  if (c && c.denominator === 1n && c.numerator >= -4096n && c.numerator <= 4096n)
    return Number(c.numerator);
  return null;
}
function compileFloat2(ast, variable = "x") {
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
      case "var":
        if (n.name === variable)
          return (x) => x;
        return (x, p) => p[n.name];
      case "op": {
        const [a, b] = n.args.map(go);
        switch (n.op) {
          case "+":
            return (x, p) => a(x, p) + b(x, p);
          case "-":
            return (x, p) => a(x, p) - b(x, p);
          case "*":
            return (x, p) => a(x, p) * b(x, p);
          case "/":
            return (x, p) => a(x, p) / b(x, p);
          case "neg":
            return (x, p) => -a(x, p);
          case "^": {
            const k = integerExponent(n.args[1]);
            if (k === 2)
              return (x, p) => {
                const t = a(x, p);
                return t * t;
              };
            if (k !== null)
              return (x, p) => a(x, p) ** k;
            const r = oddRootExponent(n.args[1]);
            if (r) {
              return (x, p) => {
                const t = a(x, p);
                const root = t < 0 ? -Math.pow(-t, 1 / r.q) : Math.pow(t, 1 / r.q);
                return root ** r.p;
              };
            }
            return (x, p) => Math.pow(a(x, p), b(x, p));
          }
        }
        break;
      }
      case "call": {
        const args = n.args.map(go);
        const [a, b] = args;
        const f = {
          sin: Math.sin,
          cos: Math.cos,
          tan: Math.tan,
          exp: Math.exp,
          ln: Math.log,
          log: Math.log,
          sqrt: Math.sqrt,
          abs: Math.abs,
          atan: Math.atan,
          asin: Math.asin,
          acos: Math.acos,
          sinh: Math.sinh,
          cosh: Math.cosh,
          tanh: Math.tanh,
          log1p: Math.log1p,
          cbrt: Math.cbrt,
          erf: erfFloat2
        }[n.name];
        if (f)
          return (x, p) => f(a(x, p));
        if (SPECIAL.has(n.name)) {
          const order = n.name === "besselJ" ? Number(n.args[0].value.numerator) : 0;
          const g = floatSpecial(n.name, order);
          const arg = n.name === "besselJ" ? b : a;
          return (x, p) => g(arg(x, p));
        }
        if (n.name === "min")
          return (x, p) => Math.min(a(x, p), b(x, p));
        if (n.name === "max")
          return (x, p) => Math.max(a(x, p), b(x, p));
        break;
      }
    }
    throw new Error(`cannot compile ${n.type} ${n.op ?? n.name ?? ""}`);
  };
  return go(ast);
}
function compileInterval2(ast, variable = "x") {
  const go = (n) => {
    switch (n.type) {
      case "num": {
        const { numerator, denominator } = n.value;
        const cache = new Map;
        return (ctx) => {
          let iv = cache.get(ctx.k);
          if (!iv)
            cache.set(ctx.k, iv = fromRational2(ctx, numerator, denominator));
          return iv;
        };
      }
      case "const":
        if (n.name === "pi")
          return (ctx) => piInterval(ctx);
        return (ctx) => exp(ctx, { lo: ctx.one, hi: ctx.one });
      case "var":
        if (n.name === variable)
          return (ctx, X) => X;
        return (ctx, X, P) => {
          const iv = P[n.name];
          if (!iv)
            throw new ReferenceError(`no value for ${n.name}`);
          return iv;
        };
      case "op": {
        const [a, b] = n.args.map(go);
        switch (n.op) {
          case "+":
            return (c, X, P) => add(c, a(c, X, P), b(c, X, P));
          case "-":
            return (c, X, P) => sub(c, a(c, X, P), b(c, X, P));
          case "*":
            return (c, X, P) => mul(c, a(c, X, P), b(c, X, P));
          case "/":
            return (c, X, P) => div(c, a(c, X, P), b(c, X, P));
          case "neg":
            return (c, X, P) => neg(c, a(c, X, P));
          case "^": {
            const k = integerExponent(n.args[1]);
            if (k !== null)
              return (c, X, P) => powInt(c, a(c, X, P), k);
            const r = oddRootExponent(n.args[1]);
            if (r)
              return (c, X, P) => powOddRoot(c, a(c, X, P), r.p, r.q);
            const cv = constValue(n.args[1]);
            if (cv !== null) {
              if (cv.numerator > 0n)
                return (c, X, P) => powPos(c, a(c, X, P), b(c, X, P));
              return (c, X, P) => recip(c, powPos(c, a(c, X, P), neg(c, b(c, X, P))));
            }
            return (c, X, P) => exp(c, mul(c, b(c, X, P), log(c, a(c, X, P))));
          }
        }
        break;
      }
      case "call": {
        const args = n.args.map(go);
        const [a, b] = args;
        const f = {
          sin,
          cos,
          tan,
          exp,
          ln: log,
          log,
          sqrt,
          abs,
          atan,
          asin,
          acos,
          sinh,
          cosh,
          tanh,
          log1p,
          cbrt,
          erf
        }[n.name];
        if (f)
          return (c, X, P) => f(c, a(c, X, P));
        if (SPECIAL.has(n.name)) {
          const order = n.name === "besselJ" ? Number(n.args[0].value.numerator) : 0;
          const arg = n.name === "besselJ" ? b : a;
          return (c, X, P) => special(c, n.name, arg(c, X, P), order);
        }
        if (n.name === "min")
          return (c, X, P) => min(c, a(c, X, P), b(c, X, P));
        if (n.name === "max")
          return (c, X, P) => max(c, a(c, X, P), b(c, X, P));
        break;
      }
    }
    throw new Error(`cannot compile ${n.type} ${n.op ?? n.name ?? ""}`);
  };
  return go(ast);
}
var UNDEFINED = null;
function compileExact2(ast, variable = "x") {
  if (!isRationalOnly2(ast))
    return;
  const go = (n) => {
    switch (n.type) {
      case "num":
        return () => n.value;
      case "var":
        if (n.name === variable)
          return (x) => x;
        return (x, p) => p[n.name];
      case "op": {
        const [a, b] = n.args.map(go);
        const lift2 = (f) => (x, p) => {
          const u = a(x, p);
          if (u === UNDEFINED)
            return UNDEFINED;
          const w = b(x, p);
          if (w === UNDEFINED)
            return UNDEFINED;
          return f(u, w);
        };
        switch (n.op) {
          case "+":
            return lift2((u, w) => u.add(w));
          case "-":
            return lift2((u, w) => u.subtract(w));
          case "*":
            return lift2((u, w) => u.multiply(w));
          case "/":
            return lift2((u, w) => w.numerator === 0n ? UNDEFINED : u.divide(w));
          case "neg":
            return (x, p) => {
              const u = a(x, p);
              return u === UNDEFINED ? u : u.negate();
            };
          case "^": {
            const k = integerExponent(n.args[1]);
            return (x, p) => {
              const u = a(x, p);
              if (u === UNDEFINED)
                return u;
              if (k < 0 && u.numerator === 0n)
                return UNDEFINED;
              if (k === 0 && u.numerator === 0n)
                return UNDEFINED;
              return u.pow(k);
            };
          }
        }
        break;
      }
      case "call": {
        const [a, b] = n.args.map(go);
        if (n.name === "abs")
          return (x, p) => {
            const u = a(x, p);
            return u === UNDEFINED ? u : u.abs();
          };
        const pick = n.name === "min" ? (u, w) => u.lessThan(w) ? u : w : (u, w) => u.greaterThan(w) ? u : w;
        return (x, p) => {
          const u = a(x, p);
          const w = b(x, p);
          if (u === UNDEFINED || w === UNDEFINED)
            return UNDEFINED;
          return pick(u, w);
        };
      }
    }
    throw new Error(`cannot compile ${n.type}`);
  };
  return go(ast);
}
function paramsToRational(params = {}) {
  const out = {};
  for (const [k, val] of Object.entries(params))
    out[k] = toRational2(val);
  return out;
}
function paramsToFloat(rparams) {
  const out = {};
  for (const [k, val] of Object.entries(rparams))
    out[k] = val.toNumber();
  return out;
}
function paramsToIntervals2(ctx, rparams) {
  const out = {};
  for (const [k, val] of Object.entries(rparams))
    out[k] = fromRational2(ctx, val.numerator, val.denominator);
  return out;
}
function logScale2(f, { x = false, y = false, variable = "x" } = {}) {
  let ast = typeof f === "string" ? parse3(f) : f;
  if (x) {
    const sub = (n) => n.type === "var" && n.name === variable ? op2("^", num2(10), v2(variable)) : n.args ? { ...n, args: n.args.map(sub) } : n;
    ast = sub(ast);
  }
  if (y)
    ast = op2("/", call2("log", ast), call2("log", num2(10)));
  return ast;
}
// ../shelf/graphics/src/viewport.js
function viewport2({ x, y, width, height }) {
  const [xmin, xmax] = x.map(toRational2);
  const [ymin, ymax] = y.map(toRational2);
  if (!xmin.lessThan(xmax) || !ymin.lessThan(ymax))
    throw new RangeError("viewport needs min < max on both axes");
  if (!(Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0)) {
    throw new RangeError("viewport width and height must be positive integers");
  }
  const dx = xmax.subtract(xmin).divide(new Rational(width));
  const dy = ymax.subtract(ymin).divide(new Rational(height));
  const vp = { xmin, xmax, ymin, ymax, width, height, dx, dy };
  vp.f = {
    xmin: xmin.toNumber(),
    xmax: xmax.toNumber(),
    ymin: ymin.toNumber(),
    ymax: ymax.toNumber()
  };
  vp.f.dx = (vp.f.xmax - vp.f.xmin) / width;
  vp.f.dy = (vp.f.ymax - vp.f.ymin) / height;
  return Object.freeze(vp);
}
function precisionFor2(vp, extraBits = 12) {
  const small = vp.dx.lessThan(vp.dy) ? vp.dx : vp.dy;
  const bits = bitLength(small.denominator) - bitLength(small.numerator) + 1;
  return Math.max(16, bits + extraBits);
}
function columnInterval(ctx, vp, i) {
  const a = vp.xmin.add(vp.dx.multiply(new Rational(i)));
  const b = vp.xmin.add(vp.dx.multiply(new Rational(i + 1)));
  return {
    lo: floorDiv(a.numerator << ctx.K, a.denominator),
    hi: ceilDiv(b.numerator << ctx.K, b.denominator)
  };
}
function columnRationals2(vp, i) {
  return [vp.xmin.add(vp.dx.multiply(new Rational(i))), vp.xmin.add(vp.dx.multiply(new Rational(i + 1)))];
}
function rowSpan(ctx, vp, iv) {
  if (!iv)
    return null;
  const H = vp.height;
  const span = vp.ymax.subtract(vp.ymin);
  const rowOf = (Y) => {
    if (Y === Infinity)
      return -1;
    if (Y === -Infinity)
      return H;
    const a = vp.ymax.numerator;
    const b = vp.ymax.denominator;
    const c = span.numerator;
    const d = span.denominator;
    const num = (a * ctx.one - Y * b) * BigInt(H) * d;
    const den = b * c * ctx.one;
    const r = floorDiv(num, den);
    if (r < -1n)
      return -1;
    if (r > BigInt(H))
      return H;
    return Number(r);
  };
  let top = rowOf(iv.hi);
  let bot = rowOf(iv.lo);
  if (bot < 0 || top >= H)
    return null;
  if (top < 0)
    top = 0;
  if (bot >= H)
    bot = H - 1;
  return [top, bot];
}
function toPixelX(vp, x) {
  return (x - vp.f.xmin) / (vp.f.xmax - vp.f.xmin) * vp.width;
}
function toPixelY(vp, y) {
  return (vp.f.ymax - y) / (vp.f.ymax - vp.f.ymin) * vp.height;
}
// ../shelf/graphics/src/surd.js
var ZERO = new Rational(0n);
var sgn2 = (r) => r.numerator > 0n ? 1 : r.numerator < 0n ? -1 : 0;
var ONE = new Rational(1n);
var SMALL_PRIMES = (() => {
  const out = [];
  for (let n = 2;n < 1000; n++)
    if (out.every((p) => n % p !== 0))
      out.push(n);
  return out.map(BigInt);
})();
function squareFree2(n) {
  if (n <= 0n)
    throw new RangeError("squareFree needs a positive integer");
  let s = 1n;
  let d = n;
  for (const p of SMALL_PRIMES) {
    const pp = p * p;
    if (pp > d)
      break;
    while (d % pp === 0n) {
      d /= pp;
      s *= p;
    }
  }
  const r = isqrt(d);
  if (r * r === d) {
    s *= r;
    d = 1n;
  }
  return [s, d];
}
function rat(x) {
  if (x instanceof Rational)
    return x;
  if (x instanceof Surd2) {
    if (!x.isRational)
      throw new TypeError(`${x} is not rational`);
    return x.a;
  }
  return toRational2(x);
}

class Surd2 {
  constructor(a, b = ZERO, d = 1n) {
    a = rat(a);
    b = rat(b);
    d = BigInt(d);
    if (d < 0n)
      throw new RangeError("Surd needs d >= 0 (complex values are not supported)");
    if (d === 0n || b.numerator === 0n) {
      b = ZERO;
      d = 1n;
    } else if (d !== 1n) {
      const [s, f] = squareFree2(d);
      if (s !== 1n)
        b = b.multiply(new Rational(s));
      d = f;
    }
    if (d === 1n && b.numerator !== 0n) {
      a = a.add(b);
      b = ZERO;
    }
    this.a = a;
    this.b = b;
    this.d = d;
    Object.freeze(this);
  }
  static from(x) {
    return x instanceof Surd2 ? x : new Surd2(rat(x));
  }
  static sqrt(q) {
    if (q instanceof Surd2) {
      if (!q.isRational)
        throw new RangeError(`√(${q}) is a nested radical; that needs @ratmath/algebraic`);
      q = q.a;
    }
    q = rat(q);
    if (q.numerator < 0n)
      throw new RangeError(`√ of a negative number: ${q}`);
    if (q.numerator === 0n)
      return new Surd2(ZERO);
    const [s, f] = squareFree2(q.numerator * q.denominator);
    return new Surd2(ZERO, new Rational(s, q.denominator), f);
  }
  get isRational() {
    return this.b.numerator === 0n;
  }
  get isZero() {
    return this.a.numerator === 0n && this.b.numerator === 0n;
  }
  toRational() {
    if (!this.isRational)
      throw new TypeError(`${this} is not rational`);
    return this.a;
  }
  static #align(x, y) {
    if (x.isRational || y.isRational || x.d === y.d) {
      const d = x.isRational ? y.d : x.d;
      return [[x.a, x.b], [y.a, y.b], d];
    }
    const p = x.d * y.d;
    const s = isqrt(p);
    if (s * s === p)
      return [[x.a, x.b.multiply(new Rational(s, y.d))], [y.a, y.b], y.d];
    throw new RangeError(`${x} and ${y} lie in different fields Q(√${x.d}) and Q(√${y.d}); combining them needs @ratmath/algebraic`);
  }
  add(o) {
    o = Surd2.from(o);
    const [[a, b], [c, e], d] = Surd2.#align(this, o);
    return new Surd2(a.add(c), b.add(e), d);
  }
  subtract(o) {
    o = Surd2.from(o);
    const [[a, b], [c, e], d] = Surd2.#align(this, o);
    return new Surd2(a.subtract(c), b.subtract(e), d);
  }
  negate() {
    return new Surd2(this.a.negate(), this.b.negate(), this.d);
  }
  multiply(o) {
    o = Surd2.from(o);
    const [[a, b], [c, e], d] = Surd2.#align(this, o);
    return new Surd2(a.multiply(c).add(b.multiply(e).multiply(new Rational(d))), a.multiply(e).add(b.multiply(c)), d);
  }
  conjugate() {
    return new Surd2(this.a, this.b.negate(), this.d);
  }
  norm() {
    return this.a.multiply(this.a).subtract(this.b.multiply(this.b).multiply(new Rational(this.d)));
  }
  reciprocal() {
    if (this.isZero)
      throw new RangeError("division by zero");
    const n = this.norm();
    return new Surd2(this.a.divide(n), this.b.negate().divide(n), this.d);
  }
  divide(o) {
    return this.multiply(Surd2.from(o).reciprocal());
  }
  square() {
    return this.multiply(this);
  }
  sign() {
    const sa = sgn2(this.a);
    const sb = sgn2(this.b);
    if (sb === 0)
      return sa;
    if (sa === 0 || sa === sb)
      return sb;
    const a2 = this.a.multiply(this.a);
    const b2d = this.b.multiply(this.b).multiply(new Rational(this.d));
    return a2.greaterThan(b2d) ? sa : sb;
  }
  compareTo(o) {
    return this.subtract(o).sign();
  }
  equals(o) {
    try {
      return this.subtract(o).isZero;
    } catch {
      return false;
    }
  }
  lessThan(o) {
    return this.compareTo(o) < 0;
  }
  abs() {
    return this.sign() < 0 ? this.negate() : this;
  }
  sqrt() {
    return Surd2.sqrt(this);
  }
  bounds(bits = 64) {
    if (this.isRational)
      return [this.a, this.a];
    const K = BigInt(bits);
    const r = isqrt(this.d << 2n * K);
    const lo = new Rational(r, 1n << K);
    const hi = new Rational(r + 1n, 1n << K);
    const [p, q] = this.b.numerator > 0n ? [lo, hi] : [hi, lo];
    return [this.a.add(this.b.multiply(p)), this.a.add(this.b.multiply(q))];
  }
  toNumber() {
    return this.a.toNumber() + this.b.toNumber() * Math.sqrt(Number(this.d));
  }
  toString() {
    if (this.isRational)
      return this.a.toString();
    const root = `√${this.d}`;
    const b = this.b.abs();
    const bs = b.equals(ONE) ? root : b.denominator === 1n ? `${b.numerator}${root}` : `${b.numerator === 1n ? "" : b.numerator}${root}/${b.denominator}`;
    if (this.a.numerator === 0n)
      return this.b.numerator < 0n ? `-${bs}` : bs;
    return `${this.a} ${this.b.numerator < 0n ? "-" : "+"} ${bs}`;
  }
  toTeX() {
    const q = (r) => r.denominator === 1n ? `${r.numerator}` : `\\frac{${r.numerator < 0n ? -r.numerator : r.numerator}}{${r.denominator}}`;
    const signed = (r) => r.numerator < 0n && r.denominator !== 1n ? `-${q(r)}` : q(r);
    if (this.isRational)
      return signed(this.a);
    const b = this.b.abs();
    const root = `\\sqrt{${this.d}}`;
    const bs = b.equals(ONE) ? root : b.denominator === 1n ? `${b.numerator}${root}` : `\\frac{${b.numerator === 1n ? "" : b.numerator}${root}}{${b.denominator}}`;
    if (this.a.numerator === 0n)
      return this.b.numerator < 0n ? `-${bs}` : bs;
    return `${signed(this.a)} ${this.b.numerator < 0n ? "-" : "+"} ${bs}`;
  }
  toJSON() {
    return this.isRational ? this.a.toString() : { a: this.a.toString(), b: this.b.toString(), d: this.d.toString() };
  }
}
function surd2(a, b, d) {
  if (b === undefined)
    return Surd2.from(a);
  return new Surd2(rat(a), rat(b), BigInt(d));
}
var sqrt3 = (q) => Surd2.sqrt(q);

// ../shelf/graphics/src/linear.js
var Z = new Rational(0n);
function linearForm2(f, params = {}, { x = "x", y = "y" } = {}) {
  const ast = typeof f === "string" ? parse3(f) : f;
  const P = paramsToRational(params);
  const go = (n) => {
    switch (n.type) {
      case "num":
        return { a: Z, b: Z, c: n.value };
      case "var":
        if (n.name === x)
          return { a: new Rational(1n), b: Z, c: Z };
        if (n.name === y)
          return { a: Z, b: new Rational(1n), c: Z };
        if (P[n.name])
          return { a: Z, b: Z, c: P[n.name] };
        return null;
      case "op": {
        const [u, w] = n.args.map(go);
        if (!u || n.args.length > 1 && !w)
          return null;
        const isConst = (t) => t.a.numerator === 0n && t.b.numerator === 0n;
        const scale = (t, k) => ({ a: t.a.multiply(k), b: t.b.multiply(k), c: t.c.multiply(k) });
        switch (n.op) {
          case "+":
            return { a: u.a.add(w.a), b: u.b.add(w.b), c: u.c.add(w.c) };
          case "-":
            return { a: u.a.subtract(w.a), b: u.b.subtract(w.b), c: u.c.subtract(w.c) };
          case "neg":
            return scale(u, new Rational(-1n));
          case "*":
            if (isConst(u))
              return scale(w, u.c);
            if (isConst(w))
              return scale(u, w.c);
            return null;
          case "/":
            if (!isConst(w) || w.c.numerator === 0n)
              return null;
            return scale(u, w.c.reciprocal());
          case "^": {
            const k = integerExponent(n.args[1]);
            if (k === null)
              return null;
            if (isConst(u)) {
              if (u.c.numerator === 0n && k <= 0)
                return null;
              return { a: Z, b: Z, c: u.c.pow(k) };
            }
            return k === 1 ? u : null;
          }
        }
        return null;
      }
      default:
        return null;
    }
  };
  return go(ast);
}

// ../shelf/graphics/src/geometry.js
var S = (x) => x instanceof Surd2 ? x : surd2(x);
var ZERO2 = surd2(0);
var ONE2 = surd2(1);
var TWO = surd2(2);

class Point2 {
  constructor(x, y) {
    this.type = "point";
    this.x = S(x);
    this.y = S(y);
    Object.freeze(this);
  }
  equals(o) {
    return o instanceof Point2 && this.x.equals(o.x) && this.y.equals(o.y);
  }
  toNumbers() {
    return [this.x.toNumber(), this.y.toNumber()];
  }
  toString() {
    return `(${this.x}, ${this.y})`;
  }
  toTeX() {
    return `\\left(${this.x.toTeX()},\\ ${this.y.toTeX()}\\right)`;
  }
}

class Line2 {
  constructor(a, b, c, p, q, type = "line") {
    this.type = type;
    this.a = a;
    this.b = b;
    this.c = c;
    this.p = p;
    this.q = q;
    Object.freeze(this);
  }
  get direction() {
    return [this.q.x.subtract(this.p.x), this.q.y.subtract(this.p.y)];
  }
  side(P) {
    return this.a.multiply(P.x).add(this.b.multiply(P.y)).subtract(this.c).sign();
  }
  at(t) {
    t = S(t);
    const [dx, dy] = this.direction;
    return new Point2(this.p.x.add(dx.multiply(t)), this.p.y.add(dy.multiply(t)));
  }
  paramOf(P) {
    const [dx, dy] = this.direction;
    return P.x.subtract(this.p.x).multiply(dx).add(P.y.subtract(this.p.y).multiply(dy)).divide(dx.square().add(dy.square()));
  }
  allows(t) {
    if (this.type === "line")
      return true;
    if (t.sign() < 0)
      return false;
    return this.type === "ray" || t.compareTo(ONE2) <= 0;
  }
  contains(P) {
    return this.side(P) === 0 && this.allows(this.paramOf(P));
  }
  get carrier() {
    return this.type === "line" ? this : new Line2(this.a, this.b, this.c, this.p, this.q, "line");
  }
  toString() {
    const eq = equationString(this.a, this.b, this.c);
    if (this.type === "segment")
      return `segment ${this.p}–${this.q}`;
    if (this.type === "ray")
      return `ray from ${this.p} through ${this.q}`;
    return eq;
  }
  toTeX() {
    if (this.type === "segment")
      return `\\overline{${this.p.toTeX()}\\,${this.q.toTeX()}}`;
    return equationTeX(this.a, this.b, this.c);
  }
}

class Polygon2 {
  constructor(vertices) {
    this.type = "polygon";
    this.vertices = Object.freeze(vertices);
    Object.freeze(this);
  }
  get edges() {
    const v = this.vertices;
    return v.map((P, i) => segment2(P, v[(i + 1) % v.length]));
  }
  toString() {
    return `polygon ${this.vertices.join(" ")}`;
  }
  toTeX() {
    return this.vertices.map((v) => v.toTeX()).join("\\,");
  }
}

class Circle2 {
  constructor(center, r2) {
    this.type = "circle";
    this.center = center;
    this.r2 = S(r2);
    if (this.r2.sign() < 0)
      throw new RangeError("circle needs a non-negative squared radius");
    Object.freeze(this);
  }
  get radius() {
    return this.r2.isRational ? Surd2.sqrt(this.r2) : null;
  }
  side(P) {
    return dist22(P, this.center).compareTo(this.r2);
  }
  contains(P) {
    return this.side(P) === 0;
  }
  toString() {
    return `${shifted("x", this.center.x)}^2 + ${shifted("y", this.center.y)}^2 = ${this.r2}`;
  }
  toTeX() {
    const sh = (v, c) => c.isZero ? `${v}^2` : `\\left(${v} ${c.sign() < 0 ? "+" : "-"} ${c.abs().toTeX()}\\right)^2`;
    return `${sh("x", this.center.x)} + ${sh("y", this.center.y)} = ${this.r2.toTeX()}`;
  }
}
function shifted(v, c) {
  if (c.isZero)
    return v;
  return `(${v} ${c.sign() < 0 ? "+" : "-"} ${c.abs()})`;
}
function point2(x, y) {
  if (x instanceof Point2)
    return x;
  if (Array.isArray(x))
    return new Point2(x[0], x[1]);
  if (x && typeof x === "object" && "x" in x && !(x instanceof Rational) && !(x instanceof Surd2))
    return new Point2(x.x, x.y);
  return new Point2(x, y);
}
function through(P, Q, type) {
  P = point2(P);
  Q = point2(Q);
  if (P.equals(Q))
    throw new RangeError(`a ${type} needs two different points`);
  const a = P.y.subtract(Q.y);
  const b = Q.x.subtract(P.x);
  const c = Q.x.multiply(P.y).subtract(P.x.multiply(Q.y));
  return new Line2(a, b, c, P, Q, type);
}
function line2(P, Q) {
  if (typeof P === "string")
    return lineFromText(P);
  if (P && typeof P === "object" && "a" in P && "b" in P && !(P instanceof Point2)) {
    const a = S(P.a);
    const b = S(P.b);
    const c = S(P.c ?? 0);
    if (a.isZero && b.isZero)
      throw new RangeError("a line needs a or b non-zero");
    const n2 = a.square().add(b.square());
    const p = new Point2(a.multiply(c).divide(n2), b.multiply(c).divide(n2));
    const q = new Point2(p.x.subtract(b), p.y.add(a));
    return new Line2(a, b, c, p, q, "line");
  }
  return through(P, Q, "line");
}
var segment2 = (P, Q) => through(P, Q, "segment");
var ray2 = (P, Q) => through(P, Q, "ray");
function polygon2(vertices) {
  const v = vertices.map((p) => point2(p));
  if (v.length < 3)
    throw new RangeError("a polygon needs at least 3 vertices");
  return new Polygon2(v);
}
function circle2(center, radius) {
  center = point2(center);
  if (radius && typeof radius === "object" && "r2" in radius)
    return new Circle2(center, radius.r2);
  const r = S(radius);
  if (r.sign() < 0)
    throw new RangeError("radius must be non-negative");
  return new Circle2(center, r.square());
}
function circumcircle2(A, B, C) {
  A = point2(A);
  B = point2(B);
  C = point2(C);
  const O = intersect2(bisector2(A, B), bisector2(B, C));
  if (O.length !== 1 || O[0].type !== "point")
    return null;
  return new Circle2(O[0], dist22(O[0], A));
}
var dist22 = (P, Q) => {
  P = point2(P);
  Q = point2(Q);
  return P.x.subtract(Q.x).square().add(P.y.subtract(Q.y).square());
};
var distance3 = (P, Q) => Surd2.sqrt(dist22(P, Q));
var midpoint2 = (P, Q) => {
  P = point2(P);
  Q = point2(Q);
  return new Point2(P.x.add(Q.x).divide(TWO), P.y.add(Q.y).divide(TWO));
};
function orientation2(P, Q, R) {
  [P, Q, R] = [P, Q, R].map((p) => point2(p));
  return Q.x.subtract(P.x).multiply(R.y.subtract(P.y)).subtract(Q.y.subtract(P.y).multiply(R.x.subtract(P.x))).sign();
}
function parallel2(L, P) {
  P = point2(P);
  const [dx, dy] = L.direction;
  return through(P, new Point2(P.x.add(dx), P.y.add(dy)), "line");
}
function perpendicular2(L, P) {
  P = point2(P);
  const [dx, dy] = L.direction;
  return through(P, new Point2(P.x.subtract(dy), P.y.add(dx)), "line");
}
function bisector2(P, Q) {
  return perpendicular2(through(P, Q, "line"), midpoint2(P, Q));
}
function project2(P, L) {
  P = point2(P);
  return L.carrier.at(L.paramOf(P));
}
function reflect2(P, L) {
  P = point2(P);
  const F = project2(P, L);
  return new Point2(F.x.multiply(TWO).subtract(P.x), F.y.multiply(TWO).subtract(P.y));
}
function signedArea2(poly) {
  const v = (poly instanceof Polygon2 ? poly.vertices : poly).map((p) => point2(p));
  let s = ZERO2;
  for (let i = 0;i < v.length; i++) {
    const P = v[i];
    const Q = v[(i + 1) % v.length];
    s = s.add(P.x.multiply(Q.y).subtract(Q.x.multiply(P.y)));
  }
  return s.divide(TWO);
}
function isSimple2(poly) {
  const P = poly instanceof Polygon2 ? poly : polygon2(poly);
  const e = P.edges;
  const n = e.length;
  if (n < 3)
    return false;
  for (let i = 0;i < n; i++) {
    for (let j = i + 1;j < n; j++) {
      const hits = intersect2(e[i], e[j]);
      const adjacent = j === i + 1 || i === 0 && j === n - 1;
      if (!adjacent) {
        if (hits.length)
          return false;
        continue;
      }
      const shared = j === i + 1 ? P.vertices[j] : P.vertices[0];
      if (hits.length !== 1 || !(hits[0] instanceof Point2) || !hits[0].equals(point2(shared)))
        return false;
    }
  }
  return true;
}
function area2(poly) {
  if (!isSimple2(poly))
    throw new RangeError("area: the polygon crosses or touches itself; use signedArea for the shoelace sum");
  return signedArea2(poly).abs();
}
function centroid2(poly) {
  const v = (poly instanceof Polygon2 ? poly.vertices : poly).map((p) => point2(p));
  let cx = ZERO2;
  let cy = ZERO2;
  for (let i = 0;i < v.length; i++) {
    const P = v[i];
    const Q = v[(i + 1) % v.length];
    const cr = P.x.multiply(Q.y).subtract(Q.x.multiply(P.y));
    cx = cx.add(P.x.add(Q.x).multiply(cr));
    cy = cy.add(P.y.add(Q.y).multiply(cr));
  }
  const six = signedArea2(v).multiply(surd2(6));
  return new Point2(cx.divide(six), cy.divide(six));
}
function locate2(poly, P) {
  P = point2(P);
  const v = poly.vertices;
  let inside = false;
  for (let i = 0;i < v.length; i++) {
    const A = v[i];
    const B = v[(i + 1) % v.length];
    if (orientation2(A, B, P) === 0) {
      const lo = (s, t) => s.compareTo(t) <= 0 ? [s, t] : [t, s];
      const [x0, x1] = lo(A.x, B.x);
      const [y0, y1] = lo(A.y, B.y);
      if (P.x.compareTo(x0) >= 0 && P.x.compareTo(x1) <= 0 && P.y.compareTo(y0) >= 0 && P.y.compareTo(y1) <= 0)
        return "boundary";
    }
    const ay = A.y.compareTo(P.y) > 0;
    const by = B.y.compareTo(P.y) > 0;
    if (ay !== by) {
      const s = B.x.subtract(A.x).multiply(P.y.subtract(A.y)).subtract(P.x.subtract(A.x).multiply(B.y.subtract(A.y))).sign();
      const dir = B.y.compareTo(A.y);
      if (s * dir > 0)
        inside = !inside;
    }
  }
  return inside ? "inside" : "outside";
}
function convexHull2(points) {
  const pts = points.map((p) => point2(p)).sort((P, Q) => P.x.compareTo(Q.x) || P.y.compareTo(Q.y));
  const uniq = pts.filter((p, i) => i === 0 || !p.equals(pts[i - 1]));
  if (uniq.length < 3)
    return uniq;
  const half = (list) => {
    const h = [];
    for (const p of list) {
      while (h.length >= 2 && orientation2(h[h.length - 2], h[h.length - 1], p) <= 0)
        h.pop();
      h.push(p);
    }
    h.pop();
    return h;
  };
  return [...half(uniq), ...half([...uniq].reverse())];
}
var isLinear = (o) => o instanceof Line2;
function intersect2(A, B) {
  if (A instanceof Point2)
    return B.contains?.(A) || B instanceof Polygon2 && locate2(B, A) === "boundary" ? [A] : [];
  if (B instanceof Point2)
    return intersect2(B, A);
  if (A instanceof Polygon2 || B instanceof Polygon2) {
    const [P, other] = A instanceof Polygon2 ? [A, B] : [B, A];
    const out = [];
    for (const e of P.edges)
      for (const r of intersect2(e, other))
        if (!out.some((s) => sameObject(s, r)))
          out.push(r);
    return out;
  }
  if (isLinear(A) && isLinear(B))
    return linearLinear(A, B);
  if (isLinear(A) && B instanceof Circle2)
    return linearCircle(A, B);
  if (A instanceof Circle2 && isLinear(B))
    return linearCircle(B, A);
  if (A instanceof Circle2 && B instanceof Circle2)
    return circleCircle(A, B);
  throw new TypeError(`cannot intersect ${A?.type} with ${B?.type}`);
}
function sameObject(r, s) {
  if (r instanceof Point2 && s instanceof Point2)
    return r.equals(s);
  return false;
}
function linearLinear(L, M) {
  const det = L.a.multiply(M.b).subtract(L.b.multiply(M.a));
  if (det.isZero) {
    if (M.carrier.side(L.p) !== 0)
      return [];
    return collinearOverlap(L, M);
  }
  const x = L.c.multiply(M.b).subtract(L.b.multiply(M.c)).divide(det);
  const y = L.a.multiply(M.c).subtract(L.c.multiply(M.a)).divide(det);
  const P = new Point2(x, y);
  return L.allows(L.paramOf(P)) && M.allows(M.paramOf(P)) ? [P] : [];
}
function collinearOverlap(L, M) {
  const range = (o) => {
    if (o.type === "line")
      return [null, null];
    const t0 = L.paramOf(o.p);
    const t1 = L.paramOf(o.q);
    if (o.type === "segment")
      return t0.compareTo(t1) <= 0 ? [t0, t1] : [t1, t0];
    return t1.compareTo(t0) > 0 ? [t0, null] : [null, t0];
  };
  const [a0, a1] = range(L);
  const [b0, b1] = range(M);
  const lo = a0 === null ? b0 : b0 === null ? a0 : a0.compareTo(b0) >= 0 ? a0 : b0;
  const hi = a1 === null ? b1 : b1 === null ? a1 : a1.compareTo(b1) <= 0 ? a1 : b1;
  if (lo !== null && hi !== null) {
    const c = lo.compareTo(hi);
    if (c > 0)
      return [];
    if (c === 0)
      return [L.carrier.at(lo)];
    return [segment2(L.carrier.at(lo), L.carrier.at(hi))];
  }
  if (lo === null && hi === null)
    return [L.carrier];
  const C = L.carrier;
  if (lo !== null)
    return [ray2(C.at(lo), C.at(lo.add(ONE2)))];
  return [ray2(C.at(hi), C.at(hi.subtract(ONE2)))];
}
function linearCircle(L, C) {
  const [dx, dy] = L.direction;
  const ex = L.p.x.subtract(C.center.x);
  const ey = L.p.y.subtract(C.center.y);
  const a = dx.square().add(dy.square());
  const b = dx.multiply(ex).add(dy.multiply(ey));
  const c = ex.square().add(ey.square()).subtract(C.r2);
  const disc = b.square().subtract(a.multiply(c));
  const s = disc.sign();
  if (s < 0)
    return [];
  let ts;
  if (s === 0)
    ts = [b.negate().divide(a)];
  else {
    if (!disc.isRational)
      throw new RangeError("this intersection needs nested square roots; that needs @ratmath/algebraic");
    const r = Surd2.sqrt(disc);
    ts = [b.negate().subtract(r).divide(a), b.negate().add(r).divide(a)];
  }
  return ts.filter((t) => L.allows(t)).map((t) => L.carrier.at(t));
}
function circleCircle(C, D) {
  if (C.center.equals(D.center))
    return C.r2.equals(D.r2) ? [C] : [];
  const a = D.center.x.subtract(C.center.x).multiply(TWO);
  const b = D.center.y.subtract(C.center.y).multiply(TWO);
  const n = (P) => P.x.square().add(P.y.square());
  const c = n(D.center).subtract(n(C.center)).subtract(D.r2).add(C.r2);
  return linearCircle(line2({ a, b, c }), C);
}
function integerCoefficients(a, b, c) {
  if (![a, b, c].every((s) => s.isRational))
    return null;
  const qs = [a.a, b.a, c.a];
  const gcd = (x, y) => {
    x = x < 0n ? -x : x;
    y = y < 0n ? -y : y;
    while (y)
      [x, y] = [y, x % y];
    return x;
  };
  let l = 1n;
  for (const q of qs)
    l = l / gcd(l, q.denominator) * q.denominator;
  let ints = qs.map((q) => q.numerator * l / q.denominator);
  const g = ints.reduce((x, y) => gcd(x, y), 0n) || 1n;
  ints = ints.map((v) => v / g);
  if (ints[0] < 0n || ints[0] === 0n && ints[1] < 0n)
    ints = ints.map((v) => -v);
  return ints;
}
function equationString(a, b, c) {
  const ints = integerCoefficients(a, b, c);
  const terms = ints ? [[ints[0], "x"], [ints[1], "y"]] : [[a, "x"], [b, "y"]];
  const rhs = ints ? ints[2] : c;
  let s = "";
  for (const [k, v] of terms) {
    const z = typeof k === "bigint" ? k === 0n : k.isZero;
    if (z)
      continue;
    const neg = typeof k === "bigint" ? k < 0n : k.sign() < 0;
    const mag = typeof k === "bigint" ? neg ? -k : k : k.abs();
    const coef = String(mag) === "1" ? "" : typeof k === "bigint" || mag.isRational ? String(mag) : `(${mag})`;
    s += s ? ` ${neg ? "-" : "+"} ${coef}${v}` : `${neg ? "-" : ""}${coef}${v}`;
  }
  return `${s} = ${rhs}`;
}
function equationTeX(a, b, c) {
  const ints = integerCoefficients(a, b, c);
  if (ints)
    return equationString(a, b, c).replace(/ - /g, " - ");
  const term = (k, v, first) => {
    if (k.isZero)
      return "";
    const neg = k.sign() < 0;
    const m = k.abs();
    const coef = m.equals(ONE2) ? "" : m.isRational ? m.toTeX() : `\\left(${m.toTeX()}\\right)`;
    return first ? `${neg ? "-" : ""}${coef}${v}` : ` ${neg ? "-" : "+"} ${coef}${v}`;
  };
  const x = term(a, "x", true);
  return `${x}${term(b, "y", !x)} = ${c.toTeX()}`;
}
function lineFromText(text) {
  const m = /^([^=]+)=([^=]+)$/.exec(text);
  if (!m)
    throw new SyntaxError(`expected an equation like 2x - y = 3: ${text}`);
  const coeffs = linearCoefficients(m[1]);
  const right = linearCoefficients(m[2]);
  return line2({ a: coeffs.a.subtract(right.a), b: coeffs.b.subtract(right.b), c: right.c.subtract(coeffs.c) });
}
function linearCoefficients(text) {
  const f = linearForm2(text);
  if (!f)
    throw new SyntaxError(`not linear in x and y: ${text}`);
  return { a: surd2(f.a), b: surd2(f.b), c: surd2(f.c) };
}

// ../shelf/graphics/src/render/markers.js
function shade2(color, amount) {
  const rgb = parseColor(color);
  if (!rgb)
    return color;
  const t = Math.abs(amount);
  const target = amount < 0 ? 0 : 255;
  const [r, g, b] = rgb.map((c) => Math.round(c + (target - c) * t));
  return `rgb(${r}, ${g}, ${b})`;
}
function parseColor(c) {
  c = String(c).trim();
  let m = /^#([0-9a-f]{3})$/i.exec(c);
  if (m)
    return [...m[1]].map((h) => parseInt(h + h, 16));
  m = /^#([0-9a-f]{6})$/i.exec(c);
  if (m)
    return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  m = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(c);
  if (m)
    return [1, 2, 3].map((i) => Number(m[i]));
  return null;
}
var num = (q) => typeof q === "number" ? q : q?.toNumber();
function xOf(r) {
  if (typeof r === "number")
    return r;
  if (r.x !== undefined)
    return r.x;
  if (r.at)
    return num(r.at);
  return (num(r.lo) + num(r.hi)) / 2;
}
function yOf(r) {
  if (r.y !== undefined)
    return r.y;
  if (r.value)
    return num(r.value);
  if (r.valueLo && r.valueHi)
    return (num(r.valueLo) + num(r.valueHi)) / 2;
  if (r.valueApprox !== undefined)
    return r.valueApprox;
  return;
}
function markerList2(features) {
  const out = [];
  for (const z of features.zeros ?? []) {
    if (typeof z === "number" || z.kind === "exact" || z.kind === "sign-change" || z.kind === "isolated")
      out.push({ x: xOf(z), y: 0, role: "zero", filled: true });
  }
  for (const e of features.extrema ?? []) {
    if (e.kind === "max" || e.kind === "min")
      out.push({ x: xOf(e), y: yOf(e), role: "extremum", filled: true });
  }
  for (const i of features.inflections ?? []) {
    if (i.kind === "possible")
      continue;
    out.push({ x: xOf(i), y: yOf(i), role: "inflection", filled: true });
  }
  for (const h of features.holes ?? [])
    out.push({ x: xOf(h), y: yOf(h), role: "hole", filled: false });
  for (const e of features.endpoints ?? []) {
    const y = yOf(e);
    if (y !== undefined)
      out.push({ x: xOf(e), y, role: "endpoint", filled: !!e.included });
  }
  return out.filter((m) => Number.isFinite(m.x) && Number.isFinite(m.y));
}
function drawMarkers2(ctx2d, vp, features, { color = "#2563eb", background = "#ffffff", scale = 1, radius = 4.5 } = {}) {
  const fill = { zero: color, extremum: shade2(color, -0.45), inflection: shade2(color, 0.5), hole: background, endpoint: color };
  ctx2d.save();
  for (const m of markerList2(features)) {
    const px = (m.x - vp.f.xmin) / (vp.f.xmax - vp.f.xmin) * vp.width * scale;
    const py = (vp.f.ymax - m.y) / (vp.f.ymax - vp.f.ymin) * vp.height * scale;
    if (px < -radius * scale || px > (vp.width + radius) * scale || py < -radius * scale || py > (vp.height + radius) * scale)
      continue;
    ctx2d.beginPath();
    ctx2d.arc(px, py, radius * scale, 0, 2 * Math.PI);
    ctx2d.fillStyle = m.filled ? fill[m.role] : background;
    ctx2d.fill();
    ctx2d.lineWidth = 1.5 * scale;
    ctx2d.strokeStyle = m.filled ? m.role === "inflection" ? color : fill[m.role] : color;
    ctx2d.stroke();
  }
  ctx2d.restore();
}

// ../shelf/graphics/src/render/scene.js
var PALETTE2 = ["#2563eb", "#dc2626", "#0f766e", "#9333ea", "#ea580c", "#0891b2"];
function label2(at, tex, { anchor = "ne", dx = 0, dy = 0, color, size = 14, text } = {}) {
  const P = at instanceof Point2 ? at : null;
  const xy = P ? P.toNumbers() : [num3(at[0]), num3(at[1])];
  return { type: "label", x: xy[0], y: xy[1], tex: String(tex), text: text ?? texToText2(String(tex)), anchor, dx, dy, color, size };
}
function num3(v) {
  if (typeof v === "number")
    return v;
  if (typeof v === "string") {
    const m = /^\s*(-?\d+(?:\.\d+)?)\s*\/\s*(\d+)\s*$/.exec(v);
    return m ? Number(m[1]) / Number(m[2]) : Number(v);
  }
  return v.toNumber();
}
var SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻", n: "ⁿ", "+": "⁺" };
var SYMBOLS = {
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  ne: "≠",
  neq: "≠",
  cdot: "·",
  times: "×",
  pm: "±",
  mp: "∓",
  infty: "∞",
  pi: "π",
  theta: "θ",
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  Delta: "Δ",
  epsilon: "ε",
  lambda: "λ",
  mu: "μ",
  sigma: "σ",
  phi: "φ",
  omega: "ω",
  in: "∈",
  cap: "∩",
  cup: "∪",
  to: "→",
  rightarrow: "→",
  sqrt: "√",
  ldots: "…",
  dots: "…"
};
function texToText2(tex) {
  let s = tex;
  const group = String.raw`\{((?:[^{}]|\{[^{}]*\})*)\}`;
  const wrap = (x) => /^[\w.√⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ]+$/.test(x) ? x : `(${x})`;
  const sups = (t) => t.replace(/\^\{([0-9n+-]+)\}|\^([0-9n])/g, (m, a, b) => [...a ?? b].map((c) => SUP[c] ?? c).join(""));
  for (let k = 0;k < 4; k++) {
    s = sups(s);
    s = s.replace(new RegExp(String.raw`\\[dt]?frac` + group + group, "g"), (m, a, b) => `${wrap(a)}/${wrap(b)}`);
    s = s.replace(new RegExp(String.raw`\\sqrt` + group, "g"), (m, a) => `√${wrap(a)}`);
    s = s.replace(new RegExp(String.raw`\\(?:overline|mathrm|text|mathbf|operatorname)` + group, "g"), "$1");
  }
  s = s.replace(/\\left|\\right/g, "").replace(/\\[,;:! ]/g, " ").replace(/~/g, " ");
  s = s.replace(/\^\{([0-9n+-]+)\}|\^([0-9n])/g, (m, a, b) => [...a ?? b].map((c) => SUP[c] ?? c).join(""));
  s = s.replace(/\^\{([^{}]*)\}/g, "^($1)");
  s = s.replace(/_\{([^{}]*)\}/g, "_$1");
  s = s.replace(/\\([A-Za-z]+)/g, (m, w) => SYMBOLS[w] ?? w);
  return s.replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
}
var isFrame = (v) => v && typeof v === "object" && typeof v.kind === "string";
function clipParam(x0, y0, dx, dy, box, t0 = -Infinity, t1 = Infinity) {
  const [L, T, R, B] = box;
  for (const [p, q] of [[-dx, x0 - L], [dx, R - x0], [-dy, y0 - T], [dy, B - y0]]) {
    if (p === 0) {
      if (q < 0)
        return null;
      continue;
    }
    const r = q / p;
    if (p < 0)
      t0 = Math.max(t0, r);
    else
      t1 = Math.min(t1, r);
    if (t0 > t1)
      return null;
  }
  return [t0, t1];
}
function primitives2(vp, layers, { colors = PALETTE2 } = {}) {
  const out = [];
  const W = vp.width;
  const H = vp.height;
  const box = [-4, -4, W + 4, H + 4];
  const px = (P) => [toPixelX(vp, P.x.toNumber()), toPixelY(vp, P.y.toNumber())];
  let auto = 0;
  for (const layer of layers) {
    if (!layer)
      continue;
    const wrapped = layer.item !== undefined && !isFrame(layer) && !(layer instanceof Point2) && layer.type !== "label";
    const item = wrapped ? layer.item : layer;
    const style = wrapped ? layer : {};
    const color = style.color ?? colors[auto++ % colors.length];
    const width = style.width ?? 2;
    const dash = style.dash;
    const labelOf = (P, anchor = "ne") => {
      if (!style.label)
        return;
      const tex = style.label === true ? item.toTeX() : style.label;
      out.push({ t: "label", x: P[0], y: P[1], tex, text: texToText2(tex), anchor: style.anchor ?? anchor, color: style.labelColor ?? color, size: style.size ?? 14, dx: 0, dy: 0 });
    };
    if (item.type === "label") {
      out.push({ t: "label", ...item, x: toPixelX(vp, item.x), y: toPixelY(vp, item.y), color: item.color ?? style.color ?? "currentColor" });
      continue;
    }
    if (item instanceof Point2) {
      const [x, y] = px(item);
      out.push({ t: "dot", x, y, r: style.radius ?? 4, fill: style.open ? style.background ?? "#fff" : color, stroke: color, width: 1.5 });
      labelOf([x, y]);
      continue;
    }
    if (item instanceof Line2) {
      const [x0, y0] = px(item.p);
      const [x1, y1] = px(item.q);
      const t = clipParam(x0, y0, x1 - x0, y1 - y0, box, item.type === "line" ? -Infinity : 0, item.type === "segment" ? 1 : Infinity);
      if (!t)
        continue;
      const a = [x0 + t[0] * (x1 - x0), y0 + t[0] * (y1 - y0)];
      const b = [x0 + t[1] * (x1 - x0), y0 + t[1] * (y1 - y0)];
      out.push({ t: "path", subpaths: [[...a, ...b]], closed: false, stroke: color, width, dash });
      if (item.type !== "line" && style.endpoints !== false) {
        out.push({ t: "dot", x: x0, y: y0, r: 3, fill: color, stroke: color, width: 1 });
        if (item.type === "segment")
          out.push({ t: "dot", x: x1, y: y1, r: 3, fill: color, stroke: color, width: 1 });
      }
      labelOf([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      continue;
    }
    if (item instanceof Polygon2) {
      const pts = item.vertices.flatMap((P) => px(P));
      out.push({ t: "path", subpaths: [pts], closed: true, fill: style.fill ?? color, fillAlpha: style.fillAlpha ?? 0.15, stroke: color, width, dash });
      if (style.label) {
        const c = item.vertices.map(px).reduce((s, p) => [s[0] + p[0] / item.vertices.length, s[1] + p[1] / item.vertices.length], [0, 0]);
        labelOf(c, "c");
      }
      continue;
    }
    if (item instanceof Circle2) {
      const [cx, cy] = px(item.center);
      const r = Math.sqrt(item.r2.toNumber()) * (W / (vp.f.xmax - vp.f.xmin));
      const ry = Math.sqrt(item.r2.toNumber()) * (H / (vp.f.ymax - vp.f.ymin));
      const n = Math.max(32, Math.min(720, Math.ceil(2 * Math.PI * Math.max(r, ry) / 3)));
      const pts = [];
      for (let k = 0;k < n; k++)
        pts.push(cx + r * Math.cos(2 * Math.PI * k / n), cy - ry * Math.sin(2 * Math.PI * k / n));
      out.push({ t: "path", subpaths: [pts], closed: true, fill: style.fill, fillAlpha: style.fillAlpha ?? (style.fill ? 0.15 : 0), stroke: color, width, dash, ellipse: [cx, cy, r, ry] });
      labelOf([cx + r * Math.SQRT1_2, cy - ry * Math.SQRT1_2]);
      continue;
    }
    if (isFrame(item)) {
      framePrimitives(out, vp, item, { ...style, color, width, px });
      continue;
    }
    throw new TypeError(`cannot draw ${item?.type ?? typeof item}`);
  }
  for (const p of out) {
    if (p.t !== "label" || p.plain)
      continue;
    const w = (p.text ?? "").length * (p.size ?? 14) * 0.55 + 8;
    const h = (p.size ?? 14) * 1.3 + 6;
    let [ax, ay] = ANCHOR[p.anchor] ?? ANCHOR.ne;
    if (ax > 0 && p.x + w > W)
      ax = -1;
    else if (ax < 0 && p.x - w < 0)
      ax = 1;
    else if (ax === 0 && p.x + w / 2 > W)
      ax = -1;
    else if (ax === 0 && p.x - w / 2 < 0)
      ax = 1;
    if (ay < 0 && p.y - h < 0)
      ay = 1;
    else if (ay > 0 && p.y + h > H)
      ay = -1;
    p.anchor = Object.keys(ANCHOR).find((k) => ANCHOR[k][0] === ax && ANCHOR[k][1] === ay);
  }
  return out;
}
function polylineSubpaths(points) {
  const subs = [];
  let cur = [];
  for (let i = 0;i < points.length; i += 2) {
    if (Number.isNaN(points[i])) {
      if (cur.length >= 4)
        subs.push(cur);
      cur = [];
    } else
      cur.push(points[i], points[i + 1]);
  }
  if (cur.length >= 4)
    subs.push(cur);
  return subs;
}
function cellRects(columns) {
  const rects = [];
  columns.forEach((s, i) => {
    if (!s)
      return;
    for (let j = 0;j < s.length; j += 2)
      rects.push(i, s[j], 1, s[j + 1] - s[j] + 1);
  });
  return rects;
}
function framePrimitives(out, vp, f, style) {
  const { color, width, px } = style;
  const fillAlpha = style.fillAlpha ?? 0.22;
  switch (f.kind) {
    case "polyline":
      out.push({ t: "path", subpaths: polylineSubpaths(f.points), closed: false, stroke: color, width, dash: style.dash });
      for (const a of f.asymptotes ?? [])
        out.push({ t: "path", subpaths: [[a.px, 0, a.px, vp.height]], stroke: style.asymptoteColor ?? color, width: 1, dash: a.certain ? [6, 4] : [2, 4], alpha: a.certain ? 0.9 : 0.45 });
      return;
    case "cells":
      out.push({ t: "rects", rects: cellRects(f.columns), fill: color, alpha: 1 });
      for (const a of f.asymptotes ?? [])
        out.push({ t: "path", subpaths: [[a.px, 0, a.px, vp.height]], stroke: style.asymptoteColor ?? color, width: 1, dash: a.certain ? [6, 4] : [2, 4], alpha: a.certain ? 0.9 : 0.45 });
      return;
    case "points": {
      const d = f.data;
      if (f.join && d.length >= 4) {
        const path = [];
        for (let i = 0;i < d.length; i += 2)
          path.push(toPixelX(vp, d[i]), toPixelY(vp, d[i + 1]));
        out.push({ t: "path", subpaths: [path], closed: false, stroke: color, width, dash: style.dash });
      }
      for (let i = 0;i < d.length; i += 2) {
        out.push({ t: "dot", x: toPixelX(vp, d[i]), y: toPixelY(vp, d[i + 1]), r: style.radius ?? 3, fill: style.open ? style.background ?? "#fff" : color, stroke: color, width: 1.5 });
      }
      return;
    }
    case "bars": {
      const b = f.bars;
      const subs = [];
      for (let i = 0;i < b.length; i += 4) {
        const x0 = toPixelX(vp, b[i]);
        const x1 = toPixelX(vp, b[i + 1]);
        const y0 = toPixelY(vp, b[i + 2]);
        const y1 = toPixelY(vp, b[i + 3]);
        subs.push([x0, y0, x0, y1, x1, y1, x1, y0]);
      }
      if (subs.length)
        out.push({ t: "path", subpaths: subs, closed: true, fill: style.fill ?? color, fillAlpha: style.fillAlpha ?? 0.35, stroke: color, width: style.width ?? 1 });
      return;
    }
    case "area": {
      const map = (poly) => {
        const out = [];
        for (let i = 0;i < poly.length; i += 2)
          out.push(toPixelX(vp, poly[i]), toPixelY(vp, poly[i + 1]));
        return out;
      };
      const stroke = f.outline ? color : null;
      if (f.above?.length)
        out.push({ t: "path", subpaths: f.above.map(map), closed: true, fill: style.fill ?? color, fillAlpha: style.fillAlpha ?? 0.28, stroke, width: 1 });
      if (f.below?.length)
        out.push({ t: "path", subpaths: f.below.map(map), closed: true, fill: style.negativeFill ?? "#dc2626", fillAlpha: style.fillAlpha ?? 0.28, stroke: f.outline ? style.negativeFill ?? "#dc2626" : null, width: 1 });
      return;
    }
    case "arrows": {
      const g = f.segments;
      const shafts = [];
      const heads = [];
      const size = style.head ?? 5;
      for (let i = 0;i < g.length; i += 4) {
        const x0 = toPixelX(vp, g[i]);
        const y0 = toPixelY(vp, g[i + 1]);
        const x1 = toPixelX(vp, g[i + 2]);
        const y1 = toPixelY(vp, g[i + 3]);
        const len = Math.hypot(x1 - x0, y1 - y0);
        if (!(len > 0))
          continue;
        const ux = (x1 - x0) / len;
        const uy = (y1 - y0) / len;
        const hs = Math.min(size, len * 0.45);
        shafts.push([x0, y0, x1 - ux * hs * 0.6, y1 - uy * hs * 0.6]);
        heads.push([x1, y1, x1 - ux * hs - uy * hs * 0.45, y1 - uy * hs + ux * hs * 0.45, x1 - ux * hs + uy * hs * 0.45, y1 - uy * hs - ux * hs * 0.45]);
      }
      if (shafts.length)
        out.push({ t: "path", subpaths: shafts, closed: false, stroke: color, width: style.width ?? 1.5, alpha: style.alpha ?? 0.9 });
      if (heads.length)
        out.push({ t: "path", subpaths: heads, closed: true, fill: color, fillAlpha: style.alpha ?? 0.9, stroke: null });
      return;
    }
    case "mesh": {
      for (const face of f.faces) {
        const pts = [];
        for (let i = 0;i < face.points.length; i += 2)
          pts.push(toPixelX(vp, face.points[i]), toPixelY(vp, face.points[i + 1]));
        if (face.dot)
          out.push({ t: "dot", x: pts[0], y: pts[1], r: face.radius ?? 3.5, fill: face.fill, stroke: face.stroke ?? face.fill, width: 1 });
        else
          out.push({ t: "path", subpaths: [pts], closed: Boolean(face.closed), fill: face.fill ?? null, fillAlpha: face.fill ? face.fillAlpha ?? 1 : 0, stroke: face.stroke ?? null, width: face.width ?? 1, alpha: face.alpha, dash: face.dash });
      }
      for (const l of f.labels ?? [])
        out.push({ t: "label", x: toPixelX(vp, l.x), y: toPixelY(vp, l.y), tex: l.tex, text: l.text ?? texToText2(l.tex), anchor: l.anchor ?? "c", color: l.color ?? "currentColor", size: l.size ?? 13, dx: 0, dy: 0 });
      return;
    }
    case "shapes": {
      const P = (a, i) => [toPixelX(vp, a[i]), toPixelY(vp, a[i + 1])];
      for (const s of f.shapes) {
        const col = s.color ?? color;
        if (s.path) {
          const pts = [];
          for (let i = 0;i < s.path.length; i += 2)
            pts.push(...P(s.path, i));
          if (pts.length >= 4)
            out.push({ t: "path", subpaths: [pts], closed: Boolean(s.closed), fill: s.fill ?? null, fillAlpha: s.fill ? s.fillAlpha ?? 1 : 0, stroke: s.stroke === undefined ? col : s.stroke, width: s.width ?? width, dash: s.dash, alpha: s.alpha });
        } else if (s.dot) {
          const [x, y] = P(s.dot, 0);
          out.push({ t: "dot", x, y, r: s.r ?? 4, fill: s.fill ?? col, stroke: s.stroke ?? col, width: s.width ?? 1.5 });
        } else if (s.arrow) {
          framePrimitives(out, vp, { kind: "arrows", segments: s.arrow }, { ...style, color: col, width: s.width ?? style.width, head: s.head ?? 7, alpha: s.alpha ?? 1 });
        } else if (s.text) {
          const [x, y] = P(s.text, 0);
          out.push({ t: "label", x, y, tex: s.tex, text: s.label ?? texToText2(s.tex), anchor: s.anchor ?? "c", color: s.color ?? "currentColor", size: s.size ?? 13, dx: 0, dy: 0 });
        }
      }
      return;
    }
    case "image": {
      const [x0, x1] = f.x;
      const [y0, y1] = f.y;
      const cw = (x1 - x0) / f.width;
      const ch = (y1 - y0) / f.height;
      const byColor = new Map;
      for (let j = 0;j < f.height; j++) {
        let i = 0;
        while (i < f.width) {
          const c = f.cells[j * f.width + i];
          let k = i + 1;
          while (k < f.width && f.cells[j * f.width + k] === c)
            k++;
          if (c) {
            const px0 = toPixelX(vp, x0 + i * cw);
            const px1 = toPixelX(vp, x0 + k * cw);
            const pyTop = toPixelY(vp, y0 + (j + 1) * ch);
            const pyBot = toPixelY(vp, y0 + j * ch);
            if (!byColor.has(c))
              byColor.set(c, []);
            byColor.get(c).push(px0, pyTop, px1 - px0, pyBot - pyTop);
          }
          i = k;
        }
      }
      for (const [c, rects] of byColor)
        out.push({ t: "rects", rects, fill: c, alpha: 1 });
      return;
    }
    case "segments": {
      const g = f.segments;
      const subs = [];
      for (let i = 0;i < g.length; i += 4)
        subs.push([toPixelX(vp, g[i]), toPixelY(vp, g[i + 1]), toPixelX(vp, g[i + 2]), toPixelY(vp, g[i + 3])]);
      if (subs.length)
        out.push({ t: "path", subpaths: subs, closed: false, stroke: color, width: style.width ?? 1, alpha: style.alpha ?? 0.7 });
      return;
    }
    case "region-sketch":
      out.push({ t: "rects", rects: f.fill, fill: style.fill ?? color, alpha: fillAlpha });
      for (const e of f.edges)
        out.push({ t: "path", subpaths: polylineSubpaths(e.points), stroke: color, width, dash: e.strict ? [6, 4] : undefined });
      return;
    case "region":
      out.push({ t: "rects", rects: f.inside, fill: style.fill ?? color, alpha: fillAlpha });
      out.push({ t: "rects", rects: cellRects(f.boundary), fill: color, alpha: 0.9 });
      return;
    case "polygons": {
      const subs = f.pieces.map((p) => p.vertices.flatMap(px));
      if (subs.length)
        out.push({ t: "path", subpaths: subs, closed: true, fill: style.fill ?? color, fillAlpha, stroke: null });
      for (const b of f.boundary)
        out.push({ t: "path", subpaths: [[...px(b.from), ...px(b.to)]], stroke: color, width, dash: b.strict ? [6, 4] : undefined });
      for (const l of f.lines ?? []) {
        if (l.segment)
          out.push({ t: "path", subpaths: [[...px(l.segment.p), ...px(l.segment.q)]], stroke: color, width });
        else
          out.push({ t: "dot", x: px(l.point)[0], y: px(l.point)[1], r: 4, fill: color, stroke: color, width: 1.5 });
      }
      if (style.corners !== false) {
        for (const c of f.corners ?? []) {
          const [x, y] = px(c.point);
          out.push({ t: "dot", x, y, r: 4, fill: c.included ? shade2(color, -0.3) : style.background ?? "#fff", stroke: shade2(color, -0.3), width: 1.5 });
          if (style.cornerLabels)
            out.push({ t: "label", x, y, tex: c.point.toTeX(), text: String(c.point), anchor: "ne", color: style.labelColor ?? color, size: 13, dx: 0, dy: 0 });
        }
      }
      return;
    }
    case "conics": {
      const map = (pts) => {
        const o = [];
        for (let i = 0;i < pts.length; i += 2)
          o.push(toPixelX(vp, pts[i]), toPixelY(vp, pts[i + 1]));
        return o;
      };
      if (f.fill.length)
        out.push({ t: "path", subpaths: f.fill.map(map), closed: true, fill: style.fill ?? color, fillAlpha, stroke: null });
      for (const a of f.arcs)
        out.push({ t: "path", subpaths: [map(a.points)], closed: a.closed, stroke: color, width, dash: a.strict ? [6, 4] : undefined });
      const dark = shade2(color, -0.3);
      const dot = (c) => out.push({ t: "dot", x: toPixelX(vp, c.x), y: toPixelY(vp, c.y), r: 4, fill: c.included ? dark : style.background ?? "#fff", stroke: dark, width: 1.5 });
      const marked = [...f.points, ...style.corners !== false ? f.corners : []];
      const mx = marked.reduce((a, c) => a + c.x, 0) / (marked.length || 1);
      const my = marked.reduce((a, c) => a + c.y, 0) / (marked.length || 1);
      const name = (c) => {
        if (!style.cornerLabels)
          return;
        const anchor = marked.length < 2 ? "ne" : `${c.y >= my ? "n" : "s"}${c.x >= mx ? "e" : "w"}`;
        const digits = (v) => String(Number(v.toPrecision(4)));
        out.push({ t: "label", x: toPixelX(vp, c.x), y: toPixelY(vp, c.y), tex: c.tex ?? `\\left(${digits(c.x)},\\ ${digits(c.y)}\\right)`, text: c.text ?? `(${digits(c.x)}, ${digits(c.y)})`, anchor, color: style.labelColor ?? color, size: 13, dx: 0, dy: 0 });
      };
      for (const c of f.points) {
        dot(c);
        name(c);
      }
      if (style.corners !== false) {
        for (const c of f.corners) {
          dot(c);
          name(c);
        }
      }
      return;
    }
  }
  throw new TypeError(`cannot draw a ${f.kind} frame`);
}
function niceStep2(span, target = 8) {
  const raw = span / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}
function fmtTick(v, step) {
  const digits = Math.max(0, Math.ceil(-Math.log10(step) - 0.000000001));
  const s = v.toFixed(digits);
  return s === "-0" ? "0" : s.replace(/^-/, "−");
}
var SUPERSCRIPT = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
var gcdInt = (a, b) => b ? gcdInt(b, a % b) : Math.abs(a);
function fractionLabel(k, p, q, unit = "") {
  let n = k * p;
  let d = q;
  const g = gcdInt(n, d) || 1;
  n /= g;
  d /= g;
  const sign = n < 0 ? "−" : "";
  n = Math.abs(n);
  if (n === 0)
    return "0";
  const top = unit ? n === 1 ? unit : `${n}${unit}` : String(n);
  return d === 1 ? `${sign}${top}` : `${sign}${top}/${d}`;
}
var FRACTION_STEPS = [[1, 16], [1, 8], [1, 6], [1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [5, 1], [10, 1], [20, 1], [50, 1], [100, 1]];
var PI_STEPS = [[1, 12], [1, 6], [1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [10, 1], [20, 1], [50, 1]];
function axisTicks(min, max, target, unit, scale) {
  const ticks = [];
  const minor = [];
  if (scale === "log") {
    const stride = Math.max(1, Math.ceil((max - min) / target));
    for (let k = Math.ceil(min);k <= max + 0.000000000001; k++) {
      if (k % stride === 0)
        ticks.push([k, k >= 0 && k <= 3 ? String(10 ** k) : `10${String(k).split("").map((c) => SUPERSCRIPT[c]).join("")}`]);
      if (stride === 1)
        for (let m = 2;m <= 9; m++)
          minor.push(k + Math.log10(m));
    }
    if (stride === 1)
      for (let m = 2;m <= 9; m++)
        minor.push(Math.ceil(min) - 1 + Math.log10(m));
    return { ticks, minor: minor.filter((u) => u >= min && u <= max), step: stride };
  }
  if (unit === "pi" || unit === "fraction") {
    const base = unit === "pi" ? Math.PI : 1;
    const raw = (max - min) / target / base;
    const steps = unit === "pi" ? PI_STEPS : FRACTION_STEPS;
    const [p, q] = steps.find(([a, b]) => a / b >= raw) ?? steps[steps.length - 1];
    const step = p / q * base;
    for (let k = Math.ceil(min / step - 0.000000001);k * step <= max + 0.000000001; k++)
      ticks.push([k * step, fractionLabel(k, p, q, unit === "pi" ? "π" : "")]);
    return { ticks, minor, step };
  }
  const step = niceStep2(max - min, target);
  for (let x = Math.ceil(min / step) * step;x <= max + 0.000000000001; x += step)
    ticks.push([x, fmtTick(x, step)]);
  return { ticks, minor, step };
}
function axesPrimitives2(vp, { grid = "#e5e7eb", axis = "#9ca3af", text = "#6b7280", ticks = true, target, xUnit, yUnit, xScale, yScale } = {}) {
  const out = [];
  const W = vp.width;
  const H = vp.height;
  const X = axisTicks(vp.f.xmin, vp.f.xmax, target ?? Math.max(4, Math.round(W / 80)), xUnit, xScale);
  const Y = axisTicks(vp.f.ymin, vp.f.ymax, target ?? Math.max(4, Math.round(H / 70)), yUnit, yScale);
  const colOf = (x) => Math.round(toPixelX(vp, x)) + 0.5;
  const rowOf = (y) => Math.round(toPixelY(vp, y)) + 0.5;
  const gx = X.ticks.map(([x]) => [colOf(x), 0, colOf(x), H]);
  const gy = Y.ticks.map(([y]) => [0, rowOf(y), W, rowOf(y)]);
  const minor = [...X.minor.map((x) => [colOf(x), 0, colOf(x), H]), ...Y.minor.map((y) => [0, rowOf(y), W, rowOf(y)])];
  if (grid && minor.length)
    out.push({ t: "path", subpaths: minor, stroke: grid, width: 1, alpha: 0.5, role: "grid" });
  if (grid)
    out.push({ t: "path", subpaths: [...gx, ...gy], stroke: grid, width: 1, role: "grid" });
  const ax = xScale !== "log" && vp.f.xmin <= 0 && vp.f.xmax >= 0 ? colOf(0) : null;
  const ay = yScale !== "log" && vp.f.ymin <= 0 && vp.f.ymax >= 0 ? rowOf(0) : null;
  const axes = [];
  if (ax !== null)
    axes.push([ax, 0, ax, H]);
  if (ay !== null)
    axes.push([0, ay, W, ay]);
  if (axes.length)
    out.push({ t: "path", subpaths: axes, stroke: axis, width: 1, role: "axis" });
  if (ticks) {
    const yLine = ay ?? H - 1;
    const xLine = ax ?? 1;
    const skipX = (x) => xScale !== "log" && Math.abs(x) <= X.step / 2;
    const skipY = (y) => yScale !== "log" && Math.abs(y) <= Y.step / 2;
    for (const [x, label] of X.ticks) {
      const p = colOf(x);
      if (!skipX(x) && p > 12 && p < W - 12)
        out.push({ t: "label", x: p, y: yLine, text: label, anchor: "s", color: text, size: 11, dx: 0, dy: 2, plain: true, value: x });
    }
    for (const [y, label] of Y.ticks) {
      const p = rowOf(y);
      if (!skipY(y) && p > 10 && p < H - 10)
        out.push({ t: "label", x: xLine, y: p, text: label, anchor: "e", color: text, size: 11, dx: 3, dy: 0, plain: true, value: y });
    }
  }
  return out;
}
var ANCHOR = {
  n: [0, -1],
  ne: [1, -1],
  e: [1, 0],
  se: [1, 1],
  s: [0, 1],
  sw: [-1, 1],
  w: [-1, 0],
  nw: [-1, -1],
  c: [0, 0]
};
function placement(anchor, gap = 6) {
  const [ax, ay] = ANCHOR[anchor] ?? ANCHOR.ne;
  return { ox: ax * gap, oy: ay * gap, align: ax < 0 ? "right" : ax > 0 ? "left" : "center", base: ay < 0 ? "bottom" : ay > 0 ? "top" : "middle" };
}
function paint2(ctx2d, prims, { scale = 1, background = "#fff", font = "system-ui, sans-serif", labels = true } = {}) {
  ctx2d.save();
  for (const p of prims) {
    if (p.t === "rects") {
      if (!p.rects.length)
        continue;
      ctx2d.globalAlpha = p.alpha ?? 1;
      ctx2d.fillStyle = p.fill;
      ctx2d.beginPath();
      for (let i = 0;i < p.rects.length; i += 4)
        ctx2d.rect(p.rects[i] * scale, p.rects[i + 1] * scale, p.rects[i + 2] * scale, p.rects[i + 3] * scale);
      ctx2d.fill();
    } else if (p.t === "path") {
      ctx2d.beginPath();
      for (const s of p.subpaths) {
        if (s.length < 4)
          continue;
        ctx2d.moveTo(s[0] * scale, s[1] * scale);
        for (let i = 2;i < s.length; i += 2)
          ctx2d.lineTo(s[i] * scale, s[i + 1] * scale);
        if (p.closed)
          ctx2d.closePath();
      }
      if (p.fill && (p.fillAlpha ?? 1) > 0) {
        ctx2d.globalAlpha = p.fillAlpha ?? 1;
        ctx2d.fillStyle = p.fill;
        ctx2d.fill("nonzero");
      }
      if (p.stroke) {
        ctx2d.globalAlpha = p.alpha ?? 1;
        ctx2d.strokeStyle = p.stroke;
        ctx2d.lineWidth = (p.width ?? 1) * scale;
        ctx2d.lineJoin = "round";
        ctx2d.lineCap = "round";
        ctx2d.setLineDash(p.dash ? p.dash.map((d) => d * scale) : []);
        ctx2d.stroke();
      }
    } else if (p.t === "dot") {
      ctx2d.globalAlpha = 1;
      ctx2d.setLineDash([]);
      ctx2d.beginPath();
      ctx2d.arc(p.x * scale, p.y * scale, p.r * scale, 0, 2 * Math.PI);
      ctx2d.fillStyle = p.fill === "background" ? background : p.fill;
      ctx2d.fill();
      ctx2d.lineWidth = (p.width ?? 1) * scale;
      ctx2d.strokeStyle = p.stroke;
      ctx2d.stroke();
    } else if (p.t === "label" && labels) {
      const { ox, oy, align, base } = placement(p.anchor, p.plain ? 2 : 6);
      ctx2d.globalAlpha = 1;
      ctx2d.font = `${(p.size ?? 14) * scale}px ${font}`;
      ctx2d.textAlign = align;
      ctx2d.textBaseline = base;
      const x = (p.x + ox + (p.dx ?? 0)) * scale;
      const y = (p.y + oy + (p.dy ?? 0)) * scale;
      if (!p.plain) {
        ctx2d.lineWidth = 3 * scale;
        ctx2d.strokeStyle = background;
        ctx2d.strokeText(p.text, x, y);
      }
      ctx2d.fillStyle = p.color ?? "#111";
      ctx2d.fillText(p.text, x, y);
    }
  }
  ctx2d.restore();
}
function drawScene2(ctx2d, vp, layers, options = {}) {
  const { scale = 1, background, axes } = options;
  if (background) {
    ctx2d.save();
    ctx2d.fillStyle = background;
    ctx2d.fillRect(0, 0, vp.width * scale, vp.height * scale);
    ctx2d.restore();
  }
  const prims = [...axes ? axesPrimitives2(vp, axes === true ? {} : axes) : [], ...primitives2(vp, layers, options)];
  paint2(ctx2d, prims, { ...options, background: background ?? "#fff" });
  return prims;
}
function mountLabels2(container, vp, layersOrPrims, { katex, className = "rm-labels" } = {}) {
  const prims = layersOrPrims.length && layersOrPrims[0]?.t ? layersOrPrims : primitives2(vp, layersOrPrims);
  let layer = container.querySelector(`:scope > .${className}`);
  if (!layer) {
    layer = document.createElement("div");
    layer.className = className;
    layer.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
    container.append(layer);
  }
  layer.replaceChildren();
  for (const p of prims) {
    if (p.t !== "label" || p.plain)
      continue;
    const el = document.createElement("div");
    const [ax, ay] = ANCHOR[p.anchor] ?? ANCHOR.ne;
    const tx = ax < 0 ? "-100%" : ax > 0 ? "0%" : "-50%";
    const ty = ay < 0 ? "-100%" : ay > 0 ? "0%" : "-50%";
    el.style.cssText = `position:absolute;left:${100 * p.x / vp.width}%;top:${100 * p.y / vp.height}%;transform:translate(calc(${tx} + ${ax * 6 + (p.dx ?? 0)}px), calc(${ty} + ${ay * 6 + (p.dy ?? 0)}px));color:${p.color ?? "inherit"};font-size:${p.size ?? 14}px;white-space:nowrap;line-height:1.1;text-shadow:0 0 3px var(--bg, #fff),0 0 3px var(--bg, #fff)`;
    if (katex && p.tex) {
      try {
        katex.render(p.tex, el, { throwOnError: false, displayMode: false });
      } catch {
        el.textContent = p.text;
      }
    } else
      el.textContent = p.text;
    layer.append(el);
  }
  return layer;
}
var r2 = (v) => Math.round(v * 100) / 100;
var esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function svgElements2(prims, { tex, font = "system-ui, sans-serif" } = {}) {
  const parts = [];
  for (const p of prims) {
    if (p.t === "rects") {
      if (!p.rects.length)
        continue;
      let d = "";
      for (let i = 0;i < p.rects.length; i += 4)
        d += `M${p.rects[i]} ${p.rects[i + 1]}h${p.rects[i + 2]}v${p.rects[i + 3]}h${-p.rects[i + 2]}z`;
      parts.push(`<path d="${d}" fill="${p.fill}"${p.alpha !== undefined && p.alpha !== 1 ? ` fill-opacity="${p.alpha}"` : ""} shape-rendering="crispEdges"/>`);
    } else if (p.t === "path") {
      let d = "";
      for (const s of p.subpaths) {
        if (s.length < 4)
          continue;
        d += `M${r2(s[0])} ${r2(s[1])}`;
        for (let i = 2;i < s.length; i += 2)
          d += `L${r2(s[i])} ${r2(s[i + 1])}`;
        if (p.closed)
          d += "Z";
      }
      if (!d)
        continue;
      const fill = p.fill && (p.fillAlpha ?? 1) > 0 ? `fill="${p.fill}" fill-opacity="${p.fillAlpha ?? 1}"` : `fill="none"`;
      const stroke = p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.width ?? 1}" stroke-linejoin="round" stroke-linecap="round"${p.dash ? ` stroke-dasharray="${p.dash.join(" ")}"` : ""}${p.alpha !== undefined && p.alpha !== 1 ? ` stroke-opacity="${p.alpha}"` : ""}` : "";
      parts.push(`<path d="${d}" ${fill}${stroke}/>`);
    } else if (p.t === "dot") {
      parts.push(`<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="${p.r}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.width ?? 1}"/>`);
    } else if (p.t === "label") {
      const [ax, ay] = ANCHOR[p.anchor] ?? ANCHOR.ne;
      const gap = p.plain ? 2 : 6;
      const x = p.x + ax * gap + (p.dx ?? 0);
      const y = p.y + ay * gap + (p.dy ?? 0);
      if (tex && p.tex && !p.plain) {
        const w = 240;
        const h = 60;
        const bx = ax < 0 ? x - w : ax > 0 ? x : x - w / 2;
        const by = ay < 0 ? y - h : ay > 0 ? y : y - h / 2;
        const justify = ax < 0 ? "flex-end" : ax > 0 ? "flex-start" : "center";
        const alignItems = ay < 0 ? "flex-end" : ay > 0 ? "flex-start" : "center";
        parts.push(`<foreignObject x="${r2(bx)}" y="${r2(by)}" width="${w}" height="${h}" overflow="visible"><div xmlns="http://www.w3.org/1999/xhtml" style="display:flex;width:${w}px;height:${h}px;justify-content:${justify};align-items:${alignItems};color:${p.color ?? "inherit"};font-size:${p.size ?? 14}px;line-height:1.1;white-space:nowrap">${tex(p.tex)}</div></foreignObject>`);
      } else {
        const anchor = ax < 0 ? "end" : ax > 0 ? "start" : "middle";
        const base = ay < 0 ? "text-after-edge" : ay > 0 ? "text-before-edge" : "central";
        parts.push(`<text x="${r2(x)}" y="${r2(y)}" fill="${p.color ?? "currentColor"}" font-size="${p.size ?? 14}" font-family="${esc(font)}" text-anchor="${anchor}" dominant-baseline="${base}"${p.plain ? "" : ` paint-order="stroke" stroke="#fff" stroke-width="3"`}>${esc(p.text)}</text>`);
      }
    }
  }
  return parts.join("");
}
function sceneSVG2(vp, layers, options = {}) {
  const { axes, background, width = vp.width, height = vp.height } = options;
  const prims = [...axes ? axesPrimitives2(vp, axes === true ? {} : axes) : [], ...primitives2(vp, layers, options)];
  const bg = background ? `<rect width="${vp.width}" height="${vp.height}" fill="${background}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${vp.width} ${vp.height}" style="max-width:100%;height:auto">${bg}<g>${svgElements2(prims, options)}</g></svg>`;
}
// ../shelf/graphics/src/render/tikz.js
function fmt(v, d) {
  let s = v.toFixed(d);
  if (s.includes("."))
    s = s.replace(/0+$/, "").replace(/\.$/, "");
  return s === "-0" ? "0" : s;
}
function colorKey(c) {
  if (c === undefined || c === null || c === "currentColor" || c === "inherit")
    return null;
  const s = String(c).trim();
  let m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(s);
  if (m)
    return (m[1] + m[1] + m[2] + m[2] + m[3] + m[3]).toUpperCase();
  m = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(s);
  if (m)
    return m[1].toUpperCase();
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(s);
  if (m)
    return m.slice(1, 4).map((x) => Math.min(255, +x).toString(16).padStart(2, "0")).join("").toUpperCase();
  if (/^[a-z]+(?:![0-9]+(?:![a-z]+)?)?$/i.test(s))
    return { name: s };
  return null;
}
function simplifyPolyline2(pts, tol) {
  const n = pts.length / 2;
  if (tol <= 0 || n <= 2)
    return pts;
  const keep = new Uint8Array(n);
  keep[0] = keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  const t2 = tol * tol;
  while (stack.length) {
    const [a, b] = stack.pop();
    const ax = pts[2 * a], ay = pts[2 * a + 1];
    const dx = pts[2 * b] - ax, dy = pts[2 * b + 1] - ay;
    const L2 = dx * dx + dy * dy;
    let best = -1, far = t2;
    for (let i = a + 1;i < b; i++) {
      const px = pts[2 * i] - ax, py = pts[2 * i + 1] - ay;
      let d2;
      if (L2 === 0)
        d2 = px * px + py * py;
      else {
        const c = px * dy - py * dx;
        d2 = c * c / L2;
        const t = (px * dx + py * dy) / L2;
        if (t < 0)
          d2 = px * px + py * py;
        else if (t > 1)
          d2 = (px - dx) ** 2 + (py - dy) ** 2;
      }
      if (d2 > far) {
        far = d2;
        best = i;
      }
    }
    if (best >= 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  const out = [];
  for (let i = 0;i < n; i++)
    if (keep[i])
      out.push(pts[2 * i], pts[2 * i + 1]);
  return out;
}
function mergeRects(rects) {
  const byRow = new Map;
  for (let i = 0;i < rects.length; i += 4) {
    const k = `${rects[i + 1]},${rects[i + 3]}`;
    if (!byRow.has(k))
      byRow.set(k, []);
    byRow.get(k).push([rects[i], rects[i + 2]]);
  }
  const out = [];
  for (const [k, list] of byRow) {
    const [y, h] = k.split(",").map(Number);
    list.sort((a, b) => a[0] - b[0]);
    let [x, w] = list[0];
    for (let i = 1;i < list.length; i++) {
      const [x2, w2] = list[i];
      if (x2 <= x + w + 0.000000001)
        w = Math.max(w, x2 + w2 - x);
      else {
        out.push(x, y, w, h);
        [x, w] = [x2, w2];
      }
    }
    out.push(x, y, w, h);
  }
  return out;
}
var TEX_ESC = { "\\": "\\textbackslash{}", "{": "\\{", "}": "\\}", $: "\\$", "&": "\\&", "#": "\\#", "%": "\\%", _: "\\_", "^": "\\^{}", "~": "\\~{}" };
var texEscape = (s) => String(s).replace(/[\\{}$&#%_^~]/g, (c) => TEX_ESC[c]);
function tikzElements2(vp, prims, options = {}) {
  const { pt = 0.5, simplify = 0.25, clip = true, background } = options;
  const W = vp.width;
  const H = vp.height;
  const { xmin, xmax, ymin, ymax } = vp.f;
  const sx = (xmax - xmin) / W;
  const sy = (ymax - ymin) / H;
  const d = options.precision ?? Math.max(0, Math.ceil(-Math.log10(Math.min(sx, sy) / 10)));
  const X = (px) => fmt(xmin + px * sx, d);
  const Y = (py) => fmt(ymax - py * sy, d);
  const P = (px, py) => `(${X(px)},${Y(py)})`;
  const L = (v) => `${fmt(v * pt, 2)}pt`;
  const colors = options.colors ?? new Map;
  const col = (c, fallback = null) => {
    const k = colorKey(c);
    if (k === null)
      return fallback;
    if (typeof k === "object")
      return k.name;
    if (!colors.has(k))
      colors.set(k, `rm${colors.size + 1}`);
    return colors.get(k);
  };
  const bg = () => col(background ?? "#fff", "white");
  const shapes = [];
  const labels = [];
  for (const p of prims) {
    if (p.t === "rects") {
      if (!p.rects.length)
        continue;
      const r = mergeRects(p.rects);
      const opts = [`fill=${col(p.fill, "black")}`];
      if (p.alpha !== undefined && p.alpha !== 1)
        opts.push(`fill opacity=${fmt(p.alpha, 3)}`);
      const items = [];
      for (let i = 0;i < r.length; i += 4)
        items.push(`${P(r[i], r[i + 1] + r[i + 3])} rectangle ${P(r[i] + r[i + 2], r[i + 1])}`);
      shapes.push(`\\fill[${opts.join(", ")}]
  ${wrap(items, 3)};`);
    } else if (p.t === "path") {
      const opts = [];
      const filled = p.fill && (p.fillAlpha ?? 1) > 0;
      if (filled) {
        opts.push(`fill=${col(p.fill, "black")}`);
        if ((p.fillAlpha ?? 1) !== 1)
          opts.push(`fill opacity=${fmt(p.fillAlpha, 3)}`);
      }
      if (p.stroke) {
        opts.push(`draw=${col(p.stroke, "black")}`, `line width=${L(p.width ?? 1)}`);
        if (p.dash)
          opts.push(`dash pattern=${p.dash.map((v, i) => `${i % 2 ? "off" : "on"} ${L(v)}`).join(" ")}`);
        if (p.alpha !== undefined && p.alpha !== 1)
          opts.push(`draw opacity=${fmt(p.alpha, 3)}`);
        opts.push("line join=round", "line cap=round");
      }
      if (!filled && !p.stroke)
        continue;
      if (p.role === "grid" || p.role === "axis")
        opts.splice(opts.indexOf("line join=round"), 2);
      if (p.ellipse) {
        const [cx, cy, rx, ry] = p.ellipse;
        shapes.push(`\\path[${opts.join(", ")}] ${P(cx, cy)} ellipse [x radius=${fmt(rx * sx, d)}, y radius=${fmt(ry * sy, d)}];`);
        continue;
      }
      const asPlot = options.pgfplots && !p.closed && !filled && !p.role;
      const parts = [];
      for (const s of p.subpaths) {
        if (s.length < 4)
          continue;
        const pts = p.closed ? s : simplifyPolyline2(s, simplify);
        if (asPlot) {
          const coords = [];
          for (let i = 0;i < pts.length; i += 2)
            coords.push(P(pts[i], pts[i + 1]));
          const uniq = coords.filter((c, i) => i === 0 || c !== coords[i - 1]);
          if (uniq.length >= 2)
            shapes.push(`\\addplot[${opts.join(", ")}, no marks] coordinates {
  ${wrap(uniq, 6)}
};`);
          continue;
        }
        const coords = [];
        for (let i = 0;i < pts.length; i += 2)
          coords.push(P(pts[i], pts[i + 1]));
        const uniq = coords.filter((c, i) => i === 0 || c !== coords[i - 1]);
        if (uniq.length < 2 && !p.closed)
          continue;
        parts.push(wrap(uniq, 6, " -- ") + (p.closed ? " -- cycle" : ""));
      }
      if (parts.length)
        shapes.push(`\\path[${opts.join(", ")}]
  ${parts.join(`
  `)};`);
    } else if (p.t === "dot") {
      const open = p.fill === "background" || p.fill !== p.stroke && colorKey(p.fill) !== null && colorKey(p.fill) === colorKey(background ?? "#fff");
      const fill = p.fill === "background" ? bg() : col(p.fill, open ? bg() : "black");
      shapes.push(`\\path[fill=${fill}, draw=${col(p.stroke, "black")}, line width=${L(p.width ?? 1)}] ${P(p.x, p.y)} circle [radius=${L(p.r)}];`);
    } else if (p.t === "label") {
      labels.push(p);
    }
  }
  const out = [];
  if (background)
    out.push(`\\fill[${bg()}] (${fmt(xmin, d)},${fmt(ymin, d)}) rectangle (${fmt(xmax, d)},${fmt(ymax, d)});`);
  if (options.before)
    out.push(...options.before);
  if (clip && shapes.length && !options.pgfplots) {
    out.push("\\begin{scope}", `  \\clip (${fmt(xmin, d)},${fmt(ymin, d)}) rectangle (${fmt(xmax, d)},${fmt(ymax, d)});`);
    out.push(...shapes.map((s) => "  " + s.replace(/\n/g, `
  `)));
    out.push("\\end{scope}");
  } else
    out.push(...shapes);
  if (options.after)
    out.push(...options.after);
  for (const p of labels) {
    if (options.labels === false && !p.plain)
      continue;
    const [ax, ay] = ANCHOR[p.anchor] ?? ANCHOR.ne;
    const gap = p.plain ? 2 : 6;
    const anchor = [ay < 0 ? "south" : ay > 0 ? "north" : "", ax > 0 ? "west" : ax < 0 ? "east" : ""].filter(Boolean).join(" ") || "center";
    const opts = [`anchor=${anchor}`, "inner sep=1pt"];
    const c = col(p.color);
    if (c)
      opts.push(`text=${c}`);
    const xs = ax * gap + (p.dx ?? 0);
    const ys = -(ay * gap + (p.dy ?? 0));
    if (xs)
      opts.push(`xshift=${L(xs)}`);
    if (ys)
      opts.push(`yshift=${L(ys)}`);
    const size = p.size ?? 14;
    const font = size <= 11 ? "\\scriptsize " : size <= 13 ? "\\footnotesize " : "";
    let body;
    if (p.plain && p.value !== undefined)
      body = `$${String(p.text).replace(/−/g, "-")}$`;
    else if (p.tex !== undefined && !p.plain)
      body = `$${p.tex}$`;
    else
      body = texEscape(p.text ?? "");
    out.push(`\\node[${opts.join(", ")}] at ${P(p.x, p.y)} {${font}${body}};`);
  }
  return out.join(`
`);
}
function wrap(items, per, sep = " ") {
  const lines = [];
  for (let i = 0;i < items.length; i += per)
    lines.push(items.slice(i, i + per).join(sep));
  return lines.join(sep.trim() ? `${sep.trimEnd()}
  ` : `
  `);
}
function tikzAxes2(vp, { grid = "#e5e7eb", axis = "#9ca3af", text = "#6b7280", ticks = true, target } = {}, { colors = new Map, pt = 0.5, precision } = {}) {
  const { xmin, xmax, ymin, ymax } = vp.f;
  const W = vp.width;
  const H = vp.height;
  const sx = niceStep2(xmax - xmin, target ?? Math.max(4, Math.round(W / 80)));
  const sy = niceStep2(ymax - ymin, target ?? Math.max(4, Math.round(H / 70)));
  const d = precision ?? Math.max(0, Math.ceil(-Math.log10(Math.min((xmax - xmin) / W, (ymax - ymin) / H) / 10)));
  const dx = Math.max(0, Math.ceil(-Math.log10(sx) - 0.000000001));
  const dy = Math.max(0, Math.ceil(-Math.log10(sy) - 0.000000001));
  const col = (c) => {
    const k = colorKey(c);
    if (k === null)
      return "black";
    if (typeof k === "object")
      return k.name;
    if (!colors.has(k))
      colors.set(k, `rm${colors.size + 1}`);
    return colors.get(k);
  };
  const xs = [];
  const ys = [];
  for (let i = Math.ceil(xmin / sx - 0.000000001);i * sx <= xmax + 0.000000000001; i++)
    xs.push(i * sx);
  for (let i = Math.ceil(ymin / sy - 0.000000001);i * sy <= ymax + 0.000000000001; i++)
    ys.push(i * sy);
  const [X0, X1, Y0, Y1] = [xmin, xmax, ymin, ymax].map((v) => fmt(v, d));
  const out = [];
  const labels = [];
  const w = `line width=${fmt(pt, 2)}pt`;
  if (grid) {
    const lines = [...xs.map((x) => `(${fmt(x, dx)},${Y0}) -- (${fmt(x, dx)},${Y1})`), ...ys.map((y) => `(${X0},${fmt(y, dy)}) -- (${X1},${fmt(y, dy)})`)];
    out.push(`\\draw[${col(grid)}, ${w}]
  ${lines.join(`
  `)};`);
  }
  const hasX = xmin <= 0 && xmax >= 0;
  const hasY = ymin <= 0 && ymax >= 0;
  const axes = [];
  if (hasX)
    axes.push(`(0,${Y0}) -- (0,${Y1})`);
  if (hasY)
    axes.push(`(${X0},0) -- (${X1},0)`);
  if (axes.length)
    out.push(`\\draw[${col(axis)}, ${w}]
  ${axes.join(`
  `)};`);
  if (ticks) {
    const yLine = hasY ? "0" : Y0;
    const xLine = hasX ? "0" : X0;
    const edgeX = 12 * ((xmax - xmin) / W);
    const edgeY = 10 * ((ymax - ymin) / H);
    for (const x of xs)
      if (Math.abs(x) > sx / 2 && x > xmin + edgeX && x < xmax - edgeX)
        labels.push(`\\node[anchor=north, inner sep=1pt, text=${col(text)}, yshift=-${fmt(2 * pt, 2)}pt] at (${fmt(x, dx)},${yLine}) {\\scriptsize $${fmt(x, dx)}$};`);
    for (const y of ys)
      if (Math.abs(y) > sy / 2 && y > ymin + edgeY && y < ymax - edgeY)
        labels.push(`\\node[anchor=west, inner sep=1pt, text=${col(text)}, xshift=${fmt(3 * pt, 2)}pt] at (${xLine},${fmt(y, dy)}) {\\scriptsize $${fmt(y, dy)}$};`);
  }
  return { lines: out, labels };
}
function scenePGFPlots2(vp, layers, options = {}) {
  const { axes, width = 10, standalone = false, comment = true } = options;
  const height = options.height ?? width * vp.height / vp.width;
  const prims = primitives2(vp, layers, options);
  const colors = new Map;
  const body = tikzElements2(vp, prims, { ...options, colors, pgfplots: true, clip: false });
  const d = Math.max(0, Math.ceil(-Math.log10(Math.min(vp.f.dx, vp.f.dy) / 10)));
  const keys = [`width=${fmt(width, 3)}cm`, `height=${fmt(height, 3)}cm`, "scale only axis", `xmin=${fmt(vp.f.xmin, d)}`, `xmax=${fmt(vp.f.xmax, d)}`, `ymin=${fmt(vp.f.ymin, d)}`, `ymax=${fmt(vp.f.ymax, d)}`];
  if (axes) {
    const zero = vp.f.xmin <= 0 && vp.f.xmax >= 0 && vp.f.ymin <= 0 && vp.f.ymax >= 0;
    keys.push(zero ? "axis lines=middle" : "axis lines=box", "grid=major", "major grid style={line width=0.25pt, draw=black!12}", "tick label style={font=\\scriptsize}", "axis line style={draw=black!45}");
  } else
    keys.push("hide axis");
  if (options.axisOptions)
    keys.push(options.axisOptions);
  const lines = [];
  if (comment)
    lines.push(`% @ratmath/graphics (PGFPlots): x in [${vp.xmin}, ${vp.xmax}], y in [${vp.ymin}, ${vp.ymax}]; needs \\pgfplotsset{compat=1.11} or later`);
  lines.push("\\begin{tikzpicture}");
  for (const [hex, name] of colors)
    lines.push(`\\definecolor{${name}}{HTML}{${hex}}`);
  lines.push(`\\begin{axis}[
  ${keys.join(`,
  `)}
]`, body, "\\end{axis}", "\\end{tikzpicture}");
  const pic = lines.join(`
`);
  if (!standalone)
    return pic;
  return ["\\documentclass[tikz,border=2pt]{standalone}", "\\usepackage{amsmath,amssymb}", "\\usepackage{pgfplots}", "\\pgfplotsset{compat=1.18}", options.preamble ?? "", "\\begin{document}", pic, "\\end{document}", ""].filter((l) => l !== "").join(`
`);
}
function sceneTikZ2(vp, layers, options = {}) {
  const { axes, width = 10, standalone = false, comment = true } = options;
  const height = options.height ?? width * vp.height / vp.width;
  const prims = primitives2(vp, layers, options);
  const colors = new Map;
  const pt = options.pt ?? 0.5;
  const ax = axes ? tikzAxes2(vp, axes === true ? {} : axes, { colors, pt, precision: options.precision }) : { lines: [], labels: [] };
  const body = tikzElements2(vp, prims, { ...options, colors, before: ax.lines, after: ax.labels });
  const xu = width / (vp.f.xmax - vp.f.xmin);
  const yu = height / (vp.f.ymax - vp.f.ymin);
  const lines = [];
  if (comment)
    lines.push(`% @ratmath/graphics: x in [${vp.xmin}, ${vp.xmax}], y in [${vp.ymin}, ${vp.ymax}], ${fmt(width, 3)}cm x ${fmt(height, 3)}cm`);
  lines.push(`\\begin{tikzpicture}[x=${fmt(xu, 5)}cm, y=${fmt(yu, 5)}cm]`);
  for (const [hex, name] of colors)
    lines.push(`\\definecolor{${name}}{HTML}{${hex}}`);
  lines.push(body, "\\end{tikzpicture}");
  const pic = lines.join(`
`);
  if (!standalone)
    return pic;
  return ["\\documentclass[tikz,border=2pt]{standalone}", "\\usepackage{amsmath,amssymb}", options.preamble ?? "", "\\begin{document}", pic, "\\end{document}", ""].filter((l) => l !== "").join(`
`);
}
// ../shelf/graphics/src/render/ascii.js
var SUB = { ascii: [2, 4], braille: [2, 4], blocks: [2, 2] };
var BRAILLE_BIT = [
  [1, 8],
  [2, 16],
  [4, 32],
  [64, 128]
];
var QUADRANT = [" ", "▘", "▝", "▀", "▖", "▌", "▞", "▛", "▗", "▚", "▐", "▜", "▄", "▙", "▟", "█"];
var TO_ASCII = {
  "⁰": "^0",
  "¹": "^1",
  "²": "^2",
  "³": "^3",
  "⁴": "^4",
  "⁵": "^5",
  "⁶": "^6",
  "⁷": "^7",
  "⁸": "^8",
  "⁹": "^9",
  "⁻": "^-",
  "ⁿ": "^n",
  "⁺": "^+",
  "≤": "<=",
  "≥": ">=",
  "≠": "!=",
  "·": "*",
  "×": "x",
  "±": "+-",
  "∓": "-+",
  "∞": "inf",
  "π": "pi",
  "θ": "theta",
  "α": "alpha",
  "β": "beta",
  "γ": "gamma",
  "δ": "delta",
  "Δ": "Delta",
  "ε": "eps",
  "λ": "lambda",
  "μ": "mu",
  "σ": "sigma",
  "φ": "phi",
  "ω": "omega",
  "∈": " in ",
  "∩": "&",
  "∪": "|",
  "→": "->",
  "√": "sqrt",
  "…": "...",
  "−": "-"
};
function asciiText2(s) {
  return String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ⁺]+/g, (run) => "^" + [...run].map((c) => TO_ASCII[c].slice(1)).join("")).replace(/[^\x00-\x7f]/g, (c) => TO_ASCII[c] ?? "?");
}
function hexRGB(c) {
  const s = String(c ?? "");
  let m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(s);
  if (m)
    return m.slice(1, 4).map((h) => parseInt(h + h, 16));
  m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(s);
  if (m)
    return m.slice(1, 4).map((h) => parseInt(h, 16));
  return null;
}
function asciiElements2(vp, prims, options = {}) {
  const mode = options.mode ?? "ascii";
  if (!SUB[mode])
    throw new RangeError(`unknown text mode "${mode}" (ascii, braille or blocks)`);
  const [sw, sh] = SUB[mode];
  const W = vp.width;
  const H = vp.height;
  const cols = options.cols ?? 72;
  const rows = options.rows ?? Math.max(1, Math.round(cols * H / W / 2));
  if (!(Number.isInteger(cols) && cols > 0 && Number.isInteger(rows) && rows > 0))
    throw new RangeError("cols and rows must be positive integers");
  const SW = cols * sw;
  const SH = rows * sh;
  const gx = SW / W;
  const gy = SH / H;
  const cx = cols / W;
  const cy = rows / H;
  const N = cols * rows;
  const uni = mode !== "ascii";
  const bg = hexRGB(options.background ?? "#fff")?.join();
  const ink = new Uint8Array(SW * SH);
  const inkColor = new Array(N);
  const dirC = new Float64Array(N);
  const dirS = new Float64Array(N);
  const dirW = new Float64Array(N);
  const fill = new Array(N);
  const axis = new Uint8Array(N);
  const dots = new Array(N);
  const text = new Array(N);
  const inkAt = (sx, sy, color) => {
    if (sx < 0 || sy < 0 || sx >= SW || sy >= SH)
      return -1;
    ink[sy * SW + sx] = 1;
    const k = Math.floor(sy / sh) * cols + Math.floor(sx / sw);
    inkColor[k] = color;
    return k;
  };
  const segment = (x0, y0, x1, y1, color, dash, s0) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0) * gx, Math.abs(y1 - y0) * gy) * 2));
    const vx = (x1 - x0) * cx;
    const vy = -(y1 - y0) * cy * 2;
    const vl = Math.hypot(vx, vy);
    const c2 = vl ? (vx * vx - vy * vy) / (vl * vl) : 0;
    const s2 = vl ? 2 * vx * vy / (vl * vl) : 0;
    const period = dash ? dash.reduce((a, b) => a + b, 0) : 0;
    for (let i = 0;i <= steps; i++) {
      const t = i / steps;
      if (period > 0) {
        let pos = (s0 + t * len) % period;
        let on = true;
        for (let j = 0;j < dash.length; j++) {
          if (pos < dash[j])
            break;
          pos -= dash[j];
          on = !on;
        }
        if (!on)
          continue;
      }
      const k = inkAt(Math.floor((x0 + t * (x1 - x0)) * gx), Math.floor((y0 + t * (y1 - y0)) * gy), color);
      if (k >= 0 && vl) {
        dirC[k] += c2;
        dirS[k] += s2;
        dirW[k] += 1;
      }
    }
    return s0 + len;
  };
  const fillPath = (subpaths, color) => {
    const edges = [];
    for (const s of subpaths) {
      const n = s.length / 2;
      for (let i = 0;i < n; i++) {
        const j = (i + 1) % n;
        edges.push([s[2 * i], s[2 * i + 1], s[2 * j], s[2 * j + 1]]);
      }
    }
    for (let r = 0;r < rows; r++) {
      const y = (r + 0.5) / cy;
      const xs = [];
      for (const [x0, y0, x1, y1] of edges) {
        if (y0 <= y === y1 <= y)
          continue;
        xs.push([x0 + (y - y0) * (x1 - x0) / (y1 - y0), y1 > y0 ? 1 : -1]);
      }
      if (!xs.length)
        continue;
      xs.sort((a, b) => a[0] - b[0]);
      let w = 0;
      let e = 0;
      for (let c = 0;c < cols; c++) {
        const x = (c + 0.5) / cx;
        while (e < xs.length && xs[e][0] <= x)
          w += xs[e++][1];
        if (w !== 0)
          fill[r * cols + c] = color;
      }
    }
  };
  const labels = [];
  for (const p of prims) {
    if (p.t === "path") {
      if (p.role === "grid")
        continue;
      if (p.role === "axis") {
        for (const s of p.subpaths) {
          const vertical = Math.abs(s[2] - s[0]) < Math.abs(s[3] - s[1]);
          if (vertical) {
            const c = Math.min(cols - 1, Math.max(0, Math.floor(s[0] * cx)));
            for (let r = 0;r < rows; r++)
              axis[r * cols + c] |= 2;
          } else {
            const r = Math.min(rows - 1, Math.max(0, Math.floor(s[1] * cy)));
            for (let c = 0;c < cols; c++)
              axis[r * cols + c] |= 1;
          }
        }
        continue;
      }
      if (p.fill && (p.fillAlpha ?? 1) > 0 && p.closed)
        fillPath(p.subpaths.filter((s) => s.length >= 6), p.fill);
      if (!p.stroke)
        continue;
      for (const s of p.subpaths) {
        if (s.length < 4)
          continue;
        let at = 0;
        const n = s.length / 2;
        for (let i = 0;i + 1 < n; i++)
          at = segment(s[2 * i], s[2 * i + 1], s[2 * i + 2], s[2 * i + 3], p.stroke, p.dash, at);
        if (p.closed)
          segment(s[2 * n - 2], s[2 * n - 1], s[0], s[1], p.stroke, p.dash, at);
      }
    } else if (p.t === "rects") {
      const solid = (p.alpha ?? 1) >= 0.5;
      for (let i = 0;i < p.rects.length; i += 4) {
        const [x, y, w, h] = [p.rects[i], p.rects[i + 1], p.rects[i + 2], p.rects[i + 3]];
        if (solid) {
          for (let sy = Math.floor(y * gy);sy < Math.ceil((y + h) * gy - 0.000000001); sy++) {
            for (let sx = Math.floor(x * gx);sx < Math.ceil((x + w) * gx - 0.000000001); sx++)
              inkAt(sx, sy, p.fill);
          }
        } else {
          for (let r = Math.floor(y * cy);r < Math.ceil((y + h) * cy - 0.000000001); r++) {
            for (let c = Math.floor(x * cx);c < Math.ceil((x + w) * cx - 0.000000001); c++)
              if (r >= 0 && c >= 0 && r < rows && c < cols)
                fill[r * cols + c] = p.fill;
          }
        }
      }
    } else if (p.t === "dot") {
      const c = Math.floor(p.x * cx);
      const r = Math.floor(p.y * cy);
      if (c < 0 || r < 0 || c >= cols || r >= rows)
        continue;
      const open = p.fill === "background" || p.fill !== p.stroke && hexRGB(p.fill)?.join() === bg;
      dots[r * cols + c] = { open, color: p.stroke ?? p.fill };
    } else if (p.t === "label") {
      labels.push(p);
    }
  }
  if (options.labels !== false) {
    const sorted = [...labels.filter((p) => !p.plain), ...labels.filter((p) => p.plain)];
    for (const p of sorted) {
      let s = p.plain ? String(p.text) : texToText2(p.tex ?? p.text ?? "");
      if (!uni)
        s = asciiText2(s);
      const chars = [...s];
      if (!chars.length)
        continue;
      const [ax, ay] = ANCHOR[p.anchor] ?? ANCHOR.ne;
      const c0 = Math.floor((p.x + (p.dx ?? 0)) * cx);
      let r = Math.floor((p.y + (p.dy ?? 0)) * cy) + ay;
      let start = ax > 0 ? c0 + 1 : ax < 0 ? c0 - chars.length : c0 - Math.floor(chars.length / 2);
      r = Math.min(rows - 1, Math.max(0, r));
      start = Math.min(cols - chars.length, Math.max(0, start));
      const busy = (st) => {
        for (let i = 0;i < chars.length; i++) {
          const k = r * cols + st + i;
          if (st + i < 0 || st + i >= cols || text[k])
            return true;
          if (p.plain && (dots[k] || inkCell(k)))
            return true;
        }
        return false;
      };
      let at = null;
      if (!busy(start))
        at = start;
      else if (!p.plain) {
        for (let d = 1;d < cols && at === null; d++) {
          if (start + d + chars.length <= cols && !busy(start + d))
            at = start + d;
          else if (start - d >= 0 && !busy(start - d))
            at = start - d;
        }
      }
      if (at === null)
        continue;
      const taken = (k) => text[k] || dots[k] || inkCell(k);
      if (p.plain && (at > 0 && taken(r * cols + at - 1) || at + chars.length < cols && taken(r * cols + at + chars.length)))
        continue;
      chars.forEach((ch, i) => text[r * cols + at + i] = { ch, color: p.color, plain: p.plain });
    }
  }
  function inkCell(k) {
    const r = Math.floor(k / cols);
    const c = k % cols;
    for (let j = 0;j < sh; j++)
      for (let i = 0;i < sw; i++)
        if (ink[(r * sh + j) * SW + c * sw + i])
          return true;
    return false;
  }
  const glyphOfInk = (r, c, k) => {
    let bits = 0;
    let count = 0;
    let my = 0;
    const pts = [];
    for (let j = 0;j < sh; j++) {
      for (let i = 0;i < sw; i++) {
        if (!ink[(r * sh + j) * SW + c * sw + i])
          continue;
        count++;
        pts.push([i, j]);
        my += j;
        if (mode === "braille")
          bits |= BRAILLE_BIT[j][i];
        else if (mode === "blocks")
          bits |= 1 << j * 2 + i;
      }
    }
    if (!count)
      return null;
    if (mode === "braille")
      return String.fromCodePoint(10240 + bits);
    if (mode === "blocks")
      return QUADRANT[bits];
    let C, S;
    if (dirW[k] > 0) {
      C = dirC[k];
      S = dirS[k];
    } else {
      const near = [];
      for (let j = (r - 1) * sh;j < (r + 2) * sh; j++) {
        if (j < 0 || j >= SH)
          continue;
        for (let i = (c - 1) * sw;i < (c + 2) * sw; i++)
          if (i >= 0 && i < SW && ink[j * SW + i])
            near.push([i, j]);
      }
      let nx = 0, ny = 0;
      for (const [i, j] of near) {
        nx += i;
        ny += j;
      }
      nx /= near.length;
      ny /= near.length;
      let xx = 0, yy = 0, xy = 0;
      for (const [i, j] of near) {
        xx += (i - nx) ** 2;
        yy += (j - ny) ** 2;
        xy += -(i - nx) * (j - ny);
      }
      C = xx - yy;
      S = 2 * xy;
      if (near.length < 3 || Math.hypot(C, S) < 0.35 * (xx + yy))
        return count >= 6 ? "#" : count === 1 ? pts[0][1] >= sh / 2 ? "." : "'" : "*";
    }
    const deg = Math.atan2(S, C) * 90 / Math.PI;
    if (Math.abs(deg) < 22.5) {
      return my / count >= sh - 1 && dirW[k] > 0 ? "_" : "-";
    }
    if (Math.abs(deg) > 67.5)
      return "|";
    return deg > 0 ? "/" : "\\";
  };
  const AX = uni ? [" ", "─", "│", "┼"] : [" ", "-", "|", "+"];
  const FILL = uni ? "░" : ".";
  const grid = [];
  for (let r = 0;r < rows; r++) {
    const line = [];
    for (let c = 0;c < cols; c++) {
      const k = r * cols + c;
      if (text[k])
        line.push([text[k].ch, text[k].color]);
      else if (dots[k])
        line.push([dots[k].open ? uni ? "○" : "O" : uni ? "●" : "@", dots[k].color]);
      else {
        const g = glyphOfInk(r, c, k);
        if (g)
          line.push([g, inkColor[k]]);
        else if (axis[k])
          line.push([AX[axis[k]], options.axisColor ?? "#9ca3af"]);
        else if (fill[k])
          line.push([FILL, fill[k]]);
        else
          line.push([" ", null]);
      }
    }
    grid.push(line);
  }
  const border = options.border;
  const paintLine = (cells) => {
    if (!options.color)
      return cells.map((x) => x[0]).join("");
    let s = "";
    let cur = null;
    for (const [ch, color] of cells) {
      const rgb = ch === " " ? null : hexRGB(color);
      const key = rgb ? rgb.join(";") : null;
      if (key !== cur) {
        s += key ? `\x1B[38;2;${key}m` : "\x1B[0m";
        cur = key;
      }
      s += ch;
    }
    return cur ? s + "\x1B[0m" : s;
  };
  let lines = grid.map(paintLine);
  if (border) {
    const [h, v, tl, tr, bl, br] = uni ? ["─", "│", "┌", "┐", "└", "┘"] : ["-", "|", "+", "+", "+", "+"];
    lines = [tl + h.repeat(cols) + tr, ...lines.map((l) => v + l + v), bl + h.repeat(cols) + br];
  } else
    lines = lines.map((l) => l.replace(/\s+$/, ""));
  return lines.join(`
`);
}
function sceneASCII2(vp, layers, options = {}) {
  const { axes } = options;
  const prims = [...axes ? axesPrimitives2(vp, axes === true ? {} : axes) : [], ...primitives2(vp, layers, options)];
  return asciiElements2(vp, prims, options);
}
export { isFinite, floorDiv, ceilDiv, bitLength, context, WHOLE, resetClipped, wasClipped, fromRational2, fromBounds, exports_interval, toAst2, isRationalOnly2, constValue, integerExponent, compileFloat2, compileInterval2, compileExact2, paramsToRational, paramsToFloat, paramsToIntervals2, logScale2, viewport2, precisionFor2, columnInterval, columnRationals2, rowSpan, toPixelX, toPixelY, squareFree2, Surd2, surd2, sqrt3, linearForm2, Point2, Line2, Polygon2, Circle2, point2, line2, segment2, ray2, polygon2, circle2, circumcircle2, dist22, distance3, midpoint2, orientation2, parallel2, perpendicular2, bisector2, project2, reflect2, signedArea2, isSimple2, area2, centroid2, locate2, convexHull2, intersect2, shade2, markerList2, drawMarkers2, PALETTE2, label2, texToText2, primitives2, niceStep2, axesPrimitives2, ANCHOR, paint2, drawScene2, mountLabels2, svgElements2, sceneSVG2, simplifyPolyline2, tikzElements2, tikzAxes2, scenePGFPlots2, sceneTikZ2, asciiText2, asciiElements2, sceneASCII2 };

//# debugId=7458B3982F7A1E9564756E2164756E21
//# sourceMappingURL=chunk-99wa91nm.js.map
