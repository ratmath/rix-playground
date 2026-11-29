import {
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  ComplexError2,
  refuse3,
  ZERO2,
  ONE2,
  TWO2,
  Q2,
  isqrt2,
  Complex2
} from "./chunk-zd1zpm40.js";
import {
  bernoulli3,
  enclose2,
  constants2,
  parse3
} from "./chunk-jd3f32ev.js";
import {
  Refinement2
} from "./chunk-gbd06bxx.js";
// ../shelf/complex/src/enclosure.js
var iv = (lo, hi = lo) => ({ lo, hi });
var min = (a, b) => a.compareTo(b) <= 0 ? a : b;
var max = (a, b) => a.compareTo(b) >= 0 ? a : b;
var I2 = {
  of(x) {
    if (x instanceof RationalInterval)
      return iv(x.low, x.high);
    if (x && x.lo instanceof Rational)
      return x;
    if (Array.isArray(x))
      return iv(min(Q2(x[0]), Q2(x[1])), max(Q2(x[0]), Q2(x[1])));
    const q = Q2(x);
    return iv(q, q);
  },
  add: (a, b) => iv(a.lo.add(b.lo), a.hi.add(b.hi)),
  sub: (a, b) => iv(a.lo.subtract(b.hi), a.hi.subtract(b.lo)),
  neg: (a) => iv(a.hi.negate(), a.lo.negate()),
  mul(a, b) {
    const p = [a.lo.multiply(b.lo), a.lo.multiply(b.hi), a.hi.multiply(b.lo), a.hi.multiply(b.hi)];
    return iv(p.reduce(min), p.reduce(max));
  },
  scale: (a, q) => q.numerator >= 0n ? iv(a.lo.multiply(q), a.hi.multiply(q)) : iv(a.hi.multiply(q), a.lo.multiply(q)),
  sq(a) {
    const l = a.lo.multiply(a.lo);
    const h = a.hi.multiply(a.hi);
    return I2.hasZero(a) ? iv(ZERO2, max(l, h)) : iv(min(l, h), max(l, h));
  },
  recip(a) {
    if (I2.hasZero(a))
      refuse3("division-by-zero", "division by an interval that contains zero");
    return iv(ONE2.divide(a.hi), ONE2.divide(a.lo));
  },
  div: (a, b) => I2.mul(a, I2.recip(b)),
  hull: (a, b) => iv(min(a.lo, b.lo), max(a.hi, b.hi)),
  meet(a, b) {
    const lo = max(a.lo, b.lo);
    const hi = min(a.hi, b.hi);
    return lo.compareTo(hi) <= 0 ? iv(lo, hi) : null;
  },
  hasZero: (a) => a.lo.numerator <= 0n && a.hi.numerator >= 0n,
  has: (a, q) => a.lo.compareTo(q) <= 0 && a.hi.compareTo(q) >= 0,
  width: (a) => a.hi.subtract(a.lo),
  isPoint: (a) => a.lo.equals(a.hi),
  mid: (a) => a.lo.add(a.hi).divide(TWO2),
  round: (a, bits) => iv(roundDown(a.lo, bits), roundUp(a.hi, bits)),
  toCore: (a) => new RationalInterval(a.lo, a.hi)
};
var bitlen = (n) => (n < 0n ? -n : n).toString(2).length;
function roundDown(q, bits) {
  if (q.numerator === 0n || bitlen(q.denominator) <= bits)
    return q;
  const shift = BigInt(Math.max(0, bits + bitlen(q.denominator) - bitlen(q.numerator) + 1));
  const scaled = q.numerator << shift;
  let f = scaled / q.denominator;
  if (scaled % q.denominator !== 0n && scaled < 0n)
    f -= 1n;
  return new Rational(f, 1n << shift);
}
var roundUp = (q, bits) => roundDown(q.negate(), bits).negate();
function sqrtUp(q, bits = 64) {
  if (q.numerator === 0n)
    return ZERO2;
  const shift = BigInt(2 * Math.max(8, bits + bitlen(q.denominator) - bitlen(q.numerator)));
  const n = (q.numerator << shift) / q.denominator;
  const r = isqrt2(n);
  const exact = r * r === n && (q.numerator << shift) % q.denominator === 0n;
  return new Rational(exact ? r : r + 1n, 1n << shift / 2n);
}
function sqrtDown(q, bits = 64) {
  if (q.numerator === 0n)
    return ZERO2;
  const shift = BigInt(2 * Math.max(8, bits + bitlen(q.denominator) - bitlen(q.numerator)));
  return new Rational(isqrt2((q.numerator << shift) / q.denominator), 1n << shift / 2n);
}
var fixed = (q, places) => {
  const neg = q.numerator < 0n;
  const a = q.abs();
  const scaled = (a.numerator * 10n ** BigInt(places) * 2n + a.denominator) / (a.denominator * 2n);
  let t = scaled.toString().padStart(places + 1, "0");
  t = places ? `${t.slice(0, t.length - places)}.${t.slice(t.length - places)}`.replace(/\.?0+$/, "") : t;
  return (neg && scaled !== 0n ? "-" : "") + (t || "0");
};
var placesFor = (digits, ...qs) => {
  let e = -Infinity;
  for (const q of qs)
    if (q.numerator !== 0n)
      e = Math.max(e, q.abs().numerator.toString().length - q.abs().denominator.toString().length);
  return Number.isFinite(e) ? Math.max(0, digits - e - 1) : 0;
};
var dec = (q, digits) => q.denominator === 1n ? q.numerator.toString() : fixed(q, placesFor(digits, q));

class Rect2 {
  constructor(re, im) {
    this.re = I2.of(re);
    this.im = I2.of(im);
    Object.freeze(this.re);
    Object.freeze(this.im);
    Object.freeze(this);
  }
  static from(x) {
    if (x instanceof Rect2)
      return x;
    if (x instanceof Disc2)
      return x.toRect();
    const z = Complex2.from(x);
    return new Rect2(iv(z.re), iv(z.im));
  }
  static hull(...items) {
    return items.map(Rect2.from).reduce((a, b) => a.hull(b));
  }
  get isPoint() {
    return I2.isPoint(this.re) && I2.isPoint(this.im);
  }
  get center() {
    return new Complex2(I2.mid(this.re), I2.mid(this.im));
  }
  get width() {
    return I2.width(this.re);
  }
  get height() {
    return I2.width(this.im);
  }
  get size() {
    return this.width.compareTo(this.height) >= 0 ? this.width : this.height;
  }
  corners() {
    const { re, im } = this;
    return [new Complex2(re.lo, im.lo), new Complex2(re.hi, im.lo), new Complex2(re.hi, im.hi), new Complex2(re.lo, im.hi)];
  }
  add(o) {
    o = Rect2.from(o);
    return new Rect2(I2.add(this.re, o.re), I2.add(this.im, o.im));
  }
  sub(o) {
    o = Rect2.from(o);
    return new Rect2(I2.sub(this.re, o.re), I2.sub(this.im, o.im));
  }
  mul(o) {
    o = Rect2.from(o);
    return new Rect2(I2.sub(I2.mul(this.re, o.re), I2.mul(this.im, o.im)), I2.add(I2.mul(this.re, o.im), I2.mul(this.im, o.re)));
  }
  neg() {
    return new Rect2(I2.neg(this.re), I2.neg(this.im));
  }
  conj() {
    return new Rect2(this.re, I2.neg(this.im));
  }
  scale(q) {
    q = Q2(q);
    return new Rect2(I2.scale(this.re, q), I2.scale(this.im, q));
  }
  timesI() {
    return new Rect2(I2.neg(this.im), this.re);
  }
  normRange() {
    return I2.add(I2.sq(this.re), I2.sq(this.im));
  }
  inv() {
    if (this.containsZero())
      refuse3("division-by-zero", `division by an enclosure that contains zero: ${this}`);
    const n = this.normRange();
    return new Rect2(I2.div(this.re, n), I2.div(I2.neg(this.im), n));
  }
  div(o) {
    o = Rect2.from(o);
    if (o.isPoint && this.isPoint)
      return Rect2.from(this.center.div(o.center));
    return this.mul(o.inv());
  }
  pow(n) {
    if (!Number.isInteger(n))
      throw new RangeError("Rect.pow takes a whole-number exponent");
    if (n < 0)
      return this.inv().pow(-n);
    let result = Rect2.from(Complex2.ONE);
    let base = this;
    while (n > 0) {
      if (n & 1)
        result = result.mul(base);
      n >>= 1;
      if (n)
        base = base.mul(base);
    }
    return result;
  }
  containsZero() {
    return I2.hasZero(this.re) && I2.hasZero(this.im);
  }
  contains(o) {
    o = Rect2.from(o);
    return this.re.lo.compareTo(o.re.lo) <= 0 && this.re.hi.compareTo(o.re.hi) >= 0 && this.im.lo.compareTo(o.im.lo) <= 0 && this.im.hi.compareTo(o.im.hi) >= 0;
  }
  intersects(o) {
    return this.intersect(o) !== null;
  }
  intersect(o) {
    o = Rect2.from(o);
    const re = I2.meet(this.re, o.re);
    const im = I2.meet(this.im, o.im);
    return re && im ? new Rect2(re, im) : null;
  }
  hull(o) {
    o = Rect2.from(o);
    return new Rect2(I2.hull(this.re, o.re), I2.hull(this.im, o.im));
  }
  round(bits = 64) {
    return new Rect2(I2.round(this.re, bits), I2.round(this.im, bits));
  }
  toDisc() {
    const half = new Complex2(this.width.divide(TWO2), this.height.divide(TWO2));
    return new Disc2(this.center, sqrtUp(half.norm()));
  }
  split() {
    const c = this.center;
    const { re, im } = this;
    return [new Rect2(iv(re.lo, c.re), iv(im.lo, c.im)), new Rect2(iv(c.re, re.hi), iv(im.lo, c.im)), new Rect2(iv(c.re, re.hi), iv(c.im, im.hi)), new Rect2(iv(re.lo, c.re), iv(c.im, im.hi))];
  }
  get real() {
    return I2.toCore(this.re);
  }
  get imag() {
    return I2.toCore(this.im);
  }
  toString(digits = 12) {
    if (this.isPoint)
      return this.center.toString();
    const c = this.center;
    const r = this.size.divide(TWO2);
    const tiny = c.re.abs().compareTo(c.im.abs()) > 0 ? c.re.abs() : c.im.abs();
    if (tiny.compareTo(r) <= 0)
      return `0 + 0i ± ${Number(r.add(tiny).toNumber().toPrecision(2)).toExponential()}`;
    const places = placesFor(digits, c.re, c.im);
    const re = fixed(c.re, places);
    const im = fixed(c.im.abs(), places);
    const sign = c.im.numerator < 0n && im !== "0" ? "-" : "+";
    return `${re} ${sign} ${im}i ± ${Number(r.toNumber().toPrecision(2)).toExponential()}`;
  }
  toJSON() {
    return { re: [this.re.lo.toString(), this.re.hi.toString()], im: [this.im.lo.toString(), this.im.hi.toString()] };
  }
}
function rect2(a, b) {
  if (b === undefined)
    return Rect2.from(a);
  if (Array.isArray(a) || a instanceof RationalInterval)
    return new Rect2(I2.of(a), I2.of(b));
  const z = Complex2.from(a);
  const r = Q2(b);
  return new Rect2(iv(z.re.subtract(r), z.re.add(r)), iv(z.im.subtract(r), z.im.add(r)));
}

class Disc2 {
  constructor(center, radius = ZERO2) {
    this.center = Complex2.from(center);
    this.radius = Q2(radius);
    if (this.radius.numerator < 0n)
      throw new RangeError("a disc needs a radius ≥ 0");
    Object.freeze(this);
  }
  static from(x) {
    if (x instanceof Disc2)
      return x;
    if (x instanceof Rect2)
      return x.toDisc();
    return new Disc2(Complex2.from(x), ZERO2);
  }
  get isPoint() {
    return this.radius.equals(ZERO2);
  }
  add(o) {
    o = Disc2.from(o);
    return new Disc2(this.center.add(o.center), this.radius.add(o.radius));
  }
  sub(o) {
    o = Disc2.from(o);
    return new Disc2(this.center.sub(o.center), this.radius.add(o.radius));
  }
  neg() {
    return new Disc2(this.center.neg(), this.radius);
  }
  conj() {
    return new Disc2(this.center.conj(), this.radius);
  }
  mul(o) {
    o = Disc2.from(o);
    const m1 = this.isPoint && o.isPoint ? ZERO2 : sqrtUp(this.center.norm());
    const m2 = this.isPoint && o.isPoint ? ZERO2 : sqrtUp(o.center.norm());
    return new Disc2(this.center.mul(o.center), m1.multiply(o.radius).add(m2.multiply(this.radius)).add(this.radius.multiply(o.radius)));
  }
  inv() {
    const d = this.center.norm().subtract(this.radius.multiply(this.radius));
    if (d.numerator <= 0n)
      refuse3("division-by-zero", `division by a disc that contains zero: ${this}`);
    return new Disc2(this.center.conj().scale(ONE2.divide(d)), this.radius.divide(d));
  }
  div(o) {
    return this.mul(Disc2.from(o).inv());
  }
  scale(q) {
    q = Q2(q);
    return new Disc2(this.center.scale(q), this.radius.multiply(q.abs()));
  }
  contains(o) {
    if (o instanceof Rect2)
      return o.corners().every((z) => this.contains(z));
    o = Disc2.from(o);
    const gap = this.radius.subtract(o.radius);
    return gap.numerator >= 0n && this.center.sub(o.center).norm().compareTo(gap.multiply(gap)) <= 0;
  }
  containsZero() {
    return this.contains(Complex2.ZERO);
  }
  intersects(o) {
    o = Disc2.from(o);
    const sum = this.radius.add(o.radius);
    return this.center.sub(o.center).norm().compareTo(sum.multiply(sum)) <= 0;
  }
  hull(o) {
    o = Disc2.from(o);
    if (this.contains(o))
      return this;
    if (o.contains(this))
      return o;
    const d = sqrtUp(this.center.sub(o.center).norm());
    const t = d.add(o.radius).subtract(this.radius).divide(d.multiply(TWO2));
    const r1 = t.multiply(d).add(this.radius);
    const r2 = ONE2.subtract(t).multiply(d).add(o.radius);
    return new Disc2(this.center.add(o.center.sub(this.center).scale(t)), r1.compareTo(r2) >= 0 ? r1 : r2);
  }
  toRect() {
    const { center: c, radius: r } = this;
    return new Rect2(iv(c.re.subtract(r), c.re.add(r)), iv(c.im.subtract(r), c.im.add(r)));
  }
  toString(digits = 12) {
    if (this.isPoint)
      return this.center.toString();
    const long = [this.center.re, this.center.im].some((q) => q.denominator.toString().length > 9);
    const c = long ? `${dec(this.center.re, digits)} ${this.center.im.numerator < 0n ? "-" : "+"} ${dec(this.center.im.abs(), digits)}i` : this.center.toString();
    return `disc(${c}, ${dec(this.radius, digits)})`;
  }
  toJSON() {
    return { center: this.center.toJSON(), radius: this.radius.toString() };
  }
}
var disc2 = (center, radius = ZERO2) => new Disc2(center, radius);
// ../shelf/complex/src/functions.js
var HALF = new Rational(1n, 2n);
var NEG1 = new Rational(-1n);
var EXTRA = 16;
var F = (name, a, bits) => {
  const r = enclose2[name](I2.isPoint(a) ? a.lo : I2.toCore(a), bits);
  return iv(r.low, r.high);
};
var piIv = (bits) => {
  const p = constants2.pi(bits);
  return iv(p.low, p.high);
};
var pt = (q) => iv(q, q);
function atanAt(t, bits) {
  if (t.denominator.toString(2).length <= bits)
    return F("atan", pt(t), bits);
  const scale = 1n << BigInt(bits);
  const n = t.numerator * scale;
  let f = n / t.denominator;
  if (n % t.denominator !== 0n && n < 0n)
    f -= 1n;
  return F("atan", iv(new Rational(f, scale), new Rational(f + 1n, scale)), bits);
}
var toRect = (z) => Rect2.from(z);
var exactInput = (z) => z instanceof Rect2 || z instanceof Disc2 ? z.isPoint : true;
var plan = (z, opts) => {
  const bits = typeof opts === "number" ? opts : opts?.bits ?? 64;
  return { bits, work: bits + EXTRA, finish: (r) => exactInput(z) ? r.round(bits + 4) : r.round(bits + EXTRA) };
};
function modulus2(z, bits = 64) {
  const r = toRect(z);
  const n = r.normRange();
  return new RationalInterval(sqrtDown(n.lo, bits), sqrtUp(n.hi, bits));
}
function argPoint(x, y, bits, onAxis = "above") {
  const sx = x.numerator;
  const sy = y.numerator;
  if (sx === 0n && sy === 0n)
    refuse3("branch-point", "the argument of 0 is undefined");
  const pi = piIv(bits);
  const half = I2.scale(pi, HALF);
  if (sx === 0n)
    return sy > 0n ? half : I2.neg(half);
  if (y.abs().compareTo(x.abs()) > 0) {
    const a = atanAt(x.divide(y), bits);
    return sy > 0n ? I2.sub(half, a) : I2.sub(I2.neg(half), a);
  }
  const a = atanAt(y.divide(x), bits);
  if (sx > 0n)
    return a;
  return sy > 0n || sy === 0n && onAxis === "above" ? I2.add(a, pi) : I2.sub(a, pi);
}
var touchesNegativeAxis = (r) => r.re.lo.numerator < 0n && I2.hasZero(r.im);
var clip = (r, side) => {
  switch (side) {
    case "above":
      return new Rect2(r.re, iv(r.im.lo.numerator < 0n ? ZERO2 : r.im.lo, r.im.hi));
    case "below":
      return new Rect2(r.re, iv(r.im.lo, r.im.hi.numerator > 0n ? ZERO2 : r.im.hi));
    case "right":
      return new Rect2(iv(r.re.lo.numerator < 0n ? ZERO2 : r.re.lo, r.re.hi), r.im);
    case "left":
      return new Rect2(iv(r.re.lo, r.re.hi.numerator > 0n ? ZERO2 : r.re.hi), r.im);
  }
  return r;
};
function argRange(r, bits, side = null) {
  if (r.containsZero())
    refuse3("branch-point", `the enclosure ${r} contains 0, where the argument is undefined`);
  if (side === null && touchesNegativeAxis(r))
    refuse3("branch-cut", `the enclosure ${r} touches the negative real axis`);
  return r.corners().map((c) => argPoint(c.re, c.im, bits, side ?? "above")).reduce(I2.hull);
}

class Branched2 {
  constructor(fields) {
    Object.assign(this, { value: null, straddles: false, candidates: [], convention: null, branch: "principal" }, fields);
    Object.freeze(this.candidates);
    Object.freeze(this);
  }
  get rect() {
    if (this.value)
      return this.value;
    return refuse3("branch-cut", `${this.name}: the input touches the branch cut (${this.cut}); choose { side: ${this.candidates.map((c) => `"${c.side}"`).join(" or ")} }`);
  }
  get hull() {
    return this.value ?? this.candidates.map((c) => c.value).reduce((a, b) => a.hull(b));
  }
  toString(digits) {
    if (this.value)
      return `${this.value.toString(digits)}${this.branch === "principal" ? "" : `  (branch ${this.branch})`}`;
    const parts = this.candidates.map((c) => `${c.side}: ${c.value.toString(digits)}`).join(";  ");
    return `on the cut (${this.cut}).  ${parts}${this.convention ? `.  Convention: ${this.convention.side}` : ""}`;
  }
}
function withCut(name, z, opts, { cut, touches, sides, evalSide, convention, shift, infer }) {
  const p = plan(z, opts);
  const o = typeof opts === "object" && opts ? opts : {};
  const r = toRect(z);
  const done = (v) => p.finish(shift ? shift(v, o.branch ?? 0, p.work) : v);
  const branch = shift && o.branch ? o.branch : "principal";
  if (o.branch && !shift)
    refuse3("bad-option", `${name} has no numbered branches; use { side } on its cut`);
  if (!touches(r)) {
    let side = null;
    if (infer === "real")
      side = r.im.lo.numerator >= 0n ? "above" : r.im.hi.numerator <= 0n ? "below" : null;
    if (infer === "imag")
      side = r.re.lo.numerator >= 0n ? "right" : r.re.hi.numerator <= 0n ? "left" : null;
    return new Branched2({ name, cut, branch, value: done(evalSide(r, side, p.work)) });
  }
  if (o.side) {
    if (!sides.includes(o.side))
      refuse3("bad-option", `${name}: side must be ${sides.map((s) => `"${s}"`).join(" or ")}`);
    return new Branched2({ name, cut, branch, value: done(evalSide(clip(r, o.side), o.side, p.work)) });
  }
  const candidates = sides.map((side) => ({ side, value: done(evalSide(clip(r, side), side, p.work)) }));
  const conv = r.isPoint && convention ? candidates.find((c) => c.side === convention(r.center)) : null;
  return new Branched2({ name, cut, branch, straddles: true, candidates, convention: conv ?? null });
}
var REAL_SIDES = ["above", "below"];
var IMAG_SIDES = ["right", "left"];
var NEG_AXIS = "the negative real axis";
function expRect(r, bits) {
  const e = F("exp", r.re, bits);
  return new Rect2(I2.mul(e, F("cos", r.im, bits)), I2.mul(e, F("sin", r.im, bits)));
}
function sinRect(r, bits) {
  return new Rect2(I2.mul(F("sin", r.re, bits), F("cosh", r.im, bits)), I2.mul(F("cos", r.re, bits), F("sinh", r.im, bits)));
}
function cosRect(r, bits) {
  return new Rect2(I2.mul(F("cos", r.re, bits), F("cosh", r.im, bits)), I2.neg(I2.mul(F("sin", r.re, bits), F("sinh", r.im, bits))));
}
var modelHook = null;
var _setModelHook = (h) => modelHook = h;
var single = (f, name) => (z, opts) => {
  if (modelHook?.is(z))
    return modelHook.apply(name, [z]);
  const p = plan(z, opts);
  return p.finish(f(toRect(z), p.work));
};
var exp2 = single(expRect, "exp");
var sin2 = single(sinRect, "sin");
var cos2 = single(cosRect, "cos");
var sinh2 = single((r, b) => sinRect(r.timesI(), b).timesI().neg(), "sinh");
var cosh2 = single((r, b) => cosRect(r.timesI(), b), "cosh");
var quotient = (num, den, name) => (r, b) => {
  const d = den(r, b);
  if (d.containsZero())
    refuse3("pole", `${name}: the enclosure ${r} may contain a pole`);
  return num(r, b).div(d);
};
var tan2 = single(quotient(sinRect, cosRect, "tan"), "tan");
var tanh2 = single((r, b) => quotient(sinRect, cosRect, "tanh")(r.timesI(), b).timesI().neg(), "tanh");
function logRect(r, bits, side) {
  if (r.containsZero())
    refuse3("branch-point", `log: the enclosure ${r} contains 0`);
  const n = r.normRange();
  return new Rect2(I2.scale(F("log", n, bits), HALF), argRange(r, bits, side));
}
var addTurns = (v, k, bits) => k ? v.add(new Rect2(pt(ZERO2), I2.scale(piIv(bits), new Rational(BigInt(2 * k))))) : v;
function log2(z, opts) {
  if (modelHook?.is(z))
    return modelHook.apply("log", [z, opts]);
  return withCut("log", z, opts, { cut: NEG_AXIS, touches: touchesNegativeAxis, sides: REAL_SIDES, evalSide: (r, side, bits) => logRect(r, bits, side), convention: () => "above", shift: addTurns });
}
function rootRect(r, n, bits, side) {
  if (r.isPoint && r.center.isZero())
    return r;
  if (r.containsZero())
    refuse3("branch-point", `a root of the enclosure ${r}, which contains its branch point 0`);
  const nr = r.normRange();
  const m = n === 2 ? F("sqrt", F("sqrt", nr, bits), bits) : F("exp", I2.scale(F("log", nr, bits), new Rational(1n, BigInt(2 * n))), bits);
  const th = I2.scale(argRange(r, bits, side), new Rational(1n, BigInt(n)));
  return new Rect2(I2.mul(m, F("cos", th, bits)), I2.mul(m, F("sin", th, bits)));
}
var turnRoot = (n) => (v, k, bits) => {
  if (!k)
    return v;
  const th = I2.scale(piIv(bits), new Rational(BigInt(2 * k), BigInt(n)));
  return v.mul(new Rect2(F("cos", th, bits), F("sin", th, bits)));
};
function root2(z, n, opts) {
  if (modelHook?.is(z))
    return modelHook.apply("root", [z, n, opts]);
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError("root needs a positive whole number n");
  const o = typeof opts === "object" && opts ? opts : {};
  if (n === 2 && exactInput(z) && o.side) {
    const c = toRect(z).center;
    const w = c.exactSqrt();
    if (w && c.im.equals(ZERO2) && c.re.numerator < 0n) {
      const up = w[0].im.numerator > 0n ? w[0] : w[1];
      return new Branched2({ name: "sqrt", cut: NEG_AXIS, branch: o.branch ? o.branch : "principal", value: Rect2.from(o.side === "above" !== Boolean(o.branch % 2) ? up : up.neg()) });
    }
  }
  if (n === 2 && exactInput(z) && !o.side) {
    const c = toRect(z).center;
    const w = c.exactSqrt();
    const onCut = c.im.equals(ZERO2) && c.re.numerator < 0n;
    const branch = o.branch ? o.branch : "principal";
    const pick = (v) => Rect2.from(o.branch % 2 ? v.neg() : v);
    if (w && !onCut)
      return new Branched2({ name: "sqrt", cut: NEG_AXIS, branch, value: pick(w[0]) });
    if (w) {
      const up = w[0].im.numerator > 0n ? w[0] : w[1];
      const candidates = [{ side: "above", value: pick(up) }, { side: "below", value: pick(up.neg()) }];
      return new Branched2({ name: "sqrt", cut: NEG_AXIS, branch, straddles: true, candidates, convention: candidates[0] });
    }
  }
  return withCut(n === 2 ? "sqrt" : `root(${n})`, z, opts, {
    cut: NEG_AXIS,
    touches: (r) => n > 1 && touchesNegativeAxis(r),
    sides: REAL_SIDES,
    evalSide: (r, side, bits) => rootRect(r, n, bits, side),
    convention: () => "above",
    shift: turnRoot(n)
  });
}
var sqrt4 = (z, opts) => root2(z, 2, opts);
function roots2(z, n, opts) {
  const bits = typeof opts === "number" ? opts : opts?.bits ?? 64;
  const c = Complex2.from(z);
  if (c.isZero())
    return [Rect2.from(Complex2.ZERO)];
  return Array.from({ length: n }, (_, k) => root2(c, n, { bits, branch: k, side: "above" }).rect);
}
function rootsOfUnity2(n, bits = 64) {
  const exact = { 0: Complex2.ONE, 1: Complex2.I, 2: Complex2.ONE.neg(), 3: Complex2.I.neg() };
  return Array.from({ length: n }, (_, k) => {
    if (4 * k % n === 0)
      return Rect2.from(exact[4 * k / n]);
    const th = I2.scale(piIv(bits + EXTRA), new Rational(BigInt(2 * k), BigInt(n)));
    return new Rect2(F("cos", th, bits + EXTRA), F("sin", th, bits + EXTRA)).round(bits + 4);
  });
}
function pow2(z, w, opts) {
  if (modelHook?.is(z) || modelHook?.is(w))
    return modelHook.apply("pow", [z, w, opts]);
  const o = typeof opts === "object" && opts ? opts : {};
  const wr = toRect(w);
  if (wr.isPoint && wr.center.isReal() && wr.center.re.denominator === 1n) {
    const k = Number(wr.center.re.numerator);
    const r = toRect(z);
    const p = plan(z, opts);
    return new Branched2({ name: "pow", cut: "none: a whole-number power is single-valued", value: r.isPoint ? Rect2.from(r.center.pow(k)) : p.finish(r.pow(k)) });
  }
  if (wr.isPoint && wr.center.isReal() && wr.center.re.denominator <= 64n && wr.center.re.numerator >= -64n && wr.center.re.numerator <= 64n) {
    const e = wr.center.re;
    const r = root2(z, Number(e.denominator), opts);
    const up = (v) => v.isPoint ? Rect2.from(v.center.pow(Number(e.numerator))) : v.pow(Number(e.numerator)).round((typeof opts === "number" ? opts : opts?.bits ?? 64) + 4);
    return new Branched2({ name: "pow", cut: NEG_AXIS, branch: r.branch, straddles: r.straddles, value: r.value && up(r.value), candidates: r.candidates.map((c) => ({ side: c.side, value: up(c.value) })), convention: r.convention && { side: r.convention.side, value: up(r.convention.value) } });
  }
  const p = plan(z, opts);
  const l = log2(z, { bits: p.work, branch: o.branch, side: o.side });
  const f = (v) => p.finish(expRect(wr.mul(v), p.work));
  if (!l.straddles)
    return new Branched2({ name: "pow", cut: NEG_AXIS, branch: l.branch, value: f(l.value) });
  const candidates = l.candidates.map((c) => ({ side: c.side, value: f(c.value) }));
  return new Branched2({ name: "pow", cut: NEG_AXIS, branch: l.branch, straddles: true, candidates, convention: l.convention ? candidates.find((c) => c.side === l.convention.side) : null });
}
function arg2(z, opts) {
  const lift = (r, side, bits) => new Rect2(argRange(r, bits, side), pt(ZERO2));
  return withCut("arg", z, opts, { cut: NEG_AXIS, touches: touchesNegativeAxis, sides: REAL_SIDES, evalSide: lift, convention: () => "above", shift: (v, k, bits) => k ? v.add(new Rect2(I2.scale(piIv(bits), new Rational(BigInt(2 * k))), pt(ZERO2))) : v });
}
function argument2(z, bits = 64) {
  const c = Complex2.from(z);
  return I2.toCore(I2.round(argPoint(c.re, c.im, bits + EXTRA), bits + 4));
}
function exactTurn2(z) {
  const c = Complex2.from(z);
  if (c.isZero())
    return null;
  const sx = c.re.numerator > 0n ? 1 : c.re.numerator < 0n ? -1 : 0;
  const sy = c.im.numerator > 0n ? 1 : c.im.numerator < 0n ? -1 : 0;
  if (sx !== 0 && sy !== 0 && !c.re.abs().equals(c.im.abs()))
    return null;
  const eighths = { "1,0": 0, "1,1": 1, "0,1": 2, "-1,1": 3, "-1,0": 4, "-1,-1": -3, "0,-1": -2, "1,-1": -1 }[`${sx},${sy}`];
  return new Rational(BigInt(eighths), 8n);
}
function polar2(z, bits = 64) {
  const c = Complex2.from(z);
  return { modulus: modulus2(c, bits), argument: argument2(c, bits), normSquared: c.norm(), exactModulus: c.exactModulus(), exactTurn: exactTurn2(c) };
}
function fromPolar2(r, theta, bits = 64) {
  const m = I2.of(r);
  if (theta && typeof theta === "object" && "turns" in theta) {
    const t = Q2(theta.turns);
    const quarter = t.multiply(new Rational(4n));
    if (quarter.denominator === 1n) {
      const k = Number((quarter.numerator % 4n + 4n) % 4n);
      return new Rect2(pt(ZERO2), pt(ZERO2)).add(Rect2.from([Complex2.ONE, Complex2.I, Complex2.ONE.neg(), Complex2.I.neg()][k]).mul(new Rect2(m, pt(ZERO2))));
    }
    const th = I2.scale(piIv(bits + EXTRA), t.multiply(TWO2));
    return new Rect2(I2.mul(m, F("cos", th, bits + EXTRA)), I2.mul(m, F("sin", th, bits + EXTRA))).round(bits + 4);
  }
  const th = I2.of(theta);
  return new Rect2(I2.mul(m, F("cos", th, bits + EXTRA)), I2.mul(m, F("sin", th, bits + EXTRA))).round(bits + 4);
}
var one = Rect2.from(Complex2.ONE);
var flip = (side) => side === "above" ? "below" : side === "below" ? "above" : null;
var sqrtSide = (r, bits, side) => touchesNegativeAxis(r) ? rootRect(clip(r, side ?? refuseCut(r)), 2, bits, side) : rootRect(r, 2, bits, null);
var logSide = (r, bits, side) => touchesNegativeAxis(r) ? logRect(clip(r, side ?? refuseCut(r)), bits, side) : logRect(r, bits, null);
var refuseCut = (r) => refuse3("precision", `an intermediate enclosure ${r} is too wide to place relative to a branch cut; use a smaller input or more bits`);
function asinRect(r, bits, side) {
  const S = sqrtSide(one.sub(r), bits, flip(side)).mul(sqrtSide(one.add(r), bits, side));
  const iz = r.timesI();
  const l = r.im.lo.numerator >= 0n ? logSide(S.sub(iz), bits, null).neg() : logSide(iz.add(S), bits, null);
  return l.timesI().neg();
}
var realCut = (r) => I2.hasZero(r.im) && (r.re.lo.compareTo(NEG1) < 0 || r.re.hi.compareTo(ONE2) > 0);
var outsideUnit = "the real axis outside [-1, 1]";
var formulaReal = (c) => c.re.numerator > 0n ? "below" : "above";
function asin2(z, opts) {
  return withCut("asin", z, opts, { cut: outsideUnit, touches: realCut, sides: REAL_SIDES, evalSide: (r, side, bits) => asinRect(r, bits, side), convention: formulaReal, infer: "real" });
}
function acos2(z, opts) {
  const half = (bits) => new Rect2(I2.scale(piIv(bits), HALF), pt(ZERO2));
  return withCut("acos", z, opts, { cut: outsideUnit, touches: realCut, sides: REAL_SIDES, evalSide: (r, side, bits) => half(bits).sub(asinRect(r, bits, side)), convention: formulaReal, infer: "real" });
}
function atanhRect(r, bits, side) {
  return logSide(one.add(r), bits, side).sub(logSide(one.sub(r), bits, flip(side))).scale(HALF);
}
function atanh2(z, opts) {
  return withCut("atanh", z, opts, { cut: outsideUnit, touches: realCut, sides: REAL_SIDES, evalSide: (r, side, bits) => atanhRect(r, bits, side), convention: formulaReal, infer: "real" });
}
var imagCut = (r) => I2.hasZero(r.re) && (r.im.lo.compareTo(NEG1) < 0 || r.im.hi.compareTo(ONE2) > 0);
var outsideUnitImag = "the imaginary axis outside [-i, i]";
var turned = (side) => side === "right" ? "above" : side === "left" ? "below" : null;
var formulaImag = (c) => c.im.numerator > 0n ? "right" : "left";
function atan2(z, opts) {
  return withCut("atan", z, opts, { cut: outsideUnitImag, touches: imagCut, sides: IMAG_SIDES, evalSide: (r, side, bits) => atanhRect(r.timesI(), bits, turned(side)).timesI().neg(), convention: formulaImag, infer: "imag" });
}
function asinh2(z, opts) {
  return withCut("asinh", z, opts, { cut: outsideUnitImag, touches: imagCut, sides: IMAG_SIDES, evalSide: (r, side, bits) => asinRect(r.timesI(), bits, turned(side)).timesI().neg(), convention: formulaImag, infer: "imag" });
}
function acosh2(z, opts) {
  const f = (r, side, bits) => logSide(r.add(sqrtSide(r.sub(one), bits, side).mul(sqrtSide(r.add(one), bits, side))), bits, side);
  return withCut("acosh", z, opts, { cut: "the real axis left of 1", touches: (r) => I2.hasZero(r.im) && r.re.lo.compareTo(ONE2) < 0, sides: REAL_SIDES, evalSide: f, convention: () => "above", infer: "real" });
}
function winding2(path, w = Complex2.ZERO) {
  const pts = path.map((p) => Complex2.from(p).sub(w));
  let k = 0;
  for (let j = 0;j < pts.length; j++)
    k += crossing(pts[j], pts[(j + 1) % pts.length]);
  return k;
}
function crossing(a, b) {
  if (a.isZero() || b.isZero())
    refuse3("branch-point", "the path passes through the branch point");
  const up = (c) => c.im.numerator >= 0n;
  if (up(a) === up(b)) {
    if (a.im.numerator === 0n && b.im.numerator === 0n && a.re.numerator > 0n !== b.re.numerator > 0n)
      refuse3("branch-point", "the path passes through the branch point");
    return 0;
  }
  const t = a.im.divide(a.im.subtract(b.im));
  const x = a.re.add(b.re.subtract(a.re).multiply(t));
  if (x.numerator === 0n)
    refuse3("branch-point", "the path passes through the branch point");
  if (x.numerator > 0n)
    return 0;
  return up(a) ? 1 : -1;
}
function continueAlong2(fn, path, opts = {}) {
  const bits = opts.bits ?? 64;
  const about = Complex2.from(opts.about ?? 0);
  const pts = path.map((p) => Complex2.from(p).sub(about));
  if (!pts.length)
    throw new RangeError("a path needs at least one point");
  let k = opts.branch ?? 0;
  const at = (c) => {
    const l = addTurns(logRect(Rect2.from(c), bits + EXTRA, "above"), k, bits + EXTRA);
    if (fn === "log")
      return l.round(bits + 4);
    const w = typeof fn === "object" && fn.root ? new Rational(1n, BigInt(fn.root)) : typeof fn === "object" && fn.pow !== undefined ? fn.pow : null;
    if (w === null)
      throw new TypeError('continueAlong takes "log", { root: n } or { pow: w }');
    return expRect(toRect(w).mul(l), bits + EXTRA).round(bits + 4);
  };
  const values = [at(pts[0])];
  for (let j = 1;j < pts.length; j++) {
    k += crossing(pts[j - 1], pts[j]);
    values.push(at(pts[j]));
  }
  return { value: values[values.length - 1], turns: k - (opts.branch ?? 0), branch: k, values };
}
var FUNCTIONS = { exp: exp2, sin: sin2, cos: cos2, tan: tan2, sinh: sinh2, cosh: cosh2, tanh: tanh2, log: log2, sqrt: sqrt4, asin: asin2, acos: acos2, atan: atan2, asinh: asinh2, acosh: acosh2, atanh: atanh2 };
function refined2(name, z, opts = {}) {
  const f = FUNCTIONS[name];
  if (!f)
    throw new RangeError(`no function named ${name}`);
  const bits = opts.bits ?? 64;
  return new Refinement2(() => {
    const r = f(z, { ...opts, bits: 30 });
    const v = r instanceof Branched2 ? r.hull : r;
    return { value: v.center.toNumbers(), trust: r instanceof Branched2 && r.straddles ? "unsure" : "good" };
  }, function* run() {
    yield { done: 0, of: 1, step: `${name} at ${bits} bits` };
    return { value: f(z, { ...opts, bits }), via: `interval evaluation at ${bits} bits` };
  });
}
// ../shelf/complex/src/taylor.js
var floorDiv = (a, b) => {
  const q = a / b;
  return a % b !== 0n && a < 0n !== b < 0n ? q - 1n : q;
};
var ceilDiv = (a, b) => -floorDiv(-a, b);
var up = ([x, y]) => x === 0n && y === 0n ? 0n : y === 0n ? x < 0n ? -x : x : x === 0n ? y < 0n ? -y : y : isqrt2(x * x + y * y) + 1n;
var down = ([x, y]) => isqrt2(x * x + y * y);
var ZERO22 = [0n, 0n];

class CTM2 {
  constructor(center, radius, a, e, order, P) {
    this.center = center;
    this.radius = radius;
    this.a = a;
    this.e = e;
    this.order = order;
    this.P = P;
    Object.freeze(this);
  }
  static _opts(opts = {}) {
    const order = opts.order ?? 12;
    const bits = opts.bits ?? 96;
    if (!Number.isInteger(order) || order < 1 || order > 200)
      throw new RangeError("order must be a whole number from 1 to 200");
    if (!Number.isInteger(bits) || bits < 16 || bits > 4000)
      throw new RangeError("bits must be a whole number from 16 to 4000");
    return { order, P: BigInt(bits) };
  }
  static _disc(d) {
    const D = d instanceof Disc2 ? d : d instanceof Rect2 ? d.toDisc() : Disc2.from(d);
    if (D.radius.numerator <= 0n)
      throw new RangeError("a Taylor model needs a disc of positive radius");
    return D;
  }
  static z(d, opts) {
    const D = CTM2._disc(d);
    const { order, P } = CTM2._opts(opts);
    const one = 1n << P;
    const c = D.center;
    const a0 = [floorDiv(c.re.numerator * one, c.re.denominator), floorDiv(c.im.numerator * one, c.im.denominator)];
    const a1 = [floorDiv(D.radius.numerator * one, D.radius.denominator), 0n];
    return new CTM2(c, D.radius, [a0, a1], 3n, order, P);
  }
  static constant(d, value, opts) {
    const D = CTM2._disc(d);
    const { order, P } = CTM2._opts(opts);
    return liftTo({ center: D.center, radius: D.radius, order, P }, value);
  }
  get bits() {
    return Number(this.P);
  }
  get disc() {
    return new Disc2(this.center, this.radius);
  }
  _like(a, e, order = this.order) {
    while (a.length > 1 && a[a.length - 1][0] === 0n && a[a.length - 1][1] === 0n)
      a.pop();
    return new CTM2(this.center, this.radius, a, e, order, this.P);
  }
  _same(o) {
    if (!o.center.equals(this.center) || !o.radius.equals(this.radius) || o.P !== this.P) {
      refuse3("bad-argument", "the two Taylor models are on different discs or at different precisions");
    }
  }
  _lift(x) {
    if (x instanceof CTM2) {
      this._same(x);
      return x;
    }
    return liftTo(this, x);
  }
  _sum(from = 0) {
    let s = 0n;
    for (let k = from;k < this.a.length; k++)
      s += up(this.a[k]);
    return s;
  }
  _spread() {
    return new Rational(this._sum(1) + this.e, 1n << this.P);
  }
  _q(n) {
    return new Rational(n, 1n << this.P);
  }
  _c(pair) {
    return new Complex2(this._q(pair[0]), this._q(pair[1]));
  }
  add(o) {
    o = this._lift(o);
    const n = Math.max(this.a.length, o.a.length);
    const a = [];
    for (let k = 0;k < n; k++) {
      const [x, y] = [this.a[k] ?? ZERO22, o.a[k] ?? ZERO22];
      a.push([x[0] + y[0], x[1] + y[1]]);
    }
    return this._like(a, this.e + o.e, Math.min(this.order, o.order));
  }
  neg() {
    return this._like(this.a.map(([x, y]) => [-x, -y]), this.e);
  }
  sub(o) {
    return this.add(this._lift(o).neg());
  }
  mul(o) {
    o = this._lift(o);
    const order = Math.min(this.order, o.order);
    const P = this.P;
    const [A, B] = [this.a, o.a];
    const len = A.length + B.length - 1;
    const re = new Array(len).fill(0n);
    const im = new Array(len).fill(0n);
    for (let i = 0;i < A.length; i++) {
      const [ar, ai] = A[i];
      if (ar === 0n && ai === 0n)
        continue;
      for (let j = 0;j < B.length; j++) {
        const [br, bi] = B[j];
        re[i + j] += ar * br - ai * bi;
        im[i + j] += ar * bi + ai * br;
      }
    }
    const a = [];
    let e = 0n;
    for (let k = 0;k < len; k++) {
      const c = [re[k] >> P, im[k] >> P];
      if (k <= order) {
        a.push(c);
        e += 2n;
      } else
        e += up(c) + 2n;
    }
    const [SA, SB] = [this._sum(), o._sum()];
    e += ceilDiv(this.e * SB + o.e * SA + this.e * o.e, 1n << P);
    return this._like(a, e, order);
  }
  scale(q) {
    return this.mul(Q2(q));
  }
  inv() {
    const no = () => refuse3("division-by-zero", `division by a function that may vanish on ${short(this)}`);
    const a0 = this.a[0];
    const n2 = a0[0] * a0[0] + a0[1] * a0[1];
    if (n2 === 0n)
      no();
    const P = this.P;
    const k0 = [(a0[0] << 2n * P) / n2, (-a0[1] << 2n * P) / n2];
    const g = [k0];
    for (let k = 1;k <= this.order; k++) {
      let [sr, si] = [0n, 0n];
      for (let j = 1;j <= k && j < this.a.length; j++) {
        const [x, y] = this.a[j];
        const [u, v] = g[k - j];
        sr += x * u - y * v;
        si += x * v + y * u;
      }
      sr >>= P;
      si >>= P;
      g.push([-(k0[0] * sr - k0[1] * si >> P), -(k0[0] * si + k0[1] * sr >> P)]);
    }
    const G = this._like(g, 0n);
    const delta = this.mul(G).sub(1);
    const d = delta._sum() + delta.e;
    const one = 1n << P;
    if (d * 8n >= one * 7n)
      no();
    return G._more(new Rational(G._sum() * d, (one - d) * one));
  }
  div(o) {
    return this.mul(this._lift(o).inv());
  }
  pow(n) {
    if (typeof n === "bigint")
      n = Number(n);
    if (!Number.isInteger(n))
      return powModel(this, n);
    if (n < 0)
      return this.inv().pow(-n);
    let result = this._lift(1);
    let base = this;
    while (n > 0) {
      if (n & 1)
        result = result.mul(base);
      n >>= 1;
      if (n)
        base = base.mul(base);
    }
    return result;
  }
  _tail() {
    return this._like([ZERO22, ...this.a.slice(1)], this.e);
  }
  _more(q) {
    return this._like(this.a.slice(), this.e + ceilDiv(q.numerator << this.P, q.denominator));
  }
  get error() {
    return this._q(this.e);
  }
  get coefficients() {
    let rk = ONE2;
    return this.a.map((p) => {
      const c = this._c(p).scale(ONE2.divide(rk));
      rk = rk.multiply(this.radius);
      return c;
    });
  }
  range() {
    return new Disc2(this._c(this.a[0]), this._spread());
  }
  zeroCount() {
    let best = 0;
    for (let k = 1;k < this.a.length; k++)
      if (down(this.a[k]) > down(this.a[best]))
        best = k;
    let rest = this.e;
    for (let k = 0;k < this.a.length; k++)
      if (k !== best)
        rest += up(this.a[k]);
    return down(this.a[best]) > rest ? best : null;
  }
  _w(z, what) {
    z = Complex2.from(z);
    const d = z.sub(this.center);
    if (d.norm().compareTo(this.radius.multiply(this.radius)) > 0)
      refuse3("bad-argument", `${what} ${z} is outside the model's disc ${this.disc}`);
    return d.scale(ONE2.divide(this.radius));
  }
  at(z) {
    const { v, err } = evalFixed(this.a, this._w(z, "the point"), this.P);
    const t = this._q(err + this.e);
    const [x, y] = [this._q(v[0]), this._q(v[1])];
    return new Rect2(iv(x.subtract(t), x.add(t)), iv(y.subtract(t), y.add(t)));
  }
  derivative(radius) {
    const rho = radius === undefined ? this.radius.divide(new Rational(2n)) : Q2(radius);
    if (rho.numerator <= 0n || rho.compareTo(this.radius) >= 0)
      throw new RangeError("the derivative lives on a strictly smaller disc: 0 < radius < the model's radius");
    const a = [];
    let e = 0n;
    let ratio = ONE2.divide(this.radius);
    const step = rho.divide(this.radius);
    for (let j = 0;j + 1 < this.a.length; j++) {
      const f = ratio.multiply(new Rational(BigInt(j + 1)));
      const [x, y] = this.a[j + 1];
      a.push([floorDiv(x * f.numerator, f.denominator), floorDiv(y * f.numerator, f.denominator)]);
      e += 2n;
      ratio = ratio.multiply(step);
    }
    if (!a.length)
      a.push(ZERO22);
    const gap = this.radius.subtract(rho);
    e += ceilDiv(this.e * gap.denominator, gap.numerator);
    return new CTM2(this.center, rho, a, e, this.order, this.P);
  }
  integral(a, b) {
    [a, b] = [Complex2.from(a), Complex2.from(b)];
    const [wa, wb] = [this._w(a, "the endpoint"), this._w(b, "the endpoint")];
    const A = [ZERO22];
    for (let k = 0;k < this.a.length; k++)
      A.push([floorDiv(this.a[k][0], BigInt(k + 1)), floorDiv(this.a[k][1], BigInt(k + 1))]);
    const [Va, Vb] = [evalFixed(A, wa, this.P), evalFixed(A, wb, this.P)];
    const errs = Va.err + Vb.err + 4n * BigInt(this.a.length);
    const value = new Complex2(this._q(Vb.v[0] - Va.v[0]), this._q(Vb.v[1] - Va.v[1])).scale(this.radius);
    const chord = new Rational(up(fixedOf(b.sub(a), this.P)) + 2n, 1n << this.P);
    const t = this._q(errs).multiply(this.radius).add(this._q(this.e).multiply(chord));
    return new Rect2(iv(value.re.subtract(t), value.re.add(t)), iv(value.im.subtract(t), value.im.add(t)));
  }
  toString(digits = 6) {
    const abs = (v) => v < 0n ? -v : v;
    let rk = ONE2;
    const cs = this.a.map(([x, y]) => {
      const c = new Complex2(abs(x) > this.e ? this._q(x) : ZERO2, abs(y) > this.e ? this._q(y) : ZERO2).scale(ONE2.divide(rk));
      rk = rk.multiply(this.radius);
      const [u, v] = c.toNumbers();
      const f = (t) => Number(t.toPrecision(digits));
      return v === 0 ? `${f(u)}` : u === 0 ? `${f(v)}i` : `(${f(u)} ${v < 0 ? "-" : "+"} ${f(Math.abs(v))}i)`;
    });
    const terms = cs.map((c, k) => k === 0 ? c : `${c}·w${k > 1 ? `^${k}` : ""}`).filter((_, k) => k === 0 || up(this.a[k]) > this.e);
    return `${terms.join(" + ").replace(/\+ -/g, "- ")}  ± ${Number(this.error.toNumber().toPrecision(3))}   (w = z − (${this.center}), |w| ≤ ${this.radius})`;
  }
}
var short = (m) => {
  const [x, y] = m.center.toNumbers();
  const f = (v) => Number(v.toPrecision(8));
  return `the disc of radius ${f(m.radius.toNumber())} about ${f(x)}${y < 0 ? " - " : " + "}${f(Math.abs(y))}i`;
};
var fixedOf = (z, P) => [floorDiv(z.re.numerator << P, z.re.denominator), floorDiv(z.im.numerator << P, z.im.denominator)];
function liftTo(m, x) {
  const P = m.P;
  let c;
  let extra = 0n;
  if (x instanceof Rect2 || x instanceof Disc2) {
    const d = x instanceof Disc2 ? x : null;
    c = x.center;
    if (!x.isPoint) {
      const half = d ? [floorDiv(d.radius.numerator << P, d.radius.denominator) + 1n, 0n] : fixedOf(new Complex2(x.width, x.height).scale(new Rational(1n, 2n)), P).map((v) => v + 1n);
      extra = up(half);
    }
  } else
    c = Complex2.from(x);
  const a0 = fixedOf(c, P);
  const exact = c.re.denominator === 1n && c.im.denominator === 1n;
  return new CTM2(m.center, m.radius, [a0], extra + (exact ? 0n : 2n), m.order, P);
}
function evalFixed(a, w, P) {
  const wf = fixedOf(w, P);
  let v = a[a.length - 1];
  let S = 0n;
  for (const c of a)
    S += up(c);
  for (let k = a.length - 2;k >= 0; k--) {
    v = [(v[0] * wf[0] - v[1] * wf[1] >> P) + a[k][0], (v[0] * wf[1] + v[1] * wf[0] >> P) + a[k][1]];
  }
  const n = BigInt(a.length);
  return { v, err: 2n * n * (2n * ((S >> P) + 1n) + 4n) };
}
var pointOf = (b) => b.value ?? b.convention?.value ?? b.candidates[0].value;
function expModel(f) {
  const n = f.order;
  const h = f._tail();
  const B = h._spread();
  const bound = new Rational(BigInt(n + 2));
  if (B.compareTo(bound) >= 0)
    refuse3("precision", `exp: the function varies by up to ${B.toNumber().toPrecision(3)} on ${short(f)}, too much for order ${n}; use a smaller disc or a higher order`);
  let s = f._lift(1);
  for (let k = n;k >= 1; k--)
    s = h.mul(s).mul(new Rational(1n, BigInt(k))).add(1);
  let fact = 1n;
  for (let k = 2n;k <= BigInt(n + 1); k++)
    fact *= k;
  const tail = B.pow(n + 1).divide(new Rational(fact)).divide(ONE2.subtract(B.divide(bound)));
  return s._more(tail).mul(exp2(f._c(f.a[0]), f.bits));
}
function relative(f, name) {
  const a0 = f.a[0];
  if (down(a0) === 0n)
    refuse3("branch-point", `${name}: the function may vanish on ${short(f)}`);
  const u = f._tail().mul(f._c(a0).inv());
  const q = new Rational(u._sum() + u.e, 1n << f.P);
  if (q.compareTo(new Rational(7n, 8n)) > 0) {
    refuse3(q.compareTo(ONE2) >= 0 ? "branch-point" : "precision", `${name}: the function may come too close to 0 on ${short(f)} (it varies by ${q.toNumber().toPrecision(3)} of its central value); use a smaller disc`);
  }
  return { u, q };
}
function offTheCut(f, name) {
  const [x, y] = f.a[0];
  const B = f._sum(1) + f.e + 2n;
  if (x <= 2n && (y < 0n ? -y : y) <= B) {
    refuse3("branch-cut", `${name}: the function may reach the negative real axis on ${short(f)}, where the principal branch jumps. A branch cut elsewhere avoids this: log(-z) + i*pi is a logarithm cut along the positive real axis`);
  }
}
function hornerSeries(f, u, coef) {
  const n = f.order;
  let s = f._lift(coef(n));
  for (let k = n - 1;k >= 0; k--)
    s = u.mul(s).add(coef(k));
  return s;
}
function logModel(f, opts = {}) {
  const { branch = 0 } = opts;
  const { u, q } = relative(f, "log");
  offTheCut(f, "log");
  const n = f.order;
  const s = hornerSeries(f, u, (k) => k === 0 ? ZERO2 : new Rational(k % 2 ? 1n : -1n, BigInt(k)));
  const tail = q.pow(n + 1).divide(new Rational(BigInt(n + 1)).multiply(ONE2.subtract(q)));
  let L0 = pointOf(log2(f._c(f.a[0]), f.bits));
  if (branch) {
    const pi = constants2.pi(f.bits);
    const turn = new Rational(BigInt(2 * branch));
    L0 = L0.add(new Rect2(iv(ZERO2, ZERO2), branch > 0 ? iv(pi.low.multiply(turn), pi.high.multiply(turn)) : iv(pi.high.multiply(turn), pi.low.multiply(turn))));
  }
  return s._more(tail).add(L0);
}
function rootModel(f, m, opts = {}) {
  const { branch = 0 } = opts;
  if (!Number.isInteger(m) || m < 1)
    throw new RangeError("root(f, n) needs a whole number n ≥ 1");
  if (m === 1)
    return f;
  const { u, q } = relative(f, "root");
  offTheCut(f, "root");
  const n = f.order;
  const b = [ONE2];
  const alpha = new Rational(1n, BigInt(m));
  for (let k = 1;k <= n; k++)
    b.push(b[k - 1].multiply(alpha.subtract(new Rational(BigInt(k - 1)))).divide(new Rational(BigInt(k))));
  const s = hornerSeries(f, u, (k) => b[k]);
  const tail = q.pow(n + 1).divide(ONE2.subtract(q));
  const r0 = root2(f._c(f.a[0]), m, { bits: f.bits, ...branch ? { branch } : {} });
  return s._more(tail).mul(pointOf(r0));
}
function powModel(f, w, opts) {
  if (f instanceof CTM2 && !(w instanceof CTM2)) {
    if (typeof w === "number" && Number.isInteger(w))
      return f.pow(w);
    const e = w instanceof Rect2 || w instanceof Disc2 ? w : Complex2.from(w);
    if (e instanceof Complex2 && e.isReal() && e.re.denominator === 1n)
      return f.pow(Number(e.re.numerator));
    return expModel(logModel(f, opts).mul(e));
  }
  const base = f instanceof CTM2 ? f : w._lift(f);
  return expModel(logModel(base, opts).mul(w));
}
var timesI = (f) => f.mul(Complex2.I);
var HALF2 = new Rational(1n, 2n);
var model = {
  exp: expModel,
  log: logModel,
  sqrt: (f, o) => rootModel(f, 2, o),
  root: rootModel,
  pow: powModel,
  sin(f) {
    const g = timesI(f);
    return expModel(g).sub(expModel(g.neg())).mul(new Complex2(ZERO2, HALF2.negate()));
  },
  cos(f) {
    const g = timesI(f);
    return expModel(g).add(expModel(g.neg())).scale(HALF2);
  },
  sinh(f) {
    return expModel(f).sub(expModel(f.neg())).scale(HALF2);
  },
  cosh(f) {
    return expModel(f).add(expModel(f.neg())).scale(HALF2);
  },
  tan(f) {
    return model.sin(f).div(model.cos(f));
  },
  tanh(f) {
    return model.sinh(f).div(model.cosh(f));
  }
};
var _registerModel = (name, fn) => model[name] = fn;
_setModelHook({
  is: (x) => x instanceof CTM2,
  apply(name, args) {
    const fn = model[name];
    if (!fn)
      refuse3("unsupported", `${name} is not available for Taylor models; build it from exp and log`);
    return fn(...args);
  }
});
function taylorModel2(f, disc, opts) {
  const z = CTM2.z(disc, opts);
  const out = asFunction(f)(z);
  return out instanceof CTM2 ? out : z._lift(out);
}
function asFunction(f) {
  if (typeof f === "function")
    return f;
  if (typeof f === "string")
    return compile(f);
  if (f && typeof f.type === "string")
    return compileAst(f);
  throw new TypeError("give a function of z, or its formula as text");
}
var parser = null;
var _setParser = (p) => parser = p;
function compile(text) {
  return compileAst(parseFormula(text));
}
function parseFormula(text) {
  if (!parser)
    refuse3("unsupported", "formulas as text need analytic's parser");
  if (/\btrigamma\b/.test(text))
    refuse3("unsupported", "trigamma is not available here");
  const swap = (node) => node.type === "call" && node.name === "trigamma" ? { ...node, name: "zeta", args: node.args.map(swap) } : node.args ? { ...node, args: node.args.map(swap) } : node;
  return swap(parser(text.replace(/\bzeta\s*\(/g, "trigamma(")));
}
function compileAst(ast) {
  const names = { ln: "log" };
  const run = (node, z) => {
    switch (node.type) {
      case "num":
        return z._lift(node.value);
      case "var":
        if (node.name === "z")
          return z;
        if (node.name === "i")
          return z._lift(Complex2.I);
        return refuse3("bad-argument", `unknown name ${node.name}: the variable is z`);
      case "const": {
        const c = node.name === "pi" ? constants2.pi(z.bits) : constants2.e(z.bits);
        return z._lift(new Rect2(iv(c.low, c.high), iv(ZERO2, ZERO2)));
      }
      case "op": {
        const args = node.args.map((a) => run(a, z));
        switch (node.op) {
          case "+":
            return args[0].add(args[1]);
          case "-":
            return args[0].sub(args[1]);
          case "*":
            return args[0].mul(args[1]);
          case "/":
            return args[0].div(args[1]);
          case "neg":
            return args[0].neg();
          case "^": {
            const e = node.args[1];
            if (e.type === "num" && e.value.denominator === 1n)
              return args[0].pow(Number(e.value.numerator));
            if (e.type === "op" && e.op === "neg" && e.args[0].type === "num" && e.args[0].value.denominator === 1n)
              return args[0].pow(-Number(e.args[0].value.numerator));
            return powModel(args[0], args[1]);
          }
        }
        return refuse3("unsupported", `operator ${node.op}`);
      }
      case "call": {
        const name = names[node.name] ?? node.name;
        if (!model[name] || name === "root" || name === "pow")
          return refuse3("unsupported", `${node.name} is not available here; the functions are exp, log, sqrt, sin, cos, tan, sinh, cosh, tanh, gamma, zeta`);
        return model[name](run(node.args[0], z));
      }
    }
    return refuse3("unsupported", `cannot read a ${node.type} node`);
  };
  return (z) => run(ast, z);
}
// ../shelf/complex/src/contour.js
var HALF3 = new Rational(1n, 2n);
var PAD = new Rational(65n, 64n);
var SHARP = new Rational(1n, 1n << 16n);
var cross = (u, v) => u.re.multiply(v.im).subtract(u.im.multiply(v.re));
var dot = (u, v) => u.re.multiply(v.re).add(u.im.multiply(v.im));
var refusal = (e) => {
  if (e instanceof ComplexError2)
    return e;
  throw e;
};
var line = (a, b) => ({ a, b, center: null, ccw: true });
function arcPoint(a, b, c, ccw, fraction = 0.5) {
  const v = b.sub(c).div(a.sub(c));
  const [x, y] = v.toNumbers();
  let th = Math.atan2(y, x);
  if (ccw && th <= 0)
    th += 2 * Math.PI;
  if (!ccw && th >= 0)
    th -= 2 * Math.PI;
  const half = th * fraction / 2;
  let e;
  if (Math.abs(half) < 0.001) {
    const t = Math.tan(half);
    const k = 26 - Math.floor(Math.log2(Math.abs(t)));
    e = new Complex2(ONE2, new Rational(BigInt(Math.round(t * 2 ** k)), 1n << BigInt(k)));
  } else {
    const S = 2 ** 26;
    e = new Complex2(new Rational(BigInt(Math.round(Math.cos(half) * S)), BigInt(S)), new Rational(BigInt(Math.round(Math.sin(half) * S)), BigInt(S)));
  }
  return c.add(a.sub(c).mul(e.div(e.conj())));
}
var isQuarter = ({ a, b, center, ccw }) => {
  const [u, v] = [a.sub(center), b.sub(center)];
  const s = cross(u, v).numerator;
  return dot(u, v).numerator >= 0n && (ccw ? s > 0n : s < 0n);
};
function arcPieces(a, b, center, ccw, depth = 0) {
  const piece = { a, b, center, ccw };
  if (depth > 6)
    refuse3("bad-argument", "could not cut the arc into quarter turns");
  if (isQuarter(piece))
    return [piece];
  const m = arcPoint(a, b, center, ccw);
  return [...arcPieces(a, m, center, ccw, depth + 1), ...arcPieces(m, b, center, ccw, depth + 1)];
}
function halves(p) {
  const m = p.center ? arcPoint(p.a, p.b, p.center, p.ccw) : p.a.add(p.b).scale(HALF3);
  return [{ ...p, b: m }, { ...p, a: m }];
}
function cover(p) {
  const d = p.b.sub(p.a);
  return new Disc2(p.a.add(p.b).scale(HALF3), roundUp(sqrtUp(d.norm().divide(new Rational(4n))).multiply(PAD), 40));
}

class Contour2 {
  constructor(pieces) {
    if (!pieces.length)
      throw new RangeError("a contour needs at least one piece");
    for (let k = 1;k < pieces.length; k++) {
      if (!pieces[k].a.equals(pieces[k - 1].b))
        throw new RangeError(`the contour is broken: piece ${k} starts at ${pieces[k].a}, the one before ends at ${pieces[k - 1].b}`);
    }
    this.pieces = Object.freeze(pieces.map((p) => Object.freeze({ ...p })));
    Object.freeze(this);
  }
  static from(x) {
    if (x instanceof Contour2)
      return x;
    if (x instanceof Rect2)
      return Contour2.rectangle(x);
    if (x instanceof Disc2)
      return Contour2.circle(x.center, x.radius);
    if (Array.isArray(x))
      return Contour2.polygon(x);
    throw new TypeError("give a Contour, a Rect, a Disc, or an array of points");
  }
  static path(points) {
    const pts = points.map((p) => Complex2.from(p));
    if (pts.length < 2)
      throw new RangeError("a path needs at least two points");
    const pieces = [];
    for (let k = 1;k < pts.length; k++)
      if (!pts[k].equals(pts[k - 1]))
        pieces.push(line(pts[k - 1], pts[k]));
    return new Contour2(pieces);
  }
  static polygon(points) {
    return Contour2.path([...points, points[0]]);
  }
  static rectangle(r) {
    r = Rect2.from(r);
    if (r.width.numerator === 0n || r.height.numerator === 0n)
      throw new RangeError("the rectangle needs a positive width and height");
    return Contour2.polygon(r.corners());
  }
  static circle(center, radius, { clockwise = false } = {}) {
    const c = Complex2.from(center);
    const r = Q2(radius);
    if (r.numerator <= 0n)
      throw new RangeError("the circle needs a positive radius");
    const start = c.add(new Complex2(r, ZERO2));
    return new Contour2(arcPieces(start, start, c, !clockwise));
  }
  static arc(center, from, to, { clockwise = false } = {}) {
    const [c, a, b] = [Complex2.from(center), Complex2.from(from), Complex2.from(to)];
    if (!a.sub(c).norm().equals(b.sub(c).norm()) || a.equals(c))
      throw new RangeError("the two ends of an arc must be at the same positive distance from its centre");
    return new Contour2(arcPieces(a, b, c, !clockwise));
  }
  get start() {
    return this.pieces[0].a;
  }
  get end() {
    return this.pieces[this.pieces.length - 1].b;
  }
  get closed() {
    return this.start.equals(this.end);
  }
  join(other) {
    return new Contour2([...this.pieces, ...Contour2.from(other).pieces]);
  }
  reversed() {
    return new Contour2(this.pieces.map((p) => ({ a: p.b, b: p.a, center: p.center, ccw: !p.ccw })).reverse());
  }
  sample(perPiece = 8) {
    const out = [this.start.toNumbers()];
    for (const p of this.pieces) {
      for (let k = 1;k <= perPiece; k++)
        out.push((k === perPiece ? p.b : p.center ? arcPoint(p.a, p.b, p.center, p.ccw, k / perPiece) : p.a.add(p.b.sub(p.a).scale(new Rational(BigInt(k), BigInt(perPiece))))).toNumbers());
    }
    return out;
  }
  winding(w = Complex2.ZERO) {
    const c = Complex2.from(w);
    return argumentPrinciple2((z) => z.sub(c), this, { order: 2 });
  }
  toString() {
    return `${this.closed ? "closed " : ""}contour of ${this.pieces.length} piece${this.pieces.length === 1 ? "" : "s"} from ${this.start}${this.closed ? "" : ` to ${this.end}`}`;
  }
}
var settings = (opts = {}) => ({ order: opts.order ?? 12, bits: opts.bits ?? 96, maxDepth: opts.maxDepth ?? 30, pieces: { left: opts.maxPieces ?? 20000 } });
var spend = (s, p) => {
  if (s.pieces.left-- <= 0)
    refuse3("precision", `the work budget ran out near ${near(p)}: the function is too small or too wild on the contour for this precision (try more bits, or maxPieces)`);
};
var modelOn = (F, D, s) => {
  const z = CTM2.z(D, s);
  const out = F(z);
  return out instanceof CTM2 ? out : z._lift(out);
};
var tol = (t, fallback) => t === undefined ? fallback : Q2(t);
var near = (p) => {
  const [x, y] = p.a.add(p.b).scale(HALF3).toNumbers();
  return `${Number(x.toPrecision(6))}${y < 0 ? " - " : " + "}${Number(Math.abs(y).toPrecision(6))}i`;
};
function contourIntegral2(f, contour, opts = {}) {
  const F = asFunction(f);
  return _integrateMany((z) => [F(z)], contour, opts)[0];
}
function _integrateMany(G, contour, opts = {}) {
  const C = Contour2.from(contour);
  const s = settings(opts);
  const want = tol(opts.tolerance, new Rational(1n, 1n << 40n)).divide(new Rational(BigInt(C.pieces.length)));
  const lift = (z, m) => m instanceof CTM2 ? m : z._lift(m);
  const worst = (rs) => rs.reduce((m, r) => r.size.compareTo(m) > 0 ? r.size : m, ZERO2);
  const piece = (p, depth, goal, before = null) => {
    let got = null;
    let why = null;
    spend(s, p);
    try {
      const z = CTM2.z(cover(p), s);
      got = G(z).map((m) => lift(z, m).integral(p.a, p.b));
      if (got.every((r) => r.size.compareTo(goal) <= 0))
        return got;
      if (before && worst(got).multiply(TWO2).compareTo(before) > 0)
        return got;
    } catch (e) {
      why = refusal(e);
    }
    if (depth >= s.maxDepth) {
      if (got)
        return got;
      return refuse3("singularity", `the function could not be bounded on the contour near ${near(p)}: ${why.message}`);
    }
    const [l, r] = halves(p);
    const g = goal.divide(TWO2);
    const was = got ? worst(got) : null;
    const [x, y] = [piece(l, depth + 1, g, was), piece(r, depth + 1, g, was)];
    return x.map((v, k) => v.add(y[k]));
  };
  let total = null;
  for (const p of C.pieces) {
    const v = piece(p, 0, want);
    total = total ? total.map((t, k) => t.add(v[k])) : v;
  }
  return total.map((t) => t.round(s.bits));
}
function residueSum2(f, contour, opts = {}) {
  const C = Contour2.from(contour);
  if (!C.closed)
    refuse3("bad-argument", "the residue theorem needs a closed contour");
  const s = settings(opts);
  const pi = constants2.pi(s.bits);
  const twoPi = I2.scale(iv(pi.low, pi.high), TWO2);
  const v = contourIntegral2(f, C, opts);
  return new Rect2(I2.div(v.im, twoPi), I2.neg(I2.div(v.re, twoPi))).round(s.bits);
}
function argChange(F, p, s, depth = 0) {
  let why = null;
  spend(s, p);
  try {
    const m = modelOn(F, cover(p), s);
    const R = m.range();
    if (!R.containsZero()) {
      const [fa, fb] = [m.at(p.a), m.at(p.b)];
      if (!fa.containsZero() && !fb.containsZero()) {
        const d = arg2(fb.div(fa), { bits: 64 });
        if (d.value && (depth >= s.maxDepth || I2.width(d.value.re).compareTo(SHARP) <= 0))
          return d.value.re;
      }
    }
  } catch (e) {
    why = refusal(e);
  }
  if (depth >= s.maxDepth) {
    refuse3("zero-on-contour", why ? `the function could not be bounded on the contour near ${near(p)}: ${why.message}` : `the function may vanish on the contour near ${near(p)}`);
  }
  const [l, r] = halves(p);
  return I2.add(argChange(F, l, s, depth + 1), argChange(F, r, s, depth + 1));
}
function argumentPrinciple2(f, contour, opts = {}) {
  const F = asFunction(f);
  const C = Contour2.from(contour);
  if (!C.closed)
    refuse3("bad-argument", "the argument principle needs a closed contour");
  const s = { ...settings(opts), maxDepth: opts.maxDepth ?? 40 };
  let total = iv(ZERO2, ZERO2);
  for (const p of C.pieces)
    total = I2.add(total, argChange(F, p, s));
  const pi = constants2.pi(64);
  const turns = I2.div(total, I2.scale(iv(pi.low, pi.high), TWO2));
  const n = turns.lo.add(turns.hi).divide(TWO2).round();
  const k = new Rational(BigInt(n));
  if (!I2.has(turns, k) || I2.width(turns).compareTo(HALF3) > 0)
    refuse3("precision", "the winding number could not be pinned to one whole number");
  return Number(n);
}
function newton(F, T, s) {
  try {
    const M = modelOn(F, new Disc2(T.center, T.radius.multiply(TWO2)), s);
    const dF = M.derivative(T.radius).range();
    if (dF.containsZero())
      return null;
    return new Disc2(T.center).sub(Rect2.from(M.at(T.center)).toDisc().div(dF));
  } catch (e) {
    refusal(e);
    return null;
  }
}
var tidy = (D, bits) => {
  const R = Rect2.from(D).round(bits);
  return R.toDisc();
};
function polish(F, N, s, bits) {
  const target = new Rational(1n, 1n << BigInt(bits));
  let cur = N;
  for (let k = 0;k < 20 && cur.radius.compareTo(target) > 0; k++) {
    const t = tidy(cur, bits + 24);
    const T = new Disc2(t.center, t.radius.multiply(TWO2));
    const next = newton(F, T, s);
    if (!next || !T.contains(next) || next.radius.multiply(TWO2).compareTo(cur.radius) > 0)
      break;
    cur = next;
  }
  return cur;
}
function zeros3(f, region, opts = {}) {
  const F = asFunction(f);
  const R = Rect2.from(region);
  if (R.width.numerator === 0n || R.height.numerator === 0n)
    throw new RangeError("the region needs a positive width and height");
  const bits = opts.bits ?? 64;
  const s = { order: opts.order ?? 10, bits: Math.max(opts.modelBits ?? 96, bits + 40), maxDepth: 40 };
  const tolerance = tol(opts.tolerance, new Rational(1n, 1n << 20n));
  const maxCells = opts.maxCells ?? 20000;
  const FIVE_FOURTHS = new Rational(5n, 4n);
  const deep = (radius, k) => {
    const lg = radius.denominator.toString(2).length - radius.numerator.toString(2).length;
    return { ...s, bits: Math.min(4000, s.bits + k * Math.max(0, lg)) };
  };
  const [w, h] = [R.width, R.height];
  const ratio = w.compareTo(h) >= 0 ? w.divide(h) : h.divide(w);
  const n = Math.max(1, Math.min(64, Math.round(ratio.toNumber())));
  let cells = [];
  for (let k = 0;k < n; k++) {
    const part = (side) => iv(side.lo.add(I2.width(side).multiply(new Rational(BigInt(k), BigInt(n)))), side.lo.add(I2.width(side).multiply(new Rational(BigInt(k + 1), BigInt(n)))));
    cells.push(w.compareTo(h) >= 0 ? new Rect2(part(R.re), R.im) : new Rect2(R.re, part(R.im)));
  }
  const found = [];
  const leftover = [];
  const unresolved = [];
  let used = 0;
  const keep = (iso, enc, k) => {
    let doubt = false;
    for (const e of found) {
      if (e.iso.contains(enc) || iso.contains(e.enc))
        return;
      if (e.enc.intersects(enc))
        doubt = true;
    }
    found.push({ iso, enc, k, doubt });
  };
  const record = (iso, N) => keep(iso, polish(F, N, s, bits), 1);
  const narrow = (m, k) => {
    let cur = m;
    const floor = new Rational(1n, 1n << BigInt(Math.max(20, Math.floor(bits / k))));
    for (let step = 0;step < 200 && cur.radius.compareTo(floor) > 0; step++) {
      const shift = cur._c(cur.a[k - 1] ?? [0n, 0n]).div(cur._c(cur.a[k])).scale(new Rational(-1n, BigInt(k)));
      const c = Rect2.from(cur.center.add(shift.scale(cur.radius))).round(cur.bits).center;
      let next = null;
      for (const f of [new Rational(1n, 4n), HALF3]) {
        const D = new Disc2(c, roundUp(cur.radius.multiply(f), 40));
        if (!cur.disc.contains(D))
          continue;
        try {
          const t = modelOn(F, D, deep(D.radius, k + 1));
          if (t.zeroCount() === k)
            next = t;
        } catch (e) {
          refusal(e);
        }
        if (next)
          break;
      }
      if (!next)
        break;
      cur = next;
    }
    return cur.disc;
  };
  while (cells.length) {
    const next = [];
    for (let i = 0;i < cells.length; i++) {
      const cell = cells[i];
      if (used >= maxCells) {
        unresolved.push({ region: Rect2.hull(...cells.slice(i), ...next), reason: `the work budget of ${maxCells} cells ran out; the function may be identically zero here, or the region may need to be smaller` });
        next.length = 0;
        break;
      }
      const D = cell.toDisc();
      if (found.some((e) => e.iso.contains(D)))
        continue;
      used++;
      const small = cell.size.compareTo(tolerance) <= 0;
      let m = null;
      let why = null;
      try {
        m = modelOn(F, new Disc2(D.center, roundUp(D.radius, 40)), deep(D.radius, 3));
      } catch (e) {
        why = refusal(e);
      }
      if (m && !m.range().containsZero())
        continue;
      const k = m ? m.zeroCount() : null;
      if (k === 0)
        continue;
      if (k >= 2) {
        const inner = narrow(m, k);
        if (inner.radius.compareTo(tolerance) <= 0) {
          keep(m.disc, inner, k);
          continue;
        }
        if (inner.radius.multiply(TWO2).compareTo(m.radius) <= 0) {
          next.push(Rect2.from(inner));
          continue;
        }
      }
      if (m) {
        const T = new Disc2(D.center, roundUp(D.radius.multiply(FIVE_FOURTHS), 40));
        const N = newton(F, T, s);
        if (N && T.contains(N)) {
          record(T, N);
          continue;
        }
      }
      if (small) {
        if (m)
          leftover.push(cell);
        else
          unresolved.push({ region: cell, reason: `the function could not be bounded here: ${why.message}` });
        continue;
      }
      next.push(...cell.split());
    }
    cells = next;
  }
  const clusters = [];
  if (leftover.length > 400) {
    unresolved.push({ region: Rect2.hull(...leftover), reason: "too many cells could not be settled; the function may be identically zero" });
  } else {
    const group = leftover.map((_, i) => i);
    const top = (i) => group[i] === i ? i : group[i] = top(group[i]);
    const fat = leftover.map((c) => grow(c, c.size.divide(TWO2)));
    for (let i = 0;i < leftover.length; i++)
      for (let j = 0;j < i; j++)
        if (fat[i].intersects(fat[j]))
          group[top(i)] = top(j);
    const boxes = new Map;
    leftover.forEach((c, i) => boxes.set(top(i), boxes.has(top(i)) ? boxes.get(top(i)).hull(c) : c));
    for (const box of boxes.values()) {
      const B = grow(box, tolerance);
      try {
        const sB = deep(B.size, 6);
        modelOn(F, B.toDisc(), sB);
        const k = argumentPrinciple2(F, Contour2.rectangle(B), { order: sB.order, bits: sB.bits, maxPieces: 4000 });
        if (k > 0) {
          let box = B;
          try {
            const D0 = B.toDisc();
            const m0 = modelOn(F, new Disc2(D0.center, D0.radius.multiply(TWO2)), sB);
            const shift = m0._c(m0.a[k - 1] ?? [0n, 0n]).div(m0._c(m0.a[k])).scale(new Rational(-1n, BigInt(k)));
            const c1 = Rect2.from(m0.center.add(shift.scale(m0.radius))).round(sB.bits).center;
            const D1 = new Disc2(c1, roundUp(sqrtUp(c1.sub(D0.center).norm()).add(D0.radius), 40));
            const m1 = modelOn(F, D1, deep(D1.radius, k + 1));
            if (m1.zeroCount() === k)
              box = Rect2.from(narrow(m1, k)).round(sB.bits);
          } catch (e) {
            refusal(e);
          }
          clusters.push({ box, k });
        } else if (k < 0)
          unresolved.push({ region: B, reason: "the count came out negative: the function is not analytic here" });
      } catch (e) {
        unresolved.push({ region: B, reason: refusal(e).message });
      }
    }
  }
  const out = [];
  for (const e of found) {
    const enclosure = Rect2.from(e.enc).round(bits + 8);
    if (!R.intersects(enclosure))
      continue;
    out.push({ enclosure, multiplicity: e.k, simple: e.k === 1, isolating: e.iso, boundary: !R.contains(enclosure), ...e.doubt ? { possibleDuplicate: true } : {} });
  }
  for (const c of clusters) {
    if (!R.intersects(c.box))
      continue;
    const insideBox = out.filter((z) => c.box.contains(z.enclosure)).reduce((t, z) => t + z.multiplicity, 0);
    const straddling = out.some((z) => c.box.intersects(z.enclosure) && !c.box.contains(z.enclosure));
    if (straddling) {
      unresolved.push({ region: c.box, reason: "a cluster of zeros overlaps a zero already found" });
      continue;
    }
    if (c.k - insideBox > 0)
      out.push({ enclosure: c.box, multiplicity: c.k - insideBox, simple: false, isolating: null, boundary: !R.contains(c.box) });
  }
  const key = (z) => z.enclosure.center;
  out.sort((a, b) => key(a).re.compareTo(key(b).re) || key(a).im.compareTo(key(b).im));
  const complete = unresolved.length === 0;
  const count = out.filter((z) => !z.boundary).reduce((t, z) => t + z.multiplicity, 0);
  return { zeros: out, count, complete, unresolved };
}
var grow = (r, by) => new Rect2(iv(r.re.lo.subtract(by), r.re.hi.add(by)), iv(r.im.lo.subtract(by), r.im.hi.add(by)));
var countZeros2 = (f, contour, opts) => argumentPrinciple2(f, contour, opts);
// ../shelf/complex/src/special.js
var HALF4 = new Rational(1n, 2n);
var R = (n, d = 1n) => new Rational(BigInt(n), BigInt(d));
var isModel = (x) => x instanceof CTM2;
var hullOf = (x) => isModel(x) ? Rect2.from(x.range()) : x;
var widen = (x, b) => isModel(x) ? x._more(b) : x.add(new Rect2(iv(b.negate(), b), iv(b.negate(), b)));
var ex = (x, bits) => isModel(x) ? exp2(x) : exp2(x.round(bits + 16), { bits });
var ln = (x, bits) => isModel(x) ? log2(x) : log2(x.round(bits + 16), { bits }).rect;
var realRect = (i) => new Rect2(iv(i.low, i.high), iv(ZERO2, ZERO2));
var piRect = (bits) => realRect(constants2.pi(bits));
var lnCache = new Map;
var lnOf = (n, bits) => {
  const key = `${n}/${bits}`;
  if (!lnCache.has(key)) {
    if (lnCache.size > 20000)
      lnCache.clear();
    lnCache.set(key, realRect(enclose2.log(R(n), bits)));
  }
  return lnCache.get(key);
};
var oneMinus = (x) => x.neg().add(Complex2.ONE);
var trim = (x, bits) => isModel(x) ? x : x.round(bits + 16);
var plus = (x, q) => x.add(new Complex2(q, ZERO2));
var eps = (bits) => new Rational(1n, 1n << BigInt(bits + 8));
var absRange = (H) => {
  const n = H.normRange();
  return { lo: sqrtDown(n.lo), hi: sqrtUp(n.hi) };
};
function stirling(y, bits) {
  const H = hullOf(y);
  const { lo: m, hi: M } = absRange(H);
  const reLo = H.re.lo;
  if (reLo.numerator <= 0n)
    return null;
  const sec2 = TWO2.multiply(M).divide(m.add(reLo));
  const target = eps(bits);
  let n = 1;
  let bound = null;
  let power = m;
  let sec = sec2;
  for (;n <= 400; n++) {
    bound = bernoulli3(2 * n).abs().divide(R(2 * n * (2 * n - 1))).multiply(sec).divide(power);
    if (bound.compareTo(target) < 0)
      break;
    power = power.multiply(m).multiply(m);
    sec = sec.multiply(sec2);
  }
  if (n > 400)
    return null;
  const w = trim(y.inv(), bits);
  const w2 = trim(w.mul(w), bits);
  let S = null;
  for (let k = n - 1;k >= 1; k--) {
    const c = bernoulli3(2 * k).divide(R(2 * k * (2 * k - 1)));
    S = S === null ? plus(w2.scale(ZERO2), c) : plus(trim(S.mul(w2), bits), c);
  }
  const series = S === null ? null : trim(S.mul(w), bits);
  const pi = constants2.pi(bits + 8);
  const half2pi = realRect(enclose2.log(new RationalInterval(pi.low.multiply(TWO2), pi.high.multiply(TWO2)), bits + 8)).scale(HALF4);
  let L = y.sub(new Complex2(HALF4, ZERO2)).mul(ln(y, bits + 8)).sub(y).add(half2pi);
  if (series)
    L = L.add(series);
  return widen(L, bound);
}
function shifted(x, bits, name) {
  const H = hullOf(x);
  if (H.re.lo.numerator <= 0n)
    refuse3("precision", `${name}: the enclosure is too wide (it straddles Re z = 1/2 and reaches Re z ≤ 0); use a smaller one`);
  for (let M = Math.ceil(bits / 6) + 3;M < 4 * bits + 64; M *= 2) {
    const shift = R(M).subtract(H.re.lo);
    const N = shift.numerator > 0n ? Number(shift.numerator / shift.denominator) + 1 : 0;
    const L = stirling(plus(x, R(N)), bits);
    if (L)
      return { N, L };
  }
  return refuse3("precision", `${name}: the working precision could not be reached; use a smaller enclosure`);
}
function lgammaRight(x, bits, name = "gamma") {
  let { N, L } = shifted(x, bits, name);
  for (let k = 0;k < N; k++)
    L = L.sub(ln(plus(x, R(k)), bits + 8));
  return L;
}
function rgammaRight(x, bits) {
  const { N, L } = shifted(x, bits, "gamma");
  if (!isModel(x)) {
    let out = ex(L.neg(), bits + 8);
    for (let k = 0;k < N; k++)
      out = trim(out.mul(plus(x, R(k))), bits);
    return out;
  }
  const c = hullOf(x).center;
  const sizes = [];
  let E = L.neg();
  for (let k = 0;k < N; k++) {
    const [u, v] = plus(c, R(k)).toNumbers();
    const size = Math.max(1, Math.round(Math.hypot(u, v)));
    sizes.push(size);
    if (size > 1)
      E = E.add(lnOf(size, bits + 8));
  }
  let out = ex(E, bits + 8);
  for (let k = 0;k < N; k++)
    out = out.mul(plus(x, R(k)).scale(R(1, sizes[k])));
  return out;
}
var sinPi = (x, bits) => sin2(trim(x.mul(piRect(bits + 8)), bits), isModel(x) ? undefined : { bits: bits + 8 });
function rgammaCore(x, bits) {
  const re = hullOf(x).center.re;
  if (re.compareTo(HALF4) >= 0)
    return rgammaRight(x, bits);
  if (re.compareTo(R(-64)) > 0) {
    const gap = HALF4.subtract(re);
    const K = Number(gap.numerator / gap.denominator) + 1;
    let out = rgammaRight(plus(x, R(K)), bits);
    for (let k = 0;k < K; k++)
      out = trim(out.mul(plus(x, R(k))), bits);
    return out;
  }
  return trim(sinPi(x, bits).mul(gammaCore(oneMinus(x), bits)), bits).mul(piRect(bits + 8).inv());
}
function gammaCore(x, bits) {
  if (hullOf(x).center.re.compareTo(HALF4) >= 0) {
    return rgammaRight(x, bits).inv();
  }
  return rgammaCore(x, bits).inv();
}
var holdsPole = (H) => {
  if (!I2.hasZero(H.im) || H.re.lo.numerator > 0n)
    return false;
  const hi = H.re.hi.numerator > 0n ? ZERO2 : H.re.hi;
  const k = hi.numerator / hi.denominator;
  const top = R(k).compareTo(hi) <= 0 ? R(k) : R(k - 1n);
  return top.compareTo(H.re.lo) >= 0;
};
var prepare = (z, opts) => {
  const bits = typeof opts === "number" ? opts : opts?.bits ?? 64;
  if (isModel(z))
    return { x: z, bits: z.bits - 16, done: (v) => v };
  const x = Rect2.from(z);
  if (x.isPoint)
    return { x, bits: bits + 24, done: (v) => v.round(bits + 4) };
  const D = x.toDisc();
  return { x: CTM2.z(D, { order: 8, bits: bits + 56 }), bits: bits + 24, done: (v) => Rect2.from(v.range()).round(bits + 16) };
};
function rgamma2(z, opts) {
  const { x, bits, done } = prepare(z, opts);
  return done(rgammaCore(x, bits));
}
function gamma3(z, opts) {
  const { x, bits, done } = prepare(z, opts);
  if (holdsPole(hullOf(x)))
    refuse3("pole", "gamma: the input may be one of the poles 0, −1, −2, …");
  return done(gammaCore(x, bits));
}
function logGamma2(z, opts) {
  const { x, bits, done } = prepare(z, opts);
  if (hullOf(x).re.lo.numerator <= 0n)
    refuse3("bad-argument", "logGamma is for Re z > 0; elsewhere use gamma");
  return done(lgammaRight(x, bits, "logGamma"));
}
function leastFactors(N) {
  const least = new Int32Array(N + 1);
  for (let p = 2;p <= N; p++) {
    if (least[p])
      continue;
    for (let q = p;q <= N; q += p)
      if (!least[q])
        least[q] = p;
  }
  return least;
}
function zeta1Core(s, bits) {
  const H = hullOf(s);
  if (H.re.hi.numerator < 0n) {
    const t = oneMinus(s);
    const pi = piRect(bits + 8);
    const lnPi = realRect(enclose2.log(new RationalInterval(constants2.pi(bits + 8).low, constants2.pi(bits + 8).high), bits + 8));
    const z = ex(s.mul(lnOf(2, bits + 8)), bits + 8).mul(ex(s.sub(Complex2.ONE).mul(lnPi), bits + 8)).mul(sin2(s.mul(pi.scale(HALF4)), isModel(s) ? undefined : { bits: bits + 8 })).mul(gammaCore(t, bits)).mul(zeta1Core(t, bits)).mul(s.neg().inv());
    return z.mul(s.sub(Complex2.ONE));
  }
  const { hi: A } = absRange(H);
  const sigma = H.re.lo;
  let fl = sigma.numerator / sigma.denominator;
  if (R(fl).compareTo(sigma) > 0)
    fl -= 1n;
  const target = eps(bits);
  const s1Abs = absRange(H.sub(Complex2.ONE)).hi;
  for (let N = Math.max(8, Math.ceil(A.toNumber() / 2 + bits / 4));N < 1 << 22; N *= 2) {
    let m = 1;
    let bound = null;
    let rising = A.multiply(A.add(ONE2));
    let fact = 2n;
    for (;m <= 150; m++) {
      const denom = sigma.add(R(2 * m - 1));
      if (denom.numerator > 0n) {
        const e = 1n - fl - BigInt(2 * m);
        const power = e >= 0n ? R(BigInt(N) ** e) : R(1n, BigInt(N) ** -e);
        bound = bernoulli3(2 * m).abs().divide(R(fact)).multiply(rising).multiply(power).divide(denom).multiply(s1Abs);
        if (bound.compareTo(target) < 0)
          break;
      }
      rising = rising.multiply(A.add(R(2 * m))).multiply(A.add(R(2 * m + 1)));
      fact *= BigInt(2 * m + 1) * BigInt(2 * m + 2);
    }
    if (m > 150)
      continue;
    const least = leastFactors(N);
    const pw = [null, plus(s.scale(ZERO2), ONE2)];
    let sum = pw[1];
    for (let n = 2;n <= N; n++) {
      pw[n] = least[n] === n ? ex(trim(s.mul(lnOf(n, bits + 8)), bits).neg(), bits + 8) : trim(pw[least[n]].mul(pw[n / least[n]]), bits);
      if (n < N)
        sum = sum.add(pw[n]);
    }
    const Ns = pw[N];
    const N2 = R(BigInt(N) * BigInt(N));
    let U = s.scale(bernoulli3(2).divide(R(2 * N)));
    let corr = plus(s.scale(ZERO2), HALF4).add(U);
    for (let k = 1;k < m; k++) {
      const ratio = bernoulli3(2 * k + 2).divide(bernoulli3(2 * k)).divide(R((2 * k + 1) * (2 * k + 2))).divide(N2);
      U = trim(trim(U.mul(plus(s, R(2 * k - 1))), bits).mul(plus(s, R(2 * k))), bits).scale(ratio);
      corr = corr.add(U);
    }
    const body = trim(trim(sum.add(Ns.mul(corr)), bits).mul(s.sub(Complex2.ONE)), bits).add(Ns.scale(R(N)));
    return widen(body, bound);
  }
  return refuse3("precision", "zeta: the working precision could not be reached; use a smaller enclosure");
}
function zetaTimesSMinus12(s, opts) {
  const { x, bits, done } = prepare(s, opts);
  return done(zeta1Core(x, bits));
}
function zeta2(s, opts) {
  const { x, bits, done } = prepare(s, opts);
  const H = hullOf(x);
  if (H.contains(Complex2.ONE))
    refuse3("pole", "zeta: the input may be the pole s = 1");
  return done(zeta1Core(x, bits).mul(x.sub(Complex2.ONE).inv()));
}
_registerModel("gamma", (f) => gamma3(f));
_registerModel("rgamma", (f) => rgamma2(f));
_registerModel("lgamma", (f) => logGamma2(f));
_registerModel("zeta", (f) => zeta2(f));
_registerModel("zeta1", (f) => zetaTimesSMinus12(f));
function zetaZeros2(t1, t2, opts = {}) {
  const [a, b] = [Q2(t1), Q2(t2)];
  if (a.compareTo(b) >= 0 || a.numerator <= 0n)
    throw new RangeError("give 0 < t1 < t2");
  const bits = opts.bits ?? 64;
  const found = zeros3((z) => zeta2(z), new Rect2(iv(ZERO2, ONE2), iv(a, b)), { order: opts.order ?? 10, bits, tolerance: opts.tolerance, maxCells: opts.maxCells });
  const out = [];
  for (const z of found.zeros) {
    let onCriticalLine = false;
    if (z.simple) {
      const c = z.enclosure.center;
      const off = c.re.subtract(HALF4).abs().add(z.enclosure.size);
      const base = new Rational(1n, 1n << 20n);
      const rho = off.multiply(R(4)).compareTo(base) > 0 ? off.multiply(R(4)) : base;
      try {
        const D = new Disc2(new Complex2(HALF4, Rect2.from(new Complex2(ZERO2, c.im)).round(40).center.im), rho);
        const m = zeta2(CTM2.z(D, { order: 6, bits: 96 + 2 * 20 }));
        onCriticalLine = m.zeroCount() === 1 && D.contains(z.enclosure);
      } catch (e) {
        if (!e.code)
          throw e;
      }
    }
    out.push({ t: z.enclosure.im, enclosure: z.enclosure, multiplicity: z.multiplicity, onCriticalLine, boundary: z.boundary });
  }
  out.sort((p, q) => p.t.lo.compareTo(q.t.lo));
  return { zeros: out, count: found.count, complete: found.complete, allOnCriticalLine: out.every((z) => z.onCriticalLine), unresolved: found.unresolved };
}

// ../shelf/complex/index.js
_setParser(parse3);

export { iv, I2, roundUp, sqrtUp, Rect2, rect2, Disc2, disc2, modulus2, Branched2, exp2, sin2, cos2, sinh2, cosh2, tan2, tanh2, log2, root2, sqrt4, roots2, rootsOfUnity2, pow2, arg2, argument2, exactTurn2, polar2, fromPolar2, asin2, acos2, atanh2, atan2, asinh2, acosh2, winding2, continueAlong2, refined2, CTM2, taylorModel2, asFunction, parseFormula, Contour2, contourIntegral2, _integrateMany, residueSum2, argumentPrinciple2, zeros3, countZeros2, rgamma2, gamma3, logGamma2, zetaTimesSMinus12, zeta2, zetaZeros2 };

//# debugId=97592EC9B819177A64756E2164756E21
//# sourceMappingURL=chunk-sywcxrg6.js.map
