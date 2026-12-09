import { test } from "node:test";
import assert from "node:assert/strict";
import { createWorld, runDays, resumeWorld, snapshot } from "../src/sim/world.js";
import { serialize, deserialize, saveSlot, loadSlot, storage } from "../src/core/save.js";
import { checkInvariants } from "../src/sim/invariants.js";
import { applyFx } from "../src/core/fx.js";
import { startOp, opsDay, OP_TYPES } from "../src/sim/operations.js";
import { presentAt, whereIs } from "../src/sim/npcs.js";
import { stance } from "../src/sim/util.js";

test("world generation is deterministic per seed", () => {
  const a = serialize(createWorld("det"));
  const b = serialize(createWorld("det"));
  assert.equal(a, b);
  assert.notEqual(a, serialize(createWorld("other")));
});

test("a fresh world is populated: 4 cities, leaders seated, threats awake", () => {
  const ctx = createWorld("pop");
  const s = snapshot(ctx);
  for (const c of Object.keys(s.pop)) assert.ok(s.pop[c] >= 35, `${c} pop ${s.pop[c]}`);
  for (const f of ctx.data.FACTION_IDS) assert.ok(ctx.S.world.factions[f].leader, `${f} has a leader`);
  assert.ok(Object.values(ctx.S.world.threats).some((t) => t.active));
  assert.deepEqual(checkInvariants(ctx), []);
});

test("save -> load -> continue matches an uninterrupted run exactly", () => {
  const straight = createWorld("resume");
  runDays(straight, 40);
  const split = createWorld("resume");
  runDays(split, 20);
  const json = serialize(split);
  assert.equal(JSON.stringify(deserialize(json)), json, "round-trip is byte-identical");
  const resumed = resumeWorld(deserialize(json));
  runDays(resumed, 20);
  assert.equal(serialize(resumed), serialize(straight));
});

test("storage slots work without a browser", () => {
  const store = storage();
  const ctx = createWorld("slot");
  saveSlot(ctx, "t1", store);
  const S = loadSlot("t1", store);
  assert.equal(S.seed, "slot");
  assert.equal(loadSlot("missing", store), null);
});

test("a year of simulation keeps every invariant and actually changes the world", () => {
  const ctx = createWorld("year");
  const before = snapshot(ctx);
  for (let m = 0; m < 12; m++) {
    runDays(ctx, 30);
    assert.deepEqual(checkInvariants(ctx, `month ${m}: `), []);
  }
  const after = snapshot(ctx);
  let moved = 0;
  for (const f in before.factions) moved += Math.abs(after.factions[f].terr - before.factions[f].terr);
  assert.ok(moved > 100, `control moved ${moved}`);
  const st = ctx.S.world.stats;
  assert.ok(st.opsDone > 300, `ops ${st.opsDone}`);
  assert.ok(ctx.S.world.chronicle.length > 100);
  assert.ok(ctx.S.world.rumors.length > 10);
  for (const c of Object.keys(after.pop)) assert.ok(after.pop[c] >= 30 && after.pop[c] <= 110, `${c} pop ${after.pop[c]}`);
});

test("operations: an expansion into open ground shifts control and frees its crew", () => {
  const ctx = createWorld("op");
  const f = "families", city = "ashgrove";
  const d = ctx.S.world.districts["ashgrove.bridge"];
  const before = d.control[f] || 0;
  const op = startOp(ctx, f, city, { type: "expand", d: d.id, target: null });
  assert.ok(op && op.crew.length);
  for (const c of op.crew) ctx.S.world.npcs[c].might = 50; // a crew that cannot fail
  ctx.S.time.day = op.end;
  opsDay(ctx);
  assert.ok((d.control[f] || 0) > before, "gained ground");
  assert.ok(!ctx.S.world.ops[op.id], "op closed");
  for (const c of op.crew) assert.equal(ctx.S.world.npcs[c].op, null);
});

test("every op type can be generated and resolved without throwing", () => {
  const ctx = createWorld("types");
  runDays(ctx, 30);
  for (const type of Object.keys(OP_TYPES)) {
    for (const f of ctx.data.FACTION_IDS) {
      for (const city of ctx.data.CITY_IDS) {
        const cands = OP_TYPES[type].gen(ctx, f, city);
        if (!cands.length) continue;
        const op = startOp(ctx, f, city, { type, ...cands[0] });
        if (!op) continue;
        ctx.S.time.day = Math.max(ctx.S.time.day, op.end);
        assert.doesNotThrow(() => opsDay(ctx), `${type} for ${f} in ${city}`);
      }
    }
  }
  assert.deepEqual(checkInvariants(ctx), []);
});

test("world effects (fx) write into the world", () => {
  const ctx = createWorld("fx");
  const d = "marrow.quarter";
  const s0 = ctx.S.world.districts[d].strain;
  applyFx(ctx, [
    { fx: "strain", d: "$d", v: 10, f: "freeblood" },
    { fx: "control", d: "$d", f: "covens", v: 5 },
    { fx: "stance", a: "lantern", b: "throne", to: "war", why: "Test" },
    { fx: "res", f: "covens", k: "wealth", v: 7 },
  ], { d });
  assert.ok(ctx.S.world.districts[d].strain >= s0 + 9.9);
  assert.ok(ctx.S.world.districts[d].control.covens >= 5);
  assert.equal(stance(ctx, "lantern", "throne"), "war");
});

test("schedules: NPCs are somewhere sensible at every slot, nocturnal kinds prowl at night", () => {
  const ctx = createWorld("sched");
  const npcs = Object.values(ctx.S.world.npcs);
  for (const n of npcs.slice(0, 60)) for (let s = 0; s < 5; s++) {
    const w = whereIs(ctx, n, s);
    assert.ok(w && ctx.S.world.districts[w.split("/")[0]], `${n.name} at slot ${s}: ${w}`);
  }
  const vamp = npcs.find((n) => n.night);
  assert.equal(whereIs(ctx, vamp, 3), vamp.places.prowl);
  const loc = whereIs(ctx, npcs[0], 2);
  assert.ok(presentAt(ctx, loc, 2).some((n) => n.id === npcs[0].id));
});
