import {
  __export,
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  Refinement2
} from "./chunk-gbd06bxx.js";
import {
  lll2
} from "./chunk-g6zhzx8a.js";
import {
  primeField2,
  isProbablePrime2,
  galoisField2
} from "./chunk-e7vct5vq.js";
import {
  trimQ,
  degQ,
  isZeroPoly2,
  addP,
  subP,
  mulP,
  divmodP,
  modP,
  monicP,
  gcdP,
  toIntPoly,
  evalP,
  formatP,
  NumberField2
} from "./chunk-f4s31n8j.js";
import {
  abs3,
  gcd7,
  lcm5,
  reduce,
  toPair,
  toRational3,
  pairToNumber,
  bitLength2,
  addQ,
  subQ,
  mulQ,
  divQ,
  pairToString,
  degree,
  trim2,
  primitive2,
  fromPairs,
  derivative3,
  signAt,
  evalAt,
  polyGcd,
  divide,
  squareFree5,
  countRealRoots2,
  isolate2,
  simplestBetween4,
  AlgebraicReal2,
  countRootsBetween,
  iv2,
  toCore,
  ivAdd,
  ivMul,
  ivWidth,
  outward,
  krawczyk,
  hornerBox,
  ComplexAlgebraic2,
  certifyComplexRoots2,
  fromRational3,
  rationalOf2,
  minimalPolynomial2,
  simplify4,
  neg3,
  add4,
  sub4,
  mul4,
  sign2,
  isZero3,
  div3,
  sqrt6
} from "./chunk-r4mdgpy0.js";

// ../shelf/linalg/src/exact.js
var exports_exact = {};
__export(exports_exact, {
  bareiss: () => bareiss,
  detMod: () => detMod,
  determinantBareiss: () => determinantBareiss,
  determinantModular: () => determinantModular,
  gcd: () => gcd7,
  hadamardBits: () => hadamardBits,
  integerRows: () => integerRows,
  invMod: () => invMod,
  inversePairs: () => inversePairs,
  nullBasis: () => nullBasis,
  prime: () => prime,
  provablyNonsingular: () => provablyNonsingular,
  rrefPairs: () => rrefPairs,
  run: () => run,
  solvePairs: () => solvePairs
});

// ../shelf/linalg/src/float.js
var exports_float = {};
__export(exports_float, {
  detFloat: () => detFloat,
  guessRational: () => guessRational,
  inverseFloat: () => inverseFloat,
  rrefFloat: () => rrefFloat,
  solveFloat: () => solveFloat
});

// ../shelf/linalg/src/poly.js
var exports_poly = {};
__export(exports_poly, {
  AlgebraicReal: () => AlgebraicReal2,
  Rational: () => Rational,
  charpolyMod: () => charpolyMod,
  charpolyModular: () => charpolyModular,
  charpolyPairs: () => charpolyPairs,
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

// ../shelf/linalg/src/field.js
var exports_field = {};
__export(exports_field, {
  NumberField: () => NumberField2,
  algebraicField: () => algebraicField,
  det: () => det,
  galoisField: () => galoisField2,
  identity: () => identity,
  intervalField: () => intervalField,
  inverse: () => inverse,
  isProbablePrime: () => isProbablePrime2,
  multiply: () => multiply,
  primeField: () => primeField2,
  rationalField: () => rationalField,
  rref: () => rref,
  transpose: () => transpose
});

// ../shelf/linalg/src/matrix.js
class Matrix2 {
  #num;
  #den;
  #float;
  constructor(rows, cols, num, den) {
    this.rows = rows;
    this.cols = cols;
    this.#num = num;
    this.#den = den;
    Object.freeze(this);
  }
  static from(input) {
    if (input instanceof Matrix2)
      return input;
    if (!Array.isArray(input))
      throw new TypeError("Matrix.from expects an array of rows");
    const rows = input.map((row) => Array.isArray(row) ? row : [row]);
    const r = rows.length;
    const c = r ? rows[0].length : 0;
    const num = new Array(r * c);
    const den = new Array(r * c);
    rows.forEach((row, i) => {
      if (row.length !== c)
        throw new RangeError(`Row ${i} has ${row.length} entries, expected ${c}`);
      row.forEach((x, j) => {
        const [n, d] = toPair(x);
        num[i * c + j] = n;
        den[i * c + j] = d;
      });
    });
    return new Matrix2(r, c, num, den);
  }
  static fromPairs(pairs) {
    const r = pairs.length;
    const c = r ? pairs[0].length : 0;
    const num = new Array(r * c);
    const den = new Array(r * c);
    for (let i = 0;i < r; i += 1) {
      for (let j = 0;j < c; j += 1) {
        num[i * c + j] = pairs[i][j][0];
        den[i * c + j] = pairs[i][j][1];
      }
    }
    return new Matrix2(r, c, num, den);
  }
  static identity(n) {
    return Matrix2.fromPairs(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => [i === j ? 1n : 0n, 1n])));
  }
  static zeros(rows, cols = rows) {
    return Matrix2.fromPairs(Array.from({ length: rows }, () => Array.from({ length: cols }, () => [0n, 1n])));
  }
  get isSquare() {
    return this.rows === this.cols;
  }
  get(i, j) {
    return toRational3(this.pair(i, j));
  }
  pair(i, j) {
    const k = i * this.cols + j;
    return [this.#num[k], this.#den[k]];
  }
  pairs() {
    return Array.from({ length: this.rows }, (_, i) => Array.from({ length: this.cols }, (_, j) => this.pair(i, j)));
  }
  toArray() {
    return this.pairs().map((row) => row.map(toRational3));
  }
  toStrings() {
    return this.pairs().map((row) => row.map(pairToString));
  }
  toNumbers() {
    const f = this.float();
    return Array.from({ length: this.rows }, (_, i) => Array.from(f.subarray(i * this.cols, (i + 1) * this.cols)));
  }
  float() {
    if (!this.#float) {
      const f = new Float64Array(this.rows * this.cols);
      for (let k = 0;k < f.length; k += 1)
        f[k] = pairToNumber(this.#num[k], this.#den[k]);
      this.#float = f;
    }
    return this.#float;
  }
  map(fn) {
    return Matrix2.fromPairs(this.pairs().map((row, i) => row.map((p, j) => fn(p, i, j))));
  }
  transpose() {
    return Matrix2.fromPairs(Array.from({ length: this.cols }, (_, j) => Array.from({ length: this.rows }, (_, i) => this.pair(i, j))));
  }
  add(other) {
    other = Matrix2.from(other);
    sameShape(this, other, "add");
    return this.map((p, i, j) => addQ(p, other.pair(i, j)));
  }
  subtract(other) {
    other = Matrix2.from(other);
    sameShape(this, other, "subtract");
    return this.map((p, i, j) => subQ(p, other.pair(i, j)));
  }
  scale(x) {
    const s = toPair(x);
    return this.map((p) => mulQ(p, s));
  }
  multiply(other) {
    other = Matrix2.from(other);
    if (this.cols !== other.rows)
      throw new RangeError(`Cannot multiply ${this.rows}×${this.cols} by ${other.rows}×${other.cols}`);
    const out = [];
    for (let i = 0;i < this.rows; i += 1) {
      const row = [];
      for (let j = 0;j < other.cols; j += 1) {
        let n = 0n;
        let d = 1n;
        for (let k = 0;k < this.cols; k += 1) {
          const [a, b] = this.pair(i, k);
          if (a === 0n)
            continue;
          const [c, e] = other.pair(k, j);
          if (c === 0n)
            continue;
          const den = b * e;
          if (den === d)
            n += a * c;
          else {
            n = n * den + a * c * d;
            d *= den;
          }
        }
        row.push(reduce(n, d));
      }
      out.push(row);
    }
    return Matrix2.fromPairs(out);
  }
  equals(other) {
    other = Matrix2.from(other);
    if (this.rows !== other.rows || this.cols !== other.cols)
      return false;
    for (let k = 0;k < this.#num.length; k += 1) {
      const i = Math.floor(k / this.cols);
      const [n, d] = other.pair(i, k % this.cols);
      if (this.#num[k] !== n || this.#den[k] !== d)
        return false;
    }
    return true;
  }
  column(j) {
    return Matrix2.fromPairs(Array.from({ length: this.rows }, (_, i) => [this.pair(i, j)]));
  }
  augment(other) {
    other = Matrix2.from(other);
    if (other.rows !== this.rows)
      throw new RangeError("augment: row counts differ");
    const a = this.pairs();
    const b = other.pairs();
    return Matrix2.fromPairs(a.map((row, i) => [...row, ...b[i]]));
  }
  toString() {
    return this.toStrings().map((row) => `[${row.join(", ")}]`).join(`
`);
  }
}
function sameShape(a, b, op) {
  if (a.rows !== b.rows || a.cols !== b.cols)
    throw new RangeError(`Cannot ${op} ${a.rows}×${a.cols} and ${b.rows}×${b.cols}`);
}
// ../shelf/linalg/src/exact.js
function run(gen) {
  for (;; ) {
    const { value, done } = gen.next();
    if (done)
      return value;
  }
}
function integerRows(pairs) {
  const scales = [];
  const rows = pairs.map((row) => {
    let L = 1n;
    for (const [, d] of row)
      if (d !== 1n)
        L = lcm5(L, d);
    scales.push(L);
    return row.map(([n, d]) => L === d ? n : n * (L / d));
  });
  return { rows, scales };
}
function* bareiss(intRows, columns = intRows[0]?.length ?? 0) {
  const rows = intRows.map((r) => [...r]);
  const m = rows.length;
  const width = m ? rows[0].length : 0;
  const pivots = [];
  let prev = 1n;
  let sign = 1;
  let r = 0;
  for (let col = 0;col < columns && r < m; col += 1) {
    let found = -1;
    for (let i = r;i < m; i += 1) {
      const v = rows[i][col];
      if (v !== 0n && (found < 0 || abs3(v) < abs3(rows[found][col])))
        found = i;
    }
    if (found < 0)
      continue;
    if (found !== r) {
      [rows[r], rows[found]] = [rows[found], rows[r]];
      sign = -sign;
    }
    const pivotRow = rows[r];
    const p = pivotRow[col];
    for (let i = 0;i < m; i += 1) {
      if (i === r)
        continue;
      const row = rows[i];
      const f = row[col];
      for (let j = 0;j < width; j += 1) {
        if (j === col)
          continue;
        const a = row[j];
        const b = pivotRow[j];
        if (a === 0n && (f === 0n || b === 0n))
          continue;
        row[j] = (p * a - f * b) / prev;
      }
      row[col] = 0n;
    }
    prev = p;
    pivots.push(col);
    r += 1;
    yield { step: "pivot", done: r, of: Math.min(m, columns) };
  }
  return { rows, pivots, last: prev, sign };
}
function* rrefPairs(pairs, columns) {
  const { rows: ints } = integerRows(pairs);
  const { rows, pivots, last } = yield* bareiss(ints, columns);
  const out = rows.map((row) => row.map((v) => reduce(v, last)));
  return { rows: out, pivots };
}
function* determinantBareiss(pairs) {
  const n = pairs.length;
  if (n === 0)
    return [1n, 1n];
  const { rows: ints, scales } = integerRows(pairs);
  const { pivots, last, sign } = yield* bareiss(ints, n);
  if (pivots.length < n)
    return [0n, 1n];
  const denom = scales.reduce((a, b) => a * b, 1n);
  return reduce(sign < 0 ? -last : last, denom);
}
function* solvePairs(aPairs, bPairs) {
  const n = aPairs[0]?.length ?? 0;
  const k = bPairs[0]?.length ?? 0;
  const wide = aPairs.map((row, i) => [...row, ...bPairs[i]]);
  const { rows, pivots } = yield* rrefPairs(wide, n);
  for (let i = pivots.length;i < rows.length; i += 1) {
    if (rows[i].slice(n).some(([v]) => v !== 0n))
      return { status: "none", x: null, basis: nullBasis(rows, pivots, n) };
  }
  const x = Array.from({ length: n }, () => Array.from({ length: k }, () => [0n, 1n]));
  pivots.forEach((col, r) => {
    for (let j = 0;j < k; j += 1)
      x[col][j] = rows[r][n + j];
  });
  const basis = nullBasis(rows, pivots, n);
  return { status: basis.length ? "infinite" : "unique", x, basis };
}
function nullBasis(rows, pivots, n) {
  const isPivot = new Set(pivots);
  const basis = [];
  for (let f = 0;f < n; f += 1) {
    if (isPivot.has(f))
      continue;
    const v = Array.from({ length: n }, () => [0n, 1n]);
    v[f] = [1n, 1n];
    pivots.forEach((col, r) => {
      const [a, b] = rows[r][f];
      v[col] = [-a, b];
    });
    basis.push(v);
  }
  return basis;
}
function* inversePairs(pairs) {
  const n = pairs.length;
  const wide = pairs.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => [i === j ? 1n : 0n, 1n])]);
  const { rows, pivots } = yield* rrefPairs(wide, n);
  if (pivots.length < n)
    return null;
  return rows.map((row) => row.slice(n));
}
var PRIME_TOP = 2 ** 26;
var primes = [];
function isPrime(p) {
  if (p % 2 === 0)
    return p === 2;
  for (let q = 3;q * q <= p; q += 2)
    if (p % q === 0)
      return false;
  return true;
}
function prime(i) {
  let p = primes.length ? primes[primes.length - 1] - 2 : PRIME_TOP - 1;
  while (primes.length <= i) {
    if (isPrime(p))
      primes.push(p);
    p -= 2;
  }
  return primes[i];
}
function invMod(a, p) {
  let [t, newT, r, newR] = [0, 1, p, a];
  while (newR !== 0) {
    const q = Math.floor(r / newR);
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  return t < 0 ? t + p : t;
}
function detMod(intRows, p) {
  const n = intRows.length;
  const P = BigInt(p);
  const a = new Float64Array(n * n);
  for (let i = 0;i < n; i += 1) {
    const row = intRows[i];
    for (let j = 0;j < n; j += 1) {
      const v = row[j];
      const r = v === 0n ? 0 : Number(v % P);
      a[i * n + j] = r < 0 ? r + p : r;
    }
  }
  const pinv = 1 / p;
  let det = 1;
  for (let col = 0;col < n; col += 1) {
    let found = -1;
    for (let i = col;i < n; i += 1)
      if (a[i * n + col] !== 0) {
        found = i;
        break;
      }
    if (found < 0)
      return 0;
    if (found !== col) {
      for (let j = col;j < n; j += 1) {
        const t = a[col * n + j];
        a[col * n + j] = a[found * n + j];
        a[found * n + j] = t;
      }
      det = p - det;
    }
    const base = col * n;
    const pivot = a[base + col];
    det = det * pivot % p;
    const inv = invMod(pivot, p);
    for (let i = col + 1;i < n; i += 1) {
      const ri = i * n;
      const f = a[ri + col] * inv % p;
      if (f === 0)
        continue;
      const g = p - f;
      for (let j = col + 1;j < n; j += 1) {
        const v = a[ri + j] + g * a[base + j];
        let r = v - Math.floor(v * pinv) * p;
        if (r < 0)
          r += p;
        else if (r >= p)
          r -= p;
        a[ri + j] = r;
      }
    }
  }
  return det;
}
function hadamardBits(intRows) {
  let bits = 0;
  for (const row of intRows) {
    let s = 0n;
    for (const v of row)
      s += v * v;
    if (s === 0n)
      return 0;
    bits += Math.ceil(bitLength2(s) / 2);
  }
  return bits;
}
function* determinantModular(pairs) {
  const n = pairs.length;
  if (n === 0)
    return [1n, 1n];
  const { rows, scales } = integerRows(pairs);
  const need = hadamardBits(rows) + 2;
  let x = 0n;
  let M = 1n;
  let bits = 0;
  for (let i = 0;bits < need; i += 1) {
    const p = prime(i);
    const r = detMod(rows, p);
    const xm = Number(x % BigInt(p));
    const t = ((r - xm) % p + p) % p * invMod(Number(M % BigInt(p)), p) % p;
    x += M * BigInt(t);
    M *= BigInt(p);
    bits += Math.log2(p);
    yield { step: "prime", done: Math.floor(bits), of: need };
  }
  if (x > M / 2n)
    x -= M;
  const denom = scales.reduce((a, b) => a * b, 1n);
  return reduce(x, denom);
}
function provablyNonsingular(pairs, tries = 2) {
  const { rows } = integerRows(pairs);
  for (let i = 0;i < tries; i += 1)
    if (detMod(rows, prime(i)) !== 0)
      return true;
  return false;
}

// ../shelf/linalg/src/dixon.js
function inverseMod(rows, p) {
  const n = rows.length;
  const P = BigInt(p);
  const pinv = 1 / p;
  const mod = (v) => {
    let r = v - Math.floor(v * pinv) * p;
    if (r < 0)
      r += p;
    else if (r >= p)
      r -= p;
    return r;
  };
  const a = rows.map((row, i) => {
    const r = new Float64Array(2 * n);
    row.forEach((v, j) => {
      const x = v === 0n ? 0 : Number(v % P);
      r[j] = x < 0 ? x + p : x;
    });
    r[n + i] = 1;
    return r;
  });
  for (let col = 0;col < n; col += 1) {
    let k = col;
    while (k < n && a[k][col] === 0)
      k += 1;
    if (k === n)
      return null;
    [a[k], a[col]] = [a[col], a[k]];
    const inv = invMod(a[col][col], p);
    const prow = a[col];
    for (let j = 0;j < 2 * n; j += 1)
      prow[j] = mod(prow[j] * inv);
    for (let i = 0;i < n; i += 1) {
      if (i === col || a[i][col] === 0)
        continue;
      const f = p - a[i][col];
      const row = a[i];
      for (let j = 0;j < 2 * n; j += 1)
        if (prow[j])
          row[j] = mod(row[j] + f * prow[j]);
    }
  }
  return a.map((r) => Array.from(r.subarray(n)));
}
function ratRecon(u, m) {
  const bound = sqrtFloor(m / 2n);
  let [r0, r1] = [m, (u % m + m) % m];
  let [t0, t1] = [0n, 1n];
  while (r1 > bound) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  if (t1 === 0n || abs3(t1) > bound)
    return null;
  return reduce(t1 < 0n ? -r1 : r1, abs3(t1));
}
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
function* dixonSolve(Apairs, Bpairs) {
  const n = Apairs.length;
  const k = Bpairs[0]?.length ?? 0;
  const { rows } = integerRows(Apairs.map((r, i) => [...r, ...Bpairs[i]]));
  const A = rows.map((r) => r.slice(0, n));
  const B = rows.map((r) => r.slice(n));
  let p = 0;
  let C = null;
  for (let i = 40;i < 46 && !C; i += 1) {
    p = prime(i);
    C = inverseMod(A, p);
  }
  if (!C)
    return null;
  const P = BigInt(p);
  const pinv = 1 / p;
  let bMax = 1n;
  for (const r of B)
    for (const v of r)
      if (abs3(v) > bMax)
        bMax = abs3(v);
  const capBits = 2 * (hadamardBits(A) + bitLength2(bMax) + Math.ceil(Math.log2(n + 1)) + 1) + 4;
  const out = Array.from({ length: n }, () => new Array(k));
  for (let c = 0;c < k; c += 1) {
    let r = B.map((row) => row[c]);
    const X = new Array(n).fill(0n);
    let pk = 1n;
    let bits = 0;
    let nextCheck = 8;
    for (let step = 1;; step += 1) {
      const rm = r.map((v) => {
        const x = v === 0n ? 0 : Number(v % P);
        return x < 0 ? x + p : x;
      });
      const xi = C.map((row) => {
        let s = 0;
        for (let j = 0;j < n; j += 1) {
          if (!rm[j])
            continue;
          const v = s + row[j] * rm[j];
          s = v - Math.floor(v * pinv) * p;
          if (s < 0)
            s += p;
          else if (s >= p)
            s -= p;
        }
        return s;
      });
      for (let i = 0;i < n; i += 1)
        X[i] += pk * BigInt(xi[i]);
      const xb = xi.map(BigInt);
      r = r.map((v, i) => {
        let s = v;
        const Ai = A[i];
        for (let j = 0;j < n; j += 1)
          if (xb[j])
            s -= Ai[j] * xb[j];
        return s / P;
      });
      pk *= P;
      bits += Math.log2(p);
      if (step % 4 === 0)
        yield { step: "lift", done: Math.min(Math.floor(bits), capBits), of: capBits };
      if (step >= nextCheck || bits >= capBits) {
        nextCheck = Math.ceil(step * 1.25) + 1;
        const x = reconstruct(X, pk);
        if (x && checks(A, B, c, x)) {
          x.forEach((v, i) => out[i][c] = v);
          break;
        }
        if (bits >= capBits)
          return null;
      }
    }
  }
  return out;
}
function reconstruct(X, m) {
  let D = 1n;
  const half = m / 2n;
  const bound = sqrtFloor(half);
  const out = [];
  for (const u of X) {
    let y = u * D % m;
    if (y > half)
      y -= m;
    if (abs3(y) <= bound) {
      out.push(reduce(y, D));
      continue;
    }
    const q = ratRecon(u, m);
    if (!q)
      return null;
    out.push(q);
    D = D * q[1] / gcd(D, q[1]);
  }
  return out;
}
var gcd = (a, b) => {
  while (b)
    [a, b] = [b, a % b];
  return a < 0n ? -a : a;
};
function checks(A, B, c, x) {
  let L = 1n;
  for (const [, d] of x)
    L = L * d / gcd(L, d);
  const xi = x.map(([a, d]) => a * (L / d));
  return A.every((row, i) => row.reduce((s, v, j) => s + v * xi[j], 0n) === B[i][c] * L);
}

// ../shelf/linalg/src/float.js
var EPS = 2 ** -52;
function copy(a, rows, cols) {
  return Array.from({ length: rows }, (_, i) => Array.from(a.subarray(i * cols, (i + 1) * cols)));
}
function maxAbs(a) {
  let m = 0;
  for (const v of a)
    if (Math.abs(v) > m)
      m = Math.abs(v);
  return m;
}
function rrefFloat(flat, rows, cols, columns = cols) {
  const a = copy(flat, rows, cols);
  const scale = maxAbs(flat) || 1;
  const tol = Math.max(rows, cols) * EPS * scale * 16;
  const pivots = [];
  let unsure = false;
  let r = 0;
  for (let col = 0;col < columns && r < rows; col += 1) {
    let best = r;
    for (let i = r + 1;i < rows; i += 1)
      if (Math.abs(a[i][col]) > Math.abs(a[best][col]))
        best = i;
    const size = Math.abs(a[best][col]);
    if (size <= tol) {
      if (size > 0)
        unsure = true;
      for (let i = r;i < rows; i += 1)
        a[i][col] = 0;
      continue;
    }
    if (size < tol * 1e6)
      unsure = true;
    [a[r], a[best]] = [a[best], a[r]];
    const p = a[r][col];
    for (let j = 0;j < cols; j += 1)
      a[r][j] /= p;
    for (let i = 0;i < rows; i += 1) {
      if (i === r)
        continue;
      const f = a[i][col];
      if (f === 0)
        continue;
      for (let j = 0;j < cols; j += 1)
        a[i][j] -= f * a[r][j];
      a[i][col] = 0;
    }
    pivots.push(col);
    r += 1;
  }
  for (const row of a)
    for (let j = 0;j < cols; j += 1)
      if (Math.abs(row[j]) <= tol)
        row[j] = 0;
  return { rows: a, pivots, unsure };
}
function lu(flat, n) {
  const a = copy(flat, n, n);
  const perm = Array.from({ length: n }, (_, i) => i);
  let sign = 1;
  let singular = false;
  const scale = maxAbs(flat) || 1;
  const tol = n * EPS * scale * 16;
  let minPivot = Infinity;
  for (let k = 0;k < n; k += 1) {
    let best = k;
    for (let i = k + 1;i < n; i += 1)
      if (Math.abs(a[i][k]) > Math.abs(a[best][k]))
        best = i;
    if (best !== k) {
      [a[k], a[best]] = [a[best], a[k]];
      [perm[k], perm[best]] = [perm[best], perm[k]];
      sign = -sign;
    }
    const p = a[k][k];
    minPivot = Math.min(minPivot, Math.abs(p));
    if (Math.abs(p) <= tol) {
      singular = true;
      continue;
    }
    for (let i = k + 1;i < n; i += 1) {
      const f = a[i][k] /= p;
      if (f === 0)
        continue;
      for (let j = k + 1;j < n; j += 1)
        a[i][j] -= f * a[k][j];
    }
  }
  return { a, perm, sign, singular, minPivot, tol };
}
function detFloat(flat, n) {
  if (n === 0)
    return { value: 1, trust: "good" };
  const a = copy(flat, n, n);
  const tol = n * EPS * (maxAbs(flat) || 1) * 16;
  let d = 1;
  let minPivot = Infinity;
  for (let k = 0;k < n; k += 1) {
    let best = k;
    for (let i = k + 1;i < n; i += 1)
      if (Math.abs(a[i][k]) > Math.abs(a[best][k]))
        best = i;
    if (best !== k) {
      [a[k], a[best]] = [a[best], a[k]];
      d = -d;
    }
    const p = a[k][k];
    minPivot = Math.min(minPivot, Math.abs(p));
    if (p === 0)
      return { value: 0, trust: "rough" };
    d *= p;
    for (let i = k + 1;i < n; i += 1) {
      const f = a[i][k] / p;
      if (f === 0)
        continue;
      for (let j = k + 1;j < n; j += 1)
        a[i][j] -= f * a[k][j];
    }
  }
  if (!Number.isFinite(d))
    return { value: d, trust: "unsure" };
  return { value: d, trust: minPivot <= tol * 1e6 ? "unsure" : "good" };
}
function luSolve({ a, perm }, b, n) {
  const k = b[0]?.length ?? 0;
  const x = perm.map((p) => [...b[p]]);
  for (let i = 0;i < n; i += 1)
    for (let j = 0;j < i; j += 1) {
      const f = a[i][j];
      if (f)
        for (let c = 0;c < k; c += 1)
          x[i][c] -= f * x[j][c];
    }
  for (let i = n - 1;i >= 0; i -= 1) {
    for (let j = i + 1;j < n; j += 1) {
      const f = a[i][j];
      if (f)
        for (let c = 0;c < k; c += 1)
          x[i][c] -= f * x[j][c];
    }
    for (let c = 0;c < k; c += 1)
      x[i][c] /= a[i][i];
  }
  return x;
}
function norm1(rows) {
  let m = 0;
  const cols = rows[0]?.length ?? 0;
  for (let j = 0;j < cols; j += 1) {
    let s = 0;
    for (const row of rows)
      s += Math.abs(row[j]);
    m = Math.max(m, s);
  }
  return m;
}
function trustFromCondition(cond) {
  if (!Number.isFinite(cond) || cond * EPS > 0.001)
    return "unsure";
  if (cond * EPS > 0.0000000001)
    return "rough";
  return "good";
}
function inverseFloat(flat, n) {
  const f = lu(flat, n);
  if (f.singular)
    return { value: null, trust: f.minPivot === 0 ? "rough" : "unsure", condition: Infinity };
  const id = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
  const inv = luSolve(f, id, n);
  const condition = norm1(copy(flat, n, n)) * norm1(inv);
  return { value: inv, trust: trustFromCondition(condition), condition };
}
function solveFloat(aFlat, rows, cols, bRows) {
  const k = bRows[0]?.length ?? 0;
  if (rows === cols && rows > 0) {
    const f = lu(aFlat, rows);
    if (!f.singular) {
      const x = luSolve(f, bRows, rows);
      let trust = f.minPivot < f.tol * 1e6 ? "unsure" : "good";
      if (rows <= 60) {
        const id = Array.from({ length: rows }, (_, i) => Array.from({ length: rows }, (_, j) => i === j ? 1 : 0));
        const cond = norm1(copy(aFlat, rows, cols)) * norm1(luSolve(f, id, rows));
        const t = trustFromCondition(cond);
        if (t !== "good")
          trust = t;
      }
      return { value: { status: "unique", x, basis: [] }, trust };
    }
  }
  const width = cols + k;
  const wide = new Float64Array(rows * width);
  for (let i = 0;i < rows; i += 1) {
    for (let j = 0;j < cols; j += 1)
      wide[i * width + j] = aFlat[i * cols + j];
    for (let j = 0;j < k; j += 1)
      wide[i * width + cols + j] = bRows[i][j];
  }
  const { rows: r, pivots, unsure } = rrefFloat(wide, rows, width, cols);
  const trust = unsure ? "unsure" : "good";
  for (let i = pivots.length;i < rows; i += 1) {
    if (r[i].slice(cols).some((v) => v !== 0))
      return { value: { status: "none", x: null, basis: basisOf(r, pivots, cols) }, trust };
  }
  const x = Array.from({ length: cols }, () => new Array(k).fill(0));
  pivots.forEach((col, i) => {
    for (let j = 0;j < k; j += 1)
      x[col][j] = r[i][cols + j];
  });
  const basis = basisOf(r, pivots, cols);
  return { value: { status: basis.length ? "infinite" : "unique", x, basis }, trust };
}
function basisOf(r, pivots, n) {
  const isPivot = new Set(pivots);
  const basis = [];
  for (let f = 0;f < n; f += 1) {
    if (isPivot.has(f))
      continue;
    const v = new Array(n).fill(0);
    v[f] = 1;
    pivots.forEach((col, i) => v[col] = -r[i][f]);
    basis.push(v);
  }
  return basis;
}
function guessRational(x, maxDen = 1e6) {
  if (!Number.isFinite(x))
    return null;
  const sign = x < 0 ? -1n : 1n;
  let v = Math.abs(x);
  let [h0, h1, k0, k1] = [0n, 1n, 1n, 0n];
  for (let i = 0;i < 40; i += 1) {
    const a = Math.floor(v);
    if (!Number.isSafeInteger(a))
      return null;
    const A = BigInt(a);
    const h2 = A * h1 + h0;
    const k2 = A * k1 + k0;
    if (k2 > BigInt(maxDen))
      break;
    [h0, h1, k0, k1] = [h1, h2, k1, k2];
    const frac = v - a;
    if (frac < 0.000000000001 * Math.max(1, Math.abs(x)))
      break;
    v = 1 / frac;
  }
  return k1 === 0n ? null : [sign * h1, k1];
}

// ../shelf/linalg/src/ops.js
var asMatrix = (m) => Matrix2.from(m);
function asColumns(b, rows) {
  const m = Matrix2.from(b);
  if (m.rows !== rows && m.rows === 1 && m.cols === rows)
    return m.transpose();
  return m;
}
function guessMatrix(rows, maxDen) {
  const out = [];
  for (const row of rows) {
    const r = [];
    for (const v of row) {
      const g = guessRational(v, maxDen);
      if (!g)
        return null;
      r.push(g);
    }
    out.push(r);
  }
  return Matrix2.fromPairs(out);
}
function det3(input) {
  const A = asMatrix(input);
  if (!A.isSquare)
    throw new RangeError(`det needs a square matrix, got ${A.rows}×${A.cols}`);
  return new Refinement2(() => detFloat(A.float(), A.rows), function* () {
    const small = A.rows <= 3;
    const pair = small ? yield* determinantBareiss(A.pairs()) : yield* determinantModular(A.pairs());
    return { value: toRational3(pair), via: small ? "bareiss" : "modular" };
  });
}
function rank2(input) {
  const A = asMatrix(input);
  return new Refinement2(() => {
    const { pivots, unsure } = rrefFloat(A.float(), A.rows, A.cols);
    return { value: pivots.length, trust: unsure ? "unsure" : "good" };
  }, function* () {
    const { pivots } = yield* rrefPairs(A.pairs(), A.cols);
    return { value: pivots.length, via: "bareiss" };
  });
}
function rref2(input, { columns } = {}) {
  const A = asMatrix(input);
  const cols = columns ?? A.cols;
  return new Refinement2(() => {
    const { rows, pivots, unsure } = rrefFloat(A.float(), A.rows, A.cols, cols);
    return { value: { matrix: rows, pivots }, trust: unsure ? "unsure" : "good" };
  }, function* () {
    const { rows, pivots } = yield* rrefPairs(A.pairs(), cols);
    return { value: { matrix: Matrix2.fromPairs(rows), pivots }, via: "bareiss" };
  });
}
function solve4(aInput, bInput, { guessDenominator = 1e6 } = {}) {
  const A = asMatrix(aInput);
  const B = asColumns(bInput, A.rows);
  if (B.rows !== A.rows)
    throw new RangeError(`solve: A has ${A.rows} rows, b has ${B.rows}`);
  const job = new Refinement2(() => solveFloat(A.float(), A.rows, A.cols, B.toNumbers()), function* () {
    const q = job.quick;
    if (A.isSquare && q.value.status === "unique" && q.trust !== "unsure") {
      const X = guessMatrix(q.value.x, guessDenominator);
      yield { step: "check", done: 0, of: 1 };
      if (X && A.multiply(X).equals(B) && provablyNonsingular(A.pairs())) {
        return { value: { status: "unique", x: X, basis: [] }, via: "check" };
      }
    }
    if (A.isSquare && A.rows >= 60 && q.value.status === "unique") {
      const x = yield* dixonSolve(A.pairs(), B.pairs());
      if (x)
        return { value: { status: "unique", x: Matrix2.fromPairs(x), basis: [] }, via: "dixon" };
    }
    const { status, x, basis } = yield* solvePairs(A.pairs(), B.pairs());
    return {
      value: {
        status,
        x: x && Matrix2.fromPairs(x),
        basis: basis.map((v) => Matrix2.fromPairs(v.map((p) => [p])))
      },
      via: "bareiss"
    };
  });
  return job;
}
function inverse3(input, { guessDenominator = 1e6 } = {}) {
  const A = asMatrix(input);
  if (!A.isSquare)
    throw new RangeError(`inverse needs a square matrix, got ${A.rows}×${A.cols}`);
  const job = new Refinement2(() => {
    const { value, trust } = inverseFloat(A.float(), A.rows);
    return { value, trust };
  }, function* () {
    const q = job.quick;
    if (q.value && q.trust !== "unsure") {
      const X = guessMatrix(q.value, guessDenominator);
      yield { step: "check", done: 0, of: 1 };
      if (X && A.multiply(X).equals(Matrix2.identity(A.rows)))
        return { value: X, via: "check" };
    }
    const inv = yield* inversePairs(A.pairs());
    return { value: inv && Matrix2.fromPairs(inv), via: "bareiss" };
  });
  return job;
}
function nullspace2(input) {
  const A = asMatrix(input);
  const zero = Matrix2.zeros(A.rows, 1);
  const job = solve4(A, zero);
  return new Refinement2(() => ({ value: job.quick.value.basis, trust: job.quick.trust }), function* () {
    const gen = job.stages();
    let last;
    for (const s of gen) {
      if (s.stage === "progress")
        yield s;
      last = s;
    }
    return { value: last.value.basis, via: last.via };
  });
}
var multiply2 = (a, b) => asMatrix(a).multiply(b);
// ../shelf/linalg/src/eigen-float.js
function oneIndexed(flat, n) {
  const a = Array.from({ length: n + 1 }, () => new Float64Array(n + 1));
  for (let i = 0;i < n; i += 1)
    for (let j = 0;j < n; j += 1)
      a[i + 1][j + 1] = flat[i * n + j];
  return a;
}
function elmhes(a, n) {
  for (let m = 2;m < n; m += 1) {
    let x = 0;
    let i = m;
    for (let j = m;j <= n; j += 1)
      if (Math.abs(a[j][m - 1]) > Math.abs(x)) {
        x = a[j][m - 1];
        i = j;
      }
    if (i !== m) {
      for (let j = m - 1;j <= n; j += 1)
        [a[i][j], a[m][j]] = [a[m][j], a[i][j]];
      for (let j = 1;j <= n; j += 1)
        [a[j][i], a[j][m]] = [a[j][m], a[j][i]];
    }
    if (x) {
      for (i = m + 1;i <= n; i += 1) {
        let y = a[i][m - 1];
        if (y !== 0) {
          y /= x;
          a[i][m - 1] = y;
          for (let j = m;j <= n; j += 1)
            a[i][j] -= y * a[m][j];
          for (let j = 1;j <= n; j += 1)
            a[j][m] += y * a[j][i];
        }
      }
    }
  }
  for (let i = 3;i <= n; i += 1)
    for (let j = 1;j < i - 1; j += 1)
      a[i][j] = 0;
}
var SIGN = (a, b) => b >= 0 ? Math.abs(a) : -Math.abs(a);
function hqr(a, n) {
  const wr = new Float64Array(n + 1);
  const wi = new Float64Array(n + 1);
  let anorm = 0;
  for (let i = 1;i <= n; i += 1)
    for (let j = Math.max(i - 1, 1);j <= n; j += 1)
      anorm += Math.abs(a[i][j]);
  let nn = n;
  let t = 0;
  let p = 0, q = 0, r = 0, s = 0, w = 0, x = 0, y = 0, z = 0;
  while (nn >= 1) {
    let its = 0;
    let l;
    do {
      for (l = nn;l >= 2; l -= 1) {
        s = Math.abs(a[l - 1][l - 1]) + Math.abs(a[l][l]);
        if (s === 0)
          s = anorm;
        if (Math.abs(a[l][l - 1]) + s === s) {
          a[l][l - 1] = 0;
          break;
        }
      }
      x = a[nn][nn];
      if (l === nn) {
        wr[nn] = x + t;
        wi[nn] = 0;
        nn -= 1;
      } else {
        y = a[nn - 1][nn - 1];
        w = a[nn][nn - 1] * a[nn - 1][nn];
        if (l === nn - 1) {
          p = 0.5 * (y - x);
          q = p * p + w;
          z = Math.sqrt(Math.abs(q));
          x += t;
          if (q >= 0) {
            z = p + SIGN(z, p);
            wr[nn - 1] = wr[nn] = x + z;
            if (z)
              wr[nn] = x - w / z;
            wi[nn - 1] = wi[nn] = 0;
          } else {
            wr[nn - 1] = wr[nn] = x + p;
            wi[nn] = z;
            wi[nn - 1] = -z;
          }
          nn -= 2;
        } else {
          if (its === 60)
            return null;
          if (its === 10 || its === 20 || its === 40) {
            t += x;
            for (let i = 1;i <= nn; i += 1)
              a[i][i] -= x;
            s = Math.abs(a[nn][nn - 1]) + Math.abs(a[nn - 1][nn - 2]);
            y = x = 0.75 * s;
            w = -0.4375 * s * s;
          }
          its += 1;
          let m;
          for (m = nn - 2;m >= l; m -= 1) {
            z = a[m][m];
            r = x - z;
            s = y - z;
            p = (r * s - w) / a[m + 1][m] + a[m][m + 1];
            q = a[m + 1][m + 1] - z - r - s;
            r = a[m + 2][m + 1];
            s = Math.abs(p) + Math.abs(q) + Math.abs(r);
            p /= s;
            q /= s;
            r /= s;
            if (m === l)
              break;
            const u = Math.abs(a[m][m - 1]) * (Math.abs(q) + Math.abs(r));
            const v = Math.abs(p) * (Math.abs(a[m - 1][m - 1]) + Math.abs(z) + Math.abs(a[m + 1][m + 1]));
            if (u + v === v)
              break;
          }
          for (let i = m + 2;i <= nn; i += 1) {
            a[i][i - 2] = 0;
            if (i !== m + 2)
              a[i][i - 3] = 0;
          }
          for (let k = m;k <= nn - 1; k += 1) {
            if (k !== m) {
              p = a[k][k - 1];
              q = a[k + 1][k - 1];
              r = 0;
              if (k !== nn - 1)
                r = a[k + 2][k - 1];
              if ((x = Math.abs(p) + Math.abs(q) + Math.abs(r)) !== 0) {
                p /= x;
                q /= x;
                r /= x;
              }
            }
            if ((s = SIGN(Math.sqrt(p * p + q * q + r * r), p)) !== 0) {
              if (k === m) {
                if (l !== m)
                  a[k][k - 1] = -a[k][k - 1];
              } else
                a[k][k - 1] = -s * x;
              p += s;
              x = p / s;
              y = q / s;
              z = r / s;
              q /= p;
              r /= p;
              for (let j = k;j <= nn; j += 1) {
                p = a[k][j] + q * a[k + 1][j];
                if (k !== nn - 1) {
                  p += r * a[k + 2][j];
                  a[k + 2][j] -= p * z;
                }
                a[k + 1][j] -= p * y;
                a[k][j] -= p * x;
              }
              const mmin = nn < k + 3 ? nn : k + 3;
              for (let i = l;i <= mmin; i += 1) {
                p = x * a[i][k] + y * a[i][k + 1];
                if (k !== nn - 1) {
                  p += z * a[i][k + 2];
                  a[i][k + 2] -= p * r;
                }
                a[i][k + 1] -= p * q;
                a[i][k] -= p;
              }
            }
          }
        }
      }
    } while (l < nn - 1);
  }
  return { re: Array.from(wr.subarray(1)), im: Array.from(wi.subarray(1)) };
}
function eigenvaluesFloat(flat, n) {
  if (n === 0)
    return [];
  const a = oneIndexed(flat, n);
  elmhes(a, n);
  const res = hqr(a, n);
  if (!res)
    return null;
  const out = res.re.map((re, i) => ({ re, im: res.im[i] }));
  return out.sort((u, v) => (u.im !== 0) - (v.im !== 0) || u.re - v.re || u.im - v.im);
}
function gaussSolve(M, b) {
  const n = M.length;
  const a = M.map((row, i) => [...row, b[i]]);
  for (let k = 0;k < n; k += 1) {
    let best = k;
    for (let i = k + 1;i < n; i += 1)
      if (Math.abs(a[i][k]) > Math.abs(a[best][k]))
        best = i;
    [a[k], a[best]] = [a[best], a[k]];
    if (a[k][k] === 0)
      a[k][k] = 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001;
    for (let i = k + 1;i < n; i += 1) {
      const f = a[i][k] / a[k][k];
      if (f)
        for (let j = k;j <= n; j += 1)
          a[i][j] -= f * a[k][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1;i >= 0; i -= 1) {
    let s = a[i][n];
    for (let j = i + 1;j < n; j += 1)
      s -= a[i][j] * x[j];
    x[i] = s / a[i][i];
  }
  return x;
}
function normaliseMax(v) {
  let k = 0;
  for (let i = 1;i < v.length; i += 1)
    if (Math.abs(v[i]) > Math.abs(v[k]))
      k = i;
  const s = v[k] || 1;
  return v.map((x) => x / s);
}
function eigenvectorFloat(flat, n, lambda) {
  const shift = lambda + (Math.abs(lambda) + 1) * 0.0000000001;
  const M = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => flat[i * n + j] - (i === j ? shift : 0)));
  let v = Array.from({ length: n }, (_, i) => 1 + i / (n + 1));
  for (let it = 0;it < 3; it += 1)
    v = normaliseMax(gaussSolve(M, v));
  return v;
}
function svdFloat(flat, m, n) {
  if (m < n) {
    const t = new Float64Array(m * n);
    for (let i = 0;i < m; i += 1)
      for (let j = 0;j < n; j += 1)
        t[j * m + i] = flat[i * n + j];
    const { U, s, V } = svdFloat(t, n, m);
    return { U: V, s, V: U };
  }
  const U = Array.from({ length: m }, (_, i) => Array.from(flat.subarray(i * n, (i + 1) * n)));
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
  for (let sweep = 0;sweep < 60; sweep += 1) {
    let off = 0;
    for (let j = 0;j < n - 1; j += 1) {
      for (let k = j + 1;k < n; k += 1) {
        let alpha = 0, beta = 0, gamma = 0;
        for (let i = 0;i < m; i += 1) {
          alpha += U[i][j] * U[i][j];
          beta += U[i][k] * U[i][k];
          gamma += U[i][j] * U[i][k];
        }
        if (gamma === 0 || Math.abs(gamma) <= 0.000000000000001 * Math.sqrt(alpha * beta))
          continue;
        off = Math.max(off, Math.abs(gamma) / Math.sqrt(alpha * beta));
        const zeta = (beta - alpha) / (2 * gamma);
        const t = Math.sign(zeta || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = c * t;
        for (let i = 0;i < m; i += 1) {
          const x = U[i][j];
          U[i][j] = c * x - s * U[i][k];
          U[i][k] = s * x + c * U[i][k];
        }
        for (let i = 0;i < n; i += 1) {
          const x = V[i][j];
          V[i][j] = c * x - s * V[i][k];
          V[i][k] = s * x + c * V[i][k];
        }
      }
    }
    if (off < 0.000000000000001)
      break;
  }
  const s = Array.from({ length: n }, (_, j) => Math.hypot(...U.map((row) => row[j])));
  const order = s.map((_, j) => j).sort((a, b) => s[b] - s[a]);
  return {
    s: order.map((j) => s[j]),
    U: U.map((row) => order.map((j) => s[j] ? row[j] / s[j] : 0)),
    V: V.map((row) => order.map((j) => row[j]))
  };
}
function qrFloat(flat, m, n) {
  const R = Array.from({ length: m }, (_, i) => Array.from(flat.subarray(i * n, (i + 1) * n)));
  const Q = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => i === j ? 1 : 0));
  for (let k = 0;k < Math.min(m - 1, n); k += 1) {
    let norm = 0;
    for (let i = k;i < m; i += 1)
      norm += R[i][k] ** 2;
    norm = Math.sqrt(norm);
    if (norm === 0)
      continue;
    const alpha = R[k][k] > 0 ? -norm : norm;
    const v = new Array(m).fill(0);
    for (let i = k;i < m; i += 1)
      v[i] = R[i][k];
    v[k] -= alpha;
    const vv = v.reduce((a, x) => a + x * x, 0);
    if (vv === 0)
      continue;
    for (let j = 0;j < n; j += 1) {
      let d = 0;
      for (let i = k;i < m; i += 1)
        d += v[i] * R[i][j];
      d = 2 * d / vv;
      for (let i = k;i < m; i += 1)
        R[i][j] -= d * v[i];
    }
    for (let i = 0;i < m; i += 1) {
      let d = 0;
      for (let j = k;j < m; j += 1)
        d += Q[i][j] * v[j];
      d = 2 * d / vv;
      for (let j = k;j < m; j += 1)
        Q[i][j] -= d * v[j];
    }
  }
  for (let k = 0;k < Math.min(m, n); k += 1) {
    if (R[k][k] < 0) {
      for (let j = 0;j < n; j += 1)
        R[k][j] = -R[k][j];
      for (let i = 0;i < m; i += 1)
        Q[i][k] = -Q[i][k];
    }
  }
  const k = Math.min(m, n);
  return { Q: Q.map((row) => row.slice(0, k)), R: R.slice(0, k) };
}
// ../shelf/linalg/src/poly.js
var Z = [0n, 1n];
var isZ = ([n]) => n === 0n;
function* charpolyPairs(pairs) {
  const n = pairs.length;
  const H = pairs.map((r) => r.map((x) => [...x]));
  for (let m = 1;m < n - 1; m += 1) {
    let i = m + 1;
    while (i <= n - 1 && isZ(H[i][m - 1]))
      i += 1;
    if (isZ(H[m][m - 1]) && i <= n - 1) {
      [H[i], H[m]] = [H[m], H[i]];
      for (const row of H)
        [row[i], row[m]] = [row[m], row[i]];
    }
    if (isZ(H[m][m - 1]))
      continue;
    const t = H[m][m - 1];
    for (let r = m + 1;r < n; r += 1) {
      if (isZ(H[r][m - 1]))
        continue;
      const u = divQ(H[r][m - 1], t);
      for (let j = 0;j < n; j += 1)
        H[r][j] = subQ(H[r][j], mulQ(u, H[m][j]));
      for (let j = 0;j < n; j += 1)
        H[j][m] = addQ(H[j][m], mulQ(u, H[j][r]));
    }
    yield { step: "hessenberg", done: m, of: n };
  }
  const P = [[[1n, 1n]]];
  for (let m = 1;m <= n; m += 1) {
    const prev = P[m - 1];
    const next = new Array(m + 1).fill(Z);
    for (let k = 0;k < prev.length; k += 1) {
      next[k + 1] = addQ(next[k + 1], prev[k]);
      next[k] = subQ(next[k], mulQ(H[m - 1][m - 1], prev[k]));
    }
    let t = [1n, 1n];
    for (let i = 1;i <= m - 1; i += 1) {
      t = mulQ(t, H[m - i][m - i - 1]);
      if (isZ(t))
        break;
      const c = mulQ(t, H[m - i - 1][m - 1]);
      if (isZ(c))
        continue;
      const q = P[m - i - 1];
      for (let k = 0;k < q.length; k += 1)
        next[k] = subQ(next[k], mulQ(c, q[k]));
    }
    P.push(next);
  }
  return P[n];
}
function mulmod(a, b, p, pinv) {
  const v = a * b;
  let r = v - Math.floor(v * pinv) * p;
  if (r < 0)
    r += p;
  else if (r >= p)
    r -= p;
  return r;
}
function charpolyMod(intRows, p) {
  const n = intRows.length;
  const P = BigInt(p);
  const pinv = 1 / p;
  const H = intRows.map((row) => row.map((v) => {
    const r = v === 0n ? 0 : Number(v % P);
    return r < 0 ? r + p : r;
  }));
  for (let m = 1;m < n - 1; m += 1) {
    let i = m;
    while (i < n && H[i][m - 1] === 0)
      i += 1;
    if (i === n)
      continue;
    if (i !== m) {
      [H[i], H[m]] = [H[m], H[i]];
      for (const row of H)
        [row[i], row[m]] = [row[m], row[i]];
    }
    const tinv = invMod(H[m][m - 1], p);
    for (let r = m + 1;r < n; r += 1) {
      if (H[r][m - 1] === 0)
        continue;
      const u = mulmod(H[r][m - 1], tinv, p, pinv);
      const nu = p - u;
      for (let j = 0;j < n; j += 1)
        H[r][j] = (H[r][j] + mulmod(nu, H[m][j], p, pinv)) % p;
      for (let j = 0;j < n; j += 1)
        H[j][m] = (H[j][m] + mulmod(u, H[j][r], p, pinv)) % p;
    }
  }
  const Pm = [[1]];
  for (let m = 1;m <= n; m += 1) {
    const prev = Pm[m - 1];
    const next = new Array(m + 1).fill(0);
    const h = H[m - 1][m - 1];
    for (let k = 0;k < prev.length; k += 1) {
      next[k + 1] = (next[k + 1] + prev[k]) % p;
      next[k] = (next[k] + p - mulmod(h, prev[k], p, pinv)) % p;
    }
    let t = 1;
    for (let i = 1;i <= m - 1; i += 1) {
      t = mulmod(t, H[m - i][m - i - 1], p, pinv);
      if (t === 0)
        break;
      const c = mulmod(t, H[m - i - 1][m - 1], p, pinv);
      if (c === 0)
        continue;
      const q = Pm[m - i - 1];
      for (let k = 0;k < q.length; k += 1)
        next[k] = (next[k] + p - mulmod(c, q[k], p, pinv)) % p;
    }
    Pm.push(next);
  }
  return Pm[n];
}
function* charpolyModular(pairs) {
  const n = pairs.length;
  if (n === 0)
    return [[1n, 1n]];
  let D = 1n;
  for (const row of pairs)
    for (const [, d] of row)
      D = lcm5(D, d);
  const ints = pairs.map((row) => row.map(([a, d]) => a * (D / d)));
  let M = 1n;
  for (const row of ints)
    for (const v of row)
      if (abs3(v) > M)
        M = abs3(v);
  const lm = M.toString(2).length;
  let need = 0;
  let logBinom = 0;
  for (let k = 1;k <= n; k += 1) {
    logBinom += Math.log2((n - k + 1) / k);
    need = Math.max(need, logBinom + k * (lm + 0.5 * Math.log2(k)));
  }
  need = Math.ceil(need) + 2;
  let coeffs = new Array(n + 1).fill(0n);
  let mod = 1n;
  let bits = 0;
  for (let i = 0;bits < need; i += 1) {
    const p = prime(i);
    const r = charpolyMod(ints, p);
    const Pn = BigInt(p);
    const minv = BigInt(invMod(Number(mod % Pn), p));
    coeffs = coeffs.map((x, k) => {
      const xm = x % Pn;
      const t = ((BigInt(r[k]) - xm) % Pn + Pn) % Pn * minv % Pn;
      return x + mod * t;
    });
    mod *= Pn;
    bits += Math.log2(p);
    yield { step: "prime", done: Math.floor(bits), of: need };
  }
  const half = mod / 2n;
  return coeffs.map((c, k) => reduce(c > half ? c - mod : c, D ** BigInt(n - k)));
}

// ../shelf/linalg/src/decomp.js
var ZERO = [0n, 1n];
var ONE = [1n, 1n];
var isZero = ([n]) => n === 0n;
function* luPairs(A) {
  const m = A.length;
  const n = A[0]?.length ?? 0;
  const U = A.map((r) => r.map((x) => [...x]));
  const L = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => i === j ? ONE : ZERO));
  const perm = Array.from({ length: m }, (_, i) => i);
  let r = 0;
  for (let col = 0;col < n && r < m; col += 1) {
    let p = r;
    while (p < m && isZero(U[p][col]))
      p += 1;
    if (p === m)
      continue;
    if (p !== r) {
      [U[p], U[r]] = [U[r], U[p]];
      [perm[p], perm[r]] = [perm[r], perm[p]];
      for (let j = 0;j < r; j += 1)
        [L[p][j], L[r][j]] = [L[r][j], L[p][j]];
    }
    for (let i = r + 1;i < m; i += 1) {
      if (isZero(U[i][col]))
        continue;
      const f = divQ(U[i][col], U[r][col]);
      L[i][r] = f;
      for (let j = col;j < n; j += 1)
        U[i][j] = subQ(U[i][j], mulQ(f, U[r][j]));
    }
    r += 1;
    yield { step: "pivot", done: r, of: Math.min(m, n) };
  }
  return { perm, L, U };
}
function* ldlPairs(A) {
  const n = A.length;
  const L = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? ONE : ZERO));
  const D = new Array(n).fill(ZERO);
  for (let j = 0;j < n; j += 1) {
    let d = A[j][j];
    for (let k = 0;k < j; k += 1)
      d = subQ(d, mulQ(mulQ(L[j][k], L[j][k]), D[k]));
    D[j] = d;
    for (let i = j + 1;i < n; i += 1) {
      let s = A[i][j];
      for (let k = 0;k < j; k += 1)
        s = subQ(s, mulQ(mulQ(L[i][k], L[j][k]), D[k]));
      if (isZero(d)) {
        if (!isZero(s))
          return null;
        L[i][j] = ZERO;
      } else
        L[i][j] = divQ(s, d);
    }
    yield { step: "column", done: j + 1, of: n };
  }
  return { L, D };
}
function* gramSchmidtPairs(A) {
  const m = A.length;
  const n = A[0]?.length ?? 0;
  const col = (M, j) => M.map((row) => row[j]);
  const dot = (u, v) => u.reduce((s, x, i) => addQ(s, mulQ(x, v[i])), ZERO);
  const Qc = [];
  const N = [];
  const R = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? ONE : ZERO));
  for (let j = 0;j < n; j += 1) {
    let v = col(A, j);
    const a = v;
    for (let k = 0;k < j; k += 1) {
      if (isZero(N[k]))
        continue;
      const c = divQ(dot(Qc[k], a), N[k]);
      R[k][j] = c;
      if (!isZero(c))
        v = v.map((x, i) => subQ(x, mulQ(c, Qc[k][i])));
    }
    Qc.push(v);
    N.push(dot(v, v));
    yield { step: "column", done: j + 1, of: n };
  }
  const Q = Array.from({ length: m }, (_, i) => Qc.map((c) => c[i]));
  return { Q, R, normsSquared: N };
}
function multiplyPairs(A, B) {
  const m = A.length;
  const k = B.length;
  const n = B[0]?.length ?? 0;
  const out = [];
  for (let i = 0;i < m; i += 1) {
    const row = [];
    for (let j = 0;j < n; j += 1) {
      let num = 0n;
      let den = 1n;
      for (let t = 0;t < k; t += 1) {
        const [a, b] = A[i][t];
        if (a === 0n)
          continue;
        const [c, d] = B[t][j];
        if (c === 0n)
          continue;
        const dd = b * d;
        if (dd === den)
          num += a * c;
        else {
          num = num * dd + a * c * den;
          den *= dd;
        }
      }
      row.push(reduce(num, den));
    }
    out.push(row);
  }
  return out;
}
var transposePairs = (A) => A.length ? A[0].map((_, j) => A.map((r) => r[j])) : [];
var identityPairs = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? ONE : ZERO));
function* powerPairs(A, k) {
  let result = identityPairs(A.length);
  let base = A;
  let e = BigInt(k);
  const steps = e.toString(2).length;
  let done = 0;
  while (e > 0n) {
    if (e & 1n)
      result = multiplyPairs(result, base);
    e >>= 1n;
    if (e > 0n)
      base = multiplyPairs(base, base);
    done += 1;
    yield { step: "square", done, of: steps };
  }
  return result;
}
function requireIntegers(A) {
  return A.map((row) => row.map(([n, d]) => {
    if (d !== 1n)
      throw new RangeError("Hermite and Smith forms need integer entries");
    return n;
  }));
}
var idInt = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1n : 0n));
function egcd(a, b) {
  let [r0, r1, s0, s1, t0, t1] = [a, b, 1n, 0n, 0n, 1n];
  while (r1 !== 0n) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  return r0 < 0n ? [-r0, -s0, -t0] : [r0, s0, t0];
}
var fdiv = (a, b) => {
  const q = a / b;
  return a % b !== 0n && a < 0n !== b < 0n ? q - 1n : q;
};
function hermiteInts(A0) {
  const A = requireIntegers(A0).map((r) => [...r]);
  const m = A.length;
  const n = A[0]?.length ?? 0;
  const U = idInt(m);
  const rowOp = (i, j, a, b, c, d) => {
    for (const M of [A, U]) {
      const ri = M[i];
      const rj = M[j];
      for (let k = 0;k < ri.length; k += 1) {
        const x = ri[k];
        const y = rj[k];
        ri[k] = a * x + b * y;
        rj[k] = c * x + d * y;
      }
    }
  };
  const pivots = [];
  let r = 0;
  for (let col = 0;col < n && r < m; col += 1) {
    for (let i = r + 1;i < m; i += 1) {
      if (A[i][col] === 0n)
        continue;
      const [g, x, y] = egcd(A[r][col], A[i][col]);
      const a = A[r][col] / g;
      const b = A[i][col] / g;
      rowOp(r, i, x, y, -b, a);
    }
    if (A[r][col] === 0n)
      continue;
    if (A[r][col] < 0n)
      for (const M of [A, U])
        M[r] = M[r].map((v) => -v);
    for (let i = 0;i < r; i += 1) {
      const q = fdiv(A[i][col], A[r][col]);
      if (q !== 0n)
        for (const M of [A, U])
          M[i] = M[i].map((v, k) => v - q * M[r][k]);
    }
    pivots.push(col);
    r += 1;
  }
  return { H: A, U, pivots };
}
function smithInts(A0) {
  const A = requireIntegers(A0).map((r) => [...r]);
  const m = A.length;
  const n = A[0]?.length ?? 0;
  const U = idInt(m);
  const V = idInt(n);
  const rows = (i, j, a, b, c, d) => {
    for (const M of [A, U]) {
      const ri = M[i];
      const rj = M[j];
      for (let k = 0;k < ri.length; k += 1) {
        const x = ri[k];
        const y = rj[k];
        ri[k] = a * x + b * y;
        rj[k] = c * x + d * y;
      }
    }
  };
  const cols = (i, j, a, b, c, d) => {
    for (const M of [A, V]) {
      for (const row of M) {
        const x = row[i];
        const y = row[j];
        row[i] = a * x + b * y;
        row[j] = c * x + d * y;
      }
    }
  };
  const k = Math.min(m, n);
  for (let t = 0;t < k; t += 1) {
    for (;; ) {
      let bi = -1;
      let bj = -1;
      for (let i = t;i < m; i += 1)
        for (let j = t;j < n; j += 1) {
          if (A[i][j] !== 0n && (bi < 0 || abs3(A[i][j]) < abs3(A[bi][bj]))) {
            bi = i;
            bj = j;
          }
        }
      if (bi < 0)
        return finish();
      if (bi !== t)
        rows(t, bi, 0n, 1n, 1n, 0n);
      if (bj !== t)
        cols(t, bj, 0n, 1n, 1n, 0n);
      let clean = true;
      for (let i = t + 1;i < m; i += 1) {
        if (A[i][t] === 0n)
          continue;
        if (A[i][t] % A[t][t] === 0n) {
          rows(t, i, 1n, 0n, -(A[i][t] / A[t][t]), 1n);
          continue;
        }
        const [g, x, y] = egcd(A[t][t], A[i][t]);
        const a = A[t][t] / g;
        const b = A[i][t] / g;
        rows(t, i, x, y, -b, a);
      }
      for (let j = t + 1;j < n; j += 1) {
        if (A[t][j] === 0n)
          continue;
        if (A[t][j] % A[t][t] === 0n) {
          cols(t, j, 1n, 0n, -(A[t][j] / A[t][t]), 1n);
          continue;
        }
        const [g, x, y] = egcd(A[t][t], A[t][j]);
        const a = A[t][t] / g;
        const b = A[t][j] / g;
        cols(t, j, x, y, -b, a);
      }
      for (let i = t + 1;i < m; i += 1)
        if (A[i][t] !== 0n)
          clean = false;
      if (!clean)
        continue;
      let bad = -1;
      for (let i = t + 1;i < m && bad < 0; i += 1)
        for (let j = t + 1;j < n; j += 1) {
          if (A[i][j] % A[t][t] !== 0n) {
            bad = i;
            break;
          }
        }
      if (bad < 0)
        break;
      rows(t, bad, 1n, 1n, 0n, 1n);
    }
  }
  return finish();
  function finish() {
    for (let t = 0;t < k; t += 1)
      if (A[t][t] < 0n)
        for (const M of [A, U])
          M[t] = M[t].map((v) => -v);
    return { S: A, U, V, diagonal: Array.from({ length: k }, (_, t) => A[t][t]) };
  }
}

// ../shelf/linalg/src/spectral.js
function* eigenExact(pairs) {
  const cp = yield* charpolyModular(pairs);
  const factors = [];
  for (const { factor, multiplicity } of squareFree5(fromPairs(cp))) {
    const roots = isolate2(factor);
    factors.push({ factor, multiplicity, roots, complexCount: degree(factor) - roots.length });
    yield { step: "factor", done: factors.length, of: factors.length };
  }
  const real = [];
  const complex = [];
  let complexCertified = true;
  for (const f of factors) {
    for (const r of f.roots)
      real.push({ value: r, multiplicity: f.multiplicity });
    const zs = certifyComplexRoots2(f.factor, f.complexCount);
    if (zs === null)
      complexCertified = false;
    else
      for (const z of zs)
        complex.push({ value: z, multiplicity: f.multiplicity });
  }
  real.sort((a, b) => cmpReal(a.value, b.value));
  return { charpoly: cp, factors, real, complex, complexCertified, complexCount: factors.reduce((s, f) => s + f.complexCount * f.multiplicity, 0) };
}
function cmpReal(a, b) {
  for (let bits = 8;bits < 4096; bits *= 2) {
    const [al, ah] = [a.refine(bits).lo, a.hi];
    const [bl, bh] = [b.refine(bits).lo, b.hi];
    if (lt(ah, bl) || eq(ah, bl) && !(eq(al, ah) && eq(bl, bh)))
      return -1;
    if (lt(bh, al) || eq(bh, al) && !(eq(al, ah) && eq(bl, bh)))
      return 1;
    if (eq(al, ah) && eq(bl, bh) && eq(al, bl))
      return 0;
  }
  return 0;
}
var lt = ([a, b], [c, d]) => a * d < c * b;
var eq = ([a, b], [c, d]) => a * d === c * b;
function* singularExact(pairs) {
  const m = pairs.length;
  const n = pairs[0]?.length ?? 0;
  const At = transposePairs(pairs);
  const G = m <= n ? multiplyPairs(pairs, At) : multiplyPairs(At, pairs);
  const cp = yield* charpolyModular(G);
  const ys = [];
  for (let { factor, multiplicity } of squareFree5(fromPairs(cp))) {
    for (const r of isolate2(factor))
      ys.push({ y: r, factor, multiplicity });
  }
  ys.sort((a, b) => cmpReal(a.y, b.y));
  for (let bits = 16;; bits *= 2) {
    ys.forEach((e) => e.y.refine(bits));
    if (ys.every((e, i) => i === 0 || lt(ys[i - 1].y.hi, e.y.lo) || ys[i - 1].y.isRational && e.y.isRational))
      break;
    if (bits > 1 << 12)
      break;
  }
  const out = [];
  ys.forEach(({ y, factor, multiplicity }, i) => {
    if (y.isRational) {
      const [a, b] = y.rational;
      if (a === 0n)
        return out.push({ value: AlgebraicReal2.rational([0n, 1n]), multiplicity });
      const ra = sqrtFloor(a * b);
      if (ra * ra === a * b)
        return out.push({ value: AlgebraicReal2.rational(reduce(ra, b)), multiplicity });
    }
    const h = [];
    factor.forEach((c, k) => {
      h[2 * k] = c;
      if (k < factor.length - 1)
        h[2 * k + 1] = 0n;
    });
    const lo2 = y.isRational ? y.rational : y.lo;
    const hi2 = y.isRational ? y.rational : y.hi;
    const prev = i > 0 ? ys[i - 1].y.isRational ? ys[i - 1].y.rational : ys[i - 1].y.hi : [0n, 1n];
    const next = i + 1 < ys.length ? ys[i + 1].y.isRational ? ys[i + 1].y.rational : ys[i + 1].y.lo : null;
    for (let k = 8n;; k *= 2n) {
      const S = 4n ** k;
      const lo = reduce(sqrtFloor(lo2[0] * S / lo2[1]), 2n ** k);
      let hn = sqrtFloor((hi2[0] * S + hi2[1] - 1n) / hi2[1]);
      if (hn * hn * hi2[1] < hi2[0] * S)
        hn += 1n;
      const hi = reduce(hn, 2n ** k);
      const sq = ([a, b]) => [a * a, b * b];
      const okLo = !lt(sq(lo), prev) && (lo[0] > 0n || prev[0] === 0n);
      const okHi = next === null || !lt(next, sq(hi));
      const strict = !eq(sq(lo), lo2) || !y.isRational;
      if (okLo && okHi && strict && signAt(h, lo) !== 0 && signAt(h, hi) !== 0) {
        out.push({ value: new AlgebraicReal2(h, lo, hi), multiplicity });
        return;
      }
      if (k > 4096n)
        throw new Error("singular value isolation failed");
    }
  });
  out.sort((a, b) => -cmpReal(a.value, b.value));
  return out;
}

// ../shelf/linalg/src/structure.js
var Z2 = [0n, 1n];
var ONE2 = [1n, 1n];
function* invariantFactorsPairs(A) {
  const n = A.length;
  const M = A.map((row, i) => row.map((a, j) => i === j ? trimQ([[-a[0], a[1]], ONE2]) : trimQ([[-a[0], a[1]]])));
  const swapRows = (i, j) => [M[i], M[j]] = [M[j], M[i]];
  const swapCols = (i, j) => M.forEach((row) => [row[i], row[j]] = [row[j], row[i]]);
  for (let t = 0;t < n; t += 1) {
    for (;; ) {
      let bi = -1;
      let bj = -1;
      for (let i = t;i < n; i += 1)
        for (let j = t;j < n; j += 1) {
          if (!isZeroPoly2(M[i][j]) && (bi < 0 || degQ(M[i][j]) < degQ(M[bi][bj]))) {
            bi = i;
            bj = j;
          }
        }
      if (bi < 0)
        break;
      if (bi !== t)
        swapRows(t, bi);
      if (bj !== t)
        swapCols(t, bj);
      const p = M[t][t];
      let dirty = false;
      for (let i = t + 1;i < n; i += 1) {
        if (isZeroPoly2(M[i][t]))
          continue;
        const [q] = divmodP(M[i][t], p);
        for (let j = t;j < n; j += 1)
          M[i][j] = subP(M[i][j], mulP(q, M[t][j]));
        if (!isZeroPoly2(M[i][t]))
          dirty = true;
      }
      for (let j = t + 1;j < n; j += 1) {
        if (isZeroPoly2(M[t][j]))
          continue;
        const [q] = divmodP(M[t][j], p);
        for (let i = t;i < n; i += 1)
          M[i][j] = subP(M[i][j], mulP(q, M[i][t]));
        if (!isZeroPoly2(M[t][j]))
          dirty = true;
      }
      if (dirty)
        continue;
      let bad = -1;
      for (let i = t + 1;i < n && bad < 0; i += 1)
        for (let j = t + 1;j < n; j += 1) {
          if (!isZeroPoly2(modP(M[i][j], p))) {
            bad = i;
            break;
          }
        }
      if (bad < 0)
        break;
      for (let j = t;j < n; j += 1)
        M[t][j] = addP(M[t][j], M[bad][j]);
    }
    yield { step: "smith", done: t + 1, of: n };
  }
  return M.map((row, i) => monicP(row[i]));
}
function companionPairs(p) {
  const k = p.length - 1;
  return Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => {
    if (j === k - 1)
      return [-p[i][0], p[i][1]];
    return i === j + 1 ? ONE2 : Z2;
  }));
}
function blockDiag(blocks) {
  const n = blocks.reduce((s, b) => s + b.length, 0);
  const out = Array.from({ length: n }, () => new Array(n).fill(Z2));
  let o = 0;
  for (const b of blocks) {
    b.forEach((row, i) => row.forEach((x, j) => out[o + i][o + j] = x));
    o += b.length;
  }
  return out;
}
function hornerReal(p, X) {
  let acc = [Z2, Z2];
  for (let i = p.length - 1;i >= 0; i -= 1)
    acc = ivAdd(ivMul(acc, X), [[p[i], 1n], [p[i], 1n]]);
  return acc;
}
var excludesZero = ([lo, hi]) => lo[0] > 0n || hi[0] < 0n;
function isRootOf(value, h) {
  const g = polyGcd(h, value.poly);
  if (degree(g) < 1)
    return false;
  if (degree(g) === degree(value.poly))
    return true;
  const q = divide(value.poly, g);
  for (let bits = 16;bits < 1 << 14; bits *= 2) {
    value.refine(bits);
    if (value instanceof ComplexAlgebraic2) {
      const box = [value.re, value.im];
      const [gr, gi] = hornerBox(g, box);
      if (excludesZero(gr) || excludesZero(gi))
        return false;
      const [qr, qi] = hornerBox(q, box);
      if (excludesZero(qr) || excludesZero(qi))
        return true;
    } else {
      if (value.isRational)
        return evalP(g.map((c) => [c, 1n]), value.rational)[0] === 0n;
      const X = [value.lo, value.hi];
      if (excludesZero(hornerReal(g, X)))
        return false;
      if (excludesZero(hornerReal(q, X)))
        return true;
    }
  }
  throw new Error("isRootOf: could not separate (should not happen for square-free input)");
}
function jordanStructure(invariant, eigen) {
  const parts = invariant.filter((d) => degQ(d) > 0).flatMap((d) => squareFree5(toIntPoly(d)).map(({ factor, multiplicity }) => ({ factor, size: multiplicity })));
  return eigen.map(({ value, multiplicity }) => {
    const sizes = parts.filter((p) => isRootOf(value, p.factor)).map((p) => p.size).sort((a, b) => b - a);
    if (sizes.reduce((s, k) => s + k, 0) !== multiplicity)
      throw new Error("Jordan structure does not add up");
    return { value, multiplicity, blocks: sizes };
  });
}
var rankOf = (cols, n) => cols.length ? run(rrefPairs(Array.from({ length: n }, (_, i) => cols.map((c) => c[i])), cols.length)).pivots.length : 0;
var matVec = (M, v) => M.map((row) => row.reduce((s, x, j) => addQ(s, mulQ(x, v[j])), Z2));
function jordanChains(A, lambda, multiplicity) {
  const n = A.length;
  const N = A.map((row, i) => row.map((x, j) => i === j ? subQ(x, lambda) : x));
  const kernels = [[]];
  let Nk = N;
  for (let k = 1;; k += 1) {
    const { rows, pivots } = run(rrefPairs(Nk, n));
    const basis = nullBasis(rows, pivots, n);
    kernels.push(basis);
    if (basis.length >= multiplicity || k > n)
      break;
    Nk = multiplyPairs(Nk, N);
  }
  const s = kernels.length - 1;
  const chains = [];
  for (let k = s;k >= 1; k -= 1) {
    const level = chains.flatMap((c) => c.size > k ? [c.chain[k - 1]] : []);
    const span = [...kernels[k - 1], ...level];
    let r = rankOf(span, n);
    for (const v of kernels[k]) {
      const r2 = rankOf([...span, v], n);
      if (r2 === r)
        continue;
      span.push(v);
      r = r2;
      const chain = [v];
      for (let i = 1;i < k; i += 1)
        chain.unshift(matVec(N, chain[0]));
      chains.push({ size: k, chain });
    }
  }
  return chains.sort((a, b) => b.size - a.size);
}
function adjugatePolys(A) {
  const n = A.length;
  const Bs = [];
  let B = A.map((row, i) => row.map((_, j) => i === j ? ONE2 : Z2));
  Bs.push(B);
  for (let k = 1;k < n; k += 1) {
    const AB = multiplyPairs(A, B);
    let tr = Z2;
    for (let i = 0;i < n; i += 1)
      tr = addQ(tr, AB[i][i]);
    const c = reduce(-tr[0], tr[1] * BigInt(k));
    B = AB.map((row, i) => row.map((x, j) => i === j ? addQ(x, c) : x));
    Bs.push(B);
  }
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => trimQ(Bs.map((Bk) => Bk[i][j]).reverse())));
}

class AlgebraicVector2 {
  constructor(lambda, entries) {
    this.lambda = lambda;
    this.entries = entries;
  }
  toStrings(v = "λ") {
    return this.entries.map((p) => formatP(p, v));
  }
  approximate(bits = 53) {
    const l = this.lambda;
    if (l instanceof ComplexAlgebraic2)
      throw new Error("approximate: complex eigenvalue, use toNumbers()");
    l.refine(bits + 16);
    const mid = reduce(l.lo[0] * l.hi[1] + l.hi[0] * l.lo[1], 2n * l.lo[1] * l.hi[1]);
    return Matrix2.fromPairs(this.entries.map((p) => [evalP(p, mid)]));
  }
  toNumbers() {
    const l = this.lambda;
    if (l instanceof ComplexAlgebraic2) {
      const z = l.toNumbers();
      return this.entries.map((p) => {
        let re = 0;
        let im = 0;
        for (let i = p.length - 1;i >= 0; i -= 1)
          [re, im] = [re * z.re - im * z.im + pairToNumber(...p[i]), re * z.im + im * z.re];
        return { re, im };
      });
    }
    const x = l.toNumber();
    return this.entries.map((p) => p.reduceRight((s, c) => s * x + pairToNumber(...c), 0));
  }
}
function algebraicEigenvector(adj, value) {
  const g = value.poly.map((c) => [c, 1n]);
  const n = adj.length;
  for (let j = 0;j < n; j += 1) {
    const col = adj.map((row) => modP(row[j], g));
    let G = g;
    for (const e of col)
      G = gcdP(G, e);
    if (degQ(G) >= 1 && isRootOf(value, toIntPoly(G)))
      continue;
    return new AlgebraicVector2(value, col);
  }
  return null;
}
function* structurePairs(A, eigen) {
  const invariant = yield* invariantFactorsPairs(A);
  const nontrivial = invariant.filter((d) => degQ(d) > 0);
  const minimal = nontrivial[nontrivial.length - 1] ?? [ONE2];
  const rational = blockDiag(nontrivial.map(companionPairs));
  const all = [...eigen.real, ...eigen.complex.filter((c) => c.value)];
  const jordan = jordanStructure(invariant, all);
  let J = null;
  let P = null;
  const allRational = eigen.complexCount === 0 && eigen.real.every((e) => e.value.isRational);
  if (allRational) {
    const blocks = [];
    const cols = [];
    for (const { value, multiplicity } of eigen.real) {
      const lam = value.rational;
      for (const { size, chain } of jordanChains(A, lam, multiplicity)) {
        blocks.push(Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => i === j ? lam : j === i + 1 ? ONE2 : Z2)));
        cols.push(...chain);
      }
    }
    J = blockDiag(blocks);
    P = Array.from({ length: A.length }, (_, i) => cols.map((c) => c[i]));
  }
  return { invariant, minimal, rational, jordan, J, P };
}

// ../shelf/linalg/src/expm.js
var Z3 = [0n, 1n];
function normInfPairs(A) {
  let best = Z3;
  for (const row of A) {
    let s = Z3;
    for (const [n, d] of row)
      s = addQ(s, [abs3(n), d]);
    if (s[0] * best[1] > best[0] * s[1])
      best = s;
  }
  return best;
}
function ivMatMul(X, Y, bits) {
  const n = X.length;
  return X.map((row, i) => Y[0].map((_, j) => {
    let acc = [Z3, Z3];
    for (let k = 0;k < n; k += 1)
      acc = ivAdd(acc, ivMul(X[i][k], Y[k][j]));
    return outward(acc, bits);
  }));
}
function* expmPairs(A, bits = 53) {
  const n = A.length;
  const norm = normInfPairs(A);
  const normF = pairToNumber(...norm);
  let s = 0;
  while (normF / 2 ** s > 0.5)
    s += 1;
  let work = bits + 8 + s + Math.ceil(normF * 1.45) + Math.ceil(Math.log2(n + 1)) * (s + 1);
  for (let attempt = 0;attempt < 4; attempt += 1) {
    const scale = 2n ** BigInt(s);
    const B = A.map((row) => row.map(([a, d]) => reduce(a, d * scale)));
    const Bnorm = reduce(norm[0], norm[1] * scale);
    let K = 1;
    let tail = 2 * pairToNumber(...Bnorm) ** 2 / 2;
    while (tail > 2 ** -(work + 2) && K < 400) {
      K += 1;
      tail *= pairToNumber(...Bnorm) / (K + 1);
    }
    const I = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? [[1n, 1n], [1n, 1n]] : [Z3, Z3]));
    const Bi = B.map((row) => row.map((x) => [x, x]));
    let term = I;
    let sum = I;
    for (let k = 1;k <= K; k += 1) {
      term = ivMatMul(term, Bi, work).map((row) => row.map(([lo, hi]) => outward([reduce(lo[0], lo[1] * BigInt(k)), reduce(hi[0], hi[1] * BigInt(k))], work)));
      sum = sum.map((row, i) => row.map((x, j) => ivAdd(x, term[i][j])));
      if (k % 4 === 0)
        yield { step: "taylor", done: k, of: K + s };
    }
    let t = [2n, 1n];
    for (let k = 1;k <= K + 1; k += 1)
      t = mulQ(t, reduce(Bnorm[0], Bnorm[1] * BigInt(k)));
    const T = outward([[-t[0], t[1]], t], work);
    let E = sum.map((row) => row.map((x) => outward(ivAdd(x, T), work)));
    for (let k = 0;k < s; k += 1) {
      E = ivMatMul(E, E, work);
      yield { step: "square", done: K + k + 1, of: K + s };
    }
    const widest = Math.max(...E.flat().map(([lo, hi]) => pairToNumber(hi[0] * lo[1] - lo[0] * hi[1], hi[1] * lo[1])));
    if (widest <= 2 ** -bits)
      return E;
    work += Math.ceil(Math.log2(widest / 2 ** -bits)) + 8;
  }
  throw new Error("expm: could not reach the requested width");
}
function expmFloat(rows) {
  const n = rows.length;
  const norm = Math.max(0, ...rows.map((r) => r.reduce((s, x) => s + Math.abs(x), 0)));
  let s = 0;
  while (norm / 2 ** s > 0.5)
    s += 1;
  const B = rows.map((r) => r.map((x) => x / 2 ** s));
  const mul = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((acc, x, k) => acc + x * Y[k][j], 0)));
  let term = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
  let sum = term.map((r) => [...r]);
  for (let k = 1;k <= 18; k += 1) {
    term = mul(term, B).map((r) => r.map((x) => x / k));
    sum = sum.map((r, i) => r.map((x, j) => x + term[i][j]));
  }
  for (let k = 0;k < s; k += 1)
    sum = mul(sum, sum);
  return sum;
}
// ../shelf/linalg/src/field.js
function rref(input, field, { columns = input[0]?.length ?? 0, undecided } = {}) {
  const rows = input.map((row) => [...row]);
  const pivots = [];
  let r = 0;
  for (let col = 0;col < columns && r < rows.length; col += 1) {
    let found = -1;
    let unsure = false;
    for (let i = r;i < rows.length; i += 1) {
      const sign = field.sign(rows[i][col]);
      if (sign === 1) {
        found = i;
        break;
      }
      if (sign === null)
        unsure = true;
    }
    if (found < 0) {
      if (unsure)
        undecided?.(r, col);
      continue;
    }
    [rows[r], rows[found]] = [rows[found], rows[r]];
    const pivot = rows[r][col];
    rows[r] = rows[r].map((x, j) => j === col ? field.one : j < col ? field.zero : field.div(x, pivot));
    for (let i = 0;i < rows.length; i += 1) {
      if (i === r)
        continue;
      const f = rows[i][col];
      if (field.sign(f) === 0)
        continue;
      rows[i] = rows[i].map((x, j) => j === col ? field.zero : field.sub(x, field.mul(f, rows[r][j])));
    }
    pivots.push(col);
    r += 1;
  }
  return { rows, pivots };
}
function det(m, field, options) {
  const n = m.length;
  if (n === 0)
    return field.one;
  if (n <= 5)
    return expand(m, field);
  const rows = m.map((row) => [...row]);
  let result = field.one;
  for (let col = 0;col < n; col += 1) {
    let found = -1;
    let unsure = false;
    for (let i = col;i < n; i += 1) {
      const sign = field.sign(rows[i][col]);
      if (sign === 1) {
        found = i;
        break;
      }
      if (sign === null)
        unsure = true;
    }
    if (found < 0) {
      if (unsure)
        options?.undecided?.(col, col);
      return field.zero;
    }
    if (found !== col) {
      [rows[col], rows[found]] = [rows[found], rows[col]];
      result = field.neg(result);
    }
    result = field.mul(result, rows[col][col]);
    for (let i = col + 1;i < n; i += 1) {
      const f = field.div(rows[i][col], rows[col][col]);
      for (let j = col;j < n; j += 1)
        rows[i][j] = field.sub(rows[i][j], field.mul(f, rows[col][j]));
    }
  }
  return result;
}
function expand(m, field) {
  const n = m.length;
  if (n === 1)
    return m[0][0];
  if (n === 2)
    return field.sub(field.mul(m[0][0], m[1][1]), field.mul(m[0][1], m[1][0]));
  let total = field.zero;
  for (let j = 0;j < n; j += 1) {
    if (field.sign(m[0][j]) === 0)
      continue;
    const minor = m.slice(1).map((row) => row.filter((_, k) => k !== j));
    const term = field.mul(m[0][j], expand(minor, field));
    total = j % 2 === 0 ? field.add(total, term) : field.sub(total, term);
  }
  return total;
}
var transpose = (m) => m.length ? m[0].map((_, j) => m.map((row) => row[j])) : [];
function multiply(a, b, field) {
  return a.map((row) => b[0].map((_, j) => row.reduce((total, x, k) => field.add(total, field.mul(x, b[k][j])), field.zero)));
}
var identity = (n, field) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? field.one : field.zero));
function inverse(m, field, options) {
  const n = m.length;
  const wide = m.map((row, i) => [...row, ...identity(n, field)[i]]);
  const { rows, pivots } = rref(wide, field, { ...options, columns: n });
  if (pivots.length < n)
    return null;
  return rows.map((row) => row.slice(n));
}
var rationalField = {
  zero: Rational.zero,
  one: Rational.one,
  add: (a, b) => a.add(b),
  sub: (a, b) => a.subtract(b),
  mul: (a, b) => a.multiply(b),
  div: (a, b) => a.divide(b),
  neg: (a) => a.negate(),
  sign: (a) => a.numerator === 0n ? 0 : 1
};
var intervalField = {
  zero: new RationalInterval(0, 0),
  one: new RationalInterval(1, 1),
  add: (a, b) => a.add(b),
  sub: (a, b) => a.subtract(b),
  mul: (a, b) => a.multiply(b),
  div: (a, b) => a.divide(b),
  neg: (a) => a.negate(),
  sign: (a) => !a.containsZero() ? 1 : a.low.numerator === 0n && a.high.numerator === 0n ? 0 : null
};
var algebraicField = {
  get zero() {
    return fromRational3([0n, 1n]);
  },
  get one() {
    return fromRational3([1n, 1n]);
  },
  add: (a, b) => add4(a, b),
  sub: (a, b) => sub4(a, b),
  mul: (a, b) => mul4(a, b),
  div: (a, b) => div3(a, b),
  neg: (a) => neg3(a),
  sign: (a) => sign2(a) === 0 ? 0 : 1
};

// ../shelf/linalg/src/extended.js
var M = (x) => x instanceof Matrix2 ? x : Matrix2.from(x);
var Q = (p) => fromRational3(p);
var ZERO2 = [0n, 1n];
function numberFieldOps2(K) {
  return {
    zero: K.zero,
    one: K.one,
    add: (a, b) => a.add(b),
    sub: (a, b) => a.sub(b),
    mul: (a, b) => a.mul(b),
    div: (a, b) => a.div(b),
    neg: (a) => a.neg(),
    sign: (a) => a.isZero() ? 0 : 1
  };
}
function nullBasis2(rows, pivots, n, F) {
  const basis = [];
  const isPivot = new Set(pivots);
  for (let free = 0;free < n; free += 1) {
    if (isPivot.has(free))
      continue;
    const v = Array.from({ length: n }, () => F.zero);
    v[free] = F.one;
    pivots.forEach((col, r) => {
      v[col] = F.neg(rows[r][free]);
    });
    basis.push(v);
  }
  return basis;
}
function fieldOf(value) {
  const m = minimalPolynomial2(value);
  if (m.length === 2)
    return null;
  return new NumberField2(m, { name: "λ", root: value, check: false });
}
function shifted(pairs, K) {
  return pairs.map((row, i) => row.map((x, j) => i === j ? K.of(x).sub(K.gen) : K.of(x)));
}
function eigenspace2(pairs, value) {
  const K = fieldOf(value);
  if (!K)
    throw new RangeError("eigenspace: the eigenvalue is rational; use the rational null space");
  const F = numberFieldOps2(K);
  const n = pairs.length;
  const { rows, pivots } = rref(shifted(pairs, K), F);
  return nullBasis2(rows, pivots, n, F).map((v) => new AlgebraicVector2(value, v.map((e) => padded(e.c, K.n))));
}
var padded = (c, n) => Array.from({ length: Math.max(1, Math.min(n, c.length)) }, (_, i) => c[i] ?? ZERO2);
var matVec2 = (A, v, F) => A.map((row) => row.reduce((s, x, j) => F.add(s, F.mul(x, v[j])), F.zero));
var matMul = (A, B, F) => A.map((row) => B[0].map((_, j) => row.reduce((s, x, k) => F.add(s, F.mul(x, B[k][j])), F.zero)));
var rankOf2 = (vectors, F) => vectors.length ? rref(vectors, F).pivots.length : 0;
function chainsOver(N, multiplicity, F) {
  const n = N.length;
  const kernels = [[]];
  let Nk = N;
  for (let k = 1;; k += 1) {
    const { rows, pivots } = rref(Nk, F);
    const basis = nullBasis2(rows, pivots, n, F);
    kernels.push(basis);
    if (basis.length >= multiplicity || k > n)
      break;
    Nk = matMul(Nk, N, F);
  }
  const chains = [];
  for (let k = kernels.length - 1;k >= 1; k -= 1) {
    const level = chains.flatMap((c) => c.size > k ? [c.chain[k - 1]] : []);
    const span = [...kernels[k - 1], ...level];
    let r = rankOf2(span, F);
    for (const v of kernels[k]) {
      const r2 = rankOf2([...span, v], F);
      if (r2 === r)
        continue;
      span.push(v);
      r = r2;
      const chain = [v];
      for (let i = 1;i < k; i += 1)
        chain.unshift(matVec2(N, chain[0], F));
      chains.push({ size: k, chain });
    }
  }
  return chains.sort((a, b) => b.size - a.size);
}
function jordanAlgebraic2(pairs, eigen) {
  if (!eigen.complexCertified)
    return null;
  const n = pairs.length;
  const blocks = [];
  const columns = [];
  const rationalOps = { zero: ZERO2, one: [1n, 1n] };
  for (const { value, multiplicity } of [...eigen.real, ...eigen.complex]) {
    const K = fieldOf(value) ?? new NumberField2([0n, 1n], { check: false });
    const F = numberFieldOps2(K);
    const lam = K.n === 1 ? K.of(value.rational ?? rationalOf2(value)) : K.gen;
    const N = pairs.map((row, i) => row.map((x, j) => i === j ? K.of(x).sub(lam) : K.of(x)));
    const out = (e) => K.n === 1 ? Q(e.c[0] ?? rationalOps.zero) : e.toAlgebraic();
    for (const { size, chain } of chainsOver(N, multiplicity, F)) {
      blocks.push({ value: simplify4(value), size });
      for (const v of chain)
        columns.push(v.map(out));
    }
  }
  if (columns.length !== n)
    return null;
  const zero = Q(ZERO2);
  const one = Q([1n, 1n]);
  const J = Array.from({ length: n }, () => Array.from({ length: n }, () => zero));
  let at = 0;
  for (const { value, size } of blocks) {
    for (let i = 0;i < size; i += 1) {
      J[at + i][at + i] = value;
      if (i + 1 < size)
        J[at + i][at + i + 1] = one;
    }
    at += size;
  }
  const P = Array.from({ length: n }, (_, i) => columns.map((c) => c[i]));
  return { J, P };
}
var absQ = ([a, b]) => [a < 0n ? -a : a, b];
var addQ2 = ([a, b], [c, d]) => [a * d + c * b, b * d];
var ltQ = ([a, b], [c, d]) => a * d < c * b;
function exactNorm(A, p, singular) {
  const pairs = A.pairs();
  if (p === 1 || p === "inf") {
    const lines = p === 1 ? pairs[0].map((_, j) => pairs.map((row) => row[j])) : pairs;
    let best = ZERO2;
    for (const line of lines) {
      const s = line.reduce((t, x) => addQ2(t, absQ(x)), ZERO2);
      if (ltQ(best, s))
        best = s;
    }
    return Q(best);
  }
  if (p === "fro") {
    const s = pairs.flat().reduce((t, [a, b]) => addQ2(t, [a * a, b * b]), ZERO2);
    return sqrt6(Q(s));
  }
  if (p === 2)
    return singular[0]?.value ?? Q(ZERO2);
  throw new RangeError('norm: p must be 1, 2, "inf" or "fro"');
}
function floatNorm(A, p) {
  const a = A.toNumbers();
  if (p === 1)
    return Math.max(...a[0].map((_, j) => a.reduce((s, row) => s + Math.abs(row[j]), 0)));
  if (p === "inf")
    return Math.max(...a.map((row) => row.reduce((s, x) => s + Math.abs(x), 0)));
  if (p === "fro")
    return Math.hypot(...a.flat());
  if (p === 2)
    return svdFloat(A.float(), A.rows, A.cols).s[0] ?? 0;
  throw new RangeError('norm: p must be 1, 2, "inf" or "fro"');
}
function norm2(input, p = 2) {
  const A = M(input);
  return new Refinement2(() => ({ value: floatNorm(A, p), trust: "good" }), function* () {
    const singular = p === 2 ? yield* singularExact(A.pairs()) : null;
    return { value: exactNorm(A, p, singular), via: p === 2 ? "singular-values" : "exact" };
  });
}
function cond2(input, p = 2) {
  const A = M(input);
  if (!A.isSquare)
    throw new RangeError(`cond needs a square matrix, got ${A.rows}×${A.cols}`);
  return new Refinement2(() => {
    const s = svdFloat(A.float(), A.rows, A.cols).s;
    if (p === 2)
      return { value: s[s.length - 1] > 0 ? s[0] / s[s.length - 1] : Infinity, trust: "rough" };
    return { value: null, trust: "unsure" };
  }, function* () {
    if (p === 2) {
      const singular = yield* singularExact(A.pairs());
      const last = singular[singular.length - 1].value;
      if (isZero3(last))
        return { value: Infinity, via: "singular-values" };
      return { value: div3(singular[0].value, last), via: "singular-values" };
    }
    const inv = yield* inverseOf(A);
    if (!inv)
      return { value: Infinity, via: "inverse" };
    return { value: mul4(exactNorm(A, p), exactNorm(inv, p)), via: "inverse" };
  });
}
function* inverseOf(A) {
  for (const s of inverse3(A).stages()) {
    if (s.stage === "progress")
      yield s;
    else if (s.exact)
      return s.value;
  }
  return null;
}
function symmetric(A, name) {
  if (!A.isSquare || !A.equals(A.transpose()))
    throw new RangeError(`${name} needs a symmetric matrix`);
}
function variations(coeffs) {
  let count = 0;
  let last = 0;
  for (const c of coeffs) {
    const s = c > 0n ? 1 : c < 0n ? -1 : 0;
    if (s === 0)
      continue;
    if (last !== 0 && s !== last)
      count += 1;
    last = s;
  }
  return count;
}
function definiteness2(input) {
  const A = M(input);
  symmetric(A, "definiteness");
  const n = A.rows;
  return new Refinement2(() => ({ value: null, trust: "unsure" }), function* () {
    const cp = fromPairs(yield* charpolyModular(A.pairs()));
    let zero = 0;
    while (zero < cp.length - 1 && cp[zero] === 0n)
      zero += 1;
    const rest = cp.slice(zero);
    const positive = variations(rest);
    const negative = n - zero - positive;
    const kind = n === zero ? "zero" : negative === 0 ? zero ? "positive-semidefinite" : "positive-definite" : positive === 0 ? zero ? "negative-semidefinite" : "negative-definite" : "indefinite";
    return { value: { kind, positive, negative, zero }, via: "descartes" };
  });
}
function cholesky2(input) {
  const A = M(input);
  symmetric(A, "cholesky");
  const n = A.rows;
  return new Refinement2(() => {
    const a = A.toNumbers();
    const L = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let j = 0;j < n; j += 1) {
      let d = a[j][j];
      for (let k = 0;k < j; k += 1)
        d -= L[j][k] ** 2;
      if (!(d > 0))
        return { value: null, trust: "unsure" };
      L[j][j] = Math.sqrt(d);
      for (let i = j + 1;i < n; i += 1) {
        let s = a[i][j];
        for (let k = 0;k < j; k += 1)
          s -= L[i][k] * L[j][k];
        L[i][j] = s / L[j][j];
      }
    }
    return { value: { L }, trust: "good" };
  }, function* () {
    const a = A.pairs();
    const sub = ([p, q], [r, s]) => [p * s - r * q, q * s];
    const mul = ([p, q], [r, s]) => [p * r, q * s];
    const div = ([p, q], [r, s]) => s * r < 0n ? [-p * s, -q * r] : [p * s, q * r];
    const L1 = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? [1n, 1n] : ZERO2));
    const D = [];
    for (let j = 0;j < n; j += 1) {
      let d = a[j][j];
      for (let k = 0;k < j; k += 1)
        d = sub(d, mul(mul(L1[j][k], L1[j][k]), D[k]));
      if (d[0] * d[1] <= 0n)
        return { value: null, via: "ldl" };
      D[j] = d;
      for (let i = j + 1;i < n; i += 1) {
        let s = a[i][j];
        for (let k = 0;k < j; k += 1)
          s = sub(s, mul(mul(L1[i][k], L1[j][k]), D[k]));
        L1[i][j] = div(s, d);
      }
      yield { step: "column", done: j + 1, of: n };
    }
    const roots = D.map((d) => sqrt6(Q(toPairReduced(d))));
    const L = L1.map((row, i) => row.map((x, j) => j > i || x[0] === 0n ? Q(ZERO2) : mul4(Q(toPairReduced(x)), roots[j])));
    return { value: { L, D: D.map((d) => toRational3(toPairReduced(d))) }, via: "ldl" };
  });
}
function toPairReduced([a, b]) {
  if (b < 0n)
    [a, b] = [-a, -b];
  const g = gcd2(a < 0n ? -a : a, b);
  return [a / g, b / g];
}
var gcd2 = (a, b) => {
  while (b)
    [a, b] = [b, a % b];
  return a || 1n;
};
function symmetricEigen2(input) {
  const A = M(input);
  symmetric(A, "symmetricEigen");
  const n = A.rows;
  return new Refinement2(() => ({ value: null, trust: "unsure" }), function* () {
    const e = yield* eigenExact(A.pairs());
    const values = [];
    const columns = [];
    for (const { value, multiplicity } of e.real) {
      const K = fieldOf(value) ?? new NumberField2([0n, 1n], { check: false });
      const F = numberFieldOps2(K);
      const lam = K.n === 1 ? K.of(value.rational) : K.gen;
      const N = A.pairs().map((row, i) => row.map((x, j) => i === j ? K.of(x).sub(lam) : K.of(x)));
      const { rows, pivots } = rref(N, F);
      const basis = nullBasis2(rows, pivots, n, F);
      if (basis.length !== multiplicity)
        throw new Error("symmetricEigen: eigenspace has the wrong dimension");
      const dot = (u, v) => u.reduce((s, x, i) => s.add(x.mul(v[i])), K.zero);
      const ortho = [];
      for (let v of basis) {
        for (const u of ortho) {
          const c = dot(v, u).div(dot(u, u));
          v = v.map((x, i) => x.sub(c.mul(u[i])));
        }
        ortho.push(v);
      }
      const out = (x) => K.n === 1 ? Q(x.c[0] ?? ZERO2) : x.toAlgebraic();
      for (const v of ortho) {
        const length = sqrt6(out(dot(v, v)));
        columns.push(v.map((x) => x.isZero() ? Q(ZERO2) : div3(out(x), length)));
        values.push(simplify4(value));
      }
      yield { step: "eigenspace", done: columns.length, of: n };
    }
    const Qm = Array.from({ length: n }, (_, i) => columns.map((c) => c[i]));
    return { value: { values, Q: Qm }, via: "number-field" };
  });
}
var intMatrix = (rows) => Matrix2.fromPairs(rows.map((row) => row.map((x) => [x, 1n])));
function integerKernel2(input) {
  const A = M(input);
  const n = A.cols;
  const { H, U } = hermiteInts(A.transpose().pairs());
  const kernel = U.filter((_, i) => H[i].every((x) => x === 0n));
  if (!kernel.length)
    return Matrix2.zeros(n, 0);
  const short = lll2(kernel);
  return intMatrix(short).transpose();
}
function integerImage2(input) {
  const A = M(input);
  const { H } = hermiteInts(A.transpose().pairs());
  const rows = H.filter((row) => row.some((x) => x !== 0n));
  if (!rows.length)
    return Matrix2.zeros(A.rows, 0);
  return intMatrix(lll2(rows)).transpose();
}
function lllReduce2(input) {
  const A = M(input);
  const rows = A.pairs().map((row) => row.map(([a, b]) => {
    if (b !== 1n)
      throw new RangeError("lllReduce needs integer entries");
    return a;
  }));
  return intMatrix(lll2(rows));
}
var complexField2 = {
  get zero() {
    return Q(ZERO2);
  },
  get one() {
    return Q([1n, 1n]);
  },
  add: (a, b) => add4(a, b),
  sub: (a, b) => sub4(a, b),
  mul: (a, b) => mul4(a, b),
  div: (a, b) => div3(a, b),
  neg: (a) => neg3(a),
  sign: (a) => isZero3(a) ? 0 : 1
};
function algebraicMatrix2(rows) {
  return rows.map((row) => row.map((x) => x instanceof AlgebraicReal2 || x instanceof ComplexAlgebraic2 ? x : fromRational3(x)));
}

// ../shelf/linalg/src/matfun.js
var abs = (a) => a < 0n ? -a : a;
var floorDiv = (a, b) => {
  const q = a / b;
  return a % b !== 0n && a < 0n !== b < 0n ? q - 1n : q;
};
var ceilDiv = (a, b) => -floorDiv(-a, b);
var ZERO3 = [0n, 0n];
var add = (x, y) => [x[0] + y[0], x[1] + y[1]];
var sub = (x, y) => [x[0] - y[1], x[1] - y[0]];
var neg = (x) => [-x[1], -x[0]];
var mag = (x) => abs(x[0]) > abs(x[1]) ? abs(x[0]) : abs(x[1]);
function kernel(P) {
  const p = BigInt(P);
  const one = 1n << p;
  const down = (a) => a >> p;
  const up = (a) => -(-a >> p);
  const mul = (x, y) => {
    const a = x[0] * y[0];
    const b = x[0] * y[1];
    const c = x[1] * y[0];
    const d = x[1] * y[1];
    let lo = a;
    let hi = a;
    if (b < lo)
      lo = b;
    else if (b > hi)
      hi = b;
    if (c < lo)
      lo = c;
    else if (c > hi)
      hi = c;
    if (d < lo)
      lo = d;
    else if (d > hi)
      hi = d;
    return [down(lo), up(hi)];
  };
  const dot = (xs, ys) => {
    let lo = 0n;
    let hi = 0n;
    for (let k = 0;k < xs.length; k += 1) {
      const x = xs[k];
      const y = ys[k];
      if (x[0] === x[1]) {
        if (x[0] === 0n)
          continue;
        if (x[0] > 0n) {
          lo += x[0] * y[0];
          hi += x[0] * y[1];
        } else {
          lo += x[0] * y[1];
          hi += x[0] * y[0];
        }
        continue;
      }
      const a = x[0] * y[0];
      const b = x[0] * y[1];
      const c = x[1] * y[0];
      const d = x[1] * y[1];
      let l = a;
      let h = a;
      if (b < l)
        l = b;
      else if (b > h)
        h = b;
      if (c < l)
        l = c;
      else if (c > h)
        h = c;
      if (d < l)
        l = d;
      else if (d > h)
        h = d;
      lo += l;
      hi += h;
    }
    return [down(lo), up(hi)];
  };
  const matmul = (X, Y) => {
    const n = Y.length;
    const cols = Y[0].map((_, j) => Array.from({ length: n }, (_, k) => Y[k][j]));
    return X.map((row) => cols.map((col) => dot(row, col)));
  };
  const fromPair = ([n, d]) => [floorDiv(n << p, d), ceilDiv(n << p, d)];
  const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? [one, one] : ZERO3));
  const norm = (X) => {
    let best = 0n;
    for (const row of X) {
      let s = 0n;
      for (const x of row)
        s += mag(x);
      if (s > best)
        best = s;
    }
    return best;
  };
  const fromFloat = (x) => {
    if (!Number.isFinite(x))
      throw new RangeError("matrix function: the float stage overflowed");
    const scaled = BigInt(Math.round(x * 2 ** 40));
    return P >= 40 ? scaled << BigInt(P - 40) : scaled >> BigInt(40 - P);
  };
  const toNumber = (a) => {
    const shift = Math.max(0, a.toString(2).length - 1000);
    return Number(a >> BigInt(shift)) * 2 ** (shift - P);
  };
  return { P, p, one, down, up, mul, dot, matmul, fromPair, identity, norm, fromFloat, toNumber };
}
var madd = (X, Y) => X.map((row, i) => row.map((x, j) => add(x, Y[i][j])));
var msub = (X, Y) => X.map((row, i) => row.map((x, j) => sub(x, Y[i][j])));
var mneg = (X) => X.map((row) => row.map(neg));
var widen = (X, t) => X.map((row) => row.map(([lo, hi]) => [lo - t, hi + t]));
var shiftRight = (X, s) => s === 0 ? X : X.map((row) => row.map(([lo, hi]) => [lo >> BigInt(s), -(-hi >> BigInt(s))]));
var shiftLeft = (X, s) => s === 0 ? X : X.map((row) => row.map(([lo, hi]) => [lo << BigInt(s), hi << BigInt(s)]));
var divInt = (X, k) => X.map((row) => row.map(([lo, hi]) => [floorDiv(lo, k), ceilDiv(hi, k)]));
var widest = (X) => X.flat().reduce((w, [lo, hi]) => hi - lo > w ? hi - lo : w, 0n);
function halvings(norm, P, e = 1) {
  let s = 0;
  while (norm >> BigInt(s) > 1n << BigInt(P - e))
    s += 1;
  return s;
}
function* taylorPowers(K, B) {
  let term = K.identity(B.length);
  for (let k = 1;; k += 1) {
    term = divInt(K.matmul(term, B), BigInt(k));
    yield term;
  }
}
function tailBound(K, b, terms) {
  let t = 2n * K.one;
  for (let k = 1;k <= terms + 1; k += 1)
    t = ceilDiv(t * b, K.one * BigInt(k)) + 1n;
  return t;
}
function termsFor(K, b) {
  for (let n = 1;n < 2000; n += 1)
    if (tailBound(K, b, n) <= 2n)
      return n;
  return 2000;
}
function* expIv(K, A) {
  const s = halvings(K.norm(A), K.P);
  const B = shiftRight(A, s);
  const b = K.norm(B);
  const N = termsFor(K, b);
  let sum = K.identity(A.length);
  let k = 0;
  for (const term of taylorPowers(K, B)) {
    k += 1;
    sum = madd(sum, term);
    if (k % 6 === 0)
      yield { step: "series", done: k, of: N + s };
    if (k >= N)
      break;
  }
  let E = widen(sum, tailBound(K, b, N));
  for (let i = 0;i < s; i += 1) {
    E = K.matmul(E, E);
    yield { step: "square", done: N + i + 1, of: N + s };
  }
  return E;
}
function* cosSinIv(K, A) {
  const n = A.length;
  const s = halvings(K.norm(A), K.P);
  const B = shiftRight(A, s);
  const b = K.norm(B);
  const N = termsFor(K, b);
  let C = K.identity(n);
  let S = Array.from({ length: n }, () => Array.from({ length: n }, () => ZERO3));
  let k = 0;
  for (const term of taylorPowers(K, B)) {
    k += 1;
    if (k % 4 === 1)
      S = madd(S, term);
    else if (k % 4 === 2)
      C = msub(C, term);
    else if (k % 4 === 3)
      S = msub(S, term);
    else
      C = madd(C, term);
    if (k % 6 === 0)
      yield { step: "series", done: k, of: N + s };
    if (k >= N)
      break;
  }
  const t = tailBound(K, b, N);
  C = widen(C, t);
  S = widen(S, t);
  const I = K.identity(n);
  for (let i = 0;i < s; i += 1) {
    const C2 = msub(shiftLeft(K.matmul(C, C), 1), I);
    S = shiftLeft(K.matmul(S, C), 1);
    C = C2;
    yield { step: "double", done: N + i + 1, of: N + s };
  }
  return [C, S];
}
var fmul = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((acc, x, k) => acc + x * Y[k][j], 0)));
var fadd = (X, Y, c = 1) => X.map((row, i) => row.map((x, j) => x + c * Y[i][j]));
var feye = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
var fnorm = (X) => Math.max(0, ...X.map((r) => r.reduce((s, x) => s + Math.abs(x), 0)));
function finv(A) {
  const n = A.length;
  const M = A.map((row, i) => [...row, ...feye(n)[i]]);
  for (let c = 0;c < n; c += 1) {
    let best = c;
    for (let r = c + 1;r < n; r += 1)
      if (Math.abs(M[r][c]) > Math.abs(M[best][c]))
        best = r;
    if (!(Math.abs(M[best][c]) > 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001))
      return null;
    [M[c], M[best]] = [M[best], M[c]];
    const piv = M[c][c];
    for (let j = c;j < 2 * n; j += 1)
      M[c][j] /= piv;
    for (let r = 0;r < n; r += 1) {
      if (r === c || M[r][c] === 0)
        continue;
      const f = M[r][c];
      for (let j = c;j < 2 * n; j += 1)
        M[r][j] -= f * M[c][j];
    }
  }
  return M.map((row) => row.slice(n));
}
function sqrtmFloat(A) {
  const n = A.length;
  let Y = A.map((r) => [...r]);
  let Z = feye(n);
  for (let k = 0;k < 80; k += 1) {
    const Yi = finv(Y);
    const Zi = finv(Z);
    if (!Yi || !Zi)
      return null;
    const Yn = fadd(Y, Zi).map((r) => r.map((x) => x / 2));
    Z = fadd(Z, Yi).map((r) => r.map((x) => x / 2));
    const change = fnorm(fadd(Yn, Y, -1));
    Y = Yn;
    if (!Y.flat().every(Number.isFinite))
      return null;
    if (change <= 0.000000000000001 * Math.max(1, fnorm(Y)))
      break;
  }
  const res = fnorm(fadd(fmul(Y, Y), A, -1));
  return res <= 0.00000001 * Math.max(1, fnorm(A)) ? Y : null;
}
function logmFloat(A) {
  const n = A.length;
  let R = A;
  let k = 0;
  while (fnorm(fadd(R, feye(n), -1)) > 0.25) {
    R = sqrtmFloat(R);
    if (!R || k > 60)
      return null;
    k += 1;
  }
  const X = fadd(R, feye(n), -1);
  let term = feye(n);
  let sum = X.map((r) => r.map(() => 0));
  for (let j = 1;j <= 40; j += 1) {
    term = fmul(term, X);
    sum = fadd(sum, term, (j % 2 ? 1 : -1) / j);
  }
  return sum.map((r) => r.map((x) => x * 2 ** k));
}
function expFloat(A) {
  const n = A.length;
  let s = 0;
  const norm = fnorm(A);
  while (norm / 2 ** s > 0.5)
    s += 1;
  const B = A.map((r) => r.map((x) => x / 2 ** s));
  let term = feye(n);
  let sum = feye(n);
  for (let k = 1;k <= 18; k += 1) {
    term = fmul(term, B).map((r) => r.map((x) => x / k));
    sum = fadd(sum, term);
  }
  for (let k = 0;k < s; k += 1)
    sum = fmul(sum, sum);
  return sum;
}
function cosSinFloat(A) {
  const n = A.length;
  let s = 0;
  const norm = fnorm(A);
  while (norm / 2 ** s > 0.5)
    s += 1;
  const B = A.map((r) => r.map((x) => x / 2 ** s));
  let term = feye(n);
  let C = feye(n);
  let S = A.map((r) => r.map(() => 0));
  for (let k = 1;k <= 20; k += 1) {
    term = fmul(term, B).map((r) => r.map((x) => x / k));
    if (k % 4 === 1)
      S = fadd(S, term);
    else if (k % 4 === 2)
      C = fadd(C, term, -1);
    else if (k % 4 === 3)
      S = fadd(S, term, -1);
    else
      C = fadd(C, term);
  }
  for (let i = 0;i < s; i += 1) {
    const C2 = fadd(fmul(C, C).map((r) => r.map((x) => 2 * x)), feye(n), -1);
    S = fmul(S, C).map((r) => r.map((x) => 2 * x));
    C = C2;
  }
  return [C, S];
}
function sylvesterInverse(S) {
  const n = S.length;
  const N = n * n;
  const J = Array.from({ length: N }, () => new Array(N).fill(0));
  for (let i = 0;i < n; i += 1) {
    for (let j = 0;j < n; j += 1) {
      const r = i * n + j;
      for (let l = 0;l < n; l += 1)
        J[r][i * n + l] += S[l][j];
      for (let k = 0;k < n; k += 1)
        J[r][k * n + j] += S[i][k];
    }
  }
  return finv(J);
}
function provenPositiveDefinite(K, M) {
  const n = M.length;
  const W = M.map((row) => row.map((x) => [x[0], x[1]]));
  for (let c = 0;c < n; c += 1) {
    const piv = W[c][c];
    if (piv[0] <= 0n)
      return false;
    for (let r = c + 1;r < n; r += 1) {
      const num = W[r][c];
      const cands = [floorDiv(num[0] * K.one, piv[0]), floorDiv(num[0] * K.one, piv[1]), floorDiv(num[1] * K.one, piv[0]), floorDiv(num[1] * K.one, piv[1])];
      let lo = cands[0];
      let hi = cands[0];
      for (const v of cands) {
        if (v < lo)
          lo = v;
        if (v > hi)
          hi = v;
      }
      const f = [lo, hi + 1n];
      for (let j = c + 1;j < n; j += 1)
        W[r][j] = sub(W[r][j], K.mul(f, W[c][j]));
    }
  }
  return true;
}
function sqrtIv(K, A) {
  const n = A.length;
  const N = n * n;
  const mid = A.map((row) => row.map(([lo, hi]) => K.toNumber(lo + hi >> 1n)));
  const S = sqrtmFloat(mid);
  const Cf = S && sylvesterInverse(S);
  if (!S || !Cf)
    throw new RangeError("no principal square root was found: the matrix is singular or too close to one with a negative real eigenvalue");
  const C = Cf.map((row) => row.map((x) => {
    const v = K.fromFloat(x);
    return [v, v];
  }));
  const point = (X) => X.map((row) => row.map((v) => [v, v]));
  let m = S.map((row) => row.map(K.fromFloat));
  const residual = (mp) => msub(K.matmul(point(mp), point(mp)), A);
  const apply = (Mat, vec) => Mat.map((row) => K.dot(row, vec));
  let step = null;
  let last = null;
  for (let it = 0;it < 60; it += 1) {
    step = apply(C, residual(m).flat());
    const size = step.reduce((s, x) => mag(x) > s ? mag(x) : s, 0n);
    if (last !== null && size * 2n >= last)
      break;
    last = size;
    m = m.map((row, i) => row.map((v, j) => v - (step[i * n + j][0] + step[i * n + j][1] >> 1n)));
  }
  step = apply(C, residual(m).flat());
  let r = step.reduce((s, x) => mag(x) > s ? mag(x) : s, 0n) * 2n + 4n;
  for (let attempt = 0;attempt < 12; attempt += 1, r *= 4n) {
    const X = m.map((row) => row.map((v) => [v - r, v + r]));
    const G = Array.from({ length: N }, (_, a) => Array.from({ length: N }, (_, b) => a === b ? [K.one, K.one] : ZERO3));
    for (let a = 0;a < N; a += 1) {
      const Ca = C[a];
      const acc = Array.from({ length: N }, () => [0n, 0n]);
      for (let i = 0;i < n; i += 1) {
        for (let j = 0;j < n; j += 1) {
          const c = Ca[i * n + j][0];
          if (c === 0n)
            continue;
          for (let l = 0;l < n; l += 1) {
            const x = X[l][j];
            const t = acc[i * n + l];
            if (c > 0n) {
              t[0] += c * x[0];
              t[1] += c * x[1];
            } else {
              t[0] += c * x[1];
              t[1] += c * x[0];
            }
          }
          for (let k = 0;k < n; k += 1) {
            const x = X[i][k];
            const t = acc[k * n + j];
            if (c > 0n) {
              t[0] += c * x[0];
              t[1] += c * x[1];
            } else {
              t[0] += c * x[1];
              t[1] += c * x[0];
            }
          }
        }
      }
      for (let b = 0;b < N; b += 1)
        G[a][b] = sub(G[a][b], [K.down(acc[b][0]), K.up(acc[b][1])]);
    }
    const ball = Array.from({ length: N }, () => [-r, r]);
    const spread = apply(G, ball);
    let inside = true;
    const Kbox = [];
    for (let a = 0;a < N; a += 1) {
      const centre = m[Math.floor(a / n)][a % n];
      const lo = centre - step[a][1] + spread[a][0];
      const hi = centre - step[a][0] + spread[a][1];
      if (!(lo > centre - r && hi < centre + r))
        inside = false;
      Kbox.push([lo, hi]);
    }
    if (!inside)
      continue;
    const root = Array.from({ length: n }, (_, i) => Kbox.slice(i * n, i * n + n));
    const Pf = lyapunov(S);
    if (!Pf)
      break;
    const Pm = point(Pf.map((row) => row.map(K.fromFloat)));
    const XP = K.matmul(root, Pm);
    const Msym = XP.map((row, i) => row.map((x, j) => add(x, XP[j][i])));
    if (!provenPositiveDefinite(K, Pm) || !provenPositiveDefinite(K, Msym))
      break;
    return root;
  }
  throw new RangeError("the principal square root could not be proven at this precision");
}
function lyapunov(S) {
  const n = S.length;
  const N = n * n;
  const L = Array.from({ length: N }, () => new Array(N).fill(0));
  for (let i = 0;i < n; i += 1) {
    for (let j = 0;j < n; j += 1) {
      const r = i * n + j;
      for (let k = 0;k < n; k += 1) {
        L[r][k * n + j] += S[i][k];
        L[r][i * n + k] += S[j][k];
      }
    }
  }
  const Li = finv(L);
  if (!Li)
    return null;
  const rhs = feye(n).flat();
  const p = Li.map((row) => row.reduce((s, x, k) => s + x * rhs[k], 0));
  const Pm = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (p[i * n + j] + p[j * n + i]) / 2));
  return Pm.flat().every(Number.isFinite) ? Pm : null;
}
function* logIv(K, A) {
  const n = A.length;
  const I = K.identity(n);
  let R = A;
  let k = 0;
  const quarter = K.one >> 2n;
  while (K.norm(msub(R, I)) > quarter) {
    if (k >= 64)
      throw new RangeError("the logarithm did not come within reach of its series");
    R = sqrtIv(K, R);
    k += 1;
    yield { step: "root", done: k };
  }
  const X = msub(R, I);
  const x = K.norm(X);
  let J = 1;
  let pow = ceilDiv(x * x, K.one) + 1n;
  while (2n * pow > 1n && J < 4000) {
    J += 1;
    pow = ceilDiv(pow * x, K.one) + 1n;
  }
  let term = I;
  let sum = Array.from({ length: n }, () => Array.from({ length: n }, () => ZERO3));
  for (let j = 1;j <= J; j += 1) {
    term = K.matmul(term, X);
    const part = divInt(term, BigInt(j));
    sum = j % 2 ? madd(sum, part) : msub(sum, part);
    if (j % 6 === 0)
      yield { step: "series", done: j, of: J };
  }
  return shiftLeft(widen(sum, 2n * pow + 2n), k);
}
var toPairs = (K, X) => X.map((row) => row.map(([lo, hi]) => [[lo, K.one], [hi, K.one]]));
function* sharpen(pairs, bits, extra, compute) {
  let P = bits + 24 + extra;
  let lastError = null;
  for (let attempt = 0;attempt < 6; attempt += 1) {
    const K = kernel(P);
    const A = pairs.map((row) => row.map(K.fromPair));
    let E;
    try {
      E = yield* compute(K, A);
    } catch (e) {
      if (!(e instanceof RangeError) || attempt >= 3)
        throw e;
      lastError = e;
      P += 64;
      continue;
    }
    const w = widest(E);
    if (w <= 1n << BigInt(P - bits))
      return toPairs(K, E);
    P += w.toString(2).length - (P - bits) + 16;
  }
  throw lastError ?? new Error("matrix function: could not reach the requested width");
}
var growth = (pairs) => {
  const norm = Math.max(0, ...pairs.map((row) => row.reduce((s, [n, d]) => s + Math.abs(Number(n) / Number(d)), 0)));
  if (!Number.isFinite(norm))
    throw new RangeError("matrix function: entries too large");
  return Math.ceil(norm * 1.45) + 2 * Math.ceil(Math.log2(norm + 2)) * Math.ceil(Math.log2(pairs.length + 1));
};
function* cosmPairs(pairs, bits = 53) {
  return yield* sharpen(pairs, bits, growth(pairs), function* (K, A) {
    return (yield* cosSinIv(K, A))[0];
  });
}
function* sinmPairs(pairs, bits = 53) {
  return yield* sharpen(pairs, bits, growth(pairs), function* (K, A) {
    return (yield* cosSinIv(K, A))[1];
  });
}
function* coshmPairs(pairs, bits = 53) {
  return yield* sharpen(pairs, bits, growth(pairs), function* (K, A) {
    return shiftRight(madd(yield* expIv(K, A), yield* expIv(K, mneg(A))), 1);
  });
}
function* sinhmPairs(pairs, bits = 53) {
  return yield* sharpen(pairs, bits, growth(pairs), function* (K, A) {
    return shiftRight(msub(yield* expIv(K, A), yield* expIv(K, mneg(A))), 1);
  });
}
function* sqrtmPairs(pairs, bits = 53) {
  return yield* sharpen(pairs, bits, 16, function* (K, A) {
    return sqrtIv(K, A);
  });
}
function* logmPairs(pairs, bits = 53) {
  return yield* sharpen(pairs, bits, 40, function* (K, A) {
    return yield* logIv(K, A);
  });
}
function* powmPairs(pairs, t, bits = 53) {
  const tf = Math.abs(Number(t[0]) / Number(t[1]));
  return yield* sharpen(pairs, bits, 40 + Math.ceil(tf * 8), function* (K, A) {
    const L = yield* logIv(K, A);
    const tv = K.fromPair(t);
    return yield* expIv(K, L.map((row) => row.map((x) => K.mul(tv, x))));
  });
}

// ../shelf/linalg/src/ops2.js
var M2 = (x) => Matrix2.from(x);
var square = (A, what) => {
  if (!A.isSquare)
    throw new RangeError(`${what} needs a square matrix, got ${A.rows}×${A.cols}`);
};
var rowsOf = (A) => A.toNumbers();
function charpoly2(input) {
  const A = M2(input);
  square(A, "charpoly");
  return new Refinement2(() => {
    const ev = eigenvaluesFloat(A.float(), A.rows);
    if (!ev)
      return { value: null, trust: "unsure" };
    let re = [1];
    let im = [0];
    for (const { re: a, im: b } of ev) {
      const nr = new Array(re.length + 1).fill(0);
      const ni = new Array(re.length + 1).fill(0);
      for (let k = 0;k < re.length; k += 1) {
        nr[k + 1] += re[k];
        ni[k + 1] += im[k];
        nr[k] -= a * re[k] - b * im[k];
        ni[k] -= a * im[k] + b * re[k];
      }
      re = nr;
      im = ni;
    }
    return { value: re, trust: "rough" };
  }, function* () {
    const { charpoly: cp } = yield* eigenExact(A.pairs());
    return { value: cp.map(toRational3), via: "hessenberg" };
  });
}
function eigenvalues2(input) {
  const A = M2(input);
  square(A, "eigenvalues");
  const job = new Refinement2(() => {
    const ev = eigenvaluesFloat(A.float(), A.rows);
    return { value: ev, trust: ev ? "rough" : "unsure" };
  }, function* () {
    const e = yield* eigenExact(A.pairs());
    const approx = job.quick.value ?? [];
    return {
      value: {
        real: e.real,
        complex: e.complexCertified ? e.complex : approx.filter((z) => z.im !== 0).map((z) => ({ value: null, approx: z, multiplicity: 1 })),
        complexCertified: e.complexCertified,
        complexCount: e.complexCount,
        charpoly: e.charpoly.map(toRational3)
      },
      via: "sturm"
    };
  });
  return job;
}
function eigenvectors2(input) {
  const A = M2(input);
  square(A, "eigenvectors");
  const n = A.rows;
  const job = new Refinement2(() => {
    const ev = eigenvaluesFloat(A.float(), n);
    if (!ev)
      return { value: null, trust: "unsure" };
    const real = ev.filter((z) => z.im === 0);
    return { value: real.map(({ re }) => ({ value: re, vector: eigenvectorFloat(A.float(), n, re) })), trust: "rough" };
  }, function* () {
    const e = yield* eigenExact(A.pairs());
    const out = [];
    let adj = null;
    for (const { value, multiplicity } of e.real) {
      const lam = value.rational;
      if (lam) {
        const shifted = A.pairs().map((row, i) => row.map((x, j) => i === j ? addQ(x, [-lam[0], lam[1]]) : x));
        const { basis } = yield* solvePairs(shifted, Array.from({ length: n }, () => [[0n, 1n]]));
        const vectors = basis.map((v) => Matrix2.fromPairs(v.map((p) => [p])));
        out.push({ value, multiplicity, exact: true, vectors, approximate: () => vectors[0] });
      } else {
        adj ??= adjugatePolys(A.pairs());
        const single = multiplicity === 1 ? algebraicEigenvector(adj, value) : null;
        const basis = single ? [single] : eigenspace2(A.pairs(), value);
        const algebraic = basis[0];
        const approximate = (bits = 53) => algebraic.approximate(bits);
        out.push({ value, multiplicity, exact: true, algebraic, basis, vectors: basis.map((b) => b.approximate(53)), approximate });
      }
    }
    if (e.complexCertified) {
      for (const { value, multiplicity } of e.complex) {
        adj ??= adjugatePolys(A.pairs());
        const single = multiplicity === 1 ? algebraicEigenvector(adj, value) : null;
        const basis = single ? [single] : eigenspace2(A.pairs(), value);
        out.push({ value, multiplicity, exact: true, algebraic: basis[0], basis, vectors: [], approximate: null });
      }
    }
    return { value: out, via: "nullspace" };
  });
  return job;
}
function singularValues2(input) {
  const A = M2(input);
  return new Refinement2(() => ({ value: svdFloat(A.float(), A.rows, A.cols).s, trust: "good" }), function* () {
    return { value: yield* singularExact(A.pairs()), via: "sturm" };
  });
}
function svd2(input) {
  const A = M2(input);
  const job = new Refinement2(() => ({ value: svdFloat(A.float(), A.rows, A.cols), trust: "good" }), function* () {
    const values = yield* singularExact(A.pairs());
    return { value: { ...job.quick.value, values }, via: "sturm" };
  });
  return job;
}
function luFloat(A) {
  const m = A.rows;
  const n = A.cols;
  const U = rowsOf(A);
  const L = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => i === j ? 1 : 0));
  const perm = Array.from({ length: m }, (_, i) => i);
  let r = 0;
  for (let col = 0;col < n && r < m; col += 1) {
    let p = r;
    for (let i = r + 1;i < m; i += 1)
      if (Math.abs(U[i][col]) > Math.abs(U[p][col]))
        p = i;
    if (U[p][col] === 0)
      continue;
    [U[p], U[r]] = [U[r], U[p]];
    [perm[p], perm[r]] = [perm[r], perm[p]];
    for (let j = 0;j < r; j += 1)
      [L[p][j], L[r][j]] = [L[r][j], L[p][j]];
    for (let i = r + 1;i < m; i += 1) {
      const f = U[i][col] / U[r][col];
      L[i][r] = f;
      for (let j = col;j < n; j += 1)
        U[i][j] -= f * U[r][j];
    }
    r += 1;
  }
  return { perm, L, U };
}
function lu2(input) {
  const A = M2(input);
  return new Refinement2(() => ({ value: luFloat(A), trust: "good" }), function* () {
    const { perm, L, U } = yield* luPairs(A.pairs());
    return { value: { perm, L: Matrix2.fromPairs(L), U: Matrix2.fromPairs(U) }, via: "doolittle" };
  });
}
function ldl2(input) {
  const A = M2(input);
  square(A, "ldl");
  if (!A.equals(A.transpose()))
    throw new RangeError("ldl needs a symmetric matrix");
  return new Refinement2(() => {
    const n = A.rows;
    const a = rowsOf(A);
    const L = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
    const D = new Array(n).fill(0);
    for (let j = 0;j < n; j += 1) {
      let d = a[j][j];
      for (let k = 0;k < j; k += 1)
        d -= L[j][k] ** 2 * D[k];
      D[j] = d;
      for (let i = j + 1;i < n; i += 1) {
        let s = a[i][j];
        for (let k = 0;k < j; k += 1)
          s -= L[i][k] * L[j][k] * D[k];
        L[i][j] = d ? s / d : 0;
      }
    }
    return { value: { L, D, positiveDefinite: D.every((d) => d > 0) }, trust: "rough" };
  }, function* () {
    const r = yield* ldlPairs(A.pairs());
    if (!r)
      return { value: null, via: "ldl" };
    return {
      value: { L: Matrix2.fromPairs(r.L), D: r.D.map(toRational3), positiveDefinite: r.D.every(([n]) => n > 0n) },
      via: "ldl"
    };
  });
}
function qr2(input) {
  const A = M2(input);
  return new Refinement2(() => ({ value: A.rows >= A.cols ? qrFloat(A.float(), A.rows, A.cols) : null, trust: "good" }), function* () {
    const { Q, R, normsSquared } = yield* gramSchmidtPairs(A.pairs());
    return { value: { Q: Matrix2.fromPairs(Q), R: Matrix2.fromPairs(R), normsSquared: normsSquared.map(toRational3) }, via: "gram-schmidt" };
  });
}
function gramSchmidt2(input) {
  const A = M2(input);
  const job = qr2(A);
  return new Refinement2(() => ({ value: job.quick.value?.Q ?? null, trust: job.quick.trust }), function* () {
    let last;
    for (const st of job.stages()) {
      if (st.stage === "progress")
        yield st;
      last = st;
    }
    const { Q, normsSquared } = last.value;
    const keep = normsSquared.map((n, j) => n.numerator !== 0n ? j : -1).filter((j) => j >= 0);
    return { value: keep.map((j) => Q.column(j)), via: "gram-schmidt" };
  });
}
function power3(input, k) {
  const A = M2(input);
  square(A, "power");
  const e = BigInt(k);
  return new Refinement2(() => {
    let base = rowsOf(A);
    if (e < 0n) {
      base = inverseFloat(A.float(), A.rows).value;
      if (!base)
        return { value: null, trust: "unsure" };
    }
    const n = A.rows;
    const mul = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((s, x, t) => s + x * Y[t][j], 0)));
    let result = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
    let p = e < 0n ? -e : e;
    while (p > 0n) {
      if (p & 1n)
        result = mul(result, base);
      p >>= 1n;
      if (p)
        base = mul(base, base);
    }
    return { value: result, trust: "rough" };
  }, function* () {
    let base = A.pairs();
    if (e < 0n) {
      base = yield* inversePairs(base);
      if (!base)
        return { value: null, via: "inverse" };
    }
    const r = yield* powerPairs(base, e < 0n ? -e : e);
    return { value: Matrix2.fromPairs(r), via: "squaring" };
  });
}
function trace2(input) {
  const A = M2(input);
  square(A, "trace");
  let s = [0n, 1n];
  for (let i = 0;i < A.rows; i += 1)
    s = addQ(s, A.pair(i, i));
  return toRational3(s);
}
function pinvPairs(A, rref) {
  const { rows, pivots } = rref;
  const r = pivots.length;
  if (r === 0)
    return Array.from({ length: A[0]?.length ?? 0 }, () => A.map(() => [0n, 1n]));
  const F = rows.slice(0, r);
  const C = A.map((row) => pivots.map((j) => row[j]));
  const Ft = transposePairs(F);
  const Ct = transposePairs(C);
  const FFt = run(inversePairs(multiplyPairs(F, Ft)));
  const CtC = run(inversePairs(multiplyPairs(Ct, C)));
  return multiplyPairs(multiplyPairs(Ft, FFt), multiplyPairs(CtC, Ct));
}
function pseudoinverse2(input) {
  const A = M2(input);
  return new Refinement2(() => {
    const { U, s, V } = svdFloat(A.float(), A.rows, A.cols);
    const tol = Math.max(A.rows, A.cols) * (s[0] || 0) * 2 ** -52;
    const P = Array.from({ length: A.cols }, (_, i) => Array.from({ length: A.rows }, (_, j) => s.reduce((acc, sk, k) => sk > tol ? acc + V[i][k] * U[j][k] / sk : acc, 0)));
    return { value: P, trust: "good" };
  }, function* () {
    const pairs = A.pairs();
    const red = yield* rrefPairs(pairs, A.cols);
    return { value: Matrix2.fromPairs(pinvPairs(pairs, red)), via: "rank-factorization" };
  });
}
function leastSquares4(aInput, bInput) {
  const A = M2(aInput);
  let B = M2(bInput);
  if (B.rows !== A.rows && B.rows === 1 && B.cols === A.rows)
    B = B.transpose();
  const job = new Refinement2(() => {
    const P = pseudoinverse2(A).quick.value;
    const b = B.toNumbers();
    const x = P.map((row) => b[0].map((_, c) => row.reduce((s, p, j) => s + p * b[j][c], 0)));
    const a = A.toNumbers();
    const residual = b.map((row, i) => row.map((v, c) => v - a[i].reduce((s, aij, j) => s + aij * x[j][c], 0)));
    return { value: { x, residual }, trust: "good" };
  }, function* () {
    const pairs = A.pairs();
    const red = yield* rrefPairs(pairs, A.cols);
    let x;
    if (red.pivots.length === A.cols) {
      const At = transposePairs(pairs);
      const r = yield* solvePairs(multiplyPairs(At, pairs), multiplyPairs(At, B.pairs()));
      x = Matrix2.fromPairs(r.x);
    } else {
      x = Matrix2.fromPairs(multiplyPairs(pinvPairs(pairs, red), B.pairs()));
    }
    return { value: { x, residual: B.subtract(A.multiply(x)) }, via: red.pivots.length === A.cols ? "normal-equations" : "pseudoinverse" };
  });
  return job;
}
function spaces2(input) {
  const A = M2(input);
  const { rows, pivots } = run(rrefPairs(A.pairs(), A.cols));
  return {
    rank: pivots.length,
    columnSpace: pivots.map((j) => A.column(j)),
    rowSpace: rows.slice(0, pivots.length).map((r) => Matrix2.fromPairs([r])),
    nullity: A.cols - pivots.length
  };
}
var intMatrix2 = (rows) => Matrix2.fromPairs(rows.map((r) => r.map((v) => [v, 1n])));
function hermite2(input) {
  const { H, U, pivots } = hermiteInts(M2(input).pairs());
  return { H: intMatrix2(H), U: intMatrix2(U), pivots };
}
function smith2(input) {
  const { S, U, V, diagonal } = smithInts(M2(input).pairs());
  return { S: intMatrix2(S), U: intMatrix2(U), V: intMatrix2(V), diagonal };
}
function certifyRoot2({ f, jacobian, guess, bits = 53, steps = 30 }) {
  const n = guess.length;
  const toR = (x) => toRational3(toPair(x));
  const job = new Refinement2(() => {
    let x = guess.map(Number);
    for (let k = 0;k < steps; k += 1) {
      const fx = f(x.map(toR)).map((v) => pairToNumber(...midPair(iv2(v))));
      const J = jacobian(x.map((v) => toCore(iv2(v)))).map((row) => row.map((v) => pairToNumber(...midPair(iv2(v)))));
      const { value } = solveFloat(Float64Array.from(J.flat()), n, n, fx.map((v) => [v]));
      if (value.status !== "unique")
        break;
      const dx = value.x.map((r) => r[0]);
      x = x.map((v, i) => v - dx[i]);
      if (Math.max(...dx.map(Math.abs)) <= 0.000000000000001 * Math.max(1, ...x.map(Math.abs)))
        break;
    }
    return { value: x, trust: "unsure" };
  }, function* () {
    const center = job.quick.value.map((v) => toPair(v));
    let radius = Math.max(0.000000000001, 0.000000001 * Math.max(...job.quick.value.map(Math.abs)));
    let last = { status: "unknown", box: null };
    for (let attempt = 0;attempt < 12; attempt += 1) {
      const r = toPair(radius);
      const X = center.map((c) => [addQ(c, [-r[0], r[1]]), addQ(c, r)]);
      last = yield* krawczyk(f, jacobian, X, { bits });
      if (last.status === "unique")
        break;
      if (last.status === "none" && attempt > 4)
        break;
      radius *= 16;
    }
    return { value: { status: last.status, box: last.box && last.box.map(toCore) }, via: "krawczyk" };
  });
  return job;
}
var midPair = (x) => reduce(x[0][0] * x[1][1] + x[1][0] * x[0][1], 2n * x[0][1] * x[1][1]);
function solveIntervals2(aInput, bInput, { bits = 53 } = {}) {
  const A = aInput.map((row) => row.map(iv2));
  const b = bInput.map((x) => iv2(Array.isArray(x) && x.length === 1 ? x[0] : x));
  const n = A.length;
  const f = (x) => {
    const xp = x.map(toPair);
    return A.map((row, i) => {
      let lo = [0n, 1n];
      let hi = [0n, 1n];
      row.forEach(([l, h], j) => {
        const c = [mulPair(l, xp[j]), mulPair(h, xp[j])];
        const [cl, ch] = lessPair(c[0], c[1]) ? c : [c[1], c[0]];
        lo = addQ(lo, cl);
        hi = addQ(hi, ch);
      });
      return toCore([addQ(lo, [-b[i][1][0], b[i][1][1]]), addQ(hi, [-b[i][0][0], b[i][0][1]])]);
    });
  };
  const jac = () => A.map((row) => row.map(toCore));
  const mids = A.map((row) => row.map((x) => pairToNumber(...midPair(x))));
  return new Refinement2(() => {
    const { value, trust } = solveFloat(Float64Array.from(mids.flat()), n, n, b.map((x) => [pairToNumber(...midPair(x))]));
    return { value: value.status === "unique" ? value.x.map((r) => r[0]) : null, trust };
  }, function* () {
    const guess = solveFloat(Float64Array.from(mids.flat()), n, n, b.map((x) => [pairToNumber(...midPair(x))])).value;
    if (guess.status !== "unique")
      return { value: { status: "unknown", box: null }, via: "krawczyk" };
    const center = guess.x.map((r) => toPair(r[0]));
    let radius = Math.max(0.000000000001, ...A.flat().map((x) => pairToNumber(...ivWidth(x))), ...b.map((x) => pairToNumber(...ivWidth(x))));
    radius *= 1 + Math.max(...center.map((c) => Math.abs(pairToNumber(...c))));
    let last = { status: "unknown", box: null };
    for (let attempt = 0;attempt < 10; attempt += 1) {
      const r = toPair(radius);
      const X = center.map((c) => [addQ(c, [-r[0], r[1]]), addQ(c, r)]);
      last = yield* krawczyk(f, jac, X, { bits });
      if (last.status === "unique")
        break;
      radius *= 8;
    }
    return { value: { status: last.status === "unique" ? "unique" : "unknown", box: last.box && last.box.map(toCore) }, via: "krawczyk" };
  });
}
var mulPair = ([a, b], [c, d]) => reduce(a * c, b * d);
var lessPair = ([a, b], [c, d]) => a * d < c * b;
function similarity2(input) {
  const A = M2(input);
  square(A, "similarity");
  return new Refinement2(() => ({ value: { eigenvalues: eigenvaluesFloat(A.float(), A.rows) }, trust: "rough" }), function* () {
    const e = yield* eigenExact(A.pairs());
    const s = yield* structurePairs(A.pairs(), e);
    let form;
    const polys = (p) => p.map(toRational3);
    return {
      value: {
        invariantFactors: s.invariant.filter((d) => d.length > 1).map(polys),
        minimalPolynomial: polys(s.minimal),
        rationalCanonical: Matrix2.fromPairs(s.rational),
        jordan: s.jordan,
        J: s.J && Matrix2.fromPairs(s.J),
        P: s.P && Matrix2.fromPairs(s.P),
        algebraicForm: () => form ??= jordanAlgebraic2(A.pairs(), e)
      },
      via: "smith-over-Q[x]"
    };
  });
}
var jordan2 = similarity2;
function expm2(input, { bits = 53 } = {}) {
  const A = M2(input);
  square(A, "expm");
  return new Refinement2(() => ({ value: expmFloat(A.toNumbers()), trust: "good" }), function* () {
    const E = yield* expmPairs(A.pairs(), bits);
    return { value: E.map((row) => row.map(toCore)), via: "taylor-interval" };
  });
}
var intervalsOf = (E) => E.map((row) => row.map(toCore));
function matrixFunction(name, input, bits, preview, exact, via) {
  const A = M2(input);
  square(A, name);
  return new Refinement2(() => {
    const v = preview(A.toNumbers());
    return v && v.flat().every(Number.isFinite) ? { value: v, trust: "good" } : { value: null, trust: "unsure" };
  }, function* () {
    return { value: intervalsOf(yield* exact(A, bits)), via };
  });
}
function* needsPrincipal(A, name) {
  const e = yield* eigenExact(A.pairs());
  for (const { value } of e.real) {
    if (sign2(value) <= 0)
      throw new RangeError(`${name} needs a matrix with no eigenvalue on the negative real axis or at 0; this one has the eigenvalue ${value.toString(8)}`);
  }
}
function cosm2(input, { bits = 53 } = {}) {
  return matrixFunction("cosm", input, bits, (a) => cosSinFloat(a)[0], (A, b) => cosmPairs(A.pairs(), b), "taylor-double-angle");
}
function sinm2(input, { bits = 53 } = {}) {
  return matrixFunction("sinm", input, bits, (a) => cosSinFloat(a)[1], (A, b) => sinmPairs(A.pairs(), b), "taylor-double-angle");
}
function coshm2(input, { bits = 53 } = {}) {
  const half = (a) => {
    const p = expFloat(a);
    const q = expFloat(a.map((r) => r.map((x) => -x)));
    return p.map((r, i) => r.map((x, j) => (x + q[i][j]) / 2));
  };
  return matrixFunction("coshm", input, bits, half, (A, b) => coshmPairs(A.pairs(), b), "taylor-interval");
}
function sinhm2(input, { bits = 53 } = {}) {
  const half = (a) => {
    const p = expFloat(a);
    const q = expFloat(a.map((r) => r.map((x) => -x)));
    return p.map((r, i) => r.map((x, j) => (x - q[i][j]) / 2));
  };
  return matrixFunction("sinhm", input, bits, half, (A, b) => sinhmPairs(A.pairs(), b), "taylor-interval");
}
function sqrtm2(input, { bits = 53 } = {}) {
  return matrixFunction("sqrtm", input, bits, sqrtmFloat, function* (A, b) {
    yield* needsPrincipal(A, "sqrtm");
    const E = yield* sqrtmPairs(A.pairs(), b);
    const guess = E.map((row) => row.map(([lo, hi]) => simplestBetween(lo, hi)));
    const G = Matrix2.fromPairs(guess);
    if (G.multiply(G).equals(A))
      return guess.map((row) => row.map((q) => [q, q]));
    return E;
  }, "krawczyk");
}
function logm2(input, { bits = 53 } = {}) {
  return matrixFunction("logm", input, bits, logmFloat, function* (A, b) {
    yield* needsPrincipal(A, "logm");
    return yield* logmPairs(A.pairs(), b);
  }, "inverse-scaling-squaring");
}
function powm2(input, t, { bits = 53 } = {}) {
  const tp = toPair(t);
  const tf = Number(tp[0]) / Number(tp[1]);
  return matrixFunction("powm", input, bits, (a) => {
    const L = logmFloat(a);
    return L && expFloat(L.map((r) => r.map((x) => x * tf)));
  }, function* (A, b) {
    yield* needsPrincipal(A, "powm");
    return yield* powmPairs(A.pairs(), tp, b);
  }, "exp-log");
}
function simplestBetween(lo, hi) {
  const fl = (n, d) => {
    const q = n / d;
    return n % d !== 0n && n < 0n !== d < 0n ? q - 1n : q;
  };
  const walk = (a, b, c, d) => {
    const f = fl(a, b);
    if (f * b === a)
      return [f, 1n];
    if (f + 1n <= fl(c, d))
      return [f + 1n, 1n];
    const [n, m] = walk(d, c - f * d, b, a - f * b);
    return [f * n + m, n];
  };
  if (lo[0] <= 0n && hi[0] >= 0n)
    return [0n, 1n];
  if (hi[0] < 0n) {
    const [n, d] = walk(-hi[0], hi[1], -lo[0], lo[1]);
    return [-n, d];
  }
  return walk(lo[0], lo[1], hi[0], hi[1]);
}
export { Matrix2, run, integerRows, determinantBareiss, detMod, hadamardBits, exports_exact, solveFloat, guessRational, exports_float, det3, rank2, rref2, solve4, inverse3, nullspace2, multiply2, eigenvaluesFloat, qrFloat, charpolyPairs, exports_poly, AlgebraicVector2, exports_field, numberFieldOps2, eigenspace2, jordanAlgebraic2, norm2, cond2, definiteness2, cholesky2, symmetricEigen2, integerKernel2, integerImage2, lllReduce2, complexField2, algebraicMatrix2, charpoly2, eigenvalues2, eigenvectors2, singularValues2, svd2, lu2, ldl2, qr2, gramSchmidt2, power3, trace2, pseudoinverse2, leastSquares4, spaces2, hermite2, smith2, certifyRoot2, solveIntervals2, similarity2, jordan2, expm2, cosm2, sinm2, coshm2, sinhm2, sqrtm2, logm2, powm2 };

//# debugId=42D9886C2E4E715064756E2164756E21
//# sourceMappingURL=chunk-wwvgrbrf.js.map
