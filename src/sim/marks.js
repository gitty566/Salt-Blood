// Marks: timed signs the player leaves on the world (a ward on a district, a
// pack's territory, a haunted house, a shrine, a trap laid at a place). They
// live in S.world.marks so the simulation can read them without knowing
// anything about the player layer.
//   key "type:where" -> { t, at (district id or "district/place"), by: "you", fac, until }

import { today } from "./util.js";

export const MARK_TYPES = {
  ward: { n: "Warded", icon: "magic-shield", d: "Veil Strain rises slower here, and hostile operations go worse." },
  territory: { n: "Claimed", icon: "wolf-howl", d: "Your ground. Hostile operations go worse, and you rest easier here." },
  haunt: { n: "Haunted", icon: "spooky-house", d: "People here sleep badly and scare easily." },
  shrine: { n: "Shrine", icon: "star-altar", d: "Someone leaves offerings here. It feeds your power." },
  trap: { n: "Trapped", icon: "crossed-chains", d: "The next fight here starts on your terms." },
  anchor: { n: "Anchor", icon: "anchor", d: "A tether. Resting here steadies you." },
};

export function setMark(ctx, t, at, days, fac = null) {
  const key = `${t}:${at}`;
  ctx.S.world.marks[key] = { t, at, by: "you", fac, until: today(ctx) + days };
  return ctx.S.world.marks[key];
}
/** an active mark of a type on a district (or on a place inside it, with `place`) */
export function markAt(ctx, t, at) {
  const m = ctx.S.world.marks?.[`${t}:${at}`];
  return m && m.until >= today(ctx) ? m : null;
}
export const marksIn = (ctx, dId) => Object.values(ctx.S.world.marks || {}).filter((m) => m.until >= today(ctx) && (m.at === dId || m.at.startsWith(`${dId}/`)));
export function clearMark(ctx, t, at) { delete ctx.S.world.marks[`${t}:${at}`]; }
export function pruneMarks(ctx) {
  const day = today(ctx);
  for (const [k, m] of Object.entries(ctx.S.world.marks || {})) if (m.until < day) delete ctx.S.world.marks[k];
}
