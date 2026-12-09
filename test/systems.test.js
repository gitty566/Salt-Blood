import { test } from "node:test";
import assert from "node:assert/strict";
import { DATA } from "../src/data/index.js";
import { newGame, loadGame } from "../src/play/game.js";
import { serialize } from "../src/core/save.js";
import { advanceTime } from "../src/sim/world.js";
import { checkInvariants } from "../src/sim/invariants.js";
import { N, D, npcs, alive, active, hostile } from "../src/sim/util.js";
import { edgesOf } from "../src/sim/relations.js";


import { P, deed, standing, pmods, give, has, maxHP, tally, joinFaction } from "../src/play/character.js";
import { combatAct, closeCombat } from "../src/play/combat.js";
import { act } from "../src/play/actions.js";
import { checkRanks, ladders, trialDue } from "../src/play/ranks.js";
import { maybeOpenCase, openCases, caseGuesses } from "../src/play/cases.js";
import { postBounties, board } from "../src/play/bounties.js";
import { crimeBoss, heat } from "../src/play/crime.js";
import { jobFits, heirs, continueAs } from "../src/play/life.js";
import { shopHere, priceOf, travelCost } from "../src/play/economy.js";
import { canEnter } from "../src/play/beyond.js";
import { cast, openStorylet, chooseStory, closeStory } from "../src/play/storylets.js";
import { botRun } from "../src/dev/bot.js";

const game = (lin = "mortal.hunter", seed = "sys", extra = {}) => newGame(seed, { name: "Rin Calloway", lin, bg: "drifter", city: "marrow", ...extra }, { warmup: 3 });
/** a character who passes any check */
function ace(ctx) { const p = P(ctx); for (const k in p.base) p.base[k] = 40; for (const k in DATA.SKILLS) p.skills[k] = 5; ctx.bus.emit("mods"); p.hp = maxHP(ctx); }
/** win the current fight at once */
function winFight(ctx) { for (const f of ctx.S.combat.foes) { f.hp = 1; f.fx.stun = 9; f.def = 0; } while (!ctx.S.combat.over) combatAct(ctx, "attack"); const r = ctx.S.combat.result; closeCombat(ctx); return r; }
const placeWith = (ctx, city, pred) => { for (const id of ctx.S.world.cities[city].districts) for (const pl of D(ctx, id).places) if (pred(pl, D(ctx, id))) return `${id}/${pl.id}`; return null; };
const clear = (ctx) => { ctx.S.story = null; ctx.S.combat = null; };

test("M4 data is wired: lineages, items, enemies, places and kinds all exist", () => {
  for (const [r, R] of Object.entries(DATA.REALMS)) {
    for (const l of R.enter.lineages || []) assert.ok(DATA.ALL_LINEAGES.includes(l), `${r} ${l}`);
    if (R.enter.item) assert.ok(DATA.ITEMS[R.enter.item], `${r} item`);
    for (const t of R.enter.needThreat || []) assert.ok(DATA.THREATS[t], t);
    for (const [z, Z] of Object.entries(R.zones)) { for (const f of Z.foes) assert.ok(DATA.ENEMIES[f], `${z} ${f}`); for (const it of Z.finds) assert.ok(DATA.ITEMS[it], `${z} ${it}`); if (Z.court) assert.ok(DATA.FACTIONS[Z.court], Z.court); }
  }
  for (const [id, R] of Object.entries(DATA.RECIPES)) for (const it of [...Object.keys(R.needs), ...Object.keys(R.out)]) assert.ok(DATA.ITEMS[it], `${id} ${it}`);
  for (const list of [DATA.SHOP_BASE, ...Object.values(DATA.SHOP_STOCK)]) for (const it of list) assert.ok(DATA.ITEMS[it], it);
  for (const J of Object.values(DATA.CRIME_JOBS)) { if (J.fail) assert.ok(DATA.ENEMIES[J.fail], J.fail); if (J.fight && J.fight !== "rival") assert.ok(DATA.ENEMIES[J.fight], J.fight); }
  const tags = new Set(Object.values(DATA.CITIES).flatMap((c) => Object.values(c.districts).flatMap((d) => d.places.map((p) => p.tag))));
  for (const [id, J] of Object.entries(DATA.JOBS)) { assert.ok(J.where.some((t) => tags.has(t)), `${id} has somewhere to work`); assert.equal(J.titles.length, 4); assert.equal(J.pay.length, 4); }
  for (const k of Object.keys(DATA.KINDS)) { assert.equal(DATA.KIND_RANKS[k]?.length, 4, k); assert.ok(DATA.CASE_SIGNS[k]?.length === 3, k); for (const d of DATA.CASE_DECOYS[k]) assert.ok(DATA.KINDS[d], d); }
  for (const f of DATA.FACTION_IDS) assert.equal(DATA.FACTIONS[f].ranks.length, 4, f);
});

test("ranks: one engine climbs your kind's ladder, and the title's bonus applies", () => {
  const ctx = game("mortal.hunter", "rk1");
  const dmg0 = pmods(ctx).dmg;
  assert.equal(P(ctx).rk.kind, 0);
  tally(ctx, "cases", 3);
  assert.deepEqual(checkRanks(ctx), ["Hunter"]);
  assert.ok(pmods(ctx).dmg > dmg0);
  assert.equal(ladders(ctx)[0].title, "Hunter");
  assert.ok(ladders(ctx)[0].next.reqs.some((r) => /cases closed/.test(r.text)));
});

test("faction ranks need time, deeds and, past the first, a trial", () => {
  const ctx = game("mortal.scholar", "rk2");
  ace(ctx);
  const p = P(ctx);
  deed(ctx, "lantern", 40, "test"); joinFaction(ctx, "lantern");
  advanceTime(ctx, 11 * 5);
  for (let i = 0; i < 3; i++) deed(ctx, "lantern", 2, "work");
  p.lvl = 3;
  checkRanks(ctx);
  assert.equal(p.rank, 1);
  deed(ctx, "lantern", 40, "test"); advanceTime(ctx, 25 * 5);
  for (let i = 0; i < 6; i++) deed(ctx, "lantern", 1, "work");
  p.lvl = 8;
  checkRanks(ctx);
  assert.equal(p.rank, 1, "no promotion without the trial");
  assert.equal(trialDue(ctx), true);
  // the trial storylet passes it
  clear(ctx);
  // Lantern has no enemies in Saint-Marrow, so the trial is a task, not a fight
  const s = DATA.STORYLETS.faction_trial_task;
  let sc = null; for (let i = 0; i < 30 && !sc; i++) sc = cast(ctx, s);
  assert.ok(sc, "the trial can be cast");
  openStorylet(ctx, "faction_trial_task", sc);
  chooseStory(ctx, 1); // the persuasion route, which an ace passes
  closeStory(ctx);
  checkRanks(ctx);
  assert.equal(p.rank, 2);
});

test("cases: a dark rumor about a real killer becomes a case you can close", () => {
  const ctx = game("mortal.investigator", "case1");
  ace(ctx);
  const p = P(ctx);
  const killer = npcs(ctx, (n) => active(n) && n.city === "marrow" && n.kind === "vampire")[0];
  const d = killer.home.split("/")[0];
  const r = { id: "rx", t: "victim", city: "marrow", d, text: "A body, drained pale.", rel: 0.8, npcs: [killer.id], data: { culprit: killer.id, kind: "vampire" } };
  const c = maybeOpenCase(ctx, r, true);
  assert.ok(c && c.kind === "vampire");
  assert.equal(caseGuesses(ctx, c).length, 4);
  assert.ok(caseGuesses(ctx, c).includes("vampire"));
  assert.equal(act(ctx, "solve", `${c.id}:vampire`).ok, false, "two clues first");
  p.loc = `${d}/${D(ctx, d).places[0].id}`;
  for (let i = 0; i < 3; i++) { clear(ctx); act(ctx, "investigate", c.id); }
  assert.equal(c.clues, 3);
  clear(ctx);
  // a wrong answer costs a life and a clue
  act(ctx, "solve", `${c.id}:${caseGuesses(ctx, c).find((k) => k !== "vampire")}`);
  assert.equal(c.wrong, 1);
  clear(ctx);
  c.clues = 3;
  act(ctx, "solve", `${c.id}:vampire`);
  assert.ok(ctx.S.combat, "the right answer is a fight");
  assert.equal(ctx.S.combat.spec.edge, 30);
  assert.equal(winFight(ctx), "win");
  assert.equal(c.closed, "solved");
  assert.equal(p.stats.cases, 1);
  assert.equal(killer.status, "dead");
  assert.equal(openCases(ctx).length, 0);
});

test("bounties: real targets, dead or alive", () => {
  const ctx = game("werewolf.ragekin", "bty");
  ace(ctx);
  const p = P(ctx);
  for (const f of DATA.FACTION_IDS) deed(ctx, f, 5, "test", { spread: false });
  postBounties(ctx);
  const b = board(ctx)[0];
  assert.ok(b, "something is posted");
  const n = N(ctx, b.target);
  assert.ok(alive(n) && (n.threat || hostile(ctx, b.by, n.fac)), "posted by an enemy, or on a threat's servant");
  p.loc = placeWith(ctx, "marrow", (pl) => pl.use === "social");
  assert.ok(act(ctx, "takebounty", b.id).ok);
  const before = p.money;
  let tries = 0;
  // other fights can find you on the way (an ambush, an avenger): only the bounty's own fight counts
  while (ctx.S.combat?.spec.tag?.bounty !== b.id && tries++ < 20) { clear(ctx); act(ctx, "track", `${b.id}|alive`); }
  assert.equal(ctx.S.combat?.spec.tag?.bounty, b.id, "tracked them down");
  winFight(ctx);
  assert.equal(b.done, "alive");
  assert.equal(n.status, "jailed");
  assert.ok(p.money >= before + Math.round(b.pay * 1.3) - 1);
  assert.equal(p.stats.bounties, 1);
});

test("crime: the street factions give work where they hold ground, and heat gets you arrested", () => {
  const ctx = game("mortal.hunter", "crime");
  ace(ctx);
  const p = P(ctx);
  const f = DATA.FACTION_IDS.find((x) => DATA.FACTIONS[x].crime && npcs(ctx, (n) => n.fac === x && n.city === "marrow").length);
  const loc = placeWith(ctx, "marrow", (pl, d) => (d.control[f] || 0) >= 10);
  p.loc = loc;
  assert.equal(crimeBoss(ctx), null, "strangers get no work");
  deed(ctx, f, 20, "test", { spread: false });
  assert.equal(crimeBoss(ctx), f);
  const s0 = standing(ctx, f);
  const r = act(ctx, "crime", "collect");
  assert.ok(r.ok, r.text);
  clear(ctx);
  assert.ok(standing(ctx, f) > s0 || p.stats.crimes === 0);
  // the old bug: a member can still do street work at the places they control
  joinFaction(ctx, f);
  assert.equal(crimeBoss(ctx), f);
  heat(ctx, 100);
  const lost = p.lost;
  let arrested = false;
  ctx.bus.on("arrested", () => { arrested = true; });
  for (let i = 0; i < 40 && !arrested; i++) ctx.bus.emit("day", ctx);
  assert.ok(arrested, "high heat ends in a cell");
  assert.ok(p.lost > lost);
});

test("jobs: one rule for who can be hired; the sun-bound can't take day work", () => {
  const ctx = game("vampire.sired", "job");
  const bar = { tag: "bar" }, office = { tag: "office" }, hosp = { tag: "hospital" };
  assert.equal(jobFits(ctx, "bartender", bar), true, "night work is fine for a vampire");
  assert.match(String(jobFits(ctx, "server", { tag: "diner" })), /sun/);
  assert.match(String(jobFits(ctx, "lawyer", office)), /degree/);
  assert.match(String(jobFits(ctx, "nurse", hosp)), /degree|Medicine/);
  const m = game("mortal.investigator", "job2");
  ace(m);
  const p = P(m);
  p.loc = placeWith(m, "marrow", (pl) => pl.tag === "bar");
  let tries = 0;
  while (!p.job && tries++ < 5) { clear(m); act(m, "apply", "bartender"); }
  assert.equal(p.job.id, "bartender");
  const money0 = p.money;
  m.S.time.slot = 3;
  for (let i = 0; i < 12; i++) { clear(m); m.S.time.slot = 3; act(m, "work"); }
  assert.ok(p.money > money0);
  assert.ok(p.job.lvl >= 1, "steady work gets you promoted");
});

test("family: love, a child who is a real NPC, and carrying on as your heir", () => {
  const ctx = game("practitioner.hearthcraft", "fam");
  ace(ctx);
  const p = P(ctx);
  const n = npcs(ctx, (x) => active(x) && x.city === "marrow" && x.kind === "mortal" && x.age >= 20 && !edgesOf(ctx, x.id).some((e) => e.t === "lover"))[0];
  n.mem.player = { v: 70, met: 0, notes: [] };
  n.places.day = n.places.night = p.loc; // have them where you are
  const r = act(ctx, "court", n.id);
  assert.ok(r.ok, r.text);
  clear(ctx);
  if (p.spouse !== n.id) { act(ctx, "court", n.id); clear(ctx); }
  assert.equal(p.spouse, n.id);
  p.loc = p.home;
  assert.ok(act(ctx, "child").ok);
  clear(ctx);
  const kid = N(ctx, p.children[0]);
  assert.ok(kid && kid.age === 0);
  // years later
  kid.age = 20;
  assert.deepEqual(heirs(ctx).map((x) => x.id).includes(kid.id), true);
  p.dead = { cause: "test", day: ctx.S.time.day };
  const old = { money: p.money, name: p.name };
  const heir = continueAs(ctx, kid.id);
  assert.ok(heir && P(ctx).name === kid.name && P(ctx).gen === 2);
  assert.equal(kid.status, "gone");
  assert.ok(P(ctx).money >= Math.round(old.money * 0.6));
  assert.deepEqual(checkInvariants(ctx, "heir: "), []);
});

test("shops: stock follows who holds the district; prices follow how they feel about you", () => {
  const ctx = game("mortal.hunter", "shop");
  const p = P(ctx);
  p.loc = placeWith(ctx, "marrow", (pl) => pl.tag === "shop") || placeWith(ctx, "greywater", (pl) => pl.tag === "shop");
  p.city = p.loc.split(".")[0];
  const s = shopHere(ctx);
  assert.ok(s && s.stock.length >= DATA.SHOP_BASE.length);
  if (s.owner) {
    const base = priceOf(ctx, "knife");
    deed(ctx, s.owner, 70, "test", { spread: false });
    assert.ok(priceOf(ctx, "knife") < base);
    deed(ctx, s.owner, -200, "test", { spread: false });
    assert.ok(shopHere(ctx).closed, "the hunted are turned away");
  }
  // travel: the car makes it cheaper (the old game's car upgrades did nothing)
  const t0 = travelCost(ctx);
  p.car = { upg: {} };
  assert.ok(travelCost(ctx) < t0);
  p.car.upg.engine = 2;
  assert.ok(travelCost(ctx) < DATA.TRAVEL_COST[1]);
});

test("havens: buy one, sleep there, craft at the bench", () => {
  const ctx = game("mortal.hunter", "haven");
  ace(ctx);
  const p = P(ctx);
  p.money = 99999;
  p.loc = placeWith(ctx, "marrow", (pl) => pl.use === "home" && `${pl.id}` !== p.home.split("/")[1]);
  assert.ok(act(ctx, "buyhaven").ok); clear(ctx);
  assert.ok(act(ctx, "upgrade", "workshop").ok); clear(ctx);
  give(ctx, "salt", 2); give(ctx, "sigil_chalk");
  assert.ok(act(ctx, "craft", "hex_bag").ok); clear(ctx);
  assert.ok(has(ctx, "hex_bag"));
  assert.ok(act(ctx, "rest").ok, "you can sleep at a haven");
});

test("the Beyond: the living can't walk into the Gloaming; a death-rite lets them, for three days", () => {
  const ctx = game("mortal.sensitive", "gloam");
  ace(ctx);
  const p = P(ctx);
  assert.equal(canEnter(ctx, "gloaming").ok, false);
  assert.equal(act(ctx, "enter", "gloaming").ok, false);
  p.loc = placeWith(ctx, "marrow", (pl) => pl.tag === "cemetery");
  assert.ok(canEnter(ctx, "gloaming").rite, "at a cemetery a rite is possible");
  // a sensitive can step into the Thinning freely
  assert.equal(canEnter(ctx, "thinning").ok, true);
  assert.ok(act(ctx, "enter", "gloaming|rite").ok);
  clear(ctx);
  assert.equal(p.beyond?.realm, "gloaming");
  assert.ok(p.beyond.deadline);
  assert.equal(act(ctx, "go", p.home).ok, false, "no walking home from the land of the dead");
  advanceTime(ctx, 5 * 5);
  assert.ok(p.dead, "it keeps those who stay too long");
  const g = game("dead.haunt", "gloam2");
  assert.equal(canEnter(g, "gloaming").ok, true, "the dead come and go");
  const c = game("celestial.host", "choir");
  assert.equal(canEnter(c, "choir").ok, true);
  P(c).flags.fallen = true;
  assert.equal(canEnter(c, "choir").ok, false);
});

test("the Beyond: explore, go deeper, come back to where you left", () => {
  const ctx = game("werewolf.ragekin", "thin");
  ace(ctx);
  const p = P(ctx), from = p.loc;
  assert.ok(act(ctx, "enter", "thinning").ok); clear(ctx);
  for (let i = 0; i < 4; i++) { clear(ctx); act(ctx, "explore"); if (ctx.S.combat) winFight(ctx); }
  clear(ctx);
  assert.ok(act(ctx, "zone", "totems").ok); clear(ctx);
  assert.ok(act(ctx, "special").ok); clear(ctx);
  if (ctx.S.combat) winFight(ctx);
  assert.ok(act(ctx, "leave").ok);
  assert.equal(p.beyond, null); assert.equal(p.loc, from);
});

test("threats: learn enough and you can face one; winning ends it in the world", () => {
  const ctx = game("mortal.hunter", "threat");
  ace(ctx);
  const th = Object.values(ctx.S.world.threats).find((t) => t.active);
  const p = P(ctx);
  p.city = th.city; p.loc = `${th.lair}/${D(ctx, th.lair).places[0].id}`;
  assert.equal(act(ctx, "confront", th.id).ok, false, "you need to know what you're facing");
  p.threatLore[th.id] = 3;
  assert.ok(act(ctx, "confront", th.id).ok);
  assert.ok(ctx.S.combat.foes[0].boss);
  assert.equal(winFight(ctx), "win");
  assert.equal(th.active, false);
  assert.ok(ctx.S.world.chronicle.some((e) => e.t === "threat_end" && e.data.threat === th.id));
  assert.equal(p.stats.threats, 1);
});

test("arcs: the Heartwood runs start to finish through its storylets", () => {
  const ctx = game("practitioner.rootsworn", "arc", { city: "ashgrove" });
  ace(ctx);
  const p = P(ctx);
  p.loc = "ashgrove.preserve/heartwood";
  const run = (id, choice = 0) => {
    clear(ctx);
    const s = DATA.STORYLETS[id];
    let sc = null; for (let i = 0; i < 30 && !sc; i++) sc = cast(ctx, s);
    assert.ok(sc, `${id} castable`);
    openStorylet(ctx, id, sc); chooseStory(ctx, choice);
    if (ctx.S.combat) winFight(ctx);
    if (ctx.S.story) closeStory(ctx);
  };
  run("heartwood_wilt");
  assert.equal(p.arcs.a_heartwood.stage, 1);
  ctx.S.time.day += 2;
  run("heartwood_poisoner", 0);
  assert.equal(p.arcs.a_heartwood.stage, 2);
  run("heartwood_rite");
  assert.equal(p.arcs.a_heartwood.done, "done");
});

test("two months of bot play with every M4 system keeps the world sound, and saves round-trip", () => {
  for (const lin of ["mortal.investigator", "vampire.gravebound", "werewolf.bitten", "infernal.broker", "dead.wraith"]) {
    const ctx = game(lin, `m4bot-${lin}`);
    botRun(ctx, 60);
    assert.deepEqual(checkInvariants(ctx, `${lin}: `), []);
    const json = serialize(ctx);
    const back = loadGame(json);
    assert.equal(serialize(back), json);
    botRun(back, 5);
  }
});

test("saving mid-case and mid-Beyond and continuing matches never stopping", () => {
  const a = game("fae.wildling", "same4");
  const b = game("fae.wildling", "same4");
  botRun(a, 30);
  botRun(b, 15);
  const c = loadGame(serialize(b));
  botRun(c, a.S.time.day - c.S.time.day);
  assert.equal(serialize(c), serialize(a));
});


