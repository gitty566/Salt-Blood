// Content lint: every storylet must reference things that exist. Catches the
// mistakes that writing a lot of content by hand invites (typoed ids, a {role}
// with no role, a $variable nothing defines, a probability that isn't a number).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DATA } from "../src/data/index.js";

const BUILTIN_TEXT = new Set(["you", "d", "city", "place", "myFac"]);
const BUILTIN_SCOPE = new Set(["you", "d", "city", "place", "myFac"]);
const NPC_ATTR = new Set(["", "first", "fac", "short", "kind", "lineage", "they", "them", "their"]);
const OP_ATTR = new Set(["", "fac", "d", "target"]);
const TAGS = new Set(), USES = new Set();
for (const c of Object.values(DATA.CITIES)) for (const d of Object.values(c.districts)) for (const p of Object.values(d.places)) { TAGS.add(p.tag); USES.add(p.use); }
const KINDS = new Set(Object.keys(DATA.KINDS));
const LINS = new Set(DATA.ALL_LINEAGES);
const MOONS = new Set(["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"]);

function walk(s, fn) {
  const texts = [s.title, s.text];
  const fx = [];
  const conds = [...(s.req || []), ...(s.reqAfter || [])];
  for (const c of s.choices) {
    texts.push(c.t, c.ok?.text, c.fail?.text, c.fight?.why);
    fx.push(...(c.fx || []), ...(c.ok?.fx || []), ...(c.fail?.fx || []), ...(c.fight?.onWin || []), ...(c.fight?.onLose || []), ...(c.fight?.onFlee || []));
    conds.push(...(c.req || []));
  }
  for (const e of fx) if (e.text) texts.push(e.text);
  fn({ texts: texts.filter(Boolean), fx, conds });
}
const flatConds = (list) => list.flatMap((c) => [c, ...(c.c ? flatConds([c.c]) : []), ...(c.of ? flatConds(c.of) : [])]);

test("content: every placeholder, $variable and id in a storylet points at something real", () => {
  const errs = [];
  for (const [id, s] of Object.entries(DATA.STORYLETS)) {
    const roles = s.roles || {};
    const kindOf = (name) => roles[name]?.who;
    walk(s, ({ texts, fx, conds }) => {
      // text placeholders
      for (const t of texts) for (const [, key] of t.matchAll(/\{([a-zA-Z0-9_.]+)\}/g)) {
        const [role, attr = ""] = key.split(".");
        if (BUILTIN_TEXT.has(role) && !attr) continue;
        if (role === "myFac" && attr === "") continue;
        const w = kindOf(role);
        if (!w) { errs.push(`${id}: {${key}} has no role`); continue; }
        if (w === "npc" && !NPC_ATTR.has(attr)) errs.push(`${id}: {${key}} unknown npc attribute`);
        if (w === "op" && !OP_ATTR.has(attr)) errs.push(`${id}: {${key}} unknown op attribute`);
        if ((w === "faction" || w === "threat") && attr && attr !== "short") errs.push(`${id}: {${key}} unknown attribute`);
      }
      // fx
      for (const e of fx) {
        if ("p" in e) assert.equal(typeof e.p, "number", `${id}: fx ${e.fx} has a non-numeric probability p`);
        for (const v of Object.values(e)) {
          if (typeof v !== "string" || v[0] !== "$") continue;
          const [role, attr] = v.slice(1).split(".");
          if (BUILTIN_SCOPE.has(role) && !attr) continue;
          if (!roles[role]) errs.push(`${id}: ${v} has no role`);
          else if (attr && !["fac", "d", "target"].includes(attr)) errs.push(`${id}: ${v} unknown attribute`);
        }
        if (["item", "takeItem"].includes(e.fx) && !DATA.ITEMS[e.id]) errs.push(`${id}: item ${e.id}`);
        if (e.fx === "skill" && !DATA.SKILLS[e.k]) errs.push(`${id}: skill ${e.k}`);
        if (e.fx === "meter" && !["pressure", "moral", "power"].includes(e.k)) errs.push(`${id}: meter ${e.k}`);
        if (e.fx === "res" && !["wealth", "muscle", "secrecy", "lore"].includes(e.k)) errs.push(`${id}: res ${e.k}`);
        if (e.fx === "threat" && e.id?.[0] !== "$" && !DATA.THREATS[e.id]) errs.push(`${id}: threat ${e.id}`);
        if (e.fx === "lore" && !DATA.ENEMIES[e.tpl]) errs.push(`${id}: lore ${e.tpl}`);
        if (e.fx === "balance" && !DATA.PRESSURES[e.pr]) errs.push(`${id}: balance pressure ${e.pr}`);
        if (e.fx === "trait" && !DATA.TRAITS[e.id]) errs.push(`${id}: trait ${e.id}`);
        if (e.fx === "drive" && !["ambition", "loyalty", "fear", "hunger", "love"].includes(e.k)) errs.push(`${id}: drive ${e.k}`);
        for (const k of ["f", "a", "b"]) if (typeof e[k] === "string" && e[k][0] !== "$" && !["bond", "relate"].includes(e.fx) && !DATA.FACTIONS[e[k]]) errs.push(`${id}: faction ${e[k]} in ${e.fx}`);
      }
      // conditions
      for (const c of flatConds(conds)) {
        if (["kind", "notKind"].includes(c.q)) for (const k of c.in) if (!KINDS.has(k)) errs.push(`${id}: kind ${k}`);
        if (c.q === "lineage") for (const k of c.in) if (!LINS.has(k)) errs.push(`${id}: lineage ${k}`);
        if (c.q === "tag") for (const k of c.in) if (!TAGS.has(k)) errs.push(`${id}: tag ${k}`);
        if (c.q === "use") for (const k of c.in) if (!USES.has(k)) errs.push(`${id}: use ${k}`);
        if (c.q === "moon" && !MOONS.has(c.is)) errs.push(`${id}: moon ${c.is}`);
        if (c.q === "has" && !DATA.ITEMS[c.item]) errs.push(`${id}: has ${c.item}`);
        if (c.q === "skill" && !DATA.SKILLS[c.k]) errs.push(`${id}: skill ${c.k}`);
        if (c.q === "alive" && !DATA.FACTIONS[c.f]) errs.push(`${id}: alive ${c.f}`);
        if (c.q === "seen" && !DATA.STORYLETS[c.id]) errs.push(`${id}: seen ${c.id}`);
        if (c.q === "threat" && c.id && !DATA.THREATS[c.id]) errs.push(`${id}: threat ${c.id}`);
      }
    });
    // roles
    for (const [name, r] of Object.entries(roles)) {
      if (BUILTIN_SCOPE.has(name)) errs.push(`${id}: role "${name}" hides the built-in {${name}}`);
      for (const k of [...(r.kind || []), ...(r.notKind || [])]) if (!KINDS.has(k)) errs.push(`${id}: role ${name} kind ${k}`);
      for (const l of r.lineage || []) if (!LINS.has(l)) errs.push(`${id}: role ${name} lineage ${l}`);
      if (r.withYou && !["friend", "kin", "lover", "rival", "grudge", "sire", "mentor", "packmate", "debt"].includes(r.withYou)) errs.push(`${id}: role ${name} withYou ${r.withYou}`);
      if (r.hostileTo && r.hostileTo[0] === "$" && !roles[r.hostileTo.slice(1).split(".")[0]] && !BUILTIN_SCOPE.has(r.hostileTo.slice(1))) errs.push(`${id}: role ${name} hostileTo ${r.hostileTo}`);
    }
    if (s.w !== undefined) assert.ok(typeof s.w === "number" && s.w > 0, `${id}: weight`);
    for (const c of s.choices) if (c.check) assert.ok(c.check.dc >= 6 && c.check.dc <= 20, `${id}: dc ${c.check.dc}`);
  }
  assert.deepEqual(errs, []);
});

test("content: every enemy and item is complete and every shop sells real things", () => {
  for (const [id, e] of Object.entries(DATA.ENEMIES)) {
    assert.ok(e.n && e.icon && e.lvl > 0 && e.hp > 0 && e.atk > 0 && Array.isArray(e.tags), `enemy ${id}`);
    assert.ok(e.dmg === "smart" || DATA.DMG[e.dmg], `enemy ${id} damage ${e.dmg}`);
    for (const k of [...Object.keys(e.weak), ...Object.keys(e.resist)]) assert.ok(DATA.DMG[k], `enemy ${id} weak/resist ${k}`);
    for (const a of e.abil) if (a.dmg) assert.ok(DATA.DMG[a.dmg], `enemy ${id} ability ${a.n}`);
  }
  for (const [id, i] of Object.entries(DATA.ITEMS)) {
    assert.ok(i.n && i.icon && typeof i.price === "number", `item ${id}`);
    if (i.slot === "weapon") assert.ok(DATA.DMG[i.dmg], `item ${id} damage`);
    if (i.use?.dmg) assert.ok(DATA.DMG[i.use.dmg.type], `item ${id} use damage`);
  }
  for (const id of [...DATA.SHOP_BASE, ...Object.values(DATA.SHOP_STOCK).flat()]) assert.ok(DATA.ITEMS[id] && DATA.ITEMS[id].price > 0, `shop ${id}`);
  for (const id of Object.values(DATA.DROPS)) assert.ok(DATA.ITEMS[id], `drop ${id}`);
  for (const t of Object.values(DATA.LINEAGE_FOE).concat(Object.values(DATA.FACTION_FOE))) assert.ok(DATA.ENEMIES[t], `foe ${t}`);
});
