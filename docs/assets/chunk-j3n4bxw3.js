import {
  BaseSystem,
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  Rect2
} from "./chunk-sywcxrg6.js";
import {
  Complex2
} from "./chunk-zd1zpm40.js";
import {
  enclose2,
  constants2,
  parse3,
  format2,
  compileFloat3,
  simplify3,
  derivative2,
  zeros4
} from "./chunk-jd3f32ev.js";
import {
  fromRational3,
  roots3,
  add4,
  mul4,
  inv2,
  equals2,
  format3
} from "./chunk-r4mdgpy0.js";

// ../shelf/chaos/src/plan.js
var plan = Object.freeze([]);
// ../shelf/chaos/src/tree.js
class ChaosError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "ChaosError";
    this.code = code;
  }
}
var refuse = (code, message) => {
  throw new ChaosError(code, message);
};
var ZERO = new Rational(0n);
var ONE = new Rational(1n);
var Q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
function toQ(x) {
  if (x instanceof Rational)
    return x;
  if (typeof x === "bigint")
    return new Rational(x);
  if (typeof x === "number") {
    if (Number.isInteger(x))
      return new Rational(BigInt(x));
    refuse("inexact", `${x} is a floating-point number; write it as a string ("${x}") so its exact value is the one you typed`);
  }
  if (typeof x === "string") {
    const s = x.trim();
    const m = /^(-?)(\d*)\.(\d+)$/.exec(s);
    if (m) {
      const n = BigInt((m[2] || "0") + m[3]);
      const q = new Rational(n, 10n ** BigInt(m[3].length));
      return m[1] ? q.negate() : q;
    }
    return new Rational(s);
  }
  refuse("bad-number", `cannot read ${String(x)} as an exact number`);
}
var floorDiv = (a, b) => a >= 0n ? a / b : -((-a + b - 1n) / b);
var down = (q, bits) => {
  const s = 1n << BigInt(bits);
  return new Rational(floorDiv(q.numerator * s, q.denominator), s);
};
var up = (q, bits) => down(q.negate(), bits).negate();
var lt = (a, b) => a.compareTo(b) < 0;
var minQ = (...xs) => xs.reduce((a, b) => lt(b, a) ? b : a);
var maxQ = (...xs) => xs.reduce((a, b) => lt(a, b) ? b : a);

class Box {
  constructor(lo, hi = lo) {
    this.lo = lo;
    this.hi = hi;
  }
  static of(x) {
    if (x instanceof Box)
      return x;
    if (x instanceof RationalInterval)
      return new Box(x.low, x.high);
    return new Box(toQ(x));
  }
  get width() {
    return this.hi.subtract(this.lo);
  }
  get mid() {
    return this.lo.add(this.hi).divide(Q(2));
  }
  get isPoint() {
    return this.lo.equals(this.hi);
  }
  get mag() {
    return maxQ(this.lo.abs(), this.hi.abs());
  }
  get mig() {
    return this.containsZero() ? ZERO : minQ(this.lo.abs(), this.hi.abs());
  }
  containsZero() {
    return this.lo.numerator <= 0n && this.hi.numerator >= 0n;
  }
  contains(q) {
    return this.lo.compareTo(q) <= 0 && q.compareTo(this.hi) <= 0;
  }
  inside(o) {
    return lt(o.lo, this.lo) && lt(this.hi, o.hi);
  }
  round(bits) {
    return this.isPoint && this.lo.denominator.toString(2).length <= bits + 8 ? this : new Box(down(this.lo, bits), up(this.hi, bits));
  }
  add(o) {
    return new Box(this.lo.add(o.lo), this.hi.add(o.hi));
  }
  sub(o) {
    return new Box(this.lo.subtract(o.hi), this.hi.subtract(o.lo));
  }
  neg() {
    return new Box(this.hi.negate(), this.lo.negate());
  }
  mul(o) {
    const p = [this.lo.multiply(o.lo), this.lo.multiply(o.hi), this.hi.multiply(o.lo), this.hi.multiply(o.hi)];
    return new Box(minQ(...p), maxQ(...p));
  }
  div(o) {
    if (o.containsZero())
      refuse("division", "division by an interval that contains zero");
    return this.mul(new Box(ONE.divide(o.hi), ONE.divide(o.lo)));
  }
  abs() {
    return new Box(this.mig, this.mag);
  }
  pow(n) {
    if (n === 0)
      return new Box(ONE);
    if (n < 0)
      return new Box(ONE).div(this.pow(-n));
    if (n % 2 === 0) {
      const a = this.abs();
      return new Box(a.lo.pow(n), a.hi.pow(n));
    }
    return new Box(this.lo.pow(n), this.hi.pow(n));
  }
  toRationalInterval() {
    return new RationalInterval(this.lo, this.hi);
  }
}
var wholeNumber = (node) => {
  const neg = node.type === "op" && node.op === "neg";
  const n = neg ? node.args[0] : node;
  if (n.type !== "num" || n.value.denominator !== 1n)
    return null;
  const k = Number(n.value.numerator);
  return neg ? -k : k;
};
function exactValue(ast, env) {
  const go = (n) => {
    switch (n.type) {
      case "num":
        return n.value;
      case "var": {
        const v = env[n.name];
        if (v === undefined)
          refuse("unbound", `no value for ${n.name}`);
        return v;
      }
      case "const":
        return null;
      case "op": {
        if (n.op === "^") {
          const k = wholeNumber(n.args[1]);
          const b = go(n.args[0]);
          if (k === null || b === null)
            return null;
          if (k < 0 && b.numerator === 0n)
            refuse("division", "division by zero");
          return b.pow(k);
        }
        const [a, b] = n.args.map(go);
        if (a === null || n.op !== "neg" && b === null)
          return null;
        switch (n.op) {
          case "neg":
            return a.negate();
          case "+":
            return a.add(b);
          case "-":
            return a.subtract(b);
          case "*":
            return a.multiply(b);
          case "/":
            if (b.numerator === 0n)
              refuse("division", "division by zero");
            return a.divide(b);
        }
        return null;
      }
      case "call": {
        const a = n.args.map(go);
        if (a.includes(null))
          return null;
        if (n.name === "abs")
          return a[0].abs();
        if (n.name === "min")
          return minQ(...a);
        if (n.name === "max")
          return maxQ(...a);
        return null;
      }
    }
    return null;
  };
  return go(ast);
}
function boxValue(ast, env, bits = 96) {
  const memo = new Map;
  const go = (n) => {
    if (n.type !== "op" && n.type !== "call")
      return one(n);
    let r = memo.get(n);
    if (r === undefined)
      memo.set(n, r = one(n).round(bits));
    return r;
  };
  const one = (n) => {
    switch (n.type) {
      case "num":
        return new Box(n.value);
      case "var": {
        const v = env[n.name];
        if (v === undefined)
          refuse("unbound", `no value for ${n.name}`);
        return v;
      }
      case "const":
        return Box.of(constants2[n.name](bits + 8));
      case "op": {
        if (n.op === "^") {
          const k = wholeNumber(n.args[1]);
          if (k === null)
            refuse("unsupported", "powers here need a whole-number exponent");
          return go(n.args[0]).pow(k);
        }
        const [a, b] = n.args.map(go);
        switch (n.op) {
          case "neg":
            return a.neg();
          case "+":
            return a.add(b);
          case "-":
            return a.sub(b);
          case "*":
            return a.mul(b);
          case "/":
            return a.div(b);
        }
        break;
      }
      case "call": {
        const a = n.args.map(go);
        if (n.name === "abs")
          return a[0].abs();
        if (n.name === "min")
          return new Box(minQ(a[0].lo, a[1].lo), minQ(a[0].hi, a[1].hi));
        if (n.name === "max")
          return new Box(maxQ(a[0].lo, a[1].lo), maxQ(a[0].hi, a[1].hi));
        const f = enclose2[n.name === "ln" ? "log" : n.name];
        if (!f || a.length !== 1)
          refuse("unsupported", `${n.name} cannot be enclosed here`);
        return Box.of(f(a[0].toRationalInterval(), bits + 8));
      }
    }
    refuse("unsupported", "this formula cannot be enclosed");
  };
  return go(ast);
}
function logAbs(box, bits = 96) {
  const a = box.abs();
  if (a.lo.numerator === 0n)
    refuse("log-zero", "the derivative may vanish on the orbit, so the logarithm has no finite enclosure");
  return Box.of(enclose2.log(a.toRationalInterval(), bits + 8));
}
function substitute(ast, name, replacement) {
  switch (ast.type) {
    case "var":
      return ast.name === name ? replacement : ast;
    case "op":
      return { type: "op", op: ast.op, args: ast.args.map((a) => substitute(a, name, replacement)) };
    case "call":
      return { type: "call", name: ast.name, args: ast.args.map((a) => substitute(a, name, replacement)) };
    default:
      return ast;
  }
}
var P = {
  trim(p) {
    const q = p.slice();
    while (q.length > 1 && q[q.length - 1].numerator === 0n)
      q.pop();
    return q;
  },
  deg: (p) => p.length === 1 && p[0].numerator === 0n ? -1 : p.length - 1,
  add(a, b) {
    const r = [];
    for (let i = 0;i < Math.max(a.length, b.length); i++)
      r.push((a[i] ?? ZERO).add(b[i] ?? ZERO));
    return P.trim(r);
  },
  scale: (a, q) => P.trim(a.map((c) => c.multiply(q))),
  sub: (a, b) => P.add(a, P.scale(b, Q(-1))),
  mul(a, b) {
    const r = new Array(a.length + b.length - 1).fill(ZERO);
    for (let i = 0;i < a.length; i++) {
      if (a[i].numerator === 0n)
        continue;
      for (let j = 0;j < b.length; j++)
        r[i + j] = r[i + j].add(a[i].multiply(b[j]));
    }
    return P.trim(r);
  },
  pow(a, k) {
    let r = [ONE];
    for (let i = 0;i < k; i++)
      r = P.mul(r, a);
    return r;
  },
  divmod(a, b) {
    let r = P.trim(a);
    const db = P.deg(b);
    if (db < 0)
      refuse("division", "division by the zero polynomial");
    if (P.deg(r) < db)
      return { quo: [ZERO], rem: r };
    const quo = new Array(P.deg(r) - db + 1).fill(ZERO);
    while (P.deg(r) >= db) {
      const k = P.deg(r) - db;
      const c = r[r.length - 1].divide(b[b.length - 1]);
      quo[k] = c;
      const next = r.slice();
      for (let j = 0;j <= db; j++)
        next[j + k] = next[j + k].subtract(c.multiply(b[j]));
      next.pop();
      r = P.trim(next.length ? next : [ZERO]);
    }
    return { quo: P.trim(quo), rem: r };
  },
  gcd(a, b) {
    let [x, y] = [P.trim(a), P.trim(b)];
    while (P.deg(y) >= 0)
      [x, y] = [y, P.divmod(x, y).rem];
    return P.deg(x) < 0 ? x : P.scale(x, ONE.divide(x[x.length - 1]));
  },
  derivative: (a) => a.length === 1 ? [ZERO] : a.slice(1).map((c, i) => c.multiply(Q(i + 1))),
  compose(a, b) {
    let r = [ZERO];
    for (let i = a.length - 1;i >= 0; i--)
      r = P.add(P.mul(r, b), [a[i]]);
    return r;
  },
  evaluate(a, x) {
    let r = ZERO;
    for (let i = a.length - 1;i >= 0; i--)
      r = r.multiply(x).add(a[i]);
    return r;
  },
  evaluateBox(a, x, bits) {
    let r = new Box(ZERO);
    for (let i = a.length - 1;i >= 0; i--)
      r = r.mul(x).add(new Box(a[i])).round(bits);
    return r;
  },
  integers(a) {
    let L = 1n;
    const g = (x, y) => y ? g(y, x % y) : x;
    for (const c of a)
      L = L * c.denominator / g(L, c.denominator);
    return a.map((c) => c.numerator * (L / c.denominator));
  },
  text(a, name = "x") {
    const parts = [];
    for (let k = a.length - 1;k >= 0; k--) {
      const c = a[k];
      if (c.numerator === 0n)
        continue;
      const mag = c.abs();
      const x = k === 0 ? "" : k === 1 ? name : `${name}^${k}`;
      const body = k === 0 ? mag.toString() : mag.equals(ONE) ? x : `${mag.denominator === 1n ? mag : `(${mag})`}*${x}`;
      parts.push(parts.length ? `${c.numerator < 0n ? "-" : "+"} ${body}` : `${c.numerator < 0n ? "-" : ""}${body}`);
    }
    return parts.length ? parts.join(" ") : "0";
  }
};
function polynomialOf(ast, name, env = {}) {
  const go = (n) => {
    switch (n.type) {
      case "num":
        return [n.value];
      case "var":
        if (n.name === name)
          return [ZERO, ONE];
        return env[n.name] instanceof Rational ? [env[n.name]] : null;
      case "op": {
        if (n.op === "^") {
          const k = wholeNumber(n.args[1]);
          const b = go(n.args[0]);
          if (k === null || k < 0 || b === null || k * Math.max(P.deg(b), 0) > 4096)
            return null;
          return P.pow(b, k);
        }
        const [a, b] = n.args.map(go);
        if (!a || n.op !== "neg" && !b)
          return null;
        switch (n.op) {
          case "neg":
            return P.scale(a, Q(-1));
          case "+":
            return P.add(a, b);
          case "-":
            return P.sub(a, b);
          case "*":
            return P.mul(a, b);
          case "/":
            return P.deg(b) === 0 ? P.scale(a, ONE.divide(b[0])) : null;
        }
        return null;
      }
      default:
        return null;
    }
  };
  return go(ast);
}
// ../shelf/chaos/src/map.js
var bitSize = (q) => q.numerator.toString(2).length - q.denominator.toString(2).length;
var bitLength = (q) => q.numerator.toString(2).length + q.denominator.toString(2).length;
var num = (q) => ({ type: "num", value: q });
var divisors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);

class IteratedMap {
  constructor(formula, options = {}) {
    this.variable = options.variable ?? "x";
    this.params = Object.fromEntries(Object.entries(options.params ?? {}).map(([k, v]) => [k, toQ(v)]));
    this.text = typeof formula === "string" ? formula : format2(formula);
    const raw = typeof formula === "string" ? parse3(formula) : formula;
    let tree = raw;
    for (const [k, v] of Object.entries(this.params))
      tree = substitute(tree, k, num(v));
    this.tree = tree;
    this.family = raw;
    this.derivativeTree = simplify3(derivative2(tree, this.variable));
    this._float = compileFloat3(tree);
    this._dfloat = compileFloat3(this.derivativeTree);
    this.polynomial = polynomialOf(tree, this.variable);
    this.name = options.name ?? null;
    this.critical = options.critical === undefined ? null : toQ(options.critical);
  }
  with(params) {
    return new IteratedMap(this.family, { variable: this.variable, params: { ...this.params, ...params }, name: this.name, critical: this.critical ?? undefined });
  }
  toString() {
    const ps = Object.entries(this.params).map(([k, v]) => `${k} = ${v}`).join(", ");
    return `${this.variable} → ${this.text}${ps ? ` (${ps})` : ""}`;
  }
  at(x) {
    const v = exactValue(this.tree, { [this.variable]: toQ(x) });
    if (v === null)
      refuse("not-exact", `${this.text} has no exact rational value; use enclose(x) or enclosedOrbit`);
    return v;
  }
  float(x) {
    return this._float({ [this.variable]: x });
  }
  enclose(x, bits = 96) {
    return boxValue(this.tree, { [this.variable]: Box.of(x) }, bits).toRationalInterval();
  }
  derivativeAt(x, bits = 96) {
    if (x instanceof RationalInterval)
      return boxValue(this.derivativeTree, { [this.variable]: Box.of(x) }, bits).toRationalInterval();
    const v = exactValue(this.derivativeTree, { [this.variable]: toQ(x) });
    return v ?? boxValue(this.derivativeTree, { [this.variable]: Box.of(x) }, bits).toRationalInterval();
  }
  orbit(x0, n, { maxBits = 200000 } = {}) {
    const out = [toQ(x0)];
    for (let i = 0;i < n; i++) {
      const next = this.at(out[i]);
      if (bitLength(next) > maxBits)
        refuse("too-large", `the exact orbit needs more than ${maxBits} binary digits by step ${i + 1}; use enclosedOrbit for long orbits`);
      out.push(next);
    }
    return out;
  }
  floatOrbit(x0, n) {
    const out = [typeof x0 === "number" ? x0 : toQ(x0).toNumber()];
    for (let i = 0;i < n; i++)
      out.push(this.float(out[i]));
    return out;
  }
  enclosedOrbit(x0, n, { digits = 12, bits, maxBits = 1 << 17 } = {}) {
    const start = Box.of(x0);
    const want = Q(1).divide(Q(10).pow(digits));
    let work = bits ?? Math.max(64, Math.ceil(digits * 3.33) + 32);
    for (;; ) {
      const terms = [start];
      let ok = true;
      try {
        for (let i = 0;i < n && ok; i++) {
          const next = boxValue(this.tree, { [this.variable]: terms[i] }, work);
          terms.push(next);
          if (next.width.compareTo(ONE) > 0)
            ok = false;
          else if (bitSize(next.mag) > 4000)
            refuse("escapes", `the orbit leaves every bounded range (it passes 2^4000 by step ${i + 1})`);
        }
      } catch (e) {
        if (!(e instanceof ChaosError) || e.code !== "division")
          throw e;
        ok = false;
      }
      const width = ok ? terms[n].width : null;
      if (ok && width.compareTo(want) <= 0 || bits !== undefined || work >= maxBits) {
        if (!ok)
          refuse("not-enclosed", `the orbit could not be enclosed with ${work} binary digits: an interval grew past width 1 or met a division by zero`);
        return { terms: terms.map((b) => b.toRationalInterval()), bits: work, width };
      }
      work *= 2;
    }
  }
  compare(x0, n, { digits = 20 } = {}) {
    const floats = this.floatOrbit(x0, n);
    const truth = this.enclosedOrbit(x0, n, { digits }).terms;
    let parted = null;
    const rows = floats.map((f, i) => {
      const mid = truth[i].low.add(truth[i].high).divide(Q(2)).toNumber();
      const error = Math.abs(f - mid);
      const scale = Math.max(Math.abs(mid), 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001);
      const good = error === 0 ? 17 : Math.max(0, Math.min(17, -Math.log10(error / scale)));
      if (parted === null && good < 1)
        parted = i;
      return { n: i, float: f, exact: truth[i], error, digits: good };
    });
    return { rows, parted };
  }
  cobweb(x0, n) {
    const xs = this.floatOrbit(x0, n);
    const points = [[xs[0], 0]];
    for (let i = 0;i < n; i++)
      points.push([xs[i], xs[i + 1]], [xs[i + 1], xs[i + 1]]);
    return points;
  }
  iterate(n) {
    if (!this.polynomial)
      refuse("not-polynomial", "this needs a polynomial map with rational coefficients");
    let p = [ZERO, ONE];
    for (let i = 0;i < n; i++)
      p = P.compose(this.polynomial, p);
    return p;
  }
  periodicPoints(n = 1, { bits = 96 } = {}) {
    if (!Number.isInteger(n) || n < 1)
      refuse("bad-period", "the period is a positive whole number");
    if (!this.polynomial)
      refuse("not-polynomial", "exact periodic points need a polynomial map with rational coefficients; periodicPointsIn(n, [a, b]) finds certified ones for any formula");
    if (P.deg(this.polynomial) ** n > 4096)
      refuse("too-large", "fⁿ(x) − x has too high a degree to solve exactly");
    const fn = this.iterate(n);
    let dyn = P.sub(fn, [ZERO, ONE]);
    if (P.deg(dyn) < 1)
      refuse("degenerate", "every point has this period");
    for (const d of divisors(n)) {
      if (d === n)
        continue;
      const lower = P.sub(this.iterate(d), [ZERO, ONE]);
      for (;; ) {
        const g = P.gcd(dyn, lower);
        if (P.deg(g) < 1)
          break;
        dyn = P.divmod(dyn, g).quo;
      }
    }
    if (P.deg(dyn) < 1)
      return [];
    const dfn = P.derivative(fn);
    const found = roots3(P.integers(dyn)).map(({ value }) => value);
    return found.map((value) => {
      const multiplier = this._multiplierAt(value, dfn, bits);
      return { value, text: format3(value), period: n, ...multiplier };
    });
  }
  fixedPoints(options) {
    return this.periodicPoints(1, options);
  }
  _beyondLinear(value, dfn, minimal, target, bits) {
    const d2 = P.derivative(dfn);
    const d3 = P.derivative(d2);
    const signAt = (q) => {
      if (P.deg(P.divmod(q, minimal).rem) < 0)
        return 0;
      for (let b = bits;b <= 4 * bits; b *= 2) {
        const [lo, hi] = value.interval(b);
        const e = P.evaluateBox(q, new Box(lo, hi), b + 32);
        if (e.lo.numerator > 0n)
          return 1;
        if (e.hi.numerator < 0n)
          return -1;
      }
      return null;
    };
    if (target.equals(ONE)) {
      const s2 = signAt(d2);
      if (s2 === null)
        return { nonlinear: "undecided", nonlinearReason: "the sign of (fⁿ)″ at the point was not settled" };
      if (s2 !== 0)
        return { nonlinear: "semistable", nonlinearReason: `multiplier +1 and (fⁿ)″ ${s2 > 0 ? ">" : "<"} 0: points on one side are attracted, on the other repelled` };
      const s3 = signAt(d3);
      if (s3 === null || s3 === 0)
        return { nonlinear: "undecided", nonlinearReason: "multiplier +1, (fⁿ)″ = 0 and the sign of (fⁿ)‴ was not settled (or it is 0)" };
      return { nonlinear: s3 < 0 ? "attracting" : "repelling", nonlinearReason: `multiplier +1, (fⁿ)″ = 0 and (fⁿ)‴ ${s3 < 0 ? "<" : ">"} 0` };
    }
    const S = P.sub(P.scale(d3, Q(-1)), P.scale(P.mul(d2, d2), Q(3, 2)));
    const sS = signAt(S);
    if (sS === null || sS === 0)
      return { nonlinear: "undecided", nonlinearReason: "multiplier −1 and the Schwarzian derivative at the point was not settled (or it is 0)" };
    return { nonlinear: sS < 0 ? "attracting" : "repelling", nonlinearReason: `multiplier −1 and Schwarzian derivative ${sS < 0 ? "negative" : "positive"} at the point, so the second iterate ${sS < 0 ? "attracts" : "repels"} (slowly, at cubic order)` };
  }
  _multiplierAt(value, dfn, bits) {
    const minimal = value.poly.map((c) => new Rational(c));
    const exactly = (target) => P.deg(P.gcd(minimal, P.sub(dfn, [target]))) >= 1 && P.deg(P.divmod(P.sub(dfn, [target]), minimal).rem) < 0;
    const [lo, hi] = value.interval(bits);
    const enc = P.evaluateBox(dfn, new Box(lo, hi), bits + 32);
    const multiplier = enc.toRationalInterval();
    for (const [target, stability] of [[ZERO, "superattracting"], [ONE, "neutral"], [Q(-1), "neutral"]]) {
      if (enc.contains(target) && exactly(target)) {
        const out = { multiplier: new RationalInterval(target, target), stability, exactMultiplier: target };
        if (stability === "neutral")
          Object.assign(out, this._beyondLinear(value, dfn, minimal, target, bits));
        return out;
      }
    }
    const mag = enc.abs();
    const stability = mag.hi.compareTo(ONE) < 0 ? "attracting" : mag.lo.compareTo(ONE) > 0 ? "repelling" : "undecided";
    return { multiplier, stability, exactMultiplier: null };
  }
  cycles(n = 1, { bits = 96 } = {}) {
    const points = this.periodicPoints(n, { bits });
    const left = points.map((p, i) => i);
    const out = [];
    const image = (i) => {
      for (let b = bits;b <= bits * 64; b *= 2) {
        const [lo, hi] = points[i].value.interval(b);
        const y = P.evaluateBox(this.polynomial, new Box(lo, hi), b + 32);
        const hits = points.map((p, j) => j).filter((j) => {
          const [l, h] = points[j].value.interval(b);
          return l.compareTo(y.hi) <= 0 && y.lo.compareTo(h) <= 0;
        });
        if (hits.length === 1)
          return hits[0];
      }
      refuse("undecided", "could not tell the points of a cycle apart");
    };
    while (left.length) {
      const members = [left.shift()];
      for (let j = image(members[0]);j !== members[0]; j = image(j)) {
        members.push(j);
        left.splice(left.indexOf(j), 1);
      }
      const first = points[members[0]];
      let lyapunov = null;
      if (first.stability === "superattracting")
        lyapunov = -Infinity;
      else {
        try {
          const l = logAbs(Box.of(first.multiplier), bits);
          lyapunov = new Box(l.lo.divide(Q(n)), l.hi.divide(Q(n))).toRationalInterval();
        } catch {
          lyapunov = null;
        }
      }
      out.push({ period: n, points: members.map((i) => points[i].text), values: members.map((i) => points[i].value), multiplier: first.multiplier, stability: first.stability, lyapunov });
    }
    return out;
  }
  periodicPointsIn(n, [a, b], { digits = 20 } = {}) {
    const X = { type: "var", name: this.variable };
    let comp = X;
    for (let i = 0;i < n; i++)
      comp = substitute(this.tree, this.variable, comp);
    const eq = { type: "op", op: "-", args: [comp, X] };
    const found = zeros4(format2(eq), [toQ(a), toQ(b)], { variable: this.variable, tolerance: 10 ** -Math.min(digits, 30) }).exact();
    const bits = Math.ceil(digits * 3.33) + 64;
    return found.map((z) => {
      const start = new Box(z.lo, z.hi);
      let x = start;
      let m = new Box(ONE);
      let least = n;
      for (let i = 0;i < n; i++) {
        m = m.mul(boxValue(this.derivativeTree, { [this.variable]: x }, bits)).round(bits);
        x = boxValue(this.tree, { [this.variable]: x }, bits);
        const back = x.lo.compareTo(start.hi) <= 0 && start.lo.compareTo(x.hi) <= 0;
        if (back && i + 1 < least && n % (i + 1) === 0)
          least = i + 1;
      }
      const mag = m.abs();
      return {
        value: new RationalInterval(z.lo, z.hi),
        period: n,
        leastPeriod: least === n ? n : `${least} or ${n}`,
        multiplier: m.toRationalInterval(),
        stability: mag.hi.compareTo(ONE) < 0 ? "attracting" : mag.lo.compareTo(ONE) > 0 ? "repelling" : "undecided"
      };
    });
  }
  criticalPoints([a, b] = [0, 1]) {
    if (this.critical)
      return [this.critical];
    const dp = this.polynomial && P.derivative(this.polynomial);
    if (dp && P.deg(dp) === 1) {
      const c = dp[0].negate().divide(dp[1]);
      return c.compareTo(toQ(a)) >= 0 && c.compareTo(toQ(b)) <= 0 ? [c] : [];
    }
    return zeros4(format2(this.derivativeTree), [toQ(a), toQ(b)], { variable: this.variable }).exact().map((z) => z.lo.equals(z.hi) ? z.lo : new RationalInterval(z.lo, z.hi));
  }
}
var map = (formula, options) => new IteratedMap(formula, options);
var logistic = (r = 4) => new IteratedMap("r*x*(1 - x)", { params: { r }, name: "logistic" });
var tent = (mu = 2) => new IteratedMap("mu*(1/2 - abs(x - 1/2))", { params: { mu }, name: "tent", critical: "1/2" });
var quadratic = (c = -2) => new IteratedMap("x^2 + c", { params: { c }, name: "quadratic" });
function doubling(x0, { base = 2, limit = 1e5 } = {}) {
  const b = toQ(base);
  if (b.denominator !== 1n || b.numerator < 2n)
    refuse("bad-base", "the multiplier is a whole number, at least 2");
  const step = (x) => {
    const y = x.multiply(b);
    const whole = y.numerator / y.denominator;
    return y.subtract(new Rational(whole));
  };
  let x = toQ(x0);
  if (x.numerator < 0n || x.compareTo(ONE) >= 0)
    refuse("bad-point", "the doubling map lives on [0, 1)");
  const seen = new Map;
  const orbit = [];
  while (!seen.has(x.toString())) {
    if (orbit.length > limit)
      refuse("too-long", `no repeat within ${limit} steps`);
    seen.set(x.toString(), orbit.length);
    orbit.push(x);
    x = step(x);
  }
  const preperiod = seen.get(x.toString());
  let f = toQ(x0).toNumber();
  let floatDies = null;
  for (let i = 1;i <= 2000 && floatDies === null; i++) {
    f = Number(b.numerator) * f % 1;
    if (f === 0)
      floatDies = i;
  }
  return { orbit, preperiod, period: orbit.length - preperiod, cycle: orbit.slice(preperiod), floatReachesZeroAt: orbit.slice(preperiod).some((q) => q.numerator === 0n) ? null : floatDies };
}
// ../shelf/chaos/src/fi.js
var EPS = 2 ** -52;
var TINY = Number.MIN_VALUE;
var dn = (x) => x - (Math.abs(x) * EPS + TINY);
var up2 = (x) => x + (Math.abs(x) * EPS + TINY);
var pt = (x) => [x, x];
var ZERO2 = [0, 0];
var isZero = (a) => a[0] === 0 && a[1] === 0;
var add = (a, b) => isZero(a) ? b : isZero(b) ? a : [dn(a[0] + b[0]), up2(a[1] + b[1])];
var sub = (a, b) => isZero(b) ? a : [dn(a[0] - b[1]), up2(a[1] - b[0])];
var neg = (a) => [-a[1], -a[0]];
function mul(a, b) {
  if (isZero(a) || isZero(b))
    return ZERO2;
  const p = a[0] * b[0];
  const q = a[0] * b[1];
  const r = a[1] * b[0];
  const s = a[1] * b[1];
  return [dn(Math.min(p, q, r, s)), up2(Math.max(p, q, r, s))];
}
function sqr(a) {
  if (isZero(a))
    return ZERO2;
  const lo = a[0] > 0 ? a[0] : a[1] < 0 ? -a[1] : 0;
  const hi = Math.max(Math.abs(a[0]), Math.abs(a[1]));
  return [lo === 0 ? 0 : dn(lo * lo), up2(hi * hi)];
}
function div(a, b) {
  if (b[0] <= 0 && b[1] >= 0)
    refuse("division", "division by an interval that contains zero");
  return mul(a, [dn(1 / b[1]), up2(1 / b[0])]);
}
var scale = (a, x) => mul(a, [x, x]);
var hull = (a, b) => [Math.min(a[0], b[0]), Math.max(a[1], b[1])];
var meet = (a, b) => {
  const lo = Math.max(a[0], b[0]);
  const hi = Math.min(a[1], b[1]);
  return lo <= hi ? [lo, hi] : null;
};
var mid = (a) => a[0] === a[1] ? a[0] : a[0] / 2 + a[1] / 2;
var width = (a) => a[1] - a[0];
var mag = (a) => Math.max(Math.abs(a[0]), Math.abs(a[1]));
var hasZero = (a) => a[0] <= 0 && a[1] >= 0;
var inside = (a, b) => a[0] > b[0] && a[1] < b[1];
var within = (a, b) => a[0] >= b[0] && a[1] <= b[1];
var finite = (a) => Number.isFinite(a[0]) && Number.isFinite(a[1]);
var signOf = (a) => a[0] > 0 ? 1 : a[1] < 0 ? -1 : 0;
function sqrt(a) {
  if (a[0] < 0)
    refuse("domain", "square root of an interval that reaches below zero");
  return [Math.max(0, dn(Math.sqrt(a[0]))), up2(Math.sqrt(a[1]))];
}
var buf = new DataView(new ArrayBuffer(8));
function qOfFloat(x) {
  if (!Number.isFinite(x))
    refuse("not-finite", "an enclosure grew without bound");
  if (x === 0)
    return new Rational(0n);
  buf.setFloat64(0, x);
  const hi = buf.getUint32(0);
  const lo = buf.getUint32(4);
  const e = hi >>> 20 & 2047;
  let m = BigInt(hi & 1048575) << 32n | BigInt(lo);
  let shift;
  if (e === 0)
    shift = -1074;
  else {
    m |= 1n << 52n;
    shift = e - 1075;
  }
  if (hi >>> 31)
    m = -m;
  return shift >= 0 ? new Rational(m << BigInt(shift)) : new Rational(m, 1n << BigInt(-shift));
}
function ofExact(v) {
  if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number")
    return v;
  if (v instanceof RationalInterval)
    return [ofQ(v.low)[0], ofQ(v.high)[1]];
  if (Array.isArray(v) && v.length === 2)
    return [ofQ(toQ(v[0]))[0], ofQ(toQ(v[1]))[1]];
  return ofQ(toQ(v));
}
function ofQ(q) {
  const x = q.toNumber();
  if (qOfFloat(x).equals(q))
    return [x, x];
  const pad = 4 * (Math.abs(x) * EPS + TINY);
  return [x - pad, x + pad];
}
var toRI = (a) => new RationalInterval(qOfFloat(a[0]), qOfFloat(a[1]));
var PI = [Math.PI, up2(Math.PI)];
var HALF_PI = [PI[0] / 2, PI[1] / 2];
function sinCosSmall(r) {
  const r2 = sqr(r);
  let s = pt(0);
  let c = pt(0);
  for (let j = 11;j >= 0; j--) {
    s = add(pt(1), neg(mul(r2, div(s, pt((2 * j + 2) * (2 * j + 3))))));
    c = add(pt(1), neg(mul(r2, div(c, pt((2 * j + 1) * (2 * j + 2))))));
  }
  s = mul(r, s);
  const pad = 0.000000000000000000000001;
  return [[Math.max(-1, s[0] - pad), Math.min(1, s[1] + pad)], [Math.max(-1, c[0] - pad), Math.min(1, c[1] + pad)]];
}
function sinCosPoint(x) {
  const k = Math.round(x / (Math.PI / 2));
  if (Math.abs(k) > 2 ** 30)
    return [[-1, 1], [-1, 1]];
  const r = sub(pt(x), scale(HALF_PI, k));
  const [s, c] = sinCosSmall(r);
  switch ((k % 4 + 4) % 4) {
    case 0:
      return [s, c];
    case 1:
      return [c, neg(s)];
    case 2:
      return [neg(s), neg(c)];
    default:
      return [neg(c), s];
  }
}
function sinCos(a) {
  if (!(a[1] - a[0] < 6))
    return [[-1, 1], [-1, 1]];
  const [s0, c0] = sinCosPoint(a[0]);
  if (a[0] === a[1])
    return [s0, c0];
  const [s1, c1] = sinCosPoint(a[1]);
  const s = hull(s0, s1);
  const c = hull(c0, c1);
  const reaches = (offset) => Math.ceil((a[0] - offset) / (2 * Math.PI) - 0.000000001) <= Math.floor((a[1] - offset) / (2 * Math.PI) + 0.000000001);
  if (reaches(Math.PI / 2))
    s[1] = 1;
  if (reaches(-Math.PI / 2))
    s[0] = -1;
  if (reaches(0))
    c[1] = 1;
  if (reaches(Math.PI))
    c[0] = -1;
  return [s, c];
}
var C = 0;
var V = 1;
var ADD = 2;
var SUB = 3;
var MUL = 4;
var DIV = 5;
var NEG = 6;
var SQR = 7;
var SIN = 8;
var COS = 9;
function compile(asts, vars) {
  const ops = [];
  const seen = new Map;
  const push = (op) => ops.push(op) - 1;
  const constant = (iv) => push({ k: C, v: iv });
  const power = (a, n) => {
    if (n === 1)
      return a;
    const h = power(a, Math.floor(n / 2));
    const s = push({ k: SQR, a: h });
    return n % 2 ? push({ k: MUL, a: s, b: a }) : s;
  };
  const go = (node) => {
    if (seen.has(node))
      return seen.get(node);
    let id;
    switch (node.type) {
      case "num":
        id = constant(ofQ(node.value));
        break;
      case "const":
        if (node.name !== "pi")
          refuse("unsupported", `the constant ${node.name} is not available here`);
        id = constant(PI);
        break;
      case "var": {
        const i = vars.indexOf(node.name);
        if (i < 0)
          refuse("unbound", `${node.name} has no value: name it as a variable or give it in params`);
        id = push({ k: V, i });
        break;
      }
      case "op": {
        if (node.op === "^") {
          const e = node.args[1];
          const inner = e.type === "op" && e.op === "neg" ? e.args[0] : e;
          if (inner.type !== "num" || inner.value.denominator !== 1n)
            refuse("unsupported", "powers here need a whole-number exponent");
          const n = Number(inner.value.numerator) * (inner === e ? 1 : -1);
          const base = go(node.args[0]);
          if (n === 0)
            id = constant(pt(1));
          else if (n > 0)
            id = power(base, n);
          else
            id = push({ k: DIV, a: constant(pt(1)), b: power(base, -n) });
          break;
        }
        const a = go(node.args[0]);
        if (node.op === "neg") {
          id = push({ k: NEG, a });
          break;
        }
        const b = go(node.args[1]);
        id = push({ k: { "+": ADD, "-": SUB, "*": MUL, "/": DIV }[node.op], a, b });
        break;
      }
      case "call": {
        if (node.name !== "sin" && node.name !== "cos" || node.args.length !== 1)
          refuse("unsupported", `${node.name} is not available here: the fast solver knows + − × ÷, whole powers, sin and cos`);
        const a = go(node.args[0]);
        const key = `sc${a}`;
        if (!seen.has(key)) {
          const s = push({ k: SIN, a, twin: ops.length + 1 });
          push({ k: COS, a, twin: s });
          seen.set(key, s);
        }
        id = seen.get(key) + (node.name === "cos" ? 1 : 0);
        break;
      }
      default:
        refuse("unsupported", "this formula cannot be used here");
    }
    seen.set(node, id);
    return id;
  };
  const roots = asts.map(go);
  return { ops, roots, n: vars.length };
}
function series(tape, y0, K) {
  return run(tape, y0, K, true).Y;
}
function values(tape, y) {
  const { T } = run(tape, y, 1, false);
  return tape.roots.map((r) => T[r][0]);
}
function run(tape, y0, K, feed) {
  const { ops, roots, n } = tape;
  const N = ops.length;
  const T = Array.from({ length: N }, () => new Array(K));
  const Y = y0.map((v) => [v]);
  for (let k = 0;k < K; k++) {
    for (let i = 0;i < N; i++) {
      const op = ops[i];
      let out;
      switch (op.k) {
        case C:
          out = k === 0 ? op.v : ZERO2;
          break;
        case V:
          out = Y[op.i][k];
          break;
        case ADD:
          out = add(T[op.a][k], T[op.b][k]);
          break;
        case SUB:
          out = sub(T[op.a][k], T[op.b][k]);
          break;
        case NEG:
          out = neg(T[op.a][k]);
          break;
        case MUL: {
          const a = T[op.a];
          const b = T[op.b];
          out = ZERO2;
          for (let j = 0;j <= k; j++)
            out = add(out, mul(a[j], b[k - j]));
          break;
        }
        case SQR: {
          const a = T[op.a];
          if (k === 0)
            out = sqr(a[0]);
          else {
            out = ZERO2;
            for (let j = 0;2 * j < k; j++)
              out = add(out, mul(a[j], a[k - j]));
            out = scale(out, 2);
            if (k % 2 === 0)
              out = add(out, sqr(a[k / 2]));
          }
          break;
        }
        case DIV: {
          const a = T[op.a];
          const b = T[op.b];
          const c = T[i];
          out = a[k];
          for (let j = 0;j < k; j++)
            out = sub(out, mul(c[j], b[k - j]));
          out = div(out, b[0]);
          break;
        }
        case SIN:
        case COS: {
          const u = T[op.a];
          if (k === 0)
            out = sinCos(u[0])[op.k === SIN ? 0 : 1];
          else {
            const other = T[op.twin];
            out = ZERO2;
            for (let j = 1;j <= k; j++)
              out = add(out, scale(mul(u[j], other[k - j]), j));
            out = div(out, pt(op.k === SIN ? k : -k));
          }
          break;
        }
      }
      T[i][k] = out;
    }
    if (feed)
      for (let i = 0;i < n; i++)
        Y[i].push(div(T[roots[i]][k], pt(k + 1)));
  }
  return { Y, T };
}
var field = values;
var midV = (v) => v.map(mid);
var ivV = (v) => v.map(pt);
var ivM = (M) => M.map((row) => row.map(pt));
var midM = (M) => M.map((row) => row.map(mid));
function mmul(A, B) {
  return A.map((row) => B[0].map((_, j) => {
    let s = ZERO2;
    for (let k = 0;k < row.length; k++)
      s = add(s, mul(row[k], B[k][j]));
    return s;
  }));
}
var mvec = (A, v) => A.map((row) => row.reduce((s, a, k) => add(s, mul(a, v[k])), ZERO2));
var identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
function inverseFloat(M) {
  const n = M.length;
  const A = M.map((row, i) => [...row, ...identity(n)[i]]);
  for (let c = 0;c < n; c++) {
    let p = c;
    for (let i = c + 1;i < n; i++)
      if (Math.abs(A[i][c]) > Math.abs(A[p][c]))
        p = i;
    if (!(Math.abs(A[p][c]) > 0))
      return null;
    [A[c], A[p]] = [A[p], A[c]];
    const d = A[c][c];
    for (let j = 0;j < 2 * n; j++)
      A[c][j] /= d;
    for (let i = 0;i < n; i++) {
      if (i === c)
        continue;
      const f = A[i][c];
      if (f !== 0)
        for (let j = 0;j < 2 * n; j++)
          A[i][j] -= f * A[c][j];
    }
  }
  return A.map((row) => row.slice(n));
}
function inverseEnclosed(M) {
  const n = M.length;
  const A = M.map((row, i) => [...row.map(pt), ...identity(n)[i].map(pt)]);
  for (let c = 0;c < n; c++) {
    let p = c;
    for (let i = c + 1;i < n; i++)
      if (Math.abs(mid(A[i][c])) > Math.abs(mid(A[p][c])))
        p = i;
    if (hasZero(A[p][c]))
      return null;
    [A[c], A[p]] = [A[p], A[c]];
    const d = A[c][c];
    A[c] = A[c].map((x) => div(x, d));
    A[c][c] = pt(1);
    for (let i = 0;i < n; i++) {
      if (i === c)
        continue;
      const f = A[i][c];
      if (isZero(f))
        continue;
      A[i] = A[i].map((x, j) => sub(x, mul(f, A[c][j])));
      A[i][c] = ZERO2;
    }
  }
  return A.map((row) => row.slice(n));
}
function frame(M, weights) {
  const n = M.length;
  const cols = Array.from({ length: n }, (_, j) => M.map((row) => row[j]));
  const order = cols.map((c, j) => j).sort((a, b) => Math.hypot(...cols[b]) * weights[b] - Math.hypot(...cols[a]) * weights[a]);
  const basis = [];
  const take = (v, floor) => {
    const w = v.slice();
    for (let pass = 0;pass < 2; pass++) {
      for (const b of basis) {
        const d = w.reduce((s, x, i) => s + x * b[i], 0);
        for (let i = 0;i < n; i++)
          w[i] -= d * b[i];
      }
    }
    const len = Math.hypot(...w);
    if (!(len > floor))
      return false;
    basis.push(w.map((x) => x / len));
    return true;
  };
  for (const j of order) {
    const len = Math.hypot(...cols[j]);
    if (len > 0)
      take(cols[j], 0.000000001 * len);
  }
  for (let pass = 0;basis.length < n && pass < 2; pass++) {
    for (let i = 0;i < n && basis.length < n; i++)
      take(identity(n)[i], pass ? 0.000000000001 : 0.3);
  }
  if (basis.length < n)
    refuse("degenerate", "could not build a frame for the set");
  return Array.from({ length: n }, (_, i) => basis.map((b) => b[i]));
}
function krawczykTest(G, DG, X) {
  let box = X;
  let proven = false;
  for (let iter = 0;iter < 40; iter++) {
    const m = midV(box);
    let J;
    let Gm;
    try {
      J = DG(box);
      Gm = G(ivV(m));
    } catch {
      break;
    }
    const Cm = inverseFloat(midM(J));
    if (!Cm || !Cm.every((row) => row.every(Number.isFinite)))
      break;
    const Ci = ivM(Cm);
    const n = m.length;
    const CJ = mmul(Ci, J);
    const E = CJ.map((row, i) => row.map((x, j) => sub(pt(i === j ? 1 : 0), x)));
    const CG = mvec(Ci, Gm);
    const dX = box.map((x, i) => sub(x, pt(m[i])));
    const Ed = mvec(E, dX);
    const K = Array.from({ length: n }, (_, i) => add(sub(pt(m[i]), CG[i]), Ed[i]));
    if (!K.every(finite))
      break;
    if (K.every((k, i) => inside(k, box[i])))
      proven = true;
    const next = K.map((k, i) => meet(k, box[i]));
    if (next.some((x) => x === null))
      return { empty: true };
    const shrink = next.reduce((s, x, i) => Math.max(s, width(box[i]) > 0 ? width(x) / width(box[i]) : 1), 0);
    box = next;
    if (shrink > 0.9)
      break;
  }
  if (proven)
    return { box: polish(G, DG, box) };
  return box === X ? null : { shrunk: box };
}
function polish(G, DG, box) {
  const big = (b) => b.some((x) => width(x) > 0.000000001 * (1 + mag(x)));
  if (!big(box))
    return box;
  try {
    let x = midV(box);
    for (let it = 0;it < 60; it++) {
      const Cm = inverseFloat(midM(DG(ivV(x))));
      if (!Cm)
        return box;
      const g = midV(G(ivV(x)));
      const dx = Cm.map((row) => row.reduce((s, c, j) => s + c * g[j], 0));
      x = x.map((xi, i) => xi - dx[i]);
      if (!x.every((xi, i) => xi >= box[i][0] && xi <= box[i][1]))
        return box;
      if (Math.max(...dx.map(Math.abs)) < 0.000000000000001 * (1 + Math.max(...x.map(Math.abs))))
        break;
    }
    for (const rad of [0.0000000000001, 0.00000000001, 0.000000001, 0.0000001, 0.00001]) {
      const small = x.map((xi, i) => {
        const r = rad * (1 + Math.abs(xi));
        return [Math.max(box[i][0], xi - r), Math.min(box[i][1], xi + r)];
      });
      const m = x;
      const J = DG(small);
      const Cm = inverseFloat(midM(J));
      if (!Cm)
        continue;
      const Ci = ivM(Cm);
      const E = mmul(Ci, J).map((row, i) => row.map((a, j) => sub(pt(i === j ? 1 : 0), a)));
      const CG = mvec(Ci, G(ivV(m)));
      const Ed = mvec(E, small.map((s, i) => sub(s, pt(m[i]))));
      const K = m.map((mi, i) => add(sub(pt(mi), CG[i]), Ed[i]));
      if (K.every((k, i) => inside(k, small[i])))
        return K;
    }
  } catch {
    return box;
  }
  return box;
}
function krawczyk(G, DG, X) {
  return krawczykTest(G, DG, X)?.box ?? null;
}
function solveAll(G, DG, start, { tol = 0.000000001, maxBoxes = 20000 } = {}) {
  const found = [];
  let undecided = 0;
  const stack = [start];
  let budget = maxBoxes;
  while (stack.length && budget-- > 0) {
    const box = stack.pop();
    if (found.some((f) => box.every((x, i) => within(x, f.region[i]))))
      continue;
    let val = null;
    try {
      val = G(box);
    } catch {
      val = null;
    }
    if (val && val.some((x) => !hasZero(x)))
      continue;
    const w = box.reduce((s, x) => Math.max(s, width(x)), 0);
    if (val) {
      const region = box.map((x) => {
        const r = width(x) / 8 + 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001;
        return [x[0] - r, x[1] + r];
      });
      const test = krawczykTest(G, DG, region);
      if (test?.empty)
        continue;
      if (test?.box) {
        const hit = test.box;
        if (!found.some((f) => f.box.every((x, i) => meet(x, hit[i]) !== null)))
          found.push({ box: hit, region });
        continue;
      }
      if (test?.shrunk) {
        const cut = test.shrunk.map((x, i) => meet(x, box[i]));
        if (cut.some((x) => x === null))
          continue;
        const gain = cut.reduce((sum, x, i) => sum + (width(box[i]) > 0 ? width(x) / width(box[i]) : 1), 0) / cut.length;
        if (gain < 0.7) {
          stack.push(cut);
          continue;
        }
      }
    }
    if (w < tol) {
      undecided++;
      continue;
    }
    let k = 0;
    for (let i = 1;i < box.length; i++)
      if (width(box[i]) > width(box[k]))
        k = i;
    const m = mid(box[k]);
    const left = box.slice();
    const right = box.slice();
    left[k] = [box[k][0], m];
    right[k] = [m, box[k][1]];
    stack.push(left, right);
  }
  const list = found.filter((f) => f.box.every((x, i) => meet(x, start[i]) !== null)).map((f) => f.box);
  list.complete = stack.length === 0 && undecided === 0;
  return list;
}
function eigenvalues(M) {
  const n = M.length;
  const quadratic = (b, c) => {
    const disc = sub(sqr(b), scale(c, 4));
    const half = scale(neg(b), 0.5);
    if (disc[0] > 0) {
      const s = scale(sqrt(disc), 0.5);
      return [{ re: sub(half, s), im: ZERO2 }, { re: add(half, s), im: ZERO2 }];
    }
    if (disc[1] < 0) {
      const s = scale(sqrt(neg(disc)), 0.5);
      return [{ re: half, im: s }, { re: half, im: neg(s) }];
    }
    return null;
  };
  if (n === 1)
    return [{ re: M[0][0], im: ZERO2 }];
  if (n === 2) {
    const tr = add(M[0][0], M[1][1]);
    const det = sub(mul(M[0][0], M[1][1]), mul(M[0][1], M[1][0]));
    return quadratic(neg(tr), det);
  }
  if (n !== 3)
    return null;
  const a2 = neg(add(add(M[0][0], M[1][1]), M[2][2]));
  const minor = (i, j) => sub(mul(M[i][i], M[j][j]), mul(M[i][j], M[j][i]));
  const a1 = add(add(minor(0, 1), minor(0, 2)), minor(1, 2));
  const det3 = add(sub(mul(M[0][0], sub(mul(M[1][1], M[2][2]), mul(M[1][2], M[2][1]))), mul(M[0][1], sub(mul(M[1][0], M[2][2]), mul(M[1][2], M[2][0])))), mul(M[0][2], sub(mul(M[1][0], M[2][1]), mul(M[1][1], M[2][0]))));
  const a0 = neg(det3);
  const p = (x) => add(mul(add(mul(add(x, a2), x), a1), x), a0);
  const dp = (x) => add(mul(add(scale(x, 3), scale(a2, 2)), x), a1);
  const [b2, b1, b0] = [mid(a2), mid(a1), mid(a0)];
  const pf = (x) => ((x + b2) * x + b1) * x + b0;
  const bound = 1 + Math.max(Math.abs(b2), Math.abs(b1), Math.abs(b0));
  const cuts = [-bound];
  const dd = 4 * b2 * b2 - 12 * b1;
  if (dd > 0)
    cuts.push((-2 * b2 - Math.sqrt(dd)) / 6, (-2 * b2 + Math.sqrt(dd)) / 6);
  cuts.push(bound);
  const guesses = [];
  for (let i = 0;i + 1 < cuts.length; i++) {
    let [lo, hi] = [cuts[i], cuts[i + 1]];
    if (!(pf(lo) * pf(hi) <= 0))
      continue;
    for (let it = 0;it < 200 && hi - lo > 0.000000000000001 * (1 + Math.abs(lo)); it++) {
      const m = (lo + hi) / 2;
      if (pf(lo) * pf(m) <= 0)
        hi = m;
      else
        lo = m;
    }
    guesses.push((lo + hi) / 2);
  }
  guesses.sort((x, y) => Math.abs(3 * y * y + 2 * b2 * y + b1) - Math.abs(3 * x * x + 2 * b2 * x + b1));
  for (const g of guesses) {
    for (const rad of [0.0000000001, 0.0000001, 0.0001]) {
      const r = rad * (1 + Math.abs(g));
      let X = [g - r, g + r];
      let ok = false;
      try {
        for (let it = 0;it < 6; it++) {
          const d = dp(X);
          if (hasZero(d))
            break;
          const Nw = sub(pt(g), div(p(pt(g)), d));
          if (inside(Nw, X))
            ok = true;
          const next = meet(Nw, X);
          if (!next) {
            ok = false;
            break;
          }
          X = next;
        }
      } catch {
        ok = false;
      }
      if (!ok)
        continue;
      const b = add(a2, X);
      const rest = quadratic(b, add(a1, mul(X, b)));
      if (!rest)
        return null;
      return [{ re: X, im: ZERO2 }, ...rest];
    }
  }
  return null;
}

// ../shelf/chaos/src/plane.js
var num2 = (q) => ({ type: "num", value: q });
var bitLength2 = (q) => q.numerator.toString(2).length + q.denominator.toString(2).length;
var properDivisors = (n) => Array.from({ length: n - 1 }, (_, i) => i + 1).filter((d) => n % d === 0);
var showEigen = (ev) => ({ re: toRI(ev.re), im: toRI(ev.im) });
var modulus = (ev) => sqrt(add(sqr(ev.re), sqr(ev.im)));
var MP = {
  constant: (q) => q.numerator === 0n ? new Map : new Map([["", { c: q, e: {} }]]),
  symbol: (name) => new Map([[`${name}^1`, { c: ONE, e: { [name]: 1 } }]]),
  key: (e) => Object.keys(e).sort().map((k) => `${k}^${e[k]}`).join(" "),
  add(a, b, sign = 1) {
    const out = new Map(a);
    for (const [k, t] of b) {
      const c = (out.get(k)?.c ?? ZERO).add(sign === 1 ? t.c : t.c.negate());
      if (c.numerator === 0n)
        out.delete(k);
      else
        out.set(k, { c, e: t.e });
    }
    return out;
  },
  mul(a, b) {
    let out = new Map;
    for (const s of a.values()) {
      const part = new Map;
      for (const t of b.values()) {
        const e = { ...s.e };
        for (const [k, v] of Object.entries(t.e)) {
          e[k] = (e[k] ?? 0) + v;
          if (e[k] === 0)
            delete e[k];
        }
        const key = MP.key(e);
        const c = (part.get(key)?.c ?? ZERO).add(s.c.multiply(t.c));
        if (c.numerator === 0n)
          part.delete(key);
        else
          part.set(key, { c, e });
      }
      out = MP.add(out, part);
    }
    return out;
  },
  pow(a, k) {
    let out = MP.constant(ONE);
    for (let i = 0;i < k; i++)
      out = MP.mul(out, a);
    return out;
  },
  constantOf(a) {
    if (a.size === 0)
      return ZERO;
    return a.size === 1 && a.has("") ? a.get("").c : null;
  },
  degree: (a, name) => Math.max(0, ...[...a.values()].map((t) => t.e[name] ?? 0)),
  coefficients(a, name) {
    const out = [];
    for (const t of a.values()) {
      const k = t.e[name] ?? 0;
      if (k < 0)
        return null;
      const e = { ...t.e };
      delete e[name];
      out[k] = MP.add(out[k] ?? new Map, new Map([[MP.key(e), { c: t.c, e }]]));
    }
    for (let i = 0;i < out.length; i++)
      out[i] ??= new Map;
    return out;
  }
};
function expand(ast, vars) {
  const go = (n) => {
    switch (n.type) {
      case "num":
        return MP.constant(n.value);
      case "var":
        return vars.includes(n.name) ? MP.symbol(n.name) : null;
      case "const":
        return MP.symbol(`#${n.name}`);
      case "call": {
        const inner = n.args.map((a) => go(a));
        if (inner.includes(null))
          return null;
        return MP.symbol(`#${format2(n)}`);
      }
      case "op": {
        if (n.op === "^") {
          const e = n.args[1];
          const inner = e.type === "op" && e.op === "neg" ? e.args[0] : e;
          const b = go(n.args[0]);
          if (!b || inner.type !== "num" || inner.value.denominator !== 1n || inner !== e)
            return null;
          const k = Number(inner.value.numerator);
          return k > 64 ? null : MP.pow(b, k);
        }
        const a = go(n.args[0]);
        if (!a)
          return null;
        if (n.op === "neg")
          return MP.mul(MP.constant(Q(-1)), a);
        const b = go(n.args[1]);
        if (!b)
          return null;
        switch (n.op) {
          case "+":
            return MP.add(a, b);
          case "-":
            return MP.add(a, b, -1);
          case "*":
            return MP.mul(a, b);
          case "/": {
            if (b.size !== 1)
              return null;
            const [t] = b.values();
            const e = Object.fromEntries(Object.entries(t.e).map(([k, v]) => [k, -v]));
            return MP.mul(a, new Map([[MP.key(e), { c: ONE.divide(t.c), e }]]));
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

class PlaneMap {
  constructor(field, options = {}) {
    if (!Array.isArray(field) || field.length !== 2)
      refuse("bad-map", "a map of the plane has two components");
    this.variables = options.variables ?? ["x", "y"];
    if (this.variables.length !== 2)
      refuse("bad-map", "a map of the plane has two variables");
    this.params = Object.fromEntries(Object.entries(options.params ?? {}).map(([k, v]) => [k, toQ(v)]));
    this.family = field.map((f) => typeof f === "string" ? parse3(f) : f);
    this.text = field.map((f) => typeof f === "string" ? f : format2(f));
    this.trees = this.family.map((t) => {
      for (const [k, v] of Object.entries(this.params))
        t = substitute(t, k, num2(v));
      return t;
    });
    this.name = options.name ?? null;
    this._float = this.trees.map(compileFloat3);
    this._J = this.trees.map((t) => this.variables.map((v) => simplify3(derivative2(t, v))));
    this._tapes = null;
    const det = expand({ type: "op", op: "-", args: [{ type: "op", op: "*", args: [this._J[0][0], this._J[1][1]] }, { type: "op", op: "*", args: [this._J[0][1], this._J[1][0]] }] }, this.variables);
    this.determinant = det ? MP.constantOf(det) : null;
    this.areaPreserving = this.determinant !== null && this.determinant.abs().equals(ONE);
  }
  with(params) {
    return new PlaneMap(this.family, { variables: this.variables, params: { ...this.params, ...params }, name: this.name });
  }
  toString() {
    const ps = Object.entries(this.params).map(([k, v]) => `${k} = ${v}`).join(", ");
    return `(${this.variables.join(", ")}) → (${this.text.join(", ")})${ps ? ` (${ps})` : ""}`;
  }
  #env(p) {
    return { [this.variables[0]]: p[0], [this.variables[1]]: p[1] };
  }
  at(p) {
    const env = this.#env(p.map(toQ));
    const out = this.trees.map((t) => exactValue(t, env));
    if (out.includes(null))
      refuse("not-exact", "this map has no exact rational values; use enclose(p) or enclosedOrbit");
    return out;
  }
  float(p) {
    const env = this.#env(p);
    return this._float.map((f) => f(env));
  }
  enclose(p, bits = 96) {
    const env = this.#env(p.map((x) => Box.of(x)));
    return this.trees.map((t) => boxValue(t, env, bits).toRationalInterval());
  }
  jacobian() {
    return this._J.map((row) => row.map(format2));
  }
  orbit(p0, n, { maxBits = 200000 } = {}) {
    const out = [p0.map(toQ)];
    for (let i = 0;i < n; i++) {
      const next = this.at(out[i]);
      if (bitLength2(next[0]) + bitLength2(next[1]) > maxBits)
        refuse("too-large", `the exact orbit needs more than ${maxBits} binary digits by step ${i + 1}; use enclosedOrbit for long orbits`);
      out.push(next);
    }
    return out;
  }
  floatOrbit(p0, n) {
    const out = [p0.map((x) => typeof x === "number" ? x : toQ(x).toNumber())];
    for (let i = 0;i < n; i++)
      out.push(this.float(out[i]));
    return out;
  }
  enclosedOrbit(p0, n, { digits = 12, bits, maxBits = 1 << 17 } = {}) {
    const start = p0.map((x) => Box.of(x));
    const want = ONE.divide(Q(10).pow(digits));
    let work = bits ?? Math.max(64, Math.ceil(digits * 3.33) + 32);
    for (;; ) {
      const points = [start];
      let ok = true;
      try {
        for (let i = 0;i < n && ok; i++) {
          const env = this.#env(points[i]);
          const next = this.trees.map((t) => boxValue(t, env, work));
          points.push(next);
          if (next.some((b) => b.width.compareTo(ONE) > 0))
            ok = false;
          else if (next.some((b) => b.mag.numerator.toString(2).length > 4096))
            refuse("escapes", `the orbit leaves every bounded range (it passes 2^4000 by step ${i + 1})`);
        }
      } catch (e) {
        if (!(e instanceof ChaosError) || e.code !== "division")
          throw e;
        ok = false;
      }
      const width = ok ? points[n][0].width.compareTo(points[n][1].width) > 0 ? points[n][0].width : points[n][1].width : null;
      if (ok && width.compareTo(want) <= 0 || bits !== undefined || work >= maxBits) {
        if (!ok)
          refuse("not-enclosed", `the orbit could not be enclosed with ${work} binary digits`);
        return { points: points.map((p) => p.map((b) => b.toRationalInterval())), bits: work, width };
      }
      work *= 2;
    }
  }
  compare(p0, n, { digits = 20 } = {}) {
    const floats = this.floatOrbit(p0, n);
    const truth = this.enclosedOrbit(p0, n, { digits }).points;
    let parted = null;
    const rows = floats.map((f, i) => {
      const mids = truth[i].map((iv) => iv.low.add(iv.high).divide(Q(2)).toNumber());
      const error = Math.hypot(f[0] - mids[0], f[1] - mids[1]);
      const size = Math.max(Math.hypot(...mids), 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001);
      const good = error === 0 ? 17 : Math.max(0, Math.min(17, -Math.log10(error / size)));
      if (parted === null && good < 1)
        parted = i;
      return { n: i, float: f, exact: truth[i], error, digits: good };
    });
    return { rows, parted };
  }
  #tape() {
    return this._tapes ??= { f: compile(this.trees, this.variables), jac: compile(this._J.flat(), this.variables) };
  }
  #iterate(X, n) {
    const { f, jac } = this.#tape();
    let cur = X;
    let D = ivM(identity(2));
    for (let i = 0;i < n; i++) {
      const j = values(jac, cur);
      D = mmul([[j[0], j[1]], [j[2], j[3]]], D);
      cur = values(f, cur);
    }
    return { image: cur, derivative: D };
  }
  #describe(box, n) {
    const { derivative: M } = this.#iterate(box, n);
    const ev = eigenvalues(M);
    let stability = "undecided";
    let stable = null;
    let unstable = null;
    if (ev) {
      const mods = ev.map(modulus);
      const complex = ev[0].im[0] > 0 || ev[0].im[1] < 0;
      if (mods.every((m) => m[1] < 1))
        stability = "attracting";
      else if (mods.every((m) => m[0] > 1))
        stability = "repelling";
      else if (!complex && mods.every((m) => m[1] < 1 || m[0] > 1))
        stability = "saddle";
      else if (complex && this.areaPreserving)
        stability = "elliptic";
      if (!complex) {
        const direction = (lam) => {
          const u = [M[0][1], sub(lam, M[0][0])];
          const w = [sub(lam, M[1][1]), M[1][0]];
          const size = (q) => Math.max(mag(q[0]), mag(q[1]));
          const q = size(u) >= size(w) ? u : w;
          const k = Math.abs(mid(q[0])) >= Math.abs(mid(q[1])) ? 0 : 1;
          if (hasZero(q[k]))
            return null;
          const other = div(q[1 - k], q[k]);
          return (k === 0 ? [pt(1), other] : [other, pt(1)]).map(toRI);
        };
        if (stability === "saddle") {
          const s = mods[0][1] < 1 ? 0 : 1;
          stable = direction(ev[s].re);
          unstable = direction(ev[1 - s].re);
        }
      }
    }
    return { multipliers: ev ? ev.map(showEigen) : null, stability, stable, unstable };
  }
  periodicPoints(n, region, { all = false, tol = 0.000000001, maxBoxes = 40000 } = {}) {
    if (!Number.isInteger(n) || n < 1)
      refuse("bad-period", "the period is a positive whole number");
    const start = this.variables.map((v) => {
      if (!region?.[v])
        refuse("bad-region", `the region needs a range for ${v}`);
      return ofExact(region[v]);
    });
    const equations = (k) => [
      (X) => this.#iterate(X, k).image.map((x, i) => sub(x, X[i])),
      (X) => this.#iterate(X, k).derivative.map((row, i) => row.map((a, j) => i === j ? sub(a, pt(1)) : a))
    ];
    const [G, DG] = equations(n);
    const list = solveAll(G, DG, start, { tol, maxBoxes });
    const out = [];
    for (const box of list) {
      let least = n;
      for (const d of properDivisors(n)) {
        const img = this.#iterate(box, d).image;
        if (img.some((x, i) => meet(x, box[i]) === null))
          continue;
        const wide = box.map((x) => [x[0] - 0.000000001 * (1 + mag(x)), x[1] + 0.000000001 * (1 + mag(x))]);
        least = krawczyk(...equations(d), wide) ? d : null;
        break;
      }
      if (!all && least !== n)
        continue;
      out.push({ point: box.map(toRI), period: n, leastPeriod: least, ...this.#describe(box, n) });
    }
    out.sort((p, q) => p.point[0].low.compareTo(q.point[0].low) || p.point[1].low.compareTo(q.point[1].low));
    out.complete = list.complete;
    return out;
  }
  fixedPoints(region, options) {
    return this.periodicPoints(1, region, options);
  }
  cycles(n, region, options) {
    const points = this.periodicPoints(n, region, options);
    const boxes = points.map((p) => p.point.map((iv) => [ofExact(iv.low)[0], ofExact(iv.high)[1]]));
    const left = points.map((_, i) => i);
    const out = [];
    while (left.length) {
      const first = left.shift();
      const members = [first];
      let cur = boxes[first];
      for (let step = 1;step < n; step++) {
        cur = this.#iterate(cur, 1).image;
        const hits = left.filter((i) => boxes[i].every((x, k) => meet(x, cur[k]) !== null));
        if (hits.length !== 1)
          break;
        members.push(hits[0]);
        left.splice(left.indexOf(hits[0]), 1);
      }
      out.push({ period: n, points: members.map((i) => points[i].point), multipliers: points[first].multipliers, stability: points[first].stability, whole: members.length === n });
    }
    out.complete = points.complete;
    return out;
  }
  exactPeriodicPoints(n = 1) {
    const [xn, yn] = this.variables;
    let comp = [MP.symbol(xn), MP.symbol(yn)];
    const polys = this.trees.map((t) => expand(t, this.variables));
    const usable = (p) => p && [...p.values()].every((t) => Object.entries(t.e).every(([k, v]) => (k === xn || k === yn) && v > 0));
    if (!polys.every(usable))
      refuse("not-polynomial", "exact periodic points need a polynomial map with rational coefficients; periodicPoints(n, region) finds proven ones for any formula");
    const substituteBoth = (p, into) => {
      let out = new Map;
      for (const t of p.values()) {
        let term = MP.constant(t.c);
        term = MP.mul(term, MP.pow(into[0], t.e[xn] ?? 0));
        term = MP.mul(term, MP.pow(into[1], t.e[yn] ?? 0));
        out = MP.add(out, term);
      }
      return out;
    };
    for (let i = 0;i < n; i++) {
      comp = polys.map((p) => substituteBoth(p, comp));
      if (comp.some((p) => p.size > 4000))
        refuse("too-large", "Fⁿ is too large to expand");
    }
    const eqs = [MP.add(comp[0], MP.symbol(xn), -1), MP.add(comp[1], MP.symbol(yn), -1)];
    let plan = null;
    for (const e of [1, 0]) {
      for (const v of [yn, xn]) {
        const cs = MP.coefficients(eqs[e], v);
        if (plan || !cs || cs.length !== 2)
          continue;
        const lead = MP.constantOf(cs[1]);
        if (lead === null || lead.numerator === 0n)
          continue;
        plan = { e, v, other: v === xn ? yn : xn, solved: MP.mul(MP.constant(ONE.divide(lead).negate()), cs[0]) };
      }
    }
    if (!plan)
      refuse("not-eliminable", `neither equation of a point of period ${n} is of first degree in a variable, so it cannot be solved exactly here; periodicPoints(n, region) finds proven enclosures`);
    const into = plan.v === xn ? [plan.solved, MP.symbol(yn)] : [MP.symbol(xn), plan.solved];
    const rest = substituteBoth(eqs[1 - plan.e], into);
    const toUni = (p) => {
      const cs = MP.coefficients(p, plan.other) ?? [];
      const out = cs.map((c) => MP.constantOf(c));
      return out.length ? out : [ZERO];
    };
    const uni = P.trim(toUni(rest));
    if (P.deg(uni) < 1)
      refuse("degenerate", "every point on a curve has this period");
    if (P.deg(uni) > 64)
      refuse("too-large", "the eliminated equation has too high a degree to solve exactly");
    const solvedUni = toUni(plan.solved);
    const evalAlg = (coeffs, a) => coeffs.reduceRight((acc, c) => add4(mul4(acc, a), fromRational3(c)), fromRational3(ZERO));
    const evalMap = (p, ax, ay) => {
      let out = fromRational3(ZERO);
      for (const t of p.values()) {
        let term = fromRational3(t.c);
        for (let i = 0;i < (t.e[xn] ?? 0); i++)
          term = mul4(term, ax);
        for (let i = 0;i < (t.e[yn] ?? 0); i++)
          term = mul4(term, ay);
        out = add4(out, term);
      }
      return out;
    };
    const out = [];
    for (const { value } of roots3(P.integers(uni))) {
      const second = evalAlg(solvedUni, value);
      const [ax, ay] = plan.v === xn ? [second, value] : [value, second];
      let cx = ax;
      let cy = ay;
      let least = n;
      for (let d = 1;d < n; d++) {
        [cx, cy] = [evalMap(polys[0], cx, cy), evalMap(polys[1], cx, cy)];
        if (n % d === 0 && equals2(cx, ax) && equals2(cy, ay)) {
          least = d;
          break;
        }
      }
      if (least !== n)
        continue;
      const box = [ax, ay].map((a) => {
        const r = a.rational;
        if (r instanceof Rational)
          return ofQ(r);
        const [lo, hi] = a.interval(80);
        return [ofQ(lo)[0], ofQ(hi)[1]];
      });
      out.push({ x: ax, y: ay, text: [format3(ax), format3(ay)], period: n, ...this.#describe(box, n) });
    }
    return out;
  }
  lyapunov(p0, n = 1e4, { skip = 100 } = {}) {
    const { jac } = this.#tape();
    let p = p0.map((x) => typeof x === "number" ? x : toQ(x).toNumber());
    for (let i = 0;i < skip; i++)
      p = this.float(p);
    let u = [1, 0];
    let w = [0, 1];
    const sums = [0, 0];
    for (let i = 0;i < n; i++) {
      const j = values(jac, p.map(pt)).map(mid);
      const apply = (v) => [j[0] * v[0] + j[1] * v[1], j[2] * v[0] + j[3] * v[1]];
      u = apply(u);
      w = apply(w);
      const lu = Math.hypot(...u);
      u = u.map((x) => x / lu);
      const d = u[0] * w[0] + u[1] * w[1];
      w = [w[0] - d * u[0], w[1] - d * u[1]];
      const lw = Math.hypot(...w);
      w = w.map((x) => x / lw);
      sums[0] += Math.log(lu);
      sums[1] += Math.log(lw);
      p = this.float(p);
      if (!p.every(Number.isFinite))
        refuse("escapes", "the orbit in doubles left every bounded range");
    }
    let sum = null;
    if (this.determinant !== null && this.determinant.numerator !== 0n)
      sum = logAbs(new Box(this.determinant)).toRationalInterval();
    return { exponents: sums.map((s) => s / n), kind: "estimated", steps: n, sum };
  }
}
var planeMap = (field, options) => new PlaneMap(field, options);
var henon = (a = "1.4", b = "0.3") => new PlaneMap(["1 - a*x^2 + y", "b*x"], { params: { a, b }, name: "Hénon" });
var standardMap = (k = 1) => new PlaneMap(["x + y + k/(2*pi)*sin(2*pi*x)", "y + k/(2*pi)*sin(2*pi*x)"], { params: { k }, name: "standard map" });
var mod1 = (q) => {
  const f = q.numerator % q.denominator;
  return new Rational(f < 0n ? f + q.denominator : f, q.denominator);
};

class TorusMap {
  constructor(matrix = [[2, 1], [1, 1]], options = {}) {
    this.matrix = matrix.map((row) => row.map((x) => BigInt(x)));
    if (this.matrix.length !== 2 || this.matrix.some((r) => r.length !== 2))
      refuse("bad-map", "a torus map is a 2 × 2 matrix of whole numbers");
    const [[a, b], [c, d]] = this.matrix;
    this.determinant = a * d - b * c;
    this.trace = a + d;
    this.name = options.name ?? null;
    this.invertible = this.determinant === 1n || this.determinant === -1n;
    const disc = this.trace * this.trace - 4n * this.determinant;
    const onCircle = disc <= 0n ? this.determinant === 1n || disc === 0n : [1n, -1n].some((s) => 1n - s * this.trace + this.determinant === 0n);
    this.hyperbolic = !onCircle;
  }
  toString() {
    const term = (k, v) => k === 0n ? "" : `${k === 1n ? "" : k === -1n ? "-" : k}${v}`;
    const row = ([p, q]) => [term(p, "x"), term(q, "y")].filter(Boolean).join(" + ").replace(/\+ -/g, "- ") || "0";
    return `(x, y) → (${row(this.matrix[0])}, ${row(this.matrix[1])}) mod 1`;
  }
  at(p) {
    const [x, y] = p.map(toQ);
    const [[a, b], [c, d]] = this.matrix;
    return [mod1(x.multiply(new Rational(a)).add(y.multiply(new Rational(b)))), mod1(x.multiply(new Rational(c)).add(y.multiply(new Rational(d))))];
  }
  orbit(p0, n) {
    const out = [p0.map((x) => mod1(toQ(x)))];
    for (let i = 0;i < n; i++)
      out.push(this.at(out[i]));
    return out;
  }
  floatOrbit(p0, n) {
    const m = this.matrix.map((r) => r.map(Number));
    const frac = (x) => x - Math.floor(x);
    const out = [p0.map((x) => typeof x === "number" ? x : toQ(x).toNumber())];
    for (let i = 0;i < n; i++) {
      const [x, y] = out[i];
      out.push([frac(m[0][0] * x + m[0][1] * y), frac(m[1][0] * x + m[1][1] * y)]);
    }
    return out;
  }
  period(p0, { limit = 1e6 } = {}) {
    let p = p0.map((x) => mod1(toQ(x)));
    const seen = new Map;
    const orbit = [];
    for (;; ) {
      const key = `${p[0]},${p[1]}`;
      if (seen.has(key)) {
        const preperiod = seen.get(key);
        return { period: orbit.length - preperiod, preperiod, cycle: orbit.slice(preperiod) };
      }
      if (orbit.length >= limit)
        refuse("too-long", `no repeat within ${limit} steps`);
      seen.set(key, orbit.length);
      orbit.push(p);
      p = this.at(p);
    }
  }
  periods(q) {
    if (!Number.isInteger(q) || q < 1 || q > 2000)
      refuse("bad-denominator", "the denominator is a whole number from 1 to 2000");
    if (!this.invertible)
      refuse("not-invertible", "periods(q) needs a map of determinant ±1, where every rational point is periodic");
    const m = this.matrix.map((r) => r.map((x) => Number((x % BigInt(q) + BigInt(q)) % BigInt(q))));
    const seen = new Uint8Array(q * q);
    const out = new Map;
    for (let s = 0;s < q * q; s++) {
      if (seen[s])
        continue;
      let len = 0;
      let cur = s;
      do {
        seen[cur] = 1;
        const x = Math.floor(cur / q);
        const y = cur % q;
        cur = (m[0][0] * x + m[0][1] * y) % q * q + (m[1][0] * x + m[1][1] * y) % q;
        len++;
      } while (cur !== s);
      out.set(len, (out.get(len) ?? 0) + len);
    }
    return new Map([...out].sort((a, b) => a[0] - b[0]));
  }
  fixedPointCount(n) {
    let [[a, b], [c, d]] = [[1n, 0n], [0n, 1n]];
    const [[p, q], [r, s]] = this.matrix;
    for (let i = 0;i < n; i++)
      [a, b, c, d] = [a * p + b * r, a * q + b * s, c * p + d * r, c * q + d * s];
    const det = (a - 1n) * (d - 1n) - b * c;
    return det < 0n ? -det : det;
  }
  eigen() {
    const [[a, b], [, d]] = this.matrix;
    const found = roots3([this.determinant, -this.trace, 1n]);
    if (found.length < 2 && !(found.length === 1 && found[0].multiplicity === 2))
      refuse("not-real", "the eigenvalues are not real: the map is a rotation of finite order or has no invariant directions");
    return found.map(({ value }) => {
      let slope = null;
      if (b !== 0n)
        slope = mul4(add4(value, fromRational3(new Rational(-a))), fromRational3(new Rational(1n, b)));
      else if (equals2(value, fromRational3(new Rational(d))))
        slope = null;
      else
        slope = mul4(fromRational3(new Rational(this.matrix[1][0])), inv2(add4(value, fromRational3(new Rational(-d)))));
      const [lo, hi] = value.rational instanceof Rational ? [value.rational, value.rational] : value.interval(64);
      const absLo = lo.numerator >= 0n ? lo : hi.negate();
      return { value, text: format3(value), direction: slope, directionText: slope ? format3(slope) : "vertical", expanding: absLo.compareTo(ONE) > 0 };
    });
  }
  entropy(bits = 96) {
    const big = this.eigen().find((e) => e.expanding);
    if (!big)
      return { text: "0", value: new RationalInterval(ZERO, ZERO) };
    const [lo, hi] = big.value.rational instanceof Rational ? [big.value.rational, big.value.rational] : big.value.interval(bits);
    const value = logAbs(new Box(lo, hi), bits).toRationalInterval();
    const neg = hi.numerator < 0n;
    return { text: `log(${neg ? "-(" : ""}${big.text}${neg ? ")" : ""})`, value };
  }
  floatPartsAt(p0, { limit = 2000, tolerance = 0.001 } = {}) {
    const truth = this.orbit(p0, limit);
    const floats = this.floatOrbit(p0, limit);
    const gap = (a, b) => {
      const d = Math.abs(a - b);
      return Math.min(d, 1 - d);
    };
    for (let i = 0;i <= limit; i++) {
      if (Math.max(gap(floats[i][0], truth[i][0].toNumber()), gap(floats[i][1], truth[i][1].toNumber())) > tolerance)
        return i;
    }
    return null;
  }
}
var catMap = () => new TorusMap([[2, 1], [1, 1]], { name: "cat map" });
var torusMap = (matrix, options) => new TorusMap(matrix, options);
var THIRD = Q(1, 3);
var TWO_THIRDS = Q(2, 3);
var THREE = Q(3);

class Horseshoe {
  at(p) {
    const [x, y] = p.map(toQ);
    if (y.compareTo(THIRD) <= 0)
      return [x.divide(THREE), y.multiply(THREE)];
    if (y.compareTo(TWO_THIRDS) >= 0)
      return [ONE.subtract(x.divide(THREE)), THREE.subtract(y.multiply(THREE))];
    return null;
  }
  itinerary(p, n) {
    let cur = p.map(toQ);
    let out = "";
    for (let i = 0;i < n && cur; i++) {
      if (cur[1].numerator < 0n || cur[1].compareTo(ONE) > 0 || cur[0].numerator < 0n || cur[0].compareTo(ONE) > 0)
        break;
      if (cur[1].compareTo(THIRD) <= 0)
        out += "0";
      else if (cur[1].compareTo(TWO_THIRDS) >= 0)
        out += "1";
      else
        break;
      cur = this.at(cur);
    }
    return out;
  }
  periodicPoint(word) {
    if (!/^[01]+$/.test(word))
      refuse("bad-word", "a word is a string of 0s and 1s");
    let [ax, bx, ay, by] = [ONE, ZERO, ONE, ZERO];
    for (const s of word) {
      if (s === "0")
        [ax, bx, ay, by] = [ax.divide(THREE), bx.divide(THREE), ay.multiply(THREE), by.multiply(THREE)];
      else
        [ax, bx, ay, by] = [ax.divide(THREE).negate(), ONE.subtract(bx.divide(THREE)), ay.multiply(THREE).negate(), THREE.subtract(by.multiply(THREE))];
    }
    return [bx.divide(ONE.subtract(ax)), by.divide(ONE.subtract(ay))];
  }
  periodicPoints(n) {
    if (!Number.isInteger(n) || n < 1 || n > 16)
      refuse("bad-period", "the period is a whole number from 1 to 16");
    const out = [];
    for (let k = 0;k < 2 ** n; k++) {
      const word = k.toString(2).padStart(n, "0");
      let least = n;
      for (const d of properDivisors(n)) {
        if (word.slice(0, d).repeat(n / d) === word) {
          least = d;
          break;
        }
      }
      out.push({ word, point: this.periodicPoint(word), leastPeriod: least });
    }
    return out;
  }
  orbitCount(n) {
    let total = 0;
    for (let d = 1;d <= n; d++) {
      if (n % d)
        continue;
      let m = n / d;
      let mu = 1;
      for (let p = 2;p * p <= m; p++) {
        if (m % p)
          continue;
        m /= p;
        if (m % p === 0)
          mu = 0;
        mu = -mu;
      }
      if (m > 1)
        mu = -mu;
      total += mu * 2 ** d;
    }
    return total / n;
  }
  strips(n) {
    if (!Number.isInteger(n) || n < 0 || n > 12)
      refuse("bad-depth", "the depth is a whole number from 0 to 12");
    let ivs = [[ZERO, ONE]];
    for (let i = 0;i < n; i++)
      ivs = ivs.flatMap(([a, b]) => [[a.divide(THREE), b.divide(THREE)], [ONE.subtract(b.divide(THREE)), ONE.subtract(a.divide(THREE))]]);
    ivs.sort((p, q) => p[0].compareTo(q[0]));
    return { horizontal: ivs, vertical: ivs };
  }
  get dimension() {
    return { text: "2*log(2)/log(3)", value: 2 * Math.log(2) / Math.log(3) };
  }
}
var horseshoe = () => new Horseshoe;
// ../shelf/chaos/src/flow.js
var num3 = (q) => ({ type: "num", value: q });
var isZeroNode = (t) => t.type === "num" && t.value.numerator === 0n;
var defaultNames = (n) => n === 1 ? ["x"] : n === 2 ? ["x", "y"] : n === 3 ? ["x", "y", "z"] : Array.from({ length: n }, (_, i) => `x${i + 1}`);
function solveFloat(M, b) {
  const inv = inverseFloat(M);
  return inv ? inv.map((row) => row.reduce((s, x, j) => s + x * b[j], 0)) : null;
}
var modulus2 = (ev) => sqrt(add(sqr(ev.re), sqr(ev.im)));
var showEigen2 = (ev) => ({ re: toRI(ev.re), im: toRI(ev.im) });

class Flow {
  constructor(field, options = {}) {
    if (!Array.isArray(field) || !field.length)
      refuse("bad-field", "a flow needs a list of formulas, one for each variable");
    this.n = field.length;
    this.variables = options.variables ?? defaultNames(this.n);
    if (this.variables.length !== this.n)
      refuse("bad-field", `${this.n} formulas need ${this.n} variables`);
    this.params = Object.fromEntries(Object.entries(options.params ?? {}).map(([k, v]) => [k, toQ(v)]));
    this.family = field.map((f) => typeof f === "string" ? parse3(f) : f);
    this.text = field.map((f) => typeof f === "string" ? f : format2(f));
    this.trees = this.family.map((t) => {
      for (const [k, v] of Object.entries(this.params))
        t = substitute(t, k, num3(v));
      return t;
    });
    this.name = options.name ?? null;
    this._float = this.trees.map(compileFloat3);
    this._J = this.trees.map((t) => this.variables.map((v) => simplify3(derivative2(t, v))));
    this._tapes = null;
  }
  with(params) {
    return new Flow(this.family, { variables: this.variables, params: { ...this.params, ...params }, name: this.name });
  }
  toString() {
    const ps = Object.entries(this.params).map(([k, v]) => `${k} = ${v}`).join(", ");
    return this.variables.map((v, i) => `${v}′ = ${this.text[i]}`).join(", ") + (ps ? ` (${ps})` : "");
  }
  jacobian() {
    return this._J.map((row) => row.map(format2));
  }
  velocity(p) {
    const env = Object.fromEntries(this.variables.map((v, i) => [v, p[i]]));
    return this._float.map((f) => f(env));
  }
  #tapes() {
    if (this._tapes)
      return this._tapes;
    const { n, variables: vars } = this;
    const vname = (i, j) => `__V${i}_${j}`;
    const vnames = [];
    const vfield = [];
    for (let i = 0;i < n; i++) {
      for (let j = 0;j < n; j++) {
        vnames.push(vname(i, j));
        let sum = null;
        for (let k = 0;k < n; k++) {
          if (isZeroNode(this._J[i][k]))
            continue;
          const term = { type: "op", op: "*", args: [this._J[i][k], { type: "var", name: vname(k, j) }] };
          sum = sum ? { type: "op", op: "+", args: [sum, term] } : term;
        }
        vfield.push(sum ?? num3(toQ(0)));
      }
    }
    this._tapes = {
      y: compile(this.trees, vars),
      ext: compile([...this.trees, ...vfield], [...vars, ...vnames]),
      jac: compile(this._J.flat(), vars)
    };
    return this._tapes;
  }
  #field(box) {
    return field(this.#tapes().y, box);
  }
  #jacobian(box) {
    const flat = values(this.#tapes().jac, box);
    return Array.from({ length: this.n }, (_, i) => flat.slice(i * this.n, (i + 1) * this.n));
  }
  #point(p, what = "a point") {
    const list = Array.isArray(p) ? p : this.variables.map((v) => p?.[v]);
    if (list.length !== this.n || list.some((x) => x === undefined))
      refuse("bad-point", `${what} needs a value for each of ${this.variables.join(", ")}`);
    return list.map(ofExact);
  }
  #setOf(X) {
    const c = midV(X);
    return { c, B: identity(this.n), r: X.map((x, i) => sub(x, pt(c[i]))), X };
  }
  #rough(Z0, h) {
    const { ext } = this.#tapes();
    const hI = [0, h];
    const image = (Rv) => {
      const f = field(ext, Rv);
      return Z0.map((z, i) => hull(z, add(z, mul(hI, f[i]))));
    };
    try {
      let N = Z0;
      for (let it = 0;it < 3; it++)
        N = image(N);
      if (!N.every(finite))
        return null;
      const size = N.reduce((s, x, i) => Math.max(s, width(x) - width(Z0[i])), 0);
      let by = 0.05;
      for (let it = 0;it < 8; it++, by *= 2) {
        const R = N.map((x) => {
          const pad = by * (width(x) + size) + 0.000000000000001 * (1 + mag(x));
          return [x[0] - pad, x[1] + pad];
        });
        const next = image(R);
        if (!next.every(finite))
          return null;
        if (next.every((x, i) => within(x, R[i])))
          return next;
        N = next.map((x, i) => hull(x, R[i]));
      }
    } catch {
      return null;
    }
    return null;
  }
  #step(set, h, K, pc) {
    const { n } = this;
    const { y: ty, ext } = this.#tapes();
    const Z0 = [...set.X, ...identity(n).flat().map(pt)];
    const R = this.#rough(Z0, h);
    if (!R)
      return null;
    try {
      const pr = series(ty, R.slice(0, n), K + 1).map((c) => c[K + 1]);
      const jc = series(ext, Z0, K);
      const jr = series(ext, R, K + 1).map((c) => c[K + 1]);
      return { h, K, R, pc, pr, jc, jr, set };
    } catch {
      return null;
    }
  }
  #dense(st, s) {
    const { n } = this;
    const { K, pc, pr, jc, jr, set } = st;
    const horner = (coef, rem) => {
      let acc = rem;
      for (let k = K;k >= 0; k--)
        acc = add(coef[k], mul(s, acc));
      return acc;
    };
    const z = pc.map((c, i) => horner(c, pr[i]));
    const direct = Array.from({ length: n }, (_, i) => horner(jc[i], jr[i]));
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => horner(jc[n + i * n + j], jr[n + i * n + j])));
    const M = mmul(A, ivM(set.B));
    const Mr = mvec(M, set.r);
    const X = z.map((x, i) => {
      const viaSet = add(x, Mr[i]);
      return meet(viaSet, direct[i]) ?? viaSet;
    });
    if (!X.every(finite))
      refuse("no-enclosure", "the enclosure of the solution grew without bound");
    return { z, A, M, X };
  }
  #reframe(z, M, r, X) {
    const c = midV(z);
    const zc = z.map((x, i) => sub(x, pt(c[i])));
    const B = frame(midM(M), r.map(mag));
    const Bi = inverseEnclosed(B);
    if (!Bi)
      refuse("degenerate", "could not invert the frame of the set");
    const r1 = mvec(mmul(Bi, M), r).map((x, i) => add(x, mvec(Bi, zc)[i]));
    return { c, B, r: r1, X };
  }
  #advance(st, s) {
    const d = this.#dense(st, s);
    return { set: this.#reframe(d.z, d.M, st.set.r, d.X), A: d.A };
  }
  #trial(set, hmax, opts) {
    const K = opts.order;
    const pc = series(this.#tapes().y, set.c.map(pt), K);
    let h = hmax;
    const tol = 0.00000000000000001 * (1 + Math.max(...set.c.map(Math.abs)));
    for (const k of [K - 1, K]) {
      const m = Math.max(...pc.map((c) => mag(c[k])));
      if (m > 0)
        h = Math.min(h, 0.8 * (tol / m) ** (1 / k));
    }
    for (;h > 0.0000000000001; h /= 2) {
      const st = this.#step(set, h, K, pc);
      if (st)
        return st;
    }
    refuse("no-enclosure", "no enclosure of the solution could be found, even for a very short step: the set of starting points has grown too wide, or the solution blows up");
  }
  solve(p0, until, options = {}) {
    const opts = { order: 12, maxStep: 0.25, maxSteps: 20000, ...options };
    const T = ofExact(until);
    if (!(T[0] > 0))
      refuse("bad-time", "the end time is after 0");
    let set = this.#setOf(this.#point(p0));
    let t = pt(0);
    const steps = [];
    let hlast = opts.maxStep;
    let complete = true;
    let reason = null;
    const variables = this.variables;
    const dense = (st, s) => this.#dense(st, s).X;
    try {
      for (;; ) {
        if (steps.length >= opts.maxSteps) {
          complete = false;
          reason = `stopped after ${opts.maxSteps} steps`;
          break;
        }
        const left = sub(T, t);
        const st = this.#trial(set, Math.min(opts.maxStep, 2 * hlast, left[1]), opts);
        hlast = st.h;
        steps.push({ t0: t, st });
        if (st.h >= left[1]) {
          set = this.#advance(st, [Math.max(0, left[0]), left[1]]).set;
          t = T;
          break;
        }
        set = this.#advance(st, pt(st.h)).set;
        t = add(t, pt(st.h));
      }
    } catch (e) {
      if (e.code !== "no-enclosure")
        throw e;
      complete = false;
      reason = e.message;
    }
    const final = set.X.map(toRI);
    return {
      variables,
      final,
      complete,
      reason,
      reached: toRI(t),
      steps: steps.length,
      width: Math.max(...set.X.map(width)),
      at(time) {
        const tau = ofExact(time);
        const hit = steps.find(({ t0, st }) => tau[0] >= t0[1] && tau[1] - t0[0] <= st.h);
        if (!hit || tau[1] > t[1])
          refuse("outside-domain", "that time is outside the solved span");
        const s = sub(tau, hit.t0);
        return dense(hit.st, [Math.max(0, s[0]), Math.min(hit.st.h, s[1])]).map(toRI);
      }
    };
  }
  floatOrbit(p0, until, { steps = 2000 } = {}) {
    let y = this.#point(p0).map(mid);
    const T = typeof until === "number" ? until : toQ(until).toNumber();
    const h = T / steps;
    const f = (p) => this.velocity(p);
    const ts = [0];
    const points = [y];
    for (let k = 0;k < steps; k++) {
      const k1 = f(y);
      const k2 = f(y.map((v, i) => v + h / 2 * k1[i]));
      const k3 = f(y.map((v, i) => v + h / 2 * k2[i]));
      const k4 = f(y.map((v, i) => v + h * k3[i]));
      y = y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      ts.push((k + 1) * h);
      points.push(y);
    }
    return { t: ts, points };
  }
  equilibria(region, options = {}) {
    const start = this.variables.map((v) => {
      if (!region?.[v])
        refuse("bad-region", `the region needs a range for ${v}`);
      return ofExact(region[v]);
    });
    const list = solveAll((X) => this.#field(X), (X) => this.#jacobian(X), start, { tol: options.tol ?? 0.000000001, maxBoxes: options.maxBoxes ?? 20000 });
    const out = list.map((box) => this.#linearisation(box));
    out.sort((a, b) => {
      for (let i = 0;i < this.n; i++) {
        const c = a.point[i].low.compareTo(b.point[i].low);
        if (c)
          return c;
      }
      return 0;
    });
    out.complete = list.complete;
    return out;
  }
  #linearisation(box) {
    const J = this.#jacobian(box);
    const { n } = this;
    const ev = eigenvalues(J);
    let stable = 0;
    let unstable = 0;
    let spiral = false;
    if (ev) {
      for (const e of ev) {
        if (e.re[1] < 0)
          stable++;
        else if (e.re[0] > 0)
          unstable++;
        if (e.im[0] > 0 || e.im[1] < 0)
          spiral = true;
      }
    } else if (n === 2) {
      const tr = add(J[0][0], J[1][1]);
      const det = sub(mul(J[0][0], J[1][1]), mul(J[0][1], J[1][0]));
      if (det[1] < 0)
        [stable, unstable] = [1, 1];
      else if (det[0] > 0 && tr[1] < 0)
        stable = 2;
      else if (det[0] > 0 && tr[0] > 0)
        unstable = 2;
    }
    const decided = stable + unstable === n;
    const kind = !decided ? "undecided" : unstable === 0 ? spiral ? "spiral sink" : "sink" : stable === 0 ? spiral ? "spiral source" : "source" : spiral ? "saddle-focus" : "saddle";
    return {
      point: box.map(toRI),
      eigenvalues: ev ? ev.map(showEigen2) : null,
      kind,
      stability: !decided ? "undecided" : unstable === 0 ? "stable" : "unstable",
      unstableDimension: decided ? unstable : null,
      spiral
    };
  }
  #section(section) {
    const j = this.variables.indexOf(section?.variable);
    if (j < 0)
      refuse("bad-section", `a section is { variable, value, direction }: the plane where one of ${this.variables.join(", ")} takes a value`);
    const dir = section.direction ?? 1;
    const d = dir === 1 || dir === "up" || dir === "increasing" ? 1 : dir === -1 || dir === "down" || dir === "decreasing" ? -1 : 0;
    if (!d)
      refuse("bad-section", 'the direction is 1 ("up": the variable increasing through the value) or -1 ("down")');
    return { j, v: ofExact(section.value ?? 0), d, names: this.variables.filter((_, i) => i !== j) };
  }
  #onSection(sec, start) {
    const list = Array.isArray(start) ? start : sec.names.map((v) => start?.[v]);
    if (list.length !== sec.names.length || list.some((x) => x === undefined))
      refuse("bad-point", `a point of the section needs a value for each of ${sec.names.join(", ")}`);
    const X = list.map((x) => typeof x === "number" ? pt(x) : ofExact(x));
    X.splice(sec.j, 0, sec.v);
    return X;
  }
  #toSection(set0, D0, t0, sec, opts) {
    const { n } = this;
    const { j, v, d } = sec;
    const sigma = (X) => d === 1 ? sub(X[j], v) : sub(v, X[j]);
    let set = set0;
    let D = D0;
    let t = t0;
    let state = "leaving";
    let hlast = opts.maxStep;
    for (let count = 0;count < opts.maxSteps; count++) {
      let st = this.#trial(set, Math.min(opts.maxStep, 2 * hlast), opts);
      let touches = hasZero(sub(st.R[j], v));
      let sgn = 0;
      while (touches) {
        sgn = signOf(this.#field(st.R.slice(0, n))[j]);
        if (sgn !== 0)
          break;
        if (st.h < 0.000000001)
          refuse("tangent", "the orbit may touch the section without crossing it; choose another section");
        st = this.#trial(set, st.h / 4, opts);
        touches = hasZero(sub(st.R[j], v));
      }
      hlast = st.h;
      const target = touches && state === "away" && sgn === d && !(sigma(set.X)[0] > 0);
      if (!target) {
        if (touches && state === "leaving" && sgn !== d)
          refuse("bad-section", "the starting points do not cross the section in the direction asked for");
        if (!touches && state === "leaving")
          state = "away";
        const next = this.#advance(st, pt(st.h));
        set = next.set;
        D = mmul(next.A, D);
        t = add(t, pt(st.h));
        continue;
      }
      if (!(sigma(set.X)[1] < 0))
        refuse("no-enclosure", "the set is too wide to follow through the section; start from a smaller box");
      let lo = 0;
      let hi = st.h;
      if (sigma(this.#dense(st, pt(hi)).X)[1] < 0)
        lo = hi;
      else {
        for (let it = 0;it < 40; it++) {
          const m = (lo + hi) / 2;
          if (sigma(this.#dense(st, pt(m)).X)[1] < 0)
            lo = m;
          else
            hi = m;
        }
      }
      if (lo > 0) {
        const next = this.#advance(st, pt(lo));
        set = next.set;
        D = mmul(next.A, D);
        t = add(t, pt(lo));
      }
      if (lo === st.h)
        continue;
      const gap = -sigma(set.X)[0];
      const fNow = this.#field(set.X)[j];
      if (signOf(fNow) !== d)
        refuse("tangent", "the orbit may touch the section without crossing it; choose another section");
      const speed = div(pt(1), fNow);
      let h2 = 1.5 * gap * mag(speed) + 0.000000000001;
      let st2 = null;
      const pc = series(this.#tapes().y, set.c.map(pt), opts.order);
      for (let tries = 0;tries < 12; tries++, h2 *= 2) {
        st2 = this.#step(set, h2, opts.order, pc);
        if (!st2)
          break;
        if (sigma(this.#dense(st2, pt(h2)).X)[0] > 0)
          break;
        st2 = null;
      }
      if (!st2)
        refuse("no-enclosure", "the set is too wide to follow through the section; start from a smaller box");
      lo = 0;
      hi = h2;
      for (let it = 0;it < 40; it++) {
        const m = (lo + hi) / 2;
        if (sigma(this.#dense(st2, pt(m)).X)[0] > 0)
          hi = m;
        else
          lo = m;
      }
      const over = this.#dense(st2, [0, hi]);
      const W = over.X.map((x, i) => meet(x, st2.R[i]) ?? x);
      const fW = this.#field(W);
      if (signOf(fW[j]) !== d)
        refuse("tangent", "the orbit may touch the section without crossing it; choose another section");
      const rho = fW.map((f) => div(f, fW[j]));
      const cj = sub(v, pt(set.c[j]));
      const z = set.c.map((ci, i) => i === j ? v : add(pt(ci), mul(cj, rho[i])));
      const Bj = set.B[j];
      const M = set.B.map((row, i) => row.map((b, k) => i === j ? [0, 0] : sub(pt(b), scale(rho[i], Bj[k]))));
      const Mr = mvec(M, set.r);
      const X = z.map((x, i) => i === j ? v : add(x, Mr[i]));
      const time = add(t, div(sub(v, set.X[j]), fW[j]));
      const AD = mmul(over.A, D);
      const Dn = AD.map((row, i) => row.map((a, k) => i === j ? [0, 0] : sub(a, mul(rho[i], AD[j][k]))));
      return { set: this.#reframe(z, M, set.r, X), D: Dn, t: time };
    }
    refuse("no-return", `no return to the section within ${opts.maxSteps} steps`);
  }
  #returns(sec, X0, opts) {
    let cur = { set: this.#setOf(X0), D: ivM(identity(this.n)), t: pt(0) };
    for (let k = 0;k < opts.returns; k++)
      cur = this.#toSection(cur.set, cur.D, cur.t, sec, opts);
    const keep = this.variables.map((_, i) => i).filter((i) => i !== sec.j);
    return {
      point: keep.map((i) => cur.set.X[i]),
      derivative: keep.map((i) => keep.map((k) => cur.D[i][k])),
      time: cur.t
    };
  }
  returnMap(section, start, options = {}) {
    const opts = { order: 12, maxStep: 0.25, maxSteps: 20000, returns: 1, ...options };
    const sec = this.#section(section);
    const out = this.#returns(sec, this.#onSection(sec, start), opts);
    return {
      variables: sec.names,
      point: out.point.map(toRI),
      time: toRI(out.time),
      derivative: out.derivative.map((row) => row.map(toRI))
    };
  }
  periodicOrbit(section, guess, options = {}) {
    const opts = { order: 12, maxStep: 0.25, maxSteps: 20000, returns: 1, ...options };
    const sec = this.#section(section);
    const m = sec.names.length;
    const list = Array.isArray(guess) ? guess : sec.names.map((v) => guess?.[v]);
    if (list.length !== m || list.some((x) => x === undefined))
      refuse("bad-point", `the guess needs a value for each of ${sec.names.join(", ")}`);
    let x = list.map((g) => typeof g === "number" ? g : mid(ofExact(g)));
    const call = (X) => {
      const full = X.slice();
      full.splice(sec.j, 0, sec.v);
      return this.#returns(sec, full, opts);
    };
    const failed = (reason) => ({ proven: false, variables: sec.names, point: x, reason });
    let thin;
    try {
      for (let it = 0;it < 30; it++) {
        thin = call(x.map(pt));
        const g = thin.point.map((p, i) => mid(p) - x[i]);
        if (Math.max(...g.map(Math.abs)) < 0.0000000000001 * (1 + Math.max(...x.map(Math.abs))))
          break;
        const J = thin.derivative.map((row, i) => row.map((a, k) => mid(a) - (i === k ? 1 : 0)));
        const dx = solveFloat(J, g);
        if (!dx)
          return failed("the return map's derivative minus the identity could not be inverted");
        x = x.map((xi, i) => xi - dx[i]);
        if (!x.every(Number.isFinite))
          return failed("Newton's method on the return map did not settle");
        thin = null;
      }
      if (!thin)
        return failed("Newton's method on the return map did not settle");
    } catch (e) {
      return failed(e.message);
    }
    const scaleOf = 1 + Math.max(...x.map(Math.abs));
    const radii = options.radius !== undefined ? [toQ(options.radius).toNumber()] : [0.000000001 * scaleOf, 0.0000001 * scaleOf, 0.00000000001 * scaleOf];
    for (const w of radii) {
      let wide;
      try {
        wide = call(x.map((xi) => [xi - w, xi + w]));
      } catch {
        continue;
      }
      const Cm = inverseFloat(wide.derivative.map((row, i) => row.map((a, k) => mid(a) - (i === k ? 1 : 0))));
      if (!Cm)
        continue;
      const Ci = ivM(Cm);
      const Gx = thin.point.map((p, i) => sub(p, pt(x[i])));
      const DG = wide.derivative.map((row, i) => row.map((a, k) => i === k ? sub(a, pt(1)) : a));
      const E = mmul(Ci, DG).map((row, i) => row.map((a, k) => sub(pt(i === k ? 1 : 0), a)));
      const CG = mvec(Ci, Gx);
      const Ed = mvec(E, x.map(() => [-w, w]));
      const Kb = x.map((xi, i) => add(sub(pt(xi), CG[i]), Ed[i]));
      if (!Kb.every((k, i) => inside(k, [x[i] - w, x[i] + w])))
        continue;
      let fin = wide;
      let box = Kb;
      try {
        fin = call(Kb);
      } catch {
        box = x.map((xi) => [xi - w, xi + w]);
      }
      const ev = eigenvalues(fin.derivative);
      let stability = "undecided";
      if (ev) {
        const mods = ev.map(modulus2);
        if (mods.every((a) => a[1] < 1))
          stability = "attracting";
        else if (mods.every((a) => a[0] > 1))
          stability = "repelling";
        else if (mods.every((a) => a[1] < 1 || a[0] > 1))
          stability = "saddle";
      }
      const full = box.slice();
      full.splice(sec.j, 0, sec.v);
      return {
        proven: true,
        variables: this.variables,
        point: full.map(toRI),
        period: toRI(fin.time),
        returns: opts.returns,
        multipliers: ev ? ev.map(showEigen2) : null,
        stability,
        radius: w
      };
    }
    return failed("a candidate was found but Krawczyk's test did not prove it; the orbit may be close to neutral");
  }
  bifurcations(param, [from, to], region, options = {}) {
    if (!(param in this.params))
      refuse("bad-parameter", `${param} is not a parameter of this flow`);
    const { samples = 24, tol = "1/1000000", maxBoxes = 20000 } = options;
    const a = toQ(from);
    const b = toQ(to);
    const width = toQ(tol);
    const memo = new Map;
    const look = (mu) => {
      const key = mu.toString();
      if (!memo.has(key)) {
        let eq = null;
        try {
          eq = this.with({ [param]: mu }).equilibria(region, { maxBoxes });
          if (!eq.complete || eq.some((e) => e.kind === "undecided"))
            eq = null;
        } catch {
          eq = null;
        }
        memo.set(key, eq);
      }
      return memo.get(key);
    };
    const centre = (e) => e.point.map((p) => p.low.add(p.high).toNumber() / 2);
    const pairs = (A, B) => {
      const all = [];
      A.forEach((e, i) => {
        const c = centre(e);
        B.forEach((f, k) => all.push([Math.hypot(...centre(f).map((x, q) => x - c[q])), i, k]));
      });
      all.sort((p, q) => p[0] - q[0]);
      const usedA = new Set;
      const usedB = new Set;
      const out = [];
      for (const [, i, k] of all) {
        if (usedA.has(i) || usedB.has(k))
          continue;
        usedA.add(i);
        usedB.add(k);
        out.push([A[i], B[k]]);
      }
      return out;
    };
    const tag = (e) => `${e.unstableDimension}${e.spiral ? "s" : ""}`;
    const differ = (A, B) => A.length !== B.length || pairs(A, B).some(([p, q]) => p.unstableDimension !== q.unstableDimension);
    const classify = (A, B) => {
      const [small, big] = A.length <= B.length ? [A, B] : [B, A];
      const changed = pairs(small, big).filter(([p, q]) => p.unstableDimension !== q.unstableDimension);
      if (big.length - small.length === 2)
        return changed.length ? "pitchfork" : "saddle-node";
      if (big.length !== small.length)
        return "equilibria appear";
      if (changed.length && changed.every(([p, q]) => p.spiral && q.spiral && Math.abs(p.unstableDimension - q.unstableDimension) === 2))
        return "Hopf";
      if (changed.length === 2 && changed.every(([p, q]) => Math.abs(p.unstableDimension - q.unstableDimension) === 1))
        return "transcritical";
      return "stability change";
    };
    const found = [];
    const narrow = (lo, hi, A, B) => {
      if (hi.subtract(lo).compareTo(width) <= 0)
        return found.push({ lo, hi, A, B });
      const mid = lo.add(hi).divide(toQ(2));
      const Mq = look(mid);
      if (!Mq)
        return found.push({ lo, hi, A, B, stalled: true });
      const first = differ(A, Mq);
      const second = differ(Mq, B);
      if (first)
        narrow(lo, mid, A, Mq);
      if (second)
        narrow(mid, hi, Mq, B);
    };
    let prev = null;
    for (let i = 0;i <= samples; i++) {
      const mu = a.add(b.subtract(a).multiply(toQ(BigInt(1000 * i + (i === 0 ? 0 : i === samples ? 0 : 137)))).divide(toQ(BigInt(1000 * samples))));
      const eq = look(mu);
      if (!eq)
        continue;
      if (prev && differ(prev.eq, eq))
        narrow(prev.mu, mu, prev.eq, eq);
      prev = { mu, eq };
    }
    return found.map(({ lo, hi, A, B, stalled }) => ({
      parameter: [lo, hi],
      kind: classify(A, B),
      before: A.map((e) => e.kind),
      after: B.map((e) => e.kind),
      stalled: Boolean(stalled),
      tags: [A.map(tag).join(","), B.map(tag).join(",")]
    }));
  }
}
var flow = (field, options) => new Flow(field, options);
var lorenz = (s = 10, r = 28, b = "8/3") => new Flow(["s*(y - x)", "x*(r - z) - y", "x*y - b*z"], { variables: ["x", "y", "z"], params: { s, r, b }, name: "Lorenz" });
var rossler = (a = "0.2", b = "0.2", c = "5.7") => new Flow(["-y - z", "x + a*y", "b + z*(x - c)"], { variables: ["x", "y", "z"], params: { a, b, c }, name: "Rössler" });
var vanDerPol = (mu = 1) => new Flow(["y", "mu*(1 - x^2)*y - x"], { variables: ["x", "y"], params: { mu }, name: "Van der Pol" });
var pendulum = (damping = 0) => new Flow(["y", "-sin(x) - c*y"], { variables: ["x", "y"], params: { c: damping }, name: "pendulum" });
// ../shelf/chaos/src/dynamics.js
var asMap = (m) => m instanceof IteratedMap ? m : refuse("bad-map", "give a map made by map(), logistic(), tent() or quadratic()");
var out = (b) => b.toRationalInterval();
function lyapunov(m, x0, { steps = 200, transient = 0, digits = 10 } = {}) {
  asMap(m);
  const total = steps + transient;
  const { terms, bits } = m.enclosedOrbit(x0, total, { digits: digits + 4 });
  const logBits = Math.ceil(digits * 3.33) + 48;
  let sum = new Box(ZERO);
  let run = new Box(ONE);
  for (let i = transient;i < total; i++) {
    run = run.mul(boxValue(m.derivativeTree, { [m.variable]: Box.of(terms[i]) }, bits).abs());
    if ((i - transient) % 8 === 7 || i === total - 1) {
      sum = sum.add(logAbs(run, logBits)).round(logBits);
      run = new Box(ONE);
    }
  }
  const value = out(new Box(sum.lo.divide(Q(steps)), sum.hi.divide(Q(steps))));
  let x = toQ(x0 instanceof RationalInterval ? x0.low : x0).toNumber();
  let fsum = 0;
  for (let i = 0;i < total; i++) {
    if (i >= transient)
      fsum += Math.log(Math.abs(m._dfloat({ [m.variable]: x })));
    x = m.float(x);
  }
  return { value, steps, transient, bits, kind: "certified finite-time average", float: fsum / steps };
}
function sensitivity(m, x0, delta, { steps = 60, threshold = "1/10", digits = 12 } = {}) {
  asMap(m);
  const a = m.enclosedOrbit(x0, steps, { digits: digits + 6 }).terms;
  const b = m.enclosedOrbit(toQ(x0).add(toQ(delta)), steps, { digits: digits + 6 }).terms;
  const limit = toQ(threshold);
  let reaches = null;
  const rows = a.map((t, n) => {
    const sep = Box.of(b[n]).sub(Box.of(t)).abs();
    if (reaches === null && sep.lo.compareTo(limit) > 0)
      reaches = n;
    return { n, separation: out(sep) };
  });
  const upTo = reaches ?? steps;
  const d0 = toQ(delta).abs().toNumber();
  const dn = rows[upTo].separation.low.add(rows[upTo].separation.high).divide(Q(2)).toNumber();
  const rate = upTo > 0 && dn > 0 ? Math.log(dn / d0) / upTo : null;
  return { rows, reaches, rate, factor: rate === null ? null : Math.exp(rate) };
}
function bifurcationDiagram(family, { parameter, range, count = 200, start = 0.5, transient = 400, keep = 64 }) {
  asMap(family);
  const f = compileFloat3(family.family);
  const others = Object.fromEntries(Object.entries(family.params).filter(([k]) => k !== parameter).map(([k, v]) => [k, v.toNumber()]));
  const [a, b] = range.map((x) => typeof x === "number" ? x : toQ(x).toNumber());
  const columns = [];
  for (let i = 0;i < count; i++) {
    const value = count === 1 ? a : a + (b - a) * i / (count - 1);
    const env = { ...others, [parameter]: value, [family.variable]: start };
    for (let k = 0;k < transient; k++)
      env[family.variable] = f(env);
    const seen = new Set;
    for (let k = 0;k < keep; k++) {
      env[family.variable] = f(env);
      seen.add(Math.round(env[family.variable] * 1e6) / 1e6);
    }
    columns.push({ parameter: value, points: [...seen].sort((p, q) => p - q) });
  }
  return { kind: "estimated", parameter, columns };
}
function jets(family, parameter) {
  const x = family.variable;
  let tree = family.family;
  for (const [k, v] of Object.entries(family.params))
    if (k !== parameter)
      tree = substitute(tree, k, { type: "num", value: v });
  const d = (t, name) => simplify3(derivative2(t, name));
  const fx = d(tree, x);
  const trees = { f: tree, fx, fr: d(tree, parameter), fxx: d(fx, x), fxr: d(fx, parameter) };
  const floats = Object.fromEntries(Object.entries(trees).map(([k, t]) => [k, compileFloat3(t)]));
  return { trees, floats, x };
}
function compose(n, evalOne, x0, ops) {
  let g = x0;
  let gx = ops.one;
  let gr = ops.zero;
  let gxx = ops.zero;
  let gxr = ops.zero;
  for (let i = 0;i < n; i++) {
    const v = evalOne(g);
    const nxx = ops.add(ops.mul(v.fxx, ops.mul(gx, gx)), ops.mul(v.fx, gxx));
    const nxr = ops.add(ops.add(ops.mul(v.fxx, ops.mul(gx, gr)), ops.mul(v.fxr, gx)), ops.mul(v.fx, gxr));
    const nr = ops.add(ops.mul(v.fx, gr), v.fr);
    const nx = ops.mul(v.fx, gx);
    g = v.f;
    gx = nx;
    gr = nr;
    gxx = nxx;
    gxr = nxr;
  }
  return { g, gx, gr, gxx, gxr };
}
var FLOAT_OPS = { one: 1, zero: 0, add: (a, b) => a + b, mul: (a, b) => a * b };
var boxOps = (bits) => ({ one: new Box(ONE), zero: new Box(ZERO), add: (a, b) => a.add(b).round(bits), mul: (a, b) => a.mul(b).round(bits) });
var fromDouble = (x) => {
  if (!Number.isFinite(x))
    refuse("no-convergence", "the search left the range of doubles");
  let d = 1n;
  let y = x;
  while (!Number.isInteger(y)) {
    y *= 2;
    d *= 2n;
  }
  return new Rational(BigInt(y), d);
};
function bifurcationPoint(family, { parameter, period = 1, multiplier = -1, near, digits = 20 }) {
  asMap(family);
  const { trees, floats, x } = jets(family, parameter);
  const s = Number(multiplier);
  if (s !== 1 && s !== -1)
    refuse("bad-multiplier", "the multiplier at a bifurcation is 1 or -1");
  const [r0, x0] = near.map((v) => typeof v === "number" ? v : toQ(v).toNumber());
  const fl = (r) => (g) => {
    const env = { [x]: g, [parameter]: r };
    return { f: floats.f(env), fx: floats.fx(env), fr: floats.fr(env), fxx: floats.fxx(env), fxr: floats.fxr(env) };
  };
  let X = x0;
  let R = r0;
  let J = null;
  for (let it = 0;it < 60; it++) {
    const c = compose(period, fl(R), X, FLOAT_OPS);
    const F1 = c.g - X;
    const F2 = c.gx - s;
    J = [[c.gx - 1, c.gr], [c.gxx, c.gxr]];
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    if (!Number.isFinite(det) || det === 0)
      refuse("no-convergence", "the search met a singular step; start nearer the bifurcation");
    const dx = (F1 * J[1][1] - F2 * J[0][1]) / det;
    const dr = (J[0][0] * F2 - J[1][0] * F1) / det;
    X -= dx;
    R -= dr;
    if (Math.abs(dx) + Math.abs(dr) < 0.000000000000001 * (1 + Math.abs(X) + Math.abs(R)))
      break;
    if (it === 59)
      refuse("no-convergence", "Newton's method did not settle; start nearer the bifurcation");
  }
  const bits = Math.ceil(digits * 3.33) + 48 + 8 * period;
  const ops = boxOps(bits);
  const bx = (r) => (g) => {
    const env = { [x]: g, [parameter]: r };
    return Object.fromEntries(Object.entries(trees).map(([k, t]) => [k, boxValue(t, env, bits)]));
  };
  const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
  const C = [[J[1][1] / det, -J[0][1] / det], [-J[1][0] / det, J[0][0] / det]].map((row) => row.map(fromDouble));
  let mx = fromDouble(X);
  let mr = fromDouble(R);
  let rad = Q(1, 1n << 20n);
  let proven = null;
  for (let round = 0;round < 60; round++) {
    const pm = compose(period, bx(new Box(mr)), new Box(mx), ops);
    const Fm = [pm.g.sub(new Box(mx)), pm.gx.sub(new Box(Q(s)))];
    const BX = new Box(mx.subtract(rad), mx.add(rad));
    const BR = new Box(mr.subtract(rad), mr.add(rad));
    const pb = compose(period, bx(BR), BX, ops);
    const JB = [[pb.gx.sub(new Box(ONE)), pb.gr], [pb.gxx, pb.gxr]];
    const cb = (q) => new Box(q);
    const jm = JB.map((row) => row.map((e) => e.mid));
    const dm = jm[0][0].multiply(jm[1][1]).subtract(jm[0][1].multiply(jm[1][0]));
    if (proven && dm.numerator !== 0n) {
      const short = (q) => new Box(q).round(96).lo;
      C[0][0] = short(jm[1][1].divide(dm));
      C[0][1] = short(jm[0][1].divide(dm).negate());
      C[1][0] = short(jm[1][0].divide(dm).negate());
      C[1][1] = short(jm[0][0].divide(dm));
    }
    const M = [0, 1].map((i) => [0, 1].map((j) => new Box(i === j ? ONE : ZERO).sub(cb(C[i][0]).mul(JB[0][j]).add(cb(C[i][1]).mul(JB[1][j])))));
    const sym = new Box(rad.negate(), rad);
    const K = [0, 1].map((i) => {
      const centre = new Box(i === 0 ? mx : mr).sub(cb(C[i][0]).mul(Fm[0]).add(cb(C[i][1]).mul(Fm[1])));
      return centre.add(M[i][0].mul(sym)).add(M[i][1].mul(sym)).round(bits);
    });
    if (K[0].inside(BX) && K[1].inside(BR)) {
      proven = K;
      const want = Q(1).divide(Q(10).pow(digits));
      if (K[1].width.compareTo(want) <= 0 || round > 40)
        break;
      mx = K[0].mid;
      mr = K[1].mid;
      const w = K[0].width.compareTo(K[1].width) > 0 ? K[0].width : K[1].width;
      rad = w.multiply(Q(11, 20));
      continue;
    }
    if (proven)
      break;
    const small = Q(1, 1024);
    if (K[0].mid.subtract(mx).abs().compareTo(small) < 0 && K[1].mid.subtract(mr).abs().compareTo(small) < 0) {
      mx = K[0].mid;
      mr = K[1].mid;
    }
    rad = rad.divide(Q(16));
    if (rad.compareTo(Q(1, 1n << 200n)) < 0)
      break;
  }
  if (!proven)
    refuse("not-proven", "a solution was found numerically but could not be proven; the bifurcation may be degenerate here");
  return {
    parameter: out(proven[1]),
    point: out(proven[0]),
    period,
    multiplier: s,
    kind: s === -1 ? "period doubling" : "tangent (a cycle is born)"
  };
}
function superstable(family, { parameter, period, range, critical, digits = 20 }) {
  asMap(family);
  let tree = family.family;
  for (const [k, v] of Object.entries(family.params))
    if (k !== parameter)
      tree = substitute(tree, k, { type: "num", value: v });
  const c = critical === undefined ? family.with({ [parameter]: range[0] }).criticalPoints([-1e6, 1e6])[0] : toQ(critical);
  if (!(c instanceof Rational))
    refuse("no-critical-point", "give the critical point as { critical }");
  const start = { type: "num", value: c };
  const closes = (n) => {
    let comp = start;
    for (let i = 0;i < n; i++)
      comp = substitute(tree, family.variable, comp);
    return { type: "op", op: "-", args: [comp, start] };
  };
  const found = zeros4(format2(closes(period)), range.map(toQ), { variable: parameter, tolerance: 10 ** -Math.min(digits, 30) }).exact();
  const bits = Math.ceil(digits * 3.33) + 64;
  const keep = [];
  for (const z of found) {
    const r = new Box(z.lo, z.hi);
    let lower = false;
    for (let d = 1;d < period; d++) {
      if (period % d)
        continue;
      const v = boxValue(closes(d), { [parameter]: r }, bits);
      if (v.containsZero())
        lower = true;
    }
    if (!lower)
      keep.push(new RationalInterval(z.lo, z.hi));
  }
  return keep;
}
function periodDoubling(family, { parameter, levels = 4, start, digits = 16 }) {
  asMap(family);
  const points = [];
  const { floats, x } = jets(family, parameter);
  let here = null;
  let gap = null;
  for (let k = 0;k < levels; k++) {
    const period = 2 ** k;
    const guess = k === 0 ? start : settle(floats, x, parameter, here, period, gap);
    let found;
    try {
      found = bifurcationPoint(family, { parameter, period, multiplier: -1, near: guess, digits });
    } catch (e) {
      if (e instanceof RangeError)
        refuse("budget", `the doubling of the period-${period} cycle needs numbers larger than this JavaScript engine can hold; levels up to ${k} were found (ask for levels: ${k})`);
      throw e;
    }
    points.push(found);
    const r = found.parameter.low.toNumber();
    gap = here === null ? null : r - here;
    here = r;
  }
  const ratios = [];
  for (let k = 2;k < points.length; k++) {
    const a = Box.of(points[k - 1].parameter).sub(Box.of(points[k - 2].parameter));
    const b = Box.of(points[k].parameter).sub(Box.of(points[k - 1].parameter));
    ratios.push(out(a.div(b)));
  }
  return { points, parameters: points.map((p) => p.parameter), ratios, feigenbaum: "4.669201609102990…", kind: "parameters and ratios certified; the limit of the ratios is not proven here" };
}
function settle(floats, x, parameter, here, period, gap) {
  const step = gap === null ? 0.002 * Math.max(1, Math.abs(here)) : Math.abs(gap) / 4.669 / 100;
  const dir = gap === null ? 1 : Math.sign(gap);
  let xx = 0.5;
  let last = null;
  for (let i = 1;i <= 3000; i++) {
    const r = here + dir * step * i;
    for (let k = 0;k < 4000; k++)
      xx = floats.f({ [x]: xx, [parameter]: r });
    let m = 1;
    let y = xx;
    for (let k = 0;k < period; k++) {
      m *= floats.fx({ [x]: y, [parameter]: r });
      y = floats.f({ [x]: y, [parameter]: r });
    }
    if (!Number.isFinite(m))
      break;
    const closed = Math.abs(y - xx) < 0.0000001;
    if (closed && Math.abs(m) < 1) {
      last = [r, xx];
      if (m < -0.9)
        return last;
    } else if (last)
      return last;
  }
  return last ?? refuse("no-convergence", "could not follow the cycle to its next doubling; give fewer levels");
}
function periodicWindow(family, { parameter, period, near, digits = 16 }) {
  asMap(family);
  const born = bifurcationPoint(family, { parameter, period, multiplier: 1, near, digits });
  const doubles = bifurcationPoint(family, { parameter, period, multiplier: -1, near, digits });
  const lo = born.parameter.low.compareTo(doubles.parameter.low) < 0 ? born.parameter.low : doubles.parameter.low;
  const hi = born.parameter.high.compareTo(doubles.parameter.high) > 0 ? born.parameter.high : doubles.parameter.high;
  let middle = [];
  try {
    middle = superstable(family, { parameter, period, range: [lo, hi], digits });
  } catch {
    middle = [];
  }
  return { period, born: born.parameter, doubles: doubles.parameter, superstable: middle[0] ?? null, width: out(Box.of(doubles.parameter).sub(Box.of(born.parameter)).abs()) };
}
function itinerary(m, x0, n, { critical } = {}) {
  asMap(m);
  const c = critical === undefined ? m.criticalPoints([-1e6, 1e6])[0] : toQ(critical);
  if (!(c instanceof Rational))
    refuse("no-critical-point", "give the turning point as { critical }");
  const symbols = [];
  let x = toQ(x0);
  let exact = true;
  let digits = 20;
  for (let i = 0;i < n; i++) {
    if (exact) {
      const s = x.compareTo(c);
      symbols.push(s < 0 ? "L" : s > 0 ? "R" : "C");
      const next = exactValue(m.tree, { [m.variable]: x });
      if (next === null || next.denominator.toString(2).length > 4000)
        exact = false;
      else
        x = next;
      continue;
    }
    for (;; ) {
      const t = Box.of(m.enclosedOrbit(x0, i, { digits }).terms[i]);
      if (t.hi.compareTo(c) < 0)
        symbols.push("L");
      else if (t.lo.compareTo(c) > 0)
        symbols.push("R");
      else if (digits < 2000) {
        digits *= 2;
        continue;
      } else
        symbols.push("?");
      break;
    }
  }
  return symbols.join("");
}
function kneading(m, n, { critical } = {}) {
  asMap(m);
  const c = critical === undefined ? m.criticalPoints([-1e6, 1e6])[0] : toQ(critical);
  if (!(c instanceof Rational))
    refuse("no-critical-point", "give the turning point as { critical }");
  return itinerary(m, m.at(c), n, { critical: c });
}
var split = (n) => {
  if (!Number.isInteger(n) || n < 1)
    refuse("bad-period", "periods are positive whole numbers");
  let k = 0;
  let m = n;
  while (m % 2 === 0) {
    m /= 2;
    k++;
  }
  return { odd: m, two: k };
};
var sharkovskii = {
  compare(a, b) {
    const A = split(a);
    const B = split(b);
    if (a === b)
      return 0;
    const pa = A.odd === 1;
    const pb = B.odd === 1;
    if (pa && pb)
      return B.two - A.two;
    if (pa)
      return 1;
    if (pb)
      return -1;
    if (A.two !== B.two)
      return A.two - B.two;
    return A.odd - B.odd;
  },
  forces(a, b) {
    return sharkovskii.compare(a, b) <= 0;
  },
  forced(n, limit = 32) {
    return sharkovskii.order(limit).filter((k) => sharkovskii.forces(n, k));
  },
  order(limit = 16) {
    return Array.from({ length: limit }, (_, i) => i + 1).sort(sharkovskii.compare);
  }
};
// ../shelf/chaos/src/density.js
var HALF = Q(1, 2);
var soft = (f) => {
  try {
    return f();
  } catch (e) {
    if (e?.name === "ChaosError" || e?.name === "AnalyticError" || e instanceof RangeError)
      return null;
    throw e;
  }
};
var scaleBox = (b, q) => q.numerator >= 0n ? new Box(b.lo.multiply(q), b.hi.multiply(q)) : new Box(b.hi.multiply(q), b.lo.multiply(q));
function resolveAbs(t, name, at) {
  if (t.type === "call" && t.name === "abs") {
    const inner = resolveAbs(t.args[0], name, at);
    const v = exactValue(inner, { [name]: at });
    if (v === null || v.numerator === 0n)
      refuse("unsupported", "the sign inside an absolute value could not be settled on this piece");
    return v.numerator > 0n ? inner : { type: "op", op: "neg", args: [inner] };
  }
  return t.args ? { ...t, args: t.args.map((a) => resolveAbs(a, name, at)) } : t;
}
function nonnegOn(t, name, cell, bits) {
  const byBox = () => {
    const b = soft(() => boxValue(t, { [name]: cell }, bits));
    return b !== null && b.lo.numerator >= 0n;
  };
  switch (t.type) {
    case "num":
      return t.value.numerator >= 0n;
    case "const":
      return true;
    case "op":
      if (t.op === "*" || t.op === "/")
        return t.args.every((a) => nonnegOn(a, name, cell, bits)) || t.args.every((a) => nonnegOn({ type: "op", op: "neg", args: [a] }, name, cell, bits)) || byBox();
      if (t.op === "+")
        return t.args.every((a) => nonnegOn(a, name, cell, bits)) || byBox();
      if (t.op === "^" && t.args[1].type === "num" && t.args[1].value.denominator === 1n && t.args[1].value.numerator % 2n === 0n)
        return true;
      if (t.op === "neg") {
        const a = t.args[0];
        if (a.type === "num")
          return a.value.numerator <= 0n;
        if (a.type === "op" && a.op === "neg")
          return nonnegOn(a.args[0], name, cell, bits);
        return byBox();
      }
      return byBox();
    case "call":
      if (t.name === "sqrt" || t.name === "abs" || t.name === "exp")
        return true;
      return byBox();
  }
  return byBox();
}
var samePolynomial = (m, coeffs) => {
  const p = m.polynomial;
  if (!p)
    return false;
  const q = P.trim(p);
  return q.length === coeffs.length && q.every((c, i) => c.equals(coeffs[i]));
};
var TENT = tent(2);
var renamed = (m) => m.variable === "x" ? m.tree : substitute(m.tree, m.variable, { type: "var", name: "x" });
var sameTree = (m, ref) => format2(simplify3(renamed(m))) === format2(simplify3(ref.tree));
var KNOWN = [
  {
    test: (m) => samePolynomial(m, [ZERO, Q(4), Q(-4)]),
    distribution: "2/pi*asin(sqrt(x))",
    density: "1/(pi*sqrt(x*(1 - x)))",
    interval: [ZERO, ONE],
    exponent: "log(2)",
    reason: "x = sin(pi*θ/2)^2 turns the map into the tent map θ → 1 − |1 − 2θ|, which keeps length; the image of length under that change of variable has this distribution"
  },
  {
    test: (m) => sameTree(m, TENT),
    distribution: "x",
    density: "1",
    critical: Q(1, 2),
    interval: [ZERO, ONE],
    exponent: "log(2)",
    reason: "each interval has two preimages of half its length, so length is kept"
  },
  {
    test: (m) => samePolynomial(m, [Q(-2), ZERO, ONE]),
    distribution: "1/2 + asin(x/2)/pi",
    density: "1/(pi*sqrt(4 - x^2))",
    interval: [Q(-2), Q(2)],
    exponent: "log(2)",
    reason: "x = 2cos(pi*θ) turns the map into angle doubling, which keeps length"
  }
];
function invariantDensity(m) {
  if (!(m instanceof IteratedMap))
    refuse("bad-map", "give a map made by map(), logistic(), tent() or quadratic()");
  const k = KNOWN.find((e) => e.test(m));
  if (!k)
    refuse("unknown-density", "no closed form for the invariant density of this map is known here; pass { distribution, interval } to lyapunovExponent yourself");
  return { density: k.density, distribution: k.distribution, interval: k.interval, exponent: k.exponent, reason: k.reason };
}
function lyapunovExponent(m, { distribution, interval, digits = 5, checks = 5, maxCells = 20000 } = {}) {
  if (!(m instanceof IteratedMap))
    refuse("bad-map", "give a map made by map(), logistic(), tent() or quadratic()");
  let known = null;
  const x = m.variable;
  let critical = m.critical;
  if (distribution === undefined) {
    known = invariantDensity(m);
    distribution = x === "x" ? known.distribution : substitute(parse3(known.distribution), "x", { type: "var", name: x });
    interval = known.interval;
    critical = critical ?? KNOWN.find((e) => e.test(m)).critical ?? null;
  }
  if (!interval)
    refuse("bad-argument", "give the interval [a, b] that carries the measure");
  const [a, b] = interval.map(toQ);
  if (a.compareTo(b) >= 0)
    refuse("bad-argument", "the interval needs a < b");
  const bits = Math.ceil(digits * 3.33) + 56;
  const F = typeof distribution === "string" ? parse3(distribution) : distribution;
  const F1 = simplify3(derivative2(F, x));
  const F2 = simplify3(derivative2(F1, x));
  const Fmemo = new Map;
  const Fat = (q) => {
    const key = q.toString();
    let v = Fmemo.get(key);
    if (v === undefined)
      Fmemo.set(key, v = boxValue(F, { [x]: new Box(q) }, bits).round(bits));
    return v;
  };
  const [Fa, Fb] = [Fat(a), Fat(b)];
  const tiny = Q(1, 10 ** 9);
  if (Fa.mag.compareTo(tiny) > 0 || Fb.sub(new Box(ONE)).mag.compareTo(tiny) > 0)
    refuse("bad-distribution", `the distribution must run from 0 at ${a} to 1 at ${b}; it runs from about ${Fa.mid.toNumber()} to ${Fb.mid.toNumber()}`);
  const corners = critical !== null && /abs\(/.test(format2(m.tree)) && critical.compareTo(a) > 0 && critical.compareTo(b) < 0 ? [critical] : [];
  const edges = [a, ...corners, b];
  const pieces = [];
  const criticalPoints = [];
  for (let i = 0;i + 1 < edges.length; i++) {
    const [l, r] = [edges[i], edges[i + 1]];
    const tree = corners.length ? simplify3(resolveAbs(m.tree, x, l.add(r).multiply(HALF))) : m.tree;
    const d1 = simplify3(derivative2(tree, x));
    const d2 = simplify3(derivative2(d1, x));
    const d3 = simplify3(derivative2(d2, x));
    const g1 = { type: "op", op: "/", args: [d2, d1] };
    const g2 = { type: "op", op: "/", args: [{ type: "op", op: "-", args: [{ type: "op", op: "*", args: [d3, d1] }, { type: "op", op: "^", args: [d2, { type: "num", value: Q(2) }] }] }, { type: "op", op: "^", args: [d1, { type: "num", value: Q(2) }] }] };
    const cuts = [];
    if (d1.type !== "num") {
      for (const z of zeros4(format2(d1), [l, r], { variable: x }).exact()) {
        if (z.kind === "everywhere")
          refuse("degenerate", "the map is constant on an interval");
        if (z.kind !== "exact")
          refuse("unsupported", `a critical point near ${z.lo.toNumber()} is not a rational number; the bound at a critical point needs its exact position`);
        cuts.push(z.at);
        criticalPoints.push(z.at);
      }
    } else if (d1.value.numerator === 0n)
      refuse("degenerate", "the map is constant on an interval");
    pieces.push({ l, r, d1, d2, g1, g2, cuts: cuts.sort((p, q) => p.compareTo(q)) });
  }
  const share = (cell) => {
    const { l, r, piece, at } = cell;
    const h = r.subtract(l);
    const dF = Fat(r).sub(Fat(l));
    const box = new Box(l, r);
    if (at !== null) {
      const second = soft(() => boxValue(piece.d2, { [x]: box }, bits));
      const rho = soft(() => boxValue(F1, { [x]: box }, bits));
      if (!second || !rho || second.containsZero() || rho.lo.numerator < 0n || h.compareTo(ONE) > 0)
        return null;
      const J = scaleBox(logAbs(new Box(h), bits).sub(new Box(ONE)), h);
      return logAbs(second, bits).mul(dF).add(new Box(rho.hi.multiply(J.lo), rho.lo.multiply(J.hi))).round(bits);
    }
    if (!nonnegOn(F1, x, box, bits))
      return null;
    const mid = l.add(r).multiply(HALF);
    const pm = { [x]: new Box(mid) };
    const d1m = soft(() => boxValue(piece.d1, pm, bits));
    const curve = soft(() => boxValue(piece.g2, { [x]: box }, bits));
    if (!d1m || d1m.containsZero())
      return null;
    if (!curve) {
      const d1box = soft(() => boxValue(piece.d1, { [x]: box }, bits));
      return d1box && !d1box.containsZero() ? logAbs(d1box, bits).mul(dF).round(bits) : null;
    }
    const gm = logAbs(d1m, bits);
    const slope = boxValue(piece.g1, pm, bits);
    const trap = scaleBox(Fat(l).add(Fat(r)), h.multiply(HALF));
    const midRule = scaleBox(Fat(mid), h);
    const bend = soft(() => boxValue(F2, { [x]: box }, bits));
    let intF;
    if (bend && (bend.lo.numerator >= 0n || bend.hi.numerator <= 0n))
      intF = new Box(trap.lo.compareTo(midRule.lo) < 0 ? trap.lo : midRule.lo, trap.hi.compareTo(midRule.hi) > 0 ? trap.hi : midRule.hi);
    else
      intF = new Box(Fat(l).lo.multiply(h), Fat(r).hi.multiply(h));
    const M1 = trap.sub(intF);
    const quad = scaleBox(curve, HALF).mul(new Box(ZERO, h.multiply(h).multiply(Q(1, 4)))).mul(dF);
    return gm.mul(dF).add(slope.mul(M1)).add(quad).round(bits);
  };
  let cells = [];
  for (const piece of pieces) {
    const marks = [piece.l, ...piece.cuts, piece.r].filter((q, i, arr) => i === 0 || !q.equals(arr[i - 1]));
    for (let i = 0;i + 1 < marks.length; i++) {
      const [l, r] = [marks[i], marks[i + 1]];
      const isCut = (q) => piece.cuts.some((c) => c.equals(q));
      const n = 8;
      for (let k = 0;k < n; k++) {
        const cl = l.add(r.subtract(l).multiply(Q(k, n)));
        const cr = l.add(r.subtract(l).multiply(Q(k + 1, n)));
        cells.push({ l: cl, r: cr, piece, at: k === 0 && isCut(l) ? l : k === n - 1 && isCut(r) ? r : null });
      }
    }
  }
  const split = (c) => {
    const mid = c.l.add(c.r).multiply(HALF);
    return [
      { l: c.l, r: mid, piece: c.piece, at: c.at !== null && c.at.equals(c.l) ? c.at : null },
      { l: mid, r: c.r, piece: c.piece, at: c.at !== null && c.at.equals(c.r) ? c.at : null }
    ];
  };
  const weigh = (c) => {
    c.value = share(c);
    c.depth = c.depth ?? 0;
    return c;
  };
  cells = cells.map(weigh);
  const tol = Q(1, 10 ** digits);
  let total = null;
  let stuck = null;
  for (let round = 0;round < 60; round++) {
    const open = cells.filter((c) => c.value === null);
    const widths = cells.map((c) => c.value === null ? null : c.value.width);
    const sum = widths.reduce((s, w) => w === null ? s : s.add(w), ZERO);
    if (!open.length && sum.compareTo(tol) <= 0)
      break;
    if (cells.length >= maxCells)
      break;
    const bar = sum.divide(Q(2 * cells.length));
    const next = [];
    for (const c of cells) {
      const needs = c.value === null || c.value.width.compareTo(bar) > 0;
      if (!needs)
        next.push(c);
      else if (c.depth >= 60) {
        stuck = c;
        next.push(c);
      } else
        for (const half of split(c))
          next.push(weigh({ ...half, depth: c.depth + 1 }));
    }
    cells = next;
    if (stuck)
      break;
  }
  const failed = cells.find((c) => c.value === null);
  if (failed)
    refuse("no-enclosure", `log|f′| could not be integrated near ${x} = ${failed.l.toNumber()}: the derivative of the map or of the distribution has no enclosure there`);
  total = cells.reduce((s, c) => s.add(c.value), new Box(ZERO)).round(bits);
  const fx = (q) => m.float(q.toNumber());
  const levels = [];
  for (let i = 1;i <= checks; i++) {
    const y = a.add(b.subtract(a).multiply(Q(2 * i - 1, 2 * checks + 1)));
    const one = soft(() => {
      const roots = zeros4(`${format2(m.tree)} - (${y})`, [a, b], { variable: x }).exact();
      if (roots.some((z) => z.kind === "everywhere"))
        return null;
      const marks = [new Box(a), ...roots.map((z) => z.at ? new Box(z.at) : new Box(z.lo, z.hi)).sort((p, q) => p.lo.compareTo(q.lo)), new Box(b)];
      let measure = new Box(ZERO);
      for (let k = 0;k + 1 < marks.length; k++) {
        const [p, q] = [marks[k], marks[k + 1]];
        if (p.hi.compareTo(q.lo) >= 0)
          continue;
        if (fx(p.hi.add(q.lo).multiply(HALF)) <= y.toNumber())
          measure = measure.add(boxValue(F, { [x]: q }, bits).sub(boxValue(F, { [x]: p }, bits)));
      }
      const want = Fat(y);
      const holds = measure.lo.compareTo(want.hi) <= 0 && want.lo.compareTo(measure.hi) <= 0 && measure.width.compareTo(Q(1, 1000)) < 0;
      return { y, measure: measure.toRationalInterval(), distribution: want.toRationalInterval(), holds };
    });
    if (one)
      levels.push(one);
  }
  const holds = levels.length > 0 && levels.every((c) => c.holds);
  if (levels.length && !holds)
    refuse("not-invariant", `the measure is not invariant under the map: at level ${levels.find((c) => !c.holds).y} the measure of {f ≤ y} differs from F(y)`);
  return {
    value: total.toRationalInterval(),
    kind: "certified integral of log|f′| against the invariant measure",
    distribution: format2(F),
    density: known ? known.density : format2(F1),
    interval: [a, b],
    criticalPoints,
    cells: cells.length,
    exponent: known ? known.exponent : null,
    invariance: {
      proven: known !== null,
      reason: known ? known.reason : `tested at ${levels.length} levels: the measure of {f ≤ y} from certified preimages agrees with F(y)`,
      checks: levels,
      holds
    },
    note: "this is the exponent of almost every orbit when the measure is ergodic; a finite orbit average (lyapunov) approaches it"
  };
}
// ../shelf/chaos/src/fractals.js
var lt2 = (a, b) => a.compareTo(b) < 0;
var isqrtBig = (n) => {
  if (n < 0n)
    return null;
  if (n < 2n)
    return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n)
    x--;
  while ((x + 1n) * (x + 1n) <= n)
    x++;
  return x;
};
var sqrtUp = (q) => {
  const r = exactSqrt(q);
  if (r)
    return r;
  const scale = 1n << 40n;
  return new Rational(isqrtBig(q.numerator * scale * scale / q.denominator) + 1n, scale);
};
var exactSqrt = (q) => {
  const a = isqrtBig(q.numerator);
  const b = isqrtBig(q.denominator);
  return a !== null && b !== null && a * a === q.numerator && b * b === q.denominator ? new Rational(a, b) : null;
};
var fmt = (q) => q.denominator === 1n ? `${q.numerator}` : `${q.numerator}/${q.denominator}`;
function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

class Affine {
  constructor({ a = 0, b = 0, c = 0, d = 0, e = 0, f = 0 } = {}) {
    this.a = toQ(a);
    this.b = toQ(b);
    this.c = toQ(c);
    this.d = toQ(d);
    this.e = toQ(e);
    this.f = toQ(f);
    Object.freeze(this);
  }
  static similarity(r, { e = 0, f = 0, rotate = 0, reflect = false } = {}) {
    const R = toQ(r);
    const q = (rotate % 4 + 4) % 4;
    const [cs, sn] = [[1, 0], [0, 1], [-1, 0], [0, -1]][q];
    const C = R.multiply(Q(cs));
    const S = R.multiply(Q(sn));
    return reflect ? new Affine({ a: C, b: S, c: S, d: C.negate(), e, f }) : new Affine({ a: C, b: S.negate(), c: S, d: C, e, f });
  }
  apply([x, y]) {
    return [this.a.multiply(x).add(this.b.multiply(y)).add(this.e), this.c.multiply(x).add(this.d.multiply(y)).add(this.f)];
  }
  applyFloat([x, y]) {
    return [this.a.toNumber() * x + this.b.toNumber() * y + this.e.toNumber(), this.c.toNumber() * x + this.d.toNumber() * y + this.f.toNumber()];
  }
  get det() {
    return this.a.multiply(this.d).subtract(this.b.multiply(this.c));
  }
  similarityRatio() {
    const rot = this.a.equals(this.d) && this.b.equals(this.c.negate());
    const ref = this.a.equals(this.d.negate()) && this.b.equals(this.c);
    if (!rot && !ref)
      return null;
    const r2 = this.a.multiply(this.a).add(this.c.multiply(this.c));
    return { r2, r: exactSqrt(r2) };
  }
  lipschitzBound() {
    const s = this.similarityRatio();
    if (s)
      return s.r ?? sqrtUp(s.r2);
    const T = [this.a, this.b, this.c, this.d].reduce((t, x) => t.add(x.multiply(x)), ZERO);
    const D = this.det;
    const disc = T.multiply(T).subtract(Q(4).multiply(D).multiply(D));
    return sqrtUp(T.add(sqrtUp(disc)).divide(Q(2)));
  }
  toString() {
    return `(x, y) → (${fmt(this.a)}x + ${fmt(this.b)}y + ${fmt(this.e)}, ${fmt(this.c)}x + ${fmt(this.d)}y + ${fmt(this.f)})`.replace(/\+ -/g, "− ");
  }
}
var affine = (m) => m instanceof Affine ? m : new Affine(m);

class IFS {
  constructor(maps, { name = "IFS", probabilities = null } = {}) {
    if (!Array.isArray(maps) || maps.length < 1)
      refuse("bad-argument", "an IFS needs at least one map");
    this.maps = Object.freeze(maps.map(affine));
    this.name = name;
    if (probabilities) {
      if (probabilities.length !== maps.length)
        refuse("bad-argument", "one probability for each map");
      const ps = probabilities.map(toQ);
      if (!ps.reduce((s, p) => s.add(p), ZERO).equals(ONE) || ps.some((p) => lt2(p, ZERO)))
        refuse("bad-argument", "the probabilities must be at least 0 and add up to 1");
      this.probabilities = Object.freeze(ps);
    } else
      this.probabilities = Object.freeze(maps.map(() => Q(1, maps.length)));
    Object.freeze(this);
  }
  contraction() {
    const bounds = this.maps.map((m) => m.lipschitzBound());
    return { bounds, contracting: bounds.every((b) => lt2(b, ONE)) };
  }
  step(points) {
    return this.maps.flatMap((m) => points.map((p) => m.apply(p)));
  }
  stage(n, start = null) {
    let pts = (start ?? [this.fixedPoint(0)]).map(([x, y]) => [toQ(x), toQ(y)]);
    if (pts.length * this.maps.length ** n > 2000000)
      refuse("too-large", `stage ${n} has more than 2,000,000 points; use the chaos game`);
    for (let i = 0;i < n; i++)
      pts = this.step(pts);
    return pts;
  }
  fixedPoint(i = 0) {
    const m = this.maps[i];
    const a = ONE.subtract(m.a);
    const d = ONE.subtract(m.d);
    const b = m.b.negate();
    const c = m.c.negate();
    const det = a.multiply(d).subtract(b.multiply(c));
    if (det.equals(ZERO))
      refuse("degenerate", `map ${i} has no single fixed point`);
    return [d.multiply(m.e).subtract(b.multiply(m.f)).divide(det), a.multiply(m.f).subtract(c.multiply(m.e)).divide(det)];
  }
  chaosGame(n = 1e4, { seed = 1, skip = 20 } = {}) {
    const rnd = seeded(seed);
    const cum = [];
    let s = 0;
    for (const p of this.probabilities)
      cum.push(s += p.toNumber());
    let pt = this.fixedPoint(0).map((q) => q.toNumber());
    const out = new Float64Array(2 * n);
    for (let i = 0;i < n + skip; i++) {
      const u = rnd();
      let k = cum.findIndex((c) => u < c);
      if (k < 0)
        k = cum.length - 1;
      pt = this.maps[k].applyFloat(pt);
      if (i >= skip) {
        out[2 * (i - skip)] = pt[0];
        out[2 * (i - skip) + 1] = pt[1];
      }
    }
    return { kind: "estimated", seed, points: out, count: n };
  }
  similarityDimension({ bits = 40 } = {}) {
    const ratios = this.maps.map((m) => m.similarityRatio());
    if (ratios.some((r) => r === null))
      refuse("not-similar", "the similarity dimension needs every map to be a similarity (a rotation or reflection times a scale)");
    return moran(ratios.map((r) => r.r2), { bits, squared: true });
  }
}
function moran(ratios, { bits = 40, squared = false } = {}) {
  const r2 = ratios.map((r) => squared ? toQ(r) : toQ(r).multiply(toQ(r)));
  if (r2.some((q) => !lt2(ZERO, q) || !lt2(q, ONE)))
    refuse("bad-argument", "each ratio must be between 0 and 1");
  const N = r2.length;
  const same = r2.every((q) => q.equals(r2[0]));
  if (same) {
    const inv = ONE.divide(r2[0]);
    const rational = rationalLogRatio(BigInt(N), inv);
    const formula = `log(${N})/log(${fmtSqrt(inv)})`;
    const box = boxValue(parse3(`2*log(${N})/log(${fmt(inv)})`), {}, bits + 16);
    if (rational) {
      const s = rational.multiply(Q(2));
      return Object.freeze({ kind: "exact", value: s, interval: [s, s], formula });
    }
    return Object.freeze({ kind: "certified", value: null, interval: [box.lo, box.hi], formula });
  }
  const g = (s) => {
    let lo = ZERO;
    let hi = ZERO;
    for (const q of r2) {
      const b = boxValue(parse3(`exp(${fmt(s)}/2*log(${fmt(q)}))`), {}, bits + 24);
      lo = lo.add(b.lo);
      hi = hi.add(b.hi);
    }
    return [lo.subtract(ONE), hi.subtract(ONE)];
  };
  let a = ZERO;
  let b = Q(1);
  while (lt2(ZERO, g(b)[0]))
    b = b.multiply(Q(2));
  const eps = new Rational(1n, 1n << BigInt(bits));
  while (lt2(eps, b.subtract(a))) {
    const m = a.add(b).divide(Q(2));
    const [lo, hi] = g(m);
    if (lt2(ZERO, lo))
      a = m;
    else if (lt2(hi, ZERO))
      b = m;
    else {
      return Object.freeze({ kind: "certified", value: null, interval: [a, b], formula: "the s with Σ rᵢ^s = 1" });
    }
  }
  return Object.freeze({ kind: "certified", value: null, interval: [a, b], formula: "the s with Σ rᵢ^s = 1" });
}
var fmtSqrt = (q) => {
  const r = exactSqrt(q);
  return r ? fmt(r) : `sqrt(${fmt(q)})`;
};
function factorBig(n) {
  const out = new Map;
  let m = n;
  for (let p = 2n;p * p <= m; p++) {
    while (m % p === 0n) {
      out.set(p, (out.get(p) ?? 0n) + 1n);
      m /= p;
    }
    if (p > 1000000n)
      return null;
  }
  if (m > 1n)
    out.set(m, (out.get(m) ?? 0n) + 1n);
  return out;
}
function rationalLogRatio(N, x) {
  const fN = factorBig(N);
  const fa = factorBig(x.numerator);
  const fb = factorBig(x.denominator);
  if (!fN || !fa || !fb)
    return null;
  const fx = new Map(fa);
  for (const [p, e] of fb)
    fx.set(p, (fx.get(p) ?? 0n) - e);
  const primes = new Set([...fN.keys(), ...fx.keys()]);
  let t = null;
  for (const p of primes) {
    const eN = fN.get(p) ?? 0n;
    const ex = fx.get(p) ?? 0n;
    if (ex === 0n) {
      if (eN !== 0n)
        return null;
      continue;
    }
    const r = new Rational(eN, ex);
    if (t === null)
      t = r;
    else if (!t.equals(r))
      return null;
  }
  return t;
}
var attractors = Object.freeze({
  sierpinski: () => new IFS([{ a: "1/2", d: "1/2" }, { a: "1/2", d: "1/2", e: "1/2" }, { a: "1/2", d: "1/2", e: "1/4", f: "1/2" }], { name: "Sierpinski triangle" }),
  carpet: () => {
    const maps = [];
    for (let i = 0;i < 3; i++)
      for (let j = 0;j < 3; j++)
        if (i !== 1 || j !== 1)
          maps.push({ a: "1/3", d: "1/3", e: Q(i, 3), f: Q(j, 3) });
    return new IFS(maps, { name: "Sierpinski carpet" });
  },
  vicsek: () => new IFS([[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]].map(([i, j]) => ({ a: "1/3", d: "1/3", e: Q(i, 3), f: Q(j, 3) })), { name: "Vicsek fractal" }),
  cantorDust: () => new IFS([[0, 0], [2, 0], [0, 2], [2, 2]].map(([i, j]) => ({ a: "1/3", d: "1/3", e: Q(i, 3), f: Q(j, 3) })), { name: "Cantor dust" }),
  heighway: () => new IFS([{ a: "1/2", b: "-1/2", c: "1/2", d: "1/2" }, { a: "-1/2", b: "-1/2", c: "1/2", d: "-1/2", e: 1 }], { name: "Heighway dragon" }),
  levyDragon: () => new IFS([{ a: "1/2", b: "-1/2", c: "1/2", d: "1/2" }, { a: "1/2", b: "1/2", c: "-1/2", d: "1/2", e: "1/2", f: "1/2" }], { name: "Lévy C curve" }),
  barnsley: () => new IFS([
    { a: 0, b: 0, c: 0, d: "0.16", e: 0, f: 0 },
    { a: "0.85", b: "0.04", c: "-0.04", d: "0.85", e: 0, f: "1.6" },
    { a: "0.2", b: "-0.26", c: "0.23", d: "0.22", e: 0, f: "1.6" },
    { a: "-0.15", b: "0.28", c: "0.26", d: "0.24", e: 0, f: "0.44" }
  ], { name: "Barnsley fern", probabilities: ["0.01", "0.85", "0.07", "0.07"] })
});

class DigitCantor {
  constructor({ base = 3, digits = [0, 2] } = {}) {
    if (!Number.isInteger(base) || base < 2)
      refuse("bad-argument", "the base is a whole number ≥ 2");
    const ds = [...new Set(digits)].sort((a, b) => a - b);
    if (!ds.length || ds.some((d) => !Number.isInteger(d) || d < 0 || d >= base))
      refuse("bad-argument", `digits must be whole numbers from 0 to ${base - 1}`);
    this.base = base;
    this.digits = Object.freeze(ds);
    Object.freeze(this);
  }
  contains(q) {
    const x0 = toQ(q);
    if (lt2(x0, ZERO) || lt2(ONE, x0))
      return Object.freeze({ inside: false, reason: "outside [0, 1]" });
    const b = new Rational(BigInt(this.base));
    const D = x0.denominator;
    const key = (x) => x.numerator.toString();
    const next = (x) => this.digits.map((d) => ({ d, y: b.multiply(x).subtract(new Rational(BigInt(d))) })).filter(({ y }) => !lt2(y, ZERO) && !lt2(ONE, y));
    const color = new Map;
    const path = [];
    const dfs = (x) => {
      const k = key(x.multiply(new Rational(D)));
      const c = color.get(k);
      if (c === 1)
        return { cycleAt: k };
      if (c === 2)
        return null;
      color.set(k, 1);
      for (const { d, y } of next(x)) {
        path.push({ k, d });
        const r = dfs(y);
        if (r)
          return r;
        path.pop();
      }
      color.set(k, 2);
      return null;
    };
    if (D > 10n ** 7n)
      refuse("too-large", "the denominator is too large for the exact search");
    const found = dfs(x0);
    if (!found)
      return Object.freeze({ inside: false, reason: `no base-${this.base} expansion of ${fmt(x0)} uses only the digits ${this.digits.join(", ")}` });
    const start = path.findIndex((p) => p.k === found.cycleAt);
    const pre = path.slice(0, start).map((p) => digitChar(p.d)).join("");
    const rep = path.slice(start).map((p) => digitChar(p.d)).join("");
    return Object.freeze({ inside: true, expansion: `0.${pre}#${rep}`, reason: `0.${pre}(${rep}) repeating, in base ${this.base}` });
  }
  expansion(q) {
    return toQ(q).toRepeatingBase(BaseSystem.fromBase(this.base));
  }
  stage(n) {
    const k = this.digits.length;
    if (k ** n > 1e6)
      refuse("too-large", "more than a million intervals");
    let iv = [[ZERO, ONE]];
    const b = new Rational(BigInt(this.base));
    for (let i = 0;i < n; i++) {
      const out = [];
      for (const [lo, hi] of iv) {
        const w = hi.subtract(lo).divide(b);
        for (const d of this.digits) {
          const a = lo.add(w.multiply(new Rational(BigInt(d))));
          out.push([a, a.add(w)]);
        }
      }
      iv = mergeTouching(out);
    }
    return iv;
  }
  measure(n) {
    return new Rational(BigInt(this.digits.length) ** BigInt(n), BigInt(this.base) ** BigInt(n));
  }
  dimension({ bits = 40 } = {}) {
    const k = this.digits.length;
    if (k === 1)
      return Object.freeze({ kind: "exact", value: ZERO, interval: [ZERO, ZERO], formula: "0" });
    const r = rationalLogRatio(BigInt(k), new Rational(BigInt(this.base)));
    const formula = `log(${k})/log(${this.base})`;
    if (r)
      return Object.freeze({ kind: "exact", value: r, interval: [r, r], formula });
    const box = boxValue(parse3(formula), {}, bits + 16);
    return Object.freeze({ kind: "certified", value: null, interval: [box.lo, box.hi], formula });
  }
  toString() {
    return `numbers in [0, 1] with base-${this.base} digits ${this.digits.join(", ")}`;
  }
}
var digitChar = (d) => "0123456789abcdefghijklmnopqrstuvwxyz"[d] ?? `(${d})`;
function mergeTouching(iv) {
  iv.sort((p, q) => p[0].compareTo(q[0]));
  const out = [];
  for (const [lo, hi] of iv) {
    const last = out[out.length - 1];
    if (last && !lt2(last[1], lo)) {
      if (lt2(last[1], hi))
        last[1] = hi;
    } else
      out.push([lo, hi]);
  }
  return out;
}
var cantor = (options) => new DigitCantor(options);
function boxCounting(points, { scales = [2, 3, 4, 5, 6, 7], bounds = null } = {}) {
  const P = points.points ?? Float64Array.from(points.flat());
  const n = P.length / 2;
  let [x0, y0, x1, y1] = bounds ?? [Infinity, Infinity, -Infinity, -Infinity];
  if (!bounds)
    for (let i = 0;i < n; i++) {
      x0 = Math.min(x0, P[2 * i]);
      x1 = Math.max(x1, P[2 * i]);
      y0 = Math.min(y0, P[2 * i + 1]);
      y1 = Math.max(y1, P[2 * i + 1]);
    }
  const side = Math.max(x1 - x0, y1 - y0) || 1;
  const rows = scales.map((k) => {
    const m = 2 ** k;
    const seen = new Set;
    for (let i = 0;i < n; i++) {
      const a = Math.min(m - 1, Math.floor((P[2 * i] - x0) / side * m));
      const b = Math.min(m - 1, Math.floor((P[2 * i + 1] - y0) / side * m));
      seen.add(a * m + b);
    }
    return { k, boxes: seen.size };
  });
  const xs = rows.map((r) => r.k);
  const ys = rows.map((r) => Math.log2(r.boxes));
  const mx = xs.reduce((s, x) => s + x, 0) / xs.length;
  const my = ys.reduce((s, y) => s + y, 0) / ys.length;
  const slope = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  return Object.freeze({ kind: "estimated", dimension: slope, rows, points: n });
}
// ../shelf/chaos/src/lsystem.js
class Q3 {
  constructor(a = ZERO, b = ZERO) {
    this.a = a;
    this.b = b;
  }
  add(o) {
    return new Q3(this.a.add(o.a), this.b.add(o.b));
  }
  mul(o) {
    return new Q3(this.a.multiply(o.a).add(Q(3).multiply(this.b).multiply(o.b)), this.a.multiply(o.b).add(this.b.multiply(o.a)));
  }
  equals(o) {
    return this.a.equals(o.a) && this.b.equals(o.b);
  }
  toNumber() {
    return this.a.toNumber() + this.b.toNumber() * Math.sqrt(3);
  }
  toString() {
    const f = (q) => q.denominator === 1n ? `${q.numerator}` : `${q.numerator}/${q.denominator}`;
    if (this.b.equals(ZERO))
      return f(this.a);
    const s = this.b.equals(ONE) ? "√3" : this.b.equals(ONE.negate()) ? "-√3" : `${f(this.b)}√3`;
    if (this.a.equals(ZERO))
      return s;
    return `${f(this.a)} ${this.b.numerator < 0n ? "-" : "+"} ${s.replace(/^-/, "")}`;
  }
}
var half = Q(1, 2);
function turn30(k) {
  const m = (k % 12 + 12) % 12;
  const C = [new Q3(ONE), new Q3(ZERO, half), new Q3(half), new Q3(ZERO), new Q3(half.negate()), new Q3(ZERO, half.negate()), new Q3(ONE.negate()), new Q3(ZERO, half.negate()), new Q3(half.negate()), new Q3(ZERO), new Q3(half), new Q3(ZERO, half)];
  return { cos: C[m], sin: C[(m + 9) % 12] };
}

class LSystem {
  constructor({ axiom, rules, angle = 90, name = "L-system", draw = "FG", move = "f" }) {
    if (typeof axiom !== "string" || !axiom.length)
      refuse("bad-argument", "give an axiom string");
    this.axiom = axiom;
    this.rules = Object.freeze({ ...rules });
    for (const [k, v] of Object.entries(this.rules))
      if (k.length !== 1 || typeof v !== "string")
        refuse("bad-argument", "rules map single symbols to strings");
    this.angle = angle;
    this.name = name;
    this.draw = draw;
    this.move = move;
    Object.freeze(this);
  }
  generate(n) {
    let s = this.axiom;
    for (let i = 0;i < n; i++) {
      let out = "";
      for (const ch of s) {
        out += this.rules[ch] ?? ch;
        if (out.length > 5000000)
          refuse("too-large", `the string passes 5,000,000 symbols at step ${i + 1}; counts(n) gives its make-up exactly`);
      }
      s = out;
    }
    return s;
  }
  counts(n) {
    const syms = [...new Set([...this.axiom, ...Object.keys(this.rules), ...Object.values(this.rules).join("")])];
    const idx = new Map(syms.map((s, i) => [s, i]));
    const k = syms.length;
    const M = syms.map((a) => {
      const row = new Array(k).fill(0n);
      for (const ch of this.rules[a] ?? a)
        row[idx.get(ch)] += 1n;
      return row;
    });
    const mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, t) => s + x * B[t][j], 0n)));
    let P = syms.map((_, i) => syms.map((__, j) => i === j ? 1n : 0n));
    let base = M;
    let e = BigInt(n);
    while (e > 0n) {
      if (e & 1n)
        P = mul(P, base);
      base = mul(base, base);
      e >>= 1n;
    }
    const v = new Array(k).fill(0n);
    for (const ch of this.axiom)
      v[idx.get(ch)] += 1n;
    const out = new Array(k).fill(0n);
    for (let i = 0;i < k; i++)
      for (let j = 0;j < k; j++)
        out[j] += v[i] * P[i][j];
    const counts = Object.fromEntries(syms.map((s, i) => [s, out[i]]));
    return Object.freeze({ counts, length: out.reduce((s, x) => s + x, 0n) });
  }
  turtle(n, { step = 1 } = {}) {
    const s = this.generate(n);
    const exact = Number.isInteger(this.angle) && this.angle % 30 === 0;
    const k30 = exact ? this.angle / 30 : 0;
    const segs = [];
    const exactPts = exact ? [] : null;
    let x = 0;
    let y = 0;
    let h = 0;
    let X = new Q3;
    let Y = new Q3;
    const st = [];
    const stepQ = new Q3(new Rational(BigInt(step)));
    for (const ch of s) {
      if (this.draw.includes(ch) || this.move.includes(ch)) {
        let nx;
        let ny;
        if (exact) {
          const { cos, sin } = turn30(h * k30);
          const NX = X.add(cos.mul(stepQ));
          const NY = Y.add(sin.mul(stepQ));
          nx = NX.toNumber();
          ny = NY.toNumber();
          if (this.draw.includes(ch))
            exactPts.push([X, Y, NX, NY]);
          X = NX;
          Y = NY;
        } else {
          const r = h * this.angle * Math.PI / 180;
          nx = x + step * Math.cos(r);
          ny = y + step * Math.sin(r);
        }
        if (this.draw.includes(ch))
          segs.push([x, y, nx, ny]);
        x = nx;
        y = ny;
      } else if (ch === "+")
        h++;
      else if (ch === "-")
        h--;
      else if (ch === "|")
        h += Math.round(180 / this.angle);
      else if (ch === "[")
        st.push([x, y, h, X, Y]);
      else if (ch === "]") {
        if (!st.length)
          refuse("bad-argument", "a ] without a [");
        [x, y, h, X, Y] = st.pop();
      }
    }
    return Object.freeze({ kind: exact ? "exact" : "float", segments: segs, exactSegments: exactPts, end: exact ? [X, Y] : [x, y] });
  }
}
var lsystem = (spec) => new LSystem(spec);
var lsystems = Object.freeze({
  koch: () => new LSystem({ name: "Koch curve", axiom: "F", rules: { F: "F+F--F+F" }, angle: 60 }),
  snowflake: () => new LSystem({ name: "Koch snowflake", axiom: "F--F--F", rules: { F: "F+F--F+F" }, angle: 60 }),
  arrowhead: () => new LSystem({ name: "Sierpinski arrowhead", axiom: "A", rules: { A: "B-A-B", B: "A+B+A" }, angle: 60, draw: "AB" }),
  dragon: () => new LSystem({ name: "Heighway dragon", axiom: "FX", rules: { X: "X+YF+", Y: "-FX-Y" }, angle: 90 }),
  hilbert: () => new LSystem({ name: "Hilbert curve", axiom: "A", rules: { A: "+BF-AFA-FB+", B: "-AF+BFB+FA-" }, angle: 90 }),
  levy: () => new LSystem({ name: "Lévy C curve", axiom: "F", rules: { F: "+F--F+" }, angle: 45 }),
  plant: () => new LSystem({ name: "fractal plant", axiom: "X", rules: { X: "F+[[X]-X]-F[-FX]+X", F: "FF" }, angle: 25 })
});
// ../shelf/chaos/src/automata.js
class Elementary {
  constructor(rule) {
    if (!Number.isInteger(rule) || rule < 0 || rule > 255)
      refuse("bad-argument", "an elementary rule is a whole number from 0 to 255");
    this.rule = rule;
    Object.freeze(this);
  }
  get table() {
    return Object.fromEntries([7, 6, 5, 4, 3, 2, 1, 0].map((n) => [n.toString(2).padStart(3, "0"), this.rule >> n & 1]));
  }
  get mirror() {
    let r = 0;
    for (let n = 0;n < 8; n++) {
      const m = (n & 1) << 2 | n & 2 | n >> 2 & 1;
      if (this.rule >> n & 1)
        r |= 1 << m;
    }
    return r;
  }
  get complement() {
    let r = 0;
    for (let n = 0;n < 8; n++)
      if (!(this.rule >> 7 - n & 1))
        r |= 1 << n;
    return r;
  }
  get equivalents() {
    const m = new Elementary(this.mirror);
    return [...new Set([this.rule, m.rule, this.complement, m.complement])].sort((a, b) => a - b);
  }
  get additive() {
    if (this.rule & 1)
      return false;
    for (let a = 0;a < 8; a++)
      for (let b = 0;b < 8; b++)
        if (((this.rule >> a ^ this.rule >> b) & 1) !== (this.rule >> (a ^ b) & 1))
          return false;
    return true;
  }
  step(row, { boundary = "periodic" } = {}) {
    const n = row.length;
    const out = new Uint8Array(n);
    for (let i = 0;i < n; i++) {
      const l = i > 0 ? row[i - 1] : boundary === "periodic" ? row[n - 1] : 0;
      const r = i < n - 1 ? row[i + 1] : boundary === "periodic" ? row[0] : 0;
      out[i] = this.rule >> (l << 2 | row[i] << 1 | r) & 1;
    }
    return out;
  }
  run(initial, steps, options) {
    let row = typeof initial === "string" ? Uint8Array.from(initial, (c) => c === "1" ? 1 : 0) : Uint8Array.from(initial);
    const rows = [row];
    for (let t = 0;t < steps; t++)
      rows.push(row = this.step(row, options));
    return rows;
  }
  fromCell(steps) {
    const w = 2 * steps + 1;
    const row = new Uint8Array(w);
    row[steps] = 1;
    return this.run(row, steps, { boundary: "zero" });
  }
  cycle(initial, { limit = 1e5 } = {}) {
    let row = typeof initial === "string" ? Uint8Array.from(initial, (c) => c === "1" ? 1 : 0) : Uint8Array.from(initial);
    const seen = new Map;
    for (let t = 0;t <= limit; t++) {
      const k = row.join("");
      if (seen.has(k))
        return Object.freeze({ transient: seen.get(k), period: t - seen.get(k) });
      seen.set(k, t);
      row = this.step(row);
    }
    refuse("too-large", `no repeat within ${limit} steps`);
  }
  toString() {
    return `rule ${this.rule}`;
  }
}
var elementary = (rule) => new Elementary(rule);
var showRows = (rows, on = "█", off = "·") => rows.map((r) => Array.from(r, (c) => c ? on : off).join("")).join(`
`);
var parseRule = (rule) => {
  const m = /^B([0-8]*)\/S([0-8]*)$/i.exec(rule.replace(/\s/g, ""));
  if (!m)
    refuse("bad-argument", `write the rule as "B3/S23"`);
  return { born: new Set([...m[1]].map(Number)), survive: new Set([...m[2]].map(Number)) };
};
var K = (x, y) => `${x},${y}`;
var unK = (k) => k.split(",").map(Number);

class Life {
  constructor(cells, { rule = "B3/S23" } = {}) {
    this.rule = rule;
    this._r = parseRule(rule);
    this.cells = new Set;
    if (typeof cells === "string") {
      cells.split(`
`).forEach((line, y) => [...line].forEach((c, x) => {
        if (c === "O" || c === "#" || c === "1" || c === "█" || c === "*")
          this.cells.add(K(x, y));
      }));
    } else
      for (const [x, y] of cells)
        this.cells.add(K(x, y));
  }
  get population() {
    return this.cells.size;
  }
  step() {
    const counts = new Map;
    for (const k of this.cells) {
      const [x, y] = unK(k);
      for (let dx = -1;dx <= 1; dx++)
        for (let dy = -1;dy <= 1; dy++)
          if (dx || dy) {
            const n = K(x + dx, y + dy);
            counts.set(n, (counts.get(n) ?? 0) + 1);
          }
    }
    const next = [];
    for (const [k, c] of counts)
      if (this.cells.has(k) ? this._r.survive.has(c) : this._r.born.has(c))
        next.push(unK(k));
    return new Life(next, { rule: this.rule });
  }
  run(n) {
    let g = this;
    for (let i = 0;i < n; i++)
      g = g.step();
    return g;
  }
  bounds() {
    if (!this.cells.size)
      return null;
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const k of this.cells) {
      const [x, y] = unK(k);
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    return { x0, y0, x1, y1 };
  }
  normalized() {
    const b = this.bounds();
    if (!b)
      return { shape: "", dx: 0, dy: 0 };
    const pts = [...this.cells].map(unK).map(([x, y]) => [x - b.x0, y - b.y0]).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
    return { shape: pts.map(([x, y]) => K(x, y)).join(";"), dx: b.x0, dy: b.y0 };
  }
  classify({ limit = 1000 } = {}) {
    const seen = new Map;
    let g = this;
    for (let t = 0;t <= limit; t++) {
      if (!g.population)
        return Object.freeze({ kind: "dies", at: t });
      const { shape, dx, dy } = g.normalized();
      if (seen.has(shape)) {
        const s = seen.get(shape);
        const period = t - s.t;
        const mx = dx - s.dx;
        const my = dy - s.dy;
        if (mx || my) {
          const d = Math.max(Math.abs(mx), Math.abs(my));
          let [a, b] = [d, period];
          while (b)
            [a, b] = [b, a % b];
          const num = d / a;
          const den = period / a;
          const speed = `${num === 1 ? "" : num}c${den === 1 ? "" : `/${den}`}`;
          return Object.freeze({ kind: "spaceship", period, displacement: [mx, my], from: s.t, speed });
        }
        return Object.freeze({ kind: period === 1 ? "still life" : "oscillator", period, from: s.t });
      }
      seen.set(shape, { t, dx, dy });
      g = g.step();
    }
    return Object.freeze({ kind: "unknown", limit });
  }
  toString(on = "█", off = "·") {
    const b = this.bounds();
    if (!b)
      return "(empty)";
    const lines = [];
    for (let y = b.y0;y <= b.y1; y++) {
      let s = "";
      for (let x = b.x0;x <= b.x1; x++)
        s += this.cells.has(K(x, y)) ? on : off;
      lines.push(s);
    }
    return lines.join(`
`);
  }
}
var life = (cells, options) => new Life(cells, options);
var patterns = Object.freeze({
  block: `OO
OO`,
  blinker: "OOO",
  toad: `.OOO
OOO.`,
  beacon: `OO..
OO..
..OO
..OO`,
  glider: `.O.
..O
OOO`,
  lwss: `.O..O
O....
O...O
OOOO.`,
  pulsar: `..OOO...OOO..
.............
O....O.O....O
O....O.O....O
O....O.O....O
..OOO...OOO..
.............
..OOO...OOO..
O....O.O....O
O....O.O....O
O....O.O....O
.............
..OOO...OOO..`,
  rpentomino: `.OO
OO.
.O.`,
  gosperGun: `........................O...........
......................O.O...........
............OO......OO............OO
...........O...O....OO............OO
OO........O.....O...OO..............
OO........O...O.OO....O.O...........
..........O.....O.......O...........
...........O...O....................
............OO......................`
});
// ../shelf/chaos/src/escape.js
var EPS2 = 2 ** -52;
var TINY2 = Number.MIN_VALUE;
var dn2 = (x) => x - (Math.abs(x) * EPS2 + TINY2);
var upx = (x) => x + (Math.abs(x) * EPS2 + TINY2);
var mulLo = (a0, a1, b0, b1) => dn2(Math.min(a0 * b0, a0 * b1, a1 * b0, a1 * b1));
var mulHi = (a0, a1, b0, b1) => upx(Math.max(a0 * b0, a0 * b1, a1 * b0, a1 * b1));
var sqLo = (a0, a1) => a0 > 0 ? dn2(a0 * a0) : a1 < 0 ? dn2(a1 * a1) : 0;
var sqHi = (a0, a1) => upx(Math.max(a0 * a0, a1 * a1));
var qLo = (q) => dn2(q.toNumber());
var qHi = (q) => upx(q.toNumber());
function csq([x0, x1, y0, y1]) {
  return [dn2(sqLo(x0, x1) - sqHi(y0, y1)), upx(sqHi(x0, x1) - sqLo(y0, y1)), dn2(2 * mulLo(x0, x1, y0, y1)), upx(2 * mulHi(x0, x1, y0, y1))];
}
var cadd = (a, b) => [dn2(a[0] + b[0]), upx(a[1] + b[1]), dn2(a[2] + b[2]), upx(a[3] + b[3])];
var csub = (a, b) => [dn2(a[0] - b[1]), upx(a[1] - b[0]), dn2(a[2] - b[3]), upx(a[3] - b[2])];
function cmul(a, b) {
  const rr0 = mulLo(a[0], a[1], b[0], b[1]);
  const rr1 = mulHi(a[0], a[1], b[0], b[1]);
  const ii0 = mulLo(a[2], a[3], b[2], b[3]);
  const ii1 = mulHi(a[2], a[3], b[2], b[3]);
  const ri0 = mulLo(a[0], a[1], b[2], b[3]);
  const ri1 = mulHi(a[0], a[1], b[2], b[3]);
  const ir0 = mulLo(a[2], a[3], b[0], b[1]);
  const ir1 = mulHi(a[2], a[3], b[0], b[1]);
  return [dn2(rr0 - ii1), upx(rr1 - ii0), dn2(ri0 + ir0), upx(ri1 + ir1)];
}
function cdiv(a, b) {
  const n0 = dn2(sqLo(b[0], b[1]) + sqLo(b[2], b[3]));
  const n1 = upx(sqHi(b[0], b[1]) + sqHi(b[2], b[3]));
  if (!(n0 > 0))
    return null;
  const num = cmul(a, [b[0], b[1], -b[3], -b[2]]);
  const inv = [dn2(1 / n1), upx(1 / n0)];
  const scale = (lo, hi) => [mulLo(lo, hi, inv[0], inv[1]), mulHi(lo, hi, inv[0], inv[1])];
  const [r0, r1] = scale(num[0], num[1]);
  const [i0, i1] = scale(num[2], num[3]);
  return [r0, r1, i0, i1];
}
var normLo = (z) => dn2(sqLo(z[0], z[1]) + sqLo(z[2], z[3]));
var normHi = (z) => upx(sqHi(z[0], z[1]) + sqHi(z[2], z[3]));
var inside2 = (a, b) => a[0] > b[0] && a[1] < b[1] && a[2] > b[2] && a[3] < b[3];
var finite2 = (z) => z.every(Number.isFinite);
var inflate = (z, f, extra) => {
  const cx = (z[0] + z[1]) / 2;
  const cy = (z[2] + z[3]) / 2;
  const r = Math.max(z[1] - z[0], z[3] - z[2]) * f + extra;
  return [dn2(cx - r), upx(cx + r), dn2(cy - r), upx(cy + r)];
};
function bySubdivision(B, depth, single) {
  const k = single(B);
  if (k || depth <= 0)
    return k;
  const mx = (B[0] + B[1]) / 2;
  const my = (B[2] + B[3]) / 2;
  let first = -1;
  for (const Q4 of [[B[0], mx, B[2], my], [mx, B[1], B[2], my], [B[0], mx, my, B[3]], [mx, B[1], my, B[3]]]) {
    const r = bySubdivision(Q4, depth - 1, single);
    if (!r || first >= 0 && r !== first)
      return 0;
    first = r;
  }
  return first;
}
var UNDECIDED = 0;
var INSIDE = 1;
var OUTSIDE = 2;

class PixelGrid {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  at(i, j) {
    return this.kind[j * this.width + i];
  }
  toText(chars = this.labels ? "?123456789" : "?█ ") {
    const lines = [];
    for (let j = this.height - 1;j >= 0; j--) {
      let s = "";
      for (let i = 0;i < this.width; i++)
        s += chars[this.kind[j * this.width + i]] ?? "?";
      lines.push(s);
    }
    return lines.join(`
`);
  }
  toString() {
    const c = this.counts;
    return `${this.name}: ${this.width}×${this.height} pixels, ${Object.entries(c).map(([k, v]) => `${v} ${k}`).join(", ")}`;
  }
}
function edges(range, n, what) {
  if (!Array.isArray(range) || range.length !== 2)
    refuse("bad-argument", `${what} must be [low, high]`);
  const lo = toQ(range[0]);
  const hi = toQ(range[1]);
  if (lo.compareTo(hi) >= 0)
    refuse("bad-argument", `${what}: low must be below high`);
  const step = hi.subtract(lo).divide(new Rational(BigInt(n)));
  return Array.from({ length: n + 1 }, (_, i) => lo.add(step.multiply(new Rational(BigInt(i)))));
}
var pixelBox = (xs, ys, i, j) => [qLo(xs[i]), qHi(xs[i + 1]), qLo(ys[j]), qHi(ys[j + 1])];
var checkSize = (w, h) => {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1)
    refuse("bad-argument", "width and height are whole numbers");
  if (w * h > 1e6)
    refuse("too-large", "at most a million pixels");
};
function cardioidOrBulb(C) {
  const x = [dn2(C[0] - 0.25), upx(C[1] - 0.25)];
  const y2 = [sqLo(C[2], C[3]), sqHi(C[2], C[3])];
  const q = [dn2(sqLo(x[0], x[1]) + y2[0]), upx(sqHi(x[0], x[1]) + y2[1])];
  const t = [dn2(q[0] + x[0]), upx(q[1] + x[1])];
  const lhsHi = mulHi(q[0], q[1], t[0], t[1]);
  if (dn2(lhsHi - y2[0] / 4) < 0 && upx(lhsHi - y2[0] / 4) < 0)
    return "the main cardioid";
  const b = upx(sqHi(dn2(C[0] + 1), upx(C[1] + 1)) + y2[1]);
  if (b < 1 / 16)
    return "the period-2 disc";
  return null;
}
function trapped(Z, C, maxPeriod) {
  for (const f of [1.5, 3]) {
    const B = inflate(Z, f, 0.000000000001);
    let W = B;
    for (let p = 1;p <= maxPeriod; p++) {
      W = cadd(csq(W), C);
      if (!finite2(W) || normHi(W) > 16)
        break;
      if (inside2(W, B))
        return p;
    }
  }
  return 0;
}
function mandelbrot({ re = ["-2", "1/2"], im = ["-5/4", "5/4"], width = 80, height = 40, maxIter = 200, maxPeriod = 12, depth = 2 } = {}) {
  checkSize(width, height);
  const xs = edges(re, width, "re");
  const ys = edges(im, height, "im");
  const kind = new Uint8Array(width * height);
  const escape = new Int32Array(width * height);
  const period = new Uint8Array(width * height);
  const checks = new Set([8, 16, 32, 64, 128, 256, 512, 1024, 2048]);
  let lastEscape = 0;
  let lastPeriod = 0;
  const single = (C) => {
    if (cardioidOrBulb(C))
      return INSIDE;
    let Z = [0, 0, 0, 0];
    for (let n = 1;n <= maxIter; n++) {
      Z = cadd(csq(Z), C);
      if (!finite2(Z))
        return UNDECIDED;
      if (normLo(Z) > 4) {
        lastEscape = Math.max(lastEscape, n);
        return OUTSIDE;
      }
      if (checks.has(n)) {
        if (normHi(Z) >= 64)
          return UNDECIDED;
        const p = trapped(Z, C, maxPeriod);
        if (p) {
          lastPeriod = p;
          return INSIDE;
        }
      }
    }
    return UNDECIDED;
  };
  for (let j = 0;j < height; j++)
    for (let i = 0;i < width; i++) {
      const at = j * width + i;
      lastEscape = 0;
      lastPeriod = 0;
      kind[at] = bySubdivision(pixelBox(xs, ys, i, j), depth, single);
      if (kind[at] === OUTSIDE)
        escape[at] = lastEscape;
      if (kind[at] === INSIDE)
        period[at] = lastPeriod;
    }
  return finish("Mandelbrot set", { width, height, kind, escape, period, re: xs[0], reHigh: xs[width], im: ys[0], imHigh: ys[height], maxIter });
}
function finish(name, f) {
  let inside = 0;
  let outside = 0;
  let undecided = 0;
  for (const k of f.kind)
    k === INSIDE ? inside++ : k === OUTSIDE ? outside++ : undecided++;
  return new PixelGrid({ name, ...f, counts: { inside, outside, undecided } });
}
function attractingCycle(cr, ci, maxPeriod = 24) {
  let x = 0;
  let y = 0;
  for (let n = 0;n < 4000; n++) {
    const t = x * x - y * y + cr;
    y = 2 * x * y + ci;
    x = t;
    if (x * x + y * y > 1e6)
      return null;
  }
  const z0 = [x, y];
  let [a, b] = z0;
  for (let p = 1;p <= maxPeriod; p++) {
    const t = a * a - b * b + cr;
    b = 2 * a * b + ci;
    a = t;
    if (Math.hypot(a - z0[0], b - z0[1]) < 0.000000001 * (1 + Math.hypot(...z0))) {
      const cycle = [];
      let [u, w] = z0;
      for (let k = 0;k < p; k++) {
        cycle.push([u, w]);
        const s = u * u - w * w + cr;
        w = 2 * u * w + ci;
        u = s;
      }
      return cycle;
    }
  }
  return null;
}
function julia(c, { re = ["-2", "2"], im = ["-3/2", "3/2"], width = 80, height = 40, maxIter = 300, depth = 2 } = {}) {
  checkSize(width, height);
  const cz = Complex2.from(c);
  const C = [qLo(cz.re), qHi(cz.re), qLo(cz.im), qHi(cz.im)];
  const R2 = Math.max(4, normHi(C)) * (1 + 0.000000000001);
  const traps = [];
  const cyc = attractingCycle(cz.re.toNumber(), cz.im.toNumber());
  if (cyc) {
    const p = cyc.length;
    for (const [u, w] of cyc) {
      for (const r of [0.01, 0.001, 0.0001, 0.000001]) {
        const B = [dn2(u - r), upx(u + r), dn2(w - r), upx(w + r)];
        let W = B;
        for (let k = 0;k < p; k++)
          W = cadd(csq(W), C);
        if (inside2(W, B)) {
          traps.push(B);
          break;
        }
      }
    }
  }
  const xs = edges(re, width, "re");
  const ys = edges(im, height, "im");
  const kind = new Uint8Array(width * height);
  const escape = new Int32Array(width * height);
  let lastEscape = 0;
  const single = (Z0) => {
    let Z = Z0;
    for (let n = 0;n <= maxIter; n++) {
      if (n)
        Z = cadd(csq(Z), C);
      if (!finite2(Z))
        return UNDECIDED;
      if (normLo(Z) > R2) {
        lastEscape = Math.max(lastEscape, n);
        return OUTSIDE;
      }
      if (traps.some((B) => inside2(Z, B)))
        return INSIDE;
      if (normHi(Z) > 64 * R2)
        return UNDECIDED;
    }
    return UNDECIDED;
  };
  for (let j = 0;j < height; j++)
    for (let i = 0;i < width; i++) {
      const at = j * width + i;
      lastEscape = 0;
      kind[at] = bySubdivision(pixelBox(xs, ys, i, j), depth, single);
      if (kind[at] === OUTSIDE)
        escape[at] = lastEscape;
    }
  return finish(`filled Julia set for c = ${cz}`, { width, height, kind, escape, c: cz, cycle: cyc, traps: traps.length, re: xs[0], reHigh: xs[width], im: ys[0], imHigh: ys[height], maxIter });
}
var hornerBox = (cs, Z) => cs.slice(1).reduce((acc, c) => cadd(cmul(acc, Z), c), cs[0]);
function floatRoots(cs) {
  const n = cs.length - 1;
  const [ar, ai] = cs[0];
  const d = ar * ar + ai * ai;
  const mon = cs.map(([r, i]) => [(r * ar + i * ai) / d, (i * ar - r * ai) / d]);
  let z = Array.from({ length: n }, (_, k) => [0.4 + 0.9 * Math.cos(2 * Math.PI * k / n + 0.3), 0.9 * Math.sin(2 * Math.PI * k / n + 0.3)]);
  const ev = ([x, y]) => mon.slice(1).reduce(([pr, pi], [cr, ci]) => [pr * x - pi * y + cr, pr * y + pi * x + ci], [1, 0]);
  for (let it = 0;it < 500; it++) {
    let moved = 0;
    z = z.map((zi, i) => {
      let [num0, num1] = ev(zi);
      let den = [1, 0];
      z.forEach((zj, j) => {
        if (i !== j) {
          const a = zi[0] - zj[0];
          const b = zi[1] - zj[1];
          den = [den[0] * a - den[1] * b, den[0] * b + den[1] * a];
        }
      });
      const dd = den[0] * den[0] + den[1] * den[1] || 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001;
      const q = [(num0 * den[0] + num1 * den[1]) / dd, (num1 * den[0] - num0 * den[1]) / dd];
      moved = Math.max(moved, Math.hypot(...q));
      return [zi[0] - q[0], zi[1] - q[1]];
    });
    if (moved < 0.000000000000001)
      break;
  }
  return z;
}
function newtonBasins(coefficients, { re = ["-2", "2"], im = ["-3/2", "3/2"], width = 80, height = 40, maxIter = 60, depth = 3 } = {}) {
  checkSize(width, height);
  const cz = coefficients.map((c) => Complex2.from(c));
  while (cz.length && cz[0].re.equals(ZERO) && cz[0].im.equals(ZERO))
    cz.shift();
  const deg = cz.length - 1;
  if (deg < 1)
    refuse("bad-argument", "the polynomial needs degree at least 1");
  const box = (z) => [qLo(z.re), qHi(z.re), qLo(z.im), qHi(z.im)];
  const P = cz.map(box);
  const dP = cz.slice(0, -1).map((z, k) => box(z.scale(new Rational(BigInt(deg - k)))));
  const d2P = dP.length > 1 ? cz.slice(0, -2).map((z, k) => box(z.scale(new Rational(BigInt((deg - k) * (deg - k - 1)))))) : [[0, 0, 0, 0]];
  const Npoint = (Z) => {
    const q = cdiv(hornerBox(P, Z), hornerBox(dP, Z));
    return q ? csub(Z, q) : null;
  };
  const dN = (Z) => {
    const d = hornerBox(dP, Z);
    return cdiv(cmul(hornerBox(P, Z), hornerBox(d2P, Z)), cmul(d, d));
  };
  const N = (Z) => {
    const mx = (Z[0] + Z[1]) / 2;
    const my = (Z[2] + Z[3]) / 2;
    const m = [mx, mx, my, my];
    const Nm = Npoint(m);
    const D = dN(Z);
    if (!Nm || !D)
      return null;
    return cadd(Nm, cmul(D, csub(Z, m)));
  };
  const roots = floatRoots(cz.map((z) => [z.re.toNumber(), z.im.toNumber()]));
  const traps = [];
  const unproved = [];
  for (const [u, w] of roots) {
    let ok = null;
    for (const r of [0.001, 0.00001, 0.0000001, 0.000000001]) {
      const s = r * (1 + Math.hypot(u, w));
      const B = [dn2(u - s), upx(u + s), dn2(w - s), upx(w + s)];
      const NB = N(B);
      if (NB && inside2(NB, B)) {
        ok = B;
        break;
      }
    }
    if (ok && !traps.some((T) => !(T[1] < ok[0] || ok[1] < T[0] || T[3] < ok[2] || ok[3] < T[2])))
      traps.push(ok);
    else
      unproved.push([u, w]);
  }
  const xs = edges(re, width, "re");
  const ys = edges(im, height, "im");
  const kind = new Uint8Array(width * height);
  const single = (Z0) => {
    let Z = Z0;
    for (let n = 0;n <= maxIter && Z; n++) {
      const k = traps.findIndex((B) => inside2(Z, B));
      if (k >= 0)
        return k + 1;
      Z = N(Z);
      if (Z && (!finite2(Z) || Z[1] - Z[0] > 1000 || Z[3] - Z[2] > 1000))
        Z = null;
    }
    return 0;
  };
  for (let j = 0;j < height; j++)
    for (let i = 0;i < width; i++)
      kind[j * width + i] = bySubdivision(pixelBox(xs, ys, i, j), depth, single);
  const counts = { undecided: 0 };
  traps.forEach((_, k) => counts[`root ${k + 1}`] = 0);
  for (const k of kind)
    k ? counts[`root ${k}`]++ : counts.undecided++;
  return new PixelGrid({
    name: `Newton basins of a degree-${deg} polynomial`,
    width,
    height,
    kind,
    labels: true,
    roots: traps.map((B) => ({ re: [B[0], B[1]], im: [B[2], B[3]], approx: [(B[0] + B[1]) / 2, (B[2] + B[3]) / 2] })),
    unproved,
    counts,
    re: xs[0],
    reHigh: xs[width],
    im: ys[0],
    imHigh: ys[height]
  });
}
function mandelbrotPoint(c, { maxIter = 500, bits = 128, maxPeriod = 16 } = {}) {
  const z = Complex2.from(c);
  const x = z.re;
  const y = z.im;
  const quarter = Q(1, 4);
  const xm = x.subtract(quarter);
  const q = xm.multiply(xm).add(y.multiply(y));
  if (q.multiply(q.add(xm)).compareTo(y.multiply(y).multiply(quarter)) < 0)
    return Object.freeze({ verdict: "inside", reason: "in the main cardioid (exact test)" });
  const x1 = x.add(ONE);
  if (x1.multiply(x1).add(y.multiply(y)).compareTo(Q(1, 16)) < 0)
    return Object.freeze({ verdict: "inside", reason: "in the period-2 disc (exact test)" });
  const C = Rect2.from(z);
  let Z = Rect2.from(0);
  const four = Q(4);
  for (let n = 1;n <= maxIter; n++) {
    Z = Z.mul(Z).add(C).round(bits);
    const nr = Z.normRange();
    if (nr.lo.compareTo(four) > 0)
      return Object.freeze({ verdict: "outside", reason: `|z_${n}| > 2`, escape: n });
    if ((n & n - 1) === 0 && n >= 16 && nr.hi.compareTo(four) < 0) {
      const p = trappedRect(Z, C, bits, maxPeriod);
      if (p)
        return Object.freeze({ verdict: "inside", reason: `the orbit of 0 enters a box that ${p} step${p === 1 ? "" : "s"} carry into itself (an attracting cycle of period dividing ${p})`, period: p });
    }
  }
  return Object.freeze({ verdict: "undecided", reason: `neither escape nor a trap within ${maxIter} steps` });
}
function trappedRect(Z, C, bits, maxPeriod) {
  for (const grow of [Q(3, 2), Q(3)]) {
    const w = Z.width.compareTo(Z.height) > 0 ? Z.width : Z.height;
    const r = w.multiply(grow).add(new Rational(1n, 1n << BigInt(bits - 8)));
    const ctr = Z.center;
    const B = new Rect2({ lo: ctr.re.subtract(r), hi: ctr.re.add(r) }, { lo: ctr.im.subtract(r), hi: ctr.im.add(r) });
    let W = B;
    for (let p = 1;p <= maxPeriod; p++) {
      W = W.mul(W).add(C).round(bits);
      if (W.normRange().hi.compareTo(Q(16)) > 0)
        break;
      if (strictlyInside(W, B))
        return p;
    }
  }
  return 0;
}
var strictlyInside = (A, B) => A.re.lo.compareTo(B.re.lo) > 0 && A.re.hi.compareTo(B.re.hi) < 0 && A.im.lo.compareTo(B.im.lo) > 0 && A.im.hi.compareTo(B.im.hi) < 0;
function juliaPoint(c, z0, { maxIter = 500, bits = 128, maxPeriod = 16 } = {}) {
  const C = Rect2.from(Complex2.from(c));
  let Z = Rect2.from(Complex2.from(z0));
  const cn = C.normRange().hi;
  const R2 = cn.compareTo(Q(4)) > 0 ? cn : Q(4);
  for (let n = 0;n <= maxIter; n++) {
    if (n)
      Z = Z.mul(Z).add(C).round(bits);
    if (Z.normRange().lo.compareTo(R2) > 0)
      return Object.freeze({ verdict: "outside", reason: `|z_${n}| > max(2, |c|), after which the orbit escapes`, escape: n });
    if (n >= 16 && (n & n - 1) === 0) {
      const p = trappedRect(Z, C, bits, maxPeriod);
      if (p)
        return Object.freeze({ verdict: "inside", reason: `the orbit enters a box that ${p} step${p === 1 ? "" : "s"} carry into itself, so it stays bounded`, period: p });
    }
  }
  return Object.freeze({ verdict: "undecided", reason: `neither escape nor a trap within ${maxIter} steps` });
}
export {
  Affine,
  ChaosError,
  DigitCantor,
  Elementary,
  Flow,
  Horseshoe,
  IFS,
  IteratedMap,
  LSystem,
  Life,
  PixelGrid,
  PlaneMap,
  Q3,
  TorusMap,
  attractors,
  bifurcationDiagram,
  bifurcationPoint,
  boxCounting,
  cantor,
  catMap,
  doubling,
  elementary,
  flow,
  henon,
  horseshoe,
  invariantDensity,
  itinerary,
  julia,
  juliaPoint,
  kneading,
  life,
  logistic,
  lorenz,
  lsystem,
  lsystems,
  lyapunov,
  lyapunovExponent,
  mandelbrot,
  mandelbrotPoint,
  map,
  moran,
  newtonBasins,
  patterns,
  pendulum,
  periodDoubling,
  periodicWindow,
  plan,
  planeMap,
  quadratic,
  rossler,
  seeded,
  sensitivity,
  sharkovskii,
  showRows,
  standardMap,
  superstable,
  tent,
  torusMap,
  vanDerPol
};

//# debugId=6B7D28E3F029FF3264756E2164756E21
//# sourceMappingURL=chunk-j3n4bxw3.js.map
