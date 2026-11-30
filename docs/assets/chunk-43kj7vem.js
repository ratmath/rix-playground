import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  gcd2,
  factorInt,
  Group2,
  Coset2,
  Action2,
  action2,
  regularAction2,
  conjugationAction2,
  cosetAction2,
  burnside2,
  cyclic2,
  dihedral2,
  dicyclic2,
  quaternion2,
  kleinFour2,
  permutationGroup2,
  symmetric2,
  alternating2,
  fromPermGroup2,
  matrixGroup2,
  GL2,
  SL2,
  PSL2,
  heisenberg2,
  directProduct2,
  semidirectProduct2,
  metacyclic2,
  ZZ2,
  polynomialDomain2,
  smithForm2,
  AbelianGroup2,
  abelianGroup2,
  cyclicProduct2,
  fromRelations2,
  abelianGroups2,
  reduceWord2,
  invertWord2,
  formatWord2,
  parseWord2,
  Presentation2,
  presentation2,
  presentationOf2,
  ChainComplex2,
  chainComplex2
} from "./chunk-c2frg2b8.js";
import {
  det2,
  sylvester2,
  resultant2,
  discriminant2,
  jacobian2,
  hessian2
} from "./chunk-5vnmq6t1.js";
import {
  QQ2,
  ORDERS2,
  keyOf,
  PolyRing2,
  ring2,
  MPoly2,
  gcd3,
  lcm2,
  content2,
  primitivePart2,
  squareFree3,
  squareFreePart2,
  integerPrimitive2,
  factor2,
  isIrreducible2,
  RationalFunction2,
  fractions2,
  sPolynomial2,
  eliminationOrder2,
  GroebnerBasis2,
  groebner2,
  Ideal2,
  ideal2,
  chineseRemainder2,
  QuotientElement2,
  QuotientRing2,
  solve2
} from "./chunk-48tcs111.js";
import {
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
  extend2
} from "./chunk-m3zt7v98.js";
import"./chunk-cbv3bcfv.js";
import {
  cyclotomic2,
  cosMinimal2
} from "./chunk-5eqgz37x.js";
import {
  modInverse2,
  modPow2,
  sqrtMod2,
  factorInteger2,
  totient2,
  primitiveRoot2,
  primeField2,
  isProbablePrime2,
  galoisField2
} from "./chunk-e7vct5vq.js";
import {
  NumberField2
} from "./chunk-f4s31n8j.js";
import {
  factor3,
  roots3
} from "./chunk-r4mdgpy0.js";

// ../shelf/structures/src/symmetric.js
function elementary(R, k) {
  if (!Number.isInteger(k) || k < 0)
    throw new RangeError("k must be a non-negative integer");
  if (k > R.n)
    return R.zero;
  const m = new Map;
  const pick = (start, left, e) => {
    if (left === 0) {
      m.set(keyOf(e), { e: [...e], c: R.K.one });
      return;
    }
    for (let i = start;i <= R.n - left; i += 1) {
      e[i] = 1;
      pick(i + 1, left - 1, e);
      e[i] = 0;
    }
  };
  pick(0, k, new Array(R.n).fill(0));
  return new MPoly2(R, m);
}
function powerSum(R, k) {
  if (!Number.isInteger(k) || k < 0)
    throw new RangeError("k must be a non-negative integer");
  return R.gens.reduce((s, x) => s.add(x.pow(k)), R.zero);
}
function completeHomogeneous(R, k) {
  if (!Number.isInteger(k) || k < 0)
    throw new RangeError("k must be a non-negative integer");
  const m = new Map;
  const fill = (i, left, e) => {
    if (i === R.n - 1) {
      e[i] = left;
      m.set(keyOf(e), { e: [...e], c: R.K.one });
      return;
    }
    for (let a = 0;a <= left; a += 1) {
      e[i] = a;
      fill(i + 1, left - a, e);
    }
  };
  fill(0, k, new Array(R.n).fill(0));
  return new MPoly2(R, m);
}
function isSymmetric(f) {
  const R = f.ring;
  if (R.n < 2)
    return true;
  const apply = (perm) => {
    const m = new Map;
    for (const { e, c } of f._m.values()) {
      const ee = perm.map((p) => e[p]);
      m.set(keyOf(ee), { e: ee, c });
    }
    return new MPoly2(R, m);
  };
  const swap = R.vars.map((_, i) => i === 0 ? 1 : i === 1 ? 0 : i);
  const cycle = R.vars.map((_, i) => (i + 1) % R.n);
  return f.equals(apply(swap)) && f.equals(apply(cycle));
}
function toElementary(f, { prefix = "e" } = {}) {
  const R = f.ring;
  if (!isSymmetric(f))
    throw new RangeError(`${f} is not symmetric in ${R.vars.join(", ")}`);
  const L = R.order === "lex" ? R : R.withOrder("lex");
  const E = new PolyRing2(R.vars.map((_, i) => `${prefix}${i + 1}`), { field: R.field, order: "grlex" });
  const es = R.vars.map((_, i) => elementary(L, i + 1));
  let rest = f.into(L);
  const m = new Map;
  while (!rest.isZero()) {
    const { e, c } = rest._lead();
    const exps = e.map((a, i) => a - (e[i + 1] ?? 0));
    let prod = L.constant(c);
    exps.forEach((k, i) => {
      if (k > 0)
        prod = prod.mul(es[i].pow(k));
    });
    rest = rest.sub(prod);
    m.set(keyOf(exps), { e: exps, c });
  }
  return { polynomial: new MPoly2(E, m), ring: E };
}

// ../shelf/structures/src/hom.js
function extend(G, H, gens, images, { injective = false } = {}) {
  const f = new Int32Array(G.order).fill(-1);
  f[0] = 0;
  const used = injective ? new Uint8Array(H.order) : null;
  if (used)
    used[0] = 1;
  const list = [0];
  for (let i = 0;i < list.length; i += 1) {
    const x = list[i];
    for (let k = 0;k < gens.length; k += 1) {
      const y = G.mulIndex(x, gens[k]);
      const fy = H.mulIndex(f[x], images[k]);
      if (f[y] >= 0) {
        if (f[y] !== fy)
          return null;
        continue;
      }
      if (used) {
        if (used[fy])
          return null;
        used[fy] = 1;
      }
      f[y] = fy;
      list.push(y);
    }
  }
  return { map: f, size: list.length };
}

class Homomorphism {
  #map;
  constructor(source, target, map, { name = null } = {}) {
    this.source = source;
    this.target = target;
    this.#map = Int32Array.from(map);
    this.name = name;
  }
  apply(x) {
    const i = this.source.indexOf(x);
    if (i < 0)
      throw new RangeError(`${x} is not in the source group`);
    return this.target.elements[this.#map[i]];
  }
  applyIndex(i) {
    return this.#map[i];
  }
  get table() {
    return [...this.#map];
  }
  kernel() {
    const list = [];
    for (let i = 0;i < this.source.order; i += 1)
      if (this.#map[i] === 0)
        list.push(i);
    return this.source.subgroupFromIndices(list, null, "K");
  }
  image() {
    return this.target.subgroupFromIndices([...new Set(this.#map)], null);
  }
  preimage(K) {
    const m = this.target.maskOf(K);
    const list = [];
    for (let i = 0;i < this.source.order; i += 1)
      if (m[this.#map[i]])
        list.push(i);
    return this.source.subgroupFromIndices(list);
  }
  get isInjective() {
    return new Set(this.#map).size === this.source.order;
  }
  get isSurjective() {
    return new Set(this.#map).size === this.target.order;
  }
  get isIsomorphism() {
    return this.source.order === this.target.order && this.isInjective;
  }
  then(g) {
    return new Homomorphism(this.source, g.target, Array.from(this.#map, (y) => {
      const i = g.source === this.target ? y : g.source.indexOf(this.target.elements[y]);
      if (i < 0)
        throw new RangeError("the maps do not compose: an image lies outside the second map's source");
      return g.applyIndex(i);
    }));
  }
  inverse() {
    if (!this.isIsomorphism)
      throw new RangeError("only an isomorphism has an inverse");
    const inv = new Int32Array(this.source.order);
    this.#map.forEach((y, x) => {
      inv[y] = x;
    });
    return new Homomorphism(this.target, this.source, inv);
  }
  toString() {
    const G = this.source;
    const H = this.target;
    return `${this.name ? `${this.name}: ` : ""}${G} → ${H}, ${G.generators.map((g) => `${G.format(g)} ↦ ${H.format(this.apply(g))}`).join(", ")}`;
  }
}
function homomorphism(G, H, f, options = {}) {
  const res = tryHomomorphism(G, H, f, options);
  if (!res)
    throw new RangeError("these images do not define a homomorphism (a relation of the source group fails in the target)");
  return res;
}
function tryHomomorphism(G, H, f, { name = null } = {}) {
  let gens;
  let images;
  if (typeof f === "function") {
    const map = G.elements.map((x) => {
      const i = H.indexOf(f(x));
      if (i < 0)
        throw new RangeError(`f(${G.format(x)}) is not in ${H}`);
      return i;
    });
    for (let x = 0;x < G.order; x += 1)
      for (const s of G.gens)
        if (map[G.mulIndex(x, s)] !== H.mulIndex(map[x], map[s]))
          return null;
    return new Homomorphism(G, H, map, { name });
  }
  if (f instanceof Map) {
    gens = [...f.keys()].map((g) => G.indexOf(g));
    if (gens.some((i) => i < 0))
      throw new RangeError("a key of the map is not in the source group");
    images = [...f.values()].map((h) => H.indexOf(h));
  } else {
    if (f.length !== G.gens.length)
      throw new RangeError(`give one image for each of the ${G.gens.length} generators ${G.generators.map((g) => G.format(g)).join(", ")}`);
    gens = [...G.gens];
    images = f.map((h) => H.indexOf(h));
  }
  if (images.some((i) => i < 0))
    throw new RangeError("an image is not in the target group");
  const ext = extend(G, H, gens, images);
  if (!ext)
    return null;
  if (ext.size !== G.order)
    throw new RangeError("those elements do not generate the source group");
  return new Homomorphism(G, H, ext.map, { name });
}
var identityMap = (G) => new Homomorphism(G, G, [...Array(G.order).keys()], { name: "id" });
var trivialMap = (G, H) => new Homomorphism(G, H, new Array(G.order).fill(0));
var inclusion = (H, G) => new Homomorphism(H, G, H.elements.map((x) => G.indexOf(x)));
var projection = (Q) => new Homomorphism(Q.over, Q, Q.over.elements.map((x) => Q.indexOf(Q.cosetOf(x))), { name: "π" });
function profile(G) {
  const cls = G.conjugacyClasses();
  const sig = new Array(G.order);
  for (const c of cls)
    for (const i of c.indices)
      sig[i] = `${c.order}:${c.size}`;
  return sig;
}
function invariants(G) {
  const sig = profile(G);
  const counts = new Map;
  for (const s of sig)
    counts.set(s, (counts.get(s) ?? 0) + 1);
  return [G.order, G.isAbelian, G.centre().order, G.derivedSubgroup().order, [...counts].sort().join(";")].join("/");
}
function searchGenerators(G, sig) {
  const counts = new Map;
  for (const s of sig)
    counts.set(s, (counts.get(s) ?? 0) + 1);
  const gens = [];
  let inside = G.closeIndices([]);
  while (inside.list.length < G.order) {
    let best = null;
    for (let x = 1;x < G.order; x += 1) {
      if (inside.inside[x])
        continue;
      const K = G.closeIndices([...gens, x]);
      const score = [K.list.length, -counts.get(sig[x])];
      if (!best || score[0] > best.score[0] || score[0] === best.score[0] && score[1] > best.score[1])
        best = { x, K, score };
    }
    gens.push(best.x);
    inside = best.K;
  }
  return gens;
}
function* isoSearch(G, H, limit = Infinity) {
  if (G.order !== H.order)
    return;
  const sg = profile(G);
  const sh = profile(H);
  const gens = searchGenerators(G, sg);
  const candidates = gens.map((g) => {
    const out = [];
    for (let y = 0;y < H.order; y += 1)
      if (sh[y] === sg[g])
        out.push(y);
    return out;
  });
  const images = new Array(gens.length);
  let found = 0;
  function* rec(k) {
    if (k === gens.length) {
      const ext = extend(G, H, gens, images, { injective: true });
      if (ext && ext.size === G.order) {
        found += 1;
        yield ext.map;
      }
      return;
    }
    for (const y of candidates[k]) {
      images[k] = y;
      if (k + 1 < gens.length && !extend(G, H, gens.slice(0, k + 1), images.slice(0, k + 1), { injective: true }))
        continue;
      yield* rec(k + 1);
      if (found >= limit)
        return;
    }
  }
  yield* rec(0);
}
function isomorphism(G, H) {
  if (G.order !== H.order)
    return null;
  if (invariants(G) !== invariants(H))
    return null;
  for (const map of isoSearch(G, H, 1)) {
    const f = new Homomorphism(G, H, map);
    return homomorphism(G, H, G.generators.map((g) => f.apply(g)));
  }
  return null;
}
var isIsomorphic = (G, H) => isomorphism(G, H) !== null;
function automorphisms(G, { max = 50000 } = {}) {
  const out = [];
  for (const map of isoSearch(G, G)) {
    out.push(new Homomorphism(G, G, map));
    if (out.length > max)
      throw new RangeError(`more than ${max} automorphisms`);
  }
  return out;
}
function automorphismGroup(G, options) {
  const all = automorphisms(G, options);
  const key = (a) => [...G.gens].map((s) => a.applyIndex(s)).join(",");
  const byKey = new Map(all.map((a) => [key(a), a]));
  const mul = (a, b) => byKey.get([...G.gens].map((s) => a.applyIndex(b.applyIndex(s))).join(","));
  const fmt = (a) => key(a) === [...G.gens].join(",") ? "id" : G.generators.map((g) => `${G.format(g)}↦${G.format(a.apply(g))}`).join(", ");
  const A = Group2.fromElements(all, mul, { key: (a) => a instanceof Homomorphism ? key(a) : String(a), format: fmt, name: `Aut(${G})` });
  const innerKeys = new Set;
  for (let g = 0;g < G.order; g += 1)
    innerKeys.add([...G.gens].map((s) => G.mulIndex(G.mulIndex(g, s), G.invIndex(g))).join(","));
  A.inner = A.subgroupFromIndices([...innerKeys].map((k) => A.indexOf(byKey.get(k))), null, `Inn(${G})`);
  A.of = G;
  return A;
}
var innerAutomorphism = (G, g) => homomorphism(G, G, (x) => G.conjugate(x, g));
function firstIsomorphism(f) {
  const K = f.kernel();
  const Q = f.source.quotient(K);
  const I = f.image();
  const iso = homomorphism(Q, I, (c) => f.apply(f.source.elements[c.repIndex]));
  if (!iso.isIsomorphism)
    throw new Error("internal: the first isomorphism theorem failed");
  return Object.freeze({ kernel: K, quotient: Q, image: I, iso });
}
function secondIsomorphism(G, H, N) {
  if (!G.isNormal(N))
    throw new RangeError("N must be normal in G");
  const HN = G.join(H, N);
  if (HN.order !== G.product(H, N).length)
    throw new Error("internal: HN is not the product set");
  const I = G.intersection(H, N);
  const Hs = G.subgroupFromIndices(H.elements.map((x) => G.indexOf(x)));
  const left = Hs.quotient(Hs.subgroupFromIndices(I.elements.map((x) => Hs.indexOf(x)), null, "H∩N"));
  const right = HN.quotient(HN.subgroupFromIndices(N.elements.map((x) => HN.indexOf(x)), null, "N"));
  const iso = homomorphism(left, right, (c) => right.cosetOf(Hs.elements[c.repIndex]));
  if (!iso.isIsomorphism)
    throw new Error("internal: the second isomorphism theorem failed");
  return Object.freeze({ HN, HcapN: I, left, right, iso });
}
function thirdIsomorphism(G, N, K) {
  if (!G.isNormal(N) || !G.isNormal(K) || !K.contains(N))
    throw new RangeError("need normal subgroups N ⊆ K of G");
  const GN = G.quotient(N);
  const KN = GN.subgroupFromIndices([...new Set(K.elements.map((x) => GN.indexOf(GN.cosetOf(x))))], null, "K/N");
  const left = GN.quotient(KN);
  const right = G.quotient(K);
  const iso = homomorphism(left, right, (c) => right.cosetOf(G.elements[GN.elements[c.repIndex].repIndex]));
  if (!iso.isIsomorphism)
    throw new Error("internal: the third isomorphism theorem failed");
  return Object.freeze({ GN, KN, left, right, iso });
}

// ../shelf/structures/src/small.js
var C = cyclic2;
var named = (G, name) => {
  G.name = name;
  return G;
};
var x = (...gs) => directProduct2(...gs);
function pauli() {
  const P = x(C(4), dihedral2(4));
  const N = P.subgroup([[2, [2, 0]]]);
  N.name = "Z";
  return named(P.quotient(N), "C4 ∘ D4");
}
function c2c2SemiC4() {
  const V = x(C(2), C(2));
  return named(semidirectProduct2(V, C(4), (h) => h % 2 ? ([a, b]) => [b, a] : (v) => v), "(C2 × C2) ⋊ C4");
}
function c3c3SemiC2() {
  const N = x(C(3), C(3));
  return named(semidirectProduct2(N, C(2), (h) => h ? ([a, b]) => [(3 - a) % 3, (3 - b) % 3] : (v) => v), "(C3 × C3) ⋊ C2");
}
var TABLE = {
  1: [() => C(1)],
  2: [() => C(2)],
  3: [() => C(3)],
  4: [() => C(4), () => named(x(C(2), C(2)), "C2 × C2")],
  5: [() => C(5)],
  6: [() => C(6), () => named(symmetric2(3), "S3")],
  7: [() => C(7)],
  8: [() => C(8), () => named(x(C(4), C(2)), "C4 × C2"), () => named(x(C(2), C(2), C(2)), "C2 × C2 × C2"), () => dihedral2(4), () => quaternion2()],
  9: [() => C(9), () => named(x(C(3), C(3)), "C3 × C3")],
  10: [() => C(10), () => dihedral2(5)],
  11: [() => C(11)],
  12: [() => C(12), () => named(x(C(6), C(2)), "C6 × C2"), () => alternating2(4), () => dihedral2(6), () => dicyclic2(3)],
  13: [() => C(13)],
  14: [() => C(14), () => dihedral2(7)],
  15: [() => C(15)],
  16: [
    () => C(16),
    () => named(x(C(4), C(4)), "C4 × C4"),
    c2c2SemiC4,
    () => metacyclic2(4, 4, 3, { name: "C4 ⋊ C4" }),
    () => named(x(C(8), C(2)), "C8 × C2"),
    () => metacyclic2(8, 2, 5, { name: "M16" }),
    () => dihedral2(8),
    () => metacyclic2(8, 2, 3, { name: "SD16" }),
    () => named(dicyclic2(4), "Q16"),
    () => named(x(C(4), C(2), C(2)), "C4 × C2 × C2"),
    () => named(x(C(2), dihedral2(4)), "C2 × D4"),
    () => named(x(C(2), quaternion2()), "C2 × Q8"),
    pauli,
    () => named(x(C(2), C(2), C(2), C(2)), "C2 × C2 × C2 × C2")
  ],
  17: [() => C(17)],
  18: [() => C(18), () => named(x(C(6), C(3)), "C6 × C3"), () => dihedral2(9), () => named(x(symmetric2(3), C(3)), "S3 × C3"), c3c3SemiC2],
  19: [() => C(19)],
  20: [() => C(20), () => named(x(C(10), C(2)), "C10 × C2"), () => dihedral2(10), () => dicyclic2(5), () => metacyclic2(5, 4, 2, { name: "C5 ⋊ C4" })]
};
var SMALL_ORDER_LIMIT = 20;
var cache = new Map;
function smallGroups(n) {
  if (!Number.isInteger(n) || n < 1 || n > SMALL_ORDER_LIMIT)
    throw new RangeError(`the table of small groups covers orders 1 to ${SMALL_ORDER_LIMIT}`);
  if (!cache.has(n))
    cache.set(n, TABLE[n].map((make) => make()));
  return cache.get(n);
}
var numberOfGroups = (n) => smallGroups(n).length;
function identify(G) {
  if (G.order > SMALL_ORDER_LIMIT)
    return null;
  for (const S of smallGroups(G.order)) {
    const iso = isomorphism(G, S);
    if (iso)
      return Object.freeze({ name: S.name, group: S, iso });
  }
  throw new Error(`internal: a group of order ${G.order} matches nothing in the table of small groups`);
}

// ../shelf/structures/src/perm.js
function readPerm(p, n) {
  if (typeof p === "string") {
    const size = n ?? Math.max(0, ...[...p.matchAll(/\d+/g)].map((m) => Number(m[0])));
    return fromCycles2(p, size);
  }
  if (!Array.isArray(p))
    throw new TypeError('a permutation is an array of images (0-based) or cycle text such as "(1 2 3)"');
  const seen = new Array(p.length).fill(false);
  for (const x of p) {
    if (!Number.isInteger(x) || x < 0 || x >= p.length || seen[x])
      throw new RangeError(`[${p.join(", ")}] is not a permutation of 0..${p.length - 1}`);
    seen[x] = true;
  }
  return p;
}
function sign(p, n) {
  const perm = readPerm(p, n);
  const seen = new Array(perm.length).fill(false);
  let cycles = 0;
  for (let i = 0;i < perm.length; i += 1) {
    if (seen[i])
      continue;
    cycles += 1;
    for (let j = i;!seen[j]; j = perm[j])
      seen[j] = true;
  }
  return (perm.length - cycles) % 2 === 0 ? 1 : -1;
}
var isEven = (p, n) => sign(p, n) === 1;
var isOdd = (p, n) => sign(p, n) === -1;
function inversions(p, n) {
  const perm = readPerm(p, n);
  let count = 0;
  for (let i = 0;i < perm.length; i += 1)
    for (let j = i + 1;j < perm.length; j += 1)
      if (perm[i] > perm[j])
        count += 1;
  return count;
}

// ../shelf/structures/src/modules.js
var toQ = (x) => x instanceof Rational ? x : new Rational(String(x));
function companionMatrix(f) {
  const d = f.degree();
  if (d < 1)
    return [];
  const c = f.coefficients(f.ring.vars[0]).map((p) => p.isZero() ? new Rational(0n) : p.toConstant());
  const M = Array.from({ length: d }, () => Array.from({ length: d }, () => new Rational(0n)));
  for (let i = 1;i < d; i += 1)
    M[i][i - 1] = new Rational(1n);
  for (let i = 0;i < d; i += 1)
    M[i][d - 1] = (c[i] ?? new Rational(0n)).negate();
  return M;
}
function matrixModule(A, { variable = "x" } = {}) {
  const n = A.length;
  if (!n || A.some((r) => r.length !== n))
    throw new RangeError("a square matrix is needed");
  const D = polynomialDomain2(variable);
  const R = D.ring;
  const x = R.gen(0);
  const M = A.map((row, i) => row.map((a, j) => i === j ? x.sub(R.from(toQ(a))) : R.from(toQ(a)).neg()));
  const S = smithForm2(M, D);
  const inv = S.diagonal.filter((f) => f.degree() > 0);
  const elementary = [];
  for (const f of inv) {
    for (const { factor: g, multiplicity } of factor2(f).factors)
      elementary.push({ factor: g.monic(), multiplicity, divisor: g.monic().pow(multiplicity) });
  }
  elementary.sort((a, b) => a.divisor.degree() - b.divisor.degree() || String(a.factor).localeCompare(String(b.factor)));
  const blocks = inv.map(companionMatrix);
  const C = Array.from({ length: n }, () => Array.from({ length: n }, () => new Rational(0n)));
  let at = 0;
  for (const B of blocks) {
    B.forEach((row, i) => row.forEach((v, j) => {
      C[at + i][at + j] = v;
    }));
    at += B.length;
  }
  const charpoly = S.diagonal.reduce((p, f) => p.mul(f), R.one);
  return Object.freeze({
    ring: R,
    invariantFactors: inv,
    elementaryDivisors: elementary,
    minimalPolynomial: inv.length ? inv[inv.length - 1] : R.one,
    characteristicPolynomial: charpoly,
    rationalCanonical: C,
    blocks,
    isCyclic: inv.length <= 1,
    smith: S,
    toString: () => inv.length ? inv.map((f) => `Q[${variable}]/(${f})`).join(" ⊕ ") : "0"
  });
}
var integerModule = (relations, n) => fromRelations2(relations, n);

// ../shelf/structures/src/abelianise.js
function abelianInvariants(G) {
  return (G instanceof Presentation2 ? G : presentationOf2(G)).abelianInvariants();
}

// ../shelf/structures/src/rings.js
var B = (x) => {
  if (typeof x === "bigint")
    return x;
  if (typeof x === "number") {
    if (!Number.isInteger(x))
      throw new RangeError(`${x} is not a whole number`);
    return BigInt(x);
  }
  if (typeof x === "string" && /^-?\d+$/.test(x.trim()))
    return BigInt(x.trim());
  if (x && typeof x === "object" && "numerator" in x && x.denominator === 1n)
    return x.numerator;
  throw new RangeError(`${String(x)} is not a whole number`);
};
var abs = (a) => a < 0n ? -a : a;
var gcd = (a, b) => {
  a = abs(a);
  b = abs(b);
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var mod = (a, n) => (a % n + n) % n;
function egcd(a, b) {
  let [r0, r1, s0, s1, t0, t1] = [a, b, 1n, 0n, 0n, 1n];
  while (r1) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  return r0 < 0n ? [-r0, -s0, -t0] : [r0, s0, t0];
}
function isqrt(n) {
  if (n < 0n)
    return null;
  if (n < 2n)
    return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n)
    x -= 1n;
  while ((x + 1n) * (x + 1n) <= n)
    x += 1n;
  return x;
}
var exactSqrt = (n) => {
  const r = isqrt(n);
  return r !== null && r * r === n ? r : null;
};
var divisors = (n) => {
  let out = [1n];
  for (const { prime, exponent } of factorInteger2(n)) {
    const next = [];
    let pk = 1n;
    for (let k = 0;k <= exponent; k += 1) {
      for (const d of out)
        next.push(d * pk);
      pk *= prime;
    }
    out = next;
  }
  return out.sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
};
function crt(residues, moduli) {
  if (residues.length !== moduli.length || !residues.length)
    throw new RangeError("give as many residues as moduli, at least one");
  let x = 0n;
  let m = 1n;
  for (let i = 0;i < residues.length; i += 1) {
    const mi = abs(B(moduli[i]));
    if (mi === 0n)
      throw new RangeError("a modulus is zero");
    const ri = mod(B(residues[i]), mi);
    const [g, s] = egcd(m, mi);
    if ((ri - x) % g !== 0n)
      return null;
    const l = m / g * mi;
    x = mod(x + m * mod((ri - x) / g * s, mi / g), l);
    m = l;
  }
  return { value: x, modulus: m };
}

class ZnRing {
  constructor(n) {
    this.n = B(n);
    if (this.n < 1n)
      throw new RangeError("the modulus must be a positive whole number");
    this.factorization = factorInteger2(this.n);
    this.zero = 0n;
    this.one = mod(1n, this.n);
  }
  get characteristic() {
    return this.n;
  }
  get size() {
    return this.n;
  }
  of(a) {
    return mod(B(a), this.n);
  }
  add(a, b) {
    return mod(B(a) + B(b), this.n);
  }
  sub(a, b) {
    return mod(B(a) - B(b), this.n);
  }
  mul(a, b) {
    return mod(B(a) * B(b), this.n);
  }
  neg(a) {
    return mod(-B(a), this.n);
  }
  pow(a, e) {
    e = B(e);
    return e < 0n ? modPow2(this.inverse(a), -e, this.n) : modPow2(this.of(a), e, this.n);
  }
  isUnit(a) {
    return gcd(this.of(a), this.n) === 1n;
  }
  inverse(a) {
    if (!this.isUnit(a))
      throw new RangeError(`${this.of(a)} has no inverse modulo ${this.n}: it shares the factor ${gcd(this.of(a), this.n)} with the modulus`);
    return this.n === 1n ? 0n : modInverse2(this.of(a), this.n);
  }
  div(a, b) {
    return this.mul(a, this.inverse(b));
  }
  isZeroDivisor(a) {
    const x = this.of(a);
    return this.n > 1n && gcd(x, this.n) !== 1n;
  }
  get isField() {
    return isProbablePrime2(this.n);
  }
  get isIntegralDomain() {
    return this.isField;
  }
  get isReduced() {
    return this.factorization.every((f) => f.exponent === 1);
  }
  _small(what) {
    if (this.n > 100000n)
      throw new RangeError(`listing ${what} needs a modulus of at most 100000`);
  }
  elements() {
    this._small("the elements");
    return Array.from({ length: Number(this.n) }, (_, i) => BigInt(i));
  }
  units() {
    return this.elements().filter((a) => this.isUnit(a));
  }
  get unitCount() {
    return this.n === 1n ? 1n : totient2(this.n);
  }
  zeroDivisors() {
    return this.elements().filter((a) => a !== 0n && this.isZeroDivisor(a));
  }
  nilpotents() {
    const rad = this.factorization.reduce((p, f) => p * f.prime, 1n);
    this._small("the nilpotent elements");
    return this.elements().filter((a) => a % rad === 0n);
  }
  idempotents() {
    const parts = this.factorization.map((f) => f.prime ** BigInt(f.exponent));
    const out = [];
    for (let mask = 0;mask < 1 << parts.length; mask += 1) {
      out.push(crt(parts.map((_, i) => mask & 1 << i ? 1n : 0n), parts).value % this.n);
    }
    return out.sort((a, b) => a < b ? -1 : 1);
  }
  additiveOrder(a) {
    return this.n / gcd(this.of(a), this.n);
  }
  orderOf(a) {
    const x = this.of(a);
    if (!this.isUnit(x))
      throw new RangeError(`${x} is not a unit modulo ${this.n}`);
    if (this.n === 1n)
      return 1n;
    let ord = this.unitCount;
    for (const { prime } of factorInteger2(ord))
      while (ord % prime === 0n && modPow2(x, ord / prime, this.n) === 1n)
        ord /= prime;
    return ord;
  }
  unitGroup() {
    const cyclic = [];
    for (const { prime: p, exponent: k } of this.factorization) {
      if (p === 2n) {
        if (k === 2)
          cyclic.push(2n);
        else if (k > 2)
          cyclic.push(2n, 2n ** BigInt(k - 2));
      } else
        cyclic.push((p - 1n) * p ** BigInt(k - 1));
    }
    const byPrime = new Map;
    for (const c of cyclic)
      for (const { prime, exponent } of factorInteger2(c)) {
        if (!byPrime.has(prime))
          byPrime.set(prime, []);
        byPrime.get(prime).push(prime ** BigInt(exponent));
      }
    const rank = Math.max(0, ...[...byPrime.values()].map((l) => l.length));
    const invariants = Array.from({ length: rank }, () => 1n);
    for (const list of byPrime.values()) {
      list.sort((a, b) => a < b ? 1 : -1);
      list.forEach((q, i) => {
        invariants[rank - 1 - i] *= q;
      });
    }
    return { order: this.unitCount, invariants, cyclic: rank <= 1, text: invariants.length ? invariants.map((q) => `C${q}`).join(" × ") : "trivial" };
  }
  primitiveRoot() {
    if (!this.unitGroup().cyclic)
      return null;
    const phi = this.unitCount;
    for (let a = 1n;a < this.n || this.n === 1n; a += 1n) {
      if (this.n === 1n)
        return 0n;
      if (this.isUnit(a) && this.orderOf(a) === phi)
        return a;
    }
    return null;
  }
  ideals() {
    return divisors(this.n).map((d) => ({ generator: d % this.n, size: this.n / d, quotient: `Z/${d}`, isMaximal: isProbablePrime2(d), isPrime: isProbablePrime2(d) }));
  }
  decompose() {
    const moduli = this.factorization.map((f) => f.prime ** BigInt(f.exponent));
    return {
      moduli,
      to: (a) => moduli.map((m) => mod(B(a), m)),
      from: (rs) => moduli.length ? crt(rs, moduli).value : 0n,
      idempotents: moduli.map((_, i) => crt(moduli.map((__, j) => i === j ? 1n : 0n), moduli).value)
    };
  }
  table(op = "mul") {
    if (this.n > 64n)
      throw new RangeError("a table needs a modulus of at most 64");
    const els = this.elements();
    return els.map((a) => els.map((b) => op === "add" ? this.add(a, b) : this.mul(a, b)));
  }
  asField() {
    if (!this.isField)
      throw new RangeError(`Z/${this.n} is not a field: ${this.n} is not prime`);
    return primeField2(this.n);
  }
  toString() {
    return `Z/${this.n}`;
  }
}
var Zn = (n) => new ZnRing(n);
var NORM_EUCLIDEAN = [-11, -7, -3, -2, -1, 2, 3, 5, 6, 7, 11, 13, 17, 19, 21, 29, 33, 37, 41, 57, 73];

class QuadraticInteger {
  constructor(R, a, b) {
    this.ring = R;
    this.a = a;
    this.b = b;
  }
  get xy() {
    return this.ring.half ? [2n * this.a + this.b, this.b] : [2n * this.a, 2n * this.b];
  }
  add(o) {
    o = this.ring.of(o);
    return new QuadraticInteger(this.ring, this.a + o.a, this.b + o.b);
  }
  sub(o) {
    o = this.ring.of(o);
    return new QuadraticInteger(this.ring, this.a - o.a, this.b - o.b);
  }
  neg() {
    return new QuadraticInteger(this.ring, -this.a, -this.b);
  }
  mul(o) {
    o = this.ring.of(o);
    const { t, n } = this.ring;
    const bb = this.b * o.b;
    return new QuadraticInteger(this.ring, this.a * o.a - n * bb, this.a * o.b + this.b * o.a + t * bb);
  }
  pow(k) {
    let out = this.ring.one;
    let base = this;
    if (k < 0) {
      if (!this.isUnit())
        throw new RangeError(`${this} is not a unit`);
      base = this.inverse();
      k = -k;
    }
    for (;k > 0; k >>= 1) {
      if (k & 1)
        out = out.mul(base);
      base = base.mul(base);
    }
    return out;
  }
  conj() {
    return new QuadraticInteger(this.ring, this.a + this.ring.t * this.b, -this.b);
  }
  norm() {
    const { t, n } = this.ring;
    return this.a * this.a + t * this.a * this.b + n * this.b * this.b;
  }
  trace() {
    return 2n * this.a + this.ring.t * this.b;
  }
  isZero() {
    return this.a === 0n && this.b === 0n;
  }
  equals(o) {
    o = this.ring.of(o);
    return this.a === o.a && this.b === o.b;
  }
  isUnit() {
    return abs(this.norm()) === 1n;
  }
  inverse() {
    const N = this.norm();
    if (abs(N) !== 1n)
      throw new RangeError(`${this} is not a unit: its norm is ${N}`);
    const c = this.conj();
    return N === 1n ? c : c.neg();
  }
  divExact(o) {
    o = this.ring.of(o);
    if (o.isZero())
      throw new RangeError("division by zero");
    const N = o.norm();
    const p = this.mul(o.conj());
    return p.a % N === 0n && p.b % N === 0n ? new QuadraticInteger(this.ring, p.a / N, p.b / N) : null;
  }
  isDivisibleBy(o) {
    return this.divExact(o) !== null;
  }
  isAssociateOf(o) {
    o = this.ring.of(o);
    return !o.isZero() && this.isDivisibleBy(o) && o.isDivisibleBy(this);
  }
  sign() {
    if (this.ring.d < 0n)
      throw new RangeError("only elements of a real quadratic ring have a sign");
    const [x, y] = this.xy;
    const sx = x > 0n ? 1 : x < 0n ? -1 : 0;
    const sy = y > 0n ? 1 : y < 0n ? -1 : 0;
    if (sx === sy || sy === 0)
      return sx;
    if (sx === 0)
      return sy;
    const c = x * x - this.ring.d * y * y;
    return c > 0n ? sx : sy;
  }
  toNumber() {
    const [x, y] = this.xy;
    if (this.ring.d < 0n)
      throw new RangeError("not a real number");
    return (Number(x) + Number(y) * Math.sqrt(Number(this.ring.d))) / 2;
  }
  toString() {
    const R = this.ring;
    let [x, y] = this.xy;
    const halves = x % 2n !== 0n || y % 2n !== 0n;
    if (!halves) {
      x /= 2n;
      y /= 2n;
    }
    const root = R.d === -1n ? "i" : `√${String(R.d).replace("-", "−")}`;
    const num = (v) => String(v).replace("-", "−");
    let body;
    if (y === 0n)
      body = num(x);
    else {
      const ay = abs(y);
      const term = `${ay === 1n ? "" : ay}${root}`;
      body = x === 0n ? `${y < 0n ? "−" : ""}${term}` : `${num(x)} ${y < 0n ? "−" : "+"} ${term}`;
    }
    return halves ? `(${body})/2` : body;
  }
}

class QuadraticIdeal {
  constructor(R, a, b, c) {
    this.ring = R;
    this.a = a;
    this.b = b;
    this.c = c;
  }
  get norm() {
    return this.a * this.c;
  }
  get generators() {
    return [this.ring.of(this.a), new QuadraticInteger(this.ring, this.b, this.c)];
  }
  contains(x) {
    x = this.ring.of(x);
    if (x.b % this.c !== 0n)
      return false;
    return (x.a - x.b / this.c * this.b) % this.a === 0n;
  }
  equals(o) {
    return this.a === o.a && this.b === o.b && this.c === o.c;
  }
  isSubsetOf(o) {
    return this.generators.every((g) => o.contains(g));
  }
  add(o) {
    return this.ring.ideal(...this.generators, ...o.generators);
  }
  mul(o) {
    o = o instanceof QuadraticIdeal ? o : this.ring.ideal(o);
    const out = [];
    for (const g of this.generators)
      for (const h of o.generators)
        out.push(g.mul(h));
    return this.ring.ideal(...out);
  }
  pow(k) {
    let out = this.ring.ideal(1);
    for (let i = 0;i < k; i += 1)
      out = out.mul(this);
    return out;
  }
  conj() {
    return this.ring.ideal(...this.generators.map((g) => g.conj()));
  }
  get isWhole() {
    return this.norm === 1n;
  }
  generator() {
    if (this._gen !== undefined)
      return this._gen;
    for (const x of this.ring.elementsOfNorm(this.norm, { bothSigns: true })) {
      if (this.contains(x))
        return this._gen = x;
    }
    return this._gen = null;
  }
  isPrincipal() {
    return this.generator() !== null;
  }
  isPrime() {
    const N = this.norm;
    if (isProbablePrime2(N))
      return true;
    const p = exactSqrt(N);
    return p !== null && isProbablePrime2(p) && this.equals(this.ring.ideal(p)) && this.ring.splitting(p).kind === "inert";
  }
  isEquivalentTo(o) {
    return this.mul(o.conj()).isPrincipal();
  }
  factor() {
    const out = [];
    for (const { prime: p } of factorInteger2(this.norm)) {
      for (const P of this.ring.primesAbove(p)) {
        let k = 0;
        let Q = P;
        while (this.isSubsetOf(Q)) {
          k += 1;
          Q = Q.mul(P);
        }
        if (k)
          out.push({ prime: P, exponent: k });
      }
    }
    return out;
  }
  toString() {
    const g = this.generator?.call(this);
    if (g)
      return `(${g})`;
    const [x, y] = this.generators;
    return `(${x}, ${y})`;
  }
}

class QuadraticRing {
  constructor(d) {
    this.d = B(d);
    if (this.d === 0n || this.d === 1n)
      throw new RangeError("d must not be 0 or 1");
    for (const { exponent } of factorInteger2(this.d))
      if (exponent > 1)
        throw new RangeError(`${this.d} is not square-free; use its square-free part`);
    this.half = mod(this.d, 4n) === 1n;
    this.t = this.half ? 1n : 0n;
    this.n = this.half ? (1n - this.d) / 4n : -this.d;
    this.discriminant = this.half ? this.d : 4n * this.d;
    this.zero = new QuadraticInteger(this, 0n, 0n);
    this.one = new QuadraticInteger(this, 1n, 0n);
    this.omega = new QuadraticInteger(this, 0n, 1n);
    this.sqrtD = this.half ? new QuadraticInteger(this, -1n, 2n) : this.omega;
    this.name = this.d === -1n ? "Z[i]" : this.half ? `Z[(1 + √${String(this.d).replace("-", "−")})/2]` : `Z[√${String(this.d).replace("-", "−")}]`;
  }
  of(a, b) {
    if (a instanceof QuadraticInteger) {
      if (a.ring !== this)
        throw new TypeError("that element belongs to another ring");
      return a;
    }
    return new QuadraticInteger(this, B(a), b === undefined ? 0n : B(b));
  }
  sqrt(x, y) {
    const twice = (v) => {
      if (typeof v === "string" && /^-?\d+\/2$/.test(v.trim()))
        return BigInt(v.trim().split("/")[0]);
      if (v && typeof v === "object" && "numerator" in v && (v.denominator === 1n || v.denominator === 2n))
        return v.denominator === 1n ? 2n * v.numerator : v.numerator;
      return 2n * B(v);
    };
    const [X, Y] = [twice(x), twice(y)];
    if (this.half) {
      if (mod(X - Y, 2n) !== 0n)
        throw new RangeError("not an integer of this ring: x and y must both be whole, or both halves of odd numbers");
      return new QuadraticInteger(this, (X - Y) / 2n, Y);
    }
    if (X % 2n !== 0n || Y % 2n !== 0n)
      throw new RangeError("not an integer of this ring: x and y must be whole numbers");
    return new QuadraticInteger(this, X / 2n, Y / 2n);
  }
  get isReal() {
    return this.d > 0n;
  }
  get units() {
    if (this.d === -1n)
      return { finite: true, list: [this.one, this.omega, this.one.neg(), this.omega.neg()], count: 4 };
    if (this.d === -3n) {
      const w = this.omega;
      const list = [0, 1, 2, 3, 4, 5].map((k) => w.pow(k));
      return { finite: true, list, count: 6 };
    }
    if (this.d < 0n)
      return { finite: true, list: [this.one, this.one.neg()], count: 2 };
    const e = this.fundamentalUnit;
    return { finite: false, fundamental: e, norm: e.norm(), text: `±(${e})^k` };
  }
  get fundamentalUnit() {
    if (this.d < 0n)
      throw new RangeError("an imaginary quadratic ring has finitely many units");
    if (this._unit)
      return this._unit;
    const D = this.d;
    const s = isqrt(D);
    let [P, Qd] = this.half ? [1n, 2n] : [0n, 1n];
    let [p0, p1, q0, q1] = [0n, 1n, 1n, 0n];
    for (let k = 0;k < 2000000; k += 1) {
      const a = (P + s) / Qd;
      [p0, p1] = [p1, a * p1 + p0];
      [q0, q1] = [q1, a * q1 + q0];
      const u = this.half ? new QuadraticInteger(this, p1 - q1, q1) : new QuadraticInteger(this, p1, q1);
      if (abs(u.norm()) === 1n)
        return this._unit = u;
      P = a * Qd - P;
      Qd = (D - P * P) / Qd;
    }
    throw new RangeError("the fundamental unit was not found within the step limit");
  }
  get isNormEuclidean() {
    return NORM_EUCLIDEAN.includes(Number(this.d));
  }
  divmod(a, b) {
    a = this.of(a);
    b = this.of(b);
    if (b.isZero())
      throw new RangeError("division by zero");
    const N = b.norm();
    const p = a.mul(b.conj());
    const round = (x) => {
      const q = (2n * x + N) / (2n * N);
      return (2n * x + N) % (2n * N) < 0n ? q - 1n : q;
    };
    const [a0, b0] = [round(p.a), round(p.b)];
    let best = null;
    for (const da of [-1n, 0n, 1n])
      for (const db of [-1n, 0n, 1n]) {
        const q = new QuadraticInteger(this, a0 + da, b0 + db);
        const r = a.sub(q.mul(b));
        const size = abs(r.norm());
        if (!best || size < best.size)
          best = { quotient: q, remainder: r, size };
      }
    return { quotient: best.quotient, remainder: best.remainder, euclidean: best.size < abs(N) };
  }
  gcd(a, b) {
    a = this.of(a);
    b = this.of(b);
    let [r0, r1, s0, s1, t0, t1] = [a, b, this.one, this.zero, this.zero, this.one];
    const steps = [];
    while (!r1.isZero()) {
      const { quotient, remainder, euclidean } = this.divmod(r0, r1);
      if (!euclidean)
        throw new RangeError(`Euclid's algorithm stalls in ${this.name}: dividing ${r0} by ${r1} leaves a remainder whose norm is not smaller. The ring is not Euclidean for the norm; use ideals instead`);
      steps.push({ dividend: r0, divisor: r1, quotient, remainder });
      [r0, r1] = [r1, remainder];
      [s0, s1] = [s1, s0.sub(quotient.mul(s1))];
      [t0, t1] = [t1, t0.sub(quotient.mul(t1))];
    }
    if (r0.isZero())
      return { gcd: r0, s: s0, t: t0, steps };
    const g = this.canonical(r0);
    const u = g.divExact(r0);
    return { gcd: g, s: s0.mul(u), t: t0.mul(u), steps };
  }
  _cmp(x, y) {
    return x.sub(y).sign();
  }
  canonical(x) {
    x = this.of(x);
    if (x.isZero())
      return x;
    if (this.d < 0n) {
      let best = null;
      for (const u of this.units.list) {
        const y = x.mul(u);
        if (!best || y.a > best.a || y.a === best.a && y.b > best.b)
          best = y;
      }
      return best;
    }
    const e = this.fundamentalUnit;
    const einv = e.inverse();
    let y = x.sign() < 0 ? x.neg() : x;
    const m = this.of(abs(x.norm()));
    const e2m = e.mul(e).mul(m);
    const guess = Math.floor((Math.log(Math.abs(Number(m.a)) || 1) / 2 - Math.log(Math.abs(y.toNumber()) || 0.000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001)) / Math.log(e.toNumber()));
    if (Number.isFinite(guess) && guess !== 0) {
      y = y.mul(guess > 0 ? e.pow(guess) : einv.pow(-guess));
      if (y.sign() < 0)
        y = y.neg();
    }
    while (this._cmp(y.mul(y), m) < 0) {
      y = y.mul(e);
      if (y.sign() < 0)
        y = y.neg();
    }
    while (this._cmp(y.mul(y), e2m) >= 0) {
      y = y.mul(einv);
      if (y.sign() < 0)
        y = y.neg();
    }
    return y;
  }
  elementsOfNorm(m, { bothSigns = false, limit = 20000000 } = {}) {
    m = B(m);
    const d = this.d;
    const targets = bothSigns && d > 0n && m !== 0n ? [m, -m] : [m];
    const found = new Map;
    const push = (x) => {
      const c = this.canonical(x);
      found.set(`${c.a},${c.b}`, !bothSigns && c.norm() !== m ? c.mul(this.fundamentalUnit) : c);
    };
    const am = abs(m);
    let bound;
    if (d < 0n)
      bound = isqrt(4n * am / -d);
    else {
      const e = this.fundamentalUnit.toNumber();
      const est = 2 * Math.sqrt(Number(am)) * (e + 1) / Math.sqrt(Number(d)) + 2;
      if (!(est < limit))
        throw new RangeError(`the search for elements of norm ${m} in ${this.name} is too long (the fundamental unit is about ${e.toExponential(2)})`);
      bound = BigInt(Math.ceil(est));
    }
    for (let Y = 0n;Y <= bound; Y += 1n) {
      for (const t of targets) {
        const X = exactSqrt(4n * t + d * Y * Y);
        if (X === null)
          continue;
        for (const sx of X === 0n ? [0n] : [X, -X]) {
          if (this.half ? mod(sx - Y, 2n) !== 0n : sx % 2n !== 0n || Y % 2n !== 0n)
            continue;
          const x = this.half ? new QuadraticInteger(this, (sx - Y) / 2n, Y) : new QuadraticInteger(this, sx / 2n, Y / 2n);
          if (!x.isZero() || m === 0n)
            push(x);
        }
      }
    }
    return [...found.values()];
  }
  isIrreducible(x) {
    x = this.of(x);
    const N = abs(x.norm());
    if (N <= 1n)
      return false;
    for (const m of divisors(N)) {
      if (m === 1n || m === N || m * m > N)
        continue;
      for (const y of this.elementsOfNorm(m, { bothSigns: true }))
        if (x.isDivisibleBy(y))
          return false;
    }
    return true;
  }
  isPrimeElement(x) {
    x = this.of(x);
    if (x.isZero() || x.isUnit())
      return false;
    return this.ideal(x).isPrime();
  }
  irreducibleDivisors(x) {
    x = this.of(x);
    const N = abs(x.norm());
    const out = [];
    for (const m of divisors(N)) {
      if (m === 1n)
        continue;
      for (const y of this.elementsOfNorm(m, { bothSigns: true }))
        if (x.isDivisibleBy(y) && this.isIrreducible(y))
          out.push(y);
    }
    return out;
  }
  factorizations(x, { limit = 200 } = {}) {
    x = this.of(x);
    if (x.isZero())
      throw new RangeError("zero has no factorisation");
    const key = (y) => `${y.a},${y.b}`;
    const seen = new Set;
    const out = [];
    const irr = this.irreducibleDivisors(x);
    const walk = (rest, from, acc) => {
      if (out.length >= limit)
        return;
      if (rest.isUnit()) {
        const k = acc.map(key).sort().join(";");
        if (!seen.has(k)) {
          seen.add(k);
          out.push({ unit: rest, factors: [...acc] });
        }
        return;
      }
      for (let i = from;i < irr.length; i += 1) {
        const q = rest.divExact(irr[i]);
        if (q)
          walk(q, i, [...acc, irr[i]]);
      }
    };
    walk(x, 0, []);
    return out;
  }
  ideal(...gens) {
    const els = gens.flat().map((g) => this.of(g)).filter((g) => !g.isZero());
    if (!els.length)
      throw new RangeError("the zero ideal is not represented; give a non-zero generator");
    let a = 0n;
    let v = null;
    const feed = (x, y) => {
      if (y === 0n) {
        a = gcd(a, x);
        return;
      }
      if (!v) {
        v = y < 0n ? [-x, -y] : [x, y];
        return;
      }
      const [g, s, t] = egcd(v[1], y);
      const kernel = v[1] / g * x - y / g * v[0];
      v = [s * v[0] + t * x, g];
      a = gcd(a, kernel);
    };
    for (const g of els) {
      feed(g.a, g.b);
      const w = g.mul(this.omega);
      feed(w.a, w.b);
    }
    return new QuadraticIdeal(this, a, mod(v[0], a), v[1]);
  }
  splitting(p) {
    p = B(p);
    if (!isProbablePrime2(p))
      throw new RangeError(`${p} is not a prime`);
    const roots = this._roots(p);
    const kind = roots.length === 0 ? "inert" : roots.length === 1 ? "ramified" : "split";
    const primes = kind === "inert" ? [this.ideal(p)] : roots.map((r) => this.ideal(p, this.omega.sub(r)));
    return { prime: p, kind, primes, principal: primes.every((P) => P.isPrincipal()) };
  }
  _roots(p) {
    const f = (x) => mod(x * x - this.t * x + this.n, p);
    if (p < 200n) {
      const out = [];
      for (let x = 0n;x < p; x += 1n)
        if (f(x) === 0n)
          out.push(x);
      return out;
    }
    const D = mod(this.discriminant, p);
    if (D === 0n)
      return [mod(this.t * modInverse2(2n, p), p)];
    const s = sqrtMod2(D, p);
    if (s === null || s === undefined)
      return [];
    const half = modInverse2(2n, p);
    const rs = [mod((this.t + s) * half, p), mod((this.t - s) * half, p)];
    return rs.filter((r) => f(r) === 0n).sort((x, y) => x < y ? -1 : 1);
  }
  primesAbove(p) {
    return this.splitting(p).primes;
  }
  get minkowskiBound() {
    const D = Number(abs(this.discriminant));
    return this.d > 0n ? Math.sqrt(D) / 2 : 2 / Math.PI * Math.sqrt(D);
  }
  classGroup() {
    if (this._classes)
      return this._classes;
    const M = Math.floor(this.minkowskiBound);
    const primes = [];
    for (let p = 2;p <= M; p += 1)
      if (isProbablePrime2(BigInt(p))) {
        for (const P of this.primesAbove(p))
          if (P.norm <= BigInt(M))
            primes.push(P);
      }
    const ideals = [this.ideal(1)];
    const seen = new Set(["1,0,1"]);
    const grow = (I, from) => {
      for (let i = from;i < primes.length; i += 1) {
        const J = I.mul(primes[i]);
        if (J.norm > BigInt(M))
          continue;
        const k = `${J.a},${J.b},${J.c}`;
        if (seen.has(k))
          continue;
        seen.add(k);
        ideals.push(J);
        grow(J, i);
      }
    };
    grow(ideals[0], 0);
    const classes = [];
    for (const I of ideals.sort((x, y) => x.norm < y.norm ? -1 : x.norm > y.norm ? 1 : 0)) {
      if (!classes.some((c) => c.isEquivalentTo(I)))
        classes.push(I);
    }
    const h = classes.length;
    const orders = classes.map((I) => {
      let k = 1;
      let J = I;
      while (!J.isPrincipal()) {
        J = J.mul(I);
        k += 1;
      }
      return k;
    });
    const invariants = [];
    for (const { prime } of factorInteger2(BigInt(h))) {
      const q = Number(prime);
      let before = 1;
      for (let k = 1, pk = q;before < h; k += 1, pk *= q) {
        const count = orders.filter((o) => pk % o === 0).length;
        if (count === before)
          break;
        const factors = Math.round(Math.log(count / before) / Math.log(q));
        for (let i = 0;i < factors; i += 1) {
          if (i < invariants.filter((v) => v.q === q).length)
            invariants.filter((v) => v.q === q)[i].e = k;
          else
            invariants.push({ q, e: k });
        }
        before = count;
      }
    }
    const cyc = invariants.map((v) => v.q ** v.e).sort((x, y) => x - y);
    return this._classes = {
      classNumber: h,
      representatives: classes,
      orders,
      invariants: cyc,
      cyclic: new Set(invariants.map((v) => v.q)).size === invariants.length,
      text: cyc.length ? cyc.map((c) => `C${c}`).join(" × ") : "trivial",
      minkowskiBound: this.minkowskiBound,
      primesChecked: primes
    };
  }
  classNumber() {
    return this.classGroup().classNumber;
  }
  get isPID() {
    return this.classNumber() === 1;
  }
  get isUFD() {
    return this.isPID;
  }
  factor(x) {
    x = this.of(x);
    if (x.isZero())
      throw new RangeError("zero has no factorisation");
    if (!this.isUFD)
      throw new RangeError(`${this.name} does not have unique factorisation (its class number is ${this.classNumber()}); use factorizations(x) for the elements or ideal(x).factor() for ideals`);
    const out = [];
    let rest = x;
    for (const { prime: p } of factorInteger2(abs(x.norm()))) {
      for (const P of this.primesAbove(p)) {
        const pi = this.canonical(P.generator());
        let k = 0;
        for (let q = rest.divExact(pi);q; q = rest.divExact(pi)) {
          rest = q;
          k += 1;
        }
        if (k)
          out.push({ prime: pi, exponent: k });
      }
    }
    return { unit: rest, factors: out };
  }
  toString() {
    return this.name;
  }
}
var quadraticRing = (d) => new QuadraticRing(d);
var gaussianIntegers = () => new QuadraticRing(-1);
var eisensteinIntegers = () => new QuadraticRing(-3);

// ../shelf/structures/src/schreier.js
var mulP = (a, b) => {
  const n = a.length;
  const r = new Array(n);
  for (let i = 0;i < n; i += 1)
    r[i] = a[b[i]];
  return r;
};
var invP = (a) => {
  const n = a.length;
  const r = new Array(n);
  for (let i = 0;i < n; i += 1)
    r[a[i]] = i;
  return r;
};
var idP = (n) => Array.from({ length: n }, (_, i) => i);
var isId = (a) => {
  for (let i = 0;i < a.length; i += 1)
    if (a[i] !== i)
      return false;
  return true;
};
var samePerm = (a, b) => {
  for (let i = 0;i < a.length; i += 1)
    if (a[i] !== b[i])
      return false;
  return true;
};
var mulW = (a, b) => a === null ? b : b === null ? a : [a, b];
var invW = (a) => a === null ? null : typeof a === "number" ? -a : { inv: a };
function wordLength(w, memo = new Map) {
  if (w === null)
    return 0n;
  if (typeof w === "number")
    return 1n;
  if (memo.has(w))
    return memo.get(w);
  const out = Array.isArray(w) ? wordLength(w[0], memo) + wordLength(w[1], memo) : wordLength(w.inv, memo);
  memo.set(w, out);
  return out;
}
function flattenWord(w, limit) {
  const out = [];
  const stack = [[w, false]];
  while (stack.length) {
    const [x, inverted] = stack.pop();
    if (x === null)
      continue;
    if (typeof x === "number") {
      out.push(inverted ? -x : x);
      if (out.length > limit)
        return null;
    } else if (Array.isArray(x)) {
      if (inverted)
        stack.push([x[0], true], [x[1], true]);
      else
        stack.push([x[1], false], [x[0], false]);
    } else
      stack.push([x.inv, !inverted]);
  }
  const tidy = [];
  for (const g of out) {
    if (tidy.length && tidy[tidy.length - 1] === -g)
      tidy.pop();
    else
      tidy.push(g);
  }
  return tidy;
}
function seeded(seed) {
  let a = Number(seed) >>> 0 || 2654435769;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function readPerm2(g, n) {
  if (typeof g === "string")
    return fromCycles2(g, n);
  if (!Array.isArray(g) || g.length !== n)
    throw new RangeError(`a permutation of ${n} points is an array of ${n} images or cycle notation`);
  const seen = new Uint8Array(n);
  for (const x of g) {
    if (!Number.isInteger(x) || x < 0 || x >= n || seen[x])
      throw new RangeError(`[${g}] is not a permutation of ${n} points`);
    seen[x] = 1;
  }
  return [...g];
}
var degreeOf = (generators) => Math.max(1, ...generators.map((g) => Array.isArray(g) ? g.length : Math.max(0, ...[...String(g).matchAll(/\d+/g)].map((m) => Number(m[0])))));

class PermChain {
  #levels = [];
  #n;
  #gens;
  #names;
  #words;
  #order = null;
  constructor(generators, { degree = undefined, base = [], names = null, name = null, words = true } = {}) {
    if (generators instanceof PermGroup2) {
      degree = generators.degree;
      generators = generators.generators;
    }
    const n = degree ?? degreeOf(generators);
    if (!Number.isInteger(n) || n < 1)
      throw new RangeError("the degree is a positive whole number");
    this.#n = n;
    this.#gens = generators.map((g) => readPerm2(g, n));
    this.#names = names ? [...names] : this.#gens.map((_, i) => `g${i + 1}`);
    if (this.#names.length !== this.#gens.length)
      throw new RangeError("one name for each generator");
    this.#words = Boolean(words);
    this.name = name;
    for (const b of base) {
      if (!Number.isInteger(b) || b < 1 || b > n)
        throw new RangeError(`base point ${b} is not one of 1, …, ${n}`);
      if (!this.#levels.some((L) => L.point === b - 1))
        this.#newLevel(b - 1);
    }
    this.#gens.forEach((p, i) => {
      if (!isId(p))
        this.#insert(0, { p, w: this.#words ? i + 1 : null });
    });
    while (this.#levels.length > base.length && this.#levels[this.#levels.length - 1].points.length === 1)
      this.#levels.pop();
    Object.freeze(this);
  }
  #newLevel(point) {
    const e = { p: idP(this.#n), w: null };
    this.#levels.push({ point, gens: [], rep: new Map([[point, e]]), inv: new Map([[point, e]]), points: [point] });
  }
  #times(a, b) {
    return { p: mulP(a.p, b.p), w: this.#words ? mulW(a.w, b.w) : null };
  }
  #inverse(a) {
    return { p: invP(a.p), w: this.#words ? invW(a.w) : null };
  }
  #sift(h, level) {
    for (let i = level;i < this.#levels.length; i += 1) {
      if (isId(h.p))
        return { rest: h, level: i, done: true };
      const L = this.#levels[i];
      const u = L.inv.get(h.p[L.point]);
      if (!u)
        return { rest: h, level: i, done: false };
      h = this.#times(u, h);
    }
    return { rest: h, level: this.#levels.length, done: isId(h.p) };
  }
  #insert(level, g) {
    if (level === this.#levels.length)
      this.#newLevel(g.p.findIndex((x, i) => x !== i));
    const L = this.#levels[level];
    L.gens.push(g);
    const queue = L.points.map((pt) => [pt, g]);
    for (let head = 0;head < queue.length; head += 1) {
      const [pt, s] = queue[head];
      const img = s.p[pt];
      const prod = this.#times(s, L.rep.get(pt));
      if (!L.rep.has(img)) {
        L.rep.set(img, prod);
        L.inv.set(img, this.#inverse(prod));
        L.points.push(img);
        for (const t of L.gens)
          queue.push([img, t]);
      } else {
        const sch = this.#times(L.inv.get(img), prod);
        if (isId(sch.p))
          continue;
        const r = this.#sift(sch, level + 1);
        if (!r.done)
          this.#insert(level + 1, r.rest);
      }
    }
  }
  get degree() {
    return this.#n;
  }
  get generators() {
    return this.#gens.map((g) => [...g]);
  }
  get generatorNames() {
    return [...this.#names];
  }
  get base() {
    return this.#levels.map((L) => L.point + 1);
  }
  get orbitLengths() {
    return this.#levels.map((L) => L.points.length);
  }
  get basicOrbits() {
    return this.#levels.map((L) => L.points.map((x) => x + 1).sort((a, b) => a - b));
  }
  get strongGenerators() {
    const seen = new Set;
    const out = [];
    for (const L of this.#levels)
      for (const g of L.gens) {
        const k = g.p.join(",");
        if (!seen.has(k)) {
          seen.add(k);
          out.push([...g.p]);
        }
      }
    return out;
  }
  get order() {
    return this.#levels.reduce((o, L) => o * BigInt(L.points.length), 1n);
  }
  get isTrivial() {
    return this.#levels.every((L) => L.points.length === 1);
  }
  #read(g) {
    if (g instanceof Object && !Array.isArray(g) && Array.isArray(g.permutation))
      g = g.permutation;
    return readPerm2(g, this.#n);
  }
  contains(g) {
    return this.#sift({ p: this.#read(g), w: null }, 0).done;
  }
  sift(g) {
    let h = this.#read(g);
    const images = [];
    for (let i = 0;i < this.#levels.length; i += 1) {
      const L = this.#levels[i];
      const img = h[L.point];
      const u = L.inv.get(img);
      if (!u)
        return { member: false, level: i + 1, images, residue: cycleString2(h), point: img + 1 };
      images.push(img + 1);
      h = mulP(u.p, h);
    }
    if (!isId(h))
      return { member: false, level: this.#levels.length + 1, images, residue: cycleString2(h), point: null };
    return { member: true, level: this.#levels.length, images, residue: "()", point: null };
  }
  word(g, { limit = 200000 } = {}) {
    if (!this.#words)
      throw new Error("this group was built with words: false");
    const p = this.#read(g);
    let h = { p, w: null };
    let w = null;
    for (const L of this.#levels) {
      const img = h.p[L.point];
      const u = L.inv.get(img);
      if (!u)
        throw new RangeError(`${cycleString2(p)} is not in the group`);
      h = { p: mulP(u.p, h.p), w: null };
      w = mulW(w, L.rep.get(img).w);
    }
    if (!isId(h.p))
      throw new RangeError(`${cycleString2(p)} is not in the group`);
    const length = wordLength(w);
    const word = length > BigInt(limit) * 4n ? null : flattenWord(w, limit * 4);
    if (!word || word.length > limit)
      return { length, word: null, text: null, check: null };
    let back = idP(this.#n);
    const inverses = this.#gens.map(invP);
    for (const k of word)
      back = mulP(back, k > 0 ? this.#gens[k - 1] : inverses[-k - 1]);
    const text = word.length ? collapse(word).map(([k, e]) => this.#names[Math.abs(k) - 1] + (k < 0 ? e === 1 ? "⁻¹" : `⁻${supers(e)}` : e === 1 ? "" : supers(e))).join(" ") : "()";
    return { length: BigInt(word.length), word, text, check: samePerm(back, p) };
  }
  evaluate(word) {
    let out = idP(this.#n);
    const inverses = this.#gens.map(invP);
    for (const k of word) {
      let i = k;
      if (typeof k === "string") {
        const neg = /(⁻¹|'|\^-1)$/.test(k);
        const base = k.replace(/(⁻¹|'|\^-1)$/, "");
        const at = this.#names.indexOf(base);
        if (at < 0)
          throw new RangeError(`no generator named ${base}`);
        i = neg ? -(at + 1) : at + 1;
      }
      if (!Number.isInteger(i) || i === 0 || Math.abs(i) > this.#gens.length)
        throw new RangeError(`no generator ${k}`);
      out = mulP(out, i > 0 ? this.#gens[i - 1] : inverses[-i - 1]);
    }
    return out;
  }
  random({ seed = undefined, random = undefined } = {}) {
    const next = random ?? (seed === undefined ? Math.random : seeded(seed));
    let out = idP(this.#n);
    for (const L of this.#levels)
      out = mulP(out, L.rep.get(L.points[Math.floor(next() * L.points.length)]).p);
    return out;
  }
  *elements() {
    const levels = this.#levels;
    const n = this.#n;
    function* walk(i, acc) {
      if (i === levels.length) {
        yield acc;
        return;
      }
      for (const pt of levels[i].points)
        yield* walk(i + 1, mulP(acc, levels[i].rep.get(pt).p));
    }
    yield* walk(0, idP(n));
  }
  orbit(point) {
    const start = point - 1;
    if (!Number.isInteger(start) || start < 0 || start >= this.#n)
      throw new RangeError(`${point} is not one of 1, …, ${this.#n}`);
    const seen = new Set([start]);
    const queue = [start];
    for (let h = 0;h < queue.length; h += 1)
      for (const g of this.#gens) {
        const y = g[queue[h]];
        if (!seen.has(y)) {
          seen.add(y);
          queue.push(y);
        }
      }
    return queue.map((x) => x + 1).sort((a, b) => a - b);
  }
  orbits() {
    const seen = new Set;
    const out = [];
    for (let i = 1;i <= this.#n; i += 1)
      if (!seen.has(i)) {
        const o = this.orbit(i);
        for (const x of o)
          seen.add(x);
        out.push(o);
      }
    return out;
  }
  get isTransitive() {
    return this.orbit(1).length === this.#n;
  }
  subgroup(generators, options = {}) {
    const gens = generators.map((g) => this.#read(g));
    for (const g of gens)
      if (!this.contains(g))
        throw new RangeError(`${cycleString2(g)} is not in the group`);
    return new PermChain(gens, { degree: this.#n, ...options });
  }
  stabilizer(points) {
    const pts = Array.isArray(points) ? points : [points];
    const C = new PermChain(this.#gens, { degree: this.#n, base: pts, words: false });
    return new PermChain(C.#levelGenerators(pts.length), { degree: this.#n, name: null });
  }
  #levelGenerators(k) {
    const out = [];
    for (let i = k;i < this.#levels.length; i += 1)
      for (const g of this.#levels[i].gens)
        out.push(g.p);
    return out;
  }
  isSubgroup(H) {
    return H.degree === this.#n && H.generators.every((g) => this.contains(g));
  }
  equals(H) {
    return H.degree === this.#n && H.order === this.order && this.isSubgroup(H);
  }
  index(H) {
    if (!this.isSubgroup(H))
      throw new RangeError("index needs a subgroup");
    return this.order / H.order;
  }
  isNormal(H) {
    if (!this.isSubgroup(H))
      return false;
    const hs = H.generators;
    return this.#gens.every((g) => {
      const gi = invP(g);
      return hs.every((h) => H.contains(mulP(mulP(g, h), gi)));
    });
  }
  normalClosure(generators) {
    let gens = generators.map((g) => this.#read(g)).filter((g) => !isId(g));
    let N = new PermChain(gens, { degree: this.#n, words: false });
    for (;; ) {
      const extra = [];
      for (const g of this.#gens) {
        const gi = invP(g);
        for (const h of gens) {
          const c = mulP(mulP(g, h), gi);
          if (!N.contains(c)) {
            extra.push(c);
            N = new PermChain([...gens, ...extra], { degree: this.#n, words: false });
          }
        }
      }
      if (!extra.length)
        return new PermChain(N.strongGenerators, { degree: this.#n });
      gens = [...gens, ...extra];
    }
  }
  derivedSubgroup() {
    const comms = [];
    for (let i = 0;i < this.#gens.length; i += 1)
      for (let j = i + 1;j < this.#gens.length; j += 1) {
        const a = this.#gens[i];
        const b = this.#gens[j];
        comms.push(mulP(mulP(a, b), mulP(invP(a), invP(b))));
      }
    return this.normalClosure(comms);
  }
  derivedSeries() {
    const out = [this];
    for (;; ) {
      const D = out[out.length - 1].derivedSubgroup();
      if (D.order === out[out.length - 1].order)
        return out;
      out.push(D);
      if (D.order === 1n)
        return out;
    }
  }
  get isAbelian() {
    return this.#gens.every((a, i) => this.#gens.slice(i + 1).every((b) => samePerm(mulP(a, b), mulP(b, a))));
  }
  get isSolvable() {
    const s = this.derivedSeries();
    return s[s.length - 1].order === 1n;
  }
  get isPerfect() {
    return this.order > 0n && this.derivedSubgroup().order === this.order;
  }
  get isSymmetric() {
    return this.order === factorial(this.#n);
  }
  get isAlternating() {
    return this.#n >= 2 && this.order === factorial(this.#n) / 2n && this.#gens.every(evenPerm);
  }
  minimalBlocks(a, b) {
    if (!this.isTransitive)
      throw new RangeError("block systems are for transitive groups");
    const n = this.#n;
    const parent = idP(n);
    const find = (x) => {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    };
    const queue = [];
    const merge = (x, y) => {
      const rx = find(x);
      const ry = find(y);
      if (rx === ry)
        return;
      const [keep, gone] = rx < ry ? [rx, ry] : [ry, rx];
      parent[gone] = keep;
      queue.push(gone);
    };
    merge(a - 1, b - 1);
    while (queue.length) {
      const gamma = queue.pop();
      for (const g of this.#gens)
        merge(g[gamma], g[find(gamma)]);
    }
    const blocks = new Map;
    for (let i = 0;i < n; i += 1) {
      const r = find(i);
      if (!blocks.has(r))
        blocks.set(r, []);
      blocks.get(r).push(i + 1);
    }
    return [...blocks.values()];
  }
  blockSystems() {
    if (!this.isTransitive)
      throw new RangeError("block systems are for transitive groups");
    const seen = new Set;
    const out = [];
    const S = this.#n > 1 ? this.stabilizer(1) : this;
    for (const o of S.orbits()) {
      if (o[0] === 1)
        continue;
      const blocks = this.minimalBlocks(1, o[0]);
      if (blocks.length === 1)
        continue;
      const id = blocks.map((b) => b.join(",")).sort().join("|");
      if (!seen.has(id)) {
        seen.add(id);
        out.push(blocks);
      }
    }
    return out;
  }
  get isPrimitive() {
    return this.isTransitive && this.blockSystems().length === 0;
  }
  toGroup({ maxOrder = 20000, name = this.name } = {}) {
    if (this.order > BigInt(maxOrder))
      throw new RangeError(`the group has ${this.order} elements, too many to list (maxOrder ${maxOrder})`);
    return permutationGroup2(this.#gens.length ? this.#gens : [idP(this.#n)], this.#n, { name, maxOrder });
  }
  toString() {
    return this.name ?? `a permutation group of order ${this.order} on ${this.#n} points`;
  }
  describe() {
    return `${this.name ? `${this.name}: ` : ""}order ${this.order} = ${this.orbitLengths.join(" · ") || "1"}, base ${this.base.join(", ") || "empty"}`;
  }
}
var SUPERS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
var supers = (k) => String(k).split("").map((c) => SUPERS[Number(c)]).join("");
function collapse(word) {
  const out = [];
  for (const k of word) {
    if (out.length && out[out.length - 1][0] === k)
      out[out.length - 1][1] += 1;
    else
      out.push([k, 1]);
  }
  return out;
}
var factorial = (n) => {
  let f = 1n;
  for (let i = 2n;i <= BigInt(n); i += 1n)
    f *= i;
  return f;
};
function evenPerm(p) {
  const seen = new Uint8Array(p.length);
  let swaps = 0;
  for (let i = 0;i < p.length; i += 1) {
    if (seen[i])
      continue;
    let len = 0;
    for (let j = i;!seen[j]; j = p[j]) {
      seen[j] = 1;
      len += 1;
    }
    swaps += len - 1;
  }
  return swaps % 2 === 0;
}
function schreierSims(generators, options = {}) {
  return new PermChain(generators, typeof options === "number" ? { degree: options } : options);
}
var cyc = (list) => `(${list.join(" ")})`;
var rangeFrom1 = (n) => Array.from({ length: n }, (_, i) => i + 1);
function cubeTurns(N) {
  const stickers = [];
  const c = (N - 1) / 2;
  for (let axis = 0;axis < 3; axis += 1)
    for (const side of [1, -1]) {
      for (let i = 0;i < N; i += 1)
        for (let j = 0;j < N; j += 1) {
          const pos = [0, 0, 0];
          pos[axis] = side * c;
          pos[(axis + 1) % 3] = i - c;
          pos[(axis + 2) % 3] = j - c;
          if (N % 2 === 1 && pos[(axis + 1) % 3] === 0 && pos[(axis + 2) % 3] === 0)
            continue;
          const normal = [0, 0, 0];
          normal[axis] = side;
          stickers.push({ pos, normal });
        }
    }
  const id = (s) => `${s.pos.join(",")}|${s.normal.join(",")}`;
  const where = new Map(stickers.map((s, i) => [id(s), i]));
  const turn = (axis, side) => {
    const a = (axis + 1) % 3;
    const b = (axis + 2) % 3;
    const rot = (v) => {
      const out = [...v];
      out[a] = side * v[b];
      out[b] = -side * v[a];
      return out;
    };
    return stickers.map((s, i) => s.pos[axis] === side * c ? where.get(id({ pos: rot(s.pos), normal: rot(s.normal) })) : i);
  };
  return { count: stickers.length, turns: { U: turn(2, 1), D: turn(2, -1), R: turn(0, 1), L: turn(0, -1), F: turn(1, -1), B: turn(1, 1) } };
}
var largeGroups = Object.freeze({
  symmetric(n) {
    const gens = n < 2 ? [] : n === 2 ? ["(1 2)"] : ["(1 2)", cyc(rangeFrom1(n))];
    return new PermChain(gens, { degree: n, name: `S${n}`, names: ["s", "c"].slice(0, gens.length) });
  },
  alternating(n) {
    const gens = n < 3 ? [] : n % 2 ? ["(1 2 3)", cyc(rangeFrom1(n))] : ["(1 2 3)", cyc(rangeFrom1(n).slice(1))];
    return new PermChain(gens, { degree: Math.max(n, 1), name: `A${n}` });
  },
  mathieu(n) {
    const a23 = cyc(rangeFrom1(23));
    const b23 = "(3 17 10 7 9)(4 13 14 19 5)(8 18 11 12 23)(15 20 22 21 16)";
    const c24 = "(1 24)(2 23)(3 12)(4 16)(5 18)(6 10)(7 20)(8 14)(9 21)(11 17)(13 22)(15 19)";
    if (n === 11)
      return new PermChain([cyc(rangeFrom1(11)), "(3 7 11 8)(4 10 5 6)"], { degree: 11, name: "M11" });
    if (n === 12)
      return new PermChain([cyc(rangeFrom1(11)), "(3 7 11 8)(4 10 5 6)", "(1 12)(2 11)(3 6)(4 8)(5 9)(7 10)"], { degree: 12, name: "M12" });
    if (n === 23)
      return new PermChain([a23, b23], { degree: 23, name: "M23" });
    if (n === 24)
      return new PermChain([a23, b23, c24], { degree: 24, name: "M24" });
    if (n === 22) {
      const S = new PermChain([a23, b23], { degree: 23 }).stabilizer(23);
      return new PermChain(S.generators.map((g) => g.slice(0, 22)), { degree: 22, name: "M22" });
    }
    throw new RangeError("the Mathieu groups are M11, M12, M22, M23 and M24");
  },
  rubik() {
    const { count, turns } = cubeTurns(3);
    const names = ["U", "D", "L", "R", "F", "B"];
    return new PermChain(names.map((k) => turns[k]), { degree: count, names, name: "Rubik's cube group" });
  },
  pocketCube() {
    const { count, turns } = cubeTurns(2);
    const names = ["U", "R", "F"];
    return new PermChain(names.map((k) => turns[k]), { degree: count, names, name: "pocket cube group" });
  }
});

// ../shelf/structures/src/tower.js
var gcdB = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var norm = (n, d) => {
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcdB(n, d) || 1n;
  return [n / g, d / g];
};
var Z = [0n, 1n];
var ONE = [1n, 1n];
var addQ = (a, b) => a[0] === 0n ? b : b[0] === 0n ? a : norm(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
var subQ = (a, b) => addQ(a, [-b[0], b[1]]);
var mulQ = (a, b) => a[0] === 0n || b[0] === 0n ? Z : norm(a[0] * b[0], a[1] * b[1]);
var divQ = (a, b) => norm(a[0] * b[1], a[1] * b[0]);
var toQ2 = (x) => {
  if (Array.isArray(x))
    return norm(BigInt(x[0]), BigInt(x[1]));
  if (typeof x === "bigint")
    return [x, 1n];
  if (typeof x === "number") {
    if (!Number.isInteger(x))
      throw new TypeError(`${x} is not a whole number; write fractions as text such as "3/4"`);
    return [BigInt(x), 1n];
  }
  if (x instanceof Rational)
    return [x.numerator, x.denominator];
  if (typeof x === "string" && /^\s*-?\d+\s*(\/\s*\d+\s*)?$/.test(x)) {
    const [n, d] = x.split("/");
    return norm(BigInt(n.trim()), BigInt((d ?? "1").trim()));
  }
  if (x && typeof x.numerator === "bigint")
    return [x.numerator, x.denominator];
  throw new TypeError(`not a rational number: ${x}`);
};
var pub = ([n, d]) => new Rational(n, d);
function solveColumns(cols, b) {
  const rows = b.length;
  const n = cols.length;
  const M = Array.from({ length: rows }, (_, i) => [...cols.map((c) => c[i]), b[i]]);
  const pivots = [];
  let r = 0;
  for (let c = 0;c < n && r < rows; c += 1) {
    let p = r;
    while (p < rows && M[p][c][0] === 0n)
      p += 1;
    if (p === rows)
      continue;
    [M[r], M[p]] = [M[p], M[r]];
    const inv = divQ(ONE, M[r][c]);
    M[r] = M[r].map((x) => mulQ(x, inv));
    for (let i = 0;i < rows; i += 1) {
      if (i === r || M[i][c][0] === 0n)
        continue;
      const f = M[i][c];
      M[i] = M[i].map((x, j) => subQ(x, mulQ(f, M[r][j])));
    }
    pivots.push(c);
    r += 1;
  }
  for (let i = r;i < rows; i += 1)
    if (M[i][n][0] !== 0n)
      return null;
  const x = Array(n).fill(Z);
  pivots.forEach((c, i) => {
    x[c] = M[i][n];
  });
  return x;
}
function nullSpace(rowsIn, n) {
  const M = rowsIn.map((r) => [...r]);
  const pivots = [];
  let r = 0;
  for (let c = 0;c < n && r < M.length; c += 1) {
    let p = r;
    while (p < M.length && M[p][c][0] === 0n)
      p += 1;
    if (p === M.length)
      continue;
    [M[r], M[p]] = [M[p], M[r]];
    const inv = divQ(ONE, M[r][c]);
    M[r] = M[r].map((x) => mulQ(x, inv));
    for (let i = 0;i < M.length; i += 1) {
      if (i === r || M[i][c][0] === 0n)
        continue;
      const f = M[i][c];
      M[i] = M[i].map((x, j) => subQ(x, mulQ(f, M[r][j])));
    }
    pivots.push(c);
    r += 1;
  }
  const free = [];
  for (let c = 0;c < n; c += 1)
    if (!pivots.includes(c))
      free.push(c);
  return free.map((f) => {
    const v = Array(n).fill(Z);
    v[f] = ONE;
    pivots.forEach((c, i) => {
      v[c] = [-M[i][f][0], M[i][f][1]];
    });
    return v;
  });
}
var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
var sup = (k) => String(k).split("").map((c) => SUP[Number(c)]).join("");
var fmtQ = ([n, d]) => d === 1n ? `${n < 0n ? -n : n}` : `${n < 0n ? -n : n}/${d}`;
function formatUnivariate(coeffs, v = "x") {
  const parts = [];
  for (let i = coeffs.length - 1;i >= 0; i -= 1) {
    const c = toQ2(coeffs[i]);
    if (c[0] === 0n)
      continue;
    const neg = c[0] < 0n;
    const one = (c[0] === 1n || c[0] === -1n) && c[1] === 1n;
    const body = i === 0 ? fmtQ(c) : `${one ? "" : c[1] === 1n ? fmtQ(c) : `(${fmtQ(c)})`}${v}${i > 1 ? sup(i) : ""}`;
    parts.push((parts.length ? neg ? " − " : " + " : neg ? "−" : "") + body);
  }
  return parts.join("") || "0";
}

class TowerElement {
  constructor(field, v) {
    this.field = field;
    this.v = v;
  }
  add(o) {
    return new TowerElement(this.field, this.v.add(this.field.of(o).v));
  }
  sub(o) {
    return new TowerElement(this.field, this.v.sub(this.field.of(o).v));
  }
  mul(o) {
    return new TowerElement(this.field, this.v.mul(this.field.of(o).v));
  }
  neg() {
    return new TowerElement(this.field, this.v.neg());
  }
  inverse() {
    if (this.v.isZero())
      throw new RangeError("0 has no inverse");
    return new TowerElement(this.field, this.v.inv());
  }
  div(o) {
    return this.mul(this.field.of(o).inverse());
  }
  pow(k) {
    if (!Number.isInteger(k))
      throw new RangeError("the power must be a whole number");
    return new TowerElement(this.field, this.v.pow(k));
  }
  equals(o) {
    return this.v.equals(this.field.of(o).v);
  }
  isZero() {
    return this.v.isZero();
  }
  get isRational() {
    return this.v.c.length <= 1;
  }
  toRational() {
    return this.v.toRational();
  }
  coordinates() {
    return this.field._toTower(this.v).map(pub);
  }
  toPoly() {
    const K = this.field;
    const coords = K._toTower(this.v);
    return K.ring.fromTerms(coords.map((c, i) => [pub(c), K._exponents[i]]).filter(([c]) => c.numerator !== 0n));
  }
  minimalPolynomial() {
    return this.field._minimal(this.v).map(pub);
  }
  minimalPolynomialText(v = "x") {
    return formatUnivariate(this.field._minimal(this.v), v);
  }
  get degree() {
    return this.field._minimal(this.v).length - 1;
  }
  minimalPolynomialOver(k) {
    return this.field._minimalOver(this.v, k);
  }
  norm() {
    return this.v.norm();
  }
  trace() {
    return this.v.trace();
  }
  get value() {
    return this.v.toAlgebraic();
  }
  approx() {
    const z = this.value;
    if (z.rational)
      return Number(z.rational[0]) / Number(z.rational[1]);
    if (typeof z.toNumbers === "function") {
      const w = z.toNumbers();
      return Array.isArray(w) ? { re: w[0], im: w[1] } : { re: w.re, im: w.im };
    }
    return z.toNumber();
  }
  toString() {
    return this.toPoly().toString();
  }
  toText() {
    return this.toPoly().toText();
  }
  toTeX() {
    return this.toPoly().toTeX();
  }
}

class Extension {
  #L;
  #images = [];
  #toTower = null;
  #roots = null;
  #autos = null;
  constructor(steps) {
    if (!steps.length)
      throw new RangeError("an extension needs at least one generator");
    this.names = steps.map(([name]) => String(name));
    if (new Set(this.names).size !== this.names.length)
      throw new RangeError("the generators need different names");
    this.ring = ring2(this.names, { order: "lex" });
    const R = this.ring;
    let L = new NumberField2([0n, 1n], { name: "θ", check: false });
    const degrees = [];
    const polys = [];
    steps.forEach(([name, text], k) => {
      const f = typeof text === "string" ? R.poly(text) : R.from(text);
      const later = f.variables().filter((v) => this.names.indexOf(v) > k);
      if (later.length)
        throw new RangeError(`the polynomial for ${name} uses ${later.join(", ")}, which comes later in the tower`);
      const coeffs = f.coefficients(name).map((c) => this.#evaluate(c, L));
      if (coeffs.length < 2)
        throw new RangeError(`the polynomial for ${name} must contain ${name}`);
      const { factors } = factorOver2(L, coeffs);
      if (factors.length !== 1 || factors[0].multiplicity !== 1) {
        const over = k === 0 ? "Q" : `Q(${this.names.slice(0, k).join(", ")})`;
        const shape = factors.map((t) => `${t.factor.length - 1}${t.multiplicity > 1 ? `^${t.multiplicity}` : ""}`).join(", ");
        throw new RangeError(`${f} is not irreducible over ${over}: it has factors of degrees ${shape}, so ${name} would not generate a field of degree ${coeffs.length - 1} over it`);
      }
      const K = L;
      const ext = extend2(K, coeffs, { name: "θ" });
      this.#images = this.#images.map((x) => ext.embed(x));
      this.#images.push(ext.root);
      if (ext.field !== K)
        chooseEmbedding(ext, K, k === 0);
      L = ext.field;
      degrees.push(coeffs.length - 1);
      polys.push(f);
    });
    this.#L = L;
    this.degrees = degrees;
    this.degree = L.n;
    this.polynomials = polys;
    const exps = [[]];
    for (const d of degrees) {
      const next = [];
      for (const e of exps)
        for (let i = 0;i < d; i += 1)
          next.push([...e, i]);
      exps.splice(0, exps.length, ...next);
    }
    this._exponents = exps;
    this.zero = new TowerElement(this, L.zero);
    this.one = new TowerElement(this, L.one);
    this.generators = this.#images.map((x) => new TowerElement(this, x));
    for (const [i, name] of this.names.entries())
      if (!(name in this))
        this[name] = this.generators[i];
  }
  #evaluate(poly, L = this.#L) {
    let out = L.zero;
    for (const { coefficient, exponents } of poly.terms()) {
      let t = L.of([coefficient.numerator, coefficient.denominator]);
      exponents.forEach((e, i) => {
        if (e)
          t = t.mul(this.#images[i].pow(e));
      });
      out = out.add(t);
    }
    return out;
  }
  #vector(v) {
    return Array.from({ length: this.degree }, (_, i) => v.c[i] ?? Z);
  }
  _toTower(v) {
    if (!this.#toTower) {
      const cols = this._exponents.map((e) => {
        let t = this.#L.one;
        e.forEach((k, i) => {
          if (k)
            t = t.mul(this.#images[i].pow(k));
        });
        return this.#vector(t);
      });
      this.#toTower = cols;
    }
    const x = solveColumns(this.#toTower, this.#vector(v));
    if (!x)
      throw new Error("tower: the basis does not span the field");
    return x;
  }
  _minimal(v) {
    const L = this.#L;
    const powers = [this.#vector(L.one)];
    let p = L.one;
    for (;; ) {
      p = p.mul(v);
      const rel = solveColumns(powers, this.#vector(p));
      if (rel)
        return [...rel.map(([n, d]) => [-n, d]), ONE];
      powers.push(this.#vector(p));
    }
  }
  _minimalOver(v, k) {
    if (!Number.isInteger(k) || k < 0 || k > this.names.length)
      throw new RangeError(`the tower has ${this.names.length} generators`);
    const L = this.#L;
    const sub = this._exponents.filter((e) => e.slice(k).every((x) => x === 0));
    const base = sub.map((e) => {
      let t = L.one;
      e.forEach((x, i) => {
        if (x)
          t = t.mul(this.#images[i].pow(x));
      });
      return t;
    });
    const cols = [];
    let p = L.one;
    for (let d = 0;; d += 1) {
      const rel = cols.length ? solveColumns(cols, this.#vector(p)) : null;
      if (rel) {
        const out = [];
        for (let j = 0;j < d; j += 1) {
          let c = L.zero;
          base.forEach((b, i) => {
            c = c.sub(b.mul(L.of(rel[j * base.length + i])));
          });
          out.push(new TowerElement(this, c));
        }
        out.push(this.one);
        return out;
      }
      for (const b of base)
        cols.push(this.#vector(b.mul(p)));
      p = p.mul(v);
    }
  }
  of(x) {
    if (x instanceof TowerElement) {
      if (x.field !== this)
        throw new TypeError("that element belongs to another field");
      return x;
    }
    if (typeof x === "string" && !/^\s*-?\d+\s*(\/\s*\d+\s*)?$/.test(x)) {
      if (x.includes("/")) {
        const q = fractions2(this.ring).parse(x);
        return new TowerElement(this, this.#evaluate(q.num).div(this.#evaluate(q.den)));
      }
      return new TowerElement(this, this.#evaluate(this.ring.poly(x)));
    }
    if (x && typeof x === "object" && x.ring === this.ring)
      return new TowerElement(this, this.#evaluate(x));
    return new TowerElement(this, this.#L.of(toQ2(x)));
  }
  get basis() {
    return this._exponents.map((e) => new TowerElement(this, this.#evaluate(this.ring.monomial(e))));
  }
  degreeOver(k) {
    return this.degrees.slice(k).reduce((a, b) => a * b, 1);
  }
  towerLaw() {
    const name = (k) => k === 0 ? "Q" : `Q(${this.names.slice(0, k).join(", ")})`;
    const r = this.names.length;
    const steps = [];
    for (let k = r;k >= 1; k -= 1)
      steps.push(`[${name(k)} : ${name(k - 1)}]`);
    if (r === 1)
      return `[${name(1)} : Q] = ${this.degree}`;
    return `[${name(r)} : Q] = ${steps.join("·")} = ${[...this.degrees].reverse().join("·")} = ${this.degree}`;
  }
  primitiveElement() {
    const L = this.#L;
    const expressions = {};
    this.names.forEach((nm, i) => {
      expressions[nm] = formatUnivariate(this.#vector(this.#images[i]), "θ");
    });
    return { element: new TowerElement(this, L.gen), polynomial: L.m.map(pub), text: formatUnivariate(L.m, "x"), expressions };
  }
  subfield(x) {
    const m = this._minimal(this.of(x).v);
    return { degree: m.length - 1, polynomial: m.map(pub), text: formatUnivariate(m, "x"), isWhole: m.length - 1 === this.degree };
  }
  #polyOver(coeffs) {
    const list = typeof coeffs === "string" ? this.#readUnivariate(coeffs) : coeffs;
    return list.map((c) => this.of(c).v);
  }
  #readUnivariate(text) {
    const letters = [...new Set(String(text).match(/[A-Za-z_Ͱ-Ͽ]\w*/g) ?? [])].filter((s) => !this.names.includes(s));
    if (letters.length !== 1)
      throw new RangeError('give the polynomial in one variable besides the generators, such as "x^2 - 6"');
    const R = ring2([letters[0], ...this.names], { order: "lex" });
    const inner = (p) => this.ring.fromTerms(p.terms().map((t) => [t.coefficient, t.exponents.slice(1)]));
    return R.poly(text).coefficients(letters[0]).map((c) => this.of(inner(c)));
  }
  roots(coeffs) {
    return rootsIn2(this.#L, this.#polyOver(coeffs)).map((r) => ({ value: new TowerElement(this, r.value), multiplicity: r.multiplicity }));
  }
  factor(coeffs, { variable = "x" } = {}) {
    return factorOver2(this.#L, this.#polyOver(coeffs)).factors.map((f) => {
      const els = f.factor.map((c) => new TowerElement(this, c));
      return { factor: els, multiplicity: f.multiplicity, degree: els.length - 1, text: formatOver(els, variable) };
    });
  }
  #conjugateRoots() {
    if (!this.#roots) {
      const L = this.#L;
      const found = rootsIn2(L, L.m.map((c) => L.of(c))).map((r) => r.value);
      found.sort((a, b) => a.equals(L.gen) ? -1 : b.equals(L.gen) ? 1 : 0);
      this.#roots = found;
    }
    return this.#roots;
  }
  #applyRoot(rho, v) {
    const L = this.#L;
    let acc = L.zero;
    for (let i = v.c.length - 1;i >= 0; i -= 1)
      acc = acc.mul(rho).add(L.of(v.c[i]));
    return acc;
  }
  automorphisms() {
    if (!this.#autos) {
      this.#autos = this.#conjugateRoots().map((rho, index) => {
        const images = {};
        this.names.forEach((nm, i) => {
          images[nm] = new TowerElement(this, this.#applyRoot(rho, this.#images[i]));
        });
        const text = this.names.map((nm) => `${nm} ↦ ${images[nm]}`).join(", ");
        return Object.freeze({ index, images, apply: (x) => new TowerElement(this, this.#applyRoot(rho, this.of(x).v)), toString: () => text });
      });
    }
    return this.#autos;
  }
  get isGalois() {
    return this.#conjugateRoots().length === this.degree;
  }
  automorphismGroup({ name = null } = {}) {
    const autos = this.automorphisms();
    const rhos = this.#conjugateRoots();
    const mul = (s, t) => {
      const image = this.#applyRoot(rhos[s.index], rhos[t.index]);
      return autos[rhos.findIndex((r) => r.equals(image))];
    };
    return Group2.fromElements(autos, mul, { key: (s) => String(s.index), format: (s) => s.index === 0 ? "id" : String(s), identity: autos[0], name: name ?? (this.isGalois ? `Gal(${this}/Q)` : `Aut(${this})`) });
  }
  galoisGroup(options) {
    if (!this.isGalois)
      throw new RangeError(`${this} is not a Galois extension of Q: it has ${this.automorphisms().length} automorphisms and degree ${this.degree}`);
    return this.automorphismGroup(options);
  }
  fixedField(automorphisms) {
    const list = (Array.isArray(automorphisms) ? automorphisms : [automorphisms]).map((s) => typeof s === "number" ? this.automorphisms()[s] : s);
    const n = this.degree;
    const L = this.#L;
    const rhos = this.#conjugateRoots();
    const unit = (i) => L.of(Array.from({ length: n }, (_, j) => j === i ? ONE : Z));
    const rows = [];
    for (const s of list) {
      const cols = Array.from({ length: n }, (_, i) => this.#vector(this.#applyRoot(rhos[s.index], unit(i)).sub(unit(i))));
      for (let r = 0;r < n; r += 1)
        rows.push(cols.map((c) => c[r]));
    }
    const kernel = rows.length ? nullSpace(rows, n) : Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j === i ? ONE : Z));
    const basis = kernel.map((v) => new TowerElement(this, L.of(v)));
    const dim = basis.length;
    let generator = null;
    let minimal = null;
    const accept = (el) => {
      if (generator)
        return;
      const m = this._minimal(el);
      if (m.length - 1 === dim) {
        generator = new TowerElement(this, el);
        minimal = m;
      }
    };
    if (dim === 1)
      accept(L.one);
    if (dim === n)
      accept(L.gen);
    const closure = this.#closure(list.map((s) => s.index));
    const order = this._exponents.map((e, i) => i).sort((p, q) => this._exponents[p].reduce((a, b) => a + b, 0) - this._exponents[q].reduce((a, b) => a + b, 0));
    for (const i of order) {
      if (generator)
        break;
      const mono = this.#evaluate(this.ring.monomial(this._exponents[i]));
      const seen = [];
      for (const k of closure) {
        const img = this.#applyRoot(rhos[k], mono);
        if (!seen.some((x) => x.equals(img)))
          seen.push(img);
      }
      accept(seen.reduce((a, b) => a.add(b), L.zero));
      if (seen.length > 1)
        accept(seen.reduce((a, b) => a.mul(b), L.one));
    }
    for (let bound = 1;bound <= 3 && !generator; bound += 1) {
      const width = Math.min(dim, 5);
      const total = (2 * bound + 1) ** width;
      for (let t = 0;t < total && !generator; t += 1) {
        let x = t;
        let el = L.zero;
        for (let i = 0;i < width; i += 1) {
          const c = x % (2 * bound + 1) - bound;
          x = Math.floor(x / (2 * bound + 1));
          if (c)
            el = el.add(basis[i].v.mul(L.of(BigInt(c))));
        }
        accept(el);
      }
    }
    return { degree: dim, basis, generator, polynomial: minimal ? minimal.map(pub) : null, text: minimal ? formatUnivariate(minimal, "x") : null };
  }
  #closure(indices) {
    const rhos = this.#conjugateRoots();
    const seen = new Set([0, ...indices]);
    const queue = [...seen];
    for (let h = 0;h < queue.length; h += 1)
      for (const g of indices) {
        const image = this.#applyRoot(rhos[g], rhos[queue[h]]);
        const k = rhos.findIndex((r) => r.equals(image));
        if (!seen.has(k)) {
          seen.add(k);
          queue.push(k);
        }
      }
    return queue;
  }
  toNumberField() {
    return { field: this.#L, generators: [...this.#images] };
  }
  toString() {
    return `Q(${this.names.join(", ")})`;
  }
  describe() {
    const shown = this.polynomials.map((f, k) => f.into(ring2([this.names[k], ...this.names.filter((_, i) => i !== k)], { order: "lex" })));
    return `${this}: degree ${this.degree} over Q, with ${shown.map((f) => `${f} = 0`).join(", ")}`;
  }
}
function formatOver(els, v) {
  const parts = [];
  for (let i = els.length - 1;i >= 0; i -= 1) {
    if (els[i].isZero())
      continue;
    const r = els[i].toRational();
    let c;
    let neg = false;
    if (r) {
      neg = r.numerator < 0n;
      const a = neg ? r.negate() : r;
      c = i > 0 && a.numerator === 1n && a.denominator === 1n ? "" : a.denominator === 1n ? String(a) : `(${a})`;
    } else {
      const t = String(els[i]);
      if (/ [+−] /.test(t))
        c = `(${t})`;
      else {
        neg = t.startsWith("−");
        c = neg ? t.slice(1) : t;
        if (i > 0 && /^\d/.test(c) === false)
          c = `${c}·`;
        else if (i > 0)
          c = `${c}·`;
      }
    }
    const body = i === 0 ? c || "1" : `${c}${v}${i > 1 ? sup(i) : ""}`;
    parts.push((parts.length ? neg ? " − " : " + " : neg ? "−" : "") + body);
  }
  return parts.join("") || "0";
}
function chooseEmbedding(ext, K, first) {
  const L = ext.field;
  const alpha = first ? null : ext.embed(K.gen);
  const beta = ext.root;
  const evalAt = (el, [re, im]) => {
    let a = 0;
    let b = 0;
    for (let i = el.c.length - 1;i >= 0; i -= 1) {
      const c = Number(el.c[i][0]) / Number(el.c[i][1]);
      [a, b] = [a * re - b * im + c, a * im + b * re];
    }
    return [a, b];
  };
  const numbers = (z) => {
    if (z.rational)
      return [Number(z.rational[0]) / Number(z.rational[1]), 0];
    if (typeof z.toNumbers !== "function")
      return [z.toNumber(), 0];
    const w = z.toNumbers();
    return Array.isArray(w) ? w : [w.re, w.im];
  };
  const previous = L.rootChoice;
  L.rootChoice = () => {
    const all = roots3(L.m, { complex: true }).map((r) => r.value);
    const scale = (z) => 1 + Math.hypot(z[0], z[1]);
    let candidates = all.map((r) => ({ r, z: numbers(r) }));
    if (alpha) {
      const target = numbers(K.root);
      const close = candidates.filter(({ z }) => {
        const w = evalAt(alpha, z);
        return Math.hypot(w[0] - target[0], w[1] - target[1]) < 0.0000001 * scale(target);
      });
      if (close.length !== candidates.length / K.n)
        return typeof previous === "function" ? previous() : all[0];
      candidates = close;
    }
    const scored = candidates.map(({ r, z }) => ({ r, w: evalAt(beta, z) }));
    const real = scored.filter(({ w }) => Math.abs(w[1]) < 0.000000001 * scale(w)).sort((p, q) => q.w[0] - p.w[0]);
    if (real.length)
      return real[0].r;
    const upper = scored.filter(({ w }) => w[1] > 0).sort((p, q) => q.w[1] - p.w[1]);
    return (upper[0] ?? scored[0]).r;
  };
}
function extension(steps) {
  const list = Array.isArray(steps) ? steps : Object.entries(steps);
  return new Extension(list.map((s) => Array.isArray(s) ? s : [s.name, s.polynomial]));
}

// ../shelf/structures/src/conway.js
var cache2 = new Map;
function mulmod(a, b, f, p) {
  const n = f.length - 1;
  const out = new Array(2 * n - 1).fill(0);
  for (let i = 0;i < a.length; i += 1) {
    if (!a[i])
      continue;
    for (let j = 0;j < b.length; j += 1)
      out[i + j] = (out[i + j] + a[i] * b[j]) % p;
  }
  for (let i = out.length - 1;i >= n; i -= 1) {
    const c = out[i];
    if (!c)
      continue;
    for (let j = 0;j < n; j += 1)
      out[i - n + j] = (out[i - n + j] + (p - f[j]) * c) % p;
  }
  out.length = n;
  return out;
}
function powmod(e, f, p) {
  const n = f.length - 1;
  let out = new Array(n).fill(0);
  out[0] = 1;
  if (n === 1) {
    let r = 1n;
    let b = BigInt((p - f[0]) % p);
    const P = BigInt(p);
    for (let k = e;k > 0n; k >>= 1n) {
      if (k & 1n)
        r = r * b % P;
      b = b * b % P;
    }
    return [Number(r)];
  }
  let base = new Array(n).fill(0);
  base[1] = 1;
  for (let k = e;k > 0n; k >>= 1n) {
    if (k & 1n)
      out = mulmod(out, base, f, p);
    if (k > 1n)
      base = mulmod(base, base, f, p);
  }
  return out;
}
var isOne = (a) => a[0] === 1 && a.slice(1).every((c) => c === 0);
function primeFactors(n) {
  const out = [];
  for (const entry of factorInteger2(n))
    out.push(BigInt(Array.isArray(entry) ? entry[0] : entry.prime ?? entry.p ?? entry));
  return [...new Set(out.map(String))].map(BigInt);
}
function conwayPolynomial(p, n, { limit = 2000000 } = {}) {
  p = Number(p);
  if (!Number.isInteger(p) || p < 2 || !isProbablePrime2(BigInt(p)))
    throw new RangeError(`${p} is not prime`);
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError("the degree is a positive whole number");
  if (p >= 1 << 20)
    throw new RangeError("Conway polynomials are computed here for primes below 2^20");
  const id = `${p}^${n}`;
  if (cache2.has(id))
    return [...cache2.get(id)];
  const P = BigInt(p);
  const r = Number(primitiveRoot2(P));
  let found;
  if (n === 1)
    found = [p - r, 1];
  else {
    if (p ** (n - 1) > limit)
      throw new RangeError(`finding the Conway polynomial for GF(${p}^${n}) would mean searching up to ${p}^${n - 1} candidates; the limit is ${limit}`);
    const N = P ** BigInt(n) - 1n;
    const cofactors = primeFactors(N).map((q) => N / q);
    const divisors = [];
    for (let q = 2;q <= n; q += 1)
      if (n % q === 0 && isProbablePrime2(BigInt(q)))
        divisors.push(n / q);
    const smaller = divisors.map((m) => ({ m, C: conwayPolynomial(p, m, { limit }).map(Number), e: N / (P ** BigInt(m) - 1n) }));
    const a = new Array(n).fill(0);
    a[0] = r;
    const total = p ** (n - 1);
    for (let t = 0;t < total; t += 1) {
      let x = t;
      for (let i = 1;i < n; i += 1) {
        a[i] = x % p;
        x = Math.floor(x / p);
      }
      const f = a.map((c, i) => (n - i) % 2 ? (p - c) % p : c);
      f.push(1);
      if (!isOne(powmod(N, f, p)))
        continue;
      if (cofactors.some((e) => isOne(powmod(e, f, p))))
        continue;
      const compatible = smaller.every(({ C, e }) => {
        const y = powmod(e, f, p);
        let acc = new Array(n).fill(0);
        for (let i = C.length - 1;i >= 0; i -= 1) {
          acc = mulmod(acc, y, f, p);
          acc[0] = (acc[0] + C[i]) % p;
        }
        return acc.every((c) => c === 0);
      });
      if (compatible) {
        found = f;
        break;
      }
    }
    if (!found)
      throw new Error(`no Conway polynomial found for GF(${p}^${n})`);
  }
  const out = found.map(BigInt);
  cache2.set(id, out);
  return [...out];
}
var SUP2 = "⁰¹²³⁴⁵⁶⁷⁸⁹";
var sup2 = (k) => String(k).split("").map((c) => SUP2[Number(c)]).join("");
function formatModular(coeffs, v = "x") {
  const parts = [];
  for (let i = coeffs.length - 1;i >= 0; i -= 1) {
    const c = BigInt(coeffs[i]);
    if (c === 0n)
      continue;
    parts.push(i === 0 ? `${c}` : `${c === 1n ? "" : c}${v}${i > 1 ? sup2(i) : ""}`);
  }
  return parts.join(" + ") || "0";
}
function conwayField(p, n, options) {
  const C = conwayPolynomial(p, n, options);
  const F = galoisField2(p, n, n === 1 ? null : C);
  const P = BigInt(p);
  const gen = n === 1 ? (P - C[0]) % P : F.gen;
  const embed = (m) => {
    if (!Number.isInteger(m) || m < 1 || n % m)
      throw new RangeError(`GF(${p}^${m}) lies inside GF(${p}^${n}) only when ${m} divides ${n}`);
    const small = conwayField(p, m, options);
    const e = (P ** BigInt(n) - 1n) / (P ** BigInt(m) - 1n);
    const image = F.pow(gen, e);
    const map = (x) => {
      const coeffs = m === 1 ? [BigInt(x)] : x;
      let acc = F.zero;
      for (let i = coeffs.length - 1;i >= 0; i -= 1)
        acc = F.add(F.mul(acc, image), F.from(coeffs[i]));
      return acc;
    };
    return { from: small, exponent: e, image, map };
  };
  return { ...F, conway: C, text: formatModular(C), gen, generator: gen, embed };
}

// ../shelf/structures/src/radicals.js
var gcdB2 = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var normQ = (n, d) => {
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcdB2(n, d) || 1n;
  return [n / g, d / g];
};
var Z2 = [0n, 1n];
var ONE2 = [1n, 1n];
var addQ2 = (a, b) => a[0] === 0n ? b : b[0] === 0n ? a : normQ(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
var mulQ2 = (a, b) => a[0] === 0n || b[0] === 0n ? Z2 : normQ(a[0] * b[0], a[1] * b[1]);
var absB = (a) => a < 0n ? -a : a;
var lcmB = (a, b) => a / gcdB2(a, b) * b;
var fdiv = (a, b) => {
  const q = a / b;
  return a % b !== 0n && a < 0n !== b < 0n ? q - 1n : q;
};
var cdiv = (a, b) => -fdiv(-a, b);

class NeedPrecision extends Error {
}
function boxes(P) {
  const BP = BigInt(P);
  const one = 1n << BP;
  const up = (a) => -(-a >> BP);
  const imul = (a0, a1, b0, b1) => {
    const p = [a0 * b0, a0 * b1, a1 * b0, a1 * b1];
    let lo = p[0];
    let hi = p[0];
    for (let i = 1;i < 4; i += 1) {
      if (p[i] < lo)
        lo = p[i];
      if (p[i] > hi)
        hi = p[i];
    }
    return [lo >> BP, up(hi)];
  };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]];
  const sub = (a, b) => [a[0] - b[1], a[1] - b[0], a[2] - b[3], a[3] - b[2]];
  const mul = (a, b) => {
    const rr = imul(a[0], a[1], b[0], b[1]);
    const ii = imul(a[2], a[3], b[2], b[3]);
    const ri = imul(a[0], a[1], b[2], b[3]);
    const ir = imul(a[2], a[3], b[0], b[1]);
    return [rr[0] - ii[1], rr[1] - ii[0], ri[0] + ir[0], ri[1] + ir[1]];
  };
  const scaleInt = (a, k) => k >= 0n ? [a[0] * k, a[1] * k, a[2] * k, a[3] * k] : [a[1] * k, a[0] * k, a[3] * k, a[2] * k];
  const scaleQ = (a, [n, d]) => {
    const b = scaleInt(a, n);
    return d === 1n ? b : [fdiv(b[0], d), cdiv(b[1], d), fdiv(b[2], d), cdiv(b[3], d)];
  };
  const rational = ([n, d]) => {
    const lo = fdiv(n * one, d);
    const hi = cdiv(n * one, d);
    return [lo, hi, 0n, 0n];
  };
  const interval = (lo, hi) => [fdiv(lo[0] * one, lo[1]), cdiv(hi[0] * one, hi[1])];
  const pow = (a, n) => {
    let out = rational(ONE2);
    let b = a;
    for (let k = n;k > 0; k >>= 1) {
      if (k & 1)
        out = mul(out, b);
      if (k > 1)
        b = mul(b, b);
    }
    return out;
  };
  const maxAbs = (lo, hi) => absB(lo) > absB(hi) ? absB(lo) : absB(hi);
  const minAbs = (lo, hi) => lo <= 0n && hi >= 0n ? 0n : absB(lo) < absB(hi) ? absB(lo) : absB(hi);
  const absUpper = (a) => maxAbs(a[0], a[1]) + maxAbs(a[2], a[3]);
  const absLower = (a) => {
    const r = minAbs(a[0], a[1]);
    const i = minAbs(a[2], a[3]);
    return r > i ? r : i;
  };
  const hasZero = (a) => a[0] <= 0n && a[1] >= 0n && a[2] <= 0n && a[3] >= 0n;
  const overlap = (a, b) => !(a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2]);
  const toNumber = (x) => {
    const s = P > 60 ? BP - 60n : 0n;
    return Number(x >> s) / 2 ** Number(BP - s);
  };
  const mid = (a) => [toNumber(a[0] + a[1] >> 1n), toNumber(a[2] + a[3] >> 1n)];
  const fromNumber = (x) => {
    const k = BigInt(Math.round(x * 2 ** 50));
    return P >= 50 ? k << BP - 50n : k >> 50n - BP;
  };
  const width = (a) => {
    const w = a[1] - a[0];
    const h = a[3] - a[2];
    return w > h ? w : h;
  };
  const rootNear = (R, n, near) => {
    let zr = fromNumber(near[0]);
    let zi = fromNumber(near[1]);
    const cr = R[0] + R[1] >> 1n;
    const ci = R[2] + R[3] >> 1n;
    const cmul = (a, b, c, d) => [a * c - b * d >> BP, a * d + b * c >> BP];
    const cpow = (a, b, k) => {
      let o = [one, 0n];
      let q = [a, b];
      for (let e = k;e > 0; e >>= 1) {
        if (e & 1)
          o = cmul(o[0], o[1], q[0], q[1]);
        if (e > 1)
          q = cmul(q[0], q[1], q[0], q[1]);
      }
      return o;
    };
    const steps = Math.ceil(Math.log2(P / 30)) + 3;
    for (let s = 0;s < steps; s += 1) {
      const [pr, pi] = cpow(zr, zi, n - 1);
      const [fr, fi] = cmul(pr, pi, zr, zi);
      const nr = fr - cr;
      const ni = fi - ci;
      const dr = pr * BigInt(n);
      const di = pi * BigInt(n);
      const den = dr * dr + di * di >> BP;
      if (den === 0n)
        throw new NeedPrecision;
      zr -= (nr * dr + ni * di) / den;
      zi -= (ni * dr - nr * di) / den;
    }
    const z = [zr, zr, zi, zi];
    const E = pow(z, n);
    const num = absUpper(sub(R, E));
    const low = absLower(E);
    if (low === 0n)
      throw new NeedPrecision;
    const h = num * one / low + 1n;
    if (h >= one >> 2n)
      throw new NeedPrecision;
    const rad = absUpper(z) * 4n * h / (one * BigInt(n)) + 2n;
    return [zr - rad, zr + rad, zi - rad, zi + rad];
  };
  return { P, one, add, sub, mul, scaleInt, scaleQ, rational, interval, pow, absUpper, absLower, hasZero, overlap, mid, width, rootNear, fromNumber };
}
var nodeCount = 0;
var node = (kind, den, a = null, b = null, extra = null) => ({ id: nodeCount += 1, kind, den, a, b, extra, P: 0, val: null });

class Context {
  constructor({ size, mul, generators, chain, label }) {
    this.size = size;
    this.mul = mul;
    this.generators = generators;
    this.chain = chain;
    this.label = label;
    this.F = null;
    this.rationalCache = new Map;
    this.zeroCache = new Map;
    this.memo = new Map;
  }
  setPrecision(P) {
    this.F = boxes(P);
  }
  gen(k) {
    return node("gen", this.generators[k].den, k);
  }
  int(n) {
    return node("int", 1n, BigInt(n));
  }
  add(x, y) {
    return node("add", lcmB(x.den, y.den), x, y);
  }
  sub(x, y) {
    return node("sub", lcmB(x.den, y.den), x, y);
  }
  mulN(x, y) {
    return node("mul", x.den * y.den, x, y);
  }
  act(h, x) {
    return h === 0 ? x : node("act", x.den, x, null, h);
  }
  values(x) {
    const F = this.F;
    if (x.P === F.P)
      return x.val;
    let out;
    const n = this.size;
    switch (x.kind) {
      case "gen":
        out = this.generators[x.a].values(F);
        break;
      case "int": {
        const b = F.rational([x.a, 1n]);
        out = Array(n).fill(b);
        break;
      }
      case "add": {
        const A = this.values(x.a);
        const B = this.values(x.b);
        out = A.map((v, i) => F.add(v, B[i]));
        break;
      }
      case "sub": {
        const A = this.values(x.a);
        const B = this.values(x.b);
        out = A.map((v, i) => F.sub(v, B[i]));
        break;
      }
      case "mul": {
        const A = this.values(x.a);
        const B = this.values(x.b);
        out = A.map((v, i) => F.mul(v, B[i]));
        break;
      }
      case "act": {
        const A = this.values(x.a);
        const h = x.extra;
        out = A.map((_, g) => A[this.mul[g][h]]);
        break;
      }
      default:
        throw new Error(`unknown node ${x.kind}`);
    }
    x.P = F.P;
    x.val = out;
    return out;
  }
  isZero(x) {
    if (this.zeroCache.has(x.id))
      return this.zeroCache.get(x.id);
    const F = this.F;
    const vals = this.values(x);
    let answer;
    if (vals.some((v) => !F.hasZero(v)))
      answer = false;
    else {
      let bound = F.one;
      for (const v of vals) {
        bound = bound * (F.absUpper(v) * x.den) >> BigInt(F.P);
        if (bound === 0n)
          break;
      }
      if (bound >= F.one)
        throw new NeedPrecision;
      answer = true;
    }
    this.zeroCache.set(x.id, answer);
    return answer;
  }
  rational(x) {
    if (this.rationalCache.has(x.id))
      return this.rationalCache.get(x.id);
    const F = this.F;
    const v = this.values(x)[0];
    const s = F.scaleInt(v, x.den);
    if (s[1] - s[0] >= F.one >> 1n)
      throw new NeedPrecision;
    const m = s[0] + (F.one >> 1n) >> BigInt(F.P);
    let hit = null;
    for (const c of [m, m + 1n])
      if (c * F.one >= s[0] && c * F.one <= s[1])
        hit = c;
    if (hit === null || s[2] > 0n || s[3] < 0n)
      throw new Error("radicals: an element that must be rational is not; please report this polynomial");
    const q = normQ(hit, x.den);
    this.rationalCache.set(x.id, q);
    return q;
  }
  approx(x) {
    return this.F.mid(this.values(x)[0]);
  }
}
var keyOf2 = (m) => m.map(([id, e]) => `${id}^${e}`).join("*");

class RPoly {
  constructor(atoms, terms = new Map) {
    this.A = atoms;
    this.t = terms;
  }
  get isZero() {
    return this.t.size === 0;
  }
  get constant() {
    if (this.t.size === 0)
      return Z2;
    if (this.t.size === 1 && this.t.has(""))
      return this.t.get("").c;
    return null;
  }
  add(o) {
    const t = new Map(this.t);
    for (const [k, { c, m }] of o.t) {
      const s = addQ2(t.get(k)?.c ?? Z2, c);
      if (s[0] === 0n)
        t.delete(k);
      else
        t.set(k, { c: s, m });
    }
    return new RPoly(this.A, t);
  }
  scale(q) {
    if (q[0] === 0n)
      return new RPoly(this.A);
    const t = new Map;
    for (const [k, { c, m }] of this.t)
      t.set(k, { c: mulQ2(c, q), m });
    return new RPoly(this.A, t);
  }
  neg() {
    return this.scale([-1n, 1n]);
  }
  mul(o) {
    let out = new RPoly(this.A);
    for (const { c: c1, m: m1 } of this.t.values())
      for (const { c: c2, m: m2 } of o.t.values()) {
        const e = new Map(m1);
        for (const [id, k] of m2)
          e.set(id, (e.get(id) ?? 0) + k);
        out = out.add(this.A.monomial(mulQ2(c1, c2), [...e.entries()].sort((x, y) => x[0] - y[0])));
      }
    return out;
  }
  pow(k) {
    let out = this.A.rat(ONE2);
    for (let i = 0;i < k; i += 1)
      out = out.mul(this);
    return out;
  }
  key() {
    return [...this.t.entries()].map(([k, { c }]) => `${c[0]}/${c[1]}:${k}`).sort().join("+");
  }
  atoms() {
    const s = new Set;
    for (const { m } of this.t.values())
      for (const [id] of m)
        s.add(id);
    return s;
  }
  content() {
    let num = 0n;
    let den = 1n;
    for (const { c } of this.t.values()) {
      num = gcdB2(num, c[0]);
      den = lcmB(den, c[1]);
    }
    const first = [...this.t.keys()].sort()[0];
    const sign = this.t.get(first).c[0] < 0n ? -1n : 1n;
    const q = [sign * num, den];
    return [q, this.scale([q[1], q[0]])];
  }
}
var TWO_PI = 2 * Math.PI;
var SUP3 = "⁰¹²³⁴⁵⁶⁷⁸⁹";
var SUB = "₀₁₂₃₄₅₆₇₈₉";
var sup3 = (k) => String(k).split("").map((c) => SUP3[Number(c)]).join("");
var sub = (k) => String(k).split("").map((c) => SUB[Number(c)]).join("");
var radicalSign = (n) => n === 2 ? "√" : n === 3 ? "∛" : n === 4 ? "∜" : `${sup3(n)}√`;
var fmtQ2 = ([n, d]) => d === 1n ? `${absB(n)}` : `${absB(n)}/${d}`;

class Atoms {
  constructor() {
    this.reset();
  }
  reset() {
    this.list = [];
    this.byKey = new Map;
    this.unity = new Map;
    this.rootCount = 0;
  }
  mark() {
    return this.list.length;
  }
  rewind(mark) {
    this.list.length = mark;
    for (const [key, ids] of this.byKey)
      this.byKey.set(key, ids.filter((id) => id < mark));
    for (const [p, v] of this.unity)
      if (v.mark >= mark)
        this.unity.delete(p);
    this.rootCount = this.list.filter((a) => a.name.startsWith("r")).length;
  }
  rat(q) {
    const p = new RPoly(this);
    if (q[0] !== 0n)
      p.t.set("", { c: q, m: [] });
    return p;
  }
  atom(id, e = 1) {
    return this.monomial(ONE2, [[id, e]]);
  }
  monomial(c, m) {
    for (let i = 0;i < m.length; i += 1) {
      const [id, e] = m[i];
      const a = this.list[id];
      if (a.kind === "unity" && e >= a.n) {
        const rest = m.map((x, j) => j === i ? [id, e % a.n] : x).filter(([, k]) => k > 0);
        return this.monomial(c, rest);
      }
      if (a.kind === "root" && e >= a.n) {
        const rest = m.map((x, j) => j === i ? [id, e % a.n] : x).filter(([, k]) => k > 0);
        return a.radicand.pow(Math.floor(e / a.n)).mul(this.monomial(c, rest));
      }
    }
    const p = new RPoly(this);
    const mm = m.filter(([, k]) => k > 0);
    if (c[0] !== 0n)
      p.t.set(keyOf2(mm), { c, m: mm });
    return p;
  }
  root(n, radicand, near) {
    const k = `${n}|${radicand.key()}`;
    for (const id of this.byKey.get(k) ?? []) {
      const a = this.list[id];
      const d = a.near[0] ** 2 + a.near[1] ** 2;
      const ratio = [(near[0] * a.near[0] + near[1] * a.near[1]) / d, (near[1] * a.near[0] - near[0] * a.near[1]) / d];
      const j = (Math.round(Math.atan2(ratio[1], ratio[0]) * n / TWO_PI) % n + n) % n;
      return [id, j];
    }
    const arg = Math.atan2(near[1], near[0]);
    const size = Math.hypot(near[0], near[1]);
    const argR = Math.atan2(Math.sin(arg * n), Math.cos(arg * n));
    let canon;
    if (Math.abs(Math.sin(argR)) < 0.00000000001 && (n % 2 === 1 || Math.cos(argR) > 0))
      canon = Math.cos(argR) > 0 ? 0 : Math.PI;
    else
      canon = (Math.abs(Math.abs(argR) - Math.PI) < 0.00000000001 ? Math.PI : argR) / n;
    const j0 = (Math.round((arg - canon) * n / TWO_PI) % n + n) % n;
    near = [size * Math.cos(canon), size * Math.sin(canon)];
    if (Math.abs(near[1]) < 0.0000000000001 * size)
      near[1] = 0;
    if (Math.abs(near[0]) < 0.0000000000001 * size)
      near[0] = 0;
    const id = this.list.length;
    const q = radicand.constant;
    let name;
    if (q && q[1] === 1n && q[0] > 0n)
      name = `${radicalSign(n)}${q[0]}`;
    else if (q && q[0] === -1n && q[1] === 1n && n === 2)
      name = "i";
    else {
      this.rootCount += 1;
      name = `r${sub(this.rootCount)}`;
    }
    this.list.push({ id, kind: "root", n, radicand, near, name, simple: !name.startsWith("r") });
    this.byKey.set(k, [...this.byKey.get(k) ?? [], id]);
    return [id, j0];
  }
  unityAtom(p, expr) {
    const id = this.list.length;
    this.list.push({ id, kind: "unity", n: p, expr, near: [Math.cos(TWO_PI / p), Math.sin(TWO_PI / p)], name: `ζ${sub(p)}`, simple: false });
    return id;
  }
}
function formatRPoly(p, atoms, { tex = false, inline = false, budget = { left: Infinity } } = {}) {
  if (p.isZero)
    return "0";
  let L = 1n;
  for (const { c } of p.t.values())
    L = lcmB(L, c[1]);
  const name = (id) => {
    const a = atoms.list[id];
    if (inline && !a.simple) {
      if (a.kind === "unity")
        return `(${formatRPoly(a.expr, atoms, { tex, inline, budget })})`;
      const inner = formatRPoly(a.radicand, atoms, { tex, inline, budget });
      return tex ? a.n === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${a.n}]{${inner}}` : `${radicalSign(a.n)}(${inner})`;
    }
    if (!tex)
      return a.name;
    if (a.kind === "unity")
      return a.name.replace(/ζ([₀-₉]+)/, (_, d) => `\\zeta_{${[...d].map((ch) => SUB.indexOf(ch)).join("")}}`);
    if (a.simple) {
      if (a.name === "i")
        return "i";
      const q = a.radicand.constant;
      return a.n === 2 ? `\\sqrt{${q[0]}}` : `\\sqrt[${a.n}]{${q[0]}}`;
    }
    return a.name.replace(/r([₀-₉]+)/, (_, d) => `r_{${[...d].map((ch) => SUB.indexOf(ch)).join("")}}`);
  };
  const terms = [...p.t.values()].sort((x, y) => x.m.length - y.m.length || keyOf2(x.m).localeCompare(keyOf2(y.m)));
  const parts = [];
  for (const { c, m } of terms) {
    const k = c[0] * L / c[1];
    const neg = k < 0n;
    const isSqrt = ([id, e]) => {
      const a = atoms.list[id];
      return e === 1 && a.kind === "root" && a.n === 2 && a.simple && a.name !== "i";
    };
    const hasI = m.some(([id]) => atoms.list[id].name === "i");
    const merged = m.filter(isSqrt).reduce((acc, [id]) => acc * atoms.list[id].radicand.constant[0], 1n);
    const rest = m.filter((x) => !isSqrt(x) && atoms.list[x[0]].name !== "i").map(([id, e]) => `${name(id)}${e > 1 ? tex ? `^{${e}}` : sup3(e) : ""}`);
    const pieces = [...merged > 1n ? [tex ? `\\sqrt{${merged}}` : `√${merged}`] : [], ...rest];
    const mono = (hasI ? "i" : "") + (hasI && pieces.length && !tex ? "·" : hasI && pieces.length ? " " : "") + pieces.join(tex ? " " : "·");
    const coef = absB(k) === 1n && mono ? "" : `${absB(k)}`;
    const body = `${coef}${coef && mono && !tex ? "·" : coef && mono ? " " : ""}${mono}` || "1";
    parts.push((parts.length ? neg ? tex ? " - " : " − " : " + " : neg ? tex ? "-" : "−" : "") + body);
    budget.left -= body.length + 3;
    if (budget.left < 0)
      throw new RangeError("too long");
  }
  const body = parts.join("");
  if (L === 1n)
    return body;
  if (tex)
    return `\\frac{${body}}{${L}}`;
  return parts.length === 1 ? `${body}/${L}` : `(${body})/${L}`;
}
function extractPower(n, k) {
  let s = 1n;
  let t = n;
  for (let p = 2n;p < 2000n && p ** BigInt(k) <= t; p += p === 2n ? 1n : 2n) {
    const pk = p ** BigInt(k);
    while (t % pk === 0n) {
      t /= pk;
      s *= p;
    }
  }
  return [s, t];
}

class Solver {
  constructor(atoms) {
    this.atoms = atoms;
    this.unityContexts = new Map;
  }
  unity(p) {
    const A = this.atoms;
    if (p === 2)
      return A.rat([-1n, 1n]);
    if (A.unity.has(p))
      return A.unity.get(p).poly;
    const mark = A.mark();
    const ctx = cyclotomicContext(p);
    ctx.setPrecision(this.P);
    const expr = this.express(ctx, ctx.gen(0), ctx.chain.length);
    const poly = p <= 5 ? expr : A.atom(A.unityAtom(p, expr));
    A.unity.set(p, { poly, mark });
    return poly;
  }
  unityPower(n, k) {
    if (n === 2)
      return this.atoms.rat(k % 2 ? [-1n, 1n] : ONE2);
    return this.unity(n).pow((k % n + n) % n);
  }
  sqrtInteger(m) {
    const A = this.atoms;
    let out = A.rat(ONE2);
    if (m < 0n)
      out = out.mul(A.atom(A.root(2, A.rat([-1n, 1n]), [0, 1])[0]));
    let t = absB(m);
    let s = 1n;
    const take = (p) => {
      let e = 0;
      while (t % p === 0n) {
        t /= p;
        e += 1;
      }
      s *= p ** BigInt(e >> 1);
      if (e & 1)
        out = out.mul(A.atom(A.root(2, A.rat([p, 1n]), [Math.sqrt(Number(p)), 0])[0]));
    };
    for (let p = 2n;p * p <= t && p < 100000n; p += p === 2n ? 1n : 2n)
      if (t % p === 0n)
        take(p);
    if (t > 1n)
      take(t);
    return out.scale([s, 1n]);
  }
  radical(n, radicand, near) {
    const A = this.atoms;
    if (radicand.isZero)
      return new RPoly(A);
    const [q, P] = radicand.content();
    const m = q[0] * q[1] ** BigInt(n - 1);
    const constant = P.constant;
    if (n === 2 && constant) {
      const root = this.sqrtInteger(m).scale([1n, q[1]]);
      const positive = m > 0n ? near[0] >= 0 : near[1] >= 0;
      return positive ? root : root.neg();
    }
    const [s, t] = extractPower(absB(m), n);
    const outside = n % 2 === 1 && m < 0n ? [-s, q[1]] : [s, q[1]];
    const inside = P.scale([n % 2 === 0 && m < 0n ? -t : t, 1n]);
    const f = Number(outside[0]) / Number(outside[1]);
    const [id, k] = A.root(n, inside, [near[0] / f, near[1] / f]);
    let out = A.atom(id).scale(outside);
    if (k !== 0)
      out = out.mul(this.unityPower(n, k));
    return out;
  }
  liveResolvents(ctx, s, p, below) {
    this.rationalPowers = [];
    const F = ctx.F;
    const one = F.rational(ONE2);
    const zeta = Array.from({ length: p }, (_, k) => k === 0 ? one : F.rootNear(one, p, [Math.cos(TWO_PI * k / p), Math.sin(TWO_PI * k / p)]));
    const vals = s.map((v) => ctx.values(v));
    const den = s[0].den;
    const at = (g, j) => {
      let acc = F.rational(Z2);
      for (let k = 0;k < p; k += 1)
        acc = F.add(acc, F.mul(zeta[j * k % p], vals[k][g]));
      return F.scaleInt(acc, den);
    };
    let M = F.one;
    for (let g = 0;g < ctx.size; g += 1)
      for (let j = 1;j < p; j += 1) {
        const u = F.absUpper(at(g, j));
        if (u > M)
          M = u;
      }
    const degree = ctx.size * (p - 1);
    const out = [false];
    for (let j = 1;j < p; j += 1) {
      const y = at(0, j);
      if (!F.hasZero(y)) {
        out.push(true);
        const Y = F.pow(y, p);
        const m = (Y[0] + Y[1] >> 1n) + (F.one >> 1n) >> BigInt(F.P);
        const diff = F.sub(Y, F.rational([m, 1n]));
        if (F.hasZero(diff)) {
          let big = F.one;
          for (let i = 0;i < p; i += 1)
            big = big * M >> BigInt(F.P);
          big += absB(m) * F.one;
          let bound = F.absUpper(diff);
          for (let i = 1;i < below * (p - 1) && bound > 0n; i += 1)
            bound = bound * big >> BigInt(F.P);
          if (bound >= F.one)
            throw new NeedPrecision;
          this.rationalPowers[j] = normQ(m, den ** BigInt(p));
        }
        continue;
      }
      let bound = F.absUpper(y);
      for (let i = 1;i < degree && bound > 0n; i += 1)
        bound = bound * M >> BigInt(F.P);
      if (bound >= F.one)
        throw new NeedPrecision;
      out.push(false);
    }
    return out;
  }
  express(ctx, x, level) {
    if (level === 0)
      return this.atoms.rat(ctx.rational(x));
    const memoKey = `${x.id}@${level}`;
    if (ctx.memo.has(memoKey))
      return ctx.memo.get(memoKey);
    const { p, sigma } = ctx.chain[level - 1];
    const s = [x];
    let h = sigma;
    for (let k = 1;k < p; k += 1) {
      s.push(ctx.act(h, x));
      h = ctx.mul[sigma][h];
    }
    let out;
    if (ctx.isZero(ctx.sub(s[1], x)))
      out = this.express(ctx, x, level - 1);
    else {
      const r0 = s.reduce((a, b) => ctx.add(a, b));
      out = this.express(ctx, r0, level - 1);
      if (p === 2) {
        const r1 = ctx.sub(s[0], s[1]);
        const R = this.express(ctx, ctx.mulN(r1, r1), level - 1);
        out = out.add(this.radical(2, R, ctx.approx(r1)));
      } else {
        const reduceTop = (c) => c.slice(0, p - 1).map((v) => c[p - 1] ? v ? ctx.sub(v, c[p - 1]) : ctx.sub(ctx.int(0), c[p - 1]) : v ?? ctx.int(0));
        const mulW = (A, B) => {
          const c = Array(p).fill(null);
          for (let i = 0;i < p - 1; i += 1)
            for (let j = 0;j < p - 1; j += 1) {
              const t = ctx.mulN(A[i], B[j]);
              const k = (i + j) % p;
              c[k] = c[k] ? ctx.add(c[k], t) : t;
            }
          return reduceTop(c);
        };
        const r1 = reduceTop(s);
        let R1 = null;
        let base = r1;
        for (let e = p;e > 0; e >>= 1) {
          if (e & 1)
            R1 = R1 ? mulW(R1, base) : base;
          if (e > 1)
            base = mulW(base, base);
        }
        const live = this.liveResolvents(ctx, s, p, ctx.chain.slice(0, level - 1).reduce((a, c) => a * c.p, 1));
        const rationalPowers = this.rationalPowers;
        if (live.some(Boolean)) {
          const coeffs = R1.map((c) => ctx.isZero(c) ? new RPoly(this.atoms) : this.express(ctx, c, level - 1));
          const w = this.unity(p);
          const wPow = [this.atoms.rat(ONE2)];
          for (let k = 1;k < p; k += 1)
            wPow.push(wPow[k - 1].mul(w));
          const sValues = s.map((v) => ctx.approx(v));
          for (let j = 1;j < p; j += 1) {
            if (!live[j])
              continue;
            const known = rationalPowers[j];
            let Rj = new RPoly(this.atoms);
            if (known)
              Rj = this.atoms.rat(known);
            else
              coeffs.forEach((c, l) => {
                if (!c.isZero)
                  Rj = Rj.add(c.mul(wPow[j * l % p]));
              });
            let re = 0;
            let im = 0;
            sValues.forEach(([a, b], k) => {
              const t = TWO_PI * (j * k % p) / p;
              re += a * Math.cos(t) - b * Math.sin(t);
              im += a * Math.sin(t) + b * Math.cos(t);
            });
            out = out.add(this.radical(p, Rj, [re, im]));
          }
        }
      }
      out = out.scale([1n, BigInt(p)]);
    }
    ctx.memo.set(memoKey, out);
    return out;
  }
}
var primeFactorsSmall = (n) => {
  const out = [];
  for (let p = 2;p * p <= n; p += 1)
    while (n % p === 0) {
      out.push(p);
      n /= p;
    }
  if (n > 1)
    out.push(n);
  return out;
};
function cyclotomicContext(p) {
  const size = p - 1;
  const mul = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => (i + 1) * (j + 1) % p - 1));
  let g = 2;
  const orderOf = (a) => {
    let k = 1;
    let x = a;
    while (x !== 1) {
      x = x * a % p;
      k += 1;
    }
    return k;
  };
  while (orderOf(g) !== size)
    g += 1;
  const primes = primeFactorsSmall(size).sort((a, b) => b - a);
  const chain = [];
  let index = 1;
  for (const q of primes) {
    let sigma = 1;
    for (let k = 0;k < index; k += 1)
      sigma = sigma * g % p;
    chain.push({ p: q, sigma: sigma - 1 });
    index *= q;
  }
  const generators = [{
    den: 1n,
    values: (F) => {
      const one = F.rational(ONE2);
      return Array.from({ length: size }, (_, i) => {
        const t = TWO_PI * (i + 1) / p;
        return F.rootNear(one, p, [Math.cos(t), Math.sin(t)]);
      });
    }
  }];
  return new Context({ size, mul, generators, chain, label: `Q(ζ${sub(p)})` });
}
function primeChain(size, mul) {
  const inv = Array(size);
  for (let g = 0;g < size; g += 1)
    for (let h = 0;h < size; h += 1)
      if (mul[g][h] === 0)
        inv[g] = h;
  const closure = (gens, start = [0]) => {
    const seen = new Set(start);
    const queue = [...seen];
    const all = [...gens];
    for (let i = 0;i < queue.length; i += 1)
      for (const g of all) {
        const y = mul[g][queue[i]];
        if (!seen.has(y)) {
          seen.add(y);
          queue.push(y);
        }
      }
    return seen;
  };
  const derived = (H) => {
    const els = [...H];
    const comms = new Set;
    for (const a of els)
      for (const b of els)
        comms.add(mul[mul[a][b]][mul[inv[a]][inv[b]]]);
    return closure([...comms]);
  };
  const steps = [];
  let H = new Set(Array.from({ length: size }, (_, i) => i));
  while (H.size > 1) {
    const D = derived(H);
    if (D.size === H.size)
      return null;
    const up = [];
    let cur = D;
    while (cur.size < H.size) {
      const g = [...H].find((x) => !cur.has(x));
      let m = 1;
      let x = g;
      while (!cur.has(x)) {
        x = mul[g][x];
        m += 1;
      }
      const q = primeFactorsSmall(m)[0];
      let sigma = 0;
      for (let k = 0;k < m / q; k += 1)
        sigma = mul[g][sigma];
      const next = closure([...cur, sigma], [...cur]);
      up.push({ p: q, sigma });
      cur = next;
    }
    steps.push(...up.reverse());
    H = D;
  }
  return steps;
}
function polynomialContext(action) {
  const els = action.group.elements;
  const n = action.degree;
  const keyP = (g) => g.join(",");
  const idKey = keyP(Array.from({ length: n }, (_, i) => i));
  const order = [els.findIndex((g) => keyP(g) === idKey), ...els.keys()].filter((i, j, arr) => j === 0 || i !== arr[0]);
  const perms = order.map((i) => els[i]);
  const index = new Map(perms.map((g, i) => [keyP(g), i]));
  const size = perms.length;
  const mul = perms.map((g) => perms.map((h) => index.get(keyP(h.map((x) => g[x])))));
  const chain = primeChain(size, mul);
  const lead = absB(action.polynomial[n]);
  const f = action.polynomial;
  const rootBoxes = (F) => action.roots.map((x) => {
    if (x.rational)
      return F.rational(x.rational);
    if (!x.im) {
      x.refine(F.P + 8);
      const re = F.interval(x.lo, x.hi);
      return [re[0], re[1], 0n, 0n];
    }
    x.refine(64);
    const coarse = [...F.interval(x.re[0], x.re[1]), ...F.interval(x.im[0], x.im[1])];
    const BP = BigInt(F.P);
    let zr = coarse[0] + coarse[1] >> 1n;
    let zi = coarse[2] + coarse[3] >> 1n;
    const steps = Math.ceil(Math.log2(F.P / 40)) + 3;
    for (let t = 0;t < steps; t += 1) {
      let [fr, fi, dr, di] = [0n, 0n, 0n, 0n];
      for (let i = n;i >= 0; i -= 1) {
        [dr, di] = [(dr * zr - di * zi >> BP) + fr, (dr * zi + di * zr >> BP) + fi];
        [fr, fi] = [(fr * zr - fi * zi >> BP) + f[i] * F.one, fr * zi + fi * zr >> BP];
      }
      const den = dr * dr + di * di >> BP;
      if (den === 0n)
        throw new NeedPrecision;
      zr -= (fr * dr + fi * di) / den;
      zi -= (fi * dr - fr * di) / den;
    }
    const z = [zr, zr, zi, zi];
    let fb = F.rational(Z2);
    let db = F.rational(Z2);
    for (let i = n;i >= 0; i -= 1) {
      db = F.add(F.mul(db, z), fb);
      fb = F.add(F.mul(fb, z), F.rational([f[i], 1n]));
    }
    const low = F.absLower(db);
    if (low === 0n)
      throw new NeedPrecision;
    const rad = BigInt(n) * F.absUpper(fb) * F.one / low + 2n;
    const box = [zr - rad, zr + rad, zi - rad, zi + rad];
    if (box[0] < coarse[0] || box[1] > coarse[1] || box[2] < coarse[2] || box[3] > coarse[3])
      throw new NeedPrecision;
    return box;
  });
  let cache = { P: 0, boxes: null };
  const generators = Array.from({ length: n }, (_, k) => ({
    den: lead,
    values: (F) => {
      if (cache.P !== F.P)
        cache = { P: F.P, boxes: rootBoxes(F) };
      return perms.map((g) => cache.boxes[g[k]]);
    }
  }));
  return { ctx: chain ? new Context({ size, mul, generators, chain, label: "splitting field" }) : null, perms, rootBoxes };
}
var decimal = (x, digits) => {
  const [v, P] = x;
  const neg = v < 0n;
  const a = neg ? -v : v;
  const scaled = a * 10n ** BigInt(digits) >> BigInt(P);
  const s = scaled.toString().padStart(digits + 1, "0");
  return `${neg ? "−" : ""}${s.slice(0, -digits)}.${s.slice(-digits)}`;
};

class RadicalExpression {
  #atoms;
  #expr;
  #target;
  constructor(atoms, expr, target) {
    this.#atoms = atoms;
    this.#expr = expr;
    this.#target = target;
    Object.freeze(this);
  }
  #needed() {
    const need = new Set;
    const visit = (p) => {
      for (const id of p.atoms())
        if (!need.has(id)) {
          need.add(id);
          const a = this.#atoms.list[id];
          visit(a.kind === "unity" ? a.expr : a.radicand);
        }
    };
    visit(this.#expr);
    return [...need].sort((a, b) => a - b).map((id) => this.#atoms.list[id]);
  }
  get rational() {
    const q = this.#expr.constant;
    return q ? new Rational(q[0], q[1]) : null;
  }
  get definitions() {
    return this.#needed().filter((a) => !a.simple).map((a) => ({
      name: a.name,
      kind: a.kind === "root" ? "root" : "name",
      index: a.kind === "root" ? a.n : null,
      of: formatRPoly(a.kind === "root" ? a.radicand : a.expr, this.#atoms),
      value: { re: a.near[0], im: a.near[1] },
      text: a.kind === "root" ? `${a.name} = ${radicalSign(a.n)}(${formatRPoly(a.radicand, this.#atoms)})` : `${a.name} = ${formatRPoly(a.expr, this.#atoms)}`
    }));
  }
  get text() {
    return formatRPoly(this.#expr, this.#atoms);
  }
  inline({ maxLength = 600, tex = false } = {}) {
    try {
      return formatRPoly(this.#expr, this.#atoms, { inline: true, tex, budget: { left: maxLength } });
    } catch (e) {
      if (e instanceof RangeError)
        return null;
      throw e;
    }
  }
  toTeX(options = {}) {
    return this.inline({ ...options, tex: true });
  }
  get indices() {
    return [...new Set(this.#needed().filter((a) => a.kind === "root").map((a) => a.n))].sort((a, b) => a - b);
  }
  get usesOnlySquareRoots() {
    return this.indices.every((n) => n === 2);
  }
  get size() {
    return this.#needed().filter((a) => a.kind === "root").length;
  }
  #evaluate(F) {
    const val = new Map;
    const evalPoly = (p) => {
      let acc = F.rational(Z2);
      for (const { c, m } of p.t.values()) {
        let t = F.rational(c);
        for (const [id, e] of m)
          t = F.mul(t, F.pow(val.get(id), e));
        acc = F.add(acc, t);
      }
      return acc;
    };
    for (const a of this.#needed())
      val.set(a.id, a.kind === "unity" ? evalPoly(a.expr) : F.rootNear(evalPoly(a.radicand), a.n, a.near));
    return evalPoly(this.#expr);
  }
  evaluate(digits = 30) {
    for (let P = Math.max(128, Math.ceil(digits * 3.33) + 64);P <= 1 << 15; P *= 2) {
      try {
        const F = boxes(P);
        const b = this.#evaluate(F);
        if (F.width(b) > F.one >> BigInt(Math.ceil(digits * 3.33) + 4))
          continue;
        return { re: decimal([b[0] + b[1] >> 1n, P], digits), im: decimal([b[2] + b[3] >> 1n, P], digits), real: b[2] <= 0n && b[3] >= 0n };
      } catch (e) {
        if (!(e instanceof NeedPrecision))
          throw e;
      }
    }
    throw new Error("radicals: could not evaluate the expression to that many digits");
  }
  approx() {
    const v = this.evaluate(20);
    const re = Number(v.re.replace("−", "-"));
    const im = Number(v.im.replace("−", "-"));
    return Math.abs(im) < 0.000000000000001 ? re : { re, im };
  }
  check(digits = 40) {
    if (!this.#target)
      return { agrees: null, digits: 0 };
    for (let P = Math.ceil(digits * 3.33) + 64;P <= 1 << 15; P *= 2) {
      try {
        const F = boxes(P);
        const mine = this.#evaluate(F);
        const { box, others } = this.#target(F);
        if (F.width(mine) > F.one >> BigInt(Math.ceil(digits * 3.33)))
          continue;
        if (others.some((o) => F.overlap(mine, o)))
          continue;
        return { agrees: F.overlap(mine, box), digits };
      } catch (e) {
        if (!(e instanceof NeedPrecision))
          throw e;
      }
    }
    return { agrees: null, digits: 0 };
  }
  toString() {
    const inline = this.inline({ maxLength: 160 });
    if (inline)
      return inline;
    return [...this.definitions.map((d) => d.text), `value = ${this.text}`].join("; ");
  }
}
function withPrecision(run) {
  for (let P = 192;P <= 1 << 15; P *= 2) {
    try {
      return run(P);
    } catch (e) {
      if (!(e instanceof NeedPrecision))
        throw e;
    }
  }
  throw new Error("radicals: the precision limit was reached");
}
function readPolynomial(input) {
  if (typeof input === "string") {
    const letters = [...new Set(input.match(/[A-Za-z_Ͱ-Ͽ]\w*/g) ?? [])];
    if (letters.length !== 1)
      throw new RangeError('give a polynomial in one variable, such as "x^3 - 2"');
    const R = ring2([letters[0]]);
    return R.poly(input).coefficients(letters[0]).map((c) => c.toConstant());
  }
  if (Array.isArray(input))
    return input;
  if (input && typeof input.toUnivariate === "function")
    return input.toUnivariate();
  throw new TypeError("a polynomial is text in one variable or a list of coefficients, constant first");
}
function readQ(c) {
  if (Array.isArray(c))
    return normQ(BigInt(c[0]), BigInt(c[1]));
  if (typeof c === "bigint")
    return [c, 1n];
  if (typeof c === "number") {
    if (!Number.isInteger(c))
      throw new TypeError(`${c} is not a whole number; give fractions as Rationals or text such as "3/4"`);
    return [BigInt(c), 1n];
  }
  if (typeof c === "string") {
    const [n, d] = c.replace("−", "-").split("/");
    return normQ(BigInt(n.trim()), BigInt((d ?? "1").trim()));
  }
  if (c && typeof c.numerator === "bigint")
    return [c.numerator, c.denominator];
  throw new TypeError(`not a rational number: ${c}`);
}
function toIntegers(coeffs) {
  const pairs = coeffs.map(readQ);
  let L = 1n;
  for (const [, d] of pairs)
    L = lcmB(L, d);
  let ints = pairs.map(([n, d]) => n * (L / d));
  while (ints.length && ints[ints.length - 1] === 0n)
    ints.pop();
  if (ints.length < 2)
    throw new RangeError("the polynomial needs degree at least 1");
  let g = 0n;
  for (const c of ints)
    g = gcdB2(g, c);
  ints = ints.map((c) => c / g);
  if (ints[ints.length - 1] < 0n)
    ints = ints.map((c) => -c);
  return ints;
}
var fmtPoly = (ints, v = "x") => {
  const parts = [];
  for (let i = ints.length - 1;i >= 0; i -= 1) {
    const c = ints[i];
    if (c === 0n)
      continue;
    const a = absB(c);
    const body = i === 0 ? `${a}` : `${a === 1n ? "" : a}${v}${i > 1 ? sup3(i) : ""}`;
    parts.push((parts.length ? c < 0n ? " − " : " + " : c < 0n ? "−" : "") + body);
  }
  return parts.join("");
};
function solveByRadicals(input, { expressions = true } = {}) {
  const f = toIntegers(readPolynomial(input));
  const { factors } = factor3(f);
  const atoms = new Atoms;
  const out = [];
  for (const { factor: g, multiplicity } of factors) {
    const degree = g.length - 1;
    const text = fmtPoly(g);
    if (degree === 1) {
      const q = normQ(-g[0], g[1]);
      out.push({ polynomial: g, text, degree, multiplicity, group: "1", order: 1, solvable: true, chain: [], roots: [{ value: new Rational(q[0], q[1]), expression: new RadicalExpression(atoms, atoms.rat(q), null) }] });
      continue;
    }
    if (degree > 7)
      throw new RangeError(`${text} is irreducible of degree ${degree}; Galois groups are computed up to degree 7`);
    const action = galoisAction2(g);
    const { ctx, rootBoxes } = polynomialContext(action);
    const entry = { polynomial: g, text, degree, multiplicity, group: action.name, order: action.order, solvable: Boolean(ctx), chain: ctx ? ctx.chain.map((s) => s.p) : null, roots: null };
    if (ctx && expressions) {
      entry.roots = withPrecision((P) => {
        ctx.setPrecision(P);
        const solver = new Solver(atoms);
        solver.P = P;
        const mark = atoms.mark();
        try {
          return action.roots.map((value, k) => {
            const expr = solver.express(ctx, ctx.gen(k), ctx.chain.length);
            const target = (F) => {
              const all = rootBoxes(F);
              return { box: all[k], others: all.filter((_, i) => i !== k) };
            };
            return { value, expression: new RadicalExpression(atoms, expr, target) };
          });
        } catch (e) {
          if (e instanceof NeedPrecision) {
            atoms.rewind(mark);
            ctx.memo.clear();
          }
          throw e;
        }
      });
    }
    out.push(entry);
  }
  const solvable = out.every((e) => e.solvable);
  const bad = out.find((e) => !e.solvable);
  const reason = solvable ? out.length === 1 ? `the Galois group ${out[0].group} of order ${out[0].order} is solvable${out[0].chain.length ? `: it comes apart in steps of index ${out[0].chain.join(", ")}` : ""}` : "every irreducible factor has a solvable Galois group" : `the Galois group ${bad.group} of ${bad.text}, of order ${bad.order}, is not solvable: its chain of commutator subgroups stops before reaching the identity, so no tower of radicals reaches the roots`;
  return { polynomial: f, text: fmtPoly(f), degree: f.length - 1, solvable, reason, factors: out };
}
function rootOfUnityByRadicals(n) {
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError("n is a positive whole number");
  const atoms = new Atoms;
  const expr = withPrecision((P) => {
    atoms.reset();
    const solver = new Solver(atoms);
    solver.P = P;
    let out = atoms.rat(ONE2);
    for (const p of new Set(primeFactorsSmall(n))) {
      let pe = 1;
      while (n % (pe * p) === 0)
        pe *= p;
      const m = n / pe;
      let c = 1;
      while (c * m % pe !== 1 % pe)
        c += 1;
      let z = solver.unity(p);
      for (let q = p * p;q <= pe; q *= p)
        z = solver.radical(p, z, [Math.cos(TWO_PI / q), Math.sin(TWO_PI / q)]);
      out = out.mul(z.pow(c));
    }
    return out;
  });
  const target = (F) => {
    const one = F.rational(ONE2);
    const all = Array.from({ length: n }, (_, k) => F.rootNear(one, n, [Math.cos(TWO_PI * k / n), Math.sin(TWO_PI * k / n)]));
    return { box: all[1 % n], others: all.filter((_, k) => k !== 1 % n) };
  };
  return new RadicalExpression(atoms, expr, target);
}
function cosByRadicals(p, atoms, solver) {
  const ctx = cyclotomicContext(p);
  ctx.setPrecision(solver.P);
  const z = ctx.gen(0);
  const sum = ctx.add(z, ctx.act(p - 2, z));
  return solver.express(ctx, sum, ctx.chain.length).scale([1n, 2n]);
}
var totient = (n) => {
  let out = n;
  for (const p of new Set(primeFactorsSmall(n)))
    out = out / p * (p - 1);
  return out;
};
var isPowerOfTwo = (n) => n >= 1 && (n & n - 1) === 0;
function regularPolygon(n) {
  if (!Number.isInteger(n) || n < 3)
    throw new RangeError("a polygon has at least 3 sides");
  const phi = totient(n);
  const constructible = isPowerOfTwo(phi);
  const odd = [...new Set(primeFactorsSmall(n))].filter((p) => p !== 2);
  let twos = 0;
  for (let m = n;m % 2 === 0; m /= 2)
    twos += 1;
  const reason = constructible ? `φ(${n}) = ${phi} is a power of 2${!odd.length ? "" : !twos && odd.length === 1 ? `, ${n} being a Fermat prime` : `: ${n} = ${twos ? `2${twos > 1 ? sup3(twos) : ""}·` : ""}${odd.join("·")} with ${odd.length > 1 ? "distinct Fermat primes" : "a Fermat prime"}`}, so cos(2π/${n}) is reached by square roots alone` : `φ(${n}) = ${phi} is not a power of 2, so cos(2π/${n}) has degree ${phi / 2} over Q and lies in no tower of square roots`;
  const oddPart = n >> twos;
  let cos = null;
  if (constructible || odd.length === 1 && oddPart === odd[0] && twos <= 1) {
    const atoms = new Atoms;
    const expr = withPrecision((P) => {
      atoms.reset();
      const solver = new Solver(atoms);
      solver.P = P;
      let c = atoms.rat(ONE2);
      let s = new RPoly(atoms);
      for (const p of odd) {
        const rest = oddPart / p;
        let a = 1;
        while (a * rest % p !== 1 % p)
          a += 1;
        const cp = cosByRadicals(p, atoms, solver);
        const sp = solver.radical(2, atoms.rat(ONE2).add(cp.mul(cp).neg()), [Math.sin(TWO_PI / p), 0]);
        for (let i = 0;i < a; i += 1)
          [c, s] = [c.mul(cp).add(s.mul(sp).neg()), s.mul(cp).add(c.mul(sp))];
      }
      let theta = TWO_PI / oddPart;
      for (let i = 0;i < twos; i += 1) {
        theta /= 2;
        c = solver.radical(2, c.add(atoms.rat(ONE2)).scale([1n, 2n]), [Math.cos(theta), 0]);
      }
      return c;
    });
    const target = (F) => {
      const one = F.rational(ONE2);
      const z = F.rootNear(one, n, [Math.cos(TWO_PI / n), Math.sin(TWO_PI / n)]);
      const zz = F.rootNear(one, n, [Math.cos(2 * TWO_PI / n), Math.sin(2 * TWO_PI / n)]);
      return { box: [z[0], z[1], 0n, 0n], others: n > 3 ? [[zz[0], zz[1], 0n, 0n]] : [] };
    };
    cos = new RadicalExpression(atoms, expr, target);
  }
  return { n, constructible, totient: phi, reason, cos };
}
function constructible(input) {
  const f = toIntegers(readPolynomial(input));
  const { factors } = factor3(f);
  const out = [];
  for (const { factor: g } of factors) {
    const degree = g.length - 1;
    const text = fmtPoly(g);
    if (!isPowerOfTwo(degree)) {
      out.push({ text, degree, group: null, order: null, constructible: false, reason: `its roots have degree ${degree} over Q, which is not a power of 2`, roots: null });
      continue;
    }
    if (degree > 7) {
      const match = cosineMinimalMatch(toIntegers(g));
      if (match) {
        const what = `${match.scale === 2 ? "2" : ""}cos(2π/${match.n})`;
        out.push({ text, degree, group: `abelian of order ${degree}`, order: degree, constructible: true, reason: `it is the minimal polynomial of ${what}; Q(cos(2π/${match.n})) is abelian of degree φ(${match.n})/2 = ${degree}, a power of 2 (Gauss–Wantzel)`, roots: null, cosine: match });
        continue;
      }
      out.push({ text, degree, group: null, order: null, constructible: null, reason: `degree ${degree} is a power of 2, but Galois groups are computed only up to degree 7, so this is left undecided`, roots: null });
      continue;
    }
    const solved = solveByRadicals(g).factors[0];
    const ok = isPowerOfTwo(solved.order);
    out.push({
      text,
      degree,
      group: solved.group,
      order: solved.order,
      constructible: ok,
      reason: ok ? `its splitting field has degree ${solved.order}, a power of 2` : `its roots have degree ${degree}, a power of 2, but the splitting field has degree ${solved.order} (group ${solved.group}), which is not`,
      roots: ok ? solved.roots : null
    });
  }
  const all = out.every((e) => e.constructible === true);
  const none = out.every((e) => e.constructible === false);
  return {
    polynomial: f,
    text: fmtPoly(f),
    constructible: all ? true : out.some((e) => e.constructible === null) ? null : out.some((e) => e.constructible) ? "some" : false,
    reason: out.length === 1 ? `${out[0].text}: ${out[0].reason}` : all ? "every root is constructible" : none ? "no root is constructible" : "some roots are constructible and some are not",
    factors: out
  };
}
function cosineMinimalMatch(g) {
  const d = g.length - 1;
  const same = (a, b) => a.length === b.length && a.every((c, i) => c === b[i]);
  for (let n = 3;n <= 8 * d * d + 8; n += 1) {
    if (totient(n) !== 2 * d)
      continue;
    const m = toIntegers(cosMinimal2(n).map((c) => BigInt(String(c))));
    if (same(m, g))
      return { n, scale: 1 };
    const half = toIntegers(m.map((c, k) => [c, 1n << BigInt(k)]));
    if (same(half, g))
      return { n, scale: 2 };
  }
  return null;
}
var constructiblePolygon = (n) => regularPolygon(n);
var classicalProblems = Object.freeze({
  doublingTheCube() {
    const c = constructible("x^3 - 2");
    return { problem: "construct the side of a cube of twice the volume: a root of x³ − 2", possible: false, polynomial: "x³ − 2", reason: c.factors[0].reason };
  },
  trisecting(cosine = "1/2") {
    const q = readQ(cosine);
    if (absB(q[0]) > q[1])
      throw new RangeError("a cosine lies between −1 and 1");
    const c = constructible([[-q[0], q[1]], -3n, 0n, 4n]);
    const cubic = c.factors.find((e) => e.degree === 3);
    return {
      problem: `trisect the angle whose cosine is ${q[0] < 0n ? "−" : ""}${fmtQ2(q)}: construct a root of ${c.text}`,
      possible: !cubic,
      polynomial: c.text,
      reason: cubic ? `${cubic.text} is irreducible, so cos(θ/3) has degree 3 over Q, which is not a power of 2` : `${c.text} factors over Q into pieces of degree ${c.factors.map((e) => e.degree).join(" and ")}, so cos(θ/3) needs square roots at most`,
      roots: cubic ? null : c.factors.flatMap((e) => e.roots ?? [])
    };
  },
  squaringTheCircle() {
    return { problem: "construct a square with the area of a given circle: the length √π", possible: false, polynomial: null, reason: "every constructible number is algebraic, a root of a polynomial with rational coefficients, and π is not (Lindemann, 1882); this is a theorem quoted, not something computed here" };
  }
});

// ../shelf/structures/src/characters.js
var CLASS_LIMIT = 400;
var SUB2 = "₀₁₂₃₄₅₆₇₈₉";
var SUP4 = "⁰¹²³⁴⁵⁶⁷⁸⁹";
var sub2 = (n) => String(n).replace(/\d/g, (d) => SUB2[d]);
var sup4 = (n) => String(n).replace(/\d/g, (d) => SUP4[d]);
var bgcd = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var lcm = (a, b) => a / gcd2(a, b) * b;
var mod2 = (a, n) => (a % n + n) % n;
var FIELDS = new Map;
function cycField(n) {
  let F = FIELDS.get(n);
  if (F)
    return F;
  const phi = cyclotomic2(n).map(BigInt);
  const d = phi.length - 1;
  const pow = [Array.from({ length: d }, (_, i) => i === 0 ? 1n : 0n)];
  for (let k = 1;k < n; k += 1) {
    const prev = pow[k - 1];
    const top = prev[d - 1];
    const next = Array(d).fill(0n);
    for (let i = 1;i < d; i += 1)
      next[i] = prev[i - 1];
    if (top !== 0n)
      for (let i = 0;i < d; i += 1)
        next[i] -= top * phi[i];
    pow.push(next);
  }
  const units = [];
  for (let k = 1;k <= n; k += 1)
    if (gcd2(k, n) === 1)
      units.push(k % n);
  F = { n, degree: d, pow, units };
  FIELDS.set(n, F);
  return F;
}

class Cyclotomic {
  constructor(n, c, den = 1n) {
    const F = cycField(n);
    let g = den;
    for (const v of c)
      if (v !== 0n)
        g = bgcd(g, v);
    if (g > 1n) {
      c = c.map((v) => v / g);
      den /= g;
    }
    this.n = n;
    this.c = c;
    this.den = den;
    this.F = F;
    Object.freeze(this);
  }
  static int(k, n = 1) {
    const F = cycField(n);
    const c = Array(F.degree).fill(0n);
    c[0] = BigInt(k);
    return new Cyclotomic(n, c);
  }
  static root(n, k = 1) {
    return new Cyclotomic(n, [...cycField(n).pow[mod2(k, n)]]);
  }
  static fromPowers(n, m) {
    const F = cycField(n);
    const c = Array(F.degree).fill(0n);
    m.forEach((mk, k) => {
      if (mk) {
        const b = BigInt(mk);
        const p = F.pow[k % n];
        for (let i = 0;i < F.degree; i += 1)
          c[i] += b * p[i];
      }
    });
    return new Cyclotomic(n, c);
  }
  static of(x, n = 1) {
    return x instanceof Cyclotomic ? x : Cyclotomic.int(x, n);
  }
  lift(m) {
    if (m === this.n)
      return this;
    if (m % this.n)
      throw new RangeError(`Q(ζ${sub2(this.n)}) is not inside Q(ζ${sub2(m)})`);
    const F = cycField(m);
    const step = m / this.n;
    const c = Array(F.degree).fill(0n);
    this.c.forEach((v, k) => {
      if (v !== 0n) {
        const p = F.pow[k * step % m];
        for (let i = 0;i < F.degree; i += 1)
          c[i] += v * p[i];
      }
    });
    return new Cyclotomic(m, c, this.den);
  }
  #with(o) {
    const b = Cyclotomic.of(o, this.n);
    if (b.n === this.n)
      return [this, b];
    const m = lcm(this.n, b.n);
    return [this.lift(m), b.lift(m)];
  }
  add(o) {
    const [a, b] = this.#with(o);
    return new Cyclotomic(a.n, a.c.map((v, i) => v * b.den + b.c[i] * a.den), a.den * b.den);
  }
  neg() {
    return new Cyclotomic(this.n, this.c.map((v) => -v), this.den);
  }
  sub(o) {
    return this.add(Cyclotomic.of(o, this.n).neg());
  }
  mul(o) {
    const [a, b] = this.#with(o);
    const F = a.F;
    const c = Array(F.degree).fill(0n);
    for (let i = 0;i < F.degree; i += 1) {
      if (a.c[i] === 0n)
        continue;
      for (let j = 0;j < F.degree; j += 1) {
        if (b.c[j] === 0n)
          continue;
        const t = a.c[i] * b.c[j];
        const p = F.pow[(i + j) % F.n];
        for (let k = 0;k < F.degree; k += 1)
          c[k] += t * p[k];
      }
    }
    return new Cyclotomic(a.n, c, a.den * b.den);
  }
  over(p, q = 1) {
    let num = BigInt(q);
    let den = BigInt(p);
    if (den === 0n)
      throw new RangeError("division by zero");
    if (den < 0n) {
      den = -den;
      num = -num;
    }
    return new Cyclotomic(this.n, this.c.map((v) => v * num), this.den * den);
  }
  galois(k) {
    const F = this.F;
    const c = Array(F.degree).fill(0n);
    this.c.forEach((v, i) => {
      if (v !== 0n) {
        const p = F.pow[mod2(i * k, F.n)];
        for (let j = 0;j < F.degree; j += 1)
          c[j] += v * p[j];
      }
    });
    return new Cyclotomic(this.n, c, this.den);
  }
  conj() {
    return this.galois(-1);
  }
  equals(o) {
    const [a, b] = this.#with(o);
    return a.den === b.den && a.c.every((v, i) => v === b.c[i]);
  }
  get isZero() {
    return this.c.every((v) => v === 0n);
  }
  get isRational() {
    return this.c.every((v, i) => i === 0 || v === 0n);
  }
  get isInteger() {
    return this.isRational && this.den === 1n;
  }
  get isReal() {
    return this.equals(this.conj());
  }
  toInteger() {
    return this.isInteger ? Number(this.c[0]) : null;
  }
  toFraction() {
    return this.isRational ? [this.c[0], this.den] : null;
  }
  approx() {
    let re = 0;
    let im = 0;
    const d = Number(this.den);
    this.c.forEach((v, k) => {
      if (v !== 0n) {
        const t = 2 * Math.PI * k / this.n;
        re += Number(v) * Math.cos(t);
        im += Number(v) * Math.sin(t);
      }
    });
    return { re: re / d, im: im / d };
  }
  conjugates() {
    const out = [];
    for (const k of this.F.units) {
      const y = this.galois(k);
      if (!out.some((z) => z.equals(y)))
        out.push(y);
    }
    return out;
  }
  get conductor() {
    const n = this.n;
    for (let m = 1;m <= n; m += 1) {
      if (n % m)
        continue;
      if (this.F.units.every((k) => k % m !== 1 % m || this.galois(k).equals(this)))
        return m;
    }
    return n;
  }
  #reduced() {
    const m = this.conductor;
    if (m === this.n)
      return { m, c: this.c, den: this.den };
    const big = this.F;
    const small = cycField(m);
    const step = this.n / m;
    const rows = Array.from({ length: big.degree }, (_, i) => [...Array.from({ length: small.degree }, (_, j) => big.pow[j * step % this.n][i]), this.c[i]]);
    const piv = [];
    let r = 0;
    for (let col = 0;col < small.degree; col += 1) {
      const p = rows.findIndex((row, i) => i >= r && row[col] !== 0n);
      if (p < 0)
        throw new Error("internal: conductor basis is dependent");
      [rows[r], rows[p]] = [rows[p], rows[r]];
      for (let i = 0;i < rows.length; i += 1) {
        if (i === r || rows[i][col] === 0n)
          continue;
        const a = rows[r][col];
        const b = rows[i][col];
        rows[i] = rows[i].map((v, k) => v * a - rows[r][k] * b);
        let g = 0n;
        for (const v of rows[i])
          g = bgcd(g, v);
        if (g > 1n)
          rows[i] = rows[i].map((v) => v / g);
      }
      piv.push(r);
      r += 1;
    }
    let den = this.den;
    const fr = piv.map((ri, j) => [rows[ri][small.degree], rows[ri][j]]);
    let L = 1n;
    for (const [, q] of fr) {
      const a = q < 0n ? -q : q;
      L = L / bgcd(L, a) * a;
    }
    const c = fr.map(([p, q]) => p * L / q);
    den *= L;
    const out = new Cyclotomic(m, c, den);
    return { m, c: out.c, den: out.den };
  }
  #text(tex) {
    const frac = this.toFraction();
    const minus = tex ? "-" : "−";
    const showInt = (v) => v < 0n ? `${minus}${-v}` : String(v);
    if (frac)
      return frac[1] === 1n ? showInt(frac[0]) : tex ? `${frac[0] < 0n ? "-" : ""}\\tfrac{${frac[0] < 0n ? -frac[0] : frac[0]}}{${frac[1]}}` : `${showInt(frac[0])}/${frac[1]}`;
    const conj = this.conjugates();
    if (conj.length === 2) {
      const t = this.add(conj[1]).toFraction();
      const nm = this.mul(conj[1]).toFraction();
      if (t && nm) {
        const q = t[1] * nm[1];
        const T = t[0] * q / t[1];
        const N = nm[0] * q / nm[1];
        let D = T * T - 4n * N * q;
        let s = 1n;
        const negative = D < 0n;
        if (negative)
          D = -D;
        for (let f = 2n;f * f <= D; f += 1n)
          while (D % (f * f) === 0n) {
            D /= f * f;
            s *= f;
          }
        const a = this.approx();
        const signPlus = negative ? a.im > 0 : a.re * 2 * Number(q) - Number(T) > 0;
        let den = 2n * q;
        let g = bgcd(bgcd(T, s), den);
        const T2 = T / g;
        const s2 = s / g;
        den /= g;
        const rootText = negative ? D === 1n ? "i" : tex ? `i\\sqrt{${D}}` : `i√${D}` : tex ? `\\sqrt{${D}}` : `√${D}`;
        const sTerm = `${s2 === 1n ? "" : s2}${rootText}`;
        let body;
        if (T2 === 0n)
          body = `${signPlus ? "" : minus}${sTerm}`;
        else
          body = `${showInt(T2)} ${signPlus ? "+" : minus} ${sTerm}`;
        if (den === 1n)
          return body;
        if (tex)
          return T2 === 0n ? `${signPlus ? "" : "-"}\\tfrac{${sTerm}}{${den}}` : `\\tfrac{${body}}{${den}}`;
        return T2 === 0n ? `${body}/${den}` : `(${body})/${den}`;
      }
    }
    const red = this.#reduced();
    const { m, den } = red;
    let c = red.c;
    if (m > 2 && factorInt(m).size === 1 && factorInt(m).get(m) === 1) {
      const alt = [0n, ...c.slice(1).map((v) => v - c[0]), -c[0]];
      if (alt.filter((v) => v !== 0n).length < c.filter((v) => v !== 0n).length)
        c = alt;
    } else if (den === 1n) {
      for (let k = 1;k < m; k += 1) {
        for (const sgn of [1n, -1n]) {
          if (cycField(m).pow[k].every((v, i) => v * sgn === c[i])) {
            c = Array(k + 1).fill(0n);
            c[k] = sgn;
          }
        }
        if (c.length === k + 1 && c[k] !== 0n && c.slice(0, k).every((v) => v === 0n))
          break;
      }
    }
    const z = tex ? `\\zeta_{${m}}` : `ζ${sub2(m)}`;
    let s = "";
    c.forEach((v, k) => {
      if (v === 0n)
        return;
      const a = v < 0n ? -v : v;
      const mon = k === 0 ? String(a) : `${a === 1n ? "" : a}${z}${k === 1 ? "" : tex ? `^{${k}}` : sup4(k)}`;
      s += s ? ` ${v < 0n ? minus : "+"} ${mon}` : `${v < 0n ? minus : ""}${mon}`;
    });
    if (den === 1n)
      return s;
    return tex ? `\\tfrac{${s}}{${den}}` : `(${s})/${den}`;
  }
  toString() {
    return this.#text(false);
  }
  toTeX() {
    return this.#text(true);
  }
}
function powMod(a, e, p) {
  let r = 1;
  a %= p;
  while (e > 0) {
    if (e & 1)
      r = r * a % p;
    a = a * a % p;
    e = Math.floor(e / 2);
  }
  return r;
}
var invMod = (a, p) => powMod(mod2(a, p), p - 2, p);
var isPrimeN = (n) => {
  if (n < 2)
    return false;
  for (let d = 2;d * d <= n; d += 1)
    if (n % d === 0)
      return false;
  return true;
};
function primitiveRootMod(p) {
  const qs = [...factorInt(p - 1).keys()];
  for (let g = 2;g < p; g += 1)
    if (qs.every((q) => powMod(g, (p - 1) / q, p) !== 1))
      return g;
  return 1;
}
function rref(rows, p) {
  const basis = [];
  const pivots = [];
  const width = rows.length ? rows[0].length : 0;
  const work = rows.map((r) => Float64Array.from(r));
  let r = 0;
  for (let col = 0;col < width && r < work.length; col += 1) {
    let piv = -1;
    for (let i = r;i < work.length; i += 1)
      if (work[i][col] !== 0) {
        piv = i;
        break;
      }
    if (piv < 0)
      continue;
    [work[r], work[piv]] = [work[piv], work[r]];
    const inv = invMod(work[r][col], p);
    const row = work[r];
    for (let k = col;k < width; k += 1)
      row[k] = row[k] * inv % p;
    for (let i = 0;i < work.length; i += 1) {
      if (i === r)
        continue;
      const f = work[i][col];
      if (f === 0)
        continue;
      const wi = work[i];
      for (let k = col;k < width; k += 1)
        if (row[k] !== 0)
          wi[k] = mod2(wi[k] - f * row[k], p);
    }
    pivots.push(col);
    r += 1;
  }
  for (let i = 0;i < r; i += 1)
    basis.push(work[i]);
  return { basis, pivots };
}
function nullSpaceMod(A, p) {
  const m = A.length;
  const { basis, pivots } = rref(A, p);
  const free = [];
  for (let c = 0;c < m; c += 1)
    if (!pivots.includes(c))
      free.push(c);
  return free.map((f) => {
    const v = new Float64Array(m);
    v[f] = 1;
    pivots.forEach((pc, i) => {
      v[pc] = mod2(-basis[i][f], p);
    });
    return v;
  });
}
function charPolyMod(Ain, p) {
  const m = Ain.length;
  const H = Ain.map((r) => Float64Array.from(r));
  for (let k = 1;k < m - 1; k += 1) {
    let piv = -1;
    for (let i = k;i < m; i += 1)
      if (H[i][k - 1] !== 0) {
        piv = i;
        break;
      }
    if (piv < 0)
      continue;
    if (piv !== k) {
      [H[k], H[piv]] = [H[piv], H[k]];
      for (let i = 0;i < m; i += 1)
        [H[i][k], H[i][piv]] = [H[i][piv], H[i][k]];
    }
    const inv = invMod(H[k][k - 1], p);
    for (let i = k + 1;i < m; i += 1) {
      const f = H[i][k - 1] * inv % p;
      if (f === 0)
        continue;
      for (let j = 0;j < m; j += 1)
        H[i][j] = mod2(H[i][j] - f * H[k][j], p);
      for (let j = 0;j < m; j += 1)
        H[j][k] = (H[j][k] + f * H[j][i]) % p;
    }
  }
  const polys = [[1]];
  for (let k = 1;k <= m; k += 1) {
    const prev = polys[k - 1];
    const cur = new Array(k + 1).fill(0);
    for (let i = 0;i < prev.length; i += 1) {
      cur[i + 1] = (cur[i + 1] + prev[i]) % p;
      cur[i] = mod2(cur[i] - H[k - 1][k - 1] * prev[i], p);
    }
    let prod = 1;
    for (let i = 1;i < k; i += 1) {
      prod = prod * H[k - i][k - i - 1] % p;
      if (prod === 0)
        break;
      const f = H[k - i - 1][k - 1] * prod % p;
      if (f === 0)
        continue;
      const q = polys[k - i - 1];
      for (let j = 0;j < q.length; j += 1)
        cur[j] = mod2(cur[j] - f * q[j], p);
    }
    polys.push(cur);
  }
  return polys[m];
}
function rootsMod(f, p) {
  const out = [];
  const d = f.length - 1;
  for (let x = 0;x < p && out.length < d; x += 1) {
    let v = 0;
    for (let i = d;i >= 0; i -= 1)
      v = (v * x + f[i]) % p;
    if (v === 0)
      out.push(x);
  }
  return out;
}

class ClassFunction {
  constructor(table, values, name = null) {
    if (values.length !== table.classes.length)
      throw new RangeError(`expected ${table.classes.length} values, one per class`);
    this.table = table;
    this.values = Object.freeze(values.map((v) => Cyclotomic.of(v)));
    this.name = name;
    Object.freeze(this);
  }
  get degree() {
    const v = this.values[0];
    return v.toInteger() ?? v;
  }
  value(x) {
    return this.values[this.table.classOf(x)];
  }
  #same(o) {
    if (!(o instanceof ClassFunction) || o.table !== this.table)
      throw new TypeError("expected a class function on the same table");
    return o;
  }
  add(o) {
    this.#same(o);
    return new ClassFunction(this.table, this.values.map((v, i) => v.add(o.values[i])));
  }
  sub(o) {
    this.#same(o);
    return new ClassFunction(this.table, this.values.map((v, i) => v.sub(o.values[i])));
  }
  mul(o) {
    this.#same(o);
    return new ClassFunction(this.table, this.values.map((v, i) => v.mul(o.values[i])));
  }
  tensor(o) {
    return this.mul(o);
  }
  scale(k) {
    return new ClassFunction(this.table, this.values.map((v) => v.mul(k)));
  }
  pow(k) {
    let r = this.table.trivial;
    for (let i = 0;i < k; i += 1)
      r = r.mul(this);
    return r;
  }
  conj() {
    return new ClassFunction(this.table, this.values.map((v) => v.conj()));
  }
  dual() {
    return this.conj();
  }
  equals(o) {
    this.#same(o);
    return this.values.every((v, i) => v.equals(o.values[i]));
  }
  inner(o) {
    this.#same(o);
    let s = Cyclotomic.int(0);
    this.table.classes.forEach((c, i) => {
      s = s.add(this.values[i].mul(o.values[i].conj()).mul(c.size));
    });
    const v = s.over(this.table.group.order);
    return v.toInteger() ?? v;
  }
  get norm() {
    return this.inner(this);
  }
  multiplicities() {
    return this.table.irreducibles.map((chi) => this.inner(chi));
  }
  get isCharacter() {
    return this.multiplicities().every((m) => Number.isInteger(m) && m >= 0) && !this.values.every((v) => v.isZero);
  }
  get isVirtualCharacter() {
    return this.multiplicities().every((m) => Number.isInteger(m));
  }
  get isIrreducible() {
    return this.norm === 1 && this.table.irreducibles.some((chi) => chi.equals(this));
  }
  get isLinear() {
    return this.degree === 1 && this.isIrreducible;
  }
  decompose() {
    const m = this.multiplicities();
    return this.table.irreducibles.map((character, i) => ({ character, multiplicity: m[i] })).filter((t) => t.multiplicity !== 0);
  }
  decomposition() {
    const parts = this.decompose().map(({ character, multiplicity }) => `${multiplicity === 1 ? "" : multiplicity === -1 ? "−" : String(multiplicity).replace("-", "−")}${character.name}`);
    return parts.length ? parts.join(" + ").replace(/\+ −/g, "− ") : "0";
  }
  adams(k) {
    const pm = this.table.powerMap(k);
    return new ClassFunction(this.table, pm.map((j) => this.values[j]));
  }
  symmetricSquare() {
    const a = this.adams(2);
    return new ClassFunction(this.table, this.values.map((v, i) => v.mul(v).add(a.values[i]).over(2)));
  }
  alternatingSquare() {
    const a = this.adams(2);
    return new ClassFunction(this.table, this.values.map((v, i) => v.mul(v).sub(a.values[i]).over(2)));
  }
  indicator() {
    return this.adams(2).inner(this.table.trivial);
  }
  get type() {
    const v = this.indicator();
    return v === 1 ? "real" : v === 0 ? "complex" : v === -1 ? "quaternionic" : null;
  }
  kernelClasses() {
    return this.values.map((v, i) => v.equals(this.values[0]) ? i : -1).filter((i) => i >= 0);
  }
  kernel() {
    return this.table.subgroupOfClasses(this.kernelClasses());
  }
  get isFaithful() {
    return this.kernelClasses().length === 1;
  }
  centreClasses() {
    const d2 = this.values[0].mul(this.values[0]);
    return this.values.map((v, i) => v.mul(v.conj()).equals(d2) ? i : -1).filter((i) => i >= 0);
  }
  restrict(H) {
    const T = H instanceof CharacterTable ? H : characterTable(H);
    return new ClassFunction(T, T.classes.map((c) => this.value(c.representative)));
  }
  induce(table) {
    const T = table instanceof CharacterTable ? table : characterTable(table);
    const H = this.table;
    const G = T.group;
    const sums = T.classes.map(() => Cyclotomic.int(0));
    H.classes.forEach((c, i) => {
      const k = T.classOf(c.representative);
      sums[k] = sums[k].add(this.values[i].over(H.group.order / c.size));
    });
    return new ClassFunction(T, sums.map((s, k) => s.mul(G.order / T.classes[k].size)));
  }
  toString() {
    return `${this.name ? `${this.name} = ` : ""}[${this.values.join(", ")}]`;
  }
}
var TABLES = new WeakMap;
function characterTable(G, options = {}) {
  if (!(G instanceof Group2))
    throw new TypeError("characterTable needs a finite group");
  let T = TABLES.get(G);
  if (!T) {
    T = new CharacterTable(G, options);
    TABLES.set(G, T);
  }
  return T;
}

class CharacterTable {
  #classOfIndex;
  #powerMaps = new Map;
  #irreducibles;
  constructor(G, { classLimit = CLASS_LIMIT } = {}) {
    this.group = G;
    const cl = G.conjugacyClasses();
    if (cl.length > classLimit)
      throw new RangeError(`${cl.length} conjugacy classes: character tables are limited to ${classLimit}`);
    const letters = new Map;
    this.classes = Object.freeze(cl.map((c) => {
      const k = letters.get(c.order) ?? 0;
      letters.set(c.order, k + 1);
      return Object.freeze({ name: `${c.order}${k < 26 ? String.fromCharCode(97 + k) : `_${k + 1}`}`, representative: c.representative, index: c.indices[0], size: c.size, order: c.order, centralizerOrder: G.order / c.size });
    }));
    this.#classOfIndex = new Int32Array(G.order);
    cl.forEach((c, i) => {
      for (const x of c.indices)
        this.#classOfIndex[x] = i;
    });
    this.exponent = cl.reduce((e, c) => lcm(e, c.order), 1);
    this.inverseClass = Object.freeze(this.classes.map((c) => this.#classOfIndex[G.invIndex(c.index)]));
    this.#compute();
    Object.freeze(this);
  }
  classOf(x) {
    const i = this.group.indexOf(x);
    if (i < 0)
      throw new RangeError("not an element of the group");
    return this.#classOfIndex[i];
  }
  powerMap(k) {
    const e = this.exponent;
    const kk = mod2(k, e);
    let pm = this.#powerMaps.get(kk);
    if (!pm) {
      pm = Object.freeze(this.classes.map((c) => this.#classOfIndex[this.group.powIndex(c.index, mod2(k, c.order))]));
      this.#powerMaps.set(kk, pm);
    }
    return pm;
  }
  #compute() {
    const G = this.group;
    const r = this.classes.length;
    const e = this.exponent;
    const cls = this.#classOfIndex;
    const sizes = this.classes.map((c) => c.size);
    let p = e + 1;
    while (p * p <= 4 * G.order || !isPrimeN(p))
      p += e;
    this.prime = p;
    const members = this.classes.map(() => []);
    for (let x = 0;x < G.order; x += 1)
      members[cls[x]].push(x);
    const classMatrix = (j) => {
      const M = Array.from({ length: r }, () => new Float64Array(r));
      for (let k = 0;k < r; k += 1) {
        const gk = this.classes[k].index;
        for (const y of members[j])
          M[cls[G.mulIndex(gk, G.invIndex(y))]][k] += 1;
      }
      for (const row of M)
        for (let k = 0;k < r; k += 1)
          row[k] %= p;
      return M;
    };
    let spaces = [rref(Array.from({ length: r }, (_, i) => {
      const v = new Float64Array(r);
      v[i] = 1;
      return v;
    }), p)];
    const order = [...Array(r).keys()].slice(1).sort((a, b) => sizes[a] - sizes[b]);
    this.matricesUsed = 0;
    for (const j of order) {
      if (spaces.every((S) => S.basis.length === 1))
        break;
      const M = classMatrix(j);
      this.matricesUsed += 1;
      const next = [];
      for (const S of spaces) {
        const m = S.basis.length;
        if (m === 1) {
          next.push(S);
          continue;
        }
        const A = Array.from({ length: m }, () => new Float64Array(m));
        for (let c = 0;c < m; c += 1) {
          const b = S.basis[c];
          for (let i = 0;i < m; i += 1) {
            const row = M[S.pivots[i]];
            let s = 0;
            for (let k = 0;k < r; k += 1)
              if (b[k] !== 0 && row[k] !== 0)
                s = (s + row[k] * b[k]) % p;
            A[i][c] = s;
          }
        }
        const roots = rootsMod(charPolyMod(A, p), p);
        if (roots.length === 1) {
          next.push(S);
          continue;
        }
        let total = 0;
        for (const lam of roots) {
          const B = A.map((row, i) => {
            const t = Float64Array.from(row);
            t[i] = mod2(t[i] - lam, p);
            return t;
          });
          const ns = nullSpaceMod(B, p);
          total += ns.length;
          const vecs = ns.map((co) => {
            const v = new Float64Array(r);
            for (let c = 0;c < m; c += 1)
              if (co[c] !== 0) {
                const b = S.basis[c];
                for (let k = 0;k < r; k += 1)
                  if (b[k] !== 0)
                    v[k] = (v[k] + co[c] * b[k]) % p;
              }
            return v;
          });
          next.push(rref(vecs, p));
        }
        if (total !== m)
          throw new Error("internal: a class matrix did not split into eigenspaces");
      }
      spaces = next;
    }
    if (spaces.length !== r || spaces.some((S) => S.basis.length !== 1))
      throw new Error("internal: the class matrices did not separate the characters");
    const w = primitiveRootMod(p);
    const omega = powMod(w, (p - 1) / e, p);
    const maxDeg = Math.floor(Math.sqrt(G.order));
    const chars = spaces.map((S) => {
      const v = S.basis[0];
      const s0 = invMod(v[0], p);
      const om = Array.from(v, (x) => x * s0 % p);
      let s = 0;
      for (let i = 0;i < r; i += 1)
        s = (s + om[i] * om[this.inverseClass[i]] % p * invMod(sizes[i], p)) % p;
      const d2 = mod2(G.order, p) * invMod(s, p) % p;
      let d = 0;
      for (let t = 1;t <= maxDeg; t += 1)
        if (G.order % t === 0 && t * t % p === d2) {
          d = t;
          break;
        }
      if (!d)
        throw new Error("internal: no degree found for a character");
      const modp = om.map((x, i) => x * d % p * invMod(sizes[i], p) % p);
      const values = this.classes.map((c, i) => {
        const n = c.order;
        if (n === 1)
          return Cyclotomic.int(d, e);
        const eps = powMod(omega, e / n, p);
        const epsInv = invMod(eps, p);
        const along = Array.from({ length: n }, (_, l) => modp[cls[G.powIndex(c.index, l)]]);
        const ninv = invMod(n, p);
        const mult = new Array(e).fill(0);
        let count = 0;
        for (let k = 0;k < n; k += 1) {
          const z = powMod(epsInv, k, p);
          let acc = 0;
          let zl = 1;
          for (let l = 0;l < n; l += 1) {
            acc = (acc + along[l] * zl) % p;
            zl = zl * z % p;
          }
          const mk = acc * ninv % p;
          if (mk > d)
            throw new Error("internal: a multiplicity came out too large");
          mult[k * (e / n)] = mk;
          count += mk;
        }
        if (count !== d)
          throw new Error("internal: multiplicities do not add up to the degree");
        return Cyclotomic.fromPowers(e, mult);
      });
      return { d, values };
    });
    const keyOf = (ch) => ch.values.map((v) => {
      const a = v.approx();
      return [a.re, a.im];
    });
    chars.forEach((ch) => {
      ch.key = keyOf(ch);
      ch.trivial = ch.values.every((v) => v.toInteger() === 1);
    });
    chars.sort((a, b) => {
      if (a.d !== b.d)
        return a.d - b.d;
      if (a.trivial !== b.trivial)
        return a.trivial ? -1 : 1;
      for (let i = 0;i < r; i += 1) {
        if (Math.abs(a.key[i][0] - b.key[i][0]) > 0.000000001)
          return b.key[i][0] - a.key[i][0];
        if (Math.abs(a.key[i][1] - b.key[i][1]) > 0.000000001)
          return b.key[i][1] - a.key[i][1];
      }
      return 0;
    });
    this.#irreducibles = Object.freeze(chars.map((ch, i) => new ClassFunction(this, ch.values, `χ${sub2(i + 1)}`)));
    const check = this.verify();
    if (!check.ok)
      throw new Error("internal: the character table failed its orthogonality check");
  }
  get irreducibles() {
    return this.#irreducibles;
  }
  get characters() {
    return this.#irreducibles;
  }
  get degrees() {
    return this.#irreducibles.map((c) => c.degree);
  }
  get trivial() {
    return this.#irreducibles[0];
  }
  get linearCharacters() {
    return this.#irreducibles.filter((c) => c.degree === 1);
  }
  get regular() {
    return new ClassFunction(this, this.classes.map((c, i) => i === 0 ? this.group.order : 0));
  }
  classFunction(values) {
    if (typeof values === "function")
      return new ClassFunction(this, this.classes.map((c) => values(c.representative, c)));
    return new ClassFunction(this, values);
  }
  permutationCharacter(X) {
    if (X instanceof Group2)
      return characterTable(X).trivial.induce(this);
    if (X && typeof X.fixedPoints === "function")
      return new ClassFunction(this, this.classes.map((c) => {
        const f = X.fixedPoints(c.representative);
        return typeof f === "number" ? f : f.length;
      }));
    throw new TypeError("expected an action of the group or a subgroup");
  }
  decompose(cf) {
    return cf.decompose();
  }
  verify() {
    const irr = this.#irreducibles;
    const r = irr.length;
    let rows = true;
    for (let i = 0;i < r && rows; i += 1)
      for (let j = i;j < r; j += 1)
        if (irr[i].inner(irr[j]) !== (i === j ? 1 : 0)) {
          rows = false;
          break;
        }
    let columns = true;
    for (let a = 0;a < r && columns; a += 1) {
      for (let b = a;b < r; b += 1) {
        let s = Cyclotomic.int(0);
        for (const chi of irr)
          s = s.add(chi.values[a].mul(chi.values[b].conj()));
        if (s.toInteger() !== (a === b ? this.classes[a].centralizerOrder : 0)) {
          columns = false;
          break;
        }
      }
    }
    const degrees = irr.reduce((s, c) => s + c.degree * c.degree, 0) === this.group.order && irr.every((c) => this.group.order % c.degree === 0);
    return { rows, columns, degrees, ok: rows && columns && degrees };
  }
  subgroupOfClasses(list) {
    const G = this.group;
    const set = new Set(list);
    const indices = [];
    for (let x = 0;x < G.order; x += 1)
      if (set.has(this.#classOfIndex[x]))
        indices.push(x);
    return G.subgroupFromIndices(indices);
  }
  normalSubgroups() {
    const r = this.classes.length;
    const kernels = this.#irreducibles.map((c) => c.kernelClasses());
    const seen = new Map;
    const all = [...Array(r).keys()];
    const add = (set, from) => {
      const key = set.join(",");
      if (seen.has(key))
        return false;
      seen.set(key, { classes: set, order: set.reduce((s, i) => s + this.classes[i].size, 0), kernelOf: from });
      return true;
    };
    add(all, [0]);
    let frontier = [all];
    while (frontier.length) {
      const next = [];
      for (const S of frontier) {
        kernels.forEach((K, i) => {
          const T = S.filter((c) => K.includes(c));
          if (T.length < S.length && add(T, [...new Set([...seen.get(S.join(",")).kernelOf, i])]))
            next.push(T);
        });
      }
      frontier = next;
    }
    return [...seen.values()].sort((a, b) => a.order - b.order).map((n) => Object.freeze({ order: n.order, classes: n.classes.map((i) => this.classes[i].name), kernelOf: n.kernelOf.map((i) => this.#irreducibles[i].name) }));
  }
  get isSimple() {
    return this.group.order > 1 && this.normalSubgroups().length === 2;
  }
  get isAbelian() {
    return this.degrees.every((d) => d === 1);
  }
  get abelianizationOrder() {
    return this.linearCharacters.length;
  }
  get derivedSubgroupOrder() {
    return this.group.order / this.abelianizationOrder;
  }
  get centreOrder() {
    return this.classes.filter((c) => c.size === 1).length;
  }
  get realClasses() {
    return this.classes.filter((c, i) => this.inverseClass[i] === i).map((c) => c.name);
  }
  rows({ tex = false } = {}) {
    const head = ["", ...this.classes.map((c) => c.name)];
    const sizes = ["size", ...this.classes.map((c) => String(c.size))];
    const body = this.#irreducibles.map((chi) => [tex ? `\\chi_{${chi.name.slice(1).replace(/[₀-₉]/g, (d) => SUB2.indexOf(d))}}` : chi.name, ...chi.values.map((v) => tex ? v.toTeX() : String(v))]);
    return [head, sizes, ...body];
  }
  toString() {
    const rows = this.rows();
    const width = rows[0].map((_, j) => Math.max(...rows.map((row) => [...row[j]].length)));
    return rows.map((row) => row.map((cell, j) => j === 0 ? cell.padEnd(width[0]) : " ".repeat(width[j] - [...cell].length) + cell).join("  ")).join(`
`);
  }
  toTeX() {
    const rows = this.rows({ tex: true });
    return `\\begin{array}{c|${"r".repeat(this.classes.length)}}
${rows.map((row, i) => row.join(" & ") + (i === 1 ? " \\\\ \\hline" : " \\\\")).join(`
`)}
\\end{array}`;
  }
  describe() {
    const G = this.group;
    return `${G.name ?? "group"} of order ${G.order}: ${this.classes.length} classes, degrees ${this.degrees.join(", ")}; values in Q(ζ${sub2(this.exponent)}), found mod ${this.prime}`;
  }
}
export {
  AbelianGroup2 as AbelianGroup,
  Action2 as Action,
  ChainComplex2 as ChainComplex,
  CharacterTable,
  ClassFunction,
  Coset2 as Coset,
  Cyclotomic,
  Extension,
  GL2 as GL,
  GroebnerBasis2 as GroebnerBasis,
  Group2 as Group,
  Homomorphism,
  Ideal2 as Ideal,
  MPoly2 as MPoly,
  NumberField2 as NumberField,
  ORDERS2 as ORDERS,
  PSL2 as PSL,
  PermChain,
  PermGroup2 as PermGroup,
  PolyRing2 as PolyRing,
  Presentation2 as Presentation,
  QQ2 as QQ,
  QuadraticIdeal,
  QuadraticInteger,
  QuadraticRing,
  QuotientElement2 as QuotientElement,
  QuotientRing2 as QuotientRing,
  RadicalExpression,
  RationalFunction2 as RationalFunction,
  SL2 as SL,
  SMALL_ORDER_LIMIT,
  TowerElement,
  ZZ2 as ZZ,
  Zn,
  ZnRing,
  abelianGroup2 as abelianGroup,
  abelianGroups2 as abelianGroups,
  abelianInvariants,
  action2 as action,
  alternating2 as alternating,
  automorphismGroup,
  automorphisms,
  burnside2 as burnside,
  chainComplex2 as chainComplex,
  characterTable,
  chineseRemainder2 as chineseRemainder,
  classicalProblems,
  companionMatrix,
  completeHomogeneous,
  conjugationAction2 as conjugationAction,
  constructible,
  constructiblePolygon,
  content2 as content,
  conwayField,
  conwayPolynomial,
  cosetAction2 as cosetAction,
  crt,
  cycleString2 as cycleString,
  cycleType2 as cycleType,
  cyclic2 as cyclic,
  cyclicProduct2 as cyclicProduct,
  det2 as det,
  dicyclic2 as dicyclic,
  dihedral2 as dihedral,
  directProduct2 as directProduct,
  discriminant2 as discriminant,
  eisensteinIntegers,
  elementary,
  eliminationOrder2 as eliminationOrder,
  extension,
  factor2 as factor,
  firstIsomorphism,
  formatModular,
  formatUnivariate,
  formatWord2 as formatWord,
  fractions2 as fractions,
  fromCycles2 as fromCycles,
  fromPermGroup2 as fromPermGroup,
  fromRelations2 as fromRelations,
  galoisField2 as galoisField,
  gaussianIntegers,
  gcd3 as gcd,
  groebner2 as groebner,
  heisenberg2 as heisenberg,
  hessian2 as hessian,
  homomorphism,
  ideal2 as ideal,
  identify,
  identityMap,
  inclusion,
  innerAutomorphism,
  integerModule,
  integerPrimitive2 as integerPrimitive,
  inversions,
  invertWord2 as invertWord,
  isEven,
  isIrreducible2 as isIrreducible,
  isIsomorphic,
  isOdd,
  isSymmetric,
  isomorphism,
  jacobian2 as jacobian,
  kleinFour2 as kleinFour,
  largeGroups,
  lcm2 as lcm,
  matrixGroup2 as matrixGroup,
  matrixModule,
  metacyclic2 as metacyclic,
  numberOfGroups,
  parseWord2 as parseWord,
  permutationGroup2 as permutationGroup,
  polynomialDomain2 as polynomialDomain,
  powerSum,
  presentation2 as presentation,
  presentationOf2 as presentationOf,
  primeField2 as primeField,
  primitivePart2 as primitivePart,
  projection,
  quadraticRing,
  quaternion2 as quaternion,
  reduceWord2 as reduceWord,
  regularAction2 as regularAction,
  regularPolygon,
  resultant2 as resultant,
  ring2 as ring,
  rootOfUnityByRadicals,
  sPolynomial2 as sPolynomial,
  schreierSims,
  secondIsomorphism,
  semidirectProduct2 as semidirectProduct,
  sign,
  smallGroups,
  smithForm2 as smithForm,
  solve2 as solve,
  solveByRadicals,
  squareFree3 as squareFree,
  squareFreePart2 as squareFreePart,
  sylvester2 as sylvester,
  symmetric2 as symmetric,
  thirdIsomorphism,
  toElementary,
  trivialMap,
  tryHomomorphism
};

//# debugId=77E083F7637A833864756E2164756E21
//# sourceMappingURL=chunk-43kj7vem.js.map
