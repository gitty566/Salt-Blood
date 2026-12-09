// World abilities: what only your origin can do outside a fight. Each is data
// (data/origins/<kind>.js) run through one action, "ability", and the shared
// effect DSL, plus a handful of effects that exist for origins alone:
// turning an NPC into your kind, binding them to you, marking ground, riding
// someone's body, learning what they are.
//
// Ability: { id, kind, lineage?, n, d, icon, start?: known from the start,
//   target: "self" | "here" (this place) | "npc" (someone here; `who` filters as a storylet role)
//           | "find" (someone anywhere in the city matching `who`; picked for you),
//   who, cost: { power, money, pressure, moral }, slots (default 1), cd (days), night, req: [conds],
//   check: { stat, skill, dc, vsRank (+2 dc per target rank), vsMight }, loud (Veil Strain),
//   ok: { text, fx }, fail: { text, fx, fight: "why" (the target turns on you) } }
// Text placeholders as storylets, with {t} the target; fx variables $t, $t.fac, $d, $city, $myFac.

import { registerFx, applyFx } from "../core/fx.js";
import { clamp } from "../core/state.js";
import { isNight } from "../core/clock.js";
import { N, F, D, today, alive, active, record, facName } from "../sim/util.js";
import { raiseStrain } from "../sim/veil.js";
import { relate, relOf } from "../sim/relations.js";
import { setMark, clearMark } from "../sim/marks.js";
import { P, kit, check, odds, meter, money, journal, here, hasFlag, remember, deed, tally } from "./character.js";
import { testAll } from "./effects.js";
import { fitsRole, rolePool, fill } from "./storylets.js";
import { presentAt } from "../sim/npcs.js";
import { heldAbilities, stir, inferCurrents } from "./becoming.js";
import { startCombat } from "./combat.js";
import { shaped, recordUse, harmful } from "./grooves.js";
import { tell } from "./anchors.js";

// ---------------- what you know ----------------
/** kinds whose shared abilities this lineage can use (a Crossing draws on its parents) */
function kindsOf(ctx) {
  const [k, l] = P(ctx).lin.split(".");
  return k === "crossing" ? [k, ...ctx.data.KINDS.crossing.lineages[l].from] : [k];
}
export function knownAbilities(ctx) {
  const p = P(ctx), A = ctx.data.ABILITIES;
  const [k, l] = p.lin.split(".");
  const kinds = kindsOf(ctx);
  const ids = new Set();
  for (const a of Object.values(A)) {
    if (!a.start) continue;
    if (a.lineage ? a.kind === k && a.lineage === l : kinds.includes(a.kind)) ids.add(a.id);
  }
  for (const id of heldAbilities(ctx)) ids.add(id);
  return [...ids].map((id) => A[id]).filter(Boolean);
}
export const knows = (ctx, id) => knownAbilities(ctx).some((a) => a.id === id);

// ---------------- targets ----------------
const roleOf = (a) => ({ where: a.target === "npc" ? "here" : "city", ...(a.who || {}) });
const scopeFor = (ctx) => { const p = P(ctx), h = here(ctx); return { you: "you", d: h.dId, city: p.city, place: h.pId, myFac: p.fac }; };
/** do you know what this person is? (met them, or learned it another way) */
const seenKind = (ctx, n) => !!(n.mem?.player || P(ctx).known?.[n.id]?.kind || relOf(ctx, "you", n.id));
/** the role without the filters you can't judge on a stranger: what they are */
const loose = (r) => { const { kind, notKind, lineage, ...rest } = r; return rest; };
/** NPCs this ability could be used on right now */
export function targetsOf(ctx, a) {
  if (!["npc", "find"].includes(a.target)) return [];
  const r = roleOf(a), sc = scopeFor(ctx);
  return rolePool(ctx, r).filter((n) => n.id !== "you" && fitsRole(ctx, r, n, sc));
}

// ---------------- availability ----------------
function costText(ctx, c = {}) {
  const kt = kit(ctx), out = [];
  if (c.power) out.push(`${c.power} ${kt.names.power}`);
  if (c.money) out.push(`$${c.money}`);
  return out.join(", ");
}
export function abilityInfo(ctx, a) {
  const cd = (P(ctx).abil[a.id] || 0) - today(ctx), S = shaped(ctx, a);
  return { cost: costText(ctx, S.a.cost), cd: cd > 0 ? cd : 0, n: S.a.n };
}

/** true, or why not. With `tid`, also checks that NPC is a fair target. */
export function abilityAvail(ctx, id, tid) {
  const p = P(ctx), a = ctx.data.ABILITIES[id];
  if (!a || !knows(ctx, id)) return "You don't know how.";
  if (p.beyond && !a.beyond) return "Not here, in the Beyond.";
  const cd = (p.abil[id] || 0) - today(ctx);
  if (cd > 0) return `Ready again in ${cd} day${cd > 1 ? "s" : ""}.`;
  if (a.night && !isNight(ctx.S.time.slot)) return "Only after dark.";
  const c = shaped(ctx, a).a.cost || {};
  if (c.power && p.m.power < c.power) return `Needs ${c.power} ${kit(ctx).names.power}.`;
  if (c.money && p.money < c.money) return `Needs $${c.money}.`;
  if (a.req && !testAll(ctx, a.req, scopeFor(ctx))) return a.why || "Not here, not now.";
  if (a.target === "npc" || a.target === "find") {
    const ts = targetsOf(ctx, a);
    if (tid) {
      if (ts.some((n) => n.id === tid)) return true;
      // you can try it on a stranger without knowing what they are; it may not take
      const n = N(ctx, tid);
      return (n && !seenKind(ctx, n) && fitsRole(ctx, loose(roleOf(a)), n, scopeFor(ctx)) && rolePool(ctx, roleOf(a)).some((x) => x.id === tid)) || "Not them.";
    }
    if (!ts.length) return a.target === "npc" ? "Nobody here you could do that to." : "There's no one like that to find.";
  }
  return true;
}

export function abilityOdds(ctx, a, t = null) {
  if (!a.check) return null;
  return odds(ctx, { ...a.check, dc: dcFor(ctx, a, t) + shaped(ctx, a, t).dc });
}
function dcFor(ctx, a, t) {
  let dc = a.check.dc ?? 12;
  if (t && a.check.vsRank) dc += t.rank * 2 + (t.leader ? 3 : 0);
  if (t && a.check.vsMight) dc += Math.round(t.might);
  return dc;
}

// ---------------- running ----------------
export function useAbility(ctx, id, tid) {
  const ok = abilityAvail(ctx, id, tid);
  if (ok !== true) return { ok: false, text: ok };
  const p = P(ctx), base = ctx.data.ABILITIES[id], h = here(ctx);
  let a = base, t = null;
  if (a.target === "npc" || a.target === "find") {
    const ts = targetsOf(ctx, a);
    t = (tid && N(ctx, tid)) || (a.who?.pick === "strongest" ? ts.sort((x, y) => y.might - x.might)[0] : ctx.rng.pick(ts));
  }
  // your grooves shape it: its cost, its odds, its noise, what it gives
  const S = shaped(ctx, base, t);
  a = S.a;
  const c = a.cost || {};
  // a stranger who turns out to be the wrong kind of thing: it slides off, and now you know
  if (t && !targetsOf(ctx, a).some((x) => x.id === t.id)) {
    if (c.power) meter(ctx, "power", -Math.ceil(c.power / 2));
    if (a.cd) p.abil[id] = today(ctx) + 1;
    applyFx(ctx, [{ fx: "reveal", n: t.id, what: "kind" }]);
    const k = ctx.data.KINDS[t.kind].n.replace(/^The /, "").toLowerCase();
    return { ok: true, success: false, text: `${a.n} slides right off ${t.name}. Of course it does: ${t.name.split(" ")[0]} is ${article(k)} ${k}.` };
  }
  if (c.power) meter(ctx, "power", -c.power);
  if (c.money) money(ctx, -c.money);
  if (c.pressure) meter(ctx, "pressure", c.pressure);
  if (c.moral) meter(ctx, "moral", c.moral);
  if (a.cd) p.abil[id] = today(ctx) + a.cd;
  const scope = { ...scopeFor(ctx), t: t?.id, "t.fac": t?.fac || null };
  const r = a.check ? check(ctx, { ...a.check, dc: dcFor(ctx, a, t) + S.dc }) : { ok: true };
  const noisy = a.loud && !hasFlag(ctx, "quietpower") && !inState(ctx, "quiet") && !p.beyond;
  if (noisy) raiseStrain(ctx, h.dId, a.loud * (hasFlag(ctx, "seenTrue") ? 1.5 : 1), p.fac);
  // something loud gets talked about: a story about you starts going round
  if (noisy && r.ok && ctx.rng.chance(Math.min(0.9, 0.25 + a.loud * 0.12))) tell(ctx, `Someone in ${h.d.n} saw something they can't explain: ${(base.tell || a.n).toLowerCase()}.`, 8 + a.loud * 3);
  const res = (r.ok ? a.ok : a.fail) || a.ok;
  applyFx(ctx, res.fx || [], scope);
  if (r.ok && S.after.length) applyFx(ctx, S.after, scope);
  let text = fill(ctx, res.text || `${a.n}.`, scope);
  // Sweeping: it reaches others here too
  if (r.ok && S.extra && t) {
    const more = targetsOf(ctx, base).filter((n) => n.id !== t.id).slice(0, S.extra);
    for (const n of more) applyFx(ctx, [...(res.fx || []), ...S.after], { ...scope, t: n.id, "t.fac": n.fac || null });
    if (more.length) text += ` It reaches ${more.map((n) => n.name).join(" and ")} too.`;
  }
  // how you used it is remembered; enough of the same, and it sets
  const set = recordUse(ctx, base, { t, success: r.ok, harmed: harmful(res.fx, !!res.fight), loud: noisy ? a.loud : 0 });
  if (set) text += ` <i>${base.n} has set into a groove: it's ${shaped(ctx, base).a.n} now.</i>`;
  tally(ctx, "abilities");
  // what you did with it feeds the Becoming: the ability's own Currents, or what its outcome says
  stir(ctx, Math.min(30, 6 + (a.cd || 0)), a.cur || inferCurrents(res.fx) || (a.loud ? "spectacle" : "veil"));
  ctx.bus.emit("ability", { id, ok: r.ok, t: t?.id || null });
  // some abilities end in a fight: a failure that turns ugly, or a success that brings them to you
  let combat = false;
  if (res.fight && t && active(t)) {
    combat = !!startCombat(ctx, { foes: [{ npc: t.id }], why: fill(ctx, res.fight, scope), lethal: !!res.lethal, scope, onWin: res.onWin || [], onLose: res.onLose || [] });
  }
  return { ok: true, text, combat, success: r.ok };
}

// ---------------- the effects only origins have ----------------
const article = (w) => (/^[aeiou]/i.test(w) ? "an" : "a");

/** make an NPC what you are */
export function turnNPC(ctx, n, lin) {
  if (!alive(n)) return;
  const p = P(ctx), info = ctx.data.lineageInfo(lin);
  const was = ctx.data.KINDS[n.kind].n.replace(/^The /, "").toLowerCase();
  n.lineage = lin; n.kind = info.kind; n.night = info.night; n.feeds = info.feeds;
  n.might = Math.round(info.might * 0.7 * 100) / 100; // new to it
  n.life = info.life ? Math.max(n.age + 25, ctx.rng.int(info.life[0], info.life[1])) : null;
  n.drives.hunger = info.feeds ? 0.5 : 0;
  n.sire = "you"; n.turned = today(ctx);
  relate(ctx, "you", n.id, "sire", 75);
  remember(ctx, n, 15, "Made them what they are");
  if (n.op) { const op = ctx.S.world.ops[n.op]; if (op) op.crew = op.crew.filter((x) => x !== n.id); n.op = null; }
  if (n.fac !== p.fac) {
    if (n.fac) deed(ctx, n.fac, -10, `Turned ${n.name}, one of ours`, { spread: false });
    n.fac = p.fac || null; n.rank = 0; n.joined = today(ctx); n.leader = false;
    n.drives.loyalty = p.fac ? 0.7 : 0;
  }
  n.goal = { t: "protect", since: today(ctx) };
  record(ctx, { t: "turned", city: n.city, d: n.home, npcs: [n.id], text: `${n.name} isn't ${article(was)} ${was} anymore.`, vis: 0.3 });
}

export const BOND_TYPES = {
  thrall: { n: "Thrall", icon: "chained-heart", d: "Bound to you. Pays you, and tells you what they hear." },
  follower: { n: "Follower", icon: "kneeling", d: "Believes in you. Every day, a little Worship." },
  favor: { n: "Owes you", icon: "scales", d: "A favor owed, waiting to be called in." },
  contract: { n: "Under contract", icon: "contract", d: "Signed. Their soul pays out a little every week." },
  packmate: { n: "Packmate", icon: "wolf-head", d: "Runs with you." },
  informant: { n: "Informant", icon: "spyglass", d: "Keeps you in the loop." },
};

let done = false;
export function registerAbilityFx() {
  if (done) return; done = true;
  registerFx("turn", (ctx, e) => turnNPC(ctx, N(ctx, e.n), e.lin || P(ctx).lin));
  registerFx("bind", (ctx, e) => { const n = N(ctx, e.n); if (alive(n)) P(ctx).bonds[n.id] = { t: e.t, since: today(ctx) }; });
  registerFx("unbind", (ctx, e) => { delete P(ctx).bonds[e.n]; });
  registerFx("mark", (ctx, e) => {
    const p = P(ctx), h = here(ctx);
    const at = e.at === "place" ? p.loc : e.at === "home" ? p.home : h.dId;
    setMark(ctx, e.t, at, e.days ?? 14, p.fac);
  });
  registerFx("unmark", (ctx, e) => clearMark(ctx, e.t, e.at === "place" ? P(ctx).loc : here(ctx).dId));
  // ride someone: their faction's secrets spill and whatever job they're on goes wrong
  registerFx("possess", (ctx, e) => {
    const n = N(ctx, e.n); if (!alive(n)) return;
    if (n.op) { const op = ctx.S.world.ops[n.op]; if (op) { op.boost = (op.boost || 1) * 0.5; op.known = true; } }
    if (n.fac) {
      const f = F(ctx, n.fac); f.res.secrecy = clamp(f.res.secrecy - 6, 0, 100);
      for (const op of Object.values(ctx.S.world.ops)) if (op.fac === n.fac && op.city === n.city) op.known = true;
    }
  });
  // learn what someone is: { what: "all" | "kind" | "goal" | "fac" }
  registerFx("reveal", (ctx, e) => {
    const p = P(ctx); p.known ||= {};
    const k = (p.known[e.n] ||= {});
    const w = e.what || "all";
    if (w === "all" || w === "fac") k.fac = true;
    if (w === "all" || w === "goal") k.goal = true;
    if (w === "all" || w === "kind") k.kind = true;
  });
  // the next fight starts on your terms: +v% damage
  registerFx("edge", (ctx, e) => { P(ctx).edge = { v: e.v ?? 20, until: today(ctx) + (e.days ?? 3) }; });
  // the next check gets +v
  registerFx("checkBonus", (ctx, e) => { P(ctx).flags.checkBonus = (P(ctx).flags.checkBonus || 0) + (e.v ?? 4); });
  // a timed state on the player: { k: "switchOff" | "skipErupt" | "glamoured" | "quiet", days }
  registerFx("state", (ctx, e) => { P(ctx).flags[e.k] = today(ctx) + (e.days ?? 3); });
  // nudge a district: { k: "pros" | "danger", v, d? (default: here) }
  registerFx("district", (ctx, e) => { const d = D(ctx, e.d || here(ctx).dId); if (d && ["pros", "danger"].includes(e.k)) d[e.k] = clamp(d[e.k] + e.v, 0, 100); });
  // set back every active threat in your city: { v }
  registerFx("slowThreats", (ctx, e) => {
    for (const th of Object.values(ctx.S.world.threats)) if (th.active && th.city === P(ctx).city) th.stage = clamp(th.stage - (e.v ?? 8), 0, 100);
  });
  // every move a faction is making in your city becomes something you know about (and can join, warn or sabotage)
  registerFx("learnOps", (ctx, e) => {
    const p = P(ctx); if (!e.f) return;
    p.knownOps ||= [];
    for (const op of Object.values(ctx.S.world.ops)) if (op.fac === e.f && op.city === p.city && !p.knownOps.includes(op.id)) { op.known = true; p.knownOps.push(op.id); }
  });
  // every move every other faction is making in your city
  registerFx("learnOpsAll", (ctx) => {
    const p = P(ctx); p.knownOps ||= [];
    for (const op of Object.values(ctx.S.world.ops)) if (op.city === p.city && op.fac !== p.fac && !p.knownOps.includes(op.id)) { op.known = true; p.knownOps.push(op.id); }
  });
  // see what happened here lately: the district's last few chronicle entries go into your journal
  registerFx("replay", (ctx, e) => {
    const d = here(ctx).dId;
    const evs = ctx.S.world.chronicle.filter((x) => x.d && x.d.split("/")[0] === d).slice(-(e.v ?? 3));
    for (const x of evs) journal(ctx, `You see it again: ${x.text}`, "");
    if (!evs.length) journal(ctx, "Nothing here worth remembering. Not lately.", "");
  });
  // bind several people present at once: { t, max, kinds }
  registerFx("bindHere", (ctx, e) => {
    const p = P(ctx);
    const ns = presentAt(ctx, p.loc, ctx.S.time.slot).filter((n) => active(n) && !p.bonds[n.id] && !n.leader && (!e.kinds || e.kinds.includes(n.kind))).slice(0, e.max ?? 2);
    for (const n of ns) { p.bonds[n.id] = { t: e.t, since: today(ctx) }; remember(ctx, n, 12, "Something about that night"); }
  });
  // learn what everyone here is: { notKind }
  registerFx("revealHere", (ctx, e) => {
    const p = P(ctx); p.known ||= {};
    for (const n of presentAt(ctx, p.loc, ctx.S.time.slot)) if (!e.notKind || !e.notKind.includes(n.kind)) (p.known[n.id] ||= {}).kind = true;
  });
  // the dead tell you who killed them
  registerFx("accuse", (ctx, e) => {
    const n = N(ctx, e.n), k = n?.killer && n.killer !== "you" ? N(ctx, n.killer) : null;
    const p = P(ctx); p.known ||= {};
    if (k) { p.known[k.id] = { fac: true, goal: true, kind: true }; journal(ctx, `${n.name} shows you who did it: ${k.name}${k.fac ? `, of ${facName(ctx, k.fac)}` : ""}.`, ""); }
    else journal(ctx, n?.killer === "you" ? `${n.name} only stares at you. You know why.` : `${n?.name || "They"} can't tell you. They never saw it coming.`, "");
  });
  // a dead NPC is found, or laid to rest (their story, not their body)
  registerFx("lay", (ctx, e) => { const n = N(ctx, e.n); if (n && n.status === "dead") n.laid = true; });
}

/** is a timed state (set with the "state" effect) still running? */
export const inState = (ctx, k) => (P(ctx).flags[k] || 0) >= today(ctx);
