import {
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  sumAst,
  rationalSqrt,
  rationalRoots,
  partialFractions2,
  expTrigTerm,
  expTrigAst,
  expTrigDerivativeMatrix,
  terms,
  antiderivative2
} from "./chunk-zbx4p0p8.js";
import {
  tidy2,
  vanishesIdentically
} from "./chunk-e064wt9f.js";
import {
  refuse5,
  ZERO3,
  ONE3,
  TWO3,
  toQ3,
  isZero2,
  roundDyadic,
  Iv,
  add3,
  derivative,
  num2,
  v2,
  op2,
  call2,
  toRational2,
  toAst3,
  freeVariables2,
  constantRational,
  format2,
  derivative2,
  encloseAst2,
  deg,
  isZeroPoly,
  mul3,
  divmod,
  monic,
  gcd6,
  squareFree4,
  rationalFunction,
  ScalarField2,
  quad1,
  solve3,
  bitsForDigits2
} from "./chunk-jd3f32ev.js";

// ../shelf/analytic/src/geometry.js
var A = (x) => typeof x === "number" ? num2(toRational2(x)) : typeof x === "bigint" || x instanceof Rational ? num2(toQ3(x)) : toAst3(x);
var subst = (ast, map) => {
  if (ast.type === "var")
    return map[ast.name] ?? ast;
  if (ast.args)
    return { ...ast, args: ast.args.map((a) => subst(a, map)) };
  return ast;
};
var D = (ast, name) => tidy2(derivative2(ast, name));
var add = (a, b) => op2("+", a, b);
var sub = (a, b) => op2("-", a, b);
var mul = (a, b) => op2("*", a, b);
var div = (a, b) => op2("/", a, b);
var sqrt = (a) => call2("sqrt", a);
var neg = (a) => op2("neg", a);
var S = tidy2;
var sum = (list) => list.reduce(add);
var dot = (a, b) => S(sum(a.map((x, i) => mul(x, b[i]))));
var cross = (a, b) => [sub(mul(a[1], b[2]), mul(a[2], b[1])), sub(mul(a[2], b[0]), mul(a[0], b[2])), sub(mul(a[0], b[1]), mul(a[1], b[0]))].map(S);
var isZero = vanishesIdentically;
var bitsOf = (opts) => bitsForDigits2(opts?.digits ?? 15) + 16;
var tolOf = (digits) => new Rational(1n, 10n ** BigInt(digits));
var pointIv = (x, bits) => {
  if (x instanceof Iv)
    return x;
  if (x instanceof RationalInterval)
    return Iv.from(x);
  if (typeof x === "string") {
    const ast = toAst3(x);
    const c = constantRational(ast);
    return c !== null ? Iv.point(c) : encloseAst2(ast, {}, bits);
  }
  return Iv.point(typeof x === "number" ? toRational2(x) : toQ3(x));
};
var out = (iv) => iv.toRationalInterval();
var evalAt = (ast, env, bits) => {
  try {
    return encloseAst2(ast, env, bits);
  } catch (err) {
    refuse5("not-regular", `the formula ${format2(ast)} has no value there: ${err.message}`);
  }
};
var ivSqrt = (iv, bits) => encloseAst2(sqrt(v2("s_")), { s_: iv }, bits);
var sign = (iv) => iv.lo.numerator > 0n ? 1 : iv.hi.numerator < 0n ? -1 : iv.lo.numerator === 0n && iv.hi.numerator === 0n ? 0 : null;

class Curve2 {
  constructor(components, parameter = "t", opts = {}) {
    if (!Array.isArray(components) || components.length !== 2 && components.length !== 3)
      refuse5("bad-dimension", "a curve needs two or three component formulas");
    this.parameter = parameter;
    this.params = opts.params ?? {};
    this.r = components.map(A);
    for (const c of this.r)
      for (const name of freeVariables2(c))
        if (name !== parameter && !(name in this.params))
          refuse5("unbound", `${name} has no value: pass it in params`);
    this.dimension = this.r.length;
    this.d1 = this.r.map((c) => D(c, parameter));
    this.d2 = this.d1.map((c) => D(c, parameter));
    this.d3 = this.d2.map((c) => D(c, parameter));
    this.speed2 = dot(this.d1, this.d1);
  }
  #env(t, bits) {
    const env = { [this.parameter]: pointIv(t, bits) };
    for (const [k, val] of Object.entries(this.params))
      env[k] = pointIv(val, bits);
    return env;
  }
  get position() {
    return this.r.map(format2);
  }
  get velocity() {
    return this.d1.map(format2);
  }
  get acceleration() {
    return this.d2.map(format2);
  }
  speed() {
    return format2(S(sqrt(this.speed2)));
  }
  #turn() {
    if (this.dimension === 2)
      return S(sub(mul(this.d1[0], this.d2[1]), mul(this.d1[1], this.d2[0])));
    return cross(this.d1, this.d2);
  }
  curvatureAst() {
    const w = this.#turn();
    const denom = op2("^", this.speed2, num2(new Rational(3n, 2n)));
    return S(this.dimension === 2 ? div(w, denom) : div(sqrt(dot(w, w)), denom));
  }
  curvature() {
    return format2(this.curvatureAst());
  }
  torsionAst() {
    if (this.dimension !== 3)
      refuse5("bad-dimension", "torsion belongs to curves in space");
    const w = this.#turn();
    return S(div(dot(w, this.d3), dot(w, w)));
  }
  torsion() {
    return format2(this.torsionAst());
  }
  evolute() {
    if (this.dimension !== 2)
      refuse5("bad-dimension", "the evolute here is for plane curves");
    const w = this.#turn();
    const k = div(this.speed2, w);
    return new Curve2([S(sub(this.r[0], mul(this.d1[1], k))), S(add(this.r[1], mul(this.d1[0], k)))].map(format2), this.parameter, { params: this.params });
  }
  length([a, b], opts = {}) {
    const digits = opts.digits ?? 12;
    const bits = bitsForDigits2(digits) + 24;
    const env = this.#env(0, bits);
    delete env[this.parameter];
    const lo = pointIv(a, bits);
    const hi = pointIv(b, bits);
    if (!lo.isPoint || !hi.isPoint) {
      const s = v2("s_");
      const map = S(add(A(a), mul(sub(A(b), A(a)), s)));
      const inner = S(mul(sqrt(subst(this.speed2, { [this.parameter]: map })), sub(A(b), A(a))));
      return out(quad1(inner, "s_", env, ZERO3, ONE3, { tol: tolOf(digits), bits }).iv);
    }
    return out(quad1(S(sqrt(this.speed2)), this.parameter, env, lo.lo, hi.lo, { tol: tolOf(digits), bits }).iv);
  }
  totalCurvature([a, b], opts = {}) {
    const digits = opts.digits ?? 10;
    const bits = bitsForDigits2(digits) + 24;
    const env = this.#env(0, bits);
    delete env[this.parameter];
    const s = v2("s_");
    const map = S(add(A(a), mul(sub(A(b), A(a)), s)));
    const integrand = S(mul(subst(S(mul(this.curvatureAst(), sqrt(this.speed2))), { [this.parameter]: map }), sub(A(b), A(a))));
    return out(quad1(integrand, "s_", env, ZERO3, ONE3, { tol: tolOf(digits), bits }).iv);
  }
  at(t, opts = {}) {
    const bits = bitsOf(opts);
    const env = this.#env(t, bits);
    const ev = (ast) => evalAt(ast, env, bits);
    const p = this.r.map(ev);
    const v1 = this.d1.map(ev);
    const v2 = this.d2.map(ev);
    const s2 = v1.map((c) => c.mul(c)).reduce((x, y) => x.add(y));
    if (sign(s2) !== 1)
      refuse5("not-regular", "the velocity may vanish there, so the curve has no certain tangent");
    const speed = ivSqrt(s2, bits);
    const T = v1.map((c) => c.div(speed));
    const res = { point: p.map(out), velocity: v1.map(out), speed: out(speed), tangent: T.map(out) };
    let kappa;
    let N;
    if (this.dimension === 2) {
      const w = v1[0].mul(v2[1]).sub(v1[1].mul(v2[0]));
      kappa = w.div(speed.mul(s2));
      N = [T[1].neg(), T[0]];
      res.normal = N.map(out);
    } else {
      const w = [v1[1].mul(v2[2]).sub(v1[2].mul(v2[1])), v1[2].mul(v2[0]).sub(v1[0].mul(v2[2])), v1[0].mul(v2[1]).sub(v1[1].mul(v2[0]))];
      const w2 = w.map((c) => c.mul(c)).reduce((x, y) => x.add(y));
      const wn = sign(w2) === 1 ? ivSqrt(w2, bits) : null;
      kappa = wn ? wn.div(speed.mul(s2)) : Iv.from(new RationalInterval(ZERO3, ivSqrt(Iv.point(w2.hi), bits).div(speed.mul(s2)).hi));
      if (wn) {
        const B = w.map((c) => c.div(wn));
        N = [B[1].mul(T[2]).sub(B[2].mul(T[1])), B[2].mul(T[0]).sub(B[0].mul(T[2])), B[0].mul(T[1]).sub(B[1].mul(T[0]))];
        const v3 = this.d3.map(ev);
        res.normal = N.map(out);
        res.binormal = B.map(out);
        res.torsion = out(w.map((c, i) => c.mul(v3[i])).reduce((x, y) => x.add(y)).div(w2));
      } else {
        res.normal = null;
        res.binormal = null;
        res.torsion = null;
      }
    }
    res.curvature = out(kappa);
    const ks = sign(kappa);
    if (ks === 1 || ks === -1) {
      const rho = Iv.point(ONE3).div(kappa);
      res.radius = out(ks === 1 ? rho : rho.neg());
      res.centre = N ? p.map((c, i) => out(c.add(N[i].mul(rho)))) : null;
    } else {
      res.radius = null;
      res.centre = null;
    }
    return res;
  }
}
function curve2(components, parameter, opts) {
  return new Curve2(components, parameter, opts);
}
var T_ = v2("t");
var along = (from, to) => S(add(from, mul(sub(to, from), T_)));

class Metric2 {
  constructor(g, parameters = ["u", "v"], opts = {}) {
    if (parameters.length !== 2)
      refuse5("bad-dimension", "a surface has two parameters");
    this.parameters = parameters;
    this.params = opts.params ?? {};
    this.E = S(A(g.E));
    this.F = S(A(g.F ?? 0));
    this.G = S(A(g.G));
    this.det = S(sub(mul(this.E, this.G), mul(this.F, this.F)));
    this._gamma = null;
    this._K = null;
  }
  _env(point, bits) {
    const env = {};
    this.parameters.forEach((name, i) => env[name] = pointIv(point[i], bits));
    for (const [k, val] of Object.entries(this.params))
      env[k] = pointIv(val, bits);
    return env;
  }
  first() {
    return { E: format2(this.E), F: format2(this.F), G: format2(this.G) };
  }
  christoffelAst() {
    if (this._gamma)
      return this._gamma;
    const g = [[this.E, this.F], [this.F, this.G]];
    const inv = [[div(this.G, this.det), neg(div(this.F, this.det))], [neg(div(this.F, this.det)), div(this.E, this.det)]];
    const dg = (i, j, k) => D(g[i][j], this.parameters[k]);
    const gamma = [0, 1].map((k) => [0, 1].map((i) => [0, 1].map((j) => S(mul(num2(new Rational(1n, 2n)), sum([0, 1].map((l) => mul(inv[k][l], sub(add(dg(l, i, j), dg(l, j, i)), dg(i, j, l))))))))));
    return this._gamma = gamma;
  }
  christoffel() {
    const gamma = this.christoffelAst();
    const [u, v] = this.parameters;
    const names = [u, v];
    const res = {};
    for (const k of [0, 1])
      for (const i of [0, 1])
        for (const j of [i, 1])
          res[`${names[k]}_${names[i]}${names[j]}`] = format2(gamma[k][i][j]);
    return res;
  }
  gaussianAst() {
    if (this._K)
      return this._K;
    const G = this.christoffelAst();
    const [u, v] = this.parameters;
    const g = [this.E, this.F];
    const Rl = [0, 1].map((l) => sum([D(G[l][1][1], u), neg(D(G[l][1][0], v)), ...[0, 1].map((m) => sub(mul(G[l][0][m], G[m][1][1]), mul(G[l][1][m], G[m][1][0])))]));
    return this._K = S(div(add(mul(g[0], Rl[0]), mul(g[1], Rl[1])), this.det));
  }
  gaussian() {
    return format2(this.gaussianAst());
  }
  area(region, opts = {}) {
    return new ScalarField2(S(sqrt(this.det)), this.parameters).integral(region, { digits: opts.digits ?? 8 }).exact();
  }
  totalCurvature(region, opts = {}) {
    const integrand = S(mul(this.gaussianAst(), sqrt(this.det)));
    if (isZero(integrand))
      return new RationalInterval(ZERO3, ZERO3);
    return new ScalarField2(integrand, this.parameters).integral(region, { digits: opts.digits ?? 8 }).exact();
  }
  #velocityNames() {
    const [u, v] = this.parameters;
    return [`d${u}_`, `d${v}_`];
  }
  geodesic({ from, direction, until, unit = false, ...rest }) {
    const G = this.christoffelAst();
    const [u, v] = this.parameters;
    const [p, q] = this.#velocityNames();
    const vel = [v2(p), v2(q)];
    const rhs = [0, 1].map((k) => S(neg(sum([0, 1].flatMap((i) => [0, 1].map((j) => mul(G[k][i][j], mul(vel[i], vel[j]))))))));
    let dir = direction.map((x) => pointIv(x, 96));
    if (unit) {
      const env = this._env(from, 96);
      const [E, F, Gv] = [this.E, this.F, this.G].map((a) => evalAt(a, env, 96));
      const n2 = E.mul(dir[0]).mul(dir[0]).add(F.mul(dir[0]).mul(dir[1]).scale(new Rational(2n))).add(Gv.mul(dir[1]).mul(dir[1]));
      const n = ivSqrt(n2, 96);
      dir = dir.map((c) => Iv.point(roundDyadic(c.div(n).mid, 80)));
    }
    const y0 = [...from.map((x) => pointIv(x, 96)), ...dir].map((iv) => iv.isPoint ? iv.lo : iv.toRationalInterval());
    const points = y0.every((x) => x instanceof Rational);
    return solve3({ f: [format2(vel[0]), format2(vel[1]), ...rhs.map(format2)], vars: [u, v, p, q], y0, time: "s_", until, params: this.params, order: 6, tol: "1e-6", bits: 64, track: !points, ...rest });
  }
  #inner(env, a, b, bits) {
    const [E, F, G] = [this.E, this.F, this.G].map((x) => evalAt(x, env, bits));
    return E.mul(a[0]).mul(b[0]).add(F.mul(a[0].mul(b[1]).add(a[1].mul(b[0])))).add(G.mul(a[1]).mul(b[1]));
  }
  transport(path, [a, b], vector, opts = {}) {
    const G = this.christoffelAst();
    const [u, v] = this.parameters;
    const time = opts.parameter ?? "t";
    const c = [A(path[u]), A(path[v])];
    const dc = c.map((x) => D(x, time));
    const on = { [u]: c[0], [v]: c[1] };
    const names = ["V1_", "V2_"];
    const V = names.map(v2);
    const rhs = [0, 1].map((k) => S(neg(sum([0, 1].flatMap((i) => [0, 1].map((j) => mul(subst(G[k][i][j], on), mul(dc[i], V[j]))))))));
    const bits = 96;
    const v0 = vector.map((x) => pointIv(x, bits));
    const sol = solve3({ f: rhs.map(format2), vars: names, y0: v0.map((iv) => iv.isPoint ? iv.lo : iv.toRationalInterval()), time, t0: a, until: b, params: this.params, order: opts.order ?? 8, tol: opts.tol ?? "1e-8", step: opts.step }).exact();
    if (!sol.complete)
      refuse5("no-enclosure", `transport stopped early: ${sol.reason ?? "no validated step"}`);
    const v1 = sol.final.map((x) => Iv.from(x));
    const envAt = (t) => {
      const tt = { [time]: pointIv(t, bits) };
      for (const [k, val] of Object.entries(this.params))
        tt[k] = pointIv(val, bits);
      return this._env(c.map((x) => evalAt(x, tt, bits)), bits);
    };
    const e0 = envAt(a);
    const e1 = envAt(b);
    const l0 = ivSqrt(this.#inner(e0, v0, v0, bits), bits);
    const l1sq = this.#inner(e1, v1, v1, bits);
    const res = { start: v0.map(out), vector: v1.map(out), length: out(l0), lengthAfter: sign(l1sq) === 1 ? out(ivSqrt(l1sq, bits)) : null, solution: sol };
    try {
      const cosang = this.#inner(e1, v0, v1, bits).div(l0.mul(l0));
      const clamp = new Iv(cosang.lo.compareTo(ONE3.negate()) < 0 ? ONE3.negate() : cosang.lo, cosang.hi.compareTo(ONE3) > 0 ? ONE3 : cosang.hi);
      res.angle = out(encloseAst2(call2("acos", v2("c_")), { c_: clamp }, bits));
    } catch {
      res.angle = null;
    }
    return res;
  }
  #bend(c, time) {
    const G = this.christoffelAst();
    const [u, v] = this.parameters;
    const on = { [u]: c[0], [v]: c[1] };
    const d1 = c.map((x) => D(x, time));
    const d2 = d1.map((x) => D(x, time));
    const acc = [0, 1].map((k) => add(d2[k], sum([0, 1].flatMap((i) => [0, 1].map((j) => mul(subst(G[k][i][j], on), mul(d1[i], d1[j])))))));
    const speed2 = S(sum([mul(subst(this.E, on), mul(d1[0], d1[0])), mul(num2(2), mul(subst(this.F, on), mul(d1[0], d1[1]))), mul(subst(this.G, on), mul(d1[1], d1[1]))]));
    const numer = S(mul(sqrt(subst(this.det, on)), sub(mul(d1[0], acc[1]), mul(d1[1], acc[0]))));
    return { numer, speed2, d1 };
  }
  geodesicCurvatureAst(path, parameter = "t") {
    const [u, v] = this.parameters;
    const { numer, speed2 } = this.#bend([A(path[u]), A(path[v])], parameter);
    return S(div(numer, op2("^", speed2, num2(new Rational(3n, 2n)))));
  }
  geodesicCurvature(path, t, opts = {}) {
    const time = opts.parameter ?? "t";
    const ast = this.geodesicCurvatureAst(path, time);
    if (t === undefined)
      return format2(ast);
    const bits = bitsOf(opts);
    const env = { [time]: pointIv(t, bits) };
    for (const [k, val] of Object.entries(this.params))
      env[k] = pointIv(val, bits);
    return out(evalAt(ast, env, bits));
  }
  gaussBonnet(region, opts = {}) {
    const digits = opts.digits ?? 7;
    const bits = bitsForDigits2(digits) + 32;
    const [u, v] = this.parameters;
    const bs = [u, v].map((name) => {
      const b = region[name];
      if (!Array.isArray(b) || b.length !== 2)
        refuse5("bad-region", `the region needs ${name}: [low, high]`);
      return [A(b[0]), A(b[1])];
    });
    const [[a, b], [lo, hi]] = bs;
    const at = (g, x) => S(subst(g, { [u]: x }));
    const all = [];
    const bottomU = along(a, b);
    all.push({ name: `${v} = ${format2(lo)}`, c: [bottomU, at(lo, bottomU)] });
    all.push({ name: `${u} = ${format2(b)}`, c: [b, along(at(lo, b), at(hi, b))] });
    const topU = along(b, a);
    all.push({ name: `${v} = ${format2(hi)}, backwards`, c: [topU, at(hi, topU)] });
    all.push({ name: `${u} = ${format2(a)}, downwards`, c: [a, along(at(hi, a), at(lo, a))] });
    const sidesList = all.filter((s) => !(isZero(D(s.c[0], "t")) && isZero(D(s.c[1], "t"))));
    const penv = {};
    for (const [k, val] of Object.entries(this.params))
      penv[k] = pointIv(val, bits);
    const tol = tolOf(digits + 1);
    const pieces = sidesList.map((s) => {
      const { numer, speed2, d1 } = this.#bend(s.c, "t");
      s.d1 = d1;
      const integrand = S(div(numer, speed2));
      const value = isZero(integrand) ? new RationalInterval(ZERO3, ZERO3) : out(quad1(integrand, "t", penv, ZERO3, ONE3, { tol, bits }).iv);
      return { side: s.name, path: { [u]: format2(s.c[0]), [v]: format2(s.c[1]) }, value };
    });
    const corners = sidesList.map((s, i) => {
      const next = sidesList[(i + 1) % sidesList.length];
      const end = (side, t) => {
        const env = { ...penv, t: Iv.point(t) };
        return { point: side.c.map((x) => evalAt(x, env, bits)), dir: side.d1.map((x) => evalAt(x, env, bits)) };
      };
      const e1 = end(s, ONE3);
      const e2 = end(next, ZERO3);
      const env = this._env(e1.point, bits);
      const cosang = this.#inner(env, e1.dir, e2.dir, bits).div(ivSqrt(this.#inner(env, e1.dir, e1.dir, bits).mul(this.#inner(env, e2.dir, e2.dir, bits)), bits));
      const clamp = new Iv(cosang.lo.compareTo(ONE3.negate()) < 0 ? ONE3.negate() : cosang.lo, cosang.hi.compareTo(ONE3) > 0 ? ONE3 : cosang.hi);
      const exterior = encloseAst2(call2("acos", v2("c_")), { c_: clamp }, bits);
      return { at: e1.point.map(out), exterior: out(exterior) };
    });
    const fmt = Object.fromEntries([u, v].map((name, i) => [name, bs[i].map((x) => constantRational(x) ?? format2(x))]));
    const curvature = this.totalCurvature(fmt, { digits });
    const addAll = (list) => out(list.reduce((s, x) => s.add(Iv.from(x)), Iv.point(ZERO3)));
    const boundary = { value: addAll(pieces.map((p) => p.value)), pieces };
    const angles = { value: addAll(corners.map((c) => c.exterior)), corners };
    const total = addAll([curvature, boundary.value, angles.value]);
    const twoPi = encloseAst2(toAst3("2*pi"), {}, bits);
    const expected = out(twoPi);
    return {
      statement: "∬ K dA + ∮ k_g ds + Σ exterior angles = 2π",
      curvature: { name: "integral of the Gaussian curvature", value: curvature },
      boundary: { name: "geodesic curvature of the sides", ...boundary },
      angles: { name: "exterior angles at the corners", ...angles },
      total,
      expected,
      agree: !(total.low.compareTo(expected.high) > 0 || total.high.compareTo(expected.low) < 0)
    };
  }
}
function metric2(g, parameters, opts) {
  return new Metric2(g, parameters, opts);
}

class Surface2 extends Metric2 {
  constructor(components, parameters = ["u", "v"], opts = {}) {
    if (!Array.isArray(components) || components.length !== 3)
      refuse5("bad-dimension", "a surface needs three component formulas");
    const r = components.map(A);
    const [u, v] = parameters;
    const ru = r.map((c) => D(c, u));
    const rv = r.map((c) => D(c, v));
    super({ E: dot(ru, ru), F: dot(ru, rv), G: dot(rv, rv) }, parameters, opts);
    for (const c of r)
      for (const name of freeVariables2(c))
        if (!parameters.includes(name) && !(name in this.params))
          refuse5("unbound", `${name} has no value: pass it in params`);
    this.r = r;
    this.ru = ru;
    this.rv = rv;
    this.n = cross(ru, rv);
    const ruu = ru.map((c) => D(c, u));
    const ruv = ru.map((c) => D(c, v));
    const rvv = rv.map((c) => D(c, v));
    this.l = dot(ruu, this.n);
    this.m = dot(ruv, this.n);
    this.nn = dot(rvv, this.n);
  }
  get position() {
    return this.r.map(format2);
  }
  normal() {
    return this.n.map(format2);
  }
  second() {
    const w = sqrt(this.det);
    return { L: format2(S(div(this.l, w))), M: format2(S(div(this.m, w))), N: format2(S(div(this.nn, w))) };
  }
  gaussianAst() {
    if (this._K)
      return this._K;
    return this._K = S(div(sub(mul(this.l, this.nn), mul(this.m, this.m)), mul(this.det, this.det)));
  }
  intrinsicGaussian() {
    const keep = this._K;
    this._K = null;
    const K = Metric2.prototype.gaussianAst.call(this);
    this._K = keep;
    return format2(K);
  }
  meanAst() {
    return S(div(add(sub(mul(this.E, this.nn), mul(num2(2), mul(this.F, this.m))), mul(this.G, this.l)), mul(num2(2), op2("^", this.det, num2(new Rational(3n, 2n))))));
  }
  mean() {
    return format2(this.meanAst());
  }
  at(u, v, opts = {}) {
    const bits = bitsOf(opts);
    const env = this._env([u, v], bits);
    const ev = (ast) => evalAt(ast, env, bits);
    const [E, F, G] = [this.E, this.F, this.G].map(ev);
    const det = E.mul(G).sub(F.mul(F));
    if (sign(det) !== 1)
      refuse5("not-regular", "EG − F² may vanish there: the parametrisation is not regular at that point");
    const w = ivSqrt(det, bits);
    const [L, M, N] = [this.l, this.m, this.nn].map((a) => ev(a).div(w));
    const K = L.mul(N).sub(M.mul(M)).div(det);
    const H = E.mul(N).sub(F.mul(M).scale(new Rational(2n))).add(G.mul(L)).div(det.scale(new Rational(2n)));
    let disc = H.mul(H).sub(K);
    if (disc.lo.numerator < 0n)
      disc = new Iv(ZERO3, disc.hi.numerator < 0n ? ZERO3 : disc.hi);
    const root = disc.isPoint && disc.lo.numerator === 0n ? Iv.point(ZERO3) : disc.lo.numerator === 0n ? new Iv(ZERO3, ivSqrt(Iv.point(disc.hi), bits).hi) : ivSqrt(disc, bits);
    const sK = sign(K);
    let kind = sK === 1 ? "elliptic" : sK === -1 ? "hyperbolic" : null;
    if (sK === 0 || kind === null && isZero(subst(this.gaussianAst(), this.#exact(u, v)))) {
      const flat = [this.l, this.m, this.nn].every((a) => isZero(subst(a, this.#exact(u, v))));
      kind = flat ? "planar" : "parabolic";
    }
    return {
      point: this.r.map((c) => out(ev(c))),
      normal: this.n.map((c) => out(ev(c).div(w))),
      E: out(E),
      F: out(F),
      G: out(G),
      L: out(L),
      M: out(M),
      N: out(N),
      gaussian: out(K),
      mean: out(H),
      principal: [out(H.sub(root)), out(H.add(root))],
      kind
    };
  }
  #exact(u, v) {
    const [a, b] = this.parameters;
    const lift = (x) => typeof x === "string" ? toAst3(x) : x instanceof Iv || x instanceof RationalInterval ? v2("?") : A(x);
    return { [a]: lift(u), [b]: lift(v) };
  }
}
function surface3(components, parameters, opts) {
  return new Surface2(components, parameters, opts);
}

// ../shelf/analytic/src/diffeq.js
var A2 = (x) => typeof x === "number" ? num2(toRational2(x)) : typeof x === "bigint" || x instanceof Rational ? num2(toQ3(x)) : toAst3(x);
var qOf = (x) => x instanceof Rational ? x : typeof x === "string" || typeof x === "number" ? toRational2(x) : toQ3(x);
var Q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
var add2 = (a, b) => op2("+", a, b);
var sub2 = (a, b) => op2("-", a, b);
var mul2 = (a, b) => op2("*", a, b);
var div2 = (a, b) => op2("/", a, b);
var pw = (a, b) => op2("^", a, b);
var neg2 = (a) => op2("neg", a);
var D2 = (ast, name) => tidy2(derivative2(ast, name));
var has = (ast, name) => freeVariables2(ast).has(name);
var subst2 = (ast, map) => {
  if (ast.type === "var")
    return map[ast.name] ?? ast;
  if (ast.args)
    return { ...ast, args: ast.args.map((a) => subst2(a, map)) };
  return ast;
};
var F = format2;
var meets = (a, b) => !(a.low.compareTo(b.high) > 0 || a.high.compareTo(b.low) < 0);
var ivOf = (x, bits) => {
  if (x instanceof RationalInterval)
    return Iv.from(x);
  if (typeof x === "string") {
    const ast = toAst3(x);
    const c = constantRational(ast);
    return c !== null ? Iv.point(c) : encloseAst2(ast, {}, bits);
  }
  return Iv.point(qOf(x));
};
var integral = (ast, name) => {
  const r = antiderivative2(ast, name);
  return r ? r.tree : null;
};
var C = v2("C");
var stripAbs = (ast) => ast.type === "call" && ast.name === "abs" ? stripAbs(ast.args[0]) : ast.args ? { ...ast, args: ast.args.map(stripAbs) } : ast;

class Particular {
  constructor(parent, x0, y0, constant, solution, relation) {
    this.x0 = x0;
    this.y0 = y0;
    this.constant = F(constant);
    this.solution = solution ? F(solution) : null;
    this.relation = relation ? `${F(relation)} = ${F(constant)}` : null;
    this._parent = parent;
    this._solution = solution;
    this._relation = relation;
    this._constant = constant;
  }
  at(x, opts = {}) {
    if (!this._solution)
      refuse5("implicit", "this method gives the solution as a relation, not as a formula for y");
    const bits = bitsForDigits2(opts.digits ?? 15) + 16;
    return encloseAst2(this._solution, { [this._parent.x]: ivOf(x, bits) }, bits).toRationalInterval();
  }
  check(x1, opts = {}) {
    const p = this._parent;
    const bits = bitsForDigits2(opts.digits ?? 12) + 24;
    const sol = solve3({ f: F(p.rhs), vars: [p.y], time: p.x, y0: this.y0, t0: this.x0, until: x1, order: opts.order ?? 8, tol: opts.tol ?? "1e-8", track: opts.track ?? false }).exact();
    if (!sol.complete)
      refuse5("no-enclosure", `the validated solution stopped before x = ${x1}: ${sol.reason}`);
    const numeric = sol.final;
    if (this._solution) {
      const formula = encloseAst2(this._solution, { [p.x]: ivOf(x1, bits) }, bits).toRationalInterval();
      return { agree: meets(numeric, formula), numeric, formula };
    }
    const env = { [p.x]: ivOf(x1, bits), [p.y]: Iv.from(numeric) };
    const relation = encloseAst2(this._relation, env, bits).toRationalInterval();
    const constant = encloseAst2(this._constant, {}, bits).toRationalInterval();
    return { agree: meets(relation, constant), numeric, relation, constant };
  }
}

class FirstOrder {
  constructor(rhs, x, y) {
    this.rhs = rhs;
    this.x = x;
    this.y = y;
    this.equation = `${y}' = ${F(rhs)}`;
    this.types = [];
    this.type = null;
    this.steps = [];
    this._explicit = null;
    this._relation = null;
    this._constantAt = null;
    this.singular = [];
  }
  step(what, formula) {
    this.steps.push({ what, formula: typeof formula === "string" ? formula : F(formula) });
  }
  get general() {
    return this._explicit ? `${this.y} = ${F(this._explicit)}` : null;
  }
  get implicit() {
    return this._relation ? `${F(this._relation)} = C` : null;
  }
  through(x0, y0) {
    const at = { [this.x]: A2(x0), [this.y]: A2(y0) };
    if (this._explicit) {
      const c = tidy2(this._constantAt(A2(x0), A2(y0)));
      return new Particular(this, x0, y0, c, tidy2(subst2(this._explicit, { C: c })), null);
    }
    if (!this._relation)
      refuse5("no-method", "no closed form was found for this equation");
    return new Particular(this, x0, y0, tidy2(subst2(this._relation, at)), null, this._relation);
  }
}
function dropAbsInLog(t) {
  if (!t || t.type !== "op" && t.type !== "call")
    return t;
  if (t.type === "call" && (t.name === "log" || t.name === "ln") && t.args[0]?.type === "call" && t.args[0].name === "abs")
    return call2(t.name, dropAbsInLog(t.args[0].args[0]));
  const args = t.args.map(dropAbsInLog);
  return args.every((a, i) => a === t.args[i]) ? t : { ...t, args };
}
function firstOrder2(rhs, opts = {}) {
  const x = opts.x ?? "x";
  const y = opts.y ?? "y";
  const f = tidy2(A2(rhs));
  const out = new FirstOrder(f, x, y);
  const X = v2(x);
  const Y = v2(y);
  const fy = D2(f, y);
  const linear = vanishesIdentically(D2(fy, y));
  let separable = null;
  {
    const [a, b] = [v2("a_"), v2("b_")];
    const lhs = mul2(f, subst2(f, { [x]: a, [y]: b }));
    const rhs2 = mul2(subst2(f, { [y]: b }), subst2(f, { [x]: a }));
    if (vanishesIdentically(sub2(lhs, rhs2))) {
      for (const [a0, b0] of [[1, 1], [0, 1], [1, 2], [2, 1], [1, -1], [3, 2], [0, 0]]) {
        try {
          const c = constantRational(tidy2(subst2(f, { [x]: num2(a0), [y]: num2(b0) })));
          const gx = tidy2(subst2(f, { [y]: num2(b0) }));
          if (c === null || isZero2(c))
            continue;
          separable = { g: gx, h: tidy2(div2(subst2(f, { [x]: num2(a0) }), num2(c))) };
          break;
        } catch {}
      }
    }
  }
  let bernoulli = null;
  if (!linear) {
    const w = tidy2(sub2(mul2(Y, fy), f));
    if (!vanishesIdentically(w)) {
      const n = constantRational(tidy2(div2(mul2(Y, D2(w, y)), w)));
      if (n !== null && !n.equals(ONE3) && !isZero2(n)) {
        const qx = tidy2(div2(w, mul2(num2(n.subtract(ONE3)), pw(Y, num2(n)))));
        const px = tidy2(div2(sub2(f, mul2(qx, pw(Y, num2(n)))), Y));
        if (!has(qx, y) && !has(px, y))
          bernoulli = { n, p: px, q: qx };
      }
    }
  }
  let homogeneous = null;
  {
    const V = v2("v_");
    const g = tidy2(subst2(f, { [y]: mul2(V, X) }));
    if (!has(g, x) && !linear)
      homogeneous = { F: g };
  }
  if (linear)
    out.types.push("linear");
  if (separable)
    out.types.push("separable");
  if (bernoulli)
    out.types.push("bernoulli");
  if (homogeneous)
    out.types.push("homogeneous");
  const tryLinear = () => {
    const b = fy;
    const a = tidy2(sub2(f, mul2(b, Y)));
    const B0 = integral(b, x);
    if (!B0)
      return false;
    const B = dropAbsInLog(B0);
    const mu = tidy2(call2("exp", neg2(B)));
    const I = integral(tidy2(mul2(a, mu)), x);
    if (!I)
      return false;
    out.step("write it as y′ − b(x)·y = a(x)", `${y}' - (${F(b)})*${y} = ${F(a)}`);
    out.step("integrating factor μ = exp(−∫ b dx)", mu);
    out.step("then (μ·y)′ = μ·a, so μ·y = ∫ μ·a dx + C", `${F(tidy2(mul2(mu, Y)))} = ${F(I)} + C`);
    out._explicit = tidy2(div2(add2(I, C), mu));
    out._constantAt = (x0, y0) => sub2(mul2(subst2(mu, { [x]: x0 }), y0), subst2(I, { [x]: x0 }));
    out.step("solve for y", `${y} = ${F(out._explicit)}`);
    return true;
  };
  const trySeparable = () => {
    const { g, h } = separable;
    const H = integral(tidy2(div2(num2(1), h)), y);
    const G = integral(g, x);
    if (!H || !G)
      return false;
    out.step("separate the variables", `d${y}/(${F(h)}) = (${F(g)}) d${x}`);
    out.step("integrate both sides", `${F(H)} = ${F(G)} + C`);
    out._relation = tidy2(sub2(H, G));
    const rf = rationalFunction(h, y);
    if (rf)
      for (const r of rationalRoots(rf.num).roots)
        out.singular.push(`${y} = ${r.root}`);
    if (out.singular.length)
      out.step("constant solutions, lost when dividing", out.singular.join(", "));
    const c = constantRational(tidy2(div2(H, call2("log", call2("abs", Y)))));
    if (c !== null) {
      out._explicit = tidy2(mul2(C, call2("exp", div2(G, num2(c)))));
      out._constantAt = (x0, y0) => div2(y0, call2("exp", div2(subst2(G, { [x]: x0 }), num2(c))));
      out.step("solve for y (C renamed)", `${y} = ${F(out._explicit)}`);
    } else if (vanishesIdentically(sub2(H, Y))) {
      out._explicit = tidy2(add2(G, C));
      out._constantAt = (x0, y0) => sub2(y0, subst2(G, { [x]: x0 }));
    } else {
      const k = constantRational(tidy2(mul2(H, Y)));
      if (k !== null) {
        out._explicit = tidy2(div2(num2(k), add2(G, C)));
        out._constantAt = (x0, y0) => sub2(div2(num2(k), y0), subst2(G, { [x]: x0 }));
        out.step("solve for y", `${y} = ${F(out._explicit)}`);
      } else {
        const ka = constantRational(tidy2(div2(H, call2("atan", Y))));
        if (ka !== null) {
          out._explicit = call2("tan", tidy2(div2(add2(G, C), num2(ka))));
          out._constantAt = (x0, y0) => sub2(mul2(num2(ka), call2("atan", y0)), subst2(G, { [x]: x0 }));
          out.step("solve for y", `${y} = ${F(out._explicit)}`);
        }
      }
    }
    return true;
  };
  const tryBernoulli = () => {
    const { n, p, q } = bernoulli;
    const m = ONE3.subtract(n);
    const b = tidy2(mul2(num2(m), p));
    const a = tidy2(mul2(num2(m), q));
    const B0 = integral(b, x);
    if (!B0)
      return false;
    const B = dropAbsInLog(B0);
    const mu = tidy2(call2("exp", neg2(B)));
    const I = integral(tidy2(mul2(a, mu)), x);
    if (!I)
      return false;
    out.step(`Bernoulli with n = ${n}: substitute v = ${y}^(${m})`, `v' = (${F(b)})*v + ${F(a)}`);
    out.step("integrating factor for the linear equation in v", mu);
    const v = tidy2(div2(add2(I, C), mu));
    out.step("its solution", `v = ${F(v)}`);
    out._explicit = m.reciprocal().denominator === 1n ? tidy2(pw(v, num2(m.reciprocal()))) : pw(v, num2(m.reciprocal()));
    out._constantAt = (x0, y0) => sub2(mul2(subst2(mu, { [x]: x0 }), pw(y0, num2(m))), subst2(I, { [x]: x0 }));
    out.step("back to y", `${y} = ${F(out._explicit)}`);
    if (n.numerator > 0n)
      out.singular.push(`${y} = 0`);
    return true;
  };
  const tryHomogeneous = () => {
    const V = v2("v_");
    const g = tidy2(sub2(homogeneous.F, V));
    if (vanishesIdentically(g))
      return false;
    const H = integral(tidy2(div2(num2(1), g)), "v_");
    if (!H)
      return false;
    out.step(`the right side depends only on ${y}/${x}: substitute ${y} = v·${x}`, `${x}*v' = ${F(subst2(g, { v_: v2("v") }))}`);
    out.step("separate and integrate", `${F(subst2(H, { v_: v2("v") }))} = log(abs(${x})) + C`);
    out._relation = tidy2(sub2(subst2(H, { v_: div2(Y, X) }), call2("log", call2("abs", X))));
    out.step(`put v = ${y}/${x} back`, `${F(out._relation)} = C`);
    return true;
  };
  const neat = bernoulli && ONE3.subtract(bernoulli.n).reciprocal().denominator === 1n;
  const order = [["linear", linear, tryLinear], ...neat ? [["bernoulli", bernoulli, tryBernoulli]] : [], ["separable", separable, trySeparable], ...neat ? [] : [["bernoulli", bernoulli, tryBernoulli]], ["homogeneous", homogeneous, tryHomogeneous]];
  const wanted = opts.method ? order.filter(([name]) => name === opts.method) : order;
  for (const [name, applies, run] of wanted) {
    if (!applies)
      continue;
    out.steps = [];
    out.singular = [];
    if (run()) {
      out.type = name;
      break;
    }
  }
  if (opts.method && out.type === null)
    refuse5("no-method", `the ${opts.method} method does not apply or its integrals were not found`);
  return out;
}
function exactEquation2(M, N, opts = {}) {
  const x = opts.x ?? "x";
  const y = opts.y ?? "y";
  let m = tidy2(A2(M));
  let n = tidy2(A2(N));
  const out = new FirstOrder(tidy2(neg2(div2(m, n))), x, y);
  out.equation = `(${F(m)}) d${x} + (${F(n)}) d${y} = 0`;
  const gap = tidy2(sub2(D2(m, y), D2(n, x)));
  out.exact = vanishesIdentically(gap);
  out.factor = null;
  out.step("test: ∂M/∂y − ∂N/∂x", gap);
  if (!out.exact) {
    const viaX = tidy2(div2(gap, n));
    const viaY = tidy2(div2(neg2(gap), m));
    let mu = null;
    if (!has(viaX, y)) {
      const I = integral(viaX, x);
      if (I) {
        mu = tidy2(call2("exp", stripAbs(I)));
        out.step(`(M_y − N_x)/N = ${F(viaX)} depends on ${x} alone: factor μ(${x}) = exp(∫ that)`, mu);
      }
    }
    if (!mu && !has(viaY, x)) {
      const I = integral(viaY, y);
      if (I) {
        mu = tidy2(call2("exp", stripAbs(I)));
        out.step(`(N_x − M_y)/M = ${F(viaY)} depends on ${y} alone: factor μ(${y}) = exp(∫ that)`, mu);
      }
    }
    if (!mu) {
      out.potential = null;
      return out;
    }
    out.factor = F(mu);
    m = tidy2(mul2(mu, m));
    n = tidy2(mul2(mu, n));
  }
  const Fx = integral(m, x);
  if (!Fx)
    return Object.assign(out, { potential: null });
  const restY = tidy2(sub2(n, D2(Fx, y)));
  if (has(restY, x))
    return Object.assign(out, { potential: null });
  const Gy = integral(restY, y);
  if (!Gy)
    return Object.assign(out, { potential: null });
  const phi = sumAst([...terms(Fx), ...terms(Gy)]);
  out.step(`integrate M in ${x}`, Fx);
  out.step(`what N still needs, a function of ${y} alone, integrated`, Gy);
  out._relation = phi;
  out.potential = F(phi);
  out.type = "exact";
  out.types.push("exact");
  out.step("solutions are the level curves", `${F(phi)} = C`);
  return out;
}
var cadd = (a, b) => [a[0].add(b[0]), a[1].add(b[1])];
var cmul = (a, b) => [a[0].multiply(b[0]).subtract(a[1].multiply(b[1])), a[0].multiply(b[1]).add(a[1].multiply(b[0]))];
var cIsZero = (a) => isZero2(a[0]) && isZero2(a[1]);
function polyAtComplex(p, z) {
  let acc = [ZERO3, ZERO3];
  for (let k = p.length - 1;k >= 0; k--)
    acc = cadd(cmul(acc, z), [p[k], ZERO3]);
  return acc;
}
var polyText = (p, name) => F(tidy2(p.map((c, k) => mul2(num2(c), pw(v2(name), num2(k)))).reduce(add2)));
function characteristicRoots(p) {
  const { roots, rest } = rationalRoots(p);
  const out = roots.map(({ root, multiplicity }) => ({ kind: "real", value: root, surd: null, multiplicity, text: `${root}` }));
  const r = monic(rest);
  const quads = [];
  if (deg(r) === 2)
    quads.push([r[1], r[0], 1]);
  else if (deg(r) === 4 && isZero2(r[1]) && isZero2(r[3])) {
    const z = rationalRoots([r[0], r[2], ONE3]);
    if (deg(z.rest) >= 1)
      return null;
    for (const t of z.roots)
      quads.push([ZERO3, t.root.negate(), t.multiplicity]);
  } else if (deg(r) >= 1) {
    const sf = squareFree4(r);
    if (sf.length === 1 && deg(sf[0].factor) === 2)
      quads.push([sf[0].factor[1], sf[0].factor[0], sf[0].multiplicity]);
    else
      return null;
  }
  for (const [p1, q1, mult] of quads) {
    const re = p1.divide(TWO3).negate();
    const disc = p1.multiply(p1).divide(Q(4)).subtract(q1);
    if (disc.numerator < 0n) {
      const im2 = disc.negate();
      const s = rationalSqrt(im2);
      const imText = s ? s.equals(ONE3) ? "" : `${s}*` : `sqrt(${im2})*`;
      out.push({ kind: "complex", re, im2, im: s, multiplicity: mult, text: `${isZero2(re) ? "" : `${re} `}± ${imText}i` });
    } else {
      for (const sgn of [1, -1])
        out.push({ kind: "real", value: null, re, surd: disc, sign: sgn, multiplicity: mult, text: `${isZero2(re) ? "" : `${re} `}${sgn > 0 ? "+" : "-"} sqrt(${disc})` });
    }
  }
  return out;
}

class LinearODE {
  constructor(coeffs, forcing, x, y) {
    this.x = x;
    this.y = y;
    this.order = coeffs.length - 1;
    this.coefficients = coeffs;
    this.forcing = forcing;
    this.steps = [];
  }
  step(what, formula) {
    this.steps.push({ what, formula: typeof formula === "string" ? formula : F(formula) });
  }
  get general() {
    if (!this._particular && !vanishesIdentically(this.forcing))
      return null;
    const hom = this._basis.map((b, i) => tidy2(mul2(v2(`C${i + 1}`), b)));
    return `${this.y} = ${F(sumAst([...hom, ...this._particular ? terms(this._particular) : []]))}`;
  }
  initial(values, x0 = 0) {
    const n = this.order;
    if (values.length !== n)
      refuse5("bad-initial", `an equation of order ${n} needs ${n} initial values`);
    if (!this._particular && !vanishesIdentically(this.forcing))
      refuse5("no-method", "no particular solution was found, so there is no formula to fit");
    const at = { [this.x]: A2(x0) };
    const yp = this._particular ?? num2(0);
    const rows = [];
    const rhs = [];
    let ds = this._basis.slice();
    let dp = yp;
    for (let k = 0;k < n; k++) {
      rows.push(ds.map((b) => tidy2(subst2(b, at))));
      rhs.push(tidy2(sub2(A2(values[k]), subst2(dp, at))));
      ds = ds.map((b) => D2(b, this.x));
      dp = D2(dp, this.x);
    }
    const consts = solveSymbolic(rows, rhs);
    if (!consts)
      refuse5("singular", "the initial conditions do not determine the constants");
    const solution = tidy2(add2(sumAst(this._basis.map((b, i) => mul2(consts[i], b))), yp));
    const self = this;
    return {
      constants: consts.map(F),
      solution: `${this.y} = ${F(solution)}`,
      tree: solution,
      at(xv, opts = {}) {
        const bits = bitsForDigits2(opts.digits ?? 15) + 16;
        return encloseAst2(solution, { [self.x]: ivOf(xv, bits) }, bits).toRationalInterval();
      },
      check(x1, opts = {}) {
        const bits = bitsForDigits2(opts.digits ?? 12) + 24;
        const names = Array.from({ length: n }, (_, i) => `y${i}_`);
        const lead = self.coefficients[0];
        const top = tidy2(div2(sub2(self.forcing, self.coefficients.slice(1).map((c, i) => mul2(num2(c), v2(names[n - 1 - i]))).reduce(add2)), num2(lead)));
        const sol = solve3({ f: [...names.slice(1), F(top)], vars: names, time: self.x, y0: values.map((val) => typeof val === "string" ? toRational2(val) : val), t0: x0, until: x1, order: opts.order ?? 8, tol: opts.tol ?? "1e-8", track: opts.track ?? false }).exact();
        if (!sol.complete)
          refuse5("no-enclosure", `the validated solution stopped before x = ${x1}: ${sol.reason}`);
        const numeric = sol.final[0];
        const formula = encloseAst2(solution, { [self.x]: ivOf(x1, bits) }, bits).toRationalInterval();
        return { agree: meets(numeric, formula), numeric, formula };
      }
    };
  }
}
function solveSymbolic(M, b) {
  const n = b.length;
  const rows = M.map((row, i) => [...row, b[i]]);
  for (let c = 0;c < n; c++) {
    let piv = -1;
    for (let r = c;r < n; r++)
      if (!vanishesIdentically(rows[r][c])) {
        piv = r;
        break;
      }
    if (piv < 0)
      return null;
    [rows[c], rows[piv]] = [rows[piv], rows[c]];
    const p = rows[c][c];
    rows[c] = rows[c].map((e) => tidy2(div2(e, p)));
    for (let r = 0;r < n; r++) {
      if (r === c || vanishesIdentically(rows[r][c]))
        continue;
      const f = rows[r][c];
      rows[r] = rows[r].map((e, j) => tidy2(sub2(e, mul2(f, rows[c][j]))));
    }
  }
  return rows.map((row) => row[n]);
}
function solveConsistent(M, b) {
  const rows = M.map((row, i) => [...row, b[i]]);
  const m = rows.length;
  const n = M[0].length;
  const pivots = [];
  let r = 0;
  for (let c = 0;c < n && r < m; c++) {
    let piv = -1;
    for (let i = r;i < m; i++)
      if (!isZero2(rows[i][c])) {
        piv = i;
        break;
      }
    if (piv < 0)
      continue;
    [rows[r], rows[piv]] = [rows[piv], rows[r]];
    const inv = rows[r][c].reciprocal();
    rows[r] = rows[r].map((e) => e.multiply(inv));
    for (let i = 0;i < m; i++) {
      if (i === r || isZero2(rows[i][c]))
        continue;
      const f = rows[i][c];
      rows[i] = rows[i].map((e, j) => e.subtract(f.multiply(rows[r][j])));
    }
    pivots.push(c);
    r++;
  }
  for (let i = r;i < m; i++)
    if (!isZero2(rows[i][n]))
      return null;
  const x = new Array(n).fill(ZERO3);
  pivots.forEach((c, i) => x[c] = rows[i][n]);
  return x;
}
var matMul = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((s, e, k) => s.add(e.multiply(Y[k][j])), ZERO3)));
var matAdd = (X, Y, s = ONE3) => X.map((row, i) => row.map((e, j) => e.add(Y[i][j].multiply(s))));
var identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? ONE3 : ZERO3));
function linearODE2(coefficients, forcing = 0, opts = {}) {
  const x = opts.x ?? "x";
  const y = opts.y ?? "y";
  const cs = coefficients.map(qOf);
  if (cs.length < 2 || isZero2(cs[0]))
    refuse5("bad-equation", "give the coefficients highest derivative first, the first one not zero");
  const g = tidy2(A2(forcing));
  const out = new LinearODE(cs, g, x, y);
  const n = cs.length - 1;
  const p = cs.slice().reverse();
  out.characteristic = `${polyText(p, "r")} = 0`;
  out.step("characteristic equation", out.characteristic);
  const roots = characteristicRoots(p);
  if (!roots)
    refuse5("no-closed-form", "the characteristic polynomial has roots that square roots do not reach; use ode.solve for values");
  out.roots = roots.map((r) => ({ root: r.text, kind: r.kind, multiplicity: r.multiplicity }));
  out.step("roots", roots.map((r) => r.multiplicity > 1 ? `${r.text} (${r.multiplicity} times)` : r.text).join(",  "));
  const X = v2(x);
  const basis = [];
  for (const r of roots) {
    for (let j = 0;j < r.multiplicity; j++) {
      const xj = j === 0 ? null : j === 1 ? X : pw(X, num2(j));
      const withPower = (t) => xj ? t ? mul2(xj, t) : xj : t ?? num2(1);
      if (r.kind === "real") {
        const rate = r.value !== null ? num2(r.value) : r.sign > 0 ? add2(num2(r.re), call2("sqrt", num2(r.surd))) : sub2(num2(r.re), call2("sqrt", num2(r.surd)));
        const zero = r.value !== null && isZero2(r.value);
        basis.push(withPower(zero ? null : call2("exp", tidy2(mul2(rate, X)))));
      } else {
        const w = r.im ? num2(r.im) : call2("sqrt", num2(r.im2));
        const e = isZero2(r.re) ? null : call2("exp", tidy2(mul2(num2(r.re), X)));
        for (const trig of ["cos", "sin"]) {
          const t = call2(trig, tidy2(mul2(w, X)));
          basis.push(withPower(e ? mul2(e, t) : t));
        }
      }
    }
  }
  out._basis = basis.map(tidy2);
  out.basis = out._basis.map(F);
  out.homogeneous = F(sumAst(out._basis.map((b, i) => tidy2(mul2(v2(`C${i + 1}`), b)))));
  out.step("solutions of the homogeneous equation", out.basis.join(",  "));
  out._particular = null;
  out.particular = null;
  out.method = null;
  if (vanishesIdentically(g)) {
    out._particular = num2(0);
    out.particular = "0";
    return out;
  }
  const ts = terms(g).map((t) => expTrigTerm(tidy2(t), x));
  if (ts.every((t) => t !== null)) {
    const groups = new Map;
    for (const t of ts) {
      const key = `${t.a}|${t.w}`;
      if (!groups.has(key))
        groups.set(key, { a: t.a, w: t.w, terms: [] });
      groups.get(key).terms.push(t);
    }
    const parts = [];
    for (const grp of groups.values()) {
      let s = 0;
      let dp = p;
      while (cIsZero(polyAtComplex(dp, [grp.a, grp.w])) && s <= n) {
        s++;
        dp = derivative(dp);
      }
      const K = Math.max(...grp.terms.map((t) => t.k)) + s;
      const two = !isZero2(grp.w);
      const M = expTrigDerivativeMatrix(K, grp.a, grp.w);
      const size = M.length;
      let L = Array.from({ length: size }, () => new Array(size).fill(ZERO3));
      let Mk = identity(size);
      for (let j = 0;j <= n; j++) {
        L = matAdd(L, Mk, p[j]);
        Mk = matMul(M, Mk);
      }
      const b = new Array(size).fill(ZERO3);
      for (const t of grp.terms) {
        const i = two ? 2 * t.k + (t.trig === "sin" ? 1 : 0) : t.k;
        b[i] = b[i].add(t.c);
      }
      const keep = [];
      for (let i = 0;i < size; i++)
        if ((two ? Math.floor(i / 2) : i) >= s)
          keep.push(i);
      const sol = solveConsistent(L.map((row) => keep.map((i) => row[i])), b);
      if (!sol)
        refuse5("internal", "undetermined coefficients found no solution");
      const deg = K - s;
      const polyName = deg === 0 ? "A" : `(polynomial of degree ${deg})`;
      const xs = s === 0 ? "" : s === 1 ? "x·" : `x^${s}·`;
      const shape = two ? `${xs}${isZero2(grp.a) ? "" : `exp(${grp.a}x)·`}(${deg === 0 ? "A" : "P(x)"}·cos(${grp.w}x) + ${deg === 0 ? "B" : "Q(x)"}·sin(${grp.w}x))${deg === 0 ? "" : `, P and Q of degree ${deg}`}` : `${xs}${polyName}${isZero2(grp.a) ? "" : `·exp(${grp.a}x)`}`;
      const rootName = isZero2(grp.w) ? `${grp.a}` : `${isZero2(grp.a) ? "" : `${grp.a} `}± ${grp.w.equals(ONE3) ? "" : grp.w}i`;
      out.step(s > 0 ? `trial solution, with the extra factor ${xs.slice(0, -1)} because ${rootName} is a characteristic root${s > 1 ? ` ${s} times` : ""}` : "trial solution", shape);
      sol.forEach((coef, idx) => {
        if (isZero2(coef))
          return;
        const i = keep[idx];
        parts.push(mul2(num2(coef), expTrigAst({ k: two ? Math.floor(i / 2) : i, a: grp.a, w: grp.w, trig: two ? i % 2 ? "sin" : "cos" : null }, x)));
      });
    }
    out._particular = tidy2(sumAst(parts));
    out.method = "undetermined coefficients";
  } else if (n === 2) {
    const [y1, y2] = out._basis;
    const W = tidy2(sub2(mul2(y1, D2(y2, x)), mul2(y2, D2(y1, x))));
    const gn = tidy2(div2(g, num2(cs[0])));
    const u1 = integral(tidy2(neg2(div2(mul2(y2, gn), W))), x);
    const u2 = integral(tidy2(div2(mul2(y1, gn), W)), x);
    out.step("Wronskian of the two solutions", W);
    if (u1 && u2) {
      out.step("u₁ = −∫ y₂ g / W", u1);
      out.step("u₂ = ∫ y₁ g / W", u2);
      out._particular = tidy2(add2(mul2(u1, y1), mul2(u2, y2)));
      out.method = "variation of parameters";
    }
  }
  if (out._particular) {
    let res = neg2(g);
    let d = out._particular;
    for (let j = 0;j <= n; j++) {
      res = add2(res, mul2(num2(p[j]), d));
      d = D2(d, x);
    }
    out.verified = vanishesIdentically(res);
    out.particular = F(out._particular);
    out.step(`particular solution, by ${out.method}`, out.particular);
  }
  return out;
}
var fact = (k) => {
  let f = 1n;
  for (let i = 2n;i <= BigInt(k); i++)
    f *= i;
  return new Rational(f);
};
var binom = (n, k) => {
  let r = 1n;
  for (let i = 0n;i < BigInt(k); i++)
    r = r * (BigInt(n) - i) / (i + 1n);
  return new Rational(r);
};
var STEP_NAMES = new Set(["heaviside"]);
var IMPULSE_NAMES = new Set(["dirac"]);
var factorsOf = (ast) => {
  if (ast.type === "op" && ast.op === "*")
    return [...factorsOf(ast.args[0]), ...factorsOf(ast.args[1])];
  return [ast];
};
var productOf = (fs) => fs.length ? fs.reduce((a, b) => mul2(a, b)) : num2(1);
function switchOf(ast, t) {
  if (ast.type !== "call" || ast.args.length !== 1)
    return null;
  const kind = STEP_NAMES.has(ast.name) ? "step" : IMPULSE_NAMES.has(ast.name) ? "impulse" : null;
  if (!kind)
    return null;
  const arg = tidy2(ast.args[0]);
  const lin = arg.type === "var" && arg.name === t ? { a: ONE3, b: ZERO3 } : linearInVar(arg, t);
  if (!lin || !lin.a.equals(ONE3))
    refuse5("no-transform", `write ${ast.name}(${t} - c) with a rational c ≥ 0`);
  const c = lin.b.negate();
  if (c.numerator < 0n)
    refuse5("no-transform", `${ast.name}(${F(arg)}) switches at a negative time; the transform starts at ${t} = 0`);
  return { kind, c };
}
function linearInVar(ast, name) {
  const rf = rationalFunction(ast, name);
  if (!rf || deg(rf.den) !== 0 || deg(rf.num) !== 1)
    return null;
  return { a: rf.num[1].divide(rf.den[0]), b: rf.num[0].divide(rf.den[0]) };
}
function transformTerm(e, Sv) {
  const u = isZero2(e.a) ? Sv : tidy2(sub2(Sv, num2(e.a)));
  const power = (base, m) => m === 1 ? base : pw(base, num2(m));
  if (!e.trig || isZero2(e.w)) {
    if (e.trig === "sin")
      return num2(ZERO3);
    return div2(num2(e.c.multiply(fact(e.k))), power(u, e.k + 1));
  }
  const m = e.k + 1;
  let top = null;
  for (let j = e.trig === "cos" ? 0 : 1;j <= m; j += 2) {
    const sgn = Math.floor(j / 2) % 2 === 0 ? ONE3 : ONE3.negate();
    const coef = binom(m, j).multiply(sgn);
    let wj = ONE3;
    for (let i = 0;i < j; i++)
      wj = wj.multiply(e.w);
    const piece = mul2(num2(coef.multiply(wj)), pw(u, num2(m - j)));
    top = top ? add2(top, piece) : piece;
  }
  return div2(tidy2(mul2(num2(e.c.multiply(fact(e.k))), top)), power(add2(pw(u, num2(2)), num2(e.w.multiply(e.w))), m));
}
function shiftedTransform(e, c, Sv) {
  const parts = [];
  const expC = isZero2(e.a) || isZero2(c) ? null : call2("exp", num2(e.a.multiply(c)));
  const wc = e.w.multiply(c);
  const trigPieces = !e.trig || isZero2(e.w) ? [{ trig: e.trig, k: null }] : isZero2(wc) ? [{ trig: e.trig, k: num2(1) }] : e.trig === "cos" ? [{ trig: "cos", k: call2("cos", num2(wc)) }, { trig: "sin", k: neg2(call2("sin", num2(wc))) }] : [{ trig: "cos", k: call2("sin", num2(wc)) }, { trig: "sin", k: call2("cos", num2(wc)) }];
  for (let j = 0;j <= e.k; j++) {
    let cj = binom(e.k, j);
    for (let i = 0;i < e.k - j; i++)
      cj = cj.multiply(c);
    if (isZero2(cj))
      continue;
    for (const tp of trigPieces) {
      const inner = transformTerm({ c: e.c.multiply(cj), k: j, a: e.a, w: e.w, trig: tp.trig }, Sv);
      let piece = inner;
      if (tp.k)
        piece = mul2(tp.k, piece);
      if (expC)
        piece = mul2(expC, piece);
      parts.push(piece);
    }
  }
  return sumAst(parts);
}
function transformGroups(f, t, s) {
  const Sv = v2(s);
  const groups = new Map;
  const put = (c, ast) => {
    const key = String(c);
    const g = groups.get(key);
    groups.set(key, g ? { c, parts: [...g.parts, ast] } : { c, parts: [ast] });
  };
  for (const term of terms(tidy2(A2(f)))) {
    let sign = 1;
    let body = tidy2(term);
    while (body.type === "op" && body.op === "neg") {
      sign = -sign;
      body = body.args[0];
    }
    const fs = factorsOf(body);
    const switches = fs.map((x) => switchOf(x, t));
    const rest = productOf(fs.filter((_, i) => !switches[i]));
    const sw = switches.filter(Boolean);
    const signed = (ast) => sign < 0 ? neg2(ast) : ast;
    if (sw.length > 1)
      refuse5("no-transform", "one switch (heaviside or dirac) per term; split the term");
    if (sw.length === 1 && sw[0].kind === "impulse") {
      put(sw[0].c, signed(tidy2(subst2(rest, { [t]: num2(sw[0].c) }))));
      continue;
    }
    let e = expTrigTerm(tidy2(rest), t);
    if (!e && sw.length === 1) {
      const moved = expTrigTerm(tidy2(subst2(rest, { [t]: add2(v2(t), num2(sw[0].c)) })), t);
      if (moved) {
        if (sign < 0)
          moved.c = moved.c.negate();
        put(sw[0].c, transformTerm(moved, Sv));
        continue;
      }
    }
    if (!e)
      refuse5("no-transform", `${F(rest)} is not a product of a power of ${t}, an exponential and a sine or cosine`);
    if (sign < 0)
      e.c = e.c.negate();
    if (sw.length === 1)
      put(sw[0].c, shiftedTransform(e, sw[0].c, Sv));
    else
      put(ZERO3, transformTerm(e, Sv));
  }
  return [...groups.values()].map((g) => ({ c: g.c, ast: sumAst(g.parts) })).sort((a, b) => a.c.compareTo(b.c));
}
function withFactor(f, ast, skip = false) {
  if (skip)
    return ast;
  if (ast.type === "op" && ast.op === "neg")
    return neg2(withFactor(f, ast.args[0]));
  if (ast.type === "num") {
    if (ast.value.equals(ONE3))
      return f;
    if (ast.value.numerator < 0n)
      return neg2(withFactor(f, num2(ast.value.negate())));
    return mul2(ast, f);
  }
  if (ast.type === "op" && ast.op === "/") {
    const top = withFactor(f, ast.args[0]);
    return top.type === "op" && top.op === "neg" ? neg2(div2(top.args[0], ast.args[1])) : div2(top, ast.args[1]);
  }
  return mul2(f, ast);
}
var delayFactor = (c, Sv) => call2("exp", tidy2(neg2(mul2(num2(c), Sv))));
function joinGroups(groups, Sv) {
  const parts = groups.map(({ c, ast: raw }) => {
    return withFactor(delayFactor(c, Sv), raw, isZero2(c));
  });
  return sumAst(parts);
}
function laplace2(f, opts = {}) {
  const t = opts.t ?? "t";
  const s = opts.s ?? "s";
  const Sv = v2(s);
  let groups = transformGroups(f, t, s);
  if (opts.delay !== undefined) {
    const d = qOf(opts.delay);
    groups = groups.map((g) => ({ c: g.c.add(d), ast: g.ast }));
  }
  return F(joinGroups(groups, Sv));
}
function inverseRational(rf, t, s) {
  const pf = partialFractions2(rf.num, rf.den);
  if (!pf)
    refuse5("no-transform", "the denominator does not split into linear factors and single quadratics over the rationals");
  let impulse = null;
  if (!isZeroPoly(pf.poly)) {
    if (deg(pf.poly) > 0)
      refuse5("no-transform", "the numerator's degree exceeds the denominator's: the inverse would contain derivatives of an impulse");
    impulse = pf.poly[0];
  }
  const Tv = v2(t);
  const Sv = v2(s);
  const fractions = impulse ? [num2(impulse)] : [];
  const terms = [];
  for (const L of pf.linear) {
    const u = isZero2(L.root) ? Sv : sub2(Sv, num2(L.root));
    fractions.push(div2(num2(L.coeff), L.power === 1 ? u : pw(u, num2(L.power))));
    terms.push(mul2(num2(L.coeff.divide(fact(L.power - 1))), expTrigAst({ k: L.power - 1, a: L.root, w: ZERO3, trig: null }, t)));
  }
  for (const qd of pf.quadratic) {
    const quad = sumAst([pw(Sv, num2(2)), mul2(num2(qd.p), Sv), num2(qd.q)]);
    fractions.push(div2(sumAst([mul2(num2(qd.alpha), Sv), num2(qd.beta)]), quad));
    const a = qd.p.divide(TWO3).negate();
    const c = qd.q.subtract(qd.p.multiply(qd.p).divide(Q(4)));
    const k = qd.beta.add(qd.alpha.multiply(a));
    const e = isZero2(a) ? null : call2("exp", mul2(num2(a), Tv));
    const withE = (x) => e ? mul2(e, x) : x;
    const pos = c.numerator > 0n;
    const m = pos ? c : c.negate();
    const r = rationalSqrt(m);
    const root = r ? num2(r) : call2("sqrt", num2(m));
    const arg = tidy2(mul2(root, Tv));
    if (!isZero2(qd.alpha))
      terms.push(mul2(num2(qd.alpha), withE(call2(pos ? "cos" : "cosh", arg))));
    if (!isZero2(k))
      terms.push(mul2(div2(num2(k), root), withE(call2(pos ? "sin" : "sinh", arg))));
  }
  return { fractions: sumAst(fractions.map(tidy2)), terms: sumAst(terms.map(tidy2)), impulse };
}
function splitDelay(ast, s) {
  const walk = (x) => {
    if (x.type === "call" && x.name === "exp") {
      const lin = linearInVar(tidy2(x.args[0]), s);
      if (lin && isZero2(lin.b))
        return { a: lin.a, rest: num2(1) };
      return null;
    }
    if (x.type === "op" && (x.op === "*" || x.op === "/")) {
      const l = walk(x.args[0]);
      const r = walk(x.args[1]);
      if (!l && !r)
        return null;
      const a = (l?.a ?? ZERO3)[x.op === "*" ? "add" : "subtract"](r?.a ?? ZERO3);
      return { a, rest: op2(x.op, l ? l.rest : x.args[0], r ? r.rest : x.args[1]) };
    }
    if (x.type === "op" && x.op === "neg") {
      const y = walk(x.args[0]);
      return y && { a: y.a, rest: neg2(y.rest) };
    }
    return null;
  };
  const w = walk(ast);
  if (!w)
    return null;
  if (w.a.numerator > 0n)
    refuse5("no-transform", `a factor e^(${w.a}*${s}) would switch on before time 0`);
  return { c: w.a.negate(), rest: w.rest };
}
function switchedOn(c, ast, t, kind = "heaviside") {
  const Tv = v2(t);
  if (isZero2(c))
    return ast;
  const shifted = tidy2(subst2(ast, { [t]: sub2(Tv, num2(c)) }));
  return withFactor(call2(kind, tidy2(sub2(Tv, num2(c)))), shifted);
}
function inverseLaplace2(Fs, opts = {}) {
  const t = opts.t ?? "t";
  const s = opts.s ?? "s";
  const Sv = v2(s);
  const Tv = v2(t);
  const groups = new Map;
  for (const term of terms(A2(Fs))) {
    const d = splitDelay(term, s) ?? { c: ZERO3, rest: term };
    const key = String(d.c);
    const g = groups.get(key);
    groups.set(key, { c: d.c, parts: [...g?.parts ?? [], d.rest] });
  }
  const fractions = [];
  const terms2 = [];
  for (const { c, parts } of [...groups.values()].sort((a, b) => a.c.compareTo(b.c))) {
    const rf = rationalFunction(tidy2(sumAst(parts)), s);
    if (!rf)
      refuse5("no-transform", "the inverse here is for sums of e^(-c*s) times rational functions of s with rational coefficients");
    const inv = inverseRational(rf, t, s);
    fractions.push(withFactor(delayFactor(c, Sv), inv.fractions, isZero2(c)));
    if (inv.impulse)
      terms2.push(withFactor(isZero2(c) ? call2("dirac", Tv) : call2("dirac", tidy2(sub2(Tv, num2(c)))), num2(inv.impulse)));
    const body = inv.terms;
    if (!(body.type === "num" && isZero2(body.value)))
      terms2.push(isZero2(c) ? body : switchedOn(c, body, t));
  }
  const result = sumAst(terms2);
  return { partialFractions: F(sumAst(fractions)), result: F(result), tree: result };
}
function onInterval(ast, t, from) {
  if (ast.type === "call") {
    const sw = ast.args.length === 1 && (STEP_NAMES.has(ast.name) || IMPULSE_NAMES.has(ast.name)) ? switchOf(ast, t) : null;
    if (sw)
      return num2(sw.kind === "impulse" ? ZERO3 : sw.c.compareTo(from) <= 0 ? ONE3 : ZERO3);
  }
  if (ast.args)
    return { ...ast, args: ast.args.map((a) => onInterval(a, t, from)) };
  return ast;
}
function switchTimes(ast, t, out = new Map) {
  if (ast.type === "call" && ast.args.length === 1 && (STEP_NAMES.has(ast.name) || IMPULSE_NAMES.has(ast.name))) {
    const sw = switchOf(ast, t);
    const prev = out.get(String(sw.c));
    out.set(String(sw.c), { c: sw.c, impulse: (prev?.impulse ?? false) || sw.kind === "impulse" });
  }
  if (ast.args)
    for (const a of ast.args)
      switchTimes(a, t, out);
  return out;
}
function laplaceSolve2(coefficients, forcing = 0, initial = [], opts = {}) {
  const t = opts.t ?? "t";
  const s = opts.s ?? "s";
  const Sv = v2(s);
  const Tv = v2(t);
  const a = coefficients.map(qOf);
  const n = a.length - 1;
  if (n < 1 || isZero2(a[0]))
    refuse5("bad-equation", "give the coefficients highest derivative first, the first one not zero");
  const y0 = Array.from({ length: n }, (_, i) => qOf(initial[i] ?? 0));
  const steps = [];
  const step = (what, value) => steps.push({ what, value });
  const p = a.slice().reverse();
  step("characteristic polynomial", polyText(p, s));
  const q = new Array(n).fill(ZERO3);
  for (let j = 1;j <= n; j++)
    for (let i = 0;i < j; i++)
      q[j - 1 - i] = q[j - 1 - i].add(p[j].multiply(y0[i]));
  const groups = transformGroups(forcing, t, s);
  step("transform of the forcing", F(joinGroups(groups, Sv)) || "0");
  const pAst = polyAst(p, Sv);
  const qAst = polyAst(q, Sv);
  const byDelay = new Map(groups.map((g) => [String(g.c), g]));
  if (!byDelay.has("0"))
    byDelay.set("0", { c: ZERO3, ast: num2(ZERO3) });
  const ys = [...byDelay.values()].sort((x, y) => x.c.compareTo(y.c)).map((g) => ({ c: g.c, ast: tidy2(div2(isZero2(g.c) ? add2(g.ast, qAst) : g.ast, pAst)) }));
  const transform = F(joinGroups(ys, Sv));
  step("Y(s)", transform);
  const inv = inverseLaplace2(transform, { t, s });
  step("partial fractions", inv.partialFractions);
  step("y(t)", inv.result);
  const g = tidy2(A2(forcing));
  const y = inv.tree;
  const times = [...switchTimes(g, t).values(), ...switchTimes(y, t).values()].sort((u, v) => u.c.compareTo(v.c));
  const breaks = [];
  for (const x of times) {
    const last = breaks[breaks.length - 1];
    if (last && last.c.equals(x.c))
      last.impulse ||= x.impulse;
    else
      breaks.push({ ...x });
  }
  const starts = [ZERO3, ...breaks.map((b) => b.c).filter((c) => c.numerator > 0n)];
  const pieces = starts.map((from) => ({ from: String(from), y: tidy2(onInterval(y, t, from)), g: tidy2(onInterval(g, t, from)) }));
  const derivs = (ast) => {
    const out = [ast];
    for (let j = 1;j <= n; j++)
      out.push(D2(out[j - 1], t));
    return out;
  };
  let verified = true;
  const reasons = [];
  for (const piece of pieces) {
    const d = derivs(piece.y);
    let lhs = num2(ZERO3);
    for (let j = 0;j <= n; j++)
      lhs = add2(lhs, mul2(num2(p[j]), d[j]));
    if (!vanishesIdentically(sub2(lhs, piece.g))) {
      verified = false;
      reasons.push(`the equation on t > ${piece.from}`);
    }
  }
  const at = (ast, c) => tidy2(subst2(ast, { [t]: num2(c) }));
  const kicks = new Map;
  for (const term of terms(g)) {
    let sign = 1;
    let body = term;
    while (body.type === "op" && body.op === "neg") {
      sign = -sign;
      body = body.args[0];
    }
    const fs = factorsOf(body);
    const k = fs.findIndex((x) => x.type === "call" && IMPULSE_NAMES.has(x.name));
    if (k < 0)
      continue;
    const c = switchOf(fs[k], t).c;
    const w = at(productOf(fs.filter((_, i) => i !== k)), c);
    const key = String(c);
    kicks.set(key, tidy2(add2(kicks.get(key) ?? num2(ZERO3), sign < 0 ? neg2(w) : w)));
  }
  const jump = (c) => tidy2(div2(kicks.get(String(c)) ?? num2(ZERO3), num2(p[n])));
  const d0 = derivs(pieces[0].y);
  for (let i = 0;i < n; i++) {
    const want = i === n - 1 ? add2(num2(y0[i]), jump(ZERO3)) : num2(y0[i]);
    if (!vanishesIdentically(sub2(at(d0[i], ZERO3), want))) {
      verified = false;
      reasons.push(`y${"'".repeat(i)}(0)`);
    }
  }
  for (let k = 1;k < pieces.length; k++) {
    const c = qOf(pieces[k].from);
    const before = derivs(pieces[k - 1].y);
    const after = derivs(pieces[k].y);
    for (let i = 0;i < n; i++) {
      const want = i === n - 1 ? jump(c) : num2(ZERO3);
      if (!vanishesIdentically(sub2(sub2(at(after[i], c), at(before[i], c)), want))) {
        verified = false;
        reasons.push(`the join of y${"'".repeat(i)} at t = ${c}`);
      }
    }
  }
  step(verified ? "verified: each piece solves the equation, the start matches, the pieces join" : `not verified: ${reasons.join("; ")}`, "");
  return {
    transform,
    partialFractions: inv.partialFractions,
    solution: inv.result,
    pieces: pieces.map((x) => ({ from: x.from, y: F(x.y) })),
    verified,
    steps,
    at(time) {
      const c = qOf(time);
      return F(tidy2(at(onInterval(y, t, c), c)));
    }
  };
}
function polyAst(p, X) {
  const parts = [];
  p.forEach((c, j) => {
    if (isZero2(c))
      return;
    parts.push(j === 0 ? num2(c) : mul2(num2(c), j === 1 ? X : pw(X, num2(j))));
  });
  return parts.length ? tidy2(sumAst(parts)) : num2(ZERO3);
}
function classify(tr, det, disc) {
  const s = (v) => v > 0 ? 1 : v < 0 ? -1 : 0;
  if (s(det) < 0)
    return { kind: "saddle", stability: "unstable" };
  if (s(det) === 0)
    return { kind: s(tr) === 0 ? "degenerate (zero matrix or shear)" : "line of equilibria", stability: s(tr) < 0 ? "stable, not asymptotically" : "unstable" };
  if (s(disc) < 0) {
    if (s(tr) === 0)
      return { kind: "centre", stability: "stable, not asymptotically" };
    return { kind: "spiral", stability: s(tr) < 0 ? "asymptotically stable" : "unstable" };
  }
  return { kind: s(disc) === 0 ? "degenerate node" : "node", stability: s(tr) < 0 ? "asymptotically stable" : "unstable" };
}
function linearSystem2(matrix, opts = {}) {
  const t = opts.t ?? "t";
  const n = matrix.length;
  if (!n || matrix.some((row) => row.length !== n))
    refuse5("bad-dimension", "linearSystem needs a square matrix");
  if (n !== 2)
    return linearSystemN(matrix.map((row) => row.map(qOf)), t, opts);
  const [[a, b], [c, d]] = matrix.map((row) => row.map(qOf));
  const tr = a.add(d);
  const det = a.multiply(d).subtract(b.multiply(c));
  const tau = tr.divide(TWO3);
  const delta = tau.multiply(tau).subtract(det);
  const sg = (v) => v.numerator > 0n ? 1 : v.numerator < 0n ? -1 : 0;
  const cls = classify(sg(tr), sg(det), sg(delta));
  if (cls.kind === "degenerate node" && isZero2(b) && isZero2(c))
    cls.kind = "star node";
  const Tv = v2(t);
  const root = (m) => {
    const r = rationalSqrt(m);
    return r ? num2(r) : call2("sqrt", num2(m));
  };
  let Cf;
  let Sf;
  let eigenvalues;
  let eigenvectors = null;
  if (delta.numerator > 0n) {
    const w = root(delta);
    Cf = call2("cosh", tidy2(mul2(w, Tv)));
    Sf = div2(call2("sinh", tidy2(mul2(w, Tv))), w);
    eigenvalues = [tidy2(sub2(num2(tau), w)), tidy2(add2(num2(tau), w))];
    eigenvectors = eigenvalues.map((lam) => isZero2(b) ? isZero2(c) ? null : [tidy2(sub2(lam, num2(d))), num2(c)] : [num2(b), tidy2(sub2(lam, num2(a)))]);
    if (isZero2(b) && isZero2(c))
      eigenvectors = a.compareTo(d) < 0 ? [[num2(1), num2(0)], [num2(0), num2(1)]] : [[num2(0), num2(1)], [num2(1), num2(0)]];
  } else if (delta.numerator < 0n) {
    const w = root(delta.negate());
    Cf = call2("cos", tidy2(mul2(w, Tv)));
    Sf = div2(call2("sin", tidy2(mul2(w, Tv))), w);
    const wt = F(w);
    const im = `${wt === "1" ? "" : `${wt}*`}i`;
    eigenvalues = isZero2(tau) ? [`-${im}`, im] : [`${tau} - ${im}`, `${tau} + ${im}`];
  } else {
    Cf = num2(1);
    Sf = Tv;
    eigenvalues = [num2(tau), num2(tau)];
    eigenvectors = isZero2(b) && isZero2(c) ? [[num2(1), num2(0)], [num2(0), num2(1)]] : [isZero2(b) ? [num2(0), num2(1)] : [num2(b), num2(tau.subtract(a))]];
  }
  const E = isZero2(tau) ? null : call2("exp", tidy2(mul2(num2(tau), Tv)));
  const withE = (x) => tidy2(E ? mul2(E, x) : x);
  const N = [[a.subtract(tau), b], [c, d.subtract(tau)]];
  let exponential = N.map((row, i) => row.map((e, j) => withE(add2(i === j ? Cf : num2(0), mul2(num2(e), Sf)))));
  if (delta.numerator > 0n) {
    const w = root(delta);
    const [l2, l1] = eigenvalues;
    const e1 = call2("exp", tidy2(mul2(l1, Tv)));
    const e2 = call2("exp", tidy2(mul2(l2, Tv)));
    const M = [[a, b], [c, d]];
    exponential = M.map((row, i) => row.map((e, j) => tidy2(div2(sub2(mul2(sub2(num2(e), i === j ? l2 : num2(0)), e1), mul2(sub2(num2(e), i === j ? l1 : num2(0)), e2)), mul2(num2(2), w)))));
  }
  const txt = (v) => typeof v === "string" ? v : F(v);
  return {
    matrix: [[a, b], [c, d]],
    trace: tr,
    determinant: det,
    discriminant: tr.multiply(tr).subtract(det.multiply(Q(4))),
    eigenvalues: eigenvalues.map(txt),
    eigenvectors: eigenvectors && eigenvectors.map((vec) => vec && vec.map(txt)),
    kind: cls.kind === "node" || cls.kind === "spiral" || cls.kind === "degenerate node" || cls.kind === "star node" ? `${cls.stability === "unstable" ? "unstable" : "stable"} ${cls.kind}` : cls.kind,
    stability: cls.stability,
    exponential: exponential.map((row) => row.map(F)),
    solution(x0) {
      const v0 = x0.map(A2);
      return exponential.map((row) => F(tidy2(add2(mul2(row[0], v0[0]), mul2(row[1], v0[1])))));
    }
  };
}
function rankQ(M) {
  const R = M.map((r) => [...r]);
  let rank = 0;
  const cols = R[0]?.length ?? 0;
  for (let c = 0;c < cols && rank < R.length; c++) {
    const p = R.findIndex((r, i) => i >= rank && !isZero2(r[c]));
    if (p < 0)
      continue;
    [R[rank], R[p]] = [R[p], R[rank]];
    for (let i = 0;i < R.length; i++) {
      if (i === rank || isZero2(R[i][c]))
        continue;
      const f = R[i][c].divide(R[rank][c]);
      R[i] = R[i].map((v, k) => v.subtract(f.multiply(R[rank][k])));
    }
    rank++;
  }
  return rank;
}
var matMulQ = (X, Y) => X.map((r) => Y[0].map((_, j) => r.reduce((acc, v, k) => acc.add(v.multiply(Y[k][j])), ZERO3)));
var signOfRoot = (r) => {
  if (r.kind === "complex")
    return r.re.numerator > 0n ? 1 : r.re.numerator < 0n ? -1 : 0;
  if (r.value !== null)
    return r.value.numerator > 0n ? 1 : r.value.numerator < 0n ? -1 : 0;
  const re = r.re;
  const reSign = re.numerator > 0n ? 1 : re.numerator < 0n ? -1 : 0;
  if (r.sign > 0 && reSign >= 0)
    return 1;
  if (r.sign < 0 && reSign <= 0)
    return -1;
  const c = re.multiply(re).compareTo(r.surd);
  return c === 0 ? 0 : c > 0 ? reSign : r.sign;
};
function linearSystemN(M, t, opts) {
  const n = M.length;
  const I = M.map((_, i) => M.map((_, j) => i === j ? ONE3 : ZERO3));
  const c = new Array(n + 1).fill(ZERO3);
  c[n] = ONE3;
  const Ms = [];
  let Mk = M.map((r) => r.map(() => ZERO3));
  for (let k = 1;k <= n; k++) {
    Mk = matMulQ(M, Mk).map((r, i) => r.map((v, j) => i === j ? v.add(c[n - k + 1]) : v));
    Ms.push(Mk);
    const AM = matMulQ(M, Mk);
    c[n - k] = AM.reduce((acc, r, i) => acc.add(r[i]), ZERO3).divide(Q(k)).negate();
  }
  const roots = characteristicRoots(c);
  const exponential = M.map((_, i) => M.map((_, j) => {
    const numer = new Array(n).fill(ZERO3);
    Ms.forEach((Mk2, k) => numer[n - 1 - k] = Mk2[i][j]);
    while (numer.length > 1 && isZero2(numer[numer.length - 1]))
      numer.pop();
    if (numer.every(isZero2))
      return num2(ZERO3);
    return inverseRational({ num: numer, den: c }, t, "s").terms;
  }));
  let stability = null;
  if (roots) {
    const signs = roots.map(signOfRoot);
    if (signs.some((x) => x > 0))
      stability = "unstable";
    else if (signs.every((x) => x < 0))
      stability = "asymptotically stable";
    else {
      let semisimple = true;
      roots.forEach((r, k) => {
        if (signs[k] !== 0 || r.multiplicity === 1)
          return;
        if (r.kind === "real")
          semisimple &&= rankQ(M.map((row, i) => row.map((v, j) => i === j ? v.subtract(r.value) : v))) === n - r.multiplicity;
        else {
          const w2 = r.im2;
          semisimple &&= rankQ(matMulQ(M, M).map((row, i) => row.map((v, j) => i === j ? v.add(w2) : v))) === n - 2 * r.multiplicity;
        }
      });
      stability = semisimple ? "stable, not asymptotically" : "unstable";
    }
  }
  let verified = true;
  for (let i = 0;i < n && verified; i++)
    for (let j = 0;j < n && verified; j++) {
      let rhs = num2(ZERO3);
      for (let k = 0;k < n; k++)
        if (!isZero2(M[i][k]))
          rhs = add2(rhs, mul2(num2(M[i][k]), exponential[k][j]));
      if (!vanishesIdentically(sub2(D2(exponential[i][j], t), rhs)))
        verified = false;
      if (!vanishesIdentically(sub2(tidy2(subst2(exponential[i][j], { [t]: num2(ZERO3) })), num2(i === j ? ONE3 : ZERO3))))
        verified = false;
    }
  return {
    matrix: M,
    verified,
    trace: M.reduce((acc, r, i) => acc.add(r[i]), ZERO3),
    characteristic: `${polyText(c, "s")} = 0`,
    eigenvalues: roots ? roots.flatMap((r) => {
      const texts = r.kind === "complex" ? ["-", "+"].map((sg) => r.text.replace("± ", sg === "-" ? "- " : "+ ").replace(/^([-+]) /, (m, x) => x === "-" ? "-" : "")) : [r.text];
      return Array(r.multiplicity).fill(texts).flat();
    }) : null,
    eigenvectors: null,
    kind: null,
    stability,
    exponential: exponential.map((row) => row.map(F)),
    solution(x0) {
      const v0 = x0.map(A2);
      return exponential.map((row) => F(tidy2(row.reduce((acc, e, j) => add2(acc, mul2(e, v0[j])), num2(ZERO3)))));
    }
  };
}

class PlanarSystem2 {
  constructor(field, variables = ["x", "y"], opts = {}) {
    if (field.length !== 2 || variables.length !== 2)
      refuse5("bad-dimension", "a planar system has two equations in two unknowns");
    this.variables = variables;
    this.params = opts.params ?? {};
    this.f = field.map((c) => tidy2(A2(c)));
    this.J = this.f.map((c) => variables.map((name) => D2(c, name)));
  }
  jacobian() {
    return this.J.map((row) => row.map(F));
  }
  nullclines() {
    const [x, y] = this.variables;
    return { [x]: `${F(this.f[0])} = 0`, [y]: `${F(this.f[1])} = 0` };
  }
  #env(box, bits) {
    const env = {};
    this.variables.forEach((name, i) => env[name] = box[i]);
    for (const [k, val] of Object.entries(this.params))
      env[k] = ivOf(val, bits);
    return env;
  }
  equilibria(region, opts = {}) {
    const bits = bitsForDigits2(opts.digits ?? 12) + 24;
    const [xn, yn] = this.variables;
    const start = [xn, yn].map((name) => new Iv(qOf(region[name][0]), qOf(region[name][1])));
    const tol = opts.tol ? qOf(opts.tol) : new Rational(1n, 1n << 30n);
    const found = [];
    let undecided = 0;
    const stack = [start];
    let budget = opts.maxBoxes ?? 20000;
    const evalBox = (asts, box) => asts.map((a) => {
      try {
        return encloseAst2(a, this.#env(box, bits), bits);
      } catch {
        return null;
      }
    });
    while (stack.length && budget-- > 0) {
      const box = stack.pop();
      if (found.some((e) => e._box.every((iv, i) => iv.contains(box[i]))))
        continue;
      const val = evalBox(this.f, box);
      if (val.some((iv) => iv !== null && !iv.containsZero()))
        continue;
      const width = box[0].width.compareTo(box[1].width) > 0 ? box[0].width : box[1].width;
      if (val.every((iv) => iv !== null)) {
        const hit = this.#krawczyk(box, bits);
        if (hit) {
          if (!found.some((e) => e._box.every((iv, i) => iv.intersect(hit[i]) !== null)))
            found.push(this.#describe(hit, bits));
          continue;
        }
      }
      if (width.compareTo(tol) < 0) {
        undecided++;
        continue;
      }
      const k = box[0].width.compareTo(box[1].width) >= 0 ? 0 : 1;
      const mid = box[k].mid;
      const left = box.slice();
      const right = box.slice();
      left[k] = new Iv(box[k].lo, mid);
      right[k] = new Iv(mid, box[k].hi);
      stack.push(left, right);
    }
    const list = found.map(({ _box, ...rest }) => rest);
    list.sort((p, q) => p.point[0].low.compareTo(q.point[0].low) || p.point[1].low.compareTo(q.point[1].low));
    list.complete = stack.length === 0 && undecided === 0;
    return list;
  }
  #krawczyk(box, bits) {
    const inflate = (iv) => {
      const r = iv.width.multiply(new Rational(1n, 8n));
      return new Iv(iv.lo.subtract(r), iv.hi.add(r)).roundOut(bits);
    };
    let Xb = box.map(inflate);
    for (let iter = 0;iter < 12; iter++) {
      const m = Xb.map((iv) => iv.mid);
      let Fm;
      let Jx;
      let Jm;
      try {
        Fm = this.f.map((a) => encloseAst2(a, this.#env(m.map((v) => Iv.point(v)), bits), bits));
        Jx = this.J.map((row) => row.map((a) => encloseAst2(a, this.#env(Xb, bits), bits)));
        Jm = this.J.map((row) => row.map((a) => encloseAst2(a, this.#env(m.map((v) => Iv.point(v)), bits), bits).mid));
      } catch {
        return null;
      }
      const det = Jm[0][0].multiply(Jm[1][1]).subtract(Jm[0][1].multiply(Jm[1][0]));
      if (isZero2(det))
        return null;
      const Y = [[Jm[1][1].divide(det), Jm[0][1].negate().divide(det)], [Jm[1][0].negate().divide(det), Jm[0][0].divide(det)]];
      const K = [0, 1].map((i) => {
        let acc = Iv.point(m[i]).sub(Fm[0].scale(Y[i][0]).add(Fm[1].scale(Y[i][1])));
        for (let j = 0;j < 2; j++) {
          const e = Iv.point(i === j ? ONE3 : ZERO3).sub(Jx[0][j].scale(Y[i][0]).add(Jx[1][j].scale(Y[i][1])));
          acc = acc.add(e.mul(Xb[j].sub(Iv.point(m[j]))));
        }
        return acc.roundOut(bits);
      });
      const inside = K.every((iv, i) => iv.lo.compareTo(Xb[i].lo) > 0 && iv.hi.compareTo(Xb[i].hi) < 0);
      if (inside) {
        let cur = K;
        for (let r = 0;r < 6; r++) {
          const nx = this.#krawczykStep(cur, bits);
          if (!nx)
            break;
          cur = nx;
        }
        return cur;
      }
      const next = K.map((iv, i) => iv.intersect(Xb[i]));
      if (next.some((iv) => iv === null))
        return null;
      if (next.every((iv, i) => iv.width.multiply(TWO3).compareTo(Xb[i].width) > 0))
        return null;
      Xb = next;
    }
    return null;
  }
  #krawczykStep(Xb, bits) {
    const m = Xb.map((iv) => iv.mid);
    try {
      const Fm = this.f.map((a) => encloseAst2(a, this.#env(m.map((v) => Iv.point(v)), bits), bits));
      const Jx = this.J.map((row) => row.map((a) => encloseAst2(a, this.#env(Xb, bits), bits)));
      const Jm = Jx.map((row) => row.map((iv) => iv.mid));
      const det = Jm[0][0].multiply(Jm[1][1]).subtract(Jm[0][1].multiply(Jm[1][0]));
      if (isZero2(det))
        return null;
      const Y = [[Jm[1][1].divide(det), Jm[0][1].negate().divide(det)], [Jm[1][0].negate().divide(det), Jm[0][0].divide(det)]];
      const K = [0, 1].map((i) => {
        let acc = Iv.point(m[i]).sub(Fm[0].scale(Y[i][0]).add(Fm[1].scale(Y[i][1])));
        for (let j = 0;j < 2; j++) {
          const e = Iv.point(i === j ? ONE3 : ZERO3).sub(Jx[0][j].scale(Y[i][0]).add(Jx[1][j].scale(Y[i][1])));
          acc = acc.add(e.mul(Xb[j].sub(Iv.point(m[j]))));
        }
        return acc.roundOut(bits);
      });
      const next = K.map((iv, i) => iv.intersect(Xb[i]));
      if (next.some((iv) => iv === null))
        return null;
      if (next.every((iv, i) => iv.width.compareTo(Xb[i].width) >= 0))
        return null;
      return next;
    } catch {
      return null;
    }
  }
  #describe(box, bits) {
    const Jb = this.J.map((row) => row.map((a) => encloseAst2(a, this.#env(box, bits), bits)));
    const tr = Jb[0][0].add(Jb[1][1]);
    const det = Jb[0][0].mul(Jb[1][1]).sub(Jb[0][1].mul(Jb[1][0]));
    const disc = tr.mul(tr).sub(det.scale(Q(4)));
    const sg = (iv) => iv.lo.numerator > 0n ? 1 : iv.hi.numerator < 0n ? -1 : iv.isPoint ? 0 : null;
    const [st, sd, sc] = [sg(tr), sg(det), sg(disc)];
    let kind = null;
    let stability = null;
    let hyperbolic = null;
    if (sd === -1)
      [kind, stability, hyperbolic] = ["saddle", "unstable", true];
    else if (sd === 1 && st !== null && st !== 0) {
      hyperbolic = true;
      stability = st < 0 ? "asymptotically stable" : "unstable";
      kind = sc === -1 ? `${st < 0 ? "stable" : "unstable"} spiral` : sc === 1 ? `${st < 0 ? "stable" : "unstable"} node` : `${st < 0 ? "stable" : "unstable"} node or spiral`;
    } else if (sd === 1 && st === null) {
      [kind, stability, hyperbolic] = ["centre or spiral: the trace is not separated from 0", null, null];
    } else if (sd === 1 && st === 0) {
      [kind, stability, hyperbolic] = ["centre of the linear part (a centre or a weak spiral)", null, false];
    }
    return {
      _box: box,
      point: box.map((iv) => iv.toRationalInterval()),
      unique: true,
      jacobian: Jb.map((row) => row.map((iv) => iv.toRationalInterval())),
      trace: tr.toRationalInterval(),
      determinant: det.toRationalInterval(),
      kind,
      stability,
      hyperbolic
    };
  }
  conserves(H) {
    const h = A2(H);
    return vanishesIdentically(add2(mul2(D2(h, this.variables[0]), this.f[0]), mul2(D2(h, this.variables[1]), this.f[1])));
  }
  along(V) {
    const h = A2(V);
    return F(tidy2(add2(mul2(D2(h, this.variables[0]), this.f[0]), mul2(D2(h, this.variables[1]), this.f[1]))));
  }
  orbit({ from, until, ...rest }) {
    return solve3({ f: this.f.map(F), vars: this.variables, y0: from, until, params: this.params, ...rest });
  }
}
function planarSystem2(field, variables, opts) {
  return new PlanarSystem2(field, variables, opts);
}
function seriesOf(N, D0, n) {
  const out = [];
  for (let k = 0;k <= n; k++) {
    let s = N[k] ?? ZERO3;
    for (let j = 1;j <= k; j++)
      s = s.subtract((D0[j] ?? ZERO3).multiply(out[k - j]));
    out.push(s.divide(D0[0]));
  }
  return out;
}
var shiftPoly = (p, c) => {
  let out = [ZERO3];
  for (let k = p.length - 1;k >= 0; k--)
    out = add3(mul3(out, [c, ONE3]), [p[k]]);
  return out;
};
var seriesText = (coeffs, x, r) => {
  const parts = [];
  coeffs.forEach((c, k) => {
    if (isZero2(c))
      return;
    const X = v2(x);
    const m = k === 0 ? num2(c) : mul2(num2(c), k === 1 ? X : pw(X, num2(k)));
    parts.push(m);
  });
  const body = F(sumAst(parts.map(tidy2)));
  if (isZero2(r))
    return `${body} + …`;
  const lead = r.equals(ONE3) ? x : `${x}^(${r})`;
  return `${lead}*(${body} + …)`;
};
function seriesSolution2({ p = 0, q = 0, about = 0, order = 8, x = "x" }) {
  const c = qOf(about);
  const read = (e) => {
    const rf = rationalFunction(tidy2(A2(e)), x);
    if (!rf)
      refuse5("no-series", "series solutions here need p and q to be rational functions with rational coefficients");
    const g = gcd6(rf.num, rf.den);
    return { num: shiftPoly(divmod(rf.num, g).quo, c), den: shiftPoly(divmod(rf.den, g).quo, c) };
  };
  const pr = read(p);
  const qr = read(q);
  const pole = (r) => {
    let k = 0;
    let d = r.den;
    while (isZero2(d[0])) {
      d = d.slice(1);
      k++;
    }
    return { k, den: d };
  };
  const pp = pole(pr);
  const qp = pole(qr);
  const out = { about: c, notes: [], solutions: [] };
  const shiftedX = isZero2(c) ? x : `(${x} - ${c})`;
  out.radius = nearestRoot([pp.den, qp.den]);
  const W = [pp.den, qp.den].map(inverseRootBound).reduce((u, v) => u.compareTo(v) > 0 ? u : v);
  out.provenRadius = isZero2(W) ? Infinity : ONE3.divide(W);
  const attach = (sol, r, delta, Pnum, Qnum) => {
    const data = { a: sol.coefficients, r, delta, N: order, P: { num: Pnum, den: pp.den }, Q: { num: Qnum, den: qp.den }, R: out.provenRadius };
    sol.remainder = (rho) => seriesTail(data, qOf(rho));
    sol.enclose = (at) => {
      const h = qOf(at).subtract(c);
      let partial = ZERO3;
      for (let k = sol.coefficients.length - 1;k >= 0; k--)
        partial = partial.multiply(h).add(sol.coefficients[k]);
      const bound = isZero2(h) ? ZERO3 : seriesTail(data, h.abs()).bound;
      return { at: qOf(at), partial, bound, low: partial.subtract(bound), high: partial.add(bound), exponent: sol.exponent };
    };
    return sol;
  };
  if (pp.k === 0 && qp.k === 0) {
    out.kind = "ordinary";
    const ps = seriesOf(pr.num, pr.den, order);
    const qs = seriesOf(qr.num, qr.den, order);
    for (const [a0, a1] of [[ONE3, ZERO3], [ZERO3, ONE3]]) {
      const a = [a0, a1];
      for (let n = 0;n + 2 <= order; n++) {
        let s = ZERO3;
        for (let k = 0;k <= n; k++)
          s = s.add(ps[k].multiply(Q(n - k + 1)).multiply(a[n - k + 1])).add(qs[k].multiply(a[n - k]));
        a.push(s.negate().divide(Q((n + 2) * (n + 1))));
      }
      out.solutions.push(attach({ exponent: ZERO3, coefficients: a, text: seriesText(a, shiftedX, ZERO3) }, ZERO3, ONE3.negate(), [ZERO3, ...pr.num], [ZERO3, ZERO3, ...qr.num]));
    }
    return out;
  }
  if (pp.k > 1 || qp.k > 2) {
    out.kind = "irregular singular";
    out.notes.push("the point is an irregular singular point: the Frobenius method does not apply");
    return out;
  }
  out.kind = "regular singular";
  const Pnum = pp.k === 1 ? pr.num : [ZERO3, ...pr.num];
  const Qnum = qp.k === 2 ? qr.num : qp.k === 1 ? [ZERO3, ...qr.num] : [ZERO3, ZERO3, ...qr.num];
  const Ps = seriesOf(Pnum, pp.den, order);
  const Qs = seriesOf(Qnum, qp.den, order);
  const ind = [Qs[0], Ps[0].subtract(ONE3), ONE3];
  out.indicial = `${polyText(ind, "r")} = 0`;
  const roots = characteristicRoots(ind);
  if (!roots || roots.some((r) => r.kind !== "real" || r.value === null)) {
    out.exponents = roots ? roots.map((r) => r.text) : null;
    out.notes.push("the exponents are not rational: the series have irrational or complex powers and are not built here");
    return out;
  }
  const rs = roots.flatMap((r) => Array.from({ length: r.multiplicity }, () => r.value)).sort((u, v) => v.compareTo(u));
  out.exponents = rs;
  const indAt = (r) => r.multiply(r.subtract(ONE3)).add(Ps[0].multiply(r)).add(Qs[0]);
  const build = (r) => {
    const a = [ONE3];
    for (let n = 1;n <= order; n++) {
      let s = ZERO3;
      for (let k = 1;k <= n; k++)
        s = s.add(Ps[k].multiply(r.add(Q(n - k))).add(Qs[k]).multiply(a[n - k]));
      const lead = indAt(r.add(Q(n)));
      if (isZero2(lead)) {
        if (!isZero2(s))
          return null;
        a.push(ZERO3);
      } else
        a.push(s.negate().divide(lead));
    }
    return a;
  };
  const deltaAt = (r) => r.multiply(TWO3).subtract(ONE3).add(Ps[0]);
  const first = build(rs[0]);
  out.solutions.push(attach({ exponent: rs[0], coefficients: first, text: seriesText(first, shiftedX, rs[0]) }, rs[0], deltaAt(rs[0]), Pnum, Qnum));
  const gap = rs[0].subtract(rs[1]);
  if (isZero2(gap))
    out.notes.push("the exponents are equal: the second solution is y₁·log x plus another series");
  else {
    const second = build(rs[1]);
    if (second)
      out.solutions.push(attach({ exponent: rs[1], coefficients: second, text: seriesText(second, shiftedX, rs[1]) }, rs[1], deltaAt(rs[1]), Pnum, Qnum));
    else
      out.notes.push(`the exponents differ by the whole number ${gap} and the smaller one needs a logarithm: the second solution is c·y₁·log x plus a series`);
  }
  return out;
}
var lnBig = (n) => {
  if (n < 0n)
    n = -n;
  if (n === 0n)
    return -Infinity;
  const bits = n.toString(2).length;
  const shift = Math.max(0, bits - 53);
  return Math.log(Number(n >> BigInt(shift))) + shift * Math.LN2;
};
var lnQ = (q) => lnBig(q.numerator) - lnBig(q.denominator);
var powQ = (q, n) => {
  let r = ONE3;
  let b = q;
  let e = n;
  while (e > 0) {
    if (e & 1)
      r = r.multiply(b);
    b = b.multiply(b);
    e >>= 1;
  }
  return r;
};
function roundUp(x, digits = 3) {
  if (isZero2(x))
    return ZERO3;
  const e = Math.floor(lnQ(x) / Math.LN10);
  const k = digits - 1 - e;
  const scale = k >= 0 ? new Rational(10n ** BigInt(k)) : new Rational(1n, 10n ** BigInt(-k));
  return new Rational(x.multiply(scale).ceil()).divide(scale);
}
function inverseRootBound(d) {
  let e = [...d];
  while (e.length > 1 && isZero2(e[e.length - 1]))
    e.pop();
  const m = e.length - 1;
  if (m < 1)
    return ZERO3;
  e.reverse();
  let steps = 0;
  while (steps < 6) {
    const size = e.reduce((s, v) => Math.max(s, v.numerator.toString(2).length + v.denominator.toString(2).length), 0);
    if (size > 6000)
      break;
    const flipped = e.map((v, k) => k % 2 ? v.negate() : v);
    const prod = mul3(e, flipped);
    e = Array.from({ length: m + 1 }, (_, k) => prod[2 * k] ?? ZERO3);
    const lead = e[m];
    e = e.map((v) => v.divide(lead));
    steps += 1;
  }
  const pow = 2 ** steps;
  const ratios = [];
  for (let k = 1;k <= m; k++)
    ratios.push(e[m - k].divide(e[m]).abs());
  let ln = -Infinity;
  ratios.forEach((q, i) => {
    if (!isZero2(q))
      ln = Math.max(ln, (Math.LN2 + lnQ(q) / (i + 1)) / pow);
  });
  if (ln === -Infinity)
    return ZERO3;
  let w = Math.exp(ln) * (1 + 0.000000001);
  for (let tries = 0;tries < 60; tries++) {
    const digits = 12 - Math.floor(Math.log10(w));
    const scale = digits >= 0 ? 10n ** BigInt(digits) : 1n;
    const W = digits >= 0 ? new Rational(BigInt(Math.ceil(w * Number(scale))), scale) : new Rational(BigInt(Math.ceil(w)));
    const ok = ratios.every((q, i) => isZero2(q) || powQ(W, pow * (i + 1)).compareTo(q.multiply(powQ(TWO3, i + 1))) >= 0);
    if (ok)
      return W;
    w *= 1 + 0.0000001;
  }
  refuse5("no-series", "could not prove a bound for the singular points of this equation");
}
var TAIL_FROM = 120;
function supBound(fn, s, R) {
  const { num: N, den } = fn;
  let m = den.length - 1;
  while (m > 0 && isZero2(den[m]))
    m--;
  const L = Math.max(TAIL_FROM, N.length + 1);
  fn.series ??= seriesOf(N, den, L - 1);
  let M = ZERO3;
  let sp = ONE3;
  for (let k = 1;k < L; k++) {
    sp = sp.multiply(s);
    if (isZero2(fn.series[k]))
      continue;
    const v = roundUp(fn.series[k].abs().multiply(sp), 6);
    if (v.compareTo(M) > 0)
      M = v;
  }
  if (m === 0)
    return M;
  const j0 = L - (N.length - 1);
  const ratio = s.divide(R);
  if (Q(j0 + m, j0 + 1).multiply(ratio).compareTo(ONE3) >= 0)
    return null;
  let binom = ONE3;
  for (let i = 1;i <= m - 1; i++)
    binom = binom.multiply(Q(j0 + i, i));
  let top = ZERO3;
  for (let k = N.length - 1;k >= 0; k--)
    top = top.multiply(s).add(N[k].abs());
  const tail = roundUp(top.multiply(binom).multiply(powQ(ratio, j0)).divide(den[0].abs()), 6);
  return tail.compareTo(M) > 0 ? tail : M;
}
function seriesTail({ a, r, delta, N, P: Pd, Q: Qd, R }, rho) {
  if (rho.compareTo(ZERO3) <= 0)
    refuse5("no-series", "the radius has to be positive");
  if (R !== Infinity && rho.compareTo(R) >= 0)
    refuse5("no-series", `a remainder is proven only inside the disc of radius ${Number(R.toNumber().toPrecision(6))}, short of the nearest singular point`);
  if (Q(N + 1).add(delta).compareTo(ZERO3) <= 0)
    refuse5("no-series", "take more terms: the remainder bound starts past the difference of the exponents");
  const absR = r.abs();
  const candidates = [];
  if (R === Infinity)
    for (let j = 1;j <= 6; j++)
      candidates.push(rho.multiply(powQ(TWO3, j)));
  else {
    for (let j = 1;j <= 7; j++) {
      const s = roundUp(rho.add(R.subtract(rho).multiply(Q(j, 8))), 4);
      if (s.compareTo(rho) > 0 && s.compareTo(R) < 0)
        candidates.push(s);
    }
  }
  let best = null;
  for (const s of candidates) {
    const MP = supBound(Pd, s, R);
    const MQ = supBound(Qd, s, R);
    if (!MP || !MQ)
      continue;
    const cAt = (j) => MP.multiply(absR.add(Q(j))).add(MQ);
    const t = rho.divide(s);
    let S = ZERO3;
    let sp = ONE3;
    for (let j = 0;j <= N; j++) {
      if (!isZero2(a[j]))
        S = S.add(cAt(j).multiply(a[j].abs()).multiply(sp));
      sp = sp.multiply(s);
    }
    S = roundUp(S, 15);
    const target = ONE3.add(t).divide(TWO3);
    let n = N + 1;
    let tn = roundUp(powQ(t, n), 15);
    let acc = ZERO3;
    let B = null;
    for (let step = 0;step < 400; step++) {
      const lead = Q(n).multiply(Q(n).add(delta));
      const eps = cAt(n).divide(lead);
      const ratio = ONE3.add(eps).multiply(t);
      if (ratio.compareTo(target) <= 0) {
        B = acc.add(S.multiply(tn).divide(lead.multiply(ONE3.subtract(ratio))));
        break;
      }
      acc = roundUp(acc.add(S.multiply(tn).divide(lead)), 15);
      S = roundUp(S.multiply(ONE3.add(eps)), 15);
      tn = roundUp(tn.multiply(t), 15);
      n += 1;
    }
    if (B && (!best || B.compareTo(best) < 0))
      best = B;
  }
  if (!best)
    refuse5("no-series", `no remainder could be proven out to radius ${rho}: take a smaller radius`);
  const bound = roundUp(best);
  return { radius: rho, terms: N + 1, bound, approx: bound.toNumber(), text: `for |x| ≤ ${rho} from the centre, the terms beyond degree ${N} add up to at most ${bound.toNumber().toExponential(2)}` };
}
function nearestRoot(polys) {
  let best = Infinity;
  for (const p of polys) {
    const n = p.length - 1;
    if (n < 1)
      continue;
    const cf = p.map((c) => c.toNumber());
    let zs = Array.from({ length: n }, (_, k) => [0.4 * Math.cos(2.1 * k + 0.3) + 0.5, 0.9 * Math.sin(2.1 * k + 0.3)]);
    const ev = ([re, im]) => {
      let a = [0, 0];
      for (let k = n;k >= 0; k--)
        a = [a[0] * re - a[1] * im + cf[k], a[0] * im + a[1] * re];
      return a;
    };
    for (let it = 0;it < 200; it++) {
      zs = zs.map((z, i) => {
        let den = [cf[n], 0];
        zs.forEach((w, j) => {
          if (j === i)
            return;
          const d = [z[0] - w[0], z[1] - w[1]];
          den = [den[0] * d[0] - den[1] * d[1], den[0] * d[1] + den[1] * d[0]];
        });
        const f = ev(z);
        const m = den[0] * den[0] + den[1] * den[1] || 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001;
        return [z[0] - (f[0] * den[0] + f[1] * den[1]) / m, z[1] - (f[1] * den[0] - f[0] * den[1]) / m];
      });
    }
    for (const z of zs)
      best = Math.min(best, Math.hypot(z[0], z[1]));
  }
  return best;
}

export { Curve2, curve2, Metric2, metric2, Surface2, surface3, firstOrder2, exactEquation2, linearODE2, laplace2, inverseLaplace2, laplaceSolve2, linearSystem2, PlanarSystem2, planarSystem2, seriesSolution2 };

//# debugId=F04F4EB1D616D56764756E2164756E21
//# sourceMappingURL=chunk-4saseq3h.js.map
