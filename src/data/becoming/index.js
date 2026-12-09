// The Becoming, assembled. Every kind's two old paths and every lineage's path
// become Aspects of four steps (the first step holds the old first two nodes),
// each kind adds new Aspects of its own, and everything gets the Currents that
// feed it, the attribute it grows and the prices it's likely to take.
//
// Aspect: { id, kind, lineage?, n, d, icon, cur: [2 Currents], stat, pay: [price ids],
//           steps: [{ n, d, parts: [nodes] } x4] }
// Node (a "part"): see data/origins/index.js. Price: see natures.js.
// Confluence: { id, kind, a: [aspect, aspect], n, d, icon, ...node fields }

import { PATHS, ABILITIES } from "../origins/index.js";
import { CURRENTS, NATURES, GENERIC_PRICES, RESTRICTIONS } from "./natures.js";
import { VAMPIRE_B } from "./vampire.js";
import { PRACTITIONER_B } from "./practitioner.js";
import { MORTAL_B } from "./mortal.js";
import { WEREWOLF_B } from "./werewolf.js";
import { FAE_B } from "./fae.js";
import { INFERNAL_B } from "./infernal.js";
import { CELESTIAL_B } from "./celestial.js";
import { DEAD_B } from "./dead.js";
import { RAVENOUS_B } from "./ravenous.js";
import { SKINCHANGER_B } from "./skinchanger.js";
import { SPIRITKIN_B } from "./spiritkin.js";
import { BELIEVED_B } from "./believed.js";
import { MYTHBORN_B } from "./mythborn.js";
import { CROSSING_B } from "./crossing.js";

const FILES = [VAMPIRE_B, PRACTITIONER_B, MORTAL_B, WEREWOLF_B, FAE_B, INFERNAL_B, CELESTIAL_B, DEAD_B, RAVENOUS_B, SKINCHANGER_B, SPIRITKIN_B, BELIEVED_B, MYTHBORN_B, CROSSING_B];
// every kind has its own Becoming now
for (const k of Object.keys(PATHS)) if (!FILES.some((f) => f.kind === k)) throw new Error(`no Becoming written for ${k}`);
const STAT_IDS = ["str", "spd", "wil", "wit", "cha", "end"];

export const ASPECTS = {};
export const PRICES = {};
export const CONFLUENCES = {};
/** per kind: { kindAspects: [ids], lineageAspect: { l: id }, prices: [ids], confluences: [ids] } */
export const BECOMING = {};

for (const [id, pr] of Object.entries(GENERIC_PRICES)) PRICES[id] = { id, generic: true, ...pr };

/** the two most-wanted Currents of a nature, for Aspects nobody has written meta for yet */
const topCur = (k) => Object.entries(NATURES[k].hunger || { ties: 1, word: 1 }).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => c);

// Path nodes wrote resistances as fractions (0.15); the engine reads percent (15), as items and traits do.
const pctOf = (o) => (o ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v > 0 && v < 1 ? Math.round(v * 100) : v])) : o);
const norm = (n) => (n.resist || n.bonus?.resist ? { ...n, resist: pctOf(n.resist), bonus: n.bonus && { ...n.bonus, resist: pctOf(n.bonus.resist) } } : n);

function fromPath(pa, meta, kind, lineage) {
  const [a, b, c, d, e] = pa.nodes.map(norm);
  return {
    id: pa.id, kind, lineage: lineage || null, n: pa.n, d: pa.d, icon: pa.icon,
    cur: meta?.cur || topCur(kind), stat: meta?.stat || null, pay: meta?.pay || [],
    steps: [
      { n: a.n, d: `${a.d} ${b.d}`, parts: [a, b] },
      { n: c.n, d: c.d, parts: [c] },
      { n: d.n, d: d.d, parts: [d] },
      { n: e.n, d: e.d, parts: [e] },
    ],
  };
}
function fromNew(id, A, kind) {
  return { id, kind, lineage: null, n: A.n, d: A.d, icon: A.icon, cur: A.cur, stat: A.stat, pay: A.pay || [], steps: A.steps.map((s) => ({ n: s.n, d: s.d, parts: [norm(s)] })) };
}

const byKind = Object.fromEntries(FILES.map((f) => [f.kind, f]));
for (const [k, O] of Object.entries(PATHS)) {
  const B = byKind[k] || {};
  const kindAspects = [];
  for (const pa of O.kind) { ASPECTS[pa.id] = fromPath(pa, B.paths?.[pa.id], k); kindAspects.push(pa.id); }
  for (const [id, A] of Object.entries(B.aspects || {})) { ASPECTS[id] = fromNew(id, A, k); kindAspects.push(id); }
  const lineageAspect = {};
  for (const [l, pa] of Object.entries(O.lineages)) { ASPECTS[pa.id] = fromPath(pa, B.lineages?.[l], k, l); lineageAspect[l] = pa.id; }
  const prices = [];
  for (const [id, pr] of Object.entries(B.prices || {})) {
    if (PRICES[id]) throw new Error(`duplicate price id "${id}"`);
    PRICES[id] = { id, kind: k, ...norm(pr) }; prices.push(id);
  }
  const confluences = [];
  for (const c of B.confluences || []) {
    if (CONFLUENCES[c.id]) throw new Error(`duplicate confluence id "${c.id}"`);
    CONFLUENCES[c.id] = { kind: k, ...norm(c) }; confluences.push(c.id);
  }
  for (const [id, a] of Object.entries(B.abilities || {})) {
    if (ABILITIES[id]) throw new Error(`duplicate ability id "${id}"`);
    ABILITIES[id] = { id, kind: k, ...a };
  }
  BECOMING[k] = { kindAspects, lineageAspect, prices, confluences };
}

// ---------------- checks ----------------
for (const A of Object.values(ASPECTS)) {
  if (A.cur.length !== 2 || A.cur.some((c) => !CURRENTS[c])) throw new Error(`aspect ${A.id}: needs two known Currents`);
  if (A.stat && !STAT_IDS.includes(A.stat)) throw new Error(`aspect ${A.id}: unknown stat ${A.stat}`);
  if (A.steps.length !== 4) throw new Error(`aspect ${A.id}: needs four steps`);
  for (const id of A.pay) if (!PRICES[id]) throw new Error(`aspect ${A.id}: unknown price ${id}`);
  for (const s of A.steps) for (const pt of s.parts) if (pt.ability && !ABILITIES[pt.ability]) throw new Error(`aspect ${A.id}: unknown ability ${pt.ability}`);
}
for (const c of Object.values(CONFLUENCES)) {
  for (const a of c.a) if (!ASPECTS[a]) throw new Error(`confluence ${c.id}: unknown aspect ${a}`);
  if (c.ability && !ABILITIES[c.ability]) throw new Error(`confluence ${c.id}: unknown ability ${c.ability}`);
}
for (const pr of Object.values(PRICES)) for (const f of pr.flags || []) if (!RESTRICTIONS[f]) throw new Error(`price ${pr.id}: unknown restriction ${f}`);

export { CURRENTS, CURRENT_IDS, NATURES, LIVED, AXES, AXIS_TEXT, POLES, GROOVE, RESTRICTIONS } from "./natures.js";
