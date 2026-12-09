// Progression paths. Every character walks three: two shared by their kind and
// one that belongs to their lineage (a Crossing walks one kind path from each
// parent instead). Each path has five nodes bought in order with path points,
// one point per level. A node is a mods source (see core/mods.js) and may also
// upgrade a power, grant one, change the kind's meter rules or unlock a world
// ability (play/abilities.js).

import { invalidateMods } from "../core/mods.js";
import { journal } from "./character.js";

export const NODE_COST = [1, 1, 2, 2, 3];
export const NODE_LVL = [1, 1, 6, 10, 14];

const memo = new Map();
/** the paths a lineage walks, in display order */
export function pathsFor(data, lin) {
  if (memo.has(lin)) return memo.get(lin);
  const [k, l] = lin.split(".");
  const out = [];
  if (k === "crossing") {
    for (const pk of data.KINDS.crossing.lineages[l].from) { const pp = data.PATHS[pk]?.kind?.[0]; if (pp) out.push(pp); }
  } else out.push(...(data.PATHS[k]?.kind || []));
  const lp = data.PATHS[k]?.lineages?.[l];
  if (lp) out.push(lp);
  memo.set(lin, out);
  return out;
}
export const pathsOf = (ctx) => pathsFor(ctx.data, ctx.S.player.lin);

/** every node the player has bought, across their paths */
export function boughtNodes(ctx) {
  const p = ctx.S.player;
  if (!p?.paths) return [];
  return pathsOf(ctx).flatMap((pa) => pa.nodes.slice(0, p.paths[pa.id] || 0));
}

/** world abilities unlocked by bought nodes */
export const pathAbilities = (ctx) => boughtNodes(ctx).filter((n) => n.ability).map((n) => n.ability);

export function canBuy(ctx, pid) {
  const p = ctx.S.player;
  const pa = pathsOf(ctx).find((x) => x.id === pid);
  if (!pa) return "That isn't one of your paths.";
  const i = p.paths[pid] || 0;
  if (i >= pa.nodes.length) return "You've walked this path to its end.";
  if (p.lvl < NODE_LVL[i]) return `Needs level ${NODE_LVL[i]}.`;
  if (p.pathPoints < NODE_COST[i]) return `Needs ${NODE_COST[i]} path point${NODE_COST[i] > 1 ? "s" : ""}.`;
  return true;
}

export function buyNode(ctx, pid) {
  const ok = canBuy(ctx, pid);
  if (ok !== true) return { ok: false, text: ok };
  const p = ctx.S.player;
  const pa = pathsOf(ctx).find((x) => x.id === pid);
  const i = p.paths[pid] || 0, node = pa.nodes[i];
  p.pathPoints -= NODE_COST[i];
  p.paths[pid] = i + 1;
  invalidateMods(ctx);
  ctx.bus.emit("pathNode", { path: pid, i, node });
  const text = `${pa.n}: ${node.n}.`;
  journal(ctx, `You walk further down a path. ${text}`, "good");
  return { ok: true, text, node };
}

// ---------------- describing nodes ----------------
const pct = (v) => `${v > 0 ? "+" : "−"}${Math.abs(v)}%`;
const num = (v) => `${v > 0 ? "+" : "−"}${Math.abs(v)}`;
const FLAG_TEXT = {
  anchored: "The moon pulls less", slowhunger: "Hunger builds slower", steadytorment: "Torment builds slower", steadyslip: "Slippage builds slower",
  daywalk: "Sunlight no longer burns", secondlife: "Once, death lets you go", quietpower: "Your powers make no noise", feedclean: "You never kill by accident when you feed",
};
export const flagText = (f) => FLAG_TEXT[f] || f;

/** short lines saying what a node does, for the UI */
export function describeNode(data, node, kt) {
  const out = [];
  for (const [k, v] of Object.entries(node.mods || {})) out.push(`${num(v)} ${data.STATS[k].n}`);
  for (const [k, v] of Object.entries(node.skills || {})) out.push(`${num(v)} ${data.SKILLS[k].n}`);
  if (node.hp) out.push(`${num(node.hp)} health`);
  if (node.def) out.push(`${num(node.def)} defense`);
  const b = node.bonus || {};
  const B = { dmg: "damage", crit: "critical chance", dodge: "dodge", steal: "life drained from blows", heal: "healing", def: "defense", xp: "experience", cash: "money earned" };
  for (const [k, w] of Object.entries(B)) if (b[k]) out.push(`${k === "def" ? num(b[k]) : pct(b[k])} ${w}`);
  for (const [t, v] of Object.entries(b.vs || {})) out.push(`${pct(v)} damage against ${t}`);
  for (const [t, v] of Object.entries(b.dmgT || {})) out.push(`${pct(v)} ${data.DMG[t].n} damage`);
  for (const [t, v] of Object.entries({ ...(b.resist || {}), ...(node.resist || {}) })) out.push(`${pct(-v)} ${data.DMG[t].n} taken`);
  for (const f of node.flags || []) out.push(flagText(f));
  const m = node.meter || {}, nm = kt?.names || { pressure: "Pressure", power: "Power" };
  if (m.pressureDaily) out.push(`${nm.pressure} builds ${Math.abs(m.pressureDaily)}% ${m.pressureDaily < 0 ? "slower" : "faster"}`);
  if (m.powerMax) out.push(`${num(m.powerMax)} most ${nm.power}`);
  if (m.powerDaily) out.push(`${num(m.powerDaily)} ${nm.power} a day`);
  if (m.relief) out.push(`Easing your ${nm.pressure} works ${m.relief}% better`);
  if (node.upgrade) {
    const pw = kt?.powers.find((x) => x.id === node.upgrade.power);
    if (pw) out.push(`${pw.n} grows stronger`);
    else { const any = Object.values(data.KITS).flatMap((K) => [...K.powers, ...Object.values(K.lineages).flatMap((L) => L.powers || [])]).find((x) => x.id === node.upgrade.power); out.push(`New power: ${any?.n || node.upgrade.power}`); }
  }
  if (node.grant) out.push(`New power: ${node.grant.n}`);
  if (node.ability) out.push(`New ability: ${data.ABILITIES[node.ability]?.n || node.ability}`);
  return out;
}
