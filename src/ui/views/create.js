// Character creation: Name → Kind → Lineage → Fate → Look → Past → Begin.

import { U, R } from "../state.js";
import { esc, I, btn, att, cap } from "../dom.js";
import { DATA } from "../../data/index.js";
import { Rng } from "../../core/rng.js";
import { kitOf, eligibleTraits } from "../../play/character.js";
import { makeName } from "../../sim/npcs.js";
import { themeFor, themeVars, applyTheme } from "../theme.js";
import { KIND_ICON, linIcon, lookPortrait, randomLook } from "../art.js";
import { RACE_OPTS, raceOptsFor, lineageOf } from "../look.js";
import * as LK from "../gen/portrait.gen.js";

const STEPS = ["Name", "Kind", "Lineage", "Fate", "Look", "Past", "Begin"];
const REROLLS = 2;

export function newDraft() {
  const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  const d = { step: 0, seed, name: "", sex: Math.random() < 0.5 ? "f" : "m", age: 24, kind: null, lin: null, fate: null, flipped: false, rerolls: REROLLS, look: null, tf: false, bg: null, city: "marrow", lookTab: "face" };
  d.name = randomName(d);
  return d;
}
const rngOf = (d, salt) => new Rng(`${d.seed}:${salt}`);
function randomName(d, salt = Math.random()) {
  return makeName({ data: DATA }, rngOf(d, "name" + salt), d.city || "marrow", d.lin || "mortal.hunter", d.sex);
}
const locked = (kindId, lin) => !U.settings.unlockAll && (DATA.KINDS[kindId]?.unlock || (lin && DATA.KINDS[kindId]?.lineages[lin]?.unlock));

function canNext(d) {
  switch (d.step) {
    case 0: return d.name.trim().length > 0;
    case 1: return !!d.kind;
    case 2: return !!d.lin;
    case 3: return !!d.fate && d.flipped;
    case 4: return !!d.look;
    case 5: return !!d.bg && !!d.city;
    default: return true;
  }
}

// ---------------- steps ----------------
function stepName(d) {
  return `<h2>Who are you?</h2><p class="lede">A name the world will learn, or won't.</p>
  <label class="fld" for="c-name">Name</label>
  <div class="row"><input id="c-name" data-i="cName" value="${att(d.name)}" maxlength="40" autocomplete="off" data-k="c-name">${btn("cRandName", "", "Random", { cls: "sm", icon: "rolling-dices" })}</div>
  <span class="fld">Presenting as</span>
  <div class="seg" role="radiogroup">${[["f", "Woman"], ["m", "Man"], ["x", "Neither"]].map(([v, l]) => `<button type="button" role="radio" aria-checked="${d.sex === v}" class="${d.sex === v ? "on" : ""}" data-h="cSex" data-arg="${v}" data-k="sex-${v}">${l}</button>`).join("")}</div>
  <label class="fld" for="c-age">Age when you arrive: <b>${d.age}</b></label>
  <input id="c-age" type="range" min="17" max="70" value="${d.age}" data-c="cAge" data-k="c-age">
  <p class="small dim">Some of what you might be doesn't age. The world will still ask.</p>`;
}

function kindCard(k) {
  const K = DATA.KINDS[k], d = U.create, lk = locked(k);
  const first = Object.keys(K.lineages)[0];
  return `<button type="button" class="rcard ${d.kind === k ? "sel" : ""} ${lk ? "locked" : ""}" style="${themeVars(themeFor(`${k}.${first}`))}" data-h="cKind" data-arg="${k}" data-k="kind-${k}" aria-pressed="${d.kind === k}"${lk ? ` aria-disabled="true" title="Unlocked through play"` : ""}>
    ${I(KIND_ICON[k])}<span class="rn">${esc(K.n)}</span><span class="rs">${lk ? "Locked" : `${Object.keys(K.lineages).length} lineages`}</span></button>`;
}
function stepKind(d) {
  const K = d.kind && DATA.KINDS[d.kind];
  const [q, b] = (d.kind && DATA.KIND_BLURB[d.kind]) || [];
  return `<h2>What are you?</h2><p class="lede">Fourteen kinds of person walk these cities. Each has a pressure that builds, a conscience that erodes, and a power to spend.</p>
  <div class="rgrid">${Object.keys(DATA.KINDS).map(kindCard).join("")}</div>
  ${K ? `<div class="rdetail frame"><div class="rdh">${I(KIND_ICON[d.kind], "big")}<div><h3>${esc(K.n)}</h3><div class="src">“${esc(q)}”</div></div></div>
    <p>${esc(b)}</p>
    <div class="stline"><span><b>${esc(K.pressure)}</b> builds</span><span><b>${esc(K.moral)}</b> erodes</span><span><b>${esc(K.power)}</b> fuels your powers</span></div></div>` : ""}`;
}

function linCard(k, l) {
  const L = DATA.KINDS[k].lineages[l], d = U.create, lin = `${k}.${l}`, lk = locked(k, l);
  return `<button type="button" class="rcard ${d.lin === lin ? "sel" : ""} ${lk ? "locked" : ""}" style="${themeVars(themeFor(lin))}" data-h="cLin" data-arg="${lin}" data-k="lin-${l}" aria-pressed="${d.lin === lin}">
    ${I(linIcon(lin))}<span class="rn">${esc(L.n)}</span><span class="rs">${lk ? "Locked" : L.rare ? "Rare" : ""}</span></button>`;
}
function statLine(st) {
  return `<div class="stline">${DATA.STAT_KEYS.map((s) => `<span title="${att(DATA.STATS[s].d)}"><b>${st[s]}</b>${esc(DATA.STATS[s].n)}</span>`).join("")}</div>`;
}
function weakLine(kt) {
  const w = Object.entries(kt.weak).filter(([, v]) => v > 1).sort((a, b) => b[1] - a[1]);
  return w.length ? w.map(([t, v]) => `<span class="tchip" style="--rc:${v >= 2 ? "#ff7b7b" : "#f0b46a"}">${esc(DATA.DMG[t]?.n || t)} ×${v}</span>`).join("") : `<span class="dim">No special weaknesses.</span>`;
}
function stepLineage(d) {
  const K = DATA.KINDS[d.kind];
  let detail = "";
  if (d.lin) {
    const kt = kitOf(DATA, d.lin), L = K.lineages[d.lin.split(".")[1]];
    const pw = kt.powers.filter((p) => p.lvl <= 3);
    const span = L.life !== undefined ? L.life : K.life;
    const life = span === null ? "Doesn't age" : span ? `Lives ${span[0]}–${span[1]} years` : "A mortal span";
    detail = `<div class="rdetail frame"><div class="rdh">${I(linIcon(d.lin), "big")}<div><h3>${esc(L.n)} <small>${esc(K.n)}</small></h3><div class="src">${esc(life)}${L.night === false || (K.night === false) ? " · walks in daylight" : K.night ? " · bound to the night" : ""}</div></div></div>
      <p>${esc(DATA.LINEAGE_BLURB[d.lin.split(".")[1]] || "")}</p>
      <dl><dt>Attributes</dt><dd>${statLine(kt.stats)}</dd>
      <dt>Hurt by</dt><dd class="traitline">${weakLine(kt)}</dd>
      <dt>Early powers</dt><dd>${pw.map((p) => `<div class="pw">${I(p.icon || "sparkles")}<b>${esc(p.n)}</b>${p.lvl > 1 ? ` <small class="dim">level ${p.lvl}</small>` : ""}${p.d ? ` <span class="dim small">${esc(p.d)}</span>` : ""}</div>`).join("")}</dd></dl></div>`;
  }
  return `<h2>Which ${K.n.startsWith("The ") ? `one of ${esc(K.n)}` : esc(K.n.toLowerCase())}?</h2><p class="lede">${esc(DATA.KIND_BLURB[d.kind][1])}</p>
  <div class="rgrid">${Object.keys(K.lineages).map((l) => linCard(d.kind, l)).join("")}</div>${detail}`;
}

function fateOdds(d) {
  const pool = eligibleTraits(DATA, d.lin);
  const tot = pool.reduce((a, [, t]) => a + DATA.RARITY[t.r].w, 0);
  const by = {};
  for (const [, t] of pool) by[t.r] = (by[t.r] || 0) + DATA.RARITY[t.r].w;
  return Object.keys(DATA.RARITY).map((r) => `<li style="--rc:var(--r-${r})"><b>${esc(DATA.RARITY[r].n)}</b><span>${by[r] ? Math.round((by[r] / tot) * 100) + "%" : "–"}</span></li>`).join("");
}
export function traitMods(t) {
  const out = [];
  for (const [k, v] of Object.entries(t.mods || {})) out.push(`${v > 0 ? "+" : ""}${v} ${DATA.STATS[k]?.n || k}`);
  for (const [k, v] of Object.entries(t.skills || {})) out.push(`+${v} ${DATA.SKILLS[k]?.n || k}`);
  if (t.hp) out.push(`+${t.hp} health`);
  for (const p of t.powers || []) out.push(`Power: ${p.n}`);
  if (t.start?.money) out.push(`+$${t.start.money}`);
  for (const [f, v] of Object.entries(t.ledger || {})) out.push(`${v > 0 ? "+" : ""}${v} with ${DATA.FACTIONS[f]?.short || f}`);
  return out.join(" · ");
}
function stepFate(d) {
  const t = d.fate && DATA.TRAITS[d.fate];
  return `<h2>Fate</h2><p class="lede">Everyone arrives with something they didn't choose. Turn the card.</p>
  <div class="traitstage">
    <div class="tcard ${d.flipped ? "flipped" : ""}" style="--rc:var(--r-${t?.r || "C"})">
      <div class="tface back">${I("card-random", "huge")}<span>Your fate</span></div>
      <div class="tface front">${t ? `<div class="trar">${esc(DATA.RARITY[t.r].n)}</div>${I(t.powers?.[0]?.icon || "sparkles", "big")}<div class="tname">${esc(t.n)}</div><p>${esc(t.d)}</p><div class="tmods">${esc(traitMods(t))}</div>` : ""}</div>
    </div>
    <div class="tside"><ul class="odds">${fateOdds(d)}</ul>
      <div class="tbtns">${!d.flipped ? btn("cFlip", "", "Turn the card", { cls: "pri", icon: "card-random" }) : btn("cFlip", "re", `Tempt fate again <small>${d.rerolls} left</small>`, { disabled: d.rerolls <= 0, icon: "rolling-dices" })}</div>
      ${t ? `<p class="trtxt">${esc(t.d)}</p>` : `<p class="dim small">Rarer fates are stronger and stranger. Some only come to certain kinds.</p>`}</div>
  </div>`;
}

// ---- look editor ----
const COLOR_ROWS = [
  ["skin", "Skin", () => LK.SKIN_TONES.map((c, i) => [i, c])],
  ["hairC", "Hair color", () => Object.entries(LK.HAIR_COLORS).map(([k, [, c]]) => [k, c])],
  ["eyeC", "Eyes", () => Object.entries(LK.EYE_COLORS).map(([k, [, c]]) => [k, c])],
  ["clothC", "Clothes", () => Object.entries(LK.CLOTH_COLORS)],
  ["accC", "Accent", () => Object.entries(LK.CLOTH_COLORS)],
];
const lab = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
const LOOK_TABS = {
  face: [["face", "Face", () => lab(LK.FACES)], ["eyes", "Eye shape", () => LK.EYE_SHAPES], ["brows", "Brows", () => LK.BROWS], ["nose", "Nose", () => LK.NOSES], ["lips", "Lips", () => LK.LIPS], ["expr", "Expression", () => LK.EXPRS], ["build", "Build", () => LK.BUILDS]],
  hair: [["hair", "Hair", () => LK.HAIRS], ["fhair", "Facial hair", () => LK.FHAIRS], ["hat", "Hat", () => LK.HATS]],
  style: [["cloth", "Clothes", () => LK.CLOTHES], ["glasses", "Glasses", () => LK.GLASSES], ["makeup", "Makeup", () => LK.MAKEUPS], ["jewel", "Jewelry", () => LK.JEWELS]],
  marks: [["scar", "Scar", () => LK.SCARS], ["tat", "Tattoo", () => LK.TATS], ["pierce", "Piercings", () => LK.PIERCES]],
};
function lookSelect(d, key, label, opts, ro = false) {
  const cur = ro ? d.look.ro[key] : d.look[key];
  return `<label class="lsel"><span>${esc(label)}</span><select data-c="cLook" data-arg="${ro ? "ro." : ""}${key}" data-k="look-${key}">${Object.entries(opts).map(([v, l]) => `<option value="${att(v)}"${String(cur) === String(v) ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
}
function stepLook(d) {
  const lin = d.lin, ap = d.look;
  const rows = COLOR_ROWS.filter(([k]) => d.lookTab === "face" ? ["skin", "eyeC"].includes(k) : d.lookTab === "hair" ? k === "hairC" : d.lookTab === "style" ? ["clothC", "accC"].includes(k) : false);
  const tabs = { ...LOOK_TABS, ...(raceOptsFor(lin).length ? { kind: [] } : {}) };
  let fields;
  if (d.lookTab === "kind") fields = raceOptsFor(lin).map((k) => lookSelect(d, k, RACE_OPTS[k][0], RACE_OPTS[k][1], true)).join("");
  else fields = (LOOK_TABS[d.lookTab] || []).map(([k, l, f]) => lookSelect(d, k, l, f())).join("") + (d.lookTab === "face" ? `<label class="lsel chk"><input type="checkbox" data-c="cFreck" ${ap.freck ? "checked" : ""} data-k="freck"> Freckles</label>` : "");
  const sw = rows.map(([k, l, f]) => `<div class="swrow"><span>${esc(l)}</span><div class="swatches">${f().map(([v, c]) => `<button type="button" class="swc ${String(ap[k]) === String(v) ? "on" : ""}" style="background:${c}" data-h="cLookSet" data-arg="${k}=${v}" data-k="sw-${k}-${v}" aria-label="${esc(l)} ${esc(String(v))}"></button>`).join("")}</div></div>`).join("");
  return `<h2>The mirror</h2><p class="lede">How you look to people who don't know what you are, and how you look when it slips.</p>
  <div class="lookstage">
    <div class="lookport">${lookPortrait(ap, lin, { age: d.age, tf: d.tf, scene: true, cls: "big" })}
      <div class="row center">${btn("cTF", "", d.tf ? "Show the mask" : "Show what you are", { cls: "sm", icon: d.tf ? "domino-mask" : "beast-eye" })}${btn("cLookRand", "", "Randomize", { cls: "sm", icon: "rolling-dices" })}</div></div>
    <div class="lookctl"><div class="seg">${Object.keys(tabs).map((t) => `<button type="button" class="${d.lookTab === t ? "on" : ""}" data-h="cLookTab" data-arg="${t}" data-k="lt-${t}">${t === "kind" ? esc(DATA.KINDS[d.kind].n) : cap(t)}</button>`).join("")}</div>
      ${sw}<div class="lgrid">${fields}</div></div>
  </div>`;
}

function stepPast(d) {
  const bgs = Object.entries(DATA.BACKGROUNDS);
  const cities = DATA.CITY_IDS.map((c) => { const C = DATA.CITIES[c]; return `<button type="button" class="bgcard ${d.city === c ? "sel" : ""}" data-h="cCity" data-arg="${c}" data-k="city-${c}" aria-pressed="${d.city === c}"><span class="bgn">${I(C.icon)} ${esc(C.n)}</span><span class="bgc">${esc(C.sub)} · ${esc(C.epithet)}</span><span class="bgd">${esc(C.d)}</span></button>`; }).join("");
  return `<h2>Where you come from</h2><p class="lede">Your past decides who already knows your name, and what they think of it.</p>
  <span class="fld">Background</span>
  <div class="bglist">${bgs.map(([id, b]) => `<button type="button" class="bgcard ${d.bg === id ? "sel" : ""}" data-h="cBg" data-arg="${id}" data-k="bg-${id}" aria-pressed="${d.bg === id}"><span class="bgn">${esc(b.n)}</span><span class="bgd">${esc(b.d)}</span><span class="bgm">${esc(traitMods(b) || "")}</span></button>`).join("")}</div>
  <span class="fld">Where you start</span><div class="bglist">${cities}</div>`;
}

function stepBegin(d) {
  const K = DATA.KINDS[d.kind], L = K.lineages[d.lin.split(".")[1]], t = DATA.TRAITS[d.fate], b = DATA.BACKGROUNDS[d.bg], C = DATA.CITIES[d.city];
  return `<h2>Begin</h2>
  <div class="summary frame"><div class="sumtop"><div class="sumport">${lookPortrait(d.look, d.lin, { age: d.age, crop: true })}</div>
    <div><div class="sumn">${esc(d.name)}</div><div class="sumr">${esc(L.n)}${K.n.startsWith("The ") ? "" : ` ${esc(K.n.toLowerCase())}`}, ${d.age}</div><div class="sumb">${esc(t.n)} · ${esc(b.n)} · ${esc(C.n)}</div></div></div>
    <p>${esc(DATA.LINEAGE_BLURB[d.lin.split(".")[1]])}</p>
    <p class="dim small">The world has been running for two weeks before you arrive. Factions have moved, people have died, and some of them already know your name.</p>
  </div>`;
}

const BODY = [stepName, stepKind, stepLineage, stepFate, stepLook, stepPast, stepBegin];

export function createScreen() {
  const d = U.create;
  const steps = STEPS.map((s, i) => `<li class="${i === d.step ? "on" : i < d.step ? "done" : ""}"><button type="button" class="stepb" data-h="cStep" data-arg="${i}" data-k="step-${i}" ${i > d.step ? "disabled" : ""}><b>${i + 1}</b>${s}</button></li>`).join("");
  const last = d.step === STEPS.length - 1;
  return `<section id="create" class="screen on" aria-label="Character creation">
  <header class="chead">${btn("cBack", "", "", { cls: "sq ghost", icon: "plain-arrow", title: "Back", k: "cback" }).replace('class="ic fwd', 'class="ic flip')}<ol class="steps">${steps}</ol></header>
  <div class="cbody" id="c-body">${BODY[d.step](d)}</div>
  <footer class="cfoot">${btn(last ? "cBegin" : "cNext", "", last ? `<span>Begin</span>${I("sands-of-time")}` : `<span>${STEPS[d.step + 1]}</span>${I("plain-arrow")}`, { cls: "pri big", disabled: !canNext(d), k: "cnext" })}</footer>
</section>`;
}

// ---------------- handlers ----------------
function fit(d) {
  if (d.kind && d.lin && !d.lin.startsWith(d.kind + ".")) { d.lin = null; d.fate = null; d.flipped = false; d.look = null; }
}
function ensureLook(d) {
  if (!d.look && d.lin) d.look = randomLook(lineageOf(d.lin), `${d.seed}:look`, d.sex === "f" ? true : d.sex === "m" ? false : undefined);
}
export const createHandlers = {
  cName: (v) => { U.create.name = v; const b = document.querySelector('[data-k="cnext"]'); if (b) b.disabled = !canNext(U.create); },
  cRandName: () => { U.create.name = randomName(U.create); R(); },
  cSex: (v) => { U.create.sex = v; if (U.create.look) { U.create.look = null; } R(); },
  cAge: (v) => { U.create.age = +v; R(); },
  cKind: (k) => { if (locked(k)) return; U.create.kind = k; fit(U.create); applyTheme(themeFor(`${k}.${Object.keys(DATA.KINDS[k].lineages)[0]}`)); R(); },
  cLin: (lin) => { const [k, l] = lin.split("."); if (locked(k, l)) return; const d = U.create; if (d.lin !== lin) { d.lin = lin; d.fate = null; d.flipped = false; d.rerolls = REROLLS; d.look = null; } applyTheme(themeFor(lin)); R(); },
  cFlip: (re) => {
    const d = U.create;
    if (re) { if (d.rerolls <= 0) return; d.rerolls--; }
    const pool = eligibleTraits(DATA, d.lin);
    d.fate = rngOf(d, `fate${d.rerolls}${re ? Math.random() : ""}`).wpick(pool.map(([id, t]) => [id, DATA.RARITY[t.r].w]));
    d.flipped = false; R();
    setTimeout(() => { d.flipped = true; R(); }, re ? 60 : 30);
  },
  cTF: () => { U.create.tf = !U.create.tf; R(); },
  cLookRand: () => { const d = U.create; d.look = randomLook(lineageOf(d.lin), `${d.seed}:${Math.random()}`, d.sex === "f" ? true : d.sex === "m" ? false : undefined); R(); },
  cLookTab: (t) => { U.create.lookTab = t; R(); },
  cLook: (v, el) => { const d = U.create, k = el.dataset.arg; if (k.startsWith("ro.")) d.look.ro[k.slice(3)] = v; else d.look[k] = v; R(); },
  cLookSet: (a) => { const [k, v] = a.split("="); U.create.look[k] = k === "skin" ? +v : v; R(); },
  cFreck: (v) => { U.create.look.freck = v ? 1 : 0; R(); },
  cBg: (id) => { U.create.bg = id; R(); },
  cCity: (c) => { U.create.city = c; R(); },
  cStep: (i) => { if (+i <= U.create.step) { U.create.step = +i; R(); } },
  cNext: () => { const d = U.create; if (!canNext(d)) return; d.step++; if (d.step === 4) ensureLook(d); R(); document.getElementById("c-body")?.scrollTo(0, 0); },
  cBack: () => { const d = U.create; if (d.step === 0) { U.screen = "title"; applyTheme("neutral"); } else d.step--; R(); },
};
