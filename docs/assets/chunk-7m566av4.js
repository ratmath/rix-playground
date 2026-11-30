import {
  Rational,
  RationalInterval
} from "./chunk-mzfj4et8.js";
import {
  pdfTextRuns2,
  pdfContent2,
  scenePDF2,
  rasterize2,
  encodePNG2,
  scenePNG2,
  camera2,
  orbit2,
  spaceViewport2,
  surface2,
  parametricSurface2,
  spaceCurve2,
  points3d2,
  segment3d2,
  arrow3d2,
  tangentPlane2,
  project3d2,
  parameterSteps2,
  animate2,
  animationSVG2,
  animationPNG2,
  toNumber3,
  shapes2,
  path2,
  dot2,
  arrow2,
  text2,
  image2,
  extentOf2,
  figure2,
  figureViewport2,
  figureSVG2,
  figureTikZ2,
  figureASCII2,
  figureSize2,
  figurePDF2,
  figurePNG2,
  framesSVG2,
  framesPNG2,
  rampColor2,
  divergingColor2,
  CATEGORY2,
  graphData2,
  circleLayout2,
  gridLayout2,
  bipartiteLayout2,
  layeredLayout2,
  treeLayout2,
  springLayout2,
  tutteLayout2,
  countCrossings2,
  drawGraph2,
  automatonFigure2,
  kripkeFigure2,
  zeroContour2,
  phasePortrait2,
  solutionFrames2,
  frameAlongCurve2,
  frameFrames2,
  curvatureSurface2,
  equalBox2,
  curveOnSurface2,
  newtonFigure2,
  interpolationFigure2,
  quadratureFigure2,
  stabilityRegion2,
  convergenceFigure2,
  polygonsFigure2,
  solidFigure2,
  stepsFigures2
} from "./chunk-eky9dg1a.js";
import {
  simplestBetween2,
  zerosGenerator2,
  findZeros2,
  zeros2,
  floatZeros2,
  rationalForm2,
  radicalTeX2,
  withAlgebraicForms2,
  featureLabels2,
  denominators2,
  findEndpoints2,
  domainArguments2,
  endpointsGenerator2,
  polesGenerator2,
  extremaGenerator2,
  inflectionsGenerator2,
  findPoles2,
  findHoles2,
  findExtrema2,
  findInflections2,
  intersectionsGenerator2,
  findIntersections2,
  intersections2,
  floatFeatures2,
  featuresGenerator2,
  features2,
  sampleFloat2,
  certifyGraph2,
  graph2,
  parseCondition2,
  atoms2,
  negationFree2,
  dnf3,
  classify3,
  NotConic2,
  conicAtoms2,
  conicType2,
  exactConicRegion2,
  sketchImplicit2,
  sketchRegion2,
  linearPieces2,
  exactLinearRegion2,
  region2,
  implicit2
} from "./chunk-6kwdvxp1.js";
import {
  floorDiv,
  ceilDiv,
  context,
  WHOLE,
  exports_interval,
  toAst2,
  isRationalOnly2,
  constValue,
  compileFloat2,
  compileInterval2,
  compileExact2,
  paramsToRational,
  paramsToFloat,
  paramsToIntervals2,
  logScale2,
  viewport2,
  precisionFor2,
  columnRationals2,
  rowSpan,
  toPixelX,
  toPixelY,
  squareFree2,
  Surd2,
  surd2,
  sqrt3,
  linearForm2,
  Point2,
  Line2,
  Polygon2,
  Circle2,
  point2,
  line2,
  segment2,
  ray2,
  polygon2,
  circle2,
  circumcircle2,
  dist22,
  distance3,
  midpoint2,
  orientation2,
  parallel2,
  perpendicular2,
  bisector2,
  project2,
  reflect2,
  signedArea2,
  isSimple2,
  area2,
  centroid2,
  locate2,
  convexHull2,
  intersect2,
  shade2,
  markerList2,
  drawMarkers2,
  PALETTE2,
  label2,
  texToText2,
  primitives2,
  niceStep2,
  axesPrimitives2,
  paint2,
  drawScene2,
  mountLabels2,
  svgElements2,
  sceneSVG2,
  simplifyPolyline2,
  tikzElements2,
  tikzAxes2,
  scenePGFPlots2,
  sceneTikZ2,
  asciiText2,
  asciiElements2,
  sceneASCII2
} from "./chunk-99wa91nm.js";
import"./chunk-4saseq3h.js";
import"./chunk-zbx4p0p8.js";
import"./chunk-e064wt9f.js";
import {
  num2,
  v2,
  op2,
  call2,
  toRational2,
  FUNCTIONS2,
  CONSTANTS2,
  parse3,
  freeVariables2,
  format2,
  derivative2,
  field2,
  fn2,
  ode2
} from "./chunk-jd3f32ev.js";
import {
  Refinement2,
  live2
} from "./chunk-gbd06bxx.js";
import"./chunk-r4mdgpy0.js";

// ../shelf/graphics/src/curve.js
var asAst = (f) => toAst2(f);
var asViewport = (vp) => vp && vp.f ? vp : viewport2(vp);
function colSpan(ctx, vp, iv) {
  if (!iv)
    return null;
  const W = vp.width;
  const span = vp.xmax.subtract(vp.xmin);
  const colOf = (X) => {
    if (X === -Infinity)
      return -1;
    if (X === Infinity)
      return W;
    const a = vp.xmin.numerator;
    const b = vp.xmin.denominator;
    const num = (X * b - a * ctx.one) * BigInt(W) * span.denominator;
    const den = b * span.numerator * ctx.one;
    const r = floorDiv(num, den);
    if (r < -1n)
      return -1;
    if (r > BigInt(W))
      return W;
    return Number(r);
  };
  let left = colOf(iv.lo);
  let right = colOf(iv.hi);
  if (right < 0 || left >= W)
    return null;
  if (left < 0)
    left = 0;
  if (right >= W)
    right = W - 1;
  return [left, right];
}
function sampleParametric(curve, params, range, vp, { variable = "t", samples } = {}) {
  vp = asViewport(vp);
  const fx = compileFloat2(asAst(curve.x), variable);
  const fy = compileFloat2(asAst(curve.y), variable);
  const p = paramsToFloat(paramsToRational(params));
  const t0 = toRational2(range[0]).toNumber();
  const t1 = toRational2(range[1]).toNumber();
  const n = samples ?? Math.max(600, 2 * (vp.width + vp.height));
  const pts = [];
  const clamp = (q) => Math.max(-1e5, Math.min(1e5, q));
  let pen = false;
  for (let i = 0;i <= n; i++) {
    const t = t0 + (t1 - t0) * i / n;
    const x = fx(t, p);
    const y = fy(t, p);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      if (pen)
        pts.push(NaN, NaN);
      pen = false;
      continue;
    }
    pts.push(clamp(toPixelX(vp, x)), clamp(toPixelY(vp, y)));
    pen = true;
  }
  return { kind: "polyline", points: Float64Array.from(pts), asymptotes: [] };
}
function* certifyParametric(curve, params, range, vp, { variable = "t", maxDepth = 40, maxBoxes = 400000, pieces = 64 } = {}) {
  vp = asViewport(vp);
  const ctx = context(precisionFor2(vp));
  const ex = compileInterval2(asAst(curve.x), variable);
  const ey = compileInterval2(asAst(curve.y), variable);
  const P = paramsToIntervals2(ctx, paramsToRational(params));
  const W = vp.width;
  const H = vp.height;
  const lit = new Uint8Array(W * H);
  const a = toRational2(range[0]);
  const b = toRational2(range[1]);
  if (!a.lessThan(b))
    throw new RangeError("a parametric curve needs a parameter range [t0, t1] with t0 < t1");
  const lo = floorDiv(a.numerator << ctx.K, a.denominator);
  const hi = ceilDiv(b.numerator << ctx.K, b.denominator);
  const stack = [];
  for (let i = pieces - 1;i >= 0; i--) {
    const l = lo + (hi - lo) * BigInt(i) / BigInt(pieces);
    const h = lo + (hi - lo) * BigInt(i + 1) / BigInt(pieces);
    stack.push([l, h, 0, i]);
  }
  let boxes = 0;
  let tight = true;
  let done = 0;
  const light = (cs, rs) => {
    for (let i = cs[0];i <= cs[1]; i++)
      for (let j = rs[0];j <= rs[1]; j++)
        lit[j * W + i] = 1;
  };
  while (stack.length) {
    const [l, h, depth, piece] = stack.pop();
    if (depth === 0 && piece > done) {
      done = piece;
      yield { done, of: pieces, step: "curve" };
    }
    boxes++;
    const T = { lo: l, hi: h };
    let X = null;
    let Y = null;
    try {
      X = ex(ctx, T, P);
      Y = X && ey(ctx, T, P);
    } catch (e) {
      if (!(e instanceof RangeError))
        throw e;
      X = Y = WHOLE;
    }
    if (!X || !Y)
      continue;
    const cs = colSpan(ctx, vp, X);
    const rs = cs && rowSpan(ctx, vp, Y);
    if (!cs || !rs)
      continue;
    const small = cs[1] - cs[0] <= 1 && rs[1] - rs[0] <= 1;
    const atEnd = depth >= maxDepth || h - l <= 1n || boxes >= maxBoxes;
    if (small || atEnd) {
      if (!small)
        tight = false;
      light(cs, rs);
      continue;
    }
    const m = l + h >> 1n;
    stack.push([m, h, depth + 1, piece], [l, m, depth + 1, piece]);
  }
  const columns = new Array(W);
  for (let i = 0;i < W; i++) {
    const s = [];
    let j = 0;
    while (j < H) {
      if (!lit[j * W + i]) {
        j++;
        continue;
      }
      const top = j;
      while (j < H && lit[j * W + i])
        j++;
      s.push(top, j - 1);
    }
    columns[i] = s.length ? s : undefined;
  }
  return {
    value: { kind: "cells", width: W, height: H, columns, tight, complete: true, evaluations: boxes, asymptotes: [], holes: [], undefined: [] },
    via: "interval-boxes"
  };
}
function parametric(curve, params, range, vp, options = {}) {
  const c = { x: asAst(curve.x), y: asAst(curve.y) };
  const view = asViewport(vp);
  return new Refinement2(() => ({ value: sampleParametric(c, params, range, view, options), trust: "rough" }), () => certifyParametric(c, params, range, view, options));
}
function polar(r, params, range, vp, options = {}) {
  const name = options.variable ?? "t";
  const R = asAst(r);
  return parametric({ x: op2("*", R, call2("cos", v2(name))), y: op2("*", R, call2("sin", v2(name))) }, params, range, vp, { ...options, variable: name });
}

// ../shelf/graphics/src/data.js
var asAst2 = (f) => toAst2(f);
var asViewport2 = (vp) => vp && vp.f ? vp : viewport2(vp);
var numberOf = (x) => typeof x === "number" ? x : toRational2(x).toNumber();
function pairs(data) {
  const out = new Float64Array(data.length * 2);
  data.forEach((d, i) => {
    const [x, y] = Array.isArray(d) ? d : [d.x, d.y];
    out[2 * i] = numberOf(x);
    out[2 * i + 1] = numberOf(y);
  });
  return out;
}
function scatter(data, { join = false } = {}) {
  return { kind: "points", data: pairs(data), join };
}
function bars(data, { width, baseline = 0 } = {}) {
  const p = pairs(data);
  const xs = [];
  for (let i = 0;i < p.length; i += 2)
    xs.push(p[i]);
  const sorted = [...xs].sort((a, b) => a - b);
  let gap = Infinity;
  for (let i = 1;i < sorted.length; i++)
    if (sorted[i] > sorted[i - 1])
      gap = Math.min(gap, sorted[i] - sorted[i - 1]);
  const w = width !== undefined ? numberOf(width) : Number.isFinite(gap) ? 0.8 * gap : 1;
  const rects = new Float64Array(p.length * 2);
  for (let i = 0;i < p.length; i += 2)
    rects.set([p[i] - w / 2, p[i] + w / 2, baseline, p[i + 1]], 2 * i);
  return { kind: "bars", bars: rects };
}
function histogram(values, { bins = 10, range, density = false } = {}) {
  const v = values.map(numberOf);
  const lo = range ? numberOf(range[0]) : Math.min(...v);
  let hi = range ? numberOf(range[1]) : Math.max(...v);
  if (!(hi > lo))
    hi = lo + 1;
  const counts = new Array(bins).fill(0);
  let used = 0;
  for (const x of v) {
    if (x < lo || x > hi)
      continue;
    counts[Math.min(bins - 1, Math.floor((x - lo) / (hi - lo) * bins))]++;
    used++;
  }
  const w = (hi - lo) / bins;
  const edges = Array.from({ length: bins + 1 }, (_, i) => lo + i * w);
  const rects = new Float64Array(bins * 4);
  counts.forEach((c, i) => rects.set([edges[i], edges[i + 1], 0, density && used ? c / (used * w) : c], 4 * i));
  return { kind: "bars", bars: rects, edges, counts };
}
function slopeField(f, params, vp, { spacing = 24, length = 0.6, variables = ["x", "y"] } = {}) {
  vp = asViewport2(vp);
  const [xn, yn] = variables;
  const fn = compileFloat2(asAst2(f), xn);
  const p = { ...paramsToFloat(paramsToRational(params)) };
  const nx = Math.max(1, Math.floor(vp.width / spacing));
  const ny = Math.max(1, Math.floor(vp.height / spacing));
  const half = spacing * length / 2;
  const out = [];
  for (let i = 0;i < nx; i++) {
    for (let j = 0;j < ny; j++) {
      const px = (i + 0.5) * vp.width / nx;
      const py = (j + 0.5) * vp.height / ny;
      const x = vp.f.xmin + px * vp.f.dx;
      const y = vp.f.ymax - py * vp.f.dy;
      p[yn] = y;
      const m = fn(x, p);
      if (Number.isNaN(m))
        continue;
      let ux = 1;
      let uy = Number.isFinite(m) ? -m * vp.f.dx / vp.f.dy : -1;
      if (!Number.isFinite(m))
        ux = 0;
      const n = Math.hypot(ux, uy);
      ux = ux / n * half;
      uy = uy / n * half;
      const wx = (q) => vp.f.xmin + q * vp.f.dx;
      const wy = (q) => vp.f.ymax - q * vp.f.dy;
      out.push(wx(px - ux), wy(py - uy), wx(px + ux), wy(py + uy));
    }
  }
  return { kind: "segments", segments: Float64Array.from(out) };
}
function solutionCurve(spec, vp) {
  const view = asViewport2(vp);
  const job = ode2.solve({ t0: 0, ...spec });
  return new Refinement2(() => {
    const q = job.quick.value;
    const pts = [];
    if (q)
      for (let i = 0;i < q.t.length; i++)
        pts.push(toPixelX(view, q.t[i]), Math.max(-1e5, Math.min(1e5, toPixelY(view, q.y[i]))));
    return { value: { kind: "polyline", points: Float64Array.from(pts), asymptotes: [] }, trust: "rough" };
  }, function* () {
    const sol = job.exact();
    const ctx = context(precisionFor2(view));
    const columns = new Array(view.width);
    const lo = sol.t0.lessThan(sol.t1) ? sol.t0 : sol.t1;
    const hi = sol.t0.lessThan(sol.t1) ? sol.t1 : sol.t0;
    for (let i = 0;i < view.width; i++) {
      const [ca, cb] = columnRationals2(view, i);
      const a = ca.lessThan(lo) ? lo : ca;
      const b = cb.greaterThan(hi) ? hi : cb;
      if (a.greaterThan(b))
        continue;
      const piece = sol.at(a.equals(b) ? a : new RationalInterval(a, b));
      const iv = { lo: floorDiv(piece.low.numerator << ctx.K, piece.low.denominator), hi: ceilDiv(piece.high.numerator << ctx.K, piece.high.denominator) };
      const span = rowSpan(ctx, view, iv);
      if (span)
        columns[i] = span;
      if (i % 16 === 0)
        yield { done: i, of: view.width, step: "column" };
    }
    return {
      value: { kind: "cells", width: view.width, height: view.height, columns, tight: true, complete: sol.complete, reason: sol.reason ?? null, asymptotes: [], holes: [], undefined: [], final: sol.complete ? sol.final : null },
      via: "validated-ode"
    };
  });
}

// ../shelf/graphics/src/describe.js
var minus = (s) => s.replace(/^-/, "−");
function say(q, digits) {
  if (q === undefined || q === null)
    return "unknown";
  if (typeof q !== "number") {
    if (q.denominator <= 1000n && q.numerator.toString().length <= 6)
      return minus(q.toString());
    q = q.toNumber();
  }
  if (q === 0)
    return "0";
  return minus(String(Number(q.toPrecision(digits))));
}
var closed = (alg, digits) => `${alg.text} (about ${say(alg.value.toNumber(), digits)})`;
var xOf = (r, digits) => r.at ? say(r.at, digits) : r.algebraic?.closedForm ? closed(r.algebraic, digits) : say((r.lo.toNumber() + r.hi.toNumber()) / 2, digits);
function yOf(r, digits) {
  if (r.value)
    return say(r.value, digits);
  if (r.valueAlgebraic?.closedForm)
    return closed(r.valueAlgebraic, digits);
  if (!r.valueLo || !r.valueHi)
    return null;
  const lo = r.valueLo.toNumber();
  const hi = r.valueHi.toNumber();
  return lo <= 0 && hi >= 0 ? "0" : say((lo + hi) / 2, digits);
}
var near = (r) => r.at || r.algebraic?.closedForm ? "at" : "near";
function list(items, max) {
  const shown = items.slice(0, max);
  const rest = items.length - shown.length;
  const text = shown.length <= 1 ? shown.join("") : `${shown.slice(0, -1).join(", ")}${rest ? ", " : " and "}${shown[shown.length - 1]}`;
  return rest ? `${text} and ${rest} more` : text;
}
var count = (n, one, many) => n === 1 ? `one ${one}` : `${n} ${many}`;
function describeFeatures(f, range, feats, { digits = 4, max = 6, variable = "x" } = {}) {
  const ast = toAst2(f);
  const [a, b] = range.map((t) => say(toRational2(t), digits));
  const out = [`Graph of y = ${format2(ast)} for ${variable} from ${a} to ${b}.`];
  const zeros = feats.zeros ?? [];
  const everywhere = zeros.filter((z) => z.kind === "everywhere");
  const proven = zeros.filter((z) => z.kind === "exact" || z.kind === "sign-change" || z.kind === "isolated");
  const unsure = zeros.filter((z) => z.kind === "possible");
  if (everywhere.length)
    out.push(`It is zero on all of ${everywhere.map((z) => `${say(z.lo, digits)} to ${say(z.hi, digits)}`).join(", ")}.`);
  else if (proven.length) {
    const exact = proven.every((z) => z.at);
    out.push(`It meets the ${variable}-axis ${proven.length === 1 ? "once" : `${proven.length} times`}, ${exact ? "at" : "near"} ${variable} = ${list(proven.map((z) => xOf(z, digits)), max)}.`);
  } else if (!unsure.length)
    out.push(`It does not meet the ${variable}-axis.`);
  if (unsure.length)
    out.push(`${count(unsure.length, "possible zero", "possible zeros")} could not be decided, near ${variable} = ${list(unsure.map((z) => xOf(z, digits)), max)}.`);
  const poles = feats.poles ?? [];
  if (poles.length)
    out.push(`It has ${count(poles.length, "vertical asymptote", "vertical asymptotes")}, ${poles.every((p) => p.at) ? "at" : "near"} ${variable} = ${list(poles.map((p) => xOf(p, digits)), max)}.`);
  for (const h of (feats.holes ?? []).slice(0, max)) {
    const y = yOf(h, digits);
    out.push(`It has a hole ${near(h)} ${variable} = ${xOf(h, digits)}${y ? `, where the value would be ${y}` : ""}.`);
  }
  const undef = feats.undefined ?? [];
  if (undef.length)
    out.push(`It is not defined ${undef.every((p) => p.at) ? "at" : "near"} ${variable} = ${list(undef.map((p) => xOf(p, digits)), max)}, without a vertical asymptote there.`);
  const point = (r) => {
    const y = yOf(r, digits);
    return y === null ? `${variable} = ${xOf(r, digits)}` : `(${xOf(r, digits)}, ${y})`;
  };
  const ex = feats.extrema ?? [];
  const maxima = ex.filter((e) => e.kind === "max");
  const minima = ex.filter((e) => e.kind === "min");
  if (maxima.length)
    out.push(`It has ${count(maxima.length, "local maximum", "local maxima")}, ${maxima.every((e) => e.at) ? "at" : "near"} ${list(maxima.map(point), max)}.`);
  if (minima.length)
    out.push(`It has ${count(minima.length, "local minimum", "local minima")}, ${minima.every((e) => e.at) ? "at" : "near"} ${list(minima.map(point), max)}.`);
  if (!maxima.length && !minima.length && !ex.length)
    out.push("It has no local maximum or minimum inside the range.");
  const infl = (feats.inflections ?? []).filter((i) => i.kind === "inflection");
  if (infl.length)
    out.push(`It changes the way it bends at ${count(infl.length, "inflection point", "inflection points")}, ${infl.every((e) => e.at) ? "at" : "near"} ${list(infl.map(point), max)}.`);
  for (const e of (feats.endpoints ?? []).slice(0, max)) {
    const where = `${variable} = ${xOf(e, digits)}`;
    if (e.side === "isolated")
      out.push(`It is defined at the single point ${where}.`);
    else
      out.push(`It is only defined to the ${e.side} of ${where}, ${e.included ? "which is included" : "which is not included"}.`);
  }
  return out.join(" ");
}
function describe(f, params, range, options = {}) {
  const ast = toAst2(f);
  return describeFeatures(ast, range, features2(ast, params, range, options).exact(), options);
}

// ../shelf/graphics/src/render/canvas.js
function drawCanvas(ctx2d, value, { color = "#2563eb", lineWidth = 2, scale = 1, cellAlpha = 1, asymptoteColor = color } = {}) {
  if (!value)
    return;
  drawGraph(ctx2d, value, { color, lineWidth, scale, cellAlpha });
  drawAsymptotes(ctx2d, value, { color: asymptoteColor, scale });
}
function drawAsymptotes(ctx2d, value, { color = "#2563eb", scale = 1 } = {}) {
  const list = value.asymptotes;
  if (!list || !list.length)
    return;
  const h = (value.height ?? ctx2d.canvas.height / scale) * scale;
  ctx2d.save();
  ctx2d.strokeStyle = color;
  for (const a of list) {
    const x = Math.round(a.px * scale) + 0.5;
    ctx2d.lineWidth = Math.max(1, scale);
    ctx2d.globalAlpha = a.certain ? 0.9 : 0.45;
    ctx2d.setLineDash(a.certain ? [6 * scale, 4 * scale] : [2 * scale, 4 * scale]);
    ctx2d.beginPath();
    ctx2d.moveTo(x, 0);
    ctx2d.lineTo(x, h);
    ctx2d.stroke();
  }
  ctx2d.restore();
}
function drawGraph(ctx2d, value, { color, lineWidth, scale, cellAlpha }) {
  if (value.kind === "polyline") {
    const p = value.points;
    ctx2d.save();
    ctx2d.strokeStyle = color;
    ctx2d.lineWidth = lineWidth * scale;
    ctx2d.lineJoin = "round";
    ctx2d.lineCap = "round";
    ctx2d.beginPath();
    let pen = false;
    for (let i = 0;i < p.length; i += 2) {
      const x = p[i];
      const y = p[i + 1];
      if (Number.isNaN(x)) {
        pen = false;
        continue;
      }
      if (pen)
        ctx2d.lineTo(x * scale, y * scale);
      else
        ctx2d.moveTo(x * scale, y * scale);
      pen = true;
    }
    ctx2d.stroke();
    ctx2d.restore();
    return;
  }
  if (value.kind === "cells") {
    ctx2d.save();
    ctx2d.fillStyle = color;
    ctx2d.globalAlpha = cellAlpha;
    const cols = value.columns;
    const colsOf = (list) => new Set(list.flatMap((a) => {
      const c = Math.floor(a.px);
      return Math.abs(a.px - Math.round(a.px)) < 0.000000001 ? [Math.round(a.px) - 1, Math.round(a.px)] : [c];
    }));
    const poleCols = colsOf((value.asymptotes ?? []).filter((a) => a.certain));
    const holeCols = colsOf(value.holes ?? []);
    for (let i = 0;i < cols.length; i++) {
      const s = cols[i];
      if (!s)
        continue;
      const faint = holeCols.has(i) || poleCols.has(i) && s.length === 2 && s[1] - s[0] + 1 >= value.height;
      ctx2d.globalAlpha = faint ? cellAlpha * 0.2 : cellAlpha;
      for (let j = 0;j < s.length; j += 2) {
        ctx2d.fillRect(i * scale, s[j] * scale, scale, (s[j + 1] - s[j] + 1) * scale);
      }
    }
    ctx2d.restore();
  }
}

// ../shelf/graphics/src/render/svg.js
function toSVG(value, { width = value.width, height = value.height, color = "#2563eb", lineWidth = 2, background } = {}) {
  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`];
  if (background)
    parts.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  if (value.kind === "polyline") {
    let d = "";
    let pen = false;
    const p = value.points;
    for (let i = 0;i < p.length; i += 2) {
      if (Number.isNaN(p[i])) {
        pen = false;
        continue;
      }
      d += `${pen ? "L" : "M"}${round(p[i])} ${round(p[i + 1])}`;
      pen = true;
    }
    parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${lineWidth}" stroke-linejoin="round" stroke-linecap="round"/>`);
  } else if (value.kind === "cells") {
    let d = "";
    value.columns.forEach((s, i) => {
      if (!s)
        return;
      for (let j = 0;j < s.length; j += 2)
        d += `M${i} ${s[j]}h1v${s[j + 1] - s[j] + 1}h-1z`;
    });
    parts.push(`<path d="${d}" fill="${color}" shape-rendering="crispEdges"/>`);
  }
  for (const a of value.asymptotes ?? []) {
    const x = Math.round(a.px * 100) / 100;
    parts.push(`<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="${color}" stroke-width="1" stroke-dasharray="${a.certain ? "6 4" : "2 4"}" opacity="${a.certain ? 0.9 : 0.45}"/>`);
  }
  parts.push("</svg>");
  return parts.join("");
}
function round(v) {
  return Math.round(v * 100) / 100;
}

// ../shelf/graphics/src/calculus.js
var asViewport3 = (vp) => vp && vp.f ? vp : viewport2(vp);
var mid = (x) => x instanceof RationalInterval ? x.low.add(x.high).divide(new Rational(2n)) : x;
var isPoint = (x) => !(x instanceof RationalInterval) || x.low.equals(x.high);
var collapse = (x) => x instanceof RationalInterval && x.low.equals(x.high) ? x.low : x;
var two = new Rational(2n);
function nearRational(x) {
  const scaled = Math.round(x * 2 ** 40);
  return new Rational(BigInt(scaled), 1n << 40n);
}
function endValue(x, params) {
  if (x instanceof Rational)
    return { exact: x, float: x.toNumber() };
  if (typeof x === "string" && /[a-z]/i.test(x)) {
    const ast = toAst2(x);
    const c = constValue(ast);
    if (c)
      return { exact: c, float: c.toNumber() };
    return { exact: null, float: compileFloat2(ast)(0, paramsToFloat(paramsToRational(params))), ast };
  }
  const q = toRational2(x);
  return { exact: q, float: q.toNumber() };
}
function exactOrEnclosed(f, x, variable, params, digits) {
  const rp = paramsToRational(params);
  const exact = compileExact2(f.ast, variable);
  if (exact) {
    const y = exact(x, rp);
    if (y)
      return y;
  }
  return collapse(f.value(x, { digits }).exact());
}
function tangent(f, x0, params = {}, { digits = 12, variable = "x" } = {}) {
  const F = fn2(toAst2(f), { variable, params });
  const x = toRational2(x0);
  const value = exactOrEnclosed(F, x, variable, params, digits);
  const slope = exactOrEnclosed(F.derivative(), x, variable, params, digits);
  const exact = isPoint(value) && isPoint(slope);
  const y = mid(value);
  const m = mid(slope);
  const P = point2(x, y);
  const L = line2(P, point2(x.add(new Rational(1n)), y.add(m)));
  const fmt = (q) => exact ? q.toString() : q.toNumber().toPrecision(6).replace(/\.?0+$/, "");
  const b = y.subtract(m.multiply(x));
  const one = new Rational(1n);
  const mx = m.numerator === 0n ? "" : m.equals(one) ? variable : m.equals(one.negate()) ? `-${variable}` : `${fmt(m)}${m.denominator === 1n || !exact ? "" : "·"}${variable}`;
  const tail = b.numerator === 0n ? "" : mx ? ` ${b.numerator < 0n ? "-" : "+"} ${fmt(b.abs())}` : fmt(b);
  const equation = `y = ${mx || tail ? mx + tail : "0"}`;
  return { x, value, slope, exact, point: P, line: L, equation, layers: [L, P] };
}
function secant(f, a, b, params = {}, { digits = 12, variable = "x" } = {}) {
  const F = fn2(toAst2(f), { variable, params });
  const xa = toRational2(a);
  const xb = toRational2(b);
  if (xa.equals(xb))
    throw new RangeError("a secant needs two different points");
  const ya = exactOrEnclosed(F, xa, variable, params, digits);
  const yb = exactOrEnclosed(F, xb, variable, params, digits);
  const exact = isPoint(ya) && isPoint(yb);
  const A = point2(xa, mid(ya));
  const B = point2(xb, mid(yb));
  const run = xb.subtract(xa);
  const slope = exact ? yb.subtract(ya).divide(run) : new RationalInterval(asInterval(yb).low.subtract(asInterval(ya).high).divide(run), asInterval(yb).high.subtract(asInterval(ya).low).divide(run));
  return { slope: run.numerator < 0n && !exact ? new RationalInterval(slope.high, slope.low) : slope, exact, points: [A, B], line: line2(A, B), layers: [line2(A, B), A, B] };
}
var asInterval = (x) => x instanceof RationalInterval ? x : new RationalInterval(x, x);
function shadeBetween(fa, ga, p, a, b, vp, samples) {
  const lo = Math.max(Math.min(a, b), vp.f.xmin);
  const hi = Math.min(Math.max(a, b), vp.f.xmax);
  const above = [];
  const below = [];
  if (!(hi > lo))
    return { above, below };
  const n = Math.max(8, samples);
  const clampY = (y) => Math.max(vp.f.ymin - 10 * (vp.f.ymax - vp.f.ymin), Math.min(vp.f.ymax + 10 * (vp.f.ymax - vp.f.ymin), y));
  let top = [];
  let bottom = [];
  let sign = 0;
  const flush = () => {
    if (top.length >= 2) {
      const poly = [];
      for (const [x, y] of top)
        poly.push(x, clampY(y));
      for (let i = bottom.length - 1;i >= 0; i -= 1)
        poly.push(bottom[i][0], clampY(bottom[i][1]));
      (sign >= 0 ? above : below).push(Float64Array.from(poly));
    }
    top = [];
    bottom = [];
  };
  let prev = null;
  for (let i = 0;i <= n; i += 1) {
    const x = lo + (hi - lo) * i / n;
    const yf = fa(x, p);
    const yg = ga(x, p);
    if (!Number.isFinite(yf) || !Number.isFinite(yg)) {
      flush();
      prev = null;
      sign = 0;
      continue;
    }
    const s = Math.sign(yf - yg);
    if (prev && s !== 0 && sign !== 0 && s !== sign) {
      const t = (prev.yf - prev.yg) / (prev.yf - prev.yg - (yf - yg));
      const xc = prev.x + t * (x - prev.x);
      const yc = prev.yf + t * (yf - prev.yf);
      top.push([xc, yc]);
      bottom.push([xc, yc]);
      flush();
      top.push([xc, yc]);
      bottom.push([xc, yc]);
    }
    if (s !== 0)
      sign = s;
    top.push([x, yf]);
    bottom.push([x, yg]);
    prev = { x, yf, yg };
  }
  flush();
  return { above, below };
}
function floatIntegral(h, p, a, b) {
  const n = 256;
  let s = 0;
  for (let i = 0;i <= n; i += 1) {
    const y = h(a + (b - a) * i / n, p);
    if (!Number.isFinite(y))
      return NaN;
    s += y * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
  }
  return s * (b - a) / (3 * n);
}
function areaBetween(f, g, [a, b], params = {}, vp, { digits = 10, variable = "x", samples } = {}) {
  const view = asViewport3(vp);
  const fAst = toAst2(f);
  const gAst = toAst2(g);
  const diff = isZeroAst(gAst) ? fAst : op2("-", fAst, gAst);
  const fa = compileFloat2(fAst, variable);
  const ga = compileFloat2(gAst, variable);
  const ha = compileFloat2(diff, variable);
  const p = paramsToFloat(paramsToRational(params));
  const inf = (x) => typeof x === "string" && /^[+-]?(inf|infinity|∞)$/i.test(x.trim());
  const A = inf(a) ? { exact: null, float: /^-/.test(a.trim()) ? -Infinity : Infinity, infinite: true } : endValue(a, params);
  const B = inf(b) ? { exact: null, float: /^-/.test(b.trim()) ? -Infinity : Infinity, infinite: true } : endValue(b, params);
  const shading = (n) => shadeBetween(fa, ga, p, A.float, B.float, view, n);
  const frame = (n, integral, extra = {}) => ({ kind: "area", ...shading(n), from: A.float, to: B.float, integral, ...extra });
  return new Refinement2(() => {
    const lo = Math.max(-1000, A.float);
    const hi = Math.min(1000, B.float);
    return { value: frame(Math.ceil(view.width / 2), floatIntegral(ha, p, lo, hi)), trust: "rough" };
  }, function* () {
    yield { done: 0, of: 1, step: "integral" };
    const F = fn2(diff, { variable, params });
    let slack = new Rational(0n);
    const end = (E) => {
      if (E.infinite)
        return E.float < 0 ? "-inf" : "inf";
      if (E.exact)
        return E.exact;
      const iv = fn2(E.ast, { params }).value(0, { digits: digits + 6 }).exact();
      const m = mid(iv);
      if (!isPoint(iv)) {
        const r = F.range(iv, { digits: 3 }).exact();
        const top = r.low.abs().greaterThan(r.high.abs()) ? r.low.abs() : r.high.abs();
        slack = slack.add(top.multiply(iv.high.subtract(iv.low)).divide(two));
      }
      return m;
    };
    const ea = end(A);
    const eb = end(B);
    let integral;
    let improper = Boolean(A.infinite || B.infinite);
    if (!improper) {
      try {
        integral = F.integral(ea, eb, { digits }).exact();
      } catch (e) {
        if (e?.name !== "AnalyticError")
          throw e;
        improper = true;
      }
    }
    if (improper)
      integral = F.improperIntegral(ea, eb, { digits }).exact();
    if (integral instanceof RationalInterval || integral instanceof Rational) {
      const iv = asInterval(integral);
      integral = collapse(new RationalInterval(iv.low.subtract(slack), iv.high.add(slack)));
    }
    return { value: frame(view.width * 2, integral, { improper, certified: true }), via: improper ? "improper-integral" : "taylor-models" };
  });
}
var isZeroAst = (ast) => ast.type === "num" && ast.value.numerator === 0n;
var areaUnder = (f, interval, params, vp, options) => areaBetween(f, num2(0), interval, params, vp, options);
function riemannSum(f, [a, b], n, params = {}, { rule = "midpoint", variable = "x" } = {}) {
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError("riemannSum needs a whole number of pieces");
  const ast = toAst2(f);
  const xa = toRational2(a);
  const xb = toRational2(b);
  const h = xb.subtract(xa).divide(new Rational(BigInt(n)));
  const rp = paramsToRational(params);
  const exactFn = compileExact2(ast, variable);
  const floatFn = compileFloat2(ast, variable);
  const fp = paramsToFloat(rp);
  let exact = Boolean(exactFn);
  const at = (x) => {
    if (exact) {
      const y = exactFn(x, rp);
      if (y)
        return y;
      exact = false;
    }
    return null;
  };
  const xs = Array.from({ length: n + 1 }, (_, i) => xa.add(h.multiply(new Rational(BigInt(i)))));
  const heights = [];
  const frame = { rule, n, width: h };
  if (rule === "trapezoid") {
    const ys = xs.map((x) => at(x));
    const yf = xs.map((x, i) => exact && ys[i] ? ys[i].toNumber() : floatFn(x.toNumber(), fp));
    const polys = [];
    for (let i = 0;i < n; i += 1)
      polys.push(Float64Array.from([xs[i].toNumber(), 0, xs[i].toNumber(), yf[i], xs[i + 1].toNumber(), yf[i + 1], xs[i + 1].toNumber(), 0]));
    let sum;
    if (exact) {
      sum = new Rational(0n);
      for (let i = 0;i < n; i += 1)
        sum = sum.add(ys[i].add(ys[i + 1]));
      sum = sum.multiply(h).divide(two);
    } else {
      sum = 0;
      for (let i = 0;i < n; i += 1)
        sum += (yf[i] + yf[i + 1]) * h.toNumber() / 2;
    }
    return { kind: "area", above: polys, below: [], outline: true, sum, exact, ...frame };
  }
  const bars = new Float64Array(4 * n);
  let sum = exact ? new Rational(0n) : 0;
  const floatSum = [];
  for (let i = 0;i < n; i += 1) {
    let y;
    let yNum;
    if (rule === "lower" || rule === "upper") {
      exact = false;
      const x0 = xs[i].toNumber();
      const x1 = xs[i + 1].toNumber();
      yNum = rule === "lower" ? Infinity : -Infinity;
      for (let k = 0;k <= 32; k += 1) {
        const t = floatFn(x0 + (x1 - x0) * k / 32, fp);
        yNum = rule === "lower" ? Math.min(yNum, t) : Math.max(yNum, t);
      }
    } else {
      const x = rule === "left" ? xs[i] : rule === "right" ? xs[i + 1] : rule === "midpoint" ? xs[i].add(xs[i + 1]).divide(two) : null;
      if (!x)
        throw new RangeError(`unknown rule ${rule}`);
      y = at(x);
      yNum = y ? y.toNumber() : floatFn(x.toNumber(), fp);
    }
    heights.push(y ?? yNum);
    floatSum.push(yNum);
    bars.set([xs[i].toNumber(), xs[i + 1].toNumber(), 0, yNum], 4 * i);
  }
  if (exact) {
    for (const y of heights)
      sum = sum.add(y);
    sum = sum.multiply(h);
  } else
    sum = floatSum.reduce((s, y) => s + y, 0) * h.toNumber();
  return { kind: "bars", bars, sum, exact, heights, ...frame };
}
function taylorPolynomial(f, c, n = 3, params = {}, { variable = "x", digits = 20 } = {}) {
  const F = fn2(toAst2(f), { variable, params });
  const centre = toRational2(c);
  const coefficients = F.taylor(centre, n, { digits }).map(collapse);
  const exact = coefficients.every(isPoint);
  const X = centre.numerator === 0n ? v2(variable) : op2("-", v2(variable), num2(centre));
  let ast = null;
  coefficients.forEach((ck, k) => {
    const m = isPoint(ck) ? mid(ck) : simplestBetween2(ck.low, ck.high);
    if (m.numerator === 0n)
      return;
    const term = k === 0 ? num2(m) : op2("*", num2(m), k === 1 ? X : op2("^", X, num2(k)));
    ast = ast ? op2("+", ast, term) : term;
  });
  ast ??= num2(0);
  return { coefficients, exact, centre, degree: n, ast, expression: format2(ast) };
}
function vectorField([P, Q], params = {}, vp, { spacing = 32, length = 0.85, normalize = false, variables = ["x", "y"] } = {}) {
  const view = asViewport3(vp);
  const [xn, yn] = variables;
  const pf = compileFloat2(toAst2(P), xn);
  const qf = compileFloat2(toAst2(Q), xn);
  const p = { ...paramsToFloat(paramsToRational(params)) };
  const nx = Math.max(1, Math.floor(view.width / spacing));
  const ny = Math.max(1, Math.floor(view.height / spacing));
  const raw = [];
  let longest = 0;
  for (let i = 0;i < nx; i += 1) {
    for (let j = 0;j < ny; j += 1) {
      const x = view.f.xmin + (i + 0.5) / nx * (view.f.xmax - view.f.xmin);
      const y = view.f.ymin + (j + 0.5) / ny * (view.f.ymax - view.f.ymin);
      p[yn] = y;
      const u = pf(x, p) / view.f.dx;
      const w = qf(x, p) / view.f.dy;
      const len = Math.hypot(u, w);
      if (!Number.isFinite(len) || len === 0)
        continue;
      raw.push([x, y, u, w, len]);
      longest = Math.max(longest, len);
    }
  }
  const out = [];
  const magnitudes = [];
  for (const [x, y, u, w, len] of raw) {
    const scale = spacing * length * (normalize ? 1 / len : 1 / longest) / 2;
    out.push(x - u * scale * view.f.dx, y - w * scale * view.f.dy, x + u * scale * view.f.dx, y + w * scale * view.f.dy);
    magnitudes.push(len / longest);
  }
  return { kind: "arrows", segments: Float64Array.from(out), magnitudes };
}
function gradientField(F, params, vp, options = {}) {
  const [xn, yn] = options.variables ?? ["x", "y"];
  const ast = toAst2(F);
  return vectorField([derivative2(ast, xn), derivative2(ast, yn)], params, vp, options);
}
function gradientAt(F, at, params = {}, { variables = ["x", "y"], digits = 12, scale = 1 } = {}) {
  const fld = field2(toAst2(F), variables, { params });
  const x = toRational2(at[0]);
  const y = toRational2(at[1]);
  const j = fld.jet([x, y], { digits, order: 1 });
  if (!j.gradient)
    throw new RangeError("the function is not differentiable there");
  const gradient = j.gradient.map(collapse);
  const value = collapse(j.value);
  const exact = gradient.every(isPoint);
  const [gx, gy] = gradient.map((g) => mid(g).toNumber());
  const P = point2(x, y);
  const layers = [P];
  const arrow = { kind: "arrows", segments: Float64Array.from([x.toNumber(), y.toNumber(), x.toNumber() + gx * scale, y.toNumber() + gy * scale]), magnitudes: [1] };
  layers.push(arrow);
  let level = null;
  if (gx !== 0 || gy !== 0) {
    const [mx, my] = gradient.map(mid);
    level = line2(P, point2(x.subtract(exact ? my : nearRational(gy)), y.add(exact ? mx : nearRational(gx))));
    layers.push(level);
  }
  return { point: P, value, gradient, exact, arrow, level, layers };
}
function contours(F, levels, params = {}, vp, options = {}) {
  const ast = toAst2(F);
  return levels.map((c) => {
    const level = toRational2(c);
    return { level, curve: implicit2({ op: "cmp", rel: "=", F: level.numerator === 0n ? ast : op2("-", ast, num2(level)), text: `${format2(ast)} = ${level}` }, params, vp, options) };
  });
}

// ../shelf/graphics/src/charts.js
var num = toNumber3;
var fmt = (v, d = 4) => String(Number(Number(v).toPrecision(d)));
var pad = ([a, b], m = 0.06) => {
  const w = b - a || 1;
  return [a - w * m, b + w * m];
};
var asNumbers = (values) => values.map(num).filter(Number.isFinite);
function legend(entries, X, Y, { corner = "nw" } = {}) {
  const w = X[1] - X[0];
  const h = Y[1] - Y[0];
  const right = corner.includes("e");
  const x = right ? X[1] - 0.3 * w : X[0] + 0.03 * w;
  const out = [];
  entries.forEach((e, i) => {
    const y = Y[1] - (0.06 + 0.07 * i) * h;
    if (e.kind === "box")
      out.push(path2([[x, y - 0.015 * h], [x + 0.04 * w, y - 0.015 * h], [x + 0.04 * w, y + 0.015 * h], [x, y + 0.015 * h]], { closed: true, fill: e.color, fillAlpha: 0.35, color: e.color, width: 1 }));
    else
      out.push(path2([[x, y], [x + 0.04 * w, y]], { color: e.color, width: 2.5, dash: e.dash }));
    out.push(text2([x + 0.055 * w, y], e.tex ?? e.label, { anchor: "e", label: e.label, color: "currentColor", size: 12 }));
  });
  return shapes2(out);
}
function fiveNumbers(values) {
  const v = asNumbers(values).sort((a, b) => a - b);
  if (!v.length)
    throw new RangeError("a box plot needs data");
  const med = (a) => a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
  const n = v.length;
  const half = Math.ceil(n / 2);
  const q1 = med(v.slice(0, half));
  const q3 = med(v.slice(n - half));
  const iqr = q3 - q1;
  const lo = q1 - 1.5 * iqr;
  const hi = q3 + 1.5 * iqr;
  const inside = v.filter((x) => x >= lo && x <= hi);
  return Object.freeze({ min: v[0], q1, median: med(v), q3, max: v[n - 1], whiskers: [inside[0], inside[inside.length - 1]], outliers: v.filter((x) => x < lo || x > hi), n });
}
function boxPlot(groups, { title = "Box plot" } = {}) {
  const entries = Array.isArray(groups) ? groups : Object.entries(groups);
  const out = [];
  const stats = [];
  entries.forEach(([name, values], k) => {
    const s = fiveNumbers(values);
    stats.push({ name, ...s });
    const x = k + 1;
    const c = CATEGORY2[k % CATEGORY2.length];
    const w = 0.3;
    out.push(path2([[x - w, s.q1], [x + w, s.q1], [x + w, s.q3], [x - w, s.q3]], { closed: true, fill: c, fillAlpha: 0.25, color: c }));
    out.push(path2([[x - w, s.median], [x + w, s.median]], { color: c, width: 3 }));
    out.push(path2([[x, s.q3], [x, s.whiskers[1]]], { color: c, width: 1.5 }), path2([[x, s.q1], [x, s.whiskers[0]]], { color: c, width: 1.5 }));
    out.push(path2([[x - w / 2, s.whiskers[1]], [x + w / 2, s.whiskers[1]]], { color: c, width: 1.5 }), path2([[x - w / 2, s.whiskers[0]], [x + w / 2, s.whiskers[0]]], { color: c, width: 1.5 }));
    for (const o of s.outliers)
      out.push(dot2([x, o], { r: 3.5, fill: "#fff", color: c }));
  });
  const ext = extentOf2([shapes2(out)]);
  const Y = pad(ext.y, 0.1);
  entries.forEach(([name], k) => out.push(text2([k + 1, Y[0] + 0.04 * (Y[1] - Y[0])], name, { label: String(name), color: "currentColor", size: 12 })));
  return figure2({ layers: [shapes2(out)], x: [0.4, entries.length + 0.6], y: Y, axes: true, status: "exact", title, notes: ["boxes from Q1 to Q3 by Tukey's hinges, whiskers to the furthest data within 1.5 IQR"], stats });
}
function histogramFigure(values, { bins = 12, range, distribution, density = Boolean(distribution), title = "Histogram" } = {}) {
  const h = histogram(asNumbers(values), { bins, range, density });
  const layers = [{ item: h, color: CATEGORY2[0] }];
  let status = "exact";
  if (distribution) {
    const f = densityFunction(distribution);
    const [a, b] = [h.edges[0], h.edges[h.edges.length - 1]];
    const pts = [];
    for (let i = 0;i <= 200; i++) {
      const x = a + (b - a) * i / 200;
      pts.push([x, f(x)]);
    }
    layers.push(shapes2([path2(pts, { color: CATEGORY2[1], width: 2.5 })]));
    status = "estimated";
  }
  return figure2({ layers, axes: true, status, title, notes: [`${bins} bins of width ${fmt(h.edges[1] - h.edges[0])}`], counts: h.counts, edges: h.edges });
}
var densityFunction = (d) => {
  if (typeof d === "function")
    return d;
  if (d?.fast?.pdf)
    return d.fast.pdf;
  if (typeof d?.pdf === "function")
    return (x) => num(d.pdf(x));
  throw new TypeError("expected a distribution with a pdf");
};
function densityFigure(distribution, { range, shade, samples = 240, title = "Density" } = {}) {
  const f = densityFunction(distribution);
  const q = distribution?.fast?.quantile;
  const R = (range ?? (q ? [q(0.001), q(0.999)] : [-4, 4])).map(num);
  const pts = [];
  for (let i = 0;i <= samples; i++) {
    const x = R[0] + (R[1] - R[0]) * i / samples;
    const y = f(x);
    pts.push([x, Number.isFinite(y) ? y : NaN]);
  }
  const layers = [];
  const notes = [];
  let area = null;
  if (shade) {
    const [a, b] = shade.map(num);
    const poly = [[a, 0]];
    for (let i = 0;i <= samples; i++) {
      const x = a + (b - a) * i / samples;
      const y = f(x);
      if (Number.isFinite(y))
        poly.push([x, y]);
    }
    poly.push([b, 0]);
    layers.push(shapes2([path2(poly, { closed: true, fill: CATEGORY2[0], fillAlpha: 0.25, stroke: null })]));
    if (typeof distribution?.prob === "function") {
      area = distribution.prob(shade[0], shade[1]);
      const lo = area?.low ?? area?.lo ?? area;
      const hi = area?.high ?? area?.hi ?? area;
      notes.push(`shaded: P(${fmt(a)} ≤ X ≤ ${fmt(b)}) in [${fmt(num(lo), 10)}, ${fmt(num(hi), 10)}] (${distribution.kind ?? "computed"})`);
    }
  }
  const good = pts.filter((p) => Number.isFinite(p[1]));
  layers.push(shapes2([path2(good, { color: CATEGORY2[0], width: 2.5 })]));
  const top = Math.max(...good.map((p) => p[1]));
  return figure2({ layers, x: R, y: [-0.04 * top, 1.1 * top], axes: true, status: "estimated", title, notes, area });
}
function qqPlot(values, distribution, { title = "Quantile plot" } = {}) {
  const q = distribution?.fast?.quantile ?? distribution;
  if (typeof q !== "function")
    throw new TypeError("expected a distribution with fast.quantile, or a quantile function");
  const v = asNumbers(values).sort((a, b) => a - b);
  const n = v.length;
  const pts = v.map((y, i) => [q((i + 0.5) / n), y]);
  const qx = [q(0.25), q(0.75)];
  const s = fiveNumbers(v);
  const slope = (s.q3 - s.q1) / (qx[1] - qx[0]);
  const icept = s.q1 - slope * qx[0];
  const X = pad([pts[0][0], pts[n - 1][0]]);
  return figure2({
    layers: [shapes2([path2([[X[0], icept + slope * X[0]], [X[1], icept + slope * X[1]]], { color: CATEGORY2[1], width: 1.5, dash: [6, 4] }), ...pts.map((p) => dot2(p, { r: 3, color: CATEGORY2[0] }))])],
    x: X,
    axes: true,
    status: "estimated",
    title,
    notes: ["theoretical quantiles from floats; data exact"],
    line: { slope, intercept: icept }
  });
}
function scatterFit(points, { fit, band, range, title = "Scatter plot" } = {}) {
  const P = points.map((p) => (Array.isArray(p) ? p : [p.x, p.y]).map(num));
  const xs = P.map((p) => p[0]);
  const X = range ? range.map(num) : pad([Math.min(...xs), Math.max(...xs)]);
  const out = [];
  let line = null;
  if (fit) {
    const b0 = num(fit.intercept ?? fit.coefficients?.[0] ?? fit[0]);
    const b1 = num(fit.slope ?? fit.coefficients?.[1] ?? fit[1]);
    line = { intercept: b0, slope: b1 };
    if (band) {
      const up = [];
      const down = [];
      for (let i = 0;i <= 80; i++) {
        const x = X[0] + (X[1] - X[0]) * i / 80;
        const [lo, hi] = band(x).map(num);
        up.push([x, hi]);
        down.push([x, lo]);
      }
      out.push(path2([...up, ...down.reverse()], { closed: true, fill: CATEGORY2[1], fillAlpha: 0.15, stroke: null }));
    }
    out.push(path2([[X[0], b0 + b1 * X[0]], [X[1], b0 + b1 * X[1]]], { color: CATEGORY2[1], width: 2 }));
  }
  for (const p of P)
    out.push(dot2(p, { r: 3, color: CATEGORY2[0] }));
  return figure2({ layers: [shapes2(out)], x: X, axes: true, status: band ? "estimated" : "exact", title, line, notes: line ? [`fitted line y = ${fmt(line.intercept)} + ${fmt(line.slope)}x`] : [] });
}
function lineChart(series, { x, y, title = "", status = "exact", markers = false, legendCorner = "nw", notes = [] } = {}) {
  const out = [];
  series.forEach((s, k) => {
    const c = s.color ?? CATEGORY2[k % CATEGORY2.length];
    const pts = s.points.map((p) => (Array.isArray(p) ? p : [p.x, p.y]).map(num));
    out.push(path2(pts, { color: c, width: 2.2, dash: s.dash }));
    if (markers || s.markers)
      for (const p of pts)
        out.push(dot2(p, { r: 3, color: c }));
  });
  const ext = extentOf2([shapes2(out)]);
  const X = x ? x.map(num) : ext.x;
  const Y = y ? y.map(num) : pad(ext.y, 0.12);
  const layers = [shapes2(out)];
  if (series.length > 1 || series[0]?.name)
    layers.push(legend(series.map((s, k) => ({ label: s.name ?? `series ${k + 1}`, color: s.color ?? CATEGORY2[k % CATEGORY2.length], dash: s.dash })), X, Y, { corner: legendCorner }));
  return figure2({ layers, x: X, y: Y, axes: true, title, status, notes });
}
function powerCurve(curves, { level = 0.05, status = "exact", title = "Power" } = {}) {
  const list = Array.isArray(curves) && Array.isArray(curves[0]) ? [{ name: "power", points: curves }] : curves;
  const fig = lineChart(list, { y: [-0.04, 1.04], title, status, markers: true, legendCorner: "se" });
  const L = num(level);
  return figure2({ ...fig, layers: [...fig.layers, shapes2([path2([[fig.x[0], L], [fig.x[1], L]], { color: "#6b7280", width: 1, dash: [4, 4] }), text2([fig.x[1], L], `\\alpha = ${fmt(L)}`, { anchor: "nw", label: `α = ${fmt(L)}`, color: "#6b7280", size: 12 })])] });
}
function samplingBuildUp(values, { bins = 15, steps, range, distribution, title = "Sampling distribution" } = {}) {
  const v = asNumbers(values);
  const R = range ? range.map(num) : [Math.min(...v), Math.max(...v)];
  const ks = steps ?? [10, 30, 100, 300, 1000, 3000, 1e4].filter((k) => k < v.length).concat([v.length]);
  const frames = ks.map((k) => histogramFigure(v.slice(0, k), { bins, range: R, distribution, density: true, title: `${title}: ${k} samples` }));
  const top = Math.max(...frames.flatMap((f) => Array.from(f.layers[0].item.bars).filter((_, i) => i % 4 === 3)));
  return Object.freeze({ kind: "frames", frames: frames.map((f, i) => figure2({ ...f, y: [-0.04 * top, 1.15 * top], status: "simulated", notes: [`${ks[i]} of ${v.length} values`] })), steps: ks });
}
function amortisationChart(loanOrSchedule, { title = "Payments: interest and principal" } = {}) {
  const rows = loanOrSchedule.schedule ?? loanOrSchedule;
  const interest = [];
  const principal = [];
  for (const r of rows) {
    const k = num(r.period);
    const i = num(r.interest);
    const p = num(r.principal) + num(r.extra ?? 0) + num(r.balloon ?? 0);
    interest.push(k - 0.4, k + 0.4, 0, i);
    principal.push(k - 0.4, k + 0.4, i, i + p);
  }
  const X = [num(rows[0].period) - 1, num(rows[rows.length - 1].period) + 1];
  const top = Math.max(...principal.filter((_, i) => i % 4 === 3));
  const Y = [-0.03 * top, 1.2 * top];
  return figure2({
    layers: [{ item: { kind: "bars", bars: Float64Array.from(interest) }, color: CATEGORY2[1], fillAlpha: 0.6, width: 0.5 }, { item: { kind: "bars", bars: Float64Array.from(principal) }, color: CATEGORY2[0], fillAlpha: 0.6, width: 0.5 }, legend([{ label: "interest", color: CATEGORY2[1], kind: "box" }, { label: "principal", color: CATEGORY2[0], kind: "box" }], X, Y, { corner: "ne" })],
    x: X,
    y: Y,
    axes: true,
    status: "exact",
    title
  });
}
function balanceChart(loanOrSchedule, { title = "Balance" } = {}) {
  const rows = loanOrSchedule.schedule ?? loanOrSchedule;
  const start = loanOrSchedule.principal !== undefined ? [[0, num(loanOrSchedule.principal)]] : [];
  return lineChart([{ name: "balance", points: [...start, ...rows.map((r) => [num(r.period), num(r.balance)])] }], { title, legendCorner: "ne" });
}
function fanChart(bandsOrSimulation, { title = "Percentile bands", periodsPerYear = 1 } = {}) {
  const bands = bandsOrSimulation.bands ?? bandsOrSimulation;
  const keys = Object.keys(bands[0]).filter((k) => k !== "period" && Number.isFinite(Number(k))).map(Number).sort((a, b) => a - b);
  const t = (b) => num(b.period) / periodsPerYear;
  const out = [];
  const pairs = [];
  for (let i = 0;i < Math.floor(keys.length / 2); i++)
    pairs.push([keys[i], keys[keys.length - 1 - i]]);
  pairs.forEach(([lo, hi], i) => {
    const up = bands.map((b) => [t(b), num(b[hi])]);
    const down = bands.map((b) => [t(b), num(b[lo])]).reverse();
    out.push(path2([...up, ...down], { closed: true, fill: CATEGORY2[0], fillAlpha: 0.15 + 0.15 * i, stroke: null }));
  });
  const mid = keys.length % 2 ? keys[(keys.length - 1) / 2] : null;
  if (mid !== null)
    out.push(path2(bands.map((b) => [t(b), num(b[mid])]), { color: CATEGORY2[0], width: 2.2 }));
  const ext = extentOf2([shapes2(out)]);
  const Y = pad(ext.y, 0.1);
  return figure2({ layers: [shapes2(out), legend([...pairs.map(([lo, hi], i) => ({ label: `${lo}th to ${hi}th percentile`, color: CATEGORY2[0], kind: "box" })), ...mid !== null ? [{ label: `median (${mid}th)`, color: CATEGORY2[0] }] : []], ext.x, Y)], x: ext.x, y: Y, axes: true, status: "simulated", title });
}
function yieldCurveFigure(curve, { title = "Yield curve", percent = true } = {}) {
  const pts = Array.isArray(curve) ? curve.map((p) => p.map(num)) : Array.from({ length: curve.periods }, (_, i) => [(i + 1) / curve.frequency, num(curve.spot(i + 1))]);
  const scale = percent ? 100 : 1;
  return lineChart([{ name: percent ? "spot rate (%)" : "spot rate", points: pts.map(([x, r]) => [x, r * scale]), markers: true }], { title, x: [0, pts[pts.length - 1][0] * 1.05] });
}
function payoffFigure(strategy, { range, title = "Payoff at expiry" } = {}) {
  const kinks = (strategy.kinks ?? []).map(num);
  const R = (range ?? [0, Math.max(1, ...kinks) * 1.6]).map(num);
  const xs = [R[0], ...kinks.filter((k) => k > R[0] && k < R[1]), R[1]].sort((a, b) => a - b);
  const val = (f, x) => num(f(String(x)));
  const pay = xs.map((x) => [x, val(strategy.payoff, x)]);
  const prof = xs.map((x) => [x, val(strategy.profit ?? strategy.payoff, x)]);
  const out = [path2([[R[0], 0], [R[1], 0]], { color: "#9ca3af", width: 1 }), path2(pay, { color: CATEGORY2[0], width: 2.5 }), path2(prof, { color: CATEGORY2[1], width: 2, dash: [6, 4] })];
  for (const b of strategy.breakEvens ?? [])
    out.push(dot2([num(b), 0], { r: 4, color: CATEGORY2[1] }), text2([num(b), 0], fmt(num(b)), { anchor: "s", color: CATEGORY2[1], size: 12 }));
  const ext = extentOf2([shapes2(out)]);
  const Y = pad(ext.y, 0.15);
  return figure2({ layers: [shapes2(out), legend([{ label: "payoff", color: CATEGORY2[0] }, { label: "profit", color: CATEGORY2[1], dash: [6, 4] }], R, Y)], x: R, y: Y, axes: true, status: "exact", title, notes: kinks.length ? [`kinks at ${kinks.map((k) => fmt(k)).join(", ")}`] : [] });
}

// ../shelf/graphics/src/diagrams.js
var CHAR = 1;
var ROW = 2.6;
var GAP = 3;
var STEP = 1.7 * ROW;
var len = (s) => [...String(s)].length * CHAR;
var show = (x, options) => typeof x === "string" ? x : x?.toString ? x.toString(options) : String(x);
function treeLayoutOf(root, { width, children, gap = GAP }) {
  const measure = (n) => {
    const cs = children(n).map(measure);
    const kids = cs.length ? cs.reduce((s, c) => s + c.total, 0) + gap * (cs.length - 1) : 0;
    const w = width(n);
    return { n, cs, w, total: Math.max(w, kids), kids };
  };
  const out = [];
  const place = (m, left, depth) => {
    const centre = left + m.total / 2;
    out.push({ node: m.n, x: centre, depth, width: m.w, span: [left, left + m.total] });
    let x = centre - m.kids / 2;
    for (const c of m.cs) {
      place(c, x, depth + 1);
      x += c.total + gap;
    }
  };
  place(measure(root), 0, 0);
  return out;
}
function proofTreeFigure(derivation, { title = "", options } = {}) {
  const label = (d) => show(d.sequent ?? d.conclusion ?? d.formula, options);
  const rule = (d) => String(d.rule ?? "");
  const items = treeLayoutOf(derivation, { width: (d) => len(label(d)) + 2 + 2 * (len(rule(d)) + 1), children: (d) => d.premises ?? [] });
  const height = Math.max(...items.map((i) => i.depth));
  const out = [];
  const byNode = new Map(items.map((i) => [i.node, i]));
  for (const it of items) {
    const yy = it.depth * STEP;
    out.push(text2([it.x, yy], label(it.node), { label: label(it.node), color: "currentColor", size: 13, anchor: "c" }));
    const prem = it.node.premises ?? [];
    const ps = prem.map((p) => byNode.get(p));
    const half = (p) => (len(label(p.node)) + 2) / 2;
    const left = Math.min(it.x - half(it), ...ps.map((p) => p.x - half(p)));
    const right = Math.max(it.x + half(it), ...ps.map((p) => p.x + half(p)));
    const bar = yy + STEP / 2;
    out.push(path2([[left, bar], [right, bar]], { color: "currentColor", width: 1.2 }));
    if (rule(it.node))
      out.push(text2([right + 0.6, bar], rule(it.node), { label: rule(it.node), color: CATEGORY2[0], size: 11, anchor: "e" }));
  }
  const xs = items.flatMap((i) => [i.x - i.width / 2, i.x + i.width / 2]);
  const X = [Math.min(...xs) - 1, Math.max(...xs) + 1];
  const Y = [-ROW, height * STEP + ROW];
  return figure2({ layers: [shapes2(out)], x: X, y: Y, equal: true, status: "exact", title, size: sizeFor(X, Y), inferences: items.length });
}
var sizeFor = (X, Y) => {
  const px = 8.2;
  const w = Math.max(240, Math.min(1400, Math.round((X[1] - X[0]) * px)));
  return { width: w, height: Math.max(120, Math.round(w * (Y[1] - Y[0]) / (X[1] - X[0]))) };
};
function truthTreeFigure(tree, { title = "", options, rules = true } = {}) {
  const root = tree.root ?? tree;
  const lineText = (l) => `${l.n}. ${show(l.formula, options)}${rules && l.rule && l.rule !== "premise" ? `   ${l.rule}${l.from ? " " + l.from : ""}` : ""}`;
  const width = (n) => Math.max(4, ...n.lines.map((l) => len(lineText(l)))) + 2;
  const items = treeLayoutOf(root, { width, children: (n) => n.children ?? [] });
  const rowsAt = [];
  for (const it of items)
    rowsAt[it.depth] = Math.max(rowsAt[it.depth] ?? 0, it.node.lines.length + (it.node.closed || it.node.open ? 1 : 0));
  const top = [];
  let y = 0;
  rowsAt.forEach((r, d) => {
    top[d] = y;
    y -= (r + 1.4) * ROW;
  });
  const out = [];
  const pos = new Map;
  for (const it of items) {
    const y0 = top[it.depth];
    pos.set(it.node, { x: it.x, y0, y1: y0 - (it.node.lines.length - 1) * ROW });
    it.node.lines.forEach((l, k) => out.push(text2([it.x, y0 - k * ROW], lineText(l), { label: lineText(l), color: "currentColor", size: 13 })));
    const end = y0 - it.node.lines.length * ROW;
    if (it.node.closed)
      out.push(text2([it.x, end], `✗ ${it.node.closed.join(", ")}`, { tex: `\\times\\ ${it.node.closed.join(", ")}`, label: `✗ ${it.node.closed.join(", ")}`, color: CATEGORY2[1], size: 13 }));
    else if (it.node.open)
      out.push(text2([it.x, end], "○ open", { tex: "\\circ\\ \\text{open}", label: "○ open", color: CATEGORY2[2], size: 13 }));
  }
  for (const it of items) {
    const p = pos.get(it.node);
    for (const c of it.node.children ?? []) {
      const q = pos.get(c);
      out.push(path2([[p.x, p.y1 - 0.6 * ROW], [q.x, q.y0 + 0.6 * ROW]], { color: "#64748b", width: 1.2 }));
    }
  }
  const xs = items.flatMap((i) => [i.x - i.width / 2, i.x + i.width / 2]);
  const X = [Math.min(...xs) - 1, Math.max(...xs) + 1];
  const Y = [y + ROW, ROW];
  return figure2({ layers: [shapes2(out)], x: X, y: Y, equal: true, status: "exact", title, size: sizeFor(X, Y), branches: items.filter((i) => !(i.node.children ?? []).length).length });
}
var VENN = {
  1: [[0, 0, 1]],
  2: [[-0.55, 0, 1], [0.55, 0, 1]],
  3: [[-0.55, 0.35, 1], [0.55, 0.35, 1], [0, -0.6, 1]]
};
function vennFigure(sets, { shade = () => false, marks = {}, resolution = 220, title = "", universe = true } = {}) {
  const names = sets.map(String);
  const n = names.length;
  if (n < 1 || n > 3)
    throw new RangeError("a Venn diagram here has one, two or three sets");
  const C = VENN[n];
  const pick = typeof shade === "function" ? shade : (m) => shade.includes(names.map((s) => m[s] ? "1" : "0").join(""));
  const X = [-2, 2];
  const Y = [-1.9, 1.6];
  const w = resolution;
  const h = Math.round(resolution * (Y[1] - Y[0]) / (X[1] - X[0]));
  const cells = new Array(w * h).fill(null);
  const memberAt = (x, y) => Object.fromEntries(names.map((s, i) => [s, (x - C[i][0]) ** 2 + (y - C[i][1]) ** 2 < C[i][2] ** 2]));
  for (let j = 0;j < h; j++)
    for (let i = 0;i < w; i++) {
      const x = X[0] + (i + 0.5) * (X[1] - X[0]) / w;
      const y = Y[0] + (j + 0.5) * (Y[1] - Y[0]) / h;
      const m = memberAt(x, y);
      if (!universe && !names.some((s) => m[s]))
        continue;
      if (pick(m))
        cells[j * w + i] = "#c7d2fe";
    }
  const out = [];
  if (universe)
    out.push(path2([[X[0] + 0.1, Y[0] + 0.1], [X[1] - 0.1, Y[0] + 0.1], [X[1] - 0.1, Y[1] - 0.1], [X[0] + 0.1, Y[1] - 0.1]], { closed: true, color: "#64748b", width: 1.2 }));
  C.forEach(([cx, cy, r], i) => {
    out.push(path2(Array.from({ length: 97 }, (_, k) => [cx + r * Math.cos(2 * Math.PI * k / 96), cy + r * Math.sin(2 * Math.PI * k / 96)]), { color: CATEGORY2[i], width: 2 }));
    const lx = cx + (n === 1 ? 0 : 1.15 * (cx === 0 ? 0 : Math.sign(cx))) * r * 0.7;
    const ly = cy + (cy < 0 ? -1.12 : 1.12) * r;
    out.push(text2([lx, ly], names[i], { label: names[i], color: CATEGORY2[i], size: 15 }));
  });
  for (const [key, mark] of Object.entries(marks)) {
    const p = regionPoint(C, key);
    if (p)
      out.push(text2(p, mark, { label: mark, color: "currentColor", size: 16 }));
  }
  const regions = [];
  for (let m = 0;m < 1 << n; m++) {
    const key = names.map((_, i) => m >> n - 1 - i & 1 ? "1" : "0").join("");
    const memb = Object.fromEntries(names.map((s, i) => [s, key[i] === "1"]));
    if (pick(memb))
      regions.push(key);
  }
  return figure2({ layers: [image2({ x: X, y: Y, width: w, height: h, cells }), shapes2(out)], x: X, y: Y, equal: true, status: "estimated", title, regions, size: { width: 400, height: 350 } });
}
function regionPoint(C, key) {
  let best = null;
  for (let y = -1.8;y <= 1.5; y += 0.05)
    for (let x = -1.9;x <= 1.9; x += 0.05) {
      const m = C.map(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 < r * r ? "1" : "0").join("");
      if (m !== key)
        continue;
      const depth = Math.min(...C.map(([cx, cy, r]) => Math.abs(Math.hypot(x - cx, y - cy) - r)));
      if (!best || depth > best[2])
        best = [x, y, depth];
    }
  return best ? [best[0], best[1]] : null;
}

// ../shelf/graphics/src/dynamics.js
var num3 = toNumber3;
var floatOf = (m) => typeof m === "function" ? m : typeof m?.float === "function" ? (x) => m.float(x) : null;
var pad2 = ([a, b], m = 0.05) => {
  const w = b - a || 1;
  return [a - w * m, b + w * m];
};
function cobwebFigure(map, x0, n = 30, { range, samples = 300, title = "Cobweb" } = {}) {
  const f = floatOf(map);
  if (!f)
    throw new TypeError("expected a function or a map with float(x)");
  const xs = [num3(x0)];
  for (let i = 0;i < n; i++)
    xs.push(f(xs[i]));
  const fin = xs.filter(Number.isFinite);
  const R = range ? range.map(num3) : pad2([Math.min(...fin), Math.max(...fin)], 0.15);
  const curve = [];
  for (let i = 0;i <= samples; i++) {
    const x = R[0] + (R[1] - R[0]) * i / samples;
    const y = f(x);
    curve.push([x, Number.isFinite(y) ? y : NaN]);
  }
  const stair = [[xs[0], R[0] < 0 && R[1] > 0 ? 0 : R[0]]];
  for (let i = 0;i < n && Number.isFinite(xs[i + 1]); i++)
    stair.push([xs[i], xs[i + 1]], [xs[i + 1], xs[i + 1]]);
  const out = [
    path2([[R[0], R[0]], [R[1], R[1]]], { color: "#9ca3af", width: 1.2, dash: [5, 4] }),
    path2(curve.filter((p) => Number.isFinite(p[1])), { color: CATEGORY2[0], width: 2.2 }),
    path2(stair, { color: CATEGORY2[1], width: 1.4 }),
    dot2([xs[0], stair[0][1]], { r: 4, color: CATEGORY2[1] })
  ];
  return figure2({ layers: [shapes2(out)], x: R, y: R, axes: true, equal: true, status: "estimated", title, orbit: xs });
}
function orbitFigure(mapOrValues, x0, n = 60, { title = "Orbit" } = {}) {
  let xs;
  if (Array.isArray(mapOrValues))
    xs = mapOrValues.map(num3);
  else {
    const f = floatOf(mapOrValues);
    xs = [num3(x0)];
    for (let i = 0;i < n; i++)
      xs.push(f(xs[i]));
  }
  const pts = xs.map((x, i) => [i, x]);
  return figure2({ layers: [shapes2([path2(pts, { color: CATEGORY2[0], width: 1.2, alpha: 0.6 }), ...pts.map((p) => dot2(p, { r: 2.5, color: CATEGORY2[0] }))])], axes: true, status: "estimated", title, orbit: xs });
}
function returnMapFigure(values, { lag = 1, title = "Return map" } = {}) {
  const v = values.map(num3);
  const pts = [];
  for (let i = 0;i + lag < v.length; i++)
    pts.push([v[i], v[i + lag]]);
  return figure2({ layers: [shapes2(pts.map((p) => dot2(p, { r: 1.8, color: CATEGORY2[0], width: 0.5 })))], axes: true, equal: true, status: "estimated", title });
}
function bifurcationFigure(diagram, { marks = [], title = "Bifurcation diagram" } = {}) {
  const cols = diagram.columns ?? diagram;
  const pts = [];
  for (const c of cols)
    for (const x of c.points)
      pts.push(num3(c.parameter), num3(x));
  const ext = extentOf2([{ kind: "points", data: pts }]);
  const Y = pad2(ext.y, 0.08);
  const out = [];
  for (let i = 0;i < pts.length; i += 2)
    out.push(dot2([pts[i], pts[i + 1]], { r: 0.9, color: "#1e293b", width: 0 }));
  for (const m of marks) {
    const a = num3(m.at);
    out.push(path2([[a, Y[0]], [a, Y[1]]], { color: CATEGORY2[1], width: 1, dash: [4, 3] }));
    if (m.label)
      out.push(text2([a, Y[1]], m.label, { anchor: "s", label: m.label, color: CATEGORY2[1], size: 11 }));
  }
  return figure2({ layers: [shapes2(out)], x: pad2(ext.x, 0.02), y: Y, axes: true, status: "estimated", title });
}
function escapeFigure(grid, { inside = "#111827", undecided = "#f97316", outside, title = grid.name ?? "Escape-time picture" } = {}) {
  const { width, height, kind } = grid;
  const X = [num3(grid.re), num3(grid.reHigh)];
  const Y = [num3(grid.im), num3(grid.imHigh)];
  const cells = new Array(width * height);
  const maxEsc = grid.escape ? Math.max(1, ...Array.from(grid.escape).filter((e) => e > 0)) : 1;
  for (let i = 0;i < width * height; i++) {
    const k = kind[i];
    if (k === 0)
      cells[i] = undecided;
    else if (grid.labels)
      cells[i] = CATEGORY2[(k - 1) % CATEGORY2.length];
    else if (k === 1)
      cells[i] = inside;
    else
      cells[i] = outside ?? (grid.escape ? rampColor2(0.15 + 0.85 * (1 - Math.log(grid.escape[i] + 1) / Math.log(maxEsc + 1))) : "#e0e7ff");
  }
  const counts = grid.counts ?? null;
  return figure2({ layers: [image2({ x: X, y: Y, width, height, cells })], x: X, y: Y, equal: true, axes: true, status: "certified", title, notes: counts ? [Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(", ")] : [], size: { width: Math.min(900, width * 6), height: Math.min(900, width * 6) * (Y[1] - Y[0]) / (X[1] - X[0]) } });
}
function pointCloudFigure(points, { r = 1, color = CATEGORY2[0], title = "", status = "estimated", equal = true } = {}) {
  const P = Array.isArray(points[0]) ? points.map((p) => p.map(num3)) : Array.from({ length: points.length / 2 }, (_, i) => [num3(points[2 * i]), num3(points[2 * i + 1])]);
  return figure2({ layers: [shapes2(P.map((p) => dot2(p, { r, color, width: 0 })))], equal, status, title, axes: true, count: P.length });
}
function attractor3d(points, { cam = camera2({ azimuth: 40, elevation: 20 }), radius = 1.2, title = "", axes = true } = {}) {
  const mesh = project3d2(cam, [{ item: points3d2(points.map((p) => p.map(num3))), radius, color: CATEGORY2[0] }], { axes });
  return figure2({ layers: [mesh], x: [-1.9, 1.9], y: [-1.5, 1.5], equal: true, status: "estimated", title });
}
function segmentsFigure(turtleOrSegments, { color = CATEGORY2[2], width = 1.2, title = "" } = {}) {
  const segs = turtleOrSegments.segments ?? turtleOrSegments;
  const flat = Float64Array.from(segs.flatMap((s) => s.map(num3)));
  return figure2({ layers: [{ item: { kind: "segments", segments: flat }, color, width, alpha: 1 }], equal: true, status: turtleOrSegments.exact ? "exact" : "estimated", title, count: segs.length });
}
function spacetimeFigure(rows, { on = "#111827", off = null, title = "" } = {}) {
  const h = rows.length;
  const w = rows[0].length;
  const cells = new Array(w * h).fill(off);
  rows.forEach((row, t) => {
    for (let i = 0;i < w; i++)
      if (row[i])
        cells[(h - 1 - t) * w + i] = on;
  });
  return figure2({ layers: [image2({ x: [0, w], y: [-h, 0], width: w, height: h, cells })], x: [0, w], y: [-h, 0], equal: true, status: "exact", title, size: { width: Math.min(900, 6 * w), height: Math.min(900, 6 * w) * (h / w) } });
}
function lifeFigure(pattern, { color = "#111827", title = "" } = {}) {
  const cells = pattern.cells instanceof Set ? [...pattern.cells].map((k) => String(k).split(",").map(Number)) : pattern.map((p) => p.map(num3));
  const out = cells.map(([x, y]) => path2([[x, -y], [x + 1, -y], [x + 1, -y - 1], [x, -y - 1]], { closed: true, fill: color, stroke: null }));
  const ext = extentOf2([shapes2(out)]) ?? { x: [0, 1], y: [-1, 0] };
  return figure2({ layers: [shapes2(out)], x: [ext.x[0] - 1, ext.x[1] + 1], y: [ext.y[0] - 1, ext.y[1] + 1], equal: true, status: "exact", title, population: cells.length });
}
function parameterFrames(values, build) {
  const frames = values.map((v, i) => {
    const f = build(v, i);
    return f;
  });
  return Object.freeze({ kind: "frames", frames, steps: values });
}
export {
  CATEGORY2 as CATEGORY,
  CONSTANTS2 as CONSTANTS,
  Circle2 as Circle,
  FUNCTIONS2 as FUNCTIONS,
  Line2 as Line,
  NotConic2 as NotConic,
  PALETTE2 as PALETTE,
  Point2 as Point,
  Polygon2 as Polygon,
  Refinement2 as Refinement,
  Surd2 as Surd,
  amortisationChart,
  animate2 as animate,
  animationPNG2 as animationPNG,
  animationSVG2 as animationSVG,
  area2 as area,
  areaBetween,
  areaUnder,
  arrow2 as arrow,
  arrow3d2 as arrow3d,
  asciiElements2 as asciiElements,
  asciiText2 as asciiText,
  atoms2 as atoms,
  attractor3d,
  automatonFigure2 as automatonFigure,
  axesPrimitives2 as axesPrimitives,
  balanceChart,
  bars,
  bifurcationFigure,
  bipartiteLayout2 as bipartiteLayout,
  bisector2 as bisector,
  boxPlot,
  call2 as call,
  camera2 as camera,
  centroid2 as centroid,
  certifyGraph2 as certifyGraph,
  certifyParametric,
  circle2 as circle,
  circleLayout2 as circleLayout,
  circumcircle2 as circumcircle,
  classify3 as classify,
  cobwebFigure,
  columnRationals2 as columnRationals,
  compileExact2 as compileExact,
  compileFloat2 as compileFloat,
  compileInterval2 as compileInterval,
  conicAtoms2 as conicAtoms,
  conicType2 as conicType,
  contours,
  convergenceFigure2 as convergenceFigure,
  convexHull2 as convexHull,
  countCrossings2 as countCrossings,
  curvatureSurface2 as curvatureSurface,
  curveOnSurface2 as curveOnSurface,
  denominators2 as denominators,
  densityFigure,
  derivative2 as derive,
  describe,
  describeFeatures,
  dist22 as dist2,
  distance3 as distance,
  divergingColor2 as divergingColor,
  dnf3 as dnf,
  domainArguments2 as domainArguments,
  dot2 as dot,
  drawAsymptotes,
  drawCanvas,
  drawGraph2 as drawGraph,
  drawMarkers2 as drawMarkers,
  drawScene2 as drawScene,
  encodePNG2 as encodePNG,
  endpointsGenerator2 as endpointsGenerator,
  equalBox2 as equalBox,
  escapeFigure,
  exactConicRegion2 as exactConicRegion,
  exactLinearRegion2 as exactLinearRegion,
  extentOf2 as extentOf,
  extremaGenerator2 as extremaGenerator,
  fanChart,
  featureLabels2 as featureLabels,
  features2 as features,
  featuresGenerator2 as featuresGenerator,
  figure2 as figure,
  figureASCII2 as figureASCII,
  figurePDF2 as figurePDF,
  figurePNG2 as figurePNG,
  figureSVG2 as figureSVG,
  figureSize2 as figureSize,
  figureTikZ2 as figureTikZ,
  figureViewport2 as figureViewport,
  findEndpoints2 as findEndpoints,
  findExtrema2 as findExtrema,
  findHoles2 as findHoles,
  findInflections2 as findInflections,
  findIntersections2 as findIntersections,
  findPoles2 as findPoles,
  findZeros2 as findZeros,
  fiveNumbers,
  floatFeatures2 as floatFeatures,
  floatZeros2 as floatZeros,
  format2 as format,
  frameAlongCurve2 as frameAlongCurve,
  frameFrames2 as frameFrames,
  framesPNG2 as framesPNG,
  framesSVG2 as framesSVG,
  freeVariables2 as freeVariables,
  gradientAt,
  gradientField,
  graph2 as graph,
  graphData2 as graphData,
  gridLayout2 as gridLayout,
  histogram,
  histogramFigure,
  image2 as image,
  implicit2 as implicit,
  inflectionsGenerator2 as inflectionsGenerator,
  interpolationFigure2 as interpolationFigure,
  intersect2 as intersect,
  intersections2 as intersections,
  intersectionsGenerator2 as intersectionsGenerator,
  exports_interval as interval,
  isRationalOnly2 as isRationalOnly,
  isSimple2 as isSimple,
  kripkeFigure2 as kripkeFigure,
  label2 as label,
  layeredLayout2 as layeredLayout,
  legend,
  lifeFigure,
  line2 as line,
  lineChart,
  linearForm2 as linearForm,
  linearPieces2 as linearPieces,
  live2 as live,
  locate2 as locate,
  logScale2 as logScale,
  markerList2 as markerList,
  midpoint2 as midpoint,
  mountLabels2 as mountLabels,
  negationFree2 as negationFree,
  newtonFigure2 as newtonFigure,
  niceStep2 as niceStep,
  num2 as num,
  op2 as op,
  orbit2 as orbit,
  orbitFigure,
  orientation2 as orientation,
  paint2 as paint,
  parallel2 as parallel,
  parameterFrames,
  parameterSteps2 as parameterSteps,
  parametric,
  parametricSurface2 as parametricSurface,
  parse3 as parse,
  parseCondition2 as parseCondition,
  path2 as path,
  payoffFigure,
  pdfContent2 as pdfContent,
  pdfTextRuns2 as pdfTextRuns,
  perpendicular2 as perpendicular,
  phasePortrait2 as phasePortrait,
  point2 as point,
  pointCloudFigure,
  points3d2 as points3d,
  polar,
  polesGenerator2 as polesGenerator,
  polygon2 as polygon,
  polygonsFigure2 as polygonsFigure,
  powerCurve,
  precisionFor2 as precisionFor,
  primitives2 as primitives,
  project2 as project,
  project3d2 as project3d,
  proofTreeFigure,
  qqPlot,
  quadratureFigure2 as quadratureFigure,
  radicalTeX2 as radicalTeX,
  rampColor2 as rampColor,
  rasterize2 as rasterize,
  rationalForm2 as rationalForm,
  ray2 as ray,
  reflect2 as reflect,
  region2 as region,
  returnMapFigure,
  riemannSum,
  sampleFloat2 as sampleFloat,
  sampleParametric,
  samplingBuildUp,
  scatter,
  scatterFit,
  sceneASCII2 as sceneASCII,
  scenePDF2 as scenePDF,
  scenePGFPlots2 as scenePGFPlots,
  scenePNG2 as scenePNG,
  sceneSVG2 as sceneSVG,
  sceneTikZ2 as sceneTikZ,
  secant,
  segment2 as segment,
  segment3d2 as segment3d,
  segmentsFigure,
  shade2 as shade,
  shapes2 as shapes,
  signedArea2 as signedArea,
  simplestBetween2 as simplestBetween,
  simplifyPolyline2 as simplifyPolyline,
  sketchImplicit2 as sketchImplicit,
  sketchRegion2 as sketchRegion,
  slopeField,
  solidFigure2 as solidFigure,
  solutionCurve,
  solutionFrames2 as solutionFrames,
  spaceCurve2 as spaceCurve,
  spaceViewport2 as spaceViewport,
  spacetimeFigure,
  springLayout2 as springLayout,
  sqrt3 as sqrt,
  squareFree2 as squareFree,
  stabilityRegion2 as stabilityRegion,
  stepsFigures2 as stepsFigures,
  surd2 as surd,
  surface2 as surface,
  svgElements2 as svgElements,
  tangent,
  tangentPlane2 as tangentPlane,
  taylorPolynomial,
  texToText2 as texToText,
  text2 as text,
  tikzAxes2 as tikzAxes,
  tikzElements2 as tikzElements,
  toAst2 as toAst,
  toNumber3 as toNumber,
  toRational2 as toRational,
  toSVG,
  treeLayout2 as treeLayout,
  treeLayoutOf,
  truthTreeFigure,
  tutteLayout2 as tutteLayout,
  v2 as v,
  vectorField,
  vennFigure,
  viewport2 as viewport,
  withAlgebraicForms2 as withAlgebraicForms,
  yieldCurveFigure,
  zeroContour2 as zeroContour,
  zeros2 as zeros,
  zerosGenerator2 as zerosGenerator
};

//# debugId=D0BC25E9A809B08564756E2164756E21
//# sourceMappingURL=chunk-7m566av4.js.map
