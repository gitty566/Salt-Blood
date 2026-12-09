// Developer mode: a drawer over the game with cheats, a storylet tester, the
// Sim Lab (faction power over time, operations, wars, "watch the world"), an NPC
// inspector and state tools (snapshots, rewind, console). Opened with ` or the
// Dev button once Developer mode is on in Settings (or the page has ?dev).

import { knownAbilities } from "../../play/abilities.js";
import { anchorsWeek } from "../../play/anchors.js";
import { aspectsOf, stir, tierOf, need, takeShaping, buildOffers } from "../../play/becoming.js";
import { invalidateMods } from "../../core/mods.js";
import { U, R, P } from "../state.js";
import { esc, btn, toast, att } from "../dom.js";
import { facCol } from "../art.js";
import { segs, shead } from "./common.js";
import { DATA } from "../../data/index.js";
import { F, N, D, alive, active, facName, today } from "../../sim/util.js";
import { whereIs, killNPC } from "../../sim/npcs.js";
import { edgesOf } from "../../sim/relations.js";
import { advanceTime } from "../../sim/world.js";
import { cast, openStorylet } from "../../play/storylets.js";
import { COND } from "../../play/effects.js";
import { heal, maxHP, maxPower, money, meter, deed, remember, standing, joinFaction } from "../../play/character.js";
import { combatAct } from "../../play/combat.js";
import { serialize } from "../../core/save.js";
import { loadGame } from "../../play/game.js";
import { track, historyOf } from "../../dev/history.js";
import { snapshot as digestSnap, buildDigest } from "./digest.js";

const TABS = [["cheats", "Cheats"], ["story", "Storylets"], ["lab", "Sim Lab"], ["people", "People"], ["state", "State"]];
export const devState = () => (U.dev ||= { open: false, tab: "cheats", q: "", trig: "", nq: "", npc: null, out: "", snaps: [], fac: "", watching: 0 });

// ---------------- panel ----------------
export function devButton() {
  return `<button type="button" id="devbtn" class="devbtn" data-h="devToggle" data-k="devbtn" title="Developer tools (\`)">Dev</button>`;
}
export function devPanel(ctx) {
  const d = devState();
  if (!d.open || !ctx) return "";
  track(ctx);
  const body = { cheats, story, lab, people, state }[d.tab](ctx, d);
  return `<aside class="devp" role="dialog" aria-label="Developer tools">
    <header class="devh"><b>Developer</b><span class="dim small">day ${ctx.S.time.day} · slot ${ctx.S.time.slot} · seed ${esc(ctx.S.seed)}</span>${btn("devToggle", "", "", { cls: "sq ghost", icon: "cross-mark", title: "Close (`)", k: "devx" })}</header>
    ${segs(TABS, "devTab", d.tab)}
    <div class="devb">${body}</div></aside>`;
}

// ---------------- cheats ----------------
function cheats(ctx, d) {
  const p = P();
  const places = [];
  for (const c of DATA.CITY_IDS) for (const dId of ctx.S.world.cities[c].districts) {
    const di = D(ctx, dId);
    for (const pl of di.places) places.push(`<option value="${c}|${dId}/${pl.id}" ${p.loc === `${dId}/${pl.id}` ? "selected" : ""}>${esc(DATA.CITIES[c].n)} · ${esc(di.n)} · ${esc(pl.n)}</option>`);
  }
  const facs = DATA.FACTION_IDS.map((f) => `<option value="${f}" ${d.fac === f ? "selected" : ""}>${esc(DATA.FACTIONS[f].n)} (${Math.round(standing(ctx, f))})</option>`).join("");
  const b = (h, arg, l) => btn(h, arg, l, { cls: "sm" });
  return `${shead("You")}
    <div class="devrow">${b("devCheat", "money", "+$1,000")}${b("devCheat", "xp", "+200 residue")}${b("devCheat", "heal", "Full health")}${b("devCheat", "calm", "Pressure 0")}${b("devCheat", "power", "Full power")}${b("devCheat", "moral", "Conscience +20")}${b("devCheat", "points", "+3 points")}</div>
    ${shead("The Becoming")}
    <div class="devrow">${b("devCheat", "turnnow", "A Turning, now")}${b("devCheat", "shape", "Take a Shaping")}${b("devCheat", "allnodes", "Every Aspect, full")}${b("devCheat", "cooldowns", "Reset ability cooldowns")}${b("devCheat", "depth16", "Depth 16")}${b("devCheat", "grooves", "Groove every ability")}${b("devCheat", "sever", "Send a crew after an anchor")}</div>
    ${shead("Go anywhere")}
    <select class="devsel" data-c="devGo" data-k="devgo" aria-label="Teleport">${places.join("")}</select>
    ${shead("Time (the world runs; you don't act)")}
    <div class="devrow">${b("devSkip", "1", "1 day")}${b("devSkip", "7", "1 week")}${b("devSkip", "30", "30 days")}${b("devSkip", "180", "180 days")}</div>
    ${shead("Standing")}
    <div class="devrow"><select class="devsel" data-c="devFac" data-k="devfac" aria-label="Faction"><option value="">Pick a faction…</option>${facs}</select>${b("devStand", "-25", "−25")}${b("devStand", "25", "+25")}${b("devCheat", "join", "Join")}</div>
    ${shead("People")}
    <div class="devrow">${b("devCheat", "meet", "Know everyone in this city")}${b("devCheat", "endfight", "Win this fight")}${b("devCheat", "endstory", "Close this scene")}</div>`;
}

// ---------------- storylets ----------------
/** why a storylet can or can't fire right now; never moves the game's dice */
function status(ctx, id) {
  const s = DATA.STORYLETS[id], p = P();
  const last = p.seen[id];
  if (last !== undefined && s.once) return ["done", "seen (once)"];
  if (last !== undefined && today(ctx) - last < (s.cd ?? 20)) return ["wait", `cooldown ${(s.cd ?? 20) - (today(ctx) - last)}d`];
  for (const c of s.req || []) if (c.q !== "chance" && !COND[c.q](ctx, c, {})) return ["no", `needs ${c.q}${c.in ? ` ${c.in.join("/")}` : ""}${c.gte !== undefined ? ` ≥${c.gte}` : ""}${c.lte !== undefined ? ` ≤${c.lte}` : ""}${c.is ? ` ${c.is}` : ""}`];
  const roles = Object.entries(s.roles || {});
  for (let i = 1; i <= roles.length; i++) {
    if (!cast(ctx, { roles: Object.fromEntries(roles.slice(0, i)) })) return ["no", `nobody to be ${roles[i - 1][0]}`];
  }
  if (s.reqAfter && !cast(ctx, s)) return ["no", "cast, but the scene doesn't fit"];
  return ["ok", "can fire"];
}
function story(ctx, d) {
  const rs = ctx.rng.state.slice(); // casting rolls dice: put them back afterwards
  const trig = [...new Set(Object.values(DATA.STORYLETS).flatMap((s) => s.on))].sort();
  const q = d.q.toLowerCase();
  const list = Object.entries(DATA.STORYLETS).filter(([id, s]) => (!q || id.includes(q) || s.title.toLowerCase().includes(q)) && (!d.trig || s.on.includes(d.trig)));
  let ok = 0;
  const rows = list.map(([id, s]) => {
    const [k, why] = status(ctx, id);
    if (k === "ok") ok++;
    return `<li class="devli st-${k}"><div><b>${esc(s.title)}</b> <code>${id}</code><small>${esc(s.on.join(", "))} · ${esc(why)}${P().seen[id] !== undefined ? ` · last seen day ${P().seen[id]}` : ""}</small></div>${btn("devFire", id, "Fire", { cls: "sm", disabled: k === "no" && why.startsWith("nobody") })}</li>`;
  }).join("");
  ctx.rng.s = rs;
  return `<div class="devrow"><input class="devin" type="search" placeholder="Search storylets" value="${att(d.q)}" data-i="devQ" data-k="devq"><select class="devsel" data-c="devTrig" data-k="devtrig"><option value="">All triggers</option>${trig.map((t) => `<option ${d.trig === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    <p class="small dim">${list.length} storylets, ${ok} could fire here and now. Fire ignores conditions but still needs its cast.</p>
    <ul class="devlist">${rows}</ul>`;
}

// ---------------- sim lab ----------------
function chart(h, facs) {
  const W = 440, H = 170, n = h.days.length;
  if (n < 2) return `<p class="small dim">Let some days pass to see a chart.</p>`;
  const max = Math.max(10, ...facs.flatMap((f) => h.terr[f]));
  const x = (i) => (i / (n - 1)) * W, y = (v) => H - (v / max) * (H - 6) - 3;
  const lines = facs.map((f) => `<polyline fill="none" stroke="${facCol(f)}" stroke-width="1.6" points="${h.terr[f].map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"><title>${esc(DATA.FACTIONS[f].n)}</title></polyline>`).join("");
  const wmax = Math.max(1, ...h.wars);
  const wars = `<polyline fill="none" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="3 3" points="${h.wars.map((v, i) => `${x(i).toFixed(1)},${(H - (v / wmax) * 30).toFixed(1)}`).join(" ")}"><title>Wars under way</title></polyline>`;
  return `<svg class="devchart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Territory over time">${wars}${lines}</svg>
    <div class="devaxis small dim"><span>day ${h.days[0]}</span><span>${n} days · dashed: wars (max ${wmax})</span><span>day ${h.days[n - 1]}</span></div>`;
}
function lab(ctx, d) {
  const h = historyOf(ctx);
  const W = ctx.S.world;
  const last = (f) => h.terr[f][h.terr[f].length - 1];
  const facs = DATA.FACTION_IDS.filter((f) => h.terr[f]).sort((a, b) => last(b) - last(a)).slice(0, 9);
  const legend = facs.map((f) => `<span class="lg"><i style="background:${facCol(f)}"></i>${esc(DATA.FACTIONS[f].short)} ${last(f)}${h.terr[f].length > 1 ? ` <small class="${last(f) >= h.terr[f][0] ? "good" : "bad"}">${last(f) >= h.terr[f][0] ? "+" : ""}${last(f) - h.terr[f][0]}</small>` : ""}</span>`).join("");
  const ops = Object.values(W.ops).sort((a, b) => a.end - b.end).slice(0, 30).map((o) =>
    `<tr><td><i class="dot" style="background:${facCol(o.fac)}"></i> ${esc(DATA.FACTIONS[o.fac].short)}</td><td>${esc(o.type)}</td><td>${esc(D(ctx, o.d)?.n || o.d)}</td><td>${o.target ? esc(N(ctx, o.target)?.name || DATA.FACTIONS[o.target]?.short || o.target) : "—"}</td><td class="num">${o.crew.length}</td><td class="num">${o.end - today(ctx)}d</td></tr>`).join("");
  const wars = Object.entries(W.stances).filter(([, s]) => s.type === "war").map(([k, s]) => {
    const [a, b] = k.split("|");
    return `<li>${esc(DATA.FACTIONS[a].short)} <span class="dim">vs</span> ${esc(DATA.FACTIONS[b].short)} <small class="dim">· ${today(ctx) - s.since}d · tension ${Math.round(s.tension)} · weariness ${s.exhaustion.toFixed(1)}</small></li>`;
  }).join("");
  const st = W.stats;
  const b = (arg, l) => btn("devWatch", arg, l, { cls: "sm", disabled: !!d.watching });
  return `${shead("Territory")}${chart(h, facs)}<div class="legend">${legend}</div>
    ${shead("Watch the world")}
    <div class="devrow">${b("7", "7 days")}${b("30", "30 days")}${b("90", "90 days")}${b("365", "1 year")}${d.watching ? btn("devStop", "", `Stop (${d.watching} left)`, { cls: "sm pri" }) : ""}</div>
    <p class="small dim">Totals so far: ${st.wars} wars, ${st.peaces} peaces, ${st.opsDone} operations (${Math.round((100 * st.opsWon) / Math.max(1, st.opsDone))}% won), ${st.deaths} deaths, ${st.born} newcomers, ${st.sanctions} sanctions.</p>
    ${shead("Wars", { n: (wars.match(/<li>/g) || []).length })}<ul class="devlist plain">${wars || "<li class='dim'>None.</li>"}</ul>
    ${shead("Operations", { n: Object.keys(W.ops).length })}
    <table class="devtab"><thead><tr><th>Who</th><th>What</th><th>Where</th><th>Target</th><th>Crew</th><th>Ends</th></tr></thead><tbody>${ops}</tbody></table>`;
}

// ---------------- people ----------------
const bar = (v) => `<span class="devbar"><i style="width:${Math.round(v * 100)}%"></i></span>`;
function people(ctx, d) {
  const q = d.nq.toLowerCase();
  const all = Object.values(ctx.S.world.npcs).filter((n) => alive(n) && (q ? n.name.toLowerCase().includes(q) || (n.fac || "").includes(q) || n.kind.includes(q) : n.city === P().city));
  const list = all.sort((a, b) => (b.leader ? 1 : 0) - (a.leader ? 1 : 0) || b.might - a.might).slice(0, 40).map((n) =>
    `<li><button type="button" class="devpick ${d.npc === n.id ? "on" : ""}" data-h="devNpc" data-arg="${n.id}" data-k="dn-${n.id}">${esc(n.name)} <small class="dim">${esc(DATA.lineageInfo(n.lineage).n)}${n.fac ? ` · ${esc(DATA.FACTIONS[n.fac].short)} r${n.rank}` : ""}${n.leader ? " · leader" : ""}</small></button></li>`).join("");
  const n = d.npc && N(ctx, d.npc);
  let det = "";
  if (n) {
    const where = whereIs(ctx, n);
    const [dId, pId] = (where || "").split("/");
    const pl = dId && D(ctx, dId)?.places.find((x) => x.id === pId);
    const ties = edgesOf(ctx, n.id).slice(0, 14).map((e) => `<li>${esc(e.t)} · ${e.other === "you" ? "<b>you</b>" : esc(N(ctx, e.other)?.name || e.other)} <small class="dim">${Math.round(e.v ?? 0)}</small></li>`).join("");
    const m = n.mem?.player;
    det = `<div class="devnpc card">
      <b>${esc(n.name)}</b> <small class="dim">${n.id} · ${esc(n.kind)} / ${esc(n.lineage)} · age ${n.age} · might ${Math.round(n.might)} · ${esc(n.status)}${n.until ? ` until day ${n.until}` : ""}</small>
      <p class="small">${n.fac ? `${esc(facName(ctx, n.fac))}, rank ${n.rank}${n.leader ? " (leader)" : ""}` : "No faction"} · lives in ${esc(D(ctx, n.home.split("/")[0])?.n || n.home)} · now at ${pl ? esc(`${pl.n}, ${D(ctx, dId).n}`) : esc(where || "nowhere")}</p>
      <p class="small">Goal: <b>${esc(n.goal?.t || "none")}</b>${n.goal?.target ? ` → ${esc(N(ctx, n.goal.target)?.name || DATA.FACTIONS[n.goal.target]?.short || n.goal.target)}` : ""}${n.goal?.since !== undefined ? ` <span class="dim">since day ${n.goal.since}</span>` : ""}${n.op ? ` · on operation ${esc(n.op)}` : ""}</p>
      <dl class="devdrives">${Object.entries(n.drives).map(([k, v]) => `<dt>${k}</dt><dd>${bar(v)}</dd>`).join("")}</dl>
      <p class="small">Of you: ${m ? `${Math.round(m.v)} (met day ${m.met}${m.notes?.length ? `; ${esc(m.notes.slice(-3).map((x) => x.t || x).join("; "))}` : ""})` : "never met"}</p>
      ${ties ? `${shead("Ties", { tag: "h4" })}<ul class="devlist plain">${ties}</ul>` : ""}
      <div class="devrow">${btn("devNpcAct", "friend", "Make a friend", { cls: "sm" })}${btn("devNpcAct", "enemy", "Make an enemy", { cls: "sm" })}${btn("devNpcAct", "kill", "Kill", { cls: "sm" })}</div></div>`;
  }
  return `<input class="devin" type="search" placeholder="Name, faction id or kind (blank: this city)" value="${att(d.nq)}" data-i="devNQ" data-k="devnq">
    <p class="small dim">${all.length} match${all.length === 1 ? "" : "es"}${all.length > 40 ? ", showing 40" : ""}.</p>
    <div class="devsplit"><ul class="devlist plain devpeople">${list}</ul>${det}</div>`;
}

// ---------------- state ----------------
function state(ctx, d) {
  const snaps = d.snaps.map((s, i) => `<li><span>${esc(s.label)}</span><small class="dim">${Math.round(s.raw.length / 1024)} KB</small>${btn("devRestore", String(i), "Rewind", { cls: "sm" })}</li>`).join("");
  return `${shead("Snapshots (this session only)")}
    <div class="devrow">${btn("devSnap", "", "Snapshot now", { cls: "sm" })}${btn("devDownload", "", "Download state JSON", { cls: "sm" })}</div>
    <ul class="devlist plain devsnaps">${snaps || "<li class='dim'>None yet.</li>"}</ul>
    ${shead("Console")}
    <p class="small dim">Runs with <code>ctx</code>, <code>S</code>, <code>p</code>, <code>DATA</code>, <code>N(id)</code>, <code>F(id)</code> in scope. The last expression is shown.</p>
    <textarea id="devcode" class="devin" rows="4" spellcheck="false" data-k="devcode" placeholder="p.money = 5000; p.money"></textarea>
    ${btn("devRun", "", "Run", { cls: "sm pri" })}
    <pre class="devout" data-k="devout">${esc(d.out)}</pre>`;
}

// ---------------- handlers ----------------
export function devHandlers({ enterGame, after }) {
  const d = () => devState();
  const ctx = () => U.ctx;
  const watchDays = (n) => {
    const c = ctx(); const before = digestSnap(c);
    d().watching = n; R();
    const step = () => {
      const s = d();
      if (!s.watching || U.ctx !== c) { s.watching = 0; R(); return; }
      advanceTime(c, 5);
      s.watching--;
      if (!s.watching) { U.digest = buildDigest(c, before, "While the world turned"); after(); return; }
      R();
      setTimeout(step, n > 60 ? 0 : 16);
    };
    setTimeout(step, 0);
  };
  return {
    devToggle: () => { const s = d(); s.open = !s.open; R(); },
    devTab: (t) => { d().tab = t; R(); },
    devCheat: (k) => {
      const c = ctx(), p = P();
      if (k === "money") money(c, 1000);
      else if (k === "xp") stir(c, 200, null);
      else if (k === "heal") heal(c, maxHP(c));
      else if (k === "calm") meter(c, "pressure", -999);
      else if (k === "power") meter(c, "power", maxPower(c));
      else if (k === "moral") meter(c, "moral", 20);
      else if (k === "points") p.points += 3;
      else if (k === "turnnow") { p.weight = Math.max(p.weight, need(c)); p.turnQuiet = 0; p.turning = { since: c.S.time.day }; }
      else if (k === "shape") { const o = buildOffers(c)[0]; if (o) takeShaping(c, o); }
      else if (k === "allnodes") { for (const a of aspectsOf(c)) p.aspects[a.id] = 4; p.depth = Math.max(p.depth, Object.values(p.aspects).reduce((s, v) => s + v, 0)); p.lvl = tierOf(p.depth); invalidateMods(c); }
      else if (k === "cooldowns") p.abil = {};
      else if (k === "sever") { const L = c.S.world.factions.lantern.ledger; const v = L.v; L.v = -80; for (let i = 0; i < 30 && !Object.values(c.S.world.ops).some((o) => o.type === "sever"); i++) anchorsWeek(c); L.v = v; }
      else if (k === "grooves") { const AX = Object.values(DATA.AXES); for (const ab of knownAbilities(c)) { const g = (p.grooves[ab.id] ||= { u: 6, l: {}, set: [] }); if (!g.set.length) g.set.push(c.rng.pick(AX)[c.rng.int(0, 1)]); } }
      else if (k === "depth16") { p.depth = 16; p.lvl = tierOf(16); invalidateMods(c); }
      else if (k === "join") { if (!d().fac) return toast("Pick a faction first."); joinFaction(c, d().fac); }
      else if (k === "meet") { for (const n of Object.values(c.S.world.npcs)) if (active(n) && n.city === p.city) remember(c, n, 0, null); }
      else if (k === "endfight") { const cb = c.S.combat; if (!cb || cb.over) return toast("No fight."); for (const f of cb.foes) { f.hp = 0; if (f.only) f.lastType = f.only[0]; } combatAct(c, "wait"); }
      else if (k === "endstory") { if (!c.S.story) return toast("No scene."); c.S.story = null; }
      toast("Done."); after();
    },
    devGo: (v) => { const [city, loc] = v.split("|"); const p = P(); p.city = city; p.loc = loc; p.beyond = null; U.map.city = null; toast("Moved."); after(); },
    devSkip: (n) => { const c = ctx(); const before = digestSnap(c); advanceTime(c, +n * 5); U.digest = buildDigest(c, before, `${n} day${+n === 1 ? "" : "s"} later`); after(); },
    devFac: (f) => { d().fac = f; R(); },
    devStand: (v) => { if (!d().fac) return toast("Pick a faction first."); deed(ctx(), d().fac, +v, "Dev"); after(); },
    devQ: (v) => { d().q = v; R(); },
    devTrig: (v) => { d().trig = v; R(); },
    devFire: (id) => {
      const c = ctx();
      if (c.S.story || c.S.combat) return toast("Finish the current scene or fight first.");
      const st = openStorylet(c, id);
      if (!st) return toast("Nobody fits its roles here.");
      d().open = false; after();
    },
    devWatch: (n) => watchDays(+n),
    devStop: () => { d().watching = 0; R(); },
    devNQ: (v) => { d().nq = v; R(); },
    devNpc: (id) => { d().npc = id; R(); },
    devNpcAct: (k) => {
      const c = ctx(), n = N(c, d().npc); if (!n) return;
      if (k === "friend") remember(c, n, 60, "Dev: friends");
      else if (k === "enemy") remember(c, n, -60, "Dev: enemies");
      else if (k === "kill" && alive(n)) killNPC(c, n, "struck down by fate (dev)");
      after();
    },
    devSnap: () => { const c = ctx(); d().snaps.unshift({ label: `Day ${c.S.time.day}, slot ${c.S.time.slot}: ${P().name}`, raw: serialize(c) }); d().snaps.length = Math.min(d().snaps.length, 12); R(); },
    devRestore: (i) => { const s = d().snaps[+i]; if (!s) return; const keep = { ...d() }; enterGame(loadGame(s.raw)); U.dev = { ...keep, open: true }; toast("Rewound."); },
    devDownload: () => {
      const blob = new Blob([serialize(ctx())], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `saltblood-day${ctx().S.time.day}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    devRun: () => {
      const c = ctx(); const code = document.getElementById("devcode")?.value || "";
      try {
        const lines = code.trim().split("\n"); const lastLine = lines.pop() || "";
        const fn = new Function("ctx", "S", "p", "DATA", "N", "F", `${lines.join("\n")}\nreturn (${lastLine.replace(/;\s*$/, "")});`);
        const v = fn(c, c.S, P(), DATA, (id) => N(c, id), (id) => F(c, id));
        d().out = typeof v === "string" ? v : JSON.stringify(v, (k, x) => (typeof x === "number" ? Math.round(x * 100) / 100 : x), 2)?.slice(0, 6000) ?? String(v);
      } catch (e) { d().out = `Error: ${e.message}`; }
      after();
    },
  };
}
