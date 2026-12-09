// Play Lab: the autopilot plays one lineage of every kind across several seeds
// and cities, then reports how each kind fared (deaths, level, money, kills),
// which storylets fired, which never did, and any text that rendered badly.
//
//   node tools/play-lab.mjs [--seeds 4] [--days 60] [--kind vampire] [--all-lineages]

import { DATA } from "../src/data/index.js";
import { newGame } from "../src/play/game.js";
import { botStep } from "../src/dev/bot.js";
import { P } from "../src/play/character.js";
import { knownAbilities } from "../src/play/abilities.js";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const SEEDS = +arg("seeds", 4), DAYS = +arg("days", 60), ONLY = arg("kind", null);
const ALL = process.argv.includes("--all-lineages");
const CITIES = Object.keys(DATA.CITIES);
const BGS = Object.keys(DATA.BACKGROUNDS);

const lineages = Object.entries(DATA.KINDS)
  .filter(([k]) => !ONLY || k === ONLY)
  .flatMap(([k, K]) => (ALL ? Object.keys(K.lineages) : [Object.keys(K.lineages)[0]]).map((l) => `${k}.${l}`));

const fired = {}, bad = new Set(), errors = [];
const used = {}, usedOk = {}, known = new Set();
const rows = [];
const t0 = Date.now();

const BAD_TEXT = /\{[a-zA-Z.]+\}|undefined|NaN|\[object/;
function checkStory(st) {
  if (!st) return;
  for (const t of [st.title, st.text, st.result, ...st.choices.map((c) => c.t)]) if (t && BAD_TEXT.test(t)) bad.add(`${st.id}: ${t.match(BAD_TEXT)[0]} in "${t.slice(0, 70)}…"`);
}

for (const lin of lineages) {
  const acc = { lin, runs: 0, deaths: 0, causes: {}, lvl: 0, money: 0, kills: 0, stories: 0, days: 0, nodes: 0, abil: 0, bonds: 0, made: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const city = CITIES[s % CITIES.length];
    let ctx;
    try {
      ctx = newGame(`lab-${lin}-${s}`, { name: "Lab Rat", lin, bg: BGS[s % BGS.length], city }, { warmup: 7 });
      const start = ctx.S.time.day, end = start + DAYS;
      ctx.bus.on("ability", (e) => { used[e.id] = (used[e.id] || 0) + 1; if (e.ok) usedOk[e.id] = (usedOk[e.id] || 0) + 1; acc.abil++; });
      let lastStory = null;
      for (let i = 0; i < DAYS * 80 && ctx.S.time.day < end && !P(ctx).dead; i++) {
        botStep(ctx);
        const st = ctx.S.story;
        if (st && st !== lastStory) { lastStory = st; fired[st.id] = (fired[st.id] || 0) + 1; acc.stories++; checkStory(st); }
        if (st?.result) checkStory(st);
      }
      const p = P(ctx);
      acc.runs++; acc.days += ctx.S.time.day - start;
      acc.lvl += p.lvl; acc.money += p.money; acc.kills += p.stats.kills;
      acc.nodes += Object.values(p.paths).reduce((a, b) => a + b, 0); acc.bonds += Object.keys(p.bonds).length;
      acc.made += Object.values(ctx.S.world.npcs).filter((n) => n.sire === "you").length;
      for (const a of knownAbilities(ctx)) known.add(a.id);
      if (p.dead) { acc.deaths++; const c = p.dead.cause.replace(/^killed by /, ""); acc.causes[c] = (acc.causes[c] || 0) + 1; }
    } catch (e) {
      errors.push(`${lin} seed ${s}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`);
    }
  }
  rows.push(acc);
  process.stderr.write(".");
}
process.stderr.write("\n");

const pad = (s, n) => String(s).padEnd(n), num = (v, n) => String(v).padStart(n);
console.log(`\nPlay Lab: ${lineages.length} lineages × ${SEEDS} seeds × ${DAYS} days  (${((Date.now() - t0) / 1000).toFixed(1)}s)\n`);
console.log(`${pad("lineage", 26)}${num("dead", 6)}${num("lvl", 6)}${num("nodes", 6)}${num("abil", 6)}${num("bond", 5)}${num("made", 5)}${num("money", 8)}${num("kills", 7)}${num("story/d", 9)}  killed by`);
for (const r of rows) {
  const n = Math.max(1, r.runs);
  const causes = Object.entries(r.causes).sort((a, b) => b[1] - a[1]).map(([c, k]) => `${c}×${k}`).join(", ");
  console.log(`${pad(r.lin, 26)}${num(`${r.deaths}/${r.runs}`, 6)}${num((r.lvl / n).toFixed(1), 6)}${num((r.nodes / n).toFixed(1), 6)}${num(Math.round(r.abil / n), 6)}${num((r.bonds / n).toFixed(1), 5)}${num((r.made / n).toFixed(1), 5)}${num(Math.round(r.money / n), 8)}${num((r.kills / n).toFixed(1), 7)}${num((r.stories / Math.max(1, r.days)).toFixed(2), 9)}  ${causes}`);
}
const tot = rows.reduce((a, r) => ({ runs: a.runs + r.runs, deaths: a.deaths + r.deaths }), { runs: 0, deaths: 0 });
console.log(`\nDeath rate: ${tot.deaths}/${tot.runs} (${Math.round((100 * tot.deaths) / Math.max(1, tot.runs))}%)`);

const ids = Object.keys(DATA.STORYLETS);
const never = ids.filter((id) => !fired[id]);
const top = Object.entries(fired).sort((a, b) => b[1] - a[1]).slice(0, 8);
console.log(`Storylets fired: ${ids.length - never.length}/${ids.length}. Most frequent: ${top.map(([id, k]) => `${id}×${k}`).join(", ")}`);
if (never.length) console.log(`Never fired (${never.length}): ${never.join(", ")}`);
const unused = [...known].filter((id) => !usedOk[id]);
console.log(`Abilities used: ${Object.keys(usedOk).length}/${known.size} known ever succeeded. Most used: ${Object.entries(used).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, k]) => `${id}×${k}`).join(", ")}`);
if (unused.length) console.log(`Known but never succeeded (${unused.length}): ${unused.join(", ")}`);
if (bad.size) { console.log(`\nBad text (${bad.size}):`); for (const b of bad) console.log(`  ${b}`); }
if (errors.length) { console.log(`\nErrors (${errors.length}):`); for (const e of errors) console.log(`  ${e}`); process.exitCode = 1; }
