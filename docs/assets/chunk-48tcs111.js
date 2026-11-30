import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  NumberField2
} from "./chunk-f4s31n8j.js";
import {
  toPair,
  addQ,
  subQ,
  mulQ,
  divQ,
  pairToString,
  isolate2,
  AlgebraicReal2,
  factor3,
  roots3
} from "./chunk-r4mdgpy0.js";

// ../shelf/structures/src/field.js
var ZERO = [0n, 1n];
var ONE = [1n, 1n];
var QQ2 = Object.freeze({
  name: "Q",
  characteristic: 0n,
  zero: ZERO,
  one: ONE,
  add: addQ,
  sub: subQ,
  mul: mulQ,
  div: (a, b) => {
    if (b[0] === 0n)
      throw new RangeError("division by zero");
    return divQ(a, b);
  },
  neg: ([n, d]) => [-n, d],
  inv: ([n, d]) => {
    if (n === 0n)
      throw new RangeError("division by zero");
    return n < 0n ? [-d, -n] : [d, n];
  },
  sign: ([n]) => n === 0n ? 0 : 1,
  equals: (a, b) => a[0] === b[0] && a[1] === b[1],
  from: (x) => x instanceof Rational ? [x.numerator, x.denominator] : toPair(x),
  format: pairToString,
  toPublic: ([n, d]) => new Rational(n, d),
  order: ([n]) => n < 0n ? -1 : n > 0n ? 1 : 0
});
var formatAny = (v) => {
  if (Array.isArray(v))
    return `(${v.map(String).join(", ")})`;
  return String(v);
};
var cache = new WeakMap;
function fieldName(field) {
  if (field.m && field.n && typeof field.name === "string")
    return `Q(${field.name})`;
  if (field.p !== undefined)
    return field.k > 1 ? `GF(${field.p}^${field.k})` : `F_${field.p}`;
  return typeof field.name === "string" ? field.name : "K";
}
function normalize(field) {
  if (field === QQ2 || field === undefined || field === null)
    return QQ2;
  if (typeof field !== "object")
    throw new TypeError("a field must be an object with zero, one, add, sub, mul, div, neg and sign");
  const hit = cache.get(field);
  if (hit)
    return hit;
  for (const k of ["add", "sub", "mul", "div", "neg", "sign"]) {
    if (typeof field[k] !== "function")
      throw new TypeError(`this field has no ${k}()`);
  }
  if (!("zero" in field) || !("one" in field))
    throw new TypeError("a field needs zero and one");
  const K = {
    name: fieldName(field),
    characteristic: field.characteristic ?? field.p ?? 0n,
    zero: field.zero,
    one: field.one,
    add: field.add,
    sub: field.sub,
    mul: field.mul,
    div: field.div,
    neg: field.neg,
    inv: field.inv ?? ((a) => field.div(field.one, a)),
    sign: (a) => {
      const s = field.sign(a);
      if (s === null || s === undefined)
        throw new RangeError("this field cannot decide whether a coefficient is zero; polynomials need exact coefficients");
      return s === 0 ? 0 : 1;
    },
    equals: field.equals ?? ((a, b) => field.sign(field.sub(a, b)) === 0),
    from: field.from ? (x) => field.from(liftInput(x)) : field.of ? (x) => field.of(liftInput(x)) : (x) => x,
    format: field.format ?? formatAny,
    toPublic: (a) => a,
    order: null,
    source: field
  };
  cache.set(field, K);
  return K;
}
function liftInput(x) {
  if (typeof x === "string") {
    const [n, d] = toPair(x);
    return new Rational(n, d);
  }
  return x;
}
function fromInteger(K, n) {
  if (K === QQ2)
    return [BigInt(n), 1n];
  n = BigInt(n);
  const neg = n < 0n;
  if (neg)
    n = -n;
  let acc = K.zero;
  let pow = K.one;
  while (n > 0n) {
    if (n & 1n)
      acc = K.add(acc, pow);
    pow = K.add(pow, pow);
    n >>= 1n;
  }
  return neg ? K.neg(acc) : acc;
}

// ../shelf/structures/src/monomial.js
var total = (e) => {
  let s = 0;
  for (let i = 0;i < e.length; i += 1)
    s += e[i];
  return s;
};
function lex(a, b) {
  for (let i = 0;i < a.length; i += 1) {
    if (a[i] !== b[i])
      return a[i] - b[i];
  }
  return 0;
}
function grlex(a, b) {
  const d = total(a) - total(b);
  return d !== 0 ? d : lex(a, b);
}
function grevlex(a, b) {
  const d = total(a) - total(b);
  if (d !== 0)
    return d;
  for (let i = a.length - 1;i >= 0; i -= 1) {
    if (a[i] !== b[i])
      return b[i] - a[i];
  }
  return 0;
}
var ORDERS2 = Object.freeze({ lex, grlex, grevlex });
function orderOf(order) {
  if (typeof order === "function")
    return order;
  const f = ORDERS2[order];
  if (!f)
    throw new RangeError(`unknown monomial order "${order}"; use "lex", "grlex", "grevlex" or a comparison function`);
  return f;
}
var totalDegree = total;
var keyOf = (e) => e.join(",");
var mulExp = (a, b) => a.map((x, i) => x + b[i]);
var dividesExp = (a, b) => {
  for (let i = 0;i < a.length; i += 1)
    if (a[i] > b[i])
      return false;
  return true;
};
var divExp = (a, b) => a.map((x, i) => x - b[i]);
var lcmExp = (a, b) => a.map((x, i) => Math.max(x, b[i]));
var SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
var superscript = (n) => String(n).replace(/\d/g, (d) => SUP[d]);

// ../shelf/structures/src/parse.js
function tokenize(text) {
  const tokens = [];
  const re = /\s*(?:(\d+(?:\.\d*)?(?:#\d+)?|\.\d+(?:#\d+)?|\.#\d+)|([A-Za-z][A-Za-z0-9_]*)|(\*\*|[-+*/^()−·×])|(\S))/gy;
  let m;
  let last = 0;
  while (last < text.length && (m = re.exec(text))) {
    if (m[0].trim() === "")
      break;
    const at = m.index + m[0].length - (m[1] ?? m[2] ?? m[3] ?? m[4]).length;
    if (m[4] !== undefined)
      throw new SyntaxError(`unexpected "${m[4]}" at position ${at + 1} in "${text}"`);
    if (m[1] !== undefined)
      tokens.push({ type: "num", text: m[1], at });
    else if (m[2] !== undefined)
      tokens.push({ type: "name", text: m[2], at });
    else {
      const op = m[3] === "**" ? "^" : m[3] === "−" ? "-" : m[3] === "·" || m[3] === "×" ? "*" : m[3];
      tokens.push({ type: "op", text: op, at });
    }
    last = re.lastIndex;
  }
  return tokens;
}
function splitName(vars, name) {
  if (vars.includes(name))
    return [name];
  const names = [...vars].sort((a, b) => b.length - a.length);
  const parts = [];
  let rest = name;
  while (rest.length) {
    const hit = names.find((v) => rest.startsWith(v));
    if (!hit)
      return null;
    parts.push(hit);
    rest = rest.slice(hit.length);
  }
  return parts;
}
function parsePolynomial(R, text) {
  return parseWith({
    vars: R.vars,
    number: (t) => R.constant(R.K.from(t)),
    variable: (v) => R.gen(v),
    integer: (f) => {
      if (!f.isConstant())
        return null;
      const c = f.isZero() ? "0" : R.K.format(f._lead().c);
      return /^\d+$/.test(c) ? Number(c) : null;
    },
    divide: (a, b) => a.div(b),
    inexact: "(use fractions(ring) for rational functions)",
    negativePowers: false,
    name: String(R)
  }, text);
}
function parseWith(alg, text) {
  text = String(text);
  const tokens = tokenize(text);
  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (t, op) => t && t.type === "op" && t.text === op;
  const fail = (msg, t = peek()) => {
    throw new SyntaxError(`${msg}${t ? ` at position ${t.at + 1}` : " at the end"} in "${text}"`);
  };
  function expression() {
    let left = term();
    for (;; ) {
      const t = peek();
      if (isOp(t, "+")) {
        pos += 1;
        left = left.add(term());
      } else if (isOp(t, "-")) {
        pos += 1;
        left = left.sub(term());
      } else
        return left;
    }
  }
  function term() {
    let sign = 1;
    while (isOp(peek(), "-") || isOp(peek(), "+")) {
      if (peek().text === "-")
        sign = -sign;
      pos += 1;
    }
    let left = power();
    for (;; ) {
      const t = peek();
      if (isOp(t, "*")) {
        pos += 1;
        left = left.mul(signedPower());
      } else if (isOp(t, "/")) {
        const slash = t;
        pos += 1;
        const d = signedPower();
        if (d.isZero())
          fail("division by zero", slash);
        try {
          left = alg.divide(left, d);
        } catch {
          fail(`${d} does not divide ${left} exactly ${alg.inexact}`, slash);
        }
      } else if (t && (t.type === "num" || t.type === "name" || isOp(t, "("))) {
        left = left.mul(power());
      } else
        break;
    }
    return sign < 0 ? left.neg() : left;
  }
  function signedPower() {
    let sign = 1;
    while (isOp(peek(), "-") || isOp(peek(), "+")) {
      if (peek().text === "-")
        sign = -sign;
      pos += 1;
    }
    const p = power();
    return sign < 0 ? p.neg() : p;
  }
  function power() {
    const base = atom();
    if (!isOp(peek(), "^"))
      return base;
    const hat = peek();
    pos += 1;
    let exp;
    let negative = false;
    if (alg.negativePowers && isOp(peek(), "-")) {
      negative = true;
      pos += 1;
    }
    const t = peek();
    const whole = alg.negativePowers ? "an exponent must be a whole number" : "an exponent must be a non-negative whole number";
    if (t && t.type === "num" && /^\d+$/.test(t.text)) {
      pos += 1;
      exp = Number(t.text);
    } else if (isOp(t, "(")) {
      exp = alg.integer(atom());
      if (exp === null)
        fail(whole, hat);
    } else
      fail(whole, hat);
    if (negative)
      exp = -exp;
    if (isOp(peek(), "^"))
      fail("write a^(b^c) or (a^b)^c with parentheses");
    return base.pow(exp);
  }
  function atom() {
    const t = peek();
    if (!t)
      fail("the expression ends too soon");
    if (t.type === "num") {
      pos += 1;
      return alg.number(t.text);
    }
    if (t.type === "name") {
      pos += 1;
      const parts = splitName(alg.vars, t.text);
      if (!parts)
        fail(`"${t.text}" is not a variable of ${alg.name}`, t);
      let out = null;
      for (let i = 0;i < parts.length - 1; i += 1)
        out = out ? out.mul(alg.variable(parts[i])) : alg.variable(parts[i]);
      const lastGen = alg.variable(parts[parts.length - 1]);
      if (!out)
        return lastGen;
      if (isOp(peek(), "^")) {
        tokens.splice(pos, 0, { type: "op", text: "*", at: t.at }, { type: "name", text: parts[parts.length - 1], at: t.at });
        return out;
      }
      return out.mul(lastGen);
    }
    if (isOp(t, "(")) {
      pos += 1;
      const inner = expression();
      if (!isOp(peek(), ")"))
        fail('expected ")"');
      pos += 1;
      return inner;
    }
    return fail(`unexpected "${t.text}"`);
  }
  if (!tokens.length)
    throw new SyntaxError("nothing to read");
  const result = expression();
  if (pos < tokens.length)
    fail(`unexpected "${peek().text}"`);
  return result;
}

// ../shelf/structures/src/mpoly.js
var NAME = /^[A-Za-z][A-Za-z0-9_]*$/;

class PolyRing2 {
  constructor(vars, { field, order = "grevlex" } = {}) {
    const names = typeof vars === "string" ? vars.split(/[\s,]+/).filter(Boolean) : [...vars];
    if (!names.length)
      throw new RangeError("a polynomial ring needs at least one variable");
    for (const v of names) {
      if (typeof v !== "string" || !NAME.test(v))
        throw new RangeError(`"${v}" is not a variable name (a letter, then letters, digits or _)`);
    }
    if (new Set(names).size !== names.length)
      throw new RangeError("variable names must be distinct");
    this.vars = Object.freeze(names);
    this.n = names.length;
    this.K = normalize(field);
    this.field = field ?? QQ2;
    this.order = typeof order === "function" ? "custom" : order;
    this.cmp = orderOf(order);
    this._index = new Map(names.map((v, i) => [v, i]));
    this._zeroExp = Object.freeze(new Array(this.n).fill(0));
    this.zero = new MPoly2(this, new Map);
    this.one = this.constant(this.K.one);
    this.gens = Object.freeze(names.map((_, i) => this._gen(i)));
    Object.freeze(this);
  }
  _gen(i) {
    const e = new Array(this.n).fill(0);
    e[i] = 1;
    return new MPoly2(this, new Map([[keyOf(e), { e, c: this.K.one }]]));
  }
  indexOf(v) {
    if (typeof v === "number") {
      if (!Number.isInteger(v) || v < 0 || v >= this.n)
        throw new RangeError(`there is no variable number ${v}`);
      return v;
    }
    if (v instanceof MPoly2) {
      const i = v._asVariable();
      if (i >= 0 && v.ring === this)
        return i;
      throw new TypeError("expected a variable");
    }
    const i = this._index.get(v);
    if (i === undefined)
      throw new RangeError(`"${v}" is not a variable of ${this}`);
    return i;
  }
  gen(v) {
    return this.gens[this.indexOf(v)];
  }
  constant(c) {
    return this.K.sign(c) === 0 ? this.zero : new MPoly2(this, new Map([[keyOf(this._zeroExp), { e: this._zeroExp, c }]]));
  }
  monomial(exps, c = 1) {
    const e = this._exps(exps);
    const coeff = this._coeff(c);
    return this.K.sign(coeff) === 0 ? this.zero : new MPoly2(this, new Map([[keyOf(e), { e, c: coeff }]]));
  }
  _exps(exps) {
    let e;
    if (Array.isArray(exps)) {
      if (exps.length !== this.n)
        throw new RangeError(`expected ${this.n} exponents`);
      e = [...exps];
    } else {
      e = new Array(this.n).fill(0);
      for (const [v, k] of Object.entries(exps))
        e[this.indexOf(v)] = k;
    }
    for (const k of e)
      if (!Number.isInteger(k) || k < 0)
        throw new RangeError("exponents must be non-negative integers");
    return e;
  }
  _coeff(x) {
    const K = this.K;
    if (K === QQ2)
      return QQ2.from(x);
    if (typeof x === "number" || typeof x === "bigint" || typeof x === "string" || x instanceof Rational)
      return K.from(x);
    return x;
  }
  from(x) {
    if (x instanceof MPoly2) {
      if (x.ring === this)
        return x;
      return x.into(this);
    }
    if (typeof x === "string")
      return this.poly(x);
    return this.constant(this._coeff(x));
  }
  poly(text) {
    return parsePolynomial(this, String(text));
  }
  fromTerms(terms) {
    const m = new Map;
    for (const [c, exps] of terms)
      addTerm(this.K, m, this._exps(exps), this._coeff(c));
    return new MPoly2(this, m);
  }
  fromUnivariate(coeffs, v = 0) {
    const i = this.indexOf(v);
    const m = new Map;
    coeffs.forEach((c, k) => {
      const e = new Array(this.n).fill(0);
      e[i] = k;
      addTerm(this.K, m, e, this._coeff(c));
    });
    return new MPoly2(this, m);
  }
  withOrder(order) {
    return new PolyRing2(this.vars, { field: this.field, order });
  }
  equals(other) {
    return other === this || other instanceof PolyRing2 && other.field === this.field && other.order === this.order && other.cmp === this.cmp && other.n === this.n && other.vars.every((v, i) => v === this.vars[i]);
  }
  toString() {
    return `${this.K.name}[${this.vars.join(", ")}]`;
  }
}
var ring2 = (vars, options) => new PolyRing2(vars, options);
function addTerm(K, m, e, c) {
  if (K.sign(c) === 0)
    return;
  const k = keyOf(e);
  const old = m.get(k);
  if (!old) {
    m.set(k, { e, c });
    return;
  }
  const s = K.add(old.c, c);
  if (K.sign(s) === 0)
    m.delete(k);
  else
    m.set(k, { e, c: s });
}

class MPoly2 {
  constructor(ringOf, terms) {
    this.ring = ringOf;
    this._m = terms;
    this._sorted = null;
  }
  _terms() {
    if (!this._sorted) {
      const cmp = this.ring.cmp;
      this._sorted = [...this._m.values()].sort((a, b) => cmp(b.e, a.e));
    }
    return this._sorted;
  }
  terms() {
    const { ring: R } = this;
    return this._terms().map(({ e, c }) => ({ coefficient: R.K.toPublic(c), exponents: [...e], monomial: new MPoly2(R, new Map([[keyOf(e), { e, c: R.K.one }]])) }));
  }
  get length() {
    return this._m.size;
  }
  isZero() {
    return this._m.size === 0;
  }
  isConstant() {
    return this._m.size === 0 || this._m.size === 1 && this._m.has(keyOf(this.ring._zeroExp));
  }
  isMonomial() {
    return this._m.size === 1;
  }
  _asVariable() {
    if (this._m.size !== 1)
      return -1;
    const [{ e, c }] = this._m.values();
    if (!this.ring.K.equals(c, this.ring.K.one) || totalDegree(e) !== 1)
      return -1;
    return e.indexOf(1);
  }
  constantTerm() {
    const t = this._m.get(keyOf(this.ring._zeroExp));
    return this.ring.K.toPublic(t ? t.c : this.ring.K.zero);
  }
  toConstant() {
    if (!this.isConstant())
      throw new RangeError(`${this} is not a constant`);
    return this.constantTerm();
  }
  degree(v) {
    if (this.isZero())
      return -Infinity;
    let d = 0;
    if (v === undefined) {
      for (const { e } of this._m.values())
        d = Math.max(d, totalDegree(e));
    } else {
      const i = this.ring.indexOf(v);
      for (const { e } of this._m.values())
        d = Math.max(d, e[i]);
    }
    return d;
  }
  toUnivariate() {
    const used = this.variables();
    if (used.length > 1)
      throw new RangeError(`${this} involves more than one variable`);
    const K = this.ring.K;
    if (!used.length)
      return this.isZero() ? [] : [K.toPublic(this._lead().c)];
    return this.coefficients(used[0]).map((c) => K.toPublic(c.isZero() ? K.zero : c._lead().c));
  }
  degrees() {
    return Object.fromEntries(this.ring.vars.map((v) => [v, this.degree(v)]));
  }
  variables() {
    const used = new Array(this.ring.n).fill(false);
    for (const { e } of this._m.values())
      e.forEach((k, i) => k > 0 && (used[i] = true));
    return this.ring.vars.filter((_, i) => used[i]);
  }
  isHomogeneous() {
    let d = null;
    for (const { e } of this._m.values()) {
      const t = totalDegree(e);
      if (d === null)
        d = t;
      else if (d !== t)
        return false;
    }
    return true;
  }
  _lead() {
    if (this.isZero())
      throw new RangeError("the zero polynomial has no leading term");
    return this._terms()[0];
  }
  leadingTerm() {
    const { e, c } = this._lead();
    return new MPoly2(this.ring, new Map([[keyOf(e), { e, c }]]));
  }
  leadingCoefficient() {
    return this.ring.K.toPublic(this._lead().c);
  }
  leadingMonomial() {
    const { e } = this._lead();
    return new MPoly2(this.ring, new Map([[keyOf(e), { e, c: this.ring.K.one }]]));
  }
  leadingExponents() {
    return [...this._lead().e];
  }
  coefficient(exps) {
    const t = this._m.get(keyOf(this.ring._exps(exps)));
    return this.ring.K.toPublic(t ? t.c : this.ring.K.zero);
  }
  coefficients(v) {
    const i = this.ring.indexOf(v);
    const out = [];
    for (const { e, c } of this._m.values()) {
      const k = e[i];
      while (out.length <= k)
        out.push(new Map);
      const rest = [...e];
      rest[i] = 0;
      out[k].set(keyOf(rest), { e: rest, c });
    }
    return out.map((m) => new MPoly2(this.ring, m));
  }
  _same(other) {
    const g = this.ring.from(other);
    return g;
  }
  add(other) {
    const g = this._same(other);
    if (g.isZero())
      return this;
    if (this.isZero())
      return g;
    const m = new Map(this._m);
    const K = this.ring.K;
    for (const { e, c } of g._m.values())
      addTerm(K, m, e, c);
    return new MPoly2(this.ring, m);
  }
  neg() {
    const K = this.ring.K;
    const m = new Map;
    for (const [k, { e, c }] of this._m)
      m.set(k, { e, c: K.neg(c) });
    return new MPoly2(this.ring, m);
  }
  sub(other) {
    return this.add(this._same(other).neg());
  }
  mul(other) {
    const g = this._same(other);
    if (this.isZero() || g.isZero())
      return this.ring.zero;
    const K = this.ring.K;
    const m = new Map;
    for (const a of this._m.values()) {
      for (const b of g._m.values())
        addTerm(K, m, mulExp(a.e, b.e), K.mul(a.c, b.c));
    }
    return new MPoly2(this.ring, m);
  }
  scale(c) {
    return this._scale(this.ring._coeff(c));
  }
  _scale(c) {
    const K = this.ring.K;
    if (K.sign(c) === 0)
      return this.ring.zero;
    const m = new Map;
    for (const [k, t] of this._m) {
      const p = K.mul(t.c, c);
      if (K.sign(p) !== 0)
        m.set(k, { e: t.e, c: p });
    }
    return new MPoly2(this.ring, m);
  }
  _mulTerm(e, c) {
    const K = this.ring.K;
    const m = new Map;
    for (const t of this._m.values()) {
      const ee = mulExp(t.e, e);
      const p = K.mul(t.c, c);
      if (K.sign(p) !== 0)
        m.set(keyOf(ee), { e: ee, c: p });
    }
    return new MPoly2(this.ring, m);
  }
  pow(n) {
    if (typeof n === "bigint")
      n = Number(n);
    if (!Number.isInteger(n) || n < 0)
      throw new RangeError("a polynomial can only be raised to a non-negative integer power");
    let result = this.ring.one;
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
  equals(other) {
    const g = this._same(other);
    if (g._m.size !== this._m.size)
      return false;
    const K = this.ring.K;
    for (const [k, { c }] of this._m) {
      const t = g._m.get(k);
      if (!t || !K.equals(t.c, c))
        return false;
    }
    return true;
  }
  monic() {
    if (this.isZero())
      return this;
    return this._scale(this.ring.K.inv(this._lead().c));
  }
  divmod(divisors) {
    const R = this.ring;
    const K = R.K;
    const single = !Array.isArray(divisors);
    const gs = (single ? [divisors] : divisors).map((g) => R.from(g));
    if (!gs.length)
      throw new RangeError("nothing to divide by");
    const leads = gs.map((g) => {
      if (g.isZero())
        throw new RangeError("division by the zero polynomial");
      return g._lead();
    });
    const qs = gs.map(() => new Map);
    const r = new Map;
    const p = new Map(this._m);
    const cmp = R.cmp;
    while (p.size) {
      let top = null;
      for (const t of p.values())
        if (!top || cmp(t.e, top.e) > 0)
          top = t;
      let divided = false;
      for (let i = 0;i < gs.length; i += 1) {
        const lt = leads[i];
        if (!dividesExp(lt.e, top.e))
          continue;
        const e = divExp(top.e, lt.e);
        const c = K.div(top.c, lt.c);
        addTerm(K, qs[i], e, c);
        const nc = K.neg(c);
        for (const t of gs[i]._m.values())
          addTerm(K, p, mulExp(t.e, e), K.mul(t.c, nc));
        divided = true;
        break;
      }
      if (!divided) {
        addTerm(K, r, top.e, top.c);
        p.delete(keyOf(top.e));
      }
    }
    const quotients = qs.map((m) => new MPoly2(R, m));
    const remainder = new MPoly2(R, r);
    return single ? { quotient: quotients[0], remainder } : { quotients, remainder };
  }
  rem(divisors) {
    return this.divmod(divisors).remainder;
  }
  isDivisibleBy(g) {
    return this.divmod(this.ring.from(g)).remainder.isZero();
  }
  div(g) {
    g = this.ring.from(g);
    if (g.isConstant()) {
      if (g.isZero())
        throw new RangeError("division by the zero polynomial");
      return this._scale(this.ring.K.inv(g._lead().c));
    }
    const { quotient, remainder } = this.divmod(g);
    if (!remainder.isZero())
      throw new RangeError(`${g} does not divide ${this} exactly`);
    return quotient;
  }
  diff(v, times = 1) {
    const i = this.ring.indexOf(v);
    const K = this.ring.K;
    let f = this;
    for (let t = 0;t < times; t += 1) {
      const m = new Map;
      for (const { e, c } of f._m.values()) {
        if (e[i] === 0)
          continue;
        const ee = [...e];
        ee[i] -= 1;
        const cc = K.mul(c, fromInteger(K, e[i]));
        if (K.sign(cc) !== 0)
          m.set(keyOf(ee), { e: ee, c: cc });
      }
      f = new MPoly2(this.ring, m);
    }
    return f;
  }
  gradient() {
    return this.ring.vars.map((v) => this.diff(v));
  }
  subs(values) {
    const R = this.ring;
    const repl = new Array(R.n).fill(null);
    for (const [v, x] of Object.entries(values))
      repl[R.indexOf(v)] = R.from(x);
    if (repl.every((x) => x === null))
      return this;
    const pows = repl.map((x) => x ? [R.one, x] : null);
    const power = (i, k) => {
      const list = pows[i];
      while (list.length <= k)
        list.push(list[list.length - 1].mul(repl[i]));
      return list[k];
    };
    let out = R.zero;
    for (const { e, c } of this._m.values()) {
      const rest = [...e];
      let term = null;
      for (let i = 0;i < R.n; i += 1) {
        if (!repl[i] || e[i] === 0)
          continue;
        rest[i] = 0;
        term = term ? term.mul(power(i, e[i])) : power(i, e[i]);
      }
      const base = new MPoly2(R, new Map([[keyOf(rest), { e: rest, c }]]));
      out = out.add(term ? base.mul(term) : base);
    }
    return out;
  }
  compose(values, target) {
    const R = this.ring;
    const list = Array.isArray(values) ? values : R.vars.map((v) => values[v]);
    if (Array.isArray(values) && values.length !== R.n)
      throw new RangeError(`expected ${R.n} polynomials`);
    const T = target ?? list.find((x) => x instanceof MPoly2)?.ring;
    if (!T)
      throw new TypeError("compose needs a target ring: pass one, or give polynomials");
    const repl = list.map((x) => x === undefined || x === null ? null : T.from(x));
    const pows = repl.map((x) => x ? [T.one, x] : null);
    let out = T.zero;
    for (const { e, c } of this._m.values()) {
      let term = T.constant(T.K === R.K ? c : T.K.from(R.K.toPublic(c)));
      for (let i = 0;i < R.n; i += 1) {
        if (e[i] === 0)
          continue;
        if (!repl[i])
          throw new RangeError(`no polynomial was given for ${R.vars[i]}`);
        const l = pows[i];
        while (l.length <= e[i])
          l.push(l[l.length - 1].mul(repl[i]));
        term = term.mul(l[e[i]]);
      }
      out = out.add(term);
    }
    return out;
  }
  at(point) {
    const R = this.ring;
    const K = R.K;
    const vals = new Array(R.n).fill(null);
    if (Array.isArray(point)) {
      if (point.length !== R.n)
        throw new RangeError(`expected ${R.n} values`);
      point.forEach((x, i) => vals[i] = R._coeff(x));
    } else {
      for (const [v, x] of Object.entries(point))
        vals[R.indexOf(v)] = R._coeff(x);
    }
    const pows = vals.map((x) => x === null ? null : [K.one, x]);
    let sum = K.zero;
    for (const { e, c } of this._m.values()) {
      let term = c;
      for (let i = 0;i < R.n; i += 1) {
        if (e[i] === 0)
          continue;
        if (!pows[i])
          throw new RangeError(`no value was given for ${R.vars[i]}`);
        const list = pows[i];
        while (list.length <= e[i])
          list.push(K.mul(list[list.length - 1], vals[i]));
        term = K.mul(term, list[e[i]]);
      }
      sum = K.add(sum, term);
    }
    return K.toPublic(sum);
  }
  homogenize(name = "h") {
    const R = new PolyRing2([...this.ring.vars, name], { field: this.ring.field, order: this.ring.order === "custom" ? this.ring.cmp : this.ring.order });
    const d = this.isZero() ? 0 : this.degree();
    const m = new Map;
    for (const { e, c } of this._m.values()) {
      const ee = [...e, d - totalDegree(e)];
      m.set(keyOf(ee), { e: ee, c });
    }
    return new MPoly2(R, m);
  }
  into(target) {
    const R = this.ring;
    if (target === R)
      return this;
    const map = R.vars.map((v) => target._index.get(v));
    const sameField = target.field === R.field;
    const m = new Map;
    for (const { e, c } of this._m.values()) {
      const ee = new Array(target.n).fill(0);
      for (let i = 0;i < R.n; i += 1) {
        if (e[i] === 0)
          continue;
        if (map[i] === undefined)
          throw new RangeError(`${target} has no variable ${R.vars[i]}`);
        ee[map[i]] = e[i];
      }
      let cc = c;
      if (!sameField) {
        if (R.K !== QQ2)
          throw new TypeError(`cannot move coefficients from ${R.K.name} to ${target.K.name}`);
        cc = target.K.from(QQ2.toPublic(c));
      }
      addTerm(target.K, m, ee, cc);
    }
    return new MPoly2(target, m);
  }
  toString() {
    return format(this, "unicode");
  }
  toText() {
    return format(this, "text");
  }
  toTeX() {
    return format(this, "tex");
  }
  toJSON() {
    return { vars: [...this.ring.vars], terms: this._terms().map(({ e, c }) => [this.ring.K.format(c), [...e]]) };
  }
}
function monomialText(R, e, style) {
  const parts = [];
  for (let i = 0;i < R.n; i += 1) {
    if (e[i] === 0)
      continue;
    const v = R.vars[i];
    if (style === "tex") {
      const name = v.length > 1 ? /^[A-Za-z]\d+$/.test(v) ? `${v[0]}_{${v.slice(1)}}` : `\\mathit{${v.replace(/_/g, "\\_")}}` : v;
      parts.push(e[i] === 1 ? name : `${name}^{${e[i]}}`);
    } else if (style === "unicode")
      parts.push(e[i] === 1 ? v : `${v}${superscript(e[i])}`);
    else
      parts.push(e[i] === 1 ? v : `${v}^${e[i]}`);
  }
  if (style === "text")
    return parts.join("*");
  const plain = R.vars.every((v) => v.length === 1);
  return parts.join(style === "tex" ? plain ? "" : "\\," : plain ? "" : "·");
}
function format(f, style) {
  const R = f.ring;
  const K = R.K;
  if (f.isZero())
    return "0";
  const minus = style === "unicode" ? "−" : "-";
  const out = [];
  f._terms().forEach(({ e, c }, idx) => {
    const mono = monomialText(R, e, style);
    let text = K.format(c).replace(/^−/, "-");
    let negative = false;
    const simple = (t) => !/[\s+\-−]/.test(t);
    if (text.startsWith("-") && simple(text.slice(1))) {
      negative = true;
      text = text.slice(1);
    }
    const isOne = text === "1";
    let coeff = text;
    if (!simple(text))
      coeff = mono ? `(${text})` : text;
    else {
      const frac = /^(\d+)\/(\d+)$/.exec(text);
      if (frac && style === "tex")
        coeff = `\\frac{${frac[1]}}{${frac[2]}}`;
      else if (frac && style === "unicode" && mono)
        coeff = `(${text})`;
    }
    let body;
    if (!mono)
      body = coeff;
    else if (isOne)
      body = mono;
    else if (style === "text")
      body = `${coeff}*${mono}`;
    else
      body = `${coeff}${/^(\d+|\(.*\)|\\frac\{\d+\}\{\d+\})$/.test(coeff) ? "" : style === "tex" ? "\\," : "·"}${mono}`;
    if (idx === 0)
      out.push(negative ? `${minus}${body}` : body);
    else
      out.push(negative ? ` ${minus} ${body}` : ` + ${body}`);
  });
  return out.join("");
}
// ../shelf/structures/src/gcd.js
var usedVars = (f, used) => {
  for (const { e } of f._m.values())
    for (let i = 0;i < e.length; i += 1)
      if (e[i] > 0)
        used[i] = true;
};
function pseudoRemainder(R, a, b, i) {
  const bc = b.coefficients(i);
  const db = bc.length - 1;
  const lb = bc[db];
  let r = a;
  for (;; ) {
    const rc = r.coefficients(i);
    const dr = rc.length - 1;
    if (r.isZero() || dr < db)
      return r;
    const shift = new Array(R.n).fill(0);
    shift[i] = dr - db;
    const lead = rc[dr];
    const t = lead._m.size === 1 ? null : lead;
    let sub;
    if (t === null) {
      const [{ e, c }] = lead._m.values();
      const ee = e.map((x, k) => x + shift[k]);
      sub = b._mulTerm(ee, c);
    } else
      sub = b.mul(lead)._mulTerm(shift, R.K.one);
    r = r.mul(lb).sub(sub);
  }
}
function gcdList(R, list) {
  let g = R.zero;
  for (const c of list) {
    if (c.isZero())
      continue;
    g = g.isZero() ? c : gcdPair(R, g, c);
    if (g.isConstant())
      return R.one;
  }
  return g;
}
function contentIn(R, f, i) {
  return gcdList(R, f.coefficients(i));
}
function gcdPair(R, f, g) {
  if (f.isZero())
    return g.monic();
  if (g.isZero())
    return f.monic();
  if (f.isConstant() || g.isConstant())
    return R.one;
  const used = new Array(R.n).fill(false);
  usedVars(f, used);
  const usedG = new Array(R.n).fill(false);
  usedVars(g, usedG);
  let i = -1;
  for (let k = 0;k < R.n; k += 1) {
    if (used[k] && usedG[k]) {
      i = k;
      break;
    }
  }
  if (i < 0) {
    const k = used.findIndex(Boolean);
    return gcdPair(R, contentIn(R, f, k), g);
  }
  for (let k = 0;k < R.n; k += 1) {
    if (used[k] && !usedG[k])
      return gcdPair(R, contentIn(R, f, k), g);
    if (usedG[k] && !used[k])
      return gcdPair(R, f, contentIn(R, g, k));
  }
  const cf = contentIn(R, f, i);
  const cg = contentIn(R, g, i);
  const c = gcdPair(R, cf, cg);
  let a = f.div(cf);
  let b = g.div(cg);
  if (a.degree(i) < b.degree(i))
    [a, b] = [b, a];
  while (!b.isZero()) {
    const r = pseudoRemainder(R, a, b, i);
    a = b;
    b = r.isZero() ? r : r.div(contentIn(R, r, i));
  }
  return (a.degree(i) > 0 ? c.mul(a) : c).monic();
}
function gcd3(first, ...rest) {
  const list = Array.isArray(first) ? first : [first, ...rest];
  const base = list.find((f) => f instanceof MPoly2);
  if (!base)
    throw new TypeError("gcd needs at least one polynomial");
  const R = base.ring;
  let g = R.zero;
  for (const f of list)
    g = gcdPair(R, g, R.from(f));
  return g;
}
function lcm2(first, ...rest) {
  const list = Array.isArray(first) ? first : [first, ...rest];
  const base = list.find((f) => f instanceof MPoly2);
  if (!base)
    throw new TypeError("lcm needs at least one polynomial");
  const R = base.ring;
  let l = R.one;
  for (const x of list) {
    const f = R.from(x);
    if (f.isZero())
      return R.zero;
    l = l.mul(f).div(gcdPair(R, l, f)).monic();
  }
  return l;
}
function content2(f, v) {
  const R = f.ring;
  return f.isZero() ? R.zero : contentIn(R, f, R.indexOf(v));
}
function primitivePart2(f, v) {
  return f.isZero() ? f : f.div(content2(f, v));
}
function squareFree3(f) {
  const R = f.ring;
  if (R.K.characteristic !== 0n && R.K.characteristic !== 0)
    throw new RangeError("squareFree needs a field of characteristic 0");
  if (f.isZero())
    throw new RangeError("the zero polynomial has no factorisation");
  const unit = f._lead().c;
  let parts = [{ factor: f.monic(), multiplicity: 1 }];
  for (let i = 0;i < R.n; i += 1) {
    const next = [];
    for (const { factor: p, multiplicity: m } of parts) {
      if (p.degree(i) <= 0) {
        next.push({ factor: p, multiplicity: m });
        continue;
      }
      const cont = contentIn(R, p, i);
      if (!cont.isConstant())
        next.push({ factor: cont.monic(), multiplicity: m });
      const pp = p.div(cont);
      const d = pp.diff(i);
      let g = gcdPair(R, pp, d);
      let w = pp.div(g);
      let y = d.div(g);
      let k = 1;
      for (;; ) {
        const z = y.sub(w.diff(i));
        if (z.isZero()) {
          if (!w.isConstant())
            next.push({ factor: w.monic(), multiplicity: m * k });
          break;
        }
        const h = gcdPair(R, w, z);
        if (!h.isConstant())
          next.push({ factor: h.monic(), multiplicity: m * k });
        w = w.div(h);
        y = z.div(h);
        k += 1;
      }
    }
    parts = next;
  }
  const byMult = new Map;
  for (const { factor, multiplicity } of parts) {
    if (factor.isConstant())
      continue;
    byMult.set(multiplicity, byMult.has(multiplicity) ? byMult.get(multiplicity).mul(factor) : factor);
  }
  const factors = [...byMult.entries()].sort((a, b) => a[0] - b[0]).map(([multiplicity, factor]) => ({ factor, multiplicity }));
  return { unit: R.K.toPublic(unit), factors };
}
function squareFreePart2(f) {
  return squareFree3(f).factors.reduce((p, { factor }) => p.mul(factor), f.ring.one);
}
// ../shelf/structures/src/factor.js
var gcdInt = (a, b) => {
  if (a < 0n)
    a = -a;
  if (b < 0n)
    b = -b;
  while (b)
    [a, b] = [b, a % b];
  return a;
};
function integerPrimitive2(f) {
  const R = f.ring;
  if (R.K !== QQ2)
    throw new TypeError("integerPrimitive needs rational coefficients");
  if (f.isZero())
    return { content: new Rational(0n, 1n), primitive: f };
  let num = 0n;
  let den = 1n;
  for (const { c } of f._m.values()) {
    num = gcdInt(num, c[0]);
    den = den * c[1] / gcdInt(den, c[1]);
  }
  let content = [num, den];
  if (f._lead().c[0] < 0n)
    content = [-num, den];
  return { content: new Rational(content[0], content[1]), primitive: f._scale(QQ2.inv(content)) };
}
var MAX_IMAGE_DEGREE = 60000;
var MAX_PIECES = 20;
function factorSquareFree(p) {
  const R = p.ring;
  const used = p.variables();
  if (used.length === 0)
    return [];
  if (used.length === 1) {
    const i = R.indexOf(used[0]);
    const coeffs = p.coefficients(i).map((c) => c.isZero() ? 0n : c._lead().c[0]);
    return factor3(coeffs).factors.map(({ factor: g }) => fromImage(R, g, [i], 0));
  }
  const idx = used.map((v) => R.indexOf(v));
  const D = Math.max(...idx.map((i) => p.degree(i))) + 1;
  const top = D ** idx.length;
  if (top > MAX_IMAGE_DEGREE)
    throw new RangeError(`${p} is too large to factor by Kronecker substitution (degrees up to ${D - 1} in ${idx.length} variables)`);
  const image = new Array(top).fill(0n);
  for (const { e, c } of p._m.values()) {
    let k = 0;
    idx.forEach((i, pos) => k += e[i] * D ** pos);
    image[k] = c[0];
  }
  while (image.length && image[image.length - 1] === 0n)
    image.pop();
  const pieces = [];
  for (const { factor: g, multiplicity } of factor3(image).factors)
    for (let m = 0;m < multiplicity; m += 1)
      pieces.push(g);
  if (pieces.length > MAX_PIECES)
    throw new RangeError(`${p} has too many candidate factors (${pieces.length}) to search`);
  const found = [];
  let rest = p;
  let pool = pieces;
  let size = 1;
  while (2 * size <= pool.length) {
    let hit = null;
    for (const subset of subsets(pool.length, size)) {
      let prod = [1n];
      for (const k of subset)
        prod = mulInt(prod, pool[k]);
      const cand = fromImage(R, prod, idx, D);
      if (cand === null || cand.isConstant())
        continue;
      const { quotient, remainder } = rest.divmod(cand);
      if (remainder.isZero()) {
        hit = { subset, cand, quotient };
        break;
      }
    }
    if (!hit) {
      size += 1;
      continue;
    }
    found.push(integerPrimitive2(hit.cand).primitive);
    rest = integerPrimitive2(hit.quotient).primitive;
    const gone = new Set(hit.subset);
    pool = pool.filter((_, k) => !gone.has(k));
  }
  if (!rest.isConstant())
    found.push(rest);
  return found;
}
function mulInt(a, b) {
  const out = new Array(a.length + b.length - 1).fill(0n);
  for (let i = 0;i < a.length; i += 1) {
    if (a[i] === 0n)
      continue;
    for (let j = 0;j < b.length; j += 1)
      out[i + j] += a[i] * b[j];
  }
  return out;
}
function fromImage(R, coeffs, idx, D) {
  const m = new Map;
  for (let k = 0;k < coeffs.length; k += 1) {
    if (coeffs[k] === 0n)
      continue;
    const e = new Array(R.n).fill(0);
    if (D === 0)
      e[idx[0]] = k;
    else {
      let rest = k;
      for (let pos = 0;pos < idx.length; pos += 1) {
        e[idx[pos]] = rest % D;
        rest = Math.floor(rest / D);
      }
      if (rest !== 0)
        return null;
    }
    m.set(keyOf(e), { e, c: [coeffs[k], 1n] });
  }
  return new MPoly2(R, m);
}
function* subsets(n, k, start = 0, acc = []) {
  if (acc.length === k) {
    yield acc;
    return;
  }
  for (let i = start;i <= n - (k - acc.length); i += 1)
    yield* subsets(n, k, i + 1, [...acc, i]);
}
function factor2(f) {
  const R = f.ring;
  if (R.K !== QQ2)
    throw new TypeError(`factor works over the rationals; this polynomial is in ${R}`);
  if (f.isZero())
    throw new RangeError("the zero polynomial has no factorisation");
  const { content } = integerPrimitive2(f);
  const factors = [];
  for (const { factor: part, multiplicity } of squareFree3(f).factors) {
    for (const g of factorSquareFree(integerPrimitive2(part).primitive))
      factors.push({ factor: g, multiplicity });
  }
  const cmp = R.cmp;
  factors.sort((a, b) => a.factor.degree() - b.factor.degree() || a.factor.length - b.factor.length || cmp(a.factor._lead().e, b.factor._lead().e) || (a.factor.toText() < b.factor.toText() ? -1 : 1));
  return { unit: content, factors };
}
function isIrreducible2(f) {
  if (f.isConstant())
    return false;
  const { factors } = factor2(f);
  return factors.length === 1 && factors[0].multiplicity === 1;
}
// ../shelf/structures/src/ratfun.js
var gcdInt2 = (a, b) => {
  if (a < 0n)
    a = -a;
  if (b < 0n)
    b = -b;
  while (b)
    [a, b] = [b, a % b];
  return a;
};

class RationalFunction2 {
  constructor(field, num, den) {
    this.field = field;
    this.num = num;
    this.den = den;
    Object.freeze(this);
  }
  get ring() {
    return this.field.ring;
  }
  isZero() {
    return this.num.isZero();
  }
  isPolynomial() {
    return this.den.isConstant();
  }
  toPolynomial() {
    if (!this.isPolynomial())
      throw new RangeError(`${this} is not a polynomial`);
    return this.den.equals(this.ring.one) ? this.num : this.num.div(this.den);
  }
  add(other) {
    const b = this.field.from(other);
    if (this.den.equals(b.den))
      return this.field.of(this.num.add(b.num), this.den);
    const g = gcd3(this.den, b.den);
    const d1 = this.den.div(g);
    const d2 = b.den.div(g);
    return this.field.of(this.num.mul(d2).add(b.num.mul(d1)), d1.mul(b.den));
  }
  neg() {
    return new RationalFunction2(this.field, this.num.neg(), this.den);
  }
  sub(other) {
    return this.add(this.field.from(other).neg());
  }
  mul(other) {
    const b = this.field.from(other);
    if (this.isZero() || b.isZero())
      return this.field.zero;
    const g1 = gcd3(this.num, b.den);
    const g2 = gcd3(b.num, this.den);
    return this.field.of(this.num.div(g1).mul(b.num.div(g2)), this.den.div(g2).mul(b.den.div(g1)), true);
  }
  inv() {
    if (this.isZero())
      throw new RangeError("division by zero");
    return this.field.of(this.den, this.num, true);
  }
  div(other) {
    return this.mul(this.field.from(other).inv());
  }
  pow(n) {
    if (typeof n === "bigint")
      n = Number(n);
    if (!Number.isInteger(n))
      throw new RangeError("a rational function can only be raised to a whole-number power");
    if (n < 0)
      return this.inv().pow(-n);
    return new RationalFunction2(this.field, this.num.pow(n), this.den.pow(n));
  }
  equals(other) {
    const b = this.field.from(other);
    return this.num.equals(b.num) && this.den.equals(b.den);
  }
  diff(v) {
    return this.field.of(this.num.diff(v).mul(this.den).sub(this.num.mul(this.den.diff(v))), this.den.mul(this.den));
  }
  subs(values) {
    const d = this.den.subs(values);
    if (d.isZero())
      throw new RangeError(`the denominator of ${this} vanishes there`);
    return this.field.of(this.num.subs(values), d);
  }
  at(point) {
    const K = this.ring.K;
    const d = K.from(this.den.at(point));
    if (K.sign(d) === 0)
      throw new RangeError(`${this} has a pole there`);
    return K.toPublic(K.div(K.from(this.num.at(point)), d));
  }
  toString() {
    return formatFraction(this, (p) => p.toString(), (a, b) => `${a}/${b}`);
  }
  toText() {
    return formatFraction(this, (p) => p.toText(), (a, b) => `${a}/${b}`);
  }
  toTeX() {
    if (this.isPolynomial())
      return this.toPolynomial().toTeX();
    return `\\frac{${this.num.toTeX()}}{${this.den.toTeX()}}`;
  }
}
function formatFraction(f, show, join) {
  if (f.isPolynomial())
    return show(f.toPolynomial());
  const wrap = (p) => p.length > 1 ? `(${show(p)})` : show(p);
  const den = f.den.length > 1 || !f.den.isMonomial() || f.den.degree() > 1 || f.den.variables().length > 1 ? `(${show(f.den)})` : show(f.den);
  return join(wrap(f.num), den);
}
var fieldCache = new WeakMap;
function fractions2(R) {
  const hit = fieldCache.get(R);
  if (hit)
    return hit;
  const F = {
    ring: R,
    name: `${R.K.name}(${R.vars.join(", ")})`,
    characteristic: R.K.characteristic,
    of(num, den = R.one, reduced = false) {
      num = R.from(num);
      den = R.from(den);
      if (den.isZero())
        throw new RangeError("division by zero");
      if (num.isZero())
        return F.zero;
      if (!reduced) {
        const g = gcd3(num, den);
        if (!g.isConstant()) {
          num = num.div(g);
          den = den.div(g);
        }
      }
      if (R.K === QQ2) {
        let l = 1n;
        let g = 0n;
        for (const p of [num, den])
          for (const { c } of p._m.values())
            l = l * c[1] / gcdInt2(l, c[1]);
        for (const p of [num, den])
          for (const { c } of p._m.values())
            g = gcdInt2(g, c[0] * l / c[1]);
        const scale = den._lead().c[0] < 0n ? [-l, g] : [l, g];
        if (scale[0] !== scale[1]) {
          num = num._scale(scale);
          den = den._scale(scale);
        }
      } else {
        const lead = den._lead().c;
        if (!R.K.equals(lead, R.K.one)) {
          const inv = R.K.inv(lead);
          num = num._scale(inv);
          den = den._scale(inv);
        }
      }
      return new RationalFunction2(F, num, den);
    },
    from(x) {
      if (x instanceof RationalFunction2) {
        if (x.field === F)
          return x;
        return F.of(x.num.into(R), x.den.into(R));
      }
      if (x instanceof MPoly2)
        return F.of(x);
      if (typeof x === "string")
        return F.parse(x);
      return F.of(R.from(x));
    },
    parse(text) {
      return parseWith({
        vars: R.vars,
        number: (t) => F.of(R.constant(R.K.from(t))),
        variable: (v) => F.gens[R.indexOf(v)],
        integer: (f) => {
          if (!f.isPolynomial() || !f.num.isConstant())
            return null;
          const c = f.isZero() ? "0" : R.K.format(f.num._lead().c);
          return /^-?\d+$/.test(c) ? Number(c) : null;
        },
        divide: (a, b) => a.div(b),
        inexact: "",
        negativePowers: true,
        name: F.name
      }, text);
    },
    add: (a, b) => F.from(a).add(b),
    sub: (a, b) => F.from(a).sub(b),
    mul: (a, b) => F.from(a).mul(b),
    div: (a, b) => F.from(a).div(b),
    neg: (a) => F.from(a).neg(),
    inv: (a) => F.from(a).inv(),
    pow: (a, n) => F.from(a).pow(n),
    sign: (a) => F.from(a).isZero() ? 0 : 1,
    equals: (a, b) => F.from(a).equals(b),
    format: (a) => F.from(a).toString(),
    toString: () => F.name
  };
  F.zero = new RationalFunction2(F, R.zero, R.one);
  F.one = new RationalFunction2(F, R.one, R.one);
  F.gens = Object.freeze(R.gens.map((g) => new RationalFunction2(F, g, R.one)));
  fieldCache.set(R, Object.freeze(F));
  return F;
}
// ../shelf/structures/src/groebner.js
var babs = (a) => a < 0n ? -a : a;
var bgcd = (a, b) => {
  a = babs(a);
  b = babs(b);
  while (b)
    [a, b] = [b, a % b];
  return a;
};
function domain(K, integer) {
  if (integer)
    return { integer: true, isZero: (a) => a === 0n, sub: (a, b) => a - b, mul: (a, b) => a * b, neg: (a) => -a, one: 1n };
  return { integer: false, isZero: (a) => K.sign(a) === 0, sub: K.sub, mul: K.mul, neg: K.neg, div: K.div, add: K.add, one: K.one };
}
var ZEROP = Object.freeze({ e: [], c: [] });
function lin(D, cmp, a, ma, f, b, mb, g) {
  const E = [];
  const C = [];
  const nf = f.e.length;
  const ng = g.e.length;
  let i = 0;
  let j = 0;
  let ef = i < nf ? ma ? mulExp(f.e[0], ma) : f.e[0] : null;
  let eg = j < ng ? mb ? mulExp(g.e[0], mb) : g.e[0] : null;
  while (ef || eg) {
    const s = !eg ? 1 : !ef ? -1 : cmp(ef, eg);
    if (s > 0) {
      E.push(ef);
      C.push(a === null ? f.c[i] : D.mul(a, f.c[i]));
      i += 1;
      ef = i < nf ? ma ? mulExp(f.e[i], ma) : f.e[i] : null;
    } else if (s < 0) {
      E.push(eg);
      C.push(D.neg(b === null ? g.c[j] : D.mul(b, g.c[j])));
      j += 1;
      eg = j < ng ? mb ? mulExp(g.e[j], mb) : g.e[j] : null;
    } else {
      const v = D.sub(a === null ? f.c[i] : D.mul(a, f.c[i]), b === null ? g.c[j] : D.mul(b, g.c[j]));
      if (!D.isZero(v)) {
        E.push(ef);
        C.push(v);
      }
      i += 1;
      j += 1;
      ef = i < nf ? ma ? mulExp(f.e[i], ma) : f.e[i] : null;
      eg = j < ng ? mb ? mulExp(g.e[j], mb) : g.e[j] : null;
    }
  }
  return { e: E, c: C };
}
function mulP(D, cmp, f, g) {
  if (!f.e.length || !g.e.length)
    return ZEROP;
  const m = new Map;
  for (let i = 0;i < f.e.length; i += 1)
    for (let j = 0;j < g.e.length; j += 1) {
      const e = mulExp(f.e[i], g.e[j]);
      const k = keyOf(e);
      const v = D.mul(f.c[i], g.c[j]);
      const t = m.get(k);
      if (t)
        t.c = D.add(t.c, v);
      else
        m.set(k, { e, c: v });
    }
  const ts = [...m.values()].filter((t) => !D.isZero(t.c)).sort((x, y) => cmp(y.e, x.e));
  return { e: ts.map((t) => t.e), c: ts.map((t) => t.c) };
}
function primitive(p) {
  if (!p.c.length)
    return p;
  let g = 0n;
  for (const c of p.c) {
    g = bgcd(g, c);
    if (g === 1n)
      break;
  }
  if (p.c[0] < 0n)
    g = -g;
  return g === 1n ? p : { e: p.e, c: p.c.map((c) => c / g) };
}
function monic(D, p) {
  if (!p.c.length)
    return { p, lead: null };
  const lead = p.c[0];
  return { p: { e: p.e, c: p.c.map((c) => D.div(c, lead)) }, lead };
}
var deadline = 0;
var checkTime = () => {
  if (deadline && Date.now() > deadline)
    throw new RangeError("the Gröbner basis computation passed its time limit");
};
function normalForm(D, cmp, f, reducers, quots = null) {
  let p = f;
  const RE = [];
  let RC = [];
  let steps = 0;
  while (p.e.length) {
    if (deadline)
      checkTime();
    const lm = p.e[0];
    let hit = -1;
    for (let k = 0;k < reducers.length; k += 1) {
      if (dividesExp(reducers[k].lm, lm)) {
        hit = k;
        break;
      }
    }
    if (hit < 0) {
      RE.push(lm);
      RC.push(p.c[0]);
      p = { e: p.e.slice(1), c: p.c.slice(1) };
      continue;
    }
    const g = reducers[hit].p;
    const m = divExp(lm, g.e[0]);
    if (D.integer) {
      const d = bgcd(p.c[0], g.c[0]);
      let a = g.c[0] / d;
      let b = p.c[0] / d;
      if (a < 0n) {
        a = -a;
        b = -b;
      }
      p = lin(D, cmp, a === 1n ? null : a, null, p, b, m, g);
      if (a !== 1n)
        RC = RC.map((c) => c * a);
      steps += 1;
      if (steps % 12 === 0) {
        let c0 = 0n;
        for (const c of p.c) {
          c0 = bgcd(c0, c);
          if (c0 === 1n)
            break;
        }
        if (c0 !== 1n)
          for (const c of RC) {
            c0 = bgcd(c0, c);
            if (c0 === 1n)
              break;
          }
        if (c0 > 1n) {
          p = { e: p.e, c: p.c.map((c) => c / c0) };
          RC = RC.map((c) => c / c0);
        }
      }
    } else {
      const q = D.div(p.c[0], g.c[0]);
      p = lin(D, cmp, null, null, p, q, m, g);
      if (quots) {
        const t = quots[hit] ?? (quots[hit] = { e: [], c: [] });
        t.e.push(m);
        t.c.push(q);
      }
    }
  }
  return { e: RE, c: RC };
}
var coprimeExp = (a, b) => {
  for (let i = 0;i < a.length; i += 1)
    if (a[i] && b[i])
      return false;
  return true;
};
var sameExp = (a, b) => {
  for (let i = 0;i < a.length; i += 1)
    if (a[i] !== b[i])
      return false;
  return true;
};
function toInternal(R, f, integer) {
  const ts = f._terms();
  if (!integer)
    return { e: ts.map((t) => t.e), c: ts.map((t) => t.c) };
  let L = 1n;
  for (const t of ts)
    L = L * t.c[1] / bgcd(L, t.c[1]);
  return primitive({ e: ts.map((t) => t.e), c: ts.map((t) => t.c[0] * (L / t.c[1])) });
}
var fieldPoly = (R, p) => {
  const m = new Map;
  for (let i = 0;i < p.e.length; i += 1)
    m.set(keyOf(p.e[i]), { e: p.e[i], c: p.c[i] });
  return new MPoly2(R, m);
};
function buchberger(D, cmp, gens, options = {}) {
  const before = deadline;
  deadline = options.timeLimit ? Date.now() + options.timeLimit : 0;
  try {
    return buchbergerRun(D, cmp, gens, options);
  } finally {
    deadline = before;
  }
}
function buchbergerRun(D, cmp, gens, { track = false, maxPairs = 200000, trace = null } = {}) {
  const all = [];
  let pairs = [];
  const stats = { pairs: 0, zero: 0, skipped: 0, added: 0 };
  const nGen = gens.length;
  const alive = () => all.filter((g) => g.alive);
  const combineCof = (base, quots, reducers) => {
    const out = base.slice();
    quots.forEach((q, i) => {
      if (!q)
        return;
      const rc = reducers[i].cof;
      for (let k = 0;k < nGen; k += 1) {
        if (!rc[k].e.length)
          continue;
        out[k] = lin(D, cmp, null, null, out[k], null, null, mulP(D, cmp, q, rc[k]));
      }
    });
    return out;
  };
  const add = (h, cof) => {
    const idx = all.length;
    const lm = h.e[0];
    const C = [];
    all.forEach((g, i) => {
      if (g.alive)
        C.push({ i, j: idx, lcm: lcmExp(g.lm, lm), coprime: coprimeExp(g.lm, lm) });
    });
    const Dl = [];
    for (let a = 0;a < C.length; a += 1) {
      const c = C[a];
      let keep = c.coprime;
      if (!keep) {
        keep = true;
        for (let b = a + 1;b < C.length && keep; b += 1)
          if (dividesExp(C[b].lcm, c.lcm))
            keep = false;
        for (let b = 0;b < Dl.length && keep; b += 1)
          if (dividesExp(Dl[b].lcm, c.lcm))
            keep = false;
      }
      if (keep)
        Dl.push(c);
      else
        stats.skipped += 1;
    }
    const E = Dl.filter((c) => {
      if (c.coprime)
        stats.skipped += 1;
      return !c.coprime;
    });
    pairs = pairs.filter((pr) => {
      const ok = !dividesExp(lm, pr.lcm) || sameExp(lcmExp(all[pr.i].lm, lm), pr.lcm) || sameExp(lcmExp(all[pr.j].lm, lm), pr.lcm);
      if (!ok)
        stats.skipped += 1;
      return ok;
    });
    for (const c of E)
      pairs.push({ i: c.i, j: c.j, lcm: c.lcm });
    for (const g of all)
      if (g.alive && dividesExp(lm, g.lm))
        g.alive = false;
    all.push({ p: h, lm, alive: true, cof });
    stats.added += 1;
    return idx;
  };
  const finish = (r, cofBase, quots, reducers) => {
    if (!r.e.length)
      return null;
    if (D.integer)
      return { p: primitive(r), cof: null };
    const { p, lead } = monic(D, r);
    let cof = null;
    if (track) {
      cof = combineCof(cofBase, quots, reducers).map((c) => c.e.length ? { e: c.e, c: c.c.map((x) => D.div(x, lead)) } : c);
    }
    return { p, cof };
  };
  const unit = (k) => Array.from({ length: nGen }, (_, i) => i === k ? { e: [new Array(gens[0].e[0].length).fill(0)], c: [D.one] } : ZEROP);
  const order = gens.map((g, k) => k).sort((a, b) => cmp(gens[a].e[0], gens[b].e[0]));
  for (const k of order) {
    const reducers = alive();
    const quots = track ? [] : null;
    const r = normalForm(D, cmp, gens[k], reducers, quots);
    const h = finish(r, track ? unit(k) : null, quots, reducers);
    const idx = h ? add(h.p, h.cof) : null;
    if (trace)
      trace.push({ generator: k, result: idx });
  }
  while (pairs.length) {
    let best = 0;
    for (let k = 1;k < pairs.length; k += 1)
      if (cmp(pairs[k].lcm, pairs[best].lcm) < 0)
        best = k;
    const pr = pairs[best];
    pairs[best] = pairs[pairs.length - 1];
    pairs.pop();
    stats.pairs += 1;
    if (stats.pairs > maxPairs)
      throw new RangeError(`the Gröbner basis computation passed ${maxPairs} S-polynomials; the problem is too large for this order (try "grevlex")`);
    const [f, g] = [all[pr.i], all[pr.j]];
    const [mf, mg] = [divExp(pr.lcm, f.lm), divExp(pr.lcm, g.lm)];
    let s;
    let cofS = null;
    if (D.integer) {
      const d = bgcd(f.p.c[0], g.p.c[0]);
      s = lin(D, cmp, g.p.c[0] / d, mf, f.p, f.p.c[0] / d, mg, g.p);
    } else {
      s = lin(D, cmp, null, mf, f.p, null, mg, g.p);
      if (track)
        cofS = f.cof.map((c, k) => lin(D, cmp, null, mf, c, null, mg, g.cof[k]));
    }
    const reducers = alive();
    const quots = track ? [] : null;
    const r = normalForm(D, cmp, s, reducers, quots);
    const h = finish(r, cofS, quots, reducers);
    if (!h)
      stats.zero += 1;
    const idx = h ? add(h.p, h.cof) : null;
    if (trace)
      trace.push({ pair: [pr.i, pr.j], lcm: pr.lcm, result: idx });
  }
  let G = alive();
  G = G.filter((g, a) => !G.some((h, b) => b !== a && dividesExp(h.lm, g.lm) && (!sameExp(h.lm, g.lm) || b < a)));
  G.sort((a, b) => cmp(a.lm, b.lm));
  const out = G.map((g, a) => {
    const others = G.filter((_, b) => b !== a);
    const quots = track ? [] : null;
    const r = normalForm(D, cmp, g.p, others, quots);
    if (D.integer)
      return { p: primitive(r), lm: g.lm, cof: null };
    const { p, lead } = monic(D, r);
    const cof = track ? combineCof(g.cof, quots, others).map((c) => c.e.length ? { e: c.e, c: c.c.map((x) => D.div(x, lead)) } : c) : null;
    return { p, lm: g.lm, cof };
  });
  return { basis: out, history: all, stats };
}
function sPolynomial2(f, g) {
  const R = f.ring;
  g = R.from(g);
  if (f.isZero() || g.isZero())
    throw new RangeError("the S-polynomial needs two non-zero polynomials");
  const [lf, lg] = [f._lead(), g._lead()];
  const L = lcmExp(lf.e, lg.e);
  const mono = (e, c) => new MPoly2(R, new Map([[keyOf(e), { e, c }]]));
  return mono(divExp(L, lf.e), R.K.inv(lf.c)).mul(f).sub(mono(divExp(L, lg.e), R.K.inv(lg.c)).mul(g));
}
function eliminationOrder2(n, eliminate) {
  const first = eliminate;
  const rest = Array.from({ length: n }, (_, i) => i).filter((i) => !first.includes(i));
  const block = (idx) => (a, b) => {
    let d = 0;
    for (const i of idx)
      d += a[i] - b[i];
    if (d !== 0)
      return d;
    for (let k = idx.length - 1;k >= 0; k -= 1) {
      const i = idx[k];
      if (a[i] !== b[i])
        return b[i] - a[i];
    }
    return 0;
  };
  const [c1, c2] = [block(first), block(rest)];
  return (a, b) => c1(a, b) || c2(a, b);
}

class GroebnerBasis2 {
  constructor(R, generators, options) {
    this.ring = R;
    this.generators = generators;
    this._options = options;
    this._integer = R.K === QQ2;
    const cmp = R.cmp;
    this._cmp = cmp;
    this._D = domain(R.K, false);
    const trace = [];
    if (!generators.length) {
      this._basis = [];
      this._certified = true;
      this.stats = { pairs: 0, zero: 0, skipped: 0, added: 0 };
      this.trace = trace;
    } else if (options.certificates || !this._integer) {
      const res = buchberger(this._D, cmp, generators.map((g) => toInternal(R, g, false)), { track: !!options.certificates, maxPairs: options.maxPairs, timeLimit: options.timeLimit, trace });
      this._basis = res.basis;
      this._certified = !!options.certificates;
      this.stats = res.stats;
      this.trace = trace;
    } else {
      const DZ = domain(R.K, true);
      const res = buchberger(DZ, cmp, generators.map((g) => toInternal(R, g, true)), { maxPairs: options.maxPairs, timeLimit: options.timeLimit, trace });
      this._basis = res.basis.map((g) => {
        const lead = g.p.c[0];
        return { lm: g.lm, cof: null, p: { e: g.p.e, c: g.p.c.map((c) => {
          const d = bgcd(c, lead);
          return lead < 0n ? [-c / d, -lead / d] : [c / d, lead / d];
        }) } };
      });
      this._certified = false;
      this.stats = res.stats;
      this.trace = trace;
    }
    this.basis = Object.freeze(this._basis.map((g) => fieldPoly(R, g.p)));
  }
  get length() {
    return this.basis.length;
  }
  get leadingExponents() {
    return this._basis.map((g) => [...g.lm]);
  }
  get leadingMonomials() {
    return this.basis.map((g) => g.leadingMonomial());
  }
  get isTrivial() {
    return this._basis.length === 1 && this._basis[0].lm.every((x) => x === 0);
  }
  get isZero() {
    return this._basis.length === 0;
  }
  _in(f) {
    return toInternal(this.ring, this.ring.from(f), false);
  }
  reduce(f) {
    return fieldPoly(this.ring, normalForm(this._D, this._cmp, this._in(f), this._basis));
  }
  divide(f) {
    const quots = [];
    const r = normalForm(this._D, this._cmp, this._in(f), this._basis, quots);
    return { quotients: this._basis.map((_, i) => quots[i] ? fieldPoly(this.ring, quots[i]) : this.ring.zero), remainder: fieldPoly(this.ring, r) };
  }
  contains(f) {
    return normalForm(this._D, this._cmp, this._in(f), this._basis).e.length === 0;
  }
  _certify() {
    if (this._certified)
      return;
    const res = buchberger(this._D, this._cmp, this.generators.map((g) => toInternal(this.ring, g, false)), { track: true, maxPairs: this._options.maxPairs, timeLimit: this._options.timeLimit });
    this._basis = res.basis;
    this._certified = true;
  }
  get cofactors() {
    this._certify();
    return this._basis.map((g) => g.cof.map((c) => fieldPoly(this.ring, c)));
  }
  express(f) {
    const F = this.ring.from(f);
    this._certify();
    const quots = [];
    const r = normalForm(this._D, this._cmp, this._in(F), this._basis, quots);
    if (r.e.length)
      throw new RangeError("that polynomial is not in the ideal: its normal form is " + fieldPoly(this.ring, r).toString());
    const D = this._D;
    const cmp = this._cmp;
    const n = this.generators.length;
    let out = Array.from({ length: n }, () => ZEROP);
    quots.forEach((q, i) => {
      if (!q)
        return;
      const cof = this._basis[i].cof;
      out = out.map((o, k) => cof[k].e.length ? lin(D, cmp, null, null, o, D.neg(D.one), null, mulP(D, cmp, q, cof[k])) : o);
    });
    const cofactors = out.map((c) => fieldPoly(this.ring, c));
    let sum = this.ring.zero;
    cofactors.forEach((c, k) => {
      sum = sum.add(c.mul(this.generators[k]));
    });
    return { cofactors, check: sum.equals(F) };
  }
  verify() {
    const generatorsReduce = this.generators.every((g) => this.contains(g));
    let sPairsReduce = true;
    let pairs = 0;
    for (let i = 0;i < this.basis.length && sPairsReduce; i += 1)
      for (let j = i + 1;j < this.basis.length && sPairsReduce; j += 1) {
        if (coprimeExp(this._basis[i].lm, this._basis[j].lm))
          continue;
        pairs += 1;
        if (!this.contains(sPolynomial2(this.basis[i], this.basis[j])))
          sPairsReduce = false;
      }
    const cof = this.cofactors;
    const basisInIdeal = this.basis.every((g, i) => {
      let sum = this.ring.zero;
      cof[i].forEach((c, k) => {
        sum = sum.add(c.mul(this.generators[k]));
      });
      return sum.equals(g);
    });
    return { generatorsReduce, sPairsReduce, basisInIdeal, sPairsChecked: pairs, ok: generatorsReduce && sPairsReduce && basisInIdeal };
  }
  get dimension() {
    if (this._dim !== undefined)
      return this._dim;
    if (this.isTrivial)
      return this._dim = -1;
    const n = this.ring.n;
    const lms = this._basis.map((g) => g.lm);
    let best = 0;
    for (let mask = 0;mask < 1 << n; mask += 1) {
      let size = 0;
      for (let i = 0;i < n; i += 1)
        if (mask & 1 << i)
          size += 1;
      if (size <= best)
        continue;
      if (lms.every((e) => e.some((x, i) => x > 0 && !(mask & 1 << i))))
        best = size;
    }
    return this._dim = best;
  }
  get isZeroDimensional() {
    return this.dimension === 0;
  }
  standardMonomials({ limit = 20000 } = {}) {
    if (this.isTrivial)
      return [];
    if (!this.isZeroDimensional)
      throw new RangeError("the quotient is not finite-dimensional: the ideal has dimension " + this.dimension);
    if (this._std)
      return this._std.map((e) => this._mono(e));
    const lms = this._basis.map((g) => g.lm);
    const n = this.ring.n;
    const seen = new Set;
    const out = [];
    const queue = [new Array(n).fill(0)];
    seen.add(keyOf(queue[0]));
    while (queue.length) {
      const e = queue.shift();
      out.push(e);
      if (out.length > limit)
        throw new RangeError(`more than ${limit} standard monomials`);
      for (let i = 0;i < n; i += 1) {
        const f = e.slice();
        f[i] += 1;
        const k = keyOf(f);
        if (seen.has(k) || lms.some((l) => dividesExp(l, f)))
          continue;
        seen.add(k);
        queue.push(f);
      }
    }
    out.sort(this._cmp);
    this._std = out;
    return out.map((e) => this._mono(e));
  }
  _mono(e) {
    return new MPoly2(this.ring, new Map([[keyOf(e), { e, c: this.ring.K.one }]]));
  }
  get quotientDimension() {
    if (this.isTrivial)
      return 0;
    if (!this.isZeroDimensional)
      return Infinity;
    this.standardMonomials();
    return this._std.length;
  }
  toString() {
    return `Gröbner basis (${this.ring.order}) of ${this.basis.length}: ${this.basis.join(", ")}`;
  }
}
function groebner2(polys, { order, certificates = false, maxPairs = 200000, timeLimit = 0 } = {}) {
  const list = Array.isArray(polys) ? polys : [polys];
  if (!list.length)
    throw new RangeError("give at least one polynomial");
  const first = list.find((p) => p instanceof MPoly2);
  if (!first)
    throw new TypeError('give polynomials of a ring: ring("x, y").poly("x^2 - y")');
  let R = first.ring;
  if (order !== undefined)
    R = R.withOrder(order);
  if (!(R instanceof PolyRing2))
    throw new TypeError("not a polynomial ring");
  const gens = list.map((p) => R.from(p)).filter((p) => !p.isZero());
  return new GroebnerBasis2(R, gens, { certificates, maxPairs, timeLimit });
}
// ../shelf/structures/src/ideal.js
class Span {
  constructor(K) {
    this.K = K;
    this.rows = [];
    this.count = 0;
  }
  reduce(v) {
    const K = this.K;
    const w = new Map(v);
    const comb = new Array(this.count).fill(K.zero);
    for (const row of this.rows) {
      const f = w.get(row.pivot);
      if (f === undefined)
        continue;
      for (const [k, c] of row.vec) {
        const cur = w.get(k);
        const nv = cur === undefined ? K.neg(K.mul(f, c)) : K.sub(cur, K.mul(f, c));
        if (K.sign(nv) === 0)
          w.delete(k);
        else
          w.set(k, nv);
      }
      row.comb.forEach((c, i) => {
        if (K.sign(c) !== 0)
          comb[i] = K.add(comb[i], K.mul(f, c));
      });
    }
    return { residual: w, comb };
  }
  add(v) {
    const K = this.K;
    const { residual, comb } = this.reduce(v);
    if (!residual.size)
      return comb;
    const [pivot, lead] = residual.entries().next().value;
    const inv = K.inv(lead);
    const vec = new Map;
    for (const [k, c] of residual)
      vec.set(k, K.mul(c, inv));
    const rc = comb.map((c) => K.neg(K.mul(c, inv)));
    rc.push(inv);
    this.rows.push({ pivot, vec, comb: rc });
    this.count += 1;
    return null;
  }
}
var vecOf = (f) => {
  const v = new Map;
  for (const [k, t] of f._m)
    v.set(k, t.c);
  return v;
};
var TEMP = "t_";
var freshName = (R, base = TEMP) => {
  let name = base;
  while (R.vars.includes(name))
    name += "_";
  return name;
};

class Ideal2 {
  constructor(R, generators) {
    if (!(R instanceof PolyRing2))
      throw new TypeError('an ideal needs a polynomial ring: ideal(ring("x, y"), [...])');
    this.ring = R;
    this.generators = Object.freeze(generators.map((g) => R.from(g)).filter((g) => !g.isZero()));
    this._gb = null;
  }
  get groebner() {
    if (!this._gb)
      this._gb = this.generators.length ? groebner2([...this.generators]) : new GroebnerBasis2(this.ring, [], {});
    return this._gb;
  }
  get basis() {
    return this.groebner.basis;
  }
  get isZero() {
    return this.generators.length === 0;
  }
  get isWhole() {
    return this.groebner.isTrivial;
  }
  get isProper() {
    return !this.isWhole;
  }
  contains(f) {
    return this.groebner.contains(f);
  }
  reduce(f) {
    return this.groebner.reduce(f);
  }
  express(f) {
    if (this.isZero)
      throw new RangeError("the zero ideal contains only 0");
    return this.groebner.express(f);
  }
  isSubsetOf(J) {
    return this.generators.every((g) => J.contains(g));
  }
  equals(J) {
    return this.isSubsetOf(J) && J.isSubsetOf(this);
  }
  _same(J) {
    if (!(J instanceof Ideal2))
      return new Ideal2(this.ring, Array.isArray(J) ? J : [J]);
    if (J.ring !== this.ring && !J.ring.equals(this.ring))
      return new Ideal2(this.ring, J.generators.map((g) => g.into(this.ring)));
    return J;
  }
  add(J) {
    J = this._same(J);
    return new Ideal2(this.ring, [...this.generators, ...J.generators]);
  }
  mul(J) {
    J = this._same(J);
    return new Ideal2(this.ring, this.generators.flatMap((f) => J.generators.map((g) => f.mul(g))));
  }
  pow(n) {
    if (!Number.isInteger(n) || n < 1)
      throw new RangeError("the power must be a positive whole number");
    let out = this;
    for (let k = 1;k < n; k += 1)
      out = out.mul(this);
    return out;
  }
  _extended() {
    const R = this.ring;
    const t = freshName(R);
    const S = new PolyRing2([t, ...R.vars], { field: R.field, order: eliminationOrder2(R.n + 1, [0]) });
    return { S, t: S.gens[0] };
  }
  _dropT(S, gens) {
    const R = this.ring;
    return gens.filter((g) => g.degree(0) === 0).map((g) => g.into(R));
  }
  intersect(J) {
    J = this._same(J);
    if (this.isZero || J.isZero)
      return new Ideal2(this.ring, []);
    const { S, t } = this._extended();
    const one = S.one;
    const gens = [...this.generators.map((f) => t.mul(f.into(S))), ...J.generators.map((g) => one.sub(t).mul(g.into(S)))];
    return new Ideal2(this.ring, this._dropT(S, groebner2(gens).basis));
  }
  quotient(J) {
    J = this._same(J);
    let out = null;
    for (const g of J.generators) {
      const meet = this.intersect(new Ideal2(this.ring, [g]));
      const part = new Ideal2(this.ring, meet.basis.map((h) => h.div(g)));
      out = out ? out.intersect(part) : part;
    }
    return out ?? new Ideal2(this.ring, [this.ring.one]);
  }
  saturate(f) {
    if (f instanceof Ideal2) {
      let out = null;
      for (const g of f.generators) {
        const part = this.saturate(g);
        out = out ? out.intersect(part) : part;
      }
      return out ?? new Ideal2(this.ring, [this.ring.one]);
    }
    const F = this.ring.from(f);
    const { S, t } = this._extended();
    const gens = [...this.generators.map((g) => g.into(S)), S.one.sub(t.mul(F.into(S)))];
    return new Ideal2(this.ring, this._dropT(S, groebner2(gens).basis));
  }
  radicalContains(f, { certificate = false } = {}) {
    const F = this.ring.from(f);
    const { S, t } = this._extended();
    const gens = [...this.generators.map((g) => g.into(S)), S.one.sub(t.mul(F.into(S)))];
    const G = groebner2(gens, { certificates: certificate });
    if (!certificate)
      return G.isTrivial;
    if (!G.isTrivial)
      return { holds: false };
    const ex = G.express(S.one);
    const R = this.ring;
    const parts = ex.cofactors.slice(0, this.generators.length).map((a) => a.coefficients(0));
    const power = Math.max(0, ...parts.map((cs) => cs.length - 1));
    const powers = [R.one];
    for (let k = 1;k <= power; k += 1)
      powers.push(powers[k - 1].mul(F));
    const cofactors = parts.map((cs) => cs.reduce((sum, c, j) => sum.add(c.into(R).mul(powers[power - j])), R.zero));
    const total = cofactors.reduce((sum, c, i) => sum.add(c.mul(this.generators[i])), R.zero);
    return { holds: true, power, cofactors, check: ex.check && total.equals(powers[power]), extended: { ring: S, generators: gens, cofactors: ex.cofactors } };
  }
  exponentOf(f, { limit = 64 } = {}) {
    if (!this.radicalContains(f))
      return null;
    let p = this.ring.one;
    const F = this.reduce(f);
    for (let k = 1;k <= limit; k += 1) {
      p = this.reduce(p.mul(F));
      if (p.isZero())
        return k;
    }
    throw new RangeError(`no power up to ${limit} is in the ideal, though some power is`);
  }
  eliminate(vars) {
    const R = this.ring;
    const idx = (Array.isArray(vars) ? vars : [vars]).map((v) => R.indexOf(v));
    if (this.isZero)
      return this;
    const S = R.withOrder(eliminationOrder2(R.n, idx));
    const G = groebner2(this.generators.map((g) => g.into(S)));
    return new Ideal2(R, G.basis.filter((g) => idx.every((i) => g.degree(i) === 0)).map((g) => g.into(R)));
  }
  get dimension() {
    return this.isZero ? this.ring.n : this.groebner.dimension;
  }
  get isZeroDimensional() {
    return !this.isZero && this.groebner.isZeroDimensional;
  }
  get degree() {
    return this.isZero ? Infinity : this.groebner.quotientDimension;
  }
  standardMonomials(options) {
    return this.groebner.standardMonomials(options);
  }
  _needFinite(what) {
    if (!this.isZeroDimensional && !this.isWhole)
      throw new RangeError(`${what} needs an ideal with finitely many solutions; this one has dimension ${this.dimension}`);
  }
  minimalPolynomial(f) {
    this._needFinite("the minimal polynomial");
    const K = this.ring.K;
    const F = this.reduce(f);
    const span = new Span(K);
    let p = this.reduce(this.ring.one);
    for (;; ) {
      const rel = span.add(vecOf(p));
      if (rel)
        return [...rel.map((c) => K.toPublic(K.neg(c))), K.toPublic(K.one)];
      p = this.reduce(p.mul(F));
    }
  }
  radical() {
    const R = this.ring;
    if (this.isZero || this.isWhole)
      return this;
    if (R.K.characteristic !== 0n && R.K.characteristic !== 0)
      throw new RangeError("the radical is computed over fields of characteristic 0");
    if (this.basis.length === 1)
      return new Ideal2(R, [squareFreePart2(this.basis[0])]);
    if (this.basis.every((g) => g.isMonomial()))
      return new Ideal2(R, this.basis.map((g) => R.monomial(g.leadingExponents().map((e) => Math.min(e, 1)))));
    this._needFinite("the radical");
    const extra = R.vars.map((_, i) => squareFreePart2(this._minPolyIn(i)));
    return new Ideal2(R, [...this.basis, ...extra]);
  }
  _minPolyIn(i) {
    const R = this.ring;
    return R.fromUnivariate(this.minimalPolynomial(R.gens[i]), i);
  }
  isRadical() {
    if (this.isZero || this.isWhole)
      return true;
    if (this.basis.length !== 1 && !this.isZeroDimensional && !this.basis.every((g) => g.isMonomial()))
      return null;
    return this.radical().isSubsetOf(this);
  }
  isMaximal() {
    if (this.isWhole)
      return false;
    if (this.isZero)
      return false;
    if (!this.isZeroDimensional)
      return false;
    if (this.ring.K !== QQ2)
      return null;
    const s = separating(this);
    if (!s.radical)
      return false;
    return factor3(s.integerMinimal).factors.length === 1;
  }
  isPrime() {
    if (this.isWhole)
      return false;
    if (this.isZero)
      return true;
    if (this.isZeroDimensional)
      return this.isMaximal();
    if (this.ring.K !== QQ2)
      return null;
    if (this.basis.length === 1) {
      const fs = factor2(this.basis[0]).factors;
      return fs.length === 1 && fs[0].multiplicity === 1;
    }
    if (this.basis.every((g) => g.degree() === 1))
      return true;
    return null;
  }
  quotientRing() {
    return new QuotientRing2(this);
  }
  solve(options) {
    return solveIdeal(this, options);
  }
  toString() {
    return this.isZero ? "(0)" : `(${this.generators.join(", ")})`;
  }
}
function ideal2(R, generators) {
  if (R instanceof PolyRing2)
    return new Ideal2(R, Array.isArray(generators) ? generators : generators === undefined ? [] : [generators]);
  const list = Array.isArray(R) ? R : [R];
  const first = list.find((p) => p instanceof MPoly2);
  if (!first)
    throw new TypeError("ideal(ring, generators), or ideal([f, g]) with polynomials of one ring");
  return new Ideal2(first.ring, list);
}
function chineseRemainder2(I, J) {
  const R = I.ring;
  J = I._same(J);
  const sum = I.add(J);
  if (!sum.isWhole)
    return { comaximal: false, sum };
  const ex = sum.express(R.one);
  let a = R.zero;
  I.generators.forEach((g, k) => {
    a = a.add(ex.cofactors[k].mul(g));
  });
  const b = R.one.sub(a);
  const meet = I.intersect(J);
  return {
    comaximal: true,
    a,
    b,
    intersection: meet,
    productIsIntersection: I.mul(J).equals(meet),
    lift: (f, g) => meet.reduce(R.from(f).mul(b).add(R.from(g).mul(a)))
  };
}

class QuotientElement2 {
  constructor(A, rep) {
    this.parent = A;
    this.rep = rep;
  }
  add(o) {
    return this.parent.of(this.rep.add(this.parent.of(o).rep));
  }
  sub(o) {
    return this.parent.of(this.rep.sub(this.parent.of(o).rep));
  }
  neg() {
    return new QuotientElement2(this.parent, this.rep.neg());
  }
  mul(o) {
    return this.parent.of(this.rep.mul(this.parent.of(o).rep));
  }
  pow(n) {
    if (!Number.isInteger(n))
      throw new RangeError("the power must be a whole number");
    if (n < 0)
      return this.inverse().pow(-n);
    let out = this.parent.one;
    let base = this;
    for (let k = n;k > 0; k >>= 1) {
      if (k & 1)
        out = out.mul(base);
      base = base.mul(base);
    }
    return out;
  }
  equals(o) {
    return this.rep.equals(this.parent.of(o).rep);
  }
  isZero() {
    return this.rep.isZero();
  }
  isUnit() {
    return this.parent.ideal.add([this.rep]).isWhole;
  }
  inverse() {
    const A = this.parent;
    const R = A.ring;
    const J = new Ideal2(R, [this.rep, ...A.ideal.generators]);
    if (!J.isWhole)
      throw new RangeError(`${this} has no inverse in ${A}`);
    return A.of(J.express(R.one).cofactors[0]);
  }
  div(o) {
    return this.mul(this.parent.of(o).inverse());
  }
  isZeroDivisor() {
    if (this.isZero())
      return !this.parent.ideal.isWhole;
    const I = this.parent.ideal;
    return !I.quotient(this.rep).isSubsetOf(I);
  }
  isNilpotent() {
    return this.parent.ideal.radicalContains(this.rep);
  }
  minimalPolynomial() {
    return this.parent.ideal.minimalPolynomial(this.rep);
  }
  matrix() {
    const A = this.parent;
    const K = A.ring.K;
    const basis = A.basis;
    const index = new Map(basis.map((m, i) => [keyOf(m._lead().e), i]));
    const M = basis.map(() => basis.map(() => K.toPublic(K.zero)));
    basis.forEach((m, j) => {
      const img = A.ideal.reduce(m.mul(this.rep));
      for (const [k, t] of img._m)
        M[index.get(k)][j] = K.toPublic(t.c);
    });
    return M;
  }
  toString() {
    return this.rep.toString();
  }
}

class QuotientRing2 {
  constructor(I) {
    this.ideal = I;
    this.ring = I.ring;
    this.zero = new QuotientElement2(this, this.ring.zero);
    this.one = new QuotientElement2(this, I.reduce(this.ring.one));
    this.gens = this.ring.gens.map((g) => this.of(g));
  }
  of(x) {
    if (x instanceof QuotientElement2) {
      if (x.parent !== this)
        throw new TypeError("that element belongs to another quotient ring");
      return x;
    }
    return new QuotientElement2(this, this.ideal.reduce(this.ring.from(x)));
  }
  get dimension() {
    return this.ideal.degree;
  }
  get isFinite() {
    return this.ideal.isWhole || this.ideal.isZeroDimensional;
  }
  get basis() {
    return this.ideal.standardMonomials();
  }
  get isZeroRing() {
    return this.ideal.isWhole;
  }
  isField() {
    return this.ideal.isMaximal();
  }
  isIntegralDomain() {
    return this.ideal.isPrime();
  }
  isReduced() {
    return this.ideal.isRadical();
  }
  asField({ name = null } = {}) {
    if (this.isField() !== true)
      throw new RangeError(`${this} is not known to be a field`);
    const of = (x) => this.of(x);
    return {
      name: name ?? this.toString(),
      characteristic: this.ring.K.characteristic,
      zero: this.zero,
      one: this.one,
      add: (a, b) => of(a).add(b),
      sub: (a, b) => of(a).sub(b),
      mul: (a, b) => of(a).mul(b),
      div: (a, b) => of(a).div(b),
      neg: (a) => of(a).neg(),
      inv: (a) => of(a).inverse(),
      sign: (a) => of(a).isZero() ? 0 : 1,
      equals: (a, b) => of(a).equals(b),
      from: of,
      format: (a) => `(${a})`
    };
  }
  toString() {
    return `${this.ring}/${this.ideal}`;
  }
}
var lcmInt = (a, b) => {
  const g = (x, y) => y ? g(y, x % y) : x < 0n ? -x : x;
  return a / g(a, b) * b;
};
var toInts = (pairs) => {
  let L = 1n;
  for (const [, d] of pairs)
    L = lcmInt(L, d);
  return pairs.map(([n, d]) => n * (L / d));
};
function separating(I) {
  if (I._sep)
    return I._sep;
  const R = I.ring;
  const rad = I.radical();
  const radical = rad.isSubsetOf(I);
  const D = rad.degree;
  const K = R.K;
  const n = R.n;
  const forms = [];
  for (let i = n - 1;i >= 0; i -= 1)
    forms.push(R.vars.map((_, j) => j === i ? 1 : 0));
  for (let s = 1;s <= 12 + D * D; s += 1)
    forms.push(R.vars.map((_, j) => s ** j));
  for (const c of forms) {
    let u = R.zero;
    c.forEach((k, j) => {
      if (k)
        u = u.add(R.gens[j].scale(k));
    });
    const span = new Span(K);
    const powers = [];
    let p = rad.reduce(R.one);
    let rel = null;
    while (powers.length <= D) {
      rel = span.add(vecOf(p));
      if (rel)
        break;
      powers.push(p);
      p = rad.reduce(p.mul(u));
    }
    if (powers.length !== D)
      continue;
    const minimal = [...rel.map((x) => K.neg(x)), K.one];
    const coordinates = R.gens.map((g) => {
      const { residual, comb } = span.reduce(vecOf(rad.reduce(g)));
      if (residual.size)
        throw new Error("internal: the powers of the separating element do not span the quotient");
      return comb;
    });
    return I._sep = { radical, rad, degree: D, form: c, minimal, integerMinimal: toInts(minimal), coordinates };
  }
  throw new RangeError("no separating linear form was found");
}
var evalFloat = (coeffs, x) => coeffs.reduceRight((acc, [n, d]) => acc * x + Number(n) / Number(d), 0);
function solveIdeal(I, { complex = false } = {}) {
  const R = I.ring;
  if (R.K !== QQ2)
    throw new TypeError("solve works over the rationals");
  const vars = R.vars;
  if (I.isWhole)
    return { finite: true, dimension: -1, count: 0, multiplicity: 0, real: [], components: [], variables: [...vars] };
  if (!I.isZeroDimensional)
    return { finite: false, dimension: I.dimension, variables: [...vars] };
  const s = separating(I);
  const QQx = (pairs) => pairs.map((c) => QQ2.toPublic(c));
  const components = [];
  const real = [];
  const complexSolutions = [];
  for (const { factor: f } of factor3(s.integerMinimal).factors) {
    const deg = f.length - 1;
    const base = new NumberField2(f, { name: "θ", check: false });
    const coords = s.coordinates.map((c) => base.of(c.length ? c : [[0n, 1n]]));
    const field = (root) => new NumberField2(f, { name: "θ", root, check: false });
    const realRoots = isolate2(f).map((theta) => ({ F: field(theta), theta }));
    const others = complex ? roots3(f, { complex: true }).map((r) => r.value).filter((z) => !(z instanceof AlgebraicReal2)).map((theta) => ({ F: field(theta), theta })) : [];
    components.push({
      field: base,
      minimalPolynomial: f.map((c) => c),
      degree: deg,
      realCount: realRoots.length,
      coordinates: Object.fromEntries(vars.map((v, i) => [v, coords[i]]))
    });
    const build = ({ F, theta }, isReal) => {
      const cs = s.coordinates.map((c) => F.of(c.length ? c : [[0n, 1n]]));
      const sol = { real: isReal, theta, field: F, coordinates: Object.fromEntries(vars.map((v, i) => [v, cs[i]])) };
      let cache = null;
      Object.defineProperty(sol, "values", {
        enumerable: true,
        get: () => cache ??= Object.fromEntries(vars.map((v, i) => [v, cs[i].toAlgebraic()]))
      });
      if (isReal) {
        const t = theta.toNumber();
        sol.approx = Object.fromEntries(vars.map((v, i) => [v, evalFloat(cs[i].c.length ? cs[i].c : [[0n, 1n]], t)]));
      }
      sol.toString = () => `(${vars.map((v) => `${v} = ${String(sol.values[v])}`).join(", ")})`;
      return sol;
    };
    for (const r of realRoots)
      real.push(build(r, true));
    for (const r of others)
      complexSolutions.push(build(r, false));
  }
  real.sort((a, b) => {
    for (const v of vars)
      if (Math.abs(a.approx[v] - b.approx[v]) > 0.000000000001)
        return a.approx[v] - b.approx[v];
    return 0;
  });
  const out = {
    finite: true,
    dimension: 0,
    variables: [...vars],
    count: s.degree,
    multiplicity: I.degree,
    radical: s.radical,
    real,
    components,
    parametrization: {
      form: Object.fromEntries(vars.map((v, i) => [v, s.form[i]])),
      minimalPolynomial: QQx(s.minimal),
      coordinates: Object.fromEntries(vars.map((v, i) => [v, QQx(s.coordinates[i].length ? s.coordinates[i] : [[0n, 1n]])]))
    }
  };
  if (complex)
    out.complex = complexSolutions;
  return out;
}
function solve2(R, polys, options) {
  if (R instanceof Ideal2)
    return solveIdeal(R, polys);
  if (R instanceof PolyRing2)
    return solveIdeal(ideal2(R, polys), options);
  return solveIdeal(ideal2(R), polys);
}
export { QQ2, ORDERS2, keyOf, PolyRing2, ring2, MPoly2, gcd3, lcm2, content2, primitivePart2, squareFree3, squareFreePart2, integerPrimitive2, factor2, isIrreducible2, RationalFunction2, fractions2, sPolynomial2, eliminationOrder2, GroebnerBasis2, groebner2, Ideal2, ideal2, chineseRemainder2, QuotientElement2, QuotientRing2, solve2 };

//# debugId=CD3A7D9D6C833F5364756E2164756E21
//# sourceMappingURL=chunk-48tcs111.js.map
