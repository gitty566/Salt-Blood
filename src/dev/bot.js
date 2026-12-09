// A simple autopilot that plays the game through the same API the UI uses.
// Used by tests, the Sim Lab and dev mode ("watch the world").

import { act, available } from "../play/actions.js";
import { autoTurn, closeCombat } from "../play/combat.js";
import { chooseStory, closeStory } from "../play/storylets.js";
import { P, kit, maxHP, spendPoint } from "../play/character.js";
import { turningReady, riteSpots } from "../play/becoming.js";

/** one decision; returns a short label of what it did */
export function botStep(ctx) {
  const p = P(ctx);
  if (p.dead) return "dead";
  if (ctx.S.combat) { if (ctx.S.combat.over) { closeCombat(ctx); return "combat-close"; } autoTurn(ctx); return "combat"; }
  if (ctx.S.story) {
    const st = ctx.S.story;
    if (st.done) { closeStory(ctx); return "story-close"; }
    // a Turning: mostly take whatever you've been living; now and then something else, rarely refuse
    if (st.turning) {
      const sh = st.choices.filter((c) => !c.refuse);
      const r = ctx.rng.next();
      const want = (x) => (x.conf ? 999 : x.pull * (1 - 0.15 * (st.offers[x.i]?.step || 0)));
      const c = r < 0.05 ? st.choices.find((x) => x.refuse) : r < 0.25 ? ctx.rng.pick(sh) : sh.slice().sort((a, b) => want(b) - want(a))[0];
      chooseStory(ctx, c.i);
      return "turning";
    }
    const ok = st.choices.filter((c) => c.ok);
    const safe = ok.filter((c) => !c.fight || p.hp > maxHP(ctx) * 0.6);
    const c = ctx.rng.pick(safe.length ? safe : ok);
    chooseStory(ctx, c.i);
    return `story:${st.id}`;
  }
  if (p.points > 0) { spendPoint(ctx, kit(ctx).main); return "point"; }
  const av = available(ctx);
  // a pending Turning: answer it if this is the place and hour, otherwise go where it can be answered
  // (answering it eases the pressure and heals you, so it's worth doing even when you're on the edge)
  if (p.turning && !p.beyond) {
    if (turningReady(ctx)) { act(ctx, "turning"); return "turning"; }
    if (p.m.pressure < 85 && ctx.rng.chance(0.5)) {
      const spot = ctx.rng.pick(riteSpots(ctx));
      if (spot && spot !== p.loc && av.some((x) => x.id === "go" && x.arg === spot)) { act(ctx, "go", spot); return "go"; }
      if (spot === p.loc) { act(ctx, "wait"); return "wait"; }
    }
  }
  const pick = (id) => av.filter((a) => a.id === id);
  let a = null;
  // someone's coming for what you hold: go and stand over it, sometimes
  const sev = !p.beyond && (p.knownOps || []).map((id) => ctx.S.world.ops[id]).find((o) => o?.type === "sever" && o.you !== "defend");
  if (sev && sev.botCares == null) sev.botCares = ctx.rng.chance(0.5); // not every threat is worth dropping everything for
  if (sev?.botCares && p.hp > maxHP(ctx) * 0.5 && ctx.rng.chance(0.4)) {
    a = pick("defend").find((x) => x.arg === sev.id) || (p.loc.startsWith(`${sev.d}/`) ? null : av.find((x) => x.id === "go" && x.arg.startsWith(`${sev.d}/`)));
  }
  if (p.m.pressure > 65) a = ctx.rng.pick(pick("relief"));
  // the Gloaming keeps anyone who stays past their time
  if (!a && p.beyond?.deadline && ctx.S.time.day >= p.beyond.deadline - 1) a = pick("leave")[0];
  if (!a && p.hp < maxHP(ctx) * 0.4) a = pick("rest")[0] || av.find((x) => x.id === "go" && x.arg === p.home);
  if (!a && ctx.S.time.slot >= 4 && p.loc === p.home) a = pick("rest")[0];
  // a case worth working: head to where it happened
  if (!a && !p.beyond && ctx.rng.chance(0.5)) {
    const c = Object.values(p.cases).find((x) => !x.closed && x.city === p.city && x.clues < 3 && !p.loc.startsWith(`${x.d}/`));
    if (c) a = av.find((x) => x.id === "go" && x.arg.startsWith(`${c.d}/`));
  }
  if (!a) {
    const weights = {
      go: 3, listen: 2, patrol: 2, talk: 2, work: 1.5, train: 0.6, study: 0.6, joinop: 1.5, warnop: 0.4, sabotage: 0.4, relief: 0.5, wait: 0.3, joinfaction: 2, hunt: 0.05, travel: 0.05, rest: 0.3,
      investigate: 2.5, solve: 2, takebounty: 1, track: 0.6, crime: 1, apply: 0.8, class: 0.3, court: 0.3, child: 0.3, buy: 0.15, sell: 0.1, craft: 0.2,
      buyhaven: 0.2, upgrade: 0.3, movein: 0.1, buycar: 0.4, carup: 0.2, enter: 0.15, explore: 2, zone: 0.6, special: 1.5, leave: 0.5, confront: 3, ability: 1.5, defend: 3,
    };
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
