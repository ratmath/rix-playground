import {
  MPoly2
} from "./chunk-48tcs111.js";

// ../shelf/structures/src/resultant.js
function det2(matrix, ringOf) {
  const R = ringOf ?? matrix.flat().find((x) => x instanceof MPoly2)?.ring;
  if (!R)
    throw new TypeError("det needs a ring: pass one, or use polynomial entries");
  const n = matrix.length;
  const m = matrix.map((row) => {
    if (row.length !== n)
      throw new RangeError("the determinant needs a square matrix");
    return row.map((x) => R.from(x));
  });
  if (n === 0)
    return R.one;
  let sign = 1;
  let prev = R.one;
  for (let k = 0;k < n - 1; k += 1) {
    if (m[k][k].isZero()) {
      const swap = m.findIndex((row, i) => i > k && !row[k].isZero());
      if (swap < 0)
        return R.zero;
      [m[k], m[swap]] = [m[swap], m[k]];
      sign = -sign;
    }
    for (let i = k + 1;i < n; i += 1) {
      for (let j = k + 1;j < n; j += 1) {
        const t = m[i][j].mul(m[k][k]).sub(m[i][k].mul(m[k][j]));
        m[i][j] = k === 0 ? t : t.div(prev);
      }
      m[i][k] = R.zero;
    }
    prev = m[k][k];
  }
  const d = m[n - 1][n - 1];
  return sign < 0 ? d.neg() : d;
}
function sylvester2(f, g, v) {
  const R = f.ring;
  g = R.from(g);
  const a = f.coefficients(v);
  const b = g.coefficients(v);
  if (!a.length || !b.length)
    throw new RangeError("the Sylvester matrix of the zero polynomial is not defined");
  const m = a.length - 1;
  const n = b.length - 1;
  const size = m + n;
  const rows = [];
  for (let i = 0;i < n; i += 1)
    rows.push(Array.from({ length: size }, (_, j) => j >= i && j - i <= m ? a[m - (j - i)] : R.zero));
  for (let i = 0;i < m; i += 1)
    rows.push(Array.from({ length: size }, (_, j) => j >= i && j - i <= n ? b[n - (j - i)] : R.zero));
  return rows;
}
function resultant2(f, g, v) {
  const R = f.ring;
  g = R.from(g);
  if (f.isZero() || g.isZero())
    return R.zero;
  const i = R.indexOf(v);
  const m = f.degree(i);
  const n = g.degree(i);
  if (m === 0)
    return f.pow(n);
  if (n === 0)
    return g.pow(m);
  return det2(sylvester2(f, g, i), R);
}
function discriminant2(f, v) {
  const R = f.ring;
  const i = R.indexOf(v);
  const n = f.degree(i);
  if (n < 1)
    throw new RangeError(`the discriminant needs degree at least 1 in ${R.vars[i]}`);
  const c = f.coefficients(i);
  const res = resultant2(f, f.diff(i), i).div(c[n]);
  return n * (n - 1) / 2 % 2 === 1 ? res.neg() : res;
}
function jacobian2(list) {
  return list.map((f) => f.gradient());
}
function hessian2(f) {
  return f.ring.vars.map((u) => f.ring.vars.map((w) => f.diff(u).diff(w)));
}

export { det2, sylvester2, resultant2, discriminant2, jacobian2, hessian2 };

//# debugId=84062C180D7358B864756E2164756E21
//# sourceMappingURL=chunk-5vnmq6t1.js.map
