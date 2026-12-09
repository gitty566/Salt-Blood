// World effect handlers for the fx DSL (core/fx.js). Storylets, rites and play
// actions describe consequences as data; these handlers write them into the world.
//   { fx: "control", d, f, v, from? }   shift district control
//   { fx: "strain", d, v, f? }           raise (v>0) or lower (v<0) Veil Strain
//   { fx: "res", f, k, v }               faction resource (wealth|muscle|secrecy|lore)
//   { fx: "morale", f, v }
//   { fx: "tension", a, b, v }           between two factions
//   { fx: "stance", a, b, to, why }      set a stance outright
//   { fx: "relate", a, b, t, v }         NPC relationship edge
//   { fx: "kill", n, cause, by? }        an NPC dies
//   { fx: "wound", n, days }
//   { fx: "drive", n, k, v }             nudge an NPC drive (ambition|loyalty|fear|hunger|love)
//   { fx: "balance", d, pr, v }          push a district toward a Pressure (pr: hollowing|stillness|wildgrowth; "p" is every effect's optional probability)
//   { fx: "threat", id, v }              move a threat's clock
//   { fx: "record", t, city, d, text, vis, major }  write to the chronicle

import { registerFx, hasFx } from "../core/fx.js";
import { clamp } from "../core/state.js";
import { F, N, D, record, addTension } from "./util.js";
import { shiftControl, pushBalance } from "./districts.js";
import { raiseStrain, lowerStrain } from "./veil.js";
import { setStance } from "./factions.js";
import { relate } from "./relations.js";
import { killNPC, woundNPC } from "./npcs.js";

let done = false;
export function registerWorldFx() {
  if (done || hasFx("control")) { done = true; return; }
  done = true;
  registerFx("control", (ctx, e) => shiftControl(ctx, e.d, e.f, e.v, e.from || null));
  registerFx("strain", (ctx, e) => (e.v >= 0 ? raiseStrain(ctx, e.d, e.v, e.f || null) : lowerStrain(ctx, e.d, -e.v)));
  registerFx("res", (ctx, e) => { const f = F(ctx, e.f); if (f) f.res[e.k] = clamp(f.res[e.k] + e.v, 0, 100); });
  registerFx("morale", (ctx, e) => { const f = F(ctx, e.f); if (f) f.morale = clamp(f.morale + e.v, 0, 100); });
  registerFx("tension", (ctx, e) => addTension(ctx, e.a, e.b, e.v));
  registerFx("stance", (ctx, e) => setStance(ctx, e.a, e.b, e.to, e.why || "Word has come down"));
  registerFx("relate", (ctx, e) => relate(ctx, e.a, e.b, e.t, e.v ?? 50));
  registerFx("kill", (ctx, e) => { const n = N(ctx, e.n); if (n) killNPC(ctx, n, e.cause || "died", e.by || null); });
  registerFx("wound", (ctx, e) => { const n = N(ctx, e.n); if (n) woundNPC(ctx, n, e.days || 7); });
  registerFx("drive", (ctx, e) => { const n = N(ctx, e.n); if (n) n.drives[e.k] = clamp(n.drives[e.k] + e.v, 0, 1); });
  registerFx("balance", (ctx, e) => { const d = D(ctx, e.d); if (d && ctx.data.PRESSURES[e.pr]) pushBalance(d, e.pr, e.v); });
  registerFx("threat", (ctx, e) => { const t = ctx.S.world.threats[e.id]; if (t) t.stage = clamp(t.stage + e.v, 0, 100); });
  registerFx("record", (ctx, e) => record(ctx, { t: e.t || "story", city: e.city, d: e.d, text: e.text, vis: e.vis ?? 0.5, major: !!e.major, facs: e.facs || [], npcs: e.npcs || [] }));
}
