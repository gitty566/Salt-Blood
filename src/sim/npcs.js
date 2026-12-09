// NPC agents: generation, schedules, drives, goals, aging and death.
// "Notable" NPCs are fully simulated. The crowd of ordinary mortals is abstract
// (it shows up as victims, witnesses and Strain, not as records).

import { nextId, clamp } from "../core/state.js";
import { SLOTS_PER_DAY } from "../core/clock.js";
import { N, F, D, alive, active, npcs, membersOf, record, today, facName, dName, hostile, addTension, friendly } from "./util.js";
import { relate, relOf, edgesOf, pruneEdges } from "./relations.js";
import { raiseStrain } from "./veil.js";

export const CITY_TARGET_POP = 52; // notables per city the world drifts toward

// ---------- names ----------
export function makeName(ctx, rng, city, lineage, sex) {
  const { CULTURES, CELESTIAL, INFERNAL, FAE_NAMES, CITIES } = ctx.data;
  const kind = lineage.split(".")[0];
  if (kind === "celestial" && lineage !== "celestial.nephilim") return rng.pick(CELESTIAL.roots) + rng.pick(CELESTIAL.ends);
  if (kind === "infernal" && ["infernal.demon", "infernal.fallen"].includes(lineage) && rng.chance(0.6)) return rng.pick(INFERNAL.roots) + rng.pick(INFERNAL.ends);
  if (kind === "fae" && lineage !== "fae.changeling" && rng.chance(0.6)) return rng.pick(FAE_NAMES);
  const weights = { ...CITIES[city].cultures };
  if (["vampire", "fae", "spiritkin", "believed"].includes(kind)) weights.oldworld = (weights.oldworld || 0) + 2;
  const culture = rng.wpick(Object.entries(weights));
  const C = CULTURES[culture];
  // a light gender split of first names (pools are mixed; sex mostly affects portraits)
  const first = rng.pick(C.first), last = rng.pick(C.last);
  return `${first} ${last}`;
}

// ---------- creation ----------
/**
 * opts: { city, fac, lineage, district, rank, age, name, sex, leader, trueAge, note, threat }
 */
export function createNPC(ctx, opts) {
  const { rng, data } = ctx;
  const S = ctx.S;
  const city = opts.city;
  const FD = opts.fac ? data.FACTIONS[opts.fac] : null;
  const lineage = opts.lineage || (FD ? rng.wpick(FD.kinds) : pickUnaffiliatedLineage(ctx));
  const info = data.lineageInfo(lineage);
  const sex = opts.sex || (rng.chance(0.5) ? "f" : "m");
  const id = nextId(S, "n");
  const district = opts.district || pickHome(ctx, city, opts.fac);
  const age = opts.age ?? rng.int(info.kind === "mortal" ? 18 : 19, info.kind === "mortal" ? 72 : 55);
  const life = info.life ? rng.int(info.life[0], info.life[1]) : null;
  const n = {
    id, name: opts.name || makeName(ctx, rng, city, lineage, sex), sex, age,
    trueAge: opts.trueAge ?? (info.life === null || ["vampire", "fae", "spiritkin"].includes(info.kind) ? age + rng.int(0, 160) : age),
    life, lineage, kind: info.kind, fac: opts.fac || null, rank: opts.rank ?? 0,
    city, home: district, places: pickPlaces(ctx, city, district, opts.fac, info),
    night: info.night, feeds: info.feeds,
    might: Math.round(info.might * rng.range(0.75, 1.3) * (1 + (opts.rank ?? 0) * 0.25) * 100) / 100,
    drives: {
      ambition: rng.range(0.1, 0.95), loyalty: opts.fac ? rng.range(0.4, 0.95) : 0, fear: rng.range(0.05, 0.5),
      hunger: info.feeds ? rng.range(0.1, 0.6) : 0, love: rng.range(0.1, 0.9),
    },
    goal: null, status: "ok", until: 0, leader: !!opts.leader, joined: today(ctx),
    note: opts.note || null, threat: opts.threat || null, mem: {}, born: today(ctx),
    // memory of the player: { trust, fear, debt, deeds: [] } filled by play/
  };
  if (opts.leader) { n.rank = 3; n.drives.loyalty = 0.9; n.drives.ambition = Math.max(n.drives.ambition, 0.6); }
  S.world.npcs[id] = n;
  S.world.stats.born++;
  return n;
}

function pickUnaffiliatedLineage(ctx) {
  const { rng } = ctx;
  return rng.wpick([
    ["mortal.investigator", 3], ["mortal.sensitive", 2], ["mortal.hunter", 1], ["practitioner.hearthcraft", 2],
    ["vampire.sired", 2], ["werewolf.bitten", 2], ["werewolf.lesser", 1], ["fae.changeling", 1], ["fae.wildling", 1],
    ["skinchanger.woken", 2], ["skinchanger.skinshedder", 1], ["ravenous.ghoul", 1], ["ravenous.rugaru", 1],
    ["dead.haunt", 1], ["spiritkin.tulpa", 1], ["believed.numen", 1], ["infernal.cambion", 1], ["practitioner.siphon", 1],
  ]);
}

function pickHome(ctx, city, fac) {
  const { rng } = ctx;
  const ds = ctx.S.world.cities[city].districts.map((id) => D(ctx, id));
  if (!fac) return rng.wpick(ds.map((d) => [d.id, 10 + (100 - ctlTotalSafe(d)) * 0.3]));
  const held = ds.filter((d) => (d.control[fac] || 0) > 0);
  if (held.length) return rng.wpick(held.map((d) => [d.id, d.control[fac] + 5]));
  return rng.wpick(ds.map((d) => [d.id, 10 + (100 - ctlTotalSafe(d)) * 0.5]));
}
const ctlTotalSafe = (d) => Object.values(d.control).reduce((a, b) => a + b, 0);

/** home / work / social / night places for schedules */
function pickPlaces(ctx, city, home, fac, info) {
  const { rng } = ctx;
  const all = ctx.S.world.cities[city].districts.flatMap((id) => D(ctx, id).places.map((p) => ({ ...p, d: id })));
  const inHome = all.filter((p) => p.d === home);
  const byUse = (list, uses) => list.filter((p) => uses.includes(p.use));
  const homeP = rng.pick(byUse(inHome, ["home"])) || rng.pick(inHome);
  const workP = rng.pick(byUse(inHome, ["work", "sacred"])) || rng.pick(byUse(all, ["work"])) || homeP;
  const socialP = rng.pick(byUse(all, ["social", "neutral"])) || rng.pick(all);
  const prowlP = info.night || info.feeds ? rng.pick(byUse(all, ["public", "social", "lair", "wild"])) || socialP : rng.pick(byUse(all, ["public", "wild", "social"])) || socialP;
  return { home: `${homeP.d}/${homeP.id}`, work: `${workP.d}/${workP.id}`, social: `${socialP.d}/${socialP.id}`, prowl: `${prowlP.d}/${prowlP.id}` };
}

// ---------- schedules ----------
const DAY_SCHED = ["home", "work", "work", "social", "home"];
const NIGHT_SCHED = ["home", "home", "social", "prowl", "prowl"];
/** where an NPC is at a slot: "district/place" or null if away/dead */
export function whereIs(ctx, n, slot = ctx.S.time.slot) {
  if (!alive(n) || n.status === "jailed") return null;
  if (n.status === "wounded") return n.places.home;
  if (n.op) { const op = ctx.S.world.ops[n.op]; if (op) return `${op.d}/*`; }
  const plan = n.night ? NIGHT_SCHED : DAY_SCHED;
  return n.places[plan[slot % SLOTS_PER_DAY]] || n.places.home;
}
/** NPCs present at a place (or anywhere in a district with "d/*") right now */
export function presentAt(ctx, loc, slot) {
  const [d, p] = loc.split("/");
  return npcs(ctx, (n) => {
    const w = whereIs(ctx, n, slot);
    if (!w) return false;
    const [wd, wp] = w.split("/");
    return wd === d && (p === "*" || wp === "*" || wp === p);
  });
}

// ---------- death ----------
export function killNPC(ctx, n, cause, killer = null, opts = {}) {
  if (!alive(n)) return;
  n.status = "dead"; n.deathDay = today(ctx); n.cause = cause; n.killer = killer;
  if (n.op) { const op = ctx.S.world.ops[n.op]; if (op) op.crew = op.crew.filter((x) => x !== n.id); n.op = null; }
  ctx.S.world.stats.deaths++;
  const kf = killer === "you" ? ctx.S.player?.fac || null : killer ? N(ctx, killer)?.fac || (ctx.S.world.factions[killer] ? killer : null) : opts.byFac || null;
  record(ctx, {
    t: "death", city: n.city, d: n.home, npcs: [n.id, killer].filter(Boolean), facs: [n.fac, kf].filter(Boolean),
    text: `${n.name}${n.fac ? ` of ${facName(ctx, n.fac)}` : ""} ${cause}.`,
    vis: opts.vis ?? (n.leader ? 0.9 : 0.5), major: n.leader || n.rank >= 2,
  });
  // the bonds of the dead turn into grudges against the killer
  for (const e of edgesOf(ctx, n.id)) {
    const other = N(ctx, e.other);
    if (!alive(other)) continue;
    if (["lover", "kin", "sire", "pack", "friend", "mentor"].includes(e.t)) {
      other.drives.fear = clamp(other.drives.fear + 0.1, 0, 1);
      if (killer && (N(ctx, killer) || killer === "you") && killer !== other.id && (["lover", "kin", "sire"].includes(e.t) || ctx.rng.chance(0.3))) {
        relate(ctx, other.id, killer, "grudge", 60 + e.v * 0.4);
        if (!other.goal || other.goal.t !== "avenge") other.goal = { t: "avenge", target: killer, since: today(ctx) };
      }
      if (e.t === "lover" && other.fac && kf && other.fac !== kf) addTension(ctx, other.fac, kf, 4);
    }
  }
  if (n.leader && n.fac) ctx.bus.emit("leaderDied", n);
  if (kf && n.fac && kf !== n.fac) addTension(ctx, n.fac, kf, n.leader ? 25 : 6 + n.rank * 3);
}

export function woundNPC(ctx, n, days) {
  if (!alive(n)) return;
  n.status = "wounded"; n.until = today(ctx) + days;
  if (n.op) { const op = ctx.S.world.ops[n.op]; if (op) op.crew = op.crew.filter((x) => x !== n.id); n.op = null; }
}

// ---------- daily life ----------
export function npcsDay(ctx) {
  const { rng } = ctx;
  const day = today(ctx);
  for (const n of npcs(ctx, alive)) {
    if ((n.status === "wounded" || n.status === "jailed") && n.until <= day) n.status = "ok";
    // hunger: feeders must feed; feeding is a Veil risk
    if (n.feeds && n.status === "ok") {
      n.drives.hunger = clamp(n.drives.hunger + rng.range(0.05, 0.12), 0, 1);
      if (n.drives.hunger > 0.7 && rng.chance(0.5)) feed(ctx, n);
    }
    // fear drifts with the danger of home
    const d = D(ctx, n.home);
    n.drives.fear = clamp(n.drives.fear + ((d.danger / 100) * 0.4 - n.drives.fear) * 0.03, 0, 1);
    // loyalty drifts with the faction's fortunes
    if (n.fac) {
      const f = F(ctx, n.fac);
      // ambitious members are the first to look elsewhere when the faction struggles
      const target = 0.12 + (f.morale / 100) * 0.8 - (n.drives.ambition - 0.5) * 0.35;
      n.drives.loyalty = clamp(n.drives.loyalty + (target - n.drives.loyalty) * 0.01 + rng.range(-0.02, 0.02), 0, 1);
    }
    // goals: one acting step per day for a few NPCs (cheap and lively)
    if (n.status === "ok" && !n.op && rng.chance(0.18)) actOnGoal(ctx, n);
  }
}

function feed(ctx, n) {
  const { rng } = ctx;
  n.drives.hunger = rng.range(0, 0.2);
  const info = ctx.data.lineageInfo(n.lineage);
  const careful = n.fac && ["concordat", "eldest"].includes(n.fac) ? 0.4 : 1;
  const prowlD = n.places.prowl.split("/")[0];
  raiseStrain(ctx, prowlD, rng.range(0.4, 1.6) * info.vis * careful, n.fac);
  const killChance = (n.kind === "ravenous" ? 0.08 : 0.025) * careful * (n.fac === "throne" ? 2 : 1);
  if (rng.chance(killChance)) {
    raiseStrain(ctx, prowlD, rng.range(4, 9) * info.vis, n.fac);
    D(ctx, prowlD).heat = (D(ctx, prowlD).heat || 0) + 4;
    record(ctx, {
      t: "victim", city: n.city, d: prowlD, npcs: [n.id], facs: [n.fac].filter(Boolean),
      text: `A body was found in ${dName(ctx, prowlD)}, ${n.kind === "vampire" ? "drained pale" : "torn open"}.`,
      vis: 0.8, data: { kind: n.kind, culprit: n.id },
    });
  }
}

/** goals: rise, avenge, love, defect, flee, protect */
export function refreshGoal(ctx, n) {
  const { rng } = ctx;
  if (n.goal?.t === "avenge" && (n.goal.target === "you" ? ctx.S.player && !ctx.S.player.dead : alive(N(ctx, n.goal.target)))) return;
  const opts = [];
  if (n.fac && n.rank < 3) opts.push(["rise", n.drives.ambition * 2]);
  if (n.drives.love > 0.4) opts.push(["love", n.drives.love]);
  if (n.fac && !n.leader && n.drives.loyalty < 0.38) opts.push(["defect", (0.45 - n.drives.loyalty) * 8]);
  if (n.drives.fear > 0.65) opts.push(["flee", (n.drives.fear - 0.6) * 4]);
  if (!n.fac) opts.push(["join", 0.6 + n.drives.ambition]);
  opts.push(["protect", 0.4]);
  n.goal = { t: rng.wpick(opts) || "protect", since: today(ctx) };
}

function actOnGoal(ctx, n) {
  const { rng } = ctx;
  if (!n.goal || today(ctx) - n.goal.since > 45) refreshGoal(ctx, n);
  const g = n.goal;
  switch (g.t) {
    case "avenge": {
      if (g.target === "you") return; // vengeance against the player arrives as a storylet
      const t = N(ctx, g.target);
      if (!alive(t)) { n.goal = null; return; }
      if (t.city !== n.city || !rng.chance(0.05)) return;
      if (t.might > n.might * 1.4 && n.drives.fear > 0.3) return; // waits for a better chance
      duel(ctx, n, t, "vengeance");
      if (!alive(t)) n.goal = null;
      return;
    }
    case "love": {
      const already = edgesOf(ctx, n.id).find((e) => e.t === "lover");
      if (already) { n.goal = null; return; }
      const cand = npcs(ctx, (m) => active(m) && m.id !== n.id && m.city === n.city && !edgesOf(ctx, m.id).some((e) => e.t === "lover"));
      const m = rng.pick(cand);
      if (!m || !rng.chance(0.25 * n.drives.love * (m.drives.love + 0.2))) return;
      relate(ctx, n.id, m.id, "lover", rng.int(40, 80));
      const forbidden = n.fac && m.fac && hostile(ctx, n.fac, m.fac);
      if (forbidden) { n.drives.loyalty -= 0.15; m.drives.loyalty -= 0.15; }
      record(ctx, {
        t: "romance", city: n.city, d: n.home, npcs: [n.id, m.id], facs: [n.fac, m.fac].filter(Boolean),
        text: forbidden ? `${n.name} (${facName(ctx, n.fac)}) and ${m.name} (${facName(ctx, m.fac)}) are seeing each other, and neither side would allow it.` : `${n.name} and ${m.name} have become lovers.`,
        vis: forbidden ? 0.4 : 0.25,
      });
      n.goal = null;
      return;
    }
    case "defect": defect(ctx, n); return;
    case "join": joinSomeone(ctx, n); return;
    case "flee": {
      if (!rng.chance(0.15)) return;
      n.status = "gone"; n.goneDay = today(ctx);
      record(ctx, { t: "fled", city: n.city, d: n.home, npcs: [n.id], facs: [n.fac].filter(Boolean), text: `${n.name} packed a bag in the night and left ${ctx.data.CITIES[n.city].n}.`, vis: 0.2 });
      return;
    }
    case "rise": default: {
      // ambitious members befriend superiors and make rivals of peers
      if (!n.fac) return;
      const peers = membersOf(ctx, n.fac, n.city).filter((m) => m.id !== n.id && active(m));
      const m = rng.pick(peers);
      if (!m || relOf(ctx, n.id, m.id)) return;
      if (m.rank > n.rank) relate(ctx, n.id, m.id, rng.chance(0.6) ? "mentor" : "friend", rng.int(30, 60));
      else if (m.rank === n.rank && rng.chance(n.drives.ambition * 0.5)) relate(ctx, n.id, m.id, "rival", rng.int(30, 60));
      else relate(ctx, n.id, m.id, n.kind === "werewolf" ? "pack" : "friend", rng.int(30, 60));
    }
  }
}

/** one-on-one fight; returns the winner */
export function duel(ctx, a, b, why = "a fight") {
  const { rng } = ctx;
  const pa = a.might * rng.range(0.6, 1.4), pb = b.might * rng.range(0.6, 1.4);
  const [win, lose] = pa >= pb ? [a, b] : [b, a];
  const d = win.city === lose.city ? lose.home : win.home;
  raiseStrain(ctx, d, 2 + 3 * Math.max(ctx.data.lineageInfo(a.lineage).vis, ctx.data.lineageInfo(b.lineage).vis), win.fac);
  if (rng.chance(why === "vengeance" ? 0.28 : 0.2)) killNPC(ctx, lose, why === "vengeance" ? `was killed by ${win.name}, settling a debt of blood` : `was killed by ${win.name} in ${why}`, win.id);
  else { woundNPC(ctx, lose, rng.int(5, 20)); record(ctx, { t: "fight", city: win.city, d, npcs: [win.id, lose.id], facs: [win.fac, lose.fac].filter(Boolean), text: `${win.name} beat ${lose.name} bloody (${why}).`, vis: 0.4 }); }
  return win;
}

function defect(ctx, n) {
  const { rng, data } = ctx;
  const old = n.fac;
  const options = data.FACTION_IDS.filter((f) => f !== old && F(ctx, f).alive && hostile(ctx, f, old) && data.FACTIONS[f].kinds.some(([l]) => l.split(".")[0] === n.kind) && membersOf(ctx, f, n.city).length > 0);
  const to = rng.pick(options);
  if (to && rng.chance(0.5)) {
    n.fac = to; n.rank = Math.max(0, n.rank - 1); n.drives.loyalty = rng.range(0.4, 0.7); n.joined = today(ctx); n.leader = false;
    addTension(ctx, old, to, 8);
    record(ctx, { t: "defection", city: n.city, d: n.home, npcs: [n.id], facs: [old, to], text: `${n.name} turned their coat, leaving ${facName(ctx, old)} for ${facName(ctx, to)}.`, vis: 0.5, major: n.rank >= 1 });
  } else if (rng.chance(0.3)) {
    n.fac = null; n.rank = 0; n.leader = false;
    record(ctx, { t: "deserted", city: n.city, d: n.home, npcs: [n.id], facs: [old], text: `${n.name} walked away from ${facName(ctx, old)}.`, vis: 0.3 });
  }
  n.goal = null;
}

function joinSomeone(ctx, n) {
  const { rng, data } = ctx;
  const opts = data.FACTION_IDS.filter((f) => F(ctx, f).alive && data.FACTIONS[f].kinds.some(([l]) => l === n.lineage || l.split(".")[0] === n.kind) && membersOf(ctx, f, n.city).length > 0);
  const to = rng.pick(opts);
  if (!to || !rng.chance(0.2)) return;
  n.fac = to; n.rank = 0; n.drives.loyalty = rng.range(0.45, 0.85); n.joined = today(ctx);
  record(ctx, { t: "joined", city: n.city, d: n.home, npcs: [n.id], facs: [to], text: `${n.name} has taken up with ${facName(ctx, to)}.`, vis: 0.2 });
  n.goal = null;
}

// ---------- weekly: promotions, coups ----------
export function npcsWeek(ctx) {
  const { rng, data } = ctx;
  for (const f of data.FACTION_IDS) {
    const fac = F(ctx, f);
    if (!fac.alive) continue;
    const mem = membersOf(ctx, f).filter((n) => n.status !== "gone");
    const byRank = [0, 0, 0, 0];
    for (const m of mem) byRank[m.rank]++;
    const cap = [Infinity, Math.max(2, Math.ceil(mem.length * 0.35)), Math.max(1, Math.ceil(mem.length * 0.12)), 1];
    for (const m of rng.shuffle(mem)) {
      if (m.status !== "ok" || m.rank >= 2) continue;
      const tenure = today(ctx) - m.joined;
      if (tenure > 30 && byRank[m.rank + 1] < cap[m.rank + 1] && rng.chance(0.04 + m.drives.ambition * 0.08 + (fac.morale - 50) / 1000)) {
        byRank[m.rank]--; m.rank++; byRank[m.rank]++;
        m.might = Math.round(m.might * 1.15 * 100) / 100;
        m.drives.loyalty = clamp(m.drives.loyalty + 0.1, 0, 1);
        record(ctx, { t: "promotion", city: m.city, d: m.home, npcs: [m.id], facs: [f], text: `${m.name} rose to ${data.FACTIONS[f].ranks[m.rank]} in ${facName(ctx, f)}.`, vis: 0.15 });
      }
    }
    // a coup: an ambitious, disloyal lieutenant challenges the leader
    const leader = N(ctx, fac.leader);
    if (leader && alive(leader)) {
      const plotter = mem.find((m) => m.rank === 2 && m.status === "ok" && m.drives.ambition > 0.75 && m.drives.loyalty < 0.4 && m.city === leader.city);
      if (plotter && rng.chance(0.25 + (50 - fac.morale) / 200)) {
        record(ctx, { t: "coup", city: leader.city, d: leader.home, npcs: [plotter.id, leader.id], facs: [f], text: `${plotter.name} moved against ${leader.name} for the leadership of ${facName(ctx, f)}.`, vis: 0.6, major: true });
        const win = duel(ctx, plotter, leader, "a struggle for the leadership");
        if (win === plotter) setLeader(ctx, f, plotter, "seized");
      }
    }
  }
}

export function setLeader(ctx, f, n, how = "rose") {
  const fac = F(ctx, f);
  const prev = N(ctx, fac.leader);
  if (prev && prev.id !== n.id) prev.leader = false;
  fac.leader = n.id; n.leader = true; n.rank = 3;
  if (how !== "seed") record(ctx, { t: "succession", city: n.city, d: n.home, npcs: [n.id], facs: [f], text: `${n.name} ${how} the leadership of ${facName(ctx, f)}.`, vis: 0.7, major: true });
}

/** after a leader dies: the strongest, hungriest lieutenant takes over */
export function succession(ctx, f) {
  const cands = membersOf(ctx, f).filter((m) => m.status !== "gone" && m.status !== "dead");
  if (!cands.length) { F(ctx, f).leader = null; return null; }
  cands.sort((a, b) => b.rank - a.rank || b.might * (1 + b.drives.ambition) - a.might * (1 + a.drives.ambition));
  setLeader(ctx, f, cands[0], "took up");
  return cands[0];
}

// ---------- yearly: aging ----------
export function npcsYear(ctx) {
  const { rng } = ctx;
  for (const n of npcs(ctx, alive)) {
    n.age++; n.trueAge++;
    if (n.life && n.trueAge >= n.life - 10) {
      const over = n.trueAge - (n.life - 10);
      if (rng.chance(0.05 + over * 0.04)) killNPC(ctx, n, "died of old age", null, { vis: 0.1 });
    }
  }
}

// ---------- population churn ----------
export function populationWeek(ctx) {
  const { rng, data } = ctx;
  for (const city of data.CITY_IDS) {
    const pop = npcs(ctx, (n) => alive(n) && n.city === city && !n.threat).length;
    // newcomers drift in: drifters, the newly turned, the newly awakened
    const arrivals = pop < CITY_TARGET_POP * 0.8 ? 2 : pop < CITY_TARGET_POP ? 1 : 0;
    for (let i = 0; i < arrivals; i++) if (rng.chance(0.7)) {
      const n = createNPC(ctx, { city });
      record(ctx, { t: "arrival", city, d: n.home, npcs: [n.id], text: `A newcomer, ${n.name}, has turned up in ${dName(ctx, n.home)}.`, vis: 0.15 });
    }
  }
  // forget the long dead (keep leaders and anyone the player knows)
  const day = today(ctx);
  const gone = (id) => { const n = N(ctx, id); return !n; };
  for (const id in ctx.S.world.npcs) {
    const n = ctx.S.world.npcs[id];
    if ((n.status === "dead" && day - n.deathDay > 150) || (n.status === "gone" && day - (n.goneDay || 0) > 150)) {
      if (!n.leader && !n.mem?.player) delete ctx.S.world.npcs[id];
    }
  }
  pruneEdges(ctx, gone);
}

export { friendly };
