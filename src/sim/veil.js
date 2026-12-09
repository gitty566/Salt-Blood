// The Hush and Veil Strain (lore bible §2.1). Strain is tracked per district,
// with a record of which faction caused it, so the Ash Tribunal knows whom to blame.

import { clamp } from "../core/state.js";
import { markAt } from "./marks.js";
import { D, F, record, today, facName, dName, membersOf, addTension, npcs, alive } from "./util.js";

export const THRESHOLDS = [
  { at: 25, id: "murmurs", n: "Murmurs" },
  { at: 50, id: "notice", n: "Notice" },
  { at: 75, id: "crackdown", n: "Crackdown" },
  { at: 100, id: "breach", n: "Breach" },
];
export const level = (strain) => THRESHOLDS.filter((t) => strain >= t.at).pop() || null;

export function raiseStrain(ctx, dId, amount, fac = null) {
  const d = D(ctx, dId);
  if (!d || !(amount > 0)) return;
  if (markAt(ctx, "ward", dId)) amount *= 0.6; // a warded district hides what happens in it
  d.strain = clamp(d.strain + amount, 0, 110);
  if (fac) d.strainBy[fac] = (d.strainBy[fac] || 0) + amount;
}
export function lowerStrain(ctx, dId, amount) {
  const d = D(ctx, dId);
  if (!d) return;
  const before = d.strain;
  d.strain = clamp(d.strain - amount, 0, 110);
  const f = before > 0 ? d.strain / before : 0;
  for (const k in d.strainBy) d.strainBy[k] *= f;
}

/** the faction most to blame for a district's strain */
export function culprit(d) {
  let best = null, bv = 0;
  for (const f in d.strainBy) if (d.strainBy[f] > bv) { bv = d.strainBy[f]; best = f; }
  return best;
}

export function veilDay(ctx) {
  const { rng } = ctx;
  for (const id in ctx.S.world.districts) {
    const d = ctx.S.world.districts[id];
    // people rationalize: strain fades on its own, faster when it is high
    lowerStrain(ctx, id, 0.2 + d.strain * 0.012);
    for (const k in d.strainBy) { d.strainBy[k] *= 0.985; if (d.strainBy[k] < 0.05) delete d.strainBy[k]; }
    const prev = d.veilLevel || null;
    const prevAt = THRESHOLDS.find((t) => t.id === prev)?.at || 0;
    let lv = level(d.strain);
    if ((lv?.at || 0) < prevAt && d.strain > prevAt - 10) lv = THRESHOLDS.find((t) => t.id === prev);
    const now = lv?.id || null;
    if (now !== prev && (lv?.at || 0) > (THRESHOLDS.find((t) => t.id === prev)?.at || 0)) escalate(ctx, d, lv);
    d.veilLevel = now;
    if (now === "crackdown" && rng.chance(0.08)) sanction(ctx, d);
  }
}

function escalate(ctx, d, lv) {
  const city = d.city;
  const who = culprit(d);
  if (lv.id === "murmurs") {
    record(ctx, { t: "veil", city, d: d.id, facs: [who].filter(Boolean), text: `People in ${d.n} are talking: strange lights, missing pets, a story that keeps going around the bars.`, vis: 0.9, data: { level: lv.id } });
  } else if (lv.id === "notice") {
    record(ctx, { t: "veil", city, d: d.id, facs: [who].filter(Boolean), text: `The police and press are paying attention to ${d.n}. A reporter is asking the wrong questions.`, vis: 1, major: true, data: { level: lv.id } });
    ctx.bus.emit("veilNotice", d, who);
  } else if (lv.id === "crackdown") {
    record(ctx, { t: "veil", city, d: d.id, facs: [who, "meridian"].filter(Boolean), text: `Crackdown in ${d.n}: a curfew, raids, unmarked vans. Someone made the Hush crack, and every power in the city feels it.`, vis: 1, major: true, data: { level: lv.id } });
    ctx.bus.emit("veilCrackdown", d, who);
    sanction(ctx, d);
  } else if (lv.id === "breach") breach(ctx, d);
}

/** the Ash Tribunal punishes the faction that strained the Hush */
export function sanction(ctx, d) {
  const who = culprit(d);
  if (!who || !F(ctx, who)?.alive) return;
  const FD = ctx.data.FACTIONS[who];
  const fac = F(ctx, who);
  if (fac.sanctionedUntil >= today(ctx)) return;
  fac.sanctionedUntil = today(ctx) + 30;
  ctx.S.world.stats.sanctions++;
  if (FD.signatory) {
    const lost = Math.min(d.control[who] || 0, 10 + (d.control[who] || 0) * 0.3);
    if (lost) d.control[who] -= lost;
    fac.res.wealth = clamp(fac.res.wealth - 12, 0, 100);
    fac.morale = clamp(fac.morale - 8, 0, 100);
    record(ctx, { t: "sanction", city: d.city, d: d.id, facs: [who], text: `The Ash Tribunal has sanctioned ${facName(ctx, who)} for straining the Hush in ${d.n}: a heavy fine and ground forfeited.`, vis: 0.8, major: true });
  } else {
    // non-signatories have no protection: every signatory present takes note
    for (const f of ctx.data.FACTION_IDS) if (ctx.data.FACTIONS[f].signatory && membersOf(ctx, f, d.city).length) addTension(ctx, f, who, 6);
    fac.morale = clamp(fac.morale - 4, 0, 100);
    record(ctx, { t: "sanction", city: d.city, d: d.id, facs: [who], text: `The Ash Tribunal has declared ${facName(ctx, who)} outside the Accords' protection in ${ctx.data.CITIES[d.city].n}. Open season.`, vis: 0.8, major: true });
  }
}

/** the Hush breaks: mass amnesia and a purge, and nobody comes out ahead */
function breach(ctx, d) {
  const { rng } = ctx;
  ctx.S.world.stats.breaches++;
  record(ctx, { t: "breach", city: d.city, d: d.id, facs: [culprit(d)].filter(Boolean), text: `The Hush broke in ${d.n}. For one night the whole city saw. By morning the official story was a gas leak, and the people who knew better were dead or gone.`, vis: 1, major: true });
  for (const f of ctx.data.FACTION_IDS) {
    const fac = F(ctx, f);
    if (!fac.alive) continue;
    if (membersOf(ctx, f, d.city).length) fac.res.secrecy = clamp(fac.res.secrecy - 10, 0, 100);
  }
  for (const n of npcs(ctx, (n) => alive(n) && n.home === d.id && n.kind !== "mortal")) {
    if (rng.chance(0.12)) {
      n.status = "dead"; n.deathDay = today(ctx); n.cause = "was caught in the purge after the breach"; ctx.S.world.stats.deaths++;
      if (n.leader && n.fac) ctx.bus.emit("leaderDied", n);
    }
  }
  for (const f in d.control) d.control[f] *= 0.7;
  d.pros = clamp(d.pros - 12, 0, 100);
  d.strain = 35; d.strainBy = {};
}
