import {
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  solveLinear2
} from "./chunk-zbx4p0p8.js";
import {
  refuse5,
  ZERO3,
  ONE3,
  TWO3,
  toQ3,
  Iv,
  add3,
  sub3,
  scale,
  evaluate3,
  derivative,
  toRational2,
  toAst3,
  freeVariables2,
  constantRational,
  format2,
  compileFloat3,
  simplify3,
  derivative2,
  encloseAst2,
  deg,
  mul3,
  zeros4,
  extrema2,
  quad1,
  fn2,
  solve3,
  bitsForDigits2
} from "./chunk-jd3f32ev.js";

// ../shelf/analytic/src/methods.js
var Q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
var qOf = (x) => x instanceof Rational ? x : typeof x === "string" ? toRational2(x) : typeof x === "number" && !Number.isInteger(x) ? exactOf2(x) : toQ3(x);
var out = (iv) => iv.toRationalInterval();
var absIv = (iv) => iv.lo.numerator >= 0n ? iv : iv.hi.numerator <= 0n ? iv.neg() : new Iv(ZERO3, iv.mag);
var midNumber = (iv) => Iv.from(iv).mid.toNumber();
var startOf = (v) => typeof v === "number" ? v : toQ3(v).toNumber();
var view = new DataView(new ArrayBuffer(8));
function exactOf2(x) {
  if (!Number.isFinite(x))
    refuse5("not-finite", "only finite doubles have a rational value");
  if (x === 0)
    return ZERO3;
  view.setFloat64(0, x);
  const hi = view.getUint32(0);
  const lo = view.getUint32(4);
  const sign = hi >>> 31 ? -1n : 1n;
  const e = hi >>> 20 & 2047;
  let m = BigInt(hi & 1048575) << 32n | BigInt(lo);
  let exp;
  if (e === 0)
    exp = -1074;
  else {
    m |= 1n << 52n;
    exp = e - 1075;
  }
  return exp >= 0 ? new Rational(sign * m * (1n << BigInt(exp))) : new Rational(sign * m, 1n << BigInt(-exp));
}
function nearestDouble2(q) {
  const guess = q.toNumber();
  if (!Number.isFinite(guess))
    return guess;
  let best = guess;
  let bestErr = exactOf2(guess).subtract(q).abs();
  for (const cand of [nextUp(guess), nextDown(guess)]) {
    const err = exactOf2(cand).subtract(q).abs();
    const c = err.compareTo(bestErr);
    if (c < 0 || c === 0 && evenMantissa(cand)) {
      best = cand;
      bestErr = err;
    }
  }
  return best;
}
var evenMantissa = (x) => {
  view.setFloat64(0, x);
  return (view.getUint32(4) & 1) === 0;
};
function nextUp(x) {
  if (x === 0)
    return Number.MIN_VALUE;
  view.setFloat64(0, x);
  let bits = view.getBigUint64(0);
  bits += x > 0 ? 1n : -1n;
  view.setBigUint64(0, bits);
  return view.getFloat64(0);
}
function nextDown(x) {
  return -nextUp(-x);
}
function floatParts2(x, intended) {
  const exact = exactOf2(x);
  view.setFloat64(0, x);
  const raw = view.getBigUint64(0);
  const e = Number(raw >> 52n & 0x7ffn);
  const frac = raw & (1n << 52n) - 1n;
  const up = nextUp(Math.abs(x));
  const res = {
    value: x,
    sign: x < 0 || Object.is(x, -0) ? -1 : 1,
    exponent: e === 0 ? -1022 : e - 1023,
    mantissa: new Rational((e === 0 ? 0n : 1n << 52n) + frac, 1n << 52n),
    bits: raw.toString(2).padStart(64, "0").replace(/^(.)(.{11})(.{52})$/, "$1 $2 $3"),
    exact,
    ulp: exactOf2(up).subtract(exactOf2(Math.abs(x))),
    next: nextUp(x),
    previous: nextDown(x),
    subnormal: e === 0 && x !== 0
  };
  if (intended !== undefined) {
    const want = typeof intended === "string" ? toRational2(intended) : toQ3(intended);
    res.intended = want;
    res.error = exact.subtract(want);
    res.relativeError = want.numerator === 0n ? null : res.error.divide(want).abs();
  }
  return res;
}
function floatOp2(op, a, b) {
  const [A, B] = [exactOf2(a), exactOf2(b)];
  let result;
  let exact;
  switch (op) {
    case "+":
      [result, exact] = [a + b, A.add(B)];
      break;
    case "-":
      [result, exact] = [a - b, A.subtract(B)];
      break;
    case "*":
      [result, exact] = [a * b, A.multiply(B)];
      break;
    case "/":
      if (b === 0)
        refuse5("division-by-zero", "division by zero");
      [result, exact] = [a / b, A.divide(B)];
      break;
    default:
      refuse5("bad-operation", "the operation is +, -, * or /");
  }
  const error = exactOf2(result).subtract(exact);
  return { result, exact, error, relativeError: exact.numerator === 0n ? null : error.divide(exact).abs(), exactlyRepresentable: error.numerator === 0n };
}
function roundoff2(expression, inputs = {}, opts = {}) {
  const ast = toAst3(expression);
  const bits = opts.bits ?? 256;
  const env = {};
  const fenv = {};
  for (const [k, val] of Object.entries(inputs)) {
    const x = typeof val === "number" ? val : nearestDouble2(qOf(val));
    fenv[k] = x;
    env[k] = Iv.point(exactOf2(x));
  }
  for (const name of freeVariables2(ast))
    if (!(name in env) && name !== "pi" && name !== "e")
      refuse5("unbound", `${name} has no value`);
  const steps = [];
  const seen = new Set;
  const walk = (node) => {
    if (node.args)
      node.args.forEach(walk);
    if (node.type === "num" || node.type === "var")
      return;
    const text = format2(node);
    if (seen.has(text))
      return;
    seen.add(text);
    const fl = compileFloat3(node)(fenv);
    let exact = null;
    let rel = null;
    try {
      exact = encloseAst2(node, env, bits);
      if (Number.isFinite(fl)) {
        const err = absIv(Iv.point(exactOf2(fl)).sub(exact));
        const size = exact.mig;
        rel = size.numerator === 0n ? null : err.hi.divide(size).toNumber();
      }
    } catch {}
    steps.push({ expression: text, float: fl, exact: exact && out(exact.roundOut(80)), relativeError: rel });
  };
  walk(ast);
  const last = steps.at(-1) ?? { float: compileFloat3(ast)(fenv), exact: out(encloseAst2(ast, env, bits)), relativeError: 0 };
  const errorIv = last.exact && Number.isFinite(last.float) ? Iv.point(exactOf2(last.float)).sub(Iv.from(last.exact)) : null;
  return {
    float: last.float,
    exact: last.exact,
    error: errorIv && out(errorIv),
    relativeError: last.relativeError,
    digitsLost: last.relativeError ? Math.max(0, Math.round((Math.log10(last.relativeError) + 15.95) * 10) / 10) : 0,
    steps
  };
}
function prepare(f, opts) {
  const variable = opts.variable ?? "x";
  const ast = toAst3(f);
  return { ast, variable, F: compileFloat3(ast), dAst: simplify3(derivative2(ast, variable)) };
}
function certifiedRoot(ast, variable, lo, hi, near, digits) {
  try {
    const zs = zeros4(ast, [toRational2(lo.toFixed(12)), toRational2(hi.toFixed(12))], { variable, tolerance: 10 ** -Math.min(digits, 30) }).exact();
    let best = null;
    for (const z of zs) {
      if (z.kind && z.kind !== "zero" && z.kind !== "root" && z.unique === false)
        continue;
      const mid = (z.lo.toNumber() + z.hi.toNumber()) / 2;
      if (best === null || Math.abs(mid - near) < Math.abs(best.mid - near))
        best = { mid, iv: new RationalInterval(z.lo, z.hi) };
    }
    return best && best.iv;
  } catch {
    return null;
  }
}
function rootInBracket(ast, variable, a, b, digits) {
  const lo = exactOf2(a);
  const hi = exactOf2(b);
  try {
    const span = hi.subtract(lo);
    const pad = span.numerator === 0n ? new Rational(1n, 1n << 60n).multiply(lo.abs().add(new Rational(1n))) : span;
    const zs = zeros4(ast, [lo.subtract(pad), hi.add(pad)], { variable, tolerance: 10 ** -Math.min(digits, 30) }).exact();
    const mid = (a + b) / 2;
    let best = null;
    for (const z of zs) {
      if (z.kind && z.kind !== "zero" && z.kind !== "root" && z.unique === false)
        continue;
      if (z.hi.compareTo(lo) < 0 || z.lo.compareTo(hi) > 0)
        continue;
      const m = (z.lo.toNumber() + z.hi.toNumber()) / 2;
      if (best === null || Math.abs(m - mid) < Math.abs(best.m - mid))
        best = { m, iv: new RationalInterval(z.lo, z.hi) };
    }
    return best && best.iv;
  } catch {
    return null;
  }
}
function rootNear(ast, variable, rows, opts) {
  const xs = rows.map((r) => r.x).filter(Number.isFinite);
  const last = xs.at(-1);
  const tail = xs.slice(-4);
  const spread = Math.max(...tail) - Math.min(...tail);
  const pad = Math.max(0.000001, 0.001 * Math.abs(last), 2 * spread);
  return certifiedRoot(ast, variable, last - pad, last + pad, last, opts.digits ?? 25);
}
var trueError = (x, root) => {
  if (!root || !Number.isFinite(x))
    return null;
  const e = absIv(Iv.point(exactOf2(x)).sub(Iv.from(root)));
  return e.hi.toNumber();
};
function observedOrder(errors) {
  const es = errors.filter((e) => e !== null && e > 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001);
  const out2 = [];
  for (let i = 2;i < es.length; i++) {
    const p = Math.log(es[i] / es[i - 1]) / Math.log(es[i - 1] / es[i - 2]);
    if (Number.isFinite(p))
      out2.push(p);
  }
  const usable = out2.filter((_, i) => es[i + 2] > 0.0000000000001 * Math.max(1, Math.abs(es[0])));
  return usable.length ? usable.at(-1) : out2.length ? out2.at(-1) : null;
}
function finishRoots(name, rows, root, extra = {}) {
  const errors = rows.map((r) => r.error);
  return { method: name, iterations: rows, root, estimate: rows.at(-1).x, order: observedOrder(errors), ...extra };
}
function bisection2(f, [a, b], opts = {}) {
  const { ast, variable, F } = prepare(f, opts);
  let lo = startOf(a);
  let hi = startOf(b);
  let flo = F({ [variable]: lo });
  if (!(flo * F({ [variable]: hi }) < 0))
    refuse5("no-bracket", "bisection needs f(a) and f(b) of opposite signs");
  const rows = [];
  const steps = opts.steps ?? 20;
  let hit = null;
  for (let n = 0;n < steps; n++) {
    const x = lo + (hi - lo) / 2;
    const fx = F({ [variable]: x });
    rows.push({ n, a: lo, b: hi, x, fx, bound: (hi - lo) / 2, error: null });
    if (fx === 0) {
      hit = x;
      break;
    }
    if (flo * fx < 0)
      hi = x;
    else
      [lo, flo] = [x, fx];
  }
  const [ra, rb] = hit === null ? [lo, hi] : [hit, hit];
  const root = rootInBracket(ast, variable, ra, rb, opts.digits ?? 25);
  for (const r of rows)
    r.error = trueError(r.x, root);
  return finishRoots("bisection", rows, root);
}
function newton2(f, x0, opts = {}) {
  if (opts.exact)
    return exactNewton(f, x0, opts);
  const { ast, variable, F, dAst } = prepare(f, opts);
  const dF = compileFloat3(dAst);
  const rows = [];
  let x = startOf(x0);
  const steps = opts.steps ?? 10;
  for (let n = 0;n <= steps; n++) {
    const fx = F({ [variable]: x });
    const dfx = dF({ [variable]: x });
    rows.push({ n, x, fx, dfx });
    if (fx === 0 || !Number.isFinite(fx) || dfx === 0)
      break;
    const next = x - fx / dfx;
    if (next === x || rows.length >= 2 && next === rows.at(-2).x)
      break;
    x = next;
  }
  const root = rootNear(ast, variable, rows, opts);
  for (const r of rows)
    r.error = trueError(r.x, root);
  return finishRoots("newton", rows, root, { derivative: format2(dAst) });
}
function exactNewton(f, x0, opts) {
  const { ast, variable, dAst } = prepare(f, opts);
  const at = (tree, x) => constantRational(tree, { [variable]: x });
  let x = qOf(x0);
  if (at(ast, x) === null || at(dAst, x) === null)
    refuse5("not-rational", "exact Newton needs f built from + − × ÷ and integer powers, so that f(x) and f′(x) are exact fractions");
  const rows = [];
  const steps = opts.steps ?? 6;
  for (let n = 0;n <= steps; n++) {
    const fx = at(ast, x);
    const dfx = at(dAst, x);
    if (fx === null || dfx === null)
      refuse5("undefined", `f or f′ is undefined at ${x}`);
    rows.push({ n, x, fx, dfx, denominatorDigits: x.denominator.toString().length });
    if (fx.numerator === 0n || dfx.numerator === 0n || n === steps)
      break;
    x = x.subtract(fx.divide(dfx));
  }
  const floats = newton2(f, startOf(x0), { ...opts, exact: false, steps: rows.length - 1 }).iterations.map((r) => r.x);
  const last = rows.at(-1).x.toNumber();
  const root = rows.at(-1).fx.numerator === 0n ? new RationalInterval(rows.at(-1).x, rows.at(-1).x) : certifiedRoot(ast, variable, last - 0.000001 - 0.001 * Math.abs(last), last + 0.000001 + 0.001 * Math.abs(last), last, opts.digits ?? 40);
  for (const r of rows)
    r.error = root ? absIv(Iv.point(r.x).sub(Iv.from(root))).hi.toNumber() : null;
  return { ...finishRoots("newton", rows, root, { derivative: format2(dAst), exact: true, floats }), estimate: rows.at(-1).x };
}
function gradientDescent2(f, start, opts = {}) {
  const ast = toAst3(f);
  const vars = opts.variables ?? [...freeVariables2(ast)].sort();
  if (start.length !== vars.length)
    refuse5("bad-argument", `the start has ${start.length} coordinates for the variables ${vars.join(", ")}`);
  const method = opts.method ?? "fixed";
  if (!["fixed", "backtracking", "exact"].includes(method))
    refuse5("bad-argument", "method is fixed, backtracking or exact");
  const grads = vars.map((v) => simplify3(derivative2(ast, v)));
  const x0 = start.map(qOf);
  const env = (x) => Object.fromEntries(vars.map((v, i) => [v, x[i]]));
  const exactRun = constantRational(ast, env(x0)) !== null && grads.every((g) => constantRational(g, env(x0)) !== null);
  let H = null;
  if (method === "exact") {
    H = grads.map((g) => vars.map((v) => constantRational(simplify3(derivative2(g, v)))));
    if (!exactRun || H.flat().some((h) => h === null))
      refuse5("not-quadratic", "the exact line search needs a quadratic f with rational coefficients");
  }
  const steps = opts.steps ?? 10;
  const rows = [];
  if (exactRun) {
    const F = (x) => constantRational(ast, env(x));
    const G = (x) => grads.map((g) => constantRational(g, env(x)));
    const dot = (a, b) => a.reduce((s, ai, i) => s.add(ai.multiply(b[i])), ZERO3);
    const move = (x, t, g) => x.map((xi, i) => xi.subtract(t.multiply(g[i])));
    const c = qOf(opts.armijo ?? "1/2");
    let x = x0;
    for (let n = 0;n <= steps; n++) {
      const fx = F(x);
      const g = G(x);
      if (fx === null || g.some((gi) => gi === null))
        refuse5("undefined", `f or its gradient is undefined at (${x.join(", ")})`);
      const gg = dot(g, g);
      const row = { n, x, fx, gradient: g, step: null };
      rows.push(row);
      if (n === steps || gg.numerator === 0n)
        break;
      let t;
      if (method === "fixed")
        t = qOf(opts.step ?? "1/10");
      else if (method === "exact") {
        const Hg = H.map((r) => dot(r, g));
        const curve = dot(g, Hg);
        if (curve.numerator <= 0n)
          refuse5("not-convex", "the exact line search needs gᵀHg > 0: f is not convex along the gradient");
        t = gg.divide(curve);
      } else {
        t = qOf(opts.step ?? "1");
        for (let k = 0;; k++) {
          const fy = F(move(x, t, g));
          if (fy !== null && fy.compareTo(fx.subtract(c.multiply(t).multiply(gg))) <= 0)
            break;
          if (k > 200)
            refuse5("no-step", "backtracking found no step satisfying the Armijo condition");
          t = t.divide(TWO3);
        }
      }
      row.step = t;
      x = move(x, t, g);
    }
  } else {
    const F = compileFloat3(ast);
    const G = grads.map(compileFloat3);
    const fenv = (x) => Object.fromEntries(vars.map((v, i) => [v, x[i]]));
    const c = qOf(opts.armijo ?? "1/2").toNumber();
    let x = x0.map((q) => q.toNumber());
    for (let n = 0;n <= steps; n++) {
      const fx = F(fenv(x));
      const g = G.map((gi) => gi(fenv(x)));
      const gg = g.reduce((s, gi) => s + gi * gi, 0);
      const row = { n, x, fx, gradient: g, step: null };
      rows.push(row);
      if (n === steps || gg === 0 || !Number.isFinite(fx))
        break;
      let t = method === "fixed" ? qOf(opts.step ?? "1/10").toNumber() : qOf(opts.step ?? "1").toNumber();
      if (method === "backtracking")
        for (let k = 0;k < 60 && !(F(fenv(x.map((xi, i) => xi - t * g[i]))) <= fx - c * t * gg); k++)
          t /= 2;
      row.step = t;
      x = x.map((xi, i) => xi - t * g[i]);
    }
  }
  const last = rows.at(-1);
  return { simulated: true, method, variables: vars, iterations: rows, final: last.x, value: last.fx, exact: exactRun };
}
function secant2(f, x0, x1, opts = {}) {
  const { ast, variable, F } = prepare(f, opts);
  let [a, b] = [startOf(x0), startOf(x1)];
  let [fa, fb] = [F({ [variable]: a }), F({ [variable]: b })];
  const rows = [{ n: 0, x: a, fx: fa }, { n: 1, x: b, fx: fb }];
  const steps = opts.steps ?? 12;
  for (let n = 2;n <= steps; n++) {
    if (fb === fa || fb === 0)
      break;
    const c = b - fb * (b - a) / (fb - fa);
    if (!Number.isFinite(c))
      break;
    [a, fa, b] = [b, fb, c];
    fb = F({ [variable]: b });
    rows.push({ n, x: b, fx: fb });
    if (b === a)
      break;
  }
  const root = rootNear(ast, variable, rows, opts);
  for (const r of rows)
    r.error = trueError(r.x, root);
  return finishRoots("secant", rows, root);
}
function fixedPoint2(g, x0, opts = {}) {
  const variable = opts.variable ?? "x";
  const gAst = toAst3(g);
  const G = compileFloat3(gAst);
  const rows = [];
  let x = startOf(x0);
  const steps = opts.steps ?? 25;
  for (let n = 0;n <= steps; n++) {
    rows.push({ n, x });
    const next = G({ [variable]: x });
    if (!Number.isFinite(next) || next === x)
      break;
    x = next;
  }
  const hAst = { type: "op", op: "-", args: [gAst, { type: "var", name: variable }] };
  const root = rootNear(hAst, variable, rows, opts);
  for (const r of rows)
    r.error = trueError(r.x, root);
  let multiplier = null;
  if (root) {
    try {
      multiplier = out(encloseAst2(simplify3(derivative2(gAst, variable)), { [variable]: Iv.from(root) }, 128).roundOut(80));
    } catch {
      multiplier = null;
    }
  }
  const errs = rows.map((r) => r.error).filter((e) => e !== null && e > 0.00000000000001);
  return { ...finishRoots("fixed point", rows, root), multiplier, ratio: errs.length >= 2 ? errs.at(-1) / errs.at(-2) : null };
}
var polyText = (p, x = "x") => {
  const parts = [];
  for (let k = p.length - 1;k >= 0; k--) {
    const c = p[k];
    if (c.numerator === 0n)
      continue;
    const a = c.numerator < 0n ? c.negate() : c;
    const mono = k === 0 ? `${a}` : `${a.equals(ONE3) ? "" : `${a}*`}${x}${k > 1 ? `^${k}` : ""}`;
    parts.push(`${c.numerator < 0n ? parts.length ? "- " : "-" : parts.length ? "+ " : ""}${mono}`);
  }
  return parts.join(" ") || "0";
};
function interpolate2(source, opts = {}) {
  let xs;
  let ys;
  let ast = null;
  const variable = opts.variable ?? "x";
  if (Array.isArray(source)) {
    xs = source.map((p) => qOf(p[0]));
    ys = source.map((p) => qOf(p[1]));
  } else {
    ast = toAst3(source);
    xs = (opts.nodes ?? refuse5("bad-nodes", "pass { nodes } with a formula")).map(qOf);
    ys = xs.map((x) => {
      const iv = encloseAst2(ast, { [variable]: Iv.point(x) }, 160);
      return iv.isPoint ? iv.lo : roundQ(iv.mid, 120);
    });
  }
  const n = xs.length;
  if (new Set(xs.map(String)).size !== n)
    refuse5("bad-nodes", "the nodes must be distinct");
  const table = [ys.slice()];
  for (let k = 1;k < n; k++) {
    const prev = table[k - 1];
    table.push(Array.from({ length: n - k }, (_, i) => prev[i + 1].subtract(prev[i]).divide(xs[i + k].subtract(xs[i]))));
  }
  const cs = table.map((row) => row[0]);
  let poly = [ZERO3];
  let basis = [ONE3];
  for (let k = 0;k < n; k++) {
    poly = add3(poly, scale(basis, cs[k]));
    basis = mul3(basis, [xs[k].negate(), ONE3]);
  }
  const nodal = basis;
  const factor = (x) => x.numerator === 0n ? variable : x.numerator < 0n ? `(${variable} + ${x.negate()})` : `(${variable} - ${x})`;
  const newtonText = cs.map((c, k) => [`${c}`, ...xs.slice(0, k).map(factor)].join("*")).join(" + ").replaceAll("+ -", "- ");
  const lagrangeText = ys.map((y, i) => `${y}*${xs.map((x, j) => j === i ? "" : `${factor(x)}/(${xs[i].subtract(x)})`).filter(Boolean).join("*")}`).join(" + ");
  const res = {
    nodes: xs,
    values: ys,
    degree: deg(poly) < 0 ? 0 : deg(poly),
    dividedDifferences: table,
    newton: newtonText,
    lagrange: lagrangeText,
    coefficients: poly,
    polynomial: polyText(poly, variable),
    at(x) {
      return evaluate3(poly, qOf(x));
    }
  };
  if (ast) {
    const errAst = toAst3(`(${format2(ast)}) - (${newtonText})`);
    res.error = (x) => out(encloseAst2(errAst, { [variable]: Iv.point(qOf(x)) }, 160).roundOut(80));
    res.maxError = ([a, b], o = {}) => {
      const sup = supAbs(errAst, variable, qOf(a), qOf(b), o.tolerance ?? 0.01);
      const value = { high: sup.upper };
      let textbook = null;
      try {
        let d = ast;
        for (let k = 0;k < n; k++) {
          d = simplify3(derivative2(d, variable));
          if (format2(d).length > 3000)
            throw new RangeError("the derivative is too large to bound");
        }
        const M = Iv.from(fn2(d, { variable, params: {} }).range([qOf(a), qOf(b)], { digits: 4 }).exact()).mag;
        const W = Iv.from(fn2(polyText(nodal, variable), { variable, params: {} }).range([qOf(a), qOf(b)], { digits: 6 }).exact()).mag;
        let fact = ONE3;
        for (let k = 2;k <= n; k++)
          fact = fact.multiply(Q(k));
        textbook = M.multiply(W).divide(fact);
      } catch {
        textbook = null;
      }
      const short = (qv) => qv === null ? null : new Iv(ZERO3, qv).roundOut(40).hi;
      return { value: short(value.high), attained: sup.lower, at: sup.at, textbook: short(textbook) };
    };
  }
  return res;
}
function supAbs(ast, variable, a, b, relTol = 0.01, bits = 64) {
  const dAst = simplify3(derivative2(ast, variable));
  const bound = (lo, hi) => {
    const X = new Iv(lo, hi);
    const m = X.mid;
    const gm = encloseAst2(ast, { [variable]: Iv.point(m) }, bits);
    let enc;
    try {
      const slope = encloseAst2(dAst, { [variable]: X }, bits);
      enc = gm.add(slope.mul(X.sub(Iv.point(m)))).roundOut(bits);
    } catch {
      enc = encloseAst2(ast, { [variable]: X }, bits);
    }
    return { lo, hi, upper: enc.mag, lower: gm.mig, m };
  };
  let boxes = [];
  const n0 = 16;
  const w = b.subtract(a).divide(Q(n0));
  for (let i = 0;i < n0; i++)
    boxes.push(bound(a.add(w.multiply(Q(i))), a.add(w.multiply(Q(i + 1)))));
  let best = { lower: ZERO3, at: a };
  for (let round = 0;round < 40; round++) {
    for (const bx of boxes)
      if (bx.lower.compareTo(best.lower) > 0)
        best = { lower: bx.lower, at: bx.m };
    boxes = boxes.filter((bx) => bx.upper.compareTo(best.lower) >= 0);
    const upper = boxes.reduce((u, bx) => bx.upper.compareTo(u) > 0 ? bx.upper : u, best.lower);
    if (upper.toNumber() <= best.lower.toNumber() * (1 + relTol) + 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001 || boxes.length > 4000)
      return { lower: best.lower, upper, at: best.at };
    const next = [];
    for (const bx of boxes) {
      const mid = bx.lo.add(bx.hi).divide(TWO3);
      next.push(bound(bx.lo, mid), bound(mid, bx.hi));
    }
    boxes = next;
  }
  const upper = boxes.reduce((u, bx) => bx.upper.compareTo(u) > 0 ? bx.upper : u, best.lower);
  return { lower: best.lower, upper, at: best.at };
}
var roundQ = (q, bits) => {
  const s = 1n << BigInt(bits);
  const n = (q.numerator * s * 2n + q.denominator) / (q.denominator * 2n);
  return new Rational(n, s);
};
function equallySpaced2(a, b, n) {
  const [A, B] = [qOf(a), qOf(b)];
  return Array.from({ length: n }, (_, i) => A.add(B.subtract(A).multiply(Q(i, n - 1))));
}
function chebyshevNodes2(a, b, n, bits = 16) {
  const [A, B] = [qOf(a), qOf(b)];
  const half = B.subtract(A).divide(TWO3);
  const mid = A.add(B).divide(TWO3);
  return Array.from({ length: n }, (_, i) => {
    const c = encloseAst2(toAst3(`cos(${2 * i + 1}*pi/${2 * n})`), {}, 96);
    return mid.add(half.multiply(roundQ(c.mid, bits)));
  }).reverse();
}
function spline2(points) {
  const xs = points.map((p) => qOf(p[0]));
  const ys = points.map((p) => qOf(p[1]));
  const n = xs.length - 1;
  if (n < 2)
    refuse5("bad-nodes", "a spline needs at least three points");
  const h = Array.from({ length: n }, (_, i) => xs[i + 1].subtract(xs[i]));
  if (h.some((v) => v.numerator <= 0n))
    refuse5("bad-nodes", "the x values must increase");
  const size = n - 1;
  const A = Array.from({ length: size }, () => new Array(size).fill(ZERO3));
  const rhs = [];
  for (let i = 1;i < n; i++) {
    if (i > 1)
      A[i - 1][i - 2] = h[i - 1];
    A[i - 1][i - 1] = h[i - 1].add(h[i]).multiply(TWO3);
    if (i < n - 1)
      A[i - 1][i] = h[i];
    rhs.push(ys[i + 1].subtract(ys[i]).divide(h[i]).subtract(ys[i].subtract(ys[i - 1]).divide(h[i - 1])).multiply(Q(6)));
  }
  const inner = solveLinear2(A, rhs);
  const M = [ZERO3, ...inner, ZERO3];
  const pieces = [];
  for (let i = 0;i < n; i++) {
    const c0 = ys[i];
    const c1 = ys[i + 1].subtract(ys[i]).divide(h[i]).subtract(h[i].multiply(M[i].multiply(TWO3).add(M[i + 1])).divide(Q(6)));
    const c2 = M[i].divide(TWO3);
    const c3 = M[i + 1].subtract(M[i]).divide(h[i].multiply(Q(6)));
    const coefficients = [c0, c1, c2, c3];
    pieces.push({ from: xs[i], to: xs[i + 1], coefficients, polynomial: polyText(coefficients, xs[i].numerator === 0n ? "x" : `(x - ${xs[i]})`) });
  }
  return {
    pieces,
    moments: M,
    at(x) {
      const X = qOf(x);
      const p = pieces.find((pc) => X.compareTo(pc.from) >= 0 && X.compareTo(pc.to) <= 0) ?? refuse5("outside-domain", "x is outside the spline");
      return evaluate3(p.coefficients, X.subtract(p.from));
    }
  };
}
function leastSquares3(points, degree = 1) {
  const xs = points.map((p) => qOf(p[0]));
  const ys = points.map((p) => qOf(p[1]));
  const m = degree + 1;
  if (xs.length < m)
    refuse5("bad-nodes", "more points than coefficients are needed");
  const pow = xs.map((x) => {
    const row = [ONE3];
    for (let k = 1;k <= 2 * degree; k++)
      row.push(row[k - 1].multiply(x));
    return row;
  });
  const A = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => pow.reduce((s, row) => s.add(row[i + j]), ZERO3)));
  const b = Array.from({ length: m }, (_, i) => pow.reduce((s, row, k) => s.add(row[i].multiply(ys[k])), ZERO3));
  const coefficients = solveLinear2(A, b) ?? refuse5("singular", "the normal equations are singular: the x values do not determine the polynomial");
  const residual = xs.reduce((s, x, k) => {
    const d = evaluate3(coefficients, x).subtract(ys[k]);
    return s.add(d.multiply(d));
  }, ZERO3);
  return { coefficients, polynomial: polyText(coefficients), residual, at: (x) => evaluate3(coefficients, qOf(x)) };
}
function differences2(f, x, opts = {}) {
  const variable = opts.variable ?? "x";
  const kind = opts.kind ?? "central";
  const ast = toAst3(f);
  const F = (t) => compileFloat3(ast)({ [variable]: t });
  const x0 = typeof x === "number" ? x : nearestDouble2(qOf(x));
  const X = Iv.point(exactOf2(x0));
  const d1 = simplify3(derivative2(ast, variable));
  const d2 = simplify3(derivative2(d1, variable));
  const d3 = simplify3(derivative2(d2, variable));
  const target = kind === "second" ? d2 : d1;
  const exact = encloseAst2(target, { [variable]: X }, 200);
  const lead = { forward: [d2, 0.5, 1], backward: [d2, -0.5, 1], central: [d3, 1 / 6, 2], second: [simplify3(derivative2(d3, variable)), 1 / 12, 2] }[kind] ?? refuse5("bad-kind", "kind is forward, backward, central or second");
  const leadValue = midNumber(encloseAst2(lead[0], { [variable]: X }, 128));
  const hs = opts.steps ?? Array.from({ length: 12 }, (_, i) => 10 ** -(i + 1));
  const f0 = F(x0);
  const rows = hs.map((h) => {
    let value;
    if (kind === "forward")
      value = (F(x0 + h) - f0) / h;
    else if (kind === "backward")
      value = (f0 - F(x0 - h)) / h;
    else if (kind === "central")
      value = (F(x0 + h) - F(x0 - h)) / (2 * h);
    else
      value = (F(x0 + h) - 2 * f0 + F(x0 - h)) / (h * h);
    const error = Number.isFinite(value) ? absIv(Iv.point(exactOf2(value)).sub(exact)).hi.toNumber() : null;
    return { h, value, error, truncation: Math.abs(leadValue * lead[1]) * h ** lead[2] };
  });
  const best = rows.reduce((bst, r) => r.error !== null && (bst === null || r.error < bst.error) ? r : bst, null);
  return { kind, at: x0, exact: out(exact.roundOut(80)), order: lead[2], rows, best };
}
function richardson2(f, x, opts = {}) {
  const variable = opts.variable ?? "x";
  const ast = toAst3(f);
  const F = compileFloat3(ast);
  const x0 = typeof x === "number" ? x : nearestDouble2(qOf(x));
  const levels = opts.levels ?? 5;
  let h = opts.h ?? 0.5;
  const exact = encloseAst2(simplify3(derivative2(ast, variable)), { [variable]: Iv.point(exactOf2(x0)) }, 200);
  const table = [];
  for (let i = 0;i < levels; i++) {
    const row = [(F({ [variable]: x0 + h }) - F({ [variable]: x0 - h })) / (2 * h)];
    for (let k = 1;k <= i; k++)
      row.push(row[k - 1] + (row[k - 1] - table[i - 1][k - 1]) / (4 ** k - 1));
    table.push(row);
    h /= 2;
  }
  const errors = table.map((row) => row.map((v) => absIv(Iv.point(exactOf2(v)).sub(exact)).hi.toNumber()));
  return { table, errors, exact: out(exact.roundOut(80)) };
}
function certifiedIntegral(ast, variable, a, b, digits = 20) {
  const bits = bitsForDigits2(digits) + 32;
  return quad1(ast, variable, {}, a, b, { tol: new Rational(1n, 10n ** BigInt(digits)), bits }).iv;
}
function supDerivative(ast, variable, k, a, b) {
  try {
    let d = ast;
    for (let i = 0;i < k; i++)
      d = simplify3(derivative2(d, variable));
    return Iv.from(fn2(d, { variable, params: {} }).range([a, b], { digits: 4 }).exact()).mag;
  } catch {
    return null;
  }
}
var RULES = {
  midpoint: { points: [Q(1, 2)], weights: [ONE3], p: 2, k: 2, c: Q(1, 24) },
  trapezoid: { points: [ZERO3, ONE3], weights: [Q(1, 2), Q(1, 2)], p: 2, k: 2, c: Q(1, 12) },
  simpson: { points: [ZERO3, Q(1, 2), ONE3], weights: [Q(1, 6), Q(4, 6), Q(1, 6)], p: 4, k: 4, c: Q(1, 2880) }
};
function quadratureRule2(f, [a, b], opts = {}) {
  const variable = opts.variable ?? "x";
  const ast = toAst3(f);
  const rule = RULES[opts.rule ?? "trapezoid"] ?? refuse5("bad-rule", "rule is midpoint, trapezoid or simpson");
  const n = opts.n ?? 4;
  const [A, B] = [qOf(a), qOf(b)];
  const h = B.subtract(A).divide(Q(n));
  const bits = 200;
  let s = Iv.point(ZERO3);
  for (let i = 0;i < n; i++) {
    const left = A.add(h.multiply(Q(i)));
    rule.points.forEach((p, j) => {
      s = s.add(encloseAst2(ast, { [variable]: Iv.point(left.add(h.multiply(p))) }, bits).scale(rule.weights[j].multiply(h)));
    });
    s = s.roundOut(bits);
  }
  const exact = certifiedIntegral(ast, variable, A, B, opts.digits ?? 20);
  const M = supDerivative(ast, variable, rule.k, A, B);
  let hp = ONE3;
  for (let i = 0;i < rule.p; i++)
    hp = hp.multiply(h);
  return {
    rule: opts.rule ?? "trapezoid",
    panels: n,
    h,
    value: out(s.roundOut(100)),
    exact: out(exact),
    error: out(s.sub(exact).roundOut(100)),
    bound: M === null ? null : rule.c.multiply(B.subtract(A)).multiply(hp).multiply(M),
    order: rule.p
  };
}
function rangeOn(ast, variable, a, b, ends, bits) {
  const tol = new Rational(1n, 1n << 40n);
  const at = (x) => {
    const q = constantRational(ast, { [variable]: x });
    return q !== null ? Iv.point(q) : encloseAst2(ast, { [variable]: Iv.point(x) }, bits);
  };
  const one = (sign) => {
    const lowOf = (iv) => sign > 0 ? iv.lo : iv.hi.negate();
    const highOf = (iv) => sign > 0 ? iv.hi : iv.lo.negate();
    let seenLo = ends.map(lowOf).reduce((m, q) => q.compareTo(m) < 0 ? q : m);
    let seenHi = ends.map(highOf).reduce((m, q) => q.compareTo(m) < 0 ? q : m);
    let cells = [[a, b]];
    let floor = null;
    for (let round = 0;round < 60; round++) {
      const next = [];
      floor = null;
      for (const [l, r] of cells) {
        let iv;
        try {
          iv = encloseAst2(ast, { [variable]: new Iv(l, r) }, bits);
        } catch {
          iv = null;
        }
        if (iv === null) {
          if (r.subtract(l).compareTo(b.subtract(a).multiply(new Rational(1n, 1n << 50n))) < 0)
            refuse5("unbounded", `f could not be bounded near ${variable} = ${l.toNumber()}: a Darboux sum needs a bounded f`);
          const m = l.add(r).divide(TWO3);
          next.push([l, m], [m, r]);
          continue;
        }
        const low = lowOf(iv);
        const mid = l.add(r).divide(TWO3);
        const fm = at(mid);
        if (highOf(fm).compareTo(seenHi) < 0)
          [seenLo, seenHi] = [lowOf(fm), highOf(fm)];
        if (low.compareTo(seenHi) >= 0)
          continue;
        if (floor === null || low.compareTo(floor) < 0)
          floor = low;
        next.push([l, mid], [mid, r]);
      }
      if (!next.length || floor === null)
        return [seenLo.compareTo(seenHi) < 0 ? seenLo : seenHi, seenHi];
      if (seenHi.subtract(floor).compareTo(tol) <= 0 && next.length)
        return [floor, seenHi];
      if (next.length > 4096)
        return [floor, seenHi];
      cells = next;
    }
    return [floor, seenHi];
  };
  const [iLo, iHi] = one(1);
  const [sLo, sHi] = one(-1);
  return [new Iv(iLo, iHi), new Iv(sHi.negate(), sLo.negate())];
}
function darboux2(f, partition, opts = {}) {
  const variable = opts.variable ?? "x";
  const ast = toAst3(f);
  const dAst = simplify3(derivative2(ast, variable));
  const bits = 120;
  let points;
  if (Array.isArray(partition))
    points = partition.map(qOf);
  else if (partition && partition.interval) {
    const [A, B] = partition.interval.map(qOf);
    const n = partition.n ?? 4;
    points = Array.from({ length: n + 1 }, (_, i) => A.add(B.subtract(A).multiply(Q(i, n))));
  } else
    refuse5("bad-partition", "the partition is a list of points or { interval: [a, b], n }");
  if (points.length < 2)
    refuse5("bad-partition", "a partition needs at least two points");
  for (let i = 1;i < points.length; i++)
    if (points[i].compareTo(points[i - 1]) <= 0)
      refuse5("bad-partition", "partition points must increase");
  const value = (x) => {
    const q = constantRational(ast, { [variable]: x });
    return q !== null ? Iv.point(q) : encloseAst2(ast, { [variable]: Iv.point(x) }, bits);
  };
  const minIv = (ivs) => new Iv(ivs.reduce((m, v) => v.lo.compareTo(m) < 0 ? v.lo : m, ivs[0].lo), ivs.reduce((m, v) => v.hi.compareTo(m) < 0 ? v.hi : m, ivs[0].hi));
  const maxIv = (ivs) => new Iv(ivs.reduce((m, v) => v.lo.compareTo(m) > 0 ? v.lo : m, ivs[0].lo), ivs.reduce((m, v) => v.hi.compareTo(m) > 0 ? v.hi : m, ivs[0].hi));
  let lower = Iv.point(ZERO3);
  let upper = Iv.point(ZERO3);
  const pieces = [];
  for (let i = 1;i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const h = b.subtract(a);
    const [fa, fb] = [value(a), value(b)];
    let slope = null;
    let smooth = true;
    try {
      const d = encloseAst2(dAst, { [variable]: new Iv(a, b) }, bits);
      if (d.lo.numerator >= 0n)
        slope = "increasing";
      else if (d.hi.numerator <= 0n)
        slope = "decreasing";
    } catch {
      slope = null;
      smooth = false;
    }
    let inf;
    let sup;
    if (slope === "increasing")
      [inf, sup] = [fa, fb];
    else if (slope === "decreasing")
      [inf, sup] = [fb, fa];
    else if (!smooth) {
      [inf, sup] = rangeOn(ast, variable, a, b, [fa, fb], bits);
    } else {
      const candidates = [fa, fb];
      for (const c of extrema2(ast, [a, b], { variable }).exact())
        candidates.push(encloseAst2(ast, { [variable]: new Iv(c.lo, c.hi) }, bits));
      [inf, sup] = [minIv(candidates), maxIv(candidates)];
    }
    lower = lower.add(inf.scale(h));
    upper = upper.add(sup.scale(h));
    const show = (iv) => iv.isPoint ? iv.lo : out(iv);
    pieces.push({ from: a, to: b, monotone: slope, inf: show(inf), sup: show(sup) });
  }
  const exact = lower.isPoint && upper.isPoint;
  return {
    lower: exact ? lower.lo : out(lower.roundOut(bits)),
    upper: exact ? upper.lo : out(upper.roundOut(bits)),
    exact,
    pieces,
    integral: out(certifiedIntegral(ast, variable, points[0], points.at(-1), opts.digits ?? 20))
  };
}
function romberg2(f, [a, b], opts = {}) {
  const variable = opts.variable ?? "x";
  const ast = toAst3(f);
  const F = (t) => compileFloat3(ast)({ [variable]: t });
  const [A, B] = [qOf(a), qOf(b)];
  const [fa, fb] = [A.toNumber(), B.toNumber()];
  const levels = opts.levels ?? 5;
  const table = [];
  let h = fb - fa;
  let T = h / 2 * (F(fa) + F(fb));
  for (let i = 0;i < levels; i++) {
    if (i > 0) {
      let s = 0;
      const n = 2 ** (i - 1);
      for (let k = 0;k < n; k++)
        s += F(fa + (k + 0.5) * h);
      T = T / 2 + h / 2 * s;
      h /= 2;
    }
    const row = [T];
    for (let k = 1;k <= i; k++)
      row.push(row[k - 1] + (row[k - 1] - table[i - 1][k - 1]) / (4 ** k - 1));
    table.push(row);
  }
  const exact = certifiedIntegral(ast, variable, A, B, opts.digits ?? 20);
  const errors = table.map((row) => row.map((v) => absIv(Iv.point(exactOf2(v)).sub(exact)).hi.toNumber()));
  return { table, errors, exact: out(exact) };
}
function legendre2(n) {
  let p0 = [ONE3];
  let p1 = [ZERO3, ONE3];
  if (n === 0)
    return p0;
  for (let k = 1;k < n; k++) {
    const next = scale(sub3(scale(mul3([ZERO3, ONE3], p1), Q(2 * k + 1)), scale(p0, Q(k))), Q(1, k + 1));
    [p0, p1] = [p1, next];
  }
  return p1;
}
function gaussLegendre2(n, opts = {}) {
  if (!Number.isInteger(n) || n < 1 || n > 24)
    refuse5("bad-order", "n is a whole number from 1 to 24");
  const digits = opts.digits ?? 25;
  const p = legendre2(n);
  const text = polyText(p, "x");
  const zs = zeros4(text, [-1, 1], { tolerance: 10 ** -Math.min(digits, 30) }).exact();
  if (zs.length !== n)
    refuse5("internal", "the Legendre roots were not all separated");
  const dp = derivative(p);
  const nodes = zs.map((z) => new RationalInterval(z.lo, z.hi));
  const weights = nodes.map((nd) => {
    const X = Iv.from(nd);
    let d = Iv.point(ZERO3);
    for (let k = dp.length - 1;k >= 0; k--)
      d = d.mul(X).add(Iv.point(dp[k]));
    return out(Iv.point(TWO3).div(Iv.point(ONE3).sub(X.mul(X)).mul(d.mul(d))).roundOut(100));
  });
  return { n, polynomial: text, nodes, weights };
}
function gaussRule2(f, [a, b], n = 3, opts = {}) {
  const variable = opts.variable ?? "x";
  const ast = toAst3(f);
  const [A, B] = [qOf(a), qOf(b)];
  const rule = gaussLegendre2(n, opts);
  const half = B.subtract(A).divide(TWO3);
  const mid = A.add(B).divide(TWO3);
  let s = Iv.point(ZERO3);
  rule.nodes.forEach((nd, i) => {
    const X = Iv.from(nd).scale(half).add(Iv.point(mid));
    s = s.add(encloseAst2(ast, { [variable]: X }, 200).mul(Iv.from(rule.weights[i])));
  });
  s = s.scale(half).roundOut(120);
  const exact = certifiedIntegral(ast, variable, A, B, opts.digits ?? 20);
  return { points: n, value: out(s), exact: out(exact), error: out(s.sub(exact).roundOut(100)), nodes: rule.nodes, weights: rule.weights };
}
var STEPPERS = {
  euler: { order: 1, step: (F, t, y, h) => y + h * F(t, y) },
  heun: {
    order: 2,
    step: (F, t, y, h) => {
      const k1 = F(t, y);
      return y + h / 2 * (k1 + F(t + h, y + h * k1));
    }
  },
  midpoint: { order: 2, step: (F, t, y, h) => y + h * F(t + h / 2, y + h / 2 * F(t, y)) },
  rk4: {
    order: 4,
    step: (F, t, y, h) => {
      const k1 = F(t, y);
      const k2 = F(t + h / 2, y + h / 2 * k1);
      const k3 = F(t + h / 2, y + h / 2 * k2);
      const k4 = F(t + h, y + h * k3);
      return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
    }
  }
};
function odeMethod2(f, opts) {
  const time = opts.time ?? "t";
  const name = opts.variable ?? "y";
  const ast = toAst3(f);
  const Fc = compileFloat3(ast);
  const F = (t, y) => Fc({ [time]: t, [name]: y });
  const method = opts.method ?? "euler";
  const t0 = qOf(opts.t0 ?? 0);
  const until = qOf(opts.until);
  const n = opts.steps ?? 10;
  const hq = until.subtract(t0).divide(Q(n));
  const h = hq.toNumber();
  const y0 = qOf(opts.y0);
  const sol = opts.reference ?? solve3({ f: format2(ast), vars: [name], time, y0, t0, until, order: opts.order ?? 10, tol: opts.tol ?? "1e-12" }).exact();
  if (!sol.complete)
    refuse5("no-enclosure", `the validated solution stopped early: ${sol.reason}`);
  const rows = [];
  let y = y0.toNumber();
  let prevSlope = null;
  const stepper = STEPPERS[method];
  if (!stepper && method !== "ab2")
    refuse5("bad-method", "method is euler, heun, midpoint, rk4 or ab2");
  for (let i = 0;i <= n; i++) {
    const tq = t0.add(hq.multiply(Q(i)));
    const t = tq.toNumber();
    const exact = sol.at(tq);
    const error = Number.isFinite(y) ? absIv(Iv.point(exactOf2(y)).sub(Iv.from(exact))).hi.toNumber() : null;
    rows.push({ n: i, t: tq, y, exact, error });
    if (i === n || !Number.isFinite(y))
      break;
    if (method === "ab2") {
      const slope = F(t, y);
      y = prevSlope === null ? STEPPERS.heun.step(F, t, y, h) : y + h / 2 * (3 * slope - prevSlope);
      prevSlope = slope;
    } else
      y = stepper.step(F, t, y, h);
  }
  return { method, order: method === "ab2" ? 2 : stepper.order, h: hq, steps: rows, finalError: rows.at(-1).error, reference: sol };
}
function stepSizeStudy2(f, opts) {
  const counts = opts.counts ?? [10, 20, 40, 80, 160];
  let reference = null;
  const rows = [];
  for (const steps of counts) {
    const r = odeMethod2(f, { ...opts, steps, reference: reference ?? undefined });
    reference = r.reference;
    const prev = rows.at(-1);
    const ratio = prev && r.finalError ? prev.error / r.finalError : null;
    rows.push({ steps, h: r.h, error: r.finalError, ratio, observedOrder: ratio && prev ? Math.log(ratio) / Math.log(steps / prev.steps) : null });
  }
  return { method: opts.method ?? "euler", rows };
}
function stability2(method = "euler") {
  const R = { euler: [ONE3, ONE3], heun: [ONE3, ONE3, Q(1, 2)], midpoint: [ONE3, ONE3, Q(1, 2)], rk4: [ONE3, ONE3, Q(1, 2), Q(1, 6), Q(1, 24)] }[method] ?? refuse5("bad-method", "method is euler, heun, midpoint or rk4");
  const text = polyText(R, "z");
  let left;
  if (method === "euler" || method === "heun" || method === "midpoint")
    left = new RationalInterval(Q(-2), Q(-2));
  else {
    const z = zeros4(`${text} - 1`, [-4, "-1/10"], { variable: "z", tolerance: 0.00000000000000000001 }).exact();
    left = new RationalInterval(z[0].lo, z[0].hi);
  }
  return {
    method,
    polynomial: `R(z) = ${text}`,
    interval: [left, new RationalInterval(ZERO3, ZERO3)],
    largestStep(lambda) {
      const L = qOf(lambda);
      if (L.numerator >= 0n)
        refuse5("bad-problem", "give a negative λ");
      return out(Iv.from(left).scale(L.reciprocal()));
    }
  };
}

export { exactOf2, nearestDouble2, floatParts2, floatOp2, roundoff2, bisection2, newton2, gradientDescent2, secant2, fixedPoint2, interpolate2, equallySpaced2, chebyshevNodes2, spline2, leastSquares3, differences2, richardson2, quadratureRule2, darboux2, romberg2, legendre2, gaussLegendre2, gaussRule2, odeMethod2, stepSizeStudy2, stability2 };

//# debugId=8152D3EEE04F145064756E2164756E21
//# sourceMappingURL=chunk-cgz8d1mx.js.map
