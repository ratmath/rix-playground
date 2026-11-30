import {
  zeros4,
  extrema2,
  PiecewiseFunction2,
  fn2
} from "./chunk-jd3f32ev.js";
import {
  rixString,
  toRix,
  fromRix,
  intervalArg
} from "./chunk-e4ct7nvv.js";

// ../rix-bridge/src/curated/analytic.js
var EVAL = "RATMATH_ANALYTIC_CALL";
var OPTION_NAMES = ["digits", "maxBits", "tolerance", "maxBoxes", "maxMs", "pieces", "maxDepth", "order"];
function options(value) {
  if (!value || value.type !== "map")
    return {};
  const out = {};
  for (const [key, entry] of value.entries) {
    const name = OPTION_NAMES.find((n) => n.toLowerCase() === String(key).toLowerCase()) ?? key;
    const v = fromRix(entry);
    out[name] = typeof v === "object" && v && "numerator" in v && v.denominator === 1n ? Number(v.numerator) : v;
  }
  return out;
}
function handleOf(value, who) {
  const f = value?.__ratmathAnalytic;
  if (!f)
    throw new Error(`${who} expects a function made with .shelf.analytic.Fn`);
  return f;
}
function piecesFromRix(value) {
  const spec = value.__piecewise;
  if (spec.variables.length !== 1)
    throw new Error(".shelf.analytic.Fn takes one-variable piecewise functions");
  if (spec.derivativeOf)
    throw new Error(".shelf.analytic.Fn takes the piecewise literal itself; use .shelf.analytic.Derivative on the result");
  for (const info of spec.integers.values()) {
    if (info.typeText || info.neighbor) {
      throw new Error(`.shelf.analytic.Fn: analytic solves one untyped integer per region; ${info.name}${info.typeText}${info.neighbor ? ` ${info.neighbor.relation} ${info.neighbor.of}` : ""} has no translation`);
    }
  }
  return {
    variable: spec.variables[0],
    pieces: spec.arms.map((arm) => [arm.isDefault ? `${"_"}:${spec.variables[0]}:${"_"}` : arm.regionText, arm.ruleText])
  };
}
function makeHandle(f) {
  const value = {
    type: "lambda",
    params: {
      positional: [{ name: f.variable, holeDefault: null }],
      keyword: [],
      conditionals: [],
      prep: [],
      prepStrict: false,
      metadata: {}
    },
    body: { fn: EVAL, args: [f, { fn: "RETRIEVE", args: [f.variable] }] },
    __closureScopes: [],
    __name: "analytic"
  };
  Object.defineProperty(value, "__ratmathAnalytic", { value: f, enumerable: false });
  if (!(value._ext instanceof Map))
    value._ext = new Map;
  value._ext.set("__type", rixString("AnalyticFunction"));
  return value;
}
function construct(args) {
  const [source, extra] = args;
  if (source?.__ratmathAnalytic)
    return source;
  const opts = {};
  if (extra?.type === "map") {
    const params = {};
    for (const [key, entry] of extra.entries) {
      if (key === "variable")
        opts.variable = fromRix(entry);
      else
        params[key] = fromRix(entry);
    }
    opts.params = params;
  }
  if (source?.__piecewise) {
    const { variable, pieces } = piecesFromRix(source);
    return makeHandle(new PiecewiseFunction2(pieces, { ...opts, variable }));
  }
  if (source?.type !== "string")
    throw new Error('.shelf.analytic.Fn expects formula text such as "sin(x)/x" or a piecewise function');
  return makeHandle(fn2(source.value, opts));
}
var exactOf = (refinement) => toRix(refinement.exact());
var zeroRecord = (z) => toRix({
  kind: z.kind,
  at: z.at ?? { low: z.lo, high: z.hi },
  ...z.value !== undefined ? { value: z.value } : {},
  ...z.unique !== undefined ? { unique: z.unique } : {},
  ...z.multiplicity !== undefined ? { multiplicity: z.multiplicity } : {}
});
var HELPERS = new Map([
  ["Fn", construct],
  ["Value", ([f, x, o]) => exactOf(handleOf(f, ".shelf.analytic.Value").value(fromRix(x), options(o)))],
  ["Range", ([f, i, o]) => exactOf(handleOf(f, ".shelf.analytic.Range").range(intervalArg(i, ".shelf.analytic.Range"), options(o)))],
  ["Integral", ([f, a, b, o]) => exactOf(handleOf(f, ".shelf.analytic.Integral").integral(fromRix(a), fromRix(b), options(o)))],
  ["Derivative", ([f]) => makeHandle(handleOf(f, ".shelf.analytic.Derivative").derivative())],
  ["Zeros", ([f, i, o]) => {
    const g = handleOf(f, ".shelf.analytic.Zeros");
    const { low, high } = intervalArg(i, ".shelf.analytic.Zeros");
    const found = (g instanceof PiecewiseFunction2 ? g.zeros([low, high], options(o)) : zeros4(g, [low, high], options(o))).exact();
    return { type: "sequence", values: found.map(zeroRecord) };
  }],
  ["Extrema", ([f, i, o]) => {
    const g = handleOf(f, ".shelf.analytic.Extrema");
    const { low, high } = intervalArg(i, ".shelf.analytic.Extrema");
    return { type: "sequence", values: extrema2(g, [low, high], options(o)).exact().map(zeroRecord) };
  }],
  ["Breaks", ([f, i, o]) => {
    const g = handleOf(f, ".shelf.analytic.Breaks");
    if (!(g instanceof PiecewiseFunction2))
      throw new Error(".shelf.analytic.Breaks expects a piecewise function");
    const found = g.breaks(intervalArg(i, ".shelf.analytic.Breaks"), options(o)).exact();
    return toRix(found.map((b) => ({ at: b.at, kind: b.kind, value: b.value, left: b.left, right: b.right })));
  }],
  ["Formula", ([f]) => rixString(String(handleOf(f, ".shelf.analytic.Formula")))]
]);
function setup({ registry }) {
  registry.register(EVAL, (args, context, evaluate) => {
    const f = args[0];
    const x = evaluate(args[1]);
    return exactOf(f.value(fromRix(x), {}));
  }, { lazy: true, pure: true, doc: "Certified value of an @ratmath/analytic function handle" });
}
export {
  HELPERS,
  setup
};

//# debugId=9623158073A7EF9A64756E2164756E21
//# sourceMappingURL=chunk-3qny96z0.js.map
