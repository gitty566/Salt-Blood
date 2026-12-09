// World generation and the tick scheduler. Every system registers on the bus;
// time only moves through advanceTime(), which emits slot/day/week/month/year.

import { wireMods } from "../core/mods.js";
import { blankState, makeContext } from "../core/state.js";
import { advance } from "../core/clock.js";
import { DATA } from "../data/index.js";
import { initFaction, factionsWeek } from "./factions.js";
import { districtsDay } from "./districts.js";
import { createNPC, npcsDay, npcsWeek, npcsYear, populationWeek, setLeader, succession } from "./npcs.js";
import { relate } from "./relations.js";
import { veilDay } from "./veil.js";
import { planWeek, opsDay } from "./operations.js";
import { initThreats, threatsDay, threatsWeek } from "./threats.js";
import { onEvent, rumorsDay } from "./rumors.js";
import { pairKey } from "../core/state.js";
import { F, membersOf, alive } from "./util.js";
import { registerWorldFx } from "./effects.js";

/** build a brand-new world from a seed */
export function createWorld(seed, opts = {}) {
  const S = blankState(seed);
  const ctx = makeContext(S, DATA, opts);
  const gen = ctx.rng; // world generation uses the main stream; deterministic per seed
  const { CITIES, FACTIONS, FACTION_IDS, STANCES, PRESENCE, LEADERS } = DATA;
  S.time.moonOff = gen.int(0, 23);

  // cities & districts
  for (const cid in CITIES) {
    const C = CITIES[cid];
    S.world.cities[cid] = { id: cid, n: C.n, districts: [] };
    for (const did in C.districts) {
      const src = C.districts[did];
      const id = `${cid}.${did}`;
      S.world.cities[cid].districts.push(id);
      S.world.districts[id] = {
        id, key: did, city: cid, n: src.n,
        control: { ...src.control }, pros: src.pros, danger: src.danger, strain: src.strain, bal: { ...src.bal },
        base: { pros: src.pros, danger: src.danger, bal: { ...src.bal } },
        adj: src.adj.slice(), places: src.places.map((p) => ({ ...p })),
        strainBy: {}, guard: {}, hit: {}, heat: 0, boom: 0, veilLevel: null,
      };
    }
  }

  // seats: a faction's starting stronghold in each city is hard to take
  for (const cid in S.world.cities) {
    const best = {};
    for (const id of S.world.cities[cid].districts) for (const [f, v] of Object.entries(S.world.districts[id].control)) if (v >= 30 && (!best[f] || v > best[f][1])) best[f] = [id, v];
    for (const f in best) S.world.districts[best[f][0]].seat = f;
  }

  // factions & stances
  for (const f of FACTION_IDS) S.world.factions[f] = initFaction(ctx, f);
  for (const [a, b, type] of STANCES) S.world.stances[pairKey(a, b)] = { type, tension: type === "war" ? 30 : type === "rival" ? 15 : 0, since: -gen.int(30, 900), exhaustion: 0 };

  // seeded leaders
  for (const L of LEADERS) {
    const n = createNPC(ctx, { city: L.city, fac: L.fac, lineage: L.lineage, district: `${L.city}.${L.district}`, rank: 3, age: L.age, trueAge: L.trueAge, name: L.name, sex: L.sex, note: L.note });
    n.might = Math.round(n.might * 1.5 * 100) / 100;
    const fac = F(ctx, L.fac);
    if (!fac.leader) setLeader(ctx, L.fac, n, "seed");
    fac.heads[L.city] ||= n.id;
  }

  // members, by presence weight and territory
  for (const [f, city, w] of PRESENCE) {
    const terr = S.world.cities[city].districts.reduce((a, id) => a + (S.world.districts[id].control[f] || 0), 0);
    const count = Math.round(1 + w * 1.6 + terr / 28 + gen.range(-0.5, 1.5)) - (FACTIONS[f].rare ? 3 : 0);
    const have = membersOf(ctx, f, city).length;
    for (let i = have; i < Math.max(1, count); i++) {
      const rank = i === 0 && !F(ctx, f).heads[city] ? 2 : gen.chance(0.12) ? 2 : gen.chance(0.3) ? 1 : 0;
      const n = createNPC(ctx, { city, fac: f, rank });
      if (!F(ctx, f).heads[city]) F(ctx, f).heads[city] = n.id;
    }
  }
  for (const f of FACTION_IDS) if (!F(ctx, f).leader) succession(ctx, f);

  // unaffiliated locals: drifters, the newly made, the uninvolved
  for (const city of DATA.CITY_IDS) for (let i = 0; i < 10; i++) createNPC(ctx, { city });

  // an initial web of relationships
  seedRelations(ctx);
  initThreats(ctx);
  S.world.chronicle.length = 0;
  S.world.stats.born = 0;
  registerSystems(ctx);
  return ctx;
}

function seedRelations(ctx) {
  const { rng } = ctx;
  const all = Object.values(ctx.S.world.npcs);
  for (const n of all) {
    // within a faction: packs, sire lines, mentors
    const mates = all.filter((m) => m !== n && m.fac && m.fac === n.fac && m.city === n.city);
    for (let i = 0; i < 2 && mates.length; i++) {
      const m = rng.pick(mates);
      const t = n.kind === "werewolf" && m.kind === "werewolf" ? "pack" : n.kind === "vampire" && m.kind === "vampire" && m.rank > n.rank ? "sire" : m.rank > n.rank ? "mentor" : rng.chance(0.3) ? "rival" : "friend";
      relate(ctx, m.rank > n.rank ? m.id : n.id, m.rank > n.rank ? n.id : m.id, t, rng.int(30, 80));
    }
    // family, lovers, old grudges across lines
    const locals = all.filter((m) => m !== n && m.city === n.city);
    if (rng.chance(0.12)) { const m = rng.pick(locals); if (m) relate(ctx, n.id, m.id, "kin", rng.int(40, 90)); }
    if (rng.chance(0.1)) { const m = rng.pick(locals); if (m) relate(ctx, n.id, m.id, "lover", rng.int(40, 90)); }
    if (rng.chance(0.08)) { const m = rng.pick(locals); if (m) relate(ctx, n.id, m.id, "grudge", rng.int(30, 70)); }
  }
}

/** wire every simulation system onto the bus (also called after loading a save) */
export function registerSystems(ctx) {
  registerWorldFx();
  wireMods(ctx);
  const { bus } = ctx;
  bus.on("event", (e) => onEvent(ctx, e), 10);
  bus.on("leaderDied", (n) => { if (F(ctx, n.fac)?.leader === n.id) succession(ctx, n.fac); }, 10);
  // daily order matters: npcs live, ops resolve, threats move, districts settle, the veil reacts
  bus.on("day", () => npcsDay(ctx), 10);
  bus.on("day", () => opsDay(ctx), 20);
  bus.on("day", () => threatsDay(ctx), 30);
  bus.on("day", () => districtsDay(ctx), 40);
  bus.on("day", () => veilDay(ctx), 50);
  bus.on("day", () => rumorsDay(ctx), 60);
  bus.on("week", () => factionsWeek(ctx), 10);
  bus.on("week", () => npcsWeek(ctx), 20);
  bus.on("week", () => threatsWeek(ctx), 30);
  bus.on("week", () => populationWeek(ctx), 40);
  bus.on("week", () => planWeek(ctx), 50);
  bus.on("year", () => npcsYear(ctx), 10);
}

/** advance n slots, firing every boundary event in order */
export function advanceTime(ctx, slots = 1) {
  for (let i = 0; i < slots; i++) {
    const crossed = advance(ctx.S.time, 1);
    for (const evt of crossed) ctx.bus.emit(evt, ctx);
  }
}
export const runDays = (ctx, days) => advanceTime(ctx, days * 5);

/** rebuild a context around a loaded state */
export function resumeWorld(S, opts = {}) {
  const ctx = makeContext(S, DATA, opts);
  registerSystems(ctx);
  return ctx;
}

/** headline numbers, for the sim lab and tests */
export function snapshot(ctx) {
  const { S, data } = ctx;
  const out = { day: S.time.day, factions: {}, pop: {}, strain: {}, threats: {} };
  for (const f of data.FACTION_IDS) {
    const terr = Object.values(S.world.districts).reduce((a, d) => a + (d.control[f] || 0), 0);
    out.factions[f] = { alive: F(ctx, f).alive, terr: Math.round(terr), members: membersOf(ctx, f).length, wealth: Math.round(F(ctx, f).res.wealth), morale: Math.round(F(ctx, f).morale) };
  }
  for (const c of data.CITY_IDS) {
    out.pop[c] = Object.values(S.world.npcs).filter((n) => alive(n) && n.city === c).length;
    const ds = S.world.cities[c].districts.map((id) => S.world.districts[id]);
    out.strain[c] = Math.round(ds.reduce((a, d) => a + d.strain, 0) / ds.length);
  }
  for (const id in S.world.threats) out.threats[id] = S.world.threats[id].active ? Math.round(S.world.threats[id].stage) : "-";
  return out;
}
