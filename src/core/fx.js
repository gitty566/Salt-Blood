// Effects as data. Content (storylets, ops, rites) returns lists like
//   [{ fx: "control", d: "sm_quarter", f: "freeblood", v: 5 }, { fx: "strain", d: "$d", v: 8 }]
// and applyFx runs them through registered handlers. Strings starting with "$"
// are resolved from the scope (e.g. "$d" -> scope.d), so one effect list can be
// reused across districts, factions and NPCs.

const HANDLERS = new Map();

export function registerFx(name, fn) {
  if (HANDLERS.has(name)) throw new Error(`fx "${name}" registered twice`);
  HANDLERS.set(name, fn);
}
export const hasFx = (name) => HANDLERS.has(name);

function resolve(v, scope) {
  if (typeof v === "string" && v.startsWith("$")) {
    const key = v.slice(1);
    if (!(key in scope)) throw new Error(`fx scope has no "${key}"`);
    return scope[key];
  }
  return v;
}

/** apply a list of effects; returns the list of resolved effects that ran */
export function applyFx(ctx, list, scope = {}) {
  const ran = [];
  for (const raw of list || []) {
    if (!raw) continue;
    const h = HANDLERS.get(raw.fx);
    if (!h) throw new Error(`unknown fx "${raw.fx}"`);
    const e = {};
    for (const k in raw) e[k] = resolve(raw[k], scope);
    if (e.p != null && !ctx.rng.chance(e.p)) continue; // optional probability
    h(ctx, e, scope, list);
    ran.push(e);
  }
  return ran;
}

/** test helper */
export function _clearFx() { HANDLERS.clear(); }
