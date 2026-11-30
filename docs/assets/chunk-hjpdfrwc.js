import {
  Rational,
  RationalInterval,
  Region3
} from "./chunk-mzfj4et8.js";
import {
  resultant2
} from "./chunk-5vnmq6t1.js";
import {
  ring2,
  gcd3,
  squareFree3,
  integerPrimitive2,
  factor2,
  fractions2,
  ideal2
} from "./chunk-48tcs111.js";
import {
  enclose2,
  constants2,
  num2,
  v2,
  op2,
  call2,
  toRational2,
  parse3,
  freeVariables2,
  format2,
  simplify3,
  derivative2,
  encloseAst2,
  zeros4,
  field2,
  quad1,
  fn2
} from "./chunk-jd3f32ev.js";
import {
  countRoots2,
  partialFractions3
} from "./chunk-cbv3bcfv.js";
import"./chunk-f4s31n8j.js";
import {
  isolate2
} from "./chunk-r4mdgpy0.js";

// ../shelf/symbolic/src/expr.js
class SymbolicError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "SymbolicError";
    this.code = code;
  }
}
var refuse = (code, message) => {
  throw new SymbolicError(code, message);
};

class Expr {
  constructor(tree) {
    this.tree = tree;
    Object.freeze(this);
  }
  toString() {
    return format2(this.tree);
  }
  toTeX() {
    return toTeX(this.tree);
  }
  toJSON() {
    return this.toString();
  }
  get variables() {
    return [...freeVariables2(this.tree)].sort();
  }
  subs(map) {
    return new Expr(substitute(this.tree, map));
  }
  diff(name = "x") {
    return new Expr(simplify3(derivative2(this.tree, name)));
  }
  evaluate(values = {}, bits = 64) {
    return evaluate(this.tree, values, bits);
  }
  approx(values = {}) {
    const iv = evaluate(this.tree, values, 80);
    return iv.low.add(iv.high).toNumber() / 2;
  }
  same(other) {
    return format2(this.tree) === format2(tree(other));
  }
}
function tree(x) {
  if (x instanceof Expr)
    return x.tree;
  if (typeof x === "string")
    return parse3(x);
  if (x instanceof Rational || typeof x === "number" || typeof x === "bigint")
    return num2(toRational2(x));
  if (x && typeof x === "object" && typeof x.type === "string")
    return x;
  throw new TypeError("expected an expression: text, an Expr, a number or a tree");
}
var sym = (x) => x instanceof Expr ? x : new Expr(tree(x));
var key = (t) => format2(t);
var ZERO = new Rational(0n);
var ONE = new Rational(1n);
var Q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
var isNum = (t, q) => t.type === "num" && (q === undefined || t.value.equals(toRational2(q)));
function substitute(t, map) {
  const m = map instanceof Map ? map : new Map(Object.entries(map));
  const go = (n) => {
    if (n.type === "var")
      return m.has(n.name) ? tree(m.get(n.name)) : n;
    if (n.args) {
      const args = n.args.map(go);
      return args.every((a, i) => a === n.args[i]) ? n : { ...n, args };
    }
    return n;
  };
  return go(tree(t));
}
function* subtrees(t) {
  yield t;
  if (t.args)
    for (const a of t.args)
      yield* subtrees(a);
}
var variablesOf = (t) => [...freeVariables2(tree(t))].sort();
var IvClass = null;
var point = (q) => {
  IvClass ??= encloseAst2(num2(0), {}).constructor;
  return IvClass.point(q);
};
function evaluate(t, values = {}, bits = 64) {
  const env = {};
  for (const [k, val] of Object.entries(values))
    env[k] = point(toRational2(val));
  return encloseAst2(tree(t), env, bits).toRationalInterval();
}
var TEX_FN = { sin: "\\sin", cos: "\\cos", tan: "\\tan", exp: "\\exp", ln: "\\ln", log: "\\ln", sinh: "\\sinh", cosh: "\\cosh", tanh: "\\tanh", atan: "\\arctan", asin: "\\arcsin", acos: "\\arccos", min: "\\min", max: "\\max", gamma: "\\Gamma" };
var GREEK = new Set(["alpha", "beta", "gamma", "delta", "epsilon", "theta", "lambda", "mu", "nu", "rho", "sigma", "tau", "phi", "omega"]);
var texName = (name) => {
  const m = /^([A-Za-z]+?)_?(\d+)?$/.exec(name);
  const base = m ? m[1] : name;
  const b = GREEK.has(base) ? `\\${base}` : base.length > 1 ? `\\mathrm{${base.replace(/_/g, "\\_")}}` : base;
  return m && m[2] ? `${b}_{${m[2]}}` : b;
};
function toTeX(t) {
  const P = { "+": 1, "-": 1, "*": 2, "/": 2, neg: 3, "^": 4 };
  const go = (n, outer = 0, right = false) => {
    let s;
    let p = 5;
    switch (n.type) {
      case "num": {
        const q = n.value;
        const a = q.numerator < 0n ? -q.numerator : q.numerator;
        s = q.denominator === 1n ? `${a}` : `\\frac{${a}}{${q.denominator}}`;
        if (q.numerator < 0n) {
          s = `-${s}`;
          p = 3;
        }
        break;
      }
      case "var":
        s = texName(n.name);
        break;
      case "const":
        s = n.name === "pi" ? "\\pi" : "e";
        break;
      case "call": {
        const a = n.args.map((x) => go(x));
        if (n.name === "sqrt")
          s = `\\sqrt{${a[0]}}`;
        else if (n.name === "cbrt")
          s = `\\sqrt[3]{${a[0]}}`;
        else if (n.name === "abs")
          s = `\\left|${a[0]}\\right|`;
        else if (n.name === "exp") {
          s = `e^{${a[0]}}`;
          p = 4;
        } else
          s = `${TEX_FN[n.name] ?? `\\operatorname{${n.name}}`}\\left(${a.join(", ")}\\right)`;
        break;
      }
      case "op": {
        p = P[n.op];
        const [a, b] = n.args;
        if (n.op === "neg")
          s = `-${go(a, 3)}`;
        else if (n.op === "/") {
          s = `\\frac{${go(a)}}{${go(b)}}`;
          p = 5;
        } else if (n.op === "^") {
          if (isNum(b, "1/2")) {
            s = `\\sqrt{${go(a)}}`;
            p = 5;
          } else {
            if (a.type === "call" && TEX_FN[a.name] && a.name !== "exp" && b.type === "num" && b.value.numerator > 0n) {
              s = `${TEX_FN[a.name]}^{${go(b)}}\\left(${a.args.map((x) => go(x)).join(", ")}\\right)`;
              p = 5;
            } else {
              const base = a.type === "call" && a.name !== "sqrt" && a.name !== "abs" ? `\\left(${go(a)}\\right)` : go(a, 5);
              s = `${base}^{${go(b)}}`;
            }
          }
        } else if (n.op === "*") {
          const l = go(a, 2);
          const r = go(b, 2, true);
          const digit = /^[-\d]/.test(r) || b.type === "num";
          s = digit ? `${l} \\cdot ${r}` : `${l}\\,${r}`;
        } else
          s = `${go(a, 1)} ${n.op} ${go(b, 1, n.op === "-")}`;
        break;
      }
    }
    return p < outer || right && p === outer && (outer === 1 || outer === 2) ? `\\left(${s}\\right)` : s;
  };
  return go(tree(t));
}

// ../shelf/symbolic/src/assume.js
var R_ALL = { lo: null, hi: null, lc: false, hc: false };
var pt = (q) => ({ lo: q, hi: q, lc: true, hc: true });
var cmp = (a, b) => a.compareTo(b);
var BIG = Q(64);
var rNeg = (a) => ({ lo: a.hi === null ? null : a.hi.negate(), hi: a.lo === null ? null : a.lo.negate(), lc: a.hc, hc: a.lc });
var rAdd = (a, b) => ({
  lo: a.lo === null || b.lo === null ? null : a.lo.add(b.lo),
  hi: a.hi === null || b.hi === null ? null : a.hi.add(b.hi),
  lc: a.lo !== null && b.lo !== null && a.lc && b.lc,
  hc: a.hi !== null && b.hi !== null && a.hc && b.hc
});
var ends = (a) => [
  a.lo === null ? { s: -1, c: false } : { s: 0, v: a.lo, c: a.lc },
  a.hi === null ? { s: 1, c: false } : { s: 0, v: a.hi, c: a.hc }
];
var sgn = (e) => e.s !== 0 ? e.s : cmp(e.v, ZERO);
function endMul(x, y) {
  const sx = sgn(x);
  const sy = sgn(y);
  if (sx === 0 || sy === 0)
    return { s: 0, v: ZERO, c: sx === 0 && x.c || sy === 0 && y.c };
  if (x.s !== 0 || y.s !== 0)
    return { s: sx * sy, c: false };
  return { s: 0, v: x.v.multiply(y.v), c: x.c && y.c };
}
var endCmp = (x, y) => x.s !== y.s ? x.s - y.s : x.s !== 0 ? 0 : cmp(x.v, y.v);
function rMul(a, b) {
  const cs = [];
  for (const x of ends(a))
    for (const y of ends(b))
      cs.push(endMul(x, y));
  let lo = cs[0];
  let hi = cs[0];
  for (const c of cs.slice(1)) {
    const l = endCmp(c, lo);
    if (l < 0)
      lo = c;
    else if (l === 0 && c.c)
      lo = c;
    const h = endCmp(c, hi);
    if (h > 0)
      hi = c;
    else if (h === 0 && c.c)
      hi = c;
  }
  return { lo: lo.s ? null : lo.v, hi: hi.s ? null : hi.v, lc: !lo.s && lo.c, hc: !hi.s && hi.c };
}
var isPos = (a) => a.lo !== null && (cmp(a.lo, ZERO) > 0 || cmp(a.lo, ZERO) === 0 && !a.lc);
var isNeg = (a) => a.hi !== null && (cmp(a.hi, ZERO) < 0 || cmp(a.hi, ZERO) === 0 && !a.hc);
var isNonNeg = (a) => a.lo !== null && cmp(a.lo, ZERO) >= 0;
var isNonPos = (a) => a.hi !== null && cmp(a.hi, ZERO) <= 0;
function rRecip(a) {
  if (isPos(a)) {
    return { lo: a.hi === null ? ZERO : ONE.divide(a.hi), lc: a.hi !== null && a.hc, hi: cmp(a.lo, ZERO) === 0 ? null : ONE.divide(a.lo), hc: cmp(a.lo, ZERO) !== 0 && a.lc };
  }
  if (isNeg(a))
    return rNeg(rRecip(rNeg(a)));
  return null;
}
function rAbs(a) {
  if (isNonNeg(a))
    return a;
  if (isNonPos(a))
    return rNeg(a);
  const n = rNeg(a);
  const hi = a.hi === null || n.hi === null ? null : cmp(a.hi, n.hi) >= 0 ? a.hi : n.hi;
  const hc = hi !== null && (a.hi !== null && cmp(a.hi, hi) === 0 && a.hc || n.hi !== null && cmp(n.hi, hi) === 0 && n.hc);
  return { lo: ZERO, lc: true, hi, hc };
}
function rPowInt(a, k) {
  if (k === 0)
    return pt(ONE);
  if (k < 0) {
    const p = rPowInt(a, -k);
    return p && rRecip(p);
  }
  const mono = (r) => ({ lo: r.lo === null ? null : r.lo.pow(k), hi: r.hi === null ? null : r.hi.pow(k), lc: r.lc, hc: r.hc });
  return k % 2 === 1 ? mono(a) : mono(rAbs(a));
}
function increasing(name, a, floor = null, ceil = null) {
  const at = (q, low) => {
    const iv = enclose2[name](q, 48);
    return low ? iv.low : iv.high;
  };
  const tame = (q) => q !== null && cmp(q.abs(), BIG) <= 0;
  const lo = tame(a.lo) ? at(a.lo, true) : floor;
  const hi = tame(a.hi) ? at(a.hi, false) : ceil;
  return { lo, hi, lc: tame(a.lo) && a.lc, hc: tame(a.hi) && a.hc };
}
var PI = constants2.pi(40);
var E = constants2.e(40);
var HALF_PI = { lo: PI.low.divide(Q(2)), hi: PI.high.divide(Q(2)) };
function rangeOf(t, vars) {
  const go = (n) => {
    switch (n.type) {
      case "num":
        return pt(n.value);
      case "var":
        return vars.get(n.name)?.range ?? R_ALL;
      case "const":
        return n.name === "pi" ? { lo: PI.low, hi: PI.high, lc: false, hc: false } : { lo: E.low, hi: E.high, lc: false, hc: false };
      case "op": {
        if (n.op === "^")
          return power(n);
        const a = go(n.args[0]);
        if (!a)
          return null;
        if (n.op === "neg")
          return rNeg(a);
        if (n.op === "*" && key(n.args[0]) === key(n.args[1]))
          return rPowInt(a, 2);
        const b = go(n.args[1]);
        if (!b)
          return null;
        if (n.op === "+")
          return rAdd(a, b);
        if (n.op === "-")
          return rAdd(a, rNeg(b));
        if (n.op === "*")
          return rMul(a, b);
        const r = rRecip(b);
        return r && rMul(a, r);
      }
      case "call":
        return fn(n);
    }
    return null;
  };
  const power = (n) => {
    const a = go(n.args[0]);
    if (!a)
      return null;
    const e = n.args[1];
    const q = constantOf(e);
    if (q && q.denominator === 1n && q.numerator >= -4096n && q.numerator <= 4096n)
      return rPowInt(a, Number(q.numerator));
    const POS = { lo: ZERO, hi: null, lc: false, hc: false };
    const NONNEG = { lo: ZERO, hi: null, lc: true, hc: false };
    if (isPos(a))
      return POS;
    if (!q)
      return null;
    const up = q.numerator > 0n;
    if (q.denominator % 2n === 0n)
      return up ? NONNEG : POS;
    if (q.numerator % 2n === 0n)
      return up ? NONNEG : POS;
    if (isNeg(a))
      return rNeg(POS);
    if (up && isNonNeg(a))
      return NONNEG;
    if (up && isNonPos(a))
      return rNeg(NONNEG);
    return null;
  };
  const fn = (n) => {
    const a = go(n.args[0]);
    if (!a)
      return null;
    switch (n.name) {
      case "exp": {
        const r = increasing("exp", a, ZERO, null);
        return r.lo === null || cmp(r.lo, ZERO) <= 0 ? { ...r, lo: ZERO, lc: false } : r;
      }
      case "ln":
      case "log":
        if (!isNonNeg(a))
          return null;
        if (cmp(a.lo, ZERO) === 0)
          return increasing("log", { ...a, lo: null, lc: false });
        return increasing("log", a);
      case "sqrt":
        if (!isNonNeg(a))
          return a.hi !== null && cmp(a.hi, ZERO) < 0 ? null : { lo: ZERO, hi: null, lc: true, hc: false };
        return increasing("sqrt", a);
      case "cbrt":
        return increasing("cbrt", a);
      case "atan":
        return increasing("atan", a, HALF_PI.hi.negate(), HALF_PI.hi);
      case "tanh":
        return increasing("tanh", a, Q(-1), ONE);
      case "erf":
        return increasing("erf", a, Q(-1), ONE);
      case "sinh":
        return increasing("sinh", a);
      case "cosh": {
        const r = increasing("cosh", rAbs(a));
        return { ...r, lo: r.lo ?? ONE, lc: r.lo !== null && r.lc };
      }
      case "abs":
        return rAbs(a);
      case "sin":
      case "cos": {
        if (a.lo !== null && a.hi !== null && cmp(a.hi.subtract(a.lo), Q(6)) < 0 && cmp(a.lo.abs(), BIG) <= 0 && cmp(a.hi.abs(), BIG) <= 0) {
          const iv = enclose2[n.name](cmp(a.lo, a.hi) === 0 ? a.lo : new RationalInterval(a.lo, a.hi), 48);
          return { lo: iv.low, hi: iv.high, lc: true, hc: true };
        }
        return { lo: Q(-1), hi: ONE, lc: true, hc: true };
      }
      case "asin":
        return { lo: HALF_PI.hi.negate(), hi: HALF_PI.hi, lc: true, hc: true };
      case "acos":
        return { lo: ZERO, hi: PI.high, lc: true, hc: true };
      case "min":
      case "max": {
        const b = go(n.args[1]);
        if (!b)
          return null;
        const pick = (x, y, xc, yc, low) => {
          if (x === null || y === null)
            return n.name === "min" === low ? [null, false] : x === null ? [y, yc] : [x, xc];
          const c = cmp(x, y);
          const first = n.name === "min" ? c <= 0 : c >= 0;
          return first ? [x, c === 0 ? xc || yc : xc] : [y, yc];
        };
        const [lo, lc] = pick(a.lo, b.lo, a.lc, b.lc, true);
        const [hi, hc] = pick(a.hi, b.hi, a.hc, b.hc, false);
        return { lo, hi, lc, hc };
      }
    }
    return null;
  };
  try {
    return go(t);
  } catch (e) {
    if (e instanceof RangeError || e?.name === "AnalyticError")
      return null;
    throw e;
  }
}
function constantOf(t) {
  switch (t.type) {
    case "num":
      return t.value;
    case "op": {
      const a = t.args.map(constantOf);
      if (a.some((q) => q === null))
        return null;
      switch (t.op) {
        case "+":
          return a[0].add(a[1]);
        case "-":
          return a[0].subtract(a[1]);
        case "*":
          return a[0].multiply(a[1]);
        case "/":
          return a[1].equals(ZERO) ? null : a[0].divide(a[1]);
        case "neg":
          return a[0].negate();
        case "^": {
          if (a[1].denominator !== 1n)
            return null;
          const k = Number(a[1].numerator);
          if (Math.abs(k) > 4096 || k <= 0 && a[0].equals(ZERO))
            return null;
          return a[0].pow(k);
        }
      }
    }
  }
  return null;
}
var WORDS = {
  real: {},
  positive: { lo: ZERO, lc: false },
  negative: { hi: ZERO, hc: false },
  nonnegative: { lo: ZERO, lc: true },
  nonpositive: { hi: ZERO, hc: true },
  integer: { integer: true },
  nonzero: { nonzero: true }
};
function readFact(spec, name) {
  const fact = { range: { ...R_ALL }, integer: false, nonzero: false, region: null };
  const tighten = (f) => {
    if (f.integer)
      fact.integer = true;
    if (f.nonzero)
      fact.nonzero = true;
    if (f.lo !== undefined && (fact.range.lo === null || cmp(f.lo, fact.range.lo) > 0 || cmp(f.lo, fact.range.lo) === 0 && !f.lc)) {
      fact.range.lo = f.lo;
      fact.range.lc = f.lc;
    }
    if (f.hi !== undefined && (fact.range.hi === null || cmp(f.hi, fact.range.hi) < 0 || cmp(f.hi, fact.range.hi) === 0 && !f.hc)) {
      fact.range.hi = f.hi;
      fact.range.hc = f.hc;
    }
  };
  const one = (s) => {
    if (s instanceof RationalInterval)
      return tighten({ lo: s.low, lc: true, hi: s.high, hc: true });
    if (s instanceof Region3)
      return fromRegion(s);
    if (Array.isArray(s) && s.length === 2)
      return tighten({ lo: toRational2(s[0]), lc: true, hi: toRational2(s[1]), hc: true });
    if (typeof s !== "string")
      throw new TypeError(`cannot read the assumption on ${name}`);
    for (const part of s.split(/\s*(?:,(?![^[(]*[\])])|\band\b)\s*/).filter(Boolean)) {
      const words = part.trim().split(/\s+/);
      if (words.every((w) => WORDS[w.toLowerCase()])) {
        for (const w of words)
          tighten(WORDS[w.toLowerCase()]);
        continue;
      }
      const c = /^(?:[A-Za-z_]\w*\s*)?(>=|<=|>|<|!=)\s*(.+)$/.exec(part.trim());
      if (c) {
        const q = constantOf(tree(c[2]));
        if (q === null)
          throw new SyntaxError(`the bound in "${part}" must be an exact number`);
        if (c[1] === ">")
          tighten({ lo: q, lc: false });
        else if (c[1] === ">=")
          tighten({ lo: q, lc: true });
        else if (c[1] === "<")
          tighten({ hi: q, hc: false });
        else if (c[1] === "<=")
          tighten({ hi: q, hc: true });
        else if (q.equals(ZERO))
          tighten({ nonzero: true });
        else
          throw new SyntaxError(`only "!= 0" is understood, not "${part}"`);
        continue;
      }
      const iv = /^(?:in\s*)?([[(])\s*([^,]+),\s*([^\])]+)([\])])$/.exec(part.trim());
      if (iv) {
        tighten({ lo: constantOf(tree(iv[2])), lc: iv[1] === "[", hi: constantOf(tree(iv[3])), hc: iv[4] === "]" });
        continue;
      }
      if (part.includes(":")) {
        fromRegion(Region3.parse(part, { variable: name }));
        continue;
      }
      throw new SyntaxError(`cannot read the assumption "${part}" on ${name}`);
    }
  };
  const fromRegion = (region) => {
    const W = Q(10n ** 9n);
    const pieces = region.intervals(W.negate(), W);
    if (!pieces.length)
      throw new RangeError(`the region for ${name} is empty`);
    const first = pieces[0];
    const last = pieces[pieces.length - 1];
    const lo = first.lo === null || cmp(first.lo, W.negate()) <= 0 ? undefined : first.lo;
    const hi = last.hi === null || cmp(last.hi, W) >= 0 ? undefined : last.hi;
    tighten({ ...lo === undefined ? {} : { lo, lc: !first.loStrict }, ...hi === undefined ? {} : { hi, hc: !last.hiStrict } });
    fact.region = region;
    if (!region.contains(ZERO))
      fact.nonzero = true;
  };
  for (const s of Array.isArray(spec) && !(spec.length === 2 && typeof spec[0] !== "string") ? spec : [spec])
    one(s);
  const r = fact.range;
  if (r.lo !== null && r.hi !== null && (cmp(r.lo, r.hi) > 0 || cmp(r.lo, r.hi) === 0 && !(r.lc && r.hc)))
    throw new RangeError(`the assumptions on ${name} cannot all hold`);
  return fact;
}
var factorHook = null;
var setFactorHook = (f) => {
  factorHook = f;
};
var definiteHook = null;
var setDefiniteHook = (f) => {
  definiteHook = f;
};
var zeroHook = null;
var setZeroHook = (f) => {
  zeroHook = f;
};
var SAMPLE = [Q(1, 2), Q(-2, 3), Q(3, 2), Q(-7, 4), Q(5, 3), Q(2), Q(-1), Q(3), Q(1, 3), Q(-5, 2), Q(7, 5), Q(4), Q(-1, 5), Q(9, 7), Q(11, 3), Q(-3)];
var SAMPLE_INT = [1, 2, 3, -1, -2, 5, 0, 7, -3, 4, 11, -5, 6].map((n) => Q(n));
var UNIT = [Q(1, 2), Q(1, 3), Q(2, 3), Q(1, 5), Q(3, 4), Q(2, 7), Q(5, 6), Q(1, 9), Q(7, 11), Q(3, 5)];

class Assumptions {
  constructor(spec = {}) {
    this.vars = new Map;
    for (const [name, s] of Object.entries(spec))
      this.vars.set(name, readFact(s, name));
    Object.freeze(this);
  }
  and(spec) {
    const out = new Assumptions;
    for (const [k, f] of this.vars)
      out.vars.set(k, f);
    for (const [name, s] of Object.entries(spec)) {
      const f = readFact(s, name);
      const old = out.vars.get(name);
      if (old) {
        const both = readFact([describeRange(old.range), describeRange(f.range)].filter(Boolean).join(", ") || "real", name);
        both.integer = old.integer || f.integer;
        both.nonzero = old.nonzero || f.nonzero;
        both.region = f.region ?? old.region;
        out.vars.set(name, both);
      } else
        out.vars.set(name, f);
    }
    return out;
  }
  get size() {
    return this.vars.size;
  }
  range(x) {
    const r = rangeOf(tree(x), this.vars);
    return r && { lo: r.lo, hi: r.hi, loClosed: r.lc, hiClosed: r.hc };
  }
  sign(x) {
    const t = tree(x);
    let s = this.#signOf(t);
    if (s === "unknown" || s === "nonnegative" || s === "nonpositive") {
      let f = null;
      try {
        f = factorHook?.(t, this);
      } catch {
        f = null;
      }
      if (f && key(f) !== key(t)) {
        const s2 = this.#signOf(f);
        if (s2 !== "unknown" && (s === "unknown" || s2 === "positive" || s2 === "negative" || s2 === "zero"))
          s = s2;
      }
    }
    if (s === "unknown" || s === "nonnegative" || s === "nonpositive") {
      try {
        s = definiteHook?.(t, this) ?? s;
      } catch {}
    }
    return s;
  }
  #signOf(t) {
    if (t.type === "var" && this.vars.get(t.name)?.nonzero) {
      const r = this.vars.get(t.name).range;
      if (isNonNeg(r))
        return "positive";
      if (isNonPos(r))
        return "negative";
      return "nonzero";
    }
    const r = rangeOf(t, this.vars);
    if (!r)
      return "unknown";
    if (r.lo !== null && r.hi !== null && cmp(r.lo, ZERO) === 0 && cmp(r.hi, ZERO) === 0)
      return "zero";
    if (isPos(r))
      return "positive";
    if (isNeg(r))
      return "negative";
    if (isNonNeg(r))
      return "nonnegative";
    if (isNonPos(r))
      return "nonpositive";
    return "unknown";
  }
  isInteger(x) {
    const go = (n) => {
      if (n.type === "num")
        return n.value.denominator === 1n;
      if (n.type === "var")
        return this.vars.get(n.name)?.integer === true;
      if (n.type === "op") {
        if (n.op === "+" || n.op === "-" || n.op === "*" || n.op === "neg")
          return n.args.every(go);
        if (n.op === "^")
          return go(n.args[0]) && n.args[1].type === "num" && n.args[1].value.denominator === 1n && n.args[1].value.numerator >= 0n;
      }
      return false;
    };
    return go(tree(x));
  }
  proves(condition) {
    const c = typeof condition === "string" ? parseCondition(condition) : condition;
    if (c.op === "integer")
      return this.isInteger(c.lhs) ? true : null;
    const d = c.rhs && !(c.rhs.type === "num" && c.rhs.value.equals(ZERO)) ? { type: "op", op: "-", args: [c.lhs, c.rhs] } : c.lhs;
    let s = this.sign(d);
    if (s === "unknown" || (c.op === "=" || c.op === "!=") && (s === "nonnegative" || s === "nonpositive")) {
      const z = zeroHook?.(d, this);
      if (z === true)
        s = "zero";
      else if (z === "nonzero" && s === "unknown")
        s = "nonzero";
    }
    const yes = { ">": ["positive"], "<": ["negative"], ">=": ["positive", "nonnegative", "zero"], "<=": ["negative", "nonpositive", "zero"], "!=": ["positive", "negative", "nonzero"], "=": ["zero"] }[c.op];
    const no = { ">": ["negative", "nonpositive", "zero"], "<": ["positive", "nonnegative", "zero"], ">=": ["negative"], "<=": ["positive"], "!=": ["zero"], "=": ["positive", "negative", "nonzero"] }[c.op];
    if (yes.includes(s))
      return true;
    if (no.includes(s))
      return false;
    return null;
  }
  samples(names, count = 8) {
    const out = [];
    names = [...names];
    for (let k = 0;out.length < count && k < count * 4; k++) {
      const env = {};
      let ok = true;
      names.forEach((name, j) => {
        const q = this.#pick(name, k * (2 * j + 1) + 5 * j);
        if (q === null)
          ok = false;
        else
          env[name] = q;
      });
      if (ok)
        out.push(env);
      if (!names.length)
        break;
    }
    return out;
  }
  #pick(name, i) {
    const f = this.vars.get(name);
    if (!f)
      return SAMPLE[i % SAMPLE.length];
    const { lo, hi, lc, hc } = f.range;
    const inside = (q) => (lo === null || cmp(q, lo) > 0 || lc && cmp(q, lo) === 0) && (hi === null || cmp(q, hi) < 0 || hc && cmp(q, hi) === 0) && !(f.nonzero && q.equals(ZERO)) && (!f.region || f.region.contains(q));
    if (f.integer) {
      for (let j = 0;j < SAMPLE_INT.length; j++) {
        const q = SAMPLE_INT[(i + j) % SAMPLE_INT.length];
        if (inside(q))
          return q;
      }
      for (let j = 0;j < 40; j++) {
        const base = lo !== null ? lo.add(Q(j + i % 5 + 1)) : hi !== null ? hi.subtract(Q(j + i % 5 + 1)) : Q(j);
        const q = Q(base.numerator / base.denominator);
        if (inside(q))
          return q;
      }
      return null;
    }
    for (let j = 0;j < UNIT.length; j++) {
      const u = UNIT[(i + j) % UNIT.length];
      let q;
      if (lo !== null && hi !== null)
        q = lo.add(hi.subtract(lo).multiply(u));
      else if (lo !== null)
        q = lo.add(u.multiply(Q(1 + (i + j) % 4)));
      else if (hi !== null)
        q = hi.subtract(u.multiply(Q(1 + (i + j) % 4)));
      else
        q = SAMPLE[(i + j) % SAMPLE.length];
      if (inside(q))
        return q;
    }
    return lo !== null && hi !== null && cmp(lo, hi) === 0 ? lo : null;
  }
  toString() {
    const parts = [];
    for (const [name, f] of this.vars) {
      const bits = [];
      const d = describeRange(f.range, name);
      if (d)
        bits.push(d);
      if (f.integer)
        bits.push(`${name} an integer`);
      if (f.nonzero && !d)
        bits.push(`${name} != 0`);
      parts.push(bits.join(", ") || `${name} real`);
    }
    return parts.join("; ");
  }
}
function describeRange(r, name = "") {
  const out = [];
  if (r.lo !== null)
    out.push(`${name} ${r.lc ? ">=" : ">"} ${fmt(r.lo)}`.trim());
  if (r.hi !== null)
    out.push(`${name} ${r.hc ? "<=" : "<"} ${fmt(r.hi)}`.trim());
  return out.join(", ");
}
var fmt = (q) => q.denominator === 1n ? `${q.numerator}` : `${q.numerator}/${q.denominator}`;
var assume = (spec) => spec instanceof Assumptions ? spec : new Assumptions(spec ?? {});
function parseCondition(text) {
  if (typeof text !== "string")
    return text;
  const i = /^\s*integer\s*\((.*)\)\s*$/.exec(text);
  if (i)
    return { op: "integer", lhs: tree(i[1]), text };
  const m = /^(.*?)(>=|<=|!=|==|=|>|<)(.*)$/.exec(text);
  if (!m)
    throw new SyntaxError(`a condition needs a comparison: ${text}`);
  return { op: m[2] === "==" ? "=" : m[2], lhs: tree(m[1]), rhs: tree(m[3]), text };
}
function formatCondition(c) {
  if (c.op === "integer")
    return `integer(${key(c.lhs)})`;
  return `${key(c.lhs)} ${c.op} ${key(c.rhs)}`;
}
var substituteCondition = (c, map) => ({ op: c.op, lhs: substitute(c.lhs, map), ...c.rhs ? { rhs: substitute(c.rhs, map) } : {} });

// ../shelf/symbolic/src/normal.js
var gcdInt = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var lcmOf = (set) => [...set].reduce((l, q) => l / gcdInt(l, q) * q, 1);
var small = (n, what) => {
  if (n > 100000n || n < -100000n)
    refuse("too-large", `${what} ${n} is too large to work with`);
  return Number(n);
};
var fpow = (E, f, n) => n === 0 ? E.F.one : n < 0 ? f.inv().pow(-n) : f.pow(n);
var E_AST = { type: "const", name: "e" };
var PI_AST = { type: "const", name: "pi" };
function factorInt(n) {
  const out = [];
  let p = 2n;
  while (p * p <= n && p < 200000n) {
    let e = 0;
    while (n % p === 0n) {
      n /= p;
      e++;
    }
    if (e)
      out.push([p, e]);
    p += p === 2n ? 1n : 2n;
  }
  if (n > 1n)
    out.push([n, 1]);
  return out;
}
var SIN12 = ["0", "(sqrt(6) - sqrt(2))/4", "1/2", "sqrt(2)/2", "sqrt(3)/2", "(sqrt(6) + sqrt(2))/4", "1"];
function sin12(k) {
  k = (k % 24 + 24) % 24;
  if (k > 12)
    return op2("neg", sin12(k - 12));
  if (k > 6)
    return sin12(12 - k);
  return parse3(SIN12[k]);
}
var plus = (out, t, sign = 1) => {
  if (out === null)
    return sign > 0 ? t : op2("neg", t);
  if (t.type === "op" && (t.op === "+" || t.op === "-"))
    return plus(plus(out, t.args[0], sign), t.args[1], t.op === "+" ? sign : -sign);
  if (t.type === "op" && t.op === "neg")
    return plus(out, t.args[0], -sign);
  return op2(sign > 0 ? "+" : "-", out, t);
};
var times = (c, t) => {
  const fs = [];
  const flat = (u) => u.type === "op" && u.op === "*" ? u.args.forEach(flat) : fs.push(u);
  flat(t);
  return fs.reduce((acc, f) => op2("*", acc, f), num2(c));
};
var scaleTree = (c, t) => {
  if (c.equals(ONE))
    return t;
  if (c.equals(Q(-1)))
    return op2("neg", t);
  if (c.denominator === 1n)
    return times(c, t);
  const top = c.numerator === 1n ? t : c.numerator === -1n ? op2("neg", t) : times(new Rational(c.numerator), t);
  return op2("/", top, num2(c.denominator));
};

class Ctx {
  constructor(A, opts, cache) {
    this.A = A;
    this.opts = opts;
    this.cache = cache;
    this.kernels = [];
    this.index = new Map;
    this.vars = new Set;
  }
  kernel(k, init) {
    let rec = this.index.get(k);
    if (!rec) {
      rec = { idx: this.kernels.length, key: k, name: `zz_k${this.kernels.length}`, qs: new Set([1]), ...init };
      this.kernels.push(rec);
      this.index.set(k, rec);
    }
    return rec;
  }
  sub(t) {
    const k = key(t);
    let r = this.cache.get(k);
    if (!r)
      this.cache.set(k, r = new Ctx(this.A, this.opts, this.cache).run(t));
    return r;
  }
  run(t) {
    const P = this.prep(t);
    const names = [...this.kernels].reverse().map((k) => k.name).concat([...this.vars].sort());
    const R = ring2(names.length ? names : ["zz_"], { order: "lex" });
    const F = fractions2(R);
    const E = { F, R, dens: [], gen: (name) => F.from(R.gen(name)) };
    let frac = P(E);
    const rels = [];
    for (const k of this.kernels) {
      const r = k.rel?.(E);
      if (r && !r.isZero() && !r.isConstant())
        rels.push(r);
    }
    const reduceParts = (n, d) => {
      if (!rels.length)
        return F.of(n, d);
      const dr = d.rem(rels);
      if (dr.isZero())
        refuse("division-by-zero", "a denominator is identically zero");
      return F.of(n.rem(rels), dr);
    };
    const reduce = (f) => rels.length ? reduceParts(f.num, f.den) : f;
    frac = reduce(frac);
    if (frac.den.length === 1 && !frac.den.isConstant()) {
      const ex = frac.den.leadingExponents();
      let n = frac.num;
      let d = frac.den;
      let changed = false;
      R.vars.forEach((name, i) => {
        const k = this.byName(name);
        if (!ex[i] || !k || k.kind !== "root" || !k.prime)
          return;
        const L = lcmOf(k.qs);
        const up = (L - ex[i] % L) % L;
        if (!up)
          return;
        const g = R.gen(name).pow(up);
        n = n.mul(g);
        d = d.mul(g);
        changed = true;
      });
      if (changed)
        frac = reduceParts(n, d);
    }
    for (const k of this.kernels) {
      if (k.kind !== "root" || !k.prime || lcmOf(k.qs) !== 2 || frac.den.degree(k.name) < 1 || frac.den.length > 12)
        continue;
      const conj = frac.den.subs({ [k.name]: R.gen(k.name).neg() });
      frac = reduceParts(frac.num.mul(conj), frac.den.mul(conj));
    }
    return new Normal(this, E, frac, reduce);
  }
  byName(name) {
    return name.startsWith("zz_k") ? this.kernels[Number(name.slice(4))] : null;
  }
  prep(n) {
    switch (n.type) {
      case "num": {
        const q = n.value;
        return (E) => E.F.from(q);
      }
      case "var":
        this.vars.add(n.name);
        return (E) => E.gen(n.name);
      case "const": {
        const k = this.kernel(n.name, { kind: "opaque", tree: n });
        return (E) => E.gen(k.name);
      }
      case "op":
        return this.prepOp(n);
      case "call":
        return this.prepCall(n);
    }
    return refuse("bad-expression", `cannot read a ${n.type} node`);
  }
  prepOp(n) {
    if (n.op === "^")
      return this.prepPower(n.args[0], n.args[1]);
    const a = this.prep(n.args[0]);
    if (n.op === "neg")
      return (E) => a(E).neg();
    const b = this.prep(n.args[1]);
    switch (n.op) {
      case "+":
        return (E) => a(E).add(b(E));
      case "-":
        return (E) => a(E).sub(b(E));
      case "*":
        return (E) => a(E).mul(b(E));
      case "/":
        return (E) => {
          const d = b(E);
          if (d.isZero())
            refuse("division-by-zero", "division by an expression that is identically zero");
          if (!d.num.isConstant())
            E.dens.push(d.num);
          return a(E).div(d);
        };
    }
    return refuse("bad-expression", `unknown operation ${n.op}`);
  }
  prepPower(base, expo) {
    const en = this.sub(expo);
    const r = en.rational();
    if (r === null)
      return this.powSym(base, en);
    if (r.denominator === 1n) {
      const k = small(r.numerator, "the power");
      const b = this.prep(base);
      return (E) => {
        const f = b(E);
        if (k <= 0 && f.isZero())
          refuse("division-by-zero", k === 0 ? "0^0 is undefined" : "a negative power of zero");
        if (k < 0 && !f.num.isConstant())
          E.dens.push(f.num);
        return fpow(E, f, k);
      };
    }
    return this.rootPow(base, small(r.numerator, "the power"), small(r.denominator, "the root"));
  }
  rootPow(base, p, q) {
    const nb = this.sub(base);
    const b = nb.rational();
    if (b !== null) {
      if (b.equals(ZERO)) {
        if (p < 0)
          refuse("division-by-zero", "a negative power of zero");
        return (E) => E.F.zero;
      }
      let sign = 1;
      let pos = b;
      if (b.numerator < 0n) {
        if (q % 2 === 0)
          refuse("domain", `an even root of the negative number ${b} is not real`);
        sign = p % 2 === 0 ? 1 : -1;
        pos = b.negate();
      }
      let outside = new Rational(1n, pos.denominator);
      const parts = [];
      for (const [prime, e] of factorInt(pos.numerator * pos.denominator ** BigInt(q - 1))) {
        outside = outside.multiply(new Rational(prime ** BigInt(Math.floor(e / q))));
        const r = e % q;
        if (!r)
          continue;
        const g = gcdInt(r, q);
        const k = this.kernel(`root|${prime}`, { kind: "root", base: num2(prime), prime, baseP: (E) => E.F.from(new Rational(prime)) });
        k.rel ??= this.rootRel(k);
        k.qs.add(q / g);
        parts.push({ k, r: r / g, q: q / g });
      }
      const coef = sign < 0 ? outside.negate() : outside;
      return (E) => {
        let f = E.F.from(coef);
        for (const { k, r, q: qq } of parts)
          f = f.mul(E.gen(k.name).pow(r * lcmOf(k.qs) / qq));
        return fpow(E, f, p);
      };
    }
    let inner = nb.tree;
    let front = null;
    let qq = q;
    try {
      const sn = squareFree3(nb.frac.num);
      const sd = squareFree3(nb.frac.den);
      const mults = [...sn.factors, ...sd.factors].map((f) => f.multiplicity);
      const g = mults.reduce((a, m) => gcdInt(a, m), q);
      const c = nb.frac.num.leadingCoefficient().divide(nb.frac.den.leadingCoefficient());
      if (g > 1 && mults.length && (q % 2 === 1 || c.numerator > 0n)) {
        const part = (s) => s.factors.reduce((acc, f) => acc.mul(f.factor.pow(f.multiplicity / g)), nb.E.R.one);
        let W = nb.treeOf(nb.E.F.of(part(sn), part(sd)));
        if (g % 2 === 0)
          W = this.absTree(W);
        inner = W;
        qq = q / g;
        front = c.equals(ONE) ? null : this.rootPow(num2(c), 1, q);
      }
    } catch (e) {
      if (!(e instanceof RangeError))
        throw e;
    }
    if (qq === 1) {
      const w = this.prep(inner);
      return (E) => fpow(E, front ? front(E).mul(w(E)) : w(E), p);
    }
    const innerN = this.sub(inner);
    const baseP = this.prep(innerN.tree);
    const k = this.kernel(`root|${key(innerN.tree)}`, { kind: "root", base: innerN.tree, baseP });
    k.qs.add(qq);
    k.rel ??= this.rootRel(k);
    return (E) => {
      const f = E.gen(k.name).pow(lcmOf(k.qs) / qq);
      return fpow(E, front ? front(E).mul(f) : f, p);
    };
  }
  absFactors(u) {
    const R = u.E.R;
    const deg = (p) => R.vars.reduce((s, name) => s + p.degree(name), 0);
    if (deg(u.frac.num) + deg(u.frac.den) > 12)
      return null;
    let top;
    let bottom;
    try {
      top = factor2(u.frac.num);
      bottom = factor2(u.frac.den);
    } catch (e) {
      if (e instanceof RangeError)
        return null;
      throw e;
    }
    const pieces = [...top.factors.map((f) => [f, 1]), ...bottom.factors.map((f) => [f, -1])];
    if (pieces.length === 1 && pieces[0][0].multiplicity === 1 && pieces[0][1] === 1 && top.unit.divide(bottom.unit).abs().equals(ONE))
      return null;
    const c = top.unit.divide(bottom.unit).abs();
    const parts = pieces.map(([{ factor, multiplicity }, side]) => {
      const t = u.polyTree(integerPrimitive2(factor).primitive);
      const cont = integerPrimitive2(factor).content.abs();
      const inner = multiplicity % 2 === 0 ? this.prep(t) : this.prepCall(call2("abs", t));
      return (E) => fpow(E, inner(E).mul(E.F.from(cont)), side * multiplicity);
    });
    return (E) => parts.reduce((acc, f) => acc.mul(f(E)), E.F.from(c));
  }
  rootRel(k) {
    return (E) => {
      const bf = k.baseP(E);
      return E.R.gen(k.name).pow(lcmOf(k.qs)).mul(bf.den).sub(bf.num);
    };
  }
  absTree(W) {
    const s = this.A.sign(W);
    if (s === "positive" || s === "nonnegative" || s === "zero")
      return W;
    if (s === "negative" || s === "nonpositive")
      return op2("neg", W);
    return call2("abs", W);
  }
  powSym(base, en) {
    const isE = base.type === "const" && base.name === "e";
    const B = isE ? null : this.sub(base).tree;
    if (B && B.type === "num" && B.value.equals(ONE))
      return (E) => E.F.one;
    const opaque = () => {
      const t = isE ? call2("exp", en.tree) : op2("^", B, en.tree);
      const k = this.kernel(`pow|${key(t)}`, { kind: "opaque", tree: t });
      return (E) => E.gen(k.name);
    };
    if (!en.frac.den.isConstant())
      return opaque();
    const dc = en.frac.den.toConstant();
    const parts = [];
    for (const { coefficient, exponents } of en.frac.num.terms()) {
      const c = coefficient.divide(dc);
      if (exponents.every((x) => x === 0)) {
        parts.push(this.prepPower(base, num2(c)));
        continue;
      }
      const gens = en.gens(exponents);
      if (isE && gens.length === 1 && gens[0].power === 1 && gens[0].kernel?.kind === "log") {
        parts.push(this.prepPower(gens[0].kernel.arg, num2(c)));
        continue;
      }
      const m = en.monomialTree(exponents);
      const k = this.kernel(`epow|${B ? key(B) : "e"}|${key(m)}`, { kind: "epow", B, m });
      const p = small(c.numerator, "the power");
      const q = small(c.denominator, "the root");
      k.qs.add(q);
      parts.push((E) => fpow(E, E.gen(k.name), p * lcmOf(k.qs) / q));
    }
    return (E) => parts.reduce((acc, f) => acc.mul(f(E)), E.F.one);
  }
  signed(t) {
    const n = this.sub(t);
    if (n.frac.isZero())
      return { n, zero: true, flipped: false };
    const lead = n.frac.num.leadingCoefficient().divide(n.frac.den.leadingCoefficient());
    if (lead.numerator < 0n)
      return { n: this.sub(n.treeOf(n.frac.neg())), flipped: true };
    return { n, flipped: false };
  }
  prepCall(n) {
    const name = n.name === "ln" ? "log" : n.name;
    const [a] = n.args;
    switch (name) {
      case "sqrt":
        return this.rootPow(a, 1, 2);
      case "cbrt":
        return this.rootPow(a, 1, 3);
      case "exp":
        return this.prepPower(E_AST, a);
      case "log":
        return this.prepLog(a);
      case "abs": {
        const { n: u, zero } = this.signed(a);
        if (zero)
          return (E) => E.F.zero;
        const q = u.rational();
        if (q !== null)
          return (E) => E.F.from(q.abs());
        const split = this.absFactors(u);
        if (split)
          return split;
        const t = this.absTree(u.tree);
        if (t.type !== "call" || t.name !== "abs")
          return this.prep(t);
        const uP = this.prep(u.tree);
        const k = this.kernel(`abs|${key(u.tree)}`, { kind: "abs", tree: t });
        k.rel ??= (E) => {
          const f = uP(E);
          return E.R.gen(k.name).pow(2).mul(f.den.pow(2)).sub(f.num.pow(2));
        };
        return (E) => E.gen(k.name);
      }
      case "tan": {
        const s = this.prepCall(call2("sin", a));
        const c = this.prepCall(call2("cos", a));
        return (E) => {
          const d = c(E);
          if (d.isZero())
            refuse("division-by-zero", "tan at an odd multiple of pi/2");
          if (!d.num.isConstant())
            E.dens.push(d.num);
          return s(E).div(d);
        };
      }
      case "sin":
      case "cos":
        return this.prepTrig(name, a, "sin", "cos", 1);
      case "sinh":
      case "cosh":
      case "tanh": {
        if (this.opts.hyperbolic === "exp") {
          const ex = call2("exp", a);
          const em = call2("exp", op2("neg", a));
          const t = name === "sinh" ? op2("/", op2("-", ex, em), num2(2)) : name === "cosh" ? op2("/", op2("+", ex, em), num2(2)) : op2("/", op2("-", ex, em), op2("+", ex, em));
          return this.prep(t);
        }
        if (name === "tanh") {
          const s = this.prepCall(call2("sinh", a));
          const c = this.prepCall(call2("cosh", a));
          return (E) => s(E).div(c(E));
        }
        return this.prepTrig(name, a, "sinh", "cosh", -1);
      }
    }
    if (name === "asin" || name === "acos" || name === "atan") {
      const exact = this.inverseTrigValue(name, a);
      if (exact)
        return this.prep(exact);
    }
    const args = n.args.map((x) => this.sub(x).tree);
    const t = call2(n.name, ...args);
    const k = this.kernel(`fn|${key(t)}`, { kind: "opaque", tree: t });
    return (E) => E.gen(k.name);
  }
  inverseTrigValue(name, a) {
    const s2 = op2("/", call2("sqrt", num2(2)), num2(2));
    const s3 = op2("/", call2("sqrt", num2(3)), num2(2));
    const t3 = op2("/", call2("sqrt", num2(3)), num2(3));
    const piTimes = (p, q) => p === 0 ? num2(0) : op2("*", num2(Q(p, q)), PI_AST);
    const sine = [[num2(0), 0, 1], [num2(Q(1, 2)), 1, 6], [s2, 1, 4], [s3, 1, 3], [num2(1), 1, 2]];
    const tangent = [[num2(0), 0, 1], [t3, 1, 6], [num2(1), 1, 4], [call2("sqrt", num2(3)), 1, 3]];
    const table = name === "atan" ? tangent : sine;
    const zero = (t) => {
      try {
        return this.sub(t).frac.isZero();
      } catch (e) {
        if (e?.name === "SymbolicError" || e instanceof RangeError)
          return false;
        throw e;
      }
    };
    for (const [w, p, q] of table) {
      for (const sign of p === 0 ? [1] : [1, -1]) {
        if (!zero(sign > 0 ? op2("-", a, w) : op2("+", a, w)))
          continue;
        if (name === "acos")
          return op2("-", piTimes(1, 2), sign > 0 ? piTimes(p, q) : op2("neg", piTimes(p, q)));
        return sign > 0 ? piTimes(p, q) : op2("neg", piTimes(p, q));
      }
    }
    return null;
  }
  trigOf(name, u) {
    const t = u.tree;
    if (t.type === "call" && (t.name === "asin" || t.name === "acos" || t.name === "atan")) {
      const w = t.args[0];
      const root = (sign) => call2("sqrt", op2(sign, num2(1), op2("^", w, num2(2))));
      const table = {
        asin: { sin: w, cos: root("-") },
        acos: { sin: root("-"), cos: w },
        atan: { sin: op2("/", w, root("+")), cos: op2("/", num2(1), root("+")) }
      };
      return table[t.name][name];
    }
    const pi = u.ctx.index.get("pi");
    if (!pi || !u.frac.den.isConstant())
      return null;
    const ip = u.E.R.indexOf(pi.name);
    let q = ZERO;
    for (const term of u.frac.num.terms()) {
      if (term.exponents.every((e, i) => i === ip ? e === 1 : e === 0))
        q = q.add(term.coefficient);
    }
    if (q.equals(ZERO))
      return null;
    q = q.divide(u.frac.den.toConstant());
    const w = op2("-", u.tree, op2("*", num2(q), PI_AST));
    const turns = BigInt(q.divide(Q(2)).floor());
    const r = q.subtract(new Rational(turns * 2n));
    const half = r.multiply(Q(2));
    if (half.denominator === 1n) {
      const quarter = Number(half.numerator);
      const sin = name === "sin";
      const which = sin ? ["sin", "cos", "sin", "cos"][quarter] : ["cos", "sin", "cos", "sin"][quarter];
      const negative = sin ? quarter >= 2 : quarter === 1 || quarter === 2;
      const out = call2(which, w);
      return negative ? op2("neg", out) : out;
    }
    if (r.equals(q))
      return null;
    return call2(name, op2("+", w, op2("*", num2(r), PI_AST)));
  }
  prepTrig(name, a, S, C, pyth) {
    const { n: u, zero, flipped } = this.signed(a);
    const odd = name === S;
    if (zero)
      return (E) => odd ? E.F.zero : E.F.one;
    if (pyth === 1) {
      const special = u.overPi();
      if (special !== null && 12n % special.denominator === 0n) {
        const k = Number(special.numerator * (12n / special.denominator) % 24n);
        const val = this.prep(sin12(odd ? k : k + 6));
        return (E) => odd && flipped ? val(E).neg() : val(E);
      }
      const other = this.trigOf(name, u);
      if (other) {
        const val = this.prep(other);
        return (E) => odd && flipped ? val(E).neg() : val(E);
      }
    }
    const kc = this.kernel(`${C}|${key(u.tree)}`, { kind: "opaque", tree: call2(C, u.tree) });
    const ks = this.kernel(`${S}|${key(u.tree)}`, { kind: "opaque", tree: call2(S, u.tree) });
    if (this.opts.pythagorean !== false)
      ks.rel ??= (E) => {
        const s2 = E.R.gen(ks.name).pow(2);
        const c2 = E.R.gen(kc.name).pow(2);
        return pyth === 1 ? s2.add(c2).sub(E.R.one) : s2.sub(c2).add(E.R.one);
      };
    const k = odd ? ks : kc;
    return (E) => odd && flipped ? E.gen(k.name).neg() : E.gen(k.name);
  }
  prepLog(a) {
    const u = this.sub(a);
    const q = u.rational();
    if (q !== null) {
      if (q.numerator <= 0n)
        refuse("domain", `log of ${q} is not real`);
      const parts = [];
      for (const [side, sgn] of [[q.numerator, 1], [q.denominator, -1]]) {
        for (const [prime, e] of factorInt(side)) {
          const t = call2("log", num2(prime));
          const k = this.kernel(`log|${prime}`, { kind: "log", tree: t, arg: num2(prime) });
          parts.push([k, sgn * e]);
        }
      }
      return (E) => parts.reduce((acc, [k, e]) => acc.add(E.gen(k.name).mul(E.F.from(Q(e)))), E.F.zero);
    }
    if (u.frac.num.length === 1 && u.frac.den.length === 1) {
      const c = u.frac.num.leadingCoefficient().divide(u.frac.den.leadingCoefficient());
      const up = u.gens(u.frac.num.leadingExponents());
      const down = u.gens(u.frac.den.leadingExponents());
      const isExp = (g) => g.kernel && (g.kernel.kind === "epow" && g.kernel.B === null || g.kernel.key === "e");
      if (c.numerator > 0n && [...up, ...down].every(isExp)) {
        let t = c.equals(ONE) ? num2(0) : call2("log", num2(c));
        const arg = (g) => g.kernel.key === "e" ? num2(g.power) : scaleTree(new Rational(BigInt(g.power), BigInt(lcmOf(g.kernel.qs))), g.kernel.m);
        for (const g of up)
          t = op2("+", t, arg(g));
        for (const g of down)
          t = op2("-", t, arg(g));
        return this.prep(t);
      }
    }
    const t = call2("log", u.tree);
    const k = this.kernel(`log|${key(u.tree)}`, { kind: "log", tree: t, arg: u.tree });
    return (E) => E.gen(k.name);
  }
}

class Normal {
  constructor(ctx, E, frac, reduce) {
    this.ctx = ctx;
    this.E = E;
    this.frac = frac;
    this.reduce = reduce;
    this._tree = null;
  }
  rational() {
    return this.frac.num.isConstant() && this.frac.den.isConstant() ? this.frac.num.toConstant().divide(this.frac.den.toConstant()) : null;
  }
  overPi() {
    const pi = this.ctx.index.get("pi");
    if (!pi || !this.frac.den.isConstant() || this.frac.num.length !== 1)
      return null;
    const g = this.gens(this.frac.num.leadingExponents());
    if (g.length !== 1 || g[0].kernel !== pi || g[0].power !== 1)
      return null;
    return this.frac.num.leadingCoefficient().divide(this.frac.den.toConstant());
  }
  gens(exponents) {
    const out = [];
    this.E.R.vars.forEach((name, i) => {
      if (exponents[i])
        out.push({ name, power: exponents[i], kernel: this.ctx.byName(name) });
    });
    return out;
  }
  genTree(g) {
    const k = g.kernel;
    if (!k)
      return g.power === 1 ? v2(g.name) : op2("^", v2(g.name), num2(g.power));
    if (k.kind === "root") {
      const e = new Rational(BigInt(g.power), BigInt(lcmOf(k.qs)));
      if (e.denominator === 1n)
        return e.equals(ONE) ? k.base : op2("^", k.base, num2(e));
      return e.equals(Q(1, 2)) ? call2("sqrt", k.base) : op2("^", k.base, num2(e));
    }
    if (k.kind === "epow") {
      const arg = scaleTree(new Rational(BigInt(g.power), BigInt(lcmOf(k.qs))), k.m);
      return k.B ? op2("^", k.B, arg) : call2("exp", arg);
    }
    return g.power === 1 ? k.tree : op2("^", k.tree, num2(g.power));
  }
  monomialTree(exponents) {
    const gs = this.gens(exponents).sort((a, b) => (a.kernel ? 1 : 0) - (b.kernel ? 1 : 0) || (a.kernel && b.kernel ? a.kernel.idx - b.kernel.idx : 0));
    const trees = [];
    const roots = new Map;
    for (const g of gs) {
      if (g.kernel?.kind === "root" && g.kernel.prime) {
        const e = new Rational(BigInt(g.power), BigInt(lcmOf(g.kernel.qs)));
        if (e.denominator !== 1n) {
          const k = `${e.numerator}/${e.denominator}`;
          const slot = roots.get(k);
          if (slot)
            slot.base *= g.kernel.prime;
          else {
            const made = { e, base: g.kernel.prime, at: trees.length };
            roots.set(k, made);
            trees.push(made);
          }
          continue;
        }
      }
      trees.push(this.genTree(g));
    }
    return trees.map((t) => t.base === undefined ? t : t.e.equals(Q(1, 2)) ? call2("sqrt", num2(t.base)) : op2("^", num2(t.base), num2(t.e))).reduce((acc, t) => acc ? op2("*", acc, t) : t, null);
  }
  polyTree(p) {
    if (p.isZero())
      return num2(0);
    let out = null;
    let terms = p.terms();
    if (terms[0].coefficient.numerator < 0n && terms.some((t) => t.coefficient.numerator > 0n)) {
      terms = [...terms.filter((t) => t.coefficient.numerator > 0n), ...terms.filter((t) => t.coefficient.numerator < 0n)];
    }
    for (const { coefficient: c, exponents } of terms) {
      const m = this.monomialTree(exponents);
      const neg = c.numerator < 0n;
      const a = c.abs();
      const t = m === null ? num2(a) : scaleTree(a, m);
      if (out === null)
        out = neg ? m === null ? num2(c) : scaleTree(c, m) : t;
      else
        out = op2(neg ? "-" : "+", out, t);
    }
    return out;
  }
  parts(f = this.frac) {
    const n = f.num.isZero() ? { content: ZERO, primitive: f.num } : integerPrimitive2(f.num);
    const d = integerPrimitive2(f.den);
    let c = n.content.divide(d.content);
    let dp = d.primitive;
    if (dp.leadingCoefficient().numerator < 0n) {
      dp = dp.neg();
      c = c.negate();
    }
    return { num: n.primitive, den: dp, coef: c };
  }
  treeOf(f) {
    if (f.num.isZero())
      return num2(0);
    const { num: n, den: d, coef } = this.parts(f);
    if (d.isConstant())
      return this.polyTree(f.num.scale(ONE.divide(f.den.toConstant())));
    const top = this.polyTree(n.scale(new Rational(coef.numerator)));
    const bottom = this.polyTree(d.scale(new Rational(coef.denominator)));
    return op2("/", top, bottom);
  }
  get tree() {
    return this._tree ??= this.treeOf(this.frac);
  }
  cancelled() {
    const out = new Map;
    for (const d of this.E.dens) {
      let part;
      try {
        part = squareFree3(d).factors.reduce((p, f) => p.mul(f.factor), this.E.R.one);
        const g = gcd3(part, this.frac.den);
        if (!g.isConstant())
          part = part.div(g);
      } catch {
        part = d;
      }
      part = this.reduce(this.E.F.of(part, this.E.R.one)).num;
      if (part.isConstant())
        continue;
      const t = this.polyTree(integerPrimitive2(part).primitive);
      out.set(key(t), t);
    }
    return [...out.values()];
  }
}
function build(x, options = {}) {
  const A = assume(options.assume);
  return new Ctx(A, { hyperbolic: options.hyperbolic ?? "keep", pythagorean: options.pythagorean }, new Map).run(tree(x));
}
function normal(x, options) {
  const n = build(x, options);
  const { num: top, den, coef } = n.parts();
  return {
    expr: new Expr(n.tree),
    numerator: new Expr(n.polyTree(top.scale(new Rational(coef.numerator)))),
    denominator: new Expr(n.polyTree(den.scale(new Rational(coef.denominator)))),
    cancelled: n.cancelled().map((t) => new Expr(t)),
    kernels: n.ctx.kernels.map((k) => new Expr(n.genTree({ kernel: k, power: 1 })))
  };
}
var expand = (x, options) => new Expr(build(x, options).tree);
var together = expand;
var cancel = expand;
function isZero(x, options) {
  const n = build(x, options);
  if (n.frac.isZero())
    return true;
  return n.rational() !== null ? "nonzero" : false;
}
var LIMIT = 40;
function factorParts(n) {
  const { num: top, den, coef } = n.parts();
  const fac = (p) => {
    if (p.isConstant())
      return [];
    const deg = n.E.R.vars.reduce((s, name) => s + p.degree(name), 0);
    const f = deg <= LIMIT ? factor2(p) : squareFree3(p);
    return f.factors.map(({ factor, multiplicity }) => ({ factor: integerPrimitive2(factor).primitive, multiplicity }));
  };
  return { coef, top: fac(top), bottom: fac(den) };
}
function factor(x, options) {
  if (build(x, options).frac.isZero())
    return new Expr(num2(0));
  const n = build(x, { ...options, pythagorean: false });
  if (n.frac.isZero())
    return new Expr(num2(0));
  const { coef, top, bottom } = factorParts(n);
  const prod = (fs) => {
    let flips = 0;
    let out = null;
    for (const { factor: f, multiplicity } of fs) {
      const lead = f.terms()[0].coefficient.numerator < 0n;
      if (lead && multiplicity % 2 === 1)
        flips++;
      const t = n.polyTree(lead ? f.neg() : f);
      const p = multiplicity === 1 ? t : op2("^", t, num2(multiplicity));
      out = out ? op2("*", out, p) : p;
    }
    return { out, flips };
  };
  const a = prod(top);
  const b = prod(bottom);
  let c = (a.flips + b.flips) % 2 ? coef.negate() : coef;
  let up = a.out;
  if (up === null)
    up = num2(c.numerator);
  else if (!(c.numerator === 1n))
    up = c.numerator === -1n ? op2("neg", up) : op2("*", num2(c.numerator), up);
  if (!b.out)
    return new Expr(a.out ? scaleTree(c, a.out) : num2(c));
  const down = c.denominator === 1n ? b.out : op2("*", num2(c.denominator), b.out);
  return new Expr(op2("/", up, down));
}
function collect(x, name = "x", options) {
  const n = build(x, options);
  if (!n.E.R.vars.includes(name))
    return new Expr(n.tree);
  if (n.frac.den.degree(name) > 0)
    refuse("not-polynomial", `the expression is not a polynomial in ${name}: its denominator contains ${name}`);
  const coeffs = n.frac.num.coefficients(name);
  let out = null;
  for (let k = coeffs.length - 1;k >= 0; k--) {
    if (coeffs[k].isZero())
      continue;
    const c = n.treeOf(n.E.F.of(coeffs[k], n.frac.den));
    const pw = k === 0 ? null : k === 1 ? v2(name) : op2("^", v2(name), num2(k));
    let t;
    if (pw === null)
      t = c;
    else if (c.type === "num" && c.value.equals(ONE))
      t = pw;
    else if (c.type === "num" && c.value.equals(Q(-1)))
      t = op2("neg", pw);
    else
      t = op2("*", c, pw);
    out = out === null ? t : pw === null ? plus(out, t) : op2("+", out, t);
  }
  return new Expr(out ?? num2(0));
}
function apart(x, name, options) {
  const n = build(x, options);
  const used = new Set([...n.frac.num.variables(), ...n.frac.den.variables()]);
  if (used.size === 0)
    return new Expr(n.tree);
  if (used.size > 1 || name && !used.has(name))
    refuse("not-univariate", "partial fractions need an expression in a single variable");
  const [vn] = used;
  if (n.ctx.byName(vn))
    refuse("not-univariate", "partial fractions need a rational function of a variable");
  const R1 = ring2([vn]);
  const uni = (p) => p.into(R1).toUnivariate();
  const pf = partialFractions3(uni(n.frac.num), uni(n.frac.den));
  const polyOf = (cs) => R1.fromUnivariate(cs, vn);
  const show = (p) => uniTree(p, vn);
  let out = pf.polynomial.length ? show(polyOf(pf.polynomial)) : null;
  const pieces = [];
  for (const term of pf.terms) {
    const f = polyOf(term.factor.map((c) => new Rational(c)));
    const numer = integerPrimitive2(polyOf(term.numerator));
    const fp = integerPrimitive2(f);
    let c = numer.content.divide(fp.content.pow(term.power));
    const neg = c.numerator < 0n;
    c = c.abs();
    const base = show(fp.primitive);
    const den = term.power === 1 ? base : op2("^", base, num2(term.power));
    const bottom = c.denominator === 1n ? den : op2("*", num2(c.denominator), den);
    pieces.push({ neg, t: op2("/", show(numer.primitive.scale(new Rational(c.numerator))), bottom), flipped: op2("/", show(numer.primitive.scale(new Rational(-c.numerator))), bottom) });
  }
  pieces.sort((a, b) => (a.neg ? 1 : 0) - (b.neg ? 1 : 0));
  for (const piece of pieces)
    out = out === null ? piece.neg ? piece.flipped : piece.t : op2(piece.neg ? "-" : "+", out, piece.t);
  return new Expr(out ?? num2(0));
}
function uniTree(p, name) {
  let out = null;
  const cs = p.toUnivariate();
  for (let k = cs.length - 1;k >= 0; k--) {
    const c = cs[k];
    if (c.equals(ZERO))
      continue;
    const m = k === 0 ? null : k === 1 ? v2(name) : op2("^", v2(name), num2(k));
    const a = c.abs();
    const t = m === null ? num2(a) : scaleTree(a, m);
    const neg = c.numerator < 0n;
    if (out === null)
      out = neg ? m === null ? num2(c) : op2("neg", t) : t;
    else
      out = op2(neg ? "-" : "+", out, t);
  }
  return out ?? num2(0);
}
function definite(t, A) {
  const n = build(t, { assume: A });
  if (!n.frac.den.isConstant() || n.frac.num.isConstant())
    return null;
  const used = n.frac.num.variables();
  if (used.length !== 1 || n.ctx.byName(used[0]))
    return null;
  const [name] = used;
  const cs = n.frac.num.into(ring2([name])).toUnivariate().map((c) => c.divide(n.frac.den.toConstant()));
  const r = A.vars.get(name)?.range ?? { lo: null, hi: null };
  const at = (q) => cs.reduceRight((acc, c) => acc.multiply(q).add(c), ZERO);
  if (countRoots2(cs, r.lo ?? -Infinity, r.hi ?? Infinity) !== 0)
    return null;
  if (r.lo !== null && at(r.lo).equals(ZERO))
    return null;
  const [point] = A.samples([name], 1);
  if (!point)
    return null;
  return at(point[name]).numerator > 0n ? "positive" : "negative";
}
setDefiniteHook(definite);
setFactorHook((t, A) => factor(t, { assume: A }).tree);
setZeroHook((t, A) => {
  try {
    return isZero(t, { assume: A });
  } catch {
    return null;
  }
});

// ../shelf/symbolic/src/rewrite.js
var isPatternVar = (n) => n.type === "var" && n.name.endsWith("_");
function match(pattern, target, bindings = {}) {
  const go = (p, t, b) => {
    if (isPatternVar(p)) {
      if (b[p.name] !== undefined)
        return key(b[p.name]) === key(t) ? b : null;
      return { ...b, [p.name]: t };
    }
    if (p.type !== t.type)
      return null;
    switch (p.type) {
      case "num":
        return p.value.equals(t.value) ? b : null;
      case "var":
      case "const":
        return p.name === t.name ? b : null;
      case "call": {
        if (p.name !== t.name || p.args.length !== t.args.length)
          return null;
        let cur = b;
        for (let i = 0;i < p.args.length && cur; i++)
          cur = go(p.args[i], t.args[i], cur);
        return cur;
      }
      case "op": {
        if (p.op !== t.op || p.args.length !== t.args.length)
          return null;
        const straight = p.args.reduce((cur, a, i) => cur && go(a, t.args[i], cur), b);
        if (straight || p.op !== "+" && p.op !== "*")
          return straight;
        const first = go(p.args[0], t.args[1], b);
        return first && go(p.args[1], t.args[0], first);
      }
    }
    return null;
  };
  return go(tree(pattern), tree(target), bindings);
}

class Rule {
  constructor(from, to, { when = [], where = null, name = null } = {}) {
    this.from = tree(from);
    this.to = tree(to);
    this.when = (Array.isArray(when) ? when : [when]).map(parseCondition);
    this.where = where;
    this.name = name ?? `${format2(this.from)} -> ${format2(this.to)}`;
    Object.freeze(this);
  }
  toString() {
    const c = this.when.map(formatCondition);
    return `${format2(this.from)} -> ${format2(this.to)}${c.length ? `  when ${c.join(" and ")}` : ""}`;
  }
}
var rule = (from, to, options) => new Rule(from, to, options);
var asExprMap = (b) => Object.fromEntries(Object.entries(b).map(([k, t]) => [k, new Expr(t)]));
function spotCheck(a, b, A, count = 6, bits = 64) {
  const names = [...new Set([...variablesOf(a), ...variablesOf(b)])];
  let agreed = 0;
  for (const env of A.samples(names, count)) {
    let x;
    let y;
    try {
      x = evaluate(a, env, bits);
      y = evaluate(b, env, bits);
    } catch {
      continue;
    }
    if (x.high.compareTo(y.low) < 0 || y.high.compareTo(x.low) < 0)
      return { agreed, refuted: { point: env, left: x, right: y } };
    agreed++;
    if (!names.length)
      break;
  }
  return { agreed, refuted: null };
}
function rewrite(x, rules, { assume: spec, conditional = false, maxSteps = 200, tidy: doTidy = true, check = true } = {}) {
  const A = assume(spec);
  const list = flattenRules(rules);
  const steps = [];
  const blocked = new Map;
  const conditions = new Map;
  let budget = maxSteps;
  const tryAt = (n) => {
    for (const r of list) {
      const b = match(r.from, n);
      if (!b)
        continue;
      if (r.where && !r.where(asExprMap(b), A))
        continue;
      const conds = r.when.map((c) => substituteCondition(c, b));
      const verdicts = conds.map((c) => A.proves(c));
      if (verdicts.includes(false))
        continue;
      const open = conds.filter((_, i) => verdicts[i] === null);
      if (open.length && !conditional) {
        blocked.set(`${r.name}|${key(n)}`, { rule: r.name, at: new Expr(n), needs: open.map(formatCondition) });
        continue;
      }
      const to = substitute(r.to, b);
      if (key(to) === key(n))
        continue;
      let checkedAt = 0;
      if (check && !open.length) {
        const c = spotCheck(n, to, A);
        if (c.refuted) {
          const at = Object.entries(c.refuted.point).map(([k, q]) => `${k} = ${q}`).join(", ");
          refuse("bad-rule", `the rule "${r.name}" is not an identity: ${format2(n)} and ${format2(to)} differ${at ? ` at ${at}` : ""}`);
        }
        checkedAt = c.agreed;
      }
      for (const c of open)
        conditions.set(formatCondition(c), c);
      steps.push({ rule: r.name, from: new Expr(n), to: new Expr(to), checkedAt });
      return to;
    }
    return null;
  };
  const walk = (n) => {
    if (n.args) {
      const args = n.args.map(walk);
      if (args.some((a, i) => a !== n.args[i]))
        n = { ...n, args };
    }
    while (budget > 0) {
      const next = tryAt(n);
      if (!next)
        break;
      budget--;
      n = walk(next);
    }
    return n;
  };
  let out = walk(tree(x));
  if (doTidy && steps.length)
    out = simplify3(out);
  return {
    expr: new Expr(out),
    steps,
    blocked: [...blocked.values()],
    conditions: [...conditions.keys()]
  };
}
function flattenRules(rules) {
  if (rules instanceof Rule)
    return [rules];
  if (Array.isArray(rules))
    return rules.flatMap(flattenRules);
  if (rules && typeof rules === "object")
    return Object.values(rules).flatMap(flattenRules);
  throw new TypeError("expected a rule, a list of rules or a rule set");
}
var R = rule;
var rules = Object.freeze({
  powers: Object.freeze([
    R("sqrt(a_^2)", "abs(a_)", { name: "root of a square" }),
    R("abs(a_)", "a_", { when: "a_ >= 0", name: "abs of a non-negative" }),
    R("abs(a_)", "-a_", { when: "a_ <= 0", name: "abs of a non-positive" }),
    R("abs(a_)^2", "a_^2", { name: "square of an abs" }),
    R("sqrt(a_)^2", "a_", { when: "a_ >= 0", name: "square of a root" }),
    R("sqrt(a_*b_)", "sqrt(a_)*sqrt(b_)", { when: ["a_ >= 0", "b_ >= 0"], name: "root of a product" }),
    R("sqrt(a_/b_)", "sqrt(a_)/sqrt(b_)", { when: ["a_ >= 0", "b_ > 0"], name: "root of a quotient" }),
    R("(a_^b_)^c_", "a_^(b_*c_)", { when: "a_ > 0", name: "power of a power" }),
    R("(a_*b_)^c_", "a_^c_*b_^c_", { when: ["a_ > 0", "b_ > 0"], name: "power of a product" }),
    R("exp(a_)*exp(b_)", "exp(a_ + b_)", { name: "product of exponentials" }),
    R("exp(a_)/exp(b_)", "exp(a_ - b_)", { name: "quotient of exponentials" }),
    R("exp(a_)^b_", "exp(a_*b_)", { name: "power of an exponential" })
  ]),
  logs: Object.freeze({
    expand: Object.freeze([
      R("log(exp(a_))", "a_", { name: "log of exp" }),
      R("log(a_*b_)", "log(a_) + log(b_)", { when: ["a_ > 0", "b_ > 0"], name: "log of a product" }),
      R("log(a_/b_)", "log(a_) - log(b_)", { when: ["a_ > 0", "b_ > 0"], name: "log of a quotient" }),
      R("log(a_^b_)", "b_*log(a_)", { when: "a_ > 0", name: "log of a power" }),
      R("log(sqrt(a_))", "log(a_)/2", { when: "a_ > 0", name: "log of a root" }),
      R("exp(log(a_))", "a_", { when: "a_ > 0", name: "exp of log" })
    ]),
    combine: Object.freeze([
      R("log(a_) + log(b_)", "log(a_*b_)", { name: "sum of logs" }),
      R("log(a_) - log(b_)", "log(a_/b_)", { name: "difference of logs" })
    ])
  }),
  trig: Object.freeze({
    expand: Object.freeze([
      R("sin(a_ + b_)", "sin(a_)*cos(b_) + cos(a_)*sin(b_)", { name: "sine of a sum" }),
      R("sin(a_ - b_)", "sin(a_)*cos(b_) - cos(a_)*sin(b_)", { name: "sine of a difference" }),
      R("cos(a_ + b_)", "cos(a_)*cos(b_) - sin(a_)*sin(b_)", { name: "cosine of a sum" }),
      R("cos(a_ - b_)", "cos(a_)*cos(b_) + sin(a_)*sin(b_)", { name: "cosine of a difference" }),
      R("sin(2*a_)", "2*sin(a_)*cos(a_)", { name: "double angle (sine)" }),
      R("cos(2*a_)", "cos(a_)^2 - sin(a_)^2", { name: "double angle (cosine)" }),
      R("sin(3*a_)", "3*sin(a_) - 4*sin(a_)^3", { name: "triple angle (sine)" }),
      R("cos(3*a_)", "4*cos(a_)^3 - 3*cos(a_)", { name: "triple angle (cosine)" }),
      R("sin(-a_)", "-sin(a_)", { name: "sine is odd" }),
      R("cos(-a_)", "cos(a_)", { name: "cosine is even" }),
      R("tan(a_)", "sin(a_)/cos(a_)", { name: "tangent" })
    ]),
    reduce: Object.freeze([
      R("sin(a_)^2", "(1 - cos(2*a_))/2", { name: "power reduction (sine)" }),
      R("cos(a_)^2", "(1 + cos(2*a_))/2", { name: "power reduction (cosine)" }),
      R("sin(a_)*cos(a_)", "sin(2*a_)/2", { name: "product to double angle" })
    ])
  }),
  hyperbolic: Object.freeze([
    R("sinh(a_)", "(exp(a_) - exp(-a_))/2", { name: "sinh by exp" }),
    R("cosh(a_)", "(exp(a_) + exp(-a_))/2", { name: "cosh by exp" }),
    R("tanh(a_)", "(exp(a_) - exp(-a_))/(exp(a_) + exp(-a_))", { name: "tanh by exp" })
  ])
});

// ../shelf/symbolic/src/equal.js
var fmtQ = (q) => q.denominator === 1n ? `${q.numerator}` : `${q.numerator}/${q.denominator}`;
var mid = (iv) => iv.low.add(iv.high).divide(Q(2));
function digits(q, sig) {
  if (q.equals(ZERO))
    return "0";
  const neg = q.numerator < 0n;
  const a = q.abs();
  let e = a.numerator.toString().length - a.denominator.toString().length;
  const scaled = (k) => k >= 0 ? a.numerator * 10n ** BigInt(k) / a.denominator : a.numerator / (a.denominator * 10n ** BigInt(-k));
  let n = scaled(sig - 1 - e);
  if (n.toString().length < sig)
    n = scaled(sig - 1 - --e);
  else if (n.toString().length > sig)
    n = scaled(sig - 1 - ++e);
  let t = n.toString();
  if (e >= 0 && e < sig + 6)
    t = e + 1 >= t.length ? t + "0".repeat(e + 1 - t.length) : `${t.slice(0, e + 1)}.${t.slice(e + 1)}`;
  else if (e < 0 && e > -6)
    t = `0.${"0".repeat(-e - 1)}${t}`;
  else
    t = `${t[0]}.${t.slice(1)}e${e}`;
  if (t.includes(".") && !t.includes("e"))
    t = t.replace(/\.?0+$/, "");
  return (neg ? "-" : "") + t;
}
function decimals(w) {
  const a = mid(w.left);
  const b = mid(w.right);
  const gap = a.subtract(b).abs();
  const scale = a.abs().compareTo(b.abs()) > 0 ? a.abs() : b.abs();
  let sig = 10;
  if (!gap.equals(ZERO) && !scale.equals(ZERO)) {
    const ratio = scale.divide(gap);
    sig = Math.min(60, Math.max(10, ratio.numerator.toString().length - ratio.denominator.toString().length + 4));
  }
  return [digits(a, sig), digits(b, sig)];
}

class Verdict {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  get value() {
    return this.verdict === "equal" ? true : this.verdict === "different" ? false : null;
  }
  toString() {
    if (this.verdict === "equal")
      return `equal (${this.method})`;
    if (this.verdict === "different") {
      if (!this.witness)
        return `different (${this.method})`;
      const at = Object.entries(this.witness.point).map(([k, q]) => `${k} = ${fmtQ(q)}`).join(", ");
      const [l, r] = decimals(this.witness);
      return `different${at ? ` at ${at}` : ""}: ${l} against ${r}`;
    }
    return `undecided (agreed at ${this.agreedAt} test point${this.agreedAt === 1 ? "" : "s"}, which proves nothing)`;
  }
}
var EXPANDING = [rules.powers, rules.logs.expand, rules.trig.expand];
function equal(a, b, options = {}) {
  const A = assume(options.assume);
  const ta = tree(a);
  const tb = tree(b);
  const diff = op2("-", ta, tb);
  const hyp = [...subtrees(diff)].some((n) => n.type === "call" && /^(sinh|cosh|tanh)$/.test(n.name));
  const attempts = [
    ["normal form", () => isZero(diff, { assume: A })],
    ["normal form, after the rules the assumptions allow", () => {
      const r = rewrite(diff, EXPANDING, { assume: A, check: false, tidy: false });
      return r.steps.length ? isZero(r.expr.tree, { assume: A }) : false;
    }],
    ...hyp ? [["normal form, with the hyperbolic functions written by exp", () => isZero(diff, { assume: A, hyperbolic: "exp" })]] : []
  ];
  for (const [method, run] of attempts) {
    let z;
    try {
      z = run();
    } catch (e) {
      if (e?.name !== "SymbolicError" && !(e instanceof RangeError))
        throw e;
      continue;
    }
    if (z === true)
      return new Verdict({ verdict: "equal", method });
    if (z === "nonzero")
      return new Verdict({ verdict: "different", method: `${method}: the difference is a nonzero number`, witness: null });
  }
  const constant = variablesOf(diff).length === 0;
  let agreedAt = 0;
  for (const bits of constant ? [64, 256, 1024, 4096] : [64, 256]) {
    const c = spotCheck(ta, tb, A, options.points ?? 12, bits);
    if (c.refuted)
      return new Verdict({ verdict: "different", method: "certified evaluation", witness: c.refuted });
    agreedAt = Math.max(agreedAt, c.agreed);
    if (!c.agreed)
      break;
  }
  return new Verdict({ verdict: "undecided", agreedAt });
}
var size = (t) => 1 + (t.args ? t.args.reduce((s, a) => s + size(a), 0) : 0);
function simplify(x, options = {}) {
  const A = assume(options.assume);
  const t = tree(x);
  const candidates = [];
  const attempt = (f) => {
    try {
      const r = f();
      if (r)
        candidates.push(r.tree ?? r);
    } catch (e) {
      if (e?.name !== "SymbolicError" && !(e instanceof RangeError))
        throw e;
    }
  };
  attempt(() => expand(t, { assume: A }));
  if (!candidates.length)
    expand(t, { assume: A });
  attempt(() => expand(t, { assume: A, pythagorean: false }));
  attempt(() => {
    const r = rewrite(t, [rules.powers, rules.logs.expand], { assume: A, check: false, tidy: false });
    return r.steps.length ? expand(r.expr.tree, { assume: A }) : null;
  });
  if (variablesOf(candidates[0]).length <= 3 && size(candidates[0]) <= 400)
    attempt(() => factor(candidates[0], { assume: A }));
  let best = candidates[0];
  for (const c of candidates.slice(1))
    if (size(c) < size(best))
      best = c;
  return new Expr(best);
}
// ../shelf/symbolic/src/solve.js
var TWO = Q(2);
var gcd = (a, b) => {
  while (b)
    [a, b] = [b, a % b];
  return a < 0n ? -a : a;
};
var PI2 = { type: "const", name: "pi" };
var dependsOn = (t, x) => freeVariables2(t).has(x);
var mapTree = (t, f) => {
  const r = f(t);
  if (r !== undefined)
    return r;
  if (!t.args)
    return t;
  const args = t.args.map((a) => mapTree(a, f));
  return args.every((a, i) => a === t.args[i]) ? t : { ...t, args };
};
var soft = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof SymbolicError || e instanceof RangeError || e?.name === "AnalyticError" || e?.name === "SymbolicError")
      return fallback;
    throw e;
  }
};
var tidy = (t, A) => soft(() => expand(t, { assume: A }).tree, t);
var Iv = null;
var ivOf = (lo, hi) => {
  Iv ??= encloseAst2(num2(0), {}).constructor;
  return new Iv(lo, hi);
};

class Val {
  constructor(t, alg = new Map) {
    this.tree = t;
    this.alg = alg;
  }
  get exact() {
    return this.alg.size === 0;
  }
  iv(bits = 64, extra = {}) {
    const env = { ...extra };
    for (const [name, a] of this.alg) {
      const [lo, hi] = a.interval(bits + 16);
      env[name] = ivOf(lo, hi);
    }
    return encloseAst2(this.tree, env, bits);
  }
  enclosure(bits = 64) {
    return this.iv(bits).toRationalInterval();
  }
  approx() {
    const e = this.enclosure(80);
    return e.low.add(e.high).toNumber() / 2;
  }
  map(f) {
    return new Val(f(this.tree), this.alg);
  }
  static merge(t, ...vals) {
    const alg = new Map;
    for (const val of vals)
      for (const [k, a] of val.alg)
        alg.set(k, a);
    return new Val(t, alg);
  }
}
function signOf(val, A) {
  for (const bits of [64, 256, 1024]) {
    const e = soft(() => val.enclosure(bits));
    if (!e)
      return null;
    if (e.low.numerator > 0n)
      return 1;
    if (e.high.numerator < 0n)
      return -1;
    if (bits === 64 && val.exact && soft(() => isZero(val.tree, { assume: A })) === true)
      return 0;
  }
  return null;
}
function compareVals(a, b, A) {
  if (key(a.tree) === key(b.tree))
    return 0;
  return signOf(Val.merge(op2("-", a.tree, b.tree), a, b), A);
}
function commonBases(f, x) {
  const smallest = (B) => {
    for (let k = 62;k >= 2; k--) {
      const b = BigInt(Math.round(Number(B) ** (1 / k)));
      for (const c of [b - 1n, b, b + 1n])
        if (c > 1n && c ** BigInt(k) === B)
          return [c, k];
    }
    return null;
  };
  const go = (t) => {
    if (!t.args)
      return t;
    const args = t.args.map(go);
    const out = args.every((a, i) => a === t.args[i]) ? t : { ...t, args };
    if (out.type === "op" && out.op === "^" && args[0].type === "num" && args[0].value.denominator === 1n && args[0].value.numerator > 3n && args[0].value.numerator < 1n << 60n && dependsOn(args[1], x)) {
      const r = smallest(args[0].value.numerator);
      if (r)
        return op2("^", num2(new Rational(r[0])), op2("*", num2(r[1]), args[1]));
    }
    return out;
  };
  return go(f);
}

class Solver {
  constructor(x, A, options) {
    this.x = x;
    this.A = A;
    this.options = options;
    this.complete = true;
    this.notes = [];
    this.steps = [];
    this.count = 0;
    this.depth = 0;
    this.taken = new Set;
    this.conditions = new Set;
  }
  note(text) {
    if (!this.notes.includes(text))
      this.notes.push(text);
  }
  step(rule, detail) {
    this.steps.push({ rule, detail });
  }
  fresh(prefix) {
    for (;; ) {
      const name = `${prefix}${++this.count}`;
      if (!this.taken.has(name))
        return name;
    }
  }
  rationalRoots(cs) {
    const R1 = ring2(["x"]);
    const p = R1.fromUnivariate(cs, "x");
    if (p.isConstant())
      return [];
    const out = [];
    for (const { factor: f0 } of factor2(p).factors) {
      const f = integerPrimitive2(f0).primitive;
      const c = f.toUnivariate();
      const d = c.length - 1;
      if (d === 1)
        out.push(new Val(num2(c[0].negate().divide(c[1]))));
      else if (d === 2) {
        const disc = c[1].multiply(c[1]).subtract(Q(4).multiply(c[2]).multiply(c[0]));
        if (disc.numerator < 0n)
          continue;
        this.step("quadratic formula", `${format2(polyTreeOf(c, "x"))} = 0`);
        for (const s of [-1, 1]) {
          const t = op2("/", op2(s < 0 ? "-" : "+", num2(c[1].negate()), call2("sqrt", num2(disc))), num2(TWO.multiply(c[2])));
          out.push(new Val(tidy(t, this.A)));
        }
      } else if (c.slice(1, d).every((q) => q.equals(ZERO))) {
        const r = c[0].negate().divide(c[d]);
        const root = (q) => tidy(op2("^", num2(q), num2(Q(1, d))), this.A);
        if (d % 2 === 1)
          out.push(new Val(r.numerator < 0n ? tidy(op2("neg", root(r.negate())), this.A) : root(r)));
        else if (r.numerator > 0n)
          out.push(new Val(tidy(op2("neg", root(r)), this.A)), new Val(root(r)));
      } else {
        const ints = c.map((q) => q.numerator);
        for (const a of isolate2(ints)) {
          const name = this.fresh("alpha");
          out.push(new Val(v2(name), new Map([[name, Object.assign(a, { definition: format2(polyTreeOf(c, "x")) })]])));
        }
        this.step("real roots isolated", `${format2(polyTreeOf(c, "x"))} = 0 has no formula used here; its real roots are named`);
      }
    }
    return out;
  }
  polyRoots(coefs, n) {
    while (coefs.length && coefs[coefs.length - 1].isZero())
      coefs = coefs.slice(0, -1);
    const d = coefs.length - 1;
    if (d < 1)
      return [];
    if (coefs.every((c) => c.isConstant()))
      return this.rationalRoots(coefs.map((c) => c.toConstant()));
    const T = coefs.map((c) => n.polyTree(c));
    const known = (t) => {
      const s = soft(() => this.A.sign(t));
      return s === "positive" || s === "negative" ? s : null;
    };
    const constant = T.every((t) => freeVariables2(t).size === 0);
    if (d === 1) {
      if (!constant && !known(T[1]))
        this.conditions.add(`${format2(T[1])} != 0`);
      this.step("linear", "one step: divide by the coefficient");
      return [new Val(tidy(op2("neg", op2("/", T[0], T[1])), this.A))];
    }
    if (d === 2 && coefs[1].isZero()) {
      const r = tidy(op2("neg", op2("/", T[0], T[2])), this.A);
      if (constant) {
        const s = signOf(new Val(r), this.A);
        if (s === null)
          return null;
        if (s < 0)
          return [];
        if (s === 0)
          return [new Val(num2(0))];
      } else {
        if (!known(T[2]))
          this.conditions.add(`${format2(T[2])} != 0`);
        if (known(r) !== "positive")
          this.conditions.add(`${format2(r)} >= 0`);
      }
      this.step("square root of both sides", `the square is ${format2(r)}`);
      const root = tidy(call2("sqrt", r), this.A);
      return [new Val(tidy(op2("neg", root), this.A)), new Val(root)];
    }
    if (d === 2) {
      const disc = tidy(op2("-", op2("^", T[1], num2(2)), op2("*", num2(4), op2("*", T[2], T[0]))), this.A);
      if (constant) {
        const s = signOf(new Val(disc), this.A);
        if (s === null)
          return null;
        if (s < 0)
          return [];
      } else {
        if (!known(T[2]))
          this.conditions.add(`${format2(T[2])} != 0`);
        if (known(disc) !== "positive")
          this.conditions.add(`${format2(disc)} >= 0`);
      }
      this.step("quadratic formula", `discriminant ${format2(disc)}`);
      return [-1, 1].map((s) => new Val(tidy(op2("/", op2(s < 0 ? "-" : "+", op2("neg", T[1]), call2("sqrt", disc)), op2("*", num2(2), T[2])), this.A)));
    }
    return null;
  }
  solve(f) {
    if (++this.depth > 12) {
      this.depth--;
      return null;
    }
    try {
      return this.solveInner(commonBases(f, this.x));
    } finally {
      this.depth--;
    }
  }
  solveInner(f) {
    const x = this.x;
    if (!dependsOn(f, x)) {
      const z = soft(() => isZero(f, { assume: this.A }));
      if (z === true)
        return "all";
      return [];
    }
    const hyp = [...subtrees(f)].some((t) => t.type === "call" && /^(sinh|cosh|tanh)$/.test(t.name));
    const trig = [...subtrees(f)].some((t) => t.type === "call" && /^(sin|cos|tan)$/.test(t.name));
    const base = { assume: this.A, hyperbolic: hyp ? "exp" : "keep" };
    const n0 = soft(() => build(f, base));
    if (!n0)
      return null;
    if (n0.frac.isZero())
      return "all";
    if (!trig)
      return this.solveBuilt(n0);
    const marks = [this.steps.length, this.notes.length, this.complete];
    const attempts = [() => build(f, { ...base, pythagorean: false }), () => n0, () => {
      const r = rewrite(f, [rules.trig.expand], { assume: this.A, check: false, tidy: false });
      return r.steps.length ? build(r.expr.tree, base) : null;
    }];
    for (const make of attempts) {
      const n = soft(make);
      if (!n)
        continue;
      if (n.frac.isZero())
        return "all";
      const got = this.solveBuilt(n);
      if (got !== null)
        return got;
      this.steps.length = marks[0];
      this.notes.length = marks[1];
      this.complete = marks[2];
    }
    return null;
  }
  solveBuilt(n) {
    const top = n.frac.num;
    const R = n.E.R;
    const total = R.vars.reduce((s, name) => s + top.degree(name), 0);
    const factors = soft(() => (total <= 40 ? factor2(top) : squareFree3(top)).factors.map((g) => g.factor), [top]);
    if (factors.length > 1)
      this.step("zero product", `${factors.length} factors: ${factors.map((g) => format2(n.polyTree(g))).join(",  ")}`);
    const out = [];
    for (const g of factors) {
      const got = this.solveFactor(g, n);
      if (got === null)
        return null;
      out.push(...got);
    }
    return out;
  }
  solveFactor(g, n) {
    const x = this.x;
    const R = n.E.R;
    const used = g.variables();
    const kernelTree = (k) => n.genTree({ kernel: k, power: 1 });
    const xk = used.map((name) => n.ctx.byName(name)).filter((k) => k && dependsOn(kernelTree(k), x));
    const dx = used.includes(x) ? g.degree(x) : 0;
    if (!xk.length && dx === 0)
      return [];
    const plain = (vals) => vals.map((val) => ({ val, period: null }));
    if (!xk.length) {
      const roots = this.polyRoots(g.coefficients(x), n);
      if (roots)
        return plain(roots);
      return this.eliminate(g, n);
    }
    if (dx === 0 && xk.length === 1) {
      const k = xk[0];
      const values = this.polyRoots(g.coefficients(k.name), n);
      if (values === null)
        return this.eliminate(g, n);
      const G = kernelTree(k);
      this.step("substitution", `solve for u = ${format2(G)} first: u = ${values.map((c) => format2(c.tree)).join(", ") || "no real value"}`);
      const out = [];
      for (const c of values) {
        const got = this.invert(G, c);
        if (got === null)
          return null;
        out.push(...got);
      }
      return out;
    }
    if (dx === 0 && xk.length === 2 && xk.every((k) => k.kind === "opaque" && k.tree.type === "call" && (k.tree.name === "sin" || k.tree.name === "cos")) && key(xk[0].tree.args[0]) === key(xk[1].tree.args[0])) {
      const s = xk.find((k) => k.tree.name === "sin");
      const c = xk.find((k) => k.tree.name === "cos");
      if (s && c)
        return this.sineAndCosine(g, n, s, c);
    }
    if (dx === 0 && xk.every((k) => k.kind === "log")) {
      const logs = this.combineLogs(g, n, xk);
      if (logs)
        return logs;
    }
    return this.eliminate(g, n);
  }
  invert(G, c) {
    const x = this.x;
    const A = this.A;
    const sub = (inner, target, period = null) => {
      const got = this.solve(op2("-", inner, target.tree));
      if (got === null || got === "all")
        return got === "all" ? [] : null;
      const lifted = got.map((s) => ({ val: Val.merge(s.val.tree, s.val, target), period: s.period }));
      if (!period)
        return lifted;
      const lin = soft(() => build(inner, { assume: A }));
      const a = lin && lin.frac.den.isConstant() && lin.E.R.vars.includes(x) && lin.frac.num.degree(x) === 1 && lin.frac.num.variables().every((name) => name === x || !dependsOn(lin.genTree({ kernel: lin.ctx.byName(name), power: 1 }), x)) ? lin.polyTree(lin.frac.num.coefficients(x)[1].scale(ONE.divide(lin.frac.den.toConstant()))) : null;
      if (a === null) {
        this.complete = false;
        this.note(`${format2(inner)} is not of the form a·${x} + b, so only the solutions from the principal value are given`);
        return lifted;
      }
      const p = tidy(call2("abs", op2("/", period, a)), A);
      return lifted.map((s) => ({ val: s.val, period: p }));
    };
    const s = () => signOf(c, A);
    if (G.type === "call" && G.name === "exp") {
      if (s() !== 1)
        return s() === null ? null : [];
      this.step("logarithm of both sides", `${format2(G)} = ${format2(c.tree)}`);
      return sub(G.args[0], c.map((t) => tidy(call2("log", t), A)));
    }
    if (G.type === "op" && G.op === "^" && !dependsOn(G.args[0], x)) {
      if (s() !== 1)
        return s() === null ? null : [];
      this.step("logarithm of both sides", `${format2(G)} = ${format2(c.tree)}`);
      return sub(G.args[1], c.map((t) => tidy(op2("/", call2("log", t), call2("log", G.args[0])), A)));
    }
    if (G.type === "call" && (G.name === "sqrt" || G.name === "cbrt") || G.type === "op" && G.op === "^" && G.args[1].type === "num") {
      const e = G.type === "call" ? G.name === "sqrt" ? Q(1, 2) : Q(1, 3) : G.args[1].value;
      const base = G.args[0];
      if (e.denominator % 2n === 0n) {
        const sg = s();
        if (sg === null)
          return null;
        if (sg < 0)
          return [];
      }
      this.step("raise both sides to a power", `${format2(G)} = ${format2(c.tree)}`);
      return sub(base, c.map((t) => tidy(op2("^", t, num2(ONE.divide(e))), A)));
    }
    if (G.type === "call" && G.name === "abs") {
      const sg = s();
      if (sg === null)
        return null;
      if (sg < 0)
        return [];
      this.step("two cases of an absolute value", `${format2(G)} = ${format2(c.tree)}`);
      const a = sub(G.args[0], c);
      const b = sg === 0 ? [] : sub(G.args[0], c.map((t) => tidy(op2("neg", t), A)));
      return a === null || b === null ? null : [...a, ...b];
    }
    if (G.type === "call" && (G.name === "log" || G.name === "ln")) {
      this.step("exponential of both sides", `${format2(G)} = ${format2(c.tree)}`);
      return sub(G.args[0], c.map((t) => tidy(call2("exp", t), A)));
    }
    if (G.type === "call" && (G.name === "sin" || G.name === "cos")) {
      let one = signOf(c.map((t) => op2("-", num2(1), op2("^", t, num2(2)))), A);
      if (one === null && freeVariables2(c.tree).size > c.alg.size) {
        const fits = A.proves(`${format2(op2("-", num2(1), op2("^", c.tree, num2(2))))} >= 0`);
        if (fits === false)
          return [];
        if (fits !== true)
          this.conditions.add(`abs(${format2(c.tree)}) <= 1`);
        one = 1;
      }
      if (one === null)
        return null;
      if (one < 0)
        return [];
      const period = op2("*", num2(2), PI2);
      this.step(`inverse ${G.name === "sin" ? "sine" : "cosine"}, with every turn`, `${format2(G)} = ${format2(c.tree)}`);
      const principal = c.map((t) => this.inverseTrig(G.name, t));
      const other = G.name === "sin" ? principal.map((t) => tidy(op2("-", PI2, t), A)) : principal.map((t) => tidy(op2("neg", t), A));
      const a = sub(G.args[0], principal, period);
      const same = compareVals(principal, other, A) === 0 || G.name === "cos" && one === 0 && signOf(c, A) === -1;
      const b = same ? [] : sub(G.args[0], other, period);
      return a === null || b === null ? null : [...a, ...b];
    }
    const INV = { atan: "tan", asin: "sin", acos: "cos", tan: null };
    if (G.type === "call" && INV[G.name]) {
      this.step(`apply ${INV[G.name]} to both sides`, `${format2(G)} = ${format2(c.tree)}`);
      return sub(G.args[0], c.map((t) => tidy(call2(INV[G.name], t), A)));
    }
    return null;
  }
  combineLogs(g, n, xk) {
    const R = n.E.R;
    let rest = g;
    const parts = [];
    for (const k of xk) {
      const cs = g.coefficients(k.name);
      if (cs.length !== 2 || !cs[1].isConstant())
        return null;
      parts.push({ k, a: cs[1].toConstant() });
      rest = rest.sub(R.gen(k.name).mul(cs[1]));
    }
    if (rest.variables().some((name) => name === this.x || xk.some((k) => k.name === name)))
      return null;
    const scale = parts.reduce((l, p) => l * p.a.denominator / gcd(l, p.a.denominator), 1n);
    let top = num2(1);
    let bottom = num2(1);
    for (const { k, a } of parts) {
      const e = a.multiply(new Rational(scale));
      const pw = op2("^", k.arg, num2(e.abs()));
      if (e.numerator > 0n)
        top = op2("*", top, pw);
      else
        bottom = op2("*", bottom, pw);
    }
    const c = op2("*", num2(new Rational(scale)), n.polyTree(rest));
    this.step("logarithms combined", `${format2(n.polyTree(g))} = 0 becomes an equation without logarithms; its solutions are candidates only`);
    const got = this.solve(op2("-", top, op2("*", bottom, call2("exp", op2("neg", c)))));
    if (got === null || got === "all")
      return null;
    return got.map((cand) => ({ ...cand, needsProof: true }));
  }
  inverseTrig(name, t) {
    const A = this.A;
    const inv = { sin: "asin", cos: "acos", tan: "atan" }[name];
    if (freeVariables2(t).size === 0) {
      const target = soft(() => new Val(call2(inv, t)).approx());
      if (target !== null) {
        const r = Math.round(target / Math.PI * 12);
        if (Math.abs(target - r * Math.PI / 12) < 0.000000001) {
          const angle = op2("*", num2(Q(r, 12)), PI2);
          const known = name === "tan" ? op2("-", op2("*", t, call2("cos", angle)), call2("sin", angle)) : op2("-", call2(name, angle), t);
          if (soft(() => isZero(known, { assume: A })) === true)
            return tidy(angle, A);
        }
      }
    }
    return call2(inv, t);
  }
  sineAndCosine(g, n, s, c) {
    const A = this.A;
    const u = s.tree.args[0];
    const period = (p) => p;
    const terms = g.terms();
    const iS = n.E.R.indexOf(s.name);
    const iC = n.E.R.indexOf(c.name);
    const degrees = new Set(terms.map((t) => t.exponents[iS] + t.exponents[iC]));
    const T = n.polyTree(g);
    const sK = key(s.tree);
    const cK = key(c.tree);
    const replace = (S, C) => mapTree(T, (t) => t.type === "call" && key(t) === sK ? S : t.type === "call" && key(t) === cK ? C : undefined);
    const name = this.fresh("zz_t");
    const inner = new Solver(name, A, this.options);
    inner.count = this.count;
    inner.taken = this.taken;
    inner.conditions = this.conditions;
    const finish = (values, make, P, label) => {
      this.count = inner.count;
      this.steps.push(...inner.steps);
      const out = [];
      for (const { val } of values) {
        const target = val.map(make);
        const got = this.withPeriod(u, target, P);
        if (got === null)
          return null;
        out.push(...got);
      }
      this.step(label, `${format2(T)} = 0`);
      return out;
    };
    if (degrees.size === 1) {
      const got = inner.solve(replace(v2(name), num2(1)));
      if (got === null || got === "all")
        return null;
      return finish(got, (t) => this.inverseTrig("tan", t), period(PI2), "divide by a power of the cosine: an equation in tan");
    }
    const lin = linearize(g, iS, iC, s.name, c.name);
    if (lin) {
      const freqs = [...lin.keys()].filter((m) => m > 0);
      if (freqs.length === 1 && freqs[0] > 1) {
        const m = freqs[0];
        const { cos: a, sin: b } = lin.get(m);
        const c0 = lin.get(0)?.cos ?? ZERO;
        const angle = tidy(op2("*", num2(Q(m)), u), A);
        const eq = op2("+", op2("+", op2("*", num2(a), call2("cos", angle)), op2("*", num2(b), call2("sin", angle))), num2(c0));
        this.step("power-reduction and double-angle formulas", `${format2(T)} = 0 becomes ${format2(tidy(eq, A))} = 0, an equation in the one angle ${format2(angle)}`);
        const got = this.solve(eq);
        if (got !== null && got !== "all")
          return got;
      }
    }
    const t = v2(name);
    const den = op2("+", num2(1), op2("^", t, num2(2)));
    const got = inner.solve(replace(op2("/", op2("*", num2(2), t), den), op2("/", op2("-", num2(1), op2("^", t, num2(2))), den)));
    if (got === null || got === "all")
      return null;
    const angle = (tt) => {
      if (freeVariables2(tt).size === 0) {
        const a = soft(() => new Val(op2("*", num2(2), call2("atan", tt))).approx());
        if (a !== null) {
          const r = Math.round(a / Math.PI * 12);
          if (Math.abs(a - r * Math.PI / 12) < 0.000000001) {
            const ang = op2("*", num2(Q(r, 12)), PI2);
            const d = op2("+", num2(1), op2("^", tt, num2(2)));
            const okS = soft(() => isZero(op2("-", call2("sin", ang), op2("/", op2("*", num2(2), tt), d)), { assume: A }));
            const okC = soft(() => isZero(op2("-", call2("cos", ang), op2("/", op2("-", num2(1), op2("^", tt, num2(2))), d)), { assume: A }));
            if (okS === true && okC === true)
              return tidy(ang, A);
          }
        }
      }
      return op2("*", num2(2), call2("atan", tt));
    };
    const out = finish(got, angle, op2("*", num2(2), PI2), "half-angle substitution t = tan(u/2)");
    if (out === null)
      return null;
    const atPi = this.withPeriod(u, new Val(PI2), op2("*", num2(2), PI2));
    if (atPi === null)
      return null;
    for (const cand of atPi)
      cand.maybe = true;
    return [...out, ...atPi];
  }
  withPeriod(inner, target, period) {
    const x = this.x;
    const A = this.A;
    const got = this.solve(op2("-", inner, target.tree));
    if (got === null || got === "all")
      return got === "all" ? [] : null;
    const lifted = got.map((s) => ({ val: Val.merge(s.val.tree, s.val, target), period: s.period }));
    const lin = soft(() => build(inner, { assume: A }));
    const ok = lin && lin.frac.den.isConstant() && lin.E.R.vars.includes(x) && lin.frac.num.degree(x) === 1 && lin.frac.num.variables().every((name) => name === x || !dependsOn(lin.genTree({ kernel: lin.ctx.byName(name), power: 1 }), x));
    if (!ok) {
      this.complete = false;
      this.note(`${format2(inner)} is not of the form a·${x} + b, so only the solutions from the principal value are given`);
      return lifted;
    }
    const a = lin.polyTree(lin.frac.num.coefficients(x)[1].scale(ONE.divide(lin.frac.den.toConstant())));
    const p = tidy(call2("abs", op2("/", period, a)), A);
    return lifted.map((s) => ({ val: s.val, period: p }));
  }
  eliminate(g, n) {
    const x = this.x;
    const R = n.E.R;
    let P = g;
    const kernels = g.variables().map((name) => n.ctx.byName(name)).filter(Boolean);
    if (!kernels.length || !kernels.every((k) => (k.kind === "root" || k.kind === "abs") && k.rel))
      return null;
    const done = [];
    for (let guard = 0;guard < 8; guard++) {
      const k = P.variables().map((name) => n.ctx.byName(name)).find(Boolean);
      if (!k)
        break;
      if (!((k.kind === "root" || k.kind === "abs") && k.rel))
        return null;
      const rel = k.rel(n.E);
      P = resultant2(P, rel, k.name);
      if (P.isZero())
        return null;
      P = squareFree3(P).factors.reduce((acc, f) => acc.mul(f.factor), R.one);
      done.push(k);
    }
    const left = P.variables();
    if (left.some((name) => name !== x))
      return null;
    if (!left.length)
      return [];
    this.step("radicals eliminated", `${format2(n.polyTree(g))} = 0 leads to ${format2(n.polyTree(P))} = 0, whose roots are candidates only`);
    const roots = this.rationalRoots(P.into(ring2([x])).toUnivariate());
    const flips = done.filter((k) => k.kind === "abs" || [...k.qs].every((q) => q <= 2));
    const variants = [];
    if (flips.length === done.length && flips.length <= 4) {
      for (let mask = 1;mask < 1 << flips.length; mask++) {
        const map = {};
        flips.forEach((k, i) => {
          if (mask & 1 << i)
            map[k.name] = R.gen(k.name).neg();
        });
        variants.push(n.polyTree(g.subs(map)));
      }
    }
    return roots.map((val) => ({ val, period: null, variants: variants.length === (1 << flips.length) - 1 ? variants : null, needsProof: true }));
  }
}
function linearize(g, iS, iC, sName, cName) {
  if (g.variables().some((n) => n !== sName && n !== cName))
    return null;
  const cmul = ([a, b], [c, d]) => [a.multiply(c).subtract(b.multiply(d)), a.multiply(d).add(b.multiply(c))];
  const times = (P, F) => {
    const out = new Map;
    for (const [m, x] of P)
      for (const [k, y] of F) {
        const z = cmul(x, y);
        const old = out.get(m + k) ?? [ZERO, ZERO];
        out.set(m + k, [old[0].add(z[0]), old[1].add(z[1])]);
      }
    return out;
  };
  const half = Q(1, 2);
  const S = new Map([[1, [ZERO, half.negate()]], [-1, [ZERO, half]]]);
  const C = new Map([[1, [half, ZERO]], [-1, [half, ZERO]]]);
  const total = new Map;
  for (const term of g.terms()) {
    let P = new Map([[0, [term.coefficient, ZERO]]]);
    for (let i = 0;i < term.exponents[iS]; i++)
      P = times(P, S);
    for (let i = 0;i < term.exponents[iC]; i++)
      P = times(P, C);
    for (const [m, x] of P) {
      const old = total.get(m) ?? [ZERO, ZERO];
      total.set(m, [old[0].add(x[0]), old[1].add(x[1])]);
    }
  }
  const out = new Map;
  for (const [m, [re, im]] of total) {
    if (m < 0)
      continue;
    if (m === 0) {
      if (!re.equals(ZERO))
        out.set(0, { cos: re, sin: ZERO });
      continue;
    }
    const a = re.multiply(TWO);
    const b = im.multiply(TWO).negate();
    if (!a.equals(ZERO) || !b.equals(ZERO))
      out.set(m, { cos: a, sin: b });
  }
  return out;
}
function polyTreeOf(cs, name) {
  let out = null;
  for (let k = cs.length - 1;k >= 0; k--) {
    const c = cs[k];
    if (c.equals(ZERO))
      continue;
    const m = k === 0 ? null : k === 1 ? v2(name) : op2("^", v2(name), num2(k));
    const a = c.abs();
    const t = m === null ? num2(a) : a.equals(ONE) ? m : op2("*", num2(a), m);
    const neg = c.numerator < 0n;
    if (out === null)
      out = neg ? m === null ? num2(c) : op2("neg", t) : t;
    else
      out = op2(neg ? "-" : "+", out, t);
  }
  return out ?? num2(0);
}
var digitsOf = (q, places) => {
  const neg = q.numerator < 0n;
  const a = q.abs();
  const scaled = a.numerator * 10n ** BigInt(places) / a.denominator;
  const s = scaled.toString().padStart(places + 1, "0");
  const text = `${s.slice(0, -places)}.${s.slice(-places)}`.replace(/\.?0+$/, "");
  return (neg && scaled !== 0n ? "-" : "") + (text || "0");
};

class Solution {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  enclosure(bits = 64) {
    return this.val.enclosure(bits);
  }
  approx() {
    return this.val.approx();
  }
  member(n) {
    if (!this.period)
      return this.value;
    return new Expr(tidy(op2("+", this.val.tree, op2("*", num2(n), this.period.tree)), assume({})));
  }
  toString() {
    const base = this.kind === "numeric" ? `${digitsOf(this.enclosure(60).low, 12)}…` : this.value.toString();
    if (!this.period)
      return base;
    const turns = format2(tidy(op2("*", this.period.tree, v2("n")), assume({})));
    return base === "0" ? turns : `${base} + ${turns}`;
  }
  toTeX() {
    return this.period ? `${this.value.toTeX()} + n\\cdot ${this.period.toTeX()}` : this.value.toTeX();
  }
}

class Solutions {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  get length() {
    return this.solutions.length;
  }
  [Symbol.iterator]() {
    return this.solutions[Symbol.iterator]();
  }
  get values() {
    return this.solutions.map((s) => s.value);
  }
  within(lo, hi) {
    let loClosed = true;
    let hiClosed = true;
    if (hi === undefined && typeof lo === "string") {
      const m = /^\s*([[(])(.*),(.*)([\])])\s*$/.exec(lo);
      if (!m)
        refuse("syntax", `"${lo}" is not an interval such as "[0, 2*pi)"`);
      [loClosed, lo, hi, hiClosed] = [m[1] === "[", m[2], m[3], m[4] === "]"];
    }
    const A = assume({});
    const L = new Val(tree(lo));
    const H = new Val(tree(hi));
    const inside = (val) => {
      const a = compareVals(val, L, A);
      const b = compareVals(H, val, A);
      if (a === null || b === null)
        refuse("too-close", `could not decide whether ${format2(val.tree)} is in the interval`);
      return (a > 0 || a === 0 && loClosed) && (b > 0 || b === 0 && hiClosed);
    };
    const found = [];
    for (const s of this.solutions) {
      if (!s.period) {
        if (inside(s.val))
          found.push(s.val);
        continue;
      }
      const p = s.period.tree;
      const P = new Val(p);
      const sp = signOf(P, A);
      if (sp !== 1 && sp !== -1)
        refuse("unsupported", "the period of a family must be a nonzero number");
      const e = (t) => Val.merge(t, s.val).enclosure(64);
      const [a, b] = [e(op2("/", op2("-", L.tree, s.val.tree), p)), e(op2("/", op2("-", H.tree, s.val.tree), p))];
      const ends = [a.low, a.high, b.low, b.high];
      const first = BigInt(ends.reduce((m, q) => q.compareTo(m) < 0 ? q : m).floor()) - 1n;
      const last = BigInt(ends.reduce((m, q) => q.compareTo(m) > 0 ? q : m).floor()) + 1n;
      if (last - first > 10000n)
        refuse("too-many", "the interval holds more than 10000 members of a family");
      for (let n = first;n <= last; n++) {
        const val = Val.merge(op2("+", s.val.tree, op2("*", num2(new Rational(n)), p)), s.val);
        if (inside(val))
          found.push(val.map((t) => soft(() => expand(t, { assume: A }).tree, t)));
      }
    }
    const sorted = [];
    for (const val of found) {
      let placed = false;
      for (let i = 0;i < sorted.length && !placed; i++) {
        const c = compareVals(val, sorted[i], A);
        if (c === 0)
          placed = true;
        else if (c !== null && c < 0) {
          sorted.splice(i, 0, val);
          placed = true;
        }
      }
      if (!placed)
        sorted.push(val);
    }
    return sorted.map((val) => new Expr(val.tree));
  }
  toString() {
    const x = this.variable;
    if (this.all)
      return `every ${x} where the equation is defined`;
    if (this.set)
      return `${x} in ${this.set}`;
    const lines = [];
    if (!this.solutions.length)
      lines.push(this.complete ? "no real solution" : "no solution found (the search was not complete)");
    else {
      const family = this.solutions.some((s) => s.period);
      lines.push(`${x} = ${this.solutions.map(String).join(",  ")}${family ? "   (n any whole number)" : ""}`);
    }
    const named = new Map;
    for (const s of this.solutions)
      for (const w of s.where)
        named.set(w.name, w);
    for (const w of named.values())
      lines.push(`  ${w.name} ≈ ${w.approx}: a root of ${w.polynomial}`);
    if (this.conditions.length)
      lines.push(`  provided ${this.conditions.join(" and ")}`);
    for (const r of this.rejected)
      lines.push(`  rejected ${x} = ${r.value}: ${r.reason}`);
    if (!this.complete && this.solutions.length)
      lines.push("  there may be other solutions");
    for (const n of this.notes)
      lines.push(`  note: ${n}`);
    return lines.join(`
`);
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function sides(equation) {
  if (typeof equation === "string") {
    const m = /^([^=<>!]+)=([^=<>!]+)$/.exec(equation);
    if (m)
      return [tree(m[1]), tree(m[2])];
    if (/[=<>]/.test(equation))
      refuse("syntax", `"${equation}" is not an equation; for an inequality use solveInequality`);
  }
  if (Array.isArray(equation) && equation.length === 2)
    return [tree(equation[0]), tree(equation[1])];
  return [tree(equation), num2(0)];
}
function describe(val) {
  const where = [];
  for (const [name, a] of val.alg)
    where.push({ name, polynomial: `${a.definition} = 0`, approx: `${digitsOf(a.interval(50)[0], 10)}…`, algebraic: a });
  return where;
}
function check(cands, lhs, rhs, x, A, denTree) {
  const diff = op2("-", lhs, rhs);
  const accepted = [];
  const rejected = [];
  for (const cand of cands) {
    const { val } = cand;
    const at = (t, bits) => {
      const env = {};
      for (const [name, a] of val.alg) {
        const [lo, hi] = a.interval(bits + 16);
        env[name] = ivOf(lo, hi);
      }
      return encloseAst2(substitute(t, { [x]: val.tree }), env, bits);
    };
    const shown = format2(val.tree);
    let verdict = null;
    let reason = null;
    if (freeVariables2(val.tree).size > val.alg.size) {
      const z = soft(() => isZero(substitute(diff, { [x]: val.tree }), { assume: A }));
      if (z === true)
        accepted.push({ ...cand, verified: "proven" });
      else
        rejected.push({ value: shown, reason: "putting it back does not reduce to an identity", val: null });
      continue;
    }
    const members = cand.period ? [0, 1, -1] : [0];
    for (const m of members) {
      const shift = (t) => m === 0 ? t : substitute(t, { [x]: op2("+", v2(x), op2("*", num2(m), cand.period)) });
      let r = null;
      try {
        at(shift(lhs), 64);
        at(shift(rhs), 64);
        for (const bits of [64, 256]) {
          r = at(shift(diff), bits).toRationalInterval();
          if (r.low.numerator > 0n || r.high.numerator < 0n)
            break;
        }
      } catch {
        reason = "a side of the equation is undefined there";
        break;
      }
      if (r.low.numerator > 0n || r.high.numerator < 0n) {
        reason = `the two sides differ there by about ${digitsOf(r.low.add(r.high).divide(TWO), 6)}`;
        break;
      }
    }
    if (reason) {
      if (!cand.maybe)
        rejected.push({ value: shown, reason, val: cand.period ? null : val });
      continue;
    }
    let denOk = false;
    try {
      const d = at(denTree, 256).toRationalInterval();
      denOk = d.low.numerator > 0n || d.high.numerator < 0n;
    } catch {
      denOk = false;
    }
    if (!cand.needsProof && !cand.maybe && denOk)
      verdict = "proven";
    else if (cand.variants && denOk) {
      const clear = cand.variants.every((t) => {
        try {
          const r = at(t, 256).toRationalInterval();
          return r.low.numerator > 0n || r.high.numerator < 0n;
        } catch {
          return false;
        }
      });
      if (clear)
        verdict = "proven";
    }
    if (!verdict && val.exact) {
      const z = soft(() => isZero(substitute(diff, { [x]: val.tree }), { assume: A }));
      if (z === true)
        verdict = "proven";
    }
    accepted.push({ ...cand, verified: verdict ?? "enclosed" });
  }
  return { accepted, rejected };
}
function finishSolutions(accepted, A) {
  const kept = [];
  for (const c of accepted) {
    const same = kept.find((k) => {
      if (Boolean(k.period) !== Boolean(c.period))
        return false;
      if (k.period && key(k.period) !== key(c.period))
        return false;
      return compareVals(k.val, c.val, A) === 0;
    });
    if (!same)
      kept.push(c);
    else if (same.verified !== "proven" && c.verified === "proven")
      same.verified = "proven";
  }
  const merged = [...mergeFamilies(kept, A)];
  kept.length = 0;
  kept.push(...merged);
  const order = (c) => soft(() => c.val.approx(), 0);
  kept.sort((a, b) => (a.period ? 1 : 0) - (b.period ? 1 : 0) || order(a) - order(b));
  return kept.map((c) => new Solution({
    value: new Expr(c.val.tree),
    val: c.val,
    period: c.period ? new Expr(c.period) : null,
    kind: c.kind ?? (c.val.exact ? "exact" : "algebraic"),
    verified: c.verified,
    where: describe(c.val)
  }));
}
function mergeFamilies(cands, A) {
  const plainNumber = (t) => freeVariables2(t).size === 0;
  const fam = cands.filter((c) => c.period && c.val.exact && plainNumber(c.val.tree) && plainNumber(c.period));
  if (fam.length < 2)
    return cands;
  const out = cands.filter((c) => !fam.includes(c));
  const groups = new Map;
  for (const c of fam) {
    const k = key(c.period);
    if (!groups.has(k))
      groups.set(k, []);
    groups.get(k).push(c);
  }
  const rank = { proven: 0, "sign change": 1, enclosed: 2 };
  for (const group of groups.values()) {
    const P = group[0].period;
    const Pv = soft(() => new Val(P).approx());
    if (!Pv || group.length < 2) {
      out.push(...group);
      continue;
    }
    let items = group.map((c) => {
      const turns = Math.floor(c.val.approx() / Pv + 0.000000001);
      const r = tidy(op2("-", c.val.tree, op2("*", num2(Q(turns)), P)), A);
      return { c, r, x: new Val(r).approx() };
    });
    items.sort((a, b) => a.x - b.x);
    items = items.filter((it, i) => !items.slice(0, i).some((o) => Math.abs(o.x - it.x) < 0.000000001 && soft(() => isZero(op2("-", it.r, o.r), { assume: A })) === true));
    for (let k = items.length;k >= 2; k--) {
      const step = tidy(op2("/", P, num2(Q(k))), A);
      const sv = Pv / k;
      for (const start of [...items]) {
        if (!items.includes(start) || start.x >= sv - 0.000000001)
          continue;
        const members = [start];
        for (let j = 1;j < k; j++) {
          const target = start.x + j * sv;
          const hit = items.find((it) => Math.abs(it.x - target) < 0.000000001 && soft(() => isZero(op2("-", op2("-", it.r, start.r), op2("*", num2(Q(j)), step)), { assume: A })) === true);
          if (!hit)
            break;
          members.push(hit);
        }
        if (members.length < k)
          continue;
        const worst = members.map((m) => m.c.verified).sort((a, b) => (rank[b] ?? 3) - (rank[a] ?? 3))[0];
        out.push({ ...start.c, val: new Val(start.r), period: step, verified: worst });
        items = items.filter((it) => !members.includes(it));
      }
    }
    out.push(...items.map((it) => it.c));
  }
  return out;
}
function boundsOf(options, A, x) {
  const fact = A.vars.get(x) ?? { range: { lo: null, hi: null, lc: false, hc: false }, integer: false, nonzero: false };
  let { lo, hi, lc, hc } = fact.range;
  lo = lo === null ? null : new Val(num2(lo));
  hi = hi === null ? null : new Val(num2(hi));
  if (options.range) {
    if (!Array.isArray(options.range) || options.range.length !== 2)
      refuse("bad-argument", "range must be [low, high]");
    const [a, b] = options.range.map((e) => e === null || e === undefined ? null : new Val(tidy(tree(e), A)));
    for (const e of [a, b])
      if (e && freeVariables2(e.tree).size)
        refuse("bad-argument", "the ends of the range must be numbers");
    if (a && (lo === null || compareVals(a, lo, A) >= 0))
      [lo, lc] = [a, true];
    if (b && (hi === null || compareVals(b, hi, A) <= 0))
      [hi, hc] = [b, true];
  }
  return { lo, hi, lc, hc, integer: fact.integer, nonzero: fact.nonzero };
}
function restrict(cands, x, A, solver, bounds) {
  const { lo, hi, lc, hc } = bounds;
  const fact = bounds;
  if (lo === null && hi === null && !fact.integer && !fact.nonzero)
    return cands;
  const inside = (val) => {
    if (freeVariables2(val.tree).size > val.alg.size)
      return null;
    const below = lo === null ? 1 : signOf(Val.merge(op2("-", val.tree, lo.tree), val, lo), A);
    const above = hi === null ? 1 : signOf(Val.merge(op2("-", hi.tree, val.tree), val, hi), A);
    if (below === null || above === null)
      return null;
    if (below < 0 || above < 0)
      return false;
    if (below === 0 && !lc || above === 0 && !hc)
      return false;
    if (fact.nonzero && signOf(val, A) === 0)
      return false;
    if (fact.integer) {
      const q = val.exact ? soft(() => build(val.tree, { assume: A }).rational()) : null;
      if (!q || q.denominator !== 1n)
        return false;
    }
    return true;
  };
  const out = [];
  for (const c of cands) {
    if (!c.period) {
      const ok = inside(c.val);
      if (ok === null)
        solver.note(`could not decide whether ${format2(c.val.tree)} lies in the range given for ${x}; it is kept`);
      if (ok !== false)
        out.push(c);
      continue;
    }
    if (lo === null || hi === null) {
      out.push(c);
      solver.note(`the range given for ${x} is unbounded, so the families are not filtered by it`);
      continue;
    }
    const b = c.val.approx();
    const p = new Val(c.period).approx();
    const from = Math.ceil((lo.approx() - b) / p) - 1;
    const to = Math.floor((hi.approx() - b) / p) + 1;
    if (to - from > 1e4)
      refuse("too-large", "the range holds more than 10,000 members of a family of solutions");
    for (let m = from;m <= to; m++) {
      const val = c.val.map((t) => tidy(op2("+", t, op2("*", num2(m), c.period)), A));
      if (inside(val) !== false)
        out.push({ ...c, val, period: null });
    }
  }
  return out;
}
function solve(equation, name, options = {}) {
  const [lhs, rhs] = sides(equation);
  const diff = op2("-", lhs, rhs);
  const names = [...freeVariables2(diff)].sort();
  const x = name ?? (names.includes("x") ? "x" : names[0]);
  if (!x) {
    const z = soft(() => isZero(diff, {}));
    return new Solutions({ variable: "x", equation: `${format2(lhs)} = ${format2(rhs)}`, solutions: [], rejected: [], complete: z === true || z === "nonzero", all: z === true, conditions: [], notes: [], steps: [] });
  }
  const A = assume(options.assume);
  const solver = new Solver(x, A, options);
  for (const t of subtrees(diff))
    if (t.type === "var")
      solver.taken.add(t.name);
  solver.conditions = new Set;
  const equationText = `${format2(lhs)} = ${format2(rhs)}`;
  const base = { variable: x, equation: equationText };
  let cands = solver.solve(diff);
  if (cands === "all")
    return new Solutions({ ...base, solutions: [], rejected: [], complete: true, all: true, conditions: [], notes: [], steps: solver.steps });
  let numeric = [];
  if (cands === null) {
    const cases = soft(() => absoluteCases(lhs, rhs, x, A, options));
    if (cases)
      return new Solutions({ ...base, ...cases, complete: true, all: false, conditions: [], notes: ["solved by the cases of each absolute value"], steps: [{ rule: "cases of an absolute value", detail: "each absolute value is ± its inside on each stretch between the points where an inside is zero" }] });
    cands = [];
    solver.complete = false;
    const iv = options.interval ?? rangeInterval(A, x);
    if (names.length > 1)
      solver.note("no method applies, and a numeric search needs an equation with no other letters in it");
    else if (!iv)
      solver.note("no method applies; give { interval: [a, b] } for a certified numeric search");
    else {
      numeric = numericRoots(diff, x, iv, solver);
      solver.step("numeric search", `no formula: certified roots on [${iv.map((q) => format2(tree(q))).join(", ")}]`);
    }
  }
  const n = soft(() => build(diff, { assume: A }));
  const denTree = n ? n.polyTree(n.frac.den) : num2(1);
  cands = restrict(cands, x, A, solver, boundsOf(options, A, x));
  const { accepted, rejected } = check(cands, lhs, rhs, x, A, denTree);
  const solutions = finishSolutions([...accepted, ...numeric], A);
  return new Solutions({ ...base, solutions, rejected, complete: solver.complete, all: false, conditions: [...solver.conditions], notes: solver.notes, steps: solver.steps });
}
function absoluteCases(lhs, rhs, x, A, options) {
  const diff = tidy(op2("-", lhs, rhs), A);
  const insides = new Map;
  for (const t of subtrees(diff))
    if (t.type === "call" && t.name === "abs" && dependsOn(t, x))
      insides.set(key(t.args[0]), t.args[0]);
  if (!insides.size || insides.size > 4)
    return null;
  const points = [];
  for (const u of insides.values()) {
    const r = solve([u, num2(0)], x, { assume: options.assume });
    if (!r.complete || r.all || r.solutions.some((s) => s.period))
      return null;
    for (const s of r.solutions)
      if (!points.some((p) => compareVals(p, s.val, A) === 0))
        points.push(s.val);
  }
  points.sort((a, b) => compareVals(a, b, A));
  const ends = [null, ...points, null];
  const pieces = [];
  const isolated = [];
  const holdsAt = (val) => check([{ val, period: null }], lhs, rhs, x, A, num2(1)).accepted.length === 1;
  for (let i = 0;i + 1 < ends.length; i++) {
    const [a, b] = [ends[i], ends[i + 1]];
    if (a !== null && holdsAt(a))
      pieces.push(new Piece(a, a, true, true));
    const q = new Val(num2(a === null && b === null ? ZERO : a === null ? new Rational(BigInt(b.enclosure(64).low.floor()) - 1n) : b === null ? new Rational(BigInt(a.enclosure(64).high.floor()) + 1n) : simplest(a.enclosure(256).high, b.enclosure(256).low)));
    const cased = mapTree(diff, (t) => {
      if (!(t.type === "call" && t.name === "abs" && dependsOn(t, x)))
        return;
      const sg = signOf(new Val(substitute(t.args[0], { [x]: q.tree })), A);
      if (sg === null || sg === 0)
        throw new SymbolicError("too-close", "could not decide the sign of an absolute value's inside");
      return sg > 0 ? t.args[0] : op2("neg", t.args[0]);
    });
    if (isZero(cased, { assume: A }) === true) {
      pieces.push(new Piece(a, b, false, false));
      continue;
    }
    const r = solve([cased, num2(0)], x, { assume: options.assume });
    if (!r.complete || r.all || r.solutions.some((s) => s.period))
      return null;
    for (const s of r.solutions) {
      const above = a === null ? 1 : compareVals(s.val, a, A);
      const below = b === null ? 1 : compareVals(b, s.val, A);
      if (above === null || below === null)
        return null;
      if (above > 0 && below > 0)
        pieces.push(new Piece(s.val, s.val, true, true));
    }
  }
  const joined = joinPieces(pieces.sort((p, q) => p.lo === null ? -1 : q.lo === null ? 1 : compareVals(p.lo, q.lo, A) || (p.isPoint ? -1 : 1)));
  for (const p of joined)
    if (p.isPoint)
      isolated.push({ val: p.lo, period: null, verified: "proven" });
  if (joined.every((p) => p.isPoint))
    return null;
  return { solutions: finishSolutions(isolated, A), rejected: [], set: new RealSet(x, joined, { where: [] }) };
}
function joinPieces(pieces) {
  const joined = [];
  for (const p of pieces) {
    const last = joined[joined.length - 1];
    if (last && last.hi !== null && p.lo !== null && last.hi === p.lo && (last.hiClosed || p.loClosed || last.isPoint || p.isPoint)) {
      joined[joined.length - 1] = new Piece(last.lo, p.hi, last.loClosed || last.isPoint && true, p.isPoint ? true : p.hiClosed);
    } else
      joined.push(p);
  }
  return joined;
}
function rangeInterval(A, x) {
  const r = A.vars.get(x)?.range;
  return r && r.lo !== null && r.hi !== null ? [r.lo, r.hi] : null;
}
function numericRoots(diff, x, interval, solver) {
  const [a, b] = interval.map((q) => {
    const n = build(tree(q), {}).rational();
    if (n === null)
      refuse("bad-argument", "the ends of the interval must be rational numbers");
    return n;
  });
  let found;
  try {
    found = zeros4(diff, [a, b], { variable: x }).exact();
  } catch (e) {
    solver.note(`the numeric search failed: ${e.message}`);
    return [];
  }
  const out = [];
  let sure = true;
  for (const z of found) {
    if (z.kind === "everywhere") {
      solver.note("the two sides agree on the whole interval");
      continue;
    }
    if (z.lo === undefined || z.hi === undefined)
      continue;
    const lo = z.lo instanceof Rational ? z.lo : new Rational(z.lo);
    const hi = z.hi instanceof Rational ? z.hi : new Rational(z.hi);
    const proven = z.kind === "sign-change" || z.kind === "exact" || z.unique === true;
    if (!proven)
      sure = false;
    const name = solver.fresh("root");
    const pseudo = {
      interval: () => [lo, hi],
      definition: format2(diff)
    };
    out.push({ val: lo.equals(hi) ? new Val(num2(lo)) : new Val(v2(name), new Map([[name, pseudo]])), period: null, kind: lo.equals(hi) ? "exact" : "numeric", verified: proven ? lo.equals(hi) ? "proven" : "sign change" : "enclosed" });
  }
  solver.complete = false;
  solver.note(sure ? `these are the roots found on [${a}, ${b}]; each is enclosed by a certified change of sign` : `some roots on [${a}, ${b}] are enclosed without a certified change of sign`);
  return out;
}

class Piece {
  constructor(lo, hi, loClosed, hiClosed) {
    Object.assign(this, { lo, hi, loClosed, hiClosed });
    Object.freeze(this);
  }
  get isPoint() {
    return this.lo !== null && this.hi !== null && this.lo === this.hi;
  }
  toString() {
    if (this.isPoint)
      return `{${format2(this.lo.tree)}}`;
    return `${this.loClosed ? "[" : "("}${this.lo ? format2(this.lo.tree) : "-inf"}, ${this.hi ? format2(this.hi.tree) : "inf"}${this.hiClosed ? "]" : ")"}`;
  }
}

class RealSet {
  constructor(variable, pieces, extras = {}) {
    this.variable = variable;
    this._pieces = pieces;
    Object.assign(this, extras);
    Object.freeze(this);
  }
  get pieces() {
    return this._pieces.map((p) => ({ lo: p.lo && new Expr(p.lo.tree), hi: p.hi && new Expr(p.hi.tree), loClosed: p.loClosed, hiClosed: p.hiClosed }));
  }
  get isEmpty() {
    return this._pieces.length === 0;
  }
  get isAll() {
    return this._pieces.length === 1 && this._pieces[0].lo === null && this._pieces[0].hi === null;
  }
  contains(q) {
    const point = new Val(num2(q instanceof Rational ? q : build(tree(q), {}).rational()));
    const A = assume({});
    let unsure = false;
    for (const p of this._pieces) {
      const a = p.lo === null ? 1 : compareVals(point, p.lo, A);
      const b = p.hi === null ? 1 : compareVals(p.hi, point, A);
      if (a === null || b === null) {
        unsure = true;
        continue;
      }
      if ((a > 0 || a === 0 && p.loClosed) && (b > 0 || b === 0 && p.hiClosed))
        return true;
    }
    return unsure ? null : false;
  }
  intersect(other) {
    return combine(this, other, (a, b) => a && b, "intersect");
  }
  union(other) {
    return combine(this, other, (a, b) => a || b, "union");
  }
  complement() {
    return combine(this, new RealSet(this.variable, []), (a) => !a, "complement");
  }
  enclosures(bits = 64) {
    return this._pieces.map((p) => ({ lo: p.lo && p.lo.enclosure(bits), hi: p.hi && p.hi.enclosure(bits) }));
  }
  toRegionText() {
    const x = this.variable;
    const parts = [];
    for (const p of this._pieces) {
      const q = (val) => val === null ? "_" : val.exact ? soft(() => build(val.tree, {}).rational()) : null;
      const a = q(p.lo);
      const b = q(p.hi);
      if (a === null || b === null)
        return null;
      const text = (r) => r === "_" ? "_" : r.denominator === 1n ? `${r.numerator}` : `(${r.numerator}/${r.denominator})`;
      parts.push(`${text(a)}:${p.loClosed || a === "_" ? "" : "!"}${x}:${p.hiClosed || b === "_" ? "" : "!"}${text(b)}`);
    }
    return parts.length ? parts.join(" || ") : null;
  }
  toString() {
    const body = this._pieces.length ? this._pieces.map(String).join(" U ") : "no real number";
    const lines = [body];
    for (const w of this.where ?? [])
      lines.push(`  ${w.name} ≈ ${w.approx}: a root of ${w.polynomial}`);
    return lines.join(`
`);
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function combine(S, T, rule, what) {
  if (T.variable !== S.variable && T._pieces.length && S._pieces.length)
    refuse("bad-argument", `cannot ${what} a set in ${S.variable} with a set in ${T.variable}`);
  const A = assume({});
  const sorted = [];
  for (const p of [...S._pieces, ...T._pieces]) {
    for (const e of [p.lo, p.hi]) {
      if (e === null)
        continue;
      let placed = false;
      for (let i = 0;i < sorted.length && !placed; i++) {
        const c = compareVals(e, sorted[i], A);
        if (c === null)
          refuse("too-close", `could not tell ${format2(e.tree)} and ${format2(sorted[i].tree)} apart or prove them equal`);
        if (c === 0)
          placed = true;
        else if (c < 0) {
          sorted.splice(i, 0, e);
          placed = true;
        }
      }
      if (!placed)
        sorted.push(e);
    }
  }
  const cmp = (a, b) => a === b ? 0 : compareVals(a, b, A);
  const atPoint = (set, x) => set._pieces.some((p) => {
    const a = p.lo === null ? 1 : cmp(x, p.lo);
    const b = p.hi === null ? 1 : cmp(p.hi, x);
    return (a > 0 || a === 0 && p.loClosed) && (b > 0 || b === 0 && p.hiClosed);
  });
  const inGap = (set, a, b) => set._pieces.some((p) => {
    if (p.lo !== null && p.hi !== null && cmp(p.lo, p.hi) === 0)
      return false;
    const left = p.lo === null || a !== null && cmp(p.lo, a) <= 0;
    const right = p.hi === null || b !== null && cmp(b, p.hi) <= 0;
    return left && right;
  });
  const pieces = [];
  const ends = [null, ...sorted, null];
  for (let i = 0;i + 1 < ends.length; i++) {
    const [a, b] = [ends[i], ends[i + 1]];
    if (a !== null && rule(atPoint(S, a), atPoint(T, a)))
      pieces.push(new Piece(a, a, true, true));
    if (rule(inGap(S, a, b), inGap(T, a, b)))
      pieces.push(new Piece(a, b, false, false));
  }
  const where = [...S.where ?? [], ...T.where ?? []].filter((w, i, all) => all.findIndex((u) => u.name === w.name) === i);
  return new RealSet(S.variable, joinPieces(pieces), { where });
}
function boundaryEquations(t, x) {
  const out = [];
  for (const n of subtrees(t)) {
    if (!n.args || !n.args.some((a) => dependsOn(a, x)))
      continue;
    if (n.type === "op" && n.op === "/")
      out.push(n.args[1]);
    else if (n.type === "op" && n.op === "^") {
      const e = n.args[1];
      if (dependsOn(n.args[0], x) && !(e.type === "num" && e.value.denominator === 1n && e.value.numerator > 0n))
        out.push(n.args[0]);
    } else if (n.type === "call") {
      if (n.name === "sqrt" || n.name === "log" || n.name === "ln" || n.name === "abs" || n.name === "cbrt")
        out.push(n.args[0]);
      else if (n.name === "tan")
        out.push(call2("cos", n.args[0]));
      else if (n.name === "asin" || n.name === "acos")
        out.push(op2("-", op2("^", n.args[0], num2(2)), num2(1)));
      else if (n.name === "min" || n.name === "max")
        out.push(op2("-", n.args[0], n.args[1]));
    }
  }
  return out.filter((b) => dependsOn(b, x));
}
function solveInequality(inequality, name, options = {}) {
  let lhs;
  let rhs;
  let rel;
  if (typeof inequality === "string") {
    const chain = /^([^=<>!]+)(<=|>=|<|>)([^=<>!]+)(<=|>=|<|>)([^=<>!]+)$/.exec(inequality);
    if (chain) {
      const [, a, r1, b, r2, c] = chain;
      const first = solveInequality(`${a}${r1}${b}`, name, options);
      const second = solveInequality(`${b}${r2}${c}`, name ?? first.variable, options);
      const both = first.intersect(second);
      return new RealSet(both.variable, both._pieces, { inequality: `${format2(tree(a))} ${r1} ${format2(tree(b))} ${r2} ${format2(tree(c))}`, where: both.where });
    }
    const m = /^([^=<>!]+)(<=|>=|<|>|!=)([^=<>!]+)$/.exec(inequality);
    if (!m)
      refuse("syntax", `"${inequality}" is not an inequality: expected one of <, <=, >, >=, !=`);
    [lhs, rel, rhs] = [tree(m[1]), m[2], tree(m[3])];
  } else if (Array.isArray(inequality) && inequality.length === 3)
    [lhs, rel, rhs] = [tree(inequality[0]), inequality[1], tree(inequality[2])];
  else
    refuse("syntax", 'an inequality is text such as "x^2 < 4" or [lhs, "<", rhs]');
  const diff = op2("-", lhs, rhs);
  const names = [...freeVariables2(diff)].sort();
  const x = name ?? (names.includes("x") ? "x" : names[0]);
  if (!x)
    refuse("bad-argument", "the inequality has no variable");
  if (names.length > 1)
    refuse("unsupported", "an inequality with other letters in it cannot be decided by testing points");
  const A = assume(options.assume);
  const holds = (s) => rel === "<" ? s < 0 : rel === "<=" ? s <= 0 : rel === ">" ? s > 0 : rel === ">=" ? s >= 0 : s !== 0;
  const points = [];
  const add = (eq, what) => {
    const r = solve(eq, x, { assume: options.assume, range: options.range });
    if (r.all)
      return;
    if (!r.complete)
      refuse("incomplete", `could not find every point where ${what}, so the inequality cannot be decided by testing points`);
    if (r.conditions.length)
      refuse("unsupported", "the inequality depends on conditions that cannot be decided");
    for (const s of r.solutions) {
      if (s.period)
        refuse("needs-range", `the inequality is periodic: give a bounded range for ${x}, such as { range: [0, "2*pi"] }`);
      points.push(s.val);
    }
    for (const s of r.rejected)
      if (s.val)
        points.push(s.val);
  };
  const eqAll = soft(() => isZero(diff, { assume: A })) === true;
  if (!eqAll)
    add([lhs, rhs], "the two sides are equal");
  for (const b of boundaryEquations(diff, x))
    add([b, num2(0)], `${format2(b)} is zero`);
  const range = boundsOf(options, A, x);
  if (range.lo !== null)
    points.push(range.lo);
  if (range.hi !== null)
    points.push(range.hi);
  const sorted = [];
  for (const p of points) {
    let placed = false;
    for (let i = 0;i < sorted.length && !placed; i++) {
      const c = compareVals(p, sorted[i], A);
      if (c === null)
        refuse("too-close", `could not tell ${format2(p.tree)} and ${format2(sorted[i].tree)} apart or prove them equal`);
      if (c === 0)
        placed = true;
      else if (c < 0) {
        sorted.splice(i, 0, p);
        placed = true;
      }
    }
    if (!placed)
      sorted.push(p);
  }
  const inRange = (val) => {
    const a = range.lo === null ? 1 : compareVals(val, range.lo, A);
    const b = range.hi === null ? 1 : compareVals(range.hi, val, A);
    return (a > 0 || a === 0 && range.lc) && (b > 0 || b === 0 && range.hc);
  };
  const signAt = (val) => {
    const d = Val.merge(substitute(diff, { [x]: val.tree }), val);
    try {
      Val.merge(substitute(lhs, { [x]: val.tree }), val).iv(64);
      Val.merge(substitute(rhs, { [x]: val.tree }), val).iv(64);
    } catch {
      return;
    }
    const s = signOf(d, A);
    if (s !== null)
      return s;
    const e = soft(() => d.enclosure(512));
    if (e && e.low.numerator <= 0n && e.high.numerator >= 0n)
      return 0;
    return;
  };
  const sample = (a, b) => {
    if (a === null && b === null)
      return ZERO;
    if (a === null)
      return new Rational(BigInt(b.enclosure(64).low.floor()) - 1n);
    if (b === null)
      return new Rational(BigInt(a.enclosure(64).high.floor()) + 1n);
    for (const bits of [32, 64, 256, 1024]) {
      const ea = a.enclosure(bits);
      const eb = b.enclosure(bits);
      if (ea.high.compareTo(eb.low) < 0)
        return simplest(ea.high, eb.low);
    }
    return refuse("too-close", "two ends are too close to find a test point between them");
  };
  const pieces = [];
  const ends = [null, ...sorted, null];
  for (let i = 0;i + 1 < ends.length; i++) {
    const a = ends[i];
    const b = ends[i + 1];
    if (a !== null && inRange(a)) {
      const s = eqAll ? 0 : signAt(a);
      if (s !== undefined && holds(s))
        pieces.push(new Piece(a, a, true, true));
    }
    const q = new Val(num2(sample(a, b)));
    if (!inRange(q))
      continue;
    const s = eqAll ? 0 : signAt(q);
    if (s !== undefined && s !== null && holds(s))
      pieces.push(new Piece(a, b, false, false));
  }
  const joined = joinPieces(pieces);
  const where = [];
  const seen = new Set;
  for (const p of joined)
    for (const e of [p.lo, p.hi])
      if (e) {
        for (const w of describe(e))
          if (!seen.has(w.name))
            seen.add(w.name), where.push(w);
      }
  return new RealSet(x, joined, { inequality: `${format2(lhs)} ${rel} ${format2(rhs)}`, where });
}
function simplest(a, b) {
  const mid = a.add(b).divide(TWO);
  for (let d = 1n;d <= 1n << 40n; d *= 2n) {
    const n = mid.numerator * d / mid.denominator;
    for (const c of [new Rational(n, d), new Rational(n + 1n, d)])
      if (c.compareTo(a) > 0 && c.compareTo(b) < 0)
        return c;
  }
  return mid;
}

// ../shelf/symbolic/src/calculus.js
var soft2 = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof SymbolicError || e instanceof RangeError || e?.name === "AnalyticError" || e?.name === "SymbolicError")
      return fallback;
    throw e;
  }
};
var has = (t, x) => freeVariables2(t).has(x);
var mapTree2 = (t, f) => {
  const r = f(t);
  if (r !== undefined)
    return r;
  if (!t.args)
    return t;
  const args = t.args.map((a) => mapTree2(a, f));
  return args.every((a, i) => a === t.args[i]) ? t : { ...t, args };
};
var mul = (a, b) => a.type === "num" && a.value.equals(ONE) ? b : b.type === "num" && b.value.equals(ONE) ? a : op2("*", a, b);
var div = (a, b) => b.type === "num" && b.value.equals(ONE) ? a : op2("/", a, b);
var add = (a, b) => a === null ? b : b === null ? a : op2("+", a, b);
var neg = (a) => op2("neg", a);
var pow = (a, e) => e.type === "num" && e.value.equals(ONE) ? a : op2("^", a, e);
var N = (q, d) => num2(d === undefined ? q instanceof Rational ? q : Q(q) : Q(q, d));
var LOGABS = "zz_logabs";
var logAbs = (t) => call2(LOGABS, t);
var KNOWN = {
  "sin|0": N(0),
  "tan|0": N(0),
  "atan|0": N(0),
  "asin|0": N(0),
  "sinh|0": N(0),
  "tanh|0": N(0),
  "asinh|0": N(0),
  "atanh|0": N(0),
  "cos|0": N(1),
  "cosh|0": N(1),
  "exp|0": N(1),
  "log|1": N(0),
  "ln|1": N(0),
  "acos|1": N(0),
  "sqrt|0": N(0),
  "sqrt|1": N(1),
  "abs|0": N(0),
  "atan|1": op2("/", { type: "const", name: "pi" }, N(4)),
  "atan|-1": neg(op2("/", { type: "const", name: "pi" }, N(4))),
  "asin|1": op2("/", { type: "const", name: "pi" }, N(2)),
  "asin|-1": neg(op2("/", { type: "const", name: "pi" }, N(2))),
  "acos|0": op2("/", { type: "const", name: "pi" }, N(2)),
  "acos|-1": { type: "const", name: "pi" }
};
var fold = (t) => {
  if (!t.args)
    return t;
  const args = t.args.map(fold);
  const out = args.every((a, i) => a === t.args[i]) ? t : { ...t, args };
  if (out.type === "call" && args.length === 1) {
    const a = args[0].type === "num" ? args[0].value : args[0].type === "op" && args[0].op === "neg" && args[0].args[0].type === "num" ? args[0].args[0].value.negate() : null;
    if (a !== null && KNOWN[`${out.name}|${a}`])
      return KNOWN[`${out.name}|${a}`];
  }
  return out;
};

class Integrator {
  constructor(x, A) {
    this.x = x;
    this.A = A;
    this.steps = [];
    this.memo = new Map;
    this.budget = 400;
  }
  tidy(t) {
    return soft2(() => expand(t, { assume: this.A }).tree, t);
  }
  step(rule, detail) {
    this.steps.push({ rule, detail });
  }
  linear(u) {
    const x = this.x;
    if (u.type === "var" && u.name === x)
      return { a: N(1), b: N(0) };
    const n = soft2(() => build(u, { assume: this.A }));
    if (!n || !n.E.R.vars.includes(x) || n.frac.num.degree(x) !== 1 || n.frac.den.degree(x) !== 0)
      return null;
    for (const name of [...n.frac.num.variables(), ...n.frac.den.variables()]) {
      const k = n.ctx.byName(name);
      if (k && has(n.genTree({ kernel: k, power: 1 }), x))
        return null;
    }
    const cs = n.frac.num.coefficients(x);
    const F = n.E.F;
    return { a: n.treeOf(F.of(cs[1], n.frac.den)), b: n.treeOf(F.of(cs[0], n.frac.den)) };
  }
  go(t, depth = 0) {
    if (depth > 7 || --this.budget < 0)
      return null;
    const k = key(t);
    if (this.memo.has(k))
      return this.memo.get(k);
    this.memo.set(k, null);
    const mark = this.steps.length;
    const r = this.attempt(t, depth);
    if (r === null)
      this.steps.length = mark;
    this.memo.set(k, r);
    return r;
  }
  attempt(t, depth) {
    const x = this.x;
    if (!has(t, x))
      return mul(t, v2(x));
    if (t.type === "op" && (t.op === "+" || t.op === "-")) {
      const a = this.go(t.args[0], depth);
      const b = a && this.go(t.args[1], depth);
      if (a && b)
        return op2(t.op, a, b);
      return this.whole(t, depth);
    }
    if (t.type === "op" && t.op === "neg") {
      const a = this.go(t.args[0], depth);
      return a && neg(a);
    }
    if (t.type === "op" && t.op === "*") {
      for (const [c, rest] of [[t.args[0], t.args[1]], [t.args[1], t.args[0]]]) {
        if (!has(c, x)) {
          const r = this.go(rest, depth);
          return r && mul(c, r);
        }
      }
    }
    if (t.type === "op" && t.op === "/" && !has(t.args[1], x)) {
      const r = this.go(t.args[0], depth);
      return r && div(r, t.args[1]);
    }
    return this.whole(t, depth);
  }
  whole(t, depth) {
    return this.rational(t) ?? this.table(t) ?? this.rootPower(t) ?? this.trigPolynomial(t) ?? this.rootOfQuadratic(t) ?? this.expAndTrig(t) ?? this.substitution(t, depth) ?? this.rootSubstitution(t, depth) ?? this.expanded(t, depth) ?? this.parts(t, depth);
  }
  rational(t) {
    const x = this.x;
    const n = soft2(() => build(t, { assume: this.A }));
    if (!n)
      return null;
    const used = [...new Set([...n.frac.num.variables(), ...n.frac.den.variables()])];
    if (used.some((name) => name !== x))
      return null;
    const R1 = ring2([x]);
    const uni = (p) => p.into(R1).toUnivariate();
    const top = uni(n.frac.num);
    const bottom = uni(n.frac.den);
    const X = v2(x);
    const polyTree = (cs) => {
      let out = null;
      cs.forEach((c, k) => {
        if (!c.equals(ZERO))
          out = add(out, mul(N(c), k === 0 ? N(1) : k === 1 ? X : pow(X, N(k))));
      });
      return out ?? N(0);
    };
    if (bottom.length === 1) {
      let out = null;
      top.forEach((c, k) => {
        if (!c.equals(ZERO))
          out = add(out, mul(N(c.divide(bottom[0]).divide(Q(k + 1))), pow(X, N(k + 1))));
      });
      this.step("power rule", format2(t));
      return out ?? N(0);
    }
    const pf = soft2(() => partialFractions3(top, bottom));
    if (!pf)
      return null;
    let out = null;
    pf.polynomial.forEach((c, k) => {
      if (!c.equals(ZERO))
        out = add(out, mul(N(c.divide(Q(k + 1))), pow(X, N(k + 1))));
    });
    for (const term of pf.terms) {
      const f = term.factor.map((c) => new Rational(c));
      const m = term.numerator.map((c) => c instanceof Rational ? c : new Rational(c));
      while (m.length && m[m.length - 1].equals(ZERO))
        m.pop();
      if (!m.length)
        continue;
      const p = term.power;
      const fT = polyTree(f);
      const d = f.length - 1;
      let piece = null;
      if (d === 1) {
        const c = m[0].divide(f[1]);
        piece = p === 1 ? mul(N(c), logAbs(fT)) : mul(N(c.divide(Q(1 - p))), pow(fT, N(1 - p)));
      } else if (d === 2) {
        const [c0, b0, a0] = f;
        const D = Q(4).multiply(a0).multiply(c0).subtract(b0.multiply(b0));
        const mm = m[1] ?? ZERO;
        const nn = m[0] ?? ZERO;
        const k1 = mm.divide(Q(2).multiply(a0));
        const k2 = nn.subtract(mm.multiply(b0).divide(Q(2).multiply(a0)));
        const lin = polyTree([b0, Q(2).multiply(a0)]);
        const sqrtD = D.numerator > 0n ? this.tidy(call2("sqrt", N(D))) : null;
        let J;
        if (D.numerator > 0n)
          J = mul(div(N(2), sqrtD), call2("atan", div(lin, sqrtD)));
        else {
          const r = this.tidy(call2("sqrt", N(D.negate())));
          J = div(logAbs(div(op2("-", lin, r), op2("+", lin, r))), r);
        }
        for (let j = 2;j <= p; j++) {
          const first = div(lin, mul(N(Q(j - 1).multiply(D)), pow(fT, N(j - 1))));
          J = op2("+", first, mul(N(Q(2).multiply(a0).multiply(Q(2 * j - 3)).divide(Q(j - 1).multiply(D))), J));
        }
        if (!k1.equals(ZERO))
          piece = p === 1 ? mul(N(k1), D.numerator > 0n ? call2("log", fT) : logAbs(fT)) : mul(N(k1.divide(Q(1 - p))), pow(fT, N(1 - p)));
        if (!k2.equals(ZERO))
          piece = add(piece, mul(N(k2), J));
      } else {
        const df = f.slice(1).map((c, i) => c.multiply(Q(i + 1)));
        const ratio = m.length === df.length ? m[m.length - 1].divide(df[df.length - 1]) : null;
        if (ratio === null || !df.every((c, i) => c.multiply(ratio).equals(m[i] ?? ZERO)))
          return null;
        piece = p === 1 ? mul(N(ratio), logAbs(fT)) : mul(N(ratio.divide(Q(1 - p))), pow(fT, N(1 - p)));
      }
      out = add(out, piece);
    }
    this.step("partial fractions", format2(t));
    return out ?? N(0);
  }
  table(t) {
    const x = this.x;
    const at = (u, F) => {
      const l = this.linear(u);
      if (!l)
        return null;
      this.step("table", `${format2(t)}${l.a.type === "num" && l.a.value.equals(ONE) ? "" : `, with the inside ${format2(u)} linear`}`);
      return div(F(u), l.a);
    };
    const one = N(1);
    if (t.type === "call" && t.args.length === 1) {
      const u = t.args[0];
      const T = {
        exp: (w) => call2("exp", w),
        sin: (w) => neg(call2("cos", w)),
        cos: (w) => call2("sin", w),
        tan: (w) => neg(logAbs(call2("cos", w))),
        sinh: (w) => call2("cosh", w),
        cosh: (w) => call2("sinh", w),
        tanh: (w) => call2("log", call2("cosh", w)),
        log: (w) => op2("-", mul(w, call2("log", w)), w),
        ln: (w) => op2("-", mul(w, call2("log", w)), w),
        atan: (w) => op2("-", mul(w, call2("atan", w)), div(call2("log", op2("+", one, pow(w, N(2)))), N(2))),
        asin: (w) => op2("+", mul(w, call2("asin", w)), call2("sqrt", op2("-", one, pow(w, N(2))))),
        acos: (w) => op2("-", mul(w, call2("acos", w)), call2("sqrt", op2("-", one, pow(w, N(2))))),
        sqrt: (w) => mul(N(2, 3), pow(w, N(3, 2)))
      }[t.name];
      return T ? at(u, T) : null;
    }
    if (t.type === "op" && t.op === "^") {
      const [base, e] = t.args;
      if (!has(e, x)) {
        if (base.type === "call" && base.name === "exp")
          return this.table(call2("exp", this.tidy(op2("*", e, base.args[0]))));
        if (base.type === "call" && e.type === "num" && e.value.equals(Q(-1)) && this.linear(base.args[0] ?? N(0))) {
          if (base.name === "sin")
            return at(base.args[0], (w) => logAbs(call2("tan", div(w, N(2)))));
          if (base.name === "cos")
            return at(base.args[0], (w) => logAbs(op2("+", div(N(1), call2("cos", w)), call2("tan", w))));
        }
        if (e.type === "num" && e.value.equals(Q(-1)))
          return at(base, (w) => logAbs(w));
        if (base.type === "call" && e.type === "num" && e.value.equals(Q(-2))) {
          if (base.name === "cos")
            return at(base.args[0], (w) => call2("tan", w));
          if (base.name === "sin")
            return at(base.args[0], (w) => neg(div(call2("cos", w), call2("sin", w))));
        }
        const e1 = this.tidy(op2("+", e, one));
        return at(base, (w) => div(pow(w, e1), e1));
      }
      if (!has(base, x))
        return at(e, (w) => div(pow(base, w), call2("log", base)));
    }
    if (t.type === "op" && t.op === "/" && !has(t.args[0], x)) {
      const d = t.args[1];
      const r = this.table(pow(d, N(-1))) ?? (d.type === "op" && d.op === "^" && !has(d.args[1], x) ? this.table(pow(d.args[0], this.tidy(neg(d.args[1])))) : null) ?? (d.type === "call" && d.name === "sqrt" ? this.table(pow(d.args[0], N(-1, 2))) : null);
      return r && mul(t.args[0], r);
    }
    return null;
  }
  rootPower(t) {
    const x = this.x;
    const n = soft2(() => build(t, { assume: this.A }));
    if (!n)
      return null;
    const used = [...new Set([...n.frac.num.variables(), ...n.frac.den.variables()])];
    const roots = used.map((name) => n.ctx.byName(name)).filter((k) => k && k.kind === "root");
    if (roots.length !== 1 || used.some((name) => name !== x && name !== roots[0].name))
      return null;
    const k = roots[0];
    const l = this.linear(k.base);
    if (!l)
      return null;
    const m = Math.max(...k.qs);
    const top = n.frac.num.terms();
    const bottom = n.frac.den.terms();
    if (top.length !== 1 || bottom.length !== 1)
      return null;
    const R = n.E.R;
    const deg = (term, name) => R.vars.includes(name) ? term.exponents[R.indexOf(name)] : 0;
    const dx = deg(top[0], x) - deg(bottom[0], x);
    if (dx !== 0 && !(k.base.type === "var" && k.base.name === x))
      return null;
    const e = Q(deg(top[0], k.name) - deg(bottom[0], k.name), m).add(Q(dx));
    if (e.equals(Q(-1)))
      return null;
    const c = top[0].coefficient.divide(bottom[0].coefficient);
    const e1 = e.add(ONE);
    this.step("power rule", format2(t));
    return div(mul(N(c.divide(e1)), pow(k.base, N(e1))), l.a);
  }
  trigPolynomial(t) {
    const x = this.x;
    if (![...subtrees(t)].some((n) => n.type === "call" && (n.name === "sin" || n.name === "cos")))
      return null;
    const n = soft2(() => build(t, { assume: this.A, pythagorean: false }));
    if (!n || !n.frac.den.isConstant())
      return null;
    const used = n.frac.num.variables();
    const ks = used.map((name) => n.ctx.byName(name));
    if (!ks.length || ks.some((k) => !k || k.kind !== "opaque" || k.tree.type !== "call" || !(k.tree.name === "sin" || k.tree.name === "cos")))
      return null;
    const u = ks[0].tree.args[0];
    const freq = ks.map((k) => {
      if (key(k.tree.args[0]) === key(u))
        return ONE;
      const r = soft2(() => build(op2("/", k.tree.args[0], u), { assume: this.A }).rational());
      return r ?? null;
    });
    if (freq.some((r) => r === null || r.equals(ZERO)))
      return null;
    const l = this.linear(u);
    if (!l)
      return null;
    const R = n.E.R;
    const F = {
      of: (k, c, s) => new Map([[k.toString(), [k, c, s]]]),
      add(a, b) {
        const out = new Map(a);
        for (const [id, [k, c, s]] of b) {
          const [, c0, s0] = out.get(id) ?? [k, ZERO, ZERO];
          out.set(id, [k, c0.add(c), s0.add(s)]);
        }
        return out;
      },
      mul(a, b) {
        let out = new Map;
        const put = (k, c, s) => {
          if (k.numerator < 0n)
            [k, s] = [k.negate(), s.negate()];
          if (k.equals(ZERO))
            s = ZERO;
          out = F.add(out, F.of(k, c, s));
        };
        const h = Q(1, 2);
        for (const [, [j, c1, s1]] of a)
          for (const [, [k, c2, s2]] of b) {
            put(j.subtract(k), c1.multiply(c2).multiply(h), ZERO);
            put(j.add(k), c1.multiply(c2).multiply(h), ZERO);
            put(j.subtract(k), s1.multiply(s2).multiply(h), ZERO);
            put(j.add(k), s1.multiply(s2).multiply(h).negate(), ZERO);
            put(j.add(k), ZERO, s1.multiply(c2).multiply(h));
            put(j.subtract(k), ZERO, s1.multiply(c2).multiply(h));
            put(j.add(k), ZERO, c1.multiply(s2).multiply(h));
            put(k.subtract(j), ZERO, c1.multiply(s2).multiply(h));
          }
        return out;
      },
      pow(a, e) {
        let out = F.of(ZERO, ONE, ZERO);
        for (let i = 0;i < e; i++)
          out = F.mul(out, a);
        return out;
      }
    };
    const den = n.frac.den.toConstant();
    let total = new Map;
    for (const { coefficient, exponents } of n.frac.num.terms()) {
      let term = F.of(ZERO, ONE, ZERO);
      let size = 0;
      ks.forEach((k, i) => {
        const e = exponents[R.indexOf(used[i])];
        size += e;
        if (size > 24)
          return;
        term = F.mul(term, F.pow(k.tree.name === "sin" ? F.of(freq[i], ZERO, ONE) : F.of(freq[i], ONE, ZERO), e));
      });
      if (size > 24)
        return null;
      const scaled = new Map([...term].map(([id, [k, c, s]]) => [id, [k, c.multiply(coefficient).divide(den), s.multiply(coefficient).divide(den)]]));
      total = F.add(total, scaled);
    }
    let out = null;
    for (const [k, c, s] of [...total.values()].sort((p, q) => p[0].compareTo(q[0]))) {
      if (k.equals(ZERO)) {
        if (!c.equals(ZERO))
          out = add(out, mul(N(c), v2(x)));
        continue;
      }
      const w = k.equals(ONE) ? u : this.tidy(mul(N(k), u));
      if (!c.equals(ZERO))
        out = add(out, div(mul(N(c.divide(k)), call2("sin", w)), l.a));
      if (!s.equals(ZERO))
        out = add(out, div(mul(N(s.divide(k).negate()), call2("cos", w)), l.a));
    }
    this.step("powers of sine and cosine written with multiple angles", format2(t));
    return out ?? N(0);
  }
  rootOfQuadratic(t) {
    const x = this.x;
    let inside = null;
    let inverse = false;
    if (t.type === "call" && t.name === "sqrt")
      inside = t.args[0];
    else if (t.type === "op" && t.op === "^" && t.args[1].type === "num" && t.args[1].value.abs().equals(Q(1, 2)))
      [inside, inverse] = [t.args[0], t.args[1].value.numerator < 0n];
    else if (t.type === "op" && t.op === "/" && t.args[0].type === "num" && t.args[0].value.equals(ONE) && t.args[1].type === "call" && t.args[1].name === "sqrt")
      [inside, inverse] = [t.args[1].args[0], true];
    if (!inside)
      return null;
    const n = soft2(() => build(inside, { assume: this.A }));
    if (!n || !n.frac.den.isConstant() || n.frac.num.variables().some((name) => name !== x) || n.frac.num.degree(x) !== 2)
      return null;
    const [c, b, a] = n.frac.num.into(ring2([x])).toUnivariate().map((q) => q.divide(n.frac.den.toConstant()));
    const X = v2(x);
    const lin = this.tidy(op2("+", mul(N(Q(2).multiply(a)), X), N(b)));
    const root = call2("sqrt", inside);
    const disc = b.multiply(b).subtract(Q(4).multiply(a).multiply(c));
    let base;
    if (a.numerator > 0n) {
      const ra = this.tidy(call2("sqrt", N(a)));
      base = div(logAbs(op2("+", lin, mul(mul(N(2), ra), root))), ra);
    } else {
      if (disc.numerator <= 0n)
        return null;
      const ra = this.tidy(call2("sqrt", N(a.negate())));
      base = div(call2("asin", div(this.tidy(neg(lin)), this.tidy(call2("sqrt", N(disc))))), ra);
    }
    this.step("square root of a quadratic", `${format2(t)}: the standard form found by a trigonometric substitution`);
    if (inverse)
      return base;
    return op2("+", mul(div(lin, N(Q(4).multiply(a))), root), mul(N(disc.negate().divide(Q(8).multiply(a))), base));
  }
  expAndTrig(t) {
    if (!(t.type === "op" && t.op === "*"))
      return null;
    const [p, q] = t.args;
    const pick = (e, g) => e.type === "call" && e.name === "exp" && g.type === "call" && (g.name === "sin" || g.name === "cos") ? [e, g] : null;
    const pair = pick(p, q) ?? pick(q, p);
    if (!pair)
      return null;
    const [e, g] = pair;
    const l1 = this.linear(e.args[0]);
    const l2 = this.linear(g.args[0]);
    if (!l1 || !l2)
      return null;
    const den = op2("+", pow(l1.a, N(2)), pow(l2.a, N(2)));
    const w = g.args[0];
    const inner = g.name === "sin" ? op2("-", mul(l1.a, call2("sin", w)), mul(l2.a, call2("cos", w))) : op2("+", mul(l1.a, call2("cos", w)), mul(l2.a, call2("sin", w)));
    this.step("by parts twice", `${format2(t)}: the integral returns, and is solved for`);
    return div(mul(e, inner), den);
  }
  substitution(t, depth) {
    const x = this.x;
    const seen = new Set;
    const candidates = [];
    for (const g of subtrees(t)) {
      if (g === t || !has(g, x) || g.type === "var" && g.name === x)
        continue;
      const k = key(g);
      if (seen.has(k))
        continue;
      seen.add(k);
      if (this.linear(g) && !(g.type === "call"))
        continue;
      candidates.push(g);
      if (candidates.length >= 14)
        break;
    }
    const uName = `zz_u${depth}`;
    for (const g of candidates) {
      const k = key(g);
      const replaced = mapTree2(t, (s) => key(s) === k ? v2(uName) : undefined);
      const dg = simplify3(derivative2(g, x));
      const again = (w) => mapTree2(w, (s) => key(s) === k ? v2(uName) : undefined);
      let q = soft2(() => expand(op2("/", replaced, dg), { assume: this.A }).tree);
      if (q && has(q, x))
        q = soft2(() => expand(again(q), { assume: this.A }).tree);
      if (!q || has(q, x))
        continue;
      const inner = new Integrator(uName, this.A);
      inner.budget = Math.min(this.budget, 120);
      const r = inner.go(q, depth + 1);
      this.budget -= 120 - Math.max(inner.budget, 0);
      if (!r)
        continue;
      this.step("substitution", `u = ${format2(g)}, du = ${format2(dg)} dx: the integrand becomes ${format2(q).replaceAll(uName, "u")}`);
      this.steps.push(...inner.steps.map((st) => ({ rule: st.rule, detail: st.detail.replaceAll(uName, "u") })));
      return substitute(r, { [uName]: g });
    }
    return null;
  }
  rootSubstitution(t, depth) {
    const x = this.x;
    const uName = `zz_r${depth}`;
    for (const g of subtrees(t)) {
      if (!(g.type === "call" && g.name === "sqrt" && has(g, x)))
        continue;
      const l = this.linear(g.args[0]);
      if (!l)
        continue;
      const k = key(g);
      const U = v2(uName);
      const xOfU = div(op2("-", pow(U, N(2)), l.b), l.a);
      const replaced = substitute(mapTree2(t, (s) => key(s) === k ? U : undefined), { [x]: xOfU });
      const q = soft2(() => expand(op2("*", replaced, div(mul(N(2), U), l.a)), { assume: this.A }).tree);
      if (!q || has(q, x))
        continue;
      const inner = new Integrator(uName, this.A);
      inner.budget = Math.min(this.budget, 120);
      const r = inner.go(q, depth + 1);
      this.budget -= 120 - Math.max(inner.budget, 0);
      if (!r)
        continue;
      this.step("substitution", `u = ${format2(g)}, so ${x} = ${format2(xOfU).replaceAll(uName, "u")} and dx = ${format2(div(mul(N(2), U), l.a)).replaceAll(uName, "u")} du: the integrand becomes ${format2(q).replaceAll(uName, "u")}`);
      this.steps.push(...inner.steps.map((st) => ({ rule: st.rule, detail: st.detail.replaceAll(uName, "u") })));
      return substitute(r, { [uName]: g });
    }
    return null;
  }
  expanded(t, depth) {
    const e = this.tidy(t);
    if (key(e) === key(t) || !(e.type === "op" && (e.op === "+" || e.op === "-")))
      return null;
    const r = this.go(e, depth + 1);
    if (r)
      this.step("multiplied out", `${format2(t)} = ${format2(e)}`);
    return r;
  }
  parts(t, depth) {
    const x = this.x;
    if (depth > 5)
      return null;
    const factors = [];
    const walk = (n, inv) => {
      if (n.type === "op" && n.op === "*")
        n.args.forEach((a) => walk(a, inv));
      else if (n.type === "op" && n.op === "/") {
        walk(n.args[0], inv);
        walk(n.args[1], !inv);
      } else
        factors.push(inv ? pow(n, N(-1)) : n);
    };
    walk(t, false);
    const rank = (f) => {
      const b = f.type === "op" && f.op === "^" && f.args[1].type === "num" && f.args[1].value.numerator > 0n ? f.args[0] : f;
      if (b.type === "call" && /^(log|ln|atan|asin|acos)$/.test(b.name))
        return 0;
      const n = soft2(() => build(f, { assume: this.A }));
      if (n && n.frac.den.isConstant() && n.frac.num.variables().every((name) => name === x))
        return 1;
      return 9;
    };
    const order = factors.map((f, i) => ({ f, i, r: has(f, x) ? rank(f) : 9 })).filter((o) => o.r < 9).sort((p, q) => p.r - q.r);
    if (factors.length === 1 && order.length && order[0].r === 0)
      order[0].alone = true;
    for (const { f: u, i } of order) {
      const rest = factors.filter((_, j) => j !== i);
      const dv = rest.length ? rest.reduce((p, q) => op2("*", p, q)) : N(1);
      const mark = this.steps.length;
      const V = this.go(dv, depth + 1);
      const du = V && simplify3(derivative2(u, x));
      const next = V && this.tidy(op2("*", this.clean(V), du));
      const tail = V && this.go(next, depth + 1);
      if (!tail) {
        this.steps.length = mark;
        continue;
      }
      this.steps.splice(mark, 0, { rule: "by parts", detail: `u = ${format2(u)}, dv = ${format2(dv)} dx: u·v − ∫ v du with v = ${format2(this.clean(V))}, leaving ∫ ${format2(next)} dx` });
      return op2("-", mul(u, V), tail);
    }
    return null;
  }
  clean(t) {
    return mapTree2(t, (n) => n.type === "call" && n.name === LOGABS ? call2("log", this.clean(n.args[0])) : undefined);
  }
}

class Antiderivative {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  toString() {
    if (!this.found)
      return `no antiderivative found for ${this.integrand} by the methods of the course`;
    return `${this.result} + C   (${this.verified === "proven" ? "proven: its derivative is the integrand" : `checked: its derivative agrees with the integrand at ${this.checkedAt} test points`})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function integrate(f, name, options = {}) {
  const t = tree(f);
  const names = [...freeVariables2(t)].sort();
  const x = name ?? (names.includes("x") || !names.length ? "x" : names[0]);
  const A = assume(options.assume);
  const I = new Integrator(x, A);
  const base = { integrand: new Expr(t), variable: x };
  let raw = I.go(t);
  if (!raw) {
    const e = I.tidy(t);
    if (key(e) !== key(t))
      raw = I.go(e);
  }
  if (!raw)
    return new Antiderivative({ ...base, found: false, result: null, verified: null, steps: [] });
  const plain = I.clean(raw);
  const d = simplify3(derivative2(plain, x));
  const verdict = soft2(() => equal(d, t, { assume: A }));
  if (!verdict || verdict.verdict === "different" || verdict.verdict !== "equal" && !((verdict.agreedAt ?? 0) >= 6))
    return new Antiderivative({ ...base, found: false, result: null, verified: null, steps: [], discarded: new Expr(plain) });
  const result = new Expr(I.tidyResult(raw, A));
  const out = { ...base, found: true, result, verified: verdict.verdict === "equal" ? "proven" : "checked", checkedAt: verdict.agreedAt ?? null, steps: I.steps };
  if (options.from !== undefined && options.to !== undefined)
    Object.assign(out, definite2(t, tree(result), x, options.from, options.to, A));
  return new Antiderivative(out);
}
Integrator.prototype.tidyResult = function(raw, A) {
  const terms = [];
  const walk = (n, sign) => {
    if (n.type === "op" && n.op === "+") {
      walk(n.args[0], sign);
      walk(n.args[1], sign);
    } else if (n.type === "op" && n.op === "-") {
      walk(n.args[0], sign);
      walk(n.args[1], -sign);
    } else if (n.type === "op" && n.op === "neg")
      walk(n.args[0], -sign);
    else
      terms.push(sign < 0 ? neg(n) : n);
  };
  walk(raw, 1);
  const withAbs = (n) => mapTree2(n, (s) => {
    if (!(s.type === "call" && s.name === LOGABS))
      return;
    const inner = withAbs(s.args[0]);
    const sg = soft2(() => A.sign(this.clean(inner)));
    return call2("log", sg === "positive" ? inner : call2("abs", inner));
  });
  const tidyTerm = (n) => {
    const marker = new Map;
    let i = 0;
    const hidden = mapTree2(n, (s) => {
      if (s.type === "call" && s.name === LOGABS) {
        const name = `zz_l${i++}`;
        marker.set(name, s);
        return v2(name);
      }
      return;
    });
    const e = soft2(() => expand(hidden, { assume: A }).tree, hidden);
    return withAbs(substitute(e, Object.fromEntries(marker)));
  };
  const rational = [];
  const others = [];
  for (const term of terms)
    ([...subtrees(term)].some((s) => s.type === "call" && s.name !== "sqrt") ? others : rational).push(term);
  const parts = [];
  if (rational.length)
    parts.push(tidyTerm(rational.reduce((p, q) => op2("+", p, q))));
  for (const o of others)
    parts.push(tidyTerm(o));
  terms.length = 0;
  for (const part of parts)
    walk(part, 1);
  const nonzero = terms.filter((p) => !(p.type === "num" && p.value.equals(ZERO)));
  if (!nonzero.length)
    return N(0);
  const flipped = (n) => {
    if (n.type === "op" && n.op === "neg")
      return n.args[0];
    if (n.type === "num")
      return n.value.numerator < 0n ? num2(n.value.negate()) : null;
    if (n.type === "op" && (n.op === "*" || n.op === "/")) {
      const f = flipped(n.args[0]);
      return f && (f.type === "num" && f.value.equals(ONE) && n.op === "*" ? n.args[1] : op2(n.op, f, n.args[1]));
    }
    return null;
  };
  return nonzero.reduce((p, q) => {
    const f = flipped(q);
    return f ? op2("-", p, f) : op2("+", p, q);
  });
};
var INFINITE_END = /^[+-]?(inf|infinity|∞)$/;
var isInfiniteEnd = (p) => typeof p === "string" && INFINITE_END.test(p.trim());
var endText = (p) => p.trim().startsWith("-") ? "-inf" : "inf";
function improper(t, F, x, from, to, A, out) {
  const at = (p, side) => {
    const L = soft2(() => limit(F, x, isInfiniteEnd(p) ? endText(p) : p, isInfiniteEnd(p) ? {} : { side }));
    return L?.kind === "finite" ? tree(L.value) : L?.kind === "inf" || L?.kind === "-inf" ? L.kind : null;
  };
  const end = (p) => isInfiniteEnd(p) ? endText(p) : soft2(() => build(tree(p), {}).rational());
  const ea = end(from);
  const eb = end(to);
  const cert = ea !== null && eb !== null ? soft2(() => fn2(t, { variable: x }).improperIntegral(ea, eb).exact()) : null;
  out.improper = true;
  if (cert === Infinity || cert === -Infinity) {
    out.value = null;
    out.diverges = true;
    out.note = `the integral diverges (to ${cert > 0 ? "" : "-"}infinity), proven by certified asymptotics`;
    return out;
  }
  const Fb = at(to, "left");
  const Fa = at(from, "right");
  const finite = (e) => e !== null && typeof e !== "string";
  const value = finite(Fa) && finite(Fb) ? soft2(() => fold(expand(op2("-", Fb, Fa), { assume: A }).tree)) : null;
  const numeric = cert && cert.low !== undefined ? { low: cert.low, high: cert.high } : null;
  out.enclosure = numeric;
  if (!value) {
    out.note = numeric ? "the antiderivative has no finite limit found at an end; the certified value is in enclosure" : "the limits of the antiderivative at the ends could not be found";
    return out;
  }
  const exact = soft2(() => evaluate(value, {}, 128));
  if (!numeric) {
    out.note = `the limits of F at the ends give ${format2(value)}, but the integral could not be certified (the integrand may be unbounded inside the interval), so that is not offered as its value`;
    return out;
  }
  out.agrees = exact ? !(exact.high.compareTo(numeric.low) < 0 || numeric.high.compareTo(exact.low) < 0) : null;
  if (out.agrees)
    out.value = new Expr(value);
  else
    out.note = exact ? "the limits of F at the ends disagree with the certified improper integral" : "F(b) − F(a) could not be evaluated";
  return out;
}
function definite2(t, F, x, from, to, A) {
  if (isInfiniteEnd(from) || isInfiniteEnd(to)) {
    const show = (p) => new Expr(isInfiniteEnd(p) ? v2(endText(p)) : tree(p));
    return improper(t, F, x, from, to, A, { from: show(from), to: show(to), value: null, enclosure: null, agrees: null, note: null });
  }
  const a = tree(from);
  const b = tree(to);
  const at = (p) => fold(substitute(F, { [x]: p }));
  let value = soft2(() => fold(expand(op2("-", at(b), at(a)), { assume: A }).tree));
  const out = { from: new Expr(a), to: new Expr(b), value: null, enclosure: null, agrees: null, note: null };
  if ([...freeVariables2(t), ...freeVariables2(a), ...freeVariables2(b)].some((n) => n !== x)) {
    out.value = value ? new Expr(value) : null;
    out.note = "with letters in it the value is F(b) − F(a) only where the integrand is continuous between the ends";
    return out;
  }
  const end = (p) => soft2(() => build(p, {}).rational()) ?? soft2(() => {
    const e = evaluate(p, {}, 80);
    return { approx: e.low.add(e.high).divide(Q(2)) };
  });
  const qa = end(a);
  const qb = end(b);
  const pa = qa?.approx ?? qa;
  const pb = qb?.approx ?? qb;
  const exactEnds = qa instanceof Rational && qb instanceof Rational;
  const numeric = pa && pb && soft2(() => {
    const flip = pa.compareTo(pb) > 0;
    const r = quad1(t, x, {}, flip ? pb : pa, flip ? pa : pb, { tol: new Rational(1n, 1n << 40n) });
    return flip ? { low: r.iv.hi.negate(), high: r.iv.lo.negate() } : { low: r.iv.lo, high: r.iv.hi };
  });
  if (!numeric) {
    if (exactEnds) {
      const r = improper(t, F, x, qa, qb, A, { ...out });
      if (r.value || r.diverges)
        return r;
      delete out.improper;
    }
    out.note = "the integrand could not be bounded on the interval (it may be undefined or unbounded inside), so F(b) − F(a) is not offered as the integral";
    return out;
  }
  if (exactEnds)
    out.enclosure = numeric;
  const exact = value && soft2(() => evaluate(value, {}, 128));
  const slack = exactEnds ? ZERO : new Rational(1n, 1n << 30n);
  out.agrees = exact ? !(exact.high.compareTo(numeric.low.subtract(slack)) < 0 || numeric.high.add(slack).compareTo(exact.low) < 0) : null;
  if (out.agrees)
    out.value = new Expr(value);
  else
    out.note = exact ? "F(b) − F(a) disagrees with certified quadrature: the antiderivative jumps inside the interval" : "F(b) − F(a) could not be evaluated";
  return out;
}
function taylorCoefficients(t, x, a, order, A) {
  const out = [];
  let d = t;
  let fact = ONE;
  for (let k = 0;k <= order; k++) {
    if (k > 0) {
      d = soft2(() => expand(simplify3(derivative2(d, x)), { assume: A }).tree, null) ?? simplify3(derivative2(d, x));
      fact = fact.multiply(Q(k));
    }
    const at = fold(substitute(d, { [x]: a }));
    const c = soft2(() => fold(expand(op2("/", at, num2(fact)), { assume: A }).tree));
    if (c === null)
      return null;
    if (!soft2(() => freeVariables2(c).size ? true : evaluate(c, {}, 64)))
      return null;
    out.push(c);
  }
  return out;
}
var isZeroTree = (c, A) => soft2(() => isZero(c, { assume: A })) === true;
function seriesTree(coefs, x, a, lowest = 0) {
  const h = a.type === "num" && a.value.equals(ZERO) ? v2(x) : op2("-", v2(x), a);
  let out = null;
  coefs.forEach((c, i) => {
    if (c.type === "num" && c.value.equals(ZERO))
      return;
    const k = i + lowest;
    const p = k === 0 ? null : k === 1 ? h : op2("^", h, num2(k));
    const term = p === null ? c : c.type === "num" && c.value.equals(ONE) ? p : c.type === "num" && c.value.equals(Q(-1)) ? neg(p) : op2("*", c, p);
    out = out === null ? term : term.type === "op" && term.op === "neg" ? op2("-", out, term.args[0]) : term.type === "op" && term.op === "*" && term.args[0].type === "num" && term.args[0].value.numerator < 0n ? op2("-", out, op2("*", num2(term.args[0].value.negate()), term.args[1])) : term.type === "num" && term.value.numerator < 0n ? op2("-", out, num2(term.value.negate())) : op2("+", out, term);
  });
  return out ?? num2(0);
}
function taylor(f, name = "x", about = 0, order = 6, options = {}) {
  const A = assume(options.assume);
  const t = tree(f);
  const a = tree(about);
  const x = name;
  let coefs = taylorCoefficients(t, x, a, order, A);
  let lowest = 0;
  if (!coefs) {
    const n = soft2(() => build(t, { assume: A }));
    if (!n)
      refuse("undefined", `${format2(t)} cannot be expanded at ${x} = ${format2(a)}`);
    const top = n.polyTree(n.frac.num);
    const bottom = n.polyTree(n.frac.den);
    let q = 0;
    let dc = null;
    for (let extra = 0;extra <= 12 && !dc; extra++) {
      const cs = taylorCoefficients(bottom, x, a, order + extra + 2, A);
      if (!cs)
        refuse("undefined", `${format2(t)} cannot be expanded at ${x} = ${format2(a)}: a derivative is undefined there`);
      q = cs.findIndex((c) => !isZeroTree(c, A));
      if (q >= 0 && q <= extra + 1)
        dc = cs;
      else if (q >= 0)
        dc = taylorCoefficients(bottom, x, a, order + 2 * q + 2, A);
    }
    if (!dc)
      refuse("undefined", "the denominator vanishes to too high an order at the point");
    const nc = taylorCoefficients(top, x, a, order + q, A);
    if (!nc)
      refuse("undefined", `${format2(t)} cannot be expanded at ${x} = ${format2(a)}: a derivative is undefined there`);
    const d = dc.slice(q);
    const out = [];
    for (let k = 0;k <= order + q; k++) {
      let s = nc[k] ?? num2(0);
      for (let j = 0;j < k; j++)
        if (d[k - j])
          s = op2("-", s, op2("*", out[j], d[k - j]));
      out.push(expand(op2("/", s, d[0]), { assume: A }).tree);
    }
    coefs = out;
    lowest = -q;
    while (coefs.length > 1 && isZeroTree(coefs[0], A)) {
      coefs = coefs.slice(1);
      lowest++;
    }
  }
  return { polynomial: new Expr(seriesTree(coefs, x, a, lowest)), coefficients: coefs.map((c) => new Expr(c)), lowest, order, about: new Expr(a), variable: x, toString() {
    return `${this.polynomial} + …`;
  } };
}

class Limit {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  toString() {
    const where = `${this.variable} -> ${this.at}${this.side ? ` from the ${this.side}` : ""}`;
    if (this.kind === "finite")
      return `${this.value}   (${where}; ${this.method}${this.confirmed ? "; confirmed by certified evaluation" : ""})`;
    if (this.kind === "numeric")
      return `${this.text}   (${where}; certified enclosure, no closed form found)`;
    if (this.kind === "none")
      return `no limit: ${this.reason}   (${where})`;
    if (this.kind === "unknown")
      return `not found   (${where})`;
    return `${this.kind}   (${where}; ${this.method})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function limit(f, name = "x", at = 0, options = {}) {
  const A = assume(options.assume);
  const t = tree(f);
  const x = name;
  const atText = typeof at === "string" && /^[+-]?inf(inity)?$/.test(at.trim()) ? at.trim().replace("infinity", "inf").replace(/^\+/, "") : null;
  const base = { variable: x, at: atText ?? format2(tree(at)), side: options.side ?? null, expression: new Expr(t) };
  const numericOnly = [...freeVariables2(t)].every((n) => n === x);
  const certified = (where, side) => numericOnly ? soft2(() => {
    const r = fn2(t, { variable: x }).limit(where, side ? { side } : {});
    return r && r.low !== undefined ? r : null;
  }) : null;
  const finish = (value, method, cert) => {
    const val = soft2(() => expand(value, { assume: A }).tree, value);
    let confirmed = false;
    if (cert && !freeVariables2(val).size) {
      const e = soft2(() => evaluate(val, {}, 96));
      if (e) {
        if (e.high.compareTo(cert.low) < 0 || cert.high.compareTo(e.low) < 0)
          return new Limit({ ...base, kind: "numeric", enclosure: cert, text: numericText(cert), method: "certified evaluation (the closed form found disagreed and was dropped)" });
        confirmed = true;
      }
    }
    return new Limit({ ...base, kind: "finite", value: new Expr(val), method, confirmed, enclosure: cert ?? null });
  };
  const fallback = (where, side, cert = certified(where, side)) => {
    if (cert) {
      const w = cert.high.subtract(cert.low);
      const exact = w.equals(ZERO);
      if (exact)
        return new Limit({ ...base, kind: "finite", value: new Expr(num2(cert.low)), method: "certified evaluation", confirmed: true, enclosure: cert });
      return new Limit({ ...base, kind: "numeric", enclosure: cert, text: numericText(cert), method: "certified evaluation" });
    }
    return new Limit({ ...base, kind: "unknown" });
  };
  if (t.type === "op" && t.op === "^" && has(t.args[1], x) && !options._inner) {
    const inner = soft2(() => limit(op2("*", t.args[1], call2("log", t.args[0])), x, at, { ...options, _inner: true }));
    if (inner?.kind === "finite") {
      const cert = atText ? certified(atText, null) : null;
      return finish(call2("exp", tree(inner.value)), `the limit of the logarithm (${inner.method}), then exp`, cert);
    }
  }
  const ENDS = { atan: [op2("/", { type: "const", name: "pi" }, N(2)), neg(op2("/", { type: "const", name: "pi" }, N(2)))], tanh: [N(1), N(-1)], exp: ["inf", N(0)], log: ["inf", null], ln: ["inf", null], sqrt: ["inf", null], sinh: ["inf", "-inf"], cosh: ["inf", "inf"] };
  if (t.type === "call" && t.args.length === 1 && ENDS[t.name]) {
    const inner = soft2(() => limit(t.args[0], x, at, { ...options, _inner: true }));
    const end = inner?.kind === "inf" ? ENDS[t.name][0] : inner?.kind === "-inf" ? ENDS[t.name][1] : null;
    if (typeof end === "string")
      return new Limit({ ...base, kind: end, method: `the inside goes to ${inner.kind}` });
    if (end)
      return finish(end, `the inside goes to ${inner.kind}`, null);
  }
  if (atText) {
    const sign = atText.startsWith("-") ? -1 : 1;
    const tName = "zz_t";
    const At = soft2(() => A.and({ [tName]: `${tName} > 0` })) ?? A;
    const moved = mapTree2(substitute(t, { [x]: op2("/", num2(sign), v2(tName)) }), function out(s) {
      if (!(s.type === "call" && s.name === "sqrt" && has(s.args[0], tName)))
        return;
      const inner = mapTree2(s.args[0], out);
      for (let k = 1;k <= 6; k++) {
        const e = soft2(() => build(op2("*", pow(v2(tName), N(2 * k)), inner), { assume: At }));
        if (e && e.frac.den.degree(tName) === 0)
          return op2("/", call2("sqrt", e.tree), pow(v2(tName), N(k)));
      }
      return call2("sqrt", inner);
    });
    const r = limitAtPoint(moved, tName, num2(0), "right", At);
    const cert = certified(atText, null);
    if (r?.value)
      return finish(r.value, `${r.method}, after ${x} = ${sign < 0 ? "-" : ""}1/t`, cert);
    if (r?.kind)
      return new Limit({ ...base, kind: r.kind, method: `${r.method}, after ${x} = ${sign < 0 ? "-" : ""}1/t` });
    return fallback(atText, null, cert);
  }
  const a = tree(at);
  const qa = soft2(() => build(a, {}).rational());
  const side = options.side ?? null;
  const cert = qa !== null ? certified(qa, side) : null;
  if (side) {
    const r = limitAtPoint(t, x, a, side, A);
    if (r?.value)
      return finish(r.value, r.method, cert);
    if (r?.kind)
      return new Limit({ ...base, kind: r.kind, method: r.method });
    return qa !== null ? fallback(qa, side, cert) : new Limit({ ...base, kind: "unknown" });
  }
  const L = limitAtPoint(t, x, a, "left", A);
  const Rr = limitAtPoint(t, x, a, "right", A);
  if (L && Rr) {
    if (L.value && Rr.value) {
      if (key(L.value) === key(Rr.value) || isZeroTree(op2("-", L.value, Rr.value), A))
        return finish(Rr.value, Rr.method, cert);
      return new Limit({ ...base, kind: "none", reason: `${format2(L.value)} from the left, ${format2(Rr.value)} from the right`, left: new Expr(L.value), right: new Expr(Rr.value) });
    }
    if (L.kind && L.kind === Rr.kind)
      return new Limit({ ...base, kind: L.kind, method: Rr.method });
    const show = (r) => r.value ? format2(r.value) : r.kind;
    return new Limit({ ...base, kind: "none", reason: `${show(L)} from the left, ${show(Rr)} from the right` });
  }
  return qa !== null ? fallback(qa, null, cert) : new Limit({ ...base, kind: "unknown" });
}
var numericText = (iv) => {
  const lo = iv.low.toNumber();
  const hi = iv.high.toNumber();
  return lo === hi ? `about ${lo}` : `in [${lo}, ${hi}]`;
};
function limitAtPoint(t, x, a, side, A0) {
  const qa0 = freeVariables2(a).size ? null : soft2(() => build(a, {}).rational());
  const A = qa0 !== null && !A0.vars.has(x) ? soft2(() => A0.and({ [x]: `${x} ${side === "left" ? "<" : ">"} ${qa0}` })) ?? A0 : A0;
  const n = soft2(() => build(t, { assume: A }));
  if (!n)
    return null;
  const whole = n.tree;
  const direct = soft2(() => expand(substitute(whole, { [x]: a }), { assume: A }).tree);
  if (direct !== null && definedNear(whole, x, a, side) && soft2(() => freeVariables2(direct).size ? true : evaluate(direct, {}, 64))) {
    return { value: direct, method: key(whole) === key(tree(t)) ? "substitution" : "cancel, then substitute" };
  }
  const top = n.polyTree(n.frac.num);
  const bottom = n.polyTree(n.frac.den);
  const lead = (p) => {
    const cs = taylorCoefficients(p, x, a, 10, A);
    if (!cs)
      return null;
    for (let k = 0;k < cs.length; k++) {
      if (isZeroTree(cs[k], A))
        continue;
      if (freeVariables2(cs[k]).size)
        return { k, c: cs[k], sign: 0 };
      const e = soft2(() => evaluate(cs[k], {}, 256));
      if (!e || e.low.numerator <= 0n && e.high.numerator >= 0n)
        return null;
      return { k, c: cs[k], sign: e.low.numerator > 0n ? 1 : -1 };
    }
    return null;
  };
  const p = lead(top);
  const q = lead(bottom);
  if (!p || !q)
    return null;
  const method = "leading terms of numerator and denominator (l'Hôpital's rule)";
  if (p.k > q.k)
    return { value: num2(0), method };
  if (p.k === q.k)
    return { value: op2("/", p.c, q.c), method };
  if (!p.sign || !q.sign)
    return null;
  const parity = (q.k - p.k) % 2 === 0 ? 1 : side === "left" ? -1 : 1;
  return { kind: p.sign * q.sign * parity > 0 ? "inf" : "-inf", method };
}
function definedNear(t, x, a, side) {
  if ([...freeVariables2(t)].some((n) => n !== x) || freeVariables2(a).size)
    return true;
  const qa = soft2(() => build(a, {}).rational());
  for (const k of [20, 40]) {
    const h = new Rational(1n, 1n << BigInt(k));
    const point = qa !== null ? num2(side === "left" ? qa.subtract(h) : qa.add(h)) : op2(side === "left" ? "-" : "+", a, num2(h));
    if (!soft2(() => evaluate(substitute(t, { [x]: point }), {}, 64)))
      return false;
  }
  return true;
}
// ../shelf/symbolic/src/system.js
var soft3 = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof SymbolicError || e instanceof RangeError || e?.name === "AnalyticError" || e?.name === "SymbolicError")
      return fallback;
    throw e;
  }
};
var tidy2 = (t, A) => soft3(() => expand(t, { assume: A }).tree, t);
var zeroOf = (t, A) => soft3(() => isZero(t, { assume: A }));
var has2 = (t, x) => freeVariables2(t).has(x);
function difference(eq) {
  if (typeof eq === "string") {
    const m = /^([^=<>!]+)=([^=<>!]+)$/.exec(eq);
    if (m)
      return { lhs: tree(m[1]), rhs: tree(m[2]) };
    if (/[=<>]/.test(eq))
      refuse("syntax", `"${eq}" is not an equation`);
  }
  if (Array.isArray(eq) && eq.length === 2)
    return { lhs: tree(eq[0]), rhs: tree(eq[1]) };
  return { lhs: tree(eq), rhs: num2(0) };
}
function linearForm(t, xs, A) {
  const n = soft3(() => build(t, { assume: A }));
  if (!n)
    return null;
  const R = n.E.R;
  const dependsOnUnknowns = (name) => {
    if (xs.includes(name))
      return true;
    const k = n.ctx.byName(name);
    return k ? xs.some((x) => has2(n.genTree({ kernel: k, power: 1 }), x)) : false;
  };
  if (n.frac.den.variables().some(dependsOnUnknowns))
    return null;
  const kernelsInX = n.frac.num.variables().filter((name) => !xs.includes(name) && dependsOnUnknowns(name));
  if (kernelsInX.length)
    return null;
  const idx = xs.filter((x) => R.vars.includes(x)).map((x) => R.indexOf(x));
  for (const term of n.frac.num.terms())
    if (idx.reduce((s, i) => s + term.exponents[i], 0) > 1)
      return null;
  const den = n.polyTree(n.frac.den);
  const coefs = xs.map((x) => {
    if (!R.vars.includes(x))
      return num2(0);
    const cs = n.frac.num.coefficients(x);
    return cs.length > 1 ? tidy2(op2("/", n.polyTree(cs[1]), den), A) : num2(0);
  });
  let rest = n.frac.num;
  for (const x of xs)
    if (R.vars.includes(x))
      rest = rest.coefficients(x)[0];
  return { coefs, rhs: tidy2(op2("neg", op2("/", n.polyTree(rest), den)), A) };
}

class SystemSolutions {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  get length() {
    return this.solutions.length;
  }
  [Symbol.iterator]() {
    return this.solutions[Symbol.iterator]();
  }
  toString() {
    const lines = [];
    if (!this.solutions.length)
      lines.push(this.complete ? "no solution" : "no solution found (the search was not complete)");
    for (const s of this.solutions) {
      const parts = this.variables.map((x) => `${x} = ${s.values[x]}`);
      lines.push(parts.join(",  ") + (s.free.length ? `   (${s.free.join(", ")} free)` : ""));
    }
    if (this.conditions.length)
      lines.push(`  provided ${this.conditions.join(" and ")}`);
    if (!this.complete && this.solutions.length)
      lines.push("  there may be other solutions");
    for (const n of this.notes)
      lines.push(`  note: ${n}`);
    return lines.join(`
`);
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}

class SystemSolver {
  constructor(A) {
    this.A = A;
    this.conditions = new Set;
    this.notes = [];
    this.steps = [];
    this.complete = true;
  }
  step(rule, detail) {
    this.steps.push({ rule, detail });
  }
  note(text) {
    if (!this.notes.includes(text))
      this.notes.push(text);
  }
  linear(rows, xs) {
    const A = this.A;
    const M = rows.map((r) => [...r.coefs, r.rhs]);
    const m = xs.length;
    const pivots = [];
    let r = 0;
    for (let c = 0;c < m && r < M.length; c++) {
      let best = -1;
      for (let i = r;i < M.length; i++) {
        const z = zeroOf(M[i][c], A);
        if (z === "nonzero") {
          best = i;
          break;
        }
        if (z !== true && best < 0)
          best = i;
      }
      if (best < 0)
        continue;
      [M[r], M[best]] = [M[best], M[r]];
      const p = M[r][c];
      if (zeroOf(p, A) !== "nonzero") {
        const sign = soft3(() => A.sign(p));
        if (sign !== "positive" && sign !== "negative" && sign !== "nonzero")
          this.conditions.add(`${format2(p)} != 0`);
      }
      M[r] = M[r].map((e) => tidy2(op2("/", e, p), A));
      for (let i = 0;i < M.length; i++) {
        if (i === r || zeroOf(M[i][c], A) === true)
          continue;
        const f = M[i][c];
        M[i] = M[i].map((e, j) => tidy2(op2("-", e, op2("*", f, M[r][j])), A));
      }
      pivots.push(c);
      r++;
    }
    this.step("elimination", `Gauss–Jordan: ${pivots.length} pivot${pivots.length === 1 ? "" : "s"} for ${m} unknown${m === 1 ? "" : "s"}`);
    for (let i = r;i < M.length; i++) {
      const z = zeroOf(M[i][m], A);
      if (z === true)
        continue;
      if (z === "nonzero") {
        this.step("inconsistent", `a combination of the equations reads 0 = ${format2(M[i][m])}`);
        return [];
      }
      this.conditions.add(`${format2(M[i][m])} = 0`);
      this.note(`the equations agree only when ${format2(M[i][m])} = 0`);
    }
    const free = xs.filter((_, c) => !pivots.includes(c));
    if (free.length)
      this.step("free unknowns", `${free.join(", ")} can take any value; the others are written in terms of ${free.length === 1 ? "it" : "them"}`);
    const values = {};
    for (const x of free)
      values[x] = v2(x);
    pivots.forEach((c, i) => {
      let t = M[i][m];
      for (const f of free)
        t = op2("-", t, op2("*", M[i][xs.indexOf(f)], v2(f)));
      values[xs[c]] = tidy2(t, A);
    });
    return [{ values, free }];
  }
  general(eqs, xs, depth = 0) {
    const A = this.A;
    if (depth > 8) {
      this.complete = false;
      this.note("the system is too deep to follow");
      return [];
    }
    eqs = eqs.map((t) => tidy2(t, A)).filter((t) => zeroOf(t, A) !== true);
    if (eqs.some((t) => zeroOf(t, A) === "nonzero"))
      return [];
    if (!xs.length)
      return [{ values: {} }];
    const present = xs.filter((x) => eqs.some((t) => has2(t, x)));
    if (present.length < xs.length) {
      const freeOnes = xs.filter((x) => !present.includes(x));
      return this.general(eqs, present, depth).map((s) => ({ values: { ...s.values, ...Object.fromEntries(freeOnes.map((x) => [x, v2(x)])) }, free: [...s.free ?? [], ...freeOnes] }));
    }
    if (xs.length === 1)
      return this.oneUnknown(eqs, xs[0]);
    let choice = null;
    for (const t of eqs) {
      for (const x of xs) {
        const lf = linearForm(t, [x], A);
        if (!lf)
          continue;
        const a = lf.coefs[0];
        const za = zeroOf(a, A);
        if (za === true)
          continue;
        const score = (za === "nonzero" ? 0 : 10) + (freeVariables2(a).size + freeVariables2(lf.rhs).size);
        if (!choice || score < choice.score)
          choice = { t, x, a, rhs: lf.rhs, score, numberCoef: za === "nonzero" };
      }
    }
    if (choice) {
      const { t, x, a, rhs } = choice;
      const val = tidy2(op2("/", rhs, a), A);
      this.step("substitution", `${format2(t)} = 0 gives ${x} = ${format2(val)}; put it into the other equations`);
      const others = eqs.filter((e) => e !== t).map((e) => substitute(e, { [x]: val }));
      const rest = xs.filter((y) => y !== x);
      const out = [];
      for (const s of this.general(others, rest, depth + 1)) {
        out.push({ values: { ...s.values, [x]: tidy2(substitute(val, s.values), A) }, free: s.free ?? [] });
      }
      if (!choice.numberCoef && xs.some((y) => has2(a, y))) {
        this.step("the other case", `${format2(a)} = 0`);
        for (const s of this.general([...eqs, a], xs, depth + 1))
          out.push(s);
      } else if (!choice.numberCoef)
        this.conditions.add(`${format2(a)} != 0`);
      return out;
    }
    const x = xs[xs.length - 1];
    const polys = eqs.map((t) => soft3(() => build(t, { assume: A })));
    const isPoly = (n) => n && n.frac.den.isConstant() && n.frac.num.variables().every((name) => !n.ctx.byName(name) || !xs.some((y) => has2(n.genTree({ kernel: n.ctx.byName(name), power: 1 }), y)));
    if (!polys.every(isPoly) || eqs.length < 2) {
      this.complete = false;
      this.note("no method applies to this system");
      return [];
    }
    const withX = eqs.map((t, i) => ({ t, i })).filter(({ t }) => has2(t, x));
    const [first] = withX;
    const reduced = eqs.filter((t) => !has2(t, x));
    for (const { t } of withX.slice(1)) {
      const r = soft3(() => {
        const both = build(op2("*", first.t, t), { assume: A });
        const R = both.E.R;
        const f = build(first.t, { assume: A }).frac.num.into(R);
        const g = build(t, { assume: A }).frac.num.into(R);
        return both.polyTree(resultant2(f, g, x));
      });
      if (r === null) {
        this.complete = false;
        this.note("the resultant could not be formed");
        return [];
      }
      if (zeroOf(r, A) === true) {
        this.complete = false;
        this.note(`two equations share a factor in ${x}, so the system has a curve of solutions that is not followed here`);
        continue;
      }
      reduced.push(r);
    }
    this.step("elimination", `the resultant in ${x} removes ${x}, leaving ${reduced.length} equation${reduced.length === 1 ? "" : "s"} in ${xs.slice(0, -1).join(", ")}`);
    const out = [];
    for (const s of this.general(reduced, xs.slice(0, -1), depth + 1)) {
      const back = eqs.map((t) => substitute(t, s.values));
      for (const r of this.oneUnknown(back, x))
        out.push({ values: { ...s.values, ...r.values }, free: s.free ?? [] });
    }
    return out;
  }
  oneUnknown(eqs, x) {
    const A = this.A;
    const live = eqs.map((t) => tidy2(t, A)).filter((t) => zeroOf(t, A) !== true);
    if (live.some((t) => !has2(t, x))) {
      if (live.some((t) => !has2(t, x) && zeroOf(t, A) === "nonzero"))
        return [];
    }
    const withX = live.filter((t) => has2(t, x));
    if (!withX.length)
      return [{ values: { [x]: v2(x) }, free: [x] }];
    withX.sort((a, b) => format2(a).length - format2(b).length);
    const r = soft3(() => solve(withX[0], x, { assume: A }));
    if (!r) {
      this.complete = false;
      this.note(`no method solves ${format2(withX[0])} = 0 for ${x}`);
      return [];
    }
    if (!r.complete)
      this.complete = false;
    for (const c of r.conditions)
      this.conditions.add(c);
    if (r.all)
      return [{ values: { [x]: v2(x) }, free: [x] }];
    const out = [];
    for (const s of r.solutions) {
      if (s.period) {
        this.complete = false;
        this.note(`${x} = ${s} is a periodic family; only its first member is followed`);
      }
      if (s.kind !== "exact") {
        this.complete = false;
        this.note(`${x} = ${s.value} has no closed form (${s.where.map((w) => `${w.name} ≈ ${w.approx}`).join(", ")}); solutions through it are not followed`);
        continue;
      }
      out.push({ values: { [x]: s.value.tree }, free: [] });
    }
    return out;
  }
}
function solveSystem(equations, variables, options = {}) {
  if (!Array.isArray(equations) || !equations.length)
    refuse("bad-argument", "give a list of equations");
  const A = assume(options.assume);
  const sides = equations.map(difference);
  const diffs = sides.map(({ lhs, rhs }) => op2("-", lhs, rhs));
  const xs = variables ?? [...new Set(diffs.flatMap((t) => [...freeVariables2(t)]))].sort();
  if (!xs.length)
    refuse("bad-argument", "the system has no unknowns");
  const S = new SystemSolver(A);
  const forms = diffs.map((t) => linearForm(t, xs, A));
  let raw;
  let kind;
  if (forms.every(Boolean)) {
    kind = "linear";
    raw = S.linear(forms, xs);
  } else {
    kind = "nonlinear";
    raw = S.general(diffs, xs);
  }
  const solutions = [];
  const rejected = [];
  const seen = new Set;
  for (const s of raw) {
    const values = {};
    for (const x of xs)
      values[x] = tidy2(s.values[x] ?? v2(x), A);
    const sig = xs.map((x) => format2(values[x])).join("|");
    if (seen.has(sig))
      continue;
    seen.add(sig);
    const verdicts = diffs.map((t) => zeroOf(substitute(t, values), A));
    if (verdicts.every((z) => z === true)) {
      solutions.push(Object.freeze({ values: Object.fromEntries(xs.map((x) => [x, new Expr(values[x])])), free: Object.freeze([...s.free ?? []]), verified: "proven" }));
    } else if (verdicts.some((z) => z === "nonzero"))
      rejected.push({ values: Object.fromEntries(xs.map((x) => [x, new Expr(values[x])])), reason: "an equation fails there" });
    else {
      S.complete = false;
      S.note(`${sig.replaceAll("|", ", ")} could not be confirmed and is left out`);
    }
  }
  const order = (s) => xs.map((x) => soft3(() => s.values[x].approx(), 0));
  solutions.sort((a, b) => {
    const p = order(a);
    const q = order(b);
    for (let i = 0;i < p.length; i++)
      if (p[i] !== q[i])
        return p[i] - q[i];
    return 0;
  });
  S.step("check", `every solution was put back into all ${diffs.length} equations`);
  return new SystemSolutions({ variables: xs, kind, solutions, rejected, complete: S.complete, conditions: [...S.conditions], notes: S.notes, steps: S.steps });
}
// ../shelf/symbolic/src/sums.js
var soft4 = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof SymbolicError || e instanceof RangeError || e?.name === "AnalyticError" || e?.name === "SymbolicError")
      return fallback;
    throw e;
  }
};
var tidy3 = (t, A) => soft4(() => expand(t, { assume: A }).tree, t);
var has3 = (t, x) => freeVariables2(t).has(x);
var PI3 = { type: "const", name: "pi" };
function terms(t) {
  if (t.type === "op" && t.op === "+")
    return [...terms(t.args[0]), ...terms(t.args[1])];
  if (t.type === "op" && t.op === "-")
    return [...terms(t.args[0]), ...terms(t.args[1]).map((u) => op2("neg", u))];
  if (t.type === "op" && t.op === "neg")
    return terms(t.args[0]).map((u) => op2("neg", u));
  return [t];
}
function factorsOf(t, inverse = false) {
  if (t.type === "op" && t.op === "*")
    return [...factorsOf(t.args[0], inverse), ...factorsOf(t.args[1], inverse)];
  if (t.type === "op" && t.op === "/")
    return [...factorsOf(t.args[0], inverse), ...factorsOf(t.args[1], !inverse)];
  if (t.type === "op" && t.op === "neg")
    return [{ t: num2(Q(-1)), inverse: false }, ...factorsOf(t.args[0], inverse)];
  return [{ t, inverse }];
}
function polyIn(t, k, A) {
  const n = soft4(() => build(t, { assume: A }));
  if (!n)
    return null;
  const R = n.E.R;
  const bad = (name) => {
    const kern = n.ctx.byName(name);
    return kern && has3(n.genTree({ kernel: kern, power: 1 }), k);
  };
  if (n.frac.den.variables().some((name) => name === k || bad(name)))
    return null;
  if (n.frac.num.variables().some(bad))
    return null;
  const den = n.polyTree(n.frac.den);
  if (!R.vars.includes(k))
    return [tidy3(t, A)];
  return n.frac.num.coefficients(k).map((c) => tidy3(op2("/", n.polyTree(c), den), A));
}
var faulhaberCache = [];
function faulhaber(j) {
  if (faulhaberCache[j])
    return faulhaberCache[j];
  const out = new Array(j + 2).fill(ZERO);
  out[j + 1] = ONE;
  let binom = 1n;
  for (let i = 0;i < j; i++) {
    const Fi = faulhaber(i);
    Fi.forEach((c, m) => out[m] = out[m].subtract(c.multiply(new Rational(binom))));
    binom = binom * BigInt(j + 1 - i) / BigInt(i + 1);
  }
  const res = out.map((c) => c.divide(Q(j + 1)));
  faulhaberCache[j] = res;
  return res;
}
var polyTree = (cs, k) => cs.reduce((acc, c, m) => c.equals(ZERO) ? acc : op2("+", acc, op2("*", num2(c), m === 0 ? num2(1) : op2("^", v2(k), num2(Q(m))))), num2(0));

class SumFinder {
  constructor(k, A) {
    this.k = k;
    this.A = A;
    this.steps = [];
    this.conditions = new Set;
    this.decays = true;
    this.polyPart = false;
    this.geometric = [];
  }
  step(rule, detail) {
    this.steps.push({ rule, detail });
  }
  polynomial(cs) {
    const k = this.k;
    let F = num2(0);
    cs.forEach((c, j) => {
      F = op2("+", F, op2("*", c, polyTree(faulhaber(j), k)));
    });
    if (cs.some((c, j) => j > 0 || soft4(() => isZero(c, { assume: this.A })) !== true))
      this.polyPart = true;
    return F;
  }
  geometricTerm(p, E, r) {
    const A = this.A;
    const d = p.length - 1;
    const rm1 = tidy3(op2("-", r, num2(1)), A);
    const z = soft4(() => isZero(rm1, { assume: A }));
    if (z === true)
      return op2("*", this.polynomial(p), E);
    if (z !== "nonzero")
      this.conditions.add(`${format2(r)} != 1`);
    const q = new Array(d + 1).fill(null);
    for (let i = d;i >= 0; i--) {
      let rhs = p[i];
      let binom = 1n;
      let acc = num2(0);
      for (let m = i + 1;m <= d; m++) {
        binom = binom * BigInt(m) / BigInt(m - i);
        acc = op2("+", acc, op2("*", num2(new Rational(binom)), q[m]));
      }
      rhs = op2("-", rhs, op2("*", r, acc));
      q[i] = tidy3(op2("/", rhs, rm1), A);
    }
    const qTree = q.reduce((s, c, m) => op2("+", s, op2("*", c, m === 0 ? num2(1) : op2("^", v2(this.k), num2(Q(m))))), num2(0));
    this.geometric.push(r);
    return op2("*", tidy3(qTree, A), E);
  }
  rational(t) {
    const k = this.k;
    const A = this.A;
    const parts = soft4(() => apart(t, k, { assume: A }).tree);
    if (!parts)
      return null;
    const poly = [];
    const poles = [];
    for (const term of terms(parts)) {
      const cs = polyIn(term, k, A);
      if (cs) {
        cs.forEach((c, i) => poly[i] = poly[i] ? op2("+", poly[i], c) : c);
        continue;
      }
      const n = soft4(() => build(term, { assume: A }));
      if (!n || !n.frac.num.isConstant())
        return null;
      const den = n.frac.den;
      if (den.variables().some((name) => name !== k))
        return null;
      const f = soft4(() => factor2(den));
      if (!f)
        return null;
      const lin = f.factors.filter(({ factor: g }) => g.degree(k) > 0);
      if (lin.length !== 1 || lin[0].factor.degree(k) !== 1)
        return null;
      const g = lin[0].factor.toUnivariate();
      const m = lin[0].multiplicity;
      const kVal = g[0].negate().divide(g[1]);
      const scaled = tidy3(op2("*", term, op2("^", op2("-", v2(k), num2(kVal)), num2(Q(m)))), A);
      const cq = soft4(() => build(scaled, { assume: A }).rational());
      if (cq === null)
        return null;
      poles.push({ m, b: kVal.negate(), c: cq });
    }
    let F = poly.length ? this.polynomial(poly.map((c) => c ?? num2(0))) : num2(0);
    const groups = new Map;
    for (const p of poles) {
      const frac = p.b.subtract(new Rational(p.b.floor()));
      const g = `${p.m}|${frac}`;
      if (!groups.has(g))
        groups.set(g, []);
      groups.get(g).push(p);
    }
    for (const group of groups.values()) {
      const total = group.reduce((s, p) => s.add(p.c), ZERO);
      if (!total.equals(ZERO)) {
        this.failure = `the terms c/(k + b)^${group[0].m} do not cancel (their coefficients add up to ${total}), so the sum is not a rational function of the end`;
        return null;
      }
      const base = group.reduce((lo, p) => p.b.compareTo(lo) < 0 ? p.b : lo, group[0].b);
      for (const p of group) {
        const j = Number(p.b.subtract(base).floor());
        for (let i = 0;i < j; i++)
          F = op2("+", F, op2("/", num2(p.c), op2("^", op2("+", v2(k), num2(base.add(Q(i)))), num2(Q(group[0].m)))));
      }
    }
    if (poles.length)
      this.step("telescoping", `partial fractions: ${format2(parts)}; terms a whole number apart cancel`);
    return F;
  }
  antidifference(t) {
    const k = this.k;
    const A = this.A;
    const rationalTerms = [];
    let F = num2(0);
    for (const term of terms(t)) {
      if (!has3(term, k)) {
        rationalTerms.push(term);
        continue;
      }
      const fs = factorsOf(term);
      const expo = fs.filter(({ t: f }) => has3(f, k) && (f.type === "op" && f.op === "^" && !has3(f.args[0], k) || f.type === "call" && f.name === "exp"));
      if (!expo.length) {
        rationalTerms.push(term);
        continue;
      }
      const rest = fs.filter((f) => !expo.includes(f));
      const restTree = rest.reduce((s, { t: f, inverse }) => inverse ? op2("/", s, f) : op2("*", s, f), num2(1));
      const E = expo.reduce((s, { t: f, inverse }) => inverse ? op2("/", s, f) : op2("*", s, f), num2(1));
      const r = tidy3(op2("/", substitute(E, { [k]: op2("+", v2(k), num2(1)) }), E), A);
      const p = polyIn(restTree, k, A);
      if (has3(r, k) || !p)
        return null;
      this.step("geometric", `${format2(term)}: a polynomial times a power with ratio ${format2(r)}`);
      F = op2("+", F, this.geometricTerm(p, E, r));
    }
    if (rationalTerms.length) {
      const R = rationalTerms.reduce((s, u) => op2("+", s, u), num2(0));
      const cs = polyIn(R, k, A);
      if (cs) {
        this.step("sums of powers", `${format2(tidy3(R, A))} is a polynomial in ${k}: Faulhaber's formulas`);
        F = op2("+", F, this.polynomial(cs));
      } else {
        const G = this.rational(R);
        if (G === null)
          return null;
        F = op2("+", F, G);
      }
    }
    return tidy3(F, A);
  }
}
var TABLE = [
  { pattern: "1/k^2", from: 1, value: op2("/", op2("^", PI3, num2(Q(2))), num2(Q(6))), name: "Basel problem (Euler)", tail: (N) => Q(1, N) },
  { pattern: "1/k^4", from: 1, value: op2("/", op2("^", PI3, num2(Q(4))), num2(Q(90))), name: "Euler", tail: (N) => Q(1, 3 * N ** 3) },
  { pattern: "1/k^6", from: 1, value: op2("/", op2("^", PI3, num2(Q(6))), num2(Q(945))), name: "Euler", tail: (N) => Q(1, 5 * N ** 5) },
  { pattern: "(-1)^(k+1)/k", from: 1, value: call2("log", num2(Q(2))), name: "alternating harmonic series", tail: (N) => Q(1, N + 1) },
  { pattern: "(-1)^k/(2*k+1)", from: 0, value: op2("/", PI3, num2(Q(4))), name: "Leibniz", tail: (N) => Q(1, 2 * N + 3) },
  { pattern: "(-1)^(k+1)/k^2", from: 1, value: op2("/", op2("^", PI3, num2(Q(2))), num2(Q(12))), name: "alternating Basel", tail: (N) => Q(1, (N + 1) ** 2) },
  { pattern: "1/(2*k-1)^2", from: 1, value: op2("/", op2("^", PI3, num2(Q(2))), num2(Q(8))), name: "odd squares", tail: (N) => Q(1, 2 * N) }
];

class Sum {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  toString() {
    const head = `sum of ${this.term} for ${this.index} = ${this.from} … ${this.to}`;
    if (this.diverges && this.value === null)
      return `${head}: diverges (${this.note})`;
    if (this.value === null)
      return `${head}: no closed form found${this.note ? ` (${this.note})` : ""}`;
    const cond = this.conditions.length ? `, provided ${this.conditions.join(" and ")}` : "";
    return `${head} = ${this.value}${cond}   (${this.method}; ${this.verified})`;
  }
  toTeX() {
    const v2 = this.value instanceof Expr ? this.value.toTeX() : this.value === "inf" ? "\\infty" : this.value === "-inf" ? "-\\infty" : "?";
    const top = this.to === "inf" ? "\\infty" : this.to.toTeX();
    return `\\sum_{${this.index}=${this.from.toTeX()}}^{${top}} ${this.term.toTeX()} = ${v2}`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
var nicer = (t, A) => {
  const a = tidy3(t, A);
  const b = soft4(() => factor(a, { assume: A }).tree, a);
  return format2(b).length <= format2(a).length ? b : a;
};
function sum(f, index = "k", from = 0, to = "n", options = {}) {
  const k = index;
  const A = assume(options.assume);
  const t = tree(f);
  const a = tree(from);
  const infinite = to === "inf" || to === Infinity || to === "∞";
  const b = infinite ? null : tree(to);
  if (has3(a, k) || b && has3(b, k))
    refuse("bad-argument", `the ends of the sum cannot contain ${k}`);
  if (!options.noFactor) {
    const fs = factorsOf(t);
    const outside = fs.filter((f) => !has3(f.t, k));
    if (outside.length && outside.length < fs.length && outside.some((f) => f.t.type !== "num")) {
      const join = (list) => list.reduce((acc, f) => acc === null ? f.inverse ? op2("/", num2(1), f.t) : f.t : op2(f.inverse ? "/" : "*", acc, f.t), null);
      const c = join(outside);
      const inner = sum(join(fs.filter((f) => has3(f.t, k))), k, from, to, { ...options, noFactor: true });
      if (inner.value instanceof Expr && !inner.diverges) {
        const value = nicer(op2("*", c, inner.value.tree), A);
        const steps = [{ rule: "constant factor", detail: `${format2(c)} does not depend on ${k}, so it comes outside the sum` }, ...inner.steps];
        return new Sum({ ...inner, term: new Expr(t), value: new Expr(value), antidifference: inner.antidifference && new Expr(nicer(op2("*", c, inner.antidifference.tree), A)), method: `constant factor, then ${inner.method}`, steps });
      }
    }
  }
  const S = new SumFinder(k, A);
  const base = { term: new Expr(t), index: k, from: new Expr(a), to: infinite ? "inf" : new Expr(b) };
  const F = S.antidifference(t);
  let proven = false;
  if (F) {
    const check = op2("-", op2("-", substitute(F, { [k]: op2("+", v2(k), num2(1)) }), F), t);
    proven = soft4(() => isZero(check, { assume: A })) === true;
    if (proven)
      S.step("antidifference checked", `F(${k} + 1) − F(${k}) = ${format2(t)} by the normal form`);
  }
  const done = (value, method, verified, extra = {}) => new Sum({ ...base, value: value instanceof Expr || typeof value === "string" || value === null ? value : new Expr(value), antidifference: proven ? new Expr(nicer(F, A)) : null, method, verified, diverges: false, conditions: [...S.conditions], steps: S.steps, note: extra.note ?? null, ...extra });
  if (F && proven && !infinite) {
    const value = nicer(op2("-", substitute(F, { [k]: op2("+", b, num2(1)) }), substitute(F, { [k]: a })), A);
    S.step("ends", `F(${format2(b)} + 1) − F(${format2(a)})`);
    const lo = soft4(() => build(a, { assume: A }).rational());
    const hi = soft4(() => build(b, { assume: A }).rational());
    if (lo && hi && lo.denominator === 1n && hi.denominator === 1n && hi.subtract(lo).compareTo(Q(500)) <= 0 && freeVariables2(t).size === 1) {
      let direct = ZERO;
      let ok = true;
      for (let j = lo.numerator;j <= hi.numerator && ok; j++) {
        const q = soft4(() => build(substitute(t, { [k]: num2(new Rational(j)) }), { assume: A }).rational());
        if (q === null)
          ok = false;
        else
          direct = direct.add(q);
      }
      const got = soft4(() => build(value, { assume: A }).rational());
      if (ok && got !== null) {
        if (!got.equals(direct))
          throw new Error(`internal: the closed form ${format2(value)} disagrees with the direct sum ${direct}`);
        S.step("added up directly", `the ${hi.subtract(lo).add(ONE)} terms add up to ${direct} as well`);
      }
    }
    return done(value, "antidifference", "proven");
  }
  if (!infinite)
    return done(null, "none", null, { note: S.failure ?? "no antidifference by these methods" });
  const n = "zz_n";
  const termLimit = soft4(() => limit(substitute(t, { [k]: v2(n) }), n, "inf", { assume: A }));
  if (termLimit && (termLimit.kind === "inf" || termLimit.kind === "-inf" || termLimit.kind === "finite" && soft4(() => isZero(termLimit.value.tree)) === "nonzero")) {
    S.step("terms do not tend to zero", `the limit of the terms is ${termLimit.kind === "finite" ? termLimit.value : termLimit.kind}`);
    const sign = termLimit.kind === "finite" ? soft4(() => termLimit.value.approx(), 0) > 0 ? "inf" : "-inf" : termLimit.kind;
    return done(sign, "divergence test", "proven", { diverges: true, note: "the terms do not tend to 0" });
  }
  if (F && proven) {
    const L = soft4(() => limit(substitute(F, { [k]: v2(n) }), n, "inf", { assume: A }));
    let limitF = L && L.kind === "finite" ? L.value.tree : null;
    let how = "the limit of the antidifference";
    if (limitF === null && S.geometric.length && !S.polyPart) {
      const small = S.geometric.every((r) => {
        const fits = soft4(() => A.proves(`${format2(op2("-", num2(1), op2("^", r, num2(2))))} > 0`));
        if (fits === true)
          return true;
        if (fits === null && freeVariables2(r).size) {
          S.conditions.add(`abs(${format2(r)}) < 1`);
          return true;
        }
        return false;
      });
      if (small) {
        limitF = num2(0);
        how = "a polynomial times r^n tends to 0 when |r| < 1";
      }
    }
    if (L && (L.kind === "inf" || L.kind === "-inf"))
      return done(L.kind, "antidifference", "proven", { diverges: true, note: "the partial sums are unbounded" });
    if (limitF !== null) {
      S.step("limit", `${how}: F(n) → ${format2(limitF)}`);
      return done(nicer(op2("-", limitF, substitute(F, { [k]: a })), A), "antidifference and limit", "proven");
    }
  }
  if (F && proven && S.geometric.length === 1 && !S.polyPart) {
    const r = S.geometric[0];
    if (soft4(() => A.proves(`${format2(op2("-", op2("^", r, num2(2)), num2(1)))} >= 0`)) === true) {
      S.step("terms do not tend to zero", `a power with ratio ${format2(r)}, and |${format2(r)}| ≥ 1`);
      return done(null, "divergence test", "proven", { diverges: true, note: "the terms do not tend to 0" });
    }
  }
  const rat = soft4(() => build(t, { assume: A }));
  if (rat && rat.E.R.vars.every((name) => name === k)) {
    const gap = rat.frac.den.degree(k) - rat.frac.num.degree(k);
    const lead = rat.frac.num.leadingCoefficient().divide(rat.frac.den.leadingCoefficient());
    if (gap <= 1) {
      const dir = lead.numerator > 0n ? "inf" : "-inf";
      S.step("comparison with the harmonic series", `the terms are eventually ${lead.numerator > 0n ? "positive" : "negative"} and of size about 1/${k}^${gap}, and Σ 1/${k} diverges`);
      return done(dir, "comparison test", "proven", { diverges: true, note: "compared with the harmonic series" });
    }
    S.failure = `the sum converges (its terms are of size 1/${k}^${gap}, compared with Σ 1/${k}^${gap}), but no closed form is known here`;
  }
  for (const entry of TABLE) {
    const p = tree(entry.pattern);
    const ratio = tidy3(op2("/", t, substitute(p, { k: v2(k) })), A);
    if (has3(ratio, k) || freeVariables2(ratio).size)
      continue;
    const c = soft4(() => build(ratio, { assume: A }).rational());
    if (c === null || c.equals(ZERO))
      continue;
    const start = soft4(() => build(a, { assume: A }).rational());
    if (start === null || start.denominator !== 1n)
      continue;
    const s0 = Number(start.numerator);
    let shift = ZERO;
    const termAt = (j) => build(substitute(p, { k: num2(Q(j)) }), {}).rational();
    for (let j = entry.from;j < s0; j++)
      shift = shift.subtract(termAt(j));
    for (let j = s0;j < entry.from; j++)
      shift = shift.add(termAt(j));
    const value = nicer(op2("*", num2(c), op2("+", entry.value, num2(shift))), A);
    const N = 400;
    let partial = ZERO;
    for (let j = entry.from;j <= N; j++)
      partial = partial.add(termAt(j));
    const bound = entry.tail(N);
    const iv = soft4(() => new Expr(entry.value).evaluate({}, 96));
    const ok = iv && iv.low.subtract(partial).abs().compareTo(bound) <= 0 && iv.high.subtract(partial).abs().compareTo(bound) <= 0;
    if (!ok)
      continue;
    S.step("a known value", `${entry.pattern} summed from ${entry.from} is ${format2(entry.value)} (${entry.name}); the exact partial sum to ${N} is within the proven tail bound ${bound} of it`);
    return done(value, `known value (${entry.name})`, "checked");
  }
  return done(null, "none", null, { note: S.failure ?? "no closed form by these methods" });
}
// ../shelf/symbolic/src/steps.js
var soft5 = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof SymbolicError || e instanceof RangeError || e?.name === "AnalyticError" || e?.name === "SymbolicError")
      return fallback;
    throw e;
  }
};

class Step {
  constructor({ rule, detail = "", from = null, to = null, check, checkedAt = null }) {
    this.rule = rule;
    this.detail = detail;
    this.from = from === null ? null : from instanceof Expr ? from : new Expr(tree(from));
    this.to = to === null ? null : to instanceof Expr ? to : new Expr(tree(to));
    this.check = check;
    this.checkedAt = checkedAt;
    Object.freeze(this);
  }
  toString() {
    const body = this.from && this.to ? `${this.from}  =  ${this.to}` : this.detail;
    const how = this.check === "test points" ? `test points (${this.checkedAt})` : this.check;
    const extra = this.from && this.to && this.detail ? `: ${this.detail}` : "";
    return `${this.rule}${extra}
    ${body}   [${how}]`;
  }
  toTeX() {
    if (this.from && this.to)
      return `${this.from.toTeX()} = ${this.to.toTeX()} \\quad \\text{(${this.rule})}`;
    return `\\text{${this.rule}: ${this.detail.replace(/[{}\\]/g, "")}}`;
  }
}

class Derivation {
  constructor({ operation, input, result, steps, omitted = 0 }) {
    this.operation = operation;
    this.input = input;
    this.result = result;
    this.steps = Object.freeze(steps);
    this.omitted = omitted;
    Object.freeze(this);
  }
  get length() {
    return this.steps.length;
  }
  [Symbol.iterator]() {
    return this.steps[Symbol.iterator]();
  }
  toString() {
    const lines = [`${this.operation} ${this.input}`];
    this.steps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
    lines.push(`result: ${String(this.result).split(`
`).join(`
        `)}`);
    if (this.omitted)
      lines.push(`(${this.omitted} step${this.omitted === 1 ? "" : "s"} could not be checked and ${this.omitted === 1 ? "is" : "are"} not shown)`);
    return lines.join(`
`);
  }
  toTeX() {
    return `\\begin{aligned}${this.steps.map((s) => `&${s.toTeX()}`).join("\\\\")}\\end{aligned}`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}

class Recorder {
  constructor(A) {
    this.A = A;
    this.steps = [];
    this.omitted = 0;
  }
  equation(rule, from, to, detail = "") {
    const f = tree(from);
    const t = tree(to);
    if (format2(f) === format2(t))
      return;
    const z = soft5(() => isZero(op2("-", f, t), { assume: this.A }));
    if (z === true)
      return this.steps.push(new Step({ rule, detail, from: f, to: t, check: "proven" }));
    const v = soft5(() => equal(f, t, { assume: this.A }));
    if (v?.verdict === "equal")
      return this.steps.push(new Step({ rule, detail, from: f, to: t, check: "proven" }));
    if (v?.verdict === "undecided" && v.agreedAt > 0)
      return this.steps.push(new Step({ rule, detail, from: f, to: t, check: "test points", checkedAt: v.agreedAt }));
    this.omitted++;
  }
  method(rule, detail) {
    this.steps.push(new Step({ rule, detail, check: "by the result" }));
  }
  proven(rule, detail) {
    this.steps.push(new Step({ rule, detail, check: "proven" }));
  }
}
var termsOf = (t) => {
  if (t.type === "op" && (t.op === "+" || t.op === "-"))
    return [...termsOf(t.args[0]), ...termsOf(t.args[1])];
  if (t.type === "op" && t.op === "neg")
    return termsOf(t.args[0]);
  return [t];
};
var hasSum = (t) => [...subtrees(t)].some((u) => u.type === "op" && (u.op === "+" || u.op === "-"));
function stepsExpand(x, options) {
  const A = assume(options.assume);
  const R = new Recorder(A);
  const t = tree(x);
  const result = expand(t, options);
  if (t.type === "op" && (t.op === "+" || t.op === "-")) {
    let current = t;
    for (const term of termsOf(t)) {
      if (!hasSum(term) || term.type === "num")
        continue;
      const e = soft5(() => expand(term, options).tree);
      if (!e || format2(e) === format2(term))
        continue;
      const next = substituteSubtree(current, term, e);
      R.equation("multiply out", term, e);
      current = next;
    }
    R.equation("collect like terms", current, result.tree);
  } else {
    const n = soft5(() => normal(t, options));
    if (n && n.denominator.toString() !== "1" && hasDivision(t))
      R.equation("over a common denominator", t, op2("/", n.numerator.tree, n.denominator.tree), n.cancelled.length ? `common factors cancelled: ${n.cancelled.join(", ")} (where they are not 0)` : "");
    else
      R.equation("multiply out and collect like terms", t, result.tree);
  }
  return new Derivation({ operation: "expand", input: new Expr(t), result, steps: R.steps, omitted: R.omitted });
}
var hasDivision = (t) => [...subtrees(t)].some((u) => u.type === "op" && u.op === "/");
function substituteSubtree(t, target, replacement) {
  if (t === target)
    return replacement;
  if (!t.args)
    return t;
  const args = t.args.map((a) => substituteSubtree(a, target, replacement));
  return args.every((a, i) => a === t.args[i]) ? t : { ...t, args };
}
function stepsFactor(x, options) {
  const A = assume(options.assume);
  const R = new Recorder(A);
  const t = tree(x);
  const e = expand(t, options);
  R.equation("expand", t, e.tree);
  const result = factor(t, options);
  const parts = result.tree.type === "op" && (result.tree.op === "*" || result.tree.op === "/") ? "into irreducible factors over the rationals" : "the expression has no factorisation over the rationals";
  R.equation("factor", e.tree, result.tree, parts);
  return new Derivation({ operation: "factor", input: new Expr(t), result, steps: R.steps, omitted: R.omitted });
}
function stepsCollect(x, name, options) {
  const A = assume(options.assume);
  const R = new Recorder(A);
  const t = tree(x);
  const e = expand(t, options);
  R.equation("expand", t, e.tree);
  const result = collect(t, name, options);
  R.equation(`collect powers of ${name}`, e.tree, result.tree);
  return new Derivation({ operation: `collect in ${name}`, input: new Expr(t), result, steps: R.steps, omitted: R.omitted });
}
function stepsApart(x, name, options) {
  const A = assume(options.assume);
  const R = new Recorder(A);
  const t = tree(x);
  const n = normal(t, options);
  R.equation("one fraction", t, n.expr.tree);
  const fd = soft5(() => factor(n.denominator.tree, options));
  if (fd && format2(fd.tree) !== format2(n.denominator.tree))
    R.equation("factor the denominator", n.denominator.tree, fd.tree);
  const result = apart(t, name, options);
  R.equation("partial fractions", n.expr.tree, result.tree, "one term for each power of each factor of the denominator");
  return new Derivation({ operation: `partial fractions in ${name}`, input: new Expr(t), result, steps: R.steps, omitted: R.omitted });
}
function stepsSimplify(x, options) {
  const A = assume(options.assume);
  const R = new Recorder(A);
  const t = tree(x);
  const r = soft5(() => rewrite(t, [rules.powers, rules.logs.expand], { assume: A }));
  if (r)
    for (const s of r.steps)
      R.equation(s.rule, s.from.tree, s.to.tree, "a rule whose conditions the assumptions prove");
  const result = simplify(t, options);
  R.equation("the smallest equal form", r ? r.expr.tree : t, result.tree, "of the normal form, the factored form and the forms after the rules");
  return new Derivation({ operation: "simplify", input: new Expr(t), result, steps: R.steps, omitted: R.omitted });
}
function stepsRewrite(x, ruleSet, options) {
  const A = assume(options.assume);
  const R = new Recorder(A);
  const t = tree(x);
  const result = rewrite(t, ruleSet, options);
  for (const s of result.steps)
    R.equation(s.rule, s.from.tree, s.to.tree);
  for (const b of result.blocked)
    R.method(`${b.rule} not applied`, `at ${b.at}: needs ${b.needs.join(" and ")}, which the assumptions do not prove`);
  return new Derivation({ operation: "rewrite", input: new Expr(t), result: result.expr, steps: R.steps, omitted: R.omitted });
}
function stepsEqual(a, b, options) {
  const A = assume(options.assume);
  const R = new Recorder(A);
  const ta = tree(a);
  const tb = tree(b);
  const verdict = equal(ta, tb, options);
  const na = soft5(() => expand(ta, options).tree);
  const nb = soft5(() => expand(tb, options).tree);
  if (na)
    R.equation("normal form of the left side", ta, na);
  if (nb)
    R.equation("normal form of the right side", tb, nb);
  if (verdict.verdict === "equal")
    R.proven("the difference is 0", `by ${verdict.method}`);
  else if (verdict.verdict === "different") {
    if (verdict.witness) {
      const at = Object.entries(verdict.witness.point).map(([k, q]) => `${k} = ${q}`).join(", ");
      R.proven("a point that separates them", `at ${at || "the constants"} the certified values do not overlap`);
    } else
      R.proven("the difference is a nonzero number", verdict.method);
  } else
    R.method("undecided", `the two sides agree at ${verdict.agreedAt} test points, which proves nothing`);
  return new Derivation({ operation: "equal?", input: `${format2(ta)}  and  ${format2(tb)}`, result: verdict, steps: R.steps, omitted: R.omitted });
}
function fromMethodSteps(operation, input, result, steps, closing) {
  const R = new Recorder(assume({}));
  let last = null;
  for (const s of steps) {
    if (s.rule === "linear" && /^one step/.test(s.detail))
      continue;
    const sig = `${s.rule}|${s.detail}`;
    if (sig !== last)
      R.method(s.rule, s.detail);
    last = sig;
  }
  if (closing)
    closing(R);
  return new Derivation({ operation, input, result, steps: R.steps, omitted: R.omitted });
}
var explain = Object.freeze({
  expand: (x, options = {}) => stepsExpand(x, options),
  factor: (x, options = {}) => stepsFactor(x, options),
  collect: (x, name = "x", options = {}) => stepsCollect(x, name, options),
  apart: (x, name = "x", options = {}) => stepsApart(x, name, options),
  simplify: (x, options = {}) => stepsSimplify(x, options),
  rewrite: (x, ruleSet, options = {}) => stepsRewrite(x, ruleSet, options),
  equal: (a, b, options = {}) => stepsEqual(a, b, options),
  solve(equation, name, options = {}) {
    const r = solve(equation, name, options);
    return fromMethodSteps(`solve for ${r.variable}`, typeof equation === "string" ? equation : format2(tree(equation)), r, r.steps, (R) => {
      const proven = r.solutions.filter((s) => s.verified === "proven").length;
      const detail = [`${r.solutions.length} solution${r.solutions.length === 1 ? "" : "s"} put back into the equation as written`, proven ? `${proven} proven` : null, r.rejected.length ? `${r.rejected.length} rejected` : null].filter(Boolean).join("; ");
      R.proven("check", detail);
      for (const x of r.rejected)
        R.proven("rejected", `${r.variable} = ${x.value}: ${x.reason}`);
    });
  },
  solveInequality(inequality, name, options = {}) {
    const r = solveInequality(inequality, name, options);
    return fromMethodSteps("solve the inequality", inequality, r, [
      { rule: "critical points", detail: "where the two sides are equal or a side is undefined" },
      { rule: "sign on each piece", detail: "a certified value at an exact point inside each piece between critical points" }
    ]);
  },
  solveSystem(equations, variables, options = {}) {
    const r = solveSystem(equations, variables, options);
    return fromMethodSteps("solve the system", equations.map(String).join(";  "), r, r.steps.filter((s) => s.rule !== "check"), (R) => R.proven("check", `every solution was put back into all ${equations.length} equations, and each reduced to 0 = 0`));
  },
  integrate(f, name = "x", options = {}) {
    const r = integrate(f, name, options);
    return fromMethodSteps(`integrate in ${name}`, format2(tree(f)), r, r.steps, (R) => {
      if (!r.found)
        return;
      const d = r.result.diff(name).tree;
      if (format2(d) === format2(r.integrand.tree))
        R.proven("differentiate the answer", `the derivative of ${r.result} is ${r.integrand}`);
      else
        R.equation("differentiate the answer", d, r.integrand.tree, `the derivative of ${r.result}`);
    });
  },
  limit(f, name = "x", at = 0, options = {}) {
    const r = limit(f, name, at, options);
    const steps = [{ rule: r.method ?? "limit", detail: r.reason ?? `${name} → ${r.at}` }];
    return fromMethodSteps(`limit as ${name} → ${r.at}`, format2(tree(f)), r, steps, (R) => {
      if (r.confirmed)
        R.proven("confirmed", "the certified limit from analytic contains the value");
    });
  },
  taylor(f, name = "x", about = 0, order = 6, options = {}) {
    const r = taylor(f, name, about, order, options);
    return fromMethodSteps(`Taylor expansion in ${name}`, format2(tree(f)), r, [{ rule: "derivatives at the point", detail: `each coefficient is f^(k)(${r.about})/k!, exactly` }], (R) => {
      const t = tree(f);
      const at = substitute(t, { [name]: r.about.tree });
      const c0 = r.coefficients[0 - r.lowest];
      if (r.lowest === 0 && c0)
        R.equation("the constant term is the value", at, c0.tree);
    });
  },
  sum(f, index = "k", from = 0, to = "n", options = {}) {
    const r = sum(f, index, from, to, options);
    return fromMethodSteps("sum", `${format2(tree(f))} for ${index} = ${format2(tree(from))} … ${to === "inf" ? "inf" : format2(tree(to))}`, r, r.steps.filter((s) => s.rule !== "antidifference checked"), (R) => {
      if (r.antidifference)
        R.proven("antidifference", `F(${index} + 1) − F(${index}) = ${r.term} for F = ${r.antidifference}`);
    });
  }
});
// ../shelf/symbolic/src/plan.js
var plan = Object.freeze([]);
// ../shelf/symbolic/src/school.js
var soft6 = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof SymbolicError || e instanceof RangeError || e?.name === "AnalyticError" || e?.name === "SymbolicError")
      return fallback;
    throw e;
  }
};
var PI4 = { type: "const", name: "pi" };
var has4 = (t, x) => freeVariables2(t).has(x);
var tidy4 = (t) => soft6(() => simplify(t).tree, t);
var d = (t, x) => derivative2(t, x);
var rationalOf = (t) => soft6(() => build(t, {}).rational());
var proveZero = (t) => soft6(() => isZero(t)) === true;
function asExpression(F) {
  if (typeof F === "string" && F.includes("=")) {
    const [l, r] = F.split("=");
    if (!r || F.split("=").length !== 2)
      refuse("syntax", `"${F}" is not an equation`);
    return op2("-", tree(l), tree(r));
  }
  return tree(F);
}
function completeSquare(expr, x = "x") {
  const f = tree(expr);
  const f2 = d(f, x);
  const f3 = d(d(f2, x), x);
  if (!proveZero(f3))
    refuse("not-quadratic", `${format2(f)} is not a quadratic in ${x}`);
  const a = tidy4(op2("/", d(f2, x), num2(2)));
  if (proveZero(a))
    refuse("not-quadratic", `${format2(f)} has no ${x}² term`);
  const at0 = (t) => tidy4(substitute(t, { [x]: num2(0) }));
  const b = at0(f2);
  const c = at0(f);
  const h = tidy4(op2("neg", op2("/", b, op2("*", num2(2), a))));
  const k = tidy4(op2("-", c, op2("/", op2("^", b, num2(2)), op2("*", num2(4), a))));
  const hq = rationalOf(h);
  const minus = (u) => format2(u).startsWith("-") ? tidy4(op2("neg", u)) : null;
  const inner = hq !== null && hq.numerator === 0n ? v2(x) : minus(h) ? op2("+", v2(x), minus(h)) : op2("-", v2(x), h);
  let square = op2("^", inner, num2(2));
  const aq = rationalOf(a);
  if (!(aq !== null && aq.equals(new Rational(1n))))
    square = aq !== null && aq.equals(new Rational(-1n)) ? op2("neg", square) : op2("*", a, square);
  const kq = rationalOf(k);
  const form = kq !== null && kq.numerator === 0n ? square : minus(k) ? op2("-", square, minus(k)) : op2("+", square, k);
  if (!proveZero(op2("-", form, f)))
    throw new Error(`internal: ${format2(form)} does not expand to ${format2(f)}`);
  return Object.freeze({ form: new Expr(form), a: new Expr(a), h: new Expr(h), k: new Expr(k), vertex: [new Expr(h), new Expr(k)], verified: "proven" });
}
var ENTIRE = new Set(["sin", "cos", "exp", "atan", "abs", "sinh", "cosh", "tanh", "asinh", "cbrt", "sign", "erf"]);
function definedWhere(t) {
  const out = [];
  const go = (n) => {
    if (!n.args)
      return;
    n.args.forEach(go);
    if (n.type === "op" && n.op === "/")
      out.push({ tree: n.args[1], rel: "!=" });
    else if (n.type === "call" && n.name === "sqrt")
      out.push({ tree: n.args[0], rel: ">=" });
    else if (n.type === "call" && (n.name === "log" || n.name === "ln"))
      out.push({ tree: n.args[0], rel: ">" });
    else if (n.type === "call" && (n.name === "asin" || n.name === "acos"))
      out.push({ tree: op2("-", num2(1), op2("^", n.args[0], num2(2))), rel: ">=" });
    else if (n.type === "call" && (n.name === "tan" || n.name === "sec"))
      out.push({ tree: call2("cos", n.args[0]), rel: "!=" });
    else if (n.type === "call" && (n.name === "cot" || n.name === "csc"))
      out.push({ tree: call2("sin", n.args[0]), rel: "!=" });
    else if (n.type === "call" && !ENTIRE.has(n.name))
      out.unknown = true;
    else if (n.type === "op" && n.op === "^") {
      const e = rationalOf(n.args[1]);
      if (e === null)
        out.unknown = true;
      else if (e.denominator % 2n === 0n)
        out.push({ tree: n.args[0], rel: e.numerator < 0n ? ">" : ">=" });
      else if (e.numerator < 0n)
        out.push({ tree: n.args[0], rel: "!=" });
    }
  };
  go(t);
  return out;
}
function compose(f, g, x = "x") {
  const ft = tree(f);
  const gt = tree(g);
  const raw = substitute(ft, { [x]: gt });
  const value = tidy4(raw);
  const conditions0 = definedWhere(ft);
  const conditions = conditions0.map((c) => ({ tree: substitute(c.tree, { [x]: gt }), rel: c.rel }));
  let domain = null;
  let note = null;
  const vars = [...freeVariables2(raw)];
  const gConditions = definedWhere(gt);
  if (vars.length <= 1 && !conditions0.unknown && !gConditions.unknown) {
    const y = vars[0] ?? x;
    domain = soft6(() => {
      let set = solveInequality(`${y} > 0`, y).union(solveInequality(`${y} <= 0`, y));
      for (const c of [...conditions, ...definedWhere(gt)]) {
        if (!has4(c.tree, y))
          continue;
        set = set.intersect(solveInequality(`${format2(c.tree)} ${c.rel} 0`, y));
      }
      return set;
    });
    if (domain && conditions.length) {
      const gDomain = soft6(() => definedWhere(gt).filter((c) => has4(c.tree, y)).reduce((s, c) => s.intersect(solveInequality(`${format2(c.tree)} ${c.rel} 0`, y)), solveInequality(`${y} > 0`, y).union(solveInequality(`${y} <= 0`, y))));
      if (gDomain && String(gDomain) !== String(domain))
        note = `f(g(${y})) is defined only where g(${y}) is in the domain of f: ${y} in ${domain}`;
    }
  }
  return Object.freeze({ value: new Expr(value), unsimplified: new Expr(raw), domain, note });
}
function terms2(t) {
  if (t.type === "op" && t.op === "+")
    return [...terms2(t.args[0]), ...terms2(t.args[1])];
  if (t.type === "op" && t.op === "-")
    return [...terms2(t.args[0]), ...terms2(t.args[1]).map((u) => op2("neg", u))];
  if (t.type === "op" && t.op === "neg")
    return terms2(t.args[0]).map((u) => op2("neg", u));
  return [t];
}
function trigTerm(t, x) {
  if (t.type === "call" && (t.name === "sin" || t.name === "cos"))
    return { coef: num2(1), fn: t.name, arg: t.args[0] };
  if (t.type === "op" && t.op === "neg") {
    const r = trigTerm(t.args[0], x);
    return r && { ...r, coef: op2("neg", r.coef) };
  }
  if (t.type === "op" && (t.op === "*" || t.op === "/")) {
    const [l, r] = t.args;
    if (!has4(l, x)) {
      const inner = trigTerm(r, x);
      if (inner && t.op === "*")
        return { ...inner, coef: op2("*", l, inner.coef) };
    }
    if (!has4(r, x)) {
      const inner = trigTerm(l, x);
      if (inner)
        return { ...inner, coef: op2(t.op, inner.coef, r) };
    }
  }
  return null;
}
function sinusoid(expr, x = "x") {
  const t = tree(expr);
  const parts = terms2(t);
  const D = [];
  const trig = [];
  for (const p of parts) {
    if (!has4(p, x)) {
      D.push(p);
      continue;
    }
    const r = trigTerm(p, x);
    if (!r)
      refuse("not-sinusoid", `${format2(p)} is not a constant times sin or cos of a linear expression in ${x}`);
    trig.push(r);
  }
  if (!trig.length)
    refuse("not-sinusoid", `${format2(t)} has no sin or cos of ${x}`);
  const lin = trig.map((r) => {
    const B = tidy4(d(r.arg, x));
    if (has4(B, x))
      refuse("not-sinusoid", `${format2(r.arg)} is not linear in ${x}`);
    return { ...r, B, C: tidy4(substitute(r.arg, { [x]: num2(0) })) };
  });
  const B = lin[0].B;
  for (const r of lin)
    if (!proveZero(op2("-", r.B, B)))
      refuse("not-sinusoid", "the terms have different frequencies, so their sum is not one sinusoid");
  const Dt = tidy4(D.reduce((s, u) => op2("+", s, u), num2(0)));
  let A;
  let C;
  let fn;
  let raw = null;
  if (lin.length === 1) {
    ({ coef: A, C, fn } = lin[0]);
    A = tidy4(A);
  } else {
    let P = num2(0);
    let Qc = num2(0);
    for (const r of lin) {
      const [s, c] = [call2("sin", r.C), call2("cos", r.C)];
      if (r.fn === "sin") {
        P = op2("+", P, op2("*", r.coef, c));
        Qc = op2("+", Qc, op2("*", r.coef, s));
      } else {
        P = op2("-", P, op2("*", r.coef, s));
        Qc = op2("+", Qc, op2("*", r.coef, c));
      }
    }
    P = tidy4(P);
    Qc = tidy4(Qc);
    A = tidy4(call2("sqrt", op2("+", op2("^", P, num2(2)), op2("^", Qc, num2(2)))));
    const p = soft6(() => new Expr(P).approx(), NaN);
    const q = soft6(() => new Expr(Qc).approx(), NaN);
    if (!Number.isFinite(p) || !Number.isFinite(q))
      refuse("unsupported", "the coefficients must be numbers to find the phase");
    let phi;
    if (proveZero(P))
      phi = op2("*", num2(new Rational(q > 0 ? 1n : -1n, 2n)), PI4);
    else if (p > 0)
      phi = call2("atan", op2("/", Qc, P));
    else
      phi = op2("+", call2("atan", op2("/", Qc, P)), PI4);
    C = tidy4(phi);
    fn = "sin";
    const Bx = op2("*", B, v2(x));
    raw = { phi, expanded: op2("+", op2("*", A, op2("+", op2("*", call2("cos", phi), call2("sin", Bx)), op2("*", call2("sin", phi), call2("cos", Bx)))), Dt), sum: op2("+", op2("+", op2("*", P, call2("sin", Bx)), op2("*", Qc, call2("cos", Bx))), Dt) };
  }
  const Bq = rationalOf(B);
  const Cq = rationalOf(C);
  const neg = (u) => {
    const text = format2(u);
    return text.startsWith("-") ? tidy4(op2("neg", u)) : null;
  };
  const Bx = Bq !== null && Bq.equals(new Rational(1n)) ? v2(x) : op2("*", B, v2(x));
  const argTree = Cq !== null && Cq.numerator === 0n ? Bx : neg(C) ? op2("-", Bx, neg(C)) : op2("+", Bx, C);
  const Aq = rationalOf(A);
  let main = Aq !== null && Aq.equals(new Rational(1n)) ? call2(fn, argTree) : Aq !== null && Aq.equals(new Rational(-1n)) ? op2("neg", call2(fn, argTree)) : op2("*", A, call2(fn, argTree));
  const Dq = rationalOf(Dt);
  const form = Dq !== null && Dq.numerator === 0n ? main : neg(Dt) ? op2("-", main, neg(Dt)) : op2("+", main, Dt);
  let verified = null;
  if (proveZero(op2("-", form, t)))
    verified = "proven";
  else if (raw && proveZero(op2("-", raw.sum, t)) && proveZero(op2("-", raw.expanded, raw.sum)) && proveZero(op2("-", C, raw.phi)))
    verified = "proven";
  else {
    const e = soft6(() => equal(form, t));
    if (e && e.verdict === "different")
      throw new Error(`internal: ${format2(form)} does not equal ${format2(t)}`);
    verified = e && e.verdict === "equal" ? "proven" : e ? "checked" : "unverified";
  }
  const absB = Bq !== null ? num2(Bq.abs()) : call2("abs", B);
  return Object.freeze({
    fn,
    amplitude: new Expr(Aq !== null ? num2(Aq.abs()) : tidy4(call2("abs", A))),
    A: new Expr(A),
    B: new Expr(B),
    C: new Expr(C),
    D: new Expr(Dt),
    period: new Expr(tidy4(op2("/", op2("*", num2(2), PI4), absB))),
    frequency: new Expr(tidy4(op2("/", absB, op2("*", num2(2), PI4)))),
    phaseShift: new Expr(tidy4(op2("neg", op2("/", C, B)))),
    midline: new Expr(Dt),
    form: new Expr(form),
    verified
  });
}
function implicitDiff(F, x = "x", y = "y", options = {}) {
  const f = asExpression(F);
  const Fx = d(f, x);
  const Fy = d(f, y);
  if (proveZero(Fy))
    refuse("bad-argument", `the curve does not involve ${y}, so ${y} is not defined by it`);
  const first = tidy4(op2("neg", op2("/", Fx, Fy)));
  let second = null;
  if ((options.order ?? 1) >= 2)
    second = tidy4(op2("+", d(first, x), op2("*", d(first, y), first)));
  const steps = [
    { rule: "differentiate", detail: `d/d${x} of ${format2(f)} with ${y} = ${y}(${x}): ${format2(tidy4(Fx))} + (${format2(tidy4(Fy))})·${y}′ = 0` },
    { rule: "solve for " + y + "′", detail: `${y}′ = ${format2(first)}` }
  ];
  return Object.freeze({
    first: new Expr(first),
    second: second && new Expr(second),
    steps,
    at(point) {
      const map = Object.fromEntries(Object.entries(point).map(([k, val]) => [k, tree(typeof val === "number" ? String(val) : val)]));
      const on = rationalOf(substitute(f, map));
      if (on !== null && on.numerator !== 0n)
        refuse("bad-argument", `the point is not on the curve: F = ${on} there`);
      return { first: new Expr(tidy4(substitute(first, map))), second: second && new Expr(tidy4(substitute(second, map))) };
    }
  });
}
function leibniz(f, t = "t", lower = "0", upper = "x", x = "x") {
  const ft = tree(f);
  const [a, b] = [tree(lower), tree(upper)];
  const at = (end) => substitute(ft, { [t]: end });
  const boundary = tidy4(op2("-", op2("*", at(b), d(b, x)), op2("*", at(a), d(a, x))));
  const steps = [{ rule: "fundamental theorem and chain rule", detail: `f(${format2(b)})·(${format2(tidy4(d(b, x)))}) − f(${format2(a)})·(${format2(tidy4(d(a, x)))})` }];
  const partial = has4(ft, x) ? tidy4(d(ft, x)) : null;
  let value = boundary;
  if (partial !== null && !proveZero(partial)) {
    steps.push({ rule: "differentiate under the integral", detail: `∫ ∂/∂${x} (${format2(ft)}) d${t} = ∫ ${format2(partial)} d${t}` });
    const F = soft6(() => integrate(partial, t));
    if (F && F.found) {
      const R = F.result.tree;
      value = tidy4(op2("+", boundary, op2("-", substitute(R, { [t]: b }), substitute(R, { [t]: a }))));
      steps.push({ rule: "integrate", detail: `an antiderivative in ${t} is ${format2(R)}` });
    } else
      value = null;
  }
  if (value !== null && partial === null) {
    const F = soft6(() => integrate(ft, t));
    if (F && F.found) {
      const R = F.result.tree;
      const direct = d(op2("-", substitute(R, { [t]: b }), substitute(R, { [t]: a })), x);
      if (soft6(() => isZero(op2("-", direct, value))) === "nonzero")
        throw new Error("internal: the Leibniz rule disagrees with integrating first");
    }
  }
  return Object.freeze({ value: value && new Expr(value), boundary: new Expr(boundary), integral: partial && new Expr(partial), steps });
}
// ../shelf/symbolic/src/eliminate.js
var soft7 = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof SymbolicError || e instanceof RangeError || e instanceof TypeError || e?.name === "AnalyticError" || e?.name === "SymbolicError")
      return fallback;
    throw e;
  }
};
var has5 = (t, x) => freeVariables2(t).has(x);
var tidy5 = (t) => soft7(() => simplify(t).tree, t);
var gcdBig = (a, b) => b === 0n ? a < 0n ? -a : a : gcdBig(b, a % b);
var lcmBig = (a, b) => a / gcdBig(a, b) * b;
var TRIG = new Set(["sin", "cos", "tan", "cot", "sec", "csc"]);
function multipleOf(arg, t) {
  const at1 = soft7(() => evaluate(arg, { [t]: 1 }));
  if (!at1 || !at1.low.equals(at1.high))
    return null;
  const k = at1.low;
  return soft7(() => isZero(op2("-", arg, op2("*", num2(k), v2(t))))) === true ? k : null;
}
function eliminate(curve, parameter = "t") {
  const t = parameter;
  const coords = Object.keys(curve ?? {});
  if (coords.length < 2)
    refuse("bad-argument", "eliminate needs at least two coordinates, as { x: …, y: … }");
  if (coords.includes(t))
    refuse("bad-argument", `the parameter ${t} cannot also be a coordinate`);
  const trees = coords.map((name) => tree(curve[name]));
  if (!trees.some((e) => has5(e, t)))
    refuse("bad-argument", `no coordinate depends on ${t}`);
  const letters = new Set;
  for (const e of trees)
    for (const name of freeVariables2(e))
      if (name !== t)
        letters.add(name);
  for (const name of coords)
    if (letters.has(name))
      refuse("bad-argument", `${name} is a coordinate and cannot appear in the formulas`);
  let trig = false;
  let expo = false;
  let bare = false;
  let D = 1n;
  const scan = (e, inside) => {
    if (e.type === "var") {
      if (e.name === t && !inside)
        bare = true;
      return;
    }
    if (e.type === "call" && has5(e, t)) {
      const k = e.args.length === 1 ? multipleOf(e.args[0], t) : null;
      if (TRIG.has(e.name) && k !== null) {
        trig = true;
        D = lcmBig(D, k.denominator);
        return;
      }
      if (e.name === "exp" && k !== null) {
        expo = true;
        D = lcmBig(D, k.denominator);
        return;
      }
      if (e.name === "sqrt")
        refuse("unsupported", `a square root of an expression in ${t} is not a rational function of ${t}: square it out first`);
      refuse("unsupported", `${format2(e)} is not handled: the coordinates must be rational in ${t}, or in sin and cos of multiples of ${t}, or in exp of multiples of ${t}`);
    }
    if (e.type === "op" && e.op === "^" && has5(e.args[1], t))
      refuse("unsupported", `${format2(e)} has ${t} in an exponent: write it with exp`);
    for (const a of e.args ?? [])
      scan(a, inside);
  };
  trees.forEach((e) => scan(e, false));
  if ([trig, expo, bare].filter(Boolean).length > 1) {
    refuse("transcendental", `${t} appears both ${bare ? "on its own" : "in an exponential"} and inside ${trig ? "sin or cos" : "an exponential"}: such a curve satisfies no polynomial equation, so there is nothing to eliminate to`);
  }
  const mode = trig ? "trig" : expo ? "exp" : "rational";
  const fresh = (base) => {
    let name = base;
    while (coords.includes(name) || letters.has(name) || name === t)
      name += "_";
    return name;
  };
  const [S, C, W, Z] = [fresh("s"), fresh("c"), fresh("w"), fresh("z")];
  const aux = mode === "trig" ? [S, C] : mode === "exp" ? [W] : [t];
  const R = ring2([Z, ...aux, ...coords, ...letters], { order: "lex" });
  const g = (name) => R.gen(name);
  const K = (q) => R.from(q);
  const frac = (n, d = R.one) => ({ n, d });
  const mulF = (a, b) => frac(a.n.mul(b.n), a.d.mul(b.d));
  const addF = (a, b, sign = 1) => frac(sign > 0 ? a.n.mul(b.d).add(b.n.mul(a.d)) : a.n.mul(b.d).sub(b.n.mul(a.d)), a.d.mul(b.d));
  const invF = (a) => a.n.isZero() ? refuse("division-by-zero", "a denominator is identically 0") : frac(a.d, a.n);
  const powF = (a, k) => k >= 0 ? frac(a.n.pow(k), a.d.pow(k)) : invF(powF(a, -k));
  const multiple = (k) => {
    let [ck, sk] = [R.one, R.zero];
    for (let i = 0;i < Math.abs(k); i++)
      [ck, sk] = [ck.mul(g(C)).sub(sk.mul(g(S))), sk.mul(g(C)).add(ck.mul(g(S)))];
    return { c: ck, s: k < 0 ? sk.neg() : sk };
  };
  const go = (e) => {
    switch (e.type) {
      case "num":
        return frac(K(e.value));
      case "var":
        return frac(g(e.name));
      case "const":
        return refuse("unsupported", `the constant ${e.name} is not rational: name it with a letter and substitute afterwards`);
      case "op": {
        const a = go(e.args[0]);
        if (e.op === "neg")
          return frac(a.n.neg(), a.d);
        if (e.op === "^") {
          const k = e.args[1].type === "num" ? e.args[1].value : e.args[1].type === "op" && e.args[1].op === "neg" && e.args[1].args[0].type === "num" ? e.args[1].args[0].value.negate() : null;
          if (k === null || k.denominator !== 1n)
            return refuse("unsupported", `${format2(e)} is not a whole-number power`);
          return powF(a, Number(k.numerator));
        }
        const b = go(e.args[1]);
        if (e.op === "+")
          return addF(a, b);
        if (e.op === "-")
          return addF(a, b, -1);
        if (e.op === "*")
          return mulF(a, b);
        if (e.op === "/")
          return mulF(a, invF(b));
        return refuse("unsupported", `operator ${e.op}`);
      }
      case "call": {
        if (!has5(e, t))
          return refuse("unsupported", `${format2(e)} is not rational: name it with a letter and substitute afterwards`);
        const k = Number(multipleOf(e.args[0], t).multiply(new Rational(D)).numerator);
        if (e.name === "exp")
          return powF(frac(g(W)), k);
        const m = multiple(k);
        const [c, s] = [frac(m.c), frac(m.s)];
        return { sin: s, cos: c, tan: mulF(s, invF(c)), cot: mulF(c, invF(s)), sec: invF(c), csc: invF(s) }[e.name];
      }
    }
    return refuse("unsupported", "this formula");
  };
  const fr = trees.map(go);
  const P = fr.map((f, i) => g(coords[i]).mul(f.d).sub(f.n));
  const circle = mode === "trig" ? g(S).pow(2).add(g(C).pow(2)).sub(R.one) : null;
  const target = ring2([...coords, ...letters].length ? [...coords, ...letters] : coords, { order: "lex" });
  let candidates = [];
  let method;
  const steps = [];
  steps.push(mode === "trig" ? `write ${S} = sin(${D === 1n ? t : `${t}/${D}`}), ${C} = cos(${D === 1n ? t : `${t}/${D}`}), with ${S}^2 + ${C}^2 = 1` : mode === "exp" ? `write ${W} = exp(${D === 1n ? t : `${t}/${D}`})` : `clear denominators: each coordinate gives a polynomial equation in ${t}`);
  P.forEach((p) => steps.push(`${p.toText()} = 0`));
  if (coords.length === 2) {
    const r = soft7(() => {
      if (mode === "trig") {
        const sides = P.map((p) => p.degree(S) > 0 ? resultant2(p, circle, S) : p);
        return resultant2(sides[0], sides[1], C);
      }
      return resultant2(P[0], P[1], aux[0]);
    });
    if (r && !r.isZero()) {
      candidates = [r];
      method = mode === "trig" ? `resultants: ${S} is removed with ${S}^2 + ${C}^2 = 1, then ${C}` : `the resultant in ${aux[0]}`;
    }
  }
  if (!candidates.length) {
    const dens = fr.reduce((acc, f) => acc.mul(f.d), R.one);
    const gens = [...P, ...mode === "trig" ? [circle] : [], ...dens.isConstant() ? [] : [R.one.sub(g(Z).mul(dens))]];
    const E = soft7(() => ideal2(R, gens).eliminate([Z, ...aux]));
    candidates = E ? E.generators.filter((p) => !p.isZero()) : [];
    method = "a Gröbner basis in an elimination order";
    if (!candidates.length)
      refuse("no-relation", "no polynomial relation between the coordinates was found");
  }
  steps.push(`${method} leaves ${candidates.map((p) => p.toText()).join(", ")}`);
  const onCurve = (p) => {
    const algebraic = soft7(() => {
      let total = frac(R.zero);
      for (const term of p.terms()) {
        let part = frac(R.from(term.coefficient));
        term.exponents.forEach((e, i) => {
          if (e === 0)
            return;
          const name = target.vars[i];
          const k = coords.indexOf(name);
          part = mulF(part, k >= 0 ? powF(fr[k], e) : frac(g(name).pow(e)));
        });
        total = addF(total, part);
      }
      return (circle ? total.n.rem([circle]) : total.n).isZero();
    });
    if (algebraic === true)
      return "proven";
    const e = substitute(tree(p.toText()), Object.fromEntries(coords.map((name, i) => [name, trees[i]])));
    if (soft7(() => isZero(e)) === true)
      return "proven";
    let seen = 0;
    for (const tv of ["1/3", "7/5", "-11/7", "23/10", "-1/9"]) {
      const val = soft7(() => evaluate(e, { [t]: tv, ...Object.fromEntries([...letters].map((name, i) => [name, `${i + 2}/${i + 3}`])) }));
      if (val === null)
        continue;
      const [lo, hi] = [val.low ?? val, val.high ?? val];
      if (lo.numerator > 0n || hi.numerator < 0n)
        return null;
      seen++;
    }
    return seen >= 3 ? "checked" : null;
  };
  const kept = [];
  const dropped = [];
  let verified = "proven";
  for (const cand of candidates) {
    const f = soft7(() => factor2(cand.into(target))) ?? { factors: [{ factor: cand.into(target), multiplicity: 1 }] };
    let prod = target.one;
    for (const { factor, multiplicity } of f.factors) {
      const how = onCurve(factor);
      if (how) {
        prod = prod.mul(factor);
        if (how !== "proven")
          verified = "checked";
        if (multiplicity > 1)
          steps.push(`${factor.toText()} appears ${multiplicity} times in the resultant; once is enough`);
      } else {
        dropped.push(factor.toText());
        steps.push(`the factor ${factor.toText()} does not vanish on the curve: dropped`);
      }
    }
    if (!prod.isConstant() && !kept.some((q) => q.equals(prod) || q.equals(prod.neg())))
      kept.push(prod);
  }
  if (!kept.length)
    refuse("no-relation", "no factor of the eliminant vanishes on the curve");
  const present = (p) => {
    let den = 1n;
    for (const term of p.terms())
      den = lcmBig(den, term.coefficient.denominator);
    let q = p.scale(new Rational(den));
    let gAll = 0n;
    for (const term of q.terms())
      gAll = gcdBig(gAll, term.coefficient.numerator);
    q = q.scale(new Rational(1n, gAll || 1n));
    if (q.leadingCoefficient().numerator < 0n)
      q = q.neg();
    const c0 = q.constantTerm();
    const left = q.sub(target.from(c0));
    const equation = `${left.toText()} = ${c0.negate()}`;
    let standard = null;
    if (c0.numerator !== 0n) {
      const parts = left.terms().map((term) => {
        const coef = term.coefficient.divide(c0.negate());
        const mono = target.monomial(term.exponents, 1).toText();
        if (coef.numerator === 1n)
          return coef.denominator === 1n ? mono : `${mono}/${coef.denominator}`;
        if (coef.numerator === -1n)
          return coef.denominator === 1n ? `-${mono}` : `-${mono}/${coef.denominator}`;
        return null;
      });
      const pureSquares = left.terms().every((term) => term.exponents.filter((e) => e !== 0).length === 1 && term.exponents.some((e) => e === 2));
      if (pureSquares && parts.every((x) => x !== null))
        standard = `${parts.join(" + ").replaceAll("+ -", "- ")} = 1`;
    }
    return { polynomial: q.toText(), equation, standard };
  };
  const shown = kept.map(present);
  return {
    parameter: t,
    kind: mode,
    equation: shown[0].equation,
    standard: shown[0].standard,
    polynomial: shown[0].polynomial,
    equations: shown.map((x) => x.equation),
    dropped,
    method,
    verified,
    steps,
    note: `every point of the parametrised curve satisfies ${shown.length > 1 ? "these equations" : "this equation"} (${verified === "proven" ? "proven by substituting the parametrisation back" : "checked at several parameter values"}); the curve traced may be only part of the set of solutions`
  };
}
var numOf = (e, env = {}) => {
  const val = soft7(() => evaluate(e, env));
  if (val === null)
    return NaN;
  const lo = val.low ?? val;
  const hi = val.high ?? val;
  return (lo.toNumber() + hi.toNumber()) / 2;
};
function inverses(g, rhs, x) {
  const direct = soft7(() => solve(op2("-", g, rhs), x));
  if (direct && direct.solutions.length)
    return direct.solutions.map((s) => s.value.tree ?? tree(s.value));
  if (g.type === "call" && g.args.length === 1) {
    const inner = { sqrt: op2("^", rhs, num2(2)), exp: { type: "call", name: "log", args: [rhs] }, log: { type: "call", name: "exp", args: [rhs] }, ln: { type: "call", name: "exp", args: [rhs] } }[g.name];
    if (inner)
      return inverses(g.args[0], inner, x);
  }
  if (g.type === "op" && g.op === "^" && !has5(g.args[1], x))
    return inverses(g.args[0], op2("^", rhs, op2("/", num2(1), g.args[1])), x);
  return [];
}
function reverseOrder(integrand, { outer, inner, digits = 8 } = {}) {
  if (!Array.isArray(outer) || !Array.isArray(inner) || outer.length !== 3 || inner.length !== 3)
    refuse("bad-argument", 'give outer: ["x", a, b] and inner: ["y", g1, g2]');
  const [x, y] = [outer[0], inner[0]];
  const f = tree(integrand);
  const [aT, bT] = [tree(outer[1]), tree(outer[2])];
  const [g1, g2] = [tree(inner[1]), tree(inner[2])];
  if (has5(aT, x) || has5(aT, y) || has5(bT, x) || has5(bT, y))
    refuse("bad-argument", `the limits of the outer variable ${x} must be numbers`);
  if (has5(g1, y) || has5(g2, y))
    refuse("bad-argument", `the limits of ${y} may depend on ${x} only`);
  const [a, b] = [numOf(aT), numOf(bT)];
  if (!(a < b))
    refuse("bad-argument", `the outer limits must be numbers with ${format2(aT)} < ${format2(bT)}`);
  for (const frac of [0.137, 0.5, 0.863]) {
    const xv = a + frac * (b - a);
    if (!(numOf(g1, { [x]: String(xv) }) <= numOf(g2, { [x]: String(xv) }) + 0.000000000001))
      refuse("bad-region", `the inner limits must have ${format2(g1)} ≤ ${format2(g2)} for ${x} between ${format2(aT)} and ${format2(bT)}`);
  }
  const notes = [];
  const breaks = [];
  const addBreak = (e) => {
    const val = numOf(e);
    if (Number.isFinite(val) && !breaks.some((u) => Math.abs(u.val - val) < 0.00000000001))
      breaks.push({ tree: tidy5(e), val });
  };
  const branches = [];
  for (const gk of [g1, g2]) {
    addBreak(substitute(gk, { [x]: aT }));
    addBreak(substitute(gk, { [x]: bT }));
    if (!has5(gk, x))
      continue;
    const d = tidy5(derivative2(gk, x));
    if (has5(d, x)) {
      const crit = soft7(() => solve(op2("-", d, num2(0)), x));
      if (!crit || crit.complete === false)
        notes.push(`the turning points of ${format2(gk)} were not all found; the comparison of the two integrals is the check`);
      for (const s of crit?.solutions ?? []) {
        const xv = numOf(s.value.tree ?? s.value);
        if (xv > a + 0.000000000001 && xv < b - 0.000000000001)
          addBreak(substitute(gk, { [x]: s.value.tree ?? tree(s.value) }));
      }
    }
    const inv = inverses(gk, v2(y), x);
    if (!inv.length)
      refuse("no-inverse", `${y} = ${format2(gk)} could not be solved for ${x}, which the new limits need`);
    for (const h of inv)
      branches.push(tidy5(h));
  }
  breaks.sort((p, q) => p.val - q.val);
  if (breaks.length < 2)
    refuse("bad-region", "the region has no height");
  let strips = [];
  for (let i = 0;i + 1 < breaks.length; i++) {
    const [lo, hi] = [breaks[i], breaks[i + 1]];
    const ys = String(lo.val + (hi.val - lo.val) * 0.4142);
    const yv = Number(ys);
    const cands = [{ tree: aT, val: a }, { tree: bT, val: b }];
    for (const h of branches) {
      const val = numOf(h, { [y]: ys });
      if (Number.isFinite(val) && val > a - 0.0000000001 && val < b + 0.0000000001 && !cands.some((c) => Math.abs(c.val - val) < 0.0000000001))
        cands.push({ tree: h, val });
    }
    cands.sort((p, q) => p.val - q.val);
    let open = null;
    for (let j = 0;j + 1 < cands.length; j++) {
      const xm = String((cands[j].val + cands[j + 1].val) / 2);
      const inside = numOf(g1, { [x]: xm }) <= yv && yv <= numOf(g2, { [x]: xm });
      if (inside && open === null)
        open = cands[j];
      if (open !== null && (!inside || j + 2 === cands.length)) {
        const end = inside ? cands[j + 1] : cands[j];
        strips.push({ from: lo, to: hi, lo: open.tree, hi: end.tree });
        open = null;
      }
    }
  }
  if (!strips.length)
    refuse("bad-region", "no part of the region was found");
  const merged = [];
  for (const s of strips) {
    const last = merged.find((m) => Math.abs(m.to.val - s.from.val) < 0.00000000001 && format2(m.lo) === format2(s.lo) && format2(m.hi) === format2(s.hi));
    if (last)
      last.to = s.to;
    else
      merged.push({ ...s });
  }
  strips = merged;
  const pieces = strips.map((s) => ({ outer: { variable: y, from: format2(s.from.tree), to: format2(s.to.tree) }, inner: { variable: x, from: format2(s.lo), to: format2(s.hi) } }));
  const iterated = (innerVar, lo, hi, outerVar, from, to) => {
    const first = soft7(() => integrate(f, innerVar, { from: lo, to: hi }));
    if (!first || first.value === undefined)
      return null;
    const second = soft7(() => integrate(first.value.tree ?? tree(String(first.value)), outerVar, { from, to }));
    return second && second.value !== undefined ? { inner: String(first.value), value: second.value } : null;
  };
  const original = iterated(y, g1, g2, x, aT, bT);
  const parts = strips.map((s) => iterated(x, s.lo, s.hi, y, s.from.tree, s.to.tree));
  let reversedValue = null;
  if (parts.every((p) => p !== null)) {
    const total = parts.map((p) => p.value.tree ?? tree(String(p.value))).reduce((p, q) => op2("+", p, q));
    reversedValue = parts.length === 1 ? parts[0].value : new Expr(tidy5(total));
  }
  const certified = (vars, region) => soft7(() => field2(format2(f), vars).integral(region, { digits }).exact());
  const numOriginal = certified([x, y], { [x]: [format2(aT), format2(bT)], [y]: [format2(g1), format2(g2)] });
  const numPieces = strips.map((s) => certified([y, x], { [y]: [format2(s.from.tree), format2(s.to.tree)], [x]: [format2(s.lo), format2(s.hi)] }));
  const numReversed = numPieces.every((p) => p !== null) ? numPieces.reduce((p, q) => p.add(q)) : null;
  let agree = null;
  if (original && reversedValue && soft7(() => equal(original.value, reversedValue).verdict) === "equal")
    agree = "proven";
  else if (numOriginal && numReversed)
    agree = numOriginal.low.compareTo(numReversed.high) <= 0 && numReversed.low.compareTo(numOriginal.high) <= 0 ? "checked" : false;
  if (agree === "checked" && reversedValue) {
    const val = numOf(reversedValue.tree ?? tree(String(reversedValue)));
    const [lo, hi] = [numOriginal.low.toNumber(), numOriginal.high.toNumber()];
    const room = hi - lo + 0.000000001 * Math.max(1, Math.abs(val));
    if (Number.isFinite(val) && (val < lo - room || val > hi + room))
      agree = false;
  }
  const body = f.type === "op" && (f.op === "+" || f.op === "-") ? `(${format2(f)})` : format2(f);
  const sign = (p) => `∫ from ${p.outer.from} to ${p.outer.to} ∫ from ${p.inner.from} to ${p.inner.to} ${body} d${p.inner.variable} d${p.outer.variable}`;
  if (agree === null)
    notes.push("the two iterated integrals could not be compared: neither a closed form for both nor certified numerical values for both were found");
  return {
    region: `${format2(aT)} <= ${x} <= ${format2(bT)}, ${format2(g1)} <= ${y} <= ${format2(g2)}`,
    pieces,
    text: pieces.map(sign).join("  +  "),
    original: { value: original ? original.value : null, inner: original ? original.inner : null, enclosure: numOriginal },
    reversed: { value: reversedValue, inner: parts.every((p) => p !== null) ? parts.map((p) => p.inner) : null, enclosure: numReversed },
    value: reversedValue ?? (original ? original.value : null),
    agree,
    notes
  };
}
// ../shelf/symbolic/index.js
Object.assign(Expr.prototype, {
  expand(options) {
    return expand(this, options);
  },
  factor(options) {
    return factor(this, options);
  },
  collect(name, options) {
    return collect(this, name, options);
  },
  apart(name, options) {
    return apart(this, name, options);
  },
  simplify(options) {
    return simplify(this, options);
  },
  normal(options) {
    return normal(this, options);
  },
  rewrite(ruleSet, options) {
    return rewrite(this, ruleSet, options);
  },
  equals(other, options) {
    return equal(this, other, options);
  },
  sign(assumptions) {
    return assume(assumptions).sign(tree(this));
  },
  solve(name, options) {
    return solve(this, name, options);
  },
  integrate(name, options) {
    return integrate(this, name, options);
  },
  limit(name, at, options) {
    return limit(this, name, at, options);
  },
  taylor(name, about, order, options) {
    return taylor(this, name, about, order, options);
  },
  explain(operation, ...args) {
    const f = explain[operation];
    if (!f)
      throw new TypeError(`no step records for "${operation}"; try one of ${Object.keys(explain).join(", ")}`);
    return f(this, ...args);
  }
});
export {
  Antiderivative,
  Assumptions,
  Derivation,
  Expr,
  Limit,
  RealSet,
  Rule,
  Solution,
  Solutions,
  Step,
  Sum,
  SymbolicError,
  SystemSolutions,
  Verdict,
  apart,
  assume,
  call2 as call,
  cancel,
  collect,
  completeSquare,
  compose,
  derivative2 as differentiate,
  eliminate,
  equal,
  evaluate,
  expand,
  explain,
  factor,
  format2 as format,
  implicitDiff,
  integrate,
  isZero,
  leibniz,
  limit,
  match,
  normal,
  num2 as num,
  op2 as op,
  parse3 as parse,
  parseCondition,
  plan,
  reverseOrder,
  rewrite,
  rule,
  rules,
  simplify,
  sinusoid,
  solve,
  solveInequality,
  solveSystem,
  spotCheck,
  substitute,
  sum,
  sym,
  taylor,
  toTeX,
  together,
  tree,
  v2 as v
};

//# debugId=9451F8E8E405BFE264756E2164756E21
//# sourceMappingURL=chunk-hjpdfrwc.js.map
