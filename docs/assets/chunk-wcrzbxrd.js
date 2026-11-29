import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  support,
  exact2,
  toRix,
  fromRix,
  addRealMethods,
  LibraryBridge
} from "./chunk-e4ct7nvv.js";
import {
  algebraic_default
} from "./chunk-kxwvm2pq.js";
import {
  tagged,
  carry
} from "./chunk-jxr9v655.js";
import {
  AlgebraicReal2,
  ComplexAlgebraic2,
  isReal2,
  fromRational3,
  roots3,
  format3
} from "./chunk-r4mdgpy0.js";

// ../rix-bridge/src/algebraic-value.js
var KEY = "__ratmathAlgebraic";
var ENCLOSURE_BITS = 24;
var methods = new LibraryBridge({ name: "algebraic", library: {}, manifest: algebraic_default });
function decorate(record, number) {
  const [typeName, info] = methods.typeInfo(number);
  for (const [key, method] of methods.inherited(number, typeName, info))
    if (!record._ext.has(key))
      record._ext.set(key, method);
  record._ext.set("__host", { type: "host_object", object: number });
  record._ext.set("HELP", { type: "method_builtin", name: "Help", impl: (args) => methods.memberHelp(typeName, info, record._ext, args[1]) });
  if (isReal2(number)) {
    addRealMethods(record._ext, {
      backend: "ratmath-algebraic",
      representation: "minimalPolynomialWithIsolatingInterval",
      enclose: (bits) => number.interval(bits + 1).map((q) => new Rational(q.numerator ?? q[0], q.denominator ?? q[1]))
    });
  }
}
var pairOf = (q) => [q.numerator, q.denominator];
function algebraicToRix2(a) {
  if (isReal2(a)) {
    const r = a.rational;
    if (r)
      return exact2({ numerator: r[0], denominator: r[1] });
  }
  const fields = { text: format3(a), poly: a.poly };
  if (isReal2(a)) {
    fields.at = { low: a.interval(ENCLOSURE_BITS)[0], high: a.interval(ENCLOSURE_BITS)[1] };
  } else {
    const box = a.box(ENCLOSURE_BITS);
    fields.re = { low: box.re[0], high: box.re[1] };
    fields.im = { low: box.im[0], high: box.im[1] };
  }
  const value = toRix(fields);
  carry(value, KEY, a);
  tagged(value, "AlgebraicNumber");
  decorate(value, a);
  return value;
}
function algebraicFromRix2(value, who) {
  if (value?.[KEY])
    return value[KEY];
  if (value?.type === "map" && value.entries.has("poly"))
    return fromRecord(value, who);
  const q = fromRix(value);
  if (q && typeof q === "object" && typeof q.numerator === "bigint")
    return fromRational3(pairOf(q));
  throw new Error(`${who} expects an exact number or an algebraic number from .shelf.algebraic or .shelf.linalg`);
}
function coefficientsFromRix2(value, who) {
  const list = fromRix(value);
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error(`${who} expects coefficients such as [-2, 0, 1] for x^2 - 2 (constant term first)`);
  }
  return list.map((c) => {
    if (!c || typeof c.numerator !== "bigint")
      throw new Error(`${who}: coefficients must be exact numbers`);
    return pairOf(c);
  });
}
function fromRecord(value, who) {
  const fields = fromRix(value);
  const poly = fields.poly.map((c) => [c.numerator, c.denominator]);
  const complex = fields.re !== undefined;
  const candidates = roots3(poly, { complex }).map((r) => r.value).filter((a) => {
    if (complex) {
      if (isReal2(a))
        return false;
      const box = a.box(ENCLOSURE_BITS + 8);
      return overlaps(box.re, fields.re) && overlaps(box.im, fields.im);
    }
    if (!isReal2(a))
      return false;
    return overlaps(a.interval(ENCLOSURE_BITS + 8), fields.at);
  });
  if (candidates.length !== 1)
    throw new Error(`${who}: the record's enclosure does not single out one root of its polynomial`);
  return candidates[0];
}
var less = (a, b) => a.numerator * b.denominator < b.numerator * a.denominator;
var overlaps = ([lo, hi], box) => !less(hi, box.low) && !less(box.high, lo);
support.algebraic = {
  is: (value) => value instanceof AlgebraicReal2 || value instanceof ComplexAlgebraic2,
  toRix: algebraicToRix2,
  fromRix: algebraicFromRix2
};

export { algebraicToRix2, algebraicFromRix2, coefficientsFromRix2 };

//# debugId=3487B5EB0996BF1F64756E2164756E21
//# sourceMappingURL=chunk-wcrzbxrd.js.map
