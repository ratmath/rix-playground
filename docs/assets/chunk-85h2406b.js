import {
  graph2,
  region2,
  implicit2
} from "./chunk-6kwdvxp1.js";
import {
  viewport2,
  sceneSVG2,
  scenePGFPlots2,
  sceneTikZ2,
  sceneASCII2
} from "./chunk-99wa91nm.js";
import"./chunk-jd3f32ev.js";
import {
  rixString,
  intervalArg
} from "./chunk-e4ct7nvv.js";
import {
  options
} from "./chunk-jxr9v655.js";
import"./chunk-r4mdgpy0.js";

// ../rix-bridge/src/curated/graphics.js
var OPTION_NAMES = ["width", "height", "format", "cols", "mode", "quick", "axes", "standalone", "color"];
var SCENE_KEYS = new Set(OPTION_NAMES.map((n) => n.toLowerCase()));
function formulas(value, who) {
  const list = value?.type === "sequence" ? value.values : [value];
  return list.map((item) => {
    if (item?.type === "string")
      return item.value;
    if (item?.__ratmathAnalytic)
      return String(item.__ratmathAnalytic);
    throw new Error(`${who} expects formula text such as "sin(x)", a handle from .shelf.analytic.Fn, or a list of them`);
  });
}
var text = (value, who) => {
  if (value?.type !== "string")
    throw new Error(`${who} expects text such as "x + 2y < 3"`);
  return value.value;
};
var asString = (q) => `${q.numerator}/${q.denominator}`;
function viewOf(xr, yr, opts, who) {
  const x = intervalArg(xr, who);
  const y = yr ? intervalArg(yr, who) : x;
  return viewport2({
    x: [asString(x.low), asString(x.high)],
    y: [asString(y.low), asString(y.high)],
    width: opts.width ?? 480,
    height: opts.height ?? 320
  });
}
function split(o) {
  const all = options(o, OPTION_NAMES);
  const scene = {};
  const params = {};
  for (const [key, value] of Object.entries(all)) {
    if (SCENE_KEYS.has(key.toLowerCase()))
      scene[key] = value;
    else
      params[key] = value && typeof value === "object" && "numerator" in value ? asString(value) : value;
  }
  return { scene, params };
}
var frameOf = (job, scene) => scene.quick ? job.quick.value : job.exact();
function render(vp, layers, scene) {
  const axes = scene.axes === undefined ? true : Boolean(scene.axes);
  switch (String(scene.format ?? "svg").toLowerCase()) {
    case "svg":
      return rixString(sceneSVG2(vp, layers, { axes }));
    case "ascii":
    case "text":
      return rixString(sceneASCII2(vp, layers, { axes, cols: scene.cols ?? 72, mode: scene.mode ?? "ascii" }));
    case "tikz":
      return rixString(sceneTikZ2(vp, layers, { axes, standalone: Boolean(scene.standalone) }));
    case "pgfplots":
      return rixString(scenePGFPlots2(vp, layers, { axes, standalone: Boolean(scene.standalone) }));
    default:
      throw new Error(`.graphics: format must be "svg", "ascii", "tikz" or "pgfplots", not "${scene.format}"`);
  }
}
var HELPERS = new Map([
  ["Plot", ([f, xr, yr, o]) => {
    if (yr?.type === "map" && o === undefined)
      [yr, o] = [undefined, yr];
    const { scene, params } = split(o);
    const vp = viewOf(xr, yr, scene, ".shelf.graphics.Plot");
    const layers = formulas(f, ".shelf.graphics.Plot").map((source) => frameOf(graph2(source, params, vp), scene));
    return render(vp, layers, scene);
  }],
  ["Region", ([c, xr, yr, o]) => {
    const { scene, params } = split(o);
    const vp = viewOf(xr, yr, scene, ".shelf.graphics.Region");
    return render(vp, [frameOf(region2(text(c, ".shelf.graphics.Region"), params, vp), scene)], scene);
  }],
  ["Curve", ([c, xr, yr, o]) => {
    const { scene, params } = split(o);
    const vp = viewOf(xr, yr, scene, ".shelf.graphics.Curve");
    return render(vp, [frameOf(implicit2(text(c, ".shelf.graphics.Curve"), params, vp), scene)], scene);
  }]
]);
export {
  HELPERS
};

//# debugId=9B85AAB7928EFD2764756E2164756E21
//# sourceMappingURL=chunk-85h2406b.js.map
