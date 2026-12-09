// Threats (lore bible §7): entities with an agenda, a lair, minions and a clock.
// They spread, kill and tilt districts toward their Pressure. Factions that oppose
// that Pressure hunt them (operations.js "hunt"). At 100 the threat climaxes.

import { clamp } from "../core/state.js";
import { D, N, F, record, today, alive, npcs, membersOf, facName, dName } from "./util.js";
import { createNPC, killNPC, woundNPC } from "./npcs.js";
import { raiseStrain, lowerStrain } from "./veil.js";
import { pushBalance } from "./districts.js";

const MAX_ACTIVE = 3;

export function initThreats(ctx) {
  const { THREATS } = ctx.data;
  for (const id in THREATS) {
    const T = THREATS[id];
    ctx.S.world.threats[id] = {
      id, active: !!T.active, stage: T.active ? ctx.rng.int(8, 22) : 0, lair: `${T.city}.${T.lair}`, city: T.city,
      sleepUntil: T.active ? 0 : ctx.rng.int(40, 400), defeated: 0, climaxed: 0, lastSpread: 0, wokeDay: T.active ? 0 : null,
    };
    if (T.active) spawnMinions(ctx, ctx.S.world.threats[id], 2);
  }
}

export const activeThreatsIn = (ctx, city) => Object.values(ctx.S.world.threats).filter((t) => t.active && t.city === city);
export const minionsOf = (ctx, th) => npcs(ctx, (n) => alive(n) && n.threat === th.id);

function spawnMinions(ctx, th, count) {
  const T = ctx.data.THREATS[th.id];
  for (let i = 0; i < count; i++) {
    const n = createNPC(ctx, { city: th.city, lineage: T.lineage, district: th.lair, threat: th.id });
    n.might = Math.round(n.might * 1.2 * 100) / 100;
    n.drives.loyalty = 1;
  }
}

export function threatsDay(ctx) {
  const { rng, data } = ctx;
  for (const id in ctx.S.world.threats) {
    const th = ctx.S.world.threats[id];
    const T = data.THREATS[id];
    if (!th.active) continue;
    const minions = minionsOf(ctx, th);
    th.stage = clamp(th.stage + T.rate * (0.55 + minions.length * 0.15) * rng.range(0.5, 1.5) * 0.5, 0, 100);
    // the threat acts: a victim, a spreading stain
    if (rng.chance(0.14 + th.stage / 400)) spread(ctx, th, minions);
    if (th.stage >= 100) climax(ctx, th);
  }
}

function spread(ctx, th, minions) {
  const { rng, data } = ctx;
  const T = data.THREATS[th.id];
  const lair = D(ctx, th.lair);
  const dId = rng.chance(0.6) ? th.lair : `${th.city}.${rng.pick(lair.adj)}`;
  const d = D(ctx, dId);
  pushBalance(d, T.pressure, 2 + th.stage / 25);
  raiseStrain(ctx, dId, rng.range(1, 4));
  d.heat = (d.heat || 0) + 2;
  th.lastSpread = today(ctx);
  const prey = npcs(ctx, (n) => alive(n) && n.status === "ok" && n.city === th.city && n.home === dId && !n.threat && !n.leader);
  if (prey.length && rng.chance(0.15 + th.stage / 320)) {
    const v = rng.pick(prey);
    const killer = rng.pick(minions);
    killNPC(ctx, v, `was taken by ${T.n}`, killer?.id || null, { vis: 0.7 });
  } else {
    record(ctx, { t: "omen", city: th.city, d: dId, text: omen(ctx, th, d), vis: 0.6, data: { threat: th.id } });
  }
  if (minions.length < 2 + Math.floor(th.stage / 25) && rng.chance(0.25)) spawnMinions(ctx, th, 1);
}

function omen(ctx, th, d) {
  const lines = {
    abyssal_tide: [`Cattle are going missing near ${d.n}, and the feed at the co-op smells of brine.`, `Somebody in ${d.n} has started eating with both hands and doesn't stop.`],
    rootless: [`Children in ${d.n} are drawing the same woman, over and over.`, `A tomb in ${d.n} was found open, and the bones inside were gone.`],
    crusade: [`Bat-shapes over ${d.n} at dusk. Wardens are walking in pairs now.`, `A practitioner in ${d.n} woke up with a red sigil carved on her door.`],
    first_mother: [`Something new is in the woods near ${d.n}. It doesn't have a name yet.`, `Hunters say the tracks near ${d.n} belong to no animal in any book.`],
    voidtail: [`Half of ${d.n} lost four hours yesterday, and nobody can say where they went.`, `A fox with too many tails was seen on the road through ${d.n}.`],
    sleeper: [`The ground under ${d.n} hums at night. The vampires there have stopped sleeping.`, `Another vampire in ${d.n} was found dried to paper.`],
    antlered_hunt: [`Horns over ${d.n} after midnight. Nobody who went out to look came back.`, `Hoofprints of frost along the walls in ${d.n}.`],
    unremembering: [`There is an empty chair in a classroom in ${d.n}, and nobody remembers who sat there.`, `A house in ${d.n} stands empty. The neighbors insist it always has.`],
  }[th.id] || [`Something is wrong in ${d.n}.`];
  return ctx.rng.pick(lines);
}

/** a coalition hunting op against a threat */
export function huntThreat(ctx, op, atk) {
  const { rng, data } = ctx;
  const th = ctx.S.world.threats[op.target.slice(7)];
  if (!th?.active) return false;
  const T = data.THREATS[th.id];
  const minions = minionsOf(ctx, th);
  const def = minions.reduce((a, n) => a + n.might, 0) * 0.8 + 2 + th.stage / 30;
  raiseStrain(ctx, op.d, rng.range(2, 5), op.fac);
  if (atk > def) {
    // kill a minion, push the clock back
    const m = rng.pick(minions);
    if (m) killNPC(ctx, m, `was destroyed by ${facName(ctx, op.fac)}`, op.crew[0], { vis: 0.5 });
    th.stage = clamp(th.stage - rng.range(8, 16), 0, 100);
    F(ctx, op.fac).week.won++;
    F(ctx, op.fac).morale = clamp(F(ctx, op.fac).morale + 3, 0, 100);
    // with the minions thinned and the clock low, the boss can be cornered
    if (minionsOf(ctx, th).length <= 1 && th.stage < 45) {
      const bossWins = T.might * rng.range(0.7, 1.3) > atk * rng.range(0.8, 1.6);
      if (!bossWins) return defeat(ctx, th, op);
      const victim = N(ctx, rng.pick(op.crew));
      if (victim) killNPC(ctx, victim, `died facing ${T.boss}`, null, { byFac: null, vis: 0.6 });
    }
    record(ctx, { t: "hunt", city: op.city, d: op.d, facs: [op.fac], npcs: op.crew, text: `${facName(ctx, op.fac)} struck at ${T.n} in ${dName(ctx, op.d)} and drew blood.`, vis: 0.5, data: { threat: th.id, ok: true } });
    return true;
  }
  for (const c of op.crew) if (rng.chance(0.25)) { const n = N(ctx, c); if (rng.chance(0.2)) killNPC(ctx, n, `was killed hunting ${T.n}`, rng.pick(minions)?.id || null, { vis: 0.5 }); else woundNPC(ctx, n, rng.int(5, 15)); }
  F(ctx, op.fac).week.lost++;
  record(ctx, { t: "hunt", city: op.city, d: op.d, facs: [op.fac], npcs: op.crew, text: `A hunt by ${facName(ctx, op.fac)} against ${T.n} went wrong in ${dName(ctx, op.d)}.`, vis: 0.5, data: { threat: th.id, ok: false } });
  return false;
}

function defeat(ctx, th, op) { return endThreat(ctx, th, { fac: op.fac, crew: op.crew }); }

/** a threat's boss is destroyed (by a faction's hunt, or by the player: by = "you") */
export function endThreat(ctx, th, { fac = null, crew = [], by = null } = {}) {
  const T = ctx.data.THREATS[th.id];
  th.active = false; th.defeated++; th.stage = 0; th.sleepUntil = today(ctx) + ctx.rng.int(200, 500);
  for (const m of minionsOf(ctx, th)) killNPC(ctx, m, `fell when ${T.boss} was destroyed`, null, { vis: 0.2 });
  lowerStrain(ctx, th.lair, 15);
  if (fac) {
    const F_ = F(ctx, fac);
    F_.morale = clamp(F_.morale + 20, 0, 100);
    F_.res.lore = clamp(F_.res.lore + 10, 0, 100);
  }
  const who = by === "you" ? ctx.S.player?.name || "A stranger" : facName(ctx, fac);
  record(ctx, { t: "threat_end", city: th.city, d: th.lair, facs: fac ? [fac] : [], npcs: crew, text: `${T.boss} is destroyed. ${who} ended ${T.n}, for now.`, vis: 1, major: true, data: { threat: th.id } });
  return true;
}

function climax(ctx, th) {
  const { rng, data } = ctx;
  const T = data.THREATS[th.id];
  record(ctx, { t: "threat_climax", city: th.city, d: th.lair, text: T.climax, vis: 1, major: true, data: { threat: th.id } });
  th.climaxed++;
  const ds = [th.lair, ...D(ctx, th.lair).adj.map((a) => `${th.city}.${a}`)];
  for (const id of ds) {
    const d = D(ctx, id);
    pushBalance(d, T.pressure, 25);
    raiseStrain(ctx, id, rng.range(15, 30));
    for (const f in d.control) if (data.FACTIONS[f].opposes.includes(T.pressure)) d.control[f] *= 0.5;
    d.pros = clamp(d.pros - 15, 0, 100);
  }
  const victims = npcs(ctx, (n) => alive(n) && n.city === th.city && !n.threat && ds.includes(n.home));
  for (const v of victims) if (rng.chance(0.18)) killNPC(ctx, v, `died the night ${T.n} came to its height`, null, { vis: 0.4 });
  // after its height it withdraws, gorged, to rest and grow again
  th.active = false; th.stage = 0; th.sleepUntil = today(ctx) + rng.int(120, 300);
  for (const m of minionsOf(ctx, th)) { m.status = "gone"; m.goneDay = today(ctx); }
}

export function threatsWeek(ctx) {
  const { rng, data } = ctx;
  const all = Object.values(ctx.S.world.threats);
  const activeN = all.filter((t) => t.active).length;
  if (activeN >= MAX_ACTIVE) return;
  const sleepers = all.filter((t) => !t.active && t.sleepUntil <= today(ctx));
  const th = rng.pick(sleepers);
  if (!th || !rng.chance(activeN === 0 ? 0.5 : 0.12)) return;
  const T = data.THREATS[th.id];
  th.active = true; th.stage = rng.int(5, 15); th.wokeDay = today(ctx);
  spawnMinions(ctx, th, 2);
  record(ctx, { t: "threat_wake", city: th.city, d: th.lair, text: `${T.n}: ${T.d}`, vis: 0.7, major: true, data: { threat: th.id } });
}
