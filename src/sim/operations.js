// Operations: what factions actually do. Each week every faction weighs its
// options in every city where it has people (a utility planner shaped by its
// doctrine), then sends crews on operations that take days to resolve.
// While an op runs it is visible to the world (rumors), so the player can join,
// warn, sabotage or exploit it (play layer, M3+).

import { nextId, clamp } from "../core/state.js";
import {
  D, F, N, record, today, membersOf, alive, active, npcs, hostile, friendly, atWar, stance, addTension,
  ctl, ctlTotal, facName, facShort, dName, stanceRec,
} from "./util.js";
import { shiftControl, presence, pushBalance } from "./districts.js";
import { createNPC, killNPC, woundNPC, duel } from "./npcs.js";
import { raiseStrain, lowerStrain, culprit } from "./veil.js";
import { setStance } from "./factions.js";
import { huntThreat, activeThreatsIn } from "./threats.js";
import { relate } from "./relations.js";
import { markAt } from "./marks.js";

const sum = (a) => a.reduce((x, y) => x + y, 0);
/** ground someone has marked fights back: wards and claimed territory weaken hostile moves */
function groundFactor(ctx, op) {
  const m = markAt(ctx, "ward", op.d) || markAt(ctx, "territory", op.d);
  if (!m || (m.fac && (m.fac === op.fac || friendly(ctx, m.fac, op.fac)))) return 1;
  return 0.75;
}

function strengthOf(ctx, crew, fac, target = null) {
  let s = sum(crew.map((id) => N(ctx, id)?.might || 0)) * (1 + (F(ctx, fac).res.muscle || 0) / 150);
  // hunters, scholars and wardens fight with knowledge: salt, silver, the right wood, the right words
  if (["watch", "craft"].includes(ctx.data.FACTIONS[fac].bloc) && target) s *= 1 + F(ctx, fac).res.lore / 90;
  return s;
}

// ---------------- op type definitions ----------------
// gen(ctx, f, city) -> [{ d, target?, score }] candidates (score ~0..3)
// resolve(ctx, op, atk) -> applies results, returns true on success
export const OP_TYPES = {
  // going after something the player holds (a bond, a mark, a haven, someone they made).
  // Never planned here: play/anchors.js starts these, and reads the result on opEnd.
  sever: {
    free: true,
    n: "Sever", verb: "going after something of yours in", dur: [4, 7], crew: [1, 3], cost: 2, loud: 0.3,
    gen() { return []; },
    resolve(ctx, op, atk) {
      const ok = atk > (op.def || 3) * ctx.rng.range(0.6, 1.5);
      if (ok) record(ctx, { t: "op", city: op.city, d: op.d, facs: [op.fac], npcs: op.crew, text: `${facName(ctx, op.fac)} broke something someone had built in ${dName(ctx, op.d)}.`, vis: 0.35, data: { type: op.type, ok } });
      return ok;
    },
  },
  expand: {
    n: "Expand", verb: "moving in on", dur: [4, 9], crew: [2, 4], cost: 6, loud: 1,
    gen(ctx, f, city) {
      const out = [];
      for (const d of cityDs(ctx, city)) {
        const mine = ctl(d, f);
        if (mine > 70) continue;
        const holders = Object.keys(d.control).filter((h) => h !== f);
        const friendlyShare = sum(holders.filter((h) => friendly(ctx, f, h)).map((h) => d.control[h]));
        const free = 100 - ctlTotal(d);
        if (free < 3 && friendlyShare > 75) continue;
        const target = pickVictim(ctx, f, d);
        if (!target && free < 3) continue;
        const adjacent = mine > 0 || d.adj.some((a) => ctl(D(ctx, `${city}.${a}`), f) > 5);
        let score = (0.3 + d.pros / 100) * (1 - mine / 100) * (adjacent ? 1.3 : 0.5);
        if (target) score *= atWar(ctx, f, target) ? 1.8 : hostile(ctx, f, target) ? 1.2 : 0.55;
        else score *= 1 + free / 100;
        out.push({ d: d.id, target, score });
      }
      return out;
    },
    resolve(ctx, op, atk) {
      const { rng } = ctx;
      const d = D(ctx, op.d);
      const def = op.target ? defenseOf(ctx, op.d, op.target) : 2.2 + d.danger / 22 + (100 - ctlTotal(d)) / 60;
      const ok = atk > def;
      if (op.target) skirmish(ctx, op, atk, def);
      if (ok) {
        const gain = 4 + 11 * (atk / (atk + def)) * rng.range(0.7, 1.2);
        const got = shiftControl(ctx, op.d, op.fac, gain, op.target);
        F(ctx, op.fac).week.gained += got;
        if (op.target) { F(ctx, op.target).week.lost++; addTension(ctx, op.fac, op.target, 6); }
        record(ctx, { t: "op", city: op.city, d: op.d, facs: [op.fac, op.target].filter(Boolean), npcs: op.crew, text: op.target ? `${facName(ctx, op.fac)} pushed ${facShort(ctx, op.target)} back in ${d.n} and took ground.` : `${facName(ctx, op.fac)} quietly staked a claim in ${d.n}.`, vis: op.target ? 0.6 : 0.3, data: { type: op.type, ok } });
      } else {
        if (op.target) { F(ctx, op.target).week.won++; addTension(ctx, op.fac, op.target, 5); }
        record(ctx, { t: "op", city: op.city, d: op.d, facs: [op.fac, op.target].filter(Boolean), npcs: op.crew, text: op.target ? `${facName(ctx, op.fac)} tried to move in on ${facShort(ctx, op.target)}'s ground in ${d.n} and was thrown back.` : `${facName(ctx, op.fac)} failed to get a foothold in ${d.n}.`, vis: op.target ? 0.5 : 0.2, data: { type: op.type, ok } });
      }
      return ok;
    },
  },

  defend: {
    free: true,
    n: "Fortify", verb: "fortifying", dur: [3, 6], crew: [1, 3], cost: 3, loud: 0.2,
    gen(ctx, f, city) {
      return cityDs(ctx, city).filter((d) => ctl(d, f) > 8).map((d) => {
        const threat = Object.keys(d.control).filter((h) => hostile(ctx, f, h)).reduce((a, h) => a + d.control[h] * (atWar(ctx, f, h) ? 2 : 1), 0);
        const recent = (d.hit?.[f] || -99) > today(ctx) - 10 ? 1.5 : 0;
        return { d: d.id, score: (ctl(d, f) / 100) * (0.2 + threat / 60 + recent) };
      });
    },
    resolve(ctx, op) {
      const d = D(ctx, op.d);
      (d.guard ||= {})[op.fac] = today(ctx) + 18;
      shiftControl(ctx, op.d, op.fac, 2);
      return true;
    },
  },

  raid: {
    free: true,
    n: "Raid", verb: "raiding", dur: [2, 5], crew: [2, 5], cost: 5, loud: 1.5,
    gen(ctx, f, city) {
      const out = [];
      for (const t of ctx.data.FACTION_IDS) {
        if (t === f || !F(ctx, t).alive || !hostile(ctx, f, t)) continue;
        const theirs = membersOf(ctx, t, city).filter((n) => n.status === "ok");
        if (!theirs.length) continue;
        const counts = {};
        for (const n of theirs) counts[n.home] = (counts[n.home] || 0) + 1;
        const dId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
        const w = atWar(ctx, f, t) ? 1.6 : 0.35 + stanceRec(ctx, f, t).tension / 120;
        out.push({ d: dId, target: t, score: w * (0.6 + ctl(D(ctx, dId), t) / 100) });
      }
      return out;
    },
    resolve(ctx, op, atk) {
      const d = D(ctx, op.d);
      const def = defenseOf(ctx, op.d, op.target);
      const ok = atk > def * 0.9;
      skirmish(ctx, op, atk, def, ok ? 1.6 : 0.7);
      addTension(ctx, op.fac, op.target, 8);
      if (ok) {
        shiftControl(ctx, op.d, op.target, -rng2(ctx, 3, 8));
        F(ctx, op.target).res.muscle = clamp(F(ctx, op.target).res.muscle - 6, 0, 100);
        F(ctx, op.fac).week.won++; F(ctx, op.target).week.lost++;
      } else { F(ctx, op.fac).week.lost++; F(ctx, op.target).week.won++; }
      record(ctx, { t: "op", city: op.city, d: op.d, facs: [op.fac, op.target], npcs: op.crew, text: ok ? `${facName(ctx, op.fac)} hit ${facShort(ctx, op.target)} hard in ${d.n}.` : `A raid by ${facName(ctx, op.fac)} on ${facShort(ctx, op.target)} in ${d.n} went badly.`, vis: 0.7, major: false, data: { type: op.type, ok } });
      return ok;
    },
  },

  recruit: {
    n: "Recruit", verb: "recruiting in", dur: [5, 10], crew: [1, 2], cost: 8, loud: 0.1,
    gen(ctx, f, city) {
      const mine = membersOf(ctx, f, city).length;
      if (ctx.data.FACTIONS[f].rare && membersOf(ctx, f).length >= 5) return [];
      const want = 4 + territoryIn(ctx, f, city) / 22;
      const cityPop = npcs(ctx, (n) => alive(n) && n.city === city).length;
      if (cityPop > 80) return [];
      const ds = cityDs(ctx, city).sort((a, b) => ctl(b, f) - ctl(a, f));
      return [{ d: ds[0].id, score: clamp((want - mine) / want + 0.15, 0, 2) }];
    },
    resolve(ctx, op) {
      const { rng, data } = ctx;
      const FD = data.FACTIONS[op.fac];
      const kindsOk = (n) => FD.kinds.some(([l]) => l === n.lineage || l.split(".")[0] === n.kind);
      const loose = npcs(ctx, (n) => alive(n) && n.status === "ok" && !n.fac && n.city === op.city && kindsOk(n) && !n.threat);
      let who;
      if (loose.length && rng.chance(0.55)) {
        who = rng.pick(loose); who.fac = op.fac; who.rank = 0; who.joined = today(ctx); who.drives.loyalty = rng.range(0.45, 0.8);
      } else who = createNPC(ctx, { city: op.city, fac: op.fac, district: op.d });
      if (rng.chance(0.35)) createNPC(ctx, { city: op.city, fac: op.fac, district: op.d });
      const lead = N(ctx, op.crew[0]);
      if (lead) relate(ctx, lead.id, who.id, lead.kind === "vampire" && who.kind === "vampire" ? "sire" : lead.kind === "werewolf" ? "pack" : "mentor");
      record(ctx, { t: "op", city: op.city, d: op.d, facs: [op.fac], npcs: [who.id], text: `${facName(ctx, op.fac)} has new blood: ${who.name}.`, vis: 0.15, data: { type: op.type, ok: true } });
      return true;
    },
  },

  business: {
    n: "Business", verb: "working", dur: [5, 9], crew: [1, 2], cost: 0, loud: 0.15,
    gen(ctx, f, city) {
      const poor = F(ctx, f).res.wealth < 30 ? 1.5 : 0.6;
      return cityDs(ctx, city).filter((d) => ctl(d, f) > 5).map((d) => ({ d: d.id, score: poor * (ctl(d, f) / 100) * (0.4 + d.pros / 100) }));
    },
    resolve(ctx, op) {
      const d = D(ctx, op.d);
      const fac = F(ctx, op.fac);
      const gain = 4 + (ctl(d, op.fac) * d.pros) / 450;
      fac.res.wealth = clamp(fac.res.wealth + gain, 0, 100);
      if (ctx.data.FACTIONS[op.fac].crime) d.danger = clamp(d.danger + 1.5, 0, 100);
      if (["hpc", "concordat", "families", "marchetti", "kuroda"].includes(op.fac)) d.boom = (d.boom || 0) + 2;
      if (op.fac === "hpc") pushBalance(d, "hollowing", 2);
      if (op.fac === "saldana") raiseStrain(ctx, op.d, 1.2, "saldana"); // Red on the streets
      return true;
    },
  },

  rite: {
    free: true,
    n: "Rite", verb: "performing a rite in", dur: [3, 7], crew: [1, 3], cost: 4, loud: 0.6,
    gen(ctx, f, city) {
      const lore = F(ctx, f).res.lore;
      return cityDs(ctx, city).filter((d) => ctl(d, f) > 5 && d.places.some((p) => ["sacred", "wild"].includes(p.use))).map((d) => ({ d: d.id, score: 0.4 + (100 - lore) / 100 }));
    },
    resolve(ctx, op, atk) {
      const { rng, data } = ctx;
      const fac = F(ctx, op.fac);
      const d = D(ctx, op.d);
      if (rng.chance(0.1)) {
        raiseStrain(ctx, op.d, rng.range(5, 12), op.fac);
        const victim = N(ctx, rng.pick(op.crew));
        if (victim && rng.chance(0.4)) killNPC(ctx, victim, "died when a rite went wrong", null, { vis: 0.5 });
        else record(ctx, { t: "op", city: op.city, d: op.d, facs: [op.fac], text: `Something went wrong with a ritual in ${d.n}: a burst of light, a smell of ozone, every dog for a mile howling.`, vis: 0.6, data: { type: op.type, ok: false } });
        return false;
      }
      fac.res.lore = clamp(fac.res.lore + 8, 0, 100);
      fac.morale = clamp(fac.morale + 2, 0, 100);
      const serves = data.FACTIONS[op.fac].serves;
      if (serves) pushBalance(d, serves, 4);
      raiseStrain(ctx, op.d, rng.range(0.5, 2.5), op.fac);
      (d.guard ||= {})[op.fac] = Math.max(d.guard[op.fac] || 0, today(ctx) + 10); // wards
      return true;
    },
  },

  research: {
    free: true,
    n: "Research", verb: "studying", dur: [5, 10], crew: [1, 2], cost: 2, loud: 0,
    gen(ctx, f, city) {
      const lore = F(ctx, f).res.lore;
      const ds = cityDs(ctx, city).filter((d) => ctl(d, f) > 0);
      return ds.length ? [{ d: ds[0].id, score: (100 - lore) / 80 }] : [];
    },
    resolve(ctx, op) { const fac = F(ctx, op.fac); fac.res.lore = clamp(fac.res.lore + 7, 0, 100); return true; },
  },

  coverup: {
    n: "Cover-up", verb: "cleaning up", dur: [2, 4], crew: [1, 2], cost: 4, loud: 0,
    gen(ctx, f, city) {
      return cityDs(ctx, city).filter((d) => d.strain >= 18 && (ctl(d, f) > 0 || (d.strainBy[f] || 0) > 2)).map((d) => ({ d: d.id, score: d.strain / 45 + ((d.strainBy[f] || 0) > 5 ? 0.6 : 0) }));
    },
    resolve(ctx, op) {
      const { rng } = ctx;
      const amt = rng.range(8, 16) * (1 + F(ctx, op.fac).res.secrecy / 200);
      lowerStrain(ctx, op.d, amt);
      F(ctx, op.fac).res.secrecy = clamp(F(ctx, op.fac).res.secrecy + 2, 0, 100);
      return true;
    },
  },

  enforce: {
    n: "Enforce", verb: "enforcing the law in", dur: [3, 6], crew: [1, 3], cost: 3, loud: 0.5,
    gen(ctx, f, city) {
      const out = [];
      for (const d of cityDs(ctx, city)) {
        const who = culprit(d);
        if (!who || who === f || friendly(ctx, f, who) || d.strain < 22) continue;
        if (!membersOf(ctx, who, city).length) continue;
        out.push({ d: d.id, target: who, score: d.strain / 50 + (hostile(ctx, f, who) ? 0.4 : 0) });
      }
      return out;
    },
    resolve(ctx, op, atk) {
      const { rng } = ctx;
      const cands = membersOf(ctx, op.target, op.city).filter((n) => n.status === "ok");
      const t = cands.find((n) => n.home === op.d) || rng.pick(cands);
      if (!t) return false;
      addTension(ctx, op.fac, op.target, 6);
      lowerStrain(ctx, op.d, 5);
      if (atk > t.might * rng.range(0.9, 2)) {
        if (rng.chance(0.12)) killNPC(ctx, t, `was executed by ${facName(ctx, op.fac)} for breaking the law`, op.crew[0], { vis: 0.4 });
        else {
          t.status = "jailed"; t.until = today(ctx) + rng.int(25, 70);
          if (t.op) { const o = ctx.S.world.ops[t.op]; if (o) o.crew = o.crew.filter((x) => x !== t.id); t.op = null; }
          record(ctx, { t: "arrest", city: op.city, d: op.d, facs: [op.fac, op.target], npcs: [t.id], text: `${facName(ctx, op.fac)} took ${t.name} of ${facShort(ctx, op.target)} into custody for straining the Hush.`, vis: 0.4 });
        }
        return true;
      }
      woundNPC(ctx, N(ctx, op.crew[0]), rng.int(5, 15));
      return false;
    },
  },

  contain: {
    n: "Containment", verb: "running containment in", dur: [3, 6], crew: [2, 4], cost: 6, loud: 0.3,
    gen(ctx, f, city) {
      return cityDs(ctx, city).filter((d) => d.strain >= 30).map((d) => ({ d: d.id, score: d.strain / 40 }));
    },
    resolve(ctx, op, atk) {
      const { rng } = ctx;
      const prey = npcs(ctx, (n) => alive(n) && n.status === "ok" && n.home === op.d && n.kind !== "mortal" && n.fac !== op.fac && !n.leader);
      const t = rng.pick(prey);
      lowerStrain(ctx, op.d, rng.range(6, 12));
      if (!t) return false;
      if (atk > t.might * rng.range(0.8, 2.2)) {
        t.status = "gone"; t.goneDay = today(ctx); t.captured = op.fac;
        if (t.fac) { addTension(ctx, op.fac, t.fac, 10); F(ctx, t.fac).week.lost++; }
        record(ctx, { t: "capture", city: op.city, d: op.d, facs: [op.fac, t.fac].filter(Boolean), npcs: [t.id], text: `${t.name} was taken in ${dName(ctx, op.d)}: men in grey windbreakers, a van, no plates.`, vis: 0.6 });
        return true;
      }
      woundNPC(ctx, N(ctx, rng.pick(op.crew)), rng.int(4, 12));
      return false;
    },
  },

  hunt: {
    free: true,
    n: "Hunt", verb: "hunting in", dur: [3, 7], crew: [2, 4], cost: 4, loud: 0.8,
    gen(ctx, f, city) {
      const FD = ctx.data.FACTIONS[f];
      const out = [];
      for (const th of activeThreatsIn(ctx, city)) {
        if (FD.opposes.includes(ctx.data.THREATS[th.id].pressure)) out.push({ d: th.lair, target: `threat:${th.id}`, score: 0.8 + th.stage / 40 });
      }
      // hunters also go after the loudest monsters in town
      if (["roadhouse", "choir", "lantern"].includes(f)) {
        for (const d of cityDs(ctx, city)) {
          const who = culprit(d);
          if (who && who !== f && !friendly(ctx, f, who) && d.strain > 20 && ctx.data.FACTIONS[who].bloc !== "watch" && membersOf(ctx, who, city).some((n) => n.kind !== "mortal")) out.push({ d: d.id, target: who, score: d.strain / 50 });
        }
      }
      return out;
    },
    resolve(ctx, op, atk) {
      if (String(op.target).startsWith("threat:")) return huntThreat(ctx, op, atk);
      return OP_TYPES.raid.resolve(ctx, op, atk);
    },
  },

  bargain: {
    n: "Bargain", verb: "striking bargains in", dur: [3, 6], crew: [1, 1], cost: 0, loud: 0.2,
    gen(ctx, f, city) {
      const ds = cityDs(ctx, city).filter((d) => d.places.some((p) => ["social", "sacred", "neutral", "public"].includes(p.use)));
      return ds.length ? [{ d: ctx.rng.pick(ds).id, score: 0.9 }] : [];
    },
    resolve(ctx, op) {
      const { rng } = ctx;
      const fac = F(ctx, op.fac);
      const mark = rng.pick(npcs(ctx, (n) => alive(n) && n.city === op.city && n.fac !== op.fac && n.status === "ok"));
      fac.res.wealth = clamp(fac.res.wealth + rng.range(3, 8), 0, 100);
      fac.res.lore = clamp(fac.res.lore + 2, 0, 100);
      if (!mark) return true;
      mark.debt = { to: op.fac, since: today(ctx) };
      const broker = N(ctx, op.crew[0]);
      const text = {
        deep: `${mark.name} made a deal at a crossroads. The terms are not public.`,
        hpc: `${mark.name} signed a very generous contract with Halvorsen-Pike. Nobody reads the appendices.`,
        coinbound: `${mark.name} found an old silver coin and has not put it down since.`,
      }[op.fac] || `${mark.name} accepted a gift from ${facName(ctx, op.fac)}. Gifts from them are never free.`;
      record(ctx, { t: "bargain", city: op.city, d: op.d, facs: [op.fac, mark.fac].filter(Boolean), npcs: [mark.id, broker?.id].filter(Boolean), text, vis: 0.25 });
      return true;
    },
  },

  diplomacy: {
    n: "Diplomacy", verb: "negotiating in", dur: [3, 6], crew: [1, 1], cost: 2, loud: 0,
    gen(ctx, f, city) {
      const out = [];
      for (const t of ctx.data.FACTION_IDS) {
        if (t === f || !F(ctx, t).alive || !membersOf(ctx, t, city).length) continue;
        const s = stanceRec(ctx, f, t);
        if (s.type === "war" && s.exhaustion > 25) out.push({ d: neutralGround(ctx, city), target: t, score: s.exhaustion / 30 });
        else if (s.type === "rival" && s.tension < 15 && today(ctx) - s.since > 60) out.push({ d: neutralGround(ctx, city), target: t, score: 0.3 });
        else if (s.type === "neutral" && sharesEnemy(ctx, f, t)) out.push({ d: neutralGround(ctx, city), target: t, score: 0.7 });
      }
      return out;
    },
    resolve(ctx, op) {
      const { rng } = ctx;
      const s = stanceRec(ctx, op.fac, op.target);
      const willing = rng.chance(0.25 + s.exhaustion / 120 + (sharesEnemy(ctx, op.fac, op.target) ? 0.25 : 0));
      if (!willing) { record(ctx, { t: "talks", city: op.city, d: op.d, facs: [op.fac, op.target], text: `Talks between ${facName(ctx, op.fac)} and ${facShort(ctx, op.target)} on neutral ground came to nothing.`, vis: 0.35 }); return false; }
      if (s.type === "war") setStance(ctx, op.fac, op.target, "rival", "After talks on neutral ground, a truce", 15);
      else if (s.type === "rival") setStance(ctx, op.fac, op.target, "neutral", "Old grudges set aside", 5);
      else if (s.type === "neutral") setStance(ctx, op.fac, op.target, "treaty", "A pact against a common enemy", 0);
      return true;
    },
  },
};

// ---------------- planning ----------------
const MAX_OPS_PER_CITY = 2;

export function planWeek(ctx) {
  const { rng, data } = ctx;
  for (const f of data.FACTION_IDS) {
    const fac = F(ctx, f);
    if (!fac.alive) continue;
    const FD = data.FACTIONS[f];
    for (const city of data.CITY_IDS) {
      const avail = membersOf(ctx, f, city).filter((n) => n.status === "ok" && !n.op);
      if (!avail.length) continue;
      const running = Object.values(ctx.S.world.ops).filter((o) => o.fac === f && o.city === city).length;
      const slots = Math.min(MAX_OPS_PER_CITY, 1 + Math.floor(avail.length / 5)) - running;
      for (let i = 0; i < slots; i++) {
        if (!rng.chance(0.6)) continue; // not every week is a busy one
        const cands = [];
        for (const type in FD.goals) {
          const T = OP_TYPES[type];
          if (!T) continue;
          const broke = T.cost > fac.res.wealth;
          if (broke && !T.free) continue;
          for (const c of T.gen(ctx, f, city)) {
            if (busy(ctx, f, type, c.d, c.target)) continue;
            const s = c.score * FD.goals[type] * rng.range(0.6, 1.4) * (broke ? 0.6 : 1);
            if (s > 0.05) cands.push({ ...c, type, s });
          }
        }
        if (!cands.length) break;
        cands.sort((a, b) => b.s - a.s);
        const top = cands.slice(0, 4);
        const pick = rng.wpick(top.map((c) => [c, c.s * c.s]));
        if (!startOp(ctx, f, city, pick)) break;
      }
    }
  }
}

function busy(ctx, f, type, d, target) {
  return Object.values(ctx.S.world.ops).some((o) => o.fac === f && o.type === type && o.d === d && o.target === (target ?? null));
}

export function startOp(ctx, f, city, { type, d, target = null }) {
  const { rng } = ctx;
  const T = OP_TYPES[type];
  const fac = F(ctx, f);
  const avail = membersOf(ctx, f, city).filter((n) => n.status === "ok" && !n.op);
  if (!avail.length) return null;
  const n = rng.int(T.crew[0], T.crew[1]);
  // prefer people based near the target, then the strong
  avail.sort((a, b) => (b.home === d) - (a.home === d) || b.might - a.might);
  const crew = avail.slice(0, Math.min(n, Math.max(1, avail.length - (avail.length > 3 ? 1 : 0)))).map((x) => x.id);
  const id = nextId(ctx.S, "o");
  const op = { id, fac: f, type, city, d, target, crew, start: today(ctx), end: today(ctx) + rng.int(T.dur[0], T.dur[1]), known: false };
  ctx.S.world.ops[id] = op;
  for (const c of crew) N(ctx, c).op = id;
  fac.res.wealth = clamp(fac.res.wealth - Math.min(T.cost, fac.res.wealth), 0, 100);
  fac.opsRun++;
  ctx.bus.emit("opStart", op);
  return op;
}

export function opsDay(ctx) {
  const { rng } = ctx;
  const day = today(ctx);
  for (const id of Object.keys(ctx.S.world.ops)) {
    const op = ctx.S.world.ops[id];
    const T = OP_TYPES[op.type];
    const keep = op.crew.filter((c) => active(N(ctx, c)) && N(ctx, c).fac === op.fac);
    for (const c of op.crew) if (!keep.includes(c)) { const n = N(ctx, c); if (n && n.op === op.id) n.op = null; }
    op.crew = keep;
    if (!op.crew.length || !F(ctx, op.fac).alive) { endOp(ctx, op, false, true); continue; }
    // ongoing ops are noticeable
    if (T.loud) raiseStrain(ctx, op.d, T.loud * 0.25 * rng.range(0.5, 1.5), op.fac);
    if (day < op.end) continue;
    const atk = strengthOf(ctx, op.crew, op.fac, op.target) * rng.range(0.75, 1.25) * (op.boost || 1) * groundFactor(ctx, op);
    let ok = false;
    try { ok = T.resolve(ctx, op, atk); } finally { endOp(ctx, op, ok); }
  }
}

function endOp(ctx, op, ok, aborted = false) {
  for (const c of op.crew) { const n = N(ctx, c); if (n && n.op === op.id) n.op = null; }
  delete ctx.S.world.ops[op.id];
  if (!aborted) {
    ctx.S.world.stats.opsDone++;
    if (ok) { ctx.S.world.stats.opsWon++; F(ctx, op.fac).opsWon++; }
  }
  ctx.bus.emit("opEnd", op, ok, aborted);
}

// ---------------- conflict helpers ----------------
function defenseOf(ctx, dId, fac) {
  const d = D(ctx, dId);
  const guard = ((d.guard?.[fac] || 0) >= today(ctx) ? 1.5 : 1) * (d.seat === fac ? 1.8 : 1);
  const base = presence(ctx, dId, fac) * (1 + F(ctx, fac).res.muscle / 150);
  const allies = ctx.data.FACTION_IDS.filter((a) => a !== fac && stance(ctx, a, fac) === "ally").reduce((s, a) => s + presence(ctx, dId, a) * 0.3, 0);
  return (base + allies + ctl(d, fac) * 0.03 + 0.5) * guard;
}

/** casualties on both sides of a clash */
function skirmish(ctx, op, atk, def, mult = 1) {
  const { rng } = ctx;
  const d = D(ctx, op.d);
  const defenders = op.target && !String(op.target).startsWith("threat:") ? membersOf(ctx, op.target, op.city).filter((n) => n.status === "ok" && n.home === op.d) : [];
  const total = atk + def + 0.01;
  const crewVis = Math.max(...op.crew.map((c) => ctx.data.lineageInfo(N(ctx, c)?.lineage || "mortal.hunter").vis), 0.2);
  raiseStrain(ctx, op.d, (2 + 5 * crewVis) * mult, op.fac);
  d.heat = (d.heat || 0) + 3 * mult;
  (d.hit ||= {})[op.target] = today(ctx);
  for (const c of [...op.crew]) {
    const n = N(ctx, c);
    if (!active(n)) continue;
    const r = rng.next();
    if (r < 0.006 * mult * (def / total) * 2) { killNPC(ctx, n, `was killed in ${d.n} fighting ${facShort(ctx, op.target)}`, rng.pick(defenders)?.id || null, { byFac: op.target }); F(ctx, op.fac).week.dead++; }
    else if (r < 0.16 * mult * (def / total) * 2) woundNPC(ctx, n, rng.int(4, 14));
  }
  for (const n of defenders) {
    const r = rng.next();
    if (r < 0.008 * mult * (atk / total) * 2) { killNPC(ctx, n, `was killed in ${d.n} when ${facShort(ctx, op.fac)} came`, rng.pick(op.crew) || null, { byFac: op.fac }); F(ctx, op.target).week.dead++; }
    else if (r < 0.18 * mult * (atk / total) * 2) woundNPC(ctx, n, rng.int(4, 14));
  }
  if (op.target && F(ctx, op.target)) {
    const s = stanceRec(ctx, op.fac, op.target);
    if (s.type === "war") s.exhaustion = Math.min(100, s.exhaustion + 1.6 * mult);
  }
}

/** whom to take ground from in a district */
function pickVictim(ctx, f, d) {
  const holders = Object.keys(d.control).filter((h) => h !== f && !friendly(ctx, f, h) && d.control[h] > 2);
  if (!holders.length) return null;
  const free = 100 - ctlTotal(d);
  const war = holders.filter((h) => atWar(ctx, f, h));
  if (war.length) return war.sort((a, b) => d.control[b] - d.control[a])[0];
  const riv = holders.filter((h) => hostile(ctx, f, h));
  if (riv.length && (free < 15 || ctx.rng.chance(0.6))) return riv.sort((a, b) => d.control[b] - d.control[a])[0];
  if (free < 10) return holders.sort((a, b) => d.control[a] - d.control[b])[0]; // lean on the weakest neutral
  return null;
}

const cityDs = (ctx, city) => ctx.S.world.cities[city].districts.map((id) => D(ctx, id));
const territoryIn = (ctx, f, city) => cityDs(ctx, city).reduce((a, d) => a + ctl(d, f), 0);
const rng2 = (ctx, a, b) => ctx.rng.range(a, b);
function neutralGround(ctx, city) {
  const d = cityDs(ctx, city).find((d) => d.places.some((p) => p.use === "neutral"));
  return (d || cityDs(ctx, city)[0]).id;
}
function sharesEnemy(ctx, a, b) {
  return ctx.data.FACTION_IDS.some((c) => c !== a && c !== b && F(ctx, c).alive && atWar(ctx, a, c) && atWar(ctx, b, c));
}
