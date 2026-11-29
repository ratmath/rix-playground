import {
  __export,
  Rational
} from "./chunk-mzfj4et8.js";
import {
  Matrix2,
  run,
  integerRows,
  determinantBareiss,
  detMod,
  hadamardBits,
  exports_exact,
  solveFloat,
  guessRational,
  exports_float,
  det3,
  rank2,
  rref2,
  solve4,
  inverse3,
  nullspace2,
  multiply2,
  eigenvaluesFloat,
  qrFloat,
  charpolyPairs,
  exports_poly,
  AlgebraicVector2,
  exports_field,
  numberFieldOps2,
  eigenspace2,
  jordanAlgebraic2,
  norm2,
  cond2,
  definiteness2,
  cholesky2,
  symmetricEigen2,
  integerKernel2,
  integerImage2,
  lllReduce2,
  complexField2,
  algebraicMatrix2,
  charpoly2,
  eigenvalues2,
  eigenvectors2,
  singularValues2,
  svd2,
  lu2,
  ldl2,
  qr2,
  gramSchmidt2,
  power3,
  trace2,
  pseudoinverse2,
  leastSquares4,
  spaces2,
  hermite2,
  smith2,
  certifyRoot2,
  solveIntervals2,
  similarity2,
  jordan2,
  expm2,
  cosm2,
  sinm2,
  coshm2,
  sinhm2,
  sqrtm2,
  logm2,
  powm2
} from "./chunk-wwvgrbrf.js";
import {
  Refinement2,
  live2
} from "./chunk-gbd06bxx.js";
import {
  galoisGroup2,
  GaloisAction2,
  galoisAction2
} from "./chunk-n93rj5qd.js";
import {
  cycleType2,
  cycleString2,
  fromCycles2,
  PermGroup2
} from "./chunk-m0ttyex1.js";
import {
  factorOver2,
  rootsIn2,
  extend2,
  fieldContaining2,
  splittingField2
} from "./chunk-m3zt7v98.js";
import {
  resultant3,
  discriminant3,
  countRoots2,
  interpolate3,
  partialFractions3,
  exports_polys
} from "./chunk-cbv3bcfv.js";
import {
  chebyshevT2,
  cyclotomic2,
  cosMinimal2,
  cosPi2,
  sinPi2,
  tanPi2,
  rootOfUnity2,
  rootsOfUnity3
} from "./chunk-5eqgz37x.js";
import {
  lll2,
  recognize2
} from "./chunk-g6zhzx8a.js";
import {
  modInverse2,
  modPow2,
  jacobi2,
  sqrtMod2,
  factorInteger2,
  totient2,
  multiplicativeOrder2,
  primitiveRoot2,
  discreteLogMod2,
  exports_nt,
  primeField2,
  isProbablePrime2,
  galoisField2
} from "./chunk-e7vct5vq.js";
import {
  formatP,
  exports_qpoly,
  NumberField2,
  NumberFieldElement2
} from "./chunk-f4s31n8j.js";
import {
  abs3,
  gcd7,
  lcm5,
  reduce,
  toPair,
  pairToNumber,
  bitLength2,
  addQ,
  subQ,
  mulQ,
  divQ,
  degree,
  fromPairs,
  derivative3,
  signAt,
  squareFree5,
  countRealRoots2,
  isolate2,
  simplestBetween4,
  AlgebraicReal2,
  exports_poly2,
  iv2,
  toCore,
  ivAdd,
  ivSub,
  ivMul,
  ivMid,
  ivWidth,
  ivInside,
  ivIntersect,
  outward,
  krawczykStep,
  krawczyk,
  exports_interval2,
  ComplexAlgebraic2,
  certifyComplexRoots2,
  factorModP2,
  factor3,
  isIrreducible3,
  MAX_DEGREE2,
  isReal2,
  isComplex2,
  fromRational3,
  num3,
  rationalOf2,
  roots3,
  realRoots2,
  minimalPolynomial2,
  simplify4,
  neg3,
  add4,
  sub4,
  mul4,
  sign2,
  isZero3,
  inv2,
  div3,
  pow3,
  compare3,
  equals2,
  I3,
  conjugate2,
  re2,
  im2,
  nthRoot2,
  sqrt6,
  complex3,
  norm3,
  abs4,
  format3
} from "./chunk-r4mdgpy0.js";

// ../shelf/linalg/src/interval.js
var exports_interval = {};
__export(exports_interval, {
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

// ../shelf/linalg/src/teach/index.js
var exports_teach = {};
__export(exports_teach, {
  RowReducer: () => RowReducer,
  WALKTHROUGHS: () => WALKTHROUGHS,
  bareiss: () => bareiss,
  cofactorExpansion: () => cofactorExpansion,
  determinantByElimination: () => determinantByElimination,
  dixonLifting: () => dixonLifting,
  eigen: () => eigen,
  exponentialSeries: () => exponentialSeries,
  fmt: () => fmt2,
  fourSubspaces: () => fourSubspaces,
  gaussJordan: () => gaussJordan,
  gcd: () => gcd7,
  gramSchmidt: () => gramSchmidt,
  guessAndCheck: () => guessAndCheck,
  inverse: () => inverse,
  jordanBlocks: () => jordanBlocks,
  lcm: () => lcm5,
  leastSquares: () => leastSquares,
  lu: () => lu,
  modularDeterminant: () => modularDeterminant,
  newtonKrawczyk: () => newtonKrawczyk,
  powerBySquaring: () => powerBySquaring,
  solveSystem: () => solveSystem,
  sturmWalk: () => sturmWalk
});

// ../shelf/linalg/src/methods.js
var exports_methods = {};
__export(exports_methods, {
  conjugateGradient: () => conjugateGradient,
  exactDouble: () => exactDouble,
  gaussSeidel: () => gaussSeidel,
  inverseIteration: () => inverseIteration,
  jacobi: () => jacobi,
  pivoting: () => pivoting,
  powerMethod: () => powerMethod,
  qrAlgorithm: () => qrAlgorithm,
  sor: () => sor
});

// ../shelf/linalg/src/algebraic.js
var exports_algebraic = {};
__export(exports_algebraic, {
  AlgebraicReal: () => AlgebraicReal2,
  ComplexAlgebraic: () => ComplexAlgebraic2,
  GaloisAction: () => GaloisAction2,
  I: () => I3,
  MAX_DEGREE: () => MAX_DEGREE2,
  NumberField: () => NumberField2,
  NumberFieldElement: () => NumberFieldElement2,
  PermGroup: () => PermGroup2,
  abs: () => abs4,
  add: () => add4,
  certifyComplexRoots: () => certifyComplexRoots2,
  chebyshevT: () => chebyshevT2,
  compare: () => compare3,
  complex: () => complex3,
  conjugate: () => conjugate2,
  cosMinimal: () => cosMinimal2,
  cosPi: () => cosPi2,
  countRealRoots: () => countRealRoots2,
  countRoots: () => countRoots2,
  cycleString: () => cycleString2,
  cycleType: () => cycleType2,
  cyclotomic: () => cyclotomic2,
  discreteLogMod: () => discreteLogMod2,
  discriminant: () => discriminant3,
  div: () => div3,
  equals: () => equals2,
  extend: () => extend2,
  factor: () => factor3,
  factorInteger: () => factorInteger2,
  factorModP: () => factorModP2,
  factorOver: () => factorOver2,
  fieldContaining: () => fieldContaining2,
  format: () => format3,
  fromCycles: () => fromCycles2,
  fromRational: () => fromRational3,
  galoisAction: () => galoisAction2,
  galoisField: () => galoisField2,
  galoisGroup: () => galoisGroup2,
  im: () => im2,
  interpolate: () => interpolate3,
  interval: () => exports_interval2,
  inv: () => inv2,
  isComplex: () => isComplex2,
  isIrreducible: () => isIrreducible3,
  isProbablePrime: () => isProbablePrime2,
  isReal: () => isReal2,
  isZero: () => isZero3,
  isolate: () => isolate2,
  jacobi: () => jacobi2,
  lll: () => lll2,
  minimalPolynomial: () => minimalPolynomial2,
  modInverse: () => modInverse2,
  modPow: () => modPow2,
  mul: () => mul4,
  multiplicativeOrder: () => multiplicativeOrder2,
  neg: () => neg3,
  norm: () => norm3,
  nt: () => exports_nt,
  nthRoot: () => nthRoot2,
  num: () => num3,
  partialFractions: () => partialFractions3,
  poly: () => exports_poly2,
  polys: () => exports_polys,
  pow: () => pow3,
  primeField: () => primeField2,
  primitiveRoot: () => primitiveRoot2,
  qpoly: () => exports_qpoly,
  rationalOf: () => rationalOf2,
  re: () => re2,
  realRoots: () => realRoots2,
  recognize: () => recognize2,
  resultant: () => resultant3,
  rootOfUnity: () => rootOfUnity2,
  roots: () => roots3,
  rootsIn: () => rootsIn2,
  rootsOfUnity: () => rootsOfUnity3,
  sign: () => sign2,
  simplestBetween: () => simplestBetween4,
  simplify: () => simplify4,
  sinPi: () => sinPi2,
  splittingField: () => splittingField2,
  sqrt: () => sqrt6,
  sqrtMod: () => sqrtMod2,
  squareFree: () => squareFree5,
  sub: () => sub4,
  tanPi: () => tanPi2,
  totient: () => totient2
});
// ../shelf/linalg/src/teach/row-reducer.js
var fmt = ([n, d]) => d === 1n ? `${n}` : `${n}/${d}`;
var isZ = ([n]) => n === 0n;
var sub = (k) => String(k).split("").map((c) => "₀₁₂₃₄₅₆₇₈₉"[c]).join("");
var R = (i) => `R${sub(i + 1)}`;

class RowReducer {
  constructor(input, { bar = null } = {}) {
    this.M = Matrix2.from(input).pairs();
    this.bar = bar;
    this.history = [];
  }
  get matrix() {
    return this.M.map((r) => r.map(fmt));
  }
  get columns() {
    return this.bar ?? this.M[0].length;
  }
  #push(label, next) {
    this.history.push({ label, M: this.M });
    this.M = next;
    return label;
  }
  swap(i, j) {
    const next = this.M.map((r) => [...r]);
    [next[i], next[j]] = [next[j], next[i]];
    return this.#push(`${R(i)} ↔ ${R(j)}`, next);
  }
  scale(i, c) {
    const k = toPair(c);
    if (isZ(k))
      throw new RangeError("Scaling a row by 0 is not allowed: it would lose information");
    const next = this.M.map((r, t) => t === i ? r.map((v) => mulQ(v, k)) : [...r]);
    return this.#push(`${R(i)} ← ${fmt(k)}·${R(i)}`, next);
  }
  add(i, j, c) {
    if (i === j)
      throw new RangeError("Add a multiple of a different row");
    const k = toPair(c);
    const next = this.M.map((r, t) => t === i ? r.map((v, col) => addQ(v, mulQ(k, this.M[j][col]))) : [...r]);
    return this.#push(`${R(i)} ← ${R(i)} ${k[0] < 0n ? "−" : "+"} ${fmt([k[0] < 0n ? -k[0] : k[0], k[1]])}·${R(j)}`, next);
  }
  undo() {
    const last = this.history.pop();
    if (last)
      this.M = last.M;
    return last?.label ?? null;
  }
  #leads() {
    return this.M.map((r) => {
      const j = r.slice(0, this.columns).findIndex((v) => !isZ(v));
      return j;
    });
  }
  isEchelon() {
    const leads = this.#leads();
    let last = -1;
    let seenZero = false;
    for (const j of leads) {
      if (j < 0) {
        seenZero = true;
        continue;
      }
      if (seenZero || j <= last)
        return false;
      last = j;
    }
    return true;
  }
  isReduced() {
    if (!this.isEchelon())
      return false;
    return this.#leads().every((j, i) => j < 0 || this.M[i][j][0] === 1n && this.M[i][j][1] === 1n && this.M.every((r, t) => t === i || isZ(r[j])));
  }
  hint() {
    const m = this.M.length;
    let r = 0;
    for (let col = 0;col < this.columns && r < m; col += 1) {
      let p = r;
      while (p < m && isZ(this.M[p][col]))
        p += 1;
      if (p === m)
        continue;
      const done = this.M[r][col][0] === 1n && this.M[r][col][1] === 1n && this.M.every((row, i) => i === r || isZ(row[col]));
      if (done && p === r) {
        r += 1;
        continue;
      }
      if (p !== r && isZ(this.M[r][col]))
        return { label: `${R(r)} ↔ ${R(p)}`, why: `Get a nonzero pivot into row ${r + 1}, column ${col + 1}.`, apply: () => this.swap(r, p) };
      const piv = this.M[r][col];
      if (!(piv[0] === 1n && piv[1] === 1n))
        return { label: `${R(r)} ← ${fmt(divQ([1n, 1n], piv))}·${R(r)}`, why: "Make the pivot 1.", apply: () => this.scale(r, divQ([1n, 1n], piv)) };
      const i = this.M.findIndex((row, t) => t !== r && !isZ(row[col]));
      const f = this.M[i][col];
      return { label: `${R(i)} ← ${R(i)} − ${fmt(f)}·${R(r)}`, why: `Clear column ${col + 1} in row ${i + 1}.`, apply: () => this.add(i, r, subQ([0n, 1n], f)) };
    }
    return null;
  }
}

// ../shelf/linalg/src/teach/index.js
var Z = [0n, 1n];
var ONE = [1n, 1n];
var isZ2 = ([n]) => n === 0n;
var fmt2 = ([n, d]) => d === 1n ? `${n}` : `${n}/${d}`;
var fmtSigned = (p) => p[0] < 0n ? `− ${fmt2([-p[0], p[1]])}` : `+ ${fmt2(p)}`;
var snap = (M) => M.map((row) => row.map(fmt2));
var sub2 = (k) => String(k).split("").map((c) => "₀₁₂₃₄₅₆₇₈₉"[c]).join("");
var R2 = (i) => `R${sub2(i + 1)}`;
var x = (j) => `x${sub2(j + 1)}`;
var pairsOf = (A) => Matrix2.from(A).pairs();
var neg = ([n, d]) => [-n, d];
var coefTimes = (c, what) => c[0] === 1n && c[1] === 1n ? what : `${fmt2(c)}·${what}`;
function gaussJordan(input, { bar = null, columns } = {}) {
  const M = pairsOf(input).map((r) => [...r]);
  const m = M.length;
  const n = M[0]?.length ?? 0;
  const cols = columns ?? (bar ?? n);
  const steps = [{
    title: "Start",
    text: bar === null ? "We reduce the matrix with three kinds of row operation: swap two rows, multiply a row by a nonzero number, and add a multiple of one row to another. None of them changes the solutions of the system the rows describe." : "The matrix is augmented: everything right of the bar is carried along. Row operations on the whole augmented matrix never change the solutions.",
    matrix: snap(M),
    bar
  }];
  const pivots = [];
  let r = 0;
  for (let col = 0;col < cols && r < m; col += 1) {
    let p = r;
    while (p < m && isZ2(M[p][col]))
      p += 1;
    if (p === m) {
      steps.push({
        title: `Column ${col + 1}: no pivot`,
        text: `Every entry of column ${col + 1} from row ${r + 1} down is 0, so there is nothing to pivot on. ${bar !== null ? `The unknown ${x(col)} will be free.` : "This column will not hold a leading 1."}`,
        matrix: snap(M),
        bar,
        rows: [],
        note: "free"
      });
      continue;
    }
    if (p !== r) {
      [M[p], M[r]] = [M[r], M[p]];
      steps.push({
        title: `Swap ${R2(r)} ↔ ${R2(p)}`,
        text: `Row ${r + 1} has 0 in column ${col + 1}, so bring up row ${p + 1}, which does not.`,
        matrix: snap(M),
        bar,
        pivot: [r, col],
        rows: [r, p],
        op: { type: "swap", i: r, j: p }
      });
    }
    const piv = M[r][col];
    if (!(piv[0] === 1n && piv[1] === 1n)) {
      const c = divQ(ONE, piv);
      M[r] = M[r].map((v) => mulQ(v, c));
      steps.push({
        title: `${R2(r)} ← ${fmt2(c)}·${R2(r)}`,
        text: `Divide row ${r + 1} by the pivot ${fmt2(piv)} so the pivot becomes 1.`,
        matrix: snap(M),
        bar,
        pivot: [r, col],
        rows: [r],
        op: { type: "scale", i: r, c: fmt2(c) }
      });
    }
    for (let i = 0;i < m; i += 1) {
      if (i === r || isZ2(M[i][col]))
        continue;
      const f = M[i][col];
      M[i] = M[i].map((v, j) => subQ(v, mulQ(f, M[r][j])));
      steps.push({
        title: `${R2(i)} ← ${R2(i)} ${f[0] < 0n ? "+" : "−"} ${coefTimes([abs3(f[0]), f[1]], R2(r))}`,
        text: `Clear the ${fmt2(f)} in row ${i + 1}, column ${col + 1}, using the pivot row. ${i < r ? "Clearing above the pivot too is what makes the form reduced." : ""}`,
        matrix: snap(M),
        bar,
        pivot: [r, col],
        rows: [i],
        op: { type: "add", i, j: r, c: fmt2(neg(f)) }
      });
    }
    pivots.push(col);
    r += 1;
  }
  steps.push({
    title: "Reduced row echelon form",
    text: `Each nonzero row starts with a 1 (a pivot), each pivot is the only nonzero entry in its column, and pivots move right as we go down. Pivot columns: ${pivots.map((c) => c + 1).join(", ") || "none"}. Rank ${pivots.length}.`,
    matrix: snap(M),
    bar
  });
  return { title: "Gauss–Jordan elimination", summary: `rank ${pivots.length}`, steps, result: { matrix: snap(M), pivots, rank: pivots.length, pairs: M } };
}
function solveSystem(aInput, bInput) {
  const A = pairsOf(aInput);
  let B = Matrix2.from(bInput);
  if (B.rows !== A.length && B.rows === 1)
    B = B.transpose();
  const b = B.pairs();
  const n = A[0].length;
  const wide = A.map((row, i) => [...row, ...b[i]]);
  const walk = gaussJordan(Matrix2.fromPairs(wide), { bar: n });
  const { pairs: M, pivots } = walk.result;
  const steps = walk.steps;
  const bad = M.findIndex((row) => row.slice(0, n).every(isZ2) && row.slice(n).some((v) => !isZ2(v)));
  let result;
  if (bad >= 0) {
    steps.push({
      title: "No solution",
      text: `Row ${bad + 1} now reads 0 = ${fmt2(M[bad][n])}. That is impossible, so the system is inconsistent: no x satisfies every equation.`,
      matrix: snap(M),
      bar: n,
      rows: [bad]
    });
    result = { status: "none" };
  } else {
    const free = Array.from({ length: n }, (_, j) => j).filter((j) => !pivots.includes(j));
    const lines = pivots.map((col, r) => {
      const terms = free.filter((f) => !isZ2(M[r][f])).map((f) => `${fmtSigned(neg(M[r][f]))}·${x(f)}`);
      return `${x(col)} = ${fmt2(M[r][n])}${terms.length ? " " + terms.join(" ") : ""}`;
    });
    free.forEach((f) => lines.push(`${x(f)} is free`));
    steps.push({
      title: free.length ? "Infinitely many solutions" : "The unique solution",
      text: free.length ? `Each pivot row expresses one pivot unknown in terms of the free ones. Choose any values for ${free.map(x).join(", ")}: every choice gives a solution.` : "Every unknown has a pivot, so each row reads off one unknown directly.",
      matrix: snap(M),
      bar: n,
      lines
    });
    result = { status: free.length ? "infinite" : "unique", lines, free };
  }
  return { title: "Solving a linear system", summary: result.status, steps, result };
}
function inverse(input) {
  const A = pairsOf(input);
  const n = A.length;
  const wide = A.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => i === j ? ONE : Z)]);
  const walk = gaussJordan(Matrix2.fromPairs(wide), { bar: n });
  const { pairs: M, pivots } = walk.result;
  const ok = pivots.length === n;
  walk.steps.push(ok ? { title: "Read off the inverse", text: "The left half became the identity, so the row operations, applied to I on the right, built A⁻¹ there.", matrix: snap(M.map((r) => r.slice(n))) } : { title: "Not invertible", text: `Only ${pivots.length} pivots for ${n} columns: the left half cannot become I. A is singular.`, matrix: snap(M), bar: n });
  return { title: "Inverse by Gauss–Jordan", summary: ok ? "invertible" : "singular", steps: walk.steps, result: ok ? snap(M.map((r) => r.slice(n))) : null };
}
function determinantByElimination(input) {
  const M = pairsOf(input).map((r) => [...r]);
  const n = M.length;
  let sign = 1;
  const steps = [{ title: "Start", text: "Reduce to upper triangular form. A swap flips the sign of the determinant; adding a multiple of one row to another leaves it unchanged. Then the determinant is the product of the diagonal.", matrix: snap(M) }];
  for (let col = 0;col < n; col += 1) {
    let p = col;
    while (p < n && isZ2(M[p][col]))
      p += 1;
    if (p === n) {
      steps.push({ title: `Column ${col + 1}: no pivot`, text: "A zero column below the diagonal means the rows are dependent: the determinant is 0.", matrix: snap(M) });
      return { title: "Determinant by elimination", summary: "0", steps, result: "0" };
    }
    if (p !== col) {
      [M[p], M[col]] = [M[col], M[p]];
      sign = -sign;
      steps.push({ title: `Swap ${R2(col)} ↔ ${R2(p)}`, text: `A swap multiplies the determinant by −1 (sign now ${sign > 0 ? "+" : "−"}).`, matrix: snap(M), rows: [col, p], pivot: [col, col] });
    }
    for (let i = col + 1;i < n; i += 1) {
      if (isZ2(M[i][col]))
        continue;
      const f = divQ(M[i][col], M[col][col]);
      M[i] = M[i].map((v, j) => subQ(v, mulQ(f, M[col][j])));
      steps.push({ title: `${R2(i)} ← ${R2(i)} ${f[0] < 0n ? "+" : "−"} ${coefTimes([abs3(f[0]), f[1]], R2(col))}`, text: "Adding a multiple of another row does not change the determinant.", matrix: snap(M), rows: [i], pivot: [col, col] });
    }
  }
  let d = sign > 0 ? ONE : [-1n, 1n];
  for (let i = 0;i < n; i += 1)
    d = mulQ(d, M[i][i]);
  steps.push({ title: "Multiply the diagonal", text: `${sign < 0 ? "−" : ""}(${M.map((r, i) => fmt2(r[i])).join(")·(")}) = ${fmt2(d)}`, matrix: snap(M) });
  return { title: "Determinant by elimination", summary: fmt2(d), steps, result: fmt2(d) };
}
function cofactorExpansion(input) {
  const A = pairsOf(input);
  const n = A.length;
  if (n > 5)
    throw new RangeError("cofactor expansion is shown for at most 5×5");
  const steps = [{ title: "Start", text: "Expand along the first row: det A = Σ (−1)^(1+j) · a₁ⱼ · det(M₁ⱼ), where M₁ⱼ deletes row 1 and column j.", matrix: snap(A) }];
  let total = Z;
  const table = [];
  for (let j = 0;j < n; j += 1) {
    const minor = A.slice(1).map((r) => r.filter((_, k) => k !== j));
    const dm = n === 1 ? ONE : run(determinantBareiss(minor));
    const term = mulQ(mulQ(A[0][j], dm), j % 2 ? [-1n, 1n] : ONE);
    total = addQ(total, term);
    table.push([`${j + 1}`, j % 2 ? "−" : "+", fmt2(A[0][j]), fmt2(dm), fmt2(term)]);
    steps.push({
      title: `Term ${j + 1}`,
      text: `Delete row 1 and column ${j + 1}. The minor has determinant ${fmt2(dm)}; with sign ${j % 2 ? "−" : "+"} and entry ${fmt2(A[0][j])} the term is ${fmt2(term)}.${isZ2(A[0][j]) ? " (A zero entry makes the whole term 0, which is why one expands along rows with many zeros.)" : ""}`,
      matrix: snap(A),
      rows: [0],
      cols: [j],
      minor: snap(minor)
    });
  }
  steps.push({ title: "Add the terms", text: `det A = ${fmt2(total)}`, table: { head: ["j", "sign", "a₁ⱼ", "det M₁ⱼ", "term"], rows: table } });
  return { title: "Cofactor expansion", summary: fmt2(total), steps, result: fmt2(total) };
}
function bareiss(input) {
  const { rows: ints, scales } = integerRows(pairsOf(input));
  const M = ints.map((r) => [...r]);
  const n = M.length;
  const s = (v) => `${v}`;
  const steps = [];
  if (scales.some((c) => c !== 1n)) {
    steps.push({ title: "Clear denominators", text: `Multiply each row by the least common multiple of its denominators (${scales.join(", ")}). The determinant gets multiplied by their product, ${scales.reduce((a, b) => a * b, 1n)}, which we divide out at the end.`, matrix: M.map((r) => r.map(s)) });
  } else {
    steps.push({ title: "Start", text: "All entries are integers. Bareiss elimination keeps them integers: each update is (p·a − b·c) / previous pivot, and that division is always exact.", matrix: M.map((r) => r.map(s)) });
  }
  let prev = 1n;
  let sign = 1n;
  for (let k = 0;k < n; k += 1) {
    let p = k;
    while (p < n && M[p][k] === 0n)
      p += 1;
    if (p === n) {
      steps.push({ title: "Zero column", text: "No nonzero pivot: the determinant is 0.", matrix: M.map((r) => r.map(s)) });
      return { title: "Bareiss elimination", summary: "0", steps, result: "0" };
    }
    if (p !== k) {
      [M[p], M[k]] = [M[k], M[p]];
      sign = -sign;
      steps.push({ title: `Swap ${R2(k)} ↔ ${R2(p)}`, text: "Swapping flips the sign.", matrix: M.map((r) => r.map(s)), rows: [k, p] });
    }
    const piv = M[k][k];
    for (let i = k + 1;i < n; i += 1) {
      for (let j = k + 1;j < n; j += 1)
        M[i][j] = (piv * M[i][j] - M[i][k] * M[k][j]) / prev;
      M[i][k] = 0n;
    }
    steps.push({
      title: `Pivot ${k + 1}: ${piv}`,
      text: `For every entry below and right of the pivot: a ← (${piv}·a − (its entry in the pivot column)·(its entry in the pivot row)) / ${prev}, the previous pivot. Each new entry is a ${k + 2}×${k + 2} minor of the original matrix (Sylvester's identity), so the division leaves no remainder and the numbers stay as small as they can.`,
      matrix: M.map((r) => r.map(s)),
      pivot: [k, k]
    });
    prev = piv;
  }
  const d = reduce(sign * M[n - 1][n - 1], scales.reduce((a, b) => a * b, 1n));
  steps.push({ title: "Determinant", text: `The last pivot ${M[n - 1][n - 1]} is the determinant of the scaled matrix${sign < 0n ? " (with the sign flipped for the swaps)" : ""}; dividing by the row scales gives ${fmt2(d)}.` });
  return { title: "Bareiss elimination", summary: fmt2(d), steps, result: fmt2(d) };
}
function modularDeterminant(input, { start = 101 } = {}) {
  const { rows, scales } = integerRows(pairsOf(input));
  const bits = hadamardBits(rows);
  const bound = 2n ** BigInt(bits);
  const steps = [{
    title: "How big can the answer be?",
    text: `Hadamard's inequality: |det| ≤ product of the row lengths ≤ 2^${bits}. So if we know det modulo a number bigger than 2·2^${bits}, we know det exactly. Instead of one big computation we do several small ones, one per prime, where every number stays below the prime.`,
    matrix: rows.map((r) => r.map(String))
  }];
  const primes = [];
  for (let p = start;primes.reduce((a, q) => a * BigInt(q), 1n) <= 2n * bound; p += 1) {
    let isP = p > 1;
    for (let q = 2;q * q <= p; q += 1)
      if (p % q === 0) {
        isP = false;
        break;
      }
    if (isP)
      primes.push(p);
  }
  let x = 0n;
  let M = 1n;
  const table = [];
  for (const p of primes) {
    const r = detMod(rows, p);
    const P = BigInt(p);
    let inv = 1n;
    const mm = (M % P + P) % P;
    for (let t = 1n;t < P; t += 1n)
      if (mm * t % P === 1n) {
        inv = t;
        break;
      }
    const t = ((BigInt(r) - x) % P + P) % P * inv % P;
    x += M * t;
    M *= P;
    table.push([`${p}`, `${r}`, `${x}`, `${M}`]);
    steps.push({
      title: `Modulo ${p}`,
      text: `Eliminate with arithmetic mod ${p}, where every number stays below ${p}: det ≡ ${r} (mod ${p}). The Chinese remainder theorem combines this with the earlier residues: ${x} is the only number below ${M} that matches all of them.`,
      table: { head: ["prime", "det mod p", "combined", "modulus"], rows: [...table] }
    });
  }
  const signed = x > M / 2n ? x - M : x;
  const d = reduce(signed, scales.reduce((a, b) => a * b, 1n));
  steps.push({ title: "Symmetric representative", text: `The modulus ${M} exceeds twice the bound, so the true determinant is the representative nearest 0: ${signed}${scales.some((c) => c !== 1n) ? `, divided by the row scales: ${fmt2(d)}` : ""}.` });
  return { title: "Determinant by the Chinese remainder theorem", summary: fmt2(d), steps, result: fmt2(d) };
}
function guessAndCheck(aInput, bInput) {
  const A = Matrix2.from(aInput);
  let B = Matrix2.from(bInput);
  if (B.rows !== A.rows && B.rows === 1)
    B = B.transpose();
  const fl = solveFloat(A.float(), A.rows, A.cols, B.toNumbers()).value;
  const steps = [{ title: "Float solve", text: "Solve in ordinary floating point first. It is fast but each value carries rounding error.", table: { head: ["unknown", "float value"], rows: (fl.x ?? []).map((r, i) => [x(i), `${r[0]}`]) } }];
  if (fl.status !== "unique") {
    steps.push({ title: "No unique float solution", text: "The guess needs a unique solution; the exact solver would use elimination instead." });
    return { title: "Guess and check", summary: "no guess", steps, result: null };
  }
  const guesses = fl.x.map((r) => guessRational(r[0], 1e6));
  steps.push({
    title: "Nearest simple fractions",
    text: "For each value, run the continued-fraction expansion and stop at the last convergent with denominator up to 10⁶. If the true answer has small denominators, this recovers it exactly.",
    table: { head: ["unknown", "float", "guess"], rows: fl.x.map((r, i) => [x(i), `${r[0]}`, guesses[i] ? fmt2(guesses[i]) : "—"]) }
  });
  if (guesses.some((g) => !g))
    return { title: "Guess and check", summary: "no guess", steps, result: null };
  const X = Matrix2.fromPairs(guesses.map((g) => [g]));
  const AX = A.multiply(X);
  const ok = AX.equals(B);
  steps.push({
    title: ok ? "Check passes" : "Check fails",
    text: ok ? "Multiply A by the guessed fractions in exact arithmetic: it gives b exactly. A guess is never trusted on its own; this check is the proof." : "Exactly, A·x ≠ b, so the answer does not have small denominators. The library falls back to exact elimination.",
    table: { head: ["row", "A·x (exact)", "b"], rows: AX.toStrings().map((r, i) => [`${i + 1}`, r[0], B.toStrings()[i][0]]) }
  });
  return { title: "Guess and check", summary: ok ? "exact" : "fallback", steps, result: ok ? X.toStrings().map((r) => r[0]) : null };
}
function gramSchmidt(input) {
  const A = pairsOf(input);
  const m = A.length;
  const n = A[0].length;
  const col = (j) => A.map((r) => r[j]);
  const dot = (u, v) => u.reduce((s, a, i) => addQ(s, mulQ(a, v[i])), Z);
  const qs = [];
  const steps = [{ title: "Start", text: "Make the columns perpendicular one at a time: from each column subtract its projection onto every earlier result. Projections use (a·q)/(q·q), which needs no square roots, so everything stays exact.", matrix: snap(A) }];
  for (let j = 0;j < n; j += 1) {
    let v = col(j);
    const parts = [];
    for (const [k, q] of qs.entries()) {
      const qq = dot(q, q);
      if (isZ2(qq))
        continue;
      const c = divQ(dot(col(j), q), qq);
      parts.push(`(${fmt2(c)})·q${sub2(k + 1)}`);
      v = v.map((a, i) => subQ(a, mulQ(c, q[i])));
    }
    qs.push(v);
    steps.push({
      title: `q${sub2(j + 1)}`,
      text: `q${sub2(j + 1)} = a${sub2(j + 1)}${parts.length ? " − " + parts.join(" − ") : ""}${v.every(isZ2) ? ". It is the zero vector: column " + (j + 1) + " depends on the earlier ones." : ""}`,
      matrix: snap(Array.from({ length: m }, (_, i) => qs.map((q) => q[i]))),
      cols: [j]
    });
  }
  const norms = qs.map((q) => fmt2(dot(q, q)));
  steps.push({ title: "Squared lengths", text: `‖q‖² = ${norms.join(", ")}. Dividing each q by √‖q‖² would make them orthonormal; that is the only step that leaves the rationals.` });
  return { title: "Gram–Schmidt", summary: `${qs.filter((q) => !q.every(isZ2)).length} independent`, steps, result: { Q: snap(Array.from({ length: m }, (_, i) => qs.map((q) => q[i]))), normsSquared: norms } };
}
function lu(input) {
  const U = pairsOf(input).map((r) => [...r]);
  const n = U.length;
  const L = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? ONE : Z));
  const perm = Array.from({ length: n }, (_, i) => i);
  const steps = [{ title: "Start", text: "Eliminate below each pivot, and record each multiplier in L at the place it cleared. At the end PA = LU, with P recording any row swaps.", matrix: snap(U), L: snap(L) }];
  for (let k = 0;k < Math.min(n, U[0].length); k += 1) {
    let p = k;
    while (p < n && isZ2(U[p][k]))
      p += 1;
    if (p === n)
      continue;
    if (p !== k) {
      [U[p], U[k]] = [U[k], U[p]];
      [perm[p], perm[k]] = [perm[k], perm[p]];
      for (let j = 0;j < k; j += 1)
        [L[p][j], L[k][j]] = [L[k][j], L[p][j]];
      steps.push({ title: `Swap ${R2(k)} ↔ ${R2(p)}`, text: "Zero pivot, so swap rows (and the multipliers already recorded in L).", matrix: snap(U), L: snap(L), rows: [k, p] });
    }
    for (let i = k + 1;i < n; i += 1) {
      if (isZ2(U[i][k]))
        continue;
      const f = divQ(U[i][k], U[k][k]);
      L[i][k] = f;
      U[i] = U[i].map((v, j) => subQ(v, mulQ(f, U[k][j])));
      steps.push({ title: `ℓ${sub2(i + 1)}${sub2(k + 1)} = ${fmt2(f)}`, text: `${R2(i)} ← ${R2(i)} − ${fmt2(f)}·${R2(k)}; the multiplier ${fmt2(f)} goes into L.`, matrix: snap(U), L: snap(L), rows: [i], pivot: [k, k] });
    }
  }
  steps.push({ title: "PA = LU", text: `Row order ${perm.map((p) => p + 1).join(", ")}.`, matrix: snap(U), L: snap(L) });
  return { title: "LU decomposition", summary: `P = (${perm.map((p) => p + 1).join(" ")})`, steps, result: { L: snap(L), U: snap(U), perm } };
}
function leastSquares(aInput, bInput) {
  const A = Matrix2.from(aInput);
  let B = Matrix2.from(bInput);
  if (B.rows !== A.rows && B.rows === 1)
    B = B.transpose();
  const At = A.transpose();
  const AtA = At.multiply(A);
  const Atb = At.multiply(B);
  const steps = [
    { title: "The problem", text: "There are more equations than unknowns, so usually no x solves A·x = b. Look instead for the x that makes the error b − A·x as short as possible.", matrix: A.toStrings() },
    { title: "Normal equations", text: "The shortest error is perpendicular to every column of A: Aᵀ(b − A·x) = 0, so AᵀA·x = Aᵀb. AᵀA is square.", matrix: AtA.augment(Atb).toStrings(), bar: AtA.cols }
  ];
  const walk = solveSystem(AtA, Atb);
  steps.push(...walk.steps.slice(1).map((s) => ({ ...s, title: `Solve: ${s.title}` })));
  return { title: "Least squares", summary: walk.result.status, steps, result: walk.result };
}
function eigen(input) {
  const A = pairsOf(input);
  const n = A.length;
  const cp = run(charpolyPairs(A));
  const steps = [
    { title: "Characteristic polynomial", text: `λ is an eigenvalue when A − λI is singular, i.e. det(λI − A) = 0. Here det(λI − A) = ${formatP(cp, "λ")}.`, matrix: snap(A) }
  ];
  const sf = squareFree5(fromPairs(cp));
  steps.push({
    title: "Repeated factors",
    text: `Split off repeated roots with gcd(p, p′): ${sf.map((f) => `(${formatP(f.factor.map((c) => [c, 1n]), "λ")})${f.multiplicity > 1 ? "^" + f.multiplicity : ""}`).join(" · ")}. Each factor now has only simple roots.`
  });
  const found = [];
  for (const f of sf) {
    const sturm = sturmWalk(f.factor);
    steps.push(...sturm.steps);
    for (const r of sturm.result)
      found.push({ value: r, multiplicity: f.multiplicity });
  }
  for (const { value, multiplicity } of found) {
    if (!value.isRational)
      continue;
    const lam = value.rational;
    const shifted = A.map((row, i) => row.map((v, j) => i === j ? subQ(v, lam) : v));
    const w = gaussJordan(Matrix2.fromPairs(shifted));
    const free = Array.from({ length: n }, (_, j) => j).filter((j) => !w.result.pivots.includes(j));
    steps.push({
      title: `Eigenvectors for λ = ${fmt2(lam)}`,
      text: `Row reduce A − ${fmt2(lam)}I. ${free.length} free column${free.length === 1 ? "" : "s"}, so the eigenspace has dimension ${free.length} (algebraic multiplicity ${multiplicity}).${free.length < multiplicity ? " Fewer eigenvectors than the multiplicity: A is not diagonalizable." : ""}`,
      matrix: w.result.matrix
    });
  }
  return { title: "Eigenvalues", summary: found.map((f) => f.value.toString(8)).join(", "), steps, result: found };
}
function sturmWalk(p) {
  const P = p.map((c) => [c, 1n]);
  const chain = [p, derivative3(p)];
  while (degree(chain[chain.length - 1]) > 0) {
    const a = chain[chain.length - 2].map((c) => [c, 1n]);
    const b = chain[chain.length - 1].map((c) => [c, 1n]);
    let r = [...a];
    const db = b.length - 1;
    while (r.length - 1 >= db && r.length) {
      const k = r.length - 1 - db;
      const c = divQ(r[r.length - 1], b[db]);
      for (let i = 0;i <= db; i += 1)
        r[k + i] = subQ(r[k + i], mulQ(c, b[i]));
      while (r.length && isZ2(r[r.length - 1]))
        r.pop();
    }
    if (!r.length)
      break;
    chain.push(fromPairs(r.map(neg)).map((c) => c));
    const last = chain[chain.length - 1];
    const lead = r[r.length - 1];
    if (last[last.length - 1] > 0n !== -lead[0] > 0n)
      chain[chain.length - 1] = last.map((c) => -c);
  }
  const V = (pt) => {
    let v = 0;
    let last = 0;
    for (const q of chain) {
      const s = signAt(q, pt);
      if (s === 0)
        continue;
      if (last && s !== last)
        v += 1;
      last = s;
    }
    return v;
  };
  const roots = isolate2(p);
  const steps = [{
    title: `Sturm sequence for ${formatP(P, "λ")}`,
    text: "Sturm's theorem: start with p and p′, keep taking negated remainders. The number of real roots in (a, b] is V(a) − V(b), where V(x) counts sign changes along the sequence at x. Counting is exact, so we can bisect until each interval holds one root.",
    lines: chain.map((q, i) => `S${sub2(i)} = ${formatP(q.map((c) => [c, 1n]), "λ")}`)
  }];
  const table = roots.map((r) => r.isRational ? [fmt2(r.rational), fmt2(r.rational), "exact"] : [fmt2(r.lo), fmt2(r.hi), `${V(r.lo) - V(r.hi)} root`]);
  steps.push({ title: "Isolating intervals", text: `${roots.length} real root${roots.length === 1 ? "" : "s"}. Each interval below holds exactly one; bisecting it further pins the root down to as many digits as wanted.`, table: { head: ["from", "to", "count"], rows: table } });
  const r0 = roots.find((r) => !r.isRational);
  if (r0) {
    const rows = [];
    const lo = [...r0.lo];
    const hi = [...r0.hi];
    let a = lo;
    let b = hi;
    const sa = signAt(p, a);
    for (let k = 0;k < 8; k += 1) {
      const m = reduce(a[0] * b[1] + b[0] * a[1], 2n * a[1] * b[1]);
      const s = signAt(p, m);
      rows.push([fmt2(a), fmt2(b), fmt2(m), s > 0 ? "+" : s < 0 ? "−" : "0"]);
      if (s === sa)
        a = m;
      else
        b = m;
    }
    steps.push({ title: "Bisection", text: "Halve the interval and keep the half where p changes sign. Each step gains one bit; the library does this on demand, so the number stays exact and you choose the precision.", table: { head: ["a", "b", "midpoint", "sign of p"], rows } });
  }
  return { title: "Sturm sequences", summary: `${roots.length} real roots`, steps, result: roots };
}
function newtonKrawczyk(coeffs, { x0 = 1, iterations = 5 } = {}) {
  const p = coeffs.map((c) => toPair(c));
  const dp = p.slice(1).map((c, i) => mulQ(c, [BigInt(i + 1), 1n]));
  const ev = (q, x) => q.reduceRight((s, c) => addQ(mulQ(s, x), c), Z);
  const steps = [{ title: "Newton's method", text: `Root of p(x) = ${formatP(p)}: x ← x − p(x)/p′(x). Floats converge fast but never prove anything; exact rationals prove nothing either and their denominators roughly double every step.` }];
  let xf = Number(x0);
  let xq = toPair(x0);
  const rows = [];
  for (let k = 0;k < iterations; k += 1) {
    const pf = coeffs.reduceRight((s, c) => s * xf + Number(c), 0);
    const dpf = coeffs.slice(1).reduceRight((s, c, i) => s * xf + Number(c) * (i + 1), 0);
    xf -= pf / dpf;
    xq = subQ(xq, divQ(ev(p, xq), ev(dp, xq)));
    rows.push([`${k + 1}`, `${xf}`, fmt2(xq).length > 40 ? `${fmt2(xq).slice(0, 37)}…` : fmt2(xq), `${xq[1].toString().length}`]);
  }
  steps.push({ title: "Iterates", text: "Float and exact Newton side by side.", table: { head: ["step", "float", "exact", "digits in denominator"], rows } });
  const r = 0.000001;
  let X = [toPair(xf - r), toPair(xf + r)];
  const krow = [];
  for (let k = 0;k < 4; k += 1) {
    const m = reduce(X[0][0] * X[1][1] + X[1][0] * X[0][1], 2n * X[0][1] * X[1][1]);
    const y = toPair(1 / pairToNumber(...ev(dp, m)));
    let lo = Z;
    let hi = Z;
    for (let i = dp.length - 1;i >= 0; i -= 1) {
      const prods = [mulQ(lo, X[0]), mulQ(lo, X[1]), mulQ(hi, X[0]), mulQ(hi, X[1])];
      const lt = (u, v) => u[0] * v[1] < v[0] * u[1];
      lo = addQ(prods.reduce((u, v) => lt(u, v) ? u : v), dp[i]);
      hi = addQ(prods.reduce((u, v) => lt(u, v) ? v : u), dp[i]);
    }
    const c = [subQ(ONE, mulQ(y, y[0] > 0n ? hi : lo)), subQ(ONE, mulQ(y, y[0] > 0n ? lo : hi))];
    const d = [subQ(X[0], m), subQ(X[1], m)];
    const lt = (u, v) => u[0] * v[1] < v[0] * u[1];
    const prods = [mulQ(c[0], d[0]), mulQ(c[0], d[1]), mulQ(c[1], d[0]), mulQ(c[1], d[1])];
    const base = subQ(m, mulQ(y, ev(p, m)));
    const K = [addQ(base, prods.reduce((u, v) => lt(u, v) ? u : v)), addQ(base, prods.reduce((u, v) => lt(u, v) ? v : u))];
    const inside = lt(X[0], K[0]) && lt(K[1], X[1]);
    krow.push([`${k + 1}`, `${pairToNumber(...X[0])} … ${pairToNumber(...X[1])}`, `${pairToNumber(...subQ(K[1], K[0])).toExponential(2)}`, inside ? "K ⊂ X: unique root" : "not yet"]);
    if (inside)
      X = K;
    else
      break;
  }
  steps.push({
    title: "Krawczyk certificate",
    text: "Take an interval X around the float answer, its midpoint m and y ≈ 1/p′(m). K(X) = m − y·p(m) + (1 − y·p′(X))(X − m) is computed with exact interval arithmetic. If K(X) lies inside X, the mean value theorem proves X holds exactly one root; repeating shrinks the interval quadratically.",
    table: { head: ["round", "X", "width of K", "verdict"], rows: krow }
  });
  return { title: "Newton and Krawczyk", summary: krow.length && krow[0][3].startsWith("K") ? "certified" : "not certified", steps, result: { float: xf } };
}
function powerBySquaring(input, k) {
  const A = Matrix2.from(input);
  let e = BigInt(k);
  const bitsStr = e.toString(2);
  const steps = [{ title: "Binary exponent", text: `${k} in binary is ${bitsStr}. Square A repeatedly (A, A², A⁴, …) and multiply together the powers for the 1 bits: about ${2 * bitsStr.length} products instead of ${k}.` }];
  let base = A;
  let result = Matrix2.identity(A.rows);
  let power = 1n;
  const parts = [];
  while (e > 0n) {
    if (e & 1n) {
      result = result.multiply(base);
      parts.push(`A^${power}`);
      steps.push({ title: `Use A^${power}`, text: `The bit for ${power} is 1: multiply it in. Product so far: ${parts.join("·")}.`, matrix: result.toStrings() });
    }
    e >>= 1n;
    if (e > 0n) {
      base = base.multiply(base);
      power *= 2n;
      steps.push({ title: `Square to A^${power}`, text: "", matrix: base.toStrings() });
    }
  }
  return { title: "Powers by squaring", summary: `A^${k}`, steps, result: result.toStrings() };
}
function jordanBlocks(input, lambda) {
  const A = Matrix2.from(input);
  const lam = toPair(lambda);
  const n = A.rows;
  const N = A.subtract(Matrix2.identity(n).scale(fmt2(lam)));
  const dims = [0];
  let Nk = N;
  const steps = [{ title: `N = A − ${fmt2(lam)}I`, text: "Jordan blocks for λ are read from how fast the kernels of N, N², N³, … grow. The number of blocks of size at least k is dim ker Nᵏ − dim ker Nᵏ⁻¹.", matrix: N.toStrings() }];
  for (let k = 1;k <= n; k += 1) {
    const r = gaussJordan(Nk).result.rank;
    dims.push(n - r);
    steps.push({ title: `dim ker N${k === 1 ? "" : "^" + k} = ${n - r}`, text: `rank ${r}, so the kernel has dimension ${n} − ${r} = ${n - r}.`, matrix: Nk.toStrings() });
    if (k > 1 && dims[k] === dims[k - 1])
      break;
    Nk = Nk.multiply(N);
  }
  const atLeast = dims.slice(1).map((d, i) => d - dims[i]);
  const blocks = [];
  atLeast.forEach((c, i) => {
    const exactly = c - (atLeast[i + 1] ?? 0);
    for (let t = 0;t < exactly; t += 1)
      blocks.push(i + 1);
  });
  blocks.sort((a, b) => b - a);
  steps.push({ title: "Blocks", text: `Blocks of size ≥ k: ${atLeast.join(", ")}. So the blocks for λ = ${fmt2(lam)} have sizes ${blocks.join(", ") || "none (λ is not an eigenvalue)"}.` });
  return { title: "Jordan blocks", summary: blocks.join(", "), steps, result: blocks };
}
function exponentialSeries(input, { terms = 12 } = {}) {
  const A = Matrix2.from(input).toNumbers();
  const n = A.length;
  const norm = Math.max(...A.map((r) => r.reduce((s, v) => s + Math.abs(v), 0)));
  let s = 0;
  while (norm / 2 ** s > 0.5)
    s += 1;
  const mul = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((acc, v, k) => acc + v * Y[k][j], 0)));
  const B = A.map((r) => r.map((v) => v / 2 ** s));
  let term = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
  let sum = term.map((r) => [...r]);
  const rows = [];
  for (let k = 1;k <= terms; k += 1) {
    term = mul(term, B).map((r) => r.map((v) => v / k));
    sum = sum.map((r, i) => r.map((v, j) => v + term[i][j]));
    rows.push([`${k}`, sum[0].map((v) => v.toPrecision(10)).join(", "), Math.max(...term.flat().map(Math.abs)).toExponential(1)]);
  }
  const steps = [
    { title: "The series", text: "exp(A) = I + A + A²/2! + A³/3! + …. It always converges, but slowly when A is large, and large terms cancel badly in floating point." },
    { title: `Scale by 2^${s}`, text: `‖A‖ = ${norm}. Use B = A/2^${s}, whose norm is at most 1/2, so the terms shrink at least as fast as 1/(2ᵏ·k!). Then exp(A) = exp(B)^(2^${s}): square ${s} times.` },
    { title: "Partial sums of exp(B), first row", text: "The last column is the size of the term just added; it bounds the error that remains. The library adds a rigorous bound for the whole tail to every entry, as an interval.", table: { head: ["k", "first row of the sum", "term size"], rows } }
  ];
  for (let k = 0;k < s; k += 1)
    sum = mul(sum, sum);
  steps.push({ title: "Square back", text: `After ${s} squarings: first row ${sum[0].map((v) => v.toPrecision(12)).join(", ")}.` });
  return { title: "The matrix exponential", summary: "series", steps, result: sum };
}
function fourSubspaces(input) {
  const A = Matrix2.from(input);
  const m = A.rows;
  const n = A.cols;
  const g = gaussJordan(A);
  const { pivots, pairs: Rm } = g.result;
  const r = pivots.length;
  const free = [...Array(n).keys()].filter((j) => !pivots.includes(j));
  const steps = [{ title: "A", text: `A is ${m}×${n}: it sends vectors with ${n} entries to vectors with ${m} entries. Four subspaces describe it completely; one row reduction finds three of them.`, matrix: A.toStrings() }];
  steps.push({ title: "Row reduce", text: `Row operations do not change which combinations of columns vanish, so the reduced form R has the same null space and row space as A. Pivot columns: ${pivots.map((c) => c + 1).join(", ") || "none"}, so the rank is ${r}.`, matrix: g.result.matrix, cols: pivots });
  steps.push({ title: "Column space", text: r ? `The pivot columns of A itself (not of R) are a basis for the column space, the set of all A·x: columns ${pivots.map((c) => c + 1).join(", ")}. Its dimension is the rank, ${r}.` : "A is zero, so its column space is {0}.", matrix: A.toStrings(), cols: pivots });
  steps.push({ title: "Row space", text: r ? `The ${r} nonzero rows of R are a basis for the row space. They are independent because each has a 1 where the others have 0.` : "The row space is {0}.", matrix: snap(Rm), rows: [...Array(r).keys()] });
  const nullBasis = free.map((f) => {
    const v = Array(n).fill(Z);
    v[f] = ONE;
    pivots.forEach((pc, i) => {
      v[pc] = neg(Rm[i][f]);
    });
    return v;
  });
  steps.push({
    title: "Null space",
    text: free.length ? `Free columns ${free.map((c) => c + 1).join(", ")} give one solution of A·x = 0 each: set that free variable to 1, the other free ones to 0, and read the pivot variables off R. These ${free.length} vectors are a basis; rank + nullity = ${r} + ${free.length} = ${n}.` : `Every column has a pivot, so A·x = 0 only for x = 0: the null space is {0}, and rank ${r} = ${n} columns.`,
    matrix: free.length ? nullBasis[0].map((_, i) => nullBasis.map((v) => fmt2(v[i]))) : undefined
  });
  const gt = gaussJordan(A.transpose());
  const pt = gt.result.pivots;
  const freeT = [...Array(m).keys()].filter((j) => !pt.includes(j));
  const leftBasis = freeT.map((f) => {
    const v = Array(m).fill(Z);
    v[f] = ONE;
    pt.forEach((pc, i) => {
      v[pc] = neg(gt.result.pairs[i][f]);
    });
    return v;
  });
  steps.push({
    title: "Left null space",
    text: freeT.length ? `The left null space holds the y with yᵀA = 0, the null space of Aᵀ. Row reducing Aᵀ the same way gives ${freeT.length} basis vectors (as columns). Each one says which combination of the equations cancels, which is exactly the condition for A·x = b to be solvable: yᵀb = 0.` : `Aᵀ has a pivot in every column, so the left null space is {0}: A·x = b is solvable for every b.`,
    matrix: freeT.length ? leftBasis[0].map((_, i) => leftBasis.map((v) => fmt2(v[i]))) : undefined
  });
  steps.push({ title: "The picture", text: `Row space (dimension ${r}) ⟂ null space (dimension ${n - r}) inside Qⁿ, n = ${n}; column space (dimension ${r}) ⟂ left null space (dimension ${m - r}) inside Qᵐ, m = ${m}. A maps the row space one-to-one onto the column space.` });
  return { title: "The four fundamental subspaces", summary: `rank ${r}`, steps, result: { rank: r, nullity: n - r, leftNullity: m - r } };
}
function dixonLifting(aInput, bInput, { p = 97 } = {}) {
  const A = Matrix2.from(aInput);
  let B = Matrix2.from(bInput);
  if (B.rows !== A.rows && B.rows === 1)
    B = B.transpose();
  const n = A.rows;
  if (!A.isSquare)
    throw new RangeError("dixonLifting needs a square matrix");
  const { rows: ints } = integerRows(A.augment(B).pairs());
  const Ai = ints.map((r) => r.slice(0, n));
  const bi = ints.map((r) => r[n]);
  const P = BigInt(p);
  const mod = (x) => (x % P + P) % P;
  const steps = [{ title: "The system", text: `Clear denominators row by row so every entry is an integer. The plan: find x modulo ${p}, then modulo ${p}², ${p}³, …, one base-${p} digit at a time, using only arithmetic below ${p} and integer updates.`, matrix: ints.map((r) => r.map(String)), bar: n }];
  const W = Ai.map((r, i) => [...r.map(mod), ...Ai.map((_, j) => i === j ? 1n : 0n)]);
  const invP = (a) => {
    let [r0, r1, s0, s1] = [P, mod(a), 0n, 1n];
    while (r1) {
      const q = r0 / r1;
      [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
    }
    return mod(s0);
  };
  for (let c = 0;c < n; c += 1) {
    const f = W.findIndex((row, i) => i >= c && mod(row[c]) !== 0n);
    if (f < 0) {
      steps.push({ title: `A is singular mod ${p}`, text: `No pivot in column ${c + 1} modulo ${p}. Either A is singular, or ${p} is an unlucky prime dividing det A; the library would just pick another prime.` });
      return { title: "Dixon lifting", summary: "unlucky prime", steps, result: null };
    }
    [W[c], W[f]] = [W[f], W[c]];
    const iv = invP(W[c][c]);
    W[c] = W[c].map((x) => mod(x * iv));
    for (let i = 0;i < n; i += 1)
      if (i !== c && W[i][c] !== 0n) {
        const k = W[i][c];
        W[i] = W[i].map((x, j) => mod(x - k * W[c][j]));
      }
  }
  const C = W.map((r) => r.slice(n));
  steps.push({ title: `Invert A modulo ${p}`, text: `Gauss–Jordan with arithmetic mod ${p} gives C with A·C ≡ I (mod ${p}). This is the only elimination in the whole method, and every number in it is below ${p}.`, matrix: C.map((r) => r.map(String)) });
  const norm = (v) => v.reduce((a, x) => a + x * x, 0n);
  let hb = 1n;
  for (const r of Ai)
    hb *= sqrtCeil(norm(r));
  let nb = hb;
  for (let j = 0;j < n; j += 1) {
    let prod = sqrtCeil(norm(bi));
    for (let k = 0;k < n; k += 1)
      if (k !== j)
        prod *= sqrtCeil(norm(Ai.map((r) => r[k])));
    if (prod > nb)
      nb = prod;
  }
  const need = 2n * nb * hb + 1n;
  let r = [...bi];
  let x = Array(n).fill(0n);
  let M = 1n;
  const table = [];
  let k = 0;
  while (M <= need) {
    const digit = C.map((row) => mod(row.reduce((a, c, j) => a + c * r[j], 0n)));
    const Ad = Ai.map((row) => row.reduce((a, c, j) => a + c * digit[j], 0n));
    const nr = r.map((v, i) => (v - Ad[i]) / P);
    x = x.map((v, i) => v + digit[i] * M);
    M *= P;
    k += 1;
    table.push([String(k), `(${digit.join(", ")})`, `(${x.join(", ")})`]);
    if (k <= 3) {
      steps.push({ title: `Digit ${k}`, text: `x_${k} = C·r mod ${p} = (${digit.join(", ")}). Then r ← (r − A·x_${k}) / ${p}, which divides exactly because A·x_${k} ≡ r (mod ${p}). Now r = (${nr.join(", ")}). The solution so far, x mod ${p}${k > 1 ? `^${k}` : ""}: (${x.join(", ")}).`, table: { head: ["k", "digit", `x mod ${p}^k`], rows: [...table] } });
    }
    r = nr;
  }
  steps.push({ title: `${k} digits`, text: `Cramer's rule and Hadamard's bound say numerators and the denominator are at most ${nb} and ${hb}, so ${k} base-${p} digits (modulus above 2·${nb}·${hb}) are enough.${table.some((t) => t[1].includes(String(p - 1))) ? ` A digit of ${p - 1} that keeps repeating is how a negative number looks in base ${p}: −1 = …(${p - 1})(${p - 1})(${p - 1}).` : ""}`, table: { head: ["k", "digit", `x mod ${p}^k`], rows: table } });
  const out = x.map((v) => {
    let [r0, r1] = [M, mod(v) === 0n ? 0n : (v % M + M) % M];
    let [t0, t1] = [0n, 1n];
    while (r1 * r1 * 2n > M) {
      const q = r0 / r1;
      [r0, r1] = [r1, r0 - q * r1];
      [t0, t1] = [t1, t0 - q * t1];
    }
    return reduce(t1 < 0n ? -r1 : r1, t1 < 0n ? -t1 : t1);
  });
  steps.push({ title: "Rational reconstruction", text: `Each entry is known modulo ${M}. The extended Euclidean algorithm, stopped halfway, finds the unique fraction with small numerator and denominator matching it: (${out.map(fmt2).join(", ")}). A final exact check A·x = b confirms it.`, matrix: out.map((v) => [fmt2(v)]) });
  const ok = A.multiply(Matrix2.fromPairs(out.map((v) => [v]))).equals(B);
  if (!ok)
    steps.push({ title: "Check failed", text: "The reconstruction does not satisfy the system; the library falls back to elimination in that case." });
  return { title: "Dixon p-adic lifting", summary: out.map(fmt2).join(", "), steps, result: ok ? out.map(fmt2) : null };
}
function sqrtCeil(n) {
  if (n < 2n)
    return n;
  let x = BigInt(Math.ceil(Math.sqrt(Number(n))));
  while (x * x > n)
    x -= 1n;
  while (x * x < n)
    x += 1n;
  return x;
}
var WALKTHROUGHS = {
  gaussJordan,
  solveSystem,
  inverse,
  determinantByElimination,
  cofactorExpansion,
  bareiss,
  modularDeterminant,
  guessAndCheck,
  gramSchmidt,
  lu,
  leastSquares,
  eigen,
  sturmWalk,
  newtonKrawczyk,
  powerBySquaring,
  jordanBlocks,
  exponentialSeries,
  fourSubspaces,
  dixonLifting
};

// ../shelf/linalg/src/methods.js
var Z2 = [0n, 1n];
var ONE2 = [1n, 1n];
var isZ3 = (p) => p[0] === 0n;
var num = (p) => pairToNumber(p[0], p[1]);
var absQ = (p) => p[0] < 0n ? [-p[0], p[1]] : p;
var cmpQ = (a, b) => {
  const l = a[0] * b[1];
  const r = b[0] * a[1];
  return l < r ? -1 : l > r ? 1 : 0;
};
var maxQ = (xs) => xs.reduce((m, v) => cmpQ(v, m) > 0 ? v : m, Z2);
var sizeOf = (v) => v.reduce((s, p) => s + bitLength2(abs3(p[0])) + bitLength2(p[1]), 0);
function exactDouble(x) {
  if (!Number.isFinite(x))
    throw new RangeError(`${x} has no exact value`);
  if (x === 0)
    return Z2;
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, x);
  const bits = view.getBigUint64(0);
  const negative = bits >> 63n === 1n;
  const e = Number(bits >> 52n & 0x7ffn);
  const frac = bits & (1n << 52n) - 1n;
  const m = e === 0 ? frac : frac | 1n << 52n;
  const p = e === 0 ? -1074 : e - 1075;
  const n = negative ? -m : m;
  return p >= 0 ? [n << BigInt(p), 1n] : reduce(n, 1n << BigInt(-p));
}
var rowsOf = (A) => {
  const M = Matrix2.from(A);
  return Array.from({ length: M.rows }, (_, i) => Array.from({ length: M.cols }, (_, j) => M.pair(i, j)));
};
var vecOf = (b, n, what) => {
  const v = Array.isArray(b) ? b.map((x) => Array.isArray(x) && typeof x[0] !== "bigint" ? toPair(x[0]) : toPair(x)) : null;
  if (!v || v.length !== n)
    throw new RangeError(`${what} must have ${n} entries`);
  return v;
};
var square = (A, what) => {
  if (!A.length || A.some((r) => r.length !== A.length))
    throw new RangeError(`${what} needs a square matrix`);
  return A.length;
};
var distance = (u, v) => maxQ(u.map((p, i) => absQ(subQ(p, v[i]))));
var distanceToFloat = (exactV, floats) => distance(exactV, floats.map(exactDouble));
function solveExact(A, b) {
  const n = A.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0;c < n; c++) {
    const p = M.findIndex((r, i) => i >= c && !isZ3(r[c]));
    if (p < 0)
      return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let i = 0;i < n; i++) {
      if (i === c || isZ3(M[i][c]))
        continue;
      const f = divQ(M[i][c], M[c][c]);
      M[i] = M[i].map((v, k) => subQ(v, mulQ(f, M[c][k])));
    }
  }
  return M.map((r, i) => divQ(r[n], r[i]));
}
var matVec = (A, x) => A.map((r) => r.reduce((s, a, j) => isZ3(a) || isZ3(x[j]) ? s : addQ(s, mulQ(a, x[j])), Z2));
var fMatVec = (A, x) => A.map((r) => r.reduce((s, a, j) => s + a * x[j], 0));
var fNormInf = (v) => v.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
function stationary(kind, Ain, bin, opts = {}) {
  const A = rowsOf(Ain);
  const n = square(A, kind);
  const b = vecOf(bin, n, "b");
  const omega = kind === "sor" ? toPair(opts.omega ?? "1") : ONE2;
  const omegaF = num(omega);
  const iterations = opts.iterations ?? 25;
  const exactIterations = Math.min(opts.exactIterations ?? 20, iterations);
  const maxBits = opts.maxBits ?? 200000;
  const tolerance = opts.tolerance ?? 0;
  for (let i = 0;i < n; i++)
    if (isZ3(A[i][i]))
      throw new RangeError(`${kind} divides by the diagonal, and entry (${i + 1}, ${i + 1}) is 0`);
  const solution = solveExact(A, b);
  if (!solution)
    throw new RangeError("the matrix is singular, so there is no single solution to approach");
  const Af = A.map((r) => r.map(num));
  const bf = b.map(num);
  const x0 = opts.x0 ? vecOf(opts.x0, n, "x0") : A.map(() => Z2);
  const step = (x, sum, sub, mul, div, zero, w, combine) => {
    const next = [...x];
    for (let i = 0;i < n; i++) {
      const src = kind === "jacobi" ? x : next;
      let s = b[i] === undefined ? zero : sum.b(i);
      for (let j = 0;j < n; j++)
        if (j !== i)
          s = sub(s, mul(sum.a(i, j), src[j]));
      const gs = div(s, sum.a(i, i));
      next[i] = combine(x[i], gs, w);
    }
    return next;
  };
  const exactOps = { b: (i) => b[i], a: (i, j) => A[i][j] };
  const floatOps = { b: (i) => bf[i], a: (i, j) => Af[i][j] };
  const exactCombine = (old, gs, w) => kind === "sor" ? addQ(mulQ(subQ(ONE2, w), old), mulQ(w, gs)) : gs;
  const floatCombine = (old, gs, w) => kind === "sor" ? (1 - w) * old + w * gs : gs;
  let xe = x0;
  let xf = x0.map(num);
  const rows = [];
  let exactOn = true;
  for (let k = 0;k <= iterations; k++) {
    if (k > 0) {
      xf = step(xf, floatOps, (a, c) => a - c, (a, c) => a * c, (a, c) => a / c, 0, omegaF, floatCombine);
      if (exactOn)
        xe = step(xe, exactOps, subQ, mulQ, divQ, Z2, omega, exactCombine);
    }
    if (exactOn && (k > exactIterations || sizeOf(xe) > maxBits))
      exactOn = false;
    const error = num(distanceToFloat(solution, xf));
    const r = fNormInf(bf.map((v, i) => v - fMatVec(Af, xf)[i]));
    rows.push({
      n: k,
      x: [...xf],
      error,
      methodError: exactOn ? num(distance(solution, xe)) : null,
      rounding: exactOn ? num(distanceToFloat(xe, xf)) : null,
      residual: r
    });
    if (k > 0 && error <= tolerance)
      break;
  }
  const T = iterationMatrix(kind, A, omega);
  const rho = spectralRadius(T);
  const diagonal = A.every((r, i) => {
    let off = Z2;
    r.forEach((a, j) => j !== i ? off = addQ(off, absQ(a)) : null);
    return cmpQ(absQ(r[i]), off) > 0;
  });
  return {
    method: kind === "jacobi" ? "Jacobi" : kind === "gauss-seidel" ? "Gauss–Seidel" : `SOR (ω = ${pairStr(omega)})`,
    solution: solution.map(pairStr),
    rows,
    iterationMatrix: T.map((r) => r.map(pairStr)),
    spectralRadius: rho,
    converges: rho < 1,
    strictlyDiagonallyDominant: diagonal,
    ratio: observedRatio(rows)
  };
}
var pairStr = ([n, d]) => d === 1n ? `${n}` : `${n}/${d}`;
function observedRatio(rows) {
  const e = rows.map((r) => r.methodError ?? r.error).filter((v) => v > 0);
  if (e.length < 4)
    return null;
  return Math.sqrt(e[e.length - 1] / e[e.length - 3]);
}
function iterationMatrix(kind, A, omega) {
  const n = A.length;
  const cols = [];
  for (let j = 0;j < n; j++) {
    const x = A.map((_, i) => i === j ? ONE2 : Z2);
    const next = [...x];
    for (let i = 0;i < n; i++) {
      const src = kind === "jacobi" ? x : next;
      let s = Z2;
      for (let k = 0;k < n; k++)
        if (k !== i)
          s = subQ(s, mulQ(A[i][k], src[k]));
      const gs = divQ(s, A[i][i]);
      next[i] = kind === "sor" ? addQ(mulQ(subQ(ONE2, omega), x[i]), mulQ(omega, gs)) : gs;
    }
    cols.push(next);
  }
  return A.map((_, i) => cols.map((c) => c[i]));
}
function spectralRadius(T) {
  const n = T.length;
  const flat = new Float64Array(n * n);
  T.forEach((r, i) => r.forEach((v, j) => flat[i * n + j] = num(v)));
  const ev = eigenvaluesFloat(flat, n) ?? [];
  return ev.reduce((m, e) => Math.max(m, Math.hypot(e.re, e.im)), 0);
}
var jacobi = (A, b, opts) => stationary("jacobi", A, b, opts);
var gaussSeidel = (A, b, opts) => stationary("gauss-seidel", A, b, opts);
var sor = (A, b, opts) => stationary("sor", A, b, opts);
function conjugateGradient(Ain, bin, opts = {}) {
  const A = rowsOf(Ain);
  const n = square(A, "conjugateGradient");
  const b = vecOf(bin, n, "b");
  if (A.some((r, i) => r.some((v, j) => cmpQ(v, A[j][i]) !== 0)))
    throw new RangeError("conjugate gradients needs a symmetric matrix");
  const solution = solveExact(A, b);
  if (!solution)
    throw new RangeError("the matrix is singular");
  const iterations = opts.iterations ?? n + 3;
  const Af = A.map((r) => r.map(num));
  const dot = (u, v) => u.reduce((s, p, i) => addQ(s, mulQ(p, v[i])), Z2);
  const fdot = (u, v) => u.reduce((s, p, i) => s + p * v[i], 0);
  let xe = A.map(() => Z2);
  let re = [...b];
  let pe = [...re];
  let rre = dot(re, re);
  let exactDone = false;
  let xf = A.map(() => 0);
  let rf = b.map(num);
  let pf = [...rf];
  let rrf = fdot(rf, rf);
  const rows = [{ n: 0, x: [...xf], error: num(distanceToFloat(solution, xf)), methodError: num(distance(solution, xe)), rounding: 0, residual: Math.sqrt(rrf) }];
  for (let k = 1;k <= iterations; k++) {
    if (!exactDone) {
      if (isZ3(rre))
        exactDone = true;
      else {
        const Ap = matVec(A, pe);
        const pAp = dot(pe, Ap);
        if (cmpQ(pAp, Z2) <= 0)
          throw new RangeError("the matrix is not positive definite: pᵀAp ≤ 0 for a search direction");
        const alpha = divQ(rre, pAp);
        xe = xe.map((v, i) => addQ(v, mulQ(alpha, pe[i])));
        re = re.map((v, i) => subQ(v, mulQ(alpha, Ap[i])));
        const rr2 = dot(re, re);
        pe = re.map((v, i) => addQ(v, mulQ(divQ(rr2, rre), pe[i])));
        rre = rr2;
      }
    }
    if (rrf > 0) {
      const Ap = fMatVec(Af, pf);
      const alpha = rrf / fdot(pf, Ap);
      xf = xf.map((v, i) => v + alpha * pf[i]);
      rf = rf.map((v, i) => v - alpha * Ap[i]);
      const rr2 = fdot(rf, rf);
      pf = rf.map((v, i) => v + rr2 / rrf * pf[i]);
      rrf = rr2;
    }
    rows.push({ n: k, x: [...xf], error: num(distanceToFloat(solution, xf)), methodError: num(distance(solution, xe)), rounding: num(distanceToFloat(xe, xf)), residual: Math.sqrt(rrf) });
  }
  const exactSteps = rows.findIndex((r) => r.methodError === 0);
  return { method: "conjugate gradients", solution: solution.map(pairStr), rows, exactSteps };
}
function trueEigenvalues(A) {
  const e = eigenvalues2(Matrix2.fromPairs(A)).exact();
  const out = [];
  for (const r of e.real)
    for (let k = 0;k < r.multiplicity; k++)
      out.push({ re: r.value.toNumber(), im: 0 });
  for (const c of e.complex) {
    const { re, im } = c.value.toNumbers();
    for (let k = 0;k < c.multiplicity; k++)
      out.push({ re, im });
  }
  return out;
}
function powerMethod(Ain, opts = {}) {
  const A = rowsOf(Ain);
  const n = square(A, "powerMethod");
  return eigenIteration("power", A, n, opts, null);
}
function inverseIteration(Ain, opts = {}) {
  const A = rowsOf(Ain);
  const n = square(A, "inverseIteration");
  const sigma = toPair(opts.shift ?? 0);
  return eigenIteration("inverse", A, n, opts, sigma);
}
function eigenIteration(kind, A, n, opts, sigma) {
  const iterations = opts.iterations ?? 25;
  const exactIterations = Math.min(opts.exactIterations ?? 12, iterations);
  const maxBits = opts.maxBits ?? 1e5;
  const truth = trueEigenvalues(A);
  const sigmaF = sigma ? num(sigma) : 0;
  const key = (e) => kind === "power" ? Math.hypot(e.re, e.im) : -Math.hypot(e.re - sigmaF, e.im);
  const sorted = [...truth].sort((a, b) => key(b) - key(a));
  const target = sorted[0];
  const second = sorted.find((e) => Math.abs(e.re - target.re) + Math.abs(e.im - target.im) > 0.000000000001);
  const dominant = target.im === 0 && !(second && Math.abs(key(second) - key(target)) < 0.000000000001);
  const shifted = sigma ? A.map((r, i) => r.map((v, j) => i === j ? subQ(v, sigma) : v)) : A;
  const Sf = shifted.map((r) => r.map(num));
  if (kind === "inverse" && !solveExact(shifted, A.map(() => ONE2)) && !solveExact(shifted, A.map((_, i) => i === 0 ? ONE2 : Z2))) {
    throw new RangeError("the shift is an eigenvalue, so A − σI cannot be inverted");
  }
  const applyExact = (x) => kind === "power" ? matVec(A, x) : solveExact(shifted, x);
  const applyFloat = (x) => kind === "power" ? fMatVec(Sf, x) : floatSolve(Sf, x);
  const scaleExact = (v) => {
    const m = v.reduce((best, p) => cmpQ(absQ(p), absQ(best)) > 0 ? p : best, Z2);
    return isZ3(m) ? v : v.map((p) => divQ(p, m));
  };
  const scaleFloat = (v) => {
    const m = v.reduce((best, p) => Math.abs(p) > Math.abs(best) ? p : best, 0);
    return m === 0 ? v : v.map((p) => p / m);
  };
  const rayleighE = (x) => {
    const Ax = matVec(A, x);
    const xx = x.reduce((s, p) => addQ(s, mulQ(p, p)), Z2);
    return divQ(x.reduce((s, p, i) => addQ(s, mulQ(p, Ax[i])), Z2), xx);
  };
  const Af = A.map((r) => r.map(num));
  const rayleighF = (x) => {
    const Ax = fMatVec(Af, x);
    return x.reduce((s, p, i) => s + p * Ax[i], 0) / x.reduce((s, p) => s + p * p, 0);
  };
  let xe = opts.x0 ? vecOf(opts.x0, n, "x0") : A.map(() => ONE2);
  let xf = xe.map(num);
  let exactOn = true;
  const rows = [];
  for (let k = 0;k <= iterations; k++) {
    if (k > 0) {
      xf = scaleFloat(applyFloat(xf));
      if (exactOn)
        xe = scaleExact(applyExact(xe));
    }
    if (exactOn && (k > exactIterations || sizeOf(xe) > maxBits))
      exactOn = false;
    const lf = rayleighF(xf);
    const le = exactOn ? rayleighE(xe) : null;
    rows.push({
      n: k,
      x: [...xf],
      estimate: lf,
      exactEstimate: le && pairStr(le),
      error: dominant ? Math.abs(lf - target.re) : null,
      methodError: dominant && le ? Math.abs(num(le) - target.re) : null
    });
  }
  const ratio = dominant && second ? kind === "power" ? Math.hypot(second.re, second.im) / Math.abs(target.re) : Math.abs(target.re - sigmaF) / Math.hypot(second.re - sigmaF, second.im) : null;
  return {
    method: kind === "power" ? "power method" : `inverse iteration (shift ${pairStr(sigma)})`,
    eigenvalues: truth,
    target: dominant ? target.re : null,
    note: dominant ? null : "no single real eigenvalue is strictly largest (or nearest the shift), so the iteration need not settle",
    convergenceFactor: ratio,
    rows
  };
}
function floatSolve(M, b) {
  const n = M.length;
  const A = M.map((r, i) => [...r, b[i]]);
  for (let c = 0;c < n; c++) {
    let p = c;
    for (let i = c + 1;i < n; i++)
      if (Math.abs(A[i][c]) > Math.abs(A[p][c]))
        p = i;
    [A[c], A[p]] = [A[p], A[c]];
    for (let i = c + 1;i < n; i++) {
      const f = A[i][c] / A[c][c];
      for (let k = c;k <= n; k++)
        A[i][k] -= f * A[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1;i >= 0; i--) {
    let s = A[i][n];
    for (let k = i + 1;k < n; k++)
      s -= A[i][k] * x[k];
    x[i] = s / A[i][i];
  }
  return x;
}
function qrAlgorithm(Ain, opts = {}) {
  const A = rowsOf(Ain);
  const n = square(A, "qrAlgorithm");
  const iterations = opts.iterations ?? 30;
  const truth = trueEigenvalues(A);
  let M = new Float64Array(n * n);
  A.forEach((r, i) => r.forEach((v, j) => M[i * n + j] = num(v)));
  const rows = [];
  for (let k = 0;k <= iterations; k++) {
    if (k > 0) {
      const { Q, R } = qrFloat(M, n, n);
      const next = new Float64Array(n * n);
      for (let i = 0;i < n; i++)
        for (let j = 0;j < n; j++) {
          let s = 0;
          for (let t = 0;t < n; t++)
            s += R[i][t] * Q[t][j];
          next[i * n + j] = s;
        }
      M = next;
    }
    let below = 0;
    for (let i = 1;i < n; i++)
      below = Math.max(below, Math.abs(M[i * n + i - 1]));
    rows.push({ n: k, diagonal: Array.from({ length: n }, (_, i) => M[i * n + i]), subdiagonal: below });
  }
  return { method: "QR algorithm (unshifted)", eigenvalues: truth, rows, final: Array.from({ length: n }, (_, i) => Array.from(M.subarray(i * n, i * n + n))) };
}
function pivoting(Ain, bin) {
  const A = rowsOf(Ain);
  const n = square(A, "pivoting");
  const b = vecOf(bin, n, "b");
  const solution = solveExact(A, b);
  if (!solution)
    throw new RangeError("the matrix is singular");
  const run = (partial) => {
    const M = A.map((r, i) => [...r.map(num), num(b[i])]);
    const start = Math.max(...A.flat().map((p) => Math.abs(num(p))));
    let big = start;
    for (let c = 0;c < n; c++) {
      let p = c;
      if (partial) {
        for (let i = c + 1;i < n; i++)
          if (Math.abs(M[i][c]) > Math.abs(M[p][c]))
            p = i;
      }
      if (M[p][c] === 0)
        for (let i = c + 1;i < n && M[p][c] === 0; i++)
          p = i;
      [M[c], M[p]] = [M[p], M[c]];
      for (let i = c + 1;i < n; i++) {
        const f = M[i][c] / M[c][c];
        for (let k = c;k <= n; k++) {
          M[i][k] -= f * M[c][k];
          if (k < n)
            big = Math.max(big, Math.abs(M[i][k]));
        }
      }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1;i >= 0; i--) {
      let s = M[i][n];
      for (let k = i + 1;k < n; k++)
        s -= M[i][k] * x[k];
      x[i] = s / M[i][i];
    }
    const finite = x.every(Number.isFinite);
    return { x, error: finite ? num(distanceToFloat(solution, x)) : Infinity, growth: big / start };
  };
  return { exact: solution.map(pairStr), none: run(false), partial: run(true) };
}
export {
  AlgebraicReal2 as AlgebraicReal,
  AlgebraicVector2 as AlgebraicVector,
  ComplexAlgebraic2 as ComplexAlgebraic,
  Matrix2 as Matrix,
  Refinement2 as Refinement,
  exports_algebraic as algebraic,
  algebraicMatrix2 as algebraicMatrix,
  certifyRoot2 as certifyRoot,
  charpoly2 as charpoly,
  cholesky2 as cholesky,
  complexField2 as complexField,
  cond2 as cond,
  coshm2 as coshm,
  cosm2 as cosm,
  definiteness2 as definiteness,
  det3 as det,
  eigenspace2 as eigenspace,
  eigenvalues2 as eigenvalues,
  eigenvectors2 as eigenvectors,
  exports_exact as exact,
  expm2 as expm,
  exports_field as field,
  exports_float as float,
  gramSchmidt2 as gramSchmidt,
  hermite2 as hermite,
  integerImage2 as integerImage,
  integerKernel2 as integerKernel,
  exports_interval as interval,
  inverse3 as inverse,
  jordan2 as jordan,
  jordanAlgebraic2 as jordanAlgebraic,
  ldl2 as ldl,
  leastSquares4 as leastSquares,
  live2 as live,
  lllReduce2 as lllReduce,
  logm2 as logm,
  lu2 as lu,
  exports_methods as methods,
  multiply2 as multiply,
  norm2 as norm,
  nullspace2 as nullspace,
  numberFieldOps2 as numberFieldOps,
  exports_poly as poly,
  power3 as power,
  powm2 as powm,
  pseudoinverse2 as pseudoinverse,
  qr2 as qr,
  rank2 as rank,
  rref2 as rref,
  similarity2 as similarity,
  singularValues2 as singularValues,
  sinhm2 as sinhm,
  sinm2 as sinm,
  smith2 as smith,
  solve4 as solve,
  solveIntervals2 as solveIntervals,
  spaces2 as spaces,
  sqrtm2 as sqrtm,
  svd2 as svd,
  symmetricEigen2 as symmetricEigen,
  exports_teach as teach,
  trace2 as trace
};

//# debugId=F934DB2E1783908C64756E2164756E21
//# sourceMappingURL=chunk-q0t6nvbg.js.map
