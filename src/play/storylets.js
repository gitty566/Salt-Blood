// Storylets: small scenes that read the living world and write back to it.
//
// A storylet (data/storylets/*.js):
//   { id, title, on: [triggers], w (weight), cd (cooldown days, default 20), once,
//     req: [conditions], roles: { name: roleSpec }, text,
//     choices: [{ t, req, check: {stat, skill, dc}, cost: {money, power},
//                 fx, ok: {text, fx, next}, fail: {text, fx, next},
//                 fight: {foes: [{npc: "$role"} | {tpl}], lethal, why, onWin, onLose} }] }
//
// Roles cast real NPCs (or factions, ops, threats) from the simulation:
//   { who: "npc", where: "here"|"district"|"city", fac, notFac, kind, lineage, rank:{gte,lte},
//     leader, withYou: "grudge"|"friend"|..., opinion:{gte,lte}, goal, hostileToYou, mortalFront,
//     hostileTo: "$role.fac", notInParty (default true) }
//   { who: "faction", in, hostileToYou, controlsHere, present }
//   { who: "op", fac, type, notFac, where }   { who: "threat" }
// Text placeholders: {you} {d} {city} {place} {role} {role.fac} {role.short} {role.kind} {role.lineage}
// fx variables: $d $city $role $role.fac (and anything in scope).

import { applyFx } from "../core/fx.js";
import { N, F, D, today, alive, active, npcs, hostile, friendly, ctl, topController, facName } from "../sim/util.js";
import { presentAt, whereIs } from "../sim/npcs.js";
import { relOf } from "../sim/relations.js";
import { P, here, check, odds, standing, journal, money, meter, opinion } from "./character.js";
import { testAll } from "./effects.js";
import { startCombat } from "./combat.js";
import { chooseTurning } from "./becoming.js";

const S_ = (ctx) => ctx.S.story;

// ---------------- casting ----------------
/** the NPCs a role draws from, by where it looks ("here" | "district" | city) */
export function rolePool(ctx, r) {
  const p = P(ctx), h = here(ctx);
  const ok = r.status === "dead" ? (n) => n.status === "dead" && today(ctx) - n.deathDay <= (r.within ?? 60) : alive;
  if (r.focus) return ctx.S.focus && N(ctx, ctx.S.focus) ? [N(ctx, ctx.S.focus)] : [];
  if (r.where === "here") return r.status === "dead" ? [] : presentAt(ctx, p.loc, ctx.S.time.slot);
  if (r.where === "district") return npcs(ctx, (n) => ok(n) && (n.home.startsWith(`${h.dId}/`) || (whereIs(ctx, n) || "").startsWith(`${h.dId}/`)));
  return npcs(ctx, (n) => ok(n) && n.city === p.city);
}

/** does one NPC fit a role? (shared by storylet casting and world abilities) */
export function fitsRole(ctx, r, n, scope = {}, taken = null) {
  const p = P(ctx);
  if (!n || taken?.has(n.id)) return false;
  if (r.inParty ? !p.party.includes(n.id) : p.party.includes(n.id)) return false;
  if (r.status === "dead" ? n.status !== "dead" : r.status !== "any" && !active(n)) return false;
  const fac = r.fac ? [].concat(r.fac).map((f) => (f[0] === "$" ? scope[f.slice(1)] : f)) : null;
  if (fac && !fac.includes(n.fac)) return false;
  if (r.notFac && [].concat(r.notFac).map((f) => (f[0] === "$" ? scope[f.slice(1)] : f)).includes(n.fac)) return false;
  if (r.noFac && n.fac) return false;
  if (r.kind && !r.kind.includes(n.kind)) return false;
  if (r.notKind && r.notKind.includes(n.kind)) return false;
  if (r.lineage && !r.lineage.includes(n.lineage)) return false;
  if (r.rank && !((r.rank.gte ?? 0) <= n.rank && n.rank <= (r.rank.lte ?? 9))) return false;
  if (r.leader !== undefined && !!n.leader !== r.leader) return false;
  if (r.withYou && relOf(ctx, "you", n.id)?.t !== r.withYou) return false;
  if (r.opinion && !((r.opinion.gte ?? -101) <= opinion(n) && opinion(n) <= (r.opinion.lte ?? 101))) return false;
  if (r.goal && n.goal?.t !== r.goal) return false;
  if (r.goalYou && !(n.goal?.t === "avenge" && n.goal.target === "you")) return false;
  if (r.hostileToYou && !(n.fac && standing(ctx, n.fac) <= -25) && opinion(n) > -40) return false;
  if (r.hostileToYou && (p.flags.glamoured || 0) >= today(ctx) && !r.seeThrough) return false; // wearing another face: they don't know you
  if (r.hostileTo) { const hf = r.hostileTo[0] === "$" ? scope[r.hostileTo.slice(1)] : r.hostileTo; if (!n.fac || !hostile(ctx, n.fac, hf)) return false; }
  if (r.mortalFront && !(n.fac && ctx.data.FACTIONS[n.fac].crime)) return false;
  if (r.relTo) { const e = relOf(ctx, n.id, scope[r.relTo.role]); if (!e || e.t !== r.relTo.t) return false; }
  // origins: bonds the player holds over this NPC, and NPCs they made
  const b = p.bonds?.[n.id];
  if (r.bond && b?.t !== r.bond) return false;
  if (r.noBond && b) return false;
  if (r.notYours && n.sire === "you") return false;
  if (r.yours && n.sire !== "you") return false;
  if (r.noLeader && n.leader) return false;
  // someone breaking faith with their own: already defecting, or close to it (the same line npcs.js uses)
  if (r.oathbreaker && !(n.goal?.t === "defect" || (n.fac && !n.leader && (n.drives?.loyalty ?? 1) < 0.38))) return false;
  return true;
}

function castNPC(ctx, r, scope, taken) {
  const p = P(ctx);
  // an arc's recurring character: the same person across every stage
  if (r.arcNpc) { const t = N(ctx, p.arcs[r.arcNpc]?.npc); return t && (r.status === "any" ? alive(t) : active(t)) && !taken.has(t.id) ? t : null; }
  if (r.goalTargetOf) { const src = N(ctx, scope[r.goalTargetOf]); const t = src?.goal?.target && N(ctx, src.goal.target); return t && active(t) && !taken.has(t.id) ? t : null; }
  const pool = rolePool(ctx, r).filter((n) => fitsRole(ctx, r, n, scope, taken));
  if (!pool.length) return null;
  if (r.pick === "strongest") return pool.sort((a, b) => b.might - a.might)[0];
  return ctx.rng.pick(pool);
}
function castFaction(ctx, r, scope) {
  const h = here(ctx);
  let pool = ctx.data.FACTION_IDS.filter((f) => F(ctx, f).alive);
  if (r.in) pool = pool.filter((f) => r.in.includes(f));
  if (r.notIn) pool = pool.filter((f) => !r.notIn.includes(f));
  if (r.controlsHere) pool = pool.filter((f) => ctl(h.d, f) >= (r.controlsHere === true ? 20 : r.controlsHere));
  if (r.top) pool = pool.filter((f) => topController(h.d) === f);
  if (r.hostileToYou) pool = pool.filter((f) => standing(ctx, f) <= -25);
  if (r.friendlyToYou) pool = pool.filter((f) => standing(ctx, f) >= 20);
  if (r.present) pool = pool.filter((f) => npcs(ctx, (n) => active(n) && n.fac === f && n.city === P(ctx).city).length);
  if (r.notMine) pool = pool.filter((f) => f !== P(ctx).fac);
  if (r.hostileTo) { const hf = scope[r.hostileTo.slice(1)] || r.hostileTo; pool = pool.filter((f) => hostile(ctx, f, hf)); }
  return ctx.rng.pick(pool) || null;
}
function castOp(ctx, r) {
  const p = P(ctx), h = here(ctx);
  const pool = Object.values(ctx.S.world.ops).filter((o) => o.city === p.city && (!r.where || r.where !== "district" || o.d === h.dId)
    && (r.type ? r.type.includes(o.type) : o.type !== "sever") && (!r.fac || r.fac.includes(o.fac)) && o.fac !== p.fac);
  return ctx.rng.pick(pool) || null;
}

/** try to cast every role; returns scope or null */
export function cast(ctx, s) {
  const p = P(ctx), h = here(ctx);
  const scope = { you: "you", d: h.dId, city: p.city, place: h.pId, myFac: p.fac };
  const taken = new Set();
  for (const [name, r] of Object.entries(s.roles || {})) {
    if (r.who === "npc") {
      const n = castNPC(ctx, r, scope, taken);
      if (!n) { if (r.optional) continue; return null; }
      taken.add(n.id);
      scope[name] = n.id; scope[`${name}.fac`] = n.fac;
    } else if (r.who === "faction") {
      const f = castFaction(ctx, r, scope); if (!f) return null;
      scope[name] = f;
    } else if (r.who === "op") {
      const o = castOp(ctx, r); if (!o) return null;
      scope[name] = o.id; scope[`${name}.fac`] = o.fac; scope[`${name}.d`] = o.d; scope[`${name}.target`] = o.target;
    } else if (r.who === "threat") {
      const t = Object.values(ctx.S.world.threats).find((x) => x.active && x.city === p.city);
      if (!t) return null;
      scope[name] = t.id;
    }
  }
  return testAll(ctx, s.reqAfter || [], scope) ? scope : null;
}

// ---------------- text ----------------
export function fill(ctx, text, scope) {
  if (!text) return "";
  // a pronoun that lands at the start of a sentence gets its capital
  return fillRaw(ctx, text, scope).replace(/(^|[.!?]["”’]?\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
}
function fillRaw(ctx, text, scope) {
  const p = P(ctx);
  return text.replace(/\{([a-zA-Z0-9_.]+)\}/g, (m, key) => {
    if (key === "you") return p.name;
    if (key === "d") return D(ctx, scope.d)?.n || "here";
    if (key === "city") return ctx.data.CITIES[scope.city]?.n || "";
    if (key === "place") return here(ctx).place.n;
    const [role, attr] = key.split(".");
    const v = scope[role];
    if (v === undefined) return m;
    const n = N(ctx, v);
    if (n) {
      if (!attr) return n.name;
      if (attr === "first") return n.name.split(" ")[0];
      if (attr === "fac") return n.fac ? facName(ctx, n.fac) : "no one in particular";
      if (attr === "short") return n.fac ? ctx.data.FACTIONS[n.fac].short : "nobody";
      if (attr === "kind") return ctx.data.KINDS[n.kind].n.replace(/^The /, "").toLowerCase();
      if (attr === "lineage") return ctx.data.lineageInfo(n.lineage).n;
      if (attr === "they") return n.sex === "m" ? "he" : n.sex === "f" ? "she" : "they";
      if (attr === "them") return n.sex === "m" ? "him" : n.sex === "f" ? "her" : "them";
      if (attr === "their") return n.sex === "m" ? "his" : n.sex === "f" ? "her" : "their";
    }
    if (ctx.data.FACTIONS[v]) return attr === "short" ? ctx.data.FACTIONS[v].short : ctx.data.FACTIONS[v].n;
    const op = ctx.S.world.ops[v];
    if (op) {
      if (attr === "d") return D(ctx, op.d).n;
      if (attr === "fac") return facName(ctx, op.fac);
      if (attr === "target") return op.anchorName || (op.target ? (N(ctx, op.target)?.name || facName(ctx, op.target)) : "open ground");
      return op.type;
    }
    const th = ctx.S.world.threats[v];
    if (th) return ctx.data.THREATS[v].n;
    if (attr === "fac" && ctx.data.FACTIONS[scope[key]]) return facName(ctx, scope[key]);
    return m;
  });
}
const fillFx = (ctx, list, scope) => (list || []).map((e) => (e.text ? { ...e, text: fill(ctx, e.text, scope) } : e));

// ---------------- selection ----------------
export function eligible(ctx, trigger) {
  const p = P(ctx), out = [];
  for (const [id, s] of Object.entries(ctx.data.STORYLETS)) {
    if (!s.on.includes(trigger)) continue;
    const last = p.seen[id];
    if (last !== undefined && (s.once || today(ctx) - last < (s.cd ?? 20))) continue;
    if (!testAll(ctx, s.req || [], {})) continue;
    const scope = cast(ctx, s);
    if (scope) out.push({ id, s, scope });
  }
  return out;
}

/** maybe open a storylet for a trigger; returns it or null */
export function maybeStorylet(ctx, trigger, chance = 1) {
  if (ctx.S.story || ctx.S.combat || P(ctx).dead) return null;
  if (!ctx.rng.chance(chance)) return null;
  const el = eligible(ctx, trigger);
  if (!el.length) return null;
  const pick = ctx.rng.wpick(el.map((e) => [e, e.s.w ?? 1]));
  return openStorylet(ctx, pick.id, pick.scope);
}

export function openStorylet(ctx, id, scope = null) {
  const s = ctx.data.STORYLETS[id];
  scope ||= cast(ctx, s);
  if (!scope) return null;
  P(ctx).seen[id] = today(ctx);
  ctx.S.story = { id, scope, title: fill(ctx, s.title, scope), text: fill(ctx, s.text, scope), result: null, done: false, choices: [] };
  refreshChoices(ctx);
  ctx.bus.emit("storyOpen", ctx.S.story);
  return ctx.S.story;
}
function refreshChoices(ctx) {
  const st = S_(ctx), s = ctx.data.STORYLETS[st.id];
  st.choices = s.choices.map((c, i) => {
    const ok = testAll(ctx, c.req || [], st.scope) && (!c.cost?.money || P(ctx).money >= c.cost.money) && (!c.cost?.power || P(ctx).m.power >= c.cost.power);
    return { i, t: fill(ctx, c.t, st.scope), ok, odds: c.check ? Math.round(odds(ctx, c.check) * 100) : null, fight: !!c.fight, hidden: c.hideUnmet && !ok };
  }).filter((c) => !c.hidden);
  if (!st.choices.some((c) => c.ok)) st.choices.push({ i: -1, t: "Walk away.", ok: true });
}

/** pick a choice; returns the storylet state (result text set, or a fight started) */
export function chooseStory(ctx, i) {
  const st = S_(ctx); if (!st || st.done) return st;
  if (st.turning) return chooseTurning(ctx, i);
  if (i === -1) { st.result = "You leave it."; st.done = true; return st; }
  const s = ctx.data.STORYLETS[st.id], c = s.choices[i];
  if (!c || !st.choices.find((x) => x.i === i)?.ok) return st;
  if (c.cost?.money) money(ctx, -c.cost.money);
  if (c.cost?.power) meter(ctx, "power", -c.cost.power);
  if (c.fx) applyFx(ctx, fillFx(ctx, c.fx, st.scope), st.scope);
  let branch = c.ok || null;
  if (c.check) {
    const r = check(ctx, c.check);
    branch = r.ok ? c.ok : c.fail;
    st.roll = { ok: r.ok, total: r.total, dc: c.check.dc };
  }
  const parts = [];
  if (branch?.text) parts.push(fill(ctx, branch.text, st.scope));
  if (branch?.fx) applyFx(ctx, fillFx(ctx, branch.fx, st.scope), st.scope);
  if (c.fight && (!c.check || !st.roll.ok || c.fightOnSuccess)) {
    const fg = c.fight;
    const foes = fg.foes.map((f) => (f.npc ? { ...f, npc: st.scope[f.npc.slice(1)] }
      : f.minionOf ? { tpl: ctx.data.LINEAGE_FOE[ctx.data.THREATS[st.scope[f.minionOf.slice(1)]].lineage] || "revenant" } : f));
    const combat = startCombat(ctx, { foes, why: fill(ctx, fg.why || s.title, st.scope), lethal: fg.lethal ?? true, deadly: fg.deadly, noFlee: fg.noFlee,
      onWin: fillFx(ctx, fg.onWin, st.scope), onLose: fillFx(ctx, fg.onLose, st.scope), onFlee: fillFx(ctx, fg.onFlee, st.scope), scope: st.scope, storylet: st.id });
    if (combat) parts.push("It comes to blows.");
  }
  st.result = parts.join(" ") || "Done.";
  st.done = true;
  journal(ctx, `${st.title}: ${st.result}`, branch === c.fail && c.check ? "bad" : "");
  const next = branch?.next || c.next;
  if (next) st.next = next;
  ctx.bus.emit("storyChoose", st, i);
  return st;
}

/** close a finished storylet; chains into `next` if one was set */
export function closeStory(ctx) {
  const st = S_(ctx); if (!st) return null;
  ctx.S.story = null;
  if (st.next && !ctx.S.combat) return openStorylet(ctx, st.next, { ...st.scope });
  return null;
}
