import { test } from "node:test";
import assert from "node:assert/strict";
import { DATA } from "../src/data/index.js";
import { newGame, loadGame } from "../src/play/game.js";
import { serialize } from "../src/core/save.js";
import { hasFx } from "../src/core/fx.js";
import { checkInvariants } from "../src/sim/invariants.js";
import { createCharacter, kitOf, maxHP, powersOf, weakMult, stat, give, equip, standing, deed, P } from "../src/play/character.js";
import { startCombat, combatAct, autoResolve, closeCombat, foeFromNPC } from "../src/play/combat.js";
import { act, available } from "../src/play/actions.js";
import { COND } from "../src/play/effects.js";
import { cast, openStorylet, chooseStory, closeStory, fill } from "../src/play/storylets.js";
import { erupt } from "../src/play/meters.js";
import { botRun } from "../src/dev/bot.js";

const game = (lin = "mortal.hunter", seed = "t", extra = {}) => newGame(seed, { name: "Tess Vane", lin, bg: "drifter", city: "marrow", ...extra }, { warmup: 3 });

test("every lineage makes a playable character", () => {
  const ctx = game();
  for (const lin of DATA.ALL_LINEAGES) {
    ctx.S.player = null;
    createCharacter(ctx, { name: "X", lin, bg: "drifter", city: "greywater" });
    const p = P(ctx);
    assert.ok(maxHP(ctx) > 20, `${lin} hp`);
    assert.ok(powersOf(ctx).length >= 2, `${lin} has powers at level 1`);
    assert.ok(Object.values(p.base).every((v) => v >= 1), `${lin} stats`);
    for (const pw of kitOf(DATA, lin).powers) if (pw.dmg) assert.ok(DATA.DMG[pw.dmg], `${lin} power ${pw.id} dmg ${pw.dmg}`);
    assert.ok(DATA.TRAITS[p.fate], `${lin} fate ${p.fate}`);
  }
});

test("kit data is consistent: unique power ids per lineage, known damage types and items", () => {
  for (const lin of DATA.ALL_LINEAGES) {
    const ids = kitOf(DATA, lin).powers.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length, `${lin} duplicate power ids: ${ids}`);
    for (const t in kitOf(DATA, lin).weak) assert.ok(DATA.DMG[t], `${lin} weak ${t}`);
  }
  for (const [id, e] of Object.entries(DATA.ENEMIES)) {
    for (const t of [...Object.keys(e.weak), ...Object.keys(e.resist), ...(e.only || [])]) assert.ok(DATA.DMG[t], `${id} ${t}`);
    if (e.dmg !== "smart") assert.ok(DATA.DMG[e.dmg], `${id} dmg`);
  }
  for (const lin of DATA.ALL_LINEAGES) assert.ok(DATA.ENEMIES[DATA.LINEAGE_FOE[lin]], `foe for ${lin}`);
  for (const b of Object.values(DATA.BACKGROUNDS)) for (const it of [...Object.keys(b.start?.items || {}), b.start?.weapon].filter(Boolean)) assert.ok(DATA.ITEMS[it], it);
  for (const t of Object.values(DATA.TRAITS)) for (const it of [...Object.keys(t.start?.items || {}), t.start?.weapon].filter(Boolean)) assert.ok(DATA.ITEMS[it], it);
});

test("weaknesses: vampires burn in sunlight unless charmed; crossings inherit at 65%", () => {
  const ctx = game("vampire.sired");
  assert.equal(weakMult(ctx, "sun"), 2.5);
  give(ctx, "sun_charm"); equip(ctx, "sun_charm");
  assert.equal(weakMult(ctx, "sun"), 1);
  assert.ok(Math.abs(kitOf(DATA, "crossing.bloodmoon").weak.silver - (1 + 1.2 * 0.65)) < 0.01);
  assert.ok(kitOf(DATA, "crossing.bloodmoon").weak.sun > 1);
});

test("combat: a stake hurts a fledgling far more than fists; 'only' foes get back up", () => {
  const ctx = game("mortal.hunter", "c1");
  const hits = (wpn) => {
    give(ctx, wpn); equip(ctx, wpn);
    let tot = 0;
    for (let i = 0; i < 20; i++) {
      const c = startCombat(ctx, { foes: [{ tpl: "fledge", elite: null, count: 1 }], single: true });
      c.foes[0].hpMax = c.foes[0].hp = 9999;
      P(ctx).hp = maxHP(ctx);
      combatAct(ctx, "attack");
      tot += 9999 - c.foes[0].hp;
      ctx.S.combat = null;
    }
    return tot;
  };
  assert.ok(hits("stake") > hits("knife") * 1.6);
  P(ctx).hp = maxHP(ctx);
  const c = startCombat(ctx, { foes: [{ tpl: "haunt" }], single: true });
  c.foes[0].hp = 1; c.foes[0].fx.stun = 5;
  equip(ctx, "knife");
  combatAct(ctx, "attack");
  assert.equal(c.result, "driven", "a ghost cut with a knife is only driven off");
});

test("combat with an NPC writes back to the world", () => {
  const ctx = game("werewolf.ragekin", "c2");
  const n = Object.values(ctx.S.world.npcs).find((x) => x.status === "ok" && x.fac === "marchetti" && !x.leader);
  const before = standing(ctx, "marchetti");
  startCombat(ctx, { foes: [{ npc: n.id }], lethal: true });
  for (const f of ctx.S.combat.foes) { f.hp = 1; f.fx.stun = 9; }
  combatAct(ctx, "attack");
  assert.equal(ctx.S.combat.result, "win");
  assert.equal(n.status, "dead");
  assert.equal(n.killer, "you");
  assert.ok(standing(ctx, "marchetti") < before);
  assert.ok(ctx.S.world.chronicle.some((e) => e.t === "death" && e.npcs.includes(n.id)));
  closeCombat(ctx);
  assert.equal(ctx.S.combat, null);
});

test("an NPC foe's strength tracks its might and rank", () => {
  const ctx = game();
  const ns = Object.values(ctx.S.world.npcs).filter((x) => x.status === "ok");
  const weak = ns.reduce((a, b) => (a.might < b.might ? a : b)), strong = ns.reduce((a, b) => (a.might > b.might ? a : b));
  assert.ok(foeFromNPC(ctx, strong).lvl > foeFromNPC(ctx, weak).lvl);
});

test("storylets: every effect, condition and fight is wired to something real", () => {
  game(); // registers fx
  const fxOf = (list) => (list || []).forEach((e) => assert.ok(hasFx(e.fx), `unknown fx ${e.fx}`));
  const condOf = (list) => (list || []).forEach((c) => { assert.ok(COND[c.q], `unknown condition ${c.q}`); if (c.c) condOf([c.c]); if (c.of) condOf(c.of); });
  for (const [id, s] of Object.entries(DATA.STORYLETS)) {
    assert.ok(s.on?.length && s.title && s.text && s.choices?.length, id);
    condOf(s.req); condOf(s.reqAfter);
    for (const c of s.choices) {
      condOf(c.req); fxOf(c.fx); fxOf(c.ok?.fx); fxOf(c.fail?.fx);
      if (c.check) assert.ok(DATA.STATS[c.check.stat] && (!c.check.skill || DATA.SKILLS[c.check.skill]), `${id} check`);
      if (c.fight) { fxOf(c.fight.onWin); fxOf(c.fight.onLose); for (const f of c.fight.foes) assert.ok(f.npc || f.minionOf || DATA.ENEMIES[f.tpl], `${id} foe`); }
      if (c.next) assert.ok(DATA.STORYLETS[c.next], `${id} next`);
    }
    for (const r of Object.values(s.roles || {})) for (const f of [].concat(r.fac || [], r.in || [])) if (f[0] !== "$") assert.ok(DATA.FACTIONS[f], `${id} faction ${f}`);
  }
});

test("storylets cast real NPCs that fit the role, and fill every placeholder", () => {
  const ctx = game("werewolf.bitten", "s1");
  const s = DATA.STORYLETS.pack_challenge;
  let cast_ = null;
  for (let i = 0; i < 40 && !cast_; i++) cast_ = cast(ctx, s);
  assert.ok(cast_, "a wolf was cast");
  const wolf = ctx.S.world.npcs[cast_.wolf];
  assert.equal(wolf.kind, "werewolf"); assert.equal(wolf.fac, "moonbound");
  const st = openStorylet(ctx, "pack_challenge", cast_);
  assert.ok(!/\{[a-z.]+\}/.test(st.text), st.text);
  assert.ok(st.text.includes(wolf.name));
  chooseStory(ctx, 1); // submit
  assert.ok(st.done && st.result);
  closeStory(ctx);
  assert.equal(ctx.S.story, null);
});

test("storylet text with no matching cast leaves nothing broken", () => {
  const ctx = game();
  assert.equal(fill(ctx, "Hello {you} in {d}", { d: P(ctx).loc.split("/")[0], city: "marrow" }).includes("{"), false);
});

test("actions: sleep jumps to morning, work pays, factions need trust before you join", () => {
  const ctx = game("mortal.investigator", "a1");
  const p = P(ctx);
  p.loc = p.home;
  const day = ctx.S.time.day;
  assert.ok(act(ctx, "rest").ok);
  assert.equal(ctx.S.time.slot, 0); assert.equal(ctx.S.time.day, day + 1);
  ctx.S.story = null; ctx.S.combat = null;
  const work = ctx.S.world.cities.marrow.districts.flatMap((d) => ctx.S.world.districts[d].places.filter((x) => x.use === "work").map((x) => `${d}/${x.id}`))[0];
  p.loc = work;
  const m = p.money;
  assert.ok(act(ctx, "work").ok);
  assert.ok(p.money > m);
  ctx.S.story = null; ctx.S.combat = null;
  const r = act(ctx, "joinfaction", "lantern");
  assert.equal(r.ok, false);
  deed(ctx, "lantern", 40, "test");
  assert.ok(act(ctx, "joinfaction", "lantern").ok);
  assert.equal(p.fac, "lantern");
  assert.ok(available(ctx).length > 10);
});

test("eruption: a starving vampire frenzies, and it costs Humanity", () => {
  const ctx = game("vampire.sired", "e1");
  const p = P(ctx); const h0 = p.m.moral;
  p.m.pressure = 100;
  erupt(ctx);
  assert.ok(p.m.pressure <= 30);
  assert.ok(p.m.moral < h0);
  assert.equal(p.stats.eruptions, 1);
});

test("a month of bot play keeps the world sound for several kinds", () => {
  for (const lin of ["mortal.hunter", "vampire.velvet", "fae.tidefolk", "crossing.wolfwitch"]) {
    const ctx = game(lin, `bot-${lin}`);
    botRun(ctx, 30);
    assert.deepEqual(checkInvariants(ctx, `${lin}: `), []);
    const p = P(ctx);
    assert.ok(p.journal.length > 20, `${lin} did things`);
    assert.ok(Number.isFinite(p.hp) && Number.isFinite(p.m.pressure) && Number.isFinite(p.money));
  }
});

test("save mid-game, load, keep playing: identical to never stopping", () => {
  const a = game("spiritkin.fox", "same");
  const b = game("spiritkin.fox", "same");
  botRun(a, 16);
  const endDay = a.S.time.day;
  botRun(b, 8);
  const json = serialize(b);
  const c = loadGame(json);
  botRun(c, endDay - c.S.time.day);
  assert.equal(c.S.time.day, a.S.time.day);
  assert.equal(serialize(c), serialize(a));
});
