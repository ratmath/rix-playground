import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  NumberField2
} from "./chunk-f4s31n8j.js";
import {
  abs3,
  gcd7,
  reduce,
  sqrtFloor,
  AlgebraicReal2,
  exports_poly2,
  fromRational3,
  simplify4
} from "./chunk-r4mdgpy0.js";

// ../shelf/numtheory/src/int.js
class NumberTheoryError2 extends Error {
  constructor(code, message) {
    super(message);
    this.name = "NumberTheoryError";
    this.code = code;
  }
}
var refuse4 = (code, message) => {
  throw new NumberTheoryError2(code, message);
};
function big(x, what = "argument") {
  if (typeof x === "bigint")
    return x;
  if (typeof x === "number") {
    if (!Number.isInteger(x))
      throw new TypeError(`${what} must be a whole number, not ${x}`);
    if (!Number.isSafeInteger(x))
      throw new RangeError(`${what} = ${x} is beyond 2^53 as a JavaScript number; pass a BigInt`);
    return BigInt(x);
  }
  if (typeof x === "string" && /^\s*[-+]?\d+\s*$/.test(x))
    return BigInt(x.trim());
  if (x instanceof Rational || x && typeof x.numerator === "bigint" && typeof x.denominator === "bigint") {
    if (x.denominator === 1n)
      return x.numerator;
  }
  if (x && typeof x === "object" && typeof x.value === "bigint")
    return x.value;
  throw new TypeError(`${what} must be a whole number, not ${typeof x === "string" ? JSON.stringify(x) : String(x)}`);
}
function atLeast(x, lo, what = "argument") {
  const n = big(x, what);
  if (n < lo)
    throw new RangeError(`${what} must be at least ${lo}, not ${n}`);
  return n;
}
function rat(x, what = "argument") {
  if (x instanceof Rational)
    return x;
  if (typeof x === "bigint")
    return new Rational(x);
  if (typeof x === "number")
    return new Rational(big(x, what));
  if (typeof x === "string" && x.trim() !== "")
    return new Rational(x.trim());
  if (x && typeof x.numerator === "bigint")
    return new Rational(x.numerator, x.denominator);
  throw new TypeError(`${what} must be a whole number or a fraction, not ${String(x)}`);
}
var abs2 = (a) => a < 0n ? -a : a;
var mod = (a, m) => (a % m + m) % m;
function gcd4(a, b) {
  a = abs2(a);
  b = abs2(b);
  while (b)
    [a, b] = [b, a % b];
  return a;
}
var lcm3 = (a, b) => a === 0n || b === 0n ? 0n : abs2(a / gcd4(a, b) * b);
function fdiv(a, b) {
  const q = a / b;
  return a % b !== 0n && a < 0n !== b < 0n ? q - 1n : q;
}
function isqrt3(n) {
  if (n < 0n)
    throw new RangeError("isqrt of a negative number");
  if (n < 2n)
    return n;
  let x = n >> 1000n === 0n ? BigInt(Math.floor(Math.sqrt(Number(n)))) : 1n << BigInt(n.toString(2).length + 1 >> 1);
  if (x === 0n)
    x = 1n;
  for (;; ) {
    const y = x + n / x >> 1n;
    if (y >= x - 1n && y <= x + 1n) {
      x = y;
      break;
    }
    x = y;
  }
  while (x * x > n)
    x -= 1n;
  while ((x + 1n) * (x + 1n) <= n)
    x += 1n;
  return x;
}
function iroot2(n, k) {
  k = BigInt(k);
  if (n < 2n)
    return n;
  if (k === 1n)
    return n;
  let x = 1n << BigInt(n.toString(2).length) / k + 1n;
  for (;; ) {
    const y = ((k - 1n) * x + n / x ** (k - 1n)) / k;
    if (y >= x)
      break;
    x = y;
  }
  while (x ** k > n)
    x -= 1n;
  while ((x + 1n) ** k <= n)
    x += 1n;
  return x;
}
var isSquare = (n) => n >= 0n && isqrt3(n) ** 2n === n;
function val(n, p) {
  if (n === 0n)
    return Infinity;
  let k = 0;
  n = abs2(n);
  while (n % p === 0n) {
    n /= p;
    k++;
  }
  return k;
}
function powmod(a, e, m) {
  let r = 1n % m;
  a = mod(a, m);
  while (e > 0n) {
    if (e & 1n)
      r = r * a % m;
    a = a * a % m;
    e >>= 1n;
  }
  return r;
}
function egcd2(a, b) {
  let [r0, r1, x0, x1, y0, y1] = [a, b, 1n, 0n, 0n, 1n];
  while (r1) {
    const q = r0 / r1;
    [r0, r1, x0, x1, y0, y1] = [r1, r0 - q * r1, x1, x0 - q * x1, y1, y0 - q * y1];
  }
  return r0 < 0n ? { g: -r0, x: -x0, y: -y0 } : { g: r0, x: x0, y: y0 };
}
function inverse2(a, m) {
  const { g, x } = egcd2(mod(a, m), m);
  if (g !== 1n)
    refuse4("no-inverse", `${a} has no inverse mod ${m}: they share the factor ${g}`);
  return mod(x, m);
}
var publicInt = {
  isqrt: (n) => isqrt3(atLeast(n, 0n, "n")),
  iroot: (n, k) => iroot2(atLeast(n, 0n, "n"), atLeast(k, 1n, "k")),
  gcd: (a, b) => gcd4(big(a, "a"), big(b, "b")),
  lcm: (a, b) => lcm3(big(a, "a"), big(b, "b")),
  egcd: (a, b) => egcd2(big(a, "a"), big(b, "b"))
};
// ../shelf/numtheory/src/cf.js
var { primitive, degree } = exports_poly2;
function squarefreeSplit(D) {
  if (D === 0n)
    return [0n, 0n];
  const sg = D < 0n ? -1n : 1n;
  let n = abs3(D);
  let s = 1n;
  let d = 1n;
  for (let p = 2n;p <= 100000n && p * p <= n; p += p === 2n ? 1n : 2n) {
    while (n % (p * p) === 0n) {
      n /= p * p;
      s *= p;
    }
    if (n % p === 0n) {
      n /= p;
      d *= p;
    }
  }
  const r = sqrtFloor(n);
  if (r * r === n)
    s *= r;
  else
    d *= n;
  return [s, sg * d];
}
var cmpPair = ([a, b], [c, d]) => {
  const x = a * d - c * b;
  return x > 0n ? 1 : x < 0n ? -1 : 0;
};
function quadraticParts([c, b, a], side) {
  const D = b * b - 4n * a * c;
  const [s, d] = squarefreeSplit(D);
  let p = -b;
  let q = BigInt(side) * s;
  let r = 2n * a;
  if (r < 0n) {
    p = -p;
    q = -q;
    r = -r;
  }
  const g = gcd7(gcd7(p, q), r) || 1n;
  return { p: p / g, q: q / g, d, r: r / g };
}
function realSide([, b, a], get, refine) {
  const v = reduce(-b, 2n * a);
  for (let bits = 8;bits <= 4096; bits *= 2) {
    const [lo, hi] = get();
    const up = cmpPair(lo, v) > 0;
    const down = cmpPair(hi, v) < 0;
    if (up || down)
      return (up ? 1 : -1) * (a > 0n ? 1 : -1);
    refine(bits);
  }
  throw new Error("could not place the root beside the vertex");
}
var floorDiv = (a, b) => {
  const q = a / b;
  return a % b !== 0n && a < 0n !== b < 0n ? q - 1n : q;
};
var floorPair = ([n, d]) => floorDiv(n, d);
function shift(p, t) {
  const a = [...p];
  const n = a.length - 1;
  for (let i = 0;i < n; i += 1)
    for (let j = n - 1;j >= i; j -= 1)
      a[j] += t * a[j + 1];
  return a;
}
function bound(p) {
  const lc = abs3(p[p.length - 1]);
  let m = 0n;
  for (let i = 0;i < p.length - 1; i += 1)
    if (abs3(p[i]) > m)
      m = abs3(p[i]);
  return m / lc + 2n;
}
var asReal = (x) => x instanceof AlgebraicReal2 ? x : fromRational3(x);
function continuedFraction2(x, terms = 20) {
  const a = asReal(x);
  const r = a.rational;
  if (r) {
    let [n, d] = r;
    const out = [];
    while (d !== 0n && out.length < terms) {
      const t = floorDiv(n, d);
      out.push(t);
      [n, d] = [d, n - t * d];
    }
    return out;
  }
  let cur = new AlgebraicReal2(a.poly, a.lo, a.hi);
  const out = [];
  while (out.length < terms) {
    let t;
    for (let bits = 4;; bits += 4) {
      cur.refine(bits);
      const f = floorPair(cur.lo);
      if (floorPair(cur.hi) === f || cur.hi[1] === 1n && cur.hi[0] === f + 1n) {
        t = f;
        break;
      }
    }
    out.push(t);
    const q = primitive([...shift(cur.poly, t)].reverse());
    const lo = reduce(cur.lo[0] - t * cur.lo[1], cur.lo[1]);
    const hi = reduce(cur.hi[0] - t * cur.hi[1], cur.hi[1]);
    const newLo = reduce(hi[1], hi[0]);
    const newHi = lo[0] === 0n ? [bound(q), 1n] : reduce(lo[1], lo[0]);
    cur = new AlgebraicReal2(q, newLo, newHi);
  }
  return out;
}
function convergents2(terms) {
  let [p0, q0, p1, q1] = [1n, 0n, 0n, 1n];
  return terms.map((t) => {
    const a = BigInt(t);
    [p0, q0, p1, q1] = [a * p0 + p1, a * q0 + q1, p0, q0];
    return new Rational(p0, q0);
  });
}
function fromContinuedFraction2(terms, period = null) {
  if (!period || !period.length) {
    const c = convergents2(terms);
    return fromRational3(c[c.length - 1]);
  }
  const c = matrix(period);
  const [p, pp, q, qq] = c;
  const poly = primitive([-pp, qq - p, q]);
  let y = quadraticRoot(poly, 1);
  if (!(y.lo[0] > 0n))
    y = quadraticRoot(poly, -1);
  const [a, b, cc, d] = matrix(terms);
  return mobius(y, a, b, cc, d);
}
function matrix(terms) {
  let [p, pp, q, qq] = [1n, 0n, 0n, 1n];
  for (const t of terms)
    [p, pp, q, qq] = [BigInt(t) * p + pp, p, BigInt(t) * q + qq, q];
  return [p, pp, q, qq];
}
function quadraticRoot(poly, side) {
  const { p, q, d, r } = quadraticParts(poly, side);
  return fromQuadratic2(p, q, d, r);
}
function fromQuadratic2(p, q, d, r) {
  p = BigInt(p);
  q = BigInt(q);
  d = BigInt(d);
  r = BigInt(r);
  if (q === 0n || d === 0n)
    return fromRational3([p, r]);
  const poly = primitive([p * p - q * q * d, -2n * p * r, r * r]);
  if (degree(poly) < 2)
    return fromRational3(reduce(p, r));
  const s = sqrtFloor(q * q * d);
  const sg = q > 0n ? 1n : -1n;
  const ends = [reduce(p + sg * s, r), reduce(p + sg * (s + 1n), r)];
  ends.sort((u, v) => u[0] * v[1] < v[0] * u[1] ? -1 : 1);
  if (s * s === q * q * d)
    return fromRational3(reduce(p + sg * s, r));
  return simplify4(new AlgebraicReal2(poly, ends[0], ends[1]));
}
function mobius(y, a, b, c, d) {
  const { p, q, d: D, r } = partsOf(y);
  const num = [a * p + b * r, a * q];
  const den = [c * p + d * r, c * q];
  const N0 = num[0] * den[0] - num[1] * den[1] * D;
  const N1 = num[1] * den[0] - num[0] * den[1];
  const M = den[0] * den[0] - den[1] * den[1] * D;
  return fromQuadratic2(N0, N1, D, M);
}
function partsOf(y) {
  const side = realSide(y.poly, () => [y.lo, y.hi], (b) => y.refine(b));
  return quadraticParts(y.poly, side);
}
function pqd(x) {
  const a = asReal(x);
  if (a.rational || degree(simplify4(a).poly) !== 2)
    throw new RangeError("needs a quadratic irrational");
  const s = simplify4(a);
  const { p, q, d, r } = partsOf(s);
  let P = q > 0n ? p : -p;
  let Q = q > 0n ? r : -r;
  let D = q * q * d;
  if ((D - P * P) % Q !== 0n) {
    const k = abs3(Q);
    P *= k;
    D *= Q * Q;
    Q *= k;
  }
  return { P, Q, D };
}
function* quadTerms({ P, Q, D }) {
  const s = sqrtFloor(D);
  for (;; ) {
    const a = Q > 0n ? floorDiv(P + s, Q) : floorDiv(P + s + 1n, Q);
    yield { a, P, Q };
    P = a * Q - P;
    Q = (D - P * P) / Q;
  }
}
function periodicContinuedFraction2(x) {
  const seen = new Map;
  const terms = [];
  for (const { a, P, Q } of quadTerms(pqd(x))) {
    const key = `${P},${Q}`;
    if (seen.has(key)) {
      const k = seen.get(key);
      return { preperiod: terms.slice(0, k), period: terms.slice(k) };
    }
    seen.set(key, terms.length);
    terms.push(a);
  }
  return null;
}
function pell2(D) {
  D = BigInt(D);
  const s = sqrtFloor(D);
  if (D < 2n || s * s === D)
    throw new RangeError("pell needs a positive non-square D");
  const { preperiod, period } = periodicContinuedFraction2(fromQuadratic2(0n, 1n, D, 1n));
  const L = period.length;
  const terms = [...preperiod, ...period, ...period].slice(0, 2 * L);
  const c = convergents2(terms);
  const at = (k) => ({ x: c[k].numerator, y: c[k].denominator });
  if (L % 2 === 0)
    return { x: at(L - 1).x, y: at(L - 1).y, negative: null };
  return { ...at(2 * L - 1), negative: at(L - 1) };
}
function fundamentalUnit2(d) {
  d = BigInt(d);
  const [s] = squarefreeSplit(d);
  if (d < 2n || s !== 1n)
    throw new RangeError("fundamentalUnit needs a square-free d > 1");
  const K = NumberField2.quadratic(d);
  const one4 = d % 4n === 1n;
  const r = sqrtFloor(d);
  const omegaParts = one4 ? { p: 1n, r: 2n } : { p: 0n, r: 1n };
  const k = floorDiv(r - omegaParts.p, omegaParts.r);
  const theta = { P: omegaParts.p + k * omegaParts.r, Q: omegaParts.r, D: d };
  let { P, Q, D } = theta;
  if ((D - P * P) % Q !== 0n) {
    P *= Q;
    D *= Q * Q;
    Q *= Q;
  }
  const seen = new Set;
  let eps = K.one;
  const sq = Number(sqrtFloor(D / d));
  const m = BigInt(sq);
  for (const st of quadTerms({ P, Q, D })) {
    const key = `${st.P},${st.Q}`;
    if (seen.has(key))
      break;
    seen.add(key);
    eps = eps.mul(K.of([[st.P, st.Q], [m, st.Q]].map(([n, dd]) => reduce(n, dd))));
  }
  if (eps.toAlgebraic().toNumber() < 1)
    eps = eps.inv();
  return { unit: eps, norm: Number(eps.norm().numerator) };
}

// ../shelf/numtheory/index.js
var { isqrt: isqrt4, iroot: iroot3, gcd: gcd5, lcm: lcm4, egcd: egcd3 } = publicInt;

export { NumberTheoryError2, refuse4, big, rat, abs2, mod, gcd4, lcm3, fdiv, isqrt3, iroot2, isSquare, val, powmod, egcd2, inverse2, continuedFraction2, convergents2, fromContinuedFraction2, fromQuadratic2, periodicContinuedFraction2, pell2, fundamentalUnit2, isqrt4, iroot3, gcd5, lcm4, egcd3 };

//# debugId=8A8A25214EBF612064756E2164756E21
//# sourceMappingURL=chunk-c363d8dw.js.map
