// Origins: progression paths and world abilities.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DATA } from "../src/data/index.js";
import { newGame, loadGame } from "../src/play/game.js";
import { serialize } from "../src/core/save.js";
import { pmods, powersOf, maxPower, stat } from "../src/play/character.js";
import { aspectsFor, describePart, heldParts } from "../src/play/becoming.js";
import { invalidateMods } from "../src/core/mods.js";
import { knownAbilities, abilityAvail, useAbility, targetsOf, turnNPC } from "../src/play/abilities.js";
import { act } from "../src/play/actions.js";
import { advanceTime } from "../src/sim/world.js";
import { markAt } from "../src/sim/marks.js";
import { raiseStrain } from "../src/sim/veil.js";
import { relOf } from "../src/sim/relations.js";
import { active } from "../src/sim/util.js";

const ICONS = JSON.parse(fs.readFileSync(new URL("../src/ui/assets/icons.json", import.meta.url), "utf8"));
const game = (lin, seed = "o") => newGame(seed, { name: "Tess Vane", lin, bg: "drifter", city: "marrow" }, { warmup: 10 });
const LINS = Object.entries(DATA.KINDS).flatMap(([k, K]) => Object.keys(K.lineages).map((l) => `${k}.${l}`));
const covered = LINS.filter((lin) => DATA.BECOMING[lin.split(".")[0]]);
/** grow an Aspect to n steps directly (tests) */
const grow = (ctx, id, n) => { ctx.S.player.aspects[id] = n; invalidateMods(ctx); };

test("every lineage grows its Aspects, each four valid steps", () => {
  assert.equal(covered.length, LINS.length, "every lineage has Aspects");
  for (const lin of covered) {
    const as = aspectsFor(DATA, lin);
    const [k, l] = lin.split(".");
    assert.ok(as.length >= 3, `${lin} has ${as.length} aspects`);
    assert.ok(as.some((a) => a.lineage === l), `${lin} has its own Aspect`);
    const kinds = k === "crossing" ? [k, ...DATA.KINDS.crossing.lineages[l].from] : [k];
    const kt = { names: { pressure: "P", power: "W" }, powers: kinds.flatMap((x) => [...DATA.KITS[x].powers, ...Object.values(DATA.KITS[x].lineages).flatMap((L) => L.powers || [])]) };
    for (const a of as) {
      assert.equal(a.steps.length, 4, `${a.id} steps`);
      assert.ok(ICONS[a.icon], `${a.id} icon ${a.icon}`);
      for (const s of a.steps) for (const n of s.parts) {
        assert.ok(n.n, `${a.id} node name`);
        for (const k of Object.keys(n.mods || {})) assert.ok(DATA.STATS[k], `${a.id}: stat ${k}`);
        for (const k of Object.keys(n.skills || {})) assert.ok(DATA.SKILLS[k], `${a.id}: skill ${k}`);
        for (const k of Object.keys({ ...(n.resist || {}), ...(n.bonus?.dmgT || {}) })) assert.ok(DATA.DMG[k], `${a.id}: damage type ${k}`);
        if (n.upgrade) assert.ok(kt.powers.some((x) => x.id === n.upgrade.power), `${a.id}: upgrades unknown power ${n.upgrade.power}`);
        if (n.grant) { assert.ok(ICONS[n.grant.icon], `${a.id}: grant icon ${n.grant.icon}`); assert.ok(n.grant.d); }
        if (n.ability) assert.ok(DATA.ABILITIES[n.ability], `${a.id}: ability ${n.ability}`);
        assert.ok(describePart(DATA, n, kt).length > 0, `${a.id}/${n.n} does nothing`);
      }
    }
  }
});

test("every ability is well formed and reachable", () => {
  const reach = new Set();
  for (const lin of covered) for (const a of aspectsFor(DATA, lin)) for (const st of a.steps) for (const n of st.parts) if (n.ability) reach.add(n.ability);
  for (const c of Object.values(DATA.CONFLUENCES)) if (c.ability) reach.add(c.ability);
  for (const a of Object.values(DATA.ABILITIES)) {
    assert.ok(ICONS[a.icon], `${a.id} icon ${a.icon}`);
    assert.ok(["self", "here", "npc", "find"].includes(a.target), `${a.id} target`);
    assert.ok(a.d && a.ok?.text, `${a.id} text`);
    if (a.lineage) assert.ok(DATA.KINDS[a.kind].lineages[a.lineage], `${a.id} lineage`);
    assert.ok(a.start || reach.has(a.id), `${a.id} can never be learned`);
    if (a.check?.stat) assert.ok(DATA.STATS[a.check.stat]);
    if (a.check?.skill) assert.ok(DATA.SKILLS[a.check.skill]);
  }
});

test("Aspect steps change mods, powers and meters", () => {
  const ctx = game("vampire.velvet"), p = ctx.S.player;
  p.lvl = 20;
  const cha = stat(ctx, "cha"), pow = maxPower(ctx);
  const bite = powersOf(ctx).find((x) => x.id === "bite").pow;
  for (const id of ["v_predator", "v_courtier", "v_velvet"]) grow(ctx, id, 4);
  assert.equal(stat(ctx, "cha"), cha + 2 + 2 + 2); // Old Manners and Warmth, and Courtier and Velvet each grow Charm twice
  assert.equal(maxPower(ctx), pow + 20);
  assert.ok(pmods(ctx).meter.pressureDaily < 0);
  const ps = powersOf(ctx);
  assert.ok(ps.find((x) => x.id === "bite").pow > bite, "upgrade applied");
  assert.ok(ps.some((x) => x.id === "longnight") && ps.some((x) => x.id === "rapture"), "grants applied");
  assert.ok(knownAbilities(ctx).some((a) => a.id === "v_embrace"));
});

test("abilities run on a seeded world: mark, bind, turn", () => {
  const ctx = game("practitioner.wardwright"), p = ctx.S.player;
  p.lvl = 20;
  grow(ctx, "pr_warding", 2);
  p.m.power = 100; p.money = 100;
  const d = ctx.S.player.loc.split("/")[0];
  let r;
  for (let i = 0; i < 20 && !markAt(ctx, "ward", d); i++) { p.abil = {}; p.m.power = 100; r = act(ctx, "ability", "pr_warddistrict"); assert.equal(r.ok, true, r.text); }
  assert.ok(markAt(ctx, "ward", d), "the ward lands");
  // wards soften strain
  const D = ctx.S.world.districts[d], before = D.strain; raiseStrain(ctx, d, 10); assert.ok(D.strain - before < 10);
  // and expire
  advanceTime(ctx, 5 * 16);
  assert.equal(markAt(ctx, "ward", d), null);

  const v = game("vampire.sired", "o2"), vp = v.S.player;
  const n = Object.values(v.S.world.npcs).find((x) => x.kind === "mortal" && active(x) && !x.leader && x.city === vp.city);
  turnNPC(v, n, vp.lin);
  assert.equal(n.kind, "vampire"); assert.equal(n.lineage, "vampire.sired"); assert.equal(n.sire, "you");
  assert.equal(relOf(v, "you", n.id)?.t, "sire");
});

test("bonds yield and break", () => {
  const ctx = game("vampire.maskborne", "o3"), p = ctx.S.player;
  const n = Object.values(ctx.S.world.npcs).find((x) => x.kind === "mortal" && active(x) && x.city === p.city);
  p.bonds[n.id] = { t: "thrall", since: 0 };
  const m = p.money;
  advanceTime(ctx, 5 * 8);
  assert.ok(p.money > m - 200, "thrall pays");
  n.status = "dead"; n.deathDay = ctx.S.time.day;
  advanceTime(ctx, 5);
  assert.equal(p.bonds[n.id], undefined);
});

test("Aspects, bonds and marks survive save and load", () => {
  const ctx = game("practitioner.hearthcraft"), p = ctx.S.player;
  grow(ctx, "pr_evocation", 1); grow(ctx, "pr_hearthcraft", 1); p.depth = 2;
  ctx.S.world.marks["ward:x"] = { t: "ward", at: "x", by: "you", until: 999 };
  const a = serialize(ctx), b = serialize(loadGame(a));
  assert.equal(a, b);
  // an older save without the new fields loads with defaults
  const old = JSON.parse(a); delete old.player.bonds; delete old.world.marks;
  const c = loadGame(old);
  assert.deepEqual(c.S.player.bonds, {});
  assert.deepEqual(c.S.world.marks, {});
});
