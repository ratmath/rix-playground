import {
  __preload,
  Integer
} from "./chunk-mzfj4et8.js";
import {
  support,
  enter,
  buildLibrary
} from "./chunk-e4ct7nvv.js";

// ../rix-bridge/src/libraries.js
var LIBRARIES = [
  { name: "algebraic", groups: ["Algebra", "Exact"], summary: "Exact algebraic numbers, polynomial roots and factoring, number fields, exact trigonometry" },
  { name: "analytic", groups: ["Analysis", "Certified"], summary: "Certified values, ranges, integrals, zeros, series, limits and differential equations" },
  { name: "linalg", groups: ["LinearAlgebra", "Exact"], summary: "Exact linear algebra; eigenvalues as exact algebraic numbers" },
  { name: "graphics", groups: ["Graphics", "Certified"], summary: "Certified plots, regions and curves as SVG, TikZ, PGFPlots or text" },
  { name: "structures", groups: ["Algebra", "Exact"], summary: "Several-variable polynomials, Gröbner bases, groups, rings, fields and Galois theory" },
  { name: "symbolic", groups: ["Symbolic", "Exact"], summary: "Verified simplification, solving, calculus and step-by-step explanations" },
  { name: "complex", groups: ["Complex", "Exact"], summary: "Exact complex numbers, quaternions, octonions, Möbius maps and certified complex analysis" },
  { name: "cayley", module: "ratmath/complex/cayley", types: ["@ratmath/complex", "cayley.d.ts"], groups: ["Complex", "Exact"], summary: "Exact quaternions, octonions, Cayley–Dickson algebras, rotations and Hurwitz integers" },
  { name: "discrete", groups: ["Discrete", "Exact"], summary: "Counting, graphs, games, codes, linear programs and exact series" },
  { name: "stats", groups: ["Statistics", "Exact"], summary: "Exact probability, distributions, tests, regression and seeded simulation" },
  { name: "numtheory", groups: ["NumberTheory", "Exact"], summary: "Primes with certificates, factoring, elliptic curves, class groups, zeta and L values" },
  { name: "logic", groups: ["Logic", "Exact"], summary: "Propositional and predicate logic, proofs, circuits, automata and grammars" },
  { name: "chaos", groups: ["Dynamics", "Certified"], summary: "Exact orbits, proven periodic points, fractals, cellular automata and L-systems" },
  { name: "geo", groups: ["Geometry", "Exact"], summary: "Exact plane, spherical, hyperbolic, projective and finite geometry, with theorem proving" },
  { name: "finance", groups: ["Finance", "Exact"], summary: "Exact interest, annuities, bonds, loans, portfolios and scenario building blocks" }
];

// ../rix-bridge/src/loaders.js
var LOADERS = {
  algebraic: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("x96478qt"), import("./chunk-x96478qt.js")),
        manifest: (await (__preload("rjtwqr0k"), import("./chunk-rjtwqr0k.js"))).default,
        curated: await (__preload("jhsjbanc"), import("./chunk-jhsjbanc.js"))
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/algebraic"),
        manifest: require2("./manifest/algebraic.json"),
        curated: require2("./curated/algebraic.js")
      };
    }
  },
  analytic: {
    async load() {
      return {
        library: await (__preload("wavkh0np"), import("./chunk-wavkh0np.js")),
        manifest: (await (__preload("krph4kqg"), import("./chunk-krph4kqg.js"))).default,
        curated: await (__preload("3qny96z0"), import("./chunk-3qny96z0.js"))
      };
    },
    loadNow(require2) {
      return {
        library: require2("ratmath/analytic"),
        manifest: require2("./manifest/analytic.json"),
        curated: require2("./curated/analytic.js")
      };
    }
  },
  linalg: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("q0t6nvbg"), import("./chunk-q0t6nvbg.js")),
        manifest: (await (__preload("9xp6m604"), import("./chunk-9xp6m604.js"))).default,
        curated: await (__preload("bj5c2jrz"), import("./chunk-bj5c2jrz.js"))
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/linalg"),
        manifest: require2("./manifest/linalg.json"),
        curated: require2("./curated/linalg.js")
      };
    }
  },
  graphics: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("7m566av4"), import("./chunk-7m566av4.js")),
        manifest: (await (__preload("99zmykgk"), import("./chunk-99zmykgk.js"))).default,
        curated: await (__preload("85h2406b"), import("./chunk-85h2406b.js"))
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/graphics"),
        manifest: require2("./manifest/graphics.json"),
        curated: require2("./curated/graphics.js")
      };
    }
  },
  structures: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("43kj7vem"), import("./chunk-43kj7vem.js")),
        manifest: (await (__preload("00hahggr"), import("./chunk-00hahggr.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/structures"),
        manifest: require2("./manifest/structures.json"),
        curated: null
      };
    }
  },
  symbolic: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("hjpdfrwc"), import("./chunk-hjpdfrwc.js")),
        manifest: (await (__preload("tppmq2h2"), import("./chunk-tppmq2h2.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/symbolic"),
        manifest: require2("./manifest/symbolic.json"),
        curated: null
      };
    }
  },
  complex: {
    async load() {
      return {
        library: await (__preload("y5hqxkz0"), import("./chunk-y5hqxkz0.js")),
        manifest: (await (__preload("nt23qwkh"), import("./chunk-nt23qwkh.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      return {
        library: require2("ratmath/complex"),
        manifest: require2("./manifest/complex.json"),
        curated: null
      };
    }
  },
  cayley: {
    async load() {
      return {
        library: await (__preload("5w4wj893"), import("./chunk-5w4wj893.js")),
        manifest: (await (__preload("5zy9vj6h"), import("./chunk-5zy9vj6h.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      return {
        library: require2("ratmath/complex/cayley"),
        manifest: require2("./manifest/cayley.json"),
        curated: null
      };
    }
  },
  discrete: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("d5sw4bdv"), import("./chunk-d5sw4bdv.js")),
        manifest: (await (__preload("e24afe9e"), import("./chunk-e24afe9e.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/discrete"),
        manifest: require2("./manifest/discrete.json"),
        curated: null
      };
    }
  },
  stats: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("0z0ykj72"), import("./chunk-0z0ykj72.js")),
        manifest: (await (__preload("tgw27eg9"), import("./chunk-tgw27eg9.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/stats"),
        manifest: require2("./manifest/stats.json"),
        curated: null
      };
    }
  },
  numtheory: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("trb16qfs"), import("./chunk-trb16qfs.js")),
        manifest: (await (__preload("bf234f2h"), import("./chunk-bf234f2h.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/numtheory"),
        manifest: require2("./manifest/numtheory.json"),
        curated: null
      };
    }
  },
  logic: {
    async load() {
      return {
        library: await (__preload("mg8dwkbg"), import("./chunk-mg8dwkbg.js")),
        manifest: (await (__preload("t00dwawx"), import("./chunk-t00dwawx.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      return {
        library: require2("ratmath/logic"),
        manifest: require2("./manifest/logic.json"),
        curated: null
      };
    }
  },
  chaos: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("j3n4bxw3"), import("./chunk-j3n4bxw3.js")),
        manifest: (await (__preload("2q0hzhye"), import("./chunk-2q0hzhye.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/chaos"),
        manifest: require2("./manifest/chaos.json"),
        curated: null
      };
    }
  },
  geo: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("8emk9yxy"), import("./chunk-8emk9yxy.js")),
        manifest: (await (__preload("3pasqzpk"), import("./chunk-3pasqzpk.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/geo"),
        manifest: require2("./manifest/geo.json"),
        curated: null
      };
    }
  },
  finance: {
    async load() {
      await (__preload("46q28g1z"), import("./chunk-46q28g1z.js"));
      return {
        library: await (__preload("c65g26t2"), import("./chunk-c65g26t2.js")),
        manifest: (await (__preload("e3kt4w0p"), import("./chunk-e3kt4w0p.js"))).default,
        curated: null
      };
    },
    loadNow(require2) {
      require2("./algebraic-value.js");
      return {
        library: require2("ratmath/finance"),
        manifest: require2("./manifest/finance.json"),
        curated: null
      };
    }
  }
};
// ../rix-bridge/src/manifest/names.json
var names_default = {
  algebraic: ["Abs", "Add", "AddRaw", "AlgebraicReal", "AlgebraicRealRational", "CertifyComplexRoots", "ChebyshevT", "Compare", "CompareRaw", "Complex", "ComplexAlgebraic", "Conjugate", "ContinuedFraction", "Convergents", "CosMinimal", "CosPi", "CosPiRaw", "CountRealRoots", "CountRoots", "CycleString", "CycleType", "Cyclotomic", "DiscreteLogMod", "Discriminant", "Div", "DivRaw", "Enclose", "Equals", "Extend", "Factor", "FactorInteger", "FactorIntegerRaw", "FactorModP", "FactorOver", "FactorRaw", "FieldContaining", "Format", "FormatRaw", "FromContinuedFraction", "FromCycles", "FromRational", "GaloisAction", "GaloisActionClass", "GaloisField", "GaloisGroup", "Help", "I", "Im", "Interpolate", "Interval", "Inv", "IsComplex", "IsIrreducible", "IsProbablePrime", "IsReal", "IsZero", "Isolate", "Jacobi", "Lll", "MAX_DEGREE", "MinimalPolynomial", "MinimalPolynomialRaw", "ModInverse", "ModPow", "Mul", "MulRaw", "MultiplicativeOrder", "Neg", "Norm", "Nt", "NthRoot", "Num", "NumberField", "NumberFieldContaining", "NumberFieldElement", "NumberFieldGaussian", "NumberFieldQuadratic", "NumberFieldSplitting", "PartialFractions", "PermGroup", "PermGroupAlternating", "PermGroupFrom", "PermGroupSymmetric", "Poly", "Polys", "Pow", "PowRaw", "PrimeField", "PrimitiveRoot", "Qpoly", "RationalOf", "Re", "RealRoots", "Recognize", "Resultant", "Root", "RootOfUnity", "Roots", "RootsIn", "RootsOfUnity", "RootsRaw", "Sign", "SimplestBetween", "Simplify", "SinPi", "SinPiRaw", "SplittingField", "Sqrt", "SqrtMod", "SqrtRaw", "SquareFree", "Sub", "SubRaw", "TanPi", "TanPiRaw", "Totient", "TotientRaw"],
  analytic: ["Acos", "Alias", "AnalyticError", "AnalyticFunction", "Antiderivative", "Asin", "Atan", "BVPSolution", "Bernoulli", "Bisection", "BitsForDigits", "Breaks", "Bvp", "BvpQuick", "CONSTANTS", "Call", "Cbrt", "ChangeOfVariables", "ChebyshevNodes", "ClassifyPDE", "CompileFloat", "ConstantsValue", "Convolution", "Cos", "Cosh", "CreateScope", "Curl", "Curve", "CurveClass", "Cyclotomic", "CyclotomicClass", "CyclotomicOf", "CyclotomicRoot", "DEFAULTS", "Darboux", "DeltaFor", "Derivative", "Dft", "Differences", "Differentiate", "Divergence", "DivergenceTheorem", "Domain", "DomainClass", "Enclose", "EncloseAst", "EquallySpaced", "Erf", "ErfFloat", "ExactEquation", "ExactOf", "Exp", "Extrema", "ExtremaQuick", "ExtremaRaw", "FUNCTIONS", "Fft", "Field", "FirstOrder", "FixedPoint", "FloatOp", "FloatParts", "Fn", "FnRaw", "Format", "Formula", "Fourier", "FourierQuick", "FourierSeries", "FourierTransform", "FourierTransformClass", "FreeVariables", "FunctionSequence", "FunctionSequenceClass", "GaussLegendre", "GaussRule", "GradientDescent", "Greens", "Heat", "HeatLine", "Help", "Inflections", "InflectionsQuick", "Integral", "Interpolate", "InverseFourier", "InverseFourierClass", "InverseLaplace", "Jacobian", "Jet", "Lagrange", "Laplace", "LaplaceDisc", "LaplaceRectangle", "LaplaceSolve", "LeastSquares", "Legendre", "LineIntegral", "LineIntegralQuick", "LinearODE", "LinearSystem", "Live", "Log", "Log1p", "Metric", "MetricClass", "ModelOf", "NearestDouble", "Newton", "Num", "ODESolution", "Ode", "OdeMethod", "Op", "Parse", "ParsePiecewiseText", "PartialFractions", "Pde", "Piecewise", "PiecewiseFunction", "PlanarSystem", "PlanarSystemClass", "Poles", "PolesQuick", "Potential", "Power", "PowerSeries", "PowerSeriesClass", "Quadrature", "QuadratureRule", "Range", "Reciprocal", "Recursive", "RecursiveSequence", "Refinement", "Region", "RegionFrom", "Richardson", "Romberg", "RootOfUnity", "Roundoff", "Sample", "ScalarField", "Secant", "Sequence", "SequenceClass", "Series", "SeriesClass", "SeriesSolution", "SimplestBetween", "Simplify", "Sin", "Sinh", "SinusoidSamples", "Spline", "Sqrt", "Stability", "StepSizeStudy", "Stokes", "SturmLiouville", "Sum", "Surface", "SurfaceClass", "SurfaceIntegral", "SurfaceIntegralQuick", "TM", "TMConstant", "TMPolynomial", "TMX", "Tan", "Tanh", "TaylorModel", "TaylorModelConstant", "TaylorModelPolynomial", "TaylorModelX", "TaylorRemainder", "Tidy", "ToRational", "Transport", "V", "Value", "VerifyCertificate", "VerifySequenceCertificate", "Wave", "Where", "Zeros", "ZerosQuick", "ZerosRaw"],
  linalg: ["Algebraic", "AlgebraicMatrix", "AlgebraicReal", "AlgebraicRealRational", "AlgebraicVector", "CertifyRoot", "CertifyRootQuick", "Charpoly", "CharpolyQuick", "CharpolyRaw", "Cholesky", "CholeskyQuick", "ComplexAlgebraic", "ComplexField", "Cond", "CondQuick", "Coshm", "CoshmQuick", "Cosm", "CosmQuick", "Definiteness", "DefinitenessQuick", "Det", "DetQuick", "DetRaw", "Eigenspace", "Eigenvalues", "EigenvaluesQuick", "EigenvaluesRaw", "Eigenvectors", "EigenvectorsQuick", "EigenvectorsRaw", "Exact", "Expm", "ExpmQuick", "Field", "Float", "GramSchmidt", "GramSchmidtQuick", "Help", "Hermite", "IntegerImage", "IntegerKernel", "Interval", "Inverse", "InverseQuick", "InverseRaw", "Jordan", "JordanAlgebraic", "JordanQuick", "Ldl", "LdlQuick", "LeastSquares", "LeastSquaresQuick", "LeastSquaresRaw", "Live", "LllReduce", "Logm", "LogmQuick", "Lu", "LuQuick", "Matrix", "MatrixFrom", "MatrixFromPairs", "MatrixIdentity", "MatrixZeros", "Methods", "Multiply", "MultiplyRaw", "Norm", "NormQuick", "Nullspace", "NullspaceQuick", "NullspaceRaw", "NumberFieldOps", "Poly", "Power", "PowerQuick", "PowerRaw", "Powm", "PowmQuick", "Pseudoinverse", "PseudoinverseQuick", "PseudoinverseRaw", "Qr", "QrQuick", "Rank", "RankQuick", "RankRaw", "Refinement", "Rref", "RrefQuick", "RrefRaw", "Similarity", "SimilarityQuick", "SingularValues", "SingularValuesQuick", "Sinhm", "SinhmQuick", "Sinm", "SinmQuick", "Smith", "Solve", "SolveIntervals", "SolveIntervalsQuick", "SolveQuick", "SolveRaw", "Spaces", "Sqrtm", "SqrtmQuick", "Svd", "SvdQuick", "SymmetricEigen", "SymmetricEigenQuick", "Teach", "Trace", "TraceRaw"],
  graphics: ["AmortisationChart", "Animate", "AnimationPNG", "AnimationSVG", "Area", "AreaBetween", "AreaBetweenQuick", "AreaUnder", "AreaUnderQuick", "Arrow", "Arrow3d", "AsciiElements", "AsciiText", "Atoms", "Attractor3d", "AutomatonFigure", "AxesPrimitives", "BalanceChart", "Bars", "BifurcationFigure", "BipartiteLayout", "Bisector", "BoxPlot", "CATEGORY", "CONSTANTS", "Call", "Camera", "Centroid", "CertifyGraph", "CertifyParametric", "Circle", "CircleClass", "CircleLayout", "Circumcircle", "Classify", "CobwebFigure", "ColumnRationals", "CompileExact", "CompileFloat", "CompileInterval", "ConicAtoms", "ConicType", "Contours", "ConvergenceFigure", "ConvexHull", "CountCrossings", "CurvatureSurface", "Curve", "CurveOnSurface", "Denominators", "DensityFigure", "Derive", "Describe", "DescribeFeatures", "Dist2", "Distance", "DivergingColor", "Dnf", "DomainArguments", "Dot", "DrawAsymptotes", "DrawCanvas", "DrawGraph", "DrawMarkers", "DrawScene", "EncodePNG", "EndpointsGenerator", "EqualBox", "EscapeFigure", "ExactConicRegion", "ExactLinearRegion", "ExtentOf", "ExtremaGenerator", "FUNCTIONS", "FanChart", "FeatureLabels", "Features", "FeaturesGenerator", "FeaturesQuick", "Figure", "FigureASCII", "FigurePDF", "FigurePNG", "FigureSVG", "FigureSize", "FigureTikZ", "FigureViewport", "FindEndpoints", "FindExtrema", "FindHoles", "FindInflections", "FindIntersections", "FindPoles", "FindZeros", "FiveNumbers", "FloatFeatures", "FloatZeros", "Format", "FrameAlongCurve", "FrameFrames", "FramesPNG", "FramesSVG", "FreeVariables", "GradientAt", "GradientField", "Graph", "GraphData", "GraphQuick", "GridLayout", "Help", "Histogram", "HistogramFigure", "Image", "Implicit", "ImplicitQuick", "InflectionsGenerator", "InterpolationFigure", "Intersect", "Intersections", "IntersectionsGenerator", "IntersectionsQuick", "Interval", "IsRationalOnly", "IsSimple", "KripkeFigure", "Label", "LayeredLayout", "Legend", "LifeFigure", "Line", "LineChart", "LineClass", "LinearForm", "LinearPieces", "Live", "Locate", "LogScale", "MarkerList", "Midpoint", "MountLabels", "NegationFree", "NewtonFigure", "NiceStep", "NotConic", "Num", "Op", "Orbit", "OrbitFigure", "Orientation", "PALETTE", "Paint", "Parallel", "ParameterFrames", "ParameterSteps", "Parametric", "ParametricQuick", "ParametricSurface", "ParametricSurfaceQuick", "Parse", "ParseCondition", "Path", "PayoffFigure", "PdfContent", "PdfTextRuns", "Perpendicular", "PhasePortrait", "Plot", "Point", "PointClass", "PointCloudFigure", "Points3d", "Polar", "PolarQuick", "PolesGenerator", "Polygon", "PolygonClass", "PolygonsFigure", "PowerCurve", "PrecisionFor", "Primitives", "Project", "Project3d", "ProofTreeFigure", "QqPlot", "QuadratureFigure", "RadicalTeX", "RampColor", "Rasterize", "RationalForm", "Ray", "Refinement", "Reflect", "Region", "RegionQuick", "RegionRaw", "ReturnMapFigure", "RiemannSum", "SampleFloat", "SampleParametric", "SamplingBuildUp", "Scatter", "ScatterFit", "SceneASCII", "ScenePDF", "ScenePGFPlots", "ScenePNG", "SceneSVG", "SceneTikZ", "Secant", "Segment", "Segment3d", "SegmentsFigure", "Shade", "Shapes", "SignedArea", "SimplestBetween", "SimplifyPolyline", "SketchImplicit", "SketchRegion", "SlopeField", "SolidFigure", "SolutionCurve", "SolutionCurveQuick", "SolutionFrames", "SpaceCurve", "SpaceCurveQuick", "SpaceViewport", "SpacetimeFigure", "SpringLayout", "Sqrt", "SquareFree", "StabilityRegion", "StepsFigures", "Surd", "SurdClass", "SurdFrom", "SurdSqrt", "Surface", "SurfaceQuick", "SvgElements", "Tangent", "TangentPlane", "TaylorPolynomial", "TexToText", "Text", "TikzAxes", "TikzElements", "ToAst", "ToNumber", "ToRational", "ToSVG", "TreeLayout", "TreeLayoutOf", "TruthTreeFigure", "TutteLayout", "V", "VectorField", "VennFigure", "Viewport", "WithAlgebraicForms", "YieldCurveFigure", "ZeroContour", "Zeros", "ZerosGenerator", "ZerosQuick"],
  structures: ["AbelianGroup", "AbelianGroupClass", "AbelianGroups", "AbelianInvariants", "Action", "ActionClass", "Alternating", "AutomorphismGroup", "Automorphisms", "Burnside", "ChainComplex", "ChainComplexClass", "CharacterTable", "CharacterTableClass", "ChineseRemainder", "ClassFunction", "ClassicalProblems", "CompanionMatrix", "CompleteHomogeneous", "ConjugationAction", "Constructible", "ConstructiblePolygon", "Content", "ConwayField", "ConwayPolynomial", "Coset", "CosetAction", "Crt", "CycleString", "CycleType", "Cyclic", "CyclicProduct", "Cyclotomic", "CyclotomicFromPowers", "CyclotomicInt", "CyclotomicOf", "CyclotomicRoot", "Det", "Dicyclic", "Dihedral", "DirectProduct", "Discriminant", "EisensteinIntegers", "Elementary", "EliminationOrder", "Extension", "ExtensionClass", "Factor", "FirstIsomorphism", "FormatModular", "FormatUnivariate", "FormatWord", "Fractions", "FromCycles", "FromPermGroup", "FromRelations", "GL", "GaloisField", "GaussianIntegers", "Gcd", "Groebner", "GroebnerBasis", "Group", "GroupFromElements", "GroupFromTable", "GroupGenerate", "Heisenberg", "Help", "Hessian", "Homomorphism", "HomomorphismClass", "Ideal", "IdealClass", "Identify", "IdentityMap", "Inclusion", "InnerAutomorphism", "IntegerModule", "IntegerPrimitive", "Inversions", "InvertWord", "IsEven", "IsIrreducible", "IsIsomorphic", "IsOdd", "IsSymmetric", "Isomorphism", "Jacobian", "KleinFour", "LargeGroups", "Lcm", "MPoly", "MatrixGroup", "MatrixModule", "Metacyclic", "NumberField", "NumberFieldContaining", "NumberFieldGaussian", "NumberFieldQuadratic", "NumberFieldSplitting", "NumberOfGroups", "ORDERS", "PSL", "ParseWord", "PermChain", "PermGroup", "PermGroupAlternating", "PermGroupFrom", "PermGroupSymmetric", "PermutationGroup", "PolyRing", "PolynomialDomain", "PowerSum", "Presentation", "PresentationClass", "PresentationOf", "PrimeField", "PrimitivePart", "Projection", "QQ", "QuadraticIdeal", "QuadraticInteger", "QuadraticRing", "QuadraticRingClass", "Quaternion", "QuotientElement", "QuotientRing", "RadicalExpression", "RationalFunction", "ReduceWord", "RegularAction", "RegularPolygon", "Resultant", "Ring", "RootOfUnityByRadicals", "SL", "SMALL_ORDER_LIMIT", "SPolynomial", "SchreierSims", "SecondIsomorphism", "SemidirectProduct", "Sign", "SmallGroups", "SmithForm", "Solve", "SolveByRadicals", "SquareFree", "SquareFreePart", "Sylvester", "Symmetric", "ThirdIsomorphism", "ToElementary", "TowerElement", "TrivialMap", "TryHomomorphism", "ZZ", "Zn", "ZnRing"],
  symbolic: ["Antiderivative", "Apart", "Assume", "Assumptions", "Call", "Cancel", "Collect", "CompleteSquare", "Compose", "Derivation", "Differentiate", "Eliminate", "Equal", "Evaluate", "Expand", "Explain", "Expr", "Factor", "Format", "Help", "ImplicitDiff", "Integrate", "IsZero", "Leibniz", "Limit", "LimitClass", "Match", "Normal", "Num", "Op", "Parse", "ParseCondition", "Plan", "RealSet", "ReverseOrder", "Rewrite", "Rule", "RuleClass", "Rules", "Simplify", "Sinusoid", "Solution", "Solutions", "Solve", "SolveInequality", "SolveSystem", "SpotCheck", "Step", "Substitute", "Sum", "SumClass", "Sym", "SymbolicError", "SystemSolutions", "Taylor", "ToTeX", "Together", "Tree", "V", "Verdict"],
  complex: ["Acos", "Acosh", "Arg", "Argument", "ArgumentPrinciple", "Asin", "Asinh", "Atan", "Atanh", "Branched", "CQ", "CTM", "CTMConstant", "CTMZ", "CauchyRiemann", "Cayley", "Chordal2", "Circle", "CircleThrough", "Complex", "ComplexClass", "ComplexError", "ComplexFrom", "ComplexI", "ComplexONE", "ComplexParse", "ComplexZERO", "Concyclic", "ContinueAlong", "Contour", "ContourArc", "ContourCircle", "ContourFrom", "ContourIntegral", "ContourPath", "ContourPolygon", "ContourRectangle", "Cos", "Cosh", "CountZeros", "CrossRatio", "Disc", "DiscAutomorphism", "DiscClass", "DiscFrom", "ExactTurn", "Exp", "FromPolar", "FromSphere", "GCircle", "Gamma", "GridImage", "HalfPlaneToDisc", "Help", "Infinity", "IsInfinity", "Joukowski", "Laurent", "LineThrough", "Log", "LogGamma", "Mobius", "MobiusClass", "MobiusFrom", "Modulus", "Plan", "Polar", "Pow", "RealLineIntegral", "Rect", "RectClass", "RectFrom", "RectHull", "Refined", "RefinedQuick", "Regions", "Residue", "ResidueSum", "Rgamma", "Root", "Roots", "RootsOfUnity", "SampleGrid", "Sin", "Singularities", "Sinh", "Sqrt", "Tan", "Tanh", "TaylorModel", "ToSphere", "TrigIntegral", "Winding", "Zeros", "Zeta", "ZetaTimesSMinus1", "ZetaZeros"],
  cayley: ["CayleyDickson", "CayleyDicksonClass", "FourSquares", "FourSquaresCount", "FromAxis", "FromRotationMatrix", "Help", "Hurwitz", "HurwitzClass", "HurwitzFrom", "HurwitzGcd", "HurwitzUnits", "Hyper", "Interpolate", "Octonion", "Octonions", "Primitive", "QQ", "Quaternion", "QuaternionOfNorm", "Quaternions", "Rotate", "RotationMatrix", "RotationOf", "Sedenions"],
  discrete: ["Adjacency", "AdjustedWinner", "AffinePlane", "AllPairsShortestPaths", "Apportion", "Approval", "AreOrthogonal", "Assignment", "Automorphisms", "BackwardInduction", "BallSize", "Bell", "Bfs", "Biconnected", "BimatrixGame", "BimatrixGameClass", "Binomial", "BipartiteMatching", "Bipartition", "BlockDesign", "BlockingPairs", "Blocks", "BooleanLattice", "Borda", "Bridges", "CartesianProduct", "Catalan", "Center", "Cgame", "CharacteristicPolynomial", "CheckFlow", "CheckKuratowski", "CheckLinearProgram", "CheckMatching", "ChromaticNumber", "ChromaticPolynomial", "Circulant", "ClosedSum", "Cnf", "CodeBounds", "Collision", "Combinations", "Complete", "CompleteBipartite", "CompleteDigraph", "CompleteMultipartite", "Components", "CompositionCount", "Compositions", "Condensation", "Condorcet", "CooperativeGame", "Core", "CoreVertices", "CountColourings", "CountModels", "CutVertices", "CycleGraph", "CycleIndex", "CyclicLatinSquare", "DerangementCount", "Derangements", "Determinant", "Dfs", "Diameter", "Digraph", "DirectedCycle", "DiscreteError", "DisjointUnion", "Distance", "Distances", "DivideAndConquer", "DivisorLattice", "Dnf", "DoubleFactorial", "Down", "DyckWords", "Eccentricity", "Egf", "EmbeddingGenus", "EmptyGraph", "EulerTour", "Eulerian", "Factorial", "FallingFactorial", "Family", "Fibonacci", "FindCycle", "FromDifferenceSet", "FromMinterms", "FromPartition", "FromPrufer", "Game", "GameStar", "GameZero", "Genus", "Girth", "Graph", "GraphClass", "GreedyColouring", "Grid", "GuessRecurrence", "HamiltonCycle", "HamiltonPath", "HammingCode", "Help", "Hypercube", "IPResult", "ImpartialGame", "InCore", "InclusionExclusion", "InstantRunoff", "IntegerProgram", "IsAcyclic", "IsBipartite", "IsConnected", "IsFeasible", "IsForest", "IsIsomorphic", "IsLatinSquare", "IsPerfect", "IsPlanar", "IsProperColouring", "IsStronglyConnected", "IsTree", "Isomorphism", "Join", "Kneser", "KnownSeries", "LPResult", "LabelledTrees", "Laplacian", "LexicographicProduct", "LinearCode", "LinearCodeClass", "LinearProgram", "LinearRecurrence", "Logic", "Lucas", "MasterTheorem", "MatrixGame", "MatrixGameSolution", "MaxFlow", "MaximalCliques", "MaximumClique", "MaximumIndependentSet", "MaximumMatching", "Maxterms", "Mex", "Minimize", "MinimumSpanningTree", "Minterms", "Multichoose", "Multinomial", "Multisets", "Nim", "OrthogonalLatinSquares", "ParityCode", "ParseProblem", "PartitionCount", "PartitionLattice", "Partitions", "PartizanGame", "PascalRow", "PathGraph", "PatternInventory", "Periphery", "Permutations", "Petersen", "Pigeonhole", "Plan", "Planarity", "Platonic", "Plurality", "Poset", "PosetClass", "PowerSeries", "PrimeImplicants", "Problem", "Product", "ProjectivePlane", "Prufer", "Radius", "Random", "RandomGraph", "RandomGraphWithEdges", "RandomTree", "RationalSeries", "RationalSeriesClass", "Reachable", "Recurrence", "ReedSolomon", "Relation", "RelationClass", "RepetitionCode", "RisingFactorial", "Rng", "SaddlePoints", "Series", "SeriesPoly", "SetPartitions", "Shapley", "ShortestPath", "ShortestPaths", "Sieve", "SolveSquare", "SpanningTreeCount", "SpanningTreesFromSpectrum", "Spectrum", "StableMatching", "Star", "StarGame", "SteinerTripleSystem", "Stirling1", "Stirling2", "StrongProduct", "StronglyConnectedComponents", "Subsets", "SubtractionGame", "Surjections", "Symmetry", "TensorProduct", "ToWeight", "TopologicalOrder", "TransitiveTournament", "Transportation", "TruthTable", "Turan", "Union", "Up", "Walks", "WeightedVoting", "Wheel", "Words"],
  stats: ["Anova", "Bayes", "Bernoulli", "Beta", "BetaPrior", "Binomial", "BinomialTest", "Bootstrap", "BootstrapClass", "Cauchy", "ChiSquare", "ChiSquareTest", "Coin", "Compare", "CompareModels", "Continuous", "Correlation", "CorrelationTest", "Count", "Covariance", "Coverage", "Dataset", "Deck", "Dice", "Die", "DirichletPrior", "Discrete", "DiscreteUniform", "Draw", "Dummies", "EstimatorStudy", "Exponential", "FDist", "FTest", "Fast", "Finite", "FiniteClass", "FisherTest", "Fit", "FiveNumber", "Frequencies", "FromDensity", "Gamma", "GammaPrior", "Geometric", "Help", "Histogram", "HowOften", "Hypergeometric", "Iqr", "KendallTest", "KolmogorovCdf", "KolmogorovTail", "KruskalWallisTest", "KsTest", "Kurtosis", "LeastSquares", "LinearModel", "LinearModelClass", "Lognormal", "Mad", "MannWhitneyTest", "MarkovChain", "MarkovChainClass", "Max", "Mean", "MeanInterval", "Median", "Min", "Model", "ModelClass", "Modes", "Moment", "NegativeBinomial", "Normal", "NormalPrior", "OrderStatistic", "PermutationTest", "Plan", "Poisson", "PolyFit", "Power", "PowerCurve", "ProportionInterval", "ProportionTest", "Quantile", "Quartiles", "Random", "Range", "Ranks", "RejectionRate", "Rng", "SampleSize", "Sd", "Show", "SignTest", "SimulatedEstimates", "SimulatedRate", "Skewness", "SmirnovTail", "SpearmanTest", "Sqrt", "StatsError", "StudentT", "Sum", "Summary", "TTest", "TestResult", "ToNumber", "ToQ", "ToValue", "Transform", "TrimmedMean", "Uniform", "Variance", "VarianceInterval", "VarianceTest", "Weibull", "WeightedMean", "WilcoxonTest", "ZTest"],
  numtheory: ["AliquotSequence", "AliquotSum", "AmicablePairs", "Bernoulli", "BernoulliPolynomial", "BigOmega", "Carmichael", "ClassGroup", "ClassGroupClass", "ClassNumber", "ClassPolynomial", "Classify", "CoinWays", "Compose", "ContinuedFraction", "Convergents", "Crt", "Dirichlet", "DirichletCharacter", "DirichletCharacterClass", "DirichletGroup", "DiscreteLog", "DiscreteLogMod", "Divisors", "Ecm", "EcmCurve", "Egcd", "EgyptianGreedy", "EgyptianShortest", "EllipticCurve", "EllipticCurveClass", "Equivalent", "EulerCriterion", "Expansion", "Factor", "FactorInteger", "FactorialValuation", "FieldClassNumber", "FieldDiscriminant", "Form", "FormClass", "FormToIdeal", "FormatFactors", "FourSquares", "Frobenius", "FromContinuedFraction", "FromQuadratic", "FundamentalUnit", "GaussLemma", "Gcd", "GeneralizedBernoulli", "HasPrimitiveRoot", "Help", "Hensel", "HenselRoot", "HurwitzZeta", "Id", "Ideal", "IdealClassGroup", "IntegralBasis", "InverseForm", "Iroot", "IsMultiplicative", "IsPerfect", "IsPrime", "IsProbablePrime", "IsSquarefree", "Isqrt", "Jacobi", "JacobiSteps", "Jordan", "Kronecker", "KroneckerCharacter", "LValue", "LValueExact", "Lcm", "Legendre", "LegendrePhi", "LinearDiophantine", "Liouville", "Lll", "LucasLehmer", "Meissel", "MillerRabinWitness", "MinkowskiBound", "Mobius", "MobiusInversion", "ModInverse", "ModPow", "MultiplicativeOrder", "NextPrime", "NonNegativeSolutions", "NormEquation", "NthPrime", "NumberField", "NumberFieldContaining", "NumberFieldElement", "NumberFieldGaussian", "NumberFieldQuadratic", "NumberFieldSplitting", "NumberTheoryError", "Omega", "One", "Order", "OrderClass", "PROVEN_BELOW", "Padic", "PadicClass", "PadicNorm", "PadicValuation", "Pell", "PellSolutions", "PerfectNumbers", "PeriodicContinuedFraction", "Plan", "PollardPm1", "PollardRho", "PolyMod", "PrevPrime", "PrimeAsTwoSquares", "PrimeDecomposition", "PrimeIdeal", "PrimePi", "Primes", "PrimesBetween", "PrimitiveRoot", "PrimitiveRootMod", "PrincipalForm", "ProvePrime", "PythagoreanTriples", "QuadraticResidues", "R2", "R4", "Radical", "Recognize", "ReducedForms", "Regulator", "Represent", "Representations", "RingOfIntegers", "Rk", "RootsMod", "Sigma", "SolveLinear", "SolveLinearSystem", "SqrtMod", "SqrtsMod", "Tau", "Teichmuller", "ThreeSquares", "Totient", "TrialDivide", "TriplesWithHypotenuse", "TriplesWithLeg", "TwoSquares", "TwoSquaresAll", "TwoSquaresReason", "Unit", "UnitGroup", "UnitGroupClass", "Valuation", "VerifyCertificate", "VerifyComposite", "ZetaExact", "ZetaValue"],
  logic: ["Adders", "And", "Atom", "Automaton", "AutomatonClass", "BinaryIncrement", "Calculi", "Calculus", "Categorical", "CategoricalText", "CheckDerivation", "CheckFOProof", "CheckProof", "CheckResolution", "CheckTableau", "Circuit", "CircuitClass", "CircuitFrom", "CircuitsEquivalent", "Classify", "Clause", "Clauses", "Cnf", "Complement", "Complete", "CountModels", "Countermodel", "Derivation", "Dnf", "Entails", "Equivalent", "EquivalentAutomata", "Evaluate", "FALSE", "FFALSE", "FOFormula", "FTRUE", "FindModel", "Fo", "FoEntails", "FoList", "FoNnf", "FoRules", "FoTableau", "FoldConstants", "Forces", "Formula", "FormulaClass", "Formulas", "FromMaxterms", "FromMinterms", "Grammar", "GrammarClass", "Help", "Hint", "Iff", "Implies", "IsCnf", "IsDnf", "IsNnf", "IsVariableName", "Karnaugh", "Kripke", "KripkeClass", "Literal", "LogicError", "Maxterms", "Minimize", "MinimizeAutomaton", "Minterms", "Modal", "ModalFormula", "ModalValid", "Models", "Nnf", "Not", "Or", "PDAClass", "Parse", "ParseDerivation", "ParseFO", "ParseFOProof", "ParseModal", "ParseProof", "ParseRegex", "ParseResolution", "ParseTerm", "Pda", "Plan", "Prenex", "PrimeImplicants", "Product", "Proof", "Prove", "ProveSequent", "Recursive", "RegexToNFA", "ResolutionProof", "Resolve", "RuleSet", "Rules", "SYSTEMS", "Satisfiable", "SatisfiableClauses", "Sequent", "SequentClass", "ShowModalTree", "ShowTableau", "ShowTree", "Simplify", "Skolemize", "Structure", "StructureClass", "Syllogism", "TRUE", "TableBits", "Tableau", "TableauClass", "TableauProof", "TableauRules", "Term", "ToDFA", "ToRegex", "TruthTable", "Tseitin", "Turing", "TuringMachine", "Valid", "ValidOnFrame", "ValidSyllogisms", "Xor"],
  chaos: ["Affine", "AffineSimilarity", "Attractors", "BifurcationDiagram", "BifurcationPoint", "BoxCounting", "Cantor", "CatMap", "ChaosError", "DigitCantor", "Doubling", "Elementary", "ElementaryClass", "Flow", "FlowClass", "Help", "Henon", "Horseshoe", "HorseshoeClass", "IFS", "InvariantDensity", "IteratedMap", "Itinerary", "Julia", "JuliaPoint", "Kneading", "LSystemClass", "Life", "LifeClass", "Logistic", "Lorenz", "Lsystem", "Lsystems", "Lyapunov", "LyapunovExponent", "Mandelbrot", "MandelbrotPoint", "Map", "Moran", "NewtonBasins", "Patterns", "Pendulum", "PeriodDoubling", "PeriodicWindow", "PixelGrid", "Plan", "PlaneMap", "PlaneMapClass", "Q3", "Quadratic", "Rossler", "Seeded", "Sensitivity", "Sharkovskii", "ShowRows", "StandardMap", "Superstable", "Tent", "TorusMap", "TorusMapClass", "VanDerPol"],
  geo: ["Affine", "AffinePlane", "AllTopologies", "Angle", "AngleBisector", "AngleClass", "AngleOfCos", "AngleOfTurns", "AnglePI", "AngleRIGHT", "AngleSum", "AngleZERO", "AntipodalMap", "Box", "Brianchon", "Circle", "CircleClass", "CircleFromEquation", "Circumcircle", "ClassifySurface", "ClosestPair", "Collinear", "CollinearP", "Concurrent", "ConcurrentP", "Concyclic", "Cone", "Configuration", "ConfigurationClass", "Conic", "ConicCoefficients", "ConicFromCoefficients", "ConicProperties", "ConicThrough", "Construction", "ConstructionClass", "ConstructionFrames", "ConvexHull", "CountTopologies", "Cross", "CrossRatio", "Cylinder", "Delaunay", "Desargues", "Dilation", "Distance", "Distance2", "Dot", "Equator", "ExteriorAngle", "Fano", "FigureASCII", "FigurePDF", "FigurePNG", "FigureSVG", "FigureSymmetry", "FigureTikZ", "FiniteAffinePlane", "FiniteProjectivePlane", "FiniteSpace", "FiniteSpaceClass", "FiniteSpaces", "Foot", "FormatEdgeWord", "FramesPNG", "FramesSVG", "FriezeGroup", "Friezes", "FromBasis", "FromGraphics", "FromHalfPlane", "FromHyperboloid", "FromKlein", "FromPreorder", "FromStereographic", "GeoError", "GeoExpr", "GeoFigure", "GeoPoint", "Glide", "GreatCircle", "GreatCircleClass", "HCircleClass", "HIdeal", "HIsometry", "HLineClass", "HPointClass", "HTriangleClass", "HarmonicConjugate", "Hbisector", "Hcircle", "Help", "HhalfTurn", "Hline", "Hmidpoint", "Horigin", "Horocycle", "Hpoint", "Hreflection", "Hrotation", "Htranslation", "Htriangle", "HyperbolicFigure", "HyperbolicTiling", "HyperbolicTilingFigure", "Ideal", "Identity", "InCircle", "Incidence", "IncidenceClass", "IncidenceFigure", "InteriorAngle", "Inversion", "IsVisible", "Join", "LatLon", "LatticePointsOn", "Length", "LengthOfCosh", "LengthOfExp", "LengthOfSinh", "Line", "Line3", "Line3Class", "LineAtInfinity", "LineClass", "Lune", "Meet", "MeetLines", "Metric", "Midpoint", "N", "NorthPole", "Num", "OnSegment", "Orientation", "PLineClass", "PPointClass", "Pappus", "Parallel", "ParallelPostulate", "ParallelThrough", "ParseEdgeWord", "Pascal", "Perpendicular", "PerpendicularBisector", "PerpendicularThrough", "PiTimes", "Pick", "Plan", "Plane", "PlaneClass", "Pline", "Point", "PointClass", "PointSlope", "Polygon", "PolygonAngle", "PolygonClass", "Polyhedron", "PolyhedronClass", "Ppoint", "Prism", "ProjectivePlane", "Projectivity", "ProjectivityClass", "ProjectivityFrom", "Proof", "Proofs", "Provable", "Reflect", "Reflection", "RegularPolygon", "RegularTilings", "Rotation", "SCircleClass", "SIsometry", "SPointClass", "STriangleClass", "Schlafli", "Scircle", "SegmentIntersection", "Similar", "Simplicial", "SimplicialComplex", "SimplicialComplexClass", "SlopeIntercept", "SolidPicture", "Solids", "Sphere", "Spoint", "Srotation", "Striangle", "Surface", "SurfaceClass", "TangentLength", "Tangents", "Theorems", "TilingFigure", "TilingPatch", "ToGraphics", "ToSurd", "Transform", "Translation", "Triangle", "TriangleClass", "TripleProduct", "TurnsOfCos", "UniformTiling", "Vector", "VectorClass", "VertexTypes", "VisiblePoints", "Voronoi", "Wallpaper", "WallpaperFigure", "WallpaperGroup"],
  finance: ["Allocate", "Amount", "Annuity", "BinomialTree", "BlackScholes", "Bond", "BondClass", "Bootstrap", "CalendarDate", "Capm", "Compare", "CompareLoans", "Compound", "DAY_COUNTS", "DEPRECIATIONValue", "Date", "DayCount", "DaysBetween", "DeMoivre", "Depreciation", "DiscountFactor", "Dual", "EffectiveRate", "Endowment", "EquivalentRate", "Exp", "FinanceError", "Format", "FutureValue", "Help", "Immunise", "ImpliedVolatility", "Irr", "IsLeap", "LevelPayment", "LifeAnnuity", "LifeInsurance", "LifeTable", "LifeTableClass", "Ln", "Loan", "LoanAPR", "MONEY_ROUNDING", "Mirr", "MoneyRounder", "NetPremium", "NominalRate", "NominalValue", "NormalCdf", "NormalPdf", "Npv", "Parity", "Payback", "Perpetuity", "Plan", "Portfolio", "PortfolioClass", "Power", "PresentValue", "Process", "Processes", "PureEndowment", "Rate", "RateRoots", "RealRate", "RealValue", "Refinance", "Reserve", "ReturnsFrom", "Revolving", "Round", "Scenario", "ScenarioClass", "Sensitivity", "SequenceRisk", "Show", "SimpleInterest", "Simulate", "Simulation", "SolveExact", "Strategy", "TaxSchedule", "Tvm", "Xirr", "Xnpv", "YieldCurve", "YieldCurveClass"]
};

// ../rix-bridge/src/shelf.js
var text = (value) => ({ type: "string", value: String(value) });
var sequence = (values) => ({ type: "sequence", values });
var ONE = new Integer(1n);
var method = (name, impl) => ({ type: "method_builtin", name, impl });
var modules = new Map;
var syncRequire;
function requireHere() {
  if (syncRequire === undefined) {
    try {
      syncRequire = globalThis.process?.getBuiltinModule?.("node:module")?.createRequire(import.meta.url) ?? null;
    } catch {
      syncRequire = null;
    }
  }
  return syncRequire;
}
function known(name) {
  const entry = LIBRARIES.find((library) => library.name === String(name).toLowerCase());
  if (!entry)
    throw new Error(`The Shelf has no library ${name}; it has ${LIBRARIES.map((library) => library.name).join(", ")}`);
  return entry.name;
}
function modulesOf(name) {
  if (!modules.has(name)) {
    const require2 = requireHere();
    if (!require2) {
      throw new Error(`.shelf.${name} is not loaded, and this host cannot load a library in the middle of a calculation; the host should await preloadShelf(["${name}"]) first`);
    }
    modules.set(name, LOADERS[name].loadNow(require2));
  }
  return modules.get(name);
}
function shelfLibrariesIn(source, mount = "shelf") {
  const found = new Set;
  const pattern = new RegExp(`\\.${mount}\\s*\\.\\s*([A-Za-z]+)`, "g");
  for (const match of String(source).matchAll(pattern)) {
    const name = match[1].toLowerCase();
    if (LOADERS[name])
      found.add(name);
  }
  for (const match of String(source).matchAll(/\.Load\s*\(([^)]*)\)/g)) {
    for (const quoted of match[1].matchAll(/"([A-Za-z]+)"/g))
      if (LOADERS[quoted[1].toLowerCase()])
        found.add(quoted[1].toLowerCase());
  }
  return [...found];
}
async function preloadShelf(which = LIBRARIES.map((library) => library.name)) {
  for (const name of [which].flat().map(known)) {
    if (!modules.has(name))
      modules.set(name, await LOADERS[name].load());
  }
  return loadedShelfLibraries();
}
function loadedShelfLibraries() {
  return LIBRARIES.map((library) => library.name).filter((name) => modules.has(name));
}
function floatCall(systemContext) {
  const entry = systemContext?.get?.("float");
  const value = entry && Object.prototype.hasOwnProperty.call(entry, "value") ? entry.value : entry;
  const call = value?._ext instanceof Map ? value._ext.get("BINARY64") : null;
  return typeof call?.impl === "function" ? call.impl : null;
}
function install({ systemContext, registry, metadata = {}, options: pluginOptions = {} }) {
  support.binary64 = floatCall(systemContext);
  const built = new Map;
  const tableOf = (name) => {
    if (!built.has(name)) {
      const { library, manifest, curated } = modulesOf(name);
      built.set(name, buildLibrary({
        name,
        library,
        manifest,
        systemContext,
        registry,
        curated: curated ? { helpers: curated.HELPERS, setup: curated.setup, help: curated.HELP, hooks: curated.HOOKS } : {}
      }));
    }
    return built.get(name);
  };
  const shelf = new Map([["immutable", ONE]]);
  for (const entry of LIBRARIES) {
    const { name } = entry;
    const extension = new Map([["immutable", ONE]]);
    for (const rixName of names_default[name]) {
      const key = rixName.toUpperCase();
      extension.set(key, method(rixName, (args, context, evaluate, invoke) => {
        enter(context, evaluate);
        const call = tableOf(name).calls.get(key);
        if (!call)
          throw new Error(`.shelf.${name}.${rixName} is listed but the library does not have it; run bun run generate in rix-bridge`);
        return call.impl(args, context, evaluate, invoke);
      }));
    }
    extension.set("HELP", method("Help", (args) => {
      if (args[1]?.type !== "string")
        return sequence(names_default[name].map(text));
      return text(tableOf(name).help(args[1].value));
    }));
    shelf.set(name, {
      type: "map",
      entries: new Map([["library", text(entry.module ?? `@ratmath/${name}`)], ["about", text(entry.summary)]]),
      _ext: extension
    });
  }
  const loaded = () => sequence(LIBRARIES.map((entry) => entry.name).filter((name) => built.has(name)).map(text));
  shelf.set("HELP", method("Help", () => ({ type: "map", entries: new Map(LIBRARIES.map((entry) => [entry.name, text(entry.summary)])) })));
  shelf.set("LOADED", method("Loaded", loaded));
  shelf.set("LOAD", method("Load", (args) => {
    for (const arg of args.slice(1)) {
      for (const item of arg?.type === "sequence" ? arg.values : [arg])
        tableOf(known(item?.value ?? item));
    }
    return loaded();
  }));
  const collection = {
    type: "map",
    entries: new Map(LIBRARIES.map((entry) => [entry.name, text(entry.summary)])),
    _ext: shelf
  };
  systemContext.registerHostValue(pluginOptions.as || metadata.mount || "shelf", collection, {
    doc: metadata.description || "",
    groups: metadata.groups || [],
    pluginId: metadata.id
  });
  return collection;
}

// ../rix-bridge/plugins/shelf/shelf.plugin.rix.js
var metadata = {
  id: "ratmath-shelf",
  description: "The RatMath Shelf: every ratmath library, each loaded when first used (.shelf.linalg, .shelf.stats, ...).",
  kind: "host",
  mount: "shelf",
  exports: [
    "algebraic",
    "analytic",
    "linalg",
    "graphics",
    "structures",
    "symbolic",
    "complex",
    "cayley",
    "discrete",
    "stats",
    "numtheory",
    "logic",
    "chaos",
    "geo",
    "finance",
    "Help",
    "Load",
    "Loaded"
  ],
  groups: [
    "RatMath",
    "Exact"
  ],
  requires: [
    "rix.float@2"
  ],
  permissions: [],
  deterministic: true,
  defaultEnabled: false
};
// ../rix-bridge/browser.js
function registerShelf(catalog) {
  const known = catalog.list().some((entry) => entry.id === metadata.id);
  if (!known)
    catalog.addMetadata(metadata, { kind: "host" });
  catalog.registerInstaller(metadata.id, install);
  return metadata.id;
}
async function prepareShelf(catalog, source) {
  const id = registerShelf(catalog);
  await preloadShelf(shelfLibrariesIn(source));
  return id;
}
export {
  LIBRARIES,
  install,
  loadedShelfLibraries,
  metadata,
  preloadShelf,
  prepareShelf,
  registerShelf,
  shelfLibrariesIn
};

//# debugId=E181D5AC855CD22464756E2164756E21
//# sourceMappingURL=chunk-qmz4wqgp.js.map
