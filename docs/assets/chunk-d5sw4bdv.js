import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  truthTable2,
  minterms2,
  maxterms2,
  countModels2,
  fromMinterms2,
  cnf2,
  dnf2,
  minimize2,
  primeImplicants2,
  exports_logic
} from "./chunk-236k1veb.js";
import {
  DiscreteError2,
  refuse2,
  size,
  factorial2,
  doubleFactorial2,
  fallingFactorial2,
  risingFactorial2,
  binomial3,
  multinomial2,
  multichoose2,
  stirling22,
  stirling12,
  bell2,
  surjections2,
  catalan2,
  fibonacci2,
  lucas2,
  derangements2,
  eulerian2,
  partitionCount2,
  compositionCount2,
  pascalRow2,
  inclusionExclusion2,
  sieve2,
  pigeonhole2,
  collision2,
  Random2,
  rng2,
  Family2,
  permutations2,
  derangements3,
  combinations2,
  multisets2,
  subsets2,
  words2,
  product3,
  compositions2,
  partitions2,
  setPartitions2,
  dyckWords2
} from "./chunk-v2ks5y28.js";
import {
  cycleType2,
  PermGroup2
} from "./chunk-m0ttyex1.js";
import {
  fromRational3,
  roots3,
  simplify4,
  add4,
  sub4,
  mul4,
  isZero3,
  inv2,
  pow3,
  equals2,
  format3
} from "./chunk-r4mdgpy0.js";

// ../shelf/discrete/src/graph.js
var ONE = new Rational(1n);
function vertexLabel(v) {
  if (typeof v === "string")
    return v;
  if (typeof v === "bigint")
    return v <= BigInt(Number.MAX_SAFE_INTEGER) && v >= -BigInt(Number.MAX_SAFE_INTEGER) ? Number(v) : v;
  if (typeof v === "number") {
    if (!Number.isInteger(v))
      throw new TypeError(`a vertex is a whole number or a string, not ${v}`);
    return v;
  }
  throw new TypeError(`a vertex is a whole number or a string, not ${String(v)}`);
}
function toWeight(w) {
  if (w === undefined || w === null)
    return ONE;
  if (w instanceof Rational)
    return w;
  if (typeof w === "bigint")
    return new Rational(w);
  if (typeof w === "number") {
    if (!Number.isInteger(w))
      throw new TypeError(`write the weight ${w} as text ("${w}") so that it is exact`);
    return new Rational(BigInt(w));
  }
  if (typeof w === "string" && w.trim() !== "")
    return new Rational(w.trim());
  if (w && typeof w.numerator === "bigint")
    return new Rational(w.numerator, w.denominator);
  throw new TypeError(`cannot read ${String(w)} as a weight`);
}
var show = (v) => typeof v === "string" ? v : String(v);

class Graph {
  #adj = new Map;
  #in = new Map;
  #edges = new Map;
  #next = 0;
  constructor({ directed = false, multi = false, loops = false } = {}) {
    this.directed = !!directed;
    this.multi = !!multi;
    this.loops = !!loops;
    this.weighted = false;
  }
  get order() {
    return this.#adj.size;
  }
  get size() {
    return this.#edges.size;
  }
  vertices() {
    return [...this.#adj.keys()];
  }
  edges() {
    return [...this.#edges.values()];
  }
  hasVertex(v) {
    return this.#adj.has(vertexLabel(v));
  }
  edgeById(id) {
    return this.#edges.get(id) ?? null;
  }
  edgesBetween(u, v) {
    u = vertexLabel(u);
    v = vertexLabel(v);
    if (!this.#adj.has(u))
      return [];
    return this.#adj.get(u).map((id) => this.#edges.get(id)).filter((e) => e.from === u && e.to === v || !this.directed && e.from === v && e.to === u);
  }
  hasEdge(u, v) {
    return this.edgesBetween(u, v).length > 0;
  }
  edge(u, v) {
    const es = this.edgesBetween(u, v);
    return es.length ? es.reduce((a, b) => b.weight.lessThan(a.weight) ? b : a) : null;
  }
  weight(u, v) {
    return this.edge(u, v)?.weight ?? null;
  }
  addVertex(...vs) {
    for (let v of vs) {
      v = vertexLabel(v);
      if (!this.#adj.has(v)) {
        this.#adj.set(v, []);
        if (this.directed)
          this.#in.set(v, []);
      }
    }
    return this;
  }
  addEdge(u, v, weight) {
    this.#add(u, v, weight);
    return this;
  }
  #add(u, v, weight) {
    u = vertexLabel(u);
    v = vertexLabel(v);
    if (u === v && !this.loops)
      refuse2("bad-argument", `the loop ${show(u)}–${show(u)} needs a graph made with { loops: true }`);
    if (!this.multi && this.#adj.has(u) && this.edgesBetween(u, v).length) {
      refuse2("bad-argument", `there is already an edge ${show(u)}${this.directed ? "→" : "–"}${show(v)}; make the graph with { multi: true } for parallel edges`);
    }
    this.addVertex(u, v);
    if (weight !== undefined && weight !== null)
      this.weighted = true;
    const e = Object.freeze({ id: this.#next++, from: u, to: v, weight: toWeight(weight) });
    this.#edges.set(e.id, e);
    this.#adj.get(u).push(e.id);
    if (this.directed)
      this.#in.get(v).push(e.id);
    else if (u !== v)
      this.#adj.get(v).push(e.id);
    return e;
  }
  removeVertex(v) {
    v = vertexLabel(v);
    if (!this.#adj.has(v))
      return this;
    const ids = new Set([...this.#adj.get(v), ...this.directed ? this.#in.get(v) : []]);
    for (const id of ids)
      this.#drop(id);
    this.#adj.delete(v);
    if (this.directed)
      this.#in.delete(v);
    return this;
  }
  removeEdge(u, v) {
    if (u && typeof u === "object")
      return this.#drop(u.id), this;
    if (v === undefined && typeof u === "number" && this.#edges.has(u))
      return this.#drop(u), this;
    const e = this.edgesBetween(u, v)[0];
    if (e)
      this.#drop(e.id);
    return this;
  }
  #drop(id) {
    const e = this.#edges.get(id);
    if (!e)
      return;
    this.#edges.delete(id);
    const cut = (list) => {
      const i = list.indexOf(id);
      if (i >= 0)
        list.splice(i, 1);
    };
    cut(this.#adj.get(e.from));
    if (this.directed)
      cut(this.#in.get(e.to));
    else if (e.from !== e.to)
      cut(this.#adj.get(e.to));
  }
  #need(v) {
    v = vertexLabel(v);
    if (!this.#adj.has(v))
      refuse2("bad-argument", `${show(v)} is not a vertex of this graph`);
    return v;
  }
  outEdges(v) {
    v = this.#need(v);
    return this.#adj.get(v).map((id) => {
      const e = this.#edges.get(id);
      return e.from === v ? e : { id: e.id, from: v, to: e.from, weight: e.weight };
    });
  }
  inEdges(v) {
    v = this.#need(v);
    if (!this.directed)
      return this.outEdges(v).map((e) => ({ id: e.id, from: e.to, to: v, weight: e.weight }));
    return this.#in.get(v).map((id) => this.#edges.get(id));
  }
  neighbors(v) {
    return [...new Set(this.outEdges(v).map((e) => e.to))];
  }
  outNeighbors(v) {
    return this.neighbors(v);
  }
  inNeighbors(v) {
    return [...new Set(this.inEdges(v).map((e) => e.from))];
  }
  degree(v) {
    v = this.#need(v);
    if (this.directed)
      return this.#adj.get(v).length + this.#in.get(v).length;
    return this.#adj.get(v).reduce((d, id) => d + (this.#edges.get(id).from === this.#edges.get(id).to ? 2 : 1), 0);
  }
  outDegree(v) {
    v = this.#need(v);
    return this.directed ? this.#adj.get(v).length : this.degree(v);
  }
  inDegree(v) {
    v = this.#need(v);
    return this.directed ? this.#in.get(v).length : this.degree(v);
  }
  degreeSequence() {
    return this.vertices().map((v) => this.degree(v)).sort((a, b) => b - a);
  }
  copy(options = {}) {
    const g = new Graph({ directed: this.directed, multi: this.multi, loops: this.loops, ...options });
    g.addVertex(...this.vertices());
    for (const e of this.edges())
      g.#add(e.from, e.to, e.weight);
    g.weighted = this.weighted;
    return g;
  }
  subgraph(vertices) {
    const keep = new Set(vertices.map(vertexLabel));
    for (const v of keep)
      this.#need(v);
    const g = new Graph({ directed: this.directed, multi: this.multi, loops: this.loops });
    g.addVertex(...this.vertices().filter((v) => keep.has(v)));
    for (const e of this.edges())
      if (keep.has(e.from) && keep.has(e.to))
        g.#add(e.from, e.to, e.weight);
    g.weighted = this.weighted;
    return g;
  }
  edgeSubgraph(edges, { allVertices = false } = {}) {
    const g = new Graph({ directed: this.directed, multi: this.multi, loops: this.loops });
    if (allVertices)
      g.addVertex(...this.vertices());
    for (const x of edges) {
      const e = this.#edges.get(typeof x === "object" ? x.id : x);
      if (!e)
        refuse2("bad-argument", `edge ${typeof x === "object" ? x.id : x} is not in this graph`);
      g.#add(e.from, e.to, e.weight);
    }
    g.weighted = this.weighted;
    return g;
  }
  complement() {
    const g = new Graph({ directed: this.directed });
    const vs = this.vertices();
    g.addVertex(...vs);
    vs.forEach((u, i) => {
      vs.forEach((v, j) => {
        if (u === v || !this.directed && j < i)
          return;
        if (!this.hasEdge(u, v))
          g.#add(u, v);
      });
    });
    return g;
  }
  reverse() {
    if (!this.directed)
      return this.copy();
    const g = new Graph({ directed: true, multi: this.multi, loops: this.loops });
    g.addVertex(...this.vertices());
    for (const e of this.edges())
      g.#add(e.to, e.from, e.weight);
    g.weighted = this.weighted;
    return g;
  }
  underlying({ multi = false } = {}) {
    const g = new Graph({ multi, loops: this.loops });
    g.addVertex(...this.vertices());
    for (const e of this.edges())
      if (multi || !g.hasEdge(e.from, e.to))
        g.#add(e.from, e.to, e.weight);
    g.weighted = this.weighted;
    return g;
  }
  lineGraph() {
    const es = this.edges();
    const name = (e) => {
      const base = `${show(e.from)}${this.directed ? "→" : "~"}${show(e.to)}`;
      return this.multi ? `${base}#${e.id}` : base;
    };
    const g = new Graph({ directed: this.directed });
    g.addVertex(...es.map(name));
    for (let i = 0;i < es.length; i++) {
      for (let j = this.directed ? 0 : i + 1;j < es.length; j++) {
        if (i === j)
          continue;
        const a = es[i];
        const b = es[j];
        const meet = this.directed ? a.to === b.from : a.from === b.from || a.from === b.to || a.to === b.from || a.to === b.to;
        if (meet)
          g.#add(name(a), name(b));
      }
    }
    return g;
  }
  adjacencyMatrix() {
    const vs = this.vertices();
    const at = new Map(vs.map((v, i) => [v, i]));
    const m = vs.map(() => vs.map(() => 0));
    for (const e of this.edges()) {
      const i = at.get(e.from);
      const j = at.get(e.to);
      if (this.directed)
        m[i][j] += 1;
      else if (i === j)
        m[i][i] += 2;
      else {
        m[i][j] += 1;
        m[j][i] += 1;
      }
    }
    return { vertices: vs, matrix: m };
  }
  totalWeight() {
    return this.edges().reduce((s, e) => s.add(e.weight), new Rational(0n));
  }
  toString() {
    const sep = this.directed ? ">" : "-";
    const used = new Set;
    const parts = this.edges().map((e) => {
      used.add(e.from);
      used.add(e.to);
      return `${show(e.from)}${sep}${show(e.to)}${this.weighted ? `:${e.weight}` : ""}`;
    });
    for (const v of this.vertices())
      if (!used.has(v))
        parts.push(show(v));
    return parts.join(" ");
  }
  toJSON() {
    return { directed: this.directed, vertices: this.vertices(), edges: this.edges().map((e) => this.weighted ? [e.from, e.to, e.weight.toString()] : [e.from, e.to]) };
  }
}
function parseToken(t) {
  return /^-?(0|[1-9]\d*)$/.test(t) ? vertexLabel(BigInt(t)) : t;
}
function readText(g, text) {
  const tokens = text.split(/[\s;]+/).filter(Boolean);
  for (const tok of tokens) {
    const [body, w] = tok.split(":");
    const m = /^(.+?)(->|>|--|-)(.+)$/.exec(body);
    if (!m) {
      g.addVertex(parseToken(body));
      continue;
    }
    if ((m[2] === ">" || m[2] === "->") && !g.directed)
      refuse2("bad-argument", `"${tok}" is a directed edge; use digraph() for a directed graph`);
    const names = body.split(/->|>|--|-/);
    for (let i = 0;i + 1 < names.length; i++)
      g.addEdge(parseToken(names[i]), parseToken(names[i + 1]), i + 2 === names.length ? w : undefined);
  }
}
function build(spec, options, directed) {
  const opts = { ...options };
  const g = new Graph({ directed, multi: opts.multi, loops: opts.loops });
  if (opts.vertices)
    g.addVertex(...opts.vertices);
  if (spec === undefined || spec === null)
    return g;
  if (spec instanceof Graph)
    return spec.copy({ directed });
  if (typeof spec === "string") {
    readText(g, spec);
    return g;
  }
  if (Array.isArray(spec)) {
    for (const e of spec) {
      if (Array.isArray(e))
        g.addEdge(e[0], e[1], e[2]);
      else if (e && typeof e === "object" && "from" in e)
        g.addEdge(e.from, e.to, e.weight);
      else
        g.addVertex(e);
    }
    return g;
  }
  if (typeof spec === "object") {
    if (Array.isArray(spec.vertices) || Array.isArray(spec.edges))
      return build(spec.edges ?? [], { ...opts, vertices: [...opts.vertices ?? [], ...spec.vertices ?? []] }, directed);
    for (const [k, nb] of Object.entries(spec)) {
      const u = parseToken(k);
      g.addVertex(u);
      const list = Array.isArray(nb) ? nb.map((v) => [v, undefined]) : Object.entries(nb ?? {}).map(([v, w]) => [parseToken(v), w]);
      for (const [v, w] of list) {
        const vv = vertexLabel(v);
        if (!directed && !g.multi && g.hasVertex(vv) && g.hasEdge(u, vv))
          continue;
        g.addEdge(u, vv, w);
      }
    }
    return g;
  }
  throw new TypeError('a graph is described by text ("a-b b-c"), a list of edges, an adjacency object or { vertices, edges }');
}
function graph(spec, options = {}) {
  return build(spec, options, false);
}
function digraph(spec, options = {}) {
  return build(spec, options, true);
}
var pairName = (a, b) => `${show(a)},${show(b)}`;
function productOf(g, h, joined) {
  if (g.directed !== h.directed)
    refuse2("bad-argument", "both graphs must be directed, or neither");
  const out = new Graph({ directed: g.directed });
  const gv = g.vertices();
  const hv = h.vertices();
  for (const a of gv)
    for (const b of hv)
      out.addVertex(pairName(a, b));
  for (const a of gv) {
    for (const b of hv) {
      for (const c of gv) {
        for (const d of hv) {
          if (a === c && b === d)
            continue;
          const u = pairName(a, b);
          const v = pairName(c, d);
          if (!g.directed && out.hasEdge(u, v))
            continue;
          if (joined(a, b, c, d))
            out.addEdge(u, v);
        }
      }
    }
  }
  return out;
}
function cartesianProduct(g, h) {
  return productOf(g, h, (a, b, c, d) => a === c && h.hasEdge(b, d) || b === d && g.hasEdge(a, c));
}
function tensorProduct(g, h) {
  return productOf(g, h, (a, b, c, d) => g.hasEdge(a, c) && h.hasEdge(b, d));
}
function strongProduct(g, h) {
  return productOf(g, h, (a, b, c, d) => (a === c || g.hasEdge(a, c)) && (b === d || h.hasEdge(b, d)));
}
function lexicographicProduct(g, h) {
  return productOf(g, h, (a, b, c, d) => g.hasEdge(a, c) || a === c && h.hasEdge(b, d));
}
function disjointUnion(g, h, { rename = true } = {}) {
  if (g.directed !== h.directed)
    refuse2("bad-argument", "both graphs must be directed, or neither");
  const out = new Graph({ directed: g.directed, multi: g.multi || h.multi, loops: g.loops || h.loops });
  const tag = (i, v) => rename ? `${i}.${show(v)}` : v;
  for (const [i, x] of [[1, g], [2, h]]) {
    for (const v of x.vertices()) {
      if (!rename && out.hasVertex(v))
        refuse2("bad-argument", `both graphs have a vertex ${show(v)}`);
      out.addVertex(tag(i, v));
    }
    for (const e of x.edges())
      out.addEdge(tag(i, e.from), tag(i, e.to), x.weighted ? e.weight : undefined);
  }
  return out;
}
function join(g, h) {
  const out = disjointUnion(g, h);
  for (const a of g.vertices())
    for (const b of h.vertices())
      out.addEdge(`1.${show(a)}`, `2.${show(b)}`);
  return out;
}
function union(g, h) {
  if (g.directed !== h.directed)
    refuse2("bad-argument", "both graphs must be directed, or neither");
  const out = g.copy({ multi: g.multi || h.multi, loops: g.loops || h.loops });
  out.addVertex(...h.vertices());
  for (const e of h.edges())
    if (out.multi || !out.hasEdge(e.from, e.to))
      out.addEdge(e.from, e.to, h.weighted ? e.weight : undefined);
  return out;
}

// ../shelf/discrete/src/families.js
var range = (n, from = 1) => Array.from({ length: n }, (_, i) => i + from);
var make = (n, edges, directed = false) => {
  const g = new Graph({ directed });
  g.addVertex(...range(n));
  for (const [u, v] of edges)
    g.addEdge(u, v);
  return g;
};
function complete(n) {
  const m = size(n, "n", 2000);
  const es = [];
  for (let i = 1;i <= m; i++)
    for (let j = i + 1;j <= m; j++)
      es.push([i, j]);
  return make(m, es);
}
function emptyGraph(n) {
  return make(size(n, "n", 1e6), []);
}
function pathGraph(n) {
  const m = size(n, "n", 1e6);
  return make(m, range(m - 1).map((i) => [i, i + 1]));
}
function cycleGraph(n) {
  const m = size(n, "n", 1e6);
  if (m < 3)
    refuse2("bad-argument", "a cycle needs at least 3 vertices");
  return make(m, [...range(m - 1).map((i) => [i, i + 1]), [m, 1]]);
}
function star(n) {
  const m = size(n, "n", 1e6);
  const g = new Graph;
  g.addVertex(0, ...range(m));
  for (const i of range(m))
    g.addEdge(0, i);
  return g;
}
function wheel(n) {
  const g = cycleGraph(n);
  const out = new Graph;
  out.addVertex(0, ...g.vertices());
  for (const e of g.edges())
    out.addEdge(e.from, e.to);
  for (const v of g.vertices())
    out.addEdge(0, v);
  return out;
}
function completeMultipartite(...sizes) {
  const ss = (sizes.length === 1 && Array.isArray(sizes[0]) ? sizes[0] : sizes).map((s) => size(s, "a part size", 2000));
  const part = [];
  ss.forEach((s, p) => {
    for (let i = 0;i < s; i++)
      part.push(p);
  });
  const es = [];
  for (let i = 0;i < part.length; i++)
    for (let j = i + 1;j < part.length; j++)
      if (part[i] !== part[j])
        es.push([i + 1, j + 1]);
  return make(part.length, es);
}
function completeBipartite(m, n) {
  return completeMultipartite(m, n);
}
function turan(n, r) {
  const m = size(n, "n", 2000);
  const k = size(r, "r", 2000);
  if (k < 1)
    refuse2("bad-argument", "r must be at least 1");
  return completeMultipartite(range(k, 0).map((i) => Math.floor(m / k) + (i < m % k ? 1 : 0)));
}
function hypercube(d) {
  const k = size(d, "d", 16);
  const names = range(2 ** k, 0).map((i) => i.toString(2).padStart(k, "0") || "ε");
  const g = new Graph;
  g.addVertex(...names);
  for (let i = 0;i < 2 ** k; i++)
    for (let b = 0;b < k; b++)
      if (!(i & 1 << b))
        g.addEdge(names[i], names[i | 1 << b]);
  return g;
}
function grid(m, n) {
  const a = size(m, "m", 2000);
  const b = size(n, "n", 2000);
  const g = new Graph;
  const at = (r, c) => `${r},${c}`;
  for (let r = 1;r <= a; r++)
    for (let c = 1;c <= b; c++)
      g.addVertex(at(r, c));
  for (let r = 1;r <= a; r++) {
    for (let c = 1;c <= b; c++) {
      if (c < b)
        g.addEdge(at(r, c), at(r, c + 1));
      if (r < a)
        g.addEdge(at(r, c), at(r + 1, c));
    }
  }
  return g;
}
function circulant(n, jumps) {
  const m = size(n, "n", 1e5);
  const g = new Graph;
  g.addVertex(...range(m, 0));
  for (const j0 of jumps) {
    const j = (size(j0, "a jump") % m + m) % m;
    if (j === 0)
      continue;
    for (let i = 0;i < m; i++) {
      const k = (i + j) % m;
      if (!g.hasEdge(i, k))
        g.addEdge(i, k);
    }
  }
  return g;
}
function kneser(n, k) {
  const fam = combinations2(size(n, "n", 30), size(k, "k", 30));
  if (fam.count > 5000n)
    refuse2("too-large", `K(${n}, ${k}) has ${fam.count} vertices; the limit here is 5000`);
  const sets = fam.toArray();
  const name = (s) => s.join(",");
  const g = new Graph;
  g.addVertex(...sets.map(name));
  for (let i = 0;i < sets.length; i++) {
    const a = new Set(sets[i]);
    for (let j = i + 1;j < sets.length; j++)
      if (sets[j].every((x) => !a.has(x)))
        g.addEdge(name(sets[i]), name(sets[j]));
  }
  return g;
}
function petersen() {
  return kneser(5, 2);
}
var PLATONIC = {
  tetrahedron: "1-2 1-3 1-4 2-3 2-4 3-4",
  cube: "1-2 2-3 3-4 4-1 5-6 6-7 7-8 8-5 1-5 2-6 3-7 4-8",
  octahedron: "1-2 1-3 1-4 1-5 6-2 6-3 6-4 6-5 2-3 3-4 4-5 5-2",
  dodecahedron: "1-2 2-3 3-4 4-5 5-1 1-6 2-7 3-8 4-9 5-10 6-11 11-7 7-12 12-8 8-13 13-9 9-14 14-10 10-15 15-6 11-16 12-17 13-18 14-19 15-20 16-17 17-18 18-19 19-20 20-16",
  icosahedron: "1-2 1-3 1-4 1-5 1-6 2-3 3-4 4-5 5-6 6-2 2-7 3-7 3-8 4-8 4-9 5-9 5-10 6-10 6-11 2-11 7-8 8-9 9-10 10-11 11-7 12-7 12-8 12-9 12-10 12-11"
};
function platonic(name) {
  const text = PLATONIC[name];
  if (!text)
    refuse2("bad-argument", `the Platonic solids are ${Object.keys(PLATONIC).join(", ")}`);
  return graph(text);
}
function completeDigraph(n) {
  const m = size(n, "n", 2000);
  const es = [];
  for (let i = 1;i <= m; i++)
    for (let j = 1;j <= m; j++)
      if (i !== j)
        es.push([i, j]);
  return make(m, es, true);
}
function transitiveTournament(n) {
  const m = size(n, "n", 2000);
  const es = [];
  for (let i = 1;i <= m; i++)
    for (let j = i + 1;j <= m; j++)
      es.push([i, j]);
  return make(m, es, true);
}
function directedCycle(n) {
  const m = size(n, "n", 1e6);
  if (m < 2)
    refuse2("bad-argument", "a directed cycle needs at least 2 vertices");
  return make(m, [...range(m - 1).map((i) => [i, i + 1]), [m, 1]], true);
}
var gen = (r) => r instanceof Random2 ? r : new Random2(r ?? 0);
function randomGraph(n, p, generator, { directed = false } = {}) {
  const m = size(n, "n", 5000);
  const r = gen(generator);
  const g = new Graph({ directed });
  g.addVertex(...range(m));
  for (let i = 1;i <= m; i++) {
    for (let j = directed ? 1 : i + 1;j <= m; j++) {
      if (i !== j && r.bool(p))
        g.addEdge(i, j);
    }
  }
  return g;
}
function randomGraphWithEdges(n, m, generator, { directed = false } = {}) {
  const k = size(n, "n", 5000);
  const e = size(m, "m");
  const pairs = [];
  for (let i = 1;i <= k; i++)
    for (let j = directed ? 1 : i + 1;j <= k; j++)
      if (i !== j)
        pairs.push([i, j]);
  if (e > pairs.length)
    refuse2("bad-argument", `${k} vertices allow at most ${pairs.length} edges`);
  return make(k, gen(generator).sample(pairs, e), directed);
}

// ../shelf/discrete/src/traverse.js
function indexOf(g) {
  if (!(g instanceof Graph))
    throw new TypeError("expected a Graph (make one with graph() or digraph())");
  const vs = g.vertices();
  const at = new Map(vs.map((v, i) => [v, i]));
  const out = vs.map(() => []);
  const inn = vs.map(() => []);
  const und = vs.map(() => []);
  const edges = g.edges();
  for (const e of edges) {
    const i = at.get(e.from);
    const j = at.get(e.to);
    out[i].push([j, e.id]);
    if (g.directed)
      inn[j].push([i, e.id]);
    else if (i !== j)
      out[j].push([i, e.id]);
    und[i].push([j, e.id]);
    if (i !== j)
      und[j].push([i, e.id]);
  }
  return { vs, at, out, inn: g.directed ? inn : out, und, edges, directed: g.directed };
}
var need = (X, v) => {
  const k = X.at.get(vertexLabel(v));
  if (k === undefined)
    refuse2("bad-argument", `${String(v)} is not a vertex of this graph`);
  return k;
};
function bfs(g, start) {
  const X = indexOf(g);
  const starts = (Array.isArray(start) ? start : [start]).map((v) => need(X, v));
  const depth = new Map;
  const parent = new Map;
  const order = [];
  const d = new Int32Array(X.vs.length).fill(-1);
  const queue = [];
  for (const s of starts) {
    if (d[s] >= 0)
      continue;
    d[s] = 0;
    queue.push(s);
    parent.set(X.vs[s], null);
  }
  for (let h = 0;h < queue.length; h++) {
    const i = queue[h];
    order.push(X.vs[i]);
    depth.set(X.vs[i], d[i]);
    for (const [j] of X.out[i]) {
      if (d[j] >= 0)
        continue;
      d[j] = d[i] + 1;
      parent.set(X.vs[j], X.vs[i]);
      queue.push(j);
    }
  }
  return { order, depth, parent };
}
function dfs(g, start) {
  const X = indexOf(g);
  const n = X.vs.length;
  const roots = start === undefined ? [...Array(n).keys()] : (Array.isArray(start) ? start : [start]).map((v) => need(X, v));
  const seen = new Uint8Array(n);
  const order = [];
  const post = [];
  const parent = new Map;
  const discovered = new Map;
  const finished = new Map;
  let clock = 0;
  for (const r of roots) {
    if (seen[r])
      continue;
    seen[r] = 1;
    parent.set(X.vs[r], null);
    discovered.set(X.vs[r], clock++);
    order.push(X.vs[r]);
    const stack = [[r, 0]];
    while (stack.length) {
      const top = stack[stack.length - 1];
      const [i, k] = top;
      if (k < X.out[i].length) {
        top[1]++;
        const j = X.out[i][k][0];
        if (seen[j])
          continue;
        seen[j] = 1;
        parent.set(X.vs[j], X.vs[i]);
        discovered.set(X.vs[j], clock++);
        order.push(X.vs[j]);
        stack.push([j, 0]);
      } else {
        stack.pop();
        finished.set(X.vs[i], clock++);
        post.push(X.vs[i]);
      }
    }
  }
  return { order, post, parent, discovered, finished };
}
function reachable(g, v) {
  return bfs(g, v).order;
}
function components(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  const comp = new Int32Array(n).fill(-1);
  const out = [];
  for (let s = 0;s < n; s++) {
    if (comp[s] >= 0)
      continue;
    const list = [s];
    comp[s] = out.length;
    for (let h = 0;h < list.length; h++) {
      for (const [j] of X.und[list[h]]) {
        if (comp[j] < 0) {
          comp[j] = out.length;
          list.push(j);
        }
      }
    }
    out.push(list.map((i) => X.vs[i]));
  }
  return out.sort((a, b) => b.length - a.length);
}
function isConnected(g) {
  return g.order > 0 && components(g).length === 1;
}
function biconnected(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  const disc = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const bridges = [];
  const cut = new Set;
  const blocks = [];
  const edgeStack = [];
  let clock = 0;
  for (let r = 0;r < n; r++) {
    if (disc[r] >= 0)
      continue;
    disc[r] = low[r] = clock++;
    if (X.und[r].length === 0)
      blocks.push([X.vs[r]]);
    let rootChildren = 0;
    const stack = [[r, -1, 0]];
    while (stack.length) {
      const top = stack[stack.length - 1];
      const [i, via, k] = top;
      if (k < X.und[i].length) {
        top[2]++;
        const [j, id] = X.und[i][k];
        if (id === via || i === j)
          continue;
        if (disc[j] < 0) {
          edgeStack.push(id);
          disc[j] = low[j] = clock++;
          if (i === r)
            rootChildren++;
          stack.push([j, id, 0]);
        } else if (disc[j] < disc[i]) {
          edgeStack.push(id);
          low[i] = Math.min(low[i], disc[j]);
        }
      } else {
        stack.pop();
        if (!stack.length)
          break;
        const p = stack[stack.length - 1][0];
        low[p] = Math.min(low[p], low[i]);
        if (low[i] > disc[p])
          bridges.push(X.edges.find((e) => e.id === via));
        if (low[i] >= disc[p]) {
          if (p !== r)
            cut.add(p);
          const ids = [];
          for (;; ) {
            const id = edgeStack.pop();
            ids.push(id);
            if (id === via)
              break;
          }
          const vset = new Set;
          for (const id of ids) {
            const e = X.edges.find((x) => x.id === id);
            vset.add(e.from);
            vset.add(e.to);
          }
          blocks.push(X.vs.filter((v) => vset.has(v)));
        }
      }
    }
    if (rootChildren > 1)
      cut.add(r);
  }
  return { bridges, cutVertices: X.vs.filter((_, i) => cut.has(i)), blocks };
}
function bridges(g) {
  return biconnected(g).bridges;
}
function cutVertices(g) {
  return biconnected(g).cutVertices;
}
function blocks(g) {
  return biconnected(g).blocks;
}
function stronglyConnectedComponents(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  const idx = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const on = new Uint8Array(n);
  const st = [];
  const out = [];
  let clock = 0;
  for (let r = 0;r < n; r++) {
    if (idx[r] >= 0)
      continue;
    const stack = [[r, 0]];
    idx[r] = low[r] = clock++;
    st.push(r);
    on[r] = 1;
    while (stack.length) {
      const top = stack[stack.length - 1];
      const [i, k] = top;
      if (k < X.out[i].length) {
        top[1]++;
        const j = X.out[i][k][0];
        if (idx[j] < 0) {
          idx[j] = low[j] = clock++;
          st.push(j);
          on[j] = 1;
          stack.push([j, 0]);
        } else if (on[j])
          low[i] = Math.min(low[i], idx[j]);
      } else {
        stack.pop();
        if (stack.length) {
          const p = stack[stack.length - 1][0];
          low[p] = Math.min(low[p], low[i]);
        }
        if (low[i] === idx[i]) {
          const c = [];
          let j;
          do {
            j = st.pop();
            on[j] = 0;
            c.push(j);
          } while (j !== i);
          out.push(c.sort((a, b) => a - b).map((x) => X.vs[x]));
        }
      }
    }
  }
  return out;
}
function isStronglyConnected(g) {
  if (!g.directed)
    return isConnected(g);
  return g.order > 0 && stronglyConnectedComponents(g).length === 1;
}
function condensation(g) {
  const comps = stronglyConnectedComponents(g).reverse();
  const where = new Map;
  comps.forEach((c, k) => c.forEach((v) => where.set(v, k + 1)));
  const h = new Graph({ directed: true });
  h.addVertex(...comps.map((_, k) => k + 1));
  for (const e of g.edges()) {
    const a = where.get(e.from);
    const b = where.get(e.to);
    if (a !== b && !h.hasEdge(a, b))
      h.addEdge(a, b);
  }
  return { graph: h, components: comps };
}
function topologicalOrder(g) {
  if (!g.directed)
    refuse2("bad-argument", "a topological order is for a directed graph");
  const X = indexOf(g);
  const n = X.vs.length;
  const indeg = new Int32Array(n);
  for (let i = 0;i < n; i++)
    for (const [j] of X.out[i])
      indeg[j]++;
  const ready = [];
  for (let i = n - 1;i >= 0; i--)
    if (indeg[i] === 0)
      ready.push(i);
  const order = [];
  while (ready.length) {
    const i = ready.pop();
    order.push(X.vs[i]);
    const freed = [];
    for (const [j] of X.out[i])
      if (--indeg[j] === 0)
        freed.push(j);
    if (freed.length) {
      ready.push(...freed);
      ready.sort((a, b) => b - a);
    }
  }
  if (order.length === n)
    return { acyclic: true, order };
  return { acyclic: false, cycle: findCycle(g) };
}
function isAcyclic(g) {
  return findCycle(g) === null;
}
function findCycle(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  const state = new Uint8Array(n);
  const parent = new Int32Array(n).fill(-1);
  const parentEdge = new Float64Array(n).fill(-1);
  const close = (from, to) => {
    const path = [to];
    for (let k = from;k !== to; k = parent[k])
      path.push(k);
    path.push(to);
    return path.reverse().map((i) => X.vs[i]);
  };
  const adj = g.directed ? X.out : X.und;
  for (let r = 0;r < n; r++) {
    if (state[r])
      continue;
    state[r] = 1;
    const stack = [[r, 0]];
    while (stack.length) {
      const top = stack[stack.length - 1];
      const [i, k] = top;
      if (k < adj[i].length) {
        top[1]++;
        const [j, id] = adj[i][k];
        if (!g.directed && id === parentEdge[i])
          continue;
        if (i === j)
          return [X.vs[i], X.vs[i]];
        if (state[j] === 1)
          return close(i, j);
        if (state[j] === 0) {
          state[j] = 1;
          parent[j] = i;
          parentEdge[j] = id;
          stack.push([j, 0]);
        }
      } else {
        state[i] = 2;
        stack.pop();
      }
    }
  }
  return null;
}
function bipartition(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  const side = new Int8Array(n).fill(-1);
  const parent = new Int32Array(n).fill(-1);
  for (let s = 0;s < n; s++) {
    if (side[s] >= 0)
      continue;
    side[s] = 0;
    const queue = [s];
    for (let h = 0;h < queue.length; h++) {
      const i = queue[h];
      for (const [j] of X.und[i]) {
        if (side[j] < 0) {
          side[j] = 1 - side[i];
          parent[j] = i;
          queue.push(j);
        } else if (side[j] === side[i]) {
          const up = (x) => {
            const p = [x];
            while (parent[x] >= 0)
              p.push(x = parent[x]);
            return p;
          };
          const a = up(i);
          const b = up(j);
          const inB = new Set(b);
          const meet = a.find((x) => inB.has(x));
          const cyc = [...a.slice(0, a.indexOf(meet) + 1), ...b.slice(0, b.indexOf(meet)).reverse(), i];
          return { bipartite: false, oddCycle: cyc.map((x) => X.vs[x]) };
        }
      }
    }
  }
  return { bipartite: true, parts: [X.vs.filter((_, i) => side[i] === 0), X.vs.filter((_, i) => side[i] === 1)] };
}
function isBipartite(g) {
  return bipartition(g).bipartite;
}
function distances(g, v) {
  return bfs(g, v).depth;
}
function distance(g, u, v) {
  return bfs(g, u).depth.get(vertexLabel(v)) ?? Infinity;
}
function eccentricity(g, v) {
  const d = distances(g, v);
  if (d.size < g.order)
    return Infinity;
  return Math.max(...d.values());
}
var eccs = (g) => g.vertices().map((v) => [v, eccentricity(g, v)]);
function diameter(g) {
  if (!g.order)
    refuse2("bad-argument", "the empty graph has no diameter");
  return Math.max(...eccs(g).map((x) => x[1]));
}
function radius(g) {
  if (!g.order)
    refuse2("bad-argument", "the empty graph has no radius");
  return Math.min(...eccs(g).map((x) => x[1]));
}
function center(g) {
  const e = eccs(g);
  const r = Math.min(...e.map((x) => x[1]));
  return e.filter((x) => x[1] === r).map((x) => x[0]);
}
function periphery(g) {
  const e = eccs(g);
  const d = Math.max(...e.map((x) => x[1]));
  return e.filter((x) => x[1] === d).map((x) => x[0]);
}
function girth(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  let best = Infinity;
  let cyc = null;
  for (const e of X.edges) {
    if (e.from === e.to)
      return { girth: 1, cycle: [e.from, e.from] };
  }
  const adj = g.directed ? X.out : X.und;
  for (let s = 0;s < n; s++) {
    const d = new Int32Array(n).fill(-1);
    const par = new Int32Array(n).fill(-1);
    const pe = new Float64Array(n).fill(-1);
    d[s] = 0;
    const q = [s];
    for (let h = 0;h < q.length; h++) {
      const i = q[h];
      if ((g.directed ? d[i] + 1 : 2 * d[i] + 1) >= best)
        break;
      for (const [j, id] of adj[i]) {
        if (g.directed) {
          if (j === s && d[i] + 1 < best) {
            best = d[i] + 1;
            const p = [s];
            for (let k = i;k !== s; k = par[k])
              p.push(k);
            cyc = [s, ...p.slice(1).reverse(), s].map((x) => X.vs[x]);
          }
          if (d[j] < 0) {
            d[j] = d[i] + 1;
            par[j] = i;
            q.push(j);
          }
          continue;
        }
        if (id === pe[i])
          continue;
        if (d[j] < 0) {
          d[j] = d[i] + 1;
          par[j] = i;
          pe[j] = id;
          q.push(j);
        } else if (d[i] + d[j] + 1 < best) {
          const pi = [];
          for (let k = i;k >= 0; k = par[k])
            pi.push(k);
          const pj = [];
          for (let k = j;k >= 0; k = par[k])
            pj.push(k);
          const setj = new Set(pj);
          const meet = pi.find((x) => setj.has(x));
          if (meet !== s)
            continue;
          best = d[i] + d[j] + 1;
          cyc = [...pi.reverse(), ...pj].map((x) => X.vs[x]);
        }
      }
    }
  }
  return { girth: best, cycle: cyc };
}

// ../shelf/discrete/src/paths.js
var ZERO = new Rational(0n);

class Heap {
  constructor(less) {
    this.a = [];
    this.less = less;
  }
  get size() {
    return this.a.length;
  }
  push(x) {
    const a = this.a;
    a.push(x);
    for (let i = a.length - 1;i > 0; ) {
      const p = i - 1 >> 1;
      if (!this.less(a[i], a[p]))
        break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0;; ) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && this.less(a[l], a[m]))
          m = l;
        if (r < a.length && this.less(a[r], a[m]))
          m = r;
        if (m === i)
          break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}
var weightOf = (X) => {
  const w = new Map(X.edges.map((e) => [e.id, e.weight]));
  return (id) => w.get(id);
};
function negativeCycleFrom(X, parent, parentEdge, start) {
  let v = start;
  for (let k = 0;k < X.vs.length; k++)
    v = parent[v];
  const cyc = [v];
  for (let u = parent[v];u !== v; u = parent[u])
    cyc.push(u);
  cyc.push(v);
  return cyc.reverse().map((i) => X.vs[i]);
}
function shortestPaths(g, source, { weighted = g.weighted } = {}) {
  const X = indexOf(g);
  const s = X.at.get(vertexLabel(source));
  if (s === undefined)
    refuse2("bad-argument", `${String(source)} is not a vertex of this graph`);
  const n = X.vs.length;
  const W = weightOf(X);
  const w = weighted ? W : () => new Rational(1n);
  const dist = Array(n).fill(null);
  const parent = new Int32Array(n).fill(-1);
  const parentEdge = new Float64Array(n).fill(-1);
  const negative = weighted && X.edges.some((e) => e.weight.lessThan(ZERO));
  let method;
  dist[s] = ZERO;
  if (negative && !g.directed) {
    const e = X.edges.find((x) => x.weight.lessThan(ZERO));
    return { source: X.vs[s], method: "refused", negativeCycle: [e.from, e.to, e.from] };
  }
  if (!negative) {
    method = weighted ? "dijkstra" : "breadth-first";
    const done = new Uint8Array(n);
    const heap = new Heap((a, b) => a[0].lessThan(b[0]) || a[0].equals(b[0]) && a[1] < b[1]);
    heap.push([ZERO, s]);
    while (heap.size) {
      const [d, i] = heap.pop();
      if (done[i])
        continue;
      done[i] = 1;
      for (const [j, id] of X.out[i]) {
        if (done[j])
          continue;
        const nd = d.add(w(id));
        if (dist[j] === null || nd.lessThan(dist[j])) {
          dist[j] = nd;
          parent[j] = i;
          parentEdge[j] = id;
          heap.push([nd, j]);
        }
      }
    }
  } else {
    method = "bellman-ford";
    let changed = -1;
    for (let round = 0;round < n; round++) {
      changed = -1;
      for (let i = 0;i < n; i++) {
        if (dist[i] === null)
          continue;
        for (const [j, id] of X.out[i]) {
          const nd = dist[i].add(w(id));
          if (dist[j] === null || nd.lessThan(dist[j])) {
            dist[j] = nd;
            parent[j] = i;
            parentEdge[j] = id;
            changed = j;
          }
        }
      }
      if (changed < 0)
        break;
    }
    if (changed >= 0)
      return { source: X.vs[s], method, negativeCycle: negativeCycleFrom(X, parent, parentEdge, changed) };
  }
  const distance = new Map;
  const par = new Map;
  for (let i = 0;i < n; i++) {
    if (dist[i] === null)
      continue;
    distance.set(X.vs[i], dist[i]);
    par.set(X.vs[i], parent[i] >= 0 ? X.vs[parent[i]] : null);
  }
  const byId = new Map(X.edges.map((e) => [e.id, e]));
  const pathTo = (t) => {
    const j = X.at.get(vertexLabel(t));
    if (j === undefined)
      refuse2("bad-argument", `${String(t)} is not a vertex of this graph`);
    if (dist[j] === null)
      return null;
    const path = [];
    const edges = [];
    for (let k = j;k >= 0; k = parent[k]) {
      path.push(X.vs[k]);
      if (parent[k] >= 0) {
        const e = byId.get(parentEdge[k]);
        edges.push(e.from === X.vs[parent[k]] ? e : { id: e.id, from: X.vs[parent[k]], to: X.vs[k], weight: e.weight });
      }
    }
    return { distance: dist[j], path: path.reverse(), edges: edges.reverse() };
  };
  return { source: X.vs[s], method, distance, parent: par, pathTo, negativeCycle: null };
}
function shortestPath(g, s, t, options) {
  const r = shortestPaths(g, s, options);
  if (r.negativeCycle) {
    const err = new DiscreteError2("negative-cycle", `no shortest path: the cycle ${r.negativeCycle.join(" → ")} has negative total weight`);
    err.cycle = r.negativeCycle;
    throw err;
  }
  return r.pathTo(t);
}
function allPairsShortestPaths(g, { weighted = g.weighted } = {}) {
  const X = indexOf(g);
  const n = X.vs.length;
  const W = weightOf(X);
  const D = X.vs.map(() => Array(n).fill(null));
  const next = X.vs.map(() => new Int32Array(n).fill(-1));
  for (let i = 0;i < n; i++) {
    D[i][i] = ZERO;
    next[i][i] = i;
  }
  for (let i = 0;i < n; i++) {
    for (const [j, id] of X.out[i]) {
      const w = weighted ? W(id) : new Rational(1n);
      if (i === j) {
        if (w.lessThan(ZERO))
          D[i][i] = w;
        continue;
      }
      if (D[i][j] === null || w.lessThan(D[i][j])) {
        D[i][j] = w;
        next[i][j] = j;
      }
    }
  }
  for (let k = 0;k < n; k++) {
    for (let i = 0;i < n; i++) {
      if (D[i][k] === null)
        continue;
      for (let j = 0;j < n; j++) {
        if (D[k][j] === null)
          continue;
        const nd = D[i][k].add(D[k][j]);
        if (D[i][j] === null || nd.lessThan(D[i][j])) {
          D[i][j] = nd;
          next[i][j] = next[i][k];
        }
      }
    }
  }
  const bad = D.findIndex((row, i) => row[i].lessThan(ZERO));
  if (bad >= 0) {
    const r = shortestPaths(g, X.vs[bad], { weighted });
    return { vertices: X.vs, negativeCycle: r.negativeCycle ?? [X.vs[bad], X.vs[bad]] };
  }
  const at = (v) => {
    const i = X.at.get(vertexLabel(v));
    if (i === undefined)
      refuse2("bad-argument", `${String(v)} is not a vertex of this graph`);
    return i;
  };
  return {
    vertices: X.vs,
    matrix: D,
    negativeCycle: null,
    distance: (u, v) => D[at(u)][at(v)],
    path: (u, v) => {
      let i = at(u);
      const j = at(v);
      if (D[i][j] === null)
        return null;
      const p = [X.vs[i]];
      while (i !== j) {
        i = next[i][j];
        p.push(X.vs[i]);
      }
      return p;
    }
  };
}
function eulerTour(g, { closed: wantClosed = false } = {}) {
  const X = indexOf(g);
  const n = X.vs.length;
  if (X.edges.length === 0)
    return { exists: true, closed: true, vertices: n ? [X.vs[0]] : [], edges: [] };
  const busy = X.vs.filter((v, i) => X.und[i].length > 0);
  const comps = components(g).filter((c) => c.some((v) => busy.includes(v)));
  if (comps.length > 1)
    return { exists: false, reason: "the edges lie in more than one component", components: comps.filter((c) => c.length > 1 || busy.includes(c[0])) };
  let start = X.vs.indexOf(busy[0]);
  let isClosed = true;
  if (g.directed) {
    const bal = X.vs.map((_, i) => X.out[i].length - X.inn[i].length);
    const plus = bal.flatMap((b, i) => b === 1 ? [i] : []);
    const minus = bal.flatMap((b, i) => b === -1 ? [i] : []);
    const off = bal.flatMap((b, i) => b !== 0 ? [i] : []);
    if (off.length) {
      if (wantClosed || off.length !== 2 || plus.length !== 1 || minus.length !== 1) {
        return { exists: false, reason: wantClosed ? "a closed tour needs in-degree = out-degree at every vertex" : "a tour needs every vertex balanced, except possibly one with one more edge out and one with one more edge in", unbalanced: off.map((i) => ({ vertex: X.vs[i], out: X.out[i].length, in: X.inn[i].length })) };
      }
      start = plus[0];
      isClosed = false;
    }
  } else {
    const odd = X.vs.filter((v) => g.degree(v) % 2 === 1);
    if (odd.length) {
      if (wantClosed || odd.length !== 2)
        return { exists: false, reason: wantClosed ? "a closed tour needs every degree even" : `a tour needs 0 or 2 vertices of odd degree; this graph has ${odd.length}`, odd };
      start = X.at.get(odd[0]);
      isClosed = false;
    }
  }
  const adj = g.directed ? X.out : X.und;
  const used = new Set;
  const ptr = new Int32Array(n);
  const stack = [[start, -1]];
  const tour = [];
  while (stack.length) {
    const top = stack[stack.length - 1];
    const v = top[0];
    while (ptr[v] < adj[v].length && used.has(adj[v][ptr[v]][1]))
      ptr[v]++;
    if (ptr[v] < adj[v].length) {
      const [w, id] = adj[v][ptr[v]++];
      used.add(id);
      stack.push([w, id]);
    } else
      tour.push(stack.pop());
  }
  tour.reverse();
  const byId = new Map(X.edges.map((e) => [e.id, e]));
  const vertices = tour.map(([v]) => X.vs[v]);
  const edges = tour.slice(1).map(([v, id], k) => {
    const e = byId.get(id);
    const from = vertices[k];
    return e.from === from ? e : { id: e.id, from, to: X.vs[v], weight: e.weight };
  });
  return { exists: true, closed: isClosed, vertices, edges };
}
var HAMILTON_LIMIT = 20;
function hamilton(g, cycle) {
  const X = indexOf(g);
  const n = X.vs.length;
  if (n === 0)
    refuse2("bad-argument", "the empty graph has no Hamilton path or cycle");
  if (n > HAMILTON_LIMIT)
    refuse2("too-large", `the exhaustive search is limited to ${HAMILTON_LIMIT} vertices; this graph has ${n}`);
  if (cycle && !g.directed && n < 3)
    return { exists: false, reason: "a Hamilton cycle needs at least 3 vertices" };
  if (cycle && n === 1)
    return { exists: false, reason: "a Hamilton cycle needs at least 2 vertices" };
  const strongOrWeak = components(g);
  if (strongOrWeak.length > 1)
    return { exists: false, reason: "the graph is not connected", components: strongOrWeak };
  if (cycle && !g.directed) {
    const low = X.vs.find((v) => g.neighbors(v).filter((u) => u !== v).length < 2);
    if (low !== undefined)
      return { exists: false, reason: `${String(low)} has fewer than two neighbours`, vertex: low };
    const cut = biconnected(g).cutVertices;
    if (cut.length)
      return { exists: false, reason: `${String(cut[0])} is a cut vertex, and a cycle through every vertex has none`, vertex: cut[0] };
  }
  const adjSrc = g.directed ? X.out : X.und;
  const adj = new Int32Array(n);
  for (let i = 0;i < n; i++)
    for (const [j] of adjSrc[i])
      if (i !== j)
        adj[i] |= 1 << j;
  const full = (1 << n) - 1;
  const dp = new Int32Array(1 << n);
  if (cycle)
    dp[1] = 1;
  else
    for (let i = 0;i < n; i++)
      dp[1 << i] = 1 << i;
  for (let mask = 1;mask <= full; mask++) {
    let ends = dp[mask];
    if (!ends)
      continue;
    while (ends) {
      const b = ends & -ends;
      ends ^= b;
      const v = 31 - Math.clz32(b);
      let nxt = adj[v] & ~mask;
      while (nxt) {
        const c = nxt & -nxt;
        nxt ^= c;
        dp[mask | c] |= c;
      }
    }
  }
  let last = -1;
  for (let v = 0;v < n; v++) {
    if (!(dp[full] & 1 << v))
      continue;
    if (!cycle || adj[v] & 1) {
      last = v;
      break;
    }
  }
  if (last < 0)
    return { exists: false, reason: `no ${cycle ? "cycle" : "path"} through every vertex: an exhaustive search over all ${2 ** n} vertex sets found none` };
  const order = [last];
  let mask = full;
  let v = last;
  while (mask !== (cycle ? 1 : 1 << v)) {
    const prev = mask ^ 1 << v;
    let u = 0;
    for (;u < n; u++)
      if (dp[prev] & 1 << u && adj[u] & 1 << v)
        break;
    order.push(u);
    mask = prev;
    v = u;
  }
  order.reverse();
  const vs = order.map((i) => X.vs[i]);
  return cycle ? { exists: true, cycle: [...vs, vs[0]] } : { exists: true, path: vs };
}
function hamiltonCycle(g) {
  return hamilton(g, true);
}
function hamiltonPath(g) {
  return hamilton(g, false);
}

// ../shelf/discrete/src/trees.js
function isForest(g) {
  return findCycle(g.directed ? g.underlying({ multi: true }) : g) === null;
}
function isTree(g) {
  return g.order > 0 && g.size === g.order - 1 && components(g).length === 1;
}

class UnionFind {
  constructor(n) {
    this.p = Int32Array.from({ length: n }, (_, i) => i);
  }
  find(x) {
    while (this.p[x] !== x)
      x = this.p[x] = this.p[this.p[x]];
    return x;
  }
  union(a, b) {
    a = this.find(a);
    b = this.find(b);
    if (a === b)
      return false;
    this.p[a] = b;
    return true;
  }
}
function minimumSpanningTree(g, { method = "kruskal", maximum = false } = {}) {
  if (g.directed)
    refuse2("bad-argument", "spanning trees here are for undirected graphs (a directed graph needs an arborescence)");
  const X = indexOf(g);
  const n = X.vs.length;
  const less = (a, b) => {
    const c = a.weight.compareTo(b.weight) * (maximum ? -1 : 1);
    return c < 0 || c === 0 && a.id < b.id;
  };
  const chosen = [];
  if (method === "kruskal") {
    const uf = new UnionFind(n);
    const sorted = [...X.edges].sort((a, b) => less(a, b) ? -1 : less(b, a) ? 1 : 0);
    for (const e of sorted)
      if (uf.union(X.at.get(e.from), X.at.get(e.to)))
        chosen.push(e);
  } else if (method === "prim") {
    const inTree = new Uint8Array(n);
    const byId = new Map(X.edges.map((e) => [e.id, e]));
    for (let r = 0;r < n; r++) {
      if (inTree[r])
        continue;
      inTree[r] = 1;
      const heap = new Heap((a, b) => less(a, b));
      for (const [, id] of X.und[r])
        heap.push(byId.get(id));
      while (heap.size) {
        const e = heap.pop();
        const a = X.at.get(e.from);
        const b = X.at.get(e.to);
        const fresh = inTree[a] ? inTree[b] ? -1 : b : a;
        if (fresh < 0)
          continue;
        inTree[fresh] = 1;
        chosen.push(e);
        for (const [, id] of X.und[fresh])
          heap.push(byId.get(id));
      }
    }
  } else
    refuse2("bad-argument", `method is "kruskal" or "prim", not ${JSON.stringify(method)}`);
  const tree = new Graph;
  tree.addVertex(...X.vs);
  for (const e of chosen)
    tree.addEdge(e.from, e.to, g.weighted ? e.weight : undefined);
  const weight = chosen.reduce((s, e) => s.add(e.weight), new Rational(0n));
  return { weight, edges: chosen, tree, connected: chosen.length === n - 1 && n > 0, method };
}
function determinant(rows) {
  const a = rows.map((r) => r.map((x) => BigInt(x)));
  const n = a.length;
  if (n === 0)
    return 1n;
  let sign = 1n;
  let prev = 1n;
  for (let k = 0;k < n - 1; k++) {
    if (a[k][k] === 0n) {
      const s = a.findIndex((r, i) => i > k && r[k] !== 0n);
      if (s < 0)
        return 0n;
      [a[k], a[s]] = [a[s], a[k]];
      sign = -sign;
    }
    for (let i = k + 1;i < n; i++) {
      for (let j = k + 1;j < n; j++)
        a[i][j] = (a[i][j] * a[k][k] - a[i][k] * a[k][j]) / prev;
    }
    prev = a[k][k];
  }
  return sign * a[n - 1][n - 1];
}
function spanningTreeCount(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  if (n === 0)
    refuse2("bad-argument", "the empty graph has no spanning tree");
  const L = X.vs.map(() => Array(n).fill(0n));
  for (const e of X.edges) {
    const i = X.at.get(e.from);
    const j = X.at.get(e.to);
    if (i === j)
      continue;
    L[i][i] += 1n;
    L[j][j] += 1n;
    L[i][j] -= 1n;
    L[j][i] -= 1n;
  }
  return determinant(L.slice(1).map((r) => r.slice(1)));
}
var natural = (a, b) => typeof a === typeof b ? a < b ? -1 : a > b ? 1 : 0 : typeof a === "string" ? 1 : -1;
function prufer(tree, { vertices } = {}) {
  if (tree.directed || !isTree(tree))
    refuse2("bad-argument", "a Prüfer code is defined for an undirected tree");
  const vs = vertices ? vertices.map(vertexLabel) : [...tree.vertices()].sort(natural);
  if (vs.length !== tree.order || vs.some((v) => !tree.hasVertex(v)))
    refuse2("bad-argument", "vertices must list exactly the vertices of the tree");
  const n = vs.length;
  if (n < 2)
    return [];
  const at = new Map(vs.map((v, i) => [v, i]));
  const deg = vs.map((v) => tree.degree(v));
  const nb = vs.map((v) => tree.neighbors(v).map((u) => at.get(u)));
  const removed = new Uint8Array(n);
  const code = [];
  let ptr = deg.findIndex((d) => d === 1);
  let leaf = ptr;
  for (let k = 0;k < n - 2; k++) {
    removed[leaf] = 1;
    const p = nb[leaf].find((u) => !removed[u]);
    code.push(vs[p]);
    if (--deg[p] === 1 && p < ptr)
      leaf = p;
    else {
      ptr++;
      while (deg[ptr] !== 1 || removed[ptr])
        ptr++;
      leaf = ptr;
    }
  }
  return code;
}
function fromPrufer(code, vertices) {
  const n = vertices ? vertices.length : code.length + 2;
  if (n !== code.length + 2)
    refuse2("bad-argument", `a code of length ${code.length} names a tree on ${code.length + 2} vertices`);
  const vs = vertices ? vertices.map(vertexLabel) : Array.from({ length: n }, (_, i) => i + 1);
  const at = new Map(vs.map((v, i) => [v, i]));
  if (at.size !== n)
    refuse2("bad-argument", "the vertex labels must be distinct");
  const c = code.map((x) => {
    const i = at.get(vertexLabel(x));
    if (i === undefined)
      refuse2("not-in-family", `${String(x)} is not one of the vertices`);
    return i;
  });
  const deg = new Int32Array(n).fill(1);
  for (const i of c)
    deg[i]++;
  const t = new Graph;
  t.addVertex(...vs);
  let ptr = deg.findIndex((d) => d === 1);
  let leaf = ptr;
  for (const p of c) {
    t.addEdge(vs[leaf], vs[p]);
    deg[leaf] = 0;
    if (--deg[p] === 1 && p < ptr)
      leaf = p;
    else {
      ptr++;
      while (deg[ptr] !== 1)
        ptr++;
      leaf = ptr;
    }
  }
  const rest = [...deg.keys()].filter((i) => deg[i] === 1);
  if (n >= 2)
    t.addEdge(vs[rest[0]], vs[rest[1]]);
  return t;
}
function labelledTrees(spec) {
  const vs = Array.isArray(spec) ? spec.map(vertexLabel) : Array.from({ length: size(spec, "n", 1e5) }, (_, i) => i + 1);
  const sorted = [...vs].sort(natural);
  const n = vs.length;
  if (n === 0)
    refuse2("bad-argument", "there are no trees on no vertices");
  const N = BigInt(n);
  const k = Math.max(0, n - 2);
  const count = n === 1 ? 1n : N ** BigInt(k);
  const at = new Map(sorted.map((v, i) => [v, BigInt(i)]));
  const unrank = (r) => {
    if (n === 1)
      return new Graph().addVertex(sorted[0]);
    const code = Array(k);
    for (let p = k - 1;p >= 0; p--) {
      code[p] = sorted[Number(r % N)];
      r /= N;
    }
    return fromPrufer(code, sorted);
  };
  const rank = (t) => {
    if (!(t instanceof Graph) || t.order !== n || sorted.some((v) => !t.hasVertex(v)))
      refuse2("not-in-family", `not a tree on these ${n} vertices`);
    if (!isTree(t))
      refuse2("not-in-family", "not a tree");
    if (n === 1)
      return 0n;
    return prufer(t, { vertices: sorted }).reduce((r, x) => r * N + at.get(x), 0n);
  };
  return new Family2({ name: `labelled trees on ${n} vertices`, count, unrank, rank, order: "by Prüfer code" });
}
function randomTree(spec, generator) {
  return labelledTrees(spec).random(generator instanceof Random2 ? generator : new Random2(generator ?? 0));
}

// ../shelf/discrete/src/lp.js
var ZERO2 = new Rational(0n);
var ONE2 = new Rational(1n);
var sgn = (r) => r.numerator > 0n ? 1 : r.numerator < 0n ? -1 : 0;
var isZero = (r) => r.numerator === 0n;
var sum = (xs) => xs.reduce((a, b) => a.add(b), ZERO2);
var dot = (a, b) => a.reduce((s, v, i) => isZero(v) || isZero(b[i]) ? s : s.add(v.multiply(b[i])), ZERO2);
function exact(v, what = "value") {
  try {
    if (typeof v === "number" && !Number.isInteger(v) && Number.isFinite(v))
      return new Rational(String(v));
    return toWeight(v);
  } catch {
    refuse2("not-exact", `cannot read ${String(v)} as an exact ${what}`);
  }
}
var RELATIONS = { "<=": "<=", "≤": "<=", ">=": ">=", "≥": ">=", "=": "=", "==": "=" };
function parseProblem(problem) {
  if (problem instanceof Problem)
    return problem;
  if (!problem || typeof problem !== "object")
    refuse2("bad-problem", "a linear program is an object with maximize or minimize, and constraints");
  const sense = "maximize" in problem ? "maximize" : ("minimize" in problem) ? "minimize" : null;
  if (!sense)
    refuse2("bad-problem", "say maximize or minimize");
  const objective = problem[sense];
  const raw = (problem.constraints ?? problem.subjectTo ?? []).map((c, i) => {
    if (Array.isArray(c))
      return { coefficients: c[0], relation: c[1], rhs: c[2], name: c[3] ?? `c${i + 1}` };
    return { name: `c${i + 1}`, ...c };
  });
  let names = problem.names ? [...problem.names].map(String) : null;
  if (!names) {
    const keyed = [objective, ...raw.map((c) => c.coefficients)].filter((v) => v && !Array.isArray(v));
    if (keyed.length) {
      const seen = [];
      for (const o of keyed)
        for (const k of Object.keys(o))
          if (!seen.includes(k))
            seen.push(k);
      names = seen;
    } else {
      const n = Math.max(Array.isArray(objective) ? objective.length : 0, ...raw.map((c) => c.coefficients.length));
      names = Array.from({ length: n }, (_, i) => `x${i + 1}`);
    }
  }
  const n = names.length;
  const vec = (v, what) => {
    if (Array.isArray(v)) {
      if (v.length > n)
        refuse2("bad-problem", `${what} has ${v.length} coefficients for ${n} variables`);
      return names.map((_, j) => j < v.length ? exact(v[j], "coefficient") : ZERO2);
    }
    for (const k of Object.keys(v))
      if (!names.includes(k))
        refuse2("bad-problem", `${what} names an unknown variable ${k}`);
    return names.map((k) => (k in v) ? exact(v[k], "coefficient") : ZERO2);
  };
  const c = vec(objective, "the objective");
  const rows = raw.map((r) => {
    const rel = RELATIONS[r.relation];
    if (!rel)
      refuse2("bad-problem", `unknown relation ${r.relation}: use "<=", ">=" or "="`);
    return Object.freeze({ name: String(r.name), a: Object.freeze(vec(r.coefficients, `constraint ${r.name}`)), relation: rel, b: exact(r.rhs, "right-hand side") });
  });
  const free = new Array(n).fill(false);
  for (const f of problem.free ?? []) {
    const j = typeof f === "number" ? f : names.indexOf(String(f));
    if (j < 0 || j >= n)
      refuse2("bad-problem", `free names an unknown variable ${f}`);
    free[j] = true;
  }
  return new Problem(sense, names, c, rows, free);
}

class Problem {
  constructor(sense, names, c, rows, free) {
    this.sense = sense;
    this.names = Object.freeze(names);
    this.c = Object.freeze(c);
    this.rows = Object.freeze(rows);
    this.free = Object.freeze(free);
    Object.freeze(this);
  }
  withRows(more) {
    return new Problem(this.sense, this.names, this.c, [...this.rows, ...more], this.free);
  }
  toString() {
    const term = (a) => a.map((v, j) => isZero(v) ? null : `${sgn(v) < 0 ? "− " : "+ "}${v.abs().equals(ONE2) ? "" : `${v.abs()}·`}${this.names[j]}`).filter(Boolean).join(" ").replace(/^\+ /, "").replace(/^− /, "−") || "0";
    const lines = [`${this.sense} ${term(this.c)}`];
    for (const r of this.rows)
      lines.push(`  ${r.name}: ${term(r.a)} ${r.relation === "<=" ? "≤" : r.relation === ">=" ? "≥" : "="} ${r.b}`);
    const nonneg = this.names.filter((_, j) => !this.free[j]);
    if (nonneg.length)
      lines.push(`  ${nonneg.join(", ")} ≥ 0`);
    return lines.join(`
`);
  }
}
function solveSquare(M, rhs) {
  const n = M.length;
  const A = M.map((row, i) => [...row, rhs[i]]);
  for (let col = 0;col < n; col++) {
    let p = col;
    while (p < n && isZero(A[p][col]))
      p++;
    if (p === n)
      return null;
    [A[col], A[p]] = [A[p], A[col]];
    const inv = ONE2.divide(A[col][col]);
    A[col] = A[col].map((v) => v.multiply(inv));
    for (let r = 0;r < n; r++) {
      if (r === col || isZero(A[r][col]))
        continue;
      const f = A[r][col];
      A[r] = A[r].map((v, k) => v.subtract(f.multiply(A[col][k])));
    }
  }
  return A.map((row) => row[n]);
}
function standardForm(P) {
  const m = P.rows.length;
  const n = P.names.length;
  const flip = P.sense === "minimize" ? -1 : 1;
  const cols = [];
  for (let j = 0;j < n; j++) {
    cols.push({ kind: "x", j, sign: 1 });
    if (P.free[j])
      cols.push({ kind: "x", j, sign: -1 });
  }
  const s = P.rows.map((r) => sgn(r.b) < 0 ? -1 : 1);
  const rel = P.rows.map((r, i) => s[i] > 0 ? r.relation : r.relation === "<=" ? ">=" : r.relation === ">=" ? "<=" : "=");
  for (let i = 0;i < m; i++)
    if (rel[i] !== "=")
      cols.push({ kind: "slack", i, sign: rel[i] === "<=" ? 1 : -1 });
  const basis = new Array(m).fill(-1);
  for (let i = 0;i < m; i++) {
    if (rel[i] === "<=")
      basis[i] = cols.findIndex((c) => c.kind === "slack" && c.i === i);
    else {
      cols.push({ kind: "art", i });
      basis[i] = cols.length - 1;
    }
  }
  const N = cols.length;
  const T = P.rows.map((r, i) => {
    const row = new Array(N + 1).fill(ZERO2);
    cols.forEach((c, k) => {
      if (c.kind === "x")
        row[k] = c.sign * s[i] > 0 ? r.a[c.j] : r.a[c.j].negate();
      else if (c.i === i)
        row[k] = c.kind === "slack" ? c.sign > 0 ? ONE2 : ONE2.negate() : ONE2;
    });
    row[N] = s[i] > 0 ? r.b : r.b.negate();
    return row;
  });
  const cost = cols.map((c) => c.kind === "x" ? (c.sign > 0 ? P.c[c.j] : P.c[c.j].negate()).multiply(new Rational(BigInt(flip))) : ZERO2);
  return { T, basis, cols, cost, s, N, m, n };
}
function pivot(T, basis, r, e) {
  const N = T[0].length;
  const inv = ONE2.divide(T[r][e]);
  T[r] = T[r].map((v) => isZero(v) ? v : v.multiply(inv));
  for (let i = 0;i < T.length; i++) {
    if (i === r || isZero(T[i][e]))
      continue;
    const f = T[i][e];
    const pr = T[r];
    const row = T[i];
    for (let k = 0;k < N; k++)
      if (!isZero(pr[k]))
        row[k] = row[k].subtract(f.multiply(pr[k]));
  }
  basis[r] = e;
}
function simplex(T, basis, c, allowed, limit) {
  const m = T.length;
  const N = c.length;
  let pivots = 0;
  for (;; ) {
    let e = -1;
    for (let j = 0;j < N && e < 0; j++) {
      if (!allowed[j] || basis.includes(j))
        continue;
      let d = c[j].negate();
      for (let i = 0;i < m; i++)
        if (!isZero(T[i][j]) && !isZero(c[basis[i]]))
          d = d.add(c[basis[i]].multiply(T[i][j]));
      if (sgn(d) < 0)
        e = j;
    }
    if (e < 0)
      return { status: "optimal", pivots };
    let r = -1;
    let best = null;
    for (let i = 0;i < m; i++) {
      if (sgn(T[i][e]) <= 0)
        continue;
      const ratio = T[i][N].divide(T[i][e]);
      const k = best === null ? -1 : ratio.compareTo(best);
      if (best === null || k < 0 || k === 0 && basis[i] < basis[r]) {
        best = ratio;
        r = i;
      }
    }
    if (r < 0)
      return { status: "unbounded", entering: e, pivots };
    pivot(T, basis, r, e);
    if (++pivots > limit)
      refuse2("too-hard", `the simplex method took more than ${limit} pivots`);
  }
}
function standardDuals(T0, basis, c) {
  const m = basis.length;
  const B = Array.from({ length: m }, (_, k) => Array.from({ length: m }, (_, i) => T0[i][basis[k]]));
  const y = solveSquare(B, basis.map((j) => c[j]));
  if (!y)
    throw new Error("internal: the final basis is singular");
  return y;
}
function linearProgram(problem, { maxPivots = 1e5 } = {}) {
  const P = parseProblem(problem);
  const S = standardForm(P);
  const { T, basis, cols, cost, N, m } = S;
  const T0 = T.map((row) => [...row]);
  const isArt = cols.map((c) => c.kind === "art");
  let pivots = 0;
  if (isArt.some(Boolean)) {
    const c1 = cols.map((c) => c.kind === "art" ? ONE2.negate() : ZERO2);
    const r1 = simplex(T, basis, c1, cols.map(() => true), maxPivots);
    pivots += r1.pivots;
    const infeasibility = sum(basis.map((j, i) => isArt[j] ? T[i][N] : ZERO2));
    if (sgn(infeasibility) > 0) {
      const ys = standardDuals(T0, basis, c1);
      const farkas = ys.map((v, i) => S.s[i] > 0 ? v : v.negate());
      return new LPResult(P, { status: "infeasible", farkas, pivots });
    }
    for (let i = 0;i < m; i++) {
      if (!isArt[basis[i]])
        continue;
      const j = cols.findIndex((c, k) => !isArt[k] && !basis.includes(k) && !isZero(T[i][k]));
      if (j >= 0)
        pivot(T, basis, i, j);
    }
  }
  const r2 = simplex(T, basis, cost, isArt.map((a) => !a), maxPivots);
  pivots += r2.pivots;
  const z = new Array(N).fill(ZERO2);
  basis.forEach((j, i) => z[j] = T[i][N]);
  const x = P.names.map((_, j) => {
    let v = ZERO2;
    cols.forEach((c, k) => {
      if (c.kind === "x" && c.j === j)
        v = c.sign > 0 ? v.add(z[k]) : v.subtract(z[k]);
    });
    return v;
  });
  if (r2.status === "unbounded") {
    const e = r2.entering;
    const dz = new Array(N).fill(ZERO2);
    dz[e] = ONE2;
    basis.forEach((j, i) => dz[j] = T[i][e].negate());
    const ray = P.names.map((_, j) => {
      let v = ZERO2;
      cols.forEach((c, k) => {
        if (c.kind === "x" && c.j === j)
          v = c.sign > 0 ? v.add(dz[k]) : v.subtract(dz[k]);
      });
      return v;
    });
    return new LPResult(P, { status: "unbounded", x, ray, pivots });
  }
  const ys = standardDuals(T0, basis, cost);
  const flip = P.sense === "minimize" ? -1 : 1;
  const dual = ys.map((v, i) => S.s[i] * flip > 0 ? v : v.negate());
  return new LPResult(P, { status: "optimal", x, dual, pivots });
}

class LPResult {
  constructor(problem, { status, x = null, dual = null, farkas = null, ray = null, pivots = 0 }) {
    this.problem = problem;
    this.status = status;
    this.x = x && Object.freeze(x);
    this.dual = dual && Object.freeze(dual);
    this.farkas = farkas && Object.freeze(farkas);
    this.ray = ray && Object.freeze(ray);
    this.pivots = pivots;
    this.value = status === "optimal" ? dot(problem.c, x) : null;
    Object.freeze(this);
  }
  get solution() {
    return this.x && Object.fromEntries(this.problem.names.map((k, j) => [k, this.x[j]]));
  }
  get prices() {
    return this.dual && Object.fromEntries(this.problem.rows.map((r, i) => [r.name, this.dual[i]]));
  }
  get binding() {
    if (!this.x)
      return null;
    return this.problem.rows.filter((r) => dot(r.a, this.x).equals(r.b)).map((r) => r.name);
  }
  check() {
    return checkLinearProgram(this.problem, this);
  }
  toString() {
    if (this.status === "infeasible")
      return "infeasible (Farkas certificate attached)";
    if (this.status === "unbounded")
      return `unbounded: ${this.problem.sense === "maximize" ? "+∞" : "−∞"} along a ray`;
    return `optimal: ${this.value} at ${this.problem.names.map((k, j) => `${k} = ${this.x[j]}`).join(", ")}`;
  }
}
var fail = (why) => refuse2("certificate-fails", why);
var holds = (lhs, rel, b) => {
  const k = lhs.compareTo(b);
  return rel === "<=" ? k <= 0 : rel === ">=" ? k >= 0 : k === 0;
};
function isFeasible(problem, x) {
  const P = parseProblem(problem);
  const xs = x.map((v) => exact(v));
  if (xs.length !== P.names.length)
    return false;
  if (xs.some((v, j) => !P.free[j] && sgn(v) < 0))
    return false;
  return P.rows.every((r) => holds(dot(r.a, xs), r.relation, r.b));
}
function checkLinearProgram(problem, result) {
  const P = parseProblem(problem);
  const n = P.names.length;
  const max = P.sense === "maximize";
  const rows = P.rows;
  if (result.status === "optimal" || result.status === "unbounded") {
    if (!isFeasible(P, result.x))
      fail("the solution breaks a constraint");
  }
  if (result.status === "optimal") {
    const y = result.dual;
    if (!y || y.length !== rows.length)
      fail("no dual solution");
    rows.forEach((r, i) => {
      const s = sgn(y[i]);
      const want = r.relation === "=" ? 0 : r.relation === "<=" === max ? 1 : -1;
      if (want !== 0 && s !== 0 && s !== want)
        fail(`the price of ${r.name} has the wrong sign`);
    });
    for (let j = 0;j < n; j++) {
      const red = P.c[j].subtract(sum(rows.map((r, i) => r.a[j].multiply(y[i]))));
      if (P.free[j] ? !isZero(red) : sgn(red) === (max ? 1 : -1))
        fail(`the dual constraint for ${P.names[j]} fails`);
    }
    const primal = dot(P.c, result.x);
    const dualValue = dot(rows.map((r) => r.b), y);
    if (!primal.equals(dualValue))
      fail(`c·x = ${primal} but b·y = ${dualValue}`);
    return true;
  }
  if (result.status === "infeasible") {
    const y = result.farkas;
    if (!y || y.length !== rows.length)
      fail("no Farkas vector");
    rows.forEach((r, i) => {
      if (r.relation === "<=" && sgn(y[i]) < 0)
        fail(`the multiplier of ${r.name} must be ≥ 0`);
      if (r.relation === ">=" && sgn(y[i]) > 0)
        fail(`the multiplier of ${r.name} must be ≤ 0`);
    });
    for (let j = 0;j < n; j++) {
      const col = sum(rows.map((r, i) => r.a[j].multiply(y[i])));
      if (P.free[j] ? !isZero(col) : sgn(col) < 0)
        fail(`the combination fails for ${P.names[j]}`);
    }
    if (sgn(dot(rows.map((r) => r.b), y)) >= 0)
      fail("the combination's right-hand side is not negative");
    return true;
  }
  if (result.status === "unbounded") {
    const d = result.ray;
    if (!d || d.length !== n)
      fail("no ray");
    if (d.some((v, j) => !P.free[j] && sgn(v) < 0))
      fail("the ray leaves the sign conditions");
    rows.forEach((r) => {
      if (!holds(dot(r.a, d), r.relation, ZERO2))
        fail(`the ray breaks ${r.name}`);
    });
    if (sgn(dot(P.c, d)) !== (max ? 1 : -1))
      fail("the ray does not improve the objective");
    return true;
  }
  fail(`unknown status ${result.status}`);
}
var isWhole = (r) => r.denominator === 1n;
var floorOf = (r) => new Rational(r.floor());
function integerProgram(problem, { integer, binary, maxNodes = 20000 } = {}) {
  let P = parseProblem(problem);
  const indexOf = (v) => typeof v === "number" ? v : P.names.indexOf(String(v));
  const bins = binary === undefined || binary === false ? [] : binary === true ? P.names.map((_, j) => j) : binary.map(indexOf);
  if (bins.some((j) => j < 0 || j >= P.names.length))
    refuse2("bad-problem", "binary names an unknown variable");
  if (bins.some((j) => P.free[j]))
    refuse2("bad-problem", "a binary variable cannot also be free");
  if (bins.length)
    P = P.withRows(bins.map((j) => ({ name: `${P.names[j]} ≤ 1`, a: P.names.map((_, k) => k === j ? ONE2 : ZERO2), relation: "<=", b: ONE2 })));
  let ints = integer === undefined || integer === true ? bins.length && integer === undefined ? [] : P.names.map((_, j) => j) : integer.map(indexOf);
  if (ints.some((j) => j < 0 || j >= P.names.length))
    refuse2("bad-problem", "integer names an unknown variable");
  ints = [...new Set([...ints, ...bins])].sort((a, b) => a - b);
  const max = P.sense === "maximize";
  const better = (a, b) => max ? a.compareTo(b) > 0 : a.compareTo(b) < 0;
  const root = linearProgram(P);
  if (root.status === "infeasible")
    return new IPResult(P, ints, { status: "infeasible", nodes: 1, relaxation: root });
  if (root.status === "unbounded")
    refuse2("unbounded-relaxation", "the relaxation is unbounded, so branch and bound cannot bound the search");
  let best = null;
  let nodes = 0;
  const stack = [[]];
  while (stack.length) {
    const extra = stack.pop();
    if (++nodes > maxNodes)
      refuse2("too-hard", `branch and bound needed more than ${maxNodes} subproblems`);
    const r = extra.length ? linearProgram(P.withRows(extra)) : root;
    if (r.status !== "optimal")
      continue;
    if (best && !better(r.value, best.value))
      continue;
    const j = ints.find((k) => !isWhole(r.x[k]));
    if (j === undefined) {
      best = r;
      continue;
    }
    const f = floorOf(r.x[j]);
    const a = P.names.map((_, k) => k === j ? ONE2 : ZERO2);
    const down = { name: `${P.names[j]} ≤ ${f}`, a, relation: "<=", b: f };
    const up = { name: `${P.names[j]} ≥ ${f.add(ONE2)}`, a, relation: ">=", b: f.add(ONE2) };
    stack.push([...extra, down], [...extra, up]);
  }
  if (!best)
    return new IPResult(P, ints, { status: "infeasible", nodes, relaxation: root });
  return new IPResult(P, ints, { status: "optimal", x: best.x, nodes, relaxation: root });
}

class IPResult {
  constructor(problem, ints, { status, x = null, nodes, relaxation }) {
    this.problem = problem;
    this.integer = Object.freeze(ints.map((j) => problem.names[j]));
    this.status = status;
    this.x = x && Object.freeze(x);
    this.value = x ? dot(problem.c, x) : null;
    this.nodes = nodes;
    this.relaxation = relaxation;
    Object.freeze(this);
  }
  get solution() {
    return this.x && Object.fromEntries(this.problem.names.map((k, j) => [k, this.x[j]]));
  }
  check() {
    if (this.status !== "optimal")
      return true;
    if (!isFeasible(this.problem, this.x))
      fail("the solution breaks a constraint");
    for (const k of this.integer)
      if (!isWhole(this.x[this.problem.names.indexOf(k)]))
        fail(`${k} is not whole`);
    return true;
  }
  toString() {
    if (this.status !== "optimal")
      return `${this.status} (${this.nodes} subproblems)`;
    return `optimal: ${this.value} at ${this.problem.names.map((k, j) => `${k} = ${this.x[j]}`).join(", ")} (${this.nodes} subproblems; relaxation ${this.relaxation.value})`;
  }
}
function transportation(supply, demand, cost, options = {}) {
  const S = supply.map((v) => exact(v, "supply"));
  const D = demand.map((v) => exact(v, "demand"));
  if (!S.length || !D.length)
    refuse2("bad-problem", "transportation needs at least one source and one sink");
  if (cost.length !== S.length || cost.some((row) => row.length !== D.length))
    refuse2("bad-problem", `the cost table must be ${S.length} × ${D.length}`);
  if ([...S, ...D].some((v) => v.numerator < 0n))
    refuse2("bad-problem", "supplies and demands must be nonnegative");
  const C = cost.map((row) => row.map((v) => exact(v, "cost")));
  const total = (xs) => xs.reduce((s, v) => s.add(v), ZERO2);
  const gap = total(S).subtract(total(D));
  let dummy = null;
  if (gap.numerator > 0n) {
    dummy = "sink";
    D.push(gap);
    C.forEach((row) => row.push(ZERO2));
  } else if (gap.numerator < 0n) {
    dummy = "source";
    S.push(gap.negate());
    C.push(D.map(() => ZERO2));
  }
  const [m, n] = [S.length, D.length];
  const label = (i, j) => `x${i + 1}_${j + 1}`;
  const names = [];
  for (let i = 0;i < m; i++)
    for (let j = 0;j < n; j++)
      names.push(label(i, j));
  const unit = (pick) => names.map((_, k) => pick(Math.floor(k / n), k % n) ? 1 : 0);
  const constraints = [
    ...S.map((s, i) => ({ coefficients: unit((a) => a === i), relation: "=", rhs: s, name: `source ${i + 1}` })),
    ...D.map((d, j) => ({ coefficients: unit((_, b) => b === j), relation: "=", rhs: d, name: `sink ${j + 1}` }))
  ];
  const lp = linearProgram({ minimize: C.flat(), constraints, names }, options);
  if (lp.status !== "optimal")
    return Object.freeze({ status: lp.status, plan: null, cost: null, dummy, lp });
  const table = Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => lp.x[i * n + j]));
  const realRows = dummy === "source" ? table.slice(0, -1) : table;
  const plan = realRows.map((row) => dummy === "sink" ? row.slice(0, -1) : row);
  return Object.freeze({
    status: "optimal",
    plan,
    cost: lp.value,
    dummy,
    leftover: dummy === "sink" ? table.map((row) => row.at(-1)) : null,
    unmet: dummy === "source" ? table.at(-1) : null,
    lp
  });
}

// ../shelf/discrete/src/games.js
var ZERO3 = new Rational(0n);
var ONE3 = new Rational(1n);
var sgn2 = (r) => r.numerator > 0n ? 1 : r.numerator < 0n ? -1 : 0;
var sum2 = (xs) => xs.reduce((a, b) => a.add(b), ZERO3);
var maxOf = (xs) => xs.reduce((a, b) => b.compareTo(a) > 0 ? b : a);
var minOf = (xs) => xs.reduce((a, b) => b.compareTo(a) < 0 ? b : a);
function matrix(M, what) {
  if (!Array.isArray(M) || !M.length || !Array.isArray(M[0]) || !M[0].length)
    refuse2("bad-game", `${what} must be a non-empty matrix (an array of rows)`);
  const n = M[0].length;
  if (M.some((r) => !Array.isArray(r) || r.length !== n))
    refuse2("bad-game", `the rows of ${what} must have equal lengths`);
  return M.map((r) => r.map((v) => exact(v, "payoff")));
}
var labels = (given, k, prefix) => given ? [...given].map(String) : Array.from({ length: k }, (_, i) => `${prefix}${i + 1}`);
var rowPayoffs = (A, q) => A.map((r) => sum2(r.map((v, j) => v.multiply(q[j]))));
var colPayoffs = (B, p) => B[0].map((_, j) => sum2(B.map((r, i) => r[j].multiply(p[i]))));
var strategy = (v, k) => {
  const s = v.map((x) => exact(x, "probability"));
  if (s.length !== k)
    refuse2("bad-strategy", `a strategy here has ${k} entries`);
  if (s.some((x) => sgn2(x) < 0) || !sum2(s).equals(ONE3))
    refuse2("bad-strategy", "a mixed strategy is non-negative and sums to 1");
  return s;
};
var fail2 = (why) => refuse2("certificate-fails", why);
function matrixGame(A, { rows, columns } = {}) {
  const M = matrix(A, "the payoff matrix");
  const m = M.length;
  const n = M[0].length;
  const names = [...Array.from({ length: m }, (_, i) => `p${i + 1}`), "v"];
  const constraints = M[0].map((_, j) => [[...M.map((r) => r[j]), ONE3.negate()], ">=", 0, `column ${j + 1}`]);
  constraints.push([[...M.map(() => ONE3), ZERO3], "=", 1, "total"]);
  const lp = linearProgram({ maximize: [...M.map(() => ZERO3), ONE3], constraints, names, free: ["v"] });
  if (lp.status !== "optimal")
    throw new Error("internal: a matrix game always has a value");
  const p = lp.x.slice(0, m);
  const q = lp.dual.slice(0, n).map((y) => y.negate());
  return new MatrixGameSolution(M, lp.value, p, q, labels(rows, m, "r"), labels(columns, n, "c"));
}

class MatrixGameSolution {
  constructor(A, value, row, column, rowNames, columnNames) {
    this.payoffs = Object.freeze(A.map((r) => Object.freeze(r)));
    this.value = value;
    this.row = Object.freeze(row);
    this.column = Object.freeze(column);
    this.rowNames = Object.freeze(rowNames);
    this.columnNames = Object.freeze(columnNames);
    Object.freeze(this);
  }
  get fair() {
    return sgn2(this.value) === 0;
  }
  guarantee(p = this.row) {
    return minOf(colPayoffs(this.payoffs, strategy(p, this.payoffs.length)));
  }
  cap(q = this.column) {
    return maxOf(rowPayoffs(this.payoffs, strategy(q, this.payoffs[0].length)));
  }
  check() {
    const lo = this.guarantee();
    const hi = this.cap();
    if (!lo.equals(this.value) || !hi.equals(this.value))
      fail2(`the row player guarantees ${lo} and the column player caps at ${hi}, not both ${this.value}`);
    return true;
  }
  toString() {
    const mix = (s, names) => s.map((v, i) => sgn2(v) ? `${names[i]} ${v}` : null).filter(Boolean).join(", ");
    return `value ${this.value}; row plays ${mix(this.row, this.rowNames)}; column plays ${mix(this.column, this.columnNames)}`;
  }
}
function saddlePoints(A) {
  const M = matrix(A, "the payoff matrix");
  const out = [];
  M.forEach((r, i) => r.forEach((v, j) => {
    if (v.equals(minOf(r)) && v.equals(maxOf(M.map((row) => row[j]))))
      out.push({ row: i, column: j, value: v });
  }));
  return out;
}
function bimatrixGame(A, B, { rows, columns } = {}) {
  const MA = matrix(A, "the row player's payoffs");
  const MB = B === undefined ? MA.map((r) => r.map((v) => v.negate())) : matrix(B, "the column player's payoffs");
  if (MB.length !== MA.length || MB[0].length !== MA[0].length)
    refuse2("bad-game", "the two payoff matrices must have the same shape");
  return new BimatrixGame(MA, MB, labels(rows, MA.length, "r"), labels(columns, MA[0].length, "c"));
}

class BimatrixGame {
  constructor(A, B, rowNames, columnNames) {
    this.A = Object.freeze(A.map((r) => Object.freeze(r)));
    this.B = Object.freeze(B.map((r) => Object.freeze(r)));
    this.rowNames = Object.freeze(rowNames);
    this.columnNames = Object.freeze(columnNames);
    this.m = A.length;
    this.n = A[0].length;
    Object.freeze(this);
  }
  payoffs(p, q) {
    p = strategy(p, this.m);
    q = strategy(q, this.n);
    return { row: sum2(rowPayoffs(this.A, q).map((v, i) => v.multiply(p[i]))), column: sum2(colPayoffs(this.B, p).map((v, j) => v.multiply(q[j]))) };
  }
  isEquilibrium(p, q) {
    p = strategy(p, this.m);
    q = strategy(q, this.n);
    const u = rowPayoffs(this.A, q);
    const w = colPayoffs(this.B, p);
    const U = sum2(u.map((v, i) => v.multiply(p[i])));
    const W = sum2(w.map((v, j) => v.multiply(q[j])));
    return u.every((v) => v.compareTo(U) <= 0) && w.every((v) => v.compareTo(W) <= 0);
  }
  pureEquilibria() {
    const out = [];
    for (let i = 0;i < this.m; i++)
      for (let j = 0;j < this.n; j++) {
        const bestRow = this.A.every((r) => r[j].compareTo(this.A[i][j]) <= 0);
        const bestCol = this.B[i].every((v) => v.compareTo(this.B[i][j]) <= 0);
        if (bestRow && bestCol)
          out.push(this.#equilibrium(unit(this.m, i), unit(this.n, j)));
      }
    return out;
  }
  dominance({ pureOnly = false } = {}) {
    let R = [...Array(this.m).keys()];
    let C = [...Array(this.n).keys()];
    const steps = [];
    for (let changed = true;changed; ) {
      changed = false;
      for (const i of R) {
        const by = dominator(R.filter((k) => k !== i).map((k) => C.map((j) => this.A[k][j])), C.map((j) => this.A[i][j]), pureOnly);
        if (by) {
          steps.push({ player: "row", removed: this.rowNames[i], by: Object.fromEntries(R.filter((k) => k !== i).map((k, t) => [this.rowNames[k], by[t]]).filter(([, v]) => sgn2(v))) });
          R = R.filter((k) => k !== i);
          changed = true;
          break;
        }
      }
      if (changed)
        continue;
      for (const j of C) {
        const by = dominator(C.filter((k) => k !== j).map((k) => R.map((i) => this.B[i][k])), R.map((i) => this.B[i][j]), pureOnly);
        if (by) {
          steps.push({ player: "column", removed: this.columnNames[j], by: Object.fromEntries(C.filter((k) => k !== j).map((k, t) => [this.columnNames[k], by[t]]).filter(([, v]) => sgn2(v))) });
          C = C.filter((k) => k !== j);
          changed = true;
          break;
        }
      }
    }
    return { rows: R.map((i) => this.rowNames[i]), columns: C.map((j) => this.columnNames[j]), steps };
  }
  equilibria({ limit = 1e6 } = {}) {
    const { m, n } = this;
    let work = 0n;
    for (let k = 1n;k <= BigInt(Math.min(m, n)); k++)
      work += binom(BigInt(m), k) * binom(BigInt(n), k);
    if (work > BigInt(limit))
      refuse2("too-large", `support enumeration would try ${work} pairs of supports`);
    const found = [];
    let complete = true;
    const key = (p, q) => [...p, ...q].map(String).join(",");
    const seen = new Set;
    for (let k = 1;k <= Math.min(m, n); k++) {
      for (const I of combinations2([...Array(m).keys()], k)) {
        for (const J of combinations2([...Array(n).keys()], k)) {
          const q = indifferent(this.A, I, J, false);
          const p = indifferent(this.B, J, I, true);
          if (q === undefined || p === undefined) {
            complete = false;
            continue;
          }
          if (!q || !p)
            continue;
          const P = expand(p, I, m);
          const Q = expand(q, J, n);
          if (!this.isEquilibrium(P, Q))
            continue;
          const s = key(P, Q);
          if (seen.has(s))
            continue;
          seen.add(s);
          found.push(this.#equilibrium(P, Q));
        }
      }
    }
    return Object.freeze(Object.assign(found, { complete }));
  }
  lemkeHowson(k = 0, { maxPivots = 1e4 } = {}) {
    const { m, n } = this;
    if (!Number.isInteger(k) || k < 0 || k >= m + n)
      refuse2("bad-label", `the label is a whole number from 0 to ${m + n - 1}`);
    const lowest = minOf([...this.A.flat(), ...this.B.flat()]);
    const shift = ONE3.subtract(lowest);
    const A = this.A.map((r) => r.map((v) => v.add(shift)));
    const B = this.B.map((r) => r.map((v) => v.add(shift)));
    const L = m + n;
    const tabP = B[0].map((_, j) => {
      const row = new Array(L + 1).fill(ZERO3);
      for (let i = 0;i < m; i++)
        row[i] = B[i][j];
      row[m + j] = ONE3;
      row[L] = ONE3;
      return row;
    });
    const tabQ = A.map((r, i) => {
      const row = new Array(L + 1).fill(ZERO3);
      row[i] = ONE3;
      for (let j = 0;j < n; j++)
        row[m + j] = r[j];
      row[L] = ONE3;
      return row;
    });
    const basisP = Array.from({ length: n }, (_, j) => m + j);
    const basisQ = Array.from({ length: m }, (_, i) => i);
    let inP = k < m;
    let entering = k;
    for (let steps = 0;; steps++) {
      if (steps > maxPivots)
        refuse2("too-hard", "Lemke–Howson did not finish; the game may be degenerate");
      const T = inP ? tabP : tabQ;
      const basis = inP ? basisP : basisQ;
      let r = -1;
      let best = null;
      for (let i = 0;i < T.length; i++) {
        if (sgn2(T[i][entering]) <= 0)
          continue;
        const ratio = T[i][L].divide(T[i][entering]);
        const c = best === null ? -1 : ratio.compareTo(best);
        if (best === null || c < 0 || c === 0 && basis[i] < basis[r]) {
          best = ratio;
          r = i;
        }
      }
      if (r < 0)
        throw new Error("internal: Lemke–Howson found no leaving variable");
      const leaving = basis[r];
      const inv = ONE3.divide(T[r][entering]);
      T[r] = T[r].map((v) => v.multiply(inv));
      for (let i = 0;i < T.length; i++) {
        if (i === r || sgn2(T[i][entering]) === 0)
          continue;
        const f = T[i][entering];
        T[i] = T[i].map((v, c) => v.subtract(f.multiply(T[r][c])));
      }
      basis[r] = entering;
      if (leaving === k)
        break;
      entering = leaving;
      inP = !inP;
    }
    const x = new Array(m).fill(ZERO3);
    basisP.forEach((lab, i) => {
      if (lab < m)
        x[lab] = tabP[i][L];
    });
    const y = new Array(n).fill(ZERO3);
    basisQ.forEach((lab, i) => {
      if (lab >= m)
        y[lab - m] = tabQ[i][L];
    });
    const sx = sum2(x);
    const sy = sum2(y);
    const p = x.map((v) => v.divide(sx));
    const q = y.map((v) => v.divide(sy));
    if (!this.isEquilibrium(p, q))
      throw new Error("internal: Lemke–Howson ended away from an equilibrium");
    return this.#equilibrium(p, q);
  }
  #equilibrium(p, q) {
    const { row, column } = this.payoffs(p, q);
    const game = this;
    return Object.freeze({
      row: Object.freeze(p),
      column: Object.freeze(q),
      payoffs: Object.freeze({ row, column }),
      pure: p.every((v) => sgn2(v) === 0 || v.equals(ONE3)) && q.every((v) => sgn2(v) === 0 || v.equals(ONE3)),
      check: () => game.isEquilibrium(p, q) || fail2("a player gains by deviating"),
      toString() {
        const mix = (s, names) => s.map((v, i) => sgn2(v) ? v.equals(ONE3) ? names[i] : `${v} ${names[i]}` : null).filter(Boolean).join(" + ");
        return `(${mix(p, game.rowNames)}; ${mix(q, game.columnNames)}) paying ${row} and ${column}`;
      }
    });
  }
  toString() {
    return this.A.map((r, i) => r.map((v, j) => `${v},${this.B[i][j]}`).join("  ")).join(`
`);
  }
}
var unit = (k, i) => Array.from({ length: k }, (_, t) => t === i ? ONE3 : ZERO3);
var expand = (v, S, k) => {
  const out = new Array(k).fill(ZERO3);
  S.forEach((s, t) => out[s] = v[t]);
  return out;
};
var binom = (n, k) => {
  let r = 1n;
  for (let i = 0n;i < k; i++)
    r = r * (n - i) / (i + 1n);
  return r;
};
function indifferent(M, I, J, transpose) {
  const k = I.length;
  const at = (i, j) => transpose ? M[j][i] : M[i][j];
  const rows = I.map((i) => [...J.map((j) => at(i, j)), ONE3.negate()]);
  rows.push([...J.map(() => ONE3), ZERO3]);
  const rhs = [...I.map(() => ZERO3), ONE3];
  const sol = solveSquare(rows, rhs);
  if (!sol)
    return consistent(rows, rhs) ? undefined : null;
  const v = sol.slice(0, k);
  if (v.some((x) => sgn2(x) <= 0))
    return null;
  return v;
}
function consistent(M, rhs) {
  const A = M.map((r, i) => [...r, rhs[i]]);
  const cols = A[0].length - 1;
  let row = 0;
  for (let c = 0;c < cols && row < A.length; c++) {
    const p = A.findIndex((r, i) => i >= row && sgn2(r[c]) !== 0);
    if (p < 0)
      continue;
    [A[row], A[p]] = [A[p], A[row]];
    for (let i = 0;i < A.length; i++) {
      if (i === row || sgn2(A[i][c]) === 0)
        continue;
      const f = A[i][c].divide(A[row][c]);
      A[i] = A[i].map((v, k) => v.subtract(f.multiply(A[row][k])));
    }
    row++;
  }
  return A.every((r) => r.slice(0, cols).some((v) => sgn2(v) !== 0) || sgn2(r[cols]) === 0);
}
function dominator(others, target, pureOnly) {
  if (!others.length)
    return null;
  if (pureOnly) {
    const k = others.findIndex((r) => r.every((v, j) => v.compareTo(target[j]) > 0));
    return k < 0 ? null : others.map((_, t) => t === k ? ONE3 : ZERO3);
  }
  const K = others.length;
  const constraints = target.map((t, j) => [[...others.map((r) => r[j]), ONE3.negate()], ">=", t]);
  constraints.push([[...others.map(() => ONE3), ZERO3], "=", 1]);
  const lp = linearProgram({ maximize: [...others.map(() => ZERO3), ONE3], constraints, free: [K] });
  if (lp.status !== "optimal" || sgn2(lp.value) <= 0)
    return null;
  return lp.x.slice(0, K);
}

// ../shelf/discrete/src/recurrence.js
var isZero2 = (r) => r.numerator === 0n;
var big = (n) => {
  if (typeof n === "bigint")
    return n;
  if (Number.isInteger(n))
    return BigInt(n);
  return refuse2("bad-argument", `an index is a whole number, not ${n}`);
};
var matMul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => isZero2(a) ? s : s.add(a.multiply(B[k][j])), ZERO4)));
var identity = (k) => Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => i === j ? ONE4 : ZERO4));
function matPow(M, e) {
  let out = identity(M.length);
  let b = M;
  while (e > 0n) {
    if (e & 1n)
      out = matMul(out, b);
    b = matMul(b, b);
    e >>= 1n;
  }
  return out;
}

class LinearRecurrence {
  constructor({ coefficients, initial, plus = null }) {
    this.given = plus ? { coefficients: coefficients.map(R), plus } : null;
    let c = coefficients.map(R);
    let init = initial.map(R);
    if (init.length < c.length)
      refuse2("bad-argument", `a recurrence of order ${c.length} needs ${c.length} initial values`);
    if (plus) {
      const g = Array.isArray(plus) ? { poly: plus, base: 1 } : plus;
      const gp = poly.trim(g.poly.map(R));
      const base = R(g.base ?? 1);
      const extra = gp.length;
      const gAt = (n) => poly.at(gp, new Rational(BigInt(n))).multiply(base.pow(BigInt(n)));
      while (init.length < Math.max(c.length, initial.length) + extra) {
        const n = init.length;
        init.push(c.reduce((s, ci, i) => s.add(ci.multiply(init[n - 1 - i])), gAt(n)));
      }
      let chi = charFrom(c);
      for (let i = 0;i < extra; i++)
        chi = poly.mul(chi, [base.negate(), ONE4]);
      c = coeffsFrom(chi);
    }
    this.coefficients = Object.freeze(c);
    this.initial = Object.freeze(init);
    this.order = c.length;
  }
  get characteristic() {
    return charFrom(this.coefficients);
  }
  terms(n) {
    const out = this.initial.slice(0, n);
    while (out.length < n) {
      const m = out.length;
      out.push(this.coefficients.reduce((s, ci, i) => s.add(ci.multiply(out[m - 1 - i])), ZERO4));
    }
    return out;
  }
  term(n) {
    const N = big(n);
    if (N < 0n)
      refuse2("bad-argument", "terms are counted from 0");
    if (N < BigInt(this.initial.length))
      return this.initial[Number(N)];
    const k = this.order;
    if (k === 0)
      return ZERO4;
    const m = this.initial.length - 1;
    const C = [this.coefficients.slice(), ...Array.from({ length: k - 1 }, (_, i) => Array.from({ length: k }, (_, j) => j === i ? ONE4 : ZERO4))];
    const P = matPow(C, N - BigInt(m));
    const state = Array.from({ length: k }, (_, i) => this.initial[m - i]);
    return P[0].reduce((s, a, j) => s.add(a.multiply(state[j])), ZERO4);
  }
  generatingFunction() {
    const Q = [ONE4, ...this.coefficients.map((c) => c.negate())];
    const s = this.initial.length;
    const a = this.initial;
    const P = Array.from({ length: s }, (_, n) => {
      let v = ZERO4;
      for (let j = 0;j <= n && j < Q.length; j++)
        v = v.add(Q[j].multiply(a[n - j]));
      return v;
    });
    return new RationalSeries(P, Q);
  }
  closedForm({ check = 3 } = {}) {
    let chi = this.characteristic;
    let zeros = 0;
    while (chi.length > 1 && isZero2(chi[0])) {
      chi = chi.slice(1);
      zeros++;
    }
    const k = chi.length - 1;
    const start = Math.max(0, this.initial.length - this.order) + zeros;
    if (k === 0)
      return closed([], start, this, check);
    const lcm = chi.reduce((l, c) => {
      const g = gcd(l, c.denominator);
      return l / g * c.denominator;
    }, 1n);
    const intPoly = chi.map((c) => c.numerator * lcm / c.denominator);
    const rs = roots3(intPoly, { complex: true });
    const cols = [];
    for (const { value, multiplicity } of rs)
      for (let j = 0;j < multiplicity; j++)
        cols.push({ root: value, j });
    if (cols.length !== k)
      refuse2("internal", "the roots found do not account for the degree");
    const a = this.terms(start + k + check);
    const A = [];
    const b = [];
    for (let i = 0;i < k; i++) {
      const n = start + i;
      A.push(cols.map(({ root, j }) => mul4(fromRational3(new Rational(BigInt(n) ** BigInt(j))), pow3(root, n))));
      b.push(fromRational3(a[n]));
    }
    const x = solveAlgebraic(A, b);
    const parts = [];
    let ci = 0;
    for (const { value, multiplicity } of rs) {
      parts.push({ root: value, multiplicity, coefficients: x.slice(ci, ci + multiplicity) });
      ci += multiplicity;
    }
    return closed(parts, start, this, check);
  }
  toString() {
    const c = this.coefficients;
    const rhs = c.map((ci, i) => [ci, `a(n−${i + 1})`]).filter(([ci]) => !isZero2(ci)).map(([ci, t], i) => {
      const neg = ci.numerator < 0n;
      const a = neg ? ci.negate() : ci;
      const term = a.equals(ONE4) ? t : `${a.denominator === 1n ? a : `(${a})`}·${t}`;
      return i === 0 ? `${neg ? "−" : ""}${term}` : `${neg ? " − " : " + "}${term}`;
    }).join("");
    return `a(n) = ${rhs || "0"}, from ${this.initial.map((v, i) => `a(${i}) = ${v}`).join(", ")}${this.given ? " (made homogeneous)" : ""}`;
  }
}
var recurrence = (spec) => new LinearRecurrence(spec);
var gcd = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b)
    [a, b] = [b, a % b];
  return a;
};
var charFrom = (c) => poly.trim([...c.map((x) => x.negate()).reverse(), ONE4]);
var coeffsFrom = (chi) => {
  const k = chi.length - 1;
  return Array.from({ length: k }, (_, i) => (chi[k - 1 - i] ?? ZERO4).negate());
};
function solveAlgebraic(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0;col < n; col++) {
    const p = M.findIndex((row, r) => r >= col && !isZero3(row[col]));
    if (p < 0)
      refuse2("internal", "the system for the closed form is singular");
    [M[col], M[p]] = [M[p], M[col]];
    const inv = inv2(M[col][col]);
    M[col] = M[col].map((v) => mul4(v, inv));
    for (let r = 0;r < n; r++) {
      if (r === col || isZero3(M[r][col]))
        continue;
      const f = M[r][col];
      M[r] = M[r].map((v, j) => sub4(v, mul4(f, M[col][j])));
    }
  }
  return M.map((row) => simplify4(row[n]));
}
function closed(parts, start, rec, check) {
  const at = (n) => {
    const N = Number(n);
    let s = fromRational3(new Rational(0n));
    for (const { root, coefficients } of parts) {
      const rn = pow3(root, N);
      coefficients.forEach((c, j) => {
        if (!isZero3(c))
          s = add4(s, mul4(mul4(c, fromRational3(new Rational(BigInt(N) ** BigInt(j)))), rn));
      });
    }
    return s;
  };
  const k = parts.reduce((s, p) => s + p.multiplicity, 0);
  const terms = rec.terms(start + k + check);
  let checked = true;
  for (let n = start;n < start + k + check; n++) {
    const v = at(n);
    const want = fromRational3(terms[n]);
    if (!equals2(v, want))
      checked = false;
  }
  if (!checked)
    throw new Error("internal: the closed form does not give the terms");
  const fmt = (x) => format3(x);
  const wrap = (s) => /^[\w√.]+$/.test(s) || /^\(.*\)$/.test(s) && balanced(s.slice(1, -1)) ? s : `(${s})`;
  const text = () => {
    let out = "";
    for (const { root, coefficients } of parts) {
      const r = fmt(root);
      const pow = r === "1" ? "" : `${wrap(r)}^n`;
      coefficients.forEach((c, j) => {
        if (isZero3(c))
          return;
        let cs = fmt(c);
        const neg = /^−[\w√/.]+$/.test(cs) && !/[+]/.test(cs);
        if (neg)
          cs = cs.slice(1);
        const nj = j === 0 ? "" : j === 1 ? "n" : `n^${j}`;
        const factors = [cs === "1" && (nj || pow) ? "" : nj || pow ? wrap(cs) : cs, nj, pow].filter(Boolean);
        const term = factors.join("·") || "1";
        out += out ? neg ? ` − ${term}` : ` + ${term}` : neg ? `−${term}` : term;
      });
    }
    return `a(n) = ${out || "0"}${start ? `   (n ≥ ${start})` : ""}`;
  };
  return Object.freeze({
    parts: Object.freeze(parts.map((p) => Object.freeze({ ...p, coefficients: Object.freeze(p.coefficients) }))),
    validFrom: start,
    checked,
    at,
    toString: text
  });
}
var balanced = (s) => {
  let d = 0;
  for (const ch of s) {
    if (ch === "(")
      d++;
    if (ch === ")" && --d < 0)
      return false;
  }
  return d === 0;
};
function guessRecurrence(terms) {
  const s = terms.map(R);
  const N = s.length;
  let C = [ONE4];
  let B = [ONE4];
  let L = 0;
  let m = 1;
  let b = ONE4;
  for (let n = 0;n < N; n++) {
    let d = s[n];
    for (let i = 1;i <= L; i++)
      d = d.add((C[i] ?? ZERO4).multiply(s[n - i]));
    if (isZero2(d)) {
      m++;
      continue;
    }
    const coef = d.divide(b);
    const T = C.slice();
    const shifted = [...new Array(m).fill(ZERO4), ...B];
    const len = Math.max(C.length, shifted.length);
    C = Array.from({ length: len }, (_, i) => (C[i] ?? ZERO4).subtract(coef.multiply(shifted[i] ?? ZERO4)));
    if (2 * L <= n) {
      L = n + 1 - L;
      B = T;
      b = d;
      m = 1;
    } else
      m++;
  }
  if (2 * L > N)
    return null;
  const coefficients = Array.from({ length: L }, (_, i) => (C[i + 1] ?? ZERO4).negate());
  const rec = new LinearRecurrence({ coefficients, initial: s.slice(0, Math.max(L, 0)) });
  const got = rec.terms(N);
  if (!got.every((v, i) => v.equals(s[i])))
    return null;
  return rec;
}
var binomPoly = (j) => {
  let p = [ONE4];
  for (let i = 0;i <= j; i++)
    p = poly.mul(p, [new Rational(BigInt(1 - i)), ONE4]);
  let f = 1n;
  for (let i = 2n;i <= BigInt(j + 1); i++)
    f *= i;
  return poly.scale(p, new Rational(1n, f));
};
function closedSum(p, r = 1) {
  const P = poly.trim(p.map(R));
  const base = R(r);
  if (base.equals(ONE4)) {
    const d = P.length;
    let vals = Array.from({ length: d + 1 }, (_, k) => poly.at(P, new Rational(BigInt(k))));
    let S = [];
    for (let j = 0;j <= d; j++) {
      S = poly.add(S, poly.scale(binomPoly(j), vals[0]));
      vals = vals.slice(1).map((v, i) => v.subtract(vals[i]));
    }
    return Object.freeze({
      polynomial: S,
      at: (n) => poly.at(S, R(n)),
      toString: () => `Σ_{k=0}^{n} ${poly.format(P, "k")} = ${poly.format(S, "n")}`
    });
  }
  if (isZero2(base))
    refuse2("bad-argument", "r is not 0");
  const d = Math.max(P.length - 1, 0);
  const shiftMinus = (q) => {
    let out = [];
    q.forEach((c, i) => {
      let t = [ONE4];
      for (let s = 0;s < i; s++)
        t = poly.mul(t, [ONE4.negate(), ONE4]);
      out = poly.add(out, poly.scale(t, c));
    });
    return out;
  };
  const Q = new Array(d + 1).fill(ZERO4);
  for (let i = d;i >= 0; i--) {
    const trial = Q.slice();
    trial[i] = ZERO4;
    const lhs = poly.sub(poly.scale(trial, base), shiftMinus(trial));
    const want = (P[i] ?? ZERO4).subtract(lhs[i] ?? ZERO4);
    Q[i] = want.divide(base.subtract(ONE4));
  }
  const Qt = poly.trim(Q);
  const c0 = poly.at(Qt, new Rational(-1n));
  const at = (n) => poly.at(Qt, R(n)).multiply(base.pow(BigInt(R(n).numerator) + 1n)).subtract(c0);
  return Object.freeze({
    quotient: Qt,
    ratio: base,
    constant: c0,
    at,
    toString: () => {
      const q = poly.format(Qt, "n");
      return `Σ_{k=0}^{n} ${P.length > 1 || !P[0]?.equals(ONE4) ? `(${poly.format(P, "k")})·` : ""}${base}^k = (${q})·${base}^(n+1) ${c0.numerator < 0n ? "+" : "−"} ${c0.abs()}`;
    }
  });
}
function masterTheorem({ a, b, d = 0, j = 0 }) {
  const A = BigInt(a);
  const B = BigInt(b);
  if (A < 1n || B < 2n)
    refuse2("bad-argument", "the master theorem needs a ≥ 1 and b ≥ 2");
  const D = R(d);
  if (D.numerator < 0n)
    refuse2("bad-argument", "d ≥ 0");
  const p = D.numerator;
  const q = D.denominator;
  const lhs = B ** p;
  const rhs = A ** q;
  const cmp = lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
  const crit = A === 1n ? "0" : `log_${B} ${A}`;
  const exactCrit = (() => {
    for (let e = 1n;e <= 64n; e++)
      for (let f = 1n;f <= 64n; f++)
        if (B ** e === A ** f)
          return new Rational(e, f);
    return A === 1n ? new Rational(0n) : null;
  })();
  const critText = exactCrit ? String(exactCrit) : `${crit} ≈ ${(Math.log(Number(A)) / Math.log(Number(B))).toFixed(4)}`;
  const nPow = (e) => typeof e === "string" ? `n^(${e})` : e.equals(ONE4) ? "n" : isZero2(e) ? "1" : e.denominator === 1n ? `n^${e}` : `n^(${e})`;
  const logs = (k) => k === 0 ? "" : k === 1 ? " log n" : ` log^${k} n`;
  if (cmp < 0) {
    return Object.freeze({ case: 1, critical: critText, bound: `Θ(${nPow(exactCrit ?? crit)})`, reason: `f(n) grows more slowly than n^(log_b a), since b^d = ${lhs} < a^q = ${rhs}: the leaves dominate` });
  }
  if (cmp === 0) {
    return Object.freeze({ case: 2, critical: critText, bound: `Θ(${nPow(D)}${logs(j + 1)})`.replace("Θ(1 log", "Θ(log"), reason: `f(n) matches n^(log_b a) exactly (b^d = a^q): every level of the recursion costs the same, and there are log n levels` });
  }
  return Object.freeze({ case: 3, critical: critText, bound: `Θ(${nPow(D)}${logs(j)})`, reason: `f(n) grows faster than n^(log_b a) (b^d = ${lhs} > a^q = ${rhs}), and a·f(n/b) ≤ (a/b^d)·f(n) with a/b^d < 1: the root dominates` });
}
function divideAndConquer({ a, b, f, t1 = 1 }, count = 10) {
  const A = R(a);
  const B = BigInt(b);
  const out = [{ n: 1n, value: R(t1) }];
  for (let m = 1;m < count; m++) {
    const n = B ** BigInt(m);
    out.push({ n, value: A.multiply(out[m - 1].value).add(R(f(n))) });
  }
  return out;
}

// ../shelf/discrete/src/series.js
var ZERO4 = new Rational(0n);
var ONE4 = new Rational(1n);
var isZero4 = (r) => r.numerator === 0n;
var R = (v) => v instanceof Rational ? v : exact(v, "coefficient");
var factorialR = (n) => {
  let f = 1n;
  for (let k = 2n;k <= BigInt(n); k++)
    f *= k;
  return new Rational(f);
};
var poly = Object.freeze({
  trim(p) {
    const q = p.map(R);
    while (q.length && isZero4(q[q.length - 1]))
      q.pop();
    return q;
  },
  add(a, b) {
    return poly.trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? ZERO4).add(b[i] ?? ZERO4)));
  },
  sub(a, b) {
    return poly.trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? ZERO4).subtract(b[i] ?? ZERO4)));
  },
  mul(a, b) {
    if (!a.length || !b.length)
      return [];
    const out = new Array(a.length + b.length - 1).fill(ZERO4);
    a.forEach((x, i) => {
      if (!isZero4(x))
        b.forEach((y, j) => out[i + j] = out[i + j].add(x.multiply(y)));
    });
    return poly.trim(out);
  },
  scale(p, s) {
    return poly.trim(p.map((c) => c.multiply(R(s))));
  },
  at(p, x) {
    const X = R(x);
    return p.reduceRight((acc, c) => acc.multiply(X).add(c), ZERO4);
  },
  format(p, v = "n", { ascending = false } = {}) {
    const q = poly.trim(p);
    if (!q.length)
      return "0";
    const parts = [];
    const order = q.map((_, i) => i);
    if (!ascending)
      order.reverse();
    for (const i of order) {
      const c = q[i];
      if (isZero4(c))
        continue;
      const neg = c.numerator < 0n;
      const a = neg ? c.negate() : c;
      const mono = i === 0 ? "" : i === 1 ? v : `${v}^${i}`;
      const coef = i === 0 ? String(a) : a.equals(ONE4) ? "" : a.denominator === 1n ? `${a}` : `(${a})`;
      const term = coef && mono ? `${coef}·${mono}` : coef || mono;
      parts.push(parts.length ? `${neg ? " − " : " + "}${term}` : `${neg ? "−" : ""}${term}`);
    }
    return parts.join("");
  }
});

class PowerSeries {
  #memo = [];
  #rule;
  constructor(rule, name = "series") {
    this.#rule = rule;
    this.name = name;
  }
  coefficient(n) {
    if (!Number.isInteger(n) || n < 0)
      refuse2("bad-argument", "a coefficient index is a whole number ≥ 0");
    for (let k = this.#memo.length;k <= n; k++)
      this.#memo.push(R(this.#rule(k, this.#memo)));
    return this.#memo[n];
  }
  terms(n, { egf = false } = {}) {
    return Array.from({ length: n }, (_, k) => egf ? this.coefficient(k).multiply(factorialR(k)) : this.coefficient(k));
  }
  add(other) {
    const b = series(other);
    return new PowerSeries((n) => this.coefficient(n).add(b.coefficient(n)), `(${this.name} + ${b.name})`);
  }
  subtract(other) {
    const b = series(other);
    return new PowerSeries((n) => this.coefficient(n).subtract(b.coefficient(n)), `(${this.name} − ${b.name})`);
  }
  negate() {
    return new PowerSeries((n) => this.coefficient(n).negate(), `−${this.name}`);
  }
  scale(s) {
    const c = R(s);
    return new PowerSeries((n) => this.coefficient(n).multiply(c), `${c}·${this.name}`);
  }
  multiply(other) {
    const b = series(other);
    return new PowerSeries((n) => {
      let s = ZERO4;
      for (let k = 0;k <= n; k++)
        s = s.add(this.coefficient(k).multiply(b.coefficient(n - k)));
      return s;
    }, `${this.name}·${b.name}`);
  }
  shift(k = 1) {
    return new PowerSeries((n) => n < k ? ZERO4 : this.coefficient(n - k), `x^${k}·${this.name}`);
  }
  reciprocal() {
    const a0 = this.coefficient(0);
    if (isZero4(a0))
      refuse2("not-invertible", "1/A needs a non-zero constant term");
    return new PowerSeries((n, b) => {
      if (n === 0)
        return ONE4.divide(a0);
      let s = ZERO4;
      for (let k = 1;k <= n; k++)
        s = s.add(this.coefficient(k).multiply(b[n - k]));
      return s.negate().divide(a0);
    }, `1/${this.name}`);
  }
  divide(other) {
    return this.multiply(series(other).reciprocal());
  }
  derivative() {
    return new PowerSeries((n) => this.coefficient(n + 1).multiply(new Rational(BigInt(n + 1))), `${this.name}′`);
  }
  integral(c = 0) {
    const c0 = R(c);
    return new PowerSeries((n) => n === 0 ? c0 : this.coefficient(n - 1).divide(new Rational(BigInt(n))), `∫${this.name}`);
  }
  compose(other) {
    const b = series(other);
    if (!isZero4(b.coefficient(0)))
      refuse2("bad-argument", "A(B(x)) needs B(0) = 0, so that each coefficient is a finite sum");
    const powers = [series([1])];
    const pw = (k) => {
      while (powers.length <= k)
        powers.push(powers[powers.length - 1].multiply(b));
      return powers[k];
    };
    return new PowerSeries((n) => {
      let s = ZERO4;
      for (let k = 0;k <= n; k++) {
        const ak = this.coefficient(k);
        if (!isZero4(ak))
          s = s.add(ak.multiply(pw(k).coefficient(n)));
      }
      return s;
    }, `${this.name}∘${b.name}`);
  }
  pow(k) {
    if (!Number.isInteger(k))
      refuse2("bad-argument", "the power is a whole number");
    if (k < 0)
      return this.reciprocal().pow(-k);
    let out = series([1]);
    let base = this;
    let e = k;
    while (e > 0) {
      if (e & 1)
        out = out.multiply(base);
      base = base.multiply(base);
      e >>= 1;
    }
    return out;
  }
  exp() {
    if (!isZero4(this.coefficient(0)))
      refuse2("bad-argument", "exp(A) as a series with rational coefficients needs A(0) = 0");
    return new PowerSeries((n, b) => {
      if (n === 0)
        return ONE4;
      let s = ZERO4;
      for (let k = 1;k <= n; k++)
        s = s.add(new Rational(BigInt(k)).multiply(this.coefficient(k)).multiply(b[n - k]));
      return s.divide(new Rational(BigInt(n)));
    }, `exp(${this.name})`);
  }
  log() {
    if (!this.coefficient(0).equals(ONE4))
      refuse2("bad-argument", "log(A) as a series with rational coefficients needs A(0) = 1");
    const s = this.derivative().divide(this).integral(0);
    s.name = `log(${this.name})`;
    return s;
  }
  sqrt() {
    const a0 = this.coefficient(0);
    const root = (x) => {
      const s = (v) => {
        if (v < 0n)
          return null;
        let r = BigInt(Math.floor(Math.sqrt(Number(v))));
        while (r * r > v)
          r--;
        while ((r + 1n) * (r + 1n) <= v)
          r++;
        return r * r === v ? r : null;
      };
      const n = s(x.numerator);
      const d = s(x.denominator);
      return n === null || d === null ? null : new Rational(n, d);
    };
    const b0 = root(a0);
    if (!b0 || isZero4(b0))
      refuse2("bad-argument", "√A here needs a constant term that is the square of a non-zero rational");
    return new PowerSeries((n, b) => {
      if (n === 0)
        return b0;
      let s = this.coefficient(n);
      for (let k = 1;k < n; k++)
        s = s.subtract(b[k].multiply(b[n - k]));
      return s.divide(b0.add(b0));
    }, `√${this.name}`);
  }
  toString(n = 8) {
    const parts = [];
    for (let k = 0;k < n; k++) {
      const c = this.coefficient(k);
      if (isZero4(c))
        continue;
      const neg = c.numerator < 0n;
      const a = neg ? c.negate() : c;
      const mono = k === 0 ? "" : k === 1 ? "x" : `x^${k}`;
      const coef = k === 0 ? String(a) : a.equals(ONE4) ? "" : a.denominator === 1n ? String(a) : `(${a})`;
      const t = coef && mono ? `${coef}${mono}` : coef || mono;
      parts.push(parts.length ? `${neg ? " − " : " + "}${t}` : `${neg ? "−" : ""}${t}`);
    }
    return `${parts.join("") || "0"} + O(x^${n})`;
  }
}
function series(input, name) {
  if (input instanceof PowerSeries)
    return input;
  if (Array.isArray(input)) {
    const c = input.map(R);
    return new PowerSeries((n) => c[n] ?? ZERO4, name ?? `(${poly.format(c, "x")})`);
  }
  if (typeof input === "function")
    return new PowerSeries((n) => input(n), name ?? "A");
  return series([input], name);
}
function egf(seq, name = "E") {
  const at = Array.isArray(seq) ? (n) => seq[n] ?? 0 : seq;
  return new PowerSeries((n) => R(at(n)).divide(factorialR(n)), name);
}
var known = Object.freeze({
  geometric: (r = 1) => rationalSeries([1], [ONE4, R(r).negate()]).series,
  exp: () => new PowerSeries((n) => ONE4.divide(factorialR(n)), "exp(x)"),
  logInverse: () => new PowerSeries((n) => n === 0 ? ZERO4 : new Rational(1n, BigInt(n)), "log(1/(1−x))"),
  binomial: (a) => {
    const A = R(a);
    return new PowerSeries((n, b) => n === 0 ? ONE4 : b[n - 1].multiply(A.subtract(new Rational(BigInt(n - 1)))).divide(new Rational(BigInt(n))), `(1+x)^${A}`);
  },
  catalan: () => {
    const s = series([1, -4]).sqrt();
    return new PowerSeries((n) => s.coefficient(n + 1).divide(new Rational(-2n)), "C(x)");
  },
  partitions: () => new PowerSeries((n, p) => {
    if (n === 0)
      return ONE4;
    let s = ZERO4;
    for (let k = 1;; k++) {
      const g1 = k * (3 * k - 1) / 2;
      const g2 = k * (3 * k + 1) / 2;
      if (g1 > n)
        break;
      const sign = k % 2 ? 1 : -1;
      const t = p[n - g1].add(g2 <= n ? p[n - g2] : ZERO4);
      s = sign > 0 ? s.add(t) : s.subtract(t);
    }
    return s;
  }, "P(x)")
});

class RationalSeries {
  constructor(numerator, denominator) {
    this.numerator = poly.trim(numerator.map(R));
    this.denominator = poly.trim(denominator.map(R));
    if (!this.denominator.length || isZero4(this.denominator[0]))
      refuse2("bad-argument", "P(x)/Q(x) as a power series needs Q(0) ≠ 0");
    const P = this.numerator;
    const Q = this.denominator;
    this.series = new PowerSeries((n, a) => {
      let s = P[n] ?? ZERO4;
      for (let k = 1;k < Q.length && k <= n; k++)
        s = s.subtract(Q[k].multiply(a[n - k]));
      return s.divide(Q[0]);
    }, `(${poly.format(P, "x")})/(${poly.format(Q, "x")})`);
  }
  coefficient(n) {
    return this.series.coefficient(n);
  }
  terms(n) {
    return this.series.terms(n);
  }
  add(o) {
    return new RationalSeries(poly.add(poly.mul(this.numerator, o.denominator), poly.mul(o.numerator, this.denominator)), poly.mul(this.denominator, o.denominator));
  }
  multiply(o) {
    return new RationalSeries(poly.mul(this.numerator, o.numerator), poly.mul(this.denominator, o.denominator));
  }
  recurrence() {
    const Q = this.denominator;
    const k = Q.length - 1;
    const coefficients = Q.slice(1).map((q) => q.negate().divide(Q[0]));
    const start = Math.max(k, this.numerator.length);
    return new LinearRecurrence({ coefficients, initial: this.terms(start) });
  }
  toString() {
    const f = (p) => {
      const t = poly.format(p, "x", { ascending: true });
      return p.filter((c) => !isZero4(c)).length > 1 ? `(${t})` : t;
    };
    return `${f(this.numerator)}/${f(this.denominator)}`;
  }
}
var rationalSeries = (numerator, denominator) => new RationalSeries(numerator, denominator);

// ../shelf/discrete/src/matching.js
var ZERO5 = new Rational(0n);
var simpleAdj = (g) => {
  const X = indexOf(g);
  const n = X.vs.length;
  const adj = X.vs.map(() => new Set);
  for (const e of X.edges) {
    const i = X.at.get(e.from);
    const j = X.at.get(e.to);
    if (i !== j) {
      adj[i].add(j);
      adj[j].add(i);
    }
  }
  return { X, n, adj: adj.map((s) => [...s]) };
};
function blossom(n, adj, initial) {
  const match = initial ? initial.slice() : new Array(n).fill(-1);
  const p = new Array(n);
  const base = new Array(n);
  const used = new Array(n);
  const inBlossom = new Array(n);
  const q = [];
  const lca = (a, b) => {
    const seen = new Array(n).fill(false);
    for (;; ) {
      a = base[a];
      seen[a] = true;
      if (match[a] === -1)
        break;
      a = p[match[a]];
    }
    for (;; ) {
      b = base[b];
      if (seen[b])
        return b;
      b = p[match[b]];
    }
  };
  const markPath = (v, b, child) => {
    while (base[v] !== b) {
      inBlossom[base[v]] = inBlossom[base[match[v]]] = true;
      p[v] = child;
      child = match[v];
      v = p[match[v]];
    }
  };
  const findPath = (root) => {
    used.fill(false);
    p.fill(-1);
    for (let i = 0;i < n; i++)
      base[i] = i;
    used[root] = true;
    q.length = 0;
    q.push(root);
    let qh = 0;
    while (qh < q.length) {
      const v = q[qh++];
      for (const to of adj[v]) {
        if (base[v] === base[to] || match[v] === to)
          continue;
        if (to === root || match[to] !== -1 && p[match[to]] !== -1) {
          const cur = lca(v, to);
          inBlossom.fill(false);
          markPath(v, cur, to);
          markPath(to, cur, v);
          for (let i = 0;i < n; i++) {
            if (inBlossom[base[i]]) {
              base[i] = cur;
              if (!used[i]) {
                used[i] = true;
                q.push(i);
              }
            }
          }
        } else if (p[to] === -1) {
          p[to] = v;
          if (match[to] === -1)
            return to;
          used[match[to]] = true;
          q.push(match[to]);
        }
      }
    }
    return -1;
  };
  for (let v = 0;v < n; v++) {
    if (match[v] !== -1)
      continue;
    const u = findPath(v);
    if (u === -1)
      continue;
    let x = u;
    while (x !== -1) {
      const pv = p[x];
      const ppv = match[pv];
      match[x] = pv;
      match[pv] = x;
      x = ppv;
    }
  }
  return match;
}
function oddComponents(n, adj, remove) {
  const gone = new Array(n).fill(false);
  for (const v of remove)
    gone[v] = true;
  const seen = new Array(n).fill(false);
  const odd = [];
  for (let s = 0;s < n; s++) {
    if (gone[s] || seen[s])
      continue;
    const comp = [s];
    seen[s] = true;
    for (let i = 0;i < comp.length; i++)
      for (const t of adj[comp[i]])
        if (!gone[t] && !seen[t]) {
          seen[t] = true;
          comp.push(t);
        }
    if (comp.length % 2)
      odd.push(comp);
  }
  return odd;
}
function maximumMatching(g) {
  const { X, n, adj } = simpleAdj(g);
  const match = blossom(n, adj);
  const size = match.filter((m) => m !== -1).length / 2;
  const D = new Set;
  for (let v = 0;v < n; v++) {
    if (match[v] === -1) {
      D.add(v);
      continue;
    }
    const adj2 = adj.map((a, i) => i === v ? [] : a.filter((t) => t !== v));
    const m2 = match.slice();
    m2[m2[v]] = -1;
    m2[v] = -1;
    const r = blossom(n, adj2, m2);
    if (r.filter((m) => m !== -1).length / 2 === size)
      D.add(v);
  }
  const A = new Set;
  for (const d of D)
    for (const t of adj[d])
      if (!D.has(t))
        A.add(t);
  const U = [...A];
  const odd = oddComponents(n, adj, U);
  const bound = (n + U.length - odd.length) / 2;
  if (bound !== size)
    throw new Error("internal: the Tutte–Berge bound does not meet the matching");
  const edges = [];
  for (let v = 0;v < n; v++)
    if (match[v] > v)
      edges.push([X.vs[v], X.vs[match[v]]]);
  return Object.freeze({
    size,
    edges,
    perfect: 2 * size === n,
    unmatched: X.vs.filter((_, v) => match[v] === -1),
    certificate: Object.freeze({ set: U.map((i) => X.vs[i]), oddComponents: odd.map((c) => c.map((i) => X.vs[i])), bound }),
    check: () => checkMatching(g, edges, U.map((i) => X.vs[i]))
  });
}
function checkMatching(g, edges, U) {
  const { X, n, adj } = simpleAdj(g);
  const errors = [];
  const used = new Set;
  for (const [u, v] of edges) {
    if (!g.hasEdge(u, v) && !g.hasEdge(v, u))
      errors.push(`${u}–${v} is not an edge`);
    for (const w of [u, v]) {
      const k = String(vertexLabel(w));
      if (used.has(k))
        errors.push(`${w} is matched twice`);
      used.add(k);
    }
  }
  const idx = U.map((u) => X.at.get(vertexLabel(u)));
  const bound = (n + idx.length - oddComponents(n, adj, idx).length) / 2;
  if (bound !== edges.length)
    errors.push(`the Tutte–Berge bound is ${bound}, the matching has ${edges.length} edges`);
  return { ok: errors.length === 0, size: edges.length, bound, errors };
}
function bipartiteMatching(g, { left } = {}) {
  const { X, n, adj } = simpleAdj(g);
  let L;
  if (left)
    L = left.map((v) => X.at.get(vertexLabel(v)));
  else {
    const side = new Array(n).fill(-1);
    for (let s = 0;s < n; s++) {
      if (side[s] !== -1)
        continue;
      side[s] = 0;
      const st = [s];
      while (st.length) {
        const v = st.pop();
        for (const t of adj[v]) {
          if (side[t] === -1) {
            side[t] = 1 - side[v];
            st.push(t);
          } else if (side[t] === side[v])
            refuse2("not-bipartite", "the graph is not bipartite: use maximumMatching");
        }
      }
    }
    L = [...Array(n).keys()].filter((v) => side[v] === 0);
  }
  const isLeft = new Array(n).fill(false);
  for (const v of L)
    isLeft[v] = true;
  for (const v of L)
    for (const t of adj[v])
      if (isLeft[t])
        refuse2("not-bipartite", `${X.vs[v]} and ${X.vs[t]} are both on the left`);
  const mate = new Array(n).fill(-1);
  const tryAug = (v, seen) => {
    for (const t of adj[v]) {
      if (seen[t])
        continue;
      seen[t] = true;
      if (mate[t] === -1 || tryAug(mate[t], seen)) {
        mate[t] = v;
        mate[v] = t;
        return true;
      }
    }
    return false;
  };
  for (const v of L)
    if (mate[v] === -1)
      tryAug(v, new Array(n).fill(false));
  const reachL = new Set;
  const reachR = new Set;
  const stack = L.filter((v) => mate[v] === -1);
  stack.forEach((v) => reachL.add(v));
  while (stack.length) {
    const v = stack.pop();
    for (const t of adj[v])
      if (!reachR.has(t)) {
        reachR.add(t);
        const m = mate[t];
        if (m !== -1 && !reachL.has(m)) {
          reachL.add(m);
          stack.push(m);
        }
      }
  }
  const cover = [...L.filter((v) => !reachL.has(v)), ...reachR];
  const edges = L.filter((v) => mate[v] !== -1).map((v) => [X.vs[v], X.vs[mate[v]]]);
  if (cover.length !== edges.length)
    throw new Error("internal: König's cover does not match the matching");
  const unmatched = L.filter((v) => mate[v] === -1);
  let hall = null;
  if (unmatched.length) {
    const S = [...reachL];
    const NS = new Set(S.flatMap((v) => adj[v]));
    hall = Object.freeze({ set: S.map((i) => X.vs[i]), neighbours: [...NS].map((i) => X.vs[i]) });
  }
  return Object.freeze({
    size: edges.length,
    edges,
    perfect: unmatched.length === 0,
    cover: cover.map((i) => X.vs[i]),
    hall
  });
}
function assignment(costs, { maximize = false } = {}) {
  const n = costs.length;
  if (!n || costs.some((r) => r.length !== n))
    refuse2("bad-argument", "a cost matrix is square");
  const C = costs.map((r) => r.map((c) => c instanceof Rational ? c : new Rational(String(c))));
  const name = (i, j) => `x${i}_${j}`;
  const names = [];
  for (let i = 0;i < n; i++)
    for (let j = 0;j < n; j++)
      names.push(name(i, j));
  const obj = Object.fromEntries(names.map((k) => [k, C[+k.slice(1).split("_")[0]][+k.split("_")[1]]]));
  const constraints = [];
  for (let i = 0;i < n; i++)
    constraints.push({ coefficients: Object.fromEntries([...Array(n).keys()].map((j) => [name(i, j), 1])), relation: "=", rhs: 1, name: `row${i}` });
  for (let j = 0;j < n; j++)
    constraints.push({ coefficients: Object.fromEntries([...Array(n).keys()].map((i) => [name(i, j), 1])), relation: "=", rhs: 1, name: `col${j}` });
  const r = linearProgram({ [maximize ? "maximize" : "minimize"]: obj, constraints, names });
  if (r.status !== "optimal")
    throw new Error("internal: the assignment problem is always feasible and bounded");
  const sol = r.solution;
  const perm = [];
  for (let i = 0;i < n; i++) {
    const j = [...Array(n).keys()].find((j) => sol[name(i, j)].equals(new Rational(1n)));
    if (j === undefined)
      throw new Error("internal: the optimal vertex is not a permutation");
    perm.push(j);
  }
  const prices = r.prices;
  const u = [...Array(n).keys()].map((i) => prices[`row${i}`]);
  const v = [...Array(n).keys()].map((j) => prices[`col${j}`]);
  const cost = perm.reduce((s, j, i) => s.add(C[i][j]), ZERO5);
  const check = () => {
    const errors = [];
    for (let i = 0;i < n; i++)
      for (let j = 0;j < n; j++) {
        const s = u[i].add(v[j]);
        if (maximize ? s.lessThan(C[i][j]) : s.greaterThan(C[i][j]))
          errors.push(`u${i} + v${j} = ${s} ${maximize ? "<" : ">"} c = ${C[i][j]}`);
      }
    const total = [...u, ...v].reduce((s, x) => s.add(x), ZERO5);
    if (!total.equals(cost))
      errors.push(`the prices add to ${total}, the assignment costs ${cost}`);
    if (new Set(perm).size !== n)
      errors.push("not a permutation");
    return { ok: errors.length === 0, errors };
  };
  return Object.freeze({ assignment: perm, cost, rowPrices: u, columnPrices: v, check });
}
function stableMatching(proposers, receivers) {
  const P = Object.keys(proposers);
  const rank = Object.fromEntries(Object.entries(receivers).map(([r, list]) => [r, new Map(list.map((p, i) => [p, i]))]));
  const next = Object.fromEntries(P.map((p) => [p, 0]));
  const held = {};
  const free = [...P];
  let proposals = 0;
  while (free.length) {
    const p = free.shift();
    const list = proposers[p];
    if (next[p] >= list.length)
      continue;
    const r = list[next[p]++];
    proposals++;
    if (!rank[r] || !rank[r].has(p)) {
      free.push(p);
      continue;
    }
    const cur = held[r];
    if (cur === undefined)
      held[r] = p;
    else if (rank[r].get(p) < rank[r].get(cur)) {
      held[r] = p;
      free.push(cur);
    } else
      free.push(p);
  }
  const matching = Object.fromEntries(Object.entries(held).map(([r, p]) => [p, r]));
  return Object.freeze({ matching, proposals, blockingPairs: blockingPairs(proposers, receivers, matching) });
}
function blockingPairs(proposers, receivers, matching) {
  const partnerOf = new Map(Object.entries(matching).map(([p, r]) => [r, p]));
  const out = [];
  for (const [p, list] of Object.entries(proposers)) {
    const mine = matching[p];
    const limit = mine === undefined ? list.length : list.indexOf(mine);
    for (const r of list.slice(0, limit)) {
      const rl = receivers[r] ?? [];
      if (!rl.includes(p))
        continue;
      const cur = partnerOf.get(r);
      if (cur === undefined || rl.indexOf(p) < rl.indexOf(cur))
        out.push([p, r]);
    }
  }
  return out;
}
function maxFlow(g, s, t) {
  if (!(g instanceof Graph))
    g = graph(g);
  const vs = g.vertices();
  const at = new Map(vs.map((v, i) => [v, i]));
  const S = at.get(vertexLabel(s));
  const T = at.get(vertexLabel(t));
  if (S === undefined || T === undefined)
    refuse2("bad-argument", "the source and sink must be vertices");
  if (S === T)
    refuse2("bad-argument", "the source and sink are different vertices");
  const arcs = [];
  const out = vs.map(() => []);
  const addArc = (i, j, cap, edge) => {
    out[i].push(arcs.length);
    arcs.push({ from: i, to: j, cap, edge, rev: arcs.length + 1 });
    out[j].push(arcs.length);
    arcs.push({ from: j, to: i, cap: g.directed ? ZERO5 : cap, edge, rev: arcs.length - 1 });
  };
  for (const e of g.edges()) {
    if (e.weight.numerator < 0n)
      refuse2("bad-argument", "capacities are not negative");
    if (e.from === e.to)
      continue;
    addArc(at.get(e.from), at.get(e.to), e.weight, e);
  }
  const caps = arcs.map((a) => a.cap);
  let value = ZERO5;
  let augmentations = 0;
  for (;; ) {
    const prev = new Array(vs.length).fill(-1);
    prev[S] = -2;
    const q = [S];
    for (let h = 0;h < q.length && prev[T] === -1; h++) {
      for (const a of out[q[h]]) {
        const arc = arcs[a];
        if (prev[arc.to] === -1 && arc.cap.numerator > 0n) {
          prev[arc.to] = a;
          q.push(arc.to);
        }
      }
    }
    if (prev[T] === -1)
      break;
    let bottleneck = null;
    for (let v = T;v !== S; v = arcs[prev[v]].from)
      if (!bottleneck || arcs[prev[v]].cap.lessThan(bottleneck))
        bottleneck = arcs[prev[v]].cap;
    for (let v = T;v !== S; v = arcs[prev[v]].from) {
      const a = arcs[prev[v]];
      a.cap = a.cap.subtract(bottleneck);
      arcs[a.rev].cap = arcs[a.rev].cap.add(bottleneck);
    }
    value = value.add(bottleneck);
    augmentations++;
  }
  const reach = new Array(vs.length).fill(false);
  reach[S] = true;
  const q = [S];
  for (let h = 0;h < q.length; h++)
    for (const a of out[q[h]])
      if (!reach[arcs[a].to] && arcs[a].cap.numerator > 0n) {
        reach[arcs[a].to] = true;
        q.push(arcs[a].to);
      }
  const flow = [];
  for (let a = 0;a < arcs.length; a += 2) {
    const net = caps[a].subtract(arcs[a].cap);
    if (net.numerator > 0n)
      flow.push({ from: vs[arcs[a].from], to: vs[arcs[a].to], amount: net });
    else if (net.numerator < 0n)
      flow.push({ from: vs[arcs[a].to], to: vs[arcs[a].from], amount: net.negate() });
  }
  const cutEdges = [];
  let capacity = ZERO5;
  for (const e of g.edges()) {
    const i = at.get(e.from);
    const j = at.get(e.to);
    if (reach[i] && !reach[j]) {
      cutEdges.push({ from: e.from, to: e.to, capacity: e.weight });
      capacity = capacity.add(e.weight);
    } else if (!g.directed && reach[j] && !reach[i]) {
      cutEdges.push({ from: e.to, to: e.from, capacity: e.weight });
      capacity = capacity.add(e.weight);
    }
  }
  if (!capacity.equals(value))
    throw new Error("internal: the cut does not match the flow");
  const cut = Object.freeze({ source: vs.filter((_, i) => reach[i]), sink: vs.filter((_, i) => !reach[i]), edges: cutEdges, capacity });
  return Object.freeze({ value, flow, cut, augmentations, check: () => checkFlow(g, s, t, flow, cut) });
}
function checkFlow(g, s, t, flow, cut) {
  const errors = [];
  const src = vertexLabel(s);
  const snk = vertexLabel(t);
  const net = new Map(g.vertices().map((v) => [v, ZERO5]));
  const capOf = new Map;
  const key = (u, v) => `${String(u)}\x00${String(v)}`;
  for (const e of g.edges()) {
    capOf.set(key(e.from, e.to), (capOf.get(key(e.from, e.to)) ?? ZERO5).add(e.weight));
    if (!g.directed)
      capOf.set(key(e.to, e.from), (capOf.get(key(e.to, e.from)) ?? ZERO5).add(e.weight));
  }
  const used = new Map;
  for (const { from, to, amount } of flow) {
    if (amount.numerator < 0n)
      errors.push(`negative flow ${from}→${to}`);
    used.set(key(from, to), (used.get(key(from, to)) ?? ZERO5).add(amount));
    net.set(from, net.get(from).subtract(amount));
    net.set(to, net.get(to).add(amount));
  }
  for (const [k, a] of used)
    if (a.greaterThan(capOf.get(k) ?? ZERO5))
      errors.push(`flow ${a} exceeds the capacity on ${k.replace("\x00", "→")}`);
  for (const [v, x] of net)
    if (v !== src && v !== snk && x.numerator !== 0n)
      errors.push(`flow is not conserved at ${v}`);
  const value = net.get(snk);
  const S = new Set(cut.source.map(vertexLabel));
  if (!S.has(src) || S.has(snk))
    errors.push("the cut does not separate s from t");
  let capacity = ZERO5;
  for (const e of g.edges()) {
    if (S.has(e.from) && !S.has(e.to))
      capacity = capacity.add(e.weight);
    else if (!g.directed && S.has(e.to) && !S.has(e.from))
      capacity = capacity.add(e.weight);
  }
  if (!capacity.equals(value))
    errors.push(`the flow is ${value} but the cut's capacity is ${capacity}`);
  return { ok: errors.length === 0, value, capacity, errors };
}

// ../shelf/discrete/src/colouring.js
var adjacency = (g) => {
  const X = indexOf(g);
  const n = X.vs.length;
  const adj = X.vs.map(() => new Set);
  for (const e of X.edges) {
    const i = X.at.get(e.from);
    const j = X.at.get(e.to);
    if (i === j)
      refuse2("loop", `${e.from} has a loop, so no proper colouring exists`);
    adj[i].add(j);
    adj[j].add(i);
  }
  return { vs: X.vs, n, adj };
};
function isProperColouring(g, colours) {
  const get = (v) => colours instanceof Map ? colours.get(v) : colours[v];
  for (const e of g.edges()) {
    if (get(e.from) === undefined || get(e.to) === undefined)
      return { ok: false, clash: [e.from, e.to], reason: "an end has no colour" };
    if (e.from !== e.to && get(e.from) === get(e.to))
      return { ok: false, clash: [e.from, e.to] };
  }
  return { ok: true, clash: null };
}
function greedyColouring(g, { order } = {}) {
  const { vs, n, adj } = adjacency(g);
  const at = new Map(vs.map((v, i) => [v, i]));
  const seq = order ? order.map((v) => at.get(v)) : [...Array(n).keys()].sort((a, b) => adj[b].size - adj[a].size);
  const col = new Array(n).fill(-1);
  for (const v of seq) {
    const used = new Set([...adj[v]].map((t) => col[t]));
    let c = 0;
    while (used.has(c))
      c++;
    col[v] = c;
  }
  return new Map(vs.map((v, i) => [v, col[i]]));
}
function maximumClique(g) {
  const { vs, n, adj } = adjacency(g);
  let best = [];
  const bk = (R, P, X) => {
    if (!P.length && !X.length) {
      if (R.length > best.length)
        best = R;
      return;
    }
    if (R.length + P.length <= best.length)
      return;
    const u = [...P, ...X].reduce((a, b) => [...adj[b]].filter((t) => P.includes(t)).length > [...adj[a]].filter((t) => P.includes(t)).length ? b : a);
    for (const v of P.filter((t) => !adj[u].has(t))) {
      bk([...R, v], P.filter((t) => adj[v].has(t)), X.filter((t) => adj[v].has(t)));
      P = P.filter((t) => t !== v);
      X = [...X, v];
    }
  };
  bk([], [...Array(n).keys()], []);
  return best.map((i) => vs[i]);
}
function maximalCliques(g) {
  const { vs, n, adj } = adjacency(g);
  const out = [];
  const bk = (R, P, X) => {
    if (!P.length && !X.length) {
      out.push(R.map((i) => vs[i]));
      return;
    }
    const u = [...P, ...X][0];
    for (const v of P.filter((t) => !adj[u].has(t))) {
      bk([...R, v], P.filter((t) => adj[v].has(t)), X.filter((t) => adj[v].has(t)));
      P = P.filter((t) => t !== v);
      X = [...X, v];
    }
  };
  bk([], [...Array(n).keys()], []);
  return out;
}
function maximumIndependentSet(g) {
  return maximumClique(g.underlying ? g.underlying().complement() : g.complement());
}
function chromaticNumber(g, { budget = 2000000 } = {}) {
  const { vs, n, adj } = adjacency(g);
  if (n === 0)
    return Object.freeze({ number: 0, colouring: new Map, lowerBound: { kind: "clique", clique: [] } });
  const clique = maximumClique(g);
  const greedy = greedyColouring(g);
  let upper = Math.max(...greedy.values()) + 1;
  let bestCol = [...vs].map((v) => greedy.get(v));
  let steps = 0;
  const tryK = (k) => {
    const col = new Array(n).fill(-1);
    const sat = () => {
      let best = -1;
      let bs = -1;
      let bd = -1;
      for (let v = 0;v < n; v++) {
        if (col[v] !== -1)
          continue;
        const s = new Set([...adj[v]].map((t) => col[t]).filter((c) => c !== -1)).size;
        if (s > bs || s === bs && adj[v].size > bd) {
          best = v;
          bs = s;
          bd = adj[v].size;
        }
      }
      return best;
    };
    const go = (coloured, maxUsed) => {
      if (++steps > budget)
        refuse2("budget", `the search for a ${k}-colouring passed its budget of ${budget} steps`);
      if (coloured === n)
        return true;
      const v = sat();
      const used = new Set([...adj[v]].map((t) => col[t]));
      for (let c = 0;c < Math.min(k, maxUsed + 2); c++) {
        if (used.has(c))
          continue;
        col[v] = c;
        if (go(coloured + 1, Math.max(maxUsed, c)))
          return true;
      }
      col[v] = -1;
      return false;
    };
    return go(0, -1) ? col : null;
  };
  for (let k = upper - 1;k >= clique.length; k--) {
    const c = tryK(k);
    if (!c)
      break;
    upper = k;
    bestCol = c;
  }
  const colouring = new Map(vs.map((v, i) => [v, bestCol[i]]));
  if (!isProperColouring(g, colouring).ok)
    throw new Error("internal: the colouring found is not proper");
  let lowerBound;
  if (upper === clique.length)
    lowerBound = { kind: "clique", clique, note: `${clique.length} vertices that are pairwise adjacent need ${clique.length} colours` };
  else if (upper === 3) {
    const b = bipartition(g);
    lowerBound = { kind: "odd-cycle", cycle: b.oddCycle, note: "an odd cycle cannot be coloured with two colours" };
  } else
    lowerBound = { kind: "search", tried: upper - 1, note: `no ${upper - 1}-colouring exists: a complete search found none` };
  return Object.freeze({ number: upper, colouring, lowerBound: Object.freeze(lowerBound) });
}
var pSub = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0n) - (b[i] ?? 0n));
var pMul = (a, b) => {
  const out = new Array(a.length + b.length - 1).fill(0n);
  a.forEach((x, i) => b.forEach((y, j) => out[i + j] += x * y));
  return out;
};
var trimP = (p) => {
  const q = p.slice();
  while (q.length > 1 && q[q.length - 1] === 0n)
    q.pop();
  return q;
};
var falling = (m) => {
  let p = [1n];
  for (let i = 0;i < m; i++)
    p = pMul(p, [BigInt(-i), 1n]);
  return p;
};
function chromaticPolynomial(g) {
  const { n, adj } = adjacency(g);
  const memo = new Map;
  const key = (m, E) => `${m}|${E.map(([a, b]) => a * 64 + b).join(",")}`;
  const normal = (m, E) => {
    const s = new Set;
    const out = [];
    for (let [a, b] of E) {
      if (a === b)
        return null;
      if (a > b)
        [a, b] = [b, a];
      const k = a * 4096 + b;
      if (!s.has(k)) {
        s.add(k);
        out.push([a, b]);
      }
    }
    out.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    return out;
  };
  const P = (m, E) => {
    if (E === null)
      return [0n];
    if (!E.length) {
      const p = new Array(m + 1).fill(0n);
      p[m] = 1n;
      return p;
    }
    const k = key(m, E);
    if (memo.has(k))
      return memo.get(k);
    let res;
    if (E.length === m * (m - 1) / 2)
      res = falling(m);
    else {
      const parent = [...Array(m).keys()];
      const find = (x) => parent[x] === x ? x : parent[x] = find(parent[x]);
      for (const [a, b] of E)
        parent[find(a)] = find(b);
      const roots = new Set([...Array(m).keys()].map(find));
      if (roots.size > 1) {
        res = [1n];
        for (const r of roots) {
          const vsr = [...Array(m).keys()].filter((v) => find(v) === r);
          const map = new Map(vsr.map((v, i) => [v, i]));
          const Er = E.filter(([a]) => find(a) === r).map(([a, b]) => [map.get(a), map.get(b)]);
          res = pMul(res, P(vsr.length, normal(vsr.length, Er)));
        }
      } else if (E.length === m - 1) {
        res = [0n, 1n];
        for (let i = 0;i < m - 1; i++)
          res = pMul(res, [-1n, 1n]);
      } else {
        const deg = new Array(m).fill(0);
        for (const [a, b] of E) {
          deg[a]++;
          deg[b]++;
        }
        const ei = E.reduce((best, [a, b], i) => deg[a] + deg[b] > deg[E[best][0]] + deg[E[best][1]] ? i : best, 0);
        const [a, b] = E[ei];
        const del = E.filter((_, i) => i !== ei);
        const re = (v) => v === b ? a : v > b ? v - 1 : v;
        const con = normal(m - 1, del.map(([x, y]) => [re(x), re(y)]));
        res = pSub(P(m, del), P(m - 1, con));
      }
    }
    res = trimP(res);
    memo.set(k, res);
    return res;
  };
  const E0 = [];
  for (let i = 0;i < n; i++)
    for (const j of adj[i])
      if (i < j)
        E0.push([i, j]);
  const coeffs = trimP(P(n, normal(n, E0)));
  return Object.freeze({
    coefficients: Object.freeze(coeffs),
    at: (k) => coeffs.reduceRight((acc, c) => acc * BigInt(k) + c, 0n),
    toString: () => formatInt(coeffs, "k")
  });
}
function formatInt(p, v = "x") {
  const parts = [];
  for (let i = p.length - 1;i >= 0; i--) {
    const c = p[i];
    if (c === 0n)
      continue;
    const neg = c < 0n;
    const a = neg ? -c : c;
    const mono = i === 0 ? "" : i === 1 ? v : `${v}^${i}`;
    const t = i === 0 ? `${a}` : a === 1n ? mono : `${a}${mono}`;
    parts.push(parts.length ? `${neg ? " − " : " + "}${t}` : `${neg ? "−" : ""}${t}`);
  }
  return parts.join("") || "0";
}

// ../shelf/discrete/src/planar.js
var ekey = (a, b) => a < b ? `${a},${b}` : `${b},${a}`;
function edgeBlocks(n, E) {
  const adj = Array.from({ length: n }, () => []);
  E.forEach(([a, b], i) => {
    adj[a].push([b, i]);
    adj[b].push([a, i]);
  });
  const disc = new Array(n).fill(-1);
  const low = new Array(n).fill(0);
  let time = 0;
  const stack = [];
  const out = [];
  const dfs = (u, pe) => {
    disc[u] = low[u] = time++;
    for (const [v, ei] of adj[u]) {
      if (ei === pe)
        continue;
      if (disc[v] === -1) {
        stack.push(ei);
        dfs(v, ei);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] >= disc[u]) {
          const blk = [];
          let x;
          do {
            x = stack.pop();
            blk.push(E[x]);
          } while (x !== ei);
          out.push(blk);
        }
      } else if (disc[v] < disc[u]) {
        stack.push(ei);
        low[u] = Math.min(low[u], disc[v]);
      }
    }
  };
  for (let s = 0;s < n; s++)
    if (disc[s] === -1)
      dfs(s, -1);
  return out;
}
function embedBlock(E) {
  if (E.length < 3)
    return [E[0] ? [E[0][0], E[0][1]] : []];
  const adj = new Map;
  for (const [a, b] of E) {
    if (!adj.has(a))
      adj.set(a, []);
    if (!adj.has(b))
      adj.set(b, []);
    adj.get(a).push(b);
    adj.get(b).push(a);
  }
  const parent = new Map;
  const depth = new Map;
  let cycle = null;
  const start = E[0][0];
  const st = [[start, null]];
  depth.set(start, 0);
  const visit = (u, p) => {
    for (const v of adj.get(u)) {
      if (cycle)
        return;
      if (v === p)
        continue;
      if (depth.has(v)) {
        if (depth.get(v) < depth.get(u)) {
          cycle = [u];
          let x = u;
          while (x !== v) {
            x = parent.get(x);
            cycle.push(x);
          }
        }
        continue;
      }
      parent.set(v, u);
      depth.set(v, depth.get(u) + 1);
      visit(v, u);
    }
  };
  visit(start, null);
  const inH = new Set(cycle);
  const embedded = new Set;
  for (let i = 0;i < cycle.length; i++)
    embedded.add(ekey(cycle[i], cycle[(i + 1) % cycle.length]));
  let faces = [cycle.slice(), cycle.slice()];
  for (;; ) {
    if (embedded.size === E.length)
      return faces;
    const frags = [];
    for (const [a, b] of E)
      if (!embedded.has(ekey(a, b)) && inH.has(a) && inH.has(b))
        frags.push({ inner: [], attach: [a, b], edge: [a, b] });
    const seen = new Set;
    for (const v of adj.keys()) {
      if (inH.has(v) || seen.has(v))
        continue;
      const inner = [v];
      seen.add(v);
      const attach = new Set;
      for (let i = 0;i < inner.length; i++)
        for (const t of adj.get(inner[i])) {
          if (inH.has(t))
            attach.add(t);
          else if (!seen.has(t)) {
            seen.add(t);
            inner.push(t);
          }
        }
      frags.push({ inner, attach: [...attach] });
    }
    let choice = null;
    for (const f of frags) {
      const ok = faces.filter((F) => f.attach.every((a) => F.includes(a)));
      if (!ok.length)
        return null;
      if (!choice || ok.length < choice.faces.length)
        choice = { f, faces: ok };
      if (ok.length === 1)
        break;
    }
    const { f } = choice;
    const F = choice.faces[0];
    let path;
    if (f.edge)
      path = f.edge;
    else {
      const a = f.attach[0];
      const b = f.attach[1];
      const innerSet = new Set(f.inner);
      const prev = new Map([[a, null]]);
      const q = [a];
      let found = false;
      for (let h = 0;h < q.length && !found; h++) {
        const u = q[h];
        for (const t of adj.get(u)) {
          if (prev.has(t))
            continue;
          if (t === b && u !== a) {
            prev.set(t, u);
            found = true;
            break;
          }
          if (innerSet.has(t)) {
            prev.set(t, u);
            q.push(t);
          }
        }
      }
      path = [];
      for (let x = b;x !== null; x = prev.get(x))
        path.unshift(x);
    }
    const a = path[0];
    const b = path[path.length - 1];
    const i = F.indexOf(a);
    const j = F.indexOf(b);
    const arc = (from, to) => {
      const out = [];
      for (let k = from;; k = (k + 1) % F.length) {
        out.push(F[k]);
        if (k === to)
          break;
      }
      return out;
    };
    const mid = path.slice(1, -1);
    const F1 = [...arc(i, j), ...mid.slice().reverse()];
    const F2 = [...arc(j, i), ...mid];
    faces = faces.filter((x) => x !== F);
    faces.push(F1, F2);
    for (let k = 0;k + 1 < path.length; k++)
      embedded.add(ekey(path[k], path[k + 1]));
    for (const v of mid)
      inH.add(v);
  }
}
function planarEdges(n, E) {
  const faces = [];
  for (const blk of edgeBlocks(n, E)) {
    const f = embedBlock(blk);
    if (!f)
      return null;
    if (blk.length >= 3)
      faces.push(f);
  }
  return faces;
}
function planarity(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  const set = new Set;
  const E = [];
  for (const e of X.edges) {
    const a = X.at.get(e.from);
    const b = X.at.get(e.to);
    if (a === b)
      continue;
    const k = ekey(a, b);
    if (!set.has(k)) {
      set.add(k);
      E.push([a, b]);
    }
  }
  const name = (i) => X.vs[i];
  const quickNo = n >= 3 && E.length > 3 * n - 6;
  const faces = quickNo ? null : planarEdges(n, E);
  if (faces) {
    const blocks = edgeBlocks(n, E).filter((b) => b.length >= 3);
    blocks.forEach((b, i) => {
      const V = new Set(b.flat()).size;
      if (V - b.length + faces[i].length !== 2)
        throw new Error("internal: the embedding breaks Euler's formula");
    });
    return Object.freeze({ planar: true, faces: faces.map((fs) => fs.map((f) => f.map(name))), edges: E.length, vertices: n });
  }
  let keep = E.slice();
  for (let i = 0;i < keep.length; ) {
    const trial = keep.filter((_, k) => k !== i);
    if (!planarEdges(n, trial))
      keep = trial;
    else
      i++;
  }
  return Object.freeze({ planar: false, kuratowski: describeKuratowski(keep, name) });
}
var isPlanar = (g) => planarity(g).planar;
function describeKuratowski(E, name) {
  const adj = new Map;
  for (const [a, b] of E) {
    if (!adj.has(a))
      adj.set(a, []);
    if (!adj.has(b))
      adj.set(b, []);
    adj.get(a).push(b);
    adj.get(b).push(a);
  }
  const branch = [...adj.keys()].filter((v) => adj.get(v).length >= 3);
  const isBranch = new Set(branch);
  const paths = [];
  const used = new Set;
  for (const s of branch)
    for (const t of adj.get(s)) {
      if (used.has(ekey(s, t)))
        continue;
      const path = [s, t];
      used.add(ekey(s, t));
      let prev = s;
      let cur = t;
      while (!isBranch.has(cur)) {
        const nxt = adj.get(cur).find((x) => x !== prev);
        used.add(ekey(cur, nxt));
        path.push(nxt);
        prev = cur;
        cur = nxt;
      }
      paths.push(path);
    }
  const kind = branch.length === 5 && branch.every((v) => adj.get(v).length === 4) ? "K5" : branch.length === 6 && branch.every((v) => adj.get(v).length === 3) ? "K3,3" : "unknown";
  if (kind === "unknown")
    throw new Error("internal: the minimal non-planar subgraph is not a Kuratowski subdivision");
  return Object.freeze({ kind, branch: branch.map(name), paths: paths.map((p) => p.map(name)), edges: E.map(([a, b]) => [name(a), name(b)]) });
}
function checkKuratowski(g, w) {
  const errors = [];
  for (const [a, b] of w.edges)
    if (!g.hasEdge(a, b) && !g.hasEdge(b, a))
      errors.push(`${a}–${b} is not an edge`);
  const branch = new Set(w.branch.map(String));
  const inner = new Set;
  const pairs = new Set;
  for (const p of w.paths) {
    for (let i = 0;i + 1 < p.length; i++)
      if (!g.hasEdge(p[i], p[i + 1]) && !g.hasEdge(p[i + 1], p[i]))
        errors.push(`${p[i]}–${p[i + 1]} is not an edge`);
    for (const v of p.slice(1, -1)) {
      if (branch.has(String(v)) || inner.has(String(v)))
        errors.push(`${v} is used twice`);
      inner.add(String(v));
    }
    pairs.add([String(p[0]), String(p[p.length - 1])].sort().join("|"));
  }
  const B = w.branch.map(String);
  if (w.kind === "K5") {
    if (B.length !== 5 || pairs.size !== 10 || w.paths.length !== 10)
      errors.push("K₅ needs five branch vertices joined in all ten pairs");
  } else {
    if (B.length !== 6 || pairs.size !== 9 || w.paths.length !== 9)
      errors.push("K₃,₃ needs six branch vertices joined in nine pairs");
    const adjB = new Map(B.map((b) => [b, new Set]));
    for (const p of pairs) {
      const [x, y] = p.split("|");
      adjB.get(x)?.add(y);
      adjB.get(y)?.add(x);
    }
    const side = B.filter((b) => !adjB.get(B[0]).has(b));
    if (side.length !== 3 || side.some((x) => side.some((y) => adjB.get(x).has(y))))
      errors.push("the branch vertices do not split into two sides of three");
  }
  return { ok: errors.length === 0, errors };
}
function traceFaces(rot, wantFaces = false) {
  const n = rot.length;
  const pos = rot.map((r) => new Map(r.map((w, i) => [w, i])));
  const seen = rot.map((r) => new Uint8Array(r.length));
  let count = 0;
  const faces = [];
  for (let v = 0;v < n; v++) {
    for (let i = 0;i < rot[v].length; i++) {
      if (seen[v][i])
        continue;
      count++;
      const face = [];
      let [a, k] = [v, i];
      while (!seen[a][k]) {
        seen[a][k] = 1;
        if (wantFaces)
          face.push(a);
        const b = rot[a][k];
        const j = (pos[b].get(a) + 1) % rot[b].length;
        [a, k] = [b, j];
      }
      if (wantFaces)
        faces.push(face);
    }
  }
  return wantFaces ? faces : count;
}
function girthOf(n, adj) {
  let best = Infinity;
  for (let s = 0;s < n; s++) {
    const dist = new Array(n).fill(-1);
    const par = new Array(n).fill(-1);
    dist[s] = 0;
    const queue = [s];
    for (let h = 0;h < queue.length; h++) {
      const u = queue[h];
      for (const w of adj[u]) {
        if (dist[w] === -1) {
          dist[w] = dist[u] + 1;
          par[w] = u;
          queue.push(w);
        } else if (par[u] !== w)
          best = Math.min(best, dist[u] + dist[w] + 1);
      }
    }
  }
  return best;
}
function blockGenus(n, E, limit) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of E) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const m = E.length;
  const facesToGenus = (F) => (2 - n + m - F) / 2;
  if (m < 3 || planarEdges(n, E)) {
    const girth = m >= 3 ? girthOf(n, adj) : Infinity;
    return { lower: 0, upper: 0, girth, rot: null, method: "planar" };
  }
  const girth = girthOf(n, adj);
  const lower = Math.max(1, Math.ceil((m * (1 - 2 / girth) - n + 2) / 2 - 0.000000001));
  const target = m - n + 2 - 2 * lower;
  let total = 1;
  for (const a of adj)
    for (let k = 2;k < a.length; k++)
      total = Math.min(total * k, Number.MAX_SAFE_INTEGER);
  let best = { F: -1, rot: null };
  const take = (rot) => {
    const F = traceFaces(rot);
    if (F > best.F)
      best = { F, rot: rot.map((r) => r.slice()) };
    return F >= target;
  };
  if (total <= limit) {
    const rot = adj.map((a) => a.slice());
    const order = [...adj.keys()].filter((v) => adj[v].length > 2);
    let done = false;
    const rec = (idx) => {
      if (done)
        return;
      if (idx === order.length) {
        if (take(rot))
          done = true;
        return;
      }
      const v = order[idx];
      const r = rot[v];
      const permute = (k) => {
        if (done)
          return;
        if (k === r.length)
          return rec(idx + 1);
        for (let i = k;i < r.length; i++) {
          [r[k], r[i]] = [r[i], r[k]];
          permute(k + 1);
          [r[k], r[i]] = [r[i], r[k]];
        }
      };
      permute(1);
    };
    rec(0);
    const upper = facesToGenus(best.F);
    return { lower: upper, upper, girth, rot: best.rot, method: done ? "the lower bound is met by an embedding" : `all ${total} rotation systems were examined`, searched: total };
  }
  let state = 2654435769;
  const rand = (k) => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state % k;
  };
  const busy = [...adj.keys()].filter((v) => adj[v].length > 2);
  let tries = 0;
  outer:
    for (let restart = 0;restart < 40; restart++) {
      const rot = adj.map((a) => {
        const r = a.slice();
        for (let i = r.length - 1;i > 0; i--) {
          const j = rand(i + 1);
          [r[i], r[j]] = [r[j], r[i]];
        }
        return r;
      });
      let F = traceFaces(rot);
      if (take(rot))
        break;
      for (let step = 0;step < 4000; step++) {
        tries++;
        const v = busy[rand(busy.length)];
        const r = rot[v];
        const i = rand(r.length);
        let j = rand(r.length - 1);
        if (j >= i)
          j++;
        [r[i], r[j]] = [r[j], r[i]];
        const G = traceFaces(rot);
        if (G >= F) {
          F = G;
          if (take(rot))
            break outer;
        } else
          [r[i], r[j]] = [r[j], r[i]];
      }
    }
  const upper = facesToGenus(best.F);
  return { lower, upper, girth, rot: best.rot, method: upper === lower ? "the lower bound is met by an embedding" : "bounds only: the search by exchanges did not reach the lower bound", searched: tries };
}
function genus(g, { limit = 2000000 } = {}) {
  const X = indexOf(g);
  const n = X.vs.length;
  const set = new Set;
  const E = [];
  for (const e of X.edges) {
    const a = X.at.get(e.from);
    const b = X.at.get(e.to);
    if (a === b)
      continue;
    const k = ekey(a, b);
    if (!set.has(k)) {
      set.add(k);
      E.push([a, b]);
    }
  }
  let lower = 0;
  let upper = 0;
  const blocks = [];
  for (const blk of edgeBlocks(n, E)) {
    const ids = [...new Set(blk.flat())].sort((p, q) => p - q);
    const local = new Map(ids.map((v, i) => [v, i]));
    const r = blockGenus(ids.length, blk.map(([a, b]) => [local.get(a), local.get(b)]), limit);
    lower += r.lower;
    upper += r.upper;
    if (r.method === "planar")
      continue;
    const name = (i) => X.vs[ids[i]];
    blocks.push({
      vertices: ids.map((v) => X.vs[v]),
      edges: blk.length,
      girth: r.girth,
      lower: r.lower,
      upper: r.upper,
      method: r.method,
      searched: r.searched,
      rotation: Object.fromEntries(r.rot.map((list, i) => [name(i), list.map(name)])),
      faces: traceFaces(r.rot, true).map((f) => f.map(name))
    });
  }
  const proven = lower === upper;
  return Object.freeze({
    genus: proven ? upper : null,
    proven,
    lower,
    upper,
    planar: upper === 0,
    blocks,
    reason: upper === 0 ? "the graph is planar" : proven ? `V − E + F = 2 − 2g for the embedding found, and no embedding has fewer handles (${blocks.map((b) => b.method).join("; ")})` : `the genus is between ${lower} and ${upper}: the best embedding found has genus ${upper}, and Euler's formula with the girth gives at least ${lower}`
  });
}
function embeddingGenus(g, rotation) {
  const X = indexOf(g);
  const n = X.vs.length;
  const nbrs = X.vs.map(() => new Set);
  for (const e of X.edges) {
    const a = X.at.get(e.from);
    const b = X.at.get(e.to);
    if (a !== b) {
      nbrs[a].add(b);
      nbrs[b].add(a);
    }
  }
  const get = (v) => rotation instanceof Map ? rotation.get(v) : rotation[v];
  const rot = X.vs.map((v, i) => {
    const list = (get(v) ?? []).map((w) => X.at.get(w));
    if (list.some((w) => w === undefined) || list.length !== nbrs[i].size || new Set(list).size !== list.length || list.some((w) => !nbrs[i].has(w)))
      refuse2("bad-argument", `the rotation at ${v} must list each neighbour of ${v} exactly once`);
    return list;
  });
  const seen = new Uint8Array(n);
  const stack = [0];
  seen[0] = 1;
  let reached = n ? 1 : 0;
  while (stack.length)
    for (const w of nbrs[stack.pop()])
      if (!seen[w])
        seen[w] = 1, reached++, stack.push(w);
  if (reached !== n)
    refuse2("bad-argument", "the graph must be connected: a rotation system describes one surface");
  const faces = traceFaces(rot, true);
  const m = nbrs.reduce((s, x) => s + x.size, 0) / 2;
  const euler = n - m + faces.length;
  return { genus: (2 - euler) / 2, faces: faces.map((f) => f.map((i) => X.vs[i])), vertices: n, edges: m, euler };
}

// ../shelf/discrete/src/iso.js
function simple(g) {
  const X = indexOf(g);
  const n = X.vs.length;
  const adj = X.vs.map(() => new Set);
  const directed = g.directed;
  const outA = X.vs.map(() => new Set);
  for (const e of X.edges) {
    const i = X.at.get(e.from);
    const j = X.at.get(e.to);
    if (directed)
      outA[i].add(j);
    adj[i].add(j);
    adj[j].add(i);
  }
  return { vs: X.vs, n, adj, outA, directed };
}
function refine(G, colour) {
  let col = colour.slice();
  for (;; ) {
    const sigs = col.map((c, v) => {
      const nb = [...G.adj[v]].map((t) => col[t]).sort((a, b) => a - b).join(",");
      const out = G.directed ? "|" + [...G.outA[v]].map((t) => col[t]).sort((a, b) => a - b).join(",") : "";
      return `${c}:${nb}${out}`;
    });
    const uniq = [...new Set(sigs)].sort();
    const next = sigs.map((s) => uniq.indexOf(s));
    if (new Set(next).size === new Set(col).size)
      return { colour: next, signatures: uniq };
    col = next;
  }
}
var edgeOK = (G, H, i, j, a, b) => {
  if (G.adj[i].has(j) !== H.adj[a].has(b))
    return false;
  if (G.directed && (G.outA[i].has(j) !== H.outA[a].has(b) || G.outA[j].has(i) !== H.outA[b].has(a)))
    return false;
  return true;
};
function search(G, H, cg, ch, fixed = [], budget = { left: 5000000 }) {
  const n = G.n;
  const map = new Array(n).fill(-1);
  const used = new Array(n).fill(false);
  for (const [i, a] of fixed) {
    if (cg[i] !== ch[a])
      return null;
    map[i] = a;
    used[a] = true;
  }
  for (const [i] of fixed)
    for (const [j] of fixed)
      if (!edgeOK(G, H, i, j, map[i], map[j]))
        return null;
  const order = [];
  const placed = new Set(fixed.map(([i]) => i));
  const classSize = new Map;
  cg.forEach((c) => classSize.set(c, (classSize.get(c) ?? 0) + 1));
  while (placed.size < n) {
    let best = -1;
    let bestScore = -Infinity;
    for (let v = 0;v < n; v++) {
      if (placed.has(v))
        continue;
      const touch = [...G.adj[v]].filter((t) => placed.has(t)).length;
      const score = touch * 1000 - classSize.get(cg[v]);
      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }
    order.push(best);
    placed.add(best);
  }
  const byClass = new Map;
  ch.forEach((c, a) => byClass.set(c, [...byClass.get(c) ?? [], a]));
  const go = (k) => {
    if (--budget.left < 0)
      refuse2("budget", "the isomorphism search passed its budget");
    if (k === order.length)
      return true;
    const v = order[k];
    for (const a of byClass.get(cg[v]) ?? []) {
      if (used[a])
        continue;
      let ok = true;
      for (const t of G.adj[v])
        if (map[t] !== -1 && !edgeOK(G, H, v, t, a, map[t])) {
          ok = false;
          break;
        }
      if (ok) {
        for (let t = 0;t < n && ok; t++)
          if (map[t] !== -1 && !G.adj[v].has(t) && H.adj[a].has(map[t]))
            ok = false;
      }
      if (!ok)
        continue;
      map[v] = a;
      used[a] = true;
      if (go(k + 1))
        return true;
      map[v] = -1;
      used[a] = false;
    }
    return false;
  };
  return go(0) ? map : null;
}
function isomorphism(g, h) {
  const G = simple(g);
  const H = simple(h);
  if (G.directed !== H.directed)
    return Object.freeze({ isomorphic: false, reason: "one graph is directed and the other is not" });
  if (G.n !== H.n)
    return Object.freeze({ isomorphic: false, reason: `${G.n} vertices against ${H.n}` });
  const eg = G.adj.reduce((s, a) => s + a.size, 0);
  const eh = H.adj.reduce((s, a) => s + a.size, 0);
  if (eg !== eh)
    return Object.freeze({ isomorphic: false, reason: `${eg / 2} edges against ${eh / 2}` });
  const dg = G.adj.map((a) => a.size).sort((a, b) => b - a);
  const dh = H.adj.map((a) => a.size).sort((a, b) => b - a);
  if (dg.join() !== dh.join())
    return Object.freeze({ isomorphic: false, reason: `degree sequences differ: (${dg.join(", ")}) against (${dh.join(", ")})` });
  const U = { n: G.n + H.n, adj: [...G.adj, ...H.adj.map((s) => new Set([...s].map((x) => x + G.n)))], outA: [...G.outA, ...H.outA.map((s) => new Set([...s].map((x) => x + G.n)))], directed: G.directed };
  const { colour } = refine(U, U.adj.map((a) => a.size));
  const cg = colour.slice(0, G.n);
  const ch = colour.slice(G.n);
  const count = (c) => {
    const m = new Map;
    c.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
    return [...m].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}:${v}`).join(" ");
  };
  if (count(cg) !== count(ch))
    return Object.freeze({ isomorphic: false, reason: "colour refinement (degrees, then neighbours' degrees, and so on) splits the vertices differently" });
  const map = search(G, H, cg, ch);
  if (!map)
    return Object.freeze({ isomorphic: false, reason: "a complete search found no bijection that keeps the edges" });
  const m = new Map(G.vs.map((v, i) => [v, H.vs[map[i]]]));
  for (const e of g.edges())
    if (!h.hasEdge(m.get(e.from), m.get(e.to)))
      throw new Error("internal: the isomorphism found does not keep the edges");
  return Object.freeze({ isomorphic: true, map: m });
}
var isIsomorphic = (g, h) => isomorphism(g, h).isomorphic;
function automorphisms(g) {
  const G = simple(g);
  const n = G.n;
  const base = refine(G, G.adj.map((a) => a.size)).colour;
  const gens = [];
  let order = 1n;
  const seq = [...Array(n).keys()].sort((a, b) => base[a] - base[b] || a - b);
  const orbitOf = (v, generators) => {
    const orb = new Set([v]);
    const q = [v];
    for (let h = 0;h < q.length; h++)
      for (const p of generators)
        if (!orb.has(p[q[h]])) {
          orb.add(p[q[h]]);
          q.push(p[q[h]]);
        }
    return orb;
  };
  const levelGens = [];
  for (let lvl = n - 1;lvl >= 0; lvl--) {
    const fixedVs = seq.slice(0, lvl);
    const v = seq[lvl];
    const stab = levelGens.flat();
    let orb = orbitOf(v, stab);
    const mine = [];
    const col = base.slice();
    let next = Math.max(...col) + 1;
    for (const f of fixedVs)
      col[f] = next++;
    const rc = refine(G, col).colour;
    for (let w = 0;w < n; w++) {
      if (orb.has(w) || rc[w] !== rc[v])
        continue;
      const map = search(G, G, rc, rc, [...fixedVs.map((f) => [f, f]), [v, w]]);
      if (map) {
        mine.push(map);
        orb = orbitOf(v, [...stab, ...mine]);
      }
    }
    levelGens.push(mine);
    gens.push(...mine);
    order *= BigInt(orb.size);
  }
  for (const p of gens)
    for (const e of g.edges()) {
      const a = G.vs[p[G.vs.indexOf(e.from)]];
      const b = G.vs[p[G.vs.indexOf(e.to)]];
      if (!g.hasEdge(a, b))
        throw new Error("internal: an automorphism found does not keep the edges");
    }
  const orbits = [];
  const seen = new Set;
  for (let v = 0;v < n; v++) {
    if (seen.has(v))
      continue;
    const o = orbitOf(v, gens);
    o.forEach((x) => seen.add(x));
    orbits.push([...o].sort((a, b) => a - b).map((i) => G.vs[i]));
  }
  let group = null;
  if (order <= 50000n && n > 0)
    group = new PermGroup2(gens.length ? gens : [[...Array(n).keys()]], n);
  if (group && BigInt(group.order) !== order)
    throw new Error("internal: the group generated does not have the order the chain gives");
  return Object.freeze({ order, generators: gens, orbits, group, vertices: G.vs });
}

// ../shelf/discrete/src/spectra.js
function adjacency2(g) {
  const { vertices, matrix } = g.adjacencyMatrix();
  return { vertices, matrix: matrix.map((r) => r.map(BigInt)) };
}
function laplacian(g) {
  if (g.directed)
    refuse2("bad-argument", "the Laplacian here is for undirected graphs");
  const { vertices, matrix } = adjacency2(g);
  const L = matrix.map((r, i) => r.map((x, j) => i === j ? 0n : -x));
  L.forEach((r, i) => r[i] = -r.reduce((s, x) => s + x, 0n));
  return { vertices, matrix: L };
}
function characteristicPolynomial(matrix) {
  const n = matrix.length;
  const M = matrix.map((r) => r.map(BigInt));
  const c = new Array(n + 1).fill(0n);
  c[n] = 1n;
  let N = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1n : 0n));
  for (let k = 1;k <= n; k++) {
    const Mk = M.map((row) => N[0].map((_, j) => row.reduce((s, a, t) => a === 0n ? s : s + a * N[t][j], 0n)));
    let tr = 0n;
    for (let i = 0;i < n; i++)
      tr += Mk[i][i];
    if (tr % BigInt(k) !== 0n)
      throw new Error("internal: Faddeev–LeVerrier division is not exact");
    c[n - k] = -tr / BigInt(k);
    N = Mk.map((r, i) => r.map((x, j) => i === j ? x + c[n - k] : x));
  }
  return c;
}
function spectrum(g, { laplacian: lap = false } = {}) {
  const { matrix } = lap ? laplacian(g) : adjacency2(g);
  const p = characteristicPolynomial(matrix);
  if (p.length === 1)
    return Object.freeze({ polynomial: p, eigenvalues: [], toString: () => "∅" });
  const rs = roots3(p, { complex: g.directed });
  const eigenvalues = rs.map(({ value, multiplicity }) => Object.freeze({ value, multiplicity, text: format3(value) }));
  const total = eigenvalues.reduce((s, e) => s + e.multiplicity, 0);
  if (total !== matrix.length && !g.directed)
    throw new Error("internal: a symmetric matrix has only real eigenvalues");
  return Object.freeze({
    polynomial: p,
    eigenvalues,
    toString: () => eigenvalues.map((e) => e.multiplicity > 1 ? `${e.text} (×${e.multiplicity})` : e.text).join(", "),
    polynomialText: formatInt(p, "x")
  });
}
function walks(g, k) {
  if (!Number.isInteger(k) || k < 0)
    refuse2("bad-argument", "k is a whole number ≥ 0");
  const { vertices, matrix: A } = adjacency2(g);
  const n = A.length;
  const mul = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((s, a, t) => s + a * Y[t][j], 0n)));
  let out = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1n : 0n));
  let b = A;
  let e = k;
  while (e > 0) {
    if (e & 1)
      out = mul(out, b);
    b = mul(b, b);
    e >>= 1;
  }
  return { vertices, matrix: out, closed: out.reduce((s, r, i) => s + r[i], 0n) };
}
function spanningTreesFromSpectrum(g) {
  const { matrix } = laplacian(g);
  const n = matrix.length;
  if (n === 0)
    return 0n;
  const p = characteristicPolynomial(matrix);
  const v = (n % 2 === 1 ? p[1] : -p[1]) / BigInt(n);
  return v;
}

// ../shelf/discrete/src/play.js
function mex(values) {
  const s = new Set(values);
  let m = 0;
  while (s.has(m))
    m++;
  return m;
}
function impartialGame(moves, { key = (p) => JSON.stringify(p) } = {}) {
  const memo = new Map;
  const grundy = (p) => {
    const k = key(p);
    if (memo.has(k)) {
      const v = memo.get(k);
      if (v === null)
        refuse2("loopy", "the game can return to a position, so Grundy values are not defined here");
      return v;
    }
    memo.set(k, null);
    const v = mex(moves(p).map(grundy));
    memo.set(k, v);
    return v;
  };
  return Object.freeze({
    grundy,
    isLoss: (p) => grundy(p) === 0,
    winningMoves: (p) => moves(p).filter((q) => grundy(q) === 0),
    moves
  });
}
function nim(heaps) {
  const hs = heaps.map((h) => {
    const b = BigInt(h);
    if (b < 0n)
      refuse2("bad-argument", "a heap is not negative");
    return b;
  });
  const s = hs.reduce((a, b) => a ^ b, 0n);
  const winningMoves = [];
  if (s)
    hs.forEach((h, i) => {
      const t = h ^ s;
      if (t < h)
        winningMoves.push({ heap: i, from: h, to: t });
    });
  return Object.freeze({ nimSum: s, losing: s === 0n, winningMoves });
}
function subtractionGame(S, length = 60) {
  const moves = [...new Set(S.map(Number))].filter((x) => x > 0).sort((a, b) => a - b);
  if (!moves.length)
    refuse2("bad-argument", "a subtraction game needs a positive move");
  const values = [];
  for (let n = 0;n < length; n++)
    values.push(mex(moves.filter((m) => m <= n).map((m) => values[n - m])));
  const w = moves[moves.length - 1];
  let period = null;
  outer:
    for (let p = 1;p <= length / 2; p++)
      for (let s = 0;s + p + w <= length; s++) {
        let ok = true;
        for (let i = s;i + p < length; i++)
          if (values[i] !== values[i + p]) {
            ok = false;
            break;
          }
        if (ok && length - s >= p + w) {
          period = { start: s, length: p };
          break outer;
        }
      }
  return Object.freeze({ values, period });
}
var canonCache = new Map;
var idCounter = 0;

class Game {
  constructor(L, R, key) {
    this.L = L;
    this.R = R;
    this.key = key;
    this.id = idCounter++;
    Object.freeze(this);
  }
  le(h) {
    return le(this, cg(h));
  }
  ge(h) {
    return le(cg(h), this);
  }
  equals(h) {
    return this === cg(h);
  }
  compare(h) {
    const H = cg(h);
    const a = le(this, H);
    const b = le(H, this);
    return a && b ? "=" : a ? "<" : b ? ">" : "‖";
  }
  get outcome() {
    const c = this.compare(ZERO_G);
    return c === ">" ? "Left" : c === "<" ? "Right" : c === "=" ? "second player" : "first player";
  }
  add(h) {
    return add(this, cg(h));
  }
  negate() {
    return neg(this);
  }
  subtract(h) {
    return add(this, neg(cg(h)));
  }
  get number() {
    return numberOf(this);
  }
  get nimber() {
    return nimberOf(this);
  }
  toString() {
    return nameOf(this);
  }
}
var keyOf = (L, R) => `{${L.map((g) => g.id).sort((a, b) => a - b).join(",")}|${R.map((g) => g.id).sort((a, b) => a - b).join(",")}}`;
var raw = (L, R) => {
  const k = keyOf(L, R);
  if (!canonCache.has(k))
    canonCache.set(k, new Game(L, R, k));
  return canonCache.get(k);
};
var leMemo = new Map;
function le(G, H) {
  if (G === H)
    return true;
  const k = `${G.id}<=${H.id}`;
  if (leMemo.has(k))
    return leMemo.get(k);
  const v = !G.L.some((gl) => le(H, gl)) && !H.R.some((hr) => le(hr, G));
  leMemo.set(k, v);
  return v;
}
function canonical(L0, R0) {
  let L = dedupe(L0);
  let R = dedupe(R0);
  for (let changed = true;changed; ) {
    changed = false;
    const L2 = L.filter((a, i) => !L.some((b, j) => j !== i && le(a, b) && (!le(b, a) || j < i)));
    const R2 = R.filter((a, i) => !R.some((b, j) => j !== i && le(b, a) && (!le(a, b) || j < i)));
    if (L2.length !== L.length || R2.length !== R.length)
      changed = true;
    L = L2;
    R = R2;
    const G = raw(L, R);
    const L3 = [];
    for (const a of L) {
      const rev = a.R.find((ar) => le(ar, G));
      if (rev) {
        L3.push(...rev.L);
        changed = true;
      } else
        L3.push(a);
    }
    const R3 = [];
    for (const b of R) {
      const rev = b.L.find((bl) => le(G, bl));
      if (rev) {
        R3.push(...rev.R);
        changed = true;
      } else
        R3.push(b);
    }
    L = dedupe(L3);
    R = dedupe(R3);
  }
  return raw(L, R);
}
var dedupe = (xs) => [...new Map(xs.map((g) => [g.id, g])).values()];
var ZERO_G = raw([], []);
var STAR = canonical([ZERO_G], [ZERO_G]);
function cg(x) {
  if (x instanceof Game)
    return x;
  return numberGame(exact(x, "number"));
}
var numberMemo = new Map;
function numberGame(q) {
  const k = String(q);
  if (numberMemo.has(k))
    return numberMemo.get(k);
  let g;
  const d = q.denominator;
  if ((d & d - 1n) !== 0n)
    refuse2("bad-argument", `only dyadic rationals (denominator a power of 2) are short games; ${q} is not`);
  if (d === 1n) {
    const n = q.numerator;
    if (n === 0n)
      g = ZERO_G;
    else if (n > 0n)
      g = canonical([numberGame(new Rational(n - 1n))], []);
    else
      g = canonical([], [numberGame(new Rational(n + 1n))]);
  } else {
    const half = new Rational(1n, d);
    g = canonical([numberGame(q.subtract(half))], [numberGame(q.add(half))]);
  }
  numberMemo.set(k, g);
  return g;
}
function cgame(left = [], right = []) {
  return canonical(left.map(cg), right.map(cg));
}
function star2(n = 1) {
  const opts = [];
  for (let i = 0;i < n; i++)
    opts.push(i === 0 ? ZERO_G : star2(i));
  return canonical(opts, opts);
}
var up = () => canonical([ZERO_G], [STAR]);
var down = () => canonical([STAR], [ZERO_G]);
var addMemo = new Map;
function add(G, H) {
  const k = `${Math.min(G.id, H.id)}+${Math.max(G.id, H.id)}`;
  if (addMemo.has(k))
    return addMemo.get(k);
  const L = [...G.L.map((gl) => add(gl, H)), ...H.L.map((hl) => add(G, hl))];
  const R = [...G.R.map((gr) => add(gr, H)), ...H.R.map((hr) => add(G, hr))];
  const v = canonical(L, R);
  addMemo.set(k, v);
  return v;
}
var negMemo = new Map;
function neg(G) {
  if (negMemo.has(G.id))
    return negMemo.get(G.id);
  const v = canonical(G.R.map(neg), G.L.map(neg));
  negMemo.set(G.id, v);
  return v;
}
function numberOf(G) {
  if (!G.L.length && !G.R.length)
    return new Rational(0n);
  const Ln = G.L.map(numberOf);
  const Rn = G.R.map(numberOf);
  if (Ln.some((x) => x === null) || Rn.some((x) => x === null))
    return null;
  if (G.L.length > 1 || G.R.length > 1)
    return null;
  const l = Ln[0];
  const r = Rn[0];
  if (l && !r)
    return l.add(new Rational(1n));
  if (r && !l)
    return r.subtract(new Rational(1n));
  if (!l.lessThan(r))
    return null;
  const mid = l.add(r).divide(new Rational(2n));
  return numberGame(mid) === G ? mid : null;
}
function nimberOf(G) {
  if (G === ZERO_G)
    return 0;
  const n = G.L.length;
  if (G.R.length !== n)
    return null;
  return star2(n) === G ? n : null;
}
function nameOf(G) {
  const q = numberOf(G);
  if (q)
    return String(q);
  const n = nimberOf(G);
  if (n !== null)
    return n === 1 ? "*" : `*${n}`;
  if (G === up())
    return "↑";
  if (G === down())
    return "↓";
  if (G === add(up(), STAR))
    return "↑*";
  if (G === add(down(), STAR))
    return "↓*";
  if (G === add(up(), up()))
    return "⇑";
  if (G === add(down(), down()))
    return "⇓";
  return `{${G.L.map(nameOf).join(", ")} | ${G.R.map(nameOf).join(", ")}}`;
}
Object.defineProperties(Game, {
  zero: { get: () => ZERO_G },
  star: { get: () => STAR }
});
function partizanGame(position, leftMoves, rightMoves, { key = (p) => JSON.stringify(p) } = {}) {
  const memo = new Map;
  const go = (p) => {
    const k = key(p);
    if (memo.has(k)) {
      if (memo.get(k) === null)
        refuse2("loopy", "the game can return to a position");
      return memo.get(k);
    }
    memo.set(k, null);
    const g = canonical(leftMoves(p).map(go), rightMoves(p).map(go));
    memo.set(k, g);
    return g;
  };
  return go(position);
}
function backwardInduction(tree) {
  const plan = [];
  const solve = (node, path) => {
    if (node.payoff)
      return Object.fromEntries(Object.entries(node.payoff).map(([k, v]) => [k, exact(v, "payoff")]));
    if (node.chance) {
      const total = node.chance.reduce((s, b) => s.add(exact(b.p, "probability")), new Rational(0n));
      if (!total.equals(new Rational(1n)))
        refuse2("bad-argument", `chance probabilities at ${path.join(" → ") || "the root"} add to ${total}, not 1`);
      const acc = {};
      node.chance.forEach((b, i) => {
        const v = solve(b.node, [...path, b.label ?? `chance ${i + 1}`]);
        const p = exact(b.p, "probability");
        for (const [k, x] of Object.entries(v))
          acc[k] = (acc[k] ?? new Rational(0n)).add(x.multiply(p));
      });
      return acc;
    }
    if (!node.player || !node.moves)
      refuse2("bad-argument", "a node is { payoff }, { player, moves } or { chance }");
    const options = Object.entries(node.moves).map(([label, child]) => ({ label, value: solve(child, [...path, label]) }));
    const mine = (o) => o.value[node.player] ?? new Rational(0n);
    let best = options[0];
    for (const o of options)
      if (mine(o).greaterThan(mine(best)))
        best = o;
    const ties = options.filter((o) => o !== best && mine(o).equals(mine(best))).map((o) => o.label);
    plan.push(Object.freeze({ path, player: node.player, choice: best.label, ties }));
    return best.value;
  };
  const value = solve(tree, []);
  const play = [];
  let node = tree;
  let path = [];
  while (node && !node.payoff) {
    if (node.chance) {
      const b = node.chance[0];
      path = [...path, b.label ?? "chance 1"];
      play.push(path[path.length - 1]);
      node = b.node;
      continue;
    }
    const step = plan.find((s) => s.path.join("\x00") === path.join("\x00"));
    play.push(step.choice);
    path = [...path, step.choice];
    node = node.moves[step.choice];
  }
  return Object.freeze({ value, plan: plan.reverse(), path: play });
}

// ../shelf/discrete/src/cooperative.js
var ZERO6 = new Rational(0n);
var ONE5 = new Rational(1n);
var fact = (n) => {
  let f = 1n;
  for (let i = 2n;i <= BigInt(n); i++)
    f *= i;
  return f;
};
function cooperativeGame(players, values) {
  const P = players.map(String);
  const memo = new Map;
  const v = (coalition) => {
    const k = [...coalition].map(String).sort().join(",");
    if (memo.has(k))
      return memo.get(k);
    let x;
    if (typeof values === "function")
      x = values([...coalition].map(String).sort());
    else
      x = values[k] ?? (k === "" ? 0 : refuse2("bad-argument", `no value given for the coalition {${k}}`));
    const r = exact(x, "value");
    memo.set(k, r);
    return r;
  };
  return Object.freeze({ players: P, value: v });
}
var subsetsOf = (P) => {
  const out = [];
  for (let m = 0;m < 1 << P.length; m++)
    out.push(P.filter((_, i) => m >> i & 1));
  return out;
};
function shapley(game) {
  const { players: P, value: v } = game;
  const n = P.length;
  const nf = fact(n);
  const out = {};
  for (const i of P) {
    let s = ZERO6;
    for (const S of subsetsOf(P.filter((p) => p !== i))) {
      const w = new Rational(fact(S.length) * fact(n - S.length - 1), nf);
      s = s.add(w.multiply(v([...S, i]).subtract(v(S))));
    }
    out[i] = s;
  }
  return out;
}
function core(game) {
  const { players: P, value: v } = game;
  const coalitions = subsetsOf(P).filter((S) => S.length);
  const constraints = coalitions.map((S) => ({ coefficients: Object.fromEntries(S.map((p) => [p, 1])), relation: ">=", rhs: v(S), name: S.join(",") }));
  const r = linearProgram({ minimize: Object.fromEntries(P.map((p) => [p, 1])), constraints, names: P, free: P });
  if (r.status !== "optimal")
    throw new Error("internal: the core's program is always bounded");
  const vN = v(P);
  if (r.value.equals(vN))
    return Object.freeze({ empty: false, allocation: r.solution });
  const prices = r.prices;
  const balanced = coalitions.map((S) => ({ coalition: S, weight: prices[S.join(",")] })).filter((x) => x.weight.numerator !== 0n);
  const total = balanced.reduce((s, b) => s.add(b.weight.multiply(v(b.coalition))), ZERO6);
  return Object.freeze({ empty: true, balanced, reason: `these coalitions, with these weights, cover every player exactly once and are worth ${total} together, more than v(N) = ${vN}` });
}
function coreVertices(game) {
  const { players: P, value: v } = game;
  const n = P.length;
  if (n > 6)
    refuse2("too-hard", "coreVertices enumerates tight sets of constraints and is limited to 6 players");
  const first = core(game);
  if (first.empty)
    return Object.freeze({ kind: "empty", vertices: [], dimension: -1, balanced: first.balanced });
  const coalitions = subsetsOf(P).filter((S) => S.length && S.length < n);
  const row = (S) => P.map((p) => S.includes(p) ? ONE5 : ZERO6);
  const vN = v(P);
  const feasible = (x) => coalitions.every((S) => S.reduce((s, p) => s.add(x[P.indexOf(p)]), ZERO6).greaterThanOrEqual(v(S)));
  const seen = new Map;
  const choose = (start, picked) => {
    if (picked.length === n - 1) {
      const x = solveSquare([row(P), ...picked.map(row)], [vN, ...picked.map(v)]);
      if (x && feasible(x)) {
        const key = x.map(String).join(",");
        if (!seen.has(key))
          seen.set(key, x);
      }
      return;
    }
    for (let k = start;k < coalitions.length; k++)
      choose(k + 1, [...picked, coalitions[k]]);
  };
  if (n === 1)
    seen.set(String(vN), [vN]);
  else
    choose(0, []);
  const pts = [...seen.values()];
  const diffs = pts.slice(1).map((x) => x.map((c, i) => c.subtract(pts[0][i])));
  const dimension = rank(diffs);
  return Object.freeze({
    kind: pts.length === 1 ? "point" : "polytope",
    vertices: pts.map((x) => Object.fromEntries(P.map((p, i) => [p, x[i]]))),
    dimension
  });
}
function rank(rows) {
  const A = rows.map((r) => [...r]);
  let r = 0;
  const cols = A.length ? A[0].length : 0;
  for (let c = 0;c < cols && r < A.length; c++) {
    let p = r;
    while (p < A.length && A[p][c].numerator === 0n)
      p++;
    if (p === A.length)
      continue;
    [A[r], A[p]] = [A[p], A[r]];
    for (let i = 0;i < A.length; i++) {
      if (i === r || A[i][c].numerator === 0n)
        continue;
      const f = A[i][c].divide(A[r][c]);
      A[i] = A[i].map((x, k) => x.subtract(f.multiply(A[r][k])));
    }
    r++;
  }
  return r;
}
function inCore(game, allocation) {
  const { players: P, value: v } = game;
  const x = Object.fromEntries(P.map((p) => [p, exact(allocation[p] ?? 0, "share")]));
  const total = P.reduce((s, p) => s.add(x[p]), ZERO6);
  if (!total.equals(v(P)))
    return { inCore: false, blocking: null, reason: `the shares add to ${total}, not v(N) = ${v(P)}` };
  for (const S of subsetsOf(P)) {
    if (!S.length)
      continue;
    const xs = S.reduce((s, p) => s.add(x[p]), ZERO6);
    if (xs.lessThan(v(S)))
      return { inCore: false, blocking: S, reason: `{${S.join(", ")}} gets ${xs} but is worth ${v(S)} alone` };
  }
  return { inCore: true, blocking: null };
}
function weightedVoting({ quota, weights }) {
  const P = Object.keys(weights);
  const W = Object.fromEntries(P.map((p) => [p, exact(weights[p], "weight")]));
  const q = exact(quota, "quota");
  const wins = (S) => S.reduce((s, p) => s.add(W[p]), ZERO6).greaterThanOrEqual(q);
  const game = cooperativeGame(P, (S) => wins(S) ? 1 : 0);
  const ss = shapley(game);
  const swings = Object.fromEntries(P.map((p) => [p, 0n]));
  for (const S of subsetsOf(P))
    if (wins(S)) {
      for (const p of S)
        if (!wins(S.filter((x) => x !== p)))
          swings[p]++;
    }
  const totalSwings = Object.values(swings).reduce((a, b) => a + b, 0n);
  const banzhaf = Object.fromEntries(P.map((p) => [p, totalSwings ? new Rational(swings[p], totalSwings) : ZERO6]));
  return Object.freeze({ game, shapleyShubik: ss, banzhaf, swings, dummies: P.filter((p) => swings[p] === 0n) });
}
function readBallots(ballots) {
  const out = ballots.map((b) => Array.isArray(b) ? { ranking: b.map(String), count: 1n } : { ranking: b.ranking.map(String), count: BigInt(b.count ?? 1) });
  const candidates = [...new Set(out.flatMap((b) => b.ranking))];
  return { ballots: out, candidates };
}
var winnersOf = (score, better = (a, b) => a > b) => {
  let best = null;
  for (const v of score.values())
    if (best === null || better(v, best))
      best = v;
  return [...score].filter(([, v]) => !better(best, v) && !better(v, best)).map(([c]) => c);
};
function plurality(ballots) {
  const { ballots: B, candidates } = readBallots(ballots);
  const tally = new Map(candidates.map((c) => [c, 0n]));
  for (const b of B)
    if (b.ranking.length)
      tally.set(b.ranking[0], tally.get(b.ranking[0]) + b.count);
  return Object.freeze({ winners: winnersOf(tally), tally: Object.fromEntries(tally) });
}
function borda(ballots) {
  const { ballots: B, candidates } = readBallots(ballots);
  const n = BigInt(candidates.length);
  const tally = new Map(candidates.map((c) => [c, 0n]));
  for (const b of B)
    b.ranking.forEach((c, i) => tally.set(c, tally.get(c) + b.count * (n - 1n - BigInt(i))));
  return Object.freeze({ winners: winnersOf(tally), tally: Object.fromEntries(tally) });
}
function instantRunoff(ballots) {
  const { ballots: B, candidates } = readBallots(ballots);
  let alive = new Set(candidates);
  const rounds = [];
  for (;; ) {
    const tally = new Map([...alive].map((c) => [c, 0n]));
    let counting = 0n;
    for (const b of B) {
      const top = b.ranking.find((c) => alive.has(c));
      if (top !== undefined) {
        tally.set(top, tally.get(top) + b.count);
        counting += b.count;
      }
    }
    const top = winnersOf(tally);
    if (top.length === 1 && tally.get(top[0]) * 2n > counting) {
      rounds.push({ tally: Object.fromEntries(tally), eliminated: [] });
      return Object.freeze({ winners: top, rounds });
    }
    if (alive.size === top.length) {
      rounds.push({ tally: Object.fromEntries(tally), eliminated: [] });
      return Object.freeze({ winners: top, rounds, tie: true });
    }
    const last = winnersOf(tally, (a, b) => a < b);
    rounds.push({ tally: Object.fromEntries(tally), eliminated: last });
    alive = new Set([...alive].filter((c) => !last.includes(c)));
  }
}
function condorcet(ballots) {
  const { ballots: B, candidates } = readBallots(ballots);
  const pw = Object.fromEntries(candidates.map((a) => [a, Object.fromEntries(candidates.filter((b) => b !== a).map((b) => [b, 0n]))]));
  for (const b of B) {
    const pos = (c) => {
      const i = b.ranking.indexOf(c);
      return i < 0 ? Infinity : i;
    };
    for (const a of candidates)
      for (const c of candidates)
        if (a !== c && pos(a) < pos(c))
          pw[a][c] += b.count;
  }
  const beats = (a, c) => pw[a][c] > pw[c][a];
  const winner = candidates.find((a) => candidates.every((c) => c === a || beats(a, c))) ?? null;
  const copeland = Object.fromEntries(candidates.map((a) => [a, candidates.filter((c) => c !== a && beats(a, c)).length - candidates.filter((c) => c !== a && beats(c, a)).length]));
  let cycle = null;
  if (!winner) {
    const nextOf = (a) => candidates.filter((c) => c !== a && beats(a, c));
    const dfs = (path) => {
      for (const c of nextOf(path[path.length - 1])) {
        if (c === path[0] && path.length > 2)
          return [...path, c];
        if (!path.includes(c)) {
          const r = dfs([...path, c]);
          if (r)
            return r;
        }
      }
      return null;
    };
    for (const a of candidates)
      if (cycle = dfs([a]))
        break;
  }
  return Object.freeze({ pairwise: pw, winner, copeland, cycle });
}
function approval(ballots) {
  const tally = new Map;
  for (const b of ballots)
    for (const c of new Set(b.map(String)))
      tally.set(c, (tally.get(c) ?? 0n) + 1n);
  return Object.freeze({ winners: winnersOf(tally), tally: Object.fromEntries(tally) });
}
function apportion(populations, seats, { method = "hamilton" } = {}) {
  const S = Object.keys(populations);
  const pop = Object.fromEntries(S.map((s) => [s, exact(populations[s], "population")]));
  const total = S.reduce((a, s) => a.add(pop[s]), ZERO6);
  const h = BigInt(seats);
  const quotas = Object.fromEntries(S.map((s) => [s, pop[s].multiply(new Rational(h)).divide(total)]));
  const out = Object.fromEntries(S.map((s) => [s, 0n]));
  let tie = null;
  if (method === "hamilton") {
    let given = 0n;
    for (const s of S) {
      out[s] = quotas[s].floor().numerator ?? BigInt(quotas[s].floor());
      given += out[s];
    }
    const rem = S.map((s) => ({ s, r: quotas[s].subtract(new Rational(out[s])) })).sort((a, b) => b.r.compareTo(a.r));
    const left = Number(h - given);
    for (let i = 0;i < left; i++)
      out[rem[i].s] += 1n;
    if (left < rem.length && left > 0 && rem[left].r.equals(rem[left - 1].r))
      tie = rem.filter((x) => x.r.equals(rem[left - 1].r)).map((x) => x.s);
  } else {
    const prio = {
      jefferson: (p, s) => ({ num: p, den2: null, den: new Rational(s + 1n) }),
      webster: (p, s) => ({ num: p, den: new Rational(2n * s + 1n, 2n) }),
      adams: (p, s) => ({ num: p, den: s === 0n ? null : new Rational(s) }),
      "huntington-hill": (p, s) => ({ num: p, sq: s * (s + 1n) })
    }[method];
    if (!prio)
      refuse2("bad-argument", "method is hamilton, jefferson, webster, adams or huntington-hill");
    const cmp = (a, b) => {
      const A = prio(pop[a], out[a]);
      const B = prio(pop[b], out[b]);
      if (method === "huntington-hill") {
        if (A.sq === 0n || B.sq === 0n)
          return A.sq === 0n && B.sq === 0n ? pop[a].compareTo(pop[b]) : A.sq === 0n ? 1 : -1;
        return pop[a].multiply(pop[a]).multiply(new Rational(B.sq)).compareTo(pop[b].multiply(pop[b]).multiply(new Rational(A.sq)));
      }
      if (A.den === null || B.den === null)
        return A.den === null && B.den === null ? pop[a].compareTo(pop[b]) : A.den === null ? 1 : -1;
      return A.num.divide(A.den).compareTo(B.num.divide(B.den));
    };
    for (let k = 0n;k < h; k++) {
      const order = [...S].sort((a, b) => cmp(b, a));
      if (k === h - 1n && order.length > 1 && cmp(order[0], order[1]) === 0)
        tie = order.filter((s) => cmp(s, order[0]) === 0);
      out[order[0]] += 1n;
    }
  }
  return Object.freeze({ seats: out, quotas, method, tie });
}
function adjustedWinner(a, b) {
  const items = Object.keys(a);
  const va = Object.fromEntries(items.map((i) => [i, exact(a[i], "points")]));
  const vb = Object.fromEntries(items.map((i) => [i, exact(b[i] ?? 0, "points")]));
  const one = new Rational(1n);
  const shareA = Object.fromEntries(items.map((i) => [i, va[i].greaterThanOrEqual(vb[i]) ? one : ZERO6]));
  const pts = (who) => items.reduce((s, i) => s.add(who === "A" ? va[i].multiply(shareA[i]) : vb[i].multiply(one.subtract(shareA[i]))), ZERO6);
  let PA = pts("A");
  let PB = pts("B");
  if (!PA.equals(PB)) {
    const richA = PA.greaterThan(PB);
    const mine = items.filter((i) => richA ? shareA[i].equals(one) : shareA[i].equals(ZERO6));
    const ratio = (i) => richA ? vb[i].numerator === 0n ? null : va[i].divide(vb[i]) : va[i].numerator === 0n ? null : vb[i].divide(va[i]);
    mine.sort((x, y) => {
      const rx = ratio(x);
      const ry = ratio(y);
      return rx === null ? 1 : ry === null ? -1 : rx.compareTo(ry);
    });
    for (const i of mine) {
      if (ratio(i) === null)
        break;
      const vr = richA ? va[i] : vb[i];
      const vp = richA ? vb[i] : va[i];
      const gap = richA ? PA.subtract(PB) : PB.subtract(PA);
      const t = gap.divide(vr.add(vp));
      if (t.greaterThanOrEqual(one)) {
        shareA[i] = richA ? ZERO6 : one;
        PA = pts("A");
        PB = pts("B");
        if (PA.equals(PB))
          break;
        if (richA !== PA.greaterThan(PB))
          break;
        continue;
      }
      shareA[i] = richA ? one.subtract(t) : t;
      PA = pts("A");
      PB = pts("B");
      break;
    }
  }
  return Object.freeze({
    A: Object.fromEntries(items.filter((i) => shareA[i].numerator !== 0n).map((i) => [i, shareA[i]])),
    B: Object.fromEntries(items.filter((i) => !shareA[i].equals(one)).map((i) => [i, one.subtract(shareA[i])])),
    points: { A: PA, B: PB }
  });
}

// ../shelf/discrete/src/orders.js
var k2 = (a, b) => `${a}\x00${b}`;

class Relation {
  constructor(elements, pairs) {
    this.elements = [...elements];
    const idx = new Map(this.elements.map((e, i) => [String(e), i]));
    if (idx.size !== this.elements.length)
      refuse2("bad-argument", "an element is listed twice");
    this.index = idx;
    this.pairs = new Set;
    const list = typeof pairs === "function" ? this.elements.flatMap((a) => this.elements.filter((b) => pairs(a, b)).map((b) => [a, b])) : pairs;
    for (const [a, b] of list) {
      if (!idx.has(String(a)) || !idx.has(String(b)))
        refuse2("bad-argument", `(${a}, ${b}) uses something outside the set`);
      this.pairs.add(k2(a, b));
    }
  }
  has(a, b) {
    return this.pairs.has(k2(a, b));
  }
  list() {
    const E = this.elements;
    return E.flatMap((a) => E.filter((b) => this.has(a, b)).map((b) => [a, b]));
  }
  get size() {
    return this.pairs.size;
  }
  properties() {
    const E = this.elements;
    const no = (witness) => ({ holds: false, witness });
    const yes = { holds: true };
    const find = (f) => {
      for (const a of E)
        for (const b of E) {
          const w = f(a, b);
          if (w)
            return w;
        }
      return null;
    };
    const refl = E.find((a) => !this.has(a, a));
    const irr = E.find((a) => this.has(a, a));
    const sym = find((a, b) => this.has(a, b) && !this.has(b, a) && [a, b]);
    const anti = find((a, b) => String(a) !== String(b) && this.has(a, b) && this.has(b, a) && [a, b]);
    const asym = find((a, b) => this.has(a, b) && this.has(b, a) && [a, b]);
    let trans = null;
    outer:
      for (const a of E)
        for (const b of E)
          if (this.has(a, b)) {
            for (const c of E)
              if (this.has(b, c) && !this.has(a, c)) {
                trans = [a, b, c];
                break outer;
              }
          }
    const total = find((a, b) => !this.has(a, b) && !this.has(b, a) && String(a) !== String(b) && [a, b]);
    return {
      reflexive: refl === undefined ? yes : no(refl),
      irreflexive: irr === undefined ? yes : no(irr),
      symmetric: sym ? no(sym) : yes,
      antisymmetric: anti ? no(anti) : yes,
      asymmetric: asym ? no(asym) : yes,
      transitive: trans ? no(trans) : yes,
      total: total ? no(total) : yes
    };
  }
  get isEquivalence() {
    const p = this.properties();
    return p.reflexive.holds && p.symmetric.holds && p.transitive.holds;
  }
  get isPartialOrder() {
    const p = this.properties();
    return p.reflexive.holds && p.antisymmetric.holds && p.transitive.holds;
  }
  inverse() {
    return new Relation(this.elements, this.list().map(([a, b]) => [b, a]));
  }
  compose(S) {
    const E = this.elements;
    return new Relation(E, (a, c) => E.some((b) => S.has(a, b) && this.has(b, c)));
  }
  union(S) {
    return new Relation(this.elements, [...this.list(), ...S.list()]);
  }
  reflexiveClosure() {
    return new Relation(this.elements, [...this.list(), ...this.elements.map((a) => [a, a])]);
  }
  symmetricClosure() {
    return this.union(this.inverse());
  }
  transitiveClosure() {
    const E = this.elements;
    const n = E.length;
    const M = E.map((a) => E.map((b) => this.has(a, b)));
    for (let k = 0;k < n; k++)
      for (let i = 0;i < n; i++)
        if (M[i][k]) {
          for (let j = 0;j < n; j++)
            if (M[k][j])
              M[i][j] = true;
        }
    return new Relation(E, (a, b) => M[this.index.get(String(a))][this.index.get(String(b))]);
  }
  equivalenceClosure() {
    return this.reflexiveClosure().symmetricClosure().transitiveClosure();
  }
  classes() {
    if (!this.isEquivalence)
      refuse2("not-equivalence", "classes are for equivalence relations");
    const out = [];
    const seen = new Set;
    for (const a of this.elements) {
      if (seen.has(String(a)))
        continue;
      const cls = this.elements.filter((b) => this.has(a, b));
      cls.forEach((b) => seen.add(String(b)));
      out.push(cls);
    }
    return out;
  }
  toString() {
    return `{${this.list().map(([a, b]) => `(${a}, ${b})`).join(", ")}}`;
  }
}
var relation = (elements, pairs) => new Relation(elements, pairs);
function fromPartition(blocks) {
  const E = blocks.flat();
  const where = new Map(blocks.flatMap((b, i) => b.map((x) => [String(x), i])));
  return new Relation(E, (a, b) => where.get(String(a)) === where.get(String(b)));
}

class Poset {
  constructor(elements, leq) {
    let R = new Relation(elements, leq);
    if (typeof leq !== "function")
      R = R.reflexiveClosure().transitiveClosure();
    const p = R.properties();
    if (!p.reflexive.holds)
      refuse2("not-order", `${p.reflexive.witness} ≤ ${p.reflexive.witness} fails`);
    if (!p.antisymmetric.holds)
      refuse2("not-order", `${p.antisymmetric.witness[0]} ≤ ${p.antisymmetric.witness[1]} and back, but they differ`);
    if (!p.transitive.holds)
      refuse2("not-order", `${p.transitive.witness.join(" ≤ ")} but not ${p.transitive.witness[0]} ≤ ${p.transitive.witness[2]}`);
    this.relation = R;
    this.elements = R.elements;
  }
  leq(a, b) {
    return this.relation.has(a, b);
  }
  lt(a, b) {
    return String(a) !== String(b) && this.leq(a, b);
  }
  comparable(a, b) {
    return this.leq(a, b) || this.leq(b, a);
  }
  hasse() {
    const E = this.elements;
    return E.flatMap((a) => E.filter((b) => this.lt(a, b) && !E.some((c) => this.lt(a, c) && this.lt(c, b))).map((b) => [a, b]));
  }
  minimal() {
    return this.elements.filter((a) => !this.elements.some((b) => this.lt(b, a)));
  }
  maximal() {
    return this.elements.filter((a) => !this.elements.some((b) => this.lt(a, b)));
  }
  least() {
    return this.elements.find((a) => this.elements.every((b) => this.leq(a, b))) ?? null;
  }
  greatest() {
    return this.elements.find((a) => this.elements.every((b) => this.leq(b, a))) ?? null;
  }
  levels() {
    const E = this.elements;
    const h = new Map;
    const height = (a) => {
      if (h.has(String(a)))
        return h.get(String(a));
      const below = E.filter((b) => this.lt(b, a));
      const v = below.length ? 1 + Math.max(...below.map(height)) : 0;
      h.set(String(a), v);
      return v;
    };
    const out = [];
    for (const a of E)
      (out[height(a)] ??= []).push(a);
    return out;
  }
  longestChain() {
    const lv = this.levels();
    let top = lv[lv.length - 1][0];
    const chain = [top];
    for (let k = lv.length - 2;k >= 0; k--) {
      top = lv[k].find((b) => this.lt(b, top));
      chain.unshift(top);
    }
    return chain;
  }
  width() {
    const E = this.elements;
    if (!E.length)
      return { width: 0, antichain: [], chains: [] };
    const L = E.map((_, i) => `L${i}`);
    const pairs = [];
    E.forEach((a, i) => E.forEach((b, j) => this.lt(a, b) && pairs.push([L[i], `R${j}`])));
    const g = graph({ vertices: [...L, ...E.map((_, j) => `R${j}`)], edges: pairs });
    const m = bipartiteMatching(g, { left: L });
    const next = new Map(m.edges.map(([l, r]) => [+l.slice(1), +r.slice(1)]));
    const hasPrev = new Set(next.values());
    const chains = [];
    E.forEach((_, i) => {
      if (hasPrev.has(i))
        return;
      const c = [];
      for (let k = i;k !== undefined; k = next.get(k))
        c.push(E[k]);
      chains.push(c);
    });
    const cover = new Set(m.cover);
    const antichain = E.filter((_, i) => !cover.has(`L${i}`) && !cover.has(`R${i}`));
    if (antichain.length !== chains.length)
      throw new Error("internal: Dilworth's antichain and chain cover differ in size");
    for (const a of antichain)
      for (const b of antichain)
        if (String(a) !== String(b) && this.comparable(a, b))
          throw new Error("internal: the antichain has comparable elements");
    return { width: chains.length, antichain, chains };
  }
  linearExtensions({ limit = 1e5 } = {}) {
    const E = this.elements;
    const out = [];
    const go = (placed, rest) => {
      if (out.length >= limit)
        return;
      if (!rest.length) {
        out.push(placed);
        return;
      }
      for (const a of rest)
        if (!rest.some((b) => this.lt(b, a)))
          go([...placed, a], rest.filter((x) => x !== a));
    };
    go([], E);
    return out;
  }
  countLinearExtensions() {
    const E = this.elements;
    const n = E.length;
    if (n > 30)
      refuse2("too-large", "counting linear extensions here is for at most 30 elements");
    const below = E.map((a) => E.reduce((m, b, j) => this.lt(b, a) ? m | 1 << j : m, 0));
    const memo = new Map([[0, 1n]]);
    const f = (mask) => {
      if (memo.has(mask))
        return memo.get(mask);
      let s = 0n;
      for (let i = 0;i < n; i++)
        if (mask & 1 << i) {
          const rest = mask & ~(1 << i);
          if (E.every((_, j) => !(rest & 1 << j) || !(below[j] & 1 << i)))
            s += f(rest);
        }
      memo.set(mask, s);
      return s;
    };
    return n === 0 ? 1n : f(2 ** n - 1);
  }
  mobius(a, b) {
    if (!this.leq(a, b))
      return 0n;
    const memo = new Map;
    const mu = (c) => {
      if (memo.has(String(c)))
        return memo.get(String(c));
      let v;
      if (String(c) === String(a))
        v = 1n;
      else
        v = -this.elements.filter((x) => this.leq(a, x) && this.lt(x, c)).reduce((s, x) => s + mu(x), 0n);
      memo.set(String(c), v);
      return v;
    };
    return mu(b);
  }
  meet(a, b) {
    const lower = this.elements.filter((x) => this.leq(x, a) && this.leq(x, b));
    return lower.find((x) => lower.every((y) => this.leq(y, x))) ?? null;
  }
  join(a, b) {
    const upper = this.elements.filter((x) => this.leq(a, x) && this.leq(b, x));
    return upper.find((x) => upper.every((y) => this.leq(x, y))) ?? null;
  }
  isLattice() {
    for (const a of this.elements)
      for (const b of this.elements) {
        if (this.meet(a, b) === null)
          return { lattice: false, pair: [a, b], missing: "meet" };
        if (this.join(a, b) === null)
          return { lattice: false, pair: [a, b], missing: "join" };
      }
    return { lattice: true };
  }
  isDistributive() {
    if (!this.isLattice().lattice)
      return { distributive: false, reason: "not a lattice" };
    const E = this.elements;
    for (const a of E)
      for (const b of E)
        for (const c of E) {
          const l = this.meet(a, this.join(b, c));
          const r = this.join(this.meet(a, b), this.meet(a, c));
          if (String(l) !== String(r))
            return { distributive: false, witness: [a, b, c] };
        }
    return { distributive: true };
  }
}
var poset = (elements, leq) => new Poset(elements, leq);
function divisorLattice(n) {
  const N = Number(n);
  const ds = [];
  for (let d = 1;d <= N; d++)
    if (N % d === 0)
      ds.push(d);
  return new Poset(ds, (a, b) => b % a === 0);
}
function booleanLattice(n) {
  const sets = [];
  for (let m = 0;m < 1 << n; m++)
    sets.push(m);
  const name = (m) => [...Array(n).keys()].filter((i) => m >> i & 1).map((i) => i + 1).join("") || "∅";
  const names = sets.map(name);
  return new Poset(names, (a, b) => {
    const ma = sets[names.indexOf(a)];
    const mb = sets[names.indexOf(b)];
    return (ma & mb) === ma;
  });
}
function partitionLattice(n) {
  const parts = [];
  const gen = (i, blocks) => {
    if (i > n) {
      parts.push(blocks.map((b) => b.slice()));
      return;
    }
    for (const b of blocks) {
      b.push(i);
      gen(i + 1, blocks);
      b.pop();
    }
    blocks.push([i]);
    gen(i + 1, blocks);
    blocks.pop();
  };
  gen(1, []);
  const name = (p) => p.map((b) => b.join("")).join("|");
  const names = parts.map(name);
  const refines = (p, q) => p.every((b) => q.some((c) => b.every((x) => c.includes(x))));
  return new Poset(names, (a, b) => refines(parts[names.indexOf(a)], parts[names.indexOf(b)]));
}
function cycleIndex(group) {
  const G = group instanceof PermGroup2 ? group : new PermGroup2(group.generators ?? group, group.degree);
  const counts = new Map;
  for (const g of G.elements) {
    const ct = cycleType2(g);
    const e = new Array(G.degree).fill(0);
    for (const len of ct)
      e[len - 1]++;
    while (e.length && e[e.length - 1] === 0)
      e.pop();
    const k = e.join(",");
    counts.set(k, (counts.get(k) ?? 0n) + 1n);
  }
  const ord = BigInt(G.order);
  const terms = [...counts].map(([k, c]) => ({ coefficient: new Rational(c, ord), exponents: k.split(",").map(Number) }));
  terms.sort((a, b) => b.exponents.length - a.exponents.length || b.exponents.join().localeCompare(a.exponents.join()));
  return Object.freeze({
    terms,
    order: ord,
    degree: G.degree,
    toString: () => terms.map(({ coefficient, exponents }) => {
      const mono = exponents.map((e, i) => e === 0 ? "" : e === 1 ? `s${i + 1}` : `s${i + 1}^${e}`).filter(Boolean).join(" ");
      return `${coefficient.equals(new Rational(1n)) ? "" : `(${coefficient}) `}${mono}`;
    }).join(" + ")
  });
}
function countColourings(group, k) {
  const Z = cycleIndex(group);
  const K = BigInt(k);
  const total = Z.terms.reduce((s, { coefficient, exponents }) => s.add(coefficient.multiply(new Rational(K ** BigInt(exponents.reduce((a, b) => a + b, 0))))), new Rational(0n));
  if (total.denominator !== 1n)
    throw new Error("internal: Burnside's count is not whole");
  return total.numerator;
}
function patternInventory(group, colours = ["r", "b"]) {
  const Z = cycleIndex(group);
  const m = colours.length;
  const mul = (A, B) => {
    const out = new Map;
    for (const [ka, va] of A)
      for (const [kb, vb] of B) {
        const ea = ka.split(",").map(Number);
        const eb = kb.split(",").map(Number);
        const k = ea.map((x, i) => x + eb[i]).join(",");
        out.set(k, (out.get(k) ?? new Rational(0n)).add(va.multiply(vb)));
      }
    return out;
  };
  const powerSum = (i) => new Map(colours.map((_, c) => [Array.from({ length: m }, (_, j) => j === c ? i : 0).join(","), new Rational(1n)]));
  let total = new Map;
  for (const { coefficient, exponents } of Z.terms) {
    let term = new Map([[new Array(m).fill(0).join(","), coefficient]]);
    exponents.forEach((e, i) => {
      for (let t = 0;t < e; t++)
        term = mul(term, powerSum(i + 1));
    });
    for (const [k, v] of term)
      total.set(k, (total.get(k) ?? new Rational(0n)).add(v));
  }
  const rows = [...total].filter(([, v]) => v.numerator !== 0n).map(([k, v]) => {
    if (v.denominator !== 1n)
      throw new Error("internal: an inventory count is not whole");
    return { counts: k.split(",").map(Number), orbits: v.numerator };
  }).sort((a, b) => b.counts.join().localeCompare(a.counts.join(), undefined, { numeric: true }));
  return Object.freeze({
    rows,
    toString: () => rows.map(({ counts, orbits }) => `${orbits === 1n ? "" : orbits}${counts.map((e, i) => e === 0 ? "" : e === 1 ? colours[i] : `${colours[i]}^${e}`).join("")}`).join(" + ")
  });
}
var symmetry = Object.freeze({
  cyclic: (n) => new PermGroup2([Array.from({ length: n }, (_, i) => (i + 1) % n)], n),
  dihedral: (n) => n <= 2 ? new PermGroup2([Array.from({ length: n }, (_, i) => (n - i) % n)].concat(n === 2 ? [[1, 0]] : []), n) : new PermGroup2([Array.from({ length: n }, (_, i) => (i + 1) % n), Array.from({ length: n }, (_, i) => (n - i) % n)], n),
  symmetric: (n) => PermGroup2.symmetric(n),
  cubeFaces: () => new PermGroup2([[0, 2, 3, 4, 1, 5], [1, 5, 2, 0, 4, 3]], 6)
});

// ../shelf/discrete/src/codes.js
function field(p) {
  const P = Number(p);
  if (!Number.isInteger(P) || P < 2 || P > 2 ** 26)
    refuse2("bad-argument", "the field size is a prime below 2^26");
  for (let d = 2;d * d <= P; d++)
    if (P % d === 0)
      refuse2("bad-argument", `${P} is not prime (${d} divides it); codes here are over prime fields`);
  const mod = (a) => (a % P + P) % P;
  const inv = (a) => {
    let [r0, r1, s0, s1] = [mod(a), P, 1, 0];
    if (r0 === 0)
      refuse2("not-invertible", "0 has no inverse");
    while (r1) {
      const q = Math.floor(r0 / r1);
      [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
    }
    return mod(s0);
  };
  return { p: P, mod, add: (a, b) => mod(a + b), sub: (a, b) => mod(a - b), mul: (a, b) => mod(a * b), inv, div: (a, b) => mod(a * inv(b)), pow: (a, e) => {
    let r = 1;
    let b = mod(a);
    let k = e;
    while (k > 0) {
      if (k & 1)
        r = mod(r * b);
      b = mod(b * b);
      k >>= 1;
    }
    return r;
  } };
}
function rref(F, M) {
  const rows = M.length;
  const cols = M[0]?.length ?? 0;
  const piv = [];
  let r = 0;
  for (let c = 0;c < cols && r < rows; c++) {
    const i = M.findIndex((row, k) => k >= r && row[c] !== 0);
    if (i < 0)
      continue;
    [M[r], M[i]] = [M[i], M[r]];
    const iv = F.inv(M[r][c]);
    M[r] = M[r].map((x) => F.mul(x, iv));
    for (let k = 0;k < rows; k++)
      if (k !== r && M[k][c] !== 0) {
        const f = M[k][c];
        M[k] = M[k].map((x, j) => F.sub(x, F.mul(f, M[r][j])));
      }
    piv.push(c);
    r++;
  }
  M.length = r;
  return piv;
}
function solveMod(F, A, b) {
  const M = A.map((row, i) => [...row, b[i]]);
  const n = A[0].length;
  const piv = rref(F, M);
  if (piv.includes(n))
    return null;
  const x = new Array(n).fill(0);
  piv.forEach((c, i) => x[c] = M[i][n]);
  return x;
}
var weight = (w) => w.reduce((s, x) => s + (x !== 0 ? 1 : 0), 0);

class LinearCode {
  constructor(generator, { p = 2 } = {}) {
    const F = field(p);
    this.F = F;
    this.p = F.p;
    const G = generator.map((r) => r.map((x) => F.mod(Number(x))));
    this.n = G[0]?.length ?? 0;
    const M = G.map((r) => r.slice());
    const piv = rref(F, M);
    this.k = M.length;
    this.generator = M;
    this.pivots = piv;
    const free = [...Array(this.n).keys()].filter((j) => !piv.includes(j));
    this.parityCheck = free.map((j) => {
      const h = new Array(this.n).fill(0);
      h[j] = 1;
      piv.forEach((c, i) => h[c] = F.sub(0, M[i][j]));
      return h;
    });
  }
  get redundancy() {
    return this.n - this.k;
  }
  encode(message) {
    if (message.length !== this.k)
      refuse2("bad-argument", `a message has ${this.k} symbols`);
    const F = this.F;
    return Array.from({ length: this.n }, (_, j) => message.reduce((s, m, i) => F.add(s, F.mul(F.mod(m), this.generator[i][j])), 0));
  }
  messageOf(codeword) {
    return this.pivots.map((c) => codeword[c]);
  }
  syndrome(word) {
    const F = this.F;
    return this.parityCheck.map((h) => h.reduce((s, x, j) => F.add(s, F.mul(x, F.mod(word[j]))), 0));
  }
  isCodeword(word) {
    return this.syndrome(word).every((x) => x === 0);
  }
  codewords({ limit = 1 << 20 } = {}) {
    const total = this.p ** this.k;
    if (total > limit)
      refuse2("too-large", `${total} codewords is more than the limit of ${limit}`);
    const out = [];
    const m = new Array(this.k).fill(0);
    for (let t = 0;t < total; t++) {
      out.push(this.encode(m));
      for (let i = this.k - 1;i >= 0; i--) {
        m[i]++;
        if (m[i] < this.p)
          break;
        m[i] = 0;
      }
    }
    return out;
  }
  weightDistribution() {
    const A = new Array(this.n + 1).fill(0);
    for (const c of this.codewords())
      A[weight(c)]++;
    return A;
  }
  minimumDistance() {
    let best = null;
    for (const c of this.codewords()) {
      const w = weight(c);
      if (w > 0 && (!best || w < best.distance))
        best = { distance: w, codeword: c };
    }
    return best ?? { distance: Infinity, codeword: null };
  }
  dual() {
    return new LinearCode(this.parityCheck.length ? this.parityCheck : [new Array(this.n).fill(0)], { p: this.p });
  }
  cosetLeaders({ limit = 1 << 20 } = {}) {
    if (this._leaders)
      return this._leaders;
    const want = this.p ** this.redundancy;
    if (want > limit)
      refuse2("too-large", `${want} syndromes is more than the limit`);
    const table = new Map;
    const e = new Array(this.n).fill(0);
    table.set(this.syndrome(e).join(","), e.slice());
    for (let w = 1;w <= this.n && table.size < want; w++) {
      const choose = (start, left, pos) => {
        if (table.size >= want)
          return;
        if (left === 0) {
          const vals = (i) => {
            if (i === pos.length) {
              const err = new Array(this.n).fill(0);
              pos.forEach((p2, j) => err[p2] = cur[j]);
              const s = this.syndrome(err).join(",");
              if (!table.has(s))
                table.set(s, err);
              return;
            }
            for (let v = 1;v < this.p; v++) {
              cur[i] = v;
              vals(i + 1);
            }
          };
          const cur = new Array(pos.length).fill(1);
          vals(0);
          return;
        }
        for (let i = start;i <= this.n - left; i++)
          choose(i + 1, left - 1, [...pos, i]);
      };
      choose(0, w, []);
    }
    this._leaders = table;
    return table;
  }
  decode(received) {
    const F = this.F;
    const r = received.map((x) => F.mod(Number(x)));
    const s = this.syndrome(r);
    const err = this.cosetLeaders().get(s.join(","));
    const codeword = r.map((x, i) => F.sub(x, err[i]));
    const steps = [
      `received ${r.join("")}`,
      `syndrome H·rᵀ = ${s.join("")}${s.every((x) => x === 0) ? ": a codeword, nothing to correct" : ""}`,
      `the lightest error with that syndrome is ${err.join("")} (weight ${weight(err)})`,
      `corrected codeword ${codeword.join("")}, message ${this.messageOf(codeword).join("")}`
    ];
    return Object.freeze({ codeword, error: err, syndrome: s, message: this.messageOf(codeword), steps });
  }
  toString() {
    return `[${this.n}, ${this.k}] code over Z_${this.p}`;
  }
}
var linearCode = (generator, options) => new LinearCode(generator, options);
function hammingCode(r, { p = 2 } = {}) {
  const P = Number(p);
  const cols = [];
  const total = P ** r;
  for (let x = 1;x < total; x++) {
    const v = [];
    let t = x;
    for (let i = 0;i < r; i++) {
      v.unshift(t % P);
      t = Math.floor(t / P);
    }
    if (v.find((y) => y !== 0) === 1)
      cols.push(v);
  }
  const H = Array.from({ length: r }, (_, i) => cols.map((c) => c[i]));
  const C = new LinearCode(H, { p: P }).dual();
  C.name = `Hamming(${r}) over Z_${P}`;
  return C;
}
var repetitionCode = (n, { p = 2 } = {}) => new LinearCode([new Array(n).fill(1)], { p });
var parityCode = (n, { p = 2 } = {}) => new LinearCode(Array.from({ length: n - 1 }, (_, i) => Array.from({ length: n }, (_, j) => j === i ? 1 : j === n - 1 ? p - 1 : 0)), { p });
var binom2 = (n, k) => {
  let r = 1n;
  for (let i = 0n;i < BigInt(k); i++)
    r = r * (BigInt(n) - i) / (i + 1n);
  return r;
};
var ballSize = (n, t, q = 2) => {
  let s = 0n;
  for (let i = 0;i <= t; i++)
    s += binom2(n, i) * BigInt(q - 1) ** BigInt(i);
  return s;
};
function codeBounds(n, d, q = 2) {
  const Q = BigInt(q) ** BigInt(n);
  const t = Math.floor((d - 1) / 2);
  const vh = ballSize(n, t, q);
  const vg = ballSize(n, d - 1, q);
  return Object.freeze({ hamming: Q / vh, singleton: BigInt(q) ** BigInt(n - d + 1), gilbertVarshamov: (Q + vg - 1n) / vg });
}
function isPerfect(code) {
  const d = code.minimumDistance().distance;
  const t = Math.floor((d - 1) / 2);
  return BigInt(code.p) ** BigInt(code.k) * ballSize(code.n, t, code.p) === BigInt(code.p) ** BigInt(code.n);
}
function reedSolomon({ p, n, k, points }) {
  const F = field(p);
  const alpha = (points ?? Array.from({ length: n }, (_, i) => i + 1)).map(F.mod);
  if (alpha.length !== n || new Set(alpha).size !== n)
    refuse2("bad-argument", `${n} distinct points are needed in Z_${F.p}`);
  if (k < 1 || k > n)
    refuse2("bad-argument", "1 ≤ k ≤ n");
  const evalAt = (f, x) => f.reduceRight((acc, c) => F.add(F.mul(acc, x), c), 0);
  const t = Math.floor((n - k) / 2);
  return Object.freeze({
    p: F.p,
    n,
    k,
    points: alpha,
    distance: n - k + 1,
    corrects: t,
    encode: (message) => {
      if (message.length !== k)
        refuse2("bad-argument", `a message has ${k} symbols`);
      return alpha.map((a) => evalAt(message.map(F.mod), a));
    },
    decode: (received) => {
      const y = received.map(F.mod);
      const e = t;
      const steps = [`received ${y.join(" ")}; at most e = ${e} errors can be corrected`];
      const A = [];
      const b = [];
      for (let i = 0;i < n; i++) {
        const row = [];
        for (let j = 0;j < e + k; j++)
          row.push(F.pow(alpha[i], j));
        for (let j = 0;j < e; j++)
          row.push(F.sub(0, F.mul(y[i], F.pow(alpha[i], j))));
        A.push(row);
        b.push(F.mul(y[i], F.pow(alpha[i], e)));
      }
      steps.push(`solve ${n} equations Q(αᵢ) = yᵢ·E(αᵢ) for ${e + k} coefficients of Q and ${e} of E`);
      const sol = solveMod(F, A, b);
      if (!sol)
        return Object.freeze({ failed: true, steps: [...steps, "no solution: too many errors"] });
      const Q = sol.slice(0, e + k);
      const E = [...sol.slice(e + k), 1];
      steps.push(`E(x) = ${fmt(E)}, Q(x) = ${fmt(Q)}`);
      const q = Q.slice();
      const f = new Array(Math.max(q.length - E.length + 1, 0)).fill(0);
      for (let d = q.length - 1;d >= E.length - 1; d--) {
        const c = q[d];
        const s = d - (E.length - 1);
        f[s] = c;
        for (let j = 0;j < E.length; j++)
          q[s + j] = F.sub(q[s + j], F.mul(c, E[j]));
      }
      if (q.some((x) => x !== 0))
        return Object.freeze({ failed: true, steps: [...steps, "E does not divide Q: too many errors"] });
      const message = Array.from({ length: k }, (_, i) => f[i] ?? 0);
      const codeword = alpha.map((a) => evalAt(message, a));
      const errors = alpha.map((a, i) => evalAt(E, a) === 0 ? i : -1).filter((i) => i >= 0 && codeword[i] !== y[i]);
      steps.push(`f = Q/E = ${fmt(message)}; E vanishes at ${alpha.filter((a) => evalAt(E, a) === 0).join(", ") || "no point"}`);
      steps.push(`errors at positions ${errors.join(", ") || "none"}; codeword ${codeword.join(" ")}`);
      return Object.freeze({ message, codeword, errors, steps });
    }
  });
}
var fmt = (c) => {
  const parts = [];
  for (let i = c.length - 1;i >= 0; i--)
    if (c[i] !== 0)
      parts.push(i === 0 ? `${c[i]}` : `${c[i] === 1 ? "" : c[i]}x${i > 1 ? `^${i}` : ""}`);
  return parts.join(" + ") || "0";
};
function isLatinSquare(L) {
  const n = L.length;
  const symbols = new Set(L[0]);
  if (symbols.size !== n)
    return { latin: false, problem: "the first row repeats a symbol" };
  for (let i = 0;i < n; i++) {
    if (L[i].length !== n || new Set(L[i]).size !== n || L[i].some((x) => !symbols.has(x)))
      return { latin: false, problem: `row ${i + 1}` };
    const col = L.map((r) => r[i]);
    if (new Set(col).size !== n || col.some((x) => !symbols.has(x)))
      return { latin: false, problem: `column ${i + 1}` };
  }
  return { latin: true, problem: null };
}
function areOrthogonal(A, B) {
  const n = A.length;
  const seen = new Map;
  for (let i = 0;i < n; i++)
    for (let j = 0;j < n; j++) {
      const k = `${A[i][j]}|${B[i][j]}`;
      if (seen.has(k))
        return { orthogonal: false, repeated: [seen.get(k), [i, j]] };
      seen.set(k, [i, j]);
    }
  return { orthogonal: true, repeated: null };
}
var cyclicLatinSquare = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i + j) % n));
function orthogonalLatinSquares(p) {
  const F = field(p);
  return Array.from({ length: F.p - 1 }, (_, k) => Array.from({ length: F.p }, (_, i) => Array.from({ length: F.p }, (_, j) => F.add(F.mul(k + 1, i), j))));
}
function blockDesign(blocks, points) {
  const P = points ?? [...new Set(blocks.flat())].sort((a, b) => a < b ? -1 : 1);
  const v = P.length;
  const b = blocks.length;
  const sizes = new Set(blocks.map((B) => new Set(B).size));
  const k = sizes.size === 1 ? [...sizes][0] : null;
  const rep = new Map(P.map((x) => [String(x), 0]));
  for (const B of blocks)
    for (const x of new Set(B))
      rep.set(String(x), rep.get(String(x)) + 1);
  const reps = new Set(rep.values());
  const r = reps.size === 1 ? [...reps][0] : null;
  const pairCount = new Map;
  for (const B of blocks) {
    const s = [...new Set(B)].map(String);
    for (let i = 0;i < s.length; i++)
      for (let j = i + 1;j < s.length; j++) {
        const key = [s[i], s[j]].sort().join("|");
        pairCount.set(key, (pairCount.get(key) ?? 0) + 1);
      }
  }
  let lambda = null;
  const counts = new Set;
  for (let i = 0;i < v; i++)
    for (let j = i + 1;j < v; j++)
      counts.add(pairCount.get([String(P[i]), String(P[j])].sort().join("|")) ?? 0);
  if (counts.size === 1)
    lambda = [...counts][0];
  const balanced = k !== null && r !== null && lambda !== null && lambda > 0;
  const checks = balanced ? { bk_vr: b * k === v * r, r_k1_lambda_v1: r * (k - 1) === lambda * (v - 1), fisher: k < v ? b >= v : true } : null;
  return Object.freeze({ v, b, k, r, lambda, balanced, checks, symmetric: balanced && b === v });
}
function fromDifferenceSet(D, v) {
  const diffs = new Map;
  for (const a of D)
    for (const c of D)
      if (a !== c) {
        const d = ((a - c) % v + v) % v;
        diffs.set(d, (diffs.get(d) ?? 0) + 1);
      }
  const vals = new Set([...Array(v - 1).keys()].map((i) => diffs.get(i + 1) ?? 0));
  if (vals.size !== 1)
    refuse2("bad-argument", `{${D.join(", ")}} is not a difference set mod ${v}: the differences do not occur equally often`);
  return Array.from({ length: v }, (_, i) => D.map((x) => (x + i) % v).sort((a, b) => a - b));
}
function projectivePlane(p) {
  const F = field(p);
  const P = F.p;
  const norm = (v) => {
    const i = v.findIndex((x) => x !== 0);
    const iv = F.inv(v[i]);
    return v.map((x) => F.mul(x, iv));
  };
  const pts = [];
  const seen = new Set;
  for (let a = 0;a < P; a++)
    for (let b = 0;b < P; b++)
      for (let c = 0;c < P; c++) {
        if (!a && !b && !c)
          continue;
        const v = norm([a, b, c]);
        const k = v.join(",");
        if (!seen.has(k)) {
          seen.add(k);
          pts.push(v);
        }
      }
  const lines = pts.map((l) => pts.map((x, i) => F.add(F.add(F.mul(l[0], x[0]), F.mul(l[1], x[1])), F.mul(l[2], x[2])) === 0 ? i : -1).filter((i) => i >= 0));
  return lines;
}
function affinePlane(p) {
  const F = field(p);
  const P = F.p;
  const lines = [];
  for (let m = 0;m < P; m++)
    for (let c = 0;c < P; c++)
      lines.push([...Array(P).keys()].map((x) => x * P + F.add(F.mul(m, x), c)));
  for (let c = 0;c < P; c++)
    lines.push([...Array(P).keys()].map((y) => c * P + y));
  return lines;
}
function steinerTripleSystem(v) {
  if (v === 7)
    return fromDifferenceSet([0, 1, 3], 7);
  if (v % 6 !== 3)
    refuse2("bad-argument", "this builds Steiner triple systems for v = 7 and v ≡ 3 (mod 6) (Bose)");
  const n = v / 3;
  const half = (n + 1) / 2;
  const op = (x, y) => (x + y) * half % n;
  const pt = (x, i) => x + n * i;
  const out = [];
  for (let x = 0;x < n; x++)
    out.push([pt(x, 0), pt(x, 1), pt(x, 2)]);
  for (let x = 0;x < n; x++)
    for (let y = x + 1;y < n; y++)
      for (let i = 0;i < 3; i++)
        out.push([pt(x, i), pt(y, i), pt(op(x, y), (i + 1) % 3)]);
  return out;
}

// ../shelf/discrete/src/plan.js
var plan = Object.freeze([
  {
    phase: 9,
    contents: "Graph drawing",
    estimate: "900 in graphics"
  }
].map(Object.freeze));
export {
  BimatrixGame,
  DiscreteError2 as DiscreteError,
  Family2 as Family,
  Game,
  Graph,
  IPResult,
  LPResult,
  LinearCode,
  LinearRecurrence,
  MatrixGameSolution,
  Poset,
  PowerSeries,
  Problem,
  Random2 as Random,
  RationalSeries,
  Relation,
  adjacency2 as adjacency,
  adjustedWinner,
  affinePlane,
  allPairsShortestPaths,
  apportion,
  approval,
  areOrthogonal,
  assignment,
  automorphisms,
  backwardInduction,
  ballSize,
  bell2 as bell,
  bfs,
  biconnected,
  bimatrixGame,
  binomial3 as binomial,
  bipartiteMatching,
  bipartition,
  blockDesign,
  blockingPairs,
  blocks,
  booleanLattice,
  borda,
  bridges,
  cartesianProduct,
  catalan2 as catalan,
  center,
  cgame,
  characteristicPolynomial,
  checkFlow,
  checkKuratowski,
  checkLinearProgram,
  checkMatching,
  chromaticNumber,
  chromaticPolynomial,
  circulant,
  closedSum,
  cnf2 as cnf,
  codeBounds,
  collision2 as collision,
  combinations2 as combinations,
  complete,
  completeBipartite,
  completeDigraph,
  completeMultipartite,
  components,
  compositionCount2 as compositionCount,
  compositions2 as compositions,
  condensation,
  condorcet,
  cooperativeGame,
  core,
  coreVertices,
  countColourings,
  countModels2 as countModels,
  cutVertices,
  cycleGraph,
  cycleIndex,
  cyclicLatinSquare,
  derangements2 as derangementCount,
  derangements3 as derangements,
  determinant,
  dfs,
  diameter,
  digraph,
  directedCycle,
  disjointUnion,
  distance,
  distances,
  divideAndConquer,
  divisorLattice,
  dnf2 as dnf,
  doubleFactorial2 as doubleFactorial,
  down,
  dyckWords2 as dyckWords,
  eccentricity,
  egf,
  embeddingGenus,
  emptyGraph,
  eulerTour,
  eulerian2 as eulerian,
  factorial2 as factorial,
  fallingFactorial2 as fallingFactorial,
  fibonacci2 as fibonacci,
  findCycle,
  fromDifferenceSet,
  fromMinterms2 as fromMinterms,
  fromPartition,
  fromPrufer,
  genus,
  girth,
  graph,
  greedyColouring,
  grid,
  guessRecurrence,
  hamiltonCycle,
  hamiltonPath,
  hammingCode,
  hypercube,
  impartialGame,
  inCore,
  inclusionExclusion2 as inclusionExclusion,
  instantRunoff,
  integerProgram,
  isAcyclic,
  isBipartite,
  isConnected,
  isFeasible,
  isForest,
  isIsomorphic,
  isLatinSquare,
  isPerfect,
  isPlanar,
  isProperColouring,
  isStronglyConnected,
  isTree,
  isomorphism,
  join,
  kneser,
  known as knownSeries,
  labelledTrees,
  laplacian,
  lexicographicProduct,
  linearCode,
  linearProgram,
  exports_logic as logic,
  lucas2 as lucas,
  masterTheorem,
  matrixGame,
  maxFlow,
  maximalCliques,
  maximumClique,
  maximumIndependentSet,
  maximumMatching,
  maxterms2 as maxterms,
  mex,
  minimize2 as minimize,
  minimumSpanningTree,
  minterms2 as minterms,
  multichoose2 as multichoose,
  multinomial2 as multinomial,
  multisets2 as multisets,
  nim,
  orthogonalLatinSquares,
  parityCode,
  parseProblem,
  partitionCount2 as partitionCount,
  partitionLattice,
  partitions2 as partitions,
  partizanGame,
  pascalRow2 as pascalRow,
  pathGraph,
  patternInventory,
  periphery,
  permutations2 as permutations,
  petersen,
  pigeonhole2 as pigeonhole,
  plan,
  planarity,
  platonic,
  plurality,
  poset,
  primeImplicants2 as primeImplicants,
  product3 as product,
  projectivePlane,
  prufer,
  radius,
  randomGraph,
  randomGraphWithEdges,
  randomTree,
  rationalSeries,
  reachable,
  recurrence,
  reedSolomon,
  relation,
  repetitionCode,
  risingFactorial2 as risingFactorial,
  rng2 as rng,
  saddlePoints,
  series,
  poly as seriesPoly,
  setPartitions2 as setPartitions,
  shapley,
  shortestPath,
  shortestPaths,
  sieve2 as sieve,
  solveSquare,
  spanningTreeCount,
  spanningTreesFromSpectrum,
  spectrum,
  stableMatching,
  star,
  star2 as starGame,
  steinerTripleSystem,
  stirling12 as stirling1,
  stirling22 as stirling2,
  strongProduct,
  stronglyConnectedComponents,
  subsets2 as subsets,
  subtractionGame,
  surjections2 as surjections,
  symmetry,
  tensorProduct,
  toWeight,
  topologicalOrder,
  transitiveTournament,
  transportation,
  truthTable2 as truthTable,
  turan,
  union,
  up,
  walks,
  weightedVoting,
  wheel,
  words2 as words
};

//# debugId=A0BDEB2BCC7FF5B064756E2164756E21
//# sourceMappingURL=chunk-d5sw4bdv.js.map
