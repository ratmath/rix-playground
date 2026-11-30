import {
  Rational
} from "./chunk-mzfj4et8.js";
import {
  ZERO3,
  ONE3,
  num2,
  op2,
  call2,
  constantRational,
  format2,
  simplify3
} from "./chunk-jd3f32ev.js";

// ../shelf/analytic/src/tidy.js
var keyOf = (e) => e.join(",");
var expOf = (key) => key.split(",").map(Number);
var LIMIT = 400;
function addP(p, r, s = ONE3) {
  const out = new Map(p);
  for (const [key, c] of r) {
    const t = (out.get(key) ?? ZERO3).add(c.multiply(s));
    if (t.numerator === 0n)
      out.delete(key);
    else
      out.set(key, t);
  }
  return out;
}
function mulP(p, r) {
  const out = new Map;
  for (const [k1, c1] of p) {
    const e1 = expOf(k1);
    for (const [k2, c2] of r) {
      const e2 = expOf(k2);
      const key = keyOf(e1.map((x, i) => x + e2[i]));
      const t = (out.get(key) ?? ZERO3).add(c1.multiply(c2));
      if (t.numerator === 0n)
        out.delete(key);
      else
        out.set(key, t);
    }
  }
  return out;
}
var scaleP = (p, s) => new Map([...p].map(([k, c]) => [k, c.multiply(s)]));
var constP = (n, c) => c.numerator === 0n ? new Map : new Map([[keyOf(new Array(n).fill(0)), c]]);
var letterP = (n, i, d = 1) => new Map([[keyOf(Array.from({ length: n }, (_, j) => j === i ? d : 0)), ONE3]]);
var lexCmp = (a, b) => {
  for (let i = 0;i < a.length; i++)
    if (a[i] !== b[i])
      return a[i] - b[i];
  return 0;
};
function leading(p) {
  let best = null;
  let bc = null;
  for (const [key, c] of p) {
    const e = expOf(key);
    if (best === null || lexCmp(e, best) > 0) {
      best = e;
      bc = c;
    }
  }
  return { e: best, c: bc };
}
function divExact(a, b) {
  if (b.size === 0)
    return null;
  const lb = leading(b);
  let r = a;
  let q = new Map;
  for (let guard = 0;r.size > 0; guard++) {
    if (guard > 4000)
      return null;
    const lr = leading(r);
    const e = lr.e.map((x, i) => x - lb.e[i]);
    if (e.some((x) => x < 0))
      return null;
    const term = new Map([[keyOf(e), lr.c.divide(lb.c)]]);
    q = addP(q, term);
    r = addP(r, mulP(term, b), ONE3.negate());
  }
  return q;
}
var degIn = (p, j) => {
  let d = 0;
  for (const key of p.keys())
    d = Math.max(d, expOf(key)[j]);
  return d;
};
function coeffsIn(p, j) {
  const out = new Map;
  for (const [key, c] of p) {
    const e = expOf(key);
    const d = e[j];
    e[j] = 0;
    if (!out.has(d))
      out.set(d, new Map);
    out.get(d).set(keyOf(e), c);
  }
  return out;
}
var monic = (p) => p.size ? scaleP(p, leading(p).c.reciprocal()) : p;
function gcdP(a, b, n, from = 0) {
  if (a.size === 0)
    return monic(b);
  if (b.size === 0)
    return monic(a);
  let j = from;
  while (j < n && degIn(a, j) === 0 && degIn(b, j) === 0)
    j++;
  if (j >= n)
    return constP(n, ONE3);
  const content = (p) => {
    let g = new Map;
    for (const c of coeffsIn(p, j).values()) {
      g = gcdP(g, c, n, j + 1);
      if (g.size === 1 && leading(g).e.every((x) => x === 0))
        break;
    }
    return g;
  };
  const ca = content(a);
  const cb = content(b);
  let pa = divExact(a, ca);
  let pb = divExact(b, cb);
  const gc = gcdP(ca, cb, n, j + 1);
  if (degIn(pa, j) < degIn(pb, j))
    [pa, pb] = [pb, pa];
  for (let guard = 0;pb.size > 0; guard++) {
    if (guard > 200)
      return gc;
    const db = degIn(pb, j);
    if (db === 0)
      return gc;
    const lcb = coeffsIn(pb, j).get(db);
    let r = pa;
    while (r.size > 0 && degIn(r, j) >= db) {
      const dr = degIn(r, j);
      const lcr = coeffsIn(r, j).get(dr);
      r = addP(mulP(lcb, r), mulP(mulP(lcr, letterP(n, j, dr - db)), pb), ONE3.negate());
      if (r.size > 4 * LIMIT)
        return gc;
    }
    pa = pb;
    pb = r.size ? divExact(r, content(r)) : r;
  }
  return mulP(gc, monic(pa));
}
function polyAst(p, names) {
  const terms = [...p].map(([key, c]) => [expOf(key), c]).sort((s, t) => -lexCmp(s[0], t[0])).map(([e, c]) => {
    let m = null;
    let expo = null;
    e.forEach((d, i) => {
      if (!d)
        return;
      if (names[i].type === "call" && names[i].name === "exp") {
        const piece = d === 1 ? names[i].args[0] : op2("*", num2(d), names[i].args[0]);
        expo = expo ? op2("+", expo, piece) : piece;
        return;
      }
      const f = d === 1 ? names[i] : op2("^", names[i], num2(d));
      m = m ? op2("*", m, f) : f;
    });
    if (expo) {
      const f = call2("exp", tidy2(expo));
      m = m ? op2("*", m, f) : f;
    }
    const neg = c.numerator < 0n;
    const a = neg ? c.negate() : c;
    const body = m === null ? num2(a) : a.equals(ONE3) ? m : op2("*", num2(a), m);
    return { neg, body };
  });
  if (!terms.length)
    return num2(0);
  let out = terms[0].neg ? op2("neg", terms[0].body) : terms[0].body;
  for (const t of terms.slice(1))
    out = op2(t.neg ? "-" : "+", out, t.body);
  return out;
}
function ratSqrt(c) {
  if (c.numerator < 0n)
    return null;
  const root = (x) => {
    if (x < 2n)
      return x;
    let r = BigInt(Math.floor(Math.sqrt(Number(x))));
    while (r * r > x)
      r--;
    while ((r + 1n) * (r + 1n) <= x)
      r++;
    return r * r === x ? r : null;
  };
  const a = root(c.numerator);
  const b = root(c.denominator);
  return a === null || b === null ? null : new Rational(a, b);
}
function signedTerms(t, sign = 1) {
  if (t.type === "op" && t.op === "+")
    return [...signedTerms(t.args[0], sign), ...signedTerms(t.args[1], sign)];
  if (t.type === "op" && t.op === "-")
    return [...signedTerms(t.args[0], sign), ...signedTerms(t.args[1], -sign)];
  if (t.type === "op" && t.op === "neg")
    return signedTerms(t.args[0], -sign);
  return [{ sign, body: t }];
}

class Context {
  constructor() {
    this.letters = [];
    this.index = new Map;
    this.pending = [];
  }
  letter(tree) {
    const key = format2(tree);
    if (!this.index.has(key)) {
      this.index.set(key, this.letters.length);
      this.letters.push(tree);
    }
    return { letter: this.index.get(key) };
  }
}
function build(ast, ctx) {
  const t = ast;
  if (t.type === "num")
    return (n) => ({ n: constP(n, t.value), d: constP(n, ONE3) });
  if (t.type === "var") {
    const { letter } = ctx.letter(t);
    return (n) => ({ n: letterP(n, letter), d: constP(n, ONE3) });
  }
  if (t.type === "call") {
    if (t.name === "sqrt" && t.args.length === 1)
      return root(t.args[0], ctx);
    const args = t.args.map((a) => tidy2(a));
    if (args.length === 1) {
      const c0 = constantRational(args[0]);
      if (c0 !== null) {
        const fold = c0.numerator === 0n ? { exp: ONE3, sin: ZERO3, cos: ONE3, tan: ZERO3, atan: ZERO3, sinh: ZERO3, cosh: ONE3, tanh: ZERO3, asin: ZERO3 }[t.name] : c0.equals(ONE3) && (t.name === "log" || t.name === "ln") ? ZERO3 : t.name === "abs" ? c0.numerator < 0n ? c0.negate() : c0 : undefined;
        if (fold !== undefined)
          return (n) => ({ n: constP(n, fold), d: constP(n, ONE3) });
      }
    }
    if (t.name === "exp" && args.length === 1) {
      const factors = [];
      for (const { sign, body } of signedTerms(args[0])) {
        let c = ONE3;
        let m = body;
        const whole = constantRational(body);
        if (whole !== null) {
          c = whole.numerator < 0n ? ONE3.negate() : ONE3;
          m = num2(whole.numerator < 0n ? whole.negate() : whole);
        } else if (body.type === "op" && body.op === "*" && body.args[0].type === "num") {
          c = body.args[0].value;
          m = body.args[1];
        }
        if (sign < 0)
          c = c.negate();
        if (m.type === "call" && (m.name === "log" || m.name === "ln") && c.denominator === 1n) {
          factors.push({ recipe: build(op2("^", m.args[0], num2(c)), ctx) });
          continue;
        }
        let power;
        if (c.denominator === 1n)
          power = Number(c.numerator);
        else {
          power = c.numerator < 0n ? -1 : 1;
          m = op2("*", num2(c.numerator < 0n ? c.negate() : c), m);
        }
        factors.push({ letter: ctx.letter(call2("exp", m)).letter, power });
      }
      return (n) => {
        let pn = constP(n, ONE3);
        let pd = constP(n, ONE3);
        for (const f of factors) {
          if (f.recipe !== undefined) {
            if (f.recipe === null)
              throw new RangeError("not a rational form");
            const r = f.recipe(n);
            pn = mulP(pn, r.n);
            pd = mulP(pd, r.d);
            continue;
          }
          const l = letterP(n, f.letter, Math.abs(f.power));
          if (f.power >= 0)
            pn = mulP(pn, l);
          else
            pd = mulP(pd, l);
        }
        return { n: pn, d: pd };
      };
    }
    const { letter } = ctx.letter(call2(t.name, ...args));
    if (t.name === "abs" && args.length === 1) {
      const sq = build(op2("^", args[0], num2(2)), ctx);
      if (sq)
        ctx.pending.push({ letter, square: sq });
    }
    return (n) => ({ n: letterP(n, letter), d: constP(n, ONE3) });
  }
  if (t.type !== "op")
    return null;
  if (t.op === "^") {
    const c = constantRational(t.args[1]);
    if (c === null) {
      const { letter } = ctx.letter(op2("^", tidy2(t.args[0]), tidy2(t.args[1])));
      return (n) => ({ n: letterP(n, letter), d: constP(n, ONE3) });
    }
    if (c.denominator === 2n) {
      const k = (c.numerator - 1n) / 2n;
      const whole = build(op2("^", t.args[0], num2(new Rational(k))), ctx);
      const r = root(t.args[0], ctx);
      if (!whole || !r)
        return null;
      return (n) => {
        const a = whole(n);
        const b = r(n);
        return { n: mulP(a.n, b.n), d: mulP(a.d, b.d) };
      };
    }
    if (c.denominator !== 1n) {
      const { letter } = ctx.letter(op2("^", tidy2(t.args[0]), num2(c)));
      return (n) => ({ n: letterP(n, letter), d: constP(n, ONE3) });
    }
    const base = build(t.args[0], ctx);
    if (!base)
      return null;
    const k = Number(c.numerator < 0n ? -c.numerator : c.numerator);
    if (k > 24)
      return null;
    return (n) => {
      const b = base(n);
      let pn = constP(n, ONE3);
      let pd = constP(n, ONE3);
      for (let i = 0;i < k; i++) {
        pn = mulP(pn, b.n);
        pd = mulP(pd, b.d);
        if (pn.size > 4 * LIMIT || pd.size > 4 * LIMIT)
          throw new RangeError("too large");
      }
      return c.numerator < 0n ? { n: pd, d: pn } : { n: pn, d: pd };
    };
  }
  const parts = t.args.map((a) => build(a, ctx));
  if (parts.some((p) => p === null))
    return null;
  return (n) => {
    const a = parts.map((p) => p(n));
    const big = (r) => {
      if (r.n.size > 4 * LIMIT || r.d.size > 4 * LIMIT)
        throw new RangeError("too large");
      return r;
    };
    switch (t.op) {
      case "+":
      case "-": {
        const s = t.op === "+" ? ONE3 : ONE3.negate();
        if (a[1].d.size === 1 && a[0].d.size === 1 && [...a[0].d.keys()][0] === [...a[1].d.keys()][0]) {
          const scale = [...a[0].d.values()][0].divide([...a[1].d.values()][0]);
          return big({ n: addP(a[0].n, a[1].n, s.multiply(scale)), d: a[0].d });
        }
        return big({ n: addP(mulP(a[0].n, a[1].d), mulP(a[1].n, a[0].d), s), d: mulP(a[0].d, a[1].d) });
      }
      case "neg":
        return { n: scaleP(a[0].n, ONE3.negate()), d: a[0].d };
      case "*":
        return big({ n: mulP(a[0].n, a[1].n), d: mulP(a[0].d, a[1].d) });
      case "/":
        if (a[1].n.size === 0)
          throw new RangeError("division by zero");
        return big({ n: mulP(a[0].n, a[1].d), d: mulP(a[0].d, a[1].n) });
    }
    throw new RangeError("unknown operation");
  };
}
function root(arg, ctx) {
  const inner = tidy2(arg);
  const c = constantRational(inner);
  if (c !== null) {
    const r = ratSqrt(c);
    if (r !== null)
      return (n) => ({ n: constP(n, r), d: constP(n, ONE3) });
  }
  const factors = [];
  const flat = (t, sign) => {
    if (t.type === "op" && t.op === "*")
      return flat(t.args[0], sign) && flat(t.args[1], sign);
    if (t.type === "op" && t.op === "/")
      return flat(t.args[0], sign) && flat(t.args[1], -sign);
    const k = constantRational(t);
    if (k !== null)
      return k.numerator > 0n && factors.push({ c: sign > 0 ? k : k.reciprocal() });
    if (t.type === "op" && t.op === "^") {
      const e = constantRational(t.args[1]);
      if (e !== null && e.denominator === 1n && e.numerator % 2n === 0n)
        return factors.push({ base: t.args[0], k: e.numerator / 2n * BigInt(sign) });
    }
    return false;
  };
  if (c === null && flat(inner, 1) && factors.some((f) => f.base)) {
    let cTotal = ONE3;
    let tree = null;
    for (const f of factors) {
      if (f.c) {
        cTotal = cTotal.multiply(f.c);
        continue;
      }
      const positive = f.base.type === "call" && ["sqrt", "exp", "abs", "cosh"].includes(f.base.name);
      const piece = op2("^", positive ? f.base : call2("abs", f.base), num2(new Rational(f.k)));
      tree = tree ? op2("*", tree, piece) : piece;
    }
    const r = ratSqrt(cTotal);
    return build(op2("*", r !== null ? num2(r) : call2("sqrt", num2(cTotal)), tree), ctx);
  }
  const tree = call2("sqrt", inner);
  const { letter } = ctx.letter(tree);
  const sq = build(inner, ctx);
  if (sq)
    ctx.pending.push({ letter, square: sq });
  return (n) => ({ n: letterP(n, letter), d: constP(n, ONE3) });
}
function reduceSquare(p, i, by, n) {
  for (let guard = 0;guard < 400; guard++) {
    let hit = null;
    for (const key of p.keys()) {
      if (expOf(key)[i] >= 2) {
        hit = key;
        break;
      }
    }
    if (hit === null)
      return p;
    const c = p.get(hit);
    const e = expOf(hit);
    e[i] -= 2;
    p = new Map(p);
    p.delete(hit);
    p = addP(p, mulP(new Map([[keyOf(e), c]]), by));
    if (p.size > 4 * LIMIT)
      throw new RangeError("too large");
  }
  return p;
}
function tidy2(ast) {
  const start = simplify3(ast);
  if (start.type === "num" || start.type === "var")
    return start;
  const ctx = new Context;
  let recipe;
  try {
    recipe = build(start, ctx);
  } catch {
    return start;
  }
  if (!recipe)
    return start;
  const n = ctx.letters.length;
  let r;
  try {
    r = recipe(n);
    for (const { letter, square } of ctx.pending) {
      const sq = square(n);
      if (sq.d.size !== 1 || !leading(sq.d).e.every((x) => x === 0))
        continue;
      const by = scaleP(sq.n, leading(sq.d).c.reciprocal());
      r = { n: reduceSquare(r.n, letter, by, n), d: reduceSquare(r.d, letter, by, n) };
    }
    ctx.letters.forEach((tree, i) => {
      if (tree.type !== "call" || tree.name !== "sin")
        return;
      const j = ctx.index.get(format2(call2("cos", tree.args[0])));
      const oneMinus = (k) => addP(constP(n, ONE3), letterP(n, k, 2), ONE3.negate());
      const viaCos = j === undefined ? null : { n: reduceSquare(r.n, i, oneMinus(j), n), d: reduceSquare(r.d, i, oneMinus(j), n) };
      const viaSin = j === undefined ? null : { n: reduceSquare(r.n, j, oneMinus(i), n), d: reduceSquare(r.d, j, oneMinus(i), n) };
      if (!viaCos)
        return;
      const size = (x) => x.n.size + x.d.size;
      r = size(viaSin) < size(viaCos) ? viaSin : viaCos;
    });
    ctx.letters.forEach((tree, i) => {
      if (tree.type !== "call" || tree.name !== "cosh")
        return;
      const j = ctx.index.get(format2(call2("sinh", tree.args[0])));
      if (j === undefined)
        return;
      const by = addP(constP(n, ONE3), letterP(n, j, 2));
      r = { n: reduceSquare(r.n, i, by, n), d: reduceSquare(r.d, i, by, n) };
    });
    if (r.n.size === 0)
      return num2(0);
    if (r.d.size === 0)
      return start;
    if (r.n.size <= LIMIT && r.d.size <= LIMIT && !(r.d.size === 1 && leading(r.d).e.every((x) => x === 0))) {
      const g = gcdP(r.n, r.d, n);
      if (!(g.size === 1 && leading(g).e.every((x) => x === 0))) {
        const qn = divExact(r.n, g);
        const qd = divExact(r.d, g);
        if (qn && qd)
          r = { n: qn, d: qd };
      }
    }
  } catch {
    return start;
  }
  const dl = leading(r.d);
  let scale = dl.c.numerator < 0n ? ONE3.negate() : ONE3;
  const g2 = (a, b) => {
    while (b)
      [a, b] = [b, a % b];
    return a < 0n ? -a : a;
  };
  let lcm = 1n;
  let gcd = 0n;
  for (const c of r.d.values()) {
    lcm = lcm * c.denominator / g2(lcm, c.denominator);
  }
  for (const c of r.d.values())
    gcd = g2(gcd, c.numerator * lcm / c.denominator);
  scale = scale.multiply(new Rational(lcm, gcd || 1n));
  const dn = scaleP(r.d, scale);
  const nn = scaleP(r.n, scale);
  const top0 = null;
  let nn2 = nn;
  let dn2 = dn;
  if (dn.size === 1) {
    const [dkey, dc] = [...dn][0];
    const de = expOf(dkey);
    const moved = de.map((d, i) => d > 0 && ctx.letters[i].type === "call" && ctx.letters[i].name === "exp" ? d : 0);
    if (moved.some((d) => d > 0)) {
      nn2 = new Map([...nn].map(([key, c]) => [keyOf(expOf(key).map((x, i) => x - moved[i])), c]));
      dn2 = new Map([[keyOf(de.map((d, i) => d - moved[i])), dc]]);
    }
  }
  return finish(nn2, dn2, ctx);
}
function finish(nn, dn, ctx) {
  const top = polyAst(nn, ctx.letters);
  const constantDen = dn.size === 1 && leading(dn).e.every((x) => x === 0);
  return simplify3(constantDen ? polyAst(scaleP(nn, leading(dn).c.reciprocal()), ctx.letters) : op2("/", top, polyAst(dn, ctx.letters)));
}
function vanishesIdentically(ast) {
  const t = tidy2(ast);
  const c = constantRational(t);
  return c !== null && c.numerator === 0n;
}

export { tidy2, vanishesIdentically };

//# debugId=49F2795C81DA1FB164756E2164756E21
//# sourceMappingURL=chunk-e064wt9f.js.map
