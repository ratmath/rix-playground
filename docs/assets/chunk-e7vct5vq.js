import {
  __export
} from "./chunk-mzfj4et8.js";
import {
  factorModP2
} from "./chunk-r4mdgpy0.js";

// ../shelf/algebraic/src/nt.js
var exports_nt = {};
__export(exports_nt, {
  discreteLog: () => discreteLog,
  discreteLogMod: () => discreteLogMod2,
  egcd: () => egcd,
  factorInteger: () => factorInteger2,
  isProbablePrime: () => isProbablePrime2,
  jacobi: () => jacobi2,
  modInverse: () => modInverse2,
  modPow: () => modPow2,
  multiplicativeOrder: () => multiplicativeOrder2,
  orderIn: () => orderIn,
  primitiveRoot: () => primitiveRoot2,
  sqrtMod: () => sqrtMod2,
  totient: () => totient2
});
var B = (x) => BigInt(x);
var abs = (a) => a < 0n ? -a : a;
var mod = (a, m) => (a % m + m) % m;
function egcd(a, b) {
  a = B(a);
  b = B(b);
  let [r0, r1, x0, x1, y0, y1] = [a, b, 1n, 0n, 0n, 1n];
  while (r1) {
    const q = r0 / r1;
    [r0, r1, x0, x1, y0, y1] = [r1, r0 - q * r1, x1, x0 - q * x1, y1, y0 - q * y1];
  }
  return r0 < 0n ? { g: -r0, x: -x0, y: -y0 } : { g: r0, x: x0, y: y0 };
}
function modInverse2(a, m) {
  m = B(m);
  const { g, x } = egcd(mod(B(a), m), m);
  if (g !== 1n)
    throw new RangeError(`${a} has no inverse mod ${m}`);
  return mod(x, m);
}
function modPow2(a, e, m) {
  a = B(a);
  e = B(e);
  m = B(m);
  if (e < 0n)
    return modPow2(modInverse2(a, m), -e, m);
  let r = 1n % m;
  a = mod(a, m);
  while (e) {
    if (e & 1n)
      r = r * a % m;
    a = a * a % m;
    e >>= 1n;
  }
  return r;
}
function jacobi2(a, n) {
  a = B(a);
  n = B(n);
  if (n <= 0n || n % 2n === 0n)
    throw new RangeError("jacobi needs an odd positive n");
  a = mod(a, n);
  let t = 1;
  while (a) {
    while (a % 2n === 0n) {
      a /= 2n;
      const r = n % 8n;
      if (r === 3n || r === 5n)
        t = -t;
    }
    [a, n] = [n, a];
    if (a % 4n === 3n && n % 4n === 3n)
      t = -t;
    a %= n;
  }
  return n === 1n ? t : 0;
}
function sqrtMod2(a, p) {
  a = mod(B(a), B(p));
  p = B(p);
  if (a === 0n)
    return 0n;
  if (p === 2n)
    return a;
  if (jacobi2(a, p) !== 1)
    return null;
  let q = p - 1n;
  let s = 0n;
  while (q % 2n === 0n) {
    q /= 2n;
    s += 1n;
  }
  let z = 2n;
  while (jacobi2(z, p) !== -1)
    z += 1n;
  let [m, c, t, r] = [s, modPow2(z, q, p), modPow2(a, q, p), modPow2(a, (q + 1n) / 2n, p)];
  while (t !== 1n) {
    let i = 0n;
    let t2 = t;
    while (t2 !== 1n) {
      t2 = t2 * t2 % p;
      i += 1n;
    }
    const b = modPow2(c, 1n << m - i - 1n, p);
    [m, c, t, r] = [i, b * b % p, t * b * b % p, r * b % p];
  }
  return r < p - r ? r : p - r;
}
function rho(n) {
  if (n % 2n === 0n)
    return 2n;
  for (let c = 1n;; c += 1n) {
    let [x, y, d] = [2n, 2n, 1n];
    const f = (v) => (v * v + c) % n;
    while (d === 1n) {
      x = f(x);
      y = f(f(y));
      d = egcd(abs(x - y), n).g;
    }
    if (d !== n)
      return d;
  }
}
function factorInteger2(n) {
  n = abs(B(n));
  if (n < 2n)
    return [];
  const found = new Map;
  const push = (p) => found.set(p, (found.get(p) ?? 0) + 1);
  for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n])
    while (n % p === 0n) {
      push(p);
      n /= p;
    }
  for (let p = 41n;p * p <= n && p < 10000n; p += 2n)
    while (n % p === 0n) {
      push(p);
      n /= p;
    }
  const stack = n > 1n ? [n] : [];
  while (stack.length) {
    const m = stack.pop();
    if (m === 1n)
      continue;
    if (isProbablePrime2(m)) {
      push(m);
      continue;
    }
    const d = rho(m);
    stack.push(d, m / d);
  }
  return [...found].map(([prime, exponent]) => ({ prime, exponent })).sort((a, b) => a.prime < b.prime ? -1 : 1);
}
function totient2(n) {
  let r = B(n);
  for (const { prime } of factorInteger2(n))
    r = r / prime * (prime - 1n);
  return r;
}
function multiplicativeOrder2(a, n) {
  n = B(n);
  if (egcd(B(a), n).g !== 1n)
    throw new RangeError(`${a} is not a unit mod ${n}`);
  return orderIn(totient2(n), (e) => modPow2(a, e, n) === 1n);
}
function orderIn(group, isOne) {
  let k = B(group);
  for (const { prime } of factorInteger2(k))
    while (k % prime === 0n && isOne(k / prime))
      k /= prime;
  return k;
}
function primitiveRoot2(p) {
  p = B(p);
  if (!isProbablePrime2(p))
    throw new RangeError("primitiveRoot needs a prime");
  if (p === 2n)
    return 1n;
  const qs = factorInteger2(p - 1n).map((f) => f.prime);
  for (let g = 2n;; g += 1n)
    if (qs.every((q) => modPow2(g, (p - 1n) / q, p) !== 1n))
      return g;
}
function discreteLog(g, h, order, ops) {
  const n = B(order);
  const m = BigInt(Math.ceil(Math.sqrt(Number(n)))) + 1n;
  if (m > 2n ** 22n)
    throw new RangeError("the group is too large for baby-step giant-step here");
  const table = new Map;
  let e = ops.one;
  for (let j = 0n;j < m; j += 1n) {
    if (!table.has(ops.key(e)))
      table.set(ops.key(e), j);
    e = ops.mul(e, g);
  }
  const step = ops.inv(e === undefined ? ops.one : power(g, m, ops));
  let y = h;
  for (let i = 0n;i < m; i += 1n) {
    const j = table.get(ops.key(y));
    if (j !== undefined)
      return mod(i * m + j, n);
    y = ops.mul(y, step);
  }
  return null;
}
function power(g, e, ops) {
  let r = ops.one;
  let b = g;
  while (e) {
    if (e & 1n)
      r = ops.mul(r, b);
    b = ops.mul(b, b);
    e >>= 1n;
  }
  return r;
}
function discreteLogMod2(g, h, p) {
  p = B(p);
  const ops = { one: 1n, mul: (a, b) => a * b % p, key: String, inv: (a) => modInverse2(a, p) };
  return discreteLog(mod(B(g), p), mod(B(h), p), multiplicativeOrder2(g, p), ops);
}

// ../shelf/algebraic/src/finite.js
function primeField2(p) {
  p = BigInt(p);
  if (p < 2n || !isProbablePrime2(p))
    throw new RangeError(`${p} is not prime`);
  const mod = (x) => (x % p + p) % p;
  const inv = (a) => {
    if (a === 0n)
      throw new RangeError(`division by zero mod ${p}`);
    let [r0, r1, s0, s1] = [p, a, 0n, 1n];
    while (r1) {
      const q = r0 / r1;
      [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
    }
    return mod(s0);
  };
  return {
    p,
    zero: 0n,
    one: 1n,
    add: (a, b) => mod(a + b),
    sub: (a, b) => mod(a - b),
    mul: (a, b) => mod(a * b),
    div: (a, b) => mod(a * inv(b)),
    neg: (a) => mod(-a),
    inv,
    sign: (a) => a === 0n ? 0 : 1,
    size: p,
    pow: (a, e) => {
      let r = 1n;
      let b = mod(a);
      e = BigInt(e);
      if (e < 0n) {
        b = inv(b);
        e = -e;
      }
      while (e) {
        if (e & 1n)
          r = r * b % p;
        b = b * b % p;
        e >>= 1n;
      }
      return r;
    },
    equals: (a, b) => mod(a) === mod(b),
    order: (a) => multiplicativeOrder2(mod(a), p),
    primitive: () => primitiveRoot2(p),
    log: (a, g = primitiveRoot2(p)) => discreteLogMod2(g, mod(a), p),
    sqrt: (a) => p === 2n ? mod(a) : sqrtMod2(mod(a), p),
    elements: () => Array.from({ length: Number(p) }, (_, i) => BigInt(i)),
    format: (a) => `${mod(a)}`,
    from(x) {
      if (typeof x === "bigint")
        return mod(x);
      if (typeof x === "number")
        return mod(BigInt(x));
      const d = mod(x.denominator);
      if (d === 0n)
        throw new RangeError(`${x} has a denominator divisible by ${p}, so it has no value mod ${p}`);
      return mod(mod(x.numerator) * inv(d));
    }
  };
}
var SMALL_PRIMES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n, 59n, 61n, 67n, 71n, 73n, 79n, 83n, 89n, 97n];
function powmod(b, e, m) {
  let r = 1n;
  b %= m;
  while (e) {
    if (e & 1n)
      r = r * b % m;
    b = b * b % m;
    e >>= 1n;
  }
  return r;
}
function isqrtBig(n) {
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
function jacobi(a, n) {
  a = (a % n + n) % n;
  let t = 1;
  while (a !== 0n) {
    while ((a & 1n) === 0n) {
      a >>= 1n;
      const r = n & 7n;
      if (r === 3n || r === 5n)
        t = -t;
    }
    [a, n] = [n, a];
    if ((a & 3n) === 3n && (n & 3n) === 3n)
      t = -t;
    a %= n;
  }
  return n === 1n ? t : 0;
}
function strongProbablePrime(n, a) {
  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s += 1;
  }
  let x = powmod(a, d, n);
  if (x === 1n || x === n - 1n)
    return true;
  for (let i = 1;i < s; i += 1) {
    x = x * x % n;
    if (x === n - 1n)
      return true;
  }
  return false;
}
function strongLucasProbablePrime(n) {
  let D = 5n;
  for (;; ) {
    const j = jacobi(D, n);
    if (j === -1)
      break;
    if (j === 0 && (D < 0n ? -D : D) < n)
      return false;
    D = D > 0n ? -(D + 2n) : -(D - 2n);
  }
  const Q = (1n - D) / 4n;
  const mod = (x) => (x % n + n) % n;
  const half = (x) => x & 1n ? x + n >> 1n : x >> 1n;
  let d = n + 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s += 1;
  }
  let U = 1n;
  let V = 1n;
  let Qk = mod(Q);
  const bits = d.toString(2);
  for (let i = 1;i < bits.length; i += 1) {
    U = mod(U * V);
    V = mod(V * V - 2n * Qk);
    Qk = mod(Qk * Qk);
    if (bits[i] === "1") {
      const U2 = half(mod(U + V));
      V = half(mod(D * U + V));
      U = U2;
      Qk = mod(Qk * Q);
    }
  }
  if (U === 0n || V === 0n)
    return true;
  for (let r = 1;r < s; r += 1) {
    V = mod(V * V - 2n * Qk);
    Qk = mod(Qk * Qk);
    if (V === 0n)
      return true;
  }
  return false;
}
function isProbablePrime2(n) {
  if (typeof n === "number") {
    if (!Number.isSafeInteger(n))
      throw new RangeError(`isProbablePrime needs an integer (a BigInt above 2^53), got ${n}`);
    n = BigInt(n);
  } else if (typeof n !== "bigint")
    n = BigInt(n);
  if (n < 2n)
    return false;
  for (const p of SMALL_PRIMES) {
    if (n === p)
      return true;
    if (n % p === 0n)
      return false;
  }
  if (n < 10201n)
    return true;
  if (!strongProbablePrime(n, 2n))
    return false;
  const r = isqrtBig(n);
  if (r * r === n)
    return false;
  return strongLucasProbablePrime(n);
}
function galoisField2(p, k, modulus = null) {
  const F = primeField2(p);
  p = F.p;
  if (!Number.isInteger(k) || k < 1)
    throw new RangeError("galoisField needs a degree k ≥ 1");
  if (k === 1)
    return { ...F, k: 1, size: p, from: (x) => F.from(x) };
  const md = (x) => (x % p + p) % p;
  if (!modulus) {
    for (let n = 0n;; n += 1n) {
      const c = [];
      let t = n;
      for (let i = 0;i < k; i += 1) {
        c.push(t % p);
        t /= p;
      }
      if (c[0] === 0n)
        continue;
      const cand = [...c, 1n];
      if (p === 2n ? irreducibleMod2(cand) : factorModP2(cand, p).length === 1) {
        modulus = cand;
        break;
      }
    }
  }
  modulus = modulus.map((c) => md(BigInt(c)));
  const reduceP = (a) => {
    const r = a.map(md);
    for (let i = r.length - 1;i >= k; i -= 1) {
      const c = r[i];
      if (c === 0n)
        continue;
      for (let j = 0;j <= k; j += 1)
        r[i - k + j] = md(r[i - k + j] - c * modulus[j]);
    }
    const out = r.slice(0, k);
    while (out.length < k)
      out.push(0n);
    return out;
  };
  const mul = (a, b) => {
    const out = Array(2 * k - 1).fill(0n);
    for (let i = 0;i < k; i += 1)
      for (let j = 0;j < k; j += 1)
        out[i + j] += a[i] * b[j];
    return reduceP(out);
  };
  const isZ = (a) => a.every((c) => c === 0n);
  const pow = (a, e) => {
    let out = [1n, ...Array(k - 1).fill(0n)];
    let b = a;
    while (e > 0n) {
      if (e & 1n)
        out = mul(out, b);
      e >>= 1n;
      if (e)
        b = mul(b, b);
    }
    return out;
  };
  const size = p ** BigInt(k);
  const inv = (a) => {
    if (isZ(a))
      throw new RangeError("division by zero in GF(p^k)");
    return pow(a, size - 2n);
  };
  const zero = Array(k).fill(0n);
  const one = [1n, ...Array(k - 1).fill(0n)];
  const eq = (a, b) => a.every((c, i) => c === b[i]);
  const fromIndex = (n) => {
    const c = [];
    for (let i = 0;i < k; i += 1) {
      c.push(n % p);
      n /= p;
    }
    return c;
  };
  const order = (a) => {
    if (isZ(a))
      throw new RangeError("0 has no multiplicative order");
    return orderIn(size - 1n, (e) => eq(pow(a, e), one));
  };
  let prim = null;
  const primitive = () => {
    if (!prim) {
      for (let n = 1n;n < size; n += 1n)
        if (order(fromIndex(n)) === size - 1n) {
          prim = fromIndex(n);
          break;
        }
    }
    return prim;
  };
  return {
    p,
    k,
    size,
    modulus,
    zero,
    one,
    gen: [0n, 1n, ...Array(k - 2).fill(0n)],
    add: (a, b) => a.map((c, i) => md(c + b[i])),
    sub: (a, b) => a.map((c, i) => md(c - b[i])),
    mul,
    div: (a, b) => mul(a, inv(b)),
    neg: (a) => a.map((c) => md(-c)),
    inv,
    pow: (a, e) => e < 0 ? pow(inv(a), BigInt(-e)) : pow(a, BigInt(e)),
    sign: (a) => isZ(a) ? 0 : 1,
    equals: eq,
    order,
    primitive,
    log: (a, g = primitive()) => discreteLog(g, a, order(g), { one, mul, key: (x) => x.join(","), inv }),
    elements: () => {
      if (size > 100000n)
        throw new RangeError("too many elements to list");
      return Array.from({ length: Number(size) }, (_, n) => fromIndex(BigInt(n)));
    },
    from: (x) => [F.from(x), ...Array(k - 1).fill(0n)],
    format: (a, v = "a") => {
      const parts = [];
      for (let i = k - 1;i >= 0; i -= 1) {
        if (a[i] === 0n)
          continue;
        const sup = String(i).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("");
        parts.push(i === 0 ? `${a[i]}` : `${a[i] === 1n ? "" : a[i]}${v}${i > 1 ? sup : ""}`);
      }
      return parts.join(" + ") || "0";
    }
  };
}
function irreducibleMod2(f) {
  const n = f.length - 1;
  const asInt = (a) => a.reduce((acc, c, i) => acc | (c === 1n ? 1n << BigInt(i) : 0n), 0n);
  const F = asInt(f);
  const deg = (x) => x.toString(2).length - 1;
  const rem = (a, b) => {
    const db = deg(b);
    while (a && deg(a) >= db)
      a ^= b << BigInt(deg(a) - db);
    return a;
  };
  for (let g = 2n;deg(g) <= n / 2; g += 1n)
    if (rem(F, g) === 0n)
      return false;
  return true;
}

export { modInverse2, modPow2, jacobi2, sqrtMod2, factorInteger2, totient2, multiplicativeOrder2, primitiveRoot2, discreteLogMod2, exports_nt, primeField2, isProbablePrime2, galoisField2 };

//# debugId=DA5B1843D930C11364756E2164756E21
//# sourceMappingURL=chunk-e7vct5vq.js.map
