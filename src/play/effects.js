// Player-side effects and conditions for the data DSL. World effects live in
// sim/effects.js; these write to the player, their standing and their people.
//
// Effects:
//   money {v} · hp {v} (negative hurts; never kills) · xp {v} · meter {k: pressure|moral|power, v}
//   item {id, n} · takeItem {id, n} · standing {f, v, why} · opinion {n, v, note} · bond {n, t, v}
//   trait {id} · lore {tpl} · journal {text, tone} · party {n} (joins you) · leave {n}
//   opBoost {o, m, you} (help or hinder a running operation)
//   skill {k, v} · lose {slots} · flag {k, v} · goal {n, t, target} · joinFaction {f} · rumor {text, d, rel}
//
// Conditions (storylet `req`): see COND below; each takes the condition object and
// the current scope and returns true/false.

import { registerFx, hasFx } from "../core/fx.js";
import { clamp, nextId } from "../core/state.js";
import { moonPhase, isNight } from "../core/clock.js";
import { F, N, D, today, alive, active, atWar, hostile, ctl, topController } from "../sim/util.js";
import { relate } from "../sim/relations.js";
import { presentAt } from "../sim/npcs.js";
import { level } from "../sim/veil.js";
import { stir, inferCurrents } from "./becoming.js";
import {
  P, kit, meter, heal, hurt, money, give, take, deed, remember, addTrait, journal, here, has, standing, stat, skill, hasFlag, joinFaction, tally,
} from "./character.js";

let done = false;
export function registerPlayFx() {
  if (done || hasFx("money")) { done = true; return; }
  done = true;
  registerFx("money", (ctx, e) => money(ctx, e.v));
  registerFx("hp", (ctx, e) => (e.v >= 0 ? heal(ctx, e.v) : P(ctx).hp > 1 && hurt(ctx, Math.min(-e.v, P(ctx).hp - 1))));
  // a deed: residue for the Becoming. Without `cur`, the rest of the outcome says what it fed
  registerFx("xp", (ctx, e, scope, list) => stir(ctx, e.v, e.cur || inferCurrents(list)));
  registerFx("meter", (ctx, e) => meter(ctx, e.k, e.v));
  registerFx("item", (ctx, e) => give(ctx, e.id, e.n || 1));
  registerFx("takeItem", (ctx, e) => take(ctx, e.id, e.n || 1));
  registerFx("standing", (ctx, e) => e.f && deed(ctx, e.f, e.v, e.why || "Something you did"));
  registerFx("opinion", (ctx, e) => remember(ctx, N(ctx, e.n), e.v, e.note || null));
  registerFx("bond", (ctx, e) => N(ctx, e.n) && relate(ctx, "you", e.n, e.t, e.v ?? 50));
  registerFx("trait", (ctx, e) => addTrait(ctx, e.id));
  registerFx("lore", (ctx, e) => { P(ctx).lore[e.tpl] = true; });
  registerFx("journal", (ctx, e) => journal(ctx, e.text, e.tone || ""));
  registerFx("party", (ctx, e) => { const p = P(ctx); if (N(ctx, e.n) && !p.party.includes(e.n) && p.party.length < 3) { p.party.push(e.n); journal(ctx, `${N(ctx, e.n).name} is with you now.`, "good"); } });
  registerFx("leave", (ctx, e) => { const p = P(ctx); p.party = p.party.filter((x) => x !== e.n); });
  registerFx("skill", (ctx, e) => { const p = P(ctx); p.skills[e.k] = clamp((p.skills[e.k] || 0) + e.v, 0, 5); });
  registerFx("lose", (ctx, e) => { P(ctx).lost += e.slots || 1; });
  registerFx("flag", (ctx, e) => { P(ctx).flags[e.k] = e.v ?? true; });
  registerFx("goal", (ctx, e) => { const n = N(ctx, e.n); if (n) n.goal = { t: e.t, target: e.target || null, since: today(ctx) }; });
  registerFx("joinFaction", (ctx, e) => joinFaction(ctx, e.f));
  registerFx("tally", (ctx, e) => tally(ctx, e.k, e.v ?? 1));
  // arcs: { fx: "arc", id, stage?, npc?, done?, failed? }  (npc: "$role" to remember who the arc is about)
  registerFx("arc", (ctx, e) => {
    const a = (P(ctx).arcs[e.id] ||= { stage: 0, since: today(ctx), npc: null, done: null });
    if (e.npc) a.npc = e.npc;
    if (e.stage !== undefined) { a.stage = e.stage; a.at = today(ctx); }
    if (e.done || e.failed) { a.done = e.failed ? "failed" : "done"; a.at = today(ctx); journal(ctx, `${ctx.data.ARCS[e.id]?.n || e.id}: ${e.failed ? "it's over, and not how you wanted" : "the story ends"}.`, e.failed ? "bad" : "good"); }
  });
  registerFx("threatLore", (ctx, e) => { const p = P(ctx); p.threatLore[e.id] = (p.threatLore[e.id] || 0) + (e.v ?? 1); });
  registerFx("trialPass", (ctx) => { const p = P(ctx); if (p.fac) p.flags[`trial_${p.fac}_${p.rank + 1}`] = true; });
  registerFx("openCase", (ctx, e, scope) => ctx.bus.emit("openCase", e, scope));
  registerFx("sellLoot", (ctx) => { const p = P(ctx); let t = 0; for (const id of Object.keys(p.inv)) if (ctx.data.ITEMS[id].loot) { t += ctx.data.ITEMS[id].price * p.inv[id]; delete p.inv[id]; } if (t) money(ctx, t); });
  registerFx("opBoost", (ctx, e) => { const o = ctx.S.world.ops[e.o]; if (o) { o.boost = (o.boost || 1) * e.m; if (e.you) o.you = e.you; } });
  registerFx("rumor", (ctx, e) => {
    const h = here(ctx);
    ctx.S.world.rumors.push({ id: nextId(ctx.S, "r"), day: today(ctx), city: P(ctx).city, d: e.d || h.dId, t: "story", text: e.text, rel: e.rel ?? 0.7, true: true, heat: 15, facs: e.facs || [], npcs: e.npcs || [], ...(e.about ? { about: e.about } : {}) });
  });
}

const cmp = (v, c) => (c.gte === undefined || v >= c.gte) && (c.lte === undefined || v <= c.lte) && (c.eq === undefined || v === c.eq);
const val = (x, scope) => (typeof x === "string" && x[0] === "$" ? scope[x.slice(1)] : x);

/** condition checks; each (ctx, c, scope) => bool */
export const COND = {
  kind: (ctx, c) => c.in.includes(P(ctx).kind),
  notKind: (ctx, c) => !c.in.includes(P(ctx).kind),
  lineage: (ctx, c) => c.in.includes(P(ctx).lin),
  night: (ctx) => isNight(ctx.S.time.slot),
  day: (ctx) => !isNight(ctx.S.time.slot),
  moon: (ctx, c) => moonPhase(ctx.S.time.day, ctx.S.time.moonOff || 0).name === c.is,
  use: (ctx, c) => c.in.includes(here(ctx).place.use),
  city: (ctx, c) => c.in.includes(P(ctx).city),
  strain: (ctx, c) => cmp(here(ctx).d.strain, c),
  danger: (ctx, c) => cmp(here(ctx).d.danger, c),
  pros: (ctx, c) => cmp(here(ctx).d.pros, c),
  control: (ctx, c, s) => cmp(ctl(here(ctx).d, val(c.f, s)), c),
  topControl: (ctx, c, s) => topController(here(ctx).d) === val(c.f, s),
  veil: (ctx, c) => (level(here(ctx).d.strain)?.id || "calm") === c.is,
  standing: (ctx, c, s) => cmp(standing(ctx, val(c.f, s)), c),
  money: (ctx, c) => cmp(P(ctx).money, c),
  pressure: (ctx, c) => cmp(P(ctx).m.pressure, c),
  moral: (ctx, c) => cmp(P(ctx).m.moral, c),
  power: (ctx, c) => cmp(P(ctx).m.power, c),
  lvl: (ctx, c) => cmp(P(ctx).lvl, c),
  stat: (ctx, c) => cmp(stat(ctx, c.k), c),
  skill: (ctx, c) => cmp(skill(ctx, c.k), c),
  has: (ctx, c) => has(ctx, c.item),
  flag: (ctx, c) => !!P(ctx).flags[c.k] === (c.v ?? true),
  pflag: (ctx, c) => hasFlag(ctx, c.k),
  member: (ctx, c, s) => (c.f ? P(ctx).fac === val(c.f, s) : !!P(ctx).fac) === (c.v ?? true),
  war: (ctx, c, s) => atWar(ctx, val(c.a, s), val(c.b, s)),
  hostile: (ctx, c, s) => hostile(ctx, val(c.a, s), val(c.b, s)),
  alive: (ctx, c) => !!F(ctx, c.f)?.alive,
  threat: (ctx, c) => Object.values(ctx.S.world.threats).some((t) => t.active && t.city === P(ctx).city && (!c.id || t.id === c.id) && t.stage >= (c.gte || 0)),
  party: (ctx, c) => cmp(P(ctx).party.length, c),
  seen: (ctx, c) => !!P(ctx).seen[c.id] === (c.v ?? true),
  chance: (ctx, c) => ctx.rng.chance(c.p),
  hp: (ctx, c) => cmp(P(ctx).hp, c),
  tally: (ctx, c) => cmp(P(ctx).stats[c.k] || 0, c),
  not: (ctx, c, s) => !testAll(ctx, [c.c], s),
  any: (ctx, c, s) => c.of.some((x) => testAll(ctx, [x], s)),
  tag: (ctx, c) => c.in.includes(here(ctx).place.tag),
  // the person an arc is about is dead, gone or locked away
  arcGone: (ctx, c) => { const a = P(ctx).arcs[c.id]; return !!a && !a.done && !!a.npc && !active(N(ctx, a.npc)); },
  // arc stage: { q: "arc", id, stage } (stage omitted: the arc hasn't started); { q: "arc", id, done: true }
  arc: (ctx, c) => { const a = P(ctx).arcs[c.id]; if (c.done) return !!a?.done; if (c.stage === undefined) return !a; return !!a && !a.done && a.stage === c.stage && today(ctx) - (a.at ?? a.since) >= (c.wait ?? 0); },
  // { q: "path", id, gte } nodes on an old path: the Aspect it became, where step 1 held the first two nodes
  path: (ctx, c) => (P(ctx).aspects?.[c.id] || 0) >= Math.max(1, (c.gte ?? 1) - 1),
  // the Becoming: { q: "aspect", id, gte } steps taken · { q: "depth", gte } Turnings taken · { q: "current", k, gte } lifetime residue
  aspect: (ctx, c) => (P(ctx).aspects?.[c.id] || 0) >= (c.gte ?? 1),
  depth: (ctx, c) => cmp(P(ctx).depth || 0, c),
  current: (ctx, c) => cmp(P(ctx).cur?.[c.k] || 0, c),
  // where you are: home (or a haven of yours), alone (nobody here but your party), the time of day, a moon worth seeing by
  athome: (ctx) => { const p = P(ctx); return !p.beyond && (p.loc === p.home || !!p.havens?.[p.loc]); },
  alone: (ctx) => { const p = P(ctx); return !p.beyond && !presentAt(ctx, p.loc, ctx.S.time.slot).some((n) => !p.party.includes(n.id)); },
  slot: (ctx, c) => c.in.includes(ctx.S.time.slot),
  moonLit: (ctx) => { const i = moonPhase(ctx.S.time.day, ctx.S.time.moonOff || 0).idx; return i >= 2 && i <= 6; },
  // { q: "bondHere", t } someone bound to you (of a type) is here with you
  bondHere: (ctx, c) => { const p = P(ctx); return presentAt(ctx, p.loc, ctx.S.time.slot).concat(p.party.map((id) => N(ctx, id)).filter(Boolean)).some((n) => p.bonds?.[n.id] && (!c.t || p.bonds[n.id].t === c.t)); },
  // { q: "bond", t?, n? ("$role") } you hold a bond (of a type, or over someone); { count: {gte} }
  bond: (ctx, c, scope) => {
    const bs = Object.entries(P(ctx).bonds || {}).filter(([id, b]) => (!c.t || b.t === c.t) && (!c.n || id === val(c.n, scope)));
    return c.count ? cmp(bs.length, c.count) : bs.length > 0;
  },
  // { q: "mark", t, at: "district"|"place", none?: true } a mark of yours is (or isn't) here
  mark: (ctx, c) => {
    const at = c.at === "place" ? P(ctx).loc : here(ctx).dId;
    const m = ctx.S.world.marks?.[`${c.t}:${at}`];
    const on = !!m && m.until >= today(ctx);
    return c.none ? !on : on;
  },
};
export function testAll(ctx, conds = [], scope = {}) {
  for (const c of conds) {
    const fn = COND[c.q];
    if (!fn) throw new Error(`unknown condition "${c.q}"`);
    if (!fn(ctx, c, scope)) return false;
  }
  return true;
}
