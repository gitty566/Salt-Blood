// The Beyond. You cross by your nature, an item, or a rite at a threshold place.
// The Gloaming refuses the living: only the dead and psychopomps walk in, and
// anyone else must die a little first (a death-rite), and get out within three
// days or stay forever. While you're Beyond, the waking world goes on without you.

import { today } from "../sim/util.js";
import { startCombat } from "./combat.js";
import { openCases } from "./cases.js";
import { stir } from "./becoming.js";
import {
  P, here, check, odds, maxHP, hurt, heal, meter, money, give, has, take, deed, journal, tally, standing, hasFlag,
} from "./character.js";

// threshold places where a rite or an item can open the way
const GATES = {
  thinning: ["grove", "woods", "gate", "crossroads", "park", "river"],
  gloaming: ["cemetery", "crypt", "hospital"],
  deep: ["crossroads", "ruin"],
  choir: ["church", "seal"],
  wilds: ["seal", "ruin", "quarry", "woods"],
};
const GLOAMING_DAYS = 3;

/** how (or whether) you can cross into a realm now: { ok, how } or { ok: false, why, rite } */
export function canEnter(ctx, realm) {
  const R = ctx.data.REALMS[realm], p = P(ctx), E = R?.enter;
  if (!R) return { ok: false, why: "There's no such place." };
  if (p.beyond) return { ok: false, why: "You're already Beyond." };
  if (E.needThreat && !E.needThreat.some((t) => ctx.S.world.threats[t]?.active)) return { ok: false, why: "The way is sealed. Nothing has torn it open." };
  if (E.notFlag && (p.flags[E.notFlag] || hasFlag(ctx, E.notFlag))) return { ok: false, why: "Those doors are closed to you." };
  if (E.kinds?.includes(p.kind) || E.lineages?.includes(p.lin)) return { ok: true, how: "native" };
  if (E.flag && p.flags[E.flag]) return { ok: true, how: "contract" };
  const atGate = GATES[realm].includes(here(ctx).place.tag);
  if (E.item && has(ctx, E.item)) return atGate ? { ok: true, how: "item" } : { ok: false, why: `Your ${ctx.data.ITEMS[E.item].n.toLowerCase()} could open the way, at the right kind of place.` };
  if (E.rite) return { ok: false, why: atGate ? "Only a rite will open the way for you." : "Your kind can't cross from here. A rite at the right place might do it.", rite: atGate ? E.rite : null };
  return { ok: false, why: "Your kind can't go there." };
}

/** arg "realm" or "realm|rite" */
export function enterAvail(ctx, arg) {
  const [realm, how] = String(arg).split("|");
  const c = canEnter(ctx, realm);
  if (how === "rite") return c.rite ? true : c.ok ? "You don't need a rite." : c.why;
  return c.ok || c.why;
}
export function riteOdds(ctx, realm) { const c = canEnter(ctx, realm); return c.rite ? odds(ctx, c.rite) : null; }

export function enter(ctx, arg) {
  const [realm, how] = String(arg).split("|");
  const R = ctx.data.REALMS[realm], p = P(ctx);
  const c = canEnter(ctx, realm);
  let text;
  if (how === "rite") {
    const rite = c.rite;
    const r = check(ctx, rite);
    hurt(ctx, Math.min(p.hp - 1, Math.round(maxHP(ctx) * rite.hp * (r.ok ? 1 : 0.5))));
    if (rite.moral) meter(ctx, "moral", -rite.moral);
    tally(ctx, "rites");
    if (!r.ok) return { text: `The rite fails. You pay its price anyway, and ${R.n} stays shut.` };
    text = rite.death ? `Your heart stops. For a long, grey moment you are dead, and the Gloaming lets you in. You have ${GLOAMING_DAYS} days before it decides to keep you.` : `The rite tears a way open into ${R.n}.`;
  } else if (c.how === "item") { take(ctx, R.enter.item); text = `The ${ctx.data.ITEMS[R.enter.item].n.toLowerCase()} opens a way into ${R.n}.`; }
  else text = c.how === "contract" ? `Your contract is a passport. ${R.n} lets you in.` : `You step sideways into ${R.n}.`;
  const zone = Object.keys(R.zones)[0];
  p.beyond = { realm, zone, since: today(ctx), from: p.loc, did: {}, deadline: how === "rite" && R.enter.rite.death ? today(ctx) + GLOAMING_DAYS : null };
  ctx.bus.emit("beyond", { realm, how: how || c.how });
  return { text: `${text} ${R.zones[zone].d}` };
}

export const zoneOf = (ctx) => { const b = P(ctx).beyond; return b ? ctx.data.REALMS[b.realm].zones[b.zone] : null; };

export function moveAvail(ctx, z) { const b = P(ctx).beyond; if (!b) return "You're in the waking world."; if (!ctx.data.REALMS[b.realm].zones[z]) return "There's no such place here."; return z !== b.zone || "You're already here."; }
export function moveZone(ctx, z) { const b = P(ctx).beyond; b.zone = z; return { text: `${ctx.data.REALMS[b.realm].zones[z].n}. ${ctx.data.REALMS[b.realm].zones[z].d}` }; }

/** look around: something finds you, or you find something */
export function explore(ctx) {
  const Z = zoneOf(ctx), { rng } = ctx;
  stir(ctx, 6, "wild");
  if (rng.chance(Z.danger / 130)) {
    const lvl = Math.max(1, Math.round(P(ctx).lvl + (Z.danger - 45) / 12));
    startCombat(ctx, { foes: [{ tpl: rng.pick(Z.foes), lvl }], single: true, why: `In ${Z.n}`, deadly: Z.danger >= 70, tag: { beyond: true } });
    return { text: `Something in ${Z.n} has noticed you.`, combat: true };
  }
  if (rng.chance(0.55)) { const it = rng.pick(Z.finds); give(ctx, it); return { text: `You find ${ctx.data.ITEMS[it].n.toLowerCase()}.` }; }
  return { text: `You wander ${Z.n}. Nothing here wants you, for now.` };
}

const SPECIAL_NAMES = {
  commune: "Commune with the spirits", totem: "Bargain with a totem", court: "Present yourself at court", speakdead: "Speak with the dead",
  tether: "Tend your tethers", quiet: "Listen to the Quiet", contract: "Sign something", rescue: "Pull someone off the Racks", petition: "Petition the Gate",
  trophy: "Hunt something ancient", river: "Drink from the First River",
};
export const specialName = (k) => SPECIAL_NAMES[k] || k;
export function specialAvail(ctx) {
  const b = P(ctx).beyond, Z = zoneOf(ctx);
  if (!Z?.special) return "There's nothing like that here.";
  if (b.did[b.zone]) return "You've done what you can here this time.";
  if (Z.special === "river" && P(ctx).flags.drankRiver) return "You've drunk from it once. Once is all anyone gets.";
  return true;
}
export function special(ctx) {
  const p = P(ctx), b = p.beyond, Z = zoneOf(ctx), { rng } = ctx;
  b.did[b.zone] = true;
  const spiritual = ["werewolf", "spiritkin", "fae", "believed"].includes(p.kind);
  switch (Z.special) {
    case "commune":
      if (spiritual) { meter(ctx, "pressure", -25); meter(ctx, "power", 20); return { text: "The spirits of the place gather round. The pressure inside you eases." }; }
      stir(ctx, 20, { wild: 1, lore: 1 }); return { text: "The spirits don't trust you, but you learn a great deal just by watching them." };
    case "totem": {
      const r = check(ctx, { stat: "wil", skill: "occult", dc: 14 });
      if (r.ok) { meter(ctx, "power", 30); meter(ctx, "pressure", -20); stir(ctx, 30, { wild: 2, word: 1 }); deed(ctx, "moonbound", 5, "Bargained with a totem", { spread: false }); return { text: "A great spirit hears you out, and gives you something of itself." }; }
      hurt(ctx, Math.min(p.hp - 1, maxHP(ctx) * 0.15)); return { text: "The totem is insulted. It makes sure you know." };
    }
    case "court": {
      const f = Z.court;
      const r = check(ctx, { stat: "cha", skill: "persuasion", dc: 14 - (standing(ctx, f) >= 25 ? 2 : 0) });
      if (r.ok) { deed(ctx, f, 6, "Presented yourself in their own house"); stir(ctx, 25, { word: 2, wild: 1 }); return { text: "You're received, and remembered." }; }
      deed(ctx, f, -4, "Embarrassed yourself at their court", { spread: false });
      startCombat(ctx, { foes: [{ tpl: rng.pick(Z.foes) }], why: "Thrown out of court", lethal: false, deadly: false, tag: { beyond: true } });
      return { text: "Someone takes offense, and a champion steps forward.", combat: true };
    }
    case "speakdead": {
      let n = 0;
      for (const c of openCases(ctx)) if (c.clues < 3) { c.clues++; n++; }
      stir(ctx, 15, { lore: 2, wild: 1 });
      return { text: n ? `The newly dead remember how they died. ${n} of your cases move forward.` : "The dead talk and talk. None of it is about anything you need." };
    }
    case "tether":
      if (p.kind === "dead") { meter(ctx, "moral", 8); meter(ctx, "pressure", -15); return { text: "You find the threads that hold you to the world and tie them tighter." }; }
      stir(ctx, 10, { lore: 1, wild: 1 }); return { text: "You see the threads that hold ghosts to the world. You have none here; you're only visiting." };
    case "quiet":
      meter(ctx, "moral", -2);
      if (rng.chance(0.35)) { startCombat(ctx, { foes: [{ tpl: "wraith", lvl: p.lvl + 2 }], why: "Something in the Quiet", deadly: true, tag: { beyond: true } }); return { text: "Something old turns to look at you.", combat: true }; }
      give(ctx, "grace_ash"); stir(ctx, 30, { wild: 2, veil: 1 }); return { text: "In the silence where gods end, you find a pinch of grey ash that still remembers light." };
    case "contract": {
      const v = money(ctx, rng.int(300, 800));
      tally(ctx, "deals"); p.flags.deal = true; meter(ctx, "moral", -5); deed(ctx, "deep", 5, "Did business in the Lines", { spread: false });
      return { text: `You sign. $${v} appears in your pocket, and something else appears in a ledger somewhere.` };
    }
    case "rescue":
      startCombat(ctx, { foes: [{ tpl: "demon", lvl: p.lvl + 1 }], why: "Pulling a soul off the Racks", deadly: true, tag: { beyond: true }, onWin: [{ fx: "meter", k: "moral", v: 8 }, { fx: "standing", f: "choir", v: 5, why: "Freed a soul from the Racks" }, { fx: "xp", v: 40, cur: { ward: 2, wild: 1, blood: 1 } }] });
      return { text: "You pick one of them, and the Rack's keeper comes for you.", combat: true };
    case "petition":
      if (p.kind === "celestial") { meter(ctx, "pressure", -30); meter(ctx, "power", 20); tally(ctx, "orders"); return { text: "For a moment the silence above isn't silent at all." }; }
      heal(ctx, maxHP(ctx) * 0.5); stir(ctx, 10, { ward: 1, wild: 1 }); return { text: "Nobody answers. But the light here mends you anyway." };
    case "trophy":
      startCombat(ctx, { foes: [{ tpl: rng.pick(Z.foes), lvl: p.lvl + 3, elite: "elder", boss: true }], why: "A hunt in the Wilds Before", deadly: true, tag: { beyond: true }, onWin: [{ fx: "xp", v: 120, cur: { blood: 2, wild: 2, spectacle: 1 } }, { fx: "item", id: "ichor", n: 2 }] });
      return { text: "You find something that has been alive since before people. It finds you too.", combat: true };
    case "river": {
      p.flags.drankRiver = true;
      const k = rng.pick(Object.keys(p.base)); p.base[k]++;
      if (p.kind !== "mythborn") meter(ctx, "moral", -5);
      ctx.bus.emit("mods");
      return { text: `You drink, and remember what you were before you were anything. Your ${ctx.data.STATS[k].n} grows, and some smaller memories wash away.` };
    }
  }
  return { text: "Nothing happens." };
}

export function leave(ctx) {
  const p = P(ctx), b = p.beyond;
  const R = ctx.data.REALMS[b.realm];
  p.loc = b.from; p.beyond = null;
  return { text: `You come back from ${R.n}. ${today(ctx) - b.since ? `${today(ctx) - b.since} days have passed here.` : "Hardly any time has passed here."}` };
}

/** the Gloaming keeps the living who overstay */
function beyondDay(ctx) {
  const p = P(ctx); if (!p?.beyond || p.dead) return;
  const b = p.beyond;
  if (b.deadline && today(ctx) > b.deadline) {
    p.dead = { cause: "stayed too long in the Gloaming, and it kept them", day: today(ctx) };
    journal(ctx, "The grey closes over you. The Gloaming has decided you belong to it.", "bad");
    ctx.bus.emit("playerDied", p.dead);
  } else if (b.deadline) journal(ctx, `The cold is in your bones. ${b.deadline - today(ctx) + 1} day${b.deadline - today(ctx) ? "s" : ""} left before the Gloaming keeps you.`, "warn");
}

export function registerBeyond(ctx) { ctx.bus.on("day", () => beyondDay(ctx), 68); }
