import {
  __export,
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  exactOf2,
  nearestDouble2,
  floatParts2,
  floatOp2,
  roundoff2,
  bisection2,
  newton2,
  gradientDescent2,
  secant2,
  fixedPoint2,
  interpolate2,
  equallySpaced2,
  chebyshevNodes2,
  spline2,
  leastSquares3,
  differences2,
  richardson2,
  quadratureRule2,
  darboux2,
  romberg2,
  legendre2,
  gaussLegendre2,
  gaussRule2,
  odeMethod2,
  stepSizeStudy2,
  stability2
} from "./chunk-cgz8d1mx.js";
import {
  Curve2,
  curve2,
  Metric2,
  metric2,
  Surface2,
  surface3,
  firstOrder2,
  exactEquation2,
  linearODE2,
  laplace2,
  inverseLaplace2,
  laplaceSolve2,
  linearSystem2,
  PlanarSystem2,
  planarSystem2,
  seriesSolution2
} from "./chunk-4saseq3h.js";
import {
  partialFractions2,
  antiderivative2
} from "./chunk-zbx4p0p8.js";
import {
  tidy2
} from "./chunk-e064wt9f.js";
import {
  AnalyticError2,
  refuse5,
  ZERO3,
  ONE3,
  TWO3,
  HALF2,
  toQ3,
  lt,
  le,
  gt,
  ge,
  isZero2,
  factorial3,
  Iv,
  trim,
  add3,
  sub3,
  scale,
  exp3,
  sin3,
  cos3,
  log3,
  atan3,
  sqrt5,
  reciprocal2,
  log1p2,
  tan3,
  sinh3,
  cosh3,
  tanh3,
  asin3,
  erf2,
  acos3,
  power2,
  cbrt2,
  DEFAULTS2,
  DomainClass2,
  Domain2,
  TaylorModel2,
  TM2,
  series2,
  bernoulli3,
  enclose2,
  constants2,
  num2,
  v2,
  op2,
  call2,
  toRational2,
  FUNCTIONS2,
  CONSTANTS2,
  parse3,
  toAst3,
  freeVariables2,
  constantRational,
  format2,
  erfFloat2,
  compileFloat3,
  floatEnv,
  modelOf2,
  simplify3,
  derivative2,
  encloseAst2,
  deg,
  mul3,
  divmod,
  gcd6,
  rationalFunction,
  simplestBetween3,
  zeros4,
  poles2,
  extrema2,
  inflections2,
  Region2,
  where2,
  parsePiecewiseText2,
  PiecewiseFunction2,
  piecewise2,
  jet2,
  ScalarField2,
  field2,
  divergence2,
  curl2,
  jacobian3,
  lineIntegral2,
  surfaceIntegral2,
  quad1,
  signE,
  addE,
  decreasing,
  envAt,
  spread,
  upperEnv,
  positiveShape,
  rayContext,
  nodeAt,
  tailUpper,
  tailOf,
  evalParams,
  AnalyticFunction2,
  fn2,
  gaussLegendre3,
  ODESolution2,
  solve3,
  ode2,
  bitsForDigits2,
  createScope2
} from "./chunk-jd3f32ev.js";
import {
  Refinement2,
  live2
} from "./chunk-gbd06bxx.js";

// ../shelf/analytic/src/pde.js
var exports_pde = {};
__export(exports_pde, {
  classify: () => classifyPDE,
  classifyPDE: () => classifyPDE,
  heat: () => heat,
  laplaceDisc: () => laplaceDisc,
  laplaceRectangle: () => laplaceRectangle,
  sturmLiouville: () => sturmLiouville,
  transport: () => transport,
  wave: () => wave
});

// ../shelf/analytic/src/fourier.js
var q = (x) => typeof x === "string" ? toRational2(x) : typeof x === "number" && !Number.isInteger(x) ? toRational2(x) : toQ3(x);
var PI = { type: "const", name: "pi" };
var tenTo = (d) => new Rational(1n, 10n ** BigInt(d));
var KINDS = new Set(["full", "sine", "cosine"]);
function stretches(f, A, B) {
  if (!(f instanceof PiecewiseFunction2))
    return [{ lo: A, hi: B, f }];
  return f.segments(A, B).filter((s) => !s.at && lt(s.lo, s.hi)).map((s) => {
    if (!s.f)
      refuse5("undefined", `no piece is defined on (${s.lo}, ${s.hi})`);
    return { lo: s.lo, hi: s.hi, f: s.f };
  });
}
var envOf = (f) => {
  const env = {};
  for (const [k, val] of Object.entries(evalParams(f.params)))
    env[k] = Iv.from(val);
  return env;
};
function angle(kind, n, name, A, L) {
  const x = v2(name);
  if (kind === "full")
    return op2("/", op2("*", op2("*", num2(2 * n), PI), x), num2(L));
  return op2("/", op2("*", op2("*", num2(n), PI), op2("-", x, num2(A))), num2(L));
}

class FourierSeries {
  #f;
  #energy = null;
  constructor(f, A, B, kind, a, b, digits) {
    this.#f = f;
    this.interval = [A, B];
    this.length = B.subtract(A);
    this.period = kind === "full" ? this.length : this.length.multiply(TWO3);
    this.kind = kind;
    this.variable = f.variable;
    this.digits = digits;
    this.a = a;
    this.b = b;
    this.terms = a.length - 1;
    Object.freeze(this);
  }
  coefficient(n) {
    if (!Number.isInteger(n) || n < 0 || n > this.terms)
      refuse5("bad-order", `this series was computed for n up to ${this.terms}`);
    return { a: this.a[n], b: this.b[n] };
  }
  amplitude(n, bits = 96) {
    const { a, b } = this.coefficient(n);
    const s = Iv.from(a).mul(Iv.from(a)).add(Iv.from(b).mul(Iv.from(b)));
    return encloseAst2(call2("sqrt", v2("u")), { u: new Iv(lt(s.lo, ZERO3) ? ZERO3 : s.lo, s.hi) }, bits).toRationalInterval();
  }
  #count(N) {
    const n = N ?? this.terms;
    if (!Number.isInteger(n) || n < 0 || n > this.terms)
      refuse5("bad-order", `this series was computed for n up to ${this.terms}`);
    return n;
  }
  partial(N) {
    const n = this.#count(N);
    const [A] = this.interval;
    const mid = (iv) => {
      const m = iv.low.add(iv.high).divide(TWO3);
      if (iv.low.numerator <= 0n && iv.high.numerator >= 0n && le(iv.high.subtract(iv.low), tenTo(Math.max(4, this.digits - 2))))
        return null;
      return m.denominator <= 1000000n ? m : toRational2(m.toNumber().toPrecision(15));
    };
    let ast = null;
    const add = (t) => {
      ast = ast ? op2("+", ast, t) : t;
    };
    const a0 = mid(this.a[0]);
    if (a0)
      add(num2(a0.divide(TWO3)));
    for (let k = 1;k <= n; k++) {
      const th = angle(this.kind, k, this.variable, A, this.length);
      const ak = mid(this.a[k]);
      const bk = mid(this.b[k]);
      if (ak)
        add(op2("*", num2(ak), call2("cos", th)));
      if (bk)
        add(op2("*", num2(bk), call2("sin", th)));
    }
    return new AnalyticFunction2(simplify3(ast ?? num2(0)), { variable: this.variable });
  }
  value(x, N, bits = 96) {
    const n = this.#count(N);
    const [A] = this.interval;
    const env = { [this.variable]: Iv.point(q(x)) };
    let s = Iv.from(this.a[0]).scale(new Rational(1n, 2n));
    for (let k = 1;k <= n; k++) {
      const th = angle(this.kind, k, this.variable, A, this.length);
      s = s.add(Iv.from(this.a[k]).mul(encloseAst2(call2("cos", th), env, bits))).add(Iv.from(this.b[k]).mul(encloseAst2(call2("sin", th), env, bits)));
    }
    return s.roundOut(bits).toRationalInterval();
  }
  meanSquare() {
    if (this.#energy)
      return this.#energy;
    const [A, B] = this.interval;
    let total = Iv.point(ZERO3);
    const parts = stretches(this.#f, A, B);
    for (const s of parts) {
      const part = quad1(op2("^", s.f.ast, num2(2)), s.f.variable, envOf(s.f), s.lo, s.hi, { tol: tenTo(this.digits).divide(new Rational(BigInt(parts.length))), bits: bitsForDigits2(this.digits) + 40 });
      total = total.add(part.iv);
    }
    return this.#energy = total.scale(this.length.reciprocal()).toRationalInterval();
  }
  meanSquareError(N) {
    const n = this.#count(N);
    const sq = (iv) => {
      const x = Iv.from(iv);
      return x.mul(x);
    };
    let used = sq(this.a[0]).scale(new Rational(1n, 4n));
    for (let k = 1;k <= n; k++)
      used = used.add(sq(this.a[k]).add(sq(this.b[k])).scale(new Rational(1n, 2n)));
    const rest = Iv.from(this.meanSquare()).sub(used);
    return new Iv(lt(rest.lo, ZERO3) ? ZERO3 : rest.lo, lt(rest.hi, ZERO3) ? ZERO3 : rest.hi).toRationalInterval();
  }
  toString(N, places = 6) {
    const n = this.#count(N);
    const [A] = this.interval;
    const x = A.numerator === 0n || this.kind === "full" ? this.variable : `(${this.variable} - ${A})`;
    const w = (k) => {
      const c = (this.kind === "full" ? new Rational(BigInt(2 * k)) : new Rational(BigInt(k))).divide(this.length);
      const head = c.equals(ONE3) ? "" : c.denominator === 1n ? `${c.numerator}*` : `${c.numerator === 1n ? "" : `${c.numerator}*`}`;
      return `${head}pi*${x}${c.denominator === 1n ? "" : `/${c.denominator}`}`;
    };
    const parts = [];
    const put = (iv, text) => {
      const m = iv.low.add(iv.high).divide(TWO3).toNumber();
      if (Math.abs(m) < 0.5 * 10 ** -places)
        return;
      const size = Number(Math.abs(m).toFixed(places));
      parts.push(`${m < 0 ? parts.length ? " - " : "-" : parts.length ? " + " : ""}${size}${text}`);
    };
    put(new RationalInterval(this.a[0].low.divide(TWO3), this.a[0].high.divide(TWO3)), "");
    for (let k = 1;k <= n; k++) {
      put(this.a[k], `*cos(${w(k)})`);
      put(this.b[k], `*sin(${w(k)})`);
    }
    return parts.join("") || "0";
  }
}
function fourier(f, interval, opts = {}) {
  const g = fn2(f, opts.params || opts.variable ? { params: opts.params ?? {}, variable: opts.variable ?? "x" } : undefined);
  const A = q(interval[0]);
  const B = q(interval[1]);
  if (!lt(A, B))
    refuse5("bad-interval", "fourier needs an interval [a, b] with a < b");
  const kind = opts.kind ?? "full";
  if (!KINDS.has(kind))
    refuse5("bad-kind", 'kind is "full", "sine" or "cosine"');
  const N = opts.terms ?? 10;
  if (!Number.isInteger(N) || N < 0 || N > 500)
    refuse5("bad-order", "terms is a whole number up to 500");
  const digits = opts.digits ?? 10;
  const L = B.subtract(A);
  const scale = TWO3.divide(L);
  const wantA = kind !== "sine";
  const wantB = kind !== "cosine";
  return new Refinement2(() => {
    const Lf = L.toNumber();
    const Af = A.toNumber();
    const parts = stretches(g, A, B);
    const coefficient = (n, trig) => {
      const w = kind === "full" ? 2 * Math.PI * n / Lf : Math.PI * n / Lf;
      const shift = kind === "full" ? 0 : Af;
      let s = 0;
      for (const p of parts)
        s += gaussLegendre3((x) => p.f.float(x) * trig(w * (x - shift)), p.lo.toNumber(), p.hi.toNumber(), 16 + 2 * n);
      return 2 / Lf * s;
    };
    const a = [];
    const b = [];
    for (let n = 0;n <= N; n++) {
      a.push(wantA ? coefficient(n, Math.cos) : 0);
      b.push(wantB && n > 0 ? coefficient(n, Math.sin) : 0);
    }
    return { value: { a, b }, trust: [...a, ...b].every(Number.isFinite) ? "good" : "unsure" };
  }, function* () {
    const bits = bitsForDigits2(digits) + 40;
    const parts = stretches(g, A, B);
    const tol = tenTo(digits).divide(new Rational(BigInt(2 * parts.length)));
    const zero = new RationalInterval(ZERO3, ZERO3);
    let pieces = 0;
    const coefficient = (n, name) => {
      let s = Iv.point(ZERO3);
      for (const p of parts) {
        const ast = n === 0 ? p.f.ast : op2("*", p.f.ast, call2(name, angle(kind, n, p.f.variable, A, L)));
        const r = quad1(ast, p.f.variable, envOf(p.f), p.lo, p.hi, { tol, bits });
        pieces += r.pieces;
        s = s.add(r.iv);
      }
      return s.scale(scale).roundOut(bits).toRationalInterval();
    };
    const a = [];
    const b = [];
    for (let n = 0;n <= N; n++) {
      a.push(wantA ? coefficient(n, "cos") : zero);
      b.push(wantB && n > 0 ? coefficient(n, "sin") : zero);
      yield { done: n + 1, of: N + 1, step: `harmonic ${n}` };
    }
    return { value: new FourierSeries(g, A, B, kind, a, b, digits), via: `${(wantA ? N + 1 : 0) + (wantB ? N : 0)} coefficient integrals by Taylor series on ${pieces} pieces` };
  });
}

// ../shelf/analytic/src/transform.js
var qOf = (x) => x instanceof Rational ? x : typeof x === "string" || typeof x === "number" ? toRational2(x) : toQ3(x);
var Q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
var A = (x) => typeof x === "string" || typeof x === "number" ? toAst3(String(x)) : x instanceof Rational ? num2(x) : toAst3(x);
var F = (ast) => format2(ast);
var add = (a, b) => op2("+", a, b);
var sub = (a, b) => op2("-", a, b);
var mul = (a, b) => op2("*", a, b);
var div = (a, b) => op2("/", a, b);
var pw = (a, b) => op2("^", a, b);
var neg = (a) => op2("neg", a);
var isNum = (a, k) => a.type === "num" && a.value.equals(Q(k));
var out = (iv) => iv.toRationalInterval();
var overlap = (a, b) => a.low.compareTo(b.high) <= 0 && b.low.compareTo(a.high) <= 0;
var isInf = (x) => x === "inf" || x === "-inf" || x === Infinity || x === -Infinity;
function subst(ast, name, replacement) {
  switch (ast.type) {
    case "var":
      return ast.name === name ? replacement : ast;
    case "op":
      return op2(ast.op, ...ast.args.map((a) => subst(a, name, replacement)));
    case "call":
      return call2(ast.name, ...ast.args.map((a) => subst(a, name, replacement)));
    default:
      return ast;
  }
}
var depends = (ast, name) => freeVariables2(ast).has(name);
function integral(ast, name, a, b, digits) {
  const c = constantRational(ast);
  if (c !== null && isZero2(c))
    return new RationalInterval(ZERO3, ZERO3);
  if (isInf(a) || isInf(b)) {
    const r = fn2(ast, { variable: name, params: {} }).improperIntegral(a, b, { digits }).exact();
    if (!(r instanceof RationalInterval))
      refuse5("no-transform", `the integral of ${F(ast)} does not converge absolutely, so it has no certified value here`);
    return r;
  }
  const bits = bitsForDigits2(digits) + 32;
  return out(quad1(ast, name, {}, qOf(a), qOf(b), { tol: new Rational(1n, 10n ** BigInt(digits)), bits }).iv);
}
function flatten(ast, power = 1, list = []) {
  if (ast.type === "op") {
    if (ast.op === "*")
      return flatten(ast.args[1], power, flatten(ast.args[0], power, list));
    if (ast.op === "/")
      return flatten(ast.args[1], -power, flatten(ast.args[0], power, list));
    if (ast.op === "neg") {
      list.push({ node: num2(-1), power: 1 });
      return flatten(ast.args[0], power, list);
    }
    if (ast.op === "^") {
      const e = constantRational(ast.args[1]);
      if (e !== null && e.denominator === 1n && ast.args[0].type !== "num")
        return flatten(ast.args[0], power * Number(e.numerator), list);
    }
  }
  list.push({ node: ast, power });
  return list;
}
var product = (list) => {
  let top = null;
  let bottom = null;
  for (const { node, power } of list) {
    const f = Math.abs(power) === 1 ? node : pw(node, num2(Math.abs(power)));
    if (power > 0)
      top = top ? mul(top, f) : f;
    else
      bottom = bottom ? mul(bottom, f) : f;
  }
  top = top ?? num2(1);
  return bottom ? div(top, bottom) : top;
};
function terms(ast, sign = 1, list = []) {
  if (ast.type === "op" && ast.op === "+")
    return terms(ast.args[1], sign, terms(ast.args[0], sign, list));
  if (ast.type === "op" && ast.op === "-")
    return terms(ast.args[1], -sign, terms(ast.args[0], sign, list));
  if (ast.type === "op" && ast.op === "neg")
    return terms(ast.args[0], -sign, list);
  list.push(sign < 0 ? neg(ast) : ast);
  return list;
}
var timesX = ({ re, im }, w) => ({ re: simplify3(neg(derivative2(im, w))), im: simplify3(derivative2(re, w)) });
function applyPolynomial(poly, base, w) {
  let cur = base;
  let re = null;
  let im = null;
  for (let k = 0;k < poly.length; k++) {
    if (k > 0)
      cur = timesX(cur, w);
    if (isZero2(poly[k]))
      continue;
    const scale = (t) => poly[k].equals(ONE3) ? t : mul(num2(poly[k]), t);
    re = re ? add(re, scale(cur.re)) : scale(cur.re);
    im = im ? add(im, scale(cur.im)) : scale(cur.im);
  }
  return { re: simplify3(re ?? num2(0)), im: simplify3(im ?? num2(0)) };
}
function shift({ re, im }, m, w) {
  if (isZero2(m))
    return { re, im };
  const mag = m.abs();
  const arg = mag.equals(ONE3) ? v2(w) : mul(num2(mag), v2(w));
  const c = call2("cos", arg);
  const s = m.numerator < 0n ? neg(call2("sin", arg)) : call2("sin", arg);
  const zero = (t) => {
    const q = constantRational(t);
    return q !== null && isZero2(q);
  };
  return {
    re: simplify3(zero(im) ? mul(re, c) : add(mul(re, c), mul(im, s))),
    im: simplify3(zero(im) ? neg(mul(re, s)) : sub(mul(im, c), mul(re, s)))
  };
}
var sqrtAst = (q) => {
  const root = (n) => {
    const r = BigInt(Math.round(Math.sqrt(Number(n))));
    for (const c of [r - 1n, r, r + 1n])
      if (c >= 0n && c * c === n)
        return c;
    return null;
  };
  const a = root(q.numerator);
  const b = root(q.denominator);
  return a !== null && b !== null ? num2(new Rational(a, b)) : call2("sqrt", num2(q));
};
function pairOf(term, x, w, support) {
  const W = v2(w);
  let constant = [];
  const rest = [];
  let expArg = null;
  for (const f of flatten(term)) {
    if (!depends(f.node, x))
      constant.push(f);
    else if (f.node.type === "call" && f.node.name === "exp") {
      const piece = f.power === 1 ? f.node.args[0] : mul(num2(f.power), f.node.args[0]);
      expArg = expArg ? add(expArg, piece) : piece;
    } else
      rest.push(f);
  }
  const R = rationalFunction(product(rest), x);
  if (!R)
    return null;
  const g = gcd6(R.num, R.den);
  let top = divmod(R.num, g).quo;
  let bottom = divmod(R.den, g).quo;
  const lead = bottom[bottom.length - 1];
  top = scale(top, lead.reciprocal());
  bottom = scale(bottom, lead.reciprocal());
  const polynomial = deg(bottom) === 0;
  let name = null;
  let base = null;
  let poly = top;
  if (support) {
    const [a, b] = support;
    if (!isInf(a) && !isInf(b) && !expArg && polynomial && deg(top) === 0) {
      const arg = (q) => q.abs().equals(ONE3) ? W : mul(num2(q.abs()), W);
      const sinAt = (q) => isZero2(q) ? num2(0) : q.numerator < 0n ? neg(call2("sin", arg(q))) : call2("sin", arg(q));
      const cosAt = (q) => isZero2(q) ? num2(1) : call2("cos", arg(q));
      name = "box";
      const [qa, qb] = [qOf(a), qOf(b)];
      base = qa.negate().equals(qb) ? { re: div(mul(num2(2), sinAt(qb)), W), im: num2(0) } : { re: simplify3(div(sub(sinAt(qb), sinAt(qa)), W)), im: simplify3(div(sub(cosAt(qb), cosAt(qa)), W)) };
    } else if (!isInf(a) && isZero2(qOf(a)) && isInf(b) && expArg && polynomial) {
      const e = rationalFunction(expArg, x);
      if (!e || deg(e.den) !== 0 || deg(e.num) !== 1)
        return null;
      const rate = e.num[1].divide(e.den[0]).negate();
      if (rate.numerator <= 0n)
        return null;
      const c0 = e.num[0].divide(e.den[0]);
      if (!isZero2(c0))
        constant.push({ node: call2("exp", num2(c0)), power: 1 });
      name = "one-sided exponential";
      let re = null;
      let im = null;
      let fact = ONE3;
      for (let k = 0;k < top.length; k++) {
        if (k > 0)
          fact = fact.multiply(Q(k));
        if (isZero2(top[k]))
          continue;
        const m = k + 1;
        let pr = [ZERO3];
        let pi = [ZERO3];
        let power = [ONE3];
        let ipower = [ZERO3];
        for (let j = 0;j < m; j++) {
          const nr = add3(scale(power, rate), mul3(ipower, [ZERO3, ONE3]));
          const ni = sub3(scale(ipower, rate), mul3(power, [ZERO3, ONE3]));
          power = nr;
          ipower = ni;
        }
        pr = power;
        pi = ipower;
        const den = pw(add(num2(rate.multiply(rate)), pw(W, num2(2))), num2(m));
        const coeff = top[k].multiply(fact);
        const piece = (p) => div(polyAst(scale(p, coeff), w), m === 1 ? den.args[0] : den);
        re = re ? add(re, piece(pr)) : piece(pr);
        im = im ? add(im, piece(pi)) : piece(pi);
      }
      base = { re: simplify3(re), im: simplify3(im) };
      poly = [ONE3];
    } else
      return null;
  } else if (expArg) {
    if (!polynomial)
      return null;
    const e = rationalFunction(expArg, x);
    if (e && deg(e.den) === 0 && deg(e.num) === 2) {
      const d = e.den[0];
      const a = e.num[2].divide(d).negate();
      const b = e.num[1].divide(d);
      const c0 = e.num[0].divide(d);
      if (a.numerator <= 0n)
        return null;
      name = "Gaussian";
      const four = a.multiply(Q(4));
      const shiftConst = c0.add(b.multiply(b).divide(four));
      const exponent = isZero2(shiftConst) ? neg(div(pw(W, num2(2)), num2(four))) : sub(num2(shiftConst), div(pw(W, num2(2)), num2(four)));
      const amp = mul(a.equals(ONE3) ? call2("sqrt", { type: "const", name: "pi" }) : call2("sqrt", div({ type: "const", name: "pi" }, num2(a))), call2("exp", simplify3(exponent)));
      base = shift({ re: amp, im: num2(0) }, b.divide(a.multiply(TWO3)), w);
    } else {
      const fs = flatten(expArg);
      let c = ONE3;
      let inner = null;
      for (const f of fs) {
        const q = constantRational(f.node);
        if (q !== null)
          c = f.power > 0 ? c.multiply(q.pow(f.power)) : c.divide(q.pow(-f.power));
        else if (f.node.type === "call" && f.node.name === "abs" && f.power === 1 && !inner)
          inner = f.node.args[0];
        else
          return null;
      }
      const lin = inner && rationalFunction(inner, x);
      if (!lin || deg(lin.den) !== 0 || deg(lin.num) !== 1)
        return null;
      const p1 = lin.num[1].divide(lin.den[0]);
      const p0 = lin.num[0].divide(lin.den[0]);
      const a = c.multiply(p1.abs()).negate();
      if (a.numerator <= 0n)
        return null;
      name = "two-sided exponential";
      base = shift({ re: div(num2(a.multiply(TWO3)), add(num2(a.multiply(a)), pw(W, num2(2)))), im: num2(0) }, p0.divide(p1).negate(), w);
    }
  } else {
    if (deg(top) !== 0 || deg(bottom) !== 2)
      return null;
    const p = bottom[1];
    const q = bottom[0];
    const s2 = q.subtract(p.multiply(p).divide(Q(4)));
    if (s2.numerator <= 0n)
      return null;
    name = "Lorentzian";
    const s = sqrtAst(s2);
    const decay = call2("exp", simplify3(neg(mul(s, call2("abs", W)))));
    base = shift({ re: mul(div({ type: "const", name: "pi" }, s), decay), im: num2(0) }, p.divide(TWO3).negate(), w);
  }
  let res = applyPolynomial(poly, base, w);
  const numeric = constant.reduce((c, f) => {
    const q = constantRational(f.node);
    return c === null || q === null ? null : f.power > 0 ? c.multiply(q.pow(f.power)) : c.divide(q.pow(-f.power));
  }, ONE3);
  const k = numeric !== null ? num2(numeric) : product(constant);
  if (!isNum(k, 1))
    res = { re: simplify3(mul(k, res.re)), im: simplify3(mul(k, res.im)) };
  return { name, ...res };
}
function polyAst(p, name) {
  let outAst = null;
  for (let k = p.length - 1;k >= 0; k--) {
    if (isZero2(p[k]))
      continue;
    const mag = p[k].abs();
    const x = k === 0 ? null : k === 1 ? v2(name) : pw(v2(name), num2(k));
    const t = x === null ? num2(mag) : mag.equals(ONE3) ? x : mul(num2(mag), x);
    if (outAst === null)
      outAst = p[k].numerator < 0n ? neg(t) : t;
    else
      outAst = p[k].numerator < 0n ? sub(outAst, t) : add(outAst, t);
  }
  return outAst ?? num2(0);
}
var CONVENTIONS = {
  angular: { k: null, prefactor: null, back: "1/(2*pi)", kernel: "e^(-i*w*x)" },
  unitary: { k: null, prefactor: "1/sqrt(2*pi)", back: "1/sqrt(2*pi)", kernel: "e^(-i*w*x)/sqrt(2*pi)" },
  frequency: { k: "2*pi", prefactor: null, back: "1", kernel: "e^(-2*pi*i*w*x)" }
};
var conventionOf = (name = "angular") => CONVENTIONS[name] ?? refuse5("bad-convention", "convention is angular, unitary or frequency");
var complex = (re, im) => ({ re, im, toString: () => `${re.low.toNumber()} + ${im.low.toNumber()}i` });

class FourierTransform {
  constructor(f, opts = {}) {
    this.variable = opts.variable ?? "x";
    this.frequency = opts.frequency ?? "w";
    this.convention = opts.convention ?? "angular";
    this.digits = opts.digits ?? 15;
    this.support = opts.support ? [opts.support[0], opts.support[1]] : ["-inf", "inf"];
    this.f = A(f);
    this.text = F(this.f);
    const conv = conventionOf(this.convention);
    this._k = conv.k ? A(conv.k) : null;
    this._pre = conv.prefactor ? A(conv.prefactor) : null;
    this.kernel = conv.kernel.replaceAll("w", this.frequency).replaceAll("x", this.variable);
    this.formula = null;
    this.pairs = [];
    this._formula(opts);
  }
  _formula(opts) {
    if (opts.formula === false)
      return;
    const w = this.frequency;
    const whole = isInf(this.support[0]) && isInf(this.support[1]);
    let re = null;
    let im = null;
    const names = [];
    for (const term of terms(this.f)) {
      let p;
      try {
        p = pairOf(term, this.variable, w, whole ? null : this.support);
      } catch (e) {
        if (opts.debug)
          throw e;
        p = null;
      }
      if (!p)
        return;
      names.push(p.name);
      re = re ? add(re, p.re) : p.re;
      im = im ? add(im, p.im) : p.im;
    }
    re = simplify3(re);
    im = simplify3(im);
    if (this._k) {
      const arg = mul(this._k, v2(w));
      re = simplify3(subst(re, w, arg));
      im = simplify3(subst(im, w, arg));
    }
    const isZeroTree = (t) => {
      const q = constantRational(t);
      return q !== null && isZero2(q);
    };
    if (this._pre) {
      re = isZeroTree(re) ? re : simplify3(mul(this._pre, re));
      im = isZeroTree(im) ? im : simplify3(mul(this._pre, im));
    }
    const neat = (t) => {
      if (!rationalFunction(t, w))
        return t;
      try {
        const u = tidy2(t);
        return F(u).length <= F(t).length ? u : t;
      } catch {
        return t;
      }
    };
    re = neat(re);
    im = neat(im);
    const candidate = { re, im };
    for (const probe of [Q(3, 7), Q(-5, 4)]) {
      const exact = this.at(probe, { digits: 8 });
      const got = this._evaluate(candidate, probe, 12);
      if (!overlap(exact.re, got.re) || !overlap(exact.im, got.im))
        return;
    }
    this._trees = candidate;
    this.formula = { re: F(re), im: F(im), text: isZeroTree(im) ? F(re) : isZeroTree(re) ? `i*(${F(im)})` : `${F(re)} + i*(${F(im)})`, trust: "checked" };
    this.pairs = names;
  }
  _evaluate(trees, w, digits) {
    const bits = bitsForDigits2(digits) + 32;
    const env = { [this.frequency]: Iv.point(qOf(w)) };
    return complex(out(encloseAst2(trees.re, env, bits)), out(encloseAst2(trees.im, env, bits)));
  }
  at(w, opts = {}) {
    const digits = opts.digits ?? this.digits;
    const W = qOf(w);
    const X = v2(this.variable);
    let phase = isZero2(W) ? null : mul(num2(W), X);
    if (phase && this._k)
      phase = mul(this._k, phase);
    const [a, b] = this.support;
    let re = integral(phase ? mul(this.f, call2("cos", phase)) : this.f, this.variable, a, b, digits);
    let im = phase ? integral(neg(mul(this.f, call2("sin", phase))), this.variable, a, b, digits) : new RationalInterval(ZERO3, ZERO3);
    if (this._pre) {
      const c = encloseAst2(this._pre, {}, bitsForDigits2(digits) + 32);
      re = out(Iv.from(re).mul(c));
      im = out(Iv.from(im).mul(c));
    }
    return complex(re, im);
  }
  formulaAt(w, opts = {}) {
    if (!this._trees)
      refuse5("no-formula", `${this.text} is not one of the standard pairs; at(ω) still gives certified values`);
    return this._evaluate(this._trees, w, opts.digits ?? this.digits);
  }
  check(w, opts = {}) {
    const integralValue = this.at(w, opts);
    const formulaValue = this.formulaAt(w, opts);
    return { integral: integralValue, formula: formulaValue, agrees: overlap(integralValue.re, formulaValue.re) && overlap(integralValue.im, formulaValue.im) };
  }
  inversion(x, opts = {}) {
    if (!this._trees)
      refuse5("no-formula", "inversion is checked from the formula, and there is none for this function");
    const inv = new InverseFourier(this._trees, { variable: this.frequency, to: this.variable, convention: this.convention, digits: opts.digits ?? this.digits }).at(x);
    const X = qOf(x);
    const [a, b] = this.support;
    const inside = (isInf(a) || qOf(a).compareTo(X) < 0) && (isInf(b) || X.compareTo(qOf(b)) < 0);
    const value = inside ? out(encloseAst2(this.f, { [this.variable]: Iv.point(X) }, bitsForDigits2(opts.digits ?? this.digits) + 32)) : new RationalInterval(ZERO3, ZERO3);
    return { inverse: inv, value, agrees: overlap(inv.re, value) && inv.im.low.compareTo(ZERO3) <= 0 && inv.im.high.compareTo(ZERO3) >= 0 };
  }
  parseval(opts = {}) {
    if (!this._trees)
      refuse5("no-formula", "the frequency side is integrated from the formula, and there is none for this function");
    const digits = opts.digits ?? this.digits;
    const [a, b] = this.support;
    const time = integral(pw(this.f, num2(2)), this.variable, a, b, digits);
    const power = simplify3(add(pw(this._trees.re, num2(2)), pw(this._trees.im, num2(2))));
    const raw = integral(power, this.frequency, "-inf", "inf", digits);
    const back = this.convention === "angular" ? A("1/(2*pi)") : null;
    const frequency = back ? out(Iv.from(raw).mul(encloseAst2(back, {}, bitsForDigits2(digits) + 32))) : raw;
    return { time, frequency, agrees: overlap(time, frequency) };
  }
}
function fourierTransform(f, opts = {}) {
  return new FourierTransform(f, opts);
}

class InverseFourier {
  constructor(Fw, opts = {}) {
    this.variable = opts.variable ?? "w";
    this.to = opts.to ?? "x";
    this.convention = opts.convention ?? "angular";
    this.digits = opts.digits ?? 15;
    const parts = Fw && typeof Fw === "object" && "re" in Fw ? Fw : { re: Fw, im: 0 };
    this.re = A(parts.re);
    this.im = A(parts.im ?? 0);
    const conv = conventionOf(this.convention);
    this._k = conv.k ? A(conv.k) : null;
    this._back = A(conv.back);
  }
  at(x, opts = {}) {
    const digits = opts.digits ?? this.digits;
    const X = qOf(x);
    const W = v2(this.variable);
    let phase = isZero2(X) ? null : mul(num2(X), W);
    if (phase && this._k)
      phase = mul(this._k, phase);
    const zeroIm = (() => {
      const q = constantRational(this.im);
      return q !== null && isZero2(q);
    })();
    let reAst = this.re;
    let imAst = this.im;
    if (phase) {
      const c = call2("cos", phase);
      const s = call2("sin", phase);
      reAst = zeroIm ? mul(this.re, c) : sub(mul(this.re, c), mul(this.im, s));
      imAst = zeroIm ? mul(this.re, s) : add(mul(this.re, s), mul(this.im, c));
    }
    const back = encloseAst2(this._back, {}, bitsForDigits2(digits) + 32);
    const side = (ast) => out(Iv.from(integral(ast, this.variable, "-inf", "inf", digits)).mul(back));
    return complex(side(reAst), side(imAst));
  }
}
function inverseFourier(Fw, opts = {}) {
  return new InverseFourier(Fw, opts);
}
function convolution(f, g, opts = {}) {
  const x = opts.variable ?? "x";
  const digits = opts.digits ?? 15;
  const fa = A(f);
  const ga = A(g);
  const t = "t_";
  const at = (X) => {
    const integrand = mul(subst(fa, x, v2(t)), subst(ga, x, sub(num2(qOf(X)), v2(t))));
    return integral(integrand, t, "-inf", "inf", digits);
  };
  return {
    at,
    theorem(X) {
      const Ff = new FourierTransform(fa, { variable: x, digits });
      const Fg = new FourierTransform(ga, { variable: x, digits });
      if (!Ff._trees || !Fg._trees)
        refuse5("no-formula", "the convolution theorem is checked from the two transforms as formulas, and one of these functions is not a standard pair");
      const product = {
        re: simplify3(sub(mul(Ff._trees.re, Fg._trees.re), mul(Ff._trees.im, Fg._trees.im))),
        im: simplify3(add(mul(Ff._trees.re, Fg._trees.im), mul(Ff._trees.im, Fg._trees.re)))
      };
      const viaTransforms = new InverseFourier(product, { digits }).at(X).re;
      const direct = at(X);
      return { convolution: direct, viaTransforms, transform: { re: F(product.re), im: F(product.im) }, agrees: overlap(direct, viaTransforms) };
    }
  };
}
function heatLine(spec) {
  const k = qOf(spec.k ?? 1);
  if (k.numerator <= 0n)
    refuse5("bad-problem", "k must be positive");
  const x = spec.x ?? "x";
  const digits = spec.digits ?? 12;
  const f = A(spec.initial);
  const support = spec.support ?? ["-inf", "inf"];
  const y = "y_";
  const at = (X, T) => {
    const xq = qOf(X);
    const tq = qOf(T);
    if (tq.numerator < 0n)
      refuse5("bad-point", "the heat equation runs forward in time: t must not be negative");
    if (isZero2(tq))
      return out(encloseAst2(f, { [x]: Iv.point(xq) }, bitsForDigits2(digits) + 32));
    const four = k.multiply(tq).multiply(Q(4));
    const kernel = div(call2("exp", neg(div(pw(sub(num2(xq), v2(y)), num2(2)), num2(four)))), call2("sqrt", mul(num2(four), { type: "const", name: "pi" })));
    return integral(mul(subst(f, x, v2(y)), kernel), y, support[0], support[1], digits);
  };
  let transform = null;
  const viaTransform = (X, T) => {
    transform ??= new FourierTransform(f, { variable: x, digits, support });
    if (!transform._trees)
      refuse5("no-formula", "this route needs the transform of the initial temperature as a formula");
    const damp = call2("exp", neg(mul(num2(k.multiply(qOf(T))), pw(v2("w"), num2(2)))));
    return new InverseFourier({ re: mul(transform._trees.re, damp), im: mul(transform._trees.im, damp) }, { digits }).at(X).re;
  };
  return {
    equation: `u_t = ${k.equals(ONE3) ? "" : `${k}*`}u_xx on the whole line, u(${x}, 0) = ${F(f)}`,
    at,
    viaTransform,
    check(X, T) {
      const direct = at(X, T);
      const other = viaTransform(X, T);
      return { kernel: direct, viaTransform: other, agrees: overlap(direct, other) };
    },
    heat: () => integral(f, x, support[0], support[1], digits)
  };
}
var CYCLO = new Map;
function cyclotomic(n) {
  if (!Number.isInteger(n) || n < 1)
    refuse5("bad-order", "n must be a positive whole number");
  if (CYCLO.has(n))
    return CYCLO.get(n);
  let p = new Array(n + 1).fill(ZERO3);
  p[0] = Q(-1);
  p[n] = ONE3;
  for (let d = 1;d < n; d++)
    if (n % d === 0)
      p = divmod(p, cyclotomic(d)).quo;
  CYCLO.set(n, p);
  return p;
}

class Cyclotomic {
  constructor(n, coefficients) {
    this.n = n;
    const phi = cyclotomic(n);
    let c = coefficients.map(qOf);
    if (c.length >= phi.length) {
      if (c.length > n) {
        const folded = new Array(n).fill(ZERO3);
        c.forEach((q, i) => folded[i % n] = folded[i % n].add(q));
        c = folded;
      }
      if ((n & n - 1) === 0 && n > 1) {
        const h = n / 2;
        c = Array.from({ length: h }, (_, i) => (c[i] ?? ZERO3).subtract(c[i + h] ?? ZERO3));
      } else
        c = divmod(trim(c), phi).rem;
    }
    c = c.slice();
    while (c.length < phi.length - 1)
      c.push(ZERO3);
    this.coefficients = c.slice(0, phi.length - 1);
  }
  static root(n, k = 1) {
    const c = new Array(n).fill(ZERO3);
    c[(k % n + n) % n] = ONE3;
    return new Cyclotomic(n, c);
  }
  static of(n, q) {
    return q instanceof Cyclotomic ? q.n === n ? q : refuse5("bad-order", `this number lives with the ${q.n}-th roots of unity, not the ${n}-th`) : new Cyclotomic(n, [qOf(q)]);
  }
  _wide() {
    const c = this.coefficients.slice();
    while (c.length < this.n)
      c.push(ZERO3);
    return c;
  }
  add(o) {
    const b = Cyclotomic.of(this.n, o);
    return new Cyclotomic(this.n, this.coefficients.map((c, i) => c.add(b.coefficients[i])));
  }
  subtract(o) {
    const b = Cyclotomic.of(this.n, o);
    return new Cyclotomic(this.n, this.coefficients.map((c, i) => c.subtract(b.coefficients[i])));
  }
  scale(q) {
    const r = qOf(q);
    return new Cyclotomic(this.n, this.coefficients.map((c) => c.multiply(r)));
  }
  rotate(k) {
    const n = this.n;
    const s = (k % n + n) % n;
    const c = new Array(n).fill(ZERO3);
    this.coefficients.forEach((q, i) => c[(i + s) % n] = c[(i + s) % n].add(q));
    return new Cyclotomic(n, c);
  }
  multiply(o) {
    if (!(o instanceof Cyclotomic))
      return this.scale(o);
    Cyclotomic.of(this.n, o);
    return new Cyclotomic(this.n, mul3(trim(this.coefficients.slice()), trim(o.coefficients.slice())));
  }
  conjugate() {
    const n = this.n;
    const c = new Array(n).fill(ZERO3);
    this.coefficients.forEach((q, i) => c[(n - i) % n] = c[(n - i) % n].add(q));
    return new Cyclotomic(n, c);
  }
  norm2() {
    return this.multiply(this.conjugate());
  }
  equals(o) {
    const b = Cyclotomic.of(this.n, o);
    return this.coefficients.every((c, i) => c.equals(b.coefficients[i]));
  }
  isRational() {
    return this.coefficients.slice(1).every(isZero2);
  }
  rational() {
    return this.isRational() ? this.coefficients[0] ?? ZERO3 : null;
  }
  enclose(digits = 20) {
    const bits = bitsForDigits2(digits) + 32;
    let re = Iv.point(ZERO3);
    let im = Iv.point(ZERO3);
    this.coefficients.forEach((q, j) => {
      if (isZero2(q))
        return;
      const angle = { a_: Iv.point(new Rational(BigInt(2 * j), BigInt(this.n))) };
      re = re.add(encloseAst2(toAst3("cos(a_*pi)"), angle, bits).scale(q));
      im = im.add(encloseAst2(toAst3("sin(a_*pi)"), angle, bits).scale(q));
    });
    return complex(out(re), out(im));
  }
  toNumber() {
    let re = 0;
    let im = 0;
    this.coefficients.forEach((q, j) => {
      re += q.toNumber() * Math.cos(2 * Math.PI * j / this.n);
      im += q.toNumber() * Math.sin(2 * Math.PI * j / this.n);
    });
    return { re, im };
  }
  toString() {
    const parts = [];
    this.coefficients.forEach((q, j) => {
      if (isZero2(q))
        return;
      const mag = q.abs();
      const z = j === 0 ? "" : j === 1 ? "ζ" : `ζ^${j}`;
      const body = j === 0 ? mag.toString() : mag.equals(ONE3) ? z : `${mag.denominator === 1n ? mag : `(${mag})`}${z}`;
      parts.push(parts.length ? `${q.numerator < 0n ? "-" : "+"} ${body}` : `${q.numerator < 0n ? "-" : ""}${body}`);
    });
    return parts.length ? parts.join(" ") : "0";
  }
}
var rootOfUnity = (n, k = 1) => Cyclotomic.root(n, k);
var listOf = (values) => {
  const n = values.length;
  if (n < 1)
    refuse5("bad-input", "give at least one value");
  return values.map((x) => Cyclotomic.of(n, x));
};
var spectrumOf = (values, extra) => ({
  n: values.length,
  values,
  text: values.map(String),
  enclose: (digits = 20) => values.map((z) => z.enclose(digits)),
  power: () => values.map((z) => z.norm2().rational() ?? z.norm2()),
  ...extra
});
function dft(input, opts = {}) {
  const xs = listOf(input);
  const n = xs.length;
  const sign = opts.inverse ? 1 : -1;
  const wide = xs.map((z) => z._wide());
  const values = [];
  for (let k = 0;k < n; k++) {
    const acc = new Array(n).fill(ZERO3);
    for (let j = 0;j < n; j++) {
      const s = (sign * j * k % n + n) % n;
      const row = wide[j];
      for (let i = 0;i < n; i++)
        if (!isZero2(row[i]))
          acc[(i + s) % n] = acc[(i + s) % n].add(row[i]);
    }
    let z = new Cyclotomic(n, acc);
    if (opts.inverse)
      z = z.scale(new Rational(1n, BigInt(n)));
    values.push(z);
  }
  return spectrumOf(values, { multiplications: n * n, inverse: !!opts.inverse });
}
function fft(input, opts = {}) {
  const xs = listOf(input);
  const n = xs.length;
  if (n & n - 1)
    refuse5("bad-length", "this fast algorithm halves the list at every level, so the length must be a power of two");
  const sign = opts.inverse ? 1 : -1;
  let multiplications = 0;
  const levels = [];
  const rec = (list, step, depth) => {
    const m = list.length;
    if (m === 1)
      return list;
    const even = rec(list.filter((_, i) => i % 2 === 0), step * 2, depth + 1);
    const odd = rec(list.filter((_, i) => i % 2 === 1), step * 2, depth + 1);
    const res = new Array(m);
    for (let k = 0;k < m / 2; k++) {
      const t = odd[k].rotate(sign * step * k);
      multiplications++;
      res[k] = even[k].add(t);
      res[k + m / 2] = even[k].subtract(t);
    }
    levels[depth] = (levels[depth] ?? 0) + m / 2;
    return res;
  };
  let values = rec(xs, 1, 0);
  if (opts.inverse)
    values = values.map((z) => z.scale(new Rational(1n, BigInt(n))));
  const check = opts.check ?? n <= 256;
  const agrees = check ? dft(input, opts).values.every((z, i) => z.equals(values[i])) : null;
  return spectrumOf(values, { multiplications, definition: n * n, levels: levels.length, perLevel: levels, agrees, inverse: !!opts.inverse });
}
function alias(frequency, rate) {
  const f = qOf(frequency);
  const r = qOf(rate);
  if (r.numerator <= 0n)
    refuse5("bad-rate", "the sampling rate must be positive");
  const half = r.divide(TWO3);
  const ratio = f.divide(r);
  let m = (TWO3.multiply(ratio).numerator * 1n + TWO3.multiply(ratio).denominator) / (TWO3.multiply(ratio).denominator * 2n);
  let rem = f.subtract(r.multiply(new Rational(m)));
  while (rem.compareTo(half) > 0)
    rem = rem.subtract(r);
  while (rem.compareTo(half.negate()) <= 0)
    rem = rem.add(r);
  return { frequency: f, rate: r, nyquist: half, alias: rem.abs(), sign: rem.numerator < 0n ? -1 : 1, aliased: f.abs().compareTo(half) > 0 };
}
function sinusoidSamples(spec) {
  const f = qOf(spec.frequency);
  const r = qOf(spec.rate);
  const n = spec.count;
  const turns = f.multiply(Q(n)).divide(r);
  if (turns.denominator !== 1n)
    refuse5("bad-sampling", "frequency*count/rate must be a whole number, so the samples cover whole periods exactly");
  const m = Number(turns.numerator);
  const kind = spec.kind ?? "cos";
  if (kind === "sin" && n % 4)
    refuse5("bad-sampling", "an exact sine needs i among the roots of unity: use a count divisible by 4");
  const half = new Rational(1n, 2n);
  const samples = [];
  for (let k = 0;k < n; k++) {
    const up = Cyclotomic.root(n, m * k);
    const down = Cyclotomic.root(n, -m * k);
    samples.push(kind === "cos" ? up.add(down).scale(half) : up.subtract(down).scale(half).rotate(-n / 4));
  }
  return samples;
}
function sample(f, spec) {
  const name = spec.variable ?? "t";
  const r = qOf(spec.rate);
  const from = qOf(spec.from ?? 0);
  const ast = A(f);
  const bits = bitsForDigits2(spec.digits ?? 15) + 32;
  const times = [];
  const values = [];
  for (let k = 0;k < spec.count; k++) {
    const t = from.add(Q(k).divide(r));
    times.push(t);
    values.push(out(encloseAst2(ast, { [name]: Iv.point(t) }, bits)));
  }
  return { times, values };
}

// ../shelf/analytic/src/bvp.js
var q2 = (x) => typeof x === "string" ? toRational2(x) : typeof x === "number" && !Number.isInteger(x) ? toRational2(x) : toQ3(x);
function condition(c, side, names) {
  const keys = Object.keys(c ?? {});
  if (keys.length !== 1 || keys[0] !== "y" && keys[0] !== "dy" && !names.includes(keys[0]))
    refuse5("bad-bvp", `the ${side} condition is { y: value } or { dy: value }`);
  const index = keys[0] === "y" || keys[0] === names[0] ? 0 : 1;
  return { index, value: q2(c[keys[0]]) };
}

class BVPSolution {
  constructor(tube, unknown, start, info) {
    this.tube = tube;
    this.unknown = unknown;
    this.start = start;
    this.linear = info.linear;
    this.unique = info.linear;
    this.interval = info.interval;
    Object.freeze(this);
  }
  at(x) {
    return this.tube.at(x)[0];
  }
  slopeAt(x) {
    return this.tube.at(x)[1];
  }
}
function bvp(spec) {
  const time = spec.time ?? "x";
  const names = spec.vars ?? ["y", "dy"];
  if (names.length !== 2)
    refuse5("bad-bvp", 'vars names y and its derivative, such as ["y", "dy"]');
  const ast = toAst3(spec.f);
  const params = spec.params ?? {};
  for (const name of freeVariables2(ast)) {
    if (name !== time && !names.includes(name) && !(name in params))
      refuse5("unbound", `${name} has no value: pass it in params`);
  }
  const a = q2(spec.interval[0]);
  const b = q2(spec.interval[1]);
  if (!lt(a, b))
    refuse5("bad-interval", "bvp needs an interval [a, b] with a < b");
  const left = condition(spec.left, "left", names);
  const right = condition(spec.right, "right", names);
  const free = 1 - left.index;
  const digits = spec.digits ?? 8;
  const linear = names.every((n1) => names.every((n2) => format2(simplify3(derivative2(simplify3(derivative2(ast, n1)), n2))) === "0"));
  const F = compileFloat3(ast);
  const fenv = floatEnv(params);
  const steps = spec.previewSteps ?? 400;
  const shoot = (s, keep) => {
    const af = a.toNumber();
    const h = (b.toNumber() - af) / steps;
    let y = left.index === 0 ? [left.value.toNumber(), s] : [s, left.value.toNumber()];
    const rhs = (t, u) => [u[1], F({ ...fenv, [time]: t, [names[0]]: u[0], [names[1]]: u[1] })];
    const ax = (u, k, c) => [u[0] + c * k[0], u[1] + c * k[1]];
    const out = keep ? { t: new Float64Array(steps + 1), y: new Float64Array(steps + 1), dy: new Float64Array(steps + 1) } : null;
    for (let k = 0;; k++) {
      const t = af + k * h;
      if (out) {
        out.t[k] = t;
        out.y[k] = y[0];
        out.dy[k] = y[1];
      }
      if (k === steps)
        break;
      const k1 = rhs(t, y);
      const k2 = rhs(t + h / 2, ax(y, k1, h / 2));
      const k3 = rhs(t + h / 2, ax(y, k2, h / 2));
      const k4 = rhs(t + h, ax(y, k3, h));
      y = [y[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    }
    return keep ? out : y[right.index] - right.value.toNumber();
  };
  const floatStart = () => {
    let s0 = spec.guess ?? 0;
    let g0 = shoot(s0);
    let s1 = s0 + 1;
    let g1 = shoot(s1);
    for (let it = 0;it < 60 && Number.isFinite(g1); it++) {
      if (Math.abs(g1) < 0.0000000000001 * Math.max(1, Math.abs(right.value.toNumber())) || g1 === g0)
        break;
      const s2 = s1 - g1 * (s1 - s0) / (g1 - g0);
      [s0, g0, s1] = [s1, g1, s2];
      g1 = shoot(s1);
    }
    return Number.isFinite(g1) ? s1 : NaN;
  };
  const exactSolve = (start) => {
    const y0 = left.index === 0 ? [left.value, start] : [start, left.value];
    return solve3({ f: [names[1], ast], y0, vars: names, time, t0: a, until: b, params, order: spec.order }).exact();
  };
  const miss = (sol) => Iv.from(sol.final[right.index]).sub(Iv.point(right.value));
  return new Refinement2(() => {
    const s = floatStart();
    if (!Number.isFinite(s))
      return { value: null, trust: "unsure" };
    return { value: { ...shoot(s, true), start: s }, trust: "good" };
  }, function* () {
    const s = floatStart();
    if (!Number.isFinite(s))
      refuse5("no-solution-found", "the Float64 shooting did not converge; pass a guess for the unknown left-end value");
    const centre = toRational2(s.toPrecision(15));
    const scale = Math.max(1, Math.abs(s));
    let attempt = 0;
    let last = "";
    for (let e = digits;e >= 1; e -= 2) {
      attempt += 1;
      const delta = toRational2((scale * 10 ** -e).toPrecision(3));
      const lo = centre.subtract(delta);
      const hi = centre.add(delta);
      yield { done: attempt, of: attempt + 1, step: `bracket ±${delta.toNumber().toExponential(0)}` };
      let below;
      let above;
      try {
        below = exactSolve(lo);
        above = exactSolve(hi);
      } catch (err) {
        if (!(err instanceof AnalyticError2))
          throw err;
        last = err.message;
        continue;
      }
      if (!below.complete || !above.complete) {
        last = "a validated solve stopped before the right end";
        continue;
      }
      const gl = miss(below);
      const gh = miss(above);
      const opposite = lt(gl.hi, ZERO3) && gt(gh.lo, ZERO3) || gt(gl.lo, ZERO3) && lt(gh.hi, ZERO3);
      if (!opposite) {
        last = "the end values at the two ends of the bracket do not straddle the condition";
        continue;
      }
      yield { done: attempt, of: attempt + 1, step: "tube" };
      let tube;
      try {
        tube = exactSolve(new Iv(lo, hi));
      } catch (err) {
        if (!(err instanceof AnalyticError2))
          throw err;
        last = err.message;
        continue;
      }
      if (!tube.complete) {
        last = "the validated solve from the whole bracket stopped early";
        continue;
      }
      return {
        value: new BVPSolution(tube, free === 1 ? "dy" : "y", new Iv(lo, hi).toRationalInterval(), { linear, interval: [a, b] }),
        via: `shooting: validated solves from both ends of a bracket of width ${delta.multiply(new Rational(2n)).toNumber().toExponential(0)} straddle the right-hand condition${linear ? "; the problem is linear, so this is the only solution" : ""}`
      };
    }
    return refuse5("no-enclosure", `no bracket could be proven (${last})`);
  });
}

// ../shelf/analytic/src/periodic.js
var depends2 = (ast, name) => freeVariables2(ast).has(name);
var subst2 = (ast, name, by) => {
  if (ast.type === "var")
    return ast.name === name ? by : ast;
  if (ast.args)
    return { ...ast, args: ast.args.map((a) => subst2(a, name, by)) };
  return ast;
};
var gcd = (a, b) => b === 0n ? a < 0n ? -a : a : gcd(b, a % b);
function piMultiple(ast) {
  switch (ast.type) {
    case "num":
      return ast.value.numerator === 0n ? ZERO3 : null;
    case "const":
      return ast.name === "pi" ? ONE3 : null;
    case "op": {
      const [a, b] = ast.args;
      if (ast.op === "neg")
        return piMultiple(a)?.negate() ?? null;
      if (ast.op === "+" || ast.op === "-") {
        const [x, y] = [piMultiple(a), piMultiple(b)];
        return x && y ? ast.op === "+" ? x.add(y) : x.subtract(y) : null;
      }
      if (ast.op === "*") {
        const [ca, cb] = [constantRational(a), constantRational(b)];
        if (ca !== null)
          return piMultiple(b)?.multiply(ca) ?? null;
        if (cb !== null)
          return piMultiple(a)?.multiply(cb) ?? null;
        return null;
      }
      if (ast.op === "/") {
        const cb = constantRational(b);
        if (cb !== null && cb.numerator !== 0n)
          return piMultiple(a)?.divide(cb) ?? null;
      }
      return null;
    }
  }
  return null;
}
function piLinear(u, n) {
  const d = simplify3(derivative2(u, n));
  if (depends2(d, n))
    return null;
  const s = piMultiple(d);
  return s === null ? null : { s };
}
function linear(u, n) {
  const a = constantRational(simplify3(derivative2(u, n)));
  return a === null ? null : { a, b: simplify3(subst2(u, n, num2(ZERO3))) };
}
function periodOf(ast, n) {
  let p = 1n;
  let parts = 0;
  let blocker = null;
  const lcm = (a, b) => a / gcd(a, b) * b;
  const walk = (node) => {
    if (!node.args || !depends2(node, n))
      return;
    if (node.type === "op" && node.op === "^") {
      const [base, e] = node.args;
      const b = constantRational(base);
      if (b !== null && b.numerator < 0n && depends2(e, n)) {
        const l = linear(e, n);
        if (l && l.a.denominator === 1n && constantRational(l.b)?.denominator === 1n) {
          parts++;
          if (l.a.numerator % 2n !== 0n)
            p = lcm(p, 2n);
          return;
        }
      }
    }
    if (node.type === "call" && ["sin", "cos", "tan"].includes(node.name) && depends2(node.args[0], n)) {
      const l = piLinear(node.args[0], n);
      if (l) {
        parts++;
        const den = l.s.denominator * 1n;
        const need = 2n * den / gcd(l.s.numerator < 0n ? -l.s.numerator : l.s.numerator, 2n * den);
        p = lcm(p, need);
        return;
      }
      const d = simplify3(derivative2(node.args[0], n));
      const c = constantRational(d);
      if (c !== null && c.numerator !== 0n)
        blocker ??= `${node.name} of a multiple of the index that is not a rational multiple of pi does not repeat on the whole numbers`;
    }
    node.args.forEach(walk);
  };
  walk(ast);
  if (p > 60n)
    return { period: null, parts, blocker: `the periodic factors repeat only every ${p} terms, more than the 60 followed here` };
  return { period: Number(p), parts, blocker };
}
var SQ = (k) => call2("sqrt", num2(new Rational(BigInt(k))));
var half = (t) => op2("/", t, num2(new Rational(2n)));
function cosPi(rho) {
  const two = new Rational(2n);
  let r = rho.subtract(new Rational(rho.divide(two).floor()).multiply(two));
  if (r.compareTo(ONE3) > 0)
    r = two.subtract(r);
  let sign = 1;
  if (r.compareTo(new Rational(1n, 2n)) > 0) {
    r = ONE3.subtract(r);
    sign = -1;
  }
  const key = r.toString();
  const table = { 0: num2(ONE3), "1/6": half(SQ(3)), "1/4": half(SQ(2)), "1/3": num2(new Rational(1n, 2n)), "1/2": num2(ZERO3) };
  const t = table[key];
  if (!t)
    return null;
  if (sign > 0 || key === "1/2")
    return t;
  return t.type === "num" ? num2(t.value.negate()) : op2("neg", t);
}
function alongResidue(ast, n, p, r) {
  const P = new Rational(BigInt(p));
  const Rr = new Rational(BigInt(r));
  const shift = op2("+", op2("*", num2(P), v2(n)), num2(Rr));
  const go = (node) => {
    if (!node.args || !depends2(node, n))
      return node;
    if (node.type === "op" && node.op === "^") {
      const [base, e] = node.args;
      const b = constantRational(base);
      if (b !== null && b.numerator < 0n && depends2(e, n)) {
        const l = linear(e, n);
        const b0 = l ? constantRational(l.b) : null;
        if (l && l.a.denominator === 1n && b0 !== null && b0.denominator === 1n) {
          const parity = (l.a.numerator * BigInt(r) + b0.numerator) % 2n !== 0n;
          const mag = b.abs().equals(ONE3) ? num2(ONE3) : op2("^", num2(b.abs()), e);
          return parity ? op2("neg", mag) : mag;
        }
      }
    }
    if (node.type === "call" && ["sin", "cos", "tan"].includes(node.name) && depends2(node.args[0], n)) {
      const l = piLinear(node.args[0], n);
      if (l) {
        const u0 = simplify3(subst2(node.args[0], n, num2(Rr)));
        const rho = piMultiple(u0);
        if (rho !== null) {
          const c = cosPi(rho);
          const s = cosPi(rho.subtract(new Rational(1n, 2n)));
          if (c && s) {
            if (node.name === "cos")
              return c;
            if (node.name === "sin")
              return s;
            if (!(c.type === "num" && c.value.numerator === 0n))
              return op2("/", s, c);
          }
        }
        return call2(node.name, u0);
      }
    }
    return { ...node, args: node.args.map(go) };
  };
  return simplify3(subst2(go(ast), n, shift));
}

// ../shelf/analytic/src/uniform.js
var NEG = -Infinity;
var POS = Infinity;
var ALL = [NEG, POS];
var isInf2 = (x) => x === NEG || x === POS;
var cmp = (a, b) => a === b ? 0 : a === NEG || b === POS ? -1 : a === POS || b === NEG ? 1 : a.compareTo(b);
var minOf = (...xs) => xs.reduce((m, x) => cmp(x, m) < 0 ? x : m);
var maxOf = (...xs) => xs.reduce((m, x) => cmp(x, m) > 0 ? x : m);
var sgn = (x) => x === POS ? 1 : x === NEG ? -1 : Math.sign(Number(x.numerator));
var addX = (a, b) => isInf2(a) ? a : isInf2(b) ? b : a.add(b);
var mulX = (a, b) => {
  const s = sgn(a) * sgn(b);
  if (s === 0)
    return ZERO3;
  if (isInf2(a) || isInf2(b))
    return s > 0 ? POS : NEG;
  return a.multiply(b);
};
var nonneg = (r) => cmp(r[0], ZERO3) >= 0;
var nonpos = (r) => cmp(r[1], ZERO3) <= 0;
var positive = (r) => cmp(r[0], ZERO3) > 0;
var negative = (r) => cmp(r[1], ZERO3) < 0;
function mulR(a, b) {
  const c = [mulX(a[0], b[0]), mulX(a[0], b[1]), mulX(a[1], b[0]), mulX(a[1], b[1])];
  return [minOf(...c), maxOf(...c)];
}
function recipR(a, info) {
  if (!positive(a) && !negative(a) && info)
    info.partial = true;
  if (positive(a))
    return [isInf2(a[1]) ? ZERO3 : a[1].reciprocal(), a[0].reciprocal()];
  if (negative(a))
    return [a[1].reciprocal(), isInf2(a[0]) ? ZERO3 : a[0].reciprocal()];
  if (nonneg(a) && cmp(a[1], ZERO3) > 0)
    return [isInf2(a[1]) ? ZERO3 : a[1].reciprocal(), POS];
  if (nonpos(a) && cmp(a[0], ZERO3) < 0)
    return [NEG, isInf2(a[0]) ? ZERO3 : a[0].reciprocal()];
  return ALL;
}
function powInt(a, k, info) {
  if (k === 0)
    return [ONE3, ONE3];
  if (k < 0)
    return recipR(powInt(a, -k), info);
  const p = (x) => isInf2(x) ? x === POS || k % 2 === 0 ? POS : NEG : x.pow(k);
  if (k % 2 === 1)
    return [p(a[0]), p(a[1])];
  if (nonneg(a))
    return [p(a[0]), p(a[1])];
  if (nonpos(a))
    return [p(a[1]), p(a[0])];
  return [ZERO3, maxOf(p(a[0]), p(a[1]))];
}
function rangeOf(ast, env, info = {}) {
  const go = (t) => {
    switch (t.type) {
      case "num":
        return [t.value, t.value];
      case "const":
        return t.name === "pi" ? [new Rational(3n), new Rational(22n, 7n)] : t.name === "e" ? [new Rational(2n), new Rational(3n)] : ALL;
      case "var":
        return env[t.name] ?? ALL;
      case "op": {
        const a = go(t.args[0]);
        if (t.op === "neg")
          return [isInf2(a[1]) ? a[1] === POS ? NEG : POS : a[1].negate(), isInf2(a[0]) ? a[0] === NEG ? POS : NEG : a[0].negate()];
        const b = go(t.args[1]);
        switch (t.op) {
          case "+":
            return [a[0] === NEG || b[0] === NEG ? NEG : addX(a[0], b[0]), a[1] === POS || b[1] === POS ? POS : addX(a[1], b[1])];
          case "-":
            return go({ type: "op", op: "+", args: [t.args[0], { type: "op", op: "neg", args: [t.args[1]] }] });
          case "*":
            return mulR(a, b);
          case "/":
            return mulR(a, recipR(b, info));
          case "^": {
            const k = constantRational(t.args[1]);
            if (k !== null && k.denominator === 1n && k.abs().numerator <= 64n)
              return powInt(a, Number(k.numerator), info);
            if (!nonneg(a)) {
              info.partial = true;
              return ALL;
            }
            if (!positive(a) && !nonneg(b))
              info.partial = true;
            if (nonneg(b)) {
              if (cmp(a[1], ONE3) <= 0)
                return [ZERO3, ONE3];
              if (cmp(a[0], ONE3) >= 0)
                return [ONE3, POS];
              return [ZERO3, POS];
            }
            if (nonpos(b)) {
              if (!positive(a))
                return [ZERO3, POS];
              if (cmp(a[0], ONE3) >= 0)
                return [ZERO3, ONE3];
              if (cmp(a[1], ONE3) <= 0)
                return [ONE3, POS];
            }
            return [ZERO3, POS];
          }
        }
        return ALL;
      }
      case "call": {
        const a = go(t.args[0]);
        switch (t.name) {
          case "exp":
            return nonneg(a) ? [ONE3, POS] : nonpos(a) ? [ZERO3, ONE3] : [ZERO3, POS];
          case "log":
          case "ln":
            if (!positive(a))
              info.partial = true;
            if (!positive(a) && !(nonneg(a) && cmp(a[1], ZERO3) > 0))
              return ALL;
            return cmp(a[0], ONE3) >= 0 ? [ZERO3, POS] : cmp(a[1], ONE3) <= 0 ? [NEG, ZERO3] : ALL;
          case "sqrt":
            if (!nonneg(a)) {
              info.partial = true;
              return ALL;
            }
            return cmp(a[1], ONE3) <= 0 ? [ZERO3, ONE3] : cmp(a[0], ONE3) >= 0 ? [ONE3, POS] : [ZERO3, POS];
          case "abs":
            return nonneg(a) ? a : [ZERO3, POS];
          case "sin":
          case "cos":
          case "tanh":
          case "erf":
            return [ONE3.negate(), ONE3];
          case "atan":
            return nonneg(a) ? [ZERO3, new Rational(2n)] : nonpos(a) ? [new Rational(-2n), ZERO3] : [new Rational(-2n), new Rational(2n)];
          case "cosh":
            return [ONE3, POS];
          case "sinh":
            return nonneg(a) ? [ZERO3, POS] : nonpos(a) ? [NEG, ZERO3] : ALL;
        }
        info.partial = true;
        return ALL;
      }
    }
    return ALL;
  };
  return go(ast);
}
function weakSign(ast, env) {
  const info = {};
  const r = rangeOf(ast, env, info);
  if (info.partial)
    return 0;
  return nonneg(r) ? 1 : nonpos(r) ? -1 : 0;
}
function definedOn(ast, env) {
  const info = {};
  rangeOf(ast, env, info);
  return !info.partial;
}
var UNBOUNDED = POS;

// ../shelf/analytic/src/sequences.js
var tenTo2 = (d) => new Rational(1n, 10n ** BigInt(d));
var q3 = (x) => typeof x === "string" || typeof x === "number" && !Number.isInteger(x) ? toRational2(x) : toQ3(x);
var RI = (iv) => iv.toRationalInterval();
var subst3 = (ast, name, by) => {
  if (ast.type === "var")
    return ast.name === name ? by : ast;
  if (ast.args)
    return { ...ast, args: ast.args.map((a) => subst3(a, name, by)) };
  return ast;
};
var depends3 = (ast, name) => freeVariables2(ast).has(name);
var soft = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof AnalyticError2)
      return fallback;
    throw e;
  }
};
var readTerm = (x) => {
  if (typeof x !== "string")
    return toAst3(x);
  let text = x;
  for (let i = 0;i < 8 && text.includes("!"); i++) {
    text = text.replace(/\(([^()]*)\)!/g, "gamma(($1)+1)").replace(/([A-Za-z_]\w*|\d+)!/g, "gamma($1+1)");
  }
  return toAst3(text);
};
var paramEnv = (params) => {
  const env = {};
  for (const [k, val] of Object.entries(evalParams(params ?? {})))
    env[k] = Iv.from(val);
  return env;
};
var NS = [16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384];
function decompose(ast, n, env, bits) {
  const out = { alternating: false, geo: [], gammas: [], rest: [] };
  const linear = (u) => {
    const a = constantRational(simplify3(derivative2(u, n)));
    if (a === null)
      return null;
    return { a, b: simplify3(subst3(u, n, num2(0))) };
  };
  const push = (node, p) => out.rest.push(p === 1 ? node : op2("^", node, num2(p)));
  const walk = (node, p) => {
    if (!depends3(node, n))
      return push(node, p);
    if (node.type === "op") {
      if (node.op === "*")
        return node.args.forEach((a) => walk(a, p));
      if (node.op === "/")
        return walk(node.args[0], p), walk(node.args[1], -p);
      if (node.op === "neg")
        return push(num2(-1), Math.abs(p) % 2), walk(node.args[0], p);
      if (node.op === "^") {
        const [base, e] = node.args;
        const k = constantRational(e);
        if (k !== null && k.denominator === 1n && k.abs().numerator < 64n)
          return walk(base, p * Number(k.numerator));
        if (!depends3(base, n)) {
          const l = linear(e);
          const b = constantRational(base);
          if (l && b !== null && b.numerator < 0n && l.a.denominator === 1n) {
            const b0 = constantRational(l.b);
            if (b0 !== null && b0.denominator === 1n) {
              if (l.a.numerator % 2n !== 0n && p % 2 !== 0)
                out.alternating = !out.alternating;
              if (b0.numerator % 2n !== 0n && p % 2 !== 0)
                out.rest.push(num2(-1));
              if (!b.abs().equals(ONE3))
                walk(op2("^", num2(b.abs()), e), p);
              return;
            }
          }
          const positive = soft(() => gt(encloseAst2(base, env, bits).lo, ZERO3), false);
          if (l && b !== null && b.equals(ONE3))
            return;
          if (l && positive) {
            out.geo.push({ base, alpha: l.a.multiply(new Rational(BigInt(p))) });
            return push(op2("^", base, l.b), p);
          }
        }
      }
    }
    if (node.type === "call" && node.name === "exp") {
      const l = linear(node.args[0]);
      if (l) {
        out.geo.push({ base: { type: "const", name: "e" }, alpha: l.a.multiply(new Rational(BigInt(p))) });
        return push(call2("exp", l.b), p);
      }
    }
    if (node.type === "call" && node.name === "gamma") {
      const l = linear(node.args[0]);
      if (l && l.a.denominator === 1n && l.a.numerator > 0n && l.a.numerator <= 6n) {
        out.gammas.push({ s: Number(l.a.numerator), u: node.args[0], power: p });
        return;
      }
    }
    return push(node, p);
  };
  walk(ast, 1);
  const rest = out.rest.length ? simplify3(out.rest.reduce((a, b) => op2("*", a, b))) : num2(1);
  let Q = Iv.point(ONE3);
  for (const g of out.geo) {
    const exact = constantRational(op2("^", g.base, num2(g.alpha)));
    Q = Q.mul(exact !== null ? Iv.point(exact) : encloseAst2(op2("^", g.base, num2(g.alpha)), env, bits));
  }
  let gammaRatio = num2(1);
  for (const g of out.gammas) {
    let poly = num2(1);
    for (let j = 0;j < g.s; j++)
      poly = op2("*", poly, op2("+", g.u, num2(j)));
    gammaRatio = g.power >= 0 ? op2("*", gammaRatio, op2("^", poly, num2(g.power))) : op2("/", gammaRatio, op2("^", poly, num2(-g.power)));
  }
  const hasGamma = out.gammas.length > 0;
  const plain = !hasGamma && (out.geo.length === 0 || Q.isPoint && Q.lo.equals(ONE3));
  const ratioRest = simplify3(op2("*", gammaRatio, op2("/", subst3(rest, n, op2("+", v2(n), num2(1))), rest)));
  return { alternating: out.alternating, Q, rest, ratioRest, hasGamma, plain, geo: out.geo };
}
function exactAt(ast, n, k) {
  const go = (t) => {
    switch (t.type) {
      case "num":
        return t.value;
      case "var":
        return t.name === n ? k : null;
      case "op": {
        const a = t.args.map(go);
        if (a.some((x) => x === null))
          return null;
        switch (t.op) {
          case "+":
            return a[0].add(a[1]);
          case "-":
            return a[0].subtract(a[1]);
          case "*":
            return a[0].multiply(a[1]);
          case "/":
            return a[1].numerator === 0n ? null : a[0].divide(a[1]);
          case "neg":
            return a[0].negate();
          case "^": {
            if (a[1].denominator !== 1n)
              return null;
            const e = Number(a[1].numerator);
            if (Math.abs(e) > 1e5 || e <= 0 && a[0].numerator === 0n)
              return null;
            return a[0].pow(e);
          }
        }
        return null;
      }
      case "call": {
        if (t.name === "gamma" && t.args.length === 1) {
          const a = go(t.args[0]);
          if (a !== null && a.denominator === 1n && a.numerator > 0n && a.numerator < 3000n)
            return new Rational(factorial3(Number(a.numerator) - 1));
        }
        if (t.name === "abs" && t.args.length === 1) {
          const a = go(t.args[0]);
          return a === null ? null : a.abs();
        }
        return null;
      }
    }
    return null;
  };
  return go(ast);
}
function onRays(n, env, bits, from, f, list = NS) {
  for (const N of list) {
    if (N < from)
      continue;
    const ctx = rayContext(n, env, new Rational(BigInt(N)), bits);
    try {
      const r = f(ctx, N);
      if (r !== undefined)
        return r;
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
    }
  }
  return null;
}
function supOnRay(ast, ctx) {
  const node = nodeAt(ast, ctx);
  const s = signE(node.e);
  if (s > 0)
    refuse5("unbounded", "grows without bound");
  if (s === 0)
    return spread(node, ctx).mag;
  return envAt(upperEnv(node, ctx), ctx);
}
function signOnRay(ast, ctx) {
  const node = nodeAt(ast, ctx);
  if (node.osc && node.L.containsZero())
    return 0;
  const S = spread(node, ctx);
  return gt(S.lo, ZERO3) ? 1 : lt(S.hi, ZERO3) ? -1 : 0;
}
function chainSign(H, n, ctx, depth = 0) {
  const node = nodeAt(H, ctx);
  if (!(node.osc && node.L.containsZero())) {
    const S = spread(node, ctx);
    if (gt(S.lo, ZERO3))
      return 1;
    if (lt(S.hi, ZERO3))
      return -1;
  }
  const decays = signE(node.e) < 0 || !node.osc && node.r && node.L.mag.numerator === 0n && signE(addE(node.e, node.r.e)) < 0;
  if (!decays || depth >= 4)
    return 0;
  upperEnv(node, ctx);
  return -chainSign(simplify3(derivative2(H, n)), n, ctx, depth + 1);
}
function logTree(ast) {
  if (ast.type === "op" && ast.op === "*")
    return op2("+", logTree(ast.args[0]), logTree(ast.args[1]));
  if (ast.type === "op" && ast.op === "/")
    return op2("-", logTree(ast.args[0]), logTree(ast.args[1]));
  if (ast.type === "op" && ast.op === "^")
    return op2("*", ast.args[1], call2("log", ast.args[0]));
  if (ast.type === "call" && ast.name === "exp")
    return ast.args[0];
  return call2("log", ast);
}
var describeLimit = (L) => L === Infinity ? "∞" : L === -Infinity ? "-∞" : L.low.equals(L.high) ? `${L.low}` : `about ${L.low.add(L.high).divide(TWO3).toNumber()}`;
function ratioLimit(d, n, env, bits) {
  return onRays(n, env, bits, 0, (ctx) => {
    const node = nodeAt(d.ratioRest, ctx);
    const s = signE(node.e);
    if (s > 0)
      return { kind: "infinite" };
    if (s < 0) {
      upperEnv(node, ctx);
      return { kind: "finite", iv: Iv.point(ZERO3) };
    }
    if (node.osc && !node.L.isPoint)
      return;
    spread(node, ctx);
    const L = node.L.mul(d.Q);
    return { kind: "finite", iv: new Iv(L.mig, L.mag) };
  });
}

class Sequence {
  constructor(term, { variable: n = "n", from = 1, params = {} } = {}) {
    this.ast = readTerm(term);
    this.variable = n;
    this.from = from;
    this.params = Object.freeze({ ...params });
    for (const name of freeVariables2(this.ast))
      if (name !== n && !(name in params))
        refuse5("unbound", `${name} has no value: pass it in params, or set variable`);
    Object.freeze(this);
  }
  toString() {
    return format2(this.ast);
  }
  get #env() {
    return paramEnv(this.params);
  }
  term(k, { digits = 20 } = {}) {
    const K = new Rational(BigInt(k));
    const exact = Object.keys(this.params).length ? null : exactAt(this.ast, this.variable, K);
    if (exact !== null)
      return exact;
    return RI(encloseAst2(this.ast, { ...this.#env, [this.variable]: Iv.point(K) }, bitsForDigits2(digits) + 16));
  }
  terms(count = 10, opts) {
    return Array.from({ length: count }, (_, i) => this.term(this.from + i, opts));
  }
  limit({ digits = 20 } = {}) {
    const bits = bitsForDigits2(digits) + 24;
    const f = new AnalyticFunction2(this.ast, { variable: this.variable, params: this.params });
    try {
      return f.limit("inf", { digits });
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      const d = soft(() => decompose(this.ast, this.variable, this.#env, bits));
      const L = d && !d.plain ? ratioLimit(d, this.variable, this.#env, bits) : null;
      if (L?.kind === "finite" && lt(L.iv.hi, ONE3))
        return new RationalInterval(ZERO3, ZERO3);
      if (L && (L.kind === "infinite" || gt(L.iv.lo, ONE3)) && !d.alternating) {
        const s = onRays(this.variable, this.#env, bits, 0, (ctx) => soft(() => signOnRay(d.rest, ctx), 0) || (positiveShape(d.rest, ctx) ? 1 : undefined));
        if (s)
          return s > 0 ? Infinity : -Infinity;
      }
      const acc = soft(() => accumulation(this, { digits }));
      if (acc) {
        if (acc.converges)
          return acc.limsup;
        refuse5("no-limit", `no limit: the terms oscillate, with lim sup ${showValue(acc.limsup)} and lim inf ${showValue(acc.liminf)} (${acc.subsequences.map((u) => `${u.along} tends to ${showValue(u.limit)}`).join("; ")})`);
      }
      const per = periodOf(this.ast, this.variable);
      if (per.blocker)
        refuse5("no-limit", `no limit could be proven: ${per.blocker}, so the terms are not split into subsequences (${e.message})`);
      throw e;
    }
  }
  monotone({ digits = 20 } = {}) {
    const bits = bitsForDigits2(digits) + 24;
    const n = this.variable;
    const env = this.#env;
    const da = simplify3(derivative2(this.ast, n));
    if (da.type === "num" && da.value.numerator === 0n)
      return { direction: "constant", from: this.from, proven: `for every n ≥ ${this.from}` };
    let found = onRays(n, env, bits, this.from, (ctx, N) => {
      const s = signOnRay(da, ctx);
      return s ? { s, N } : undefined;
    }, [4, 8, ...NS]);
    found ??= onRays(n, env, bits, this.from, (ctx, N) => {
      const s = chainSign(da, n, ctx);
      return s ? { s, N } : undefined;
    }, [4, 8, ...NS]);
    let how = null;
    if (!found) {
      const logDa = soft(() => simplify3(derivative2(logTree(this.ast), n)));
      found = logDa && onRays(n, env, bits, this.from, (ctx, N) => {
        if (!positiveShape(this.ast, ctx))
          return;
        const s = chainSign(logDa, n, ctx);
        return s ? { s, N } : undefined;
      }, [4, 8, ...NS]);
      if (found)
        how = `(log a)′ = ${format2(logDa)} tends to 0 and is ${found.s > 0 ? "decreasing" : "increasing"} for x ≥ ${found.N}, so it is ${found.s > 0 ? "positive" : "negative"} there`;
    }
    if (!found)
      return refuse5("undecided", `no ray was found on which ${format2(this.ast)} is proven monotone`);
    let N = found.N;
    let next = Iv.from(this.term(N, { digits }));
    while (N > this.from) {
      const here = soft(() => Iv.from(this.term(N - 1, { digits })));
      if (!here)
        break;
      const ok = found.s > 0 ? lt(here.hi, next.lo) : gt(here.lo, next.hi);
      if (!ok)
        break;
      next = here;
      N -= 1;
    }
    return { direction: found.s > 0 ? "increasing" : "decreasing", from: N, proven: `for every n ≥ ${N}`, ...how ? { reason: how } : {} };
  }
  bounds({ digits = 20 } = {}) {
    const bits = bitsForDigits2(digits) + 24;
    const n = this.variable;
    const env = this.#env;
    const tail = onRays(n, env, bits, this.from, (ctx, N) => {
      const node = nodeAt(this.ast, ctx);
      const s = signE(node.e);
      if (s > 0) {
        const sg = signOnRay(this.ast, ctx);
        if (!sg)
          return;
        return { N, unbounded: sg };
      }
      if (s === 0)
        return { N, iv: spread(node, ctx) };
      const m = envAt(upperEnv(node, ctx), ctx);
      const sg = soft(() => signOnRay(this.ast, ctx), 0);
      if (!sg && N < 64)
        return;
      return { N, iv: sg > 0 ? new Iv(ZERO3, m) : sg < 0 ? new Iv(m.negate(), ZERO3) : new Iv(m.negate(), m) };
    }, [4, 8, ...NS]);
    if (!tail)
      return refuse5("undecided", `no bound on ${format2(this.ast)} was proven`);
    let lo = tail.iv?.lo ?? null;
    let hi = tail.iv?.hi ?? null;
    for (let k = this.from;k < tail.N; k++) {
      const t = Iv.from(this.term(k, { digits }));
      if (lo === null || lt(t.lo, lo))
        lo = t.lo;
      if (hi === null || gt(t.hi, hi))
        hi = t.hi;
    }
    if (tail.unbounded > 0)
      hi = null;
    if (tail.unbounded < 0)
      lo = null;
    return { lower: lo, upper: hi, bounded: lo !== null && hi !== null };
  }
  series() {
    return new Series(this.ast, { variable: this.variable, from: this.from, params: this.params });
  }
}
var sequence = (term, opts) => new Sequence(term, opts);

class RecursiveSequence {
  constructor(next, { start, variable: x = "x", params = {} } = {}) {
    if (start === undefined)
      refuse5("bad-sequence", "a recursive sequence needs start: its first term");
    this.ast = toAst3(next);
    this.variable = x;
    this.start = q3(start);
    this.params = Object.freeze({ ...params });
    Object.freeze(this);
  }
  toString() {
    return `${this.variable} -> ${format2(this.ast)}, starting at ${this.start}`;
  }
  terms(count = 10, { digits = 30, maxDigits = 300 } = {}) {
    const bits = bitsForDigits2(digits) + 16;
    const env = paramEnv(this.params);
    const exactOK = !Object.keys(this.params).length;
    const out = [this.start];
    let exact = this.start;
    let iv = Iv.point(this.start);
    for (let i = 1;i < count; i++) {
      if (exact !== null) {
        const nextExact = exactOK ? exactAt(this.ast, this.variable, exact) : null;
        if (nextExact !== null && nextExact.denominator.toString().length + nextExact.numerator.toString().length <= maxDigits) {
          exact = nextExact;
          iv = Iv.point(exact);
          out.push(exact);
          continue;
        }
        exact = null;
      }
      iv = encloseAst2(this.ast, { ...env, [this.variable]: iv }, bits).roundOut(bits);
      out.push(RI(iv));
    }
    return out;
  }
  fixedPoints(interval, { digits = 20 } = {}) {
    const x = this.variable;
    const bits = bitsForDigits2(digits) + 24;
    const env = paramEnv(this.params);
    const dg = simplify3(derivative2(this.ast, x));
    const found = zeros4(simplify3(op2("-", this.ast, v2(x))), interval, { variable: x, params: this.params, digits }).exact();
    return found.filter((z) => z.lo !== undefined).map((z) => {
      const at = new Iv(q3(z.lo), q3(z.hi));
      const m = soft(() => encloseAst2(dg, { ...env, [x]: at }, bits));
      const kind = !m ? "neutral or undecided" : lt(m.mag, ONE3) ? "attracting" : gt(m.mig, ONE3) ? "repelling" : "neutral or undecided";
      return { point: RI(at), multiplier: m ? RI(m) : null, kind, unique: z.unique ?? null };
    });
  }
  limit(interval, { digits = 20, maxSteps = 400 } = {}) {
    const x = this.variable;
    const bits = bitsForDigits2(digits) + 32;
    const env = paramEnv(this.params);
    const dg = simplify3(derivative2(this.ast, x));
    const basins = [];
    for (const p of this.fixedPoints(interval, { digits })) {
      if (p.kind !== "attracting")
        continue;
      const P = Iv.from(p.point);
      for (let j = 1;j <= 40; j++) {
        const d = new Rational(1n, 1n << BigInt(j));
        const I = new Iv(P.lo.subtract(d), P.hi.add(d));
        const slope = soft(() => encloseAst2(dg, { ...env, [x]: I }, bits));
        if (!slope || !lt(slope.mag, ONE3))
          continue;
        const image = soft(() => encloseAst2(this.ast, { ...env, [x]: P }, bits).add(slope.mul(I.sub(P))));
        if (image && I.contains(image)) {
          basins.push({ p, I, rate: slope.mag });
          break;
        }
      }
    }
    if (!basins.length)
      return refuse5("undecided", "no attracting fixed point with a proven basin was found in the interval");
    let X = Iv.point(this.start);
    for (let k = 0;k <= maxSteps; k++) {
      const hit = basins.find((b) => b.I.contains(X));
      if (hit)
        return { limit: hit.p.point, enters: k, rate: hit.rate, basin: RI(hit.I) };
      const next = soft(() => encloseAst2(this.ast, { ...env, [x]: X }, bits).roundOut(bits));
      if (!next)
        return refuse5("undefined", `the recursion is undefined at term ${k + 1}`);
      X = next;
    }
    return refuse5("undecided", `no term among the first ${maxSteps} was proven to lie in the basin of a fixed point`);
  }
}
var recursive = (next, opts) => new RecursiveSequence(next, opts);
var verdict = (test, v, reason, more = {}) => ({ test, verdict: v, reason, ...more });

class Series {
  #d = null;
  constructor(term, { variable: n = "n", from = 1, params = {} } = {}) {
    this.ast = readTerm(term);
    this.variable = n;
    this.from = from;
    this.params = Object.freeze({ ...params });
    for (const name of freeVariables2(this.ast))
      if (name !== n && !(name in params))
        refuse5("unbound", `${name} has no value: pass it in params, or set variable`);
  }
  toString() {
    return `sum of ${format2(this.ast)} for ${this.variable} from ${this.from}`;
  }
  get #env() {
    return paramEnv(this.params);
  }
  #parts(bits = 96) {
    this.#d ??= decompose(this.ast, this.variable, this.#env, bits);
    return this.#d;
  }
  term(k, opts) {
    return new Sequence(this.ast, { variable: this.variable, from: this.from, params: this.params }).term(k, opts);
  }
  #termIv(k, bits) {
    const K = new Rational(BigInt(k));
    const exact = Object.keys(this.params).length ? null : exactAt(this.ast, this.variable, K);
    return exact !== null ? Iv.point(exact) : encloseAst2(this.ast, { ...this.#env, [this.variable]: Iv.point(K) }, bits);
  }
  #partialIv(N, bits) {
    let sum = Iv.point(ZERO3);
    for (let k = this.from;k <= N; k++) {
      sum = sum.add(this.#termIv(k, bits));
      if (N - this.from > 48)
        sum = sum.roundOut(bits + 32);
    }
    return sum;
  }
  partial(N, { digits = 20 } = {}) {
    const sum = this.#partialIv(N, bitsForDigits2(digits) + 32);
    return sum.isPoint ? sum.lo : RI(sum);
  }
  divergenceTest({ digits = 20 } = {}) {
    const name = "nth term";
    let L;
    try {
      L = new Sequence(this.#absAst(), { variable: this.variable, from: this.from, params: this.params }).limit({ digits });
    } catch (e) {
      if (!(e instanceof AnalyticError2))
        throw e;
      return verdict(name, "inconclusive", `the limit of the terms was not found (${e.message})`);
    }
    if (L === Infinity || L === -Infinity)
      return verdict(name, "divergent", "the terms grow without bound", { limit: L });
    if (gt(L.low, ZERO3))
      return verdict(name, "divergent", `|a(n)| tends to ${describeLimit(L)}, which is not 0`, { limit: L });
    if (L.low.equals(ZERO3) && L.high.equals(ZERO3))
      return verdict(name, "inconclusive", "the terms tend to 0, which every convergent series does and some divergent ones do", { limit: L });
    return verdict(name, "inconclusive", "the limit of the terms could not be told from 0", { limit: L });
  }
  #absAst() {
    const d = this.#parts();
    let ast = call2("abs", d.rest);
    for (const g of d.geo)
      ast = op2("*", ast, op2("^", g.base, op2("*", num2(g.alpha), v2(this.variable))));
    return d.hasGamma ? this.ast : simplify3(ast);
  }
  ratioTest({ digits = 20 } = {}) {
    const bits = bitsForDigits2(digits) + 24;
    const d = this.#parts();
    const L = ratioLimit(d, this.variable, this.#env, bits);
    if (!L)
      return verdict("ratio", "inconclusive", "the limit of |a(n+1)/a(n)| was not found");
    if (L.kind === "infinite")
      return verdict("ratio", "divergent", "|a(n+1)/a(n)| grows without bound", { limit: Infinity });
    const limit = RI(L.iv);
    const text = describeLimit(limit);
    if (lt(L.iv.hi, ONE3))
      return verdict("ratio", "convergent", `|a(n+1)/a(n)| tends to ${text}, which is below 1: the series converges absolutely`, { limit });
    if (gt(L.iv.lo, ONE3))
      return verdict("ratio", "divergent", `|a(n+1)/a(n)| tends to ${text}, which is above 1`, { limit });
    return verdict("ratio", "inconclusive", `|a(n+1)/a(n)| tends to ${text}: the test says nothing at 1`, { limit });
  }
  rootTest({ digits = 20 } = {}) {
    const bits = bitsForDigits2(digits) + 24;
    const d = this.#parts();
    if (d.hasGamma)
      return verdict("root", "inconclusive", "the nth root of a factorial is not followed here: use the ratio test");
    const n = this.variable;
    const k = onRays(n, this.#env, bits, 0, (ctx) => {
      const node = nodeAt(d.rest, ctx);
      if (node.osc || node.L.containsZero())
        return;
      spread(node, ctx);
      return { k: node.e.k };
    });
    if (!k)
      return verdict("root", "inconclusive", "the limit of |a(n)|^(1/n) was not found");
    const L = d.Q.mul(encloseAst2(call2("exp", num2(k.k)), {}, bits));
    const limit = RI(L);
    const text = describeLimit(limit);
    if (lt(L.hi, ONE3))
      return verdict("root", "convergent", `|a(n)|^(1/n) tends to ${text}, which is below 1: the series converges absolutely`, { limit });
    if (gt(L.lo, ONE3))
      return verdict("root", "divergent", `|a(n)|^(1/n) tends to ${text}, which is above 1`, { limit });
    return verdict("root", "inconclusive", `|a(n)|^(1/n) tends to ${text}: the test says nothing at 1`, { limit });
  }
  comparisonTest({ digits = 20 } = {}) {
    const bits = bitsForDigits2(digits) + 24;
    const d = this.#parts();
    if (!d.plain)
      return verdict("comparison", "inconclusive", "the term has powers of n in an exponent or factorials: use the ratio test");
    const n = this.variable;
    const r = onRays(n, this.#env, bits, 0, (ctx) => {
      const node = nodeAt(d.rest, ctx);
      const ub = upperEnv(node, ctx);
      const leading = !node.osc && !node.L.containsZero();
      if (!leading && !(lt(ub.e.p, ONE3.negate()) || ub.e.k.numerator < 0n || ub.e.p.equals(ONE3.negate()) && lt(ub.e.m, ONE3.negate())))
        return;
      if (leading)
        spread(node, ctx);
      return { e: leading ? node.e : ub.e, L: leading ? node.L : null, C: ub.C };
    });
    if (!r)
      return verdict("comparison", "inconclusive", "no comparison with a power of n was proven");
    const part = (x, s) => x.numerator === 0n ? "" : s(x.denominator === 1n ? `${x.numerator}` : `(${x})`);
    const like = [part(r.e.k, (t) => `exp(${t}*${n})`), part(r.e.p, (t) => t === "1" ? n : `${n}^${t}`), part(r.e.m, (t) => t === "1" ? `log(${n})` : `log(${n})^${t}`)].filter(Boolean).join("*") || "1";
    const converges = r.e.k.numerator < 0n || r.e.k.numerator === 0n && (lt(r.e.p, ONE3.negate()) || r.e.p.equals(ONE3.negate()) && lt(r.e.m, ONE3.negate()));
    const more = { like, exponent: r.e.p, log: r.e.m, coefficient: r.L ? RI(r.L) : null };
    if (converges)
      return verdict("comparison", "convergent", r.L ? `|a(n)| behaves like ${describeLimit(RI(new Iv(r.L.mig, r.L.mag)))}·${like}, and the sum of ${like} converges: the series converges absolutely` : `|a(n)| is at most a constant times ${like}, and the sum of ${like} converges: the series converges absolutely`, more);
    if (r.L)
      return verdict("comparison", "divergent", `|a(n)| behaves like ${describeLimit(RI(new Iv(r.L.mig, r.L.mag)))}·${like}, and the sum of ${like} diverges${d.alternating ? ": the series does not converge absolutely" : ""}`, { ...more, absoluteOnly: d.alternating });
    return verdict("comparison", "inconclusive", "only an upper bound was found, and it is not summable", more);
  }
  integralTest({ digits = 20 } = {}) {
    const bits = bitsForDigits2(digits) + 24;
    const d = this.#parts();
    if (!d.plain || d.alternating)
      return verdict("integral", "inconclusive", "the test needs a positive decreasing function of n; this term alternates or has n in an exponent");
    const n = this.variable;
    const da = simplify3(derivative2(d.rest, n));
    const r = onRays(n, this.#env, bits, this.from, (ctx, N) => {
      if (signOnRay(d.rest, ctx) <= 0 || signOnRay(da, ctx) >= 0)
        return;
      const tail = tailOf(nodeAt(d.rest, ctx), ctx, format2(d.rest));
      return { N, tail };
    });
    if (!r)
      return verdict("integral", "inconclusive", "the term was not proven positive and decreasing on a ray");
    if (r.tail.kind === "diverges")
      return verdict("integral", "divergent", `the term is positive and decreasing for ${n} ≥ ${r.N}, and its integral from ${r.N} to ∞ diverges`, { from: r.N });
    return verdict("integral", "convergent", `the term is positive and decreasing for ${n} ≥ ${r.N}, and its integral from ${r.N} to ∞ converges`, { from: r.N, integral: RI(r.tail.iv) });
  }
  alternatingTest({ digits = 20 } = {}) {
    const bits = bitsForDigits2(digits) + 24;
    const d = this.#parts();
    if (!d.alternating)
      return verdict("alternating", "inconclusive", "the signs of the terms do not alternate as (-1)^n");
    const r = this.#decreasingToZero(d, bits);
    if (!r)
      return verdict("alternating", "inconclusive", "the sizes of the terms were not proven to decrease to 0");
    return verdict("alternating", "convergent", `the signs alternate and |a(n)| decreases to 0 for ${this.variable} ≥ ${r.N}; the error after N terms is below the next term`, { from: r.N });
  }
  termsForError(eps, { digits = 20 } = {}) {
    const e = toQ3(eps);
    if (e.numerator <= 0n)
      refuse5("bad-argument", "ε must be positive");
    const t = this.alternatingTest({ digits });
    if (t.verdict !== "convergent")
      refuse5("not-alternating", `termsForError needs an alternating series whose terms are proven to decrease to 0 (${t.reason})`);
    const n0 = Math.max(t.from ?? this.from, this.from + 1);
    const small = (k) => {
      for (let bits = bitsForDigits2(digits) + 24;bits <= 8192; bits *= 2) {
        const a = this.#termIv(k, bits);
        if (le(a.mag, e))
          return true;
        if (gt(a.mig, e))
          return false;
      }
      refuse5("precision", `|a(${k})| is too close to ε to decide`);
    };
    let lo = n0 - 1;
    let hi = n0;
    while (!small(hi)) {
      lo = hi;
      hi = hi + Math.max(1, hi - n0 + 1);
      if (hi > 2 ** 52)
        refuse5("budget", "the terms stay above ε for every index tried");
    }
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (small(mid))
        hi = mid;
      else
        lo = mid;
    }
    const last = hi - 1;
    const bound = this.#termIv(hi, bitsForDigits2(digits) + 24);
    return { terms: last - this.from + 1, last, bound: bound.isPoint ? bound.lo.abs() : RI(new Iv(bound.mig, bound.mag)), from: n0, reason: `|a(n)| decreases to 0 for ${this.variable} ≥ ${t.from}, so the error after ${this.variable} = ${last} is below |a(${hi})| ≤ ${e}` };
  }
  #decreasingToZero(d, bits, from = this.from) {
    const n = this.variable;
    return onRays(n, this.#env, bits, from, (ctx, N) => {
      if (d.plain) {
        const node = nodeAt(d.rest, ctx);
        if (signE(node.e) >= 0)
          return;
        upperEnv(node, ctx);
        const sg = signOnRay(d.rest, ctx);
        if (!sg)
          return;
        const slope = signOnRay(simplify3(derivative2(d.rest, n)), ctx);
        return slope === -sg ? { N } : undefined;
      }
      const rho = d.Q.mag.multiply(supOnRay(d.ratioRest, ctx));
      return lt(rho, ONE3) ? { N, rho } : undefined;
    });
  }
  tests(opts) {
    return [this.divergenceTest(opts), this.ratioTest(opts), this.rootTest(opts), this.comparisonTest(opts), this.integralTest(opts), this.alternatingTest(opts)];
  }
  convergence(opts = {}) {
    const d = this.#parts();
    const first = d.plain ? [this.comparisonTest(opts)] : [this.ratioTest(opts), this.rootTest(opts)];
    for (const t of first)
      if (t.verdict === "convergent")
        return { convergence: "absolutely convergent", by: t.test, reason: t.reason, test: t };
    const div = [...first.filter((t) => !t.absoluteOnly), this.divergenceTest(opts)].find((t) => t.verdict === "divergent");
    if (div)
      return { convergence: "divergent", by: div.test, reason: div.reason, test: div };
    const alt = this.alternatingTest(opts);
    if (alt.verdict === "convergent") {
      const absDiverges = first.find((t) => t.verdict === "divergent");
      if (absDiverges)
        return { convergence: "conditionally convergent", by: "alternating", reason: `${alt.reason}; and ${absDiverges.reason}`, test: alt };
      return { convergence: "convergent", by: "alternating", reason: `${alt.reason} (whether it converges absolutely was not decided)`, test: alt };
    }
    const integral = this.integralTest(opts);
    if (integral.verdict !== "inconclusive")
      return { convergence: integral.verdict === "convergent" ? "absolutely convergent" : "divergent", by: "integral", reason: integral.reason, test: integral };
    return { convergence: "undecided", by: null, reason: "no test decided" };
  }
  #tail(N, ctx, d, bits) {
    const n = this.variable;
    const env = this.#env;
    if (!d.plain) {
      const rho = d.Q.mag.multiply(supOnRay(d.ratioRest, ctx));
      if (!lt(rho, ONE3))
        refuse5("larger-x", "the ratio is not yet below 1");
      const first = this.#termIv(N + 1, bits);
      if (d.alternating) {
        return { iv: first.hull(Iv.point(ZERO3)), by: "alternating series bound: the tail lies between 0 and its first term" };
      }
      const U = first.mag.divide(ONE3.subtract(rho));
      const sg = signOnRay(d.rest, ctx);
      return { iv: sg > 0 ? new Iv(first.lo, U) : sg < 0 ? new Iv(U.negate(), first.hi) : new Iv(U.negate(), U), by: `ratio bound: |a(n+1)/a(n)| ≤ ${rho.toNumber().toPrecision(4)} from n = ${N}, so the tail is at most |a(${N + 1})|/(1 − ratio)` };
    }
    const a = d.rest;
    if (d.alternating) {
      const node = nodeAt(a, ctx);
      if (signE(node.e) >= 0)
        refuse5("divergent", "the terms do not tend to 0");
      upperEnv(node, ctx);
      const sg = signOnRay(a, ctx);
      const slope = signOnRay(simplify3(derivative2(a, n)), ctx);
      if (!sg || slope !== -sg)
        refuse5("larger-x", "the sizes are not yet decreasing");
      const first = this.#termIv(N + 1, bits);
      const convex = soft(() => signOnRay(simplify3(derivative2(derivative2(a, n), n)), ctx) === sg, false);
      if (convex) {
        const prev = this.#termIv(N, bits);
        return { iv: first.scale(HALF2).hull(prev.scale(HALF2).neg()), by: `alternating series with convex sizes: the tail lies between a(${N + 1})/2 and −a(${N})/2` };
      }
      return { iv: first.hull(Iv.point(ZERO3)), by: "alternating series bound: the tail lies between 0 and its first term" };
    }
    const node = nodeAt(a, ctx);
    const sg = signOnRay(a, ctx);
    const d1 = simplify3(derivative2(a, n));
    if (sg && signOnRay(d1, ctx) === -sg) {
      const tail = tailOf(node, ctx, format2(a));
      if (tail.kind === "diverges")
        refuse5("divergent", "the integral test shows the series diverges");
      if (!tail.loose) {
        const I = tail.iv;
        const aN = this.#termIv(N, bits);
        const convex = soft(() => signOnRay(simplify3(derivative2(d1, n)), ctx) === sg, false);
        if (convex) {
          const half = quad1(a, n, env, new Rational(BigInt(N)), new Rational(BigInt(2 * N + 1), 2n), { tol: new Rational(1n, 1n << BigInt(bits - 8)), bits }).iv;
          const lo = I.sub(aN.scale(HALF2));
          const hi = I.sub(half);
          const iv = sg > 0 ? new Iv(lo.lo, hi.hi) : new Iv(hi.lo, lo.hi);
          return { iv, by: `integral bounds for a convex term: the tail lies between ∫ from ${N} to ∞ minus a(${N})/2 and ∫ from ${N} + 1/2 to ∞` };
        }
        const iv = sg > 0 ? new Iv(I.lo.subtract(aN.hi), I.hi) : new Iv(I.lo, I.hi.subtract(aN.lo));
        return { iv, by: `integral test bounds: the tail lies between ∫ from ${N + 1} to ∞ and ∫ from ${N} to ∞` };
      }
    }
    const ub = upperEnv(node, ctx);
    if (!decreasing(ub.e, ctx))
      refuse5("larger-x", "the bound is not yet decreasing");
    if (!(ub.e.k.numerator < 0n || lt(ub.e.p, ONE3.negate()) || ub.e.p.equals(ONE3.negate()) && lt(ub.e.m, ONE3.negate())))
      refuse5("undecided", "the bound on the terms is not summable");
    const U = tailUpper(ub, ctx);
    return { iv: new Iv(U.negate(), U), by: `comparison: |a(n)| is below a multiple of a summable power from n = ${N}, and the tail is below its integral` };
  }
  sum({ digits = 8, maxTerms = 8192 } = {}) {
    const bits = Math.max(96, bitsForDigits2(digits) + 48);
    const d = this.#parts();
    const tol = tenTo2(digits);
    let best = null;
    let why = null;
    for (const N of NS) {
      if (N < this.from || N > maxTerms)
        continue;
      const ctx = rayContext(this.variable, this.#env, new Rational(BigInt(N)), bits);
      let t;
      try {
        t = this.#tail(N, ctx, d, bits);
      } catch (e) {
        if (!(e instanceof AnalyticError2))
          throw e;
        why = e;
        if (e.code === "divergent")
          break;
        continue;
      }
      best = { N, ...t };
      if (le(t.iv.width, tol))
        break;
    }
    if (!best) {
      const c = this.convergence();
      if (c.convergence === "divergent")
        return refuse5("divergent", `the series diverges (${c.by} test: ${c.reason})`);
      return refuse5("undecided", `no bound on the tail of the series was proven${why ? ` (${why.message})` : ""}`);
    }
    const partial = this.#partialIv(best.N, bits);
    const total = partial.add(best.iv);
    return { enclosure: RI(total), terms: best.N - this.from + 1, upTo: best.N, partial: partial.isPoint ? partial.lo : RI(partial), tail: RI(best.iv), by: best.by, met: le(total.width, tol) };
  }
}
var sum = (term, opts) => new Series(term, opts);

class PowerSeries {
  constructor(coefficient, { index = "n", from = 0, centre = 0, variable: x = "x" } = {}) {
    this.coefficientAst = readTerm(coefficient);
    this.index = index;
    this.from = from;
    this.centre = q3(centre);
    this.variable = x;
    Object.freeze(this);
  }
  toString() {
    const h = this.centre.numerator === 0n ? this.variable : `(${this.variable} - ${this.centre})`;
    return `sum of (${format2(this.coefficientAst)})*${h}^${this.index} for ${this.index} from ${this.from}`;
  }
  coefficient(k, opts) {
    return new Sequence(this.coefficientAst, { variable: this.index }).term(k, opts);
  }
  radius({ digits = 20 } = {}) {
    const t = new Series(this.coefficientAst, { variable: this.index, from: this.from }).ratioTest({ digits });
    if (t.limit === undefined)
      return refuse5("undecided", `the radius of convergence was not found: ${t.reason}`);
    if (t.limit === Infinity)
      return { radius: 0, limit: Infinity, by: "ratio" };
    if (t.limit.high.numerator === 0n)
      return { radius: Infinity, limit: t.limit, by: "ratio" };
    if (t.limit.low.numerator === 0n)
      return refuse5("undecided", "the limit of |c(n+1)/c(n)| could not be told from 0");
    return { radius: new RationalInterval(t.limit.high.reciprocal(), t.limit.low.reciprocal()), limit: t.limit, by: "ratio" };
  }
  at(x) {
    const h = q3(x).subtract(this.centre);
    return new Series(op2("*", this.coefficientAst, op2("^", num2(h), v2(this.index))), { variable: this.index, from: this.from });
  }
  interval(opts = {}) {
    const r = this.radius(opts);
    const c = this.centre;
    if (r.radius === Infinity)
      return { radius: Infinity, left: null, right: null, text: "(-inf, inf)" };
    if (r.radius === 0)
      return { radius: 0, left: null, right: null, text: `{${c}}` };
    if (!r.radius.low.equals(r.radius.high))
      return { radius: r.radius, left: null, right: null, text: `centre ${c}, radius about ${r.radius.low.toNumber()}; the ends were not examined because the radius is not an exact rational` };
    const R = r.radius.low;
    const end = (point) => ({ point, ...this.at(point).convergence(opts) });
    const left = end(c.subtract(R));
    const right = end(c.add(R));
    const closed = (e) => /convergent/.test(e.convergence) && e.convergence !== "undecided";
    const mark = (e, open, shut) => e.convergence === "undecided" ? "?" : closed(e) ? shut : open;
    return { radius: R, left, right, text: `${mark(left, "(", "[")}${left.point}, ${right.point}${mark(right, ")", "]")}` };
  }
  partial(N) {
    let ast = num2(0);
    const h = this.centre.numerator === 0n ? v2(this.variable) : op2("-", v2(this.variable), num2(this.centre));
    for (let k = this.from;k <= N; k++) {
      const c = this.coefficient(k);
      if (!(c instanceof Rational))
        refuse5("not-exact", "partial(N) needs coefficients that are exact rationals");
      if (c.numerator !== 0n)
        ast = op2("+", ast, k === 0 ? num2(c) : op2("*", num2(c), op2("^", h, num2(k))));
    }
    return new AnalyticFunction2(simplify3(ast), { variable: this.variable });
  }
  value(x, opts) {
    return this.at(x).sum(opts);
  }
  derivative() {
    const n = v2(this.index);
    const shifted = subst3(this.coefficientAst, this.index, op2("+", n, num2(1)));
    return new PowerSeries(simplify3(op2("*", op2("+", n, num2(1)), shifted)), { index: this.index, from: Math.max(0, this.from - 1), centre: this.centre, variable: this.variable });
  }
  integral() {
    const n = v2(this.index);
    const shifted = subst3(this.coefficientAst, this.index, op2("-", n, num2(1)));
    return new PowerSeries(simplify3(op2("/", shifted, n)), { index: this.index, from: this.from + 1, centre: this.centre, variable: this.variable });
  }
}
var powerSeries = (coefficient, opts) => new PowerSeries(coefficient, opts);
function taylorRemainder(f, { about = 0, order = 4, on, variable: x = "x", digits = 10 } = {}) {
  if (!on)
    refuse5("bad-arguments", "taylorRemainder needs on: [a, b]");
  const F = f instanceof AnalyticFunction2 ? f : new AnalyticFunction2(f, { variable: x });
  const c = q3(about);
  const I = Iv.from([q3(on[0]), q3(on[1])]);
  const coefficients = F.taylor(c, order, { digits: digits + 10 });
  let d = F.ast;
  for (let k = 0;k <= order; k++)
    d = simplify3(derivative2(d, F.variable));
  const range = new AnalyticFunction2(d, { variable: F.variable }).range(I.toRationalInterval(), { digits }).exact();
  const M = Iv.from(range).mag;
  const r = lt(c.subtract(I.lo).abs(), I.hi.subtract(c).abs()) ? I.hi.subtract(c).abs() : c.subtract(I.lo).abs();
  const bound = M.multiply(r.pow(order + 1)).divide(new Rational(factorial3(order + 1)));
  const h = c.numerator === 0n ? v2(F.variable) : op2("-", v2(F.variable), num2(c));
  let T = num2(0);
  let slack = ZERO3;
  coefficients.forEach((iv, k) => {
    const mid = iv.low.add(iv.high).divide(TWO3);
    T = op2("+", T, k === 0 ? num2(mid) : op2("*", num2(mid), op2("^", h, num2(k))));
    slack = slack.add(iv.high.subtract(iv.low).divide(TWO3).multiply(r.pow(k)));
  });
  const diff = new AnalyticFunction2(simplify3(op2("-", F.ast, T)), { variable: F.variable }).range(I.toRationalInterval(), { digits }).exact();
  const D = Iv.from(diff);
  const ends = [I.lo, I.hi].map((p) => soft(() => encloseAst2(op2("-", F.ast, T), { [F.variable]: Iv.point(p) }, bitsForDigits2(digits) + 32).mig, ZERO3));
  const seen = ends.reduce((m, e) => gt(e, m) ? e : m, ZERO3);
  const actual = new RationalInterval(gt(seen.subtract(slack), ZERO3) ? seen.subtract(slack) : ZERO3, D.mag.add(slack));
  return { coefficients, M: new RationalInterval(Iv.from(range).mig, M), radius: r, bound, actual, holds: le(actual.low, bound) };
}
function foldPowers(ast, n) {
  if (ast.type !== "op" && ast.type !== "call")
    return ast;
  const args = ast.args.map((a) => foldPowers(a, n));
  if (ast.type === "op" && ast.op === "^") {
    const base = constantRational(args[0]);
    if (base !== null && base.equals(ONE3))
      return num2(ONE3);
    if (base !== null && base.numerator === 0n) {
      const e = args[1];
      const k = e.type === "var" && e.name === n ? ONE3 : e.type === "op" && e.op === "*" && e.args[1]?.type === "var" && e.args[1].name === n ? constantRational(e.args[0]) : null;
      if (k !== null && gt(k, ZERO3))
        return num2(ZERO3);
    }
  }
  const out = { ...ast, args };
  return args.every((a, i) => a === ast.args[i]) ? ast : simplify3(out);
}

class FunctionSequence {
  constructor(term, { variable: x = "x", index = "n" } = {}) {
    this.ast = readTerm(term);
    this.variable = x;
    this.index = index;
    Object.freeze(this);
  }
  toString() {
    return format2(this.ast);
  }
  member(n) {
    return new AnalyticFunction2(simplify3(subst3(this.ast, this.index, num2(n))), { variable: this.variable });
  }
  pointwise(x, opts) {
    const term = foldPowers(simplify3(subst3(this.ast, this.variable, num2(q3(x)))), this.index);
    const lone = constantRational(term);
    if (lone !== null)
      return new RationalInterval(lone, lone);
    return new Sequence(term, { variable: this.index }).limit(opts);
  }
  supDistance(n, interval, limit = "0", { digits = 8, samples = 33 } = {}) {
    const I = Iv.from([q3(interval[0]), q3(interval[1])]);
    const diff = simplify3(op2("-", subst3(this.ast, this.index, num2(n)), toAst3(limit)));
    const range = Iv.from(new AnalyticFunction2(diff, { variable: this.variable }).range(I.toRationalInterval(), { digits }).exact());
    const bits = bitsForDigits2(digits) + 24;
    let seen = ZERO3;
    for (let i = 0;i < samples; i++) {
      const p = I.lo.add(I.width.multiply(new Rational(BigInt(i), BigInt(samples - 1))));
      const val = soft(() => encloseAst2(diff, { [this.variable]: Iv.point(p) }, bits).mig, ZERO3);
      if (gt(val, seen))
        seen = val;
    }
    return new RationalInterval(seen, range.mag);
  }
  uniform(interval, limit = "0", { ns = [1, 2, 4, 8, 16, 32], digits = 8 } = {}) {
    const I = Iv.from([q3(interval[0]), q3(interval[1])]);
    const table = ns.map((n) => ({ n, sup: soft(() => this.supDistance(n, interval, limit, { digits })) }));
    const bits = bitsForDigits2(digits) + 32;
    const diff = simplify3(op2("-", this.ast, toAst3(limit)));
    const decided = decideUniform(this, diff, I, digits);
    if (decided)
      return { ...decided, table };
    if (table.some((r) => r.sup === null))
      return { verdict: "undecided", table, reason: "the difference could not be bounded on the interval" };
    const proof = onRays(this.index, { [this.variable]: I }, bits, 0, (ctx, N) => {
      const node = nodeAt(diff, ctx);
      if (signE(node.e) >= 0)
        return;
      const ub = upperEnv(node, ctx);
      return { N, bound: envAt(ub, ctx) };
    }, [4, 8, 16, 32, 64, 128, 256, 1024, 4096]);
    if (proof)
      return { verdict: "uniform", table, reason: `for every x in the interval at once, |f_n(x) − f(x)| is below a bound that tends to 0 (it is at most ${proof.bound.toNumber().toPrecision(3)} from n = ${proof.N})`, from: proof.N };
    const last = table[table.length - 1].sup;
    const floor = table.reduce((m, r) => lt(r.sup.low, m) ? r.sup.low : m, table[0].sup.low);
    if (gt(floor, ZERO3) && ge(last.low, table[0].sup.low.divide(new Rational(4n))))
      return { verdict: "not uniform so far", table, reason: `the supremum of |f_n − f| stays above ${floor.toNumber().toPrecision(3)} for every n tried; that is evidence against uniform convergence, not a proof for all n` };
    return { verdict: "undecided", table, reason: "the suprema in the table shrink, but no bound for every n was proven" };
  }
}
var functionSequence = (term, opts) => new FunctionSequence(term, opts);
var showValue = (L) => L === Infinity ? "∞" : L === -Infinity ? "-∞" : L instanceof Rational ? `${L}` : L.low.equals(L.high) ? `${L.low}` : `about ${L.low.add(L.high).divide(TWO3).toNumber()}`;
var lowEnd = (L) => L === Infinity || L === -Infinity ? L : L instanceof Rational ? L : L.low;
var highEnd = (L) => L === Infinity || L === -Infinity ? L : L instanceof Rational ? L : L.high;
var below = (a, b) => a === b ? false : a === -Infinity || b === Infinity ? true : a === Infinity || b === -Infinity ? false : lt(a, b);
function compareValues(a, b) {
  if (below(highEnd(a), lowEnd(b)))
    return -1;
  if (below(highEnd(b), lowEnd(a)))
    return 1;
  const point = (L) => L === Infinity || L === -Infinity || L instanceof Rational || L.low.equals(L.high);
  if (point(a) && point(b))
    return 0;
  return null;
}
var tidyValue = (L) => L instanceof RationalInterval && L.low.equals(L.high) ? L.low : L;
function subsequencesOf(seq) {
  const n = seq.variable;
  const per = periodOf(seq.ast, n);
  if (per.period === null)
    refuse5("undecided", per.blocker);
  const p = per.period;
  if (p === 1)
    return { period: 1, list: [{ residue: 0, period: 1, along: n, sequence: seq, index: (m) => m }] };
  const list = [];
  const mv = n === "m" ? "k" : "m";
  const rename = (t) => t.type === "var" ? t.name === n ? v2(mv) : t : t.args ? { ...t, args: t.args.map(rename) } : t;
  for (let r = 0;r < p; r++) {
    const term = rename(alongResidue(seq.ast, n, p, r));
    const m0 = Math.ceil((seq.from - r) / p);
    list.push({
      residue: r,
      period: p,
      along: `${n} = ${p}${mv}${r ? ` + ${r}` : ""}`,
      sequence: new Sequence(term, { variable: mv, from: m0, params: seq.params }),
      index: (m) => p * m + r
    });
  }
  return { period: p, list };
}
function accumulation(seq, { digits = 20 } = {}) {
  const { period, list } = subsequencesOf(seq);
  if (period === 1) {
    const f = new AnalyticFunction2(seq.ast, { variable: seq.variable, params: seq.params });
    const L = f.limit("inf", { digits });
    return { period, subsequences: [{ along: seq.variable, term: format2(seq.ast), limit: L }], limsup: L, liminf: L, converges: true };
  }
  const subs = list.map((u) => ({ along: u.along, term: format2(u.sequence.ast), limit: u.sequence.limit({ digits }) }));
  let hi = subs[0].limit;
  let lo = subs[0].limit;
  let converges = true;
  for (const u of subs.slice(1)) {
    const c = compareValues(u.limit, hi);
    if (c === null || compareValues(u.limit, lo) === null)
      refuse5("undecided", `the limits along ${subs.map((x) => x.along).join(" and ")} are too close to tell apart at this precision`);
    if (c > 0)
      hi = u.limit;
    if (compareValues(u.limit, lo) < 0)
      lo = u.limit;
  }
  converges = compareValues(hi, lo) === 0;
  return { period, subsequences: subs, limsup: hi, liminf: lo, converges };
}
Sequence.prototype.accumulation = function(opts) {
  return accumulation(this, opts);
};
Sequence.prototype.limsup = function(opts) {
  return accumulation(this, opts).limsup;
};
Sequence.prototype.liminf = function(opts) {
  return accumulation(this, opts).liminf;
};
function extremeOfPlain(seq, sign, digits) {
  const mono = seq.monotone({ digits });
  const val = (k) => seq.term(k, { digits });
  const better = (a, b) => {
    const c = compareValues(a, b);
    if (c === null)
      refuse5("precision", "two candidates for the extreme value are too close to tell apart");
    return sign > 0 ? c : -c;
  };
  if (mono.direction === "constant")
    return { value: val(seq.from), attained: true, at: seq.from, reason: "the sequence is constant" };
  const rising = mono.direction === "increasing" === sign > 0;
  let best;
  if (rising) {
    const L = seq.limit({ digits });
    best = { value: tidyValue(L), attained: false, at: null, reason: `the terms ${mono.direction === "increasing" ? "rise" : "fall"} for ${seq.variable} ≥ ${mono.from}, so they approach their limit ${showValue(L)} without reaching it` };
  } else {
    best = { value: val(mono.from), attained: true, at: mono.from, reason: `the terms ${mono.direction === "increasing" ? "rise" : "fall"} for ${seq.variable} ≥ ${mono.from}, so the term at ${seq.variable} = ${mono.from} is the ${sign > 0 ? "largest" : "smallest"} of them` };
  }
  for (let k = mono.from - 1;k >= seq.from; k--) {
    const t = val(k);
    const c = better(t, best.value);
    if (c > 0 || c === 0 && !best.attained)
      best = { value: t, attained: true, at: k, reason: `the term at ${seq.variable} = ${k} is ${sign > 0 ? "above" : "below"} every later term` };
  }
  return best;
}
function extremeOf(seq, sign, { digits = 20 } = {}) {
  const { period, list } = subsequencesOf(seq);
  let best = null;
  for (const u of list) {
    const e = extremeOfPlain(u.sequence, sign, digits);
    const cand = { ...e, at: e.at === null ? null : u.index(e.at), along: period > 1 ? u.along : undefined };
    if (best === null)
      best = cand;
    else {
      const c = compareValues(cand.value, best.value);
      if (c === null)
        refuse5("precision", "two candidates for the extreme value are too close to tell apart");
      if ((sign > 0 ? c : -c) > 0 || c === 0 && cand.attained && !best.attained)
        best = cand;
    }
  }
  const out = { value: best.value, attained: best.attained, at: best.at, reason: period > 1 ? `along ${best.along}: ${best.reason}` : best.reason };
  if (out.value === Infinity || out.value === -Infinity)
    out.reason = `the terms are unbounded ${sign > 0 ? "above" : "below"}`;
  return out;
}
Sequence.prototype.supremum = function(opts) {
  return extremeOf(this, 1, opts);
};
Sequence.prototype.infimum = function(opts) {
  return extremeOf(this, -1, opts);
};
var memoBits = (f) => {
  const seen = new Map;
  return (bits) => {
    if (!seen.has(bits))
      seen.set(bits, f(bits));
    return seen.get(bits);
  };
};
function distanceAt(seq, k, L, bits) {
  const K = new Rational(BigInt(k));
  const moving = (t) => t.type === "op" && t.op === "^" && depends3(t.args[1], seq.variable) || (t.args ? t.args.some(moving) : false);
  const exact = Object.keys(seq.params).length || k > 512 && moving(seq.ast) ? null : exactAt(seq.ast, seq.variable, K);
  let a = null;
  if (exact !== null)
    a = Iv.point(exact);
  else {
    try {
      a = encloseAst2(seq.ast, { ...paramEnv(seq.params), [seq.variable]: Iv.point(K) }, bits);
    } catch (err) {
      const ex = err instanceof AnalyticError2 ? exactAt(seq.ast, seq.variable, K) : null;
      if (ex === null)
        throw err;
      a = Iv.point(ex);
    }
  }
  const d = a.sub(L);
  return new Iv(d.mig, d.mag);
}
function closeAt(seq, k, L, e, digits) {
  for (let bits = bitsForDigits2(digits) + 24;bits <= 4096; bits *= 2) {
    const d = distanceAt(seq, k, L(bits), bits);
    if (lt(d.hi, e))
      return true;
    if (ge(d.lo, e))
      return false;
  }
  return refuse5("precision", `|a(${k}) − L| is too close to ε to decide`);
}
function thresholdPlain(seq, L, e, { digits, maxWalk }) {
  const n = seq.variable;
  const ok = (k) => closeAt(seq, k, L, e, digits);
  const mono = soft(() => seq.monotone({ digits }));
  if (mono && mono.direction === "constant")
    return { N: seq.from, least: true, method: "constant", detail: "the sequence is constant" };
  if (mono) {
    const M = mono.from;
    let hi = M;
    let lo = M - 1;
    for (let step = 1;!ok(hi); step *= 2) {
      lo = hi;
      hi += step;
      if (hi > 2 ** 52)
        refuse5("budget", "no index was found where the terms are within ε of the limit");
    }
    while (hi - lo > 1 && lo >= M) {
      const mid = Math.floor((lo + hi) / 2);
      if (ok(mid))
        hi = mid;
      else
        lo = mid;
    }
    let N = hi;
    if (N === M)
      for (let k = M - 1;k >= seq.from && ok(k); k--)
        N = k;
    return {
      N,
      least: true,
      method: "monotone tail",
      monotone: mono,
      detail: `the terms ${mono.direction === "increasing" ? "rise" : "fall"} to the limit for ${n} ≥ ${M}, so |a(${n}) − L| never grows from there; it is below ε at ${n} = ${N}${N > seq.from ? ` and not at ${n} = ${N - 1}` : ""}`
    };
  }
  const bits = bitsForDigits2(digits) + 24;
  const diff = op2("-", seq.ast, v2("__limit"));
  const env = { ...paramEnv(seq.params), __limit: L(bits) };
  const dom = onRays(n, env, bits, seq.from, (ctx, X) => {
    const node = nodeAt(diff, ctx);
    const ub = !node.osc && node.r && node.L.mag.numerator === 0n ? { C: node.r.C, e: addE(node.e, node.r.e) } : upperEnv(node, ctx);
    if (signE(ub.e) >= 0 || !decreasing(ub.e, ctx))
      return;
    envAt(ub, ctx);
    return { X, ub };
  }, [4, 8, ...NS]);
  if (!dom)
    refuse5("undecided", `no bound on |a(${n}) − L| that tends to 0 was proven`);
  const boundAt = (k) => envAt(dom.ub, rayContext(n, env, new Rational(BigInt(k)), bits));
  let hi = dom.X;
  let lo = dom.X - 1;
  for (let step = 1;!lt(boundAt(hi), e); step *= 2) {
    lo = hi;
    hi += step;
    if (hi > 2 ** 52)
      refuse5("budget", "the dominating sequence stays above ε for every index tried");
  }
  while (hi - lo > 1 && lo >= dom.X) {
    const mid = Math.floor((lo + hi) / 2);
    if (lt(boundAt(mid), e))
      hi = mid;
    else
      lo = mid;
  }
  let N = hi;
  let least = false;
  for (let steps = 0;steps <= maxWalk; steps++) {
    if (N === seq.from) {
      least = true;
      break;
    }
    if (!ok(N - 1)) {
      least = true;
      break;
    }
    N -= 1;
  }
  const { C, e: E } = dom.ub;
  const parts = [];
  if (E.k.numerator !== 0n)
    parts.push(`e^(${E.k}·${n})`);
  if (E.p.numerator !== 0n)
    parts.push(`${n}^(${E.p})`);
  if (E.m.numerator !== 0n)
    parts.push(`(log ${n})^(${E.m})`);
  const text = `${C.toNumber().toPrecision(4)}·${parts.join("·")}`;
  return {
    N,
    least,
    method: "dominating sequence",
    bound: { C, exponents: E, from: dom.X, text, belowEpsilonFrom: hi },
    detail: `|a(${n}) − L| ≤ ${text} for ${n} ≥ ${dom.X}, which decreases and is below ε from ${n} = ${hi}; the terms before that were checked one by one${least ? `, and ${N > seq.from ? `the term at ${n} = ${N - 1} is not within ε` : "all of them are within ε"}` : ` back to ${n} = ${N}`}`
  };
}
Sequence.prototype.nFor = function(eps, { limit, digits = 20, maxWalk = 200000 } = {}) {
  const e = q3(eps);
  if (e.numerator <= 0n)
    refuse5("bad-argument", "ε must be positive");
  const found = this.limit({ digits: Math.max(digits, 30) });
  if (found === Infinity || found === -Infinity)
    refuse5("no-limit", "the sequence is unbounded, so no N exists for any ε");
  let L = memoBits((bits) => bits <= bitsForDigits2(Math.max(digits, 30)) ? Iv.from(found) : Iv.from(this.limit({ digits: Math.ceil(bits / 3) })));
  let limitText = showValue(found);
  if (limit !== undefined) {
    const ast = toAst3(typeof limit === "number" ? String(limit) : limit instanceof Rational ? num2(limit) : limit);
    const given = (bits) => encloseAst2(ast, {}, bits);
    const g = given(bitsForDigits2(digits) + 24);
    const f = Iv.from(found);
    if (lt(g.hi, f.lo) || gt(g.lo, f.hi))
      refuse5("bad-argument", `${format2(ast)} is not the limit, which is ${limitText}`);
    L = memoBits(given);
    limitText = format2(ast);
  }
  const { period, list } = subsequencesOf(this);
  const parts = list.map((u) => ({ u, t: thresholdPlain(u.sequence, L, e, { digits, maxWalk }) }));
  let N = this.from;
  let least = true;
  for (const { u, t } of parts) {
    if (!t.least)
      least = false;
    if (t.N > u.sequence.from || !t.least)
      N = Math.max(N, u.index(t.N - 1) + 1);
  }
  if (period > 1 && least) {}
  const method = parts.map((x) => x.t.method).every((m) => m === parts[0].t.method) ? parts[0].t.method : "mixed";
  const reason = period === 1 ? parts[0].t.detail : parts.map((x) => `along ${x.u.along}: ${x.t.detail}`).join("; ");
  const certificate = Object.freeze({
    kind: "N for ε",
    claim: `|a(${this.variable}) − L| < ε for every ${this.variable} ≥ N`,
    term: format2(this.ast),
    variable: this.variable,
    from: this.from,
    params: this.params,
    limit: limitText,
    epsilon: e,
    N,
    least,
    parts: parts.map((x) => ({ along: x.u.along, period: x.u.period, residue: x.u.residue, term: format2(x.u.sequence.ast), variable: x.u.sequence.variable, from: x.u.sequence.from, N: x.t.N, method: x.t.method, monotone: x.t.monotone ?? null, bound: x.t.bound ?? null }))
  });
  return { N, least, limit: tidyValue(found), epsilon: e, method, reason, certificate };
};
function verifySequenceCertificate(cert) {
  const checks = [];
  const note = (check, ok) => checks.push({ check, ok: !!ok });
  const seq = new Sequence(cert.term, { variable: cert.variable, from: cert.from, params: cert.params });
  const digits = 40;
  const limAst = soft(() => toAst3(cert.limit));
  const found = seq.limit({ digits });
  const L = memoBits((bits) => limAst && !/^about/.test(cert.limit) ? encloseAst2(limAst, {}, bits) : bits <= bitsForDigits2(digits) ? Iv.from(found) : Iv.from(seq.limit({ digits: Math.ceil(bits / 3) })));
  note("the limit agrees with the one found afresh", !lt(L(160).hi, Iv.from(found).lo) && !gt(L(160).lo, Iv.from(found).hi));
  const e = cert.epsilon;
  const ok = (k) => closeAt(seq, k, L, e, digits);
  note(`|a(${cert.N}) − L| < ε`, ok(cert.N));
  if (cert.least && cert.N > cert.from)
    note(`|a(${cert.N - 1}) − L| ≥ ε, so N is least`, !ok(cert.N - 1));
  const classes = soft(() => subsequencesOf(seq));
  const parts = Array.isArray(cert.parts) ? cert.parts : [];
  const bound = classes !== null && parts.length === classes.list.length && classes.list.every((u) => parts.some((p) => p.period === u.period && p.residue === u.residue && p.from === u.sequence.from && p.term === format2(u.sequence.ast)));
  note(classes && classes.period > 1 ? `the parts are the ${classes.period} subsequences n = ${classes.period}m + r of the sequence` : "the part is the sequence itself", bound);
  let tailStart = cert.N;
  let covered = bound;
  for (const part of parts) {
    const pv = part.variable ?? cert.variable;
    const sub = new Sequence(part.term, { variable: pv, from: part.from, params: cert.params });
    const index = (m) => part.period * m + part.residue;
    let T = null;
    if (part.method === "constant")
      T = part.from;
    else if (part.method === "monotone tail" && part.monotone)
      T = Math.max(part.from, part.N, part.monotone.from);
    else if (part.method === "dominating sequence" && part.bound)
      T = Math.max(part.from, part.bound.from, part.bound.belowEpsilonFrom);
    if (T === null || !Number.isSafeInteger(T))
      covered = false;
    else {
      const okT = soft(() => closeAt(sub, T, L, e, digits), false);
      if (!okT)
        covered = false;
      tailStart = Math.max(tailStart, index(T));
    }
    if (part.method === "constant") {
      const again = soft(() => sub.monotone({ digits }));
      note(`along ${part.along}: the terms are constant`, again && again.direction === "constant");
    } else if (part.method === "monotone tail") {
      const again = soft(() => sub.monotone({ digits }));
      note(`along ${part.along}: the tail is ${part.monotone.direction} from ${part.monotone.from}`, again && again.direction === part.monotone.direction && again.from <= part.monotone.from);
    } else if (part.method === "dominating sequence") {
      const { C, exponents: E, from: X, belowEpsilonFrom: B } = part.bound;
      const bits = 200;
      const env = paramEnv(cert.params);
      const boundAt = (k) => envAt({ C, e: E }, rayContext(pv, env, new Rational(BigInt(k)), bits));
      note(`along ${part.along}: the dominating sequence decays`, signE(E) < 0 && decreasing(E, rayContext(pv, env, new Rational(BigInt(X)), bits)));
      note(`along ${part.along}: it is below ε at ${B}`, lt(boundAt(B), e));
      let dominated = true;
      for (let k = X, i = 0;i < 40 && k <= 1e5; i++, k = Math.ceil(k * 1.5) + 1) {
        const d = soft(() => distanceAt(sub, k, L(bits), bits));
        if (d && gt(d.lo, boundAt(k)))
          dominated = false;
      }
      note(`along ${part.along}: the terms stay under it at sampled indices`, dominated);
    }
  }
  const gap = tailStart - cert.N;
  let between = covered && Number.isSafeInteger(gap) && gap <= 200000;
  for (let k = cert.N;between && k < tailStart; k++)
    if (!soft(() => ok(k), false))
      between = false;
  note(gap > 0 ? `|a(n) − L| < ε at each of the ${gap} indices from ${cert.N} to ${tailStart - 1}, before the tail arguments take over at ${tailStart}` : `the tail arguments cover every n ≥ ${cert.N}`, between);
  let later = true;
  let tried = 0;
  for (let k = cert.N, i = 0;i < 60; i++, k = i < 30 ? k + 1 : Math.ceil(k * 1.7) + 1) {
    if (k > Math.max(1e5, 2 * cert.N))
      break;
    const good = soft(() => ok(k), null);
    if (good === null)
      break;
    tried++;
    if (!good)
      later = false;
  }
  note(`the inequality holds at ${tried} later indices`, later && tried > 0);
  return { valid: checks.every((c) => c.ok), checks };
}
function limitOfTree(term, n, digits) {
  const folded = foldPowers(simplify3(term), n);
  const lone = constantRational(folded);
  if (lone !== null)
    return new RationalInterval(lone, lone);
  return soft(() => new Sequence(folded, { variable: n }).limit({ digits }));
}
var isZeroLimit = (L) => L instanceof RationalInterval && L.low.numerator === 0n && L.high.numerator === 0n;
var awayFromZero = (L) => L === Infinity || L === -Infinity || L instanceof RationalInterval && (gt(L.low, ZERO3) || lt(L.high, ZERO3));
function decideUniform(fs, diff, I, digits) {
  const [x, n] = [fs.variable, fs.index];
  const [a, b] = [I.lo, I.hi];
  const at = (p) => subst3(diff, x, typeof p === "object" && p.type ? p : num2(p));
  const showL = (L) => showValue(L);
  const dx = soft(() => simplify3(derivative2(diff, x)));
  if (dx) {
    for (const n0 of [1, 2, 4, 16]) {
      const env = { [x]: [a, b], [n]: [new Rational(BigInt(n0)), UNBOUNDED] };
      const s = weakSign(dx, env);
      if (!s || !definedOn(diff, env))
        continue;
      const [La, Lb] = [limitOfTree(at(a), n, digits), limitOfTree(at(b), n, digits)];
      if (La === null || Lb === null)
        break;
      const sup = `sup |f_n − f| on [${a}, ${b}] is the larger of |f_n − f| at ${x} = ${a} and at ${x} = ${b}, because f_n − f is ${s > 0 ? "increasing" : "decreasing"} in ${x} there for every ${n} ≥ ${n0}`;
      if (isZeroLimit(La) && isZeroLimit(Lb))
        return { verdict: "uniform", method: "monotone in x", from: n0, reason: `${sup}; both end values tend to 0` };
      const bad = awayFromZero(La) ? [a, La] : awayFromZero(Lb) ? [b, Lb] : null;
      if (bad)
        return { verdict: "not uniform", method: "monotone in x", from: n0, witness: { x: `${bad[0]}`, limit: bad[1] }, reason: `${sup}; at ${x} = ${bad[0]} it tends to ${showL(bad[1])}, not 0, so the sup does not tend to 0 (on the interval without that end the sup is the same, by continuity)` };
      break;
    }
  }
  const bits = bitsForDigits2(digits) + 32;
  const proof = soft(() => onRays(n, { [x]: I }, bits, 0, (ctx, N) => {
    const node = nodeAt(diff, ctx);
    if (signE(node.e) >= 0)
      return;
    const ub = upperEnv(node, ctx);
    return { N, bound: envAt(ub, ctx) };
  }, [4, 8, 16, 32, 64, 128, 256, 1024, 4096]));
  if (proof)
    return { verdict: "uniform", method: "uniform bound", from: proof.N, reason: `for every x in the interval at once, |f_n(x) − f(x)| is below a bound that tends to 0 (it is at most ${proof.bound.toNumber().toPrecision(3)} from n = ${proof.N})` };
  const N = v2(n);
  const w = I.width;
  const moving = [];
  for (const c of [ONE3, TWO3, HALF2]) {
    const step = op2("/", num2(c.multiply(w)), N);
    moving.push({ tree: op2("-", num2(b), step), text: `${b} − ${c.multiply(w)}/${n}` });
    moving.push({ tree: op2("+", num2(a), step), text: a.numerator === 0n ? `${c.multiply(w)}/${n}` : `${a} + ${c.multiply(w)}/${n}` });
  }
  if (le(a, ZERO3) && gt(b, ZERO3))
    for (const c of [ONE3, TWO3, HALF2])
      moving.push({ tree: op2("/", num2(c), N), text: `${c}/${n}` });
  for (const cand of moving) {
    const L = limitOfTree(simplify3(at(cand.tree)), n, digits);
    if (L !== null && awayFromZero(L))
      return { verdict: "not uniform", method: "witness", witness: { x: cand.text, limit: L }, reason: `at ${x} = ${cand.text}, which lies in the interval for large ${n}, f_n − f tends to ${showL(L)}, not 0; so sup |f_n − f| does not tend to 0` };
  }
  return null;
}

// ../shelf/analytic/src/theorems.js
var A2 = (x) => typeof x === "number" ? num2(toRational2(x)) : typeof x === "bigint" || x instanceof Rational ? num2(toQ3(x)) : toAst3(x);
var subst4 = (ast, map) => {
  if (ast.type === "var")
    return map[ast.name] ?? ast;
  if (ast.args)
    return { ...ast, args: ast.args.map((a) => subst4(a, map)) };
  return ast;
};
var D = (ast, name) => simplify3(derivative2(ast, name));
var add2 = (a, b) => op2("+", a, b);
var sub2 = (a, b) => op2("-", a, b);
var mul2 = (a, b) => op2("*", a, b);
var isZero = (ast) => {
  const c = constantRational(simplify3(ast));
  return c !== null && c.numerator === 0n;
};
var meet = (a, b) => {
  const lo = gt(a.low, b.low) ? a.low : b.low;
  const hi = lt(a.high, b.high) ? a.high : b.high;
  return gt(lo, hi) ? null : new RationalInterval(lo, hi);
};
var total = (ivs) => {
  let s = Iv.point(ZERO3);
  for (const iv of ivs)
    s = s.add(Iv.from(iv));
  return s.toRationalInterval();
};
var bounds = (region, names) => names.map((name) => {
  const b = region[name];
  if (!Array.isArray(b) || b.length !== 2)
    refuse5("bad-region", `the region needs ${name}: [low, high]`);
  return [A2(b[0]), A2(b[1])];
});
var fmtRegion = (names, bs) => Object.fromEntries(names.map((name, i) => [name, bs[i].map((b) => constantRational(b) ?? format2(b))]));
var T = v2("t");
var along = (from, to) => simplify3(add2(from, mul2(sub2(to, from), T)));
var report = (statement, left, right) => {
  const overlap = meet(left.value, right.value);
  return { statement, left, right, agree: overlap !== null, overlap };
};
function sides(names, bs) {
  const [u, v] = names;
  const [[a, b], [lo, hi]] = bs;
  const at = (g, x) => simplify3(subst4(g, { [u]: x }));
  const out = [];
  const bottomU = along(a, b);
  out.push({ name: `${v} = ${format2(lo)}`, u: bottomU, v: at(lo, bottomU) });
  out.push({ name: `${u} = ${format2(b)}`, u: b, v: along(at(lo, b), at(hi, b)) });
  const topU = along(b, a);
  out.push({ name: `${v} = ${format2(hi)}, backwards`, u: topU, v: at(hi, topU) });
  out.push({ name: `${u} = ${format2(a)}, downwards`, u: a, v: along(at(hi, a), at(lo, a)) });
  return out.filter((s) => !(isZero(D(s.u, "t")) && isZero(D(s.v, "t"))));
}
function greens(F, variables, region, opts = {}) {
  if (F.length !== 2 || variables.length !== 2)
    refuse5("bad-dimension", "Green's theorem needs two components and two variables");
  const [x, y] = variables;
  const bs = bounds(region, variables);
  const digits = opts.digits ?? 8;
  const [P, Q] = F.map(A2);
  const G = opts.flux ? [op2("neg", Q), P] : [P, Q];
  const pieces = sides(variables, bs).map((s) => ({
    side: s.name,
    curve: { [x]: format2(s.u), [y]: format2(s.v) },
    value: lineIntegral2(G, variables, { [x]: format2(s.u), [y]: format2(s.v) }, [0, 1], { digits: digits + 1 }).exact()
  }));
  const inside = opts.flux ? divergence2([P, Q], variables) : curl2([P, Q], variables);
  const double = inside.integral(fmtRegion(variables, bs), { digits }).exact();
  return report(opts.flux ? "∮ F·n ds = ∬ div F dA" : "∮ P dx + Q dy = ∬ (∂Q/∂x − ∂P/∂y) dA", { name: opts.flux ? "flux out through the boundary" : "circulation around the boundary", value: total(pieces.map((p) => p.value)), pieces }, { name: opts.flux ? "integral of the divergence" : "integral of the curl", integrand: inside, value: double });
}
function stokes(F, variables, surface, parameters, region, opts = {}) {
  if (F.length !== 3 || variables.length !== 3 || parameters.length !== 2)
    refuse5("bad-dimension", "Stokes' theorem needs three components, three variables and two parameters");
  const digits = opts.digits ?? 6;
  const bs = bounds(region, parameters);
  const r = variables.map((name) => A2(surface[name]));
  const pieces = sides(parameters, bs).map((s) => {
    const curve = Object.fromEntries(variables.map((name, i) => [name, format2(simplify3(subst4(r[i], { [parameters[0]]: s.u, [parameters[1]]: s.v })))]));
    return { side: s.name, curve, value: lineIntegral2(F.map(A2), variables, curve, [0, 1], { digits: digits + 1 }).exact() };
  });
  const C = curl2(F.map(A2), variables);
  const ru = r.map((c) => D(c, parameters[0]));
  const rv = r.map((c) => D(c, parameters[1]));
  const normal = [sub2(mul2(ru[1], rv[2]), mul2(ru[2], rv[1])), sub2(mul2(ru[2], rv[0]), mul2(ru[0], rv[2])), sub2(mul2(ru[0], rv[1]), mul2(ru[1], rv[0]))].map(simplify3);
  const onSurface = Object.fromEntries(variables.map((name, i) => [name, r[i]]));
  const integrand = simplify3(C.map((c, i) => mul2(subst4(c.ast, onSurface), normal[i])).reduce(add2));
  const flux = new ScalarField2(integrand, parameters).integral(fmtRegion(parameters, bs), { digits }).exact();
  return report("∮ F·dr = ∬ (curl F)·n dS", { name: "circulation around the boundary", value: total(pieces.map((p) => p.value)), pieces }, { name: "flux of the curl through the surface", curl: C, normal: normal.map(format2), integrand: format2(integrand), value: flux });
}
function divergenceTheorem(F, variables, solid, opts = {}) {
  if (F.length !== 3 || variables.length !== 3)
    refuse5("bad-dimension", "the divergence theorem needs three components and three variables");
  const digits = opts.digits ?? 5;
  const [x, y, z] = variables;
  const bs = bounds(solid, variables);
  const [[a, b], [c, d], [e, f]] = bs;
  const Fa = F.map(A2);
  const pieces = [];
  const face = (name, names, at, normal, region) => {
    const integrand = simplify3(Fa.map((comp, i) => mul2(subst4(comp, at), normal[i])).reduce(add2));
    const flat = isZero(sub2(region[1][1], region[1][0])) || isZero(sub2(region[0][1], region[0][0]));
    const value = flat || isZero(integrand) ? new RationalInterval(ZERO3, ZERO3) : new ScalarField2(integrand, names).integral(fmtRegion(names, region), { digits: digits + 1 }).exact();
    pieces.push({ face: name, integrand: format2(integrand), value });
  };
  if (opts.surface) {
    for (const piece of opts.surface) {
      const ps = piece.parameters;
      const r = variables.map((name) => A2(piece.r[name]));
      const ru = r.map((comp) => D(comp, ps[0]));
      const rv = r.map((comp) => D(comp, ps[1]));
      const s = num2(piece.orientation === -1 ? -1 : 1);
      const normal = [sub2(mul2(ru[1], rv[2]), mul2(ru[2], rv[1])), sub2(mul2(ru[2], rv[0]), mul2(ru[0], rv[2])), sub2(mul2(ru[0], rv[1]), mul2(ru[1], rv[0]))].map((n) => simplify3(mul2(s, n)));
      face(piece.name ?? `piece ${pieces.length + 1}`, ps, Object.fromEntries(variables.map((name, i) => [name, r[i]])), normal, bounds(piece.region, ps));
    }
  } else {
    const one = num2(1);
    const zero = num2(0);
    const neg = (t) => simplify3(op2("neg", t));
    const onY = (g, yv) => simplify3(subst4(g, { [y]: yv }));
    const onX = (g, xv) => simplify3(subst4(g, { [x]: xv }));
    face(`top, ${z} = ${format2(f)}`, [x, y], { [z]: f }, [neg(D(f, x)), neg(D(f, y)), one], [[a, b], [c, d]]);
    face(`bottom, ${z} = ${format2(e)}`, [x, y], { [z]: e }, [D(e, x), D(e, y), num2(-1)], [[a, b], [c, d]]);
    face(`wall ${y} = ${format2(d)}`, [x, z], { [y]: d }, [neg(D(d, x)), one, zero], [[a, b], [onY(e, d), onY(f, d)]]);
    face(`wall ${y} = ${format2(c)}`, [x, z], { [y]: c }, [D(c, x), num2(-1), zero], [[a, b], [onY(e, c), onY(f, c)]]);
    face(`wall ${x} = ${format2(b)}`, [y, z], { [x]: b }, [one, zero, zero], [[onX(c, b), onX(d, b)], [onX(e, b), onX(f, b)]]);
    face(`wall ${x} = ${format2(a)}`, [y, z], { [x]: a }, [num2(-1), zero, zero], [[onX(c, a), onX(d, a)], [onX(e, a), onX(f, a)]]);
  }
  const div = divergence2(Fa, variables);
  const inside = isZero(div.ast) ? new RationalInterval(ZERO3, ZERO3) : div.integral(fmtRegion(variables, bs), { digits }).exact();
  return report("∯ F·n dS = ∭ div F dV", { name: "flux out through the surface", value: total(pieces.map((p) => p.value)), pieces }, { name: "integral of the divergence", integrand: div, value: inside });
}
function changeOfVariables(f, variables, map, newVariables, region, opts = {}) {
  const n = variables.length;
  if (newVariables.length !== n || n !== 2 && n !== 3)
    refuse5("bad-dimension", "change of variables is for two or three variables, with as many new ones");
  const digits = opts.digits ?? 8;
  const Tm = variables.map((name) => A2(map[name]));
  const J = Tm.map((row) => newVariables.map((u) => D(row, u)));
  const det = tidy(simplify3(n === 2 ? sub2(mul2(J[0][0], J[1][1]), mul2(J[0][1], J[1][0])) : add2(sub2(mul2(J[0][0], sub2(mul2(J[1][1], J[2][2]), mul2(J[1][2], J[2][1]))), mul2(J[0][1], sub2(mul2(J[1][0], J[2][2]), mul2(J[1][2], J[2][0])))), mul2(J[0][2], sub2(mul2(J[1][0], J[2][1]), mul2(J[1][1], J[2][0]))))), newVariables);
  const bs = bounds(region, newVariables);
  const S = fmtRegion(newVariables, bs);
  let sign = 0;
  try {
    const range = new ScalarField2(det, newVariables).range(S, { digits: 4 }).exact();
    sign = range.low.numerator >= 0n ? 1 : range.high.numerator <= 0n ? -1 : 0;
  } catch (e) {
    if (!(e instanceof AnalyticError2))
      throw e;
  }
  const factor = simplify3(sign > 0 ? det : sign < 0 ? op2("neg", det) : call2("abs", det));
  const integrand = simplify3(mul2(tidy(subst4(A2(f), Object.fromEntries(variables.map((name, i) => [name, Tm[i]]))), newVariables), factor));
  const value = new ScalarField2(integrand, newVariables).integral(S, { digits }).exact();
  const out = {
    jacobian: J.map((row) => row.map(format2)),
    determinant: format2(det),
    sign: sign > 0 ? "positive on the region" : sign < 0 ? "negative on the region" : "not of one sign on the region: the absolute value is kept",
    factor: format2(factor),
    integrand: format2(integrand),
    value
  };
  if (opts.original) {
    out.direct = field2(A2(f), variables).integral(opts.original, { digits: opts.directDigits ?? Math.min(digits, 5) }).exact();
    out.overlap = meet(out.direct, value);
    out.agree = out.overlap !== null;
  }
  return out;
}
function polyOf(ast, names) {
  const k = (e) => e.join(",");
  const one = (e) => new Map([[k(e), ONE3]]);
  const zeroE = names.map(() => 0);
  const addP = (p, r, s = ONE3) => {
    const out = new Map(p);
    for (const [key, c] of r) {
      const t = (out.get(key) ?? ZERO3).add(c.multiply(s));
      if (t.numerator === 0n)
        out.delete(key);
      else
        out.set(key, t);
    }
    return out;
  };
  const mulP = (p, r) => {
    let out = new Map;
    for (const [k1, c1] of p)
      for (const [k2, c2] of r) {
        const e1 = k1.split(",").map(Number);
        const e2 = k2.split(",").map(Number);
        out = addP(out, new Map([[k(e1.map((x, i) => x + e2[i])), c1.multiply(c2)]]));
      }
    return out;
  };
  const go = (t) => {
    if (t.type === "num")
      return t.value.numerator === 0n ? new Map : new Map([[k(zeroE), t.value]]);
    if (t.type === "var") {
      const i = names.indexOf(t.name);
      return i < 0 ? null : one(zeroE.map((_, j) => j === i ? 1 : 0));
    }
    if (t.type !== "op")
      return null;
    const a = t.args.map(go);
    if (a.some((p) => p === null))
      return null;
    switch (t.op) {
      case "+":
        return addP(a[0], a[1]);
      case "-":
        return addP(a[0], a[1], ONE3.negate());
      case "neg":
        return addP(new Map, a[0], ONE3.negate());
      case "*":
        return mulP(a[0], a[1]);
      case "/": {
        const c = constantRational(t.args[1]);
        return c === null || c.numerator === 0n ? null : addP(new Map, a[0], c.reciprocal());
      }
      case "^": {
        const c = constantRational(t.args[1]);
        if (c === null || c.denominator !== 1n || c.numerator < 0n || c.numerator > 40n)
          return null;
        let out = one(zeroE);
        for (let i = 0n;i < c.numerator; i++)
          out = mulP(out, a[0]);
        return out;
      }
    }
    return null;
  };
  return go(ast);
}
function polyAst2(p, names) {
  const terms = [...p].sort((s, t) => s[0] < t[0] ? 1 : -1).map(([key, c]) => {
    const e = key.split(",").map(Number);
    let m = null;
    e.forEach((d, i) => {
      if (!d)
        return;
      const f = d === 1 ? v2(names[i]) : op2("^", v2(names[i]), num2(d));
      m = m ? mul2(m, f) : f;
    });
    return m === null ? num2(c) : c.equals(ONE3) ? m : mul2(num2(c), m);
  });
  return terms.length ? simplify3(terms.reduce(add2)) : num2(0);
}
function kernelPoly(ast, variables) {
  const kernels = new Map;
  const hide = (t) => {
    if (t.type === "call") {
      const key = format2(t);
      if (!kernels.has(key))
        kernels.set(key, { name: `k${kernels.size}_`, tree: t });
      return v2(kernels.get(key).name);
    }
    return t.args ? { ...t, args: t.args.map(hide) } : t;
  };
  const hidden = hide(ast);
  const names = [...variables, ...[...kernels.values()].map((k) => k.name)];
  const poly = polyOf(hidden, names);
  const back = Object.fromEntries([...kernels.values()].map((k) => [k.name, k.tree]));
  return poly && { poly, names, back, kernels };
}
function vanishes(ast, variables) {
  if (isZero(ast))
    return true;
  const k = kernelPoly(ast, variables);
  return k !== null && k.poly.size === 0;
}
function tidy(ast, variables) {
  const k = kernelPoly(ast, variables);
  if (!k)
    return ast;
  let p = k.poly;
  for (const [key, { name, tree }] of k.kernels) {
    if (tree.name !== "sin")
      continue;
    const cosKey = format2(call2("cos", tree.args[0]));
    if (!k.kernels.has(cosKey))
      continue;
    const si = k.names.indexOf(name);
    const ci = k.names.indexOf(k.kernels.get(cosKey).name);
    for (let guard = 0;guard < 64; guard++) {
      const big = [...p].find(([m]) => Number(m.split(",")[si]) >= 2);
      if (!big)
        break;
      const [m, c] = big;
      const e = m.split(",").map(Number);
      p = new Map(p);
      p.delete(m);
      const put = (ee, cc) => {
        const kk = ee.join(",");
        const t = (p.get(kk) ?? ZERO3).add(cc);
        if (t.numerator === 0n)
          p.delete(kk);
        else
          p.set(kk, t);
      };
      e[si] -= 2;
      put(e, c);
      const e2 = [...e];
      e2[ci] += 2;
      put(e2, c.negate());
    }
  }
  return simplify3(subst4(polyAst2(p, k.names), k.back));
}
function potential(F, variables, opts = {}) {
  const n = variables.length;
  if (F.length !== n || n !== 2 && n !== 3)
    refuse5("bad-dimension", "a potential is looked for in two or three variables");
  const Fa = F.map(A2);
  const C = n === 2 ? [curl2(Fa, variables)] : curl2(Fa, variables);
  const zero = C.every((c) => vanishes(c.ast, variables));
  let witness = null;
  if (!zero) {
    const bits = bitsForDigits2(opts.digits ?? 10) + 16;
    outer:
      for (const base of [[1, 2, 3], [1, 1, 1], [-1, 2, 1], [2, -3, 1], [1, 3, -2]]) {
        const env = Object.fromEntries(variables.map((name, i) => [name, Iv.point(new Rational(BigInt(base[i]), 2n))]));
        for (const c of C) {
          try {
            const val = encloseAst2(c.ast, env, bits);
            if (!val.containsZero()) {
              witness = { point: Object.fromEntries(variables.map((name, i) => [name, new Rational(BigInt(base[i]), 2n)])), curl: val.toRationalInterval() };
              break outer;
            }
          } catch (e) {
            if (!(e instanceof AnalyticError2))
              throw e;
          }
        }
      }
  }
  const conservative = zero ? true : witness ? false : null;
  let phi = null;
  let check = null;
  if (zero) {
    const ps = Fa.map((c) => polyOf(c, variables));
    if (ps.every((p) => p !== null)) {
      const out = new Map;
      ps.forEach((p, i) => {
        for (const [key, c] of p) {
          const e = key.split(",").map(Number);
          const deg = e.reduce((s, d) => s + d, 0);
          e[i] += 1;
          const k2 = e.join(",");
          const t = (out.get(k2) ?? ZERO3).add(c.divide(new Rational(BigInt(deg + 1))));
          if (t.numerator === 0n)
            out.delete(k2);
          else
            out.set(k2, t);
        }
      });
      phi = polyAst2(out, variables);
      check = variables.map((name, i) => format2(simplify3(polyAst2(polyOf(sub2(D(phi, name), Fa[i]), variables), variables))));
    }
  }
  return {
    conservative,
    curl: C.map((c) => format2(c.ast)),
    witness,
    potential: phi ? field2(phi, variables) : null,
    check,
    value(p, from = variables.map(() => 0), o = {}) {
      const P = p.map((c) => A2(c));
      const O = from.map((c) => A2(c));
      const curve = Object.fromEntries(variables.map((name, i) => [name, format2(along(O[i], P[i]))]));
      return lineIntegral2(Fa, variables, curve, [0, 1], { digits: o.digits ?? 10 }).exact();
    }
  };
}
function lagrange(f, constraint, variables, box, opts = {}) {
  const lam = opts.multiplierName ?? "lambda_";
  const g = A2(constraint);
  const L = simplify3(sub2(A2(f), mul2(v2(lam), g)));
  for (const name of freeVariables2(L))
    if (name !== lam && !variables.includes(name))
      refuse5("unbound", `${name} is not one of the variables`);
  const names = [...variables, lam];
  const region = { ...box, [lam]: opts.multiplier ?? [-16, 16] };
  const found = new ScalarField2(L, names).criticalPoints(region, { digits: opts.digits ?? 10, ...opts.maxBoxes ? { maxBoxes: opts.maxBoxes } : {} }).exact();
  const candidates = found.map((p) => ({
    point: Object.fromEntries(variables.map((name, i) => [name, p.point[i]])),
    multiplier: p.point[variables.length],
    value: p.value,
    unique: p.unique ?? null,
    proven: p.kind !== "possible"
  }));
  const proven = candidates.filter((c) => c.proven && c.value);
  const above = (c, d) => gt(c.value.low, d.value.high);
  const tops = proven.filter((c) => !proven.some((d) => above(d, c)));
  const bottoms = proven.filter((c) => !proven.some((d) => above(c, d)));
  const hull = (list) => list.length ? new RationalInterval(list.reduce((m, c) => lt(c.value.low, m) ? c.value.low : m, list[0].value.low), list.reduce((m, c) => gt(c.value.high, m) ? c.value.high : m, list[0].value.high)) : null;
  return {
    lagrangian: format2(L),
    candidates,
    max: tops.length ? { value: hull(tops), at: tops.map((c) => c.point) } : null,
    min: bottoms.length ? { value: hull(bottoms), at: bottoms.map((c) => c.point) } : null,
    complete: candidates.every((c) => c.proven)
  };
}

// ../shelf/analytic/src/trigpoly.js
var HALF = new Rational(1n, 2n);
var put = (P, k, a, b) => {
  if (k < 0) {
    k = -k;
    b = b.negate();
  }
  if (k === 0)
    b = ZERO3;
  const [a0, b0] = P.get(k) ?? [ZERO3, ZERO3];
  P.set(k, [a0.add(a), b0.add(b)]);
};
var constant = (c) => new Map([[0, [c, ZERO3]]]);
var addP = (A, B, sign = 1) => {
  const out = new Map([...A].map(([k, v]) => [k, [...v]]));
  for (const [k, [a, b]] of B)
    put(out, k, sign > 0 ? a : a.negate(), sign > 0 ? b : b.negate());
  return out;
};
var scaleP = (A, c) => new Map([...A].map(([k, [a, b]]) => [k, [a.multiply(c), b.multiply(c)]]));
function mulP(A, B) {
  const out = new Map;
  for (const [m, [a1, b1]] of A)
    for (const [n, [a2, b2]] of B) {
      const cc = a1.multiply(a2).multiply(HALF);
      const ss = b1.multiply(b2).multiply(HALF);
      const sc = b1.multiply(a2).multiply(HALF);
      const cs = a1.multiply(b2).multiply(HALF);
      put(out, m - n, cc.add(ss), sc.subtract(cs));
      put(out, m + n, cc.subtract(ss), sc.add(cs));
    }
  return out;
}
function trigPolynomial(ast, modeOf) {
  const go = (t) => {
    const c = constantRational(t);
    if (c !== null)
      return constant(c);
    if (t.type === "call" && (t.name === "sin" || t.name === "cos")) {
      const k = modeOf(t.args[0]);
      if (k === null)
        return null;
      const P = new Map;
      put(P, k, t.name === "cos" ? ONE3 : ZERO3, t.name === "sin" ? ONE3 : ZERO3);
      return P;
    }
    if (t.type !== "op")
      return null;
    const A = go(t.args[0]);
    if (A === null)
      return null;
    if (t.op === "neg")
      return scaleP(A, ONE3.negate());
    if (t.op === "^") {
      const e = constantRational(t.args[1]);
      if (e === null || e.denominator !== 1n || e.numerator < 0n || e.numerator > 12n)
        return null;
      let out = constant(ONE3);
      for (let i = 0n;i < e.numerator; i++)
        out = mulP(out, A);
      return out;
    }
    if (t.op === "/") {
      const d = constantRational(t.args[1]);
      return d === null || d.numerator === 0n ? null : scaleP(A, d.reciprocal());
    }
    const B = go(t.args[1]);
    if (B === null)
      return null;
    if (t.op === "+")
      return addP(A, B);
    if (t.op === "-")
      return addP(A, B, -1);
    if (t.op === "*")
      return mulP(A, B);
    return null;
  };
  const P = go(ast);
  if (P === null)
    return null;
  return [...P].map(([k, [a, b]]) => ({ k, a, b })).filter((m) => m.a.numerator !== 0n || m.b.numerator !== 0n).sort((x, y) => x.k - y.k);
}

// ../shelf/analytic/src/characteristics.js
var qOf2 = (x) => x instanceof Rational ? x : typeof x === "string" || typeof x === "number" ? toRational2(x) : toQ3(x);
var subst5 = (t, name, by) => t.type === "var" ? t.name === name ? by : t : t.args ? { ...t, args: t.args.map((a) => subst5(a, name, by)) } : t;
var out2 = (iv) => iv.toRationalInterval();
function leastOn(ast, name, a, b, bits) {
  const enc = (l, r) => encloseAst2(ast, { [name]: l.equals(r) ? Iv.point(l) : new Iv(l, r) }, bits);
  let upper = [a, b, a.add(b).divide(TWO3)].map((p) => enc(p, p).hi).reduce((m, q) => q.compareTo(m) < 0 ? q : m);
  let cells = [[a, b, enc(a, b).lo]];
  let lower = cells[0][2];
  const tol = new Rational(1n, 1n << 30n);
  for (let round = 0;round < 48 && upper.subtract(lower).compareTo(tol) > 0 && cells.length < 4096; round++) {
    const next = [];
    for (const [l, r] of cells) {
      const m = l.add(r).divide(TWO3);
      const top = enc(m, m).hi;
      if (top.compareTo(upper) < 0)
        upper = top;
      for (const [p, q] of [[l, m], [m, r]])
        next.push([p, q, enc(p, q).lo]);
    }
    cells = next.filter((c) => c[2].compareTo(upper) <= 0);
    lower = cells.map((c) => c[2]).reduce((m, q) => q.compareTo(m) < 0 ? q : m);
  }
  return new Iv(lower, upper);
}
function positiveOn(ast, name, a, b, bits, depth = 14) {
  let lo;
  try {
    lo = encloseAst2(ast, { [name]: new Iv(a, b) }, bits).lo;
  } catch {
    lo = null;
  }
  if (lo !== null && lo.numerator > 0n)
    return true;
  if (depth === 0)
    return false;
  const m = a.add(b).divide(TWO3);
  return positiveOn(ast, name, a, m, bits, depth - 1) && positiveOn(ast, name, m, b, bits, depth - 1);
}

class TransportSolution {
  constructor(spec) {
    Object.assign(this, spec);
  }
  at(xv, tv = 0) {
    const [X, T] = [qOf2(xv), qOf2(tv)];
    const foot = this._foot(X, T, this._bits).roundOut(this._bits);
    const f0 = foot.lo.equals(foot.hi) ? constantRational(this._initial, { [this.variables.x]: foot.lo }) : null;
    let val = f0 !== null ? Iv.point(f0) : encloseAst2(this._initial, { [this.variables.x]: foot }, this._bits);
    const { k, s } = this._along;
    if (k.numerator !== 0n) {
      if (T.numerator !== 0n) {
        const E = encloseAst2(toAst3("exp(a_)"), { a_: Iv.point(k.multiply(T).negate()) }, this._bits);
        val = val.mul(E).add(Iv.point(ONE3).sub(E).scale(s.divide(k)));
      }
    } else if (s.numerator !== 0n)
      val = val.add(Iv.point(s.multiply(T)));
    return { value: out2(val.roundOut(this._bits)), foot: out2(foot) };
  }
  residual(xv, tv) {
    if (!this._residual)
      refuse5("no-formula", "there is no closed formula to differentiate: compare .at() with a difference quotient instead");
    const { x, t } = this.variables;
    const env = { [x]: qOf2(xv), [t]: qOf2(tv) };
    const exact = constantRational(this._residual, env);
    if (exact !== null)
      return new RationalInterval(exact, exact);
    return out2(encloseAst2(this._residual, { [x]: Iv.point(env[x]), [t]: Iv.point(env[t]) }, this._bits));
  }
}
function transport({ speed, decay = 0, source = 0, initial, interval = null, digits = 12, order = 8, tol = "1e-8", x = "x", t = "t", u = "u" }) {
  if (initial === undefined || speed === undefined)
    refuse5("bad-problem", "give the speed and the initial values");
  const c = simplify3(toAst3(typeof speed === "number" ? String(speed) : speed));
  const f = toAst3(typeof initial === "number" ? String(initial) : initial);
  const k = constantRational(toAst3(String(decay)));
  const s = constantRational(toAst3(String(source)));
  if (k === null || s === null)
    refuse5("bad-problem", "decay and source must be numbers");
  for (const name of freeVariables2(f))
    if (name !== x)
      refuse5("unbound", `the initial values are a formula in ${x} alone, but ${name} appears`);
  const cv = freeVariables2(c);
  for (const name of cv)
    if (![x, t, u].includes(name))
      refuse5("unbound", `${name} has no value: the speed is a formula in ${x}, ${t} or ${u}`);
  const bits = bitsForDigits2(digits) + 32;
  const X = v2(x);
  const Tt = v2(t);
  const equation = `${u}_${t} + (${format2(c)})*${u}_${x}${k.numerator === 0n ? "" : ` + ${k}*${u}`} = ${s}`;
  const base = { equation, variables: { x, t, u }, _initial: f, _along: { k, s }, _bits: bits };
  const formulaFrom = (footAst) => {
    let body = subst5(f, x, footAst);
    if (k.numerator !== 0n) {
      const E = call2("exp", op2("neg", op2("*", num2(k), Tt)));
      body = op2("*", body, E);
      if (s.numerator !== 0n)
        body = op2("+", body, op2("*", num2(s.divide(k)), op2("-", num2(ONE3), E)));
    } else if (s.numerator !== 0n)
      body = op2("+", body, op2("*", num2(s), Tt));
    return simplify3(body);
  };
  const residualOf = (U) => {
    let r = op2("+", derivative2(U, t), op2("*", c, derivative2(U, x)));
    if (k.numerator !== 0n)
      r = op2("+", r, op2("*", num2(k), U));
    if (s.numerator !== 0n)
      r = op2("-", r, num2(s));
    return simplify3(r);
  };
  const neverLinear = { never: true, time: null, reason: `the speed does not involve ${u}, so the characteristics are the solutions of one ordinary equation d${x}/d${t} = c and two of them never meet` };
  if (cv.has(u)) {
    if (cv.has(x) || cv.has(t))
      refuse5("unsupported", `a speed that involves ${u} together with ${x} or ${t} is not handled: the characteristics are then not straight lines`);
    if (k.numerator !== 0n || s.numerator !== 0n)
      refuse5("unsupported", `with a speed that involves ${u}, decay and source must be 0 here`);
    const F = simplify3(subst5(c, u, f));
    const dF = simplify3(derivative2(F, x));
    const G1 = (T) => op2("+", num2(ONE3), op2("*", dF, num2(T)));
    const [a, b] = interval ? interval.map(qOf2) : [null, null];
    if (interval && a.compareTo(b) >= 0)
      refuse5("bad-problem", "the interval must have a < b");
    const where = interval ? `starting points in [${a}, ${b}]` : "all starting points";
    let crossing;
    if (weakSign(dF, {}) >= 1 || dF.type === "num" && dF.value.numerator >= 0n) {
      crossing = { never: true, time: null, reason: `the speed F(ξ) = ${format2(F)} of the characteristic from ξ never decreases (F′ = ${format2(dF)} ≥ 0 everywhere), so later characteristics never catch earlier ones` };
    } else if (interval) {
      const m = leastOn(dF, x, a, b, bits);
      if (m.lo.numerator >= 0n)
        crossing = { never: true, time: null, reason: `F′ = ${format2(dF)} ≥ 0 for ${where}, so those characteristics never cross` };
      else if (m.hi.numerator < 0n) {
        const time = new Iv(m.lo.reciprocal().negate(), m.hi.reciprocal().negate());
        crossing = { never: false, time: out2(time), reason: `characteristics first cross at t = −1/min F′, with F(ξ) = ${format2(F)} and min F′ in [${m.lo.toNumber()}, ${m.hi.toNumber()}] over ${where}` };
      } else
        crossing = { never: null, time: null, reason: `the least value of F′ over ${where} could not be separated from 0` };
    } else {
      crossing = { never: null, time: null, reason: `whether characteristics cross depends on the least value of F′ = ${format2(dF)}; pass interval: [a, b] for the breaking time over starting points in [a, b]` };
    }
    return new TransportSolution({
      ...base,
      kind: "quasilinear",
      characteristics: `${x} = ξ + (${format2(F)} at ${x} = ξ)*${t}: straight lines, ${u} constant on each`,
      foot: null,
      formula: null,
      implicit: `${u} = f(ξ) with ξ + (${format2(F)} at ${x} = ξ)*${t} = ${x}`,
      crossing,
      _foot(xq, tq, bb) {
        if (tq.numerator < 0n)
          refuse5("bad-point", `${t} must be ≥ 0`);
        if (tq.numerator === 0n)
          return Iv.point(xq);
        if (crossing.never === false && tq.compareTo(crossing.time.low) >= 0) {
          refuse5("crossed", `characteristics have crossed by ${t} = ${tq} (the breaking time is about ${crossing.time.low.toNumber()}): the equation has no single-valued solution there`);
        }
        const G = (p) => encloseAst2(F, { [x]: Iv.point(p) }, bb).scale(tq).add(Iv.point(p.subtract(xq)));
        let L;
        let R;
        if (interval) {
          [L, R] = [a, b];
          if (!(G(L).hi.numerator <= 0n && G(R).lo.numerator >= 0n))
            refuse5("outside", `no characteristic from a starting point in [${a}, ${b}] is shown to pass through (${xq}, ${tq})`);
        } else {
          let W = ONE3;
          for (let i = 0;; i++) {
            [L, R] = [xq.subtract(W), xq.add(W)];
            if (G(L).hi.numerator <= 0n && G(R).lo.numerator >= 0n)
              break;
            if (i > 60)
              refuse5("no-bracket", `no starting point was bracketed for (${xq}, ${tq})`);
            W = W.multiply(TWO3);
          }
        }
        if (crossing.never !== true && !positiveOn(G1(tq), x, L, R, bb)) {
          refuse5("crossed", `1 + F′(ξ)*${t} > 0 could not be shown for ξ in [${L}, ${R}] at ${t} = ${tq}: characteristics may have crossed`);
        }
        const tol = new Rational(1n, 1n << BigInt(bb));
        while (R.subtract(L).compareTo(tol) > 0) {
          const m = L.add(R).divide(TWO3);
          const g = G(m);
          if (g.hi.numerator <= 0n)
            L = m;
          else if (g.lo.numerator >= 0n)
            R = m;
          else
            break;
        }
        return new Iv(L, R);
      }
    });
  }
  const cConst = constantRational(c);
  if (cConst !== null) {
    const footAst = simplify3(op2("-", X, op2("*", num2(cConst), Tt)));
    const U = formulaFrom(footAst);
    return new TransportSolution({
      ...base,
      kind: "constant speed",
      characteristics: `${format2(footAst)} = const`,
      foot: format2(footAst),
      formula: format2(U),
      crossing: { never: true, time: null, reason: "the characteristics are parallel straight lines" },
      _residual: residualOf(U),
      _foot: (xq, tq) => Iv.point(xq.subtract(cConst.multiply(tq)))
    });
  }
  const a1 = constantRational(simplify3(derivative2(c, x)));
  const b1 = a1 !== null && a1.numerator !== 0n ? constantRational(simplify3(subst5(c, x, num2(ZERO3)))) : null;
  if (b1 !== null && !cv.has(t)) {
    const shift = b1.divide(a1);
    const E = call2("exp", op2("neg", op2("*", num2(a1), Tt)));
    const footAst = simplify3(op2("-", op2("*", op2("+", X, num2(shift)), E), num2(shift)));
    const U = formulaFrom(footAst);
    return new TransportSolution({
      ...base,
      kind: "linear speed",
      characteristics: `${format2(simplify3(op2("*", op2("+", X, num2(shift)), E)))} = const`,
      foot: format2(footAst),
      formula: format2(U),
      crossing: neverLinear,
      _residual: residualOf(U),
      _foot(xq, tq, bb) {
        if (tq.numerator === 0n)
          return Iv.point(xq);
        const e = encloseAst2(toAst3("exp(a_)"), { a_: Iv.point(a1.multiply(tq).negate()) }, bb);
        return e.scale(xq.add(shift)).add(Iv.point(shift.negate()));
      }
    });
  }
  return new TransportSolution({
    ...base,
    kind: "variable speed",
    characteristics: `solutions of d${x}/d${t} = ${format2(c)}`,
    foot: null,
    formula: null,
    crossing: neverLinear,
    _foot(xq, tq) {
      if (tq.numerator === 0n)
        return Iv.point(xq);
      const sol = solve3({ f: format2(c), vars: [x], time: t, y0: xq, t0: tq, until: 0, order, tol, track: false }).exact();
      if (!sol.complete)
        refuse5("no-enclosure", `the characteristic through (${xq}, ${tq}) could not be followed back to ${t} = 0: ${sol.reason ?? "the validated solve stopped early"}`);
      return Iv.from(sol.at(0));
    }
  });
}

// ../shelf/analytic/src/pde.js
var qOf3 = (x) => x instanceof Rational ? x : typeof x === "string" || typeof x === "number" ? toRational2(x) : toQ3(x);
var Q2 = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
var ev = (text, env, bits) => encloseAst2(typeof text === "string" ? toAst3(text) : text, env, bits);
var pt = (q) => Iv.point(q);
var out3 = (iv) => iv.toRationalInterval();
function supAbs(f, a, b, variableName) {
  const r = fn2(f, { variable: variableName, params: {} }).range([a, b]).exact();
  return Iv.from(r).mag;
}
var PI2 = (bits) => ev("pi", {}, bits);
var EXP = (iv, bits) => ev("exp(s_)", { s_: iv }, bits);
function geometricTail(rho, N) {
  if (rho.hi.compareTo(ONE3) >= 0)
    return null;
  return rho.hi.pow(N + 1).divide(ONE3.subtract(rho.hi));
}

class SeriesSolution {
  constructor(spec) {
    Object.assign(this, spec);
  }
  at(...point) {
    const bits = this._bits;
    const { partial, tail } = this._at(point.map(qOf3), bits);
    if (tail === null)
      return { value: null, partial: out3(partial), tail: null };
    const t = Iv.sym(tail);
    return { value: out3(partial.add(t).roundOut(bits)), partial: out3(partial.roundOut(bits)), tail: new Rational(tail.numerator, tail.denominator) };
  }
  formula(terms = this.terms, digits = 6) {
    return this._formula(Math.min(terms, this.terms), digits);
  }
}
var dec = (iv, digits) => {
  const m = Iv.from(iv).mid.toNumber();
  return Math.abs(m) < 10 ** -digits ? 0 : Number(m.toPrecision(digits));
};
var tidyText = (s) => s.replaceAll("+ -", "- ").replace(/(^|[^\d.])1\*/g, "$1").replaceAll("/1)", ")");
function heat({ k = 1, length = 1, initial, ends = "fixed", terms = 8, digits = 10, x = "x" }) {
  const L = qOf3(length);
  const kq = qOf3(k);
  if (kq.numerator <= 0n || L.numerator <= 0n)
    refuse5("bad-problem", "k and the length must be positive");
  const kind = ends === "fixed" ? "sine" : ends === "insulated" ? "cosine" : refuse5("bad-problem", 'ends is "fixed" or "insulated"');
  const fs = fourier(initial, [0, L], { kind, terms, digits, variable: x }).exact();
  const coeff = kind === "sine" ? fs.b : fs.a;
  const B = supAbs(initial, ZERO3, L, x).multiply(TWO3);
  const bits = bitsForDigits2(digits) + 32;
  const trig = kind === "sine" ? "sin" : "cos";
  return new SeriesSolution({
    equation: `u_t = ${kq}*u_xx`,
    kind,
    terms,
    length: L,
    k: kq,
    coefficients: coeff.slice(),
    modes: coeff.map((c, n) => ({ n, coefficient: c, rate: tidyText(`${kq}*(${n}*pi/${L})^2`) })).slice(kind === "sine" ? 1 : 0),
    _bits: bits,
    _at([xv, tv], b) {
      if (tv.numerator < 0n)
        refuse5("bad-point", "the heat equation runs forward in time: t ≥ 0");
      const pi = PI2(b);
      const w = pi.scale(L.reciprocal());
      let s = kind === "cosine" ? Iv.from(coeff[0]).scale(Q2(1, 2)) : pt(ZERO3);
      for (let n = 1;n <= terms; n++) {
        const wn = w.scale(Q2(n));
        const decay = EXP(wn.mul(wn).scale(kq.multiply(tv)).neg(), b);
        const shape = ev(`${trig}(s_)`, { s_: wn.scale(xv) }, b);
        s = s.add(Iv.from(coeff[n]).mul(decay).mul(shape)).roundOut(b + 16);
      }
      let tail = null;
      if (tv.numerator > 0n) {
        const c = w.mul(w).scale(kq.multiply(tv));
        const rho = EXP(c.scale(Q2(terms + 1)).neg(), b);
        const g = geometricTail(rho, terms);
        tail = g === null ? null : B.multiply(g);
      }
      return { partial: s, tail };
    },
    _formula(N, d) {
      const parts = [];
      if (kind === "cosine")
        parts.push(`${dec(coeff[0], d) / 2}`);
      for (let n = 1;n <= N; n++) {
        const c = dec(coeff[n], d);
        if (c === 0)
          continue;
        parts.push(`${c}*exp(-${kq.multiply(Q2(n * n)).divide(L.multiply(L))}*pi^2*t)*${trig}(${Q2(n).divide(L)}*pi*${x})`);
      }
      return tidyText(parts.join(" + ")) || "0";
    }
  });
}
function laplaceRectangle({ width = 1, height = 1, top, terms = 8, digits = 10, x = "x" }) {
  const a = qOf3(width);
  const b = qOf3(height);
  const finite = finiteRectangle(top, a, b, x, digits);
  if (finite)
    return finite;
  const fs = fourier(top, [0, a], { kind: "sine", terms, digits, variable: x }).exact();
  const B = supAbs(top, ZERO3, a, x).multiply(TWO3);
  const bits = bitsForDigits2(digits) + 32;
  return new SeriesSolution({
    equation: "u_xx + u_yy = 0",
    kind: "sine",
    terms,
    width: a,
    height: b,
    coefficients: fs.b.slice(),
    modes: fs.b.map((c, n) => ({ n, coefficient: c, shape: `sinh(${n}*pi*y/${a})/sinh(${n}*pi*${b}/${a})*sin(${n}*pi*${x}/${a})` })).slice(1),
    _bits: bits,
    _at([xv, yv], bb) {
      if (yv.numerator < 0n || yv.compareTo(b) > 0 || xv.numerator < 0n || xv.compareTo(a) > 0)
        refuse5("bad-point", "the point is outside the rectangle");
      const w = PI2(bb).scale(a.reciprocal());
      let s = pt(ZERO3);
      for (let n = 1;n <= terms; n++) {
        const wn = w.scale(Q2(n));
        const ratio = ev("sinh(p_)/sinh(q_)", { p_: wn.scale(yv), q_: wn.scale(b) }, bb);
        s = s.add(Iv.from(fs.b[n]).mul(ratio).mul(ev("sin(s_)", { s_: wn.scale(xv) }, bb))).roundOut(bb + 16);
      }
      let tail = null;
      if (yv.compareTo(b) < 0) {
        const rho = EXP(w.scale(b.subtract(yv)).neg(), bb);
        const g = geometricTail(rho, terms);
        const fix = pt(ONE3).sub(EXP(w.scale(b.multiply(TWO3)).neg(), bb));
        tail = g === null ? null : B.multiply(g).divide(fix.lo);
      }
      return { partial: s, tail };
    },
    _formula(N, d) {
      const parts = [];
      for (let n = 1;n <= N; n++) {
        const c = dec(fs.b[n], d);
        if (c !== 0)
          parts.push(`${c}*sinh(${Q2(n).divide(a)}*pi*y)/sinh(${Q2(n).multiply(b).divide(a)}*pi)*sin(${Q2(n).divide(a)}*pi*${x})`);
      }
      return tidyText(parts.join(" + ")) || "0";
    }
  });
}
function laplaceDisc({ radius = 1, boundary, terms = 8, digits = 10, angle = "theta" }) {
  const R0 = qOf3(radius);
  const finite = finiteDisc(boundary, R0, angle, digits);
  if (finite)
    return finite;
  const inS = substituteAngle(boundary, angle);
  const fs = fourier(inS, [0, 1], { kind: "full", terms, digits, variable: "s_" }).exact();
  const B = supAbs(inS, ZERO3, ONE3, "s_").multiply(TWO3);
  const bits = bitsForDigits2(digits) + 32;
  return new SeriesSolution({
    equation: "u_rr + u_r/r + u_θθ/r² = 0",
    kind: "full",
    terms,
    radius: R0,
    coefficients: { a: fs.a.slice(), b: fs.b.slice() },
    mean: out3(Iv.from(fs.a[0]).scale(Q2(1, 2))),
    _bits: bits,
    _at([rv, sv], bb) {
      if (rv.numerator < 0n || rv.compareTo(R0) > 0)
        refuse5("bad-point", "the point is outside the disc");
      const rho = rv.divide(R0);
      const theta = PI2(bb).scale(TWO3.multiply(sv));
      let s = Iv.from(fs.a[0]).scale(Q2(1, 2));
      let rn = ONE3;
      for (let n = 1;n <= terms; n++) {
        rn = rn.multiply(rho);
        const ang = theta.scale(Q2(n));
        const term = Iv.from(fs.a[n]).mul(ev("cos(s_)", { s_: ang }, bb)).add(Iv.from(fs.b[n]).mul(ev("sin(s_)", { s_: ang }, bb)));
        s = s.add(term.scale(rn)).roundOut(bb + 16);
      }
      const g = rho.compareTo(ONE3) < 0 ? geometricTail(pt(rho), terms) : null;
      return { partial: s, tail: g === null ? null : B.multiply(TWO3).multiply(g) };
    },
    _formula(N, d) {
      const parts = [`${dec(fs.a[0], d) / 2}`];
      for (let n = 1;n <= N; n++) {
        const [an, bn] = [dec(fs.a[n], d), dec(fs.b[n], d)];
        if (an !== 0)
          parts.push(`${an}*(r/${R0})^${n}*cos(${n}*${angle})`);
        if (bn !== 0)
          parts.push(`${bn}*(r/${R0})^${n}*sin(${n}*${angle})`);
      }
      return tidyText(parts.join(" + "));
    }
  });
}
function substituteAngle(f, angle) {
  const ast = toAst3(f);
  const by = op2("*", op2("*", num2(2), { type: "var", name: "pi" }), v2("s_"));
  const piTree = toAst3("2*pi*s_");
  const sub = (t) => t.type === "var" && t.name === angle ? piTree : t.args ? { ...t, args: t.args.map(sub) } : t;
  return format2(sub(ast));
}
function wave({ c = 1, length = null, position = "0", velocity = "0", digits = 12, x = "x" }) {
  const cq = qOf3(c);
  if (cq.numerator <= 0n)
    refuse5("bad-problem", "the speed c must be positive");
  const L = length === null ? null : qOf3(length);
  const bits = bitsForDigits2(digits) + 32;
  const fAst = toAst3(position);
  const gAst = toAst3(velocity);
  const gZero = format2(gAst) === "0";
  const tol = new Rational(1n, 10n ** BigInt(digits));
  const fold = (s) => {
    if (L === null)
      return { r: s, sign: 1 };
    const P2 = L.multiply(TWO3);
    const kf = s.divide(P2);
    const floor = kf.numerator >= 0n ? kf.numerator / kf.denominator : -((-kf.numerator + kf.denominator - 1n) / kf.denominator);
    let r = s.subtract(P2.multiply(new Rational(floor)));
    let sign = 1;
    if (r.compareTo(L) > 0) {
      r = P2.subtract(r);
      sign = -1;
    }
    return { r, sign };
  };
  const fAt = (s) => {
    const { r, sign } = fold(s);
    const val = encloseAst2(fAst, { [x]: pt(r) }, bits);
    return sign < 0 ? val.neg() : val;
  };
  const GAt = (s) => {
    if (gZero)
      return pt(ZERO3);
    if (L === null) {
      if (s.numerator === 0n)
        return pt(ZERO3);
      const iv = s.numerator > 0n ? quad1(gAst, x, {}, ZERO3, s, { tol, bits }).iv : quad1(gAst, x, {}, s, ZERO3, { tol, bits }).iv.neg();
      return iv;
    }
    const { r } = fold(s);
    return r.numerator === 0n ? pt(ZERO3) : quad1(gAst, x, {}, ZERO3, r, { tol, bits }).iv;
  };
  return {
    equation: `u_tt = ${cq.multiply(cq)}*u_xx`,
    speed: cq,
    length: L,
    at(xv, tv) {
      const X = qOf3(xv);
      const T = qOf3(tv);
      if (L !== null && (X.numerator < 0n || X.compareTo(L) > 0))
        refuse5("bad-point", "x is outside the interval");
      const [lo, hi] = [X.subtract(cq.multiply(T)), X.add(cq.multiply(T))];
      const travelling = fAt(lo).add(fAt(hi)).scale(Q2(1, 2));
      const fromVelocity = GAt(hi).sub(GAt(lo)).scale(cq.multiply(TWO3).reciprocal());
      return out3(travelling.add(fromVelocity).roundOut(bits));
    },
    travelling: gZero ? { right: format2(substituteVar(fAst, x, `${x} - ${cq}*t`)), left: format2(substituteVar(fAst, x, `${x} + ${cq}*t`)) } : null,
    modes(N = 6) {
      if (L === null)
        refuse5("bad-problem", "standing waves belong to the problem on an interval: pass length");
      const A = fourier(position, [0, L], { kind: "sine", terms: N, digits: Math.min(digits, 10), variable: x }).exact();
      const Bv = gZero ? null : fourier(velocity, [0, L], { kind: "sine", terms: N, digits: Math.min(digits, 10), variable: x }).exact();
      const pi = PI2(bits);
      const res = [];
      for (let n = 1;n <= N; n++) {
        const omega = pi.scale(cq.multiply(Q2(n)).divide(L));
        res.push({
          n,
          frequency: `${cq.multiply(Q2(n)).divide(L)}*pi`,
          cos: A.b[n],
          sin: Bv ? out3(Iv.from(Bv.b[n]).div(omega).roundOut(bits)) : new RationalInterval(ZERO3, ZERO3)
        });
      }
      return res;
    }
  };
}
function substituteVar(ast, name, text) {
  const by = toAst3(text);
  const go = (t) => t.type === "var" && t.name === name ? by : t.args ? { ...t, args: t.args.map(go) } : t;
  return go(ast);
}
function sturmLiouville({ p = "1", q = "0", w = "1", interval, count = 3, from = 0, to = 400, x = "x", width = "1e-6", certify = true, order = 10, tol = "1e-10" }) {
  const [a, b] = interval.map(qOf3);
  const [pA, qA, wA] = [p, q, w].map((e) => toAst3(typeof e === "number" ? String(e) : e));
  const pf = compileFloat3(pA);
  const qf = compileFloat3(qA);
  const wf = compileFloat3(wA);
  const shoot = (lam) => {
    const steps = 2000;
    const h = (b.toNumber() - a.toNumber()) / steps;
    let xv = a.toNumber();
    let y = 0;
    let z = pf({ [x]: xv });
    const f = (xx, yy, zz) => [zz / pf({ [x]: xx }), (qf({ [x]: xx }) - lam * wf({ [x]: xx })) * yy];
    for (let i = 0;i < steps; i++) {
      const k1 = f(xv, y, z);
      const k2 = f(xv + h / 2, y + h / 2 * k1[0], z + h / 2 * k1[1]);
      const k3 = f(xv + h / 2, y + h / 2 * k2[0], z + h / 2 * k2[1]);
      const k4 = f(xv + h, y + h * k3[0], z + h * k3[1]);
      y += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      z += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      xv += h;
    }
    return y;
  };
  const found = [];
  const lo0 = typeof from === "number" ? from : toQ3(from).toNumber();
  const hi0 = typeof to === "number" ? to : toQ3(to).toNumber();
  const scan = 800;
  let prev = shoot(lo0);
  let lamPrev = lo0;
  for (let i = 1;i <= scan && found.length < count; i++) {
    const lam = lo0 + (hi0 - lo0) * i / scan;
    const cur = shoot(lam);
    if (prev === 0 || prev * cur < 0) {
      let [l, r, fl] = [lamPrev, lam, prev];
      for (let it = 0;it < 60; it++) {
        const m = (l + r) / 2;
        const fm = shoot(m);
        if (fl * fm <= 0)
          r = m;
        else
          [l, fl] = [m, fm];
      }
      found.push((l + r) / 2);
    }
    prev = cur;
    lamPrev = lam;
  }
  const half = qOf3(width).divide(TWO3);
  const pT = format2(pA);
  const rhs = [`z_/(${pT})`, `((${format2(qA)}) - lam_*(${format2(wA)}))*y_`];
  const endSign = (lam) => {
    const p0 = encloseAst2(pA, { [x]: pt(a) }, 96);
    const sol = solve3({ f: rhs, vars: ["y_", "z_"], time: x, y0: [ZERO3, p0.isPoint ? p0.lo : p0.toRationalInterval()], t0: a, until: b, params: { lam_: lam }, order, tol, track: false }).exact();
    if (!sol.complete)
      return null;
    const yb = sol.final[0];
    return yb.low.numerator > 0n ? 1 : yb.high.numerator < 0n ? -1 : null;
  };
  return found.map((est, index) => {
    const centre = toRational2(est.toFixed(9));
    const lo = centre.subtract(half);
    const hi = centre.add(half);
    let proven = false;
    if (certify) {
      const s1 = endSign(lo);
      const s2 = s1 === null ? null : endSign(hi);
      proven = s1 !== null && s2 !== null && s1 !== s2;
    }
    return { index: index + 1, eigenvalue: new RationalInterval(lo, hi), estimate: est, proven };
  });
}
function classifyPDE(coefficients, opts = {}) {
  const [xName, yName] = opts.variables ?? ["x", "y"];
  const { A = "0", B = "0", C = "0" } = Array.isArray(coefficients) ? { A: coefficients[0], B: coefficients[1], C: coefficients[2] } : coefficients;
  const [a, b, c] = [A, B, C].map((t) => toAst3(typeof t === "number" ? String(t) : t));
  const disc = simplify3(op2("-", op2("*", b, b), op2("*", op2("*", num2(Q2(4)), a), c)));
  const typeOf = (sign) => sign > 0 ? "hyperbolic" : sign < 0 ? "elliptic" : "parabolic";
  const signOf = (iv) => iv.lo.numerator > 0n ? 1 : iv.hi.numerator < 0n ? -1 : iv.isPoint ? 0 : null;
  const text = format2(disc);
  const constant = constantRational(disc);
  let regions;
  if (constant !== null) {
    const t = typeOf(constant.numerator > 0n ? 1 : constant.numerator < 0n ? -1 : 0);
    regions = { hyperbolic: t === "hyperbolic" ? "everywhere" : "nowhere", parabolic: t === "parabolic" ? "everywhere" : "nowhere", elliptic: t === "elliptic" ? "everywhere" : "nowhere" };
  } else {
    regions = { hyperbolic: `${text} > 0`, parabolic: `${text} = 0`, elliptic: `${text} < 0` };
    const free = [...freeVariables2(disc)];
    if (free.length === 1) {
      const v = free[0];
      const s = constantRational(simplify3(derivative2(disc, v)));
      const r = constantRational(disc, { [v]: ZERO3 });
      if (s !== null && r !== null && s.numerator !== 0n) {
        const cut = r.negate().divide(s);
        const [above, below] = s.numerator > 0n ? ["hyperbolic", "elliptic"] : ["elliptic", "hyperbolic"];
        const side = { [above]: `${v} > ${cut}`, [below]: `${v} < ${cut}` };
        regions = { hyperbolic: side.hyperbolic, parabolic: `${v} = ${cut}`, elliptic: side.elliptic };
      }
    }
  }
  const evalAt = (env) => {
    const exact = constantRational(disc, env);
    if (exact !== null)
      return Iv.point(exact);
    return encloseAst2(disc, Object.fromEntries(Object.entries(env).map(([k, q]) => [k, q instanceof Iv ? q : Iv.point(q)])), 120);
  };
  return {
    discriminant: text,
    type: constant === null ? null : regions.hyperbolic === "everywhere" ? "hyperbolic" : regions.elliptic === "everywhere" ? "elliptic" : "parabolic",
    regions,
    at(x, y) {
      const s = signOf(evalAt({ [xName]: qOf3(x), [yName]: qOf3(y) }));
      return s === null ? null : typeOf(s);
    },
    on([[x0, x1], [y0, y1]]) {
      const iv = encloseAst2(disc, { [xName]: new Iv(qOf3(x0), qOf3(x1)), [yName]: new Iv(qOf3(y0), qOf3(y1)) }, 120);
      const s = signOf(iv);
      return s === null ? null : typeOf(s);
    }
  };
}
function modeReader(x, unitPi) {
  return (arg) => {
    const d = simplify3(derivative2(arg, x));
    if (freeVariables2(d).size)
      return null;
    const at0 = simplify3(substitute(arg, x, num2(ZERO3)));
    const zero = constantRational(at0)?.numerator === 0n || piMultiple(at0)?.numerator === 0n;
    if (!zero)
      return null;
    const k = unitPi === null ? constantRational(d) : piMultiple(d)?.divide(unitPi) ?? null;
    return k !== null && k.denominator === 1n && k.abs().numerator <= 512n ? Number(k.numerator) : null;
  };
}
var substitute = (t, name, by) => t.type === "var" ? t.name === name ? by : t : t.args ? { ...t, args: t.args.map((u) => substitute(u, name, by)) } : t;
var coefText = (c, body) => c.equals(ONE3) ? body : c.equals(ONE3.negate()) ? `-${body}` : `${c}*${body}`;
var joinTerms = (parts) => parts.length ? parts.join(" + ").replaceAll("+ -", "- ") : "0";
function finiteDisc(boundary, R0, angle, digits) {
  const modes = trigPolynomial(toAst3(boundary), modeReader(angle, null));
  if (!modes || modes.some((m) => m.k < 0))
    return null;
  const bits = bitsForDigits2(digits) + 32;
  const K = modes.reduce((m, t) => Math.max(m, t.k), 0);
  const rText = R0.equals(ONE3) ? "r" : `(r/${R0})`;
  const parts = [];
  for (const { k, a, b } of modes) {
    if (k === 0)
      parts.push(`${a}`);
    else {
      const rk = k === 1 ? rText : `${rText}^${k}`;
      const ang = k === 1 ? angle : `${k}*${angle}`;
      if (a.numerator !== 0n)
        parts.push(coefText(a, `${rk}*cos(${ang})`));
      if (b.numerator !== 0n)
        parts.push(coefText(b, `${rk}*sin(${ang})`));
    }
  }
  const closedForm = joinTerms(parts);
  const a0 = modes.find((m) => m.k === 0)?.a ?? ZERO3;
  return new SeriesSolution({
    equation: "u_rr + u_r/r + u_θθ/r² = 0",
    kind: "full",
    exact: true,
    closedForm,
    terms: K,
    radius: R0,
    modes: modes.map(({ k, a, b }) => ({ n: k, a, b })),
    mean: new RationalInterval(a0, a0),
    _bits: bits,
    _at([rv, sv], bb) {
      if (rv.numerator < 0n || rv.compareTo(R0) > 0)
        refuse5("bad-point", "the point is outside the disc");
      const rho = rv.divide(R0);
      let s = pt(ZERO3);
      for (const { k, a, b } of modes) {
        if (k === 0) {
          s = s.add(pt(a));
          continue;
        }
        const turn = TWO3.multiply(sv).multiply(Q2(k));
        const exactTrig = (shift) => {
          const tree = cosPi(turn.subtract(shift));
          const c = tree ? constantRational(tree) : null;
          return c !== null ? pt(c) : ev(shift.numerator === 0n ? "cos(s_)" : "sin(s_)", { s_: PI2(bb).scale(turn) }, bb);
        };
        const term = pt(a).mul(exactTrig(ZERO3)).add(pt(b).mul(exactTrig(Q2(1, 2))));
        s = s.add(term.scale(rho.pow(k)));
      }
      return { partial: s, tail: ZERO3 };
    },
    _formula() {
      return closedForm;
    }
  });
}
function finiteRectangle(top, a, b, x, digits) {
  const modes = trigPolynomial(toAst3(top), modeReader(x, a.reciprocal()));
  if (!modes || modes.some((m) => m.k <= 0 || m.a.numerator !== 0n))
    return null;
  const bits = bitsForDigits2(digits) + 32;
  const K = modes.reduce((m, t) => Math.max(m, t.k), 0);
  const w = (n) => Q2(n).divide(a).equals(ONE3) ? "pi" : `${Q2(n).divide(a)}*pi`;
  const closedForm = joinTerms(modes.map(({ k, b: c }) => coefText(c, `sinh(${w(k)}*y)/sinh(${Q2(k).multiply(b).divide(a).equals(ONE3) ? "pi" : `${Q2(k).multiply(b).divide(a)}*pi`})*sin(${w(k)}*${x})`)));
  return new SeriesSolution({
    equation: "u_xx + u_yy = 0",
    kind: "sine",
    exact: true,
    closedForm,
    terms: K,
    width: a,
    height: b,
    modes: modes.map(({ k, b: c }) => ({ n: k, coefficient: c, shape: `sinh(${k}*pi*y/${a})/sinh(${k}*pi*${b}/${a})*sin(${k}*pi*${x}/${a})` })),
    _bits: bits,
    _at([xv, yv], bb) {
      if (yv.numerator < 0n || yv.compareTo(b) > 0 || xv.numerator < 0n || xv.compareTo(a) > 0)
        refuse5("bad-point", "the point is outside the rectangle");
      const wq = PI2(bb).scale(a.reciprocal());
      let s = pt(ZERO3);
      for (const { k, b: c } of modes) {
        const wn = wq.scale(Q2(k));
        const ratio = yv.equals(b) ? pt(ONE3) : ev("sinh(p_)/sinh(q_)", { p_: wn.scale(yv), q_: wn.scale(b) }, bb);
        const tree = cosPi(Q2(k).multiply(xv).divide(a).subtract(Q2(1, 2)));
        const sx = tree && constantRational(tree) !== null ? pt(constantRational(tree)) : ev("sin(s_)", { s_: wn.scale(xv) }, bb);
        s = s.add(pt(c).mul(ratio).mul(sx));
      }
      return { partial: s, tail: ZERO3 };
    },
    _formula() {
      return closedForm;
    }
  });
}

// ../shelf/analytic/src/epsilon.js
var q4 = (x) => x instanceof Rational ? x : typeof x === "string" || typeof x === "number" && !Number.isInteger(x) ? toRational2(String(x)) : toQ3(x);
var BITS = 160;
var soft2 = (f, fallback = null) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof AnalyticError2)
      return fallback;
    throw e;
  }
};
var tidy3 = (iv) => iv.isPoint ? iv.lo : iv.toRationalInterval();
function setup(f, x0, variable) {
  const ast = f instanceof AnalyticFunction2 ? f.ast : toAst3(f);
  const x = f instanceof AnalyticFunction2 ? f.variable : variable;
  const a = q4(x0);
  const at = (p) => {
    const exact = constantRational(ast, { [x]: p });
    return exact !== null ? Iv.point(exact) : encloseAst2(ast, { [x]: Iv.point(p) }, BITS);
  };
  const fa = at(a);
  return { ast, x, a, at, fa, dAst: simplify3(derivative2(ast, x)) };
}
function supWithin(s, delta) {
  const { ast, x, a, at, fa, dAst } = s;
  const [l, r] = [a.subtract(delta), a.add(delta)];
  const ends = [at(l).sub(fa), at(r).sub(fa)];
  const endSup = new Iv(ends[0].mig.compareTo(ends[1].mig) > 0 ? ends[0].mig : ends[1].mig, ends[0].mag.compareTo(ends[1].mag) > 0 ? ends[0].mag : ends[1].mag);
  const oneSign = (lo, hi) => {
    const d = soft2(() => encloseAst2(dAst, { [x]: new Iv(lo, hi) }, BITS));
    return d !== null && (ge(d.lo, ZERO3) || le(d.hi, ZERO3));
  };
  if (oneSign(l, a) && oneSign(a, r))
    return { sup: endSup, monotoneSides: true };
  const range = encloseAst2(ast, { [x]: new Iv(l, r) }, BITS).sub(fa).mag;
  const d = soft2(() => encloseAst2(dAst, { [x]: new Iv(l, r) }, BITS));
  const mean = d ? d.mag.multiply(delta) : null;
  return { sup: new Iv(endSup.lo, mean !== null && lt(mean, range) ? mean : range), monotoneSides: false };
}
function nearest(s, shift, W) {
  const g = simplify3(op2("-", s.ast, num2(shift)));
  const list = zeros4(g, [s.a.subtract(W), s.a.add(W)], { variable: s.x }).exact();
  let best = null;
  for (const z of list) {
    if (z.kind === "everywhere")
      return { distance: Iv.point(ZERO3), proven: true };
    let lo = z.at ?? z.lo;
    let hi = z.at ?? z.hi;
    const proven = z.kind === "exact" || z.kind === "sign-change" || z.unique === true;
    if (proven && !z.at && !lo.equals(hi)) {
      const sg = (p) => {
        const v = soft2(() => encloseAst2(g, { [s.x]: Iv.point(p) }, BITS));
        return v === null ? 0 : gt(v.lo, ZERO3) ? 1 : lt(v.hi, ZERO3) ? -1 : v.isPoint ? 2 : 0;
      };
      const sLo = sg(lo);
      if (sLo === 1 || sLo === -1) {
        for (let i = 0;i < 70; i++) {
          const m = lo.add(hi).divide(TWO3);
          const sm = sg(m);
          if (sm === 2) {
            lo = hi = m;
            break;
          }
          if (sm === 0)
            break;
          if (sm === sLo)
            lo = m;
          else
            hi = m;
        }
      }
    }
    const dLo = le(lo, s.a) && le(s.a, hi) ? ZERO3 : lt(hi, s.a) ? s.a.subtract(hi) : lo.subtract(s.a);
    const dHi = gt(s.a.subtract(lo).abs(), hi.subtract(s.a).abs()) ? s.a.subtract(lo).abs() : hi.subtract(s.a).abs();
    if (best === null || lt(dLo, best.distance.lo))
      best = { distance: new Iv(dLo, dHi), proven };
  }
  return best;
}
function deltaFor(f, x0, eps, { variable = "x", delta } = {}) {
  const e = q4(eps);
  if (e.numerator <= 0n)
    refuse5("bad-argument", "ε must be positive");
  const s = setup(f, x0, variable);
  const text = `|${format2(s.ast)} − f(${s.a})|`;
  if (delta !== undefined) {
    const d = q4(delta);
    if (d.numerator <= 0n)
      refuse5("bad-argument", "δ must be positive");
    const { sup, monotoneSides } = supWithin(s, d);
    const holds = lt(sup.hi, e) || monotoneSides && le(sup.hi, e) ? true : gt(sup.lo, e) ? false : null;
    return {
      delta: d,
      epsilon: e,
      holds,
      worst: tidy3(sup),
      reason: monotoneSides ? `f is monotone on each side of ${s.a}, so ${text} is largest at an end of [${s.a.subtract(d)}, ${s.a.add(d)}]: ${sup.isPoint ? sup.lo : `about ${sup.hi.toNumber()}`}` : `${text} is bounded over the interval by interval arithmetic and the mean value theorem`,
      certificate: holds === true ? deltaCertificate(s, e, d) : null
    };
  }
  let d = ONE3;
  let found = null;
  for (let i = 0;i < 300 && !found; i++) {
    const r = soft2(() => supWithin(s, d));
    if (r && lt(r.sup.hi, e))
      found = r;
    else
      d = d.divide(TWO3);
  }
  if (!found)
    refuse5("undecided", `no δ was found: f may not be continuous at ${s.a}`);
  let largest = null;
  let attainedAt = null;
  if (s.fa.isPoint) {
    let W = d.multiply(TWO3);
    for (let i = 0;i < 40 && largest === null; i++, W = W.multiply(TWO3)) {
      const near = soft2(() => [nearest(s, s.fa.lo.add(e), W), nearest(s, s.fa.lo.subtract(e), W)]);
      if (near === null)
        break;
      const cands = near.filter(Boolean);
      if (!cands.length)
        continue;
      cands.sort((u, w) => u.distance.lo.compareTo(w.distance.lo));
      const first = cands[0];
      if (first.proven && cands.every((c) => c === first || ge(c.distance.lo, first.distance.hi) || c.distance.lo.equals(first.distance.lo))) {
        largest = first.distance;
        attainedAt = first === near[0] ? "f(x) = f(x₀) + ε" : "f(x) = f(x₀) − ε";
      } else if (gt(first.distance.lo, d))
        d = first.distance.lo;
      break;
    }
  }
  let best = d;
  if (largest) {
    if (largest.isPoint)
      best = largest.lo;
    else {
      const digits = BigInt(Math.max(0, 2 - Math.floor(Math.log10(largest.lo.toNumber()))));
      const scale = 10n ** digits;
      const down = new Rational(largest.lo.multiply(new Rational(scale)).floor(), scale);
      best = gt(down, d) ? down : d;
    }
  }
  const check = supWithin(s, best);
  return {
    delta: best,
    epsilon: e,
    largest: largest ? tidy3(largest) : null,
    attainedAt,
    worst: tidy3(check.sup),
    reason: largest ? `${text} first reaches ε where ${attainedAt}, at distance ${largest.isPoint ? largest.lo : `about ${largest.lo.toNumber()}`} from ${s.a}; any smaller δ works` : `for |x − ${s.a}| ≤ ${best}, ${text} is at most ${check.sup.hi.toNumber().toPrecision(4)} < ε`,
    certificate: deltaCertificate(s, e, best)
  };
}
function deltaCertificate(s, e, d) {
  return Object.freeze({ kind: "δ for ε", claim: `|f(x) − f(x₀)| < ε whenever |x − x₀| < δ`, f: format2(s.ast), variable: s.x, x0: s.a, epsilon: e, delta: d });
}
function verifyDeltaCertificate(cert) {
  const s = setup(cert.f, cert.x0, cert.variable);
  const { a, x, ast, dAst, fa, at } = s;
  const [e, d] = [cert.epsilon, cert.delta];
  const checks = [];
  const floor = d.divide(new Rational(1n << 30n));
  let cells = Array.from({ length: 32 }, (_, i) => [a.subtract(d).add(d.multiply(new Rational(BigInt(i), 16n))), a.subtract(d).add(d.multiply(new Rational(BigInt(i + 1), 16n)))]);
  let ok = true;
  let work = 0;
  while (cells.length && ok) {
    const [l, r] = cells.pop();
    if (++work > 20000) {
      ok = false;
      break;
    }
    const v = soft2(() => encloseAst2(ast, { [x]: new Iv(l, r) }, BITS).sub(fa));
    if (v && lt(v.mag, e))
      continue;
    if (gt(r.subtract(l), floor)) {
      const m = l.add(r).divide(TWO3);
      cells.push([l, m], [m, r]);
      continue;
    }
    const atLeft = l.equals(a.subtract(d));
    const atRight = r.equals(a.add(d));
    const dv = soft2(() => encloseAst2(dAst, { [x]: new Iv(l, r) }, BITS));
    const strict = dv && (gt(dv.lo, ZERO3) || lt(dv.hi, ZERO3));
    const end = atLeft ? at(l).sub(fa) : atRight ? at(r).sub(fa) : null;
    const inner = atLeft ? at(r).sub(fa) : atRight ? at(l).sub(fa) : null;
    if (!(end && strict && le(end.mag, e) && lt(inner.mag, e)))
      ok = false;
  }
  checks.push({ check: `|f(x) − f(${a})| < ε on every cell of |x − ${a}| < ${d}`, ok });
  return { valid: ok, checks };
}
function verifyCertificate(cert) {
  if (!cert || typeof cert !== "object")
    refuse5("bad-argument", "verifyCertificate needs the certificate of a result");
  if (cert.kind === "N for ε")
    return verifySequenceCertificate(cert);
  if (cert.kind === "δ for ε")
    return verifyDeltaCertificate(cert);
  return refuse5("bad-argument", `unknown certificate kind ${cert.kind}`);
}
AnalyticFunction2.prototype.deltaFor = function(x0, eps, options) {
  return deltaFor(this, x0, eps, options);
};
export {
  AnalyticError2 as AnalyticError,
  AnalyticFunction2 as AnalyticFunction,
  BVPSolution,
  CONSTANTS2 as CONSTANTS,
  Curve2 as Curve,
  Cyclotomic,
  DEFAULTS2 as DEFAULTS,
  Domain2 as Domain,
  DomainClass2 as DomainClass,
  FUNCTIONS2 as FUNCTIONS,
  FourierSeries,
  FourierTransform,
  FunctionSequence,
  InverseFourier,
  Metric2 as Metric,
  ODESolution2 as ODESolution,
  PiecewiseFunction2 as PiecewiseFunction,
  PlanarSystem2 as PlanarSystem,
  PowerSeries,
  RecursiveSequence,
  Refinement2 as Refinement,
  Region2 as Region,
  ScalarField2 as ScalarField,
  Sequence,
  Series,
  Surface2 as Surface,
  TM2 as TM,
  TaylorModel2 as TaylorModel,
  acos3 as acos,
  alias,
  antiderivative2 as antiderivative,
  asin3 as asin,
  atan3 as atan,
  bernoulli3 as bernoulli,
  bisection2 as bisection,
  bitsForDigits2 as bitsForDigits,
  bvp,
  call2 as call,
  cbrt2 as cbrt,
  changeOfVariables,
  chebyshevNodes2 as chebyshevNodes,
  classifyPDE,
  compileFloat3 as compileFloat,
  constants2 as constants,
  convolution,
  cos3 as cos,
  cosh3 as cosh,
  createScope2 as createScope,
  curl2 as curl,
  curve2 as curve,
  cyclotomic,
  darboux2 as darboux,
  deltaFor,
  dft,
  differences2 as differences,
  derivative2 as differentiate,
  divergence2 as divergence,
  divergenceTheorem,
  enclose2 as enclose,
  encloseAst2 as encloseAst,
  equallySpaced2 as equallySpaced,
  erf2 as erf,
  erfFloat2 as erfFloat,
  exactEquation2 as exactEquation,
  exactOf2 as exactOf,
  exp3 as exp,
  extrema2 as extrema,
  fft,
  field2 as field,
  firstOrder2 as firstOrder,
  fixedPoint2 as fixedPoint,
  floatOp2 as floatOp,
  floatParts2 as floatParts,
  fn2 as fn,
  format2 as format,
  fourier,
  fourierTransform,
  freeVariables2 as freeVariables,
  functionSequence,
  gaussLegendre2 as gaussLegendre,
  gaussRule2 as gaussRule,
  gradientDescent2 as gradientDescent,
  greens,
  heat,
  heatLine,
  inflections2 as inflections,
  interpolate2 as interpolate,
  inverseFourier,
  inverseLaplace2 as inverseLaplace,
  jacobian3 as jacobian,
  jet2 as jet,
  lagrange,
  laplace2 as laplace,
  laplaceDisc,
  laplaceRectangle,
  laplaceSolve2 as laplaceSolve,
  leastSquares3 as leastSquares,
  legendre2 as legendre,
  lineIntegral2 as lineIntegral,
  linearODE2 as linearODE,
  linearSystem2 as linearSystem,
  live2 as live,
  log3 as log,
  log1p2 as log1p,
  metric2 as metric,
  modelOf2 as modelOf,
  nearestDouble2 as nearestDouble,
  newton2 as newton,
  num2 as num,
  ode2 as ode,
  odeMethod2 as odeMethod,
  op2 as op,
  parse3 as parse,
  parsePiecewiseText2 as parsePiecewiseText,
  partialFractions2 as partialFractions,
  exports_pde as pde,
  piecewise2 as piecewise,
  planarSystem2 as planarSystem,
  poles2 as poles,
  potential,
  power2 as power,
  powerSeries,
  quad1 as quadrature,
  quadratureRule2 as quadratureRule,
  reciprocal2 as reciprocal,
  recursive,
  richardson2 as richardson,
  romberg2 as romberg,
  rootOfUnity,
  roundoff2 as roundoff,
  sample,
  secant2 as secant,
  sequence,
  series2 as series,
  seriesSolution2 as seriesSolution,
  simplestBetween3 as simplestBetween,
  simplify3 as simplify,
  sin3 as sin,
  sinh3 as sinh,
  sinusoidSamples,
  spline2 as spline,
  sqrt5 as sqrt,
  stability2 as stability,
  stepSizeStudy2 as stepSizeStudy,
  stokes,
  sturmLiouville,
  sum,
  surface3 as surface,
  surfaceIntegral2 as surfaceIntegral,
  tan3 as tan,
  tanh3 as tanh,
  taylorRemainder,
  tidy2 as tidy,
  toRational2 as toRational,
  transport,
  v2 as v,
  verifyCertificate,
  verifySequenceCertificate,
  wave,
  where2 as where,
  zeros4 as zeros
};

//# debugId=2A83A34D6770A95F64756E2164756E21
//# sourceMappingURL=chunk-wavkh0np.js.map
