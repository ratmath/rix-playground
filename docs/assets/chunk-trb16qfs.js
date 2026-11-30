import {
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  NumberTheoryError2,
  refuse4,
  big,
  rat,
  abs2,
  mod,
  gcd4,
  lcm3,
  fdiv,
  isqrt3,
  iroot2,
  isSquare,
  val,
  powmod,
  egcd2,
  inverse2,
  continuedFraction2,
  convergents2,
  fromContinuedFraction2,
  fromQuadratic2,
  periodicContinuedFraction2,
  pell2,
  fundamentalUnit2,
  isqrt4,
  iroot3,
  gcd5,
  lcm4,
  egcd3
} from "./chunk-c363d8dw.js";
import {
  rootsIn2
} from "./chunk-m3zt7v98.js";
import"./chunk-cbv3bcfv.js";
import {
  cyclotomic2
} from "./chunk-5eqgz37x.js";
import {
  lll2,
  recognize2
} from "./chunk-g6zhzx8a.js";
import {
  modInverse2,
  modPow2,
  sqrtMod2,
  factorInteger2,
  multiplicativeOrder2,
  primitiveRoot2,
  discreteLogMod2,
  isProbablePrime2
} from "./chunk-e7vct5vq.js";
import {
  NumberField2,
  NumberFieldElement2
} from "./chunk-f4s31n8j.js";
import {
  countRealRoots2,
  factorModP2
} from "./chunk-r4mdgpy0.js";

// ../shelf/numtheory/src/primecount.js
var LIMIT = 10n ** 12n;
function countingSieve(n) {
  const size = Math.floor((n + 1) / 2);
  const words = new Uint32Array((size >> 5) + 1);
  words[0] |= 1;
  for (let i = 1;; i++) {
    const p = 2 * i + 1;
    if (p * p > n)
      break;
    if (words[i >> 5] & 1 << (i & 31))
      continue;
    for (let j = (p * p - 1) / 2;j < size; j += p)
      words[j >> 5] |= 1 << (j & 31);
  }
  const prefix = new Uint32Array(words.length + 1);
  const pop = (v) => {
    v = v - (v >>> 1 & 1431655765);
    v = (v & 858993459) + (v >>> 2 & 858993459);
    return (v + (v >>> 4) & 252645135) * 16843009 >>> 24;
  };
  for (let w = 0;w < words.length; w++)
    prefix[w + 1] = prefix[w] + 32 - pop(words[w]);
  const pi = (m) => {
    if (m < 2)
      return 0;
    if (m > n)
      throw new RangeError("π lookup beyond the sieve");
    const i = m - 1 >> 1;
    const w = i >> 5;
    const b = i & 31;
    const mask = b === 31 ? 4294967295 : (1 << b + 1) - 1;
    return 1 + prefix[w] + (b + 1) - pop((words[w] & mask) >>> 0);
  };
  const isPrime = (m) => m === 2 || m > 2 && m % 2 === 1 && !(words[m >> 1 >> 5] & 1 << (m >> 1 & 31));
  return { pi, isPrime, size };
}
function legendrePhi(x, a) {
  const X = Number(big(x, "x"));
  const A = Number(big(a, "a"));
  if (X < 0 || A < 0)
    throw new RangeError("legendrePhi needs x ≥ 0 and a ≥ 0");
  if (X > 1e9)
    refuse4("too-large", "legendrePhi on its own stops at 10⁹; primePi goes further");
  const ps = [];
  const sv = countingSieve(Math.max(100, Math.ceil(A * (Math.log(A + 2) + Math.log(Math.log(A + 3)) + 2))));
  for (let m = 2;ps.length < A; m++)
    if (sv.isPrime(m))
      ps.push(m);
  const rec = (n, b) => {
    if (b === 0)
      return n;
    if (n < ps[b - 1])
      return n >= 1 ? 1 : 0;
    let s = n;
    for (let i = 1;i <= b; i++) {
      const m = Math.floor(n / ps[i - 1]);
      if (m === 0)
        break;
      s -= rec(m, i - 1);
    }
    return s;
  };
  return BigInt(rec(X, A));
}
function meissel(x) {
  const n = big(x, "x");
  if (n > LIMIT)
    refuse4("too-large", `primePi stops at ${LIMIT}`);
  const X = Number(n);
  if (X < 2)
    return { pi: 0n, y: 0n, a: 0n, phi: 0n, P2: 0n };
  let y = Math.floor(Math.cbrt(X));
  while ((y + 1) ** 3 <= X)
    y++;
  while (y ** 3 > X)
    y--;
  let sq = Math.floor(Math.sqrt(X));
  while ((sq + 1) * (sq + 1) <= X)
    sq++;
  while (sq * sq > X)
    sq--;
  const top = Math.max(Math.floor(X / Math.max(y, 1)), sq, 30);
  const sv = countingSieve(top);
  const ps = [0];
  for (let m = 2;m <= sq; m++)
    if (sv.isPrime(m))
      ps.push(m);
  const a = sv.pi(y);
  let P2 = 0;
  for (let i = a + 1;i < ps.length; i++)
    P2 += sv.pi(Math.floor(X / ps[i])) - i + 1;
  const C = Math.min(a, 6);
  let prim = 1;
  for (let i = 1;i <= C; i++)
    prim *= ps[i];
  const tbl = new Int32Array(prim + 1);
  {
    const coprime = new Uint8Array(prim + 1).fill(1);
    for (let i = 1;i <= C; i++)
      for (let m = 0;m <= prim; m += ps[i])
        coprime[m] = 0;
    for (let m = 1;m <= prim; m++)
      tbl[m] = tbl[m - 1] + coprime[m];
  }
  const totient = tbl[prim];
  const small = (m) => Math.floor(m / prim) * totient + tbl[m % prim];
  const phi = (m, b) => {
    if (b <= C) {
      if (b === C)
        return small(m);
      let s = m;
      for (let i = 1;i <= b; i++)
        s -= phi(Math.floor(m / ps[i]), i - 1);
      return s;
    }
    const pb = ps[b];
    if (m < pb)
      return m >= 1 ? 1 : 0;
    if (m < pb * pb && m <= top)
      return sv.pi(m) - b + 1;
    let s = small(m);
    for (let i = C + 1;i <= b; i++) {
      const p = ps[i];
      const t = Math.floor(m / p);
      if (t < p) {
        const last = Math.min(b, sv.pi(m));
        if (last >= i)
          s -= last - i + 1;
        break;
      }
      s -= phi(t, i - 1);
    }
    return s;
  };
  const ph = phi(X, a);
  return { pi: BigInt(ph + a - 1 - P2), y: BigInt(y), a: BigInt(a), phi: BigInt(ph), P2: BigInt(P2) };
}

// ../shelf/numtheory/src/ecm.js
var sieveCache = { limit: 0, flags: null };
function primeFlags(limit) {
  if (sieveCache.limit >= limit)
    return sieveCache.flags;
  const f = new Uint8Array(limit + 1).fill(1);
  f[0] = f[1] = 0;
  for (let i = 2;i * i <= limit; i++)
    if (f[i])
      for (let j = i * i;j <= limit; j += i)
        f[j] = 0;
  sieveCache.limit = limit;
  sieveCache.flags = f;
  return f;
}
function ecmCurve(n, sigma, { B1 = 2000, B2 = 100 * B1 } = {}) {
  n = big(n, "n");
  const s = big(sigma, "sigma");
  if (n < 2n || s < 6n)
    throw new RangeError("ecmCurve needs n ≥ 2 and σ ≥ 6");
  if (!Number.isSafeInteger(B1) || !Number.isSafeInteger(B2) || B1 < 2 || B2 < B1 || B2 > 200000000)
    throw new RangeError("the bounds must satisfy 2 ≤ B1 ≤ B2 ≤ 2·10⁸");
  const done = (factor, stage) => ({ factor, stage, sigma: s, B1, B2 });
  const proper = (g) => g > 1n && g < n;
  const u = mod(s * s - 5n, n);
  const v = mod(4n * s, n);
  const den = mod(16n * u * u * u * v, n);
  const g0 = gcd4(den, n);
  if (g0 !== 1n)
    return done(proper(g0) ? g0 : null, 0);
  const a24 = mod((v - u) ** 3n * (3n * u + v) * inverse(den, n), n);
  const dbl = ([X, Z]) => {
    const a = (X + Z) * (X + Z) % n;
    const b = (X - Z) * (X - Z) % n;
    const c = a - b;
    return [a * b % n, mod(c * (b + a24 * c), n)];
  };
  const add = ([X1, Z1], [X2, Z2], [X0, Z0]) => {
    const p = (X1 - Z1) * (X2 + Z2) % n;
    const q = (X1 + Z1) * (X2 - Z2) % n;
    return [mod(Z0 * (p + q) * (p + q), n), mod(X0 * (p - q) * (p - q), n)];
  };
  const ladder = (k, P) => {
    if (k === 1n)
      return P;
    let R0 = P;
    let R1 = dbl(P);
    const bits = k.toString(2);
    for (let i = 1;i < bits.length; i++) {
      if (bits[i] === "1") {
        R0 = add(R0, R1, P);
        R1 = dbl(R1);
      } else {
        R1 = add(R0, R1, P);
        R0 = dbl(R0);
      }
    }
    return R0;
  };
  const flags = primeFlags(B2 + 420);
  let Q = [u * u * u % n, v * v * v % n];
  for (let p = 2;p <= B1; p++) {
    if (!flags[p])
      continue;
    let pk = p;
    while (pk * p <= B1)
      pk *= p;
    Q = ladder(BigInt(pk), Q);
  }
  let g = gcd4(Q[1], n);
  if (g !== 1n)
    return done(proper(g) ? g : null, 1);
  if (B2 === B1)
    return done(null, null);
  const D = 210;
  const S = new Array(D / 2 + 1);
  S[1] = Q;
  S[2] = dbl(Q);
  S[3] = add(S[2], S[1], S[1]);
  for (let j = 5;j <= D / 2; j += 2)
    S[j] = add(S[j - 2], S[2], S[j - 4]);
  const js = [];
  for (let j = 1;j <= D / 2; j += 2)
    if (j % 3 && j % 5 && j % 7)
      js.push(j);
  const T = ladder(BigInt(D), Q);
  let i = Math.max(1, Math.floor(B1 / D));
  let prev = i === 1 ? null : ladder(BigInt(i - 1), T);
  let cur = ladder(BigInt(i), T);
  let acc = 1n;
  for (;i * D - D / 2 <= B2; i++) {
    const [XR, ZR] = cur;
    const base = i * D;
    for (const j of js) {
      if (base - j > B1 && flags[base - j] || base + j <= B2 && flags[base + j]) {
        acc = acc * mod(XR * S[j][1] - S[j][0] * ZR, n) % n;
      }
    }
    const next = prev === null ? dbl(T) : add(cur, T, prev);
    prev = cur;
    cur = next;
  }
  g = gcd4(acc, n);
  return done(proper(g) ? g : null, proper(g) ? 2 : null);
}
function inverse(a, n) {
  let [r0, r1, x0, x1] = [n, a, 0n, 1n];
  while (r1) {
    const q = r0 / r1;
    [r0, r1, x0, x1] = [r1, r0 - q * r1, x1, x0 - q * x1];
  }
  return mod(x0, n);
}
function ecm(n, { B1 = 2000, B2 = 100 * B1, curves = 40, sigma = 6n, details = false } = {}) {
  n = big(n, "n");
  if (n < 4n)
    refuse4("bad-argument", "nothing to factor below 4");
  for (const p of [2n, 3n])
    if (n % p === 0n && n !== p)
      return details ? { factor: p, stage: 0, sigma: null, B1, B2 } : p;
  let s = big(sigma, "sigma");
  if (s < 6n)
    throw new RangeError("σ starts at 6");
  for (let c = 0;c < curves; c++, s++) {
    const r = ecmCurve(n, s, { B1, B2 });
    if (r.factor !== null)
      return details ? r : r.factor;
  }
  return null;
}

// ../shelf/numtheory/src/polymod.js
class NotInvertible extends Error {
  constructor(factor, n) {
    super(`${factor} divides the modulus ${n}`);
    this.factor = factor;
  }
}
function invMod(a, n) {
  a %= n;
  if (a < 0n)
    a += n;
  let [r0, r1, x0, x1] = [n, a, 0n, 1n];
  while (r1) {
    const q = r0 / r1;
    [r0, r1, x0, x1] = [r1, r0 - q * r1, x1, x0 - q * x1];
  }
  if (r0 !== 1n)
    throw new NotInvertible(r0, n);
  return x0 < 0n ? x0 + n : x0;
}
var trim = (a) => {
  let k = a.length;
  while (k && a[k - 1] === 0n)
    k--;
  a.length = k;
  return a;
};
var deg = (a) => a.length - 1;
var pol = (cs, n) => trim(cs.map((c) => (c % n + n) % n));
var eq = (a, b) => a.length === b.length && a.every((c, i) => c === b[i]);
function add(a, b, n) {
  const out = new Array(Math.max(a.length, b.length));
  for (let i = 0;i < out.length; i++) {
    const s = (a[i] ?? 0n) + (b[i] ?? 0n);
    out[i] = s >= n ? s - n : s;
  }
  return trim(out);
}
function sub(a, b, n) {
  const out = new Array(Math.max(a.length, b.length));
  for (let i = 0;i < out.length; i++) {
    const s = (a[i] ?? 0n) - (b[i] ?? 0n);
    out[i] = s < 0n ? s + n : s;
  }
  return trim(out);
}
var scale = (a, c, n) => trim(a.map((x) => x * c % n));
function mul(a, b, n) {
  if (!a.length || !b.length)
    return [];
  const out = new Array(a.length + b.length - 1).fill(0n);
  for (let i = 0;i < a.length; i++) {
    const ai = a[i];
    if (ai === 0n)
      continue;
    for (let j = 0;j < b.length; j++)
      out[i + j] += ai * b[j];
  }
  for (let i = 0;i < out.length; i++)
    out[i] %= n;
  return trim(out);
}
function divmod(a, b, n) {
  if (!b.length)
    throw new RangeError("division by the zero polynomial");
  const r = a.slice();
  const db = deg(b);
  if (r.length <= db)
    return { q: [], r };
  const lead = b[db];
  const li = lead === 1n ? 1n : invMod(lead, n);
  const q = new Array(r.length - db).fill(0n);
  for (let i = r.length - 1;i >= db; i--) {
    const c = r[i] * li % n;
    q[i - db] = c;
    if (c === 0n)
      continue;
    for (let j = 0;j <= db; j++) {
      const k = i - db + j;
      r[k] = (r[k] - c * b[j]) % n;
    }
  }
  r.length = db;
  for (let i = 0;i < db; i++)
    if (r[i] < 0n)
      r[i] += n;
  return { q: trim(q), r: trim(r) };
}
var rem = (a, b, n) => divmod(a, b, n).r;
var mulmod = (a, b, h, n) => rem(mul(a, b, n), h, n);
function gcd(a, b, n) {
  while (b.length)
    [a, b] = [b, rem(a, b, n)];
  return a.length ? scale(a, invMod(a[a.length - 1], n), n) : a;
}
function powmod2(base, e, h, n) {
  let r = rem([1n], h, n);
  let b = rem(base, h, n);
  while (e > 0n) {
    if (e & 1n)
      r = mulmod(r, b, h, n);
    e >>= 1n;
    if (e > 0n)
      b = mulmod(b, b, h, n);
  }
  return r;
}

class ZeroDivisor extends Error {
  constructor(divisor) {
    super("not invertible modulo the polynomial");
    this.divisor = divisor;
  }
}
function inverse3(a, h, n) {
  let [r0, r1, s0, s1] = [h, rem(a, h, n), [], [1n]];
  while (r1.length) {
    const { q, r } = divmod(r0, r1, n);
    [r0, r1, s0, s1] = [r1, r, s1, sub(s0, mul(q, s1, n), n)];
  }
  if (deg(r0) !== 0)
    throw new ZeroDivisor(r0.length ? scale(r0, invMod(r0[r0.length - 1], n), n) : h);
  return rem(scale(s0, invMod(r0[0], n), n), h, n);
}
function oneRoot(f, n) {
  let g = gcd(sub(powmod2([0n, 1n], n, f, n), [0n, 1n], n), f, n);
  if (deg(g) < 1)
    return null;
  for (let r = 1n;deg(g) > 1 && r < 200n; r++) {
    const w = sub(powmod2([r, 1n], (n - 1n) / 2n, g, n), [1n], n);
    const d = gcd(w, g, n);
    if (deg(d) >= 1 && deg(d) < deg(g))
      g = deg(d) * 2 <= deg(g) ? d : divmod(g, d, n).q;
  }
  if (deg(g) !== 1)
    return null;
  return (n - g[0]) % n * invMod(g[1], n) % n;
}

// ../shelf/numtheory/src/ecmod.js
var g = (a, b) => {
  if (a < 0n)
    a = -a;
  while (b)
    [a, b] = [b, a % b];
  return a;
};
function ecAdd(P, Q, a, n) {
  if (P === null)
    return Q;
  if (Q === null)
    return P;
  const [x1, y1] = P;
  const [x2, y2] = Q;
  let lam;
  if (x1 === x2) {
    if ((y1 + y2) % n === 0n)
      return null;
    if (y1 !== y2)
      throw new NotInvertible(g(y1 - y2, n), n);
    lam = (3n * x1 * x1 + a) * invMod(2n * y1, n) % n;
  } else {
    lam = (y2 - y1) * invMod(x2 - x1, n) % n;
  }
  let x3 = (lam * lam - x1 - x2) % n;
  if (x3 < 0n)
    x3 += n;
  let y3 = (lam * (x1 - x3) - y1) % n;
  if (y3 < 0n)
    y3 += n;
  return [x3, y3];
}
var ecNeg = (P, n) => P === null ? null : [P[0], P[1] === 0n ? 0n : n - P[1]];
function ecMul(k, P, a, n) {
  if (k < 0n)
    return ecMul(-k, ecNeg(P, n), a, n);
  let R = null;
  if (k === 0n || P === null)
    return R;
  const bits = k.toString(2);
  for (let i = 0;i < bits.length; i++) {
    R = ecAdd(R, R, a, n);
    if (bits[i] === "1")
      R = ecAdd(R, P, a, n);
  }
  return R;
}

// ../shelf/numtheory/src/ecpp.js
function reducedTriples(D) {
  const out = [];
  const A = Math.floor(Math.sqrt(-D / 3));
  for (let a = 1;a <= A; a++) {
    for (let b = -a + 1;b <= a; b++) {
      if ((b - D) % 2 !== 0)
        continue;
      const num = b * b - D;
      if (num % (4 * a) !== 0)
        continue;
      const c = num / (4 * a);
      if (c < a || c === a && b < 0)
        continue;
      if (g3(a, b, c) !== 1)
        continue;
      out.push([a, b, c]);
    }
  }
  return out;
}
var g2 = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var g3 = (a, b, c) => g2(g2(a, b), c);
function isFundamental(D) {
  const m = -D;
  let core;
  if (m % 4 === 3)
    core = m;
  else if (m % 4 === 0 && (m / 4 % 4 === 1 || m / 4 % 4 === 2))
    core = m / 4;
  else
    return false;
  for (let d = 2;d * d <= core; d++)
    if (core % (d * d) === 0)
      return false;
  return true;
}
function fixedOps(P) {
  const one = 1n << P;
  const fm = (a, b) => {
    const x = a * b;
    return x < 0n ? -(-x >> P) : x >> P;
  };
  const cmul = ([a, b], [c, d]) => [fm(a, c) - fm(b, d), fm(a, d) + fm(b, c)];
  const cinv = ([a, b]) => {
    const nn = a * a + b * b;
    return [(a << 2n * P) / nn, (-b << 2n * P) / nn];
  };
  const atanInv = (k) => {
    let sum = 0n;
    let term = one / k;
    const k2 = k * k;
    for (let i = 0n;term !== 0n; i++) {
      sum += i % 2n === 0n ? term / (2n * i + 1n) : -(term / (2n * i + 1n));
      term /= k2;
    }
    return sum;
  };
  const pi = 16n * atanInv(5n) - 4n * atanInv(239n);
  const cexp = (z) => {
    const big = abs2(z[0]) > abs2(z[1]) ? abs2(z[0]) : abs2(z[1]);
    const s = BigInt(Math.max(0, big.toString(2).length - Number(P) + 6));
    const w = [z[0] / (1n << s), z[1] / (1n << s)];
    let sum = [one, 0n];
    let term = [one, 0n];
    for (let k = 1n;term[0] !== 0n || term[1] !== 0n; k++) {
      term = cmul(term, w);
      term = [term[0] / k, term[1] / k];
      sum = [sum[0] + term[0], sum[1] + term[1]];
    }
    for (let i = 0n;i < s; i++)
      sum = cmul(sum, sum);
    return sum;
  };
  return { one, fm, cmul, cinv, pi, cexp };
}
var classPolyCache = new Map;
function classPolynomial(D) {
  D = Number(D);
  if (!(D < 0) || !Number.isInteger(D) || (D % 4 + 4) % 4 > 1)
    throw new RangeError("the discriminant must be negative and 0 or 1 mod 4");
  if (D < -1e6)
    throw new RangeError("class polynomials are limited to |D| ≤ 10⁶");
  if (classPolyCache.has(D))
    return classPolyCache.get(D);
  const forms = reducedTriples(D);
  const sumInv = forms.reduce((s, [a]) => s + 1 / a, 0);
  const P = BigInt(Math.ceil(Math.PI * Math.sqrt(-D) / Math.LN2 * (sumInv + 2)) + 160);
  const { one, cmul, cinv, pi, cexp } = fixedOps(P);
  const sqrtD = isqrt3(BigInt(-D) << 2n * P);
  let poly = [[one, 0n]];
  for (const [a, b] of forms) {
    const q = cexp([-(pi * sqrtD) / (BigInt(a) << P), -(pi * BigInt(b)) / BigInt(a)]);
    let e4 = [one, 0n];
    let prod = [one, 0n];
    let qn = q;
    for (let k = 1n;qn[0] !== 0n || qn[1] !== 0n; k++) {
      const om = [one - qn[0], -qn[1]];
      const t = cmul(qn, cinv(om));
      const c = 240n * k * k * k;
      e4 = [e4[0] + c * t[0], e4[1] + c * t[1]];
      prod = cmul(prod, om);
      qn = cmul(qn, q);
    }
    const p2 = cmul(prod, prod);
    const p4 = cmul(p2, p2);
    const p8 = cmul(p4, p4);
    const p24 = cmul(cmul(p8, p8), p8);
    const j = cmul(cmul(e4, cmul(e4, e4)), cinv(cmul(q, p24)));
    const next = new Array(poly.length + 1);
    for (let i = 0;i <= poly.length; i++) {
      const up = i > 0 ? poly[i - 1] : [0n, 0n];
      const here = i < poly.length ? cmul(poly[i], j) : [0n, 0n];
      next[i] = [up[0] - here[0], up[1] - here[1]];
    }
    poly = next;
  }
  const half = one >> 1n;
  const tol = one >> 24n;
  const out = [];
  let ok = true;
  for (const [re, im] of poly) {
    const r = re + half >> P;
    if (abs2(re - (r << P)) > tol || abs2(im) > tol)
      ok = false;
    out.push(r);
  }
  const result = ok ? out : null;
  classPolyCache.set(D, result);
  return result;
}
function jacobiSymbol(a, n) {
  a = mod(a, n);
  let t = 1;
  while (a !== 0n) {
    while (a % 2n === 0n) {
      a /= 2n;
      const r = n % 8n;
      if (r === 3n || r === 5n)
        t = -t;
    }
    [a, n] = [n, a];
    if (a % 4n === 3n && n % 4n === 3n)
      t = -t;
    a %= n;
  }
  return n === 1n ? t : 0;
}
function sqrtModN(a, n) {
  a = mod(a, n);
  if (a === 0n)
    return 0n;
  if (jacobiSymbol(a, n) !== 1)
    return null;
  let r;
  if (n % 4n === 3n)
    r = powmod(a, (n + 1n) / 4n, n);
  else {
    let q = n - 1n;
    let s = 0;
    while (q % 2n === 0n) {
      q /= 2n;
      s++;
    }
    let z = 2n;
    while (z < 1000n && jacobiSymbol(z, n) !== -1)
      z++;
    let c = powmod(z, q, n);
    let t = powmod(a, q, n);
    r = powmod(a, (q + 1n) / 2n, n);
    let m = s;
    while (t !== 1n) {
      let i = 0;
      let tt = t;
      while (tt !== 1n && i < m) {
        tt = tt * tt % n;
        i++;
      }
      if (i === 0 || i >= m)
        return null;
      const b = powmod(c, 1n << BigInt(m - i - 1), n);
      r = r * b % n;
      c = b * b % n;
      t = t * c % n;
      m = i;
    }
  }
  return r * r % n === a ? r : null;
}
function cornacchia4(n, D) {
  const d = BigInt(-D);
  if (jacobiSymbol(BigInt(D), n) !== 1)
    return null;
  let x0 = sqrtModN(BigInt(D), n);
  if (x0 === null)
    return null;
  if (mod(x0 - BigInt(D), 2n) !== 0n)
    x0 = n - x0;
  let [a, b] = [2n * n, x0];
  const L = isqrt3(4n * n);
  while (b > L)
    [a, b] = [b, a % b];
  const rest = 4n * n - b * b;
  if (rest % d !== 0n)
    return null;
  const c = rest / d;
  if (!isSquare(c))
    return null;
  return [b, isqrt3(c)];
}
var discriminants = [];
var scannedTo = 2;
function discriminantList(limit, hMax) {
  for (let m = scannedTo + 1;m <= limit; m++) {
    if (!isFundamental(-m))
      continue;
    const h = reducedTriples(-m).length;
    discriminants.push({ D: -m, h });
  }
  if (limit > scannedTo)
    scannedTo = limit;
  return discriminants.filter((d) => d.D >= -limit && d.h <= hMax);
}
function cmCurves(n, D) {
  let g = 2n;
  while (g < 1000n && jacobiSymbol(g, n) !== -1)
    g++;
  const out = [];
  if (D === -3)
    for (let b = 1n;b <= 40n; b++)
      out.push([0n, b]);
  else if (D === -4)
    for (let a = 1n;a <= 30n; a++)
      out.push([a, 0n]);
  else {
    const H = classPolynomial(D);
    if (!H)
      return out;
    const j = oneRoot(H.map((c) => mod(c, n)), n);
    if (j === null || j === 0n || j === 1728n % n)
      return out;
    const c = j * invMod(1728n - j, n) % n;
    const [a, b] = [3n * c % n, 2n * c % n];
    out.push([a, b], [a * g * g % n, b * g * g % n * g % n]);
  }
  return out;
}
function ecppStep(n, tools) {
  const { certify, partialFactor, state } = tools;
  if (gcd4(n, 6n) !== 1n)
    return { reason: "n is divisible by 2 or 3" };
  const tried = new Set;
  let dead = 0;
  try {
    for (const { D } of discriminantList(state.maxDiscriminant, state.maxClassNumber)) {
      if (state.steps <= 0)
        return { reason: "the search budget for elliptic curve certificates ran out" };
      const tv = cornacchia4(n, D);
      if (!tv)
        continue;
      const [t, v] = tv;
      const traces = [t, -t];
      if (D === -4)
        traces.push(2n * v, -2n * v);
      if (D === -3)
        traces.push((t + 3n * v) / 2n, -(t + 3n * v) / 2n, (t - 3n * v) / 2n, -(t - 3n * v) / 2n);
      let curves = null;
      for (const tr of traces) {
        const m = n + 1n - tr;
        if (tried.has(m))
          continue;
        tried.add(m);
        const { primes } = partialFactor(m, state.rhoBudget);
        const q = primes.reduce((best, [p]) => p > best ? p : best, 0n);
        if (q === m || q < 5n || (isqrt3(q) - 1n) ** 4n <= n)
          continue;
        state.steps--;
        curves ??= cmCurves(n, D);
        const hit = findPoint(n, curves, m, q);
        if (!hit)
          continue;
        const sub = certify(q);
        if (sub.certificate) {
          return { certificate: { n, kind: "elliptic", discriminant: D, a: hit.a, b: hit.b, x: hit.x, y: hit.y, m, q, certificate: sub.certificate } };
        }
        if (++dead >= state.backtrack)
          return { reason: `no certificate for the primes q reached from ${n}` };
      }
    }
  } catch (e) {
    if (e instanceof NotInvertible && e.factor > 1n && e.factor < n)
      return { factor: e.factor };
    throw e;
  }
  return { reason: `no suitable curve with |D| ≤ ${state.maxDiscriminant} and class number ≤ ${state.maxClassNumber}` };
}
function findPoint(n, curves, m, q) {
  const k = m / q;
  for (const [a, b] of curves) {
    if (gcd4(mod(4n * a * a * a + 27n * b * b, n), n) !== 1n)
      continue;
    let found = 0;
    for (let x = 1n;x < 200n && found < 3; x++) {
      const rhs = mod(x * x * x + a * x + b, n);
      const y = sqrtModN(rhs, n);
      if (y === null || y === 0n)
        continue;
      found++;
      const U = ecMul(k, [x, y], a, n);
      if (U === null)
        continue;
      if (ecMul(q, U, a, n) !== null)
        break;
      return { a, b, x, y };
    }
  }
  return null;
}

// ../shelf/numtheory/src/primes.js
var PROVEN_BELOW = 1n << 64n;
var SIEVE_LIMIT = 1e8;
function oddSieve(limit) {
  const n = Math.floor((limit - 1) / 2) + 1;
  const comp = new Uint8Array(n);
  comp[0] = 1;
  for (let i = 1;; i++) {
    const p = 2 * i + 1;
    if (p * p > limit)
      break;
    if (comp[i])
      continue;
    for (let j = (p * p - 1) / 2;j < n; j += p)
      comp[j] = 1;
  }
  return comp;
}
var sieveSize = (x, what) => {
  const n = big(x, what);
  if (n > BigInt(SIEVE_LIMIT))
    refuse4("too-large", `${what} = ${n} is above the sieve's limit of ${SIEVE_LIMIT}`);
  return Number(n);
};
function primes(limit) {
  const L = sieveSize(limit, "limit");
  if (L > 1e7)
    refuse4("too-large", "listing primes stops at 10⁷; primePi counts further");
  if (L < 2)
    return [];
  const comp = oddSieve(L);
  const out = [2n];
  for (let i = 1;i < comp.length; i++)
    if (!comp[i])
      out.push(BigInt(2 * i + 1));
  return out;
}
function primePi(x) {
  const n = big(x, "x");
  if (n < 2n)
    return 0n;
  if (n > 10000000n)
    return meissel(n).pi;
  const comp = oddSieve(Number(n));
  let c = 1;
  for (let i = 1;i < comp.length; i++)
    if (!comp[i])
      c++;
  return BigInt(c);
}
function nthPrime(k) {
  const m = big(k, "k");
  if (m < 1n)
    throw new RangeError("the first prime is nthPrime(1)");
  const K = Number(m);
  const bound = K < 6 ? 15 : Math.ceil(K * (Math.log(K) + Math.log(Math.log(K))));
  if (bound > SIEVE_LIMIT)
    refuse4("too-large", `the ${K}th prime is beyond the sieve's reach`);
  if (K === 1)
    return 2n;
  const comp = oddSieve(bound);
  let c = 1;
  for (let i = 1;i < comp.length; i++)
    if (!comp[i] && ++c === K)
      return BigInt(2 * i + 1);
  throw new Error("unreachable: Rosser's bound");
}
function isPrime(n) {
  const m = big(n, "n");
  if (m < PROVEN_BELOW)
    return isProbablePrime2(m);
  if (!isProbablePrime2(m))
    return false;
  const r = provePrime(m);
  if (r.proven)
    return r.prime;
  refuse4("unproven", `${m} passes the Baillie–PSW test but no certificate was found (${r.reason}); isProbablePrime(n) gives the unproven answer`);
}
function nextPrime(n) {
  let m = big(n, "n");
  if (m < 2n)
    return 2n;
  m += m % 2n === 0n ? 1n : 2n;
  while (!isProbablePrime2(m))
    m += 2n;
  if (m >= PROVEN_BELOW && !isPrime(m))
    return nextPrime(m);
  return m;
}
function prevPrime(n) {
  let m = big(n, "n");
  if (m <= 2n)
    refuse4("bad-argument", "there is no prime below 2");
  if (m === 3n)
    return 2n;
  m -= m % 2n === 0n ? 1n : 2n;
  while (!isProbablePrime2(m))
    m -= 2n;
  if (m >= PROVEN_BELOW && !isPrime(m))
    return prevPrime(m);
  return m;
}
function primesBetween(a, b) {
  const lo = big(a, "a");
  const hi = big(b, "b");
  if (hi >= PROVEN_BELOW)
    refuse4("too-large", "primesBetween works below 2^64, where every answer is proven");
  if (hi - lo > 10000000n)
    refuse4("too-large", "the range is limited to 10⁷ numbers");
  const out = [];
  for (let m = lo < 2n ? 2n : lo;m <= hi; m += m === 2n ? 1n : m % 2n === 0n ? 1n : 2n)
    if (isProbablePrime2(m))
      out.push(m);
  return out;
}
function pollardRho(n, { steps = 1 << 20, seed = 1n } = {}) {
  n = big(n, "n");
  if (n % 2n === 0n)
    return 2n;
  for (let c = seed;c < seed + 20n; c++) {
    let y = 2n;
    let r = 1;
    let q = 1n;
    let g = 1n;
    let x = y;
    let ys = y;
    let used = 0;
    const f = (v) => (v * v + c) % n;
    while (g === 1n && used < steps) {
      x = y;
      for (let i = 0;i < r; i++)
        y = f(y);
      let k = 0;
      while (k < r && g === 1n) {
        ys = y;
        const m = Math.min(128, r - k);
        for (let i = 0;i < m; i++) {
          y = f(y);
          q = q * abs2(x - y) % n;
        }
        g = gcd4(q, n);
        k += m;
        used += m;
      }
      r *= 2;
    }
    if (g === n) {
      do {
        ys = f(ys);
        g = gcd4(abs2(x - ys), n);
      } while (g === 1n);
    }
    if (g !== 1n && g !== n)
      return g;
    if (used >= steps)
      return null;
  }
  return null;
}
function pollardPm1(n, bound = 1e5) {
  n = big(n, "n");
  const B = Number(big(bound, "bound"));
  if (B > 1e7)
    refuse4("too-large", "keep the bound at 10⁷ or below");
  let a = 2n;
  const ps = B >= 2 ? primes(B) : [];
  for (const p of ps) {
    let pk = p;
    while (pk * p <= BigInt(B))
      pk *= p;
    a = powmod(a, pk, n);
  }
  const g = gcd4(a - 1n, n);
  return g === 1n || g === n ? null : g;
}
function trialDivide(n, limit = 1e5) {
  let m = abs2(big(n, "n"));
  const found = new Map;
  const add = (p) => found.set(p, (found.get(p) ?? 0) + 1);
  for (const p of [2n, 3n, 5n])
    while (m % p === 0n)
      add(p), m /= p;
  const L = BigInt(limit);
  const steps = [4n, 2n, 4n, 2n, 4n, 6n, 2n, 6n];
  for (let p = 7n, i = 0;p < L && p * p <= m; p += steps[i++ & 7])
    while (m % p === 0n)
      add(p), m /= p;
  if (m > 1n && m < L * L) {
    add(m);
    m = 1n;
  }
  return { found, rest: m };
}
function factor(n, { prove = true, effort = 1 } = {}) {
  const m = big(n, "n");
  if (m === 0n)
    refuse4("bad-argument", "0 has no factorisation");
  const { found, rest } = trialDivide(m);
  const stack = rest > 1n ? [rest] : [];
  while (stack.length) {
    const x = stack.pop();
    if (x === 1n)
      continue;
    if (isProbablePrime2(x)) {
      found.set(x, (found.get(x) ?? 0) + 1);
      continue;
    }
    const r = iroot2(x, 2);
    if (r * r === x) {
      stack.push(r, r);
      continue;
    }
    let d = pollardRho(x, { steps: 1 << 19 });
    if (!d)
      d = pollardPm1(x, 1e5);
    for (const [B1, curves] of ECM_LEVELS) {
      if (d)
        break;
      d = ecm(x, { B1, curves: Math.ceil(curves * effort) });
    }
    if (!d)
      refuse4("too-hard", `could not split ${x} with rho, p − 1 or the elliptic curve method; its prime factors are probably above 25 digits`);
    stack.push(d, x / d);
  }
  return [...found].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([prime, exponent]) => ({ prime, exponent, proven: prime < PROVEN_BELOW || (prove ? provePrime(prime).proven : false) }));
}
function formatFactors(fs) {
  if (!fs.length)
    return "1";
  return fs.map(({ prime, exponent }) => exponent === 1 ? `${prime}` : `${prime}^${exponent}`).join(" · ");
}
var ECM_LEVELS = [[2000, 30], [11000, 90], [50000, 120]];
var SMALL = 1n << 32n;
function partialFactor(m, budget) {
  const { found, rest } = trialDivide(m, 1e5);
  const done = [...found];
  const stack = rest > 1n ? [rest] : [];
  let left = rest > 1n ? [] : [];
  while (stack.length) {
    const x = stack.pop();
    if (isProbablePrime2(x)) {
      const k = done.findIndex(([q]) => q === x);
      if (k >= 0)
        done[k][1]++;
      else
        done.push([x, 1]);
      continue;
    }
    const d = pollardRho(x, { steps: budget }) ?? pollardPm1(x, 20000);
    if (d)
      stack.push(d, x / d);
    else
      left.push(x);
  }
  return { primes: done, rest: left.reduce((a, b) => a * b, 1n) };
}
function provePrime(n, { budget = 1 << 18, elliptic = true, maxDiscriminant = 5000, maxClassNumber = 12 } = {}) {
  const N = big(n, "n");
  if (N < 2n)
    return { n: N, prime: false, proven: true, reason: "below 2" };
  const td = trialDivide(N, 1000);
  if (td.found.size && !(td.found.size === 1 && td.found.has(N)))
    return { n: N, prime: false, proven: true, factor: [...td.found.keys()][0] };
  if (N < SMALL) {
    const p = isProbablePrime2(N);
    if (!p)
      return { n: N, prime: false, proven: true, factor: smallFactor(N) };
    return { n: N, prime: true, proven: true, certificate: { n: N, kind: "small" } };
  }
  if (!isProbablePrime2(N)) {
    for (let a = 2n;a < 200n; a++)
      if (millerRabinWitness(N, a))
        return { n: N, prime: false, proven: true, witness: a };
    const d = pollardRho(N, { steps: budget });
    if (d)
      return { n: N, prime: false, proven: true, factor: d };
    return { n: N, prime: false, proven: false, reason: "fails Baillie–PSW, but no Miller–Rabin witness below 200 and no factor was found" };
  }
  const state = elliptic ? { steps: 4000, backtrack: 4, rhoBudget: 1 << 12, maxDiscriminant, maxClassNumber } : null;
  const cert = certify(N, budget, 0, state);
  if (cert.certificate)
    return { n: N, prime: true, proven: true, certificate: cert.certificate };
  if (cert.witness)
    return { n: N, prime: false, proven: true, witness: cert.witness };
  if (cert.factor)
    return { n: N, prime: false, proven: true, factor: cert.factor };
  return { n: N, prime: true, proven: false, reason: cert.reason };
}
function smallFactor(n) {
  for (let p = 2n;p * p <= n; p += p === 2n ? 1n : 2n)
    if (n % p === 0n)
      return p;
  return n;
}
function millerRabinWitness(n, a) {
  n = big(n, "n");
  a = big(a, "a");
  if (n % 2n === 0n)
    return n !== 2n;
  let d = n - 1n;
  let s = 0;
  while (d % 2n === 0n) {
    d /= 2n;
    s++;
  }
  let x = powmod(a, d, n);
  if (x === 1n || x === n - 1n || x === 0n)
    return false;
  for (let i = 1;i < s; i++) {
    x = x * x % n;
    if (x === n - 1n)
      return false;
  }
  return true;
}
function certify(n, budget, depth, state) {
  if (n < SMALL)
    return isProbablePrime2(n) ? { certificate: { n, kind: "small" } } : { reason: `${n} is not prime` };
  if (depth > 1500)
    return { reason: "the chain of certificates is too deep" };
  const r = certifyMinusOne(n, budget, depth, state);
  if (r.certificate || r.witness || r.factor || !state)
    return r;
  const e = ecppStep(n, { certify: (q) => certify(q, Math.min(budget, 1 << 12), depth + 1, state), partialFactor, state });
  if (e.certificate || e.factor)
    return e;
  return { reason: `${r.reason}; ${e.reason}` };
}
function certifyMinusOne(n, budget, depth, state) {
  const m = n - 1n;
  const { primes: qs } = partialFactor(m, budget);
  qs.sort((a, b) => a[0] < b[0] ? -1 : 1);
  const usable = [];
  let F = 1n;
  for (const [q, e] of qs) {
    const sub = certify(q, budget, depth + 1, state);
    if (!sub.certificate)
      continue;
    let base = null;
    for (let a = 2n;a < 2000n; a++) {
      if (powmod(a, m, n) !== 1n)
        return { witness: a };
      if (gcd4(powmod(a, m / q, n) - 1n, n) === 1n) {
        base = a;
        break;
      }
    }
    if (base === null)
      continue;
    usable.push({ q, e, a: base, certificate: sub.certificate });
    F *= q ** BigInt(e);
    if ((F + 1n) * (F + 1n) > n)
      break;
  }
  const R = m / F;
  if ((F + 1n) * (F + 1n) > n)
    return { certificate: { n, kind: "pocklington", F, R, factors: usable } };
  if (F * F * F > n) {
    const c2 = R / F;
    const c1 = R % F;
    const disc = c1 * c1 - 4n * c2;
    if (!(disc >= 0n && isqrt3(disc) ** 2n === disc))
      return { certificate: { n, kind: "bls", F, R, c1, c2, factors: usable } };
    const a = (c1 + isqrt3(disc)) / 2n;
    return { factor: a * F + 1n };
  }
  return { reason: `only ${F.toString(2).length} of the ${n.toString(2).length} bits of n − 1 could be factored and certified (a third are needed)` };
}

// ../shelf/numtheory/src/verify.js
var pw = (a, e, m) => {
  let r = 1n % m;
  a %= m;
  if (a < 0n)
    a += m;
  while (e > 0n) {
    if (e & 1n)
      r = r * a % m;
    a = a * a % m;
    e >>= 1n;
  }
  return r;
};
var g4 = (a, b) => {
  if (a < 0n)
    a = -a;
  if (b < 0n)
    b = -b;
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var sq = (n) => {
  if (n < 2n)
    return n;
  let x = n;
  let y = (x + 1n) / 2n;
  while (y < x) {
    x = y;
    y = (x + n / x) / 2n;
  }
  return x;
};
function curveAdd(P, Q, a, n) {
  if (P === null)
    return Q;
  if (Q === null)
    return P;
  const [x1, y1] = P;
  const [x2, y2] = Q;
  let num;
  let den;
  if (x1 === x2) {
    if ((y1 + y2) % n === 0n)
      return null;
    if (y1 !== y2)
      fail("two points with the same x and unrelated y: n is composite");
    num = 3n * x1 * x1 + a;
    den = 2n * y1;
  } else {
    num = y2 - y1;
    den = x2 - x1;
  }
  den = (den % n + n) % n;
  let [r0, r1, s0, s1] = [n, den, 0n, 1n];
  while (r1) {
    const q = r0 / r1;
    [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
  }
  if (r0 !== 1n)
    fail("a divisor in the curve arithmetic shares a factor with n");
  const lam = (num * s0 % n + n) % n;
  const x3 = ((lam * lam - x1 - x2) % n + n) % n;
  const y3 = ((lam * (x1 - x3) - y1) % n + n) % n;
  return [x3, y3];
}
function curveMul(k, P, a, n) {
  let R = null;
  for (const bit of k.toString(2)) {
    R = curveAdd(R, R, a, n);
    if (bit === "1")
      R = curveAdd(R, P, a, n);
  }
  return R;
}
function checkElliptic(c, depth) {
  const { n, a, b, x, y, m, q } = c;
  for (const v of [a, b, x, y, m, q])
    if (typeof v !== "bigint")
      fail("an elliptic certificate needs BigInt a, b, x, y, m and q");
  if (g4(n, 6n) !== 1n)
    fail("n is divisible by 2 or 3");
  for (const v of [a, b, x, y])
    if (v < 0n || v >= n)
      fail("a, b, x and y must be residues mod n");
  if ((y * y - (x * x * x + a * x + b)) % n !== 0n)
    fail("the point is not on the curve");
  if (g4((4n * a * a * a + 27n * b * b) % n, n) !== 1n)
    fail("the discriminant of the curve is not a unit mod n");
  if (q < 2n || m % q !== 0n)
    fail("q does not divide m");
  const s = sq(q);
  if (s < 2n || (s - 1n) ** 4n <= n)
    fail("q does not exceed (n^(1/4) + 1)²");
  if (!c.certificate || c.certificate.n !== q)
    fail(`the prime ${q} has no certificate of its own`);
  check(c.certificate, depth + 1);
  const U = curveMul(m / q, [x, y], a, n);
  if (U === null)
    fail("(m/q)·P is the point at infinity");
  if (curveMul(q, U, a, n) !== null)
    fail("m·P is not the point at infinity");
}
function verifyCertificate(cert) {
  try {
    check(cert, 0);
    return { valid: true };
  } catch (e) {
    if (e instanceof Invalid)
      return { valid: false, reason: e.message };
    throw e;
  }
}

class Invalid extends Error {
}
var fail = (m) => {
  throw new Invalid(m);
};
function check(c, depth) {
  if (!c || typeof c !== "object" || typeof c.n !== "bigint")
    fail("a certificate is an object with a BigInt n");
  if (depth > 2000)
    fail("the certificate is nested too deeply");
  const n = c.n;
  if (n < 2n)
    fail(`${n} is below 2`);
  if (c.kind === "small") {
    if (n >= 1n << 32n)
      fail(`${n} is too large for a trial-division certificate`);
    for (let p = 2n;p * p <= n; p += p === 2n ? 1n : 2n)
      if (n % p === 0n)
        fail(`${p} divides ${n}`);
    return;
  }
  if (c.kind === "elliptic")
    return checkElliptic(c, depth);
  if (c.kind !== "pocklington" && c.kind !== "bls")
    fail(`unknown kind ${c.kind}`);
  const m = n - 1n;
  if (!Array.isArray(c.factors) || !c.factors.length)
    fail("no factors of n − 1 are given");
  let F = 1n;
  for (const f of c.factors) {
    const { q, e, a } = f;
    if (typeof q !== "bigint" || typeof a !== "bigint" || !Number.isInteger(e) || e < 1)
      fail("each factor needs q, e and a");
    if (!f.certificate || f.certificate.n !== q)
      fail(`the factor ${q} has no certificate of its own`);
    check(f.certificate, depth + 1);
    F *= q ** BigInt(e);
    if (pw(a, m, n) !== 1n)
      fail(`${a}^(n−1) is not 1 mod n`);
    if (g4(pw(a, m / q, n) - 1n, n) !== 1n)
      fail(`gcd(${a}^((n−1)/${q}) − 1, n) is not 1`);
  }
  if (F !== c.F)
    fail("F is not the product of the certified prime powers");
  if (m % F !== 0n || m / F !== c.R)
    fail("n − 1 is not F·R");
  if (c.kind === "pocklington") {
    if ((F + 1n) * (F + 1n) <= n)
      fail("(F + 1)² does not exceed n");
    return;
  }
  if (F * F * F <= n)
    fail("F³ does not exceed n");
  const { c1, c2 } = c;
  if (typeof c1 !== "bigint" || typeof c2 !== "bigint" || c1 < 0n || c1 >= F || c2 < 1n)
    fail("c1 and c2 are out of range");
  if (c.R !== c2 * F + c1)
    fail("R is not c2·F + c1");
  const d = c1 * c1 - 4n * c2;
  if (d >= 0n && sq(d) ** 2n === d)
    fail("c1² − 4·c2 is a square, so n is composite");
}
function verifyComposite(n, { factor, witness } = {}) {
  if (typeof n !== "bigint" || n < 4n)
    return { valid: false, reason: "n must be a BigInt ≥ 4" };
  if (factor !== undefined) {
    if (factor > 1n && factor < n && n % factor === 0n)
      return { valid: true };
    return { valid: false, reason: `${factor} is not a proper factor of ${n}` };
  }
  if (witness !== undefined) {
    if (n % 2n === 0n)
      return { valid: true };
    let d = n - 1n;
    let s = 0;
    while (d % 2n === 0n) {
      d /= 2n;
      s++;
    }
    let x = pw(witness, d, n);
    if (x === 1n || x === n - 1n)
      return { valid: false, reason: `${witness} is not a witness` };
    for (let i = 1;i < s; i++) {
      x = x * x % n;
      if (x === n - 1n)
        return { valid: false, reason: `${witness} is not a witness` };
    }
    return { valid: true };
  }
  return { valid: false, reason: "give a factor or a witness" };
}

// ../shelf/numtheory/src/schoof.js
function divisionPolynomials(A, B, p, N) {
  const m = (c) => (c % p + p) % p;
  const mul2 = (a, b) => mul(a, b, p);
  const f = [[], [1n], [1n]];
  f[3] = pol([-A * A, 12n * B, 6n * A, 0n, 3n], p);
  f[4] = pol([2n * (-8n * B * B - A * A * A), -8n * A * B, -10n * A * A, 40n * B, 10n * A, 0n, 2n], p);
  const F = pol([4n * m(B), 4n * m(A), 0n, 4n], p);
  const F2 = mul2(F, F);
  const cube = (a) => mul2(a, mul2(a, a));
  for (let n = 5;n <= N; n++) {
    const k = n >> 1;
    if (n % 2) {
      const a = mul2(f[k + 2], cube(f[k]));
      const b = mul2(f[k - 1], cube(f[k + 1]));
      f[n] = k % 2 === 0 ? sub(mul2(F2, a), b, p) : sub(a, mul2(F2, b), p);
    } else {
      f[n] = mul2(f[k], sub(mul2(f[k + 2], mul2(f[k - 1], f[k - 1])), mul2(f[k - 2], mul2(f[k + 1], f[k + 1])), p));
    }
  }
  return f.slice(0, N + 1);
}
function traceModL(A, B, p, l, h) {
  const mulm = (a, b) => mulmod(a, b, h, p);
  const fx = rem(pol([B, A, 0n, 1n], p), h, p);
  const neg = (a) => sub([], a, p);
  const add2 = (S, T) => {
    if (S === null)
      return T;
    if (T === null)
      return S;
    let L;
    if (eq(S.X, T.X)) {
      if (!eq(S.Y, T.Y)) {
        if (eq(S.Y, neg(T.Y)))
          return null;
        throw new ZeroDivisor(gcd(sub(S.Y, T.Y, p), h, p));
      }
      if (!S.Y.length)
        return null;
      const den = scale(mulm(fx, S.Y), 2n, p);
      const num = add(scale(mulm(S.X, S.X), 3n, p), pol([A], p), p);
      L = mulm(num, inverse3(den, h, p));
    } else {
      L = mulm(sub(T.Y, S.Y, p), inverse3(sub(T.X, S.X, p), h, p));
    }
    const X = sub(sub(mulm(fx, mulm(L, L)), S.X, p), T.X, p);
    const Y = sub(mulm(L, sub(S.X, X, p)), S.Y, p);
    return { X, Y };
  };
  const same = (S, T) => S === null || T === null ? S === T : eq(S.X, T.X) && eq(S.Y, T.Y);
  const xp = powmod2([0n, 1n], p, h, p);
  const yp = powmod2(fx, (p - 1n) / 2n, h, p);
  const xpp = powmod2(xp, p, h, p);
  const ypp = mulm(powmod2(yp, p, h, p), yp);
  let Q = null;
  const base = { X: rem([0n, 1n], h, p), Y: rem([1n], h, p) };
  const k = Number(p % BigInt(l));
  for (const bit of k.toString(2)) {
    Q = add2(Q, Q);
    if (bit === "1")
      Q = add2(Q, base);
  }
  const S = add2({ X: xpp, Y: ypp }, Q);
  const phi = { X: xp, Y: yp };
  let T = null;
  for (let tau = 0;tau < l; tau++) {
    if (same(S, T))
      return tau;
    T = add2(T, phi);
  }
  throw new Error("Schoof: no trace matched; this should not happen");
}
function schoofTrace(A, B, p, { log } = {}) {
  const f = pol([B, A, 0n, 1n], p);
  const g = gcd(sub(powmod2([0n, 1n], p, f, p), [0n, 1n], p), f, p);
  let t = deg(g) >= 1 ? 0n : 1n;
  let M = 2n;
  log?.push({ l: 2, t: Number(t) });
  const ls = [];
  for (let l = 3n, prod = 2n;prod * prod <= 16n * p; l += 2n) {
    if (l === p || [3n, 5n, 7n, 11n, 13n].some((q) => q < l && l % q === 0n) || isComposite(l))
      continue;
    ls.push(Number(l));
    prod *= l;
  }
  const psi = ls.length ? divisionPolynomials(A, B, p, ls[ls.length - 1]) : [];
  for (const l of ls) {
    let h = psi[l];
    h = scale(h, invMod(h[h.length - 1], p), p);
    let tl;
    for (;; ) {
      try {
        tl = traceModL(A, B, p, l, h);
        break;
      } catch (e) {
        if (!(e instanceof ZeroDivisor) || deg(e.divisor) < 1 || deg(e.divisor) >= deg(h))
          throw e;
        h = e.divisor;
      }
    }
    log?.push({ l, t: tl });
    const L = BigInt(l);
    const inv = invMod(M % L, L);
    t = t + M * (((BigInt(tl) - t) % L + L) * inv % L);
    M *= L;
  }
  t %= M;
  if (t > M / 2n)
    t -= M;
  return t;
}
function isComposite(l) {
  for (let d = 3n;d * d <= l; d += 2n)
    if (l % d === 0n)
      return true;
  return false;
}

// ../shelf/numtheory/src/elliptic.js
var INF = Object.freeze({ infinity: true });
var R = (n) => new Rational(BigInt(n));
var QQ = {
  zero: R(0),
  one: R(1),
  int: (n) => R(n),
  from: (x, what) => rat(x, what),
  add: (a, b) => a.add(b),
  sub: (a, b) => a.subtract(b),
  mul: (a, b) => a.multiply(b),
  neg: (a) => a.negate(),
  inv: (a) => a.reciprocal(),
  eq: (a, b) => a.equals(b),
  isZero: (a) => a.numerator === 0n
};
var FF = (p) => ({
  zero: 0n,
  one: 1n % p,
  int: (n) => mod(BigInt(n), p),
  from: (x, what) => {
    if (typeof x === "bigint")
      return mod(x, p);
    if (typeof x === "number" || typeof x === "string" && /^\s*[-+]?\d+\s*$/.test(x))
      return mod(big(x, what), p);
    const q = rat(x, what);
    if (q.denominator % p === 0n)
      refuse4("bad-argument", `${what} = ${q} has a denominator divisible by ${p}`);
    return mod(q.numerator * invMod(q.denominator, p), p);
  },
  add: (a, b) => (a + b) % p,
  sub: (a, b) => mod(a - b, p),
  mul: (a, b) => a * b % p,
  neg: (a) => a === 0n ? 0n : p - a,
  inv: (a) => invMod(a, p),
  eq: (a, b) => a === b,
  isZero: (a) => a === 0n
});
var onlyQ = (E, what) => {
  if (E.modulus !== null)
    refuse4("bad-argument", `${what} is for curves over Q; this curve is over F_${E.modulus}`);
};
var onlyFp = (E, what) => {
  if (E.modulus === null)
    refuse4("bad-argument", `${what} is for curves over F_p; reduce with curve.modulo(p) first`);
};

class EllipticCurve {
  constructor(a, K, modulus) {
    this.K = K;
    this.modulus = modulus;
    [this.a1, this.a2, this.a3, this.a4, this.a6] = a;
    const { add, sub, mul, int } = K;
    const { a1, a2, a3, a4, a6 } = this;
    const sq = (x) => mul(x, x);
    this.b2 = add(sq(a1), mul(int(4), a2));
    this.b4 = add(mul(int(2), a4), mul(a1, a3));
    this.b6 = add(sq(a3), mul(int(4), a6));
    this.b8 = sub(add(add(mul(sq(a1), a6), mul(int(4), mul(a2, a6))), mul(a2, sq(a3))), add(mul(a1, mul(a3, a4)), sq(a4)));
    const { b2, b4, b6, b8 } = this;
    this.c4 = sub(sq(b2), mul(int(24), b4));
    this.c6 = sub(add(K.neg(mul(b2, sq(b2))), mul(int(36), mul(b2, b4))), mul(int(216), b6));
    this.discriminant = add(sub(sub(K.neg(mul(sq(b2), b8)), mul(int(8), mul(b4, sq(b4)))), mul(int(27), sq(b6))), mul(int(9), mul(b2, mul(b4, b6))));
    if (K.isZero(this.discriminant))
      refuse4("singular", "the discriminant is 0: the cubic has a node or a cusp, so this is not an elliptic curve");
    this.j = mul(mul(this.c4, sq(this.c4)), K.inv(this.discriminant));
    this.infinity = INF;
    this._cache = {};
    Object.freeze(this);
  }
  get field() {
    return this.modulus === null ? "Q" : `F_${this.modulus}`;
  }
  get coefficients() {
    return [this.a1, this.a2, this.a3, this.a4, this.a6];
  }
  get isShort() {
    const z = this.K.isZero;
    return z(this.a1) && z(this.a2) && z(this.a3);
  }
  toString() {
    const t = (c, m) => {
      if (this.K.isZero(c))
        return "";
      const s = c.toString();
      const neg = s.startsWith("-");
      const body = neg ? s.slice(1) : s;
      return ` ${neg ? "−" : "+"} ${body === "1" && m ? "" : body}${m}`;
    };
    const lhs = `y²${t(this.a1, "xy")}${t(this.a3, "y")}`;
    const rhs = `x³${t(this.a2, "x²")}${t(this.a4, "x")}${t(this.a6, "")}`;
    return `${lhs} = ${rhs}${this.modulus === null ? "" : ` over F_${this.modulus}`}`;
  }
  _pt(P) {
    if (P === null || P === undefined || P.infinity)
      return INF;
    if (Array.isArray(P))
      return this.point(P[0], P[1]);
    if (Object.isFrozen(P) && this._isElt(P.x) && this._isElt(P.y))
      return P;
    return this.point(P.x, P.y);
  }
  _isElt(v) {
    return this.modulus === null ? v instanceof Rational : typeof v === "bigint" && v >= 0n && v < this.modulus;
  }
  point(x, y) {
    const P = Object.freeze({ x: this.K.from(x, "x"), y: this.K.from(y, "y") });
    if (!this._on(P))
      refuse4("not-on-curve", `(${P.x}, ${P.y}) is not on ${this}`);
    return P;
  }
  _on(P) {
    const { add, mul } = this.K;
    const { x, y } = P;
    const lhs = add(mul(y, y), add(mul(this.a1, mul(x, y)), mul(this.a3, y)));
    const rhs = add(mul(add(mul(add(x, this.a2), x), this.a4), x), this.a6);
    return this.K.eq(lhs, rhs);
  }
  has(P) {
    if (P === null || P === undefined || P.infinity)
      return true;
    const [x, y] = Array.isArray(P) ? P : [P.x, P.y];
    return this._on({ x: this.K.from(x, "x"), y: this.K.from(y, "y") });
  }
  equal(P, Q) {
    P = this._pt(P);
    Q = this._pt(Q);
    if (P.infinity || Q.infinity)
      return Boolean(P.infinity && Q.infinity);
    return this.K.eq(P.x, Q.x) && this.K.eq(P.y, Q.y);
  }
  neg(P) {
    P = this._pt(P);
    if (P.infinity)
      return INF;
    const K = this.K;
    return Object.freeze({ x: P.x, y: K.sub(K.neg(P.y), K.add(K.mul(this.a1, P.x), this.a3)) });
  }
  add(P, Q) {
    P = this._pt(P);
    Q = this._pt(Q);
    if (P.infinity)
      return Q;
    if (Q.infinity)
      return P;
    const K = this.K;
    const { add, sub, mul, int } = K;
    const { a1, a2, a3, a4, a6 } = this;
    const [x1, y1, x2, y2] = [P.x, P.y, Q.x, Q.y];
    let lam;
    let nu;
    if (K.eq(x1, x2)) {
      if (K.isZero(add(add(y1, y2), add(mul(a1, x1), a3))))
        return INF;
      const di = K.inv(add(add(mul(int(2), y1), mul(a1, x1)), a3));
      lam = mul(sub(add(add(mul(int(3), mul(x1, x1)), mul(int(2), mul(a2, x1))), a4), mul(a1, y1)), di);
      nu = mul(sub(add(add(K.neg(mul(x1, mul(x1, x1))), mul(a4, x1)), mul(int(2), a6)), mul(a3, y1)), di);
    } else {
      const di = K.inv(sub(x2, x1));
      lam = mul(sub(y2, y1), di);
      nu = mul(sub(mul(y1, x2), mul(y2, x1)), di);
    }
    const x3 = sub(sub(sub(add(mul(lam, lam), mul(a1, lam)), a2), x1), x2);
    const y3 = sub(sub(K.neg(mul(add(lam, a1), x3)), nu), a3);
    return Object.freeze({ x: x3, y: y3 });
  }
  sub(P, Q) {
    return this.add(P, this.neg(Q));
  }
  double(P) {
    return this.add(P, P);
  }
  mul(k, P) {
    let n = big(k, "k");
    P = this._pt(P);
    if (n < 0n) {
      n = -n;
      P = this.neg(P);
    }
    let Rr = INF;
    if (n === 0n || P.infinity)
      return Rr;
    const bits = n.toString(2);
    for (let i = 0;i < bits.length; i++) {
      Rr = this.add(Rr, Rr);
      if (bits[i] === "1")
        Rr = this.add(Rr, P);
    }
    return Rr;
  }
  order(P) {
    P = this._pt(P);
    if (P.infinity)
      return 1n;
    if (this.modulus === null) {
      let Q = P;
      for (let k = 1n;k <= 12n; k++) {
        if (Q.infinity)
          return k;
        Q = this.add(Q, P);
      }
      return Infinity;
    }
    let n = this.count();
    for (const { prime } of factor(n))
      while (n % prime === 0n && this.mul(n / prime, P).infinity)
        n /= prime;
    return n;
  }
  get isIntegral() {
    onlyQ(this, "isIntegral");
    return this.coefficients.every((c) => c.denominator === 1n);
  }
  shortModel() {
    onlyQ(this, "shortModel");
    if (this._cache.short)
      return this._cache.short;
    let A = this.c4.multiply(R(-27));
    let B = this.c6.multiply(R(-54));
    const d = lcm3(A.denominator, B.denominator);
    let [An, Bn] = [A.numerator * (d ** 4n / A.denominator), B.numerator * (d ** 6n / B.denominator)];
    let s = new Rational(d, 1n);
    for (const p of [2n, 3n]) {
      while (An % p ** 4n === 0n && Bn % p ** 6n === 0n) {
        An /= p ** 4n;
        Bn /= p ** 6n;
        s = s.divide(R(p));
      }
    }
    const curve = new EllipticCurve([R(0), R(0), R(0), R(An), R(Bn)], QQ, null);
    const s2 = s.multiply(s);
    const s3 = s2.multiply(s);
    const to = (P) => {
      P = this._pt(P);
      if (P.infinity)
        return INF;
      const X = s2.multiply(P.x.multiply(R(36)).add(this.b2.multiply(R(3))));
      const Y = s3.multiply(R(108)).multiply(P.y.multiply(R(2)).add(this.a1.multiply(P.x)).add(this.a3));
      return curve.point(X, Y);
    };
    const from = (P) => {
      P = curve._pt(P);
      if (P.infinity)
        return INF;
      const x = P.x.divide(s2).subtract(this.b2.multiply(R(3))).divide(R(36));
      const y = P.y.divide(s3.multiply(R(108))).subtract(this.a1.multiply(x)).subtract(this.a3).divide(R(2));
      return this.point(x, y);
    };
    return this._cache.short = Object.freeze({ curve, A: An, B: Bn, to, from });
  }
  minimalModel() {
    onlyQ(this, "minimalModel");
    if (this._cache.minimal)
      return this._cache.minimal;
    const w = this.coefficients.reduce((m, c) => lcm3(m, c.denominator), 1n);
    const c4 = this.c4.numerator * w ** 4n / this.c4.denominator;
    const c6 = this.c6.numerator * w ** 6n / this.c6.denominator;
    const g = gcd4(c4, c6);
    const cap = (p) => {
      const v4 = c4 === 0n ? Infinity : Math.floor(val(c4, p) / 4);
      const v6 = c6 === 0n ? Infinity : Math.floor(val(c6, p) / 6);
      return Math.min(v4, v6);
    };
    let u = 1n;
    if (g > 1n) {
      for (const { prime } of factor(g))
        if (prime > 3n)
          u *= prime ** BigInt(cap(prime));
    }
    const attempt = (uu) => reducedFrom(c4 / uu ** 4n, c6 / uu ** 6n);
    for (const p of [2n, 3n]) {
      let d = cap(p);
      while (d > 0 && !attempt(u * p ** BigInt(d)))
        d--;
      u *= p ** BigInt(d);
    }
    const model = attempt(u);
    if (!model)
      throw new Error("minimalModel: no integral model found; this should not happen");
    const curve = new EllipticCurve(model.map(R), QQ, null);
    const uq = new Rational(u, w);
    const s = uq.multiply(curve.a1).subtract(this.a1).divide(R(2));
    const r = uq.pow(2).multiply(curve.a2).subtract(this.a2).add(s.multiply(this.a1)).add(s.multiply(s)).divide(R(3));
    const t = uq.pow(3).multiply(curve.a3).subtract(this.a3).subtract(r.multiply(this.a1)).divide(R(2));
    const [u2, u3] = [uq.pow(2), uq.pow(3)];
    const to = (P) => {
      P = this._pt(P);
      if (P.infinity)
        return INF;
      const x = P.x.subtract(r).divide(u2);
      return curve.point(x, P.y.subtract(t).subtract(u2.multiply(s).multiply(x)).divide(u3));
    };
    const from = (P) => {
      P = curve._pt(P);
      if (P.infinity)
        return INF;
      return this.point(u2.multiply(P.x).add(r), u3.multiply(P.y).add(u2.multiply(s).multiply(P.x)).add(t));
    };
    return this._cache.minimal = Object.freeze({ curve, u: uq, r, s, t, to, from });
  }
  badPrimes() {
    onlyQ(this, "badPrimes");
    return factor(this.minimalModel().curve.discriminant.numerator).map((f) => f.prime);
  }
  reduction(p) {
    onlyQ(this, "reduction");
    p = big(p, "p");
    if (p < 2n || !isProbablePrime2(p))
      refuse4("bad-argument", `${p} is not a prime`);
    const E = this.minimalModel().curve;
    const v = val(E.discriminant.numerator, p);
    if (v === 0)
      return { prime: p, type: "good", discriminantValuation: 0, conductorExponent: 0 };
    const c4 = E.c4.numerator;
    if (mod(c4, p) !== 0n) {
      const split = p <= 3n ? nodeIsSplit(E, p) : legendreSymbol(-E.c6.numerator, p) === 1;
      return { prime: p, type: "multiplicative", split, discriminantValuation: v, conductorExponent: 1 };
    }
    return { prime: p, type: "additive", discriminantValuation: v, conductorExponent: p >= 5n ? 2 : null };
  }
  conductor() {
    onlyQ(this, "conductor");
    let N = 1n;
    for (const p of this.badPrimes()) {
      const e = this.reduction(p).conductorExponent;
      if (e === null)
        refuse4("too-hard", `the reduction at ${p} is additive; its conductor exponent needs Tate's algorithm, which is not implemented`);
      N *= p ** BigInt(e);
    }
    return N;
  }
  modulo(p) {
    onlyQ(this, "modulo");
    p = big(p, "p");
    return ellipticCurve(this.coefficients, { mod: p });
  }
  torsion() {
    onlyQ(this, "torsion");
    if (this._cache.torsion)
      return this._cache.torsion;
    const { curve: S, A, B, from } = this.shortModel();
    const D = abs2(4n * A ** 3n + 27n * B ** 2n);
    let ys = [1n];
    for (const { prime, exponent } of factor(D)) {
      const next = [];
      for (const y of ys)
        for (let e = 0, q = 1n;2 * e <= exponent; e++, q *= prime)
          next.push(y * q);
      ys = next;
    }
    ys.push(0n);
    const found = [INF];
    for (const y of ys) {
      for (const x of integerCubicRoots(A, B - y * y)) {
        for (const yy of y === 0n ? [0n] : [y, -y]) {
          const P = S.point(x, yy);
          if (S.order(P) !== Infinity)
            found.push(P);
        }
      }
    }
    const order = found.length;
    const ords = found.map((P) => S.order(P));
    const twos = ords.filter((o) => o === 2n).length;
    let structure;
    let gens;
    if (twos === 3) {
      const m = BigInt(order / 2);
      structure = [2, order / 2];
      const g1 = found[ords.indexOf(m)];
      const inside = S.mul(m / 2n, g1);
      const g2 = found.find((P, i) => ords[i] === 2n && !S.equal(P, inside));
      gens = [g2, g1];
    } else {
      structure = [order];
      gens = order === 1 ? [] : [found[ords.indexOf(BigInt(order))]];
    }
    const mazur = twos === 3 ? [4, 8, 12, 16].includes(order) : order <= 12 && order !== 11;
    if (!mazur || gens.includes(undefined))
      throw new Error(`torsion: a group of order ${order} contradicts Mazur's theorem; this should not happen`);
    const sortKey = (P) => P.infinity ? -1 : 0;
    const points = found.map(from).sort((P, Q) => sortKey(P) - sortKey(Q) || P.x.compareTo(Q.x) || P.y.compareTo(Q.y));
    return this._cache.torsion = Object.freeze({ order, structure, points, generators: gens.map(from) });
  }
  naiveHeight(P) {
    onlyQ(this, "naiveHeight");
    P = this._pt(P);
    if (P.infinity)
      return 1n;
    const a = abs2(P.x.numerator);
    return a > P.x.denominator ? a : P.x.denominator;
  }
  height(P, { doublings = 6 } = {}) {
    onlyQ(this, "height");
    if (!Number.isInteger(doublings) || doublings < 0 || doublings > 12)
      throw new RangeError("doublings must be a whole number from 0 to 12");
    P = this._pt(P);
    if (this.order(P) !== Infinity)
      return { lower: R(0), upper: R(0), exact: true };
    const { curve: S, to } = this.shortModel();
    const { lo, hi } = S._heightConstants();
    let Q = to(P);
    for (let i = 0;i < doublings; i++)
      Q = S.double(Q);
    const [l0, l1] = lnBounds(S.naiveHeight(Q));
    const scale = R(4n ** BigInt(doublings));
    const lower = l0.add(lo.divide(R(3))).divide(scale);
    const upper = l1.add(hi.divide(R(3))).divide(scale);
    return { lower: lower.numerator < 0n ? R(0) : lower, upper, exact: false };
  }
  _heightConstants() {
    if (this._cache.hc)
      return this._cache.hc;
    const A = this.a4.numerator;
    const B = this.a6.numerator;
    const Phi = [A * A, -8n * B, -2n * A, 0n, 1n];
    const Psi = [4n * B, 4n * A, 0n, 4n, 0n];
    const norm = (v) => v.reduce((s, c) => s + abs2(c), 0n);
    const kappa = norm(Phi) > norm(Psi) ? norm(Phi) : norm(Psi);
    const solveFor = (target) => {
      const M = Array.from({ length: 8 }, (_, k) => {
        const row = [];
        for (let i = 0;i < 4; i++)
          row.push(R(Phi[k - i] ?? 0n));
        for (let i = 0;i < 4; i++)
          row.push(R(Psi[k - i] ?? 0n));
        row.push(R(k === target ? 1 : 0));
        return row;
      });
      const sol = solveSquare(M);
      const c = sol.reduce((m, v) => lcm3(m, v.denominator), 1n);
      const K = sol.reduce((s, v) => s + abs2(v.numerator * c / v.denominator), 0n);
      return { c, K };
    };
    const s7 = solveFor(7);
    const s0 = solveFor(0);
    const ratio = [new Rational(s7.c, s7.K), new Rational(s0.c, s0.K)].reduce((a, b) => a.lessThan(b) ? a : b);
    const rho = ratio.divide(R(lcm3(s7.c, s0.c)));
    const lo = lnBounds(rho.numerator)[0].subtract(lnBounds(rho.denominator)[1]);
    const hi = lnBounds(kappa)[1];
    return this._cache.hc = { lo, hi };
  }
  rationalPoints(bound = 100) {
    onlyQ(this, "rationalPoints");
    const N = big(bound, "bound");
    if (N < 1n || N > 100000n)
      refuse4("too-large", "the bound must be from 1 to 100000");
    const { A, B, from } = this.shortModel();
    const out = [];
    for (let d = 1n;d * d <= N; d++) {
      const [d2, d4, d6] = [d * d, d ** 4n, d ** 6n];
      for (let a = -N;a <= N; a++) {
        if (d > 1n && gcd4(a, d) !== 1n)
          continue;
        const rhs = a * a * a + A * a * d4 + B * d6;
        if (rhs < 0n || !isSquare(rhs))
          continue;
        const s = isqrt3(rhs);
        for (const y of s === 0n ? [0n] : [s, -s])
          out.push(from({ x: new Rational(a, d2), y: new Rational(y, d2 * d) }));
      }
    }
    return out.sort((P, Q) => P.x.compareTo(Q.x) || P.y.compareTo(Q.y));
  }
  _shortFp() {
    const p = this.modulus;
    return [mod(-27n * this.c4, p), mod(-54n * this.c6, p)];
  }
  count({ method = "auto", log } = {}) {
    onlyFp(this, "count");
    const p = this.modulus;
    if (method === "auto" && this._cache.count !== undefined)
      return this._cache.count;
    let N;
    if (p <= 3n)
      N = BigInt(this.points().length) + 1n;
    else {
      const [A, B] = this._shortFp();
      const m = method === "auto" ? p < 1n << 22n ? "naive" : p < 1n << 72n ? "bsgs" : "schoof" : method;
      if (m === "naive") {
        if (p >= 1n << 22n)
          refuse4("too-large", 'the naive count is limited to p below 2^22; use method "bsgs" or "schoof"');
        N = countNaive(A, B, Number(p));
      } else if (m === "bsgs") {
        if (p < 1000n)
          N = countNaive(A, B, Number(p));
        else if (p >= 1n << 90n)
          refuse4("too-large", 'baby steps and giant steps is limited to p below 2^90; use method "schoof"');
        else
          N = countBsgs(A, B, p);
      } else if (m === "schoof")
        N = p + 1n - schoofTrace(A, B, p, { log });
      else
        throw new RangeError(`unknown method ${method}`);
    }
    return this._cache.count = N;
  }
  divisionPolynomial(n) {
    onlyFp(this, "divisionPolynomial");
    if (!this.isShort || this.modulus <= 3n)
      refuse4("bad-argument", "division polynomials are given for short curves y² = x³ + ax + b over F_p, p > 3");
    if (!Number.isInteger(n) || n < 1 || n > 200)
      throw new RangeError("n must be a whole number from 1 to 200");
    return divisionPolynomials(this.a4, this.a6, this.modulus, Math.max(n, 4))[n];
  }
  trace() {
    onlyFp(this, "trace");
    return this.modulus + 1n - this.count();
  }
  liftX(x) {
    onlyFp(this, "liftX");
    const p = this.modulus;
    const K = this.K;
    x = K.from(x, "x");
    const rhs = K.add(K.mul(K.add(K.mul(K.add(x, this.a2), x), this.a4), x), this.a6);
    const lin = K.add(K.mul(this.a1, x), this.a3);
    if (p === 2n) {
      return [0n, 1n].filter((y) => (y * y + lin * y) % 2n === rhs).map((y) => Object.freeze({ x, y }));
    }
    const d = mod(4n * rhs + lin * lin, p);
    const s = sqrtMod2(d, p);
    if (s === null)
      return [];
    const half = invMod(2n, p);
    const ys = s === 0n ? [mod(-lin * half, p)] : [mod((s - lin) * half, p), mod((-s - lin) * half, p)];
    return ys.sort((a, b) => a < b ? -1 : 1).map((y) => Object.freeze({ x, y }));
  }
  points() {
    onlyFp(this, "points");
    if (this.modulus > 1000000n)
      refuse4("too-large", "listing the points is limited to p ≤ 10⁶");
    const out = [];
    for (let x = 0n;x < this.modulus; x++)
      out.push(...this.liftX(x));
    return out;
  }
  randomPoint(seed = 1n) {
    onlyFp(this, "randomPoint");
    for (let x = mod(big(seed, "seed"), this.modulus), i = 0n;i < this.modulus; i++, x = (x + 1n) % this.modulus) {
      const ps = this.liftX(x);
      if (ps.length)
        return ps[0];
    }
    return INF;
  }
  structure() {
    onlyFp(this, "structure");
    const p = this.modulus;
    const N = this.count();
    let canSplit = false;
    for (const { prime, exponent } of factor(N))
      if (exponent >= 2 && (p - 1n) % prime === 0n)
        canSplit = true;
    if (!canSplit)
      return { order: N, structure: [N] };
    if (p > 5000n)
      refuse4("too-large", "the group may not be cyclic, and deciding that is limited to p ≤ 5000 here");
    let e = 1n;
    for (const P of this.points())
      e = lcm3(e, this.order(P));
    return { order: N, structure: e === N ? [N] : [N / e, e] };
  }
}
function ellipticCurve(coefficients, { mod: p } = {}) {
  if (!Array.isArray(coefficients) || coefficients.length !== 2 && coefficients.length !== 5) {
    throw new TypeError("give [a, b] for y² = x³ + ax + b, or [a1, a2, a3, a4, a6]");
  }
  const cs = coefficients.length === 2 ? [0n, 0n, 0n, ...coefficients] : coefficients;
  if (p === undefined || p === null)
    return new EllipticCurve(cs.map((c, i) => rat(c, `coefficient ${i + 1}`)), QQ, null);
  const q = big(p, "mod");
  if (q < 2n || !isProbablePrime2(q))
    refuse4("bad-argument", `${q} is not a prime; curves are over prime fields F_p`);
  if (q >= PROVEN_BELOW && !factorProven(q))
    refuse4("unproven", `${q} is only a probable prime; no certificate was found`);
  const K = FF(q);
  return new EllipticCurve(cs.map((c, i) => K.from(c, `coefficient ${i + 1}`)), K, q);
}
var proven = new Set;
function factorProven(q) {
  if (proven.has(q))
    return true;
  const f = factor(q);
  const ok = f.length === 1 && f[0].proven;
  if (ok)
    proven.add(q);
  return ok;
}
function legendreSymbol(a, p) {
  a = mod(a, p);
  if (a === 0n)
    return 0;
  let r = 1n;
  let b = a;
  let e = (p - 1n) / 2n;
  while (e > 0n) {
    if (e & 1n)
      r = r * b % p;
    b = b * b % p;
    e >>= 1n;
  }
  return r === 1n ? 1 : -1;
}
function nodeIsSplit(E, p) {
  const [a1, a2, a3, a4] = [E.a1, E.a2, E.a3, E.a4].map((c) => mod(c.numerator, p));
  const a6 = mod(E.a6.numerator, p);
  for (let x = 0n;x < p; x++) {
    for (let y = 0n;y < p; y++) {
      const F = mod(y * y + a1 * x * y + a3 * y - x * x * x - a2 * x * x - a4 * x - a6, p);
      const Fx = mod(a1 * y - 3n * x * x - 2n * a2 * x - a4, p);
      const Fy = mod(2n * y + a1 * x + a3, p);
      if (F !== 0n || Fx !== 0n || Fy !== 0n)
        continue;
      for (let T = 0n;T < p; T++)
        if (mod(T * T + a1 * T - 3n * x - a2, p) === 0n)
          return true;
      return false;
    }
  }
  throw new Error("nodeIsSplit: no singular point");
}
function reducedFrom(c4, c6) {
  const b2 = { 0: 0n, 1: 1n, 4: 4n, 5: 5n, 8: -4n, 9: -3n }[Number(mod(-c6, 12n))];
  if (b2 === undefined)
    return null;
  if (mod(b2 * b2 - c4, 24n) !== 0n)
    return null;
  const b4 = (b2 * b2 - c4) / 24n;
  const n6 = -b2 * b2 * b2 + 36n * b2 * b4 - c6;
  if (mod(n6, 216n) !== 0n)
    return null;
  const b6 = n6 / 216n;
  const a1 = mod(b2, 2n);
  const a2 = (b2 - a1) / 4n;
  const a3 = mod(b6, 2n);
  if (mod(b6 - a3, 4n) !== 0n || mod(b4 - a1 * a3, 2n) !== 0n)
    return null;
  const a6 = (b6 - a3) / 4n;
  const a4 = (b4 - a1 * a3) / 2n;
  const B2 = a1 * a1 + 4n * a2;
  const B4 = 2n * a4 + a1 * a3;
  const B6 = a3 * a3 + 4n * a6;
  if (B2 * B2 - 24n * B4 !== c4 || -B2 * B2 * B2 + 36n * B2 * B4 - 216n * B6 !== c6)
    return null;
  if (c4 ** 3n === c6 ** 2n)
    return null;
  return [a1, a2, a3, a4, a6];
}
function integerCubicRoots(A, C) {
  const f = (x) => x * x * x + A * x + C;
  const Rb = 2n + (abs2(A) > abs2(C) ? abs2(A) : abs2(C));
  const out = [];
  const search = (lo, hi, increasing) => {
    if (lo > hi)
      return;
    while (lo < hi) {
      const mid = lo + hi >> 1n;
      const v = f(mid);
      if (v < 0n === increasing)
        lo = mid + 1n;
      else
        hi = mid;
    }
    if (f(lo) === 0n)
      out.push(lo);
  };
  if (A >= 0n)
    search(-Rb, Rb, true);
  else {
    const c = isqrt3(-A / 3n);
    search(-Rb, -c - 1n, true);
    let [lo, hi] = [-c, c];
    while (lo < hi) {
      const mid = lo + hi >> 1n;
      if (f(mid) > 0n)
        lo = mid + 1n;
      else
        hi = mid;
    }
    if (f(lo) === 0n)
      out.push(lo);
    search(c + 1n, Rb, true);
  }
  return [...new Set(out)].sort((a, b) => a < b ? -1 : 1);
}
function solveSquare(M) {
  const n = M.length;
  for (let c = 0;c < n; c++) {
    const piv = M.findIndex((row, r) => r >= c && row[c].numerator !== 0n);
    if (piv < 0)
      throw new Error("height: the linear system is singular; this should not happen");
    [M[c], M[piv]] = [M[piv], M[c]];
    const inv = M[c][c].reciprocal();
    M[c] = M[c].map((v) => v.multiply(inv));
    for (let r = 0;r < n; r++) {
      if (r === c || M[r][c].numerator === 0n)
        continue;
      const f = M[r][c];
      M[r] = M[r].map((v, k) => v.subtract(f.multiply(M[c][k])));
    }
  }
  return M.map((row) => row[n]);
}
function lnBounds(m) {
  if (m < 1n)
    throw new RangeError("lnBounds needs m ≥ 1");
  const PREC = 96n;
  const one = 1n << PREC;
  const TERMS = 48;
  const SLACK = BigInt(TERMS * TERMS + 4 * TERMS + 8);
  const lnFix = (fLo, fHi) => {
    const series = (z) => {
      let sum = 0n;
      let term = z;
      const z2 = z * z >> PREC;
      for (let i = 0;i < TERMS; i++) {
        sum += term / BigInt(2 * i + 1);
        term = term * z2 >> PREC;
      }
      return sum;
    };
    const zLo = (fLo - one << PREC) / (fLo + one);
    const zHi = (fHi - one << PREC) / (fHi + one) + 1n;
    return [2n * series(zLo), 2n * (series(zHi) + SLACK)];
  };
  const [ln2Lo, ln2Hi] = lnFix(2n * one, 2n * one);
  const k = BigInt(m.toString(2).length - 1);
  const fLo = k <= PREC ? m << PREC - k : m >> k - PREC;
  const fHi = k <= PREC ? fLo : fLo + 1n;
  const [a, b] = fLo === one && fHi === one ? [0n, 0n] : lnFix(fLo, fHi > 2n * one ? 2n * one : fHi);
  return [new Rational(k * ln2Lo + a, one), new Rational(k * ln2Hi + b, one)];
}
function countNaive(A, B, p) {
  const a = Number(A);
  const b = Number(B);
  const chi = new Int8Array(p).fill(-1);
  chi[0] = 0;
  for (let i = 1;i <= (p - 1) / 2; i++)
    chi[i * i % p] = 1;
  let s = 0;
  for (let x = 0;x < p; x++)
    s += chi[(x * x % p * x % p + a * x % p + b) % p];
  return BigInt(p + 1 + s);
}
function countBsgs(A, B, p) {
  const T = isqrt3(4n * p);
  let g = 2n;
  while (legendreSymbol(g, p) !== -1)
    g++;
  const curves = [
    { A, B, L: 1n },
    { A: A * g * g % p, B: B * g * g % p * g % p, L: 1n }
  ];
  const unique = (L) => {
    const lo = p + 1n - T;
    const first = (lo + L - 1n) / L * L;
    return first + L > p + 1n + T ? first : null;
  };
  let x = 0n;
  for (let tries = 0;tries < 400; tries++) {
    for (let side = 0;side < 2; side++) {
      const C = curves[side];
      let P = null;
      for (;P === null; x++) {
        const rhs = mod(x * x * x + C.A * x + C.B, p);
        if (rhs === 0n)
          continue;
        const y = sqrtMod2(rhs, p);
        if (y !== null)
          P = [x, y];
      }
      C.L = lcm3(C.L, pointOrderBsgs(P, C.A, p, T));
      const N = unique(C.L);
      if (N !== null)
        return side === 0 ? N : 2n * p + 2n - N;
    }
  }
  refuse4("too-hard", 'baby steps and giant steps did not settle the count; use method "schoof"');
}
function pointOrderBsgs(P, A, p, T) {
  const s = isqrt3(T) + 1n;
  const baby = new Map;
  let J = P;
  for (let j = 1n;j <= s; j++) {
    if (J === null)
      return reduceOrder(j, P, A, p);
    if (!baby.has(J[0]))
      baby.set(J[0], j);
    J = ecAdd(J, P, A, p);
  }
  const G = ecMul(2n * s + 1n, P, A, p);
  const I = T / (2n * s + 1n) + 1n;
  let Rr = ecAdd(ecMul(p + 1n, P, A, p), ecMul(I, G === null ? null : [G[0], mod(-G[1], p)], A, p), A, p);
  for (let i = -I;i <= I; i++) {
    const base = p + 1n + i * (2n * s + 1n);
    if (Rr === null)
      return reduceOrder(base, P, A, p);
    const j = baby.get(Rr[0]);
    if (j !== undefined) {
      for (const M of [base - j, base + j])
        if (M > 0n && ecMul(M, P, A, p) === null)
          return reduceOrder(M, P, A, p);
    }
    Rr = ecAdd(Rr, G, A, p);
  }
  throw new Error("pointOrderBsgs: no multiple of the order in the Hasse interval; this should not happen");
}
function reduceOrder(M, P, A, p) {
  for (const { prime } of factor(M))
    while (M % prime === 0n && ecMul(M / prime, P, A, p) === null)
      M /= prime;
  return M;
}

// ../shelf/numtheory/src/arith.js
var fs = (n, what = "n") => {
  const m = big(n, what);
  if (m < 1n)
    throw new RangeError(`${what} must be a positive whole number, not ${m}`);
  return factor(m, { prove: false });
};
function divisors(n) {
  let ds = [1n];
  for (const { prime, exponent } of fs(n)) {
    const next = [];
    for (const d of ds) {
      let pk = 1n;
      for (let k = 0;k <= exponent; k++, pk *= prime)
        next.push(d * pk);
    }
    ds = next;
  }
  return ds.sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
}
function sigma(n, k = 1) {
  const K = big(k, "k");
  if (K < 0n)
    throw new RangeError("k must be at least 0");
  let out = 1n;
  for (const { prime, exponent } of fs(n)) {
    if (K === 0n)
      out *= BigInt(exponent + 1);
    else {
      const q = prime ** K;
      out *= (q ** BigInt(exponent + 1) - 1n) / (q - 1n);
    }
  }
  return out;
}
function tau(n) {
  return sigma(n, 0);
}
function mobius(n) {
  const f = fs(n);
  if (f.some((x) => x.exponent > 1))
    return 0n;
  return f.length % 2 ? -1n : 1n;
}
function totient(n) {
  let r = big(n, "n");
  for (const { prime } of fs(n))
    r = r / prime * (prime - 1n);
  return r;
}
function jordan(n, k) {
  const K = big(k, "k");
  let r = big(n, "n") ** K;
  for (const { prime } of fs(n))
    r = r / prime ** K * (prime ** K - 1n);
  return r;
}
function carmichael(n) {
  let r = 1n;
  for (const { prime, exponent } of fs(n)) {
    const e = BigInt(exponent);
    let l = prime ** (e - 1n) * (prime - 1n);
    if (prime === 2n && e >= 3n)
      l /= 2n;
    r = lcm3(r, l);
  }
  return r;
}
function omega(n) {
  return BigInt(fs(n).length);
}
function bigOmega(n) {
  return fs(n).reduce((s, f) => s + BigInt(f.exponent), 0n);
}
function liouville(n) {
  return bigOmega(n) % 2n ? -1n : 1n;
}
function radical(n) {
  return fs(n).reduce((s, f) => s * f.prime, 1n);
}
function isSquarefree(n) {
  return fs(n).every((f) => f.exponent === 1);
}
function aliquotSum(n) {
  return sigma(n) - big(n, "n");
}
function classify(n) {
  const s = aliquotSum(n);
  const m = big(n, "n");
  return s === m ? "perfect" : s > m ? "abundant" : "deficient";
}
var isPerfect = (n) => classify(n) === "perfect";
function aliquotSequence(n, { steps = 100, max = 10n ** 30n } = {}) {
  const terms = [big(n, "n")];
  const seen = new Map([[terms[0], 0]]);
  while (terms.length <= steps) {
    const x = terms[terms.length - 1];
    if (x === 0n)
      return { terms, ending: "terminates" };
    if (x > max)
      return { terms, ending: "unfinished" };
    const y = x === 1n ? 0n : aliquotSum(x);
    if (seen.has(y)) {
      const len = terms.length - seen.get(y);
      terms.push(y);
      return { terms, ending: len === 1 ? "perfect" : len === 2 ? "amicable" : `cycle of length ${len}` };
    }
    seen.set(y, terms.length);
    terms.push(y);
  }
  return { terms, ending: "unfinished" };
}
function amicablePairs(limit) {
  const L = Number(big(limit, "limit"));
  if (L > 1e7)
    refuse4("too-large", "the limit is 10⁷");
  const s = new Float64Array(L + 1);
  for (let d = 1;d <= L / 2; d++)
    for (let m = 2 * d;m <= L; m += d)
      s[m] += d;
  const out = [];
  for (let a = 2;a <= L; a++) {
    const b = s[a];
    if (b > a && b <= L && s[b] === a)
      out.push([BigInt(a), BigInt(b)]);
  }
  return out;
}
function perfectNumbers(count) {
  const k = Number(big(count, "count"));
  if (k > 20)
    refuse4("too-large", "ask for at most 20");
  const out = [];
  for (let p = 2;out.length < k; p++) {
    if (!isPrimeSmall(p))
      continue;
    if (lucasLehmer(p))
      out.push((1n << BigInt(p - 1)) * ((1n << BigInt(p)) - 1n));
  }
  return out;
}
var isPrimeSmall = (p) => {
  if (p < 2)
    return false;
  for (let d = 2;d * d <= p; d++)
    if (p % d === 0)
      return false;
  return true;
};
function lucasLehmer(p) {
  const P = Number(big(p, "p"));
  if (P === 2)
    return true;
  if (!isPrimeSmall(P))
    return false;
  const M = (1n << BigInt(P)) - 1n;
  let s = 4n;
  for (let i = 0;i < P - 2; i++)
    s = (s * s - 2n) % M;
  return s === 0n;
}
function dirichlet(f, g) {
  return (n) => {
    const m = big(n, "n");
    return divisors(m).reduce((s, d) => s + big(f(d)) * big(g(m / d)), 0n);
  };
}
function mobiusInversion(F) {
  return dirichlet(mobius, F);
}
var unit = (n) => big(n) === 1n ? 1n : 0n;
var one = () => 1n;
var id = (n) => big(n);
function isMultiplicative(f, limit = 60) {
  const L = BigInt(limit);
  for (let m = 1n;m <= L; m++)
    for (let n = 1n;n <= L; n++)
      if (gcd4(m, n) === 1n && big(f(m * n)) !== big(f(m)) * big(f(n)))
        return false;
  return true;
}

// ../shelf/numtheory/src/congruence.js
var pos = (m, what = "the modulus") => {
  const n = big(m, what);
  if (n < 1n)
    throw new RangeError(`${what} must be at least 1`);
  return n;
};
function solveLinear(a, b, m) {
  const M = pos(m);
  const A = mod(big(a, "a"), M);
  const B = mod(big(b, "b"), M);
  const { g, x } = egcd2(A, M);
  if (B % g !== 0n)
    return { solutions: [], modulus: M, g, reason: `gcd(${A}, ${M}) = ${g} does not divide ${B}` };
  const step = M / g;
  const x0 = mod(x * (B / g), step);
  return { solutions: Array.from({ length: Number(g) }, (_, k) => x0 + BigInt(k) * step), modulus: M, g, reduced: { x: x0, modulus: step } };
}
function crt(residues, moduli) {
  if (residues.length !== moduli.length)
    refuse4("bad-argument", "give one modulus per residue");
  let x = 0n;
  let m = 1n;
  for (let i = 0;i < residues.length; i++) {
    const r = big(residues[i], "a residue");
    const n = pos(moduli[i]);
    const { g, x: u } = egcd2(m, n);
    if (mod(r - x, g) !== 0n)
      return null;
    const l = m / g * n;
    x = mod(x + m * mod((r - x) / g * u, n / g), l);
    m = l;
  }
  return { x, modulus: m };
}
function solveLinearSystem(equations) {
  const rs = [];
  const ms = [];
  for (const [a, b, m] of equations) {
    const s = solveLinear(a, b, m);
    if (!s.solutions.length)
      return null;
    rs.push(s.reduced.x);
    ms.push(s.reduced.modulus);
  }
  return crt(rs, ms);
}
var coeffs = (poly) => poly.map((c) => big(c, "a coefficient"));
function polyMod(poly, x, m) {
  let r = 0n;
  for (let i = poly.length - 1;i >= 0; i--)
    r = mod(r * x + big(poly[i]), m);
  return r;
}
var deriv = (p) => p.slice(1).map((c, i) => c * BigInt(i + 1));
function hensel(poly, r, p, k) {
  const f = coeffs(poly);
  const P = big(p, "p");
  const K = Number(big(k, "k"));
  let x = mod(big(r, "r"), P);
  if (polyMod(f, x, P) !== 0n)
    refuse4("bad-argument", `${x} is not a root of the polynomial mod ${P}`);
  const df = deriv(f);
  const d = polyMod(df, x, P);
  if (d === 0n)
    refuse4("singular", `f'(${x}) ≡ 0 (mod ${P}): the root does not lift uniquely`);
  let pk = P;
  for (let j = 1;j < K; j++) {
    pk *= P;
    x = mod(x - polyMod(f, x, pk) * inverse2(polyMod(df, x, pk), pk), pk);
  }
  return x;
}
function rootsModPrimePower(f, p, k) {
  if (p > 2000000n)
    refuse4("too-large", `finding roots mod ${p} by search is limited to primes below 2·10⁶`);
  let roots = [];
  for (let x = 0n;x < p; x++)
    if (polyMod(f, x, p) === 0n)
      roots.push(x);
  let pk = p;
  for (let j = 1;j < k; j++) {
    const next = pk * p;
    const lifted = new Set;
    for (const r of roots)
      for (let t = 0n;t < p; t++) {
        const y = r + t * pk;
        if (polyMod(f, y, next) === 0n)
          lifted.add(y);
      }
    roots = [...lifted].sort((a, b) => a < b ? -1 : 1);
    pk = next;
  }
  return roots;
}
function rootsMod(poly, m) {
  const f = coeffs(poly);
  const M = pos(m);
  if (M === 1n)
    return [0n];
  let acc = [{ x: 0n, modulus: 1n }];
  for (const { prime, exponent } of factor(M, { prove: false })) {
    const rs = rootsModPrimePower(f, prime, exponent);
    const pk = prime ** BigInt(exponent);
    const next = [];
    for (const a of acc)
      for (const r of rs)
        next.push(crt([a.x, r], [a.modulus, pk]));
    acc = next;
    if (!acc.length)
      return [];
  }
  return acc.map((a) => a.x).sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
}
function hasPrimitiveRoot(n) {
  const N = pos(n, "n");
  if (N <= 4n)
    return true;
  const f = factor(N, { prove: false });
  const odd = f.filter((x) => x.prime !== 2n);
  const two = f.find((x) => x.prime === 2n)?.exponent ?? 0;
  return odd.length === 1 && two <= 1;
}
function primitiveRootMod(n) {
  const N = pos(n, "n");
  if (!hasPrimitiveRoot(N))
    return null;
  if (N <= 2n)
    return N - 1n === 0n ? 0n : 1n;
  if (N === 4n)
    return 3n;
  const phi = totient(N);
  const qs = factor(phi, { prove: false }).map((x) => x.prime);
  for (let g = 2n;g < N; g++)
    if (gcd4(g, N) === 1n && qs.every((q) => powmod(g, phi / q, N) !== 1n))
      return g;
  return null;
}
function order(a, n) {
  return multiplicativeOrder2(big(a, "a"), pos(n, "n"));
}
function discreteLog(g, h, n) {
  const N = pos(n, "n");
  const G = mod(big(g, "g"), N);
  const H = mod(big(h, "h"), N);
  if (gcd4(G, N) !== 1n)
    refuse4("bad-argument", `${G} is not a unit mod ${N}`);
  const o = multiplicativeOrder2(G, N);
  if (o > 1n << 44n)
    refuse4("too-large", "the order is too large for baby-step giant-step here");
  const m = BigInt(Math.ceil(Math.sqrt(Number(o)))) + 1n;
  const table = new Map;
  let e = 1n;
  for (let j = 0n;j < m; j++) {
    if (!table.has(e))
      table.set(e, j);
    e = e * G % N;
  }
  const step = inverse2(powmod(G, m, N), N);
  let y = H;
  for (let i = 0n;i <= m; i++) {
    const j = table.get(y);
    if (j !== undefined)
      return mod(i * m + j, o);
    y = y * step % N;
  }
  return null;
}
function valuation(n, p) {
  const P = big(p, "p");
  if (P < 2n)
    throw new RangeError("p must be at least 2");
  const x = big(n, "n");
  return val(x, P);
}
function factorialValuation(n, b) {
  const N = big(n, "n");
  if (N < 0n)
    refuse4("bad-argument", "n! needs n ≥ 0");
  const B = big(b, "b");
  if (B < 2n)
    throw new RangeError("b must be at least 2");
  const legendre = (p) => {
    let sum = 0n;
    for (let q = N / p;q > 0n; q /= p)
      sum += q;
    return sum;
  };
  let best = null;
  for (const [p, e] of primePowers(B)) {
    const k = legendre(p) / BigInt(e);
    if (best === null || k < best)
      best = k;
  }
  return best <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(best) : best;
}
function primePowers(B) {
  return factor(B).map((x) => [x.prime, x.exponent]);
}

// ../shelf/numtheory/src/quadratic.js
var oddPos = (n) => {
  const N = big(n, "n");
  if (N <= 0n || N % 2n === 0n)
    throw new RangeError(`the Jacobi symbol needs an odd positive n, not ${N}`);
  return N;
};
function jacobi(a, n) {
  let N = oddPos(n);
  let A = mod(big(a, "a"), N);
  let t = 1;
  while (A !== 0n) {
    while (A % 2n === 0n) {
      A /= 2n;
      const r = N % 8n;
      if (r === 3n || r === 5n)
        t = -t;
    }
    [A, N] = [N, A];
    if (A % 4n === 3n && N % 4n === 3n)
      t = -t;
    A %= N;
  }
  return N === 1n ? t : 0;
}
function legendre(a, p) {
  const P = big(p, "p");
  if (P === 2n || !isPrime(P))
    throw new RangeError(`the Legendre symbol needs an odd prime, and ${P} is not one`);
  return jacobi(a, P);
}
function kronecker(a, n) {
  let A = big(a, "a");
  let N = big(n, "n");
  if (N === 0n)
    return A === 1n || A === -1n ? 1 : 0;
  let t = 1;
  if (N < 0n) {
    N = -N;
    if (A < 0n)
      t = -t;
  }
  while (N % 2n === 0n) {
    N /= 2n;
    if (A % 2n === 0n)
      return 0;
    const r = mod(A, 8n);
    if (r === 3n || r === 5n)
      t = -t;
  }
  return N === 1n ? t : t * jacobi(A, N) || 0;
}
function jacobiSteps(a, n) {
  let N = oddPos(n);
  let A = big(a, "a");
  let sign = 1;
  const steps = [];
  const sym = (x, y) => `${sign < 0 ? "−" : ""}(${x}/${y})`;
  steps.push(`${sym(A, N)}`);
  for (;; ) {
    if (A < 0n || A >= N) {
      A = mod(A, N);
      steps.push(`= ${sym(A, N)}   reduce the top mod ${N}`);
    }
    if (A === 0n) {
      steps.push(`= 0   since ${N === 1n ? "…" : `gcd > 1`}`);
      return { value: N === 1n ? sign : 0, steps };
    }
    if (A === 1n) {
      steps.push(`= ${sign < 0 ? "−1" : "1"}   since (1/${N}) = 1`);
      return { value: sign, steps };
    }
    if (A % 2n === 0n) {
      let k = 0;
      while (A % 2n === 0n) {
        A /= 2n;
        k++;
      }
      const r = N % 8n;
      const two = r === 1n || r === 7n ? 1 : -1;
      if (k % 2 && two < 0)
        sign = -sign;
      steps.push(`= ${sym(A, N)}   take out 2${k > 1 ? `^${k}` : ""}: (2/${N}) = ${two < 0 ? "−1" : "1"} since ${N} ≡ ${r} (mod 8)${k % 2 ? "" : ", and an even power counts as 1"}`);
      continue;
    }
    if (gcd4(A, N) !== 1n) {
      steps.push(`= 0   since ${A} and ${N} share the factor ${gcd4(A, N)}`);
      return { value: 0, steps };
    }
    const flip = A % 4n === 3n && N % 4n === 3n;
    if (flip)
      sign = -sign;
    [A, N] = [N, A];
    steps.push(`= ${sym(A, N)}   reciprocity: ${flip ? `both are 3 mod 4, so the sign changes` : `one of them is 1 mod 4, so the sign stays`}`);
  }
}
function eulerCriterion(a, p) {
  const P = big(p, "p");
  if (P === 2n || !isPrime(P))
    throw new RangeError("Euler's criterion needs an odd prime");
  const power = powmod(big(a, "a"), (P - 1n) / 2n, P);
  return { power, value: power === P - 1n ? -1 : Number(power) };
}
function gaussLemma(a, p) {
  const P = big(p, "p");
  if (P === 2n || !isPrime(P))
    throw new RangeError("Gauss's lemma needs an odd prime");
  const A = big(a, "a");
  if (A % P === 0n)
    refuse4("bad-argument", "p divides a");
  const large = [];
  for (let k = 1n;k <= (P - 1n) / 2n; k++) {
    const r = mod(k * A, P);
    if (2n * r > P)
      large.push(r);
  }
  return { value: large.length % 2 ? -1 : 1, mu: large.length, large };
}
function quadraticResidues(n) {
  const N = big(n, "n");
  if (N < 1n || N > 1000000n)
    refuse4("too-large", "n must be between 1 and 10⁶");
  const s = new Set;
  for (let x = 0n;x <= N / 2n; x++)
    s.add(x * x % N);
  return [...s].sort((a, b) => a < b ? -1 : 1);
}
function sqrtsMod(a, n) {
  const N = big(n, "n");
  if (N < 1n)
    throw new RangeError("the modulus must be at least 1");
  const A = mod(big(a, "a"), N);
  let acc = [{ x: 0n, modulus: 1n }];
  for (const { prime, exponent } of factor(N, { prove: false })) {
    const pk = prime ** BigInt(exponent);
    let rs;
    if (prime < 2000000n || pk === prime || A % prime !== 0n) {
      if (prime >= 2000000n && A % prime !== 0n) {
        const r = sqrtMod2(A % prime, prime);
        rs = r === null ? [] : [...new Set([r, prime - r].map((x) => hensel([-A, 0n, 1n], x, prime, exponent)))];
      } else if (prime >= 2000000n)
        rs = A % pk === 0n ? [0n] : [];
      else
        rs = rootsMod([-A, 0n, 1n], pk);
    } else
      refuse4("too-large", `square roots of multiples of the large prime ${prime} modulo its powers are not handled`);
    const next = [];
    for (const s of acc)
      for (const r of rs)
        next.push(crt([s.x, r], [s.modulus, pk]));
    acc = next;
    if (!acc.length)
      return [];
  }
  return acc.map((s) => s.x).sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
}

// ../shelf/numtheory/src/squares.js
var nat = (n) => {
  const N = big(n, "n");
  if (N < 0n)
    throw new RangeError("n must not be negative");
  return N;
};
var sortPair = ([a, b]) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  return a >= b ? [a, b] : [b, a];
};
function primeAsTwoSquares(p) {
  const P = big(p, "p");
  if (P === 2n)
    return [1n, 1n];
  if (P % 4n !== 1n)
    refuse4("bad-argument", `${P} is not 1 mod 4`);
  const x = sqrtMod2(P - 1n, P);
  let [r0, r1] = [P, x];
  const s = isqrt3(P);
  while (r1 > s)
    [r0, r1] = [r1, r0 % r1];
  const b = isqrt3(P - r1 * r1);
  if (r1 * r1 + b * b !== P)
    throw new Error(`no representation found for ${P}: is it prime?`);
  return sortPair([r1, b]);
}
var gmul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
var gpow = (z, k) => {
  let r = [1n, 0n];
  for (let i = 0;i < k; i++)
    r = gmul(r, z);
  return r;
};
function twoSquaresAll(n) {
  const N = nat(n);
  if (N === 0n)
    return [[0n, 0n]];
  let base = [[1n, 0n]];
  for (const { prime, exponent } of factor(N, { prove: false })) {
    if (prime === 2n)
      base = base.map((z) => gmul(z, gpow([1n, 1n], exponent)));
    else if (prime % 4n === 3n) {
      if (exponent % 2)
        return [];
      base = base.map((z) => gmul(z, [prime ** BigInt(exponent / 2), 0n]));
    } else {
      const [a, b] = primeAsTwoSquares(prime);
      const next = [];
      for (const z of base)
        for (let k = 0;k <= exponent; k++)
          next.push(gmul(z, gmul(gpow([a, b], k), gpow([a, -b], exponent - k))));
      base = next;
    }
  }
  const seen = new Map;
  for (const z of base) {
    const p = sortPair(z);
    seen.set(`${p[0]},${p[1]}`, p);
  }
  return [...seen.values()].sort((x, y) => x[0] > y[0] ? -1 : 1);
}
function twoSquares(n) {
  const all = twoSquaresAll(n);
  return all.length ? all[0] : null;
}
function twoSquaresReason(n) {
  const N = nat(n);
  if (N === 0n)
    return { possible: true, reason: "0 = 0² + 0²" };
  const bad = factor(N, { prove: false }).find((f) => f.prime % 4n === 3n && f.exponent % 2);
  return bad ? { possible: false, reason: `${bad.prime} ≡ 3 (mod 4) divides ${N} to the odd power ${bad.exponent}` } : { possible: true, reason: "every prime ≡ 3 (mod 4) appears to an even power" };
}
function r2(n) {
  const N = nat(n);
  if (N === 0n)
    return 1n;
  let r = 4n;
  for (const { prime, exponent } of factor(N, { prove: false })) {
    if (prime % 4n === 3n) {
      if (exponent % 2)
        return 0n;
    } else if (prime % 4n === 1n)
      r *= BigInt(exponent + 1);
  }
  return r;
}
var excluded = (N) => {
  let m = N;
  while (m > 0n && m % 4n === 0n)
    m /= 4n;
  return m % 8n === 7n;
};
function threeSquares(n) {
  const N = nat(n);
  if (excluded(N))
    return null;
  for (let x = isqrt3(N);x >= 0n; x--) {
    const t = twoSquares(N - x * x);
    if (t)
      return [x, ...t].sort((a, b) => a > b ? -1 : a < b ? 1 : 0);
  }
  throw new Error("unreachable: Legendre's three-square theorem");
}
function fourSquares(n) {
  const N = nat(n);
  if (!excluded(N))
    return [...threeSquares(N), 0n];
  let m = N, s = 1n;
  while (m % 4n === 0n)
    [m, s] = [m / 4n, s * 2n];
  return [1n, ...threeSquares(m - 1n)].map((v) => v * s).sort((a, b) => a > b ? -1 : a < b ? 1 : 0);
}
function r4(n) {
  const N = nat(n);
  if (N === 0n)
    return 1n;
  return 8n * divisors(N).filter((d) => d % 4n !== 0n).reduce((s, d) => s + d, 0n);
}
function rk(n, k) {
  const N = Number(nat(n));
  const K = Number(big(k, "k"));
  if (N > 1e5 || K > 12 || K < 1)
    refuse4("too-large", "rk counts directly: n ≤ 10⁵ and 1 ≤ k ≤ 12");
  const theta = new Array(N + 1).fill(0n);
  theta[0] = 1n;
  for (let m = 1;m * m <= N; m++)
    theta[m * m] += 2n;
  let acc = theta.slice();
  for (let j = 1;j < K; j++) {
    const next = new Array(N + 1).fill(0n);
    for (let i = 0;i <= N; i++) {
      if (!acc[i])
        continue;
      for (let m = 0;i + m * m <= N; m++)
        next[i + m * m] += acc[i] * (m === 0 ? 1n : 2n);
    }
    acc = next;
  }
  return acc[N];
}
function pythagoreanTriples(limit) {
  const L = nat(limit);
  if (L > 100000000n)
    refuse4("too-large", "the limit is 10⁸");
  const out = [];
  for (let m = 2n;m * m + 1n <= L; m++) {
    for (let k = 1n + m % 2n;k < m; k += 2n) {
      const c = m * m + k * k;
      if (c > L)
        break;
      let [x, y] = [m, k];
      while (y)
        [x, y] = [y, x % y];
      if (x === 1n)
        out.push([m * m - k * k, 2n * m * k, c]);
    }
  }
  return out.sort((u, v) => u[2] < v[2] ? -1 : u[2] > v[2] ? 1 : u[0] < v[0] ? -1 : 1);
}
function triplesWithHypotenuse(c) {
  const C = nat(c);
  return twoSquaresAll(C * C).filter(([, b]) => b > 0n).map(([a, b]) => [b, a, C]).sort((u, v) => u[0] < v[0] ? -1 : 1);
}
function triplesWithLeg(a) {
  const A = nat(a);
  if (A < 3n)
    return [];
  const sq = A * A;
  const out = [];
  for (const d of divisors(sq)) {
    const e = sq / d;
    if (d >= e || (e - d) % 2n)
      continue;
    out.push([A, (e - d) / 2n, (e + d) / 2n]);
  }
  return out.sort((u, v) => u[1] < v[1] ? -1 : 1);
}

// ../shelf/numtheory/src/diophantine.js
function linearDiophantine(coefficients, c) {
  const a = coefficients.map((x) => big(x, "a coefficient"));
  const C = big(c, "c");
  const n = a.length;
  if (!n)
    refuse4("bad-argument", "give at least one coefficient");
  const U = a.map((_, i) => a.map((__, j) => i === j ? 1n : 0n));
  const v = [...a];
  const col = (j) => U.map((r) => r[j]);
  const setCol = (j, xs) => xs.forEach((x, i) => U[i][j] = x);
  for (let j = 1;j < n; j++) {
    const { g, x, y } = egcd2(v[0], v[j]);
    if (g === 0n)
      continue;
    const c0 = col(0);
    const cj = col(j);
    const s = v[0] / g;
    const t = v[j] / g;
    setCol(0, c0.map((u, i) => x * u + y * cj[i]));
    setCol(j, c0.map((u, i) => -t * u + s * cj[i]));
    v[0] = g;
    v[j] = 0n;
  }
  let g = v[0];
  if (g < 0n) {
    g = -g;
    setCol(0, col(0).map((u) => -u));
  }
  if (g === 0n) {
    if (C !== 0n)
      return { solvable: false, g, reason: "every coefficient is 0 but c is not" };
    return { solvable: true, g, particular: a.map(() => 0n), basis: a.map((_, i) => a.map((__, j) => i === j ? 1n : 0n)) };
  }
  if (C % g !== 0n)
    return { solvable: false, g, reason: `gcd = ${g} does not divide ${C}` };
  const k = C / g;
  return { solvable: true, g, particular: col(0).map((u) => u * k), basis: Array.from({ length: n - 1 }, (_, j) => col(j + 1)) };
}
function nonNegativeSolutions(a, b, c) {
  const A = big(a, "a");
  const B = big(b, "b");
  const C = big(c, "c");
  if (A <= 0n || B <= 0n)
    refuse4("bad-argument", "a and b must be positive");
  const r = linearDiophantine([A, B], C);
  if (!r.solvable)
    return { solutions: [], reason: r.reason };
  const [x0, y0] = r.particular;
  const [dx, dy] = r.basis[0].map((t) => r.basis[0][0] < 0n ? -t : t);
  const tMin = -fdiv(x0, dx);
  const tMax = fdiv(y0, -dy);
  if (tMax - tMin > 100000n)
    refuse4("too-large", `there are ${tMax - tMin + 1n} solutions`);
  const out = [];
  for (let t = tMin;t <= tMax; t++)
    out.push([x0 + t * dx, y0 + t * dy]);
  return { solutions: out };
}
function frobenius(coins) {
  const cs = coins.map((x) => big(x, "a coin")).sort((a, b) => a < b ? -1 : 1);
  if (cs.some((c) => c <= 0n))
    refuse4("bad-argument", "coins must be positive");
  if (cs.reduce(gcd4, 0n) !== 1n)
    refuse4("bad-argument", "the coins have a common factor, so infinitely many amounts are impossible");
  if (cs[0] === 1n)
    return -1n;
  if (cs.length === 2)
    return cs[0] * cs[1] - cs[0] - cs[1];
  const m = cs[0];
  if (m > 1000000n)
    refuse4("too-large", "the smallest coin must be at most 10⁶");
  const M = Number(m);
  const dist = new Array(M).fill(null);
  dist[0] = 0n;
  const done = new Uint8Array(M);
  for (;; ) {
    let best = -1;
    for (let r = 0;r < M; r++)
      if (!done[r] && dist[r] !== null && (best < 0 || dist[r] < dist[best]))
        best = r;
    if (best < 0)
      break;
    done[best] = 1;
    for (const c of cs.slice(1)) {
      const r = (best + Number(c % m)) % M;
      const d = dist[best] + c;
      if (dist[r] === null || d < dist[r])
        dist[r] = d;
    }
  }
  return dist.reduce((a, b) => b > a ? b : a, 0n) - m;
}
function coinWays(amount, coins) {
  const A = Number(big(amount, "amount"));
  if (A > 1e7)
    refuse4("too-large", "the amount is limited to 10⁷");
  const ways = new Array(A + 1).fill(0n);
  ways[0] = 1n;
  for (const c of coins.map((x) => Number(big(x, "a coin"))))
    for (let s = c;s <= A; s++)
      ways[s] += ways[s - c];
  return ways[A];
}
function pellSolutions(D, N) {
  const d = big(D, "D");
  const n = big(N, "N");
  const norm = (x, y) => x * x - d * y * y;
  if (d <= 0n || isSquare(d)) {
    if (n === 0n && d >= 0n && isSquare(d) && d !== 0n)
      return { kind: "infinite", reason: `x = ${isqrt3(d)}·y gives a solution for every y`, solutions: (k) => Array.from({ length: k }, (_, i) => [isqrt3(d) * BigInt(i), BigInt(i)]) };
    if (d === 0n) {
      if (!isSquare(n))
        return { kind: "finite", solutions: [] };
      return { kind: "infinite", reason: "y is free when D = 0", solutions: (k) => Array.from({ length: k }, (_, i) => [isqrt3(n), BigInt(i)]) };
    }
    const sols = [];
    if (d < 0n) {
      if (n < 0n)
        return { kind: "finite", solutions: [] };
      for (let y = 0n;-d * y * y <= n; y++) {
        const r = n + d * y * y;
        if (isSquare(r)) {
          const x = isqrt3(r);
          for (const sx of x ? [x, -x] : [0n])
            for (const sy of y ? [y, -y] : [0n])
              sols.push([sx, sy]);
        }
        if (y > 10000000n)
          refuse4("too-large", "the search for y passed 10⁷");
      }
    } else {
      const s = isqrt3(d);
      if (n === 0n)
        return { kind: "infinite", reason: "x = ±s·y", solutions: (k) => Array.from({ length: k }, (_, i) => [s * BigInt(i), BigInt(i)]) };
      const an = n < 0n ? -n : n;
      for (const e of divisors(an))
        for (const sg of [1n, -1n]) {
          const u = sg * e;
          const v = n / u;
          if ((u + v) % 2n !== 0n || (v - u) % (2n * s) !== 0n)
            continue;
          sols.push([(u + v) / 2n, (v - u) / (2n * s)]);
        }
    }
    const key = new Set;
    const uniq = sols.filter(([x, y]) => key.has(`${x},${y}`) ? false : key.add(`${x},${y}`));
    return { kind: "finite", solutions: uniq.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1) };
  }
  const { x: x1, y: y1 } = pell2(d);
  const fundamental = [];
  if (n === 0n)
    return { kind: "finite", solutions: [[0n, 0n]] };
  const an = n < 0n ? -n : n;
  let lo;
  let hi;
  if (n > 0n) {
    lo = 0n;
    hi = isqrt3(n * (x1 - 1n) / (2n * d));
  } else {
    lo = isqrt3(an / d);
    hi = isqrt3(an * (x1 + 1n) / (2n * d));
  }
  if (hi - lo > 10000000n)
    refuse4("too-large", `the search range for fundamental solutions has ${hi - lo} values; D or N is too large for this method`);
  for (let y = lo;y <= hi; y++) {
    const t = n + d * y * y;
    if (t < 0n || !isSquare(t))
      continue;
    const x = isqrt3(t);
    for (const sx of x ? [x, -x] : [0n]) {
      fundamental.push([sx, y]);
      if (y)
        fundamental.push([sx, -y]);
    }
  }
  const classes = [];
  for (const s of fundamental) {
    if (classes.some((c) => sameClass(c, s, d, n)))
      continue;
    classes.push(s);
  }
  for (const s of classes)
    if (norm(s[0], s[1]) !== n)
      throw new Error("internal check failed");
  const step = ([x, y]) => [x * x1 + d * y * y1, x * y1 + y * x1];
  return {
    kind: "infinite",
    D: d,
    N: n,
    unit: [x1, y1],
    fundamental: classes,
    solutions(count = 10) {
      const k = Number(count);
      if (!classes.length)
        return [];
      const inv = ([x, y]) => [x * x1 - d * y * y1, y * x1 - x * y1];
      const out = new Map;
      for (const c of classes) {
        let up = c;
        let down = c;
        for (let i = 0;i <= k + 1; i++) {
          for (const [x, y] of [up, down]) {
            const p = [x < 0n ? -x : x, y < 0n ? -y : y];
            out.set(`${p[0]},${p[1]}`, p);
          }
          up = step(up);
          down = inv(down);
        }
      }
      return [...out.values()].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1).slice(0, k);
    }
  };
}
function sameClass([x, y], [u, v], d, n) {
  return (x * u - d * y * v) % n === 0n && (x * v - y * u) % n === 0n;
}
var normEquation = (D, n) => pellSolutions(D, n);
var posRat = (q) => {
  const r = rat(q, "the fraction");
  if (r.numerator <= 0n)
    refuse4("bad-argument", "the fraction must be positive");
  return r;
};
function egyptianGreedy(q) {
  let r = posRat(q);
  const out = [];
  let next = 1n;
  while (r.numerator !== 0n) {
    const p = r.numerator;
    const d = r.denominator;
    let n = (d + p - 1n) / p;
    if (n < next)
      n = next;
    out.push(n);
    r = r.subtract(new Rational(1n, n));
    next = n + 1n;
    if (out.length > 1e4)
      refuse4("too-large", "more than 10⁴ terms");
  }
  return out;
}
function egyptianShortest(q, { maxDenominator = 1000000n, maxTerms = 8 } = {}) {
  const r = posRat(q);
  const B = big(maxDenominator, "maxDenominator");
  for (let k = 1;k <= maxTerms; k++) {
    let best = null;
    const search = (rem, from, left, acc) => {
      if (rem.numerator === 0n)
        return left === 0;
      if (left === 0)
        return false;
      const p = rem.numerator;
      const d = rem.denominator;
      if (left === 1) {
        if (p === 1n && d >= from && d <= B) {
          const cand = [...acc, d];
          if (!best || d < best[best.length - 1])
            best = cand;
          return true;
        }
        return false;
      }
      let lo = (d + p - 1n) / p;
      if (lo < from)
        lo = from;
      const hi = BigInt(left) * d / p;
      let found = false;
      for (let n = lo;n <= hi && n <= B; n++) {
        if (best && n >= best[best.length - 1])
          break;
        if (search(rem.subtract(new Rational(1n, n)), n + 1n, left - 1, [...acc, n]))
          found = true;
      }
      return found;
    };
    search(r, 1n, k, []);
    if (best)
      return best;
  }
  return null;
}

// ../shelf/numtheory/src/forms.js
var I = [[1n, 0n], [0n, 1n]];
var mul2 = ([[a, b], [c, d]], [[e, f], [g, h]]) => [[a * e + b * g, a * f + b * h], [c * e + d * g, c * f + d * h]];
var inv = ([[p, q], [r, s]]) => [[s, -q], [-r, p]];

class Form {
  constructor(a, b, c) {
    this.a = big(a, "a");
    this.b = big(b, "b");
    this.c = big(c, "c");
    Object.freeze(this);
  }
  get discriminant() {
    return this.b * this.b - 4n * this.a * this.c;
  }
  at(x, y) {
    x = big(x, "x");
    y = big(y, "y");
    return this.a * x * x + this.b * x * y + this.c * y * y;
  }
  transform([[p, q], [r, s]]) {
    const { a, b, c } = this;
    return new Form(a * p * p + b * p * r + c * r * r, 2n * a * p * q + b * (p * s + q * r) + 2n * c * r * s, a * q * q + b * q * s + c * s * s);
  }
  isPrimitive() {
    return gcd4(gcd4(this.a, this.b), this.c) === 1n;
  }
  isPositiveDefinite() {
    return this.discriminant < 0n && this.a > 0n;
  }
  equals(g) {
    return g instanceof Form && g.a === this.a && g.b === this.b && g.c === this.c;
  }
  isReduced() {
    const D = this.discriminant;
    const { a, b, c } = this;
    if (D < 0n)
      return a > 0n && abs(b) <= a && a <= c && (b >= 0n || abs(b) !== a && a !== c);
    if (isSquare(D))
      return false;
    const s = isqrt3(D);
    const A = abs(a);
    return b >= 1n && b <= s && 2n * A + b >= s + 1n && 2n * A - b <= s;
  }
  reduce() {
    return reduceForm(this);
  }
  cycle() {
    if (this.discriminant <= 0n)
      refuse4("bad-argument", "only indefinite forms (D > 0) have cycles");
    return cycleOf(reduceForm(this).form).map(({ form }) => form);
  }
  toString() {
    const t = (k, v, first) => {
      if (k === 0n)
        return "";
      const sg = k < 0n ? first ? "−" : " − " : first ? "" : " + ";
      const m = abs(k) === 1n && v ? "" : String(abs(k));
      return `${sg}${m}${v}`;
    };
    const parts = [t(this.a, "x²", true)];
    parts.push(t(this.b, "xy", !parts.join("")));
    parts.push(t(this.c, "y²", !parts.join("")));
    return parts.join("") || "0";
  }
  toArray() {
    return [this.a, this.b, this.c];
  }
}
var abs = (x) => x < 0n ? -x : x;
function form(a, b, c) {
  if (Array.isArray(a))
    return new Form(...a);
  if (a instanceof Form)
    return a;
  return new Form(a, b, c);
}
var asForm = (f) => f instanceof Form ? f : form(f);
function reduceDefinite(f0) {
  let f = f0;
  let M = I;
  const apply = (N) => {
    f = f.transform(N);
    M = mul2(M, N);
  };
  for (let guard = 0;guard < 1e5; guard++) {
    if (abs(f.b) > f.a || f.b === -f.a) {
      const k = fdiv(f.a - f.b, 2n * f.a);
      apply([[1n, k], [0n, 1n]]);
      continue;
    }
    if (f.a > f.c || f.a === f.c && f.b < 0n) {
      apply([[0n, -1n], [1n, 0n]]);
      continue;
    }
    return { form: f, matrix: M };
  }
  throw new Error("reduction did not finish");
}
function rho(f, s) {
  const c = f.c;
  const C = abs(c);
  let lo = C <= s ? s + 1n - 2n * C : -C + 1n;
  const bp = lo + mod(-f.b - lo, 2n * C);
  const t = (bp + f.b) / (2n * c);
  const N = [[0n, -1n], [1n, t]];
  return { form: f.transform(N), N };
}
function reduceIndefinite(f0) {
  const D = f0.discriminant;
  if (isSquare(D))
    refuse4("bad-argument", `the discriminant ${D} is a square: the form factors into linear forms`);
  const s = isqrt3(D);
  let f = f0;
  let M = I;
  if (f.c === 0n || f.a === 0n)
    refuse4("bad-argument", "a form with a = 0 or c = 0 has a square discriminant");
  for (let guard = 0;guard < 1e6; guard++) {
    if (f.isReduced())
      return { form: f, matrix: M };
    const { form: g, N } = rho(f, s);
    f = g;
    M = mul2(M, N);
  }
  throw new Error("reduction did not finish");
}
function reduceForm(f) {
  const D = f.discriminant;
  if (D === 0n)
    refuse4("bad-argument", "the discriminant is 0");
  if (D < 0n) {
    if (f.a < 0n)
      refuse4("bad-argument", "a negative definite form: reduce −f instead");
    return reduceDefinite(f);
  }
  return reduceIndefinite(f);
}
function cycleOf(f) {
  const s = isqrt3(f.discriminant);
  const out = [{ form: f, matrix: I }];
  let g = f;
  let M = I;
  for (let guard = 0;guard < 1e6; guard++) {
    const { form: h, N } = rho(g, s);
    M = mul2(M, N);
    if (h.equals(f))
      return out;
    out.push({ form: h, matrix: M });
    g = h;
  }
  throw new Error("cycle too long");
}
function equivalent(f, g) {
  f = asForm(f);
  g = asForm(g);
  if (f.discriminant !== g.discriminant)
    return { equivalent: false, reason: "different discriminants" };
  const rf = reduceForm(f);
  const rg = reduceForm(g);
  if (f.discriminant < 0n) {
    if (!rf.form.equals(rg.form))
      return { equivalent: false, reason: `they reduce to different forms, ${rf.form} and ${rg.form}` };
    return { equivalent: true, matrix: mul2(rf.matrix, inv(rg.matrix)) };
  }
  const cyc = cycleOf(rf.form);
  const hit = cyc.find((x) => x.form.equals(rg.form));
  if (!hit)
    return { equivalent: false, reason: "the reduced form of the second is not in the cycle of the first" };
  return { equivalent: true, matrix: mul2(mul2(rf.matrix, hit.matrix), inv(rg.matrix)) };
}
function compose(f1, f2) {
  f1 = asForm(f1);
  f2 = asForm(f2);
  const D = f1.discriminant;
  if (f2.discriminant !== D)
    refuse4("bad-argument", "the forms have different discriminants");
  f1 = positiveA(f1);
  f2 = positiveA(f2);
  if (f1.a > f2.a)
    [f1, f2] = [f2, f1];
  const { a: a1, b: b1 } = f1;
  const { a: a2, b: b2, c: c2 } = f2;
  const s = (b1 + b2) / 2n;
  const n = b2 - s;
  let y1;
  let d;
  if (a2 % a1 === 0n) {
    y1 = 0n;
    d = a1;
  } else {
    const e = egcd2(a2, a1);
    y1 = e.x;
    d = e.g;
  }
  let x2;
  let y2;
  let d1;
  if (s % d === 0n) {
    y2 = -1n;
    x2 = 0n;
    d1 = d;
  } else {
    const e = egcd2(s, d);
    x2 = e.x;
    y2 = -e.y;
    d1 = e.g;
  }
  const v1 = a1 / d1;
  const v2 = a2 / d1;
  const r = mod(y1 * y2 * n - x2 * c2, v1);
  const b3 = b2 + 2n * v2 * r;
  const a3 = v1 * v2;
  const c3 = (b3 * b3 - D) / (4n * a3);
  return reduceForm(new Form(a3, b3, c3)).form;
}
function positiveA(f) {
  if (f.a > 0n)
    return f;
  if (f.discriminant < 0n)
    refuse4("bad-argument", "negative definite forms are not in the class group");
  const r = reduceForm(f).form;
  const c = cycleOf(r).find((x) => x.form.a > 0n);
  if (!c)
    refuse4("bad-argument", "no form with a > 0 in the cycle");
  return c.form;
}
function principalForm(D) {
  const d = big(D, "D");
  if (mod(d, 4n) > 1n)
    refuse4("bad-argument", `${d} is not a discriminant: it must be 0 or 1 mod 4`);
  const b = mod(d, 2n);
  return reduceForm(new Form(1n, b, (b * b - d) / 4n)).form;
}
function inverseForm(f) {
  f = asForm(f);
  return reduceForm(new Form(f.a, -f.b, f.c)).form;
}
function reducedForms(D) {
  const d = big(D, "D");
  if (mod(d, 4n) > 1n)
    refuse4("bad-argument", `${d} is not a discriminant: it must be 0 or 1 mod 4`);
  if (d === 0n || d > 0n && isSquare(d))
    refuse4("bad-argument", "the discriminant must not be a square");
  const out = [];
  if (d < 0n) {
    const A = isqrt3(-d / 3n);
    if (A > 10000000n)
      refuse4("too-large", "the discriminant is too large to list its forms");
    for (let a = 1n;a <= A; a++) {
      for (let b = -a + 1n;b <= a; b++) {
        if (mod(b - d, 2n) !== 0n)
          continue;
        const num = b * b - d;
        if (num % (4n * a) !== 0n)
          continue;
        const c = num / (4n * a);
        const f = new Form(a, b, c);
        if (f.isReduced() && f.isPrimitive())
          out.push(f);
      }
    }
    return out;
  }
  const s = isqrt3(d);
  if (s > 10000000n)
    refuse4("too-large", "the discriminant is too large to list its forms");
  for (let b = 1n;b <= s; b++) {
    if (mod(b - d, 2n) !== 0n)
      continue;
    const ac = (b * b - d) / 4n;
    for (const m of divisors(-ac)) {
      for (const a of [m, -m]) {
        const c = ac / a;
        const f = new Form(a, b, c);
        if (f.isReduced() && f.isPrimitive())
          out.push(f);
      }
    }
  }
  return out.sort((x, y) => x.b !== y.b ? x.b < y.b ? -1 : 1 : x.a < y.a ? -1 : x.a > y.a ? 1 : 0);
}
function classGroup(D) {
  const d = big(D, "D");
  let reps;
  let cycles = null;
  if (d < 0n)
    reps = reducedForms(d);
  else {
    const all = reducedForms(d);
    const seen = new Set;
    reps = [];
    cycles = [];
    for (const f of all) {
      const key = f.toArray().join(",");
      if (seen.has(key))
        continue;
      const cyc = cycleOf(f).map((x) => x.form);
      for (const g of cyc)
        seen.add(g.toArray().join(","));
      const rep = cyc.find((g) => g.a > 0n) ?? f;
      reps.push(rep);
      cycles.push(cyc);
    }
  }
  const keyOf = (f) => {
    const r = reduceForm(asForm(f)).form;
    if (d < 0n)
      return reps.findIndex((g) => g.equals(r));
    return cycles.findIndex((c) => c.some((g) => g.equals(r)));
  };
  const classOf = (f) => {
    const k = keyOf(f);
    if (k < 0)
      refuse4("bad-argument", "not a primitive form of this discriminant");
    return reps[k];
  };
  const identity = classOf(principalForm(d));
  const op = (f, g) => classOf(compose(f, g));
  const order = (f) => {
    let g = classOf(f);
    for (let k = 1n;; k++) {
      if (g.equals(identity))
        return k;
      g = op(g, f);
      if (k > BigInt(reps.length))
        throw new Error("order exceeds the class number");
    }
  };
  const h = BigInt(reps.length);
  const structure = [];
  if (reps.length <= 5000) {
    const orders = reps.map(order);
    const parts = [];
    for (const { prime: p } of h > 1n ? factor(h, { prove: false }) : []) {
      const counts = [1n];
      for (let j = 1;; j++) {
        const pj = p ** BigInt(j);
        counts.push(BigInt(orders.filter((o) => pj % o === 0n).length));
        if (counts[j] === counts[j - 1])
          break;
      }
      const atLeast = [];
      for (let j = 1;j < counts.length; j++) {
        let q = counts[j] / counts[j - 1];
        let k = 0;
        while (q > 1n) {
          q /= p;
          k++;
        }
        atLeast.push(k);
      }
      const exps = [];
      for (let j = 0;j < atLeast.length; j++) {
        const exactly = atLeast[j] - (atLeast[j + 1] ?? 0);
        for (let i = 0;i < exactly; i++)
          exps.push(p ** BigInt(j + 1));
      }
      parts.push(exps.sort((x, y) => x > y ? -1 : 1));
    }
    const width = Math.max(0, ...parts.map((x) => x.length));
    for (let i = 0;i < width; i++)
      structure.push(parts.reduce((acc, ps) => acc * (ps[i] ?? 1n), 1n));
    structure.reverse();
  }
  return {
    D: d,
    h,
    forms: reps,
    identity,
    classOf,
    compose: op,
    inverse: (f) => classOf(inverseForm(f)),
    order,
    structure: reps.length <= 5000 ? structure.length ? structure : [1n].slice(0, h === 1n ? 0 : 1) : null
  };
}
function classNumber(D) {
  return classGroup(D).h;
}
function representations(f, n) {
  f = asForm(f);
  const N = big(n, "n");
  if (!f.isPositiveDefinite())
    refuse4("bad-argument", "representations lists them for positive definite forms; use represent for others");
  const D = -f.discriminant;
  const Y = isqrt3(4n * f.a * N / D);
  if (Y > 10000000n)
    refuse4("too-large", "n is too large to search");
  const out = [];
  for (let y = -Y;y <= Y; y++) {
    const disc = (f.b * y) ** 2n - 4n * f.a * (f.c * y * y - N);
    if (disc < 0n || !isSquare(disc))
      continue;
    const r = isqrt3(disc);
    for (const sg of r ? [1n, -1n] : [1n]) {
      const num = -f.b * y + sg * r;
      if (num % (2n * f.a) === 0n)
        out.push([num / (2n * f.a), y]);
    }
  }
  return out.sort((u, v) => u[0] !== v[0] ? u[0] < v[0] ? -1 : 1 : u[1] < v[1] ? -1 : 1);
}
function represent(f, n) {
  f = asForm(f);
  const N = big(n, "n");
  if (N <= 0n)
    refuse4("bad-argument", "n must be positive (use −f for negative values)");
  const D = f.discriminant;
  for (const b of sqrtsMod(D, 4n * N)) {
    if (b >= 2n * N)
      continue;
    const g = new Form(N, b, (b * b - D) / (4n * N));
    const e = equivalent(f, g);
    if (e.equivalent) {
      const [x, y] = [e.matrix[0][0], e.matrix[1][0]];
      if (f.at(x, y) !== N)
        throw new Error("internal check failed");
      return [x, y];
    }
  }
  return null;
}

// ../shelf/numtheory/src/padic.js
var VALUATION_SEARCH = 2000;
function vq(r, p) {
  if (r.numerator === 0n)
    return Infinity;
  return val(r.numerator, p) - val(r.denominator, p);
}
function residue(r, p, k) {
  const pk = p ** BigInt(k);
  if (k <= 0)
    return 0n;
  return mod(r.numerator * inverse2(mod(r.denominator, pk), pk), pk);
}

class Padic {
  #rule;
  #cache = new Map;
  #val;
  constructor(p, rule, vmin, exact = null) {
    this.p = p;
    this.#rule = rule;
    this.vmin = vmin;
    this.exact = exact;
    if (exact)
      this.#val = vq(exact, p);
    Object.freeze(this);
  }
  approx(N) {
    if (this.exact)
      return this.exact;
    N = Math.max(N, this.vmin);
    if (!this.#cache.has(N)) {
      let best = null;
      for (const [k, r] of this.#cache)
        if (k >= N && (best === null || k < best[0]))
          best = [k, r];
      this.#cache.set(N, best ? best[1] : this.#rule(N));
    }
    return this.#cache.get(N);
  }
  valuation(limit = VALUATION_SEARCH) {
    if (this.#val !== undefined)
      return this.#val;
    for (let N = this.vmin + 8;; N += Math.max(8, N - this.vmin)) {
      const r = this.approx(N);
      const v = vq(r, this.p);
      if (v < N) {
        this.#val = v;
        return v;
      }
      if (N - this.vmin > limit)
        refuse4("unknown-valuation", `this ${this.p}-adic number is 0 to ${N} digits; it may be exactly 0, which a computation by digits cannot show`);
    }
  }
  norm() {
    if (this.exact && this.exact.numerator === 0n)
      return new Rational(0n);
    const v = this.valuation();
    return v >= 0 ? new Rational(1n, this.p ** BigInt(v)) : new Rational(this.p ** BigInt(-v));
  }
  isZero() {
    return !!this.exact && this.exact.numerator === 0n;
  }
  mod(N) {
    const k = Number(N);
    const r = this.approx(k);
    if (vq(r, this.p) < 0)
      refuse4("bad-argument", "this number is not a p-adic integer (it has a negative valuation)");
    return residue(r, this.p, k);
  }
  digits(count = 20) {
    const k = Number(count);
    if (this.isZero())
      return { valuation: Infinity, digits: [] };
    const v = this.valuation();
    const r = this.approx(v + k);
    const u = r.multiply(v >= 0 ? new Rational(1n, this.p ** BigInt(v)) : new Rational(this.p ** BigInt(-v)));
    let m = residue(u, this.p, k);
    const out = [];
    for (let i = 0;i < k; i++) {
      out.push(m % this.p);
      m /= this.p;
    }
    return { valuation: v, digits: out };
  }
  toString(count = 20) {
    if (this.isZero())
      return "0";
    const { valuation: v, digits } = this.digits(count);
    const sep = this.p > 10n ? " " : "";
    const ds = digits.map(String);
    let whole = [];
    let frac = [];
    for (let i = 0;i < ds.length; i++)
      (v + i >= 0 ? whole : frac).push(ds[i]);
    if (v > 0)
      whole = [...Array(v).fill("0"), ...whole];
    const left = whole.reverse().join(sep) || "0";
    const right = frac.reverse().join(sep);
    return `…${left}${right ? "." + right : ""}`;
  }
  equalsTo(y, N) {
    const d = this.sub(y).approx(N);
    return vq(d, this.p) >= N;
  }
  #same(y) {
    const z = y instanceof Padic ? y : padic(y, this.p);
    if (z.p !== this.p)
      refuse4("bad-argument", `a ${this.p}-adic number and a ${z.p}-adic number cannot be combined`);
    return z;
  }
  add(y) {
    const z = this.#same(y);
    if (this.exact && z.exact)
      return padic(this.exact.add(z.exact), this.p);
    return new Padic(this.p, (N) => this.approx(N).add(z.approx(N)), Math.min(this.vmin, z.vmin));
  }
  neg() {
    if (this.exact)
      return padic(this.exact.negate(), this.p);
    return new Padic(this.p, (N) => this.approx(N).negate(), this.vmin);
  }
  sub(y) {
    return this.add(this.#same(y).neg());
  }
  mul(y) {
    const z = this.#same(y);
    if (this.exact && z.exact)
      return padic(this.exact.multiply(z.exact), this.p);
    const vx = this.exact ? this.valuation() : this.vmin;
    const vy = z.exact ? z.valuation() : z.vmin;
    if (vx === Infinity || vy === Infinity)
      return padic(0, this.p);
    return new Padic(this.p, (N) => this.approx(Math.max(N - vy, vx)).multiply(z.approx(Math.max(N - vx, vy))), vx + vy);
  }
  inv() {
    if (this.exact) {
      if (this.exact.numerator === 0n)
        refuse4("bad-argument", "division by 0");
      return padic(this.exact.reciprocal(), this.p);
    }
    const v = this.valuation();
    const p = this.p;
    return new Padic(p, (N) => {
      const k = N + v;
      if (k <= 0)
        return new Rational(0n);
      const r = this.approx(k + v);
      const u = r.multiply(v >= 0 ? new Rational(1n, p ** BigInt(v)) : new Rational(p ** BigInt(-v)));
      const ui = inverse2(residue(u, p, k), p ** BigInt(k));
      return v >= 0 ? new Rational(ui, p ** BigInt(v)) : new Rational(ui * p ** BigInt(-v));
    }, -v);
  }
  div(y) {
    return this.mul(this.#same(y).inv());
  }
  pow(k) {
    let e = big(k, "k");
    if (e < 0n)
      return this.inv().pow(-e);
    let r = padic(1, this.p);
    let b = this;
    while (e > 0n) {
      if (e & 1n)
        r = r.mul(b);
      b = b.mul(b);
      e >>= 1n;
    }
    return r;
  }
  isSquare() {
    if (this.isZero())
      return true;
    const v = this.valuation();
    if (v % 2)
      return false;
    const u = this.mul(padic(new Rational(1n), this.p).shift(-v));
    if (this.p === 2n)
      return u.mod(3) === 1n;
    return sqrtMod2(u.mod(1), this.p) !== null;
  }
  shift(k) {
    const K = Number(k);
    const f = K >= 0 ? new Rational(this.p ** BigInt(K)) : new Rational(1n, this.p ** BigInt(-K));
    return this.mul(padic(f, this.p));
  }
  sqrt() {
    if (this.isZero())
      return this;
    const p = this.p;
    const v = this.valuation();
    if (v % 2)
      refuse4("not-a-square", `the valuation ${v} is odd`);
    const u = this.shift(-v);
    let r0;
    if (p === 2n) {
      if (u.mod(3) !== 1n)
        refuse4("not-a-square", "a 2-adic unit is a square only when it is 1 mod 8");
      r0 = 1n;
    } else {
      r0 = sqrtMod2(u.mod(1), p);
      if (r0 === null)
        refuse4("not-a-square", `${u.mod(1)} is not a square mod ${p}`);
    }
    return henselRoot([u.neg(), padic(0, p), padic(1, p)], r0, p).shift(v / 2);
  }
  exp() {
    const p = this.p;
    const need = p === 2n ? 2 : 1;
    if (this.isZero())
      return padic(1, p);
    const vx = this.vmin >= need ? this.vmin : this.valuation();
    if (vx < need)
      refuse4("diverges", `exp converges only for v(x) ≥ ${need}; here v(x) = ${vx}`);
    const pm1 = Number(p - 1n);
    return new Padic(p, (N) => {
      let T = 1;
      while (T * vx - (T - 1) / pm1 < N)
        T++;
      const a = this.approx(N + 2);
      let term = new Rational(1n);
      let sum = new Rational(1n);
      for (let n = 1;n < T; n++) {
        term = term.multiply(a).divide(new Rational(BigInt(n)));
        sum = sum.add(term);
      }
      return sum;
    }, 0);
  }
  log() {
    const p = this.p;
    if (this.isZero())
      refuse4("bad-argument", "log 0 is undefined");
    const v = this.valuation();
    const u = v ? this.shift(-v) : this;
    const need = p === 2n ? 2 : 1;
    const y = u.sub(padic(1, p));
    if (y.isZero())
      return padic(0, p);
    let vy;
    try {
      vy = y.valuation(200);
    } catch {
      return padic(0, p);
    }
    if (vy < need) {
      const k = p === 2n ? 2n : p - 1n;
      return u.pow(k).log().div(padic(k, p));
    }
    return new Padic(p, (N) => {
      let T = 1;
      const lp = (n) => Math.floor(Math.log(n) / Math.log(Number(p)) + 0.000000001);
      while (!(T * vy - lp(T) >= N && T * vy - lp(T) >= N + 1 - vy))
        T++;
      T += 2;
      const a = y.approx(N + lp(T) + 2);
      let pw = new Rational(1n);
      let sum = new Rational(0n);
      for (let n = 1;n <= T; n++) {
        pw = pw.multiply(a);
        const t = pw.divide(new Rational(BigInt(n)));
        sum = n % 2 ? sum.add(t) : sum.subtract(t);
      }
      return sum;
    }, vy);
  }
}
function henselRoot(coefficients, r0, p) {
  const P = big(p, "p");
  const cs = coefficients.map((c) => padic(c, P));
  if (cs.some((c) => !c.isZero() && c.vmin < 0 && c.valuation() < 0))
    refuse4("bad-argument", "the coefficients must be p-adic integers");
  const R0 = big(r0, "r0");
  const at = (M, x) => {
    const pm = P ** BigInt(M);
    const ints = cs.map((c) => c.mod(M));
    let f = 0n;
    let d = 0n;
    for (let i = ints.length - 1;i >= 0; i--) {
      d = mod(d * x + f, pm);
      f = mod(f * x + ints[i], pm);
    }
    return { f, d, pm };
  };
  const M0 = 64;
  const z = at(M0, R0);
  const dv = val(z.d, P);
  if (dv >= M0)
    refuse4("singular", "f'(r0) vanishes to the working precision; Hensel's lemma does not apply");
  if (val(z.f, P) <= 2 * dv)
    refuse4("bad-argument", `Hensel's condition fails: v(f(r0)) = ${val(z.f, P)} is not more than 2·v(f'(r0)) = ${2 * dv}`);
  return new Padic(P, (N) => {
    const M = Math.max(N, 1) + 2 * dv + 2;
    let x = R0;
    for (let it = 0;it < 200; it++) {
      const { f, d, pm } = at(M, x);
      if (val(f, P) >= Math.max(N, 1) + 2 * dv || f === 0n)
        break;
      const pd = P ** BigInt(dv);
      const w = inverse2(mod(d / pd, pm / pd), pm / pd);
      x = mod(x - f / pd * w, pm / pd);
    }
    return new Rational(x);
  }, 0);
}
function teichmuller(a, p) {
  const P = big(p, "p");
  const A = mod(big(a, "a"), P);
  if (A === 0n)
    return padic(0, P);
  return new Padic(P, (N) => {
    const k = Math.max(N, 1);
    const pk = P ** BigInt(k);
    let x = A;
    for (let i = 0;i < k; i++)
      x = powmodBig(x, P, pk);
    return new Rational(x);
  }, 0);
}
var powmodBig = (a, e, m) => {
  let r = 1n;
  a = mod(a, m);
  while (e > 0n) {
    if (e & 1n)
      r = r * a % m;
    a = a * a % m;
    e >>= 1n;
  }
  return r;
};
function expansion(x, p) {
  const P = big(p, "p");
  const r = rat(x, "x");
  if (r.numerator === 0n)
    return { valuation: Infinity, preperiod: [], period: [0n] };
  const v = vq(r, P);
  const u = r.multiply(v >= 0 ? new Rational(1n, P ** BigInt(v)) : new Rational(P ** BigInt(v < 0 ? -v : 0)));
  let n = u.numerator;
  const d = u.denominator;
  const dinv = inverse2(mod(d, P), P);
  const seen = new Map;
  const digits = [];
  while (!seen.has(n)) {
    seen.set(n, digits.length);
    const dg = mod(n * dinv, P);
    digits.push(dg);
    n = (n - dg * d) / P;
  }
  const k = seen.get(n);
  return { valuation: v, preperiod: digits.slice(0, k), period: digits.slice(k) };
}
function padicValuation(x, p) {
  return vq(rat(x, "x"), big(p, "p"));
}
function padicNorm(x, p) {
  const r = rat(x, "x");
  const P = big(p, "p");
  if (r.numerator === 0n)
    return new Rational(0n);
  const v = vq(r, P);
  return v >= 0 ? new Rational(1n, P ** BigInt(v)) : new Rational(P ** BigInt(-v));
}
function padic(x, p) {
  const P = big(p, "p");
  if (P < 2n)
    throw new RangeError("p must be a prime");
  if (x instanceof Padic) {
    if (x.p !== P)
      refuse4("bad-argument", "a p-adic number for another prime");
    return x;
  }
  const r = rat(x, "x");
  return new Padic(P, () => r, r.numerator === 0n ? 0 : vq(r, P), r);
}

// ../shelf/numtheory/src/linear.js
var modp = (a, p) => {
  a %= p;
  return a < 0n ? a + p : a;
};
var unitVec = (i, n) => Array.from({ length: n }, (_, j) => i === j ? 1n : 0n);
var identity = (n) => Array.from({ length: n }, (_, i) => unitVec(i, n));
var isZeroVec = (v) => v.every((x) => x === 0n);
var fdivr = (a, b) => {
  const q = a / b;
  return a % b !== 0n && a < 0n ? q - 1n : q;
};
function hnfLower(rows, n) {
  const A = rows.filter((r) => !isZeroVec(r)).map((r) => r.slice());
  const out = new Array(n);
  let free = A;
  for (let col = n - 1;col >= 0; col--) {
    let piv = null;
    const rest = [];
    for (const r of free) {
      if (r[col] === 0n) {
        rest.push(r);
        continue;
      }
      if (!piv) {
        piv = r;
        continue;
      }
      let a = piv;
      let b = r;
      while (b[col] !== 0n) {
        const q = fdivr(a[col], b[col] < 0n ? -b[col] : b[col]) * (b[col] < 0n ? -1n : 1n);
        const t = a.map((x, j) => x - q * b[j]);
        a = b;
        b = t;
      }
      piv = a;
      if (!isZeroVec(b))
        rest.push(b);
    }
    if (!piv)
      throw new RangeError("the rows do not span a lattice of full rank");
    if (piv[col] < 0n)
      piv = piv.map((x) => -x);
    out[col] = piv;
    free = rest;
  }
  for (let j = 1;j < n; j++) {
    for (let i = j - 1;i >= 0; i--) {
      const q = fdivr(out[j][i], out[i][i]);
      if (q !== 0n)
        for (let k = 0;k <= i; k++)
          out[j][k] -= q * out[i][k];
    }
  }
  return out;
}
function spanMod(vectors, p) {
  const A = vectors.map((r) => r.map((x) => modp(x, p)));
  const c = A.length ? A[0].length : 0;
  const pivots = [];
  let rank = 0;
  for (let col = 0;col < c && rank < A.length; col++) {
    let piv = -1;
    for (let i = rank;i < A.length; i++) {
      if (A[i][col] !== 0n) {
        piv = i;
        break;
      }
    }
    if (piv < 0)
      continue;
    [A[rank], A[piv]] = [A[piv], A[rank]];
    const inv = inverse2(A[rank][col], p);
    A[rank] = A[rank].map((x) => x * inv % p);
    for (let i = 0;i < A.length; i++) {
      if (i === rank || A[i][col] === 0n)
        continue;
      const f = A[i][col];
      A[i] = A[i].map((x, j) => modp(x - f * A[rank][j], p));
    }
    pivots.push(col);
    rank++;
  }
  return { rows: A.slice(0, rank), pivots, p };
}
function reduceMod(v, S) {
  const p = S.p;
  let w = v.map((x) => modp(x, p));
  S.rows.forEach((row, k) => {
    const f = w[S.pivots[k]];
    if (f !== 0n)
      w = w.map((x, j) => modp(x - f * row[j], p));
  });
  return w;
}
var sameSpace = (S, T) => S.rows.length === T.rows.length && S.rows.every((r, i) => r.every((x, j) => x === T.rows[i][j]));
function kernelMod(M, p) {
  const r = M.length;
  if (!r)
    return [];
  const c = M[0].length;
  const A = M.map((row, i) => [...row.map((x) => modp(x, p)), ...unitVec(i, r)]);
  let rank = 0;
  for (let col = 0;col < c && rank < r; col++) {
    let piv = -1;
    for (let i = rank;i < r; i++) {
      if (A[i][col] !== 0n) {
        piv = i;
        break;
      }
    }
    if (piv < 0)
      continue;
    [A[rank], A[piv]] = [A[piv], A[rank]];
    const inv = inverse2(A[rank][col], p);
    for (let i = rank + 1;i < r; i++) {
      if (A[i][col] === 0n)
        continue;
      const f = A[i][col] * inv % p;
      A[i] = A[i].map((x, j) => modp(x - f * A[rank][j], p));
    }
    rank++;
  }
  return A.slice(rank).map((row) => row.slice(c));
}
function det(M) {
  const n = M.length;
  if (n === 0)
    return 1n;
  const A = M.map((r) => r.slice());
  let sign = 1n;
  let prev = 1n;
  for (let k = 0;k < n - 1; k++) {
    if (A[k][k] === 0n) {
      const s = A.findIndex((r, i) => i > k && r[k] !== 0n);
      if (s < 0)
        return 0n;
      [A[k], A[s]] = [A[s], A[k]];
      sign = -sign;
    }
    for (let i = k + 1;i < n; i++) {
      for (let j = k + 1;j < n; j++)
        A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev;
      A[i][k] = 0n;
    }
    prev = A[k][k];
  }
  return sign * A[n - 1][n - 1];
}
function inverseInt(M) {
  const n = M.length;
  const A = M.map((r, i) => [...r.map((x) => [x, 1n]), ...unitVec(i, n).map((x) => [x, 1n])]);
  const red = ([a, b]) => {
    if (a === 0n)
      return [0n, 1n];
    const g = gcd4(a, b);
    return b < 0n ? [-a / g, -b / g] : [a / g, b / g];
  };
  const sub = ([a, b], [c, d]) => red([a * d - c * b, b * d]);
  const mul = ([a, b], [c, d]) => red([a * c, b * d]);
  const div = ([a, b], [c, d]) => red([a * d, b * c]);
  for (let c = 0;c < n; c++) {
    const s = A.findIndex((r, i) => i >= c && r[c][0] !== 0n);
    if (s < 0)
      throw new RangeError("the matrix is singular");
    [A[c], A[s]] = [A[s], A[c]];
    const pv = A[c][c];
    A[c] = A[c].map((x) => div(x, pv));
    for (let i = 0;i < n; i++) {
      if (i === c || A[i][c][0] === 0n)
        continue;
      const f = A[i][c];
      A[i] = A[i].map((x, j) => sub(x, mul(f, A[c][j])));
    }
  }
  let den = 1n;
  for (const row of A)
    for (let j = n;j < 2 * n; j++)
      den = den * row[j][1] / gcd4(den, row[j][1]);
  return { inv: A.map((row) => row.slice(n).map(([a, b]) => a * (den / b))), den };
}
function rowTimes(v, M) {
  const c = M[0].length;
  const out = new Array(c).fill(0n);
  for (let i = 0;i < v.length; i++) {
    if (v[i] === 0n)
      continue;
    for (let j = 0;j < c; j++)
      out[j] += v[i] * M[i][j];
  }
  return out;
}
var content = (v) => v.reduce((g, x) => gcd4(g, x), 0n);

// ../shelf/numtheory/src/order.js
var SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻" };
var sup = (k) => String(k).replace(/[-\d]/g, (ch) => SUP[ch]);
var cache = new WeakMap;
function ringOfIntegers(K, options = {}) {
  const F = K instanceof Order ? K.field : K instanceof NumberField2 ? K : new NumberField2(K, options);
  if (K instanceof Order)
    return K;
  if (!cache.has(F))
    cache.set(F, new Order(F));
  return cache.get(F);
}
var integralBasis = (K) => ringOfIntegers(K).basis;
var fieldDiscriminant = (K) => ringOfIntegers(K).discriminant;
var primeDecomposition = (K, p) => ringOfIntegers(K).primesAbove(p);

class Order {
  constructor(field) {
    this.field = field;
    const n = this.n = field.n;
    this.degree = n;
    const m = field.m;
    let c = 1n;
    let L = 1n;
    for (const [, d] of m)
      L = L * d / gcd4(L, d);
    for (const { prime: p } of L > 1n ? factor(L) : []) {
      let k = 0;
      for (let i = 1;i <= n; i++)
        k = Math.max(k, Math.ceil(val(m[n - i][1], p) / i));
      c *= p ** BigInt(k);
    }
    this.c = c;
    this.T = m.map(([a, b], j) => a * c ** BigInt(n - j) / b);
    this.polyDiscriminant = this.#discT();
    this.steps = [];
    this.#round2();
    const idx = this.dW ** BigInt(n) / this.W.reduce((s, r, i) => s * r[i], 1n);
    this.index = idx;
    this.scale = c;
    this.discriminant = this.polyDiscriminant / (idx * idx);
    const r1 = countRealRoots2(this.T);
    this.signature = [r1, (n - r1) / 2];
    this._primes = new Map;
  }
  _pmul(a, b) {
    const n = this.n;
    const r = new Array(2 * n - 1).fill(0n);
    for (let i = 0;i < n; i++) {
      if (a[i] === 0n)
        continue;
      for (let j = 0;j < n; j++)
        r[i + j] += a[i] * b[j];
    }
    for (let k = 2 * n - 2;k >= n; k--) {
      const t = r[k];
      if (t === 0n)
        continue;
      for (let j = 0;j < n; j++)
        r[k - n + j] -= t * this.T[j];
    }
    return r.slice(0, n);
  }
  #discT() {
    const n = this.n;
    const T = this.T;
    const s = [BigInt(n)];
    for (let k = 1;k <= 2 * n - 2; k++) {
      let t = 0n;
      for (let j = 1;j <= Math.min(k, n); j++)
        t += j === k ? BigInt(k) * T[n - j] : T[n - j] * s[k - j];
      s.push(-t);
    }
    return det(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => s[i + j])));
  }
  #setBasis(W, dW) {
    let g = dW;
    for (const row of W)
      g = gcd4(g, content(row));
    this.W = W.map((r) => r.map((x) => x / g));
    this.dW = dW / g;
    const { inv, den } = inverseInt(this.W);
    this.Winv = inv;
    this.dInv = den;
    const n = this.n;
    this.mt = this.W.map((wi) => this.W.map((wj) => {
      const prod = this._pmul(wi, wj);
      const v = rowTimes(prod, this.Winv);
      const d = this.dW * this.dInv;
      return v.map((x) => {
        if (x % d !== 0n)
          throw new Error("the basis does not span a ring");
        return x / d;
      });
    }));
    this._tr = null;
  }
  _mul(a, b) {
    const n = this.n;
    const out = new Array(n).fill(0n);
    for (let i = 0;i < n; i++) {
      if (a[i] === 0n)
        continue;
      for (let j = 0;j < n; j++) {
        if (b[j] === 0n)
          continue;
        const t = a[i] * b[j];
        const row = this.mt[i][j];
        for (let k = 0;k < n; k++)
          out[k] += t * row[k];
      }
    }
    return out;
  }
  _mulMod(a, b, p) {
    return this._mul(a, b).map((x) => modp(x, p));
  }
  _powMod(a, e, p) {
    let r = unitVec(0, this.n);
    let b = a.map((x) => modp(x, p));
    while (e > 0n) {
      if (e & 1n)
        r = this._mulMod(r, b, p);
      b = this._mulMod(b, b, p);
      e >>= 1n;
    }
    return r;
  }
  _trace(a) {
    if (!this._tr)
      this._tr = this.mt.map((rows) => rows.reduce((s, r, j) => s + r[j], 0n));
    return a.reduce((s, x, k) => s + x * this._tr[k], 0n);
  }
  _norm(a) {
    return det(identity(this.n).map((e) => this._mul(e, a)));
  }
  _radical(p) {
    const n = this.n;
    if (p > BigInt(n)) {
      const M = identity(n).map((ei) => identity(n).map((ej) => modp(this._trace(this._mul(ei, ej)), p)));
      return kernelMod(M, p);
    }
    let q = p;
    while (q < BigInt(n))
      q *= p;
    return kernelMod(identity(n).map((e) => this._powMod(e, q, p)), p);
  }
  #round2() {
    const n = this.n;
    this.#setBasis(identity(n), 1n);
    const D = this.polyDiscriminant;
    const fs = abs2(D) > 1n ? factor(D) : [];
    for (const { prime: p, exponent } of fs) {
      if (exponent < 2)
        continue;
      const gains = [];
      for (;; ) {
        const rad = this._radical(p);
        const G = hnfLower([...rad, ...identity(n).map((r) => r.map((x) => x * p))], n);
        const { inv: Ginv, den: gden } = inverseInt(G);
        const maps = identity(n).map((e) => {
          const flat = [];
          for (const g of G) {
            const v = rowTimes(this._mul(e, g), Ginv);
            for (const x of v)
              flat.push(modp(x / gden, p));
          }
          return flat;
        });
        const U = kernelMod(maps, p);
        if (!U.length)
          break;
        gains.push(U.length);
        const rows = [...this.W.map((r) => r.map((x) => x * p)), ...U.map((u) => rowTimes(u, this.W))];
        this.#setBasis(hnfLower(rows, n), this.dW * p);
      }
      const total = gains.reduce((s, x) => s + x, 0);
      this.steps.push({ p, exponent, indexExponent: total, rounds: gains.length, note: total ? `the order grows by index ${p}${total > 1 ? sup(total) : ""} in ${gains.length} round${gains.length > 1 ? "s" : ""}` : `already maximal at ${p}` });
    }
  }
  _coords(x) {
    if (x && x.v && typeof x.d === "bigint")
      return x;
    const el = this.field.of(typeof x === "number" ? BigInt(x) : x);
    const n = this.n;
    let d = 1n;
    const cs = Array.from({ length: n }, (_, i) => {
      const [a, b] = el.c[i] ?? [0n, 1n];
      return [a, b * this.c ** BigInt(i)];
    });
    for (const [, b] of cs)
      d = d * b / gcd4(d, b);
    const theta = cs.map(([a, b]) => a * (d / b));
    const v = rowTimes(theta, this.Winv);
    return normal(v.map((t) => t * this.dW), d * this.dInv);
  }
  _element(v, d = 1n) {
    const theta = rowTimes(v, this.W);
    const den = this.dW * d;
    const pairs = theta.map((t, i) => {
      const a = t * this.c ** BigInt(i);
      const g = gcd4(a, den) || 1n;
      return [a / g, den / g];
    });
    return this.field.of(pairs.some(([a]) => a !== 0n) ? pairs : 0n);
  }
  get basis() {
    return this._basis ??= identity(this.n).map((e) => this._element(e));
  }
  coordinates(x) {
    const { v, d } = this._coords(x);
    return v.map((t) => new Rational(t, d));
  }
  element(coords) {
    if (coords.length !== this.n)
      throw new RangeError(`expected ${this.n} coordinates`);
    let d = 1n;
    const rs = coords.map((t) => t instanceof Rational ? t : new Rational(typeof t === "number" ? BigInt(t) : t));
    for (const r of rs)
      d = d * r.denominator / gcd4(d, r.denominator);
    return this._element(rs.map((r) => r.numerator * (d / r.denominator)), d);
  }
  contains(x) {
    return this._coords(x).d === 1n;
  }
  get traceMatrix() {
    return identity(this.n).map((ei) => identity(this.n).map((ej) => this._trace(this._mul(ei, ej))));
  }
  primesAbove(p) {
    p = big(p, "p");
    if (this._primes.has(p))
      return this._primes.get(p);
    if (p < 2n || factor(p).length !== 1 || factor(p)[0].exponent !== 1)
      refuse4("bad-argument", `${p} is not a prime`);
    const n = this.n;
    const one = unitVec(0, n);
    const found = [];
    const split = (H) => {
      const free = [];
      for (let j = 0;j < n; j++)
        if (!H.pivots.includes(j))
          free.push(j);
      const m = free.length;
      const toFree = (v) => free.map((j) => v[j]);
      const frob = free.map((j) => {
        const e = unitVec(j, n);
        const y = reduceMod(this._powMod(e, p, p).map((x, k) => x - e[k]), H);
        return toFree(y);
      });
      const ker = kernelMod(frob, p).map((k) => {
        const v = new Array(n).fill(0n);
        k.forEach((x, i) => v[free[i]] = x);
        return v;
      });
      if (ker.length === 1) {
        found.push({ H, f: m });
        return;
      }
      const oneR = reduceMod(one, H);
      const alpha = ker.find((k) => spanMod([k, oneR], p).rows.length === 2);
      const pows = [oneR];
      let rel = null;
      while (!rel) {
        const next = reduceMod(this._mulMod(pows[pows.length - 1], alpha, p), H);
        pows.push(next);
        const k = kernelMod(pows, p);
        if (k.length)
          rel = k[0];
      }
      const roots = rootsOfSplit(rel, p);
      for (const r of roots) {
        const shifted = alpha.map((x, k) => modp(x - r * one[k], p));
        split(spanMod([...H.rows, ...identity(n).map((e) => this._mulMod(e, shifted, p))], p));
      }
    };
    split(spanMod(this._radical(p), p));
    const primes = found.map(({ H, f }) => new PrimeIdeal(this, p, H, f));
    primes.sort((a, b) => a.f - b.f || a.e - b.e || cmpVec(a.pi, b.pi));
    primes.forEach((P, i) => P.index = i);
    const total = primes.reduce((s, P) => s + P.e * P.f, 0);
    if (total !== n)
      throw new Error(`Σ e·f = ${total} ≠ ${n} above ${p}`);
    this._primes.set(p, primes);
    return primes;
  }
  describePrime(p) {
    const Ps = this.primesAbove(p);
    const kind = Ps.length === 1 && Ps[0].e === 1 ? "inert" : Ps.every((P) => P.e === 1) ? Ps.length === this.n ? "splits completely" : "splits" : Ps.length === 1 && Ps[0].f === 1 && this.n > 2 ? "totally ramified" : "ramified";
    return { p: big(p), kind, primes: Ps, text: `${p}·O = ${Ps.map((P) => `${P}${P.e > 1 ? sup(P.e) : ""}`).join(" · ")}` };
  }
  get ramifiedPrimes() {
    return abs2(this.discriminant) > 1n ? factor(this.discriminant).map((x) => x.prime) : [];
  }
  ideal(...gens) {
    if (gens.length === 1 && gens[0] instanceof Ideal)
      return gens[0];
    if (gens.length === 1 && gens[0] instanceof PrimeIdeal)
      return gens[0].toIdeal();
    if (gens.length === 1 && Array.isArray(gens[0]) && gens[0].some((g) => g instanceof NumberFieldElement2))
      gens = gens[0];
    const cs = gens.map((g) => this._coords(g)).filter((c) => !isZeroVec(c.v));
    if (!cs.length)
      refuse4("bad-argument", "the zero ideal is not supported");
    let d = 1n;
    for (const c of cs)
      d = d * c.d / gcd4(d, c.d);
    const rows = [];
    for (const c of cs) {
      const v = c.v.map((x) => x * (d / c.d));
      for (const e of identity(this.n))
        rows.push(this._mul(e, v));
    }
    return Ideal._make(this, hnfLower(rows, this.n), d);
  }
  get unitIdeal() {
    return this._unit ??= Ideal._make(this, identity(this.n), 1n);
  }
  toString() {
    return `the ring of integers of ${this.field}: discriminant ${this.discriminant}, basis ${this.basis.join(", ")}`;
  }
}
var cmpVec = (a, b) => {
  for (let i = 0;i < a.length; i++)
    if (a[i] !== b[i])
      return a[i] < b[i] ? -1 : 1;
  return 0;
};
function normal(v, d) {
  if (d < 0n) {
    d = -d;
    v = v.map((x) => -x);
  }
  let g = d;
  for (const x of v)
    g = gcd4(g, x);
  return g > 1n ? { v: v.map((x) => x / g), d: d / g } : { v, d };
}
function rootsOfSplit(f, p) {
  if (p < 200n) {
    const out = [];
    for (let r = 0n;r < p; r++) {
      let s = 0n;
      for (let i = f.length - 1;i >= 0; i--)
        s = (s * r + f[i]) % p;
      if (s === 0n)
        out.push(r);
    }
    return out;
  }
  return factorModP2(f, p).map((g) => modp(-g[0], p));
}

class PrimeIdeal {
  constructor(order, p, H, f) {
    this.order = order;
    this.p = p;
    this.f = f;
    this.space = H;
    const n = order.n;
    this.pi = this.#generator();
    if (!H.rows.length)
      this.tau = unitVec(0, n);
    else {
      const maps = identity(n).map((e) => H.rows.flatMap((b) => order._mulMod(e, b, p)));
      this.tau = kernelMod(maps, p)[0];
    }
    this.e = this._valInt(unitVec(0, n).map((x) => x * p));
    this.norm = p ** BigInt(f);
  }
  #generator() {
    const { order: O, p, space: H } = this;
    const n = O.n;
    if (!H.rows.length)
      return new Array(n).fill(0n);
    const good = (v) => sameSpace(spanMod(identity(n).map((e) => O._mulMod(e, v, p)), p), H);
    if (O.index % p !== 0n && n > 1) {
      const theta = thetaCoords(O);
      const pows = [reduceMod(unitVec(0, n), H)];
      let rel = null;
      while (!rel) {
        pows.push(reduceMod(O._mulMod(pows[pows.length - 1], theta.v, p), H));
        const k = kernelMod(pows, p);
        if (k.length)
          rel = k[0];
      }
      if (rel[rel.length - 1] !== 0n) {
        const deg = rel.length - 1;
        const inv = modInv(rel[deg], p);
        const g = rel.map((x) => x * inv % p);
        let acc = new Array(n).fill(0n);
        for (let i = deg;i >= 0; i--) {
          acc = O._mul(acc, theta.v);
          acc[0] += g[i];
        }
        if (good(acc)) {
          this.kummer = g;
          return acc;
        }
      }
    }
    const B = H.rows;
    for (const b of B)
      if (good(b))
        return centre(b, p);
    const lim = p < 5n ? Number(p) : 5;
    for (let bound = 2;bound <= lim; bound++) {
      const idx = new Array(B.length).fill(0);
      for (;; ) {
        let k = 0;
        while (k < B.length && ++idx[k] === bound)
          idx[k++] = 0;
        if (k === B.length)
          break;
        if (!idx.includes(bound - 1))
          continue;
        const v = new Array(n).fill(0n);
        idx.forEach((c, i) => {
          if (c)
            for (let j = 0;j < n; j++)
              v[j] += BigInt(c) * B[i][j];
        });
        if (good(v))
          return centre(v, p);
      }
    }
    let seed = 12345n;
    for (let t = 0;t < 1e4; t++) {
      const v = new Array(n).fill(0n);
      for (const b of B) {
        seed = (seed * 6364136223846793005n + 1442695040888963407n) % (1n << 64n);
        const c = (seed >> 20n) % p;
        for (let j = 0;j < n; j++)
          v[j] += c * b[j];
      }
      if (good(v))
        return centre(v, p);
    }
    throw new Error("no second generator found");
  }
  _valInt(v) {
    const { order: O, p } = this;
    if (isZeroVec(v))
      return Infinity;
    const c = content(v);
    let k = 0;
    const vc = val(c, p);
    let x = v;
    if (this.e !== undefined && vc > 0) {
      const q = p ** BigInt(vc);
      x = v.map((t) => t / q);
      k = vc * this.e;
    }
    for (;; ) {
      const y = O._mul(x, this.tau);
      if (!y.every((t) => t % p === 0n))
        return k;
      x = y.map((t) => t / p);
      k++;
    }
  }
  valuation(x) {
    if (x instanceof PrimeIdeal)
      return x === this || x.order === this.order && x.p === this.p && sameSpace(x.space, this.space) ? 1 : 0;
    if (x instanceof Ideal) {
      let best = Infinity;
      for (const row of x.H)
        best = Math.min(best, this._valInt(row));
      return best - this.e * val(x.d, this.p);
    }
    const { v, d } = this.order._coords(x);
    if (isZeroVec(v))
      return Infinity;
    return this._valInt(v) - this.e * val(d, this.p);
  }
  get generators() {
    const O = this.order;
    return this.space.rows.length ? [O._element(unitVec(0, O.n).map((x) => x * this.p)), O._element(this.pi)] : [O._element(unitVec(0, O.n).map((x) => x * this.p))];
  }
  toIdeal() {
    const O = this.order;
    return this._ideal ??= Ideal._make(O, hnfLower([...this.space.rows, ...identity(O.n).map((r) => r.map((x) => x * this.p))], O.n), 1n);
  }
  _inverse() {
    const O = this.order;
    return this._inv ??= Ideal._make(O, hnfLower([...identity(O.n).map((r) => r.map((x) => x * this.p)), ...identity(O.n).map((e) => O._mul(e, this.tau))], O.n), this.p);
  }
  equals(Q) {
    return Q instanceof PrimeIdeal && this.valuation(Q) === 1;
  }
  toString() {
    const gs = this.generators;
    return `(${gs.join(", ")})`;
  }
}
function thetaCoords(O) {
  return O._coords(O.field.gen.mul(O.field.of(O.c)));
}
function modInv(a, p) {
  let [r0, r1, x0, x1] = [modp(a, p), p, 1n, 0n];
  while (r1) {
    const q = r0 / r1;
    [r0, r1, x0, x1] = [r1, r0 - q * r1, x1, x0 - q * x1];
  }
  return modp(x0, p);
}
var centre = (v, p) => v.map((x) => 2n * x > p ? x - p : x);

class Ideal {
  static _make(order, H, d) {
    const I = new Ideal;
    let g = d;
    for (const row of H)
      g = gcd4(g, content(row));
    I.order = order;
    I.H = g > 1n ? H.map((r) => r.map((x) => x / g)) : H;
    I.d = d / g;
    return I;
  }
  get norm() {
    return new Rational(this.H.reduce((s, r, i) => s * r[i], 1n), this.d ** BigInt(this.order.n));
  }
  get isIntegral() {
    return this.d === 1n;
  }
  get isOne() {
    return this.d === 1n && this.H.every((r, i) => r[i] === 1n);
  }
  get basis() {
    return this.H.map((row) => this.order._element(row, this.d));
  }
  get minimum() {
    return new Rational(this.H[0][0], this.d);
  }
  mul(J) {
    const O = this.order;
    J = O.ideal(J);
    if (this.isOne)
      return J;
    if (J.isOne)
      return this;
    const rows = [];
    for (const a of this.H)
      for (const b of J.H)
        rows.push(O._mul(a, b));
    return Ideal._make(O, hnfLower(rows, O.n), this.d * J.d);
  }
  add(J) {
    const O = this.order;
    J = O.ideal(J);
    const rows = [...this.H.map((r) => r.map((x) => x * J.d)), ...J.H.map((r) => r.map((x) => x * this.d))];
    return Ideal._make(O, hnfLower(rows, O.n), this.d * J.d);
  }
  inverse() {
    let out = this.order.unitIdeal;
    for (const { prime, exponent } of this.factor())
      out = out.mul(powIdeal(exponent > 0 ? prime._inverse() : prime.toIdeal(), Math.abs(exponent)));
    return out;
  }
  div(J) {
    return this.mul(this.order.ideal(J).inverse());
  }
  pow(k) {
    k = Number(k);
    return k >= 0 ? powIdeal(this, k) : powIdeal(this.inverse(), -k);
  }
  contains(x) {
    const { v, d } = this.order._coords(x);
    const { inv, den } = this._inv ??= inverseInt(this.H);
    return rowTimes(v, inv).every((t) => t * this.d % (den * d) === 0n);
  }
  equals(J) {
    J = this.order.ideal(J);
    return this.d === J.d && this.H.every((r, i) => r.every((x, j) => x === J.H[i][j]));
  }
  factor() {
    if (this._factors)
      return this._factors;
    const O = this.order;
    const N = this.H.reduce((s, r, i) => s * r[i], 1n) * this.d;
    const out = [];
    for (const { prime: p } of N > 1n ? factor(N) : []) {
      for (const P of O.primesAbove(p)) {
        const v = P.valuation(this);
        if (v !== 0)
          out.push({ prime: P, exponent: v });
      }
    }
    return this._factors = out;
  }
  get isPrime() {
    const fs = this.factor();
    return fs.length === 1 && fs[0].exponent === 1;
  }
  toString() {
    if (this.isOne)
      return "(1)";
    const fs = this.factor();
    return fs.map(({ prime, exponent }) => `${prime}${exponent === 1 ? "" : sup(exponent)}`).join(" · ");
  }
}
function powIdeal(I, k) {
  let out = I.order.unitIdeal;
  let b = I;
  while (k > 0) {
    if (k & 1)
      out = out.mul(b);
    k >>= 1;
    if (k)
      b = b.mul(b);
  }
  return out;
}

// ../shelf/numtheory/src/embed.js
var mulF = (a, b, bits) => a * b >> bits;
function rootsFixed(T, r1, bits) {
  const n = T.length - 1;
  const c = T.map(Number);
  const bound = 1 + Math.max(...c.slice(0, n).map(Math.abs));
  let z = Array.from({ length: n }, (_, k) => {
    const a = 0.4 + 2 * Math.PI * k / n;
    const r = Math.min(bound, 1 + Math.abs(c[0]) ** (1 / n));
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const evalC = ([x, y]) => {
    let re = 1;
    let im = 0;
    for (let i = n - 1;i >= 0; i--) {
      const t = re * x - im * y + c[i];
      im = re * y + im * x;
      re = t;
    }
    return [re, im];
  };
  for (let it = 0;it < 2000; it++) {
    let move = 0;
    z = z.map((zi, i) => {
      let [nr, ni] = evalC(zi);
      let dr = 1;
      let di = 0;
      for (let j = 0;j < n; j++) {
        if (j === i)
          continue;
        const a = zi[0] - z[j][0];
        const b = zi[1] - z[j][1];
        const t = dr * a - di * b;
        di = dr * b + di * a;
        dr = t;
      }
      const den = dr * dr + di * di || 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001;
      const qr = (nr * dr + ni * di) / den;
      const qi = (ni * dr - nr * di) / den;
      move = Math.max(move, Math.abs(qr) + Math.abs(qi));
      return [zi[0] - qr, zi[1] - qi];
    });
    if (move < 0.000000000000001 * bound)
      break;
  }
  z.sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]));
  const one = 1n << BigInt(bits);
  const B = BigInt(bits);
  const toF = (x) => {
    const s = Math.round(x * 2 ** 50);
    return BigInt(s) << B >> 50n;
  };
  const Tb = T;
  const newton = (re, im, realOnly) => {
    for (let it = 0;it < 12 + Math.ceil(Math.log2(bits)); it++) {
      let [pr, pi] = [one, 0n];
      let [qr, qi] = [0n, 0n];
      for (let i = n - 1;i >= 0; i--) {
        const nqr = mulF(qr, re, B) - mulF(qi, im, B) + pr;
        const nqi = mulF(qr, im, B) + mulF(qi, re, B) + pi;
        qr = nqr;
        qi = nqi;
        const npr = mulF(pr, re, B) - mulF(pi, im, B) + Tb[i] * one;
        const npi = mulF(pr, im, B) + mulF(pi, re, B);
        pr = npr;
        pi = npi;
      }
      const den = mulF(qr, qr, B) + mulF(qi, qi, B);
      if (den === 0n)
        break;
      const wr = (mulF(pr, qr, B) + mulF(pi, qi, B) << B) / den;
      const wi = (mulF(pi, qr, B) - mulF(pr, qi, B) << B) / den;
      re -= wr;
      im = realOnly ? 0n : im - wi;
      const tiny = (x) => (x < 0n ? -x : x) < 8n;
      if (tiny(wr) && (realOnly || tiny(wi)))
        break;
    }
    return [re, im];
  };
  const real = z.slice(0, r1).map(([x]) => newton(toF(x), 0n, true)[0]);
  real.sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
  const complex = z.slice(r1).filter(([, y]) => y > 0).map(([x, y]) => newton(toF(x), toF(y), false));
  if (complex.length !== (n - r1) / 2)
    throw new Error("the numerical roots did not separate into real and complex ones");
  return { real, complex };
}
var ln2cache = new Map;
function atanhF(t, bits) {
  const B = BigInt(bits);
  const t2 = mulF(t, t, B);
  let term = t;
  let sum = t;
  for (let k = 3n;; k += 2n) {
    term = mulF(term, t2, B);
    if (term === 0n)
      break;
    sum += term / k;
  }
  return sum;
}
function lnFixed(x, bits) {
  if (x <= 0n)
    throw new RangeError("logarithm of a number that is not positive (more precision is needed)");
  const B = BigInt(bits);
  const one = 1n << B;
  if (!ln2cache.has(bits))
    ln2cache.set(bits, 2n * atanhF(one / 3n, bits));
  const k = BigInt(x.toString(2).length) - B - 1n;
  const m = k >= 0n ? x >> k : x << -k;
  const t = (m - one << B) / (m + one);
  return 2n * atanhF(t, bits) + k * ln2cache.get(bits);
}
var fixedToNumber = (x, bits) => {
  const neg = x < 0n;
  const a = neg ? -x : x;
  const shift = Math.max(0, a.toString(2).length - 60);
  const v = Number(a >> BigInt(shift)) * 2 ** (shift - bits);
  return neg ? -v : v;
};
function lllInt(rows) {
  const b = rows.map((r) => r.slice());
  const n = b.length;
  if (n < 2)
    return b;
  const dot = (u, v) => {
    let s = 0n;
    for (let i = 0;i < u.length; i++)
      s += u[i] * v[i];
    return s;
  };
  const d = new Array(n + 1).fill(0n);
  d[0] = 1n;
  const lam = Array.from({ length: n }, () => new Array(n).fill(0n));
  const roundDiv = (a, m) => {
    const t = 2n * a + m;
    const q = t / (2n * m);
    return t % (2n * m) !== 0n && t < 0n ? q - 1n : q;
  };
  d[1] = dot(b[0], b[0]);
  let k = 1;
  let kmax = 0;
  const red = (k, l) => {
    if (2n * (lam[k][l] < 0n ? -lam[k][l] : lam[k][l]) <= d[l + 1])
      return;
    const q = roundDiv(lam[k][l], d[l + 1]);
    for (let i = 0;i < b[k].length; i++)
      b[k][i] -= q * b[l][i];
    lam[k][l] -= q * d[l + 1];
    for (let i = 0;i < l; i++)
      lam[k][i] -= q * lam[l][i];
  };
  while (k < n) {
    if (k > kmax) {
      kmax = k;
      for (let j = 0;j <= k; j++) {
        let u = dot(b[k], b[j]);
        for (let i = 0;i < j; i++)
          u = (d[i + 1] * u - lam[k][i] * lam[j][i]) / d[i];
        if (j < k)
          lam[k][j] = u;
        else {
          d[k + 1] = u;
          if (u === 0n)
            throw new RangeError("lllInt needs linearly independent rows");
        }
      }
    }
    red(k, k - 1);
    if (4n * d[k + 1] * d[k - 1] < 3n * d[k] * d[k] - 4n * lam[k][k - 1] * lam[k][k - 1]) {
      const l = lam[k][k - 1];
      const B = (d[k - 1] * d[k + 1] + l * l) / d[k];
      [b[k], b[k - 1]] = [b[k - 1], b[k]];
      for (let j = 0;j < k - 1; j++)
        [lam[k][j], lam[k - 1][j]] = [lam[k - 1][j], lam[k][j]];
      for (let i = k + 1;i <= kmax; i++) {
        const t = lam[i][k];
        lam[i][k] = (d[k + 1] * lam[i][k - 1] - l * t) / d[k];
        lam[i][k - 1] = (B * t + l * lam[i][k]) / d[k + 1];
      }
      d[k] = B;
      k = Math.max(1, k - 1);
    } else {
      for (let l = k - 2;l >= 0; l--)
        red(k, l);
      k++;
    }
  }
  return b;
}
function lllFloat(rows, delta = 0.99) {
  const b = rows.map((r) => Float64Array.from(r));
  const n = b.length;
  if (n < 2)
    return b.map((r) => Array.from(r));
  const len = b[0].length;
  const mu = Array.from({ length: n }, () => new Float64Array(n));
  const Bn = new Float64Array(n);
  const dot = (u, v) => {
    let s = 0;
    for (let i = 0;i < len; i++)
      s += u[i] * v[i];
    return s;
  };
  const gso = (i) => {
    for (let j = 0;j < i; j++) {
      let s = dot(b[i], b[j]);
      for (let l = 0;l < j; l++)
        s -= mu[j][l] * mu[i][l] * Bn[l];
      mu[i][j] = Bn[j] > 0 ? s / Bn[j] : 0;
    }
    let s = dot(b[i], b[i]);
    for (let j = 0;j < i; j++)
      s -= mu[i][j] * mu[i][j] * Bn[j];
    Bn[i] = s;
  };
  gso(0);
  let k = 1;
  let guard = 0;
  while (k < n) {
    if (++guard > 4000000)
      break;
    gso(k);
    for (let pass = 0;pass < 4; pass++) {
      let changed = false;
      for (let j = k - 1;j >= 0; j--) {
        const q = Math.round(mu[k][j]);
        if (q === 0)
          continue;
        changed = true;
        const bk = b[k];
        const bj = b[j];
        for (let i = 0;i < len; i++)
          bk[i] -= q * bj[i];
        for (let l = 0;l < j; l++)
          mu[k][l] -= q * mu[j][l];
        mu[k][j] -= q;
      }
      if (!changed)
        break;
      gso(k);
    }
    if (Bn[k] >= (delta - mu[k][k - 1] * mu[k][k - 1]) * Bn[k - 1])
      k++;
    else {
      [b[k], b[k - 1]] = [b[k - 1], b[k]];
      k = Math.max(1, k - 1);
      if (k === 1)
        gso(0);
    }
  }
  return b.map((r) => Array.from(r));
}

// ../shelf/numtheory/src/classgroup.js
var BITS = 192;
var REG_LOW = 0.2052;
var REG_LOW_PER_ROOT = 0.09058;
function minkowskiBound(K) {
  const O = ringOfIntegers(K);
  const n = BigInt(O.n);
  const r2 = O.signature[1];
  let fact = 1n;
  for (let i = 2n;i <= n; i++)
    fact *= i;
  const num = fact * fact * abs2(O.discriminant) * 1273239545n ** BigInt(2 * r2);
  const den = n ** (2n * n) * 10n ** BigInt(18 * r2);
  return isqrt3(num / den);
}
function omegaAt(O, bits) {
  O._om ??= new Map;
  if (O._om.has(bits))
    return O._om.get(bits);
  const n = O.n;
  const [r1] = O.signature;
  const B = BigInt(bits);
  const one = 1n << B;
  const { real, complex } = rootsFixed(O.T, r1, bits);
  const places = [...real.map((x) => [x, 0n]), ...complex];
  const om = places.map(([re, im]) => {
    const pw = [[one, 0n]];
    for (let j = 1;j < n; j++) {
      const [a, b] = pw[j - 1];
      pw.push([a * re - b * im >> B, a * im + b * re >> B]);
    }
    return O.W.map((row) => {
      let x = 0n;
      let y = 0n;
      for (let j = 0;j < n; j++) {
        x += row[j] * pw[j][0];
        y += row[j] * pw[j][1];
      }
      return [x / O.dW, y / O.dW];
    });
  });
  O._om.set(bits, om);
  return om;
}
var embedWith = (om, v) => om.map((w) => {
  let x = 0n;
  let y = 0n;
  for (let i = 0;i < v.length; i++) {
    if (v[i] === 0n)
      continue;
    x += v[i] * w[i][0];
    y += v[i] * w[i][1];
  }
  return [x, y];
});
var bitSize = (v) => v.reduce((s, x) => Math.max(s, (x < 0n ? -x : x).toString(2).length), 0);
function embeddings(O) {
  if (O._emb)
    return O._emb;
  const [r1] = O.signature;
  const B = BigInt(BITS);
  const om = omegaAt(O, BITS);
  const embed = (v) => embedWith(om, v);
  const logVec = (v) => {
    const size = bitSize(v);
    if (size <= 40)
      return embed(v).map(([x, y], k) => k < r1 ? lnFixed(x < 0n ? -x : x, BITS) : lnFixed(x * x + y * y >> B, BITS));
    const bits = BITS + 64 * Math.ceil(O.n * size / 64);
    const Bh = BigInt(bits);
    const down = Bh - B;
    return embedWith(omegaAt(O, bits), v).map(([x, y], k) => (k < r1 ? lnFixed(x < 0n ? -x : x, bits) : lnFixed(x * x + y * y >> Bh, bits)) >> down);
  };
  const SH = B - 24n;
  const t2 = (v) => embed(v).flatMap(([x, y], k) => k < r1 ? [x >> SH] : [x >> SH, y >> SH]);
  return O._emb = { embed, logVec, t2, r1 };
}
function complexRoots(x, y, l, bits, which) {
  const B = BigInt(bits);
  const ab = (t) => t < 0n ? -t : t;
  const top = ab(x) > ab(y) ? ab(x) : ab(y);
  if (top === 0n)
    return [];
  const s = Math.floor((top.toString(2).length - bits) / l);
  const sh = BigInt(Math.abs(l * s));
  const [ax, ay] = l * s >= 0 ? [x >> sh, y >> sh] : [x << sh, y << sh];
  const fx = fixedToNumber(ax, bits);
  const fy = fixedToNumber(ay, bits);
  const rho = Math.hypot(fx, fy) ** (1 / l);
  const th = Math.atan2(fy, fx) / l;
  const toF = (t) => BigInt(Math.round(t * 2 ** 50)) << B >> 50n;
  const L = BigInt(l);
  const out = [];
  for (const j of which) {
    let zr = toF(rho * Math.cos(th + 2 * Math.PI * j / l));
    let zi = toF(rho * Math.sin(th + 2 * Math.PI * j / l));
    for (let it = 0;it < 6 + Math.ceil(Math.log2(bits)); it++) {
      let [pr, pi] = [1n << B, 0n];
      for (let e = 1;e < l; e++)
        [pr, pi] = [pr * zr - pi * zi >> B, pr * zi + pi * zr >> B];
      const den = pr * pr + pi * pi >> B;
      if (den === 0n)
        break;
      const qr = (ax * pr + ay * pi) / den;
      const qi = (ay * pr - ax * pi) / den;
      const nr = ((L - 1n) * zr + qr) / L;
      const ni = ((L - 1n) * zi + qi) / L;
      const done = ab(nr - zr) < 4n && ab(ni - zi) < 4n;
      [zr, zi] = [nr, ni];
      if (done)
        break;
    }
    const S = BigInt(Math.abs(s));
    out.push(s >= 0 ? [zr << S, zi << S] : [zr >> S, zi >> S]);
  }
  return out;
}
function fieldRoot(O, g, l) {
  const n = O.n;
  const [r1] = O.signature;
  const bits = BITS + 64 * Math.ceil(2 * bitSize(g) / 64);
  const B = BigInt(bits);
  const om = omegaAt(O, bits);
  const sig = embedWith(om, g);
  const choices = [];
  let count = 1;
  for (let k = 0;k < sig.length; k++) {
    const [x, y] = sig[k];
    let c;
    if (k < r1) {
      if (x === 0n || x < 0n && l % 2 === 0)
        return null;
      const [[m]] = complexRoots(x < 0n ? -x : x, 0n, l, bits, [0]);
      c = x < 0n ? [[-m, 0n]] : l % 2 === 0 ? [[m, 0n], [-m, 0n]] : [[m, 0n]];
    } else
      c = complexRoots(x, y, l, bits, Array.from({ length: l }, (_, j) => j));
    if (!c.length)
      return null;
    choices.push(c);
    count *= c.length;
    if (count > 20000)
      return null;
  }
  const { inv, den } = inverseInt(O.traceMatrix);
  const half = 1n << B - 1n;
  const tol = 1n << B - 20n;
  const pick = new Array(choices.length).fill(0);
  for (;; ) {
    const tr = new Array(n).fill(0n);
    for (let k = 0;k < choices.length; k++) {
      const [br, bi] = choices[k][pick[k]];
      for (let j = 0;j < n; j++) {
        const [wr, wi] = om[k][j];
        tr[j] += k < r1 ? br * wr >> B : 2n * (br * wr - bi * wi) >> B;
      }
    }
    const b = [];
    for (const t of rowTimes(tr, inv)) {
      const x = t / den;
      const q = x + half >> B;
      const err = x - (q << B);
      if ((err < 0n ? -err : err) > tol)
        break;
      b.push(q);
    }
    if (b.length === n && powCoords(O, b, BigInt(l)).every((x, i) => x === g[i]))
      return b;
    let k = 0;
    while (k < pick.length && pick[k] === choices[k].length - 1)
      pick[k++] = 0;
    if (k === pick.length)
      return null;
    pick[k]++;
  }
}
function nullspaceSmall(rows, G, l) {
  const A = rows.map((r) => Array.from(r));
  const pivots = [];
  let rank = 0;
  for (let c = 0;c < G && rank < A.length; c++) {
    let p = rank;
    while (p < A.length && A[p][c] === 0)
      p++;
    if (p === A.length)
      continue;
    [A[rank], A[p]] = [A[p], A[rank]];
    const inv = Number(powmod(BigInt(A[rank][c]), BigInt(l - 2), BigInt(l))) || 1;
    for (let j = 0;j < G; j++)
      A[rank][j] = A[rank][j] * inv % l;
    for (let i = 0;i < A.length; i++) {
      if (i === rank || A[i][c] === 0)
        continue;
      const f = A[i][c];
      for (let j = 0;j < G; j++)
        A[i][j] = (A[i][j] + (l - f) * A[rank][j]) % l;
    }
    pivots.push(c);
    rank++;
  }
  const out = [];
  for (let c = 0;c < G; c++) {
    if (pivots.includes(c))
      continue;
    const v = new Array(G).fill(0);
    v[c] = 1;
    pivots.forEach((pc, i) => v[pc] = (l - A[i][c]) % l);
    out.push(v);
  }
  return out;
}
function reducedBasis(O, rows) {
  const n = O.n;
  const { t2 } = embeddings(O);
  const A = rows.map((row, i) => [...t2(row), ...unitVec(i, n)]);
  return lllInt(A).map((r) => rowTimes(r.slice(n), rows));
}
function* smallCombos(basis, C, cap = Infinity) {
  const n = basis.length;
  const c = new Array(n).fill(-C);
  let count = 0;
  for (;; ) {
    let ok = c.some((x) => x === C || x === -C);
    if (ok) {
      const first = c.find((x) => x !== 0);
      ok = first > 0;
    }
    if (ok) {
      let g = 0;
      for (const x of c) {
        let a = Math.abs(x);
        let b = g;
        while (b)
          [a, b] = [b, a % b];
        g = a;
      }
      ok = g === 1;
    }
    if (ok) {
      const v = new Array(basis[0].length).fill(0n);
      for (let i = 0;i < n; i++) {
        if (!c[i])
          continue;
        const ci = BigInt(c[i]);
        for (let j = 0;j < v.length; j++)
          v[j] += ci * basis[i][j];
      }
      yield v;
      if (++count >= cap)
        return;
    }
    let k = 0;
    while (k < n && c[k] === C)
      c[k++] = -C;
    if (k === n)
      return;
    c[k]++;
  }
}
function smith(M) {
  const k = M.length;
  const A = M.map((r) => r.slice());
  const V = identity(k);
  const Vi = identity(k);
  const swapCols = (a, b) => {
    if (a === b)
      return;
    for (const r of A)
      [r[a], r[b]] = [r[b], r[a]];
    for (const r of V)
      [r[a], r[b]] = [r[b], r[a]];
    [Vi[a], Vi[b]] = [Vi[b], Vi[a]];
  };
  const ab = (x) => x < 0n ? -x : x;
  for (let t = 0;t < k; t++) {
    for (;; ) {
      let pi = -1;
      let pj = -1;
      for (let i = t;i < k; i++)
        for (let j = t;j < k; j++)
          if (A[i][j] !== 0n && (pi < 0 || ab(A[i][j]) < ab(A[pi][pj])))
            [pi, pj] = [i, j];
      [A[t], A[pi]] = [A[pi], A[t]];
      swapCols(t, pj);
      const p = A[t][t];
      let clean = true;
      for (let i = t + 1;i < k; i++) {
        const q = A[i][t] / p;
        if (q !== 0n)
          for (let j = t;j < k; j++)
            A[i][j] -= q * A[t][j];
        if (A[i][t] !== 0n)
          clean = false;
      }
      for (let j = t + 1;j < k; j++) {
        const q = A[t][j] / p;
        if (q !== 0n) {
          for (const r of A)
            r[j] -= q * r[t];
          for (const r of V)
            r[j] -= q * r[t];
          for (let c = 0;c < k; c++)
            Vi[t][c] += q * Vi[j][c];
        }
        if (A[t][j] !== 0n)
          clean = false;
      }
      if (!clean)
        continue;
      let bad = -1;
      for (let i = t + 1;i < k && bad < 0; i++)
        for (let j = t + 1;j < k; j++)
          if (A[i][j] % p !== 0n)
            bad = i;
      if (bad < 0)
        break;
      for (let j = t;j < k; j++)
        A[t][j] += A[bad][j];
    }
    if (A[t][t] < 0n)
      for (let j = t;j < k; j++)
        A[t][j] = -A[t][j];
  }
  return { d: A.map((r, i) => r[i]), V, Vi };
}
function torsion(O) {
  const n = O.n;
  const one = unitVec(0, n);
  if (O.signature[0] > 0)
    return { w: 2, zeta: one.map((x) => -x) };
  let g = 0n;
  let q = BigInt(n + 1);
  for (let count = 0;count < 24; ) {
    q = nextPrime(q);
    if (O.polyDiscriminant % q === 0n)
      continue;
    for (const f of factorModP2(O.T, q))
      g = gcd4(g, q ** BigInt(f.length - 1) - 1n);
    count++;
  }
  let w = 1;
  let zeta = O.field.one;
  const phi = (m) => {
    let r = 0;
    for (let a = 1;a <= m; a++) {
      let [x, y] = [a, m];
      while (y)
        [x, y] = [y, x % y];
      if (x === 1)
        r++;
    }
    return r;
  };
  for (const { prime, exponent } of factor(g)) {
    if (prime > BigInt(n + 1))
      continue;
    for (let e = exponent;e >= 1; e--) {
      const m = Number(prime) ** e;
      if (n % phi(m) !== 0)
        continue;
      const roots = rootsIn2(O.field, cyclotomic2(m));
      if (roots.length) {
        zeta = zeta.mul(roots[0].value);
        w *= m;
        break;
      }
    }
  }
  return { w, zeta: O._coords(zeta).v };
}
var SMALLP = 65521;

class Search {
  constructor(O, options) {
    this.O = O;
    const n = O.n;
    this.r = O.signature[0] + O.signature[1] - 1;
    this.M = minkowskiBound(O);
    const maxBound = BigInt(options.maxBound ?? 2000);
    if (this.M > maxBound)
      refuse4("too-large", `the Minkowski bound ${this.M} is above ${maxBound}; raise option maxBound to go on`);
    const limit = this.M > BigInt(2 * n + 5) ? this.M : BigInt(2 * n + 5);
    this.limit = limit;
    this.ratPrimes = primes(limit);
    this.FB = [];
    this.fbIndex = new Map;
    for (const p of this.ratPrimes) {
      const ids = [];
      for (const P of O.primesAbove(p)) {
        ids.push(this.FB.length);
        this.FB.push(P);
      }
      this.fbIndex.set(p, ids);
    }
    this.k = this.FB.length;
    this.rels = [];
    this.seen = new Set;
    this.echelon = [];
    this.spare = 0;
    this.tested = 0;
    this.budget = options.budget ?? 400000;
    this.tors = torsion(O);
    this.roots = 0;
  }
  rowOf(v, N) {
    let rest = N;
    const ps = [];
    for (const p of this.ratPrimes) {
      if (rest % p === 0n) {
        ps.push(p);
        do
          rest /= p;
        while (rest % p === 0n);
        if (rest === 1n)
          break;
      }
    }
    if (rest !== 1n)
      return null;
    const row = new Array(this.k).fill(0);
    for (const p of ps)
      for (const i of this.fbIndex.get(p))
        row[i] = this.FB[i]._valInt(v);
    return row;
  }
  tryElement(v) {
    const key = v.join(",");
    if (this.seen.has(key))
      return false;
    this.seen.add(key);
    this.tested++;
    const N = abs2(this.O._norm(v));
    if (N === 0n)
      return false;
    const row = this.rowOf(v, N);
    if (!row)
      return false;
    let w = row.map((x) => (x % SMALLP + SMALLP) % SMALLP);
    for (const { piv, vec } of this.echelon) {
      const f = w[piv];
      if (f)
        w = w.map((x, j) => (x - f * vec[j] % SMALLP + SMALLP) % SMALLP);
    }
    const piv = w.findIndex((x) => x !== 0);
    if (piv >= 0) {
      let inv = 1;
      for (let e = SMALLP - 2, b = w[piv];e > 0; e >>= 1, b = b * b % SMALLP)
        if (e & 1)
          inv = inv * b % SMALLP;
      this.echelon.push({ piv, vec: w.map((x) => x * inv % SMALLP) });
    } else {
      if (this.spare >= this.r + this.extra + 24)
        return false;
      this.spare++;
    }
    this.rels.push({ v, row });
    return true;
  }
  *candidates() {
    const O = this.O;
    const n = O.n;
    const C0 = n <= 2 ? 7 : n === 3 ? 3 : n === 4 ? 2 : 1;
    const B0 = reducedBasis(O, identity(n));
    for (const p of this.ratPrimes)
      yield unitVec(0, n).map((x) => x * p);
    for (let C = 1;C <= C0; C++)
      yield* smallCombos(B0, C);
    const order = this.FB.map((P, i) => i).sort((a, b) => this.FB[a].norm < this.FB[b].norm ? -1 : this.FB[a].norm > this.FB[b].norm ? 1 : 0);
    const bases = new Map;
    const basisOf = (i) => {
      if (!bases.has(i))
        bases.set(i, reducedBasis(O, this.FB[i].toIdeal().H));
      return bases.get(i);
    };
    const cap = n <= 4 ? Infinity : 400;
    for (let C = 1;; C++) {
      for (const i of order)
        if (this.FB[i].f < n)
          yield* smallCombos(basisOf(i), C, cap);
      yield* smallCombos(B0, C0 + C, 4000);
      if (C >= 2) {
        for (let a = 0;a < order.length; a++) {
          const b = (a * 7 + C * 3 + 1) % order.length;
          const I = this.FB[order[a]].toIdeal().mul(this.FB[order[b]].toIdeal());
          yield* smallCombos(reducedBasis(O, I.H), C - 1, cap);
        }
      }
    }
  }
  analyse() {
    const { O, k, r, rels } = this;
    const m = rels.length;
    const { logVec } = embeddings(O);
    let Y = null;
    let Bs = null;
    for (const C of [1 << 12, 1 << 18, 1 << 24]) {
      const red = lllFloat(rels.map((rel, i) => [...rel.row.map((x) => x * C), ...Array.from({ length: m }, (_, j) => i === j ? 1 : 0)]));
      Y = [];
      Bs = [];
      let safe = true;
      for (const row of red) {
        if (row.some((x) => !Number.isSafeInteger(x)))
          safe = false;
        if (row.slice(0, k).every((x) => x === 0))
          Y.push(row.slice(k));
        else
          Bs.push({ img: row.slice(0, k).map((x) => BigInt(x / C)), t: row.slice(k) });
      }
      if (safe && Bs.length === k)
        break;
      Bs = null;
    }
    if (!Bs)
      return null;
    const Bmat = Bs.map((b) => b.img);
    const hdet = abs2(det(Bmat));
    if (hdet === 0n)
      return null;
    const image = (t) => {
      const out = new Array(k).fill(0n);
      t.forEach((c, i) => {
        if (c)
          for (let j = 0;j < k; j++)
            out[j] += BigInt(c) * BigInt(rels[i].row[j]);
      });
      return out;
    };
    for (const y of Y)
      if (!isZeroVec(image(y)))
        throw new Error("a kernel vector failed its check");
    for (const b of Bs)
      if (image(b.t).some((x, j) => x !== b.img[j]))
        throw new Error("a lattice vector failed its check");
    const logs = rels.map((rel) => rel.log ??= logVec(rel.v));
    const places = logs[0].length;
    const logOf = (y) => {
      const s = new Array(places).fill(0n);
      y.forEach((c, i) => {
        if (c)
          for (let j = 0;j < places; j++)
            s[j] += BigInt(c) * logs[i][j];
      });
      return s;
    };
    const unitRows = r > 0 && Y.length ? unitLattice(Y.map(logOf), r) : [];
    if (!unitRows)
      return null;
    const units = unitRows.map((t) => {
      const y = new Array(m).fill(0n);
      t.forEach((c, i) => {
        if (c !== 0n)
          for (let j = 0;j < m; j++)
            y[j] += c * BigInt(Y[i][j]);
      });
      let u = this.product(y);
      if (u.d !== 1n || abs2(O._norm(u.v)) !== 1n)
        throw new Error("a kernel element is not a unit");
      let inv = O._coords(O._element(u.v).inv());
      let lg = logOf(y.map(Number));
      const score = (v) => {
        const cs = O._element(v).coefficients();
        const negs = cs.filter((c) => c.numerator < 0n).length;
        return [negs, v.reduce((s, c) => s + abs2(c), 0n)];
      };
      const better = (a, b) => a[0] < b[0] || a[0] === b[0] && a[1] < b[1];
      let best = { v: u.v, inv: inv.v, flip: false, sc: score(u.v) };
      for (const cand of [
        { v: u.v.map((x) => -x), inv: inv.v.map((x) => -x), flip: false },
        { v: inv.v, inv: u.v, flip: true },
        { v: inv.v.map((x) => -x), inv: u.v.map((x) => -x), flip: true }
      ]) {
        cand.sc = score(cand.v);
        if (better(cand.sc, best.sc))
          best = cand;
      }
      u = { v: best.v };
      inv = { v: best.inv };
      if (best.flip)
        lg = lg.map((x) => -x);
      return { v: u.v, inv: inv.v, log: lg.map((x) => fixedToNumber(x, BITS)) };
    });
    const regulator = r === 0 ? 1 : Math.abs(detNumber(units.map((u) => u.log.slice(0, r))));
    if (!(regulator > 0.000000001))
      return null;
    return { Bs, Bmat, h: hdet, units, regulator, m };
  }
  product(exps) {
    const O = this.O;
    let num = unitVec(0, O.n);
    let den = unitVec(0, O.n);
    exps.forEach((e, i) => {
      if (e === 0n)
        return;
      const x = powCoords(O, this.rels[i].v, e < 0n ? -e : e);
      if (e > 0n)
        num = O._mul(num, x);
      else
        den = O._mul(den, x);
    });
    if (den.every((x, i) => x === (i === 0 ? 1n : 0n)))
      return { v: num, d: 1n };
    return O._coords(O._element(num).div(O._element(den)));
  }
  saturated(l, res, which) {
    const { O, k, r, rels } = this;
    const L = BigInt(l);
    const withZeta = this.tors.w % l === 0;
    const nrel = which === "all" ? res.m : 0;
    const raw = [...rels.slice(0, nrel).map((x) => x.v), ...res.units.map((u) => u.v), ...withZeta ? [this.tors.zeta] : []];
    const R = raw.length;
    const lim = 1n << 50n;
    const rawNum = raw.map((v) => v.every((x) => x > -lim && x < lim) ? Float64Array.from(v, Number) : null);
    const combos = which === "all" ? res.Bs.map((b) => {
      const row = new Int32Array(R);
      for (let j = 0;j < nrel; j++)
        row[j] = (b.t[j] % l + l) % l;
      return row;
    }) : [];
    const G = combos.length + (R - nrel);
    const target = G;
    const n = O.n;
    const ech = [];
    let rank = 0;
    let cols = 0;
    let q = this.limit > L ? this.limit - this.limit % L + 1n : 1n;
    const dl = new Int32Array(R);
    const vec = new Int32Array(G);
    const failure = () => {
      const [e] = nullspaceSmall(ech.map((x) => x.row), G, l);
      const exps = new Array(R).fill(0);
      combos.forEach((row, i) => {
        if (e[i])
          for (let j = 0;j < nrel; j++)
            exps[j] = (exps[j] + e[i] * row[j]) % l;
      });
      for (let j = nrel;j < R; j++)
        exps[j] = e[combos.length + j - nrel];
      return { raw, exps };
    };
    while (rank < target) {
      q += L;
      if (q <= this.limit || O.polyDiscriminant % q === 0n || !isPrime(q))
        continue;
      let Tq = O.T.map((c) => (c % q + q) % q);
      const roots = [];
      for (;; ) {
        const t = Tq.length > 2 ? oneRoot(Tq, q) : Tq.length === 2 ? (q - Tq[0]) % q : null;
        if (t === null)
          break;
        roots.push(t);
        const quo = new Array(Tq.length - 1).fill(0n);
        let carry = 0n;
        for (let i = Tq.length - 1;i >= 1; i--) {
          carry = (Tq[i] + carry * t) % q;
          quo[i - 1] = carry;
        }
        Tq = quo;
      }
      const fast = q < 1n << 26n;
      const qn = Number(q);
      for (const t of roots) {
        if (rank >= target)
          break;
        const dinv = powmod(O.dW, q - 2n, q);
        const pw = [1n];
        for (let j = 1;j < n; j++)
          pw.push(pw[j - 1] * t % q);
        const wv = O.W.map((row) => (row.reduce((s, c, j) => s + c * pw[j], 0n) % q + q) % q * dinv % q);
        const e = (q - 1n) / L;
        const residue = (g) => {
          const v = raw[g];
          let x = 0n;
          for (let i = 0;i < n; i++)
            x += v[i] * wv[i];
          x = (x % q + q) % q;
          if (x === 0n)
            throw new Error("a relation element vanishes at an outside prime");
          return x;
        };
        const s = Math.min(l, Math.ceil(Math.sqrt(l * R)));
        const giants = Math.ceil(l / s);
        if (fast) {
          const mulm = (a, b) => a * b % qn;
          const pown = (a, ex) => {
            let res1 = 1;
            while (ex > 0) {
              if (ex & 1)
                res1 = mulm(res1, a);
              a = mulm(a, a);
              ex = Math.floor(ex / 2);
            }
            return res1;
          };
          const en = Number(e);
          let hgen = 1;
          for (let g0 = 2;hgen === 1; g0++)
            hgen = pown(g0, en);
          const baby = new Map;
          let cur = 1;
          for (let j = 0;j < s; j++) {
            baby.set(cur, j);
            cur = mulm(cur, hgen);
          }
          const giant = pown(hgen, qn - 1 - s);
          const wn = Float64Array.from(wv, Number);
          for (let g = 0;g < R; g++) {
            const v = rawNum[g];
            let x = 0;
            if (v) {
              for (let i = 0;i < n; i++)
                x = (x + (v[i] % qn + qn) % qn * wn[i]) % qn;
              if (x === 0)
                throw new Error("a relation element vanishes at an outside prime");
            } else
              x = Number(residue(g));
            let y = pown(x, en);
            let d = -1;
            for (let i = 0;i <= giants; i++) {
              const j = baby.get(y);
              if (j !== undefined) {
                d = (i * s + j) % l;
                break;
              }
              y = mulm(y, giant);
            }
            if (d < 0)
              throw new Error("discrete logarithm failed");
            dl[g] = d;
          }
        } else {
          let hgen = 1n;
          for (let g0 = 2n;hgen === 1n; g0++)
            hgen = powmod(g0, e, q);
          const baby = new Map;
          let cur = 1n;
          for (let j = 0;j < s; j++) {
            baby.set(cur, j);
            cur = cur * hgen % q;
          }
          const giant = powmod(hgen, q - 1n - BigInt(s), q);
          for (let g = 0;g < R; g++) {
            let y = powmod(residue(g), e, q);
            let d = -1;
            for (let i = 0;i <= giants; i++) {
              const j = baby.get(y);
              if (j !== undefined) {
                d = (i * s + j) % l;
                break;
              }
              y = y * giant % q;
            }
            if (d < 0)
              throw new Error("discrete logarithm failed");
            dl[g] = d;
          }
        }
        combos.forEach((row, i) => {
          let sum = 0;
          for (let j = 0;j < nrel; j++)
            sum += row[j] * dl[j];
          vec[i] = sum % l;
        });
        for (let j = nrel;j < R; j++)
          vec[combos.length + j - nrel] = dl[j];
        cols++;
        for (const { piv, row } of ech) {
          const f = vec[piv];
          if (f)
            for (let j = 0;j < G; j++)
              vec[j] = (vec[j] + (l - f) * row[j]) % l;
        }
        let piv = -1;
        for (let j = 0;j < G; j++) {
          if (vec[j] !== 0) {
            piv = j;
            break;
          }
        }
        if (piv >= 0) {
          const inv = Number(powmod(BigInt(vec[piv]), L - 2n, L)) || 1;
          const row = new Int32Array(G);
          for (let j = 0;j < G; j++)
            row[j] = vec[j] * inv % l;
          ech.push({ piv, row });
          rank++;
        }
      }
      if (cols > 3 * target + 60)
        return failure();
    }
    return true;
  }
  repair(l, { raw, exps }) {
    const O = this.O;
    if (l > 97)
      return false;
    let g = unitVec(0, O.n);
    exps.forEach((e, j) => {
      if (e)
        g = O._mul(g, powCoords(O, raw[j], BigInt(e)));
    });
    if (bitSize(g) > 60000)
      return false;
    const beta = fieldRoot(O, g, l);
    if (!beta)
      return false;
    const key = beta.join(",");
    if (this.seen.has(key))
      return false;
    this.seen.add(key);
    const row = this.rowOf(beta, abs2(O._norm(beta)));
    if (!row)
      return false;
    this.rels.push({ v: beta, row });
    this.roots++;
    return true;
  }
}
function unitLattice(L, r) {
  const B = BigInt(BITS);
  const one = 1n << B;
  const num = L.map((row) => row.slice(0, r).map((x) => fixedToNumber(x, BITS)));
  const pick = [];
  const ortho = [];
  for (let j = 0;j < L.length && pick.length < r; j++) {
    const v = num[j].slice();
    for (const o of ortho) {
      const f = v.reduce((s, x, i) => s + x * o[i], 0) / o.reduce((s, x) => s + x * x, 0);
      for (let i = 0;i < r; i++)
        v[i] -= f * o[i];
    }
    const size = Math.hypot(...num[j]);
    if (size > 0.000000000001 && Math.hypot(...v) > 0.000001 * size) {
      pick.push(j);
      ortho.push(v);
    }
  }
  if (pick.length < r)
    return null;
  const A = pick.map((j, i) => [...L[j].slice(0, r), ...unitVec(i, r).map((x) => x * one)]);
  const ab = (x) => x < 0n ? -x : x;
  for (let c = 0;c < r; c++) {
    let p = c;
    for (let i = c + 1;i < r; i++)
      if (ab(A[i][c]) > ab(A[p][c]))
        p = i;
    [A[c], A[p]] = [A[p], A[c]];
    const pv = A[c][c];
    A[c] = A[c].map((x) => (x << B) / pv);
    for (let i = 0;i < r; i++) {
      if (i === c)
        continue;
      const f = A[i][c];
      if (f !== 0n)
        A[i] = A[i].map((x, j) => x - (f * A[c][j] >> B));
    }
  }
  const inv = A.map((row) => row.slice(r));
  const coords = [];
  let den = 1n;
  for (const row of L) {
    const c = [];
    for (let i = 0;i < r; i++) {
      let x = 0n;
      for (let j = 0;j < r; j++)
        x += row[j] * inv[j][i];
      const q = recognise(x >> B, B);
      if (!q)
        throw new Error("a unit logarithm is not a rational combination of the others to the working precision");
      c.push(q);
      den = den * q[1] / gcd4(den, q[1]);
    }
    coords.push(c);
  }
  const W = 1n << 30n;
  const rows = coords.map((c, i) => [...c.map(([a, b]) => W * a * (den / b)), ...unitVec(i, L.length)]);
  const red = rows.length > 1 ? lllInt(rows) : rows;
  const out = red.filter((row) => row.slice(0, r).some((x) => x !== 0n)).map((row) => row.slice(r));
  if (out.length !== r)
    throw new Error("the unit lattice did not reduce to its rank");
  return out;
}
function recognise(x, B) {
  const neg = x < 0n;
  if (neg)
    x = -x;
  const one = 1n << B;
  const tol = 1n << B - 90n;
  let [p0, q0, p1, q1] = [0n, 1n, 1n, 0n];
  let [a, b] = [x, one];
  for (let it = 0;it < 200 && b !== 0n; it++) {
    const t = a / b;
    [p0, q0, p1, q1] = [p1, q1, t * p1 + p0, t * q1 + q0];
    [a, b] = [b, a - t * b];
    if (q1 > 1n << 50n)
      return null;
    const err = x * q1 - p1 * one;
    if ((err < 0n ? -err : err) < tol)
      return [neg ? -p1 : p1, q1];
  }
  return null;
}
function powCoords(O, v, e) {
  let r = unitVec(0, O.n);
  let b = v;
  while (e > 0n) {
    if (e & 1n)
      r = O._mul(r, b);
    e >>= 1n;
    if (e)
      b = O._mul(b, b);
  }
  return r;
}
function detNumber(M) {
  const n = M.length;
  if (!n)
    return 1;
  const A = M.map((r) => r.slice());
  let d = 1;
  for (let c = 0;c < n; c++) {
    let p = c;
    for (let i = c + 1;i < n; i++)
      if (Math.abs(A[i][c]) > Math.abs(A[p][c]))
        p = i;
    if (A[p][c] === 0)
      return 0;
    if (p !== c) {
      [A[p], A[c]] = [A[c], A[p]];
      d = -d;
    }
    d *= A[c][c];
    for (let i = c + 1;i < n; i++) {
      const f = A[i][c] / A[c][c];
      for (let j = c;j < n; j++)
        A[i][j] -= f * A[c][j];
    }
  }
  return d;
}
var dataCache = new WeakMap;
function compute(O, options) {
  const n = O.n;
  if (n === 1) {
    return { O, trivial: true, h: 1n, units: [], regulator: 1, tors: { w: 2, zeta: [-1n] }, proven: true, certificate: { method: "the rationals: unique factorisation, units ±1" }, FB: [], Bs: [], Bmat: [], rels: [], M: 1n };
  }
  const S = new Search(O, options);
  S.extra = 6;
  let forms = null;
  if (n === 2)
    forms = quadraticByForms(O);
  let rounds = 0;
  let last = null;
  let failedAt = null;
  let stall = 0;
  let analysedAt = -1;
  const maxPrime = options.maxIndexPrime ?? 20000;
  for (const v of S.candidates()) {
    if (S.tested > S.budget) {
      if (last)
        break;
      refuse4("budget", `no full set of relations after ${S.tested} elements; raise option budget`);
    }
    if (!S.tryElement(v)) {
      if (S.echelon.length < S.k || ++stall % 3000 !== 0 || S.rels.length === analysedAt)
        continue;
    } else {
      stall = 0;
      if (S.echelon.length < S.k || S.rels.length < S.k + S.r + S.extra)
        continue;
    }
    let res;
    let certificate;
    let ok;
    for (;; ) {
      analysedAt = S.rels.length;
      res = S.analyse();
      if (!res)
        break;
      last = res;
      ok = true;
      let failure = null;
      if (forms) {
        ok = res.h === forms.h && Math.abs(res.regulator / forms.regulator - 1) < 0.000000001;
        certificate = { method: "binary quadratic forms", narrowClassNumber: forms.narrow, formClassNumber: forms.h, minkowskiBound: S.M, relations: res.m };
      } else if (options.certify === false) {
        ok = false;
        rounds = Infinity;
        certificate = { method: "relations only, not certified", minkowskiBound: S.M, relations: res.m };
      } else {
        const low = Math.max(REG_LOW, REG_LOW_PER_ROOT * S.tors.w);
        const B = Math.floor(1.0001 * res.regulator / low);
        const hPrimes = res.h > 1n ? factor(res.h).map((f) => Number(f.prime)) : [];
        certificate = { method: "saturation", minkowskiBound: S.M, relations: res.m, regulatorLowerBound: low, unitIndexBound: B, classNumberPrimes: hPrimes, primesChecked: 0, rootsTaken: S.roots };
        if (B > maxPrime || hPrimes.some((l) => l > maxPrime)) {
          ok = false;
          rounds = Infinity;
          certificate.note = `the index bound ${B} is above option maxIndexPrime = ${maxPrime}; the result is not certified`;
        } else {
          const tests = [...hPrimes.map((l) => [l, "all"]), ...S.r > 0 ? primes(B).map(Number).filter((l) => !hPrimes.includes(l)).map((l) => [l, "units"]) : []];
          for (const [l, which] of tests) {
            const out = S.saturated(l, res, which);
            if (out !== true) {
              ok = false;
              failedAt = l;
              failure = out;
              break;
            }
            certificate.primesChecked++;
          }
        }
      }
      if (ok || !failure || S.roots >= 64 || !S.repair(failedAt, failure))
        break;
    }
    if (!res) {
      S.extra += 4;
      continue;
    }
    if (ok)
      return finish(S, res, true, certificate, forms);
    if (++rounds > (options.rounds ?? 6)) {
      certificate.note ??= forms ? "the relations did not reach the class number given by forms" : `saturation at ${failedAt} did not succeed: the class number shown is a multiple of the true one`;
      return finish(S, res, false, certificate, forms);
    }
    S.extra = S.rels.length - S.k - S.r + 6;
  }
  return finish(S, last, false, { method: "relations only", note: "the search budget ran out before certification" }, forms);
}
function quadraticByForms(O) {
  const D = O.discriminant;
  const cg = classGroup(D);
  if (D < 0n)
    return { narrow: cg.h, h: cg.h, regulator: 1, cg };
  const d = D % 4n === 0n ? D / 4n : D;
  const { unit, norm } = fundamentalUnit2(d);
  const [x, y] = unit.coefficients();
  const reg = Math.abs(Math.log(Math.abs(ratNum(x) + ratNum(y) * Math.sqrt(Number(d)))));
  return { narrow: cg.h, h: norm === -1 ? cg.h : cg.h / 2n, regulator: reg, cg, unitNorm: norm };
}
var ratNum = (q) => {
  const sh = Math.max(0, q.numerator.toString(2).length - 1000, q.denominator.toString(2).length - 1000);
  return Number(q.numerator >> BigInt(sh)) / Number(q.denominator >> BigInt(sh));
};
function finish(S, res, proven, certificate, forms) {
  const { O, FB, k } = S;
  const H = hnfLower(res.Bmat, k);
  const { d, V, Vi } = smith(H);
  const idx = d.map((x, i) => i).filter((i) => d[i] !== 1n);
  const { inv: Binv, den: Bden } = inverseInt(res.Bmat);
  return { O, S, h: res.h, units: res.units, regulator: res.regulator, tors: S.tors, proven, certificate, FB, Bs: res.Bs, Bmat: res.Bmat, Binv, Bden, d, V, Vi, idx, M: S.M, forms, m: res.m };
}
function dataFor(K, options = {}) {
  const O = ringOfIntegers(K);
  const key = JSON.stringify(options);
  if (!dataCache.has(O))
    dataCache.set(O, new Map);
  const byKey = dataCache.get(O);
  if (!byKey.has(key))
    byKey.set(key, compute(O, options));
  return byKey.get(key);
}

class ClassGroup {
  constructor(data) {
    const { O } = data;
    this._d = data;
    this.order = O;
    this.field = O.field;
    this.h = data.h;
    this.structure = data.trivial ? [] : data.idx.map((i) => data.d[i]);
    this.proven = data.proven;
    this.certificate = data.certificate;
    this.minkowskiBound = data.M;
    this.factorBase = data.FB;
  }
  get generators() {
    if (this._gens)
      return this._gens;
    const D = this._d;
    if (D.trivial)
      return this._gens = [];
    const { O } = D;
    this._gens = D.idx.map((i) => {
      const a = reduceByLattice(D, D.Vi[i]);
      let I = O.unitIdeal;
      a.forEach((e, j) => {
        if (e !== 0n)
          I = I.mul(D.FB[j].toIdeal().pow(Number(e)));
      });
      return smallRepresentative(O, I);
    });
    return this._gens;
  }
  _reduce(I) {
    const D = this._d;
    const { O, S } = D;
    I = O.ideal(I);
    const rows = I.H;
    const NI = rows.reduce((s, r, i) => s * r[i], 1n);
    const basis = reducedBasis(O, rows);
    const vI = (P) => {
      let best = Infinity;
      for (const row of rows)
        best = Math.min(best, P._valInt(row));
      return best;
    };
    for (let C = 1;C < 60; C++) {
      for (const v of smallCombos(basis, C)) {
        const N = abs2(O._norm(v));
        const q = N / NI;
        let rest = q;
        for (const p of S.ratPrimes)
          while (rest % p === 0n)
            rest /= p;
        if (rest !== 1n)
          continue;
        const a = new Array(D.FB.length).fill(0n);
        D.FB.forEach((P, i) => {
          if (N % P.p === 0n)
            a[i] = BigInt(P._valInt(v) - vI(P));
        });
        return { alpha: { v, d: I.d }, a };
      }
    }
    throw new Error("no smooth element found in the ideal");
  }
  classOf(I) {
    const D = this._d;
    if (D.trivial)
      return [];
    const { a } = this._reduce(I);
    const c = rowTimes(a.map((x) => -x), D.V);
    return D.idx.map((i) => (c[i] % D.d[i] + D.d[i]) % D.d[i]);
  }
  isPrincipal(I) {
    const D = this._d;
    const { O } = D;
    I = O.ideal(I);
    if (D.trivial)
      return { principal: true, generator: O.field.of(I.norm) };
    const { alpha, a } = this._reduce(I);
    const c = rowTimes(a, D.Binv);
    if (c.some((x) => x % D.Bden !== 0n))
      return { principal: false, generator: null };
    const exps = new Array(D.m).fill(0n);
    c.forEach((cj, j) => {
      const q = cj / D.Bden;
      if (q !== 0n)
        D.Bs[j].t.forEach((t, i) => exps[i] += q * BigInt(t));
    });
    const gamma = D.S.product(exps);
    const g = O._element(alpha.v, alpha.d).div(O._element(gamma.v, gamma.d));
    return { principal: true, generator: g };
  }
  orderOf(I) {
    const c = this.classOf(I);
    let o = 1n;
    c.forEach((x, i) => {
      const di = this.structure[i];
      const part = di / gcd4(di, x);
      o = o * part / gcd4(o, part);
    });
    return o;
  }
  toString() {
    const s = this.structure.length ? this.structure.map((d) => `C${d}`).join(" × ") : "trivial";
    return `class group of ${this.field}: ${s}, h = ${this.h}${this.proven ? "" : " (not certified)"}`;
  }
}
function reduceByLattice(D, a) {
  const c = rowTimes(a, D.Binv).map((x) => {
    const t = 2n * x + D.Bden;
    const q = t / (2n * D.Bden);
    return t % (2n * D.Bden) !== 0n && t < 0n ? q - 1n : q;
  });
  const sub = rowTimes(c, D.Bmat);
  return a.map((x, i) => x - sub[i]);
}
function smallRepresentative(O, I) {
  if (I.isOne)
    return I;
  const J = I.inverse();
  const basis = reducedBasis(O, J.H);
  let best = null;
  let tried = 0;
  for (const v of smallCombos(basis, 1)) {
    if (++tried > 60)
      break;
    const cand = O.ideal({ v, d: J.d }).mul(I);
    if (!best || cand.norm.compareTo(best.norm) < 0)
      best = cand;
  }
  return best;
}

class UnitGroup {
  constructor(data) {
    const { O } = data;
    this._d = data;
    this.order = O;
    this.field = O.field;
    this.rank = O.signature[0] + O.signature[1] - 1;
    this.torsionOrder = data.tors.w;
    this.rootOfUnity = O._element(data.tors.zeta);
    this.fundamentalUnits = data.units.map((u) => O._element(u.v));
    this.regulator = data.regulator;
    this.proven = data.proven;
    this.certificate = data.certificate;
  }
  isUnit(x) {
    const { v, d } = this.order._coords(x);
    return d === 1n && abs2(this.order._norm(v)) === 1n;
  }
  exponents(u) {
    if (!this.isUnit(u))
      refuse4("bad-argument", "not a unit of the ring of integers");
    const D = this._d;
    const O = this.order;
    const r = this.rank;
    let v = O._coords(u).v;
    let es = [];
    if (r > 0) {
      const lg = embeddings(O).logVec(v).map((x) => fixedToNumber(x, BITS));
      const A = Array.from({ length: r }, (_, i) => [...D.units.map((un) => un.log[i]), lg[i]]);
      for (let c = 0;c < r; c++) {
        let p = c;
        for (let i = c + 1;i < r; i++)
          if (Math.abs(A[i][c]) > Math.abs(A[p][c]))
            p = i;
        [A[c], A[p]] = [A[p], A[c]];
        for (let i = 0;i < r; i++) {
          if (i === c)
            continue;
          const f = A[i][c] / A[c][c];
          for (let j = c;j <= r; j++)
            A[i][j] -= f * A[c][j];
        }
      }
      es = A.map((row, i) => BigInt(Math.round(row[r] / row[i])));
      es.forEach((e, j) => {
        if (e !== 0n)
          v = O._mul(v, powCoords(O, e > 0n ? D.units[j].inv : D.units[j].v, e < 0n ? -e : e));
      });
    }
    let z = unitVec(0, O.n);
    for (let t = 0;t < D.tors.w; t++) {
      if (z.every((x, i) => x === v[i]))
        return { torsion: t, exponents: es };
      z = O._mul(z, D.tors.zeta);
    }
    throw new Error("the unit did not resolve on the fundamental units");
  }
  toString() {
    return `units of ${this.field}: ⟨${this.rootOfUnity}⟩ of order ${this.torsionOrder}${this.fundamentalUnits.length ? ` × ⟨${this.fundamentalUnits.join("⟩ × ⟨")}⟩` : ""}, regulator ${this.regulator}`;
  }
}
function idealClassGroup(K, options = {}) {
  return new ClassGroup(dataFor(K, options));
}
function unitGroup(K, options = {}) {
  return new UnitGroup(dataFor(K, options));
}
var fieldClassNumber = (K, options = {}) => dataFor(K, options).h;
var regulator = (K, options = {}) => dataFor(K, options).regulator;
function formToIdeal(f, K) {
  f = form(f);
  const D = f.discriminant;
  const O = ringOfIntegers(K ?? quadraticFieldOf(D));
  if (O.n !== 2 || O.discriminant !== D)
    refuse4("bad-argument", `the form has discriminant ${D}, which is not the discriminant ${O.discriminant} of the field`);
  const m = O.field.m;
  if (m[1][0] !== 0n)
    refuse4("unsupported", "formToIdeal expects the field as Q(√d), from NumberField.quadratic(d)");
  const d = -m[0][0];
  const s = D === d ? 1n : 2n;
  const el = O.field.of([[-f.b, 2n], [s, 2n]]);
  return O.ideal(f.a, el);
}
var quadCache = new Map;
function quadraticFieldOf(D) {
  const d = D % 4n === 0n ? D / 4n : D;
  if (!quadCache.has(d))
    quadCache.set(d, NumberField2.quadratic(d));
  return quadCache.get(d);
}

// ../shelf/numtheory/src/characters.js
var MAX_MODULUS = 1000000n;
var tables = new Map;
function table(p, e) {
  const key = `${p}^${e}`;
  if (tables.has(key))
    return tables.get(key);
  const pe = p ** e;
  let t;
  if (p === 2) {
    const log = new Int32Array(pe);
    const sign = new Uint8Array(pe);
    const half = e >= 3 ? pe / 4 : 1;
    let x = 1;
    for (let b = 0;b < half; b++) {
      log[x] = b;
      sign[x] = 0;
      log[pe - x] = b;
      sign[pe - x] = 1;
      x = x * 5 % pe;
    }
    if (e === 1)
      sign[1] = 0;
    t = { p, e, pe, log, sign, phi: pe / 2, half };
  } else {
    const phi = pe - pe / p;
    const P = BigInt(p);
    const qs = factor(P - 1n).map((f) => f.prime);
    let g = 2n;
    for (;; g++) {
      if (qs.some((q) => powmod(g, (P - 1n) / q, P) === 1n))
        continue;
      if (powmod(g, P - 1n, P * P) === 1n)
        continue;
      break;
    }
    const log = new Int32Array(pe);
    let x = 1;
    const gn = Number(g);
    for (let b = 0;b < phi; b++) {
      log[x] = b;
      x = Number(BigInt(x) * BigInt(gn) % BigInt(pe));
    }
    t = { p, e, pe, log, phi, g: gn };
  }
  tables.set(key, t);
  return t;
}
function setup(q) {
  q = big(q, "q");
  if (q < 1n)
    throw new RangeError("the modulus must be at least 1");
  if (q > MAX_MODULUS)
    refuse4("too-large", `characters are tabulated for moduli up to ${MAX_MODULUS}`);
  const Q = Number(q);
  const parts = Q === 1 ? [] : factor(q).map(({ prime, exponent }) => table(Number(prime), exponent));
  return { Q, parts };
}

class DirichletCharacter {
  constructor(q, m) {
    const { Q, parts } = setup(q);
    const M = Number(mod(big(m, "m"), BigInt(Q)));
    if (Q > 1 && gcd4(BigInt(M), BigInt(Q)) !== 1n)
      refuse4("bad-argument", `${m} is not coprime to ${Q}: characters mod ${Q} are numbered by the units mod ${Q}`);
    this.modulus = Q;
    this.number = Q === 1 ? 1 : M;
    this._parts = parts;
    this._c = parts.map((t) => {
      const r = M % t.pe;
      if (t.p === 2)
        return { a: t.log[r], s: t.sign[r] };
      return { a: t.log[r] };
    });
    let N = 1n;
    this._c.forEach((c, i) => {
      const t = parts[i];
      let o;
      if (t.p === 2) {
        const oa = t.e >= 3 ? BigInt(t.half) / gcd4(BigInt(t.half), BigInt(c.a)) : 1n;
        o = c.s && t.e >= 2 ? oa > 2n ? oa : 2n : oa;
      } else
        o = BigInt(t.phi) / gcd4(BigInt(t.phi), BigInt(c.a));
      N = N * o / gcd4(N, o);
    });
    this.order = Number(N);
    Object.freeze(this);
  }
  _k(n) {
    const Q = this.modulus;
    const r = Number(mod(typeof n === "bigint" ? n : big(n, "n"), BigInt(Q)));
    if (Q === 1)
      return 0;
    let num = 0n;
    let den = 1n;
    for (let i = 0;i < this._parts.length; i++) {
      const t = this._parts[i];
      const x = r % t.pe;
      if (x % t.p === 0)
        return null;
      const c = this._c[i];
      let a;
      let b;
      if (t.p === 2) {
        const h = BigInt(t.half);
        a = (c.s && t.sign[x] ? h : 0n) + 2n * BigInt(c.a) * BigInt(t.log[x]);
        b = 2n * h;
      } else {
        a = BigInt(c.a) * BigInt(t.log[x]);
        b = BigInt(t.phi);
      }
      num = num * b + a * den;
      den *= b;
    }
    const N = BigInt(this.order);
    const k = num * N / den;
    return Number(mod(k, N));
  }
  exponent(n) {
    const k = this._k(n);
    return k === null ? null : new Rational(BigInt(k), BigInt(this.order));
  }
  value(n) {
    const k = this._k(n);
    if (k === null)
      return { re: 0, im: 0 };
    return unitValue(k, this.order);
  }
  at(n) {
    if (this.order > 2)
      refuse4("bad-argument", "at(n) is for real characters; use value(n) or exponent(n)");
    const k = this._k(n);
    return k === null ? 0n : k === 0 ? 1n : -1n;
  }
  exponents() {
    return Array.from({ length: this.modulus }, (_, n) => this.exponent(n));
  }
  get isPrincipal() {
    return this.order === 1;
  }
  get isReal() {
    return this.order <= 2;
  }
  get isEven() {
    return this._k(-1) === 0;
  }
  get parity() {
    return this.isEven ? "even" : "odd";
  }
  get conductor() {
    let f = 1;
    this._parts.forEach((t, i) => {
      const c = this._c[i];
      if (t.p === 2) {
        if (t.e >= 3 && c.a % t.half !== 0) {
          let v = 0;
          let a = c.a;
          while (a % 2 === 0) {
            a /= 2;
            v++;
          }
          f *= 2 ** (t.e - v);
        } else if (c.s && t.e >= 2)
          f *= 4;
      } else if (c.a % t.phi !== 0) {
        let v = 0;
        let a = c.a;
        while (a % t.p === 0) {
          a /= t.p;
          v++;
        }
        f *= t.p ** (t.e - v);
      }
    });
    return f;
  }
  get isPrimitive() {
    return this.conductor === this.modulus;
  }
  primitive() {
    const f = this.conductor;
    if (f === this.modulus)
      return this;
    if (f === 1)
      return new DirichletCharacter(1, 1);
    const G = dirichletGroup(f);
    const probe = [];
    for (let n = 2;probe.length < 40 && n < 4 * f + 50; n++)
      if (gcd4(BigInt(n), BigInt(this.modulus)) === 1n)
        probe.push(n);
    const want = probe.map((n) => this._k(n));
    for (const chi of G.characters) {
      if (chi.order !== this.order || chi.conductor !== f)
        continue;
      if (probe.every((n, i) => chi._k(n) === want[i]) && sameOnUnits(this, chi))
        return chi;
    }
    throw new Error("no inducing character found");
  }
  mul(psi) {
    const q = BigInt(this.modulus);
    const r = BigInt(psi.modulus);
    if (q === r)
      return new DirichletCharacter(q, BigInt(this.number) * BigInt(psi.number) % q);
    const L = q * r / gcd4(q, r);
    return induced(this, L).mul(induced(psi, L));
  }
  pow(k) {
    return new DirichletCharacter(this.modulus, powmodSigned(BigInt(this.number), BigInt(k), BigInt(this.modulus)));
  }
  conjugate() {
    return this.pow(-1);
  }
  gaussSum() {
    const q = this.modulus;
    let re = 0;
    let im = 0;
    for (let a = 1;a <= q; a++) {
      const k = this._k(a);
      if (k === null)
        continue;
      const ang = 2 * Math.PI * (k / this.order + a / q);
      re += Math.cos(ang);
      im += Math.sin(ang);
    }
    return { re, im };
  }
  induce(modulus) {
    return induced(this, big(modulus, "modulus"));
  }
  equals(psi) {
    return psi instanceof DirichletCharacter && psi.modulus === this.modulus && psi.number === this.number;
  }
  toString() {
    return `χ_${this.modulus}(${this.number}, ·)`;
  }
}
function unitValue(k, N) {
  const g = Number(gcd4(BigInt(k), BigInt(N)));
  const [a, b] = [k / g, N / g];
  if (b === 1)
    return { re: 1, im: 0 };
  if (b === 2)
    return { re: -1, im: 0 };
  if (b === 4)
    return { re: 0, im: a === 1 ? 1 : -1 };
  const ang = 2 * Math.PI * a / b;
  return { re: Math.cos(ang), im: Math.sin(ang) };
}
function powmodSigned(a, k, q) {
  if (q === 1n)
    return 0n;
  return k >= 0n ? powmod(a, k, q) : powmod(inverse2(a, q), -k, q);
}
function sameOnUnits(chi, psi) {
  const q = chi.modulus;
  if (q > 5000)
    return true;
  for (let n = 1;n < q; n++) {
    const k = chi._k(n);
    if (k !== null && k !== psi._k(n))
      return false;
  }
  return true;
}
function induced(chi, L) {
  const q = BigInt(chi.modulus);
  if (L % q !== 0n)
    refuse4("bad-argument", `${L} is not a multiple of the modulus ${q}`);
  if (L === q)
    return chi;
  const G = dirichletGroup(L);
  const probe = [];
  for (let n = 2;probe.length < 40 && n < 4 * Number(L) + 50; n++)
    if (gcd4(BigInt(n), L) === 1n)
      probe.push(n);
  const want = probe.map((n) => chi._k(n));
  for (const psi of G.characters) {
    if (psi.order !== chi.order)
      continue;
    if (probe.every((n, i) => psi._k(n) === want[i]) && sameOnUnits(psi, chi))
      return psi;
  }
  throw new Error("no induced character found");
}
function dirichletCharacter(q, m = 1) {
  return new DirichletCharacter(q, m);
}
var groups = new Map;
function dirichletGroup(q) {
  q = big(q, "q");
  const key = q.toString();
  if (groups.has(key))
    return groups.get(key);
  const { Q, parts } = setup(q);
  if (Q > 20000)
    refuse4("too-large", "listing every character stops at modulus 20000; build single ones with dirichletCharacter");
  const characters = [];
  for (let m = 1;m <= Math.max(1, Q - (Q > 1 ? 1 : 0)); m++)
    if (Q === 1 || gcd4(BigInt(m), q) === 1n)
      characters.push(new DirichletCharacter(q, m));
  const structure = [];
  for (const t of parts) {
    if (t.p === 2) {
      if (t.e === 2)
        structure.push(2);
      if (t.e >= 3)
        structure.push(2, t.half);
    } else
      structure.push(t.phi);
  }
  const G = Object.freeze({
    modulus: Q,
    order: characters.length,
    characters,
    principal: characters[0],
    get primitive() {
      return characters.filter((c) => c.isPrimitive);
    },
    get real() {
      return characters.filter((c) => c.isReal);
    },
    structure,
    orthogonality(a, b) {
      let re = 0;
      let im = 0;
      for (const c of characters) {
        const ka = c._k(a);
        const kb = c._k(b);
        if (ka === null || kb === null)
          continue;
        const v = unitValue(((ka - kb) % c.order + c.order) % c.order, c.order);
        re += v.re;
        im += v.im;
      }
      return { re: Math.round(re * 1e9) / 1e9, im: Math.round(im * 1e9) / 1e9 };
    },
    toString() {
      return `the ${characters.length} Dirichlet characters mod ${Q}`;
    }
  });
  groups.set(key, G);
  return G;
}
function kroneckerCharacter(D) {
  D = big(D, "D");
  if (mod(D, 4n) > 1n)
    refuse4("bad-argument", `${D} is not a discriminant: it must be 0 or 1 mod 4`);
  const q = D < 0n ? -D : D;
  setup(q);
  const Q = Number(q);
  const probe = [];
  for (let n = 2;probe.length < 60 && n < 4 * Q + 60; n++)
    if (gcd4(BigInt(n), q) === 1n)
      probe.push(n);
  const want = probe.map((n) => BigInt(kronecker(D, BigInt(n))));
  for (let m = 1;m < Math.max(2, Q); m++) {
    if (m * m % Q !== 1 % Q)
      continue;
    const chi = new DirichletCharacter(q, m);
    if (probe.every((n, i) => chi.at(n) === want[i]))
      return chi;
  }
  throw new Error("the Kronecker symbol was not found among the real characters");
}

// ../shelf/numtheory/src/ball.js
var abs3 = (x) => x < 0n ? -x : x;

class Ctx {
  constructor(p) {
    this.p = BigInt(p);
    this.bits = p;
    this.one = 1n << this.p;
    this._pi = null;
    this._ln2 = null;
  }
  int(n) {
    return [BigInt(n) << this.p, 0n];
  }
  frac(a, b) {
    if (b < 0n)
      [a, b] = [-a, -b];
    const m = (a << this.p) / b;
    return [m, (a << this.p) % b === 0n ? 0n : 1n];
  }
  add([a, r], [b, s]) {
    return [a + b, r + s];
  }
  sub([a, r], [b, s]) {
    return [a - b, r + s];
  }
  neg([a, r]) {
    return [-a, r];
  }
  mul([a, r], [b, s]) {
    return [a * b >> this.p, (abs3(a) * s + abs3(b) * r + r * s >> this.p) + 2n];
  }
  scale([a, r], n) {
    return [a * n, r * abs3(n)];
  }
  inv([a, r]) {
    const lo = abs3(a) - r;
    if (lo <= 0n)
      throw new RangeError("division by a ball that contains zero");
    const m = this.one * this.one / a;
    return [m, r * this.one * this.one / (abs3(a) * lo) + 2n];
  }
  div(x, y) {
    return this.mul(x, this.inv(y));
  }
  mag([a, r]) {
    return abs3(a) + r;
  }
  ln2() {
    return this._ln2 ??= this.scale(this.#atanhInv(3n), 2n);
  }
  pi() {
    if (!this._pi) {
      this._pi = this.sub(this.scale(this.#atanInv(5n), 16n), this.scale(this.#atanInv(239n), 4n));
    }
    return this._pi;
  }
  #atanInv(k) {
    let term = this.one / k;
    let sum = term;
    let n = 1n;
    let count = 1n;
    const k2 = k * k;
    for (let sign = -1n;term > 0n; sign = -sign) {
      term /= k2;
      n += 2n;
      sum += sign * term / n;
      count++;
    }
    return [sum, 2n * count + 2n];
  }
  #atanhInv(k) {
    let term = this.one / k;
    let sum = term;
    let n = 1n;
    let count = 1n;
    const k2 = k * k;
    while (term > 0n) {
      term /= k2;
      n += 2n;
      sum += term / n;
      count++;
    }
    return [sum, 2n * count + 2n];
  }
  exp([a, r]) {
    if (r > this.one)
      throw new RangeError("exp of a ball wider than 1: more precision is needed");
    const [l2] = this.ln2();
    const k = (2n * a + l2) / (2n * l2) - (a < 0n && (2n * a + l2) % (2n * l2) !== 0n ? 1n : 0n);
    const t = this.sub([a, 0n], this.scale(this.ln2(), k));
    let term = this.one;
    let sum = this.one;
    let count = 1n;
    for (let j = 1n;; j++) {
      term = term * t[0] >> this.p;
      term /= j;
      if (term === 0n || term === -1n)
        break;
      sum += term;
      count++;
    }
    let out = [sum, 4n * count + 16n];
    const rho = t[1] + r;
    if (rho > 0n)
      out = this.mul(out, [this.one, rho + (rho * rho >> this.p) + 1n]);
    if (k >= 0n)
      return [out[0] << k, out[1] << k];
    return [out[0] >> -k, (out[1] >> -k) + 1n];
  }
  ln([a, r]) {
    const lo = a - r;
    if (lo <= 0n)
      throw new RangeError("logarithm of a ball that is not positive");
    const k = BigInt(a.toString(2).length) - this.p - 1n;
    const m = k >= 0n ? a >> k : a << -k;
    const t = (m - this.one << this.p) / (m + this.one);
    const t2 = t * t >> this.p;
    let term = t;
    let sum = t;
    let count = 1n;
    for (let j = 3n;; j += 2n) {
      term = term * t2 >> this.p;
      if (term === 0n)
        break;
      sum += term / j;
      count++;
    }
    const base = [2n * sum, 6n * count + 16n];
    const withK = this.add(base, this.scale(this.ln2(), k));
    return [withK[0], withK[1] + (r << this.p) / lo + 1n];
  }
  cosSin([a, r]) {
    const half = this.pi();
    const hp = [half[0] >> 1n, (half[1] >> 1n) + 1n];
    const k = (2n * a + hp[0]) / (2n * hp[0]) - (a < 0n && (2n * a + hp[0]) % (2n * hp[0]) !== 0n ? 1n : 0n);
    const t = this.sub([a, 0n], this.scale(hp, k));
    const x = t[0];
    const x2 = x * x >> this.p;
    let c = this.one;
    let s = x;
    let tc = this.one;
    let ts = x;
    let count = 2n;
    for (let j = 1n;; j++) {
      tc = -(tc * x2 >> this.p) / ((2n * j - 1n) * (2n * j));
      ts = -(ts * x2 >> this.p) / (2n * j * (2n * j + 1n));
      if (tc === 0n && ts === 0n)
        break;
      c += tc;
      s += ts;
      count++;
    }
    const rad = 3n * count + 4n + t[1] + r;
    const q = Number((k % 4n + 4n) % 4n);
    const C = [c, rad];
    const S = [s, rad];
    return q === 0 ? [C, S] : q === 1 ? [this.neg(S), C] : q === 2 ? [this.neg(C), this.neg(S)] : [S, this.neg(C)];
  }
  cadd([a, b], [c, d]) {
    return [this.add(a, c), this.add(b, d)];
  }
  csub([a, b], [c, d]) {
    return [this.sub(a, c), this.sub(b, d)];
  }
  cmul([a, b], [c, d]) {
    return [this.sub(this.mul(a, c), this.mul(b, d)), this.add(this.mul(a, d), this.mul(b, c))];
  }
  cscale([a, b], n) {
    return [this.scale(a, n), this.scale(b, n)];
  }
  cinv([a, b]) {
    const n = this.inv(this.add(this.mul(a, a), this.mul(b, b)));
    return [this.mul(a, n), this.neg(this.mul(b, n))];
  }
  cdiv(x, y) {
    return this.cmul(x, this.cinv(y));
  }
  cexp([a, b]) {
    const e = this.exp(a);
    const [c, s] = this.cosSin(b);
    return [this.mul(e, c), this.mul(e, s)];
  }
  creal(x) {
    return [x, [0n, 0n]];
  }
  cmag([a, b]) {
    return this.mag(a) + this.mag(b);
  }
}

// ../shelf/numtheory/src/lfunctions.js
var BERN = [new Rational(1n)];
function bernoulli(n) {
  n = Number(big(n, "n"));
  if (n < 0)
    throw new RangeError("bernoulli needs n ≥ 0");
  for (let m = BERN.length;m <= n; m++) {
    if (m > 1 && m % 2 === 1) {
      BERN.push(new Rational(0n));
      continue;
    }
    let s = new Rational(0n);
    let c = 1n;
    for (let k = 0;k < m; k++) {
      s = s.add(BERN[k].multiply(new Rational(c)));
      c = c * BigInt(m + 1 - k) / BigInt(k + 1);
    }
    BERN.push(s.divide(new Rational(BigInt(-(m + 1)))));
  }
  return BERN[n];
}
function bernoulliPolynomial(n, x) {
  n = Number(big(n, "n"));
  x = toRat(x);
  let s = new Rational(0n);
  let c = 1n;
  for (let k = 0;k <= n; k++) {
    s = s.add(bernoulli(k).multiply(new Rational(c)).multiply(x.pow(n - k)));
    c = c * BigInt(n - k) / BigInt(k + 1);
  }
  return s;
}
function toRat(x) {
  if (x instanceof Rational)
    return x;
  if (typeof x === "bigint")
    return new Rational(x);
  if (typeof x === "number") {
    if (!Number.isInteger(x))
      throw new TypeError(`write ${x} as an exact fraction, for example "1/2"`);
    return new Rational(BigInt(x));
  }
  if (typeof x === "string")
    return new Rational(x.trim());
  if (x && typeof x.numerator === "bigint")
    return new Rational(x.numerator, x.denominator);
  throw new TypeError(`expected an exact number, not ${String(x)}`);
}
var cycFields = new Map;
function cyclotomicField(N) {
  if (!cycFields.has(N))
    cycFields.set(N, new NumberField2(cyclotomic2(N), { name: `ζ${N}`, check: false }));
  return cycFields.get(N);
}
function generalizedBernoulli(k, chi) {
  k = Number(big(k, "k"));
  const q = chi.modulus;
  const N = chi.order;
  const coef = Array.from({ length: N }, () => new Rational(0n));
  for (let a = 1;a <= q; a++) {
    const e = chi._k(a);
    if (e === null)
      continue;
    coef[e] = coef[e].add(bernoulliPolynomial(k, new Rational(BigInt(a), BigInt(q))));
  }
  const scale = new Rational(BigInt(q)).pow(k - 1);
  const cs = coef.map((c) => c.multiply(scale));
  if (N === 1)
    return cs[0];
  if (N === 2)
    return cs[0].subtract(cs[1]);
  return cyclotomicField(N).of(cs.map((c) => [c.numerator, c.denominator]));
}
function lValueExact(chi, n) {
  n = Number(big(n, "n"));
  if (n > 0)
    refuse4("bad-argument", "exact L-values are given at the integers n ≤ 0; use lValue for an enclosure elsewhere");
  const k = 1 - n;
  const B = generalizedBernoulli(k, chi);
  const f = new Rational(-1n, BigInt(k));
  return B instanceof Rational ? B.multiply(f) : B.mul(B.field.of([[f.numerator, f.denominator]]));
}
function zetaExact(n) {
  n = Number(big(n, "n"));
  if (n === 1)
    refuse4("pole", "ζ has its pole at 1");
  if (n <= 0)
    return n === 0 ? new Rational(-1n, 2n) : bernoulli(1 - n).divide(new Rational(BigInt(-(1 - n))));
  if (n % 2)
    refuse4("unsupported", `no closed form is known for ζ(${n}); zetaValue gives an enclosure`);
  let fact = 1n;
  for (let i = 2n;i <= BigInt(n); i++)
    fact *= i;
  const c = bernoulli(n).multiply(new Rational(2n ** BigInt(n - 1), fact)).multiply(new Rational(n / 2 % 2 ? 1n : -1n));
  return { coefficient: c, piPower: n, toString: () => `${c.numerator === 1n ? "" : c.numerator}π${n === 1 ? "" : `^${n}`}${c.denominator === 1n ? "" : `/${c.denominator}`}` };
}
function parseS(s) {
  if (Array.isArray(s))
    return { re: toRat(s[0]), im: toRat(s[1]) };
  if (s && typeof s === "object" && !(s instanceof Rational) && "re" in s)
    return { re: toRat(s.re), im: toRat(s.im ?? 0) };
  return { re: toRat(s), im: new Rational(0n) };
}
var ratNum2 = (q) => Number(q.numerator) / Number(q.denominator);
function hurwitzBall(ctx, sx, u, v, regular) {
  const P = ctx.bits;
  const s = [ctx.frac(sx.re.numerator, sx.re.denominator), ctx.frac(sx.im.numerator, sx.im.denominator)];
  const sigma = ratNum2(sx.re);
  const size = Math.abs(sigma) + Math.abs(ratNum2(sx.im));
  const M = Math.ceil(P / 4) + 2 + Math.max(0, Math.ceil((2 - sigma) / 2));
  const N = Math.ceil(0.7 * (size + 2 * M)) + 2;
  const atOne = sx.im.numerator === 0n && sx.re.numerator === sx.re.denominator;
  if (atOne && !regular)
    refuse4("pole", "the function has a pole at s = 1");
  const negS = [ctx.neg(s[0]), ctx.neg(s[1])];
  const powNegS = (lnb) => ctx.cexp(ctx.cmul(negS, ctx.creal(lnb)));
  let sum = [ctx.int(0), ctx.int(0)];
  for (let n = 0;n < N; n++)
    sum = ctx.cadd(sum, powNegS(ctx.ln(ctx.frac(BigInt(n) * v + u, v))));
  const X = ctx.frac(BigInt(N) * v + u, v);
  const lnX = ctx.ln(X);
  const Xs = powNegS(lnX);
  const sm1 = [ctx.sub(s[0], ctx.int(1)), s[1]];
  if (atOne)
    sum = ctx.cadd(sum, ctx.creal(ctx.neg(lnX)));
  else {
    let top = ctx.cmul(ctx.creal(X), Xs);
    if (regular)
      top = ctx.csub(top, ctx.creal(ctx.int(1)));
    sum = ctx.cadd(sum, ctx.cdiv(top, sm1));
  }
  sum = ctx.cadd(sum, [ctx.mul(Xs[0], ctx.frac(1n, 2n)), ctx.mul(Xs[1], ctx.frac(1n, 2n))]);
  const invX = ctx.inv(X);
  const invX2 = ctx.mul(invX, invX);
  let T = ctx.cmul(ctx.cmul(s, Xs), ctx.creal(invX));
  let fact = 2n;
  for (let j = 1;j <= M; j++) {
    const B = bernoulli(2 * j);
    const c = ctx.frac(B.numerator, B.denominator * fact);
    sum = ctx.cadd(sum, ctx.cmul(T, ctx.creal(c)));
    const s1 = [ctx.add(s[0], ctx.int(2 * j - 1)), s[1]];
    const s2 = [ctx.add(s[0], ctx.int(2 * j)), s[1]];
    T = ctx.cmul(ctx.cmul(ctx.cmul(T, s1), s2), ctx.creal(invX2));
    fact *= BigInt(2 * j + 1) * BigInt(2 * j + 2);
  }
  const up = (a, b) => (a * b >> ctx.p) + 1n;
  let bound = ctx.cmag(T);
  const X2 = ctx.mag(ctx.mul(X, X));
  bound = up(bound, X2);
  bound = 4n * bound;
  for (let j = 0;j < M; j++)
    bound = bound / 39n + 1n;
  bound += 1n;
  return [
    [sum[0][0], sum[0][1] + bound],
    [sum[1][0], sum[1][1] + bound]
  ];
}
function chiBall(ctx, k, N) {
  const g = Number(gcd4(BigInt(k), BigInt(N)));
  const [a, b] = [k / g, N / g];
  if (b === 1)
    return [ctx.int(1), ctx.int(0)];
  if (b === 2)
    return [ctx.int(-1), ctx.int(0)];
  if (b === 4)
    return [ctx.int(0), ctx.int(a === 1 ? 1 : -1)];
  const ang = ctx.mul(ctx.pi(), ctx.frac(2n * BigInt(a), BigInt(b)));
  const [c, s] = ctx.cosSin(ang);
  return [c, s];
}
function lBall(ctx, chi, sx) {
  const q = chi.modulus;
  if (q === 1)
    return hurwitzBall(ctx, sx, 1n, 1n, false);
  const atOne = sx.im.numerator === 0n && sx.re.numerator === sx.re.denominator;
  if (chi.isPrincipal && atOne)
    refuse4("pole", "the L-function of a principal character has a pole at s = 1");
  let sum = [ctx.int(0), ctx.int(0)];
  for (let a = 1;a <= q; a++) {
    const k = chi._k(a);
    if (k === null)
      continue;
    sum = ctx.cadd(sum, ctx.cmul(chiBall(ctx, k, chi.order), hurwitzBall(ctx, sx, BigInt(a), BigInt(q), atOne)));
  }
  const s = [ctx.frac(sx.re.numerator, sx.re.denominator), ctx.frac(sx.im.numerator, sx.im.denominator)];
  const qs = ctx.cexp(ctx.cmul([ctx.neg(s[0]), ctx.neg(s[1])], ctx.creal(ctx.ln(ctx.int(q)))));
  return ctx.cmul(sum, qs);
}
function enclose(fn, bits, real) {
  bits = Number(bits);
  if (!(bits >= 8 && bits <= 4000))
    throw new RangeError("bits must be between 8 and 4000");
  for (const extra of [48, 112, 240, 500]) {
    const ctx = new Ctx(bits + extra);
    const z = fn(ctx);
    const worst = z[0][1] > z[1][1] ? z[0][1] : z[1][1];
    if (worst >> BigInt(extra - 1) > 0n)
      continue;
    const sh = BigInt(extra - 2);
    const D = 1n << BigInt(bits + 2);
    const iv = ([m, r]) => new RationalInterval(new Rational(m - r >> sh, D), new Rational(-(-(m + r) >> sh), D));
    if (real) {
      if (z[1][0] - z[1][1] > 0n || z[1][0] + z[1][1] < 0n)
        throw new Error("a real value came out with a non-zero imaginary part");
      return iv(z[0]);
    }
    return { re: iv(z[0]), im: iv(z[1]) };
  }
  refuse4("precision", "the enclosure did not reach the requested width; the argument may be too close to a pole or too large");
}
function zetaValue(s, { bits = 64 } = {}) {
  const sx = parseS(s);
  return enclose((ctx) => hurwitzBall(ctx, sx, 1n, 1n, false), bits, sx.im.numerator === 0n);
}
function hurwitzZeta(s, a, { bits = 64 } = {}) {
  const sx = parseS(s);
  const A = toRat(a);
  if (A.numerator <= 0n || A.numerator > A.denominator)
    throw new RangeError("hurwitzZeta takes a rational a with 0 < a ≤ 1");
  return enclose((ctx) => hurwitzBall(ctx, sx, A.numerator, A.denominator, false), bits, sx.im.numerator === 0n);
}
function lValue(chi, s, { bits = 64 } = {}) {
  if (!(chi instanceof DirichletCharacter))
    throw new TypeError("lValue takes a DirichletCharacter first");
  if (chi.modulus > 5000)
    refuse4("too-large", "L-values are computed for moduli up to 5000");
  const sx = parseS(s);
  return enclose((ctx) => lBall(ctx, chi, sx), bits, sx.im.numerator === 0n && chi.isReal);
}

// ../shelf/numtheory/src/plan.js
var plan = Object.freeze([]);
export {
  ClassGroup,
  DirichletCharacter,
  EllipticCurve,
  Form,
  Ideal,
  NumberField2 as NumberField,
  NumberFieldElement2 as NumberFieldElement,
  NumberTheoryError2 as NumberTheoryError,
  Order,
  PROVEN_BELOW,
  Padic,
  PrimeIdeal,
  UnitGroup,
  aliquotSequence,
  aliquotSum,
  amicablePairs,
  bernoulli,
  bernoulliPolynomial,
  bigOmega,
  carmichael,
  classGroup,
  classNumber,
  classPolynomial,
  classify,
  coinWays,
  compose,
  continuedFraction2 as continuedFraction,
  convergents2 as convergents,
  crt,
  dirichlet,
  dirichletCharacter,
  dirichletGroup,
  discreteLog,
  discreteLogMod2 as discreteLogMod,
  divisors,
  ecm,
  ecmCurve,
  egcd3 as egcd,
  egyptianGreedy,
  egyptianShortest,
  ellipticCurve,
  equivalent,
  eulerCriterion,
  expansion,
  factor,
  factorInteger2 as factorInteger,
  factorialValuation,
  fieldClassNumber,
  fieldDiscriminant,
  form,
  formToIdeal,
  formatFactors,
  fourSquares,
  frobenius,
  fromContinuedFraction2 as fromContinuedFraction,
  fromQuadratic2 as fromQuadratic,
  fundamentalUnit2 as fundamentalUnit,
  gaussLemma,
  gcd5 as gcd,
  generalizedBernoulli,
  hasPrimitiveRoot,
  hensel,
  henselRoot,
  hurwitzZeta,
  id,
  idealClassGroup,
  integralBasis,
  inverseForm,
  iroot3 as iroot,
  isMultiplicative,
  isPerfect,
  isPrime,
  isProbablePrime2 as isProbablePrime,
  isSquarefree,
  isqrt4 as isqrt,
  jacobi,
  jacobiSteps,
  jordan,
  kronecker,
  kroneckerCharacter,
  lValue,
  lValueExact,
  lcm4 as lcm,
  legendre,
  legendrePhi,
  linearDiophantine,
  liouville,
  lll2 as lll,
  lucasLehmer,
  meissel,
  millerRabinWitness,
  minkowskiBound,
  mobius,
  mobiusInversion,
  modInverse2 as modInverse,
  modPow2 as modPow,
  multiplicativeOrder2 as multiplicativeOrder,
  nextPrime,
  nonNegativeSolutions,
  normEquation,
  nthPrime,
  omega,
  one,
  order,
  padic,
  padicNorm,
  padicValuation,
  pell2 as pell,
  pellSolutions,
  perfectNumbers,
  periodicContinuedFraction2 as periodicContinuedFraction,
  plan,
  pollardPm1,
  pollardRho,
  polyMod,
  prevPrime,
  primeAsTwoSquares,
  primeDecomposition,
  primePi,
  primes,
  primesBetween,
  primitiveRoot2 as primitiveRoot,
  primitiveRootMod,
  principalForm,
  provePrime,
  pythagoreanTriples,
  quadraticResidues,
  r2,
  r4,
  radical,
  recognize2 as recognize,
  reducedForms,
  regulator,
  represent,
  representations,
  ringOfIntegers,
  rk,
  rootsMod,
  sigma,
  solveLinear,
  solveLinearSystem,
  sqrtMod2 as sqrtMod,
  sqrtsMod,
  tau,
  teichmuller,
  threeSquares,
  totient,
  trialDivide,
  triplesWithHypotenuse,
  triplesWithLeg,
  twoSquares,
  twoSquaresAll,
  twoSquaresReason,
  unit,
  unitGroup,
  valuation,
  verifyCertificate,
  verifyComposite,
  zetaExact,
  zetaValue
};

//# debugId=232909BE057875AA64756E2164756E21
//# sourceMappingURL=chunk-trb16qfs.js.map
