// Player actions. Every action costs time (slots); the world moves while you act.
// act(ctx, id, arg) is the only way the player spends time outside combat and storylets.

import { SLOTS_PER_DAY, isNight, isDay } from "../core/clock.js";
import { N, F, D, today, alive, active, npcs, facName, hostile, friendly, topController, ctl } from "../sim/util.js";
import { presentAt } from "../sim/npcs.js";
import { rumorsIn } from "../sim/rumors.js";
import { lowerStrain } from "../sim/veil.js";
import { advanceTime } from "../sim/world.js";
import {
  P, kit, here, stat, skill, check, maxHP, heal, meter, money, deed, remember, journal, standing, opinion, take, equip, has, joinFaction, tally, hasFlag,
} from "./character.js";
import { invalidateMods as invalidate } from "../core/mods.js";
import { stir, turningReady, openTurning, riteWhere } from "./becoming.js";
import { relieve, erupt, eruptAt } from "./meters.js";
import { startCombat } from "./combat.js";
import { maybeStorylet } from "./storylets.js";
import { knownAbilities, targetsOf, abilityAvail, useAbility } from "./abilities.js";
import { maybeOpenCase, investigateAvail, investigate, solveAvail, solve, openCases, caseGuesses } from "./cases.js";
import { board, takeAvail, takeBounty, trackAvail, track } from "./bounties.js";
import { crimeAvail, crimeJob } from "./crime.js";
import { jobsHere, applyAvail, apply, workShift, classAvail, takeClass, courtAvail, court, childAvail, haveChild } from "./life.js";
import {
  shopHere, buyAvail, buy, sellAvail, sell, craftAvail, craft, buyHavenAvail, buyHaven, upgradeAvail, upgradeHaven, moveInAvail, moveIn,
  canSleepHere, restBonus, buyCarAvail, buyCar, carUpgradeAvail, upgradeCar, travelCost, travelSlots,
} from "./economy.js";
import { enterAvail, enter, explore, moveAvail, moveZone, specialAvail, special, specialName, leave, zoneOf } from "./beyond.js";
import { confrontAvail, confront } from "./hunt.js";

const near = (ctx, loc) => presentAt(ctx, loc, ctx.S.time.slot).filter((n) => !P(ctx).party.includes(n.id));
const usesHere = (ctx, list) => list.includes(here(ctx).place.use);
const knowsOp = (ctx, id) => P(ctx).knownOps?.includes(id) && ctx.S.world.ops[id];

export const ACTIONS = {
  go: {
    n: "Go", slots: (ctx, loc) => (loc.split("/")[0] === here(ctx).dId ? 0 : 1), trigger: "arrive", chance: (ctx) => (isNight(ctx.S.time.slot) ? 0.4 : 0.25),
    avail: (ctx, loc) => { const [d, pl] = (loc || "").split("/"); return D(ctx, d)?.city === P(ctx).city && D(ctx, d).places.some((x) => x.id === pl) && loc !== P(ctx).loc || "You can't get there from here."; },
    run: (ctx, loc) => { P(ctx).loc = loc; noticeOps(ctx); return { text: `You go to ${here(ctx).place.n}, ${here(ctx).d.n}.` }; },
  },
  travel: {
    n: "Travel to another city", slots: (ctx) => travelSlots(ctx), trigger: "arrive", chance: 0.5,
    avail: (ctx, city) => (ctx.data.CITIES[city] && city !== P(ctx).city ? (P(ctx).money >= travelCost(ctx) || `The trip costs $${travelCost(ctx)}.`) : "Pick another city."),
    run: (ctx, city) => {
      const p = P(ctx); money(ctx, -travelCost(ctx));
      p.city = city;
      if (p.home.startsWith(`${city}.`)) p.loc = p.home;
      else {
        const opts = ctx.S.world.cities[city].districts.flatMap((id) => D(ctx, id).places.filter((x) => ["social", "public"].includes(x.use)).map((x) => `${id}/${x.id}`));
        p.loc = ctx.rng.pick(opts);
      }
      p.party = p.party.filter((id) => N(ctx, id)?.city === city || ctx.rng.chance(0.7));
      for (const id of p.party) { const n = N(ctx, id); if (n) n.city = city; }
      return { text: `${p.car ? "Hours behind the wheel" : "A long day on the bus"}. You reach ${ctx.data.CITIES[city].n}.` };
    },
  },
  rest: {
    n: "Sleep", slots: (ctx) => SLOTS_PER_DAY - ctx.S.time.slot, trigger: "rest", chance: 0.2,
    avail: (ctx) => canSleepHere(ctx) || "You can only really sleep at home, or a haven of your own.",
    run: (ctx) => { heal(ctx, maxHP(ctx) * (0.4 + restBonus(ctx))); meter(ctx, "power", 10); return { text: "You sleep." }; },
  },
  // the Becoming: answer a pending Turning, in your nature's place and hour
  turning: {
    n: "Answer the Turning", slots: 1,
    avail: (ctx) => (!P(ctx).turning ? "Nothing in you is turning." : turningReady(ctx) || `Not here. It wants ${riteWhere(ctx)}.`),
    run: (ctx) => { openTurning(ctx); return { text: "" }; },
  },
  wait: { n: "Wait", slots: 1, trigger: "ambient", chance: 0.15, avail: () => true, run: () => ({ text: "Time passes." }) },
  work: {
    n: "Work a shift", slots: 2, trigger: "work", chance: 0.3,
    avail: (ctx) => (P(ctx).job?.place === P(ctx).loc || usesHere(ctx, ["work"])) || "There's no work here.",
    run: (ctx) => {
      if (P(ctx).job?.place === P(ctx).loc) return workShift(ctx);
      const pay = money(ctx, 30 + P(ctx).lvl * 6 + skill(ctx, "streetwise") * 4 + Math.round(here(ctx).d.pros / 5)); stir(ctx, 6, "word"); return { text: `Odd jobs, cash in hand. +$${pay}.` };
    },
  },
  train: {
    n: "Train", slots: 2,
    avail: (ctx, k) => (["str", "spd", "end"].includes(k) ? (usesHere(ctx, ["public", "social", "home", "wild"]) || "Nowhere to train here.") : "Train what?"),
    run: (ctx, k) => {
      const p = P(ctx); p.train ||= {}; p.train[k] = (p.train[k] || 0) + 1; stir(ctx, 10, { blood: 1, ward: 1 });
      if (p.train[k] >= 4 + p.base[k]) { p.train[k] = 0; p.base[k]++; invalidate(ctx); return { text: `Your ${ctx.data.STATS[k].n} improves.` }; }
      return { text: "You push yourself until it hurts." };
    },
  },
  study: {
    n: "Study", slots: 2,
    avail: (ctx, k) => (ctx.data.SKILLS[k] ? (usesHere(ctx, ["sacred", "public", "home", "work"]) || "This isn't the place for it.") : "Study what?"),
    run: (ctx, k) => {
      const p = P(ctx); p.study ||= {};
      const fast = (p.havens[p.loc]?.upg.library ? 1 : 0) + (p.job && ctx.data.JOBS[p.job.id].perk.xp && p.job.place === p.loc ? 1 : 0);
      p.study[k] = (p.study[k] || 0) + 1 + fast; stir(ctx, 8, "lore");
      if ((p.skills[k] || 0) < 5 && p.study[k] >= 3 * ((p.skills[k] || 0) + 1)) { p.study[k] = 0; p.skills[k] = (p.skills[k] || 0) + 1; return { text: `Your ${ctx.data.SKILLS[k].n} improves to ${p.skills[k]}.` }; }
      return { text: "Hours of reading. Some of it sticks." };
    },
  },
  listen: {
    n: "Listen for rumors", slots: 1, trigger: "listen", chance: 0.35,
    avail: (ctx) => usesHere(ctx, ["social", "public", "neutral", "work"]) || "Nobody's talking here.",
    run: (ctx) => {
      const p = P(ctx); p.heard ||= [];
      const fresh = rumorsIn(ctx, p.city).filter((r) => !p.heard.includes(r.id));
      const extra = p.job && p.job.place === p.loc ? ctx.data.JOBS[p.job.id].perk.rumors || 0 : 0;
      const got = fresh.slice(0, 1 + extra + (check(ctx, { stat: "cha", skill: "streetwise", dc: 11 }).ok ? 2 : 0));
      p.heard.push(...got.map((r) => r.id));
      if (p.heard.length > 200) p.heard.splice(0, p.heard.length - 200);
      const ops = Object.values(ctx.S.world.ops).filter((o) => o.city === p.city && !p.knownOps?.includes(o.id));
      const op = ctx.rng.chance(0.35) ? ctx.rng.pick(ops) : null;
      if (op) learnOp(ctx, op);
      const lines = got.map((r) => `"${r.text}"${r.rel < 0.5 ? " (you're not sure you believe it)" : ""}`);
      for (const r of got) maybeOpenCase(ctx, r);
      if (op) lines.push(`Word is ${facName(ctx, op.fac)} are planning something in ${D(ctx, op.d).n}.`);
      return { text: lines.length ? lines.join(" ") : "Nothing you haven't heard.", rumors: got.map((r) => r.id) };
    },
  },
  talk: {
    n: "Talk to", slots: 1, trigger: "talk", chance: 0.4,
    avail: (ctx, id) => (near(ctx, P(ctx).loc).some((n) => n.id === id) ? true : "They aren't here."),
    run: (ctx, id) => {
      const p = P(ctx), n = N(ctx, id);
      ctx.S.focus = id;
      p.known ||= {};
      const r = check(ctx, { stat: "cha", skill: "persuasion", dc: 10 + (opinion(n) < 0 ? 5 : 0) + n.rank });
      const k = (p.known[id] ||= {});
      k.met = today(ctx);
      if (r.ok) {
        remember(ctx, n, 6, null);
        k.fac = true; if (r.margin >= 4) k.goal = true; if (r.margin >= 8) k.kind = true;
        return { text: `You talk with ${n.name}. ${n.fac && k.fac ? `They're with ${facName(ctx, n.fac)}.` : "They don't run with anyone."}${k.goal && n.goal ? ` They let slip what they want: ${GOAL_WORDS[n.goal.t] || "something they won't name"}.` : ""}` };
      }
      remember(ctx, n, -2, null);
      return { text: `${n.name} isn't in a talking mood.` };
    },
  },
  relief: {
    n: "Ease the pressure", slots: (ctx, rid) => (kit(ctx).relief.find((r) => r.id === rid)?.victim ? 1 : 2), trigger: "feed", chance: 0.25,
    avail: (ctx, rid) => {
      const R = kit(ctx).relief.find((r) => r.id === rid);
      if (!R) return "You can't do that.";
      if (R.night && !isNight(ctx.S.time.slot)) return "Not in daylight.";
      if (R.item && !has(ctx, R.item)) return `You need a ${ctx.data.ITEMS[R.item].n.toLowerCase()}.`;
      if (R.money && P(ctx).money < -R.money) return "You can't afford it.";
      return usesHere(ctx, R.use) || "Not here.";
    },
    run: (ctx, rid) => relieve(ctx, rid),
  },
  patrol: {
    n: "Patrol the district", slots: 2, trigger: "patrol", chance: 0.6,
    avail: () => true,
    run: (ctx) => {
      const h = here(ctx);
      if (ctx.rng.chance(h.d.danger / 140)) {
        const tpl = pickCreature(ctx);
        startCombat(ctx, { foes: [{ tpl }], why: `Patrolling ${h.d.n}`, deadly: h.d.danger >= 60 && isNight(ctx.S.time.slot) && P(ctx).lvl >= 3 });
        return { text: `Something in ${h.d.n} was waiting for someone like you.`, combat: true };
      }
      h.d.danger = Math.max(0, h.d.danger - 2);
      const top = topController(h.d);
      if (top && standing(ctx, top) >= 10) deed(ctx, top, 1, `Kept watch over ${h.d.n}`, { spread: false });
      noticeOps(ctx);
      stir(ctx, 5, isNight(ctx.S.time.slot) ? { ward: 2, wild: 1 } : "ward");
      return { text: `You walk ${h.d.n} until your feet ache. Quiet, for now.` };
    },
  },
  hunt: {
    n: "Go after", slots: 1,
    avail: (ctx, id) => { const n = N(ctx, id); return active(n) && near(ctx, P(ctx).loc).includes(n) || (active(n) && near(ctx, `${here(ctx).dId}/*`).includes(n)) || "You don't know where they are right now."; },
    run: (ctx, id) => { startCombat(ctx, { foes: [{ npc: id }], why: `Going after ${N(ctx, id).name}` }); return { text: "You make your move.", combat: true }; },
  },
  joinop: {
    n: "Join an operation", slots: 2,
    avail: (ctx, id) => { const o = knowsOp(ctx, id); if (!o) return "You don't know about that."; if (o.type === "sever") return "That one's aimed at you."; return (o.fac === P(ctx).fac || standing(ctx, o.fac) >= 15) || `${facName(ctx, o.fac)} don't trust you enough.`; },
    run: (ctx, id) => {
      const o = ctx.S.world.ops[id], p = P(ctx);
      o.boost = (o.boost || 1) * 1.3; o.you = "join"; p.loc = `${o.d}/${D(ctx, o.d).places[0].id}`;
      const def = o.target && ctx.data.FACTIONS[o.target] ? npcs(ctx, (n) => active(n) && n.fac === o.target && n.home.startsWith(`${o.d}/`))[0] : null;
      if (def && ["raid", "expand", "hunt"].includes(o.type) && ctx.rng.chance(0.6)) {
        startCombat(ctx, { foes: [{ npc: def.id }], why: `With ${facName(ctx, o.fac)} in ${D(ctx, o.d).n}`, lethal: false });
        return { text: `You go in with ${facName(ctx, o.fac)}. ${def.name} is waiting.`, combat: true };
      }
      return { text: `You lend ${facName(ctx, o.fac)} a hand in ${D(ctx, o.d).n}.` };
    },
  },
  warnop: {
    n: "Warn the target", slots: 1,
    avail: (ctx, id) => { const o = knowsOp(ctx, id); return (o && o.target && ctx.data.FACTIONS[o.target] && o.target !== P(ctx).fac) || "There's no one to warn."; },
    run: (ctx, id) => {
      const o = ctx.S.world.ops[id];
      o.boost = (o.boost || 1) * 0.7; o.you = "warn";
      deed(ctx, o.target, 6, `Warned them about ${facName(ctx, o.fac)}`);
      if (ctx.rng.chance(0.4)) { deed(ctx, o.fac, -8, "Tipped off their target"); return { text: `You get word to ${facName(ctx, o.target)}. Someone saw you do it.` }; }
      return { text: `You get word to ${facName(ctx, o.target)}.` };
    },
  },
  defend: {
    n: "Defend what's yours", slots: 2,
    avail: (ctx, id) => { const o = knowsOp(ctx, id); if (!o || o.type !== "sever") return "Nothing of yours is threatened."; if (o.you === "defend") return "You're already watching over it."; return P(ctx).loc.startsWith(`${o.d}/`) || `Go to ${D(ctx, o.d).n} first.`; },
    run: (ctx, id) => {
      const o = ctx.S.world.ops[id];
      o.boost = (o.boost || 1) * 0.3; o.you = "defend";
      stir(ctx, 25, { ward: 2, ties: 1 });
      const guard = o.crew.map((c) => N(ctx, c)).find((n) => active(n));
      if (guard && ctx.rng.chance(0.55)) {
        // lose this one and they leave you in the street and take what they came for, but you live
        startCombat(ctx, { foes: [{ npc: guard.id }], why: `Defending ${o.anchorName || "what's yours"}`, lethal: false, deadly: false, onLose: [{ fx: "severBoost", op: o.id }] });
        return { text: `You wait by ${o.anchorName || "it"}. ${guard.name} of ${facName(ctx, o.fac)} comes anyway.`, combat: true };
      }
      return { text: `You stand watch over ${o.anchorName || "it"}. Whoever ${facName(ctx, o.fac)} send will find you waiting.` };
    },
  },
  sabotage: {
    n: "Sabotage an operation", slots: 2,
    avail: (ctx, id) => (knowsOp(ctx, id) ? (knowsOp(ctx, id).fac !== P(ctx).fac || "That's your own side.") : "You don't know about that."),
    run: (ctx, id) => {
      const o = ctx.S.world.ops[id];
      const r = check(ctx, { stat: "spd", skill: "stealth", dc: 13 });
      if (r.ok) { o.boost = (o.boost || 1) * 0.5; o.you = "sabotage"; stir(ctx, 20, { veil: 2, ruin: 1 }); return { text: `You quietly wreck ${facName(ctx, o.fac)}'s plans in ${D(ctx, o.d).n}.` }; }
      deed(ctx, o.fac, -12, "Caught sabotaging them");
      const guard = o.crew.map((c) => N(ctx, c)).find((n) => active(n));
      if (guard) { startCombat(ctx, { foes: [{ npc: guard.id }], why: "Caught in the act", lethal: false }); return { text: `${guard.name} catches you at it.`, combat: true }; }
      return { text: "You're seen and have to run." };
    },
  },
  joinfaction: {
    n: "Ask to join", slots: 1,
    avail: (ctx, f) => {
      const p = P(ctx), FD = ctx.data.FACTIONS[f];
      if (!FD || !F(ctx, f).alive) return "They're gone.";
      if (p.fac) return `You already answer to ${facName(ctx, p.fac)}.`;
      const fits = FD.crime || FD.kinds.some(([l]) => l.startsWith(`${p.kind}.`)) || (FD.bloc === "watch" && ["mortal", "practitioner"].includes(p.kind));
      if (!fits) return `${FD.n} don't take your kind.`;
      return standing(ctx, f) >= 30 || `${FD.n} don't know you well enough (${standing(ctx, f)}/30).`;
    },
    run: (ctx, f) => { joinFaction(ctx, f); deed(ctx, f, 10, "Joined"); return { text: `${facName(ctx, f)} take you in.` }; },
  },
  use: {
    n: "Use", slots: 0,
    avail: (ctx, id) => (has(ctx, id) && ctx.data.ITEMS[id]?.use && !ctx.data.ITEMS[id].use.dmg) || "You can't use that here.",
    run: (ctx, id) => {
      const it = ctx.data.ITEMS[id], u = it.use;
      if (u.only && !u.only.includes(kit(ctx).kind)) return { ok: false, text: `${it.n} does nothing for you.` };
      take(ctx, id);
      if (u.heal) heal(ctx, u.heal); if (u.power) meter(ctx, "power", u.power); if (u.pressure) meter(ctx, "pressure", u.pressure);
      return { text: `You use the ${it.n.toLowerCase()}.` };
    },
  },
  // ---- cases ----
  investigate: { n: "Work the case", slots: 2, trigger: "patrol", chance: 0.2, avail: investigateAvail, run: investigate },
  solve: {
    n: "Name what you're hunting", slots: 1,
    avail: (ctx, arg) => { const [id, k] = String(arg).split(":"); const a = solveAvail(ctx, id); return a !== true ? a : (ctx.data.KINDS[k] ? true : "Name a kind."); },
    run: (ctx, arg) => { const [id, k] = String(arg).split(":"); return solve(ctx, id, k); },
  },
  // ---- bounties ----
  takebounty: { n: "Take a bounty", slots: 0, avail: takeAvail, run: takeBounty },
  track: { n: "Track a bounty", slots: 2, avail: trackAvail, run: track },
  // ---- the street ----
  crime: { n: "Work for the street", slots: 2, trigger: "work", chance: 0.2, avail: crimeAvail, run: crimeJob },
  // ---- life ----
  apply: { n: "Apply for a job", slots: 1, avail: applyAvail, run: apply },
  class: { n: "Take classes", slots: 2, avail: classAvail, run: takeClass },
  court: { n: "Ask out", slots: 1, avail: courtAvail, run: court },
  child: { n: "Start a family", slots: 1, avail: childAvail, run: haveChild },
  // ---- money ----
  buy: { n: "Buy", slots: 0, avail: buyAvail, run: buy },
  sell: { n: "Sell", slots: 0, avail: sellAvail, run: sell },
  craft: { n: "Craft", slots: 1, avail: craftAvail, run: craft },
  buyhaven: { n: "Buy this place", slots: 1, avail: buyHavenAvail, run: buyHaven },
  upgrade: { n: "Improve your haven", slots: 1, avail: upgradeAvail, run: upgradeHaven },
  movein: { n: "Move in here", slots: 1, avail: moveInAvail, run: moveIn },
  buycar: { n: "Buy a car", slots: 1, avail: buyCarAvail, run: buyCar },
  carup: { n: "Work on the car", slots: 1, avail: carUpgradeAvail, run: upgradeCar },
  // ---- the Beyond ----
  enter: { n: "Cross into the Beyond", slots: 1, avail: enterAvail, run: enter },
  explore: { n: "Explore", slots: 2, beyond: true, avail: (ctx) => !!P(ctx).beyond || "You're in the waking world.", run: explore },
  zone: { n: "Go deeper", slots: 1, beyond: true, avail: moveAvail, run: moveZone },
  special: { n: "Do what's done here", slots: 2, beyond: true, avail: specialAvail, run: special },
  leave: { n: "Return to the waking world", slots: 1, beyond: true, avail: (ctx) => !!P(ctx).beyond || "You're already here.", run: leave },
  // ---- origins ----
  ability: {
    n: "Use an ability", trigger: "ambient", chance: 0.1,
    slots: (ctx, arg) => ctx.data.ABILITIES[String(arg).split("|")[0]]?.slots ?? 1,
    avail: (ctx, arg) => { const [id, t] = String(arg).split("|"); return abilityAvail(ctx, id, t || undefined); },
    run: (ctx, arg) => { const [id, t] = String(arg).split("|"); return useAbility(ctx, id, t || undefined); },
  },
  // ---- threats ----
  confront: { n: "Confront it", slots: 1, avail: confrontAvail, run: confront },
  equip: { n: "Equip", slots: 0, avail: (ctx, id) => (has(ctx, id) && ctx.data.ITEMS[id]?.slot) || "You can't equip that.", run: (ctx, id) => { equip(ctx, id); return { text: `You equip the ${ctx.data.ITEMS[id].n.toLowerCase()}.` }; } },
};

const GOAL_WORDS = { rise: "to climb", avenge: "revenge", love: "someone to love", defect: "out", flee: "to get out of town", join: "somewhere to belong", protect: "to keep their people safe" };

function pickCreature(ctx) {
  const p = P(ctx);
  const th = Object.values(ctx.S.world.threats).find((t) => t.active && t.city === p.city);
  if (th && ctx.rng.chance(0.4)) return ctx.data.LINEAGE_FOE[ctx.data.THREATS[th.id].lineage] || "revenant";
  const pool = p.lvl < 3 ? ["thinwisp", "hound", "fledge", "ghoul", "thug", "grave_rats", "poltergeist", "brimling", "cultist"]
    : p.lvl < 6 ? ["revenant", "hound", "fledge", "werewolf", "haunt", "ghoul", "drowned", "effigy", "black_dog", "thorn_wight", "null_hound"]
      : ["ripper", "wendigo", "wraith", "abyssal", "redcap", "shade", "stillwalker", "overgrowth", "lesser_herald"];
  // each city keeps something of its own in the dark
  const local = { marrow: ["bayou_lurker", "drowned"], greywater: ["drowned", "shade"], ashgrove: ["thorn_wight", "black_dog"], carrow: ["effigy", "black_dog"] }[p.city];
  if (local && ctx.rng.chance(0.25)) return ctx.rng.pick(local.filter((id) => ctx.data.ENEMIES[id].lvl <= p.lvl + 1)) || ctx.rng.pick(pool);
  return ctx.rng.pick(pool);
}
function learnOp(ctx, op) { const p = P(ctx); p.knownOps ||= []; if (!p.knownOps.includes(op.id)) p.knownOps.push(op.id); }
/** being in a district where an operation is running lets you notice it */
function noticeOps(ctx) {
  const h = here(ctx);
  for (const o of Object.values(ctx.S.world.ops)) if (o.d === h.dId && ctx.rng.chance(0.5 + skill(ctx, "investigation") * 0.08)) learnOp(ctx, o);
}

// ---------------- the act loop ----------------
/** Day-Sick (a price): time spent out under the sun, away from home, costs health */
function sunsick(ctx, slots) {
  const p = P(ctx);
  if (!slots || p.beyond || !hasFlag(ctx, "sunsick") || !isDay(ctx.S.time.slot) || p.loc === p.home || p.havens?.[p.loc]) return;
  const d = Math.min(p.hp - 1, Math.round(maxHP(ctx) * 0.04 * slots));
  if (d > 0) { p.hp -= d; if (!p.flags.sunsickToday || p.flags.sunsickToday !== today(ctx)) { p.flags.sunsickToday = today(ctx); journal(ctx, "The daylight sits on your skin like a fever.", "warn"); } }
}

export function act(ctx, id, arg) {
  const p = P(ctx);
  if (!p || p.dead) return { ok: false, text: "You're dead." };
  if (ctx.S.combat || ctx.S.story) return { ok: false, text: "Finish what's in front of you first." };
  const A = ACTIONS[id];
  if (!A) return { ok: false, text: `Unknown action ${id}.` };
  if (p.beyond && !A.beyond && !["use", "equip", "wait"].includes(id)) return { ok: false, text: "Not here. You're in the Beyond." };
  if (!p.beyond && A.beyond) return { ok: false, text: "You're in the waking world." };
  const av = A.avail(ctx, arg);
  if (av !== true) return { ok: false, text: typeof av === "string" ? av : "Not now." };
  const res = A.run(ctx, arg) || {};
  if (res.ok === false) return res;
  ctx.S.focus = A === ACTIONS.talk ? arg : null;
  const slots = (typeof A.slots === "function" ? A.slots(ctx, arg) : A.slots) + p.lost;
  p.lost = 0;
  if (res.text) journal(ctx, res.text);
  sunsick(ctx, slots);
  if (slots) advanceTime(ctx, slots);
  if (p.dead) return { ok: true, ...res };
  if (p.m.pressure >= eruptAt(ctx)) erupt(ctx);
  if (p.beyond) return { ok: true, ...res };
  if (!ctx.S.combat && !ctx.S.story && A.trigger) maybeStorylet(ctx, A.trigger, typeof A.chance === "function" ? A.chance(ctx) : A.chance ?? 0.3);
  if (!ctx.S.combat && !ctx.S.story && slots) maybeStorylet(ctx, "ambient", 0.06 * slots);
  if (!ctx.S.combat && !ctx.S.story) maybeStorylet(ctx, "hunted", 0.5);
  return { ok: true, ...res };
}

/** every action the player could take right now, with args (for the UI and bots) */
export function available(ctx) {
  const p = P(ctx), h = here(ctx), out = [];
  const add = (id, arg, label) => { if (ACTIONS[id].avail(ctx, arg) === true) out.push({ id, arg, label }); };
  if (p.beyond) {
    const R = ctx.data.REALMS[p.beyond.realm];
    add("explore", undefined, `Explore ${zoneOf(ctx).n}`);
    for (const z of Object.keys(R.zones)) add("zone", z, `Go to ${R.zones[z].n}`);
    add("special", undefined, specialName(zoneOf(ctx).special));
    add("leave", undefined, "Return to the waking world");
    add("wait", undefined, "Wait");
    for (const id of Object.keys(p.inv)) { add("use", id, `Use ${ctx.data.ITEMS[id].n}`); if (p.eq[ctx.data.ITEMS[id].slot] !== id) add("equip", id, `Equip ${ctx.data.ITEMS[id].n}`); }
    return out;
  }
  for (const id of ctx.S.world.cities[p.city].districts) for (const pl of D(ctx, id).places) add("go", `${id}/${pl.id}`, `Go to ${pl.n} (${D(ctx, id).n})`);
  for (const c of ctx.data.CITY_IDS) add("travel", c, `Travel to ${ctx.data.CITIES[c].n}`);
  add("turning", undefined, ACTIONS.turning.n);
  for (const k of ["rest", "wait", "work", "listen", "patrol"]) add(k, undefined, ACTIONS[k].n);
  for (const k of ["str", "spd", "end"]) add("train", k, `Train ${ctx.data.STATS[k].n}`);
  for (const k of Object.keys(ctx.data.SKILLS)) add("study", k, `Study ${ctx.data.SKILLS[k].n}`);
  for (const r of kit(ctx).relief) add("relief", r.id, r.n);
  for (const a of knownAbilities(ctx)) {
    if (a.target === "npc") for (const n of targetsOf(ctx, a).slice(0, 4)) add("ability", `${a.id}|${n.id}`, `${a.n}: ${n.name}`);
    else add("ability", a.id, a.n);
  }
  for (const n of near(ctx, p.loc)) { add("talk", n.id, `Talk to ${n.name}`); add("hunt", n.id, `Attack ${n.name}`); }
  for (const id of p.knownOps || []) {
    if (ctx.S.world.ops[id]?.type === "sever") { add("defend", id, `Defend ${ctx.S.world.ops[id].anchorName || "what's yours"}`); add("sabotage", id, "Sabotage it"); continue; }
    add("joinop", id, `Join ${facName(ctx, ctx.S.world.ops[id]?.fac)}`); add("warnop", id, "Warn their target"); add("sabotage", id, "Sabotage it");
  }
  for (const f of ctx.data.FACTION_IDS) add("joinfaction", f, `Join ${facName(ctx, f)}`);
  // cases, bounties, threats
  for (const c of openCases(ctx)) {
    add("investigate", c.id, `Work the case: ${c.text}`);
    for (const k of caseGuesses(ctx, c)) add("solve", `${c.id}:${k}`, `Hunt it as ${ctx.data.KINDS[k].n.toLowerCase()}`);
  }
  for (const b of board(ctx)) { add("takebounty", b.id, `Bounty: ${N(ctx, b.target)?.name} ($${b.pay})`); add("track", b.id, `Hunt ${N(ctx, b.target)?.name} (dead)`); add("track", `${b.id}|alive`, `Hunt ${N(ctx, b.target)?.name} (alive)`); }
  for (const id of Object.keys(ctx.S.world.threats)) add("confront", id, `Confront ${ctx.data.THREATS[id].boss}`);
  // work, school, love
  for (const k of Object.keys(ctx.data.CRIME_JOBS)) add("crime", k, ctx.data.CRIME_JOBS[k].n);
  for (const j of jobsHere(ctx)) add("apply", j, `Apply: ${ctx.data.JOBS[j].n}`);
  add("class", undefined, "Take classes");
  for (const n of near(ctx, p.loc)) add("court", n.id, `Ask ${n.name} out`);
  add("child", undefined, "Start a family");
  // shops, havens, the car
  const shop = shopHere(ctx);
  if (shop && !shop.closed) { for (const id of shop.stock) add("buy", id, `Buy ${ctx.data.ITEMS[id].n}`); for (const id of Object.keys(p.inv)) add("sell", id, `Sell ${ctx.data.ITEMS[id].n}`); }
  for (const r of Object.keys(ctx.data.RECIPES)) add("craft", r, `Craft: ${ctx.data.RECIPES[r].n}`);
  add("buyhaven", undefined, `Buy ${h.place.n}`); add("movein", undefined, "Move in here");
  for (const k of Object.keys(ctx.data.HAVEN_UPGRADES)) add("upgrade", k, `Haven: ${ctx.data.HAVEN_UPGRADES[k].n}`);
  add("buycar", undefined, "Buy a car");
  for (const k of Object.keys(ctx.data.CAR_UPGRADES)) add("carup", k, `Car: ${ctx.data.CAR_UPGRADES[k].n}`);
  // the Beyond
  for (const r of Object.keys(ctx.data.REALMS)) { add("enter", r, `Cross into ${ctx.data.REALMS[r].n}`); add("enter", `${r}|rite`, `A rite to open ${ctx.data.REALMS[r].n}`); }
  for (const id of Object.keys(p.inv)) { add("use", id, `Use ${ctx.data.ITEMS[id].n}`); if (p.eq[ctx.data.ITEMS[id].slot] !== id) add("equip", id, `Equip ${ctx.data.ITEMS[id].n}`); }
  return out;
}

/** the world reports back on operations the player touched */
export function onOpEnd(ctx, op, ok, aborted) {
  const p = P(ctx); if (!p) return;
  if (p.knownOps) p.knownOps = p.knownOps.filter((id) => id !== op.id && ctx.S.world.ops[id]);
  if (!op.you || aborted) return;
  const where = D(ctx, op.d).n;
  if (op.you === "join") {
    deed(ctx, op.fac, ok ? 8 : 3, ok ? `Helped them in ${where}` : `Stood with them in ${where}`);
    if (ok) { stir(ctx, 35, { word: 2, blood: 1 }); money(ctx, 40); }
    journal(ctx, `${facName(ctx, op.fac)}'s move in ${where} ${ok ? "worked. They won't forget you were there." : "failed, but you were there."}`, ok ? "good" : "");
  } else if (op.you === "warn" && !ok) {
    deed(ctx, op.target, 5, `Their warning in ${where} held`);
    journal(ctx, `Your warning paid off: ${facName(ctx, op.fac)} came up empty in ${where}.`, "good");
  } else if (op.you === "sabotage" && !ok) {
    stir(ctx, 25, { veil: 2, ruin: 1 });
    if (op.target && ctx.data.FACTIONS[op.target]) deed(ctx, op.target, 6, `Wrecked a move against them in ${where}`, { spread: false });
    journal(ctx, `${facName(ctx, op.fac)}'s plans in ${where} fell apart. You know why.`, "good");
  }
}
