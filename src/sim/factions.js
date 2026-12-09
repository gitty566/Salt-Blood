// Factions as agents: economy, morale, stances (war and peace), leadership,
// collapse and revival. Weekly planning lives in operations.js.

import { clamp, pairKey } from "../core/state.js";
import { F, N, record, today, membersOf, alive, facName, stanceRec, stance, ctl } from "./util.js";
import { territory } from "./districts.js";
import { createNPC, succession, setLeader } from "./npcs.js";

export function initFaction(ctx, id) {
  const FD = ctx.data.FACTIONS[id];
  return {
    id, alive: true, res: { ...FD.res }, morale: 60, leader: null, heads: {},
    ledger: {}, // player standing, written by play/
    sanctionedUntil: -1, week: { won: 0, lost: 0, gained: 0, dead: 0 }, history: [],
    opsRun: 0, opsWon: 0, brokenDay: null,
  };
}

/** a rough measure of how strong a faction is right now */
export function power(ctx, f) {
  const fac = F(ctx, f);
  if (!fac?.alive) return 0;
  const mem = membersOf(ctx, f);
  const might = mem.reduce((a, n) => a + (n.status === "ok" ? n.might : n.might * 0.4), 0);
  return Math.round(territory(ctx, f) * 0.5 + might * 6 + fac.res.wealth * 0.3 + fac.res.muscle * 0.3);
}

export function factionsWeek(ctx) {
  const { data, rng } = ctx;
  for (const f of data.FACTION_IDS) {
    const fac = F(ctx, f);
    const FD = data.FACTIONS[f];
    const mem = membersOf(ctx, f).filter((n) => n.status !== "gone");
    if (!fac.alive) { maybeRevive(ctx, f); continue; }
    // economy: districts pay their holders; members cost upkeep
    let income = 0;
    for (const id in ctx.S.world.districts) {
      const d = ctx.S.world.districts[id];
      const c = ctl(d, f);
      if (c > 0) income += (c / 100) * (d.pros * 0.11 + 2);
    }
    const upkeep = mem.length * 0.2;
    const hustle = mem.length * 0.12 + 1.5;
    fac.res.wealth = clamp(fac.res.wealth + income + hustle - upkeep, 0, 100);
    // muscle follows the strength of active members
    const might = mem.reduce((a, n) => a + (n.status === "ok" ? n.might : 0), 0);
    fac.res.muscle = clamp(fac.res.muscle + (Math.min(100, might * 4.5) - fac.res.muscle) * 0.3, 0, 100);
    // secrecy erodes with the Strain the faction causes
    let blame = 0;
    for (const id in ctx.S.world.districts) blame += ctx.S.world.districts[id].strainBy[f] || 0;
    fac.res.secrecy = clamp(fac.res.secrecy + (FD.res.secrecy - blame * 0.6 - fac.res.secrecy) * 0.15, 0, 100);
    fac.res.lore = clamp(fac.res.lore + (FD.res.lore - fac.res.lore) * 0.05, 0, 100);
    // morale: wins, losses, territory, money
    const w = fac.week;
    const target = 55 + (w.won - w.lost) * 6 + w.gained * 0.6 - w.dead * 4 + (fac.res.wealth < 10 ? -15 : 0);
    fac.morale = clamp(fac.morale + (target - fac.morale) * 0.35, 0, 100);
    fac.history.push(power(ctx, f));
    if (fac.history.length > 104) fac.history.shift();
    fac.week = { won: 0, lost: 0, gained: 0, dead: 0 };
    // backers outside the cities send help when the numbers run thin
    if (FD.floor && mem.length < FD.floor && rng.chance(0.4)) {
      const homes = data.PRESENCE.filter(([pf]) => pf === f);
      const city = rng.wpick(homes.map(([, c, w]) => [c, w]));
      const n = createNPC(ctx, { city, fac: f });
      record(ctx, { t: "arrival", city, d: n.home, npcs: [n.id], facs: [f], text: `${facName(ctx, f)} sent ${n.name} to ${data.CITIES[city].n} to shore up their numbers.`, vis: 0.2 });
    }
    // leadership vacancies
    if (!fac.leader || !alive(N(ctx, fac.leader))) succession(ctx, f);
    for (const city in fac.heads) {
      const h = N(ctx, fac.heads[city]);
      if (!alive(h) || h.city !== city || h.fac !== f) {
        const cands = membersOf(ctx, f, city).sort((a, b) => b.rank - a.rank || b.might - a.might);
        if (cands[0]) { fac.heads[city] = cands[0].id; cands[0].rank = Math.max(cands[0].rank, 2); } else delete fac.heads[city];
      }
    }
    // collapse: no one left and nothing held
    if (!mem.length && territory(ctx, f) < 1) {
      fac.alive = false; fac.brokenDay = today(ctx);
      record(ctx, { t: "collapse", facs: [f], text: `${facName(ctx, f)} is broken. Its last members are dead or scattered.`, vis: 0.9, major: true });
    }
  }
  stancesWeek(ctx);
}

function maybeRevive(ctx, f) {
  const { rng, data } = ctx;
  if (today(ctx) - ctx.S.world.factions[f].brokenDay < 60 || !rng.chance(0.06)) return;
  const homes = data.PRESENCE.filter(([pf]) => pf === f);
  if (!homes.length) return;
  const city = rng.wpick(homes.map(([, c, w]) => [c, w]));
  const fac = F(ctx, f);
  fac.alive = true; fac.morale = 45; fac.res = { ...data.FACTIONS[f].res, wealth: 20 };
  const crew = [0, 1, 2].map((i) => createNPC(ctx, { city, fac: f, rank: i === 0 ? 2 : 0 }));
  setLeader(ctx, f, crew[0], "rallied the remnants and took");
  fac.heads[city] = crew[0].id;
  record(ctx, { t: "revival", city, facs: [f], npcs: [crew[0].id], text: `${facName(ctx, f)} is back in ${data.CITIES[city].n}: survivors regrouping under ${crew[0].name}.`, vis: 0.6, major: true });
}

/** tension decays; hot rivalries become wars, exhausted wars end */
export function stancesWeek(ctx) {
  const { rng, data } = ctx;
  const day = today(ctx);
  for (const k in ctx.S.world.stances) {
    const s = ctx.S.world.stances[k];
    const [a, b] = k.split("|");
    if (!F(ctx, a)?.alive || !F(ctx, b)?.alive) continue;
    s.tension *= 0.9;
    const age = day - s.since;
    if (s.type === "war") {
      s.exhaustion = Math.max(0, s.exhaustion - 1.5);
      const longWar = age > 160 && rng.chance(0.03 + (age - 160) / 4000);
      if (s.exhaustion >= 70 || longWar) setStance(ctx, a, b, "rival", s.exhaustion >= 70 ? "Exhausted, they have agreed to a ceasefire" : "The war has burned itself out", 25);
    } else if (s.type === "rival" && s.tension >= 72 && age > 60) setStance(ctx, a, b, "war", "Open war", 60);
    else if (s.type === "neutral" && s.tension >= 40) setStance(ctx, a, b, "rival", "A rivalry has hardened", 20);
    else if (s.type === "treaty" && s.tension >= 38) setStance(ctx, a, b, "neutral", "The treaty is broken", 20);
    else if (s.type === "ally" && s.tension >= 45) setStance(ctx, a, b, "neutral", "The alliance has collapsed", 20);
    else if (s.type === "rival" && s.tension < 3 && age > 200 && rng.chance(0.03)) setStance(ctx, a, b, "neutral", "The old rivalry has cooled", 0);
  }
  // a shared enemy makes friends
  const facs = data.FACTION_IDS.filter((f) => F(ctx, f).alive);
  if (rng.chance(0.35)) {
    const a = rng.pick(facs), b = rng.pick(facs);
    if (a !== b && stance(ctx, a, b) === "neutral") {
      const common = facs.some((c) => stance(ctx, a, c) === "war" && stance(ctx, b, c) === "war");
      if (common && rng.chance(0.4)) setStance(ctx, a, b, "treaty", "Facing a common enemy, they have signed a pact", 0);
    }
  }
}

export function setStance(ctx, a, b, type, why, tension = null) {
  const s = stanceRec(ctx, a, b);
  const prev = s.type;
  if (prev === type) return;
  s.type = type; s.since = today(ctx);
  if (tension != null) s.tension = tension;
  if (type === "war") { s.exhaustion = 0; ctx.S.world.stats.wars++; }
  if (prev === "war") ctx.S.world.stats.peaces++;
  const major = type === "war" || prev === "war";
  record(ctx, {
    t: "stance", facs: [a, b], text: `${why}: ${facName(ctx, a)} and ${facName(ctx, b)} are now ${type === "neutral" ? "at arm's length" : type === "war" ? "at war" : type === "rival" ? "rivals" : type === "treaty" ? "bound by treaty" : "allies"}.`,
    vis: major ? 0.8 : 0.5, major, data: { from: prev, to: type, key: pairKey(a, b) },
  });
}
