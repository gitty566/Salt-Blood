// Work for the street factions. The crime organizations are ordinary factions
// in the simulation, so their jobs move the world: rackets take ground, hits kill
// real people in rival crews, sit-downs cool feuds. Heat is police attention;
// let it run high and you'll be picked up.

import { N, F, D, today, active, npcs, hostile, ctl, facName, addTension } from "../sim/util.js";
import { shiftControl } from "../sim/districts.js";
import { whereIs } from "../sim/npcs.js";
import { startCombat } from "./combat.js";
import { stir } from "./becoming.js";
import { P, check, odds, money, deed, journal, tally, meter, standing, here } from "./character.js";

export const crimeFacs = (ctx) => ctx.data.FACTION_IDS.filter((f) => ctx.data.FACTIONS[f].crime && F(ctx, f).alive);

/** which crime faction would give you work here, if any */
export function crimeBoss(ctx) {
  const p = P(ctx), d = here(ctx).d;
  if (p.fac && ctx.data.FACTIONS[p.fac].crime) return ctl(d, p.fac) >= 5 || ["social", "work", "public"].includes(here(ctx).place.use) ? p.fac : null;
  return crimeFacs(ctx).filter((f) => ctl(d, f) >= 10 && standing(ctx, f) >= 15).sort((a, b) => ctl(d, b) - ctl(d, a))[0] || null;
}

export function crimeAvail(ctx, jobId) {
  const J = ctx.data.CRIME_JOBS[jobId], p = P(ctx);
  if (!J) return "No such job.";
  const f = crimeBoss(ctx);
  if (!f) return "Nobody here is offering that kind of work.";
  const rank = p.fac === f ? p.rank : 0;
  if (J.rank > rank) return `${facName(ctx, f)} don't trust you with that yet.`;
  if (J.minStanding && standing(ctx, f) < J.minStanding) return `${facName(ctx, f)} need to know you better first.`;
  if (J.night && ctx.S.time.slot < 3) return "That's night work.";
  if (J.party && p.party.length < J.party) return "You can't do this alone.";
  if (J.fight === "rival" && !rivalTarget(ctx, f)) return "There's nobody worth hitting right now.";
  return true;
}

function rivalTarget(ctx, f) {
  const p = P(ctx);
  const pool = npcs(ctx, (n) => active(n) && n.city === p.city && n.fac && n.fac !== p.fac && ctx.data.FACTIONS[n.fac].crime && hostile(ctx, f, n.fac) && !n.leader);
  return pool.sort((a, b) => a.rank - b.rank)[0] || null;
}

/** best odds among a job's check options */
export function crimeOdds(ctx, J) {
  if (!J.check) return null;
  return Math.max(...J.check.map(([s, k]) => odds(ctx, { stat: s, skill: k, dc: J.dc })));
}

export function crimeJob(ctx, jobId) {
  const J = ctx.data.CRIME_JOBS[jobId], p = P(ctx), f = crimeBoss(ctx), h = here(ctx);
  const pay = () => money(ctx, ctx.rng.int(J.pay[0], J.pay[1]));
  if (J.fight) {
    const tgt = J.fight === "rival" ? rivalTarget(ctx, f) : null;
    if (tgt) { const loc = whereIs(ctx, tgt); if (loc) p.loc = loc.endsWith("/*") ? `${loc.split("/")[0]}/${D(ctx, loc.split("/")[0]).places[0].id}` : loc; }
    startCombat(ctx, { foes: [tgt ? { npc: tgt.id } : { tpl: J.fight }], why: `${J.n} for ${facName(ctx, f)}`, lethal: J.fight === "rival", tag: { crime: jobId, fac: f } });
    return { text: tgt ? `${facName(ctx, f)} give you a name: ${tgt.name} of ${facName(ctx, tgt.fac)}.` : "You go to deliver the message.", combat: true };
  }
  // best of the job's check options
  const [s, k] = J.check.slice().sort((a, b) => odds(ctx, { stat: b[0], skill: b[1], dc: J.dc }) - odds(ctx, { stat: a[0], skill: a[1], dc: J.dc }))[0];
  const r = check(ctx, { stat: s, skill: k, dc: J.dc });
  if (r.ok) {
    const got = pay();
    finish(ctx, J, f, h.dId);
    return { text: `${J.n}: it goes clean. +$${got}.` };
  }
  heat(ctx, Math.max(2, J.heat));
  if (J.arrest && ctx.rng.chance(J.arrest)) { arrest(ctx, "picked up with the package"); return { text: "Blue lights in the mirror. The package is evidence now." }; }
  if (J.fail) {
    startCombat(ctx, { foes: [{ tpl: J.fail }], why: `${J.n} went wrong`, lethal: false, deadly: false, tag: { crime: jobId, fac: f, failed: true } });
    return { text: "It goes wrong, fast.", combat: true };
  }
  deed(ctx, f, -2, `Botched a job: ${J.n.toLowerCase()}`, { spread: false });
  return { text: `${J.n}: it doesn't come together. ${facName(ctx, f)} are not impressed.` };
}

/** a job that worked: standing, heat, the conscience, and the world */
function finish(ctx, J, f, dId) {
  deed(ctx, f, J.resp, J.n);
  heat(ctx, J.heat);
  if (J.moral) meter(ctx, "moral", -J.moral);
  tally(ctx, "crimes");
  stir(ctx, 8 + J.resp * 2, J.moral ? { appetite: 1, ruin: 1, veil: 1 } : { appetite: 1, veil: 1, word: 1 });
  if (J.control) shiftControl(ctx, dId, f, 2);
  F(ctx, f).res.wealth = Math.min(100, F(ctx, f).res.wealth + 0.5);
  if (J.hurts) { const rival = crimeFacs(ctx).find((g) => g !== f && hostile(ctx, f, g)); if (rival) F(ctx, rival).res.wealth = Math.max(0, F(ctx, rival).res.wealth - 1); }
  if (J.peace) { const rival = crimeFacs(ctx).find((g) => g !== f && hostile(ctx, f, g)); if (rival) addTension(ctx, f, rival, -15); }
}

function onCombatEnd(ctx, cb) {
  const tag = cb.spec.tag; if (!tag?.crime) return;
  const J = ctx.data.CRIME_JOBS[tag.crime];
  if (tag.failed) { if (cb.result !== "win") arrest(ctx, "caught when a job went wrong"); return; }
  if (cb.result !== "win") { deed(ctx, tag.fac, -3, `Failed a job: ${J.n.toLowerCase()}`, { spread: false }); return; }
  money(ctx, ctx.rng.int(J.pay[0], J.pay[1]));
  finish(ctx, J, tag.fac, cb.d);
}

// ---------------- heat ----------------
export function heat(ctx, v) { const p = P(ctx); p.heat = Math.max(0, Math.min(100, (p.heat || 0) + v)); return p.heat; }
export function arrest(ctx, why) {
  const p = P(ctx);
  const cover = p.job && ctx.data.JOBS[p.job.id]?.perk?.cover;
  const fine = Math.round(p.money * (cover ? 0.1 : 0.25));
  p.money -= fine;
  p.lost += cover ? 3 : 10;
  heat(ctx, -35);
  journal(ctx, `Arrested: ${why}. ${cover ? "Your connections get you out by morning" : "Two nights in a cell"}${fine ? `, and $${fine} in fines and lawyers` : ""}.`, "bad");
  ctx.bus.emit("arrested", why);
}
function heatDay(ctx) {
  const p = P(ctx); if (!p || p.dead || !p.heat) return;
  heat(ctx, -1.5);
  if (p.heat >= 60 && !ctx.S.combat && !p.beyond && ctx.rng.chance((p.heat - 50) / 300)) arrest(ctx, "the police finally caught up with you");
}

export function registerCrime(ctx) {
  ctx.bus.on("combatEnd", (cb) => onCombatEnd(ctx, cb), 62);
  ctx.bus.on("day", () => heatDay(ctx), 66);
}

