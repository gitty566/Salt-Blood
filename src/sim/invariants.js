// Structural invariants of world state, used by tests and the Sim Lab.

export function checkInvariants(ctx, label = "") {
  const fails = [];
  const { S } = ctx;
  const bad = (v) => typeof v !== "number" || !Number.isFinite(v);
  for (const d of Object.values(S.world.districts)) {
    const tot = Object.values(d.control).reduce((a, b) => a + b, 0);
    if (tot > 100.001) fails.push(`${d.id} control total ${tot.toFixed(2)} > 100`);
    for (const [f, v] of Object.entries(d.control)) if (bad(v) || v < 0) fails.push(`${d.id} control[${f}]=${v}`);
    for (const k of ["pros", "danger", "strain"]) if (bad(d[k])) fails.push(`${d.id}.${k}=${d[k]}`);
    for (const k of ["h", "s", "w"]) if (bad(d.bal[k])) fails.push(`${d.id}.bal.${k}=${d.bal[k]}`);
  }
  for (const f of Object.values(S.world.factions)) {
    for (const k in f.res) if (bad(f.res[k])) fails.push(`${f.id}.res.${k}=${f.res[k]}`);
    if (bad(f.morale)) fails.push(`${f.id}.morale=${f.morale}`);
  }
  for (const n of Object.values(S.world.npcs)) {
    if (bad(n.might)) fails.push(`${n.id}.might=${n.might}`);
    for (const k in n.drives) if (bad(n.drives[k])) fails.push(`${n.id}.drives.${k}`);
    if (n.op && !S.world.ops[n.op]) fails.push(`${n.id} on missing op ${n.op}`);
  }
  for (const s of Object.values(S.world.stances)) if (bad(s.tension) || bad(s.exhaustion)) fails.push(`stance NaN`);
  return fails.map((x) => `${label}${x}`);
}
