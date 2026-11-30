import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  isFinite,
  floorDiv,
  ceilDiv,
  bitLength,
  context,
  WHOLE,
  resetClipped,
  wasClipped,
  fromRational2,
  fromBounds,
  toAst2,
  constValue,
  integerExponent,
  compileFloat2,
  compileInterval2,
  compileExact2,
  paramsToRational,
  paramsToFloat,
  paramsToIntervals2,
  viewport2,
  precisionFor2,
  columnInterval,
  rowSpan,
  toPixelX,
  toPixelY,
  surd2,
  linearForm2,
  Point2,
  segment2,
  label2
} from "./chunk-99wa91nm.js";
import {
  op2,
  toRational2,
  parse3,
  derivative2,
  zeros4,
  poles2,
  extrema2,
  inflections2,
  fn2
} from "./chunk-jd3f32ev.js";
import {
  Refinement2
} from "./chunk-gbd06bxx.js";
import {
  fromRational3,
  roots3,
  minimalPolynomial2,
  add4,
  mul4,
  div3,
  compare3,
  format3
} from "./chunk-r4mdgpy0.js";

// ../shelf/graphics/src/roots.js
function simplestBetween2(lo, hi) {
  if (lo.greaterThan(hi))
    [lo, hi] = [hi, lo];
  if (lo.numerator <= 0n && hi.numerator >= 0n)
    return new Rational(0n);
  if (hi.numerator < 0n)
    return simplestBetween2(hi.negate(), lo.negate()).negate();
  const go = (p, q, r, s) => {
    const a = p / q;
    if (a * q === p)
      return [a, 1n];
    if ((a + 1n) * s <= r)
      return [a + 1n, 1n];
    const [n, d] = go(s, r - a * s, q, p - a * q);
    return [a * n + d, n];
  };
  const [n, d] = go(lo.numerator, lo.denominator, hi.numerator, hi.denominator);
  return new Rational(n, d);
}
function signAt(ctx, enclose, exact, P, rp, r) {
  if (exact) {
    const v = exact(r, rp);
    if (v === null)
      return { sign: NaN, exact: true };
    return { sign: v.numerator > 0n ? 1 : v.numerator < 0n ? -1 : 0, exact: true };
  }
  for (let extra = 0;extra <= 96; extra += 32) {
    const c = context(ctx.k + extra);
    const X = fromRational2(c, r.numerator, r.denominator);
    const Pc = extra === 0 ? P : paramsToIntervals(c, rp);
    const y = enclose(c, X, Pc);
    if (!y)
      return { sign: NaN };
    if (y.lo === 0n && y.hi === 0n)
      return { sign: 0, exact: true };
    if (y.lo > 0n)
      return { sign: 1 };
    if (y.hi < 0n)
      return { sign: -1 };
  }
  return { sign: 0, exact: false };
}
var zerosGenerator2 = zerosGenerator22;
function findZeros2(f, params, range, options) {
  const gen = zerosGenerator22(f, params, range, options);
  let s;
  while (!(s = gen.next()).done)
    ;
  return s.value;
}
function zeros2(f, params, range, options = {}) {
  const ast = toAst2(f);
  return new Refinement2(() => ({ value: floatZeros2(ast, params, range, options), trust: "rough" }), function* () {
    return { value: yield* zerosGenerator22(ast, params, range, options), via: "analytic-roots" };
  });
}
function floatZeros2(f, params, [a, b], { variable = "x", samples = 512 } = {}) {
  const ast = toAst2(f);
  const fn = compileFloat2(ast, variable);
  const p = paramsToFloat(paramsToRational(params));
  const lo = toRational2(a).toNumber();
  const hi = toRational2(b).toNumber();
  const out = [];
  let x0 = lo;
  let y0 = fn(x0, p);
  for (let i = 1;i <= samples; i++) {
    const x1 = lo + (hi - lo) * i / samples;
    const y1 = fn(x1, p);
    if (y0 === 0)
      out.push(x0);
    else if (Number.isFinite(y0) && Number.isFinite(y1) && y0 * y1 < 0) {
      let l = x0, r = x1, fl = y0;
      for (let k = 0;k < 50; k++) {
        const m = (l + r) / 2;
        const fm = fn(m, p);
        if (fm === 0) {
          l = r = m;
          break;
        }
        if (fm * fl < 0)
          r = m;
        else {
          l = m;
          fl = fm;
        }
      }
      const mid = fn((l + r) / 2, p);
      if (Math.abs(mid) < 0.000001 * (1 + Math.abs(y0) + Math.abs(y1)))
        out.push((l + r) / 2);
    }
    x0 = x1;
    y0 = y1;
  }
  if (y0 === 0)
    out.push(x0);
  return out;
}

// ../shelf/graphics/src/polyform.js
var ZERO = new Rational(0n);
var ONE = new Rational(1n);
var MAX_DEGREE = 48;
var constant = (c) => c.numerator === 0n ? new Map : new Map([["0,0", c]]);
var exps = (key) => key.split(",").map(Number);
function addPoly(a, b, sign = 1) {
  const out = new Map(a);
  for (const [k, c] of b) {
    const s = (out.get(k) ?? ZERO).add(sign < 0 ? c.negate() : c);
    if (s.numerator === 0n)
      out.delete(k);
    else
      out.set(k, s);
  }
  return out;
}
function mulPoly(a, b) {
  const out = new Map;
  for (const [ka, ca] of a) {
    const [i, j] = exps(ka);
    for (const [kb, cb] of b) {
      const [m, n] = exps(kb);
      if (i + m + j + n > MAX_DEGREE)
        throw new RangeError("polynomial degree too high");
      const k = `${i + m},${j + n}`;
      const s = (out.get(k) ?? ZERO).add(ca.multiply(cb));
      if (s.numerator === 0n)
        out.delete(k);
      else
        out.set(k, s);
    }
  }
  return out;
}
function powPoly(a, n) {
  let out = constant(ONE);
  for (let i = 0;i < n; i += 1)
    out = mulPoly(out, a);
  return out;
}
var totalDegree = (p) => {
  let d = -1;
  for (const k of p.keys()) {
    const [i, j] = exps(k);
    d = Math.max(d, i + j);
  }
  return d;
};
var coefficient = (p, i, j = 0) => p.get(`${i},${j}`) ?? ZERO;
function rationalForm2(ast, variables, params = {}) {
  const rp = paramsToRational(params);
  const frac = (num, den = constant(ONE)) => ({ num, den });
  const go = (n) => {
    switch (n.type) {
      case "num":
        return frac(constant(n.value));
      case "var": {
        const idx = variables.indexOf(n.name);
        if (idx === 0)
          return frac(new Map([["1,0", ONE]]));
        if (idx === 1)
          return frac(new Map([["0,1", ONE]]));
        const val = rp[n.name];
        if (!val)
          return null;
        return frac(constant(val));
      }
      case "op": {
        if (n.op === "^") {
          const k = integerExponent(n.args[1]);
          const a = go(n.args[0]);
          if (k === null || !a || Math.abs(k) > MAX_DEGREE)
            return null;
          const p = frac(powPoly(a.num, Math.abs(k)), powPoly(a.den, Math.abs(k)));
          if (k >= 0)
            return p;
          return p.num.size ? frac(p.den, p.num) : null;
        }
        const a = go(n.args[0]);
        if (!a)
          return null;
        if (n.op === "neg")
          return frac(addPoly(new Map, a.num, -1), a.den);
        const b = go(n.args[1]);
        if (!b)
          return null;
        const same = b.den.size === 1 && a.den.size === 1 && a.den.get("0,0")?.equals(ONE) && b.den.get("0,0")?.equals(ONE);
        switch (n.op) {
          case "+":
          case "-":
            if (same)
              return frac(addPoly(a.num, b.num, n.op === "-" ? -1 : 1));
            return frac(addPoly(mulPoly(a.num, b.den), mulPoly(b.num, a.den), n.op === "-" ? -1 : 1), mulPoly(a.den, b.den));
          case "*":
            return frac(mulPoly(a.num, b.num), mulPoly(a.den, b.den));
          case "/":
            return b.num.size ? frac(mulPoly(a.num, b.den), mulPoly(a.den, b.num)) : null;
        }
        return null;
      }
    }
    return null;
  };
  try {
    return go(ast);
  } catch (e) {
    if (e instanceof RangeError)
      return null;
    throw e;
  }
}
function integerCoefficients(p) {
  let deg = -1;
  for (const k of p.keys()) {
    const [i, j] = exps(k);
    if (j !== 0)
      return null;
    deg = Math.max(deg, i);
  }
  if (deg < 0)
    return [];
  const g = (a, b) => b ? g(b, a % b) : a < 0n ? -a : a;
  let L = 1n;
  for (const c of p.values())
    L = L * c.denominator / g(L, c.denominator);
  return Array.from({ length: deg + 1 }, (_, i) => {
    const c = coefficient(p, i);
    return c.numerator * (L / c.denominator);
  });
}

// ../shelf/graphics/src/exactform.js
var SUPER = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };
function radicalTeX2(text) {
  if (text.endsWith("…"))
    return `${text.slice(0, -1).replace("−", "-")}\\ldots`;
  const convert = (s) => {
    let out = "";
    let i = 0;
    while (i < s.length) {
      let index = null;
      let j = i;
      let sup = "";
      while (SUPER[s[j]] !== undefined) {
        sup += SUPER[s[j]];
        j += 1;
      }
      if (s[j] === "√" && sup) {
        index = sup;
        i = j;
      }
      const ch = s[i];
      if (ch === "√" || ch === "∛" || ch === "∜") {
        const n = index ?? (ch === "∛" ? "3" : ch === "∜" ? "4" : null);
        i += 1;
        let body;
        if (s[i] === "(") {
          let depth = 0;
          let k = i;
          for (;k < s.length; k += 1) {
            if (s[k] === "(")
              depth += 1;
            else if (s[k] === ")") {
              depth -= 1;
              if (depth === 0)
                break;
            }
          }
          body = convert(s.slice(i + 1, k));
          i = k + 1;
        } else {
          let k = i;
          while (k < s.length && /[0-9]/.test(s[k]))
            k += 1;
          body = s.slice(i, k);
          i = k;
        }
        out += n ? `\\sqrt[${n}]{${body}}` : `\\sqrt{${body}}`;
      } else {
        out += ch === "−" ? "-" : ch;
        i += 1;
      }
    }
    return out;
  };
  const whole = /^(−?)\((.*)\)\/(\d+)$/.exec(text);
  if (whole && balanced(whole[2]))
    return `${whole[1] ? "-" : ""}\\frac{${convert(whole[2])}}{${whole[3]}}`;
  const terms = splitTerms(text);
  return terms.map(({ sign, body }, k) => {
    const m = /^(.*)\/(\d+)$/.exec(body);
    const core = m ? `\\frac{${convert(m[1])}}{${m[2]}}` : convert(body);
    return `${k === 0 ? sign < 0 ? "-" : "" : sign < 0 ? " - " : " + "}${core}`;
  }).join("");
}
function balanced(s) {
  let depth = 0;
  for (const ch of s) {
    if (ch === "(")
      depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth < 0)
        return false;
    }
  }
  return depth === 0;
}
function splitTerms(text) {
  const terms = [];
  let depth = 0;
  let cur = "";
  let sign = 1;
  let s = text;
  if (s.startsWith("−")) {
    sign = -1;
    s = s.slice(1);
  }
  for (let i = 0;i < s.length; i += 1) {
    const ch = s[i];
    if (ch === "(")
      depth += 1;
    if (ch === ")")
      depth -= 1;
    if (depth === 0 && s[i] === " " && (s[i + 1] === "+" || s[i + 1] === "−") && s[i + 2] === " ") {
      terms.push({ sign, body: cur });
      sign = s[i + 1] === "+" ? 1 : -1;
      cur = "";
      i += 2;
    } else
      cur += ch;
  }
  terms.push({ sign, body: cur });
  return terms;
}
function describeNumber(a) {
  if (a.rational)
    return null;
  const text = format3(a);
  const poly = minimalPolynomial2(a);
  return { value: a, text, tex: radicalTeX2(text), polynomial: poly, degree: poly.length - 1, closedForm: !text.endsWith("…") };
}
var pairOf = (q) => [q.numerator, q.denominator];
function evalPoly(p, a) {
  let deg = 0;
  for (const k of p.keys())
    deg = Math.max(deg, Number(k.split(",")[0]));
  let acc = fromRational3(pairOf(coefficient(p, deg)));
  for (let i = deg - 1;i >= 0; i -= 1)
    acc = add4(mul4(acc, a), fromRational3(pairOf(coefficient(p, i))));
  return acc;
}
function withAlgebraicForms2(records, ast, params, { variable = "x", derivativeOrder = 0, values = false, valueAst = null, maxDegree = 12 } = {}) {
  if (!records.some((r) => !r.exact && r.lo && r.hi && !r.lo.equals(r.hi)))
    return records;
  let tree = ast;
  if (typeof derivativeOrder === "number")
    for (let k = 0;k < derivativeOrder; k += 1)
      tree = derivative2(tree, variable);
  const form = rationalForm2(tree, [variable], params);
  if (!form)
    return records;
  const coeffs = integerCoefficients(derivativeOrder === "denominator" ? form.den : form.num);
  if (!coeffs || coeffs.length < 3 || coeffs.length - 1 > 4 * maxDegree)
    return records;
  let all;
  try {
    all = roots3(coeffs).map((r) => r.value);
  } catch {
    return records;
  }
  const original = values ? rationalForm2(valueAst ?? ast, [variable], params) : null;
  return records.map((r) => {
    if (r.exact || !r.lo || !r.hi || r.kind === "possible" || r.kind === "everywhere" || r.kind === "critical")
      return r;
    const lo = fromRational3(pairOf(r.lo));
    const hi = fromRational3(pairOf(r.hi));
    const inside = all.filter((a) => compare3(a, lo) >= 0 && compare3(a, hi) <= 0);
    if (inside.length !== 1)
      return r;
    const a = inside[0];
    if (minimalPolynomial2(a).length - 1 > maxDegree)
      return r;
    const algebraic = describeNumber(a);
    if (!algebraic)
      return r;
    const out = { ...r, algebraic };
    if (original && algebraic.degree <= 4) {
      try {
        const y = div3(evalPoly(original.num, a), evalPoly(original.den, a));
        if (y.rational)
          out.value = new Rational(y.rational[0], y.rational[1]);
        else
          out.valueAlgebraic = describeNumber(y);
      } catch {}
    }
    return out;
  });
}
var fracTeX = (q) => q.denominator === 1n ? `${q.numerator}` : `${q.numerator < 0n ? "-" : ""}\\frac{${q.numerator < 0n ? -q.numerator : q.numerator}}{${q.denominator}}`;
var decimal = (x, digits) => String(Number(x.toPrecision(digits)));
function coordinate(r, which, digits) {
  const alg = which === "x" ? r.algebraic : r.valueAlgebraic;
  if (alg)
    return { tex: alg.closedForm ? alg.tex : `${decimal(alg.value.toNumber(), digits)}\\ldots`, text: alg.closedForm ? alg.text : `${decimal(alg.value.toNumber(), digits)}…`, number: alg.value.toNumber() };
  const exact = which === "x" ? r.at : r.value;
  if (exact)
    return { tex: fracTeX(exact), text: exact.toString(), number: exact.toNumber() };
  const lo = which === "x" ? r.lo : r.valueLo;
  const hi = which === "x" ? r.hi : r.valueHi;
  if (!lo || !hi)
    return null;
  const m = (lo.toNumber() + hi.toNumber()) / 2;
  return { tex: `${decimal(m, digits)}\\ldots`, text: `${decimal(m, digits)}…`, number: m };
}
function featureLabels2(features, { digits = 4, kinds = ["zeros", "extrema", "inflections", "holes", "intersections"], anchor = "ne", size = 13, color } = {}) {
  const out = [];
  for (const kind of kinds) {
    for (const r of features[kind] ?? []) {
      if (!r || typeof r !== "object" || r.kind === "possible" || r.kind === "everywhere" || r.kind === "critical" || r.kind === "undefined")
        continue;
      const x = coordinate(r, "x", digits);
      if (!x)
        continue;
      if (kind === "zeros") {
        out.push(label2([x.number, 0], x.tex, { text: x.text, anchor, size, color }));
        continue;
      }
      const y = coordinate(r, "y", digits);
      if (!y)
        continue;
      out.push(label2([x.number, y.number], `\\left(${x.tex},\\ ${y.tex}\\right)`, { text: `(${x.text}, ${y.text})`, anchor, size, color }));
    }
  }
  return out;
}

// ../shelf/graphics/src/features.js
var asAst = (f) => toAst2(f);
function setup(ast, params, tolerance, variable) {
  const tol = toRational2(tolerance);
  const bits = bitLength(tol.denominator) - bitLength(tol.numerator) + 24;
  const ctx = context(Math.max(32, bits));
  const rp = paramsToRational(params);
  const P = paramsToIntervals2(ctx, rp);
  return {
    ctx,
    rp,
    P,
    tol,
    variable,
    enclose: compileInterval2(ast, variable),
    exact: compileExact2(ast, variable)
  };
}
function encloseOn(S, enclose, lo, hi) {
  resetClipped();
  let y;
  try {
    y = enclose(S.ctx, fromBounds(S.ctx, lo.numerator, lo.denominator, hi.numerator, hi.denominator), S.P);
  } catch (e) {
    if (!(e instanceof RangeError))
      throw e;
    y = WHOLE;
  }
  return { y, clipped: wasClipped() };
}
var finite = (y) => y && isFinite(y.lo) && isFinite(y.hi);
function toRationals(ctx, y) {
  if (!y)
    return null;
  return [
    isFinite(y.lo) ? new Rational(y.lo, ctx.one) : null,
    isFinite(y.hi) ? new Rational(y.hi, ctx.one) : null
  ];
}
function denominators2(ast, out = []) {
  if (ast.type === "op") {
    if (ast.op === "/")
      out.push({ D: ast.args[1], N: ast.args[0], kind: "pole" });
    if (ast.op === "^") {
      const c = constValue(ast.args[1]);
      if (c !== null && c.numerator < 0n)
        out.push({ D: ast.args[0], N: { type: "num", value: new Rational(1n) }, kind: "pole" });
    }
  }
  if (ast.type === "call") {
    const [u] = ast.args;
    if (ast.name === "tan")
      out.push({ D: { type: "call", name: "cos", args: [u] }, N: { type: "call", name: "sin", args: [u] }, kind: "pole" });
    if (ast.name === "ln" || ast.name === "log")
      out.push({ D: u, N: { type: "num", value: new Rational(1n) }, kind: "log" });
  }
  if (ast.args)
    for (const a of ast.args)
      denominators2(a, out);
  return out;
}
function sideSign(S, lo, hi, room, side) {
  let width = room.divide(new Rational(2n));
  for (let i = 0;i < 40; i++) {
    const [nlo, nhi] = side < 0 ? [lo.subtract(width), lo] : [hi, hi.add(width)];
    const { y, clipped } = encloseOn(S, S.enclose, nlo, nhi);
    if (y && !clipped && finite(y)) {
      const q = side < 0 ? nlo.add(width.divide(new Rational(2n))) : nhi.subtract(width.divide(new Rational(2n)));
      const s = signAt(S.ctx, S.enclose, S.exact, S.P, S.rp, q);
      if (s.sign === 1 || s.sign === -1)
        return s.sign;
    }
    width = width.divide(new Rational(2n));
  }
  return 0;
}
function classify(S, zeros, [a, b]) {
  const out = [];
  for (let i = 0;i < zeros.length; i++) {
    const z = zeros[i];
    if (z.kind !== "exact" && z.kind !== "sign-change")
      continue;
    const lo = z.kind === "exact" ? z.at : z.lo;
    const hi = z.kind === "exact" ? z.at : z.hi;
    const prevEnd = i > 0 ? zeros[i - 1].hi ?? zeros[i - 1].at : a;
    const nextStart = i + 1 < zeros.length ? zeros[i + 1].lo ?? zeros[i + 1].at : b;
    const roomL = lo.subtract(prevEnd);
    const roomR = nextStart.subtract(hi);
    if (z.kind === "sign-change") {
      const { y, clipped } = encloseOn(S, S.enclose, lo, hi);
      if (!y || clipped || !finite(y)) {
        out.push({ z, left: 0, right: 0 });
        continue;
      }
    }
    const left = roomL.numerator > 0n ? sideSign(S, lo, hi, roomL, -1) : 0;
    const right = roomR.numerator > 0n ? sideSign(S, lo, hi, roomR, 1) : 0;
    out.push({ z, left, right });
  }
  return out;
}
function location(z) {
  return z.kind === "exact" ? { at: z.at, lo: z.at, hi: z.at, exact: true } : { lo: z.lo, hi: z.hi, exact: false };
}
function valueAt(F, loc) {
  if (loc.exact && F.exact) {
    const v = F.exact(loc.at, F.rp);
    if (v !== null)
      return { value: v };
  }
  const { y } = encloseOn(F, F.enclose, loc.lo, loc.hi);
  const r = toRationals(F.ctx, y);
  return r ? { valueLo: r[0], valueHi: r[1] } : {};
}
function finish(gen) {
  let s;
  while (!(s = gen.next()).done)
    ;
  return s.value;
}
var findEndpoints2 = (f, params, range, options) => finish(endpointsGenerator2(f, params, range, options));
function domainArguments2(ast, out = []) {
  if (ast.type === "call" && ast.name === "sqrt")
    out.push(ast.args[0]);
  if (ast.type === "op" && ast.op === "^") {
    const c = constValue(ast.args[1]);
    if (c !== null && c.numerator > 0n && c.denominator % 2n === 0n)
      out.push(ast.args[0]);
  }
  if (ast.type === "call" && (ast.name === "asin" || ast.name === "acos")) {
    const one = { type: "num", value: new Rational(1n) };
    out.push({ type: "op", op: "-", args: [one, ast.args[0]] }, { type: "op", op: "+", args: [one, ast.args[0]] });
  }
  if (ast.args)
    for (const a of ast.args)
      domainArguments2(a, out);
  return out;
}
function definedAt(F, loc) {
  if (loc.exact && F.exact)
    return F.exact(loc.at, F.rp) !== null;
  const { y } = encloseOn(F, F.enclose, loc.lo, loc.hi);
  return finite(y);
}
function* endpointsGenerator2(f, params, [a, b], { variable = "x", tolerance = "1/1000000", pieces = 64 } = {}) {
  const ast = asAst(f);
  const lo0 = toRational2(a);
  const hi0 = toRational2(b);
  const F = setup(ast, params, tolerance, variable);
  const args = domainArguments2(ast);
  const out = [];
  for (let k = 0;k < args.length; k++) {
    const u = args[k];
    const U = setup(u, params, tolerance, variable);
    const zs = yield* zerosGenerator22(u, params, [lo0, hi0], { variable, tolerance, pieces });
    for (const { z, left, right } of classify(U, zs, [lo0, hi0])) {
      const loc = location(z);
      if (loc.lo.equals(lo0) || loc.hi.equals(hi0))
        continue;
      let side;
      if (left < 0 && right > 0)
        side = "right";
      else if (left > 0 && right < 0)
        side = "left";
      else if (left < 0 && right < 0)
        side = "isolated";
      else
        continue;
      if (side !== "isolated") {
        const step = F.tol.multiply(new Rational(4n));
        const q = side === "right" ? loc.hi.add(step) : loc.lo.subtract(step);
        if (!definedAt(F, { exact: true, at: q, lo: q, hi: q }))
          continue;
      }
      const included = definedAt(F, loc);
      out.push({ kind: "endpoint", side, included, ...loc, ...included ? valueAt(F, loc) : {} });
    }
  }
  out.sort((p, q) => p.lo.compareTo(q.lo));
  return out.filter((e, i) => i === 0 || !e.lo.equals(out[i - 1].lo));
}
function aOpts(params, { variable = "x", tolerance = "1/1000000", pieces } = {}) {
  return { variable, params: params ?? {}, tolerance, ...pieces ? { pieces } : {} };
}
function* drive(ref, step) {
  for (const s of ref.stages()) {
    if (s.stage === "progress")
      yield { done: s.done, of: s.of, step };
    else if (s.exact)
      return s.value;
  }
}
var R = (q) => q === undefined || q === null ? q : toRational2(q);
function place(r) {
  const at = R(r.at);
  return at ? { exact: true, at, lo: at, hi: at } : { exact: false, lo: R(r.lo), hi: R(r.hi) };
}
function valued(v) {
  if (!v)
    return {};
  if (v.low === undefined)
    return { value: R(v) };
  const lo = R(v.low);
  const hi = R(v.high);
  return lo.equals(hi) ? { value: lo } : { valueLo: lo, valueHi: hi };
}
function adaptZero(z) {
  const { kind, unique, multiplicity, atMost, bound, budget } = z;
  return { kind, ...place(z), ...unique ? { unique } : {}, ...multiplicity ? { multiplicity } : {}, ...atMost ? { atMost } : {}, ...bound ? { bound: R(bound) } : {}, ...budget ? { budget } : {} };
}
function adaptSingularity(p) {
  if (p.kind === "hole") {
    const v = valued(p.value);
    const mid = v.value ? v.value.toNumber() : v.valueLo ? (v.valueLo.toNumber() + v.valueHi.toNumber()) / 2 : undefined;
    return { kind: "hole", ...place(p), ...v, valueApprox: mid };
  }
  if (p.kind !== "pole")
    return { kind: "undefined", certain: false, ...place(p) };
  return { kind: p.source === "log" ? "log" : "pole", certain: true, ...place(p), ...p.order ? { order: p.order } : {} };
}
function adaptPoint(r, kinds) {
  return { kind: kinds[r.kind] ?? r.kind, ...place(r), ...valued(r.value), ...r.unique ? { unique: true } : {}, ...r.touching ? { touching: true } : {} };
}
function forms(records, ast, params, options, how) {
  if (options.forms === false)
    return records;
  try {
    return withAlgebraicForms2(records, ast, params, { variable: options.variable ?? "x", ...how });
  } catch {
    return records;
  }
}
function* zerosGenerator22(f, params, range, options = {}) {
  const ast = asAst(f);
  const list = yield* drive(zeros4(ast, range, aOpts(params, options)), "zeros");
  return forms(list.filter((z) => z.kind !== "undefined").map(adaptZero), ast, params, options, { derivativeOrder: 0 });
}
function* polesGenerator2(f, params, range, options = {}) {
  const ast = asAst(f);
  const list = yield* drive(poles2(ast, range, aOpts(params, options)), "poles");
  return forms(list.map(adaptSingularity), ast, params, options, { derivativeOrder: "denominator" });
}
function* extremaGenerator2(f, params, range, options = {}) {
  const ast = asAst(f);
  const list = yield* drive(extrema2(ast, range, aOpts(params, options)), "extrema");
  return forms(list.filter((r) => r.kind !== "constant").map((r) => adaptPoint(r, { possible: "critical" })), ast, params, options, { derivativeOrder: 1, values: true });
}
function* inflectionsGenerator2(f, params, range, options = {}) {
  const ast = asAst(f);
  const list = yield* drive(inflections2(ast, range, aOpts(params, options)), "inflections");
  return forms(list.map((r) => adaptPoint(r, {})), ast, params, options, { derivativeOrder: 2, values: true });
}
var findPoles2 = (f, params, range, options) => finish(polesGenerator2(f, params, range, options)).filter((p) => p.certain);
var findHoles2 = (f, params, range, options) => finish(polesGenerator2(f, params, range, options)).filter((p) => p.kind === "hole");
var findExtrema2 = (f, params, range, options) => finish(extremaGenerator2(f, params, range, options));
var findInflections2 = (f, params, range, options) => finish(inflectionsGenerator2(f, params, range, options));
function* intersectionsGenerator2(f, g, params, range, options = {}) {
  const F = asAst(f);
  const diff = { type: "op", op: "-", args: [F, asAst(g)] };
  const zs = yield* zerosGenerator22(diff, params, range, options);
  const S = setup(F, params, options.tolerance ?? "1/1000000", options.variable ?? "x");
  const valued = zs.map((z) => z.kind === "everywhere" ? z : { ...z, ...valueAt(S, z) });
  return options.forms === false ? valued : withAlgebraicForms2(valued.map(({ algebraic, ...z }) => z), diff, params, { variable: options.variable ?? "x", values: true, valueAst: F });
}
var findIntersections2 = (f, g, params, range, options) => finish(intersectionsGenerator2(f, g, params, range, options));
function intersections2(f, g, params, range, options = {}) {
  const F = asAst(f);
  const G = asAst(g);
  return new Refinement2(() => {
    const fn = compileFloat2(F, options.variable ?? "x");
    const p = paramsToFloat(paramsToRational(params));
    const xs = floatZeros2({ type: "op", op: "-", args: [F, G] }, params, range, options);
    return { value: xs.map((x) => ({ x, y: fn(x, p) })), trust: "rough" };
  }, function* () {
    return { value: yield* intersectionsGenerator2(F, G, params, range, options), via: "analytic-roots" };
  });
}
function floatFeatures2(f, params, range, { variable = "x", samples = 512 } = {}) {
  const ast = asAst(f);
  const d1 = derivative2(ast, variable);
  const d2 = derivative2(d1, variable);
  const fn = compileFloat2(ast, variable);
  const g1 = compileFloat2(d1, variable);
  const g2 = compileFloat2(d2, variable);
  const p = paramsToFloat(paramsToRational(params));
  const opt = { variable, samples };
  const ex = floatZeros2(d1, params, range, opt).map((x) => {
    const h = 0.000001 * (1 + Math.abs(x));
    const l = g1(x - h, p);
    const r = g1(x + h, p);
    return { kind: l > 0 && r < 0 ? "max" : l < 0 && r > 0 ? "min" : "flat", x, y: fn(x, p) };
  });
  const infl = floatZeros2(d2, params, range, opt).filter((x) => {
    const h = 0.000001 * (1 + Math.abs(x));
    return g2(x - h, p) * g2(x + h, p) < 0;
  }).map((x) => ({ x, y: fn(x, p) }));
  const poles = [];
  for (const { D } of denominators2(ast))
    for (const x of floatZeros2(D, params, range, opt))
      poles.push({ x });
  return { zeros: floatZeros2(ast, params, range, opt), poles, extrema: ex, inflections: infl };
}
function* featuresGenerator2(f, params, range, options = {}) {
  const ast = asAst(f);
  const zeros = yield* zerosGenerator22(ast, params, range, options);
  const singular = yield* polesGenerator2(ast, params, range, options);
  const extrema = yield* extremaGenerator2(ast, params, range, options);
  const inflections = yield* inflectionsGenerator2(ast, params, range, options);
  const endpointList = yield* endpointsGenerator2(ast, params, range, options);
  const poles = singular.filter((p) => p.certain);
  const undefinedAt = singular.filter((p) => p.kind === "undefined");
  const holes = singular.filter((p) => p.kind === "hole");
  const overlaps = (a, b) => !a.lo.greaterThan(b.hi) && !b.lo.greaterThan(a.hi);
  const endpoints = endpointList.filter((e) => !poles.some((p) => p.certain && overlaps(e, p)));
  return {
    value: { zeros, poles, holes, undefined: undefinedAt, endpoints, extrema, inflections },
    via: "analytic-roots"
  };
}
function features2(f, params, range, options = {}) {
  const ast = asAst(f);
  return new Refinement2(() => ({ value: floatFeatures2(ast, params, range, options), trust: "rough" }), () => featuresGenerator2(ast, params, range, options));
}

// ../shelf/graphics/src/plot.js
var compiled = new WeakMap;
function compile(ast, variable) {
  let c = compiled.get(ast);
  if (!c || c.variable !== variable) {
    c = { variable, float: compileFloat2(ast, variable), interval: compileInterval2(ast, variable) };
    compiled.set(ast, c);
  }
  return c;
}
function asAst2(f) {
  return toAst2(f);
}
var regular = new WeakMap;
function regularAst(ast, params, variable) {
  const key = JSON.stringify([variable, Object.entries(params ?? {}).map(([k, v]) => [k, String(v)])]);
  let m = regular.get(ast);
  if (!m)
    regular.set(ast, m = new Map);
  if (!m.has(key)) {
    let r = ast;
    try {
      r = fn2(ast, { variable, params: params ?? {} }).regular().ast;
    } catch {
      r = ast;
    }
    m.set(key, r);
  }
  return m.get(key);
}
function asViewport(vp) {
  return vp && vp.dx ? vp : viewport2(vp);
}
function sampleFloat2(f, params, vp, { samplesPerPixel = 1, variable = "x" } = {}) {
  const ast = asAst2(f);
  vp = asViewport(vp);
  const fn = compile(ast, variable).float;
  const p = paramsToFloat(paramsToRational(params));
  const n = Math.max(2, Math.ceil(vp.width * samplesPerPixel) + 1);
  const pts = new Float64Array(2 * n + 2 * n);
  const H = vp.height;
  let k = 0;
  let prev = NaN;
  const step = vp.width / (n - 1);
  for (let i = 0;i < n; i++) {
    const px = i * step;
    const x = vp.f.xmin + px * vp.f.dx;
    const y = fn(x, p);
    if (!Number.isFinite(y)) {
      if (k > 0 && !Number.isNaN(pts[k - 2])) {
        pts[k++] = NaN;
        pts[k++] = NaN;
      }
      prev = NaN;
      continue;
    }
    const py = toPixelY(vp, y);
    if (!Number.isNaN(prev) && (py < 0 && prev > H || py > H && prev < 0)) {
      pts[k++] = NaN;
      pts[k++] = NaN;
    }
    pts[k++] = px;
    pts[k++] = clampPx(py, H);
    prev = py;
  }
  const asymptotes = [];
  for (const { D } of denominators2(ast)) {
    for (const x of floatZeros2(D, params, [vp.f.xmin, vp.f.xmax], { variable, samples: Math.max(64, vp.width >> 2) })) {
      const h = (vp.f.xmax - vp.f.xmin) / (vp.width * 64);
      const span = vp.f.ymax - vp.f.ymin;
      const big = (t) => {
        const y = fn(t, p);
        return !Number.isFinite(y) || Math.abs(y) > 8 * span + Math.abs(vp.f.ymin) + Math.abs(vp.f.ymax);
      };
      if (big(x - h) || big(x + h))
        asymptotes.push({ px: toPixelX(vp, x), certain: false });
    }
  }
  return { kind: "polyline", points: pts.slice(0, k), asymptotes };
}
function clampPx(py, H) {
  const lim = 4 * H + 1000;
  return py < -lim ? -lim : py > lim ? lim : py;
}
function certifyColumn(ctx, vp, enclose, P, X, { maxDepth }) {
  const spans = [];
  let tight = true;
  let evaluations = 0;
  const span = (iv) => {
    evaluations++;
    let y;
    try {
      y = enclose(ctx, iv, P);
    } catch (e) {
      if (e instanceof RangeError)
        y = WHOLE;
      else
        throw e;
    }
    return rowSpan(ctx, vp, y);
  };
  const visit = (iv, rows, depth) => {
    if (!rows)
      return;
    const count = rows[1] - rows[0] + 1;
    if (count <= 2) {
      spans.push(rows[0], rows[1]);
      return;
    }
    if (depth >= maxDepth || iv.hi - iv.lo < 2n) {
      tight = false;
      spans.push(rows[0], rows[1]);
      return;
    }
    const mid = iv.lo + iv.hi >> 1n;
    const L = { lo: iv.lo, hi: mid };
    const R = { lo: mid, hi: iv.hi };
    const rl = span(L);
    const rr = span(R);
    const covered = coveredRows(rl, rr);
    if (covered >= count - 1 && depth >= 1) {
      if (rl)
        spans.push(rl[0], rl[1]);
      if (rr)
        spans.push(rr[0], rr[1]);
      return;
    }
    visit(L, rl, depth + 1);
    visit(R, rr, depth + 1);
  };
  visit(X, span(X), 0);
  return { spans: mergeSpans(spans), tight, evaluations };
}
function coveredRows(a, b) {
  if (!a && !b)
    return 0;
  if (!a)
    return b[1] - b[0] + 1;
  if (!b)
    return a[1] - a[0] + 1;
  const lo = Math.min(a[0], b[0]);
  const hi = Math.max(a[1], b[1]);
  const gap = Math.max(0, Math.max(a[0], b[0]) - Math.min(a[1], b[1]) - 1);
  return hi - lo + 1 - gap;
}
function mergeSpans(flat) {
  if (flat.length <= 2)
    return flat;
  const pairs = [];
  for (let i = 0;i < flat.length; i += 2)
    pairs.push([flat[i], flat[i + 1]]);
  pairs.sort((a, b) => a[0] - b[0]);
  const out = [pairs[0][0], pairs[0][1]];
  for (let i = 1;i < pairs.length; i++) {
    const [t, b] = pairs[i];
    if (t <= out[out.length - 1] + 1) {
      if (b > out[out.length - 1])
        out[out.length - 1] = b;
    } else
      out.push(t, b);
  }
  return out;
}
function* certifyGraph2(f, params, vp, { variable = "x", maxDepth = 8, extraBits = 12, partialEvery = 16, asymptotes = true } = {}) {
  const ast = asAst2(f);
  vp = asViewport(vp);
  const enclose = compile(regularAst(ast, params, variable), variable).interval;
  const ctx = context(precisionFor2(vp, extraBits));
  const P = paramsToIntervals2(ctx, paramsToRational(params));
  const columns = new Array(vp.width);
  const frame = { kind: "cells", width: vp.width, height: vp.height, columns, tight: true, evaluations: 0, complete: false, asymptotes: [], holes: [], undefined: [] };
  for (let i = 0;i < vp.width; i++) {
    const X = columnInterval(ctx, vp, i);
    const r = certifyColumn(ctx, vp, enclose, P, X, { maxDepth });
    columns[i] = r.spans;
    frame.evaluations += r.evaluations;
    if (!r.tight)
      frame.tight = false;
    yield { done: i + 1, of: vp.width, step: "column", partial: (i + 1) % partialEvery === 0 ? frame : undefined };
  }
  if (asymptotes) {
    const tolerance = vp.dx.divide(new Rational(16n));
    const poles = yield* polesGenerator2(ast, params, [vp.xmin, vp.xmax], { variable, tolerance });
    const at = (p) => toPixelX(vp, p.lo.add(p.hi).divide(new Rational(2n)).toNumber());
    frame.holes = [];
    frame.asymptotes = [];
    frame.undefined = [];
    for (const p of poles) {
      if (p.kind === "hole")
        frame.holes.push({ ...p, px: at(p) });
      else if (p.certain)
        frame.asymptotes.push({ ...p, px: at(p) });
      else
        frame.undefined.push({ ...p, px: at(p) });
    }
  }
  frame.complete = true;
  return { value: frame, via: "interval-columns" };
}
function graph2(f, params, vp, options = {}) {
  const ast = asAst2(f);
  const view = asViewport(vp);
  return new Refinement2(() => {
    const value = sampleFloat2(ast, params, view, options);
    return { value, trust: "rough" };
  }, () => certifyGraph2(ast, params, view, options));
}

// ../shelf/graphics/src/condition.js
var REL = /^(<=|>=|!=|==|≤|≥|≠|<|>|=)/;
var NORMAL = { "≤": "<=", "≥": ">=", "≠": "!=", "==": "=" };
function tokenize(text) {
  const toks = [];
  let i = 0;
  let buf = "";
  let start = 0;
  const flush = () => {
    if (buf.trim())
      toks.push({ t: "math", text: buf.trim(), pos: start });
    buf = "";
  };
  while (i < text.length) {
    const rest = text.slice(i);
    const m = REL.exec(rest);
    if (m) {
      flush();
      toks.push({ t: "rel", rel: NORMAL[m[1]] ?? m[1], pos: i });
      i += m[1].length;
      start = i;
      continue;
    }
    const w = /^(and|or|not)\b/i.exec(rest);
    const prev = text[i - 1];
    if (w && (i === 0 || !/[A-Za-z0-9_]/.test(prev))) {
      flush();
      toks.push({ t: w[1].toLowerCase(), pos: i });
      i += w[1].length;
      start = i;
      continue;
    }
    if (rest.startsWith("&&") || rest.startsWith("||")) {
      flush();
      toks.push({ t: rest[0] === "&" ? "and" : "or", pos: i });
      i += 2;
      start = i;
      continue;
    }
    const c = text[i];
    if (c === "!" || c === "¬") {
      flush();
      toks.push({ t: "not", pos: i });
      i++;
      start = i;
      continue;
    }
    if (c === "," || c === "∧" || c === "∨") {
      flush();
      toks.push({ t: c === "∨" ? "or" : "and", pos: i });
      i++;
      start = i;
      continue;
    }
    if (c === "(" || c === ")") {
      flush();
      toks.push({ t: c, pos: i });
      i++;
      start = i;
      continue;
    }
    if (!buf)
      start = i;
    buf += c;
    i++;
  }
  flush();
  return toks;
}
function parseCondition2(text) {
  const toks = tokenize(text);
  let i = 0;
  const peek = () => toks[i];
  const fail = (msg) => {
    throw new SyntaxError(`${msg} in "${text}"`);
  };
  function orExpr() {
    const args = [andExpr()];
    while (peek()?.t === "or") {
      i++;
      args.push(andExpr());
    }
    return args.length === 1 ? args[0] : { op: "or", args };
  }
  function andExpr() {
    const args = [notExpr()];
    while (peek()?.t === "and") {
      i++;
      args.push(notExpr());
    }
    return args.length === 1 ? args[0] : { op: "and", args };
  }
  function notExpr() {
    if (peek()?.t === "not") {
      i++;
      return { op: "not", arg: notExpr() };
    }
    return comparison();
  }
  function side() {
    let s = "";
    let depth = 0;
    const startI = i;
    for (;; ) {
      const k = peek();
      if (!k)
        break;
      if (k.t === "(") {
        if (depth === 0 && s.trim() === "" && isLogicGroup(i)) {
          if (i !== startI)
            break;
          i++;
          const inner = orExpr();
          if (peek()?.t !== ")")
            fail("missing )");
          i++;
          return { group: inner };
        }
        depth++;
        s += "(";
        i++;
        continue;
      }
      if (k.t === ")") {
        if (depth === 0)
          break;
        depth--;
        s += ")";
        i++;
        continue;
      }
      if (k.t === "math") {
        s += k.text;
        i++;
        continue;
      }
      if (depth > 0)
        fail(`unexpected ${k.t} inside parentheses`);
      break;
    }
    if (!s.trim())
      fail(`expected an expression at ${peek()?.pos ?? text.length}`);
    return { text: s.trim() };
  }
  function isLogicGroup(j) {
    let depth = 0;
    for (let k = j;k < toks.length; k++) {
      const t = toks[k].t;
      if (t === "(")
        depth++;
      else if (t === ")") {
        depth--;
        if (depth === 0)
          return false;
      } else if (depth === 1 && (t === "rel" || t === "and" || t === "or" || t === "not"))
        return true;
    }
    return false;
  }
  function comparison() {
    const first = side();
    if (first.group)
      return first.group;
    const sides = [first];
    const rels = [];
    while (peek()?.t === "rel") {
      rels.push(peek().rel);
      i++;
      sides.push(side());
    }
    if (!rels.length) {
      return atom(first.text, "=", "0");
    }
    const parts = rels.map((rel, k) => atom(sides[k].text, rel, sides[k + 1].text));
    return parts.length === 1 ? parts[0] : { op: "and", args: parts };
  }
  const tree = orExpr();
  if (i < toks.length)
    fail(`unexpected ${toks[i].t} at ${toks[i].pos}`);
  return tree;
}
function atom(left, rel, right) {
  const L = parse3(left);
  const R = parse3(right);
  const isZero = (a) => a.type === "num" && a.value.numerator === 0n;
  const diff = (a, b) => isZero(b) ? a : isZero(a) ? op2("neg", b) : op2("-", a, b);
  const text = `${left} ${rel} ${right}`;
  switch (rel) {
    case "<":
    case "<=":
    case "=":
    case "!=":
      return { op: "cmp", rel, F: diff(L, R), text };
    case ">":
      return { op: "cmp", rel: "<", F: diff(R, L), text };
    case ">=":
      return { op: "cmp", rel: "<=", F: diff(R, L), text };
  }
  throw new SyntaxError(`unknown relation ${rel}`);
}
function atoms2(tree, out = []) {
  if (tree.op === "cmp")
    out.push(tree);
  else if (tree.op === "not")
    atoms2(tree.arg, out);
  else
    for (const a of tree.args)
      atoms2(a, out);
  return out;
}
var FLIP = { "<": "<=", "<=": "<", "=": "!=", "!=": "=" };
function negationFree2(tree, negate = false) {
  if (tree.op === "not")
    return negationFree2(tree.arg, !negate);
  if (tree.op === "cmp") {
    if (!negate)
      return tree;
    if (tree.rel === "=" || tree.rel === "!=")
      return { ...tree, rel: FLIP[tree.rel] };
    return { ...tree, rel: FLIP[tree.rel], F: op2("neg", tree.F), text: `not (${tree.text})` };
  }
  const flip = negate ? tree.op === "and" ? "or" : "and" : tree.op;
  return { op: flip, args: tree.args.map((a) => negationFree2(a, negate)) };
}
function dnf3(tree, limit = 64) {
  const t = negationFree2(tree);
  const go = (n) => {
    if (n.op === "cmp")
      return [[n]];
    const parts = n.args.map(go);
    if (n.op === "or")
      return parts.flat();
    let acc = [[]];
    for (const p of parts) {
      const next = [];
      for (const a of acc)
        for (const b of p)
          next.push([...a, ...b]);
      if (next.length > limit)
        throw new RangeError("condition too large to split into pieces");
      acc = next;
    }
    return acc;
  };
  return go(t);
}
function evalFloat(tree, values) {
  switch (tree.op) {
    case "cmp": {
      const v = values.get(tree);
      if (!Number.isFinite(v))
        return false;
      if (tree.rel === "<")
        return v < 0;
      if (tree.rel === "<=")
        return v <= 0;
      if (tree.rel === "=")
        return v === 0;
      return v !== 0;
    }
    case "not":
      return !evalFloat(tree.arg, values);
    case "and":
      return tree.args.every((a) => evalFloat(a, values));
    case "or":
      return tree.args.some((a) => evalFloat(a, values));
  }
  return false;
}

// ../shelf/graphics/src/quadtree.js
var TRUE = 1;
var FALSE = 0;
function compileTree(tree) {
  const go = (n) => {
    if (n.op === "cmp")
      return { op: "cmp", rel: n.rel, enclose: compileInterval2(n.F, "x"), src: n };
    if (n.op === "not")
      return { op: "not", arg: go(n.arg) };
    return { op: n.op, args: n.args.map(go) };
  };
  return go(tree);
}
function decideAtom(ctx, n, X, P) {
  let r;
  resetClipped();
  try {
    r = n.enclose(ctx, X, P);
  } catch (e) {
    if (e instanceof RangeError)
      return n;
    throw e;
  }
  const clipped = wasClipped();
  if (!r)
    return FALSE;
  const lo = r.lo;
  const hi = r.hi;
  switch (n.rel) {
    case "<":
      if (lo >= 0n)
        return FALSE;
      if (hi < 0n && !clipped)
        return TRUE;
      return n;
    case "<=":
      if (lo > 0n)
        return FALSE;
      if (hi <= 0n && !clipped)
        return TRUE;
      return n;
    case "=":
      if (lo > 0n || hi < 0n)
        return FALSE;
      return n;
    case "!=":
      if ((lo > 0n || hi < 0n) && !clipped)
        return TRUE;
      return n;
  }
  return n;
}
function decide(ctx, n, X, P) {
  if (n === TRUE || n === FALSE)
    return n;
  switch (n.op) {
    case "cmp":
      return decideAtom(ctx, n, X, P);
    case "not": {
      const a = decide(ctx, n.arg, X, P);
      if (a === TRUE)
        return FALSE;
      if (a === FALSE)
        return TRUE;
      return { op: "not", arg: a };
    }
    case "and":
    case "or": {
      const stop = n.op === "and" ? FALSE : TRUE;
      const rest = [];
      for (const a of n.args) {
        const v = decide(ctx, a, X, P);
        if (v === stop)
          return stop;
        if (v !== TRUE && v !== FALSE)
          rest.push(v);
      }
      if (!rest.length)
        return n.op === "and" ? TRUE : FALSE;
      return rest.length === 1 ? rest[0] : { op: n.op, args: rest };
    }
  }
  return n;
}
function colsInterval(ctx, vp, i0, i1) {
  const a = vp.xmin.add(vp.dx.multiply(rat(i0)));
  const b = vp.xmin.add(vp.dx.multiply(rat(i1)));
  return { lo: floorDiv(a.numerator << ctx.K, a.denominator), hi: ceilDiv(b.numerator << ctx.K, b.denominator) };
}
function rowsInterval(ctx, vp, j0, j1) {
  const top = vp.ymax.subtract(vp.dy.multiply(rat(j0)));
  const bot = vp.ymax.subtract(vp.dy.multiply(rat(j1)));
  return { lo: floorDiv(bot.numerator << ctx.K, bot.denominator), hi: ceilDiv(top.numerator << ctx.K, top.denominator) };
}
var rat = (n) => new Rational(BigInt(n));
function* classify3(tree, params, vp, { subpixel = 2, tile = 32, extraBits = 12, partialEvery = 4, yName = "y" } = {}) {
  const ctx = context(precisionFor2(vp, extraBits + subpixel));
  const base = paramsToIntervals2(ctx, paramsToRational(params));
  const compiled = compileTree(tree);
  const W = vp.width;
  const H = vp.height;
  const inside = [];
  const boundaryCols = Array.from({ length: W }, () => []);
  let boxes = 0;
  const frame = { kind: "region", width: W, height: H, inside, boundary: boundaryCols, tight: true, complete: false, boxes: 0 };
  const P = (Y) => ({ ...base, [yName]: Y });
  const evalBox = (node, X, Y) => {
    boxes++;
    return decide(ctx, node, X, P(Y));
  };
  const subTest = (node, X, Y, depth) => {
    const v = evalBox(node, X, Y);
    if (v === TRUE)
      return "in";
    if (v === FALSE)
      return "out";
    if (depth >= subpixel)
      return "mixed";
    const xm = X.lo + X.hi >> 1n;
    const ym = Y.lo + Y.hi >> 1n;
    let seen = null;
    for (const [Xs, Ys] of [
      [{ lo: X.lo, hi: xm }, { lo: Y.lo, hi: ym }],
      [{ lo: xm, hi: X.hi }, { lo: Y.lo, hi: ym }],
      [{ lo: X.lo, hi: xm }, { lo: ym, hi: Y.hi }],
      [{ lo: xm, hi: X.hi }, { lo: ym, hi: Y.hi }]
    ]) {
      const r = subTest(v, Xs, Ys, depth + 1);
      if (r === "mixed")
        return "mixed";
      if (seen && r !== seen)
        return "mixed";
      seen = r;
    }
    return seen;
  };
  const visit = (node, i0, i1, j0, j1) => {
    const X = colsInterval(ctx, vp, i0, i1);
    const Y = rowsInterval(ctx, vp, j0, j1);
    const v = evalBox(node, X, Y);
    if (v === TRUE) {
      inside.push(i0, j0, i1 - i0, j1 - j0);
      return;
    }
    if (v === FALSE)
      return;
    if (i1 - i0 === 1 && j1 - j0 === 1) {
      const r = subpixel > 0 ? subTest(v, X, Y, 0) : "mixed";
      if (r === "in")
        inside.push(i0, j0, 1, 1);
      else if (r === "mixed")
        boundaryCols[i0].push(j0, j0);
      return;
    }
    if (i1 - i0 >= j1 - j0) {
      const m = i0 + i1 >> 1;
      visit(v, i0, m, j0, j1);
      visit(v, m, i1, j0, j1);
    } else {
      const m = j0 + j1 >> 1;
      visit(v, i0, i1, j0, m);
      visit(v, i0, i1, m, j1);
    }
  };
  const tilesX = Math.ceil(W / tile);
  const tilesY = Math.ceil(H / tile);
  const of = tilesX * tilesY;
  let done = 0;
  for (let ty = 0;ty < tilesY; ty++) {
    for (let tx = 0;tx < tilesX; tx++) {
      visit(compiled, tx * tile, Math.min(W, (tx + 1) * tile), ty * tile, Math.min(H, (ty + 1) * tile));
      done++;
      frame.boxes = boxes;
      yield { done, of, step: "tile", partial: done % partialEvery === 0 ? frame : undefined };
    }
  }
  for (let i = 0;i < W; i++)
    boundaryCols[i] = mergeRows(boundaryCols[i]);
  frame.boxes = boxes;
  frame.complete = true;
  return frame;
}
function mergeRows(flat) {
  if (flat.length <= 2)
    return flat;
  const rows = [];
  for (let k = 0;k < flat.length; k += 2)
    rows.push(flat[k]);
  rows.sort((a, b) => a - b);
  const out = [rows[0], rows[0]];
  for (let k = 1;k < rows.length; k++) {
    if (rows[k] <= out[out.length - 1] + 1)
      out[out.length - 1] = Math.max(out[out.length - 1], rows[k]);
    else
      out.push(rows[k], rows[k]);
  }
  return out;
}

// ../shelf/graphics/src/conic.js
class NotConic2 extends Error {
}

class Ambiguous extends Error {
}
var Q = (n, d = 1n) => new Rational(BigInt(n), BigInt(d));
var ZERO2 = Q(0);
var ONE2 = Q(1);
var HALF = Q(1, 2);
var isZero = (q) => q.numerator === 0n;
var sign = (q) => q.numerator > 0n ? 1 : q.numerator < 0n ? -1 : 0;
var lt = (a, b) => a.compareTo(b) < 0;
var pair = (q) => [q.numerator, q.denominator];
var BITS = [64, 256, 1024, 4096];
var trim = (p) => {
  while (p.length && isZero(p[p.length - 1]))
    p.pop();
  return p;
};
var padd = (a, b, s = 1) => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? ZERO2).add(s < 0 ? (b[i] ?? ZERO2).negate() : b[i] ?? ZERO2)));
var pmul = (a, b) => {
  if (!a.length || !b.length)
    return [];
  const out = Array(a.length + b.length - 1).fill(ZERO2);
  for (let i = 0;i < a.length; i += 1)
    for (let j = 0;j < b.length; j += 1)
      out[i + j] = out[i + j].add(a[i].multiply(b[j]));
  return trim(out);
};
var pscale = (a, c) => trim(a.map((x) => x.multiply(c)));
var peval = (p, x) => p.reduceRight((acc, c) => acc.multiply(x).add(c), ZERO2);
var pfloat = (p) => {
  const f = p.map((c) => c.toNumber());
  return (x) => {
    let acc = 0;
    for (let i = f.length - 1;i >= 0; i -= 1)
      acc = acc * x + f[i];
    return acc;
  };
};
var iadd = (a, b) => [a[0].add(b[0]), a[1].add(b[1])];
var imul = (a, b) => {
  const c = [a[0].multiply(b[0]), a[0].multiply(b[1]), a[1].multiply(b[0]), a[1].multiply(b[1])];
  let lo = c[0];
  let hi = c[0];
  for (const v of c) {
    if (lt(v, lo))
      lo = v;
    if (lt(hi, v))
      hi = v;
  }
  return [lo, hi];
};
var iscale = (a, c) => sign(c) >= 0 ? [a[0].multiply(c), a[1].multiply(c)] : [a[1].multiply(c), a[0].multiply(c)];
var ipoint = (c) => [c, c];
var ipeval = (p, X) => p.reduceRight((acc, c) => iadd(imul(acc, X), ipoint(c)), ipoint(ZERO2));
var isign = (a) => sign(a[0]) > 0 ? 1 : sign(a[1]) < 0 ? -1 : sign(a[0]) === 0 && sign(a[1]) === 0 ? 0 : null;
function isqrt(n) {
  if (n < 2n)
    return n;
  let x = 1n << BigInt(n.toString(2).length + 1 >> 1);
  for (;; ) {
    const y = x + n / x >> 1n;
    if (y >= x)
      return x;
    x = y;
  }
}
function sqrtBounds(q, bits) {
  if (sign(q) <= 0)
    return [ZERO2, ZERO2];
  const scaled = q.numerator * q.denominator << BigInt(2 * bits);
  const r = isqrt(scaled);
  const den = q.denominator << BigInt(bits);
  return [new Rational(r, den), new Rational(r * r === scaled ? r : r + 1n, den)];
}
var isqrtI = (a, bits) => [sqrtBounds(a[0], bits)[0], sqrtBounds(a[1], bits)[1]];
function between(a, b) {
  const m = a.add(b).multiply(HALF);
  for (const d of [1n, 2n, 4n, 8n, 16n, 64n, 256n, 1024n]) {
    const n = m.numerator * d / m.denominator;
    for (const k of [n, n + 1n, n - 1n]) {
      const c = new Rational(k, d);
      if (lt(a, c) && lt(c, b))
        return c;
    }
  }
  return m;
}
function evalAt(p, x, y) {
  let s = ZERO2;
  for (const [key, c] of p) {
    const [i, j] = key.split(",").map(Number);
    let t = c;
    for (let k = 0;k < i; k += 1)
      t = t.multiply(x);
    for (let k = 0;k < j; k += 1)
      t = t.multiply(y);
    s = s.add(t);
  }
  return s;
}
function ievalAt(p, X, Y) {
  let s = ipoint(ZERO2);
  for (const [key, c] of p) {
    const [i, j] = key.split(",").map(Number);
    let t = ipoint(c);
    for (let k = 0;k < i; k += 1)
      t = imul(t, X);
    for (let k = 0;k < j; k += 1)
      t = imul(t, Y);
    s = iadd(s, t);
  }
  return s;
}
function conicAtoms2(tree, params = {}) {
  const list = atoms2(tree);
  if (list.length > 10)
    return null;
  const out = [];
  let curved = false;
  for (const atom of list) {
    const form = rationalForm2(atom.F, ["x", "y"], params);
    if (!form || form.den.size !== 1 || !form.den.has("0,0"))
      return null;
    const poly = new Map([...form.num].map(([k, c]) => [k, c.divide(form.den.get("0,0"))]));
    const deg = totalDegree(poly);
    if (deg > 2)
      return null;
    if (deg === 2)
      curved = true;
    out.push({ atom, poly });
  }
  return curved ? out : null;
}
function conicType2(poly) {
  const c = (i, j) => coefficient(poly, i, j);
  if (totalDegree(poly) < 2)
    return totalDegree(poly) === 1 ? "line" : "none";
  const [a, b, cc, d, e, f] = [c(2, 0), c(1, 1), c(0, 2), c(1, 0), c(0, 1), c(0, 0)];
  const det = Q(4).multiply(a).multiply(cc).multiply(f).add(b.multiply(d).multiply(e)).subtract(a.multiply(e).multiply(e)).subtract(cc.multiply(d).multiply(d)).subtract(f.multiply(b).multiply(b));
  const disc = b.multiply(b).subtract(Q(4).multiply(a).multiply(cc));
  if (isZero(det))
    return sign(disc) > 0 ? "two lines" : sign(disc) < 0 ? "point" : "parallel lines";
  if (sign(disc) > 0)
    return "hyperbola";
  if (isZero(disc))
    return "parabola";
  if (sign(a.add(cc).multiply(det)) > 0)
    return "empty";
  return isZero(b) && a.equals(cc) ? "circle" : "ellipse";
}
function shear(poly, s) {
  const X = new Map([["1,0", ONE2]]);
  if (!isZero(s))
    X.set("0,1", s);
  let out = new Map;
  for (const [key, c] of poly) {
    const [i, j] = key.split(",").map(Number);
    out = addPoly(out, mulPoly(mulPoly(constant(c), powPoly(X, i)), new Map([[`0,${j}`, ONE2]])));
  }
  return out;
}
function curveOf(G) {
  const c = (i, j) => coefficient(G, i, j);
  const deg = totalDegree(G);
  if (deg === 2) {
    const A = c(0, 2);
    if (isZero(A))
      return null;
    const B = trim([c(0, 1).divide(A), c(1, 1).divide(A)]);
    const C = trim([c(0, 0).divide(A), c(1, 0).divide(A), c(2, 0).divide(A)]);
    const D = padd(pmul(B, B), pscale(C, Q(4)), -1);
    if (!D.length)
      return { lin: pscale(B, Q(-1, 2)) };
    return { B, C, D };
  }
  const b = c(0, 1);
  if (isZero(b))
    return null;
  return { lin: trim([c(0, 0).divide(b).negate(), c(1, 0).divide(b).negate()]) };
}
var curveKey = (cv) => cv.lin ? `L|${cv.lin.join(",")}` : `Q|${cv.B.join(",")}|${cv.C.join(",")}`;
function meet(a, b) {
  if (a.lin && b.lin)
    return padd(a.lin, b.lin, -1);
  if (a.lin || b.lin) {
    const [l, q] = a.lin ? [a.lin, b] : [b.lin, a];
    return padd(padd(pmul(l, l), pmul(q.B, l)), q.C);
  }
  const dc = padd(b.C, a.C, -1);
  const db = padd(b.B, a.B, -1);
  return padd(pmul(dc, dc), pmul(db, padd(pmul(a.B, b.C), pmul(b.B, a.C), -1)), -1);
}
function inVariable(p, v) {
  const out = [[], [], []];
  for (const [key, c] of p) {
    const e = key.split(",").map(Number);
    const mine = e[v];
    const other = e[1 - v];
    while (out[mine].length <= other)
      out[mine].push(ZERO2);
    out[mine][other] = c;
  }
  return out.map(trim);
}
function eliminate(p, q, v) {
  const P = inVariable(p, v);
  const R = inVariable(q, v);
  const deg = (c) => c[2].length ? 2 : c[1].length ? 1 : 0;
  let [f, g] = deg(P) <= deg(R) ? [P, R] : [R, P];
  let out;
  if (deg(f) === 0)
    out = f[0];
  else if (deg(g) === 1)
    out = padd(pmul(f[1], g[0]), pmul(f[0], g[1]), -1);
  else if (deg(f) === 1)
    out = padd(padd(pmul(g[2], pmul(f[0], f[0])), pmul(g[1], pmul(f[0], f[1])), -1), pmul(g[0], pmul(f[1], f[1])));
  else {
    const ac = padd(pmul(f[2], g[0]), pmul(g[2], f[0]), -1);
    const ab = padd(pmul(f[2], g[1]), pmul(g[2], f[1]), -1);
    const bc = padd(pmul(f[1], g[0]), pmul(g[1], f[0]), -1);
    out = padd(pmul(ac, ac), pmul(ab, bc), -1);
  }
  return out.length >= 2 ? out : null;
}
var SHEARS = [Q(1, 3), Q(-2, 5), Q(3, 7), Q(-1, 4), Q(5, 9), Q(-4, 7), Q(2, 11), Q(-7, 10)];
function exactConicRegion2(tree, list, vp, options = {}) {
  let last;
  for (const s of SHEARS) {
    try {
      return decompose(tree, list, vp, s, options);
    } catch (e) {
      if (!(e instanceof Ambiguous))
        throw e;
      last = e;
    }
  }
  throw new NotConic2(last?.message ?? "no shear separates the curves");
}
function decompose(tree, list, vp, s, { samples = null } = {}) {
  const frameAtoms = [
    { frame: true, poly: new Map([["0,0", vp.xmin], ["1,0", Q(-1)]]) },
    { frame: true, poly: new Map([["0,0", vp.xmax.negate()], ["1,0", ONE2]]) },
    { frame: true, poly: new Map([["0,0", vp.ymin], ["0,1", Q(-1)]]) },
    { frame: true, poly: new Map([["0,0", vp.ymax.negate()], ["0,1", ONE2]]) }
  ];
  const all = [...list.map((a) => ({ ...a })), ...frameAtoms];
  const curves = [];
  const byKey = new Map;
  for (const a of all) {
    a.G = shear(a.poly, s);
    a.curve = null;
    if (totalDegree(a.G) < 1)
      continue;
    const cv = curveOf(a.G);
    if (!cv)
      throw new Ambiguous("a line of the condition is vertical under this shear");
    const key = curveKey(cv);
    if (!byKey.has(key)) {
      cv.index = curves.length;
      cv.atoms = [];
      cv.user = false;
      byKey.set(key, cv);
      curves.push(cv);
    }
    const curve = byKey.get(key);
    curve.atoms.push(a);
    if (!a.frame)
      curve.user = true;
    a.curve = curve.index;
  }
  for (const cv of curves) {
    const first = cv.atoms.find((a) => !a.frame) ?? cv.atoms[0];
    cv.poly = first.poly;
    cv.text = first.atom?.text ?? "frame";
    if (cv.lin) {
      const L = pfloat(cv.lin);
      cv.y = [L];
    } else {
      const B = pfloat(cv.B);
      const D = pfloat(cv.D);
      cv.y = [(u) => (-B(u) - Math.sqrt(Math.max(0, D(u)))) / 2, (u) => (-B(u) + Math.sqrt(Math.max(0, D(u)))) / 2];
    }
  }
  const signsMap = (signs) => new Map(list.map((a, k) => [a.atom, signs[k]]));
  const userTruth = (signs) => evalFloat(tree, signsMap(signs));
  const inFrame = (signs) => signs.slice(list.length).every((v) => v <= 0);
  const uCorners = [vp.xmin.subtract(s.multiply(vp.ymin)), vp.xmin.subtract(s.multiply(vp.ymax)), vp.xmax.subtract(s.multiply(vp.ymin)), vp.xmax.subtract(s.multiply(vp.ymax))];
  const uMin = fromRational3(uCorners.reduce((a, b) => lt(b, a) ? b : a));
  const uMax = fromRational3(uCorners.reduce((a, b) => lt(a, b) ? b : a));
  const found = [];
  const note = (p, tag) => {
    if (p.length < 2)
      return;
    for (const { value } of roots3(p))
      if (compare3(value, uMin) >= 0 && compare3(value, uMax) <= 0)
        found.push({ value, tag });
  };
  for (const cv of curves)
    if (!cv.lin)
      note(cv.D, `tip:${cv.index}`);
  for (let i = 0;i < curves.length; i += 1) {
    for (let j = i + 1;j < curves.length; j += 1) {
      const p = meet(curves[i], curves[j]);
      if (!p.length)
        throw new NotConic2("two of the curves share a line");
      note(p, `${i},${j}`);
    }
  }
  found.sort((a, b) => compare3(a.value, b.value));
  const crit = [];
  for (const f of found) {
    const prev = crit[crit.length - 1];
    if (prev && compare3(prev.value, f.value) === 0)
      prev.tags.add(f.tag);
    else
      crit.push({ value: f.value, tags: new Set([f.tag]), u: f.value.toNumber() });
  }
  if (crit.length < 2)
    throw new NotConic2("nothing to decompose");
  const enclosureOf = (c, bits) => {
    c.value.refine(bits);
    return [new Rational(c.value.lo[0], c.value.lo[1]), new Rational(c.value.hi[0], c.value.hi[1])];
  };
  for (const c of crit) {
    const values = [];
    for (const cv of curves) {
      if (cv.lin)
        values.push({ k: cv.index, b: 0, at: (U) => ipeval(cv.lin, U) });
      else if (c.tags.has(`tip:${cv.index}`))
        values.push({ k: cv.index, b: "tip", at: (U) => iscale(ipeval(cv.B, U), Q(-1, 2)) });
      else {
        let sg = null;
        for (const bits of BITS) {
          sg = isign(ipeval(cv.D, enclosureOf(c, bits)));
          if (sg !== null && sg !== 0)
            break;
        }
        if (sg === null || sg === 0)
          throw new NotConic2("could not decide a discriminant's sign");
        if (sg < 0)
          continue;
        for (const b of [0, 1]) {
          values.push({
            k: cv.index,
            b,
            at: (U, bits) => {
              const r = isqrtI(ipeval(cv.D, U), bits);
              const half = iscale(b ? r : [r[1].negate(), r[0].negate()], HALF);
              return iadd(iscale(ipeval(cv.B, U), Q(-1, 2)), half);
            }
          });
        }
      }
    }
    for (const v of values) {
      v.cache = new Map;
      v.enc = (bits) => {
        if (!v.cache.has(bits))
          v.cache.set(bits, v.at(enclosureOf(c, bits), bits));
        return v.cache.get(bits);
      };
      v.parent = v;
    }
    const top = (v) => v.parent === v ? v : v.parent = top(v.parent);
    const apart = (a, b, bits) => lt(a.enc(bits)[1], b.enc(bits)[0]) || lt(b.enc(bits)[1], a.enc(bits)[0]);
    for (let i = 0;i < curves.length; i += 1) {
      for (let j = i + 1;j < curves.length; j += 1) {
        if (!c.tags.has(`${i},${j}`))
          continue;
        const vi = values.filter((v) => v.k === i);
        const vj = values.filter((v) => v.k === j);
        if (!vi.length || !vj.length)
          continue;
        let close = null;
        for (const bits of BITS.slice(0, 3)) {
          close = [];
          for (const a of vi)
            for (const b of vj)
              if (!apart(a, b, bits))
                close.push([a, b]);
          if (close.length <= 1)
            break;
        }
        if (close.length !== 1)
          throw new Ambiguous("two crossings share a strip boundary");
        top(close[0][0]).parent = top(close[0][1]);
      }
    }
    const groups = new Map;
    for (const v of values) {
      const t = top(v);
      if (!groups.has(t))
        groups.set(t, []);
      groups.get(t).push(v);
    }
    const order = (a, b) => {
      for (const bits of BITS) {
        if (lt(a.enc(bits)[1], b.enc(bits)[0]))
          return -1;
        if (lt(b.enc(bits)[1], a.enc(bits)[0]))
          return 1;
      }
      throw new NotConic2("could not order two points");
    };
    c.points = [...groups.entries()].map(([rep, members]) => ({ rep, members })).sort((p, q) => order(p.rep, q.rep));
    c.where = new Map;
    c.points.forEach((P, idx) => {
      P.index = idx;
      P.crit = c;
      P.curves = new Set(P.members.map((m) => m.k));
      const e = P.rep.enc(64);
      P.yu = (e[0].toNumber() + e[1].toNumber()) / 2;
      P.x = c.u + s.toNumber() * P.yu;
      P.y = P.yu;
      for (const m of P.members) {
        if (m.b === "tip") {
          c.where.set(`${m.k},0`, idx);
          c.where.set(`${m.k},1`, idx);
        } else
          c.where.set(`${m.k},${m.b}`, idx);
      }
      P.signs = all.map((a) => {
        if (a.curve === null)
          return sign(coefficient(a.G, 0, 0));
        if (P.curves.has(a.curve))
          return 0;
        for (const bits of BITS) {
          const sg = isign(ievalAt(a.G, enclosureOf(c, bits), P.rep.enc(bits)));
          if (sg)
            return sg;
        }
        throw new NotConic2("could not decide a sign at a point");
      });
      P.user = userTruth(P.signs);
      P.inFrame = inFrame(P.signs);
      P.arcs = [];
      P.cells = [];
    });
  }
  const strips = [];
  for (let i = 0;i + 1 < crit.length; i += 1) {
    const a = crit[i];
    const b = crit[i + 1];
    let u0 = null;
    for (let bits = 8;bits <= 8192 && !u0; bits *= 2) {
      const ea = enclosureOf(a, bits);
      const eb = enclosureOf(b, bits);
      if (lt(ea[1], eb[0]))
        u0 = between(ea[1], eb[0]);
    }
    if (!u0)
      throw new NotConic2("could not separate two critical values");
    const vals = [];
    for (const cv of curves) {
      if (cv.lin) {
        const v = peval(cv.lin, u0);
        vals.push({ k: cv.index, b: 0, enc: () => [v, v] });
      } else {
        const D0 = peval(cv.D, u0);
        if (sign(D0) <= 0)
          continue;
        const mid = peval(cv.B, u0).multiply(Q(-1, 2));
        for (const br of [0, 1]) {
          vals.push({
            k: cv.index,
            b: br,
            enc: (bits) => {
              const r = sqrtBounds(D0, bits).map((x) => x.multiply(HALF));
              return br ? [mid.add(r[0]), mid.add(r[1])] : [mid.subtract(r[1]), mid.subtract(r[0])];
            }
          });
        }
      }
    }
    const order = (p, q) => {
      for (const bits of BITS) {
        const ep = p.enc(bits);
        const eq = q.enc(bits);
        if (lt(ep[1], eq[0]))
          return -1;
        if (lt(eq[1], ep[0]))
          return 1;
      }
      throw new NotConic2("could not order two branches");
    };
    vals.sort(order);
    const ys = [];
    for (let j = 0;j <= vals.length; j += 1) {
      if (j === 0)
        ys.push(vals[0].enc(64)[0].subtract(ONE2));
      else if (j === vals.length)
        ys.push(vals[j - 1].enc(64)[1].add(ONE2));
      else {
        let y0 = null;
        for (const bits of BITS) {
          const lo = vals[j - 1].enc(bits)[1];
          const hi = vals[j].enc(bits)[0];
          if (lt(lo, hi)) {
            y0 = between(lo, hi);
            break;
          }
        }
        ys.push(y0);
      }
    }
    const cells = ys.map((y0) => {
      const x0 = u0.add(s.multiply(y0));
      const signs = all.map((a2) => sign(evalAt(a2.poly, x0, y0)));
      return { signs, user: userTruth(signs), frame: inFrame(signs) };
    });
    for (const cell of cells)
      cell.full = cell.user && cell.frame;
    const strip = { i, a, b, vals, cells, arcs: [] };
    for (const v of vals) {
      v.left = a.where.get(`${v.k},${v.b}`);
      v.right = b.where.get(`${v.k},${v.b}`);
      if (v.left === undefined || v.right === undefined)
        throw new NotConic2("a branch has no end point");
    }
    for (let j = 0;j < cells.length; j += 1) {
      const loL = j > 0 ? vals[j - 1].left : -1;
      const hiL = j < vals.length ? vals[j].left : Infinity;
      const loR = j > 0 ? vals[j - 1].right : -1;
      const hiR = j < vals.length ? vals[j].right : Infinity;
      for (const P of a.points)
        if (P.index >= loL && P.index <= hiL)
          P.cells.push(cells[j]);
      for (const P of b.points)
        if (P.index >= loR && P.index <= hiR)
          P.cells.push(cells[j]);
    }
    vals.forEach((v, j) => {
      const cv = curves[v.k];
      if (!cv.user)
        return;
      const below = cells[j];
      const above = cells[j + 1];
      const on = below.signs.map((sg, k) => all[k].curve === v.k ? 0 : sg);
      if (!inFrame(on))
        return;
      const onTruth = userTruth(on);
      let role = null;
      if (below.user !== above.user)
        role = "boundary";
      else if (below.user && !onTruth)
        role = "cut";
      else if (!below.user && onTruth)
        role = "curve";
      if (!role)
        return;
      const arc = { k: v.k, role, strict: !onTruth, on: onTruth, strip, j, from: a.points[v.left], to: b.points[v.right] };
      strip.arcs.push(arc);
      arc.from.arcs.push(arc);
      arc.to.arcs.push(arc);
    });
    strips.push(strip);
  }
  const sf = s.toNumber();
  const dx = vp.f.dx;
  const sampleStrip = (strip) => {
    if (strip.us)
      return strip.us;
    const w = strip.b.u - strip.a.u;
    const n = samples ?? Math.max(8, Math.min(96, Math.ceil(w / dx / 3)));
    strip.us = Array.from({ length: n + 1 }, (_, k) => strip.a.u + w * (1 - Math.cos(Math.PI * k / n)) / 2);
    return strip.us;
  };
  const trace = (strip, v) => {
    const us = sampleStrip(strip);
    const f = curves[v.k].y[v.b];
    const pts = [];
    us.forEach((u, k) => {
      const y = k === 0 ? strip.a.points[v.left].yu : k === us.length - 1 ? strip.b.points[v.right].yu : f(u);
      pts.push(u + sf * y, y);
    });
    return pts;
  };
  const fill = [];
  let area = 0;
  for (const strip of strips) {
    const { vals, cells } = strip;
    for (let j = 1;j < cells.length - 1; j += 1) {
      if (!cells[j].full)
        continue;
      let top = j;
      while (top + 1 < cells.length - 1 && cells[top + 1].full)
        top += 1;
      const lower = trace(strip, vals[j - 1]);
      const upper = trace(strip, vals[top]);
      const poly = lower.slice();
      for (let k = upper.length - 2;k >= 0; k -= 2)
        poly.push(upper[k], upper[k + 1]);
      fill.push(Float64Array.from(poly));
      const fl = curves[vals[j - 1].k].y[vals[j - 1].b];
      const fu = curves[vals[top].k].y[vals[top].b];
      const w = strip.b.u - strip.a.u;
      const N = 512;
      let sum = 0;
      for (let k = 0;k <= N; k += 1) {
        const t = Math.PI * k / N;
        const u = strip.a.u + w * (1 - Math.cos(t)) / 2;
        const g = (fu(u) - fl(u)) * Math.sin(t);
        sum += g * (k === 0 || k === N ? 1 : k % 2 ? 4 : 2);
      }
      area += sum * Math.PI * w / (2 * 3 * N);
      j = top;
    }
  }
  const corners = [];
  const points = [];
  const special = new Set;
  for (const c of crit) {
    for (const P of c.points) {
      if (!P.inFrame)
        continue;
      const A = P.arcs;
      const through = [...new Set(A.map((arc) => arc.k))];
      const onFrameLine = [...P.curves].some((k) => curves[k].atoms.some((a2) => a2.frame));
      if (!A.length) {
        const inside = P.cells.filter((cell) => cell.frame);
        if (P.user && inside.every((cell) => !cell.user))
          points.push(mark(P, "isolated"));
        else if (!P.user && inside.length && inside.every((cell) => cell.user))
          points.push(mark(P, "puncture"));
        continue;
      }
      const smooth = A.length === 2 && through.length === 1 && A[0].role === A[1].role && A[0].strict === A[1].strict && A[0] !== A[1];
      if (smooth && P.user === A[0].on)
        continue;
      if (through.length >= 2) {
        special.add(P);
        corners.push({ ...mark(P), between: through.map((k) => curves[k].text) });
      } else if (smooth || !(onFrameLine && A.length === 1)) {
        special.add(P);
        points.push({ ...mark(P, !smooth ? "node" : P.user ? "included" : "excluded"), on: curves[through[0]].text });
      }
    }
  }
  function mark(P, kind) {
    const out = { x: P.x, y: P.y, included: P.user, ...exactPoint(P) };
    if (kind)
      out.kind = kind;
    return out;
  }
  function exactPoint(P) {
    try {
      const c = P.crit;
      const ks = [...P.curves];
      let X = null;
      let Y = null;
      const tip = P.members.find((m) => m.b === "tip");
      const line = P.members.find((m) => curves[m.k].lin);
      if (line || tip) {
        const p = line ? curves[line.k].lin : pscale(curves[tip.k].B, Q(-1, 2));
        const at = (poly) => poly.reduceRight((acc, co) => add4(mul4(acc, c.value), fromRational3(pair(co))), fromRational3(0n));
        Y = at(p);
        X = at(padd([ZERO2, ONE2], pscale(p, s)));
      } else if (ks.length >= 2) {
        const pick = (v, enc) => {
          const p = eliminate(curves[ks[0]].poly, curves[ks[1]].poly, v);
          if (!p)
            return null;
          const inside = roots3(p).map((r) => r.value).filter((r) => {
            r.refine(160);
            const lo = new Rational(r.lo[0], r.lo[1]);
            const hi = new Rational(r.hi[0], r.hi[1]);
            return !lt(hi, enc[0]) && !lt(enc[1], lo);
          });
          return inside.length === 1 ? inside[0] : null;
        };
        const U = enclosureOf(c, 128);
        const Yi = P.rep.enc(256);
        Y = pick(0, Yi);
        X = pick(1, iadd(U, iscale(Yi, s)));
      }
      if (!X || !Y)
        return {};
      const fx = form(X);
      const fy = form(Y);
      return { exact: { x: fx, y: fy }, text: `(${fx.text}, ${fy.text})`, tex: `\\left(${fx.tex},\\ ${fy.tex}\\right)` };
    } catch (e) {
      if (e instanceof NotConic2 || e instanceof Ambiguous)
        throw e;
      return {};
    }
  }
  let chains = [];
  for (const strip of strips) {
    for (const arc of strip.arcs)
      chains.push({ k: arc.k, role: arc.role, strict: arc.strict, pts: trace(strip, strip.vals[arc.j]), from: arc.from, to: arc.to });
  }
  const reverse = (ch) => {
    const pts = [];
    for (let k = ch.pts.length - 2;k >= 0; k -= 2)
      pts.push(ch.pts[k], ch.pts[k + 1]);
    return { ...ch, pts, from: ch.to, to: ch.from };
  };
  for (let merged = true;merged; ) {
    merged = false;
    outer:
      for (let i = 0;i < chains.length; i += 1) {
        for (let j = i + 1;j < chains.length; j += 1) {
          const a = chains[i];
          let b = chains[j];
          if (a.k !== b.k || a.role !== b.role || a.strict !== b.strict)
            continue;
          let joined = null;
          const ok = (P) => !special.has(P) && P.inFrame && P.arcs.length === 2;
          if (a.to === b.from && ok(a.to))
            joined = [a, b];
          else if (a.to === b.to && ok(a.to))
            joined = [a, reverse(b)];
          else if (a.from === b.to && ok(a.from))
            joined = [b, a];
          else if (a.from === b.from && ok(a.from))
            joined = [reverse(b), a];
          if (!joined)
            continue;
          const [p, q] = joined;
          chains[i] = { ...p, pts: [...p.pts, ...q.pts.slice(2)], to: q.to };
          chains.splice(j, 1);
          merged = true;
          break outer;
        }
      }
  }
  const user = curves.filter((cv) => cv.user);
  const arcs = chains.map((ch) => ({
    curve: user.indexOf(curves[ch.k]),
    text: curves[ch.k].text,
    role: ch.role,
    strict: ch.strict,
    closed: ch.from === ch.to,
    from: [ch.from.x, ch.from.y],
    to: [ch.to.x, ch.to.y],
    points: Float64Array.from(ch.pts)
  }));
  return {
    kind: "conics",
    viewport: vp,
    curves: user.map((cv) => ({ text: cv.text, type: conicType2(cv.poly) })),
    fill,
    arcs,
    corners,
    points,
    area,
    complete: true
  };
}
var fracTeX2 = (q) => q.denominator === 1n ? `${q.numerator}` : `${q.numerator < 0n ? "-" : ""}\\frac{${q.numerator < 0n ? -q.numerator : q.numerator}}{${q.denominator}}`;
function form(a) {
  if (a.rational) {
    const q = new Rational(a.rational[0], a.rational[1]);
    return { value: q, text: q.toString().replace("-", "−"), tex: fracTeX2(q), closedForm: true };
  }
  return describeNumber(a);
}

// ../shelf/graphics/src/region.js
var asViewport2 = (vp) => vp && vp.dx ? vp : viewport2(vp);
var asTree = (c) => typeof c === "string" ? parseCondition2(c) : c;
function nodeGrid(fn, p, vp, step) {
  const nx = Math.ceil(vp.width / step);
  const ny = Math.ceil(vp.height / step);
  const vals = new Float64Array((nx + 1) * (ny + 1));
  for (let j = 0;j <= ny; j++) {
    const y = vp.f.ymax - Math.min(j * step, vp.height) * vp.f.dy;
    for (let i = 0;i <= nx; i++) {
      const x = vp.f.xmin + Math.min(i * step, vp.width) * vp.f.dx;
      vals[j * (nx + 1) + i] = fn(x, { ...p, y });
    }
  }
  return { nx, ny, vals };
}
function marching({ nx, ny, vals }, step, vp, keep) {
  const pts = [];
  const at = (i, j) => vals[j * (nx + 1) + i];
  const px = (i) => Math.min(i * step, vp.width);
  const py = (j) => Math.min(j * step, vp.height);
  for (let j = 0;j < ny; j++) {
    for (let i = 0;i < nx; i++) {
      if (keep && !keep(i, j))
        continue;
      const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      if (!c.every(Number.isFinite))
        continue;
      const corners = [[px(i), py(j)], [px(i + 1), py(j)], [px(i + 1), py(j + 1)], [px(i), py(j + 1)]];
      const cross = [];
      for (let e = 0;e < 4; e++) {
        const a = c[e];
        const b = c[(e + 1) % 4];
        if (a < 0 !== b < 0) {
          const t = a / (a - b);
          const [x0, y0] = corners[e];
          const [x1, y1] = corners[(e + 1) % 4];
          cross.push([x0 + t * (x1 - x0), y0 + t * (y1 - y0)]);
        }
      }
      if (cross.length === 2)
        pts.push(cross[0][0], cross[0][1], cross[1][0], cross[1][1], NaN, NaN);
      else if (cross.length === 4) {
        const mid = (c[0] + c[1] + c[2] + c[3]) / 4;
        const [a, b, d, e] = cross;
        if (mid < 0 === c[0] < 0)
          pts.push(a[0], a[1], e[0], e[1], NaN, NaN, b[0], b[1], d[0], d[1], NaN, NaN);
        else
          pts.push(a[0], a[1], b[0], b[1], NaN, NaN, d[0], d[1], e[0], e[1], NaN, NaN);
      }
    }
  }
  return { kind: "polyline", points: Float64Array.from(pts), asymptotes: [] };
}
function sketchImplicit2(F, params, vp, { step = 2 } = {}) {
  vp = asViewport2(vp);
  const tree = asTree(F);
  const eq = atoms2(tree)[0];
  const fn = compileFloat2(eq.F, "x");
  const p = paramsToFloat(paramsToRational(params));
  return marching(nodeGrid(fn, p, vp, step), step, vp);
}
function sketchRegion2(cond, params, vp, { step = 3 } = {}) {
  vp = asViewport2(vp);
  const tree = asTree(cond);
  const list = atoms2(tree);
  const p = paramsToFloat(paramsToRational(params));
  const fns = list.map((a) => compileFloat2(a.F, "x"));
  const nx = Math.ceil(vp.width / step);
  const ny = Math.ceil(vp.height / step);
  const truth = new Uint8Array(nx * ny);
  const values = new Map;
  const fill = [];
  for (let j = 0;j < ny; j++) {
    const y = vp.f.ymax - Math.min((j + 0.5) * step, vp.height) * vp.f.dy;
    let run = -1;
    for (let i = 0;i <= nx; i++) {
      let t = false;
      if (i < nx) {
        const x = vp.f.xmin + Math.min((i + 0.5) * step, vp.width) * vp.f.dx;
        list.forEach((a, k) => values.set(a, fns[k](x, { ...p, y })));
        t = evalFloat(tree, values);
        truth[j * nx + i] = t ? 1 : 0;
      }
      if (t && run < 0)
        run = i;
      if (!t && run >= 0) {
        fill.push(run * step, j * step, Math.min((i - run) * step, vp.width - run * step), Math.min(step, vp.height - j * step));
        run = -1;
      }
    }
  }
  const T = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny ? truth[j * nx + i] : 0;
  const keep = (i, j) => {
    const s = T(i, j) + T(i - 1, j) + T(i, j - 1) + T(i - 1, j - 1);
    return s > 0 && s < 4;
  };
  const edges = [];
  for (const [k, a] of list.entries()) {
    if (a.rel === "!=")
      continue;
    const seg = marching(nodeGrid(fns[k], p, vp, step), step, vp, keep);
    edges.push({ strict: a.rel === "<", points: seg.points });
  }
  return { kind: "region-sketch", width: vp.width, height: vp.height, fill, edges };
}
function linearPieces2(cond, params = {}) {
  const tree = asTree(cond);
  const all = atoms2(tree);
  const forms = new Map;
  for (const a of all) {
    const f = linearForm2(a.F, params);
    if (!f)
      return null;
    forms.set(a.F, f);
  }
  const terms = dnf3(tree);
  const pieces = [];
  for (const term of terms) {
    let variants = [[]];
    for (const a of term) {
      const f = linearForm2(a.F, params) ?? forms.get(a.F);
      const h = { a: surd2(f.a), b: surd2(f.b), c: surd2(f.c), rel: a.rel, atom: a };
      if (a.rel === "!=") {
        const neg = { a: h.a.negate(), b: h.b.negate(), c: h.c.negate(), rel: "<", atom: a };
        variants = variants.flatMap((v) => [[...v, { ...h, rel: "<" }], [...v, neg]]);
      } else
        variants = variants.map((v) => [...v, h]);
    }
    pieces.push(...variants);
  }
  return pieces;
}
var valueAt2 = (h, P) => h.a.multiply(P.x).add(h.b.multiply(P.y)).add(h.c);
function crossing(h, P, Q) {
  const fp = valueAt2(h, P);
  const fq = valueAt2(h, Q);
  const t = fp.divide(fp.subtract(fq));
  return new Point2(P.x.add(Q.x.subtract(P.x).multiply(t)), P.y.add(Q.y.subtract(P.y).multiply(t)));
}
function clip(poly, h) {
  if (h.a.isZero && h.b.isZero) {
    const s = h.c.sign();
    const ok = h.rel === "<" ? s < 0 : h.rel === "=" ? s === 0 : s <= 0;
    return ok ? poly : [];
  }
  const out = [];
  const push = (P, label) => {
    if (out.length && out[out.length - 1].P.equals(P))
      out[out.length - 1].label = label;
    else
      out.push({ P, label });
  };
  const n = poly.length;
  for (let k = 0;k < n; k++) {
    const { P, label } = poly[k];
    const Q = poly[(k + 1) % n].P;
    const sp = valueAt2(h, P).sign();
    const sq = valueAt2(h, Q).sign();
    if (sp <= 0) {
      if (sq <= 0)
        push(P, label);
      else {
        push(P, label);
        push(sp === 0 ? P : crossing(h, P, Q), h);
      }
    } else if (sq <= 0) {
      push(sq === 0 ? Q : crossing(h, P, Q), label);
    }
  }
  if (out.length > 1 && out[0].P.equals(out[out.length - 1].P)) {
    out.pop();
  }
  return out.length >= 3 ? out : [];
}
function segmentInside(P, Q, hs) {
  let t0 = surd2(0);
  let t1 = surd2(1);
  for (const h of hs) {
    const f0 = valueAt2(h, P);
    const f1 = valueAt2(h, Q);
    const df = f1.subtract(f0);
    if (df.isZero) {
      if (f0.sign() > 0)
        return null;
      continue;
    }
    const t = f0.negate().divide(df);
    if (df.sign() > 0) {
      if (t.compareTo(t1) < 0)
        t1 = t;
    } else if (t.compareTo(t0) > 0)
      t0 = t;
    if (t0.compareTo(t1) > 0)
      return null;
  }
  return [t0, t1];
}
var lerp = (P, Q, t) => new Point2(P.x.add(Q.x.subtract(P.x).multiply(t)), P.y.add(Q.y.subtract(P.y).multiply(t)));
function exactLinearRegion2(pieces, vp) {
  vp = asViewport2(vp);
  const X0 = surd2(vp.xmin);
  const X1 = surd2(vp.xmax);
  const Y0 = surd2(vp.ymin);
  const Y1 = surd2(vp.ymax);
  const FRAME = "frame";
  const frameH = [
    { a: surd2(-1), b: surd2(0), c: X0, rel: "<=" },
    { a: surd2(1), b: surd2(0), c: X1.negate(), rel: "<=" },
    { a: surd2(0), b: surd2(-1), c: Y0, rel: "<=" },
    { a: surd2(0), b: surd2(1), c: Y1.negate(), rel: "<=" }
  ];
  const rect = [
    { P: new Point2(X0, Y0), label: FRAME },
    { P: new Point2(X1, Y0), label: FRAME },
    { P: new Point2(X1, Y1), label: FRAME },
    { P: new Point2(X0, Y1), label: FRAME }
  ];
  const polys = [];
  const lines = [];
  for (const hs of pieces) {
    const eqs = hs.filter((h) => h.rel === "=");
    const ineq = hs.filter((h) => h.rel !== "=");
    if (eqs.length) {
      const e = eqs[0];
      const others = [...frameH, ...ineq, ...eqs.slice(1).flatMap((h) => [{ ...h, rel: "<=" }, { a: h.a.negate(), b: h.b.negate(), c: h.c.negate(), rel: "<=" }])];
      if (e.a.isZero && e.b.isZero)
        continue;
      const big = X1.subtract(X0).abs().add(Y1.subtract(Y0).abs()).multiply(surd2(4));
      const n2 = e.a.square().add(e.b.square());
      const foot = new Point2(e.a.multiply(e.c.negate()).divide(n2), e.b.multiply(e.c.negate()).divide(n2));
      const cx = X0.add(X1).divide(surd2(2));
      const cy = Y0.add(Y1).divide(surd2(2));
      const dir = [e.b.negate(), e.a];
      const s = cx.subtract(foot.x).multiply(dir[0]).add(cy.subtract(foot.y).multiply(dir[1])).divide(n2);
      const C = new Point2(foot.x.add(dir[0].multiply(s)), foot.y.add(dir[1].multiply(s)));
      const scale = big.divide(dir[0].abs().add(dir[1].abs()));
      const P = new Point2(C.x.subtract(dir[0].multiply(scale)), C.y.subtract(dir[1].multiply(scale)));
      const Q = new Point2(C.x.add(dir[0].multiply(scale)), C.y.add(dir[1].multiply(scale)));
      const r = segmentInside(P, Q, others);
      if (r) {
        const A = lerp(P, Q, r[0]);
        const B = lerp(P, Q, r[1]);
        lines.push(A.equals(B) ? { point: A, atom: e.atom } : { segment: segment2(A, B), atom: e.atom });
      }
      continue;
    }
    let poly = rect;
    for (const h of ineq) {
      poly = clip(poly, h);
      if (!poly.length)
        break;
    }
    if (poly.length)
      polys.push({ poly, hs: ineq });
  }
  const boundary = [];
  for (const [k, { poly }] of polys.entries()) {
    for (let e = 0;e < poly.length; e++) {
      const { P, label } = poly[e];
      if (label === FRAME)
        continue;
      const Q = poly[(e + 1) % poly.length].P;
      let free = [[surd2(0), surd2(1)]];
      for (const [m, other] of polys.entries()) {
        if (m === k)
          continue;
        const r = segmentInside(P, Q, [...frameH, ...other.hs]);
        if (!r || r[0].compareTo(r[1]) >= 0)
          continue;
        const same = other.hs.map((h) => parallelSame(h, label)).find(Boolean);
        if (same && same.dir > 0)
          continue;
        free = subtract(free, r);
        if (!free.length)
          break;
      }
      for (const [t0, t1] of free) {
        if (t0.compareTo(t1) >= 0)
          continue;
        boundary.push({ from: lerp(P, Q, t0), to: lerp(P, Q, t1), strict: label.rel === "<", text: label.atom.text });
      }
    }
  }
  const corners = [];
  const ends = boundary.flatMap((b) => [{ P: b.from, b }, { P: b.to, b }]);
  for (const { P, b } of ends) {
    if (corners.some((c) => c.point.equals(P)))
      continue;
    const other = ends.find((e) => e.b !== b && e.b.text !== b.text && e.P.equals(P));
    if (!other)
      continue;
    const included = pieces.some((hs) => hs.every((h) => holds(h, P)));
    corners.push({ point: P, included, between: [b.text, other.b.text] });
  }
  return {
    kind: "polygons",
    viewport: vp,
    pieces: polys.map(({ poly }) => ({ vertices: poly.map((v) => v.P), area: shoelace(poly.map((v) => v.P)) })),
    boundary,
    corners,
    lines,
    complete: true
  };
}
function holds(h, P) {
  const s = valueAt2(h, P).sign();
  return h.rel === "<" ? s < 0 : h.rel === "=" ? s === 0 : s <= 0;
}
function parallelSame(h, g) {
  const cross = h.a.multiply(g.b).subtract(h.b.multiply(g.a));
  if (!cross.isZero)
    return null;
  const lam = !g.a.isZero ? h.a.divide(g.a) : h.b.divide(g.b);
  if (!h.c.equals(g.c.multiply(lam)))
    return null;
  return { dir: lam.sign() };
}
function subtract(intervals, [a, b]) {
  const out = [];
  for (const [s, t] of intervals) {
    if (b.compareTo(s) <= 0 || a.compareTo(t) >= 0) {
      out.push([s, t]);
      continue;
    }
    if (a.compareTo(s) > 0)
      out.push([s, a]);
    if (b.compareTo(t) < 0)
      out.push([b, t]);
  }
  return out;
}
function shoelace(v) {
  let s = surd2(0);
  for (let i = 0;i < v.length; i++) {
    const P = v[i];
    const Q = v[(i + 1) % v.length];
    s = s.add(P.x.multiply(Q.y).subtract(Q.x.multiply(P.y)));
  }
  return s.divide(surd2(2)).abs();
}
function region2(cond, params = {}, vp, options = {}) {
  const tree = asTree(cond);
  const view = asViewport2(vp);
  const pieces = options.method === "pixels" ? null : linearPieces2(tree, params);
  const conics = options.method === "pixels" || pieces ? null : conicAtoms2(tree, params);
  return new Refinement2(() => ({ value: sketchRegion2(tree, params, view, options), trust: "rough" }), function* () {
    if (pieces) {
      yield { done: 0, of: 1, step: "polygons" };
      return { value: exactLinearRegion2(pieces, view), via: "exact-polygons" };
    }
    if (conics) {
      yield { done: 0, of: 1, step: "conics" };
      try {
        return { value: exactConicRegion2(tree, conics, view, options), via: "exact-conics" };
      } catch (e) {
        if (!(e instanceof NotConic2))
          throw e;
      }
    }
    const frame = yield* classify3(tree, params, view, options);
    return { value: frame, via: "interval-boxes" };
  });
}
function implicit2(F, params = {}, vp, options = {}) {
  const tree = asTree(F);
  const list = atoms2(tree);
  if (list.length !== 1 || list[0].rel !== "=" || tree.op !== "cmp")
    throw new SyntaxError("implicit() takes one equation, such as x^2 + y^2 = 4");
  const view = asViewport2(vp);
  return new Refinement2(() => ({ value: sketchImplicit2(tree, params, view, options), trust: "rough" }), function* () {
    const frame = yield* classify3(tree, params, view, { subpixel: 2, ...options });
    const cells = { kind: "cells", width: view.width, height: view.height, columns: frame.boundary, tight: true, complete: true, asymptotes: [], holes: [], boxes: frame.boxes };
    cells.sure = sureCells(list[0].F, params, view, frame.boundary, options);
    return { value: cells, via: "interval-boxes" };
  });
}
function sureCells(F, params, vp, columns, { extraBits = 12 } = {}) {
  const ctx = context(precisionFor2(vp, extraBits));
  const enclose = compileInterval2(F, "x");
  const base = paramsToIntervals2(ctx, paramsToRational(params));
  const sure = Array.from({ length: vp.width }, () => []);
  const cache = new Map;
  const signAt = (i, j) => {
    const key = i * 100003 + j;
    if (cache.has(key))
      return cache.get(key);
    const X = colsInterval(ctx, vp, i, i);
    const Y = rowsInterval(ctx, vp, j, j);
    let s = 0;
    resetClipped();
    try {
      const r = enclose(ctx, X, { ...base, y: Y });
      if (r && !wasClipped())
        s = r.lo > 0n ? 1 : r.hi < 0n ? -1 : 0;
    } catch {
      s = 0;
    }
    cache.set(key, s);
    return s;
  };
  let count = 0;
  for (let i = 0;i < columns.length; i++) {
    const spans = columns[i];
    for (let k = 0;k < spans.length; k += 2) {
      for (let j = spans[k];j <= spans[k + 1]; j++) {
        resetClipped();
        let ok = false;
        try {
          const r = enclose(ctx, colsInterval(ctx, vp, i, i + 1), { ...base, y: rowsInterval(ctx, vp, j, j + 1) });
          ok = !!r && !wasClipped();
        } catch {
          ok = false;
        }
        if (!ok)
          continue;
        const s = [signAt(i, j), signAt(i + 1, j), signAt(i + 1, j + 1), signAt(i, j + 1)];
        if (s.includes(1) && s.includes(-1)) {
          sure[i].push(j);
          count++;
        }
      }
    }
  }
  sure.count = count;
  return sure;
}

export { simplestBetween2, zerosGenerator2, findZeros2, zeros2, floatZeros2, rationalForm2, radicalTeX2, withAlgebraicForms2, featureLabels2, denominators2, findEndpoints2, domainArguments2, endpointsGenerator2, polesGenerator2, extremaGenerator2, inflectionsGenerator2, findPoles2, findHoles2, findExtrema2, findInflections2, intersectionsGenerator2, findIntersections2, intersections2, floatFeatures2, featuresGenerator2, features2, sampleFloat2, certifyGraph2, graph2, parseCondition2, atoms2, negationFree2, dnf3, classify3, NotConic2, conicAtoms2, conicType2, exactConicRegion2, sketchImplicit2, sketchRegion2, linearPieces2, exactLinearRegion2, region2, implicit2 };

//# debugId=EF65382A7A8A3BB164756E2164756E21
//# sourceMappingURL=chunk-6kwdvxp1.js.map
