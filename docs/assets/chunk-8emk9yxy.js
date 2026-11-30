import {
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  shapes2,
  path2,
  dot2,
  text2,
  figure2,
  figureSVG2,
  figureTikZ2,
  figureASCII2,
  figurePDF2,
  figurePNG2,
  framesSVG2,
  framesPNG2,
  CATEGORY2,
  drawGraph2,
  polygonsFigure2,
  solidFigure2,
  stepsFigures2
} from "./chunk-eky9dg1a.js";
import {
  surd2,
  Point2,
  Line2,
  Polygon2,
  Circle2,
  point2,
  line2,
  polygon2,
  circle2
} from "./chunk-99wa91nm.js";
import {
  presentation2,
  chainComplex2
} from "./chunk-c2frg2b8.js";
import {
  ring2,
  gcd3,
  lcm2,
  integerPrimitive2,
  factor2,
  fractions2,
  groebner2,
  ideal2
} from "./chunk-48tcs111.js";
import"./chunk-4saseq3h.js";
import"./chunk-zbx4p0p8.js";
import"./chunk-e064wt9f.js";
import {
  enclose2,
  constants2
} from "./chunk-jd3f32ev.js";
import {
  PermGroup2
} from "./chunk-m0ttyex1.js";
import {
  cosPi2,
  sinPi2
} from "./chunk-5eqgz37x.js";
import {
  isProbablePrime2,
  galoisField2
} from "./chunk-e7vct5vq.js";
import"./chunk-f4s31n8j.js";
import {
  fromRational3,
  neg3,
  add4,
  sub4,
  mul4,
  sign2,
  isZero3,
  div3,
  sqrt6,
  format3
} from "./chunk-r4mdgpy0.js";

// ../shelf/geo/src/plan.js
var plan = Object.freeze([]);
// ../shelf/geo/src/num.js
class GeoError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "GeoError";
    this.code = code;
  }
}
var refuse = (code, message) => {
  throw new GeoError(code, message);
};
var ZERO = new Rational(0n);
var ONE = new Rational(1n);
var TWO = new Rational(2n);
var Q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
var isAlg = (x) => x !== null && typeof x === "object" && !(x instanceof Rational) && ("poly" in x);
var lower = (a) => {
  const r = a.rational;
  return r ? new Rational(r[0], r[1]) : a;
};
var lift = (x) => x instanceof Rational ? fromRational3([x.numerator, x.denominator]) : x;
function num(x) {
  if (x instanceof Rational)
    return x;
  if (isAlg(x))
    return lower(x);
  if (typeof x === "bigint")
    return new Rational(x);
  if (typeof x === "number") {
    if (Number.isInteger(x))
      return new Rational(BigInt(x));
    refuse("inexact", `${x} is a floating-point number; write it as a string ("${x}") so its exact value is the one you typed`);
  }
  if (typeof x === "string") {
    const s = x.trim();
    const root = /^(-?)\s*(?:(\S+?)\s*\*\s*)?sqrt\((.+)\)(?:\s*\/\s*(\S+))?$/.exec(s);
    if (root) {
      let v = N.sqrt(num(root[3]));
      if (root[2])
        v = N.mul(num(root[2]), v);
      if (root[4])
        v = N.div(v, num(root[4]));
      return root[1] ? N.neg(v) : v;
    }
    const dec = /^(-?)(\d*)\.(\d+)$/.exec(s);
    if (dec) {
      const q = new Rational(BigInt((dec[2] || "0") + dec[3]), 10n ** BigInt(dec[3].length));
      return dec[1] ? q.negate() : q;
    }
    try {
      return new Rational(s);
    } catch {
      refuse("bad-number", `cannot read "${x}" as an exact number`);
    }
  }
  refuse("bad-number", `cannot read ${String(x)} as an exact number`);
}
var both = (a, b) => a instanceof Rational && b instanceof Rational;
var perfectSquare = (n) => {
  if (n < 0n)
    return null;
  if (n < 2n)
    return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n)
    x -= 1n;
  while ((x + 1n) * (x + 1n) <= n)
    x += 1n;
  return x * x === n ? x : null;
};
var N = {
  add: (a, b) => both(a, b) ? a.add(b) : lower(add4(lift(a), lift(b))),
  sub: (a, b) => both(a, b) ? a.subtract(b) : lower(sub4(lift(a), lift(b))),
  mul: (a, b) => both(a, b) ? a.multiply(b) : lower(mul4(lift(a), lift(b))),
  div(a, b) {
    if (N.isZero(b))
      refuse("division", "division by zero");
    return both(a, b) ? a.divide(b) : lower(div3(lift(a), lift(b)));
  },
  neg: (a) => a instanceof Rational ? a.negate() : lower(neg3(a)),
  sq: (a) => N.mul(a, a),
  sqrt(a) {
    if (N.sign(a) < 0)
      refuse("sqrt", "square root of a negative number");
    if (a instanceof Rational) {
      const n = perfectSquare(a.numerator);
      const d = perfectSquare(a.denominator);
      if (n !== null && d !== null)
        return new Rational(n, d);
    }
    return lower(sqrt6(lift(a)));
  },
  sign: (a) => a instanceof Rational ? a.numerator > 0n ? 1 : a.numerator < 0n ? -1 : 0 : sign2(a),
  isZero: (a) => a instanceof Rational ? a.numerator === 0n : isZero3(a),
  cmp: (a, b) => both(a, b) ? a.compareTo(b) : N.sign(N.sub(a, b)),
  eq: (a, b) => both(a, b) ? a.equals(b) : N.isZero(N.sub(a, b)),
  abs: (a) => N.sign(a) < 0 ? N.neg(a) : a,
  min: (a, b) => N.cmp(a, b) <= 0 ? a : b,
  max: (a, b) => N.cmp(a, b) >= 0 ? a : b,
  isRational: (a) => a instanceof Rational,
  toNumber: (a) => a.toNumber(),
  text: (a, digits = 10) => a instanceof Rational ? a.toString() : format3(a, { digits }).replace(/−/g, "-"),
  enclose: (a, bits = 64) => a instanceof Rational ? [a, a] : a.interval(bits),
  sum: (...xs) => xs.reduce(N.add),
  cosPi: (q) => lower(cosPi2(q instanceof Rational ? [q.numerator, q.denominator] : q)),
  sinPi: (q) => lower(sinPi2(q instanceof Rational ? [q.numerator, q.denominator] : q))
};
// ../shelf/geo/src/plane.js
var half = (a) => N.div(a, TWO);
var wrap = (t) => /[ +/]/.test(t) || /-/.test(t.slice(1)) ? `(${t})` : t;
function linearText(m, v, b) {
  let out;
  if (N.isZero(m))
    out = "";
  else if (N.eq(m, ONE))
    out = v;
  else if (N.eq(m, N.neg(ONE)))
    out = `-${v}`;
  else
    out = `${wrap(N.text(m))}${v}`;
  if (N.isZero(b))
    return out || "0";
  if (!out)
    return N.text(b);
  return N.sign(b) < 0 ? `${out} - ${N.text(N.neg(b))}` : `${out} + ${N.text(b)}`;
}

class Point {
  constructor(x, y) {
    this.x = num(x);
    this.y = num(y);
  }
  equals(o) {
    return N.eq(this.x, o.x) && N.eq(this.y, o.y);
  }
  plus(o) {
    return new Point(N.add(this.x, o.x), N.add(this.y, o.y));
  }
  minus(o) {
    return new Point(N.sub(this.x, o.x), N.sub(this.y, o.y));
  }
  times(k) {
    const s = num(k);
    return new Point(N.mul(this.x, s), N.mul(this.y, s));
  }
  toNumbers() {
    return [N.toNumber(this.x), N.toNumber(this.y)];
  }
  toString() {
    return `(${N.text(this.x)}, ${N.text(this.y)})`;
  }
}
function point(x, y) {
  if (x instanceof Point)
    return x;
  if (Array.isArray(x))
    return new Point(x[0], x[1]);
  return new Point(x, y);
}
var P = point;
var dot = (u, v) => (u = P(u), v = P(v), N.add(N.mul(u.x, v.x), N.mul(u.y, v.y)));
var cross = (u, v) => (u = P(u), v = P(v), N.sub(N.mul(u.x, v.y), N.mul(u.y, v.x)));

class Line {
  constructor(a, b, c) {
    this.a = num(a);
    this.b = num(b);
    this.c = num(c);
    if (N.isZero(this.a) && N.isZero(this.b))
      refuse("degenerate", "a line needs two different points");
  }
  get direction() {
    return new Point(this.b, N.neg(this.a));
  }
  at(p) {
    return N.sum(N.mul(this.a, p.x), N.mul(this.b, p.y), this.c);
  }
  contains(p) {
    return N.isZero(this.at(P(p)));
  }
  get origin() {
    const n2 = N.add(N.sq(this.a), N.sq(this.b));
    return new Point(N.neg(N.div(N.mul(this.a, this.c), n2)), N.neg(N.div(N.mul(this.b, this.c), n2)));
  }
  get slope() {
    return N.isZero(this.b) ? null : N.neg(N.div(this.a, this.b));
  }
  get intercept() {
    return N.isZero(this.b) ? null : N.neg(N.div(this.c, this.b));
  }
  toSlopeIntercept() {
    if (N.isZero(this.b))
      return `x = ${N.text(N.neg(N.div(this.c, this.a)))}`;
    return `y = ${linearText(this.slope, "x", this.intercept)}`;
  }
  toPointSlope(p = this.origin) {
    const q = P(p);
    if (!this.contains(q))
      refuse("bad-argument", `${q} is not on the line`);
    if (N.isZero(this.b))
      return `x = ${N.text(q.x)}`;
    const shift = (v, k) => N.isZero(k) ? v : N.sign(k) < 0 ? `(${v} + ${N.text(N.neg(k))})` : `(${v} - ${N.text(k)})`;
    const m = this.slope;
    const left = N.isZero(q.y) ? "y" : N.sign(q.y) < 0 ? `y + ${N.text(N.neg(q.y))}` : `y - ${N.text(q.y)}`;
    const right = N.isZero(m) ? "0" : `${N.eq(m, ONE) ? "" : N.eq(m, N.neg(ONE)) ? "-" : wrap(N.text(m))}${shift("x", q.x)}`;
    return `${left} = ${right}`;
  }
  equals(o) {
    return N.isZero(N.sub(N.mul(this.a, o.b), N.mul(this.b, o.a))) && N.isZero(N.sub(N.mul(this.a, o.c), N.mul(this.c, o.a))) && N.isZero(N.sub(N.mul(this.b, o.c), N.mul(this.c, o.b)));
  }
  toString() {
    const term = (k, v) => {
      if (N.isZero(k))
        return null;
      const neg = N.sign(k) < 0;
      const mag = N.abs(k);
      const t = N.text(mag);
      const body = v ? N.eq(mag, ONE) ? v : `${/[ +\-/]/.test(t) && !/^\d+\/\d+$/.test(t) ? `(${t})` : t}·${v}` : t;
      return [neg, body];
    };
    let k = [this.a, this.b, this.c];
    if (k.every((v) => v instanceof Rational)) {
      const g = (x, y) => y ? g(y, x % y) : x < 0n ? -x : x;
      const L = k.reduce((l, v) => l * v.denominator / g(l, v.denominator), 1n);
      const ints = k.map((v) => v.numerator * (L / v.denominator));
      const d = ints.reduce((x, y) => g(x, y), 0n) || 1n;
      k = ints.map((v) => new Rational(v / d));
    }
    if (N.sign(k.find((v) => !N.isZero(v))) < 0)
      k = k.map(N.neg);
    const parts = [term(k[0], "x"), term(k[1], "y"), term(k[2], "")].filter(Boolean);
    return `${parts.map(([neg, body], i) => (i === 0 ? neg ? "-" : "" : neg ? " - " : " + ") + body).join("")} = 0`;
  }
}
function line(p, q, c) {
  if (c !== undefined)
    return new Line(p, q, c);
  const A = P(p);
  const B = P(q);
  if (A.equals(B))
    refuse("degenerate", "a line needs two different points");
  return new Line(N.sub(A.y, B.y), N.sub(B.x, A.x), cross(A, B));
}

class Circle {
  constructor(center, radius2) {
    this.center = P(center);
    this.radius2 = num(radius2);
    if (N.sign(this.radius2) <= 0)
      refuse("degenerate", "a circle needs a positive radius");
  }
  get radius() {
    return N.sqrt(this.radius2);
  }
  power(p) {
    return N.sub(distance2(this.center, P(p)), this.radius2);
  }
  contains(p) {
    return N.isZero(this.power(p));
  }
  equals(o) {
    return this.center.equals(o.center) && N.eq(this.radius2, o.radius2);
  }
  toString() {
    return `circle, centre ${this.center}, radius ${N.text(this.radius)}`;
  }
}
function circle(center, through) {
  const c = P(center);
  if (through && typeof through === "object" && !(through instanceof Point) && !Array.isArray(through) && !(through instanceof Rational) && (("radius" in through) || ("radius2" in through))) {
    return new Circle(c, "radius2" in through ? num(through.radius2) : N.sq(num(through.radius)));
  }
  return new Circle(c, distance2(c, P(through)));
}
var distance2 = (p, q) => {
  const d = P(p).minus(P(q));
  return dot(d, d);
};
var distance = (p, q) => N.sqrt(distance2(p, q));
var midpoint = (p, q) => P(p).plus(P(q)).times(Q(1, 2));
var orientation = (p, q, r) => N.sign(cross(P(q).minus(P(p)), P(r).minus(P(p))));
var collinear = (...ps) => ps.slice(2).every((r) => orientation(ps[0], ps[1], r) === 0);
var parallel = (l, m) => N.isZero(N.sub(N.mul(l.a, m.b), N.mul(l.b, m.a)));
var perpendicular = (l, m) => N.isZero(N.add(N.mul(l.a, m.a), N.mul(l.b, m.b)));
function concurrent(l, m, n) {
  const det = N.sum(N.mul(l.a, N.sub(N.mul(m.b, n.c), N.mul(m.c, n.b))), N.neg(N.mul(l.b, N.sub(N.mul(m.a, n.c), N.mul(m.c, n.a)))), N.mul(l.c, N.sub(N.mul(m.a, n.b), N.mul(m.b, n.a))));
  return N.isZero(det);
}
function concyclic(...ps) {
  const pts = ps.map(P);
  if (pts.length < 4)
    return true;
  if (collinear(pts[0], pts[1], pts[2]))
    return collinear(...pts);
  const c = circumcircle(pts[0], pts[1], pts[2]);
  return pts.slice(3).every((p) => c.contains(p));
}
var parallelThrough = (l, p) => new Line(l.a, l.b, N.neg(N.add(N.mul(l.a, P(p).x), N.mul(l.b, P(p).y))));
var perpendicularThrough = (l, p) => new Line(l.b, N.neg(l.a), N.sub(N.mul(l.a, P(p).y), N.mul(l.b, P(p).x)));
var perpendicularBisector = (p, q) => perpendicularThrough(line(p, q), midpoint(p, q));
function foot(p, l) {
  const pt = P(p);
  const k = N.div(l.at(pt), N.add(N.sq(l.a), N.sq(l.b)));
  return new Point(N.sub(pt.x, N.mul(k, l.a)), N.sub(pt.y, N.mul(k, l.b)));
}
function angleBisector(a, v, b, { external = false } = {}) {
  const V = P(v);
  const u = P(a).minus(V);
  const w = P(b).minus(V);
  const lu = N.sqrt(dot(u, u));
  const lw = N.sqrt(dot(w, w));
  const d = external ? u.times(lw).minus(w.times(lu)) : u.times(lw).plus(w.times(lu));
  if (N.isZero(d.x) && N.isZero(d.y))
    return perpendicularThrough(line(V, V.plus(u)), V);
  return line(V, V.plus(d));
}
function circumcircle(a, b, c) {
  const [A, B, C] = [P(a), P(b), P(c)];
  if (orientation(A, B, C) === 0)
    refuse("degenerate", "three points on a line have no circle through them");
  const O = meet(perpendicularBisector(A, B), perpendicularBisector(A, C));
  return new Circle(O, distance2(O, A));
}
var byXY = (p, q) => N.cmp(p.x, q.x) || N.cmp(p.y, q.y);
function meet(f, g) {
  if (f instanceof Line && g instanceof Line) {
    const det = N.sub(N.mul(f.a, g.b), N.mul(f.b, g.a));
    if (N.isZero(det))
      return null;
    return new Point(N.div(N.sub(N.mul(f.b, g.c), N.mul(g.b, f.c)), det), N.div(N.sub(N.mul(g.a, f.c), N.mul(f.a, g.c)), det));
  }
  if (f instanceof Circle && g instanceof Line)
    return meet(g, f);
  if (f instanceof Line && g instanceof Circle) {
    const F = foot(g.center, f);
    const h2 = N.sub(g.radius2, distance2(F, g.center));
    const s = N.sign(h2);
    if (s < 0)
      return [];
    if (s === 0)
      return [F];
    const d = f.direction;
    const k = N.sqrt(N.div(h2, dot(d, d)));
    return [F.plus(d.times(k)), F.minus(d.times(k))].sort(byXY);
  }
  if (f instanceof Circle && g instanceof Circle) {
    if (f.center.equals(g.center))
      return N.eq(f.radius2, g.radius2) ? refuse("degenerate", "the two circles are the same") : [];
    const c = N.sub(N.sub(N.sub(dot(f.center, f.center), f.radius2), dot(g.center, g.center)), N.neg(g.radius2));
    const axis = new Line(N.mul(TWO, N.sub(g.center.x, f.center.x)), N.mul(TWO, N.sub(g.center.y, f.center.y)), c);
    return meet(axis, f);
  }
  refuse("bad-figure", "meet takes lines and circles");
}
function reflect(p, l) {
  const F = foot(p, l);
  return F.times(2).minus(P(p));
}
function tangents(c, p) {
  const pt = P(p);
  const s = N.sign(c.power(pt));
  if (s < 0)
    return [];
  if (s === 0)
    return [perpendicularThrough(line(c.center, pt), pt)];
  const m = midpoint(pt, c.center);
  return meet(c, new Circle(m, distance2(m, pt))).map((t) => line(pt, t));
}
function regularPolygon(n, { center = [0, 0], vertex = [1, 0] } = {}) {
  if (!Number.isInteger(n) || n < 3)
    refuse("bad-polygon", "a polygon has at least three sides");
  const C = P(center);
  const v = P(vertex).minus(C);
  const out = [];
  for (let k = 0;k < n; k++) {
    const c = N.cosPi(Q(2 * k, n));
    const s = N.sinPi(Q(2 * k, n));
    out.push(new Point(N.add(C.x, N.sub(N.mul(c, v.x), N.mul(s, v.y))), N.add(C.y, N.add(N.mul(s, v.x), N.mul(c, v.y)))));
  }
  return out;
}

class Construction {
  constructor(given = {}) {
    this.objects = new Map;
    this.steps = [];
    for (const [name, xy] of Object.entries(given)) {
      this.objects.set(name, P(xy));
      this.steps.push({ step: this.steps.length + 1, tool: "given", makes: [name], text: `${name} = ${P(xy)}` });
    }
  }
  get(name) {
    if (typeof name !== "string")
      return name;
    return this.objects.get(name) ?? refuse("unknown", `nothing is called ${name} yet`);
  }
  _add(tool, names, values, text) {
    names.forEach((n, i) => {
      if (this.objects.has(n))
        refuse("duplicate", `${n} is already used`);
      this.objects.set(n, values[i]);
    });
    this.steps.push({ step: this.steps.length + 1, tool, makes: names, text });
    return this;
  }
  line(name, p, q) {
    return this._add("ruler", [name], [line(this.get(p), this.get(q))], `line ${name} through ${p} and ${q}`);
  }
  circle(name, center, through, to) {
    const c = to === undefined ? circle(this.get(center), this.get(through)) : new Circle(this.get(center), distance2(this.get(through), this.get(to)));
    return this._add("compass", [name], [c], to === undefined ? `circle ${name}, centre ${center}, through ${through}` : `circle ${name}, centre ${center}, radius ${through}${to}`);
  }
  meet(names, f, g) {
    const list = [].concat(names);
    const hit = meet(this.get(f), this.get(g));
    const pts = hit === null ? [] : [].concat(hit);
    if (pts.length < list.length)
      refuse("no-meeting", `${f} and ${g} meet in ${pts.length} point(s), not ${list.length}`);
    return this._add("mark", list, pts.slice(0, list.length), `${list.join(", ")}: where ${f} meets ${g}`);
  }
  get count() {
    const n = { ruler: 0, compass: 0, mark: 0 };
    for (const s of this.steps)
      if (s.tool in n)
        n[s.tool]++;
    return n;
  }
  toString() {
    return this.steps.map((s) => `${s.step}. ${s.text}`).join(`
`);
  }
}
var construction = (given) => new Construction(given);

class Triangle {
  constructor(a, b, c) {
    this.A = P(a);
    this.B = P(b);
    this.C = P(c);
    if (orientation(this.A, this.B, this.C) === 0)
      refuse("degenerate", "the three vertices are on one line");
  }
  get vertices() {
    return [this.A, this.B, this.C];
  }
  get sides() {
    return { a: distance(this.B, this.C), b: distance(this.C, this.A), c: distance(this.A, this.B) };
  }
  get sides2() {
    return { a: distance2(this.B, this.C), b: distance2(this.C, this.A), c: distance2(this.A, this.B) };
  }
  get area() {
    return N.abs(half(cross(this.B.minus(this.A), this.C.minus(this.A))));
  }
  get perimeter() {
    const s = this.sides;
    return N.sum(s.a, s.b, s.c);
  }
  get cosines() {
    const at = (v, p, q) => N.div(dot(p.minus(v), q.minus(v)), N.mul(distance(v, p), distance(v, q)));
    return { A: at(this.A, this.B, this.C), B: at(this.B, this.C, this.A), C: at(this.C, this.A, this.B) };
  }
  get degrees() {
    const c = this.cosines;
    const deg = (x) => Math.acos(Math.max(-1, Math.min(1, N.toNumber(x)))) * 180 / Math.PI;
    return { A: deg(c.A), B: deg(c.B), C: deg(c.C) };
  }
  classify() {
    const { a, b, c } = this.sides2;
    const sorted = [a, b, c].sort(N.cmp);
    const s = N.sign(N.sub(N.add(sorted[0], sorted[1]), sorted[2]));
    const equal = [N.eq(a, b), N.eq(b, c), N.eq(a, c)].filter(Boolean).length;
    return { angles: s > 0 ? "acute" : s === 0 ? "right" : "obtuse", sides: equal === 3 ? "equilateral" : equal === 1 ? "isosceles" : "scalene" };
  }
  barycentric(u, v, w) {
    const t = N.sum(u, v, w);
    return new Point(N.div(N.sum(N.mul(u, this.A.x), N.mul(v, this.B.x), N.mul(w, this.C.x)), t), N.div(N.sum(N.mul(u, this.A.y), N.mul(v, this.B.y), N.mul(w, this.C.y)), t));
  }
  get centroid() {
    return this.barycentric(ONE, ONE, ONE);
  }
  get circumcenter() {
    return this.circumcircle.center;
  }
  get orthocenter() {
    return meet(this.altitudes.A, this.altitudes.B);
  }
  get incenter() {
    const { a, b, c } = this.sides;
    return this.barycentric(a, b, c);
  }
  get excenters() {
    const { a, b, c } = this.sides;
    return { A: this.barycentric(N.neg(a), b, c), B: this.barycentric(a, N.neg(b), c), C: this.barycentric(a, b, N.neg(c)) };
  }
  get ninePointCenter() {
    return midpoint(this.circumcenter, this.orthocenter);
  }
  get symmedian() {
    const { a, b, c } = this.sides2;
    return this.barycentric(a, b, c);
  }
  get circumcircle() {
    return circumcircle(this.A, this.B, this.C);
  }
  get inradius() {
    return N.div(N.mul(TWO, this.area), this.perimeter);
  }
  get circumradius() {
    return this.circumcircle.radius;
  }
  get incircle() {
    return new Circle(this.incenter, N.sq(this.inradius));
  }
  get excircles() {
    const e = this.excenters;
    const r = (p, l) => distance2(p, foot(p, l));
    return { A: new Circle(e.A, r(e.A, line(this.B, this.C))), B: new Circle(e.B, r(e.B, line(this.C, this.A))), C: new Circle(e.C, r(e.C, line(this.A, this.B))) };
  }
  get ninePointCircle() {
    return circumcircle(midpoint(this.A, this.B), midpoint(this.B, this.C), midpoint(this.C, this.A));
  }
  get medians() {
    return { A: line(this.A, midpoint(this.B, this.C)), B: line(this.B, midpoint(this.C, this.A)), C: line(this.C, midpoint(this.A, this.B)) };
  }
  get altitudes() {
    return { A: perpendicularThrough(line(this.B, this.C), this.A), B: perpendicularThrough(line(this.C, this.A), this.B), C: perpendicularThrough(line(this.A, this.B), this.C) };
  }
  get feet() {
    return { A: foot(this.A, line(this.B, this.C)), B: foot(this.B, line(this.C, this.A)), C: foot(this.C, line(this.A, this.B)) };
  }
  get bisectors() {
    return { A: angleBisector(this.B, this.A, this.C), B: angleBisector(this.C, this.B, this.A), C: angleBisector(this.A, this.C, this.B) };
  }
  get eulerLine() {
    const O = this.circumcenter;
    const H = this.orthocenter;
    return O.equals(H) ? null : line(O, H);
  }
  toString() {
    return `triangle ${this.A} ${this.B} ${this.C}`;
  }
}
var triangle = (a, b, c) => new Triangle(a, b, c);

class Transform {
  constructor(matrix, vector = [0, 0]) {
    this.m = matrix.map((row) => row.map(num));
    this.t = P(vector);
  }
  get determinant() {
    return N.sub(N.mul(this.m[0][0], this.m[1][1]), N.mul(this.m[0][1], this.m[1][0]));
  }
  apply(f) {
    if (Array.isArray(f) && f.length && (f[0] instanceof Point || Array.isArray(f[0])))
      return f.map((p) => this.apply(P(p)));
    if (f instanceof Triangle)
      return new Triangle(...f.vertices.map((p) => this.apply(p)));
    if (f instanceof Line) {
      const o = f.origin;
      return line(this.apply(o), this.apply(o.plus(f.direction)));
    }
    if (f instanceof Circle) {
      if (!this.isSimilarity())
        refuse("not-a-circle", "only a similarity sends circles to circles");
      return new Circle(this.apply(f.center), N.mul(f.radius2, N.abs(this.determinant)));
    }
    const p = P(f);
    const [[a, b], [c, d]] = this.m;
    return new Point(N.sum(N.mul(a, p.x), N.mul(b, p.y), this.t.x), N.sum(N.mul(c, p.x), N.mul(d, p.y), this.t.y));
  }
  compose(other) {
    const [[a, b], [c, d]] = this.m;
    const [[e, f], [g, h]] = other.m;
    const m = [[N.add(N.mul(a, e), N.mul(b, g)), N.add(N.mul(a, f), N.mul(b, h))], [N.add(N.mul(c, e), N.mul(d, g)), N.add(N.mul(c, f), N.mul(d, h))]];
    return new Transform(m, this.apply(other.t));
  }
  inverse() {
    const det = this.determinant;
    if (N.isZero(det))
      refuse("singular", "this map flattens the plane and has no inverse");
    const [[a, b], [c, d]] = this.m;
    const m = [[N.div(d, det), N.neg(N.div(b, det))], [N.neg(N.div(c, det)), N.div(a, det)]];
    const inv = new Transform(m);
    return new Transform(m, inv.apply(this.t).times(-1));
  }
  equals(o) {
    return this.m.every((row, i) => row.every((v, j) => N.eq(v, o.m[i][j]))) && this.t.equals(o.t);
  }
  isSimilarity() {
    const [[a, b], [c, d]] = this.m;
    return N.isZero(N.add(N.mul(a, b), N.mul(c, d))) && N.eq(N.add(N.sq(a), N.sq(c)), N.add(N.sq(b), N.sq(d))) && !N.isZero(this.determinant);
  }
  isIsometry() {
    const [[a, ,], [c]] = this.m;
    return this.isSimilarity() && N.eq(N.add(N.sq(a), N.sq(c)), ONE);
  }
  fixed() {
    const [[a, b], [c, d]] = this.m;
    const [e, f, g, h] = [N.sub(a, ONE), b, c, N.sub(d, ONE)];
    const det = N.sub(N.mul(e, h), N.mul(f, g));
    const r = this.t.times(-1);
    if (!N.isZero(det))
      return new Point(N.div(N.sub(N.mul(r.x, h), N.mul(f, r.y)), det), N.div(N.sub(N.mul(e, r.y), N.mul(g, r.x)), det));
    const zero = [e, f, g, h].every(N.isZero);
    if (zero)
      return N.isZero(r.x) && N.isZero(r.y) ? "plane" : null;
    const row = N.isZero(e) && N.isZero(f) ? [g, h, r.y] : [e, f, r.x];
    const other = N.isZero(e) && N.isZero(f) ? [e, f, r.x] : [g, h, r.y];
    const consistent = N.isZero(N.sub(N.mul(row[0], other[2]), N.mul(other[0], row[2]))) && N.isZero(N.sub(N.mul(row[1], other[2]), N.mul(other[1], row[2])));
    return consistent ? new Line(row[0], row[1], N.neg(row[2])) : null;
  }
  classify() {
    const det = this.determinant;
    if (N.isZero(det))
      return { kind: "singular" };
    const [[a, ,], [c]] = this.m;
    if (!this.isSimilarity())
      return { kind: "affine", determinant: det, preservesOrientation: N.sign(det) > 0, areaFactor: N.abs(det) };
    const k = N.sqrt(N.add(N.sq(a), N.sq(c)));
    const direct = N.sign(det) > 0;
    if (!N.eq(k, ONE)) {
      const fixed = this.fixed();
      return { kind: direct ? N.isZero(c) ? "dilation" : "spiral similarity" : "dilative reflection", ratio: k, center: fixed, cos: N.div(a, k), sin: N.div(c, k) };
    }
    if (direct) {
      if (N.eq(a, ONE))
        return N.isZero(this.t.x) && N.isZero(this.t.y) ? { kind: "identity" } : { kind: "translation", vector: this.t };
      return { kind: "rotation", center: this.fixed(), cos: a, sin: c, degrees: Math.atan2(N.toNumber(c), N.toNumber(a)) * 180 / Math.PI };
    }
    const axis = this.fixed();
    if (axis instanceof Line)
      return { kind: "reflection", axis };
    const dir = N.eq(a, Q(-1)) ? new Point(0, 1) : new Point(N.add(a, ONE), c);
    const along = dir.times(N.div(dot(this.t, dir), dot(dir, dir)));
    const through = this.t.minus(along).times(Q(1, 2));
    return { kind: "glide reflection", axis: line(through, through.plus(dir)), vector: along };
  }
  toString() {
    const [[a, b], [c, d]] = this.m;
    return `[[${N.text(a)}, ${N.text(b)}], [${N.text(c)}, ${N.text(d)}]] then + ${this.t}`;
  }
}
var identity = () => new Transform([[1, 0], [0, 1]]);
var translation = (v) => new Transform([[1, 0], [0, 1]], P(v));
function rotation(center, turn) {
  const C = P(center);
  let c;
  let s;
  if (turn && typeof turn === "object" && "cos" in turn) {
    c = num(turn.cos);
    s = num(turn.sin);
    if (!N.eq(N.add(N.sq(c), N.sq(s)), ONE))
      refuse("bad-angle", "cos² + sin² must be 1");
  } else {
    const q = num(turn);
    if (!(q instanceof Rational))
      refuse("bad-angle", "give the angle as a fraction of a full turn, or as { cos, sin }");
    c = N.cosPi(q.multiply(TWO));
    s = N.sinPi(q.multiply(TWO));
  }
  const r = new Transform([[c, N.neg(s)], [s, c]]);
  return new Transform(r.m, C.minus(r.apply(C)));
}
function reflection(l) {
  const n2 = N.add(N.sq(l.a), N.sq(l.b));
  const [a, b, c] = [l.a, l.b, l.c];
  const m = [[N.div(N.sub(N.sq(b), N.sq(a)), n2), N.neg(N.div(N.mul(TWO, N.mul(a, b)), n2))], [N.neg(N.div(N.mul(TWO, N.mul(a, b)), n2)), N.div(N.sub(N.sq(a), N.sq(b)), n2)]];
  return new Transform(m, [N.neg(N.div(N.mul(TWO, N.mul(a, c)), n2)), N.neg(N.div(N.mul(TWO, N.mul(b, c)), n2))]);
}
function glide(l, vector) {
  const d = l.direction;
  const v = P(vector);
  const along = d.times(N.div(dot(v, d), dot(d, d)));
  return translation(along).compose(reflection(l));
}
function dilation(center, ratio) {
  const C = P(center);
  const k = num(ratio);
  return new Transform([[k, 0], [0, k]], C.times(N.sub(ONE, k)));
}
var affine = (matrix, vector) => new Transform(matrix, vector);
function inversion(c) {
  const O = c.center;
  const pt = (p) => {
    const d = P(p).minus(O);
    const d2 = dot(d, d);
    if (N.isZero(d2))
      refuse("centre", "the centre of inversion has no image");
    return O.plus(d.times(N.div(c.radius2, d2)));
  };
  const three = (f) => {
    if (f instanceof Line) {
      const o = f.origin;
      return [0, 1, 2, 3].map((k) => o.plus(f.direction.times(k))).filter((p) => !p.equals(O)).slice(0, 3);
    }
    const r = f.radius;
    const cand = [[r, ZERO], [N.neg(r), ZERO], [ZERO, r], [ZERO, N.neg(r)]].map(([x, y]) => f.center.plus(new Point(x, y)));
    return cand.filter((p) => !p.equals(O)).slice(0, 3);
  };
  return {
    circle: c,
    apply(f) {
      if (f instanceof Line && f.contains(O))
        return f;
      if (f instanceof Line || f instanceof Circle) {
        const [a, b, d] = three(f).map(pt);
        return orientation(a, b, d) === 0 ? line(a, b) : circumcircle(a, b, d);
      }
      return pt(f);
    }
  };
}
// ../shelf/geo/src/theorems.js
var T = (t) => t instanceof Triangle ? t : Array.isArray(t) ? triangle(...t) : refuse("bad-figure", "give a triangle");
var result = (theorem, statement, holds, extra = {}) => ({ theorem, statement, holds, ...extra });
var ratio = (A, B, p) => {
  const ab = B.minus(A);
  const ap = p.minus(A);
  const pb = B.minus(p);
  return N.div(dot(ap, ab), dot(pb, ab));
};
var theorems = {
  pythagoras(t) {
    const tri = T(t);
    const s = tri.sides2;
    const sorted = [s.a, s.b, s.c].sort(N.cmp);
    const right = tri.classify().angles === "right";
    const defect = N.sub(N.add(sorted[0], sorted[1]), sorted[2]);
    return result("Pythagoras", "a² + b² = c² exactly when the angle opposite c is a right angle", N.isZero(defect) === right, { right, squares: sorted, defect });
  },
  eulerLine(t) {
    const tri = T(t);
    const [O, G, H] = [tri.circumcenter, tri.centroid, tri.orthocenter];
    const twice = H.minus(G).equals(G.minus(O).times(2));
    return result("Euler line", "O, G and H are collinear and GH = 2·OG", collinear(O, G, H) && twice, { O, G, H, ninePointCenterIsMidpoint: tri.ninePointCenter.equals(midpoint(O, H)) });
  },
  ninePointCircle(t) {
    const tri = T(t);
    const H = tri.orthocenter;
    const f = tri.feet;
    const points = [midpoint(tri.A, tri.B), midpoint(tri.B, tri.C), midpoint(tri.C, tri.A), f.A, f.B, f.C, midpoint(tri.A, H), midpoint(tri.B, H), midpoint(tri.C, H)];
    const c = tri.ninePointCircle;
    return result("Nine-point circle", "nine points lie on one circle whose radius is half the circumradius", points.every((p) => c.contains(p)) && N.eq(N.mul(Q(4), c.radius2), tri.circumcircle.radius2), { circle: c, points });
  },
  feuerbach(t) {
    const tri = T(t);
    const nine = tri.ninePointCircle;
    const touches = (c, inside) => {
      const d = distance(nine.center, c.center);
      return N.eq(d, inside ? N.abs(N.sub(nine.radius, c.radius)) : N.add(nine.radius, c.radius));
    };
    const ex = tri.excircles;
    const parts = { incircle: touches(tri.incircle, true), excircleA: touches(ex.A, false), excircleB: touches(ex.B, false), excircleC: touches(ex.C, false) };
    return result("Feuerbach", "the nine-point circle is tangent to the incircle and to each excircle", Object.values(parts).every(Boolean), parts);
  },
  ceva(t, D, E, F) {
    const tri = T(t);
    const [d, e, f] = [point(D), point(E), point(F)];
    if (!collinear(tri.B, tri.C, d) || !collinear(tri.C, tri.A, e) || !collinear(tri.A, tri.B, f))
      refuse("bad-figure", "D, E, F must lie on the lines BC, CA, AB");
    const product = N.mul(N.mul(ratio(tri.B, tri.C, d), ratio(tri.C, tri.A, e)), ratio(tri.A, tri.B, f));
    const meets = concurrent(line(tri.A, d), line(tri.B, e), line(tri.C, f));
    return result("Ceva", "the three cevians are concurrent exactly when the product of the ratios is 1", meets === N.eq(product, ONE), { product, concurrent: meets });
  },
  menelaus(t, D, E, F) {
    const tri = T(t);
    const [d, e, f] = [point(D), point(E), point(F)];
    const product = N.mul(N.mul(ratio(tri.B, tri.C, d), ratio(tri.C, tri.A, e)), ratio(tri.A, tri.B, f));
    const onLine = collinear(d, e, f);
    return result("Menelaus", "the three points are collinear exactly when the product of the signed ratios is −1", onLine === N.eq(product, Q(-1)), { product, collinear: onLine });
  },
  ptolemy(A, B, C, D) {
    const [a, b, c, d] = [A, B, C, D].map(point);
    const left = N.mul(distance(a, c), distance(b, d));
    const right = N.add(N.mul(distance(a, b), distance(c, d)), N.mul(distance(b, c), distance(d, a)));
    const cyclic = concyclic(a, b, c, d);
    const convex = orientation(a, c, b) * orientation(a, c, d) < 0 && orientation(b, d, a) * orientation(b, d, c) < 0;
    const equal = N.eq(left, right);
    return result("Ptolemy", "AC·BD = AB·CD + BC·DA exactly when ABCD is cyclic (in that order)", equal === (cyclic && convex) && N.cmp(left, right) <= 0, { diagonals: left, sides: right, cyclic, equal });
  },
  napoleon(t) {
    const tri = T(t);
    const sign = orientation(tri.A, tri.B, tri.C);
    const apex = (p, q) => rotation(p, sign > 0 ? "-1/6" : "1/6").apply(q);
    const centre = (p, q) => {
      const r = apex(p, q);
      return new Point(N.div(N.sum(p.x, q.x, r.x), Q(3)), N.div(N.sum(p.y, q.y, r.y), Q(3)));
    };
    const [X, Y, Z] = [centre(tri.A, tri.B), centre(tri.B, tri.C), centre(tri.C, tri.A)];
    const [x, y, z] = [distance2(X, Y), distance2(Y, Z), distance2(Z, X)];
    return result("Napoleon", "the centres of the three outer equilateral triangles form an equilateral triangle", N.eq(x, y) && N.eq(y, z), { centres: [X, Y, Z], side2: x });
  },
  simson(t, p) {
    const tri = T(t);
    const P = point(p);
    const feet = [foot(P, line(tri.B, tri.C)), foot(P, line(tri.C, tri.A)), foot(P, line(tri.A, tri.B))];
    const on = tri.circumcircle.contains(P);
    const lineUp = collinear(...feet);
    return result("Simson line", "the three feet are collinear exactly when P is on the circumcircle", on === lineUp, { onCircumcircle: on, collinear: lineUp, feet });
  },
  thales(c, a, b, p) {
    if (!(c instanceof Circle))
      refuse("bad-figure", "give a circle, the two ends of a chord and a third point on the circle");
    const [A, B, P] = [a, b, p].map(point);
    if (![A, B, P].every((q) => c.contains(q)))
      refuse("bad-figure", "the three points must be on the circle");
    const diameter = midpoint(A, B).equals(c.center);
    const right = N.isZero(dot(A.minus(P), B.minus(P)));
    return result("Thales", "the angle APB is a right angle exactly when AB is a diameter", diameter === right, { diameter, right });
  },
  powerOfPoint(c, p, l1, l2) {
    const P = point(p);
    const products = [l1, l2].map((l) => {
      const hits = meet(l, c);
      if (!l.contains(P) || hits.length === 0)
        refuse("bad-figure", "each line must pass through P and meet the circle");
      const [A, B] = hits.length === 1 ? [hits[0], hits[0]] : hits;
      return dot(A.minus(P), B.minus(P));
    });
    return result("Power of a point", "the signed product PA·PB equals |PO|² − r² for every secant through P", N.eq(products[0], products[1]) && N.eq(products[0], c.power(P)), { power: c.power(P), products });
  },
  varignon(A, B, C, D) {
    const q = [A, B, C, D].map(point);
    const m = q.map((p, i) => midpoint(p, q[(i + 1) % 4]));
    const parallelogram = m[1].minus(m[0]).equals(m[2].minus(m[3]));
    const area = (v) => N.div(N.sum(...v.map((p, i) => cross(p, v[(i + 1) % v.length]))), TWO);
    return result("Varignon", "the midpoints form a parallelogram with half the (signed) area", parallelogram && N.eq(N.mul(TWO, area(m)), area(q)), { midpoints: m, area: N.abs(area(q)), inner: N.abs(area(m)) });
  },
  concurrency(t) {
    const tri = T(t);
    const m = tri.medians;
    const h = tri.altitudes;
    const b = tri.bisectors;
    const parts = {
      medians: concurrent(m.A, m.B, m.C),
      altitudes: concurrent(h.A, h.B, h.C),
      bisectors: concurrent(b.A, b.B, b.C) && [b.A, b.B, b.C].every((l) => l.contains(tri.incenter)),
      centroidDivides: tri.centroid.minus(tri.A).equals(midpoint(tri.B, tri.C).minus(tri.centroid).times(2))
    };
    return result("Concurrency", "medians, altitudes and angle bisectors each meet in a point", Object.values(parts).every(Boolean), parts);
  },
  pentagon() {
    const v = regularPolygon(5);
    const side = distance(v[0], v[1]);
    const diagonal = distance(v[0], v[2]);
    const phi = N.div(diagonal, side);
    return result("Golden pentagon", "diagonal : side = φ, the root of φ² = φ + 1", N.eq(N.sq(phi), N.add(phi, ONE)), { ratio: phi, side, diagonal });
  },
  heron(t) {
    const tri = T(t);
    const { a, b, c } = tri.sides;
    const s = N.div(N.sum(a, b, c), TWO);
    const product = N.mul(N.mul(s, N.sub(s, a)), N.mul(N.sub(s, b), N.sub(s, c)));
    return result("Heron", "area² = s(s − a)(s − b)(s − c)", N.eq(N.sq(tri.area), product), { area: tri.area, semiperimeter: s });
  }
};
// ../shelf/geo/src/solids.js
var v3 = (p) => {
  if (!Array.isArray(p) || p.length !== 3)
    refuse("bad-argument", "a point of space is [x, y, z]");
  return p.map(num);
};
var sub3 = (a, b) => a.map((x, i) => N.sub(x, b[i]));
var add3 = (a, b) => a.map((x, i) => N.add(x, b[i]));
var scale3 = (a, k) => a.map((x) => N.mul(x, k));
var dot3 = (a, b) => N.sum(N.mul(a[0], b[0]), N.mul(a[1], b[1]), N.mul(a[2], b[2]));
var cross3 = (u, v) => [N.sub(N.mul(u[1], v[2]), N.mul(u[2], v[1])), N.sub(N.mul(u[2], v[0]), N.mul(u[0], v[2])), N.sub(N.mul(u[0], v[1]), N.mul(u[1], v[0]))];
var det3 = (a, b, c) => dot3(a, cross3(b, c));
var f3 = (p) => p.map((x) => N.toNumber(x));
var fsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var fdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var fcross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
var fnorm = (a) => Math.sqrt(fdot(a, a));
function floatHullFaces(P) {
  const n = P.length;
  const c = P.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]);
  const scale = Math.max(...P.map((p) => fnorm(fsub(p, c))));
  const tol = 0.000000001 * scale;
  const seen = new Set;
  const faces = [];
  for (let i = 0;i < n; i++)
    for (let j = i + 1;j < n; j++)
      for (let k = j + 1;k < n; k++) {
        let nv = fcross(fsub(P[j], P[i]), fsub(P[k], P[i]));
        const len = fnorm(nv);
        if (len < tol * scale)
          continue;
        nv = nv.map((x) => x / len);
        const d = fdot(nv, P[i]);
        let pos = 0;
        let neg = 0;
        const on = [];
        for (let m = 0;m < n; m++) {
          const s = fdot(nv, P[m]) - d;
          if (s > tol)
            pos++;
          else if (s < -tol)
            neg++;
          else
            on.push(m);
        }
        if (pos && neg)
          continue;
        if (pos)
          nv = nv.map((x) => -x);
        const key = on.join(",");
        if (seen.has(key))
          continue;
        seen.add(key);
        const fc = on.reduce((s, m) => [s[0] + P[m][0] / on.length, s[1] + P[m][1] / on.length, s[2] + P[m][2] / on.length], [0, 0, 0]);
        const e1 = fsub(P[on[0]], fc);
        const e1n = e1.map((x) => x / fnorm(e1));
        const e2 = fcross(nv, e1n);
        const ang = (m) => {
          const w = fsub(P[m], fc);
          return Math.atan2(fdot(w, e2), fdot(w, e1n));
        };
        faces.push([...on].sort((a, b) => ang(a) - ang(b)));
      }
  return faces;
}

class Polyhedron {
  constructor(vertices, faces = null, { name = "polyhedron", check = true } = {}) {
    this.vertices = Object.freeze(vertices.map((p) => Object.freeze(v3(p))));
    if (this.vertices.length < 4)
      refuse("degenerate", "a polyhedron needs at least four vertices");
    this.name = name;
    const fl = this.vertices.map(f3);
    this.faces = Object.freeze((faces ?? floatHullFaces(fl)).map((f) => Object.freeze([...f])));
    const n = this.vertices.length;
    this.center = Object.freeze(this.vertices.reduce(add3).map((x) => N.div(x, num(n))));
    this._planes = this.faces.map((f) => {
      const [a, b, c] = f.slice(0, 3).map((i) => this.vertices[i]);
      const nv = cross3(sub3(b, a), sub3(c, a));
      return { n: nv, d: dot3(nv, a) };
    });
    if (check)
      this._verify();
    Object.freeze(this);
  }
  _verify() {
    const used = new Set;
    this.faces.forEach((f, k) => {
      const { n, d } = this._planes[k];
      if (f.length < 3)
        refuse("degenerate", "a face needs three vertices");
      if (N.sign(N.sub(dot3(n, this.center), d)) >= 0)
        refuse("not-convex", `face ${k} is not oriented outward, or the solid is flat`);
      for (let i = 0;i < this.vertices.length; i++) {
        const s = N.sign(N.sub(dot3(n, this.vertices[i]), d));
        if (f.includes(i)) {
          if (s !== 0)
            refuse("not-convex", `vertex ${i} is off the plane of face ${k}`);
          used.add(i);
        } else if (s >= 0)
          refuse("not-convex", `vertex ${i} is not strictly inside the plane of face ${k}`);
      }
    });
    if (used.size !== this.vertices.length)
      refuse("not-convex", "some vertex is not a corner of the hull");
  }
  get V() {
    return this.vertices.length;
  }
  get F() {
    return this.faces.length;
  }
  get edges() {
    const s = new Map;
    for (const f of this.faces)
      f.forEach((a, i) => {
        const b = f[(i + 1) % f.length];
        const e = a < b ? [a, b] : [b, a];
        s.set(e.join(","), e);
      });
    return [...s.values()];
  }
  get E() {
    return this.edges.length;
  }
  get euler() {
    return this.V - this.E + this.F;
  }
  get faceCounts() {
    const c = {};
    for (const f of this.faces)
      c[f.length] = (c[f.length] ?? 0) + 1;
    return c;
  }
  vertexConfiguration(i) {
    const around = this.faces.map((f, k) => [f, k]).filter(([f]) => f.includes(i));
    const out = [];
    let [f] = around[0];
    for (let step = 0;step < around.length; step++) {
      out.push(f.length);
      const prev = f[(f.indexOf(i) - 1 + f.length) % f.length];
      const next = around.find(([g]) => g !== f && g[(g.indexOf(i) + 1) % g.length] === prev);
      if (!next)
        break;
      f = next[0];
    }
    const rots = [];
    for (const seq of [out, [...out].reverse()])
      for (let r = 0;r < seq.length; r++)
        rots.push([...seq.slice(r), ...seq.slice(0, r)].join("."));
    return rots.sort()[0];
  }
  get vertexConfigurations() {
    return [...new Set(this.vertices.map((_, i) => this.vertexConfiguration(i)))];
  }
  get edgeLengths2() {
    const out = [];
    for (const [a, b] of this.edges) {
      const d = dot3(sub3(this.vertices[a], this.vertices[b]), sub3(this.vertices[a], this.vertices[b]));
      if (!out.some((x) => N.eq(x, d)))
        out.push(d);
    }
    return out;
  }
  get volume() {
    let vol = ZERO;
    for (const f of this.faces) {
      const a = sub3(this.vertices[f[0]], this.center);
      for (let i = 1;i + 1 < f.length; i++)
        vol = N.add(vol, det3(a, sub3(this.vertices[f[i]], this.center), sub3(this.vertices[f[i + 1]], this.center)));
    }
    return N.div(vol, num(6));
  }
  _areaVector(k) {
    const f = this.faces[k];
    let s = [ZERO, ZERO, ZERO];
    for (let i = 0;i < f.length; i++)
      s = add3(s, cross3(this.vertices[f[i]], this.vertices[f[(i + 1) % f.length]]));
    return s;
  }
  faceArea(k) {
    const s = this._areaVector(k);
    return N.div(N.sqrt(dot3(s, s)), num(2));
  }
  get surfaceArea() {
    const groups = [];
    this.faces.forEach((_, k) => {
      const s = this._areaVector(k);
      const a2 = dot3(s, s);
      const g = groups.find((x) => N.eq(x.a2, a2));
      if (g)
        g.count++;
      else
        groups.push({ a2, count: 1 });
    });
    return groups.map((g) => N.mul(num(g.count), N.div(N.sqrt(g.a2), num(2)))).reduce(N.add);
  }
  get dihedralCosines() {
    const out = [];
    const faceOf = new Map;
    this.faces.forEach((f, k) => f.forEach((a, i) => faceOf.set(`${a},${f[(i + 1) % f.length]}`, k)));
    for (const [a, b] of this.edges) {
      const n1 = this._planes[faceOf.get(`${a},${b}`)].n;
      const n2 = this._planes[faceOf.get(`${b},${a}`)].n;
      const c2num = N.sq(dot3(n1, n2));
      const c2 = N.div(c2num, N.mul(dot3(n1, n1), dot3(n2, n2)));
      const c = N.mul(num(N.sign(dot3(n1, n2)) > 0 ? -1 : 1), N.sqrt(c2));
      if (!out.some((x) => N.eq(x, c)))
        out.push(c);
    }
    return out;
  }
  dual({ name = null } = {}) {
    const c = this.center;
    const verts = this._planes.map(({ n, d }) => add3(c, scale3(n, N.div(ONE, N.sub(d, dot3(n, c))))));
    const faces = this.vertices.map((_, i) => {
      const around = this.faces.map((f, k) => [f, k]).filter(([f]) => f.includes(i));
      const out = [];
      let [f, k] = around[0];
      for (let step = 0;step < around.length; step++) {
        out.push(k);
        const next = f[(f.indexOf(i) + 1) % f.length];
        const g = around.find(([h]) => h !== f && h[(h.indexOf(i) - 1 + h.length) % h.length] === next);
        if (!g)
          break;
        [f, k] = g;
      }
      return out.reverse();
    });
    return new Polyhedron(verts, faces, { name: name ?? `dual of the ${this.name}` });
  }
  symmetry() {
    const c = f3(this.center);
    const P = this.vertices.map((p) => fsub(f3(p), c));
    const n = P.length;
    const adj = Array.from({ length: n }, () => new Set);
    for (const [a, b] of this.edges) {
      adj[a].add(b);
      adj[b].add(a);
    }
    const [a0, a1, a2] = [0, ...[...adj[0]].slice(0, 2)];
    const A = [P[a0], P[a1], P[a2]];
    const Ainv = finv([0, 1, 2].map((i) => [A[0][i], A[1][i], A[2][i]]));
    const scale = Math.max(...P.map(fnorm));
    const close = (u, v) => fnorm(fsub(u, v)) < 0.0000001 * scale;
    const perms = [];
    const isom = [];
    for (let i = 0;i < n; i++)
      for (const j of adj[i])
        for (const k of adj[i]) {
          if (j === k)
            continue;
          const B = [0, 1, 2].map((r) => [P[i][r], P[j][r], P[k][r]]);
          const M = fmul(B, Ainv);
          const perm = [];
          for (let m = 0;m < n; m++) {
            const w = fapply(M, P[m]);
            const t = P.findIndex((q) => close(q, w));
            if (t < 0)
              break;
            perm.push(t);
          }
          if (perm.length === n && new Set(perm).size === n) {
            perms.push(perm);
            isom.push({ perm, frame: [i, j, k], det: fdet(M) });
          }
        }
    const key = (p) => p.join(",");
    const uniq = [...new Map(isom.map((x) => [key(x.perm), x])).values()];
    const gens = [];
    let G = null;
    for (const x of uniq) {
      if (x.perm.every((y, m) => y === m))
        continue;
      const H = new PermGroup2([...gens.map((g) => g.perm), x.perm], n);
      if (!G || H.order > G.order) {
        gens.push(x);
        G = H;
      }
      if (G.order === uniq.length)
        break;
    }
    for (const g of gens)
      this._checkSymmetry(g.perm, g.frame, [a0, a1, a2]);
    const rot = uniq.filter((x) => x.det > 0);
    const rgens = [];
    let R = null;
    for (const x of rot) {
      if (x.perm.every((y, m) => y === m))
        continue;
      const H = new PermGroup2([...rgens, x.perm], n);
      if (!R || H.order > R.order) {
        rgens.push(x.perm);
        R = H;
      }
      if (R.order === rot.length)
        break;
    }
    const order = uniq.length;
    const rotations = rot.length;
    return Object.freeze({ order, rotations, group: G, rotationGroup: R, name: symmetryName(order, rotations, this) });
  }
  _checkSymmetry(perm, frame, base) {
    const c = this.center;
    const A = base.map((i) => sub3(this.vertices[i], c));
    const B = frame.map((i) => sub3(this.vertices[i], c));
    const Ac = [0, 1, 2].map((r) => [A[0][r], A[1][r], A[2][r]]);
    const Bc = [0, 1, 2].map((r) => [B[0][r], B[1][r], B[2][r]]);
    const d = det3(Ac[0], Ac[1], Ac[2]);
    const adjT = [cross3(Ac[1], Ac[2]), cross3(Ac[2], Ac[0]), cross3(Ac[0], Ac[1])];
    const inv = [0, 1, 2].map((r) => [0, 1, 2].map((s) => N.div(adjT[s][r], d)));
    const M = Bc.map((row) => [0, 1, 2].map((s) => N.sum(N.mul(row[0], inv[0][s]), N.mul(row[1], inv[1][s]), N.mul(row[2], inv[2][s]))));
    for (let i = 0;i < 3; i++)
      for (let j = 0;j < 3; j++) {
        const e = N.sum(N.mul(M[0][i], M[0][j]), N.mul(M[1][i], M[1][j]), N.mul(M[2][i], M[2][j]));
        if (!N.eq(e, i === j ? ONE : ZERO))
          refuse("not-proven", "a symmetry found in floating point is not an isometry exactly");
      }
    this.vertices.forEach((v, m) => {
      const w = sub3(v, c);
      const img = M.map((row) => dot3(row, w));
      if (!img.every((x, r) => N.eq(x, sub3(this.vertices[perm[m]], c)[r])))
        refuse("not-proven", "a symmetry found in floating point does not map the vertices exactly");
    });
  }
  toString() {
    return `${this.name}: ${this.V} vertices, ${this.E} edges, ${this.F} faces`;
  }
}
var fmul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
var fapply = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
var fdet = (M) => fdot(M[0], fcross(M[1], M[2]));
function finv(M) {
  const d = fdet(M);
  const c = [fcross(M[1], M[2]), fcross(M[2], M[0]), fcross(M[0], M[1])];
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => c[j][i] / d));
}
function symmetryName(order, rotations, P) {
  if (rotations === 12 && order === 24)
    return "full tetrahedral (Td, order 24)";
  if (rotations === 12 && order === 12)
    return "chiral tetrahedral (T, order 12)";
  if (rotations === 24 && order === 48)
    return "full octahedral (Oh, order 48)";
  if (rotations === 24 && order === 24)
    return "chiral octahedral (O, order 24)";
  if (rotations === 60 && order === 120)
    return "full icosahedral (Ih, order 120)";
  if (rotations === 60)
    return "chiral icosahedral (I, order 60)";
  return `order ${order} (${rotations} rotations)`;
}
var polyhedron = (points, options) => new Polyhedron(points, null, options);
var signs = (p) => {
  let out = [[]];
  for (const x of p)
    out = out.flatMap((s) => x === 0 || typeof x === "string" && x === "0" ? [[...s, x]] : [[...s, x], [...s, neg(x)]]);
  return out;
};
var neg = (x) => typeof x === "number" ? -x : N.neg(num(x));
var cyc = (p) => [p, [p[1], p[2], p[0]], [p[2], p[0], p[1]]];
var allPerm = (p) => [p, [p[0], p[2], p[1]], [p[1], p[0], p[2]], [p[1], p[2], p[0]], [p[2], p[0], p[1]], [p[2], p[1], p[0]]];
var dedupe = (pts) => {
  const out = [];
  for (const p of pts.map(v3))
    if (!out.some((q) => q.every((x, i) => N.eq(x, p[i]))))
      out.push(p);
  return out;
};
var even = (p) => {
  return cyc(p);
};
var solids = Object.freeze({
  tetrahedron: () => polyhedron([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], { name: "tetrahedron" }),
  cube: () => polyhedron(signs([1, 1, 1]), { name: "cube" }),
  octahedron: () => polyhedron(dedupe(signs([1, 0, 0]).flatMap(cyc)), { name: "octahedron" }),
  dodecahedron: () => {
    const phi = N.div(N.add(ONE, num("sqrt(5)")), num(2));
    const iphi = N.sub(phi, ONE);
    return polyhedron([...signs([1, 1, 1]), ...signs([0, iphi, phi]).flatMap(even)], { name: "dodecahedron" });
  },
  icosahedron: () => {
    const phi = N.div(N.add(ONE, num("sqrt(5)")), num(2));
    return polyhedron(signs([0, 1, phi]).flatMap(even), { name: "icosahedron" });
  },
  cuboctahedron: () => polyhedron(dedupe(signs([1, 1, 0]).flatMap(cyc)), { name: "cuboctahedron" }),
  truncatedOctahedron: () => polyhedron(dedupe(signs([0, 1, 2]).flatMap(allPerm)), { name: "truncated octahedron" }),
  truncatedTetrahedron: () => polyhedron(dedupe(signs([1, 1, 3]).filter((p) => p.filter((x) => Number(x) < 0).length % 2 === 0).flatMap(allPerm)), { name: "truncated tetrahedron" }),
  truncatedCube: () => {
    const x = N.sub(num("sqrt(2)"), ONE);
    return polyhedron(dedupe(signs([x, 1, 1]).flatMap(cyc)), { name: "truncated cube" });
  }
});
function prism(n, { height = 1 } = {}) {
  if (!Number.isInteger(n) || n < 3)
    refuse("bad-argument", "a prism needs n ≥ 3");
  const h = num(height);
  const pts = [];
  for (const z of [h, N.neg(h)])
    for (let k = 0;k < n; k++)
      pts.push([N.cosPi(Q(2 * k, n)), N.sinPi(Q(2 * k, n)), z]);
  return polyhedron(pts, { name: `${n}-gonal prism` });
}

// ../shelf/geo/src/angle.js
var degreeOf = (c) => c instanceof Rational ? 1 : c.poly.length - 1;
var gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
var phi = (n) => {
  let r = n;
  let m = n;
  for (let p = 2;p * p <= m; p++)
    if (m % p === 0) {
      while (m % p === 0)
        m /= p;
      r -= r / p;
    }
  if (m > 1)
    r -= r / m;
  return r;
};
function turnsOfCos(c) {
  c = num(c);
  if (N.cmp(N.abs(c), ONE) > 0)
    refuse("bad-angle", "a cosine lies between −1 and 1");
  const d = degreeOf(c);
  const theta = Math.acos(Math.max(-1, Math.min(1, N.toNumber(c))));
  const candidates = d === 1 ? [1, 2, 3, 4, 6] : [];
  if (d > 1) {
    for (let n = 5;n <= 8 * d * d + 8; n++)
      if (phi(n) === 2 * d)
        candidates.push(n);
  }
  for (const n of candidates) {
    const k = Math.round(theta * n / (2 * Math.PI));
    if (k < 0 || 2 * k > n || gcd(k, n) !== 1)
      continue;
    if (Math.abs(2 * Math.PI * k / n - theta) > 0.0000001)
      continue;
    if (N.eq(N.cosPi(Q(2 * k, n)), c))
      return Q(k, n);
  }
  return null;
}
var piText = (q) => {
  const r = q.multiply(TWO);
  const n = r.numerator;
  const d = r.denominator;
  if (n === 0n)
    return "0";
  const top = n === 1n ? "π" : n === -1n ? "−π" : `${String(n).replace("-", "−")}π`;
  return d === 1n ? top : `${top}/${d}`;
};

class Angle {
  constructor(cos, sin, approx) {
    this.cos = num(cos);
    this.sin = num(sin);
    this.approx = approx ?? Math.atan2(N.toNumber(this.sin), N.toNumber(this.cos));
    this._turns = undefined;
  }
  static ofCos(c) {
    c = num(c);
    if (N.cmp(N.abs(c), ONE) > 0)
      refuse("bad-angle", "a cosine lies between −1 and 1");
    return new Angle(c, N.sqrt(N.sub(ONE, N.sq(c))));
  }
  static ofTurns(q) {
    const t = num(q);
    if (!(t instanceof Rational))
      refuse("bad-angle", "give the angle as a fraction of a full turn");
    const a = new Angle(N.cosPi(t.multiply(TWO)), N.sinPi(t.multiply(TWO)), 2 * Math.PI * t.toNumber());
    a._turns = t;
    return a;
  }
  get turns() {
    if (this._turns !== undefined)
      return this._turns;
    const base = turnsOfCos(this.cos);
    if (base === null)
      return this._turns = null;
    const s = N.sign(this.sin) < 0 ? -1 : 1;
    const signed = s < 0 ? base.negate() : base;
    const whole = Math.round((this.approx - 2 * Math.PI * signed.toNumber()) / (2 * Math.PI));
    return this._turns = signed.add(Q(whole));
  }
  get isRational() {
    return this.turns !== null;
  }
  value(digits = 20) {
    const bits = Math.ceil(digits * 3.33) + 16;
    const pi = constants2.pi(bits);
    const t = this.turns;
    if (t !== null)
      return pi.multiply(new RationalInterval(t.multiply(TWO), t.multiply(TWO)));
    const [lo, hi] = N.enclose(this.cos, bits);
    const base = enclose2.acos(new RationalInterval(lo, hi), bits);
    const s = N.sign(this.sin) < 0 ? -1 : 1;
    const whole = Math.round((this.approx - s * Math.acos(N.toNumber(this.cos))) / (2 * Math.PI));
    const signed = s < 0 ? base.negate() : base;
    const k = new Rational(BigInt(2 * whole));
    return signed.add(pi.multiply(new RationalInterval(k, k)));
  }
  toNumber() {
    return this.approx;
  }
  get degrees() {
    const t = this.turns;
    return t !== null ? t.multiply(Q(360)).toNumber() : this.approx * 180 / Math.PI;
  }
  add(o) {
    return new Angle(N.sub(N.mul(this.cos, o.cos), N.mul(this.sin, o.sin)), N.add(N.mul(this.sin, o.cos), N.mul(this.cos, o.sin)), this.approx + o.approx);
  }
  neg() {
    return new Angle(this.cos, N.neg(this.sin), -this.approx);
  }
  sub(o) {
    return this.add(o.neg());
  }
  equals(o) {
    return N.eq(this.cos, o.cos) && N.eq(this.sin, o.sin) && Math.abs(this.approx - o.approx) < 1;
  }
  compare(o) {
    if (this.equals(o))
      return 0;
    return this.approx < o.approx ? -1 : 1;
  }
  get isRight() {
    return N.isZero(this.cos) && Math.abs(this.approx - Math.PI / 2) < 1;
  }
  get isZero() {
    return N.eq(this.cos, ONE) && Math.abs(this.approx) < 1;
  }
  get text() {
    const t = this.turns;
    return t !== null ? piText(t) : `${this.value(12).low.toDecimal(10)}…`;
  }
  toString() {
    return this.text;
  }
}
Angle.PI = Angle.ofTurns(Q(1, 2));
Angle.ZERO = Angle.ofTurns(ZERO);
Angle.RIGHT = Angle.ofTurns(Q(1, 4));
function angle(x) {
  if (x instanceof Angle)
    return x;
  if (x !== null && typeof x === "object" && !(x instanceof Rational) && "cos" in x)
    return "sin" in x ? new Angle(x.cos, x.sin) : Angle.ofCos(x.cos);
  return Angle.ofTurns(x);
}
function piTimes(k) {
  const c = num(k);
  const t = N.text(c);
  return {
    coefficient: c,
    text: N.eq(c, ONE) ? "π" : N.isZero(c) ? "0" : `${/[ +\-/]/.test(t) && !/^\d+\/\d+$/.test(t) ? `(${t})` : t}·π`,
    value(digits = 20) {
      const bits = Math.ceil(digits * 3.33) + 16;
      const [lo, hi] = N.enclose(c, bits);
      return constants2.pi(bits).multiply(new RationalInterval(lo, hi));
    },
    toNumber: () => Math.PI * N.toNumber(c)
  };
}

class Length {
  constructor(cosh, sinh) {
    this.cosh = num(cosh);
    if (N.cmp(this.cosh, ONE) < 0)
      refuse("bad-length", "cosh of a length is at least 1");
    this.sinh = sinh === undefined ? N.sqrt(N.sub(N.sq(this.cosh), ONE)) : num(sinh);
  }
  static ofCosh(c) {
    return new Length(c);
  }
  static ofSinh(s) {
    s = N.abs(num(s));
    return new Length(N.sqrt(N.add(ONE, N.sq(s))), s);
  }
  static ofExp(e) {
    e = num(e);
    const inv = N.div(ONE, e);
    return new Length(N.div(N.add(e, inv), TWO), N.div(N.sub(e, inv), TWO));
  }
  get exp() {
    return N.add(this.cosh, this.sinh);
  }
  get tanh() {
    return N.div(this.sinh, this.cosh);
  }
  add(o) {
    return new Length(N.add(N.mul(this.cosh, o.cosh), N.mul(this.sinh, o.sinh)), N.add(N.mul(this.sinh, o.cosh), N.mul(this.cosh, o.sinh)));
  }
  double() {
    return this.add(this);
  }
  half() {
    return new Length(N.sqrt(N.div(N.add(this.cosh, ONE), TWO)));
  }
  equals(o) {
    return N.eq(this.cosh, o.cosh);
  }
  compare(o) {
    return N.cmp(this.cosh, o.cosh);
  }
  get isZero() {
    return N.eq(this.cosh, ONE);
  }
  value(digits = 20) {
    if (this.isZero)
      return new RationalInterval(ZERO, ZERO);
    const bits = Math.ceil(digits * 3.33) + 16;
    const [lo, hi] = N.enclose(this.exp, bits);
    return enclose2.log(new RationalInterval(lo, hi), bits);
  }
  toNumber() {
    return Math.log(N.toNumber(this.exp));
  }
  get text() {
    return this.isZero ? "0" : `ln(${N.text(this.exp)})`;
  }
  toString() {
    return this.text;
  }
}

// ../shelf/geo/src/school.js
var sides = (n) => {
  if (!Number.isInteger(n) || n < 3)
    refuse("bad-polygon", "a polygon has at least three sides");
  return n;
};
var angleSum = (n) => Q((sides(n) - 2) * 180);
var interiorAngle = (n) => Q((sides(n) - 2) * 180, n);
var exteriorAngle = (n) => Q(360, sides(n));
function slopeIntercept(l, q) {
  const L = l instanceof Line ? l : line(l, q);
  return { slope: L.slope, intercept: L.intercept, text: L.toSlopeIntercept(), line: L };
}
function pointSlope(p, m) {
  const P = point(p);
  const k = num(m);
  return new Line(k, N.neg(ONE), N.sub(P.y, N.mul(k, P.x)));
}
function tangentLength(c, p) {
  const pw = c.power(point(p));
  if (N.sign(pw) < 0)
    refuse("inside", "the point is inside the circle: no tangent reaches it");
  return N.sqrt(pw);
}
function box(a, b, c) {
  const [x, y, z] = [a, b, c].map(num);
  if ([x, y, z].some((v) => N.sign(v) <= 0))
    refuse("degenerate", "a box needs positive edges");
  const pts = [];
  for (const i of [ZERO, x])
    for (const j of [ZERO, y])
      for (const k of [ZERO, z])
        pts.push([i, j, k]);
  return polyhedron(pts, { name: `${N.text(x)} × ${N.text(y)} × ${N.text(z)} box` });
}
var positive = (v, what) => {
  const q = num(v);
  if (N.sign(q) <= 0)
    refuse("bad-argument", `${what} must be positive`);
  return q;
};
function cylinder(r, h) {
  const R = positive(r, "the radius"), H = positive(h, "the height");
  return { kind: "cylinder", radius: R, height: H, volume: piTimes(N.mul(N.sq(R), H)), lateralArea: piTimes(N.mul(TWO, N.mul(R, H))), surfaceArea: piTimes(N.mul(N.mul(TWO, R), N.add(R, H))) };
}
function cone(r, h) {
  const R = positive(r, "the radius"), H = positive(h, "the height");
  const s = N.sqrt(N.add(N.sq(R), N.sq(H)));
  return { kind: "cone", radius: R, height: H, slant: s, volume: piTimes(N.div(N.mul(N.sq(R), H), Q(3))), lateralArea: piTimes(N.mul(R, s)), surfaceArea: piTimes(N.mul(R, N.add(R, s))) };
}
function sphere(r) {
  const R = positive(r, "the radius");
  return { kind: "sphere", radius: R, volume: piTimes(N.div(N.mul(Q(4), N.mul(N.sq(R), R)), Q(3))), surfaceArea: piTimes(N.mul(Q(4), N.sq(R))) };
}
function similar(spec) {
  let k;
  if (spec && typeof spec === "object" && !(spec instanceof Rational)) {
    if (spec.lengths)
      k = N.div(num(spec.lengths[1]), num(spec.lengths[0]));
    else if (spec.areas)
      k = N.sqrt(N.div(num(spec.areas[1]), num(spec.areas[0])));
    else if (spec.volumes)
      k = cubeRoot(N.div(num(spec.volumes[1]), num(spec.volumes[0])));
    else
      refuse("bad-argument", "give k, or { lengths }, { areas } or { volumes } as [first, second]");
  } else
    k = num(spec);
  if (N.sign(k) <= 0)
    refuse("bad-argument", "the scale factor must be positive");
  return { scale: k, length: k, area: N.sq(k), volume: N.mul(N.sq(k), k) };
}
function cubeRoot(q) {
  if (!(q instanceof Rational))
    refuse("unsupported", "the volume ratio must be rational");
  const root = (n) => {
    const neg = n < 0n;
    let a = neg ? -n : n;
    let x = BigInt(Math.round(Math.cbrt(Number(a))));
    for (const d of [x - 1n, x, x + 1n])
      if (d >= 0n && d * d * d === a)
        return neg ? -d : d;
    return null;
  };
  const n = root(q.numerator), d = root(q.denominator);
  if (n === null || d === null)
    refuse("unsupported", `the volume ratio ${q} is not a rational cube, so the scale factor is not rational`);
  return new Rational(n, d);
}
function conicCoefficients(input) {
  if (Array.isArray(input)) {
    if (input.length !== 6)
      refuse("bad-argument", "give six coefficients [A, B, C, D, E, F]");
    return input.map(num);
  }
  if (typeof input !== "string")
    refuse("bad-argument", "give the equation as text or as [A, B, C, D, E, F]");
  const R = ring2(["x", "y"]);
  const sidesOf = input.split("=");
  if (sidesOf.length > 2)
    refuse("bad-argument", "an equation has at most one =");
  let p;
  try {
    p = R.poly(sidesOf[0]);
    if (sidesOf.length === 2)
      p = p.sub(R.poly(sidesOf[1]));
  } catch (e) {
    refuse("bad-argument", `cannot read "${input}" as a polynomial in x and y: ${e.message}`);
  }
  if (p.degree() > 2)
    refuse("bad-argument", "a conic has degree at most 2");
  const c = (i, j) => num(p.coefficient([i, j]));
  return [c(2, 0), c(1, 1), c(0, 2), c(1, 0), c(0, 1), c(0, 0)];
}
function circleFromEquation(input) {
  const [A, B, C, D, E, F] = conicCoefficients(input);
  if (!N.isZero(B) || !N.eq(A, C) || N.isZero(A))
    refuse("not-a-circle", "a circle needs equal x² and y² coefficients and no xy term");
  const [d, e, f] = [D, E, F].map((v) => N.div(v, A));
  const center = point(N.neg(N.div(d, TWO)), N.neg(N.div(e, TWO)));
  const r2 = N.sub(N.div(N.add(N.sq(d), N.sq(e)), Q(4)), f);
  if (N.isZero(r2))
    refuse("degenerate", `the equation is the single point ${center}`);
  if (N.sign(r2) < 0)
    refuse("empty", "no real point satisfies the equation (r² < 0)");
  return new Circle(center, r2);
}

// ../shelf/geo/src/conics.js
var HALF = Q(1, 2);
var pt = (x, y) => new Point(x, y);
var along = (p, u, t) => pt(N.add(p.x, N.mul(t, u[0])), N.add(p.y, N.mul(t, u[1])));
var lineDir = (p, u) => {
  let k = [u[1], N.neg(u[0]), N.sub(N.mul(u[0], p.y), N.mul(u[1], p.x))];
  if (!k.every(N.isRational)) {
    const lead = N.isZero(k[0]) ? k[1] : k[0];
    k = k.map((v) => N.div(v, lead));
  }
  return new Line(...k);
};
var unit = (u) => {
  const n = N.sqrt(N.add(N.sq(u[0]), N.sq(u[1])));
  return [N.div(u[0], n), N.div(u[1], n)];
};
function classify(A, B, C, D, E, F) {
  const b = N.mul(B, HALF), d = N.mul(D, HALF), e = N.mul(E, HALF);
  const Delta = N.sum(N.mul(A, N.sub(N.mul(C, F), N.sq(e))), N.neg(N.mul(b, N.sub(N.mul(b, F), N.mul(e, d)))), N.mul(d, N.sub(N.mul(b, e), N.mul(C, d))));
  const delta = N.sub(N.mul(A, C), N.sq(b));
  if (N.isZero(A) && N.isZero(B) && N.isZero(C))
    refuse("not-a-conic", "there is no x², xy or y² term: this is a line, not a conic");
  if (N.isZero(Delta)) {
    if (N.sign(delta) > 0)
      return { type: "point", Delta, delta };
    if (N.sign(delta) < 0)
      return { type: "two crossing lines", Delta, delta };
    const K = N.add(N.sub(N.mul(A, F), N.sq(d)), N.sub(N.mul(C, F), N.sq(e)));
    return { type: N.sign(K) < 0 ? "two parallel lines" : N.isZero(K) ? "double line" : "empty", Delta, delta };
  }
  if (N.isZero(delta))
    return { type: "parabola", Delta, delta };
  if (N.sign(delta) < 0)
    return { type: "hyperbola", Delta, delta };
  if (N.sign(N.mul(N.add(A, C), Delta)) > 0)
    return { type: "empty", Delta, delta, note: "an ellipse with no real points" };
  return { type: N.eq(A, C) && N.isZero(B) ? "circle" : "ellipse", Delta, delta };
}
function axes(A, B, C) {
  const b = N.mul(B, HALF);
  if (N.isZero(b)) {
    const pairs = [[A, [ONE, ZERO]], [C, [ZERO, ONE]]];
    pairs.sort((p, q) => N.cmp(p[0], q[0]));
    return pairs;
  }
  const mean = N.mul(N.add(A, C), HALF);
  const r = N.sqrt(N.add(N.sq(N.mul(N.sub(A, C), HALF)), N.sq(b)));
  const out = [N.sub(mean, r), N.add(mean, r)].map((l) => [l, unit([b, N.sub(l, A)])]);
  return out;
}
function conicProperties(input) {
  const [A, B, C, D, E, F] = conicCoefficients(input);
  const cls = classify(A, B, C, D, E, F);
  const base = { type: cls.type, coefficients: [A, B, C, D, E, F], discriminant: N.sub(N.sq(B), N.mul(Q(4), N.mul(A, C))), determinant: cls.Delta };
  if (!["circle", "ellipse", "hyperbola", "parabola"].includes(cls.type))
    return { ...base, degenerate: true, ...cls.note ? { note: cls.note } : {} };
  return cls.type === "parabola" ? parabola(base, A, B, C, D, E, F) : central(base, cls, A, B, C, D, E, F);
}
function central(base, cls, A, B, C, D, E, F) {
  const b = N.mul(B, HALF);
  const d = N.neg(N.mul(D, HALF)), e = N.neg(N.mul(E, HALF));
  const det = cls.delta;
  const center = pt(N.div(N.sub(N.mul(d, C), N.mul(b, e)), det), N.div(N.sub(N.mul(A, e), N.mul(b, d)), det));
  const Fc = N.div(cls.Delta, det);
  const [[l1, u1], [l2, u2]] = axes(A, B, C);
  let major, minor, a2, b2, lmaj;
  if (cls.type === "hyperbola") {
    const firstTransverse = N.sign(N.div(N.neg(Fc), l1)) > 0;
    const [lt, ut, lc, uc] = firstTransverse ? [l1, u1, l2, u2] : [l2, u2, l1, u1];
    a2 = N.div(N.neg(Fc), lt);
    b2 = N.div(Fc, lc);
    major = ut;
    minor = uc;
    lmaj = lt;
  } else {
    const swap = N.cmp(N.abs(l1), N.abs(l2)) > 0;
    const [lM, uM, lm, um] = swap ? [l2, u2, l1, u1] : [l1, u1, l2, u2];
    a2 = N.div(N.neg(Fc), lM);
    b2 = N.div(N.neg(Fc), lm);
    major = uM;
    minor = um;
    lmaj = lM;
  }
  const a = N.sqrt(a2), bb = N.sqrt(b2);
  const c2 = cls.type === "hyperbola" ? N.add(a2, b2) : N.sub(a2, b2);
  const c = N.sqrt(c2);
  const out = {
    ...base,
    degenerate: false,
    center,
    a,
    b: bb,
    c,
    semiMajor: a,
    semiMinor: bb,
    eccentricity: N.div(c, a),
    axes: { major: lineDir(center, major), minor: lineDir(center, minor) },
    axisDirection: major,
    vertices: [along(center, major, a), along(center, major, N.neg(a))],
    coVertices: [along(center, minor, bb), along(center, minor, N.neg(bb))],
    foci: N.isZero(c) ? [center] : [along(center, major, c), along(center, major, N.neg(c))],
    standardForm: cls.type === "hyperbola" ? `X²/${N.text(a2)} − Y²/${N.text(b2)} = 1` : `X²/${N.text(a2)} + Y²/${N.text(b2)} = 1`
  };
  if (cls.type === "circle") {
    out.radius = a;
    out.directrices = [];
  } else {
    const k = N.div(a2, c);
    out.directrices = [lineDir(along(center, major, k), minor), lineDir(along(center, major, N.neg(k)), minor)];
  }
  if (cls.type === "hyperbola") {
    out.asymptotes = [
      lineDir(center, [N.add(N.mul(a, major[0]), N.mul(bb, minor[0])), N.add(N.mul(a, major[1]), N.mul(bb, minor[1]))]),
      lineDir(center, [N.sub(N.mul(a, major[0]), N.mul(bb, minor[0])), N.sub(N.mul(a, major[1]), N.mul(bb, minor[1]))])
    ];
  }
  return out;
}
function parabola(base, A, B, C, D, E, F) {
  const b = N.mul(B, HALF);
  const J = N.add(A, C);
  const t = unit(N.isZero(A) && N.isZero(b) ? [ONE, ZERO] : [N.neg(b), A]);
  const n = [N.neg(t[1]), t[0]];
  const Ds = N.add(N.mul(D, t[0]), N.mul(E, t[1]));
  const Ew = N.add(N.mul(D, n[0]), N.mul(E, n[1]));
  const w0 = N.neg(N.div(Ew, N.mul(TWO, J)));
  const s0 = N.neg(N.div(N.sub(F, N.div(N.sq(Ew), N.mul(Q(4), J))), Ds));
  const p = N.neg(N.div(Ds, N.mul(Q(4), J)));
  const origin = pt(ZERO, ZERO);
  const vertex = along(along(origin, t, s0), n, w0);
  const focus = along(vertex, t, p);
  return {
    ...base,
    degenerate: false,
    vertex,
    focus,
    focalLength: N.abs(p),
    eccentricity: ONE,
    axis: lineDir(vertex, t),
    axisDirection: N.sign(p) > 0 ? t : [N.neg(t[0]), N.neg(t[1])],
    directrix: lineDir(along(vertex, t, N.neg(p)), n),
    latusRectum: N.abs(N.mul(Q(4), p)),
    standardForm: `Y² = ${N.text(N.abs(N.mul(Q(4), p)))}·X`
  };
}
// ../shelf/geo/src/space.js
class Vector {
  constructor(x, y, z) {
    this.x = num(x);
    this.y = num(y);
    this.z = num(z);
    Object.freeze(this);
  }
  toArray() {
    return [this.x, this.y, this.z];
  }
  add(o) {
    o = vector(o);
    return new Vector(N.add(this.x, o.x), N.add(this.y, o.y), N.add(this.z, o.z));
  }
  sub(o) {
    o = vector(o);
    return new Vector(N.sub(this.x, o.x), N.sub(this.y, o.y), N.sub(this.z, o.z));
  }
  scale(k) {
    const s = num(k);
    return new Vector(N.mul(this.x, s), N.mul(this.y, s), N.mul(this.z, s));
  }
  neg() {
    return this.scale(-1);
  }
  dot(o) {
    o = vector(o);
    return N.sum(N.mul(this.x, o.x), N.mul(this.y, o.y), N.mul(this.z, o.z));
  }
  cross(o) {
    o = vector(o);
    return new Vector(N.sub(N.mul(this.y, o.z), N.mul(this.z, o.y)), N.sub(N.mul(this.z, o.x), N.mul(this.x, o.z)), N.sub(N.mul(this.x, o.y), N.mul(this.y, o.x)));
  }
  get norm2() {
    return this.dot(this);
  }
  get norm() {
    return N.sqrt(this.norm2);
  }
  get isZero() {
    return N.isZero(this.x) && N.isZero(this.y) && N.isZero(this.z);
  }
  unit() {
    if (this.isZero)
      refuse("degenerate", "the zero vector has no direction");
    return this.scale(N.div(ONE, this.norm));
  }
  angle(o) {
    o = vector(o);
    if (this.isZero || o.isZero)
      refuse("degenerate", "the zero vector makes no angle");
    return Angle.ofCos(N.div(this.dot(o), N.sqrt(N.mul(this.norm2, o.norm2))));
  }
  projectOnto(o) {
    o = vector(o);
    if (o.isZero)
      refuse("degenerate", "cannot project onto the zero vector");
    return o.scale(N.div(this.dot(o), o.norm2));
  }
  componentAlong(o) {
    o = vector(o);
    if (o.isZero)
      refuse("degenerate", "cannot project onto the zero vector");
    return N.div(this.dot(o), o.norm);
  }
  isParallel(o) {
    return this.cross(o).isZero;
  }
  isOrthogonal(o) {
    return N.isZero(this.dot(o));
  }
  equals(o) {
    o = vector(o);
    return N.eq(this.x, o.x) && N.eq(this.y, o.y) && N.eq(this.z, o.z);
  }
  toString() {
    return `(${N.text(this.x)}, ${N.text(this.y)}, ${N.text(this.z)})`;
  }
}
function vector(x, y, z) {
  if (x instanceof Vector)
    return x;
  if (Array.isArray(x)) {
    if (x.length !== 3)
      refuse("bad-argument", "a vector in space has three coordinates");
    return new Vector(x[0], x[1], x[2]);
  }
  if (x && typeof x === "object" && "x" in x && "y" in x && "z" in x)
    return new Vector(x.x, x.y, x.z);
  return new Vector(x, y, z);
}
var tripleProduct = (u, v, w) => vector(u).dot(vector(v).cross(w));

class Line3 {
  constructor(point, direction) {
    this.point = vector(point);
    this.direction = vector(direction);
    if (this.direction.isZero)
      refuse("degenerate", "a line needs a nonzero direction");
    Object.freeze(this);
  }
  at(t) {
    return this.point.add(this.direction.scale(t));
  }
  contains(p) {
    return vector(p).sub(this.point).isParallel(this.direction);
  }
  distance(p) {
    return N.sqrt(N.div(vector(p).sub(this.point).cross(this.direction).norm2, this.direction.norm2));
  }
  toString() {
    return `${this.point} + t·${this.direction}`;
  }
}
function line3(p, q) {
  const a = vector(p);
  return new Line3(a, vector(q).sub(a));
}

class Plane {
  constructor(normal, d) {
    this.normal = vector(normal);
    this.d = num(d);
    if (this.normal.isZero)
      refuse("degenerate", "a plane needs a nonzero normal");
    Object.freeze(this);
  }
  get coefficients() {
    let k = [...this.normal.toArray(), this.d];
    if (k.every((v) => v instanceof Rational)) {
      const g = (x, y) => y ? g(y, x % y) : x < 0n ? -x : x;
      const L = k.reduce((l, v) => l * v.denominator / g(l, v.denominator), 1n);
      const ints = k.map((v) => v.numerator * (L / v.denominator));
      const div = ints.reduce((x, y) => g(x, y), 0n) || 1n;
      k = ints.map((v) => new Rational(v / div));
    }
    if (N.sign(k.slice(0, 3).find((v) => !N.isZero(v))) < 0)
      k = k.map(N.neg);
    return k;
  }
  get equation() {
    const [a, b, c, d] = this.coefficients;
    const parts = [];
    for (const [k, v] of [[a, "x"], [b, "y"], [c, "z"]]) {
      if (N.isZero(k))
        continue;
      const neg = N.sign(k) < 0;
      const m = N.abs(k);
      const t = N.text(m);
      const body = N.eq(m, ONE) ? v : `${/[ +\-/]/.test(t) ? `(${t})` : t}${v}`;
      parts.push(parts.length ? `${neg ? " - " : " + "}${body}` : `${neg ? "-" : ""}${body}`);
    }
    return `${parts.join("")} = ${N.text(d)}`;
  }
  at(p) {
    return N.sub(this.normal.dot(p), this.d);
  }
  contains(p) {
    return N.isZero(this.at(p));
  }
  distance(p) {
    return N.div(N.abs(this.at(p)), this.normal.norm);
  }
  foot(p) {
    return vector(p).sub(this.normal.scale(N.div(this.at(p), this.normal.norm2)));
  }
  isParallel(o) {
    return this.normal.isParallel(o instanceof Plane ? o.normal : vector(o));
  }
  angle(o) {
    const c = N.div(N.abs(this.normal.dot(o.normal)), N.sqrt(N.mul(this.normal.norm2, o.normal.norm2)));
    return Angle.ofCos(c);
  }
  meet(o) {
    if (o instanceof Line3) {
      const nd = this.normal.dot(o.direction);
      if (N.isZero(nd))
        return this.contains(o.point) ? o : null;
      return o.at(N.div(N.neg(this.at(o.point)), nd));
    }
    if (o instanceof Plane) {
      const dir = this.normal.cross(o.normal);
      if (dir.isZero)
        return this.contains(o.foot(vector(0, 0, 0))) ? this : null;
      const n1 = this.normal, n2 = o.normal;
      const a = n1.norm2, b = n1.dot(n2), c = n2.norm2;
      const det = N.sub(N.mul(a, c), N.sq(b));
      const s = N.div(N.sub(N.mul(this.d, c), N.mul(o.d, b)), det);
      const t = N.div(N.sub(N.mul(o.d, a), N.mul(this.d, b)), det);
      return new Line3(n1.scale(s).add(n2.scale(t)), dir);
    }
    refuse("bad-argument", "a plane meets a Line3 or another Plane");
  }
  equals(o) {
    return this.isParallel(o) && this.contains(o.foot(vector(0, 0, 0)));
  }
  toString() {
    return this.equation;
  }
}
function plane(p, q, r) {
  if (p && typeof p === "object" && !Array.isArray(p) && !(p instanceof Vector) && "coefficients" in p) {
    const [a, b, c, d] = p.coefficients;
    return new Plane([a, b, c], d);
  }
  const A = vector(p);
  if (q && typeof q === "object" && !Array.isArray(q) && !(q instanceof Vector) && "normal" in q) {
    const n = vector(q.normal);
    return new Plane(n, n.dot(A));
  }
  const n = vector(q).sub(A).cross(vector(r).sub(A));
  if (n.isZero)
    refuse("degenerate", "the three points are on one line, so they do not fix a plane");
  return new Plane(n, n.dot(A));
}
// ../shelf/geo/src/discrete.js
var P2 = point;
var byXY2 = (p, q) => N.cmp(p.x, q.x) || N.cmp(p.y, q.y);
var between = (a, b, p) => N.sign(dot(a.minus(p), b.minus(p))) <= 0;
var onSegment = (a, b, p) => orientation(P2(a), P2(b), P2(p)) === 0 && between(P2(a), P2(b), P2(p));
function convexHull(points) {
  const pts = points.map(P2).sort(byXY2).filter((p, i, all) => i === 0 || !p.equals(all[i - 1]));
  if (pts.length < 3)
    return pts;
  const build = (list) => {
    const h = [];
    for (const p of list) {
      while (h.length >= 2 && orientation(h[h.length - 2], h[h.length - 1], p) <= 0)
        h.pop();
      h.push(p);
    }
    h.pop();
    return h;
  };
  return [...build(pts), ...build(pts.slice().reverse())];
}
function segmentIntersection(a, b, c, d) {
  const [A, B, C, D] = [a, b, c, d].map(P2);
  const [o1, o2, o3, o4] = [orientation(A, B, C), orientation(A, B, D), orientation(C, D, A), orientation(C, D, B)];
  if (o1 === 0 && o2 === 0) {
    const pts = [A, B].sort(byXY2);
    const qts = [C, D].sort(byXY2);
    const lo = byXY2(pts[0], qts[0]) >= 0 ? pts[0] : qts[0];
    const hi = byXY2(pts[1], qts[1]) <= 0 ? pts[1] : qts[1];
    const c2 = byXY2(lo, hi);
    if (c2 > 0)
      return { meets: false, kind: "none", point: null };
    return c2 === 0 ? { meets: true, kind: "touch", point: lo } : { meets: true, kind: "overlap", point: null, from: lo, to: hi };
  }
  if (o1 * o2 > 0 || o3 * o4 > 0)
    return { meets: false, kind: "none", point: null };
  const r = B.minus(A);
  const s = D.minus(C);
  const t = N.div(cross(C.minus(A), s), cross(r, s));
  return { meets: true, kind: o1 * o2 < 0 && o3 * o4 < 0 ? "cross" : "touch", point: A.plus(r.times(t)) };
}

class Polygon {
  constructor(vertices) {
    this.vertices = vertices.map(P2);
    if (this.vertices.length < 3)
      refuse("degenerate", "a polygon has at least three vertices");
  }
  get edges() {
    return this.vertices.map((p, i) => [p, this.vertices[(i + 1) % this.vertices.length]]);
  }
  get signedArea() {
    return N.div(N.sum(...this.edges.map(([p, q]) => cross(p, q))), TWO);
  }
  get area() {
    return N.abs(this.signedArea);
  }
  get perimeter() {
    return N.sum(...this.edges.map(([p, q]) => distance(p, q)));
  }
  get centroid() {
    const a6 = N.mul(Q(6), this.signedArea);
    let x = ZERO;
    let y = ZERO;
    for (const [p, q] of this.edges) {
      const w = cross(p, q);
      x = N.add(x, N.mul(N.add(p.x, q.x), w));
      y = N.add(y, N.mul(N.add(p.y, q.y), w));
    }
    return new Point(N.div(x, a6), N.div(y, a6));
  }
  isConvex() {
    const turns = this.vertices.map((p, i, v) => orientation(p, v[(i + 1) % v.length], v[(i + 2) % v.length])).filter((t) => t !== 0);
    return turns.every((t) => t === turns[0]);
  }
  isSimple() {
    const e = this.edges;
    const n = e.length;
    for (let i = 0;i < n; i++) {
      for (let j = i + 1;j < n; j++) {
        const hit = segmentIntersection(...e[i], ...e[j]);
        if (!hit.meets)
          continue;
        const neighbours = j === i + 1 || i === 0 && j === n - 1;
        if (!neighbours || hit.kind === "overlap" || hit.kind === "cross")
          return false;
        const shared = j === i + 1 ? e[i][1] : e[i][0];
        if (!hit.point.equals(shared))
          return false;
      }
    }
    return true;
  }
  locate(p) {
    const pt = P2(p);
    let inside = false;
    for (const [a, b] of this.edges) {
      if (onSegment(a, b, pt))
        return "boundary";
      const up = N.cmp(a.y, pt.y) <= 0 && N.cmp(b.y, pt.y) > 0;
      const down = N.cmp(b.y, pt.y) <= 0 && N.cmp(a.y, pt.y) > 0;
      if (up && orientation(a, b, pt) > 0)
        inside = !inside;
      if (down && orientation(a, b, pt) < 0)
        inside = !inside;
    }
    return inside ? "inside" : "outside";
  }
  contains(p) {
    return this.locate(p) !== "outside";
  }
  triangulate() {
    if (!this.isSimple())
      refuse("not-simple", "only a polygon whose edges do not cross can be triangulated this way");
    const v = this.vertices;
    const ccw = N.sign(this.signedArea) > 0;
    let idx = v.map((_, i) => i);
    if (!ccw)
      idx.reverse();
    const out = [];
    let guard = 0;
    while (idx.length > 3) {
      if (guard++ > 10 * v.length * v.length)
        refuse("failed", "no ear found");
      let cut = false;
      for (let i = 0;i < idx.length; i++) {
        const [a, b, c] = [idx[(i + idx.length - 1) % idx.length], idx[i], idx[(i + 1) % idx.length]];
        const turn = orientation(v[a], v[b], v[c]);
        if (turn < 0)
          continue;
        if (turn === 0) {
          idx.splice(i, 1);
          cut = true;
          break;
        }
        const blocked = idx.some((k) => k !== a && k !== b && k !== c && orientation(v[a], v[b], v[k]) >= 0 && orientation(v[b], v[c], v[k]) >= 0 && orientation(v[c], v[a], v[k]) >= 0);
        if (blocked)
          continue;
        out.push([a, b, c]);
        idx.splice(i, 1);
        cut = true;
        break;
      }
      if (!cut)
        refuse("failed", "no ear found");
    }
    if (orientation(v[idx[0]], v[idx[1]], v[idx[2]]) !== 0)
      out.push(idx);
    return out;
  }
  clip(convex) {
    const clipper = convex instanceof Polygon ? convex : new Polygon(convex);
    if (!clipper.isConvex())
      refuse("not-convex", "the clipping polygon must be convex");
    const cv = N.sign(clipper.signedArea) > 0 ? clipper.vertices : clipper.vertices.slice().reverse();
    let subject = this.vertices;
    for (let i = 0;i < cv.length && subject.length; i++) {
      const [a, b] = [cv[i], cv[(i + 1) % cv.length]];
      const input = subject;
      subject = [];
      for (let k = 0;k < input.length; k++) {
        const [p, q] = [input[k], input[(k + 1) % input.length]];
        const [sp, sq] = [orientation(a, b, p), orientation(a, b, q)];
        if (sp >= 0)
          subject.push(p);
        if (sp * sq < 0) {
          const r = q.minus(p);
          const t = N.div(cross(a.minus(p), b.minus(a)), cross(r, b.minus(a)));
          subject.push(p.plus(r.times(t)));
        }
      }
    }
    const clean = subject.filter((p, i, all) => !p.equals(all[(i + all.length - 1) % all.length]));
    return clean.length >= 3 ? new Polygon(clean) : null;
  }
  toString() {
    return `polygon ${this.vertices.join(" ")}`;
  }
}
var polygon = (vertices) => new Polygon(vertices);
function inCircle(a, b, c, d) {
  const [A, B, C, D] = [a, b, c, d].map(P2);
  const row = (p) => {
    const dx = N.sub(p.x, D.x);
    const dy = N.sub(p.y, D.y);
    return [dx, dy, N.add(N.sq(dx), N.sq(dy))];
  };
  const [r1, r2, r3] = [row(A), row(B), row(C)];
  const det = N.sum(N.mul(r1[0], N.sub(N.mul(r2[1], r3[2]), N.mul(r2[2], r3[1]))), N.neg(N.mul(r1[1], N.sub(N.mul(r2[0], r3[2]), N.mul(r2[2], r3[0])))), N.mul(r1[2], N.sub(N.mul(r2[0], r3[1]), N.mul(r2[1], r3[0]))));
  return N.sign(det) * orientation(A, B, C);
}
function delaunay(input) {
  const pts = input.map(P2).sort(byXY2).filter((p, i, all) => i === 0 || !p.equals(all[i - 1]));
  const n = pts.length;
  if (n < 3)
    refuse("degenerate", "a triangulation needs at least three different points");
  if (pts.every((p) => orientation(pts[0], pts[1], p) === 0))
    refuse("degenerate", "all the points are on one line");
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const [x0, x1, y0, y1] = [xs.reduce(N.min), xs.reduce(N.max), ys.reduce(N.min), ys.reduce(N.max)];
  const span = N.add(N.add(N.sub(x1, x0), N.sub(y1, y0)), ONE);
  const big = N.mul(span, Q(1000));
  const all = [...pts, new Point(N.sub(x0, big), N.sub(y0, span)), new Point(N.add(x1, big), N.sub(y0, span)), new Point(N.div(N.add(x0, x1), TWO), N.add(y1, big))];
  let tris = [[n, n + 1, n + 2]];
  let cocircular = false;
  for (let i = 0;i < n; i++) {
    const bad = [];
    const keep = [];
    for (const t of tris) {
      const s = inCircle(all[t[0]], all[t[1]], all[t[2]], all[i]);
      if (s === 0 && t.every((k) => k < n))
        cocircular = true;
      (s > 0 ? bad : keep).push(t);
    }
    const count = new Map;
    for (const t of bad) {
      for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) {
        const key = a < b ? `${a},${b}` : `${b},${a}`;
        count.set(key, (count.get(key) ?? 0) + 1);
      }
    }
    tris = keep;
    for (const [key, c] of count) {
      if (c !== 1)
        continue;
      const [a, b] = key.split(",").map(Number);
      if (orientation(all[a], all[b], all[i]) !== 0)
        tris.push(orientation(all[a], all[b], all[i]) > 0 ? [a, b, i] : [b, a, i]);
    }
  }
  const triangles = tris.filter((t) => t.every((k) => k < n)).map((t) => t.slice().sort((a, b) => a - b)).sort((s, t) => s[0] - t[0] || s[1] - t[1] || s[2] - t[2]);
  const edges = new Set;
  for (const t of triangles)
    for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]])
      edges.add(`${a},${b}`);
  return { points: pts, triangles, edges: [...edges].map((e) => e.split(",").map(Number)), cocircular };
}
function voronoi(input) {
  const d = delaunay(input);
  const centre = d.triangles.map((t) => circumcircle(d.points[t[0]], d.points[t[1]], d.points[t[2]]).center);
  const byEdge = new Map;
  d.triangles.forEach((t, ti) => {
    for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]]) {
      const key = `${a},${b}`;
      byEdge.set(key, [...byEdge.get(key) ?? [], ti]);
    }
  });
  const edges = [];
  const open = new Set;
  for (const [key, ts] of byEdge) {
    const between = key.split(",").map(Number);
    if (ts.length === 2) {
      if (!centre[ts[0]].equals(centre[ts[1]]))
        edges.push({ between, from: centre[ts[0]], to: centre[ts[1]] });
    } else {
      between.forEach((i) => open.add(i));
      const t = d.triangles[ts[0]];
      const third = d.points[t.find((k) => !between.includes(k))];
      const [p, q] = between.map((i) => d.points[i]);
      const m = midpoint(p, q);
      const normal = new Point(N.sub(q.y, p.y), N.sub(p.x, q.x));
      const outward = N.sign(dot(normal, third.minus(m))) > 0 ? normal.times(-1) : normal;
      edges.push({ between, from: centre[ts[0]], to: null, direction: outward });
    }
  }
  const cells = d.points.map((site, i) => {
    const around = d.triangles.map((t, ti) => t.includes(i) ? ti : -1).filter((ti) => ti >= 0);
    const corners = around.map((ti) => centre[ti]).filter((c, k, all) => all.findIndex((o) => o.equals(c)) === k);
    const half = (v) => N.sign(v.y) > 0 || N.sign(v.y) === 0 && N.sign(v.x) > 0 ? 0 : 1;
    corners.sort((u, w) => {
      const [a, b] = [u.minus(site), w.minus(site)];
      return half(a) - half(b) || -N.sign(cross(a, b));
    });
    return { site, corners, bounded: !open.has(i) };
  });
  return { points: d.points, vertices: centre.filter((c, k, all) => all.findIndex((o) => o.equals(c)) === k), cells, edges, cocircular: d.cocircular };
}
function closestPair(input) {
  const pts = input.map(P2);
  if (pts.length < 2)
    refuse("degenerate", "give at least two points");
  let best = null;
  for (let i = 0;i < pts.length; i++) {
    for (let j = i + 1;j < pts.length; j++) {
      const d2 = distance2(pts[i], pts[j]);
      if (best === null || N.cmp(d2, best.distance2) < 0)
        best = { points: [pts[i], pts[j]], distance2: d2 };
    }
  }
  return { ...best, distance: N.sqrt(best.distance2) };
}
var gcd2 = (a, b) => {
  [a, b] = [a < 0n ? -a : a, b < 0n ? -b : b];
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var whole = (x, what) => {
  const q = num(x);
  if (!(q instanceof Rational) || q.denominator !== 1n)
    refuse("not-lattice", `${what} must have whole-number coordinates`);
  return q.numerator;
};
function latticePointsOn(p, q) {
  const [a, b] = [P2(p), P2(q)];
  return Number(gcd2(whole(b.x, "a lattice point") - whole(a.x, "a lattice point"), whole(b.y, "a lattice point") - whole(a.y, "a lattice point"))) + 1;
}
function pick(vertices) {
  const poly = vertices instanceof Polygon ? vertices : new Polygon(vertices);
  if (!poly.isSimple())
    refuse("not-simple", "Pick's theorem is for polygons whose edges do not cross");
  const v = poly.vertices;
  v.forEach((p) => (whole(p.x, "a vertex"), whole(p.y, "a vertex")));
  const boundary = poly.edges.reduce((s, [p, q]) => s + latticePointsOn(p, q) - 1, 0);
  const xs = v.map((p) => p.x.numerator);
  const ys = v.map((p) => p.y.numerator);
  const [x0, x1, y0, y1] = [xs.reduce((a, b) => a < b ? a : b), xs.reduce((a, b) => a > b ? a : b), ys.reduce((a, b) => a < b ? a : b), ys.reduce((a, b) => a > b ? a : b)];
  if ((x1 - x0) * (y1 - y0) > 4000000n)
    refuse("too-large", "the bounding box has more than four million lattice points to test");
  let interior = 0;
  for (let x = x0;x <= x1; x++)
    for (let y = y0;y <= y1; y++)
      if (poly.locate(new Point(new Rational(x), new Rational(y))) === "inside")
        interior++;
  const area = poly.area;
  const formula = N.sub(N.add(Q(interior), Q(boundary, 2)), ONE);
  return { area, interior, boundary, formula, holds: N.eq(area, formula) };
}
var isVisible = (x, y) => gcd2(whole(x, "the point"), whole(y, "the point")) === 1n;
function visiblePoints(n) {
  if (!Number.isInteger(n) || n < 1 || n > 3000)
    refuse("bad-size", "n is a whole number from 1 to 3000");
  let count = 0;
  for (let x = 1n;x <= BigInt(n); x++)
    for (let y = 1n;y <= BigInt(n); y++)
      if (gcd2(x, y) === 1n)
        count++;
  return { n, count, share: new Rational(BigInt(count), BigInt(n * n)), limit: "6/π² ≈ 0.6079271019" };
}
var NORMS = {
  euclidean: (dx, dy) => N.sqrt(N.add(N.sq(dx), N.sq(dy))),
  taxicab: (dx, dy) => N.add(N.abs(dx), N.abs(dy)),
  chebyshev: (dx, dy) => N.max(N.abs(dx), N.abs(dy))
};
function metric(name = "taxicab") {
  const norm = NORMS[name] ?? refuse("bad-metric", "the metric is taxicab, chebyshev or euclidean");
  const d = (p, q) => {
    const v = P2(p).minus(P2(q));
    return norm(v.x, v.y);
  };
  const polygonal = name !== "euclidean";
  const need = () => polygonal || refuse("not-polygonal", "this is for the taxicab and Chebyshev metrics, whose circles are polygons");
  const levelSet = (f, level, xsK, ysK) => {
    const span = N.add(N.abs(level), ONE);
    const lo = (ks) => N.sub(ks.reduce(N.min), N.mul(span, Q(4)));
    const hi = (ks) => N.add(ks.reduce(N.max), N.mul(span, Q(4)));
    const pts = [];
    const solve = (g, breaks, make) => {
      const ks = [...breaks].sort(N.cmp);
      const grid = [lo(ks), ...ks, hi(ks)];
      for (let i = 0;i + 1 < grid.length; i++) {
        const [a, b] = [grid[i], grid[i + 1]];
        if (N.eq(a, b))
          continue;
        const [ga, gb] = [N.sub(g(a), level), N.sub(g(b), level)];
        if (N.isZero(ga))
          pts.push(make(a));
        if (N.isZero(gb))
          pts.push(make(b));
        if (N.sign(ga) * N.sign(gb) < 0)
          pts.push(make(N.add(a, N.mul(N.sub(b, a), N.div(ga, N.sub(ga, gb))))));
      }
    };
    for (const x of xsK)
      solve((y) => f(new Point(x, y)), ysK, (y) => new Point(x, y));
    for (const y of ysK)
      solve((x) => f(new Point(x, y)), xsK, (x) => new Point(x, y));
    return convexHull(pts);
  };
  return {
    name,
    distance: d,
    circle(center, radius) {
      need();
      const c = P2(center);
      const r = num(radius);
      const at = (dx, dy) => new Point(N.add(c.x, dx), N.add(c.y, dy));
      const m = N.neg(r);
      return name === "taxicab" ? [at(r, ZERO), at(ZERO, r), at(m, ZERO), at(ZERO, m)] : [at(r, r), at(m, r), at(m, m), at(r, m)];
    },
    get pi() {
      if (!polygonal)
        return "π";
      const c = this.circle([0, 0], 1);
      const around = N.sum(...c.map((p, i) => d(p, c[(i + 1) % 4])));
      return N.div(around, TWO);
    },
    bisector(p, q) {
      if (name !== "taxicab")
        refuse("unsupported", "bisectors are worked out here for the taxicab metric");
      const [A, B] = [P2(p), P2(q)];
      if (A.equals(B))
        refuse("degenerate", "the two points are the same");
      const dx = N.sub(B.x, A.x);
      const dy = N.sub(B.y, A.y);
      const m = midpoint(A, B);
      const [adx, ady] = [N.abs(dx), N.abs(dy)];
      if (N.isZero(dx))
        return { segments: [], rays: [{ from: m, direction: new Point(1, 0) }, { from: m, direction: new Point(-1, 0) }], regions: [], kind: "a horizontal line" };
      if (N.isZero(dy))
        return { segments: [], rays: [{ from: m, direction: new Point(0, 1) }, { from: m, direction: new Point(0, -1) }], regions: [], kind: "a vertical line" };
      const s = N.sign(dx) * N.sign(dy);
      const h = N.div(N.min(adx, ady), TWO);
      const e1 = new Point(N.sub(m.x, h), N.add(m.y, N.mul(Q(s), h)));
      const e2 = new Point(N.add(m.x, h), N.sub(m.y, N.mul(Q(s), h)));
      const c = N.cmp(adx, ady);
      if (c === 0) {
        return { segments: [[e1, e2]], rays: [], regions: [{ corner: e1, quadrant: [new Point(-1, 0), new Point(0, s)] }, { corner: e2, quadrant: [new Point(1, 0), new Point(0, -s)] }], kind: "a segment joining two quarter-planes" };
      }
      const rays = c > 0 ? [{ from: e1, direction: new Point(0, s) }, { from: e2, direction: new Point(0, -s) }] : [{ from: e1, direction: new Point(-1, 0) }, { from: e2, direction: new Point(1, 0) }];
      return { segments: [[e1, e2]], rays, regions: [], kind: "a bent line of three pieces" };
    },
    ellipse(f1, f2, sum) {
      need();
      const [F1, F2] = [P2(f1), P2(f2)];
      const s = num(sum);
      if (N.cmp(s, d(F1, F2)) <= 0)
        refuse("degenerate", "the sum must be more than the distance between the foci");
      const f = (p) => N.add(d(p, F1), d(p, F2));
      if (name === "taxicab")
        return levelSet(f, s, [F1.x, F2.x], [F1.y, F2.y]);
      const to = (p) => new Point(N.div(N.add(p.x, p.y), TWO), N.div(N.sub(p.x, p.y), TWO));
      const back = (p) => new Point(N.add(p.x, p.y), N.sub(p.x, p.y));
      return convexHull(metric("taxicab").ellipse(to(F1), to(F2), s).map(back));
    }
  };
}
// ../shelf/geo/src/projective.js
var cross32 = (u, v) => [N.sub(N.mul(u[1], v[2]), N.mul(u[2], v[1])), N.sub(N.mul(u[2], v[0]), N.mul(u[0], v[2])), N.sub(N.mul(u[0], v[1]), N.mul(u[1], v[0]))];
var dot32 = (u, v) => N.sum(N.mul(u[0], v[0]), N.mul(u[1], v[1]), N.mul(u[2], v[2]));
var det32 = (a, b, c) => dot32(a, cross32(b, c));
var isZero32 = (u) => u.every(N.isZero);
function normalize(u) {
  for (let i = 2;i >= 0; i--)
    if (!N.isZero(u[i]))
      return u.map((x) => N.div(x, u[i]));
  refuse("degenerate", "[0 : 0 : 0] is not a point of the projective plane");
}
var fmt = (x) => N.text(x);

class Homogeneous {
  constructor(coords) {
    if (!Array.isArray(coords) || coords.length !== 3)
      refuse("bad-argument", "homogeneous coordinates are three numbers");
    this.coords = Object.freeze(normalize(coords.map(num)));
    Object.freeze(this);
  }
  equals(o) {
    return this.coords.every((x, i) => N.eq(x, o.coords[i]));
  }
  get key() {
    return this.coords.map(fmt).join(":");
  }
  toString() {
    return `[${this.coords.map(fmt).join(" : ")}]`;
  }
}

class PPoint extends Homogeneous {
  get atInfinity() {
    return N.isZero(this.coords[2]);
  }
  toAffine() {
    return this.atInfinity ? null : new Point(this.coords[0], this.coords[1]);
  }
  get dual() {
    return new PLine(this.coords);
  }
  on(l) {
    return N.isZero(dot32(this.coords, l.coords));
  }
}

class PLine extends Homogeneous {
  get dual() {
    return new PPoint(this.coords);
  }
  contains(p) {
    return N.isZero(dot32(this.coords, p.coords));
  }
  get isAtInfinity() {
    return N.isZero(this.coords[0]) && N.isZero(this.coords[1]);
  }
}
var asPoint = (p) => {
  if (p instanceof PPoint)
    return p;
  if (p instanceof Point)
    return new PPoint([p.x, p.y, ONE]);
  if (Array.isArray(p) && p.length === 2)
    return new PPoint([p[0], p[1], 1]);
  if (Array.isArray(p) && p.length === 3)
    return new PPoint(p);
  refuse("bad-argument", "a point is [x, y], [x, y, z], a Point or a PPoint");
};
var asLine = (l) => l instanceof PLine ? l : new PLine(l);
var ppoint = (...a) => asPoint(a.length === 1 ? a[0] : a);
var pline = (...a) => asLine(a.length === 1 ? a[0] : a);
var lineAtInfinity = () => new PLine([0, 0, 1]);
function join(p, q) {
  const c = cross32(asPoint(p).coords, asPoint(q).coords);
  if (isZero32(c))
    refuse("degenerate", "the two points are the same, so they do not fix a line");
  return new PLine(c);
}
function meetLines(l, m) {
  const c = cross32(asLine(l).coords, asLine(m).coords);
  if (isZero32(c))
    refuse("degenerate", "the two lines are the same");
  return new PPoint(c);
}
var collinearP = (p, q, r) => N.isZero(det32(asPoint(p).coords, asPoint(q).coords, asPoint(r).coords));
var concurrentP = (l, m, n) => N.isZero(det32(asLine(l).coords, asLine(m).coords, asLine(n).coords));
function crossRatio(a, b, c, d) {
  const lines = [a, b, c, d].every((x) => x instanceof PLine);
  const P = [a, b, c, d].map((x) => (lines ? x : asPoint(x)).coords);
  const span = cross32(P[0], P[1]);
  if (isZero32(span))
    refuse("degenerate", "the first two points must differ");
  for (const x of P.slice(2))
    if (!N.isZero(dot32(span, x)))
      refuse("not-collinear", lines ? "the four lines are not concurrent" : "the four points are not collinear");
  const pairs = [[0, 1], [0, 2], [1, 2]];
  const br = (u, v, [i, j]) => N.sub(N.mul(u[i], v[j]), N.mul(u[j], v[i]));
  const ij = pairs.find((pr) => !N.isZero(br(P[0], P[1], pr)));
  const num1 = N.mul(br(P[0], P[2], ij), br(P[1], P[3], ij));
  const den = N.mul(br(P[0], P[3], ij), br(P[1], P[2], ij));
  if (N.isZero(den))
    return "infinity";
  return N.div(num1, den);
}
function harmonicConjugate(a, b, c) {
  const [A, B, C] = [a, b, c].map(asPoint);
  if (!collinearP(A, B, C))
    refuse("not-collinear", "the three points must be collinear");
  const u = A.coords;
  const v = B.coords;
  const w = C.coords;
  const pairs = [[0, 1], [0, 2], [1, 2]];
  const br = (x, y, [i, j]) => N.sub(N.mul(x[i], y[j]), N.mul(x[j], y[i]));
  const ij = pairs.find((pr) => !N.isZero(br(u, v, pr)));
  const s = N.div(br(w, v, ij), br(u, v, ij));
  const t = N.div(br(u, w, ij), br(u, v, ij));
  if (N.isZero(s) || N.isZero(t))
    refuse("degenerate", "C must differ from A and B");
  return new PPoint(u.map((x, k) => N.sub(N.mul(s, x), N.mul(t, v[k]))));
}
var mat3mul = (A, B) => A.map((row) => [0, 1, 2].map((j) => N.sum(N.mul(row[0], B[0][j]), N.mul(row[1], B[1][j]), N.mul(row[2], B[2][j]))));
var mat3vec = (A, v) => A.map((row) => dot32(row, v));
var transpose = (A) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[j][i]));
function adjugate(A) {
  const c = [cross32(A[1], A[2]), cross32(A[2], A[0]), cross32(A[0], A[1])];
  return transpose(c);
}
var det3m = (A) => det32(A[0], A[1], A[2]);

class Projectivity {
  constructor(matrix) {
    if (!Array.isArray(matrix) || matrix.length !== 3 || matrix.some((r) => !Array.isArray(r) || r.length !== 3))
      refuse("bad-argument", "a projective map is a 3 × 3 matrix");
    const M = matrix.map((r) => r.map(num));
    if (N.isZero(det3m(M)))
      refuse("singular", "the matrix is singular, so it is not a projective map");
    const flat = M.flat();
    let s = null;
    for (let i = 8;i >= 0; i--)
      if (!N.isZero(flat[i])) {
        s = flat[i];
        break;
      }
    this.matrix = Object.freeze(M.map((r) => Object.freeze(r.map((x) => N.div(x, s)))));
    Object.freeze(this);
  }
  apply(x) {
    if (x instanceof PLine)
      return new PLine(mat3vec(transpose(adjugate(this.matrix)), x.coords));
    return new PPoint(mat3vec(this.matrix, asPoint(x).coords));
  }
  compose(other) {
    return new Projectivity(mat3mul(this.matrix, other.matrix));
  }
  inverse() {
    return new Projectivity(adjugate(this.matrix));
  }
  equals(o) {
    return this.matrix.every((r, i) => r.every((x, j) => N.eq(x, o.matrix[i][j])));
  }
  get isAffine() {
    return N.isZero(this.matrix[2][0]) && N.isZero(this.matrix[2][1]);
  }
  toString() {
    return `projective map [${this.matrix.map((r) => r.map(fmt).join(" ")).join("; ")}]`;
  }
}
var projectivity = (m) => new Projectivity(m);
var inGeneralPosition = (ps) => {
  for (let i = 0;i < 4; i++)
    for (let j = i + 1;j < 4; j++)
      for (let k = j + 1;k < 4; k++)
        if (N.isZero(det32(ps[i], ps[j], ps[k])))
          return false;
  return true;
};
function fromFrame(ps) {
  const C = transpose([ps[0], ps[1], ps[2]]);
  const adj = adjugate(C);
  const d = det3m(C);
  const lam = mat3vec(adj, ps[3]).map((x) => N.div(x, d));
  return transpose([0, 1, 2].map((i) => ps[i].map((x) => N.mul(lam[i], x))));
}
function projectivityFrom(from, to) {
  if (from.length !== 4 || to.length !== 4)
    refuse("bad-argument", "give four points and their four images");
  const A = from.map((p) => asPoint(p).coords);
  const B = to.map((p) => asPoint(p).coords);
  if (!inGeneralPosition(A) || !inGeneralPosition(B))
    refuse("degenerate", "no three of the four points may be collinear");
  const FA = fromFrame(A);
  const FB = fromFrame(B);
  return new Projectivity(mat3mul(FB, adjugate(FA)));
}

class Conic {
  constructor(matrix) {
    const M = matrix.map((r) => r.map(num));
    for (let i = 0;i < 3; i++)
      for (let j = 0;j < i; j++)
        if (!N.eq(M[i][j], M[j][i]))
          refuse("bad-argument", "a conic's matrix is symmetric");
    if (M.flat().every(N.isZero))
      refuse("degenerate", "the zero matrix is not a conic");
    this.matrix = Object.freeze(M.map((r) => Object.freeze(r)));
    Object.freeze(this);
  }
  static fromCoefficients([a, b, c, d, e, f]) {
    const h = (x) => N.div(num(x), num(2));
    return new Conic([[num(a), h(b), h(d)], [h(b), num(c), h(e)], [h(d), h(e), num(f)]]);
  }
  get coefficients() {
    const M = this.matrix;
    const two = (x) => N.add(x, x);
    return [M[0][0], two(M[0][1]), M[1][1], two(M[0][2]), two(M[1][2]), M[2][2]];
  }
  value(p) {
    const x = asPoint(p).coords;
    return dot32(x, mat3vec(this.matrix, x));
  }
  contains(p) {
    return N.isZero(this.value(p));
  }
  get determinant() {
    return det3m(this.matrix);
  }
  get degenerate() {
    return N.isZero(this.determinant);
  }
  polar(p) {
    return new PLine(mat3vec(this.matrix, asPoint(p).coords));
  }
  pole(l) {
    if (this.degenerate)
      refuse("degenerate", "a degenerate conic has no poles");
    return new PPoint(mat3vec(adjugate(this.matrix), asLine(l).coords));
  }
  tangentAt(p) {
    if (!this.contains(p))
      refuse("not-on-conic", "the point is not on the conic");
    return this.polar(p);
  }
  transform(T) {
    const Mi = adjugate(T.matrix);
    return new Conic(mat3mul(transpose(Mi), mat3mul(this.matrix, Mi)));
  }
  classify() {
    const M = this.matrix;
    const D = this.determinant;
    const d2 = N.sub(N.mul(M[0][0], M[1][1]), N.sq(M[0][1]));
    if (N.isZero(D)) {
      if (N.sign(d2) > 0)
        return "a single point";
      if (N.sign(d2) < 0)
        return "two crossing lines";
      const rank1 = [0, 1, 2].every((i) => [0, 1, 2].every((j) => N.isZero(N.sub(N.mul(M[i][i], M[j][j]), N.sq(M[i][j])))));
      return rank1 ? "a double line" : "two parallel lines (perhaps imaginary)";
    }
    if (N.sign(d2) < 0)
      return "hyperbola";
    if (N.isZero(d2))
      return "parabola";
    return N.sign(N.mul(M[0][0], D)) < 0 ? N.eq(M[0][0], M[1][1]) && N.isZero(M[0][1]) ? "circle" : "ellipse" : "ellipse with no real points";
  }
  properties() {
    return conicProperties(this.coefficients);
  }
  toString() {
    const names = ["x²", "xy", "y²", "x", "y", ""];
    const parts = this.coefficients.map((c, i) => [c, names[i]]).filter(([c]) => !N.isZero(c));
    return parts.map(([c, n], i) => {
      const neg = N.sign(c) < 0;
      const mag = N.abs(c);
      const coef = n && N.eq(mag, ONE) ? "" : fmt(mag);
      return `${i ? neg ? " − " : " + " : neg ? "−" : ""}${coef}${n}`;
    }).join("") + " = 0";
  }
}
function conicThrough(points) {
  if (points.length !== 5)
    refuse("bad-argument", "a conic is fixed by five points");
  const rows = points.map((p) => {
    const [x, y, z] = asPoint(p).coords;
    return [N.mul(x, x), N.mul(x, y), N.mul(y, y), N.mul(x, z), N.mul(y, z), N.mul(z, z)];
  });
  const k = kernel(rows, 6);
  if (k.length !== 1)
    refuse("degenerate", "the five points do not fix one conic (four of them are collinear)");
  return Conic.fromCoefficients(k[0]);
}
function kernel(rows, n) {
  const A = rows.map((r) => [...r]);
  const pivots = [];
  let r = 0;
  for (let c = 0;c < n && r < A.length; c++) {
    const p = A.findIndex((row, i) => i >= r && !N.isZero(row[c]));
    if (p < 0)
      continue;
    [A[r], A[p]] = [A[p], A[r]];
    const pv = A[r][c];
    A[r] = A[r].map((x) => N.div(x, pv));
    for (let i = 0;i < A.length; i++)
      if (i !== r && !N.isZero(A[i][c])) {
        const f = A[i][c];
        A[i] = A[i].map((x, j) => N.sub(x, N.mul(f, A[r][j])));
      }
    pivots.push(c);
    r++;
  }
  const free = [...Array(n).keys()].filter((c) => !pivots.includes(c));
  return free.map((f) => {
    const v = Array(n).fill(ZERO);
    v[f] = ONE;
    pivots.forEach((c, i) => v[c] = N.neg(A[i][f]));
    return v;
  });
}
function desargues([a, b, c], [a2, b2, c2]) {
  const [A, B, C, A2, B2, C2] = [a, b, c, a2, b2, c2].map(asPoint);
  const l1 = join(A, A2);
  const l2 = join(B, B2);
  const l3 = join(C, C2);
  const fromPoint = concurrentP(l1, l2, l3);
  const X = meetLines(join(A, B), join(A2, B2));
  const Y = meetLines(join(B, C), join(B2, C2));
  const Z = meetLines(join(C, A), join(C2, A2));
  const fromLine = collinearP(X, Y, Z);
  return Object.freeze({ fromPoint, fromLine, holds: fromPoint === fromLine, center: fromPoint ? meetLines(l1, l2) : null, axis: fromLine ? join(X, Y) : null, meets: [X, Y, Z] });
}
function pappus([A, B, C], [a, b, c]) {
  const P = [A, B, C, a, b, c].map(asPoint);
  if (!collinearP(P[0], P[1], P[2]) || !collinearP(P[3], P[4], P[5]))
    refuse("not-collinear", "each triple must lie on a line");
  const x = (p, q, r, s) => meetLines(join(p, q), join(r, s));
  const X = x(P[0], P[4], P[3], P[1]);
  const Y = x(P[0], P[5], P[3], P[2]);
  const Z = x(P[1], P[5], P[4], P[2]);
  return Object.freeze({ holds: collinearP(X, Y, Z), points: [X, Y, Z], line: join(X, Y) });
}
function pascal(points, conic = null) {
  const P = points.map(asPoint);
  if (P.length !== 6)
    refuse("bad-argument", "Pascal's theorem is about six points");
  const C = conic ?? conicThrough(P.slice(0, 5));
  if (!P.every((p) => C.contains(p)))
    refuse("not-on-conic", "the six points are not on one conic");
  const x = (i, j, k, l) => meetLines(join(P[i], P[j]), join(P[k], P[l]));
  const X = x(0, 1, 3, 4);
  const Y = x(1, 2, 4, 5);
  const Z = x(2, 3, 5, 0);
  return Object.freeze({ holds: collinearP(X, Y, Z), points: [X, Y, Z], line: join(X, Y), conic: C });
}
function brianchon(conic, points) {
  const T = points.map((p) => conic.tangentAt(asPoint(p)));
  const V = T.map((t, i) => meetLines(t, T[(i + 1) % 6]));
  const d = [join(V[0], V[3]), join(V[1], V[4]), join(V[2], V[5])];
  return Object.freeze({ holds: concurrentP(...d), vertices: V, center: concurrentP(...d) ? meetLines(d[0], d[1]) : null });
}
// ../shelf/geo/src/finite.js
function primePower(q) {
  if (!Number.isInteger(q) || q < 2)
    return null;
  for (let p = 2;p <= q; p++) {
    if (q % p)
      continue;
    let k = 0;
    let m = q;
    while (m % p === 0) {
      m /= p;
      k++;
    }
    return m === 1 && isProbablePrime2(BigInt(p)) ? { p, k } : null;
  }
  return null;
}
function fieldTables(q) {
  const pk = primePower(q);
  if (!pk)
    refuse("bad-argument", `${q} is not a prime power, so there is no field with ${q} elements (and no plane from one)`);
  if (q > 64)
    refuse("too-large", "finite planes here go up to q = 64");
  const F = galoisField2(BigInt(pk.p), pk.k);
  const els = F.elements();
  const key = (a) => Array.isArray(a) ? a.join(",") : String(a);
  const index = new Map(els.map((a, i) => [key(a), i]));
  const id = (a) => index.get(key(a));
  const add = els.map((a) => els.map((b) => id(F.add(a, b))));
  const mul = els.map((a) => els.map((b) => id(F.mul(a, b))));
  const zero = id(F.zero);
  const one = id(F.one);
  const inv = els.map((a, i) => i === zero ? null : mul[i].indexOf(one));
  const neg = els.map((_, i) => add[i].indexOf(zero));
  const names = els.map((a) => pk.k === 1 ? String(a) : F.format(a));
  const frob = els.map((a) => id(F.pow(a, pk.p)));
  return { q, p: pk.p, k: pk.k, add, mul, zero, one, inv, neg, names, frob, field: F };
}

class Incidence {
  constructor(lines, { points = null, name = "incidence structure", labels = null } = {}) {
    const v = points ?? Math.max(-1, ...lines.flat()) + 1;
    this.v = v;
    this.lines = Object.freeze(lines.map((l) => Object.freeze([...new Set(l)].sort((a, b) => a - b))));
    this.name = name;
    this.labels = labels ? Object.freeze(labels) : null;
    this._on = Array.from({ length: v }, () => []);
    this.lines.forEach((l, j) => l.forEach((p) => this._on[p].push(j)));
    if (new.target === Incidence)
      Object.freeze(this);
  }
  get b() {
    return this.lines.length;
  }
  linesThrough(p) {
    return this._on[p];
  }
  lineThrough(p, q) {
    const ls = this._on[p].filter((j) => this.lines[j].includes(q));
    return ls.length === 1 ? ls[0] : ls.length ? ls : null;
  }
  meet(i, j) {
    return this.lines[i].filter((p) => this.lines[j].includes(p));
  }
  parallels(p, l) {
    return this._on[p].filter((j) => j !== l && !this.lines[j].some((x) => this.lines[l].includes(x)));
  }
  get matrix() {
    return this.lines.map((l) => Array.from({ length: this.v }, (_, p) => l.includes(p) ? 1 : 0));
  }
  projectiveAxioms() {
    const two = pairsAll(this.v, (p, q) => {
      const n = this._on[p].filter((j) => this.lines[j].includes(q)).length;
      return n === 1;
    });
    const meet = pairsAll(this.b, (i, j) => this.meet(i, j).length === 1);
    const quad = this.hasQuadrangle();
    return Object.freeze({ twoPointsOneLine: two, twoLinesOnePoint: meet, fourPointsNoThreeCollinear: quad, holds: two && meet && quad });
  }
  isProjectivePlane() {
    return this.projectiveAxioms().holds;
  }
  affineAxioms() {
    const two = pairsAll(this.v, (p, q) => this._on[p].filter((j) => this.lines[j].includes(q)).length === 1);
    let playfair = true;
    for (let l = 0;l < this.b && playfair; l++)
      for (let p = 0;p < this.v && playfair; p++)
        if (!this.lines[l].includes(p) && this.parallels(p, l).length !== 1)
          playfair = false;
    const tri = this.lines.length > 0 && this.v > this.lines[0].length;
    return Object.freeze({ twoPointsOneLine: two, playfair, threeNonCollinear: tri, holds: two && playfair && tri });
  }
  isAffinePlane() {
    return this.affineAxioms().holds;
  }
  hasQuadrangle() {
    const col = (a, b, c) => this._on[a].some((j) => this.lines[j].includes(b) && this.lines[j].includes(c));
    const v = this.v;
    for (let a = 0;a < v; a++)
      for (let b = a + 1;b < v; b++)
        for (let c = b + 1;c < v; c++) {
          if (col(a, b, c))
            continue;
          for (let d = c + 1;d < v; d++)
            if (!col(a, b, d) && !col(a, c, d) && !col(b, c, d))
              return true;
        }
    return false;
  }
  get order() {
    const sizes = new Set(this.lines.map((l) => l.length));
    if (sizes.size !== 1)
      return null;
    const k = [...sizes][0];
    if (this.v === k * k - k + 1)
      return k - 1;
    if (this.v === k * k)
      return k;
    return null;
  }
  designParameters() {
    const sizes = new Set(this.lines.map((l) => l.length));
    const k = sizes.size === 1 ? [...sizes][0] : null;
    const lam = new Set;
    for (let p = 0;p < this.v; p++)
      for (let q = p + 1;q < this.v; q++)
        lam.add(this._on[p].filter((j) => this.lines[j].includes(q)).length);
    const r = new Set(this._on.map((x) => x.length));
    return Object.freeze({ v: this.v, b: this.b, k, r: r.size === 1 ? [...r][0] : null, lambda: lam.size === 1 ? [...lam][0] : null });
  }
  dual() {
    return new Incidence(this._on.map((ls) => [...ls]), { points: this.b, name: `dual of ${this.name}` });
  }
  collineations({ maxOrder = 200000 } = {}) {
    if (this.v > 31)
      refuse("too-large", "searching for collineations is for structures of at most 31 points");
    const lineKey = (l) => l.join(",");
    const lineSet = new Set(this.lines.map(lineKey));
    const perms = [];
    const v = this.v;
    const img = new Array(v).fill(-1);
    const used = new Array(v).fill(false);
    const order = [...Array(v).keys()];
    const check = () => this.lines.every((l) => {
      const mapped = l.map((p) => img[p]);
      if (mapped.some((x) => x < 0))
        return true;
      return lineSet.has(lineKey([...mapped].sort((a, b) => a - b)));
    });
    const partialOk = (p) => this._on[p].every((j) => {
      const l = this.lines[j];
      const known = l.filter((x) => img[x] >= 0);
      if (known.length < 2)
        return true;
      const ims = known.map((x) => img[x]);
      return this._on[ims[0]].some((m) => ims.every((y) => this.lines[m].includes(y)));
    });
    const rec = (i) => {
      if (perms.length > maxOrder)
        refuse("too-large", "too many collineations");
      if (i === v) {
        if (check())
          perms.push([...img]);
        return;
      }
      const p = order[i];
      for (let x = 0;x < v; x++) {
        if (used[x])
          continue;
        img[p] = x;
        used[x] = true;
        if (partialOk(p))
          rec(i + 1);
        used[x] = false;
        img[p] = -1;
      }
    };
    rec(0);
    return Object.freeze({ order: perms.length, group: perms.length > 1 ? new PermGroup2(smallGenerators(perms), v, { maxOrder: Math.max(maxOrder, perms.length) }) : null, elements: perms });
  }
  toString() {
    return `${this.name}: ${this.v} points, ${this.b} lines`;
  }
}
var pairsAll = (n, f) => {
  for (let i = 0;i < n; i++)
    for (let j = i + 1;j < n; j++)
      if (!f(i, j))
        return false;
  return true;
};
function smallGenerators(perms) {
  const n = perms[0].length;
  const gens = [];
  let size = 1;
  for (const p of perms) {
    if (p.every((x, i) => x === i))
      continue;
    const G = new PermGroup2([...gens, p], n, { maxOrder: perms.length + 1 });
    if (G.order > size) {
      gens.push(p);
      size = G.order;
    }
    if (size === perms.length)
      break;
  }
  return gens;
}
var incidence = (lines, options) => new Incidence(lines, options);
function projectivePoints(T) {
  const { q, zero, one } = T;
  const pts = [];
  for (let x = 0;x < q; x++)
    for (let y = 0;y < q; y++)
      pts.push([x, y, one]);
  for (let x = 0;x < q; x++)
    pts.push([x, one, zero]);
  pts.push([one, zero, zero]);
  return pts;
}
function normalizeT(T, v) {
  for (let i = 2;i >= 0; i--)
    if (v[i] !== T.zero) {
      const s = T.inv[v[i]];
      return v.map((x) => T.mul[x][s]);
    }
  return null;
}

class FiniteProjectivePlane extends Incidence {
  constructor(q) {
    const T = fieldTables(q);
    const pts = projectivePoints(T);
    const key = (v) => v.join(",");
    const index = new Map(pts.map((p, i) => [key(p), i]));
    const dotT = (a, b) => T.add[T.add[T.mul[a[0]][b[0]]][T.mul[a[1]][b[1]]]][T.mul[a[2]][b[2]]];
    const lines = pts.map((l) => pts.map((x, i) => dotT(l, x) === T.zero ? i : -1).filter((i) => i >= 0));
    const labels = pts.map((p) => `[${p.map((x) => T.names[x]).join(":")}]`);
    super(lines, { points: pts.length, name: q === 2 ? "the Fano plane PG(2, 2)" : `PG(2, ${q})`, labels });
    this.q = q;
    this.field = T;
    this.coordinates = Object.freeze(pts.map((p) => Object.freeze(p)));
    this._index = index;
    Object.freeze(this);
  }
  pointAt(v) {
    const n = normalizeT(this.field, v);
    if (!n)
      refuse("degenerate", "[0 : 0 : 0] is not a point");
    return this._index.get(n.join(","));
  }
  collineationGroup({ maxOrder = 200000 } = {}) {
    const T = this.field;
    const { q, zero, one } = T;
    const act = (M) => this.coordinates.map((v) => this.pointAt(M.map((row) => T.add[T.add[T.mul[row[0]][v[0]]][T.mul[row[1]][v[1]]]][T.mul[row[2]][v[2]]])));
    const I = () => [[one, zero, zero], [zero, one, zero], [zero, zero, one]];
    const gens = [];
    const E = I();
    E[0][1] = one;
    gens.push(act(E));
    gens.push(act([[zero, zero, one], [one, zero, zero], [zero, one, zero]]));
    gens.push(act([[zero, one, zero], [one, zero, zero], [zero, zero, one]]));
    let prim = null;
    for (let a = 0;a < q && prim === null; a++) {
      if (a === zero)
        continue;
      let x = a;
      let ord = 1;
      while (x !== one) {
        x = T.mul[x][a];
        ord++;
      }
      if (ord === q - 1)
        prim = a;
    }
    if (prim !== null && prim !== one) {
      const D = I();
      D[0][0] = prim;
      gens.push(act(D));
    }
    if (T.k > 1)
      gens.push(this.coordinates.map((v) => this.pointAt(v.map((x) => T.frob[x]))));
    return new PermGroup2(gens.filter((g) => g.some((x, i) => x !== i)), this.v, { maxOrder });
  }
}

class FiniteAffinePlane extends Incidence {
  constructor(q) {
    const T = fieldTables(q);
    const id = (x, y) => x * q + y;
    const lines = [];
    const classes = [];
    for (let m = 0;m < q; m++) {
      const cls = [];
      for (let c = 0;c < q; c++) {
        cls.push(lines.length);
        lines.push([...Array(q).keys()].map((x) => id(x, T.add[T.mul[m][x]][c])));
      }
      classes.push(cls);
    }
    const vert = [];
    for (let c = 0;c < q; c++) {
      vert.push(lines.length);
      lines.push([...Array(q).keys()].map((y) => id(c, y)));
    }
    classes.push(vert);
    const labels = [];
    for (let x = 0;x < q; x++)
      for (let y = 0;y < q; y++)
        labels.push(`(${T.names[x]}, ${T.names[y]})`);
    super(lines, { points: q * q, name: `AG(2, ${q})`, labels });
    this.q = q;
    this.field = T;
    this.parallelClasses = Object.freeze(classes.map((c) => Object.freeze(c)));
    Object.freeze(this);
  }
  completion() {
    const q = this.q;
    const inf = (k) => q * q + k;
    const lines = this.lines.map((l, j) => [...l, inf(this.parallelClasses.findIndex((c) => c.includes(j)))]);
    lines.push(this.parallelClasses.map((_, k) => inf(k)));
    return new Incidence(lines, { points: q * q + q + 1, name: `the completion of AG(2, ${q})` });
  }
}
var projectivePlane = (q) => new FiniteProjectivePlane(q);
var affinePlane = (q) => new FiniteAffinePlane(q);
var fano = () => new FiniteProjectivePlane(2);
// ../shelf/geo/src/symmetry.js
function figureSymmetry(points, { labels = null } = {}) {
  const P = points.map((p) => point(...Array.isArray(p) ? p : [p.x, p.y]));
  const n = P.length;
  if (n < 1)
    refuse("bad-argument", "give at least one point");
  const lab = labels ?? P.map(() => 0);
  const cx = N.div(P.map((p) => p.x).reduce(N.add), num(n));
  const cy = N.div(P.map((p) => p.y).reduce(N.add), num(n));
  const R = P.map((p) => [N.sub(p.x, cx), N.sub(p.y, cy)]);
  const r2 = R.map(([x, y]) => N.add(N.sq(x), N.sq(y)));
  const i0 = r2.findIndex((v) => !N.isZero(v));
  if (i0 < 0)
    return Object.freeze({ order: 1, rotations: 1, reflections: 0, name: "C1", transforms: [new Transform([[1, 0], [0, 1]])], group: null });
  const crossR = (a, b) => N.sub(N.mul(a[0], b[1]), N.mul(a[1], b[0]));
  const dotR = (a, b) => N.add(N.mul(a[0], b[0]), N.mul(a[1], b[1]));
  const i1 = R.findIndex((v) => !N.isZero(crossR(R[i0], v)));
  const found = [];
  const keys = new Set;
  const tryMap = (M) => {
    const perm = [];
    for (let m = 0;m < n; m++) {
      const w = [N.add(N.mul(M[0][0], R[m][0]), N.mul(M[0][1], R[m][1])), N.add(N.mul(M[1][0], R[m][0]), N.mul(M[1][1], R[m][1]))];
      const t = R.findIndex((q, k) => lab[k] === lab[m] && N.eq(q[0], w[0]) && N.eq(q[1], w[1]));
      if (t < 0)
        return;
      perm.push(t);
    }
    const k = perm.join(",");
    if (keys.has(k))
      return;
    keys.add(k);
    found.push({ perm, M });
  };
  for (let j = 0;j < n; j++) {
    if (lab[j] !== lab[i0] || !N.eq(r2[j], r2[i0]))
      continue;
    const u = R[i0];
    const v = R[j];
    const a = N.div(dotR(u, v), r2[i0]);
    const b = N.div(crossR(u, v), r2[i0]);
    tryMap([[a, N.neg(b)], [b, a]]);
    const uu = r2[i0];
    const c = N.div(N.sub(N.mul(u[0], v[0]), N.mul(u[1], v[1])), uu);
    const s = N.div(N.add(N.mul(u[1], v[0]), N.mul(u[0], v[1])), uu);
    tryMap([[c, s], [s, N.neg(c)]]);
  }
  const rotations = found.filter((f) => N.sign(N.sub(N.mul(f.M[0][0], f.M[1][1]), N.mul(f.M[0][1], f.M[1][0]))) > 0).length;
  const order = found.length;
  const transforms = found.map(({ M }) => {
    const t = [N.sub(cx, N.add(N.mul(M[0][0], cx), N.mul(M[0][1], cy))), N.sub(cy, N.add(N.mul(M[1][0], cx), N.mul(M[1][1], cy)))];
    return new Transform(M, t);
  });
  const gens = found.map((f) => f.perm).filter((p) => p.some((x, k) => x !== k));
  return Object.freeze({
    order,
    rotations,
    reflections: order - rotations,
    name: order === rotations ? `C${rotations}` : `D${rotations}`,
    center: point(cx, cy),
    transforms,
    group: gens.length ? new PermGroup2(gens, n) : null
  });
}
var frac = (q) => {
  const f = q.numerator >= 0n ? q.numerator / q.denominator : -((-q.numerator + q.denominator - 1n) / q.denominator);
  return q.subtract(new Rational(f));
};
var isInt = (q) => q.denominator === 1n;
var R = (x) => x instanceof Rational ? x : num(x);

class LatticePattern {
  constructor({ gram, points, labels = null }) {
    this.gram = gram.map((r) => r.map(num));
    if (!N.eq(this.gram[0][1], this.gram[1][0]))
      refuse("bad-argument", "the Gram matrix is symmetric");
    this.points = points.map(([x, y]) => [frac(R(x)), frac(R(y))]);
    if (this.points.some(([x, y]) => !(x instanceof Rational) || !(y instanceof Rational)))
      refuse("bad-argument", "points in lattice coordinates must be rational");
    this.labels = labels ?? this.points.map(() => 0);
    this._keys = new Set(this.points.map((p, i) => `${this.labels[i]}|${p[0]}|${p[1]}`));
    if (this._keys.size !== this.points.length)
      refuse("bad-argument", "a point is listed twice");
  }
  latticeSymmetries() {
    const G = this.gram;
    const out = [];
    for (let a = -2;a <= 2; a++)
      for (let b = -2;b <= 2; b++)
        for (let c = -2;c <= 2; c++)
          for (let d = -2;d <= 2; d++) {
            const det = a * d - b * c;
            if (det !== 1 && det !== -1)
              continue;
            const M = [[a, b], [c, d]];
            const ok = [0, 1].every((i) => [0, 1].every((j) => {
              let s = ZERO;
              for (let k = 0;k < 2; k++)
                for (let l = 0;l < 2; l++)
                  s = N.add(s, N.mul(num(M[k][i] * M[l][j]), G[k][l]));
              return N.eq(s, G[i][j]);
            }));
            if (ok)
              out.push(M);
          }
    return out;
  }
  keeps(M, t) {
    return this.points.every(([x, y], i) => {
      const X = frac(x.multiply(Q(M[0][0])).add(y.multiply(Q(M[0][1]))).add(t[0]));
      const Y = frac(x.multiply(Q(M[1][0])).add(y.multiply(Q(M[1][1]))).add(t[1]));
      return this._keys.has(`${this.labels[i]}|${X}|${Y}`);
    });
  }
  symmetries() {
    const out = [];
    const [p0] = this.points;
    for (const M of this.latticeSymmetries()) {
      const seen = new Set;
      for (let j = 0;j < this.points.length; j++) {
        if (this.labels[j] !== this.labels[0])
          continue;
        const q = this.points[j];
        const t = [frac(q[0].subtract(p0[0].multiply(Q(M[0][0]))).subtract(p0[1].multiply(Q(M[0][1])))), frac(q[1].subtract(p0[0].multiply(Q(M[1][0]))).subtract(p0[1].multiply(Q(M[1][1]))))];
        const k = `${t[0]}|${t[1]}`;
        if (seen.has(k))
          continue;
        seen.add(k);
        if (this.keeps(M, t))
          out.push({ M, t });
      }
    }
    return out;
  }
}
var det2 = (M) => M[0][0] * M[1][1] - M[0][1] * M[1][0];
var tr2 = (M) => M[0][0] + M[1][1];
var rotationOrder = (M) => ({ 2: 1, [-2]: 2, [-1]: 3, 0: 4, 1: 6 })[tr2(M)];
var apply = (M, v) => [v[0].multiply(Q(M[0][0])).add(v[1].multiply(Q(M[0][1]))), v[0].multiply(Q(M[1][0])).add(v[1].multiply(Q(M[1][1])))];
var addv = (a, b) => [a[0].add(b[0]), a[1].add(b[1])];
var span = (k) => {
  const out = [];
  for (let a = -k;a <= k; a++)
    for (let b = -k;b <= k; b++)
      out.push([Q(a), Q(b)]);
  return out;
};
function wallpaperFacts(pat) {
  const ops = pat.symmetries();
  const rot = ops.filter((o) => det2(o.M) === 1);
  const refl = ops.filter((o) => det2(o.M) === -1);
  const n = Math.max(...rot.map((o) => rotationOrder(o.M)));
  const mirrorDirs = new Set;
  let properGlide = false;
  for (const o of refl) {
    for (const L of span(2)) {
      const t = addv(o.t, L);
      const g = addv(t, apply(o.M, t)).map((x) => x.divide(Q(2)));
      if (g[0].numerator === 0n && g[1].numerator === 0n)
        mirrorDirs.add(o.M.flat().join(","));
      else if (!(isInt(g[0]) && isInt(g[1])))
        properGlide = true;
    }
  }
  const centres = (order) => {
    const out = new Map;
    for (const o of rot) {
      if (rotationOrder(o.M) !== order)
        continue;
      const [[a, b], [c, d]] = [[1 - o.M[0][0], -o.M[0][1]], [-o.M[1][0], 1 - o.M[1][1]]];
      const det = a * d - b * c;
      for (const L of span(3)) {
        const r = addv(o.t, L);
        const cc = [frac(r[0].multiply(Q(d)).subtract(r[1].multiply(Q(b))).divide(Q(det))), frac(r[1].multiply(Q(a)).subtract(r[0].multiply(Q(c))).divide(Q(det)))];
        out.set(`${cc[0]}|${cc[1]}`, cc);
      }
    }
    return [...out.values()];
  };
  const onMirror = (c) => refl.some((o) => {
    const r = [c[0].subtract(apply(o.M, c)[0]).subtract(o.t[0]), c[1].subtract(apply(o.M, c)[1]).subtract(o.t[1])];
    return isInt(r[0]) && isInt(r[1]);
  });
  return { ops, n, reflections: refl.length > 0, mirrorDirections: mirrorDirs.size, properGlide, centres, onMirror };
}
function wallpaperGroup(pattern) {
  const pat = new LatticePattern(pattern);
  const f = wallpaperFacts(pat);
  const steps = [`the highest order of rotation is ${f.n}`];
  let name;
  const allOnMirrors = (order) => f.centres(order).every(f.onMirror);
  const mirrors = f.mirrorDirections > 0;
  steps.push(mirrors ? `there are mirrors in ${f.mirrorDirections} direction${f.mirrorDirections === 1 ? "" : "s"}` : f.reflections ? "there are glide reflections but no mirrors" : "there are no reflections or glide reflections");
  if (f.n === 1) {
    if (mirrors) {
      steps.push(f.properGlide ? "some glide axis is not a mirror" : "every glide axis is a mirror");
      name = f.properGlide ? "cm" : "pm";
    } else
      name = f.reflections ? "pg" : "p1";
  } else if (f.n === 2) {
    if (mirrors && f.mirrorDirections >= 2) {
      const on = allOnMirrors(2);
      steps.push(on ? "every half-turn centre is on a mirror" : "some half-turn centre is off the mirrors");
      name = on ? "pmm" : "cmm";
    } else if (mirrors)
      name = "pmg";
    else
      name = f.reflections ? "pgg" : "p2";
  } else if (f.n === 3) {
    if (mirrors) {
      const on = allOnMirrors(3);
      steps.push(on ? "every centre of a third turn is on a mirror" : "some centre of a third turn is off the mirrors");
      name = on ? "p3m1" : "p31m";
    } else
      name = "p3";
  } else if (f.n === 4) {
    if (mirrors) {
      const on = allOnMirrors(4);
      steps.push(on ? "the centres of quarter turns are on mirrors" : "the centres of quarter turns are off the mirrors");
      name = on ? "p4m" : "p4g";
    } else
      name = "p4";
  } else
    name = mirrors ? "p6m" : "p6";
  return Object.freeze({ name, orbifold: ORBIFOLD[name], pointGroupOrder: new Set(f.ops.map((o) => o.M.flat().join(","))).size, symmetries: f.ops.length, steps });
}
var ORBIFOLD = { p1: "o", p2: "2222", pm: "**", pg: "xx", cm: "*x", pmm: "*2222", pmg: "22*", pgg: "22x", cmm: "2*22", p3: "333", p3m1: "*333", p31m: "3*3", p4: "442", p4m: "*442", p4g: "4*2", p6: "632", p6m: "*632" };
var sq = [[1, 0], [0, 1]];
var rect = [[1, 0], [0, 2]];
var obl = [[1, "1/5"], ["1/5", "3/2"]];
var rhomb = [[5, -3], [-3, 5]];
var hex = [[1, "-1/2"], ["-1/2", 1]];
var gen = (M, t = [0, 0]) => ({ M, t: t.map((x) => R(x)) });
var R6 = [[1, -1], [1, 0]];
var R3 = [[0, -1], [1, -1]];
var R4 = [[0, -1], [1, 0]];
var H = [[-1, 0], [0, -1]];
var GROUPS = {
  p1: { gram: obl, gens: [] },
  p2: { gram: obl, gens: [gen(H)] },
  pm: { gram: rect, gens: [gen([[-1, 0], [0, 1]])] },
  pg: { gram: rect, gens: [gen([[-1, 0], [0, 1]], [0, "1/2"])] },
  cm: { gram: rhomb, gens: [gen([[0, 1], [1, 0]])] },
  pmm: { gram: rect, gens: [gen([[-1, 0], [0, 1]]), gen([[1, 0], [0, -1]])] },
  pmg: { gram: rect, gens: [gen([[-1, 0], [0, 1]]), gen(H, ["1/2", 0])] },
  pgg: { gram: rect, gens: [gen(H), gen([[-1, 0], [0, 1]], ["1/2", "1/2"])] },
  cmm: { gram: rhomb, gens: [gen([[0, 1], [1, 0]]), gen(H)] },
  p3: { gram: hex, gens: [gen(R3)] },
  p3m1: { gram: hex, gens: [gen(R3), gen([[0, -1], [-1, 0]])] },
  p31m: { gram: hex, gens: [gen(R3), gen([[0, 1], [1, 0]])] },
  p4: { gram: sq, gens: [gen(R4)] },
  p4m: { gram: sq, gens: [gen(R4), gen([[-1, 0], [0, 1]])] },
  p4g: { gram: sq, gens: [gen(R4), gen([[-1, 0], [0, 1]], ["1/2", "1/2"])] },
  p6: { gram: hex, gens: [gen(R6)] },
  p6m: { gram: hex, gens: [gen(R6), gen([[0, 1], [1, 0]])] }
};
function orbitPattern(name, seeds) {
  const g = GROUPS[name];
  if (!g)
    refuse("bad-argument", `the wallpaper groups are ${Object.keys(GROUPS).join(", ")}`);
  const points = [];
  const labels = [];
  const keys = new Set;
  seeds.forEach((s, label) => {
    const queue = [[frac(R(s[0])), frac(R(s[1]))]];
    while (queue.length) {
      const p = queue.pop();
      const k = `${label}|${p[0]}|${p[1]}`;
      if (keys.has(k))
        continue;
      keys.add(k);
      points.push(p);
      labels.push(label);
      for (const { M, t } of g.gens) {
        const q = addv(apply(M, p), t).map(frac);
        queue.push(q);
      }
      if (points.length > 500)
        refuse("too-large", "the orbit is too large");
    }
  });
  return { gram: g.gram, points, labels };
}
var wallpaper = Object.freeze({
  names: Object.freeze(Object.keys(GROUPS)),
  orbifold: Object.freeze(ORBIFOLD),
  pattern: (name, seeds = [["1/7", "2/11"]]) => orbitPattern(name, seeds),
  classify: wallpaperGroup
});
var FRIEZE = {
  p1: { conway: "hop", orbifold: "∞∞" },
  p11g: { conway: "step", orbifold: "∞x" },
  p1m1: { conway: "sidle", orbifold: "*∞∞" },
  p2: { conway: "spinning hop", orbifold: "22∞" },
  p2mg: { conway: "spinning sidle", orbifold: "2*∞" },
  p11m: { conway: "jump", orbifold: "∞*" },
  p2mm: { conway: "spinning jump", orbifold: "*22∞" }
};
function friezeGroup({ points, period = 1, labels = null }) {
  const T = num(period);
  if (!(T instanceof Rational) || N.sign(T) <= 0)
    refuse("bad-argument", "the period is a positive rational");
  const P = points.map(([x, y]) => [num(x), num(y)]);
  if (P.some(([x, y]) => !(x instanceof Rational) || !(y instanceof Rational)))
    refuse("bad-argument", "frieze points are rational");
  const lab = labels ?? P.map(() => 0);
  const red = (x) => frac(x.divide(T)).multiply(T);
  const keys = new Set(P.map(([x, y], i) => `${lab[i]}|${red(x)}|${y}`));
  const ys = P.map((p) => p[1]);
  const lo = ys.reduce((a, b) => a.compareTo(b) <= 0 ? a : b);
  const hi = ys.reduce((a, b) => a.compareTo(b) >= 0 ? a : b);
  const c = lo.add(hi).divide(Q(2));
  const keeps = (f) => P.every((p, i) => {
    const [x, y] = f(p);
    return keys.has(`${lab[i]}|${red(x)}|${y}`);
  });
  const flipY = (y) => c.add(c).subtract(y);
  const horizontalMirror = keeps(([x, y]) => [x, flipY(y)]);
  const glide = !horizontalMirror && keeps(([x, y]) => [x.add(T.divide(Q(2))), flipY(y)]);
  const cands = new Set;
  const twoA = [];
  for (const q of P) {
    const s = red(P[0][0].add(q[0]));
    if (!cands.has(String(s))) {
      cands.add(String(s));
      twoA.push(s);
    }
  }
  const mirrorAt = twoA.find((s) => keeps(([x, y]) => [s.subtract(x), y]));
  const halfTurnAt = twoA.find((s) => keeps(([x, y]) => [s.subtract(x), flipY(y)]));
  const verticalMirror = mirrorAt !== undefined;
  const halfTurn = halfTurnAt !== undefined;
  let name;
  if (horizontalMirror)
    name = verticalMirror ? "p2mm" : "p11m";
  else if (verticalMirror)
    name = halfTurn || glide ? "p2mg" : "p1m1";
  else if (halfTurn)
    name = "p2";
  else
    name = glide ? "p11g" : "p1";
  return Object.freeze({
    name,
    ...FRIEZE[name],
    horizontalMirror,
    verticalMirror,
    halfTurn,
    glide,
    mirrorAt: verticalMirror ? mirrorAt.divide(Q(2)) : null,
    halfTurnAt: halfTurn ? [halfTurnAt.divide(Q(2)), c] : null,
    centreLine: c
  });
}
var friezes = Object.freeze(Object.fromEntries(Object.entries(FRIEZE).map(([k, v]) => [k, Object.freeze({ name: k, ...v })])));
// ../shelf/geo/src/tilings.js
var q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
var polygonAngle = (n) => {
  if (!Number.isInteger(n) || n < 3)
    refuse("bad-argument", "a polygon has at least three sides");
  return q(n - 2, 2 * n);
};
var canonical = (seq) => {
  const rots = [];
  for (const s of [seq, [...seq].reverse()])
    for (let r = 0;r < s.length; r++)
      rots.push([...s.slice(r), ...s.slice(0, r)]);
  rots.sort((a, b) => {
    for (let i = 0;i < a.length; i++)
      if (a[i] !== b[i])
        return a[i] - b[i];
    return 0;
  });
  return rots[0];
};
function vertexTypes() {
  const out = new Map;
  const full = q(1);
  const rec = (seq, sum) => {
    if (sum.equals(full) && seq.length >= 3) {
      perms(seq).forEach((p) => {
        const c = canonical(p);
        out.set(c.join("."), c);
      });
      return;
    }
    if (seq.length >= 6 || sum.compareTo(full) >= 0)
      return;
    const rest = full.subtract(sum);
    const start = seq.length ? seq[seq.length - 1] : 3;
    let m = Math.max(1, 3 - seq.length);
    if (rest.compareTo(q(1, 2)) >= 0)
      m = Math.max(m, 2);
    for (let n = start;polygonAngle(n).multiply(q(m)).compareTo(rest) <= 0; n++)
      rec([...seq, n], sum.add(polygonAngle(n)));
  };
  rec([], q(0));
  return [...out.values()].sort((a, b) => a.length - b.length || a.join(".").localeCompare(b.join("."), undefined, { numeric: true }));
}
function perms(arr) {
  if (arr.length <= 1)
    return [arr];
  const out = [];
  const seen = new Set;
  arr.forEach((x, i) => {
    if (seen.has(x))
      return;
    seen.add(x);
    for (const p of perms([...arr.slice(0, i), ...arr.slice(i + 1)]))
      out.push([x, ...p]);
  });
  return out;
}
var UNIFORM = new Set(["3.3.3.3.3.3", "4.4.4.4", "6.6.6", "3.6.3.6", "3.12.12", "4.6.12", "4.8.8", "3.4.6.4", "3.3.3.3.6", "3.3.3.4.4", "3.3.4.3.4"]);
function uniformTiling(type) {
  const seq = typeof type === "string" ? type.split(".").map(Number) : [...type];
  const sum = seq.reduce((s, n) => s.add(polygonAngle(n)), q(0));
  if (!sum.equals(q(1)))
    return Object.freeze({ type: seq.join("."), fits: false, uniform: false, reason: `the angles add up to ${sum} of a full turn, not 1` });
  const c = canonical(seq).join(".");
  for (const n of new Set(seq)) {
    if (n % 2 === 0)
      continue;
    const pairs = [];
    seq.forEach((m, i) => {
      if (m === n)
        pairs.push([seq[(i - 1 + seq.length) % seq.length], seq[(i + 1) % seq.length]]);
    });
    if (!closedWalk(pairs, n)) {
      const shown = [...new Set(pairs.map((p) => `${p[0]} and ${p[1]}`))].join(", or ");
      return Object.freeze({ type: c, fits: true, uniform: false, reason: `round a ${n}-gon the polygons on its edges would have to alternate (its neighbours at a vertex are ${shown}), and ${n} is odd` });
    }
  }
  if (!UNIFORM.has(c))
    refuse("internal", `no argument for ${c}`);
  return Object.freeze({ type: c, fits: true, uniform: true, reason: "the tiling exists: one of the 3 regular and 8 semiregular tilings (Kepler, 1619)" });
}
function closedWalk(pairs, n) {
  const nodes = [...new Set(pairs.flat())];
  const idx = new Map(nodes.map((x, i) => [x, i]));
  const k = nodes.length;
  const A = Array.from({ length: k }, () => new Array(k).fill(false));
  for (const [a, b] of pairs) {
    A[idx.get(a)][idx.get(b)] = true;
    A[idx.get(b)][idx.get(a)] = true;
  }
  for (let s0 = 0;s0 < k; s0++) {
    let cur = new Array(k).fill(false);
    cur[s0] = true;
    for (let step = 0;step < n; step++) {
      const nxt = new Array(k).fill(false);
      for (let i = 0;i < k; i++)
        if (cur[i]) {
          for (let j = 0;j < k; j++)
            if (A[i][j])
              nxt[j] = true;
        }
      cur = nxt;
    }
    if (cur[s0])
      return true;
  }
  return false;
}
function regularTilings() {
  const out = [];
  for (let p = 3;p <= 6; p++)
    for (let qq = 3;qq <= 6; qq++)
      if ((p - 2) * (qq - 2) === 4)
        out.push({ p, q: qq, symbol: `{${p}, ${qq}}`, dual: `{${qq}, ${p}}` });
  return out;
}
var TAU = 2 * Math.PI;
var EPS = 0.0000001;
var wrap2 = (a) => (a % TAU + TAU) % TAU;
var sameAngle = (a, b) => {
  const d = Math.abs(wrap2(a) - wrap2(b));
  return d < 0.000001 || TAU - d < 0.000001;
};
var interior = (n) => Math.PI * (n - 2) / n;
function tilingPatch(type, { radius = 5, maxPolygons = 4000 } = {}) {
  const seq = typeof type === "string" ? type.split(".").map(Number) : [...type];
  const sum = seq.reduce((s, n) => s + interior(n), 0);
  if (Math.abs(sum - TAU) > 0.000000001)
    refuse("bad-argument", `${seq.join(".")} does not fill the angle round a point`);
  const variants = [];
  for (const s of [seq, [...seq].reverse()])
    for (let r = 0;r < s.length; r++)
      variants.push([...s.slice(r), ...s.slice(0, r)]);
  const verts = new Map;
  const key = (p) => `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)}`;
  const vertexAt = (p) => {
    const k = key(p);
    if (!verts.has(k))
      verts.set(k, { p, corners: [] });
    return verts.get(k);
  };
  const polygons = [];
  const grid = new Map;
  const cell = (p) => `${Math.floor(p[0] / 2)},${Math.floor(p[1] / 2)}`;
  const near = (c) => {
    const [i, j] = cell(c).split(",").map(Number);
    const out = [];
    for (let a = -1;a <= 1; a++)
      for (let b = -1;b <= 1; b++)
        out.push(...grid.get(`${i + a},${j + b}`) ?? []);
    return out;
  };
  const strictlyInside = (q, poly) => {
    const P = poly.points;
    for (let i = 0;i < P.length; i++) {
      const [a, b] = [P[i], P[(i + 1) % P.length]];
      if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) < EPS)
        return false;
    }
    return true;
  };
  const place = (v, start, n) => {
    const beta = TAU / n;
    const pts = [v.p];
    for (let k = 1;k < n; k++) {
      const [x, y] = pts[k - 1];
      const d = start + (k - 1) * beta;
      pts.push([x + Math.cos(d), y + Math.sin(d)]);
    }
    const c = pts.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]);
    for (const o of near(c)) {
      if (Math.hypot(o.centre[0] - c[0], o.centre[1] - c[1]) < 0.000001)
        return "duplicate";
      if (strictlyInside(c, o) || strictlyInside(o.centre, { points: pts }) || pts.some((q) => strictlyInside(q, o)) || o.points.some((q) => strictlyInside(q, { points: pts })))
        return "overlap";
    }
    const poly = { n, points: pts, centre: c };
    polygons.push(poly);
    const g = cell(c);
    if (!grid.has(g))
      grid.set(g, []);
    grid.get(g).push(poly);
    for (let k = 0;k < n; k++) {
      const out = start + k * beta;
      vertexAt(pts[k]).corners.push({ start: wrap2(out), n });
    }
    return "ok";
  };
  const completions = (v) => {
    const cs = v.corners;
    const base = cs[0];
    const found = new Map;
    for (const c of variants)
      for (let i = 0;i < c.length; i++) {
        if (c[i] !== base.n)
          continue;
        const wedges = [];
        let a = base.start;
        for (let k = 0;k < c.length; k++) {
          const n = c[(i + k) % c.length];
          wedges.push({ start: wrap2(a), n });
          a += interior(n);
        }
        const used = new Set;
        let fits = true;
        for (const x of cs) {
          const w = wedges.findIndex((y, j) => !used.has(j) && y.n === x.n && sameAngle(y.start, x.start));
          if (w < 0) {
            fits = false;
            break;
          }
          used.add(w);
        }
        if (!fits)
          continue;
        const rest = wedges.filter((_, j) => !used.has(j));
        const k = rest.map((w) => `${Math.round(w.start * 1e6)}:${w.n}`).sort().join("|");
        found.set(k, rest);
      }
    return [...found.values()];
  };
  const full = (v) => Math.abs(v.corners.reduce((s, c) => s + interior(c.n), 0) - TAU) < 0.000000001;
  let choices = 0;
  {
    const v = vertexAt([0, 0]);
    let a = 0;
    for (const n of seq) {
      place(v, a, n);
      a += interior(n);
    }
    choices++;
  }
  const fail = (reason) => Object.freeze({ type: seq.join("."), ok: false, reason, polygons: polygons.map(({ n, points }) => ({ n, points })), vertices: verts.size, choices });
  for (;; ) {
    if (polygons.length > maxPolygons)
      return fail(`more than ${maxPolygons} polygons`);
    const open = [...verts.values()].filter((v) => Math.hypot(...v.p) <= radius && !full(v)).sort((a, b) => Math.hypot(...a.p) - Math.hypot(...b.p));
    if (!open.length)
      break;
    let progress = false;
    let ambiguous = null;
    for (const v of open) {
      if (full(v))
        continue;
      const ways = completions(v);
      if (!ways.length)
        return fail(`no arrangement of ${seq.join(".")} fits the polygons already round the vertex at (${v.p.map((x) => x.toFixed(3)).join(", ")})`);
      if (ways.length > 1) {
        ambiguous ??= [v, ways[0]];
        continue;
      }
      for (const w of ways[0]) {
        const r = place(v, w.start, w.n);
        if (r === "overlap")
          return fail(`a ${w.n}-gon at (${v.p.map((x) => x.toFixed(3)).join(", ")}) would overlap another polygon`);
      }
      progress = true;
    }
    if (!progress) {
      if (!ambiguous)
        break;
      choices++;
      for (const w of ambiguous[1]) {
        const r = place(ambiguous[0], w.start, w.n);
        if (r === "overlap")
          return fail(`a ${w.n}-gon at (${ambiguous[0].p.map((x) => x.toFixed(3)).join(", ")}) would overlap another polygon`);
      }
    }
  }
  const want = canonical(seq).join(".");
  for (const v of verts.values()) {
    if (Math.hypot(...v.p) > radius - 2)
      continue;
    const order = [...v.corners].sort((a, b) => a.start - b.start).map((c) => c.n);
    if (!full(v) || canonical(order).join(".") !== want)
      return fail(`the vertex at (${v.p.map((x) => x.toFixed(3)).join(", ")}) has type ${order.join(".")}`);
  }
  return Object.freeze({ type: want, ok: true, polygons: polygons.map(({ n, points }) => ({ n, points })), vertices: verts.size, choices });
}
// ../shelf/geo/src/sphere.js
var dot33 = (u, v) => N.sum(N.mul(u[0], v[0]), N.mul(u[1], v[1]), N.mul(u[2], v[2]));
var cross33 = (u, v) => [N.sub(N.mul(u[1], v[2]), N.mul(u[2], v[1])), N.sub(N.mul(u[2], v[0]), N.mul(u[0], v[2])), N.sub(N.mul(u[0], v[1]), N.mul(u[1], v[0]))];
var scale32 = (u, k) => u.map((c) => N.mul(c, k));
var isZero33 = (u) => u.every(N.isZero);
var unit3 = (u) => {
  const n2 = dot33(u, u);
  if (N.isZero(n2))
    refuse("degenerate", "the zero vector has no direction");
  return N.eq(n2, ONE) ? u : scale32(u, N.div(ONE, N.sqrt(n2)));
};
var det33 = (a, b, c) => dot33(a, cross33(b, c));
var mulM = (A, B) => A.map((r) => [0, 1, 2].map((j) => N.sum(N.mul(r[0], B[0][j]), N.mul(r[1], B[1][j]), N.mul(r[2], B[2][j]))));
var mulV = (A, v) => A.map((r) => dot33(r, v));
var I3 = () => [[ONE, ZERO, ZERO], [ZERO, ONE, ZERO], [ZERO, ZERO, ONE]];

class SPoint {
  constructor(x, y, z) {
    this.v = [num(x), num(y), num(z)];
    if (!N.eq(dot33(this.v, this.v), ONE))
      refuse("not-on-sphere", "x² + y² + z² must be 1; spoint(x, y, z) scales a vector onto the sphere");
  }
  get x() {
    return this.v[0];
  }
  get y() {
    return this.v[1];
  }
  get z() {
    return this.v[2];
  }
  get antipode() {
    return new SPoint(...this.v.map(N.neg));
  }
  equals(o) {
    return this.v.every((c, i) => N.eq(c, o.v[i]));
  }
  isAntipodeOf(o) {
    return this.v.every((c, i) => N.eq(c, N.neg(o.v[i])));
  }
  dot(o) {
    return dot33(this.v, sp(o).v);
  }
  distanceTo(o) {
    return Angle.ofCos(this.dot(o));
  }
  get latLon() {
    const [x, y, z] = this.v;
    const r = N.sqrt(N.add(N.sq(x), N.sq(y)));
    const lat = new Angle(r, z);
    const lon = N.isZero(r) ? Angle.ZERO : new Angle(N.div(x, r), N.div(y, r));
    return { lat, lon };
  }
  get stereographic() {
    const [x, y, z] = this.v;
    if (N.eq(z, ONE))
      refuse("north-pole", "the north pole projects to infinity");
    const k = N.div(ONE, N.sub(ONE, z));
    return new Point(N.mul(x, k), N.mul(y, k));
  }
  toNumbers() {
    return this.v.map(N.toNumber);
  }
  toString() {
    return `(${this.v.map((c) => N.text(c)).join(", ")})`;
  }
}
function spoint(x, y, z) {
  if (x instanceof SPoint)
    return x;
  const v = (Array.isArray(x) ? x : [x, y, z]).map(num);
  return new SPoint(...unit3(v));
}
var sp = spoint;
function latLon(lat, lon) {
  const [a, b] = [angle(lat), angle(lon)];
  return new SPoint(N.mul(a.cos, b.cos), N.mul(a.cos, b.sin), a.sin);
}
function fromStereographic(p) {
  const [X, Y] = Array.isArray(p) ? p.map(num) : [p.x, p.y];
  const s = N.add(N.sq(X), N.sq(Y));
  const d = N.add(s, ONE);
  return new SPoint(N.div(N.mul(TWO, X), d), N.div(N.mul(TWO, Y), d), N.div(N.sub(s, ONE), d));
}
var northPole = () => new SPoint(0, 0, 1);

class GreatCircle {
  constructor(n) {
    this.n = n.map(num);
    if (isZero33(this.n))
      refuse("degenerate", "a great circle needs two points that are neither equal nor opposite");
  }
  contains(p) {
    return N.isZero(dot33(this.n, sp(p).v));
  }
  side(p) {
    return N.sign(dot33(this.n, sp(p).v));
  }
  get poles() {
    const u = unit3(this.n);
    return [new SPoint(...u), new SPoint(...u.map(N.neg))];
  }
  equals(o) {
    return isZero33(cross33(this.n, o.n));
  }
  meet(o) {
    const w = cross33(this.n, o.n);
    if (isZero33(w))
      refuse("same-circle", "the two great circles are the same");
    const u = unit3(w);
    return [new SPoint(...u), new SPoint(...u.map(N.neg))];
  }
  angleWith(o) {
    const c = N.div(N.abs(dot33(this.n, o.n)), N.sqrt(N.mul(dot33(this.n, this.n), dot33(o.n, o.n))));
    return Angle.ofCos(c);
  }
  isPerpendicularTo(o) {
    return N.isZero(dot33(this.n, o.n));
  }
  perpendicularThrough(p) {
    const w = cross33(this.n, sp(p).v);
    if (isZero33(w))
      refuse("pole", "the point is a pole of the circle: every great circle through it is perpendicular");
    return new GreatCircle(w);
  }
  distanceTo(p) {
    const s = N.div(N.abs(dot33(this.n, sp(p).v)), N.sqrt(dot33(this.n, this.n)));
    return new Angle(N.sqrt(N.sub(ONE, N.sq(s))), s);
  }
  get reflection() {
    const n = this.n;
    const k = N.div(TWO, dot33(n, n));
    return new SIsometry(I3().map((r, i) => r.map((c, j) => N.sub(c, N.mul(k, N.mul(n[i], n[j]))))));
  }
  parallelsThrough(p) {
    const P = sp(p);
    const e = [[ONE, ZERO, ZERO], [ZERO, ONE, ZERO], [ZERO, ZERO, ONE]].map((b) => cross33(P.v, b)).find((w) => !isZero33(w) && !isZero33(cross33(w, this.n)));
    const sample = new GreatCircle(e);
    const out = [];
    out.count = 0;
    out.reason = "any two great circles meet in two opposite points";
    out.witness = { line: sample, meets: sample.meet(this) };
    return out;
  }
  toString() {
    return `great circle ⟂ (${this.n.map((c) => N.text(c)).join(", ")})`;
  }
}
function greatCircle(a, b) {
  if (b === undefined)
    return new GreatCircle(sp(a).v);
  return new GreatCircle(cross33(sp(a).v, sp(b).v));
}
var equator = () => new GreatCircle([ZERO, ZERO, ONE]);

class SCircle {
  constructor(center, cosRadius) {
    this.center = sp(center);
    this.cosRadius = num(cosRadius);
    if (N.cmp(N.abs(this.cosRadius), ONE) > 0)
      refuse("bad-circle", "the cosine of the radius lies between −1 and 1");
  }
  get radius() {
    return Angle.ofCos(this.cosRadius);
  }
  contains(p) {
    return N.eq(this.center.dot(p), this.cosRadius);
  }
  get circumference() {
    return piTimes(N.mul(TWO, this.radius.sin));
  }
  get area() {
    return piTimes(N.mul(TWO, N.sub(ONE, this.cosRadius)));
  }
  get isGreat() {
    return N.isZero(this.cosRadius);
  }
  toString() {
    return `circle about ${this.center} of radius ${this.radius.text}`;
  }
}
function scircle(center, through) {
  const c = sp(center);
  if (through instanceof SPoint || Array.isArray(through))
    return new SCircle(c, c.dot(through));
  if (through && "radius" in through)
    return new SCircle(c, angle(through.radius).cos);
  if (through && "cos" in through)
    return new SCircle(c, through.cos);
  refuse("bad-circle", "give a point on the circle, { radius } as a fraction of a turn, or { cos }");
}

class STriangle {
  constructor(A, B, C) {
    [this.A, this.B, this.C] = [sp(A), sp(B), sp(C)];
    this.det = det33(this.A.v, this.B.v, this.C.v);
    if (N.isZero(this.det))
      refuse("degenerate", "the three points lie on one great circle");
  }
  get vertices() {
    return [this.A, this.B, this.C];
  }
  get sides() {
    return this._sides ??= { a: this.B.distanceTo(this.C), b: this.C.distanceTo(this.A), c: this.A.distanceTo(this.B) };
  }
  get angles() {
    if (this._angles)
      return this._angles;
    const at = (P, Q1, R) => {
      const u = cross33(P.v, Q1.v);
      const w = cross33(P.v, R.v);
      return Angle.ofCos(N.div(dot33(u, w), N.sqrt(N.mul(dot33(u, u), dot33(w, w)))));
    };
    return this._angles = { A: at(this.A, this.B, this.C), B: at(this.B, this.C, this.A), C: at(this.C, this.A, this.B) };
  }
  get angleSum() {
    const { A, B, C } = this.angles;
    return A.add(B).add(C);
  }
  get excess() {
    return this._excess ??= this.angleSum.sub(Angle.PI);
  }
  get area() {
    return this.excess;
  }
  get fractionOfSphere() {
    const t = this.excess.turns;
    return t === null ? null : t.divide(TWO);
  }
  get perimeter() {
    const { a, b, c } = this.sides;
    return a.add(b).add(c);
  }
  get polar() {
    const s = N.sign(this.det);
    const pole = (P, Q1) => {
      const u = unit3(cross33(P.v, Q1.v));
      return new SPoint(...s > 0 ? u : u.map(N.neg));
    };
    return new STriangle(pole(this.B, this.C), pole(this.C, this.A), pole(this.A, this.B));
  }
  get sidesAsCircles() {
    return { a: greatCircle(this.B, this.C), b: greatCircle(this.C, this.A), c: greatCircle(this.A, this.B) };
  }
  classify() {
    const { A, B, C } = this.angles;
    const { a, b, c } = this.sides;
    const right = [A, B, C].filter((x) => x.isRight).length;
    const equal = Number(a.equals(b)) + Number(b.equals(c)) + Number(c.equals(a));
    return { rightAngles: right, sides: equal === 3 ? "equilateral" : equal === 1 ? "isosceles" : "scalene" };
  }
  checks() {
    const { a, b, c } = this.sides;
    const { A, B, C } = this.angles;
    const cosines = [[a, b, c, A], [b, c, a, B], [c, a, b, C]].every(([x, y, z, X]) => N.eq(x.cos, N.add(N.mul(y.cos, z.cos), N.mul(N.mul(y.sin, z.sin), X.cos))));
    const second = [[A, B, C, a], [B, C, A, b], [C, A, B, c]].every(([X, Y, Z, x]) => N.eq(X.cos, N.add(N.neg(N.mul(Y.cos, Z.cos)), N.mul(N.mul(Y.sin, Z.sin), x.cos))));
    const sines = N.eq(N.mul(A.sin, b.sin), N.mul(B.sin, a.sin)) && N.eq(N.mul(B.sin, c.sin), N.mul(C.sin, b.sin));
    const p = this.polar;
    const polar = [[p.sides.a, A], [p.sides.b, B], [p.sides.c, C]].every(([s, X]) => N.eq(s.cos, N.neg(X.cos)));
    const den = N.sum(ONE, this.A.dot(this.B), this.B.dot(this.C), this.C.dot(this.A));
    const E = this.excess;
    const excess = N.isZero(den) ? N.eq(E.cos, Q(-1)) : (() => {
      const t = N.div(N.abs(this.det), den);
      const d = N.add(ONE, N.sq(t));
      return N.eq(E.cos, N.div(N.sub(ONE, N.sq(t)), d)) && N.eq(E.sin, N.div(N.mul(TWO, t), d));
    })();
    return { lawOfCosines: cosines, secondLawOfCosines: second, lawOfSines: sines, polar, excess, all: cosines && second && sines && polar && excess };
  }
  toString() {
    return `spherical triangle ${this.A} ${this.B} ${this.C}`;
  }
}
var striangle = (a, b, c) => new STriangle(a, b, c);
var lune = (a) => {
  const x = angle(a);
  return x.add(x);
};

class SIsometry {
  constructor(matrix) {
    this.matrix = matrix.map((r) => r.map(num));
    const M = this.matrix;
    const T = [0, 1, 2].map((i) => [0, 1, 2].map((j) => M[j][i]));
    const P = mulM(T, M);
    if (!P.every((r, i) => r.every((c, j) => N.eq(c, i === j ? ONE : ZERO))))
      refuse("not-isometry", "the matrix is not orthogonal");
  }
  apply(x) {
    if (x instanceof SPoint)
      return new SPoint(...mulV(this.matrix, x.v));
    if (x instanceof GreatCircle)
      return new GreatCircle(mulV(this.matrix, x.n));
    if (x instanceof STriangle)
      return new STriangle(...x.vertices.map((p) => this.apply(p)));
    if (x instanceof SCircle)
      return new SCircle(this.apply(x.center), x.cosRadius);
    return this.apply(sp(x));
  }
  then(o) {
    return new SIsometry(mulM(o.matrix, this.matrix));
  }
  get inverse() {
    const M = this.matrix;
    return new SIsometry([0, 1, 2].map((i) => [0, 1, 2].map((j) => M[j][i])));
  }
  get determinant() {
    return det33(...this.matrix);
  }
  equals(o) {
    return this.matrix.every((r, i) => r.every((c, j) => N.eq(c, o.matrix[i][j])));
  }
  classify() {
    const M = this.matrix;
    const direct = N.sign(this.determinant) > 0;
    const R = direct ? M : M.map((r) => r.map(N.neg));
    const tr = N.sum(R[0][0], R[1][1], R[2][2]);
    const c = N.div(N.sub(tr, ONE), TWO);
    const w = [N.sub(R[2][1], R[1][2]), N.sub(R[0][2], R[2][0]), N.sub(R[1][0], R[0][1])];
    let axis = null;
    let ang;
    if (!isZero33(w)) {
      axis = new SPoint(...unit3(w));
      ang = Angle.ofCos(c);
    } else if (N.eq(c, ONE))
      ang = Angle.ZERO;
    else {
      const S = R.map((r, i) => r.map((x, j) => N.add(x, i === j ? ONE : ZERO)));
      const col = [0, 1, 2].map((j) => [S[0][j], S[1][j], S[2][j]]).find((v) => !isZero33(v));
      axis = new SPoint(...unit3(col));
      ang = Angle.PI;
    }
    if (direct)
      return ang.isZero ? { kind: "identity" } : { kind: "rotation", axis, angle: ang };
    if (N.eq(c, Q(-1)))
      return { kind: "reflection", mirror: new GreatCircle(axis.v) };
    const turn = ang.isZero ? Angle.PI : ang.sub(Angle.PI);
    return { kind: "rotary reflection", axis: axis ?? null, angle: turn.approx < 0 ? turn.neg() : turn, antipodal: ang.isZero };
  }
  toString() {
    const k = this.classify();
    return k.kind === "rotation" ? `rotation by ${k.angle.text} about ${k.axis}` : k.kind;
  }
}
function srotation(axis, turns) {
  const u = sp(axis).v;
  const a = angle(turns);
  const [c, s] = [a.cos, a.sin];
  const k = N.sub(ONE, c);
  const K = [[ZERO, N.neg(u[2]), u[1]], [u[2], ZERO, N.neg(u[0])], [N.neg(u[1]), u[0], ZERO]];
  return new SIsometry(I3().map((r, i) => r.map((e, j) => N.sum(N.mul(c, e), N.mul(s, K[i][j]), N.mul(k, N.mul(u[i], u[j]))))));
}
var antipodalMap = () => new SIsometry(I3().map((r) => r.map(N.neg)));
// ../shelf/geo/src/hyperbolic.js
var B = (p, q) => N.sub(N.mul(p[0], q[0]), N.add(N.mul(p[1], q[1]), N.mul(p[2], q[2])));
var cross34 = (u, v) => [N.sub(N.mul(u[1], v[2]), N.mul(u[2], v[1])), N.sub(N.mul(u[2], v[0]), N.mul(u[0], v[2])), N.sub(N.mul(u[0], v[1]), N.mul(u[1], v[0]))];
var lcross = (u, v) => {
  const w = cross34(u, v);
  return [w[0], N.neg(w[1]), N.neg(w[2])];
};
var add32 = (u, v) => u.map((c, i) => N.add(c, v[i]));
var sub32 = (u, v) => u.map((c, i) => N.sub(c, v[i]));
var scale33 = (u, k) => u.map((c) => N.mul(c, k));
var isZero34 = (u) => u.every(N.isZero);
var mulM2 = (A, M) => A.map((r) => [0, 1, 2].map((j) => N.sum(N.mul(r[0], M[0][j]), N.mul(r[1], M[1][j]), N.mul(r[2], M[2][j]))));
var mulV2 = (A, v) => A.map((r) => N.sum(N.mul(r[0], v[0]), N.mul(r[1], v[1]), N.mul(r[2], v[2])));
var det34 = (M) => N.sum(...[0, 1, 2].map((i) => N.mul(M[0][i], N.sub(N.mul(M[1][(i + 1) % 3], M[2][(i + 2) % 3]), N.mul(M[1][(i + 2) % 3], M[2][(i + 1) % 3])))));
var I32 = () => [[ONE, ZERO, ZERO], [ZERO, ONE, ZERO], [ZERO, ZERO, ONE]];
var UNIT = new Circle(new Point(0, 0), ONE);

class HPoint {
  constructor(t, x, y) {
    this.v = [num(t), num(x), num(y)];
    if (N.sign(this.v[0]) <= 0 || !N.eq(B(this.v, this.v), ONE))
      refuse("not-on-hyperboloid", "t² − x² − y² must be 1 with t > 0");
  }
  get hyperboloid() {
    return this.v;
  }
  get disc() {
    const k = N.div(ONE, N.add(ONE, this.v[0]));
    return new Point(N.mul(this.v[1], k), N.mul(this.v[2], k));
  }
  get klein() {
    return new Point(N.div(this.v[1], this.v[0]), N.div(this.v[2], this.v[0]));
  }
  get halfPlane() {
    const { x: u, y: w } = this.disc;
    const D = N.add(N.sq(N.sub(ONE, u)), N.sq(w));
    return new Point(N.div(N.mul(Q(-2), w), D), N.div(N.sub(ONE, N.add(N.sq(u), N.sq(w))), D));
  }
  equals(o) {
    return o instanceof HPoint && this.v.every((c, i) => N.eq(c, o.v[i]));
  }
  distanceTo(o) {
    return Length.ofCosh(B(this.v, hp(o).v));
  }
  toString() {
    return `${this.disc} in the disc`;
  }
}
function hpoint(x, y) {
  if (x instanceof HPoint)
    return x;
  const [u, w] = x instanceof Point ? [x.x, x.y] : Array.isArray(x) ? x.map(num) : [num(x), num(y)];
  const s = N.add(N.sq(u), N.sq(w));
  if (N.cmp(s, ONE) >= 0)
    refuse("outside", "a point of the disc has x² + y² < 1; the circle itself is made of ideal points (ideal(x, y))");
  const d = N.sub(ONE, s);
  return new HPoint(N.div(N.add(ONE, s), d), N.div(N.mul(TWO, u), d), N.div(N.mul(TWO, w), d));
}
var hp = hpoint;
var xy = (x, y) => x instanceof Point ? [x.x, x.y] : Array.isArray(x) ? x.map(num) : [num(x), num(y)];
function fromKlein(x, y) {
  const [u, w] = xy(x, y);
  const s = N.add(N.sq(u), N.sq(w));
  if (N.cmp(s, ONE) >= 0)
    refuse("outside", "a point of the Klein disc has x² + y² < 1");
  const t = N.div(ONE, N.sqrt(N.sub(ONE, s)));
  return new HPoint(t, N.mul(u, t), N.mul(w, t));
}
function fromHalfPlane(x, y) {
  const [X, Y] = xy(x, y);
  if (N.sign(Y) <= 0)
    refuse("outside", "a point of the half-plane has y > 0; the real axis is made of ideal points");
  const D = N.add(N.sq(X), N.sq(N.add(Y, ONE)));
  return hpoint(N.div(N.sub(N.add(N.sq(X), N.sq(Y)), ONE), D), N.div(N.mul(Q(-2), X), D));
}
var fromHyperboloid = (t, x, y) => Array.isArray(t) ? new HPoint(...t) : new HPoint(t, x, y);
var horigin = () => new HPoint(1, 0, 0);

class HIdeal {
  constructor(x, y) {
    this.x = num(x);
    this.y = num(y);
    if (!N.eq(N.add(N.sq(this.x), N.sq(this.y)), ONE))
      refuse("not-ideal", "an ideal point has x² + y² = 1");
  }
  get v() {
    return [ONE, this.x, this.y];
  }
  get disc() {
    return new Point(this.x, this.y);
  }
  get klein() {
    return this.disc;
  }
  get halfPlane() {
    if (N.eq(this.x, ONE))
      return null;
    return N.div(N.mul(Q(-2), this.y), N.add(N.sq(N.sub(ONE, this.x)), N.sq(this.y)));
  }
  equals(o) {
    return o instanceof HIdeal && N.eq(this.x, o.x) && N.eq(this.y, o.y);
  }
  toString() {
    return `ideal point ${this.disc}`;
  }
}
function ideal(x, y) {
  if (x instanceof HIdeal)
    return x;
  if (y === undefined && !Array.isArray(x) && !(x instanceof Point)) {
    const a = angle(x);
    return new HIdeal(a.cos, a.sin);
  }
  const [u, w] = xy(x, y);
  const r = N.sqrt(N.add(N.sq(u), N.sq(w)));
  if (N.isZero(r))
    refuse("degenerate", "the zero vector has no direction");
  return new HIdeal(N.div(u, r), N.div(w, r));
}
var anyPoint = (p) => p instanceof HPoint || p instanceof HIdeal ? p : hp(p);
var idealOf = (w) => new HIdeal(N.div(w[1], w[0]), N.div(w[2], w[0]));
var pointOf = (w) => {
  const n2 = B(w, w);
  const k = N.div(ONE, N.sqrt(n2));
  return new HPoint(...scale33(w, N.sign(w[0]) < 0 ? N.neg(k) : k));
};

class HLine {
  constructor(n) {
    this.n = n.map(num);
    this.norm2 = N.neg(B(this.n, this.n));
    if (N.sign(this.norm2) <= 0)
      refuse("degenerate", "a line needs two different points, not both ideal and equal");
  }
  contains(p) {
    return N.isZero(B(this.n, anyPoint(p).v));
  }
  side(p) {
    return N.sign(B(this.n, anyPoint(p).v));
  }
  equals(o) {
    return isZero34(cross34(this.n, o.n));
  }
  get klein() {
    return new Line(N.neg(this.n[1]), N.neg(this.n[2]), this.n[0]);
  }
  get ends() {
    return this._ends ??= meet(this.klein, UNIT).map((p) => new HIdeal(p.x, p.y));
  }
  get disc() {
    const [a, b, c] = this.n;
    if (N.isZero(a))
      return new Line(b, c, ZERO);
    const center = new Point(N.div(b, a), N.div(c, a));
    return new Circle(center, N.sub(N.add(N.sq(center.x), N.sq(center.y)), ONE));
  }
  get halfPlane() {
    const [e, f] = this.ends.map((p) => p.halfPlane);
    if (e === null || f === null)
      return new Line(ONE, ZERO, N.neg(e ?? f));
    const c = N.div(N.add(e, f), TWO);
    return new Circle(new Point(c, ZERO), N.sq(N.div(N.sub(e, f), TWO)));
  }
  distanceTo(p) {
    return Length.ofSinh(N.div(B(this.n, hp(p).v), N.sqrt(this.norm2)));
  }
  foot(p) {
    const v = hp(p).v;
    return pointOf(add32(v, scale33(this.n, N.div(B(v, this.n), this.norm2))));
  }
  perpendicularThrough(p) {
    return new HLine(lcross(anyPoint(p).v, this.n));
  }
  relation(o) {
    if (this.equals(o))
      return { kind: "equal" };
    const b = B(this.n, o.n);
    const prod = N.mul(this.norm2, o.norm2);
    const s = N.cmp(N.sq(b), prod);
    const w = lcross(this.n, o.n);
    if (s < 0)
      return { kind: "intersecting", point: pointOf(w), angle: Angle.ofCos(N.div(N.abs(b), N.sqrt(prod))) };
    if (s === 0)
      return { kind: "asymptotic", ideal: idealOf(w) };
    return { kind: "ultraparallel", commonPerpendicular: new HLine(w), distance: Length.ofCosh(N.div(N.abs(b), N.sqrt(prod))) };
  }
  meets(o) {
    return this.relation(o).kind === "intersecting";
  }
  isPerpendicularTo(o) {
    return N.isZero(B(this.n, o.n));
  }
  get reflection() {
    const n = this.n;
    const J = [ONE, Q(-1), Q(-1)];
    const k = N.div(TWO, this.norm2);
    return new HIsometry(I32().map((r, i) => r.map((c, j) => N.add(c, N.mul(k, N.mul(n[i], N.mul(J[j], n[j])))))));
  }
  parallelsThrough(p) {
    const P = hp(p);
    if (this.contains(P))
      refuse("on-line", "the point is on the line");
    const limiting = this.ends.map((e) => hline(P, e));
    const perp = this.perpendicularThrough(P);
    const d = this.distanceTo(P);
    return { count: Infinity, limiting, ultraparallel: perp.perpendicularThrough(P), distance: d, angle: Angle.ofCos(d.tanh) };
  }
  toString() {
    const [e, f] = this.ends;
    return `line from ${e.disc} to ${f.disc}`;
  }
}
function hline(a, b) {
  const [p, q] = [anyPoint(a), anyPoint(b)];
  if (p.equals(q))
    refuse("degenerate", "a line needs two different points");
  return new HLine(lcross(p.v, q.v));
}
function hmidpoint(a, b) {
  return pointOf(add32(hp(a).v, hp(b).v));
}
function hbisector(a, b) {
  const [p, q] = [hp(a), hp(b)];
  if (p.equals(q))
    refuse("degenerate", "the two points are the same");
  return new HLine(sub32(p.v, q.v));
}

class HCircle {
  constructor(center, coshRadius) {
    this.center = hp(center);
    this.radius = Length.ofCosh(coshRadius);
  }
  contains(p) {
    return N.eq(B(this.center.v, hp(p).v), this.radius.cosh);
  }
  get circumference() {
    return piTimes(N.mul(TWO, this.radius.sinh));
  }
  get area() {
    return piTimes(N.mul(TWO, N.sub(this.radius.cosh, ONE)));
  }
  get disc() {
    const [c0, c1, c2] = this.center.v;
    const k = this.radius.cosh;
    const s = N.add(c0, k);
    const center = new Point(N.div(c1, s), N.div(c2, s));
    return new Circle(center, N.sub(N.add(N.sq(center.x), N.sq(center.y)), N.div(N.sub(c0, k), s)));
  }
  toString() {
    return `circle about ${this.center} of radius ${this.radius.text}`;
  }
}
function hcircle(center, through) {
  const c = hp(center);
  if (through !== null && typeof through === "object" && !(through instanceof HPoint) && !(through instanceof Point) && !Array.isArray(through)) {
    if ("cosh" in through)
      return new HCircle(c, through.cosh);
    if ("exp" in through)
      return new HCircle(c, Length.ofExp(through.exp).cosh);
    if (through instanceof Length)
      return new HCircle(c, through.cosh);
    refuse("bad-circle", "give a point on the circle, or the radius as { cosh } or { exp }");
  }
  return new HCircle(c, B(c.v, hp(through).v));
}
function horocycle(at, p) {
  const e = ideal(at);
  const k = B(e.v, hp(p).v);
  const s = N.add(ONE, k);
  return { ideal: e, through: hp(p), disc: new Circle(new Point(N.div(e.x, s), N.div(e.y, s)), N.sq(N.div(k, s))) };
}

class HTriangle {
  constructor(A, Bp, C) {
    [this.A, this.B, this.C] = [anyPoint(A), anyPoint(Bp), anyPoint(C)];
    if (N.isZero(B(this.A.v, lcross(this.B.v, this.C.v))))
      refuse("degenerate", "the three points lie on one line");
  }
  get vertices() {
    return [this.A, this.B, this.C];
  }
  get idealVertices() {
    return this.vertices.filter((p) => p instanceof HIdeal).length;
  }
  get sides() {
    const d = (p, q) => p instanceof HIdeal || q instanceof HIdeal ? null : p.distanceTo(q);
    return this._sides ??= { a: d(this.B, this.C), b: d(this.C, this.A), c: d(this.A, this.B) };
  }
  get angles() {
    if (this._angles)
      return this._angles;
    const at = (P, Q1, R) => {
      if (P instanceof HIdeal)
        return Angle.ZERO;
      const u = sub32(Q1.v, scale33(P.v, B(P.v, Q1.v)));
      const w = sub32(R.v, scale33(P.v, B(P.v, R.v)));
      return Angle.ofCos(N.div(N.neg(B(u, w)), N.sqrt(N.mul(B(u, u), B(w, w)))));
    };
    return this._angles = { A: at(this.A, this.B, this.C), B: at(this.B, this.C, this.A), C: at(this.C, this.A, this.B) };
  }
  get angleSum() {
    const { A, B: b, C } = this.angles;
    return A.add(b).add(C);
  }
  get defect() {
    return this._defect ??= Angle.PI.sub(this.angleSum);
  }
  get area() {
    return this.defect;
  }
  get lines() {
    return { a: hline(this.B, this.C), b: hline(this.C, this.A), c: hline(this.A, this.B) };
  }
  checks() {
    if (this.idealVertices)
      refuse("ideal", "the laws need finite sides");
    const { a, b, c } = this.sides;
    const { A, B: Bn, C } = this.angles;
    const cosines = [[a, b, c, A], [b, c, a, Bn], [c, a, b, C]].every(([x, y, z, X]) => N.eq(x.cosh, N.sub(N.mul(y.cosh, z.cosh), N.mul(N.mul(y.sinh, z.sinh), X.cos))));
    const second = [[A, Bn, C, a], [Bn, C, A, b], [C, A, Bn, c]].every(([X, Y, Z, x]) => N.eq(X.cos, N.add(N.neg(N.mul(Y.cos, Z.cos)), N.mul(N.mul(Y.sin, Z.sin), x.cosh))));
    const sines = N.eq(N.mul(A.sin, b.sinh), N.mul(Bn.sin, a.sinh)) && N.eq(N.mul(Bn.sin, c.sinh), N.mul(C.sin, b.sinh));
    return { lawOfCosines: cosines, secondLawOfCosines: second, lawOfSines: sines, all: cosines && second && sines };
  }
  toString() {
    return `hyperbolic triangle ${this.vertices.join(", ")}`;
  }
}
var htriangle = (a, b, c) => new HTriangle(a, b, c);

class HIsometry {
  constructor(matrix) {
    this.matrix = matrix.map((r) => r.map(num));
    const M = this.matrix;
    const J = [ONE, Q(-1), Q(-1)];
    const ok = [0, 1, 2].every((i) => [0, 1, 2].every((j) => N.eq(B([M[0][i], M[1][i], M[2][i]], [M[0][j], M[1][j], M[2][j]]), i === j ? J[i] : ZERO)));
    if (!ok || N.sign(M[0][0]) <= 0)
      refuse("not-isometry", "the matrix does not keep t² − x² − y² and the upper sheet");
  }
  apply(x) {
    if (x instanceof HPoint)
      return new HPoint(...mulV2(this.matrix, x.v));
    if (x instanceof HIdeal)
      return idealOf(mulV2(this.matrix, x.v));
    if (x instanceof HLine)
      return new HLine(mulV2(this.matrix, x.n));
    if (x instanceof HTriangle)
      return new HTriangle(...x.vertices.map((p) => this.apply(p)));
    if (x instanceof HCircle)
      return new HCircle(this.apply(x.center), x.radius.cosh);
    return this.apply(hp(x));
  }
  then(o) {
    return new HIsometry(mulM2(o.matrix, this.matrix));
  }
  get inverse() {
    const M = this.matrix;
    const J = [ONE, Q(-1), Q(-1)];
    return new HIsometry([0, 1, 2].map((i) => [0, 1, 2].map((j) => N.mul(N.mul(J[i], J[j]), M[j][i]))));
  }
  equals(o) {
    return this.matrix.every((r, i) => r.every((c, j) => N.eq(c, o.matrix[i][j])));
  }
  get preservesOrientation() {
    return N.sign(det34(this.matrix)) > 0;
  }
  classify() {
    const M = this.matrix;
    const tr = N.sum(M[0][0], M[1][1], M[2][2]);
    const direct = this.preservesOrientation;
    const S = M.map((r, i) => r.map((c, j) => N.sub(c, i === j ? direct ? ONE : Q(-1) : ZERO)));
    const pairs = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => cross34(S[i], S[j]));
    const v = pairs.find((w) => !isZero34(w));
    if (direct) {
      if (!v)
        return { kind: "identity" };
      const s = N.sign(B(v, v));
      if (s > 0) {
        const center = pointOf(v);
        const e = [[ONE, ZERO, ZERO], [ZERO, ONE, ZERO], [ZERO, ZERO, ONE]].map((x) => sub32(x, scale33(center.v, B(x, center.v)))).find((x) => !isZero34(x));
        const w = lcross(e, center.v);
        const img = mulV2(M, e);
        return { kind: "rotation", center, angle: new Angle(N.div(N.sub(tr, ONE), TWO), N.div(B(img, w), B(w, w))) };
      }
      if (s === 0)
        return { kind: "parabolic", ideal: idealOf(v) };
      return { kind: "translation", axis: new HLine(v), length: Length.ofCosh(N.div(N.sub(tr, ONE), TWO)) };
    }
    const axis = new HLine(v);
    if (N.eq(tr, ONE))
      return { kind: "reflection", line: axis };
    return { kind: "glide reflection", axis, length: Length.ofCosh(N.div(N.add(tr, ONE), TWO)) };
  }
  toMobius() {
    const direct = this.preservesOrientation;
    const cx = {
      mul: ([a, b], [c, d]) => [N.sub(N.mul(a, c), N.mul(b, d)), N.add(N.mul(a, d), N.mul(b, c))],
      div([a, b], [c, d]) {
        const n = N.add(N.sq(c), N.sq(d));
        return [N.div(N.add(N.mul(a, c), N.mul(b, d)), n), N.div(N.sub(N.mul(b, c), N.mul(a, d)), n)];
      },
      add: ([a, b], [c, d]) => [N.add(a, c), N.add(b, d)],
      conj: ([a, b]) => [a, N.neg(b)]
    };
    const at = (x, y) => {
      const p = this.apply(hpoint(x, y)).disc;
      return [p.x, p.y];
    };
    const f0 = at(0, 0);
    const z1 = [Q(1, 2), ZERO];
    const f1 = at(Q(1, 2), 0);
    const u = cx.div(cx.add(f1, [N.neg(f0[0]), N.neg(f0[1])]), cx.mul(z1, cx.add([ONE, ZERO], cx.mul([Q(-1), ZERO], cx.mul(cx.conj(f0), f1)))));
    const alpha = cx.div(f0, u);
    return { a: u, b: f0, c: cx.conj(alpha), d: [ONE, ZERO], conjugate: !direct };
  }
  toString() {
    const k = this.classify();
    return k.kind === "rotation" ? `rotation by ${k.angle.text} about ${k.center}` : k.kind === "translation" || k.kind === "glide reflection" ? `${k.kind} by ${k.length.text} along the ${k.axis}` : k.kind;
  }
}
var hreflection = (l) => l.reflection;
function hrotation(center, turns) {
  const c = hp(center).v;
  const a = angle(turns);
  const cols = I32().map((e) => {
    const k = B(e, c);
    const perp = sub32(e, scale33(c, k));
    return add32(add32(scale33(perp, a.cos), scale33(lcross(perp, c), a.sin)), scale33(c, k));
  });
  return new HIsometry([0, 1, 2].map((i) => [0, 1, 2].map((j) => cols[j][i])));
}
function hhalfTurn(center) {
  const c = hp(center).v;
  const J = [ONE, Q(-1), Q(-1)];
  return new HIsometry(I32().map((r, i) => r.map((e, j) => N.sub(N.mul(TWO, N.mul(c[i], N.mul(J[j], c[j]))), e))));
}
function htranslation(a, b) {
  const [p, q] = [hp(a), hp(b)];
  if (p.equals(q))
    return new HIsometry(I32());
  return hhalfTurn(p).then(hhalfTurn(hmidpoint(p, q)));
}
var SOLIDS = { "3,3": "tetrahedron", "4,3": "cube", "3,4": "octahedron", "5,3": "dodecahedron", "3,5": "icosahedron" };
function schlafli(p, q) {
  if (!Number.isInteger(p) || !Number.isInteger(q) || p < 3 || q < 3)
    refuse("bad-tiling", "p and q are whole numbers, 3 or more");
  const k = (p - 2) * (q - 2);
  const geometry = k < 4 ? "spherical" : k === 4 ? "euclidean" : "hyperbolic";
  const excessTurns = Q(p, q).subtract(Q(p - 2, 2));
  const out = { p, q, symbol: `{${p}, ${q}}`, geometry, interiorAngle: Angle.ofTurns(Q(1, q)) };
  if (geometry === "euclidean")
    return out;
  const [cp, sp, cq, sq] = [N.cosPi(Q(1, p)), N.sinPi(Q(1, p)), N.cosPi(Q(1, q)), N.sinPi(Q(1, q))];
  if (geometry === "spherical") {
    const faces = 4 * q / (4 - k);
    return { ...out, solid: SOLIDS[`${p},${q}`], faces, vertices: faces * p / q, edges: faces * p / 2, tileArea: Angle.ofTurns(excessTurns), edge: (() => {
      const h = Angle.ofCos(N.div(cp, sq));
      return h.add(h);
    })(), circumradius: Angle.ofCos(N.div(N.mul(cp, cq), N.mul(sp, sq))), inradius: Angle.ofCos(N.div(cq, sp)) };
  }
  const edge = Length.ofCosh(N.div(cp, sq)).double();
  const circumradius = Length.ofCosh(N.div(N.mul(cp, cq), N.mul(sp, sq)));
  const inradius = Length.ofCosh(N.div(cq, sp));
  return { ...out, tileArea: Angle.ofTurns(excessTurns.negate()), edge, circumradius, inradius };
}
var fB = (p, q) => p[0] * q[0] - p[1] * q[1] - p[2] * q[2];
var fReflect = (n, x) => {
  const k = 2 * fB(x, n) / -fB(n, n);
  return [x[0] + k * n[0], x[1] + k * n[1], x[2] + k * n[2]];
};
var fLine = (p, q) => [p[1] * q[2] - p[2] * q[1], -(p[2] * q[0] - p[0] * q[2]), -(p[0] * q[1] - p[1] * q[0])];
function hyperbolicTiling(p, q) {
  const info = schlafli(p, q);
  if (info.geometry !== "hyperbolic")
    refuse("not-hyperbolic", `{${p}, ${q}} is ${info.geometry}: a hyperbolic tiling needs (p − 2)(q − 2) > 4`);
  const R = info.circumradius;
  const rho = N.div(R.sinh, N.add(ONE, R.cosh));
  let exact = null;
  const vertices = () => exact ??= Array.from({ length: p }, (_, k) => hpoint(N.mul(rho, N.cosPi(Q(2 * k, p))), N.mul(rho, N.sinPi(Q(2 * k, p)))));
  return {
    ...info,
    discRadius: rho,
    get tile() {
      return vertices();
    },
    check() {
      const v = vertices();
      const u = sub32(v[1].v, scale33(v[0].v, B(v[0].v, v[1].v)));
      const w = sub32(v[p - 1].v, scale33(v[0].v, B(v[0].v, v[p - 1].v)));
      const corner = Angle.ofCos(N.div(N.neg(B(u, w)), N.sqrt(N.mul(B(u, u), B(w, w)))));
      return { angle: corner.equals(info.interiorAngle), edge: v[0].distanceTo(v[1]).equals(info.edge) };
    },
    patch(layers = 2, { maxTiles = 5000 } = {}) {
      const r = N.toNumber(rho);
      const d = 1 - r * r;
      const first = Array.from({ length: p }, (_, k) => {
        const [x, y] = [r * Math.cos(2 * Math.PI * k / p), r * Math.sin(2 * Math.PI * k / p)];
        return [(1 + r * r) / d, 2 * x / d, 2 * y / d];
      });
      const centre = (poly) => {
        const s = poly.reduce((a, v) => [a[0] + v[0], a[1] + v[1], a[2] + v[2]], [0, 0, 0]);
        const n = Math.sqrt(s[0] * s[0] - s[1] * s[1] - s[2] * s[2]);
        return [s[1] / (n + s[0]), s[2] / (n + s[0])];
      };
      const key = (poly) => centre(poly).map((c) => Math.round(c * 1e7)).join(",");
      const seen = new Set([key(first)]);
      const tiles = [{ layer: 0, v: first }];
      const counts = [1];
      let frontier = [first];
      let complete = true;
      for (let layer = 1;layer <= layers && complete; layer++) {
        const next = [];
        for (const poly of frontier) {
          for (let i = 0;i < p; i++) {
            const n = fLine(poly[i], poly[(i + 1) % p]);
            const image = poly.map((v) => fReflect(n, v));
            const k = key(image);
            if (seen.has(k))
              continue;
            if (tiles.length >= maxTiles) {
              complete = false;
              break;
            }
            seen.add(k);
            next.push(image);
            tiles.push({ layer, v: image });
          }
          if (!complete)
            break;
        }
        counts.push(next.length);
        frontier = next;
      }
      return {
        kind: "float",
        complete,
        counts,
        tiles: tiles.map((t) => ({ layer: t.layer, points: t.v.map((v) => [v[1] / (1 + v[0]), v[2] / (1 + v[0])]) }))
      };
    }
  };
}
// ../shelf/geo/src/postulate.js
var finiteCounts = (G) => {
  const counts = new Set;
  for (let l = 0;l < G.lines.length; l++)
    for (let p = 0;p < G.v; p++)
      if (!G.lines[l].includes(p))
        counts.add(G.parallels(p, l).length);
  return [...counts].sort();
};
function parallelPostulate({ q = 3 } = {}) {
  const rows = [];
  {
    const l = line(point(0, 0), point(1, 0));
    const P = point(0, 1);
    const m = parallelThrough(l, P);
    const other = line(P, point(1, "3/2"));
    rows.push({ geometry: "Euclidean plane", parallels: "exactly one", count: 1, example: { line: l, point: P, parallel: m, anotherLineMeetsAt: meet(l, other) }, checked: meet(l, m) === null && meet(l, other) !== null });
  }
  {
    const l = equator();
    const P = spoint(0, 0, 1);
    const r = l.parallelsThrough(P);
    rows.push({ geometry: "sphere", parallels: "none", count: 0, example: { line: l, point: P, anyLineMeetsAt: r.witness.meets }, checked: r.length === 0 && r.witness.meets.every((x) => l.contains(x) && r.witness.line.contains(x)) });
  }
  {
    const l = hline(ideal(-1, 0), ideal(1, 0));
    const P = hpoint(0, "1/2");
    const r = l.parallelsThrough(P);
    const three = [...r.limiting, r.ultraparallel];
    rows.push({ geometry: "hyperbolic plane", parallels: "infinitely many", count: Infinity, example: { line: l, point: P, limiting: r.limiting, ultraparallel: r.ultraparallel, angleOfParallelism: r.angle }, checked: three.every((m) => m.contains(P) && !l.meets(m)) && !three[0].equals(three[1]) && !three[0].equals(three[2]) });
  }
  {
    const G = affinePlane(q);
    const c = finiteCounts(G);
    rows.push({ geometry: `affine plane over the field with ${q} elements`, parallels: "exactly one", count: 1, example: { points: G.v, lines: G.lines.length }, checked: c.length === 1 && c[0] === 1 });
  }
  {
    const G = projectivePlane(2);
    const c = finiteCounts(G);
    rows.push({ geometry: "Fano plane (projective, 7 points)", parallels: "none", count: 0, example: { points: G.v, lines: G.lines.length }, checked: c.length === 1 && c[0] === 0 });
  }
  return rows;
}
// ../shelf/geo/src/prove.js
class GeoExpr {
  constructor(build, text) {
    this._build = build;
    this._cache = new WeakMap;
    this.text = text;
  }
  in(R) {
    let p = this._cache.get(R);
    if (!p) {
      p = this._build(R);
      this._cache.set(R, p);
    }
    return p;
  }
  add(o) {
    const b = expr(o);
    return new GeoExpr((R) => this.in(R).add(b.in(R)));
  }
  sub(o) {
    const b = expr(o);
    return new GeoExpr((R) => this.in(R).sub(b.in(R)));
  }
  mul(o) {
    const b = expr(o);
    return new GeoExpr((R) => this.in(R).mul(b.in(R)));
  }
  neg() {
    return new GeoExpr((R) => this.in(R).neg());
  }
  pow(n) {
    if (!Number.isInteger(n) || n < 0)
      refuse("bad-argument", "powers are whole numbers");
    return new GeoExpr((R) => this.in(R).pow(n));
  }
}
var isNumberLike = (x) => typeof x === "number" || typeof x === "bigint" || x instanceof Rational || typeof x === "string" && /^\s*-?\d+(\s*\/\s*\d+|\.\d+)?\s*$/.test(x);
var constant = (c) => new GeoExpr((R) => R.from(typeof c === "string" ? c.replace(/\s/g, "") : c));
var variable = (name) => new GeoExpr((R) => R.gen(name));
var expr = (x) => {
  if (x instanceof GeoExpr)
    return x;
  if (isNumberLike(x))
    return constant(x);
  refuse("bad-argument", `expected a coordinate expression or a number, got ${String(x)}`);
};

class GeoPoint {
  constructor(name, x, y, kind) {
    this.name = name;
    this.x = x;
    this.y = y;
    this.kind = kind;
  }
  toString() {
    return this.name;
  }
}
var NAME = /^[A-Za-z][A-Za-z0-9_]*$/;
var cross2 = (ax, ay, bx, by) => ax.mul(by).sub(ay.mul(bx));
var dot4 = (ax, ay, bx, by) => ax.mul(bx).add(ay.mul(by));
var labelled = (e, label) => {
  e.label = label;
  return e;
};
var asLine2 = (l) => Array.isArray(l) && l.length === 2 ? l : refuse("bad-argument", "a line is given by two of its points: [A, B]");
function pseudoDivide(a, b, v) {
  const R = a.ring;
  const db = b.degree(v);
  const lb = b.coefficients(v)[db];
  const x = R.gen(v);
  let r = a;
  let q = R.zero;
  let m = R.one;
  const used = [];
  while (!r.isZero() && r.degree(v) >= db) {
    const dr = r.degree(v);
    const lr = r.coefficients(v)[dr];
    let [f, c] = [lb, lr];
    if (!lb.isConstant()) {
      try {
        const g = gcd3(lb, lr);
        if (!g.isConstant())
          [f, c] = [lb.div(g), lr.div(g)];
      } catch {}
    }
    const shift = c.mul(x.pow(dr - db));
    r = f.mul(r).sub(shift.mul(b));
    q = f.mul(q).add(shift);
    m = f.mul(m);
    if (!f.isConstant())
      used.push(f);
  }
  return { r, q, m, used };
}

class Configuration {
  constructor(name = "") {
    this.name = name;
    this.points = new Map;
    this.parameters = [];
    this.unknowns = [];
    this.hypotheses = [];
    this.steps = [];
    this._names = new Set;
  }
  _name(name) {
    if (typeof name !== "string" || !NAME.test(name))
      refuse("bad-name", `a name is a letter followed by letters, digits or _ ; got ${JSON.stringify(name)}`);
    return name;
  }
  _newVariable(name, list) {
    if (this._names.has(name))
      refuse("bad-name", `the name ${name} is already used`);
    this._names.add(name);
    list.push(name);
    return variable(name);
  }
  _coordinate(c, fallback) {
    if (c === undefined || c === null)
      return this._newVariable(fallback, this.parameters);
    if (c instanceof GeoExpr)
      return c;
    if (isNumberLike(c))
      return constant(c);
    if (typeof c === "string" && NAME.test(c))
      return this._names.has(c) ? variable(c) : this._newVariable(c, this.parameters);
    refuse("bad-argument", `a coordinate is a number, the name of a parameter, or an expression; got ${String(c)}`);
  }
  _register(p) {
    if (this.points.has(p.name))
      refuse("bad-name", `there is already a point ${p.name}`);
    this.points.set(p.name, p);
    return p;
  }
  _step(vars, conditions, what) {
    const list = conditions.flat();
    if (list.length !== vars.length)
      refuse("bad-condition", `${what} needs ${vars.length} condition${vars.length === 1 ? "" : "s"} (one for each unknown coordinate), got ${list.length}`);
    const hyps = list.map((c, i) => {
      const e = expr(c);
      this.hypotheses.push({ label: c.label ? `${what}: ${c.label}` : `${what}${list.length > 1 ? ` (${i + 1})` : ""}`, expr: e, step: this.steps.length });
      return this.hypotheses.length - 1;
    });
    this.steps.push({ vars, hyps, what });
  }
  parameter(name) {
    return this._newVariable(this._name(name), this.parameters);
  }
  unknown(name, condition) {
    const v = this._newVariable(this._name(name), this.unknowns);
    this._step([name], [condition(v)], `${name} is defined`);
    return v;
  }
  free(name) {
    this._name(name);
    return this._register(new GeoPoint(name, this._newVariable(`x${name}`, this.parameters), this._newVariable(`y${name}`, this.parameters), "free"));
  }
  at(name, x, y) {
    this._name(name);
    const X = this._coordinate(x, `x${name}`);
    const Y = this._coordinate(y, `y${name}`);
    return this._register(new GeoPoint(name, X, Y, isNumberLike(x) && isNumberLike(y) ? "fixed" : "free"));
  }
  on(name, condition, { free = "x" } = {}) {
    this._name(name);
    const [fx, fy] = [`x${name}`, `y${name}`];
    const X = this._newVariable(fx, free === "x" ? this.parameters : this.unknowns);
    const Y = this._newVariable(fy, free === "x" ? this.unknowns : this.parameters);
    const p = this._register(new GeoPoint(name, X, Y, "on"));
    this._step([free === "x" ? fy : fx], [condition(p)], `${name}`);
    return p;
  }
  where(name, conditions, what = name) {
    this._name(name);
    const [fx, fy] = [`x${name}`, `y${name}`];
    const p = this._register(new GeoPoint(name, this._newVariable(fx, this.unknowns), this._newVariable(fy, this.unknowns), "dependent"));
    const cs = conditions(p);
    this._step([fx, fy], Array.isArray(cs) ? cs : [cs], what);
    return p;
  }
  midpoint(name, A, B) {
    return this.where(name, (M) => this.isMidpoint(M, A, B), `${name} is the midpoint of ${A}${B}`);
  }
  intersection(name, l1, l2) {
    const [[A, B], [C, D]] = [asLine2(l1), asLine2(l2)];
    return this.where(name, (P) => [this.collinear(A, B, P), this.collinear(C, D, P)], `${name} is where ${A}${B} meets ${C}${D}`);
  }
  foot(name, P, l) {
    const [A, B] = asLine2(l);
    return this.where(name, (F) => [this.collinear(A, B, F), this.perpendicular(P, F, A, B)], `${name} is the foot of the perpendicular from ${P} to ${A}${B}`);
  }
  reflection(name, P, l) {
    const [A, B] = asLine2(l);
    return this.where(name, (Q) => [this.perpendicular(P, Q, A, B), labelled(cross2(B.x.sub(A.x), B.y.sub(A.y), P.x.add(Q.x).sub(A.x.mul(2)), P.y.add(Q.y).sub(A.y.mul(2))), `the midpoint of ${P}${name} is on ${A}${B}`)], `${name} is the reflection of ${P} in ${A}${B}`);
  }
  circumcenter(name, A, B, C) {
    return this.where(name, (O) => [this.equidistant(O, A, B), this.equidistant(O, A, C)], `${name} is the circumcentre of ${A}${B}${C}`);
  }
  orthocenter(name, A, B, C) {
    return this.where(name, (H) => [this.perpendicular(A, H, B, C), this.perpendicular(B, H, A, C)], `${name} is the orthocentre of ${A}${B}${C}`);
  }
  centroid(name, A, B, C) {
    return this.where(name, (G) => [labelled(G.x.mul(3).sub(A.x).sub(B.x).sub(C.x), "x"), labelled(G.y.mul(3).sub(A.y).sub(B.y).sub(C.y), "y")], `${name} is the centroid of ${A}${B}${C}`);
  }
  parallelogram(name, A, B, C) {
    return this.where(name, (D) => [labelled(D.x.sub(A.x).sub(C.x).add(B.x), "x"), labelled(D.y.sub(A.y).sub(C.y).add(B.y), "y")], `${A}${B}${C}${name} is a parallelogram`);
  }
  otherIntersection(name, A, Q, O) {
    return this.where(name, (B) => [this.collinear(A, Q, B), labelled(dot4(A.x.add(B.x).sub(O.x.mul(2)), A.y.add(B.y).sub(O.y.mul(2)), Q.x.sub(A.x), Q.y.sub(A.y)), `the midpoint of ${A}${name} is the foot of the perpendicular from ${O}`)], `${name} is where ${A}${Q} meets the circle about ${O} through ${A} again`);
  }
  onLine(name, A, B, options) {
    return this.on(name, (P) => this.collinear(A, B, P), options);
  }
  onCircumcircle(name, A, B, C, options) {
    return this.on(name, (P) => this.concyclic(A, B, C, P), options);
  }
  tritangentCenter(name, A, B, C) {
    return this.where(name, (I) => [this.equalAngle(B, A, I, I, A, C), this.equalAngle(A, B, I, I, B, C)], `${name} is on the bisectors at ${A} and ${B} of ${A}${B}${C}`);
  }
  distance2(A, B) {
    return A.x.sub(B.x).pow(2).add(A.y.sub(B.y).pow(2));
  }
  area2(A, B, C) {
    return cross2(B.x.sub(A.x), B.y.sub(A.y), C.x.sub(A.x), C.y.sub(A.y));
  }
  dot(A, B, C, D) {
    return dot4(B.x.sub(A.x), B.y.sub(A.y), D.x.sub(C.x), D.y.sub(C.y));
  }
  cross(A, B, C, D) {
    return cross2(B.x.sub(A.x), B.y.sub(A.y), D.x.sub(C.x), D.y.sub(C.y));
  }
  number(c) {
    return constant(c);
  }
  collinear(A, B, C) {
    return labelled(this.area2(A, B, C), `${A}, ${B}, ${C} are collinear`);
  }
  parallel(A, B, C, D) {
    return labelled(this.cross(A, B, C, D), `${A}${B} ∥ ${C}${D}`);
  }
  perpendicular(A, B, C, D) {
    return labelled(this.dot(A, B, C, D), `${A}${B} ⊥ ${C}${D}`);
  }
  equidistant(P, A, B) {
    return labelled(this.distance2(P, A).sub(this.distance2(P, B)), `|${P}${A}| = |${P}${B}|`);
  }
  equalLength(A, B, C, D) {
    return labelled(this.distance2(A, B).sub(this.distance2(C, D)), `|${A}${B}| = |${C}${D}|`);
  }
  onCircle(P, O, A) {
    return labelled(this.distance2(O, P).sub(this.distance2(O, A)), `${P} is on the circle about ${O} through ${A}`);
  }
  isMidpoint(M, A, B) {
    return [labelled(M.x.mul(2).sub(A.x).sub(B.x), "x"), labelled(M.y.mul(2).sub(A.y).sub(B.y), "y")];
  }
  concyclic(A, B, C, D) {
    const row = (P) => [P.x.pow(2).add(P.y.pow(2)), P.x, P.y];
    const [a, b, c] = [A, B, C].map((P) => row(P).map((e, i) => e.sub(row(D)[i])));
    const det = a[0].mul(cross2(b[1], b[2], c[1], c[2])).sub(a[1].mul(cross2(b[0], b[2], c[0], c[2]))).add(a[2].mul(cross2(b[0], b[1], c[0], c[1])));
    return labelled(det, `${A}, ${B}, ${C}, ${D} are concyclic`);
  }
  concurrent(l1, l2, l3) {
    const co = ([P, Q]) => [P.y.sub(Q.y), Q.x.sub(P.x), cross2(P.x, P.y, Q.x, Q.y)];
    const [a, b, c] = [l1, l2, l3].map((l) => co(asLine2(l)));
    const det = a[0].mul(cross2(b[1], b[2], c[1], c[2])).sub(a[1].mul(cross2(b[0], b[2], c[0], c[2]))).add(a[2].mul(cross2(b[0], b[1], c[0], c[1])));
    return labelled(det, `${l1.join("")}, ${l2.join("")}, ${l3.join("")} are concurrent`);
  }
  rightAngle(A, B, C) {
    return labelled(this.dot(B, A, B, C), `∠${A}${B}${C} is a right angle`);
  }
  equalAngle(A, B, C, D, E, F) {
    const [c1, d1] = [this.cross(B, A, B, C), this.dot(B, A, B, C)];
    const [c2, d2] = [this.cross(E, D, E, F), this.dot(E, D, E, F)];
    return labelled(c1.mul(d2).sub(c2.mul(d1)), `∠${A}${B}${C} = ∠${D}${E}${F}`);
  }
  tangent(l, O, P) {
    const [A, B] = asLine2(l);
    return labelled(this.area2(A, B, O).pow(2).sub(this.distance2(O, P).mul(this.distance2(A, B))), `${A}${B} touches the circle about ${O} through ${P}`);
  }
  equal(a, b, label) {
    return labelled(expr(a).sub(expr(b)), label ?? "the two sides are equal");
  }
  _ring(extra = []) {
    const vars = [...extra, ...this.unknowns, ...this.parameters];
    if (!vars.length)
      refuse("bad-figure", "the figure has no free or unknown coordinates: there is nothing general to prove");
    return ring2(vars);
  }
  prove(conclusion, { method = "auto", label = null, instance = true, maxPairs = 20000, timeLimit = 20000 } = {}) {
    if (Array.isArray(conclusion)) {
      const parts = conclusion.flat().map((c) => this.prove(c, { method, instance, maxPairs, timeLimit }));
      return new Proof(this, { parts, label: label ?? parts.map((p) => p.statement).join("; ") });
    }
    const g = expr(conclusion);
    const statement = label ?? conclusion.label ?? "the conclusion";
    if (!["auto", "wu", "groebner"].includes(method))
      refuse("bad-argument", `unknown method "${method}": use "wu", "groebner" or "auto"`);
    const t0 = Date.now();
    let found = null;
    let trial = null;
    const tried = [];
    if (method !== "groebner") {
      found = wu(this, g);
      tried.push("wu");
    }
    if (!found && method === "auto") {
      trial = this.instance(g);
      if (trial.parameters && trial.holdsAt < trial.solutions)
        found = { method: null, none: true };
    }
    if (!found && method !== "wu") {
      found = kapur(this, g, maxPairs, timeLimit);
      tried.push("groebner");
    }
    const proof = new Proof(this, { g, statement, found, tried, ms: Date.now() - t0 });
    if (!proof.proved && instance)
      proof.instance = trial ?? this.instance(g);
    return proof;
  }
  instance(conclusion, { seed = 7, tries = 5 } = {}) {
    const g = expr(conclusion);
    let s = seed;
    const next = () => {
      s = (s * 1103515245 + 12345) % 2147483648;
      return 2 + (s >> 8) % 23;
    };
    if (!this.unknowns.length) {
      const R = this._ring();
      const values = Object.fromEntries(this.parameters.map((p) => [p, next()]));
      const zero = g.in(R).subs(values).isZero();
      return { parameters: values, solutions: 1, holdsAt: zero ? 1 : 0 };
    }
    for (let k = 0;k < tries; k += 1) {
      const R = this._ring();
      const S = ring2(this.unknowns);
      const values = Object.fromEntries(this.parameters.map((p) => [p, next()]));
      const special = (e) => e.in(R).subs(values).into(S);
      const I = ideal2(S, this.hypotheses.map((h) => special(h.expr)));
      if (I.isWhole || !I.isZeroDimensional)
        continue;
      const bad = I.saturate(special(g));
      const total = I.degree;
      const fails = bad.isWhole ? 0 : bad.degree;
      return { parameters: values, solutions: total, holdsAt: total - fails };
    }
    return { parameters: null, solutions: 0, holdsAt: 0 };
  }
  describe() {
    const R = this._ring();
    const lines = [];
    for (const p of this.points.values())
      lines.push(`${p.name} = (${p.x.in(R)}, ${p.y.in(R)})${p.kind === "fixed" ? "" : p.kind === "free" ? "   free" : p.kind === "on" ? "   one free coordinate" : "   determined"}`);
    for (const h of this.hypotheses)
      lines.push(`${h.label}:  ${h.expr.in(R)} = 0`);
    return lines.join(`
`);
  }
}
var configuration = (name) => new Configuration(name);
function triangular(T, R) {
  const H = T.hypotheses.map((h) => h.expr.in(R));
  const unit = (j) => H.map((_, i) => i === j ? R.one : R.zero);
  const out = [];
  for (const step of T.steps) {
    if (step.vars.length === 1) {
      const [v] = step.vars;
      const j = step.hyps[0];
      if (H[j].degree(v) < 1)
        return { failed: `the condition for ${v} does not involve it` };
      out.push({ v, p: H[j], combo: unit(j) });
      continue;
    }
    const [v1, v2] = step.vars;
    let a = { p: H[step.hyps[0]], combo: unit(step.hyps[0]) };
    let b = { p: H[step.hyps[1]], combo: unit(step.hyps[1]) };
    const pick = (lo, hi, w1, w2) => {
      if (lo.p.degree(w1) < 1 || hi.p.degree(w2) < 1)
        return false;
      out.push({ v: w1, p: lo.p, combo: lo.combo }, { v: w2, p: hi.p, combo: hi.combo });
      return true;
    };
    const d = (x, v) => x.p.degree(v);
    if (d(a, v2) === 0 && d(b, v2) === 0) {
      return { failed: `the conditions on ${step.what} do not involve ${v2}` };
    }
    if (d(a, v2) === 0) {
      if (!pick(a, b, v1, v2))
        return { failed: `the conditions on ${step.what} do not determine it` };
      continue;
    }
    if (d(b, v2) === 0) {
      if (!pick(b, a, v1, v2))
        return { failed: `the conditions on ${step.what} do not determine it` };
      continue;
    }
    if (d(a, v2) < d(b, v2))
      [a, b] = [b, a];
    let done = false;
    for (let guard = 0;guard < 12; guard += 1) {
      const { r, q, m } = pseudoDivide(a.p, b.p, v2);
      if (r.isZero())
        return { failed: `the conditions on ${step.what} share a factor` };
      const rc = { p: r, combo: a.combo.map((c, i) => m.mul(c).sub(q.mul(b.combo[i]))) };
      if (r.degree(v2) === 0) {
        if (!pick(rc, b, v1, v2))
          return { failed: `the conditions on ${step.what} do not determine it` };
        done = true;
        break;
      }
      [a, b] = [b, rc];
    }
    if (!done)
      return { failed: `could not put the conditions on ${step.what} in triangular form` };
  }
  return { chain: out, H };
}
function wu(T, g) {
  const R = T._ring();
  const tri = triangular(T, R);
  if (tri.failed)
    return null;
  const { chain, H } = tri;
  const G = g.in(R);
  let r = G;
  let m = R.one;
  let cof = H.map(() => R.zero);
  const factors = [];
  for (let k = chain.length - 1;k >= 0; k -= 1) {
    const { v, p, combo } = chain[k];
    if (r.isZero())
      break;
    if (r.degree(v) < p.degree(v))
      continue;
    const step = pseudoDivide(r, p, v);
    cof = cof.map((c, i) => step.m.mul(c).add(step.q.mul(combo[i])));
    m = step.m.mul(m);
    r = step.r;
    for (const f of step.used)
      factors.push(f);
    if (r.length > 40000)
      return null;
  }
  if (!r.isZero())
    return null;
  return { method: "wu", identity: { ring: R, multiplier: m, power: 1, cofactors: cof, hypotheses: H, conclusion: G }, factors };
}
function kapur(T, g, maxPairs, timeLimit) {
  const tName = ["t", "t_", "t__", "tt_"].find((n) => !T._names.has(n));
  const R = T._ring();
  const H = T.hypotheses.map((h) => h.expr.in(R));
  const G = g.in(R);
  const trivial = (multiplier) => ({ method: "groebner", identity: { ring: R, multiplier, power: 1, cofactors: H.map(() => R.zero), hypotheses: H, conclusion: G }, factors: [] });
  if (G.isZero())
    return trivial(R.one);
  const P = T.parameters.length ? ring2(T.parameters) : null;
  const F = P ? fractions2(P) : null;
  const S = ring2([tName, ...T.unknowns], F ? { field: F } : {});
  const isParam = R.vars.map((v) => T.parameters.includes(v));
  const lift = (p) => {
    if (!P)
      return p.into(S);
    const groups = new Map;
    for (const { coefficient, exponents } of p.terms()) {
      const eu = {};
      const ep = {};
      exponents.forEach((e, i) => {
        if (e)
          (isParam[i] ? ep : eu)[R.vars[i]] = e;
      });
      const key = JSON.stringify(eu);
      if (!groups.has(key))
        groups.set(key, { eu, terms: [] });
      groups.get(key).terms.push([coefficient, ep]);
    }
    return S.fromTerms([...groups.values()].map(({ eu, terms }) => [F.from(P.fromTerms(terms)), eu]));
  };
  const t = S.gen(tName);
  const gens = [...H.map(lift), S.one.sub(t.mul(lift(G)))];
  let B;
  let ex;
  try {
    B = groebner2(gens, { maxPairs, timeLimit });
    if (!B.isTrivial)
      return { method: "groebner", none: true };
    ex = B.express(S.one);
  } catch (e) {
    if (!(e instanceof RangeError))
      throw e;
    return { method: "groebner", gaveUp: e.message };
  }
  const RT = ring2([tName, ...R.vars]);
  let d = P ? P.one : null;
  const as = ex.cofactors.slice(0, H.length);
  if (P) {
    const dens = [];
    for (const a of as)
      for (const { coefficient } of a.terms())
        if (!coefficient.den.isConstant())
          dens.push(coefficient.den);
    if (dens.length)
      d = lcm2([...dens, P.one]);
  }
  const cleared = as.map((a) => {
    if (!P)
      return a.into(RT);
    const terms = [];
    for (const { coefficient, exponents } of a.terms()) {
      const mono = Object.fromEntries(S.vars.map((v, i) => [v, exponents[i]]).filter(([, e]) => e));
      const num = coefficient.num.mul(d.div(coefficient.den));
      for (const term of num.terms()) {
        const e = { ...mono };
        term.exponents.forEach((k, i) => {
          if (k)
            e[P.vars[i]] = k;
        });
        terms.push([term.coefficient, e]);
      }
    }
    return RT.fromTerms(terms);
  });
  const multiplier = P ? d.into(R) : R.one;
  const parts = cleared.map((a) => a.coefficients(tName).map((c) => c.into(R)));
  const power = Math.max(0, ...parts.map((cs) => cs.length - 1));
  const powers = [R.one];
  for (let k = 1;k <= power; k += 1)
    powers.push(powers[k - 1].mul(G));
  const cofactors = parts.map((cs) => cs.reduce((sum, c, j) => sum.add(c.mul(powers[power - j])), R.zero));
  return { method: "groebner", identity: { ring: R, multiplier, power, cofactors, hypotheses: H, conclusion: G }, factors: [multiplier], stats: B.stats };
}
var termCount = (ps) => ps.reduce((s, p) => s + p.length, 0);
function tidy(id) {
  if (id.multiplier.isZero())
    return id;
  const { content } = integerPrimitive2(id.multiplier);
  if (content.equals(1))
    return id;
  const k = content.reciprocal();
  return { ...id, multiplier: id.multiplier.scale(k), cofactors: id.cofactors.map((c) => c.scale(k)) };
}

class Proof {
  constructor(T, { g, statement, found, tried, ms, parts, label }) {
    this.configuration = T;
    this.theorem = T.name;
    if (parts) {
      this.parts = parts;
      this.statement = label;
      this.proved = parts.every((p) => p.proved);
      this.method = [...new Set(parts.map((p) => p.method).filter(Boolean))].join(", ") || null;
      this.ms = parts.reduce((s, p) => s + p.ms, 0);
      return;
    }
    this.statement = statement;
    this.tried = tried;
    this.ms = ms;
    this.identity = found?.identity ? tidy(found.identity) : null;
    this.method = this.identity ? found.method : null;
    this.gaveUp = found?.gaveUp ?? null;
    this._factors = found?.factors ?? [];
    this._g = g;
    this.proved = false;
    if (this.identity) {
      this.proved = this.replay();
      if (!this.proved)
        this.identity = null;
    }
    this.instance = null;
  }
  replay() {
    if (this.parts)
      return this.parts.every((p) => p.replay());
    const id = this.identity;
    if (!id)
      return false;
    if (id.multiplier.isZero())
      return false;
    const left = id.multiplier.mul(id.conclusion.pow(id.power));
    const right = id.cofactors.reduce((s, c, i) => s.add(c.mul(id.hypotheses[i])), id.ring.zero);
    return left.equals(right);
  }
  get conditions() {
    if (this.parts) {
      const seen = new Map;
      for (const p of this.parts)
        for (const c of p.conditions)
          seen.set(c.text, c);
      const all = [...seen.values()];
      const strong = all.filter((c) => c.meaning?.endsWith("are not collinear"));
      return all.filter((c) => !strong.some((o) => o !== c && c.polynomial.degree() < o.polynomial.degree() && o.polynomial.isDivisibleBy(c.polynomial)));
    }
    if (this._conditions)
      return this._conditions;
    if (!this.identity)
      return [];
    const T = this.configuration;
    const R = this.identity.ring;
    const norm = (p) => String(p.monic());
    const known = new Map;
    const pts = [...T.points.values()];
    const add = (e, meaning) => {
      const p = e.in(R);
      if (!p.isConstant() && !known.has(norm(p)))
        known.set(norm(p), { p, meaning });
    };
    for (let i = 0;i < pts.length; i += 1) {
      for (let j = i + 1;j < pts.length; j += 1) {
        add(T.distance2(pts[i], pts[j]), `${pts[i]} ≠ ${pts[j]}`);
        add(pts[i].x.sub(pts[j].x), `${pts[i]}${pts[j]} is not vertical`);
        add(pts[i].y.sub(pts[j].y), `${pts[i]}${pts[j]} is not horizontal`);
        for (let k = j + 1;k < pts.length; k += 1)
          add(T.area2(pts[i], pts[j], pts[k]), `${pts[i]}, ${pts[j]}, ${pts[k]} are not collinear`);
      }
    }
    for (const v of R.vars)
      add(variable(v), null);
    if (pts.length <= 10) {
      for (let i = 0;i < pts.length; i += 1) {
        for (let j = i + 1;j < pts.length; j += 1) {
          for (let k = i;k < pts.length; k += 1) {
            for (let l = k + 1;l < pts.length; l += 1) {
              if (k === i && l <= j)
                continue;
              add(T.cross(pts[i], pts[j], pts[k], pts[l]), `${pts[i]}${pts[j]} is not parallel to ${pts[k]}${pts[l]}`);
              add(T.dot(pts[i], pts[j], pts[k], pts[l]), `${pts[i]}${pts[j]} is not perpendicular to ${pts[k]}${pts[l]}`);
            }
          }
        }
      }
    }
    const out = new Map;
    const shown = (f) => {
      try {
        const q = integerPrimitive2(f).primitive;
        return q.leadingCoefficient().sign() < 0 ? q.neg() : q;
      } catch {
        return f;
      }
    };
    const put = (f, meaning) => {
      const key = norm(f);
      const q = shown(f);
      if (!out.has(key))
        out.set(key, { polynomial: q, text: `${q} ≠ 0`, meaning: meaning ?? known.get(key)?.meaning ?? null });
    };
    const seen = new Set;
    for (const raw of this._factors) {
      if (raw.isConstant() || seen.has(norm(raw)))
        continue;
      seen.add(norm(raw));
      let rest = raw;
      for (const { p, meaning } of known.values()) {
        if (rest.isConstant())
          break;
        if (p.degree() > rest.degree())
          continue;
        let hit = false;
        while (!rest.isConstant() && rest.isDivisibleBy(p)) {
          rest = rest.div(p);
          hit = true;
        }
        if (hit)
          put(p, meaning);
      }
      if (rest.isConstant())
        continue;
      let pieces = [rest];
      if (rest.length <= 24 && rest.degree() <= 6) {
        try {
          pieces = factor2(rest).factors.map((f) => f.factor);
        } catch {
          pieces = [rest];
        }
      }
      for (const f of pieces)
        if (!f.isConstant())
          put(f, null);
    }
    const triples = [];
    for (let i = 0;i < pts.length; i += 1)
      for (let j = i + 1;j < pts.length; j += 1)
        for (let k = j + 1;k < pts.length; k += 1)
          triples.push([pts[i], pts[j], pts[k]]);
    for (const [key, cond] of [...out]) {
      if (cond.meaning && !/is not (vertical|horizontal)$/.test(cond.meaning))
        continue;
      for (const [a, b, c] of triples) {
        const area = T.area2(a, b, c).in(R);
        if (area.isConstant() || area.degree() < cond.polynomial.degree() || !area.isDivisibleBy(cond.polynomial))
          continue;
        out.delete(key);
        const q = shown(area);
        if (!out.has(norm(area)))
          out.set(norm(area), { polynomial: q, text: `${q} ≠ 0`, meaning: `${a}, ${b}, ${c} are not collinear` });
        break;
      }
    }
    const merged = [];
    const usedUp = new Set;
    for (const [a, b, c] of triples) {
      let q = T.area2(a, b, c).in(R);
      if (q.isConstant() || out.has(norm(q)))
        continue;
      const used = [];
      for (const [key, cond] of out) {
        let hit = false;
        while (!q.isConstant() && cond.polynomial.degree() <= q.degree() && q.isDivisibleBy(cond.polynomial)) {
          q = q.div(cond.polynomial);
          hit = true;
        }
        if (hit)
          used.push(key);
      }
      if (q.isConstant() && used.length >= 2 && used.some((key) => !usedUp.has(key))) {
        for (const key of used)
          usedUp.add(key);
        const poly = shown(T.area2(a, b, c).in(R));
        merged.push({ polynomial: poly, text: `${poly} ≠ 0`, meaning: `${a}, ${b}, ${c} are not collinear` });
      }
    }
    this._conditions = [...merged, ...[...out].filter(([key]) => !usedUp.has(key)).map(([, cond]) => cond)];
    return this._conditions;
  }
  get size() {
    if (this.parts)
      return this.parts.map((p) => p.size);
    if (!this.identity)
      return null;
    return { multiplierTerms: this.identity.multiplier.length, cofactorTerms: termCount(this.identity.cofactors), power: this.identity.power };
  }
  explain({ cofactors = true, limit = 400 } = {}) {
    const T = this.configuration;
    const lines = [];
    if (this.theorem)
      lines.push(this.theorem);
    lines.push("Figure and hypotheses:");
    for (const l of T.describe().split(`
`))
      lines.push(`  ${l}`);
    const one = (p) => {
      lines.push(`To prove: ${p.statement}${p._g ? `,  that is  g = ${p._g.in(T._ring())} = 0` : ""}`);
      if (!p.proved) {
        lines.push(p.gaveUp ? `  Not decided: ${p.gaveUp}` : "  Not proved: no identity exists, so the statement does not hold for a general figure.");
        if (p.instance?.parameters)
          lines.push(`  On the figure with ${Object.entries(p.instance.parameters).map(([k, v]) => `${k} = ${v}`).join(", ")} the hypotheses have ${p.instance.solutions} solution${p.instance.solutions === 1 ? "" : "s"}, and the conclusion holds at ${p.instance.holdsAt} of them.`);
        return;
      }
      const id = p.identity;
      const short = (q) => {
        const s = String(q);
        return s.length > limit ? `${s.slice(0, limit)} … (${q.length} terms)` : s;
      };
      lines.push(`  Proved by ${p.method === "wu" ? "Wu's method (successive pseudo-division)" : "a Gröbner basis (eliminating down to the parameters)"}, and checked by multiplying out:`);
      lines.push(`    d · g${id.power === 1 ? "" : `^${id.power}`} = ${id.hypotheses.map((_, i) => `c${i + 1}·h${i + 1}`).join(" + ") || "0"}`);
      lines.push(`    d = ${short(id.multiplier)}`);
      if (cofactors)
        id.cofactors.forEach((c, i) => lines.push(`    c${i + 1} = ${short(c)}`));
      const cs = p.conditions;
      if (cs.length) {
        lines.push("  So the conclusion holds for every figure satisfying the hypotheses with");
        for (const c of cs)
          lines.push(`    ${c.meaning ? `${c.meaning}   (${c.text})` : c.text}`);
      } else
        lines.push("  So the conclusion holds for every figure satisfying the hypotheses, with no exceptions.");
    };
    for (const p of this.parts ?? [this])
      one(p);
    return lines.join(`
`);
  }
  toString() {
    const what = this.theorem ? `${this.theorem}: ` : "";
    if (this.proved)
      return `${what}proved (${this.method})`;
    return `${what}not proved`;
  }
}
// ../shelf/geo/src/proofs.js
var triangle2 = (T) => [T.at("A", 0, 0), T.at("B", "b", 0), T.at("C", "c", "d")];
var LIST = [
  {
    id: "thales",
    name: "Thales' theorem",
    statement: "an angle inscribed in a semicircle is a right angle",
    build(T) {
      const O = T.at("O", 0, 0);
      const r = T.parameter("r");
      const A = T.at("A", r, 0);
      const B = T.at("B", r.neg(), 0);
      const C = T.on("C", (P) => T.onCircle(P, O, A));
      return T.rightAngle(A, C, B);
    }
  },
  {
    id: "pythagoras",
    name: "Pythagoras' theorem",
    statement: "if the angle at C is a right angle then |AC|² + |BC|² = |AB|²",
    build(T) {
      const A = T.at("A", 0, 0);
      const B = T.at("B", "b", 0);
      const C = T.on("C", (P) => T.rightAngle(A, P, B));
      return T.equal(T.distance2(A, C).add(T.distance2(B, C)), T.distance2(A, B), "|AC|² + |BC|² = |AB|²");
    }
  },
  {
    id: "isosceles",
    name: "Base angles of an isosceles triangle",
    statement: "if |CA| = |CB| then the angles at A and B are equal",
    build(T) {
      const A = T.at("A", 0, 0);
      const B = T.at("B", "b", 0);
      const C = T.on("C", (P) => T.equidistant(P, A, B), { free: "y" });
      return T.equalAngle(C, A, B, A, B, C);
    }
  },
  {
    id: "midline",
    name: "Midline theorem",
    statement: "the segment joining the midpoints of two sides is parallel to the third side and half as long",
    build(T) {
      const [A, B, C] = triangle2(T);
      const M = T.midpoint("M", A, B);
      const N = T.midpoint("N", A, C);
      return [T.parallel(M, N, B, C), T.equal(T.distance2(M, N).mul(4), T.distance2(B, C), "|BC| = 2|MN|")];
    }
  },
  {
    id: "medians",
    name: "The medians meet",
    statement: "the three medians pass through one point, which divides each in the ratio 2 : 1",
    build(T) {
      const [A, B, C] = triangle2(T);
      const D = T.midpoint("D", B, C);
      const E = T.midpoint("E", C, A);
      const F = T.midpoint("F", A, B);
      const G = T.intersection("G", [A, D], [B, E]);
      return [T.collinear(C, F, G), T.equal(T.distance2(A, G), T.distance2(G, D).mul(4), "|AG| = 2|GD|")];
    }
  },
  {
    id: "altitudes",
    name: "The altitudes meet",
    statement: "the three altitudes of a triangle pass through one point",
    build(T) {
      const [A, B, C] = triangle2(T);
      const D = T.foot("D", A, [B, C]);
      const E = T.foot("E", B, [C, A]);
      const H = T.intersection("H", [A, D], [B, E]);
      return T.perpendicular(C, H, A, B);
    }
  },
  {
    id: "bisectors",
    name: "The perpendicular bisectors meet",
    statement: "the point equidistant from A and B and from A and C is equidistant from B and C",
    build(T) {
      const [A, B, C] = triangle2(T);
      const O = T.where("O", (P) => [T.perpendicular(P, T.midpoint("F", A, B), A, B), T.perpendicular(P, T.midpoint("E", A, C), A, C)], "O is on the perpendicular bisectors of AB and AC");
      return T.equidistant(O, B, C);
    }
  },
  {
    id: "eulerLine",
    name: "Euler line",
    statement: "the circumcentre O, centroid G and orthocentre H are collinear, with |GH| = 2|OG|",
    build(T) {
      const [A, B, C] = triangle2(T);
      const O = T.circumcenter("O", A, B, C);
      const G = T.centroid("G", A, B, C);
      const H = T.orthocenter("H", A, B, C);
      return [T.collinear(O, G, H), T.equal(T.distance2(G, H), T.distance2(O, G).mul(4), "|GH| = 2|OG|")];
    }
  },
  {
    id: "ninePointCircle",
    name: "Nine-point circle",
    statement: "the midpoints of the sides, the feet of the altitudes and the midpoints from the vertices to the orthocentre lie on one circle",
    build(T) {
      const [A, B, C] = triangle2(T);
      const D = T.midpoint("D", B, C);
      const E = T.midpoint("E", C, A);
      const F = T.midpoint("F", A, B);
      const P = T.foot("P", A, [B, C]);
      const Q = T.foot("Q", B, [C, A]);
      const R = T.foot("R", C, [A, B]);
      const H = T.orthocenter("H", A, B, C);
      const U = T.midpoint("U", A, H);
      const V = T.midpoint("V", B, H);
      const W = T.midpoint("W", C, H);
      return [P, Q, R, U, V, W].map((X) => T.concyclic(D, E, F, X));
    }
  },
  {
    id: "orthocentreReflection",
    name: "Reflections of the orthocentre",
    statement: "the reflection of the orthocentre in a side lies on the circumcircle",
    build(T) {
      const [A, B, C] = triangle2(T);
      const H = T.orthocenter("H", A, B, C);
      const K = T.reflection("K", H, [B, C]);
      return T.concyclic(A, B, C, K);
    }
  },
  {
    id: "tritangent",
    name: "The angle bisectors meet",
    statement: "a point on the bisectors at A and B is on a bisector at C, and is equidistant from the three sides",
    build(T) {
      const [A, B, C] = triangle2(T);
      const I = T.tritangentCenter("I", A, B, C);
      const D = T.foot("D", I, [B, C]);
      const E = T.foot("E", I, [C, A]);
      const F = T.foot("F", I, [A, B]);
      return [T.equalAngle(B, C, I, I, C, A), T.equalLength(I, D, I, E), T.equalLength(I, E, I, F)];
    }
  },
  {
    id: "varignon",
    name: "Varignon's theorem",
    statement: "the midpoints of the sides of any quadrilateral form a parallelogram",
    build(T) {
      const A = T.at("A", 0, 0);
      const B = T.at("B", "b", 0);
      const C = T.free("C");
      const D = T.free("D");
      const P = T.midpoint("P", A, B);
      const Q = T.midpoint("Q", B, C);
      const R = T.midpoint("R", C, D);
      const S = T.midpoint("S", D, A);
      return [T.parallel(P, Q, S, R), T.parallel(Q, R, P, S)];
    }
  },
  {
    id: "parallelogram",
    name: "Diagonals of a parallelogram",
    statement: "the diagonals of a parallelogram bisect each other",
    build(T) {
      const [A, B, C] = triangle2(T);
      const D = T.where("D", (P) => [T.parallel(A, B, C, P), T.parallel(B, C, A, P)], "D makes ABCD a parallelogram");
      const M = T.intersection("M", [A, C], [B, D]);
      return [T.equidistant(M, A, C), T.equidistant(M, B, D)];
    }
  },
  {
    id: "inscribedAngle",
    name: "Inscribed angle theorem",
    statement: "angles standing on the same chord of a circle are equal",
    build(T) {
      const [A, B, C] = triangle2(T);
      const D = T.onCircumcircle("D", A, B, C);
      return T.equalAngle(A, C, B, A, D, B);
    }
  },
  {
    id: "chords",
    name: "Intersecting chords",
    statement: "if chords AB and CD of a circle meet at P then PA·PB = PC·PD",
    build(T) {
      const O = T.at("O", 0, 0);
      const A = T.at("A", "r", 0);
      const P = T.free("P");
      const C = T.on("C", (X) => T.onCircle(X, O, A));
      const B = T.otherIntersection("B", A, P, O);
      const D = T.otherIntersection("D", C, P, O);
      return T.equal(T.dot(P, A, P, B), T.dot(P, C, P, D), "PA·PB = PC·PD");
    }
  },
  {
    id: "simson",
    name: "Simson line",
    statement: "the feet of the perpendiculars from a point of the circumcircle to the three sides are collinear",
    build(T) {
      const [A, B, C] = triangle2(T);
      const P = T.onCircumcircle("P", A, B, C);
      const X = T.foot("X", P, [B, C]);
      const Y = T.foot("Y", P, [C, A]);
      const Z = T.foot("Z", P, [A, B]);
      return T.collinear(X, Y, Z);
    }
  },
  {
    id: "butterfly",
    name: "Butterfly theorem",
    statement: "if M is the midpoint of a chord PQ and chords AB, CD pass through M, then AD and BC cut PQ at points X and Y with M the midpoint of XY",
    build(T) {
      const M = T.at("M", 0, 0);
      const O = T.at("O", 0, "o");
      const P = T.at("P", "p", 0);
      const A = T.on("A", (X) => T.onCircle(X, O, P));
      const C = T.on("C", (X) => T.onCircle(X, O, P));
      const B = T.otherIntersection("B", A, M, O);
      const D = T.otherIntersection("D", C, M, O);
      const X = T.intersection("X", [A, D], [M, P]);
      const Y = T.intersection("Y", [B, C], [M, P]);
      return T.equal(X.x.add(Y.x), 0, "M is the midpoint of XY");
    }
  },
  {
    id: "pappus",
    name: "Pappus' theorem",
    statement: "for A, B, C on one line and D, E, F on another, the points AE∩BD, AF∩CD and BF∩CE are collinear",
    build(T) {
      const A = T.at("A", 0, 0);
      const B = T.at("B", "b", 0);
      const C = T.at("C", "c", 0);
      const D = T.at("D", "d", "e");
      const E = T.at("E", "f", "g");
      const F = T.onLine("F", D, E);
      const X = T.intersection("X", [A, E], [B, D]);
      const Y = T.intersection("Y", [A, F], [C, D]);
      const Z = T.intersection("Z", [B, F], [C, E]);
      return T.collinear(X, Y, Z);
    }
  },
  {
    id: "desargues",
    name: "Desargues' theorem",
    statement: "if the lines joining corresponding vertices of two triangles pass through one point, the three pairs of corresponding sides meet in collinear points",
    build(T) {
      const O = T.at("O", 0, 0);
      const A = T.at("A", "a", 0);
      const B = T.at("B", "b", "c");
      const C = T.at("C", "d", "e");
      const A2 = T.at("A2", "k", 0);
      const B2 = T.onLine("B2", O, B);
      const C2 = T.onLine("C2", O, C);
      const X = T.intersection("X", [A, B], [A2, B2]);
      const Y = T.intersection("Y", [B, C], [B2, C2]);
      const Z = T.intersection("Z", [A, C], [A2, C2]);
      return T.collinear(X, Y, Z);
    }
  },
  {
    id: "gaussLine",
    name: "Newton–Gauss line",
    statement: "the midpoints of the three diagonals of a complete quadrilateral are collinear",
    build(T) {
      const A = T.at("A", 0, 0);
      const B = T.at("B", "b", 0);
      const C = T.free("C");
      const D = T.free("D");
      const E = T.intersection("E", [A, B], [C, D]);
      const F = T.intersection("F", [A, D], [B, C]);
      const L = T.midpoint("L", A, C);
      const M = T.midpoint("M", B, D);
      const N = T.midpoint("N", E, F);
      return T.collinear(L, M, N);
    }
  },
  {
    id: "napoleon",
    name: "Napoleon's theorem",
    statement: "the centres of the equilateral triangles built outwards on the sides of any triangle form an equilateral triangle",
    build(T) {
      const [A, B, C] = triangle2(T);
      const s = T.unknown("s", (v) => v.pow(2).sub(3));
      const centre = (name, P, Q) => T.where(name, (N) => [N.x.mul(6).sub(P.x.add(Q.x).mul(3)).sub(s.mul(Q.y.sub(P.y))), N.y.mul(6).sub(P.y.add(Q.y).mul(3)).add(s.mul(Q.x.sub(P.x)))], `${name} is the centre of the equilateral triangle on ${P}${Q}`);
      const L = centre("L", A, B);
      const M = centre("M", B, C);
      const N = centre("N", C, A);
      return [T.equalLength(L, M, M, N), T.equalLength(M, N, N, L)];
    }
  }
];
var provable = Object.freeze(LIST.map(({ id, name, statement }) => Object.freeze({ id, name, statement })));
var run = (entry, options) => {
  const T = configuration(entry.name);
  const proof = T.prove(entry.build(T), options);
  proof.statement = entry.statement;
  return proof;
};
var proofs = Object.freeze({
  ...Object.fromEntries(LIST.map((entry) => [entry.id, (options) => run(entry, options)])),
  all: (options) => LIST.map((entry) => ({ id: entry.id, name: entry.name, statement: entry.statement, proof: run(entry, options) })),
  setup: (id) => {
    const entry = LIST.find((e) => e.id === id) ?? refuse("unknown-theorem", `no theorem "${id}": see provable for the list`);
    const T = configuration(entry.name);
    return { configuration: T, conclusion: entry.build(T) };
  }
});
// ../shelf/geo/src/topology.js
var refuse2 = (code, message) => {
  throw new GeoError(code, message);
};
function parseEdgeWord(text) {
  if (Array.isArray(text))
    return text.map((t) => typeof t === "string" ? { label: t, exp: 1 } : { label: t.label, exp: t.exp < 0 ? -1 : 1 });
  const src = String(text).replace(/⁻¹/g, "^-1").replace(/−/g, "-");
  const out = [];
  const re = /\s*([A-Za-z][0-9]*)\s*(\^\s*\(?\s*-1\s*\)?|\^\s*\(?\s*1\s*\)?|')?/y;
  let pos = 0;
  while (pos < src.length) {
    if (/^\s*$/.test(src.slice(pos)))
      break;
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m)
      refuse2("bad-argument", `cannot read the edge word at "${src.slice(pos)}": use letters such as a, b1 and inverses a^-1 or a'`);
    out.push({ label: m[1], exp: m[2] && /-1|'/.test(m[2]) ? -1 : 1 });
    pos = re.lastIndex;
  }
  if (!out.length)
    refuse2("bad-argument", "an edge word needs at least one edge");
  return out;
}
var formatEdgeWord = (w) => w.map((t) => t.exp < 0 ? `${t.label}^-1` : t.label).join(" ");
var invertWord = (w) => w.map((t) => ({ label: t.label, exp: -t.exp })).reverse();

class UnionFind {
  constructor(n) {
    this.p = Array.from({ length: n }, (_, i) => i);
  }
  find(i) {
    while (this.p[i] !== i)
      i = this.p[i] = this.p[this.p[i]];
    return i;
  }
  union(i, j) {
    const [a, b] = [this.find(i), this.find(j)];
    if (a !== b)
      this.p[Math.max(a, b)] = Math.min(a, b);
  }
}
function classifySurface({ eulerCharacteristic, euler, orientable, boundaryComponents = 0 }) {
  const chi = eulerCharacteristic ?? euler;
  if (!Number.isInteger(chi))
    refuse2("bad-argument", "classifySurface needs the Euler characteristic as a whole number");
  if (typeof orientable !== "boolean")
    refuse2("bad-argument", "classifySurface needs orientable: true or false");
  const b = boundaryComponents;
  if (!Number.isInteger(b) || b < 0)
    refuse2("bad-argument", `the number of boundary circles is a whole number, 0 or more; got ${b}`);
  const twice = 2 - chi - b;
  let genus = null;
  let crosscaps = null;
  if (orientable) {
    if (twice < 0 || twice % 2)
      refuse2("not-a-surface", `no orientable surface has χ = ${chi} with ${b} boundary circle${b === 1 ? "" : "s"}`);
    genus = twice / 2;
  } else {
    if (twice < 1)
      refuse2("not-a-surface", `no non-orientable surface has χ = ${chi} with ${b} boundary circle${b === 1 ? "" : "s"}`);
    crosscaps = twice;
  }
  let base;
  if (orientable)
    base = genus === 0 ? "sphere" : genus === 1 ? "torus" : `connected sum of ${genus} tori`;
  else
    base = crosscaps === 1 ? "projective plane" : crosscaps === 2 ? "Klein bottle" : `connected sum of ${crosscaps} projective planes`;
  let name = base;
  if (b) {
    if (orientable && genus === 0 && b === 1)
      name = "disk";
    else if (orientable && genus === 0 && b === 2)
      name = "annulus";
    else if (!orientable && crosscaps === 1 && b === 1)
      name = "Möbius band";
    else
      name = `${base} with ${b} hole${b === 1 ? "" : "s"}`;
  }
  const parts = [];
  if (orientable)
    for (let i = 1;i <= genus; i++)
      parts.push(`a${i} b${i} a${i}^-1 b${i}^-1`);
  else
    for (let i = 1;i <= crosscaps; i++)
      parts.push(`a${i} a${i}`);
  for (let j = 1;j <= b; j++)
    parts.push(`x${j} c${j} x${j}^-1`);
  const normalForm = parts.length ? parts.join(" ") : "a a^-1";
  return Object.freeze({ eulerCharacteristic: chi, orientable, genus, crosscaps, boundaryComponents: b, closed: b === 0, name, normalForm });
}

class Surface {
  constructor(faces, { name = null } = {}) {
    const words = (Array.isArray(faces) && faces.length && (typeof faces[0] === "string" || Array.isArray(faces[0])) ? faces : [faces]).map(parseEdgeWord);
    this.faces = Object.freeze(words.map((w) => Object.freeze(w.map((t) => Object.freeze(t)))));
    this.name = name;
    const occ = new Map;
    words.forEach((w, f) => w.forEach((t, i) => {
      if (!occ.has(t.label))
        occ.set(t.label, []);
      occ.get(t.label).push({ face: f, pos: i, exp: t.exp });
    }));
    for (const [label, l] of occ)
      if (l.length > 2)
        refuse2("not-a-surface", `edge ${label} appears ${l.length} times; each edge is glued at most once (two appearances)`);
    this.edges = Object.freeze([...occ.keys()]);
    this._occ = occ;
    const uf = new UnionFind(words.length);
    for (const l of occ.values())
      if (l.length === 2)
        uf.union(l[0].face, l[1].face);
    if (words.some((_, f) => uf.find(f) !== 0))
      refuse2("not-connected", "the polygons do not form one connected surface");
    const start = [];
    let c = 0;
    for (const w of words) {
      start.push(c);
      c += w.length;
    }
    const corner = (f, i) => start[f] + i % words[f].length;
    const cu = new UnionFind(c);
    const tail = new Map;
    const head = new Map;
    for (const [label, l] of occ) {
      const ends = l.map(({ face, pos, exp }) => exp > 0 ? [corner(face, pos), corner(face, pos + 1)] : [corner(face, pos + 1), corner(face, pos)]);
      for (let k = 1;k < ends.length; k++) {
        cu.union(ends[0][0], ends[k][0]);
        cu.union(ends[0][1], ends[k][1]);
      }
      tail.set(label, ends[0][0]);
      head.set(label, ends[0][1]);
    }
    const classes = new Map;
    for (let i = 0;i < c; i++) {
      const r = cu.find(i);
      if (!classes.has(r))
        classes.set(r, classes.size);
    }
    const vOf = (i) => classes.get(cu.find(i));
    this.vertexCount = classes.size;
    this._ends = new Map(this.edges.map((e) => [e, [vOf(tail.get(e)), vOf(head.get(e))]]));
    this.boundaryEdges = Object.freeze(this.edges.filter((e) => occ.get(e).length === 1));
    const o = Array(words.length).fill(0);
    o[0] = 1;
    let orientable = true;
    const queue = [0];
    while (queue.length) {
      const f = queue.shift();
      for (const [, l] of occ) {
        if (l.length !== 2)
          continue;
        const [p, q] = l;
        if (p.face === q.face) {
          if (p.face === f && p.exp === q.exp)
            orientable = false;
          continue;
        }
        const [me, other] = p.face === f ? [p, q] : q.face === f ? [q, p] : [null, null];
        if (!me)
          continue;
        const want = -o[f] * me.exp * other.exp;
        if (!o[other.face]) {
          o[other.face] = want;
          queue.push(other.face);
        } else if (o[other.face] !== want)
          orientable = false;
      }
    }
    this.orientable = orientable;
    this._orientation = orientable ? o : null;
    const bu = new UnionFind(this.vertexCount);
    const touched = new Set;
    for (const e of this.boundaryEdges) {
      const [a, b] = this._ends.get(e);
      bu.union(a, b);
      touched.add(a);
      touched.add(b);
    }
    this.boundaryComponents = new Set([...touched].map((v) => bu.find(v))).size;
    Object.freeze(this);
  }
  get cells() {
    return [this.vertexCount, this.edges.length, this.faces.length];
  }
  get eulerCharacteristic() {
    return this.vertexCount - this.edges.length + this.faces.length;
  }
  get closed() {
    return this.boundaryComponents === 0;
  }
  get boundaryMatrices() {
    const V = this.vertexCount;
    const d1 = Array.from({ length: V }, () => Array(this.edges.length).fill(0));
    this.edges.forEach((e, j) => {
      const [t, h] = this._ends.get(e);
      d1[h][j] += 1;
      d1[t][j] -= 1;
    });
    const idx = new Map(this.edges.map((e, i) => [e, i]));
    const d2 = this.edges.map(() => Array(this.faces.length).fill(0));
    this.faces.forEach((w, f) => w.forEach((t) => d2[idx.get(t.label)][f] += t.exp));
    return [d1, d2];
  }
  chainComplex() {
    return chainComplex2(this.boundaryMatrices, { sizes: this.cells });
  }
  homology(k, options) {
    return this.chainComplex().homology(k, options);
  }
  homologyGroups(options) {
    return this.chainComplex().homologyGroups(options);
  }
  betti(options) {
    return this.chainComplex().betti(options);
  }
  classify() {
    return classifySurface({ eulerCharacteristic: this.eulerCharacteristic, orientable: this.orientable, boundaryComponents: this.boundaryComponents });
  }
  fundamentalGroup() {
    const tree = spanningTree(this.vertexCount, this.edges.map((e) => this._ends.get(e)));
    const gens = this.edges.filter((_, i) => !tree.has(i));
    const keep = new Set(gens);
    const rels = this.faces.map((w) => formatEdgeWord(w.filter((t) => keep.has(t.label)))).filter(Boolean);
    return presentation2(gens, rels);
  }
  singleFace() {
    if (this.faces.length === 1)
      return this;
    let faces = this.faces.map((w) => [...w]);
    while (faces.length > 1) {
      let found = null;
      for (let i = 0;i < faces.length && !found; i++) {
        for (const t of faces[i]) {
          const j = faces.findIndex((w, k) => k !== i && w.some((u) => u.label === t.label));
          if (j >= 0) {
            found = [i, j, t.label];
            break;
          }
        }
      }
      const [i, j, x] = found;
      let A = faces[i];
      let B = faces[j];
      const ea = A.find((t) => t.label === x).exp;
      if (B.find((t) => t.label === x).exp === ea)
        B = invertWord(B);
      const ia = A.findIndex((t) => t.label === x);
      A = [...A.slice(ia + 1), ...A.slice(0, ia)];
      const ib = B.findIndex((t) => t.label === x);
      B = [...B.slice(ib + 1), ...B.slice(0, ib)];
      let merged = [...A, ...B];
      if (!merged.length)
        merged = [{ label: x, exp: 1 }, { label: x, exp: -1 }];
      faces = faces.filter((_, k) => k !== i && k !== j);
      faces.push(merged);
    }
    return new Surface([faces[0]], { name: this.name });
  }
  connectedSum(other) {
    const T = other instanceof Surface ? other : surface(other);
    if (!this.closed || !T.closed)
      refuse2("unsupported", "connected sums are of closed surfaces in this version");
    const a = this.singleFace().faces[0];
    const b = T.singleFace().faces[0];
    const used = new Set(a.map((t) => t.label));
    const rename = new Map;
    for (const t of b) {
      if (rename.has(t.label))
        continue;
      let name = t.label;
      if (used.has(name)) {
        const letter = name[0];
        let k = 1;
        while (used.has(`${letter}${k}`) || [...rename.values()].includes(`${letter}${k}`))
          k++;
        name = `${letter}${k}`;
      }
      rename.set(t.label, name);
      used.add(name);
    }
    return new Surface([[...a, ...b.map((t) => ({ label: rename.get(t.label), exp: t.exp }))]]);
  }
  toString() {
    return this.faces.map(formatEdgeWord).join(" | ");
  }
}
function surface(faces, options) {
  return new Surface(faces, options);
}
function spanningTree(n, ends) {
  const uf = new UnionFind(n);
  const tree = new Set;
  ends.forEach(([a, b], i) => {
    if (uf.find(a) !== uf.find(b)) {
      uf.union(a, b);
      tree.add(i);
    }
  });
  return tree;
}
var cmpV = (a, b) => typeof a === "number" && typeof b === "number" ? a - b : String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
var keyOf = (s) => JSON.stringify(s);

class SimplicialComplex {
  constructor(simplices, { name = null } = {}) {
    if (!Array.isArray(simplices) || !simplices.length)
      refuse2("bad-argument", "a simplicial complex needs at least one simplex");
    const byDim = [];
    const seen = new Set;
    for (const s0 of simplices) {
      if (!Array.isArray(s0) || !s0.length)
        refuse2("bad-argument", "each simplex is a nonempty list of vertices");
      const s = [...new Set(s0)].sort(cmpV);
      if (s.length !== s0.length)
        refuse2("bad-argument", `the simplex [${s0}] repeats a vertex`);
      if (s.length > 16)
        refuse2("unsupported", "simplices of dimension above 15 are not supported");
      for (let m = 1;m < 1 << s.length; m++) {
        const f = s.filter((_, i) => m >> i & 1);
        const k = keyOf(f);
        if (seen.has(k))
          continue;
        seen.add(k);
        (byDim[f.length - 1] ??= []).push(f);
      }
    }
    for (const l of byDim)
      l.sort((x, y) => {
        for (let i = 0;i < x.length; i++) {
          const c = cmpV(x[i], y[i]);
          if (c)
            return c;
        }
        return 0;
      });
    this._faces = byDim.map((l) => Object.freeze(l.map((f) => Object.freeze(f))));
    this._index = byDim.map((l) => new Map(l.map((f, i) => [keyOf(f), i])));
    this.dimension = byDim.length - 1;
    this.vertices = Object.freeze(byDim[0].map((f) => f[0]));
    this.name = name;
    const inLarger = new Set;
    for (let d = 1;d <= this.dimension; d++)
      for (const f of byDim[d])
        for (let i = 0;i < f.length; i++)
          inLarger.add(keyOf(f.filter((_, t) => t !== i)));
    this.facets = Object.freeze(byDim.flat().filter((f) => !inLarger.has(keyOf(f))));
    Object.freeze(this);
  }
  faces(k) {
    return this._faces[k] ?? [];
  }
  get fVector() {
    return this._faces.map((l) => l.length);
  }
  get eulerCharacteristic() {
    return this.fVector.reduce((s, n, k) => s + (k % 2 ? -n : n), 0);
  }
  get isPure() {
    return this.facets.every((f) => f.length === this.dimension + 1);
  }
  boundary(k) {
    if (k < 1 || k > this.dimension)
      return null;
    const rows = this._faces[k - 1];
    const M = rows.map(() => Array(this._faces[k].length).fill(0));
    this._faces[k].forEach((f, j) => f.forEach((_, i) => {
      M[this._index[k - 1].get(keyOf(f.filter((_, t) => t !== i)))][j] += i % 2 ? -1 : 1;
    }));
    return M;
  }
  chainComplex() {
    return chainComplex2(Array.from({ length: this.dimension }, (_, i) => this.boundary(i + 1)), { sizes: this.fVector });
  }
  homology(k, options) {
    return this.chainComplex().homology(k, options);
  }
  homologyGroups(options) {
    return this.chainComplex().homologyGroups(options);
  }
  betti(options) {
    return this.chainComplex().betti(options);
  }
  link(v) {
    const out = [];
    for (const f of this.facets)
      if (f.includes(v) && f.length > 1)
        out.push(f.filter((u) => u !== v));
    return out.length ? new SimplicialComplex(out) : null;
  }
  components() {
    const idx = new Map(this.vertices.map((v, i) => [keyOf(v), i]));
    const uf = new UnionFind(this.vertices.length);
    for (const [a, b] of this.faces(1))
      uf.union(idx.get(keyOf(a)), idx.get(keyOf(b)));
    const groups = new Map;
    this.vertices.forEach((v, i) => {
      const r = uf.find(i);
      if (!groups.has(r))
        groups.set(r, []);
      groups.get(r).push(v);
    });
    return [...groups.values()];
  }
  get isConnected() {
    return this.components().length === 1;
  }
  surfaceCheck() {
    if (this.dimension !== 2 || !this.isPure)
      return { surface: false, reason: "not pure of dimension 2" };
    const count = new Map;
    for (const t of this.faces(2))
      for (let i = 0;i < 3; i++) {
        const k = keyOf(t.filter((_, s) => s !== i));
        count.set(k, (count.get(k) ?? 0) + 1);
      }
    for (const [k, c] of count)
      if (c > 2)
        return { surface: false, reason: `edge ${k} is in ${c} triangles` };
    for (const v of this.vertices) {
      const L = this.link(v);
      const edges = L.faces(1);
      const deg = new Map;
      for (const [a, b] of edges) {
        deg.set(keyOf(a), (deg.get(keyOf(a)) ?? 0) + 1);
        deg.set(keyOf(b), (deg.get(keyOf(b)) ?? 0) + 1);
      }
      if ([...deg.values()].some((d) => d > 2) || !L.isConnected || L.dimension !== 1)
        return { surface: false, reason: `the link of vertex ${v} is not a circle or an arc` };
    }
    return { surface: true };
  }
  get isSurface() {
    return this.surfaceCheck().surface;
  }
  toSurface() {
    const check = this.surfaceCheck();
    if (!check.surface)
      refuse2("not-a-surface", `not a triangulated surface: ${check.reason}`);
    if (!this.isConnected)
      refuse2("not-connected", "the complex is not connected");
    const lab = (a, b) => `e${this._index[1].get(keyOf([a, b])) + 1}`;
    const words = this.faces(2).map(([a, b, c]) => [{ label: lab(a, b), exp: 1 }, { label: lab(b, c), exp: 1 }, { label: lab(a, c), exp: -1 }]);
    return new Surface(words, { name: this.name });
  }
  classify() {
    return this.toSurface().classify();
  }
  fundamentalGroup() {
    if (!this.isConnected)
      refuse2("not-connected", "π₁ needs a connected complex");
    const vi = new Map(this.vertices.map((v, i) => [keyOf(v), i]));
    const edges = this.faces(1);
    const tree = spanningTree(this.vertices.length, edges.map(([a, b]) => [vi.get(keyOf(a)), vi.get(keyOf(b))]));
    const name = (i) => `e${i + 1}`;
    const gens = edges.map((_, i) => i).filter((i) => !tree.has(i)).map(name);
    const keep = new Set(gens);
    const lab = (a, b) => name(this._index[1].get(keyOf([a, b])));
    const rels = this.faces(2).map(([a, b, c]) => [lab(a, b), lab(b, c), `${lab(a, c)}^-1`].filter((t) => keep.has(t.replace("^-1", ""))).join(" ")).filter(Boolean);
    return presentation2(gens, rels);
  }
  toString() {
    return `simplicial complex: f-vector (${this.fVector.join(", ")}), ${this.facets.length} facets`;
  }
}
function simplicialComplex(simplices, options) {
  return new SimplicialComplex(simplices, options);
}
var range = (n, from = 1) => Array.from({ length: n }, (_, i) => i + from);
var simplicial = Object.freeze({
  simplex: (n) => new SimplicialComplex([range(n + 1)], { name: `${n}-simplex` }),
  sphere(n) {
    const V = range(n + 2);
    return new SimplicialComplex(V.map((v) => V.filter((u) => u !== v)), { name: `${n}-sphere` });
  },
  torus: () => new SimplicialComplex([[1, 2, 4], [2, 3, 5], [3, 4, 6], [4, 5, 7], [5, 6, 1], [6, 7, 2], [7, 1, 3], [1, 2, 6], [2, 3, 7], [3, 4, 1], [4, 5, 2], [5, 6, 3], [6, 7, 4], [7, 1, 5]], { name: "torus" }),
  projectivePlane: () => new SimplicialComplex([[1, 2, 3], [1, 3, 4], [1, 4, 5], [1, 5, 6], [1, 6, 2], [2, 3, 5], [3, 4, 6], [4, 5, 2], [5, 6, 3], [6, 2, 4]], { name: "projective plane" }),
  kleinBottle() {
    const [m, n] = [3, 4];
    const v = (i, j) => {
      let [x, y] = [(i % m + m) % m, j];
      if (y === n)
        [x, y] = [(m - x) % m, 0];
      return y * m + x + 1;
    };
    const tris = [];
    for (let i = 0;i < m; i++)
      for (let j = 0;j < n; j++) {
        tris.push([v(i, j), v(i + 1, j), v(i + 1, j + 1)]);
        tris.push([v(i, j), v(i, j + 1), v(i + 1, j + 1)]);
      }
    return new SimplicialComplex(tris, { name: "Klein bottle" });
  },
  fromGraph(G) {
    const vs = typeof G.vertices === "function" ? G.vertices() : G.vertices;
    const es = (typeof G.edges === "function" ? G.edges() : G.edges).map((e) => Array.isArray(e) ? e : [e.from, e.to]);
    const used = new Set(es.flat().map(keyOf));
    const loose = (vs ?? []).filter((v) => !used.has(keyOf(v))).map((v) => [v]);
    if (es.some(([a, b]) => keyOf(a) === keyOf(b)))
      refuse2("unsupported", "a loop is not a simplex");
    return new SimplicialComplex([...es, ...loose], { name: "graph" });
  },
  fromPolyhedron(P) {
    const tris = [];
    for (const f of P.faces)
      for (let i = 1;i + 1 < f.length; i++)
        tris.push([f[0] + 1, f[i] + 1, f[i + 1] + 1]);
    return new SimplicialComplex(tris, { name: P.name ?? "polyhedron" });
  }
});
// ../shelf/geo/src/finite-spaces.js
var refuse3 = (code, message) => {
  throw new GeoError(code, message);
};
var popcount = (m) => {
  let c = 0;
  while (m) {
    m &= m - 1;
    c++;
  }
  return c;
};

class FiniteSpace {
  constructor(points, opens, { check = true, name = null } = {}) {
    if (!Array.isArray(points))
      refuse3("bad-argument", "a finite space needs a list of points");
    const pts = [...points];
    if (new Set(pts.map(String)).size !== pts.length)
      refuse3("bad-argument", "the points must be distinct");
    if (pts.length > 30)
      refuse3("unsupported", "finite spaces have at most 30 points here");
    this.points = Object.freeze(pts);
    this._idx = new Map(pts.map((p, i) => [String(p), i]));
    this.name = name;
    const full = pts.length === 30 ? 1073741823 : (1 << pts.length) - 1;
    this._full = full;
    const masks = [...new Set(opens.map((A) => this._mask(A)))];
    if (check) {
      const set = new Set(masks);
      if (!set.has(0))
        refuse3("not-a-topology", "the empty set must be open");
      if (!set.has(full))
        refuse3("not-a-topology", "the whole set must be open");
      for (const a of masks)
        for (const b of masks) {
          if (!set.has(a | b))
            refuse3("not-a-topology", `the union of {${this._list(a)}} and {${this._list(b)}} is not open`);
          if (!set.has(a & b))
            refuse3("not-a-topology", `the intersection of {${this._list(a)}} and {${this._list(b)}} is not open`);
        }
    }
    masks.sort((a, b) => popcount(a) - popcount(b) || a - b);
    this._opens = masks;
    this._openSet = new Set(masks);
    this._U = pts.map((_, i) => masks.filter((m) => m >> i & 1).reduce((x, m) => x & m, full));
    Object.freeze(this);
  }
  _mask(A) {
    let m = 0;
    for (const p of A) {
      const i = this._idx.get(String(p));
      if (i === undefined)
        refuse3("bad-argument", `${p} is not a point of the space`);
      m |= 1 << i;
    }
    return m;
  }
  _list(m) {
    return this.points.filter((_, i) => m >> i & 1);
  }
  get size() {
    return this.points.length;
  }
  get opens() {
    return this._opens.map((m) => this._list(m));
  }
  get closedSets() {
    return this._opens.map((m) => this._list(this._full & ~m)).reverse();
  }
  isOpen(A) {
    return this._openSet.has(this._mask(A));
  }
  isClosed(A) {
    return this._openSet.has(this._full & ~this._mask(A));
  }
  interior(A) {
    const a = this._mask(A);
    return this._list(this._opens.filter((m) => (m & ~a) === 0).reduce((x, m) => x | m, 0));
  }
  closure(A) {
    const a = this._mask(A);
    const closed = this._opens.map((m) => this._full & ~m).filter((c) => (a & ~c) === 0);
    return this._list(closed.reduce((x, c) => x & c, this._full));
  }
  boundary(A) {
    const cl = this._mask(this.closure(A));
    const int = this._mask(this.interior(A));
    return this._list(cl & ~int);
  }
  isDense(A) {
    return this._mask(this.closure(A)) === this._full;
  }
  minimalOpen(x) {
    return this._list(this._U[this._mask([x]).toString(2).length - 1]);
  }
  get minimalBasis() {
    return [...new Set(this._U)].map((m) => this._list(m));
  }
  isBasis(family) {
    const fs = family.map((A) => this._mask(A));
    if (fs.some((m) => !this._openSet.has(m)))
      return false;
    return this._U.every((u, i) => fs.some((m) => m >> i & 1 && (m & ~u) === 0));
  }
  get specialization() {
    const out = [];
    this.points.forEach((x, i) => this.points.forEach((y, j) => {
      if (this._U[i] >> j & 1)
        out.push([x, y]);
    }));
    return out;
  }
  get isT0() {
    return new Set(this._U).size === this.points.length;
  }
  get isT1() {
    return this._U.every((u, i) => u === 1 << i);
  }
  get isHausdorff() {
    return this.isT1;
  }
  components() {
    const n = this.points.length;
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = (i) => parent[i] === i ? i : parent[i] = find(parent[i]);
    this._U.forEach((u, i) => {
      for (let j = 0;j < n; j++)
        if (u >> j & 1)
          parent[find(j)] = find(i);
    });
    const groups = new Map;
    for (let i = 0;i < n; i++) {
      const r = find(i);
      if (!groups.has(r))
        groups.set(r, 0);
      groups.set(r, groups.get(r) | 1 << i);
    }
    return [...groups.values()].map((m) => this._list(m));
  }
  get isConnected() {
    return this.points.length === 0 || this.components().length === 1;
  }
  get isCompact() {
    return true;
  }
  subspace(A) {
    const a = this._mask(A);
    const pts = this._list(a);
    return new FiniteSpace(pts, [...new Set(this._opens.map((m) => m & a))].map((m) => this._list(m)), { check: false });
  }
  continuity(f, Y) {
    const g = typeof f === "function" ? f : f instanceof Map ? (x) => f.get(x) : (x) => f[x];
    const img = this.points.map((x) => {
      const y = g(x);
      if (!Y._idx.has(String(y)))
        refuse3("bad-argument", `f(${x}) = ${y} is not a point of the target`);
      return Y._idx.get(String(y));
    });
    for (const V of Y._opens) {
      let pre = 0;
      img.forEach((j, i) => {
        if (V >> j & 1)
          pre |= 1 << i;
      });
      if (!this._openSet.has(pre))
        return { continuous: false, witness: { open: Y._list(V), preimage: this._list(pre) } };
    }
    return { continuous: true };
  }
  isContinuous(f, Y) {
    return this.continuity(f, Y).continuous;
  }
  equals(other) {
    return this.points.length === other.points.length && this._opens.length === other._opens.length && other.opens.every((A) => this.isOpen(A));
  }
  toString() {
    return `{${this.opens.map((A) => `{${A.join(", ")}}`).join(", ")}}`;
  }
}
function finiteSpace(points, opens, options) {
  return new FiniteSpace(points, opens, options);
}
function fromBasis(points, basis) {
  const S = new FiniteSpace(points, [[], points], { check: false });
  const bs = basis.map((B) => S._mask(B));
  const full = S._full;
  if (bs.reduce((x, m) => x | m, 0) !== full)
    refuse3("not-a-basis", "the basis sets do not cover the space");
  for (const a of bs)
    for (const b of bs) {
      const ab = a & b;
      for (let i = 0;i < points.length; i++) {
        if (!(ab >> i & 1))
          continue;
        if (!bs.some((c) => c >> i & 1 && (c & ~ab) === 0))
          refuse3("not-a-basis", `no basis set contains ${points[i]} inside {${S._list(a)}} ∩ {${S._list(b)}}`);
      }
    }
  const opens = new Set([0]);
  for (const b of bs)
    for (const m of [...opens])
      opens.add(m | b);
  return new FiniteSpace(points, [...opens].map((m) => S._list(m)), { check: false });
}
function fromPreorder(points, pairs) {
  const S = new FiniteSpace(points, [[], points], { check: false });
  const n = points.length;
  const up = points.map((_, i) => 1 << i);
  for (const [x, y] of pairs)
    up[S._mask([x]).toString(2).length - 1] |= S._mask([y]);
  for (let changed = true;changed; ) {
    changed = false;
    for (let i = 0;i < n; i++)
      for (let j = 0;j < n; j++) {
        if (up[i] >> j & 1 && (up[i] | up[j]) !== up[i]) {
          up[i] |= up[j];
          changed = true;
        }
      }
  }
  const opens = new Set([0]);
  for (const u of up)
    for (const m of [...opens])
      opens.add(m | u);
  return new FiniteSpace(points, [...opens].map((m) => S._list(m)), { check: false });
}
function* preorders(n) {
  const off = [];
  for (let i = 0;i < n; i++)
    for (let j = 0;j < n; j++)
      if (i !== j)
        off.push([i, j]);
  const total = 2 ** off.length;
  for (let m = 0;m < total; m++) {
    const up = Array.from({ length: n }, (_, i) => 1 << i);
    for (let k = 0;k < off.length; k++)
      if (Math.floor(m / 2 ** k) % 2)
        up[off[k][0]] |= 1 << off[k][1];
    let ok = true;
    for (let i = 0;i < n && ok; i++) {
      for (let j = 0;j < n; j++)
        if (up[i] >> j & 1 && (up[j] & ~up[i]) !== 0) {
          ok = false;
          break;
        }
    }
    if (ok)
      yield up;
  }
}
function countTopologies(n, { t0 = false } = {}) {
  if (!Number.isInteger(n) || n < 0)
    refuse3("bad-argument", "countTopologies(n) needs a whole number n ≥ 0");
  if (n > 5)
    refuse3("unsupported", "counting by preorders is limited to n ≤ 5 here (6 points have 209527 topologies)");
  if (n === 0)
    return 1;
  let c = 0;
  for (const up of preorders(n))
    if (!t0 || new Set(up).size === n)
      c++;
  return c;
}
function allTopologies(points, { t0 = false } = {}) {
  if (points.length > 4)
    refuse3("unsupported", "listing topologies is limited to 4 points here");
  const out = [];
  for (const up of preorders(points.length)) {
    if (t0 && new Set(up).size !== points.length)
      continue;
    const pairs = [];
    up.forEach((u, i) => points.forEach((p, j) => {
      if (i !== j && u >> j & 1)
        pairs.push([points[i], p]);
    }));
    out.push(fromPreorder(points, pairs));
  }
  return out;
}
var finiteSpaces = Object.freeze({
  discrete: (points) => fromBasis(points, points.map((p) => [p])),
  indiscrete: (points) => new FiniteSpace(points, [[], points]),
  sierpinski: () => new FiniteSpace([0, 1], [[], [1], [0, 1]], { name: "Sierpiński space" }),
  pseudocircle: () => fromPreorder(["c", "d", "a", "b"], [["c", "a"], ["c", "b"], ["d", "a"], ["d", "b"]])
});
// ../shelf/geo/src/pictures.js
function toSurd(x) {
  const v = num(x);
  if (v instanceof Rational)
    return surd2(v);
  const p = v.poly;
  if (!p || p.length !== 3)
    return null;
  const [c0, c1, c2] = p.map((c) => BigInt(c));
  const disc = c1 * c1 - 4n * c0 * c2;
  const a = new Rational(-c1, 2n * c2);
  const b = new Rational(1n, 2n * c2);
  const plus = surd2(a, b, disc);
  const minus = surd2(a, b.negate(), disc);
  const f = N.toNumber(v);
  return Math.abs(plus.toNumber() - f) < Math.abs(minus.toNumber() - f) ? plus : minus;
}
var fromSurd = (s) => {
  if (s.b.numerator === 0n)
    return s.a;
  return N.add(s.a, N.mul(s.b, N.sqrt(new Rational(s.d))));
};
var needSurd = (x, what) => toSurd(x) ?? refuse("not-in-graphics", `${what} is ${N.text(x)}, which is not rational or of the form a + b√d, so graphics cannot hold it exactly`);
function toGraphics(x) {
  if (x instanceof Point)
    return point2(needSurd(x.x, "x"), needSurd(x.y, "y"));
  if (x instanceof Line)
    return line2({ a: needSurd(x.a, "a"), b: needSurd(x.b, "b"), c: needSurd(N.neg(x.c), "c") });
  if (x instanceof Circle)
    return circle2(toGraphics(x.center), { r2: needSurd(x.radius2, "the squared radius") });
  if (x instanceof Polygon)
    return polygon2(x.vertices.map(toGraphics));
  if (x instanceof Triangle)
    return polygon2([x.A, x.B, x.C].map(toGraphics));
  refuse("bad-argument", "toGraphics takes a point, line, circle, polygon or triangle");
}
function fromGraphics(x) {
  if (x instanceof Point2)
    return new Point(fromSurd(x.x), fromSurd(x.y));
  if (x instanceof Line2)
    return new Line(fromSurd(x.a), fromSurd(x.b), N.neg(fromSurd(x.c)));
  if (x instanceof Circle2)
    return new Circle(fromGraphics(x.center), fromSurd(surd2(x.r2)));
  if (x instanceof Polygon2)
    return new Polygon(x.vertices.map(fromGraphics));
  refuse("bad-argument", "fromGraphics takes a graphics point, line, circle or polygon");
}
var xy2 = (p) => p.toNumbers();
function shapesFor(obj, style, win) {
  const o = obj?.item ?? obj;
  const s = { color: obj?.color, width: obj?.width, dash: obj?.dash, fill: obj?.fill, fillAlpha: obj?.fillAlpha };
  const out = [];
  if (o instanceof Point) {
    out.push(dot2(xy2(o), { r: 4, ...s, ...style }));
    if (obj?.label)
      out.push(text2(xy2(o), obj.label, { anchor: "ne", color: s.color, size: 13 }));
  } else if (o instanceof Line) {
    const [a, b, c] = [o.a, o.b, o.c].map(N.toNumber);
    const [x0, x1] = win.x;
    const [y0, y1] = win.y;
    const pts = Math.abs(b) > Math.abs(a) ? [[x0, -(a * x0 + c) / b], [x1, -(a * x1 + c) / b]] : [[-(b * y0 + c) / a, y0], [-(b * y1 + c) / a, y1]];
    out.push(path2(pts, { width: 1.6, ...s }));
  } else if (o instanceof Circle) {
    const [cx, cy] = xy2(o.center);
    const r = Math.sqrt(N.toNumber(o.radius2));
    out.push(path2(Array.from({ length: 145 }, (_, k) => [cx + r * Math.cos(2 * Math.PI * k / 144), cy + r * Math.sin(2 * Math.PI * k / 144)]), { width: 1.6, ...s }));
  } else if (o instanceof Polygon || o instanceof Triangle) {
    const vs = o instanceof Triangle ? [o.A, o.B, o.C] : o.vertices;
    out.push(path2(vs.map(xy2), { closed: true, fillAlpha: 0.12, fill: s.fill ?? s.color, width: 1.6, ...s }));
  } else if (Array.isArray(o) && o.length === 2 && o[0] instanceof Point) {
    out.push(path2(o.map(xy2), { width: 1.8, ...s }));
  } else
    refuse("bad-argument", "geoFigure draws points, lines, circles, segments [p, q], polygons and triangles");
  return out;
}
var pointsOf = (o) => {
  o = o?.item ?? o;
  if (o instanceof Point)
    return [o];
  if (o instanceof Circle) {
    const [cx, cy] = xy2(o.center);
    const r = Math.sqrt(N.toNumber(o.radius2));
    return [new Point(String(cx - r), String(cy - r)), new Point(String(cx + r), String(cy + r))].map((p) => p);
  }
  if (o instanceof Polygon)
    return o.vertices;
  if (o instanceof Triangle)
    return [o.A, o.B, o.C];
  if (Array.isArray(o))
    return o.filter((p) => p instanceof Point);
  return [];
};
var windowOf = (objs, pad = 0.15) => {
  const pts = objs.flatMap(pointsOf).map((p) => p.toNumbers ? p.toNumbers() : p);
  if (!pts.length)
    return { x: [-5, 5], y: [-5, 5] };
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
  return { x: [Math.min(...xs) - pad * span, Math.max(...xs) + pad * span], y: [Math.min(...ys) - pad * span, Math.max(...ys) + pad * span] };
};
function geoFigure(items, { x, y, title = "", axes = true } = {}) {
  const win = x && y ? { x: x.map(Number), y: y.map(Number) } : windowOf(items);
  const out = items.flatMap((it, i) => shapesFor(it?.item ? it : { item: it, color: CATEGORY2[i % CATEGORY2.length] }, {}, win));
  const exact = items.every((it) => pointsOf(it).every((p) => N.isRational(p.x) && N.isRational(p.y)) && !((it?.item ?? it) instanceof Circle && !N.isRational((it?.item ?? it).radius2)));
  return figure2({ layers: [shapes2(out)], x: win.x, y: win.y, equal: true, axes, status: exact ? "exact" : "estimated", title });
}
function constructionFrames(c, { title = "Construction" } = {}) {
  const made = c.steps.map((s) => s.makes.map((name) => ({ name, obj: c.objects.get(name) })));
  const all = made.flat().map((m) => m.obj);
  const win = windowOf(all, 0.35);
  const steps = c.steps.map((s, k) => ({ shapes: made[k].flatMap(({ name, obj }) => shapesFor({ item: obj, label: obj instanceof Point ? name : undefined }, {}, win)), note: `${s.step}. ${s.text}` }));
  return stepsFigures2(steps, { title, status: all.every((o) => pointsOf(o).every((p) => N.isRational(p.x) && N.isRational(p.y))) ? "exact" : "estimated" });
}
function tilingFigure(type, { radius = 5, view = radius - 1.5, title } = {}) {
  const patch = tilingPatch(type, { radius });
  if (!patch.ok)
    refuse("no-tiling", patch.reason);
  const polys = patch.polygons.filter((p) => p.points.some(([a, b]) => Math.hypot(a, b) < view + 1));
  return polygonsFigure2(polys, { x: [-view, view], y: [-view, view], title: title ?? `the tiling ${patch.type}`, status: "estimated" });
}
function solidPicture(poly, options = {}) {
  const V = poly.vertices.map((p) => p.map((c) => typeof c === "number" ? c : N.toNumber(num(c))));
  return solidFigure2(V, poly.faces, { title: poly.name ?? "", status: "estimated", ...options });
}
function wallpaperFigure(pattern, { cells = 2, title = "" } = {}) {
  const fl = (c) => typeof c === "number" ? c : N.toNumber(num(c));
  const g = pattern.gram.map((r) => r.map(fl));
  const a = [Math.sqrt(g[0][0]), 0];
  const bx = g[0][1] / a[0];
  const b = [bx, Math.sqrt(Math.max(0, g[1][1] - bx * bx))];
  const at = (u, v) => [u * a[0] + v * b[0], u * a[1] + v * b[1]];
  const out = [];
  for (let i = -cells;i < cells; i++)
    for (let j = -cells;j < cells; j++) {
      out.push(path2([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], { closed: true, color: "#cbd5e1", width: 0.8 }));
      pattern.points.forEach(([u, v], k) => out.push(dot2(at(i + fl(u), j + fl(v)), { r: 3, color: CATEGORY2[(pattern.labels?.[k] ?? 0) % CATEGORY2.length], width: 0 })));
    }
  out.push(path2([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], { closed: true, color: "#334155", width: 1.6 }));
  return figure2({ layers: [shapes2(out)], equal: true, status: "estimated", title, notes: [`${pattern.points.length} points per cell`] });
}
function incidenceFigure(geom, { title = geom.name ?? "" } = {}) {
  const pts = Array.from({ length: geom.v }, (_, i) => geom.labels ? String(geom.labels[i]) : `P${i}`);
  const lines = geom.lines.map((_, j) => `L${j}`);
  const edges = geom.lines.flatMap((l, j) => l.map((p) => [pts[p], lines[j]]));
  return drawGraph2({ vertices: [...pts, ...lines], edges }, { layout: "bipartite", left: pts, title });
}
var hv = (p) => p.v.map(N.toNumber);
var hnorm = (w) => {
  const n = Math.sqrt(Math.max(0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001, w[0] * w[0] - w[1] * w[1] - w[2] * w[2]));
  return [w[0] / n, w[1] / n, w[2] / n];
};
var toModel = (model) => (w) => {
  const [u, v] = model === "klein" ? [w[1] / w[0], w[2] / w[0]] : [w[1] / (1 + w[0]), w[2] / (1 + w[0])];
  if (model !== "halfPlane")
    return [u, v];
  const D = (1 - u) * (1 - u) + v * v;
  return [-2 * v / D, (1 - u * u - v * v) / D];
};
function geodesic(a, b, n = 48) {
  const [p, q] = [hv(a), hv(b)];
  const [ia, ib] = [a instanceof HIdeal, b instanceof HIdeal];
  const mix = (s, t) => hnorm([p[0] * s + q[0] * t, p[1] * s + q[1] * t, p[2] * s + q[2] * t]);
  const out = [];
  for (let k = 0;k <= n; k++) {
    const s = k / n;
    if (ia && ib)
      out.push(mix(Math.exp(7 * (1 - 2 * s)), Math.exp(-7 * (1 - 2 * s))));
    else if (ib)
      out.push(mix(1, Math.expm1(9 * s)));
    else if (ia)
      out.push(mix(Math.expm1(9 * (1 - s)), 1));
    else
      out.push(mix(1 - s, s));
  }
  return out;
}
function hyperbolicFigure(items, { model = "disc", title = "", x, y } = {}) {
  if (!["disc", "klein", "halfPlane"].includes(model))
    refuse("bad-argument", 'model is "disc", "klein" or "halfPlane"');
  const M = toModel(model);
  const out = [];
  const finite = [];
  const curve = (pts, style) => {
    const m = pts.map(M).filter((q) => Number.isFinite(q[0]) && Number.isFinite(q[1]) && Math.abs(q[0]) < 1000 && Math.abs(q[1]) < 1000);
    finite.push(...m);
    if (m.length > 1)
      out.push(path2(m, style));
  };
  if (model !== "halfPlane")
    out.push(path2(Array.from({ length: 181 }, (_, k) => [Math.cos(Math.PI * k / 90), Math.sin(Math.PI * k / 90)]), { color: "#64748b", width: 1.2 }));
  items.forEach((it, i) => {
    const o = it?.item ?? it;
    const color = it?.color ?? CATEGORY2[i % CATEGORY2.length];
    if (o instanceof HPoint) {
      const q = M(hv(o));
      finite.push(q);
      out.push(dot2(q, { r: 4, color }));
      if (it?.label)
        out.push(text2(q, it.label, { anchor: "ne", color, size: 13 }));
    } else if (o instanceof HIdeal) {
      if (model === "halfPlane" && o.halfPlane === null)
        return;
      const q = model === "halfPlane" ? [N.toNumber(o.halfPlane), 0] : [N.toNumber(o.x), N.toNumber(o.y)];
      finite.push(q);
      out.push(dot2(q, { r: 4, color, fill: "#ffffff" }));
    } else if (o instanceof HLine)
      curve(geodesic(...o.ends, 96), { width: 1.6, color });
    else if (o instanceof HTriangle) {
      const [A, B, C] = o.vertices;
      curve([...geodesic(A, B), ...geodesic(B, C), ...geodesic(C, A)], { closed: true, width: 1.6, color, fill: color, fillAlpha: 0.14 });
    } else if (o instanceof HCircle) {
      const c = o.disc;
      const [cx, cy] = c.center.toNumbers();
      const r = Math.sqrt(N.toNumber(c.radius2));
      const pts = Array.from({ length: 145 }, (_, k) => {
        const [u, v] = [cx + r * Math.cos(Math.PI * k / 72), cy + r * Math.sin(Math.PI * k / 72)];
        const d = 1 - u * u - v * v;
        return [(1 + u * u + v * v) / d, 2 * u / d, 2 * v / d];
      });
      curve(pts, { closed: true, width: 1.6, color });
    } else if (Array.isArray(o) && o.length === 2)
      curve(geodesic(o[0], o[1]), { width: 1.8, color });
    else
      refuse("bad-argument", "hyperbolicFigure draws hyperbolic points, ideal points, lines, triangles, circles and segments [p, q]");
  });
  let win = { x: [-1.05, 1.05], y: [-1.05, 1.05] };
  if (model === "halfPlane") {
    const near = finite.filter((q) => Math.abs(q[0]) <= 5 && q[1] <= 5);
    const xs = near.map((q) => q[0]);
    const [lo, hi] = xs.length ? [Math.min(...xs), Math.max(...xs)] : [-1, 1];
    const pad = Math.max(0.4, 0.1 * (hi - lo));
    const top = Math.max(1.5, Math.min(5, Math.max(0, ...near.map((q) => q[1])) * 1.15));
    win = { x: [lo - pad, hi + pad], y: [-0.04 * top, top] };
    out.unshift(path2([[win.x[0], 0], [win.x[1], 0]], { color: "#64748b", width: 1.2 }));
  }
  return figure2({ layers: [shapes2(out)], x: x?.map(Number) ?? win.x, y: y?.map(Number) ?? win.y, equal: true, axes: false, status: "estimated", title });
}
function hyperbolicTilingFigure(p, q, { layers = 3, model = "disc", title } = {}) {
  if (!["disc", "klein"].includes(model))
    refuse("bad-argument", 'model is "disc" or "klein"');
  const patch = hyperbolicTiling(p, q).patch(layers);
  const shade = ["#1d4ed8", "#3b82f6", "#93c5fd", "#bfdbfe", "#dbeafe", "#eff6ff"];
  const M = toModel(model);
  const lift = ([u, v]) => {
    const d = 1 - u * u - v * v;
    return [(1 + u * u + v * v) / d, 2 * u / d, 2 * v / d];
  };
  const out = [path2(Array.from({ length: 181 }, (_, k) => [Math.cos(Math.PI * k / 90), Math.sin(Math.PI * k / 90)]), { color: "#64748b", width: 1.2 })];
  for (const t of patch.tiles) {
    const vs = t.points.map(lift);
    const pts = vs.flatMap((a, i) => {
      const b = vs[(i + 1) % vs.length];
      return Array.from({ length: 8 }, (_, k) => M(hnorm([a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8, a[2] + (b[2] - a[2]) * k / 8])));
    });
    out.push(path2(pts, { closed: true, fill: shade[Math.min(t.layer, shade.length - 1)], fillAlpha: 1, color: "#1e293b", width: 0.7 }));
  }
  return figure2({ layers: [shapes2(out)], x: [-1.05, 1.05], y: [-1.05, 1.05], equal: true, axes: false, status: "estimated", title: title ?? `the tiling {${p}, ${q}}`, notes: [`${patch.tiles.length} tiles: ${patch.counts.join(" + ")}`] });
}
export {
  Angle,
  Circle,
  Configuration,
  Conic,
  Construction,
  FiniteAffinePlane,
  FiniteProjectivePlane,
  FiniteSpace,
  GeoError,
  GeoExpr,
  GeoPoint,
  GreatCircle,
  HCircle,
  HIdeal,
  HIsometry,
  HLine,
  HPoint,
  HTriangle,
  Incidence,
  Length,
  Line,
  Line3,
  N,
  PLine,
  PPoint,
  Plane,
  Point,
  Polygon,
  Polyhedron,
  Projectivity,
  Proof,
  SCircle,
  SIsometry,
  SPoint,
  STriangle,
  SimplicialComplex,
  Surface,
  Transform,
  Triangle,
  Vector,
  affine,
  affinePlane,
  allTopologies,
  angle,
  angleBisector,
  angleSum,
  antipodalMap,
  box,
  brianchon,
  circle,
  circleFromEquation,
  circumcircle,
  classifySurface,
  closestPair,
  collinear,
  collinearP,
  concurrent,
  concurrentP,
  concyclic,
  cone,
  configuration,
  conicCoefficients,
  conicProperties,
  conicThrough,
  construction,
  constructionFrames,
  convexHull,
  countTopologies,
  cross,
  crossRatio,
  cylinder,
  delaunay,
  desargues,
  dilation,
  distance,
  distance2,
  dot,
  equator,
  exteriorAngle,
  fano,
  figureASCII2 as figureASCII,
  figurePDF2 as figurePDF,
  figurePNG2 as figurePNG,
  figureSVG2 as figureSVG,
  figureSymmetry,
  figureTikZ2 as figureTikZ,
  finiteSpace,
  finiteSpaces,
  foot,
  formatEdgeWord,
  framesPNG2 as framesPNG,
  framesSVG2 as framesSVG,
  friezeGroup,
  friezes,
  fromBasis,
  fromGraphics,
  fromHalfPlane,
  fromHyperboloid,
  fromKlein,
  fromPreorder,
  fromStereographic,
  geoFigure,
  glide,
  greatCircle,
  harmonicConjugate,
  hbisector,
  hcircle,
  hhalfTurn,
  hline,
  hmidpoint,
  horigin,
  horocycle,
  hpoint,
  hreflection,
  hrotation,
  htranslation,
  htriangle,
  hyperbolicFigure,
  hyperbolicTiling,
  hyperbolicTilingFigure,
  ideal,
  identity,
  inCircle,
  incidence,
  incidenceFigure,
  interiorAngle,
  inversion,
  isVisible,
  join,
  latLon,
  latticePointsOn,
  line,
  line3,
  lineAtInfinity,
  lune,
  meet,
  meetLines,
  metric,
  midpoint,
  northPole,
  num,
  onSegment,
  orientation,
  pappus,
  parallel,
  parallelPostulate,
  parallelThrough,
  parseEdgeWord,
  pascal,
  perpendicular,
  perpendicularBisector,
  perpendicularThrough,
  piTimes,
  pick,
  plan,
  plane,
  pline,
  point,
  pointSlope,
  polygon,
  polygonAngle,
  polyhedron,
  ppoint,
  prism,
  projectivePlane,
  projectivity,
  projectivityFrom,
  proofs,
  provable,
  reflect,
  reflection,
  regularPolygon,
  regularTilings,
  rotation,
  schlafli,
  scircle,
  segmentIntersection,
  similar,
  simplicial,
  simplicialComplex,
  slopeIntercept,
  solidPicture,
  solids,
  sphere,
  spoint,
  srotation,
  striangle,
  surface,
  tangentLength,
  tangents,
  theorems,
  tilingFigure,
  tilingPatch,
  toGraphics,
  toSurd,
  translation,
  triangle,
  tripleProduct,
  turnsOfCos,
  uniformTiling,
  vector,
  vertexTypes,
  visiblePoints,
  voronoi,
  wallpaper,
  wallpaperFigure,
  wallpaperGroup
};

//# debugId=187AAF57CFC56E6864756E2164756E21
//# sourceMappingURL=chunk-8emk9yxy.js.map
