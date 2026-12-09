// Grooves: world abilities remember how you use them. Every use is read on five
// axes (noise, reach, heart, ground, hour); when one way of using it holds
// for long enough, the ability sets into that shape for good: a Hushed
// Mesmerize, a Cruel Hex. A second groove can set later, on another axis.
//
// p.grooves[abilityId] = { u: uses, l: { axis: [leans toward pole 0, pole 1] }, set: [pole, ...] }

import { isNight } from "../core/clock.js";
import { relOf } from "../sim/relations.js";
import { markAt } from "../sim/marks.js";
import { P, journal } from "./character.js";
import { natureOf } from "./becoming.js";
import { potency } from "./anchors.js";

const CLOSE = new Set(["friend", "kin", "lover", "spouse", "sire", "pack", "ally", "mentor"]);

export const grooveOf = (ctx, id) => P(ctx).grooves?.[id] || null;
export const groovesSet = (ctx, id) => grooveOf(ctx, id)?.set || [];
export const hasGroove = (ctx, id, pole) => groovesSet(ctx, id).includes(pole);

/** is this person yours: bound, made by you, or close */
export function isIntimate(ctx, t) {
  if (!t) return false;
  const p = P(ctx);
  if (p.bonds?.[t.id] || t.sire === "you") return true;
  const r = relOf(ctx, "you", t.id);
  return !!(r && CLOSE.has(r.t));
}
/** home, a haven, or ground you've marked */
export function onYourGround(ctx) {
  const p = P(ctx), d = p.loc.split("/")[0];
  if (p.loc === p.home || p.havens?.[p.loc]) return true;
  return ["ward", "territory", "shrine", "haunt", "anchor"].some((t) => markAt(ctx, t, d) || markAt(ctx, t, p.loc));
}

/** how this use leans on each axis: { axis: 0 | 1 } (missing = no lean) */
export function readUse(ctx, a, { t = null, success = true, harmed = false, loud = 0 } = {}) {
  const p = P(ctx), out = {};
  out.noise = loud > 0 ? 1 : 0;
  if (t) out.reach = isIntimate(ctx, t) ? 0 : 1;
  const moral = p.m.moral ?? 50;
  if (harmed || (a.cost?.moral || 0) < 0 || moral < 25) out.heart = 1;
  else if (success && moral >= 50) out.heart = 0;
  out.ground = onYourGround(ctx) ? 0 : 1;
  if (!a.night) out.hour = isNight(ctx.S.time.slot) ? 0 : 1;
  return out;
}
const HARM = new Set(["kill", "wound", "possess", "accuse", "curse"]);
/** did this outcome hurt anyone */
export const harmful = (fx = [], fight = false) => fight || fx.some((e) => HARM.has(e.fx) || (e.fx === "opinion" && e.v < -10) || (e.fx === "hp" && e.n));

/** record a use; returns the pole that set, if one did */
export function recordUse(ctx, a, info) {
  const p = P(ctx), G = ctx.data.GROOVE, AX = ctx.data.AXES;
  p.grooves ||= {};
  const g = (p.grooves[a.id] ||= { u: 0, l: {}, set: [] });
  g.u++;
  for (const [ax, pole] of Object.entries(readUse(ctx, a, info))) (g.l[ax] ||= [0, 0])[pole]++;
  const due = g.set.length === 0 ? G.first : g.set.length === 1 ? G.second : Infinity;
  if (g.u < due) return null;
  const taken = new Set(g.set.map((pl) => axisOf(ctx, pl)));
  let best = null;
  for (const [ax, [x, y]] of Object.entries(g.l)) {
    if (taken.has(ax) || x + y < G.first) continue;
    const share = Math.max(x, y) / (x + y);
    if (share >= G.share && (!best || share > best.share)) best = { ax, share, pole: AX[ax][x >= y ? 0 : 1] };
  }
  if (!best) return null;
  g.set.push(best.pole);
  const name = grooveName(ctx, a);
  journal(ctx, `<b>${a.n}</b> has set into a groove. It's <b>${name}</b> now: ${ctx.data.POLES[best.pole].d}`, "good");
  ctx.bus.emit("groove", { id: a.id, pole: best.pole });
  return best.pole;
}
export const axisOf = (ctx, pole) => Object.keys(ctx.data.AXES).find((ax) => ctx.data.AXES[ax].includes(pole));

/** "Velvet Mesmerize", "Tender Red Blood Bond" */
export function grooveName(ctx, a) {
  const set = groovesSet(ctx, a.id);
  if (!set.length) return a.n;
  const adj = natureOf(ctx).adj;
  return `${set.map((pl) => adj[pl]).join(" ")} ${a.n}`;
}

/** which way an ability leans now, per axis, and how far toward the next groove */
export function leanings(ctx, a) {
  const g = grooveOf(ctx, a.id), G = ctx.data.GROOVE, AX = ctx.data.AXES;
  if (!g) return { uses: 0, next: G.first, leans: [] };
  const taken = new Set(g.set.map((pl) => axisOf(ctx, pl)));
  const leans = Object.entries(g.l).filter(([ax]) => !taken.has(ax)).map(([ax, [x, y]]) => ({ ax, pole: AX[ax][x >= y ? 0 : 1], share: Math.max(x, y) / Math.max(1, x + y), n: x + y }))
    .sort((u, v) => v.share - u.share || v.n - u.n);
  return { uses: g.u, next: g.set.length === 0 ? G.first : g.set.length === 1 ? G.second : null, leans };
}

// ---------------- what a groove does ----------------
// Scale only what the ability gives: never its costs or its noise.
const SCALE = {
  meter: (e) => (e.k === "power" && e.v > 0) || (e.k === "pressure" && e.v < 0) || (e.k === "moral" && e.v > 0),
  money: (e) => e.v > 0, edge: () => true, opinion: () => true, drive: () => true, district: () => true, balance: () => true,
  strain: (e) => e.v < 0, slowThreats: () => true, checkBonus: () => true, standing: (e) => e.v > 0, hp: (e) => e.v > 0 && !e.n,
};
const DAYS = new Set(["mark", "state", "wound", "edge"]);
const YIELD = new Set(["meter", "money", "edge", "balance"]);
const mul = (v, k) => (Number.isInteger(v) ? Math.round(v * k) : Math.round(v * k * 100) / 100);
/** multiply what an effect list gives by k (only `only` fx types, if given) */
export function scaleFx(fx = [], k = 1, only = null) {
  if (k === 1) return fx;
  return fx.map((e) => {
    if (only && !only.has(e.fx)) return e;
    const o = { ...e };
    if (typeof e.v === "number" && SCALE[e.fx]?.(e)) o.v = mul(e.v, k);
    if (typeof e.days === "number" && DAYS.has(e.fx)) o.days = Math.max(1, Math.round(e.days * k));
    return o;
  });
}

/**
 * The ability as your grooves have shaped it, for this moment and this target.
 * Returns { a (the shaped definition), dc (shift to the check), cost, extra (more targets), after: [fx on success] }.
 */
export function shaped(ctx, a, t = null) {
  const set = groovesSet(ctx, a.id), PO = ctx.data.POLES;
  const night = isNight(ctx.S.time.slot);
  let k = 1, yieldK = 1, dc = 0, loud = a.loud || 0, cd = a.cd || 0, extra = 0, costK = 1;
  const after = [];
  for (const pl of set) {
    const T = PO[pl];
    if (T.loud === 0) loud = 0;
    if (T.loudAdd) loud += T.loudAdd;
    if (T.scale) k *= T.scale;
    if (T.scaleBound && isIntimate(ctx, t)) k *= T.scaleBound;
    if (T.yield) yieldK *= T.yield;
    if (T.odds) dc -= Math.round(T.odds / 5);
    if (T.oddsNight && night) dc -= Math.round(T.oddsNight / 5);
    if (T.oddsDay && !night) dc -= Math.round(T.oddsDay / 5);
    if (T.cd) cd = Math.max(0, cd + T.cd);
    if (T.extra && a.target === "npc") { extra += T.extra; costK *= T.costMult || 1; }
    if (T.costHome && onYourGround(ctx)) costK *= T.costHome;
    if (T.opinion && t) after.push({ fx: "opinion", n: "$t", v: T.opinion, note: "Something gentle in how you did it" });
    if (T.moral) after.push({ fx: "meter", k: "moral", v: T.moral });
  }
  // what you hold in the world lends it strength
  const pot = potency(ctx, a);
  k *= pot;
  if (!set.length && pot === 1) return { a, dc: 0, extra: 0, after, pot };
  const sc = (res) => res && { ...res, fx: scaleFx(scaleFx(res.fx, k), yieldK, YIELD) };
  const cost = a.cost && Object.fromEntries(Object.entries(a.cost).map(([key, v]) => [key, key === "power" || key === "money" ? Math.max(0, Math.round(v * costK)) : v]));
  return { a: { ...a, n: grooveName(ctx, a), loud, cd, cost, ok: sc(a.ok), fail: a.fail }, dc, extra, after, pot };
}
