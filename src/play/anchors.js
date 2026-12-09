// Anchors: your power is held in the world. The people bound to you, the ones
// you made, the ground you've marked, your havens, and the stories told about
// you all lend strength to the abilities that draw on them. The world can see
// that too: when you're notorious enough, those who hate you send a crew to
// break one of them (a "sever" operation), and you hear about it first.

import { N, D, active, today, facName, dName } from "../sim/util.js";
import { clearMark, MARK_TYPES } from "../sim/marks.js";
import { killNPC } from "../sim/npcs.js";
import { startOp } from "../sim/operations.js";
import { nextId } from "../core/state.js";
import { registerFx } from "../core/fx.js";
import { P, journal, standing, remember, hasFlag } from "./character.js";
import { BOND_TYPES } from "./abilities.js";

/** what each kind's abilities draw on, when an ability doesn't say */
export const DRAWS = {
  vampire: ["bond", "childe"], werewolf: ["mark", "bond"], fae: ["bond", "telling"], practitioner: ["mark", "haven"],
  infernal: ["bond", "telling"], celestial: ["mark", "telling"], dead: ["mark", "haven"], ravenous: ["mark", "childe"],
  skinchanger: ["haven", "bond"], spiritkin: ["mark", "telling"], believed: ["bond", "mark", "telling"], mythborn: ["haven", "telling"],
  mortal: ["bond", "haven"], crossing: ["bond", "mark"],
};
export const ANCHOR_TYPES = {
  bond: { n: "Bond", pl: "Bonds", icon: "linked-rings", w: "the people bound to you" },
  childe: { n: "Made by you", pl: "Made by you", icon: "family-tree", w: "the ones you made" },
  mark: { n: "Mark", pl: "Marks", icon: "magic-shield", w: "ground you've marked" },
  haven: { n: "Haven", pl: "Havens", icon: "house-keys", w: "your havens" },
  telling: { n: "Telling", pl: "Tellings", icon: "talk", w: "the stories told about you" },
};
const PER = 0.08, CAP = 1.6;

/** every anchor you hold right now */
export function anchorsOf(ctx) {
  const p = P(ctx), out = [];
  for (const [id, b] of Object.entries(p.bonds || {})) {
    const n = N(ctx, id);
    if (!active(n)) continue;
    const T = BOND_TYPES[b.t] || { n: b.t, icon: "linked-rings" };
    out.push({ id: `bond:${id}`, type: "bond", n: n.name, what: T.n, icon: T.icon, d: n.home, city: n.city, npc: id });
  }
  for (const n of Object.values(ctx.S.world.npcs)) {
    if (n.sire !== "you" || !active(n)) continue;
    out.push({ id: `childe:${n.id}`, type: "childe", n: n.name, what: "Made by you", icon: "family-tree", d: n.home, city: n.city, npc: n.id });
  }
  for (const [key, m] of Object.entries(ctx.S.world.marks || {})) {
    if (m.by !== "you" || m.until < today(ctx)) continue;
    const dId = m.at.split("/")[0], T = MARK_TYPES[m.t] || { n: m.t, icon: "magic-shield" };
    out.push({ id: `mark:${key}`, type: "mark", n: `${T.n}: ${dName(ctx, dId)}`, what: T.n, icon: T.icon, d: dId, city: D(ctx, dId)?.city || dId.split(".")[0], key });
  }
  for (const loc of Object.keys(p.havens || {})) {
    const dId = loc.split("/")[0], pl = D(ctx, dId)?.places.find((x) => `${dId}/${x.id}` === loc);
    out.push({ id: `haven:${loc}`, type: "haven", n: pl?.n || "A haven", what: "Haven", icon: "house-keys", d: dId, city: D(ctx, dId)?.city || dId.split(".")[0], loc });
  }
  for (const r of tellingsOf(ctx)) out.push({ id: `telling:${r.id}`, type: "telling", n: r.text, what: "Telling", icon: "talk", d: r.d, city: r.city, rumor: r.id });
  return out;
}
export const tellingsOf = (ctx, city = null) => (ctx.S.world.rumors || []).filter((r) => r.about === "you" && r.heat > 0 && (!city || r.city === city));

/** what an ability draws on */
export function drawsOf(ctx, a) {
  if (a.draws) return a.draws;
  const k = a.kind || P(ctx).kind;
  return DRAWS[k] || DRAWS.mortal;
}
/** how much stronger your anchors make it: 1 + 8% per anchor it draws on, at most 1.6 */
export function potency(ctx, a) {
  const dr = new Set(drawsOf(ctx, a));
  const n = anchorsOf(ctx).filter((x) => dr.has(x.type) && (x.type === "telling" || x.city === P(ctx).city || x.type === "childe")).length;
  return Math.min(CAP, 1 + PER * n);
}
export const potencyCount = (ctx, a) => { const dr = new Set(drawsOf(ctx, a)); return anchorsOf(ctx).filter((x) => dr.has(x.type)).length; };

// ---------------- Tellings: stories about you ----------------
/** a story about you starts going round this city */
export function tell(ctx, text, heat = 14) {
  const p = P(ctx);
  if (p.beyond) return null;
  const d = p.loc.split("/")[0];
  const r = { id: nextId(ctx.S, "r"), day: today(ctx), city: p.city, d, ev: null, t: "telling", about: "you", text, rel: 0.7, true: true, heat, facs: [], npcs: [], major: false, data: null };
  ctx.S.world.rumors.push(r);
  return r;
}

/** how much the city's hostile powers know and care about you (0..100) */
export function notoriety(ctx) {
  const p = P(ctx);
  const tales = tellingsOf(ctx, p.city).reduce((s, r) => s + r.heat, 0) / 3;
  const hate = ctx.data.FACTION_IDS.reduce((s, f) => s + Math.max(0, -standing(ctx, f)), 0) / 4;
  const loud = (p.stats.strainCaused || 0) / 10;
  const marked = hasFlag(ctx, "hunted") ? 15 : 0; // a price paid: the wrong people notice you sooner
  return Math.max(0, Math.min(100, Math.round(tales + hate + loud + marked)));
}

// ---------------- the world comes for them ----------------
const SEVER_WEIGHT = { bond: 3, mark: 3, childe: 1, haven: 1 };
/** who'd go after your anchors: factions that hate you, and the hunters when you're loud enough */
function enemiesOf(ctx) {
  const p = P(ctx), nt = notoriety(ctx), D_ = ctx.data.FACTIONS;
  return ctx.data.FACTION_IDS.filter((f) => f !== p.fac && ctx.S.world.factions[f]?.alive
    && (standing(ctx, f) <= -15 || (p.kind !== "mortal" && D_[f].bloc === "watch" && nt >= 35) || (f === "freeblood" && Object.values(p.bonds || {}).some((b) => b.t === "thrall") && nt >= 20)));
}
const severOps = (ctx) => Object.values(ctx.S.world.ops).filter((o) => o.type === "sever");

/** weekly: maybe someone moves against one of your anchors */
export function anchorsWeek(ctx) {
  const p = P(ctx);
  if (!p || p.dead || p.beyond) return;
  const nt = notoriety(ctx);
  if (nt < 15 || severOps(ctx).length) return;
  if (!ctx.rng.chance(Math.min(0.45, nt / 160))) return;
  const targets = anchorsOf(ctx).filter((a) => a.type !== "telling" && a.city === p.city && a.d);
  if (!targets.length) return;
  const foes = enemiesOf(ctx).filter((f) => Object.values(ctx.S.world.npcs).some((n) => n.fac === f && n.city === p.city && n.status === "ok" && !n.op));
  if (!foes.length) return;
  const f = ctx.rng.pick(foes);
  const a = ctx.rng.wpick(targets.map((x) => [x, SEVER_WEIGHT[x.type] || 1]));
  const op = startOp(ctx, f, p.city, { type: "sever", d: a.d, target: `anchor:${a.id}` });
  if (!op) return;
  op.anchor = a.id; op.anchorName = a.n; op.anchorPerson = !!a.npc; op.def = defenseOf(ctx, a);
  op.known = true; (p.knownOps ||= []).push(op.id);
  journal(ctx, `Someone's asking questions about <b>${a.n}</b>. ${facName(ctx, f)} mean to take ${a.npc ? "them" : "it"} from you, in ${dName(ctx, a.d)}, within the week. Go there if you want to stop them.`, "bad");
  ctx.bus.emit("severStart", op);
}
/** how hard an anchor is to break */
function defenseOf(ctx, a) {
  if (a.npc) return 5 + (N(ctx, a.npc)?.might || 1) * 1.5;
  if (a.type === "haven") return 10;
  return 7;
}

/** a crew got through: the anchor is gone */
export function loseAnchor(ctx, id, by) {
  const p = P(ctx), [type, ...rest] = id.split(":"), key = rest.join(":");
  if (type === "bond") {
    const n = N(ctx, key);
    delete p.bonds[key];
    if (n) remember(ctx, n, -15, `${facName(ctx, by)} got to them`);
  } else if (type === "childe") {
    const n = N(ctx, key);
    if (active(n)) killNPC(ctx, n, `was hunted down by ${facName(ctx, by)}`, null, { byFac: by });
  } else if (type === "mark") {
    const m = ctx.S.world.marks[key];
    if (m) clearMark(ctx, m.t, m.at);
  } else if (type === "haven") {
    delete p.havens[key];
  }
  ctx.bus.emit("anchorLost", { id, by });
}

function onSeverEnd(ctx, op, ok, aborted) {
  if (op.type !== "sever" || !P(ctx) || aborted) return;
  const by = op.fac, name = op.anchorName || "something of yours";
  if (ok) {
    loseAnchor(ctx, op.anchor, by);
    const lost = op.anchor.startsWith("childe:") ? "and now they're dead" : op.anchorPerson ? "and they aren't yours anymore" : "and it's gone";
    journal(ctx, `Too late. ${facName(ctx, by)} came for <b>${name}</b>, ${lost}. Whatever drew on ${op.anchorPerson ? "them" : "it"} is weaker now.`, "bad");
  } else {
    journal(ctx, `${facName(ctx, by)} came for <b>${name}</b> and went away with nothing.${op.you === "defend" ? " You were there." : ""}`, "good");
  }
}

// beaten while defending it: they get their way
registerFx("severBoost", (ctx, e) => { const o = ctx.S.world.ops[e.op]; if (o) { o.boost = 3; o.you = null; } });

export function registerAnchors(ctx) {
  ctx.bus.on("week", () => anchorsWeek(ctx), 61);
  // the things people can't stop talking about
  ctx.bus.on("eruption", () => { if (P(ctx) && ctx.rng.chance(0.7)) tell(ctx, `Something happened in ${dName(ctx, P(ctx).loc.split("/")[0])} that nobody can agree on, except that it wasn't natural.`, 16); }, 50);
  ctx.bus.on("combatEnd", (c) => {
    const p = P(ctx);
    if (!p || p.dead || p.beyond || !c?.spec?.lethal) return;
    const gone = c.foes.filter((f) => f.npc && f.gone).map((f) => N(ctx, f.npc)).filter(Boolean);
    if (gone.length && ctx.rng.chance(0.6)) tell(ctx, `${gone[0].name} is dead, and people are saying who did it.`, 14);
  }, 50);
  ctx.bus.on("opEnd", (op, ok, aborted) => onSeverEnd(ctx, op, ok, aborted), 52);
}
