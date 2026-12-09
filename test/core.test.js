import { test } from "node:test";
import assert from "node:assert/strict";
import { Rng } from "../src/core/rng.js";
import { Bus } from "../src/core/bus.js";
import { advance, moonPhase, calendar, SLOTS_PER_DAY } from "../src/core/clock.js";
import { registerFx, applyFx, _clearFx } from "../src/core/fx.js";
import { blankState, makeContext } from "../src/core/state.js";

test("rng: same seed, same stream; state round-trips", () => {
  const a = new Rng("seed"), b = new Rng("seed");
  const xs = Array.from({ length: 50 }, () => a.next());
  assert.deepEqual(xs, Array.from({ length: 50 }, () => b.next()));
  const c = new Rng(a.state);
  assert.equal(c.next(), a.next());
  assert.notEqual(new Rng("other").next(), new Rng("seed").next());
});

test("rng: helpers stay in range", () => {
  const r = new Rng(1);
  for (let i = 0; i < 2000; i++) {
    const v = r.int(3, 7);
    assert.ok(v >= 3 && v <= 7 && Number.isInteger(v));
    assert.ok(r.next() < 1);
  }
  const counts = { a: 0, b: 0 };
  for (let i = 0; i < 4000; i++) counts[r.wpick([["a", 3], ["b", 1]])]++;
  assert.ok(counts.a > counts.b * 2 && counts.a < counts.b * 4.5, JSON.stringify(counts));
  assert.equal(r.wpick([["x", 0]]), undefined);
  const chk = r.check(5, 10);
  assert.equal(typeof chk.ok, "boolean");
  assert.equal(chk.total, chk.roll + 5);
});

test("bus: priority then registration order, off works", () => {
  const bus = new Bus(), seen = [];
  bus.on("x", () => seen.push("b"), 20);
  const off = bus.on("x", () => seen.push("a"), 10);
  bus.on("x", () => seen.push("c"), 20);
  bus.emit("x");
  off();
  bus.emit("x");
  assert.deepEqual(seen, ["a", "b", "c", "b", "c"]);
});

test("clock: slots roll into days and weeks; moon cycles every 24 days", () => {
  const t = { day: 0, slot: 0 };
  const crossed = advance(t, SLOTS_PER_DAY * 7);
  assert.equal(t.day, 7);
  assert.equal(t.slot, 0);
  assert.equal(crossed.filter((x) => x === "day").length, 7);
  assert.equal(crossed.filter((x) => x === "week").length, 1);
  assert.equal(moonPhase(0).idx, moonPhase(24).idx);
  assert.equal(moonPhase(12).name, "Full Moon");
  const c = calendar(0);
  assert.ok(c.month >= 0 && c.month < 12 && c.date >= 1);
});

test("fx: effects are data, $vars resolve from scope, unknown fx throws", () => {
  _clearFx();
  registerFx("add", (ctx, e) => { ctx.S.total = (ctx.S.total || 0) + e.v; });
  const ctx = makeContext(blankState("fx"), {});
  applyFx(ctx, [{ fx: "add", v: 2 }, { fx: "add", v: "$n" }], { n: 5 });
  assert.equal(ctx.S.total, 7);
  assert.throws(() => applyFx(ctx, [{ fx: "nope" }]), /unknown fx/);
  assert.throws(() => applyFx(ctx, [{ fx: "add", v: "$missing" }]), /no "missing"/);
  applyFx(ctx, [{ fx: "add", v: 100, p: 0 }]);
  assert.equal(ctx.S.total, 7);
  assert.throws(() => registerFx("add", () => {}), /twice/);
  _clearFx();
});
