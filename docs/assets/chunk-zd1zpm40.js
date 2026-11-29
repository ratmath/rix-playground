import {
  Rational
} from "./chunk-mzfj4et8.js";

// ../shelf/complex/src/complex.js
class ComplexError2 extends Error {
  constructor(code, message) {
    super(message);
    this.name = "ComplexError";
    this.code = code;
  }
}
var refuse3 = (code, message) => {
  throw new ComplexError2(code, message);
};
var ZERO2 = new Rational(0n);
var ONE2 = new Rational(1n);
var TWO2 = new Rational(2n);
function Q2(x) {
  if (x instanceof Rational)
    return x;
  if (typeof x === "bigint")
    return new Rational(x);
  if (typeof x === "number") {
    if (!Number.isFinite(x))
      throw new RangeError(`not a finite number: ${x}`);
    const [mant, exp = "0"] = String(x).split("e");
    const q = new Rational(mant);
    const e = Number(exp);
    return e === 0 ? q : e > 0 ? q.multiply(new Rational(10n ** BigInt(e))) : q.divide(new Rational(10n ** BigInt(-e)));
  }
  if (typeof x === "string")
    return new Rational(x.trim());
  if (x && typeof x.numerator === "bigint")
    return new Rational(x.numerator, x.denominator);
  throw new TypeError(`cannot read ${x} as a rational number`);
}
var fmt = (q) => q.toString();
var sq = (q) => q.multiply(q);
function isqrt2(n) {
  if (n < 2n)
    return n;
  let x = 1n << BigInt(n.toString(2).length + 1 >> 1);
  for (;; ) {
    const y = x + n / x >> 1n;
    if (y >= x)
      return x;
    x = y;
  }
}
function exactSqrt(q) {
  if (q.numerator < 0n)
    return null;
  const a = isqrt2(q.numerator);
  const b = isqrt2(q.denominator);
  return a * a !== q.numerator || b * b !== q.denominator ? null : new Rational(a, b);
}

class Complex2 {
  constructor(re = ZERO2, im = ZERO2) {
    this.re = Q2(re);
    this.im = Q2(im);
    Object.freeze(this);
  }
  static from(x) {
    if (x instanceof Complex2)
      return x;
    if (Array.isArray(x) && x.length === 2)
      return new Complex2(x[0], x[1]);
    if (typeof x === "string")
      return Complex2.parse(x);
    if (x && typeof x === "object" && "re" in x && "im" in x)
      return new Complex2(x.re, x.im);
    return new Complex2(Q2(x), ZERO2);
  }
  static parse(text) {
    const toks = [];
    const re = /\s*(?:(\d+\.\.\d+\/\d+|\d*\.?\d*#\d+|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|([ij](?![A-Za-z]))|(\*\*|[-+*/^()]))/y;
    let pos = 0;
    while (pos < text.length) {
      if (/^\s*$/.test(text.slice(pos)))
        break;
      re.lastIndex = pos;
      const m = re.exec(text);
      if (!m)
        throw new SyntaxError(`cannot read ${JSON.stringify(text.slice(pos))} in ${JSON.stringify(text)}`);
      toks.push(m[1] !== undefined ? { t: "num", v: m[1] } : m[2] ? { t: "i" } : { t: m[3] === "**" ? "^" : m[3] });
      pos = re.lastIndex;
    }
    let k = 0;
    const peek = () => toks[k]?.t;
    const expr = () => {
      let left = term();
      while (peek() === "+" || peek() === "-")
        left = toks[k++].t === "+" ? left.add(term()) : left.sub(term());
      return left;
    };
    const starts = () => peek() === "num" || peek() === "i" || peek() === "(";
    const term = () => {
      let left = unary();
      for (;; ) {
        if (peek() === "*") {
          k++;
          left = left.mul(unary());
        } else if (peek() === "/") {
          k++;
          const d = power();
          left = left.div(d);
          if (peek() === "i") {
            k++;
            left = left.mul(Complex2.I);
          }
        } else if (starts())
          left = left.mul(power());
        else
          return left;
      }
    };
    const unary = () => {
      if (peek() === "-") {
        k++;
        return unary().neg();
      }
      if (peek() === "+") {
        k++;
        return unary();
      }
      return power();
    };
    const power = () => {
      const base = primary();
      if (peek() !== "^")
        return base;
      k++;
      let sign = 1;
      if (peek() === "-") {
        k++;
        sign = -1;
      }
      const e = toks[k++];
      if (!e || e.t !== "num" || !/^\d+$/.test(e.v))
        throw new SyntaxError(`a power must be a whole number in ${JSON.stringify(text)}`);
      return base.pow(sign * Number(e.v));
    };
    const primary = () => {
      const tok = toks[k++];
      if (!tok)
        throw new SyntaxError(`unexpected end of ${JSON.stringify(text)}`);
      if (tok.t === "num")
        return new Complex2(new Rational(tok.v), ZERO2);
      if (tok.t === "i")
        return Complex2.I;
      if (tok.t === "(") {
        const e = expr();
        if (toks[k++]?.t !== ")")
          throw new SyntaxError(`missing ) in ${JSON.stringify(text)}`);
        return e;
      }
      throw new SyntaxError(`unexpected ${tok.t} in ${JSON.stringify(text)}`);
    };
    const out = expr();
    if (k < toks.length)
      throw new SyntaxError(`unexpected ${toks[k].t} in ${JSON.stringify(text)}`);
    return out;
  }
  add(o) {
    o = Complex2.from(o);
    return new Complex2(this.re.add(o.re), this.im.add(o.im));
  }
  sub(o) {
    o = Complex2.from(o);
    return new Complex2(this.re.subtract(o.re), this.im.subtract(o.im));
  }
  mul(o) {
    o = Complex2.from(o);
    return new Complex2(this.re.multiply(o.re).subtract(this.im.multiply(o.im)), this.re.multiply(o.im).add(this.im.multiply(o.re)));
  }
  div(o) {
    o = Complex2.from(o);
    const n = o.norm();
    if (n.equals(ZERO2))
      refuse3("division-by-zero", "division by zero");
    const p = this.mul(o.conj());
    return new Complex2(p.re.divide(n), p.im.divide(n));
  }
  neg() {
    return new Complex2(this.re.negate(), this.im.negate());
  }
  conj() {
    return new Complex2(this.re, this.im.negate());
  }
  inv() {
    return Complex2.ONE.div(this);
  }
  norm() {
    return sq(this.re).add(sq(this.im));
  }
  exactModulus() {
    return exactSqrt(this.norm());
  }
  pow(n) {
    if (typeof n === "bigint")
      n = Number(n);
    if (!Number.isInteger(n))
      throw new RangeError("Complex.pow takes a whole-number exponent; use pow() from the functions for others");
    if (n < 0)
      return this.inv().pow(-n);
    let result = Complex2.ONE;
    let base = this;
    while (n > 0) {
      if (n & 1)
        result = result.mul(base);
      n >>= 1;
      if (n)
        base = base.mul(base);
    }
    return result;
  }
  scale(q) {
    q = Q2(q);
    return new Complex2(this.re.multiply(q), this.im.multiply(q));
  }
  equals(o) {
    o = Complex2.from(o);
    return this.re.equals(o.re) && this.im.equals(o.im);
  }
  isZero() {
    return this.re.equals(ZERO2) && this.im.equals(ZERO2);
  }
  isReal() {
    return this.im.equals(ZERO2);
  }
  isImaginary() {
    return this.re.equals(ZERO2) && !this.im.equals(ZERO2);
  }
  isGaussianInteger() {
    return this.re.denominator === 1n && this.im.denominator === 1n;
  }
  exactSqrt() {
    if (this.isZero())
      return [Complex2.ZERO, Complex2.ZERO];
    const m = this.exactModulus();
    if (m === null)
      return null;
    const x = exactSqrt(m.add(this.re).divide(TWO2));
    const y = exactSqrt(m.subtract(this.re).divide(TWO2));
    if (x === null || y === null)
      return null;
    const w = new Complex2(x, this.im.numerator < 0n ? y.negate() : y);
    return [w, w.neg()];
  }
  toNumbers() {
    return [this.re.toNumber(), this.im.toNumber()];
  }
  toString() {
    const { re, im } = this;
    if (im.equals(ZERO2))
      return fmt(re);
    const a = im.abs();
    const part = a.equals(ONE2) ? "i" : `${fmt(a)}i`;
    if (re.equals(ZERO2))
      return im.numerator < 0n ? `-${part}` : part;
    return `${fmt(re)} ${im.numerator < 0n ? "-" : "+"} ${part}`;
  }
  toTeX() {
    const t = (q) => q.denominator === 1n ? `${q.numerator}` : `${q.numerator < 0n ? "-" : ""}\\frac{${q.numerator < 0n ? -q.numerator : q.numerator}}{${q.denominator}}`;
    const { re, im } = this;
    if (im.equals(ZERO2))
      return t(re);
    const a = im.abs();
    const part = a.equals(ONE2) ? "i" : `${t(a)}i`;
    if (re.equals(ZERO2))
      return im.numerator < 0n ? `-${part}` : part;
    return `${t(re)} ${im.numerator < 0n ? "-" : "+"} ${part}`;
  }
  toJSON() {
    return { re: this.re.toString(), im: this.im.toString() };
  }
}
Complex2.ZERO = new Complex2(ZERO2, ZERO2);
Complex2.ONE = new Complex2(ONE2, ZERO2);
Complex2.I = new Complex2(ZERO2, ONE2);
var complex2 = (re, im) => im === undefined ? Complex2.from(re) : new Complex2(re, im);
var CQ2 = Object.freeze({
  name: "Q(i)",
  zero: Complex2.ZERO,
  one: Complex2.ONE,
  add: (a, b) => Complex2.from(a).add(b),
  sub: (a, b) => Complex2.from(a).sub(b),
  mul: (a, b) => Complex2.from(a).mul(b),
  div: (a, b) => Complex2.from(a).div(b),
  neg: (a) => Complex2.from(a).neg(),
  inv: (a) => Complex2.from(a).inv(),
  sign: (a) => Complex2.from(a).isZero() ? 0 : 1,
  equals: (a, b) => Complex2.from(a).equals(b),
  from: (x) => Complex2.from(x),
  of: (x) => Complex2.from(x),
  conj: (a) => Complex2.from(a).conj(),
  format: (a) => Complex2.from(a).toString(),
  characteristic: 0
});

export { ComplexError2, refuse3, ZERO2, ONE2, TWO2, Q2, isqrt2, Complex2, complex2, CQ2 };

//# debugId=51A9D3E4CCDC835F64756E2164756E21
//# sourceMappingURL=chunk-zd1zpm40.js.map
