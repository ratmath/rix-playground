import {
  ROUNDING_MODES,
  isRoundingMode,
  Rational,
  RationalInterval,
  rounding
} from "./chunk-mzfj4et8.js";
import {
  sqrt2,
  mean2,
  variance2,
  covariance2,
  normal2,
  proportionInterval2,
  SimulatedRate2
} from "./chunk-14bmsspr.js";
import {
  rng2
} from "./chunk-v2ks5y28.js";
import {
  enclose2,
  zeros4
} from "./chunk-jd3f32ev.js";
import {
  fromRational3,
  roots3,
  sub4,
  format3
} from "./chunk-r4mdgpy0.js";

// ../shelf/finance/src/plan.js
var plan = Object.freeze([
  {
    phase: 7,
    contents: "Pictures",
    estimate: "500 in graphics"
  }
].map(Object.freeze));
// ../shelf/finance/src/money.js
class FinanceError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "FinanceError";
    this.code = code;
  }
}
var refuse = (code, message) => {
  throw new FinanceError(code, message);
};
var ZERO = new Rational(0n);
var ONE = new Rational(1n);
var Q = (n, d = 1) => new Rational(BigInt(n), BigInt(d));
function amount(x) {
  if (x instanceof Rational)
    return x;
  if (typeof x === "bigint")
    return new Rational(x);
  if (typeof x === "number") {
    if (Number.isSafeInteger(x))
      return new Rational(BigInt(x));
    refuse("inexact", `${x} is a floating-point number; write it as a string ("${x}") so its exact value is the one you typed`);
  }
  if (typeof x === "string") {
    let s = x.trim().replace(/[\s,_]/g, "").replace(/^([-+]?)[$€£¥]/, "$1").replace(/−/g, "-");
    const percent = s.endsWith("%");
    if (percent)
      s = s.slice(0, -1);
    let q = null;
    const dec = /^([-+]?)(\d*)\.?(\d*)$/.exec(s);
    if (dec && (dec[2] || dec[3]))
      q = new Rational(BigInt((dec[1] === "-" ? "-" : "") + (dec[2] || "0") + dec[3]), 10n ** BigInt(dec[3].length));
    const frac = /^([-+]?\d+)\/(\d+)$/.exec(s);
    if (frac && BigInt(frac[2]) !== 0n)
      q = new Rational(BigInt(frac[1]), BigInt(frac[2]));
    if (q)
      return percent ? q.divide(Q(100)) : q;
  }
  if (x && typeof x === "object" && x.isDual)
    return x;
  refuse("bad-number", `cannot read ${String(x)} as an exact amount`);
}
var rate = amount;
var ALIASES = { up: "away-from-zero", down: "toward-zero" };
var MONEY_ROUNDING = "half-even";
var rounders = new Map;
function moneyRounder(mode = MONEY_ROUNDING) {
  if (typeof mode === "function")
    return typeof mode.mode === "undefined" ? rounding(mode) : mode;
  const name = ALIASES[mode] ?? mode;
  if (!isRoundingMode(name))
    refuse("bad-rounding", `the rounding mode is one of ${[...ROUNDING_MODES, ...Object.keys(ALIASES)].join(", ")}, or a function`);
  if (!rounders.has(name))
    rounders.set(name, rounding(name));
  return rounders.get(name);
}
function round(x, { places = 2, mode = MONEY_ROUNDING } = {}) {
  const r = moneyRounder(mode);
  if (!Number.isInteger(places) || places < -30 || places > 60)
    refuse("bad-rounding", "places is a whole number from -30 to 60");
  return r(amount(x), places);
}
function rounder(rule) {
  if (rule === false || rule === null || rule === "none")
    return (x) => x;
  const r = rule === undefined || rule === true ? {} : typeof rule === "number" ? { places: rule } : typeof rule === "string" || typeof rule === "function" ? { mode: rule } : rule;
  round(ZERO, r);
  return (x) => round(x, r);
}
function format(x, { places = 2, mode = MONEY_ROUNDING, currency = "", separator = ",", percent = false } = {}) {
  let q = amount(x);
  if (percent)
    q = q.multiply(Q(100));
  const r = round(q, { places, mode });
  const neg = r.numerator < 0n;
  const scaled = (neg ? -r.numerator : r.numerator) * 10n ** BigInt(Math.max(places, 0)) / r.denominator;
  let digits = scaled.toString().padStart(Math.max(places, 0) + 1, "0");
  const whole = places > 0 ? digits.slice(0, -places) : digits;
  const part = places > 0 ? "." + digits.slice(-places) : "";
  const grouped = separator ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, separator) : whole;
  return `${neg ? "-" : ""}${currency}${grouped}${part}${percent ? "%" : ""}`;
}
function allocate(total, weights, { places = 2 } = {}) {
  const t = amount(total);
  const w = weights.map(amount);
  const sum = w.reduce((a, b) => a.add(b), ZERO);
  if (w.some((x) => x.numerator < 0n) || sum.numerator === 0n)
    refuse("bad-weights", "weights are non-negative and not all zero");
  const unit = Q(1n, 10n ** BigInt(places));
  if (!round(t, { places, mode: "down" }).equals(t))
    refuse("bad-total", `the total has more than ${places} decimal places`);
  const exact = w.map((x) => t.multiply(x).divide(sum));
  const parts = exact.map((x) => round(x, { places, mode: "floor" }));
  let left = t.subtract(parts.reduce((a, b) => a.add(b), ZERO)).divide(unit).numerator;
  const order = exact.map((x, i) => [x.subtract(parts[i]), i]).sort((a, b) => b[0].compareTo(a[0]) || a[1] - b[1]);
  for (let k = 0;left > 0n; k++, left -= 1n)
    parts[order[k % order.length][1]] = parts[order[k % order.length][1]].add(unit);
  return parts;
}
var iroot = (n, k) => {
  if (n < 2n)
    return n;
  let lo = 1n;
  let hi = 1n << BigInt(Math.ceil(n.toString(2).length / k) + 1);
  while (lo < hi) {
    const mid = lo + hi + 1n >> 1n;
    if (mid ** BigInt(k) <= n)
      lo = mid;
    else
      hi = mid - 1n;
  }
  return lo ** BigInt(k) === n ? lo : null;
};
var point = (q) => new RationalInterval(q, q);
var bitsFor = (digits) => Math.ceil(digits * 3.33) + 40;
var exp = (x, digits = 12) => enclose2.exp(x instanceof RationalInterval ? x : point(amount(x)), bitsFor(digits));
var ln = (x, digits = 12) => enclose2.log(x instanceof RationalInterval ? x : point(amount(x)), bitsFor(digits));
function power(base, exponent, digits = 12) {
  const b = amount(base);
  const e = amount(exponent);
  if (e.denominator === 1n) {
    if (b.numerator === 0n && e.numerator <= 0n)
      refuse("division", "zero to a power that is not positive");
    return e.numerator >= 0n ? b.pow(e.numerator) : ONE.divide(b.pow(-e.numerator));
  }
  if (b.numerator <= 0n)
    refuse("domain", "a fractional power needs a positive base");
  if (e.denominator < 4096n) {
    const k = Number(e.denominator);
    const [n, d] = [iroot(b.numerator, k), iroot(b.denominator, k)];
    if (n !== null && d !== null)
      return power(new Rational(n, d), new Rational(e.numerator), digits);
  }
  const bits = bitsFor(digits) + Math.max(0, e.toNumber() > 0 ? Math.ceil(Math.log2(1 + Math.abs(e.toNumber() * Math.log(b.toNumber())))) * 2 : 0);
  const l = enclose2.log(point(b), bits);
  const [u, v] = [l.low.multiply(e), l.high.multiply(e)];
  return enclose2.exp(u.compareTo(v) <= 0 ? new RationalInterval(u, v) : new RationalInterval(v, u), bits);
}
function show(x, places = 6) {
  if (!(x instanceof RationalInterval))
    return format(x, { places, separator: "" });
  const [a, b] = [format(x.low, { places, separator: "" }), format(x.high, { places, separator: "" })];
  return a === b ? a : `[${format(x.low, { places, mode: "floor", separator: "" })}, ${format(x.high, { places, mode: "ceil", separator: "" })}]`;
}
var toDays = (y, m, d) => {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
};
var fromDays = (z) => {
  z += 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  return [yoe + era * 400 + (m <= 2 ? 1 : 0), m, d];
};
var isLeap = (y) => y % 4 === 0 && y % 100 !== 0 || y % 400 === 0;
var monthLength = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

class CalendarDate {
  constructor(year, month, day) {
    if (![year, month, day].every(Number.isInteger) || month < 1 || month > 12 || day < 1 || day > monthLength(year, month))
      refuse("bad-date", `${year}-${month}-${day} is not a date`);
    Object.assign(this, { year, month, day });
  }
  get serial() {
    return toDays(this.year, this.month, this.day);
  }
  get isEndOfMonth() {
    return this.day === monthLength(this.year, this.month);
  }
  addDays(n) {
    return new CalendarDate(...fromDays(this.serial + n));
  }
  addMonths(n, { endOfMonth = false } = {}) {
    const k = this.year * 12 + (this.month - 1) + n;
    const [y, m] = [Math.floor(k / 12), (k % 12 + 12) % 12 + 1];
    const last = monthLength(y, m);
    return new CalendarDate(y, m, endOfMonth && this.isEndOfMonth ? last : Math.min(this.day, last));
  }
  compareTo(o) {
    return this.serial - date(o).serial;
  }
  equals(o) {
    return this.compareTo(o) === 0;
  }
  toString() {
    return `${String(this.year).padStart(4, "0")}-${String(this.month).padStart(2, "0")}-${String(this.day).padStart(2, "0")}`;
  }
}
function date(x) {
  if (x instanceof CalendarDate)
    return x;
  if (Array.isArray(x))
    return new CalendarDate(...x);
  const m = typeof x === "string" && /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/.exec(x.trim());
  if (!m)
    refuse("bad-date", `write a date as "2027-03-15", not ${String(x)}`);
  return new CalendarDate(Number(m[1]), Number(m[2]), m[3] ? Number(m[3]) : 1);
}
var daysBetween = (a, b) => date(b).serial - date(a).serial;
var DAY_COUNTS = Object.freeze(["30/360", "30E/360", "actual/360", "actual/365", "actual/actual"]);
function dayCount(from, to, convention = "actual/actual") {
  const [a, b] = [date(from), date(to)];
  const actual = b.serial - a.serial;
  const thirty = (d1, d2) => 360 * (b.year - a.year) + 30 * (b.month - a.month) + (d2 - d1);
  switch (convention) {
    case "30/360": {
      const d1 = a.day === 31 ? 30 : a.day;
      const d2 = b.day === 31 && d1 === 30 ? 30 : b.day;
      const days = thirty(d1, d2);
      return { days, yearFraction: Q(days, 360) };
    }
    case "30E/360": {
      const days = thirty(Math.min(a.day, 30), Math.min(b.day, 30));
      return { days, yearFraction: Q(days, 360) };
    }
    case "actual/360":
      return { days: actual, yearFraction: Q(actual, 360) };
    case "actual/365":
      return { days: actual, yearFraction: Q(actual, 365) };
    case "actual/actual": {
      if (actual < 0) {
        const r = dayCount(b, a, convention);
        return { days: actual, yearFraction: r.yearFraction.negate() };
      }
      let f = ZERO;
      for (let y = a.year;y <= b.year; y++) {
        const lo = Math.max(a.serial, toDays(y, 1, 1));
        const hi = Math.min(b.serial, toDays(y + 1, 1, 1));
        if (hi > lo)
          f = f.add(Q(hi - lo, isLeap(y) ? 366 : 365));
      }
      return { days: actual, yearFraction: f };
    }
    default:
      refuse("bad-convention", `the day count is one of ${DAY_COUNTS.join(", ")}`);
  }
}
// ../shelf/finance/src/solve.js
var gcd = (a, b) => {
  [a, b] = [a < 0n ? -a : a, b < 0n ? -b : b];
  while (b)
    [a, b] = [b, a % b];
  return a;
};
function wholeCoefficients(coeffs) {
  const c = coeffs.slice();
  while (c.length && c[c.length - 1].numerator === 0n)
    c.pop();
  if (!c.length)
    return [];
  const den = c.reduce((l, q) => l * q.denominator / gcd(l, q.denominator), 1n);
  const ints = c.map((q) => q.numerator * den / q.denominator);
  const g = ints.reduce(gcd, 0n);
  return ints.map((n) => n / g);
}
var signChanges = (values) => {
  const s = values.map((v) => typeof v === "bigint" ? v > 0n ? 1 : v < 0n ? -1 : 0 : Math.sign(Number(v.numerator))).filter(Boolean);
  let n = 0;
  for (let i = 1;i < s.length; i++)
    if (s[i] !== s[i - 1])
      n++;
  return n;
};
var horner = (ints, x) => {
  let y = ZERO;
  for (let i = ints.length - 1;i >= 0; i--)
    y = y.multiply(x).add(new Rational(ints[i]));
  return y;
};
function simplest(lo, hi) {
  const f = lo.numerator / lo.denominator;
  const whole = new Rational(f);
  if (whole.equals(lo))
    return lo;
  if (whole.add(ONE).compareTo(hi) <= 0)
    return whole.add(ONE);
  return whole.add(ONE.divide(simplest(ONE.divide(hi.subtract(whole)), ONE.divide(lo.subtract(whole)))));
}
function rateRoots(coeffs, { digits = 12, limit = 80 } = {}) {
  let ints = wholeCoefficients(coeffs);
  if (!ints.length)
    refuse("no-equation", "every amount is zero, so every rate works");
  while (ints.length > 1 && ints[0] === 0n)
    ints = ints.slice(1);
  const changes = signChanges(ints);
  if (changes === 0)
    return [];
  const bits = Math.ceil(digits * 3.33) + 8;
  const degree = ints.length - 1;
  if (degree > limit && changes === 1) {
    const s0 = ints[0] > 0n ? 1 : -1;
    const sign = (x) => Math.sign(Number(horner(ints, x).numerator)) || 0;
    let lo = ZERO;
    let hi = ONE;
    while (sign(hi) === s0)
      [lo, hi] = [hi, hi.multiply(Q(2))];
    const eps = Q(1n, 1n << BigInt(bits));
    while (hi.subtract(lo).compareTo(eps) > 0) {
      const mid = lo.add(hi).divide(Q(2));
      const s = sign(mid);
      if (s === 0)
        return [{ rate: mid.subtract(ONE), exact: true, text: mid.subtract(ONE).toString(), multiplicity: 1 }];
      if (s === s0)
        lo = mid;
      else
        hi = mid;
    }
    const simple = simplest(lo, hi);
    if (sign(simple) === 0)
      return [{ rate: simple.subtract(ONE), exact: true, text: simple.subtract(ONE).toString(), multiplicity: 1 }];
    const iv = new RationalInterval(lo.subtract(ONE), hi.subtract(ONE));
    return [{ rate: iv, exact: false, text: `${iv.low.toDecimal(digits)}…`, multiplicity: 1 }];
  }
  if (degree > 400)
    refuse("too-long", "a cash flow with several changes of sign and more than 400 periods is too long to solve for every rate");
  const out = [];
  for (const { value, multiplicity } of roots3(ints)) {
    if (value.rational ? value.rational[0] <= 0n : value.interval(8)[1].numerator <= 0n)
      continue;
    const r = sub4(value, fromRational3([1n, 1n]));
    const q = r.rational;
    if (q)
      out.push({ rate: new Rational(q[0], q[1]), exact: true, text: new Rational(q[0], q[1]).toString(), multiplicity });
    else {
      const [lo, hi] = r.interval(bits);
      out.push({ rate: new RationalInterval(lo, hi), exact: false, text: format3(r, { digits }).replace(/−/g, "-"), multiplicity });
    }
  }
  return out;
}
function monotoneZero(f, lo, hi, { digits = 12 } = {}) {
  const sign = (x) => {
    const y = f(x);
    if (y instanceof RationalInterval)
      return y.low.numerator > 0n ? 1 : y.high.numerator < 0n ? -1 : null;
    return y.numerator > 0n ? 1 : y.numerator < 0n ? -1 : 0;
  };
  const [sl, sh] = [sign(lo), sign(hi)];
  if (sl === 0)
    return lo;
  if (sh === 0)
    return hi;
  if (sl === null || sh === null || sl === sh)
    refuse("no-bracket", "the two ends do not bracket a solution");
  const eps = Q(1n, 10n ** BigInt(digits));
  const grid = 1n << BigInt(Math.ceil(digits * 3.33) + 8);
  while (hi.subtract(lo).compareTo(eps) > 0) {
    const m = lo.add(hi).divide(Q(2));
    const mid = new Rational(m.numerator * grid / m.denominator, grid);
    const at = mid.compareTo(lo) > 0 && mid.compareTo(hi) < 0 ? mid : m;
    const s = sign(at);
    if (s === 0)
      return at;
    if (s === null)
      break;
    if (s === sl)
      lo = at;
    else
      hi = at;
  }
  return new RationalInterval(lo, hi);
}

// ../shelf/finance/src/tvm.js
var whole = (n, what) => {
  const q = amount(n);
  if (q.denominator !== 1n || q.numerator < 0n)
    refuse("bad-periods", `${what} is a whole number that is not negative`);
  return Number(q.numerator);
};
var sub1 = (x) => x instanceof RationalInterval ? new RationalInterval(x.low.subtract(ONE), x.high.subtract(ONE)) : x.subtract(ONE);
var scale = (x, k) => {
  if (!(x instanceof RationalInterval))
    return x.multiply(k);
  const [a, b] = [x.low.multiply(k), x.high.multiply(k)];
  return a.compareTo(b) <= 0 ? new RationalInterval(a, b) : new RationalInterval(b, a);
};
function simpleInterest(principal, rate, time) {
  const interest = amount(principal).multiply(amount(rate)).multiply(amount(time));
  return { interest, total: amount(principal).add(interest) };
}
function compound(principal, rate, years, { periodsPerYear = 1, digits = 12 } = {}) {
  const [p, j, t] = [amount(principal), amount(rate), amount(years)];
  if (periodsPerYear === "continuous")
    return j.multiply(t).numerator === 0n ? p : scale(exp(j.multiply(t), digits), p);
  const m = amount(periodsPerYear);
  return scale(power(ONE.add(j.divide(m)), m.multiply(t), digits), p);
}
function effectiveRate(nominal, periodsPerYear = 12, { digits = 12 } = {}) {
  const j = amount(nominal);
  if (periodsPerYear === "continuous")
    return j.numerator === 0n ? ZERO : sub1(exp(j, digits));
  const m = amount(periodsPerYear);
  return sub1(power(ONE.add(j.divide(m)), m, digits));
}
function nominalRate(effective, periodsPerYear = 12, { digits = 12 } = {}) {
  const i = amount(effective);
  if (periodsPerYear === "continuous")
    return i.numerator === 0n ? ZERO : ln(ONE.add(i), digits);
  const m = amount(periodsPerYear);
  return scale(sub1(power(ONE.add(i), ONE.divide(m), digits)), m);
}
function equivalentRate(nominal, from, to, { digits = 12 } = {}) {
  const [j, m, k] = [amount(nominal), amount(from), amount(to)];
  return scale(sub1(power(ONE.add(j.divide(m)), m.divide(k), digits)), k);
}
var realRate = (nominal, inflation) => ONE.add(amount(nominal)).divide(ONE.add(amount(inflation))).subtract(ONE);
var discountFactor = (rate, periods, opts = {}) => power(ONE.add(amount(rate)), amount(periods).negate(), opts.digits);
var futureValue = (pv, rate, periods, opts = {}) => scale(power(ONE.add(amount(rate)), amount(periods), opts.digits), amount(pv));
var presentValue = (fv, rate, periods, opts = {}) => scale(discountFactor(rate, periods, opts), amount(fv));
var geometric = (x, n) => x.equals(ONE) ? Q(n) : x.pow(n).subtract(ONE).divide(x.subtract(ONE));
function annuity({ payment = 1, rate, periods, due = false, growth = 0, deferred = 0 } = {}) {
  const [p, i, g] = [amount(payment), amount(rate), amount(growth)];
  const n = whole(periods, "the number of payments");
  const d = whole(deferred, "the deferral");
  if (i.compareTo(Q(-1)) <= 0)
    refuse("bad-rate", "the rate must be more than −100%");
  const v = ONE.divide(ONE.add(i));
  let pv = n === 0 ? ZERO : p.multiply(v).multiply(geometric(ONE.add(g).multiply(v), n));
  if (due)
    pv = pv.multiply(ONE.add(i));
  pv = pv.multiply(v.pow(d));
  const fv = pv.multiply(ONE.add(i).pow(n + d));
  return { presentValue: pv, futureValue: fv, total: n === 0 ? ZERO : p.multiply(geometric(ONE.add(g), n)), payments: n };
}
function perpetuity({ payment = 1, rate, growth = 0, due = false, deferred = 0 } = {}) {
  const [p, i, g] = [amount(payment), amount(rate), amount(growth)];
  if (i.compareTo(g) <= 0)
    refuse("diverges", "a perpetuity has a present value only when the rate is above the growth rate");
  let pv = p.divide(i.subtract(g));
  if (due)
    pv = pv.multiply(ONE.add(i));
  return pv.divide(ONE.add(i).pow(whole(deferred, "the deferral")));
}
function tvm({ pv, fv, pmt, rate, n, due = false, digits = 12 } = {}) {
  const given = { pv, fv, pmt, rate, n };
  const missing = Object.keys(given).filter((k) => given[k] === undefined);
  if (missing.length !== 1)
    refuse("bad-problem", "leave out exactly one of pv, fv, pmt, rate, n");
  const what = missing[0];
  const val = (k) => amount(given[k]);
  if (what === "rate") {
    const N = whole(n, "n");
    if (N === 0)
      refuse("bad-problem", "with no periods there is no rate to find");
    const c = Array.from({ length: N + 1 }, () => ZERO);
    c[N] = c[N].add(val("pv"));
    c[0] = c[0].add(val("fv"));
    for (let k = 0;k < N; k++)
      c[k + (due ? 1 : 0)] = c[k + (due ? 1 : 0)].add(val("pmt"));
    const rates = rateRoots(c, { digits });
    return { solved: "rate", rates, rate: rates.length === 1 ? rates[0].rate : null, count: rates.length };
  }
  const i = val("rate");
  if (i.compareTo(Q(-1)) <= 0)
    refuse("bad-rate", "the rate must be more than −100%");
  const x = ONE.add(i);
  const dueFactor = due ? x : ONE;
  if (what === "n") {
    const [P, F, M] = [val("pv"), val("fv"), val("pmt")];
    let exact = null;
    let ratio = null;
    if (i.numerator === 0n) {
      if (M.numerator === 0n)
        refuse("no-solution", "with no interest and no payment the balance never changes");
      exact = P.add(F).negate().divide(M);
    } else {
      const c = M.multiply(dueFactor).divide(i);
      if (c.subtract(F).numerator === 0n)
        refuse("no-solution", "no number of periods balances these amounts");
      ratio = c.subtract(F).divide(P.add(c));
      if (P.add(c).numerator === 0n || ratio.numerator <= 0n)
        refuse("no-solution", "no number of periods balances these amounts: the payment does not cover the interest, or the signs are the same");
      const guess = Math.round(Math.log(ratio.toNumber()) / Math.log(x.toNumber()));
      if (Number.isFinite(guess) && Math.abs(guess) < 1e5 && (guess >= 0 ? x.pow(guess) : ONE.divide(x.pow(-guess))).equals(ratio))
        exact = Q(guess);
    }
    if (exact !== null) {
      if (exact.numerator < 0n)
        refuse("no-solution", "the amounts balance only at a negative number of periods");
      return { solved: "n", n: exact, exact: true, whole: Number((exact.numerator + exact.denominator - 1n) / exact.denominator) };
    }
    const [a, b] = [ln(ratio, digits + 4), ln(x, digits + 4)];
    const q = [a.low.divide(b.low), a.low.divide(b.high), a.high.divide(b.low), a.high.divide(b.high)].sort((u, w) => u.compareTo(w));
    if (q[3].numerator < 0n)
      refuse("no-solution", "the amounts balance only at a negative number of periods");
    const hi = q[3];
    return { solved: "n", n: new RationalInterval(q[0], hi), exact: false, whole: Number((hi.numerator + hi.denominator - 1n) / hi.denominator) };
  }
  const N = whole(n, "n");
  const vN = ONE.divide(x.pow(N));
  const a = (i.numerator === 0n ? Q(N) : ONE.subtract(vN).divide(i)).multiply(dueFactor);
  if (what === "pv")
    return { solved: "pv", pv: val("pmt").multiply(a).add(val("fv").multiply(vN)).negate(), exact: true };
  if (what === "fv")
    return { solved: "fv", fv: val("pv").add(val("pmt").multiply(a)).divide(vN).negate(), exact: true };
  if (a.numerator === 0n)
    refuse("no-solution", "with no periods a payment cannot balance the amounts");
  return { solved: "pmt", pmt: val("pv").add(val("fv").multiply(vN)).divide(a).negate(), exact: true };
}
// ../shelf/finance/src/loans.js
var sum = (xs) => xs.reduce((a, b) => a.add(b), ZERO);
var pos = (x) => x.numerator > 0n;
var min = (a, b) => a.compareTo(b) <= 0 ? a : b;
var wholeNumber = (n, what) => Number.isInteger(n) && n >= 0 ? n : refuse("bad-periods", `${what} is a whole number that is not negative`);
function levelPayment(balance, periodicRate, periods, balloon = 0) {
  const [B, i, F] = [amount(balance), amount(periodicRate), amount(balloon)];
  const n = wholeNumber(periods, "the number of payments");
  if (n === 0)
    refuse("bad-periods", "a loan has at least one payment");
  if (i.numerator === 0n)
    return B.subtract(F).divide(Q(n));
  const v = ONE.divide(ONE.add(i).pow(n));
  return B.subtract(F.multiply(v)).multiply(i).divide(ONE.subtract(v));
}
function loan({ principal, rate, periods, periodsPerYear = 12, payment, rounding, extra = 0, interestOnly = 0, balloon = 0, rateChanges = [] } = {}) {
  const P = amount(principal);
  const F = amount(balloon);
  const m = amount(periodsPerYear);
  const r = rounder(rounding);
  if (!pos(P))
    refuse("bad-loan", "the principal is positive");
  if (periods === undefined && payment === undefined)
    refuse("bad-loan", "give the number of periods, the payment, or both");
  const n = periods === undefined ? null : wholeNumber(periods, "the number of periods");
  wholeNumber(interestOnly, "interestOnly");
  if (n !== null && interestOnly >= n)
    refuse("bad-loan", "the interest-only periods must end before the loan does");
  const changes = new Map(rateChanges.map((c) => [wholeNumber(c.from, "a rate change's period"), amount(c.rate).divide(m)]));
  const extraAt = typeof extra === "function" ? (k, b) => amount(extra(k, b) ?? 0) : extra !== null && typeof extra === "object" && !(extra instanceof Rational) ? (k) => amount(extra[k] ?? 0) : () => amount(extra);
  const fixed = payment === undefined ? null : r(amount(payment));
  let i = amount(rate).divide(m);
  let balance = P;
  let level = fixed;
  let regular = null;
  const exactPayment = n !== null && interestOnly === 0 ? levelPayment(P, i, n, F) : null;
  const schedule = [];
  if (n === null && pos(F))
    refuse("bad-loan", "a balloon needs the number of periods");
  const cap = n ?? 1200;
  for (let k = 1;k <= cap && pos(balance); k++) {
    let recompute = level === null;
    if (changes.has(k)) {
      i = changes.get(k);
      recompute = recompute || fixed === null;
    }
    if (k === interestOnly + 1 && fixed === null)
      recompute = true;
    const interest = r(balance.multiply(i));
    const owing = balance.subtract(F);
    let final = n !== null && k === n;
    let pay = interest;
    let towards = ZERO;
    if (k > interestOnly) {
      if (recompute)
        level = r(levelPayment(balance, i, n - k + 1, F));
      regular ??= level;
      towards = level.subtract(interest);
      if (!pos(towards) && !final)
        refuse("negative-amortisation", `in period ${k} the payment ${format(level)} does not cover the interest ${format(interest)}`);
      if (final || towards.compareTo(owing) >= 0) {
        towards = owing;
        final = true;
      }
      pay = interest.add(towards);
    }
    const room = owing.subtract(towards);
    const wanted = final ? ZERO : r(extraAt(k, balance));
    if (wanted.numerator < 0n)
      refuse("bad-extra", "an extra payment cannot be negative");
    const more = min(wanted, room);
    if (!final && pos(more) && more.equals(room))
      final = true;
    balance = balance.subtract(towards).subtract(more);
    const row = { period: k, rate: i, payment: pay, interest, principal: towards, extra: more, balance };
    if (final) {
      if (pos(balance))
        row.balloon = balance;
      balance = ZERO;
      row.balance = ZERO;
    }
    schedule.push(row);
  }
  if (pos(balance))
    refuse("not-repaid", `the loan is not repaid after ${cap} periods`);
  const totals = {
    payments: sum(schedule.map((s) => s.payment.add(s.extra).add(s.balloon ?? ZERO))),
    interest: sum(schedule.map((s) => s.interest)),
    principal: sum(schedule.map((s) => s.principal.add(s.extra).add(s.balloon ?? ZERO))),
    extra: sum(schedule.map((s) => s.extra))
  };
  const lastRow = schedule[schedule.length - 1];
  return { principal: P, periodsPerYear: m, payment: regular ?? fixed ?? schedule[0].payment, exactPayment, schedule, periods: schedule.length, finalPayment: lastRow.payment, balloon: lastRow.balloon ?? ZERO, totals };
}
var asLoan = (x) => x && x.schedule ? x : loan(x);
function compareLoans(a, b) {
  const [A, B] = [asLoan(a), asLoan(b)];
  const row = (l) => ({ payment: l.payment, periods: l.periods, interest: l.totals.interest, total: l.totals.payments });
  return { a: row(A), b: row(B), difference: { payment: B.payment.subtract(A.payment), periods: B.periods - A.periods, interest: B.totals.interest.subtract(A.totals.interest), total: B.totals.payments.subtract(A.totals.payments) } };
}
function refinance(current, proposed, { costs = 0, rollIn = false, rounding } = {}) {
  const C = amount(costs);
  const balance = amount(current.balance ?? current.principal);
  const keep = loan({ ...current, principal: balance, rounding: current.rounding ?? rounding });
  const next = loan({ periodsPerYear: current.periodsPerYear, ...proposed, principal: rollIn ? balance.add(C) : balance, rounding: proposed.rounding ?? rounding });
  const upFront = rollIn ? ZERO : C;
  let saved = upFront.negate();
  let breakEven = null;
  const horizon = Math.max(keep.periods, next.periods);
  for (let k = 1;k <= horizon; k++) {
    const paid = (l) => k <= l.periods ? l.schedule[k - 1].payment.add(l.schedule[k - 1].extra).add(l.schedule[k - 1].balloon ?? ZERO) : ZERO;
    saved = saved.add(paid(keep)).subtract(paid(next));
    if (breakEven === null && saved.numerator >= 0n && k <= next.periods)
      breakEven = k;
  }
  return { current: keep, proposed: next, costs: C, paymentChange: next.payment.subtract(keep.payment), interestSaved: keep.totals.interest.subtract(next.totals.interest), totalSaved: saved, breakEven, worthIt: saved.numerator > 0n };
}
function revolving({ balance, rate, periodsPerYear = 12, payment, purchases = 0, rounding, maxPeriods = 1200 } = {}) {
  const r = rounder(rounding);
  const i = amount(rate).divide(amount(periodsPerYear));
  let B = amount(balance);
  const buy = typeof purchases === "function" ? (k) => amount(purchases(k) ?? 0) : () => amount(purchases);
  const due = (b) => {
    if (payment !== null && typeof payment === "object" && !(payment instanceof Rational)) {
      const pct = r(b.multiply(amount(payment.percent ?? 0)));
      const floor = amount(payment.minimum ?? 0);
      return pct.compareTo(floor) >= 0 ? pct : floor;
    }
    return r(amount(payment));
  };
  const schedule = [];
  for (let k = 1;pos(B); k++) {
    if (k > maxPeriods)
      refuse("not-repaid", `the balance is not cleared after ${maxPeriods} periods; the payment barely covers the interest`);
    const interest = r(B.multiply(i));
    const owed = B.add(interest);
    const pay = min(due(owed), owed);
    const bought = buy(k);
    const next = owed.subtract(pay).add(bought);
    if (!pos(pay.subtract(interest).subtract(bought)) && k > 1 && next.compareTo(schedule[schedule.length - 1].balance) >= 0 && typeof purchases !== "function" && !(payment !== null && typeof payment === "object"))
      refuse("never-repaid", `a payment of ${format(pay)} does not cover the interest of ${format(interest)}${pos(bought) ? " and the new purchases" : ""}, so the balance never falls`);
    schedule.push({ period: k, interest, payment: pay, purchases: bought, balance: next });
    B = next;
  }
  return { schedule, periods: schedule.length, totals: { payments: sum(schedule.map((s) => s.payment)), interest: sum(schedule.map((s) => s.interest)) } };
}
function loanAPR({ principal, fees = 0, payment, periods, periodsPerYear = 12, balloon = 0, digits = 12 } = {}) {
  const m = amount(periodsPerYear);
  const solved = tvm({ pv: amount(principal).subtract(amount(fees)), pmt: amount(payment).negate(), fv: amount(balloon).negate(), n: periods, digits: digits + 2 });
  if (solved.count !== 1)
    refuse("no-rate", `expected one rate, found ${solved.count}`);
  const p = solved.rates[0].rate;
  const times = (x, k) => x instanceof RationalInterval ? new RationalInterval(x.low.multiply(k), x.high.multiply(k)) : x.multiply(k);
  let effective;
  if (p instanceof RationalInterval) {
    const e = (q) => power(ONE.add(q), m, digits + 2);
    const [lo, hi] = [e(p.low), e(p.high)];
    effective = new RationalInterval((lo instanceof RationalInterval ? lo.low : lo).subtract(ONE), (hi instanceof RationalInterval ? hi.high : hi).subtract(ONE));
  } else {
    const e = power(ONE.add(p), m, digits);
    effective = e instanceof RationalInterval ? new RationalInterval(e.low.subtract(ONE), e.high.subtract(ONE)) : e.subtract(ONE);
  }
  return { periodic: p, nominal: times(p, m), effective, exact: solved.rates[0].exact };
}
// ../shelf/finance/src/cashflow.js
function total(xs) {
  let [lo, hi, exact] = [ZERO, ZERO, true];
  for (const x of xs) {
    if (x instanceof RationalInterval) {
      [lo, hi, exact] = [lo.add(x.low), hi.add(x.high), false];
    } else
      [lo, hi] = [lo.add(x), hi.add(x)];
  }
  return exact ? lo : new RationalInterval(lo, hi);
}
var times = (x, k) => {
  if (!(x instanceof RationalInterval))
    return x.multiply(k);
  const [a, b] = [x.low.multiply(k), x.high.multiply(k)];
  return a.compareTo(b) <= 0 ? new RationalInterval(a, b) : new RationalInterval(b, a);
};
var timed = (flows) => {
  if (!Array.isArray(flows) || !flows.length)
    refuse("bad-flows", "give the cash flows as a list");
  return flows.map((f, k) => f !== null && typeof f === "object" && !(f instanceof Rational) && ("amount" in f) ? { t: amount(f.t ?? f.time ?? k), amount: amount(f.amount) } : { t: Q(k), amount: amount(f) });
};
var dated = (flows, convention) => {
  if (!Array.isArray(flows) || !flows.length)
    refuse("bad-flows", "give the cash flows as a list of { date, amount }");
  const rows = flows.map((f) => ({ date: date(f.date), amount: amount(f.amount) })).sort((a, b) => a.date.compareTo(b.date));
  return rows.map((f) => ({ ...f, t: dayCount(rows[0].date, f.date, convention).yearFraction }));
};
function npv(rate, flows, { digits = 12 } = {}) {
  const x = ONE.add(amount(rate));
  if (x.numerator <= 0n)
    refuse("bad-rate", "the rate must be more than −100%");
  return total(timed(flows).map((f) => times(power(x, f.t.negate(), digits + 4), f.amount)));
}
function xnpv(rate, flows, { dayCount: convention = "actual/365", digits = 12 } = {}) {
  return npv(rate, dated(flows, convention), { digits });
}
function irr(flows, { digits = 12 } = {}) {
  const f = timed(flows);
  if (f.some((c) => c.t.denominator !== 1n || c.t.numerator < 0n))
    refuse("bad-flows", "irr takes flows at whole periods; use xirr for dated flows");
  const n = Number(f.reduce((m, c) => c.t.compareTo(m) > 0 ? c.t : m, ZERO).numerator);
  const coeffs = Array.from({ length: n + 1 }, () => ZERO);
  for (const c of f)
    coeffs[n - Number(c.t.numerator)] = coeffs[n - Number(c.t.numerator)].add(c.amount);
  const inOrder = coeffs.slice().reverse();
  const changes = signChanges(inOrder);
  const rates = rateRoots(coeffs, { digits });
  const note = rates.length === 0 ? changes === 0 ? "the flows never change sign, so no rate makes them balance" : "no rate above −100% makes these flows balance" : rates.length === 1 ? "one rate" : `${rates.length} rates make these flows balance; none of them is "the" return`;
  return { rates, count: rates.length, signChanges: changes, rate: rates.length === 1 ? rates[0].rate : null, note };
}
var frac = (q) => q.denominator === 1n ? `(${q.numerator})` : `(${q.numerator}/${q.denominator})`;
function xirr(flows, { dayCount: convention = "actual/365", range = ["-0.99", 10], digits = 10 } = {}) {
  const f = dated(flows, convention).filter((c) => c.amount.numerator !== 0n);
  const changes = signChanges(f.map((c) => c.amount));
  if (changes === 0)
    return { rates: [], count: 0, signChanges: 0, rate: null, note: "the flows never change sign, so no rate makes them balance" };
  const formula = f.map((c) => c.t.numerator === 0n ? frac(c.amount) : `${frac(c.amount)}*(1+r)^(-${frac(c.t)})`).join(" + ");
  const found = zeros4(formula, [amount(range[0]), amount(range[1])], { variable: "r", tolerance: 10 ** -Math.min(digits, 30) }).exact();
  const rates = found.map((z) => {
    if (z.kind === "everywhere")
      refuse("no-equation", "every rate works");
    const exact = z.lo.equals(z.hi);
    const value = exact ? z.lo : new RationalInterval(z.lo, z.hi);
    return { rate: value, exact, text: exact ? z.lo.toString() : `${z.lo.toDecimal(digits)}…`, proven: z.unique !== false && z.kind !== "possible" };
  });
  return { rates, count: rates.length, signChanges: changes, rate: rates.length === 1 ? rates[0].rate : null, formula, note: changes === 1 ? "one change of sign, so at most one rate" : `${changes} changes of sign, so at most ${changes} rates` };
}
function mirr(flows, financeRate, reinvestRate, { digits = 12 } = {}) {
  const a = flows.map(amount);
  const n = a.length - 1;
  const [fin, re] = [ONE.add(amount(financeRate)), ONE.add(amount(reinvestRate))];
  let [out, into] = [ZERO, ZERO];
  a.forEach((c, k) => {
    if (c.numerator < 0n)
      out = out.add(c.divide(fin.pow(k)));
    else
      into = into.add(c.multiply(re.pow(n - k)));
  });
  if (out.numerator === 0n || into.numerator === 0n)
    refuse("bad-flows", "the modified rate needs money going out and money coming in");
  const root = power(into.divide(out.negate()), Q(1, n), digits);
  return root instanceof RationalInterval ? new RationalInterval(root.low.subtract(ONE), root.high.subtract(ONE)) : root.subtract(ONE);
}
function payback(flows, { rate = 0 } = {}) {
  const x = ONE.add(amount(rate));
  const a = flows.map((c, k) => amount(c).divide(x.pow(k)));
  const cumulative = [];
  let run = ZERO;
  let period = null;
  let fractional = null;
  a.forEach((c, k) => {
    const before = run;
    run = run.add(c);
    cumulative.push(run);
    if (period === null && run.numerator >= 0n && (k > 0 || a.length === 1)) {
      period = k;
      fractional = c.numerator === 0n || before.numerator >= 0n ? Q(k) : Q(k - 1).add(before.negate().divide(c));
    }
  });
  return { period, fractional, cumulative };
}
var realValue = (nominal, inflation, periods, opts = {}) => times(power(ONE.add(amount(inflation)), amount(periods).negate(), opts.digits), amount(nominal));
var nominalValue = (real, inflation, periods, opts = {}) => times(power(ONE.add(amount(inflation)), amount(periods), opts.digits), amount(real));
var DEPRECIATION = Object.freeze(["straight-line", "declining-balance", "sum-of-years-digits", "units-of-production"]);
function depreciation({ cost, salvage = 0, life, method = "straight-line", factor = 2, switchToStraightLine = false, units, totalUnits, rounding = false } = {}) {
  const [C, S] = [amount(cost), amount(salvage)];
  const r = rounder(rounding);
  const base = C.subtract(S);
  if (base.numerator < 0n)
    refuse("bad-asset", "salvage is at most the cost");
  const n = method === "units-of-production" ? Array.isArray(units) ? units.length : refuse("bad-asset", "give the units used in each period") : life;
  if (!Number.isInteger(n) || n < 1)
    refuse("bad-asset", "the life is a whole number of periods, at least 1");
  const rows = [];
  let book = C;
  const allUnits = method === "units-of-production" ? amount(totalUnits ?? units.map(amount).reduce((a, b) => a.add(b), ZERO)) : null;
  for (let k = 1;k <= n; k++) {
    const room = book.subtract(S);
    let d;
    if (method === "straight-line")
      d = base.divide(Q(n));
    else if (method === "sum-of-years-digits")
      d = base.multiply(Q(n - k + 1)).divide(Q(n * (n + 1) / 2));
    else if (method === "units-of-production")
      d = base.multiply(amount(units[k - 1])).divide(allUnits);
    else if (method === "declining-balance") {
      d = book.multiply(amount(factor)).divide(Q(n));
      const line = room.divide(Q(n - k + 1));
      if (switchToStraightLine && line.compareTo(d) > 0)
        d = line;
    } else
      refuse("bad-method", `the method is one of ${DEPRECIATION.join(", ")}`);
    d = r(d);
    if (d.compareTo(room) > 0 || k === n && method !== "declining-balance" && method !== "units-of-production")
      d = room;
    book = book.subtract(d);
    rows.push({ period: k, depreciation: d, accumulated: C.subtract(book), bookValue: book });
  }
  return rows;
}
function taxSchedule(brackets, { rounding = false } = {}) {
  if (!Array.isArray(brackets) || !brackets.length)
    refuse("bad-brackets", "give the brackets as a list of { upTo, rate }");
  const r = rounder(rounding);
  const rows = brackets.map((b, k) => ({ upTo: b.upTo === undefined || b.upTo === null || b.upTo === Infinity ? null : amount(b.upTo), rate: amount(b.rate), k }));
  rows.forEach((b, k) => {
    if (b.upTo === null && k !== rows.length - 1)
      refuse("bad-brackets", "only the last bracket is open-ended");
    if (k > 0 && b.upTo !== null && b.upTo.compareTo(rows[k - 1].upTo) <= 0)
      refuse("bad-brackets", "the brackets go up");
  });
  if (rows[rows.length - 1].upTo !== null)
    refuse("bad-brackets", "the last bracket has no upTo, so every income is covered");
  return {
    brackets: rows.map(({ upTo, rate }) => ({ upTo, rate })),
    on(income) {
      const y = amount(income);
      let from = ZERO;
      let tax = ZERO;
      let marginalRate = rows[0].rate;
      const parts = [];
      for (const b of rows) {
        if (y.compareTo(from) <= 0)
          break;
        const top = b.upTo === null || y.compareTo(b.upTo) < 0 ? y : b.upTo;
        const slice = top.subtract(from);
        const part = slice.multiply(b.rate);
        parts.push({ from, to: top, rate: b.rate, tax: part });
        tax = tax.add(part);
        marginalRate = b.rate;
        if (b.upTo === null)
          break;
        from = b.upTo;
      }
      tax = r(tax);
      return { tax, marginalRate, averageRate: y.numerator > 0n ? tax.divide(y) : ZERO, parts, afterTax: y.subtract(tax) };
    }
  };
}
// ../shelf/finance/src/bonds.js
var times2 = (x, k) => {
  if (!(x instanceof RationalInterval))
    return x.multiply(k);
  const [a, b] = [x.low.multiply(k), x.high.multiply(k)];
  return a.compareTo(b) <= 0 ? new RationalInterval(a, b) : new RationalInterval(b, a);
};
var minus = (x, k) => x instanceof RationalInterval ? new RationalInterval(x.low.subtract(k), x.high.subtract(k)) : x.subtract(k);
var sum2 = (xs) => xs.reduce((a, b) => a.add(b), ZERO);

class Bond {
  constructor({ face = 100, coupon = 0, frequency = 2, redemption, periods, settlement, maturity, dayCount: convention = "30/360" } = {}) {
    this.face = amount(face);
    this.coupon = amount(coupon);
    this.frequency = Number(frequency);
    if (![1, 2, 3, 4, 6, 12].includes(this.frequency))
      refuse("bad-bond", "the coupon frequency is 1, 2, 3, 4, 6 or 12 a year");
    this.redemption = amount(redemption ?? face);
    this.couponAmount = this.face.multiply(this.coupon).divide(Q(this.frequency));
    this.dayCount = convention;
    if (maturity !== undefined) {
      if (settlement === undefined)
        refuse("bad-bond", "give the settlement date with the maturity date");
      const [s, m] = [date(settlement), date(maturity)];
      if (m.compareTo(s) <= 0)
        refuse("bad-bond", "the bond has already matured at settlement");
      const step = 12 / this.frequency;
      let n = 0;
      while (m.addMonths(-step * (n + 1), { endOfMonth: true }).compareTo(s) > 0)
        n++;
      const next = m.addMonths(-step * n, { endOfMonth: true });
      const previous = m.addMonths(-step * (n + 1), { endOfMonth: true });
      const whole = dayCount(previous, next, convention).days;
      const gone = dayCount(previous, s, convention).days;
      this.periods = n + 1;
      this.settlement = s;
      this.maturity = m;
      this.accruedDays = gone;
      this.accrued = this.couponAmount.multiply(Q(gone, whole));
      this.first = Q(whole - gone, whole);
      this.dates = Array.from({ length: n + 1 }, (_, k) => m.addMonths(-step * (n - k), { endOfMonth: true }));
    } else {
      if (!Number.isInteger(periods) || periods < 1)
        refuse("bad-bond", "give the whole number of coupon periods left, or settlement and maturity dates");
      this.periods = periods;
      this.accrued = ZERO;
      this.accruedDays = 0;
      this.first = ONE;
    }
  }
  get cashflows() {
    return Array.from({ length: this.periods }, (_, k) => {
      const t = this.first.add(Q(k));
      const flow = { t, years: t.divide(Q(this.frequency)), amount: k === this.periods - 1 ? this.couponAmount.add(this.redemption) : this.couponAmount };
      if (this.dates)
        flow.date = this.dates[k];
      return flow;
    });
  }
  _core(x) {
    let v = ZERO;
    for (let k = this.periods - 1;k >= 0; k--)
      v = v.divide(x).add(k === this.periods - 1 ? this.couponAmount.add(this.redemption) : this.couponAmount);
    return v;
  }
  _x(y) {
    const x = ONE.add(amount(y).divide(Q(this.frequency)));
    return x.numerator > 0n ? x : refuse("bad-yield", "the yield per period must be more than −100%");
  }
  price(y, { digits = 12 } = {}) {
    const x = this._x(y);
    const dirty = times2(power(x, this.first.negate(), digits + 4), this._core(x));
    return { dirty, clean: minus(dirty, this.accrued), accrued: this.accrued };
  }
  yield(cleanPrice, { digits = 12 } = {}) {
    const dirty = amount(cleanPrice).add(this.accrued);
    if (dirty.numerator <= 0n)
      refuse("bad-price", "the price is positive");
    const f = Q(this.frequency);
    if (this.first.equals(ONE)) {
      const n = this.periods;
      const c = Array.from({ length: n + 1 }, (_, k) => k === n ? dirty.negate() : k === 0 ? this.couponAmount.add(this.redemption) : this.couponAmount);
      const found = rateRoots(c, { digits: digits + 2 });
      if (found.length !== 1)
        refuse("no-yield", "no yield above −100% per period gives this price");
      return times2(found[0].rate, f);
    }
    const g = (y) => minus(this.price(y, { digits: digits + 6 }).dirty, dirty);
    const sgn = (v) => v instanceof RationalInterval ? v.low.numerator > 0n ? 1 : v.high.numerator < 0n ? -1 : 0 : Math.sign(Number(v.numerator));
    let lo = f.multiply(Q(-1, 2));
    let hi = ONE;
    if (sgn(g(lo)) <= 0)
      refuse("no-yield", "the price is too high for any yield above −50% per period");
    for (let k = 0;sgn(g(hi)) >= 0; k++) {
      if (k > 40)
        refuse("no-yield", "the price is too low for any reasonable yield");
      hi = hi.multiply(Q(2));
    }
    return monotoneZero(g, lo, hi, { digits });
  }
  duration(y) {
    const x = this._x(y);
    const f = Q(this.frequency);
    let [p, d, c] = [ZERO, ZERO, ZERO];
    this.cashflows.forEach((cf, k) => {
      const pv = cf.amount.divide(x.pow(k));
      p = p.add(pv);
      d = d.add(pv.multiply(cf.years));
      c = c.add(pv.multiply(cf.years).multiply(cf.years.add(ONE.divide(f))));
    });
    const macaulay = d.divide(p);
    const modified = macaulay.divide(x);
    return { macaulay, modified, convexity: c.divide(p).divide(x.multiply(x)), percentPerPoint: modified.negate() };
  }
}
var bond = (spec) => spec instanceof Bond ? spec : new Bond(spec);

class YieldCurve {
  constructor(discountFactors, frequency = 1) {
    this.discountFactors = discountFactors.map(amount);
    this.frequency = Number(frequency);
    if (this.discountFactors.some((d) => d.numerator <= 0n))
      refuse("bad-curve", "discount factors are positive");
  }
  get periods() {
    return this.discountFactors.length;
  }
  discount(k) {
    if (k === 0)
      return ONE;
    return Number.isInteger(k) && k >= 1 && k <= this.periods ? this.discountFactors[k - 1] : refuse("off-curve", `the curve covers periods 1 to ${this.periods}`);
  }
  spot(k, { digits = 12 } = {}) {
    const root = power(ONE.divide(this.discount(k)), Q(1, k), digits + 2);
    return times2(minus(root, ONE), Q(this.frequency));
  }
  forward(a, b = a + 1, { digits = 12 } = {}) {
    if (!(b > a))
      refuse("bad-forward", "the forward runs from an earlier period to a later one");
    const root = power(this.discount(a).divide(this.discount(b)), Q(1, b - a), digits + 2);
    return times2(minus(root, ONE), Q(this.frequency));
  }
  parYield(k) {
    let s = ZERO;
    for (let j = 1;j <= k; j++)
      s = s.add(this.discount(j));
    return ONE.subtract(this.discount(k)).divide(s).multiply(Q(this.frequency));
  }
  price(spec) {
    const b = spec instanceof Bond ? spec : bond({ frequency: this.frequency, ...spec });
    if (b.frequency !== this.frequency || !b.first.equals(ONE))
      refuse("off-curve", "the bond must pay on the curve's dates");
    return sum2(b.cashflows.map((cf, k) => cf.amount.multiply(this.discount(k + 1))));
  }
  get spots() {
    return this.discountFactors.map((_, k) => this.spot(k + 1));
  }
  get forwards() {
    return this.discountFactors.map((_, k) => this.forward(k, k + 1));
  }
}
function yieldCurve({ spots, discountFactors, frequency = 1 } = {}) {
  if (discountFactors)
    return new YieldCurve(discountFactors, frequency);
  if (!Array.isArray(spots))
    refuse("bad-curve", "give spots or discountFactors");
  return new YieldCurve(spots.map((s, k) => ONE.divide(ONE.add(amount(s).divide(Q(frequency))).pow(k + 1))), frequency);
}
function bootstrap(bonds, { frequency } = {}) {
  const list = bonds.map((b) => ({ price: amount(b.price), bond: bond({ frequency: frequency ?? b.frequency ?? 1, ...b }) })).sort((a, b) => a.bond.periods - b.bond.periods);
  const f = list[0]?.bond.frequency ?? refuse("bad-curve", "give at least one bond");
  const d = [];
  list.forEach(({ price, bond: b }, k) => {
    if (b.periods !== k + 1 || b.frequency !== f || !b.first.equals(ONE))
      refuse("bad-curve", `bootstrapping needs one bond maturing at each of periods 1, 2, 3, … with the same coupon dates; bond ${k + 1} has ${b.periods} period(s)`);
    const known = sum2(d.map((x) => x.multiply(b.couponAmount)));
    d.push(price.subtract(known).divide(b.couponAmount.add(b.redemption)));
  });
  return new YieldCurve(d, f);
}
function immunise({ liability, yield: y, bonds } = {}) {
  if (!Array.isArray(bonds) || bonds.length !== 2)
    refuse("bad-problem", "immunise takes two bonds");
  const [a, b] = bonds.map(bond);
  const f = a.frequency;
  if (b.frequency !== f)
    refuse("bad-problem", "the two bonds pay with the same frequency");
  const L = amount(liability.amount);
  const T = amount(liability.time);
  const n = T.multiply(Q(f));
  if (n.denominator !== 1n)
    refuse("bad-problem", "the liability falls on a coupon date (time × frequency is whole)");
  const x = ONE.add(amount(y).divide(Q(f)));
  const pv = L.divide(x.pow(n.numerator));
  const [da, db] = [a.duration(y), b.duration(y)];
  if (da.macaulay.equals(db.macaulay))
    refuse("bad-problem", "the two bonds have the same duration, so no mix can change it");
  const wa = T.subtract(db.macaulay).divide(da.macaulay.subtract(db.macaulay));
  const weights = [wa, ONE.subtract(wa)];
  const prices = [a.price(y).dirty, b.price(y).dirty];
  if (prices.some((p) => p instanceof RationalInterval))
    refuse("bad-problem", "value the bonds on a coupon date (give periods, not dates)");
  const amounts = weights.map((w) => w.multiply(pv));
  const units = amounts.map((v, k) => v.divide(prices[k]));
  const assets = weights[0].multiply(da.convexity).add(weights[1].multiply(db.convexity));
  const owed = T.multiply(T.add(ONE.divide(Q(f)))).divide(x.multiply(x));
  const surplusAt = (other) => {
    const z = ONE.add(amount(other).divide(Q(f)));
    return units[0].multiply(a.price(other).dirty).add(units[1].multiply(b.price(other).dirty)).subtract(L.divide(z.pow(n.numerator)));
  };
  return { presentValue: pv, weights, amounts, units, durations: [da.macaulay, db.macaulay], convexity: { assets, liability: owed }, immunised: weights.every((w) => w.numerator >= 0n) && assets.compareTo(owed) >= 0, short: weights.some((w) => w.numerator < 0n), surplusAt };
}
// ../shelf/finance/src/scenario.js
class Dual {
  constructor(v, d = ZERO) {
    this.v = v;
    this.d = d;
    this.isDual = true;
  }
  add(o) {
    return A.add(this, amount(o));
  }
  subtract(o) {
    return A.sub(this, amount(o));
  }
  multiply(o) {
    return A.mul(this, amount(o));
  }
  divide(o) {
    return A.div(this, amount(o));
  }
  negate() {
    return new Dual(this.v.negate(), this.d.negate());
  }
  pow(n) {
    return A.pow(this, Number(n));
  }
  compareTo(o) {
    return this.v.compareTo(A.val(amount(o)));
  }
  toString() {
    return this.v.toString();
  }
}
var isD = (x) => x instanceof Dual;
var lift = (x) => isD(x) ? x : new Dual(x, ZERO);
var A = {
  val: (x) => isD(x) ? x.v : x,
  add: (a, b) => isD(a) || isD(b) ? new Dual(lift(a).v.add(lift(b).v), lift(a).d.add(lift(b).d)) : a.add(b),
  sub: (a, b) => isD(a) || isD(b) ? new Dual(lift(a).v.subtract(lift(b).v), lift(a).d.subtract(lift(b).d)) : a.subtract(b),
  mul(a, b) {
    if (!isD(a) && !isD(b))
      return a.multiply(b);
    const [x, y] = [lift(a), lift(b)];
    return new Dual(x.v.multiply(y.v), x.d.multiply(y.v).add(x.v.multiply(y.d)));
  },
  div(a, b) {
    if (!isD(a) && !isD(b))
      return a.divide(b);
    const [x, y] = [lift(a), lift(b)];
    return new Dual(x.v.divide(y.v), x.d.multiply(y.v).subtract(x.v.multiply(y.d)).divide(y.v.multiply(y.v)));
  },
  pow(a, n) {
    if (!isD(a))
      return a.pow(n);
    return n === 0 ? new Dual(ONE, ZERO) : new Dual(a.v.pow(n), a.d.multiply(a.v.pow(n - 1)).multiply(Q(n)));
  },
  neg: (a) => isD(a) ? a.negate() : a.negate(),
  sign: (a) => {
    const n = A.val(a).numerator;
    return n > 0n ? 1 : n < 0n ? -1 : 0;
  },
  cmp: (a, b) => A.val(a).compareTo(A.val(b))
};
var monthLabel = (start, k) => {
  const d = start.addMonths(k);
  return `${String(d.year).padStart(4, "0")}-${String(d.month).padStart(2, "0")}`;
};

class Scenario {
  constructor({ periods, periodsPerYear = 12, start, accounts = [], flows = [], rounding = false, name } = {}) {
    if (!Number.isInteger(periods) || periods < 1 || periods > 2400)
      refuse("bad-scenario", "periods is a whole number from 1 to 2400");
    this.name = name;
    this.periods = periods;
    this.periodsPerYear = periodsPerYear;
    this.start = start === undefined ? null : date(start);
    if (this.start && periodsPerYear !== 12)
      refuse("bad-scenario", "a start month needs monthly periods");
    this.rounding = rounding;
    const when = (x, what) => {
      if (x === undefined || x === null)
        return null;
      if (Number.isInteger(x) && x >= 1)
        return x;
      if (typeof x === "string" && this.start) {
        const d = date(x);
        return (d.year - this.start.year) * 12 + (d.month - this.start.month) + 1;
      }
      return refuse("bad-scenario", `${what} is a period number${this.start ? ' or a month such as "2028-06"' : ""}`);
    };
    const names = new Set;
    this.accounts = accounts.map((a) => {
      if (typeof a.name !== "string" || names.has(a.name))
        refuse("bad-scenario", "each account has its own name");
      names.add(a.name);
      if (a.rates !== undefined && !Array.isArray(a.rates))
        refuse("bad-scenario", "rates is a list of annual rates, one per period");
      return { name: a.name, balance: amount(a.balance ?? 0), rate: amount(a.rate ?? 0), rates: a.rates ? a.rates.map(amount) : null, rateChanges: (a.rateChanges ?? []).map((c) => ({ from: when(c.from, "a rate change"), rate: amount(c.rate) })).sort((p, q) => p.from - q.from) };
    });
    if (!this.accounts.length)
      refuse("bad-scenario", "a scenario has at least one account");
    const known = (n, f) => n === undefined || n === null ? null : names.has(n) ? n : refuse("bad-scenario", `flow "${f}" names an account "${n}" that does not exist`);
    this.flows = flows.map((f, k) => {
      const label = f.name ?? `flow ${k + 1}`;
      const flow = { name: label, amount: amount(f.amount), to: known(f.to, label), from: known(f.from, label), then: known(f.then, label), start: when(f.at ?? f.start, "a flow's start") ?? 1, end: f.at !== undefined ? when(f.at, "at") : when(f.end, "a flow's end"), every: f.every ?? 1, growth: f.growth === undefined ? null : amount(f.growth), index: f.index ? f.index.map(amount) : null, until: f.until ?? null };
      if (f.index !== undefined && !Array.isArray(f.index))
        refuse("bad-scenario", `flow "${label}": index is a list of multipliers, one per period`);
      if (!flow.to && !flow.from)
        refuse("bad-scenario", `flow "${label}" needs an account to come from or go to`);
      if (!Number.isInteger(flow.every) || flow.every < 1)
        refuse("bad-scenario", "every is a whole number of periods");
      if (flow.until !== null && (flow.until !== "paid" || !flow.to))
        refuse("bad-scenario", 'until is "paid", on a flow into an account that is in debt');
      return flow;
    });
  }
  project() {
    const r = this.rounding === false ? (x) => x : ((f) => (x) => isD(x) ? refuse("bad-scenario", "sensitivity needs an unrounded scenario") : f(x))(rounder(this.rounding));
    const m = Q(this.periodsPerYear);
    const bal = Object.fromEntries(this.accounts.map((a) => [a.name, a.balance]));
    const rows = [];
    const sums = { interest: Object.fromEntries(this.accounts.map((a) => [a.name, ZERO])), flows: Object.fromEntries(this.flows.map((f) => [f.name, ZERO])) };
    const minimum = Object.fromEntries(this.accounts.map((a) => [a.name, { balance: a.balance, period: 0 }]));
    let firstNegative = null;
    const net = () => Object.values(bal).reduce((s, x) => A.add(s, x), ZERO);
    const opening = { period: 0, date: this.start ? monthLabel(this.start, -1) : null, balances: { ...bal }, interest: {}, flows: {}, netWorth: net() };
    for (let k = 1;k <= this.periods; k++) {
      const row = { period: k, date: this.start ? monthLabel(this.start, k - 1) : null, interest: {}, flows: {} };
      for (const a of this.accounts) {
        let rate = a.rate;
        for (const c of a.rateChanges)
          if (c.from <= k)
            rate = c.rate;
        if (a.rates && k <= a.rates.length)
          rate = a.rates[k - 1];
        const interest = r(A.mul(bal[a.name], A.div(rate, m)));
        bal[a.name] = A.add(bal[a.name], interest);
        row.interest[a.name] = interest;
        sums.interest[a.name] = A.add(sums.interest[a.name], interest);
      }
      for (const f of this.flows) {
        if (k < f.start || f.end !== null && k > f.end || (k - f.start) % f.every !== 0)
          continue;
        let x = f.amount;
        if (f.growth !== null)
          x = A.mul(x, A.pow(A.add(ONE, f.growth), Math.floor((k - f.start) / this.periodsPerYear)));
        if (f.index && k <= f.index.length) {
          if (f.index[k - 1].numerator === 0n)
            continue;
          x = A.mul(x, f.index[k - 1]);
        }
        x = r(x);
        let into = f.to;
        let spill = null;
        if (f.until === "paid") {
          const owed = A.neg(bal[f.to]);
          if (A.sign(owed) <= 0) {
            if (!f.then)
              continue;
            into = f.then;
          } else if (A.cmp(x, owed) > 0) {
            if (f.then)
              spill = A.sub(x, owed);
            if (!f.then)
              x = owed;
          }
        }
        if (f.from)
          bal[f.from] = A.sub(bal[f.from], x);
        if (spill) {
          bal[into] = A.add(bal[into], A.sub(x, spill));
          bal[f.then] = A.add(bal[f.then], spill);
        } else if (into)
          bal[into] = A.add(bal[into], x);
        row.flows[f.name] = x;
        sums.flows[f.name] = A.add(sums.flows[f.name], x);
      }
      row.balances = { ...bal };
      row.netWorth = net();
      for (const a of this.accounts) {
        if (A.cmp(bal[a.name], minimum[a.name].balance) < 0)
          minimum[a.name] = { balance: bal[a.name], period: k };
        if (firstNegative === null && A.sign(bal[a.name]) < 0 && A.sign(a.balance) >= 0)
          firstNegative = { account: a.name, period: k, date: row.date };
      }
      rows.push(row);
    }
    return { name: this.name, opening, rows, final: { ...bal }, netWorth: net(), minimum, firstNegative, totals: sums, accounts: this.accounts.map((a) => a.name) };
  }
}
var scenario = (spec) => spec instanceof Scenario ? spec : new Scenario(spec);
function compare(scenarios, { measure = (p) => p.netWorth } = {}) {
  const entries = Object.entries(scenarios);
  if (entries.length < 2)
    refuse("bad-comparison", "compare at least two scenarios");
  const runs = entries.map(([name, s]) => ({ name, projection: scenario(s).project() }));
  const rows = runs.map(({ name, projection }) => ({ name, outcome: measure(projection), netWorth: projection.netWorth, firstNegative: projection.firstNegative, lowest: Object.entries(projection.minimum).reduce((m, [account, v]) => m === null || v.balance.compareTo(m.balance) < 0 ? { account, ...v } : m, null) }));
  rows.forEach((row) => row.difference = row.outcome.subtract(rows[0].outcome));
  const best = rows.reduce((b, row) => row.outcome.compareTo(b.outcome) > 0 ? row : b).name;
  const series = Object.fromEntries(runs.map(({ name, projection }) => [name, [projection.opening.netWorth, ...projection.rows.map((x) => x.netWorth)]]));
  const crossovers = [];
  for (let i = 0;i < runs.length; i++) {
    for (let j = i + 1;j < runs.length; j++) {
      const [a, b] = [series[runs[i].name], series[runs[j].name]];
      let last = 0;
      for (let k = 0;k < Math.min(a.length, b.length); k++) {
        const s = a[k].compareTo(b[k]);
        if (s !== 0 && last !== 0 && Math.sign(s) !== last)
          crossovers.push({ period: k, ahead: s > 0 ? runs[i].name : runs[j].name, behind: s > 0 ? runs[j].name : runs[i].name });
        if (s !== 0)
          last = Math.sign(s);
      }
    }
  }
  return { rows, best, series, crossovers };
}
function sensitivity(build, inputs, { measure = (p) => p.netWorth } = {}) {
  const names = Object.keys(inputs);
  const values = Object.fromEntries(names.map((n) => [n, amount(inputs[n])]));
  const run = (active) => {
    const duals = Object.fromEntries(names.map((n) => [n, new Dual(values[n], n === active ? ONE : ZERO)]));
    return lift(measure(scenario(build(duals)).project()));
  };
  const base = run(null).v;
  const rows = names.map((n) => {
    const d = run(n).d;
    const perPercent = d.multiply(values[n]).divide(Q(100));
    return { input: n, value: values[n], derivative: d, perPercent, elasticity: base.numerator === 0n ? null : d.multiply(values[n]).divide(base) };
  });
  const abs = (q) => q.numerator < 0n ? q.negate() : q;
  rows.sort((a, b) => abs(b.perPercent).compareTo(abs(a.perPercent)));
  return { base, rows, most: rows[0]?.input ?? null };
}
// ../shelf/finance/src/uncertain.js
var GRID = 8;
var fromFloat = (x, places = GRID) => {
  if (!Number.isFinite(x))
    refuse("bad-draw", `a draw came out as ${x}`);
  const scale = 10 ** places;
  return new Rational(BigInt(Math.round(x * scale)), 10n ** BigInt(places));
};
var drawOf = (dist, rng, what) => {
  if (!dist || typeof dist.sample !== "function")
    refuse("bad-process", `${what} needs a distribution with sample(rng), such as normal("7%", "15%") from @ratmath/stats`);
  const x = dist.sample(rng);
  if (x instanceof Rational)
    return x;
  if (typeof x === "bigint")
    return new Rational(x);
  return fromFloat(Number(x));
};
var whole2 = (n, what, min = 0) => Number.isInteger(n) && n >= min ? n : refuse("bad-argument", `${what} is a whole number${min ? ` from ${min}` : ""}`);
function perPeriod(R, m) {
  const g = ONE.add(R);
  if (g.numerator <= 0n)
    refuse("bad-draw", `a return of ${show(R, 4)} would leave less than nothing`);
  if (m === 1)
    return g;
  return ONE.add(fromFloat(g.toNumber() ** (1 / m) - 1));
}

class Process {
  constructor(name, make, info = {}) {
    this.name = name;
    this.make = make;
    Object.assign(this, info);
  }
  path(rng, periods, periodsPerYear = 12) {
    const r = typeof rng === "object" && rng ? rng : rng2(rng ?? 1);
    const out = this.make(r, whole2(periods, "periods", 1), whole2(periodsPerYear, "periodsPerYear", 1));
    if (out.length !== periods)
      throw new Error(`process ${this.name} gave ${out.length} factors for ${periods} periods`);
    return out;
  }
  rates(rng, periods, periodsPerYear = 12) {
    const m = Q(periodsPerYear);
    return this.path(rng, periods, periodsPerYear).map((g) => g.subtract(ONE).multiply(m));
  }
  toString() {
    return this.name;
  }
}
var yearly = (name, drawYear, info) => new Process(name, (rng, periods, m) => {
  const out = [];
  for (let year = 0;out.length < periods; year++) {
    const f = perPeriod(drawYear(rng, year), m);
    for (let j = 0;j < m && out.length < periods; j++)
      out.push(f);
  }
  return out;
}, info);
var processes = Object.freeze({
  fixed(rate) {
    const R = amount(rate);
    return yearly(`fixed(${R})`, () => R, { kind: "fixed", rate: R });
  },
  independent(dist) {
    return yearly(`independent(${dist})`, (rng) => drawOf(dist, rng, "independent"), { kind: "independent", dist });
  },
  choice(values, weights) {
    const v = values.map(amount);
    const w = (weights ?? v.map(() => 1)).map(amount);
    if (w.length !== v.length || !v.length)
      refuse("bad-process", "choice needs as many weights as values");
    const total = w.reduce((a, b) => a.add(b), ZERO);
    const den = w.reduce((d, x) => lcm(d, x.denominator), total.denominator);
    const ticks = w.map((x) => x.multiply(new Rational(den)).numerator);
    const all = total.multiply(new Rational(den)).numerator;
    return yearly(`choice(${v.join(", ")})`, (rng) => {
      let u = rng.int(all);
      for (let i = 0;i < v.length; i++) {
        if (u < ticks[i])
          return v[i];
        u -= ticks[i];
      }
      return v[v.length - 1];
    }, { kind: "choice", values: v, weights: w });
  },
  sequence(returns) {
    const r = returns.map(amount);
    if (!r.length)
      refuse("bad-process", "sequence needs at least one return");
    return yearly(`sequence(${r.length} years)`, (rng, year) => r[Math.min(year, r.length - 1)], { kind: "sequence", returns: r });
  },
  resample(history, { block = 1 } = {}) {
    const h = history.map(amount);
    whole2(block, "block", 1);
    if (h.length < block)
      refuse("bad-process", "the history is shorter than one block");
    return new Process(`resample(${h.length} years, block ${block})`, (rng, periods, m) => {
      const years = [];
      while (years.length * m < periods) {
        const s = rng.int(h.length - block + 1);
        for (let j = 0;j < block; j++)
          years.push(h[s + j]);
      }
      const out = [];
      for (const R of years) {
        const f = perPeriod(R, m);
        for (let j = 0;j < m && out.length < periods; j++)
          out.push(f);
      }
      return out;
    }, { kind: "resample", history: h, block });
  },
  gbm({ drift, volatility }) {
    const mu = amount(drift).toNumber();
    const sigma = amount(volatility).toNumber();
    if (sigma < 0)
      refuse("bad-process", "volatility is not negative");
    const Z = normal2(0, 1);
    return new Process(`gbm(${drift}, ${volatility})`, (rng, periods, m) => {
      const dt = 1 / m;
      const out = [];
      for (let k = 0;k < periods; k++)
        out.push(ONE.add(fromFloat(Math.expm1((mu - sigma * sigma / 2) * dt + sigma * Math.sqrt(dt) * Z.sample(rng)))));
      return out;
    }, { kind: "gbm", drift: amount(drift), volatility: amount(volatility) });
  },
  walk({ start, step, min = "-1", max = "1" }) {
    const [r0, lo, hi] = [amount(start), amount(min), amount(max)];
    return new Process(`walk(${r0})`, (rng, periods, m) => {
      const out = [];
      let r = r0;
      for (let k = 0;k < periods; k++) {
        if (k > 0 && k % m === 0) {
          r = r.add(drawOf(step, rng, "walk"));
          if (r.compareTo(lo) < 0)
            r = lo;
          if (r.compareTo(hi) > 0)
            r = hi;
        }
        out.push(ONE.add(r.divide(Q(m))));
      }
      return out;
    }, { kind: "walk", start: r0, step, min: lo, max: hi });
  },
  meanReverting({ start, mean, speed, volatility, floor = null }) {
    const [r0, th, a, s] = [start, mean, speed, volatility].map((x) => amount(x).toNumber());
    const fl = floor === null ? -Infinity : amount(floor).toNumber();
    const Z = normal2(0, 1);
    return new Process(`meanReverting(${start} → ${mean})`, (rng, periods, m) => {
      const dt = 1 / m;
      const out = [];
      let r = r0;
      for (let k = 0;k < periods; k++) {
        out.push(ONE.add(fromFloat(r * dt)));
        r = Math.max(fl, r + a * (th - r) * dt + s * Math.sqrt(dt) * Z.sample(rng));
      }
      return out;
    }, { kind: "meanReverting", start: amount(start), mean: amount(mean), speed: amount(speed), volatility: amount(volatility) });
  }
});
function lcm(a, b) {
  const g = (x, y) => y === 0n ? x : g(y, x % y);
  return a / g(a, b) * b;
}
function eventIndex(e, rng, periods, m) {
  const p = amount(e.probability);
  if (p.numerator < 0n || p.compareTo(ONE) > 0)
    refuse("bad-event", `event "${e.name}": a probability is between 0 and 1`);
  const per = e.per ?? "year";
  if (per !== "year" && per !== "period")
    refuse("bad-event", 'per is "year" or "period"');
  const hit = () => rng.bool(p);
  const size = () => e.amount !== undefined && typeof e.amount?.sample === "function" ? round(drawOf(e.amount, rng, "an event amount"), { places: 2 }) : ONE;
  const out = new Array(periods).fill(ZERO);
  const start = (e.start ?? 1) - 1;
  const end = Math.min(periods, e.end ?? periods);
  let happened = false;
  if (per === "period") {
    for (let k = start;k < end && !(e.once && happened); k++)
      if (hit())
        out[k] = size(), happened = true;
  } else {
    for (let y = Math.floor(start / m);y * m < end && !(e.once && happened); y++) {
      if (!hit())
        continue;
      const k = Math.max(start, y * m) + rng.int(Math.min(m, end - Math.max(start, y * m)));
      out[k] = size();
      happened = true;
    }
  }
  return out;
}
function concrete(spec, paths, inflationIndex, indexed, events, rng, rounding) {
  const m = spec.periodsPerYear ?? 12;
  const periods = spec.periods;
  const accounts = (spec.accounts ?? []).map((a) => paths[a.name] ? { ...a, rates: paths[a.name] } : a);
  const flows = (spec.flows ?? []).map((f) => inflationIndex && indexed.has(f.name ?? "") ? { ...f, index: inflationIndex } : f);
  for (const e of events) {
    const idx = eventIndex(e, rng.fork(`event ${e.name}`), periods, m);
    const amt = e.amount !== undefined && typeof e.amount?.sample === "function" ? ONE : amount(e.amount);
    flows.push({ name: e.name, amount: amt, from: e.from, to: e.to, index: inflationIndex && e.indexed ? idx.map((x, k) => x.multiply(inflationIndex[k])) : idx });
  }
  return new Scenario({ ...spec, accounts, flows, rounding });
}
var KEEP = (p) => p.netWorth;

class Simulation {
  constructor(fields) {
    Object.assign(this, fields);
    this.kind = "simulated";
    Object.freeze(this);
  }
  quantile(p) {
    return nearestRank(this.sorted, amount(p));
  }
  toString() {
    const pct = this.percentiles;
    return `${this.name ?? "simulation"}: ${this.runs} runs, seed ${JSON.stringify(this.seed)}; median ${show(pct[50] ?? this.quantile("1/2"), 2)}, mean ${show(this.mean, 2)} ± ${show(this.standardError, 2)}; ruin ${show(this.ruin.rate, 4)} [${show(this.ruin.interval.low, 4)}, ${show(this.ruin.interval.high, 4)}]`;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
}
function nearestRank(sorted, p) {
  const n = sorted.length;
  if (p.numerator < 0n || p.compareTo(ONE) > 0)
    refuse("bad-argument", "a quantile is between 0 and 1");
  const r = p.multiply(Q(n));
  let k = Number(r.numerator / r.denominator) + (r.denominator === 1n ? 0 : 1);
  return sorted[Math.min(n, Math.max(1, k)) - 1];
}
var cmpQ = (a, b) => a.compareTo(b);
function simulate(spec, { returns = {}, inflation = null, indexed = [], events = [], runs = 1000, seed = 1, rounding, measure = KEEP, ruin = null, level = "0.95", percentiles = [5, 25, 50, 75, 95], track = "netWorth", name } = {}) {
  if (spec instanceof Scenario)
    refuse("bad-argument", "simulate takes the scenario's description (the object you would pass to scenario), so it can write the paths in");
  const R = whole2(runs, "runs", 1);
  const m = spec.periodsPerYear ?? 12;
  const periods = whole2(spec.periods, "periods", 1);
  for (const [acct, proc] of Object.entries(returns)) {
    if (!(proc instanceof Process))
      refuse("bad-process", `returns.${acct} is not a process (use processes.gbm, processes.independent, …)`);
    if (!(spec.accounts ?? []).some((a) => a.name === acct))
      refuse("bad-process", `returns names an account "${acct}" that the scenario does not have`);
  }
  if (inflation !== null && !(inflation instanceof Process))
    refuse("bad-process", "inflation is a process");
  const ix = new Set(indexed);
  for (const f of ix)
    if (!(spec.flows ?? []).some((g) => g.name === f))
      refuse("bad-process", `indexed names a flow "${f}" that the scenario does not have`);
  const rule = rounding !== undefined ? rounding : spec.rounding !== undefined && spec.rounding !== false ? spec.rounding : 2;
  const base = rng2(seed);
  const outcomes = [];
  const real = [];
  const series = Array.from({ length: periods + 1 }, () => []);
  let ruined = 0;
  const ruinTimes = [];
  for (let i = 0;i < R; i++) {
    const rng = base.fork(`run ${i}`);
    const paths = {};
    for (const [acct, proc] of Object.entries(returns))
      paths[acct] = proc.rates(rng.fork(`returns ${acct}`), periods, m);
    let index = null;
    if (inflation) {
      const g = inflation.path(rng.fork("inflation"), periods, m);
      index = [];
      let acc = ONE;
      for (const f of g)
        index.push(acc = rule === false ? acc.multiply(f) : round(acc.multiply(f), { places: GRID }));
    }
    const flowIndex = index ? [ONE, ...index.slice(0, -1)] : null;
    const proj = concrete(spec, paths, flowIndex, ix, events, rng, rule).project();
    const out = measure(proj);
    outcomes.push(out);
    if (index)
      real.push(out.divide(index[index.length - 1]));
    const bad = ruin ? ruin(proj) : proj.firstNegative !== null;
    if (bad) {
      ruined++;
      if (proj.firstNegative)
        ruinTimes.push(proj.firstNegative.period);
    }
    const pick = (row) => track === "netWorth" ? row.netWorth : row.balances[track];
    series[0].push(pick(proj.opening));
    proj.rows.forEach((row, k) => series[k + 1].push(pick(row)));
  }
  const sorted = [...outcomes].sort(cmpQ);
  const mean = outcomes.reduce((a, b) => a.add(b), ZERO).divide(Q(R));
  const se = R > 1 ? sqrt2(variance2(outcomes).divide(Q(R)), 40) : null;
  const ps = percentiles.map((p) => amount(p));
  const pctOf = (xs) => Object.fromEntries(ps.map((p) => [p.toString(), nearestRank(xs, p.divide(Q(100)))]));
  const bands = series.map((xs, k) => ({ period: k, ...pctOf([...xs].sort(cmpQ)) }));
  const ci = proportionInterval2(ruined, R, { level });
  return new Simulation({
    name,
    seed,
    runs: R,
    rounding: rule,
    outcomes,
    sorted,
    mean,
    standardError: se,
    percentiles: pctOf(sorted),
    ruin: new SimulatedRate2({ rate: Q(ruined, R), hits: ruined, runs: R, seed, interval: { low: ci.low, high: ci.high, level: ci.level } }),
    ruinTimes,
    bands,
    real: index_or_null(real, R)
  });
}
var index_or_null = (real, R) => real.length === R ? Object.freeze({ outcomes: real, mean: real.reduce((a, b) => a.add(b), ZERO).divide(Q(R)), median: nearestRank([...real].sort(cmpQ), Q(1, 2)) }) : null;
function sequenceRisk(spec, { account, returns, shuffles = 0, seed = 1, measure = KEEP } = {}) {
  const r = returns.map(amount);
  const m = spec.periodsPerYear ?? 12;
  if (!(spec.accounts ?? []).some((a) => a.name === account))
    refuse("bad-argument", `the scenario has no account "${account}"`);
  if (spec.periods > r.length * m)
    refuse("bad-argument", `${r.length} annual returns cover ${r.length * m} periods; the scenario has ${spec.periods}`);
  const orders = [
    ["as given", r],
    ["reversed", [...r].reverse()],
    ["best first", [...r].sort((a, b) => b.compareTo(a))],
    ["worst first", [...r].sort((a, b) => a.compareTo(b))]
  ];
  const g = rng2(seed);
  for (let i = 0;i < shuffles; i++)
    orders.push([`shuffle ${i + 1}`, g.fork(`shuffle ${i}`).shuffle(r)]);
  const rows = orders.map(([label, seq]) => {
    const rates = processes.sequence(seq).rates(null, spec.periods, m);
    const proj = new Scenario({ ...spec, accounts: spec.accounts.map((a) => a.name === account ? { ...a, rates } : a) }).project();
    return { order: label, returns: seq, outcome: measure(proj), firstNegative: proj.firstNegative };
  });
  const outs = rows.map((x) => x.outcome);
  const hi = outs.reduce((a, b) => b.compareTo(a) > 0 ? b : a);
  const lo = outs.reduce((a, b) => b.compareTo(a) < 0 ? b : a);
  return { rows, best: rows.find((x) => x.outcome.equals(hi)).order, worst: rows.find((x) => x.outcome.equals(lo)).order, spread: hi.subtract(lo), orderMatters: !hi.equals(lo) };
}
// ../shelf/finance/src/portfolio.js
var point2 = (q) => new RationalInterval(q, q);
var sqrtQ = (q, bits = 80) => {
  if (q.numerator < 0n)
    refuse("domain", "a negative variance");
  const r = enclose2.sqrt(point2(q), bits);
  return r.low.equals(r.high) ? r.low : r;
};
var dot = (a, b) => a.reduce((s, x, i) => s.add(x.multiply(b[i])), ZERO);
var matVec = (M, v) => M.map((row) => dot(row, v));
function solveExact(M, b) {
  const n = M.length;
  const A = M.map((row, i) => [...row, b[i]]);
  for (let c = 0;c < n; c++) {
    const p = A.findIndex((row, r) => r >= c && row[c].numerator !== 0n);
    if (p < 0)
      return null;
    [A[c], A[p]] = [A[p], A[c]];
    const inv = ONE.divide(A[c][c]);
    for (let j = c;j <= n; j++)
      A[c][j] = A[c][j].multiply(inv);
    for (let r = 0;r < n; r++) {
      if (r === c || A[r][c].numerator === 0n)
        continue;
      const f = A[r][c];
      for (let j = c;j <= n; j++)
        A[r][j] = A[r][j].subtract(f.multiply(A[c][j]));
    }
  }
  return A.map((row) => row[n]);
}
function returnsFrom(prices) {
  const p = prices.map(amount);
  if (p.length < 2)
    refuse("bad-data", "returns need at least two prices");
  if (p.some((x) => x.numerator <= 0n))
    refuse("bad-data", "prices are positive");
  return p.slice(1).map((x, k) => x.divide(p[k]).subtract(ONE));
}
var matrixOf = (cov, n) => {
  const S = cov.map((row) => row.map(amount));
  if (S.length !== n || S.some((row) => row.length !== n))
    refuse("bad-data", `the covariance matrix is ${n} by ${n}`);
  for (let i = 0;i < n; i++)
    for (let j = 0;j < i; j++)
      if (!S[i][j].equals(S[j][i]))
        refuse("bad-data", "the covariance matrix is symmetric");
  return S;
};

class Portfolio {
  constructor({ names, means, covariance, returns, riskFree = null }) {
    if (returns) {
      const R = returns.map((r) => r.map(amount));
      if (R.length < 1 || R.some((r) => r.length !== R[0].length || r.length < 2))
        refuse("bad-data", "each asset has the same number of returns, at least two");
      means = R.map((r) => mean2(r));
      covariance = R.map((a) => R.map((b) => covariance2(a, b)));
      this.returns = R;
    }
    if (!means || !covariance)
      refuse("bad-data", "a portfolio needs means and a covariance matrix, or returns");
    this.means = means.map(amount);
    this.n = this.means.length;
    this.covariance = matrixOf(covariance, this.n);
    this.names = names ?? this.means.map((_, i) => `asset ${i + 1}`);
    this.riskFree = riskFree === null ? null : amount(riskFree);
    this._inv = null;
  }
  _weights(w) {
    const x = w.map(amount);
    if (x.length !== this.n)
      refuse("bad-weights", `give ${this.n} weights`);
    return x;
  }
  expectedReturn(w) {
    return dot(this._weights(w), this.means);
  }
  variance(w) {
    const x = this._weights(w);
    return dot(x, matVec(this.covariance, x));
  }
  risk(w, { bits = 80 } = {}) {
    return sqrtQ(this.variance(w), bits);
  }
  constants() {
    if (this._inv)
      return this._inv;
    const ones = this.means.map(() => ONE);
    const a = solveExact(this.covariance, ones);
    const b = solveExact(this.covariance, this.means);
    if (!a || !b)
      refuse("singular", "the covariance matrix is singular: some mix of the assets has no risk");
    const A = dot(ones, a);
    const B = dot(ones, b);
    const C = dot(this.means, b);
    const D = A.multiply(C).subtract(B.multiply(B));
    this._inv = { invOnes: a, invMeans: b, A, B, C, D };
    return this._inv;
  }
  minimumVariance() {
    const { invOnes, A, B } = this.constants();
    const w = invOnes.map((x) => x.divide(A));
    return this._report(w, { expectedReturn: B.divide(A), variance: ONE.divide(A) });
  }
  frontier(target) {
    const m = amount(target);
    const { invOnes, invMeans, A, B, C, D } = this.constants();
    if (D.numerator === 0n)
      refuse("degenerate", "every asset has the same expected return: the frontier is a single point");
    const lam = C.subtract(B.multiply(m)).divide(D);
    const gam = A.multiply(m).subtract(B).divide(D);
    const w = invOnes.map((x, i) => lam.multiply(x).add(gam.multiply(invMeans[i])));
    const v = A.multiply(m).multiply(m).subtract(Q(2).multiply(B).multiply(m)).add(C).divide(D);
    return this._report(w, { expectedReturn: m, variance: v });
  }
  frontierLongOnly(target) {
    const m = amount(target);
    const n = this.n;
    if (n > 12)
      refuse("too-large", "the long-only frontier tries every set of assets; 12 assets at most");
    const lo = this.means.reduce((a, b) => b.compareTo(a) < 0 ? b : a);
    const hi = this.means.reduce((a, b) => b.compareTo(a) > 0 ? b : a);
    if (m.compareTo(lo) < 0 || m.compareTo(hi) > 0)
      refuse("infeasible", `with no short sales the expected return lies between ${lo} and ${hi}`);
    const S2 = this.covariance.map((row) => row.map((x) => x.multiply(Q(2))));
    let best = null;
    for (let mask = 1;mask < 1 << n; mask++) {
      const idx = [];
      for (let i = 0;i < n; i++)
        if (mask & 1 << i)
          idx.push(i);
      const k = idx.length;
      const M = [];
      for (const i of idx)
        M.push([...idx.map((j) => S2[i][j]), ONE.negate(), this.means[i].negate()]);
      M.push([...idx.map(() => ONE), ZERO, ZERO]);
      M.push([...idx.map((j) => this.means[j]), ZERO, ZERO]);
      const rhs = [...idx.map(() => ZERO), ONE, m];
      let sol = solveExact(M, rhs);
      let gammaFree = false;
      if (!sol) {
        const M2 = M.slice(0, k + 1).map((row) => row.slice(0, k + 1));
        if (!idx.every((j) => this.means[j].equals(m)))
          continue;
        const s2 = solveExact(M2, rhs.slice(0, k + 1));
        if (!s2)
          continue;
        sol = [...s2, ZERO];
        gammaFree = true;
      }
      const wS = sol.slice(0, k);
      if (wS.some((x) => x.numerator < 0n))
        continue;
      const [lam, gam] = [sol[k], sol[k + 1]];
      const w = new Array(n).fill(ZERO);
      idx.forEach((j, t) => w[j] = wS[t]);
      const g = matVec(S2, w);
      const ok = gammaFree ? null : idx.length === n || g.every((x, j) => mask & 1 << j || x.subtract(lam).subtract(gam.multiply(this.means[j])).numerator >= 0n);
      if (ok === false)
        continue;
      const v = this.variance(w);
      if (ok === true)
        return this._report(w, { expectedReturn: m, variance: v, support: idx.filter((j) => w[j].numerator !== 0n).map((j) => this.names[j]), certificate: { lambda: lam, gamma: gam } });
      if (!best || v.compareTo(best.v) < 0)
        best = { w, v, idx };
    }
    if (best)
      return this._report(best.w, { expectedReturn: m, variance: best.v, support: best.idx.filter((j) => best.w[j].numerator !== 0n).map((j) => this.names[j]), certificate: null });
    refuse("infeasible", "no long-only portfolio has that expected return");
  }
  tangency(riskFree = this.riskFree) {
    if (riskFree === null)
      refuse("bad-argument", "the tangency portfolio needs a risk-free rate");
    const r = amount(riskFree);
    const excess = this.means.map((x) => x.subtract(r));
    const z = solveExact(this.covariance, excess);
    if (!z)
      refuse("singular", "the covariance matrix is singular");
    const s = z.reduce((a, b) => a.add(b), ZERO);
    if (s.numerator === 0n)
      refuse("degenerate", "no tangency portfolio: the risk-free rate equals the minimum-variance portfolio's return");
    const w = z.map((x) => x.divide(s));
    const sharpe2 = dot(excess, z);
    return this._report(w, { sharpeSquared: sharpe2, sharpe: sqrtQ(sharpe2), riskFree: r });
  }
  _report(w, extra) {
    const out = { weights: Object.fromEntries(this.names.map((nm, i) => [nm, w[i]])), w, expectedReturn: this.expectedReturn(w), variance: this.variance(w), ...extra };
    out.risk = sqrtQ(out.variance);
    return out;
  }
}
var portfolio = (spec) => new Portfolio(spec);
function capm({ asset, market, riskFree = 0, marketReturn = null }) {
  const a = asset.map(amount);
  const mk = market.map(amount);
  if (a.length !== mk.length || a.length < 2)
    refuse("bad-data", "asset and market returns are paired, at least two of each");
  const r = amount(riskFree);
  const vm = variance2(mk);
  if (vm.numerator === 0n)
    refuse("bad-data", "the market's returns do not vary");
  const beta = covariance2(a, mk).divide(vm);
  const em = marketReturn === null ? mean2(mk) : amount(marketReturn);
  const required = r.add(beta.multiply(em.subtract(r)));
  const alpha = mean2(a).subtract(r.add(beta.multiply(mean2(mk).subtract(r))));
  return { beta, alpha, required, marketPremium: em.subtract(r), riskFree: r };
}
// ../shelf/finance/src/options.js
var isIv = (x) => x instanceof RationalInterval;
var I = (x) => isIv(x) ? x : new RationalInterval(amount(x), amount(x));
var add = (a, b) => I(a).add(I(b));
var sub = (a, b) => I(a).subtract(I(b));
var mul = (a, b) => I(a).multiply(I(b));
var div = (a, b) => I(a).divide(I(b));
var tight = (iv) => iv.low.equals(iv.high) ? iv.low : iv;
var max0 = (x) => x.numerator < 0n ? ZERO : x;
var LEG_TYPES = new Set(["call", "put", "stock", "bond"]);
function strategy(legs) {
  const L = legs.map((l) => {
    if (!LEG_TYPES.has(l.type))
      refuse("bad-leg", `a leg is a call, put, stock or bond, not ${l.type}`);
    return { type: l.type, strike: l.strike === undefined ? null : amount(l.strike), premium: amount(l.premium ?? 0), quantity: amount(l.quantity ?? 1) };
  });
  for (const l of L)
    if ((l.type === "call" || l.type === "put" || l.type === "bond") && l.strike === null)
      refuse("bad-leg", `a ${l.type} needs a strike`);
  const one = (l, S) => l.type === "call" ? max0(S.subtract(l.strike)) : l.type === "put" ? max0(l.strike.subtract(S)) : l.type === "stock" ? S : l.strike;
  const payoff = (s) => {
    const S = amount(s);
    return L.reduce((acc, l) => acc.add(l.quantity.multiply(one(l, S))), ZERO);
  };
  const cost = L.reduce((acc, l) => acc.add(l.quantity.multiply(l.premium)), ZERO);
  const profit = (s) => payoff(s).subtract(cost);
  const kinks = [...new Set(L.filter((l) => l.type === "call" || l.type === "put").map((l) => l.strike.toString()))].map(amount).sort((a, b) => a.compareTo(b));
  const pts = [ZERO, ...kinks.filter((k) => k.numerator > 0n)];
  const breakEvens = [];
  const slopeAfter = (x) => profit(x.add(ONE)).subtract(profit(x));
  for (let i = 0;i < pts.length; i++) {
    const a = pts[i];
    const pa = profit(a);
    if (pa.numerator === 0n && !breakEvens.some((z) => z.equals(a)))
      breakEvens.push(a);
    const b = pts[i + 1] ?? null;
    const slope = b ? profit(b).subtract(pa).divide(b.subtract(a)) : slopeAfter(a);
    if (slope.numerator === 0n)
      continue;
    const z = a.subtract(pa.divide(slope));
    if (z.compareTo(a) > 0 && (b === null || z.compareTo(b) < 0))
      breakEvens.push(z);
  }
  const values = pts.map(profit);
  const lastSlope = slopeAfter(pts[pts.length - 1]);
  const maxProfit = lastSlope.numerator > 0n ? null : values.reduce((m, v) => v.compareTo(m) > 0 ? v : m);
  const minV = values.reduce((m, v) => v.compareTo(m) < 0 ? v : m);
  const maxLoss = lastSlope.numerator < 0n ? null : minV.numerator < 0n ? minV.negate() : ZERO;
  return { legs: L, cost, payoff, profit, kinks, breakEvens: breakEvens.sort((a, b) => a.compareTo(b)), maxProfit, maxLoss };
}
function discount(rate, time, compounding, bits) {
  const r = amount(rate);
  const t = amount(time);
  if (compounding === "continuous")
    return tight(enclose2.exp(I(r.multiply(t).negate()), bits));
  if (compounding !== "annual")
    refuse("bad-argument", 'compounding is "continuous" or "annual"');
  if (t.denominator !== 1n)
    refuse("bad-argument", "annual compounding here takes a whole number of years");
  return ONE.divide(ONE.add(r).pow(t.numerator));
}
function parity({ call, put, spot, strike, rate, time, compounding = "continuous", bits = 80 }) {
  const df = discount(rate, time, compounding, bits);
  const pv = mul(amount(strike ?? 0), df);
  const missing = ["call", "put", "spot", "strike"].filter((k) => ({ call, put, spot, strike })[k] === undefined);
  if (missing.length > 1)
    refuse("bad-argument", "give at least three of call, put, spot and strike");
  const [C, P, S] = [call, put, spot].map((x) => x === undefined ? null : isIv(x) ? tight(x) : amount(x));
  if (missing[0] === "call")
    return { call: tight(add(P, sub(S, pv))) };
  if (missing[0] === "put")
    return { put: tight(sub(C, sub(S, pv))) };
  if (missing[0] === "spot")
    return { spot: tight(add(sub(C, P), pv)) };
  if (missing[0] === "strike")
    return { strike: tight(div(sub(S, sub(C, P)), df)) };
  const gap = tight(sub(sub(C, P), sub(S, pv)));
  const holds = isIv(gap) ? gap.containsZero() ? null : false : gap.numerator === 0n;
  return { gap, holds };
}
function binomialTree({ spot, strike, steps, type = "call", style = "european", up, down, growth, volatility, time, rate, places = 8, keepTree = false, float = false }) {
  const S = amount(spot);
  const K = amount(strike);
  if (!Number.isInteger(steps) || steps < 1 || steps > 1e5)
    refuse("bad-argument", "steps is a whole number from 1 to 100000");
  if (!float && steps > 2000)
    refuse("too-large", "an exact tree is limited to 2000 steps (its fractions grow with every step); use float: true for a quick preview");
  if (type !== "call" && type !== "put")
    refuse("bad-argument", 'type is "call" or "put"');
  if (style !== "european" && style !== "american")
    refuse("bad-argument", 'style is "european" or "american"');
  let rounded = false;
  if (up === undefined) {
    if (volatility === undefined || time === undefined || rate === undefined)
      refuse("bad-argument", "give up, down and growth, or volatility, time and rate");
    const dt = amount(time).divide(Q(steps));
    const sig = amount(volatility);
    const u = enclose2.exp(enclose2.sqrt(I(sig.multiply(sig).multiply(dt)), 96), 96);
    up = round(u.low, { places });
    down = ONE.divide(up);
    growth = round(enclose2.exp(I(amount(rate).multiply(dt)), 96).low, { places });
    rounded = true;
  }
  const [u, d, g] = [amount(up), amount(down ?? ONE.divide(amount(up))), amount(growth)];
  if (!(d.compareTo(g) < 0 && g.compareTo(u) < 0))
    refuse("arbitrage", `the tree needs down < growth < up; here ${d}, ${g}, ${u}`);
  const p = g.subtract(d).divide(u.subtract(d));
  if (float)
    return floatTree({ S: S.toNumber(), K: K.toNumber(), u: u.toNumber(), d: d.toNumber(), g: g.toNumber(), p: p.toNumber(), steps, type, style, rounded });
  const q = ONE.subtract(p);
  const pay = (s) => type === "call" ? max0(s.subtract(K)) : max0(K.subtract(s));
  const upPow = [ONE];
  const downPow = [ONE];
  for (let k = 1;k <= steps; k++) {
    upPow.push(upPow[k - 1].multiply(u));
    downPow.push(downPow[k - 1].multiply(d));
  }
  const priceAt = (i, j) => S.multiply(upPow[j]).multiply(downPow[i - j]);
  let V = Array.from({ length: steps + 1 }, (_, j) => pay(priceAt(steps, j)));
  const tree = keepTree ? [V] : null;
  const exercise = [];
  let delta = null;
  for (let i = steps - 1;i >= 0; i--) {
    const next = new Array(i + 1);
    for (let j = 0;j <= i; j++) {
      let v = p.multiply(V[j + 1]).add(q.multiply(V[j])).divide(g);
      if (style === "american") {
        const now = pay(priceAt(i, j));
        if (now.compareTo(v) > 0) {
          v = now;
          exercise.push({ step: i, ups: j, price: priceAt(i, j) });
        }
      }
      next[j] = v;
    }
    if (i === 0)
      delta = V[1].subtract(V[0]).divide(priceAt(1, 1).subtract(priceAt(1, 0)));
    V = next;
    if (keepTree)
      tree.unshift(V);
  }
  return { price: V[0], probability: p, up: u, down: d, growth: g, delta, rounded, earlyExercise: style === "american" ? exercise : null, tree };
}
function floatTree({ S, K, u, d, g, p, steps, type, style, rounded }) {
  const pay = (x) => Math.max(0, type === "call" ? x - K : K - x);
  let V = Float64Array.from({ length: steps + 1 }, (_, j) => pay(S * u ** j * d ** (steps - j)));
  let delta = null;
  for (let i = steps - 1;i >= 0; i--) {
    if (i === 0)
      delta = (V[1] - V[0]) / (S * u - S * d);
    for (let j = 0;j <= i; j++) {
      let v = (p * V[j + 1] + (1 - p) * V[j]) / g;
      if (style === "american")
        v = Math.max(v, pay(S * u ** j * d ** (i - j)));
      V[j] = v;
    }
  }
  return { price: V[0], probability: p, up: u, down: d, growth: g, delta, rounded, approximate: true, earlyExercise: null, tree: null };
}
var KEPT = new Map;
var constant = (name, bits, make) => {
  const k = `${name}|${bits}`;
  if (!KEPT.has(k))
    KEPT.set(k, make());
  return KEPT.get(k);
};
var sqrt22 = (bits) => constant("sqrt2", bits, () => enclose2.sqrt(I(Q(2)), bits));
var sqrt2pi = (bits) => constant("sqrt2pi", bits, () => enclose2.sqrt(mul(Q(8), enclose2.atan(I(ONE), bits)), bits));
var normalCdf = (x, bits = 80) => div(add(ONE, enclose2.erf(div(I(x), sqrt22(bits)), bits)), Q(2));
var normalPdf = (x, bits = 80) => {
  const v = I(x);
  const hi = v.low.abs().compareTo(v.high.abs()) > 0 ? v.low.abs() : v.high.abs();
  const lo = v.containsZero() ? ZERO : v.low.abs().compareTo(v.high.abs()) < 0 ? v.low.abs() : v.high.abs();
  const sq = new RationalInterval(lo.multiply(lo), hi.multiply(hi));
  return div(enclose2.exp(div(sq, Q(-2)), bits), sqrt2pi(bits));
};
function blackScholes({ spot, strike, rate, volatility, time, dividendYield = 0, bits = 80 }) {
  const [S, K, r, sig, T, y] = [spot, strike, rate, volatility, time, dividendYield].map(amount);
  if (S.numerator <= 0n || K.numerator <= 0n)
    refuse("domain", "spot and strike are positive");
  if (sig.numerator <= 0n || T.numerator <= 0n)
    refuse("domain", "volatility and time are positive");
  const b = bits + 16;
  const sqT = enclose2.sqrt(I(T), b);
  const sd = mul(sig, sqT);
  const lnSK = enclose2.log(I(S.divide(K)), b);
  const d1 = div(add(lnSK, r.subtract(y).add(sig.multiply(sig).divide(Q(2))).multiply(T)), sd);
  const d2 = sub(d1, sd);
  const Nd1 = normalCdf(d1, b);
  const Nd2 = normalCdf(d2, b);
  const Nm1 = sub(ONE, Nd1);
  const Nm2 = sub(ONE, Nd2);
  const dfr = enclose2.exp(I(r.multiply(T).negate()), b);
  const dfy = y.numerator === 0n ? I(ONE) : enclose2.exp(I(y.multiply(T).negate()), b);
  const SY = mul(S, dfy);
  const KR = mul(K, dfr);
  const pdf = normalPdf(d1, b);
  const gamma = div(mul(dfy, pdf), mul(S, sd));
  const vega = mul(mul(SY, pdf), sqT);
  const common = div(mul(mul(SY, pdf), sig), mul(Q(2), sqT)).negate();
  const out = {
    call: sub(mul(SY, Nd1), mul(KR, Nd2)),
    put: sub(mul(KR, Nm2), mul(SY, Nm1)),
    d1,
    d2,
    delta: { call: mul(dfy, Nd1), put: mul(dfy, Nd1).subtract(dfy) },
    gamma,
    vega,
    theta: {
      call: add(sub(common, mul(mul(r, KR), Nd2)), mul(mul(y, SY), Nd1)),
      put: sub(add(common, mul(mul(r, KR), Nm2)), mul(mul(y, SY), Nm1))
    },
    rho: { call: mul(mul(K, T), mul(dfr, Nd2)), put: mul(mul(K, T), mul(dfr, Nm2)).negate() }
  };
  return out;
}
function impliedVolatility({ price, type = "call", spot, strike, rate, time, dividendYield = 0, digits = 8, bits = 64 }) {
  const P = amount(price);
  const at = (s) => blackScholes({ spot, strike, rate, time, dividendYield, volatility: s, bits })[type];
  let lo = Q(1, 1e4);
  let hi = Q(5);
  if (at(lo).high.compareTo(P) >= 0)
    refuse("out-of-range", `the price ${P} is at or below what a volatility of 0.01% gives`);
  for (let k = 0;at(hi).low.compareTo(P) <= 0; k++) {
    if (k > 4)
      refuse("out-of-range", `the price ${P} is above what any volatility gives`);
    hi = hi.multiply(Q(2));
  }
  const tol = new Rational(1n, 10n ** BigInt(digits));
  while (hi.subtract(lo).compareTo(tol) > 0) {
    const mid = lo.add(hi).divide(Q(2));
    const v = at(mid);
    if (v.high.compareTo(P) < 0)
      lo = mid;
    else if (v.low.compareTo(P) > 0)
      hi = mid;
    else
      return refuse("precision", `the value at ${mid} could not be separated from the price at ${bits} bits; raise bits`);
  }
  return new RationalInterval(lo, hi);
}
// ../shelf/finance/src/life.js
class LifeTable {
  constructor({ l, q, radix = 1e5, startAge = 0 } = {}) {
    if (!Number.isInteger(startAge) || startAge < 0)
      refuse("bad-table", "startAge is a whole number");
    let L;
    if (l) {
      L = l.map(amount);
      if (!L.length || L[0].numerator <= 0n)
        refuse("bad-table", "l starts with a positive number of lives");
      for (let k = 1;k < L.length; k++)
        if (L[k].compareTo(L[k - 1]) > 0 || L[k].numerator < 0n)
          refuse("bad-table", "l never increases and is not negative");
    } else if (q) {
      const Qs = q.map(amount);
      if (Qs.some((x) => x.numerator < 0n || x.compareTo(ONE) > 0))
        refuse("bad-table", "each q is a probability");
      L = [amount(radix)];
      for (const x of Qs)
        L.push(L[L.length - 1].multiply(ONE.subtract(x)));
    } else
      refuse("bad-table", "a life table needs l or q");
    while (L.length > 1 && L[L.length - 1].numerator === 0n && L[L.length - 2].numerator === 0n)
      L.pop();
    if (L[L.length - 1].numerator !== 0n)
      L.push(ZERO);
    this.startAge = startAge;
    this.lives = L;
    this.lastAge = startAge + L.length - 2;
  }
  _age(x) {
    if (!Number.isInteger(x))
      refuse("bad-age", "ages are whole numbers");
    if (x < this.startAge)
      refuse("bad-age", `the table starts at age ${this.startAge}`);
    return x - this.startAge;
  }
  l(x) {
    const k = this._age(x);
    return k < this.lives.length ? this.lives[k] : ZERO;
  }
  d(x) {
    return this.l(x).subtract(this.l(x + 1));
  }
  p(x, t = 1) {
    const lx = this.l(x);
    if (lx.numerator === 0n)
      refuse("bad-age", `no one in the table is alive at ${x}`);
    return this.l(x + t).divide(lx);
  }
  q(x, t = 1) {
    return ONE.subtract(this.p(x, t));
  }
  deferredQ(x, u, t = 1) {
    return this.l(x + u).subtract(this.l(x + u + t)).divide(this.l(x));
  }
  curtateExpectation(x) {
    let s = ZERO;
    for (let k = 1;x + k <= this.lastAge + 1; k++)
      s = s.add(this.p(x, k));
    return s;
  }
  completeExpectation(x) {
    return this.curtateExpectation(x).add(Q(1, 2));
  }
  rows() {
    const out = [];
    for (let x = this.startAge;x <= this.lastAge; x++)
      out.push({ age: x, l: this.l(x), d: this.d(x), q: this.q(x), p: this.p(x), e: this.curtateExpectation(x) });
    return out;
  }
}
var lifeTable = (spec) => new LifeTable(spec);
var deMoivre = (omega, { startAge = 0 } = {}) => {
  if (!Number.isInteger(omega) || omega <= startAge)
    refuse("bad-table", "ω is a whole number above the start age");
  return new LifeTable({ l: Array.from({ length: omega - startAge + 1 }, (_, k) => omega - startAge - k), startAge });
};
var vOf = (rate) => {
  const i = amount(rate);
  if (i.compareTo(ONE.negate()) <= 0)
    refuse("bad-rate", "the rate is above −100%");
  return ONE.divide(ONE.add(i));
};
var horizon = (table, x, term) => term === null || term === undefined ? table.lastAge + 1 - x : term;
function lifeAnnuity(table, { age, rate, term = null, due = true, deferred = 0 }) {
  const v = vOf(rate);
  const n = horizon(table, age + deferred, term);
  let s = ZERO;
  for (let j = 0;j < n; j++) {
    const k = deferred + j + (due ? 0 : 1);
    s = s.add(v.pow(BigInt(k)).multiply(table.p(age, k)));
  }
  return s;
}
function lifeInsurance(table, { age, rate, term = null, deferred = 0 }) {
  const v = vOf(rate);
  const n = horizon(table, age + deferred, term);
  let s = ZERO;
  for (let j = 0;j < n; j++) {
    const k = deferred + j;
    s = s.add(v.pow(BigInt(k + 1)).multiply(table.deferredQ(age, k)));
  }
  return s;
}
var pureEndowment = (table, { age, rate, term }) => vOf(rate).pow(BigInt(term)).multiply(table.p(age, term));
var endowment = (table, { age, rate, term }) => lifeInsurance(table, { age, rate, term }).add(pureEndowment(table, { age, rate, term }));
var KINDS = new Set(["whole life", "term", "endowment"]);
var benefitValue = (table, kind, age, rate, term) => kind === "whole life" ? lifeInsurance(table, { age, rate }) : kind === "term" ? lifeInsurance(table, { age, rate, term }) : endowment(table, { age, rate, term });
function netPremium(table, { kind = "whole life", benefit = 1, age, rate, term = null, payments = null }) {
  if (!KINDS.has(kind))
    refuse("bad-argument", 'kind is "whole life", "term" or "endowment"');
  if (kind !== "whole life" && (term === null || term < 1))
    refuse("bad-argument", `a ${kind} policy needs a term`);
  const A = benefitValue(table, kind, age, rate, term);
  const ann = lifeAnnuity(table, { age, rate, term: payments ?? term });
  return amount(benefit).multiply(A).divide(ann);
}
function reserve(table, { kind = "whole life", benefit = 1, age, rate, term = null, payments = null, time }) {
  const P = netPremium(table, { kind, benefit, age, rate, term, payments });
  const x = age + time;
  const left = term === null ? null : term - time;
  if (left !== null && left < 0)
    refuse("bad-argument", "the time is past the term");
  const A = kind === "whole life" ? lifeInsurance(table, { age: x, rate }) : left === 0 ? kind === "endowment" ? ONE : ZERO : benefitValue(table, kind, x, rate, left);
  const pay = payments ?? term;
  const payLeft = pay === null ? null : Math.max(0, pay - time);
  const ann = payLeft === 0 ? ZERO : lifeAnnuity(table, { age: x, rate, term: payLeft });
  return amount(benefit).multiply(A).subtract(P.multiply(ann));
}
export {
  Bond,
  CalendarDate,
  DAY_COUNTS,
  DEPRECIATION,
  Dual,
  FinanceError,
  LifeTable,
  MONEY_ROUNDING,
  Portfolio,
  Process,
  Scenario,
  Simulation,
  YieldCurve,
  allocate,
  amount,
  annuity,
  binomialTree,
  blackScholes,
  bond,
  bootstrap,
  capm,
  compare,
  compareLoans,
  compound,
  date,
  dayCount,
  daysBetween,
  deMoivre,
  depreciation,
  discountFactor,
  effectiveRate,
  endowment,
  equivalentRate,
  exp,
  format,
  futureValue,
  immunise,
  impliedVolatility,
  irr,
  isLeap,
  levelPayment,
  lifeAnnuity,
  lifeInsurance,
  lifeTable,
  ln,
  loan,
  loanAPR,
  mirr,
  moneyRounder,
  netPremium,
  nominalRate,
  nominalValue,
  normalCdf,
  normalPdf,
  npv,
  parity,
  payback,
  perpetuity,
  plan,
  portfolio,
  power,
  presentValue,
  processes,
  pureEndowment,
  rate,
  rateRoots,
  realRate,
  realValue,
  refinance,
  reserve,
  returnsFrom,
  revolving,
  round,
  scenario,
  sensitivity,
  sequenceRisk,
  show,
  simpleInterest,
  simulate,
  solveExact,
  strategy,
  taxSchedule,
  tvm,
  xirr,
  xnpv,
  yieldCurve
};

//# debugId=0100D3EC1E7E95BB64756E2164756E21
//# sourceMappingURL=chunk-c65g26t2.js.map
