// Dev-only world history: one sample a day, so the Sim Lab panel can chart how
// factions rise and fall. Lives beside the context, never in the save.

import { snapshot } from "../sim/world.js";

const H = new WeakMap();
const KEEP = 1095; // three years of samples

/** start (or return) the history for a context */
export function track(ctx) {
  if (H.has(ctx)) return H.get(ctx);
  const h = { days: [], terr: {}, wealth: {}, wars: [] };
  H.set(ctx, h);
  sample(ctx, h);
  ctx.bus.on("day", () => sample(ctx, h), 99);
  return h;
}
export const historyOf = (ctx) => H.get(ctx) || null;

function sample(ctx, h) {
  const s = snapshot(ctx);
  if (h.days.length && h.days[h.days.length - 1] === s.day) return;
  h.days.push(s.day);
  for (const [f, v] of Object.entries(s.factions)) {
    (h.terr[f] ||= []).push(v.terr);
    (h.wealth[f] ||= []).push(v.wealth);
  }
  h.wars.push(Object.values(ctx.S.world.stances).filter((x) => x.type === "war").length);
  if (h.days.length > KEEP) {
    h.days.shift(); h.wars.shift();
    for (const f in h.terr) { h.terr[f].shift(); h.wealth[f].shift(); }
  }
}
