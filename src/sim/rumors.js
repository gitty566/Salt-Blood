// Rumors: how the world's events reach people. A public-enough event spawns a
// rumor in its city, with a reliability score. Low-reliability rumors may blame
// the wrong faction. The player hears them (M3+) by being where people talk.

import { nextId } from "../core/state.js";
import { F, today, facName, hostile } from "./util.js";

const MAX_RUMORS = 300;

export function onEvent(ctx, e) {
  const { rng, data } = ctx;
  if (!e.city || e.t === "rumor") return;
  if (rng.next() > e.vis) return;
  let text = e.text;
  let rel = Math.min(1, 0.35 + rng.next() * 0.5 + e.vis * 0.25);
  let blamed = e.facs?.[0] || null;
  // distortion: rumors get the culprit wrong
  if (rel < 0.55 && blamed && rng.chance(0.6)) {
    const alts = data.FACTION_IDS.filter((f) => f !== blamed && F(ctx, f).alive && hostile(ctx, f, blamed));
    const wrong = rng.pick(alts);
    if (wrong) {
      const fromN = data.FACTIONS[blamed].n, toN = data.FACTIONS[wrong].n;
      if (text.includes(fromN)) { text = text.replace(fromN, toN); blamed = wrong; rel = Math.min(rel, 0.4); }
    }
  }
  const r = {
    id: nextId(ctx.S, "r"), day: today(ctx), city: e.city, d: e.d || null, ev: e.id, t: e.t,
    text, rel: Math.round(rel * 100) / 100, true: text === e.text, heat: e.major ? 30 : 12,
    facs: e.facs || [], npcs: e.npcs || [], major: !!e.major,
    data: e.data?.culprit || e.data?.threat ? { culprit: e.data.culprit || null, threat: e.data.threat || null, kind: e.data.kind || null } : null,
  };
  ctx.S.world.rumors.push(r);
  if (ctx.S.world.rumors.length > MAX_RUMORS) ctx.S.world.rumors.splice(0, ctx.S.world.rumors.length - MAX_RUMORS);
}

/** cool rumors daily; stale ones drop off */
export function rumorsDay(ctx) {
  const rs = ctx.S.world.rumors;
  for (const r of rs) r.heat -= 1;
  ctx.S.world.rumors = rs.filter((r) => r.heat > 0 || today(ctx) - r.day < 3);
}

/** rumors currently circulating in a city (optionally a district), hottest first */
export function rumorsIn(ctx, city, d = null) {
  return ctx.S.world.rumors.filter((r) => r.city === city && (!d || r.d === d)).sort((a, b) => b.heat - a.heat);
}
