// Shared simulation helpers: lookups, stances, chronicle.

import { pairKey, nextId } from "../core/state.js";

export const W = (ctx) => ctx.S.world;
export const D = (ctx, id) => ctx.S.world.districts[id];
export const F = (ctx, id) => ctx.S.world.factions[id];
export const N = (ctx, id) => ctx.S.world.npcs[id];
export const today = (ctx) => ctx.S.time.day;

export const alive = (n) => n && n.status !== "dead" && n.status !== "gone";
export const active = (n) => alive(n) && n.status !== "wounded" && n.status !== "jailed";

export function districtsOf(ctx, city) { return ctx.S.world.cities[city].districts.map((id) => D(ctx, id)); }
export function allDistricts(ctx) { return Object.values(ctx.S.world.districts); }

/** NPCs, optionally filtered */
export function npcs(ctx, pred = () => true) {
  const out = [];
  for (const id in ctx.S.world.npcs) { const n = ctx.S.world.npcs[id]; if (pred(n)) out.push(n); }
  return out;
}
export const membersOf = (ctx, fac, city) => npcs(ctx, (n) => alive(n) && n.fac === fac && (!city || n.city === city));

// ---- stances ----
export function stance(ctx, a, b) {
  if (!a || !b || a === b) return a === b ? "self" : "neutral";
  return ctx.S.world.stances[pairKey(a, b)]?.type || "neutral";
}
export function stanceRec(ctx, a, b) {
  const k = pairKey(a, b);
  const st = ctx.S.world.stances;
  if (!st[k]) st[k] = { type: "neutral", tension: 0, since: today(ctx), exhaustion: 0 };
  return st[k];
}
export const hostile = (ctx, a, b) => ["rival", "war"].includes(stance(ctx, a, b));
export const atWar = (ctx, a, b) => stance(ctx, a, b) === "war";
export const friendly = (ctx, a, b) => ["ally", "treaty"].includes(stance(ctx, a, b));

export function addTension(ctx, a, b, v) {
  if (!a || !b || a === b || !F(ctx, a) || !F(ctx, b)) return;
  const s = stanceRec(ctx, a, b);
  s.tension = Math.max(0, Math.min(100, s.tension + v));
  if (s.type === "war" && v > 0) s.exhaustion = Math.min(100, s.exhaustion + v * 0.12);
}

// ---- control ----
export const ctl = (d, fac) => d.control[fac] || 0;
export const ctlTotal = (d) => Object.values(d.control).reduce((a, b) => a + b, 0);
export function topController(d) {
  let best = null, bv = 0;
  for (const f in d.control) if (d.control[f] > bv) { bv = d.control[f]; best = f; }
  return bv >= 1 ? best : null;
}

// ---- chronicle: the structured record of everything that happens ----
/**
 * ev: { t, city?, d?, facs?, npcs?, text, vis (0..1 how public), major?, data? }
 * returns the stored event
 */
export function record(ctx, ev) {
  const S = ctx.S;
  const e = { id: nextId(S, "e"), day: S.time.day, slot: S.time.slot, vis: 0.5, facs: [], npcs: [], ...ev };
  S.world.chronicle.push(e);
  if (S.world.chronicle.length > 600) S.world.chronicle.splice(0, S.world.chronicle.length - 600);
  ctx.bus.emit("event", e);
  if (ctx.log) ctx.log(e);
  return e;
}

export function nameOf(ctx, id) {
  if (!id) return "someone";
  const n = N(ctx, id);
  if (n) return n.name;
  const f = F(ctx, id);
  if (f) return ctx.data.FACTIONS[id].n;
  return id;
}
export const facName = (ctx, f) => (f ? ctx.data.FACTIONS[f]?.n || f : "no one");
export const facShort = (ctx, f) => (f ? ctx.data.FACTIONS[f]?.short || f : "no one");
export const dName = (ctx, d) => D(ctx, d)?.n || d;
