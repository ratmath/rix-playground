import {
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  StatsError2,
  refuse,
  Q,
  ZERO,
  ONE,
  TWO,
  HALF,
  isQ,
  toQ2,
  toValue2,
  interval2,
  lowOf,
  highOf,
  add2,
  sub2,
  mul2,
  div2,
  neg2,
  min2,
  max2,
  sqrt2,
  toNumber2,
  show2,
  compare2,
  whole,
  probability,
  Finite2,
  finite2,
  die2,
  dice2,
  coin2,
  deck2,
  draw2,
  bayes2,
  Discrete2,
  bernoulli2,
  binomial2,
  geometric2,
  negativeBinomial2,
  hypergeometric2,
  discreteUniform2,
  poisson2,
  values,
  count2,
  sum2,
  mean2,
  weightedMean2,
  variance2,
  sd2,
  moment2,
  skewness2,
  kurtosis2,
  min3,
  max3,
  range2,
  quantile2,
  median2,
  quartiles2,
  iqr2,
  fiveNumber2,
  mad2,
  trimmedMean2,
  frequencies2,
  modes2,
  histogram2,
  covariance2,
  correlation2,
  leastSquares2,
  summary2,
  fast2,
  quantileBy,
  crossing,
  u01,
  Continuous2,
  normal2,
  lognormal2,
  gamma2,
  chiSquare2,
  exponential2,
  weibull2,
  beta2,
  studentT2,
  fDist2,
  uniform2,
  cauchy2,
  TestResult2,
  proportionInterval2,
  binomialTest2,
  fisherTest2,
  permutationTest2,
  Dataset2,
  Model2,
  model2,
  SimulatedRate2,
  howOften2,
  coverage2,
  rejectionRate2,
  powerCurve2,
  SimulatedEstimates2,
  estimatorStudy2
} from "./chunk-14bmsspr.js";
import {
  factorial2,
  binomial3,
  Random2,
  rng2
} from "./chunk-v2ks5y28.js";
import {
  exactOf2
} from "./chunk-cgz8d1mx.js";
import"./chunk-zbx4p0p8.js";
import"./chunk-e064wt9f.js";
import {
  enclose2,
  parse3,
  freeVariables2,
  format2,
  compileFloat3,
  simplify3,
  derivative2,
  encloseAst2,
  zeros4,
  fn2
} from "./chunk-jd3f32ev.js";

// ../shelf/stats/src/inference.js
var tidy = (v) => v instanceof RationalInterval && v.low.equals(v.high) ? v.low : v;
var ALTERNATIVES = new Set(["two-sided", "less", "greater"]);
var alternativeOf = (a) => {
  if (!ALTERNATIVES.has(a))
    refuse("bad-argument", `the alternative must be "two-sided", "less" or "greater", got "${a}"`);
  return a;
};
var levelOf = (level) => {
  const c = probability(level, "the level");
  if (c.numerator === 0n || c.equals(ONE))
    refuse("bad-argument", "the level must be strictly between 0 and 1");
  return c;
};
function exactValues(data, what = "the data") {
  const xs = values(data, what);
  if (xs.some((v) => !isQ(v)))
    refuse("needs-exact", `${what} must be exact numbers here, not intervals`);
  return xs;
}
var meanOf = (xs) => xs.reduce((s, v) => s.add(v), ZERO).divide(Q(xs.length));
var sumSquares = (xs, m = meanOf(xs)) => xs.reduce((s, v) => {
  const d = v.subtract(m);
  return s.add(d.multiply(d));
}, ZERO);
var sign = (q) => q.numerator > 0n ? 1 : q.numerator < 0n ? -1 : 0;
var clamp01 = (v) => {
  if (isQ(v))
    return v.numerator < 0n ? ZERO : v.compareTo(ONE) > 0 ? ONE : v;
  const lo = v.low.numerator < 0n ? ZERO : v.low;
  const hi = v.high.compareTo(ONE) > 0 ? ONE : v.high;
  return tidy(interval2(lo, hi));
};
function signedRoot(square, s, bits) {
  const r = sqrt2(square, bits);
  return s < 0 ? neg2(r) : r;
}
function sidedP(two, s, alternative) {
  if (alternative === "two-sided")
    return two;
  if (s === 0)
    return HALF;
  const half = div2(two, TWO);
  const towards = alternative === "greater" ? s > 0 : s < 0;
  return clamp01(towards ? half : sub2(ONE, half));
}
function twoTails(lower, upper) {
  const lo = min2(lowOf(lower), lowOf(upper)).multiply(TWO);
  const hi = min2(highOf(lower), highOf(upper)).multiply(TWO);
  return clamp01(tidy(interval2(lo, hi)));
}
var tailP = (dist, x, alternative, bits) => {
  if (alternative === "greater")
    return dist.sf(x, { bits });
  if (alternative === "less")
    return dist.cdf(x, { bits });
  return twoTails(dist.cdf(x, { bits }), dist.sf(x, { bits }));
};
var kindOf = (p) => isQ(p) ? "exact" : "certified";
function centredInterval(estimate, se2, dist, { level = "0.95", alternative = "two-sided", bits = 64, method } = {}) {
  const conf = levelOf(level);
  const alt = alternativeOf(alternative);
  const tail = alt === "two-sided" ? ONE.subtract(conf).divide(TWO) : ONE.subtract(conf);
  const q = dist.quantile(ONE.subtract(tail), { bits });
  const half = highOf(mul2(q, sqrt2(se2, bits)));
  return {
    low: alt === "less" ? null : lowOf(sub2(estimate, half)),
    high: alt === "greater" ? null : highOf(add2(estimate, half)),
    level: conf,
    estimate,
    method
  };
}
function tResult(name, estimate, nullValue, se2, df, alternative, bits, extra = {}) {
  const diff = estimate.subtract(nullValue);
  if (se2.numerator === 0n)
    refuse("undefined", "the standard error is 0 (every value is the same), so the t statistic is not defined");
  const t2 = diff.multiply(diff).divide(se2);
  const s = sign(diff);
  const pValue = sidedP(fDist2(1, df).sf(t2, { bits }), s, alternative);
  return new TestResult2({
    test: name,
    kind: kindOf(pValue),
    statistic: signedRoot(t2, s, bits),
    statisticSquared: t2,
    df,
    estimate,
    null: nullValue,
    standardError: sqrt2(se2, bits),
    alternative,
    pValue,
    interval: (options = {}) => centredInterval(estimate, se2, studentT2(df), { bits, method: "t", ...options }),
    ...extra
  });
}
function zTest(data, { sigma, mu = 0, alternative = "two-sided", bits = 64 } = {}) {
  const xs = exactValues(data);
  if (sigma === undefined)
    refuse("bad-argument", "the z test needs the known standard deviation σ; without it use tTest");
  const s = toQ2(sigma, "σ");
  if (s.numerator <= 0n)
    refuse("bad-argument", "σ must be positive");
  const m0 = toQ2(mu, "μ0");
  const alt = alternativeOf(alternative);
  const n = xs.length;
  const xbar = meanOf(xs);
  const se2 = s.multiply(s).divide(Q(n));
  const d = xbar.subtract(m0);
  const z2 = d.multiply(d).divide(se2);
  const pValue = sidedP(chiSquare2(1).sf(z2, { bits }), sign(d), alt);
  return new TestResult2({
    test: "z test",
    kind: kindOf(pValue),
    statistic: signedRoot(z2, sign(d), bits),
    statisticSquared: z2,
    n,
    estimate: xbar,
    null: m0,
    standardError: sqrt2(se2, bits),
    alternative: alt,
    pValue,
    interval: (options = {}) => centredInterval(xbar, se2, normal2(0, 1), { bits, method: "z", ...options })
  });
}
var isOptions = (v) => v !== null && typeof v === "object" && !Array.isArray(v) && typeof v[Symbol.iterator] !== "function";
function tTest(x, y, options) {
  if (isOptions(y) || y === undefined)
    [y, options] = [undefined, y];
  const { mu = 0, paired = false, equalVariance = false, alternative = "two-sided", bits = 64 } = options ?? {};
  const alt = alternativeOf(alternative);
  const m0 = toQ2(mu, "μ0");
  const xs = exactValues(x, "x");
  if (y === undefined) {
    if (paired)
      refuse("bad-argument", "a paired test needs two lists");
    return oneSample("one-sample t test", xs, m0, alt, bits);
  }
  const ys = exactValues(y, "y");
  if (paired) {
    if (xs.length !== ys.length)
      refuse("bad-argument", `paired data need lists of the same length (${xs.length} and ${ys.length})`);
    return oneSample("paired t test", xs.map((v, i) => v.subtract(ys[i])), m0, alt, bits, { pairs: xs.length });
  }
  const [n1, n2] = [xs.length, ys.length];
  if (n1 < 2 || n2 < 2)
    refuse("no-data", "each sample needs at least two values");
  const [m1, m2] = [meanOf(xs), meanOf(ys)];
  const [v1, v2] = [sumSquares(xs, m1).divide(Q(n1 - 1)), sumSquares(ys, m2).divide(Q(n2 - 1))];
  const estimate = m1.subtract(m2);
  if (equalVariance) {
    const sp2 = v1.multiply(Q(n1 - 1)).add(v2.multiply(Q(n2 - 1))).divide(Q(n1 + n2 - 2));
    const se2 = sp2.multiply(Q(1, n1).add(Q(1, n2)));
    return tResult("two-sample t test (pooled)", estimate, m0, se2, Q(n1 + n2 - 2), alt, bits, { n: [n1, n2], means: [m1, m2], variances: [v1, v2], pooledVariance: sp2 });
  }
  const [a, b] = [v1.divide(Q(n1)), v2.divide(Q(n2))];
  const se2 = a.add(b);
  if (se2.numerator === 0n)
    refuse("undefined", "both samples are constant, so the standard error is 0");
  const df = se2.multiply(se2).divide(a.multiply(a).divide(Q(n1 - 1)).add(b.multiply(b).divide(Q(n2 - 1))));
  return tResult("Welch two-sample t test", estimate, m0, se2, df, alt, bits, { n: [n1, n2], means: [m1, m2], variances: [v1, v2] });
}
function oneSample(name, xs, m0, alt, bits, extra = {}) {
  const n = xs.length;
  if (n < 2)
    refuse("no-data", "a t test needs at least two values");
  const m = meanOf(xs);
  const s2 = sumSquares(xs, m).divide(Q(n - 1));
  return tResult(name, m, m0, s2.divide(Q(n)), Q(n - 1), alt, bits, { n, variance: s2, ...extra });
}
function isSummary(data, field) {
  return data !== null && typeof data === "object" && !Array.isArray(data) && typeof data[Symbol.iterator] !== "function" && typeof data.values !== "function" && "n" in data && field in data;
}
function readSummary(data, { needMean, needSpread }) {
  const n = whole(data.n, "n", { min: 1 });
  const out = { n: Number(n) };
  if (needMean)
    out.mean = toQ2(data.mean, "the mean");
  if ("sd" in data && "variance" in data)
    refuse("bad-argument", "give sd or variance, not both");
  if ("sd" in data) {
    const s = toQ2(data.sd, "sd");
    if (s.numerator < 0n)
      refuse("bad-argument", "sd must not be negative");
    out.s2 = s.multiply(s);
  } else if ("variance" in data) {
    out.s2 = toQ2(data.variance, "the variance");
    if (out.s2.numerator < 0n)
      refuse("bad-argument", "the variance must not be negative");
  } else if (needSpread)
    refuse("bad-argument", "a summary needs sd or variance (or pass sigma for a z interval)");
  return out;
}
function meanInterval(data, { level = "0.95", sigma, alternative = "two-sided", bits = 64 } = {}) {
  if (isSummary(data, "mean")) {
    const { n, mean, s2 } = readSummary(data, { needMean: true, needSpread: sigma === undefined });
    if (sigma !== undefined) {
      const s = toQ2(sigma, "σ");
      if (s.numerator <= 0n)
        refuse("bad-argument", "σ must be positive");
      return centredInterval(mean, s.multiply(s).divide(Q(n)), normal2(0, 1), { level, alternative, bits, method: "z" });
    }
    if (n < 2)
      refuse("no-data", "a t interval needs n of at least 2");
    return centredInterval(mean, s2.divide(Q(n)), studentT2(n - 1), { level, alternative, bits, method: "t" });
  }
  const xs = exactValues(data);
  const n = xs.length;
  const m = meanOf(xs);
  if (sigma !== undefined) {
    const s = toQ2(sigma, "σ");
    if (s.numerator <= 0n)
      refuse("bad-argument", "σ must be positive");
    return centredInterval(m, s.multiply(s).divide(Q(n)), normal2(0, 1), { level, alternative, bits, method: "z" });
  }
  if (n < 2)
    refuse("no-data", "a t interval needs at least two values");
  return centredInterval(m, sumSquares(xs, m).divide(Q(n - 1)).divide(Q(n)), studentT2(n - 1), { level, alternative, bits, method: "t" });
}
function varianceInterval(data, { level = "0.95", bits = 64 } = {}) {
  let n, ss;
  if (isSummary(data, "variance") || isSummary(data, "sd")) {
    const r = readSummary(data, { needMean: false, needSpread: true });
    n = r.n;
    if (n < 2)
      refuse("no-data", "the variance needs n of at least 2");
    ss = r.s2.multiply(Q(n - 1));
  } else {
    const xs = exactValues(data);
    n = xs.length;
    if (n < 2)
      refuse("no-data", "the variance needs at least two values");
    ss = sumSquares(xs);
  }
  const conf = levelOf(level);
  const tail = ONE.subtract(conf).divide(TWO);
  const d = chiSquare2(n - 1);
  const upper = d.quantile(ONE.subtract(tail), { bits });
  const lower = d.quantile(tail, { bits });
  const low = ss.divide(highOf(upper));
  const high = ss.divide(lowOf(lower));
  return { low, high, level: conf, estimate: ss.divide(Q(n - 1)), method: "chi-square", sd: { low: lowOf(sqrt2(low, bits)), high: highOf(sqrt2(high, bits)) } };
}
function varianceTest(data, variance0, { alternative = "two-sided", bits = 64 } = {}) {
  const xs = exactValues(data);
  const n = xs.length;
  if (n < 2)
    refuse("no-data", "the variance needs at least two values");
  const v0 = toQ2(variance0, "σ0²");
  if (v0.numerator <= 0n)
    refuse("bad-argument", "σ0² must be positive");
  const alt = alternativeOf(alternative);
  const ss = sumSquares(xs);
  const X = ss.divide(v0);
  const pValue = tailP(chiSquare2(n - 1), X, alt, bits);
  return new TestResult2({
    test: "chi-square test for a variance",
    kind: kindOf(pValue),
    statistic: X,
    df: n - 1,
    n,
    estimate: ss.divide(Q(n - 1)),
    null: v0,
    alternative: alt,
    pValue,
    interval: (options = {}) => varianceInterval(xs, { bits, ...options })
  });
}
function fTest(x, y, { ratio = 1, alternative = "two-sided", bits = 64 } = {}) {
  const xs = exactValues(x, "x");
  const ys = exactValues(y, "y");
  const [n1, n2] = [xs.length, ys.length];
  if (n1 < 2 || n2 < 2)
    refuse("no-data", "each sample needs at least two values");
  const r0 = toQ2(ratio, "the ratio");
  if (r0.numerator <= 0n)
    refuse("bad-argument", "the ratio must be positive");
  const alt = alternativeOf(alternative);
  const v1 = sumSquares(xs).divide(Q(n1 - 1));
  const v2 = sumSquares(ys).divide(Q(n2 - 1));
  if (v2.numerator === 0n)
    refuse("undefined", "the second sample is constant, so the ratio of variances is not defined");
  const est = v1.divide(v2);
  const F = est.divide(r0);
  const dist = fDist2(n1 - 1, n2 - 1);
  const pValue = tailP(dist, F, alt, bits);
  return new TestResult2({
    test: "F test for two variances",
    kind: kindOf(pValue),
    statistic: F,
    df: [n1 - 1, n2 - 1],
    estimate: est,
    null: r0,
    alternative: alt,
    pValue,
    interval({ level = "0.95" } = {}) {
      const conf = levelOf(level);
      const tail = ONE.subtract(conf).divide(TWO);
      return { low: est.divide(highOf(dist.quantile(ONE.subtract(tail), { bits }))), high: est.divide(lowOf(dist.quantile(tail, { bits }))), level: conf, estimate: est, method: "F" };
    }
  });
}
function proportionTest(successes, trials, p0 = "1/2", { alternative = "two-sided", correct = false, bits = 64 } = {}) {
  if (isOptions(p0))
    [p0, { alternative = "two-sided", correct = false, bits = 64 } = {}] = ["1/2", p0];
  const alt = alternativeOf(alternative);
  if (Array.isArray(successes)) {
    if (!Array.isArray(trials) || successes.length !== 2 || trials.length !== 2)
      refuse("bad-argument", "two samples need [k1, k2] and [n1, n2]");
    const [n1, n2] = trials.map((t) => whole(t, "the number of trials", { min: 1 }));
    const [k1, k2] = successes.map((k) => whole(k, "the number of successes"));
    if (k1 > n1 || k2 > n2)
      refuse("bad-argument", "more successes than trials");
    const [p1, p2] = [Q(k1, n1), Q(k2, n2)];
    const pooled = Q(k1 + k2, n1 + n2);
    if (pooled.numerator === 0n || pooled.equals(ONE))
      refuse("undefined", "every trial had the same outcome, so the pooled variance is 0");
    const d = p1.subtract(p2);
    const se2 = pooled.multiply(ONE.subtract(pooled)).multiply(Q(1, n1).add(Q(1, n2)));
    const z2 = d.multiply(d).divide(se2);
    const pValue = sidedP(chiSquare2(1).sf(z2, { bits }), sign(d), alt);
    const wald = p1.multiply(ONE.subtract(p1)).divide(Q(n1)).add(p2.multiply(ONE.subtract(p2)).divide(Q(n2)));
    return new TestResult2({
      test: "two-sample z test for proportions",
      kind: kindOf(pValue),
      statistic: signedRoot(z2, sign(d), bits),
      statisticSquared: z2,
      estimate: d,
      proportions: [p1, p2],
      pooled,
      null: ZERO,
      alternative: alt,
      pValue,
      interval: (options = {}) => centredInterval(d, wald, normal2(0, 1), { bits, method: "wald", ...options })
    });
  }
  const n = whole(trials, "the number of trials", { min: 1 });
  const k = whole(successes, "the number of successes");
  if (k > n)
    refuse("bad-argument", "more successes than trials");
  const p = probability(p0, "p0");
  if (p.numerator === 0n || p.equals(ONE))
    refuse("bad-argument", "p0 must be strictly between 0 and 1");
  let d = Q(k).subtract(Q(n).multiply(p));
  if (correct) {
    const a = d.abs().subtract(HALF);
    d = a.numerator <= 0n ? ZERO : sign(d) < 0 ? a.negate() : a;
  }
  const z2 = d.multiply(d).divide(Q(n).multiply(p).multiply(ONE.subtract(p)));
  const pValue = sidedP(chiSquare2(1).sf(z2, { bits }), sign(d), alt);
  return new TestResult2({
    test: `z test for a proportion${correct ? " (continuity corrected)" : ""}`,
    kind: kindOf(pValue),
    statistic: signedRoot(z2, sign(d), bits),
    statisticSquared: z2,
    n,
    estimate: Q(k, n),
    null: p,
    alternative: alt,
    pValue,
    interval: (options = {}) => proportionInterval2(k, n, { method: "wilson", bits, ...options })
  });
}
var isTable = (o) => Array.isArray(o) && o.length > 0 && o.every((r) => Array.isArray(r));
function chiSquareTest(observed, { p, expected, estimated = 0, correct = false, bits = 64 } = {}) {
  const est = whole(estimated, "the number of estimated parameters");
  if (isTable(observed)) {
    const O = observed.map((r) => r.map((v) => Q(whole(v, "a count"))));
    const c = O[0].length;
    if (O.some((r) => r.length !== c))
      refuse("bad-argument", "every row of the table needs the same number of cells");
    if (O.length < 2 || c < 2)
      refuse("bad-argument", "a test of independence needs at least two rows and two columns");
    const rows = O.map((r) => r.reduce((s, v) => s.add(v), ZERO));
    const cols = O[0].map((_, j) => O.reduce((s, r) => s.add(r[j]), ZERO));
    const N = rows.reduce((s, v) => s.add(v), ZERO);
    if (rows.some((v) => v.numerator === 0n) || cols.some((v) => v.numerator === 0n))
      refuse("undefined", "a row or column of the table is empty, so its expected counts are 0");
    const E = rows.map((r) => cols.map((col) => r.multiply(col).divide(N)));
    const yates = correct && O.length === 2 && c === 2;
    if (correct && !yates)
      refuse("bad-argument", "Yates's correction is for 2×2 tables");
    const contributions = O.map((r, i) => r.map((o, j) => cell(o, E[i][j], yates)));
    const X2 = contributions.flat().reduce((s, v) => s.add(v), ZERO);
    const df = (O.length - 1) * (c - 1) - est;
    return chiResult(`chi-square test of independence${yates ? " (Yates)" : ""}`, X2, df, E, contributions, bits);
  }
  const O = values(observed, "the counts").map((v) => Q(whole(v, "a count")));
  const k = O.length;
  if (k < 2)
    refuse("bad-argument", "a goodness-of-fit test needs at least two categories");
  const N = O.reduce((s, v) => s.add(v), ZERO);
  if (N.numerator === 0n)
    refuse("no-data", "every count is 0");
  let E;
  if (expected !== undefined) {
    E = values(expected, "the expected counts").map((v) => toQ2(v, "an expected count"));
    const total = E.reduce((s, v) => s.add(v), ZERO);
    if (!total.equals(N))
      refuse("bad-argument", `the expected counts add up to ${total}, not to the ${N} observed`);
  } else {
    const ps = p === undefined ? O.map(() => Q(1, k)) : values(p, "the probabilities").map((v) => probability(v, "a probability"));
    const total = ps.reduce((s, v) => s.add(v), ZERO);
    if (!total.equals(ONE))
      refuse("bad-argument", `the probabilities add up to ${total}, not 1`);
    E = ps.map((q) => q.multiply(N));
  }
  if (E.length !== k)
    refuse("bad-argument", "one expected value for each count");
  if (E.some((e) => e.numerator <= 0n))
    refuse("bad-argument", "every expected count must be positive");
  const contributions = O.map((o, i) => cell(o, E[i], false));
  const X2 = contributions.reduce((s, v) => s.add(v), ZERO);
  return chiResult("chi-square goodness-of-fit test", X2, k - 1 - est, E, contributions, bits);
}
function cell(o, e, yates) {
  let d = o.subtract(e).abs();
  if (yates)
    d = d.compareTo(HALF) > 0 ? d.subtract(HALF) : ZERO;
  return d.multiply(d).divide(e);
}
function chiResult(name, X2, df, expected, contributions, bits) {
  if (df < 1)
    refuse("bad-argument", "no degrees of freedom are left");
  const pValue = chiSquare2(df).sf(X2, { bits });
  const small = expected.flat().some((e) => e.compareTo(Q(5)) < 0);
  return new TestResult2({ test: name, kind: kindOf(pValue), statistic: X2, df, expected, contributions, smallExpected: small, alternative: "greater", pValue });
}
function correlationTest(x, y, { alternative = "two-sided", bits = 64 } = {}) {
  const xs = exactValues(x, "x");
  const ys = exactValues(y, "y");
  if (xs.length !== ys.length)
    refuse("bad-argument", `x has ${xs.length} values and y has ${ys.length}`);
  const n = xs.length;
  if (n < 3)
    refuse("no-data", "a correlation test needs at least three pairs");
  const alt = alternativeOf(alternative);
  const [mx, my] = [meanOf(xs), meanOf(ys)];
  const sxy = xs.reduce((s, v, i) => s.add(v.subtract(mx).multiply(ys[i].subtract(my))), ZERO);
  const [sxx, syy] = [sumSquares(xs, mx), sumSquares(ys, my)];
  if (sxx.numerator === 0n || syy.numerator === 0n)
    refuse("undefined", "the correlation is not defined when one variable is constant");
  const r2 = sxy.multiply(sxy).divide(sxx.multiply(syy));
  const s = sign(sxy);
  const r = signedRoot(r2, s, bits);
  let pValue;
  let t2 = null;
  if (r2.equals(ONE))
    pValue = alt === "two-sided" || alt === "greater" === s > 0 ? ZERO : ONE;
  else {
    t2 = r2.multiply(Q(n - 2)).divide(ONE.subtract(r2));
    pValue = sidedP(fDist2(1, n - 2).sf(t2, { bits }), s, alt);
  }
  return new TestResult2({
    test: "test of zero correlation",
    kind: kindOf(pValue),
    statistic: t2 === null ? null : signedRoot(t2, s, bits),
    statisticSquared: t2,
    df: n - 2,
    n,
    estimate: r,
    rSquared: r2,
    null: ZERO,
    alternative: alt,
    pValue,
    interval: (options = {}) => fisherInterval(r, n, { bits, ...options })
  });
}
function fisherInterval(r, n, { level = "0.95", bits = 64 } = {}) {
  if (n < 4)
    refuse("no-data", "Fisher's interval needs at least four pairs");
  const conf = levelOf(level);
  const [rl, rh] = [lowOf(r), highOf(r)];
  if (rh.compareTo(ONE) >= 0 || rl.compareTo(ONE.negate()) <= 0)
    return { low: rl, high: rh, level: conf, estimate: r, method: "Fisher z" };
  const atanh = (v) => div2(enclose2.log(ONE.add(v).divide(ONE.subtract(v)), bits + 8), TWO);
  const q = normal2(0, 1).quantile(ONE.subtract(ONE.subtract(conf).divide(TWO)), { bits });
  const half = highOf(div2(q, sqrt2(Q(n - 3), bits + 8)));
  const zl = lowOf(atanh(rl)).subtract(half);
  const zh = highOf(atanh(rh)).add(half);
  return { low: lowOf(enclose2.tanh(zl, bits)), high: highOf(enclose2.tanh(zh, bits)), level: conf, estimate: r, method: "Fisher z" };
}
var FAMILIES = ["normal", "exponential", "poisson", "bernoulli", "binomial", "geometric", "uniform", "gamma", "beta", "lognormal"];
var positiveData = (xs, family) => {
  if (xs.some((v) => v.numerator <= 0n))
    refuse("bad-argument", `the ${family} family needs positive data`);
};
var wholeData = (xs, family) => {
  if (xs.some((v) => v.denominator !== 1n || v.numerator < 0n))
    refuse("bad-argument", `the ${family} family needs whole, non-negative data`);
};
function fit(data, family, { method = "mle", trials, failures = false, bits = 64 } = {}) {
  if (!FAMILIES.includes(family))
    refuse("bad-argument", `unknown family "${family}"; use one of ${FAMILIES.join(", ")}`);
  if (method !== "mle" && method !== "moments")
    refuse("bad-argument", `the method is "mle" or "moments", got "${method}"`);
  const xs = exactValues(data);
  const n = xs.length;
  const m = meanOf(xs);
  const v = sumSquares(xs, m).divide(Q(n));
  const out = (params, distribution = null) => ({ family, method, n, params, distribution });
  switch (family) {
    case "normal": {
      const sigma = sqrt2(v, bits);
      return out({ mu: m, variance: v, sigma }, isQ(sigma) && sigma.numerator > 0n ? normal2(m, sigma) : null);
    }
    case "exponential":
      positiveData(xs, family);
      return out({ rate: m.reciprocal() });
    case "poisson":
      wholeData(xs, family);
      return out({ lambda: m });
    case "bernoulli":
      if (xs.some((x) => !x.equals(ZERO) && !x.equals(ONE)))
        refuse("bad-argument", "Bernoulli data are 0s and 1s");
      return out({ p: m });
    case "binomial": {
      const t = whole(trials, "the number of trials", { min: 1 });
      wholeData(xs, family);
      if (xs.some((x) => x.compareTo(Q(t)) > 0))
        refuse("bad-argument", `a count is above the ${t} trials`);
      return out({ trials: t, p: m.divide(Q(t)) });
    }
    case "geometric":
      wholeData(xs, family);
      if (!failures && xs.some((x) => x.numerator === 0n))
        refuse("bad-argument", "counting trials, every value is at least 1 (use { failures: true } to count failures)");
      return out({ p: failures ? ONE.divide(ONE.add(m)) : m.reciprocal(), failures });
    case "uniform": {
      if (method === "mle") {
        const sorted = [...xs].sort((a, b) => a.compareTo(b));
        return out({ a: sorted[0], b: sorted[n - 1] });
      }
      const half = sqrt2(v.multiply(Q(3)), bits);
      return out({ a: tidy(sub2(m, half)), b: tidy(add2(m, half)) });
    }
    case "gamma": {
      positiveData(xs, family);
      if (v.numerator === 0n)
        refuse("undefined", "the data are constant");
      if (method === "moments")
        return out({ shape: m.multiply(m).divide(v), rate: m.divide(v) });
      return out(gammaMle(xs, m, bits));
    }
    case "beta": {
      if (method === "mle")
        refuse("not-available", 'the beta maximum-likelihood equations have no closed form and are not solved here; use { method: "moments" }');
      if (xs.some((x) => x.numerator <= 0n || x.compareTo(ONE) >= 0))
        refuse("bad-argument", "beta data lie strictly between 0 and 1");
      if (v.numerator === 0n)
        refuse("undefined", "the data are constant");
      const common = m.multiply(ONE.subtract(m)).divide(v).subtract(ONE);
      if (common.numerator <= 0n)
        refuse("undefined", "the sample variance is too large for any beta distribution");
      return out({ a: m.multiply(common), b: ONE.subtract(m).multiply(common) });
    }
    case "lognormal": {
      if (method === "moments")
        refuse("not-available", "fit the lognormal by maximum likelihood (the moments of the logs)");
      positiveData(xs, family);
      const logs = xs.map((x) => tidy(enclose2.log(x, bits + 8)));
      const mu = div2(logs.reduce(add2, ZERO), Q(n));
      const s2 = div2(logs.reduce((s, l) => add2(s, intervalSquare(sub2(l, mu))), ZERO), Q(n));
      return out({ mu: tidy(mu), variance: tidy(s2), sigma: tidy(sqrt2(s2, bits)) });
    }
  }
  return refuse("bad-argument", family);
}
var intervalSquare = (a) => {
  if (isQ(a))
    return a.multiply(a);
  const [l, h] = [a.low.multiply(a.low), a.high.multiply(a.high)];
  if (a.low.numerator <= 0n && a.high.numerator >= 0n)
    return interval2(ZERO, max2(l, h));
  return interval2(min2(l, h), max2(l, h));
};
function gammaMle(xs, m, bits) {
  const n = xs.length;
  const logs = xs.map((x) => tidy(enclose2.log(x, bits + 16)));
  const s = tidy(sub2(tidy(enclose2.log(m, bits + 16)), div2(logs.reduce(add2, ZERO), Q(n))));
  if (highOf(s).numerator <= 0n)
    refuse("undefined", "the data are too close to constant for a gamma fit");
  const G = (k, b) => sub2(tidy(enclose2.digamma(k, b)), tidy(enclose2.log(k, b)));
  const sf = (lowOf(s).toNumber() + highOf(s).toNumber()) / 2;
  const guess = (3 - sf + Math.sqrt((sf - 3) ** 2 + 24 * sf)) / (12 * sf);
  if (lowOf(s).numerator <= 0n)
    refuse("too-close", "log x̄ − mean(log x) cannot be told apart from 0 at this precision; ask for more bits");
  const kLow = lowOf(crossing(G, highOf(s).negate(), { guess, lo: ZERO, bits }));
  const kHigh = highOf(crossing(G, lowOf(s).negate(), { guess, lo: ZERO, bits }));
  const shape = tidy(interval2(min2(kLow, kHigh), max2(kLow, kHigh)));
  return { shape, rate: tidy(div2(shape, m)) };
}

// ../shelf/stats/src/power.js
var Z = normal2(0, 1);
var tidy2 = (v) => v instanceof RationalInterval && v.low.equals(v.high) ? v.low : v;
var clamp012 = (v) => {
  const lo = lowOf(v).numerator < 0n ? ZERO : lowOf(v);
  const hi = highOf(v).compareTo(ONE) > 0 ? ONE : highOf(v);
  return tidy2(interval2(lo, hi));
};
var alphaOf = (alpha) => {
  const a = probability(alpha, "alpha");
  if (a.numerator === 0n || a.equals(ONE))
    refuse("bad-argument", "alpha must be strictly between 0 and 1");
  return a;
};
var positive = (v, what) => {
  const q = toQ2(v, what);
  if (q.numerator <= 0n)
    refuse("bad-argument", `${what} must be positive`);
  return q;
};
function zPower({ mu0, mu, sigma, n, alpha, alternative, bits }) {
  const delta = div2(mul2(sub2(mu, mu0), sqrt2(Q(n), bits)), sigma);
  return powerFromShift(delta, alpha, alternative, bits, (x) => x);
}
function powerFromShift(delta, alpha, alternative, bits, scale) {
  if (alternative === "greater") {
    const c = Z.quantile(ONE.subtract(alpha), { bits });
    return clamp012(Z.sf(sub2(scale(c), delta), { bits }));
  }
  if (alternative === "less") {
    const c = Z.quantile(ONE.subtract(alpha), { bits });
    return clamp012(Z.cdf(sub2(neg2(scale(c)), delta), { bits }));
  }
  const c = Z.quantile(ONE.subtract(alpha.divide(TWO)), { bits });
  return clamp012(add2(Z.sf(sub2(scale(c), delta), { bits }), Z.cdf(sub2(neg2(scale(c)), delta), { bits })));
}
function proportionPower({ p0, p, n, alpha, alternative, bits }) {
  const se0 = sqrt2(p0.multiply(ONE.subtract(p0)).divide(Q(n)), bits);
  const se1 = sqrt2(p.multiply(ONE.subtract(p)).divide(Q(n)), bits);
  const delta = div2(sub2(p, p0), se1);
  const ratio = div2(se0, se1);
  return powerFromShift(delta, alpha, alternative, bits, (c) => mul2(c, ratio));
}
function power(spec = {}) {
  const { test = "z", alpha = "0.05", alternative = "two-sided", bits = 64 } = spec;
  const a = alphaOf(alpha);
  const alt = alternativeOf(alternative);
  const n = whole(spec.n, "n", { min: 1 });
  if (test === "z") {
    const value = zPower({ mu0: toQ2(spec.mu0 ?? 0, "mu0"), mu: toQ2(spec.mu, "mu"), sigma: positive(spec.sigma, "sigma"), n, alpha: a, alternative: alt, bits });
    return { power: value, test: "z", n, alpha: a, alternative: alt, kind: isQ(value) ? "exact" : "certified" };
  }
  if (test === "proportion") {
    const p0 = openProbability(spec.p0, "p0");
    const p = openProbability(spec.p, "p");
    const value = proportionPower({ p0, p, n, alpha: a, alternative: alt, bits });
    return { power: value, test: "proportion", n, alpha: a, alternative: alt, kind: "normal approximation", note: "the normal approximation to the binomial, as textbooks use it" };
  }
  refuse("unsupported", `closed-form power is for test "z" or "proportion"; for others use powerCurve, which simulates`);
}
function openProbability(v, what) {
  const p = probability(v, what);
  if (p.numerator === 0n || p.equals(ONE))
    refuse("bad-argument", `${what} must be strictly between 0 and 1`);
  return p;
}
function ceilOf(make) {
  for (let bits = 64;bits <= 4096; bits *= 2) {
    const v = make(bits);
    const lo = BigInt(lowOf(v).ceil());
    const hi = BigInt(highOf(v).ceil());
    if (lo === hi)
      return { n: lo, value: v };
  }
  refuse("precision", "the sample size is too close to a whole number to settle");
}
var count = (n) => n <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(n) : n;
function sampleSize(spec = {}) {
  if (spec.power !== undefined)
    return sampleSizeForPower(spec);
  const margin = positive(spec.margin, "margin");
  const conf = levelOf(spec.level ?? "0.95");
  const zq = (bits) => Z.quantile(ONE.subtract(ONE.subtract(conf).divide(TWO)), { bits });
  if (spec.sigma !== undefined) {
    const sigma = positive(spec.sigma, "sigma");
    const { n, value } = ceilOf((bits) => {
      const t = div2(mul2(zq(bits), sigma), margin);
      return mul2(t, t);
    });
    return { n: count(n), bound: value, kind: "mean", formula: "n ≥ (z·σ/m)²", level: conf, margin, sigma };
  }
  const p = spec.p === undefined ? Q(1, 2) : probability(spec.p, "p");
  const { n, value } = ceilOf((bits) => {
    const t = div2(zq(bits), margin);
    return mul2(mul2(t, t), p.multiply(ONE.subtract(p)));
  });
  return { n: count(n), bound: value, kind: "proportion", formula: "n ≥ z²·p(1 − p)/m²", level: conf, margin, p };
}
function noEffect(target, alpha, at, info, why) {
  if (target.compareTo(alpha) > 0)
    refuse("bad-argument", `${why}: the power is alpha = ${alpha} for every sample size, so it never reaches ${target}`);
  return { n: 1, power: at(1), target, ...info, kind: "smallest n with proven power", note: `${why}: the power is alpha for every n` };
}
function sampleSizeForPower(spec) {
  const target = openProbability(spec.power, "power");
  const { test = "z", alpha = "0.05", alternative = "two-sided", bits = 96 } = spec;
  const a = alphaOf(alpha);
  const alt = alternativeOf(alternative);
  let at;
  if (test === "z") {
    const mu0 = toQ2(spec.mu0 ?? 0, "mu0"), mu = toQ2(spec.mu, "mu"), sigma = positive(spec.sigma, "sigma");
    at = (n) => zPower({ mu0, mu, sigma, n, alpha: a, alternative: alt, bits });
    if (mu.equals(mu0))
      return noEffect(target, a, at, { test, alpha: a, alternative: alt }, "mu equals mu0");
  } else if (test === "proportion") {
    const p0 = openProbability(spec.p0, "p0"), p = openProbability(spec.p, "p");
    at = (n) => proportionPower({ p0, p, n, alpha: a, alternative: alt, bits });
    if (p.equals(p0))
      return noEffect(target, a, at, { test, alpha: a, alternative: alt }, "p equals p0");
  } else
    refuse("unsupported", `sample sizes for power are for test "z" or "proportion"`);
  const reaches = (n) => {
    const v = at(n);
    if (lowOf(v).compareTo(target) >= 0)
      return true;
    if (highOf(v).compareTo(target) < 0)
      return false;
    refuse("precision", `the power at n = ${n} is too close to the target to settle`);
  };
  let hi = 1;
  while (!reaches(hi)) {
    hi *= 2;
    if (hi > 2 ** 40)
      refuse("budget", "the power does not reach the target for any reasonable n (wrong direction for the alternative?)");
  }
  let lo = Math.floor(hi / 2);
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (reaches(mid))
      hi = mid;
    else
      lo = mid;
  }
  return { n: hi, power: at(hi), target, test, alpha: a, alternative: alt, kind: "smallest n with proven power" };
}

// ../shelf/stats/src/density.js
var IvClass = null;
var ivOf = (lo, hi = lo) => {
  IvClass ??= encloseAst2(parse3("0"), {}).constructor;
  return new IvClass(lo, hi);
};
var tidyIv = (v) => v instanceof RationalInterval && v.low.equals(v.high) ? v.low : v;
var astOf = (f) => typeof f === "string" ? parse3(f) : typeof f === "number" ? parse3(String(f)) : f;
var endOf = (v, what) => {
  if (v === null || v === "inf" || v === "-inf" || v === Infinity || v === -Infinity)
    return null;
  return toQ2(v, what);
};
var pEval = (p, x) => p.reduceRight((acc, c) => acc.multiply(x).add(c), ZERO);
var pAdd = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] ?? ZERO).add(q[i] ?? ZERO));
var pScale = (p, c) => p.map((a) => a.multiply(c));
var pMul = (p, q) => {
  const out = Array(p.length + q.length - 1).fill(ZERO);
  p.forEach((a, i) => q.forEach((b, j) => out[i + j] = out[i + j].add(a.multiply(b))));
  return out;
};
var pPow = (p, k) => {
  let out = [ONE];
  for (let i = 0;i < k; i++)
    out = pMul(out, p);
  return out;
};
var pInt = (p) => [ZERO, ...p.map((c, i) => c.divide(Q(i + 1)))];
var pIntegral = (p, a, b) => {
  const P = pInt(p);
  return pEval(P, b).subtract(pEval(P, a));
};
var pFloat = (p) => {
  const cs = p.map((c) => c.toNumber());
  return (x) => cs.reduceRight((acc, c) => acc * x + c, 0);
};
var pText = (p) => {
  const parts = [];
  p.forEach((c, k) => {
    if (c.numerator === 0n)
      return;
    const m = k === 0 ? "" : k === 1 ? "x" : `x^${k}`;
    parts.push(m === "" ? `${c}` : c.equals(ONE) ? m : `${c}*${m}`);
  });
  return parts.length ? parts.join(" + ").replaceAll("+ -", "- ") : "0";
};
function polynomialOf(ast, x) {
  const vars = [...freeVariables2(ast)];
  if (vars.some((v) => v !== x))
    refuse("bad-argument", `the density may only use the variable ${x}, not ${vars.filter((v) => v !== x).join(", ")}`);
  const out = [];
  let d = ast;
  let fact = ONE;
  for (let k = 0;k <= 64; k++) {
    let c;
    try {
      c = encloseAst2(d, { [x]: ivOf(ZERO) }, 64);
    } catch {
      return null;
    }
    if (!c.isPoint)
      return null;
    out.push(c.lo.divide(fact));
    d = simplify3(derivative2(d, x));
    fact = fact.multiply(Q(k + 1));
    if (d.type === "num" && d.value.numerator === 0n)
      return out;
  }
  return null;
}
function polynomialNonnegative(p, ast, a, b, x) {
  const roots = zeros4(ast, [a, b], { variable: x }).exact().filter((z) => z.lo !== undefined);
  const samples = [a, b];
  const ends = [a];
  for (const z of roots)
    ends.push(toQ2(z.lo), toQ2(z.hi));
  ends.push(b);
  for (let i = 0;i + 1 < ends.length; i += 2)
    if (ends[i].compareTo(ends[i + 1]) < 0)
      samples.push(ends[i].add(ends[i + 1]).divide(Q(2)));
  for (const s of samples)
    if (pEval(p, s).numerator < 0n)
      return { ok: false, at: s, value: pEval(p, s) };
  return { ok: true };
}
function fromDensity(f, support, options = {}) {
  const x = options.variable ?? "x";
  const list = Array.isArray(f) && Array.isArray(f[0]) ? f : [[f, support]];
  if (!list.length)
    refuse("bad-argument", "fromDensity needs a density");
  let pieces = list.map(([g, [a, b]], i) => {
    const ast = astOf(g);
    const lo = endOf(a, "the start of the support");
    const hi = endOf(b, "the end of the support");
    if (lo !== null && hi !== null && hi.compareTo(lo) <= 0)
      refuse("bad-argument", `piece ${i + 1} has an empty support`);
    return { ast, a: lo, b: hi, poly: polynomialOf(ast, x) };
  });
  for (let i = 1;i < pieces.length; i++) {
    const [p, q] = [pieces[i - 1], pieces[i]];
    if (p.b === null || q.a === null || !p.b.equals(q.a))
      refuse("bad-argument", "the pieces must be listed in order and meet end to end");
  }
  const checks = { nonnegative: "proven", mass: "exact" };
  for (const p of pieces) {
    if (p.poly) {
      if (p.a === null || p.b === null)
        refuse("not-a-density", `the polynomial ${format2(p.ast)} has infinite mass on an unbounded support`);
      const r = polynomialNonnegative(p.poly, p.ast, p.a, p.b, x);
      if (!r.ok)
        refuse("not-a-density", `the density is negative at ${x} = ${r.at}: ${r.value}`);
      continue;
    }
    const lo = p.a ?? Q(-64);
    const hi = p.b ?? (p.a ?? ZERO).add(Q(64));
    const r = nonnegativeOn(p.ast, x, lo, hi);
    if (r === "negative")
      refuse("not-a-density", `the density ${format2(p.ast)} is negative somewhere on [${lo}, ${hi}]`);
    if (r !== true)
      refuse("not-a-density", `could not prove ${format2(p.ast)} ≥ 0 on [${lo}, ${hi}]`);
    if (p.a === null || p.b === null)
      checks.nonnegative = `proven on [${lo}, ${hi}]; not checked beyond that`;
  }
  let mass = ZERO;
  for (const p of pieces) {
    if (p.poly)
      mass = add2(mass, pIntegral(p.poly, p.a, p.b));
    else {
      mass = add2(mass, integralOf(p.ast, x, p.a, p.b));
      checks.mass = "enclosure";
    }
  }
  let constant = ONE;
  if (options.normalize) {
    if (!isQ(mass))
      refuse("not-exact", "normalize needs an exact mass, which only a piecewise polynomial has");
    if (mass.numerator <= 0n)
      refuse("not-a-density", "the total mass is 0");
    constant = mass.reciprocal();
    pieces = pieces.map((p) => ({ ...p, ast: { type: "op", op: "*", args: [{ type: "num", value: constant }, p.ast] }, poly: p.poly && pScale(p.poly, constant) }));
  } else if (isQ(mass) ? !mass.equals(ONE) : !(mass.low.compareTo(ONE) <= 0 && mass.high.compareTo(ONE) >= 0)) {
    refuse("not-a-density", `the total mass is ${mass}, not 1; pass { normalize: true } to divide by it`);
  } else if (!isQ(mass)) {
    if (options.requireExactMass)
      refuse("not-exact", `the total mass is only known to lie in ${mass}, which contains 1 but does not prove the mass is 1; only piecewise polynomials have an exact mass here`);
    checks.massEnclosure = mass;
    checks.massProven = false;
  }
  if (checks.mass === "exact")
    checks.massProven = true;
  return build(pieces, x, {
    name: "density",
    params: { f: pieces.map((p) => format2(p.ast)).join(" | ") },
    constant,
    checks
  });
}
function nonnegativeOn(ast, x, lo, hi, budget = 4000) {
  const stack = [[lo, hi]];
  let used = 0;
  while (stack.length) {
    const [a, b] = stack.pop();
    if (++used > budget)
      return null;
    let v;
    try {
      v = encloseAst2(ast, { [x]: ivOf(a, b) }, 64);
    } catch {
      v = null;
    }
    if (v && v.lo.numerator >= 0n)
      continue;
    if (v && v.hi.numerator < 0n)
      return "negative";
    const m = a.add(b).divide(Q(2));
    if (b.subtract(a).compareTo(new Rational(1n, 1n << 40n)) < 0)
      return null;
    stack.push([a, m], [m, b]);
  }
  return true;
}
function integralOf(ast, x, a, b, digits = 30) {
  const F0 = fn2(ast, { variable: x });
  const r = a === null || b === null ? F0.improperIntegral(a ?? "-inf", b ?? "inf", { digits }).exact() : F0.integral(a, b, { digits }).exact();
  if (typeof r === "number")
    refuse("diverges", `the integral of ${format2(ast)} diverges`);
  return tidyIv(r);
}
var times = (a, b) => ({ type: "op", op: "*", args: [a, b] });
var X = (x) => ({ type: "var", name: x });
function build(pieces, x, extra) {
  const allPoly = pieces.every((p) => p.poly);
  const starts = [];
  let acc = ZERO;
  for (const p of pieces) {
    starts.push(acc);
    acc = add2(acc, p.poly ? pIntegral(p.poly, p.a, p.b) : integralOf(p.ast, x, p.a, p.b));
  }
  const pieceAt = (q) => {
    for (let i = 0;i < pieces.length; i++) {
      const p = pieces[i];
      if ((p.a === null || q.compareTo(p.a) >= 0) && (p.b === null || q.compareTo(p.b) <= 0))
        return i;
    }
    return -1;
  };
  const moment = (k) => {
    try {
      let s = ZERO;
      for (const p of pieces) {
        if (p.poly)
          s = add2(s, pIntegral(pMul(p.poly, [...Array(k).fill(ZERO), ONE]), p.a, p.b));
        else {
          let t = p.ast;
          for (let i = 0;i < k; i++)
            t = times(X(x), t);
          s = add2(s, integralOf(t, x, p.a, p.b, 24));
        }
      }
      return s;
    } catch {
      return null;
    }
  };
  const m1 = moment(1);
  const m2 = m1 === null ? null : moment(2);
  const mean = m1;
  const variance = m2 === null ? null : sub2(m2, mul2(m1, m1));
  const low = pieces[0].a;
  const high = pieces.at(-1).b;
  const fl = pieces.map((p) => p.poly ? pFloat(p.poly) : ((F0) => (t) => F0({ [x]: t }))(compileFloat3(p.ast)));
  const pdfAt = (q, bits) => {
    const i = pieceAt(q);
    if (i < 0)
      return ZERO;
    const p = pieces[i];
    return p.poly ? pEval(p.poly, q) : tidyIv(encloseAst2(p.ast, { [x]: ivOf(q) }, bits).toRationalInterval());
  };
  const cdfAt = (q, bits) => {
    const i = pieceAt(q);
    const p = pieces[i];
    if (p.poly)
      return add2(starts[i], pIntegral(p.poly, p.a, q));
    if (p.a !== null && q.equals(p.a))
      return starts[i];
    return add2(starts[i], integralOf(p.ast, x, p.a, q, Math.max(12, Math.ceil(bits / 3.3))));
  };
  const fcdf = allPoly ? (t) => {
    if (low !== null && t <= low.toNumber())
      return 0;
    if (high !== null && t >= high.toNumber())
      return 1;
    const q = exactOf2(t);
    const v = cdfAt(q, 53);
    return lowOf(v).add(highOf(v)).toNumber() / 2;
  } : (t) => {
    if (low !== null && t <= low.toNumber())
      return 0;
    if (high !== null && t >= high.toNumber())
      return 1;
    const v = cdfAt(exactOf2(t), 40);
    return Math.min(1, Math.max(0, lowOf(v).add(highOf(v)).toNumber() / 2));
  };
  const [lf, hf] = [low === null ? -Infinity : low.toNumber(), high === null ? Infinity : high.toNumber()];
  const start = mean === null ? 0 : lowOf(mean).toNumber();
  return new Continuous2({
    ...extra,
    low,
    high,
    mean,
    variance,
    _pieces: allPoly ? pieces.map((p) => ({ a: p.a, b: p.b, poly: p.poly })) : null,
    _asts: pieces.map((p) => ({ a: p.a, b: p.b, ast: p.ast })),
    pieces: pieces.map((p) => ({ from: p.a, to: p.b, density: p.poly ? pText(p.poly) : format2(p.ast) })),
    _start: start,
    _pdf: (q, bits) => q instanceof RationalInterval ? hullPdf(pieces, x, q, bits) : pdfAt(q, bits),
    _edge: (where, bits) => pdfAt(where < 0 ? low : high, bits),
    _cdf: (q, bits) => cdfAt(q, bits),
    _fpdf: (t) => {
      if (t < lf || t > hf)
        return 0;
      const i = pieceAt(exactOf2(t));
      return i < 0 ? 0 : fl[i](t);
    },
    _fcdf: fcdf,
    _draw: (rng) => quantileBy(fcdf, u01(rng), lf, hf, start)
  });
}
function hullPdf(pieces, x, iv, bits) {
  const p = pieces.find((pc) => (pc.a === null || iv.low.compareTo(pc.a) >= 0) && (pc.b === null || iv.high.compareTo(pc.b) <= 0));
  if (!p)
    refuse("unsupported", "the interval crosses a break between pieces of the density");
  return tidyIv(encloseAst2(p.ast, { [x]: ivOf(iv.low, iv.high) }, bits).toRationalInterval());
}
function polyPieces(dist) {
  if (dist._pieces)
    return dist._pieces;
  if (dist.name === "uniform")
    return [{ a: dist.low, b: dist.high, poly: [dist.high.subtract(dist.low).reciprocal()] }];
  return null;
}
function transform(dist, g, options = {}) {
  const x = options.variable ?? "x";
  const ast = astOf(g);
  const vars = [...freeVariables2(ast)];
  if (vars.some((v) => v !== x))
    refuse("bad-argument", `g may only use the variable ${x}`);
  const dAst = simplify3(derivative2(ast, x));
  const dConst = dAst.type === "num" ? dAst.value : null;
  if ((dist.low === null || dist.high === null) && dConst === null)
    refuse("unsupported", "on an unbounded support only an affine g is supported in this version");
  let sign;
  if (dConst !== null)
    sign = dConst.numerator > 0n ? 1 : dConst.numerator < 0n ? -1 : 0;
  else {
    let d;
    try {
      d = encloseAst2(dAst, { [x]: ivOf(dist.low, dist.high) }, 96);
    } catch (e) {
      refuse("not-monotone", `g′ could not be enclosed on the support: ${e.message}`);
    }
    sign = d.lo.numerator >= 0n && !d.isPoint ? 1 : d.hi.numerator <= 0n && !d.isPoint ? -1 : 0;
    if (sign === 0 || d.lo.numerator === 0n && d.hi.numerator === 0n)
      refuse("not-monotone", `g = ${format2(ast)} is not proven monotone on the support (g′ in [${d.lo}, ${d.hi}]); non-monotone g is not supported yet`);
  }
  if (sign === 0)
    refuse("not-monotone", "a constant g gives no continuous distribution");
  const gAt = (q) => {
    const v = encloseAst2(ast, { [x]: ivOf(q) }, 96);
    if (!v.isPoint)
      refuse("unsupported", `g(${q}) is not an exact number, so the support of g(X) has no exact end`);
    return v.lo;
  };
  const ga = dist.low === null ? null : gAt(dist.low);
  const gb = dist.high === null ? null : gAt(dist.high);
  const [low, high] = sign > 0 ? [ga, gb] : [gb, ga];
  const gFloat = compileFloat3(ast);
  const gf = (t) => gFloat({ [x]: t });
  const dFloat = compileFloat3(dAst);
  const inverse = (y, bits) => {
    const G = sign > 0 ? (t, b) => tidyIv(encloseAst2(ast, { [x]: ivOf(t) }, b).toRationalInterval()) : (t, b) => tidyIv(encloseAst2({ type: "op", op: "neg", args: [ast] }, { [x]: ivOf(t) }, b).toRationalInterval());
    const target = sign > 0 ? y : y.negate();
    if (dConst !== null)
      return y.subtract(gAtAffine(ast, x)).divide(dConst);
    const r = simpleNear(fInv(y.toNumber()));
    if (r && (dist.low === null || r.compareTo(dist.low) >= 0) && (dist.high === null || r.compareTo(dist.high) <= 0)) {
      try {
        const v = encloseAst2(ast, { [x]: ivOf(r) }, 64);
        if (v.isPoint && v.lo.equals(y))
          return r;
      } catch {}
    }
    return crossing(G, target, { guess: fInv(y.toNumber()), lo: dist.low, hi: dist.high, bits });
  };
  const fInv = (yv) => {
    let [a, b] = [dist.low.toNumber(), dist.high.toNumber()];
    for (let i = 0;i < 80; i++) {
      const m = (a + b) / 2;
      if ((gf(m) - yv) * sign < 0)
        a = m;
      else
        b = m;
    }
    return (a + b) / 2;
  };
  const gp = polynomialOf(ast, x);
  const pp = polyPieces(dist);
  let mean = null;
  let variance = null;
  if (gp && pp) {
    const E = (k) => pp.reduce((s, p) => s.add(pIntegral(pMul(p.poly, pPow(gp, k)), p.a, p.b)), ZERO);
    mean = E(1);
    variance = E(2).subtract(mean.multiply(mean));
  } else if (dConst !== null) {
    const b0 = gAtAffine(ast, x);
    if (dist.mean !== null)
      mean = add2(mul2(dist.mean, dConst), b0);
    if (dist.variance !== null)
      variance = mul2(dist.variance, dConst.multiply(dConst));
  }
  const fl = low === null ? -Infinity : low.toNumber();
  const fh = high === null ? Infinity : high.toNumber();
  const fcdf = (t) => {
    if (t <= fl)
      return 0;
    if (t >= fh)
      return 1;
    const xi = dConst !== null ? (t - gf(0)) / dConst.toNumber() : fInv(t);
    return sign > 0 ? dist.fast.cdf(xi) : 1 - dist.fast.cdf(xi);
  };
  return new Continuous2({
    name: "transform",
    params: { of: String(dist), g: format2(ast) },
    low,
    high,
    mean,
    variance,
    _start: (fl + fh) / 2,
    _pdf(y, bits) {
      const h = inverse(y, bits);
      const fx = isQ(h) ? dist.pdf(h, { bits }) : dist._pdf(h, bits);
      const d = tidyIv(encloseAst2(dAst, { [x]: isQ(h) ? ivOf(h) : ivOf(h.low, h.high) }, bits).toRationalInterval());
      const ad = isQ(d) ? d.abs() : d.low.numerator >= 0n ? d : interval2(d.high.negate(), d.low.negate());
      return div2(fx, ad);
    },
    _cdf: (y, bits) => {
      const h = inverse(y, bits + 8);
      return sign > 0 ? dist.cdf(h, { bits }) : dist.sf(h, { bits });
    },
    _fpdf: (t) => {
      if (t <= fl || t >= fh)
        return 0;
      const xi = dConst !== null ? (t - gf(0)) / dConst.toNumber() : fInv(t);
      return dist.fast.pdf(xi) / Math.abs(dFloat({ [x]: xi }));
    },
    _fcdf: fcdf,
    _draw: (rng) => gf(dist.sample(rng))
  });
}
function simpleNear(t) {
  if (!Number.isFinite(t))
    return null;
  let [h0, h1, k0, k1] = [0n, 1n, 1n, 0n];
  let v = t;
  for (let i = 0;i < 40; i++) {
    const a = Math.floor(v);
    const A = BigInt(a);
    [h0, h1] = [h1, A * h1 + h0];
    [k0, k1] = [k1, A * k1 + k0];
    if (k1 > 1000000n)
      return null;
    if (Math.abs(Number(h1) / Number(k1) - t) < 0.000000001)
      return new Rational(h1, k1);
    const f = v - a;
    if (f < 0.000000000001)
      return new Rational(h1, k1);
    v = 1 / f;
  }
  return null;
}
function gAtAffine(ast, x) {
  return encloseAst2(ast, { [x]: ivOf(ZERO) }, 64).lo;
}
var binom = (n, k) => {
  let r = 1n;
  for (let i = 1n;i <= BigInt(k); i++)
    r = r * (BigInt(n) - i + 1n) / i;
  return r;
};
function orderStatistic(dist, k, n) {
  if (!Number.isInteger(n) || n < 1 || !Number.isInteger(k) || k < 1 || k > n)
    refuse("bad-argument", "orderStatistic(k, n) needs whole numbers 1 ≤ k ≤ n");
  const c = new Rational(binom(n, k) * BigInt(k));
  const B = (p) => {
    let s = ZERO;
    for (let j = k;j <= n; j++)
      s = s.add(new Rational(binom(n, j)).multiply(p.pow(j)).multiply(ONE.subtract(p).pow(n - j)));
    return s;
  };
  const Bf = (p) => {
    let s = 0;
    for (let j = k;j <= n; j++)
      s += Number(binom(n, j)) * p ** j * (1 - p) ** (n - j);
    return s;
  };
  const pp = polyPieces(dist);
  if (pp) {
    let below = ZERO;
    const pieces = pp.map((p) => {
      const Fi = pAdd([below.subtract(pEval(pInt(p.poly), p.a))], pInt(p.poly));
      below = below.add(pIntegral(p.poly, p.a, p.b));
      const poly = pScale(pMul(pMul(pPow(Fi, k - 1), pPow(pAdd([ONE], pScale(Fi, Q(-1))), n - k)), p.poly), c);
      return { a: p.a, b: p.b, poly, ast: parse3(pText(poly)) };
    });
    return build(pieces, "x", { name: "orderStatistic", params: { k, n, of: String(dist) }, constant: ONE, checks: { nonnegative: "by construction", mass: "exact" } });
  }
  const g = (p) => p.pow(k - 1).multiply(ONE.subtract(p).pow(n - k));
  const gRange = (Fv) => {
    if (isQ(Fv))
      return g(Fv);
    const [a, b] = [g(Fv.low), g(Fv.high)];
    const lo = a.compareTo(b) <= 0 ? a : b;
    let hi = a.compareTo(b) >= 0 ? a : b;
    if (n > 1) {
      const peak = new Rational(BigInt(k - 1), BigInt(n - 1));
      if (peak.compareTo(Fv.low) > 0 && peak.compareTo(Fv.high) < 0)
        hi = g(peak);
    }
    return interval2(lo, hi);
  };
  return new Continuous2({
    name: "orderStatistic",
    params: { k, n, of: String(dist) },
    low: dist.low,
    high: dist.high,
    mean: null,
    variance: null,
    _start: dist._start ?? 0,
    _pdf: (q, bits) => mul2(c, mul2(gRange(dist.cdf(q, { bits: bits + 8 })), dist.pdf(q, { bits: bits + 8 }))),
    _cdf: (q, bits) => {
      const Fv = dist.cdf(q, { bits: bits + 8 });
      return isQ(Fv) ? B(Fv) : interval2(B(Fv.low), B(Fv.high));
    },
    _fpdf: (t) => {
      const p = dist.fast.cdf(t);
      return Number(c.numerator) * p ** (k - 1) * (1 - p) ** (n - k) * dist.fast.pdf(t);
    },
    _fcdf: (t) => Bf(dist.fast.cdf(t)),
    _draw(rng) {
      const xs = dist.samples(n, rng).sort((a, b) => a - b);
      return xs[k - 1];
    }
  });
}
Continuous2.prototype.transform = function(g, options) {
  return transform(this, g, options);
};
Continuous2.prototype.orderStatistic = function(k, n) {
  return orderStatistic(this, k, n);
};

// ../shelf/stats/src/regression.js
var sign2 = (q) => q.numerator > 0n ? 1 : q.numerator < 0n ? -1 : 0;
var kindOf2 = (p) => isQ(p) ? "exact" : "certified";
var dot = (a, b) => a.reduce((s, v, i) => s.add(v.multiply(b[i])), ZERO);
function invert(A) {
  const p = A.length;
  const M = A.map((row, i) => [...row, ...A.map((_, j) => i === j ? ONE : ZERO)]);
  for (let c = 0;c < p; c++) {
    let r = -1;
    for (let i = c;i < p; i++)
      if (M[i][c].numerator !== 0n) {
        r = i;
        break;
      }
    if (r < 0)
      return { singular: c };
    [M[c], M[r]] = [M[r], M[c]];
    const inv = M[c][c].reciprocal();
    M[c] = M[c].map((v) => v.multiply(inv));
    for (let i = 0;i < p; i++) {
      if (i === c || M[i][c].numerator === 0n)
        continue;
      const f = M[i][c];
      M[i] = M[i].map((v, j) => v.subtract(f.multiply(M[c][j])));
    }
  }
  return { inverse: M.map((row) => row.slice(p)) };
}
function dependentColumn(cols) {
  for (let k = 1;k <= cols.length; k++) {
    const sub = cols.slice(0, k);
    const G = sub.map((a) => sub.map((b) => dot(a, b)));
    if (invert(G).singular !== undefined)
      return k - 1;
  }
  return -1;
}
function predictors(x, names) {
  if (x !== null && typeof x === "object" && !Array.isArray(x) && typeof x[Symbol.iterator] !== "function") {
    const keys = Object.keys(x);
    if (!keys.length)
      refuse("bad-argument", "no predictors were given");
    return { cols: keys.map((k) => exactValues(x[k], `the column ${k}`)), names: keys };
  }
  const list = Array.from(x ?? []);
  if (!list.length)
    refuse("no-data", "no observations");
  if (Array.isArray(list[0])) {
    const p = list[0].length;
    if (list.some((r) => !Array.isArray(r) || r.length !== p))
      refuse("bad-argument", "every row needs the same number of predictors");
    const cols = Array.from({ length: p }, (_, j) => exactValues(list.map((r) => r[j]), `predictor ${j + 1}`));
    return { cols, names: names ?? cols.map((_, j) => `x${j + 1}`) };
  }
  return { cols: [exactValues(list, "x")], names: names ?? ["x"] };
}

class LinearModel {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  #index(name) {
    const j = typeof name === "number" ? name : this.names.indexOf(name);
    if (!Number.isInteger(j) || j < 0 || j >= this.names.length)
      refuse("bad-argument", `no coefficient ${JSON.stringify(name)}; the names are ${this.names.join(", ")}`);
    return j;
  }
  #needsDf() {
    if (this.df < 1)
      refuse("no-data", "there are no residual degrees of freedom (as many coefficients as observations), so nothing can be inferred");
  }
  coefficient(name) {
    return this.coefficients[this.#index(name)];
  }
  test(name, { value = 0, alternative = "two-sided", bits = 64 } = {}) {
    this.#needsDf();
    const j = this.#index(name);
    const alt = alternativeOf(alternative);
    const v0 = toQ2(value, "the null value");
    const b = this.coefficients[j];
    const se2 = this.covariance[j][j];
    const d = b.subtract(v0);
    if (se2.numerator === 0n)
      refuse("undefined", "the fit is perfect (no residual variation), so the standard error is 0");
    const t2 = d.multiply(d).divide(se2);
    const pValue = sidedP(fDist2(1, this.df).sf(t2, { bits }), sign2(d), alt);
    return new TestResult2({
      test: `t test of the coefficient ${this.names[j]}`,
      kind: kindOf2(pValue),
      statistic: signedRoot(t2, sign2(d), bits),
      statisticSquared: t2,
      df: this.df,
      estimate: b,
      null: v0,
      standardError: sqrt2(se2, bits),
      alternative: alt,
      pValue,
      interval: (options = {}) => this.interval(j, { bits, ...options })
    });
  }
  interval(name, { level = "0.95", alternative = "two-sided", bits = 64 } = {}) {
    this.#needsDf();
    const j = this.#index(name);
    return centredInterval(this.coefficients[j], this.covariance[j][j], studentT2(this.df), { level, alternative, bits, method: "t" });
  }
  table({ bits = 64 } = {}) {
    return this.names.map((name, j) => {
      const r = this.test(j, { bits });
      return { name, estimate: r.estimate, standardError: r.standardError, t: r.statistic, pValue: r.pValue };
    });
  }
  fTest({ bits = 64 } = {}) {
    this.#needsDf();
    const k = this.intercept ? this.p - 1 : this.p;
    if (k < 1)
      refuse("bad-argument", "a model with only an intercept has no slopes to test");
    if (this.sse.numerator === 0n)
      return new TestResult2({ test: "F test of the regression", kind: "exact", statistic: null, df: [k, this.df], alternative: "greater", pValue: ZERO, reason: "the fit is perfect" });
    const F = this.ssr.divide(Q(k)).divide(this.variance);
    const pValue = fDist2(k, this.df).sf(F, { bits });
    return new TestResult2({ test: "F test of the regression", kind: kindOf2(pValue), statistic: F, df: [k, this.df], alternative: "greater", pValue });
  }
  #row(x) {
    let raw;
    const k = this.predictorNames.length;
    if (x !== null && typeof x === "object" && !Array.isArray(x))
      raw = this.predictorNames.map((n) => {
        if (x[n] === undefined)
          refuse("bad-argument", `the new point has no value for ${n}`);
        return x[n];
      });
    else
      raw = Array.isArray(x) ? x : [x];
    if (raw.length !== k)
      refuse("bad-argument", `the model has ${k} predictor${k === 1 ? "" : "s"}, the point has ${raw.length}`);
    const vals = raw.map((v) => toQ2(v, "a predictor value"));
    const row = this.expand(vals);
    return this.intercept ? [ONE, ...row] : row;
  }
  predict(x) {
    return dot(this.coefficients, this.#row(x));
  }
  predictionInterval(x, { level = "0.95", kind = "mean", bits = 64 } = {}) {
    this.#needsDf();
    if (kind !== "mean" && kind !== "new")
      refuse("bad-argument", `kind is "mean" or "new", got "${kind}"`);
    const row = this.#row(x);
    const h = dot(row, this.inverse.map((r) => dot(r, row)));
    const se2 = this.variance.multiply(kind === "new" ? h.add(ONE) : h);
    return centredInterval(dot(this.coefficients, row), se2, studentT2(this.df), { level, bits, method: kind === "new" ? "prediction" : "confidence" });
  }
  standardizedResiduals({ bits = 64 } = {}) {
    this.#needsDf();
    return this.residuals.map((e, i) => {
      const one = ONE.subtract(this.leverage[i]);
      if (one.numerator === 0n || this.variance.numerator === 0n)
        return null;
      const s = e.multiply(e).divide(this.variance.multiply(one));
      return signedRoot(s, sign2(e), bits);
    });
  }
  get sigma() {
    return this.df < 1 ? null : sqrt2(this.variance, 64);
  }
  toString() {
    const terms = this.coefficients.map((b, j) => this.names[j] === "(intercept)" ? `${b}` : `${b}·${this.names[j]}`);
    return `y = ${terms.join(" + ").replace(/\+ -/g, "− ")}  (n = ${this.n}, R² = ${this.rSquared})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function linearModel(x, y, { intercept = true, names, expand, predictorNames } = {}) {
  const ys = exactValues(y, "y");
  const pr = predictors(x, names);
  const n = ys.length;
  if (pr.cols.some((c) => c.length !== n))
    refuse("bad-argument", `y has ${n} values but a predictor has ${pr.cols.find((c) => c.length !== n).length}`);
  const cols = intercept ? [ys.map(() => ONE), ...pr.cols] : pr.cols;
  const allNames = intercept ? ["(intercept)", ...pr.names] : pr.names;
  const p = cols.length;
  if (n < p)
    refuse("no-data", `${p} coefficients need at least ${p} observations, there are ${n}`);
  const XtX = cols.map((a) => cols.map((b) => dot(a, b)));
  const inv = invert(XtX);
  if (inv.inverse === undefined) {
    const j = dependentColumn(cols);
    refuse("collinear", `${allNames[j]} is a linear combination of ${j === 0 ? "nothing (it is all zero)" : allNames.slice(0, j).join(", ")}, so the coefficients are not determined`);
  }
  const A = inv.inverse;
  const Xty = cols.map((c) => dot(c, ys));
  const coefficients = A.map((row) => dot(row, Xty));
  const rows = ys.map((_, i) => cols.map((c) => c[i]));
  const fitted = rows.map((r) => dot(r, coefficients));
  const residuals = ys.map((v, i) => v.subtract(fitted[i]));
  const sse = residuals.reduce((s, e) => s.add(e.multiply(e)), ZERO);
  const ybar = ys.reduce((s, v) => s.add(v), ZERO).divide(Q(n));
  const sst = intercept ? ys.reduce((s, v) => s.add(v.subtract(ybar).multiply(v.subtract(ybar))), ZERO) : ys.reduce((s, v) => s.add(v.multiply(v)), ZERO);
  const ssr = sst.subtract(sse);
  const df = n - p;
  const variance = df > 0 ? sse.divide(Q(df)) : null;
  const leverage = rows.map((r) => dot(r, A.map((row) => dot(row, r))));
  const rSquared = sst.numerator === 0n ? ONE : ONE.subtract(sse.divide(sst));
  const denomDf = intercept ? n - 1 : n;
  const adjustedRSquared = df > 0 && sst.numerator !== 0n ? ONE.subtract(sse.divide(Q(df)).divide(sst.divide(Q(denomDf)))) : null;
  const cooksDistance = rows.map((_, i) => {
    if (!variance || variance.numerator === 0n)
      return null;
    const one = ONE.subtract(leverage[i]);
    if (one.numerator === 0n)
      return null;
    const e = residuals[i];
    return e.multiply(e).multiply(leverage[i]).divide(Q(p).multiply(variance).multiply(one).multiply(one));
  });
  return new LinearModel({
    n,
    p,
    df,
    intercept,
    names: allNames,
    predictorNames: predictorNames ?? pr.names,
    expand: expand ?? ((v) => v),
    coefficients,
    fitted,
    residuals,
    sse,
    ssr,
    sst,
    rSquared,
    adjustedRSquared,
    variance,
    covariance: variance ? A.map((row) => row.map((v) => v.multiply(variance))) : null,
    inverse: A,
    leverage,
    cooksDistance,
    y: ys,
    columns: cols
  });
}
function polyFit(x, y, degree, options = {}) {
  const d = whole(degree, "the degree", { min: 1 });
  const xs = exactValues(x, "x");
  const powers = (v) => Array.from({ length: d }, (_, k) => v.pow(k + 1));
  const names = Array.from({ length: d }, (_, k) => k === 0 ? "x" : `x^${k + 1}`);
  return linearModel(xs.map(powers), y, { ...options, names, expand: (vals) => powers(vals[0]), predictorNames: ["x"] });
}
function dummies(labels, { reference, name = "" } = {}) {
  const ls = Array.from(labels, String);
  if (!ls.length)
    refuse("no-data", "no labels");
  const levels = [...new Set(ls)];
  const ref = reference === undefined ? levels[0] : String(reference);
  if (!levels.includes(ref))
    refuse("bad-argument", `the reference level ${ref} does not occur`);
  const out = {};
  for (const l of levels)
    if (l !== ref)
      out[`${name}${name ? "=" : ""}${l}`] = ls.map((v) => v === l ? 1 : 0);
  return out;
}
function compareModels(small, big, { bits = 64 } = {}) {
  if (!(small instanceof LinearModel) || !(big instanceof LinearModel))
    refuse("bad-argument", "compareModels needs two linear models");
  if (small.n !== big.n || small.y.some((v, i) => !v.equals(big.y[i])))
    refuse("bad-argument", "the models must be fitted to the same y");
  if (small.p >= big.p)
    refuse("bad-argument", "the first model must have fewer coefficients than the second");
  for (const [j, col] of small.columns.entries()) {
    const fit = big.inverse.map((row) => dot(row, big.columns.map((c) => dot(c, col))));
    if (col.some((v, i) => !v.equals(dot(big.columns.map((c) => c[i]), fit))))
      refuse("not-nested", `the column ${small.names[j]} of the smaller model is not in the span of the larger model's columns`);
  }
  if (big.df < 1)
    refuse("no-data", "the larger model has no residual degrees of freedom");
  const k = big.p - small.p;
  const drop = small.sse.subtract(big.sse);
  if (big.sse.numerator === 0n)
    return new TestResult2({ test: "F test of nested models", kind: "exact", statistic: null, df: [k, big.df], alternative: "greater", pValue: drop.numerator === 0n ? ONE : ZERO, reason: "the larger model fits perfectly" });
  const F = drop.divide(Q(k)).divide(big.variance);
  const pValue = fDist2(k, big.df).sf(F, { bits });
  return new TestResult2({ test: "F test of nested models", kind: kindOf2(pValue), statistic: F, df: [k, big.df], alternative: "greater", pValue, sseDrop: drop });
}
function anova(groups, { bits = 64 } = {}) {
  const named = groups !== null && typeof groups === "object" && !Array.isArray(groups);
  const labels = named ? Object.keys(groups) : Array.from(groups ?? [], (_, i) => `group ${i + 1}`);
  const gs = (named ? Object.values(groups) : Array.from(groups ?? [])).map((g, i) => exactValues(g, labels[i]));
  const k = gs.length;
  if (k < 2)
    refuse("bad-argument", "analysis of variance needs at least two groups");
  const N = gs.reduce((s, g) => s + g.length, 0);
  if (N <= k)
    refuse("no-data", "there must be more observations than groups");
  const means = gs.map((g) => g.reduce((s, v) => s.add(v), ZERO).divide(Q(g.length)));
  const grand = gs.flat().reduce((s, v) => s.add(v), ZERO).divide(Q(N));
  const ssb = gs.reduce((s, g, i) => s.add(Q(g.length).multiply(means[i].subtract(grand).pow(2))), ZERO);
  const ssw = gs.reduce((s, g, i) => s.add(g.reduce((t, v) => t.add(v.subtract(means[i]).pow(2)), ZERO)), ZERO);
  const sst = ssb.add(ssw);
  const [df1, df2] = [k - 1, N - k];
  const table = [
    { source: "between groups", df: df1, ss: ssb, ms: ssb.divide(Q(df1)) },
    { source: "within groups", df: df2, ss: ssw, ms: ssw.divide(Q(df2)) },
    { source: "total", df: N - 1, ss: sst, ms: null }
  ];
  const extra = { table, means: Object.fromEntries(labels.map((l, i) => [l, means[i]])), grandMean: grand, etaSquared: sst.numerator === 0n ? null : ssb.divide(sst) };
  if (ssw.numerator === 0n) {
    return new TestResult2({ test: "one-way analysis of variance", kind: "exact", statistic: null, df: [df1, df2], alternative: "greater", pValue: ssb.numerator === 0n ? ONE : ZERO, reason: "there is no variation within the groups", ...extra });
  }
  const F = table[0].ms.divide(table[1].ms);
  const pValue = fDist2(df1, df2).sf(F, { bits });
  return new TestResult2({ test: "one-way analysis of variance", kind: kindOf2(pValue), statistic: F, df: [df1, df2], alternative: "greater", pValue, ...extra });
}

// ../shelf/stats/src/rank.js
var ALTERNATIVES2 = new Set(["two-sided", "less", "greater"]);
var alternativeOf2 = (a) => {
  if (!ALTERNATIVES2.has(a))
    refuse("bad-argument", `the alternative must be "two-sided", "less" or "greater", got "${a}"`);
  return a;
};
var exactData = (data, what) => {
  const xs = values(data, what);
  if (xs.some((v) => !isQ(v)))
    refuse("needs-exact", `a rank test needs exact data, not intervals (${what})`);
  return xs;
};
var sign3 = (q) => q.numerator > 0n ? 1 : q.numerator < 0n ? -1 : 0;
var clamp013 = (q) => q.numerator < 0n ? ZERO : q.compareTo(ONE) > 0 ? ONE : q;
var METHODS = new Set(["auto", "exact", "normal"]);
var methodOf = (m) => {
  if (!METHODS.has(m))
    refuse("bad-argument", `the method must be "auto", "exact" or "normal", got "${m}"`);
  return m;
};
function ranks(data) {
  const xs = exactData(data, "the data");
  const order = xs.map((v, i) => i).sort((a, b) => xs[a].compareTo(xs[b]));
  const r = new Array(xs.length);
  const ties = [];
  for (let i = 0;i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && xs[order[j + 1]].equals(xs[order[i]]))
      j++;
    const mid = Q(i + j + 2, 2);
    for (let k = i;k <= j; k++)
      r[order[k]] = mid;
    ties.push(j - i + 1);
    i = j + 1;
  }
  return { ranks: r, ties };
}
var tieTerm = (ties) => ties.reduce((s, t) => s + BigInt(t) ** 3n - BigInt(t), 0n);
function tailFromCounts(counts, total, s2, alt) {
  let mean2 = ZERO;
  for (const [v, c] of counts)
    mean2 = mean2.add(new Rational(v * c));
  mean2 = mean2.divide(new Rational(total));
  const far = (v) => new Rational(v).subtract(mean2).abs();
  const d = far(s2);
  let hit = 0n;
  for (const [v, c] of counts) {
    if (alt === "greater" ? v >= s2 : alt === "less" ? v <= s2 : far(v).compareTo(d) >= 0)
      hit += c;
  }
  return new Rational(hit, total);
}
function normalP(S, mean, variance, alt, { correct = true, step = ONE, bits = 64 } = {}) {
  let d = S.subtract(mean);
  const s = sign3(d);
  if (correct && s !== 0) {
    const c = step.divide(TWO);
    d = d.abs().compareTo(c) <= 0 ? ZERO : s > 0 ? d.subtract(c) : d.add(c);
  }
  if (variance.numerator === 0n)
    refuse("no-variation", "every value is tied, so the ranks carry no information");
  const z2 = d.multiply(d).divide(variance);
  const two = chiSquare2(1).sf(z2, { bits });
  let pValue;
  if (alt === "two-sided")
    pValue = two;
  else {
    const towards = alt === "greater" ? s > 0 : s < 0;
    const half = isQ(two) ? two.divide(TWO) : interval2(two.low.divide(TWO), two.high.divide(TWO));
    pValue = s === 0 ? HALF : towards ? half : isQ(half) ? ONE.subtract(half) : interval2(ONE.subtract(half.high), ONE.subtract(half.low));
  }
  return { z2, pValue };
}
function signTest(x, y, { mu = 0, alternative = "two-sided" } = {}) {
  if (y !== undefined && !Array.isArray(y) && typeof y === "object")
    return signTest(x, undefined, y);
  const d = differences(x, y, mu);
  const nz = d.filter((v) => v.numerator !== 0n);
  if (!nz.length)
    refuse("no-data", "every difference is zero");
  const plus = nz.filter((v) => v.numerator > 0n).length;
  const b = binomialTest2(plus, nz.length, HALF, { alternative: alternativeOf2(alternative) });
  return new TestResult2({
    test: y === undefined ? "sign test" : "paired sign test",
    kind: "exact",
    method: "exact",
    statistic: plus,
    n: nz.length,
    zeros: d.length - nz.length,
    alternative: b.alternative,
    pValue: b.pValue,
    null: Q(toQ2(mu, "mu").numerator, toQ2(mu, "mu").denominator)
  });
}
function differences(x, y, mu) {
  const m = toQ2(mu, "mu");
  const xs = exactData(x, "x");
  if (y === undefined)
    return xs.map((v) => v.subtract(m));
  const ys = exactData(y, "y");
  if (ys.length !== xs.length)
    refuse("bad-argument", "paired data need lists of the same length");
  return xs.map((v, i) => v.subtract(ys[i]).subtract(m));
}
function wilcoxonTest(x, y, options = {}) {
  if (y !== undefined && !Array.isArray(y) && typeof y === "object" && !(Symbol.iterator in y))
    return wilcoxonTest(x, undefined, y);
  const { mu = 0, alternative = "two-sided", method = "auto", correct = true, bits = 64 } = options;
  const alt = alternativeOf2(alternative);
  const how = methodOf(method);
  const d = differences(x, y, mu).filter((v) => v.numerator !== 0n);
  const n = d.length;
  if (!n)
    refuse("no-data", "every difference is zero");
  const { ranks: r, ties } = ranks(d.map((v) => v.abs()));
  let W = ZERO;
  d.forEach((v, i) => {
    if (v.numerator > 0n)
      W = W.add(r[i]);
  });
  const mean = Q(n * (n + 1), 4);
  const variance = Q(BigInt(n) * BigInt(n + 1) * BigInt(2 * n + 1), 24n).subtract(new Rational(tieTerm(ties), 48n));
  const walsh = [];
  for (let i = 0;i < n; i++)
    for (let j = i;j < n; j++)
      walsh.push(d[i].add(d[j]).divide(TWO));
  const estimate = medianOf(walsh).add(toQ2(mu, "mu"));
  const base = { test: y === undefined ? "Wilcoxon signed-rank test" : "Wilcoxon signed-rank test (paired)", statistic: W, n, alternative: alt, mean, variance, estimate };
  if (how === "exact" || how === "auto" && n <= 60) {
    let counts = new Map([[0n, 1n]]);
    for (const rk of r) {
      const w = rk.numerator * (2n / rk.denominator);
      const next = new Map(counts);
      for (const [s, c] of counts)
        next.set(s + w, (next.get(s + w) ?? 0n) + c);
      counts = next;
    }
    const pValue = tailFromCounts(counts, 1n << BigInt(n), W.numerator * (2n / W.denominator), alt);
    return new TestResult2({ ...base, kind: "exact", method: "exact", pValue });
  }
  const { z2, pValue } = normalP(W, mean, variance, alt, { correct, bits });
  return new TestResult2({ ...base, kind: "certified", method: "normal", z2, pValue });
}
var medianOf = (list) => {
  const s = [...list].sort((a, b) => a.compareTo(b));
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : s[m - 1].add(s[m]).divide(TWO);
};
function mannWhitneyTest(x, y, { alternative = "two-sided", method = "auto", correct = true, bits = 64 } = {}) {
  const alt = alternativeOf2(alternative);
  const how = methodOf(method);
  const xs = exactData(x, "x");
  const ys = exactData(y, "y");
  const m = xs.length;
  const n = ys.length;
  const N = m + n;
  const { ranks: r, ties } = ranks([...xs, ...ys]);
  const R1 = r.slice(0, m).reduce((s, v) => s.add(v), ZERO);
  const U = R1.subtract(Q(m * (m + 1), 2));
  const mean = Q(m * n, 2);
  const variance = Q(m * n, 12).multiply(Q(N + 1).subtract(new Rational(tieTerm(ties), BigInt(N) * BigInt(N - 1) || 1n)));
  const diffs = [];
  for (const a of xs)
    for (const b of ys)
      diffs.push(a.subtract(b));
  const base = { test: "Mann–Whitney test", statistic: U, rankSum: R1, m, n, alternative: alt, mean, variance, estimate: medianOf(diffs) };
  if (how === "exact" || how === "auto" && m <= 50 && n <= 50 && N <= 80) {
    let counts = Array.from({ length: m + 1 }, () => new Map);
    counts[0].set(0n, 1n);
    for (const rk of r) {
      const w = rk.numerator * (2n / rk.denominator);
      for (let k = m;k >= 1; k--) {
        const from = counts[k - 1];
        if (!from.size)
          continue;
        const to = counts[k];
        for (const [s, c] of from)
          to.set(s + w, (to.get(s + w) ?? 0n) + c);
      }
    }
    const shift = BigInt(m * (m + 1));
    const uCounts = new Map([...counts[m]].map(([s, c]) => [s - shift, c]));
    const pValue = tailFromCounts(uCounts, binomial3(N, m), U.numerator * (2n / U.denominator), alt);
    return new TestResult2({ ...base, kind: "exact", method: "exact", pValue });
  }
  const { z2, pValue } = normalP(U, mean, variance, alt, { correct, bits });
  return new TestResult2({ ...base, kind: "certified", method: "normal", z2, pValue });
}
function kruskalWallisTest(groups, { bits = 64 } = {}) {
  if (!Array.isArray(groups) || groups.length < 2)
    refuse("bad-argument", "kruskalWallisTest needs a list of two or more groups");
  const gs = groups.map((g, i) => exactData(g, `group ${i + 1}`));
  const all = gs.flat();
  const N = all.length;
  const { ranks: r, ties } = ranks(all);
  let at = 0;
  let S = ZERO;
  const meanRanks = gs.map((g) => {
    const R = r.slice(at, at + g.length).reduce((s, v) => s.add(v), ZERO);
    at += g.length;
    S = S.add(R.multiply(R).divide(Q(g.length)));
    return R.divide(Q(g.length));
  });
  let H = Q(12).divide(Q(N * (N + 1))).multiply(S).subtract(Q(3 * (N + 1)));
  const C = ONE.subtract(new Rational(tieTerm(ties), BigInt(N) ** 3n - BigInt(N)));
  if (C.numerator === 0n)
    refuse("no-variation", "every value is tied");
  H = H.divide(C);
  const df = gs.length - 1;
  return new TestResult2({
    test: "Kruskal–Wallis test",
    kind: "certified",
    method: "chi-square",
    statistic: H,
    df,
    meanRanks,
    alternative: "two-sided",
    pValue: chiSquare2(df).sf(H, { bits })
  });
}
function spearmanTest(x, y, { alternative = "two-sided", method = "auto", bits = 64 } = {}) {
  const alt = alternativeOf2(alternative);
  const how = methodOf(method);
  const xs = exactData(x, "x");
  const ys = exactData(y, "y");
  if (xs.length !== ys.length)
    refuse("bad-argument", "x and y need the same length");
  const n = xs.length;
  if (n < 3)
    refuse("no-data", "a rank correlation needs at least three pairs");
  const rx = ranks(xs).ranks;
  const ry = ranks(ys).ranks;
  const c = (Rn) => {
    const m = Rn.reduce((s, v) => s.add(v), ZERO).divide(Q(n));
    return Rn.map((v) => v.subtract(m));
  };
  const cx = c(rx);
  const cy = c(ry);
  const dot = (a, b) => a.reduce((s, v, i) => s.add(v.multiply(b[i])), ZERO);
  const sxx = dot(cx, cx);
  const syy = dot(cy, cy);
  if (sxx.numerator === 0n || syy.numerator === 0n)
    refuse("no-variation", "one of the variables is constant");
  const sxy = dot(cx, cy);
  const rho2 = sxy.multiply(sxy).divide(sxx.multiply(syy));
  const s = sign3(sxy);
  const tiesFree = sxx.equals(syy) && sxx.equals(Q(BigInt(n) * BigInt(n * n - 1), 12n));
  let rho;
  if (sxx.equals(syy))
    rho = sxy.divide(sxx);
  else {
    const root = sqrtQ(rho2, bits);
    rho = s < 0 ? interval2(root.high.negate(), root.low.negate()) : root;
  }
  const base = { test: "Spearman's rank correlation test", statistic: rho, rho2, n, alternative: alt };
  if (how === "exact" || how === "auto" && n <= 9) {
    if (n > 10)
      refuse("too-large", 'the exact Spearman test counts n! orderings; use method "normal" for n above 10');
    const perms = permutationsOf(n);
    let hit = 0n;
    let total = 0n;
    for (const p of perms) {
      const v = dot(cx, p.map((i) => cy[i]));
      total++;
      const ok = alt === "greater" ? v.compareTo(sxy) >= 0 : alt === "less" ? v.compareTo(sxy) <= 0 : v.abs().compareTo(sxy.abs()) >= 0;
      if (ok)
        hit++;
    }
    return new TestResult2({ ...base, kind: "exact", method: "exact", pValue: new Rational(hit, total), tiesFree });
  }
  if (rho2.equals(ONE))
    return new TestResult2({ ...base, kind: "exact", method: "normal", pValue: alt === "two-sided" || alt === "greater" === s > 0 ? ZERO : ONE });
  const t2 = rho2.multiply(Q(n - 2)).divide(ONE.subtract(rho2));
  const two = fDist2(1, n - 2).sf(t2, { bits });
  return new TestResult2({ ...base, kind: "certified", method: "t", t2, pValue: oneSide(two, s, alt) });
}
var oneSide = (two, s, alt) => {
  if (alt === "two-sided")
    return two;
  if (s === 0)
    return HALF;
  const towards = alt === "greater" ? s > 0 : s < 0;
  const half = isQ(two) ? two.divide(TWO) : interval2(two.low.divide(TWO), two.high.divide(TWO));
  return towards ? half : isQ(half) ? ONE.subtract(half) : interval2(ONE.subtract(half.high), ONE.subtract(half.low));
};
function* permutationsOf(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  const c = new Array(n).fill(0);
  yield a.slice();
  for (let i = 0;i < n; ) {
    if (c[i] < i) {
      const j = i % 2 ? c[i] : 0;
      [a[j], a[i]] = [a[i], a[j]];
      yield a.slice();
      c[i]++;
      i = 0;
    } else
      c[i++] = 0;
  }
}
function sqrtQ(q, bits) {
  const scale = 1n << BigInt(bits);
  const target = q.numerator * scale * scale / q.denominator;
  let r = sqrtBig(target);
  return interval2(new Rational(r, scale), new Rational(r + 1n, scale));
}
function sqrtBig(n) {
  if (n < 2n)
    return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  for (;; ) {
    const y = x + n / x >> 1n;
    if (y >= x && x * x <= n && (x + 1n) * (x + 1n) > n)
      return x;
    x = y;
  }
}
function kendallTest(x, y, { alternative = "two-sided", method = "auto", bits = 64 } = {}) {
  const alt = alternativeOf2(alternative);
  const how = methodOf(method);
  const xs = exactData(x, "x");
  const ys = exactData(y, "y");
  if (xs.length !== ys.length)
    refuse("bad-argument", "x and y need the same length");
  const n = xs.length;
  if (n < 3)
    refuse("no-data", "a rank correlation needs at least three pairs");
  let S = 0;
  for (let i = 0;i < n; i++)
    for (let j = i + 1;j < n; j++)
      S += xs[i].compareTo(xs[j]) * ys[i].compareTo(ys[j]);
  const tx = ranks(xs).ties;
  const ty = ranks(ys).ties;
  const n0 = n * (n - 1) / 2;
  const pairs = (t) => t.reduce((s, k) => s + k * (k - 1) / 2, 0);
  const n1 = pairs(tx);
  const n2 = pairs(ty);
  const denom2 = Q((n0 - n1) * (n0 - n2));
  if (denom2.numerator === 0n)
    refuse("no-variation", "one of the variables is constant");
  const noTies = n1 === 0 && n2 === 0;
  const tau = noTies ? Q(S, n0) : (() => {
    const r = sqrtQ(Q(S * S).divide(denom2), bits);
    return S < 0 ? interval2(r.high.negate(), r.low.negate()) : r;
  })();
  const base = { test: "Kendall's rank correlation test", statistic: tau, S, n, alternative: alt };
  if (noTies && (how === "exact" || how === "auto" && n <= 60)) {
    let c = [1n];
    for (let m = 2;m <= n; m++) {
      const next = new Array(c.length + m - 1).fill(0n);
      for (let k = 0;k < c.length; k++)
        if (c[k])
          for (let j = 0;j < m; j++)
            next[k + j] += c[k];
      c = next;
    }
    const counts = new Map(c.map((cnt, inv) => [BigInt(2 * (n0 - 2 * inv)), cnt]));
    return new TestResult2({ ...base, kind: "exact", method: "exact", pValue: tailFromCounts(counts, factorial2(n), BigInt(2 * S), alt) });
  }
  const v = (t, f) => t.reduce((s, k) => s + f(k), 0);
  const big = (k) => k * (k - 1) * (2 * k + 5);
  let variance = Q(big(n) - v(tx, big) - v(ty, big), 18);
  variance = variance.add(Q(v(tx, (k) => k * (k - 1) * (k - 2)) * v(ty, (k) => k * (k - 1) * (k - 2)), 9 * n * (n - 1) * (n - 2)));
  variance = variance.add(Q(v(tx, (k) => k * (k - 1)) * v(ty, (k) => k * (k - 1)), 2 * n * (n - 1)));
  const { z2, pValue } = normalP(Q(S), ZERO, variance, alt, { correct: false, bits });
  return new TestResult2({ ...base, kind: "certified", method: "normal", z2, variance, pValue });
}
function kolmogorovCdf(n, d) {
  const N = whole(n, "n", { min: 1 });
  const D = toQ2(d, "d");
  if (D.numerator <= 0n)
    return ZERO;
  if (D.compareTo(ONE) >= 0)
    return ONE;
  const nd = D.multiply(Q(N));
  const K = Math.max(1, Number(nd.denominator === 1n ? nd.numerator : BigInt(nd.floor()) + 1n));
  const h = Q(K).subtract(nd);
  const m = 2 * K - 1;
  const fact = [ONE];
  for (let i = 1;i <= m + 1; i++)
    fact.push(fact[i - 1].multiply(Q(i)));
  const H = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => i - j + 1 >= 0 ? ONE : ZERO));
  for (let i = 0;i < m; i++) {
    H[i][0] = H[i][0].subtract(h.pow(BigInt(i + 1)));
    H[m - 1][i] = H[m - 1][i].subtract(h.pow(BigInt(m - i)));
  }
  const t = TWO.multiply(h).subtract(ONE);
  if (t.numerator > 0n)
    H[m - 1][0] = H[m - 1][0].add(t.pow(BigInt(m)));
  for (let i = 0;i < m; i++)
    for (let j = 0;j < m; j++)
      if (i - j + 1 > 0)
        H[i][j] = H[i][j].divide(fact[i - j + 1]);
  const mul = (A, B) => A.map((row) => B[0].map((_, j) => {
    let s = ZERO;
    for (let t2 = 0;t2 < m; t2++)
      if (row[t2].numerator !== 0n && B[t2][j].numerator !== 0n)
        s = s.add(row[t2].multiply(B[t2][j]));
    return s;
  }));
  let R = null;
  let P = H;
  let e = N;
  while (e > 0) {
    if (e & 1)
      R = R ? mul(R, P) : P;
    e >>= 1;
    if (e)
      P = mul(P, P);
  }
  const v = R[K - 1][K - 1].multiply(new Rational(factorial2(N), BigInt(N) ** BigInt(N)));
  return clamp013(v);
}
function smirnovTail(n, d) {
  const N = whole(n, "n", { min: 1 });
  const D = toQ2(d, "d");
  if (D.numerator <= 0n)
    return ONE;
  if (D.compareTo(ONE) >= 0)
    return D.equals(ONE) ? ONE.divide(Q(N).pow(BigInt(N))) : ZERO;
  const J = Number(ONE.subtract(D).multiply(Q(N)).floor());
  let s = ZERO;
  for (let j = 0;j <= J; j++) {
    const a = ONE.subtract(D).subtract(Q(j, N));
    const b = D.add(Q(j, N));
    s = s.add(new Rational(binomial3(N, j)).multiply(a.pow(BigInt(N - j))).multiply(j === 0 ? ONE.divide(b) : b.pow(BigInt(j - 1))));
  }
  return clamp013(D.multiply(s));
}
function kolmogorovTail(n, d) {
  const N = whole(n, "n", { min: 1 });
  const D = toQ2(d, "d");
  const p = smirnovTail(N, D);
  const hi = TWO.multiply(p);
  if (hi.compareTo(Q(1, 1000)) > 0)
    return ONE.subtract(kolmogorovCdf(N, D));
  return p.numerator === 0n ? ZERO : interval2(p, hi);
}
function ksTest(x, other, { alternative = "two-sided", exactUpTo = 100, resamples = 2000, seed = 1, bits = 96 } = {}) {
  const alt = alternativeOf2(alternative);
  const xs = exactData(x, "x").sort((a, b) => a.compareTo(b));
  const n = xs.length;
  if (Array.isArray(other) || other && typeof other[Symbol.iterator] === "function" && !(other instanceof Continuous2))
    return ksTwo(xs, exactData(other, "y").sort((a, b) => a.compareTo(b)), alt);
  if (alt !== "two-sided")
    refuse("bad-argument", "the one-sample test here is two-sided");
  const F = other instanceof Continuous2 ? (v) => other.cdf(v, { bits }) : typeof other === "function" ? (v) => toQ2(other(v), "F(x)") : refuse("bad-argument", "ksTest needs a second sample, a Continuous distribution, or a cdf function");
  let dLo = ZERO;
  let dHi = ZERO;
  xs.forEach((v, i) => {
    const f = F(v);
    const up = Q(i + 1, n);
    const down = Q(i, n);
    const a = [up.subtract(highOf(f)), up.subtract(lowOf(f))];
    const b = [lowOf(f).subtract(down), highOf(f).subtract(down)];
    for (const [lo, hi] of [a, b]) {
      if (lo.compareTo(dLo) > 0)
        dLo = lo;
      if (hi.compareTo(dHi) > 0)
        dHi = hi;
    }
  });
  const D = dLo.equals(dHi) ? dLo : interval2(dLo, dHi);
  const base = { test: "Kolmogorov–Smirnov test", statistic: D, n, alternative: alt, against: other instanceof Continuous2 ? String(other.name ?? "the distribution") : "F" };
  if (n <= exactUpTo) {
    const pAt = (d) => kolmogorovTail(n, d);
    if (isQ(D)) {
      const p = pAt(D);
      return new TestResult2({ ...base, kind: isQ(p) ? "exact" : "certified", method: isQ(p) ? "exact" : "one-sided bound", pValue: p });
    }
    const S = BigInt(n) << 20n;
    const down = (q) => new Rational(q.numerator * S / q.denominator, S);
    const up = (q) => new Rational(-(-q.numerator * S / q.denominator) + (q.numerator * S % q.denominator === 0n ? 0n : q.numerator > 0n ? 1n : 0n), S);
    const lo = lowOf(pAt(up(dHi)));
    const hi = highOf(pAt(down(dLo)));
    return new TestResult2({ ...base, kind: "certified", method: "exact", pValue: lo.equals(hi) ? lo : interval2(lo, hi) });
  }
  const B = whole(resamples, "resamples", { min: 1 });
  const g = rng2(seed).fork("Kolmogorov–Smirnov");
  const dNum = toNumber2(dLo);
  let hits = 0;
  for (let r = 0;r < B; r++) {
    const u = Array.from({ length: n }, () => u01(g)).sort((a, b) => a - b);
    let dd = 0;
    u.forEach((v, i) => dd = Math.max(dd, (i + 1) / n - v, v - i / n));
    if (dd >= dNum)
      hits++;
  }
  const ci = proportionInterval2(hits, B, { level: "0.99" });
  return new TestResult2({ ...base, kind: "simulated", method: "simulated", seed, resamples: B, hits, pValue: Q(hits + 1, B + 1), pValueInterval: { low: ci.low, high: ci.high, level: ci.level } });
}
function ksTwo(xs, ys, alt) {
  const m = xs.length;
  const n = ys.length;
  const pooled = [...xs.map((v) => [v, 0]), ...ys.map((v) => [v, 1])].sort((a, b) => a[0].compareTo(b[0]));
  const gap = (i, j) => Q(i, m).subtract(Q(j, n));
  let i = 0;
  let j = 0;
  let Dp = ZERO;
  let Dm = ZERO;
  const checkpoints = new Set;
  for (let k = 0;k < pooled.length; k++) {
    if (pooled[k][1] === 0)
      i++;
    else
      j++;
    if (k + 1 === pooled.length || !pooled[k + 1][0].equals(pooled[k][0])) {
      checkpoints.add(k + 1);
      const g = gap(i, j);
      if (g.negate().compareTo(Dp) > 0)
        Dp = g.negate();
      if (g.compareTo(Dm) > 0)
        Dm = g;
    }
  }
  const D = alt === "greater" ? Dp : alt === "less" ? Dm : Dp.compareTo(Dm) >= 0 ? Dp : Dm;
  const inside = (a, b) => {
    const g = gap(a, b);
    const v = alt === "greater" ? g.negate() : alt === "less" ? g : g.abs();
    return v.compareTo(D) < 0;
  };
  let row = new Array(n + 1).fill(0n);
  for (let a = 0;a <= m; a++) {
    const next = new Array(n + 1).fill(0n);
    for (let b = 0;b <= n; b++) {
      let c = a === 0 && b === 0 ? 1n : (a > 0 ? row[b] : 0n) + (b > 0 ? next[b - 1] : 0n);
      if (c && a + b > 0 && checkpoints.has(a + b) && !inside(a, b))
        c = 0n;
      next[b] = c;
    }
    row = next;
  }
  const total = binomial3(m + n, m);
  return new TestResult2({
    test: "two-sample Kolmogorov–Smirnov test",
    kind: "exact",
    method: "exact",
    statistic: D,
    m,
    n,
    alternative: alt,
    pValue: ONE.subtract(new Rational(row[n], total))
  });
}
var STATS = {
  mean: (xs) => xs.reduce((s, v) => s.add(v), ZERO).divide(Q(xs.length)),
  median: medianOf,
  variance(xs) {
    const m = STATS.mean(xs);
    return xs.length < 2 ? ZERO : xs.reduce((s, v) => s.add(v.subtract(m).multiply(v.subtract(m))), ZERO).divide(Q(xs.length - 1));
  }
};
function bootstrap(data, statistic = "mean", { resamples = 2000, seed = 1, level = "0.95", method = "percentile", exactUpTo = 20000, bits = 64 } = {}) {
  const xs = exactData(data, "the data");
  const stat = typeof statistic === "function" ? (l) => toQ2(statistic(l), "the statistic") : STATS[statistic];
  if (!stat)
    refuse("bad-argument", `unknown statistic "${statistic}"; use "mean", "median", "variance" or a function`);
  if (method !== "percentile" && method !== "basic")
    refuse("bad-argument", `the method must be "percentile" or "basic"`);
  const conf = probability(level, "the level");
  const alpha = ONE.subtract(conf).divide(TWO);
  const n = xs.length;
  const estimate = stat(xs);
  const distinct = binomial3(2 * n - 1, n);
  const toInterval = (lo, hi) => method === "basic" ? { low: TWO.multiply(estimate).subtract(hi), high: TWO.multiply(estimate).subtract(lo) } : { low: lo, high: hi };
  if (distinct <= BigInt(exactUpTo)) {
    const dist = [];
    const counts = new Array(n).fill(0);
    const denom = BigInt(n) ** BigInt(n);
    const nf = factorial2(n);
    const go = (i, left) => {
      if (i === n - 1) {
        counts[i] = left;
        const sample = [];
        let w = nf;
        counts.forEach((c, k) => {
          for (let t = 0;t < c; t++)
            sample.push(xs[k]);
          w /= factorial2(c);
        });
        dist.push([stat(sample), new Rational(w, denom)]);
        return;
      }
      for (let c = left;c >= 0; c--) {
        counts[i] = c;
        go(i + 1, left - c);
      }
    };
    go(0, n);
    dist.sort((a, b) => a[0].compareTo(b[0]));
    for (let i = dist.length - 1;i > 0; i--) {
      if (dist[i][0].equals(dist[i - 1][0])) {
        dist[i - 1][1] = dist[i - 1][1].add(dist[i][1]);
        dist.splice(i, 1);
      }
    }
    let mean = ZERO;
    for (const [v, p] of dist)
      mean = mean.add(v.multiply(p));
    let variance = ZERO;
    for (const [v, p] of dist)
      variance = variance.add(v.subtract(mean).multiply(v.subtract(mean)).multiply(p));
    const quantileAt = (q) => {
      let s = ZERO;
      for (const [v, p] of dist) {
        s = s.add(p);
        if (s.compareTo(q) >= 0)
          return v;
      }
      return dist[dist.length - 1][0];
    };
    const lo = quantileAt(alpha);
    const hi = quantileAt(ONE.subtract(alpha));
    return new Bootstrap({
      kind: "exact",
      method,
      statistic: typeof statistic === "string" ? statistic : "custom",
      n,
      estimate,
      mean,
      bias: mean.subtract(estimate),
      variance,
      se: sqrtQ(variance, bits),
      interval: { ...toInterval(lo, hi), level: conf },
      distinct,
      distribution: dist.map(([value, probability]) => ({ value, probability }))
    });
  }
  const B = whole(resamples, "resamples", { min: 2 });
  const g = rng2(seed).fork("bootstrap");
  const reps = new Array(B);
  for (let r = 0;r < B; r++) {
    const sample = new Array(n);
    for (let i = 0;i < n; i++)
      sample[i] = xs[g.int(n)];
    reps[r] = stat(sample);
  }
  reps.sort((a, b) => a.compareTo(b));
  const nums = reps.map((v) => v.toNumber());
  const meanN = nums.reduce((a, b) => a + b, 0) / B;
  const sdN = Math.sqrt(nums.reduce((s, v) => s + (v - meanN) ** 2, 0) / (B - 1));
  const at = (q) => reps[Math.min(B - 1, Math.max(0, Math.ceil(q.multiply(Q(B)).toNumber()) - 1))];
  const lo = at(alpha);
  const hi = at(ONE.subtract(alpha));
  return new Bootstrap({
    kind: "simulated",
    method,
    statistic: typeof statistic === "string" ? statistic : "custom",
    n,
    estimate,
    seed,
    resamples: B,
    mean: meanN,
    bias: meanN - estimate.toNumber(),
    se: sdN,
    interval: { ...toInterval(lo, hi), level: conf },
    replicates: reps
  });
}

class Bootstrap {
  constructor(fields) {
    Object.assign(this, fields);
    Object.freeze(this);
  }
  toString() {
    const f = (v) => typeof v === "number" ? String(Number(v.toPrecision(5))) : show2(v, 5);
    const how = this.kind === "exact" ? `exact over ${this.distinct} distinct resamples` : `simulated: ${this.resamples} resamples, seed ${JSON.stringify(this.seed)}`;
    return `${this.statistic} ${show2(this.estimate, 6)}; bootstrap se ${f(this.se)}, bias ${f(this.bias)}; ${this.method} ${show2(this.interval.level, 3)} interval [${show2(this.interval.low, 5)}, ${show2(this.interval.high, 5)}] (${how})`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}

// ../shelf/stats/src/markov.js
var gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
function solve(A, b) {
  const n = A.length;
  if (n === 0)
    return [];
  const M = A.map((row, i) => [...row, ...Array.isArray(b[i]) ? b[i] : [b[i]]]);
  const w = M[0].length;
  for (let c = 0;c < n; c++) {
    let p = c;
    while (p < n && M[p][c].numerator === 0n)
      p++;
    if (p === n)
      return null;
    [M[c], M[p]] = [M[p], M[c]];
    const inv = ONE.divide(M[c][c]);
    for (let j = c;j < w; j++)
      M[c][j] = M[c][j].multiply(inv);
    for (let r = 0;r < n; r++) {
      if (r === c || M[r][c].numerator === 0n)
        continue;
      const f = M[r][c];
      for (let j = c;j < w; j++)
        M[r][j] = M[r][j].subtract(f.multiply(M[c][j]));
    }
  }
  return M.map((row) => w === n + 1 ? row[n] : row.slice(n));
}

class MarkovChain {
  constructor(P, states) {
    this.P = P;
    this.states = states;
    this.size = P.length;
    Object.freeze(this);
  }
  #at(s) {
    const i = this.states.findIndex((t) => t === s || String(t) === String(s));
    if (i < 0)
      refuse("bad-argument", `${s} is not a state of this chain`);
    return i;
  }
  #dist(d) {
    if (d === undefined)
      refuse("bad-argument", "a starting state or distribution is needed");
    if (Array.isArray(d)) {
      if (d.length !== this.size)
        refuse("bad-argument", `a distribution needs ${this.size} probabilities`);
      const v = d.map((p) => probability(p, "a probability"));
      if (!v.reduce((s, p) => s.add(p), ZERO).equals(ONE))
        refuse("bad-argument", "a distribution must add up to 1");
      return v;
    }
    if (typeof d === "object")
      return this.states.map((s) => probability(d[s] ?? 0, "a probability"));
    const v = new Array(this.size).fill(ZERO);
    v[this.#at(d)] = ONE;
    return v;
  }
  p(a, b) {
    return this.P[this.#at(a)][this.#at(b)];
  }
  power(n) {
    let e = whole(n, "n");
    let R = this.P.map((r, i) => r.map((_, j) => i === j ? ONE : ZERO));
    let B = this.P;
    const mul = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((s, a, t) => a.numerator === 0n ? s : s.add(a.multiply(Y[t][j])), ZERO)));
    while (e > 0) {
      if (e & 1)
        R = mul(R, B);
      e >>= 1;
      if (e)
        B = mul(B, B);
    }
    return R;
  }
  distribution(start, n = 1) {
    const v = this.#dist(start);
    const Pn = this.power(n);
    const out = {};
    this.states.forEach((s, j) => out[s] = v.reduce((acc, p, i) => acc.add(p.multiply(Pn[i][j])), ZERO));
    return out;
  }
  classes() {
    const n = this.size;
    const reach = this.P.map((row, i) => {
      const seen = new Set([i]);
      const q = [i];
      while (q.length) {
        const a = q.pop();
        this.P[a].forEach((p, b) => {
          if (p.numerator !== 0n && !seen.has(b)) {
            seen.add(b);
            q.push(b);
          }
        });
      }
      return seen;
    });
    const done = new Set;
    const out = [];
    for (let i = 0;i < n; i++) {
      if (done.has(i))
        continue;
      const cls = [...reach[i]].filter((j) => reach[j].has(i)).sort((a, b) => a - b);
      cls.forEach((j) => done.add(j));
      const inside = new Set(cls);
      const closed = cls.every((a) => this.P[a].every((p, b) => p.numerator === 0n || inside.has(b)));
      const level = new Map([[cls[0], 0]]);
      const q = [cls[0]];
      let g = 0;
      for (let h = 0;h < q.length; h++) {
        const a = q[h];
        this.P[a].forEach((p, b) => {
          if (p.numerator === 0n || !inside.has(b))
            return;
          if (!level.has(b)) {
            level.set(b, level.get(a) + 1);
            q.push(b);
          } else
            g = gcd(g, Math.abs(level.get(a) + 1 - level.get(b)));
        });
      }
      out.push(Object.freeze({ states: cls.map((j) => this.states[j]), closed, recurrent: closed, period: g || null }));
    }
    return out;
  }
  isIrreducible() {
    return this.classes().length === 1;
  }
  isErgodic() {
    const c = this.classes();
    return c.length === 1 && c[0].period === 1;
  }
  stationary() {
    const closed = this.classes().filter((c) => c.closed);
    const all = closed.map((c) => {
      const idx = c.states.map((s) => this.#at(s));
      const m = idx.length;
      const A = idx.map((_, r) => idx.map((_, k) => this.P[idx[k]][idx[r]].subtract(r === k ? ONE : ZERO)));
      A[m - 1] = idx.map(() => ONE);
      const b = idx.map((_, r) => r === m - 1 ? ONE : ZERO);
      const pi = solve(A, b);
      const out = {};
      this.states.forEach((s) => out[s] = ZERO);
      idx.forEach((j, r) => out[this.states[j]] = pi[r]);
      return out;
    });
    return Object.freeze({ unique: all.length === 1, distribution: all.length === 1 ? all[0] : null, all });
  }
  absorption() {
    const cls = this.classes();
    const closed = cls.filter((c) => c.closed);
    const transient = cls.filter((c) => !c.closed).flatMap((c) => c.states).map((s) => this.#at(s)).sort((a, b) => a - b);
    const t = transient.length;
    const name = (c) => c.states.length === 1 ? String(c.states[0]) : `{${c.states.join(", ")}}`;
    if (!t)
      return Object.freeze({ transient: [], targets: closed.map(name), probabilities: {}, steps: {}, fundamental: [] });
    const IQ = transient.map((a, r) => transient.map((b, k) => (r === k ? ONE : ZERO).subtract(this.P[a][b])));
    const R = transient.map((a) => closed.map((c) => c.states.map((s) => this.#at(s)).reduce((s, b) => s.add(this.P[a][b]), ZERO)));
    const I = transient.map((_, r) => transient.map((_, k) => r === k ? ONE : ZERO));
    const N = solve(IQ, I);
    const probabilities = {};
    const steps = {};
    transient.forEach((a, r) => {
      const row = {};
      closed.forEach((c, k) => row[name(c)] = N[r].reduce((s, v, j) => s.add(v.multiply(R[j][k])), ZERO));
      probabilities[this.states[a]] = row;
      steps[this.states[a]] = N[r].reduce((s, v) => s.add(v), ZERO);
    });
    return Object.freeze({ transient: transient.map((a) => this.states[a]), targets: closed.map(name), probabilities, steps, fundamental: N });
  }
  hitting(targets) {
    const T = new Set((Array.isArray(targets) ? targets : [targets]).map((s) => this.#at(s)));
    const n = this.size;
    const can = new Set(T);
    let grew = true;
    while (grew) {
      grew = false;
      for (let a = 0;a < n; a++)
        if (!can.has(a) && this.P[a].some((p, b) => p.numerator !== 0n && can.has(b))) {
          can.add(a);
          grew = true;
        }
    }
    const others = [...Array(n).keys()].filter((a) => !T.has(a) && can.has(a));
    const A = others.map((a, r) => others.map((b, k) => (r === k ? ONE : ZERO).subtract(this.P[a][b])));
    const prob = solve(A, others.map((a) => [...T].reduce((s, b) => s.add(this.P[a][b]), ZERO))) ?? [];
    const probability = {};
    const expected = {};
    this.states.forEach((s, a) => {
      probability[s] = T.has(a) ? ONE : can.has(a) ? prob[others.indexOf(a)] : ZERO;
    });
    const sure = others.filter((a) => probability[this.states[a]].equals(ONE));
    const B = sure.map((a, r) => sure.map((b, k) => (r === k ? ONE : ZERO).subtract(this.P[a][b])));
    const time = solve(B, sure.map(() => ONE)) ?? [];
    this.states.forEach((s, a) => {
      expected[s] = T.has(a) ? ZERO : sure.includes(a) ? time[sure.indexOf(a)] : Infinity;
    });
    return Object.freeze({ probability, expected });
  }
  meanReturnTime(state) {
    const i = this.#at(state);
    const h = this.hitting([state]).expected;
    let s = ONE;
    for (let b = 0;b < this.size; b++) {
      const p = this.P[i][b];
      if (b === i || p.numerator === 0n)
        continue;
      const e = h[this.states[b]];
      if (e === Infinity)
        return Infinity;
      s = s.add(p.multiply(e));
    }
    return s;
  }
  simulate(start, steps, { seed = 1 } = {}) {
    const k = whole(steps, "steps");
    const g = rng2(seed).fork("Markov chain");
    let i = this.#at(start);
    const path = [this.states[i]];
    for (let t = 0;t < k; t++) {
      i = g.weightedIndex(this.P[i]);
      path.push(this.states[i]);
    }
    return path;
  }
  toString() {
    const w = Math.max(...this.states.map((s) => String(s).length), ...this.P.flat().map((p) => String(p).length));
    const pad = (v) => String(v).padStart(w);
    return [" ".repeat(w) + " " + this.states.map(pad).join(" "), ...this.P.map((r, i) => pad(this.states[i]) + " " + r.map(pad).join(" "))].join(`
`);
  }
}
function markovChain(matrix, { states } = {}) {
  let names;
  let rows;
  if (Array.isArray(matrix)) {
    rows = matrix;
    names = states ?? matrix.map((_, i) => i);
  } else if (matrix && typeof matrix === "object") {
    const keys = new Set(Object.keys(matrix));
    for (const r of Object.values(matrix))
      for (const k of Object.keys(r))
        keys.add(k);
    names = states ?? [...keys];
    rows = names.map((a) => names.map((b) => matrix[a]?.[b] ?? 0));
  } else
    refuse("bad-argument", "markovChain needs a matrix (a list of rows) or an object of rows");
  const n = rows.length;
  if (!n)
    refuse("no-data", "a chain needs at least one state");
  if (names.length !== n)
    refuse("bad-argument", `${n} rows but ${names.length} state names`);
  if (new Set(names.map(String)).size !== n)
    refuse("bad-argument", "state names must differ");
  const P = rows.map((r, i) => {
    if (!Array.isArray(r) || r.length !== n)
      refuse("bad-argument", "the matrix must be square");
    const row = r.map((p) => probability(p, "a transition probability"));
    const s = row.reduce((a, b) => a.add(b), ZERO);
    if (!s.equals(ONE))
      refuse("bad-argument", `the row of ${names[i]} adds up to ${s}, not 1`);
    return Object.freeze(row);
  });
  return new MarkovChain(Object.freeze(P), Object.freeze(names.slice()));
}

// ../shelf/stats/src/conjugate.js
var positive2 = (v, what) => {
  const q = toQ2(v, what);
  if (q.numerator <= 0n)
    refuse("bad-argument", `${what} must be positive`);
  return q;
};
var exactList = (data, what) => {
  const xs = values(data, what);
  if (xs.some((v) => !isQ(v)))
    refuse("needs-exact", `${what} must be exact values`);
  return xs;
};
var rising = (a, k) => {
  let s = ONE;
  for (let i = 0;i < k; i++)
    s = s.multiply(a.add(Q(i)));
  return s;
};

class Belief {
  constructor(fields) {
    Object.defineProperties(this, Object.getOwnPropertyDescriptors(fields));
    Object.freeze(this);
  }
  interval(level = "0.95", { bits = 64 } = {}) {
    const L = probability(level, "the level");
    const a = ONE.subtract(L).divide(TWO);
    const d = this.distribution;
    return Object.freeze({ low: d.quantile(a, { bits }), high: d.quantile(ONE.subtract(a), { bits }), level: L });
  }
  cdf(x, options) {
    return this.distribution.cdf(x, options);
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function betaPrior(a = 1, b = 1, history = []) {
  const A = positive2(a, "a");
  const B = positive2(b, "b");
  const s = A.add(B);
  const mode = A.compareTo(ONE) > 0 && B.compareTo(ONE) > 0 ? A.subtract(ONE).divide(s.subtract(TWO)) : null;
  return new Belief({
    family: "beta",
    params: { a: A, b: B },
    history,
    mean: A.divide(s),
    variance: A.multiply(B).divide(s.multiply(s).multiply(s.add(ONE))),
    mode,
    get distribution() {
      return beta2(A, B);
    },
    update(data) {
      let k;
      let f;
      if (Array.isArray(data)) {
        const xs = exactList(data, "the outcomes");
        if (xs.some((x) => !x.equals(ZERO) && !x.equals(ONE)))
          refuse("bad-argument", "outcomes must be 0 or 1");
        k = xs.filter((x) => x.equals(ONE)).length;
        f = xs.length - k;
      } else {
        k = whole(data?.successes ?? 0, "successes");
        f = data?.failures !== undefined ? whole(data.failures, "failures") : data?.trials !== undefined ? whole(data.trials, "trials") - k : refuse("bad-argument", "give failures or trials");
        if (f < 0)
          refuse("bad-argument", "more successes than trials");
      }
      return betaPrior(A.add(Q(k)), B.add(Q(f)), [...history, { successes: k, failures: f }]);
    },
    predictive(m) {
      const M = whole(m, "m");
      const pmf = (k) => new Rational(binomial3(M, k)).multiply(rising(A, k)).multiply(rising(B, M - k)).divide(rising(s, M));
      return Object.freeze({ name: `beta-binomial(${M}, ${A}, ${B})`, min: 0, max: M, pmf: (k) => k < 0 || k > M ? ZERO : pmf(k), table: Array.from({ length: M + 1 }, (_, k) => pmf(k)) });
    },
    toString() {
      return `Beta(${A}, ${B}): mean ${show2(A.divide(s), 6)}`;
    }
  });
}
function gammaPrior(shape, rate, { likelihood = "poisson" } = {}, history = []) {
  const a = positive2(shape, "the shape α");
  const b = positive2(rate, "the rate β");
  if (likelihood !== "poisson" && likelihood !== "exponential")
    refuse("bad-argument", `the likelihood must be "poisson" or "exponential"`);
  return new Belief({
    family: "gamma",
    likelihood,
    params: { shape: a, rate: b },
    history,
    mean: a.divide(b),
    variance: a.divide(b.multiply(b)),
    mode: a.compareTo(ONE) >= 0 ? a.subtract(ONE).divide(b) : ZERO,
    get distribution() {
      return gamma2(a, b);
    },
    update(data) {
      const xs = exactList(data, likelihood === "poisson" ? "the counts" : "the times");
      const total = xs.reduce((s, v) => s.add(v), ZERO);
      if (likelihood === "poisson") {
        if (xs.some((x) => x.denominator !== 1n || x.numerator < 0n))
          refuse("bad-argument", "Poisson counts are whole numbers ≥ 0");
        return gammaPrior(a.add(total), b.add(Q(xs.length)), { likelihood }, [...history, { n: xs.length, sum: total }]);
      }
      if (xs.some((x) => x.numerator < 0n))
        refuse("bad-argument", "times are not negative");
      return gammaPrior(a.add(Q(xs.length)), b.add(total), { likelihood }, [...history, { n: xs.length, sum: total }]);
    },
    predictive() {
      if (likelihood !== "poisson")
        refuse("bad-argument", "the exact predictive here is for Poisson counts");
      if (a.denominator !== 1n)
        refuse("needs-exact", "the predictive probabilities are exact for a whole shape α");
      const p = b.divide(b.add(ONE));
      const q = ONE.divide(b.add(ONE));
      const pa = p.pow(a.numerator);
      let fact = ONE;
      const pmf = (k) => {
        if (k < 0)
          return ZERO;
        fact = ONE;
        for (let i = 2;i <= k; i++)
          fact = fact.multiply(Q(i));
        return rising(a, k).divide(fact).multiply(pa).multiply(q.pow(BigInt(k)));
      };
      return Object.freeze({ name: `negative binomial(${a}, ${p})`, min: 0, max: null, pmf, mean: a.divide(b) });
    },
    toString() {
      return `Gamma(shape ${a}, rate ${b}): mean ${show2(a.divide(b), 6)}`;
    }
  });
}
function normalPrior(mean, { variance, sd, dataVariance, dataSd } = {}, history = []) {
  const m = toQ2(mean, "the prior mean");
  const v = variance !== undefined ? positive2(variance, "the prior variance") : sd !== undefined ? positive2(sd, "the prior sd").pow(2n) : refuse("bad-argument", "give the prior's variance or sd");
  const s2 = dataVariance !== undefined ? positive2(dataVariance, "the data variance σ²") : dataSd !== undefined ? positive2(dataSd, "the data sd σ").pow(2n) : refuse("bad-argument", "give the known data variance σ² (dataVariance) or sd (dataSd)");
  return new Belief({
    family: "normal",
    params: { mean: m, variance: v, dataVariance: s2 },
    history,
    mean: m,
    variance: v,
    mode: m,
    get distribution() {
      const r = exactRoot(v);
      if (!r)
        refuse("needs-exact", "the normal distribution here needs a rational standard deviation; the mean and variance are exact all the same");
      return normal2(m, r);
    },
    update(data) {
      const xs = exactList(data, "the data");
      const n = Q(xs.length);
      const total = xs.reduce((s, x) => s.add(x), ZERO);
      const precision = ONE.divide(v).add(n.divide(s2));
      const v1 = ONE.divide(precision);
      const m1 = v1.multiply(m.divide(v).add(total.divide(s2)));
      return normalPrior(m1, { variance: v1, dataVariance: s2 }, [...history, { n: xs.length, sum: total }]);
    },
    toString() {
      return `Normal(mean ${show2(m, 6)}, variance ${show2(v, 6)})`;
    }
  });
}
var exactRoot = (q) => {
  const r = (x) => {
    if (x < 0n)
      return null;
    let y = BigInt(Math.floor(Math.sqrt(Number(x))));
    while (y * y > x)
      y--;
    while ((y + 1n) * (y + 1n) <= x)
      y++;
    return y * y === x ? y : null;
  };
  const a = r(q.numerator);
  const b = r(q.denominator);
  return a !== null && b !== null ? new Rational(a, b) : null;
};
function dirichletPrior(alpha, history = []) {
  const keys = Array.isArray(alpha) ? alpha.map((_, i) => i) : Object.keys(alpha ?? {});
  if (keys.length < 2)
    refuse("bad-argument", "a Dirichlet prior needs at least two categories");
  const A = keys.map((k) => positive2(Array.isArray(alpha) ? alpha[k] : alpha[k], `α for ${k}`));
  const total = A.reduce((s, a) => s.add(a), ZERO);
  const byKey = (f) => Object.fromEntries(keys.map((k, i) => [k, f(A[i], i)]));
  return new Belief({
    family: "dirichlet",
    params: byKey((a) => a),
    history,
    mean: byKey((a) => a.divide(total)),
    variance: byKey((a) => a.multiply(total.subtract(a)).divide(total.multiply(total).multiply(total.add(ONE)))),
    mode: A.every((a) => a.compareTo(ONE) > 0) ? byKey((a) => a.subtract(ONE).divide(total.subtract(Q(keys.length)))) : null,
    get distribution() {
      refuse("bad-argument", "a Dirichlet belief has no single distribution here; use marginal(category)");
    },
    marginal(key) {
      const i = keys.findIndex((k) => String(k) === String(key));
      if (i < 0)
        refuse("bad-argument", `${key} is not a category`);
      return betaPrior(A[i], total.subtract(A[i]));
    },
    update(counts) {
      const c = keys.map((k) => whole(Array.isArray(counts) ? counts[k] ?? 0 : counts?.[k] ?? 0, `the count for ${k}`));
      const next = keys.map((k, i) => A[i].add(Q(c[i])));
      return dirichletPrior(Array.isArray(alpha) ? next : Object.fromEntries(keys.map((k, i) => [k, next[i]])), [...history, Object.fromEntries(keys.map((k, i) => [k, c[i]]))]);
    },
    predictive() {
      return byKey((a) => a.divide(total));
    },
    interval() {
      refuse("bad-argument", "use marginal(category).interval(level) for a Dirichlet belief");
    },
    toString() {
      return `Dirichlet(${keys.map((k, i) => `${k}: ${A[i]}`).join(", ")})`;
    }
  });
}

// ../shelf/stats/src/plan.js
var plan = Object.freeze([
  {
    phase: 8,
    contents: "Graphics hooks",
    estimate: "800 in graphics"
  }
].map(Object.freeze));
export {
  Bootstrap,
  Continuous2 as Continuous,
  Dataset2 as Dataset,
  Discrete2 as Discrete,
  Finite2 as Finite,
  LinearModel,
  MarkovChain,
  Model2 as Model,
  Random2 as Random,
  SimulatedEstimates2 as SimulatedEstimates,
  SimulatedRate2 as SimulatedRate,
  StatsError2 as StatsError,
  TestResult2 as TestResult,
  anova,
  bayes2 as bayes,
  bernoulli2 as bernoulli,
  beta2 as beta,
  betaPrior,
  binomial2 as binomial,
  binomialTest2 as binomialTest,
  bootstrap,
  cauchy2 as cauchy,
  chiSquare2 as chiSquare,
  chiSquareTest,
  coin2 as coin,
  compare2 as compare,
  compareModels,
  correlation2 as correlation,
  correlationTest,
  count2 as count,
  covariance2 as covariance,
  coverage2 as coverage,
  deck2 as deck,
  dice2 as dice,
  die2 as die,
  dirichletPrior,
  discreteUniform2 as discreteUniform,
  draw2 as draw,
  dummies,
  estimatorStudy2 as estimatorStudy,
  exponential2 as exponential,
  fDist2 as fDist,
  fTest,
  fast2 as fast,
  finite2 as finite,
  fisherTest2 as fisherTest,
  fit,
  fiveNumber2 as fiveNumber,
  frequencies2 as frequencies,
  fromDensity,
  gamma2 as gamma,
  gammaPrior,
  geometric2 as geometric,
  histogram2 as histogram,
  howOften2 as howOften,
  hypergeometric2 as hypergeometric,
  iqr2 as iqr,
  kendallTest,
  kolmogorovCdf,
  kolmogorovTail,
  kruskalWallisTest,
  ksTest,
  kurtosis2 as kurtosis,
  leastSquares2 as leastSquares,
  linearModel,
  lognormal2 as lognormal,
  mad2 as mad,
  mannWhitneyTest,
  markovChain,
  max3 as max,
  mean2 as mean,
  meanInterval,
  median2 as median,
  min3 as min,
  model2 as model,
  modes2 as modes,
  moment2 as moment,
  negativeBinomial2 as negativeBinomial,
  normal2 as normal,
  normalPrior,
  orderStatistic,
  permutationTest2 as permutationTest,
  plan,
  poisson2 as poisson,
  polyFit,
  power,
  powerCurve2 as powerCurve,
  proportionInterval2 as proportionInterval,
  proportionTest,
  quantile2 as quantile,
  quartiles2 as quartiles,
  range2 as range,
  ranks,
  rejectionRate2 as rejectionRate,
  rng2 as rng,
  sampleSize,
  sd2 as sd,
  show2 as show,
  signTest,
  skewness2 as skewness,
  smirnovTail,
  spearmanTest,
  sqrt2 as sqrt,
  studentT2 as studentT,
  sum2 as sum,
  summary2 as summary,
  tTest,
  toNumber2 as toNumber,
  toQ2 as toQ,
  toValue2 as toValue,
  transform,
  trimmedMean2 as trimmedMean,
  uniform2 as uniform,
  variance2 as variance,
  varianceInterval,
  varianceTest,
  weibull2 as weibull,
  weightedMean2 as weightedMean,
  wilcoxonTest,
  zTest
};

//# debugId=66F9C203F21880E264756E2164756E21
//# sourceMappingURL=chunk-0z0ykj72.js.map
