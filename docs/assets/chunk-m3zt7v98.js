import {
  interpolate3
} from "./chunk-cbv3bcfv.js";
import {
  trimQ,
  toIntPoly,
  NumberField2
} from "./chunk-f4s31n8j.js";
import {
  reduce,
  toPair,
  factor3,
  fromRational3,
  roots3,
  minimalPolynomial2,
  add4,
  mul4,
  equals2
} from "./chunk-r4mdgpy0.js";

// ../shelf/algebraic/src/fieldpoly.js
var MAX_ABSOLUTE_DEGREE = 48;
var trim = (p) => {
  let n = p.length;
  while (n > 0 && p[n - 1].isZero())
    n -= 1;
  return n === p.length ? p : p.slice(0, n);
};
var deg = (p) => trim(p).length - 1;
var lead = (p) => p[p.length - 1];
var monic = (p) => {
  p = trim(p);
  if (!p.length)
    return p;
  const inv = lead(p).inv();
  return p.map((c) => c.mul(inv));
};
function divmod(K, a, b) {
  a = trim(a).slice();
  b = trim(b);
  if (!b.length)
    throw new RangeError("division by the zero polynomial");
  const q = Array(Math.max(0, a.length - b.length + 1)).fill(K.zero);
  const inv = lead(b).inv();
  for (let i = a.length - b.length;i >= 0; i -= 1) {
    const f = a[i + b.length - 1].mul(inv);
    q[i] = f;
    if (f.isZero())
      continue;
    for (let j = 0;j < b.length; j += 1)
      a[i + j] = a[i + j].sub(f.mul(b[j]));
  }
  return [trim(q), trim(a.slice(0, b.length - 1))];
}
function gcd(K, a, b) {
  a = trim(a);
  b = trim(b);
  while (b.length)
    [a, b] = [b, divmod(K, a, b)[1]];
  return monic(a);
}
var derivative = (K, p) => trim(p.slice(1).map((c, i) => c.mul(K.of(BigInt(i + 1)))));
var evalAt = (K, p, x) => p.reduceRight((acc, c) => acc.mul(x).add(c), K.zero);
function shift(K, p, t) {
  const g = p.slice();
  const n = g.length - 1;
  for (let i = 0;i < n; i += 1)
    for (let j = n - 1;j >= i; j -= 1)
      g[j] = g[j].add(g[j + 1].mul(t));
  return g;
}
function lift(K, coeffs) {
  return trim(coeffs.map((c) => K.of(c)));
}
var intPoly = (rationals) => toIntPoly(trimQ(rationals.map((r) => toPair(r))));
function normPoly(K, g, s) {
  const D = K.n * deg(g);
  const sa = K.gen.mul(K.of(BigInt(s)));
  const pts = [];
  for (let i = 0;i <= D; i += 1) {
    const x0 = BigInt(i - (D >> 1));
    pts.push([x0, evalAt(K, g, K.of(x0).sub(sa)).norm()]);
  }
  return intPoly(interpolate3(pts));
}
function factorSquareFree(K, g) {
  if (deg(g) === 1)
    return { parts: [g], s: 0, norms: null };
  for (let s = 0;s < 200; s += 1) {
    const N = normPoly(K, g, s);
    const { factors } = factor3(N);
    if (factors.some((f) => f.multiplicity > 1))
      continue;
    if (factors.length === 1)
      return { parts: [g], s, norms: [factors[0].factor] };
    const sa = K.gen.mul(K.of(BigInt(s)));
    const parts = [];
    const norms = [];
    for (const { factor: f } of factors) {
      const h = gcd(K, g, shift(K, lift(K, f), sa));
      parts.push(h);
      norms.push(f);
    }
    return { parts, s, norms };
  }
  throw new Error("number field factoring: no square-free norm found");
}
function factorOver2(K, coeffs) {
  const p = lift(K, coeffs);
  if (!p.length)
    throw new RangeError("cannot factor the zero polynomial");
  const unit = lead(p);
  let f = monic(p);
  const out = [];
  if (deg(f) >= 1) {
    const sqf = divmod(K, f, gcd(K, f, derivative(K, f)))[0];
    for (const h of factorSquareFree(K, monic(sqf)).parts) {
      let multiplicity = 0;
      for (;; ) {
        const [q, r] = divmod(K, f, h);
        if (r.length)
          break;
        f = q;
        multiplicity += 1;
      }
      out.push({ factor: h, multiplicity });
    }
  }
  out.sort((a, b) => a.factor.length - b.factor.length);
  return { unit, factors: out };
}
function rootsIn2(K, coeffs) {
  return factorOver2(K, coeffs).factors.filter((f) => f.factor.length === 2).map((f) => ({ value: f.factor[0].neg(), multiplicity: f.multiplicity }));
}
function extend2(K, coeffs, { name = "γ", pick = null } = {}) {
  const g = monic(lift(K, coeffs));
  if (deg(g) < 1)
    throw new RangeError("extend needs a polynomial of degree ≥ 1");
  if (deg(g) * K.n > MAX_ABSOLUTE_DEGREE)
    throw new RangeError(`the extension has degree ${deg(g) * K.n} over Q; the limit is ${MAX_ABSOLUTE_DEGREE}`);
  const { parts, s, norms } = factorSquareFree(K, g);
  if (parts.length !== 1)
    throw new RangeError("extend needs a polynomial that is irreducible over the field (use factor first)");
  if (deg(g) === 1)
    return { field: K, embed: (x) => K.of(x), root: g[0].neg() };
  const m = norms[0];
  const L = new NumberField2(m, { name, root: pick ?? 0, check: false });
  const autoPick = !pick && K.n > 1;
  let alpha;
  if (K.n === 1)
    alpha = L.of(K.gen.c[0] ?? [0n, 1n]);
  else {
    const mK = K.m.map((c) => L.of(c));
    const lin = [L.gen, L.of(BigInt(-s))];
    const mulL = (a, b) => {
      const o = Array(a.length + b.length - 1).fill(L.zero);
      a.forEach((x, i) => b.forEach((y, j) => {
        o[i + j] = o[i + j].add(x.mul(y));
      }));
      return o;
    };
    let G = [L.zero];
    let pw = [L.one];
    for (let j = 0;j < g.length; j += 1) {
      const cj = g[j].c.map((c) => L.of(c));
      if (cj.length) {
        const term = mulL(cj, pw);
        const o = Array(Math.max(G.length, term.length)).fill(L.zero);
        G.forEach((x, i) => {
          o[i] = o[i].add(x);
        });
        term.forEach((x, i) => {
          o[i] = o[i].add(x);
        });
        G = o;
      }
      pw = mulL(pw, lin);
    }
    const h = gcd(L, mK, G);
    if (h.length !== 2)
      throw new Error("number field extension: could not express the old generator in the new field");
    alpha = h[0].neg();
  }
  const embed = (x) => {
    const e = K.of(x);
    let acc = L.zero;
    for (let i = e.c.length - 1;i >= 0; i -= 1)
      acc = acc.mul(alpha).add(L.of(e.c[i]));
    return acc;
  };
  if (autoPick) {
    L.rootChoice = () => {
      for (const { value: r } of roots3(m, { complex: true })) {
        let v = fromRational3([0n, 1n]);
        for (let i = alpha.c.length - 1;i >= 0; i -= 1)
          v = add4(mul4(v, r), fromRational3(alpha.c[i]));
        if (equals2(v, K.root))
          return r;
      }
      throw new Error("number field extension: no embedding agrees with the base field");
    };
  }
  const root = L.gen.sub(alpha.mul(L.of(BigInt(s))));
  return { field: L, embed, root };
}
var valueOf = (x) => x.toAlgebraic();
function fieldContaining2(numbers, { name = "γ" } = {}) {
  let K = new NumberField2([0n, 1n], { name, check: false });
  let elements = [];
  for (const a of numbers) {
    const r = a.rational;
    if (r) {
      elements.push(K.of(reduce(r[0], r[1])));
      continue;
    }
    const mp = minimalPolynomial2(a);
    const { factors } = factorOver2(K, mp);
    let done = false;
    for (const { factor: g } of factors) {
      if (g.length === 2) {
        if (equals2(valueOf(g[0].neg()), a)) {
          elements.push(g[0].neg());
          done = true;
          break;
        }
        continue;
      }
      let v = fromRational3([0n, 1n]);
      for (let i = g.length - 1;i >= 0; i -= 1)
        v = add4(mul4(v, a), valueOf(g[i]));
      if (!(v.rational && v.rational[0] === 0n))
        continue;
      const { parts, s } = factorSquareFree(K, g);
      if (parts.length !== 1)
        continue;
      const gamma = K.n === 1 ? a : add4(a, mul4(fromRational3([BigInt(s), 1n]), K.root));
      const ext = extend2(K, g, { name, pick: gamma });
      elements = elements.map((e) => ext.embed(e));
      elements.push(ext.root);
      K = ext.field;
      done = true;
      break;
    }
    if (!done)
      throw new Error("fieldContaining: could not place a number in the field");
  }
  return { field: K, elements };
}
function splittingField2(coeffs, { name = "γ" } = {}) {
  let K = new NumberField2([0n, 1n], { name, check: false });
  let poly = lift(K, coeffs.map((c) => toPair(c)));
  let found = [];
  for (;; ) {
    const { factors } = factorOver2(K, poly);
    found = factors.filter((f) => f.factor.length === 2).map((f) => f.factor[0].neg());
    const big = factors.find((f) => f.factor.length > 2);
    if (!big)
      return { field: K, roots: found, degree: K.n };
    const ext = extend2(K, big.factor, { name });
    poly = trim(poly).map((c) => ext.embed(c));
    K = ext.field;
  }
}
NumberField2.prototype.factor = function(coeffs) {
  return factorOver2(this, coeffs);
};
NumberField2.prototype.roots = function(coeffs) {
  return rootsIn2(this, coeffs);
};
NumberField2.prototype.extend = function(coeffs, opts) {
  return extend2(this, coeffs, opts);
};
NumberField2.containing = fieldContaining2;
NumberField2.splitting = splittingField2;

export { factorOver2, rootsIn2, extend2, fieldContaining2, splittingField2 };

//# debugId=50FB6E4CA347B50D64756E2164756E21
//# sourceMappingURL=chunk-m3zt7v98.js.map
