// The Becoming: Currents, Turnings, Aspects and their prices, Depth.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DATA } from "../src/data/index.js";
import { newGame, loadGame } from "../src/play/game.js";
import { serialize } from "../src/core/save.js";
import { advanceTime } from "../src/sim/world.js";
import { act } from "../src/play/actions.js";
import { chooseStory, closeStory } from "../src/play/storylets.js";
import { stat, weakMult, pmods, maxHP } from "../src/play/character.js";
import { applyFx } from "../src/core/fx.js";
import {
  stir, inferCurrents, shares, need, NEED, tierOf, turningReady, riteOk, openTurning, buildOffers, takeShaping, aspectsFor, natureFor, migrateBecoming, heldParts, openConfluences,
} from "../src/play/becoming.js";

const game = (lin, seed = "b") => newGame(seed, { name: "Ada Quill", lin, bg: "drifter", city: "marrow" }, { warmup: 6 });
/** move to the hour of the day given (0 morning … 4 late night) */
const toSlot = (ctx, slot) => { while (ctx.S.time.slot !== slot) advanceTime(ctx, 1); };

test("every kind has a nature: hunger over every Current, a rite, an opening line", () => {
  for (const lin of DATA.ALL_LINEAGES) {
    const N = natureFor(DATA, lin);
    assert.equal(Object.keys(N.hunger).length, DATA.CURRENT_IDS.length, lin);
    for (const v of Object.values(N.hunger)) assert.ok(v >= 0.3 && v <= 1, `${lin} hunger ${v}`);
    assert.ok(N.rites.length && N.rites.every((r) => r.where && r.test.length), `${lin} rite`);
    assert.ok(N.open, `${lin} open`);
  }
});

test("deeds feed the Currents they name, weighed by the kind's hunger", () => {
  const ctx = game("vampire.velvet"), p = ctx.S.player;
  p.turnQuiet = 1e9; // no Turnings while we measure
  const w1 = stir(ctx, 10, "appetite"), w2 = stir(ctx, 10, "lore");
  assert.equal(p.cur.appetite, 10); assert.equal(p.cur.lore, 10);
  assert.ok(w1 > w2 * 2, "a vampire is changed more by feeding than by study");
  assert.deepEqual(shares(["blood", "ruin"]), { blood: 0.5, ruin: 0.5 });
  assert.deepEqual(shares({ ward: 3, wild: 1 }), { ward: 0.75, wild: 0.25 });
});

test("storylet outcomes say what they fed", () => {
  assert.deepEqual(Object.keys(inferCurrents([{ fx: "kill" }, { fx: "xp", v: 10 }])).sort(), ["blood", "ruin"]);
  assert.ok(inferCurrents([{ fx: "strain", v: -3 }]).veil);
  assert.ok(inferCurrents([{ fx: "meter", k: "moral", v: 4 }]).ward);
  assert.equal(inferCurrents([{ fx: "xp", v: 10 }]), null);
  const ctx = game("mortal.investigator"), p = ctx.S.player;
  p.turnQuiet = 1e9;
  applyFx(ctx, [{ fx: "reveal", n: "nobody", what: "kind" }, { fx: "xp", v: 12 }], {});
  assert.equal(p.cur.lore, 12);
  applyFx(ctx, [{ fx: "xp", v: 6, cur: "ward" }], {});
  assert.equal(p.cur.ward, 6);
});

test("Weight brings a Turning, and it only opens at the kind's rite", () => {
  const ctx = game("vampire.sired"), p = ctx.S.player;
  assert.equal(p.turning, null);
  stir(ctx, 200, "appetite");
  assert.ok(p.turning, "pending");
  // a vampire's rite: home (or a haven), after dark
  p.loc = p.home; toSlot(ctx, 1);
  assert.equal(riteOk(ctx), false, "not by day");
  assert.notEqual(act(ctx, "turning").ok, true);
  toSlot(ctx, 3);
  const away = DATA.CITIES && ctx.S.world.cities[p.city].districts.flatMap((d) => ctx.S.world.districts[d].places.map((x) => `${d}/${x.id}`)).find((l) => l !== p.home && !p.havens[l]);
  p.loc = away; assert.equal(riteOk(ctx), false, "not away from home");
  p.loc = p.home; assert.equal(turningReady(ctx), true);
});

test("a Shaping applies its gift and its price, shown before you choose", () => {
  const ctx = game("vampire.velvet", "b2"), p = ctx.S.player;
  stir(ctx, 200, "appetite"); p.loc = p.home; toSlot(ctx, 3);
  const st = openTurning(ctx);
  assert.ok(st.choices.length >= 4, "three Shapings and a refusal");
  for (const c of st.choices.filter((x) => !x.refuse)) { assert.ok(c.gift.length, "gift shown"); assert.ok(c.price.n && c.price.lines.length, "price shown"); }
  const o = st.offers[0], before = { depth: p.depth, w: p.weight };
  chooseStory(ctx, 0);
  assert.ok(ctx.S.story.done);
  closeStory(ctx);
  assert.equal(p.depth, before.depth + 1);
  assert.equal(p.lvl, tierOf(p.depth));
  assert.equal(p.aspects[o.a], 1);
  assert.deepEqual(p.prices, [o.price]);
  assert.ok(p.weight < before.w);
  assert.equal(p.turning, null);
});

test("prices are real: weakness, a restriction, a slower recovery", () => {
  const ctx = game("vampire.nightwalker", "b3"), p = ctx.S.player;
  const sun = weakMult(ctx, "sun");
  takeShaping(ctx, { a: "v_nightborne", step: 0, price: "v_sun" });
  assert.ok(weakMult(ctx, "sun") > sun * 1.2);
  takeShaping(ctx, { a: "v_nightborne", step: 1, price: "v_sunsick" });
  assert.ok(pmods(ctx).flags.sunsick);
  // Day-Sick: a daylight errand away from home hurts
  toSlot(ctx, 0); p.hp = maxHP(ctx);
  const out = ctx.S.world.cities[p.city].districts.flatMap((d) => ctx.S.world.districts[d].places.map((x) => `${d}/${x.id}`)).find((l) => l !== p.home && !p.havens[l]);
  p.loc = out; act(ctx, "wait");
  assert.ok(p.hp < maxHP(ctx), "the sun took something");
  takeShaping(ctx, { a: "v_nightborne", step: 2, price: "v_edge" });
  assert.equal(pmods(ctx).meter.erupt, 8);
});

test("Refusing banks the Weight; the next Turning offers more", () => {
  const ctx = game("practitioner.paradigm", "b4"), p = ctx.S.player;
  stir(ctx, 300, "lore");
  const w = p.weight;
  p.loc = p.home; toSlot(ctx, 3);
  const st = openTurning(ctx);
  const n = st.offers.length;
  chooseStory(ctx, st.choices.find((c) => c.refuse).i); closeStory(ctx);
  assert.equal(p.turning, null); assert.equal(p.weight, w); assert.equal(p.refused, 1);
  advanceTime(ctx, 5 * 4);
  assert.ok(p.turning, "it comes back");
  assert.equal(buildOffers(ctx).length, Math.min(n + 1, aspectsFor(DATA, p.lin).length));
});

test("an unanswered Turning presses on you", () => {
  const ctx = game("werewolf.bitten", "b5"), p = ctx.S.player;
  stir(ctx, 200, "blood");
  p.m.pressure = 0;
  const kt = DATA.KITS.werewolf.meters.pressure.daily;
  advanceTime(ctx, 5 * 6);
  assert.ok(p.m.pressure > Math.max(0, kt * 6), "pressure rose while it waited");
});

test("every Aspect step grows something; the first and third grow its attribute", () => {
  const ctx = game("practitioner.hearthcraft", "b6"), p = ctx.S.player;
  const wit = stat(ctx, "wit");
  takeShaping(ctx, { a: "pr_sight", step: 0, price: "g_sleep" });
  assert.equal(stat(ctx, "wit"), wit + 1);
  takeShaping(ctx, { a: "pr_sight", step: 1, price: "g_sleep" });
  assert.equal(stat(ctx, "wit"), wit + 1);
  takeShaping(ctx, { a: "pr_sight", step: 2, price: "g_sleep" });
  assert.equal(stat(ctx, "wit"), wit + 2);
  assert.ok(p.prices.filter((x) => x === "g_sleep").length === 3, "a stackable price can be paid again");
});

test("Depth stands in for the old levels", () => {
  assert.equal(tierOf(0), 1);
  assert.ok(tierOf(16) >= 19 && tierOf(16) <= 21);
  assert.ok(NEED(2) > NEED(1));
  const ctx = game("mortal.hunter", "b7"), p = ctx.S.player;
  const hp = maxHP(ctx);
  for (let i = 0; i < 4; i++) takeShaping(ctx, buildOffers(ctx)[0]);
  assert.ok(maxHP(ctx) > hp, "a deeper you is a harder you to kill");
  assert.equal(p.depth, 4);
});

test("older saves: path nodes become Aspect steps, owed levels become Turnings", () => {
  const p = { lvl: 9, xp: 30, paths: { v_predator: 3, v_courtier: 1 }, pathPoints: 2 };
  migrateBecoming(p, DATA);
  assert.equal(p.aspects.v_predator, 2); assert.equal(p.aspects.v_courtier, 1);
  assert.equal(p.depth, 3); assert.equal(p.lvl, tierOf(3));
  assert.ok(p.weight >= NEED(4), "the levels they'd earned come due");
  assert.equal(p.paths, undefined); assert.equal(p.prices.length, 0);
});

test("the Becoming survives save and load", () => {
  const ctx = game("vampire.gravebound", "b8"), p = ctx.S.player;
  stir(ctx, 120, { ruin: 1, lore: 1 });
  takeShaping(ctx, buildOffers(ctx)[0]);
  const a = serialize(ctx), b = serialize(loadGame(a));
  assert.equal(a, b);
  assert.equal(heldParts(loadGame(a)).length, heldParts(ctx).length);
});

test("Confluences open when both Aspects reach their second step", () => {
  const ctx = game("vampire.velvet", "b9"), p = ctx.S.player;
  assert.equal(openConfluences(ctx).length, 0);
  p.aspects.v_predator = 2; p.aspects.v_courtier = 2;
  assert.ok(openConfluences(ctx).some((c) => c.id === "v_banquet"));
  const o = buildOffers(ctx).find((x) => x.conf);
  assert.ok(o, "offered as a bonus");
  takeShaping(ctx, o);
  assert.ok(p.confl.includes(o.conf));
  assert.ok(!openConfluences(ctx).some((c) => c.id === o.conf));
});

// ---------------- Grooves ----------------
import { useAbility, abilityInfo } from "../src/play/abilities.js";
import { recordUse, groovesSet, shaped, scaleFx, readUse } from "../src/play/grooves.js";

test("an ability used the same way six times sets a groove, and is renamed for it", () => {
  const ctx = game("vampire.velvet", "g1"), p = ctx.S.player, A = DATA.ABILITIES.v_mesmerize;
  p.turnQuiet = 1e9; p.loc = p.home;
  const t = Object.values(ctx.S.world.npcs).find((n) => n.kind === "mortal" && n.status !== "dead");
  for (let i = 0; i < 5; i++) assert.equal(recordUse(ctx, A, { t, success: true, loud: 0 }), null);
  const pole = recordUse(ctx, A, { t, success: true, loud: 0 });
  assert.ok(pole, "set on the sixth use");
  assert.deepEqual(groovesSet(ctx, A.id), [pole]);
  assert.notEqual(abilityInfo(ctx, A).n, A.n);
  assert.ok(abilityInfo(ctx, A).n.endsWith(A.n));
});

test("a mixed habit sets nothing; a second groove comes later, on another axis", () => {
  const ctx = game("practitioner.paradigm", "g2"), p = ctx.S.player;
  const A = Object.values(DATA.ABILITIES).find((a) => a.kind === "practitioner" && a.target === "self" && !a.night) || Object.values(DATA.ABILITIES).find((a) => a.kind === "practitioner");
  p.grooves = {};
  // alternate everything: home/away, loud/quiet, day/night
  const home = p.home, away = ctx.S.world.cities[p.city].districts.flatMap((d) => ctx.S.world.districts[d].places.map((x) => `${d}/${x.id}`)).find((l) => l !== home && !p.havens[l]);
  for (let i = 0; i < 6; i++) { p.loc = i % 2 ? home : away; p.m.moral = 40; toSlot(ctx, i % 2 ? 3 : 1); recordUse(ctx, A, { loud: i % 2 ? 0 : 2 }); }
  assert.deepEqual(groovesSet(ctx, A.id), []);
  for (let i = 0; i < 20; i++) { p.loc = home; toSlot(ctx, 3); recordUse(ctx, A, { loud: 0, success: true }); }
  const set = groovesSet(ctx, A.id);
  assert.equal(set.length, 2);
  assert.notEqual(set[0], set[1]);
});

test("grooves reshape the ability: cost, noise, strength", () => {
  const ctx = game("vampire.velvet", "g3"), p = ctx.S.player, A = DATA.ABILITIES.v_mesmerize;
  p.grooves = { v_mesmerize: { u: 6, l: {}, set: ["brazen"] } };
  let S = shaped(ctx, A).a;
  assert.equal(S.loud, (A.loud || 0) + 2);
  assert.equal(S.ok.fx.find((e) => e.fx === "opinion").v, 14);
  assert.equal(S.ok.fx.find((e) => e.fx === "strain").v, Math.round(-3 * 1.4), "covering noise grows");
  p.grooves.v_mesmerize.set = ["hushed", "rooted"];
  p.loc = p.home;
  S = shaped(ctx, A).a;
  assert.equal(S.loud, 0);
  assert.equal(S.cost.power, 6);
  // costs and harm are never scaled up
  const fx = scaleFx([{ fx: "meter", k: "moral", v: -2 }, { fx: "meter", k: "pressure", v: 8 }, { fx: "money", v: 50 }, { fx: "mark", t: "ward", days: 10 }], 2);
  assert.deepEqual(fx.map((e) => e.v ?? e.days), [-2, 8, 100, 20]);
});

test("using an ability records how it was used", () => {
  const ctx = game("vampire.velvet", "g4"), p = ctx.S.player;
  p.turnQuiet = 1e9; p.loc = p.home; toSlot(ctx, 3);
  const r = readUse(ctx, DATA.ABILITIES.v_mesmerize, { loud: 0, success: true });
  assert.equal(r.ground, 0); assert.equal(r.hour, 0);
  let used = 0;
  for (let i = 0; i < 12 && !used; i++) { p.abil = {}; p.m.power = 100; if (useAbility(ctx, "v_mesmerize").ok) used++; advanceTime(ctx, 1); p.loc = p.home; }
  if (used) assert.ok(p.grooves.v_mesmerize.u >= 1);
});

// ---------------- Anchors ----------------
import { anchorsOf, potency, notoriety, anchorsWeek, loseAnchor, tell, tellingsOf } from "../src/play/anchors.js";

const bindSome = (ctx, k) => {
  const p = ctx.S.player;
  const ms = Object.values(ctx.S.world.npcs).filter((n) => n.kind === "mortal" && n.city === p.city && n.status === "ok" && !n.leader).slice(0, k);
  for (const n of ms) p.bonds[n.id] = { t: "thrall", since: 0 };
  return ms;
};

test("anchors raise potency; losing one lowers it", () => {
  const ctx = game("vampire.sired", "a1"), A = DATA.ABILITIES.v_mesmerize;
  assert.equal(potency(ctx, A), 1);
  const ms = bindSome(ctx, 3);
  assert.equal(anchorsOf(ctx).filter((a) => a.type === "bond").length, 3);
  assert.ok(Math.abs(potency(ctx, A) - 1.24) < 1e-9);
  const fx = shaped(ctx, A).a.ok.fx.find((e) => e.fx === "opinion").v;
  assert.equal(fx, Math.round(10 * 1.24));
  loseAnchor(ctx, `bond:${ms[0].id}`, "lantern");
  assert.ok(Math.abs(potency(ctx, A) - 1.16) < 1e-9);
  bindSome(ctx, 30);
  assert.ok(potency(ctx, A) <= 1.6);
});

test("stories about you are anchors, and make you notorious", () => {
  const ctx = game("fae.changeling", "a2");
  const n0 = notoriety(ctx);
  tell(ctx, "A woman made of moths, they say.", 20);
  assert.equal(tellingsOf(ctx).length, 1);
  assert.ok(anchorsOf(ctx).some((a) => a.type === "telling"));
  assert.ok(notoriety(ctx) > n0);
});

test("a notorious life draws a sever operation against what you hold", () => {
  const ctx = game("vampire.sired", "a3"), p = ctx.S.player;
  bindSome(ctx, 4);
  for (const f of ["lantern", "concordat", "roadhouse"]) ctx.S.world.factions[f].ledger.v = -60;
  let op = null;
  for (let i = 0; i < 40 && !op; i++) { anchorsWeek(ctx); op = Object.values(ctx.S.world.ops).find((o) => o.type === "sever"); }
  assert.ok(op, "someone came");
  assert.ok(p.knownOps.includes(op.id), "you hear about it first");
  assert.ok(anchorsOf(ctx).some((a) => a.id === op.anchor));
});
