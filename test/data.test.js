import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DATA } from "../src/data/index.js";

const { FACTIONS, FACTION_IDS, STANCES, CITIES, PRESENCE, KINDS, ALL_LINEAGES, lineageInfo, LEADERS, THREATS, CULTURES, CELESTIAL, INFERNAL, FAE_NAMES } = DATA;

test("districts: control sums <= 100, adjacency is valid and symmetric, factions exist", () => {
  for (const [cid, C] of Object.entries(CITIES)) {
    for (const [did, d] of Object.entries(C.districts)) {
      const tot = Object.values(d.control).reduce((a, b) => a + b, 0);
      assert.ok(tot <= 100, `${cid}.${did} control ${tot}`);
      for (const f of Object.keys(d.control)) assert.ok(FACTIONS[f], `${cid}.${did} unknown faction ${f}`);
      for (const a of d.adj) {
        assert.ok(C.districts[a], `${cid}.${did} adj ${a} missing`);
        assert.ok(C.districts[a].adj.includes(did), `${cid}.${a} should list ${did} as adjacent`);
      }
      assert.ok(d.places.length >= 2, `${cid}.${did} has places`);
      const ids = new Set(d.places.map((p) => p.id));
      assert.equal(ids.size, d.places.length, `${cid}.${did} duplicate place ids`);
      const b = d.bal.h + d.bal.s + d.bal.w;
      assert.ok(b > 90 && b < 110, `${cid}.${did} balance sums to ${b}`);
    }
  }
});

test("factions: lineages, stances, presence and leaders all reference real things", () => {
  for (const f of FACTION_IDS) {
    for (const [l] of FACTIONS[f].kinds) assert.doesNotThrow(() => lineageInfo(l), `${f} kind ${l}`);
    assert.equal(FACTIONS[f].ranks.length, 4, `${f} ranks`);
    assert.ok(PRESENCE.some(([pf]) => pf === f), `${f} has a presence somewhere`);
  }
  const seen = new Set();
  for (const [a, b] of STANCES) {
    assert.ok(FACTIONS[a] && FACTIONS[b], `stance ${a}-${b}`);
    const k = [a, b].sort().join("|");
    assert.ok(!seen.has(k), `duplicate stance ${k}`);
    seen.add(k);
  }
  for (const [f, c] of PRESENCE) assert.ok(FACTIONS[f] && CITIES[c], `presence ${f}/${c}`);
  for (const L of LEADERS) {
    assert.ok(FACTIONS[L.fac], L.name);
    assert.ok(CITIES[L.city]?.districts[L.district], `${L.name} district ${L.city}.${L.district}`);
    assert.doesNotThrow(() => lineageInfo(L.lineage), L.name);
  }
});

test("threats: lairs and minion lineages exist", () => {
  for (const [id, T] of Object.entries(THREATS)) {
    assert.ok(CITIES[T.city]?.districts[T.lair], `${id} lair`);
    assert.doesNotThrow(() => lineageInfo(T.lineage), id);
  }
});

test("kinds: every lineage resolves; there are ~14 kinds", () => {
  assert.ok(Object.keys(KINDS).length >= 13 && Object.keys(KINDS).length <= 15);
  for (const l of ALL_LINEAGES) {
    const i = lineageInfo(l);
    assert.ok(i.might > 0 && i.vis >= 0, l);
  }
});

test("names: no canon names in any pool (hard or soft banned list)", () => {
  const terms = JSON.parse(readFileSync(new URL("../tools/banned-terms.json", import.meta.url), "utf8"));
  const banned = [...terms.hard, ...terms.soft].map((t) => t.replace(/^=/, "").toLowerCase());
  const pools = [...Object.values(CULTURES).flatMap((c) => [...c.first, ...c.last]), ...FAE_NAMES, ...LEADERS.map((l) => l.name)];
  for (const name of pools) for (const word of name.toLowerCase().split(/[\s"]+/)) assert.ok(!banned.includes(word), `pool name "${name}" is banned`);
  for (const r of [...CELESTIAL.roots, ...INFERNAL.roots]) for (const e of [...CELESTIAL.ends, ...INFERNAL.ends]) assert.ok(!banned.includes((r + e).toLowerCase()), `${r + e} is banned`);
});
