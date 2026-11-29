import {
  rixString,
  fromRix
} from "./chunk-e4ct7nvv.js";

// ../rix-bridge/src/host.js
function options(value, names = []) {
  if (!value || value.type !== "map")
    return {};
  const out = {};
  for (const [key, entry] of value.entries) {
    const name = names.find((n) => n.toLowerCase() === String(key).toLowerCase()) ?? key;
    const v = fromRix(entry);
    out[name] = v && typeof v === "object" && "numerator" in v && v.denominator === 1n ? Number(v.numerator) : v;
  }
  return out;
}
function tagged(value, typeName) {
  if (!(value._ext instanceof Map))
    value._ext = new Map;
  value._ext.set("__type", rixString(typeName));
  return value;
}
function carry(value, key, object) {
  Object.defineProperty(value, key, { value: object, enumerable: false });
  return value;
}

export { options, tagged, carry };

//# debugId=9C708402775DC20664756E2164756E21
//# sourceMappingURL=chunk-jxr9v655.js.map
