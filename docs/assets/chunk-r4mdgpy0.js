import {
  __export,
  ROUNDING_MODES,
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";

// ../shelf/algebraic/src/poly.js
var exports_poly2 = {};
__export(exports_poly2, {
  AlgebraicReal: () => AlgebraicReal2,
  Rational: () => Rational,
  countRealRoots: () => countRealRoots2,
  countRootsBetween: () => countRootsBetween,
  degree: () => degree,
  derivative: () => derivative3,
  divide: () => divide,
  evalAt: () => evalAt,
  fromPairs: () => fromPairs,
  isolate: () => isolate2,
  polyGcd: () => polyGcd,
  primitive: () => primitive2,
  signAt: () => signAt,
  simplestBetween: () => simplestBetween4,
  squareFree: () => squareFree5,
  trim: () => trim2
});

// ../shelf/algebraic/src/interval.js
var exports_interval2 = {};
__export(exports_interval2, {
  Rational: () => Rational,
  iv: () => iv2,
  ivAdd: () => ivAdd,
  ivInside: () => ivInside,
  ivIntersect: () => ivIntersect,
  ivMid: () => ivMid,
  ivMul: () => ivMul,
  ivSub: () => ivSub,
  ivWidth: () => ivWidth,
  krawczyk: () => krawczyk,
  krawczykStep: () => krawczykStep,
  outward: () => outward,
  toCore: () => toCore
});

// ../shelf/algebraic/src/q.js
var abs3 = (a) => a < 0n ? -a : a;
function gcd7(a, b) {
  a = abs3(a);
  b = abs3(b);
  while (b)
    [a, b] = [b, a % b];
  return a;
}
var lcm5 = (a, b) => a === 0n || b === 0n ? 0n : abs3(a / gcd7(a, b) * b);
function reduce(n, d) {
  if (d === 0n)
    throw new RangeError("Denominator cannot be zero");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcd7(n, d);
  return g > 1n ? [n / g, d / g] : [n, d];
}
function toPair(x) {
  if (typeof x === "bigint")
    return [x, 1n];
  if (typeof x === "number") {
    if (!Number.isFinite(x))
      throw new RangeError(`Matrix entries must be finite, got ${x}`);
    if (Number.isInteger(x))
      return [BigInt(x), 1n];
    return fromDecimalString(String(x));
  }
  if (typeof x === "string") {
    const r = new Rational(x.trim());
    return [r.numerator, r.denominator];
  }
  if (Array.isArray(x) && x.length === 2 && typeof x[0] === "bigint")
    return reduce(x[0], x[1]);
  if (x && typeof x === "object") {
    if (typeof x.numerator === "bigint" && typeof x.denominator === "bigint")
      return reduce(x.numerator, x.denominator);
    if (typeof x.value === "bigint")
      return [x.value, 1n];
  }
  throw new TypeError(`Cannot read ${String(x)} as an exact rational`);
}
function fromDecimalString(s) {
  const m = /^(-?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);
  if (!m)
    throw new TypeError(`Cannot read ${s} as a decimal`);
  const [, sign, int, frac = "", exp = "0"] = m;
  let n = BigInt((int || "0") + frac);
  let e = Number(exp) - frac.length;
  let d = 1n;
  if (e >= 0)
    n *= 10n ** BigInt(e);
  else
    d = 10n ** BigInt(-e);
  return reduce(sign ? -n : n, d);
}
var toRational3 = ([n, d]) => new Rational(n, d);
function pairToNumber(n, d) {
  if (n === 0n)
    return 0;
  const safe = 2n ** 53n;
  if (abs3(n) < safe && d < safe)
    return Number(n) / Number(d);
  const shift = BigInt(bitLength2(abs3(n)) - bitLength2(d) - 64);
  const q = shift >= 0n ? n / (d << shift) : (n << -shift) / d;
  return Number(q) * 2 ** Number(shift);
}
function bitLength2(a) {
  return a === 0n ? 0 : a.toString(2).length;
}
var addQ = ([a, b], [c, d]) => reduce(a * d + c * b, b * d);
var subQ = ([a, b], [c, d]) => reduce(a * d - c * b, b * d);
var mulQ = ([a, b], [c, d]) => reduce(a * c, b * d);
var divQ = ([a, b], [c, d]) => reduce(a * d, b * c);
var pairToString = ([n, d]) => d === 1n ? `${n}` : `${n}/${d}`;
function sqrtFloor(n) {
  if (n < 2n)
    return n;
  let x = 1n << BigInt(Math.ceil(bitLength2(n) / 2));
  for (;; ) {
    const y = x + n / x >> 1n;
    if (y >= x)
      return x;
    x = y;
  }
}
function detInt(rows) {
  const n = rows.length;
  if (n === 0)
    return 1n;
  const A = rows.map((r) => [...r]);
  let sign = 1n;
  let prev = 1n;
  for (let k = 0;k < n - 1; k += 1) {
    if (A[k][k] === 0n) {
      const s = A.findIndex((r, i) => i > k && r[k] !== 0n);
      if (s < 0)
        return 0n;
      [A[k], A[s]] = [A[s], A[k]];
      sign = -sign;
    }
    for (let i = k + 1;i < n; i += 1) {
      for (let j = k + 1;j < n; j += 1)
        A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev;
      A[i][k] = 0n;
    }
    prev = A[k][k];
  }
  return sign * A[n - 1][n - 1];
}

// ../shelf/algebraic/src/poly.js
var degree = (p) => p.length - 1;
function trim2(p) {
  let n = p.length;
  while (n > 0 && p[n - 1] === 0n)
    n -= 1;
  return n === p.length ? p : p.slice(0, n);
}
function primitive2(p) {
  p = trim2(p);
  if (!p.length)
    return p;
  let g = 0n;
  for (const c of p)
    g = gcd7(g, c);
  const s = p[p.length - 1] < 0n ? -g : g;
  return s === 1n ? p : p.map((c) => c / s);
}
function fromPairs(coeffs) {
  let L = 1n;
  for (const [, d] of coeffs)
    L = lcm5(L, d);
  return primitive2(coeffs.map(([n, d]) => n * (L / d)));
}
var derivative3 = (p) => p.slice(1).map((c, i) => c * BigInt(i + 1));
function signAt(p, [n, d]) {
  let acc = 0n;
  let dp = 1n;
  for (let i = p.length - 1;i >= 0; i -= 1) {
    acc = acc * n + p[i] * dp;
    dp *= d;
  }
  return acc > 0n ? 1 : acc < 0n ? -1 : 0;
}
function homogeneous(p, [n, d]) {
  let acc = 0n;
  let dp = 1n;
  for (let i = p.length - 1;i >= 0; i -= 1) {
    acc = acc * n + p[i] * dp;
    dp *= d;
  }
  return acc;
}
var sqrtPow2 = (N) => 1n << BigInt(N.toString(2).length - 1 >> 1);
function evalAt(p, [n, d]) {
  let acc = 0n;
  let dp = 1n;
  for (let i = p.length - 1;i >= 0; i -= 1) {
    acc = acc * n + p[i] * dp;
    dp *= d;
  }
  return reduce(acc, d ** BigInt(Math.max(0, p.length - 1)));
}
function signedPrem(a, b) {
  a = [...a];
  const db = degree(b);
  const lb = b[db];
  let steps = 0;
  while (a.length - 1 >= db && a.length) {
    const da = a.length - 1;
    const la = a[da];
    for (let i = 0;i < a.length; i += 1)
      a[i] *= lb;
    for (let i = 0;i <= db; i += 1)
      a[da - db + i] -= la * b[i];
    a = trim2(a);
    steps += 1;
  }
  if (lb < 0n && steps % 2 === 1)
    a = a.map((c) => -c);
  return a;
}
function polyGcd(a, b) {
  a = primitive2(a);
  b = primitive2(b);
  while (b.length) {
    const r = signedPrem(a, b);
    a = b;
    b = primitive2(r);
  }
  return primitive2(a);
}
function divide(a, b) {
  a = [...a];
  const db = degree(b);
  const lb = b[db];
  const q = new Array(Math.max(0, a.length - db)).fill(0n);
  let scale = 1n;
  while (a.length - 1 >= db && a.length) {
    const da = a.length - 1;
    const la = a[da];
    for (let i = 0;i < a.length; i += 1)
      a[i] *= lb;
    for (let i = 0;i < q.length; i += 1)
      q[i] *= lb;
    scale *= lb;
    q[da - db] += la;
    for (let i = 0;i <= db; i += 1)
      a[da - db + i] -= la * b[i];
    a = trim2(a);
  }
  if (a.length)
    throw new Error("polynomial division is not exact");
  return primitive2(q);
}
function squareFree5(p) {
  p = primitive2(p);
  if (degree(p) < 1)
    return [];
  const out = [];
  const d = derivative3(p);
  let a = polyGcd(p, d);
  let b = divide(p, a);
  let k = 1;
  while (degree(b) > 0) {
    const y = polyGcd(b, a);
    const f = divide(b, y);
    if (degree(f) > 0)
      out.push({ factor: f, multiplicity: k });
    b = y;
    a = degree(y) > 0 ? divide(a, y) : a;
    k += 1;
  }
  return out;
}
function sturm(p) {
  const chain = [p, derivative3(p)];
  for (;; ) {
    const r = signedPrem(chain[chain.length - 2], chain[chain.length - 1]);
    if (!trim2(r).length)
      break;
    let g = 0n;
    for (const c of r)
      g = gcd7(g, c);
    chain.push(trim2(r).map((c) => -c / g));
  }
  return chain;
}
function variations(chain, x) {
  let v = 0;
  let last = 0;
  for (const q of chain) {
    const lead = q[q.length - 1] > 0n ? 1 : -1;
    const s = x === Infinity ? lead : x === -Infinity ? lead * (degree(q) % 2 ? -1 : 1) : signAt(q, x);
    if (s === 0)
      continue;
    if (last && s !== last)
      v += 1;
    last = s;
  }
  return v;
}
var half = ([a, b], [c, d]) => reduce(a * d + c * b, 2n * b * d);
function cauchyBound(p) {
  const lc = abs3(p[p.length - 1]);
  let m = 0n;
  for (let i = 0;i < p.length - 1; i += 1)
    if (abs3(p[i]) > m)
      m = abs3(p[i]);
  return [m / lc + 2n, 1n];
}
function countRealRoots2(p) {
  const chain = sturm(p);
  return variations(chain, -Infinity) - variations(chain, Infinity);
}
function isolate2(p) {
  if (degree(p) < 1)
    return [];
  if (degree(p) === 1)
    return [AlgebraicReal2.rational(reduce(-p[0], p[1]))];
  const chain = sturm(p);
  const B = cauchyBound(p);
  const out = [];
  const stack = [[[-B[0], 1n], B]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const n = variations(chain, a) - variations(chain, b);
    if (n === 0)
      continue;
    if (n === 1) {
      out.push(new AlgebraicReal2(p, a, b));
      continue;
    }
    const m = half(a, b);
    if (signAt(p, m) === 0) {
      out.push(AlgebraicReal2.rational(m));
      const eps = [b[0] * a[1] - a[0] * b[1], b[1] * a[1] * 1024n];
      const left = reduce(m[0] * eps[1] - eps[0] * m[1], m[1] * eps[1]);
      const right = reduce(m[0] * eps[1] + eps[0] * m[1], m[1] * eps[1]);
      let l = left;
      let r = right;
      while (variations(chain, l) - variations(chain, r) !== 1 || signAt(p, l) === 0 || signAt(p, r) === 0) {
        l = half(l, m);
        r = half(m, r);
      }
      stack.push([a, l], [r, b]);
    } else {
      stack.push([a, m], [m, b]);
    }
  }
  return out.sort((x, y) => cmp(x.lo, y.lo));
}
var cmp = ([a, b], [c, d]) => {
  const x = a * d - c * b;
  return x > 0n ? 1 : x < 0n ? -1 : 0;
};
function simplestBetween4(a, b) {
  const floorQ = ([n, d]) => n >= 0n ? n / d : -((-n + d - 1n) / d);
  const fl = floorQ(a);
  if (a[0] === fl * a[1])
    return [fl, 1n];
  if (cmp([fl + 1n, 1n], b) <= 0)
    return [fl + 1n, 1n];
  const inv = ([n, d]) => reduce(d, n);
  const sub = ([n, d]) => reduce(n - fl * d, d);
  const [p, q] = simplestBetween4(inv(sub(b)), inv(sub(a)));
  return reduce(fl * p + q, p);
}
var ROUND_MODES = new Set(ROUNDING_MODES);
var DIRECTED = new Set(["floor", "ceil", "toward-zero", "away-from-zero"]);

class AlgebraicReal2 {
  #rational = null;
  #checked = false;
  #N = 2n;
  constructor(poly, lo, hi) {
    this.poly = poly;
    this.lo = lo;
    this.hi = hi;
    this.sLo = poly ? signAt(poly, lo) : 0;
  }
  static rational(pair) {
    const r = new AlgebraicReal2([-pair[0], pair[1]], pair, pair);
    r.#rational = pair;
    r.#checked = true;
    return r;
  }
  refine(bits = 53) {
    if (this.#rational)
      return this;
    const target = [1n, 2n ** BigInt(bits)];
    const wide = () => cmp(reduce(this.hi[0] * this.lo[1] - this.lo[0] * this.hi[1], this.hi[1] * this.lo[1]), target) > 0;
    const exact = (m) => {
      this.#rational = m;
      this.#checked = true;
      this.lo = this.hi = m;
      return this;
    };
    let N = this.#N;
    while (wide()) {
      if (N > 2n) {
        const deg = BigInt(this.poly.length - 1);
        const fl = homogeneous(this.poly, this.lo) * this.hi[1] ** deg;
        const fh = homogeneous(this.poly, this.hi) * this.lo[1] ** deg;
        if (fh === 0n)
          return exact(this.hi);
        if (fl !== 0n && fl !== fh) {
          let k = N * fl / (fl - fh);
          if (k < 0n)
            k = 0n;
          if (k > N - 1n)
            k = N - 1n;
          const at = (j) => reduce(this.lo[0] * this.hi[1] * (N - j) + this.hi[0] * this.lo[1] * j, this.lo[1] * this.hi[1] * N);
          const a = k === 0n ? this.lo : at(k);
          const c = k === N - 1n ? this.hi : at(k + 1n);
          const sa = k === 0n ? this.sLo : signAt(this.poly, a);
          if (sa === 0)
            return exact(a);
          const sc = k === N - 1n ? -this.sLo : signAt(this.poly, c);
          if (sc === 0)
            return exact(c);
          if (sa === this.sLo && sc !== this.sLo) {
            this.lo = a;
            this.hi = c;
            if (N < 1n << 4096n)
              N *= N;
            continue;
          }
          if (sa !== this.sLo)
            this.hi = a;
          else
            this.lo = c;
          N = N > 4n ? sqrtPow2(N) : 2n;
          continue;
        }
      }
      const m = half(this.lo, this.hi);
      const sgn = signAt(this.poly, m);
      if (sgn === 0)
        return exact(m);
      if (sgn === this.sLo)
        this.lo = m;
      else
        this.hi = m;
      N = 4n;
    }
    this.#N = N;
    return this;
  }
  get rational() {
    if (!this.#checked) {
      this.#checked = true;
      const L = abs3(this.poly[this.poly.length - 1]);
      this.refine(2 * L.toString(2).length + 2);
      if (!this.#rational) {
        const s = simplestBetween4(this.lo, this.hi);
        if (s[1] <= L && signAt(this.poly, s) === 0) {
          this.#rational = s;
          this.lo = this.hi = s;
        }
      }
    }
    return this.#rational;
  }
  get isRational() {
    return this.rational !== null;
  }
  interval(bits = 53) {
    this.refine(bits);
    return [toRational3(this.lo), toRational3(this.hi)];
  }
  toRational() {
    const r = this.rational;
    return r && toRational3(r);
  }
  toNumber() {
    if (this.#rational)
      return pairToNumber(...this.#rational);
    this.refine(60);
    return pairToNumber(...half(this.lo, this.hi));
  }
  roundTo(k = 0, mode = "half-up") {
    if (!Number.isSafeInteger(k) || k < 0)
      throw new RangeError("roundTo needs a whole number of places, 0 or more");
    if (!ROUND_MODES.has(mode))
      throw new TypeError(`unknown rounding mode ${mode}: use ${[...ROUND_MODES].join(", ")}`);
    const r = this.toRational();
    if (r)
      return r.roundTo(k, mode);
    const scale = 10n ** BigInt(k);
    const directed = DIRECTED.has(mode);
    const shifted = ([n, d]) => directed ? [n * scale, d] : [2n * n * scale - d, 2n * d];
    const floorQ = ([n, d]) => n >= 0n ? n / d : -((-n + d - 1n) / d);
    for (let bits = Math.ceil(k * 3.33) + 8;; bits *= 2) {
      this.refine(bits);
      const [ln, ld] = shifted(this.lo);
      const [hn, hd] = shifted(this.hi);
      if ((floorQ([ln, ld]) + 1n) * hd >= hn)
        return toRational3(half(this.lo, this.hi)).roundTo(k, mode);
    }
  }
  toFixed(k = 0, mode = "half-up") {
    const q = this.roundTo(k, mode);
    const neg = q.numerator < 0n;
    const digits = ((neg ? -q.numerator : q.numerator) * 10n ** BigInt(k) / q.denominator).toString().padStart(k + 1, "0");
    const text = k ? `${digits.slice(0, -k)}.${digits.slice(-k)}` : digits;
    return neg ? `-${text}` : text;
  }
  toString(digits = 12) {
    if (this.isRational)
      return toRational3(this.#rational).toString();
    const bits = Math.ceil(digits * 3.33) + 4;
    const [lo] = this.interval(bits);
    return lo.toDecimal ? `${lo.toDecimal(digits)}…` : `${this.toNumber()}`;
  }
}
function countRootsBetween(p, a, b) {
  const chain = sturm(p);
  return variations(chain, a) - variations(chain, b);
}
// ../shelf/algebraic/src/radical.js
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
var SQRT = "√";
var radical = (d) => `${SQRT}${d}`;
function formatReal({ p, q, d, r }) {
  if (q === 0n || d === 0n)
    return fmtQ(reduce(p, r));
  if (d === 1n)
    return fmtQ(reduce(p + q, r));
  const qs = abs3(q) === 1n ? radical(d) : `${abs3(q)}${radical(d)}`;
  if (p === 0n)
    return `${q < 0n ? "−" : ""}${qs}${r === 1n ? "" : `/${r}`}`;
  const body = `${fmtInt(p)} ${q < 0n ? "−" : "+"} ${qs}`;
  return r === 1n ? body : `(${body})/${r}`;
}
function formatComplex({ p, q, d, r }) {
  const reS = p === 0n ? "" : fmtQ(reduce(p, r));
  const imAbs = formatReal({ p: 0n, q: q < 0n ? -q : q, d: -d, r });
  return joinParts(reS, q < 0n, imAbs);
}
function imaginary(c) {
  if (c === "1")
    return "i";
  const m = /^\d*√/.exec(c);
  if (m)
    return `${c.slice(0, m[0].length - 1)}i${c.slice(m[0].length - 1)}`;
  if (c.startsWith("("))
    return `i${c}`;
  if (c.includes(" "))
    return `i(${c})`;
  if (c.startsWith("1/"))
    return `i${c.slice(1)}`;
  const k = c.search(/[√/]/);
  return k < 0 ? `${c}i` : `${c.slice(0, k)}i${c.slice(k)}`;
}
function joinParts(reS, negIm, imAbs) {
  const imS = imaginary(imAbs);
  return reS ? `${reS} ${negIm ? "−" : "+"} ${imS}` : `${negIm ? "−" : ""}${imS}`;
}
var fmtInt = (n) => n < 0n ? `−${-n}` : `${n}`;
var fmtQ = ([n, d]) => (n < 0n ? "−" : "") + pairToString([abs3(n), d]);
function certifiedDecimal(get, refine, digits = 12) {
  refine(24);
  let [lo, hi] = get();
  const mag = Math.abs((pairToNumber(...lo) + pairToNumber(...hi)) / 2);
  const lead = mag > 0 ? Math.floor(Math.log10(mag)) : 0;
  const frac = Math.min(Math.max(0, digits - 1 - lead), digits + 6);
  const bits = Math.ceil((frac + 2) * 3.33) + 2;
  refine(bits);
  [lo, hi] = get();
  const s = 10n ** BigInt(frac);
  const num = (lo[0] * hi[1] + hi[0] * lo[1]) * s;
  const den = 2n * lo[1] * hi[1];
  let k = num >= 0n ? (2n * num + den) / (2n * den) : -((-2n * num + den) / (2n * den));
  const neg = k < 0n;
  if (neg)
    k = -k;
  let str = k.toString().padStart(frac + 1, "0");
  if (frac)
    str = `${str.slice(0, -frac)}.${str.slice(-frac)}`;
  return `${neg && /[1-9]/.test(str) ? "−" : ""}${str}`;
}
function nestedRadical({ p, q, d, r }, negative = false) {
  const rr = r / (gcd7(gcd7(p, q), r) || 1n);
  const [s0, t0] = squarefreeSplit(rr);
  const C = s0 * t0;
  let A = C * C * p / r;
  let B = C * C * q / r;
  const [k] = squarefreeSplit(gcd7(A, B) || 1n);
  A /= k * k;
  B /= k * k;
  const N = A * A - B * B * d;
  if (d > 0n && N >= 0n) {
    const c = sqrtFloor(N);
    if (c * c === N) {
      const [s1, t1] = squarefreeSplit(2n * (A + c));
      const [s2, t2] = squarefreeSplit(2n * (A - c));
      let terms = [[k * s1, t1], [(B < 0n ? -1n : 1n) * k * s2, t2]].filter(([a, t]) => a !== 0n && t !== 0n);
      if (terms.length === 2 && terms[0][1] === terms[1][1])
        terms = [[terms[0][0] + terms[1][0], terms[0][1]]];
      if (negative)
        terms = terms.map(([a, t]) => [-a, t]);
      let den = 2n * C;
      const g = terms.reduce((acc, [a]) => gcd7(acc, a), den) || 1n;
      terms = terms.map(([a, t]) => [a / g, t]);
      den /= g;
      const rad = ([a, t], first) => {
        const mag = a < 0n ? -a : a;
        const body = t === 1n ? `${mag}` : `${mag === 1n ? "" : mag}√${t}`;
        return first ? `${a < 0n ? "−" : ""}${body}` : ` ${a < 0n ? "−" : "+"} ${body}`;
      };
      const num = terms.map((tm, i) => rad(tm, i === 0)).join("");
      if (den === 1n)
        return num;
      return terms.length > 1 ? `(${num})/${den}` : `${num}/${den}`;
    }
  }
  const [kk, CC] = (() => {
    const g = gcd7(k, C) || 1n;
    return [k / g, C / g];
  })();
  const inner = formatReal({ p: A, q: B, d, r: 1n });
  return `${negative ? "−" : ""}${kk === 1n ? "" : kk}√(${inner})${CC === 1n ? "" : `/${CC}`}`;
}
var ROOT = { 3: "∛", 4: "∜" };
var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
var rootSign = (n) => ROOT[n] ?? `${[...String(n)].map((c) => SUP[c]).join("")}√`;
function pureRootParts(poly) {
  const n = poly.length - 1;
  if (n < 3)
    return null;
  const add = ([a, b], [c, d]) => reduce(a * d + c * b, b * d);
  const mul = ([a, b], [c, d]) => reduce(a * c, b * d);
  const p = reduce(-poly[n - 1], BigInt(n) * poly[n]);
  const g = poly.map((c) => [c, 1n]);
  for (let i = 0;i < n; i += 1)
    for (let j = n - 1;j >= i; j -= 1)
      g[j] = add(g[j], mul(g[j + 1], p));
  for (let i = 1;i < n; i += 1)
    if (g[i][0] !== 0n)
      return null;
  let [N, D] = reduce(-g[0][0] * g[n][1], g[0][1] * g[n][0]);
  if (D < 0n)
    [N, D] = [-N, -D];
  if (N === 0n || n % 2 === 0 && N < 0n)
    return null;
  const negative = N < 0n;
  let m = abs3(N) * D ** BigInt(n - 1);
  let k = 1n;
  for (let q = 2n;q <= 1000n && q ** BigInt(n) <= m; q += 1n) {
    const qn = q ** BigInt(n);
    while (m % qn === 0n) {
      m /= qn;
      k *= q;
    }
  }
  const [num, den] = reduce(k, D);
  return { p, k: num, den, m, n, negative };
}
function formatPureRoot({ p, k, den, m, n, negative }, side) {
  const minus = n % 2 ? negative : side < 0;
  const body = `${k === 1n ? "" : k}${rootSign(n)}${m}${den === 1n ? "" : `/${den}`}`;
  if (p[0] === 0n)
    return `${minus ? "−" : ""}${body}`;
  return `${fmtQ(p)} ${minus ? "−" : "+"} ${body}`;
}

// ../shelf/algebraic/src/interval.js
function inverseFloat(flat, n) {
  const a = Array.from({ length: n }, (_, i) => [...Array.from(flat.slice(i * n, i * n + n)), ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)]);
  for (let c = 0;c < n; c += 1) {
    let best = c;
    for (let i = c + 1;i < n; i += 1)
      if (Math.abs(a[i][c]) > Math.abs(a[best][c]))
        best = i;
    if (a[best][c] === 0)
      return { value: null };
    [a[c], a[best]] = [a[best], a[c]];
    const piv = a[c][c];
    a[c] = a[c].map((x) => x / piv);
    for (let i = 0;i < n; i += 1)
      if (i !== c && a[i][c] !== 0) {
        const f = a[i][c];
        a[i] = a[i].map((x, j) => x - f * a[c][j]);
      }
  }
  return { value: a.map((r) => r.slice(n)) };
}
var lt = ([a, b], [c, d]) => a * d < c * b;
var le = ([a, b], [c, d]) => a * d <= c * b;
var min = (x, y) => lt(x, y) ? x : y;
var max = (x, y) => lt(x, y) ? y : x;
function iv2(x) {
  if (x && typeof x === "object" && x.low && x.high)
    return [toPair(x.low), toPair(x.high)];
  if (Array.isArray(x) && x.length === 2 && typeof x[0] !== "bigint")
    return [toPair(x[0]), toPair(x[1])];
  const p = toPair(x);
  return [p, p];
}
var toCore = ([lo, hi]) => new RationalInterval(toRational3(lo), toRational3(hi));
var ivAdd = ([a, b], [c, d]) => [addQ(a, c), addQ(b, d)];
var ivSub = ([a, b], [c, d]) => [subQ(a, d), subQ(b, c)];
function ivMul([a, b], [c, d]) {
  const p = [mulQ(a, c), mulQ(a, d), mulQ(b, c), mulQ(b, d)];
  return [p.reduce(min), p.reduce(max)];
}
var ivMid = ([a, b]) => reduce(a[0] * b[1] + b[0] * a[1], 2n * a[1] * b[1]);
var ivWidth = ([a, b]) => subQ(b, a);
var ivInside = ([a, b], [c, d]) => lt(c, a) && lt(b, d);
var ivIntersect = ([a, b], [c, d]) => {
  const lo = max(a, c);
  const hi = min(b, d);
  return le(lo, hi) ? [lo, hi] : null;
};
function outward([lo, hi], bits) {
  const s = 2n ** BigInt(bits);
  const fl = (n, d) => n >= 0n ? n / d : -((-n + d - 1n) / d);
  const l = fl(lo[0] * s, lo[1]);
  const h = -fl(-hi[0] * s, hi[1]);
  return [reduce(l, s), reduce(h, s)];
}
function roundPair(p, bits) {
  return outward([p, p], bits)[0];
}
function krawczykStep(f, jacobian, X, bits = 64) {
  const n = X.length;
  const m = X.map((x) => {
    const r = roundPair(ivMid(x), bits);
    return r[0] * x[0][1] < x[0][0] * r[1] ? x[0] : r;
  });
  const J = jacobian(X.map(toCore)).map((row) => row.map(iv2));
  const Jmid = new Float64Array(n * n);
  J.forEach((row, i) => row.forEach((x, j) => Jmid[i * n + j] = pairToNumber(...ivMid(x))));
  const inv = inverseFloat(Jmid, n).value;
  if (!inv)
    return { status: "unknown", box: X };
  const Y = inv.map((row) => row.map((y) => toPair(y)));
  const fm = f(m.map(toRational3)).map(iv2);
  const K = [];
  for (let i = 0;i < n; i += 1) {
    let k = [m[i], m[i]];
    for (let j = 0;j < n; j += 1)
      k = ivSub(k, ivMul([Y[i][j], Y[i][j]], fm[j]));
    for (let j = 0;j < n; j += 1) {
      let c = i === j ? [[1n, 1n], [1n, 1n]] : [[0n, 1n], [0n, 1n]];
      for (let t = 0;t < n; t += 1)
        c = ivSub(c, ivMul([Y[i][t], Y[i][t]], J[t][j]));
      k = ivAdd(k, ivMul(c, ivSub(X[j], [m[j], m[j]])));
    }
    K.push(outward(k, bits));
  }
  if (K.every((k, i) => ivInside(k, X[i])))
    return { status: "unique", box: K };
  const cut = K.map((k, i) => ivIntersect(k, X[i]));
  if (cut.some((c) => c === null))
    return { status: "none", box: null };
  return { status: "unknown", box: cut };
}
var widthBits = (box) => Math.min(...box.map((x) => -Math.log2(pairToNumber(...ivWidth(x)) || 2 ** -1e4)));
function* krawczyk(f, jacobian, X, { bits = 53, maxSteps = 200 } = {}) {
  let status = "unknown";
  let box = X;
  for (let step = 0;step < maxSteps; step += 1) {
    const r = krawczykStep(f, jacobian, box, bits + 16);
    if (r.status === "none")
      return { status: "none", box: null };
    if (r.status === "unique")
      status = "unique";
    const before = widthBits(box);
    box = status === "unique" ? r.box.map((k, i) => ivIntersect(k, box[i]) ?? k) : r.box;
    yield { step: "krawczyk", done: step + 1, of: maxSteps };
    if (status === "unique" && widthBits(box) >= bits)
      break;
    if (status !== "unique" && widthBits(box) <= before + 0.000000001)
      break;
    if (status === "unique" && widthBits(box) <= before + 0.000000001)
      break;
  }
  return { status, box };
}

// ../shelf/algebraic/src/complex.js
function floatRoots(p) {
  const n = degree(p);
  if (n < 1)
    return [];
  const lc = Number(p[n]);
  const c = p.map((x) => Number(x) / lc);
  let R = 1;
  for (let i = 0;i < n; i += 1)
    R = Math.max(R, 1 + Math.abs(c[i]));
  let z = Array.from({ length: n }, (_, k) => ({ re: R * 0.9 * Math.cos(0.4 + 2 * Math.PI * k / n), im: R * 0.9 * Math.sin(0.4 + 2 * Math.PI * k / n) }));
  const evalAt = (w) => {
    let re = 1;
    let im = 0;
    for (let i = n - 1;i >= 0; i -= 1) {
      [re, im] = [re * w.re - im * w.im + c[i], re * w.im + im * w.re];
    }
    return { re, im };
  };
  for (let it = 0;it < 2000; it += 1) {
    let move = 0;
    const next = z.map((zi, i) => {
      let dr = 1;
      let di = 0;
      z.forEach((zj, j) => {
        if (i === j)
          return;
        const ar = zi.re - zj.re;
        const ai = zi.im - zj.im;
        [dr, di] = [dr * ar - di * ai, dr * ai + di * ar];
      });
      const v = evalAt(zi);
      const den = dr * dr + di * di || 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001;
      const qr = (v.re * dr + v.im * di) / den;
      const qi = (v.im * dr - v.re * di) / den;
      move = Math.max(move, Math.hypot(qr, qi) / Math.max(1, Math.hypot(zi.re, zi.im)));
      return { re: zi.re - qr, im: zi.im - qi };
    });
    z = next;
    if (move < 0.000000000000001)
      break;
  }
  return z;
}
function hornerPoint(p, [a, b]) {
  let re = [0n, 1n];
  let im = [0n, 1n];
  for (let i = p.length - 1;i >= 0; i -= 1) {
    [re, im] = [addQ(subQ(mulQ(re, a), mulQ(im, b)), [p[i], 1n]), addQ(mulQ(re, b), mulQ(im, a))];
  }
  return [re, im];
}
function hornerBox(p, [X, Y]) {
  let re = [[0n, 1n], [0n, 1n]];
  let im = [[0n, 1n], [0n, 1n]];
  for (let i = p.length - 1;i >= 0; i -= 1) {
    const c = [[p[i], 1n], [p[i], 1n]];
    [re, im] = [ivAdd(ivSub(ivMul(re, X), ivMul(im, Y)), c), ivAdd(ivMul(re, Y), ivMul(im, X))];
  }
  return [re, im];
}

class ComplexAlgebraic2 {
  constructor(poly, re, im) {
    this.poly = poly;
    this.re = re;
    this.im = im;
  }
  conjugate() {
    const [a, b] = this.im;
    return new ComplexAlgebraic2(this.poly, this.re, [[-b[0], b[1]], [-a[0], a[1]]]);
  }
  refine(bits = 53) {
    const wide = (x) => pairToNumber(...ivWidth(x)) > 2 ** -bits;
    if (!wide(this.re) && !wide(this.im))
      return this;
    const { f, J } = systemFor(this.poly);
    const it = krawczyk(f, J, [this.re, this.im], { bits });
    let r;
    while (!(r = it.next()).done)
      ;
    if (r.value.status === "unique")
      [this.re, this.im] = r.value.box;
    return this;
  }
  box(bits = 53) {
    this.refine(bits);
    return { re: this.re.map(toRational3), im: this.im.map(toRational3) };
  }
  toNumbers() {
    this.refine(60);
    const mid = ([a, b]) => (pairToNumber(...a) + pairToNumber(...b)) / 2;
    return { re: mid(this.re), im: mid(this.im) };
  }
  toString(digits = 10) {
    if (degree(this.poly) === 2)
      return formatComplex(quadraticParts(this.poly, this.#imSign() * (this.poly[2] > 0n ? 1 : -1)));
    return this.toDecimal(digits);
  }
  toDecimal(digits = 10) {
    const reS = certifiedDecimal(() => this.re, (b) => this.refine(b), digits);
    const imS = certifiedDecimal(() => this.im, (b) => this.refine(b), digits);
    const neg = imS.startsWith("−");
    return `${reS} ${neg ? "−" : "+"} ${neg ? imS.slice(1) : imS}i…`;
  }
  #imSign() {
    for (let bits = 8;bits <= 8192; bits *= 2) {
      if (this.im[0][0] > 0n)
        return 1;
      if (this.im[1][0] < 0n)
        return -1;
      this.refine(bits);
    }
    throw new Error("could not settle the sign of the imaginary part");
  }
  get imSign() {
    return this.#imSign();
  }
}
function systemFor(p) {
  const dp = derivative3(p);
  const f = ([x, y]) => {
    const [re, im] = hornerPoint(p, [toPair(x), toPair(y)]);
    return [re, im];
  };
  const J = ([X, Y]) => {
    const [a, b] = hornerBox(dp, [iv2(X), iv2(Y)]);
    const negB = [[-b[1][0], b[1][1]], [-b[0][0], b[0][1]]];
    return [[a, negB], [b, a]].map((row) => row.map(toCore));
  };
  return { f, J };
}
var disjoint = (u, v) => {
  const lt = ([a, b], [c, d]) => a * d < c * b;
  const apart = (x, y) => lt(x[1], y[0]) || lt(y[1], x[0]);
  return apart(u.re, v.re) || apart(u.im, v.im);
};
function certifyComplexRoots2(p, count) {
  if (count === 0)
    return [];
  const approx = floatRoots(p).filter((z) => z.im > 0.000000001 * Math.max(1, Math.abs(z.re))).sort((a, b) => a.re - b.re || a.im - b.im);
  if (approx.length * 2 !== count)
    return null;
  const { f, J } = systemFor(p);
  const out = [];
  for (const z of approx) {
    let radius = 0.0000000001 * Math.max(1, Math.hypot(z.re, z.im));
    let found = null;
    for (let attempt = 0;attempt < 10 && !found; attempt += 1) {
      const r = toPair(radius);
      const c = [toPair(z.re), toPair(z.im)];
      const X = c.map((m) => [subQ(m, r), addQ(m, r)]);
      const it = krawczyk(f, J, X, { bits: 40 });
      let res;
      while (!(res = it.next()).done)
        ;
      if (res.value.status === "unique")
        found = res.value.box;
      radius *= 10;
    }
    if (!found)
      return null;
    const root = new ComplexAlgebraic2(p, found[0], found[1]);
    if (out.some((o) => !disjoint(o, root)))
      return null;
    out.push(root);
  }
  return out.flatMap((r) => [r, r.conjugate()]);
}
// ../shelf/algebraic/src/factor.js
var md = (x, m) => (x % m + m) % m;
var trimP = (a) => {
  let n = a.length;
  while (n > 0 && a[n - 1] === 0n)
    n -= 1;
  return n === a.length ? a : a.slice(0, n);
};
var modP = (a, m) => trimP(a.map((c) => md(c, m)));
function invMod(a, m) {
  let [r0, r1, s0, s1] = [m, md(a, m), 0n, 1n];
  while (r1) {
    const q = r0 / r1;
    [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
  }
  if (r0 !== 1n)
    throw new Error("not invertible");
  return md(s0, m);
}
function addM(a, b, m) {
  const out = Array(Math.max(a.length, b.length)).fill(0n);
  a.forEach((c, i) => {
    out[i] += c;
  });
  b.forEach((c, i) => {
    out[i] += c;
  });
  return modP(out, m);
}
function subM(a, b, m) {
  const out = Array(Math.max(a.length, b.length)).fill(0n);
  a.forEach((c, i) => {
    out[i] += c;
  });
  b.forEach((c, i) => {
    out[i] -= c;
  });
  return modP(out, m);
}
function mulM(a, b, m) {
  if (!a.length || !b.length)
    return [];
  const out = Array(a.length + b.length - 1).fill(0n);
  for (let i = 0;i < a.length; i += 1) {
    if (a[i] === 0n)
      continue;
    for (let j = 0;j < b.length; j += 1)
      out[i + j] += a[i] * b[j];
  }
  return modP(out, m);
}
var scaleM = (a, k, m) => modP(a.map((c) => c * k), m);
function divmodM(a, b, m) {
  a = modP(a, m);
  b = modP(b, m);
  const db = b.length - 1;
  if (db < 0)
    throw new Error("division by zero polynomial");
  const il = invMod(b[db], m);
  const r = [...a];
  const q = Array(Math.max(0, a.length - db)).fill(0n);
  for (let k = r.length - 1 - db;k >= 0; k -= 1) {
    const c = md(r[k + db] * il, m);
    q[k] = c;
    if (c === 0n)
      continue;
    for (let i = 0;i <= db; i += 1)
      r[k + i] = md(r[k + i] - c * b[i], m);
  }
  return [trimP(q), trimP(r.slice(0, db))];
}
var remM = (a, b, m) => divmodM(a, b, m)[1];
var monicM = (a, m) => a.length ? scaleM(a, invMod(a[a.length - 1], m), m) : a;
function gcdM(a, b, p) {
  a = modP(a, p);
  b = modP(b, p);
  while (b.length)
    [a, b] = [b, remM(a, b, p)];
  return monicM(a, p);
}
function bezoutM(a, b, p) {
  let [r0, r1] = [modP(a, p), modP(b, p)];
  let [s0, s1] = [[1n], []];
  let [t0, t1] = [[], [1n]];
  while (r1.length) {
    const [q, r] = divmodM(r0, r1, p);
    [r0, r1] = [r1, r];
    [s0, s1] = [s1, subM(s0, mulM(q, s1, p), p)];
    [t0, t1] = [t1, subM(t0, mulM(q, t1, p), p)];
  }
  const k = invMod(r0[0], p);
  return [scaleM(s0, k, p), scaleM(t0, k, p)];
}
function powModPoly(base, e, f, p) {
  let out = [1n];
  let b = remM(base, f, p);
  while (e > 0n) {
    if (e & 1n)
      out = remM(mulM(out, b, p), f, p);
    e >>= 1n;
    if (e)
      b = remM(mulM(b, b, p), f, p);
  }
  return out;
}
var seed = 12345n;
var rnd = (p) => {
  seed = (seed * 6364136223846793005n + 1442695040888963407n) % 18446744073709551616n;
  return (seed >> 32n) % p;
};
function distinctDegree(f, p) {
  const out = [];
  let h = [0n, 1n];
  let i = 0;
  while (f.length - 1 >= 2 * (i + 1)) {
    i += 1;
    h = powModPoly(h, p, f, p);
    const g = gcdM(subM(h, [0n, 1n], p), f, p);
    if (g.length > 1) {
      out.push([g, i]);
      f = divmodM(f, g, p)[0];
      h = remM(h, f, p);
    }
  }
  if (f.length > 1)
    out.push([monicM(f, p), f.length - 1]);
  return out;
}
function equalDegree(f, d, p) {
  const n = f.length - 1;
  if (n === d)
    return [f];
  const e = (p ** BigInt(d) - 1n) / 2n;
  for (;; ) {
    const a = trimP(Array.from({ length: n }, () => rnd(p)));
    if (a.length < 2)
      continue;
    let b;
    if (p === 2n) {
      let t = remM(a, f, p);
      b = t;
      for (let j = 1;j < d; j += 1) {
        t = remM(mulM(t, t, p), f, p);
        b = addM(b, t, p);
      }
    } else
      b = subM(powModPoly(a, e, f, p), [1n], p);
    const g = gcdM(b, f, p);
    if (g.length > 1 && g.length < f.length) {
      return [...equalDegree(g, d, p), ...equalDegree(divmodM(f, g, p)[0], d, p)];
    }
  }
}
function factorModP2(f, p) {
  p = BigInt(p);
  f = monicM(modP(f.map(BigInt), p), p);
  if (f.length < 2)
    return [];
  const df = modP(derivative3(f), p);
  if (!df.length || gcdM(f, df, p).length > 1)
    throw new RangeError(`not square-free mod ${p}`);
  return distinctDegree(f, p).flatMap(([g, d]) => equalDegree(g, d, p));
}
function henselPair(F, g, h, p, k) {
  const [s, t] = bezoutM(g, h, p);
  let m = p;
  for (let j = 1;j < k; j += 1) {
    const M = m * p;
    const e = subM(F, mulM(g, h, M), M).map((c) => md(c / m, p));
    const sigma = remM(mulM(e, s, p), h, p);
    const tau = divmodM(subM(e, mulM(sigma, g, p), p), h, p)[0];
    g = addM(g, scaleM(tau, m, M), M);
    h = addM(h, scaleM(sigma, m, M), M);
    m = M;
  }
  return [g, h];
}
function henselLift(F, factors, p, k) {
  if (factors.length === 1)
    return [modP(F, p ** BigInt(k))];
  const mid = factors.length >> 1;
  const left = factors.slice(0, mid);
  const right = factors.slice(mid);
  const g0 = left.reduce((a, b) => mulM(a, b, p), [1n]);
  const h0 = right.reduce((a, b) => mulM(a, b, p), [1n]);
  const [g, h] = henselPair(F, g0, h0, p, k);
  return [...henselLift(g, left, p, k), ...henselLift(h, right, p, k)];
}
function divideExact(a, b) {
  const db = b.length - 1;
  const r = [...a];
  const q = Array(Math.max(0, a.length - db)).fill(0n);
  for (let k = r.length - 1 - db;k >= 0; k -= 1) {
    if (r[k + db] % b[db] !== 0n)
      return null;
    const c = r[k + db] / b[db];
    q[k] = c;
    for (let i = 0;i <= db; i += 1)
      r[k + i] -= c * b[i];
  }
  return r.slice(0, db).every((c) => c === 0n) ? trimP(q) : null;
}
var symmetric = (a, m) => a.map((c) => c > m / 2n ? c - m : c);
function* subsets(n, k, start = 0) {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = start;i <= n - k; i += 1)
    for (const rest of subsets(n, k - 1, i + 1))
      yield [i, ...rest];
}
var SMALL_PRIMES = [3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n, 59n, 61n, 67n, 71n, 73n, 79n, 83n, 89n, 97n, 101n, 103n, 107n, 109n, 113n];
function factorSquareFree(f) {
  const n = f.length - 1;
  if (n <= 1)
    return [f];
  if (f[0] === 0n)
    return [[0n, 1n], ...factorSquareFree(f.slice(1))];
  let best = null;
  let tried = 0;
  for (const p of SMALL_PRIMES) {
    if (f[n] % p === 0n)
      continue;
    const fp = modP(f, p);
    if (gcdM(fp, modP(derivative3(f), p), p).length > 1)
      continue;
    const fac = factorModP2(fp, p);
    if (!best || fac.length < best.fac.length)
      best = { p, fac };
    if (fac.length === 1 || ++tried >= 5)
      break;
  }
  if (!best)
    throw new Error("factor: no suitable prime");
  if (best.fac.length === 1)
    return [f];
  const { p } = best;
  const norm2 = sqrtFloor(f.reduce((s, c) => s + c * c, 0n)) + 1n;
  const B = 2n ** BigInt(n) * norm2 * abs3(f[n]);
  let k = 1;
  let M = p;
  while (M <= 2n * B) {
    M *= p;
    k += 1;
  }
  const lc = f[n];
  const F = scaleM(f, invMod(lc, M), M);
  let lifted = henselLift(F, best.fac, p, k);
  const out = [];
  let g = f;
  let size = 1;
  while (2 * size <= lifted.length) {
    let found = false;
    for (const S of subsets(lifted.length, size)) {
      const lcg = g[g.length - 1];
      const prod = S.reduce((a, i) => mulM(a, lifted[i], M), [md(lcg, M)]);
      const cand = primitive2(symmetric(prod, M));
      const q = divideExact(g, cand);
      if (!q)
        continue;
      out.push(cand);
      g = q;
      lifted = lifted.filter((_, i) => !S.includes(i));
      found = true;
      break;
    }
    if (!found)
      size += 1;
  }
  if (g.length > 1)
    out.push(primitive2(g));
  return out;
}
function factor3(p) {
  p = trimP(p.map(BigInt));
  if (!p.length)
    return { content: 0n, factors: [] };
  let content = p.reduce((g, c) => gcd7(g, c), 0n);
  if (p[p.length - 1] < 0n)
    content = -content;
  if (degree(p) < 1)
    return { content: p[0], factors: [] };
  const factors = [];
  for (const { factor: s, multiplicity } of squareFree5(p)) {
    for (const g of factorSquareFree(primitive2(s)))
      factors.push({ factor: g, multiplicity });
  }
  factors.sort((a, b) => a.factor.length - b.factor.length || (a.factor.join() < b.factor.join() ? -1 : 1));
  return { content, factors };
}
var isIrreducible3 = (p) => {
  const { factors } = factor3(p);
  return factors.length === 1 && factors[0].multiplicity === 1;
};

// ../shelf/algebraic/src/arith.js
var MAX_DEGREE2 = 64;
var isReal2 = (a) => a instanceof AlgebraicReal2;
var isComplex2 = (a) => a instanceof ComplexAlgebraic2;
var cmp2 = ([a, b], [c, d]) => {
  const x = a * d - c * b;
  return x > 0n ? 1 : x < 0n ? -1 : 0;
};
var Q = (n, d = 1n) => reduce(BigInt(n), BigInt(d));
var ZERO = [0n, 1n];
function fromRational3(x) {
  const [n, d] = Array.isArray(x) ? x : toPair(x);
  return AlgebraicReal2.rational(reduce(BigInt(n), BigInt(d)));
}
var num3 = (a) => isReal2(a) || isComplex2(a) ? a : fromRational3(a);
var rationalOf2 = (a) => isReal2(a) ? a.rational : null;
function trimInt(p) {
  p = p.map(BigInt);
  while (p.length > 1 && p[p.length - 1] === 0n)
    p.pop();
  return p;
}
function rootsOfIrreducible(f) {
  const real = isolate2(f);
  const nComplex = degree(f) - real.length;
  if (nComplex === 0)
    return real;
  const complex = certifyComplexRoots2(f, nComplex);
  if (!complex)
    throw new Error(`could not certify the complex roots of a degree ${degree(f)} polynomial`);
  return [...real, ...complex];
}
function roots3(coeffs, { complex = false } = {}) {
  const pairs = coeffs.map((c) => Array.isArray(c) ? c : toPair(c));
  let L = 1n;
  const g = (x, y) => y ? g(y, x % y) : x;
  for (const [, d] of pairs)
    L = L * d / g(L, d);
  const ints = trimInt(pairs.map(([n, d]) => n * (L / d)));
  if (ints.length < 2)
    return [];
  const out = [];
  for (const { factor: f, multiplicity } of factor3(ints).factors) {
    const rs = complex ? rootsOfIrreducible(f) : isolate2(f);
    for (const value of rs)
      out.push({ value, multiplicity });
  }
  const apart = (a, b) => {
    for (let bits = 8;; bits *= 2) {
      const { re: A } = box(a, bits);
      const { re: B } = box(b, bits);
      if (cmp2(A[1], B[0]) < 0)
        return -1;
      if (cmp2(B[1], A[0]) < 0)
        return 1;
    }
  };
  const real = out.filter((r) => isReal2(r.value)).sort((x, y) => apart(x.value, y.value));
  return [...real, ...out.filter((r) => !isReal2(r.value))];
}
var realRoots2 = (coeffs) => roots3(coeffs);
function minimalPolynomial2(a) {
  a = num3(a);
  const r = a.rational;
  if (r)
    return primitive2([-r[0], r[1]]);
  const { factors } = factor3(a.poly);
  if (factors.length === 1)
    return factors[0].factor;
  return pick(a.poly, (bits) => box(a, bits)).poly;
}
function simplify4(a) {
  a = num3(a);
  if (a.rational)
    return a;
  const { factors } = factor3(a.poly);
  if (factors.length === 1)
    return a;
  return pick(a.poly, (bits) => box(a, bits));
}
function box(a, bits) {
  if (isReal2(a)) {
    const r = a.rational;
    if (r)
      return { re: [r, r], im: [ZERO, ZERO] };
    a.refine(bits);
    return { re: [a.lo, a.hi], im: [ZERO, ZERO] };
  }
  a.refine(bits);
  return { re: a.re, im: a.im };
}
var meets = ([a, b], [c, d]) => cmp2(b, c) >= 0 && cmp2(d, a) >= 0;
var overlaps = (u, v) => meets(u.re, v.re) && meets(u.im, v.im);
function pick(poly, enclose, realOnly = false) {
  const { factors } = factor3(trimInt(poly));
  const candidates = [];
  for (const { factor: f } of factors) {
    if (degree(f) > MAX_DEGREE2)
      throw new RangeError(`the result needs a polynomial of degree ${degree(f)}; the limit is ${MAX_DEGREE2}`);
    candidates.push(...realOnly ? isolate2(f) : rootsOfIrreducible(f));
  }
  for (let bits = 8;bits <= 8192; bits *= 2) {
    const E = enclose(bits);
    const hits = candidates.filter((c) => overlaps(box(c, bits), E));
    if (hits.length === 1)
      return hits[0];
    if (hits.length === 0)
      throw new Error("algebraic: the enclosure missed every candidate root");
  }
  throw new Error("algebraic: could not separate the candidate roots");
}
function powerSums(p, K) {
  const n = p.length - 1;
  const lc = Q(p[n]);
  const e = (i) => i > n ? ZERO : divQ(Q(i % 2 ? -p[n - i] : p[n - i]), lc);
  const s = [Q(n)];
  for (let k = 1;k <= K; k += 1) {
    let acc = mulQ(Q(k % 2 ? k : -k), e(k));
    for (let i = 1;i < k && i <= n; i += 1) {
      const term = mulQ(e(i), s[k - i]);
      acc = i % 2 ? addQ(acc, term) : subQ(acc, term);
    }
    s.push(acc);
  }
  return s;
}
function fromPowerSums(s, D) {
  const e = [Q(1)];
  for (let k = 1;k <= D; k += 1) {
    let acc = ZERO;
    for (let i = 1;i <= k; i += 1) {
      const term = mulQ(e[k - i], s[i]);
      acc = i % 2 ? addQ(acc, term) : subQ(acc, term);
    }
    e.push(divQ(acc, Q(k)));
  }
  const g = (a, b) => b ? g(b, a % b) : a;
  let L = 1n;
  for (const [, d] of e)
    L = L * d / g(L, d);
  const out = [];
  for (let k = D;k >= 0; k -= 1)
    out.push((k % 2 ? -e[k][0] : e[k][0]) * (L / e[k][1]));
  return primitive2(trimInt(out));
}
function composedSum(p, q) {
  const D = (p.length - 1) * (q.length - 1);
  const sp = powerSums(p, D);
  const sq = powerSums(q, D);
  const s = [Q(D)];
  for (let k = 1;k <= D; k += 1) {
    let acc = ZERO;
    let c = 1n;
    for (let j = 0;j <= k; j += 1) {
      acc = addQ(acc, mulQ(Q(c), mulQ(sp[j], sq[k - j])));
      c = c * BigInt(k - j) / BigInt(j + 1);
    }
    s.push(acc);
  }
  return fromPowerSums(s, D);
}
function composedProduct(p, q) {
  const D = (p.length - 1) * (q.length - 1);
  const sp = powerSums(p, D);
  const sq = powerSums(q, D);
  return fromPowerSums(sp.map((x, k) => mulQ(x, sq[k])), D);
}
function usable(a) {
  const r = a.rational;
  if (r)
    return [-r[0], r[1]];
  let p = a.poly;
  while (p.length > 1 && p[0] === 0n)
    p = p.slice(1);
  return p;
}
function neg3(a) {
  a = num3(a);
  if (isReal2(a)) {
    const r = a.rational;
    if (r)
      return fromRational3([-r[0], r[1]]);
    return new AlgebraicReal2(primitive2(a.poly.map((c, i) => i % 2 ? -c : c)), [-a.hi[0], a.hi[1]], [-a.lo[0], a.lo[1]]);
  }
  const p = primitive2(a.poly.map((c, i) => i % 2 ? -c : c));
  const flip = ([lo, hi]) => [[-hi[0], hi[1]], [-lo[0], lo[1]]];
  return new ComplexAlgebraic2(p, flip(a.re), flip(a.im));
}
function add4(a, b) {
  a = num3(a);
  b = num3(b);
  const ra = a.rational;
  const rb = b.rational;
  if (ra && rb)
    return fromRational3(addQ(ra, rb));
  const p = usable(a);
  const q = usable(b);
  return pick(composedSum(p, q), (bits) => {
    const A = box(a, bits);
    const B = box(b, bits);
    return { re: ivAdd(A.re, B.re), im: ivAdd(A.im, B.im) };
  }, isReal2(a) && isReal2(b));
}
var sub4 = (a, b) => add4(a, neg3(b));
function mul4(a, b) {
  a = num3(a);
  b = num3(b);
  const ra = a.rational;
  const rb = b.rational;
  if (ra && rb)
    return fromRational3(mulQ(ra, rb));
  if (ra && ra[0] === 0n || rb && rb[0] === 0n)
    return fromRational3([0n, 1n]);
  const p = usable(a);
  const q = usable(b);
  return pick(composedProduct(p, q), (bits) => {
    const A = box(a, bits);
    const B = box(b, bits);
    return { re: ivSub(ivMul(A.re, B.re), ivMul(A.im, B.im)), im: ivAdd(ivMul(A.re, B.im), ivMul(A.im, B.re)) };
  }, isReal2(a) && isReal2(b));
}
function sign2(a) {
  a = num3(a);
  if (!isReal2(a))
    throw new TypeError("sign needs a real number");
  const r = a.rational;
  if (r)
    return r[0] > 0n ? 1 : r[0] < 0n ? -1 : 0;
  for (let bits = 8;; bits *= 2) {
    const { re: [lo, hi] } = box(a, bits);
    if (lo[0] > 0n)
      return 1;
    if (hi[0] < 0n)
      return -1;
  }
}
var isZero3 = (a) => {
  a = num3(a);
  const r = a.rational;
  return r ? r[0] === 0n : false;
};
function ivInv([lo, hi]) {
  if (lo[0] <= 0n && hi[0] >= 0n)
    return null;
  return [reduce(hi[1], hi[0]), reduce(lo[1], lo[0])].sort(cmp2);
}
function inv2(a) {
  a = num3(a);
  if (isZero3(a))
    throw new RangeError("division by zero");
  const r = a.rational;
  if (r)
    return fromRational3([r[1], r[0]]);
  const rev = primitive2([...usable(a)].reverse());
  if (isReal2(a)) {
    sign2(a);
    const [lo, hi] = [reduce(a.hi[1], a.hi[0]), reduce(a.lo[1], a.lo[0])].sort(cmp2);
    return new AlgebraicReal2(rev[rev.length - 1] < 0n ? rev.map((c) => -c) : rev, lo, hi);
  }
  return pick(rev, (bits) => {
    for (let b = bits;; b *= 2) {
      const A = box(a, b);
      const d = ivInv(ivAdd(ivMul(A.re, A.re), ivMul(A.im, A.im)));
      if (!d)
        continue;
      return { re: ivMul(A.re, d), im: ivMul(ivSub([ZERO, ZERO], A.im), d) };
    }
  });
}
var div3 = (a, b) => mul4(a, inv2(b));
function pow3(a, k) {
  a = num3(a);
  if (k < 0)
    return pow3(inv2(a), -k);
  let out = fromRational3([1n, 1n]);
  let base = a;
  while (k > 0) {
    if (k & 1)
      out = mul4(out, base);
    k >>= 1;
    if (k)
      base = mul4(base, base);
  }
  return out;
}
var compare3 = (a, b) => sign2(sub4(a, b));
function equals2(a, b) {
  a = num3(a);
  b = num3(b);
  if (isReal2(a) !== isReal2(b))
    return false;
  const ra = a.rational;
  const rb = b.rational;
  if (ra || rb)
    return !!(ra && rb && ra[0] === rb[0] && ra[1] === rb[1]);
  return isZero3(sub4(a, b));
}
var I_CACHE = null;
function I3() {
  if (!I_CACHE)
    I_CACHE = rootsOfIrreducible([1n, 0n, 1n]).find((z) => isComplex2(z) && z.im[0][0] > 0n);
  return I_CACHE;
}
var conjugate2 = (a) => (a = num3(a), isReal2(a) ? a : a.conjugate());
function re2(a) {
  a = num3(a);
  if (isReal2(a))
    return a;
  if (degree(a.poly) === 2)
    return fromRational3(reduce(-a.poly[1], 2n * a.poly[2]));
  const s = add4(a, a.conjugate());
  return mul4(s, fromRational3([1n, 2n]));
}
function im2(a) {
  a = num3(a);
  if (isReal2(a))
    return fromRational3([0n, 1n]);
  if (degree(a.poly) === 2) {
    const [c, b, lc] = a.poly;
    const v = nthRoot2(fromRational3(reduce(4n * lc * c - b * b, 4n * lc * lc)), 2);
    return a.imSign > 0 ? v : neg3(v);
  }
  const d = sub4(a, a.conjugate());
  return mul4(div3(d, I3()), fromRational3([1n, 2n]));
}
function nthBounds([num, den], n, bits) {
  const s = 2n ** BigInt(bits);
  const N = BigInt(n);
  const target = num * den ** (N - 1n) * s ** N;
  let lo = 0n;
  let hi = 1n;
  while (hi ** N <= target)
    hi *= 2n;
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    if (mid ** N <= target)
      lo = mid;
    else
      hi = mid;
  }
  return [reduce(lo, den * s), reduce(lo + 1n, den * s)];
}
function boxMul(A, B) {
  return { re: ivSub(ivMul(A.re, B.re), ivMul(A.im, B.im)), im: ivAdd(ivMul(A.re, B.im), ivMul(A.im, B.re)) };
}
function boxPow(A, n) {
  let out = A;
  for (let k = 1;k < n; k += 1)
    out = boxMul(out, A);
  return out;
}
var pairLt = (x, y) => cmp2(x, y) < 0;
function principalRoot(z, n) {
  const m = minimalPolynomial2(z);
  const conj = rootsOfIrreducible(m);
  const pn = [];
  m.forEach((c, i) => {
    pn[n * i] = c;
    if (i < m.length - 1)
      for (let k = 1;k < n; k += 1)
        pn[n * i + k] = 0n;
  });
  const candidates = [];
  for (const { factor: f } of factor3(primitive2(pn)).factors) {
    if (degree(f) > MAX_DEGREE2)
      throw new RangeError(`the result needs a polynomial of degree ${degree(f)}; the limit is ${MAX_DEGREE2}`);
    candidates.push(...rootsOfIrreducible(f));
  }
  const owner = (encl, bits) => {
    const hits = conj.filter((c) => overlaps(box(c, bits), encl));
    return hits.length === 1 ? hits[0] : null;
  };
  let mine = null;
  for (let bits = 8;bits <= 8192 && !mine; bits *= 2) {
    const self = owner(box(z, bits), bits);
    if (!self)
      continue;
    const settled = candidates.map((c) => owner(boxPow(box(c, bits), n), bits));
    if (settled.every(Boolean))
      mine = candidates.filter((c, k) => settled[k] === self);
  }
  if (!mine || mine.length !== n)
    throw new Error("algebraic: could not sort the n-th roots");
  const negReal = isReal2(z);
  for (let bits = 8;bits <= 8192; bits *= 2) {
    let pool = mine;
    if (negReal) {
      const up = pool.filter((c) => !isReal2(c) && box(c, bits).im[0][0] > 0n);
      if (up.length + pool.filter((c) => isReal2(c) || box(c, bits).im[1][0] < 0n).length !== pool.length)
        continue;
      pool = up;
    }
    const boxes = pool.map((c) => box(c, bits));
    const best = boxes.findIndex((B, k) => boxes.every((C, j) => j === k || pairLt(C.re[1], B.re[0])));
    if (best >= 0)
      return pool[best];
  }
  throw new Error("algebraic: could not pick the principal root");
}
function nthRoot2(a, n) {
  a = num3(a);
  if (!Number.isInteger(n) || n < 2)
    throw new RangeError("nthRoot needs n ≥ 2");
  if (!isReal2(a))
    return principalRoot(a, n);
  const sg = sign2(a);
  if (sg === 0)
    return a;
  if (sg < 0) {
    if (n % 2 === 0)
      return n === 2 ? mul4(I3(), nthRoot2(neg3(a), 2)) : principalRoot(a, n);
    return neg3(nthRoot2(neg3(a), n));
  }
  const r = a.rational;
  if (r) {
    const N = BigInt(n);
    const root = (v) => {
      let lo = 0n;
      let hi = 1n;
      while (hi ** N <= v)
        hi *= 2n;
      while (hi - lo > 1n) {
        const mid = (lo + hi) / 2n;
        if (mid ** N <= v)
          lo = mid;
        else
          hi = mid;
      }
      return lo;
    };
    const a1 = root(r[0]);
    const b1 = root(r[1]);
    if (a1 ** N === r[0] && b1 ** N === r[1])
      return fromRational3([a1, b1]);
  }
  const p = usable(a);
  const pn = [];
  p.forEach((c, i) => {
    pn[n * i] = c;
    if (i < p.length - 1)
      for (let k = 1;k < n; k += 1)
        pn[n * i + k] = 0n;
  });
  return pick(primitive2(pn), (bits) => {
    const { re: [lo, hi] } = box(a, bits + 4);
    return { re: [nthBounds(lo, n, bits)[0], nthBounds(hi, n, bits)[1]], im: [ZERO, ZERO] };
  });
}
var sqrt6 = (a) => nthRoot2(a, 2);
function complex3(x, y = 0) {
  const X = isReal2(x) || isComplex2(x) ? x : fromRational3(x);
  const Y = isReal2(y) || isComplex2(y) ? y : fromRational3(y);
  if (!isReal2(X) || !isReal2(Y))
    throw new TypeError("complex(x, y) needs real parts");
  return isZero3(Y) ? X : add4(X, mul4(Y, I3()));
}
function norm3(a) {
  a = num3(a);
  if (isReal2(a))
    return mul4(a, a);
  if (degree(a.poly) === 2) {
    const [c, , lc] = a.poly;
    return fromRational3(reduce(c, lc));
  }
  return mul4(a, a.conjugate());
}
function abs4(a) {
  a = num3(a);
  if (isReal2(a))
    return sign2(a) < 0 ? neg3(a) : a;
  return nthRoot2(norm3(a), 2);
}
function format3(a, { digits = 12 } = {}) {
  a = num3(a);
  if (isReal2(a)) {
    const r = a.rational;
    if (r)
      return fmtQ(r);
    const s = degree(a.poly) === 2 ? a : simplify4(a);
    if (degree(s.poly) === 2) {
      const side = realSide(s.poly, () => [s.lo, s.hi], (b) => s.refine(b));
      return formatReal(quadraticParts(s.poly, side));
    }
    if (degree(s.poly) === 4 && !pureRootParts(s.poly)) {
      const sq = mul4(s, s);
      if (degree(sq.poly) === 2) {
        const side = realSide(sq.poly, () => [sq.lo, sq.hi], (b) => sq.refine(b));
        return nestedRadical(quadraticParts(sq.poly, side), sign2(s) < 0);
      }
    }
    const pure = pureRootParts(s.poly);
    if (pure) {
      let side = 1;
      if (pure.n % 2 === 0) {
        for (let bits = 8;; bits *= 2) {
          s.refine(bits);
          if (cmp2(s.lo, pure.p) > 0)
            break;
          if (cmp2(s.hi, pure.p) < 0) {
            side = -1;
            break;
          }
        }
      }
      return formatPureRoot(pure, side);
    }
    return s.toString(digits);
  }
  if (degree(a.poly) === 2)
    return a.toString(digits);
  if (degree(a.poly) <= 4) {
    const x = re2(a);
    const y = im2(a);
    const negIm = sign2(y) < 0;
    const reS = x.rational && x.rational[0] === 0n ? "" : format3(x);
    const imS = format3(negIm ? neg3(y) : y);
    if (!reS.endsWith("…") && !imS.endsWith("…"))
      return joinParts(reS, negIm, imS);
  }
  return a.toString(digits);
}
export { abs3, gcd7, lcm5, reduce, toPair, toRational3, pairToNumber, bitLength2, addQ, subQ, mulQ, divQ, pairToString, sqrtFloor, detInt, degree, trim2, primitive2, fromPairs, derivative3, signAt, evalAt, polyGcd, divide, squareFree5, countRealRoots2, isolate2, simplestBetween4, AlgebraicReal2, countRootsBetween, exports_poly2, iv2, toCore, ivAdd, ivSub, ivMul, ivMid, ivWidth, ivInside, ivIntersect, outward, krawczykStep, krawczyk, exports_interval2, hornerBox, ComplexAlgebraic2, certifyComplexRoots2, factorModP2, divideExact, factor3, isIrreducible3, MAX_DEGREE2, isReal2, isComplex2, fromRational3, num3, rationalOf2, roots3, realRoots2, minimalPolynomial2, simplify4, neg3, add4, sub4, mul4, sign2, isZero3, inv2, div3, pow3, compare3, equals2, I3, conjugate2, re2, im2, nthRoot2, sqrt6, complex3, norm3, abs4, format3 };

//# debugId=7BADA28BDC4FC7E864756E2164756E21
//# sourceMappingURL=chunk-r4mdgpy0.js.map
