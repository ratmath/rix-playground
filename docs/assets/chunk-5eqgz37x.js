import {
  gcd7,
  reduce,
  degree,
  primitive2,
  isolate2,
  certifyComplexRoots2,
  divideExact,
  fromRational3,
  simplify4
} from "./chunk-r4mdgpy0.js";

// ../shelf/algebraic/src/trig.js
var MAX_N = 2000;
function chebyshevT2(n) {
  let a = [1n];
  let b = [0n, 1n];
  if (n === 0)
    return a;
  for (let k = 1;k < n; k += 1) {
    const c = Array(b.length + 1).fill(0n);
    b.forEach((x, i) => {
      c[i + 1] += 2n * x;
    });
    a.forEach((x, i) => {
      c[i] -= x;
    });
    [a, b] = [b, c];
  }
  return b;
}
function cyclotomic2(n) {
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError("cyclotomic needs n ≥ 1");
  let p = [-1n, ...Array(n - 1).fill(0n), 1n];
  for (let d = 1;d < n; d += 1)
    if (n % d === 0)
      p = divideExact(p, cyclotomic2(d));
  return p;
}
function cos2pi(k, n) {
  if (n > MAX_N)
    throw new RangeError(`denominators up to ${MAX_N / 2} are supported`);
  k = (k % n + n) % n;
  const g = gcd7(BigInt(k), BigInt(n));
  k = Number(BigInt(k) / (g || 1n));
  n = Number(BigInt(n) / (g || 1n));
  const j = Math.min(k, n - k);
  const known = { "1": [1n, 1n], "2": [-1n, 1n], "3": [-1n, 2n], "4": [0n, 1n], "6": [1n, 2n] };
  if (j === 0)
    return fromRational3([1n, 1n]);
  if (known[n])
    return fromRational3(known[n]);
  const all = isolate2(cosMinimal2(n)).sort((x, y) => cmpReal(y, x));
  let idx = 0;
  for (let t = 1;t < j; t += 1)
    if (gcd7(BigInt(t), BigInt(n)) === 1n)
      idx += 1;
  return all[idx];
}
function cosMinimal2(n) {
  const phi = cyclotomic2(n);
  const h = (phi.length - 1) / 2;
  const addTo = (acc, p, c) => p.forEach((x, i) => {
    acc[i] = (acc[i] ?? 0n) + c * x;
  });
  let D0 = [2n];
  let D1 = [0n, 1n];
  const psi = [phi[h]];
  for (let k = 1;k <= h; k += 1) {
    addTo(psi, D1, phi[h + k]);
    const next = [0n, ...D1];
    D0.forEach((x, i) => {
      next[i] -= x;
    });
    [D0, D1] = [D1, next];
  }
  return primitive2(psi.map((x, i) => x * 2n ** BigInt(i)));
}
function cmpReal(a, b) {
  for (let bits = 8;; bits *= 2) {
    const [al, ah] = enclose(a, bits);
    const [bl, bh] = enclose(b, bits);
    if (lt(ah, bl))
      return -1;
    if (lt(bh, al))
      return 1;
    if (eq(al, bl) && eq(ah, bh) && a.rational && b.rational)
      return 0;
  }
}
var enclose = (a, bits) => a.rational ? [a.rational, a.rational] : (a.refine(bits), [a.lo, a.hi]);
var lt = ([a, b], [c, d]) => a * d < c * b;
var eq = ([a, b], [c, d]) => a * d === c * b;
function ratio(r) {
  const p = fromRational3(r).rational;
  return p;
}
function cosPi2(r) {
  const [p, q] = ratio(r);
  return cos2pi(Number((p % (2n * q) + 2n * q) % (2n * q)), Number(2n * q));
}
function sinPi2(r) {
  const [p, q] = ratio(r);
  const [a, b] = reduce(q - 2n * p, 2n * q);
  return cosPi2([a, b]);
}
function tanPi2(r) {
  let [p, q] = ratio(r);
  if (q === 2n)
    throw new RangeError("tan has a pole there");
  if (q > BigInt(MAX_N / 2))
    throw new RangeError(`denominators up to ${MAX_N / 2} are supported`);
  const n = Number(q);
  let j = Number((p % q + q) % q);
  if (2 * j > n)
    j -= n;
  if (j === 0)
    return fromRational3([0n, 1n]);
  const P = [];
  let c = 1n;
  for (let k = 0;k <= n; k += 1) {
    P.push(k % 2 === 0 ? 0n : k % 4 === 1 ? c : -c);
    c = c * BigInt(n - k) / BigInt(k + 1);
  }
  while (P[P.length - 1] === 0n)
    P.pop();
  P.shift();
  const all = isolate2(P).sort(cmpReal);
  const half = Math.floor((n - 1) / 2);
  const idx = j < 0 ? j + half : j + half - 1;
  return simplify4(all[idx]);
}
function rootOfUnity2(n, k = 1) {
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError("rootOfUnity needs n ≥ 1");
  const c = cos2pi(k, n);
  const s = cos2pi(n - 4 * k, 4 * n);
  if (s.rational && s.rational[0] === 0n)
    return c;
  const g = Number(gcd7(BigInt((k % n + n) % n), BigInt(n)));
  const phi = cyclotomic2(n / g);
  const cands = certifyComplexRoots2(phi, degree(phi));
  if (!cands)
    throw new Error(`could not certify the roots of Φ${n / g}`);
  for (let bits = 8;bits <= 8192; bits *= 2) {
    const C = enclose(c, bits);
    const S = enclose(s, bits);
    const hits = cands.filter((z) => {
      z.refine(bits);
      return meets(z.re, C) && meets(z.im, S);
    });
    if (hits.length === 1)
      return hits[0];
  }
  throw new Error("could not separate the roots of unity");
}
var meets = ([a, b], [c, d]) => !lt(b, c) && !lt(d, a);
function rootsOfUnity3(n) {
  return Array.from({ length: n }, (_, k) => rootOfUnity2(n, k));
}

export { chebyshevT2, cyclotomic2, cosMinimal2, cosPi2, sinPi2, tanPi2, rootOfUnity2, rootsOfUnity3 };

//# debugId=EB76A3C0678E4D3564756E2164756E21
//# sourceMappingURL=chunk-5eqgz37x.js.map
