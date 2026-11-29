// ../shelf/algebraic/src/permgroup.js
var compose2 = (a, b) => b.map((x) => a[x]);
var inverse4 = (a) => {
  const out = Array(a.length);
  a.forEach((x, i) => {
    out[x] = i;
  });
  return out;
};
var identity2 = (n) => Array.from({ length: n }, (_, i) => i);
var key = (a) => a.join(",");
function cycles(p, { all = false } = {}) {
  const seen = Array(p.length).fill(false);
  const out = [];
  for (let i = 0;i < p.length; i += 1) {
    if (seen[i])
      continue;
    const c = [];
    for (let j = i;!seen[j]; j = p[j]) {
      seen[j] = true;
      c.push(j);
    }
    if (all || c.length > 1)
      out.push(c);
  }
  return out;
}
var cycleType2 = (p) => cycles(p, { all: true }).map((c) => c.length).sort((a, b) => b - a);
function cycleString2(p) {
  const cs = cycles(p);
  return cs.length ? cs.map((c) => `(${c.map((x) => x + 1).join(" ")})`).join("") : "()";
}
function fromCycles2(text, n) {
  const p = identity2(n);
  for (const m of String(text).matchAll(/\(([^)]*)\)/g)) {
    const c = m[1].trim().split(/[\s,]+/).filter(Boolean).map((s) => Number(s) - 1);
    if (c.some((x) => !Number.isInteger(x) || x < 0 || x >= n))
      throw new RangeError(`cycle ${m[0]} does not fit ${n} points`);
    c.forEach((x, i) => {
      p[x] = c[(i + 1) % c.length];
    });
  }
  return p;
}
var isEven2 = (p) => cycles(p).reduce((s, c) => s + c.length - 1, 0) % 2 === 0;
function order(p) {
  const g = (a, b) => b ? g(b, a % b) : a;
  return cycleType2(p).reduce((l, c) => l * c / g(l, c), 1);
}
function closure(gens, n, cap = Infinity) {
  const id = identity2(n);
  const seen = new Map([[key(id), id]]);
  const queue = [id];
  while (queue.length) {
    const g = queue.pop();
    for (const s of gens) {
      const h = compose2(s, g);
      const k = key(h);
      if (seen.has(k))
        continue;
      seen.set(k, h);
      queue.push(h);
      if (seen.size > cap)
        throw new RangeError(`a group of more than ${cap} elements`);
    }
  }
  return seen;
}
function allPermutations(n) {
  const out = [];
  const rec = (a, rest) => {
    if (!rest.length) {
      out.push(a);
      return;
    }
    rest.forEach((x, i) => rec([...a, x], [...rest.slice(0, i), ...rest.slice(i + 1)]));
  };
  rec([], identity2(n));
  return out;
}
var subsets3 = (n, k) => {
  const out = [];
  const rec = (s, a) => {
    if (a.length === k) {
      out.push(a);
      return;
    }
    for (let i = s;i < n; i += 1)
      rec(i + 1, [...a, i]);
  };
  rec(0, []);
  return out;
};
class PermGroup2 {
  #map;
  #classes = null;
  #subgroups = null;
  constructor(generators, n = generators[0]?.length, { maxOrder = 50000 } = {}) {
    if (!Number.isInteger(n) || n < 1)
      throw new RangeError("a permutation group needs its degree");
    for (const g of generators) {
      if (g.length !== n || [...g].sort((a, b) => a - b).some((x, i) => x !== i))
        throw new RangeError(`[${g}] is not a permutation of ${n} points`);
    }
    this.degree = n;
    this.generators = generators.map((g) => [...g]);
    this.#map = closure(this.generators, n, maxOrder);
    this.elements = [...this.#map.values()].sort((a, b) => order(a) - order(b) || (key(a) < key(b) ? -1 : 1));
    this.order = this.elements.length;
  }
  static symmetric(n) {
    return new PermGroup2(n === 1 ? [] : n === 2 ? [[1, 0]] : [[1, 0, ...identity2(n).slice(2)], [...identity2(n).slice(1), 0]], n);
  }
  static alternating(n) {
    const gens = [];
    for (let i = 2;i < n; i += 1) {
      const p = identity2(n);
      p[0] = 1;
      p[1] = i;
      p[i] = 0;
      gens.push(p);
    }
    return new PermGroup2(gens, n);
  }
  static from(texts, n) {
    return new PermGroup2(texts.map((t) => Array.isArray(t) ? t : fromCycles2(t, n)), n);
  }
  has(p) {
    return this.#map.has(key(p));
  }
  contains(H) {
    return H.degree === this.degree && H.generators.every((g) => this.has(g));
  }
  equals(H) {
    return H.order === this.order && this.contains(H);
  }
  get isTransitive() {
    return this.orbits().length === 1;
  }
  get isAbelian() {
    return this.generators.every((a) => this.generators.every((b) => key(compose2(a, b)) === key(compose2(b, a))));
  }
  get isCyclic() {
    return this.elements.some((g) => order(g) === this.order);
  }
  get isEven() {
    return this.generators.every(isEven2);
  }
  orbits() {
    const seen = Array(this.degree).fill(false);
    const out = [];
    for (let i = 0;i < this.degree; i += 1) {
      if (seen[i])
        continue;
      const orb = [...new Set(this.elements.map((g) => g[i]))].sort((a, b) => a - b);
      orb.forEach((x) => {
        seen[x] = true;
      });
      out.push(orb);
    }
    return out;
  }
  orbitsOnSets(k) {
    const S = subsets3(this.degree, k);
    const index = new Map(S.map((s, i) => [key(s), i]));
    const seen = Array(S.length).fill(false);
    const out = [];
    for (let i = 0;i < S.length; i += 1) {
      if (seen[i])
        continue;
      const orb = [];
      for (const g of this.elements) {
        const j = index.get(key(S[i].map((x) => g[x]).sort((a, b) => a - b)));
        if (!seen[j]) {
          seen[j] = true;
          orb.push(S[j]);
        }
      }
      out.push(orb);
    }
    return out;
  }
  cycleTypes() {
    const counts = new Map;
    for (const g of this.elements) {
      const t = cycleType2(g).join(",");
      counts.set(t, (counts.get(t) || 0) + 1);
    }
    return [...counts].map(([t, count]) => ({ type: t.split(",").map(Number), count, share: count / this.order })).sort((a, b) => b.count - a.count || (a.type.join() < b.type.join() ? -1 : 1));
  }
  subgroup(generators) {
    const gens = generators.map((g) => typeof g === "string" ? fromCycles2(g, this.degree) : g);
    for (const g of gens)
      if (!this.has(g))
        throw new RangeError(`${cycleString2(g)} is not in the group`);
    return new PermGroup2(gens, this.degree);
  }
  conjugate(H, g) {
    const gi = inverse4(g);
    return new PermGroup2(H.generators.map((h) => compose2(g, compose2(h, gi))), this.degree);
  }
  isNormal(H) {
    return this.generators.every((g) => {
      const gi = inverse4(g);
      return H.generators.every((h) => H.has(compose2(g, compose2(h, gi))));
    });
  }
  cosets(H) {
    const seen = new Set;
    const reps = [];
    for (const g of this.elements) {
      if (seen.has(key(g)))
        continue;
      reps.push(g);
      for (const h of H.elements)
        seen.add(key(compose2(g, h)));
    }
    return reps;
  }
  derivedSubgroup() {
    const comm = (a, b) => compose2(compose2(a, b), compose2(inverse4(a), inverse4(b)));
    let gens = [];
    const seen = new Set([key(identity2(this.degree))]);
    const push = (c) => {
      if (!seen.has(key(c))) {
        seen.add(key(c));
        gens.push(c);
      }
    };
    for (const a of this.generators)
      for (const b of this.generators)
        push(comm(a, b));
    let H = new PermGroup2(gens, this.degree);
    for (;; ) {
      const extra = [];
      for (const g of this.generators) {
        const gi = inverse4(g);
        for (const h of H.generators) {
          const c = compose2(g, compose2(h, gi));
          if (!H.has(c))
            extra.push(c);
        }
      }
      if (!extra.length)
        break;
      gens = [...H.generators, ...extra];
      H = new PermGroup2(gens, this.degree);
    }
    return H.withSmallGenerators();
  }
  derivedSeries() {
    const out = [this];
    for (;; ) {
      const next = out[out.length - 1].derivedSubgroup();
      if (next.order === out[out.length - 1].order)
        return out;
      out.push(next);
    }
  }
  get isSolvable() {
    const s = this.derivedSeries();
    return s[s.length - 1].order === 1;
  }
  withSmallGenerators() {
    if (this.generators.length <= 2)
      return this;
    const pick = [];
    let size = 1;
    let H = new PermGroup2([], this.degree);
    while (size < this.order) {
      let best = null;
      for (const g of [...this.elements].reverse()) {
        if (H.has(g))
          continue;
        const K = new PermGroup2([...pick, g], this.degree);
        if (!best || K.order > best.K.order)
          best = { g, K };
        if (best.K.order === this.order)
          break;
      }
      pick.push(best.g);
      H = best.K;
      size = H.order;
    }
    return H;
  }
  subgroups({ maxOrder = 400 } = {}) {
    if (this.#subgroups)
      return this.#subgroups;
    if (this.order > maxOrder)
      throw new RangeError(`listing all subgroups of a group of order ${this.order} is too much work (maxOrder ${maxOrder})`);
    const E = this.elements;
    const N = E.length;
    const number = new Map(E.map((g, i) => [key(g), i]));
    const table = E.map((g) => Uint16Array.from(E, (h) => number.get(key(compose2(g, h)))));
    const e = number.get(key(identity2(this.degree)));
    const generate = (gens) => {
      const inside = new Uint8Array(N);
      inside[e] = 1;
      const queue = [e];
      const list = [e];
      while (queue.length) {
        const x = queue.pop();
        for (const s of gens) {
          const y = table[s][x];
          if (!inside[y]) {
            inside[y] = 1;
            queue.push(y);
            list.push(y);
          }
        }
      }
      return { gens, inside, id: list.sort((u, v) => u - v).join(",") };
    };
    const cyclic = new Map;
    for (let i = 0;i < N; i += 1) {
      if (i === e)
        continue;
      const C = generate([i]);
      if (!cyclic.has(C.id))
        cyclic.set(C.id, i);
    }
    const trivial = generate([]);
    const found = new Map([[trivial.id, trivial]]);
    let layer = [trivial];
    while (layer.length) {
      const next = [];
      for (const H of layer) {
        for (const g of cyclic.values()) {
          if (H.inside[g])
            continue;
          const K = generate([...H.gens, g]);
          if (found.has(K.id))
            continue;
          found.set(K.id, K);
          next.push(K);
        }
      }
      layer = next;
    }
    this.#subgroups = [...found.values()].map((H) => new PermGroup2(H.gens.map((i) => E[i]), this.degree)).sort((x, y) => x.order - y.order);
    return this.#subgroups;
  }
  subgroupClasses(options) {
    if (this.#classes)
      return this.#classes;
    const sig = (H) => H.elements.map(key).sort().join("|");
    const seen = new Set;
    const out = [];
    for (const H of this.subgroups(options)) {
      if (seen.has(sig(H)))
        continue;
      const cls = new Set;
      for (const g of this.elements) {
        const gi = inverse4(g);
        cls.add(H.elements.map((h) => key(compose2(g, compose2(h, gi)))).sort().join("|"));
      }
      cls.forEach((s) => seen.add(s));
      out.push({ group: H, order: H.order, index: this.order / H.order, conjugates: cls.size, normal: cls.size === 1 });
    }
    this.#classes = out;
    return out;
  }
  toString() {
    return this.generators.length ? `⟨${this.generators.map(cycleString2).join(", ")}⟩` : "⟨⟩";
  }
}

export { compose2, inverse4, identity2, cycleType2, cycleString2, fromCycles2, isEven2, allPermutations, subsets3, PermGroup2 };

//# debugId=9FA07EF956E2E3DF64756E2164756E21
//# sourceMappingURL=chunk-m0ttyex1.js.map
