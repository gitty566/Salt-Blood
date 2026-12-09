#!/usr/bin/env node
// Headless Sim Lab: run the living world for N seeds x D days, check invariants,
// and print how faction power moves. Exit code 1 if any invariant fails.
//   node tools/sim-lab.mjs [--seeds 20] [--days 730] [--seed abc] [--log] [--quiet]

import { createWorld, runDays, snapshot } from "../src/sim/world.js";
import { serialize, deserialize } from "../src/core/save.js";
import { checkInvariants } from "../src/sim/invariants.js";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes(`--${k}`);
const SEEDS = +arg("seeds", 20), DAYS = +arg("days", 730), ONE = arg("seed", null);
const QUIET = flag("quiet"), LOG = flag("log");

function runSeed(seed) {
  const ctx = createWorld(seed, LOG ? { log: (e) => e.major && console.log(`  d${e.day} [${e.t}] ${e.text}`) } : {});
  const start = snapshot(ctx);
  const fails = [];
  const opsByFac = {};
  ctx.bus.on("opStart", (op) => { opsByFac[op.fac] = (opsByFac[op.fac] || 0) + 1; });
  let year1 = null;
  for (let day = 0; day < DAYS; day += 30) {
    runDays(ctx, Math.min(30, DAYS - day));
    fails.push(...checkInvariants(ctx, `[${seed} d${ctx.S.time.day}] `));
    if (!year1 && ctx.S.time.day >= 365) year1 = snapshot(ctx);
  }
  const end = snapshot(ctx);
  const st = ctx.S.world.stats;
  // ---- behavioral invariants ----
  const totalCtl = Object.values(end.factions).reduce((a, f) => a + f.terr, 0) || 1;
  for (const [f, v] of Object.entries(end.factions)) {
    if (v.terr / totalCtl > 0.4) fails.push(`[${seed}] ${f} holds ${(100 * v.terr / totalCtl).toFixed(0)}% of all territory`);
  }
  const aliveN = Object.values(end.factions).filter((f) => f.alive).length;
  if (aliveN < 16) fails.push(`[${seed}] only ${aliveN} factions alive`);
  if (st.wars < 1) fails.push(`[${seed}] no new war started`);
  if (st.peaces < 1) fails.push(`[${seed}] no war ended`);
  for (const f of ctx.data.FACTION_IDS) if (!opsByFac[f] && !ctx.data.FACTIONS[f].rare) fails.push(`[${seed}] ${f} never ran an operation`);
  for (const [c, p] of Object.entries(end.pop)) if (p < 30 || p > 110) fails.push(`[${seed}] ${c} population ${p}`);
  // replacement only has to keep up when a city is actually shrinking
  if (st.born < st.deaths * 0.4 && Object.values(end.pop).some((v) => v < 42)) fails.push(`[${seed}] births ${st.born} vs deaths ${st.deaths} while a city shrinks`);
  // world must actually move: total control shifted between start and end
  let moved = 0;
  for (const f in start.factions) moved += Math.abs(end.factions[f].terr - start.factions[f].terr);
  if (moved < 150) fails.push(`[${seed}] world barely moved (${moved.toFixed(0)} control shifted)`);
  // save round-trip mid-run stays identical
  const j1 = serialize(ctx); const j2 = JSON.stringify(deserialize(j1));
  if (j1 !== j2) fails.push(`[${seed}] save round-trip mismatch`);
  return { seed, start, year1, end, st, fails, opsByFac, moved, chronicle: ctx.S.world.chronicle.length, saveKB: Math.round(j1.length / 1024) };
}

const seeds = ONE ? [ONE] : Array.from({ length: SEEDS }, (_, i) => `lab-${i + 1}`);
const t0 = Date.now();
const results = seeds.map((s) => { const r = runSeed(s); if (!QUIET) process.stdout.write(r.fails.length ? "x" : "."); return r; });
const ms = Date.now() - t0;
console.log(`\n\nSim Lab: ${seeds.length} seed(s) x ${DAYS} days in ${(ms / 1000).toFixed(1)}s (${(ms / seeds.length / DAYS * 1000).toFixed(0)}µs/day)\n`);

// faction table: average territory start -> year1 -> end, ops, alive rate
const F = Object.keys(results[0].start.factions);
const avg = (fn) => results.reduce((a, r) => a + fn(r), 0) / results.length;
console.log("faction        terr0  terr1y  terrEnd  min..max  members  ops/yr  alive");
for (const f of F) {
  const ends = results.map((r) => r.end.factions[f].terr);
  console.log(
    f.padEnd(14),
    String(Math.round(avg((r) => r.start.factions[f].terr))).padStart(5),
    String(Math.round(avg((r) => (r.year1 || r.end).factions[f].terr))).padStart(7),
    String(Math.round(avg((r) => r.end.factions[f].terr))).padStart(8),
    `${Math.min(...ends)}..${Math.max(...ends)}`.padStart(9),
    String(Math.round(avg((r) => r.end.factions[f].members))).padStart(8),
    String(Math.round(avg((r) => (r.opsByFac[f] || 0) / (DAYS / 365)))).padStart(7),
    `${Math.round(100 * avg((r) => (r.end.factions[f].alive ? 1 : 0)))}%`.padStart(6),
  );
}
const S = (k) => avg((r) => r.st[k]).toFixed(1);
console.log(`\nper run: wars ${S("wars")} · peaces ${S("peaces")} · deaths ${S("deaths")} · born ${S("born")} · ops ${S("opsDone")} (${(100 * avg((r) => r.st.opsWon / Math.max(1, r.st.opsDone))).toFixed(0)}% won) · sanctions ${S("sanctions")} · breaches ${S("breaches")}`);
console.log(`end pop: ${F.length ? Object.keys(results[0].end.pop).map((c) => `${c} ${Math.round(avg((r) => r.end.pop[c]))}`).join(" · ") : ""}`);
console.log(`end strain: ${Object.keys(results[0].end.strain).map((c) => `${c} ${Math.round(avg((r) => r.end.strain[c]))}`).join(" · ")}`);
console.log(`control moved: ${Math.round(avg((r) => r.moved))} · save size ${Math.round(avg((r) => r.saveKB))} KB`);

const fails = results.flatMap((r) => r.fails);
if (fails.length) {
  console.log(`\nINVARIANT FAILURES (${fails.length}):`);
  const counts = {};
  for (const f of fails) { const k = f.replace(/^\[[^\]]+\] /, "").replace(/\d+(\.\d+)?/g, "#"); counts[k] = (counts[k] || 0) + 1; }
  for (const [k, c] of Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`  ${String(c).padStart(3)}x  ${k}`);
  process.exit(1);
}
console.log("\nAll invariants hold.");
