// Everyday life: a job at a real place, school, love, children, growing old, and
// carrying on as your heir when you die.
//
// One definition of each rule (the old game had three competing "can I take this
// job" functions; the last one silently won).

import { isNight } from "../core/clock.js";
import { N, today, alive, active } from "../sim/util.js";
import { createNPC } from "../sim/npcs.js";
import { relate, relOf, edgesOf } from "../sim/relations.js";
import { lowerStrain } from "../sim/veil.js";
import { stir } from "./becoming.js";
import {
  P, here, check, money, meter, give, journal, remember, opinion, hasFlag, createCharacter, allStanding, deed,
} from "./character.js";
import { invalidateMods } from "../core/mods.js";

// ---------------- jobs ----------------
const jobPlace = (ctx) => here(ctx).place;
/** can you work daylight hours at all? (the sun-bound can't, unless something protects them) */
const sunBound = (ctx) => ctx.data.lineageInfo(P(ctx).lin).night && !hasFlag(ctx, "daywalk");

export function jobFits(ctx, id, place = jobPlace(ctx)) {
  const J = ctx.data.JOBS[id], p = P(ctx);
  if (!J) return "No such job.";
  if (!J.where.includes(place.tag)) return `They don't hire ${J.n.toLowerCase()}s here.`;
  // JOBS edu: 0 = anyone, 1 = a college degree, 2 = a graduate degree (EDU levels 2 and 3)
  if (J.edu && (p.edu ?? 1) < J.edu + 1) return `You need a ${ctx.data.EDU[J.edu + 1].n.toLowerCase()}.`;
  if (J.skill && (p.skills[J.skill.k] || 0) < J.skill.n) return `You need ${ctx.data.SKILLS[J.skill.k].n} ${J.skill.n}.`;
  if (!J.night && sunBound(ctx)) return "It's day work, and the sun would kill you.";
  return true;
}
/** jobs you could apply for at this place */
export const jobsHere = (ctx) => Object.keys(ctx.data.JOBS).filter((id) => ctx.data.JOBS[id].where.includes(jobPlace(ctx).tag));

export function applyAvail(ctx, id) {
  const p = P(ctx);
  if (p.job?.id === id && p.job.place === p.loc) return "You already work here.";
  return jobFits(ctx, id);
}
export function apply(ctx, id) {
  const p = P(ctx), J = ctx.data.JOBS[id];
  const r = check(ctx, { stat: "cha", skill: "persuasion", dc: 9 + J.edu * 2 });
  if (!r.ok) return { text: `The ${J.n.toLowerCase()} job goes to someone else.` };
  const was = p.job && ctx.data.JOBS[p.job.id].n;
  p.job = { id, place: p.loc, lvl: 0, perf: 0, shifts: 0, last: today(ctx), hired: today(ctx) };
  return { text: `${was ? `You quit as ${was.toLowerCase()}. ` : ""}You're hired: ${J.titles[0]} at ${here(ctx).place.n}.` };
}
export function quitJob(ctx) { const p = P(ctx); if (!p.job) return; journal(ctx, `You quit your job as ${title(ctx)}.`); p.job = null; }
export const title = (ctx) => { const j = P(ctx).job; return j ? ctx.data.JOBS[j.id].titles[j.lvl] : null; };

/** a shift at your own job (the "work" action calls this when you're at your workplace) */
export function workShift(ctx) {
  const p = P(ctx), j = p.job, J = ctx.data.JOBS[j.id];
  if (J.night && !isNight(ctx.S.time.slot)) return { ok: false, text: "Your shift is at night." };
  if (!J.night && sunBound(ctx) && !isNight(ctx.S.time.slot)) return { ok: false, text: "The sun is up." };
  const r = check(ctx, { stat: ctx.data.SKILLS[J.skill?.k]?.stat || "wit", skill: J.skill?.k, dc: 10 + j.lvl * 2 });
  j.perf += r.ok ? (r.crit ? 3 : 2) : 0;
  j.shifts++; j.last = today(ctx);
  const pay = money(ctx, Math.round(J.pay[j.lvl] * (1 + (J.perk.cash || 0) / 100) * (r.ok ? 1 : 0.8)));
  stir(ctx, 6 + j.lvl * 2, "word");
  if (J.perk.pressure) meter(ctx, "pressure", J.perk.pressure);
  if (J.perk.moral) meter(ctx, "moral", J.perk.moral * 0.5);
  if (J.perk.bodies && ["ravenous"].includes(p.kind)) meter(ctx, "pressure", -8);
  let text = `A shift as ${J.titles[j.lvl].toLowerCase()}. +$${pay}.`;
  if (j.lvl < 3 && j.perf >= 14 * (j.lvl + 1)) { j.perf = 0; j.lvl++; text += ` You're promoted to ${J.titles[j.lvl]}.`; }
  return { text };
}

/** weekly: perks, and what happens if you stop showing up */
function jobWeek(ctx) {
  const p = P(ctx); if (!p?.job || p.dead) return;
  const j = p.job, J = ctx.data.JOBS[j.id];
  const missed = today(ctx) - j.last;
  if (missed > 7) {
    j.perf -= 4;
    if (j.perf < -8) { journal(ctx, `You've been fired from ${here(ctx).place.n === j.place ? "here" : "your job"} for not showing up.`, "bad"); p.job = null; return; }
  }
  if (missed <= 7) {
    if (J.perk.item) give(ctx, J.perk.item);
    if (J.perk.strain) lowerStrain(ctx, j.place.split("/")[0], J.perk.strain);
  }
}

// ---------------- school ----------------
export function classAvail(ctx) {
  const p = P(ctx), E = ctx.data.EDU[(p.edu ?? 1) + 1];
  if (!E) return "You've studied as far as anyone can.";
  if (!E.where.includes(here(ctx).place.tag)) return "You can't take classes here.";
  return p.money >= E.cost || `Classes cost $${E.cost}.`;
}
export function takeClass(ctx) {
  const p = P(ctx), E = ctx.data.EDU[p.edu + 1];
  money(ctx, -E.cost);
  p.eduProg++;
  stir(ctx, 6, "lore");
  if (p.eduProg >= E.shifts) { p.edu++; p.eduProg = 0; return { text: `You graduate: ${E.n}.` }; }
  return { text: `Classes. ${E.shifts - p.eduProg} more to go for your ${E.n.toLowerCase()}.` };
}

// ---------------- love and family ----------------
const partner = (ctx) => N(ctx, P(ctx).spouse);
export function courtAvail(ctx, id) {
  const n = N(ctx, id), p = P(ctx);
  if (!active(n)) return "They aren't here.";
  if (p.spouse === id) return "You're already together.";
  if (n.age < 18) return "No.";
  if (relOf(ctx, "you", id)?.t === "kin") return "Family.";
  if (edgesOf(ctx, id).some((e) => e.t === "lover" && e.other !== "you")) return `${n.name} is with someone.`;
  return opinion(n) >= 35 || `${n.name} doesn't know you well enough.`;
}
export function court(ctx, id) {
  const p = P(ctx), n = N(ctx, id);
  const r = check(ctx, { stat: "cha", skill: "persuasion", dc: 13 - Math.floor(opinion(n) / 20) });
  if (!r.ok) { remember(ctx, n, -4, null); return { text: `${n.name} lets you down gently.` }; }
  relate(ctx, "you", id, "lover", 70);
  remember(ctx, n, 15, "Fell for you");
  if (p.spouse && p.spouse !== id) { const old = partner(ctx); if (old) { remember(ctx, old, -60, "You left them"); relate(ctx, "you", old.id, "grudge", 60); } }
  p.spouse = id;
  return { text: `You and ${n.name} are together now.` };
}
export function childAvail(ctx) {
  const p = P(ctx), n = partner(ctx);
  if (!alive(n)) return "You'd need a partner.";
  if (p.loc !== p.home && !p.havens[p.loc]) return "Not here. At home.";
  if (opinion(n) < 60) return `${n.name} isn't sure about you yet.`;
  if (!canHaveChildren(ctx, n)) return "Your kind can't have children that way.";
  return p.children.filter((id) => N(ctx, id)?.age < 1).length === 0 || "You have a baby already.";
}
/** the dead, most vampires, and angels in their own bodies don't make children */
function canHaveChildren(ctx, n) {
  const k = P(ctx).kind, nk = n.kind;
  const barren = ["dead", "vampire", "believed", "ravenous"];
  return !barren.includes(k) && !barren.includes(nk) && !(k === "celestial" && nk === "celestial");
}
/** what a child of you and your partner is born as */
function childLineage(ctx, n) {
  const p = P(ctx), { rng, data } = ctx;
  const heritable = { practitioner: 0.7, werewolf: 0.6, fae: 0.5, skinchanger: 0.6, spiritkin: 0.4, mythborn: 0.3 };
  for (const lin of rng.shuffle([p.lin, n.lineage])) {
    const k = lin.split(".")[0];
    if (k === "celestial" || k === "infernal") return k === "celestial" ? "celestial.nephilim" : "infernal.cambion";
    if (heritable[k] && rng.chance(heritable[k]) && data.KITS[k]?.lineages[lin.split(".")[1]]) return lin;
  }
  return rng.pick(["mortal.investigator", "mortal.sensitive", "mortal.scholar"]);
}
export function haveChild(ctx) {
  const p = P(ctx), n = partner(ctx);
  const lin = childLineage(ctx, n);
  const sex = ctx.rng.chance(0.5) ? "f" : "m";
  const homeD = p.home.split("/")[0]; // the child lives at your home, which may be in another city
  const c = createNPC(ctx, { city: homeD.split(".")[0], lineage: lin, district: homeD, age: 0, trueAge: 0, sex, note: "your child" });
  c.life = c.life ?? null;
  relate(ctx, "you", c.id, "kin", 90);
  relate(ctx, n.id, c.id, "kin", 90);
  remember(ctx, c, 70, "Your child");
  p.children.push(c.id);
  remember(ctx, n, 15, "Had a child with you");
  return { text: `A ${sex === "f" ? "daughter" : "son"}: ${c.name}.${lin.startsWith("mortal") ? "" : ` There's something of ${ctx.data.KINDS[lin.split(".")[0]].n.toLowerCase()} blood in ${sex === "f" ? "her" : "him"}.`}` };
}

// ---------------- aging ----------------
function lifeYear(ctx) {
  const p = P(ctx); if (!p || p.dead) return;
  p.age++;
  const L = ctx.data.lineageInfo(p.lin).life;
  if (!L) return; // ageless
  const over = p.age - (L[0] - 8);
  if (over > 0 && ctx.rng.chance(0.04 + over * 0.03)) {
    p.dead = { cause: "died of old age, in bed", day: today(ctx) };
    journal(ctx, "You die in your sleep, old and, on balance, unafraid.", "bad");
    ctx.bus.emit("playerDied", p.dead);
  }
}

// ---------------- legacy ----------------
/** who could carry on: grown kin who are still alive */
export function heirs(ctx) {
  return edgesOf(ctx, "you").filter((e) => e.t === "kin").map((e) => N(ctx, e.other)).filter((n) => alive(n) && n.age >= 16);
}
/** continue as an heir. Your money, home and some of your name pass down. */
export function continueAs(ctx, id) {
  const old = P(ctx), n = N(ctx, id);
  if (!old?.dead || !heirs(ctx).includes(n)) return null;
  const lin = ctx.data.KITS[n.kind]?.lineages[n.lineage.split(".")[1]] ? n.lineage : "mortal.investigator";
  const standings = allStanding(ctx);
  const inheritance = Math.round(old.money * 0.6);
  for (const f of ctx.data.FACTION_IDS) { const L = ctx.S.world.factions[f].ledger; L.v = 0; L.deeds = []; }
  ctx.S.player = null;
  const p = createCharacter(ctx, { name: n.name, sex: n.sex, age: n.age, lin, bg: "drifter", city: n.city, home: old.home.startsWith(`${n.city}.`) ? old.home : undefined, gen: (old.gen || 1) + 1 });
  // a name carries some weight: half of what the family had, good or bad
  for (const [f, v] of Object.entries(standings)) if (v) deed(ctx, f, Math.round(v / 2), `${old.name}'s ${n.sex === "f" ? "daughter" : "son"}`, { spread: false });
  p.money += inheritance;
  p.havens = old.havens; p.car = old.car;
  p.children = []; p.edu = Math.max(1, old.edu - 1);
  // the heir leaves the world of NPCs: they're you now
  n.status = "gone"; n.goneDay = today(ctx); n.becamePlayer = true;
  invalidateMods(ctx);
  journal(ctx, `${old.name} is buried. ${n.name} inherits $${inheritance}, the house, and whatever comes looking for the family.`, "start");
  ctx.bus.emit("legacy", { from: old.name, to: n.name });
  return p;
}

export function registerLife(ctx) {
  ctx.bus.on("week", () => jobWeek(ctx), 61);
  ctx.bus.on("year", () => lifeYear(ctx), 60);
}
