// Cases: a dark rumor becomes something you can run down. The culprit is real
// (the NPC who killed, or a servant of an awake threat), so a case can go cold
// because someone else got there first, or because the culprit left town.

import { nextId } from "../core/state.js";
import { N, D, today, alive, active, dName, record } from "../sim/util.js";
import { whereIs } from "../sim/npcs.js";
import { minionsOf } from "../sim/threats.js";
import { raiseStrain, lowerStrain } from "../sim/veil.js";
import { startCombat } from "./combat.js";
import { stir } from "./becoming.js";
import { P, check, money, deed, journal, tally, here } from "./character.js";

const MAX_OPEN = 3;
const DARK = ["victim", "omen", "death"];

/** who did it, as far as the world knows */
function culpritOf(ctx, r) {
  if (r.t === "victim") {
    const n = N(ctx, r.data?.culprit || r.npcs[0]);
    return n ? { npc: n.id, kind: n.kind } : null;
  }
  if (r.t === "omen" && r.data?.threat) {
    const T = ctx.data.THREATS[r.data.threat];
    return { threat: r.data.threat, kind: ctx.data.lineageInfo(T.lineage).kind };
  }
  if (r.t === "death" && r.npcs[1]) {
    const k = N(ctx, r.npcs[1]);
    if (k && k.kind !== "mortal") return { npc: k.id, kind: k.kind };
  }
  return null;
}

/** a rumor you just heard may turn into a case */
export function maybeOpenCase(ctx, r, force = false) {
  const p = P(ctx);
  if (!DARK.includes(r.t)) return null;
  const open = Object.values(p.cases).filter((c) => !c.closed);
  if (open.length >= MAX_OPEN || open.some((c) => c.rid === r.id)) return null;
  const cu = culpritOf(ctx, r);
  if (!cu) return null;
  const job = p.job && ctx.data.JOBS[p.job.id]?.perk?.cases;
  const pr = 0.3 + (p.kind === "mortal" ? 0.3 : 0) + (job ? 0.25 : 0) + (r.rel - 0.5) * 0.3;
  if (!force && !ctx.rng.chance(pr)) return null;
  const c = {
    id: nextId(ctx.S, "c"), rid: r.id, t: r.t, city: r.city, d: r.d || here(ctx).dId, text: r.text,
    culprit: cu.npc ? { npc: cu.npc } : { threat: cu.threat }, kind: cu.kind, clues: 0, wrong: 0,
    day: today(ctx), until: today(ctx) + 25, closed: null,
  };
  p.cases[c.id] = c;
  journal(ctx, `New case: ${r.text} Someone should look into it.`, "case");
  return c;
}

export const openCases = (ctx) => Object.values(P(ctx).cases).filter((c) => !c.closed);

/** what the player knows so far, in words */
export function caseNotes(ctx, c) {
  const signs = ctx.data.CASE_SIGNS[c.kind] || [];
  const notes = signs.slice(0, c.clues);
  if (c.clues >= 3 && c.culprit.npc) notes.push(`It's ${N(ctx, c.culprit.npc)?.name || "someone who's gone now"}.`);
  return notes;
}

/** the kinds you can name when you solve a case: the truth and three likely mistakes */
export function caseGuesses(ctx, c) {
  const opts = [c.kind, ...(ctx.data.CASE_DECOYS[c.kind] || [])].slice(0, 4);
  // stable order per case so the answer isn't always first
  const h = [...c.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  return opts.map((k, i) => [k, (i * 7 + h) % 11]).sort((a, b) => a[1] - b[1]).map(([k]) => k);
}

export function investigateAvail(ctx, id) {
  const c = P(ctx).cases[id];
  if (!c || c.closed) return "There's no such case.";
  if (c.clues >= 3) return "You know all you're going to learn. Time to act.";
  if (P(ctx).city !== c.city) return `The case is in ${ctx.data.CITIES[c.city].n}.`;
  return here(ctx).dId === c.d || `The trail starts in ${dName(ctx, c.d)}.`;
}
export function investigate(ctx, id) {
  const c = P(ctx).cases[id];
  const r = check(ctx, { stat: "wit", skill: "investigation", dc: 11 + c.clues });
  if (r.ok) {
    c.clues++;
    stir(ctx, 10, "lore");
    return { text: `A clue: ${ctx.data.CASE_SIGNS[c.kind][c.clues - 1]}${c.clues >= 3 && c.culprit.npc ? ` And a name: ${N(ctx, c.culprit.npc)?.name}.` : ""}` };
  }
  // the culprit may notice you asking around
  const n = N(ctx, c.culprit.npc);
  if (active(n) && ctx.rng.chance(0.2)) {
    startCombat(ctx, { foes: [{ npc: n.id }], why: `${n.name} noticed you asking questions`, tag: { case: c.id }, edge: c.clues >= 2 ? 15 : 0 });
    return { text: "You ask one question too many. Someone comes to answer it.", combat: true };
  }
  return { text: "Hours of legwork, and nothing you can use." };
}

export function solveAvail(ctx, id) {
  const c = P(ctx).cases[id];
  if (!c || c.closed) return "There's no such case.";
  if (c.clues < 2) return "You need at least two clues before you know what you're hunting.";
  return P(ctx).city === c.city || `The case is in ${ctx.data.CITIES[c.city].n}.`;
}
/** name what you think did it ("solve:<case>:<kind>"); right means a fight you're ready for */
export function solve(ctx, id, guess) {
  const p = P(ctx), c = p.cases[id];
  if (guess !== c.kind) {
    c.wrong++; c.clues = Math.max(1, c.clues - 1);
    raiseStrain(ctx, c.d, 4);
    record(ctx, { t: "victim", city: c.city, d: c.d, text: `Another body in ${dName(ctx, c.d)}. Whatever is doing this hasn't stopped.`, vis: 0.6 });
    if (c.wrong >= 2) { close(ctx, c, "cold"); return { text: "You were wrong, and someone else paid for it. The trail has gone cold." }; }
    return { text: "You go in loaded for the wrong thing. By the time you realize it, there's another body." };
  }
  const foe = confrontFoe(ctx, c);
  if (!foe) {
    close(ctx, c, "beaten");
    stir(ctx, 20, { lore: 2, ward: 1 });
    return { text: "You were right, but someone got there first. The killing has stopped, anyway." };
  }
  if (foe.npc) { const loc = whereIs(ctx, N(ctx, foe.npc)); if (loc) p.loc = loc.endsWith("/*") ? `${loc.split("/")[0]}/${D(ctx, loc.split("/")[0]).places[0].id}` : loc; }
  startCombat(ctx, { foes: [foe], why: "Closing a case", tag: { case: c.id }, edge: 30, deadly: true });
  return { text: "You know what it is and how to kill it. You go to find it.", combat: true };
}

function confrontFoe(ctx, c) {
  if (c.culprit.npc) { const n = N(ctx, c.culprit.npc); return active(n) ? { npc: n.id } : null; }
  const th = ctx.S.world.threats[c.culprit.threat];
  if (!th?.active) return null;
  const m = minionsOf(ctx, th).find((n) => active(n));
  return m ? { npc: m.id } : { tpl: ctx.data.LINEAGE_FOE[ctx.data.THREATS[th.id].lineage] || "revenant" };
}

function close(ctx, c, how) {
  c.closed = how;
  c.closedDay = today(ctx);
  const tone = how === "solved" ? "good" : how === "cold" ? "bad" : "";
  journal(ctx, `Case ${how === "solved" ? "closed" : how === "cold" ? "gone cold" : "over"}: ${c.text}`, tone);
}

/** the fight that started from a case is over */
function onCombatEnd(ctx, cb) {
  const id = cb.spec.tag?.case;
  const p = P(ctx);
  const c = id && p?.cases[id];
  if (!c || c.closed || cb.result !== "win") return;
  const n = N(ctx, c.culprit.npc);
  // only the confrontation (culprit beaten, or the threat's servant) closes it
  if (c.culprit.npc && alive(n) && n.status !== "wounded") return;
  close(ctx, c, "solved");
  tally(ctx, "cases");
  stir(ctx, 40 + c.clues * 10, { lore: 2, ward: 1 });
  const pay = money(ctx, ctx.rng.int(60, 160));
  lowerStrain(ctx, c.d, 5);
  for (const [f, v] of Object.entries(ctx.data.CASE_PATRONS)) deed(ctx, f, v, `Closed a case in ${dName(ctx, c.d)}`, { spread: false });
  if (c.culprit.threat) {
    const th = ctx.S.world.threats[c.culprit.threat];
    if (th?.active) th.stage = Math.max(0, th.stage - 10);
    p.threatLore[c.culprit.threat] = (p.threatLore[c.culprit.threat] || 0) + 1;
  }
  journal(ctx, `People who knew the victims find an envelope with $${pay} in your mailbox.`, "good");
}

/** cases expire when the culprit moves on */
function casesDay(ctx) {
  const p = P(ctx); if (!p) return;
  for (const c of Object.values(p.cases)) {
    if (c.closed) { if (today(ctx) - c.closedDay > 60) delete p.cases[c.id]; continue; }
    const n = N(ctx, c.culprit.npc);
    if (c.culprit.npc && !alive(n)) close(ctx, c, "beaten");
    else if (c.culprit.threat && !ctx.S.world.threats[c.culprit.threat]?.active) close(ctx, c, "beaten");
    else if (today(ctx) > c.until) close(ctx, c, "cold");
  }
}

export function registerCases(ctx) {
  ctx.bus.on("combatEnd", (cb) => onCombatEnd(ctx, cb), 60);
  ctx.bus.on("day", () => casesDay(ctx), 65);
  // a storylet found a body: the freshest dark rumor in the city becomes a case
  ctx.bus.on("openCase", () => {
    const p = P(ctx);
    const r = ctx.S.world.rumors.filter((x) => x.city === p.city && DARK.includes(x.t)).sort((a, b) => b.day - a.day).find((x) => culpritOf(ctx, x));
    if (r) maybeOpenCase(ctx, r, true);
  }, 50);
}
