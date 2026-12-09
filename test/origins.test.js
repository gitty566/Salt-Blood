// Origins: progression paths and world abilities.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DATA } from "../src/data/index.js";
import { newGame, loadGame } from "../src/play/game.js";
import { serialize } from "../src/core/save.js";
import { pmods, powersOf, maxPower, stat, gainXP } from "../src/play/character.js";
import { pathsFor, pathsOf, canBuy, buyNode, describeNode, NODE_COST } from "../src/play/paths.js";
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
const covered = LINS.filter((lin) => DATA.PATHS[lin.split(".")[0]]);

test("every covered lineage walks three paths of five valid nodes", () => {
  assert.equal(covered.length, LINS.length, "every lineage has paths");
  for (const lin of covered) {
    const ps = pathsFor(DATA, lin);
    const want = lin.startsWith("crossing.") ? DATA.KINDS.crossing.lineages[lin.split(".")[1]].from.length + 1 : 3; // a three-parent Crossing walks four
    assert.equal(ps.length, want, `${lin} has ${ps.length} paths`);
    const [k, l] = lin.split(".");
    const kinds = k === "crossing" ? [k, ...DATA.KINDS.crossing.lineages[l].from] : [k];
    const kt = { names: { pressure: "P", power: "W" }, powers: kinds.flatMap((x) => [...DATA.KITS[x].powers, ...Object.values(DATA.KITS[x].lineages).flatMap((L) => L.powers || [])]) };
    for (const pa of ps) {
      assert.equal(pa.nodes.length, 5, `${pa.id} nodes`);
      assert.ok(ICONS[pa.icon], `${pa.id} icon ${pa.icon}`);
      for (const n of pa.nodes) {
        assert.ok(n.n, `${pa.id} node name`);
        for (const k of Object.keys(n.mods || {})) assert.ok(DATA.STATS[k], `${pa.id}: stat ${k}`);
        for (const k of Object.keys(n.skills || {})) assert.ok(DATA.SKILLS[k], `${pa.id}: skill ${k}`);
        for (const k of Object.keys({ ...(n.resist || {}), ...(n.bonus?.dmgT || {}) })) assert.ok(DATA.DMG[k], `${pa.id}: damage type ${k}`);
        if (n.upgrade) assert.ok(kt.powers.some((x) => x.id === n.upgrade.power), `${pa.id}: upgrades unknown power ${n.upgrade.power}`);
        if (n.grant) { assert.ok(ICONS[n.grant.icon], `${pa.id}: grant icon ${n.grant.icon}`); assert.ok(n.grant.d); }
        if (n.ability) assert.ok(DATA.ABILITIES[n.ability], `${pa.id}: ability ${n.ability}`);
        assert.ok(describeNode(DATA, n, kt).length > 0, `${pa.id}/${n.n} does nothing`);
      }
    }
  }
});

test("every ability is well formed and reachable", () => {
  const reach = new Set();
  for (const lin of covered) for (const pa of pathsFor(DATA, lin)) for (const n of pa.nodes) if (n.ability) reach.add(n.ability);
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

test("buying nodes follows cost, order and level", () => {
  const ctx = game("vampire.velvet"), p = ctx.S.player;
  const [pa] = pathsOf(ctx);
  assert.equal(p.pathPoints, 0);
  assert.notEqual(canBuy(ctx, pa.id), true);
  p.pathPoints = 10;
  assert.equal(buyNode(ctx, pa.id).ok, true);
  assert.equal(buyNode(ctx, pa.id).ok, true);
  assert.match(canBuy(ctx, pa.id), /level 6/);
  p.lvl = 6;
  assert.equal(buyNode(ctx, pa.id).ok, true);
  assert.equal(p.pathPoints, 10 - NODE_COST[0] - NODE_COST[1] - NODE_COST[2]);
  assert.equal(p.paths[pa.id], 3);
  assert.equal(buyNode(ctx, "nope").ok, false);
});

test("levels give path points every level and attribute points every other", () => {
  const ctx = game("practitioner.paradigm"), p = ctx.S.player;
  gainXP(ctx, 100000);
  assert.equal(p.lvl, DATA.MAX_LEVEL);
  assert.equal(p.pathPoints, DATA.MAX_LEVEL - 1);
  assert.equal(p.points, Math.floor(DATA.MAX_LEVEL / 2));
});

test("nodes change mods, powers and meters", () => {
  const ctx = game("vampire.velvet"), p = ctx.S.player;
  p.lvl = 20; p.pathPoints = 30;
  const cha = stat(ctx, "cha"), pow = maxPower(ctx);
  const bite = powersOf(ctx).find((x) => x.id === "bite").pow;
  for (let i = 0; i < 5; i++) { buyNode(ctx, "v_predator"); buyNode(ctx, "v_courtier"); buyNode(ctx, "v_velvet"); }
  assert.equal(stat(ctx, "cha"), cha + 2); // Old Manners, Warmth
  assert.equal(maxPower(ctx), pow + 20);
  assert.ok(pmods(ctx).meter.pressureDaily < 0);
  const ps = powersOf(ctx);
  assert.ok(ps.find((x) => x.id === "bite").pow > bite, "upgrade applied");
  assert.ok(ps.some((x) => x.id === "longnight") && ps.some((x) => x.id === "rapture"), "grants applied");
  assert.ok(knownAbilities(ctx).some((a) => a.id === "v_embrace"));
});

test("abilities run on a seeded world: mark, bind, turn", () => {
  const ctx = game("practitioner.wardwright"), p = ctx.S.player;
  p.lvl = 20; p.pathPoints = 30;
  for (let i = 0; i < 3; i++) buyNode(ctx, "pr_warding");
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

test("paths, bonds and marks survive save and load", () => {
  const ctx = game("practitioner.hearthcraft"), p = ctx.S.player;
  p.pathPoints = 2; buyNode(ctx, "pr_evocation"); buyNode(ctx, "pr_hearthcraft");
  ctx.S.world.marks["ward:x"] = { t: "ward", at: "x", by: "you", until: 999 };
  const a = serialize(ctx), b = serialize(loadGame(a));
  assert.equal(a, b);
  // an older save without the new fields loads with defaults
  const old = JSON.parse(a); delete old.player.paths; delete old.player.pathPoints; delete old.player.bonds; delete old.world.marks; old.player.lvl = 5;
  const c = loadGame(old);
  assert.equal(c.S.player.pathPoints, 4);
  assert.deepEqual(c.S.player.paths, {});
});
