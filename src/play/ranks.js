// One rank engine for every ladder: your kind, your faction, the bounty board.
// Requirements are storylet conditions (play/effects.js COND), so anything a
// storylet can test, a rank can require.

import { today, facName } from "../sim/util.js";
import { invalidateMods } from "../core/mods.js";
import { COND, testAll } from "./effects.js";
import { P, standing, journal } from "./character.js";
import { depthFor } from "./becoming.js";

const STAT_WORD = {
  kills: "kills", feeds: "feedings", wins: "fights won", cases: "cases closed", bounties: "bounties brought in", rites: "rites worked",
  favors: "people in your debt", deals: "contracts closed", orders: "orders carried out", faces: "faces taken", prayers: "prayers answered", crimes: "jobs pulled",
};

/** plain words for one condition, and whether it holds now */
export function reqText(ctx, c) {
  const ok = testAll(ctx, [c]);
  const have = (v, n, w) => `${Math.min(v, n)} / ${n} ${w}`;
  let text;
  switch (c.q) {
    case "tally": text = have(P(ctx).stats[c.k] || 0, c.gte, STAT_WORD[c.k] || c.k); break;
    case "lvl": text = `reach depth ${depthFor(c.gte)} (${P(ctx).depth} now)`; break;
    case "depth": text = `reach depth ${c.gte} (${P(ctx).depth} now)`; break;
    case "standing": text = `${c.gte} standing with ${facName(ctx, c.f)} (now ${standing(ctx, c.f)})`; break;
    case "member": text = `join ${facName(ctx, c.f)}`; break;
    case "party": text = `${c.gte} companion${c.gte > 1 ? "s" : ""} at your side`; break;
    case "moral": text = `${ctx.data.KINDS[P(ctx).kind].moral} at ${c.gte} or more`; break;
    case "power": text = `${ctx.data.KINDS[P(ctx).kind].power} at ${c.gte} or more`; break;
    case "skill": text = `${ctx.data.SKILLS[c.k].n} ${c.gte}`; break;
    case "flag": text = c.text || c.k; break;
    case "any": text = c.of.map((x) => reqText(ctx, x).text).join(" or "); break;
    default: text = c.text || c.q;
  }
  return { text, ok };
}

// ---------------- faction ranks ----------------
/** the conditions for the next rank in your faction, as COND-like checks */
export function factionReqs(ctx) {
  const p = P(ctx);
  if (!p.fac || p.rank >= 3) return null;
  const R = ctx.data.FACTION_RANK_REQ[p.rank + 1];
  const days = today(ctx) - (p.facJoined ?? today(ctx));
  const out = [
    { text: `${R.standing} standing with ${facName(ctx, p.fac)} (now ${standing(ctx, p.fac)})`, ok: standing(ctx, p.fac) >= R.standing },
    { text: `${Math.min(days, R.days)} / ${R.days} days in their service`, ok: days >= R.days },
    { text: `${Math.min(p.facWork, R.deeds)} / ${R.deeds} things done for them`, ok: p.facWork >= R.deeds },
    { text: `reach depth ${depthFor(R.lvl)} (${p.depth} now)`, ok: p.lvl >= R.lvl },
  ];
  if (R.trial) out.push({ text: "pass their trial", ok: !!p.flags[trialFlag(p.fac, p.rank + 1)], trial: true });
  return out;
}
export const trialFlag = (f, r) => `trial_${f}_${r}`;
/** everything but the trial is ready: the faction will offer one (storylet "faction_trial") */
export function trialDue(ctx) {
  const r = factionReqs(ctx);
  return !!r && r.some((x) => x.trial && !x.ok) && r.every((x) => x.trial || x.ok);
}

// ---------------- the ladders ----------------
/** every ladder the player is on, with the current title and what the next needs */
export function ladders(ctx) {
  const p = P(ctx), { data } = ctx;
  const out = [];
  const L = data.KIND_RANKS[p.kind];
  out.push(ladderInfo(ctx, "kind", data.KINDS[p.kind].n, L, p.rk.kind));
  if (p.fac) {
    const titles = data.FACTIONS[p.fac].ranks;
    const reqs = factionReqs(ctx);
    out.push({ id: "fac", n: facName(ctx, p.fac), tier: p.rank, title: titles[p.rank], next: p.rank < 3 ? { title: titles[p.rank + 1], reqs } : null });
  }
  if (p.rk.hunter || p.stats.bounties) out.push(ladderInfo(ctx, "hunter", "The Bounty Board", data.HUNTER_RANKS, p.rk.hunter));
  return out;
}
function ladderInfo(ctx, id, n, L, tier) {
  const nx = L[tier + 1];
  return { id, n, tier, title: L[tier][0], d: L[tier][1], next: nx ? { title: nx[0], d: nx[1], reqs: nx[2].map((c) => reqText(ctx, c)) } : null };
}

/** promote on every ladder whose next tier is met (one tier per ladder per check) */
export function checkRanks(ctx) {
  const p = P(ctx);
  if (!p || p.dead) return [];
  const { data } = ctx;
  const ups = [];
  for (const [k, L] of [["kind", data.KIND_RANKS[p.kind]], ["hunter", data.HUNTER_RANKS]]) {
    const nx = L?.[p.rk[k] + 1];
    if (nx && testAll(ctx, nx[2])) {
      p.rk[k]++;
      ups.push(nx[0]);
      journal(ctx, `You are ${/^[AEIOU]/.test(nx[0]) ? "an" : "a"} ${nx[0]} now. ${nx[1]}`, "good");
    }
  }
  const fr = factionReqs(ctx);
  if (fr && fr.every((x) => x.ok)) {
    p.rank++;
    const title = data.FACTIONS[p.fac].ranks[p.rank];
    ups.push(title);
    journal(ctx, `${facName(ctx, p.fac)} raise you to ${title}.`, "good");
    ctx.bus.emit("promoted", { fac: p.fac, rank: p.rank });
  }
  if (ups.length) { invalidateMods(ctx); ctx.bus.emit("rank", ups); }
  return ups;
}

export function registerRanks(ctx) {
  ctx.bus.on("day", () => checkRanks(ctx), 75);
  ctx.bus.on("combatEnd", () => checkRanks(ctx), 80);
}

// rank conditions for storylets
COND.trialDue = (ctx) => trialDue(ctx);
COND.rank = (ctx, c) => (P(ctx).fac ? P(ctx).rank : -1) >= (c.gte ?? 0) && (c.lte === undefined || P(ctx).rank <= c.lte);
COND.kindRank = (ctx, c) => P(ctx).rk.kind >= c.gte;

