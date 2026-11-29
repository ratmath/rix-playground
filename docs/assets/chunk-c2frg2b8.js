import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  ring2
} from "./chunk-48tcs111.js";
import {
  cycleString2,
  fromCycles2,
  PermGroup2
} from "./chunk-m0ttyex1.js";

// ../shelf/structures/src/group.js
var DEFAULT_MAX = 20000;
var TABLE_MAX = 2048;
var defaultKey = (x) => typeof x === "number" || typeof x === "string" || typeof x === "bigint" ? String(x) : JSON.stringify(x);
function gcd2(a, b) {
  while (b)
    [a, b] = [b, a % b];
  return a;
}
function factorInt(n) {
  const out = new Map;
  for (let p = 2;p * p <= n; p += 1)
    while (n % p === 0) {
      out.set(p, (out.get(p) ?? 0) + 1);
      n /= p;
    }
  if (n > 1)
    out.set(n, (out.get(n) ?? 0) + 1);
  return out;
}
var isPrime = (p) => Number.isInteger(p) && p >= 2 && factorInt(p).size === 1 && factorInt(p).get(p) === 1;
class Group2 {
  #key;
  #format;
  #mulValue;
  #index;
  #table = null;
  #inv = null;
  #orders = null;
  #tree = null;
  #classes = null;
  #subgroups = null;
  #normals = null;
  #masks = new WeakMap;
  #parentIndex = null;
  #fromParent = null;
  constructor({ elements, mul, key = defaultKey, format = String, name = null, generators = null, parent = null, parentIndex = null, labels = null }) {
    this.#key = key;
    this.#format = format;
    this.#mulValue = mul;
    this.elements = Object.freeze(elements);
    this.order = elements.length;
    this.#index = new Map(elements.map((x, i) => [key(x), i]));
    if (this.#index.size !== elements.length)
      throw new Error("two of the listed elements have the same key");
    this.name = name;
    this.parent = parent;
    if (parent) {
      this.#parentIndex = Int32Array.from(parentIndex);
      this.#fromParent = new Int32Array(parent.order).fill(-1);
      this.#parentIndex.forEach((p, i) => {
        this.#fromParent[p] = i;
      });
    }
    this.labels = labels;
    this.gens = Int32Array.from(generators ?? this.#smallGenerators());
    if (this.order > 1 && this.gens.length === 0)
      throw new Error("a nontrivial group needs generators");
  }
  static generate({ generators, mul, identity, key = defaultKey, format = String, name = null, maxOrder = DEFAULT_MAX, labels = null }) {
    if (identity === undefined) {
      if (!generators.length)
        throw new Error("the trivial group needs its identity");
      const g = generators[0];
      let x = g;
      for (let i = 0;i <= maxOrder; i += 1) {
        const y = mul(x, g);
        if (key(y) === key(g)) {
          identity = x;
          break;
        }
        x = y;
      }
      if (identity === undefined)
        throw new RangeError(`a generator has order above ${maxOrder}`);
    }
    const elements = [identity];
    const seen = new Map([[key(identity), 0]]);
    for (let i = 0;i < elements.length; i += 1) {
      for (const s of generators) {
        const y = mul(elements[i], s);
        const k = key(y);
        if (seen.has(k))
          continue;
        seen.set(k, elements.length);
        elements.push(y);
        if (elements.length > maxOrder)
          throw new RangeError(`the group has more than ${maxOrder} elements`);
      }
    }
    const gens = [];
    for (const s of generators) {
      const i = seen.get(key(s));
      if (i !== 0 && !gens.includes(i))
        gens.push(i);
    }
    return new Group2({ elements, mul, key, format, name, generators: gens, labels });
  }
  static fromElements(elements, mul, { key = defaultKey, format = String, name = null, generators = null, identity, labels = null } = {}) {
    const keys = elements.map(key);
    let e = identity === undefined ? -1 : keys.indexOf(key(identity));
    if (e < 0)
      e = elements.findIndex((x) => key(mul(x, x)) === key(x));
    if (e < 0)
      throw new Error("no identity among the elements");
    const order = [e, ...elements.keys()].filter((i, j) => j === 0 || i !== e);
    const els = order.map((i) => elements[i]);
    const gens = generators ? generators.map((g) => {
      const i = order.indexOf(keys.indexOf(key(g)));
      if (i < 0)
        throw new RangeError(`generator ${format(g)} is not among the elements`);
      return i;
    }).filter((i) => i > 0) : null;
    return new Group2({ elements: els, mul, key, format, name, generators: gens, labels });
  }
  static fromTable(table, { labels = null, name = null, check } = {}) {
    const n = table.length;
    if (!n || table.some((r) => r.length !== n || r.some((x) => !Number.isInteger(x) || x < 0 || x >= n)))
      throw new RangeError("a group table is an n×n array of numbers 0 … n−1");
    const e = table.findIndex((r, i) => r.every((x, j) => x === j) && table.every((rr) => rr[i] === table.indexOf(rr)));
    if (e < 0)
      throw new Error("the table has no identity");
    for (let i = 0;i < n; i += 1)
      if (!table[i].includes(e))
        throw new Error(`element ${labels ? labels[i] : i} has no inverse`);
    for (let i = 0;i < n; i += 1)
      if (new Set(table[i]).size !== n)
        throw new Error("a row of the table repeats an element");
    if (check ?? n <= 64) {
      for (let a = 0;a < n; a += 1)
        for (let b = 0;b < n; b += 1)
          for (let c = 0;c < n; c += 1) {
            if (table[table[a][b]][c] !== table[a][table[b][c]])
              throw new Error(`the table is not associative: (${a}·${b})·${c} ≠ ${a}·(${b}·${c})`);
          }
    }
    const vals = labels ? [...labels] : [...Array(n).keys()];
    const idx = new Map(vals.map((v, i) => [defaultKey(v), i]));
    return Group2.fromElements(vals, (a, b) => vals[table[idx.get(defaultKey(a))][idx.get(defaultKey(b))]], { name, identity: vals[e] });
  }
  indexOf(x) {
    if (x !== null && typeof x === "object" && !Array.isArray(x) && Number.isInteger(x.index) && Object.keys(x).length === 1)
      return x.index;
    const i = this.#index.get(this.#key(x));
    if (i !== undefined)
      return i;
    if (typeof x === "string") {
      const j = this.#labelIndex(x);
      if (j >= 0)
        return j;
    }
    return -1;
  }
  #labelMap = null;
  #labelIndex(s) {
    if (!this.#labelMap) {
      this.#labelMap = new Map;
      this.elements.forEach((x, i) => this.#labelMap.set(norm(this.#format(x)), i));
      if (this.labels)
        for (const [lab, v] of Object.entries(this.labels)) {
          const i = this.#index.get(this.#key(v));
          if (i !== undefined)
            this.#labelMap.set(norm(lab), i);
        }
    }
    return this.#labelMap.get(norm(s)) ?? -1;
  }
  #i(x) {
    const i = this.indexOf(x);
    if (i < 0)
      throw new RangeError(`${typeof x === "string" ? x : this.#safeFormat(x)} is not an element of ${this.toString()}`);
    return i;
  }
  #safeFormat(x) {
    try {
      return this.#format(x);
    } catch {
      return defaultKey(x);
    }
  }
  element(x) {
    return this.elements[this.#i(x)];
  }
  has(x) {
    return this.indexOf(x) >= 0;
  }
  key(x) {
    return this.#key(x);
  }
  format(x) {
    return this.#format(x);
  }
  get identity() {
    return this.elements[0];
  }
  get generators() {
    return [...this.gens].map((i) => this.elements[i]);
  }
  mulIndex(i, j) {
    if (this.#table)
      return this.#table[i * this.order + j];
    if (this.parent)
      return this.#fromParent[this.parent.mulIndex(this.#parentIndex[i], this.#parentIndex[j])];
    if (this.order <= TABLE_MAX) {
      this.#buildTable();
      return this.#table[i * this.order + j];
    }
    const k = this.#index.get(this.#key(this.#mulValue(this.elements[i], this.elements[j])));
    if (k === undefined)
      throw new Error("the multiplication left the group");
    return k;
  }
  #buildTable() {
    const n = this.order;
    const T = n <= 65535 ? new Uint16Array(n * n) : new Uint32Array(n * n);
    for (let i = 0;i < n; i += 1) {
      for (let j = 0;j < n; j += 1) {
        let k;
        if (this.parent)
          k = this.#fromParent[this.parent.mulIndex(this.#parentIndex[i], this.#parentIndex[j])];
        else
          k = this.#index.get(this.#key(this.#mulValue(this.elements[i], this.elements[j])));
        if (k === undefined || k < 0)
          throw new Error("the multiplication left the group");
        T[i * n + j] = k;
      }
    }
    this.#table = T;
  }
  invIndex(i) {
    if (!this.#inv) {
      const n = this.order;
      const inv = new Int32Array(n).fill(-1);
      for (let x = 0;x < n; x += 1) {
        if (inv[x] >= 0)
          continue;
        let p = x;
        let prev = 0;
        while (p !== 0) {
          prev = p;
          p = this.mulIndex(p, x);
        }
        inv[x] = prev;
        inv[prev] = x;
      }
      inv[0] = 0;
      this.#inv = inv;
    }
    return this.#inv[i];
  }
  powIndex(i, k) {
    if (k < 0)
      return this.powIndex(this.invIndex(i), -k);
    let r = 0;
    let b = i;
    while (k > 0) {
      if (k & 1)
        r = this.mulIndex(r, b);
      b = this.mulIndex(b, b);
      k = Math.floor(k / 2);
    }
    return r;
  }
  mul(...xs) {
    return this.elements[xs.reduce((r, x) => this.mulIndex(r, this.#i(x)), 0)];
  }
  inv(x) {
    return this.elements[this.invIndex(this.#i(x))];
  }
  pow(x, k) {
    return this.elements[this.powIndex(this.#i(x), Number(k))];
  }
  conjugate(x, g) {
    const gi = this.#i(g);
    return this.elements[this.mulIndex(this.mulIndex(gi, this.#i(x)), this.invIndex(gi))];
  }
  commutator(a, b) {
    return this.elements[this.#comm(this.#i(a), this.#i(b))];
  }
  #comm(a, b) {
    return this.mulIndex(this.mulIndex(this.invIndex(a), this.invIndex(b)), this.mulIndex(a, b));
  }
  equal(a, b) {
    return this.#i(a) === this.#i(b);
  }
  elementOrder(x) {
    return this.#orderIndex(this.#i(x));
  }
  #orderIndex(i) {
    if (!this.#orders) {
      const o = new Int32Array(this.order);
      for (let x = 0;x < this.order; x += 1) {
        let k = 1;
        for (let p = x;p !== 0; p = this.mulIndex(p, x))
          k += 1;
        o[x] = k;
      }
      this.#orders = o;
    }
    return this.#orders[i];
  }
  orderIndex(i) {
    return this.#orderIndex(i);
  }
  orderStatistics() {
    const m = new Map;
    for (let i = 0;i < this.order; i += 1)
      m.set(this.#orderIndex(i), (m.get(this.#orderIndex(i)) ?? 0) + 1);
    return new Map([...m].sort((a, b) => a[0] - b[0]));
  }
  get exponent() {
    let l = 1;
    for (let i = 0;i < this.order; i += 1) {
      const o = this.#orderIndex(i);
      l = l / gcd2(l, o) * o;
    }
    return l;
  }
  get isAbelian() {
    const g = this.gens;
    for (const a of g)
      for (const b of g)
        if (this.mulIndex(a, b) !== this.mulIndex(b, a))
          return false;
    return true;
  }
  get isCyclic() {
    for (let i = 0;i < this.order; i += 1)
      if (this.#orderIndex(i) === this.order)
        return true;
    return false;
  }
  get isTrivial() {
    return this.order === 1;
  }
  get isPGroup() {
    return factorInt(this.order).size <= 1;
  }
  cayleyTable({ order = null } = {}) {
    const idx = order ? order.map((x) => this.#i(x)) : [...Array(this.order).keys()];
    const pos = new Map(idx.map((x, i) => [x, i]));
    const labels = idx.map((i) => this.#format(this.elements[i]));
    const table = idx.map((a) => idx.map((b) => pos.get(this.mulIndex(a, b))));
    const w = Math.max(...labels.map((s) => [...s].length));
    const pad = (s) => s + " ".repeat(w - [...s].length);
    return Object.freeze({
      labels,
      elements: idx.map((i) => this.elements[i]),
      table,
      toString: () => [`${pad("·")} │ ${labels.map(pad).join(" ")}`, `${"─".repeat(w)}─┼─${"─".repeat((w + 1) * labels.length - 1)}`, ...table.map((r, i) => `${pad(labels[i])} │ ${r.map((j) => pad(labels[j])).join(" ")}`)].join(`
`)
    });
  }
  maskOf(H) {
    if (H === this)
      return new Uint8Array(this.order).fill(1);
    let m = this.#masks.get(H);
    if (m)
      return m;
    m = new Uint8Array(this.order);
    if (H.parent === this)
      for (const p of H.parentIndices())
        m[p] = 1;
    else
      for (const x of H.elements) {
        const i = this.indexOf(x);
        if (i < 0)
          throw new RangeError(`${H} is not inside ${this}`);
        m[i] = 1;
      }
    this.#masks.set(H, m);
    return m;
  }
  parentIndices() {
    return this.#parentIndex ? [...this.#parentIndex] : [...Array(this.order).keys()];
  }
  toParentIndex(i) {
    return this.#parentIndex ? this.#parentIndex[i] : i;
  }
  subgroupFromIndices(list, gens = null, name = null) {
    const L = [...list].sort((a, b) => a - b);
    if (L[0] !== 0)
      throw new Error("internal: a subgroup without the identity");
    if (L.length === this.order && !this.parent)
      return this;
    const pos = new Map(L.map((x, i) => [x, i]));
    const g = gens ? gens.map((x) => pos.get(x)).filter((i) => i > 0) : null;
    return new Group2({ elements: L.map((i) => this.elements[i]), mul: this.#mulValue, key: this.#key, format: this.#format, name, generators: g, parent: this, parentIndex: L });
  }
  closeIndices(gens) {
    const inside = new Uint8Array(this.order);
    inside[0] = 1;
    const list = [0];
    for (let i = 0;i < list.length; i += 1) {
      for (const s of gens) {
        const y = this.mulIndex(list[i], s);
        if (!inside[y]) {
          inside[y] = 1;
          list.push(y);
        }
      }
    }
    return { list, inside };
  }
  subgroup(generators, { name = null } = {}) {
    const gens = generators.map((g) => this.#i(g));
    return this.subgroupFromIndices(this.closeIndices(gens).list, gens, name);
  }
  trivialSubgroup() {
    return this.subgroupFromIndices([0], [], "1");
  }
  isSubgroup(H) {
    const idx = [];
    for (const x of H.elements) {
      const i = this.indexOf(x);
      if (i < 0)
        return false;
      idx.push(i);
    }
    const set = new Set(idx);
    if (!set.has(0))
      return false;
    for (const a of idx)
      for (const b of H.gens)
        if (!set.has(this.mulIndex(a, this.indexOf(H.elements[b]))))
          return false;
    return true;
  }
  equals(H) {
    if (H.order !== this.order)
      return false;
    for (const x of H.elements)
      if (this.indexOf(x) < 0)
        return false;
    return true;
  }
  contains(H) {
    return H.elements.every((x) => this.indexOf(x) >= 0);
  }
  index(H) {
    return this.order / this.#sub(H).order;
  }
  #sub(H) {
    if (Array.isArray(H))
      return this.subgroup(H);
    if (!(H instanceof Group2))
      throw new TypeError("expected a subgroup");
    return H;
  }
  intersection(H, K) {
    const a = this.maskOf(this.#sub(H));
    const b = this.maskOf(this.#sub(K));
    const list = [];
    for (let i = 0;i < this.order; i += 1)
      if (a[i] && b[i])
        list.push(i);
    return this.subgroupFromIndices(list);
  }
  join(...Hs) {
    const gens = [];
    for (const H of Hs)
      for (const g of this.#sub(H).generators)
        gens.push(this.#i(g));
    return this.subgroupFromIndices(this.closeIndices(gens).list, gens);
  }
  product(H, K) {
    const a = this.#sub(H).elements.map((x) => this.#i(x));
    const b = this.#sub(K).elements.map((x) => this.#i(x));
    const set = new Set;
    for (const x of a)
      for (const y of b)
        set.add(this.mulIndex(x, y));
    return [...set].sort((x, y) => x - y).map((i) => this.elements[i]);
  }
  centre() {
    const list = [];
    for (let z = 0;z < this.order; z += 1)
      if ([...this.gens].every((g) => this.mulIndex(z, g) === this.mulIndex(g, z)))
        list.push(z);
    return this.subgroupFromIndices(list, null, "Z");
  }
  center() {
    return this.centre();
  }
  centraliser(S) {
    const s = S instanceof Group2 ? S.generators.map((x) => this.#i(x)) : Array.isArray(S) && !this.has(S) ? S.map((x) => this.#i(x)) : [this.#i(S)];
    const list = [];
    for (let g = 0;g < this.order; g += 1)
      if (s.every((x) => this.mulIndex(g, x) === this.mulIndex(x, g)))
        list.push(g);
    return this.subgroupFromIndices(list);
  }
  centralizer(S) {
    return this.centraliser(S);
  }
  normaliser(H) {
    H = this.#sub(H);
    const m = this.maskOf(H);
    const hs = H.generators.map((x) => this.#i(x));
    const list = [];
    for (let g = 0;g < this.order; g += 1) {
      const gi = this.invIndex(g);
      if (hs.every((h) => m[this.mulIndex(this.mulIndex(g, h), gi)]))
        list.push(g);
    }
    return this.subgroupFromIndices(list);
  }
  normalizer(H) {
    return this.normaliser(H);
  }
  isNormal(H) {
    H = this.#sub(H);
    const m = this.maskOf(H);
    const hs = H.generators.map((x) => this.#i(x));
    return [...this.gens].every((g) => {
      const gi = this.invIndex(g);
      return hs.every((h) => m[this.mulIndex(this.mulIndex(g, h), gi)]);
    });
  }
  conjugateSubgroup(H, g) {
    H = this.#sub(H);
    const gi = this.#i(g);
    const ginv = this.invIndex(gi);
    const list = H.elements.map((x) => this.mulIndex(this.mulIndex(gi, this.#i(x)), ginv));
    return this.subgroupFromIndices(list);
  }
  normalClosure(S) {
    const start = S instanceof Group2 ? S.generators.map((x) => this.#i(x)) : S.map((x) => this.#i(x));
    return this.subgroupFromIndices(this.#normalClosureIndices(start).list);
  }
  #normalClosureIndices(start) {
    let gens = start.filter((x) => x !== 0);
    let H = this.closeIndices(gens);
    for (;; ) {
      const extra = [];
      for (const g of this.gens) {
        const gi = this.invIndex(g);
        for (const h of gens) {
          const c = this.mulIndex(this.mulIndex(g, h), gi);
          if (!H.inside[c] && !extra.includes(c))
            extra.push(c);
        }
      }
      if (!extra.length)
        return H;
      gens = [...gens, ...extra];
      H = this.closeIndices(gens);
    }
  }
  conjugacyClasses() {
    if (this.#classes)
      return this.#classes;
    const cls = new Int32Array(this.order).fill(-1);
    const out = [];
    for (let x = 0;x < this.order; x += 1) {
      if (cls[x] >= 0)
        continue;
      const list = [x];
      cls[x] = out.length;
      for (let i = 0;i < list.length; i += 1) {
        for (const g of this.gens) {
          const y = this.mulIndex(this.mulIndex(g, list[i]), this.invIndex(g));
          if (cls[y] < 0) {
            cls[y] = out.length;
            list.push(y);
          }
        }
      }
      list.sort((a, b) => a - b);
      out.push(list);
    }
    this.classOfIndex = cls;
    const res = out.map((list) => Object.freeze({ representative: this.elements[list[0]], elements: list.map((i) => this.elements[i]), indices: list, size: list.length, order: this.#orderIndex(list[0]) }));
    res.sort((a, b) => a.order - b.order || a.size - b.size || a.indices[0] - b.indices[0]);
    this.#classes = Object.freeze(res);
    return this.#classes;
  }
  classEquation() {
    const cl = this.conjugacyClasses();
    const centre = cl.filter((c) => c.size === 1).length;
    const terms = cl.filter((c) => c.size > 1).map((c) => c.size).sort((a, b) => a - b);
    return Object.freeze({ order: this.order, centre, terms, toString: () => `${this.order} = ${[centre, ...terms].join(" + ")}` });
  }
  derivedSubgroup() {
    const c = [];
    for (const a of this.gens)
      for (const b of this.gens)
        c.push(this.#comm(a, b));
    return this.subgroupFromIndices(this.#normalClosureIndices(c).list, null, "G′");
  }
  commutatorSubgroup() {
    return this.derivedSubgroup();
  }
  commutatorOf(H, K) {
    H = this.#sub(H);
    K = this.#sub(K);
    const c = [];
    for (const h of H.generators)
      for (const k of K.generators)
        c.push(this.#comm(this.#i(h), this.#i(k)));
    const J = this.join(H, K);
    const inJ = J.#normalClosureIndices(c.map((x) => J.indexOf(this.elements[x]))).list.map((i) => this.indexOf(J.elements[i]));
    return this.subgroupFromIndices(inJ);
  }
  #lift(K) {
    return K === this ? this : this.subgroupFromIndices(K.elements.map((x) => this.#i(x)));
  }
  derivedSeries() {
    const out = [this];
    for (;; ) {
      const last = out[out.length - 1];
      const next = this.#lift(last.derivedSubgroup());
      if (next.order === last.order)
        return out;
      out.push(next);
    }
  }
  lowerCentralSeries() {
    const out = [this];
    for (;; ) {
      const last = out[out.length - 1];
      const c = [];
      for (const x of last.generators)
        for (const g of this.gens)
          c.push(this.#comm(this.#i(x), g));
      const next = this.subgroupFromIndices(this.#normalClosureIndices(c).list);
      if (next.order === last.order)
        return out;
      out.push(next);
    }
  }
  upperCentralSeries() {
    const out = [this.trivialSubgroup()];
    for (;; ) {
      const m = this.maskOf(out[out.length - 1]);
      const list = [];
      for (let x = 0;x < this.order; x += 1)
        if ([...this.gens].every((g) => m[this.#comm(x, g)]))
          list.push(x);
      if (list.length === out[out.length - 1].order)
        return out;
      out.push(this.subgroupFromIndices(list));
    }
  }
  get isSolvable() {
    const s = this.derivedSeries();
    return s[s.length - 1].order === 1;
  }
  get isNilpotent() {
    const s = this.upperCentralSeries();
    return s[s.length - 1].order === this.order;
  }
  get nilpotencyClass() {
    const s = this.lowerCentralSeries();
    return s[s.length - 1].order === 1 ? s.length - 1 : null;
  }
  get isSimple() {
    return this.order > 1 && this.normalSubgroups().length === 2;
  }
  get isPerfect() {
    return this.derivedSubgroup().order === this.order;
  }
  subgroups({ maxOrder = 1000 } = {}) {
    if (this.#subgroups)
      return this.#subgroups;
    if (this.order > maxOrder)
      throw new RangeError(`listing all subgroups of a group of order ${this.order} is too much work (maxOrder ${maxOrder})`);
    const id = (list) => list.join(",");
    const cyclic = new Map;
    for (let i = 1;i < this.order; i += 1) {
      const C = this.closeIndices([i]);
      const k = id(C.list.sort((a, b) => a - b));
      if (!cyclic.has(k))
        cyclic.set(k, i);
    }
    const trivial = { gens: [], inside: Uint8Array.of(1, ...new Uint8Array(this.order - 1)), list: [0] };
    const found = new Map([["0", trivial]]);
    let layer = [trivial];
    while (layer.length) {
      const next = [];
      for (const H of layer) {
        for (const g of cyclic.values()) {
          if (H.inside[g])
            continue;
          const gens = [...H.gens, g];
          const C = this.closeIndices(gens);
          const k = id(C.list.sort((a, b) => a - b));
          if (found.has(k))
            continue;
          const K = { gens, inside: C.inside, list: C.list };
          found.set(k, K);
          next.push(K);
        }
      }
      layer = next;
    }
    this.#subgroups = Object.freeze([...found.values()].map((H) => this.subgroupFromIndices(H.list, H.gens)).sort((a, b) => a.order - b.order));
    return this.#subgroups;
  }
  subgroupClasses(options) {
    const subs = this.subgroups(options);
    const sig = (H) => H.parentIndices().join(",");
    const byId = new Map(subs.map((H) => [sig(H), H]));
    const seen = new Set;
    const out = [];
    for (const H of subs) {
      if (seen.has(sig(H)))
        continue;
      const cls = new Set;
      const hs = H.parentIndices();
      for (let g = 0;g < this.order; g += 1) {
        const gi = this.invIndex(g);
        cls.add(hs.map((h) => this.mulIndex(this.mulIndex(g, h), gi)).sort((a, b) => a - b).join(","));
      }
      cls.forEach((s) => seen.add(s));
      out.push(Object.freeze({ group: H, order: H.order, index: this.order / H.order, conjugates: cls.size, normal: cls.size === 1, members: [...cls].map((s) => byId.get(s)) }));
    }
    return Object.freeze(out);
  }
  normalSubgroups() {
    if (this.#normals)
      return this.#normals;
    const id = (list) => [...list].sort((a, b) => a - b).join(",");
    const atoms = new Map;
    for (const c of this.conjugacyClasses()) {
      if (c.indices[0] === 0)
        continue;
      const N = this.#normalClosureIndices([c.indices[0]]);
      atoms.set(id(N.list), { gens: [c.indices[0]], ...N });
    }
    const trivial = { gens: [], list: [0], inside: Uint8Array.of(1, ...new Uint8Array(this.order - 1)) };
    const found = new Map([["0", trivial]]);
    let layer = [trivial];
    while (layer.length) {
      const next = [];
      for (const H of layer) {
        for (const A of atoms.values()) {
          if (A.list.every((x) => H.inside[x]))
            continue;
          const gens = [...H.gens, ...A.gens];
          const C = this.#normalClosureIndices(gens);
          const k = id(C.list);
          if (found.has(k))
            continue;
          const K = { gens, ...C };
          found.set(k, K);
          next.push(K);
        }
      }
      layer = next;
    }
    this.#normals = Object.freeze([...found.values()].map((H) => this.subgroupFromIndices(H.list)).sort((a, b) => a.order - b.order));
    return this.#normals;
  }
  compositionSeries() {
    const series = [this];
    let H = this;
    while (H.order > 1) {
      const N = H.normalSubgroups();
      H = this.#lift(N[N.length - 2]);
      series.push(H);
    }
    const factors = [];
    for (let i = 0;i + 1 < series.length; i += 1)
      factors.push(series[i].order / series[i + 1].order);
    return Object.freeze({ series, factors, toString: () => series.map((S) => S.order).join(" ⊳ ") });
  }
  cosets(H, { side = "left" } = {}) {
    H = this.#sub(H);
    const hs = H.elements.map((x) => this.#i(x));
    const seen = new Uint8Array(this.order);
    const out = [];
    for (let g = 0;g < this.order; g += 1) {
      if (seen[g])
        continue;
      const list = hs.map((h) => side === "right" ? this.mulIndex(h, g) : this.mulIndex(g, h)).sort((a, b) => a - b);
      list.forEach((x) => {
        seen[x] = 1;
      });
      out.push(Object.freeze({ representative: this.elements[g], elements: list.map((i) => this.elements[i]), indices: list }));
    }
    return out;
  }
  quotient(N, { name = null } = {}) {
    N = this.#sub(N);
    if (!this.isNormal(N))
      throw new RangeError(`${N} is not a normal subgroup, so the cosets do not form a group`);
    const cs = this.cosets(N);
    const of = new Int32Array(this.order);
    cs.forEach((c, i) => c.indices.forEach((x) => {
      of[x] = i;
    }));
    const nName = N.name ?? "N";
    const fmt = this.#format;
    const cosets = cs.map((c, i) => new Coset2(i, c.indices[0], c.indices, nName, fmt(this.elements[c.indices[0]])));
    const G = this;
    const Q = new Group2({
      elements: cosets,
      mul: (a, b) => cosets[of[G.mulIndex(a.repIndex, b.repIndex)]],
      key: (c) => c instanceof Coset2 ? `c${c.id}` : `?${defaultKey(c)}`,
      format: (c) => c.toString(),
      name: name ?? (this.name && N.name ? `${this.name}/${N.name}` : null),
      generators: [...new Set([...this.gens].map((g) => of[g]))].filter((i) => i > 0)
    });
    Q.cosetOf = (x) => cosets[of[this.#i(x)]];
    Q.over = this;
    Q.normal = N;
    return Q;
  }
  sylowSubgroup(p) {
    if (!isPrime(p))
      throw new RangeError(`${p} is not a prime`);
    let target = 1;
    while (this.order % (target * p) === 0)
      target *= p;
    let P = { list: [0], inside: Uint8Array.of(1, ...new Uint8Array(this.order - 1)), gens: [] };
    while (P.list.length < target) {
      const Pg = this.subgroupFromIndices(P.list, P.gens);
      const N = this.maskOf(this.normaliser(Pg));
      let grown = null;
      for (let x = 1;x < this.order && !grown; x += 1) {
        if (!N[x] || P.inside[x])
          continue;
        let k = 1;
        let y = x;
        while (!P.inside[y]) {
          y = this.mulIndex(y, x);
          k += 1;
        }
        if (factorInt(k).size === 1 && factorInt(k).has(p)) {
          const gens = [...P.gens, x];
          grown = { ...this.closeIndices(gens), gens };
        }
      }
      if (!grown)
        throw new Error("internal: no p-element in the normaliser (Sylow's theorem says there is one)");
      P = grown;
    }
    return this.subgroupFromIndices(P.list, P.gens, `Syl${p}`);
  }
  sylowSubgroups(p) {
    const P = this.sylowSubgroup(p);
    const seen = new Map;
    for (let g = 0;g < this.order; g += 1) {
      const C = this.conjugateSubgroup(P, this.elements[g]);
      const k = C.parentIndices().join(",");
      if (!seen.has(k))
        seen.set(k, C);
    }
    return [...seen.values()];
  }
  sylowCount(p) {
    return this.order / this.normaliser(this.sylowSubgroup(p)).order;
  }
  toString() {
    if (this.name)
      return this.name;
    const g = this.generators.map((x) => this.#format(x));
    return `⟨${g.join(", ")}⟩`;
  }
  describe() {
    const bits = [`order ${this.order}`];
    if (this.isAbelian)
      bits.push(this.isCyclic ? "cyclic" : "abelian");
    else
      bits.push("nonabelian");
    bits.push(`${this.conjugacyClasses().length} classes`, `centre of order ${this.centre().order}`);
    return `${this} (${bits.join(", ")})`;
  }
  #smallGenerators() {
    const gens = [];
    let H = this.#closeNoTable([]);
    while (H.list.length < this.order) {
      let best = null;
      for (let x = this.order - 1;x > 0; x -= 1) {
        if (H.inside[x])
          continue;
        const K = this.#closeNoTable([...gens, x]);
        if (!best || K.list.length > best.K.list.length)
          best = { x, K };
        if (best.K.list.length === this.order)
          break;
      }
      gens.push(best.x);
      H = best.K;
    }
    return gens;
  }
  #closeNoTable(gens) {
    const inside = new Uint8Array(this.order);
    inside[0] = 1;
    const list = [0];
    for (let i = 0;i < list.length; i += 1)
      for (const s of gens) {
        const y = this.mulIndex(list[i], s);
        if (!inside[y]) {
          inside[y] = 1;
          list.push(y);
        }
      }
    return { list, inside };
  }
  spanningTree() {
    if (this.#tree)
      return this.#tree;
    const from = new Int32Array(this.order).fill(-1);
    const by = new Int32Array(this.order).fill(-1);
    const seen = new Uint8Array(this.order);
    seen[0] = 1;
    const queue = [0];
    for (let i = 0;i < queue.length; i += 1) {
      for (let s = 0;s < this.gens.length; s += 1) {
        const y = this.mulIndex(queue[i], this.gens[s]);
        if (!seen[y]) {
          seen[y] = 1;
          from[y] = queue[i];
          by[y] = s;
          queue.push(y);
        }
      }
    }
    this.#tree = { order: queue, from, by };
    return this.#tree;
  }
}

class Coset2 {
  constructor(id, repIndex, indices, nName, repText) {
    this.id = id;
    this.repIndex = repIndex;
    this.indices = indices;
    this.text = id === 0 ? nName : `${repText}${nName}`;
    Object.freeze(this);
  }
  toString() {
    return this.text;
  }
}
var SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
var sup = (k) => String(k).split("").map((c) => SUP[c] ?? c).join("");
var norm = (s) => String(s).replace(/\s+/g, "").replace(/\^\(?(-?\d+)\)?/g, (_, d) => sup(d)).replace(/\*/g, "");

// ../shelf/structures/src/action.js
var CHECK_LIMIT = 2000000;
var POINT_LIMIT = 1e6;

class Action2 {
  #perms;
  #index;
  #key;
  constructor(group, points, act, { key = defaultKey, format = null, name = null, check } = {}) {
    if (points.length > POINT_LIMIT)
      throw new RangeError(`an action on more than ${POINT_LIMIT} points`);
    this.group = group;
    this.points = Object.freeze([...points]);
    this.act = act;
    this.name = name;
    this.#key = key;
    this.formatPoint = format ?? ((x) => typeof x === "string" ? x : Array.isArray(x) ? `(${x.join(",")})` : String(x));
    this.#index = new Map(this.points.map((x, i) => [key(x), i]));
    if (this.#index.size !== this.points.length)
      throw new RangeError("two points have the same key");
    this.#build(check ?? group.order * points.length <= CHECK_LIMIT);
  }
  get degree() {
    return this.points.length;
  }
  pointIndex(x) {
    const i = this.#index.get(this.#key(x));
    if (i === undefined)
      throw new RangeError(`${this.formatPoint(x)} is not one of the points`);
    return i;
  }
  #build(check) {
    const G = this.group;
    const m = this.points.length;
    const genPerm = [...G.gens].map((s) => {
      const g = G.elements[s];
      const p = new Int32Array(m);
      this.points.forEach((x, i) => {
        const y = this.#index.get(this.#key(this.act(g, x)));
        if (y === undefined)
          throw new RangeError(`${G.format(g)} sends ${this.formatPoint(x)} outside the set of points`);
        p[i] = y;
      });
      if (new Set(p).size !== m)
        throw new RangeError(`${G.format(g)} does not act one-to-one, so this is not an action`);
      return p;
    });
    const perms = new Array(G.order);
    perms[0] = Int32Array.from({ length: m }, (_, i) => i);
    const { order, from, by } = G.spanningTree();
    for (const x of order) {
      if (x === 0)
        continue;
      const a = perms[from[x]];
      const s = genPerm[by[x]];
      const p = new Int32Array(m);
      for (let i = 0;i < m; i += 1)
        p[i] = a[s[i]];
      perms[x] = p;
    }
    for (let x = 0;x < G.order; x += 1) {
      for (let k = 0;k < G.gens.length; k += 1) {
        const y = G.mulIndex(x, G.gens[k]);
        const a = perms[x];
        const s = genPerm[k];
        const p = perms[y];
        for (let i = 0;i < m; i += 1)
          if (p[i] !== a[s[i]])
            throw new RangeError("act(gh, x) ≠ act(g, act(h, x)) somewhere, so this is not an action");
      }
    }
    if (check) {
      for (let g = 0;g < G.order; g += 1) {
        const p = perms[g];
        for (let i = 0;i < m; i += 1) {
          if (this.#index.get(this.#key(this.act(G.elements[g], this.points[i]))) !== p[i])
            throw new RangeError(`act disagrees with the group's multiplication at ${G.format(G.elements[g])}, so this is not an action`);
        }
      }
    }
    this.#perms = perms;
  }
  permutation(g) {
    return [...this.#perms[this.group.indexOf(g) < 0 ? this.#bad(g) : this.group.indexOf(g)]];
  }
  #bad(g) {
    throw new RangeError(`${g} is not in the group`);
  }
  permutationIndex(i) {
    return this.#perms[i];
  }
  apply(g, x) {
    return this.points[this.#perms[this.group.indexOf(g)][this.pointIndex(x)]];
  }
  orbit(x) {
    const start = this.pointIndex(x);
    const seen = new Uint8Array(this.points.length);
    seen[start] = 1;
    const list = [start];
    const gp = [...this.group.gens].map((s) => this.#perms[s]);
    for (let i = 0;i < list.length; i += 1)
      for (const p of gp) {
        const y = p[list[i]];
        if (!seen[y]) {
          seen[y] = 1;
          list.push(y);
        }
      }
    return list.map((i) => this.points[i]);
  }
  orbits() {
    const seen = new Uint8Array(this.points.length);
    const out = [];
    const gp = [...this.group.gens].map((s) => this.#perms[s]);
    for (let s = 0;s < this.points.length; s += 1) {
      if (seen[s])
        continue;
      seen[s] = 1;
      const list = [s];
      for (let i = 0;i < list.length; i += 1)
        for (const p of gp) {
          const y = p[list[i]];
          if (!seen[y]) {
            seen[y] = 1;
            list.push(y);
          }
        }
      out.push(list.map((i) => this.points[i]));
    }
    return out;
  }
  stabiliser(x) {
    const i = this.pointIndex(x);
    const list = [];
    for (let g = 0;g < this.group.order; g += 1)
      if (this.#perms[g][i] === i)
        list.push(g);
    return this.group.subgroupFromIndices(list);
  }
  stabilizer(x) {
    return this.stabiliser(x);
  }
  fixedPoints(g) {
    const p = this.#perms[this.group.indexOf(g)];
    if (!p)
      throw new RangeError(`${g} is not in the group`);
    return this.points.filter((_, i) => p[i] === i);
  }
  kernel() {
    const list = [];
    for (let g = 0;g < this.group.order; g += 1)
      if (this.#perms[g].every((y, i) => y === i))
        list.push(g);
    return this.group.subgroupFromIndices(list);
  }
  get isTransitive() {
    return this.points.length <= 1 || this.orbit(this.points[0]).length === this.points.length;
  }
  get isFaithful() {
    return this.kernel().order === 1;
  }
  get isFree() {
    for (let g = 1;g < this.group.order; g += 1)
      if (this.#perms[g].some((y, i) => y === i))
        return false;
    return true;
  }
  countOrbits() {
    const G = this.group;
    let total = 0n;
    const fix = new Int32Array(G.order);
    for (let g = 0;g < G.order; g += 1) {
      const p = this.#perms[g];
      let f = 0;
      for (let i = 0;i < p.length; i += 1)
        if (p[i] === i)
          f += 1;
      fix[g] = f;
      total += BigInt(f);
    }
    const q = new Rational(total, BigInt(G.order));
    if (q.denominator !== 1n)
      throw new Error("internal: Burnside's sum is not a multiple of |G|");
    const count = Number(q.numerator);
    const direct = this.orbits().length;
    if (count !== direct)
      throw new Error(`internal: Burnside gives ${count} orbits but ${direct} were found`);
    const byClass = G.conjugacyClasses().map((c) => ({ representative: c.representative, size: c.size, fixed: fix[c.indices[0]] }));
    return Object.freeze({ count, total, order: G.order, byClass, toString: () => `(1/${G.order})·(${byClass.map((c) => c.size === 1 ? `${c.fixed}` : `${c.size}·${c.fixed}`).join(" + ")}) = ${count}` });
  }
  toPermGroup() {
    return new PermGroup2([...this.group.gens].map((s) => [...this.#perms[s]]), this.points.length);
  }
  onSubsets(k) {
    const m = this.points.length;
    const subsets = [];
    const rec = (s, a) => {
      if (a.length === k) {
        subsets.push(a.slice());
        return;
      }
      for (let i = s;i < m; i += 1) {
        a.push(i);
        rec(i + 1, a);
        a.pop();
      }
    };
    rec(0, []);
    const pts = subsets.map((s) => s.map((i) => this.points[i]));
    const keyOf = (S) => S.map((x) => this.pointIndex(x)).sort((a, b) => a - b).join(",");
    return new Action2(this.group, pts, (g, S) => S.map((x) => this.apply(g, x)), { key: (S) => Array.isArray(S) ? keyOf(S) : String(S), format: (S) => `{${S.map((x) => this.formatPoint(x)).join(", ")}}`, name: `${this.name ?? "action"} on ${k}-subsets`, check: false });
  }
  onColourings(colours) {
    const names = typeof colours === "number" ? [...Array(colours).keys()] : [...colours];
    const k = names.length;
    const m = this.points.length;
    if (k ** m > POINT_LIMIT)
      throw new RangeError(`${k}^${m} colourings is too many to list; count them with discrete's countColourings(action.toPermGroup(), k) instead`);
    const pts = [];
    for (let v = 0;v < k ** m; v += 1) {
      const c = new Array(m);
      let t = v;
      for (let i = 0;i < m; i += 1) {
        c[i] = names[t % k];
        t = Math.floor(t / k);
      }
      pts.push(c);
    }
    const self = this;
    return new Action2(this.group, pts, (g, c) => {
      const p = self.#perms[self.group.indexOf(g)];
      const out = new Array(m);
      for (let i = 0;i < m; i += 1)
        out[p[i]] = c[i];
      return out;
    }, { key: (c) => c.join("\x01"), format: (c) => c.join(""), name: `${this.name ?? "action"} on ${k}-colourings`, check: false });
  }
  onColorings(colours) {
    return this.onColourings(colours);
  }
  toString() {
    return this.name ?? `an action of ${this.group} on ${this.points.length} points`;
  }
}
var action2 = (group, points, act, options) => new Action2(group, points, act, options);
var regularAction2 = (G) => new Action2(G, G.elements, (g, x) => G.mul(g, x), { key: (x) => G.key(x), format: (x) => G.format(x), name: `${G} acting on itself`, check: false });
var conjugationAction2 = (G) => new Action2(G, G.elements, (g, x) => G.conjugate(x, g), { key: (x) => G.key(x), format: (x) => G.format(x), name: `${G} by conjugation`, check: false });
function cosetAction2(G, H) {
  const cs = G.cosets(H);
  const of = new Int32Array(G.order);
  cs.forEach((c, i) => c.indices.forEach((x) => {
    of[x] = i;
  }));
  const pts = cs.map((_, i) => i);
  const act = (g, i) => of[G.mulIndex(G.indexOf(g), cs[i].indices[0])];
  const A = new Action2(G, pts, act, { format: (i) => `${G.format(cs[i].representative)}H`, name: `${G} on the cosets of a subgroup of order ${H.order}`, check: false });
  A.cosets = cs;
  return A;
}
var burnside2 = (A) => A.countOrbits();

// ../shelf/structures/src/named.js
var compose = (a, b) => b.map((x) => a[x]);
var range = (n) => [...Array(n).keys()];
var posInt = (n, what) => {
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError(`${what} must be a positive whole number, not ${n}`);
  return n;
};
function cyclic2(n) {
  posInt(n, "the order of a cyclic group");
  const G = Group2.generate({ generators: n > 1 ? [1] : [], identity: 0, mul: (a, b) => (a + b) % n, format: (k) => k === 0 ? "e" : k === 1 ? "a" : `a${sup(k)}`, name: `C${n}` });
  G.natural = action2(G, range(n), (k, x) => (x + k) % n, { name: `C${n} turning ${n} beads` });
  return G;
}
function dihedral2(n) {
  posInt(n, "the number of sides");
  const mul = ([a, f], [b, g]) => [((a + (f ? -b : b)) % n + n) % n, f ^ g];
  const fmt = ([k, f]) => k === 0 && !f ? "e" : `${k === 0 ? "" : k === 1 ? "r" : `r${sup(k)}`}${f ? "s" : ""}`;
  const G = Group2.generate({ generators: n > 1 ? [[1, 0], [0, 1]] : [[0, 1]], identity: [0, 0], mul, format: fmt, name: `D${n}` });
  G.natural = action2(G, range(n), ([k, f], x) => (((f ? -x : x) + k) % n + n) % n, { name: `D${n} on the vertices of a ${n}-gon` });
  return G;
}
function dicyclic2(n) {
  posInt(n, "n");
  const m = 2 * n;
  const md = (k) => (k % m + m) % m;
  const mul = ([p, f], [q, g]) => !f ? [md(p + q), g] : !g ? [md(p - q), 1] : [md(p - q + n), 0];
  const fmt = ([k, f]) => k === 0 && !f ? "e" : `${k === 0 ? "" : k === 1 ? "a" : `a${sup(k)}`}${f ? "x" : ""}`;
  return Group2.generate({ generators: [[1, 0], [0, 1]], identity: [0, 0], mul, format: fmt, name: n === 2 ? "Q8" : `Dic${n}` });
}
function quaternion2() {
  const G = dicyclic2(2);
  const names = { "0,0": "1", "1,0": "i", "2,0": "−1", "3,0": "−i", "0,1": "j", "1,1": "k", "2,1": "−j", "3,1": "−k" };
  const H = Group2.generate({ generators: G.generators, identity: [0, 0], mul: (a, b) => G.mul(a, b), format: (x) => names[x.join()], name: "Q8", labels: { "-1": [2, 0], "-i": [3, 0], "-j": [2, 1], "-k": [3, 1] } });
  return H;
}
var kleinFour2 = () => directProduct2(cyclic2(2), cyclic2(2), { name: "V4" });
function permutationGroup2(generators, n, { name = null, maxOrder } = {}) {
  if (generators instanceof PermGroup2)
    return permutationGroup2(generators.generators, generators.degree, { name, maxOrder });
  if (n === undefined)
    n = Math.max(...generators.map((g) => Array.isArray(g) ? g.length : Math.max(0, ...[...String(g).matchAll(/\d+/g)].map((m) => Number(m[0])))));
  posInt(n, "the degree");
  const gens = generators.map((g) => Array.isArray(g) ? [...g] : fromCycles2(g, n));
  for (const g of gens)
    if (g.length !== n || [...g].sort((a, b) => a - b).some((x, i) => x !== i))
      throw new RangeError(`[${g}] is not a permutation of ${n} points`);
  const G = Group2.generate({ generators: gens, identity: range(n), mul: compose, key: (p) => Array.isArray(p) ? p.join(",") : typeof p === "string" ? p.startsWith("(") ? fromCycles2(p, n).join(",") : p : String(p), format: cycleString2, name, maxOrder });
  G.degree = n;
  G.natural = action2(G, range(n).map((i) => i + 1), (p, x) => p[x - 1] + 1, { name: `${G} on ${n} points` });
  G.toPermGroup = () => new PermGroup2(G.generators, n);
  return G;
}
function symmetric2(n) {
  posInt(n, "n");
  const gens = n === 1 ? [] : n === 2 ? ["(1 2)"] : ["(1 2)", `(${range(n).map((i) => i + 1).join(" ")})`];
  return permutationGroup2(gens, n, { name: `S${n}` });
}
function alternating2(n) {
  posInt(n, "n");
  const gens = range(n).slice(2).map((i) => `(1 2 ${i + 1})`);
  return permutationGroup2(gens, n, { name: `A${n}` });
}
var fromPermGroup2 = (P, options) => permutationGroup2(P.generators, P.degree, options);
function primitiveRoot(p) {
  for (let g = 1;g < p; g += 1) {
    let x = g;
    let k = 1;
    while (x !== 1) {
      x = x * g % p;
      k += 1;
    }
    if (k === p - 1)
      return g;
  }
  return 1;
}
var matMul = (p) => (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => (s + a * B[k][j]) % p, 0)));
var ident = (n) => range(n).map((i) => range(n).map((j) => i === j ? 1 : 0));
var fmtMat = (A) => `[${A.map((r) => r.join(" ")).join("; ")}]`;
function checkField(n, p) {
  posInt(n, "the matrix size");
  if (!isPrime(p))
    throw new RangeError(`matrix groups here are over F_p for a prime p, and ${p} is not prime`);
  if (p > 46340)
    throw new RangeError("p is too large for exact arithmetic with JavaScript numbers");
}
function transvections(n) {
  const out = [];
  for (let i = 0;i < n; i += 1)
    for (let j = 0;j < n; j += 1) {
      if (i === j)
        continue;
      const T = ident(n);
      T[i][j] = 1;
      out.push(T);
    }
  return out;
}
function matrixGroup2(generators, p, { name = null, maxOrder } = {}) {
  const n = generators[0]?.length ?? 1;
  checkField(n, p);
  const gens = generators.map((A) => A.map((r) => r.map((x) => (Number(x) % p + p) % p)));
  const G = Group2.generate({ generators: gens, identity: ident(n), mul: matMul(p), key: (A) => Array.isArray(A) ? A.map((r) => r.join(",")).join(";") : String(A), format: fmtMat, name, maxOrder });
  const vectors = [];
  for (let v = 0;v < p ** n; v += 1)
    vectors.push(range(n).map((i) => Math.floor(v / p ** i) % p));
  G.natural = action2(G, vectors, (A, v) => A.map((row) => row.reduce((s, a, k) => (s + a * v[k]) % p, 0)), { name: `${G} on F${p}^${n}` });
  G.field = { p, n };
  return G;
}
function GL2(n, p) {
  checkField(n, p);
  const D = ident(n);
  D[0][0] = primitiveRoot(p);
  return matrixGroup2([...transvections(n), ...p > 2 ? [D] : []], p, { name: `GL(${n},${p})` });
}
function SL2(n, p) {
  checkField(n, p);
  return matrixGroup2(n === 1 ? [[[1]]] : transvections(n), p, { name: `SL(${n},${p})` });
}
function PSL2(n, p) {
  const S = SL2(n, p);
  const Z = S.centre();
  Z.name = "Z";
  return S.quotient(Z, { name: `PSL(${n},${p})` });
}
function heisenberg2(p) {
  checkField(3, p);
  return matrixGroup2([[[1, 1, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 1], [0, 0, 1]]], p, { name: `Heis(${p})` });
}
function directProduct2(...groups) {
  let opts = {};
  if (groups.length && !(groups[groups.length - 1] instanceof Group2))
    opts = groups.pop();
  if (!groups.length)
    throw new RangeError("a direct product needs at least one group");
  const k = groups.length;
  const gens = [];
  groups.forEach((G, i) => {
    for (const g of G.generators)
      gens.push(groups.map((H, j) => j === i ? g : H.identity));
  });
  const name = opts.name ?? (groups.every((G) => G.name) ? groups.map((G) => /[×⋊]/.test(G.name) ? `(${G.name})` : G.name).join(" × ") : null);
  const P = Group2.generate({
    generators: gens,
    identity: groups.map((G) => G.identity),
    mul: (a, b) => groups.map((G, i) => G.mul(a[i], b[i])),
    key: (t) => Array.isArray(t) && t.length === k ? t.map((x, i) => groups[i].key(x)).join("|") : defaultKey(t),
    format: (t) => `(${t.map((x, i) => groups[i].format(x)).join(", ")})`,
    name
  });
  P.factors = groups;
  return P;
}
function semidirectProduct2(N, H, act, { name = null } = {}) {
  const maps = H.elements.map((h) => {
    const f = act(h);
    const m = N.elements.map((x) => {
      const i = N.indexOf(f(x));
      if (i < 0)
        throw new RangeError(`act(${H.format(h)}) sends ${N.format(x)} outside N`);
      return i;
    });
    if (new Set(m).size !== N.order)
      throw new RangeError(`act(${H.format(h)}) is not one-to-one on N`);
    for (let a = 0;a < N.order; a += 1)
      for (const b of N.gens) {
        if (m[N.mulIndex(a, b)] !== N.mulIndex(m[a], m[b]))
          throw new RangeError(`act(${H.format(h)}) is not a homomorphism of N`);
      }
    return m;
  });
  for (let h1 = 0;h1 < H.order; h1 += 1)
    for (const h2 of H.gens) {
      const m12 = maps[H.mulIndex(h1, h2)];
      for (const x of N.gens)
        if (m12[x] !== maps[h1][maps[h2][x]])
          throw new RangeError("act is not a homomorphism from H to Aut(N)");
    }
  const mul = ([n1, h1], [n2, h2]) => {
    const i1 = H.indexOf(h1);
    const n2i = maps[i1][N.indexOf(n2)];
    return [N.elements[N.mulIndex(N.indexOf(n1), n2i)], H.elements[H.mulIndex(i1, H.indexOf(h2))]];
  };
  const gens = [...N.generators.map((x) => [x, H.identity]), ...H.generators.map((h) => [N.identity, h])];
  return Group2.generate({
    generators: gens,
    identity: [N.identity, H.identity],
    mul,
    key: (t) => Array.isArray(t) && t.length === 2 ? `${N.key(t[0])}|${H.key(t[1])}` : defaultKey(t),
    format: ([n, h]) => `(${N.format(n)}, ${H.format(h)})`,
    name: name ?? (N.name && H.name ? `${N.name} ⋊ ${H.name}` : null)
  });
}
function metacyclic2(m, k, r, { name = null } = {}) {
  let rk = 1;
  for (let i = 0;i < k; i += 1)
    rk = rk * r % m;
  if (rk !== 1 % m)
    throw new RangeError(`${r}^${k} is not 1 mod ${m}, so this is not an action`);
  const pw = (h) => {
    let t = 1;
    for (let i = 0;i < h; i += 1)
      t = t * r % m;
    return t;
  };
  const G = semidirectProduct2(cyclic2(m), cyclic2(k), (h) => (x) => x * pw(h) % m, { name: name ?? `C${m} ⋊ C${k}` });
  return G;
}

// ../shelf/structures/src/smith.js
var absB = (a) => a < 0n ? -a : a;
var ZZ2 = Object.freeze({
  name: "Z",
  zero: 0n,
  one: 1n,
  from: (x) => {
    if (typeof x === "bigint")
      return x;
    if (typeof x === "number" && Number.isInteger(x))
      return BigInt(x);
    if (typeof x === "string" && /^\s*-?\d+\s*$/.test(x))
      return BigInt(x.trim());
    if (x && typeof x.numerator === "bigint" && x.denominator === 1n)
      return x.numerator;
    throw new TypeError(`${x} is not a whole number`);
  },
  isZero: (a) => a === 0n,
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  neg: (a) => -a,
  divmod: (a, b) => {
    let q = a / b;
    let r = a - q * b;
    if (r < 0n) {
      r += absB(b);
      q = (a - r) / b;
    }
    return { quotient: q, remainder: r };
  },
  norm: (a) => absB(a),
  unit: (a) => a < 0n ? { u: -1n, inv: -1n } : { u: 1n, inv: 1n },
  equals: (a, b) => a === b,
  format: (a) => String(a)
});
function polynomialDomain2(v = "x", options = {}) {
  const R = ring2(v, options);
  return Object.freeze({
    name: `${R.field?.name ?? "Q"}[${R.vars[0]}]`,
    ring: R,
    zero: R.zero,
    one: R.one,
    from: (x) => R.from(x),
    isZero: (a) => a.isZero(),
    add: (a, b) => a.add(b),
    sub: (a, b) => a.sub(b),
    mul: (a, b) => a.mul(b),
    neg: (a) => a.neg(),
    divmod: (a, b) => a.divmod(b),
    norm: (a) => a.isZero() ? -1 : a.degree(),
    unit: (a) => {
      if (a.isZero())
        return { u: R.one, inv: R.one };
      const c = R._coeff(a.leadingCoefficient());
      return { u: R.one._scale(R.K.inv(c)), inv: R.one._scale(c) };
    },
    equals: (a, b) => a.equals(b),
    format: (a) => String(a)
  });
}
var less = (D, a, b) => {
  const x = D.norm(a);
  const y = D.norm(b);
  return x < y;
};
function smithForm2(A0, domain = ZZ2) {
  const R = domain;
  const m = A0.length;
  const n = m ? A0[0].length : 0;
  if (A0.some((r) => r.length !== n))
    throw new RangeError("the rows have different lengths");
  const A = A0.map((r) => r.map((x) => R.from(x)));
  const id = (k) => Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => i === j ? R.one : R.zero));
  const U = id(m);
  const V = id(n);
  const Vinv = id(n);
  const swapRows = (i, j) => {
    [A[i], A[j]] = [A[j], A[i]];
    [U[i], U[j]] = [U[j], U[i]];
  };
  const addRow = (i, j, q) => {
    for (let k = 0;k < n; k += 1)
      A[i][k] = R.add(A[i][k], R.mul(q, A[j][k]));
    for (let k = 0;k < m; k += 1)
      U[i][k] = R.add(U[i][k], R.mul(q, U[j][k]));
  };
  const scaleRow = (i, u) => {
    for (let k = 0;k < n; k += 1)
      A[i][k] = R.mul(u, A[i][k]);
    for (let k = 0;k < m; k += 1)
      U[i][k] = R.mul(u, U[i][k]);
  };
  const swapCols = (i, j) => {
    for (const M of [A, V])
      for (const row of M)
        [row[i], row[j]] = [row[j], row[i]];
    [Vinv[i], Vinv[j]] = [Vinv[j], Vinv[i]];
  };
  const addCol = (i, j, q) => {
    for (const M of [A, V])
      for (const row of M)
        row[i] = R.add(row[i], R.mul(q, row[j]));
    for (let k = 0;k < n; k += 1)
      Vinv[j][k] = R.sub(Vinv[j][k], R.mul(q, Vinv[i][k]));
  };
  const t0 = Math.min(m, n);
  let t = 0;
  for (;t < t0; t += 1) {
    for (;; ) {
      let best = null;
      for (let i = t;i < m; i += 1)
        for (let j = t;j < n; j += 1) {
          if (R.isZero(A[i][j]))
            continue;
          if (!best || less(R, A[i][j], A[best[0]][best[1]]))
            best = [i, j];
        }
      if (!best)
        break;
      if (best[0] !== t)
        swapRows(t, best[0]);
      if (best[1] !== t)
        swapCols(t, best[1]);
      const p = A[t][t];
      let clean = true;
      for (let i = t + 1;i < m; i += 1) {
        if (R.isZero(A[i][t]))
          continue;
        const { quotient } = R.divmod(A[i][t], p);
        addRow(i, t, R.neg(quotient));
        if (!R.isZero(A[i][t]))
          clean = false;
      }
      for (let j = t + 1;j < n; j += 1) {
        if (R.isZero(A[t][j]))
          continue;
        const { quotient } = R.divmod(A[t][j], p);
        addCol(j, t, R.neg(quotient));
        if (!R.isZero(A[t][j]))
          clean = false;
      }
      if (!clean)
        continue;
      let bad = -1;
      for (let i = t + 1;i < m && bad < 0; i += 1)
        for (let j = t + 1;j < n; j += 1) {
          if (!R.isZero(R.divmod(A[i][j], p).remainder)) {
            bad = i;
            break;
          }
        }
      if (bad < 0)
        break;
      addRow(t, bad, R.one);
    }
    if (R.isZero(A[t][t]))
      break;
    const { u } = R.unit(A[t][t]);
    if (!R.equals(u, R.one))
      scaleRow(t, u);
  }
  const diagonal = [];
  for (let i = 0;i < t0; i += 1)
    diagonal.push(A[i][i]);
  const rank = diagonal.filter((d) => !R.isZero(d)).length;
  return Object.freeze({ D: A, U, V, Vinv, diagonal, rank, domain: R });
}

// ../shelf/structures/src/abelian.js
var big = (x) => ZZ2.from(x);
var fmt = (d) => d === 0n ? "Z" : `Z/${d}`;

class AbelianGroup2 {
  constructor(invariants, rank = 0, { generators = null, names = null } = {}) {
    const inv = invariants.map(big);
    for (let i = 0;i < inv.length; i += 1) {
      if (inv[i] <= 1n)
        throw new RangeError("invariant factors are whole numbers above 1");
      if (i && inv[i] % inv[i - 1] !== 0n)
        throw new RangeError(`invariant factors must divide each other: ${inv[i - 1]} does not divide ${inv[i]}`);
    }
    this.invariants = Object.freeze(inv);
    this.rank = rank;
    this.generators = generators;
    this.names = names;
    Object.freeze(this);
  }
  get order() {
    return this.rank ? null : this.invariants.reduce((a, b) => a * b, 1n);
  }
  get isFinite() {
    return this.rank === 0;
  }
  get isTrivial() {
    return this.rank === 0 && this.invariants.length === 0;
  }
  get isCyclic() {
    return this.invariants.length + this.rank <= 1;
  }
  get torsion() {
    return new AbelianGroup2(this.invariants, 0);
  }
  get exponent() {
    return this.invariants.length ? this.invariants[this.invariants.length - 1] : 1n;
  }
  get elementaryDivisors() {
    const out = [];
    for (const d of this.invariants) {
      for (const [p, k] of factorInt(Number(d)))
        out.push({ p: BigInt(p), power: k, order: BigInt(p) ** BigInt(k) });
    }
    return out.sort((a, b) => a.p === b.p ? a.power - b.power : a.p < b.p ? -1 : 1);
  }
  equals(H) {
    return H.rank === this.rank && H.invariants.length === this.invariants.length && H.invariants.every((d, i) => d === this.invariants[i]);
  }
  times(H) {
    const ed = [...this.elementaryDivisors, ...H.elementaryDivisors].map((e) => e.order);
    return fromElementaryDivisors(ed, this.rank + H.rank);
  }
  toGroup() {
    if (!this.isFinite)
      throw new RangeError("an infinite group cannot be listed");
    if (!this.invariants.length)
      return cyclic2(1);
    const cs = this.invariants.map((d) => cyclic2(Number(d)));
    return cs.length === 1 ? cs[0] : directProduct2(...cs, { name: this.toString() });
  }
  toString({ primary = false, additive = false } = {}) {
    const parts = primary ? this.elementaryDivisors.map((e) => fmt(e.order)) : this.invariants.map(fmt);
    if (this.rank)
      parts.push(this.rank === 1 ? "Z" : `Z^${this.rank}`);
    return parts.length ? parts.join(additive ? " ⊕ " : " × ") : additive ? "0" : "1";
  }
}
var abelianGroup2 = (invariants = [], rank = 0) => new AbelianGroup2(invariants.map(big).filter((d) => d !== 1n), rank);
function cyclicProduct2(orders, rank = 0) {
  const o = orders.map(big);
  if (o.some((d) => d < 0n))
    throw new RangeError("orders are whole numbers ≥ 0 (0 for Z)");
  const rows = [];
  o.forEach((d, i) => {
    if (d !== 0n)
      rows.push(o.map((_, j) => i === j ? d : 0n));
  });
  return fromRelations2(rows, o.length, rank);
}
function fromElementaryDivisors(orders, rank) {
  const byP = new Map;
  for (const q of orders) {
    for (const [p] of factorInt(Number(q))) {
      if (!byP.has(p))
        byP.set(p, []);
      byP.get(p).push(q);
    }
  }
  let k = 0;
  for (const l of byP.values()) {
    l.sort((a, b) => a < b ? -1 : 1);
    k = Math.max(k, l.length);
  }
  const inv = Array(k).fill(1n);
  for (const l of byP.values())
    l.forEach((q, i) => {
      inv[k - l.length + i] *= q;
    });
  return new AbelianGroup2(inv.filter((d) => d !== 1n), rank);
}
function fromRelations2(relations, n = relations[0]?.length ?? 0, extraRank = 0) {
  const rows = relations.length ? relations.map((r) => {
    if (r.length !== n)
      throw new RangeError(`each relation needs ${n} entries`);
    return r.map(big);
  }) : [Array(n).fill(0n)];
  const S = smithForm2(rows, ZZ2);
  const d = [...S.diagonal];
  while (d.length < n)
    d.push(0n);
  const invariants = [];
  const gens = [];
  let rank = extraRank;
  d.forEach((di, i) => {
    if (di === 1n)
      return;
    if (di === 0n)
      rank += 1;
    else
      invariants.push(di);
    gens.push({ order: di === 0n ? null : di, vector: S.Vinv[i] });
  });
  gens.sort((a, b) => (a.order === null) - (b.order === null));
  return new AbelianGroup2(invariants, rank, { generators: gens });
}
function abelianGroups2(n) {
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError("n must be a positive whole number");
  const parts = (a, max = a) => {
    if (a === 0)
      return [[]];
    const out = [];
    for (let k = Math.min(a, max);k >= 1; k -= 1)
      for (const rest of parts(a - k, k))
        out.push([k, ...rest]);
    return out;
  };
  let choices = [[]];
  for (const [p, a] of factorInt(n)) {
    const next = [];
    for (const c of choices)
      for (const lam of parts(a))
        next.push([...c, ...lam.map((k) => BigInt(p) ** BigInt(k))]);
    choices = next;
  }
  return choices.map((orders) => fromElementaryDivisors(orders, 0));
}

// ../shelf/structures/src/presentation.js
var SUPER = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
function reduceWord2(w) {
  const out = [];
  for (const x of w) {
    if (out.length && out[out.length - 1] === -x)
      out.pop();
    else
      out.push(x);
  }
  return out;
}
var invertWord2 = (w) => w.map((x) => -x).reverse();
function cyclicallyReduce(w) {
  let r = reduceWord2(w);
  while (r.length > 1 && r[0] === -r[r.length - 1])
    r = r.slice(1, -1);
  return r;
}
function formatWord2(w, names, { plain = false } = {}) {
  if (!w.length)
    return "e";
  const parts = [];
  let i = 0;
  while (i < w.length) {
    let j = i;
    while (j < w.length && w[j] === w[i])
      j += 1;
    const k = (j - i) * Math.sign(w[i]);
    const name = names[Math.abs(w[i]) - 1];
    parts.push(k === 1 ? name : plain ? `${name}^${k}` : `${name}${sup(k)}`);
    i = j;
  }
  return parts.join(plain ? "*" : "");
}
function parseWord2(text, names) {
  const src = String(text).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^${m.split("").map((c) => SUPER[c]).join("")}`).replace(/−/g, "-");
  const sorted = names.map((n, i) => [n, i]).sort((a, b) => b[0].length - a[0].length);
  let pos = 0;
  const peek = () => src[pos];
  const skip = () => {
    while (pos < src.length && /[\s*·]/.test(src[pos]))
      pos += 1;
  };
  const power = () => {
    skip();
    if (peek() !== "^")
      return 1;
    pos += 1;
    skip();
    const m = /^\(?\s*(-?\d+)\s*\)?/.exec(src.slice(pos));
    if (!m)
      throw new SyntaxError(`a whole-number power is needed at "${src.slice(pos)}"`);
    pos += m[0].length;
    return Number(m[1]);
  };
  const pw = (w, k) => {
    const base = k < 0 ? invertWord2(w) : w;
    const out = [];
    for (let i = 0;i < Math.abs(k); i += 1)
      out.push(...base);
    return out;
  };
  const atom = () => {
    skip();
    const c = peek();
    if (c === "(") {
      pos += 1;
      const w = seq();
      skip();
      if (peek() !== ")")
        throw new SyntaxError("a ( is not closed");
      pos += 1;
      return w;
    }
    if (c === "[") {
      pos += 1;
      const a = seq();
      skip();
      if (peek() !== ",")
        throw new SyntaxError("a commutator [x, y] needs a comma");
      pos += 1;
      const b = seq();
      skip();
      if (peek() !== "]")
        throw new SyntaxError("a [ is not closed");
      pos += 1;
      return [...invertWord2(a), ...invertWord2(b), ...a, ...b];
    }
    if (c === "1" || c === "e" && !names.includes("e")) {
      if (c === "1" || !/[A-Za-z0-9_]/.test(src[pos + 1] ?? "")) {
        pos += 1;
        return [];
      }
    }
    for (const [n, i] of sorted)
      if (src.startsWith(n, pos)) {
        pos += n.length;
        return [i + 1];
      }
    if (c && c !== c.toLowerCase()) {
      const i = names.indexOf(c.toLowerCase());
      if (i >= 0) {
        pos += 1;
        return [-(i + 1)];
      }
    }
    throw new SyntaxError(`unknown generator at "${src.slice(pos)}" (generators: ${names.join(", ")})`);
  };
  const seq = () => {
    const out = [];
    for (;; ) {
      skip();
      const c = peek();
      if (c === undefined || c === ")" || c === "]" || c === "," || c === "=")
        return out;
      const w = atom();
      out.push(...pw(w, power()));
    }
  };
  const w = seq();
  skip();
  if (pos < src.length)
    throw new SyntaxError(`could not read "${src.slice(pos)}"`);
  return reduceWord2(w);
}
var splitTop = (s, sep) => {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[")
      depth += 1;
    if (ch === ")" || ch === "]")
      depth -= 1;
    if (ch === sep && depth === 0) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
};

class Presentation2 {
  constructor(generators, relators = []) {
    if (new Set(generators).size !== generators.length)
      throw new RangeError("two generators have the same name");
    this.generators = Object.freeze([...generators]);
    this.relators = Object.freeze(relators.map((r) => Object.freeze(this.#relator(r))).filter((w) => w.length));
    Object.freeze(this);
  }
  #relator(r) {
    if (Array.isArray(r))
      return cyclicallyReduce(r);
    const sides = String(r).split("=");
    if (sides.length > 2)
      throw new SyntaxError(`${r}: one = at most`);
    const lhs = parseWord2(sides[0], this.generators);
    const rhs = sides.length === 2 ? parseWord2(sides[1], this.generators) : [];
    return cyclicallyReduce([...lhs, ...invertWord2(rhs)]);
  }
  word(text) {
    return Array.isArray(text) ? reduceWord2(text) : parseWord2(text, this.generators);
  }
  formatWord(w, options) {
    return formatWord2(w, this.generators, options);
  }
  enumerate(H = [], { maxCosets = 500000 } = {}) {
    return enumerate(this.generators.length, this.relators, H.map((h) => this.word(h)), maxCosets, this.generators);
  }
  index(H = [], options) {
    return this.enumerate(H, options).index;
  }
  order(options) {
    return this.enumerate([], options).index;
  }
  toGroup({ maxCosets, name = null } = {}) {
    const T = this.enumerate([], { maxCosets });
    if (T.index > 20000)
      throw new RangeError(`order ${T.index} is too large to list`);
    const perms = this.generators.map((_, g) => T.table.map((row) => row[g]));
    const reps = T.representatives;
    const compose = (a, b) => a.map((x) => b[x]);
    const id = reps.map((_, i) => i);
    const G = Group2.generate({
      generators: perms,
      identity: id,
      mul: compose,
      key: (p) => Array.isArray(p) ? p.join(",") : String(p),
      format: (p) => this.formatWord(reps[p[0]]),
      name: name ?? this.toString(),
      labels: Object.fromEntries(reps.map((w, i) => [this.formatWord(w, { plain: true }), T.elementPermutation(i)]))
    });
    G.presentation = this;
    G.fromWord = (w) => T.elementPermutation(T.cosetOfWord(this.word(w)));
    return G;
  }
  abelianInvariants() {
    const n = this.generators.length;
    const rows = this.relators.map((w) => {
      const v = Array(n).fill(0n);
      for (const x of w)
        v[Math.abs(x) - 1] += x > 0 ? 1n : -1n;
      return v;
    });
    return fromRelations2(rows, n);
  }
  toString() {
    return `⟨${this.generators.join(", ")} | ${this.relators.map((w) => this.formatWord(w)).join(", ")}⟩`;
  }
}
function presentation2(gens, relators) {
  if (relators === undefined && typeof gens === "string") {
    const t = gens.trim().replace(/^[⟨<]\s*/, "").replace(/\s*[⟩>]$/, "");
    const [g, r = ""] = t.split("|");
    const names = g.split(",").map((s) => s.trim()).filter(Boolean);
    return new Presentation2(names, splitTop(r, ","));
  }
  return new Presentation2(typeof gens === "string" ? gens.split(",").map((s) => s.trim()) : gens, relators ?? []);
}
function enumerate(k, relators, subgroup, maxCosets, names) {
  const cols = 2 * k;
  const colOf = (x) => x > 0 ? 2 * (x - 1) : 2 * (-x - 1) + 1;
  const rels = relators.map((w) => w.map(colOf));
  const subs = subgroup.map((w) => w.map(colOf));
  let cap = 1024;
  let T = new Int32Array(cap * cols).fill(-1);
  let parent = new Int32Array(cap);
  let n = 1;
  parent[0] = 0;
  let total = 1;
  const grow = () => {
    const c2 = cap * 2;
    const T2 = new Int32Array(c2 * cols).fill(-1);
    T2.set(T);
    const p2 = new Int32Array(c2);
    p2.set(parent);
    T = T2;
    parent = p2;
    cap = c2;
  };
  const define = (c, x) => {
    if (total >= maxCosets)
      throw new RangeError(`coset enumeration stopped after ${maxCosets} cosets: the index may be infinite, or larger than maxCosets`);
    if (n >= cap)
      grow();
    const d = n;
    n += 1;
    total += 1;
    parent[d] = d;
    T[d * cols + x] = -1;
    for (let j = 0;j < cols; j += 1)
      T[d * cols + j] = -1;
    T[c * cols + x] = d;
    T[d * cols + (x ^ 1)] = c;
  };
  const rep = (c) => {
    let r = c;
    while (parent[r] !== r)
      r = parent[r];
    while (parent[c] !== r) {
      const nx = parent[c];
      parent[c] = r;
      c = nx;
    }
    return r;
  };
  const queue = [];
  const merge = (a, b) => {
    a = rep(a);
    b = rep(b);
    if (a === b)
      return;
    if (a > b)
      [a, b] = [b, a];
    parent[b] = a;
    queue.push(b);
  };
  const coincidence = (a, b) => {
    merge(a, b);
    while (queue.length) {
      const g = queue.shift();
      for (let x = 0;x < cols; x += 1) {
        const d = T[g * cols + x];
        if (d < 0)
          continue;
        T[d * cols + (x ^ 1)] = -1;
        const mu = rep(g);
        const nu = rep(d);
        if (T[mu * cols + x] >= 0)
          merge(nu, T[mu * cols + x]);
        else if (T[nu * cols + (x ^ 1)] >= 0)
          merge(mu, T[nu * cols + (x ^ 1)]);
        else {
          T[mu * cols + x] = nu;
          T[nu * cols + (x ^ 1)] = mu;
        }
      }
      total -= 1;
    }
  };
  const live = (c) => parent[c] === c;
  const scanAndFill = (c, w) => {
    const r = w.length;
    let f = c;
    let i = 0;
    let b = c;
    let j = r - 1;
    for (;; ) {
      while (i <= j && T[f * cols + w[i]] >= 0) {
        f = T[f * cols + w[i]];
        i += 1;
      }
      if (i > j) {
        if (f !== b)
          coincidence(f, b);
        return;
      }
      while (j >= i && T[b * cols + (w[j] ^ 1)] >= 0) {
        b = T[b * cols + (w[j] ^ 1)];
        j -= 1;
      }
      if (j < i) {
        coincidence(f, b);
        return;
      }
      if (i === j) {
        T[f * cols + w[i]] = b;
        T[b * cols + (w[i] ^ 1)] = f;
        return;
      }
      define(f, w[i]);
    }
  };
  for (const h of subs)
    if (h.length)
      scanAndFill(0, h);
  for (let a = 0;a < n; a += 1) {
    for (const w of rels) {
      if (!live(a))
        break;
      scanAndFill(a, w);
    }
    if (!live(a))
      continue;
    for (let x = 0;x < cols; x += 1)
      if (T[a * cols + x] < 0)
        define(a, x);
  }
  const order = new Int32Array(n).fill(-1);
  const list = [0];
  order[0] = 0;
  const repWord = [[]];
  for (let i = 0;i < list.length; i += 1) {
    const c = list[i];
    for (let x = 0;x < cols; x += 1) {
      const d = T[c * cols + x];
      if (d < 0 || order[d] >= 0)
        continue;
      order[d] = list.length;
      list.push(d);
      repWord.push([...repWord[i], x % 2 ? -(x >> 1) - 1 : (x >> 1) + 1]);
    }
  }
  const index = list.length;
  const table = list.map((c) => Array.from({ length: k }, (_, g) => order[T[c * cols + 2 * g]]));
  const inverseTable = list.map((c) => Array.from({ length: k }, (_, g) => order[T[c * cols + 2 * g + 1]]));
  for (const row of table)
    if (row.some((x) => x < 0))
      throw new Error("internal: coset table not complete");
  const cosetOfWord = (w) => {
    let c = 0;
    for (const x of w)
      c = x > 0 ? table[c][x - 1] : inverseTable[c][-x - 1];
    return c;
  };
  return Object.freeze({
    index,
    table,
    inverseTable,
    representatives: repWord,
    defined: n,
    cosetOfWord,
    elementPermutation: (i) => table.map((_, j) => walk(j, repWord[i])),
    toString: () => `${index} cosets; generators act by
${names.map((nm, g) => `${nm}: ${table.map((r) => r[g]).join(" ")}`).join(`
`)}`
  });
  function walk(c, w) {
    for (const x of w)
      c = x > 0 ? table[c][x - 1] : inverseTable[c][-x - 1];
    return c;
  }
}
function presentationOf2(G, { names = null } = {}) {
  const k = G.gens.length;
  const nm = names ?? (k <= 26 ? Array.from({ length: k }, (_, i) => String.fromCharCode(97 + i)) : Array.from({ length: k }, (_, i) => `g${i + 1}`));
  const { order, from, by } = G.spanningTree();
  const word = new Array(G.order);
  word[0] = [];
  for (const x of order)
    if (x !== 0)
      word[x] = [...word[from[x]], by[x] + 1];
  const rels = [];
  const seen = new Set;
  for (let x = 0;x < G.order; x += 1)
    for (let s = 0;s < k; s += 1) {
      const y = G.mulIndex(x, G.gens[s]);
      if (from[y] === x && by[y] === s)
        continue;
      const w = cyclicallyReduce([...word[x], s + 1, ...invertWord2(word[y])]);
      if (!w.length)
        continue;
      const key = w.join(",");
      if (seen.has(key))
        continue;
      seen.add(key);
      rels.push(w);
    }
  return new Presentation2(nm, rels);
}

// ../shelf/structures/src/chain.js
var big2 = (x) => ZZ2.from(x);
var isPrime2 = (p) => {
  if (p < 2n)
    return false;
  for (let d = 2n;d * d <= p; d += 1n)
    if (p % d === 0n)
      return false;
  return true;
};

class FieldHomology {
  constructor(field, dimension) {
    this.field = field;
    this.dimension = dimension;
    Object.freeze(this);
  }
  get rank() {
    return this.dimension;
  }
  get isTrivial() {
    return this.dimension === 0;
  }
  toString() {
    if (!this.dimension)
      return "0";
    const F = this.field === "Q" ? "Q" : `(${this.field})`;
    return this.dimension === 1 ? this.field : `${F}^${this.dimension}`;
  }
}

class ChainComplex2 {
  constructor(boundaries, { sizes = null, check = true } = {}) {
    if (!Array.isArray(boundaries))
      throw new TypeError("chainComplex needs a list of boundary matrices [∂1, ∂2, ...]");
    const mats = boundaries.map((M) => M.map((row) => row.map(big2)));
    const top = Math.max(mats.length, sizes ? sizes.length - 1 : 0);
    const cols = (M) => M && M.length ? M[0].length : null;
    const n = [];
    for (let k = 0;k <= top; k += 1) {
      const given = sizes ? sizes[k] ?? null : null;
      const below = k >= 1 ? cols(mats[k - 1]) : null;
      const above = mats[k] && mats[k].length ? mats[k].length : null;
      const nk = given ?? below ?? above ?? (k === 0 && mats[0] ? 0 : null);
      if (nk === null)
        throw new RangeError(`the number of ${k}-cells cannot be read from empty matrices: pass { sizes }`);
      for (const v of [below, above])
        if (v !== null && v !== nk)
          throw new RangeError(`C_${k} has ${nk} cells from one matrix and ${v} from another`);
      n.push(nk);
    }
    for (let k = 1;k <= mats.length; k += 1) {
      const M = mats[k - 1];
      if (M.some((r) => r.length !== M[0].length))
        throw new RangeError(`the rows of ∂${k} have different lengths`);
      if (M.length && M.length !== n[k - 1])
        throw new RangeError(`∂${k} needs ${n[k - 1]} rows (one per ${k - 1}-cell), not ${M.length}`);
      if (!M.length && n[k - 1] && n[k])
        throw new RangeError(`∂${k} is empty but there are ${n[k - 1]} ${k - 1}-cells and ${n[k]} ${k}-cells`);
    }
    this.sizes = Object.freeze(n);
    this.dimension = n.length - 1;
    this.boundaries = Object.freeze(n.slice(1).map((nk, i) => {
      const M = mats[i];
      if (M && M.length && M[0].length)
        return Object.freeze(M.map((r) => Object.freeze(r)));
      return Object.freeze(Array.from({ length: n[i] }, () => Object.freeze(Array(nk).fill(0n))));
    }));
    if (check) {
      for (let k = 2;k <= this.dimension; k += 1) {
        const A = this.boundaries[k - 2];
        const B = this.boundaries[k - 1];
        for (let i = 0;i < A.length; i += 1)
          for (let j = 0;j < n[k]; j += 1) {
            let s = 0n;
            for (let t = 0;t < n[k - 1]; t += 1)
              s += A[i][t] * B[t][j];
            if (s !== 0n)
              throw new RangeError(`not a chain complex: ∂${k - 1}∘∂${k} is not zero (entry ${i + 1}, ${j + 1} is ${s})`);
          }
      }
    }
    this._smith = new Map;
    Object.freeze(this);
  }
  boundary(k) {
    if (k >= 1 && k <= this.dimension)
      return this.boundaries[k - 1];
    return null;
  }
  invariantFactors(k) {
    if (k < 1 || k > this.dimension)
      return [];
    if (!this._smith.has(k)) {
      const M = this.boundaries[k - 1];
      const d = M.length && M[0].length ? smithForm2(M, ZZ2).diagonal.filter((x) => x !== 0n) : [];
      this._smith.set(k, Object.freeze(d));
    }
    return this._smith.get(k);
  }
  rank(k, p = null) {
    const d = this.invariantFactors(k);
    if (p === null)
      return d.length;
    return d.filter((x) => x % p !== 0n).length;
  }
  _field(coefficients) {
    if (coefficients === undefined || coefficients === null || coefficients === "Z")
      return null;
    if (coefficients === "Q")
      return "Q";
    const m = typeof coefficients === "string" ? coefficients.match(/^Z\/(\d+)$/) : null;
    const p = m ? BigInt(m[1]) : typeof coefficients === "number" || typeof coefficients === "bigint" ? BigInt(coefficients) : null;
    if (p === null || !isPrime2(p))
      throw new RangeError(`coefficients are "Z", "Q" or "Z/p" for a prime p, not ${coefficients}`);
    return p;
  }
  homology(k, { coefficients = "Z" } = {}) {
    if (!Number.isInteger(k) || k < 0)
      throw new RangeError("homology(k) needs a whole number k ≥ 0");
    if (k > this.dimension)
      return coefficients === "Z" || !coefficients ? abelianGroup2([], 0) : new FieldHomology(String(coefficients), 0);
    const F = this._field(coefficients);
    const nk = this.sizes[k];
    if (F === null) {
      const free = nk - this.rank(k) - this.rank(k + 1);
      const torsion = this.invariantFactors(k + 1).filter((d) => d > 1n);
      return abelianGroup2(torsion, free);
    }
    const p = F === "Q" ? null : F;
    return new FieldHomology(F === "Q" ? "Q" : `Z/${F}`, nk - this.rank(k, p) - this.rank(k + 1, p));
  }
  homologyGroups(options = {}) {
    return Array.from({ length: this.dimension + 1 }, (_, k) => this.homology(k, options));
  }
  betti(options = {}) {
    return this.homologyGroups(options).map((H) => H.rank);
  }
  get torsion() {
    return this.homologyGroups().map((H) => H.torsion);
  }
  get eulerCharacteristic() {
    return this.sizes.reduce((s, nk, k) => s + (k % 2 ? -nk : nk), 0);
  }
  reducedHomology(k, options = {}) {
    const H = this.homology(k, options);
    if (k !== 0 || this.sizes[0] === 0)
      return H;
    if (H instanceof FieldHomology)
      return new FieldHomology(H.field, H.dimension - 1);
    return abelianGroup2(H.invariants, H.rank - 1);
  }
  toString() {
    return this.homologyGroups().map((H, k) => `H${k} = ${H instanceof FieldHomology ? H : H.toString({ additive: true })}`).join(", ");
  }
}
function chainComplex2(boundaries, options = {}) {
  return new ChainComplex2(boundaries, options);
}

export { gcd2, factorInt, Group2, Coset2, Action2, action2, regularAction2, conjugationAction2, cosetAction2, burnside2, cyclic2, dihedral2, dicyclic2, quaternion2, kleinFour2, permutationGroup2, symmetric2, alternating2, fromPermGroup2, matrixGroup2, GL2, SL2, PSL2, heisenberg2, directProduct2, semidirectProduct2, metacyclic2, ZZ2, polynomialDomain2, smithForm2, AbelianGroup2, abelianGroup2, cyclicProduct2, fromRelations2, abelianGroups2, reduceWord2, invertWord2, formatWord2, parseWord2, Presentation2, presentation2, presentationOf2, ChainComplex2, chainComplex2 };

//# debugId=D09E3B0AE84D500A64756E2164756E21
//# sourceMappingURL=chunk-c2frg2b8.js.map
