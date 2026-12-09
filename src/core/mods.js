// Derived-modifier cache. Anything that changes the player's standing modifiers
// (equipping, gaining a trait or power, levelling) emits "mods" on the bus; the
// cache drops and is rebuilt on next read. No manual signature strings.

const cache = new WeakMap();

/** register invalidation on a context's bus (called once per context) */
export function wireMods(ctx) {
  for (const evt of ["mods", "equip", "trait", "level", "load"]) ctx.bus.on(evt, () => cache.delete(ctx), 0);
}

export function invalidateMods(ctx) { cache.delete(ctx); ctx.bus.emit("mods"); }

/**
 * Aggregate modifiers from a list of sources. `build(ctx)` returns sources:
 * [{ mods:{stat:n}, hp, skills:{}, bonus:{dmg, crit, dodge, steal, heal, def, xp, cash, vs:{}, dmgT:{}, resist:{}}, flags:[], resist:{}, def,
 *    weak:{type: extra share of damage taken}, meter:{ pressureDaily (% on daily gain), powerMax, powerDaily, relief (% stronger), erupt (tips over sooner) } }]
 */
export function mods(ctx, build) {
  let m = cache.get(ctx);
  if (m) return m;
  m = { stats: {}, skills: {}, hp: 0, dmg: 0, crit: 0, dodge: 0, steal: 0, heal: 0, def: 0, xp: 0, cash: 0, vs: {}, dmgT: {}, resist: {}, weak: {}, flags: {}, meter: { pressureDaily: 0, powerMax: 0, powerDaily: 0, relief: 0, erupt: 0 } };
  const add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
  for (const src of build(ctx)) {
    if (!src) continue;
    for (const k in src.mods || {}) add(m.stats, k, src.mods[k]);
    for (const k in src.skills || {}) add(m.skills, k, src.skills[k]);
    if (src.hp) m.hp += src.hp;
    if (src.def) m.def += src.def;
    for (const k in src.resist || {}) add(m.resist, k, src.resist[k]);
    for (const k in src.weak || {}) add(m.weak, k, src.weak[k]);
    for (const f of src.flags || []) m.flags[f] = true;
    const b = src.bonus || {};
    for (const k of ["dmg", "crit", "dodge", "steal", "heal", "def", "xp", "cash"]) if (b[k]) m[k] += b[k];
    for (const k in b.vs || {}) add(m.vs, k, b.vs[k]);
    for (const k in b.dmgT || {}) add(m.dmgT, k, b.dmgT[k]);
    for (const k in b.resist || {}) add(m.resist, k, b.resist[k]);
    for (const k in src.meter || {}) if (k in m.meter) m.meter[k] += src.meter[k];
  }
  cache.set(ctx, m);
  return m;
}
