import {
  Rational,
  RationalInterval,
  Integer,
  parseNumber
} from "./chunk-mzfj4et8.js";
import {
  binomial3,
  Random2,
  rng2,
  permutations2,
  combinations2,
  words2
} from "./chunk-v2ks5y28.js";
import {
  enclose2,
  constants2,
  erfFloat2
} from "./chunk-jd3f32ev.js";

// ../shelf/stats/src/num.js
class StatsError2 extends Error {
  constructor(code, message) {
    super(message);
    this.name = "StatsError";
    this.code = code;
  }
}
var refuse = (code, message) => {
  throw new StatsError2(code, message);
};
var Q = (n, d = 1n) => new Rational(BigInt(n), BigInt(d));
var ZERO = Q(0);
var ONE = Q(1);
var TWO = Q(2);
var HALF = Q(1, 2);
var isQ = (v) => v instanceof Rational;
function numberToQ(v, what) {
  if (!Number.isFinite(v))
    refuse("not-a-number", `${what} must be a finite number, got ${v}`);
  if (Number.isInteger(v) && Math.abs(v) < 1000000000000000000000)
    return new Rational(BigInt(v));
  const text = String(v);
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(text);
  if (!m)
    refuse("not-a-number", `cannot read ${text} as a number`);
  const digits = BigInt(m[2] + (m[3] ?? ""));
  const exp = Number(m[4] ?? 0) - (m[3]?.length ?? 0);
  const q = exp >= 0 ? new Rational(digits * 10n ** BigInt(exp)) : new Rational(digits, 10n ** BigInt(-exp));
  return m[1] ? q.negate() : q;
}
function toQ2(v, what = "a value") {
  if (v instanceof Rational)
    return v;
  if (v instanceof RationalInterval) {
    if (v.low.equals(v.high))
      return v.low;
    refuse("needs-exact", `${what} must be an exact number here, not an interval`);
  }
  if (typeof v === "bigint")
    return new Rational(v);
  if (typeof v === "number")
    return numberToQ(v, what);
  if (typeof v === "string") {
    const t = v.trim();
    const sci = /^(-?\d+(?:\.\d+)?)e([+-]?\d+)$/i.exec(t);
    try {
      if (sci) {
        const e = Number(sci[2]);
        const scale = e >= 0 ? new Rational(10n ** BigInt(e)) : new Rational(1n, 10n ** BigInt(-e));
        return Rational.from(sci[1]).multiply(scale);
      }
      return Rational.from(t);
    } catch {
      refuse("not-a-number", `cannot read "${v}" as an exact number for ${what}`);
    }
  }
  if (v && typeof v === "object" && typeof v.numerator === "bigint" && typeof v.denominator === "bigint")
    return new Rational(v.numerator, v.denominator);
  if (v && typeof v === "object" && typeof v.value === "bigint")
    return new Rational(v.value);
  return refuse("not-a-number", `${what} must be a number, got ${describe(v)}`);
}
var describe = (v) => v === null || v === undefined ? String(v) : typeof v === "object" ? v.constructor?.name ?? "object" : `${typeof v} ${String(v)}`;
function toValue2(v, what = "a data value") {
  if (v instanceof RationalInterval)
    return v.low.equals(v.high) ? v.low : v;
  if (Array.isArray(v) && v.length === 2)
    return interval2(toQ2(v[0], what), toQ2(v[1], what));
  if (typeof v === "string" && /[:[]/.test(v)) {
    try {
      const parsed = parseNumber(v.trim());
      if (parsed instanceof RationalInterval)
        return parsed.low.equals(parsed.high) ? parsed.low : parsed;
      return toQ2(parsed, what);
    } catch {
      refuse("not-a-number", `cannot read "${v}" as a number or an interval for ${what}`);
    }
  }
  return toQ2(v, what);
}
var interval2 = (lo, hi) => lo.compareTo(hi) <= 0 ? new RationalInterval(lo, hi) : new RationalInterval(hi, lo);
var lowOf = (v) => v instanceof RationalInterval ? v.low : v;
var highOf = (v) => v instanceof RationalInterval ? v.high : v;
var asIv = (v) => v instanceof RationalInterval ? v : new RationalInterval(v, v);
var tidy = (iv) => iv.low.equals(iv.high) ? iv.low : iv;
var add2 = (a, b) => isQ(a) && isQ(b) ? a.add(b) : tidy(asIv(a).add(asIv(b)));
var sub2 = (a, b) => isQ(a) && isQ(b) ? a.subtract(b) : tidy(asIv(a).subtract(asIv(b)));
var mul2 = (a, b) => isQ(a) && isQ(b) ? a.multiply(b) : tidy(asIv(a).multiply(asIv(b)));
var div2 = (a, b) => {
  if (isQ(a) && isQ(b)) {
    if (b.numerator === 0n)
      refuse("division-by-zero", "division by zero");
    return a.divide(b);
  }
  const d = asIv(b);
  if (d.low.numerator <= 0n && d.high.numerator >= 0n)
    refuse("division-by-zero", `cannot divide by an interval that contains 0 (${d})`);
  return tidy(asIv(a).divide(d));
};
var neg2 = (a) => isQ(a) ? a.negate() : new RationalInterval(a.high.negate(), a.low.negate());
var square = (a) => {
  if (isQ(a))
    return a.multiply(a);
  const l = a.low.multiply(a.low);
  const h = a.high.multiply(a.high);
  if (a.low.numerator <= 0n && a.high.numerator >= 0n)
    return interval2(ZERO, max2(l, h));
  return interval2(min2(l, h), max2(l, h));
};
var min2 = (a, b) => a.compareTo(b) <= 0 ? a : b;
var max2 = (a, b) => a.compareTo(b) >= 0 ? a : b;
var isqrt = (n) => {
  if (n < 2n)
    return n;
  let x = 1n << BigInt(n.toString(2).length + 1 >> 1);
  for (;; ) {
    const y = x + n / x >> 1n;
    if (y >= x)
      return x;
    x = y;
  }
};
function sqrt2(v, bits = 96) {
  if (!isQ(v) && !(v instanceof RationalInterval))
    v = toValue2(v, "the number");
  if (isQ(v)) {
    if (v.numerator < 0n)
      refuse("domain", `the square root of a negative number (${v})`);
    const n = isqrt(v.numerator);
    const d = isqrt(v.denominator);
    if (n * n === v.numerator && d * d === v.denominator)
      return new Rational(n, d);
    return enclose2.sqrt(v, bits);
  }
  const lo = v.low.numerator < 0n ? ZERO : v.low;
  if (v.high.numerator < 0n)
    refuse("domain", `the square root of a negative interval (${v})`);
  return interval2(lowOf(sqrt2(lo, bits)), highOf(sqrt2(v.high, bits)));
}
var toNumber2 = (v) => isQ(v) ? v.toNumber() : v instanceof RationalInterval ? v.low.add(v.high).divide(TWO).toNumber() : Number(v);
var pow10 = (n) => 10n ** BigInt(n);
function fixed(q, digits) {
  const scaled = q.multiply(new Rational(pow10(digits)));
  const twice = scaled.multiply(TWO);
  const neg0 = twice.numerator < 0n;
  const a = neg0 ? twice.negate() : twice;
  const r = (a.numerator / a.denominator + 1n) / 2n;
  let s = r.toString().padStart(digits + 1, "0");
  if (digits > 0)
    s = `${s.slice(0, -digits)}.${s.slice(-digits)}`;
  return neg0 && r !== 0n ? `-${s}` : s;
}
function show2(v, digits = 6) {
  if (typeof v === "number")
    return String(Number(v.toPrecision(digits + 1)));
  if (isQ(v))
    return v.denominator === 1n ? v.toString() : fixed(v, digits);
  if (!(v instanceof RationalInterval))
    return String(v);
  if (v.low.equals(v.high))
    return show2(v.low, digits);
  for (let d = digits;d >= 0; d--) {
    const a = fixed(v.low, d);
    const b = fixed(v.high, d);
    if (a === b)
      return d === digits ? a : `${a}…`;
  }
  return `[${fixed(v.low, digits)}, ${fixed(v.high, digits)}]`;
}
function compare2(value, level) {
  const l = toQ2(level, "the level");
  if (highOf(value).compareTo(l) < 0)
    return "below";
  if (lowOf(value).compareTo(l) > 0)
    return "above";
  if (isQ(value))
    return "equal";
  return "too close to call";
}
function whole(v, what, { min: least = 0 } = {}) {
  const q = typeof v === "number" || typeof v === "bigint" ? v : toQ2(v, what);
  const n = typeof q === "object" ? q.denominator === 1n ? Number(q.numerator) : NaN : Number(q);
  if (!Number.isSafeInteger(n) || n < least)
    refuse("bad-argument", `${what} must be a whole number${least > 0 ? ` of at least ${least}` : least === 0 ? " that is not negative" : ""}, got ${String(v)}`);
  return n;
}
function probability(v, what = "a probability") {
  const q = toQ2(v, what);
  if (q.numerator < 0n || q.compareTo(ONE) > 0)
    refuse("bad-argument", `${what} must lie between 0 and 1, got ${q}`);
  return q;
}
// ../shelf/stats/src/finite.js
function keyOf(o) {
  if (o instanceof Rational)
    return `q${o.numerator}/${o.denominator}`;
  if (o instanceof Integer)
    return `q${o.value}/1`;
  switch (typeof o) {
    case "number":
      return Number.isSafeInteger(o) ? `q${o}/1` : Number.isFinite(o) ? keyOf(toQ2(o)) : `n${o}`;
    case "bigint":
      return `q${o}/1`;
    case "string":
      return `s${o}`;
    case "boolean":
      return `b${o}`;
    case "undefined":
      return "u";
    default:
      if (o === null)
        return "null";
      if (Array.isArray(o))
        return `[${o.map(member).join("")}]`;
      if (o instanceof RationalInterval)
        return `i${keyOf(o.low)}:${keyOf(o.high)}`;
      if (o instanceof Set)
        return `{${[...new Set([...o].map(member))].sort().join("")}}`;
      return `o${JSON.stringify(o, objectValue)}`;
  }
}
var member = (o) => {
  const k = keyOf(o);
  return `${k.length}:${k}`;
};
function objectValue(k, v) {
  const raw = k === "" ? v : this[k];
  return typeof raw === "string" || typeof raw === "bigint" || typeof raw === "number" || typeof raw === "boolean" || raw instanceof Rational || raw instanceof Integer || raw instanceof RationalInterval ? keyOf(raw) : v;
}
var numeric = (o, what) => {
  if (o instanceof Rational)
    return o;
  if (o instanceof Integer || typeof o === "number" || typeof o === "bigint")
    return toQ2(o, what);
  if (typeof o === "boolean")
    return o ? ONE : ZERO;
  return refuse("not-numeric", `${what} needs numbers, but an outcome is ${showOutcome(o)}; use map(f) to turn outcomes into numbers`);
};
var showOutcome = (o) => Array.isArray(o) ? `(${o.map(showOutcome).join(", ")})` : o instanceof Set ? `{${[...o].map(showOutcome).join(", ")}}` : String(o);
var LIMIT = 2000000;
var PRODUCT = Symbol("product");
function layout(dist) {
  const entries = dist.entries;
  const den = entries.reduce((l, [, p]) => l * p.denominator / gcd(l, p.denominator), 1n);
  const outs = entries.map((e) => e[0]);
  const w = entries.map(([, p]) => p.numerator * den / p.denominator);
  const index = new Map(outs.map((o, i) => [keyOf(o), i]));
  return Object.freeze({ dist, outs, w, den, index, uniform: w.every((x) => x === 1n) });
}

class Finite2 {
  #index;
  #parts = null;
  #count = 0n;
  #den = 1n;
  #uniform = false;
  #listed = null;
  constructor(entries, { normalize = false, [PRODUCT]: parts } = {}) {
    if (parts) {
      this.#parts = Object.freeze(parts.map(layout));
      this.#count = this.#parts.reduce((n, f) => n * BigInt(f.outs.length), 1n);
      this.#den = this.#parts.reduce((n, f) => n * f.den, 1n);
      this.#uniform = this.#parts.every((f) => f.uniform);
      Object.freeze(this);
      return;
    }
    const index = new Map;
    const list = [];
    for (const [o, w] of entries) {
      const p = w instanceof Rational ? w : toQ2(w, "a probability");
      if (p.numerator < 0n)
        refuse("bad-argument", `a probability cannot be negative (${p} for ${showOutcome(o)})`);
      if (p.numerator === 0n)
        continue;
      const k = keyOf(o);
      const at = index.get(k);
      if (at === undefined) {
        index.set(k, list.length);
        list.push([o, p]);
      } else
        list[at][1] = list[at][1].add(p);
    }
    let total = ZERO;
    for (const [, p] of list)
      total = total.add(p);
    if (total.numerator === 0n)
      refuse("bad-argument", "a distribution needs at least one outcome with positive probability");
    if (!total.equals(ONE)) {
      if (!normalize)
        refuse("bad-argument", `the probabilities add up to ${total}, not 1; pass { normalize: true } to rescale them`);
      for (const e of list)
        e[1] = e[1].divide(total);
    }
    Object.defineProperty(this, "entries", { value: Object.freeze(list.map((e) => Object.freeze(e))), enumerable: true });
    this.#index = index;
    Object.freeze(this);
  }
  get entries() {
    if (!this.#listed) {
      this.#tooMany("list every outcome");
      const list = [];
      this.#scan((t, w) => void list.push(Object.freeze([t, this.#q(w)])));
      this.#listed = Object.freeze(list);
    }
    return this.#listed;
  }
  get size() {
    return this.#parts ? Number(this.#count) : this.entries.length;
  }
  get count() {
    return this.#parts ? this.#count : BigInt(this.entries.length);
  }
  get factors() {
    return this.#parts ? this.#parts.map((f) => f.dist) : null;
  }
  get outcomes() {
    return this.entries.map((e) => e[0]);
  }
  *each() {
    if (!this.#parts)
      return yield* this.entries;
    const k = this.#parts.length;
    const d = new Array(k).fill(0);
    for (;; ) {
      let w = 1n;
      const t = this.#parts.map((f, i) => (w *= f.w[d[i]], f.outs[d[i]]));
      yield [t, this.#q(w)];
      let i = k - 1;
      while (i >= 0 && ++d[i] === this.#parts[i].outs.length)
        d[i--] = 0;
      if (i < 0)
        return;
    }
  }
  #q(w) {
    return new Rational(w, this.#den);
  }
  #tooMany(what) {
    if (this.#count > BigInt(LIMIT))
      refuse("too-large", `this product has ${this.#count} outcomes, too many to ${what} (the limit is ${LIMIT}); ask for what you need instead: p(outcome), prob(event), map(f), marginal(i), sumOf(n), sample(rng) and each() all work without listing the outcomes`);
  }
  #notNumeric(what) {
    return numeric(this.#parts.map((f) => f.outs[0]), what);
  }
  #scan(visit) {
    const parts = this.#parts;
    const k = parts.length;
    const d = new Array(k).fill(0);
    const t = parts.map((f) => f.outs[0]);
    const uniform = this.#uniform;
    const pw = new Array(k);
    const prefix = (from) => {
      for (let j = from;j < k; j++)
        pw[j] = (j ? pw[j - 1] : 1n) * parts[j].w[d[j]];
    };
    if (!uniform)
      prefix(0);
    for (;; ) {
      if (visit(t.slice(), uniform ? 1n : pw[k - 1]))
        return;
      let i = k - 1;
      while (i >= 0 && ++d[i] === parts[i].outs.length) {
        d[i] = 0;
        t[i] = parts[i].outs[0];
        i--;
      }
      if (i < 0)
        return;
      t[i] = parts[i].outs[d[i]];
      if (!uniform)
        prefix(i);
    }
  }
  #weigh(holds) {
    if (this.#uniform) {
      let n = 0;
      this.#scan((t) => {
        if (holds(t))
          n++;
      });
      return BigInt(n);
    }
    let s = 0n;
    this.#scan((t, w) => {
      if (holds(t))
        s += w;
    });
    return s;
  }
  #position(o) {
    if (!Array.isArray(o) || o.length !== this.#parts.length)
      return -1n;
    let r = 0n;
    for (let i = 0;i < o.length; i++) {
      const f = this.#parts[i];
      const at = f.index.get(keyOf(o[i]));
      if (at === undefined)
        return -1n;
      r = r * BigInt(f.outs.length) + BigInt(at);
    }
    return r;
  }
  #holds(event) {
    if (typeof event === "function")
      return event;
    if (event instanceof Set) {
      const keys = new Set([...event].map(keyOf));
      return (o) => keys.has(keyOf(o));
    }
    const k = keyOf(event);
    return (o) => keyOf(o) === k;
  }
  #members(event) {
    const seen = new Map;
    for (const o of event instanceof Set ? event : [event]) {
      const at = this.#position(o);
      if (at >= 0n && !seen.has(at))
        seen.set(at, this.#parts.map((f, i) => f.outs[f.index.get(keyOf(o[i]))]));
    }
    return [...seen.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1).map((e) => e[1]);
  }
  p(outcome) {
    if (this.#parts) {
      if (this.#position(outcome) < 0n)
        return ZERO;
      return this.#parts.reduce((s, f, i) => s.multiply(f.dist.p(outcome[i])), ONE);
    }
    const at = this.#index.get(keyOf(outcome));
    return at === undefined ? ZERO : this.entries[at][1];
  }
  prob(event, given) {
    if (given !== undefined && this.#parts) {
      const g = this.#holds(given);
      const e = this.#holds(event);
      let both = 0n;
      let total = 0n;
      this.#scan((t, w) => {
        if (!g(t))
          return;
        total += w;
        if (e(t))
          both += w;
      });
      if (total === 0n)
        refuse("impossible-event", "cannot condition on an event of probability 0");
      return new Rational(both, total);
    }
    if (given !== undefined)
      return this.given(given).prob(event);
    if (typeof event !== "function" && !(event instanceof Set))
      return this.p(event);
    if (this.#parts) {
      if (event instanceof Set)
        return this.#members(event).reduce((s, o) => s.add(this.p(o)), ZERO);
      return this.#q(this.#weigh(event));
    }
    const holds = this.#holds(event);
    let s = ZERO;
    for (const [o, p] of this.entries)
      if (holds(o))
        s = s.add(p);
    return s;
  }
  given(event) {
    if (this.#parts) {
      let kept;
      if (typeof event === "function") {
        kept = [];
        this.#scan((t, w) => {
          if (!event(t))
            return;
          if (kept.length === LIMIT)
            refuse("too-large", `more than ${LIMIT} outcomes satisfy the condition; ask prob(event, given) for a conditional probability instead`);
          kept.push([t, this.#q(w)]);
        });
      } else
        kept = this.#members(event).map((o) => [o, this.p(o)]);
      if (!kept.length)
        refuse("impossible-event", "cannot condition on an event of probability 0");
      return new Finite2(kept, { normalize: true });
    }
    const holds = this.#holds(event);
    const kept = this.entries.filter(([o]) => holds(o));
    if (!kept.length)
      refuse("impossible-event", "cannot condition on an event of probability 0");
    return new Finite2(kept, { normalize: true });
  }
  map(f) {
    if (!this.#parts)
      return new Finite2(this.entries.map(([o, p]) => [f(o), p]));
    const index = new Map;
    const rows = [];
    this.#scan((t, w) => {
      const v = f(t);
      const k = keyOf(v);
      const at = index.get(k);
      if (at !== undefined)
        rows[at][1] += w;
      else {
        if (rows.length === LIMIT)
          refuse("too-large", `the function takes more than ${LIMIT} different values`);
        index.set(k, rows.length);
        rows.push([v, w]);
      }
    });
    return new Finite2(rows.map(([v, w]) => [v, this.#q(w)]));
  }
  filter(event) {
    return this.given(event);
  }
  product(...others) {
    return new Finite2(null, { [PRODUCT]: [this, ...others.map(asFinite)] });
  }
  power(n) {
    const k = whole(n, "the number of copies", { min: 1 });
    return this.product(...Array(k - 1).fill(this));
  }
  plus(other) {
    if (this.#parts)
      this.#notNumeric("plus");
    const d = asFinite(other);
    const out = [];
    for (const [a, p] of this.entries)
      for (const [b, q] of d.entries)
        out.push([numeric(a, "plus").add(numeric(b, "plus")), p.multiply(q)]);
    return new Finite2(out);
  }
  sumOf(n) {
    if (this.#parts)
      this.#notNumeric("sumOf");
    let k = whole(n, "the number of copies", { min: 1 });
    let base = this.map((o) => numeric(o, "sumOf"));
    let acc = null;
    while (k > 0) {
      if (k & 1)
        acc = acc ? acc.plus(base) : base;
      k >>= 1;
      if (k)
        base = base.plus(base);
    }
    return acc;
  }
  sum() {
    if (this.#parts)
      return this.#parts.map((f) => f.dist.map((o) => numeric(o, "sum"))).reduce((a, b) => a.plus(b));
    return this.map((o) => {
      if (!Array.isArray(o))
        refuse("bad-argument", "sum needs outcomes that are tuples; for the sum of n independent copies use sumOf(n)");
      return o.reduce((s, x) => s.add(numeric(x, "sum")), ZERO);
    });
  }
  marginal(...which) {
    const parts = this.#parts;
    if (parts && which.length && which.every((i, j) => Number.isInteger(i) && i >= 0 && i < parts.length && (j === 0 || i > which[j - 1]))) {
      if (which.length === 1)
        return parts[which[0]].dist;
      return new Finite2(null, { [PRODUCT]: which.map((i) => parts[i].dist) });
    }
    return this.map((o) => {
      if (!Array.isArray(o))
        refuse("bad-argument", "marginal needs outcomes that are tuples");
      return which.length === 1 ? o[which[0]] : which.map((i) => o[i]);
    });
  }
  joint(...fs) {
    return this.map((o) => fs.map((f) => f(o)));
  }
  independent(a, b) {
    const fa = typeof a === "function" ? a : this.#holds(a);
    const fb = typeof b === "function" ? b : this.#holds(b);
    const j = this.joint(fa, fb);
    const ma = j.marginal(0);
    const mb = j.marginal(1);
    for (const [x, px] of ma.entries)
      for (const [y, py] of mb.entries)
        if (!j.p([x, y]).equals(px.multiply(py)))
          return false;
    return true;
  }
  mean(f) {
    if (this.#parts)
      return f ? this.map((o) => numeric(f(o), "mean")).mean() : this.#notNumeric("mean");
    let s = ZERO;
    for (const [o, p] of this.entries)
      s = s.add(numeric(f ? f(o) : o, "mean").multiply(p));
    return s;
  }
  expect(f) {
    return this.mean(f);
  }
  moment(k, { central = false, of } = {}) {
    if (this.#parts)
      return of ? this.map(of).moment(k, { central }) : this.#notNumeric("moment");
    const n = whole(k, "the order of the moment");
    const mu = central ? this.mean(of) : ZERO;
    return this.mean((o) => numeric(of ? of(o) : o, "moment").subtract(mu).pow(n));
  }
  variance(f) {
    return this.moment(2, { central: true, of: f });
  }
  sd(f, { bits = 96 } = {}) {
    return sqrt2(this.variance(f), bits);
  }
  covariance(f, g) {
    if (this.#parts)
      return this.joint(f, g).covariance((o) => o[0], (o) => o[1]);
    const mf = this.mean(f);
    const mg = this.mean(g);
    return this.mean((o) => numeric(f(o), "covariance").subtract(mf).multiply(numeric(g(o), "covariance").subtract(mg)));
  }
  correlation(f, g, { bits = 96 } = {}) {
    if (this.#parts)
      return this.joint(f, g).correlation((o) => o[0], (o) => o[1], { bits });
    const c = this.covariance(f, g);
    const vv = this.variance(f).multiply(this.variance(g));
    if (vv.numerator === 0n)
      refuse("undefined", "the correlation is not defined when one variable is constant");
    const r = sqrt2(c.multiply(c).divide(vv), bits);
    if (c.numerator >= 0n)
      return r;
    return r instanceof Rational ? r.negate() : new RationalInterval(r.high.negate(), r.low.negate());
  }
  get support() {
    if (this.#parts)
      this.#notNumeric("support");
    return this.entries.map(([o, p]) => [numeric(o, "support"), p]).sort((a, b) => a[0].compareTo(b[0]));
  }
  cdf(x) {
    const q = toQ2(x, "x");
    if (this.#parts)
      this.#notNumeric("cdf");
    let s = ZERO;
    for (const [o, p] of this.entries)
      if (numeric(o, "cdf").compareTo(q) <= 0)
        s = s.add(p);
    return s;
  }
  quantile(p) {
    const level = probability(p, "the level");
    let s = ZERO;
    const sup = this.support;
    for (const [x, px] of sup) {
      s = s.add(px);
      if (s.compareTo(level) >= 0)
        return x;
    }
    return sup[sup.length - 1][0];
  }
  median() {
    return this.quantile(Q(1, 2));
  }
  modes() {
    if (this.#parts) {
      const each = this.#parts.map((f) => f.dist.modes());
      const n = each.reduce((m, ms) => m * BigInt(ms.length), 1n);
      if (n > BigInt(LIMIT))
        refuse("too-large", `there are ${n} most likely outcomes, more than the limit of ${LIMIT}; ask each part with factors[i].modes()`);
      return each.reduce((acc, ms) => acc.flatMap((t) => ms.map((m) => [...t, m])), [[]]);
    }
    let best = ZERO;
    for (const [, p] of this.entries)
      if (p.compareTo(best) > 0)
        best = p;
    return this.entries.filter(([, p]) => p.equals(best)).map((e) => e[0]);
  }
  sample(rng) {
    if (this.#parts) {
      let r = rng.int(this.#den);
      let rest = this.#den;
      return this.#parts.map((f) => {
        rest /= f.den;
        const s = r / rest;
        let cum = 0n;
        let j = 0;
        while (s >= cum + f.w[j])
          cum += f.w[j++];
        r = ((s - cum) * rest + r % rest) / f.w[j];
        return f.outs[j];
      });
    }
    const den = this.entries.reduce((l, [, p]) => l * p.denominator / gcd(l, p.denominator), 1n);
    let r = rng.int(den);
    for (const [o, p] of this.entries) {
      const w = p.numerator * den / p.denominator;
      if (r < w)
        return o;
      r -= w;
    }
    return this.entries[this.entries.length - 1][0];
  }
  samples(n, rng) {
    return Array.from({ length: n }, () => this.sample(rng));
  }
  table({ sort } = {}) {
    const rows = this.entries.map(([outcome, probability]) => ({ outcome, probability }));
    if (sort === true)
      rows.sort((a, b) => numeric(a.outcome, "sort").compareTo(numeric(b.outcome, "sort")));
    else if (typeof sort === "function")
      rows.sort((a, b) => sort(a.outcome, b.outcome));
    return rows;
  }
  toString() {
    const first = [];
    if (this.#parts)
      this.#scan((t, w) => first.push([t, this.#q(w)]) === 12);
    else
      first.push(...this.entries.slice(0, 12));
    const shown = first.map(([o, p]) => `${showOutcome(o)}: ${p}`);
    return `{ ${shown.join(", ")}${this.count > 12n ? `, … (${this.count} outcomes)` : ""} }`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return `Finite ${this.toString()}`;
  }
}
var gcd = (a, b) => {
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var isFamily = (v) => v && typeof v === "object" && typeof v.unrank === "function" && typeof v.count === "bigint";
var asFinite = (v) => v instanceof Finite2 ? v : finite2(v);
function finite2(spec, weights, options) {
  if (spec instanceof Finite2)
    return spec;
  if (weights && !Array.isArray(weights))
    [weights, options] = [undefined, weights];
  if (isFamily(spec)) {
    if (spec.count > BigInt(LIMIT))
      refuse("too-large", `the family has ${spec.count} objects; the limit is ${LIMIT}`);
    const n = Number(spec.count);
    const p = Q(1, n);
    return new Finite2(Array.from(spec, (o) => [o, p]));
  }
  if (spec instanceof Map)
    return new Finite2([...spec.entries()], options);
  if (Array.isArray(spec)) {
    if (!spec.length)
      refuse("bad-argument", "a distribution needs at least one outcome");
    if (weights) {
      if (weights.length !== spec.length)
        refuse("bad-argument", "one weight for each outcome");
      return new Finite2(spec.map((o, i) => [o, weights[i]]), options);
    }
    const p = Q(1, spec.length);
    return new Finite2(spec.map((o) => [o, p]));
  }
  if (spec && typeof spec === "object")
    return new Finite2(Object.entries(spec), options);
  return refuse("bad-argument", "finite needs an array of outcomes, an object or Map of probabilities, or a family");
}
var die2 = (sides = 6) => finite2(Array.from({ length: whole(sides, "the number of sides", { min: 1 }) }, (_, i) => i + 1));
var dice2 = (n, sides = 6) => die2(sides).power(n);
var coin2 = (p = "1/2") => {
  const q = probability(p, "the probability of heads");
  return new Finite2([["H", q], ["T", ONE.subtract(q)]]);
};
var deck2 = () => {
  const cards = [];
  for (const suit of ["♠", "♥", "♦", "♣"])
    for (const rank of ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"])
      cards.push(rank + suit);
  return cards;
};
function draw2(items, k, { replace = false, ordered = false } = {}) {
  const n = whole(k, "the number drawn");
  if (replace && !ordered)
    refuse("bad-argument", "unordered draws with replacement are not equally likely; use { ordered: true } and map the result");
  return finite2(replace ? words2(items, n) : ordered ? permutations2(items, n) : combinations2(items, n));
}
function bayes2(prior, likelihood) {
  const d = asFinite(prior);
  const like = typeof likelihood === "function" ? likelihood : likelihood instanceof Map ? (h) => [...likelihood.entries()].find(([k]) => keyOf(k) === keyOf(h))?.[1] : (h) => likelihood[h];
  const rows = d.entries.map(([hypothesis, p]) => {
    const raw = like(hypothesis);
    if (raw === undefined)
      refuse("bad-argument", `no likelihood was given for the hypothesis ${showOutcome(hypothesis)}`);
    const l = probability(raw, "a likelihood");
    return { hypothesis, prior: p, likelihood: l, joint: p.multiply(l) };
  });
  const evidence = rows.reduce((s, r) => s.add(r.joint), ZERO);
  if (evidence.numerator === 0n)
    refuse("impossible-event", "what was observed has probability 0 under every hypothesis");
  for (const r of rows)
    r.posterior = r.joint.divide(evidence);
  return { posterior: new Finite2(rows.map((r) => [r.hypothesis, r.posterior])), evidence, table: rows };
}
// ../shelf/stats/src/discrete-dists.js
var B = (n) => BigInt(n);
var wholeK = (k) => {
  const q = typeof k === "number" ? Number.isInteger(k) ? k : NaN : typeof k === "bigint" ? Number(k) : (() => {
    const r = toQ2(k, "k");
    return r.denominator === 1n ? Number(r.numerator) : NaN;
  })();
  return q;
};

class Discrete2 {
  constructor(spec) {
    Object.assign(this, spec);
    Object.freeze(this);
  }
  pmf(k, options) {
    const n = wholeK(k);
    if (!Number.isInteger(n) || n < this.min || this.max !== null && n > this.max)
      return ZERO;
    return this._pmf(n, options);
  }
  cdf(k, options) {
    const q = typeof k === "number" ? Math.floor(k) : Number(toQ2(k, "k").floor());
    if (q < this.min)
      return ZERO;
    if (this.max !== null && q >= this.max)
      return ONE;
    if (this._cdf)
      return this._cdf(q, options);
    let s = ZERO;
    for (let i = this.min;i <= q; i++)
      s = add2(s, this._pmf(i, options));
    return s;
  }
  sf(k, options) {
    return sub2(ONE, this.cdf(k, options));
  }
  prob(a, b, options) {
    const lo = Math.max(this.min, Math.ceil(typeof a === "number" ? a : toNumber2(toQ2(a, "a"))));
    const hi0 = Math.floor(typeof b === "number" ? b : toNumber2(toQ2(b, "b")));
    const hi = this.max === null ? hi0 : Math.min(this.max, hi0);
    let s = ZERO;
    for (let i = lo;i <= hi; i++)
      s = add2(s, this._pmf(i, options));
    return s;
  }
  quantile(p, options) {
    const level = probability(p, "the level");
    if (level.equals(ONE))
      return this.max === null ? Infinity : this.max;
    let s = ZERO;
    for (let k = this.min;; k++) {
      if (this.max !== null && k >= this.max)
        return this.max;
      s = add2(s, this._pmf(k, options));
      if (lowOf(s).compareTo(level) >= 0)
        return k;
      if (highOf(s).compareTo(level) >= 0)
        refuse("too-close", `P(X ≤ ${k}) cannot be told apart from ${level} at this precision; pass more bits`);
      if (k - this.min > 1e7)
        refuse("budget", "the quantile lies too far out");
    }
  }
  median(options) {
    return this.quantile(Q(1, 2), options);
  }
  sd({ bits = 96 } = {}) {
    return sqrt2(this.variance, bits);
  }
  sample(rng) {
    if (this._sample)
      return this._sample(rng);
    const u = new Rational(rng.bits(64) << 1n | 1n, 1n << 65n);
    let s = ZERO;
    for (let k = this.min;; k++) {
      if (this.max !== null && k >= this.max)
        return this.max;
      s = add2(s, this._pmf(k, { bits: 80 }));
      if (lowOf(s).compareTo(u) >= 0)
        return k;
      if (highOf(s).compareTo(u) >= 0) {
        let t = ZERO;
        for (let i = this.min;i <= k; i++)
          t = add2(t, this._pmf(i, { bits: 160 }));
        if (lowOf(t).compareTo(u) >= 0)
          return k;
      }
    }
  }
  samples(n, rng) {
    return Array.from({ length: n }, () => this.sample(rng));
  }
  toFinite() {
    if (this.max === null)
      refuse("unbounded", `the ${this.name} distribution has infinitely many values; it has no finite table`);
    if (this.kind !== "exact")
      refuse("not-exact", `the ${this.name} distribution has certified, not exact, probabilities`);
    const rows = [];
    for (let k = this.min;k <= this.max; k++)
      rows.push([k, this._pmf(k)]);
    return new Finite2(rows);
  }
  toString() {
    return `${this.name}(${Object.values(this.params).join(", ")})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function bernoulli2(p) {
  const q = probability(p, "p");
  return new Discrete2({
    name: "bernoulli",
    params: { p: q },
    kind: "exact",
    min: 0,
    max: 1,
    mean: q,
    variance: q.multiply(ONE.subtract(q)),
    mode: q.compareTo(Q(1, 2)) > 0 ? 1 : 0,
    _pmf: (k) => k === 1 ? q : ONE.subtract(q),
    _sample: (rng) => rng.bool(q) ? 1 : 0
  });
}
function binomial2(n, p) {
  const N = whole(n, "the number of trials n");
  const q = probability(p, "p");
  const c = ONE.subtract(q);
  const mode = Number(q.multiply(Q(N + 1)).floor());
  return new Discrete2({
    name: "binomial",
    params: { n: N, p: q },
    kind: "exact",
    min: 0,
    max: N,
    mean: q.multiply(Q(N)),
    variance: q.multiply(c).multiply(Q(N)),
    mode: Math.min(N, mode),
    _pmf: (k) => new Rational(binomial3(N, k)).multiply(q.pow(k)).multiply(c.pow(N - k)),
    _sample(rng) {
      let s = 0;
      for (let i = 0;i < N; i++)
        if (rng.bool(q))
          s++;
      return s;
    }
  });
}
function geometric2(p, { failures = false } = {}) {
  const q = probability(p, "p");
  if (q.numerator === 0n)
    refuse("bad-argument", "a geometric distribution needs p > 0");
  const c = ONE.subtract(q);
  const shift = failures ? 0 : 1;
  return new Discrete2({
    name: "geometric",
    params: failures ? { p: q, failures: true } : { p: q },
    kind: "exact",
    min: shift,
    max: null,
    mean: failures ? c.divide(q) : q.reciprocal(),
    variance: c.divide(q.multiply(q)),
    mode: shift,
    _pmf: (k) => c.pow(k - shift).multiply(q),
    _cdf: (k) => ONE.subtract(c.pow(k - shift + 1)),
    _sample(rng) {
      let k = shift;
      while (!rng.bool(q))
        k++;
      return k;
    }
  });
}
function negativeBinomial2(r, p) {
  const R = whole(r, "the number of successes r", { min: 1 });
  const q = probability(p, "p");
  if (q.numerator === 0n)
    refuse("bad-argument", "a negative binomial distribution needs p > 0");
  const c = ONE.subtract(q);
  return new Discrete2({
    name: "negativeBinomial",
    params: { r: R, p: q },
    kind: "exact",
    min: 0,
    max: null,
    mean: c.multiply(Q(R)).divide(q),
    variance: c.multiply(Q(R)).divide(q.multiply(q)),
    mode: R > 1 ? Number(c.multiply(Q(R - 1)).divide(q).floor()) : 0,
    _pmf: (k) => new Rational(binomial3(k + R - 1, k)).multiply(q.pow(R)).multiply(c.pow(k)),
    _sample(rng) {
      let fails = 0;
      for (let wins = 0;wins < R; ) {
        if (rng.bool(q))
          wins++;
        else
          fails++;
      }
      return fails;
    }
  });
}
function hypergeometric2(N, K, n) {
  const pop = whole(N, "the population size N");
  const marked = whole(K, "the number marked K");
  const drawn = whole(n, "the number drawn n");
  if (marked > pop || drawn > pop)
    refuse("bad-argument", "K and n cannot exceed N");
  const total = binomial3(pop, drawn);
  const lo = Math.max(0, drawn - (pop - marked));
  const hi = Math.min(drawn, marked);
  const mean = pop === 0 ? ZERO : Q(drawn * marked, pop);
  const variance = pop <= 1 ? ZERO : mean.multiply(Q(pop - marked, pop)).multiply(Q(pop - drawn, pop - 1));
  return new Discrete2({
    name: "hypergeometric",
    params: { N: pop, K: marked, n: drawn },
    kind: "exact",
    min: lo,
    max: hi,
    mean,
    variance,
    mode: Math.min(hi, Math.max(lo, Math.floor((drawn + 1) * (marked + 1) / (pop + 2)))),
    _pmf: (k) => new Rational(binomial3(marked, k) * binomial3(pop - marked, drawn - k), total),
    _sample(rng) {
      let left = marked;
      let got = 0;
      for (let i = 0;i < drawn; i++) {
        if (rng.int(pop - i) < left) {
          got++;
          left--;
        }
      }
      return got;
    }
  });
}
function discreteUniform2(a, b) {
  const lo = whole(a, "a", { min: -Infinity });
  const hi = whole(b, "b", { min: -Infinity });
  if (hi < lo)
    refuse("bad-argument", "discreteUniform(a, b) needs a ≤ b");
  const n = hi - lo + 1;
  return new Discrete2({
    name: "discreteUniform",
    params: { a: lo, b: hi },
    kind: "exact",
    min: lo,
    max: hi,
    mean: Q(lo + hi, 2),
    variance: Q(B(n) * B(n) - 1n, 12),
    mode: lo,
    _pmf: () => Q(1, n),
    _cdf: (k) => Q(k - lo + 1, n),
    _sample: (rng) => rng.between(lo, hi)
  });
}
function poisson2(lambda) {
  const L = toQ2(lambda, "the mean λ");
  if (L.numerator <= 0n)
    refuse("bad-argument", `a Poisson distribution needs λ > 0, got ${L}`);
  const factorials = [1n];
  const fact = (k) => {
    while (factorials.length <= k)
      factorials.push(factorials[factorials.length - 1] * B(factorials.length));
    return factorials[k];
  };
  const eNeg = (bits) => enclose2.exp(L.negate(), bits + 8);
  const scaled = (coefficient, bits) => {
    const e = eNeg(bits);
    return interval2(e.low.multiply(coefficient), e.high.multiply(coefficient));
  };
  return new Discrete2({
    name: "poisson",
    params: { lambda: L },
    kind: "certified",
    min: 0,
    max: null,
    mean: L,
    variance: L,
    mode: Number(L.floor()),
    _pmf: (k, { bits = 96 } = {}) => scaled(L.pow(k).divide(new Rational(fact(k))), bits),
    _cdf(k, { bits = 96 } = {}) {
      let s = ZERO;
      let t = ONE;
      for (let i = 0;i <= k; i++) {
        s = s.add(t);
        t = t.multiply(L).divide(Q(i + 1));
      }
      const v = scaled(s, bits);
      return v.high.compareTo(ONE) > 0 ? new RationalInterval(v.low, ONE) : v;
    }
  });
}
// ../shelf/stats/src/describe.js
function values(data, what = "the data") {
  if (data == null || typeof data[Symbol.iterator] !== "function" || typeof data === "string")
    refuse("bad-argument", `${what} must be a list of numbers`);
  const out = Array.from(data, (v) => toValue2(v, "a data value"));
  if (!out.length)
    refuse("no-data", `${what} is empty`);
  return out;
}
var exactOnly = (xs, what) => {
  if (xs.some((x) => !isQ(x)))
    refuse("needs-exact", `${what} is not defined for interval data`);
  return xs;
};
var sorted = (xs) => [...xs].sort((a, b) => a.compareTo(b));
var monotone = (xs, f) => {
  if (xs.every(isQ))
    return f(sorted(xs));
  const lo = f(sorted(xs.map(lowOf)));
  const hi = f(sorted(xs.map(highOf)));
  return lo.equals(hi) ? lo : interval2(lo, hi);
};
var count2 = (data) => values(data).length;
var sum2 = (data) => values(data).reduce(add2, ZERO);
var mean2 = (data) => {
  const xs = values(data);
  return div2(xs.reduce(add2, ZERO), Q(xs.length));
};
function weightedMean2(data, weights) {
  const xs = values(data);
  const ws = values(weights, "the weights");
  if (ws.length !== xs.length)
    refuse("bad-argument", "one weight for each value");
  return div2(xs.reduce((s, x, i) => add2(s, mul2(x, ws[i])), ZERO), ws.reduce(add2, ZERO));
}
function variance2(data, { population = false } = {}) {
  const xs = values(data);
  const n = xs.length;
  if (!population && n < 2)
    refuse("no-data", "the sample variance needs at least two values");
  const m = div2(xs.reduce(add2, ZERO), Q(n));
  const ss = xs.reduce((s, x) => add2(s, square(sub2(x, m))), ZERO);
  return div2(ss, Q(population ? n : n - 1));
}
var sd2 = (data, { population = false, bits = 96 } = {}) => sqrt2(variance2(data, { population }), bits);
function moment2(data, k, { central = false } = {}) {
  const xs = exactOnly(values(data), "moment");
  const p = whole(k, "the order of the moment");
  const m = central ? mean2(xs) : ZERO;
  return xs.reduce((s, x) => s.add(x.subtract(m).pow(p)), ZERO).divide(Q(xs.length));
}
function skewness2(data, { bits = 96 } = {}) {
  const m2 = moment2(data, 2, { central: true });
  if (m2.numerator === 0n)
    refuse("undefined", "the skewness is not defined when all the values are equal");
  const m3 = moment2(data, 3, { central: true });
  const r = sqrt2(m3.multiply(m3).divide(m2.pow(3)), bits);
  if (m3.numerator >= 0n)
    return r;
  return isQ(r) ? r.negate() : new RationalInterval(r.high.negate(), r.low.negate());
}
function kurtosis2(data, { excess = false } = {}) {
  const m2 = moment2(data, 2, { central: true });
  if (m2.numerator === 0n)
    refuse("undefined", "the kurtosis is not defined when all the values are equal");
  const k = moment2(data, 4, { central: true }).divide(m2.multiply(m2));
  return excess ? k.subtract(Q(3)) : k;
}
var min3 = (data) => monotone(values(data), (s) => s[0]);
var max3 = (data) => monotone(values(data), (s) => s[s.length - 1]);
var range2 = (data) => {
  const xs = values(data);
  if (xs.every(isQ))
    return sub2(max3(xs), min3(xs));
  const hi = sub2(highOf(max3(xs)), lowOf(min3(xs)));
  const top = xs.map(lowOf).reduce(max2);
  const bottom = xs.map(highOf).reduce(min2);
  const lo = max2(ZERO, top.subtract(bottom));
  return interval2(lo, hi);
};
var METHODS = {
  linear: [Q(-1), ONE],
  weibull: [ONE, ZERO],
  hazen: [ZERO, Q(1, 2)],
  "median-unbiased": [Q(1, 3), Q(1, 3)]
};
function halvesQuartile(s, p, method) {
  const n = s.length;
  if (p.equals(Q(1, 2)) || n === 1)
    return quantileSorted(s, Q(1, 2), "linear");
  const quarter = p.equals(Q(1, 4));
  if (!quarter && !p.equals(Q(3, 4)))
    refuse("bad-argument", `the "${method}" method gives only the quartiles (levels 1/4, 1/2 and 3/4), not the level ${p}`);
  const h = method === "tukey" ? Math.ceil(n / 2) : Math.floor(n / 2);
  return quantileSorted(quarter ? s.slice(0, h) : s.slice(n - h), Q(1, 2), "linear");
}
function quantileSorted(s, p, method) {
  const n = s.length;
  if (method === "halves" || method === "tukey")
    return halvesQuartile(s, p, method);
  if (method === "lower" || method === "higher" || method === "nearest" || method === "inverse") {
    const np = p.multiply(Q(n));
    const fl = Number(np.floor());
    const whole0 = np.denominator === 1n;
    if (method === "inverse")
      return s[Math.min(n - 1, Math.max(0, whole0 ? fl - 1 : fl))];
    const h = p.multiply(Q(n - 1));
    const lo = Number(h.floor());
    const frac = h.subtract(Q(lo));
    if (method === "lower" || frac.numerator === 0n)
      return s[lo];
    if (method === "higher")
      return s[lo + 1];
    return frac.compareTo(Q(1, 2)) <= 0 ? s[lo] : s[lo + 1];
  }
  if (method === "midpoint") {
    const h = p.multiply(Q(n - 1));
    const lo = Number(h.floor());
    return h.denominator === 1n ? s[lo] : s[lo].add(s[lo + 1]).divide(Q(2));
  }
  const rule = METHODS[method];
  if (!rule)
    refuse("bad-argument", `unknown quantile method "${method}"; use linear, weibull, hazen, median-unbiased, inverse, lower, higher, nearest, midpoint, halves or tukey`);
  const [a, b] = rule;
  const h = Q(n).add(a).multiply(p).add(b);
  if (h.compareTo(ONE) <= 0)
    return s[0];
  if (h.compareTo(Q(n)) >= 0)
    return s[n - 1];
  const lo = Number(h.floor());
  const frac = h.subtract(Q(lo));
  return s[lo - 1].add(s[lo].subtract(s[lo - 1]).multiply(frac));
}
function quantile2(data, p, { method = "linear" } = {}) {
  const level = probability(p, "the level");
  return monotone(values(data), (s) => quantileSorted(s, level, method));
}
var median2 = (data) => quantile2(data, Q(1, 2));
var quartiles2 = (data, options) => [Q(1, 4), Q(1, 2), Q(3, 4)].map((p) => quantile2(data, p, options));
var iqr2 = (data, options) => {
  const [q1, , q3] = quartiles2(data, options);
  return sub2(q3, q1);
};
var fiveNumber2 = (data, options) => {
  const [q1, q2, q3] = quartiles2(data, options);
  return [min3(data), q1, q2, q3, max3(data)];
};
function mad2(data) {
  const xs = exactOnly(values(data), "mad");
  const m = median2(xs);
  return median2(xs.map((x) => x.subtract(m).abs()));
}
function trimmedMean2(data, fraction) {
  const xs = values(data);
  const f = toQ2(fraction, "the fraction trimmed");
  if (f.numerator < 0n || f.compareTo(Q(1, 2)) >= 0)
    refuse("bad-argument", "the fraction trimmed from each end must be at least 0 and below 1/2");
  const k = Number(f.multiply(Q(xs.length)).floor());
  return monotone(xs, (s) => s.slice(k, s.length - k).reduce((a, b) => a.add(b), ZERO).divide(Q(s.length - 2 * k)));
}
function frequencies2(data) {
  const xs = sorted(exactOnly(values(data), "frequencies"));
  const n = Q(xs.length);
  const rows = [];
  for (const x of xs) {
    const last = rows[rows.length - 1];
    if (last && last.value.equals(x))
      last.count++;
    else
      rows.push({ value: x, count: 1 });
  }
  let running = 0;
  for (const r of rows) {
    running += r.count;
    r.proportion = Q(r.count).divide(n);
    r.cumulative = Q(running).divide(n);
  }
  return rows;
}
function modes2(data) {
  const rows = frequencies2(data);
  const best = Math.max(...rows.map((r) => r.count));
  return rows.filter((r) => r.count === best).map((r) => r.value);
}
function histogram2(data, { edges, width, start, bins } = {}) {
  const xs = sorted(exactOnly(values(data), "histogram"));
  const lo = xs[0];
  const hi = xs[xs.length - 1];
  let cut;
  if (edges)
    cut = Array.from(edges, (e) => toQ2(e, "an edge"));
  else {
    const first = start !== undefined ? toQ2(start, "start") : lo;
    let w;
    if (width !== undefined)
      w = toQ2(width, "width");
    else {
      const k = bins !== undefined ? whole(bins, "bins", { min: 1 }) : Math.max(1, Math.ceil(Math.log2(xs.length) + 1));
      w = hi.subtract(first).divide(Q(k));
      if (w.numerator === 0n)
        w = ONE;
    }
    if (w.numerator <= 0n)
      refuse("bad-argument", "the class width must be positive");
    cut = [first];
    while (cut[cut.length - 1].compareTo(hi) < 0)
      cut.push(cut[cut.length - 1].add(w));
    if (cut.length === 1)
      cut.push(first.add(w));
  }
  if (cut.length < 2)
    refuse("bad-argument", "a histogram needs at least two edges");
  const rows = [];
  for (let i = 0;i + 1 < cut.length; i++) {
    if (cut[i + 1].compareTo(cut[i]) <= 0)
      refuse("bad-argument", "the edges must increase");
    rows.push({ from: cut[i], to: cut[i + 1], count: 0 });
  }
  let outside = 0;
  for (const x of xs) {
    let placed = false;
    for (let i = 0;i < rows.length && !placed; i++) {
      const last = i === rows.length - 1;
      if (x.compareTo(rows[i].from) >= 0 && (x.compareTo(rows[i].to) < 0 || last && x.equals(rows[i].to))) {
        rows[i].count++;
        placed = true;
      }
    }
    if (!placed)
      outside++;
  }
  const n = Q(xs.length);
  for (const r of rows) {
    r.proportion = Q(r.count).divide(n);
    r.density = r.proportion.divide(r.to.subtract(r.from));
  }
  return Object.assign(rows, { outside });
}
var pairs = (x, y) => {
  const xs = values(x, "x");
  const ys = values(y, "y");
  if (xs.length !== ys.length)
    refuse("bad-argument", `x has ${xs.length} values and y has ${ys.length}`);
  return [xs, ys];
};
function covariance2(x, y, { population = false } = {}) {
  const [xs, ys] = pairs(x, y);
  const n = xs.length;
  if (!population && n < 2)
    refuse("no-data", "the sample covariance needs at least two pairs");
  const mx = mean2(xs);
  const my = mean2(ys);
  return div2(xs.reduce((s, v, i) => add2(s, mul2(sub2(v, mx), sub2(ys[i], my))), ZERO), Q(population ? n : n - 1));
}
function correlation2(x, y, { bits = 96 } = {}) {
  const [xs, ys] = pairs(x, y);
  exactOnly(xs, "correlation");
  exactOnly(ys, "correlation");
  const c = covariance2(xs, ys, { population: true });
  const vv = variance2(xs, { population: true }).multiply(variance2(ys, { population: true }));
  if (vv.numerator === 0n)
    refuse("undefined", "the correlation is not defined when one variable is constant");
  const r = sqrt2(c.multiply(c).divide(vv), bits);
  if (c.numerator >= 0n)
    return r;
  return isQ(r) ? r.negate() : new RationalInterval(r.high.negate(), r.low.negate());
}
function leastSquares2(x, y) {
  const [xs, ys] = pairs(x, y);
  exactOnly(xs, "leastSquares");
  exactOnly(ys, "leastSquares");
  const n = xs.length;
  if (n < 2)
    refuse("no-data", "a line needs at least two points");
  const mx = mean2(xs);
  const my = mean2(ys);
  let sxx = ZERO;
  let sxy = ZERO;
  let syy = ZERO;
  for (let i = 0;i < n; i++) {
    const dx = xs[i].subtract(mx);
    const dy = ys[i].subtract(my);
    sxx = sxx.add(dx.multiply(dx));
    sxy = sxy.add(dx.multiply(dy));
    syy = syy.add(dy.multiply(dy));
  }
  if (sxx.numerator === 0n)
    refuse("undefined", "all the x values are equal, so no line is determined");
  const slope = sxy.divide(sxx);
  const intercept = my.subtract(slope.multiply(mx));
  const predict = (v) => intercept.add(slope.multiply(toQ2(v, "x")));
  const fitted = xs.map(predict);
  const residuals = ys.map((v, i) => v.subtract(fitted[i]));
  const sse = residuals.reduce((s, r) => s.add(r.multiply(r)), ZERO);
  return { slope, intercept, r2: syy.numerator === 0n ? ONE : ONE.subtract(sse.divide(syy)), residuals, fitted, sse, sst: syy, n, predict };
}
function summary2(data, { bits = 96 } = {}) {
  const xs = values(data);
  const [lo, q1, med, q3, hi] = fiveNumber2(xs);
  const out = { n: xs.length, mean: mean2(xs), min: lo, q1, median: med, q3, max: hi, iqr: sub2(q3, q1), range: range2(xs) };
  if (xs.length > 1) {
    out.variance = variance2(xs);
    out.sd = sqrt2(out.variance, bits);
  }
  if (xs.every(isQ)) {
    const fence = out.iqr.multiply(Q(3, 2));
    out.outliers = sorted(xs).filter((x) => x.compareTo(q1.subtract(fence)) < 0 || x.compareTo(q3.add(fence)) > 0);
    out.modes = modes2(xs);
  }
  return out;
}
var fsum = (a) => {
  let s = 0;
  for (let i = 0;i < a.length; i++)
    s += a[i];
  return s;
};
var fsorted = (a) => Float64Array.from(a).sort();
var fquantile = (a, p) => {
  const s = fsorted(a);
  const h = (s.length - 1) * p;
  const lo = Math.floor(h);
  return lo + 1 < s.length ? s[lo] + (h - lo) * (s[lo + 1] - s[lo]) : s[lo];
};
var fast2 = Object.freeze({
  sum: fsum,
  mean: (a) => fsum(a) / a.length,
  variance(a, { population = false } = {}) {
    const m = fsum(a) / a.length;
    let s = 0;
    for (let i = 0;i < a.length; i++)
      s += (a[i] - m) ** 2;
    return s / (population ? a.length : a.length - 1);
  },
  sd: (a, options) => Math.sqrt(fast2.variance(a, options)),
  quantile: fquantile,
  median: (a) => fquantile(a, 0.5),
  min: (a) => Math.min(...a),
  max: (a) => Math.max(...a),
  trimmedMean(a, fraction) {
    const s = fsorted(a);
    const k = Math.floor(fraction * s.length);
    return fsum(s.subarray(k, s.length - k)) / (s.length - 2 * k);
  },
  covariance(x, y) {
    const mx = fsum(x) / x.length;
    const my = fsum(y) / y.length;
    let s = 0;
    for (let i = 0;i < x.length; i++)
      s += (x[i] - mx) * (y[i] - my);
    return s / (x.length - 1);
  },
  correlation: (x, y) => fast2.covariance(x, y) / Math.sqrt(fast2.variance(x) * fast2.variance(y)),
  leastSquares(x, y) {
    const mx = fsum(x) / x.length;
    const my = fsum(y) / y.length;
    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    for (let i = 0;i < x.length; i++) {
      sxx += (x[i] - mx) ** 2;
      sxy += (x[i] - mx) * (y[i] - my);
      syy += (y[i] - my) ** 2;
    }
    const slope = sxy / sxx;
    const intercept = my - slope * mx;
    return { slope, intercept, r2: syy === 0 ? 1 : sxy * sxy / (sxx * syy), n: x.length, predict: (v) => intercept + slope * v };
  }
});
// ../shelf/stats/src/float.js
var LANCZOS = [0.9999999999998099, 676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 0.000009984369578019572, 0.00000015056327351493116];
function lgamma(x) {
  if (x < 0.5)
    return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  const y = x - 1;
  let a = LANCZOS[0];
  const t = y + 7.5;
  for (let i = 1;i < 9; i++)
    a += LANCZOS[i] / (y + i);
  return 0.5 * Math.log(2 * Math.PI) + (y + 0.5) * Math.log(t) - t + Math.log(a);
}
function phi(z) {
  if (z < -38)
    return 0;
  if (z > 38)
    return 1;
  const a = Math.abs(z) / Math.SQRT2;
  const tail = a < 3 ? 0.5 * (1 - erfFloat2(a)) : 0.5 * erfcBig(a);
  return z < 0 ? tail : 1 - tail;
}
function erfcBig(a) {
  let f = 0;
  for (let k = 60;k >= 1; k--)
    f = k / 2 / (a + f);
  return Math.exp(-a * a) / (Math.sqrt(Math.PI) * (a + f));
}
function gammaP(a, x) {
  if (x <= 0)
    return 0;
  const lead = Math.exp(a * Math.log(x) - x - lgamma(a));
  if (x < a + 1) {
    let term = 1 / a;
    let s = term;
    for (let n = 1;n < 1e5; n++) {
      term *= x / (a + n);
      s += term;
      if (term < s * 0.00000000000000001)
        break;
    }
    return Math.min(1, lead * s);
  }
  const tiny = 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001;
  let b = x + 1 - a;
  let c = 1 / tiny;
  let d = 1 / b;
  let h = d;
  for (let i = 1;i < 1e5; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < tiny)
      d = tiny;
    c = b + an / c;
    if (Math.abs(c) < tiny)
      c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 0.0000000000000001)
      break;
  }
  return Math.max(0, 1 - lead * h);
}
function betaI(x, a, b) {
  if (x <= 0)
    return 0;
  if (x >= 1)
    return 1;
  if (x > (a + 1) / (a + b + 2))
    return 1 - betaI(1 - x, b, a);
  const lead = Math.exp(a * Math.log(x) + b * Math.log1p(-x) + lgamma(a + b) - lgamma(a) - lgamma(b)) / a;
  const tiny = 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001;
  let c = 1;
  let d = 1 - (a + b) * x / (a + 1);
  if (Math.abs(d) < tiny)
    d = tiny;
  d = 1 / d;
  let h = d;
  for (let m = 1;m < 1e5; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny)
      d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny)
      c = tiny;
    d = 1 / d;
    h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny)
      d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny)
      c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 0.0000000000000001)
      break;
  }
  return Math.min(1, lead * h);
}
var A = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
var Bc = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
var C = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
var D = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
function normalQuantile(p) {
  if (!(p > 0))
    return -Infinity;
  if (!(p < 1))
    return Infinity;
  let x;
  if (p < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(p));
    x = (((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1);
  } else if (p > 1 - 0.02425) {
    const q = Math.sqrt(-2 * Math.log1p(-p));
    x = -(((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1);
  } else {
    const q = p - 0.5;
    const r = q * q;
    x = (((((A[0] * r + A[1]) * r + A[2]) * r + A[3]) * r + A[4]) * r + A[5]) * q / (((((Bc[0] * r + Bc[1]) * r + Bc[2]) * r + Bc[3]) * r + Bc[4]) * r + 1);
  }
  const e = phi(x) - p;
  const u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2);
  return x - u / (1 + x * u / 2);
}
function quantileBy(cdf, p, lo, hi, start = 0) {
  if (!(p > 0))
    return lo;
  if (!(p < 1))
    return hi;
  let a = Number.isFinite(lo) ? lo : Math.min(start, Number.isFinite(hi) ? hi : start) - 1;
  let b = Number.isFinite(hi) ? hi : Math.max(start, a) + 1;
  for (let step = 1;!Number.isFinite(lo) && cdf(a) > p && step < 1000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000; step *= 2)
    a -= step;
  for (let step = 1;!Number.isFinite(hi) && cdf(b) < p && step < 1000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000; step *= 2)
    b += step;
  for (let i = 0;i < 200; i++) {
    const m = (a + b) / 2;
    if (m === a || m === b)
      break;
    if (cdf(m) < p)
      a = m;
    else
      b = m;
  }
  return (a + b) / 2;
}

// ../shelf/stats/src/solve.js
var pow2 = (k) => k >= 0 ? new Rational(1n << BigInt(k)) : new Rational(1n, 1n << BigInt(-k));
var dyadic = (q, bits) => {
  if (bits <= 0)
    return new Rational(q.floor());
  const scale = 1n << BigInt(bits);
  return new Rational(q.multiply(new Rational(scale)).floor(), scale);
};
var fromFloat = (x) => {
  if (x === 0)
    return Q(0);
  const buf = new DataView(new ArrayBuffer(8));
  buf.setFloat64(0, x);
  const hi = buf.getUint32(0);
  const lo = buf.getUint32(4);
  const exp = hi >>> 20 & 2047;
  const mant = BigInt(hi & 1048575) << 32n | BigInt(lo);
  const m = exp === 0 ? mant : mant | 1n << 52n;
  const e = (exp === 0 ? 1 : exp) - 1075;
  const v = e >= 0 ? new Rational(m << BigInt(e)) : new Rational(m, 1n << BigInt(-e));
  return hi >>> 31 ? v.negate() : v;
};
function crossing(F, p, { guess, lo = null, hi = null, bits = 64 }) {
  let level = 32;
  let last = null;
  const side = (x) => {
    for (;; ) {
      const v = F(x, level);
      last = lowOf(v).add(highOf(v)).divide(TWO).subtract(p);
      if (highOf(v).compareTo(p) < 0)
        return -1;
      if (lowOf(v).compareTo(p) > 0)
        return 1;
      if (level >= 2 * bits + 48)
        return 0;
      level = Math.min(2 * bits + 48, level + 32);
    }
  };
  if (!Number.isFinite(guess))
    guess = lo !== null ? lo.toNumber() + 1 : hi !== null ? hi.toNumber() - 1 : 0;
  const g = fromFloat(guess);
  const size = Math.max(Math.abs(guess), 2 ** -40);
  const scaleBits = Math.ceil(Math.log2(size));
  const tol = pow2(scaleBits - bits);
  const grid = bits - scaleBits + 6;
  let a = null;
  let b = null;
  let fa = null;
  let fb = null;
  let step = pow2(scaleBits - 24);
  let centre = g;
  if (lo !== null && centre.compareTo(lo) <= 0)
    centre = lo.add(step);
  if (hi !== null && centre.compareTo(hi) >= 0)
    centre = hi.subtract(step);
  let ka = 1;
  let kb = 1;
  for (let i = 0;i < 600 && (a === null || b === null); i++) {
    if (a === null) {
      let x = centre.subtract(step);
      if (lo !== null && x.compareTo(lo) <= 0)
        x = lo.add(centre.subtract(lo).divide(pow2(ka++)));
      if (side(x) < 0) {
        a = x;
        fa = last;
      }
    }
    if (b === null) {
      let x = centre.add(step);
      if (hi !== null && x.compareTo(hi) >= 0)
        x = hi.subtract(hi.subtract(centre).divide(pow2(kb++)));
      if (side(x) > 0) {
        b = x;
        fb = last;
      }
    }
    step = step.multiply(Q(16));
  }
  if (a === null || b === null)
    refuse("no-bracket", "could not bracket the quantile; the level may be too close to 0 or 1 for this precision");
  let slow = 0;
  for (let i = 0;i < 400; i++) {
    const width = b.subtract(a);
    if (width.compareTo(tol) <= 0)
      break;
    let c;
    const denom = fb.subtract(fa);
    if (slow < 2 && denom.numerator > 0n) {
      c = a.subtract(fa.multiply(width).divide(denom));
      const nudge = tol.divide(Q(4));
      c = c.subtract(a).compareTo(b.subtract(c)) < 0 ? c.add(nudge) : c.subtract(nudge);
      if (c.compareTo(a) <= 0 || c.compareTo(b) >= 0)
        c = a.add(b).divide(TWO);
    } else {
      c = a.add(b).divide(TWO);
      slow = 0;
    }
    c = dyadic(c, grid);
    if (c.compareTo(a) <= 0 || c.compareTo(b) >= 0) {
      c = a.add(b).divide(TWO);
    }
    const s = side(c);
    const before = width;
    if (s < 0) {
      a = c;
      fa = last;
    } else if (s > 0) {
      b = c;
      fb = last;
    } else {
      const h = tol.divide(TWO);
      const left = c.subtract(h);
      const right = c.add(h);
      if (left.compareTo(a) > 0 && side(left) < 0)
        a = left;
      if (right.compareTo(b) < 0 && side(right) > 0)
        b = right;
      if (b.subtract(a).compareTo(before) >= 0)
        refuse("too-close", "the quantile could not be separated at this precision");
      break;
    }
    if (b.subtract(a).multiply(TWO).compareTo(before) > 0)
      slow++;
    else
      slow = 0;
  }
  return new RationalInterval(a, b);
}

// ../shelf/stats/src/continuous.js
var tidy2 = (v) => v instanceof RationalInterval && v.low.equals(v.high) ? v.low : v;
var iexp = (v, bits) => tidy2(enclose2.exp(v, bits));
var ilog = (v, bits) => tidy2(enclose2.log(v, bits));
var ierf = (v, bits) => tidy2(enclose2.erf(v, bits));
var ipi = (bits) => constants2.pi(bits);
var clamp01 = (v) => {
  if (isQ(v))
    return v;
  const lo = v.low.numerator < 0n ? ZERO : v.low;
  const hi = v.high.compareTo(ONE) > 0 ? ONE : v.high;
  return tidy2(new RationalInterval(lo, hi));
};
var positive = (v, what) => {
  const q = toQ2(v, what);
  if (q.numerator <= 0n)
    refuse("bad-argument", `${what} must be positive, got ${q}`);
  return q;
};
var u01 = (rng) => ((rng.u32() >>> 5) * 67108864 + (rng.u32() >>> 6) + 0.5) / 9007199254740992;
var stdNormal = (rng) => normalQuantile(u01(rng));
function gammaDraw(rng, shape) {
  if (shape < 1)
    return gammaDraw(rng, shape + 1) * u01(rng) ** (1 / shape);
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;; ) {
    const z = stdNormal(rng);
    const v = (1 + c * z) ** 3;
    if (v <= 0)
      continue;
    const u = u01(rng);
    if (Math.log(u) < 0.5 * z * z + d - d * v + d * Math.log(v))
      return d * v;
  }
}

class Continuous2 {
  constructor(spec) {
    Object.assign(this, spec);
    this.kind = "certified";
    Object.defineProperty(this, "_kept", { value: new Map });
    this.fast = Object.freeze({
      pdf: spec._fpdf,
      cdf: spec._fcdf,
      quantile: spec._fquantile ?? ((p) => quantileBy(spec._fcdf, p, spec.low === null ? -Infinity : spec.low.toNumber(), spec.high === null ? Infinity : spec.high.toNumber(), spec._start ?? 0))
    });
    Object.freeze(this);
  }
  #where(x) {
    const q = toQ2(x, "x");
    if (this.low !== null && q.compareTo(this.low) <= 0)
      return [q, -1];
    if (this.high !== null && q.compareTo(this.high) >= 0)
      return [q, 1];
    return [q, 0];
  }
  pdf(x, { bits = 96 } = {}) {
    const [q, where] = this.#where(x);
    if (where !== 0) {
      const edge = where < 0 ? this.low : this.high;
      if (!q.equals(edge))
        return ZERO;
      return this._edge ? this._edge(where, bits) : ZERO;
    }
    return this._pdf(q, bits);
  }
  cdf(x, { bits = 96 } = {}) {
    const v = toValue2(x, "x");
    if (!isQ(v))
      return interval2(lowOf(this.cdf(v.low, { bits })), highOf(this.cdf(v.high, { bits })));
    const [q, where] = this.#where(v);
    if (where < 0)
      return ZERO;
    if (where > 0)
      return ONE;
    return clamp01(this._cdf(q, bits));
  }
  sf(x, { bits = 96 } = {}) {
    const v = toValue2(x, "x");
    if (!isQ(v))
      return interval2(lowOf(this.sf(v.high, { bits })), highOf(this.sf(v.low, { bits })));
    const [q, where] = this.#where(v);
    if (where < 0)
      return ONE;
    if (where > 0)
      return ZERO;
    return clamp01(this._sf ? this._sf(q, bits) : sub2(ONE, this._cdf(q, bits)));
  }
  prob(a, b, { bits = 96 } = {}) {
    const lo = toQ2(a, "a");
    const hi = toQ2(b, "b");
    if (hi.compareTo(lo) < 0)
      refuse("bad-argument", "prob(a, b) needs a ≤ b");
    return clamp01(sub2(this.cdf(hi, { bits: bits + 2 }), this.cdf(lo, { bits: bits + 2 })));
  }
  quantile(p, { bits = 64 } = {}) {
    const level = probability(p, "the level");
    if (level.numerator === 0n)
      return this.low ?? -Infinity;
    if (level.equals(ONE))
      return this.high ?? Infinity;
    const key = `${level}|${bits}`;
    const kept = this._kept.get(key);
    if (kept !== undefined)
      return kept;
    const q = this._quantile ? tidy2(this._quantile(level, bits)) : crossing((x, b) => this._cdf(x, b), level, { guess: this.fast.quantile(level.toNumber()), lo: this.low, hi: this.high, bits });
    if (this._kept.size >= 512)
      this._kept.clear();
    this._kept.set(key, q);
    return q;
  }
  median(options) {
    return this.quantile(HALF, options);
  }
  sd({ bits = 96 } = {}) {
    return this.variance === null ? null : sqrt2(this.variance, bits);
  }
  sample(rng) {
    return this._draw(rng);
  }
  samples(n, rng) {
    const out = new Array(n);
    for (let i = 0;i < n; i++)
      out[i] = this._draw(rng);
    return out;
  }
  sampleExact(rng, { bits = 32 } = {}) {
    const u = new Rational(rng.bits(bits) << 1n | 1n, 1n << BigInt(bits + 1));
    const q = this.quantile(u, { bits: bits + 4 });
    if (isQ(q))
      return q;
    const m = q.low.add(q.high).divide(TWO);
    const size = Math.max(Math.abs(m.toNumber()), 2 ** -40);
    const grid = 1n << BigInt(Math.max(0, bits + 4 - Math.ceil(Math.log2(size))));
    return new Rational(m.multiply(new Rational(grid)).round(), grid);
  }
  samplesExact(n, rng, options) {
    return Array.from({ length: n }, () => this.sampleExact(rng, options));
  }
  toString() {
    return `${this.name}(${Object.values(this.params).join(", ")})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function phiCertified(z, bits) {
  const root = enclose2.sqrt(HALF, bits + 8);
  return div2(add2(ONE, ierf(mul2(z, root), bits + 4)), TWO);
}
function phiDensity(z, bits) {
  const root = sqrt2(mul2(ipi(bits + 8), TWO), bits + 8);
  return div2(iexp(neg2(div2(square(z), TWO)), bits + 4), root);
}
function zQuantile(p, bits) {
  return crossing((x, b) => phiCertified(x, b), p, { guess: normalQuantile(p.toNumber()), bits });
}
function normal2(mu = 0, sigma = 1) {
  const m = toQ2(mu, "the mean μ");
  const s = positive(sigma, "the standard deviation σ");
  const [mf, sf] = [m.toNumber(), s.toNumber()];
  const z = (x) => x.subtract(m).divide(s);
  return new Continuous2({
    name: "normal",
    params: { mu: m, sigma: s },
    low: null,
    high: null,
    mean: m,
    variance: s.multiply(s),
    _pdf: (x, bits) => div2(phiDensity(z(x), bits), s),
    _cdf: (x, bits) => phiCertified(z(x), bits),
    _sf: (x, bits) => phiCertified(z(x).negate(), bits),
    _quantile(p, bits) {
      if (p.equals(HALF))
        return m;
      return add2(m, mul2(zQuantile(p, bits), s));
    },
    _fpdf: (x) => Math.exp(-0.5 * ((x - mf) / sf) ** 2) / (sf * Math.sqrt(2 * Math.PI)),
    _fcdf: (x) => phi((x - mf) / sf),
    _fquantile: (p) => mf + sf * normalQuantile(p),
    _draw: (rng) => mf + sf * stdNormal(rng)
  });
}
function lognormal2(mu = 0, sigma = 1) {
  const m = toQ2(mu, "μ");
  const s = positive(sigma, "σ");
  const [mf, sf] = [m.toNumber(), s.toNumber()];
  const z = (x, bits) => div2(sub2(ilog(x, bits + 8), m), s);
  const s2 = s.multiply(s);
  const mean = iexp(m.add(s2.divide(TWO)), 96);
  return new Continuous2({
    name: "lognormal",
    params: { mu: m, sigma: s },
    low: ZERO,
    high: null,
    _start: Math.exp(mf),
    mean,
    variance: mul2(sub2(iexp(s2, 96), ONE), iexp(m.multiply(TWO).add(s2), 96)),
    _pdf: (x, bits) => div2(phiDensity(z(x, bits), bits), s.multiply(x)),
    _cdf: (x, bits) => phiCertified(z(x, bits), bits),
    _quantile: (p, bits) => iexp(add2(m, mul2(p.equals(HALF) ? ZERO : zQuantile(p, bits + 4), s)), bits + 4),
    _fpdf: (x) => x <= 0 ? 0 : Math.exp(-0.5 * ((Math.log(x) - mf) / sf) ** 2) / (x * sf * Math.sqrt(2 * Math.PI)),
    _fcdf: (x) => x <= 0 ? 0 : phi((Math.log(x) - mf) / sf),
    _fquantile: (p) => Math.exp(mf + sf * normalQuantile(p)),
    _draw: (rng) => Math.exp(mf + sf * stdNormal(rng))
  });
}
function gammaLike(name, params, shape, rate) {
  const [af, rf] = [shape.toNumber(), rate.toNumber()];
  const lg = lgamma(af);
  return new Continuous2({
    name,
    params,
    low: ZERO,
    high: null,
    _start: af / rf,
    mean: shape.divide(rate),
    variance: shape.divide(rate.multiply(rate)),
    _pdf(x, bits) {
      const y = rate.multiply(x);
      const lead = sub2(sub2(mul2(ilog(y, bits + 8), shape.subtract(ONE)), y), tidy2(enclose2.lgamma(shape, bits + 8)));
      return mul2(iexp(lead, bits + 4), rate);
    },
    _edge(where) {
      if (where > 0)
        return ZERO;
      const c = shape.compareTo(ONE);
      if (c < 0)
        refuse("unbounded", `the ${name} density is unbounded at 0`);
      return c === 0 ? rate : ZERO;
    },
    _cdf: (x, bits) => tidy2(enclose2.gammaP(shape, rate.multiply(x), bits)),
    _fpdf: (x) => x <= 0 ? 0 : rf * Math.exp((af - 1) * Math.log(rf * x) - rf * x - lg),
    _fcdf: (x) => gammaP(af, rf * x),
    _draw: (rng) => gammaDraw(rng, af) / rf
  });
}
var gamma2 = (shape, rate = 1) => {
  const a = positive(shape, "the shape");
  const r = positive(rate, "the rate");
  return gammaLike("gamma", { shape: a, rate: r }, a, r);
};
var chiSquare2 = (k) => {
  const d = positive(k, "the degrees of freedom");
  return gammaLike("chiSquare", { df: d }, d.divide(TWO), HALF);
};
function exponential2(rate = 1) {
  const r = positive(rate, "the rate");
  const rf = r.toNumber();
  return new Continuous2({
    name: "exponential",
    params: { rate: r },
    low: ZERO,
    high: null,
    mean: r.reciprocal(),
    variance: r.multiply(r).reciprocal(),
    _pdf: (x, bits) => mul2(iexp(r.multiply(x).negate(), bits + 4), r),
    _edge: (where) => where < 0 ? r : ZERO,
    _cdf: (x, bits) => sub2(ONE, iexp(r.multiply(x).negate(), bits)),
    _sf: (x, bits) => iexp(r.multiply(x).negate(), bits),
    _quantile: (p, bits) => div2(neg2(ilog(ONE.subtract(p), bits + 4)), r),
    _fpdf: (x) => x < 0 ? 0 : rf * Math.exp(-rf * x),
    _fcdf: (x) => x <= 0 ? 0 : -Math.expm1(-rf * x),
    _fquantile: (p) => -Math.log1p(-p) / rf,
    _draw: (rng) => -Math.log(u01(rng)) / rf
  });
}
function weibull2(shape, scale = 1) {
  const k = positive(shape, "the shape");
  const lam = positive(scale, "the scale");
  const [kf, lf] = [k.toNumber(), lam.toNumber()];
  const power = (x, bits) => k.denominator === 1n && k.numerator < 64n ? x.divide(lam).pow(Number(k.numerator)) : iexp(mul2(ilog(x.divide(lam), bits + 8), k), bits + 4);
  const g = (j) => tidy2(enclose2.gamma(ONE.add(Q(j).divide(k)), 104));
  const g1 = g(1);
  return new Continuous2({
    name: "weibull",
    params: { shape: k, scale: lam },
    low: ZERO,
    high: null,
    _start: lf,
    mean: mul2(g1, lam),
    variance: mul2(sub2(g(2), square(g1)), lam.multiply(lam)),
    _pdf(x, bits) {
      const t = power(x, bits);
      return mul2(div2(mul2(t, iexp(neg2(t), bits + 4)), x), k);
    },
    _edge(where) {
      if (where > 0)
        return ZERO;
      const c = k.compareTo(ONE);
      if (c < 0)
        refuse("unbounded", "the weibull density is unbounded at 0");
      return c === 0 ? lam.reciprocal() : ZERO;
    },
    _cdf: (x, bits) => sub2(ONE, iexp(neg2(power(x, bits)), bits)),
    _sf: (x, bits) => iexp(neg2(power(x, bits)), bits),
    _quantile(p, bits) {
      const t = neg2(ilog(ONE.subtract(p), bits + 8));
      return mul2(iexp(div2(ilog(t, bits + 8), k), bits + 4), lam);
    },
    _fpdf: (x) => x <= 0 ? 0 : kf / lf * (x / lf) ** (kf - 1) * Math.exp(-((x / lf) ** kf)),
    _fcdf: (x) => x <= 0 ? 0 : -Math.expm1(-((x / lf) ** kf)),
    _fquantile: (p) => lf * (-Math.log1p(-p)) ** (1 / kf),
    _draw: (rng) => lf * (-Math.log(u01(rng))) ** (1 / kf)
  });
}
var lnBeta = (a, b, bits) => sub2(add2(enclose2.lgamma(a, bits), enclose2.lgamma(b, bits)), enclose2.lgamma(a.add(b), bits));
var lnBetaF = (a, b) => lgamma(a) + lgamma(b) - lgamma(a + b);
function beta2(a, b) {
  const A = positive(a, "a");
  const B = positive(b, "b");
  const [af, bf] = [A.toNumber(), B.toNumber()];
  const s = A.add(B);
  const lb = lnBetaF(af, bf);
  return new Continuous2({
    name: "beta",
    params: { a: A, b: B },
    low: ZERO,
    high: ONE,
    _start: af / (af + bf),
    mean: A.divide(s),
    variance: A.multiply(B).divide(s.multiply(s).multiply(s.add(ONE))),
    _pdf(x, bits) {
      const lead = sub2(add2(mul2(ilog(x, bits + 8), A.subtract(ONE)), mul2(ilog(ONE.subtract(x), bits + 8), B.subtract(ONE))), lnBeta(A, B, bits + 8));
      return iexp(lead, bits + 4);
    },
    _edge(where) {
      const [own, other] = where < 0 ? [A, B] : [B, A];
      const c = own.compareTo(ONE);
      if (c < 0)
        refuse("unbounded", `the beta density is unbounded at ${where < 0 ? 0 : 1}`);
      return c === 0 ? other : ZERO;
    },
    _cdf: (x, bits) => tidy2(enclose2.betaI(x, A, B, bits)),
    _fpdf: (x) => x <= 0 || x >= 1 ? 0 : Math.exp((af - 1) * Math.log(x) + (bf - 1) * Math.log1p(-x) - lb),
    _fcdf: (x) => betaI(x, af, bf),
    _draw(rng) {
      const g1 = gammaDraw(rng, af);
      return g1 / (g1 + gammaDraw(rng, bf));
    }
  });
}
function studentT2(df) {
  const v = positive(df, "the degrees of freedom");
  const vf = v.toNumber();
  const half = v.divide(TWO);
  const lead = lgamma((vf + 1) / 2) - lgamma(vf / 2) - 0.5 * Math.log(vf * Math.PI);
  const tail = (x, bits) => div2(tidy2(enclose2.betaI(v.divide(v.add(x.multiply(x))), half, HALF, bits)), TWO);
  return new Continuous2({
    name: "studentT",
    params: { df: v },
    low: null,
    high: null,
    mean: v.compareTo(ONE) > 0 ? ZERO : null,
    variance: v.compareTo(TWO) > 0 ? v.divide(v.subtract(TWO)) : null,
    _pdf(x, bits) {
      const lg = sub2(enclose2.lgamma(v.add(ONE).divide(TWO), bits + 8), enclose2.lgamma(half, bits + 8));
      const body = mul2(ilog(ONE.add(x.multiply(x).divide(v)), bits + 8), v.add(ONE).divide(TWO));
      return div2(iexp(sub2(lg, body), bits + 4), sqrt2(mul2(ipi(bits + 8), v), bits + 8));
    },
    _cdf: (x, bits) => x.numerator === 0n ? HALF : x.numerator > 0n ? sub2(ONE, tail(x, bits)) : tail(x, bits),
    _sf: (x, bits) => x.numerator === 0n ? HALF : x.numerator > 0n ? tail(x, bits) : sub2(ONE, tail(x, bits)),
    _fpdf: (x) => Math.exp(lead - (vf + 1) / 2 * Math.log1p(x * x / vf)),
    _fcdf(x) {
      const t = 0.5 * betaI(vf / (vf + x * x), vf / 2, 0.5);
      return x > 0 ? 1 - t : t;
    },
    _draw: (rng) => stdNormal(rng) / Math.sqrt(2 * gammaDraw(rng, vf / 2) / vf)
  });
}
function fDist2(d1, d2) {
  const a = positive(d1, "the numerator degrees of freedom");
  const b = positive(d2, "the denominator degrees of freedom");
  const [af, bf] = [a.toNumber(), b.toNumber()];
  const [ha, hb] = [a.divide(TWO), b.divide(TWO)];
  const lb = lnBetaF(af / 2, bf / 2);
  const four = Q(4);
  return new Continuous2({
    name: "fDist",
    params: { d1: a, d2: b },
    low: ZERO,
    high: null,
    _start: 1,
    mean: b.compareTo(TWO) > 0 ? b.divide(b.subtract(TWO)) : null,
    variance: b.compareTo(four) > 0 ? TWO.multiply(b).multiply(b).multiply(a.add(b).subtract(TWO)).divide(a.multiply(b.subtract(TWO).pow(2)).multiply(b.subtract(four))) : null,
    _pdf(x, bits) {
      const ax = a.multiply(x);
      const lead = sub2(sub2(add2(mul2(ilog(ax, bits + 8), ha), mul2(ilog(b, bits + 8), hb)), mul2(ilog(ax.add(b), bits + 8), ha.add(hb))), lnBeta(ha, hb, bits + 8));
      return div2(iexp(lead, bits + 4), x);
    },
    _edge(where) {
      if (where > 0)
        return ZERO;
      const c = a.compareTo(TWO);
      if (c < 0)
        refuse("unbounded", "the F density is unbounded at 0");
      return c === 0 ? ONE : ZERO;
    },
    _cdf: (x, bits) => tidy2(enclose2.betaI(a.multiply(x).divide(a.multiply(x).add(b)), ha, hb, bits)),
    _fpdf: (x) => x <= 0 ? 0 : Math.exp(af / 2 * Math.log(af * x) + bf / 2 * Math.log(bf) - (af + bf) / 2 * Math.log(af * x + bf) - lb) / x,
    _fcdf: (x) => x <= 0 ? 0 : betaI(af * x / (af * x + bf), af / 2, bf / 2),
    _draw: (rng) => gammaDraw(rng, af / 2) / af / (gammaDraw(rng, bf / 2) / bf)
  });
}
function uniform2(a = 0, b = 1) {
  const lo = toQ2(a, "a");
  const hi = toQ2(b, "b");
  if (hi.compareTo(lo) <= 0)
    refuse("bad-argument", "uniform(a, b) needs a < b");
  const w = hi.subtract(lo);
  const [lf, wf] = [lo.toNumber(), w.toNumber()];
  return new Continuous2({
    name: "uniform",
    params: { a: lo, b: hi },
    low: lo,
    high: hi,
    mean: lo.add(hi).divide(TWO),
    variance: w.multiply(w).divide(Q(12)),
    _pdf: () => w.reciprocal(),
    _edge: () => w.reciprocal(),
    _cdf: (x) => x.subtract(lo).divide(w),
    _quantile: (p) => lo.add(p.multiply(w)),
    _fpdf: (x) => x < lf || x > lf + wf ? 0 : 1 / wf,
    _fcdf: (x) => Math.min(1, Math.max(0, (x - lf) / wf)),
    _fquantile: (p) => lf + p * wf,
    _draw: (rng) => lf + wf * u01(rng)
  });
}
function cauchy2(location = 0, scale = 1) {
  const x0 = toQ2(location, "the location");
  const g = positive(scale, "the scale");
  const [xf, gf] = [x0.toNumber(), g.toNumber()];
  const z = (x) => x.subtract(x0).divide(g);
  const atanOverPi = (t, bits) => div2(tidy2(enclose2.atan(t, bits + 8)), ipi(bits + 8));
  return new Continuous2({
    name: "cauchy",
    params: { location: x0, scale: g },
    low: null,
    high: null,
    mean: null,
    variance: null,
    _pdf: (x, bits) => div2(ONE, mul2(ipi(bits + 8), g.multiply(ONE.add(z(x).pow(2))))),
    _cdf: (x, bits) => add2(HALF, atanOverPi(z(x), bits)),
    _sf: (x, bits) => sub2(HALF, atanOverPi(z(x), bits)),
    _fpdf: (x) => 1 / (Math.PI * gf * (1 + ((x - xf) / gf) ** 2)),
    _fcdf: (x) => 0.5 + Math.atan((x - xf) / gf) / Math.PI,
    _fquantile: (p) => xf + gf * Math.tan(Math.PI * (p - 0.5)),
    _draw: (rng) => xf + gf * Math.tan(Math.PI * (u01(rng) - 0.5))
  });
}
// ../shelf/stats/src/tests.js
var ALTERNATIVES = new Set(["two-sided", "less", "greater"]);
var alternativeOf = (a) => {
  if (!ALTERNATIVES.has(a))
    refuse("bad-argument", `the alternative must be "two-sided", "less" or "greater", got "${a}"`);
  return a;
};

class TestResult2 {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  decision(alpha = "0.05") {
    const where = compare2(this.pValue, probability(alpha, "the level α"));
    return where === "above" ? "keep" : where === "too close to call" ? where : "reject";
  }
  reject(alpha = "0.05") {
    const d = this.decision(alpha);
    if (d === "too close to call")
      refuse("too-close", `the p-value ${show2(this.pValue, 12)} cannot be told apart from ${alpha}; ask for more precision`);
    return d === "reject";
  }
  toString() {
    return `${this.test}: p = ${show2(this.pValue, 6)} (${this.kind}, ${this.alternative})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function proportionInterval2(successes, trials, { level = "0.95", method = "exact", bits = 64 } = {}) {
  const n = whole(trials, "the number of trials", { min: 1 });
  const k = whole(successes, "the number of successes");
  if (k > n)
    refuse("bad-argument", "more successes than trials");
  const conf = probability(level, "the level");
  if (conf.numerator === 0n || conf.equals(ONE))
    refuse("bad-argument", "the level must be strictly between 0 and 1");
  const tail = ONE.subtract(conf).divide(TWO);
  const estimate = Q(k, n);
  if (method === "exact") {
    const key = `${k}|${n}|${conf}|${bits}`;
    let ends = KEPT.get(key);
    if (!ends) {
      const low = k === 0 ? ZERO : lowOf(beta2(k, n - k + 1).quantile(tail, { bits }));
      const high = k === n ? ONE : highOf(beta2(k + 1, n - k).quantile(ONE.subtract(tail), { bits }));
      ends = [low, high];
      if (KEPT.size >= 4096)
        KEPT.clear();
      KEPT.set(key, ends);
    }
    return { low: ends[0], high: ends[1], level: conf, method, estimate };
  }
  const z = zFor(ONE.subtract(tail), bits);
  if (method === "wald") {
    const half = mulIv(z, sqrtIv(estimate.multiply(ONE.subtract(estimate)).divide(Q(n)), bits));
    return { low: estimate.subtract(highOf(half)), high: estimate.add(highOf(half)), level: conf, method, estimate };
  }
  if (method === "wilson") {
    const at = (zq, sign) => {
      const z2 = zq.multiply(zq);
      const centre = estimate.add(z2.divide(Q(2 * n)));
      const root = sqrtIv(estimate.multiply(ONE.subtract(estimate)).divide(Q(n)).add(z2.divide(Q(4 * n * n))), bits);
      const denom = ONE.add(z2.divide(Q(n)));
      return sign < 0 ? centre.subtract(zq.multiply(highOf(root))).divide(denom) : centre.add(zq.multiply(highOf(root))).divide(denom);
    };
    const lo = [at(lowOf(z), -1), at(highOf(z), -1)].reduce((a, b) => a.compareTo(b) < 0 ? a : b);
    const hi = [at(lowOf(z), 1), at(highOf(z), 1)].reduce((a, b) => a.compareTo(b) > 0 ? a : b);
    return { low: lo.numerator < 0n ? ZERO : lo, high: hi.compareTo(ONE) > 0 ? ONE : hi, level: conf, method, estimate };
  }
  return refuse("bad-argument", `unknown method "${method}"; use "exact", "wilson" or "wald"`);
}
var STANDARD = normal2(0, 1);
var zFor = (p, bits) => STANDARD.quantile(p, { bits });
var KEPT = new Map;
var sqrtIv = (q, bits) => sqrt2(q, bits);
var mulIv = (a, b) => {
  const lo = lowOf(a).multiply(lowOf(b));
  const hi = highOf(a).multiply(highOf(b));
  return lo.equals(hi) ? lo : interval2(lo, hi);
};
function binomialTest2(successes, trials, p0 = "1/2", { alternative = "two-sided" } = {}) {
  const n = whole(trials, "the number of trials", { min: 1 });
  const k = whole(successes, "the number of successes");
  if (k > n)
    refuse("bad-argument", "more successes than trials");
  const p = probability(p0, "p0");
  const alt = alternativeOf(alternative);
  const d = binomial2(n, p);
  let pValue;
  if (alt === "less")
    pValue = d.cdf(k);
  else if (alt === "greater")
    pValue = d.prob(k, n);
  else {
    const observed = d.pmf(k);
    pValue = ZERO;
    for (let i = 0;i <= n; i++) {
      const q = d.pmf(i);
      if (q.compareTo(observed) <= 0)
        pValue = pValue.add(q);
    }
  }
  return new TestResult2({
    test: "exact binomial test",
    kind: "exact",
    statistic: k,
    n,
    estimate: Q(k, n),
    null: p,
    alternative: alt,
    pValue,
    interval: (options) => proportionInterval2(k, n, options)
  });
}
function fisherTest2(table, { alternative = "two-sided" } = {}) {
  if (!Array.isArray(table) || table.length !== 2 || table.some((r) => !Array.isArray(r) || r.length !== 2))
    refuse("bad-argument", "fisherTest needs a 2×2 table [[a, b], [c, d]]");
  const [[a, b], [c, d]] = table.map((r) => r.map((v) => whole(v, "a count")));
  const alt = alternativeOf(alternative);
  const n = a + b + c + d;
  if (n === 0)
    refuse("no-data", "the table is empty");
  const dist = hypergeometric2(n, a + c, a + b);
  let pValue;
  if (alt === "less")
    pValue = dist.cdf(a);
  else if (alt === "greater")
    pValue = dist.prob(a, dist.max);
  else {
    const observed = dist.pmf(a);
    pValue = ZERO;
    for (let i = dist.min;i <= dist.max; i++) {
      const q = dist.pmf(i);
      if (q.compareTo(observed) <= 0)
        pValue = pValue.add(q);
    }
  }
  return new TestResult2({
    test: "Fisher's exact test",
    kind: "exact",
    statistic: a,
    table: [[a, b], [c, d]],
    alternative: alt,
    pValue,
    oddsRatio: b * c === 0 ? a * d === 0 ? null : Infinity : Q(a * d, b * c),
    null: dist
  });
}
var STATISTICS = {
  mean: (xs) => xs.reduce((s, v) => s.add(v), ZERO).divide(Q(xs.length)),
  median(xs) {
    const s = [...xs].sort((p, q) => p.compareTo(q));
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : s[m - 1].add(s[m]).divide(TWO);
  }
};
function permutationTest2(x, y, { statistic = "mean", alternative = "two-sided", paired = false, limit = 200000, resamples = 9999, seed = 1 } = {}) {
  const xs = values(x, "x");
  const ys = values(y, "y");
  if (xs.some((v) => !isQ(v)) || ys.some((v) => !isQ(v)))
    refuse("needs-exact", "a permutation test needs exact data, not intervals");
  const alt = alternativeOf(alternative);
  const stat = typeof statistic === "function" ? (list) => toQ2(statistic(list), "the statistic") : STATISTICS[statistic];
  if (!stat)
    refuse("bad-argument", `unknown statistic "${statistic}"; use "mean", "median" or a function`);
  if (paired && xs.length !== ys.length)
    refuse("bad-argument", "paired data need lists of the same length");
  const diff = (p, q) => stat(p).subtract(stat(q));
  const observed = diff(xs, ys);
  const extreme = (d) => alt === "greater" ? d.compareTo(observed) >= 0 : alt === "less" ? d.compareTo(observed) <= 0 : d.abs().compareTo(observed.abs()) >= 0;
  const pooled = [...xs, ...ys];
  const n = xs.length;
  const total = paired ? 1n << BigInt(n) : binomial3(pooled.length, n);
  const base = { test: paired ? "paired permutation test" : "permutation test", statistic: observed, alternative: alt, arrangements: total };
  const deal = (chosen) => {
    const first = [];
    const second = [];
    let c = 0;
    for (let i = 0;i < pooled.length; i++) {
      if (c < chosen.length && chosen[c] === i) {
        first.push(pooled[i]);
        c++;
      } else
        second.push(pooled[i]);
    }
    return diff(first, second);
  };
  const swap = (mask) => {
    const first = [];
    const second = [];
    for (let i = 0;i < n; i++) {
      const flip = mask >> BigInt(i) & 1n;
      first.push(flip ? ys[i] : xs[i]);
      second.push(flip ? xs[i] : ys[i]);
    }
    return diff(first, second);
  };
  if (total <= BigInt(limit)) {
    let count = 0n;
    if (paired) {
      for (let mask = 0n;mask < total; mask++)
        if (extreme(swap(mask)))
          count++;
    } else {
      const positions = Array.from({ length: pooled.length }, (_, i) => i);
      for (const chosen of combinations2(positions, n))
        if (extreme(deal(chosen)))
          count++;
    }
    return new TestResult2({ ...base, kind: "exact", pValue: new Rational(count, total), count });
  }
  const B = whole(resamples, "resamples", { min: 1 });
  const g = rng2(seed).fork("permutation test");
  let hits = 0;
  const positions = Array.from({ length: pooled.length }, (_, i) => i);
  for (let r = 0;r < B; r++) {
    const d = paired ? swap(g.bits(n)) : deal(g.sample(positions, n).sort((p, q) => p - q));
    if (extreme(d))
      hits++;
  }
  const ci = proportionInterval2(hits, B, { level: "0.99" });
  return new TestResult2({
    ...base,
    kind: "simulated",
    seed,
    resamples: B,
    hits,
    pValue: Q(hits + 1, B + 1),
    pValueInterval: { low: ci.low, high: ci.high, level: ci.level }
  });
}
// ../shelf/stats/src/model.js
var isDist = (d) => d instanceof Continuous2 || d instanceof Discrete2 || d instanceof Finite2;
var asRng = (seed) => seed instanceof Random2 ? seed : rng2(seed);
var num = (v) => typeof v === "number" ? v : v instanceof Rational ? v.toNumber() : Number(v);
function drawFrom(source, rng, exact, bits) {
  if (source instanceof Continuous2)
    return exact ? source.sampleExact(rng, { bits }) : source.sample(rng);
  if (source instanceof Discrete2 || source instanceof Finite2) {
    const v = source.sample(rng);
    return exact ? toQ2(v, "a draw") : num(v);
  }
  if (typeof source === "function") {
    const v = source(rng);
    return exact ? toQ2(v, "a draw") : num(v);
  }
  return exact ? toQ2(source, "a value") : num(toQ2(source, "a value"));
}
var describeSource = (s) => isDist(s) ? String(s) : typeof s === "function" ? "a function" : String(s);

class Dataset2 {
  constructor(fields) {
    Object.assign(this, fields);
    this.kind = "simulated";
    Object.freeze(this);
  }
  get n() {
    return this.y.length;
  }
  complete() {
    const keep = this.missing.map((m) => !m);
    return { x: this.x ? this.x.filter((_, i) => keep[i]) : undefined, y: this.y.filter((_, i) => keep[i]) };
  }
  toString() {
    const tally = (flags) => flags.reduce((s, f) => s + (f ? 1 : 0), 0);
    return `${this.n} simulated observations from ${this.model} (seed ${JSON.stringify(this.seed)}; ${tally(this.contaminated)} contaminated, ${tally(this.censored)} censored, ${tally(this.missing)} missing)`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}

class Model2 {
  constructor(spec) {
    const known = new Set(["truth", "x", "noise", "spread", "contamination", "xNoise", "round", "censor", "missing", "name"]);
    for (const k of Object.keys(spec))
      if (!known.has(k))
        refuse("bad-argument", `a model has no part called "${k}"`);
    if (spec.truth === undefined)
      refuse("bad-argument", "a model needs a truth: a number, coefficients, or a function of x");
    if (spec.contamination) {
      const c = spec.contamination;
      probability(c.rate, "the contamination rate");
      if (c.noise === undefined && c.value === undefined)
        refuse("bad-argument", "contamination needs { rate, noise } or { rate, value }");
    }
    if (spec.missing !== undefined)
      probability(spec.missing, "the probability of a missing value");
    this.spec = Object.freeze({ ...spec });
    Object.freeze(this);
  }
  with(changes) {
    return new Model2({ ...this.spec, ...changes });
  }
  truthAt(x, exact = false) {
    const t = this.spec.truth;
    if (typeof t === "function")
      return exact ? toQ2(t(x), "the truth") : num(t(x));
    if (Array.isArray(t)) {
      if (exact) {
        const q = toQ2(x ?? 0, "x");
        return t.reduceRight((acc, c) => acc.multiply(q).add(toQ2(c, "a coefficient")), ZERO);
      }
      return t.reduceRight((acc, c) => acc * x + num(toQ2(c, "a coefficient")), 0);
    }
    return exact ? toQ2(t, "the truth") : num(toQ2(t, "the truth"));
  }
  sample(n, seed = 1, { exact = false, bits = 24 } = {}) {
    const count = whole(n, "the number of observations", { min: 1 });
    const s = this.spec;
    const base = asRng(seed);
    const g = { x: base.fork("x"), noise: base.fork("noise"), contamination: base.fork("contamination"), xNoise: base.fork("x noise"), missing: base.fork("missing") };
    const zero = exact ? ZERO : 0;
    const plus = (a, b) => exact ? a.add(b) : a + b;
    const times = (a, b) => exact ? a.multiply(toQ2(b, "the spread")) : a * num(b);
    const roundTo = (v, step) => {
      if (step === undefined)
        return v;
      if (exact) {
        const st = toQ2(step, "the rounding step");
        return new Rational(v.divide(st).round()).multiply(st);
      }
      const st = num(toQ2(step, "the rounding step"));
      return Math.round(v / st) * st;
    };
    const stepX = s.round !== null && typeof s.round === "object" && !(s.round instanceof Rational) ? s.round.x : undefined;
    const stepY = s.round !== null && typeof s.round === "object" && !(s.round instanceof Rational) ? s.round.y : s.round;
    const below = s.censor?.below !== undefined ? exact ? toQ2(s.censor.below, "the lower limit") : num(toQ2(s.censor.below, "the lower limit")) : undefined;
    const above = s.censor?.above !== undefined ? exact ? toQ2(s.censor.above, "the upper limit") : num(toQ2(s.censor.above, "the upper limit")) : undefined;
    const less = (a, b) => exact ? a.compareTo(b) < 0 : a < b;
    const rate = s.contamination ? probability(s.contamination.rate, "the contamination rate") : null;
    const lost = s.missing !== undefined ? probability(s.missing, "the probability of a missing value") : null;
    const hasX = s.x !== undefined;
    const out = { x: hasX ? [] : undefined, y: [], trueX: hasX ? [] : undefined, trueY: [], contaminated: [], censored: [], missing: [] };
    for (let i = 0;i < count; i++) {
      let x;
      if (hasX) {
        x = Array.isArray(s.x) ? exact ? toQ2(s.x[i % s.x.length], "x") : num(toQ2(s.x[i % s.x.length], "x")) : drawFrom(s.x, g.x, exact, bits);
        out.trueX.push(x);
      }
      const truth = this.truthAt(x, exact);
      out.trueY.push(truth);
      const dirty = rate !== null && g.contamination.bool(rate);
      let y;
      if (dirty && s.contamination.value !== undefined)
        y = drawFrom(s.contamination.value, g.contamination, exact, bits);
      else {
        const source = dirty ? s.contamination.noise : s.noise;
        let e = source === undefined ? zero : drawFrom(source, g.noise, exact, bits);
        if (s.spread)
          e = times(e, s.spread(exact ? x : x));
        y = plus(truth, e);
      }
      y = roundTo(y, stepY);
      let cut = false;
      if (below !== undefined && less(y, below))
        [y, cut] = [below, true];
      if (above !== undefined && less(above, y))
        [y, cut] = [above, true];
      const gone = lost !== null && g.missing.bool(lost);
      out.y.push(gone ? exact ? null : NaN : y);
      out.contaminated.push(dirty);
      out.censored.push(cut);
      out.missing.push(gone);
      if (hasX) {
        let seen = s.xNoise === undefined ? x : plus(x, drawFrom(s.xNoise, g.xNoise, exact, bits));
        seen = roundTo(seen, stepX);
        out.x.push(seen);
      }
    }
    return new Dataset2({ ...out, seed: seed instanceof Random2 ? seed.state : seed, exact, model: this.toString() });
  }
  toString() {
    const s = this.spec;
    if (s.name)
      return s.name;
    const t = typeof s.truth === "function" ? "f(x)" : Array.isArray(s.truth) ? s.truth.map((c, i) => i === 0 ? `${c}` : i === 1 ? `${c}·x` : `${c}·x^${i}`).join(" + ") : String(s.truth);
    const parts = [`truth ${t}`];
    if (s.x !== undefined)
      parts.push(`x from ${Array.isArray(s.x) ? `a list of ${s.x.length}` : describeSource(s.x)}`);
    if (s.noise !== undefined)
      parts.push(`noise ${describeSource(s.noise)}${s.spread ? " scaled by a function of x" : ""}`);
    if (s.contamination)
      parts.push(`contamination ${s.contamination.rate} from ${describeSource(s.contamination.noise ?? s.contamination.value)}`);
    if (s.xNoise !== undefined)
      parts.push(`x recorded with error ${describeSource(s.xNoise)}`);
    if (s.round !== undefined)
      parts.push(`rounded to ${typeof s.round === "object" && !(s.round instanceof Rational) ? JSON.stringify(s.round) : s.round}`);
    if (s.censor)
      parts.push(`censored ${s.censor.below !== undefined ? `below ${s.censor.below}` : ""}${s.censor.below !== undefined && s.censor.above !== undefined ? " and " : ""}${s.censor.above !== undefined ? `above ${s.censor.above}` : ""}`);
    if (s.missing !== undefined)
      parts.push(`missing with probability ${s.missing}`);
    return `model(${parts.join("; ")})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
var model2 = (spec) => new Model2(spec);
// ../shelf/stats/src/experiment.js
function source({ model, n, draw }) {
  if (draw) {
    if (typeof draw !== "function")
      refuse("bad-argument", "draw must be a function of the generator");
    return draw;
  }
  if (!(model instanceof Model2))
    refuse("bad-argument", "an experiment needs { model, n } or a draw(rng) function");
  const size = whole(n, "the sample size n", { min: 1 });
  return (rng) => model.sample(size, rng);
}

class SimulatedRate2 {
  constructor(fields) {
    Object.assign(this, fields);
    this.kind = "simulated";
    Object.freeze(this);
  }
  compare(value) {
    const q = toQ2(value, "the value");
    return q.compareTo(this.interval.low) < 0 ? "below" : q.compareTo(this.interval.high) > 0 ? "above" : "inside";
  }
  toString() {
    return `${show2(this.rate, 4)} (simulated: ${this.hits} of ${this.runs} runs, seed ${JSON.stringify(this.seed)}; ${show2(this.interval.level.multiply(Q(100)), 1)}% interval ${show2(this.interval.low, 4)} to ${show2(this.interval.high, 4)})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function howOften2({ event, runs = 1000, seed = 1, level = "0.95", ...rest }) {
  if (typeof event !== "function")
    refuse("bad-argument", "howOften needs an event: a function of the data that returns true or false");
  const draw = source(rest);
  const R = whole(runs, "runs", { min: 1 });
  const base = rng2(seed);
  let hits = 0;
  for (let i = 0;i < R; i++)
    if (event(draw(base.fork(`run ${i}`), i), i))
      hits++;
  const ci = proportionInterval2(hits, R, { level });
  return new SimulatedRate2({ rate: Q(hits, R), hits, runs: R, seed, interval: { low: ci.low, high: ci.high, level: ci.level } });
}
function coverage2({ interval, truth, ...rest }) {
  if (typeof interval !== "function")
    refuse("bad-argument", "coverage needs an interval procedure: a function of the data that returns [low, high]");
  if (truth === undefined)
    refuse("bad-argument", "coverage needs the truth the intervals are meant to contain");
  const t = toQ2(truth, "the truth");
  let width = 0;
  const result = howOften2({
    ...rest,
    event(data) {
      const got = interval(data);
      const [lo, hi] = Array.isArray(got) ? got : [got.low, got.high];
      const [l, h] = [toQ2(lowOf(asExact(lo)), "the lower end"), toQ2(highOf(asExact(hi)), "the upper end")];
      width += h.subtract(l).toNumber();
      return l.compareTo(t) <= 0 && t.compareTo(h) <= 0;
    }
  });
  return new SimulatedRate2({ ...result, truth: t, meanWidth: width / result.runs });
}
var asExact = (v) => v instanceof Rational || v instanceof RationalInterval ? v : toQ2(v, "an end of the interval");
function rejects(outcome, alpha) {
  if (typeof outcome === "boolean")
    return outcome;
  const p = outcome instanceof TestResult2 ? outcome.pValue : outcome;
  if (typeof p === "number")
    return p <= alpha.toNumber();
  if (isQ(p) || p instanceof RationalInterval) {
    if (highOf(p).compareTo(alpha) <= 0)
      return true;
    if (lowOf(p).compareTo(alpha) > 0)
      return false;
    return toNumber2(p) <= alpha.toNumber();
  }
  return refuse("bad-argument", "a test procedure must return a p-value, a test result, or true/false");
}
function rejectionRate2({ test, alpha = "0.05", ...rest }) {
  if (typeof test !== "function")
    refuse("bad-argument", "rejectionRate needs a test: a function of the data that returns a p-value");
  const a = probability(alpha, "α");
  const result = howOften2({ ...rest, event: (data) => rejects(test(data), a) });
  return new SimulatedRate2({ ...result, alpha: a });
}
function powerCurve2({ effects, model, draw, ...rest }) {
  if (!Array.isArray(effects) || !effects.length)
    refuse("bad-argument", "powerCurve needs a list of effects");
  if (typeof model !== "function" && typeof draw !== "function")
    refuse("bad-argument", "powerCurve needs model: (effect) => model or draw: (effect) => (rng) => data");
  return effects.map((effect) => {
    const r = rejectionRate2({ ...rest, ...typeof model === "function" ? { model: model(effect) } : { draw: draw(effect) } });
    return new SimulatedRate2({ ...r, effect });
  });
}

class SimulatedEstimates2 {
  constructor(fields) {
    Object.assign(this, fields);
    this.kind = "simulated";
    Object.freeze(this);
  }
  toString() {
    const f = (v) => Number(v.toPrecision(5));
    const bias = this.truth === undefined ? "" : `, bias ${f(this.bias)} ± ${f(1.96 * this.standardError)}, rmse ${f(this.rmse)}`;
    return `mean ${f(this.mean)}, sd ${f(this.sd)}${bias} (simulated: ${this.runs} runs, seed ${JSON.stringify(this.seed)})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function estimatorStudy2({ estimator, truth, runs = 1000, seed = 1, ...rest }) {
  if (typeof estimator !== "function")
    refuse("bad-argument", "estimatorStudy needs an estimator: a function of the data that returns a number");
  const draw = source(rest);
  const R = whole(runs, "runs", { min: 2 });
  const base = rng2(seed);
  const estimates = new Array(R);
  for (let i = 0;i < R; i++) {
    const v = estimator(draw(base.fork(`run ${i}`), i), i);
    estimates[i] = typeof v === "number" ? v : toNumber2(v);
  }
  const mean = estimates.reduce((s, v) => s + v, 0) / R;
  const sd = Math.sqrt(estimates.reduce((s, v) => s + (v - mean) ** 2, 0) / (R - 1));
  const out = { estimates, mean, sd, standardError: sd / Math.sqrt(R), runs: R, seed };
  if (truth !== undefined) {
    const t = typeof truth === "number" ? truth : toNumber2(toQ2(truth, "the truth"));
    out.truth = t;
    out.bias = mean - t;
    out.rmse = Math.sqrt(estimates.reduce((s, v) => s + (v - t) ** 2, 0) / R);
  }
  return new SimulatedEstimates2(out);
}
export { StatsError2, refuse, Q, ZERO, ONE, TWO, HALF, isQ, toQ2, toValue2, interval2, lowOf, highOf, add2, sub2, mul2, div2, neg2, min2, max2, sqrt2, toNumber2, show2, compare2, whole, probability, Finite2, finite2, die2, dice2, coin2, deck2, draw2, bayes2, Discrete2, bernoulli2, binomial2, geometric2, negativeBinomial2, hypergeometric2, discreteUniform2, poisson2, values, count2, sum2, mean2, weightedMean2, variance2, sd2, moment2, skewness2, kurtosis2, min3, max3, range2, quantile2, median2, quartiles2, iqr2, fiveNumber2, mad2, trimmedMean2, frequencies2, modes2, histogram2, covariance2, correlation2, leastSquares2, summary2, fast2, quantileBy, crossing, u01, Continuous2, normal2, lognormal2, gamma2, chiSquare2, exponential2, weibull2, beta2, studentT2, fDist2, uniform2, cauchy2, TestResult2, proportionInterval2, binomialTest2, fisherTest2, permutationTest2, Dataset2, Model2, model2, SimulatedRate2, howOften2, coverage2, rejectionRate2, powerCurve2, SimulatedEstimates2, estimatorStudy2 };

//# debugId=537275F41A7199B064756E2164756E21
//# sourceMappingURL=chunk-14bmsspr.js.map
