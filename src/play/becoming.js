// The Becoming: how a character changes. There are no levels.
//
// 1. Deeds leave residue in ten Currents (stir). Your kind's Hunger weighs each
//    Current; the weighted total is your Weight.
// 2. When Weight crosses the next threshold, a Turning is pending. It can only
//    be answered in your nature's place and hour (its Rite), and your nature
//    presses harder every day you leave it.
// 3. A Turning offers Shapings drawn from your Aspects, weighted by what you've
//    been living lately. Each deepens one Aspect a step: a gift, and a price.
//    Refusing banks the Weight; the next one comes sooner and offers more.
// 4. When two Aspects both reach their second step, a hidden Confluence can be
//    offered too.
// Depth is how many Turnings you've taken. p.lvl survives only as the internal
// scale combat, ranks and power gates read (tierOf).

import { invalidateMods } from "../core/mods.js";
import { N, today, active, npcs } from "../sim/util.js";
import { relOf } from "../sim/relations.js";
import { P, kit, journal, meter, remember, maxHP, pmods, opinion } from "./character.js";
import { testAll } from "./effects.js";

export const MAX_STEPS = 4;
/** weighted residue the k-th Turning needs */
export const HUNGER_FLOOR = 0.3;
export const NEED = (k) => Math.round(28 * k ** 1.3);
/** the old level scale, for everything that grows with you */
export const tierOf = (depth) => Math.max(1, Math.round(1 + depth * 1.2));
export const tier = (ctx) => tierOf(P(ctx).depth || 0);
/** the Depth at which something gated at an old level arrives */
export const depthFor = (lvl) => Math.max(0, Math.ceil(((lvl || 1) - 1) / 1.2));
const r1 = (v) => Math.round(v * 10) / 10;

// ---------------- natures ----------------
const natMemo = new Map();
/** hunger (every Current), rites, the Turning's first line and groove adjectives for a lineage */
export function natureFor(data, lin) {
  if (natMemo.has(lin)) return natMemo.get(lin);
  const [k, l] = lin.split(".");
  const base = data.NATURES[k];
  let hunger = base.hunger || {}, rites = [base.rite];
  if (k === "crossing") {
    const from = data.KINDS.crossing.lineages[l].from;
    hunger = {};
    for (const pk of from) for (const [c, v] of Object.entries(data.NATURES[pk].hunger)) hunger[c] = (hunger[c] || 0) + v / from.length;
    rites = from.map((pk) => data.NATURES[pk].rite);
  }
  const H = {};
  // nothing you do leaves you quite untouched: every Current moves you at least a little
  for (const c of data.CURRENT_IDS) H[c] = r1(Math.max(HUNGER_FLOOR, hunger[c] ?? HUNGER_FLOOR) * 100) / 100;
  const adj = {};
  for (const [pole, P_] of Object.entries(data.POLES)) adj[pole] = base.adj?.[pole] || P_.n;
  const out = { kind: k, hunger: H, rites, open: base.open, adj };
  natMemo.set(lin, out);
  return out;
}
export const natureOf = (ctx) => natureFor(ctx.data, P(ctx).lin);

// ---------------- aspects ----------------
const aspMemo = new Map();
/** the Aspects a lineage can grow, in display order: the kind's, then the lineage's own */
export function aspectsFor(data, lin) {
  if (aspMemo.has(lin)) return aspMemo.get(lin);
  const [k, l] = lin.split(".");
  const ids = [];
  if (k === "crossing") for (const pk of data.KINDS.crossing.lineages[l].from) { const a = data.BECOMING[pk]?.kindAspects[0]; if (a) ids.push(a); }
  ids.push(...(data.BECOMING[k]?.kindAspects || []));
  const la = data.BECOMING[k]?.lineageAspect[l];
  if (la) ids.push(la);
  const out = ids.map((id) => data.ASPECTS[id]);
  aspMemo.set(lin, out);
  return out;
}
export const aspectsOf = (ctx) => aspectsFor(ctx.data, P(ctx).lin);
export const stepsIn = (ctx, id) => P(ctx).aspects?.[id] || 0;

/** prices your nature tends to charge (a Crossing: both parents' and its own) */
function kindPrices(ctx) {
  const [k, l] = P(ctx).lin.split(".");
  const kinds = k === "crossing" ? [k, ...ctx.data.KINDS.crossing.lineages[l].from] : [k];
  return kinds.flatMap((x) => ctx.data.BECOMING[x]?.prices || []);
}
export function confluencesFor(data, lin) {
  const mine = new Set(aspectsFor(data, lin).map((a) => a.id));
  return Object.values(data.CONFLUENCES).filter((c) => c.a.every((a) => mine.has(a)));
}
export const confluencesOf = (ctx) => confluencesFor(ctx.data, P(ctx).lin);
/** Confluences you could be offered at your next Turning */
export const openConfluences = (ctx) => confluencesOf(ctx).filter((c) => !P(ctx).confl.includes(c.id) && c.a.every((a) => stepsIn(ctx, a) >= 2));
/** Confluences one step away (the Turning hints at these) */
export const nearConfluences = (ctx) => confluencesOf(ctx).filter((c) => !P(ctx).confl.includes(c.id) && c.a.reduce((s, a) => s + Math.max(0, 2 - stepsIn(ctx, a)), 0) === 1);

// ---------------- what you hold ----------------
const priceSource = (pr) => pr && { mods: pr.mods, skills: pr.skills, hp: pr.hp, bonus: pr.bonus, meter: pr.meter, flags: pr.flags, weak: pr.weak, resist: pr.resist };
/** every gift and price you carry, as mods sources (core/mods.js) */
export function heldParts(ctx) {
  const p = P(ctx); if (!p?.aspects) return [];
  const out = [];
  for (const a of aspectsOf(ctx)) {
    const k = p.aspects[a.id] || 0;
    for (let i = 0; i < k; i++) {
      out.push(...a.steps[i].parts);
      if (a.stat && (i === 0 || i === 2)) out.push({ mods: { [a.stat]: 1 } });
    }
  }
  for (const id of p.confl || []) out.push(ctx.data.CONFLUENCES[id]);
  for (const id of p.prices || []) out.push(priceSource(ctx.data.PRICES[id]));
  // every second Turning, the core of your nature deepens
  const core = Math.floor((p.depth || 0) / 2);
  if (core) out.push({ mods: { [kit(ctx).main]: core } });
  return out.filter(Boolean);
}
/** world abilities your Aspects and Confluences have taught you */
export const heldAbilities = (ctx) => heldParts(ctx).filter((n) => n.ability).map((n) => n.ability);

// ---------------- residue ----------------
/** "blood" | ["blood", "ruin"] | { blood: 2, ruin: 1 } -> shares summing to 1 */
export function shares(cur) {
  let o = cur;
  if (!o) o = { ties: 1, lore: 1 };
  else if (typeof o === "string") o = { [o]: 1 };
  else if (Array.isArray(o)) o = Object.fromEntries(o.map((c) => [c, 1]));
  const t = Object.values(o).reduce((s, v) => s + Math.max(0, v), 0) || 1;
  const out = {};
  for (const [c, v] of Object.entries(o)) if (v > 0) out[c] = v / t;
  return out;
}

/** what the other effects in an outcome say about the deed */
export function inferCurrents(list) {
  const out = {};
  const add = (c, v = 1) => { out[c] = (out[c] || 0) + v; };
  for (const e of list || []) {
    switch (e?.fx) {
      case "kill": add("blood"); add("ruin", 0.6); break;
      case "wound": case "fightNPC": add("blood", 0.7); break;
      case "meter": if (e.k === "moral") add(e.v > 0 ? "ward" : "ruin"); else if (e.k === "pressure" && e.v < 0) add("appetite", 0.4); else if (e.k === "power" && e.v > 0) add("wild", 0.3); break;
      case "strain": add(e.v > 0 ? "spectacle" : "veil"); break;
      case "opinion": add(e.v >= 0 ? "ties" : "ruin", 0.6); break;
      case "bond": case "bind": case "party": case "turn": add("ties"); break;
      case "money": if (e.v > 0) add("appetite", 0.4); break;
      case "item": add("appetite", 0.3); break;
      case "standing": case "joinFaction": case "trialPass": add("word", 0.8); break;
      case "reveal": case "lore": case "threatLore": case "learnOps": case "openCase": case "replay": add("lore"); break;
      case "mark": add(e.t === "territory" ? "wild" : "ward", 0.8); break;
      case "slowThreats": case "district": add("ward"); break;
      case "rumor": add("spectacle", 0.6); break;
      case "control": add("blood", 0.5); add("word", 0.3); break;
      default: break;
    }
  }
  return Object.keys(out).length ? out : null;
}

/** a deed: residue n, split across the Currents it fed. Returns the Weight it added. */
export function stir(ctx, n, cur = null) {
  const p = P(ctx);
  if (!p || p.dead || !(n > 0) || !p.cur) return 0;
  const sh = shares(cur);
  const v = n * (1 + (pmods(ctx).xp || 0) / 100);
  const H = natureOf(ctx).hunger;
  let w = 0;
  for (const [c, s] of Object.entries(sh)) {
    p.cur[c] = r1((p.cur[c] || 0) + v * s);
    p.flow[c] = r1((p.flow[c] || 0) + v * s);
    w += v * s * (H[c] ?? HUNGER_FLOOR);
  }
  p.weight = r1(p.weight + w);
  ctx.bus.emit("stir", { cur: sh, v, w });
  checkPending(ctx);
  return Math.round(w);
}
/** the Current you've fed most since your last Turning */
export function dominant(flow) {
  const e = Object.entries(flow || {}).sort((a, b) => b[1] - a[1])[0];
  return e && e[1] > 0 ? e[0] : null;
}

// ---------------- turnings ----------------
export const need = (ctx) => NEED((P(ctx).depth || 0) + 1);
/** is there anything left in you to change? */
export function canGrow(ctx) {
  return aspectsOf(ctx).some((a) => stepsIn(ctx, a.id) < MAX_STEPS) || openConfluences(ctx).length > 0;
}
export function checkPending(ctx) {
  const p = P(ctx);
  if (!p || p.dead || p.turning || p.weight < need(ctx) || (p.turnQuiet || 0) > today(ctx) || !canGrow(ctx)) return false;
  p.turning = { since: today(ctx) };
  journal(ctx, `Something in you has started to turn. It wants ${riteWhere(ctx)}.`, "warn");
  ctx.bus.emit("turningPending");
  return true;
}
export const riteWhere = (ctx) => natureOf(ctx).rites.map((r) => r.where).join(", or ");
export const riteOk = (ctx) => !P(ctx).beyond && natureOf(ctx).rites.some((r) => testAll(ctx, r.test, {}));
export const turningReady = (ctx) => !!P(ctx).turning && riteOk(ctx);
const TIMELY = new Set(["night", "day", "slot", "moonLit"]);
/** places in your city where the rite's place conditions hold (the hour may still be wrong) */
export function riteSpots(ctx) {
  const p = P(ctx); if (p.beyond) return [];
  const was = p.loc, out = [];
  const placeOnly = (conds) => conds.filter((c) => !TIMELY.has(c.q));
  try {
    for (const d of ctx.S.world.cities[p.city].districts) for (const pl of ctx.S.world.districts[d].places) {
      p.loc = `${d}/${pl.id}`;
      if (natureOf(ctx).rites.some((r) => testAll(ctx, placeOnly(r.test), {}))) out.push(p.loc);
    }
  } finally { p.loc = was; }
  return out;
}

/** once a day: an unanswered Turning presses on you; a quiet spell ends */
function becomingDay(ctx) {
  const p = P(ctx); if (!p || p.dead || !p.cur) return;
  if (p.turning) {
    const waited = today(ctx) - p.turning.since;
    meter(ctx, "pressure", 1 + Math.min(3, Math.floor(waited / 6)));
    if (waited > 0 && waited % 7 === 0) journal(ctx, `The Turning is still waiting for you. It wants ${riteWhere(ctx)}.`, "warn");
  } else checkPending(ctx);
}
export function registerBecoming(ctx) {
  ctx.bus.on("day", () => becomingDay(ctx), 72);
}

// ---------------- offers ----------------
/** pick a price for one Shaping: the Aspect's own first, then the kind's, then anyone's */
function rollPrice(ctx, pay, used) {
  const p = P(ctx), PR = ctx.data.PRICES, have = new Set(p.prices);
  const free = (id) => PR[id] && !used.has(id) && (!have.has(id) || PR[id].stack);
  const kp = kindPrices(ctx);
  const opts = [
    ...pay.filter(free).map((id) => [id, 6]),
    ...kp.filter((id) => free(id) && !pay.includes(id)).map((id) => [id, 2]),
    ...Object.keys(PR).filter((id) => PR[id].generic && free(id)).map((id) => [id, 1]),
  ];
  const id = ctx.rng.wpick(opts) || "g_pull";
  used.add(id);
  return id;
}

/** the Shapings a Turning offers: Aspects weighted by the Currents you've fed lately, plus any Confluence */
export function buildOffers(ctx) {
  const p = P(ctx);
  const tot = Object.values(p.flow).reduce((s, v) => s + v, 0) || 1;
  const open = aspectsOf(ctx).filter((a) => stepsIn(ctx, a.id) < MAX_STEPS);
  const n = Math.min(open.length, 3 + Math.min(2, p.refused || 0));
  // what you've lived lately pulls hardest; an Aspect already deep in you is a little slower to offer more
  const pool = open.map((a) => [a, (0.35 + a.cur.reduce((s, c) => s + (p.flow[c] || 0) / tot, 0) * 4) * (1 - 0.15 * stepsIn(ctx, a.id))]);
  const picks = [];
  while (picks.length < n && pool.length) {
    const a = ctx.rng.wpick(pool);
    picks.push(a);
    pool.splice(pool.findIndex((x) => x[0] === a), 1);
  }
  const used = new Set();
  const offers = picks.map((a) => ({ a: a.id, step: stepsIn(ctx, a.id), price: rollPrice(ctx, a.pay, used) }));
  const conf = openConfluences(ctx)[0];
  if (conf) offers.push({ conf: conf.id, price: rollPrice(ctx, [], used) });
  return offers;
}

/** how much of an Aspect's pull comes from what you've lived lately (0-1), for showing on a card */
export function pullOf(ctx, a) {
  const p = P(ctx), tot = Object.values(p.flow).reduce((s, v) => s + v, 0) || 1;
  return Math.min(1, a.cur.reduce((s, c) => s + (p.flow[c] || 0) / tot, 0));
}

/** the person your recent life has been most about, for the scene */
function tiedPerson(ctx) {
  const p = P(ctx);
  const bonds = Object.entries(p.bonds || {}).map(([id, b]) => [N(ctx, id), b.since]).filter(([n]) => active(n)).sort((a, b) => b[1] - a[1]);
  if (bonds[0]) return bonds[0][0];
  const made = npcs(ctx, (n) => n.sire === "you" && active(n)).sort((a, b) => (b.turned || 0) - (a.turned || 0))[0];
  if (made) return made;
  if (p.spouse && active(N(ctx, p.spouse))) return N(ctx, p.spouse);
  return npcs(ctx, (n) => active(n) && n.city === p.city && opinion(n) >= 40).sort((a, b) => opinion(b) - opinion(a))[0] || null;
}

/** what any Turning taken now adds besides its Shaping: every second one deepens your core */
function coreLine(ctx) {
  const p = P(ctx);
  return (p.depth + 1) % 2 === 0 ? [`+1 ${ctx.data.STATS[kit(ctx).main].n} (your nature deepens)`] : [];
}
function choiceFor(ctx, o, i) {
  const D = ctx.data, kt = kit(ctx), pr = D.PRICES[o.price];
  const price = { id: pr.id, n: pr.n, d: pr.d, lines: describePart(D, pr, kt) };
  if (o.conf) {
    const c = D.CONFLUENCES[o.conf];
    return { i, ok: true, conf: true, t: c.n, aspect: "A Confluence", icon: c.icon, d: c.d, gift: [...describePart(D, c, kt), ...coreLine(ctx)], price };
  }
  const a = D.ASPECTS[o.a], s = a.steps[o.step];
  return { i, ok: true, t: `${a.n}: ${s.n}`, aspect: a.n, step: o.step + 1, icon: a.icon, d: s.d, gift: [...stepLines(D, a, o.step, kt), ...coreLine(ctx)], price, pull: Math.round(pullOf(ctx, a) * 100) };
}

/** open the Turning scene (the rite must be met) */
export function openTurning(ctx) {
  const p = P(ctx);
  if (!turningReady(ctx) || ctx.S.story || ctx.S.combat) return null;
  const nat = natureOf(ctx), D = ctx.data;
  const offers = buildOffers(ctx);
  const dom = dominant(p.flow), who = tiedPerson(ctx);
  const near = nearConfluences(ctx);
  for (const c of near) if (!p.hints.includes(c.id)) p.hints.push(c.id);
  const hint = near.length ? " Two parts of you are leaning toward each other, close enough to touch." : "";
  const text = `<p>${nat.open}</p><p>${dom ? D.LIVED[dom] : "You've barely lived since the last time."}${who ? ` You think of ${who.name}.` : ""}${hint}</p><p>It wants to change you. You can choose how. You can't choose for it to be free.</p>`;
  ctx.S.story = {
    id: "turning", turning: true, title: p.depth ? `The ${ordinal(p.depth + 1)} Turning` : "The First Turning", text, scope: who ? { who: who.id } : {},
    offers, choices: [...offers.map((o, i) => choiceFor(ctx, o, i)), { i: offers.length, ok: true, refuse: true, t: "Refuse it. Not yet." }],
    result: null, done: false,
  };
  ctx.bus.emit("storyOpen", ctx.S.story);
  return ctx.S.story;
}
const ORD = ["", "First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth", "Thirteenth", "Fourteenth", "Fifteenth", "Sixteenth", "Seventeenth", "Eighteenth", "Nineteenth", "Twentieth"];
const ordinal = (n) => ORD[n] || `${n}th`;

/** a choice in the Turning scene */
export function chooseTurning(ctx, i) {
  const st = ctx.S.story;
  if (!st?.turning || st.done) return st;
  const c = st.choices.find((x) => x.i === i);
  if (!c) return st;
  st.result = c.refuse ? refuseTurning(ctx) : takeShaping(ctx, st.offers[i]);
  st.done = true;
  ctx.bus.emit("storyChoose", st, i);
  return st;
}

export function refuseTurning(ctx) {
  const p = P(ctx);
  p.turning = null;
  p.refused = (p.refused || 0) + 1;
  p.turnQuiet = today(ctx) + 3;
  meter(ctx, "pressure", -15);
  journal(ctx, "You refuse to turn. It goes quiet, for now. It will be back sooner, with more to offer.", "");
  ctx.bus.emit("turningRefused", p.refused);
  return "You hold yourself together until it passes. It'll be back in a few days, and it'll have more to show you.";
}

/** take one Shaping (or Confluence): the gift, the price, one Depth deeper */
export function takeShaping(ctx, o) {
  const p = P(ctx), D = ctx.data;
  const was = need(ctx);
  let name, lines;
  if (o.conf) {
    const c = D.CONFLUENCES[o.conf];
    p.confl.push(o.conf); name = c.n; lines = describePart(D, c, kit(ctx));
  } else {
    const a = D.ASPECTS[o.a];
    p.aspects[o.a] = o.step + 1; name = `${a.n}: ${a.steps[o.step].n}`; lines = stepLines(D, a, o.step, kit(ctx));
  }
  const pr = D.PRICES[o.price];
  p.prices.push(o.price);
  p.shaped.push({ day: today(ctx), a: o.a || null, conf: o.conf || null, step: o.conf ? null : o.step, price: o.price });
  p.depth++;
  p.lvl = tierOf(p.depth);
  p.weight = Math.max(0, r1(p.weight - was));
  for (const c in p.flow) p.flow[c] = r1(p.flow[c] * 0.25); // the next Turning reads the life you live from here
  p.turning = null; p.refused = 0; p.turnQuiet = today(ctx) + 1;
  invalidateMods(ctx);
  if (pr.tie) strainTie(ctx);
  p.hp = maxHP(ctx);
  meter(ctx, "pressure", -10);
  journal(ctx, `A Turning. ${name}. It cost you: ${pr.n.toLowerCase()}.`, "good");
  ctx.bus.emit("turning", { aspect: o.a || null, conf: o.conf || null, price: o.price, depth: p.depth });
  ctx.bus.emit("level", p.lvl); // drops the mods cache
  return `You come back to yourself changed. <b>${name}</b>: ${lines.join(", ").toLowerCase()}. It cost you <b>${pr.n.toLowerCase()}</b>.`;
}

/** a price that costs you someone: whoever is closest pulls away */
function strainTie(ctx) {
  const p = P(ctx);
  const close = [p.spouse, ...p.children].map((id) => N(ctx, id)).filter(active);
  const kin = npcs(ctx, (n) => active(n) && ["kin", "friend", "lover", "spouse"].includes(relOf(ctx, "you", n.id)?.t));
  const n = [...close, ...kin].sort((a, b) => opinion(b) - opinion(a))[0];
  if (!n) return;
  remember(ctx, n, -25, "You're not who you were");
  journal(ctx, `${n.name} looks at you like they're trying to remember your face.`, "bad");
}

// ---------------- describing ----------------
const pct = (v) => `${v > 0 ? "+" : "−"}${Math.abs(v)}%`;
const num = (v) => `${v > 0 ? "+" : "−"}${Math.abs(v)}`;
const FLAG_TEXT = {
  anchored: "The moon pulls less", slowhunger: "Hunger builds slower", steadytorment: "Torment builds slower", steadyslip: "Slippage builds slower",
  daywalk: "Sunlight no longer burns", secondlife: "Once, death lets you go", quietpower: "Your powers make no noise", feedclean: "You never kill by accident when you feed",
};
export const flagText = (data, f) => FLAG_TEXT[f] || data.RESTRICTIONS[f] || f;

/** short lines saying what a gift or a price does */
export function describePart(data, node, kt) {
  const out = [];
  for (const [k, v] of Object.entries(node.mods || {})) out.push(`${num(v)} ${data.STATS[k].n}`);
  for (const [k, v] of Object.entries(node.skills || {})) out.push(`${num(v)} ${data.SKILLS[k].n}`);
  if (node.hp) out.push(`${num(node.hp)} health`);
  if (node.def) out.push(`${num(node.def)} defense`);
  const b = node.bonus || {};
  const B = { dmg: "damage", crit: "critical chance", dodge: "dodge", steal: "life drained from blows", heal: "healing", def: "defense", xp: "how fast you change", cash: "money earned" };
  for (const [k, w] of Object.entries(B)) if (b[k]) out.push(`${k === "def" ? num(b[k]) : pct(b[k])} ${w}`);
  for (const [t, v] of Object.entries(b.vs || {})) out.push(`${pct(v)} damage against ${t}`);
  for (const [t, v] of Object.entries(b.dmgT || {})) out.push(`${pct(v)} ${data.DMG[t].n} damage`);
  for (const [t, v] of Object.entries({ ...(b.resist || {}), ...(node.resist || {}) })) out.push(`${pct(-v)} ${data.DMG[t].n} taken`);
  for (const [t, v] of Object.entries(node.weak || {})) out.push(`${pct(Math.round(v * 100))} ${data.DMG[t].n} taken`);
  for (const f of node.flags || []) out.push(flagText(data, f));
  const m = node.meter || {}, nm = kt?.names || { pressure: "Pressure", power: "Power" };
  if (m.pressureDaily) out.push(`${nm.pressure} builds ${Math.abs(m.pressureDaily)}% ${m.pressureDaily < 0 ? "slower" : "faster"}`);
  if (m.powerMax) out.push(`${num(m.powerMax)} most ${nm.power}`);
  if (m.powerDaily) out.push(`${num(m.powerDaily)} ${nm.power} a day`);
  if (m.relief) out.push(`Easing your ${nm.pressure} works ${Math.abs(m.relief)}% ${m.relief > 0 ? "better" : "worse"}`);
  if (m.erupt) out.push(`${nm.pressure} tips over ${m.erupt} sooner`);
  if (node.tie) out.push("Someone close to you pulls away");
  if (node.upgrade) {
    const pw = kt?.powers.find((x) => x.id === node.upgrade.power);
    if (pw) out.push(`${pw.n} grows stronger`);
    else { const any = Object.values(data.KITS).flatMap((K) => [...K.powers, ...Object.values(K.lineages).flatMap((L) => L.powers || [])]).find((x) => x.id === node.upgrade.power); out.push(`New power: ${any?.n || node.upgrade.power}`); }
  }
  if (node.grant) out.push(`New power: ${node.grant.n}`);
  if (node.ability) out.push(`New ability: ${data.ABILITIES[node.ability]?.n || node.ability}`);
  return out;
}
/** every line one step of an Aspect gives, including the attribute it grows */
export function stepLines(data, a, i, kt) {
  // attributes first, added together (the Aspect's own +1 and any the gift gives)
  const mods = {};
  if (a.stat && (i === 0 || i === 2)) mods[a.stat] = 1;
  for (const pt of a.steps[i].parts) for (const [k, v] of Object.entries(pt.mods || {})) mods[k] = (mods[k] || 0) + v;
  const out = describePart(data, { mods }, kt);
  for (const pt of a.steps[i].parts) out.push(...describePart(data, { ...pt, mods: null }, kt));
  return out;
}

// ---------------- new characters and old saves ----------------
export function freshBecoming() {
  return { depth: 0, lvl: 1, cur: {}, flow: {}, weight: 0, aspects: {}, prices: [], confl: [], hints: [], shaped: [], grooves: {}, turning: null, refused: 0, turnQuiet: 0 };
}
/** an older save: bought path nodes become Aspect steps (already paid for); unspent levels come due as Turnings */
export function migrateBecoming(p, data) {
  if (!p || p.aspects) return;
  const old = { lvl: p.lvl || 1, paths: p.paths || {} };
  Object.assign(p, freshBecoming());
  let depth = 0;
  for (const [id, n] of Object.entries(old.paths)) {
    if (!data.ASPECTS[id] || !n) continue;
    const s = Math.min(MAX_STEPS, n <= 2 ? 1 : n - 1);
    p.aspects[id] = s; depth += s;
  }
  p.depth = depth;
  p.lvl = tierOf(depth);
  const owed = Math.max(0, Math.round((old.lvl - 1) / 1.2) - depth);
  for (let k = 1; k <= owed; k++) p.weight += NEED(depth + k);
  delete p.paths; delete p.pathPoints; delete p.xp;
}
