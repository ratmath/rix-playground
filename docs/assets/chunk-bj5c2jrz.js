import {
  toRix,
  fromRix
} from "./chunk-e4ct7nvv.js";
import"./chunk-kxwvm2pq.js";
import {
  algebraicToRix2
} from "./chunk-wcrzbxrd.js";
import {
  det3,
  rank2,
  rref2,
  solve4,
  inverse3,
  nullspace2,
  multiply2,
  charpoly2,
  eigenvalues2,
  eigenvectors2,
  power3,
  trace2,
  pseudoinverse2,
  leastSquares4
} from "./chunk-wwvgrbrf.js";
import"./chunk-jxr9v655.js";
import"./chunk-g6zhzx8a.js";
import"./chunk-e7vct5vq.js";
import"./chunk-f4s31n8j.js";
import"./chunk-r4mdgpy0.js";

// ../rix-bridge/src/curated/linalg.js
function matrixArg(value, who) {
  const rows = fromRix(value);
  if (!Array.isArray(rows) || rows.length === 0)
    throw new Error(`${who} expects a matrix such as [[1, 2], [3, 4]]`);
  return rows;
}
var vectorArg = (value, who) => {
  const v = matrixArg(value, who);
  return Array.isArray(v[0]) ? v : v.map((x) => [x]);
};
function matrixToRix(m, { column = false } = {}) {
  if (m === null || m === undefined)
    return null;
  const rows = m.toArray();
  if (column && m.cols === 1)
    return toRix(rows.map((r) => r[0]));
  return toRix(rows);
}
var record = (fields) => ({ type: "map", entries: new Map(Object.entries(fields)) });
var exactOf = (job) => typeof job?.exact === "function" ? job.exact() : job;
var HELPERS = new Map([
  ["Det", ([a]) => toRix(exactOf(det3(matrixArg(a, ".shelf.linalg.Det"))))],
  ["Rank", ([a]) => toRix(exactOf(rank2(matrixArg(a, ".shelf.linalg.Rank"))))],
  ["Trace", ([a]) => toRix(exactOf(trace2(matrixArg(a, ".shelf.linalg.Trace"))))],
  ["Rref", ([a]) => {
    const { matrix, pivots } = exactOf(rref2(matrixArg(a, ".shelf.linalg.Rref")));
    return record({ matrix: matrixToRix(matrix), pivots: toRix(pivots.map((p) => p + 1)) });
  }],
  ["Solve", ([a, b]) => {
    const out = exactOf(solve4(matrixArg(a, ".shelf.linalg.Solve"), vectorArg(b, ".shelf.linalg.Solve")));
    if (out.status === "none")
      return null;
    const x = matrixToRix(out.x, { column: true });
    if (out.status === "unique")
      return x;
    return record({ particular: x, basis: { type: "sequence", values: out.basis.map((v) => matrixToRix(v, { column: true })) } });
  }],
  ["Inverse", ([a]) => matrixToRix(exactOf(inverse3(matrixArg(a, ".shelf.linalg.Inverse"))))],
  ["Nullspace", ([a]) => ({ type: "sequence", values: exactOf(nullspace2(matrixArg(a, ".shelf.linalg.Nullspace"))).map((v) => matrixToRix(v, { column: true })) })],
  ["Multiply", ([a, b]) => matrixToRix(exactOf(multiply2(matrixArg(a, ".shelf.linalg.Multiply"), matrixArg(b, ".shelf.linalg.Multiply"))))],
  ["Power", ([a, k]) => matrixToRix(exactOf(power3(matrixArg(a, ".shelf.linalg.Power"), Number(fromRix(k).numerator))))],
  ["Charpoly", ([a]) => toRix(exactOf(charpoly2(matrixArg(a, ".shelf.linalg.Charpoly"))))],
  ["Eigenvalues", ([a]) => {
    const { real = [], complex = [] } = exactOf(eigenvalues2(matrixArg(a, ".shelf.linalg.Eigenvalues")));
    return {
      type: "sequence",
      values: [...real, ...complex].map((e) => record({ value: algebraicToRix2(e.value), multiplicity: toRix(e.multiplicity) }))
    };
  }],
  ["Eigenvectors", ([a]) => {
    const found = exactOf(eigenvectors2(matrixArg(a, ".shelf.linalg.Eigenvectors")));
    return {
      type: "sequence",
      values: found.filter((e) => e.vectors?.length).map((e) => record({
        value: e.value?.poly ? algebraicToRix2(e.value) : toRix(e.value),
        multiplicity: toRix(e.multiplicity),
        vectors: { type: "sequence", values: e.vectors.map((v) => matrixToRix(v, { column: true })) }
      }))
    };
  }],
  ["LeastSquares", ([a, b]) => {
    const out = exactOf(leastSquares4(matrixArg(a, ".shelf.linalg.LeastSquares"), vectorArg(b, ".shelf.linalg.LeastSquares")));
    return matrixToRix(out?.x ?? out, { column: true });
  }],
  ["Pseudoinverse", ([a]) => matrixToRix(exactOf(pseudoinverse2(matrixArg(a, ".shelf.linalg.Pseudoinverse"))))]
]);
export {
  HELPERS
};

//# debugId=456EA4EE39F4717E64756E2164756E21
//# sourceMappingURL=chunk-bj5c2jrz.js.map
