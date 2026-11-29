import {
  __export
} from "./chunk-mzfj4et8.js";

// ../shelf/logic/index.js
var exports_logic = {};
__export(exports_logic, {
  Automaton: () => Automaton2,
  Circuit: () => Circuit2,
  Derivation: () => Derivation2,
  FALSE: () => FALSE2,
  FFALSE: () => FFALSE2,
  FOFormula: () => FOFormula2,
  FTRUE: () => FTRUE2,
  Formula: () => Formula2,
  Grammar: () => Grammar2,
  Kripke: () => Kripke2,
  LogicError: () => LogicError2,
  ModalFormula: () => ModalFormula2,
  PDA: () => PDA2,
  Proof: () => Proof2,
  ResolutionProof: () => ResolutionProof2,
  SYSTEMS: () => SYSTEMS2,
  Sequent: () => Sequent2,
  Structure: () => Structure2,
  TRUE: () => TRUE2,
  Tableau: () => Tableau2,
  Term: () => Term2,
  TuringMachine: () => TuringMachine2,
  adders: () => adders2,
  and: () => and2,
  atom: () => atom2,
  automaton: () => automaton2,
  binaryIncrement: () => binaryIncrement2,
  calculi: () => calculi2,
  calculus: () => calculus2,
  categorical: () => categorical2,
  categoricalText: () => categoricalText2,
  checkDerivation: () => checkDerivation2,
  checkFOProof: () => checkFOProof2,
  checkProof: () => checkProof2,
  checkResolution: () => checkResolution2,
  checkTableau: () => checkTableau2,
  circuit: () => circuit2,
  circuitFrom: () => circuitFrom2,
  circuitsEquivalent: () => circuitsEquivalent2,
  classify: () => classify2,
  clause: () => clause2,
  clauses: () => clauses2,
  cnf: () => cnf2,
  complement: () => complement2,
  complete: () => complete2,
  countModels: () => countModels2,
  countermodel: () => countermodel2,
  dnf: () => dnf2,
  entails: () => entails2,
  equivalent: () => equivalent2,
  equivalentAutomata: () => equivalentAutomata2,
  evaluate: () => evaluate2,
  findModel: () => findModel2,
  fo: () => fo2,
  foEntails: () => foEntails2,
  foList: () => fos,
  foNnf: () => foNnf2,
  foRules: () => foRules2,
  foTableau: () => foTableau2,
  foldConstants: () => foldConstants2,
  forces: () => forces2,
  formula: () => formula2,
  formulas: () => formulas2,
  fromMaxterms: () => fromMaxterms2,
  fromMinterms: () => fromMinterms2,
  grammar: () => grammar2,
  hint: () => hint2,
  iff: () => iff2,
  implies: () => implies2,
  isCnf: () => isCnf2,
  isDnf: () => isDnf2,
  isNnf: () => isNnf2,
  isVariableName: () => isVariableName2,
  karnaugh: () => karnaugh2,
  kripke: () => kripke2,
  literal: () => literal2,
  maxterms: () => maxterms2,
  minimize: () => minimize2,
  minimizeAutomaton: () => minimize3,
  minterms: () => minterms2,
  modal: () => modal2,
  modalValid: () => modalValid2,
  models: () => models2,
  nnf: () => nnf2,
  not: () => not2,
  or: () => or2,
  parse: () => parse2,
  parseDerivation: () => parseDerivation2,
  parseFO: () => parseFO2,
  parseFOProof: () => parseFOProof2,
  parseModal: () => parseModal2,
  parseProof: () => parseProof2,
  parseRegex: () => parseRegex2,
  parseResolution: () => parseResolution2,
  parseTerm: () => parseTerm2,
  pda: () => pda2,
  plan: () => plan2,
  prenex: () => prenex2,
  primeImplicants: () => primeImplicants2,
  product: () => product2,
  prove: () => prove2,
  proveSequent: () => proveSequent2,
  recursive: () => recursive2,
  regexToNFA: () => regexToNFA2,
  resolve: () => resolve2,
  ruleSet: () => ruleSet2,
  rules: () => rules2,
  satisfiable: () => satisfiable2,
  satisfiableClauses: () => satisfiableClauses2,
  sequent: () => sequent2,
  showModalTree: () => showModalTree2,
  showTableau: () => showTableau2,
  showTree: () => showTree2,
  simplify: () => simplify2,
  skolemize: () => skolemize2,
  structure: () => structure2,
  syllogism: () => syllogism2,
  tableBits: () => tableBits2,
  tableau: () => tableau2,
  tableauProof: () => tableauProof2,
  tableauRules: () => tableauRules2,
  toDFA: () => toDFA2,
  toRegex: () => toRegex2,
  truthTable: () => truthTable2,
  tseitin: () => tseitin2,
  turing: () => turing2,
  valid: () => valid2,
  validOnFrame: () => validOnFrame2,
  validSyllogisms: () => validSyllogisms2,
  xor: () => xor2
});

// ../shelf/logic/src/formula.js
class LogicError2 extends Error {
  constructor(code, message, extra) {
    super(message);
    this.name = "LogicError";
    this.code = code;
    if (extra)
      Object.assign(this, extra);
  }
}
var refuse = (code, message, extra) => {
  throw new LogicError2(code, message, extra);
};
var BINARY = ["and", "or", "imp", "iff", "xor"];
var SYMBOL = {
  unicode: { not: "¬", and: "∧", or: "∨", imp: "→", iff: "↔", xor: "⊕", top: "⊤", bot: "⊥" },
  ascii: { not: "~", and: "&", or: "|", imp: "->", iff: "<->", xor: "xor", top: "true", bot: "false" },
  tex: { not: "\\lnot ", and: "\\land", or: "\\lor", imp: "\\to", iff: "\\leftrightarrow", xor: "\\oplus", top: "\\top", bot: "\\bot" },
  words: { not: "not ", and: "and", or: "or", imp: "implies", iff: "iff", xor: "xor", top: "true", bot: "false" }
};
var compareNames = (a, b) => {
  const ma = /^(.*?)(\d*)$/.exec(a);
  const mb = /^(.*?)(\d*)$/.exec(b);
  if (ma[1] !== mb[1])
    return ma[1] < mb[1] ? -1 : 1;
  const na = ma[2] === "" ? -1 : Number(ma[2]);
  const nb = mb[2] === "" ? -1 : Number(mb[2]);
  return na - nb || (a < b ? -1 : a > b ? 1 : 0);
};

class Formula2 {
  constructor(kind, a, b) {
    this.kind = kind;
    if (kind === "atom") {
      this.name = String(a);
      this.key = this.name;
    } else if (kind === "top" || kind === "bot") {
      this.key = SYMBOL.unicode[kind];
    } else if (kind === "not") {
      this.arg = a;
      this.key = "¬" + a.key;
    } else if (BINARY.includes(kind)) {
      this.left = a;
      this.right = b;
      this.key = "(" + a.key + SYMBOL.unicode[kind] + b.key + ")";
    } else
      throw new TypeError(`unknown kind of formula: ${kind}`);
    Object.freeze(this);
  }
  get parts() {
    return this.kind === "not" ? [this.arg] : this.left ? [this.left, this.right] : [];
  }
  get isAtom() {
    return this.kind === "atom";
  }
  get isLiteral() {
    return this.kind === "atom" || this.kind === "not" && this.arg.kind === "atom";
  }
  equals(other) {
    return other instanceof Formula2 ? other.key === this.key : formula2(other).key === this.key;
  }
  atoms() {
    const seen = new Set;
    const walk = (f) => f.kind === "atom" ? seen.add(f.name) : f.parts.forEach(walk);
    walk(this);
    return [...seen].sort(compareNames);
  }
  subformulas() {
    const seen = new Map;
    const walk = (f) => {
      if (seen.has(f.key))
        return;
      f.parts.forEach(walk);
      seen.set(f.key, f);
    };
    walk(this);
    return [...seen.values()];
  }
  get size() {
    return 1 + this.parts.reduce((s, p) => s + p.size, 0);
  }
  get depth() {
    return this.parts.length ? 1 + Math.max(...this.parts.map((p) => p.depth)) : 0;
  }
  evaluate(valuation) {
    const get = valuation instanceof Map ? (n) => valuation.get(n) : (n) => valuation[n];
    const go = (f) => {
      switch (f.kind) {
        case "atom": {
          const v = get(f.name);
          if (v === undefined)
            refuse("no-value", `the valuation gives no value to ${f.name}`);
          return Boolean(v);
        }
        case "top":
          return true;
        case "bot":
          return false;
        case "not":
          return !go(f.arg);
        case "and":
          return go(f.left) && go(f.right);
        case "or":
          return go(f.left) || go(f.right);
        case "imp":
          return !go(f.left) || go(f.right);
        case "iff":
          return go(f.left) === go(f.right);
        default:
          return go(f.left) !== go(f.right);
      }
    };
    return go(this);
  }
  substitute(map) {
    const table = map instanceof Map ? map : new Map(Object.entries(map));
    const ready = new Map([...table].map(([k, v]) => [k, formula2(v)]));
    const go = (f) => {
      if (f.kind === "atom")
        return ready.get(f.name) ?? f;
      if (f.kind === "not")
        return new Formula2("not", go(f.arg));
      if (f.left)
        return new Formula2(f.kind, go(f.left), go(f.right));
      return f;
    };
    return go(this);
  }
  toString({ style = "unicode" } = {}) {
    const sym = SYMBOL[style] ?? refuse("bad-argument", `unknown style ${style}`);
    const wrap = (f, bare) => bare ? show(f) : "(" + show(f) + ")";
    const show = (f) => {
      switch (f.kind) {
        case "atom":
          return style === "tex" ? texName(f.name) : f.name;
        case "top":
        case "bot":
          return sym[f.kind];
        case "not":
          return sym.not + wrap(f.arg, !f.arg.left);
        default: {
          const chain = f.kind === "and" || f.kind === "or";
          const l = wrap(f.left, !f.left.left || chain && f.left.kind === f.kind);
          const r = wrap(f.right, !f.right.left);
          return `${l} ${sym[f.kind]} ${r}`;
        }
      }
    };
    return show(this);
  }
  toTeX() {
    return this.toString({ style: "tex" });
  }
  toJSON() {
    return this.toString();
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return `Formula(${this.toString()})`;
  }
}
var texName = (name) => {
  const m = /^([A-Za-z])(\d+)$/.exec(name);
  if (m)
    return `${m[1]}_{${m[2]}}`;
  return name.length === 1 ? name : `\\mathit{${name.replace(/_/g, "\\_")}}`;
};
var TRUE2 = new Formula2("top");
var FALSE2 = new Formula2("bot");
var SYMBOLS = [
  ["_|_", "bot"],
  ["<->", "iff"],
  ["<=>", "iff"],
  ["↔", "iff"],
  ["≡", "iff"],
  ["⇔", "iff"],
  ["⟷", "iff"],
  ["->", "imp"],
  ["=>", "imp"],
  ["→", "imp"],
  ["⊃", "imp"],
  ["⇒", "imp"],
  ["⟶", "imp"],
  ["/\\", "and"],
  ["&&", "and"],
  ["&", "and"],
  ["∧", "and"],
  ["^", "and"],
  ["·", "and"],
  ["\\/", "or"],
  ["||", "or"],
  ["|", "or"],
  ["∨", "or"],
  ["⊕", "xor"],
  ["⊻", "xor"],
  ["¬", "not"],
  ["~", "not"],
  ["!", "not"],
  ["∼", "not"],
  ["⊤", "top"],
  ["⊥", "bot"],
  ["(", "("],
  [")", ")"],
  ["[", "("],
  ["]", ")"]
];
var WORDS = {
  not: "not",
  and: "and",
  or: "or",
  implies: "imp",
  iff: "iff",
  xor: "xor",
  true: "top",
  false: "bot",
  NOT: "not",
  AND: "and",
  OR: "or",
  IMPLIES: "imp",
  IFF: "iff",
  XOR: "xor",
  TRUE: "top",
  FALSE: "bot"
};
function tokens(text) {
  const out = [];
  let i = 0;
  scan:
    while (i < text.length) {
      const ch = text[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      for (const [s, type] of SYMBOLS) {
        if (text.startsWith(s, i)) {
          out.push({ type, at: i, text: s });
          i += s.length;
          continue scan;
        }
      }
      const m = /^[A-Za-z_][A-Za-z0-9_]*'*/.exec(text.slice(i));
      if (m) {
        const word = m[0];
        out.push(Object.hasOwn(WORDS, word) ? { type: WORDS[word], at: i, text: word } : { type: "atom", at: i, text: word });
        i += word.length;
        continue;
      }
      if (ch === "1" || ch === "0") {
        out.push({ type: ch === "1" ? "top" : "bot", at: i, text: ch });
        i++;
        continue;
      }
      refuse("syntax", `unexpected "${ch}" at position ${i + 1} in "${text}"`, { position: i });
    }
  return out;
}
function parse2(text) {
  if (typeof text !== "string")
    throw new TypeError("parse takes text");
  const toks = tokens(text);
  let pos = 0;
  const peek = () => toks[pos]?.type;
  const fail = (what) => {
    const t = toks[pos];
    refuse("syntax", t ? `${what}, but found "${t.text}" at position ${t.at + 1} in "${text}"` : `${what}, but "${text}" ends`, { position: t ? t.at : text.length });
  };
  const level = (ops, next, rightAssoc) => {
    const go = () => {
      let left = next();
      while (ops.includes(peek())) {
        const kind = toks[pos++].type;
        if (rightAssoc)
          return new Formula2(kind, left, go());
        left = new Formula2(kind, left, next());
      }
      return left;
    };
    return go;
  };
  const unary = () => {
    const t = toks[pos];
    if (!t)
      fail("a formula was expected");
    if (t.type === "not") {
      pos++;
      return new Formula2("not", unary());
    }
    if (t.type === "atom") {
      pos++;
      return new Formula2("atom", t.text);
    }
    if (t.type === "top" || t.type === "bot") {
      pos++;
      return t.type === "top" ? TRUE2 : FALSE2;
    }
    if (t.type === "(") {
      pos++;
      const inner = iffLevel();
      if (peek() !== ")")
        fail('a ")" was expected');
      pos++;
      return inner;
    }
    return fail("a formula was expected");
  };
  const andLevel = level(["and"], unary);
  const xorLevel = level(["xor"], andLevel);
  const orLevel = level(["or"], xorLevel);
  const impLevel = level(["imp"], orLevel, true);
  const iffLevel = level(["iff"], impLevel);
  const result = iffLevel();
  if (pos < toks.length)
    fail("a connective was expected");
  return result;
}
function formula2(x) {
  if (x instanceof Formula2)
    return x;
  if (typeof x === "string")
    return parse2(x);
  throw new TypeError(`cannot read ${x} as a formula`);
}
var atom2 = (name) => {
  if (!/^[^\s()]+$/.test(String(name)))
    refuse("bad-argument", `"${name}" cannot be the name of an atom`);
  return new Formula2("atom", name);
};
var not2 = (f) => new Formula2("not", formula2(f));
var fold = (kind, empty) => (...fs) => {
  const list = fs.flat().map(formula2);
  return list.length ? list.reduce((a, b) => new Formula2(kind, a, b)) : empty;
};
var and2 = fold("and", TRUE2);
var or2 = fold("or", FALSE2);
var implies2 = (a, b) => new Formula2("imp", formula2(a), formula2(b));
var iff2 = (a, b) => new Formula2("iff", formula2(a), formula2(b));
var xor2 = (a, b) => new Formula2("xor", formula2(a), formula2(b));
function formulas2(x) {
  if (x === undefined || x === null)
    return [];
  if (Array.isArray(x))
    return x.map(formula2);
  if (typeof x === "string") {
    return x.trim() === "" ? [] : x.split(/[,;]/).map((s) => parse2(s));
  }
  return [formula2(x)];
}
function matchSchema(schema, f, bind) {
  if (schema.kind === "atom") {
    const had = bind.get(schema.name);
    if (had)
      return had.key === f.key;
    bind.set(schema.name, f);
    return true;
  }
  if (schema.kind !== f.kind)
    return false;
  if (schema.kind === "not")
    return matchSchema(schema.arg, f.arg, bind);
  if (schema.left)
    return matchSchema(schema.left, f.left, bind) && matchSchema(schema.right, f.right, bind);
  return true;
}
var GREEK = { A: "φ", B: "ψ", C: "χ", D: "θ" };
function fillSchema(schema, bind) {
  const go = (f) => {
    if (f.kind === "atom")
      return bind.get(f.name) ?? new Formula2("atom", GREEK[f.name] ?? f.name);
    if (f.kind === "not")
      return new Formula2("not", go(f.arg));
    if (f.left)
      return new Formula2(f.kind, go(f.left), go(f.right));
    return f;
  };
  return go(schema);
}
// ../shelf/logic/src/semantics.js
var TABLE_LIMIT = 22;
var atomsOf = (fs, given) => {
  if (given)
    return given.map(String);
  const seen = new Set;
  for (const f of fs)
    for (const a of f.atoms())
      seen.add(a);
  return [...seen].sort(compareNames);
};
function atomColumn(j, n) {
  const h = 1n << BigInt(n - 1 - j);
  let m = (1n << h) - 1n << h;
  for (let len = 2n * h;len < 1n << BigInt(n); len *= 2n)
    m |= m << len;
  return m;
}
var allRows = (n) => n === 0 ? 1n : (1n << (1n << BigInt(n)) - 1n) - 1n << 1n | 1n;
function tableBits2(f, atoms) {
  const g = formula2(f);
  const names = atomsOf([g], atoms);
  const n = names.length;
  if (n > TABLE_LIMIT)
    refuse("too-large", `a table over ${n} atoms has 2^${n} rows; use satisfiable() or valid() instead`);
  const tooBig = (e) => {
    if (e instanceof RangeError)
      refuse("too-large", `a table over ${n} atoms (2^${n} rows) is larger than this JavaScript engine can hold as one number; use satisfiable() or valid() instead`);
    throw e;
  };
  let all, cols;
  try {
    all = allRows(n);
    cols = new Map(names.map((name, j) => [name, atomColumn(j, n)]));
  } catch (e) {
    tooBig(e);
  }
  const memo = new Map;
  const go = (h) => {
    const had = memo.get(h.key);
    if (had !== undefined)
      return had;
    let v;
    switch (h.kind) {
      case "atom":
        v = cols.get(h.name);
        if (v === undefined)
          refuse("bad-argument", `the atom ${h.name} is not among the columns ${names.join(", ")}`);
        break;
      case "top":
        v = all;
        break;
      case "bot":
        v = 0n;
        break;
      case "not":
        v = all ^ go(h.arg);
        break;
      case "and":
        v = go(h.left) & go(h.right);
        break;
      case "or":
        v = go(h.left) | go(h.right);
        break;
      case "imp":
        v = all ^ go(h.left) | go(h.right);
        break;
      case "iff":
        v = all ^ go(h.left) ^ go(h.right);
        break;
      default:
        v = go(h.left) ^ go(h.right);
    }
    memo.set(h.key, v);
    return v;
  };
  try {
    return go(g);
  } catch (e) {
    tooBig(e);
  }
}
var rowAssignment = (names, r) => Object.fromEntries(names.map((name, j) => [name, Boolean(r >> names.length - 1 - j & 1)]));
function truthTable2(input, { atoms, subformulas = false, order = "TF" } = {}) {
  const fs = Array.isArray(input) ? input.map(formula2) : [formula2(input)];
  if (!fs.length)
    refuse("bad-argument", "a truth table needs a formula");
  const names = atomsOf(fs, atoms);
  const n = names.length;
  if (n > 16)
    refuse("too-large", `a table over ${n} atoms has ${2 ** n} rows, which is too many to write out; tableBits, countModels and satisfiable do not write them out`);
  let columns = fs;
  if (subformulas) {
    const seen = new Map;
    for (const f of fs)
      for (const s of f.subformulas())
        if (s.kind !== "atom")
          seen.set(s.key, s);
    for (const f of fs) {
      seen.delete(f.key);
      seen.set(f.key, f);
    }
    columns = [...seen.values()];
  }
  const bits = columns.map((c) => tableBits2(c, names));
  const total = 2 ** n;
  const rows = [];
  for (let i = 0;i < total; i++) {
    const r = order === "FT" ? i : total - 1 - i;
    const values = bits.map((b) => Boolean(b >> BigInt(r) & 1n));
    rows.push({ index: r, assignment: rowAssignment(names, r), values, value: values[values.length - 1] });
  }
  const trueRows = rows.filter((r) => r.value).length;
  const kind = trueRows === total ? "tautology" : trueRows === 0 ? "contradiction" : "contingent";
  return {
    atoms: names,
    columns,
    rows,
    kind,
    trueRows,
    toString({ symbols = ["T", "F"], style = "unicode" } = {}) {
      const heads = [...names, ...columns.map((c) => c.toString({ style }))];
      const lines = [heads.join(" │ ")];
      lines.push(heads.map((h) => "─".repeat([...h].length)).join("─┼─"));
      for (const row of rows) {
        const cells = [...names.map((a) => row.assignment[a]), ...row.values].map((v) => v ? symbols[0] : symbols[1]);
        lines.push(cells.map((c, i) => c.padEnd([...heads[i]].length)).join(" │ ").trimEnd());
      }
      return lines.join(`
`);
    }
  };
}
var setBits = (b, limit = Infinity) => {
  const out = [];
  for (let r = 0;b > 0n && out.length < limit; r++, b >>= 1n)
    if (b & 1n)
      out.push(r);
  return out;
};
function minterms2(f, atoms) {
  return setBits(tableBits2(f, atoms));
}
function maxterms2(f, atoms) {
  const g = formula2(f);
  const names = atomsOf([g], atoms);
  return setBits(allRows(names.length) ^ tableBits2(g, names));
}
function countModels2(f, atoms) {
  let b = tableBits2(f, atoms);
  let c = 0n;
  const hex = b.toString(16);
  for (const ch of hex)
    c += BigInt([0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4][parseInt(ch, 16)]);
  return c;
}
function models2(f, { atoms, limit = 1024 } = {}) {
  const g = formula2(f);
  const names = atomsOf([g], atoms);
  return setBits(tableBits2(g, names), limit).map((r) => rowAssignment(names, r));
}
var literalRow = (names, r, positive) => names.map((name, j) => {
  const on = Boolean(r >> names.length - 1 - j & 1);
  return on === positive ? atom2(name) : not2(atom2(name));
});
function fromMinterms2(atoms, rows) {
  const names = atoms.map(String);
  return or2(rows.map((r) => and2(literalRow(names, r, true))));
}
function fromMaxterms2(atoms, rows) {
  const names = atoms.map(String);
  return and2(rows.map((r) => or2(literalRow(names, r, false))));
}
// ../shelf/logic/src/normal.js
var N = (f) => new Formula2("not", f);
var B = (kind, a, b) => new Formula2(kind, a, b);
function foldConstants2(input) {
  const go = (f) => {
    if (!f.parts.length)
      return f;
    if (f.kind === "not") {
      const a = go(f.arg);
      return a === TRUE2 ? FALSE2 : a === FALSE2 ? TRUE2 : a === f.arg ? f : N(a);
    }
    const l = go(f.left);
    const r = go(f.right);
    const lt = l === TRUE2, lf = l === FALSE2, rt = r === TRUE2, rf = r === FALSE2;
    switch (f.kind) {
      case "and":
        if (lf || rf)
          return FALSE2;
        if (lt)
          return r;
        if (rt)
          return l;
        break;
      case "or":
        if (lt || rt)
          return TRUE2;
        if (lf)
          return r;
        if (rf)
          return l;
        break;
      case "imp":
        if (lf || rt)
          return TRUE2;
        if (lt)
          return r;
        if (rf)
          return go(N(l));
        break;
      case "iff":
        if (lt)
          return r;
        if (rt)
          return l;
        if (lf)
          return go(N(r));
        if (rf)
          return go(N(l));
        break;
      default:
        if (lf)
          return r;
        if (rf)
          return l;
        if (lt)
          return go(N(r));
        if (rt)
          return go(N(l));
    }
    return l === f.left && r === f.right ? f : B(f.kind, l, r);
  };
  return go(formula2(input));
}
function nnf2(input) {
  const go = (f, neg) => {
    switch (f.kind) {
      case "atom":
        return neg ? N(f) : f;
      case "top":
        return neg ? FALSE2 : TRUE2;
      case "bot":
        return neg ? TRUE2 : FALSE2;
      case "not":
        return go(f.arg, !neg);
      case "and":
        return B(neg ? "or" : "and", go(f.left, neg), go(f.right, neg));
      case "or":
        return B(neg ? "and" : "or", go(f.left, neg), go(f.right, neg));
      case "imp":
        return neg ? B("and", go(f.left, false), go(f.right, true)) : B("or", go(f.left, true), go(f.right, false));
      default: {
        const same = f.kind === "iff" !== neg;
        return same ? B("and", B("or", go(f.left, true), go(f.right, false)), B("or", go(f.left, false), go(f.right, true))) : B("and", B("or", go(f.left, false), go(f.right, false)), B("or", go(f.left, true), go(f.right, true)));
      }
    }
  };
  return go(formula2(input), false);
}
var byVar = (a, b) => Math.abs(a) - Math.abs(b) || b - a;
function tidyClause(lits) {
  const c = [...new Set(lits)].sort(byVar);
  for (let i = 1;i < c.length; i++)
    if (c[i] === -c[i - 1])
      return null;
  return c;
}
function dedupe(clauses) {
  const seen = new Map;
  for (const c of clauses)
    seen.set(c.join(","), c);
  return [...seen.values()];
}
function subsume(clauses) {
  if (clauses.length > 3000)
    return clauses;
  const sorted = [...clauses].sort((a, b) => a.length - b.length);
  const kept = [];
  for (const c of sorted) {
    const set = new Set(c);
    if (!kept.some((k) => k.every((l) => set.has(l))))
      kept.push(c);
  }
  return kept;
}
var orderClauses = (clauses) => [...clauses].sort((a, b) => {
  for (let i = 0;i < Math.min(a.length, b.length); i++)
    if (a[i] !== b[i])
      return byVar(a[i], b[i]);
  return a.length - b.length;
});
function distribute(f, number, limit) {
  const go = (g) => {
    switch (g.kind) {
      case "atom":
        return [[number(g.name)]];
      case "not":
        return [[-number(g.arg.name)]];
      case "top":
        return [];
      case "bot":
        return [[]];
      case "and":
        return dedupe([...go(g.left), ...go(g.right)]);
      default: {
        const L = go(g.left);
        const R = go(g.right);
        if (L.length * R.length > limit * 4)
          refuse("too-large", `distribution passes ${limit} clauses; ask for method "tseitin", which stays small`);
        const out = [];
        for (const a of L)
          for (const b of R) {
            const c = tidyClause([...a, ...b]);
            if (c)
              out.push(c);
          }
        const d = subsume(dedupe(out));
        if (d.length > limit)
          refuse("too-large", `distribution passes ${limit} clauses; ask for method "tseitin", which stays small`);
        return d;
      }
    }
  };
  return orderClauses(subsume(go(f)));
}
var numbering = (names) => {
  const index = new Map(names.map((n, i) => [n, i + 1]));
  return { names: [null, ...names], number: (n) => index.get(n) };
};
var litFormula = (names) => (l) => l > 0 ? atom2(names[l]) : not2(atom2(names[-l]));
function cnf2(input, { method = "distribute", limit = 5000, atoms } = {}) {
  const f = formula2(input);
  if (method === "table") {
    const names = atomsOf([f], atoms);
    return fromMaxterms2(names, maxterms2(f, names));
  }
  if (method === "tseitin")
    return tseitin2(f).formula;
  if (method !== "distribute")
    refuse("bad-argument", `unknown method ${method}`);
  const { names, number } = numbering(f.atoms());
  const cs = distribute(nnf2(foldConstants2(f)), number, limit);
  return and2(cs.map((c) => or2(c.map(litFormula(names)))));
}
function dnf2(input, { method = "distribute", limit = 5000, atoms } = {}) {
  const f = formula2(input);
  if (method === "table") {
    const names = atomsOf([f], atoms);
    return fromMinterms2(names, minterms2(f, names));
  }
  if (method !== "distribute")
    refuse("bad-argument", `unknown method ${method}`);
  const { names, number } = numbering(f.atoms());
  const cs = distribute(nnf2(foldConstants2(N(f))), number, limit);
  return or2(cs.map((c) => and2(c.map((l) => litFormula(names)(-l)))));
}
function tseitinClauses(fs, names, number) {
  const fresh = new Map;
  const definitions = [];
  const clauses = [];
  const used = new Set(names.slice(1));
  let counter = 0;
  const newVar = (f) => {
    let name;
    do
      name = `_${++counter}`;
    while (used.has(name));
    names.push(name);
    definitions.push({ atom: name, formula: f });
    return names.length - 1;
  };
  const lit = (f) => {
    if (f.kind === "atom")
      return number(f.name);
    if (f.kind === "not")
      return -lit(f.arg);
    const had = fresh.get(f.key);
    if (had)
      return had;
    const a = lit(f.left);
    const b = lit(f.right);
    const x = newVar(f);
    fresh.set(f.key, x);
    const add = (...c) => {
      const t = tidyClause(c);
      if (t)
        clauses.push(t);
    };
    switch (f.kind) {
      case "and":
        add(-x, a);
        add(-x, b);
        add(x, -a, -b);
        break;
      case "or":
        add(x, -a);
        add(x, -b);
        add(-x, a, b);
        break;
      case "imp":
        add(x, a);
        add(x, -b);
        add(-x, -a, b);
        break;
      case "iff":
        add(-x, -a, b);
        add(-x, a, -b);
        add(x, a, b);
        add(x, -a, -b);
        break;
      default:
        add(-x, a, b);
        add(-x, -a, -b);
        add(x, -a, b);
        add(x, a, -b);
    }
    return x;
  };
  for (const f of fs) {
    if (f === TRUE2)
      continue;
    if (f === FALSE2)
      clauses.push([]);
    else
      clauses.push([lit(f)]);
  }
  return { clauses: dedupe(clauses), definitions };
}
var showLit = (names) => (l) => l > 0 ? names[l] : "¬" + names[-l];
function tseitin2(input) {
  const f = foldConstants2(formula2(input));
  const { names, number } = numbering(f.atoms());
  const { clauses: cs, definitions } = tseitinClauses([f], names, number);
  return {
    formula: and2(cs.map((c) => or2(c.map(litFormula(names))))),
    clauses: cs.map((c) => c.map(showLit(names))),
    definitions,
    atoms: names.slice(1)
  };
}
function solverClauses(fs, { method = "auto", limit = 400 } = {}) {
  const folded = fs.map((f) => foldConstants2(f));
  const all = new Set;
  for (const f of folded)
    for (const a of f.atoms())
      all.add(a);
  const { names, number } = numbering([...all].sort(compareNames));
  if (method === "auto" || method === "distribute") {
    try {
      let cs = [];
      for (const f of folded) {
        cs.push(...distribute(nnf2(f), number, method === "auto" ? limit : 20000));
        if (method === "auto" && cs.length > limit)
          refuse("too-large", "over the limit");
      }
      return { clauses: orderClauses(dedupe(cs)), names, method: "distribute", definitions: [] };
    } catch (e) {
      if (method !== "auto" || e.code !== "too-large")
        throw e;
    }
  } else if (method !== "tseitin")
    refuse("bad-argument", `unknown method ${method}`);
  const { clauses: cs, definitions } = tseitinClauses(folded, names, number);
  return { clauses: cs, names, method: "tseitin", definitions };
}
function clauses2(input, { method = "distribute" } = {}) {
  const r = solverClauses([formula2(input)], { method });
  return r.clauses.map((c) => c.map(showLit(r.names)));
}
var flat = (f, kind) => f.kind === kind ? [...flat(f.left, kind), ...flat(f.right, kind)] : [f];
var constant = (f) => f === TRUE2 || f === FALSE2;
function isNnf2(input) {
  const go = (f) => f.isLiteral || constant(f) || (f.kind === "and" || f.kind === "or") && go(f.left) && go(f.right);
  return go(formula2(input));
}
function isCnf2(input) {
  const f = formula2(input);
  return constant(f) || flat(f, "and").every((c) => flat(c, "or").every((l) => l.isLiteral));
}
function isDnf2(input) {
  const f = formula2(input);
  return constant(f) || flat(f, "or").every((c) => flat(c, "and").every((l) => l.isLiteral));
}
// ../shelf/logic/src/sat.js
var BUDGET = Symbol("budget");
var SAT = -1;
function dpll(nVars, clauses, budget) {
  const val = new Int8Array(nVars + 1);
  const steps = [];
  const inputAt = new Map;
  let nodes = 0;
  const inputStep = (ci) => {
    let s = inputAt.get(ci);
    if (s === undefined) {
      s = steps.push({ clause: clauses[ci], from: null, pivot: 0, input: ci }) - 1;
      inputAt.set(ci, s);
    }
    return s;
  };
  const resolveSteps = (a, b, v) => {
    const clause = tidyClause([...steps[a].clause, ...steps[b].clause].filter((l) => l !== v && l !== -v));
    return steps.push({ clause, from: [a, b], pivot: v, input: -1 }) - 1;
  };
  const solve = () => {
    if (++nodes > budget)
      throw BUDGET;
    let unit = -1;
    let unitLit = 0;
    const weight = new Map;
    for (let ci = 0;ci < clauses.length; ci++) {
      const c = clauses[ci];
      let open = 0;
      let last = 0;
      let satisfied = false;
      for (const l of c) {
        const v = l > 0 ? val[l] : -val[-l];
        if (v === 1) {
          satisfied = true;
          break;
        }
        if (v === 0) {
          open++;
          last = l;
        }
      }
      if (satisfied)
        continue;
      if (open === 0)
        return inputStep(ci);
      if (open === 1) {
        if (unit < 0) {
          unit = ci;
          unitLit = last;
        }
      } else if (unit < 0) {
        const w = open === 2 ? 4 : 1;
        for (const l of c) {
          const x = Math.abs(l);
          if (val[x] === 0)
            weight.set(x, (weight.get(x) ?? 0) + w);
        }
      }
    }
    if (unit >= 0) {
      const x = Math.abs(unitLit);
      val[x] = unitLit > 0 ? 1 : -1;
      const r = solve();
      if (r === SAT)
        return SAT;
      val[x] = 0;
      if (!steps[r].clause.includes(-unitLit))
        return r;
      return resolveSteps(r, inputStep(unit), x);
    }
    let pick = 0;
    let best = 0;
    for (const [x, w] of weight)
      if (w > best || w === best && x < pick)
        [pick, best] = [x, w];
    if (!pick)
      return SAT;
    val[pick] = 1;
    const r1 = solve();
    if (r1 === SAT)
      return SAT;
    if (!steps[r1].clause.includes(-pick)) {
      val[pick] = 0;
      return r1;
    }
    val[pick] = -1;
    const r2 = solve();
    if (r2 === SAT)
      return SAT;
    val[pick] = 0;
    if (!steps[r2].clause.includes(pick))
      return r2;
    return resolveSteps(r1, r2, pick);
  };
  let root;
  try {
    root = solve();
  } catch (e) {
    if (e === BUDGET)
      return { unresolved: true, nodes };
    throw e;
  }
  if (root === SAT) {
    for (let v = 1;v <= nVars; v++)
      if (val[v] === 0)
        val[v] = -1;
    return { sat: true, value: val, nodes };
  }
  const need = new Set;
  const mark = (i) => {
    if (need.has(i))
      return;
    need.add(i);
    if (steps[i].from)
      steps[i].from.forEach(mark);
  };
  mark(root);
  const kept = [...need].sort((a, b) => {
    const ia = steps[a].from ? 1 : 0;
    const ib = steps[b].from ? 1 : 0;
    return ia - ib || (ia ? a - b : steps[a].input - steps[b].input);
  });
  const renumber = new Map(kept.map((old, i) => [old, i + 1]));
  return {
    sat: false,
    nodes,
    steps: kept.map((old) => {
      const s = steps[old];
      return { n: renumber.get(old), clause: s.clause, from: s.from ? s.from.map((i) => renumber.get(i)) : null, pivot: s.pivot };
    })
  };
}
var NEG = /^(¬|~|!|-|∼|not\s+)\s*/;
function literal2(text) {
  let s = String(text).trim();
  let positive = true;
  for (let m;m = NEG.exec(s); s = s.slice(m[0].length))
    positive = !positive;
  if (!/^[A-Za-z_][A-Za-z0-9_]*'*$/.test(s))
    refuse("syntax", `"${text}" is not a literal: write an atom, or an atom with ¬ or ~ in front`);
  return positive ? s : "¬" + s;
}
var flip = (lit) => lit.startsWith("¬") ? lit.slice(1) : "¬" + lit;
var litOrder = (a, b) => compareNames(a.replace("¬", ""), b.replace("¬", "")) || (a < b ? -1 : a > b ? 1 : 0);
function clause2(input) {
  let lits;
  if (Array.isArray(input))
    lits = input.map(literal2);
  else {
    const s = String(input).trim().replace(/^[{[(]|[})\]]$/g, "").trim();
    lits = s === "" || s === "□" || s === "⊥" || s === "false" ? [] : s.split(/\s*(?:\\\/|\|\||\||∨|,|\bor\b)\s*/).map(literal2);
  }
  return [...new Set(lits)].sort(litOrder);
}
var showClause = (c) => c.length ? c.join(" ∨ ") : "□";
function resolve2(c1, c2, pivot) {
  const a = clause2(c1);
  const b = clause2(c2);
  let p = pivot === undefined || pivot === null ? null : literal2(pivot).replace("¬", "");
  if (p === null) {
    const clash = a.filter((l) => b.includes(flip(l))).map((l) => l.replace("¬", ""));
    if (clash.length !== 1)
      return null;
    p = clash[0];
  }
  const [pos, neg] = a.includes(p) && b.includes("¬" + p) ? [a, b] : b.includes(p) && a.includes("¬" + p) ? [b, a] : [null, null];
  if (!pos)
    return null;
  return clause2([...pos.filter((l) => l !== p), ...neg.filter((l) => l !== "¬" + p)]);
}
var sameClause = (a, b) => a.length === b.length && a.every((l, i) => l === b[i]);

class ResolutionProof2 {
  constructor(steps, extra = {}) {
    this.steps = steps;
    Object.assign(this, extra);
  }
  check(options) {
    return checkResolution2(this, options);
  }
  toString() {
    const width = Math.max(...this.steps.map((s) => showClause(s.clause).length), 1);
    const digits = String(this.steps.length).length;
    return this.steps.map((s) => `${String(s.n).padStart(digits)}. ${showClause(s.clause).padEnd(width)}   ${s.from ? `resolve ${s.from.join(", ")}${s.pivot ? ` on ${s.pivot}` : ""}` : "premise"}`).join(`
`);
  }
}
function parseResolution2(text) {
  const steps = [];
  for (const raw of String(text).split(`
`)) {
    const line = raw.replace(/(#|\/\/).*$/, "").trim();
    if (!line)
      continue;
    const n = steps.length + 1;
    const num = /^(\d+)\s*[.):]\s*/.exec(line);
    const rest = num ? line.slice(num[0].length) : line;
    const m = /^(.*?)\s+((?:premise|given|res\w*)\b.*|\d+\s*[, ]\s*\d+.*)$/i.exec(rest) ?? [rest, rest, ""];
    if (num && Number(num[1]) !== n)
      refuse("syntax", `line ${n} of the proof is numbered ${num[1]}; number the lines 1, 2, 3, … or not at all`);
    const why = m[2].trim();
    const cites = [...why.matchAll(/\d+/g)].map((x) => Number(x[0]));
    const on = /\bon\s+(\S+)/i.exec(why);
    let c;
    try {
      c = clause2(m[1]);
    } catch (e) {
      refuse("syntax", `line ${n}: ${e.message}`);
    }
    if (on)
      cites.length = Math.min(cites.length, 2);
    steps.push({ n, clause: c, from: cites.length ? cites : null, pivot: on ? literal2(on[1]).replace("¬", "") : null });
  }
  return new ResolutionProof2(steps);
}
function checkResolution2(proof, { premises } = {}) {
  const p = typeof proof === "string" ? parseResolution2(proof) : proof;
  const allowed = premises ? premises.map(clause2) : null;
  const errors = [];
  const bad = (line, rule, message) => errors.push({ line, rule, message: `line ${line}: ${message}` });
  p.steps.forEach((s, i) => {
    const n = i + 1;
    const c = clause2(s.clause);
    if (!s.from) {
      if (allowed && !allowed.some((a) => sameClause(a, c)))
        bad(n, "premise", `${showClause(c)} is marked as a premise but is not one of the given clauses`);
      return;
    }
    if (s.from.length !== 2)
      return bad(n, "resolve", `resolution takes two earlier lines; ${s.from.length} given`);
    const wrong = s.from.find((j) => !(Number.isInteger(j) && j >= 1 && j < n));
    if (wrong !== undefined)
      return bad(n, "resolve", `it cites line ${wrong}, which is not an earlier line`);
    const [a, b] = s.from.map((j) => clause2(p.steps[j - 1].clause));
    if (s.pivot) {
      const r = resolve2(a, b, s.pivot);
      if (!r)
        return bad(n, "resolve", `lines ${s.from.join(" and ")} do not clash on ${s.pivot}: one must contain ${s.pivot} and the other ¬${s.pivot}`);
      if (!sameClause(r, c))
        return bad(n, "resolve", `resolving lines ${s.from.join(" and ")} on ${s.pivot} gives ${showClause(r)}, not ${showClause(c)}`);
      return;
    }
    const clash = a.filter((l) => b.includes(flip(l))).map((l) => l.replace("¬", ""));
    if (!clash.length)
      return bad(n, "resolve", `lines ${s.from.join(" and ")} have no literal that appears positive in one and negated in the other`);
    const results = clash.map((x) => resolve2(a, b, x));
    if (!results.some((r) => sameClause(r, c)))
      return bad(n, "resolve", `resolving lines ${s.from.join(" and ")} gives ${results.map(showClause).join(" or ")}, not ${showClause(c)}`);
  });
  const last = p.steps[p.steps.length - 1];
  const ok = errors.length === 0;
  return { ok, refutation: ok && Boolean(last) && clause2(last.clause).length === 0, errors };
}
var DEFAULT_BUDGET = 200000;
function run(fs, { budget = DEFAULT_BUDGET, method = "auto" } = {}) {
  const prepared = solverClauses(fs, { method });
  const r = dpll(prepared.names.length - 1, prepared.clauses, budget);
  if (r.unresolved)
    return { status: "unresolved", budget, reason: `the search used its budget of ${budget} steps without an answer` };
  if (r.sat) {
    const model = {};
    const all = new Set;
    for (const f of fs)
      for (const a of f.atoms())
        all.add(a);
    for (const a of [...all].sort(compareNames))
      model[a] = false;
    for (let v = 1;v < prepared.names.length; v++)
      if (Object.hasOwn(model, prepared.names[v]))
        model[prepared.names[v]] = r.value[v] === 1;
    if (!fs.every((f) => f.evaluate(model)))
      throw new Error("internal error: the model found does not satisfy the formulas");
    return { status: "satisfiable", model, steps: r.nodes };
  }
  const show = showLit(prepared.names);
  const proof = new ResolutionProof2(r.steps.map((s) => ({ n: s.n, clause: clause2(s.clause.map(show)), from: s.from, pivot: s.pivot ? prepared.names[s.pivot] : null })), {
    method: prepared.method,
    premises: prepared.clauses.map((c) => clause2(c.map(show))),
    definitions: prepared.definitions
  });
  const checked = checkResolution2(proof, { premises: proof.premises });
  if (!checked.refutation)
    throw new Error("internal error: the refutation found does not check: " + checked.errors.map((e) => e.message).join("; "));
  return { status: "unsatisfiable", refutation: proof, steps: r.nodes };
}
var list = (x) => x instanceof Formula2 ? [x] : formulas2(x);
function satisfiable2(input, options) {
  return run(list(input), options);
}
function valid2(input, options) {
  return entails2([], input, options);
}
function entails2(premises, conclusion, options) {
  const ps = list(premises);
  const c = formula2(conclusion);
  const r = run([...ps, new Formula2("not", c)], options);
  if (r.status === "satisfiable")
    return { status: "invalid", countermodel: r.model, steps: r.steps };
  if (r.status === "unsatisfiable")
    return { status: "valid", refutation: r.refutation, steps: r.steps };
  return r;
}
function equivalent2(a, b, options) {
  const f = formula2(a);
  const g = formula2(b);
  const r = run([new Formula2("xor", f, g)], options);
  if (r.status === "satisfiable")
    return { status: "different", witness: r.model, values: [f.evaluate(r.model), g.evaluate(r.model)], steps: r.steps };
  if (r.status === "unsatisfiable")
    return { status: "equivalent", refutation: r.refutation, steps: r.steps };
  return r;
}
function classify2(input, options) {
  const f = formula2(input);
  const s = run([f], options);
  if (s.status === "unresolved")
    return { kind: "unresolved", ...s };
  if (s.status === "unsatisfiable")
    return { kind: "contradiction", refutation: s.refutation };
  const v = run([new Formula2("not", f)], options);
  if (v.status === "unresolved")
    return { kind: "unresolved", ...v };
  if (v.status === "unsatisfiable")
    return { kind: "tautology", trueUnder: s.model, refutation: v.refutation };
  return { kind: "contingent", trueUnder: s.model, falseUnder: v.model };
}
function satisfiableClauses2(input, { budget = DEFAULT_BUDGET } = {}) {
  const cs = input.map(clause2);
  const names = [null, ...[...new Set(cs.flat().map((l) => l.replace("¬", "")))].sort(compareNames)];
  const index = new Map(names.map((n, i) => [n, i]));
  const numbered = cs.map((c) => tidyClause(c.map((l) => l.startsWith("¬") ? -index.get(l.slice(1)) : index.get(l)))).filter(Boolean);
  const r = dpll(names.length - 1, numbered, budget);
  if (r.unresolved)
    return { status: "unresolved", budget, reason: `the search used its budget of ${budget} steps without an answer` };
  if (r.sat)
    return { status: "satisfiable", model: Object.fromEntries(names.slice(1).map((n, i) => [n, r.value[i + 1] === 1])), steps: r.nodes };
  const show = showLit(names);
  const proof = new ResolutionProof2(r.steps.map((s) => ({ n: s.n, clause: clause2(s.clause.map(show)), from: s.from, pivot: s.pivot ? names[s.pivot] : null })), { premises: cs });
  return { status: "unsatisfiable", refutation: proof, steps: r.nodes };
}
// ../shelf/logic/src/simplify.js
var LIMIT = 14;
var popcount = (x) => {
  let c = 0;
  for (;x; x &= x - 1)
    c++;
  return c;
};
function primes(n, rows) {
  let level = new Map(rows.map((r) => [`0:${r}`, { value: r, mask: 0 }]));
  const out = [];
  while (level.size) {
    const next = new Map;
    const used = new Set;
    const byMask = new Map;
    for (const [key, t] of level) {
      if (!byMask.has(t.mask))
        byMask.set(t.mask, []);
      byMask.get(t.mask).push([key, t]);
    }
    for (const group of byMask.values()) {
      const have = new Map(group.map(([key, t]) => [t.value, key]));
      for (const [key, t] of group) {
        for (let b = 0;b < n; b++) {
          const bit = 1 << b;
          if (t.mask & bit || t.value & bit)
            continue;
          const other = have.get(t.value | bit);
          if (other === undefined)
            continue;
          used.add(key);
          used.add(other);
          const merged = { value: t.value, mask: t.mask | bit };
          next.set(`${merged.mask}:${merged.value}`, merged);
        }
      }
    }
    for (const [key, t] of level)
      if (!used.has(key))
        out.push(t);
    level = next;
  }
  return out;
}
var covers = (t, r) => (r & ~t.mask) === t.value;
function cover(n, list, need) {
  const cost = (t) => n - popcount(t.mask);
  const chosen = [];
  let left = new Set(need);
  const essential = new Set;
  for (const r of need) {
    const who = list.filter((t) => covers(t, r));
    if (who.length === 1)
      essential.add(who[0]);
  }
  for (const t of essential) {
    chosen.push(t);
    for (const r of [...left])
      if (covers(t, r))
        left.delete(r);
  }
  let rest = list.filter((t) => !essential.has(t) && [...left].some((r) => covers(t, r)));
  let exact = true;
  let best = null;
  let bestCost = Infinity;
  let budget = 200000;
  const search = (uncovered, picked, literals) => {
    if (budget-- <= 0) {
      exact = false;
      return;
    }
    const score = picked.length * 1000 + literals;
    if (score >= bestCost)
      return;
    if (!uncovered.length) {
      best = [...picked];
      bestCost = score;
      return;
    }
    let pick = null;
    for (const r of uncovered) {
      const who = rest.filter((t) => covers(t, r));
      if (!pick || who.length < pick.length)
        pick = who;
      if (who.length <= 1)
        break;
    }
    pick.sort((a, b) => uncovered.filter((r) => covers(b, r)).length - uncovered.filter((r) => covers(a, r)).length || cost(a) - cost(b));
    for (const t of pick) {
      picked.push(t);
      search(uncovered.filter((r) => !covers(t, r)), picked, literals + cost(t));
      picked.pop();
      if (!exact)
        return;
    }
  };
  {
    let unc = [...left];
    const picked = [];
    let literals = 0;
    while (unc.length) {
      let top = null;
      let topCount = -1;
      for (const t of rest) {
        const c = unc.filter((r) => covers(t, r)).length;
        if (c > topCount || c === topCount && cost(t) < cost(top))
          [top, topCount] = [t, c];
      }
      picked.push(top);
      literals += cost(top);
      unc = unc.filter((r) => !covers(top, r));
    }
    best = picked;
    bestCost = picked.length * 1000 + literals + 1;
  }
  search([...left], [], 0);
  return { chosen: [...chosen, ...best], essential, exact };
}
var termLiterals = (names, t, flip) => {
  const n = names.length;
  const lits = [];
  names.forEach((name, j) => {
    const bit = 1 << n - 1 - j;
    if (t.mask & bit)
      return;
    const positive = Boolean(t.value & bit) !== flip;
    lits.push(positive ? atom2(name) : not2(atom2(name)));
  });
  return lits;
};
var rowsOf = (bits, n) => {
  const out = [];
  for (let r = 0;r < 1 << n; r++)
    if (bits >> BigInt(r) & 1n)
      out.push(r);
  return out;
};
var sortTerms = (ts) => [...ts].sort((a, b) => popcount(b.mask) - popcount(a.mask) || b.value - a.value);
function minimize2(input, { form = "dnf", dontCare, atoms } = {}) {
  if (form !== "dnf" && form !== "cnf")
    refuse("bad-argument", `form is "dnf" or "cnf", not ${form}`);
  const f = formula2(input);
  const dc = dontCare === undefined ? null : formula2(dontCare);
  const names = atomsOf(dc ? [f, dc] : [f], atoms);
  const n = names.length;
  if (n > LIMIT)
    refuse("too-large", `minimising over ${n} atoms is out of reach of the table method (the limit is ${LIMIT})`);
  const all = (1n << BigInt(1 << n)) - 1n;
  const dcBits = dc ? tableBits2(dc, names) : 0n;
  let onBits = tableBits2(f, names);
  if (form === "cnf")
    onBits = all ^ onBits;
  onBits &= all ^ dcBits;
  const on = rowsOf(onBits, n);
  const list = primes(n, rowsOf(onBits | dcBits, n)).filter((t) => on.some((r) => covers(t, r)));
  const { chosen, essential, exact } = cover(n, list, on);
  const flip = form === "cnf";
  const build = (t) => flip ? or2(termLiterals(names, t, true)) : and2(termLiterals(names, t, false));
  const picked = sortTerms(chosen);
  const result = flip ? and2(picked.map(build)) : or2(picked.map(build));
  return {
    formula: result,
    form,
    atoms: names,
    terms: picked.length,
    literals: picked.reduce((s, t) => s + n - popcount(t.mask), 0),
    exact,
    primes: sortTerms(list).map((t) => ({
      formula: build(t),
      rows: on.filter((r) => covers(t, r)),
      essential: essential.has(t),
      chosen: chosen.includes(t)
    }))
  };
}
function primeImplicants2(input, options = {}) {
  return minimize2(input, { ...options, form: "dnf" }).primes.map((p) => p.formula);
}
function simplify2(input, { form = "auto", ...rest } = {}) {
  if (form !== "auto")
    return minimize2(input, { ...rest, form }).formula;
  const d = minimize2(input, { ...rest, form: "dnf" });
  const c = minimize2(input, { ...rest, form: "cnf" });
  return c.literals + c.terms < d.literals + d.terms ? c.formula : d.formula;
}
// ../shelf/logic/src/fitch.js
var rule = (name, aliases, about, ...forms) => ({
  name,
  aliases,
  about,
  forms: forms.map(([from, infer]) => ({ from, infer }))
});
var BASIC = [
  rule("R", ["reit", "reiteration", "repeat", "copy"], "repeat a line that is still in reach", [["A"], "A"]),
  rule("∧I", ["conj", "conjunction", "adj"], "from both parts, the conjunction", [["A", "B"], "A ∧ B"]),
  rule("∧E", ["simp", "simplification"], "from a conjunction, either part", [["A ∧ B"], "A"], [["A ∧ B"], "B"]),
  rule("∨I", ["add", "addition"], "from either part, the disjunction", [["A"], "A ∨ B"], [["B"], "A ∨ B"]),
  rule("∨E", ["cases", "proof by cases", "pc"], "from a disjunction and a subproof from each part to the same line, that line", [["A ∨ B", "A ⊢ C", "B ⊢ C"], "C"]),
  rule("→I", ["cp", "conditional proof"], "from a subproof assuming A and reaching B, the conditional", [["A ⊢ B"], "A → B"]),
  rule("→E", ["mp", "modus ponens"], "from a conditional and its left side, its right side", [["A → B", "A"], "B"]),
  rule("¬I", ["negation introduction"], "from a subproof assuming A and reaching ⊥, the negation", [["A ⊢ ⊥"], "¬A"]),
  rule("¬E", ["⊥I", "contradiction", "negation elimination"], "from a formula and its negation, ⊥", [["A", "¬A"], "⊥"]),
  rule("⊥E", ["x", "explosion", "efq", "ex falso", "ex falso quodlibet"], "from ⊥, anything", [["⊥"], "A"]),
  rule("↔I", ["biconditional introduction"], "from a subproof each way, the biconditional", [["A ⊢ B", "B ⊢ A"], "A ↔ B"]),
  rule("↔E", ["biconditional elimination"], "from a biconditional and one side, the other side", [["A ↔ B", "A"], "B"], [["A ↔ B", "B"], "A"]),
  rule("⊤I", ["truth"], "⊤ may be written anywhere", [[], "⊤"]),
  rule("⊕I", ["xor introduction"], "from one or the other and not both, the exclusive or", [["A ∨ B", "¬(A ∧ B)"], "A ⊕ B"]),
  rule("⊕E", ["xor elimination"], "from an exclusive or: one or the other, and not both", [["A ⊕ B"], "A ∨ B"], [["A ⊕ B"], "¬(A ∧ B)"])
];
var CLASSICAL = [
  rule("IP", ["raa", "pbc", "indirect proof", "by contradiction", "reductio", "¬E*"], "from a subproof assuming ¬A and reaching ⊥, A", [["¬A ⊢ ⊥"], "A"]),
  rule("DNE", ["dn", "double negation", "¬¬E"], "from ¬¬A, A", [["¬¬A"], "A"]),
  rule("LEM", ["em", "excluded middle", "tnd"], "A ∨ ¬A may be written anywhere", [[], "A ∨ ¬A"])
];
var DERIVED = [
  rule("MT", ["modus tollens"], "from a conditional and the negation of its right side, the negation of its left", [["A → B", "¬B"], "¬A"]),
  rule("DS", ["disjunctive syllogism"], "from a disjunction and the negation of one part, the other part", [["A ∨ B", "¬A"], "B"], [["A ∨ B", "¬B"], "A"]),
  rule("HS", ["hypothetical syllogism", "chain"], "from A → B and B → C, A → C", [["A → B", "B → C"], "A → C"]),
  rule("DNI", ["¬¬I"], "from A, ¬¬A", [["A"], "¬¬A"]),
  rule("DeM", ["de morgan", "dm", "de morgan's laws"], "De Morgan's laws, in either direction", [["¬(A ∧ B)"], "¬A ∨ ¬B"], [["¬A ∨ ¬B"], "¬(A ∧ B)"], [["¬(A ∨ B)"], "¬A ∧ ¬B"], [["¬A ∧ ¬B"], "¬(A ∨ B)"])
];
var compiled = new WeakMap;
var compile = (r) => {
  let c = compiled.get(r);
  if (!c) {
    c = r.forms.map((form) => {
      const lines = [];
      const subs = [];
      for (const text of form.from) {
        if (text.includes("⊢")) {
          const [a, b] = text.split("⊢");
          subs.push({ assume: parse2(a), reach: parse2(b), text });
        } else
          lines.push(parse2(text));
      }
      return { lines, subs, infer: parse2(form.infer), form };
    });
    compiled.set(r, c);
  }
  return c;
};
function ruleKey(name) {
  return String(name).trim().replace(/_\|_|#/g, "⊥").replace(/<->|<=>|⇔|≡/g, "↔").replace(/->|=>|⇒|⊃/g, "→").replace(/\/\\|&&|&|\^/g, "∧").replace(/\\\/|\|\||\|/g, "∨").replace(/[~!∼]/g, "¬").replace(/\b(intro(duction)?)\b/gi, "I").replace(/\b(elim(ination)?)\b/gi, "E").replace(/\b(and|conjunction)\s*(?=[IELR][12]?$)/i, "∧").replace(/\b(or|disjunction)\s*(?=[IELR][12]?$)/i, "∨").replace(/\bv(?=[IELR][12]?$)/, "∨").replace(/\b(not|neg|negation)\s*(?=[IELR][12]?$)/i, "¬").replace(/-(?=[IELR][12]?$)/, "¬").replace(/\b(if|imp|implies|implication|conditional)\s*(?=[IELR][12]?$)/i, "→").replace(/\b(iff|bi|biconditional)\s*(?=[IELR][12]?$)/i, "↔").replace(/\b(bot|bottom|falsum|false)\s*(?=[IELR][12]?$)/i, "⊥").replace(/\b(top|true)\s*(?=[IELR][12]?$)/i, "⊤").replace(/\bxor\s*(?=[IELR][12]?$)/i, "⊕").replace(/[\s.]+/g, "").toLowerCase();
}
function ruleSet2(name, list, { logic } = {}) {
  const byKey = new Map;
  const all = list.map((r) => ({ aliases: [], about: "", ...r }));
  for (const r of all) {
    compile(r);
    for (const n of [r.name, ...r.aliases])
      byKey.set(ruleKey(n), r);
  }
  return Object.freeze({ name, logic, rules: Object.freeze(all), find: (text) => byKey.get(ruleKey(text)) ?? null });
}
var rules2 = Object.freeze({
  intuitionistic: ruleSet2("intuitionistic natural deduction", BASIC, { logic: "intuitionistic" }),
  classical: ruleSet2("classical natural deduction", [...BASIC, ...CLASSICAL], { logic: "classical" }),
  derived: ruleSet2("classical natural deduction with derived rules", [...BASIC, ...CLASSICAL, ...DERIVED], { logic: "classical" })
});
var PREMISE = new Set(["premise", "prem", "pr", "given", "hypothesis"]);
var ASSUMPTION = new Set(["assumption", "assume", "ass", "as", "asm", "hyp", "supposition", "suppose"]);
var special = (text) => {
  const k = String(text).trim().toLowerCase();
  return PREMISE.has(k) ? "premise" : ASSUMPTION.has(k) ? "assumption" : null;
};

class Proof2 {
  constructor(lines, read = formula2) {
    this.lines = lines.map((l, i) => ({
      n: l.n ?? i + 1,
      depth: l.depth ?? 0,
      formula: typeof l.formula === "string" ? read(l.formula) : l.formula?.key !== undefined ? l.formula : formula2(l.formula),
      rule: l.rule ?? "",
      cites: (l.cites ?? []).map((c) => Array.isArray(c) ? [c[0], c[1]] : c)
    }));
  }
  check(options) {
    return checkProof2(this, options);
  }
  toString({ style = "unicode" } = {}) {
    const bar = style === "ascii" ? "| " : "│ ";
    const digits = String(this.lines.length).length;
    const body = this.lines.map((l) => bar.repeat(l.depth) + l.formula.toString({ style }));
    const width = Math.max(...body.map((b) => [...b].length), 1);
    return this.lines.map((l, i) => {
      const cites = l.cites.map((c) => Array.isArray(c) ? `${c[0]}-${c[1]}` : String(c)).join(", ");
      const name = style === "ascii" ? asciiRule(l.rule) : l.rule;
      const pad = " ".repeat(width - [...body[i]].length);
      return `${String(l.n).padStart(digits)}. ${body[i]}${pad}   ${name}${cites ? " " + cites : ""}`.trimEnd();
    }).join(`
`);
  }
}
var asciiRule = (r) => r.replace("∧", "&").replace("∨", "|").replace("→", "->").replace("↔", "<->").replace("¬", "~").replace("⊥", "_|_").replace("⊤", "top").replace("⊕", "xor");
function parseProof2(text, { rules: set = rules2.derived } = {}) {
  const read = set.read ?? parse2;
  const lines = [];
  let numbered = null;
  const raws = String(text).split(`
`);
  raws.forEach((raw, row) => {
    let s = raw.replace(/\s+$/, "");
    if (!s.trim() || /^\s*(#|\/\/)/.test(s) || /^[\s|│─\-_=+]+$/.test(s))
      return;
    const where = `line ${row + 1} of the text ("${s.trim()}")`;
    let n = null;
    const num = /^\s*\(?(\d+)[.):]?(?=\s|\||│)\s*/.exec(s);
    if (num) {
      n = Number(num[1]);
      s = s.slice(num[0].length);
    }
    if (numbered === null)
      numbered = n !== null;
    else if (numbered !== (n !== null))
      refuse("syntax", `${where}: number every line of the proof or none`);
    let depth = 0;
    for (let m;m = /^\s*[|│]/.exec(s); s = s.slice(m[0].length))
      depth++;
    s = s.trim();
    const cuts = [];
    for (let i = s.length - 1;i > 0; i--)
      if (/\s/.test(s[i]) && !/\s/.test(s[i - 1]))
        cuts.push(i);
    let found = null;
    let formulaOnly = null;
    for (const i of cuts) {
      const head = s.slice(0, i).replace(/[:;]\s*$/, "");
      const reason = readReason(s.slice(i), set);
      if (!reason)
        continue;
      try {
        found = { formula: read(head), ...reason };
        break;
      } catch (e) {
        if (!(e instanceof LogicError2))
          throw e;
      }
    }
    if (!found) {
      try {
        formulaOnly = read(s);
      } catch (e) {
        if (!(e instanceof LogicError2))
          throw e;
      }
      if (formulaOnly)
        found = { formula: formulaOnly, rule: "", cites: [] };
      else {
        const cut = /\s{2,}|\t/.exec(s);
        if (!cut)
          refuse("syntax", `${where}: cannot find a formula followed by a reason`);
        let head;
        try {
          head = read(s.slice(0, cut.index));
        } catch (e) {
          refuse("syntax", `${where}: ${e.message}`);
        }
        found = { formula: head, ...readReason(s.slice(cut.index), set, true) };
      }
    }
    lines.push({ n: n ?? lines.length + 1, depth, ...found });
  });
  const seen = new Set;
  for (const l of lines) {
    if (seen.has(l.n))
      refuse("syntax", `two lines of the proof are numbered ${l.n}`);
    seen.add(l.n);
  }
  return new Proof2(lines, read);
}
function readReason(text, set, loose = false) {
  const cites = [];
  const name = text.replace(/(\d+)\s*[-–—]\s*(\d+)|(\d+)/g, (_, a, b, c) => {
    cites.push(c !== undefined ? Number(c) : [Number(a), Number(b)]);
    return " ";
  }).replace(/[,;:()]/g, " ").trim();
  if (!name)
    return loose ? { rule: "", cites } : null;
  const sp = special(name);
  if (sp)
    return { rule: sp, cites };
  const known = set.find(name) ?? rules2.derived.find(name);
  if (known)
    return { rule: known.name, cites };
  if (loose)
    return { rule: name, cites };
  return /^[^\s\d]{1,12}$/.test(name) && !/^[a-z]$/.test(name) && /[IEie]$|^[A-Z]{2,5}$/.test(name) ? { rule: name, cites } : null;
}
var quote = (f) => `"${f}"`;
var describeNeeds = (form) => {
  const parts = [];
  const nl = form.lines.length;
  const ns = form.subs.length;
  if (nl)
    parts.push(nl === 1 ? "one line" : `${["", "", "two", "three"][nl] ?? nl} lines`);
  if (ns)
    parts.push(ns === 1 ? "one subproof" : `${["", "", "two", "three"][ns] ?? ns} subproofs`);
  return parts.length ? parts.join(" and ") : "nothing";
};
var permutations = (xs) => xs.length <= 1 ? [xs] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
function applyRule(r, target, lineCites, subCites) {
  const forms = compile(r).filter((f) => f.lines.length === lineCites.length && f.subs.length === subCites.length);
  if (!forms.length) {
    const wants = [...new Set(compile(r).map(describeNeeds))].join(", or ");
    const got = describeNeeds({ lines: lineCites, subs: subCites });
    return `${r.name} cites ${wants}; here it is given ${got}`;
  }
  let best = null;
  const consider = (score, message) => {
    if (!best || score > best.score)
      best = { score, message };
  };
  for (const f of forms) {
    const start = new Map;
    if (!matchSchema(f.infer, target, start)) {
      consider(0, `${r.name} gives a formula of the form ${quote(fillSchema(f.infer, new Map))}; ${quote(target)} does not have that form`);
      continue;
    }
    for (const lp of permutations(lineCites)) {
      for (const sp of permutations(subCites)) {
        const bind = new Map(start);
        let matched = 1;
        let failure = null;
        for (let i = 0;i < f.lines.length && !failure; i++) {
          const before = new Map(bind);
          if (matchSchema(f.lines[i], lp[i].formula, bind))
            matched++;
          else
            failure = `to give ${quote(target)}, ${r.name} needs a line reading ${quote(fillSchema(f.lines[i], before))}; line ${lp[i].n} reads ${quote(lp[i].formula)}`;
        }
        for (let i = 0;i < f.subs.length && !failure; i++) {
          const before = new Map(bind);
          const s = sp[i];
          if (matchSchema(f.subs[i].assume, s.assume, bind) && matchSchema(f.subs[i].reach, s.reach, bind))
            matched++;
          else {
            failure = `to give ${quote(target)}, ${r.name} needs a subproof that assumes ${quote(fillSchema(f.subs[i].assume, before))} and ends with ${quote(fillSchema(f.subs[i].reach, before))}; ` + `the subproof ${s.first}-${s.last} assumes ${quote(s.assume)} and ends with ${quote(s.reach)}`;
          }
        }
        if (!failure)
          return null;
        consider(matched, failure);
      }
    }
  }
  return best.message;
}
function checkProof2(input, { rules: set = rules2.classical, premises, conclusion } = {}) {
  const proof = input instanceof Proof2 ? input : typeof input === "string" ? parseProof2(input, { rules: set }) : new Proof2(input.lines ?? input, set.read ?? formula2);
  const given = premises === undefined ? null : (set.readList ?? formulas2)(premises);
  const goal = conclusion === undefined ? null : (set.read ?? formula2)(conclusion);
  const errors = [];
  const lines = proof.lines;
  const index = new Map(lines.map((l, i) => [l.n, i]));
  const subs = [];
  const path = [];
  const stack = [];
  const closeTo = (depth, at) => {
    while (stack.length > depth)
      subs[stack.pop()].last = at;
  };
  const bad = (i, ruleName, message) => errors.push({ line: lines[i].n, rule: ruleName, message: `line ${lines[i].n}: ${message}` });
  lines.forEach((l, i) => {
    const kind = special(l.rule);
    const prev = i ? lines[i - 1].n : null;
    if (l.depth > stack.length + 1) {
      bad(i, l.rule, `the line is indented ${l.depth} levels, but only ${stack.length + 1} can be open here: a subproof opens one level at a time, with an assumption`);
      closeTo(0, prev);
      for (let d = 0;d < l.depth; d++)
        stack.push(subs.push({ first: l.n, last: null, parent: [...stack], broken: true }) - 1);
    } else if (l.depth === stack.length + 1) {
      if (kind !== "assumption")
        bad(i, l.rule, `a new subproof starts here, so its first line must be an assumption${l.rule ? `, not ${l.rule}` : ""}`);
      stack.push(subs.push({ first: l.n, last: null, parent: [...stack] }) - 1);
    } else {
      closeTo(l.depth, prev);
      if (kind === "assumption") {
        if (l.depth === 0)
          bad(i, l.rule, "an assumption opens a subproof, so it must be indented one level (start the line with |); a premise is marked premise");
        else {
          closeTo(l.depth - 1, prev);
          stack.push(subs.push({ first: l.n, last: null, parent: [...stack] }) - 1);
        }
      }
    }
    path.push([...stack]);
  });
  const lastN = lines.length ? lines[lines.length - 1].n : null;
  const openAtEnd = [...stack];
  const isPrefix = (a, b) => a.length <= b.length && a.every((x, k) => b[k] === x);
  const subAt = new Map;
  subs.forEach((s, id) => subAt.set(s.first, id));
  lines.forEach((l, i) => {
    const kind = special(l.rule);
    if (kind === "premise") {
      if (l.depth !== 0)
        bad(i, "premise", "a premise cannot sit inside a subproof; what is supposed there is an assumption");
      else if (given && !given.some((p) => p.key === l.formula.key)) {
        bad(i, "premise", `${quote(l.formula)} is marked as a premise, but the premises are ${given.length ? given.map(quote).join(", ") : "none"}`);
      }
      return;
    }
    if (kind === "assumption")
      return;
    if (!l.rule)
      return bad(i, "", `no reason is given for ${quote(l.formula)}`);
    const r = set.find(l.rule);
    if (!r) {
      const elsewhere = rules2.derived.find(l.rule);
      if (elsewhere) {
        const why = rules2.classical.find(l.rule) && set.logic === "intuitionistic" ? `${elsewhere.name} is a classical rule and` : `${elsewhere.name}`;
        return bad(i, elsewhere.name, `${why} is not in this rule set (${set.name})`);
      }
      return bad(i, l.rule, `"${l.rule}" is not the name of a rule in this rule set (${set.name})`);
    }
    const lineCites = [];
    const subCites = [];
    for (const c of l.cites) {
      if (Array.isArray(c)) {
        const [a, b] = c;
        const id = subAt.get(a);
        if (!index.has(a) || !index.has(b))
          return bad(i, r.name, `it cites ${a}-${b}, but there is no line ${index.has(a) ? b : a}`);
        if (index.get(b) >= i)
          return bad(i, r.name, `it cites the subproof ${a}-${b}, which is not finished before this line`);
        if (id === undefined || subs[id].broken)
          return bad(i, r.name, `it cites ${a}-${b} as a subproof, but no subproof starts at line ${a}`);
        const s = subs[id];
        const end = s.last ?? lastN;
        if (end !== b)
          return bad(i, r.name, `it cites ${a}-${b} as a subproof, but the subproof that starts at line ${a} runs to line ${end}`);
        if (!isPrefix(s.parent, path[i]))
          return bad(i, r.name, `it cites the subproof ${a}-${b}, which lies inside another subproof that has already ended`);
        subCites.push({ first: a, last: b, assume: lines[index.get(a)].formula, reach: lines[index.get(b)].formula });
        if (path[index.get(b)].length !== s.parent.length + 1)
          return bad(i, r.name, `the subproof ${a}-${b} ends inside a further subproof; its last line must be at its own level`);
      } else {
        if (!index.has(c))
          return bad(i, r.name, `it cites line ${c}, and there is no such line`);
        const j = index.get(c);
        if (j >= i)
          return bad(i, r.name, `it cites line ${c}, which does not come before it`);
        if (!isPrefix(path[j], path[i])) {
          const s = subs[path[j].find((id, k) => path[i][k] !== id)];
          return bad(i, r.name, `it cites line ${c}, which is inside the subproof ${s.first}-${s.last ?? lastN} that has ended; only the subproof as a whole can be cited now`);
        }
        lineCites.push({ n: c, formula: lines[j].formula });
      }
    }
    const missing = r.check ? r.check(l.formula, lineCites, subCites, {
      open: path[i].map((id) => lines[index.get(subs[id].first)].formula),
      premises: lines.filter((m) => m.depth === 0 && special(m.rule) === "premise").map((m) => m.formula)
    }) : applyRule(r, l.formula, lineCites, subCites);
    if (missing)
      bad(i, r.name, missing);
  });
  const ok = errors.length === 0;
  const top = lines.filter((l) => l.depth === 0);
  const end = lines.length ? lines[lines.length - 1] : null;
  const premiseLines = top.filter((l) => special(l.rule) === "premise").map((l) => l.formula);
  const atTop = end && end.depth === 0;
  let complete = ok && Boolean(atTop) && (!goal || end.formula.key === goal.key);
  let note = null;
  if (ok && !complete) {
    note = !end ? "the proof has no lines yet" : !atTop ? `the proof ends inside the subproof that starts at line ${subs[openAtEnd[openAtEnd.length - 1]].first}` : `every line checks, but the last line is ${quote(end.formula)}, not the conclusion ${quote(goal)}`;
  }
  return {
    status: !ok ? "errors" : complete ? "proof" : "incomplete",
    ok,
    complete,
    errors,
    note,
    proves: ok && atTop ? `${premiseLines.join(", ")}${premiseLines.length ? " " : ""}⊢ ${end.formula}` : null,
    lines: lines.length,
    rules: set.name
  };
}
function proofState(proof) {
  const lines = proof.lines;
  const stack = [];
  const subs = [];
  const frames = [];
  lines.forEach((l, i) => {
    const kind = special(l.rule);
    const closeTo = (depth) => {
      while (stack.length > depth) {
        const s = stack.pop();
        s.last = lines[i - 1].n;
        s.reach = lines[i - 1].formula;
        (stack.length ? stack[stack.length - 1].closed : frames).push(s);
      }
    };
    if (l.depth > stack.length)
      stack.push({ first: l.n, assume: l.formula, lines: [], closed: [] });
    else {
      closeTo(l.depth);
      if (kind === "assumption" && l.depth > 0) {
        closeTo(l.depth - 1);
        stack.push({ first: l.n, assume: l.formula, lines: [], closed: [] });
      }
    }
    (stack.length ? stack[stack.length - 1].lines : subs).push(l);
  });
  const reach = [...subs, ...stack.flatMap((s) => s.lines)];
  const closedInReach = [...frames, ...stack.flatMap((s) => s.closed)];
  return { open: stack, reach, closed: closedInReach };
}
// ../shelf/logic/src/sequent.js
var unique = (fs) => [...new Map(fs.map((f) => [f.key, f])).values()];

class Sequent2 {
  constructor(left, right) {
    this.left = unique(formulas2(left));
    this.right = unique(formulas2(right));
    this.key = [...this.left.map((f) => f.key)].sort().join(",") + "⊢" + [...this.right.map((f) => f.key)].sort().join(",");
    Object.freeze(this);
  }
  toString(options) {
    const l = this.left.map((f) => f.toString(options)).join(", ");
    const r = this.right.map((f) => f.toString(options)).join(", ");
    return `${l}${l ? " " : ""}${options?.style === "ascii" ? "|-" : "⊢"}${r ? " " : ""}${r}`;
  }
}
function sequent2(left, right) {
  if (left instanceof Sequent2)
    return left;
  if (right === undefined && typeof left === "string") {
    const parts = left.split(/⊢|\|-|\\vdash/);
    if (parts.length !== 2)
      refuse("syntax", `a sequent is written "premises ⊢ conclusions" (or with |-): ${left}`);
    return new Sequent2(parts[0], parts[1]);
  }
  return new Sequent2(left, right ?? []);
}
var R = (side, kind, ...premises) => ({ side, kind, premises });
var classicalRules = {
  "¬L": R("L", "not", { right: ["A"] }),
  "¬R": R("R", "not", { left: ["A"] }),
  "∧L": R("L", "and", { left: ["A", "B"] }),
  "∧R": R("R", "and", { right: ["A"] }, { right: ["B"] }),
  "∨L": R("L", "or", { left: ["A"] }, { left: ["B"] }),
  "∨R": R("R", "or", { right: ["A", "B"] }),
  "→L": R("L", "imp", { right: ["A"] }, { left: ["B"] }),
  "→R": R("R", "imp", { left: ["A"], right: ["B"] }),
  "↔L": R("L", "iff", { left: ["A", "B"] }, { right: ["A", "B"] }),
  "↔R": R("R", "iff", { left: ["A"], right: ["B"] }, { left: ["B"], right: ["A"] }),
  "⊕L": R("L", "xor", { left: ["A"], right: ["B"] }, { left: ["B"], right: ["A"] }),
  "⊕R": R("R", "xor", { left: ["A", "B"] }, { right: ["A", "B"] })
};
var intuitionisticRules = {
  "¬L": R("L", "not", { right: ["A"], only: true, keep: true }),
  "¬R": R("R", "not", { left: ["A"], right: ["⊥"] }),
  "∧L": R("L", "and", { left: ["A", "B"] }),
  "∧R": R("R", "and", { right: ["A"] }, { right: ["B"] }),
  "∨L": R("L", "or", { left: ["A"] }, { left: ["B"] }),
  "∨R1": R("R", "or", { right: ["A"] }),
  "∨R2": R("R", "or", { right: ["B"] }),
  "→L": R("L", "imp", { right: ["A"], only: true, keep: true }, { left: ["B"] }),
  "→R": R("R", "imp", { left: ["A"], right: ["B"] }),
  "↔L": R("L", "iff", { left: ["A → B", "B → A"] }),
  "↔R": R("R", "iff", { left: ["A"], right: ["B"] }, { left: ["B"], right: ["A"] }),
  "⊕L": R("L", "xor", { left: ["A ∨ B", "¬(A ∧ B)"] }),
  "⊕R": R("R", "xor", { right: ["A ∨ B"] }, { right: ["¬(A ∧ B)"] })
};
var AXIOMS = {
  Ax: "the same formula on both sides",
  "⊥L": "⊥ on the left",
  "⊤R": "⊤ on the right"
};
var makeCalculus = (name, logic, ruleTable, maxRight) => {
  const byKey = new Map;
  for (const n of [...Object.keys(ruleTable), ...Object.keys(AXIOMS)])
    byKey.set(ruleKey(n), n);
  byKey.set("axiom", "Ax").set("id", "Ax").set("init", "Ax");
  return Object.freeze({ name, logic, rules: Object.freeze(ruleTable), axioms: AXIOMS, maxRight, find: (text) => byKey.get(ruleKey(text)) ?? null });
};
var calculi2 = Object.freeze({
  classical: makeCalculus("classical sequent calculus (G3cp)", "classical", classicalRules, Infinity),
  intuitionistic: makeCalculus("intuitionistic sequent calculus (G3ip)", "intuitionistic", intuitionisticRules, 1)
});
var calculus2 = (name, ruleTable, { maxRight = Infinity, logic } = {}) => makeCalculus(name, logic, ruleTable, maxRight);
var schemaCache = new Map;
var schema = (text) => {
  let s = schemaCache.get(text);
  if (!s)
    schemaCache.set(text, s = parse2(text));
  return s;
};
var fill = (text, principal) => {
  const [A, B] = principal.parts;
  return schema(text).substitute(B ? { A, B } : { A });
};
function expected(rule, concl, principal, keepAll) {
  const side = rule.side === "L" ? "left" : "right";
  return rule.premises.map((p) => {
    const keep = p.keep || keepAll;
    let left = concl.left.filter((f) => side !== "left" || keep || f.key !== principal.key);
    let right = p.only ? [] : concl.right.filter((f) => side !== "right" || keep || f.key !== principal.key);
    left = [...left, ...(p.left ?? []).map((t) => fill(t, principal))];
    right = [...right, ...(p.right ?? []).map((t) => fill(t, principal))];
    return new Sequent2(left, right);
  });
}

class Derivation2 {
  constructor(seq, rule, premises = [], principal = null) {
    this.sequent = sequent2(seq);
    this.rule = rule;
    this.premises = premises;
    this.principal = principal ? formula2(principal) : null;
  }
  lines() {
    const out = [];
    const seen = new Map;
    const walk = (d) => {
      if (seen.has(d))
        return seen.get(d);
      const cites = d.premises.map(walk);
      out.push({ n: out.length + 1, sequent: d.sequent, rule: d.rule, cites, principal: d.principal });
      seen.set(d, out.length);
      return out.length;
    };
    walk(this);
    return out;
  }
  get size() {
    return this.lines().length;
  }
  check(options) {
    return checkDerivation2(this, options);
  }
  toString(options) {
    const ls = this.lines();
    const texts = ls.map((l) => l.sequent.toString(options));
    const width = Math.max(...texts.map((t) => [...t].length));
    const digits = String(ls.length).length;
    return ls.map((l, i) => `${String(l.n).padStart(digits)}. ${texts[i]}${" ".repeat(width - [...texts[i]].length)}   ${l.rule}${l.cites.length ? " " + l.cites.join(", ") : ""}`).join(`
`);
  }
}
function parseDerivation2(text, { calculus: calc = calculi2.classical } = {}) {
  const nodes = [];
  for (const raw of String(text).split(`
`)) {
    const line = raw.replace(/(#|\/\/).*$/, "").trim();
    if (!line)
      continue;
    const n = nodes.length + 1;
    const num = /^\(?(\d+)[.):]\s*/.exec(line);
    if (num && Number(num[1]) !== n)
      refuse("syntax", `line ${n} of the derivation is numbered ${num[1]}; number the lines 1, 2, 3, … or not at all`);
    const rest = num ? line.slice(num[0].length) : line;
    let found = null;
    const cuts = [];
    for (let i = rest.length - 1;i > 0; i--)
      if (/\s/.test(rest[i]) && !/\s/.test(rest[i - 1]))
        cuts.push(i);
    for (const i of cuts) {
      const why = rest.slice(i);
      const [name, ...rest2] = why.trim().split(/[\s,;]+/);
      if (!name || /^\d+$/.test(name) || rest2.some((x) => !/^\d+$/.test(x)))
        continue;
      const cites = rest2.map(Number);
      const head = rest.slice(0, i);
      if (!/⊢|\|-/.test(head) || /⊢|\|-/.test(why))
        continue;
      found = { seq: sequent2(head), rule: calc.find(name) ?? name, cites };
      break;
    }
    if (!found)
      refuse("syntax", `line ${n} of the derivation: write a sequent, then the rule and the lines it uses ("${rest}")`);
    const bad = found.cites.find((c) => c < 1 || c >= n);
    if (bad !== undefined)
      refuse("syntax", `line ${n} of the derivation cites line ${bad}, which is not an earlier line`);
    nodes.push(new Derivation2(found.seq, found.rule, found.cites.map((c) => nodes[c - 1])));
  }
  if (!nodes.length)
    refuse("syntax", "the derivation has no lines");
  return nodes[nodes.length - 1];
}
var sameSet = (a, b) => a.key === b.key;
function checkDerivation2(input, { calculus: calc = calculi2.classical } = {}) {
  const d = typeof input === "string" ? parseDerivation2(input, { calculus: calc }) : input;
  const errors = [];
  const ls = d.lines();
  for (const l of ls) {
    const bad = (message) => errors.push({ line: l.n, rule: l.rule, message: `line ${l.n}: ${message}` });
    const s = l.sequent;
    if (s.right.length > calc.maxRight) {
      bad(`${s} has ${s.right.length} formulas on the right; ${calc.name} allows ${calc.maxRight}`);
      continue;
    }
    const name = calc.find(l.rule);
    const given = l.cites.map((c) => ls[c - 1].sequent);
    if (!name) {
      bad(`"${l.rule}" is not a rule of ${calc.name}`);
      continue;
    }
    if (name in calc.axioms) {
      if (given.length)
        bad(`${name} has no premises`);
      else if (name === "Ax" && !s.left.some((f) => s.right.some((g) => g.key === f.key)))
        bad(`Ax needs the same formula on both sides of ${s}`);
      else if (name === "⊥L" && !s.left.some((f) => f === FALSE2 || f.kind === "bot"))
        bad(`⊥L needs ⊥ on the left of ${s}`);
      else if (name === "⊤R" && !s.right.some((f) => f.kind === "top"))
        bad(`⊤R needs ⊤ on the right of ${s}`);
      continue;
    }
    const rule = calc.rules[name];
    const side = rule.side === "L" ? s.left : s.right;
    const candidates = (l.principal ? [l.principal] : side).filter((f) => f.kind === rule.kind && side.some((g) => g.key === f.key));
    if (!candidates.length) {
      bad(`${name} works on a formula of the form ${kindShape(rule.kind)} on the ${rule.side === "L" ? "left" : "right"}, and ${s} has none`);
      continue;
    }
    if (given.length !== rule.premises.length) {
      bad(`${name} takes ${rule.premises.length} premise${rule.premises.length === 1 ? "" : "s"}; ${given.length} cited`);
      continue;
    }
    const fits = candidates.some((principal) => [false, true].some((keepAll) => {
      const want = expected(rule, s, principal, keepAll);
      return want.every((w, i) => sameSet(w, given[i])) || want.length === 2 && sameSet(want[0], given[1]) && sameSet(want[1], given[0]);
    }));
    if (!fits) {
      const want = expected(rule, s, candidates[0], false);
      bad(`${name} on "${candidates[0]}" needs ${want.map((w) => `"${w}"`).join(" and ")}; the cited line${given.length === 1 ? " is" : "s are"} ${given.map((g) => `"${g}"`).join(" and ")}`);
    }
  }
  return { ok: errors.length === 0, errors, proves: errors.length === 0 ? d.sequent.toString() : null, lines: ls.length, calculus: calc.name };
}
var kindShape = (kind) => ({ not: "¬A", and: "A ∧ B", or: "A ∨ B", imp: "A → B", iff: "A ↔ B", xor: "A ⊕ B" })[kind];
var BUDGET2 = Symbol("budget");
function searchClassical(start, state) {
  const go = (s) => {
    if (++state.nodes > state.budget)
      throw BUDGET2;
    if (s.left.some((f) => s.right.some((g) => g.key === f.key)))
      return new Derivation2(s, "Ax");
    if (s.left.some((f) => f.kind === "bot"))
      return new Derivation2(s, "⊥L");
    if (s.right.some((f) => f.kind === "top"))
      return new Derivation2(s, "⊤R");
    const pick = (wide) => {
      for (const [side, list] of [["L", s.left], ["R", s.right]]) {
        for (const f of list) {
          if (f.kind === "atom" || f.kind === "top" || f.kind === "bot")
            continue;
          const name = Object.keys(classicalRules).find((n) => classicalRules[n].side === side && classicalRules[n].kind === f.kind);
          if (classicalRules[name].premises.length > 1 === wide)
            return [name, f];
        }
      }
      return null;
    };
    const choice = pick(false) ?? pick(true);
    if (!choice) {
      state.countermodel = { trueAtoms: s.left.filter((f) => f.kind === "atom").map((f) => f.name) };
      return null;
    }
    const [name, f] = choice;
    const premises = [];
    for (const p of expected(classicalRules[name], s, f, false)) {
      const d = go(p);
      if (!d)
        return null;
      premises.push(d);
    }
    return new Derivation2(s, name, premises, f);
  };
  return go(start);
}
function searchIntuitionistic(leftList, goal, state) {
  const BOT = FALSE2;
  const seen = new Set;
  let cuts = 0;
  const seq = (G, C) => new Sequent2([...G.values()], [C]);
  const add = (G, ...fs) => {
    const H = new Map(G);
    for (const f of fs)
      H.set(f.key, f);
    return H;
  };
  const go = (G, C, ration) => {
    if (++state.nodes > state.budget)
      throw BUDGET2;
    const here = () => seq(G, C);
    if (G.has(C.key))
      return new Derivation2(here(), "Ax");
    if (G.has(BOT.key))
      return new Derivation2(here(), "⊥L");
    if (C.kind === "top")
      return new Derivation2(here(), "⊤R");
    const context = [...G.keys()].sort().join(",");
    const key = context + "⊢" + C.key;
    if (seen.has(key))
      return null;
    seen.add(key);
    try {
      if (C.kind === "imp" || C.kind === "not" && !G.has(C.arg.key)) {
        const p = go(add(G, C.parts[0]), C.kind === "imp" ? C.right : BOT, ration);
        return p && new Derivation2(here(), C.kind === "imp" ? "→R" : "¬R", [p], C);
      }
      if (C.kind === "and" || C.kind === "iff" || C.kind === "xor") {
        const [a, b] = C.kind === "and" ? [[G, C.left], [G, C.right]] : C.kind === "iff" ? [[add(G, C.left), C.right], [add(G, C.right), C.left]] : [[G, fill("A ∨ B", C)], [G, fill("¬(A ∧ B)", C)]];
        const p1 = go(...a, ration);
        const p2 = p1 && go(...b, ration);
        return p2 && new Derivation2(here(), { and: "∧R", iff: "↔R", xor: "⊕R" }[C.kind], [p1, p2], C);
      }
      for (const f of G.values()) {
        if (f.kind === "imp" && G.has(f.left.key) && !G.has(f.right.key)) {
          const p = go(add(G, f.right), C, ration);
          return p && new Derivation2(here(), "→L", [new Derivation2(seq(G, f.left), "Ax"), p], f);
        }
      }
      for (const f of G.values()) {
        const one = (name, ...news) => {
          if (news.every((x) => G.has(x.key)))
            return;
          const p = go(add(G, ...news), C, ration);
          return p && new Derivation2(here(), name, [p], f);
        };
        let r;
        if (f.kind === "and")
          r = one("∧L", f.left, f.right);
        else if (f.kind === "iff")
          r = one("↔L", fill("A → B", f), fill("B → A", f));
        else if (f.kind === "xor")
          r = one("⊕L", fill("A ∨ B", f), fill("¬(A ∧ B)", f));
        if (r !== undefined)
          return r;
      }
      for (const f of G.values()) {
        if (f.kind === "not" && G.has(f.arg.key))
          return new Derivation2(here(), "¬L", [new Derivation2(seq(G, f.arg), "Ax")], f);
      }
      for (const f of G.values()) {
        if (f.kind === "or" && !G.has(f.left.key) && !G.has(f.right.key)) {
          const p1 = go(add(G, f.left), C, ration);
          const p2 = p1 && go(add(G, f.right), C, ration);
          return p2 && new Derivation2(here(), "∨L", [p1, p2], f);
        }
      }
      const conditionals = [...G.values()].filter((f) => f.kind === "imp" && !G.has(f.right.key));
      const negations = C.kind !== "bot" && seen.has(context + "⊢" + BOT.key) ? [] : [...G.values()].filter((f) => f.kind === "not");
      if (C.kind !== "or" && !conditionals.length && !negations.length)
        return null;
      if (ration === 0) {
        cuts++;
        return null;
      }
      if (C.kind === "or") {
        const p1 = go(G, C.left, ration - 1);
        if (p1)
          return new Derivation2(here(), "∨R1", [p1], C);
        const p2 = go(G, C.right, ration - 1);
        if (p2)
          return new Derivation2(here(), "∨R2", [p2], C);
      }
      for (const f of negations) {
        const p = go(G, f.arg, ration - 1);
        if (p)
          return new Derivation2(here(), "¬L", [p], f);
      }
      for (const f of conditionals) {
        const p1 = go(G, f.left, ration - 1);
        if (!p1)
          continue;
        const before = cuts;
        const p2 = go(add(G, f.right), C, ration - 1);
        if (p2)
          return new Derivation2(here(), "→L", [p1, p2], f);
        if (cuts === before)
          return null;
      }
      return null;
    } finally {
      seen.delete(key);
    }
  };
  const start = new Map(leftList.map((f) => [f.key, f]));
  for (let ration = 0;ration <= 64; ration++) {
    cuts = 0;
    const d = go(start, goal, ration);
    if (d || cuts === 0)
      return d;
  }
  throw BUDGET2;
}
function forces2(model, world, input) {
  const f = formula2(input);
  const n = model.parent.length;
  const later = (w) => {
    const out = [w];
    for (let v = w + 1;v < n; v++)
      if (out.includes(model.parent[v]))
        out.push(v);
    return out;
  };
  const go = (w, g) => {
    switch (g.kind) {
      case "atom":
        return model.holds[w].includes(g.name);
      case "top":
        return true;
      case "bot":
        return false;
      case "and":
        return go(w, g.left) && go(w, g.right);
      case "or":
        return go(w, g.left) || go(w, g.right);
      case "imp":
        return later(w).every((v) => !go(v, g.left) || go(v, g.right));
      case "not":
        return later(w).every((v) => !go(v, g.arg));
      case "iff":
        return later(w).every((v) => go(v, g.left) === go(v, g.right));
      default:
        return (go(w, g.left) || go(w, g.right)) && later(w).every((v) => !(go(v, g.left) && go(v, g.right)));
    }
  };
  return go(world, f);
}
var TREES = [[-1], [-1, 0], [-1, 0, 1], [-1, 0, 0], [-1, 0, 1, 2], [-1, 0, 0, 1], [-1, 0, 1, 1], [-1, 0, 0, 0]];
function kripkeCountermodel(left, goal, limit = 400000) {
  const names = [...new Set([...left, goal].flatMap((f) => f.atoms()))].sort(compareNames);
  let tried = 0;
  for (const parent of TREES) {
    const n = parent.length;
    const upsets = [];
    for (let m = 0;m < 1 << n; m++) {
      let ok = true;
      for (let w = 1;w < n; w++)
        if (m >> parent[w] & 1 && !(m >> w & 1))
          ok = false;
      if (ok)
        upsets.push(m);
    }
    const choice = names.map(() => 0);
    for (;; ) {
      if (++tried > limit)
        return null;
      const model = { parent, holds: Array.from({ length: n }, (_, w) => names.filter((_, i) => upsets[choice[i]] >> w & 1)) };
      if (left.every((f) => forces2(model, 0, f)) && !forces2(model, 0, goal)) {
        return {
          ...model,
          worlds: n,
          toString() {
            return model.holds.map((h, w) => `world ${w}${parent[w] >= 0 ? ` (after world ${parent[w]})` : ""}: ${h.length ? h.join(", ") + " true" : "nothing true yet"}`).join(`
`);
          }
        };
      }
      let i = 0;
      while (i < names.length && ++choice[i] === upsets.length)
        choice[i++] = 0;
      if (i === names.length)
        break;
    }
  }
  return null;
}
function proveSequent2(input, { logic = "classical", budget = 2000000 } = {}) {
  const s = sequent2(input);
  const state = { nodes: 0, budget, countermodel: null };
  const unresolved = (reason) => ({ status: "unresolved", budget, reason });
  let classical;
  try {
    classical = searchClassical(s, state);
  } catch (e) {
    if (e === BUDGET2)
      return unresolved(`the search used its budget of ${budget} steps without an answer`);
    throw e;
  }
  if (!classical) {
    const atoms = [...new Set([...s.left, ...s.right].flatMap((f) => f.atoms()))].sort(compareNames);
    const model = Object.fromEntries(atoms.map((a) => [a, state.countermodel.trueAtoms.includes(a)]));
    if (!s.left.every((f) => f.evaluate(model)) || s.right.some((f) => f.evaluate(model)))
      throw new Error("internal error: the countermodel does not check");
    return { status: "invalid", countermodel: model };
  }
  if (logic === "classical")
    return finish(classical, calculi2.classical);
  if (logic !== "intuitionistic")
    refuse("bad-argument", `logic is "classical" or "intuitionistic", not ${logic}`);
  if (s.right.length > 1)
    refuse("bad-argument", "an intuitionistic sequent has one formula on the right");
  const goal = s.right[0] ?? FALSE2;
  let d;
  try {
    state.nodes = 0;
    d = searchIntuitionistic(s.left, goal, state);
  } catch (e) {
    if (e === BUDGET2)
      return unresolved(`the intuitionistic search used its budget of ${budget} steps without an answer`);
    throw e;
  }
  if (d)
    return finish(d, calculi2.intuitionistic);
  const kripke = kripkeCountermodel(s.left, goal);
  if (!kripke)
    return unresolved("the search shows there is no intuitionistic proof, but no Kripke model with at most four worlds was found to certify that");
  return { status: "unprovable", logic, classicallyValid: true, kripke };
}
function finish(derivation, calc) {
  const checked = checkDerivation2(derivation, { calculus: calc });
  if (!checked.ok)
    throw new Error("internal error: the derivation found does not check: " + checked.errors[0].message);
  return { status: "proved", derivation, logic: calc.logic };
}
// ../shelf/logic/src/tableau.js
var tableauRules2 = Object.freeze([
  ["¬¬", "¬¬A", [["A"]]],
  ["∧", "A ∧ B", [["A", "B"]]],
  ["¬∨", "¬(A ∨ B)", [["¬A", "¬B"]]],
  ["¬→", "¬(A → B)", [["A", "¬B"]]],
  ["∨", "A ∨ B", [["A"], ["B"]]],
  ["¬∧", "¬(A ∧ B)", [["¬A"], ["¬B"]]],
  ["→", "A → B", [["¬A"], ["B"]]],
  ["↔", "A ↔ B", [["A", "B"], ["¬A", "¬B"]]],
  ["¬↔", "¬(A ↔ B)", [["A", "¬B"], ["¬A", "B"]]],
  ["⊕", "A ⊕ B", [["A", "¬B"], ["¬A", "B"]]],
  ["¬⊕", "¬(A ⊕ B)", [["A", "B"], ["¬A", "¬B"]]]
].map(([name, pattern, branches]) => Object.freeze({ name, pattern, branches })));
var compiledRules = tableauRules2.map((r) => ({ ...r, schema: parse2(r.pattern), adds: r.branches.map((b) => b.map((t) => parse2(t))) }));
function expansion(f) {
  for (const r of compiledRules) {
    const bind = new Map;
    if (matchSchema(r.schema, f, bind)) {
      return { name: r.name, branches: r.adds.map((b) => b.map((s) => s.substitute(bind))) };
    }
  }
  return null;
}
var closesAlone = (f) => f.kind === "bot" || f.kind === "not" && f.arg.kind === "top";
var negationKey = (f) => f.kind === "not" ? f.arg.key : "¬" + f.key;

class Tableau2 {
  constructor(root, info) {
    this.root = root;
    Object.assign(this, info);
  }
  check(options) {
    return checkTableau2(this, options);
  }
  toString(options) {
    const out = [];
    const show = (node, prefix) => {
      for (const l of node.lines)
        out.push(`${prefix}${l.n}. ${l.formula.toString(options)}   ${l.rule}${l.from ? " " + l.from : ""}`);
      if (node.closed)
        out.push(`${prefix}✗ ${node.closed.join(", ")}`);
      else if (node.open)
        out.push(`${prefix}○ open`);
      else if (!node.children.length)
        out.push(`${prefix}⋯ not continued`);
      node.children.forEach((c, i) => {
        const last = i === node.children.length - 1;
        out.push(`${prefix}${last ? "└─" : "├─"}`);
        show(c, prefix + (last ? "   " : "│  "));
      });
    };
    show(this.root, "");
    return out.join(`
`);
  }
}
function tableau2(input, { budget = 20000, all = false, labels } = {}) {
  const start = formulas2(input);
  let count = 0;
  let model = null;
  let over = false;
  const names = [...new Set(start.flatMap((f) => f.atoms()))].sort(compareNames);
  const build = (node, onBranch, todo) => {
    const addLine = (f, ruleName, from) => {
      const line = { n: ++count, formula: f, rule: ruleName, from };
      node.lines.push(line);
      if (node.closed)
        return;
      if (closesAlone(f))
        node.closed = [line.n];
      else if (onBranch.has(negationKey(f)))
        node.closed = [onBranch.get(negationKey(f)), line.n];
      if (!onBranch.has(f.key)) {
        onBranch.set(f.key, line.n);
        todo.push(line);
      }
    };
    return { addLine };
  };
  const grow = (node, onBranch, todo) => {
    if (over || model && !all)
      return;
    while (!node.closed) {
      if (count > budget) {
        over = true;
        return;
      }
      let at = todo.findIndex((l) => expansion(l.formula)?.branches.length === 1);
      if (at < 0)
        at = todo.findIndex((l) => expansion(l.formula));
      if (at < 0) {
        node.open = true;
        if (!model) {
          const m = Object.fromEntries(names.map((a) => [a, onBranch.has(a)]));
          if (!start.every((f) => f.evaluate(m)))
            throw new Error("internal error: the open branch does not give a model");
          model = m;
        }
        return;
      }
      const [line] = todo.splice(at, 1);
      const ex = expansion(line.formula);
      if (ex.branches.length === 1) {
        const { addLine } = build(node, onBranch, todo);
        for (const f of ex.branches[0])
          addLine(f, ex.name, line.n);
      } else {
        for (const adds of ex.branches) {
          const child = { lines: [], children: [], closed: null, open: false };
          node.children.push(child);
          const branch = new Map(onBranch);
          const rest = [...todo];
          const { addLine } = build(child, branch, rest);
          for (const f of adds)
            addLine(f, ex.name, line.n);
          grow(child, branch, rest);
        }
        return;
      }
    }
  };
  const root = { lines: [], children: [], closed: null, open: false };
  const onBranch = new Map;
  const todo = [];
  const { addLine } = build(root, onBranch, todo);
  start.forEach((f, i) => addLine(f, labels?.[i] ?? "premise", null));
  grow(root, onBranch, todo);
  const leaves = [];
  const walk = (n) => n.children.length ? n.children.forEach(walk) : leaves.push(n);
  walk(root);
  const closed = !over && leaves.every((l) => l.closed);
  return new Tableau2(root, {
    formulas: start,
    status: over ? "unresolved" : closed ? "closed" : "open",
    closed,
    model: closed ? null : model,
    lines: count,
    branches: leaves.length,
    ...over ? { reason: `the tree passed its budget of ${budget} lines` } : {}
  });
}
function checkTableau2(t, { formulas: wanted } = {}) {
  const errors = [];
  const bad = (line, ruleName, message) => errors.push({ line, rule: ruleName, message: `line ${line}: ${message}` });
  const start = wanted ? formulas2(wanted) : null;
  const premises = [];
  let allClosed = true;
  let model = null;
  const walk = (node, above, isRoot) => {
    const branch = new Map(above);
    let lead = true;
    for (const l of node.lines) {
      const f = formula2(l.formula);
      if (l.from === null || l.from === undefined) {
        if (!isRoot)
          bad(l.n, l.rule, "only the lines at the top of the tree may be given without a source");
        else
          premises.push(f);
        lead = false;
      } else {
        const src = branch.get(l.from);
        if (!src)
          bad(l.n, l.rule, `it cites line ${l.from}, which is not above it on this branch`);
        else {
          const ex = expansion(src);
          if (!ex)
            bad(l.n, l.rule, `line ${l.from} reads "${src}", which no rule takes apart`);
          else if (ex.name !== l.rule && tableauRules2.some((r) => r.name === l.rule))
            bad(l.n, l.rule, `the rule for "${src}" is ${ex.name}, not ${l.rule}`);
          else if (ex.branches.length === 1) {
            if (!ex.branches[0].some((g) => g.key === f.key))
              bad(l.n, l.rule, `${ex.name} on "${src}" gives ${ex.branches[0].map((g) => `"${g}"`).join(" and ")}, not "${f}"`);
          } else if (!lead || isRoot)
            bad(l.n, l.rule, `${ex.name} on "${src}" splits the branch, so what it gives must start a new branch`);
          else if (!ex.branches.some((b) => b.some((g) => g.key === f.key)))
            bad(l.n, l.rule, `${ex.name} on "${src}" gives ${ex.branches.map((b) => b.map((g) => `"${g}"`).join(" and ")).join(" on one branch, ")} on the other; "${f}" is neither`);
        }
        if (src && expansion(src)?.branches.length === 1)
          lead = false;
      }
      branch.set(l.n, f);
    }
    if (node.children.length) {
      const heads = node.children.map((c) => c.lines.filter((l) => l.from === c.lines[0]?.from));
      const from = node.children[0].lines[0]?.from;
      const src = branch.get(from);
      const ex = src && expansion(src);
      if (!ex || ex.branches.length !== node.children.length || !node.children.every((c) => c.lines[0]?.from === from)) {
        bad(node.children[0].lines[0]?.n ?? 0, "", "the branches that start here are not the two halves of one rule on one line");
      } else {
        const keys = (fs) => fs.map((g) => formula2(g.formula ?? g).key).sort().join(",");
        const want = ex.branches.map(keys).sort();
        const got = heads.map(keys).sort();
        if (want.join(";") !== got.join(";"))
          bad(node.children[0].lines[0].n, ex.name, `${ex.name} on "${src}" must put ${ex.branches.map((b) => b.map((g) => `"${g}"`).join(" and ")).join(" on one branch and ")} on the other`);
      }
      node.children.forEach((c) => walk(c, branch, false));
      return;
    }
    if (node.closed) {
      const fs = node.closed.map((n) => branch.get(n));
      const at = node.lines[node.lines.length - 1]?.n ?? 0;
      if (fs.some((f) => !f))
        bad(at, "close", `the branch is closed by line ${node.closed.find((n) => !branch.get(n))}, which is not on it`);
      else if (fs.length === 1 ? !closesAlone(fs[0]) : !(fs.length === 2 && (fs[0].key === "¬" + fs[1].key || fs[1].key === "¬" + fs[0].key))) {
        bad(at, "close", `lines ${node.closed.join(" and ")} (${fs.map((f) => `"${f}"`).join(" and ")}) do not contradict each other`);
      }
      return;
    }
    allClosed = false;
    if (node.open) {
      const fs = [...branch.values()];
      const atoms = new Set(fs.filter((f) => f.kind === "atom").map((f) => f.name));
      const base = start ?? premises;
      const names = [...new Set(base.flatMap((f) => f.atoms()))];
      const m = Object.fromEntries(names.sort(compareNames).map((a) => [a, atoms.has(a)]));
      if (base.every((f) => f.evaluate(m)))
        model = model ?? m;
      else
        bad(node.lines[node.lines.length - 1]?.n ?? 0, "open", "the branch is marked open, but making its atoms true does not make every starting formula true: some line on it still has to be worked on");
    }
  };
  walk(t.root, new Map, true);
  if (start) {
    const have = new Set(premises.map((f) => f.key));
    const need = new Set(start.map((f) => f.key));
    if (have.size !== need.size || [...need].some((k) => !have.has(k)))
      bad(1, "premise", `the tree must start from ${start.map((f) => `"${f}"`).join(", ")}`);
  }
  const ok = errors.length === 0;
  return { ok, closed: ok && allClosed, errors, model: ok ? model : null };
}
function tableauProof2(premises, conclusion, options = {}) {
  const ps = formulas2(premises);
  const c = formula2(conclusion);
  const t = tableau2([...ps, new Formula2("not", c)], { ...options, labels: [...ps.map(() => "premise"), "negated conclusion"] });
  if (t.status === "unresolved")
    return { status: "unresolved", reason: t.reason, tableau: t };
  if (t.closed)
    return { status: "valid", tableau: t };
  return { status: "invalid", countermodel: t.model, tableau: t };
}
// ../shelf/logic/src/prove.js
var NO_PROOF = Symbol("no proof");
var N2 = (f) => new Formula2("not", f);
var B2 = (kind, a, b) => new Formula2(kind, a, b);

class Builder {
  constructor(lines = []) {
    this.lines = lines.map((l) => ({ ...l }));
    this.next = lines.reduce((m, l) => Math.max(m, l.n), 0) + 1;
  }
  get last() {
    return this.lines.length ? this.lines[this.lines.length - 1].n : 0;
  }
  add(depth, f, rule, cites) {
    this.lines.push({ n: this.next, depth, formula: f, rule, cites });
    return this.next++;
  }
}
var newScope = (outer) => ({ lines: new Map(outer?.lines), subs: new Map(outer?.subs), halves: new Map(outer?.halves) });
var lineOf = (scope, f) => scope.lines.get(f.key)?.n;
var formulasOf = (scope) => [...scope.lines.values()].map((e) => e.formula);
function put(b, scope, depth, f, rule, cites) {
  const had = lineOf(scope, f);
  if (had !== undefined)
    return had;
  const n = b.add(depth, f, rule, cites);
  scope.lines.set(f.key, { n, formula: f });
  return n;
}
function subproof(b, scope, depth, assume, reach, body) {
  const key = assume.key + "⊢" + reach.key;
  const had = scope.subs.get(key);
  if (had)
    return had;
  const inner = newScope(scope);
  const first = b.add(depth + 1, assume, "assumption", []);
  inner.lines.set(assume.key, { n: first, formula: assume });
  let n = body(inner);
  if (n !== b.last)
    n = b.add(depth + 1, reach, "R", [n]);
  const range = [first, n];
  scope.subs.set(key, range);
  return range;
}
function emit(d, b, scope, depth) {
  const C = d.sequent.right[0];
  const have = lineOf(scope, C);
  if (have !== undefined)
    return have;
  const P = d.principal;
  const [p0, p1] = d.premises;
  const at = (f) => {
    const n = lineOf(scope, f);
    const iffLine = scope.halves.get(f.key);
    if (n !== undefined || iffLine === undefined)
      return n;
    const r = subproof(b, scope, depth, f.left, f.right, (inner) => put(b, inner, depth + 1, f.right, "↔E", [iffLine, lineOf(inner, f.left)]));
    return put(b, scope, depth, f, "→I", [r]);
  };
  const go = (x, sc = scope, dp = depth) => emit(x, b, sc, dp);
  const sub = (assume, reach, x) => subproof(b, scope, depth, assume, reach, (inner) => go(x, inner, depth + 1));
  const say = (f, rule, cites) => put(b, scope, depth, f, rule, cites);
  switch (d.rule) {
    case "Ax":
      return at(C);
    case "⊥L":
      return say(C, "⊥E", [at(FALSE2)]);
    case "⊤R":
      return say(C, "⊤I", []);
    case "→R":
      return say(C, "→I", [sub(C.left, C.right, p0)]);
    case "¬R":
      return say(C, "¬I", [sub(C.arg, FALSE2, p0)]);
    case "∧R": {
      const a = go(p0);
      return say(C, "∧I", [a, go(p1)]);
    }
    case "∨R1":
    case "∨R2":
      return say(C, "∨I", [go(p0)]);
    case "↔R": {
      const r1 = sub(C.left, C.right, p0);
      return say(C, "↔I", [r1, sub(C.right, C.left, p1)]);
    }
    case "⊕R": {
      const a = go(p0);
      return say(C, "⊕I", [a, go(p1)]);
    }
    case "∧L":
      say(P.left, "∧E", [at(P)]);
      say(P.right, "∧E", [at(P)]);
      return go(p0);
    case "↔L":
      for (const [x, y] of [[P.left, P.right], [P.right, P.left]]) {
        const cond = B2("imp", x, y);
        if (lineOf(scope, cond) === undefined)
          scope.halves.set(cond.key, at(P));
      }
      return go(p0);
    case "⊕L":
      say(B2("or", P.left, P.right), "⊕E", [at(P)]);
      say(N2(B2("and", P.left, P.right)), "⊕E", [at(P)]);
      return go(p0);
    case "→L": {
      const a = go(p0);
      const iffLine = scope.halves.get(P.key);
      if (iffLine !== undefined)
        say(P.right, "↔E", [iffLine, a]);
      else
        say(P.right, "→E", [at(P), a]);
      return go(p1);
    }
    case "¬L": {
      const a = go(p0);
      const bot = say(FALSE2, "¬E", [a, at(P)]);
      return C.kind === "bot" ? bot : say(C, "⊥E", [bot]);
    }
    case "∨L": {
      const r1 = sub(P.left, C, p0);
      return say(C, "∨E", [at(P), r1, sub(P.right, C, p1)]);
    }
    default:
      throw new Error(`internal error: no translation for ${d.rule}`);
  }
}
function derive(goal, b, scope, depth, state, classical) {
  const have = lineOf(scope, goal);
  if (have !== undefined)
    return have;
  const say = (f, rule, cites) => put(b, scope, depth, f, rule, cites);
  const sub = (assume, reach) => subproof(b, scope, depth, assume, reach, (inner) => derive(reach, b, inner, depth + 1, state, classical));
  if (classical) {
    switch (goal.kind) {
      case "imp":
        return say(goal, "→I", [sub(goal.left, goal.right)]);
      case "not":
        return say(goal, "¬I", [sub(goal.arg, FALSE2)]);
      case "and": {
        const a = derive(goal.left, b, scope, depth, state, classical);
        return say(goal, "∧I", [a, derive(goal.right, b, scope, depth, state, classical)]);
      }
      case "iff": {
        const r1 = sub(goal.left, goal.right);
        return say(goal, "↔I", [r1, sub(goal.right, goal.left)]);
      }
      case "top":
        return say(goal, "⊤I", []);
      default:
    }
  }
  const direct = searchIntuitionistic(formulasOf(scope), goal, state);
  if (direct)
    return emit(direct, b, scope, depth);
  if (!classical || goal.kind === "bot")
    throw NO_PROOF;
  const range = subproof(b, scope, depth, N2(goal), FALSE2, (inner) => {
    const d = searchIntuitionistic(formulasOf(inner), FALSE2, state);
    if (!d)
      throw NO_PROOF;
    return emit(d, b, inner, depth + 1);
  });
  return say(goal, "IP", [range]);
}
function prune(lines, from, target, keepPremises) {
  const byN = new Map(lines.map((l) => [l.n, l]));
  const need = new Set;
  const mark = (n) => {
    if (need.has(n))
      return;
    need.add(n);
    for (const c of byN.get(n).cites)
      (Array.isArray(c) ? c : [c]).forEach(mark);
  };
  mark(target);
  let kept = lines.filter((l, i) => i < from || need.has(l.n) || keepPremises && special(l.rule) === "premise");
  const same = new Map;
  kept = kept.filter((l, i) => {
    const prev = kept[i - 1];
    if (i >= from && l.rule === "R" && prev && prev.depth === l.depth && (same.get(l.cites[0]) ?? l.cites[0]) === (same.get(prev.n) ?? prev.n)) {
      same.set(l.n, same.get(prev.n) ?? prev.n);
      return false;
    }
    return true;
  });
  const point = (x) => same.get(x) ?? x;
  kept = kept.map((l) => ({ ...l, cites: l.cites.map((c) => Array.isArray(c) ? c.map(point) : point(c)) }));
  const renumber = new Map(kept.map((l, i) => [l.n, i < from ? l.n : (kept[from - 1]?.n ?? 0) + (i - from) + 1]));
  return kept.map((l) => ({
    ...l,
    n: renumber.get(l.n),
    cites: l.cites.map((c) => Array.isArray(c) ? c.map((x) => renumber.get(x)) : renumber.get(c))
  }));
}
var logicOf = (set) => set.logic === "intuitionistic" || !set.find("IP") ? "intuitionistic" : "classical";
function prove2(premises, conclusion, { logic = "classical", budget = 2000000 } = {}) {
  if (logic !== "classical" && logic !== "intuitionistic")
    refuse("bad-argument", `logic is "classical" or "intuitionistic", not ${logic}`);
  const ps = formulas2(premises);
  const goal = formula2(conclusion);
  const truth = entails2(ps, goal, { budget });
  if (truth.status === "invalid")
    return { status: "invalid", countermodel: truth.countermodel };
  if (truth.status === "unresolved")
    return truth;
  const b = new Builder;
  const scope = newScope();
  for (const p of ps)
    put(b, scope, 0, p, "premise", []);
  const state = { nodes: 0, budget };
  let target;
  try {
    target = derive(goal, b, scope, 0, state, logic === "classical");
  } catch (e) {
    if (e === BUDGET2)
      return { status: "unresolved", budget, reason: `the proof search used its budget of ${budget} steps without an answer` };
    if (e !== NO_PROOF)
      throw e;
    if (logic === "intuitionistic") {
      const kripke = kripkeCountermodel(ps, goal);
      if (kripke)
        return { status: "unprovable", logic, classicallyValid: true, kripke };
      return { status: "unresolved", reason: "the search shows there is no intuitionistic proof, but no Kripke model with at most four worlds was found to certify that" };
    }
    return { status: "unresolved", reason: "the argument is valid, but the proof search did not find a proof" };
  }
  let lines = b.lines;
  if (target !== b.last) {
    b.add(0, goal, "R", [target]);
    target = b.last;
    lines = b.lines;
  }
  const proof = new Proof2(prune(lines, 0, target, true));
  const set = logic === "classical" ? rules2.classical : rules2.intuitionistic;
  const checked = checkProof2(proof, { rules: set, premises: ps, conclusion: goal });
  if (!checked.complete)
    throw new Error("internal error: the proof found does not check: " + (checked.errors[0]?.message ?? checked.note));
  return { status: "proved", proof, logic, lines: proof.lines.length };
}
var showLine = (l) => {
  const cites = l.cites.map((c) => Array.isArray(c) ? `${c[0]}-${c[1]}` : String(c)).join(", ");
  return `${l.n}. ${"│ ".repeat(l.depth)}${l.formula}   ${l.rule}${cites ? " " + cites : ""}`;
};
function hint2(input, { premises, conclusion, rules: set = rules2.classical, budget = 2000000 } = {}) {
  if (conclusion === undefined)
    refuse("bad-argument", "hint needs the conclusion being proved");
  const goal = formula2(conclusion);
  const proof = input instanceof Proof2 ? input : typeof input === "string" ? input.trim() ? parseProof2(input, { rules: set }) : new Proof2([]) : new Proof2(input?.lines ?? input ?? []);
  const ps = premises === undefined ? proof.lines.filter((l) => l.depth === 0 && special(l.rule) === "premise").map((l) => l.formula) : formulas2(premises);
  const checked = checkProof2(proof, { rules: set, premises: ps, conclusion: goal });
  if (!checked.ok)
    return { status: "error", error: checked.errors[0], message: `fix this first: ${checked.errors[0].message}` };
  if (checked.complete)
    return { status: "done", message: "the proof is complete" };
  const classical = logicOf(set) === "classical";
  const truth = entails2(ps, goal, { budget });
  if (truth.status === "invalid")
    return { status: "invalid", countermodel: truth.countermodel, message: "the conclusion does not follow from the premises, so there is no proof to finish" };
  if (truth.status === "unresolved")
    return truth;
  const lines = proof.lines;
  const state = proofState(proof);
  const depth = state.open.length;
  const nextN = lines.reduce((m, l) => Math.max(m, l.n), 0) + 1;
  const make = (d, f, rule, cites, toward) => {
    const line = { n: nextN, depth: d, formula: f, rule, cites };
    return { status: "hint", line, text: showLine(line), goal: String(toward) };
  };
  const written = new Set(lines.filter((l) => l.depth === 0 && special(l.rule) === "premise").map((l) => l.formula.key));
  const missing = ps.find((p) => !written.has(p.key));
  if (missing && depth === 0)
    return make(0, missing, "premise", [], goal);
  if (missing)
    return { status: "stuck", message: `the premise "${missing}" is not written down yet; premises go outside every subproof` };
  const scopes = [newScope()];
  const level = [lines.filter((l) => l.depth === 0), ...state.open.map((s) => s.lines)];
  const closedAt = [state.closed.filter((s) => !state.open.some((o) => o.closed.includes(s))), ...state.open.map((s) => s.closed)];
  for (let k = 0;k <= depth; k++) {
    if (k)
      scopes.push(newScope(scopes[k - 1]));
    for (const l of level[k])
      scopes[k].lines.set(l.formula.key, { n: l.n, formula: l.formula });
    for (const s of closedAt[k])
      scopes[k].subs.set(s.assume.key + "⊢" + s.reach.key, [s.first, s.last]);
  }
  const plan = (k, scope = scopes[k]) => {
    const b = new Builder(lines);
    try {
      const target = derive(goals[k].goal, b, newScope(scope), k, { nodes: 0, budget }, classical);
      return { target, added: prune(b.lines, lines.length, target, false).slice(lines.length) };
    } catch (e) {
      if (e === BUDGET2 || e === NO_PROOF)
        return { failed: e };
      throw e;
    }
  };
  const failure = (e, toward) => {
    if (e === BUDGET2)
      return { status: "unresolved", budget, reason: `the proof search used its budget of ${budget} steps without an answer` };
    if (!classical)
      return { status: "unprovable", message: `"${toward}" follows here classically, but not by intuitionistic rules alone` };
    return { status: "unresolved", reason: "the proof search did not find a way forward" };
  };
  const first = (p, k) => {
    const toward = goals[k].goal;
    if (p.failed)
      return failure(p.failed, toward);
    if (!p.added.length)
      return make(k, toward, "R", [p.target], toward);
    return { status: "hint", line: p.added[0], text: showLine(p.added[0]), goal: String(toward) };
  };
  const goals = [{ goal, why: null }];
  for (let k = 1;k <= depth; k++) {
    const A = state.open[k - 1].assume;
    const G = goals[k - 1].goal;
    let g = null;
    const outside = plan(k - 1);
    if (outside.failed === BUDGET2)
      return failure(BUDGET2, G);
    if (outside.added) {
      const i = outside.added.findIndex((l) => l.depth === k && l.rule === "assumption" && l.formula.key === A.key);
      if (i >= 0) {
        let reach = outside.added[i];
        for (let j = i + 1;j < outside.added.length; j++) {
          const l = outside.added[j];
          if (l.depth < k || l.depth === k && l.rule === "assumption")
            break;
          if (l.depth === k)
            reach = l;
        }
        g = { goal: reach.formula, why: "plan" };
      }
    }
    if (!g) {
      const cases = formulasOf(scopes[k - 1]).find((f) => f.kind === "or" && (f.left.key === A.key || f.right.key === A.key));
      if (G.kind === "imp" && G.left.key === A.key)
        g = { goal: G.right, why: "→I", gives: G };
      else if (G.kind === "not" && G.arg.key === A.key)
        g = { goal: FALSE2, why: "¬I", gives: G };
      else if (classical && A.kind === "not" && A.arg.key === G.key)
        g = { goal: FALSE2, why: "IP", gives: G };
      else if (cases)
        g = { goal: G, why: "∨E", gives: G, cases, other: [cases.left.key === A.key ? cases.right : cases.left, G] };
      else
        g = { goal: FALSE2, why: "¬I", gives: N2(A) };
      const ok = entails2(formulasOf(scopes[k]), g.goal, { budget });
      if (ok.status !== "valid") {
        return {
          status: "stuck",
          message: `the subproof that starts at line ${state.open[k - 1].first} assumes "${A}", and from there ${g.goal.kind === "bot" ? "no contradiction follows" : `"${g.goal}" does not follow`}; end it, or start it with a different assumption`
        };
      }
    }
    goals.push(g);
  }
  const here = goals[depth];
  const lastLine = lines[lines.length - 1];
  if (depth > 0 && lastLine.depth === depth && lastLine.formula.key === here.goal.key) {
    const s = state.open[depth - 1];
    const range = [s.first, lastLine.n];
    const outer = newScope(scopes[depth - 1]);
    outer.subs.set(s.assume.key + "⊢" + here.goal.key, range);
    if (here.why === "plan")
      return first(plan(depth - 1, outer), depth - 1);
    const toward = goals[depth - 1].goal;
    if (here.why === "∨E") {
      const [assume, reach] = here.other;
      const done = outer.subs.get(assume.key + "⊢" + reach.key);
      if (!done)
        return make(depth, assume, "assumption", [], reach);
      const pair = here.cases.left.key === s.assume.key ? [range, done] : [done, range];
      return make(depth - 1, here.gives, "∨E", [lineOf(outer, here.cases), ...pair], toward);
    }
    return make(depth - 1, here.gives, here.why, [range], toward);
  }
  return first(plan(depth), depth);
}
// ../shelf/logic/src/predicate.js
class Term2 {
  constructor(kind, name, args = []) {
    this.kind = kind;
    this.name = name;
    this.args = args;
    this.key = kind === "fn" ? `${name}(${args.map((a) => a.key).join(",")})` : kind === "var" ? `${name}` : `${name}`;
    Object.freeze(this);
  }
  toString() {
    return this.kind === "fn" ? `${this.name}(${this.args.map(String).join(", ")})` : this.name;
  }
  equals(t) {
    return t instanceof Term2 && t.key === this.key && t.kind === this.kind;
  }
}
var V = (name) => new Term2("var", name);
var C = (name) => new Term2("const", name);
var termVars = (t, out = new Set) => {
  if (t.kind === "var")
    out.add(t.name);
  else
    t.args.forEach((a) => termVars(a, out));
  return out;
};
var substTerm = (t, x, s) => t.kind === "var" ? t.name === x ? s : t : t.kind === "fn" ? new Term2("fn", t.name, t.args.map((a) => substTerm(a, x, s))) : t;
var isVariableName2 = (name) => /^[u-z][0-9]*'*$/.test(name);
var BIN = new Set(["and", "or", "imp", "iff", "xor"]);
var SYM = {
  unicode: { not: "¬", and: "∧", or: "∨", imp: "→", iff: "↔", xor: "⊕", top: "⊤", bot: "⊥", all: "∀", ex: "∃", eq: "=", neq: "≠" },
  ascii: { not: "~", and: "&", or: "|", imp: "->", iff: "<->", xor: "xor", top: "true", bot: "false", all: "forall ", ex: "exists ", eq: "=", neq: "!=" },
  tex: { not: "\\lnot ", and: "\\land", or: "\\lor", imp: "\\to", iff: "\\leftrightarrow", xor: "\\oplus", top: "\\top", bot: "\\bot", all: "\\forall ", ex: "\\exists ", eq: "=", neq: "\\neq" }
};

class FOFormula2 {
  constructor(kind, a, b) {
    this.kind = kind;
    if (kind === "pred") {
      this.name = a;
      this.args = b ?? [];
      this.key = this.args.length ? `${a}(${this.args.map((t) => t.key).join(",")})` : a;
    } else if (kind === "eq") {
      this.left = a;
      this.right = b;
      this.key = `${a.key}=${b.key}`;
    } else if (kind === "top" || kind === "bot")
      this.key = SYM.unicode[kind];
    else if (kind === "not") {
      this.arg = a;
      this.key = "¬" + a.key;
    } else if (BIN.has(kind)) {
      this.left = a;
      this.right = b;
      this.key = "(" + a.key + SYM.unicode[kind] + b.key + ")";
    } else if (kind === "all" || kind === "ex") {
      this.variable = a;
      this.body = b;
      this.key = SYM.unicode[kind] + a + "." + b.key;
    } else
      throw new TypeError(`unknown kind of formula: ${kind}`);
    Object.freeze(this);
  }
  get isQuantifier() {
    return this.kind === "all" || this.kind === "ex";
  }
  get isAtomic() {
    return this.kind === "pred" || this.kind === "eq";
  }
  get parts() {
    return this.kind === "not" ? [this.arg] : BIN.has(this.kind) ? [this.left, this.right] : this.isQuantifier ? [this.body] : [];
  }
  equals(other) {
    return other instanceof FOFormula2 ? other.key === this.key : fo2(other).key === this.key;
  }
  alphaEquals(other) {
    return canonical(this).key === canonical(fo2(other)).key;
  }
  freeVariables() {
    const out = new Set;
    const go = (f, bound) => {
      if (f.kind === "pred")
        f.args.forEach((t) => termVars(t).forEach((v) => !bound.has(v) && out.add(v)));
      else if (f.kind === "eq")
        [f.left, f.right].forEach((t) => termVars(t).forEach((v) => !bound.has(v) && out.add(v)));
      else if (f.isQuantifier)
        go(f.body, new Set([...bound, f.variable]));
      else
        f.parts.forEach((p) => go(p, bound));
    };
    go(this, new Set);
    return [...out].sort();
  }
  get isSentence() {
    return this.freeVariables().length === 0;
  }
  signature() {
    const predicates = new Map;
    const functions = new Map;
    const constants = new Set;
    const term = (t) => {
      if (t.kind === "const")
        constants.add(t.name);
      if (t.kind === "fn") {
        functions.set(t.name, t.args.length);
        t.args.forEach(term);
      }
    };
    const go = (f) => {
      if (f.kind === "pred") {
        if (predicates.has(f.name) && predicates.get(f.name) !== f.args.length)
          refuse("arity", `${f.name} is used with ${predicates.get(f.name)} and with ${f.args.length} arguments`);
        predicates.set(f.name, f.args.length);
        f.args.forEach(term);
      } else if (f.kind === "eq")
        [f.left, f.right].forEach(term);
      else
        f.parts.forEach(go);
    };
    go(this);
    return { predicates, functions, constants: [...constants].sort() };
  }
  substitute(x, term) {
    const t = typeof term === "string" ? parseTerm2(term) : term;
    const tv = termVars(t);
    const go = (f) => {
      switch (f.kind) {
        case "pred":
          return new FOFormula2("pred", f.name, f.args.map((a) => substTerm(a, x, t)));
        case "eq":
          return new FOFormula2("eq", substTerm(f.left, x, t), substTerm(f.right, x, t));
        case "top":
        case "bot":
          return f;
        case "not":
          return new FOFormula2("not", go(f.arg));
        case "all":
        case "ex": {
          if (f.variable === x)
            return f;
          if (!f.body.freeVariables().includes(x))
            return f;
          if (tv.has(f.variable)) {
            const fresh = freshVariable(f.variable, new Set([...tv, ...f.body.freeVariables(), ...allVariables(f.body)]));
            return new FOFormula2(f.kind, fresh, go(f.body.substitute(f.variable, V(fresh))));
          }
          return new FOFormula2(f.kind, f.variable, go(f.body));
        }
        default:
          return new FOFormula2(f.kind, go(f.left), go(f.right));
      }
    };
    return go(this);
  }
  toString({ style = "unicode" } = {}) {
    const s = SYM[style] ?? refuse("bad-argument", `unknown style ${style}`);
    const tm = (t) => t.kind === "fn" ? `${t.name}(${t.args.map(tm).join(", ")})` : t.name;
    const tight = (f) => !BIN.has(f.kind);
    const show = (f) => {
      switch (f.kind) {
        case "pred":
          return f.args.length ? `${f.name}(${f.args.map(tm).join(", ")})` : f.name;
        case "eq":
          return `${tm(f.left)} ${s.eq} ${tm(f.right)}`;
        case "top":
        case "bot":
          return s[f.kind];
        case "not":
          if (f.arg.kind === "eq")
            return `${tm(f.arg.left)} ${s.neq} ${tm(f.arg.right)}`;
          return s.not + (tight(f.arg) && f.arg.kind !== "eq" ? show(f.arg) : `(${show(f.arg)})`);
        case "all":
        case "ex": {
          const b = f.body;
          return `${s[f.kind]}${f.variable}${style === "ascii" ? "." : " "}${tight(b) && b.kind !== "eq" ? show(b) : `(${show(b)})`}`;
        }
        default: {
          const chain = f.kind === "and" || f.kind === "or";
          const l = tight(f.left) || chain && f.left.kind === f.kind ? show(f.left) : `(${show(f.left)})`;
          const r = tight(f.right) ? show(f.right) : `(${show(f.right)})`;
          return `${l} ${s[f.kind]} ${r}`;
        }
      }
    };
    return show(this);
  }
  toTeX() {
    return this.toString({ style: "tex" });
  }
  toJSON() {
    return this.toString();
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return `FOFormula(${this.toString()})`;
  }
}
var allVariables = (f, out = new Set) => {
  if (f.kind === "pred")
    f.args.forEach((t) => termVars(t, out));
  else if (f.kind === "eq")
    [f.left, f.right].forEach((t) => termVars(t, out));
  else {
    if (f.isQuantifier)
      out.add(f.variable);
    f.parts.forEach((p) => allVariables(p, out));
  }
  return out;
};
function freshVariable(base, used) {
  const stem = base.replace(/[0-9']+$/, "");
  for (let i = 1;; i++)
    if (!used.has(stem + i))
      return stem + i;
}
function canonical(f) {
  let n = 0;
  const go = (g) => {
    if (g.isQuantifier) {
      const v = `_${++n}`;
      return new FOFormula2(g.kind, v, go(g.body.substitute(g.variable, V(v))));
    }
    if (g.kind === "not")
      return new FOFormula2("not", go(g.arg));
    if (BIN.has(g.kind))
      return new FOFormula2(g.kind, go(g.left), go(g.right));
    return g;
  };
  return go(f);
}
var FTRUE2 = new FOFormula2("top");
var FFALSE2 = new FOFormula2("bot");
var TOKENS = [
  ["<->", "iff"],
  ["<=>", "iff"],
  ["↔", "iff"],
  ["≡", "iff"],
  ["⇔", "iff"],
  ["->", "imp"],
  ["=>", "imp"],
  ["→", "imp"],
  ["⊃", "imp"],
  ["⇒", "imp"],
  ["/\\", "and"],
  ["&&", "and"],
  ["&", "and"],
  ["∧", "and"],
  ["^", "and"],
  ["\\/", "or"],
  ["||", "or"],
  ["|", "or"],
  ["∨", "or"],
  ["⊕", "xor"],
  ["!=", "neq"],
  ["≠", "neq"],
  ["/=", "neq"],
  ["=", "eq"],
  ["¬", "not"],
  ["~", "not"],
  ["!", "not"],
  ["∼", "not"],
  ["⊤", "top"],
  ["⊥", "bot"],
  ["_|_", "bot"],
  ["∀", "all"],
  ["∃", "ex"],
  ["\\A", "all"],
  ["\\E", "ex"],
  ["(", "("],
  [")", ")"],
  ["[", "("],
  ["]", ")"],
  [",", ","],
  [".", "."],
  [":", "."]
];
var WORDS2 = { not: "not", and: "and", or: "or", implies: "imp", iff: "iff", xor: "xor", true: "top", false: "bot", forall: "all", exists: "ex", all: "all", some: "ex" };
function lex(text) {
  const out = [];
  let i = 0;
  scan:
    while (i < text.length) {
      if (/\s/.test(text[i])) {
        i++;
        continue;
      }
      for (const [s, type] of TOKENS) {
        if (text.startsWith(s, i)) {
          out.push({ type, at: i, text: s });
          i += s.length;
          continue scan;
        }
      }
      const m = /^[A-Za-z_][A-Za-z0-9_]*'*/.exec(text.slice(i)) || /^[0-9]+/.exec(text.slice(i));
      if (m) {
        out.push(Object.hasOwn(WORDS2, m[0]) ? { type: WORDS2[m[0]], at: i, text: m[0] } : { type: "name", at: i, text: m[0] });
        i += m[0].length;
        continue;
      }
      refuse("syntax", `unexpected "${text[i]}" at position ${i + 1} in "${text}"`, { position: i });
    }
  return out;
}
function parseFO2(text) {
  if (typeof text !== "string")
    throw new TypeError("parseFO takes text");
  const toks = lex(text);
  let pos = 0;
  const peek = (k = 0) => toks[pos + k]?.type;
  const fail = (what) => {
    const t = toks[pos];
    refuse("syntax", t ? `${what}, but found "${t.text}" at position ${t.at + 1} in "${text}"` : `${what}, but "${text}" ends`, { position: t ? t.at : text.length });
  };
  const expect = (type, what) => {
    if (peek() !== type)
      fail(what);
    return toks[pos++];
  };
  const term = (bound) => {
    const t = toks[pos];
    if (!t || t.type !== "name")
      fail("a term was expected");
    pos++;
    if (/^[A-Z]/.test(t.text))
      refuse("syntax", `"${t.text}" starts with a capital letter, so it is a predicate, but a term was expected at position ${t.at + 1}`);
    if (peek() === "(") {
      pos++;
      const args = [term(bound)];
      while (peek() === ",") {
        pos++;
        args.push(term(bound));
      }
      expect(")", 'a ")" was expected');
      return new Term2("fn", t.text, args);
    }
    return bound.has(t.text) || isVariableName2(t.text) ? V(t.text) : C(t.text);
  };
  const level = (ops, next, right) => {
    const go = (bound) => {
      let left = next(bound);
      while (ops.includes(peek())) {
        const kind = toks[pos++].type;
        if (right)
          return new FOFormula2(kind, left, go(bound));
        left = new FOFormula2(kind, left, next(bound));
      }
      return left;
    };
    return go;
  };
  const unary = (bound) => {
    const t = toks[pos];
    if (!t)
      fail("a formula was expected");
    if (t.type === "not") {
      pos++;
      return new FOFormula2("not", unary(bound));
    }
    if (t.type === "all" || t.type === "ex") {
      pos++;
      const v = expect("name", "a variable was expected after the quantifier");
      if (/^[A-Z]/.test(v.text))
        refuse("syntax", `"${v.text}" cannot be a variable: it starts with a capital letter`);
      if (peek() === ".")
        pos++;
      return new FOFormula2(t.type, v.text, unary(new Set([...bound, v.text])));
    }
    if (t.type === "top" || t.type === "bot") {
      pos++;
      return t.type === "top" ? FTRUE2 : FFALSE2;
    }
    if (t.type === "(") {
      const save = pos;
      pos++;
      try {
        const inner = iffLevel(bound);
        if (peek() !== ")")
          fail('a ")" was expected');
        pos++;
        return inner;
      } catch (e) {
        if (!(e instanceof LogicError2))
          throw e;
        pos = save;
        throw e;
      }
    }
    if (t.type === "name") {
      if (/^[A-Z]/.test(t.text)) {
        pos++;
        const args = [];
        if (peek() === "(") {
          pos++;
          args.push(term(bound));
          while (peek() === ",") {
            pos++;
            args.push(term(bound));
          }
          expect(")", 'a ")" was expected');
        }
        return new FOFormula2("pred", t.text, args);
      }
      const left = term(bound);
      const op = peek();
      if (op !== "eq" && op !== "neq")
        fail(`"${left}" is a term; a formula needs a predicate (capital letter) or = here`);
      pos++;
      const right = term(bound);
      const e = new FOFormula2("eq", left, right);
      return op === "eq" ? e : new FOFormula2("not", e);
    }
    return fail("a formula was expected");
  };
  const andLevel = level(["and"], unary);
  const xorLevel = level(["xor"], andLevel);
  const orLevel = level(["or"], xorLevel);
  const impLevel = level(["imp"], orLevel, true);
  const iffLevel = level(["iff"], impLevel);
  const result = iffLevel(new Set);
  if (pos < toks.length)
    fail("a connective was expected");
  return result;
}
function parseTerm2(text) {
  const f = parseFO2(`${text} = ${text}`);
  return f.left;
}
function fo2(x) {
  if (x instanceof FOFormula2)
    return x;
  if (typeof x === "string")
    return parseFO2(x);
  throw new TypeError(`cannot read ${x} as a first-order formula`);
}
var fos = (x) => x === undefined || x === null ? [] : Array.isArray(x) ? x.map(fo2) : typeof x === "string" ? x.trim() ? splitTop(x).map(parseFO2) : [] : [fo2(x)];
function splitTop(s) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[")
      depth++;
    if (ch === ")" || ch === "]")
      depth--;
    if ((ch === "," || ch === ";") && depth === 0) {
      out.push(cur);
      cur = "";
    } else
      cur += ch;
  }
  out.push(cur);
  return out.filter((x) => x.trim());
}
function foNnf2(input) {
  const go = (f, neg) => {
    switch (f.kind) {
      case "pred":
      case "eq":
        return neg ? new FOFormula2("not", f) : f;
      case "top":
        return neg ? FFALSE2 : FTRUE2;
      case "bot":
        return neg ? FTRUE2 : FFALSE2;
      case "not":
        return go(f.arg, !neg);
      case "and":
        return new FOFormula2(neg ? "or" : "and", go(f.left, neg), go(f.right, neg));
      case "or":
        return new FOFormula2(neg ? "and" : "or", go(f.left, neg), go(f.right, neg));
      case "imp":
        return neg ? new FOFormula2("and", go(f.left, false), go(f.right, true)) : new FOFormula2("or", go(f.left, true), go(f.right, false));
      case "iff": {
        const [a, b] = [f.left, f.right];
        return neg ? new FOFormula2("or", new FOFormula2("and", go(a, false), go(b, true)), new FOFormula2("and", go(a, true), go(b, false))) : new FOFormula2("and", new FOFormula2("or", go(a, true), go(b, false)), new FOFormula2("or", go(a, false), go(b, true)));
      }
      case "xor":
        return go(new FOFormula2("iff", f.left, f.right), !neg);
      default:
        return new FOFormula2(neg ? f.kind === "all" ? "ex" : "all" : f.kind, f.variable, go(f.body, neg));
    }
  };
  return go(fo2(input), false);
}
function prenex2(input) {
  const f0 = foNnf2(input);
  const claimed = new Set(f0.freeVariables());
  const used = new Set([...allVariables(f0), ...claimed]);
  const rename = (f) => {
    if (f.isQuantifier) {
      let v = f.variable;
      if (claimed.has(v))
        v = freshVariable(f.variable, used);
      claimed.add(v);
      used.add(v);
      return new FOFormula2(f.kind, v, rename(f.body.substitute(f.variable, V(v))));
    }
    if (f.kind === "not")
      return new FOFormula2("not", rename(f.arg));
    if (BIN.has(f.kind))
      return new FOFormula2(f.kind, rename(f.left), rename(f.right));
    return f;
  };
  const apart = rename(f0);
  const pull = (f) => {
    if (f.isQuantifier) {
      const inner = pull(f.body);
      return { prefix: [{ kind: f.kind, variable: f.variable }, ...inner.prefix], matrix: inner.matrix };
    }
    if (f.kind === "and" || f.kind === "or") {
      const l = pull(f.left);
      const r = pull(f.right);
      return { prefix: [...l.prefix, ...r.prefix], matrix: new FOFormula2(f.kind, l.matrix, r.matrix) };
    }
    return { prefix: [], matrix: f };
  };
  const { prefix, matrix } = pull(apart);
  return prefix.reduceRight((body, q) => new FOFormula2(q.kind, q.variable, body), matrix);
}
function skolemize2(input) {
  const p = prenex2(input);
  const sig = p.signature();
  const used = new Set([...sig.constants, ...sig.functions.keys()]);
  const universals = [];
  let f = p;
  let n = 0;
  const fresh = (base) => {
    let name;
    do
      name = `${base}${++n}`;
    while (used.has(name));
    used.add(name);
    return name;
  };
  const prefix = [];
  while (f.isQuantifier) {
    if (f.kind === "all") {
      universals.push(f.variable);
      prefix.push(f.variable);
      f = f.body;
    } else {
      const t = universals.length ? new Term2("fn", fresh("sk"), universals.map(V)) : C(fresh("c"));
      f = f.body.substitute(f.variable, t);
    }
  }
  return prefix.reduceRight((body, v) => new FOFormula2("all", v, body), f);
}
var tupleKey = (xs) => xs.map(String).join(",");

class Structure2 {
  constructor({ domain, constants = {}, functions = {}, predicates = {} }) {
    this._spec = { functions, predicates };
    const D = typeof domain === "number" ? Array.from({ length: domain }, (_, i) => i) : [...domain];
    if (!D.length)
      refuse("bad-structure", "a domain is not empty");
    this.domain = D;
    this.index = new Map(D.map((d, i) => [String(d), i]));
    if (this.index.size !== D.length)
      refuse("bad-structure", "the domain lists an element twice");
    const inD = (x, what) => {
      if (!this.index.has(String(x)))
        refuse("bad-structure", `${what} is ${x}, which is not in the domain`);
      return D[this.index.get(String(x))];
    };
    this.constants = Object.fromEntries(Object.entries(constants).map(([k, v]) => [k, inD(v, `constant ${k}`)]));
    this.functions = Object.fromEntries(Object.entries(functions).map(([k, v]) => {
      if (typeof v === "function")
        return [k, (...xs) => inD(v(...xs), `${k}(${xs.join(", ")})`)];
      const table = new Map(Object.entries(v).map(([a, b]) => [a.replace(/\s/g, ""), b]));
      return [k, (...xs) => table.has(tupleKey(xs)) ? inD(table.get(tupleKey(xs)), `${k}(${xs})`) : refuse("bad-structure", `${k}(${xs.join(", ")}) is not given`)];
    }));
    this.predicates = Object.fromEntries(Object.entries(predicates).map(([k, v]) => {
      if (typeof v === "function")
        return [k, (...xs) => Boolean(v(...xs))];
      if (typeof v === "boolean")
        return [k, () => v];
      const set = new Set(v.map((t) => Array.isArray(t) ? tupleKey(t) : String(t)));
      return [k, (...xs) => set.has(tupleKey(xs))];
    }));
    this.size = D.length;
  }
  term(t, env = {}) {
    if (t.kind === "var") {
      if (!(t.name in env))
        refuse("free-variable", `${t.name} is free and has no value`);
      return env[t.name];
    }
    if (t.kind === "const") {
      if (t.name in this.constants)
        return this.constants[t.name];
      if (this.index.has(t.name))
        return this.domain[this.index.get(t.name)];
      return refuse("bad-structure", `the structure does not interpret the constant ${t.name}`);
    }
    const fn = this.functions[t.name] ?? refuse("bad-structure", `the structure does not interpret the function ${t.name}`);
    return fn(...t.args.map((a) => this.term(a, env)));
  }
  holds(f, env = {}) {
    return evaluate2(f, this, { assignment: env }).value;
  }
  describe() {
    const D = this.domain;
    const tuples = (k) => k === 0 ? [[]] : tuples(k - 1).flatMap((t) => D.map((d) => [...t, d]));
    const arity = (v, given) => typeof v === "function" ? v.length : Array.isArray(given) ? Array.isArray(given[0]) ? given[0].length : 1 : 0;
    const functions = {};
    for (const [k, v] of Object.entries(this._spec.functions)) {
      if (typeof v !== "function")
        functions[k] = { ...v };
      else
        functions[k] = Object.fromEntries(tuples(v.length).map((t) => [t.join(","), this.functions[k](...t)]));
    }
    const predicates = {};
    for (const [k, v] of Object.entries(this._spec.predicates)) {
      if (typeof v === "boolean")
        predicates[k] = v;
      else if (Array.isArray(v))
        predicates[k] = v.map((t) => Array.isArray(t) ? [...t] : t);
      else {
        const n = arity(v);
        predicates[k] = n === 0 ? this.predicates[k]() : tuples(n).filter((t) => this.predicates[k](...t)).map((t) => n === 1 ? t[0] : t);
      }
    }
    return { domain: [...D], constants: { ...this.constants }, functions, predicates };
  }
  get extensions() {
    return this.describe();
  }
}
var structure2 = (spec) => spec instanceof Structure2 ? spec : new Structure2(spec);
function evaluate2(input, struct, { assignment = {}, explain = false } = {}) {
  const f = fo2(input);
  const M = structure2(struct);
  const free = f.freeVariables().filter((v) => !(v in assignment));
  if (free.length)
    refuse("free-variable", `${free.join(", ")} ${free.length > 1 ? "are" : "is"} free; give values with { assignment }`);
  const show = (g, env) => {
    const names = Object.keys(env);
    return names.length ? `${g} with ${names.map((n) => `${n} = ${env[n]}`).join(", ")}` : String(g);
  };
  const go = (g, env, depth) => {
    const note = (value, why, kids = []) => ({ formula: g, env: { ...env }, value, why, kids });
    switch (g.kind) {
      case "top":
        return note(true, "⊤ is true");
      case "bot":
        return note(false, "⊥ is false");
      case "pred": {
        const p = M.predicates[g.name];
        if (!p)
          refuse("bad-structure", `the structure does not interpret the predicate ${g.name}`);
        const xs = g.args.map((t) => M.term(t, env));
        const v = p(...xs);
        return note(v, `${g.name}${xs.length ? `(${xs.join(", ")})` : ""} is ${v ? "in" : "not in"} the extension of ${g.name}`);
      }
      case "eq": {
        const [a, b] = [M.term(g.left, env), M.term(g.right, env)];
        const v = String(a) === String(b);
        return note(v, `${g.left} is ${a} and ${g.right} is ${b}`);
      }
      case "not": {
        const k = go(g.arg, env, depth + 1);
        return note(!k.value, `its part is ${k.value}`, [k]);
      }
      case "and":
      case "or":
      case "imp":
      case "iff":
      case "xor": {
        const l = go(g.left, env, depth + 1);
        const short = g.kind === "and" && !l.value || g.kind === "or" && l.value || g.kind === "imp" && !l.value;
        if (short)
          return note(g.kind !== "and", `the left part is ${l.value}`, [l]);
        const r = go(g.right, env, depth + 1);
        const v = g.kind === "and" ? r.value : g.kind === "or" ? r.value : g.kind === "imp" ? r.value : g.kind === "iff" ? l.value === r.value : l.value !== r.value;
        return note(v, `the parts are ${l.value} and ${r.value}`, [l, r]);
      }
      default: {
        const kids = [];
        for (const d of M.domain) {
          const k = go(g.body, { ...env, [g.variable]: d }, depth + 1);
          if (explain)
            kids.push(k);
          if (g.kind === "all" && !k.value)
            return { ...note(false, `fails for ${g.variable} = ${d}`, explain ? kids : [k]), counterexample: d };
          if (g.kind === "ex" && k.value)
            return { ...note(true, `holds for ${g.variable} = ${d}`, explain ? kids : [k]), witness: d };
        }
        return note(g.kind === "all", g.kind === "all" ? `holds for every ${g.variable} in the domain` : `fails for every ${g.variable} in the domain`, kids);
      }
    }
  };
  const tree = go(f, assignment, 0);
  const steps = [];
  if (explain) {
    const walk = (n, depth) => {
      steps.push(`${"  ".repeat(depth)}${show(n.formula, n.env)}: ${n.value ? "true" : "false"} (${n.why})`);
      n.kids.forEach((k) => walk(k, depth + 1));
    };
    walk(tree, 0);
  }
  return { value: tree.value, reason: tree.why, witness: tree.witness, counterexample: tree.counterexample, steps: explain ? steps : undefined };
}
function ground(sentences, n, sig) {
  const D = Array.from({ length: n }, (_, i) => i);
  const ids = new Map;
  const A = (name) => {
    if (!ids.has(name))
      ids.set(name, `g${ids.size}`);
    return new Formula2("atom", ids.get(name));
  };
  const conj = (xs) => xs.length ? xs.reduce((a, b) => new Formula2("and", a, b)) : TRUE2;
  const disj = (xs) => xs.length ? xs.reduce((a, b) => new Formula2("or", a, b)) : FALSE2;
  const constraints = [];
  const exactlyOne = (names) => {
    constraints.push(disj(names.map(A)));
    for (let i = 0;i < names.length; i++)
      for (let j = i + 1;j < names.length; j++)
        constraints.push(new Formula2("not", new Formula2("and", A(names[i]), A(names[j]))));
  };
  const tuples = (k) => k === 0 ? [[]] : tuples(k - 1).flatMap((t) => D.map((d) => [...t, d]));
  for (const c of sig.constants)
    exactlyOne(D.map((d) => `${c}=${d}`));
  for (const [fn, k] of sig.functions)
    for (const t of tuples(k))
      exactlyOne(D.map((d) => `${fn}(${t})=${d}`));
  const termCases = (t, env) => {
    if (t.kind === "var")
      return [{ cond: TRUE2, value: env[t.name] }];
    if (t.kind === "const")
      return D.map((d) => ({ cond: A(`${t.name}=${d}`), value: d }));
    const argCases = t.args.map((a) => termCases(a, env));
    const combos = argCases.reduce((acc, cs) => acc.flatMap((x) => cs.map((c) => [...x, c])), [[]]);
    return combos.flatMap((combo) => D.map((d) => ({ cond: conj([...combo.map((c) => c.cond).filter((c) => c.kind !== "top"), A(`${t.name}(${combo.map((c) => c.value)})=${d}`)]), value: d })));
  };
  const go = (f, env) => {
    switch (f.kind) {
      case "top":
        return TRUE2;
      case "bot":
        return FALSE2;
      case "pred": {
        const argCases = f.args.map((a) => termCases(a, env));
        const combos = argCases.reduce((acc, cs) => acc.flatMap((x) => cs.map((c) => [...x, c])), [[]]);
        return disj(combos.map((combo) => conj([...combo.map((c) => c.cond).filter((c) => c.kind !== "top"), A(f.args.length ? `${f.name}(${combo.map((c) => c.value)})` : f.name)])));
      }
      case "eq": {
        const L = termCases(f.left, env);
        const R = termCases(f.right, env);
        const out = [];
        for (const l of L)
          for (const r of R)
            if (l.value === r.value)
              out.push(conj([l.cond, r.cond].filter((c) => c.kind !== "top")));
        return disj(out);
      }
      case "not":
        return new Formula2("not", go(f.arg, env));
      case "all":
        return conj(D.map((d) => go(f.body, { ...env, [f.variable]: d })));
      case "ex":
        return disj(D.map((d) => go(f.body, { ...env, [f.variable]: d })));
      default:
        return new Formula2(f.kind, go(f.left, env), go(f.right, env));
    }
  };
  const out = [...constraints, ...sentences.map((s) => go(s, {}))].map(foldConstants2);
  out.ids = ids;
  return out;
}
function decode(model, n, sig, ids) {
  const val = (name) => ids.has(name) && model[ids.get(name)] === true;
  const D = Array.from({ length: n }, (_, i) => i);
  const tuples = (k) => k === 0 ? [[]] : tuples(k - 1).flatMap((t) => D.map((d) => [...t, d]));
  const constants = {};
  for (const c of sig.constants)
    constants[c] = D.find((d) => val(`${c}=${d}`)) ?? 0;
  const functions = {};
  for (const [fn, k] of sig.functions) {
    const table = {};
    for (const t of tuples(k))
      table[t.join(",")] = D.find((d) => val(`${fn}(${t})=${d}`)) ?? 0;
    functions[fn] = table;
  }
  const predicates = {};
  for (const [p, k] of sig.predicates) {
    if (k === 0)
      predicates[p] = val(p);
    else
      predicates[p] = tuples(k).filter((t) => val(`${p}(${t})`)).map((t) => k === 1 ? t[0] : t);
  }
  return new Structure2({ domain: n, constants, functions, predicates });
}
var joinSig = (fs) => {
  const predicates = new Map;
  const functions = new Map;
  const constants = new Set;
  for (const f of fs) {
    const s = f.signature();
    for (const [k, v] of s.predicates) {
      if (predicates.has(k) && predicates.get(k) !== v)
        refuse("arity", `${k} is used with ${predicates.get(k)} and with ${v} arguments`);
      predicates.set(k, v);
    }
    for (const [k, v] of s.functions)
      functions.set(k, v);
    s.constants.forEach((c) => constants.add(c));
  }
  return { predicates, functions, constants: [...constants].sort() };
};
function findModel2(input, { minSize = 1, maxSize = 4, budget = 200000 } = {}) {
  const fs = fos(input);
  for (const f of fs)
    if (!f.isSentence)
      refuse("free-variable", `${f} has free variables ${f.freeVariables().join(", ")}: give sentences`);
  const sig = joinSig(fs);
  for (let n = minSize;n <= maxSize; n++) {
    const g = ground(fs, n, sig);
    const r = satisfiable2([...g], { budget });
    if (r.status === "unresolved")
      return { status: "unresolved", size: n, reason: `the search stopped at its budget for domain size ${n}` };
    if (r.status === "satisfiable") {
      const model = decode(r.model, n, sig, g.ids);
      for (const f of fs)
        if (!evaluate2(f, model).value)
          throw new Error(`internal: the model found does not satisfy ${f}`);
      return { status: "found", model, size: n };
    }
  }
  return { status: "none", upTo: maxSize };
}
function countermodel2(premises, conclusion, options = {}) {
  const ps = fos(premises);
  const c = fo2(conclusion);
  const r = findModel2([...ps, new FOFormula2("not", c)], options);
  if (r.status === "found")
    return { status: "invalid", countermodel: r.model, size: r.size };
  if (r.status === "none")
    return { status: "unresolved", reason: `no countermodel with at most ${r.upTo} elements`, upTo: r.upTo };
  return r;
}
// ../shelf/logic/src/fol-proof.js
var q = (f) => `"${f}"`;
function abstraction() {
  const back = new Map;
  const abs = (f) => {
    if (f.kind === "not")
      return new Formula2("not", abs(f.arg));
    if (["and", "or", "imp", "iff", "xor"].includes(f.kind))
      return new Formula2(f.kind, abs(f.left), abs(f.right));
    if (f.kind === "top" || f.kind === "bot")
      return new Formula2(f.kind);
    const name = `⟦${f.key}⟧`;
    back.set(name, String(f));
    return new Formula2("atom", name);
  };
  const pretty = (text) => {
    let out = text;
    for (const [k, v] of back)
      out = out.split(k).join(back.size && /[∧∨→↔⊕¬]/.test(v) ? `(${v})` : v);
    return out;
  };
  return { abs, pretty };
}
var lifted = (r) => ({
  ...r,
  check(target, lineCites, subCites) {
    const { abs, pretty } = abstraction();
    const m = applyRule(r, abs(target), lineCites.map((c) => ({ ...c, formula: abs(c.formula) })), subCites.map((s) => ({ ...s, assume: abs(s.assume), reach: abs(s.reach) })));
    if (m === null)
      return null;
    return pretty(m);
  }
});
var termNames = (t, out) => {
  if (t.kind !== "var")
    out.add(t.name);
  t.args.forEach((a) => termNames(a, out));
  return out;
};
function namesIn(f, out = new Set) {
  if (f.kind === "pred")
    f.args.forEach((t) => termNames(t, out));
  else if (f.kind === "eq")
    [f.left, f.right].forEach((t) => termNames(t, out));
  else
    f.parts.forEach((p) => namesIn(p, out));
  return out;
}
function instanceTerm(body, x, inst) {
  let found = null;
  let ok = true;
  const tm = (s, t, bound) => {
    if (s.kind === "var" && s.name === x && !bound.has(x)) {
      for (const v of varsOf(t))
        if (bound.has(v))
          ok = false;
      if (found && found.key !== t.key)
        ok = false;
      found = found ?? t;
      return;
    }
    if (s.kind !== t.kind || s.name !== t.name || s.args.length !== t.args.length) {
      ok = false;
      return;
    }
    s.args.forEach((a, i) => tm(a, t.args[i], bound));
  };
  const go = (a, b, bound) => {
    if (!ok)
      return;
    if (a.kind !== b.kind)
      return ok = false;
    switch (a.kind) {
      case "pred":
        if (a.name !== b.name || a.args.length !== b.args.length)
          return ok = false;
        return a.args.forEach((s, i) => tm(s, b.args[i], bound));
      case "eq":
        tm(a.left, b.left, bound);
        return tm(a.right, b.right, bound);
      case "top":
      case "bot":
        return;
      case "not":
        return go(a.arg, b.arg, bound);
      case "all":
      case "ex":
        if (a.variable !== b.variable)
          return ok = false;
        return go(a.body, b.body, new Set([...bound, a.variable]));
      default:
        go(a.left, b.left, bound);
        return go(a.right, b.right, bound);
    }
  };
  go(body, inst, new Set);
  return ok ? { term: found } : null;
}
var varsOf = (t, out = new Set) => {
  if (t.kind === "var")
    out.add(t.name);
  t.args.forEach((a) => varsOf(a, out));
  return out;
};
function sameUpTo(a, b, s, t) {
  const sv = varsOf(s);
  const tv = varsOf(t);
  const tm = (x, y, bound) => {
    if (x.key === y.key && x.kind === y.kind)
      return true;
    if (x.key === s.key && y.key === t.key || x.key === t.key && y.key === s.key) {
      for (const v of [...sv, ...tv])
        if (bound.has(v))
          return false;
      return true;
    }
    if (x.kind !== y.kind || x.name !== y.name || x.args.length !== y.args.length)
      return false;
    return x.args.every((z, i) => tm(z, y.args[i], bound));
  };
  const go = (f, g, bound) => {
    if (f.kind !== g.kind)
      return false;
    switch (f.kind) {
      case "pred":
        return f.name === g.name && f.args.length === g.args.length && f.args.every((z, i) => tm(z, g.args[i], bound));
      case "eq":
        return tm(f.left, g.left, bound) && tm(f.right, g.right, bound);
      case "top":
      case "bot":
        return true;
      case "not":
        return go(f.arg, g.arg, bound);
      case "all":
      case "ex":
        return f.variable === g.variable && go(f.body, g.body, new Set([...bound, f.variable]));
      default:
        return go(f.left, g.left, bound) && go(f.right, g.right, bound);
    }
  };
  return go(a, b, new Set);
}
var qrule = (name, aliases, about, check) => ({ name, aliases, about, forms: [], check });
var needs = (name, lines, subs, lc, sc) => lc.length !== lines || sc.length !== subs ? `${name} cites ${lines ? `${lines === 1 ? "one line" : `${lines} lines`}` : ""}${lines && subs ? " and " : ""}${subs ? "one subproof" : ""}${!lines && !subs ? "nothing" : ""}; here it is given ${lc.length} line${lc.length === 1 ? "" : "s"}${sc.length ? ` and ${sc.length} subproof${sc.length === 1 ? "" : "s"}` : ""}` : null;
var QUANT = [
  qrule("∀E", ["UI", "universal instantiation", "forall E", "AE", "∀ elim"], "from ∀x A(x), any instance A(t)", (target, lc, sc) => {
    const n = needs("∀E", 1, 0, lc, sc);
    if (n)
      return n;
    const src = lc[0].formula;
    if (src.kind !== "all")
      return `∀E needs a line that starts with ∀; line ${lc[0].n} reads ${q(src)}`;
    if (!instanceTerm(src.body, src.variable, target))
      return `${q(target)} is not an instance of ${q(src)}: replace every free ${src.variable} in ${q(src.body)} by one and the same term`;
    return null;
  }),
  qrule("∃I", ["EG", "existential generalization", "existential generalisation", "exists I", "∃ intro"], "from A(t), ∃x A(x)", (target, lc, sc) => {
    const n = needs("∃I", 1, 0, lc, sc);
    if (n)
      return n;
    if (target.kind !== "ex")
      return `∃I gives a formula that starts with ∃; ${q(target)} does not`;
    if (!instanceTerm(target.body, target.variable, lc[0].formula))
      return `line ${lc[0].n} (${q(lc[0].formula)}) is not an instance of ${q(target.body)} for ${target.variable}`;
    return null;
  }),
  qrule("∀I", ["UG", "universal generalization", "universal generalisation", "forall I", "∀ intro"], "from A(c) for a c assumed nothing about, ∀x A(x)", (target, lc, sc, ctx) => {
    const n = needs("∀I", 1, 0, lc, sc);
    if (n)
      return n;
    if (target.kind !== "all")
      return `∀I gives a formula that starts with ∀; ${q(target)} does not`;
    const src = lc[0].formula;
    const m = instanceTerm(target.body, target.variable, src);
    if (!m)
      return `line ${lc[0].n} (${q(src)}) is not an instance of ${q(target.body)} for ${target.variable}`;
    if (m.term === null)
      return null;
    const c = m.term;
    if (c.kind !== "const")
      return `∀I generalises on a name; line ${lc[0].n} has ${c} in place of ${target.variable}, which is not a constant`;
    if (namesIn(target).has(c.name))
      return `${c} still occurs in ${q(target)}: ∀I must replace every ${c}`;
    const where = [...ctx.premises.map((p) => ["premise", p]), ...ctx.open.map((a) => ["open assumption", a])].find(([, f]) => namesIn(f).has(c.name));
    if (where)
      return `${c} occurs in the ${where[0]} ${q(where[1])}, so what holds of ${c} need not hold of everything`;
    return null;
  }),
  qrule("∃E", ["EI", "existential instantiation", "exists E", "∃ elim"], "from ∃x A(x) and a subproof from A(c) to B with c new, B", (target, lc, sc, ctx) => {
    const n = needs("∃E", 1, 1, lc, sc);
    if (n)
      return n;
    const ex = lc[0].formula;
    const s = sc[0];
    if (ex.kind !== "ex")
      return `∃E needs a line that starts with ∃; line ${lc[0].n} reads ${q(ex)}`;
    if (s.reach.key !== target.key)
      return `the subproof ${s.first}-${s.last} ends with ${q(s.reach)}, not ${q(target)}`;
    const m = instanceTerm(ex.body, ex.variable, s.assume);
    if (!m)
      return `the subproof ${s.first}-${s.last} must assume an instance of ${q(ex.body)}; it assumes ${q(s.assume)}`;
    if (m.term === null)
      return null;
    const c = m.term;
    if (c.kind !== "const")
      return `the subproof must assume ${q(ex.body)} with a new name for ${ex.variable}; it uses ${c}`;
    if (namesIn(ex).has(c.name))
      return `${c} already occurs in ${q(ex)}; the name for the witness must be new`;
    if (namesIn(target).has(c.name))
      return `${c} occurs in ${q(target)}, so the conclusion would say something about the witness`;
    const where = [...ctx.premises.map((p) => ["premise", p]), ...ctx.open.map((a) => ["open assumption", a])].find(([, f]) => namesIn(f).has(c.name));
    if (where)
      return `${c} occurs in the ${where[0]} ${q(where[1])}; the name for the witness must be new`;
    return null;
  }),
  qrule("=I", ["identity introduction", "reflexivity", "refl", "= intro"], "t = t may be written anywhere", (target, lc, sc) => {
    const n = needs("=I", 0, 0, lc, sc);
    if (n)
      return n;
    if (target.kind !== "eq" || target.left.key !== target.right.key)
      return `=I gives t = t, the same term on both sides; ${q(target)} is not of that form`;
    return null;
  }),
  qrule("=E", ["identity elimination", "LL", "leibniz", "substitution of identicals", "indiscernibility", "= elim"], "from a = b and a line, the line with some a's written b (or b's written a)", (target, lc, sc) => {
    const n = needs("=E", 2, 0, lc, sc);
    if (n)
      return n;
    for (const [e, other] of [[lc[0], lc[1]], [lc[1], lc[0]]]) {
      if (e.formula.kind !== "eq")
        continue;
      if (sameUpTo(other.formula, target, e.formula.left, e.formula.right))
        return null;
    }
    if (lc[0].formula.kind !== "eq" && lc[1].formula.kind !== "eq")
      return `=E needs an identity a = b among the lines it cites`;
    return `${q(target)} is not the other line with some free occurrences of one side of the identity written as the other (a replacement under a quantifier that binds one of its variables would capture it)`;
  })
];
var CQ = qrule("CQ", ["quantifier negation", "QN", "conversion of quantifiers"], "¬∀x A and ∃x ¬A, and ¬∃x A and ∀x ¬A, each from the other", (target, lc, sc) => {
  const n = needs("CQ", 1, 0, lc, sc);
  if (n)
    return n;
  const pairs = (a, b) => a.kind === "not" && a.arg.kind === "all" && b.kind === "ex" && b.variable === a.arg.variable && b.body.kind === "not" && b.body.arg.key === a.arg.body.key || a.kind === "not" && a.arg.kind === "ex" && b.kind === "all" && b.variable === a.arg.variable && b.body.kind === "not" && b.body.arg.key === a.arg.body.key;
  const src = lc[0].formula;
  return pairs(src, target) || pairs(target, src) ? null : `CQ turns ¬∀x A into ∃x ¬A, ¬∃x A into ∀x ¬A, or back; ${q(src)} and ${q(target)} are not such a pair`;
});
var make = (name, base, extra, logic) => {
  const set = ruleSet2(name, [...base.rules.map(lifted), ...QUANT, ...extra], { logic });
  return Object.freeze({ ...set, read: fo2, readList: fos });
};
var foRules2 = Object.freeze({
  intuitionistic: make("intuitionistic first-order natural deduction", rules2.intuitionistic, [], "intuitionistic"),
  classical: make("classical first-order natural deduction", rules2.classical, [], "classical"),
  derived: make("classical first-order natural deduction with derived rules", rules2.derived, [CQ], "classical")
});
var parseFOProof2 = (text, { rules = foRules2.derived } = {}) => parseProof2(text, { rules });
var checkFOProof2 = (input, { rules = foRules2.classical, premises, conclusion } = {}) => checkProof2(input, { rules, premises, conclusion });
// ../shelf/logic/src/fol-tableau.js
var N3 = (f) => new FOFormula2("not", f);
var AND = (a, b) => new FOFormula2("and", a, b);
function shape(f) {
  if (f.kind === "and")
    return { type: "alpha", parts: [f.left, f.right] };
  if (f.kind === "or")
    return { type: "beta", parts: [f.left, f.right] };
  if (f.kind === "imp")
    return { type: "beta", parts: [N3(f.left), f.right] };
  if (f.kind === "iff")
    return { type: "beta", parts: [AND(f.left, f.right), AND(N3(f.left), N3(f.right))] };
  if (f.kind === "xor")
    return { type: "beta", parts: [AND(f.left, N3(f.right)), AND(N3(f.left), f.right)] };
  if (f.kind === "ex")
    return { type: "delta", variable: f.variable, body: f.body };
  if (f.kind === "all")
    return { type: "gamma", variable: f.variable, body: f.body };
  if (f.kind === "not") {
    const g = f.arg;
    if (g.kind === "not")
      return { type: "alpha", parts: [g.arg] };
    if (g.kind === "or")
      return { type: "alpha", parts: [N3(g.left), N3(g.right)] };
    if (g.kind === "imp")
      return { type: "alpha", parts: [g.left, N3(g.right)] };
    if (g.kind === "and")
      return { type: "beta", parts: [N3(g.left), N3(g.right)] };
    if (g.kind === "iff")
      return { type: "beta", parts: [AND(g.left, N3(g.right)), AND(N3(g.left), g.right)] };
    if (g.kind === "xor")
      return { type: "beta", parts: [AND(g.left, g.right), AND(N3(g.left), N3(g.right))] };
    if (g.kind === "all")
      return { type: "delta", variable: g.variable, body: N3(g.body) };
    if (g.kind === "ex")
      return { type: "gamma", variable: g.variable, body: N3(g.body) };
    if (g.kind === "top")
      return { type: "closed" };
    if (g.kind === "bot")
      return { type: "alpha", parts: [] };
  }
  if (f.kind === "bot")
    return { type: "closed" };
  return { type: "literal" };
}
var closedTerms = (f, out) => {
  const term = (t) => {
    if (t.kind === "var")
      return false;
    const ground = t.args.map(term).every(Boolean);
    if (ground)
      out.set(t.key, t);
    return ground;
  };
  const go = (g) => {
    if (g.kind === "pred")
      g.args.forEach(term);
    else if (g.kind === "eq")
      [g.left, g.right].forEach(term);
    else
      g.parts.forEach(go);
  };
  go(f);
  return out;
};
function foTableau2(premises, conclusion, { budget = 20000 } = {}) {
  const start = [...fos(premises)];
  if (conclusion !== undefined && conclusion !== null)
    start.push(N3(fo2(conclusion)));
  for (const f of start)
    if (!f.isSentence)
      refuse("free-variable", `${f} has free variables: give sentences`);
  const names = new Set;
  start.forEach((f) => {
    const s = f.signature();
    s.constants.forEach((c) => names.add(c));
    s.functions.forEach((_, k) => names.add(k));
  });
  let steps = 0;
  let fresh = 0;
  const newName = () => {
    let n;
    do
      n = `c${++fresh}`;
    while (names.has(n));
    names.add(n);
    return n;
  };
  const out = { budgetHit: false };
  const fresh0 = () => ({ branch: [], keys: new Map, alpha: [], delta: [], beta: [], gammas: [], used: new Map, terms: new Map, closed: null });
  const copy = (st) => ({ branch: [...st.branch], keys: new Map(st.keys), alpha: [...st.alpha], delta: [...st.delta], beta: [...st.beta], gammas: [...st.gammas], used: new Map([...st.used].map(([k, v]) => [k, new Set(v)])), terms: new Map(st.terms), closed: st.closed });
  const put = (st, f, lines, why) => {
    if (st.keys.has(f.key))
      return;
    st.branch.push(f);
    st.keys.set(f.key, f);
    if (lines)
      lines.push({ formula: String(f), why });
    closedTerms(f, st.terms);
    const sh = shape(f);
    if (sh.type === "closed")
      st.closed ??= [String(f)];
    else if (f.kind === "not" && st.keys.has(f.arg.key))
      st.closed ??= [String(f.arg), String(f)];
    else if (st.keys.has(N3(f).key))
      st.closed ??= [String(f), String(N3(f))];
    else if (f.kind === "not" && f.arg.kind === "eq" && f.arg.left.key === f.arg.right.key)
      st.closed ??= [String(f)];
    if (sh.type === "alpha")
      st.alpha.push(f);
    else if (sh.type === "delta")
      st.delta.push(f);
    else if (sh.type === "beta")
      st.beta.push(f);
    else if (sh.type === "gamma")
      st.gammas.push(f);
  };
  const grow = (st, lines) => {
    const node = { lines, closed: null, open: false, branches: null };
    for (;; ) {
      if (++steps > budget) {
        out.budgetHit = true;
        node.unfinished = true;
        return node;
      }
      if (st.closed) {
        node.closed = st.closed;
        return node;
      }
      if (st.alpha.length) {
        const a = st.alpha.shift();
        for (const p of shape(a).parts)
          put(st, p, lines, `from ${a}`);
        continue;
      }
      if (st.delta.length) {
        const d = st.delta.shift();
        const sh = shape(d);
        const c = new Term2("const", newName());
        put(st, sh.body.substitute(sh.variable, c), lines, `from ${d}, with a new name ${c}`);
        continue;
      }
      if (st.beta.length) {
        const b = st.beta.shift();
        node.branches = shape(b).parts.map((p) => {
          const next = copy(st);
          const kid = [];
          put(next, p, kid, `from ${b}`);
          return grow(next, kid);
        });
        node.closed = node.branches.every((k) => k.closed) ? "below" : null;
        node.open = node.branches.some((k) => k.open);
        return node;
      }
      if (!st.terms.size && st.gammas.length) {
        const c = new Term2("const", newName());
        st.terms.set(c.key, c);
      }
      let usedOne = false;
      for (const t of st.terms.values()) {
        for (const g of st.gammas) {
          const had = st.used.get(g.key) ?? new Set;
          if (had.has(t.key))
            continue;
          had.add(t.key);
          st.used.set(g.key, had);
          const sh = shape(g);
          put(st, sh.body.substitute(sh.variable, t), lines, `from ${g}, with ${t}`);
          usedOne = true;
          break;
        }
        if (usedOne)
          break;
      }
      if (usedOne)
        continue;
      node.open = true;
      node.branch = st.branch;
      node.terms = st.terms.size ? st.terms : new Map([["c0", new Term2("const", "c0")]]);
      return node;
    }
  };
  const root = fresh0();
  const rootLines = [];
  start.forEach((f, i) => put(root, f, rootLines, i < start.length - (conclusion == null ? 0 : 1) ? "premise" : "negated conclusion"));
  const tree = grow(root, rootLines);
  if (tree.closed)
    return { status: "valid", tree: strip(tree) };
  const openLeaf = findOpen(tree);
  if (openLeaf) {
    const model = modelFrom(openLeaf.branch, openLeaf.terms);
    if (model && start.every((f) => evaluate2(f, model).value))
      return { status: "invalid", countermodel: model, tree: strip(tree) };
  }
  return { status: "unresolved", reason: out.budgetHit ? `the tree was still growing after ${budget} steps` : "an open branch did not give a model that checks (identity or function symbols)", budget, tree: strip(tree) };
}
var findOpen = (n) => n.open && !n.branches ? n : n.branches ? n.branches.map(findOpen).find(Boolean) : null;
var strip = (n) => ({ lines: n.lines, closed: n.closed, open: n.open && !n.branches, unfinished: n.unfinished ?? false, branches: n.branches ? n.branches.map(strip) : null });
function modelFrom(branch, terms) {
  const list = [...terms.values()];
  if (!list.length)
    return null;
  const dom = list.map((t) => t.key);
  const constants = {};
  const functions = {};
  const preds = {};
  for (const t of list) {
    if (t.kind === "const")
      constants[t.name] = t.key;
    else {
      functions[t.name] ??= {};
    }
  }
  for (const t of list)
    if (t.kind === "fn")
      functions[t.name][t.args.map((a) => a.key).join(",")] = t.key;
  const sig = new Map;
  for (const f of branch) {
    const s = f.signature();
    for (const [k, v] of s.predicates)
      sig.set(k, v);
    for (const [k, v] of s.functions)
      if (!functions[k])
        functions[k] = {};
  }
  for (const [p, k] of sig)
    preds[p] = k === 0 ? false : [];
  for (const f of branch) {
    if (f.kind !== "pred")
      continue;
    if (f.args.length === 0)
      preds[f.name] = true;
    else
      preds[f.name].push(f.args.length === 1 ? f.args[0].key : f.args.map((a) => a.key));
  }
  const fnTable = {};
  for (const [name, table] of Object.entries(functions)) {
    fnTable[name] = (...xs) => table[xs.join(",")] ?? dom[0];
  }
  try {
    return new Structure2({ domain: dom, constants, functions: fnTable, predicates: preds });
  } catch {
    return null;
  }
}
function showTableau2(tree) {
  const out = [];
  const go = (n, depth) => {
    for (const l of n.lines)
      out.push(`${"  ".repeat(depth)}${l.formula}${l.why ? `    (${l.why})` : ""}`);
    if (n.branches)
      n.branches.forEach((b, i) => {
        out.push(`${"  ".repeat(depth)}${i === 0 ? "┌" : "└"} branch ${i + 1}`);
        go(b, depth + 1);
      });
    else if (n.closed)
      out.push(`${"  ".repeat(depth)}× closed: ${n.closed.join(" and ")}`);
    else if (n.open)
      out.push(`${"  ".repeat(depth)}○ open`);
    else if (n.unfinished)
      out.push(`${"  ".repeat(depth)}… unfinished`);
  };
  go(tree, 0);
  return out.join(`
`);
}
function foEntails2(premises, conclusion, { maxSize = 4, budget = 5000 } = {}) {
  const quick = foTableau2(premises, conclusion, { budget: Math.min(budget, 300) });
  if (quick.status !== "unresolved")
    return quick;
  const m = countermodel2(premises, conclusion, { maxSize });
  if (m.status === "invalid")
    return m;
  const t = budget > 300 ? foTableau2(premises, conclusion, { budget }) : quick;
  if (t.status !== "unresolved")
    return t;
  return { status: "unresolved", reason: `the truth tree was unfinished after ${budget} steps and there is no countermodel with at most ${maxSize} elements` };
}
// ../shelf/logic/src/circuits.js
var GATES = {
  and: { min: 2, f: (xs) => xs.every(Boolean) },
  or: { min: 2, f: (xs) => xs.some(Boolean) },
  xor: { min: 2, f: (xs) => xs.filter(Boolean).length % 2 === 1 },
  nand: { min: 2, f: (xs) => !xs.every(Boolean) },
  nor: { min: 2, f: (xs) => !xs.some(Boolean) },
  xnor: { min: 2, f: (xs) => xs.filter(Boolean).length % 2 === 0 },
  not: { min: 1, max: 1, f: (xs) => !xs[0] },
  buf: { min: 1, max: 1, f: (xs) => Boolean(xs[0]) }
};

class Circuit2 {
  constructor({ inputs, gates, outputs, name }) {
    this.name = name;
    this.inputs = [...inputs];
    this.gates = Object.fromEntries(Object.entries(gates).map(([k, g]) => [k, { kind: String(g[0]).toLowerCase(), from: g.slice(1).map(String) }]));
    this.outputs = [...outputs ?? Object.keys(gates).slice(-1)];
    const known = new Set(this.inputs);
    for (const [k, g] of Object.entries(this.gates)) {
      if (known.has(k) && this.inputs.includes(k))
        refuse("bad-circuit", `${k} is both an input and a gate`);
      const spec = GATES[g.kind] ?? refuse("bad-circuit", `gate ${k}: unknown kind ${g.kind}`);
      if (g.from.length < spec.min || spec.max && g.from.length > spec.max)
        refuse("bad-circuit", `gate ${k}: a ${g.kind} gate takes ${spec.max === 1 ? "one input" : `at least ${spec.min} inputs`}`);
    }
    for (const [k, g] of Object.entries(this.gates))
      for (const s of g.from)
        if (!(s in this.gates) && !this.inputs.includes(s))
          refuse("bad-circuit", `gate ${k} reads ${s}, which is neither an input nor a gate`);
    for (const o of this.outputs)
      if (!(o in this.gates) && !this.inputs.includes(o))
        refuse("bad-circuit", `output ${o} is not a gate`);
    const order = [];
    const state = new Map;
    const visit = (k, path) => {
      if (this.inputs.includes(k))
        return;
      if (state.get(k) === 2)
        return;
      if (state.get(k) === 1)
        refuse("bad-circuit", `the wiring loops: ${[...path, k].join(" → ")}`);
      state.set(k, 1);
      for (const s of this.gates[k].from)
        visit(s, [...path, k]);
      state.set(k, 2);
      order.push(k);
    };
    for (const k of Object.keys(this.gates))
      visit(k, []);
    this.order = order;
  }
  evaluate(values) {
    const v = new Map;
    this.inputs.forEach((name, i) => {
      const x = Array.isArray(values) ? values[i] : values[name];
      if (x === undefined)
        refuse("no-value", `no value for input ${name}`);
      v.set(name, Boolean(x));
    });
    for (const k of this.order)
      v.set(k, GATES[this.gates[k].kind].f(this.gates[k].from.map((s) => v.get(s))));
    return Object.fromEntries(this.outputs.map((o) => [o, v.get(o) ? 1 : 0]));
  }
  truthTable() {
    const n = this.inputs.length;
    if (n > 16)
      refuse("too-large", "a table over more than 16 inputs is too long to write out");
    const rows = [];
    for (let r = 0;r < 1 << n; r++) {
      const ins = this.inputs.map((_, j) => r >> n - 1 - j & 1);
      rows.push({ inputs: ins, outputs: this.evaluate(ins) });
    }
    return rows;
  }
  formula(output = this.outputs[0]) {
    const memo = new Map;
    const go = (k) => {
      if (this.inputs.includes(k))
        return atom2(k);
      if (memo.has(k))
        return memo.get(k);
      const g = this.gates[k];
      const xs = g.from.map(go);
      const fold = (kind) => xs.reduce((a, b) => new Formula2(kind, a, b));
      let f;
      switch (g.kind) {
        case "and":
          f = fold("and");
          break;
        case "or":
          f = fold("or");
          break;
        case "xor":
          f = fold("xor");
          break;
        case "nand":
          f = not2(fold("and"));
          break;
        case "nor":
          f = not2(fold("or"));
          break;
        case "xnor":
          f = not2(fold("xor"));
          break;
        case "not":
          f = not2(xs[0]);
          break;
        default:
          f = xs[0];
      }
      memo.set(k, f);
      return f;
    };
    return go(output);
  }
  get size() {
    return Object.keys(this.gates).length;
  }
  get depth() {
    const d = new Map(this.inputs.map((i) => [i, 0]));
    for (const k of this.order)
      d.set(k, 1 + Math.max(...this.gates[k].from.map((s) => d.get(s))));
    return Math.max(0, ...this.outputs.map((o) => d.get(o)));
  }
  get counts() {
    const out = {};
    for (const g of Object.values(this.gates))
      out[g.kind] = (out[g.kind] ?? 0) + 1;
    return out;
  }
}
var circuit2 = (spec) => spec instanceof Circuit2 ? spec : new Circuit2(spec);
function circuitsEquivalent2(a, b) {
  const A = a instanceof Circuit2 ? a : null;
  const forms = (x) => x instanceof Circuit2 ? x.outputs.map((o) => x.formula(o)) : (Array.isArray(x) ? x : [x]).map(formula2);
  const fa = forms(a);
  const fb = forms(b);
  if (fa.length !== fb.length)
    refuse("bad-argument", `one side has ${fa.length} outputs and the other ${fb.length}`);
  for (let i = 0;i < fa.length; i++) {
    const r = equivalent2(fa[i], fb[i]);
    if (r.status === "different") {
      const names = A ? A.inputs : [...new Set([...fa[i].atoms(), ...fb[i].atoms()])];
      const inputs = Object.fromEntries(names.map((n) => [n, r.witness[n] ? 1 : 0]));
      return { status: "different", output: A ? A.outputs[i] : i, inputs, values: r.values.map((v) => v ? 1 : 0) };
    }
    if (r.status !== "equivalent")
      return r;
  }
  return { status: "equivalent" };
}
function circuitFrom2(input, { gates = "standard", output = "out" } = {}) {
  const f = formula2(input);
  const inputs = f.atoms();
  const table = {};
  const byKey = new Map;
  let n = 0;
  const gate = (kind, ...from) => {
    const key = `${kind}(${from.join(",")})`;
    if (byKey.has(key))
      return byKey.get(key);
    const name = `g${++n}`;
    table[name] = [kind, ...from];
    byKey.set(key, name);
    return name;
  };
  const negOf = (kind, x) => {
    const g = table[x];
    return g && g[0] === kind && g.length === 3 && g[1] === g[2] ? g[1] : gate(kind, x, x);
  };
  const NAND = {
    not: (x) => negOf("nand", x),
    and: (x, y) => NAND.not(gate("nand", x, y)),
    or: (x, y) => gate("nand", NAND.not(x), NAND.not(y))
  };
  const NOR = {
    not: (x) => negOf("nor", x),
    or: (x, y) => NOR.not(gate("nor", x, y)),
    and: (x, y) => gate("nor", NOR.not(x), NOR.not(y))
  };
  const kit = gates === "nand" ? NAND : gates === "nor" ? NOR : gates === "standard" ? null : refuse("bad-argument", 'gates is "standard", "nand" or "nor"');
  const go = (g) => {
    switch (g.kind) {
      case "atom":
        return g.name;
      case "top":
      case "bot": {
        const x = inputs[0] ?? refuse("bad-argument", "a constant formula with no atoms has no inputs to build from");
        return go(g.kind === "top" ? or2(atom2(x), not2(atom2(x))) : and2(atom2(x), not2(atom2(x))));
      }
      case "not":
        return kit ? kit.not(go(g.arg)) : gate("not", go(g.arg));
      case "and":
      case "or":
        return kit ? kit[g.kind](go(g.left), go(g.right)) : gate(g.kind, go(g.left), go(g.right));
      case "imp":
        return go(or2(not2(g.left), g.right));
      case "iff":
        return go(or2(and2(g.left, g.right), and2(not2(g.left), not2(g.right))));
      default:
        return kit ? go(or2(and2(g.left, not2(g.right)), and2(not2(g.left), g.right))) : gate("xor", go(g.left), go(g.right));
    }
  };
  let top = go(f);
  const used = new Set;
  const mark = (x) => {
    if (used.has(x) || !table[x])
      return;
    used.add(x);
    table[x].slice(1).forEach(mark);
  };
  mark(top);
  for (const k of Object.keys(table))
    if (!used.has(k))
      delete table[k];
  if (inputs.includes(top)) {
    table[output] = ["buf", top];
    top = output;
  } else {
    table[output] = table[top];
    delete table[top];
    for (const g of Object.values(table))
      for (let i = 1;i < g.length; i++)
        if (g[i] === top)
          g[i] = output;
    top = output;
  }
  return new Circuit2({ inputs, gates: table, outputs: [top] });
}
var adders2 = Object.freeze({
  half: () => new Circuit2({ inputs: ["a", "b"], gates: { sum: ["xor", "a", "b"], carry: ["and", "a", "b"] }, outputs: ["sum", "carry"], name: "half adder" }),
  full: () => new Circuit2({
    inputs: ["a", "b", "cin"],
    gates: { s1: ["xor", "a", "b"], sum: ["xor", "s1", "cin"], c1: ["and", "a", "b"], c2: ["and", "s1", "cin"], cout: ["or", "c1", "c2"] },
    outputs: ["sum", "cout"],
    name: "full adder"
  }),
  ripple(n) {
    if (!Number.isInteger(n) || n < 1 || n > 32)
      refuse("bad-argument", "n is a whole number of bits from 1 to 32");
    const g = {};
    const ins = [];
    for (let i = n - 1;i >= 0; i--)
      ins.push(`a${i}`);
    for (let i = n - 1;i >= 0; i--)
      ins.push(`b${i}`);
    let carry = null;
    for (let i = 0;i < n; i++) {
      const [a, b] = [`a${i}`, `b${i}`];
      if (carry === null) {
        g[`s${i}`] = ["xor", a, b];
        g[`c${i}`] = ["and", a, b];
      } else {
        g[`x${i}`] = ["xor", a, b];
        g[`s${i}`] = ["xor", `x${i}`, carry];
        g[`p${i}`] = ["and", a, b];
        g[`q${i}`] = ["and", `x${i}`, carry];
        g[`c${i}`] = ["or", `p${i}`, `q${i}`];
      }
      carry = `c${i}`;
    }
    const outs = [];
    for (let i = n - 1;i >= 0; i--)
      outs.push(`s${i}`);
    return new Circuit2({ inputs: ins, gates: g, outputs: [carry, ...outs], name: `${n}-bit ripple-carry adder` });
  }
});
var gray = (k) => Array.from({ length: 1 << k }, (_, i) => i ^ i >> 1);
function karnaugh2(input, { atoms, dontCares = [] } = {}) {
  let f;
  let names;
  let dc = [...dontCares];
  if (input && typeof input === "object" && !(input instanceof Formula2) && Array.isArray(input.minterms)) {
    names = (input.atoms ?? refuse("bad-argument", "give the atoms with the minterms")).map(String);
    f = fromMinterms2(names, input.minterms);
    dc = input.dontCares ?? dc;
  } else {
    f = formula2(input);
    names = atoms ? atoms.map(String) : f.atoms();
  }
  const n = names.length;
  if (n < 2 || n > 4)
    refuse("bad-argument", "a Karnaugh map here has two to four atoms");
  const rowBits = n >> 1;
  const colBits = n - rowBits;
  const rowAtoms = names.slice(0, rowBits);
  const colAtoms = names.slice(rowBits);
  const on = new Set(minterms2(f, names));
  const dcSet = new Set(dc.filter((r) => !on.has(r)));
  const m = minimize2(f, { atoms: names, dontCare: dcSet.size ? fromMinterms2(names, [...dcSet]) : undefined });
  const rows = gray(rowBits);
  const cols = gray(colBits);
  const cellRow = (r, c) => rows[r] << colBits | cols[c];
  const cells = rows.map((_, r) => cols.map((_, c) => {
    const row = cellRow(r, c);
    return on.has(row) ? 1 : dcSet.has(row) ? "x" : 0;
  }));
  const valuation = (row) => Object.fromEntries(names.map((name, j) => [name, row >> n - 1 - j & 1]));
  const groups = m.primes.filter((p) => p.chosen).map((p) => {
    const at = [];
    rows.forEach((_, r) => cols.forEach((_, c) => p.formula.evaluate(valuation(cellRow(r, c))) && at.push([r, c])));
    return { formula: p.formula, cells: at, size: at.length, essential: p.essential };
  });
  const label = (bits, k) => bits.toString(2).padStart(k, "0");
  return {
    atoms: names,
    rowAtoms,
    colAtoms,
    rowLabels: rows.map((x) => label(x, rowBits)),
    colLabels: cols.map((x) => label(x, colBits)),
    cells,
    groups,
    formula: m.formula,
    toString() {
      const head = `${rowAtoms.join("")}\\${colAtoms.join("")}`;
      const w = Math.max(head.length, rowBits) + 1;
      const lines = [head.padEnd(w) + this.colLabels.map((l) => l.padStart(4)).join("")];
      this.rowLabels.forEach((l, r) => lines.push(l.padEnd(w) + cells[r].map((v) => String(v).padStart(4)).join("")));
      return lines.join(`
`);
    }
  };
}
// ../shelf/logic/src/syllogism.js
var FORMS = {
  A: { quantity: "universal", quality: "affirmative", text: (s, p) => `All ${s} are ${p}` },
  E: { quantity: "universal", quality: "negative", text: (s, p) => `No ${s} are ${p}` },
  I: { quantity: "particular", quality: "affirmative", text: (s, p) => `Some ${s} are ${p}` },
  O: { quantity: "particular", quality: "negative", text: (s, p) => `Some ${s} are not ${p}` }
};
function categorical2(input) {
  if (input && typeof input === "object") {
    if (!FORMS[input.form])
      refuse("bad-argument", "form is A, E, I or O");
    return { form: input.form, subject: String(input.subject), predicate: String(input.predicate) };
  }
  const s = String(input).trim().replace(/\.$/, "");
  let m;
  if ((m = /^(?:all|every|each)\s+(.+?)\s+(?:are|is)\s+(.+)$/i.exec(s)) && !/\bnot\b/i.test(m[2]))
    return { form: "A", subject: m[1], predicate: m[2] };
  if (m = /^(?:no|none of the)\s+(.+?)\s+(?:are|is)\s+(.+)$/i.exec(s))
    return { form: "E", subject: m[1], predicate: m[2] };
  if (m = /^(?:some)\s+(.+?)\s+(?:are|is)\s+not\s+(.+)$/i.exec(s))
    return { form: "O", subject: m[1], predicate: m[2] };
  if (m = /^(?:some)\s+(.+?)\s+(?:are|is)\s+(.+)$/i.exec(s))
    return { form: "I", subject: m[1], predicate: m[2] };
  return refuse("syntax", `"${s}" is not one of: All S are P, No S are P, Some S are P, Some S are not P`);
}
var categoricalText2 = (c) => FORMS[c.form].text(c.subject, c.predicate);
var BIT = { S: 4, M: 2, P: 1 };
var inRegion = (r, term) => (r & BIT[term]) !== 0;
function holds(form, X, Y, nonEmpty) {
  const regions = [...Array(8).keys()];
  const XnotY = regions.filter((r) => inRegion(r, X) && !inRegion(r, Y));
  const XY = regions.filter((r) => inRegion(r, X) && inRegion(r, Y));
  switch (form) {
    case "A":
      return XnotY.every((r) => !nonEmpty[r]);
    case "E":
      return XY.every((r) => !nonEmpty[r]);
    case "I":
      return XY.some((r) => nonEmpty[r]);
    default:
      return XnotY.some((r) => nonEmpty[r]);
  }
}
var FIGURES = {
  1: [["M", "P"], ["S", "M"]],
  2: [["P", "M"], ["S", "M"]],
  3: [["M", "P"], ["M", "S"]],
  4: [["P", "M"], ["M", "S"]]
};
var NAMES = {
  "AAA-1": "Barbara",
  "EAE-1": "Celarent",
  "AII-1": "Darii",
  "EIO-1": "Ferio",
  "AAI-1": "Barbari",
  "EAO-1": "Celaront",
  "EAE-2": "Cesare",
  "AEE-2": "Camestres",
  "EIO-2": "Festino",
  "AOO-2": "Baroco",
  "EAO-2": "Cesaro",
  "AEO-2": "Camestros",
  "IAI-3": "Disamis",
  "AII-3": "Datisi",
  "OAO-3": "Bocardo",
  "EIO-3": "Ferison",
  "AAI-3": "Darapti",
  "EAO-3": "Felapton",
  "AEE-4": "Calemes",
  "IAI-4": "Dimatis",
  "EIO-4": "Fresison",
  "AAI-4": "Bamalip",
  "AEO-4": "Calemos",
  "EAO-4": "Fesapo"
};
var distributes = (form, position) => position === "subject" ? form === "A" || form === "E" : form === "E" || form === "O";
function syllogism2(a, b, c, { existentialImport = false } = {}) {
  let major;
  let minor;
  let concl;
  let terms;
  if (typeof a === "string" && /^[AEIO]{3}-?[1-4]$/i.test(a.trim()) && (b === undefined || typeof b === "object")) {
    const t = a.trim().toUpperCase().replace("-", "");
    const fig = Number(t[3]);
    const [mj, mn] = FIGURES[fig];
    const opts = b ?? {};
    existentialImport = opts.existentialImport ?? existentialImport;
    const name = { S: opts.S ?? "S", M: opts.M ?? "M", P: opts.P ?? "P" };
    major = { form: t[0], subject: name[mj[0]], predicate: name[mj[1]] };
    minor = { form: t[1], subject: name[mn[0]], predicate: name[mn[1]] };
    concl = { form: t[2], subject: name.S, predicate: name.P };
    terms = name;
  } else {
    [major, minor, concl] = [a, b, c].map(categorical2);
    const S = concl.subject;
    const P = concl.predicate;
    const all = [major.subject, major.predicate, minor.subject, minor.predicate];
    const middle = all.filter((x) => x !== S && x !== P);
    if (!middle.length || middle.some((x) => x !== middle[0]))
      refuse("bad-syllogism", `a syllogism has three terms, each used twice: here the terms are ${[...new Set([...all, S, P])].join(", ")}`);
    if (!(major.subject === P || major.predicate === P))
      refuse("bad-syllogism", `the major premise (first) must contain the major term ${P}`);
    if (!(minor.subject === S || minor.predicate === S))
      refuse("bad-syllogism", `the minor premise (second) must contain the minor term ${S}`);
    terms = { S, M: middle[0], P };
  }
  const role = (x) => x === terms.S ? "S" : x === terms.M ? "M" : x === terms.P ? "P" : refuse("bad-syllogism", `${x} is not one of the three terms`);
  const mj = [role(major.subject), role(major.predicate)];
  const mn = [role(minor.subject), role(minor.predicate)];
  const figure = Number(Object.keys(FIGURES).find((k) => FIGURES[k][0].join() === mj.join() && FIGURES[k][1].join() === mn.join()));
  if (!figure)
    refuse("bad-syllogism", "the middle term must appear once in each premise and the conclusion must be S–P");
  const mood = major.form + minor.form + concl.form;
  const key = `${mood}-${figure}`;
  const prem = (ne) => holds(major.form, mj[0], mj[1], ne) && holds(minor.form, mn[0], mn[1], ne) && (!existentialImport || ["S", "M", "P"].every((t) => [...Array(8).keys()].some((r) => inRegion(r, t) && ne[r])));
  const conc = (ne) => holds(concl.form, "S", "P", ne);
  let counter = null;
  const models = [];
  for (let mask = 0;mask < 256; mask++) {
    const ne = [...Array(8).keys()].map((r) => (mask >> r & 1) === 1);
    if (!prem(ne))
      continue;
    models.push(ne);
    if (!conc(ne) && (!counter || popcount2(mask) < popcount2(counter.mask)))
      counter = { mask, ne };
  }
  const regionName = (r) => ["S", "M", "P"].map((t) => inRegion(r, t) ? t : `¬${t}`).join("");
  const shaded = [...Array(8).keys()].filter((r) => models.every((ne) => !ne[r])).map(regionName);
  const marked = [...Array(8).keys()].filter((r) => models.length && models.every((ne) => ne[r])).map(regionName);
  const neg = (f) => FORMS[f].quality === "negative";
  const middleDistributed = mj[0] === "M" && distributes(major.form, "subject") || mj[1] === "M" && distributes(major.form, "predicate") || mn[0] === "M" && distributes(minor.form, "subject") || mn[1] === "M" && distributes(minor.form, "predicate");
  const inPremise = (f, pair, t) => pair[0] === t && distributes(f, "subject") || pair[1] === t && distributes(f, "predicate");
  const rules = [
    { rule: "the middle term is distributed at least once", broken: !middleDistributed },
    { rule: "a term distributed in the conclusion is distributed in its premise (illicit major)", broken: distributes(concl.form, "predicate") && !inPremise(major.form, mj, "P") },
    { rule: "a term distributed in the conclusion is distributed in its premise (illicit minor)", broken: distributes(concl.form, "subject") && !inPremise(minor.form, mn, "S") },
    { rule: "not both premises negative", broken: neg(major.form) && neg(minor.form) },
    { rule: "a negative premise needs a negative conclusion, and back", broken: (neg(major.form) || neg(minor.form)) !== neg(concl.form) },
    { rule: "two universal premises do not give a particular conclusion (modern reading)", broken: !existentialImport && FORMS[major.form].quantity === "universal" && FORMS[minor.form].quantity === "universal" && FORMS[concl.form].quantity === "particular" }
  ];
  return {
    valid: counter === null,
    mood,
    figure,
    form: key,
    name: counter === null ? NAMES[key] ?? null : null,
    existentialImport,
    terms,
    statements: [major, minor, concl].map(categoricalText2),
    counterexample: counter ? [...Array(8).keys()].filter((r) => counter.ne[r]).map(regionName) : null,
    venn: { shaded, marked },
    rules
  };
}
var popcount2 = (x) => x.toString(2).replace(/0/g, "").length;
function validSyllogisms2({ existentialImport = false } = {}) {
  const out = [];
  for (const a of "AEIO")
    for (const b of "AEIO")
      for (const c of "AEIO")
        for (const f of [1, 2, 3, 4]) {
          const r = syllogism2(`${a}${b}${c}-${f}`, { existentialImport });
          if (r.valid)
            out.push({ form: r.form, name: r.name });
        }
  return out;
}
// ../shelf/logic/src/modal.js
var BIN2 = new Set(["and", "or", "imp", "iff"]);
var SYM2 = {
  unicode: { not: "¬", and: "∧", or: "∨", imp: "→", iff: "↔", top: "⊤", bot: "⊥", box: "□", dia: "◇" },
  ascii: { not: "~", and: "&", or: "|", imp: "->", iff: "<->", top: "true", bot: "false", box: "[]", dia: "<>" },
  tex: { not: "\\lnot ", and: "\\land", or: "\\lor", imp: "\\to", iff: "\\leftrightarrow", top: "\\top", bot: "\\bot", box: "\\Box ", dia: "\\Diamond " }
};

class ModalFormula2 {
  constructor(kind, a, b) {
    this.kind = kind;
    if (kind === "atom") {
      this.name = a;
      this.key = a;
    } else if (kind === "top" || kind === "bot")
      this.key = SYM2.unicode[kind];
    else if (kind === "not" || kind === "box" || kind === "dia") {
      this.arg = a;
      this.key = SYM2.unicode[kind] + a.key;
    } else if (BIN2.has(kind)) {
      this.left = a;
      this.right = b;
      this.key = `(${a.key}${SYM2.unicode[kind]}${b.key})`;
    } else
      throw new TypeError(`unknown kind ${kind}`);
    Object.freeze(this);
  }
  get parts() {
    return this.arg ? [this.arg] : this.left ? [this.left, this.right] : [];
  }
  atoms() {
    const s = new Set;
    const go = (f) => f.kind === "atom" ? s.add(f.name) : f.parts.forEach(go);
    go(this);
    return [...s].sort();
  }
  get modalDepth() {
    const inner = this.parts.length ? Math.max(...this.parts.map((p) => p.modalDepth)) : 0;
    return inner + (this.kind === "box" || this.kind === "dia" ? 1 : 0);
  }
  equals(o) {
    return modal2(o).key === this.key;
  }
  toString({ style = "unicode" } = {}) {
    const s = SYM2[style];
    const show = (f) => {
      switch (f.kind) {
        case "atom":
          return f.name;
        case "top":
        case "bot":
          return s[f.kind];
        case "not":
        case "box":
        case "dia":
          return s[f.kind] + (BIN2.has(f.arg.kind) ? `(${show(f.arg)})` : show(f.arg));
        default: {
          const chain = f.kind === "and" || f.kind === "or";
          const l = !BIN2.has(f.left.kind) || chain && f.left.kind === f.kind ? show(f.left) : `(${show(f.left)})`;
          const r = !BIN2.has(f.right.kind) ? show(f.right) : `(${show(f.right)})`;
          return `${l} ${s[f.kind]} ${r}`;
        }
      }
    };
    return show(this);
  }
  toJSON() {
    return this.toString();
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return `ModalFormula(${this})`;
  }
}
var TOK = [
  ["<->", "iff"],
  ["<=>", "iff"],
  ["↔", "iff"],
  ["->", "imp"],
  ["=>", "imp"],
  ["→", "imp"],
  ["⊃", "imp"],
  ["[]", "box"],
  ["□", "box"],
  ["◻", "box"],
  ["■", "box"],
  ["<>", "dia"],
  ["◇", "dia"],
  ["◊", "dia"],
  ["⋄", "dia"],
  ["&&", "and"],
  ["&", "and"],
  ["∧", "and"],
  ["/\\", "and"],
  ["||", "or"],
  ["|", "or"],
  ["∨", "or"],
  ["\\/", "or"],
  ["¬", "not"],
  ["~", "not"],
  ["!", "not"],
  ["⊤", "top"],
  ["⊥", "bot"],
  ["(", "("],
  [")", ")"]
];
var WORDS3 = { not: "not", and: "and", or: "or", implies: "imp", iff: "iff", true: "top", false: "bot", nec: "box", box: "box", poss: "dia", dia: "dia" };
function parseModal2(text) {
  const toks = [];
  let i = 0;
  scan:
    while (i < text.length) {
      if (/\s/.test(text[i])) {
        i++;
        continue;
      }
      for (const [s, t] of TOK)
        if (text.startsWith(s, i)) {
          toks.push({ type: t, text: s, at: i });
          i += s.length;
          continue scan;
        }
      const m = /^[A-Za-z_][A-Za-z0-9_]*'*/.exec(text.slice(i));
      if (m) {
        toks.push(Object.hasOwn(WORDS3, m[0]) ? { type: WORDS3[m[0]], text: m[0], at: i } : { type: "atom", text: m[0], at: i });
        i += m[0].length;
        continue;
      }
      refuse("syntax", `unexpected "${text[i]}" at position ${i + 1} in "${text}"`);
    }
  let pos = 0;
  const peek = () => toks[pos]?.type;
  const fail = (w) => refuse("syntax", toks[pos] ? `${w}, but found "${toks[pos].text}" at position ${toks[pos].at + 1} in "${text}"` : `${w}, but "${text}" ends`);
  const level = (ops, next, right) => {
    const go = () => {
      let l = next();
      while (ops.includes(peek())) {
        const k = toks[pos++].type;
        if (right)
          return new ModalFormula2(k, l, go());
        l = new ModalFormula2(k, l, next());
      }
      return l;
    };
    return go;
  };
  const unary = () => {
    const t = toks[pos];
    if (!t)
      fail("a formula was expected");
    if (t.type === "not" || t.type === "box" || t.type === "dia") {
      pos++;
      return new ModalFormula2(t.type, unary());
    }
    if (t.type === "atom") {
      pos++;
      return new ModalFormula2("atom", t.text);
    }
    if (t.type === "top" || t.type === "bot") {
      pos++;
      return new ModalFormula2(t.type);
    }
    if (t.type === "(") {
      pos++;
      const f = iffL();
      if (peek() !== ")")
        fail('a ")" was expected');
      pos++;
      return f;
    }
    return fail("a formula was expected");
  };
  const andL = level(["and"], unary);
  const orL = level(["or"], andL);
  const impL = level(["imp"], orL, true);
  const iffL = level(["iff"], impL);
  const f = iffL();
  if (pos < toks.length)
    fail("a connective was expected");
  return f;
}
var modal2 = (x) => x instanceof ModalFormula2 ? x : typeof x === "string" ? parseModal2(x) : refuse("bad-argument", `cannot read ${x} as a modal formula`);

class Kripke2 {
  constructor({ worlds, access = [], valuation = {} }) {
    this.worlds = (typeof worlds === "number" ? Array.from({ length: worlds }, (_, i) => `w${i + 1}`) : worlds).map(String);
    if (!this.worlds.length)
      refuse("bad-model", "a model has at least one world");
    const W = new Set(this.worlds);
    const pairs = Array.isArray(access) ? access : Object.entries(access).flatMap(([w, vs]) => vs.map((v) => [w, v]));
    this.R = new Map(this.worlds.map((w) => [w, new Set]));
    for (const [w, v] of pairs) {
      if (!W.has(String(w)) || !W.has(String(v)))
        refuse("bad-model", `the access ${w} → ${v} names a world that is not in the model`);
      this.R.get(String(w)).add(String(v));
    }
    this.valuation = Object.fromEntries(Object.entries(valuation).map(([p, ws]) => [p, new Set(ws.map(String))]));
  }
  sees(w) {
    return [...this.R.get(String(w))];
  }
  describe() {
    return {
      worlds: [...this.worlds],
      access: Object.fromEntries(this.worlds.map((w) => [w, this.sees(w)])),
      valuation: Object.fromEntries(Object.entries(this.valuation).map(([p, ws]) => [p, [...ws]]))
    };
  }
  truthAt(input, w, { explain = false } = {}) {
    const f = modal2(input);
    const steps = [];
    const go = (g, x, d) => {
      let v;
      let why = "";
      switch (g.kind) {
        case "atom":
          v = this.valuation[g.name]?.has(x) ?? false;
          why = `${g.name} is ${v ? "true" : "false"} at ${x}`;
          break;
        case "top":
          v = true;
          break;
        case "bot":
          v = false;
          break;
        case "not":
          v = !go(g.arg, x, d + 1);
          break;
        case "and":
          v = go(g.left, x, d + 1) && go(g.right, x, d + 1);
          break;
        case "or":
          v = go(g.left, x, d + 1) || go(g.right, x, d + 1);
          break;
        case "imp":
          v = !go(g.left, x, d + 1) || go(g.right, x, d + 1);
          break;
        case "iff":
          v = go(g.left, x, d + 1) === go(g.right, x, d + 1);
          break;
        case "box": {
          const bad = this.sees(x).find((y) => !go(g.arg, y, d + 1));
          v = bad === undefined;
          why = v ? `${g.arg} holds at every world ${x} sees (${this.sees(x).join(", ") || "none"})` : `${g.arg} fails at ${bad}, which ${x} sees`;
          break;
        }
        default: {
          const good = this.sees(x).find((y) => go(g.arg, y, d + 1));
          v = good !== undefined;
          why = v ? `${g.arg} holds at ${good}, which ${x} sees` : `${g.arg} holds at no world ${x} sees`;
        }
      }
      if (explain)
        steps.push({ depth: d, text: `${g} at ${x}: ${v}${why ? ` (${why})` : ""}` });
      return v;
    };
    const value = go(f, String(w), 0);
    return explain ? { value, steps: steps.reverse().map((s) => "  ".repeat(s.depth) + s.text) } : value;
  }
  trueAt(input) {
    return this.worlds.filter((w) => this.truthAt(input, w));
  }
  holds(input) {
    return this.trueAt(input).length === this.worlds.length;
  }
  properties() {
    const W = this.worlds;
    const R = (a, b) => this.R.get(a).has(b);
    return {
      reflexive: W.every((w) => R(w, w)),
      symmetric: W.every((w) => W.every((v) => !R(w, v) || R(v, w))),
      transitive: W.every((w) => W.every((v) => !R(w, v) || W.every((u) => !R(v, u) || R(w, u)))),
      serial: W.every((w) => W.some((v) => R(w, v))),
      euclidean: W.every((w) => W.every((v) => !R(w, v) || W.every((u) => !R(w, u) || R(v, u))))
    };
  }
}
var kripke2 = (spec) => spec instanceof Kripke2 ? spec : new Kripke2(spec);
var SYSTEMS2 = Object.freeze({
  K: [],
  D: ["serial"],
  T: ["reflexive"],
  B: ["reflexive", "symmetric"],
  S4: ["reflexive", "transitive"],
  S5: ["reflexive", "symmetric", "transitive"]
});
function validOnFrame2(input, frame) {
  const f = modal2(input);
  const F = kripke2(frame);
  const atoms = f.atoms();
  const n = atoms.length * F.worlds.length;
  if (n > 20)
    refuse("too-large", `${atoms.length} atoms on ${F.worlds.length} worlds is 2^${n} valuations; the limit is 2^20`);
  for (let mask = 0;mask < 1 << n; mask++) {
    const valuation = Object.fromEntries(atoms.map((p, i) => [p, F.worlds.filter((_, j) => mask >> i * F.worlds.length + j & 1)]));
    const M = new Kripke2({ worlds: F.worlds, access: [...F.R].flatMap(([w, vs]) => [...vs].map((v) => [w, v])), valuation });
    const w = F.worlds.find((x) => !M.truthAt(f, x));
    if (w !== undefined)
      return { valid: false, valuation, world: w, model: M };
  }
  return { valid: true };
}
var N4 = (f) => new ModalFormula2("not", f);
var A = (a, b) => new ModalFormula2("and", a, b);
function shape2(f) {
  switch (f.kind) {
    case "and":
      return { t: "alpha", parts: [f.left, f.right] };
    case "or":
      return { t: "beta", parts: [f.left, f.right] };
    case "imp":
      return { t: "beta", parts: [N4(f.left), f.right] };
    case "iff":
      return { t: "beta", parts: [A(f.left, f.right), A(N4(f.left), N4(f.right))] };
    case "box":
      return { t: "nu", body: f.arg };
    case "dia":
      return { t: "pi", body: f.arg };
    case "bot":
      return { t: "closed" };
    case "not": {
      const g = f.arg;
      if (g.kind === "not")
        return { t: "alpha", parts: [g.arg] };
      if (g.kind === "or")
        return { t: "alpha", parts: [N4(g.left), N4(g.right)] };
      if (g.kind === "imp")
        return { t: "alpha", parts: [g.left, N4(g.right)] };
      if (g.kind === "and")
        return { t: "beta", parts: [N4(g.left), N4(g.right)] };
      if (g.kind === "iff")
        return { t: "beta", parts: [A(g.left, N4(g.right)), A(N4(g.left), g.right)] };
      if (g.kind === "box")
        return { t: "pi", body: N4(g.arg) };
      if (g.kind === "dia")
        return { t: "nu", body: N4(g.arg) };
      if (g.kind === "top")
        return { t: "closed" };
      return { t: "lit" };
    }
    default:
      return { t: "lit" };
  }
}
function modalValid2(input, { system = "K", budget = 20000 } = {}) {
  const f = modal2(input);
  const props = SYSTEMS2[system] ?? refuse("bad-argument", `system is one of ${Object.keys(SYSTEMS2).join(", ")}`);
  const refl = props.includes("reflexive");
  const trans = props.includes("transitive");
  const symm = props.includes("symmetric");
  const serial = props.includes("serial");
  let steps = 0;
  let hit = false;
  let worldCount = 1;
  const copy = (st) => ({
    worlds: [...st.worlds],
    edges: st.edges.map((e) => [...e]),
    facts: new Map([...st.facts].map(([w, m]) => [w, new Map(m)])),
    done: new Set(st.done),
    parent: new Map(st.parent),
    blocked: new Map(st.blocked),
    closed: st.closed,
    log: []
  });
  const access = (st) => {
    const W = st.worlds;
    const R = new Map(W.map((w) => [w, new Set]));
    for (const [a, b] of st.edges)
      R.get(a).add(b);
    for (const [a, b] of st.blocked)
      R.get(a).add(b);
    let changed = true;
    while (changed) {
      changed = false;
      const addE = (a, b) => {
        if (!R.get(a).has(b)) {
          R.get(a).add(b);
          changed = true;
        }
      };
      for (const w of W) {
        if (refl)
          addE(w, w);
        for (const v of [...R.get(w)]) {
          if (symm)
            addE(v, w);
          if (trans)
            for (const u of [...R.get(v)])
              addE(w, u);
        }
      }
    }
    return R;
  };
  const put = (st, w, g, why) => {
    const m = st.facts.get(w);
    if (m.has(g.key))
      return false;
    m.set(g.key, g);
    st.log.push({ world: w, formula: String(g), why });
    if (shape2(g).t === "closed")
      st.closed ??= `${g} at ${w}`;
    else if (g.kind === "not" && m.has(g.arg.key))
      st.closed ??= `${g.arg} and ${g} at ${w}`;
    else if (m.has(N4(g).key))
      st.closed ??= `${g} and ${N4(g)} at ${w}`;
    return true;
  };
  const grow = (st) => {
    const node = { lines: st.log, closed: null, open: false, branches: null };
    for (;; ) {
      if (++steps > budget) {
        hit = true;
        node.unfinished = true;
        return node;
      }
      if (st.closed) {
        node.closed = st.closed;
        return node;
      }
      st.log = node.lines;
      let acted = false;
      for (const w of st.worlds) {
        for (const g of st.facts.get(w).values()) {
          const id = `${w}|${g.key}`;
          const s = shape2(g);
          if (s.t === "alpha" && !st.done.has(id)) {
            st.done.add(id);
            for (const p of s.parts)
              put(st, w, p, `from ${g}`);
            acted = true;
            break;
          }
        }
        if (acted)
          break;
      }
      if (acted)
        continue;
      const R = access(st);
      for (const w of st.worlds) {
        for (const g of st.facts.get(w).values()) {
          const s = shape2(g);
          if (s.t !== "nu")
            continue;
          for (const v of R.get(w))
            if (put(st, v, s.body, `from ${g} at ${w}`))
              acted = true;
        }
      }
      if (acted)
        continue;
      for (const w of st.worlds) {
        for (const g of st.facts.get(w).values()) {
          const id = `${w}|${g.key}`;
          const s = shape2(g);
          if (s.t === "beta" && !st.done.has(id)) {
            st.done.add(id);
            node.branches = s.parts.map((p) => {
              const next = copy(st);
              put(next, w, p, `from ${g}`);
              return grow(next);
            });
            node.closed = node.branches.every((b) => b.closed) ? "below" : null;
            node.open = node.branches.some((b) => b.open);
            return node;
          }
        }
      }
      const isBlocked = (w) => {
        if (!(trans || symm) || w === "w1")
          return null;
        const mine = [...st.facts.get(w).keys()];
        const candidates = symm && trans ? st.worlds.slice(0, st.worlds.indexOf(w)) : ancestors(st, w);
        return candidates.find((u) => mine.every((k) => st.facts.get(u).has(k))) ?? null;
      };
      for (const w of st.worlds) {
        if (st.blocked.has(w))
          continue;
        for (const g of st.facts.get(w).values()) {
          const id = `${w}|${g.key}`;
          const s = shape2(g);
          if (s.t !== "pi" || st.done.has(id))
            continue;
          const b = isBlocked(w);
          if (b) {
            st.blocked.set(w, b);
            acted = true;
            break;
          }
          st.done.add(id);
          const v = `w${++worldCount}`;
          st.worlds.push(v);
          st.facts.set(v, new Map);
          st.edges.push([w, v]);
          st.parent.set(v, w);
          st.log.push({ world: v, formula: `${w} sees ${v}`, why: `for ${g} at ${w}` });
          put(st, v, s.body, `from ${g} at ${w}`);
          acted = true;
          break;
        }
        if (acted)
          break;
      }
      if (acted)
        continue;
      if (serial) {
        const R2 = access(st);
        const lonely = st.worlds.find((w) => R2.get(w).size === 0);
        if (lonely) {
          if (![...st.facts.get(lonely).values()].some((g) => shape2(g).t === "nu")) {
            st.edges.push([lonely, lonely]);
            continue;
          }
          const v = `w${++worldCount}`;
          st.worlds.push(v);
          st.facts.set(v, new Map);
          st.edges.push([lonely, v]);
          st.parent.set(v, lonely);
          st.log.push({ world: v, formula: `${lonely} sees ${v}`, why: "every world sees some world (D)" });
          continue;
        }
      }
      node.open = true;
      node.state = st;
      return node;
    }
  };
  const ancestors = (st, w) => {
    const out = [];
    let x = st.parent.get(w);
    while (x) {
      out.push(x);
      x = st.parent.get(x);
    }
    return out;
  };
  const root = { worlds: ["w1"], edges: [], facts: new Map([["w1", new Map]]), done: new Set, parent: new Map, blocked: new Map, closed: null, log: [] };
  put(root, "w1", N4(f), "the formula is assumed false at w1");
  const tree = grow(root);
  const strip = (n) => ({ lines: n.lines.map((l) => `${l.world}: ${l.formula}${l.why ? `    (${l.why})` : ""}`), closed: n.closed, open: n.open && !n.branches, branches: n.branches ? n.branches.map(strip) : null, unfinished: n.unfinished ?? false });
  if (tree.closed)
    return { status: "valid", system, tree: strip(tree) };
  const leaf = (n) => n.open && !n.branches ? n : n.branches ? n.branches.map(leaf).find(Boolean) : null;
  const open = leaf(tree);
  if (open) {
    const st = open.state;
    const R = access(st);
    const atoms = f.atoms();
    const valuation = Object.fromEntries(atoms.map((p) => [p, st.worlds.filter((w) => st.facts.get(w).has(p))]));
    const M = new Kripke2({ worlds: st.worlds, access: [...R].flatMap(([w, vs]) => [...vs].map((v) => [w, v])), valuation });
    const p = M.properties();
    if (!M.truthAt(f, "w1") && props.every((x) => p[x]))
      return { status: "invalid", system, countermodel: M, world: "w1", tree: strip(tree) };
  }
  return { status: "unresolved", system, reason: hit ? `the tree was still growing after ${budget} steps` : "an open branch did not give a model that checks", tree: strip(tree) };
}
function showModalTree2(tree) {
  const out = [];
  const go = (n, d) => {
    n.lines.forEach((l) => out.push("  ".repeat(d) + l));
    if (n.branches)
      n.branches.forEach((b, i) => {
        out.push(`${"  ".repeat(d)}${i ? "└" : "┌"} branch ${i + 1}`);
        go(b, d + 1);
      });
    else
      out.push("  ".repeat(d) + (n.closed ? `× closed: ${n.closed}` : n.open ? "○ open" : "… unfinished"));
  };
  go(tree, 0);
  return out.join(`
`);
}
// ../shelf/logic/src/automata.js
var EPS = new Set(["", "ε", "eps", "epsilon", "λ"]);
var setKey = (s) => [...s].sort().join(",");

class Automaton2 {
  constructor({ states, alphabet, start, accept = [], delta = {} }) {
    this.states = [...states ?? Object.keys(delta)].map(String);
    const S = new Set(this.states);
    this.start = String(start ?? this.states[0]);
    if (!S.has(this.start))
      refuse("bad-automaton", `the start state ${this.start} is not a state`);
    this.accept = new Set([...accept].map(String));
    for (const a of this.accept)
      if (!S.has(a))
        refuse("bad-automaton", `the accepting state ${a} is not a state`);
    const symbols = new Set(alphabet ? [...Array.isArray(alphabet) ? alphabet : String(alphabet)] : []);
    this.delta = new Map(this.states.map((q) => [q, new Map]));
    for (const [q, row] of Object.entries(delta)) {
      if (!S.has(q))
        refuse("bad-automaton", `the transition table has a row for ${q}, which is not a state`);
      for (const [a, to] of Object.entries(row)) {
        const sym = EPS.has(a) ? "" : a;
        if (sym.length > 1)
          refuse("bad-automaton", `symbols are single characters; "${a}" is not`);
        if (sym)
          symbols.add(sym);
        const targets = (Array.isArray(to) ? to : [to]).map(String);
        for (const t of targets)
          if (!S.has(t))
            refuse("bad-automaton", `${q} --${a || "ε"}--> ${t}: ${t} is not a state`);
        this.delta.get(q).set(sym, new Set(targets));
      }
    }
    this.alphabet = [...symbols].sort();
  }
  get isDFA() {
    for (const row of this.delta.values())
      for (const [a, ts] of row)
        if (a === "" || ts.size > 1)
          return false;
    return true;
  }
  get isComplete() {
    return this.isDFA && this.states.every((q) => this.alphabet.every((a) => this.delta.get(q).has(a)));
  }
  closure(set) {
    const out = new Set(set);
    const stack = [...set];
    while (stack.length) {
      const q = stack.pop();
      for (const t of this.delta.get(q).get("") ?? [])
        if (!out.has(t)) {
          out.add(t);
          stack.push(t);
        }
    }
    return out;
  }
  step(set, a) {
    const out = new Set;
    for (const q of set)
      for (const t of this.delta.get(q).get(a) ?? [])
        out.add(t);
    return this.closure(out);
  }
  run(word) {
    let cur = this.closure([this.start]);
    const trace = [{ read: null, states: [...cur].sort() }];
    for (const a of String(word)) {
      if (!this.alphabet.includes(a))
        return { accepted: false, trace, stuck: `"${a}" is not in the alphabet` };
      cur = this.step(cur, a);
      trace.push({ read: a, states: [...cur].sort() });
      if (!cur.size)
        return { accepted: false, trace, stuck: "no move" };
    }
    return { accepted: [...cur].some((q) => this.accept.has(q)), trace };
  }
  accepts(word) {
    return this.run(word).accepted;
  }
  words(maxLength = 4) {
    const out = [];
    let layer = [["", this.closure([this.start])]];
    for (let n = 0;n <= maxLength; n++) {
      for (const [w, s] of layer)
        if ([...s].some((q) => this.accept.has(q)))
          out.push(w);
      if (n === maxLength)
        break;
      layer = layer.flatMap(([w, s]) => this.alphabet.map((a) => [w + a, this.step(s, a)])).filter(([, s]) => s.size);
    }
    return out;
  }
  toString() {
    const lines = [`start ${this.start}; accept ${[...this.accept].join(", ") || "none"}`];
    for (const q of this.states)
      for (const [a, ts] of this.delta.get(q))
        lines.push(`${q} --${a || "ε"}--> ${[...ts].join(", ")}`);
    return lines.join(`
`);
  }
}
var automaton2 = (spec) => spec instanceof Automaton2 ? spec : new Automaton2(spec);
function toDFA2(input) {
  const A = automaton2(input);
  const name = (s) => `{${setKey(s)}}`;
  const startSet = A.closure([A.start]);
  const seen = new Map([[name(startSet), startSet]]);
  const queue = [startSet];
  const delta = {};
  while (queue.length) {
    const s = queue.shift();
    const row = delta[name(s)] = {};
    for (const a of A.alphabet) {
      const t = A.step(s, a);
      if (!t.size)
        continue;
      if (!seen.has(name(t))) {
        seen.set(name(t), t);
        queue.push(t);
      }
      row[a] = name(t);
    }
  }
  const states = [...seen.keys()];
  return new Automaton2({ states, alphabet: A.alphabet, start: name(startSet), accept: states.filter((k) => [...seen.get(k)].some((q) => A.accept.has(q))), delta });
}
function complete2(input, alphabet) {
  const A = toDFA2(input);
  const sigma = [...new Set([...A.alphabet, ...alphabet ? [...alphabet] : []])].sort();
  const delta = {};
  let needDead = false;
  for (const q of A.states) {
    delta[q] = {};
    for (const a of sigma) {
      const t = A.delta.get(q).get(a);
      if (t)
        delta[q][a] = [...t][0];
      else {
        delta[q][a] = "∅";
        needDead = true;
      }
    }
  }
  if (needDead)
    delta["∅"] = Object.fromEntries(sigma.map((a) => [a, "∅"]));
  return new Automaton2({ states: needDead ? [...A.states, "∅"] : A.states, alphabet: sigma, start: A.start, accept: [...A.accept], delta });
}
function minimize3(input) {
  const A = complete2(input);
  const reach = new Set([A.start]);
  const queue = [A.start];
  while (queue.length)
    for (const t of A.delta.get(queue.shift()).values())
      for (const x of t)
        if (!reach.has(x)) {
          reach.add(x);
          queue.push(x);
        }
  const Q = A.states.filter((q) => reach.has(q));
  const go = (q, a) => [...A.delta.get(q).get(a)][0];
  let block = new Map(Q.map((q) => [q, A.accept.has(q) ? 1 : 0]));
  for (;; ) {
    const sig = new Map(Q.map((q) => [q, `${block.get(q)}|${A.alphabet.map((a) => block.get(go(q, a))).join(",")}`]));
    const ids = new Map;
    const next = new Map(Q.map((q) => [q, ids.has(sig.get(q)) ? ids.get(sig.get(q)) : ids.set(sig.get(q), ids.size).get(sig.get(q))]));
    if (ids.size === new Set(block.values()).size) {
      block = next;
      break;
    }
    block = next;
  }
  const order = new Map;
  const bq = [block.get(A.start)];
  order.set(block.get(A.start), 0);
  const rep = new Map;
  for (const q of Q)
    if (!rep.has(block.get(q)))
      rep.set(block.get(q), q);
  while (bq.length) {
    const b = bq.shift();
    for (const a of A.alphabet) {
      const nb = block.get(go(rep.get(b), a));
      if (!order.has(nb)) {
        order.set(nb, order.size);
        bq.push(nb);
      }
    }
  }
  const nm = (b) => `q${order.get(b)}`;
  const delta = {};
  for (const [b, q] of rep)
    delta[nm(b)] = Object.fromEntries(A.alphabet.map((a) => [a, nm(block.get(go(q, a)))]));
  const states = [...order.keys()].sort((x, y) => order.get(x) - order.get(y)).map(nm);
  return new Automaton2({ states, alphabet: A.alphabet, start: nm(block.get(A.start)), accept: [...rep].filter(([, q]) => A.accept.has(q)).map(([b]) => nm(b)), delta });
}
function equivalentAutomata2(a, b) {
  const A0 = typeof a === "string" ? regexToNFA2(a) : automaton2(a);
  const B0 = typeof b === "string" ? regexToNFA2(b) : automaton2(b);
  const sigma = [...new Set([...A0.alphabet, ...B0.alphabet])].sort();
  const A = complete2(A0, sigma);
  const B = complete2(B0, sigma);
  const go = (M, q, x) => [...M.delta.get(q).get(x)][0];
  const seen = new Set([`${A.start}|${B.start}`]);
  const queue = [[A.start, B.start, ""]];
  while (queue.length) {
    const [p, q, w] = queue.shift();
    if (A.accept.has(p) !== B.accept.has(q)) {
      const inA = A0.accepts(w);
      if (inA === B0.accepts(w))
        throw new Error("internal: the distinguishing word does not distinguish");
      return { equivalent: false, word: w, acceptedBy: inA ? "first" : "second" };
    }
    for (const x of sigma) {
      const k = `${go(A, p, x)}|${go(B, q, x)}`;
      if (!seen.has(k)) {
        seen.add(k);
        queue.push([go(A, p, x), go(B, q, x), w + x]);
      }
    }
  }
  return { equivalent: true };
}
function complement2(input, alphabet) {
  const A = complete2(input, alphabet);
  return new Automaton2({ states: A.states, alphabet: A.alphabet, start: A.start, accept: A.states.filter((q) => !A.accept.has(q)), delta: Object.fromEntries(A.states.map((q) => [q, Object.fromEntries([...A.delta.get(q)].map(([a, t]) => [a, [...t][0]]))])) });
}
function product2(a, b, op = "and") {
  const A0 = automaton2(a);
  const B0 = automaton2(b);
  const sigma = [...new Set([...A0.alphabet, ...B0.alphabet])].sort();
  const A = complete2(A0, sigma);
  const B = complete2(B0, sigma);
  const nm = (p, q) => `(${p},${q})`;
  const delta = {};
  const accept = [];
  const seen = new Set([nm(A.start, B.start)]);
  const queue = [[A.start, B.start]];
  while (queue.length) {
    const [p, q] = queue.shift();
    const inA = A.accept.has(p);
    const inB = B.accept.has(q);
    if (op === "and" ? inA && inB : op === "or" ? inA || inB : op === "minus" ? inA && !inB : refuse("bad-argument", 'op is "and", "or" or "minus"'))
      accept.push(nm(p, q));
    delta[nm(p, q)] = {};
    for (const x of sigma) {
      const [p2, q2] = [[...A.delta.get(p).get(x)][0], [...B.delta.get(q).get(x)][0]];
      delta[nm(p, q)][x] = nm(p2, q2);
      if (!seen.has(nm(p2, q2))) {
        seen.add(nm(p2, q2));
        queue.push([p2, q2]);
      }
    }
  }
  return new Automaton2({ states: [...seen], alphabet: sigma, start: nm(A.start, B.start), accept, delta });
}
function parseRegex2(text) {
  const s = String(text).replace(/\s+/g, "").replace(/eps(ilon)?/g, "ε");
  let i = 0;
  const fail = (w) => refuse("syntax", `${w} at position ${i + 1} in "${text}"`);
  const alt = () => {
    let l = cat();
    while (s[i] === "|") {
      i++;
      l = { kind: "alt", left: l, right: cat() };
    }
    return l;
  };
  const cat = () => {
    const parts = [];
    while (i < s.length && s[i] !== "|" && s[i] !== ")")
      parts.push(post());
    if (!parts.length)
      return { kind: "eps" };
    return parts.reduce((a, b) => ({ kind: "cat", left: a, right: b }));
  };
  const post = () => {
    let x = atomR();
    while ("*+?".includes(s[i] ?? "#")) {
      const k = s[i++];
      x = { kind: k === "*" ? "star" : k === "+" ? "plus" : "opt", arg: x };
    }
    return x;
  };
  const atomR = () => {
    const c = s[i];
    if (c === undefined)
      fail("an expression was expected");
    if (c === "(") {
      i++;
      const x = alt();
      if (s[i] !== ")")
        fail('a ")" was expected');
      i++;
      return x;
    }
    if (c === "ε") {
      i++;
      return { kind: "eps" };
    }
    if (c === "∅") {
      i++;
      return { kind: "empty" };
    }
    if (/[A-Za-z0-9]/.test(c)) {
      i++;
      return { kind: "sym", symbol: c };
    }
    return fail(`"${c}" cannot start an expression`);
  };
  const tree = alt();
  if (i < s.length)
    fail(`unexpected "${s[i]}"`);
  return tree;
}
function regexToNFA2(input) {
  const t = typeof input === "string" ? parseRegex2(input) : input;
  let n = 0;
  const delta = {};
  const symbols = new Set;
  const state = () => {
    const q = `s${n++}`;
    delta[q] = {};
    return q;
  };
  const edge = (p, a, q) => {
    const row = delta[p];
    const k = a === "" ? "ε" : a;
    row[k] = [...row[k] ?? [], q];
  };
  const build = (x) => {
    const [i, f] = [state(), state()];
    switch (x.kind) {
      case "sym":
        symbols.add(x.symbol);
        edge(i, x.symbol, f);
        break;
      case "eps":
        edge(i, "", f);
        break;
      case "empty":
        break;
      case "cat": {
        const [a, b] = [build(x.left), build(x.right)];
        edge(i, "", a[0]);
        edge(a[1], "", b[0]);
        edge(b[1], "", f);
        break;
      }
      case "alt": {
        const [a, b] = [build(x.left), build(x.right)];
        edge(i, "", a[0]);
        edge(i, "", b[0]);
        edge(a[1], "", f);
        edge(b[1], "", f);
        break;
      }
      default: {
        const a = build(x.arg);
        edge(i, "", a[0]);
        edge(a[1], "", f);
        if (x.kind !== "plus")
          edge(i, "", f);
        if (x.kind !== "opt")
          edge(a[1], "", a[0]);
      }
    }
    return [i, f];
  };
  const [s0, f0] = build(t);
  return new Automaton2({ states: Object.keys(delta), alphabet: [...symbols], start: s0, accept: [f0], delta });
}
function toRegex2(input) {
  const A = automaton2(input);
  const R = new Map;
  const get = (p, q) => R.get(`${p}→${q}`) ?? null;
  const union = (x, y) => x === null ? y : y === null ? x : x === y ? x : `${x}|${y}`;
  const wrap = (x) => x.length === 1 || /^\(.*\)$/.test(x) && balanced(x.slice(1, -1)) ? x : `(${x})`;
  const catR = (...xs) => {
    if (xs.some((x) => x === null))
      return null;
    const ys = xs.filter((x) => x !== "ε");
    return ys.length ? ys.map((x) => x.includes("|") ? `(${x})` : x).join("") : "ε";
  };
  const starR = (x) => x === null || x === "ε" ? "ε" : `${wrap(x)}*`;
  const set = (p, q, v) => v === null ? R.delete(`${p}→${q}`) : R.set(`${p}→${q}`, v);
  const S = "⊢";
  const F = "⊣";
  set(S, A.start, "ε");
  for (const f of A.accept)
    set(f, F, union(get(f, F), "ε"));
  for (const [p, row] of A.delta)
    for (const [a, ts] of row)
      for (const q of ts)
        set(p, q, union(get(p, q), a === "" ? "ε" : a));
  const all = [S, ...A.states, F];
  for (const k of A.states) {
    const loop = starR(get(k, k));
    for (const p of all) {
      if (p === k)
        continue;
      const pk = get(p, k);
      if (pk === null)
        continue;
      for (const q of all) {
        if (q === k)
          continue;
        const kq = get(k, q);
        if (kq === null)
          continue;
        set(p, q, union(get(p, q), catR(pk, loop, kq)));
      }
    }
    for (const p of all) {
      R.delete(`${p}→${k}`);
      R.delete(`${k}→${p}`);
    }
  }
  return get(S, F) ?? "∅";
}
var balanced = (s) => {
  let d = 0;
  for (const c of s) {
    if (c === "(")
      d++;
    if (c === ")" && --d < 0)
      return false;
  }
  return d === 0;
};
// ../shelf/logic/src/machines.js
var EPS2 = new Set(["ε", "eps", "epsilon", "λ", ""]);

class Grammar2 {
  constructor(input) {
    let rules = {};
    let start;
    if (typeof input === "string") {
      for (const raw of input.split(/\n|;/)) {
        const line = raw.trim();
        if (!line)
          continue;
        const m = /^([A-Z][0-9']*)\s*(?:->|→|::=|=)\s*(.*)$/.exec(line);
        if (!m)
          refuse("syntax", `"${line}" is not a rule of the form A -> …`);
        start ??= m[1];
        rules[m[1]] = [...rules[m[1]] ?? [], ...m[2].split("|").map((s) => s.trim())];
      }
    } else {
      rules = input.rules;
      start = input.start ?? Object.keys(rules)[0];
    }
    this.start = start;
    this.rules = new Map;
    for (const [A, alts] of Object.entries(rules))
      this.rules.set(A, alts.map((alt) => symbols(alt)));
    for (const alts of this.rules.values())
      for (const alt of alts)
        for (const s of alt)
          if (isNT(s) && !this.rules.has(s))
            refuse("bad-grammar", `${s} is used but has no rules`);
    this.terminals = [...new Set([...this.rules.values()].flat(2).filter((s) => !isNT(s)))].sort();
  }
  get nonterminals() {
    return [...this.rules.keys()];
  }
  words(maxLength = 6, { budget = 200000 } = {}) {
    const out = new Set;
    let frontier = [[this.start]];
    const seen = new Set([this.start]);
    const minLen = this._minLengths();
    let steps = 0;
    while (frontier.length) {
      const next = [];
      for (const form of frontier) {
        if (++steps > budget)
          return { words: sortWords([...out]), complete: false };
        const i = form.findIndex(isNT);
        if (i < 0) {
          out.add(form.join(""));
          continue;
        }
        for (const alt of this.rules.get(form[i])) {
          const f = [...form.slice(0, i), ...alt, ...form.slice(i + 1)];
          const least = f.reduce((s, x) => s + (isNT(x) ? minLen.get(x) : 1), 0);
          if (least > maxLength)
            continue;
          const k = f.join(" ");
          if (!seen.has(k)) {
            seen.add(k);
            next.push(f);
          }
        }
      }
      frontier = next;
    }
    return { words: sortWords([...out]), complete: true };
  }
  _minLengths() {
    const m = new Map(this.nonterminals.map((A) => [A, Infinity]));
    let changed = true;
    while (changed) {
      changed = false;
      for (const [A, alts] of this.rules)
        for (const alt of alts) {
          const l = alt.reduce((s, x) => s + (isNT(x) ? m.get(x) : 1), 0);
          if (l < m.get(A)) {
            m.set(A, l);
            changed = true;
          }
        }
    }
    return m;
  }
  toCNF() {
    const used = new Set(this.rules.keys());
    const fresh = (base) => {
      let k = 0;
      while (used.has(`${base}${k}`))
        k++;
      used.add(`${base}${k}`);
      return `${base}${k}`;
    };
    const R = new Map([...this.rules].map(([A, alts]) => [A, alts.map((a) => [...a])]));
    const S0 = fresh("S");
    R.set(S0, [[this.start]]);
    const nullable = new Set;
    let changed = true;
    while (changed) {
      changed = false;
      for (const [A, alts] of R)
        if (!nullable.has(A) && alts.some((alt) => alt.every((s) => nullable.has(s)))) {
          nullable.add(A);
          changed = true;
        }
    }
    for (const [A, alts] of R) {
      const out = new Map;
      for (const alt of alts) {
        const idx = alt.map((s, i) => nullable.has(s) ? i : -1).filter((i) => i >= 0);
        for (let mask = 0;mask < 1 << idx.length; mask++) {
          const keep = alt.filter((s, i) => !idx.includes(i) || (mask >> idx.indexOf(i) & 1) === 0);
          if (keep.length || A === S0)
            out.set(keep.join(" "), keep);
        }
      }
      R.set(A, [...out.values()].filter((a) => a.length || A === S0));
    }
    for (const A of R.keys()) {
      const units = new Set([A]);
      const stack = [A];
      while (stack.length)
        for (const alt of R.get(stack.pop()))
          if (alt.length === 1 && isNT(alt[0]) && !units.has(alt[0])) {
            units.add(alt[0]);
            stack.push(alt[0]);
          }
      const out = new Map;
      for (const B of units)
        for (const alt of R.get(B))
          if (!(alt.length === 1 && isNT(alt[0])))
            out.set(alt.join(" "), alt);
      R.set(A, [...out.values()]);
    }
    const termVar = new Map;
    const tv = (a) => {
      if (!termVar.has(a))
        termVar.set(a, fresh("T"));
      return termVar.get(a);
    };
    const final = new Map;
    const pairVar = new Map;
    for (const [A, alts] of R) {
      final.set(A, []);
      for (let alt of alts) {
        if (alt.length >= 2)
          alt = alt.map((s) => isNT(s) ? s : tv(s));
        while (alt.length > 2) {
          const key = alt.slice(-2).join(" ");
          if (!pairVar.has(key)) {
            const V = fresh("X");
            pairVar.set(key, V);
            final.set(V, [alt.slice(-2)]);
          }
          alt = [...alt.slice(0, -2), pairVar.get(key)];
        }
        final.get(A).push(alt);
      }
    }
    for (const [a, V] of termVar)
      final.set(V, [[a]]);
    const g = new Grammar2({ start: S0, rules: Object.fromEntries([...final].map(([A, alts]) => [A, alts.map((x) => x.length ? x.join(" ") : "ε")])) });
    return g;
  }
  parse(word) {
    const g = this.toCNF();
    const w = [...String(word)];
    const n = w.length;
    if (n === 0) {
      const accepted = g.rules.get(g.start).some((a) => a.length === 0);
      return { accepted, tree: accepted ? this._chart(w) : null, cnfTree: null };
    }
    const table = Array.from({ length: n }, () => Array.from({ length: n + 1 }, () => new Map));
    for (let i = 0;i < n; i++)
      for (const [A, alts] of g.rules)
        for (const alt of alts)
          if (alt.length === 1 && alt[0] === w[i])
            table[i][1].set(A, { symbol: A, children: [{ symbol: w[i] }] });
    for (let len = 2;len <= n; len++)
      for (let i = 0;i + len <= n; i++)
        for (let k = 1;k < len; k++) {
          for (const [A, alts] of g.rules) {
            if (table[i][len].has(A))
              continue;
            for (const alt of alts) {
              if (alt.length !== 2)
                continue;
              const L = table[i][k].get(alt[0]);
              const Rr = table[i + k][len - k].get(alt[1]);
              if (L && Rr) {
                table[i][len].set(A, { symbol: A, children: [L, Rr] });
                break;
              }
            }
          }
        }
    const cnfTree = table[0][n].get(g.start) ?? null;
    return { accepted: Boolean(cnfTree), tree: cnfTree ? this._chart(w) : null, cnfTree };
  }
  _chart(w) {
    const n = w.length;
    const chart = new Map;
    const match = (alt, k, i, j) => {
      if (k === alt.length)
        return i === j ? [] : null;
      const s = alt[k];
      if (!isNT(s)) {
        if (w[i] !== s)
          return null;
        const rest = match(alt, k + 1, i + 1, j);
        return rest && [{ symbol: s }, ...rest];
      }
      for (let m = i;m <= j; m++) {
        const t = chart.get(`${s}|${i}|${m}`);
        if (!t)
          continue;
        const rest = match(alt, k + 1, m, j);
        if (rest)
          return [t, ...rest];
      }
      return null;
    };
    for (let changed = true;changed; ) {
      changed = false;
      for (let len = 0;len <= n; len++)
        for (let i = 0;i + len <= n; i++)
          for (const [A, alts] of this.rules) {
            const key = `${A}|${i}|${i + len}`;
            if (chart.has(key))
              continue;
            for (const alt of alts) {
              const kids = match(alt, 0, i, i + len);
              if (kids) {
                chart.set(key, { symbol: A, children: kids.length ? kids : [{ symbol: "ε" }] });
                changed = true;
                break;
              }
            }
          }
      if (chart.has(`${this.start}|0|${n}`))
        break;
    }
    return chart.get(`${this.start}|0|${n}`) ?? null;
  }
  accepts(word) {
    return this.parse(word).accepted;
  }
  toString() {
    return [...this.rules].map(([A, alts]) => `${A} → ${alts.map((a) => a.length ? a.join(" ") : "ε").join(" | ")}`).join(`
`);
  }
}
var isNT = (s) => /^[A-Z][0-9']*$/.test(s);
function symbols(alt) {
  const s = alt.trim();
  if (EPS2.has(s))
    return [];
  if (/\s/.test(s))
    return s.split(/\s+/).filter((x) => !EPS2.has(x));
  const out = [];
  for (let i = 0;i < s.length; ) {
    const m = /^[A-Z][0-9']*/.exec(s.slice(i));
    if (m) {
      out.push(m[0]);
      i += m[0].length;
    } else if (s[i] === "ε")
      i++;
    else
      out.push(s[i++]);
  }
  return out;
}
var sortWords = (ws) => ws.sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0));
var grammar2 = (x) => x instanceof Grammar2 ? x : new Grammar2(x);
var showTree2 = (t) => t.children ? `${t.symbol}(${t.children.map(showTree2).join(" ")})` : t.symbol;

class PDA2 {
  constructor({ start, accept = [], stackStart = "Z", moves }) {
    this.start = start;
    this.accept = new Set(accept);
    this.stackStart = stackStart;
    this.moves = moves.map(([q, a, X, p, push]) => ({ q, a: EPS2.has(a) ? "" : a, X: EPS2.has(X) ? "" : X, p, push: EPS2.has(push) ? "" : push }));
  }
  run(word, { budget = 1e5 } = {}) {
    const w = String(word);
    const startC = { q: this.start, i: 0, stack: this.stackStart, prev: null, move: null };
    const queue = [startC];
    const seen = new Set;
    let steps = 0;
    while (queue.length) {
      if (++steps > budget)
        return { status: "unresolved", reason: `still searching after ${budget} configurations` };
      const c = queue.shift();
      const key = `${c.q}|${c.i}|${c.stack}`;
      if (seen.has(key))
        continue;
      seen.add(key);
      if (c.i === w.length && this.accept.has(c.q)) {
        const trace = [];
        for (let x = c;x; x = x.prev)
          trace.unshift({ state: x.q, read: w.slice(0, x.i), stack: x.stack || "ε" });
        return { status: "accepted", trace };
      }
      if (c.stack.length > 2 * w.length + 20)
        continue;
      for (const m of this.moves) {
        if (m.q !== c.q)
          continue;
        if (m.a && w[c.i] !== m.a)
          continue;
        if (m.X && c.stack[0] !== m.X)
          continue;
        queue.push({ q: m.p, i: c.i + (m.a ? 1 : 0), stack: m.push + c.stack.slice(m.X ? 1 : 0), prev: c, move: m });
      }
    }
    return { status: "rejected" };
  }
  accepts(word, options) {
    return this.run(word, options).status === "accepted";
  }
}
var pda2 = (spec) => new PDA2(spec);

class TuringMachine2 {
  constructor({ start = "q0", accept = "accept", reject = "reject", blank = "_", delta }) {
    Object.assign(this, { start, accept, reject, blank });
    this.delta = new Map;
    for (const [k, v] of Object.entries(delta)) {
      const [q, a] = k.split(",").map((s) => s.trim());
      if (!["L", "R", "S", "N"].includes(v[2]))
        refuse("bad-machine", `${k}: the move is L, R or S, not ${v[2]}`);
      this.delta.set(`${q},${a}`, { q: v[0], write: v[1], move: v[2] });
    }
  }
  run(input = "", { budget = 1e5, trace = false } = {}) {
    const tape = new Map([...String(input)].map((c, i) => [i, c]));
    let head = 0;
    let q = this.start;
    let steps = 0;
    const log = [];
    const snap = () => {
      const keys = [...tape.keys(), head];
      const lo = Math.min(...keys);
      const hi = Math.max(...keys);
      let s = "";
      for (let i = lo;i <= hi; i++)
        s += i === head ? `[${tape.get(i) ?? this.blank}]` : tape.get(i) ?? this.blank;
      return `${q}: ${s}`;
    };
    for (;; ) {
      if (trace && log.length < 1000)
        log.push(snap());
      if (q === this.accept || q === this.reject)
        break;
      const t = this.delta.get(`${q},${tape.get(head) ?? this.blank}`);
      if (!t)
        break;
      if (steps >= budget)
        return { status: "running", steps, state: q, head, tape: this._contents(tape), trace: trace ? log : undefined };
      tape.set(head, t.write);
      head += t.move === "L" ? -1 : t.move === "R" ? 1 : 0;
      q = t.q;
      steps++;
    }
    const status = q === this.accept ? "accepted" : q === this.reject ? "rejected" : "halted";
    return { status, steps, state: q, head, tape: this._contents(tape), trace: trace ? log : undefined };
  }
  _contents(tape) {
    const keys = [...tape.keys()].filter((k) => tape.get(k) !== this.blank);
    if (!keys.length)
      return "";
    let s = "";
    for (let i = Math.min(...keys);i <= Math.max(...keys); i++)
      s += tape.get(i) ?? this.blank;
    return s;
  }
}
var turing2 = (spec) => new TuringMachine2(spec);
var fn = (arity, name, at) => Object.freeze({ arity, name, at: (...xs) => {
  if (xs.length !== arity)
    refuse("bad-argument", `${name} takes ${arity} argument${arity === 1 ? "" : "s"}`);
  const ys = xs.map((x) => {
    const b = BigInt(x);
    if (b < 0n)
      refuse("bad-argument", "recursive functions take natural numbers");
    return b;
  });
  return at(...ys);
} });
var zero = fn(1, "Z", () => 0n);
var succ = fn(1, "S", (x) => x + 1n);
var proj = (i, n) => {
  if (!(i >= 1 && i <= n))
    refuse("bad-argument", "proj(i, n) needs 1 ≤ i ≤ n");
  return fn(n, `P${i}^${n}`, (...xs) => xs[i - 1]);
};
var compose = (f, gs) => {
  if (gs.length !== f.arity)
    refuse("bad-argument", `${f.name} takes ${f.arity} arguments; ${gs.length} functions given`);
  const n = gs[0].arity;
  if (gs.some((g) => g.arity !== n))
    refuse("bad-argument", "the inner functions must all take the same number of arguments");
  return fn(n, `${f.name}∘(${gs.map((g) => g.name).join(",")})`, (...xs) => f.at(...gs.map((g) => g.at(...xs))));
};
var primrec = (g, h, name) => {
  if (h.arity !== g.arity + 2)
    refuse("bad-argument", `h takes ${g.arity + 2} arguments when g takes ${g.arity}`);
  return fn(g.arity + 1, name ?? `R(${g.name},${h.name})`, (x, ...ys) => {
    let v = g.at(...ys);
    for (let k = 0n;k < x; k++)
      v = h.at(k, v, ...ys);
    return v;
  });
};
var mu = (f, { budget = 1e5 } = {}) => fn(f.arity - 1, `μ(${f.name})`, (...ys) => {
  for (let x = 0n;x < BigInt(budget); x++)
    if (f.at(x, ...ys) === 0n)
      return x;
  return refuse("budget", `no zero found below ${budget}: the search may never end`);
});
var constFn = (c, n) => {
  let f = n === 0 ? null : compose(zero, [proj(1, n)]);
  for (let k = 0;k < c; k++)
    f = compose(succ, [f]);
  return f;
};
var add = primrec(proj(1, 1), compose(succ, [proj(2, 3)]), "add");
var mult = primrec(compose(zero, [proj(1, 1)]), compose(add, [proj(2, 3), proj(3, 3)]), "mult");
var predWithDummy = primrec(compose(zero, [proj(1, 1)]), proj(1, 3));
var pred = compose(predWithDummy, [proj(1, 1), proj(1, 1)]);
var monusRev = primrec(proj(1, 1), compose(pred, [proj(2, 3)]));
var monus = compose(monusRev, [proj(2, 2), proj(1, 2)]);
var powRev = primrec(constFn(1, 1), compose(mult, [proj(2, 3), proj(3, 3)]));
var power = compose(powRev, [proj(2, 2), proj(1, 2)]);
var factWithDummy = primrec(constFn(1, 1), compose(mult, [compose(succ, [proj(1, 3)]), proj(2, 3)]));
var factorial = compose(factWithDummy, [proj(1, 1), proj(1, 1)]);
var named = (f, name) => Object.freeze({ ...f, name });
var recursive2 = Object.freeze({
  zero,
  succ,
  proj,
  compose,
  primrec,
  mu,
  constant: constFn,
  examples: Object.freeze({
    add: named(add, "add"),
    mult: named(mult, "mult"),
    pred: named(pred, "pred"),
    monus: named(monus, "monus"),
    power: named(power, "power"),
    factorial: named(factorial, "factorial")
  })
});
var binaryIncrement2 = () => new TuringMachine2({
  start: "right",
  accept: "done",
  delta: {
    "right,0": ["right", "0", "R"],
    "right,1": ["right", "1", "R"],
    "right,_": ["carry", "_", "L"],
    "carry,1": ["carry", "0", "L"],
    "carry,0": ["done", "1", "S"],
    "carry,_": ["done", "1", "S"]
  }
});
// ../shelf/logic/src/plan.js
var plan2 = Object.freeze([
  {
    phase: 6,
    contents: "Ordinals, cardinals, Peano arithmetic, Gödel numbering",
    estimate: "500"
  },
  {
    phase: 8,
    contents: "Pictures",
    estimate: "500 in graphics"
  }
].map(Object.freeze));
export { LogicError2, Formula2, TRUE2, FALSE2, parse2, formula2, atom2, not2, and2, or2, implies2, iff2, xor2, formulas2, tableBits2, truthTable2, minterms2, maxterms2, countModels2, models2, fromMinterms2, fromMaxterms2, foldConstants2, nnf2, cnf2, dnf2, tseitin2, clauses2, isNnf2, isCnf2, isDnf2, literal2, clause2, resolve2, ResolutionProof2, parseResolution2, checkResolution2, satisfiable2, valid2, entails2, equivalent2, classify2, satisfiableClauses2, minimize2, primeImplicants2, simplify2, ruleSet2, rules2, Proof2, parseProof2, checkProof2, Sequent2, sequent2, calculi2, calculus2, Derivation2, parseDerivation2, checkDerivation2, forces2, proveSequent2, tableauRules2, Tableau2, tableau2, checkTableau2, tableauProof2, prove2, hint2, Term2, isVariableName2, FOFormula2, FTRUE2, FFALSE2, parseFO2, parseTerm2, fo2, fos, foNnf2, prenex2, skolemize2, Structure2, structure2, evaluate2, findModel2, countermodel2, foRules2, parseFOProof2, checkFOProof2, foTableau2, showTableau2, foEntails2, Circuit2, circuit2, circuitsEquivalent2, circuitFrom2, adders2, karnaugh2, categorical2, categoricalText2, syllogism2, validSyllogisms2, ModalFormula2, parseModal2, modal2, Kripke2, kripke2, SYSTEMS2, validOnFrame2, modalValid2, showModalTree2, Automaton2, automaton2, toDFA2, complete2, minimize3, equivalentAutomata2, complement2, product2, parseRegex2, regexToNFA2, toRegex2, Grammar2, grammar2, showTree2, PDA2, pda2, TuringMachine2, turing2, recursive2, binaryIncrement2, plan2, exports_logic };

//# debugId=BCE41C2D0AC664DA64756E2164756E21
//# sourceMappingURL=chunk-236k1veb.js.map
