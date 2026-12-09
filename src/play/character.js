// The player character: creation, derived stats, meters, progression, standing
// with factions (the ledger) and NPC memory of the player.

import { clamp } from "../core/state.js";
import { moonPhase } from "../core/clock.js";
import { mods as modsCache, invalidateMods } from "../core/mods.js";
import { F, N, D, today, alive, npcs, friendly, hostile, facName } from "../sim/util.js";
import { relate, relOf } from "../sim/relations.js";
import { boughtNodes } from "./paths.js";

export const P = (ctx) => ctx.S.player;

// ---------------- kits ----------------
const kitMemo = new Map();
/** merged, static kit for a "kind.lineage" */
export function kitOf(data, lin) {
  if (kitMemo.has(lin)) return kitMemo.get(lin);
  const [k, l] = lin.split(".");
  const K = data.KITS[k], L = K?.lineages[l];
  if (!L) throw new Error(`no kit for ${lin}`);
  const info = data.lineageInfo(lin);
  let weak = { ...K.weak, ...(L.weak || {}) };
  let tags = [...K.tags, ...(L.tags || [])];
  let relief = [...K.relief];
  let powers = [...K.powers];
  let moon = K.moon || null;
  if (k === "crossing") {
    // union of both parents' weaknesses at 65% severity, their tags, reliefs, and a taste of their powers
    weak = {};
    for (const pk of data.KINDS.crossing.lineages[l].from) {
      const PK = data.KITS[pk];
      for (const [t, v] of Object.entries(PK.weak)) weak[t] = Math.max(weak[t] || 1, Math.round((1 + (v - 1) * 0.65) * 100) / 100);
      tags.push(...PK.tags);
      relief.push(...PK.relief);
      powers.push(...PK.powers.slice(0, 2).map((p) => ({ ...p, lvl: p.lvl + 1 })));
      moon ||= PK.moon || null;
    }
    tags = [...new Set(tags)];
  }
  for (const t in weak) if (weak[t] === 1) delete weak[t];
  powers.push(...L.powers);
  const stats = { ...K.stats };
  for (const s in L.mods || {}) stats[s] = Math.max(1, stats[s] + L.mods[s]);
  const kit = {
    kind: k, lineage: l, lin, info, stats, hp: K.hp + (L.hp || 0), weak, resist: { ...(K.resist || {}), ...(L.resist || {}) },
    tags, meters: K.meters, relief, erupt: K.erupt, undying: K.undying || null, moon, main: K.main,
    killCost: K.killCost, powers, skills: L.skills || {},
    names: { pressure: data.KINDS[k].pressure, moral: data.KINDS[k].moral, power: data.KINDS[k].power },
  };
  kitMemo.set(lin, kit);
  return kit;
}
export const kit = (ctx) => kitOf(ctx.data, P(ctx).lin);

// ---------------- fate ----------------
export function eligibleTraits(data, lin) {
  const [k] = lin.split(".");
  return Object.entries(data.TRAITS).filter(([, t]) => (!t.kinds || t.kinds.includes(k)) && (!t.lineages || t.lineages.includes(lin)));
}
export function rollFate(ctx, lin) {
  const pool = eligibleTraits(ctx.data, lin);
  return ctx.rng.wpick(pool.map(([id, t]) => [id, ctx.data.RARITY[t.r].w]));
}

// ---------------- creation ----------------
/**
 * opts: { name, sex, age, lin, bg, fate?, city, home? ("district/place") }
 */
export function createCharacter(ctx, opts) {
  const { S, data, rng } = ctx;
  const kt = kitOf(data, opts.lin);
  const bg = data.BACKGROUNDS[opts.bg];
  if (!bg) throw new Error(`unknown background ${opts.bg}`);
  const fate = opts.fate || rollFate(ctx, opts.lin);
  const city = opts.city || "marrow";
  const home = opts.home || pickHome(ctx, city);
  const M = kt.meters;
  const p = {
    id: "you", name: opts.name || "Nameless", sex: opts.sex || "f", age: opts.age ?? rng.int(19, 30), born: today(ctx),
    lin: opts.lin, kind: kt.kind, lineage: kt.lineage, bg: opts.bg, fate, traits: [],
    base: { ...kt.stats }, points: 0, skills: { ...kt.skills }, lvl: 1, xp: 0, hp: 1,
    m: { pressure: M.pressure.start, moral: M.moral.start, power: M.power.start },
    money: 150, inv: {}, eq: { weapon: "fists", armor: null, charm: null },
    city, home, loc: home, fac: null, rank: 0,
    mast: {}, lore: {}, party: [], dead: null, lost: 0,
    stats: { kills: 0, feeds: 0, fights: 0, wins: 0, eruptions: 0, deeds: 0 },
    seen: {}, journal: [], flags: {}, look: opts.look || null,
    // M4 systems
    rk: { kind: 0, hunter: 0 }, facJoined: null, facWork: 0, heat: 0,
    edu: bg.edu ?? 1, eduProg: 0, job: null, cases: {}, board: [], havens: {}, car: null,
    beyond: null, threatLore: {}, arcs: {}, spouse: null, children: [], gen: opts.gen || 1,
    // origins: paths walked, points to spend, ability cooldowns, ongoing bonds
    paths: {}, pathPoints: 0, abil: {}, bonds: {},
  };
  for (const k in bg.skills || {}) p.skills[k] = (p.skills[k] || 0) + bg.skills[k];
  for (const f of bg.flags || []) p.flags[f] = true;
  S.player = p;
  invalidateMods(ctx);
  // starting kit from background and fate
  for (const src of [bg.start, data.TRAITS[fate]?.start]) {
    if (!src) continue;
    if (src.money) p.money += src.money;
    for (const [id, n] of Object.entries(src.items || {})) give(ctx, id, n);
    if (src.weapon) { give(ctx, src.weapon); equip(ctx, src.weapon); }
  }
  for (const [id] of Object.entries(p.inv)) if (data.ITEMS[id]?.slot === "charm" && !p.eq.charm) equip(ctx, id);
  for (const src of [bg.ledger, data.TRAITS[fate]?.ledger]) for (const [f, v] of Object.entries(src || {})) deed(ctx, f, v, "Where you come from", { spread: false });
  p.hp = maxHP(ctx);
  p.m.power = Math.min(p.m.power, maxPower(ctx));
  seedContacts(ctx);
  journal(ctx, `${p.name} begins in ${data.CITIES[city].n}.`, "start");
  ctx.bus.emit("playerCreated", p);
  return p;
}

function pickHome(ctx, city) {
  const { rng } = ctx;
  const opts = [];
  for (const id of ctx.S.world.cities[city].districts) {
    const d = D(ctx, id);
    for (const pl of d.places) if (pl.use === "home") opts.push([`${id}/${pl.id}`, Math.max(1, 60 - d.danger)]);
  }
  return rng.wpick(opts) || `${ctx.S.world.cities[city].districts[0]}/${D(ctx, ctx.S.world.cities[city].districts[0]).places[0].id}`;
}

/** two people who already know you: someone from a faction you're tied to, and someone close */
function seedContacts(ctx) {
  const { rng } = ctx;
  const p = P(ctx);
  const locals = npcs(ctx, (n) => alive(n) && n.city === p.city && !n.leader);
  const tied = Object.entries(allStanding(ctx)).filter(([, v]) => v > 0).map(([f]) => f);
  const a = rng.pick(locals.filter((n) => tied.includes(n.fac))) || rng.pick(locals);
  const b = rng.pick(locals.filter((n) => n !== a));
  if (a) { relate(ctx, "you", a.id, "friend", 55); remember(ctx, a, 40, "An old friend"); }
  if (b) { const t = rng.chance(0.4) ? "kin" : "friend"; relate(ctx, "you", b.id, t, 60); remember(ctx, b, 45, t === "kin" ? "Family" : "A friend"); }
}

// ---------------- derived ----------------
function sources(ctx) {
  const { data } = ctx;
  const p = P(ctx);
  const out = [data.TRAITS[p.fate], ...p.traits.map((t) => data.TRAITS[t])];
  // ranks: kind, faction, bounty ladder
  out.push(data.KIND_RANKS[p.kind]?.[p.rk.kind]?.[3], data.HUNTER_RANKS[p.rk.hunter]?.[3]);
  if (p.fac) out.push(data.FACTION_RANK_BONUS[p.rank]);
  for (const slot of ["weapon", "armor", "charm"]) {
    const it = data.ITEMS[p.eq[slot]];
    if (it) out.push({ mods: it.mods, def: it.def, resist: it.resist, flags: it.flags });
  }
  out.push(...boughtNodes(ctx));
  return out;
}
export const pmods = (ctx) => modsCache(ctx, sources);
export const hasFlag = (ctx, f) => !!(pmods(ctx).flags[f] || P(ctx).flags[f]);

export function moonState(ctx) {
  const ph = moonPhase(ctx.S.time.day, ctx.S.time.moonOff || 0).idx;
  return ph === 4 ? "full" : ph === 3 || ph === 5 ? "near" : null;
}

export function stat(ctx, k) {
  const p = P(ctx), kt = kit(ctx);
  let v = p.base[k] + (pmods(ctx).stats[k] || 0);
  if (kt.moon && k === "str") { const ms = moonState(ctx); if (ms) v += kt.moon[ms].str || 0; }
  if ((k === "str" || k === "spd") && p.m.power < 10 && kt.kind !== "mortal" && kt.kind !== "practitioner") v -= 2;
  if (k === "cha" && p.m.moral < 20) v -= 1;
  if (p.flags.wounded && (k === "str" || k === "spd")) v -= 1;
  return Math.max(1, v);
}
export const skill = (ctx, k) => (P(ctx).skills[k] || 0) + (pmods(ctx).skills[k] || 0);
export const maxHP = (ctx) => Math.round(kit(ctx).hp + stat(ctx, "end") * 4 + (P(ctx).lvl - 1) * 7 + pmods(ctx).hp);
export const maxPower = (ctx) => kit(ctx).meters.power.max + pmods(ctx).meter.powerMax;

/** d20 + stat + 2*skill + bonus vs dc */
export function check(ctx, { stat: s, skill: sk, dc = 12, bonus = 0 }) {
  const f = P(ctx).flags;
  if (f.checkBonus) { bonus += f.checkBonus; delete f.checkBonus; } // a path or ability tilted the odds
  const b = (s ? stat(ctx, s) : 0) + (sk ? skill(ctx, sk) * 2 : 0) + bonus;
  return ctx.rng.check(b, dc);
}
/** chance (0-1) a check succeeds, for showing odds */
export function odds(ctx, { stat: s, skill: sk, dc = 12, bonus = 0 }) {
  const b = (s ? stat(ctx, s) : 0) + (sk ? skill(ctx, sk) * 2 : 0) + bonus;
  return clamp((21 - (dc - b)) / 20, 0.05, 0.95);
}

/** every power the player can use now */
export function powersOf(ctx) {
  const p = P(ctx);
  const fromTraits = [p.fate, ...p.traits].flatMap((t) => ctx.data.TRAITS[t]?.powers || []);
  const nodes = boughtNodes(ctx);
  const list = [...kit(ctx).powers.filter((x) => x.lvl <= p.lvl), ...nodes.filter((n) => n.grant).map((n) => n.grant), ...fromTraits];
  const ups = nodes.filter((n) => n.upgrade);
  if (!ups.length) return list;
  // a Crossing walking a parent's path learns the parent powers that path strengthens
  for (const n of ups) {
    if (list.some((x) => x.id === n.upgrade.power)) continue;
    const src = Object.values(ctx.data.KITS).flatMap((K) => [...K.powers, ...Object.values(K.lineages).flatMap((L) => L.powers || [])]).find((x) => x.id === n.upgrade.power);
    if (src) list.push(src);
  }
  // path upgrades: stronger, cheaper, or with an extra effect
  return list.map((x) => {
    const mine = ups.filter((n) => n.upgrade.power === x.id);
    if (!mine.length) return x;
    const y = { ...x, fx: { ...(x.fx || {}) }, up: mine.length };
    for (const { upgrade: u } of mine) {
      if (u.pow) y.pow = Math.round(((y.pow || 0) + u.pow) * 100) / 100;
      if (u.cost) y.cost = Math.max(0, y.cost + u.cost);
      if (u.fx) Object.assign(y.fx, u.fx);
      if (u.loud !== undefined) y.loud = u.loud;
    }
    return y;
  });
}

/** damage multiplier the player takes from a damage type */
export function weakMult(ctx, type) {
  const kt = kit(ctx), dm = ctx.data.DMG[type];
  if (type === "sun" && hasFlag(ctx, "daywalk")) return 1;
  let m = kt.weak[type] ?? (dm?.as ? kt.weak[dm.as] : undefined) ?? 1;
  m *= kt.resist[type] ?? 1;
  const r = pmods(ctx).resist[type] || 0;
  m *= 1 - Math.min(80, r) / 100;
  return m;
}
export const playerTags = (ctx) => kit(ctx).tags;

// ---------------- meters ----------------
export function meter(ctx, k, v) {
  const p = P(ctx);
  const max = k === "power" ? maxPower(ctx) : 100;
  if (k === "moral" && v < 0 && (p.flags.switchOff || 0) >= today(ctx)) v = 0; // the switch is off: nothing reaches the conscience
  const before = p.m[k];
  p.m[k] = clamp(Math.round((p.m[k] + v) * 10) / 10, 0, max);
  if (p.m[k] !== before) ctx.bus.emit("meter", { k, v: p.m[k], d: p.m[k] - before });
  return p.m[k] - before;
}
export function heal(ctx, n) { const p = P(ctx); const b = p.hp; p.hp = Math.min(maxHP(ctx), p.hp + Math.round(n * (1 + pmods(ctx).heal / 100))); return p.hp - b; }
export function hurt(ctx, n) { const p = P(ctx); p.hp = Math.max(0, p.hp - Math.round(n)); return p.hp; }
export function money(ctx, n) { const p = P(ctx); const v = n > 0 ? Math.round(n * (1 + pmods(ctx).cash / 100)) : n; p.money = Math.max(0, p.money + v); return v; }

// ---------------- progression ----------------
export function gainXP(ctx, n) {
  const p = P(ctx);
  const v = Math.round(n * (1 + pmods(ctx).xp / 100));
  p.xp += v;
  const before = powersOf(ctx).map((x) => x.id);
  while (p.xp >= ctx.data.LEVEL_XP(p.lvl)) {
    p.xp -= ctx.data.LEVEL_XP(p.lvl);
    p.lvl++; p.pathPoints++;
    if (p.lvl % 2 === 0) p.points++; // attributes every other level; paths every level
    p.hp = maxHP(ctx);
    journal(ctx, `You reach level ${p.lvl}. A path point to spend${p.lvl % 2 === 0 ? ", and an attribute point" : ""}.`, "good");
    ctx.bus.emit("level", p.lvl);
  }
  for (const x of powersOf(ctx)) if (!before.includes(x.id)) journal(ctx, `New power: ${x.n}.`, "good");
  return v;
}
export function spendPoint(ctx, k) {
  const p = P(ctx);
  if (p.points <= 0 || !(k in p.base)) return false;
  p.points--; p.base[k]++;
  invalidateMods(ctx);
  return true;
}
export function addTrait(ctx, id) {
  const p = P(ctx);
  if (!ctx.data.TRAITS[id] || p.fate === id || p.traits.includes(id)) return false;
  p.traits.push(id);
  invalidateMods(ctx);
  ctx.bus.emit("trait", id);
  journal(ctx, `You gain a trait: ${ctx.data.TRAITS[id].n}.`, "good");
  return true;
}

// ---------------- inventory ----------------
export function give(ctx, id, n = 1) {
  if (!ctx.data.ITEMS[id]) throw new Error(`unknown item ${id}`);
  const p = P(ctx); p.inv[id] = (p.inv[id] || 0) + n;
}
export function take(ctx, id, n = 1) {
  const p = P(ctx);
  if ((p.inv[id] || 0) < n) return false;
  p.inv[id] -= n;
  if (p.inv[id] <= 0) { delete p.inv[id]; for (const s in p.eq) if (p.eq[s] === id) { p.eq[s] = s === "weapon" ? "fists" : null; invalidateMods(ctx); } }
  return true;
}
export const has = (ctx, id) => (P(ctx).inv[id] || 0) > 0;
export function equip(ctx, id) {
  const it = ctx.data.ITEMS[id];
  if (!it?.slot || (id !== "fists" && !has(ctx, id))) return false;
  P(ctx).eq[it.slot] = id;
  ctx.bus.emit("equip", id);
  return true;
}
export const weapon = (ctx) => ctx.data.ITEMS[P(ctx).eq.weapon] || ctx.data.ITEMS.fists;

// ---------------- the ledger: standing with factions ----------------
function ledger(ctx, f) {
  const L = F(ctx, f).ledger;
  L.v ??= 0; L.deeds ??= [];
  return L;
}
export const standing = (ctx, f) => (F(ctx, f) ? Math.round(ledger(ctx, f).v) : 0);
export function allStanding(ctx) {
  const out = {};
  for (const f of ctx.data.FACTION_IDS) out[f] = standing(ctx, f);
  return out;
}
/** record a deed with a faction; friends and enemies of that faction react (unless spread:false) */
export function deed(ctx, f, v, text, opts = {}) {
  if (!F(ctx, f) || !v) return;
  const me = P(ctx);
  if (me && f === me.fac && v > 0) me.facWork = (me.facWork || 0) + 1;
  const L = ledger(ctx, f);
  L.v = clamp(L.v + v, -100, 100);
  L.deeds.push({ day: today(ctx), v, text });
  if (L.deeds.length > 12) L.deeds.shift();
  if (opts.spread === false) return;
  for (const g of ctx.data.FACTION_IDS) {
    if (g === f) continue;
    const s = friendly(ctx, f, g) ? 0.3 : hostile(ctx, f, g) ? -0.25 : 0;
    if (s) ledger(ctx, g).v = clamp(ledger(ctx, g).v + v * s, -100, 100);
  }
}
export const standingWord = (v) => (v >= 60 ? "Trusted" : v >= 25 ? "Friendly" : v > -25 ? "Neutral" : v > -60 ? "Hostile" : "Hunted");

/** join a faction (the one way in: actions, storylets and arcs all call this) */
export function joinFaction(ctx, f) {
  const p = P(ctx);
  p.fac = f; p.rank = 0; p.facJoined = today(ctx); p.facWork = 0;
  invalidateMods(ctx);
  journal(ctx, `You are one of ${facName(ctx, f)} now.`, "good");
  ctx.bus.emit("joined", f);
}
export function leaveFaction(ctx, why = "You walk away") {
  const p = P(ctx); if (!p.fac) return;
  const f = p.fac;
  deed(ctx, f, -20 - p.rank * 10, why);
  p.fac = null; p.rank = 0; p.facJoined = null; p.facWork = 0;
  invalidateMods(ctx);
  journal(ctx, `You are no longer one of ${facName(ctx, f)}.`, "warn");
}
/** count something the player has done (ranks and storylets read these) */
export function tally(ctx, k, n = 1) { const p = P(ctx); p.stats[k] = (p.stats[k] || 0) + n; return p.stats[k]; }

// ---------------- NPC memory ----------------
export function remember(ctx, n, v, note) {
  if (!n) return;
  const m = (n.mem.player ||= { v: 0, met: today(ctx), notes: [] });
  m.v = clamp(m.v + v, -100, 100);
  m.last = today(ctx);
  if (note) { m.notes.push({ day: today(ctx), t: note }); if (m.notes.length > 5) m.notes.shift(); }
  const e = relOf(ctx, "you", n.id);
  if (m.v >= 45 && (!e || e.t === "rival" || e.t === "grudge")) {
    relate(ctx, "you", n.id, "friend", m.v);
    if (P(ctx).kind === "fae") tally(ctx, "favors"); // the fae keep count of who owes them
  }
  else if (m.v <= -45 && (!e || !["kin"].includes(e.t))) relate(ctx, "you", n.id, "grudge", -m.v);
}
export const opinion = (n) => n?.mem?.player?.v ?? 0;

// ---------------- location & log ----------------
export function here(ctx) {
  const p = P(ctx);
  const [dId, pId] = p.loc.split("/");
  const d = D(ctx, dId);
  return { dId, pId, d, place: d.places.find((x) => x.id === pId) || d.places[0] };
}
export function journal(ctx, text, tone = "") {
  const p = P(ctx);
  p.journal.push({ day: today(ctx), slot: ctx.S.time.slot, text, tone });
  if (p.journal.length > 300) p.journal.splice(0, p.journal.length - 300);
  ctx.bus.emit("journal", { text, tone });
}
export const fname = facName;
