import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  iv,
  I2,
  roundUp,
  sqrtUp,
  Rect2,
  rect2,
  Disc2,
  disc2,
  modulus2,
  Branched2,
  exp2,
  sin2,
  cos2,
  sinh2,
  cosh2,
  tan2,
  tanh2,
  log2,
  root2,
  sqrt4,
  roots2,
  rootsOfUnity2,
  pow2,
  arg2,
  argument2,
  exactTurn2,
  polar2,
  fromPolar2,
  asin2,
  acos2,
  atanh2,
  atan2,
  asinh2,
  acosh2,
  winding2,
  continueAlong2,
  refined2,
  CTM2,
  taylorModel2,
  asFunction,
  parseFormula,
  Contour2,
  contourIntegral2,
  _integrateMany,
  residueSum2,
  argumentPrinciple2,
  zeros3,
  countZeros2,
  rgamma2,
  gamma3,
  logGamma2,
  zetaTimesSMinus12,
  zeta2,
  zetaZeros2
} from "./chunk-sywcxrg6.js";
import {
  ComplexError2,
  refuse3,
  ZERO2,
  ONE2,
  TWO2,
  Q2,
  Complex2,
  complex2,
  CQ2
} from "./chunk-zd1zpm40.js";
import {
  tidy2
} from "./chunk-e064wt9f.js";
import {
  constants2,
  num2,
  v2,
  op2,
  call2,
  parse3,
  format2,
  simplify3,
  derivative2,
  field2
} from "./chunk-jd3f32ev.js";

// ../shelf/complex/src/mobius.js
var infinity = Object.freeze({
  infinity: true,
  toString: () => "∞",
  toJSON: () => "infinity"
});
var isInfinity = (z) => z === infinity || z === "infinity" || z === Infinity;
var C = (z) => isInfinity(z) ? infinity : Complex2.from(z);
var czero = Complex2.ZERO;
var cone = Complex2.ONE;
var isZ = (z) => z.isZero();
var eqPt = (z, w) => z === infinity || w === infinity ? z === w : z.equals(w);

class Mobius {
  constructor(a, b, c, d) {
    [this.a, this.b, this.c, this.d] = [a, b, c, d].map((x) => Complex2.from(x));
    if (isZ(this.det))
      refuse3("degenerate", "ad − bc = 0, so this is not a Möbius map (it is constant)");
    Object.freeze(this);
  }
  get det() {
    return this.a.mul(this.d).sub(this.b.mul(this.c));
  }
  get matrix() {
    return [[this.a, this.b], [this.c, this.d]];
  }
  apply(z) {
    const { a, b, c, d } = this;
    if (isInfinity(z))
      return isZ(c) ? infinity : a.div(c);
    const w = Complex2.from(z);
    const den = c.mul(w).add(d);
    if (isZ(den))
      return infinity;
    return a.mul(w).add(b).div(den);
  }
  compose(o) {
    const [[a, b], [c, d]] = this.matrix;
    const [[e, f], [g, h]] = o.matrix;
    return new Mobius(a.mul(e).add(b.mul(g)), a.mul(f).add(b.mul(h)), c.mul(e).add(d.mul(g)), c.mul(f).add(d.mul(h)));
  }
  inverse() {
    return new Mobius(this.d, this.b.neg(), this.c.neg(), this.a);
  }
  equals(o) {
    const P = this.matrix.flat();
    const R = o.matrix.flat();
    for (let i = 0;i < 4; i++)
      for (let j = i + 1;j < 4; j++)
        if (!P[i].mul(R[j]).sub(P[j].mul(R[i])).isZero())
          return false;
    return true;
  }
  get traceSquared() {
    const t = this.a.add(this.d);
    return t.mul(t).div(this.det);
  }
  get isIdentity() {
    return this.equals(new Mobius(1, 0, 0, 1));
  }
  classify() {
    if (this.isIdentity)
      return "identity";
    const tau = this.traceSquared;
    if (!tau.im.equals(ZERO2))
      return "loxodromic";
    const t = tau.re;
    if (t.equals(new Rational(4n)))
      return "parabolic";
    if (t.compareTo(ZERO2) >= 0 && t.compareTo(new Rational(4n)) < 0)
      return "elliptic";
    if (t.compareTo(new Rational(4n)) > 0)
      return "hyperbolic";
    return "loxodromic";
  }
  fixedPoints({ bits = 64 } = {}) {
    const { a, b, c, d } = this;
    if (this.isIdentity)
      return Object.freeze({ exact: true, points: "every point" });
    if (isZ(c)) {
      if (a.equals(d))
        return Object.freeze({ exact: true, points: [infinity] });
      return Object.freeze({ exact: true, points: [b.div(d.sub(a)), infinity] });
    }
    const amd = a.sub(d);
    const disc = amd.mul(amd).add(Complex2.from(4).mul(b).mul(c));
    const two_c = c.mul(Complex2.from(2));
    if (disc.isZero())
      return Object.freeze({ exact: true, points: [amd.div(two_c)] });
    const w = disc.exactSqrt();
    if (w)
      return Object.freeze({ exact: true, points: [amd.add(w[0]).div(two_c), amd.sub(w[0]).div(two_c)] });
    const root = sqrt4(disc, { bits });
    const s = root.value ?? root.candidates[0].value;
    const A = Rect2.from(amd);
    const D = Rect2.from(two_c);
    return Object.freeze({ exact: false, points: [A.add(s).div(D), A.sub(s).div(D)] });
  }
  get isSphereRotation() {
    const { a, b, c, d } = this;
    return a.norm().add(b.norm()).equals(c.norm().add(d.norm())) && a.mul(c.conj()).add(b.mul(d.conj())).isZero();
  }
  applyFloat([x, y]) {
    const [a, b, c, d] = [this.a, this.b, this.c, this.d].map((z) => z.toNumbers());
    const nr = a[0] * x - a[1] * y + b[0];
    const ni = a[0] * y + a[1] * x + b[1];
    const dr = c[0] * x - c[1] * y + d[0];
    const di = c[0] * y + c[1] * x + d[1];
    const m = dr * dr + di * di;
    if (m === 0)
      return null;
    return [(nr * dr + ni * di) / m, (ni * dr - nr * di) / m];
  }
  toString() {
    const p = (z) => z.re.equals(ZERO2) || z.im.equals(ZERO2) ? String(z) : `(${z})`;
    const term = (k, c) => isZ(k) ? null : k.equals(cone) ? "z" : `${p(k)}z`;
    const side = (k, c) => [term(k), isZ(c) ? null : p(c)].filter(Boolean).join(" + ") || "0";
    return `z ↦ (${side(this.a, this.b)})/(${side(this.c, this.d)})`.replace(/\+ -/g, "− ");
  }
}
var mobius = (a, b, c, d) => new Mobius(a, b, c, d);
function toStandard(z1, z2, z3) {
  const [p, q, r] = [z1, z2, z3].map(C);
  if (eqPt(p, q) || eqPt(q, r) || eqPt(p, r))
    refuse3("degenerate", "the three points must be distinct");
  if (p === infinity)
    return new Mobius(czero, q.sub(r), cone, r.neg());
  if (q === infinity)
    return new Mobius(cone, p.neg(), cone, r.neg());
  if (r === infinity)
    return new Mobius(cone, p.neg(), czero, q.sub(p));
  return new Mobius(q.sub(r), p.neg().mul(q.sub(r)), q.sub(p), r.neg().mul(q.sub(p)));
}
function mobiusFrom(from, to) {
  if (from.length !== 3 || to.length !== 3)
    refuse3("bad-argument", "give three points and their three images");
  return toStandard(...to).inverse().compose(toStandard(...from));
}
function crossRatio(z1, z2, z3, z4) {
  return toStandard(z3, z2, z4).apply(C(z1));
}
function concyclic(z1, z2, z3, z4) {
  const r = crossRatio(z1, z2, z3, z4);
  return r === infinity || r.im.equals(ZERO2);
}

class GCircle {
  constructor(A, B, C) {
    this.A = Complex2.from(A).re;
    this.B = Complex2.from(B);
    this.C = Complex2.from(C).re;
    if (!Complex2.from(A).im.equals(ZERO2) || !Complex2.from(C).im.equals(ZERO2))
      refuse3("bad-argument", "A and C are real");
    if (this.radius2 !== null && this.radius2.compareTo(ZERO2) <= 0)
      refuse3("degenerate", "this circle has no real points (radius² ≤ 0)");
    if (this.A.equals(ZERO2) && this.B.isZero())
      refuse3("degenerate", "not a circle or a line");
    Object.freeze(this);
  }
  get isLine() {
    return this.A.equals(ZERO2);
  }
  get center() {
    return this.isLine ? null : this.B.neg().scale(ONE2.divide(this.A));
  }
  get radius2() {
    if (this.A.equals(ZERO2))
      return null;
    return this.B.norm().subtract(this.A.multiply(this.C)).divide(this.A.multiply(this.A));
  }
  value(z) {
    if (isInfinity(z))
      return this.A;
    const w = Complex2.from(z);
    return this.A.multiply(w.norm()).add(TWO2.multiply(this.B.conj().mul(w).re)).add(this.C);
  }
  contains(z) {
    return this.value(z).equals(ZERO2);
  }
  equals(o) {
    const P = [this.A, this.B.re, this.B.im, this.C];
    const R = [o.A, o.B.re, o.B.im, o.C];
    for (let i = 0;i < 4; i++)
      for (let j = i + 1;j < 4; j++)
        if (!P[i].multiply(R[j]).equals(P[j].multiply(R[i])))
          return false;
    return true;
  }
  map(T) {
    const [[p, q], [r, s]] = T.inverse().matrix;
    const H = [[Complex2.from(this.A), this.B], [this.B.conj(), Complex2.from(this.C)]];
    const M = [[p, q], [r, s]];
    const Ms = [[p.conj(), r.conj()], [q.conj(), s.conj()]];
    const mul = (X, Y) => [[X[0][0].mul(Y[0][0]).add(X[0][1].mul(Y[1][0])), X[0][0].mul(Y[0][1]).add(X[0][1].mul(Y[1][1]))], [X[1][0].mul(Y[0][0]).add(X[1][1].mul(Y[1][0])), X[1][0].mul(Y[0][1]).add(X[1][1].mul(Y[1][1]))]];
    const K = mul(Ms, mul(H, M));
    return new GCircle(K[0][0].re, K[0][1], K[1][1].re);
  }
  toString() {
    if (this.isLine) {
      const terms = [[TWO2.multiply(this.B.re), "x"], [TWO2.multiply(this.B.im), "y"], [this.C, ""]].filter(([c]) => !c.equals(ZERO2));
      const text = terms.map(([c, v], i) => {
        const neg = c.compareTo(ZERO2) < 0;
        const m = neg ? c.negate() : c;
        const coef = v && m.equals(ONE2) ? "" : String(m);
        return `${i ? neg ? " − " : " + " : neg ? "−" : ""}${coef}${v}`;
      }).join("");
      return `the line ${text} = 0`;
    }
    const c = this.center;
    return `the circle ${c.isZero() ? "|z|" : `|z − (${c})|`}² = ${this.radius2}`;
  }
}
function circle(center, radius2) {
  const c = Complex2.from(center);
  const r2 = Complex2.from(radius2).re;
  return new GCircle(ONE2, c.neg(), c.norm().subtract(r2));
}
function circleThrough(z1, z2, z3) {
  const pts = [z1, z2, z3].map(C).filter((z) => z !== infinity);
  if (pts.length < 2)
    refuse3("degenerate", "give at least two finite points");
  if (pts.length === 2)
    return lineThrough(pts[0], pts[1]);
  const [a, b, c] = pts;
  const cross = b.sub(a).conj().mul(c.sub(a)).im;
  if (cross.equals(ZERO2))
    return lineThrough(a, b);
  const rows = [a, b, c].map((z) => [TWO2.multiply(z.re), TWO2.multiply(z.im), ONE2, z.norm().negate()]);
  const sol = solve3(rows);
  return new GCircle(ONE2, new Complex2(sol[0], sol[1]), sol[2]);
}
function lineThrough(z1, z2) {
  const a = Complex2.from(z1);
  const b = Complex2.from(z2);
  if (a.equals(b))
    refuse3("degenerate", "the two points are the same");
  const B = Complex2.I.mul(b.sub(a));
  const C2 = TWO2.multiply(B.conj().mul(a).re).negate();
  return new GCircle(ZERO2, B, C2);
}
function solve3(rows) {
  const A = rows.map((r) => [...r]);
  for (let c = 0;c < 3; c++) {
    const p = A.findIndex((r, i) => i >= c && !r[c].equals(ZERO2));
    [A[c], A[p]] = [A[p], A[c]];
    const pv = A[c][c];
    A[c] = A[c].map((x) => x.divide(pv));
    for (let i = 0;i < 3; i++)
      if (i !== c && !A[i][c].equals(ZERO2)) {
        const f = A[i][c];
        A[i] = A[i].map((x, j) => x.subtract(f.multiply(A[c][j])));
      }
  }
  return A.map((r) => r[3]);
}
function toSphere(z) {
  if (isInfinity(z))
    return [ZERO2, ZERO2, ONE2];
  const w = Complex2.from(z);
  const n = w.norm();
  const den = n.add(ONE2);
  return [TWO2.multiply(w.re).divide(den), TWO2.multiply(w.im).divide(den), n.subtract(ONE2).divide(den)];
}
function fromSphere([X, Y, Z]) {
  const [x, y, z] = [X, Y, Z].map((t) => Complex2.from(t).re);
  if (!x.multiply(x).add(y.multiply(y)).add(z.multiply(z)).equals(ONE2))
    refuse3("bad-argument", "the point is not on the unit sphere");
  if (z.equals(ONE2))
    return infinity;
  return new Complex2(x, y).scale(ONE2.divide(ONE2.subtract(z)));
}
function chordal2(z, w) {
  const [P, R] = [z, w].map(toSphere);
  return P.reduce((s, x, i) => s.add(x.subtract(R[i]).multiply(x.subtract(R[i]))), ZERO2);
}
var cayley = () => new Mobius(1, Complex2.I.neg(), 1, Complex2.I);
function discAutomorphism(a, u = 1) {
  const A = Complex2.from(a);
  const U = Complex2.from(u);
  if (A.norm().compareTo(ONE2) >= 0)
    refuse3("bad-argument", "a must be inside the unit disc");
  if (!U.norm().equals(ONE2))
    refuse3("bad-argument", "u must have modulus 1 exactly");
  return new Mobius(U, U.mul(A).neg(), A.conj().neg(), cone);
}
function halfPlaneToDisc(z0) {
  const z = Complex2.from(z0);
  if (z.im.compareTo(ZERO2) <= 0)
    refuse3("bad-argument", "z₀ must be in the upper half-plane");
  return new Mobius(cone, z.neg(), cone, z.conj().neg());
}
function joukowski(z) {
  const w = Complex2.from(z);
  if (w.isZero())
    return infinity;
  return w.add(w.inv()).scale(new Rational(1n, 2n));
}
var regions = Object.freeze({
  disc: (z) => !isInfinity(z) && Complex2.from(z).norm().compareTo(ONE2) < 0,
  upperHalfPlane: (z) => !isInfinity(z) && Complex2.from(z).im.compareTo(ZERO2) > 0,
  rightHalfPlane: (z) => !isInfinity(z) && Complex2.from(z).re.compareTo(ZERO2) > 0,
  firstQuadrant: (z) => !isInfinity(z) && Complex2.from(z).re.compareTo(ZERO2) > 0 && Complex2.from(z).im.compareTo(ZERO2) > 0
});
function gridImage(T, { re = [-2, 2], im = [-2, 2], step = "1/2" } = {}) {
  const st = Complex2.from(step).re;
  const out = [];
  const range = ([lo, hi]) => {
    const vals = [];
    for (let x = Complex2.from(lo).re;x.compareTo(Complex2.from(hi).re) <= 0; x = x.add(st))
      vals.push(x);
    if (vals.length > 400)
      refuse3("too-large", "too many grid lines");
    return vals;
  };
  for (const x of range(re))
    out.push({ from: `re = ${x}`, image: lineThrough(new Complex2(x, ZERO2), new Complex2(x, ONE2)).map(T) });
  for (const y of range(im))
    out.push({ from: `im = ${y}`, image: lineThrough(new Complex2(ZERO2, y), new Complex2(ONE2, y)).map(T) });
  return Object.freeze({ kind: "exact", lines: out });
}
function sampleGrid(f, { re = [-2, 2], im = [-2, 2], width = 64, height = 64 } = {}) {
  const g = f instanceof Mobius ? (p) => f.applyFloat(p) : f;
  const [x0, x1] = re.map(Number);
  const [y0, y1] = im.map(Number);
  const values = new Float64Array(2 * width * height);
  for (let j = 0;j < height; j++)
    for (let i = 0;i < width; i++) {
      const p = [x0 + (i + 0.5) * (x1 - x0) / width, y0 + (j + 0.5) * (y1 - y0) / height];
      const v = g(p);
      const k = 2 * (j * width + i);
      values[k] = v ? v[0] : NaN;
      values[k + 1] = v ? v[1] : NaN;
    }
  return Object.freeze({ kind: "estimated", width, height, re: [x0, x1], im: [y0, y1], values });
}

// ../shelf/complex/src/residues.js
var ONE_AST = num2(1);
var isNum = (n, k) => n.type === "num" && n.value.equals(new Rational(BigInt(k)));
var isOne = (n) => isNum(n, 1);
var same = (a, b) => format2(a) === format2(b);
var mulA = (a, b) => isOne(a) ? b : isOne(b) ? a : op2("*", a, b);
var powA = (a, k) => k === 0 || isOne(a) ? ONE_AST : k === 1 ? a : op2("^", a, num2(k));
var wholeExponent = (e) => {
  if (e.type === "num" && e.value.denominator === 1n)
    return Number(e.value.numerator);
  if (e.type === "op" && e.op === "neg" && e.args[0].type === "num" && e.args[0].value.denominator === 1n)
    return -Number(e.args[0].value.numerator);
  return null;
};
var ENTIRE = new Set(["exp", "sin", "cos", "sinh", "cosh", "rgamma", "zeta1"]);
var BRANCHED = new Set(["log", "ln", "sqrt", "lgamma"]);
function fraction(node, info) {
  switch (node.type) {
    case "num":
    case "const":
    case "var":
      return { n: node, d: ONE_AST };
    case "op": {
      if (node.op === "neg") {
        const a = fraction(node.args[0], info);
        return { n: op2("neg", a.n), d: a.d };
      }
      if (node.op === "^") {
        const k = wholeExponent(node.args[1]);
        if (k !== null) {
          const a = fraction(node.args[0], info);
          return k >= 0 ? { n: powA(a.n, k), d: powA(a.d, k) } : { n: powA(a.d, -k), d: powA(a.n, -k) };
        }
        if (node.args[0].type === "const" && node.args[0].name === "e")
          return fraction(call2("exp", node.args[1]), info);
        const [b, e] = [fraction(node.args[0], info), fraction(node.args[1], info)];
        info.branch.push(b.n);
        if (!isOne(b.d))
          info.branch.push(b.d);
        if (!isOne(e.d))
          info.essential.push(e.d);
        return { n: node, d: ONE_AST };
      }
      const [a, b] = node.args.map((x) => fraction(x, info));
      switch (node.op) {
        case "+":
        case "-":
          if (same(a.d, b.d))
            return { n: op2(node.op, a.n, b.n), d: a.d };
          return { n: op2(node.op, mulA(a.n, b.d), mulA(b.n, a.d)), d: mulA(a.d, b.d) };
        case "*":
          return { n: mulA(a.n, b.n), d: mulA(a.d, b.d) };
        case "/":
          return { n: mulA(a.n, b.d), d: mulA(a.d, b.n) };
      }
      return refuse3("unsupported", `operator ${node.op}`);
    }
    case "call": {
      const u = node.args[0];
      if (node.name === "tan")
        return fraction(op2("/", call2("sin", u), call2("cos", u)), info);
      if (node.name === "tanh")
        return fraction(op2("/", call2("sinh", u), call2("cosh", u)), info);
      const a = fraction(u, info);
      if (node.name === "gamma" || node.name === "zeta") {
        if (!isOne(a.d))
          info.essential.push(a.d);
        return node.name === "gamma" ? { n: ONE_AST, d: call2("rgamma", u) } : { n: call2("zeta1", u), d: op2("-", u, num2(1)) };
      }
      if (ENTIRE.has(node.name)) {
        if (!isOne(a.d))
          info.essential.push(a.d);
        return { n: node, d: ONE_AST };
      }
      if (BRANCHED.has(node.name)) {
        info.branch.push(a.n);
        if (!isOne(a.d))
          info.branch.push(a.d);
        return { n: node, d: ONE_AST };
      }
      return refuse3("unsupported", `${node.name} is not available here; the functions are exp, log, sqrt, sin, cos, tan, sinh, cosh, tanh, gamma, zeta`);
    }
  }
  return refuse3("unsupported", `cannot read a ${node.type} node`);
}
var astOf = (f, what) => {
  if (typeof f === "string")
    return parseFormula(f);
  if (f && typeof f.type === "string")
    return f;
  return refuse3("bad-argument", `${what} needs the formula as text: a JavaScript function cannot be taken apart into numerator and denominator`);
};
var rename = (node, from, to) => {
  if (node.type === "var")
    return node.name === from ? v2(to) : node;
  if (node.args)
    return { ...node, args: node.args.map((a) => rename(a, from, to)) };
  return node;
};
var names = (node, out = new Set) => {
  if (node.type === "var")
    out.add(node.name);
  if (node.args)
    node.args.forEach((a) => names(a, out));
  return out;
};
var C0 = Complex2.ZERO;
var ptrim = (a) => {
  while (a.length && a[a.length - 1].isZero())
    a.pop();
  return a;
};
var padd = (a, b, sign = 1) => ptrim(Array.from({ length: Math.max(a.length, b.length) }, (_, k) => (a[k] ?? C0)[sign > 0 ? "add" : "sub"](b[k] ?? C0)));
function pmul(a, b) {
  if (!a.length || !b.length)
    return [];
  const out = new Array(a.length + b.length - 1).fill(C0);
  a.forEach((x, i) => b.forEach((y, j) => out[i + j] = out[i + j].add(x.mul(y))));
  return ptrim(out);
}
function pdivmod(a, b) {
  const r = a.slice();
  const q = new Array(Math.max(0, a.length - b.length + 1)).fill(C0);
  const lead = b[b.length - 1];
  for (let k = r.length - b.length;k >= 0; k--) {
    const c = r[k + b.length - 1].div(lead);
    q[k] = c;
    for (let j = 0;j < b.length; j++)
      r[k + j] = r[k + j].sub(c.mul(b[j]));
  }
  return { q: ptrim(q), r: ptrim(r) };
}
function pgcd(a, b) {
  while (b.length)
    [a, b] = [b, pdivmod(a, b).r];
  return a.map((c) => c.div(a[a.length - 1]));
}
var pderiv = (a) => ptrim(a.slice(1).map((c, k) => c.scale(new Rational(BigInt(k + 1)))));
var pevalOn = (a, z) => {
  let s = null;
  for (let k = a.length - 1;k >= 0; k--)
    s = s === null ? z.mul(0).add(a[k]) : s.mul(z).add(a[k]);
  return s ?? z.mul(0);
};
var pevalRect = (a, r) => a.reduceRight((s, c) => s.mul(r).add(c), Rect2.from(C0));
function ptext(a, x = "z") {
  if (!a.length)
    return "0";
  const parts = [];
  for (let k = a.length - 1;k >= 0; k--) {
    const c = a[k];
    if (c.isZero())
      continue;
    const xs = k === 0 ? "" : k === 1 ? x : `${x}^${k}`;
    let cs = c.toString();
    const compound = !c.isReal() && !c.re.equals(ZERO2);
    if (compound)
      cs = `(${cs})`;
    if (k > 0 && cs === "1")
      cs = "";
    else if (k > 0 && cs === "-1")
      cs = "-";
    parts.push(`${cs}${xs}`);
  }
  return parts.join(" + ").replace(/\+ -/g, "- ");
}
function polyOf(node) {
  switch (node.type) {
    case "num":
      return ptrim([new Complex2(node.value, ZERO2)]);
    case "var":
      return node.name === "z" ? [C0, Complex2.ONE] : node.name === "i" ? [Complex2.I] : null;
    case "op": {
      if (node.op === "^") {
        const k = wholeExponent(node.args[1]);
        const a = polyOf(node.args[0]);
        if (k === null || k < 0 || !a)
          return null;
        let out = [Complex2.ONE];
        for (let j = 0;j < k; j++)
          out = pmul(out, a);
        return out;
      }
      const args = node.args.map(polyOf);
      if (args.some((a) => a === null))
        return null;
      switch (node.op) {
        case "neg":
          return args[0].map((c) => c.neg());
        case "+":
          return padd(args[0], args[1]);
        case "-":
          return padd(args[0], args[1], -1);
        case "*":
          return pmul(args[0], args[1]);
        case "/":
          return args[1].length === 1 ? args[0].map((c) => c.div(args[1][0])) : null;
      }
    }
  }
  return null;
}
var twoPi = (bits) => {
  const pi = constants2.pi(bits);
  return I2.scale(iv(pi.low, pi.high), TWO2);
};
var over2PiI = (v, bits) => new Rect2(I2.div(v.im, twoPi(bits)), I2.neg(I2.div(v.re, twoPi(bits))));
var times2PiI = (v, bits) => new Rect2(I2.neg(I2.mul(v.im, twoPi(bits))), I2.mul(v.re, twoPi(bits)));
var grow = (r, by) => new Rect2(iv(r.re.lo.subtract(by), r.re.hi.add(by)), iv(r.im.lo.subtract(by), r.im.hi.add(by)));
function laurent(f, center, radius, opts = {}) {
  const F = asFunction(f);
  const c = Complex2.from(center);
  const r = Q2(radius);
  const [from, to] = [opts.from ?? -6, opts.to ?? 6];
  if (!Number.isInteger(from) || !Number.isInteger(to) || from > to || to - from > 200)
    throw new RangeError("from and to are whole numbers with from ≤ to, at most 200 apart");
  const bits = opts.bits ?? 96;
  const G = (z) => {
    const w = z.sub(c);
    const out = [];
    let cur = F(z);
    cur = to + 1 >= 0 ? cur.mul(w.inv().pow(to + 1)) : cur.mul(w.pow(-(to + 1)));
    for (let n = to;n >= from; n--) {
      out.push(cur);
      if (n > from)
        cur = cur.mul(w);
    }
    return out.reverse();
  };
  const values = _integrateMany(G, Contour2.circle(c, r), opts).map((v) => over2PiI(v, bits).round(bits));
  return Object.freeze({
    center: c,
    radius: r,
    from,
    to,
    coefficients: Object.freeze(values),
    coefficient(n) {
      if (!Number.isInteger(n) || n < from || n > to)
        throw new RangeError(`the coefficients computed are a_${from} … a_${to}`);
      return values[n - from];
    },
    get principalPart() {
      return values.map((value, k) => ({ n: k + from, value, nonzero: !value.containsZero() })).filter((t) => t.n < 0);
    },
    toString(digits = 8) {
      return values.map((v, k) => `a_${k + from} = ${v.toString(digits)}`).join(`
`);
    }
  });
}
function residue(f, point, opts = {}) {
  const at = point instanceof Rect2 || point instanceof Disc2 ? Disc2.from(point) : new Disc2(Complex2.from(point));
  const r = Q2(opts.radius ?? new Rational(1n, 4n));
  if (r.numerator <= 0n)
    throw new RangeError("the radius must be positive");
  const big = Contour2.circle(at.center, r);
  if (typeof f === "string" || f && typeof f.type === "string") {
    const { d } = fraction(astOf(f), { essential: [], branch: [] });
    if (!isOne(d)) {
      let small = r.divide(new Rational(65536n));
      if (small.compareTo(at.radius.multiply(TWO2)) < 0)
        small = at.radius.multiply(TWO2);
      if (small.compareTo(r) >= 0)
        refuse3("bad-argument", "the radius is smaller than the enclosure of the point");
      const [inBig, inSmall] = [argumentPrinciple2(d, big, opts), argumentPrinciple2(d, Contour2.circle(at.center, small), opts)];
      if (inBig !== inSmall)
        refuse3("bad-argument", `another singularity lies within ${r} of the point: use a smaller radius`);
    }
  }
  return residueSum2(f, big, opts);
}
function singularities(f, region, opts = {}) {
  const ast = astOf(f, "singularities");
  const R = Rect2.from(region);
  const info = { essential: [], branch: [] };
  const { n, d } = fraction(ast, info);
  const out = [];
  const unresolved = [];
  const margin = new Rational(1n, 1n << 24n);
  const explained = [];
  const scan = (node, kind, note) => {
    const z = zeros3(node, R, opts);
    for (const e of z.zeros) {
      out.push({ enclosure: e.enclosure, kind, order: null, note });
      explained.push(grow(e.enclosure, margin));
    }
    return z.unresolved;
  };
  const pending = [];
  for (const e of info.essential)
    pending.push(...scan(e, "essential", "an entire function of something with a pole here"));
  for (const b of info.branch)
    pending.push(...scan(b, "branch point", "a logarithm, root or power is taken of something that vanishes or has a pole here; a branch cut leaves this point"));
  if (!isOne(d)) {
    const zd = zeros3(d, R, opts);
    pending.push(...zd.unresolved);
    for (const e of zd.zeros) {
      const box = grow(e.enclosure, margin);
      let entry;
      try {
        const frame = Contour2.rectangle(box);
        const fine = { ...opts, bits: (opts.bits ?? 96) + 26 * (e.multiplicity + 4), maxPieces: 4000 };
        const kD = argumentPrinciple2(d, frame, fine);
        let kN = 0;
        let why = "";
        try {
          kN = argumentPrinciple2(n, frame, fine);
        } catch (err) {
          if (!err.code)
            throw err;
          kN = null;
          why = err.message;
        }
        if (kN === null)
          entry = { enclosure: box, kind: "undetermined", order: null, note: `the denominator vanishes here (order ${kD}), but the numerator could not be bounded: ${why}` };
        else if (kN === 0)
          entry = { enclosure: e.enclosure, kind: "pole", order: kD, note: e.simple || kD === 1 ? "" : `poles of total order ${kD} in this box; a single pole of that order unless several lie closer together than the tolerance` };
        else if (kN >= kD)
          entry = { enclosure: box, kind: "removable", order: kN - kD, note: `numerator (${kN}) and denominator (${kD}) both vanish in this box; taken as the same point` };
        else
          entry = { enclosure: box, kind: "pole", order: kD - kN, note: `the denominator vanishes to order ${kD} and the numerator to order ${kN} in this box; taken as the same point` };
      } catch (err) {
        if (!err.code)
          throw err;
        entry = { enclosure: box, kind: "undetermined", order: null, note: err.message };
      }
      if (explained.some((x) => x.intersects(entry.enclosure)))
        continue;
      out.push({ ...entry, boundary: e.boundary });
    }
  }
  for (const u of pending)
    if (!explained.some((x) => x.intersects(u.region)))
      unresolved.push(u);
  const key = (s) => s.enclosure.center;
  out.sort((a, b) => key(a).re.compareTo(key(b).re) || key(a).im.compareTo(key(b).im));
  return { singularities: out, complete: unresolved.length === 0, unresolved, numerator: format2(n), denominator: format2(d) };
}
function allRoots(Qp, opts) {
  const lead = Qp[Qp.length - 1];
  let B = ZERO2;
  for (const c of Qp.slice(0, -1)) {
    const m = sqrtUp(c.div(lead).norm());
    if (m.compareTo(B) > 0)
      B = m;
  }
  B = roundUp(B.add(ONE2), 12);
  const found = zeros3((z) => pevalOn(Qp, z), new Rect2(iv(B.negate(), B), iv(B.negate(), B)), { tolerance: opts.tolerance, bits: opts.bits });
  if (!found.complete || found.count !== Qp.length - 1)
    refuse3("precision", "the poles could not all be isolated");
  return found.zeros;
}
function sumResidues(P, Qp, a, select, onEdge, opts) {
  const bits = opts.bits ?? 64;
  const roots = allRoots(Qp, opts);
  const dQ = pderiv(Qp);
  const withExp = (v, z) => a ? v.mul(exp2(z.timesI().scale(a), bits + 16)) : v;
  const poles = [];
  let sum = Rect2.from(C0);
  for (const root of roots) {
    const take = select(root.enclosure);
    if (take === null)
      refuse3("pole", onEdge(root.enclosure));
    let res = null;
    if (take && root.simple) {
      const E = root.enclosure;
      res = withExp(pevalRect(P, E), E).div(pevalRect(dQ, E));
    } else if (take) {
      const c = root.enclosure.center;
      const [x, y] = c.toNumbers();
      let rho = 1;
      for (const o of roots) {
        if (o === root)
          continue;
        const [u, w] = o.enclosure.center.toNumbers();
        rho = Math.min(rho, Math.hypot(u - x, w - y) / 2);
      }
      const radius = new Rational(BigInt(Math.floor(rho * 2 ** 30)), 1n << 30n);
      const ia = a ? new Complex2(ZERO2, a) : null;
      const G = (z) => {
        const q = pevalOn(P, z).div(pevalOn(Qp, z));
        return ia ? q.mul(exp2(z.mul(ia))) : q;
      };
      res = residueSum2(G, Contour2.circle(new Complex2(roundUp(c.re, 40), roundUp(c.im, 40)), radius), { order: 16, bits: 128, tolerance: new Rational(1n, 1n << BigInt(bits)) });
    }
    if (res)
      sum = sum.add(res);
    poles.push({ enclosure: root.enclosure, order: root.multiplicity, taken: Boolean(take), residue: res && res.round(bits + 8) });
  }
  return { poles, sum };
}
var realCoefficients = (p) => p.every((c) => c.isReal());
var rationalFunction = (ast, what) => {
  const { n, d } = fraction(ast, { essential: [], branch: [] });
  let [P, Qp] = [polyOf(n), polyOf(d)];
  if (!P || !Qp || !Qp.length)
    refuse3("unsupported", `${what} needs a quotient of polynomials with exact coefficients`);
  const g = pgcd(P.slice(), Qp.slice());
  if (g.length > 1)
    [P, Qp] = [pdivmod(P, g).q, pdivmod(Qp, g).q];
  return { P, Qp };
};
var show = (r, digits = 12) => r.toString(digits);
var poleLines = (poles) => poles.filter((p) => p.taken).map((p) => `at ${show(p.enclosure, 10)}${p.order > 1 ? ` (order ${p.order})` : ""}: residue ${show(p.residue, 10)}`);
function realLineIntegral(f, opts = {}) {
  let ast = astOf(f, "realLineIntegral");
  const used = names(ast);
  const x = opts.variable ?? (used.has("x") ? "x" : "z");
  if (x !== "z") {
    if (used.has("z"))
      refuse3("bad-argument", `the formula uses both ${x} and z`);
    ast = rename(ast, x, "z");
  }
  const { P, Qp } = rationalFunction(ast, "realLineIntegral");
  const a = opts.fourier === undefined ? null : Q2(opts.fourier);
  const fourier = a !== null && a.numerator !== 0n;
  const ia = fourier ? a.equals(ONE2) ? "i" : a.equals(ONE2.negate()) ? "-i" : `${a}i` : "";
  const bits = opts.bits ?? 64;
  const steps = [];
  const [dp, dq] = [P.length - 1, Qp.length - 1];
  steps.push({ title: "The integrand", detail: `f(${x}) = (${ptext(P, x)}) / (${ptext(Qp, x)})${fourier ? `, times e^(${ia}${x})` : ""}, in lowest terms` });
  if (!P.length)
    return Object.freeze({ value: Rect2.from(C0), real: iv(ZERO2, ZERO2), poles: [], steps });
  const need = fourier ? 1 : 2;
  if (dq - dp < need)
    refuse3("bad-argument", `the integral does not converge: the denominator's degree (${dq}) must exceed the numerator's (${dp}) by at least ${need}`);
  steps.push({
    title: "Why the arc can be dropped",
    detail: fourier ? `deg Q − deg P = ${dq - dp} ≥ 1, so f → 0 at infinity and by Jordan's lemma the integral of f(z)e^(${ia}z) over the large semicircle in the ${a.numerator > 0n ? "upper" : "lower"} half-plane tends to 0${dq - dp === 1 ? " (the real integral converges only as a limit of symmetric ranges)" : ""}` : `deg Q − deg P = ${dq - dp} ≥ 2, so |f(z)| ≤ C/|z|² and the integral over the semicircle of radius R is at most πC/R, which tends to 0`
  });
  const upper = !fourier || a.numerator > 0n;
  const select = (E) => E.im.lo.numerator > 0n ? upper : E.im.hi.numerator < 0n ? !upper : null;
  const { poles, sum } = sumResidues(P, Qp, fourier ? a : null, select, (E) => `a pole lies on the real axis, or too close to it to tell, near ${show(E, 8)}: the integral does not exist as it stands`, opts);
  steps.push({ title: `The poles in the ${upper ? "upper" : "lower"} half-plane`, detail: poleLines(poles).join("; ") || "none" });
  let value = times2PiI(sum, bits + 16);
  if (!upper)
    value = value.neg();
  value = value.round(bits);
  steps.push({ title: "The residue theorem", detail: `the integral is ${upper ? "" : "−"}2πi × (the sum of those residues) = ${show(value)}` });
  const out = { value, poles, steps };
  if (realCoefficients(P) && realCoefficients(Qp)) {
    if (fourier)
      Object.assign(out, { cos: value.re, sin: value.im });
    else
      out.real = value.re;
    steps.push({ title: "Real and imaginary parts", detail: fourier ? `f is real on the real axis, so ∫ f(${x}) cos(${a.equals(ONE2) ? "" : a}${x}) d${x} is the real part and ∫ f(${x}) sin(${a.equals(ONE2) ? "" : a}${x}) d${x} the imaginary part` : "f is real on the real axis, so the integral is the real part; the imaginary part encloses 0" });
  }
  return Object.freeze(out);
}
function trigIntegral(f, opts = {}) {
  const ast = astOf(f, "trigIntegral");
  const used = names(ast);
  const t = opts.variable ?? ["t", "theta", "x"].find((name) => used.has(name)) ?? "t";
  const bits = opts.bits ?? 64;
  const Z = v2("z");
  const multiple = (u) => {
    if (u.type === "var" && u.name === t)
      return 1;
    if (u.type === "op" && u.op === "neg") {
      const k = multiple(u.args[0]);
      return k === null ? null : -k;
    }
    if (u.type === "op" && u.op === "*") {
      const [p, q] = u.args;
      const k = wholeExponent(p) !== null && q.type === "var" && q.name === t ? wholeExponent(p) : wholeExponent(q) !== null && p.type === "var" && p.name === t ? wholeExponent(q) : null;
      return k;
    }
    return null;
  };
  const zk = (k) => op2("^", Z, num2(k));
  const swap = (node) => {
    if (node.type === "var" && node.name !== "i")
      return refuse3("bad-argument", `${node.name} appears outside cos and sin: the integrand must be built from cos(${t}) and sin(${t})`);
    if (node.type === "call" && ["cos", "sin", "tan"].includes(node.name)) {
      const k = multiple(node.args[0]);
      if (k === null)
        return refuse3("bad-argument", `${node.name} must be of ${t} or a whole multiple of it`);
      const c = op2("/", op2("+", zk(k), zk(-k)), num2(2));
      const s = op2("/", op2("-", zk(k), zk(-k)), op2("*", num2(2), v2("i")));
      return node.name === "cos" ? c : node.name === "sin" ? s : op2("/", s, c);
    }
    if (node.type === "call")
      return refuse3("unsupported", `${node.name} is not available here: only cos, sin and tan`);
    if (node.args)
      return { ...node, args: node.args.map(swap) };
    return node;
  };
  const g = op2("/", swap(ast), op2("*", v2("i"), Z));
  const { P, Qp } = rationalFunction(g, "trigIntegral");
  const steps = [
    { title: "Substitute z = e^(it)", detail: `cos t = (z + 1/z)/2, sin t = (z − 1/z)/(2i), dt = dz/(iz): the integral is ∮ g(z) dz round the unit circle with g(z) = (${ptext(P)}) / (${ptext(Qp)})` }
  ];
  const select = (E) => {
    const n = E.normRange();
    return n.hi.compareTo(ONE2) < 0 ? true : n.lo.compareTo(ONE2) > 0 ? false : null;
  };
  const { poles, sum } = sumResidues(P, Qp, null, select, (E) => `a pole lies on the unit circle, or too close to it to tell, near ${show(E, 8)}: the integrand is unbounded on [0, 2π]`, opts);
  steps.push({ title: "The poles inside the unit circle", detail: poleLines(poles).join("; ") || "none" });
  const value = times2PiI(sum, bits + 16).round(bits);
  steps.push({ title: "The residue theorem", detail: `the integral is 2πi × (the sum of those residues) = ${show(value)}` });
  return Object.freeze({ value, real: value.re, poles, steps });
}

// ../shelf/complex/src/cauchy-riemann.js
var SAMPLES = ["1/3", "1/2", "2/3", "1", "3/2", "2", "-1/2", "-1", "-3/2", "5/7"];
var isZero = (ast) => ast.type === "num" && ast.value.numerator === 0n;
function residual(text, [x, y]) {
  if (text === "0")
    return null;
  const F = field2(text, [x, y]);
  for (const a of SAMPLES) {
    for (const b of SAMPLES) {
      try {
        const v = F.value([a, b], { digits: 10 }).exact();
        if (v.low.greaterThan(new Rational(0)) || v.high.lessThan(new Rational(0)))
          return { point: [a, b], value: v };
      } catch {}
    }
  }
  return;
}
function cauchyRiemann(u, v, { variables = ["x", "y"] } = {}) {
  if (!Array.isArray(variables) || variables.length !== 2)
    refuse3("bad-argument", 'give two variable names, such as ["x", "y"]');
  const [x, y] = variables;
  const U = parse3(String(u));
  const V = parse3(String(v));
  const d = (ast, name) => simplify3(derivative2(ast, name));
  const ux = d(U, x), uy = d(U, y), vx = d(V, x), vy = d(V, y);
  const normal = (text) => {
    const s = simplify3(parse3(text));
    try {
      return tidy2(s);
    } catch {
      return s;
    }
  };
  const r1 = normal(`(${format2(ux)}) - (${format2(vy)})`);
  const r2 = normal(`(${format2(uy)}) + (${format2(vx)})`);
  const out = {
    ux: format2(ux),
    uy: format2(uy),
    vx: format2(vx),
    vy: format2(vy),
    residuals: [format2(r1), format2(r2)]
  };
  if (isZero(r1) && isZero(r2)) {
    return { holds: true, reason: `u_${x} = v_${y} = ${out.ux} and u_${y} = −v_${x} = ${out.uy} identically`, ...out, derivative: `${format2(normal(out.ux))} + i·(${format2(normal(out.vx))})`, derivativeParts: [format2(normal(out.ux)), format2(normal(out.vx))] };
  }
  for (const [i, r] of [[0, r1], [1, r2]]) {
    if (isZero(r))
      continue;
    const w = residual(format2(r), variables);
    if (w) {
      const eq = i === 0 ? `u_${x} − v_${y}` : `u_${y} + v_${x}`;
      return { holds: false, reason: `${eq} = ${format2(r)}, which is not 0 at (${x}, ${y}) = (${w.point.join(", ")})`, ...out, derivative: null, witness: { equation: eq, point: w.point, value: w.value } };
    }
  }
  return { holds: null, reason: `the residuals ${out.residuals.join(" and ")} do not simplify to 0, and no sample point showed them nonzero`, ...out, derivative: null };
}

// ../shelf/complex/src/plan.js
var plan = Object.freeze([]);
export {
  Branched2 as Branched,
  CQ2 as CQ,
  CTM2 as CTM,
  Complex2 as Complex,
  ComplexError2 as ComplexError,
  Contour2 as Contour,
  Disc2 as Disc,
  GCircle,
  Mobius,
  Rect2 as Rect,
  acos2 as acos,
  acosh2 as acosh,
  arg2 as arg,
  argument2 as argument,
  argumentPrinciple2 as argumentPrinciple,
  asin2 as asin,
  asinh2 as asinh,
  atan2 as atan,
  atanh2 as atanh,
  cauchyRiemann,
  cayley,
  chordal2,
  circle,
  circleThrough,
  complex2 as complex,
  concyclic,
  continueAlong2 as continueAlong,
  contourIntegral2 as contourIntegral,
  cos2 as cos,
  cosh2 as cosh,
  countZeros2 as countZeros,
  crossRatio,
  disc2 as disc,
  discAutomorphism,
  exactTurn2 as exactTurn,
  exp2 as exp,
  fromPolar2 as fromPolar,
  fromSphere,
  gamma3 as gamma,
  gridImage,
  halfPlaneToDisc,
  infinity,
  isInfinity,
  joukowski,
  laurent,
  lineThrough,
  log2 as log,
  logGamma2 as logGamma,
  mobius,
  mobiusFrom,
  modulus2 as modulus,
  plan,
  polar2 as polar,
  pow2 as pow,
  realLineIntegral,
  rect2 as rect,
  refined2 as refined,
  regions,
  residue,
  residueSum2 as residueSum,
  rgamma2 as rgamma,
  root2 as root,
  roots2 as roots,
  rootsOfUnity2 as rootsOfUnity,
  sampleGrid,
  sin2 as sin,
  singularities,
  sinh2 as sinh,
  sqrt4 as sqrt,
  tan2 as tan,
  tanh2 as tanh,
  taylorModel2 as taylorModel,
  toSphere,
  trigIntegral,
  winding2 as winding,
  zeros3 as zeros,
  zeta2 as zeta,
  zetaTimesSMinus12 as zetaTimesSMinus1,
  zetaZeros2 as zetaZeros
};

//# debugId=060A58426E34EC7964756E2164756E21
//# sourceMappingURL=chunk-y5hqxkz0.js.map
