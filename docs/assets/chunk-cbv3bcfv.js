import {
  __export,
  Rational
} from "./chunk-mzfj4et8.js";
import {
  trimQ,
  addP,
  subP,
  mulP,
  divmodP,
  gcdP,
  toIntPoly,
  evalP,
  formatP
} from "./chunk-f4s31n8j.js";
import {
  lcm5,
  reduce,
  toPair,
  toRational3,
  subQ,
  mulQ,
  divQ,
  detInt,
  primitive2,
  derivative3,
  squareFree5,
  countRootsBetween,
  factor3
} from "./chunk-r4mdgpy0.js";

// ../shelf/algebraic/src/polys.js
var exports_polys = {};
__export(exports_polys, {
  add: () => add,
  compose: () => compose,
  countRoots: () => countRoots2,
  derivative: () => derivative,
  derivativeInt: () => derivative3,
  discriminant: () => discriminant3,
  divmod: () => divmod,
  evaluate: () => evaluate,
  format: () => format,
  fromRoots: () => fromRoots,
  gcd: () => gcd,
  gcdExt: () => gcdExt,
  interpolate: () => interpolate3,
  mul: () => mul,
  partialFractions: () => partialFractions3,
  resultant: () => resultant3,
  sub: () => sub,
  toInteger: () => toInteger
});
var Z = [0n, 1n];
var ONE = [1n, 1n];
var pairs = (p) => trimQ(p.map((c) => Array.isArray(c) && typeof c[0] === "bigint" ? reduce(c[0], c[1]) : toPair(c)));
var out = (p) => p.map(toRational3);
var add = (p, q) => out(addP(pairs(p), pairs(q)));
var sub = (p, q) => out(subP(pairs(p), pairs(q)));
var mul = (p, q) => out(mulP(pairs(p), pairs(q)));
function divmod(p, q) {
  const [Q, R] = divmodP(pairs(p), pairs(q));
  return { quotient: out(Q), remainder: out(R) };
}
var gcd = (p, q) => out(gcdP(pairs(p), pairs(q)));
function gcdExt(p, q) {
  let [r0, r1] = [pairs(p), pairs(q)];
  let [s0, s1] = [[ONE], []];
  let [t0, t1] = [[], [ONE]];
  while (r1.length) {
    const [Q, R] = divmodP(r0, r1);
    [r0, r1] = [r1, R];
    [s0, s1] = [s1, subP(s0, mulP(Q, s1))];
    [t0, t1] = [t1, subP(t0, mulP(Q, t1))];
  }
  const lc = r0[r0.length - 1] ?? ONE;
  const k = (a) => trimQ(a.map((c) => divQ(c, lc)));
  return { gcd: out(k(r0)), s: out(k(s0)), t: out(k(t0)) };
}
var evaluate = (p, x) => toRational3(evalP(pairs(p), toPair(x)));
function compose(p, q) {
  const P = pairs(p);
  const Qp = pairs(q);
  let acc = [];
  for (let i = P.length - 1;i >= 0; i -= 1)
    acc = addP(mulP(acc, Qp), [P[i]]);
  return out(acc);
}
var derivative = (p) => out(pairs(p).slice(1).map((c, i) => mulQ(c, [BigInt(i + 1), 1n])));
function fromRoots(rs) {
  return out(rs.reduce((acc, r) => mulP(acc, [subQ(Z, toPair(r)), ONE]), [ONE]));
}
var toInteger = (p) => toIntPoly(pairs(p));
var format = (p, v = "x") => formatP(pairs(p), v);
function sylvesterInt(p, q) {
  const m = p.length - 1;
  const n = q.length - 1;
  if (m < 0 || n < 0)
    return 0n;
  if (m === 0 && n === 0)
    return 1n;
  const size = m + n;
  const hp = [...p].reverse();
  const hq = [...q].reverse();
  const rows = [];
  for (let i = 0;i < n; i += 1)
    rows.push(Array.from({ length: size }, (_, j) => j - i >= 0 && j - i <= m ? hp[j - i] : 0n));
  for (let i = 0;i < m; i += 1)
    rows.push(Array.from({ length: size }, (_, j) => j - i >= 0 && j - i <= n ? hq[j - i] : 0n));
  return detInt(rows);
}
function scaled(p) {
  let L = 1n;
  for (const [, d] of p)
    L = lcm5(L, d);
  return { ints: p.map(([n, d]) => n * (L / d)), L };
}
function resultant3(p, q) {
  const P = pairs(p);
  const Qp = pairs(q);
  const a = scaled(P);
  const b = scaled(Qp);
  const r = sylvesterInt(a.ints, b.ints);
  const den = a.L ** BigInt(Math.max(0, Qp.length - 1)) * b.L ** BigInt(Math.max(0, P.length - 1));
  return new Rational(...reduce(r, den));
}
function discriminant3(p) {
  const P = pairs(p);
  const n = P.length - 1;
  if (n < 1)
    throw new RangeError("discriminant needs degree ≥ 1");
  const r = resultant3(P, derivative(P).map((c) => [c.numerator, c.denominator]));
  const lc = P[n];
  const sgn = n * (n - 1) / 2 % 2 ? -1n : 1n;
  return new Rational(...divQ([sgn * r.numerator, r.denominator], lc));
}
function countRoots2(p, a = -Infinity, b = Infinity) {
  const ints = primitive2(toIntPoly(pairs(p)));
  const end = (x) => x === Infinity || x === -Infinity ? x : toPair(x);
  let total = 0;
  for (const { factor: f } of squareFree5(ints))
    total += countRootsBetween(f, end(a), end(b));
  return total;
}
function interpolate3(points) {
  const xs = points.map(([x]) => toPair(x));
  const c = points.map(([, y]) => toPair(y));
  const n = xs.length;
  const seen = new Set;
  for (const [a, b] of xs) {
    const key = `${a}/${b}`;
    if (seen.has(key))
      throw new RangeError(`interpolate needs distinct x values; ${b === 1n ? a : key} appears twice`);
    seen.add(key);
  }
  for (let j = 1;j < n; j += 1)
    for (let i = n - 1;i >= j; i -= 1)
      c[i] = divQ(subQ(c[i], c[i - 1]), subQ(xs[i], xs[i - j]));
  let poly = [c[n - 1]];
  for (let i = n - 2;i >= 0; i -= 1)
    poly = addP(mulP(poly, [subQ(Z, xs[i]), ONE]), [c[i]]);
  return out(trimQ(poly));
}
function partialFractions3(num, den) {
  const N = pairs(num);
  const D = pairs(den);
  if (!D.length)
    throw new RangeError("division by the zero polynomial");
  const [poly, rem] = divmodP(N, D);
  const { factors } = factor3(toIntPoly(D));
  const blocks = factors.map(({ factor: f, multiplicity: e }) => ({ f: f.map((x) => [x, 1n]), e }));
  const blockPoly = (b) => Array.from({ length: b.e }, () => b.f).reduce((a, f) => mulP(a, f), [ONE]);
  const prodAll = blocks.reduce((a, b) => mulP(a, blockPoly(b)), [ONE]);
  const cst = divQ(D[D.length - 1], prodAll[prodAll.length - 1]);
  let R = trimQ(rem.map((x) => divQ(x, cst)));
  const terms = [];
  let rest = prodAll;
  for (let k = 0;k < blocks.length; k += 1) {
    const B = blockPoly(blocks[k]);
    const others = divmodP(rest, B)[0];
    let A;
    if (k === blocks.length - 1)
      A = R;
    else {
      const { s } = gcdExt(others.map((x) => toRational3(x)), B.map((x) => toRational3(x)));
      const sP = pairs(s);
      A = divmodP(mulP(R, sP), B)[1];
      R = divmodP(subP(R, mulP(A, others)), B)[0];
    }
    rest = others;
    const { f, e } = blocks[k];
    let cur = A;
    const digits = [];
    for (let j = 0;j < e; j += 1) {
      const [Q, Rm] = divmodP(cur, f);
      digits.push(Rm);
      cur = Q;
    }
    digits.forEach((d, j) => {
      if (d.length)
        terms.push({ factor: f.map(([x]) => x), power: e - j, numerator: out(d) });
    });
  }
  terms.sort((a, b) => a.factor.length - b.factor.length || a.power - b.power);
  return { polynomial: out(poly), terms };
}

export { resultant3, discriminant3, countRoots2, interpolate3, partialFractions3, exports_polys };

//# debugId=7FE1CA6B17680F3164756E2164756E21
//# sourceMappingURL=chunk-cbv3bcfv.js.map
