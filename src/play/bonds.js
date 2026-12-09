// What your bonds and marks give back over time, and when they break.
//   followers: a little Worship (power) every day
//   thralls / informants: money and whispers every week
//   contracts: Brimstone (power) every week, at a small cost to conscience
//   childer (NPCs you turned): look out for you
// Marks: your territory and anchors steady you; shrines feed you; haunts
// frighten the people who live there. Expired marks are cleared.

import { clamp } from "../core/state.js";
import { N, D, today, alive, active, npcs, facName } from "../sim/util.js";
import { raiseStrain } from "../sim/veil.js";
import { markAt, pruneMarks } from "../sim/marks.js";
import { applyFx } from "../core/fx.js";
import { P, meter, money, journal, here, opinion, hasFlag } from "./character.js";
import { BOND_TYPES } from "./abilities.js";

export const bondsOf = (ctx, t = null) => Object.entries(P(ctx)?.bonds || {}).filter(([, b]) => !t || b.t === t).map(([id, b]) => ({ id, ...b, n: N(ctx, id) }));

function breakBonds(ctx) {
  const p = P(ctx);
  for (const [id, b] of Object.entries(p.bonds)) {
    const n = N(ctx, id);
    const why = !alive(n) ? `${n?.name || "Someone"} is dead.` : opinion(n) < -20 ? `${n.name} wants nothing more to do with you.` : null;
    if (why) {
      delete p.bonds[id]; journal(ctx, `A bond breaks (${BOND_TYPES[b.t]?.n.toLowerCase() || b.t}). ${why}`, "bad");
      if (hasFlag(ctx, "oathbound")) { meter(ctx, "moral", -5); journal(ctx, "A broken bond is a broken promise, and you pay for those now.", "bad"); }
    }
  }
}

function bondsDay(ctx) {
  const p = P(ctx); if (!p || p.dead) return;
  pruneMarks(ctx);
  breakBonds(ctx);
  const h = here(ctx);
  // followers
  const fol = bondsOf(ctx, "follower").filter((b) => active(b.n)).length;
  if (fol) meter(ctx, "power", Math.min(12, fol * 2));
  // ground you hold
  if (markAt(ctx, "territory", h.dId)) meter(ctx, "pressure", -3);
  if (markAt(ctx, "anchor", p.home)) meter(ctx, "pressure", p.loc === p.home ? -5 : -2);
  const shrines = Object.values(ctx.S.world.marks).filter((m) => m.t === "shrine" && m.until >= today(ctx) && D(ctx, m.at.split("/")[0])?.city === p.city).length;
  if (shrines) meter(ctx, "power", Math.min(10, shrines * 4));
  // haunted districts: everyone sleeps badly
  for (const m of Object.values(ctx.S.world.marks)) {
    if (m.t !== "haunt" || m.until < today(ctx)) continue;
    const dId = m.at.split("/")[0];
    for (const n of npcs(ctx, (x) => alive(x) && x.home === dId)) n.drives.fear = clamp(n.drives.fear + 0.02, 0, 1);
    if (ctx.rng.chance(0.3)) raiseStrain(ctx, dId, 1);
  }
}

function bondsWeek(ctx) {
  const p = P(ctx); if (!p || p.dead) return;
  let cash = 0;
  for (const b of bondsOf(ctx)) {
    const n = b.n; if (!active(n)) continue;
    if (b.t === "thrall" || b.t === "informant") {
      if (b.t === "thrall") cash += ctx.rng.int(15, 40);
      if (n.fac && ctx.rng.chance(b.t === "informant" ? 0.6 : 0.3)) {
        const op = Object.values(ctx.S.world.ops).find((o) => o.fac === n.fac && o.city === p.city);
        if (op) {
          op.known = true;
          const text = `${n.name} tells you ${facName(ctx, n.fac)} are moving on ${D(ctx, op.d).n}.`;
          applyFx(ctx, [{ fx: "rumor", text, d: op.d, rel: 0.95 }]);
          journal(ctx, text, "");
        }
      }
    }
    if (b.t === "contract") { meter(ctx, "power", 8); meter(ctx, "moral", -1); }
  }
  if (cash) { money(ctx, cash); journal(ctx, `Your thralls see to it that you want for nothing: $${cash}.`, "good"); }
  // childer: the ones you made keep an eye out for you
  for (const n of Object.values(ctx.S.world.npcs)) {
    if (n.sire !== "you" || !active(n) || n.city !== p.city) continue;
    if (opinion(n) < 0) continue;
    if (n.goal?.t !== "protect" && ctx.rng.chance(0.5)) n.goal = { t: "protect", since: today(ctx) };
  }
}

export function registerBonds(ctx) {
  ctx.bus.on("day", () => bondsDay(ctx), 71);
  ctx.bus.on("week", () => bondsWeek(ctx), 62);
}
