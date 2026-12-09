// The relationship graph between NPCs (and later the player, id "you").
// Edge types: lover, kin, sire (a made b), pack (same circle), friend, rival, grudge, mentor.

import { pairKey } from "../core/state.js";
import { today } from "./util.js";

export const REL_TYPES = {
  lover: { bond: true }, kin: { bond: true }, sire: { bond: true }, pack: { bond: true },
  friend: { bond: true }, mentor: { bond: true }, rival: { bond: false }, grudge: { bond: false },
};

export function relate(ctx, a, b, t, v = 50) {
  if (!a || !b || a === b) return null;
  const k = pairKey(a, b);
  const r = ctx.S.world.rel;
  const prev = r[k];
  // a grudge overrides a friendship, a lover overrides a friend, kin is permanent
  if (prev && prev.t === "kin" && t !== "kin") { prev.alt = t; prev.av = v; return prev; }
  r[k] = { t, v, since: today(ctx), a, b };
  return r[k];
}
export const relOf = (ctx, a, b) => ctx.S.world.rel[pairKey(a, b)] || null;
export function unrelate(ctx, a, b) { delete ctx.S.world.rel[pairKey(a, b)]; }

/** all edges touching id */
export function edgesOf(ctx, id) {
  const out = [];
  for (const k in ctx.S.world.rel) {
    const e = ctx.S.world.rel[k];
    if (e.a === id || e.b === id) out.push({ ...e, other: e.a === id ? e.b : e.a });
  }
  return out;
}

/** drop edges whose both ends are long gone (keeps saves small) */
export function pruneEdges(ctx, isGone) {
  for (const k in ctx.S.world.rel) {
    const e = ctx.S.world.rel[k];
    if (isGone(e.a) || isGone(e.b)) delete ctx.S.world.rel[k];
  }
}
