import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  tidy2,
  vanishesIdentically
} from "./chunk-e064wt9f.js";
import {
  ZERO3,
  ONE3,
  TWO3,
  isZero2,
  trim,
  scale,
  evaluate3,
  num2,
  v2,
  op2,
  call2,
  freeVariables2,
  constantRational,
  format2,
  compileFloat3,
  derivative2,
  deg,
  isZeroPoly,
  mul3,
  divmod,
  monic,
  gcd6,
  rationalFunction
} from "./chunk-jd3f32ev.js";

// ../shelf/analytic/src/antiderivative.js
var add = (a, b) => op2("+", a, b);
var sub = (a, b) => op2("-", a, b);
var mul = (a, b) => op2("*", a, b);
var div = (a, b) => op2("/", a, b);
var pw = (a, b) => op2("^", a, b);
var Q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
var has = (ast, name) => freeVariables2(ast).has(name);
var subst = (ast, map) => {
  if (ast.type === "var")
    return map[ast.name] ?? ast;
  if (ast.args)
    return { ...ast, args: ast.args.map((a) => subst(a, map)) };
  return ast;
};
var replaceTree = (ast, key, by) => {
  if (format2(ast) === key)
    return by;
  if (ast.args)
    return { ...ast, args: ast.args.map((a) => replaceTree(a, key, by)) };
  return ast;
};
function sumAst(list) {
  let out = null;
  for (const t of list) {
    const c = constantRational(t);
    if (c !== null && isZero2(c))
      continue;
    const negative = t.type === "op" && t.op === "neg";
    const lead = t.type === "op" && t.op === "*" && t.args[0].type === "num" && t.args[0].value.numerator < 0n;
    if (out === null)
      out = t;
    else if (negative)
      out = sub(out, t.args[0]);
    else if (lead)
      out = sub(out, t.args[0].value.equals(Q(-1)) ? t.args[1] : mul(num2(t.args[0].value.negate()), t.args[1]));
    else
      out = add(out, t);
  }
  return out ?? num2(0);
}
var polyAst = (p, x) => {
  let out = null;
  for (let k = p.length - 1;k >= 0; k--) {
    if (isZero2(p[k]))
      continue;
    const m = k === 0 ? num2(p[k]) : mul(num2(p[k]), k === 1 ? x : pw(x, num2(k)));
    out = out ? add(out, m) : m;
  }
  return out ?? num2(0);
};
var isqrtBig = (n) => {
  if (n < 0n)
    return null;
  if (n < 2n)
    return n;
  let r = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (r * r > n)
    r--;
  while ((r + 1n) * (r + 1n) <= n)
    r++;
  return r * r === n ? r : null;
};
function rationalSqrt(c) {
  if (c.numerator < 0n)
    return null;
  const a = isqrtBig(c.numerator);
  const b = isqrtBig(c.denominator);
  return a === null || b === null ? null : new Rational(a, b);
}
function divisors(n) {
  if (n < 0n)
    n = -n;
  const out = [];
  if (n > 10n ** 12n)
    return null;
  const lim = Number(n);
  for (let i = 1;i * i <= lim; i++) {
    if (lim % i === 0) {
      out.push(BigInt(i));
      if (i * i !== lim)
        out.push(BigInt(lim / i));
    }
  }
  return out;
}
function rationalRoots(p) {
  let rest = trim(p.slice());
  const roots = [];
  const bump = (r) => {
    const hit = roots.find((x) => x.root.equals(r));
    if (hit)
      hit.multiplicity++;
    else
      roots.push({ root: r, multiplicity: 1 });
  };
  while (deg(rest) >= 1 && isZero2(rest[0])) {
    bump(ZERO3);
    rest = rest.slice(1);
  }
  for (let guard = 0;guard < 64 && deg(rest) >= 1; guard++) {
    let lcm = 1n;
    const g = (a, b) => {
      while (b)
        [a, b] = [b, a % b];
      return a < 0n ? -a : a;
    };
    for (const c of rest)
      lcm = lcm * c.denominator / g(lcm, c.denominator);
    const ints = rest.map((c) => c.numerator * lcm / c.denominator);
    const ps = divisors(ints[0]);
    const qs = divisors(ints[ints.length - 1]);
    if (!ps || !qs)
      break;
    let found = null;
    outer:
      for (const a of ps)
        for (const b of qs)
          for (const s of [1n, -1n]) {
            const r = new Rational(s * a, b);
            if (isZero2(evaluate3(rest, r))) {
              found = r;
              break outer;
            }
          }
    if (found === null)
      break;
    bump(found);
    rest = divmod(rest, [found.negate(), ONE3]).quo;
  }
  return { roots, rest };
}
function solveLinear2(M, b) {
  const n = b.length;
  const A = M.map((row, i) => [...row, b[i]]);
  for (let c = 0;c < n; c++) {
    let piv = -1;
    for (let r = c;r < n; r++)
      if (!isZero2(A[r][c])) {
        piv = r;
        break;
      }
    if (piv < 0)
      return null;
    [A[c], A[piv]] = [A[piv], A[c]];
    const inv = A[c][c].reciprocal();
    A[c] = A[c].map((x) => x.multiply(inv));
    for (let r = 0;r < n; r++) {
      if (r === c || isZero2(A[r][c]))
        continue;
      const f = A[r][c];
      A[r] = A[r].map((x, j) => x.subtract(f.multiply(A[c][j])));
    }
  }
  return A.map((row) => row[n]);
}
function partialFractions2(N, D) {
  const lead = D[D.length - 1];
  D = scale(D, lead.reciprocal());
  N = scale(N, lead.reciprocal());
  const g = gcd6(N, D);
  if (deg(g) >= 1) {
    N = divmod(N, g).quo;
    D = monic(divmod(D, g).quo);
    N = scale(N, ONE3);
  }
  const { quo, rem } = divmod(N, D);
  const { roots, rest } = rationalRoots(D);
  const quads = [];
  const r = monic(rest);
  if (deg(r) === 2)
    quads.push({ p: r[1], q: r[0] });
  else if (deg(r) === 4 && isZero2(r[1]) && isZero2(r[3])) {
    const { roots: zr, rest: zrest } = rationalRoots([r[0], r[2], ONE3]);
    if (deg(zrest) >= 1)
      return null;
    for (const z of zr)
      for (let i = 0;i < z.multiplicity; i++)
        quads.push({ p: ZERO3, q: z.root.negate() });
    if (quads.length === 2 && quads[0].q.equals(quads[1].q))
      return null;
  } else if (deg(r) >= 1)
    return null;
  const unknowns = [];
  for (const { root, multiplicity } of roots)
    for (let k = 1;k <= multiplicity; k++)
      unknowns.push({ kind: "linear", root, power: k });
  for (const qd of quads)
    unknowns.push({ kind: "alpha", qd }, { kind: "beta", qd });
  const n = deg(D);
  if (unknowns.length !== n)
    return null;
  const columns = unknowns.map((u) => {
    if (u.kind === "linear") {
      let den = [ONE3];
      for (let i = 0;i < u.power; i++)
        den = mul3(den, [u.root.negate(), ONE3]);
      return divmod(D, den).quo;
    }
    const base = divmod(D, [u.qd.q, u.qd.p, ONE3]).quo;
    return u.kind === "alpha" ? mul3(base, [ZERO3, ONE3]) : base;
  });
  const M = Array.from({ length: n }, (_, i) => columns.map((c) => c[i] ?? ZERO3));
  const b = Array.from({ length: n }, (_, i) => rem[i] ?? ZERO3);
  const sol = n ? solveLinear2(M, b) : [];
  if (!sol)
    return null;
  const linear = [];
  const quadratic = quads.map((qd) => ({ ...qd, alpha: ZERO3, beta: ZERO3 }));
  unknowns.forEach((u, i) => {
    if (u.kind === "linear")
      linear.push({ root: u.root, power: u.power, coeff: sol[i] });
    else
      quadratic[quads.indexOf(u.qd)][u.kind] = sol[i];
  });
  return { poly: quo, linear: linear.filter((t) => !isZero2(t.coeff)), quadratic: quadratic.filter((t) => !isZero2(t.alpha) || !isZero2(t.beta)) };
}
function integrateRational(ast, name) {
  const rf = rationalFunction(ast, name);
  if (!rf || deg(rf.den) < 1)
    return null;
  const pf = partialFractions2(rf.num, rf.den);
  if (!pf)
    return null;
  const x = v2(name);
  const parts = [];
  if (!isZeroPoly(pf.poly))
    parts.push(polyAst(pf.poly.map((c, k) => c.divide(Q(k + 1))).reduce((acc, c) => [...acc, c], [ZERO3]), x));
  for (const t of pf.linear) {
    const u = isZero2(t.root) ? x : sub(x, num2(t.root));
    if (t.power === 1)
      parts.push(mul(num2(t.coeff), call2("log", call2("abs", u))));
    else
      parts.push(div(num2(t.coeff.divide(Q(1 - t.power))), pw(u, num2(t.power - 1))));
  }
  for (const t of pf.quadratic) {
    const quad = add(add(pw(x, num2(2)), mul(num2(t.p), x)), num2(t.q));
    if (!isZero2(t.alpha))
      parts.push(mul(num2(t.alpha.divide(TWO3)), call2("log", call2("abs", quad))));
    const k = t.beta.subtract(t.alpha.multiply(t.p).divide(TWO3));
    if (isZero2(k))
      continue;
    const c = t.q.subtract(t.p.multiply(t.p).divide(Q(4)));
    const shifted = isZero2(t.p) ? x : add(x, num2(t.p.divide(TWO3)));
    if (c.numerator > 0n) {
      const r = rationalSqrt(c);
      const root = r ? num2(r) : call2("sqrt", num2(c));
      parts.push(mul(div(num2(k), root), call2("atan", div(shifted, root))));
    } else {
      const m = c.negate();
      const r = rationalSqrt(m);
      const root = r ? num2(r) : call2("sqrt", num2(m));
      parts.push(mul(div(num2(k), mul(num2(2), root)), call2("log", call2("abs", div(sub(shifted, root), add(shifted, root))))));
    }
  }
  return parts.length ? parts.reduce(add) : num2(0);
}
function linearIn(ast, name) {
  const rf = rationalFunction(ast, name);
  if (!rf || deg(rf.den) !== 0 || deg(rf.num) !== 1)
    return null;
  return { a: rf.num[1].divide(rf.den[0]), b: rf.num[0].divide(rf.den[0]) };
}
function expTrigTerm(ast, name) {
  let c = ONE3;
  let k = 0;
  let a = ZERO3;
  let w = null;
  let trig = null;
  const eat = (t, sign) => {
    const cr = constantRational(t);
    if (cr !== null) {
      c = sign > 0 ? c.multiply(cr) : c.divide(cr);
      return !isZero2(cr);
    }
    if (t.type === "op" && t.op === "neg") {
      c = c.negate();
      return eat(t.args[0], sign);
    }
    if (t.type === "op" && t.op === "*")
      return eat(t.args[0], sign) && eat(t.args[1], sign);
    if (t.type === "op" && t.op === "/")
      return eat(t.args[0], sign) && eat(t.args[1], -sign);
    if (t.type === "var" && t.name === name) {
      k += sign;
      return true;
    }
    if (t.type === "op" && t.op === "^") {
      const e = constantRational(t.args[1]);
      if (e !== null && e.denominator === 1n && t.args[0].type === "var" && t.args[0].name === name) {
        k += sign * Number(e.numerator);
        return true;
      }
      if (e !== null && e.denominator === 1n && t.args[0].type === "call" && t.args[0].name === "exp") {
        const lin = linearIn(t.args[0].args[0], name);
        if (!lin || !isZero2(lin.b))
          return false;
        a = a.add(lin.a.multiply(e).multiply(Q(sign)));
        return true;
      }
      return false;
    }
    if (t.type === "call" && t.name === "exp") {
      const lin = linearIn(t.args[0], name);
      if (!lin || !isZero2(lin.b))
        return false;
      a = a.add(lin.a.multiply(Q(sign)));
      return true;
    }
    if (t.type === "call" && (t.name === "sin" || t.name === "cos") && sign > 0 && trig === null) {
      const lin = linearIn(t.args[0], name);
      if (!lin || !isZero2(lin.b))
        return false;
      trig = t.name;
      w = lin.a;
      return true;
    }
    return false;
  };
  if (!eat(ast, 1) || k < 0)
    return null;
  if (trig && w.numerator < 0n) {
    w = w.negate();
    if (trig === "sin")
      c = c.negate();
  }
  return { c, k, a, w: w ?? ZERO3, trig };
}
function expTrigAst({ k, a, w, trig }, name) {
  const x = v2(name);
  let t = null;
  const put = (f) => t = t ? mul(t, f) : f;
  if (k > 0)
    put(k === 1 ? x : pw(x, num2(k)));
  if (!isZero2(a))
    put(call2("exp", a.equals(ONE3) ? x : mul(num2(a), x)));
  if (trig)
    put(call2(trig, w.equals(ONE3) ? x : mul(num2(w), x)));
  return t ?? num2(1);
}
function expTrigDerivativeMatrix(K, a, w) {
  const two = !isZero2(w);
  const size = (K + 1) * (two ? 2 : 1);
  const M = Array.from({ length: size }, () => new Array(size).fill(ZERO3));
  const idx = (j, s) => two ? 2 * j + s : j;
  for (let j = 0;j <= K; j++) {
    for (const s of two ? [0, 1] : [0]) {
      const col = idx(j, s);
      if (j > 0)
        M[idx(j - 1, s)][col] = M[idx(j - 1, s)][col].add(Q(j));
      M[idx(j, s)][col] = M[idx(j, s)][col].add(a);
      if (two) {
        if (s === 0)
          M[idx(j, 1)][col] = M[idx(j, 1)][col].add(w.negate());
        else
          M[idx(j, 0)][col] = M[idx(j, 0)][col].add(w);
      }
    }
  }
  return M;
}
function integrateExpTrig(ast, name) {
  const t = expTrigTerm(ast, name);
  if (!t || isZero2(t.a) && !t.trig)
    return null;
  const two = !isZero2(t.w);
  const M = expTrigDerivativeMatrix(t.k, t.a, t.w);
  const b = new Array(M.length).fill(ZERO3);
  b[two ? 2 * t.k + (t.trig === "sin" ? 1 : 0) : t.k] = t.c;
  const sol = solveLinear2(M, b);
  if (!sol)
    return null;
  let out = null;
  sol.forEach((coef, i) => {
    if (isZero2(coef))
      return;
    const j = two ? Math.floor(i / 2) : i;
    const trig = two ? i % 2 ? "sin" : "cos" : null;
    const term = mul(num2(coef), expTrigAst({ k: j, a: t.a, w: t.w, trig }, name));
    out = out ? add(out, term) : term;
  });
  return out ?? num2(0);
}
var TABLE = {
  exp: (u) => call2("exp", u),
  sin: (u) => op2("neg", call2("cos", u)),
  cos: (u) => call2("sin", u),
  tan: (u) => op2("neg", call2("log", call2("abs", call2("cos", u)))),
  sinh: (u) => call2("cosh", u),
  cosh: (u) => call2("sinh", u),
  log: (u) => sub(mul(u, call2("log", u)), u),
  ln: (u) => sub(mul(u, call2("log", u)), u),
  atan: (u) => sub(mul(u, call2("atan", u)), mul(num2(Q(1, 2)), call2("log", add(num2(1), pw(u, num2(2))))))
};
function terms(ast) {
  if (ast.type === "op" && ast.op === "+")
    return [...terms(ast.args[0]), ...terms(ast.args[1])];
  if (ast.type === "op" && ast.op === "-")
    return [...terms(ast.args[0]), ...terms(ast.args[1]).map((t) => op2("neg", t))];
  if (ast.type === "op" && ast.op === "neg")
    return terms(ast.args[0]).map((t) => op2("neg", t));
  if (ast.type === "op" && ast.op === "/" && constantRational(ast.args[1]) !== null)
    return terms(ast.args[0]).map((t) => div(t, ast.args[1]));
  return [ast];
}
function splitConstant(ast, name) {
  if (!has(ast, name))
    return [ast, num2(1)];
  if (ast.type === "op" && ast.op === "neg") {
    const [c, r] = splitConstant(ast.args[0], name);
    return [op2("neg", c), r];
  }
  if (ast.type === "op" && ast.op === "*") {
    const [c1, r1] = splitConstant(ast.args[0], name);
    const [c2, r2] = splitConstant(ast.args[1], name);
    return [mul(c1, c2), mul(r1, r2)];
  }
  if (ast.type === "op" && ast.op === "/") {
    const [c1, r1] = splitConstant(ast.args[0], name);
    const [c2, r2] = splitConstant(ast.args[1], name);
    return [div(c1, c2), div(r1, r2)];
  }
  return [num2(1), ast];
}
function one(term, name, depth) {
  const x = v2(name);
  if (!has(term, name))
    return mul(term, x);
  const [c, body0] = splitConstant(term, name);
  const body = tidy2(body0);
  const scale = (r) => r === null ? null : terms(r).map((t) => mul(c, t)).reduce(add);
  if (!has(body, name))
    return mul(mul(c, body), x);
  if (body.type === "var")
    return scale(div(pw(x, num2(2)), num2(2)));
  if (body.type === "op" && body.op === "^" && body.args[0].type === "var" && !has(body.args[1], name)) {
    const e = constantRational(body.args[1]);
    if (e !== null && e.equals(Q(-1)))
      return scale(call2("log", call2("abs", x)));
    const e1 = tidy2(add(body.args[1], num2(1)));
    return scale(div(pw(x, e1), e1));
  }
  const rational = integrateRational(body, name);
  if (rational)
    return scale(rational);
  const et = integrateExpTrig(body, name);
  if (et)
    return scale(et);
  if (body.type === "call" && body.args.length === 1 && TABLE[body.name]) {
    const lin = linearIn(body.args[0], name);
    if (lin)
      return scale(div(TABLE[body.name](body.args[0]), num2(lin.a)));
  }
  if (body.type === "op" && body.op === "^" && !has(body.args[1], name)) {
    const lin = linearIn(body.args[0], name);
    const e = constantRational(body.args[1]);
    if (lin && e !== null) {
      if (e.equals(Q(-1)))
        return scale(div(call2("log", call2("abs", body.args[0])), num2(lin.a)));
      return scale(div(pw(body.args[0], num2(e.add(ONE3))), num2(lin.a.multiply(e.add(ONE3)))));
    }
  }
  if (body.type === "op" && body.op === "^" && constantRational(body.args[1])?.equals(TWO3) && body.args[0].type === "call" && (body.args[0].name === "sin" || body.args[0].name === "cos")) {
    const u = body.args[0].args[0];
    const lin = linearIn(u, name);
    if (lin) {
      const s2 = div(call2("sin", mul(num2(2), u)), num2(lin.a.multiply(Q(4))));
      return scale(body.args[0].name === "sin" ? sub(div(x, num2(2)), s2) : add(div(x, num2(2)), s2));
    }
  }
  if (body.type === "call" && body.name === "sqrt") {
    const lin = linearIn(body.args[0], name);
    if (lin)
      return scale(div(pw(body.args[0], num2(Q(3, 2))), num2(lin.a.multiply(Q(3, 2)))));
  }
  if (depth < 2) {
    const candidates = new Map;
    const collect = (t) => {
      if (t.type === "call") {
        candidates.set(format2(t), t);
        for (const a of t.args)
          if (a.type !== "var" && has(a, name))
            candidates.set(format2(a), a);
      }
      if (t.type === "op" && t.op === "^" && t.args[0].type !== "var" && has(t.args[0], name))
        candidates.set(format2(t.args[0]), t.args[0]);
      if (t.type === "op" && t.op === "/" && t.args[1].type !== "var" && has(t.args[1], name))
        candidates.set(format2(t.args[1]), t.args[1]);
      if (t.args)
        t.args.forEach(collect);
    };
    collect(body);
    for (const [key, g] of candidates) {
      const dg = tidy2(derivative2(g, name));
      if (vanishesIdentically(dg))
        continue;
      const quotient = tidy2(div(body, dg));
      const inU = replaceTree(quotient, key, v2("u_"));
      if (has(inU, name))
        continue;
      const inner = go(inU, "u_", depth + 1);
      if (inner)
        return scale(subst(inner, { u_: g }));
    }
  }
  return null;
}
function go(ast, name, depth) {
  const parts = terms(tidy2(ast));
  let out = null;
  for (const t of parts) {
    const r = one(t, name, depth);
    if (r === null)
      return null;
    out = out ? add(out, r) : r;
  }
  return out;
}
function antiderivative2(ast, name = "x") {
  const f = tidy2(ast);
  if (vanishesIdentically(f))
    return { tree: num2(0), trust: "proven" };
  let F;
  try {
    F = go(f, name, 0);
  } catch {
    return null;
  }
  if (F === null)
    return null;
  F = sumAst(terms(F).map((t) => tidy2(t)));
  const diff = sub(derivative2(F, name), f);
  if (vanishesIdentically(diff))
    return { tree: F, trust: "proven" };
  try {
    const d = compileFloat3(diff);
    const others = [...freeVariables2(diff)].filter((n) => n !== name);
    let seen = 0;
    for (const x0 of [0.37, 1.13, 2.71, -0.53, -1.9, 4.2, 0.08, 7.3]) {
      const env = { [name]: x0 };
      others.forEach((n, i) => env[n] = 0.61 + 0.37 * i);
      const val = d(env);
      if (!Number.isFinite(val))
        continue;
      const size = Math.abs(compileFloat3(f)(env)) + 1;
      if (Math.abs(val) > 0.00000001 * size)
        return null;
      seen++;
    }
    return seen >= 4 ? { tree: F, trust: "checked" } : null;
  } catch {
    return null;
  }
}

export { sumAst, rationalSqrt, rationalRoots, solveLinear2, partialFractions2, expTrigTerm, expTrigAst, expTrigDerivativeMatrix, terms, antiderivative2 };

//# debugId=FDC1224B913BBF4364756E2164756E21
//# sourceMappingURL=chunk-zbx4p0p8.js.map
