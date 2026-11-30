import {
  __export,
  Rational
} from "./chunk-mzfj4et8.js";
import {
  lcm5,
  reduce,
  toPair,
  addQ,
  subQ,
  mulQ,
  divQ,
  pairToString,
  factor3,
  fromRational3,
  roots3,
  add4,
  mul4
} from "./chunk-r4mdgpy0.js";

// ../shelf/algebraic/src/qpoly.js
var exports_qpoly = {};
__export(exports_qpoly, {
  addP: () => addP,
  constP: () => constP,
  degQ: () => degQ,
  divmodP: () => divmodP,
  evalP: () => evalP,
  formatP: () => formatP,
  fromIntPoly: () => fromIntPoly,
  gcdP: () => gcdP,
  isZeroPoly: () => isZeroPoly2,
  isZeroQ: () => isZeroQ,
  modP: () => modP,
  monicP: () => monicP,
  mulP: () => mulP,
  reduce: () => reduce,
  scaleP: () => scaleP,
  subP: () => subP,
  toIntPoly: () => toIntPoly,
  trimQ: () => trimQ,
  xP: () => xP
});
var Z = [0n, 1n];
var isZeroQ = ([n]) => n === 0n;
function trimQ(p) {
  let n = p.length;
  while (n > 0 && isZeroQ(p[n - 1]))
    n -= 1;
  return p.slice(0, n);
}
var degQ = (p) => trimQ(p).length - 1;
var isZeroPoly2 = (p) => degQ(p) < 0;
function addP(a, b) {
  const n = Math.max(a.length, b.length);
  return trimQ(Array.from({ length: n }, (_, i) => addQ(a[i] ?? Z, b[i] ?? Z)));
}
function subP(a, b) {
  const n = Math.max(a.length, b.length);
  return trimQ(Array.from({ length: n }, (_, i) => subQ(a[i] ?? Z, b[i] ?? Z)));
}
function mulP(a, b) {
  if (!a.length || !b.length)
    return [];
  const o = new Array(a.length + b.length - 1).fill(Z);
  a.forEach((x, i) => {
    if (isZeroQ(x))
      return;
    b.forEach((y, j) => o[i + j] = addQ(o[i + j], mulQ(x, y)));
  });
  return trimQ(o);
}
function divmodP(a, b) {
  a = trimQ(a);
  b = trimQ(b);
  if (!b.length)
    throw new RangeError("division by the zero polynomial");
  const db = b.length - 1;
  const q = new Array(Math.max(0, a.length - db)).fill(Z);
  let r = [...a];
  while (r.length - 1 >= db && r.length) {
    const k = r.length - 1 - db;
    const c = divQ(r[r.length - 1], b[db]);
    q[k] = c;
    for (let i = 0;i <= db; i += 1)
      r[k + i] = subQ(r[k + i], mulQ(c, b[i]));
    r = trimQ(r);
  }
  return [trimQ(q), r];
}
var modP = (a, b) => divmodP(a, b)[1];
function monicP(p) {
  p = trimQ(p);
  if (!p.length)
    return p;
  const lc = p[p.length - 1];
  return p.map((c) => divQ(c, lc));
}
function gcdP(a, b) {
  a = trimQ(a);
  b = trimQ(b);
  while (b.length)
    [a, b] = [b, modP(a, b)];
  return monicP(a);
}
var scaleP = (p, s) => trimQ(p.map((c) => mulQ(c, s)));
var constP = (c) => trimQ([c]);
var xP = () => [Z, [1n, 1n]];
function toIntPoly(p) {
  p = trimQ(p);
  let L = 1n;
  for (const [, d] of p)
    L = lcm5(L, d);
  let ints = p.map(([n, d]) => n * (L / d));
  let g = 0n;
  for (const c of ints) {
    let a = c < 0n ? -c : c;
    let b = g;
    while (b)
      [a, b] = [b, a % b];
    g = a;
  }
  if (ints[ints.length - 1] < 0n)
    g = -g;
  return g ? ints.map((c) => c / g) : ints;
}
var fromIntPoly = (p) => p.map((c) => [c, 1n]);
function evalP(p, x) {
  let acc = Z;
  for (let i = p.length - 1;i >= 0; i -= 1)
    acc = addQ(mulQ(acc, x), p[i]);
  return acc;
}
function formatP(p, v = "x") {
  p = trimQ(p);
  if (!p.length)
    return "0";
  const parts = [];
  for (let i = p.length - 1;i >= 0; i -= 1) {
    const [n, d] = p[i];
    if (n === 0n)
      continue;
    const neg = n < 0n;
    const a = neg ? -n : n;
    const coef = d === 1n ? `${a}` : `${a}/${d}`;
    const mono = i === 0 ? coef : `${a === 1n && d === 1n ? "" : d === 1n ? coef : `(${coef})`}${v}${i > 1 ? toSup(i) : ""}`;
    parts.push({ neg, mono });
  }
  return parts.map((t, k) => k === 0 ? (t.neg ? "−" : "") + t.mono : `${t.neg ? " − " : " + "}${t.mono}`).join("");
}
var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
var toSup = (k) => String(k).split("").map((c) => SUP[c]).join("");

// ../shelf/algebraic/src/numberfield.js
var Z2 = [0n, 1n];
var ONE = [1n, 1n];
var isZq = ([n]) => n === 0n;
var asPair = (x) => Array.isArray(x) ? reduce(BigInt(x[0]), BigInt(x[1])) : toPair(x);

class NumberField2 {
  constructor(minpoly, { name = "α", root = 0, check = true } = {}) {
    const m = trimQ(minpoly.map(asPair));
    if (degQ(m) < 1)
      throw new RangeError("a number field needs a polynomial of degree ≥ 1");
    if (check) {
      let L = 1n;
      const g = (a, b) => b ? g(b, a % b) : a;
      for (const [, d] of m)
        L = L * d / g(L, d);
      const ints = m.map(([n, d]) => n * (L / d));
      const { factors } = factor3(ints);
      if (factors.length !== 1 || factors[0].multiplicity !== 1)
        throw new RangeError(`${formatP(m)} is not irreducible over Q`);
    }
    this.m = monicP(m);
    this.n = degQ(this.m);
    this.name = name;
    this.rootChoice = root;
    this.zero = new NumberFieldElement2(this, []);
    this.one = new NumberFieldElement2(this, [ONE]);
    this.gen = new NumberFieldElement2(this, this.n === 1 ? [subQ(Z2, this.m[0])] : [Z2, ONE]);
    this.add = (a, b) => this.of(a).add(b);
    this.sub = (a, b) => this.of(a).sub(b);
    this.mul = (a, b) => this.of(a).mul(b);
    this.div = (a, b) => this.of(a).div(b);
    this.neg = (a) => this.of(a).neg();
    this.inv = (a) => this.of(a).inv();
    this.sign = (a) => this.of(a).isZero() ? 0 : 1;
  }
  static quadratic(d) {
    d = BigInt(d);
    const name = d === -1n ? "i" : `√${d < 0n ? `(${d})` : d}`;
    return new NumberField2([-d, 0n, 1n], { name, root: d > 0n ? 1 : 0 });
  }
  static gaussian() {
    return NumberField2.quadratic(-1);
  }
  of(x) {
    if (x instanceof NumberFieldElement2) {
      if (x.field !== this)
        throw new TypeError("that element belongs to another field");
      return x;
    }
    if (Array.isArray(x) && x.length && typeof x[0] !== "bigint")
      return this.reduce(x.map(asPair));
    return new NumberFieldElement2(this, isZq(asPair(x)) ? [] : [asPair(x)]);
  }
  reduce(coeffs) {
    return new NumberFieldElement2(this, trimQ(divmodP(trimQ(coeffs), this.m)[1]));
  }
  get root() {
    if (!this._root) {
      if (typeof this.rootChoice === "function")
        return this._root = this.rootChoice();
      if (typeof this.rootChoice === "object" && this.rootChoice !== null)
        return this._root = this.rootChoice;
      const all = roots3(this.m, { complex: true }).map((r) => r.value);
      const upper = (z) => z.im && z.im[0][0] > 0n;
      this._root = this.rootChoice === "positive" ? all.find((r) => r.lo && r.lo[0] > 0n) : this.n === 2 && all.every((z) => z.im) ? all.find(upper) : all[this.rootChoice];
      if (!this._root)
        throw new RangeError("no such root of the defining polynomial");
    }
    return this._root;
  }
  toString() {
    return `Q(${this.name}), ${this.name} a root of ${formatP(this.m)}`;
  }
}

class NumberFieldElement2 {
  constructor(field, coeffs) {
    this.field = field;
    this.c = coeffs;
  }
  get F() {
    return this.field;
  }
  add(b) {
    return new NumberFieldElement2(this.field, trimQ(addP(this.c, this.field.of(b).c)));
  }
  sub(b) {
    return new NumberFieldElement2(this.field, trimQ(subP(this.c, this.field.of(b).c)));
  }
  neg() {
    return new NumberFieldElement2(this.field, this.c.map(([n, d]) => [-n, d]));
  }
  mul(b) {
    return this.field.reduce(mulP(this.c, this.field.of(b).c));
  }
  isZero() {
    return this.c.length === 0;
  }
  equals(b) {
    return this.sub(b).isZero();
  }
  inv() {
    if (this.isZero())
      throw new RangeError("division by zero");
    let [r0, r1] = [this.field.m, this.c];
    let [t0, t1] = [[], [ONE]];
    while (degQ(r1) > 0) {
      const [q, r] = divmodP(r0, r1);
      [r0, r1] = [r1, r];
      [t0, t1] = [t1, trimQ(subP(t0, mulP(q, t1)))];
    }
    const k = trimQ(r1)[0];
    return this.field.reduce(t1.map((c) => divQ(c, k)));
  }
  div(b) {
    return this.mul(this.field.of(b).inv());
  }
  pow(k) {
    if (k < 0)
      return this.inv().pow(-k);
    let out = this.field.one;
    let base = this;
    while (k > 0) {
      if (k & 1)
        out = out.mul(base);
      k >>= 1;
      if (k)
        base = base.mul(base);
    }
    return out;
  }
  #matrix() {
    const n = this.field.n;
    const cols = [];
    let e = this;
    for (let j = 0;j < n; j += 1) {
      cols.push(Array.from({ length: n }, (_, i) => e.c[i] ?? Z2));
      e = e.mul(this.field.gen);
    }
    return Array.from({ length: n }, (_, i) => cols.map((c) => c[i]));
  }
  norm() {
    const A = this.#matrix();
    const n = A.length;
    let det = ONE;
    for (let c = 0;c < n; c += 1) {
      const p = A.findIndex((r, i) => i >= c && !isZq(r[c]));
      if (p < 0)
        return new Rational(0n, 1n);
      if (p !== c) {
        [A[c], A[p]] = [A[p], A[c]];
        det = [-det[0], det[1]];
      }
      det = mulQ(det, A[c][c]);
      for (let i = c + 1;i < n; i += 1) {
        const f = divQ(A[i][c], A[c][c]);
        A[i] = A[i].map((x, j) => subQ(x, mulQ(f, A[c][j])));
      }
    }
    return new Rational(...det);
  }
  trace() {
    const A = this.#matrix();
    return new Rational(...A.reduce((s, r, i) => addQ(s, r[i]), Z2));
  }
  coefficients() {
    return Array.from({ length: this.field.n }, (_, i) => new Rational(...this.c[i] ?? Z2));
  }
  toRational() {
    return this.c.length <= 1 ? new Rational(...this.c[0] ?? Z2) : null;
  }
  toAlgebraic() {
    if (this.c.length <= 1)
      return fromRational3(this.c[0] ?? Z2);
    const a = this.field.root;
    let out = fromRational3(this.c[this.c.length - 1]);
    for (let i = this.c.length - 2;i >= 0; i -= 1)
      out = add4(mul4(out, a), fromRational3(this.c[i]));
    return out;
  }
  toString() {
    const v = this.field.name;
    if (!this.c.length)
      return "0";
    const parts = [];
    for (let i = 0;i < this.c.length; i += 1) {
      const c = this.c[i];
      if (isZq(c))
        continue;
      const neg = c[0] < 0n;
      const a = neg ? [-c[0], c[1]] : c;
      const one = a[0] === 1n && a[1] === 1n;
      const coef = pairToString(a);
      const sup = String(i).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("");
      const term = i === 0 ? coef : `${one ? "" : a[1] === 1n ? coef : `(${coef})`}${v}${i > 1 ? sup : ""}`;
      parts.push((parts.length ? neg ? " − " : " + " : neg ? "−" : "") + term);
    }
    return parts.join("");
  }
}

export { trimQ, degQ, isZeroPoly2, addP, subP, mulP, divmodP, modP, monicP, gcdP, toIntPoly, evalP, formatP, exports_qpoly, NumberField2, NumberFieldElement2 };

//# debugId=2D29BE0D17ABE17A64756E2164756E21
//# sourceMappingURL=chunk-f4s31n8j.js.map
