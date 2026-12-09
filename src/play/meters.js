// The shared Pressure / Moral / Power engine (lore bible §3). Each kind supplies
// numbers and flavor in data/kits.js; this file is the one place that runs them.

import { N, D, today, alive, npcs, record } from "../sim/util.js";
import { killNPC, woundNPC } from "../sim/npcs.js";
import { raiseStrain } from "../sim/veil.js";
import { P, kit, meter, heal, maxHP, moonState, hasFlag, journal, here, remember, pmods } from "./character.js";
import { stir, natureOf } from "./becoming.js";

/** where Pressure tips over: 100, less whatever your prices have taken */
export const eruptAt = (ctx) => 100 - Math.min(30, pmods(ctx).meter.erupt || 0);
const atHome = (p) => p.loc === p.home || !!p.havens?.[p.loc];

/** once per game day */
export function playerDay(ctx) {
  const p = P(ctx); if (!p || p.dead) return;
  const kt = kit(ctx), M = kt.meters;
  let dp = M.pressure.daily;
  if (kt.moon) {
    const ms = moonState(ctx);
    if (ms) {
      if (hasFlag(ctx, "anchored")) dp += kt.moon[ms].pressure * 0.3;
      else { dp += kt.moon[ms].pressure; if (ms === "full") journal(ctx, "The moon is full. Your skin doesn't fit.", "warn"); }
    }
  }
  if (dp > 0 && hasFlag(ctx, "slowhunger")) dp *= 0.6;
  if (dp > 0 && hasFlag(ctx, "steadytorment")) dp *= 0.7;
  if (dp > 0 && hasFlag(ctx, "steadyslip")) dp *= 0.7;
  if (kt.kind === "fae" && here(ctx).d.strain < 10 && here(ctx).d.pros > 55) dp += 3; // the Drab is heaviest where life is most ordinary
  const pm = pmods(ctx).meter;
  if (dp > 0 && pm.pressureDaily) dp *= Math.max(0.1, 1 + pm.pressureDaily / 100);
  meter(ctx, "pressure", dp);
  // Earthbound and its kin: power only comes back where you sleep
  if (!hasFlag(ctx, "homebound") || atHome(p)) meter(ctx, "power", M.power.daily + pm.powerDaily);
  heal(ctx, maxHP(ctx) * (p.m.power > 20 || !["vampire", "ravenous"].includes(kt.kind) ? 0.12 : 0.04));
  if (p.flags.wounded && p.hp >= maxHP(ctx) * 0.6) delete p.flags.wounded;
  if (p.m.moral <= 0 && !p.flags.lostSelf) {
    p.flags.lostSelf = true;
    journal(ctx, `Your ${kt.names.moral} is gone. Something else is making the decisions now.`, "bad");
  }
  if (p.m.pressure >= eruptAt(ctx)) erupt(ctx);
}

/** Pressure has peaked: the kind's Eruption */
export function erupt(ctx) {
  const p = P(ctx), kt = kit(ctx), E = kt.erupt;
  if ((p.flags.skipErupt || 0) >= today(ctx)) { // chained, warded or held: this one passes
    delete p.flags.skipErupt;
    meter(ctx, "pressure", 60 - p.m.pressure);
    journal(ctx, "It comes for you, and the chains hold. This time.", "good");
    return;
  }
  const h = here(ctx);
  p.stats.eruptions++;
  journal(ctx, `${E.n}. ${E.d}`, "bad");
  if (E.hurt) p.hp = Math.max(1, Math.round(p.hp - maxHP(ctx) * E.hurt));
  if (E.strain) raiseStrain(ctx, h.dId, E.strain * (hasFlag(ctx, "seenTrue") ? 1.5 : 1), p.fac);
  if (E.victim) {
    const pool = npcs(ctx, (n) => alive(n) && n.status !== "jailed" && n.home.startsWith(`${h.dId}/`) && !n.leader && !p.party.includes(n.id));
    const v = ctx.rng.pick(pool.length ? pool : npcs(ctx, (n) => alive(n) && n.city === p.city && !n.leader && !p.party.includes(n.id)));
    if (v) {
      if (ctx.rng.chance(E.victim)) {
        killNPC(ctx, v, `was found torn apart in ${h.d.n}`, "you", { vis: 0.7 });
        p.stats.kills++;
        journal(ctx, `When it's over, ${v.name} is dead.`, "bad");
        if (kt.killCost?.human && v.kind === "mortal") meter(ctx, "moral", -kt.killCost.human);
      } else {
        woundNPC(ctx, v, ctx.rng.int(6, 15));
        remember(ctx, v, -35, "You attacked them");
        journal(ctx, `${v.name} got away from you, bleeding.`, "bad");
        record(ctx, { t: "victim", city: p.city, d: h.dId, npcs: [v.id], text: `${v.name} was attacked in ${h.d.n} by something that wasn't quite a person.`, vis: 0.5 });
      }
    }
  }
  meter(ctx, "pressure", (E.pressureAfter ?? 30) - p.m.pressure);
  if (E.moral) meter(ctx, "moral", E.moral);
  if (E.lose) p.lost += E.lose;
  ctx.bus.emit("eruption", E);
}

/** a relief action (feeding, running the woods, grounding...) */
export function relieve(ctx, rid) {
  const p = P(ctx), kt = kit(ctx);
  const R = kt.relief.find((r) => r.id === rid);
  if (!R) return { ok: false, text: "You can't do that." };
  if ((p.flags.switchOff || 0) >= today(ctx)) return { ok: false, text: "The switch is off. Nothing eases, because nothing touches you." };
  const h = here(ctx);
  const out = [];
  if (R.item) { const has = (p.inv[R.item] || 0) > 0; if (!has) return { ok: false, text: `You need a ${ctx.data.ITEMS[R.item].n.toLowerCase()}.` }; p.inv[R.item]--; if (!p.inv[R.item]) delete p.inv[R.item]; }
  if (R.money) { if (p.money < -R.money) return { ok: false, text: "You can't afford it." }; p.money += R.money; }
  let victim = null;
  if (R.victim) {
    const present = npcs(ctx, (n) => alive(n) && n.status === "ok" && (n.places.social?.startsWith(`${h.dId}/`) || n.home.startsWith(`${h.dId}/`)) && !p.party.includes(n.id) && !n.leader);
    victim = ctx.rng.pick(present.filter((n) => n.kind === "mortal")) || ctx.rng.pick(present);
    if (!victim) return { ok: false, text: "There's nobody alone enough tonight." };
  }
  // Only Blood Will Do: anything short of a living vein works half as well
  const rb = (1 + pmods(ctx).meter.relief / 100) * (hasFlag(ctx, "bloodOnly") && !R.victim ? 0.5 : 1);
  if (R.pressure) meter(ctx, "pressure", R.pressure < 0 ? R.pressure * rb : R.pressure);
  if (R.power) meter(ctx, "power", R.power > 0 ? R.power * rb : R.power);
  if (R.moral) meter(ctx, "moral", R.moral);
  if (R.strain) raiseStrain(ctx, h.dId, R.strain * (hasFlag(ctx, "seenTrue") ? 1.5 : 1), p.fac);
  out.push(R.d || `${R.n}.`);
  if (victim) {
    p.stats.feeds++;
    const hungry = p.m.pressure > 50; // still starving after the first draught
    const careful = hasFlag(ctx, "feedclean") || ctx.rng.chance(hungry ? 0.75 : 0.95);
    if (careful) {
      remember(ctx, victim, -5, null);
      out.push(`You drink from ${victim.name} and stop in time. They won't remember much.`);
    } else {
      killNPC(ctx, victim, `was found drained in ${h.d.n}`, "you", { vis: 0.6 });
      p.stats.kills++;
      if (kt.killCost?.human) meter(ctx, "moral", -kt.killCost.human);
      raiseStrain(ctx, h.dId, 8, p.fac);
      out.push(`You don't stop in time. ${victim.name} is dead.`);
    }
  }
  // easing your nature feeds it: Appetite when someone paid for it, otherwise whatever your kind hungers for most
  const H = natureOf(ctx).hunger;
  stir(ctx, 5, R.cur || (victim ? "appetite" : Object.keys(H).sort((a, b) => H[b] - H[a])[0]));
  journal(ctx, out.join(" "), victim && out.length > 1 && /dead/.test(out[out.length - 1]) ? "bad" : "");
  return { ok: true, text: out.join(" "), victim: victim?.id || null };
}
