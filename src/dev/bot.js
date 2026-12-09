// A simple autopilot that plays the game through the same API the UI uses.
// Used by tests, the Sim Lab and dev mode ("watch the world").

import { act, available } from "../play/actions.js";
import { autoTurn, closeCombat } from "../play/combat.js";
import { chooseStory, closeStory } from "../play/storylets.js";
import { P, kit, maxHP, spendPoint } from "../play/character.js";

/** one decision; returns a short label of what it did */
export function botStep(ctx) {
  const p = P(ctx);
  if (p.dead) return "dead";
  if (ctx.S.combat) { if (ctx.S.combat.over) { closeCombat(ctx); return "combat-close"; } autoTurn(ctx); return "combat"; }
  if (ctx.S.story) {
    const st = ctx.S.story;
    if (st.done) { closeStory(ctx); return "story-close"; }
    const ok = st.choices.filter((c) => c.ok);
    const safe = ok.filter((c) => !c.fight || p.hp > maxHP(ctx) * 0.6);
    const c = ctx.rng.pick(safe.length ? safe : ok);
    chooseStory(ctx, c.i);
    return `story:${st.id}`;
  }
  if (p.points > 0) { spendPoint(ctx, kit(ctx).main); return "point"; }
  const av = available(ctx);
  const pick = (id) => av.filter((a) => a.id === id);
  let a = null;
  if (p.m.pressure > 65) a = ctx.rng.pick(pick("relief"));
  if (!a && p.hp < maxHP(ctx) * 0.4) a = pick("rest")[0] || av.find((x) => x.id === "go" && x.arg === p.home);
  if (!a && ctx.S.time.slot >= 4 && p.loc === p.home) a = pick("rest")[0];
  if (!a) {
    const weights = { go: 3, listen: 2, patrol: 2, talk: 2, work: 1.5, train: 0.6, study: 0.6, joinop: 1.5, warnop: 0.4, sabotage: 0.4, relief: 0.5, wait: 0.3, joinfaction: 2, hunt: 0.05, travel: 0.05, rest: 0.3 };
    a = ctx.rng.wpick(av.filter((x) => weights[x.id]).map((x) => [x, weights[x.id] / Math.max(1, pick(x.id).length ** 0.5)]));
  }
  if (!a) a = { id: "wait" };
  let r = act(ctx, a.id, a.arg);
  // an action can still fail when tried (nobody to feed on, say): fall back to something that passes time
  for (let i = 0; !r.ok && i < 3; i++) { a = ctx.rng.pick(av.filter((x) => x.id !== a.id && ["go", "listen", "patrol", "wait"].includes(x.id))) || { id: "wait" }; r = act(ctx, a.id, a.arg); }
  return a.id;
}

/** play until `days` have passed (or death); returns a tally of what happened */
export function botRun(ctx, days, maxSteps = days * 60) {
  const end = ctx.S.time.day + days;
  const tally = {};
  for (let i = 0; i < maxSteps && ctx.S.time.day < end && !P(ctx).dead; i++) {
    const k = botStep(ctx).split(":")[0];
    tally[k] = (tally[k] || 0) + 1;
  }
  return tally;
}
