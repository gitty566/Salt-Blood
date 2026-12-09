// Bounties: factions post prices on real people their enemies, and on the
// servants of awake threats. Postings go up weekly in the city you're in.
// Bring the target in dead, or alive for more money and less blood on your name.

import { nextId } from "../core/state.js";
import { N, D, F, today, alive, active, npcs, hostile, atWar, facName, dName } from "../sim/util.js";
import { whereIs } from "../sim/npcs.js";
import { minionsOf } from "../sim/threats.js";
import { startCombat } from "./combat.js";
import { stir } from "./becoming.js";
import { P, check, money, deed, journal, tally, standing, here } from "./character.js";

const MAX_POSTINGS = 5;

export const board = (ctx) => P(ctx).board.filter((b) => !b.done && b.city === P(ctx).city);

function bountyPay(n) { return Math.round((90 + n.might * 70 + n.rank * 90 + (n.leader ? 400 : 0)) / 5) * 5; }

/** refresh the board in the player's city */
export function postBounties(ctx) {
  const p = P(ctx); if (!p || p.dead) return;
  const { rng, data } = ctx;
  // drop the dead, the expired and the finished
  p.board = p.board.filter((b) => !b.done && today(ctx) <= b.until && alive(N(ctx, b.target)));
  const city = p.city;
  const posters = data.FACTION_IDS.filter((f) => F(ctx, f).alive && npcs(ctx, (n) => alive(n) && n.fac === f && n.city === city).length && standing(ctx, f) > -25);
  let tries = 8;
  while (board(ctx).length < MAX_POSTINGS && tries-- > 0) {
    const by = rng.pick(posters); if (!by) break;
    // the threats first, if the poster opposes what they serve
    let target = null, why = "";
    const th = Object.values(ctx.S.world.threats).find((t) => t.active && t.city === city && data.FACTIONS[by].opposes.includes(data.THREATS[t.id].pressure));
    if (th && rng.chance(0.4)) { target = rng.pick(minionsOf(ctx, th).filter(active)); why = `serves ${data.THREATS[th.id].n}`; }
    if (!target) {
      const enemies = npcs(ctx, (n) => active(n) && n.city === city && n.fac && n.fac !== p.fac && hostile(ctx, by, n.fac));
      const war = enemies.filter((n) => atWar(ctx, by, n.fac));
      target = rng.pick(war.length && rng.chance(0.7) ? war : enemies);
      if (target) why = `of ${facName(ctx, target.fac)}${atWar(ctx, by, target.fac) ? ", at war with them" : ""}`;
    }
    if (!target || p.board.some((b) => b.target === target.id) || p.party.includes(target.id)) continue;
    p.board.push({ id: nextId(ctx.S, "b"), by, target: target.id, city, why, pay: bountyPay(target), day: today(ctx), until: today(ctx) + 21, taken: false, done: null });
  }
}

const atBoard = (ctx) => ["social", "public", "neutral", "work"].includes(here(ctx).place.use);

export function takeAvail(ctx, id) {
  const b = P(ctx).board.find((x) => x.id === id);
  if (!b || b.done || b.taken) return "That posting is gone.";
  if (standing(ctx, b.by) <= -25) return `${facName(ctx, b.by)} won't deal with you.`;
  return atBoard(ctx) || "Bounties get passed around in bars and backrooms, not here.";
}
export function takeBounty(ctx, id) {
  const b = P(ctx).board.find((x) => x.id === id);
  b.taken = true;
  const n = N(ctx, b.target);
  return { text: `You take ${facName(ctx, b.by)}'s money on ${n.name}: $${b.pay} dead, $${Math.round(b.pay * 1.3)} alive.` };
}

export function trackAvail(ctx, arg) {
  const [id] = String(arg).split("|");
  const b = P(ctx).board.find((x) => x.id === id);
  if (!b || !b.taken || b.done) return "You aren't working that bounty.";
  const n = N(ctx, b.target);
  if (!active(n)) return `${n?.name || "They"} can't be found right now.`;
  return n.city === P(ctx).city || `${n.name} isn't in this city.`;
}
/** "track:<bounty>" or "track:<bounty>|alive" */
export function track(ctx, arg) {
  const [id, mode] = String(arg).split("|");
  const p = P(ctx), b = p.board.find((x) => x.id === id), n = N(ctx, b.target);
  const r = check(ctx, { stat: "wit", skill: "investigation", dc: 10 + n.rank * 2 + (n.leader ? 4 : 0) });
  if (!r.ok) {
    if (ctx.rng.chance(0.25)) { n.drives.fear = Math.min(1, n.drives.fear + 0.2); return { text: `You ask the wrong person about ${n.name}. Word will get back to them.` }; }
    return { text: `You chase ${n.name}'s trail all over town and come up empty.` };
  }
  const loc = whereIs(ctx, n);
  if (loc) { const [d, pl] = loc.split("/"); p.loc = pl === "*" ? `${d}/${D(ctx, d).places[0].id}` : loc; }
  const alive_ = mode === "alive";
  startCombat(ctx, { foes: [{ npc: n.id }], why: `Collecting on ${n.name}`, lethal: !alive_, tag: { bounty: b.id, alive: alive_ } });
  return { text: `You find ${n.name} in ${dName(ctx, p.loc.split("/")[0])}.`, combat: true };
}

function onCombatEnd(ctx, cb) {
  const tag = cb.spec.tag;
  const p = P(ctx);
  const b = tag?.bounty && p?.board.find((x) => x.id === tag.bounty);
  if (!b || b.done || cb.result !== "win") return;
  const n = N(ctx, b.target);
  if (!n) return;
  if (n.status === "dead") {
    b.done = "dead";
    money(ctx, b.pay);
  } else if (tag.alive) {
    // handed over: the poster holds them
    n.status = "jailed"; n.until = today(ctx) + ctx.rng.int(40, 90);
    b.done = "alive";
    money(ctx, Math.round(b.pay * 1.3));
    if (n.fac) deed(ctx, n.fac, 4, `Brought ${n.name} in alive rather than dead`, { spread: false });
  } else return;
  tally(ctx, "bounties");
  stir(ctx, 30, { blood: 2, ward: 1 });
  deed(ctx, b.by, 6, `Collected the bounty on ${n.name}`);
  journal(ctx, `${facName(ctx, b.by)} pay out on ${n.name}${b.done === "alive" ? ", delivered alive" : ""}.`, "good");
}

export function registerBounties(ctx) {
  ctx.bus.on("week", () => postBounties(ctx), 60);
  ctx.bus.on("combatEnd", (cb) => onCombatEnd(ctx, cb), 61);
}
