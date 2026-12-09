// Turn-based combat (ported from the old game's V2 combat and made world-aware).
// Enemies can be simulated NPCs: what happens to them here happens to them in
// the world (death, wounds, grudges, faction standing, Veil Strain).
//
// S.combat is plain JSON and survives a save mid-fight.

import { clamp } from "../core/state.js";
import { applyFx } from "../core/fx.js";
import { isNight } from "../core/clock.js";
import { N, F, D, today, alive, active, facName, record } from "../sim/util.js";
import { killNPC, woundNPC, presentAt } from "../sim/npcs.js";
import { raiseStrain } from "../sim/veil.js";
import { markAt, clearMark } from "../sim/marks.js";
import { stir } from "./becoming.js";
import {
  P, kit, stat, maxHP, pmods, powersOf, weakMult, weapon, meter, heal, hurt, money, give, take,
  deed, remember, journal, here, hasFlag, standing, moonState, skill,
} from "./character.js";

const C = (ctx) => ctx.S.combat;
const rnd = (ctx) => ctx.rng.next();

// ---------------- building foes ----------------
function scaleFoe(ctx, tplId, lvl, o = {}) {
  const b = ctx.data.ENEMIES[tplId];
  if (!b) throw new Error(`unknown enemy ${tplId}`);
  const dl = lvl - b.lvl;
  const f = {
    uid: 0, tpl: tplId, npc: o.npc || null, fac: o.fac || null, n: o.name || b.n, icon: b.icon, lvl,
    hpMax: Math.max(10, Math.round(b.hp * Math.max(0.5, 1 + 0.16 * dl) * (o.bonus || 1))),
    atk: b.atk * Math.max(0.55, 1 + 0.1 * dl) * Math.sqrt(o.bonus || 1),
    def: Math.max(0, b.def + Math.floor(dl / 2)), spd: Math.max(1, b.spd + Math.floor(dl / 3)),
    dmg: b.dmg, tags: [...b.tags], weak: { ...b.weak }, resist: { ...b.resist }, only: b.only || null, boss: !!(b.boss || o.boss),
    abil: b.abil || [], fx: {}, xp: Math.round(b.xp * Math.max(0.5, 1 + 0.1 * dl) * (o.bonus || 1)), cash: b.cash, wil: 5 + lvl,
    elite: null, intent: null, revealed: !!P(ctx).lore[tplId], gone: false, driven: false, enraged: false,
  };
  let el = o.elite ? ctx.data.ELITES.find((x) => x.id === o.elite) : null;
  if (!el && !f.boss && !f.npc && ctx.rng.chance(Math.min(0.2, 0.05 + P(ctx).lvl * 0.006))) el = ctx.rng.pick(ctx.data.ELITES);
  if (el) {
    f.elite = el.id; f.hpMax = Math.round(f.hpMax * (el.hp || 1)); f.atk *= el.atk || 1; f.def = Math.round(f.def * (el.def || 1));
    f.spd += el.spd || 0; Object.assign(f.resist, el.resist || {}); f.xp = Math.round(f.xp * 1.6); f.cash = Math.round(f.cash * 1.8);
  }
  f.hp = f.hpMax;
  return f;
}
const elite = (ctx, f) => (f.elite ? ctx.data.ELITES.find((x) => x.id === f.elite) : null);

/** a template creature, levelled toward the player */
export function foeFromTemplate(ctx, tplId, o = {}) {
  const b = ctx.data.ENEMIES[tplId];
  const pl = P(ctx).lvl;
  const lvl = o.lvl || (pl > b.lvl ? b.lvl + Math.floor((pl - b.lvl) * 0.6) : b.lvl);
  return scaleFoe(ctx, tplId, lvl, o);
}
/** a simulated NPC as an enemy: lineage picks the template, might sets the level */
export function foeFromNPC(ctx, n, o = {}) {
  const { data } = ctx;
  const tpl = (n.kind === "mortal" && data.FACTION_FOE[n.fac]) || data.LINEAGE_FOE[n.lineage] || "thug";
  const lvl = Math.max(1, Math.round(n.might * 2.4 + n.rank * 1.2 + (n.leader ? 2 : 0)));
  return scaleFoe(ctx, tpl, lvl, { ...o, npc: n.id, fac: n.fac, name: n.name, bonus: n.leader ? 1.25 : 1 });
}

// ---------------- start ----------------
/**
 * spec: { foes: [{tpl, lvl?, elite?} | {npc: id}], why, lethal (default true), deadly (player can die),
 *         noFlee, onWin: [fx], onLose: [fx], onFlee: [fx], scope: {}, storylet, op,
 *         edge (+% damage, e.g. from knowing what you're fighting), tag (who started it: {case}|{bounty}|{crime}|{threat}) }
 */
export function startCombat(ctx, spec) {
  const p = P(ctx);
  const foes = [];
  for (const s of spec.foes) {
    if (s.npc) { const n = N(ctx, s.npc); if (active(n)) foes.push(foeFromNPC(ctx, n, s)); continue; }
    const b = ctx.data.ENEMIES[s.tpl];
    const count = s.count || (b.pack && !spec.single ? ctx.rng.int(b.pack[0], b.pack[1]) : 1);
    for (let i = 0; i < count; i++) foes.push(foeFromTemplate(ctx, s.tpl, { ...s, bonus: (s.bonus || 1) * (i ? 0.8 : 1) }));
  }
  if (!foes.length) return null;
  foes.forEach((f, i) => { f.uid = i; });
  const allies = p.party.map((id) => N(ctx, id)).filter((n) => active(n)).map((n) => ({ id: n.id, n: n.name, kind: n.kind, might: n.might, hp: Math.round(30 + n.might * 20), hpMax: Math.round(30 + n.might * 20) }));
  const deadly = spec.deadly ?? foes.some((f) => !f.npc || f.boss || (f.fac && standing(ctx, f.fac) <= -60));
  // an edge you prepared (an ability, or a trap laid at this place) is spent on this fight
  let edge = spec.edge || 0;
  if (p.edge && p.edge.until >= today(ctx)) { edge += p.edge.v; p.edge = null; }
  const trap = markAt(ctx, "trap", p.loc);
  if (trap) { edge += 25; clearMark(ctx, "trap", p.loc); }
  ctx.S.combat = {
    foes, allies, tgt: 0, turn: 1, log: [], pfx: {}, ward: null, summon: null, hitsBuff: 0, kills: 0, driven: 0, loud: 0,
    joined: 0, over: false, result: null, summary: "", lastIn: null,
    spec: { why: spec.why || "", lethal: spec.lethal ?? true, deadly, noFlee: !!spec.noFlee, onWin: spec.onWin || [], onLose: spec.onLose || [], onFlee: spec.onFlee || [], scope: spec.scope || {}, storylet: spec.storylet || null, op: spec.op || null, edge, tag: spec.tag || null },
    d: here(ctx).dId, place: here(ctx).pId,
  };
  p.stats.fights++;
  // a mortal facing something that isn't human: the Dread climbs (the other kinds' pressures have their own sources)
  if (kit(ctx).kind === "mortal") { const inhuman = foes.filter((f) => !(f.tags || []).includes("human")).length; if (inhuman) meter(ctx, "pressure", 8 + 4 * Math.min(inhuman, 3)); }
  const names = foes.map((f) => f.n);
  clog(ctx, `<b>${names.length > 1 ? `${names.length} enemies: ${[...new Set(names)].join(", ")}` : names[0]}</b>${foes[0].lvl > p.lvl + 2 ? ". They look <b>far stronger</b> than you." : "."}`, "start");
  for (const f of foes) { if (f.elite) clog(ctx, `${f.n} is <b>${elite(ctx, f).n}</b>: ${elite(ctx, f).d.toLowerCase()}.`, "warn"); chooseIntent(ctx, f); }
  ctx.bus.emit("combatStart", ctx.S.combat);
  return ctx.S.combat;
}

function clog(ctx, t, c = "") { const cb = C(ctx); cb.log.push({ t, c }); if (cb.log.length > 60) cb.log.shift(); }
export const living = (ctx) => C(ctx).foes.filter((f) => f.hp > 0 && !f.gone);
function target(ctx) {
  const c = C(ctx); let f = c.foes[c.tgt];
  if (!f || f.hp <= 0 || f.gone) { f = living(ctx)[0]; if (f) c.tgt = c.foes.indexOf(f); }
  return f;
}
export function setTarget(ctx, i) { const f = C(ctx)?.foes[i]; if (f && f.hp > 0 && !f.gone) C(ctx).tgt = i; }

// ---------------- intents ----------------
function chooseIntent(ctx, f) {
  if (f.fx.stun) { f.intent = { n: "Stunned", kind: "none" }; return; }
  let ab = null;
  if (f.abil.length && ctx.rng.chance(f.enraged ? 0.55 : 0.38)) ab = ctx.rng.pick(f.abil);
  if (ab && ab.stun && !ab.pow) f.intent = { n: ab.n, kind: "ctrl", ab };
  else if (ab) f.intent = { n: ab.n, kind: (ab.pow || 1) >= 1.8 ? "big" : "atk", ab };
  else f.intent = { n: "Attack", kind: "atk", ab: { n: "Attack", pow: 1 } };
  f.intent.est = f.intent.kind === "ctrl" ? 0 : estimateHit(ctx, f, f.intent.ab);
}
const SMART = ["silver", "wood", "iron", "salt", "fire", "holy", "nightrue", "wolfsbane", "phys"];
function smartType(ctx) { return SMART.reduce((best, t) => (weakMult(ctx, t) > weakMult(ctx, best) ? t : best), "phys"); }
function armorMult(ctx) { return 1 - Math.min(60, pmods(ctx).def) / 100; }
function estimateHit(ctx, f, ab) {
  let type = ab.dmg || f.dmg; if (type === "smart") type = smartType(ctx);
  return Math.max(1, Math.round(f.atk * (ab.pow || 1) * weakMult(ctx, type) * armorMult(ctx) * (f.fx.weaken ? 0.7 : 1) - stat(ctx, "end") * 0.5));
}

// ---------------- outgoing damage ----------------
function emult(type, f) {
  if (type === "thirteen") return 5;
  let m = f.weak[type] ?? 1;
  if (m === 1) m = f.resist[type] ?? 1;
  return m;
}
const buff = (c, k) => (c.pfx[k] ? c.pfx[k].m : 1);
function outDamage(ctx, a, f) {
  const c = C(ctx), W = weapon(ctx), pm = pmods(ctx);
  const mast = Math.min(3, Math.floor((P(ctx).mast[a.id] || 0) / 8));
  let base, type;
  if (a.weapon || a.basic) {
    type = W.dmg;
    if (W.stat === "wil") base = stat(ctx, "wil") * 2.2 + W.pow;
    else if (W.stat === "spd") base = stat(ctx, "spd") * 1.8 + W.pow + skill(ctx, "firearms");
    else base = stat(ctx, "str") * 2 + W.pow + skill(ctx, "melee");
  } else if (a.stat === "wil") { base = stat(ctx, "wil") * 2.2 + (W.focus || 0) + 2; type = a.dmg || "magic"; }
  else { base = stat(ctx, a.stat || kit(ctx).main) * 2 + 4; type = a.dmg || "phys"; }
  const fx = a.fx || {};
  let m = (a.pow || 1) * (0.85 + rnd(ctx) * 0.3) * buff(c, "atk") * emult(type, f) * (1 + mast * 0.12);
  m *= 1 + (pm.dmg + (pm.dmgT[type] || 0) + (c.spec.edge || 0)) / 100;
  for (const t of f.tags) { if (pm.vs[t]) m *= 1 + pm.vs[t] / 100; if (fx.vs?.[t]) m *= fx.vs[t]; }
  if (fx.moonBoost && moonState(ctx) === "full") m *= 1.8;
  if (c.hitsBuff > 0) { m *= 1.35; c.hitsBuff--; }
  if (f.fx.mark) m *= 1.25;
  const crit = ctx.rng.chance(0.08 + pm.crit / 100);
  if (crit) m *= 1.6;
  const def = fx.pierce ? 0 : f.def * 0.7;
  let d = Math.max(1, Math.round(base * m - def));
  if (fx.exec && f.hp / f.hpMax < fx.exec) d = Math.round(d * 2.5);
  return { d, type, crit, mult: emult(type, f) };
}
function hitFoe(ctx, f, r) {
  const c = C(ctx);
  f.hp -= r.d; f.lastType = r.type;
  const st = pmods(ctx).steal; if (st) heal(ctx, Math.round((r.d * st) / 100));
  let note = "";
  if (r.mult >= 2) note = ` <span class="weak">It burns.</span>`; else if (r.mult < 0.6) note = ` <span class="dim">Barely hurts it.</span>`;
  if (r.mult > 1 && !f.revealed) { f.revealed = true; P(ctx).lore[f.tpl] = true; }
  if (f.boss && !f.enraged && f.hp > 0 && f.hp < f.hpMax / 2) { f.enraged = true; f.atk *= 1.3; clog(ctx, `<b>${f.n} is enraged.</b>`, "warn"); }
  return `<b>${r.d}</b>${r.crit ? " (critical)" : ""} ${ctx.data.DMG[r.type]?.n.toLowerCase() || ""} damage.${note}`;
}
function onHitFx(ctx, a, r, f) {
  const fx = a.fx || {}; let s = "";
  const livingFoe = !f.tags.includes("undead") && !f.tags.includes("spirit");
  const el = elite(ctx, f);
  if (fx.stun && f.hp > 0 && !el?.noctrl && ctx.rng.chance(fx.stun * (f.boss ? 0.4 : 1))) { f.fx.stun = 1; f.intent = { n: "Stunned", kind: "none" }; s += " Staggered."; }
  if (fx.burn) f.fx.burn = { n: fx.burn, d: Math.max(3, Math.round(r.d * 0.25)) };
  if (fx.bleed) f.fx.bleed = { n: fx.bleed, d: Math.max(3, Math.round(r.d * 0.2)) };
  if (fx.weaken) f.fx.weaken = fx.weaken;
  if (fx.onlyLiving && !livingFoe) return s + " Nothing in it worth taking.";
  if (fx.steal) s += ` You take back ${heal(ctx, Math.round(r.d * fx.steal))}.`;
  if (fx.gainPower) meter(ctx, "power", fx.gainPower);
  if (fx.gainPressure) meter(ctx, "pressure", fx.gainPressure);
  if (fx.onlyLiving) P(ctx).stats.feeds++;
  return s;
}

// ---------------- player turn ----------------
export const canUse = (ctx, a) => P(ctx).m.power >= (a.cost || 0);
/** kind: "attack" | "power" | "item" | "flee" | "wait" */
export function combatAct(ctx, kind, arg) {
  const c = C(ctx); if (!c || c.over) return;
  const p = P(ctx);
  if (c.pfx.stun) { delete c.pfx.stun; clog(ctx, "You're stunned and lose the turn.", "bad"); return foesAct(ctx); }
  const f = target(ctx); if (!f) return checkEnd(ctx);
  if (kind === "attack") {
    const r = outDamage(ctx, { id: "attack", basic: true, pow: 1, fx: {} }, f);
    clog(ctx, `You strike ${f.n} with ${weapon(ctx).n.toLowerCase()}: ${hitFoe(ctx, f, r)}`);
    if (kit(ctx).kind === "werewolf") meter(ctx, "pressure", 3);
  } else if (kind === "power") {
    const a = powersOf(ctx).find((x) => x.id === arg);
    if (!a || !canUse(ctx, a)) return;
    meter(ctx, "power", -(a.cost || 0));
    if (a.pressure) meter(ctx, "pressure", a.pressure);
    if (a.moral) meter(ctx, "moral", a.moral);
    c.loud += hasFlag(ctx, "quietpower") || (p.flags.quiet || 0) >= today(ctx) ? 0 : a.loud || 0;
    p.mast[a.id] = (p.mast[a.id] || 0) + 1;
    usePower(ctx, a, f);
  } else if (kind === "item") {
    const it = ctx.data.ITEMS[arg];
    if (!it?.use || !take(ctx, arg)) return;
    useItem(ctx, arg, it, f);
  } else if (kind === "flee") {
    if (living(ctx).some((x) => x.boss) || c.spec.noFlee) { clog(ctx, "There's no running from this.", "bad"); return foesAct(ctx); }
    const sp = Math.max(...living(ctx).map((x) => x.spd));
    if (ctx.rng.chance(0.45 + (stat(ctx, "spd") - sp) * 0.05)) { clog(ctx, "You get away.", "good"); return endCombat(ctx, "fled"); }
    clog(ctx, "You try to run. They cut you off.", "bad");
  } else if (kind === "wait") { clog(ctx, "You brace yourself."); c.pfx.def = { m: 2, n: 1 }; }
  if (checkEnd(ctx)) return;
  alliesAct(ctx); if (checkEnd(ctx)) return;
  foesAct(ctx);
}

function usePower(ctx, a, f) {
  const c = C(ctx), fx = a.fx || {};
  const turns = (fx.turns || 3);
  switch (a.type) {
    case "atk": {
      for (const t of fx.aoe ? living(ctx) : [f]) {
        if (fx.multi) {
          let tot = 0, last = null;
          for (let i = 0; i < fx.multi && t.hp > 0; i++) { last = outDamage(ctx, a, t); t.hp -= last.d; tot += last.d; t.lastType = last.type; }
          clog(ctx, `<b>${a.n}</b> on ${t.n}: ${fx.multi} hits for <b>${tot}</b>.${onHitFx(ctx, a, { d: tot }, t)}`);
        } else {
          const r = outDamage(ctx, a, t);
          clog(ctx, `<b>${a.n}</b>${fx.aoe ? ` hits ${t.n}` : ""}: ${hitFoe(ctx, t, r)}${onHitFx(ctx, a, r, t)}`);
        }
      }
      break;
    }
    case "heal": clog(ctx, `<b>${a.n}</b>: you heal ${heal(ctx, maxHP(ctx) * a.pow)}.`, "good"); break;
    case "buff":
      if (fx.atk) c.pfx.atk = { m: fx.atk, n: turns };
      if (fx.def) c.pfx.def = { m: fx.def, n: turns };
      if (fx.dodge) c.pfx.dodge = { m: fx.dodge, n: turns };
      if (fx.reflect) c.pfx.reflect = { m: fx.reflect, n: turns };
      if (fx.gainPressure) meter(ctx, "pressure", fx.gainPressure);
      clog(ctx, `<b>${a.n}</b>.`, "good");
      break;
    case "shield":
      c.pfx.shield = { hp: Math.round(maxHP(ctx) * a.pow), n: 3 };
      if (fx.ward) c.ward = { tags: fx.ward, n: 2 };
      clog(ctx, `<b>${a.n}</b>: a barrier holds.`, "good");
      break;
    case "ctrl": {
      let hit = 0;
      for (const t of fx.aoe ? living(ctx) : [f]) {
        if (fx.only && !fx.only.some((x) => t.tags.includes(x))) { clog(ctx, `<b>${a.n}</b> doesn't work on ${t.n}.`, "bad"); continue; }
        if (fx.not && fx.not.some((x) => t.tags.includes(x))) { clog(ctx, `<b>${a.n}</b> slides off ${t.n}.`, "bad"); continue; }
        if (elite(ctx, t)?.noctrl) { clog(ctx, `${t.n} is immune to control.`, "bad"); continue; }
        if (fx.turn) {
          if (!t.boss && ctx.rng.chance(0.55)) { c.summon = { n: `${t.n} (turned)`, pow: 0.8, turns: 3 }; t.fx.stun = 2; t.intent = { n: "Stunned", kind: "none" }; clog(ctx, `<b>${a.n}</b>: ${t.n} turns on its own side.`, "good"); }
          else clog(ctx, `<b>${a.n}</b>: it shakes free.`, "bad");
          continue;
        }
        const pr = clamp(0.5 + (stat(ctx, a.stat || "wil") - t.wil) * 0.05, 0.15, 0.92) * (t.boss ? 0.5 : 1);
        if (ctx.rng.chance(pr)) { t.fx.stun = fx.stun; t.intent = { n: "Stunned", kind: "none" }; hit++; }
      }
      if (!fx.turn) clog(ctx, hit ? `<b>${a.n}</b>: ${hit > 1 ? `${hit} enemies` : "it"} can't act for ${fx.stun} turn${fx.stun > 1 ? "s" : ""}.` : `<b>${a.n}</b>: it resists.`, hit ? "good" : "bad");
      break;
    }
    case "reveal":
      for (const t of living(ctx)) { t.revealed = true; P(ctx).lore[t.tpl] = true; }
      c.hitsBuff = 3; f.fx.mark = 3;
      clog(ctx, `<b>${a.n}</b>: ${weakText(ctx, f)}`, "good");
      break;
    case "escape":
      if (living(ctx).some((x) => x.boss)) { clog(ctx, "It's too strong to escape.", "bad"); break; }
      clog(ctx, `<b>${a.n}</b>: you're gone.`, "good");
      return endCombat(ctx, "fled");
    case "summon":
      c.summon = { n: a.n, pow: a.pow, turns: fx.turns || 3 };
      clog(ctx, `<b>${a.n}</b>: help arrives.`, "good");
      break;
  }
}
export function weakText(ctx, f) {
  const w = Object.keys(f.weak).filter((k) => f.weak[k] > 1).map((k) => ctx.data.DMG[k]?.n || k);
  return w.length ? `Weak to ${w.join(", ")}${f.only ? `. Only stays down to ${f.only.map((k) => ctx.data.DMG[k].n).join(" or ")}` : ""}.` : "No known weaknesses.";
}

function useItem(ctx, id, it, f) {
  const c = C(ctx), u = it.use;
  if (u.only && !u.only.includes(kit(ctx).kind)) { clog(ctx, `${it.n} does nothing for you.`, "dim"); return; }
  if (u.heal) clog(ctx, `${it.n}: +${heal(ctx, u.heal)} health.`, "good");
  if (u.power) meter(ctx, "power", u.power);
  if (u.pressure) meter(ctx, "pressure", u.pressure);
  if (u.dmg) {
    const m = emult(u.dmg.type, f);
    const r = { d: Math.round(u.dmg.pow * (1 + P(ctx).lvl * 0.12) * m), type: u.dmg.type, crit: false, mult: m };
    clog(ctx, `${it.n} on ${f.n}: ${hitFoe(ctx, f, r)}`);
    if (u.burn) f.fx.burn = { n: u.burn, d: 5 + P(ctx).lvl };
  }
  if (u.stun && f.hp > 0 && (!u.stunTag || u.stunTag.some((t) => f.tags.includes(t))) && ctx.rng.chance(u.stunTag ? 1 : 0.5)) { f.fx.stun = u.stun; f.intent = { n: "Stunned", kind: "none" }; clog(ctx, "It can't move.", "good"); }
  if (u.ward) { c.ward = { tags: ["spirit", "infernal", "fae", "undead"], n: u.ward }; clog(ctx, "You lay down a line.", "good"); }
}

// ---------------- allies and foes act ----------------
function alliesAct(ctx) {
  const c = C(ctx);
  for (const a of c.allies) {
    const f = target(ctx); if (!f || a.hp <= 0) continue;
    const mv = ctx.data.COMPANION_MOVES[a.kind] || ctx.data.COMPANION_MOVES.mortal;
    if (mv.heal && P(ctx).hp < maxHP(ctx) * 0.6 && ctx.rng.chance(0.5)) { clog(ctx, `${a.n.split(" ")[0]} patches you up: +${heal(ctx, maxHP(ctx) * mv.heal)}.`, "ally"); continue; }
    const d = Math.max(1, Math.round((5 + a.might * 6) * (mv.pow || 1) * (0.8 + rnd(ctx) * 0.4) * emult(mv.dmg, f) - f.def * 0.5));
    f.hp -= d; f.lastType = mv.dmg;
    let s = `${a.n.split(" ")[0]} ${mv.n}: ${d}.`;
    if (mv.bleed) f.fx.bleed = { n: mv.bleed, d: Math.max(2, Math.round(d * 0.2)) };
    if (mv.stun && ctx.rng.chance(mv.stun)) { f.fx.stun = 1; f.intent = { n: "Stunned", kind: "none" }; s += " It reels."; }
    clog(ctx, s, "ally");
  }
  const f = target(ctx);
  if (c.summon && f) {
    const d = Math.round((stat(ctx, "wil") * 2 + 6) * c.summon.pow * (0.8 + rnd(ctx) * 0.4));
    f.hp -= d; clog(ctx, `${c.summon.n}: ${d} damage to ${f.n}.`, "ally");
    if (--c.summon.turns <= 0) c.summon = null;
  }
}

function foesAct(ctx) {
  const c = C(ctx); if (!c || c.over) return;
  for (const f of living(ctx)) {
    for (const k of ["burn", "bleed"]) if (f.fx[k]) { f.hp -= f.fx[k].d; clog(ctx, `${f.n} ${k === "burn" ? "burns" : "bleeds"}: ${f.fx[k].d}.`, "dim"); if (--f.fx[k].n <= 0) delete f.fx[k]; }
    const el = elite(ctx, f); if (el?.regen && f.hp > 0) f.hp = Math.min(f.hpMax, f.hp + Math.round(f.hpMax * el.regen));
  }
  if (checkEnd(ctx)) return;
  for (const f of living(ctx)) { foeAct(ctx, f); if (P(ctx).hp <= 0 || c.over) break; }
  endRound(ctx);
}
function foeAct(ctx, f) {
  const c = C(ctx), p = P(ctx);
  const it = f.intent || { kind: "atk", ab: { n: "Attack", pow: 1 } };
  if (f.fx.stun) { f.fx.stun--; if (f.fx.stun <= 0) delete f.fx.stun; clog(ctx, `${f.n} can't act.`, "dim"); return; }
  if (c.ward && c.ward.tags.some((t) => f.tags.includes(t))) { clog(ctx, `${f.n} can't cross your line.`, "good"); return; }
  const ab = it.ab || { n: "Attack", pow: 1 };
  if (it.kind === "ctrl") {
    const pr = clamp(0.55 - (stat(ctx, "wil") - f.wil) * 0.04 - (hasFlag(ctx, "compelproof") ? 0.4 : 0), 0.05, 0.8);
    if (ctx.rng.chance(pr)) { c.pfx.stun = 1; clog(ctx, `${f.n} uses <b>${ab.n}</b>. You're stunned.`, "bad"); } else clog(ctx, `${f.n} tries <b>${ab.n}</b>. You shake it off.`, "dim");
    return;
  }
  const allies = c.allies.filter((a) => a.hp > 0);
  if (allies.length && ctx.rng.chance(0.22)) {
    const a = ctx.rng.pick(allies); const d = Math.round(f.atk * (ab.pow || 1) * (0.85 + rnd(ctx) * 0.3));
    a.hp = Math.max(0, a.hp - d); clog(ctx, `${f.n} hits ${a.n.split(" ")[0]} for ${d}.${a.hp <= 0 ? " They go down." : ""}`, "bad"); return;
  }
  const dodge = clamp((stat(ctx, "spd") - f.spd) * 0.025 + 0.05 + (c.pfx.dodge ? c.pfx.dodge.m : 0) + pmods(ctx).dodge / 100, 0.03, 0.55);
  if (ctx.rng.chance(dodge)) { clog(ctx, `${f.n} uses <b>${ab.n}</b>. You dodge.`, "dim"); return; }
  let type = ab.dmg || f.dmg; if (type === "smart") type = smartType(ctx);
  const wm = weakMult(ctx, type);
  let d = Math.round(f.atk * (ab.pow || 1) * (0.85 + rnd(ctx) * 0.3) * wm * armorMult(ctx) * (f.fx.weaken ? 0.7 : 1) - stat(ctx, "end") * 0.5);
  d = Math.max(1, Math.round(d / buff(c, "def")));
  if (c.pfx.shield) { const a2 = Math.min(c.pfx.shield.hp, d); c.pfx.shield.hp -= a2; d -= a2; if (c.pfx.shield.hp <= 0) delete c.pfx.shield; }
  if (c.pfx.reflect && d > 0) { const rf = Math.round(d * c.pfx.reflect.m); f.hp -= rf; clog(ctx, `It comes back on ${f.n}: ${rf}.`, "good"); }
  hurt(ctx, d); c.lastIn = type;
  clog(ctx, `${f.n} uses <b>${ab.n}</b>: <b>${d}</b> damage${wm >= 1.5 ? ` <span class="weak">(${ctx.data.DMG[type].n.toLowerCase()}: your weakness)</span>` : ""}.`, "bad");
  if (ab.fx?.bleed) c.pfx.bleed = { n: ab.fx.bleed, d: Math.max(2, Math.round(d * 0.2)) };
  if (ab.fx?.drain) f.hp = Math.min(f.hpMax, f.hp + Math.round(d * ab.fx.drain));
  if (ab.fx?.weaken || elite(ctx, f)?.hex) c.pfx.weak = { m: 1, n: 2 };
  if (kit(ctx).kind === "werewolf") meter(ctx, "pressure", 4);
}

function endRound(ctx) {
  const c = C(ctx), p = P(ctx); if (!c || c.over) return;
  if (c.pfx.bleed) { hurt(ctx, c.pfx.bleed.d); clog(ctx, `You bleed: ${c.pfx.bleed.d}.`, "dim"); if (--c.pfx.bleed.n <= 0) delete c.pfx.bleed; }
  for (const k of ["atk", "def", "dodge", "reflect", "weak"]) if (c.pfx[k] && --c.pfx[k].n <= 0) delete c.pfx[k];
  if (c.pfx.shield && --c.pfx.shield.n <= 0) delete c.pfx.shield;
  if (c.ward && --c.ward.n <= 0) c.ward = null;
  for (const f of living(ctx)) { if (f.fx.weaken && --f.fx.weaken <= 0) delete f.fx.weaken; if (f.fx.mark && --f.fx.mark <= 0) delete f.fx.mark; chooseIntent(ctx, f); }
  if (kit(ctx).kind !== "mortal") c.loud += kit(ctx).info.vis * 0.4;
  reinforce(ctx);
  c.turn++;
  if (p.hp <= 0) playerDown(ctx);
}

/** members of an NPC foe's faction who are nearby may join in */
function reinforce(ctx) {
  const c = C(ctx);
  if (c.joined >= 2 || c.turn % 2) return;
  const facs = [...new Set(c.foes.filter((f) => f.npc && f.fac).map((f) => f.fac))];
  if (!facs.length) return;
  const nearby = presentAt(ctx, `${c.d}/${c.place}`, ctx.S.time.slot).filter((n) => facs.includes(n.fac) && active(n) && !c.foes.some((f) => f.npc === n.id) && !P(ctx).party.includes(n.id));
  if (!nearby.length || !ctx.rng.chance(0.3)) return;
  const n = ctx.rng.pick(nearby);
  const f = foeFromNPC(ctx, n); f.uid = c.foes.length; chooseIntent(ctx, f);
  c.foes.push(f); c.joined++;
  clog(ctx, `<b>${n.name}</b> of ${facName(ctx, n.fac)} joins the fight.`, "warn");
}

function checkEnd(ctx) {
  const c = C(ctx); if (!c || c.over) return true;
  for (const f of c.foes) {
    if (f.hp <= 0 && !f.gone) {
      f.gone = true;
      // "only dies to X" matters when you mean to kill: taking someone down alive just needs them down
      if (f.only && (c.spec.lethal || !f.npc) && !f.only.includes(f.lastType) && f.lastType !== "thirteen") { c.driven++; f.driven = true; clog(ctx, `${f.n} goes down, but not for good. Without ${f.only.map((k) => ctx.data.DMG[k].n).join(" or ")}, it will get back up.`, "warn"); }
      else { c.kills++; clog(ctx, `<b>${f.n}</b> is ${f.tags.includes("spirit") ? "dispersed" : c.spec.lethal || !f.npc ? "dead" : "down"}.`, "good"); }
    }
  }
  if (P(ctx).hp <= 0) { playerDown(ctx); return true; }
  if (!living(ctx).length) { endCombat(ctx, c.kills ? "win" : "driven"); return true; }
  return false;
}

function playerDown(ctx) {
  const c = C(ctx); if (c.over) return;
  const u = kit(ctx).undying;
  if (u && !u.except.includes(c.lastIn) && ctx.rng.chance(u.chance)) { clog(ctx, u.d, "warn"); return endCombat(ctx, "ko"); }
  if (!c.spec.deadly) { clog(ctx, "You go down hard. They leave you where you fell.", "warn"); return endCombat(ctx, "ko"); }
  if (hasFlag(ctx, "secondlife") && !P(ctx).flags.usedSecondLife) { P(ctx).flags.usedSecondLife = true; clog(ctx, "You die. Then, from very far off, someone sends you back.", "warn"); return endCombat(ctx, "ko"); }
  endCombat(ctx, "dead");
}

// ---------------- ending ----------------
function endCombat(ctx, result) {
  const c = C(ctx), p = P(ctx); if (c.over) return;
  c.over = true; c.result = result;
  const kt = kit(ctx);
  const d = D(ctx, c.d);
  if (result === "win" || result === "driven") {
    p.stats.wins++;
    let gx = 0, cash = 0; const drops = [];
    for (const f of c.foes) {
      const g = f.driven ? 0.5 : f.gone ? 1 : 0;
      gx += f.xp * g; cash += Math.round((f.cash || 0) * (0.6 + rnd(ctx) * 0.8) * g);
      if (!f.gone) continue;
      p.lore[f.tpl] = true;
      const tag = f.tags.find((t) => ctx.data.DROPS[t]);
      if (tag && ctx.rng.chance(f.elite || f.boss ? 0.9 : 0.4)) { give(ctx, ctx.data.DROPS[tag]); drops.push(ctx.data.ITEMS[ctx.data.DROPS[tag]].n); }
      if (f.npc) settleNPC(ctx, f);
      else if (!f.driven) p.stats.kills++;
    }
    // what the fight fed: blood, always; mercy when you let them go; ruin when someone who could have walked away didn't
    const cur = { blood: 3 };
    if (c.foes.some((f) => f.driven)) cur.ward = 1;
    if (c.spec.lethal && c.foes.some((f) => f.npc && f.gone)) cur.ruin = 1;
    if (p.beyond || c.spec.tag?.beyond) cur.wild = 1.5;
    gx = Math.round(gx); stir(ctx, gx, cur); cash = money(ctx, cash);
    c.summary = `${gx ? `It feeds your Blood (+${gx})` : "It's over"}${cash ? `, +$${cash}` : ""}${drops.length ? `. Took: ${drops.join(", ")}` : ""}`;
    if (result === "win" && c.spec.onWin.length) applyFx(ctx, c.spec.onWin, c.spec.scope);
  } else if (result === "ko") {
    p.hp = Math.max(1, Math.round(maxHP(ctx) * 0.25));
    const lostCash = Math.round(p.money * 0.15); p.money -= lostCash; p.lost += 3;
    c.summary = `You come to hours later${lostCash ? `, $${lostCash} lighter` : ""}.`;
    for (const f of c.foes) if (f.npc) remember(ctx, N(ctx, f.npc), -5, "Beat you in a fight");
    if (c.spec.onLose.length) applyFx(ctx, c.spec.onLose, c.spec.scope);
  } else if (result === "fled") {
    c.summary = "You got away.";
    for (const f of c.foes) if (f.npc) remember(ctx, N(ctx, f.npc), -8, "You ran from them");
    if (c.spec.onFlee.length) applyFx(ctx, c.spec.onFlee, c.spec.scope);
  } else if (result === "dead") {
    c.summary = "You died.";
    p.dead = { cause: `killed by ${c.foes.find((f) => !f.gone)?.n || "something in the dark"}`, day: today(ctx) };
    if (c.spec.onLose.length) applyFx(ctx, c.spec.onLose, c.spec.scope);
  }
  // companions who went down are hurt in the world too
  for (const a of c.allies) if (a.hp <= 0) woundNPC(ctx, N(ctx, a.id), ctx.rng.int(4, 10));
  // the Hush: fights are noticed
  const exposed = ["public", "social", "work"].includes(d.places.find((x) => x.id === c.place)?.use) ? 1 : 0.45;
  const strain = (c.loud + c.turn * 0.15) * exposed * (isNight(ctx.S.time.slot) ? 0.7 : 1);
  if (strain > 0.5) raiseStrain(ctx, c.d, strain, p.fac);
  if (strain > 6) record(ctx, { t: "veil", city: d.city || p.city, d: c.d, text: `People in ${d.n} are talking about a fight nobody could explain.`, vis: 0.6, facs: [p.fac].filter(Boolean) });
  journal(ctx, `${c.spec.why ? `${c.spec.why}: ` : ""}${c.summary}`, result === "win" ? "good" : result === "dead" ? "bad" : "");
  ctx.bus.emit("combatEnd", c);
  if (result === "dead") ctx.bus.emit("playerDied", p.dead);
}

/** what winning means for an NPC-backed foe */
function settleNPC(ctx, f) {
  const c = C(ctx), p = P(ctx), n = N(ctx, f.npc);
  if (!n || !alive(n)) return;
  const kt = kit(ctx);
  if (f.driven || !c.spec.lethal) {
    woundNPC(ctx, n, ctx.rng.int(8, 20));
    remember(ctx, n, f.driven ? -40 : -25, "You beat them");
    if (f.driven && n.drives.fear < 0.6) n.goal = { t: "avenge", target: "you", since: today(ctx) };
    if (n.fac) deed(ctx, n.fac, -3 - n.rank, `You put ${n.name} in the hospital`);
    return;
  }
  killNPC(ctx, n, `was killed by ${p.name}`, "you", { vis: 0.5 });
  p.stats.kills++;
  // what it costs you
  let cost = 0;
  for (const [tag, v] of Object.entries(kt.killCost || {})) if (f.tags.includes(tag) || (tag === "human" && n.kind === "mortal")) cost = Math.max(cost, v);
  if (cost) meter(ctx, "moral", -cost);
  if (n.fac) deed(ctx, n.fac, -(8 + n.rank * 5 + (n.leader ? 20 : 0)), `You killed ${n.name}`);
}

/** clear a finished fight (the UI shows the summary first) */
export function closeCombat(ctx) {
  const c = C(ctx); if (!c || !c.over) return null;
  ctx.S.combat = null;
  return c.result;
}

/** simple tactics for bots and auto-resolve: heal when low, otherwise the best affordable attack */
export function autoTurn(ctx) {
  const c = C(ctx); if (!c || c.over) return;
  const p = P(ctx);
  const pw = powersOf(ctx).filter((a) => canUse(ctx, a));
  if (p.hp < maxHP(ctx) * 0.35) {
    const h = pw.find((a) => a.type === "heal"); if (h) return combatAct(ctx, "power", h.id);
    const item = Object.keys(p.inv).find((i) => ctx.data.ITEMS[i]?.use?.heal); if (item) return combatAct(ctx, "item", item);
    if (p.hp < maxHP(ctx) * 0.15 && !c.spec.noFlee) return combatAct(ctx, "flee");
  }
  const atk = pw.filter((a) => a.type === "atk" && (!a.fx?.onlyLiving || p.m.pressure > 40)).sort((a, b) => b.pow - a.pow)[0];
  if (atk && ctx.rng.chance(0.7)) return combatAct(ctx, "power", atk.id);
  return combatAct(ctx, "attack");
}
export function autoResolve(ctx, maxTurns = 60) {
  for (let i = 0; i < maxTurns && C(ctx) && !C(ctx).over; i++) autoTurn(ctx);
  if (C(ctx) && !C(ctx).over) endCombat(ctx, "fled");
  return C(ctx)?.result;
}
