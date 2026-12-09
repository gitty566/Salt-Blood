// The app shell: screens, the game frame (HUD, tabs, view, feed), overlays,
// the action loop, saves, and keyboard control.

import { U, R, setRenderer, P, tnow } from "./state.js";
import { $, esc, I, btn, patch, forget, delegate, toast, att } from "./dom.js";
import { applyTheme, themeFor, prefs } from "./theme.js";
import { DATA } from "../data/index.js";
import { newGame, loadGame } from "../play/game.js";
import { act } from "../play/actions.js";
import { kit, maxHP, maxPower, here } from "../play/character.js";
import { heirs, continueAs } from "../play/life.js";
import { combatAct, setTarget, closeCombat } from "../play/combat.js";
import { chooseStory, closeStory } from "../play/storylets.js";
import { need } from "../play/becoming.js";
import { saveSlot, loadSlot, exportCodePacked, importCodeAny, SAVE_PREFIX, storage, serialize } from "../core/save.js";
import { dateText, moonPhase, SLOTS as SLOT_NAMES } from "../core/clock.js";
import { meterArt, playerPortrait } from "./art.js";
import { dayN } from "./views/common.js";

import { titleScreen, aboutModal, slotInfo, SLOTS } from "./views/title.js";
import { createScreen, createHandlers, newDraft } from "./views/create.js";
import { mapView, mapHandlers } from "./views/map.js";
import { hereView, hereHandlers } from "./views/here.js";
import { peopleView, peopleHandlers } from "./views/people.js";
import { powersView, powersHandlers } from "./views/powers.js";
import { journalView, journalHandlers } from "./views/journal.js";
import { selfView, selfHandlers } from "./views/self.js";
import { combatOverlay } from "./views/combat.js";
import { storyOverlay } from "./views/story.js";
import { snapshot, buildDigest, digestOverlay } from "./views/digest.js";
import { devPanel, devButton, devHandlers, devState } from "./views/dev.js";

export const VIEWS = [
  ["map", "Map", "treasure-map", mapView],
  ["here", "Here", "footprint", hereView],
  ["people", "People", "family-tree", peopleView],
  ["powers", "Powers", "crossed-swords", powersView],
  ["journal", "Journal", "quill-ink", journalView],
  ["self", "Self", "mirror-mirror", selfView],
];

// ---------------- screens ----------------
let shown = null;
function frame(screen) {
  const app = $("#app");
  if (screen === "game") {
    app.innerHTML = `<div id="game" class="screen on game" aria-label="Game">
      <header id="hud" class="hud"></header>
      <nav id="tabs" class="tabs" aria-label="Views"></nav>
      <main id="view" class="view" tabindex="-1"></main>
      <aside id="feed" class="feed" aria-label="What happened" aria-live="polite"></aside>
    </div>
    <div id="ov" class="ov"></div><div id="modal" class="mov"></div><div id="dev"></div>`;
  } else app.innerHTML = `<div id="scr"></div><div id="modal" class="mov"></div>`;
  for (const el of app.querySelectorAll("[id]")) forget(el);
  shown = screen;
}

function render() {
  if (U.screen !== shown) frame(U.screen);
  if (U.screen === "title") patch("scr", titleScreen());
  else if (U.screen === "create") patch("scr", createScreen());
  else if (U.screen === "dead") patch("scr", deathScreen());
  else renderGame();
  renderModal();
}
setRenderer(render);

function renderGame() {
  const ctx = U.ctx, p = P();
  if (!ctx || !p) return;
  patch("hud", hud(ctx, p));
  patch("tabs", VIEWS.map(([id, n, ic], i) => `<button type="button" role="tab" aria-selected="${U.view === id}" class="tab ${U.view === id ? "on" : ""}" data-h="view" data-arg="${id}" data-k="tab-${id}" title="${n} (${i + 1})">${I(ic)}<span>${n}</span></button>`).join(""));
  const V = VIEWS.find((v) => v[0] === U.view) || VIEWS[1];
  patch("view", V[3](ctx));
  patch("feed", feed(ctx, p));
  patch("dev", U.settings.dev ? devButton() + devPanel(ctx) : "");
  const ov = $("#ov");
  const html = ctx.S.combat ? combatOverlay(ctx) : ctx.S.story ? storyOverlay(ctx) : U.digest ? digestOverlay(ctx, U.digest) : "";
  ov.className = `ov ${html ? "on" : ""} ${ctx.S.combat ? "ov-combat" : ctx.S.story ? "ov-story" : U.digest ? "ov-digest" : ""}`;
  const changed = patch(ov, html);
  if (changed && html) { const f = ov.querySelector("[autofocus], .echoice:not(:disabled), .btn:not(:disabled)"); if (f && !ov.contains(document.activeElement)) f.focus({ preventScroll: true }); }
}

// ---------------- HUD & feed ----------------
function meterBox(kind, which, label, v, max) {
  return `<div class="hm m-${which}" title="${esc(label)}: ${Math.round(v)} / ${max}">${meterArt(kind, which, v, max)}<span class="hmc"><span class="hml">${esc(label)}</span><b class="hmv">${Math.round(v)}</b></span></div>`;
}
function hud(ctx, p) {
  const kt = kit(ctx), h = here(ctx), t = ctx.S.time;
  const hpMax = maxHP(ctx), hpPct = Math.max(0, (p.hp / hpMax) * 100);
  const moon = moonPhase(t.day, t.moonOff || 0).name;
  const where = p.beyond ? `${esc(DATA.REALMS[p.beyond.realm].n)}` : `${esc(h.place.n)} <span class="dim">· ${esc(h.d.n)}, ${esc(DATA.CITIES[p.city].n)}</span>`;
  return `<button type="button" class="hport" data-h="view" data-arg="self" data-k="hport" title="You">${playerPortrait(p, { crop: true, scene: false })}</button>
  <div class="hmain">
    <div class="hname"><b>${esc(p.name)}</b><span class="hlvl${p.turning ? " turn" : ""}" title="${p.turning ? "A Turning is waiting for you" : `Depth ${p.depth}: ${Math.round(Math.min(1, p.weight / need(ctx)) * 100)}% of the way to your next Turning`}">Depth ${p.depth}<i class="hw"><i style="width:${(p.turning ? 100 : Math.min(100, (p.weight / need(ctx)) * 100)).toFixed(0)}%"></i></i></span></div>
    <div class="hwhere">${I(p.beyond ? "magic-portal" : "footprint")}<span>${where}</span></div>
    <div class="hhp" title="Health ${p.hp} / ${hpMax}"><span class="hpbar"><i style="width:${hpPct.toFixed(1)}%"></i></span><span class="hpv">${p.hp}<small>/${hpMax}</small></span></div>
  </div>
  <div class="hmeters">${meterBox(kt.kind, "pressure", kt.names.pressure, p.m.pressure, 100)}${meterBox(kt.kind, "moral", kt.names.moral, p.m.moral, 100)}${meterBox(kt.kind, "power", kt.names.power, p.m.power, maxPower(ctx))}</div>
  <div class="htime"><b>${esc(SLOT_NAMES[t.slot])}</b><span class="hdate">${esc(dateText(t.day))}</span><span class="hmoney">${esc(moon)} · $${p.money.toLocaleString()}</span></div>
  ${btn("modal", "menu", "", { cls: "sq ghost hmenu", icon: "hamburger-menu", title: "Menu (Esc)", k: "menu" })}`;
}
function feed(ctx, p) {
  const items = p.journal.slice(-14).reverse();
  return `<h3 class="fh">Lately</h3><ol class="flist">${items.map((j) => `<li class="t-${esc(j.tone || "")}"><span class="fd">${dayN(ctx, j.day)}</span> ${j.text}</li>`).join("")}</ol>`;
}

// ---------------- the action loop ----------------
export function doAct(id, arg) {
  const ctx = U.ctx; if (!ctx) return;
  const before = snapshot(ctx);
  const res = act(ctx, id, arg === "" ? undefined : arg);
  U.last = { text: res.text || (res.ok ? "" : "Not now."), ok: res.ok !== false, t: tnow(ctx) };
  if (res.ok === false) toast(esc(res.text || "Not now."));
  else if (tnow(ctx) - before.t >= 4 && !ctx.S.combat && !ctx.S.story) U.digest = buildDigest(ctx, before, id === "rest" ? "While you slept" : "While you were away");
  after();
}
/** let time pass in single waits, stopping if something happens */
export function passTime(slots) {
  const ctx = U.ctx; const before = snapshot(ctx);
  for (let i = 0; i < slots; i++) {
    const r = act(ctx, "wait");
    if (r.ok === false || ctx.S.combat || ctx.S.story || P().dead) break;
  }
  // when a scene or a fight cuts the wait short, the digest waits behind it (overlays show combat > story > digest)
  const d = buildDigest(ctx, before, ctx.S.combat || ctx.S.story ? "Before it found you" : "Time passes");
  const any = d.local.length + d.far.length + d.turf.length + d.you.length > 0;
  if (any || !(ctx.S.combat || ctx.S.story)) U.digest = d;
  after();
}
function after() {
  const ctx = U.ctx, p = P();
  if (p?.dead) { U.screen = "dead"; autosave(); R(); return; }
  const th = themeFor(p.lin);
  if (document.body.dataset.theme !== th) { applyTheme(th); document.body.dataset.theme = th; }
  autosave();
  R();
}

const RESULT_LINE = { win: "You won.", driven: "They broke and ran.", fled: "You got away.", ko: "You went down, and woke up later.", dead: "You died.", secondlife: "You died, and came back." };

// ---------------- saves ----------------
function meta(ctx) {
  const p = ctx.S.player;
  return { name: p ? `${p.name}, ${kit(ctx).info.n}` : "A saved life", when: dateText(ctx.S.time.day, ctx.S.time.slot) };
}
function save(slot) {
  try {
    saveSlot(U.ctx, slot);
    storage().setItem(SAVE_PREFIX + slot + "_meta", JSON.stringify(meta(U.ctx)));
    return true;
  } catch (e) { toast(`Couldn't save: ${esc(e.message)}`); return false; }
}
let saveT = 0;
function autosave() { clearTimeout(saveT); saveT = setTimeout(() => U.ctx && save("auto"), 250); }

function enterGame(ctx) {
  U.ctx = ctx; U.screen = "game"; U.view = "here"; U.digest = null; U.last = null; U.modal = null;
  U.map.city = null; U.map.sel = null; U.people.sel = null; U.powers.sel = null;
  applyTheme(themeFor(ctx.S.player.lin)); document.body.dataset.theme = themeFor(ctx.S.player.lin);
  R();
}
function load(slot) {
  try {
    const raw = loadSlot(slot);
    if (!raw) return toast("Nothing saved there.");
    enterGame(loadGame(raw));
  } catch (e) { toast(`That save won't load: ${esc(e.message)}`); }
}

// ---------------- death ----------------
function deathScreen() {
  const ctx = U.ctx, p = P();
  const hs = heirs(ctx);
  return `<section class="screen on deathscr"><div class="death frame">
    <div class="dt">${I("tombstone", "huge")}</div><h2>${esc(p.name)}</h2>
    <p class="dim">${esc(p.dead?.cause || p.dead || "Dead")}. ${dayN(ctx, ctx.S.time.day)} in ${esc(DATA.CITIES[p.city].n)}.</p>
    <p>${p.stats.kills} killed · ${p.stats.wins} fights won · ${p.depth} Turning${p.depth === 1 ? "" : "s"} taken</p>
    ${hs.length ? `<h3>Someone carries the name</h3>${hs.map((n) => btn("heir", n.id, `Continue as ${esc(n.name)} <small>${n.age}</small>`, { cls: "big", icon: "family-tree" })).join("")}` : ""}
    ${btn("newlife", "", "Begin a new life", { cls: "big pri", icon: "sands-of-time" })}
    ${btn("totitle", "", "Title screen", { cls: "ghost" })}
  </div></section>`;
}

// ---------------- modals ----------------
function renderModal() {
  const m = U.modal, el = $("#modal"); if (!el) return;
  if (!m) { el.className = "mov"; patch(el, ""); return; }
  const inGame = !!U.ctx && U.screen === "game";
  let title = "", body = "";
  switch (m.kind) {
    case "menu":
      title = "Menu";
      body = `<div class="mbody">${btn("modal", "save", "Save to a slot", { cls: "big", icon: "save" })}${btn("modal", "load", "Load", { cls: "big", icon: "book-pile" })}${btn("modal", "export", "Export a save code", { cls: "big", icon: "scroll-unfurled" })}${btn("modal", "settings", "Settings", { cls: "big", icon: "gears" })}${btn("modal", "about", "About & keys", { cls: "big", icon: "help" })}${btn("totitle", "", "Quit to title", { cls: "big ghost", icon: "run" })}</div>`;
      break;
    case "save":
      title = "Save";
      body = `<div class="mbody">${SLOTS.filter((s) => s !== "auto").map((s) => { const i = slotInfo(s); return btn("saveTo", s, `Slot ${s} <small>${i ? esc(i.name) + " · " + esc(i.when) : "empty"}</small>`, { cls: "big", icon: "save" }); }).join("")}<p class="small dim">The game also saves itself after everything you do.</p></div>`;
      break;
    case "load":
      title = "Load";
      body = `<div class="mbody">${SLOTS.map((s) => { const i = slotInfo(s); return btn("loadFrom", s, `${s === "auto" ? "Autosave" : "Slot " + s} <small>${i ? esc(i.name) + " · " + esc(i.when) : "empty"}</small>`, { cls: "big", icon: "book-pile", disabled: !i }); }).join("")}</div>`;
      break;
    case "export":
      title = "Save code";
      body = `<div class="mbody"><p class="small dim">Copy this somewhere safe. Paste it into “Import a save code” to bring this life back on any device.</p><textarea id="codeout" rows="7" readonly data-k="codeout" placeholder="Packing…">${esc(m.code || "")}</textarea>${btn("copyCode", "", "Copy", { icon: "scroll-quill" })}</div>`;
      break;
    case "import":
      title = "Import a save code";
      body = `<div class="mbody"><textarea id="codein" rows="7" placeholder="Paste a save code" data-k="codein"></textarea>${btn("doImport", "", "Load this life", { cls: "pri", icon: "scroll-unfurled" })}</div>`;
      break;
    case "settings":
      title = "Settings";
      body = `<div class="mbody"><span class="fld">Text size</span><div class="seg">${[["s", "Small"], ["m", "Medium"], ["l", "Large"]].map(([v, l]) => `<button type="button" class="${prefs.textSize === v ? "on" : ""}" data-h="setText" data-arg="${v}" data-k="ts-${v}">${l}</button>`).join("")}</div>
        <label class="lsel chk"><input type="checkbox" data-c="setCalm" ${prefs.calm ? "checked" : ""} data-k="calm"> Calm mode: no particles or animations</label>
        <label class="lsel chk"><input type="checkbox" data-c="setUnlock" ${U.settings.unlockAll ? "checked" : ""} data-k="unl"> Unlock every kind and lineage at creation</label>
        <label class="lsel chk"><input type="checkbox" data-c="setDev" ${U.settings.dev ? "checked" : ""} data-k="devmode"> Developer mode: cheats, storylet tester, Sim Lab (press \`)</label></div>`;
      break;
    case "about":
      title = "About"; body = aboutModal(); break;
  }
  el.className = "mov on";
  patch(el, `<div class="sheet frame" role="dialog" aria-modal="true" aria-label="${att(title)}"><header><h3>${esc(title)}</h3>${btn("closeModal", "", "", { cls: "sq ghost", icon: "cross-mark", title: "Close (Esc)", k: "mclose" })}</header>${body}</div>`);
  if (!el.contains(document.activeElement)) el.querySelector(".btn, textarea, input")?.focus({ preventScroll: true });
  void inGame;
}

// ---------------- handlers ----------------
const prefsKey = SAVE_PREFIX + "prefs";
function savePrefs() { try { storage().setItem(prefsKey, JSON.stringify({ ...prefs, unlockAll: U.settings.unlockAll, dev: U.settings.dev })); } catch { /* ignore */ } }
function loadPrefs() { try { const s = JSON.parse(storage().getItem(prefsKey) || "{}"); prefs.textSize = s.textSize || "m"; prefs.calm = !!s.calm; U.settings.unlockAll = !!s.unlockAll; U.settings.dev = !!s.dev; } catch { /* ignore */ } }
const reTheme = () => applyTheme(U.screen === "game" && P() ? themeFor(P().lin) : U.screen === "create" && U.create?.lin ? themeFor(U.create.lin) : "neutral");

const handlers = {
  ...createHandlers, ...mapHandlers, ...hereHandlers, ...peopleHandlers, ...powersHandlers, ...journalHandlers, ...selfHandlers,
  view: (v) => { U.view = v; R(); $("#view")?.focus({ preventScroll: true }); },
  act: (a) => { const i = a.indexOf("|"); i < 0 ? doAct(a) : doAct(a.slice(0, i), a.slice(i + 1)); },
  pass: (n) => passTime(+n),
  newlife: () => { U.create = newDraft(); U.screen = "create"; U.ctx = null; applyTheme("neutral"); R(); },
  continue: () => load("auto"),
  totitle: () => { U.modal = null; U.screen = "title"; U.ctx = null; applyTheme("neutral"); R(); },
  modal: (k) => {
    U.modal = { kind: k, code: null };
    if (k === "export" && U.ctx) exportCodePacked(U.ctx).then((code) => { if (U.modal?.kind === "export") { U.modal.code = code; R(); } }, (e) => toast(`Couldn't make a code: ${esc(e.message)}`));
    R();
  },
  closeModal: () => { U.modal = null; R(); },
  saveTo: (s) => { if (save(s)) { toast(`Saved to slot ${s}.`); U.modal = null; R(); } },
  loadFrom: (s) => { U.modal = null; load(s); },
  copyCode: () => { const t = $("#codeout"); t.select(); navigator.clipboard?.writeText(t.value).then(() => toast("Copied."), () => toast("Select it and copy by hand.")); },
  doImport: () => {
    importCodeAny($("#codein").value)
      .then((S) => { U.modal = null; enterGame(loadGame(S)); toast("Welcome back."); })
      .catch((e) => toast(`That code didn't work: ${esc(e.message)}`));
  },
  setText: (v) => { prefs.textSize = v; savePrefs(); reTheme(); R(); },
  setCalm: (v) => { prefs.calm = !!v; savePrefs(); reTheme(); R(); },
  setUnlock: (v) => { U.settings.unlockAll = !!v; savePrefs(); R(); },
  setDev: (v) => { U.settings.dev = !!v; if (!v && U.dev) U.dev.open = false; savePrefs(); R(); },
  ...devHandlers({ enterGame: (c) => enterGame(c), after: () => after() }),
  cBegin: () => {
    const d = U.create;
    const scr = $("#scr"); if (scr) scr.querySelector(".cfoot")?.insertAdjacentHTML("afterbegin", `<p class="center dim">The world turns…</p>`);
    setTimeout(() => {
      const ctx = newGame(d.seed, { name: d.name.trim(), sex: d.sex === "x" ? "f" : d.sex, age: d.age, lin: d.lin, bg: d.bg, fate: d.fate, city: d.city, look: d.look });
      enterGame(ctx);
      U.digest = buildDigest(ctx, { t: 0, ctl: {}, j: 0, p: null, city: d.city }, "Before you arrived");
      save("auto"); R();
    }, 30);
  },
  heir: (id) => { const ctx = U.ctx; if (continueAs(ctx, id)) { U.screen = "game"; U.view = "here"; U.digest = null; after(); } },
  // combat
  cAtk: () => { combatAct(U.ctx, "attack"); R(); },
  cPow: (id) => { combatAct(U.ctx, "power", id); R(); },
  cItem: (id) => { combatAct(U.ctx, "item", id); R(); },
  cWait: () => { combatAct(U.ctx, "wait"); R(); },
  cFlee: () => { combatAct(U.ctx, "flee"); R(); },
  cTgt: (i) => { setTarget(U.ctx, +i); R(); },
  cDone: () => {
    const c = U.ctx.S.combat, res = closeCombat(U.ctx);
    if (res) U.last = { id: "fight", text: c.summary || RESULT_LINE[res] || "It's over.", ok: res === "win" || res === "driven", t: tnow(U.ctx) };
    after();
  },
  // storylets
  sChoose: (i) => { chooseStory(U.ctx, +i); R(); },
  sDone: () => { closeStory(U.ctx); after(); },
  dDone: () => { U.digest = null; R(); },
};

// ---------------- keyboard ----------------
function onKey(e) {
  const tg = e.target instanceof Element ? e.target : null;
  if (tg?.matches("input, textarea, select")) { if (e.key === "Escape") tg.blur(); return; }
  // SVG map districts and web nodes are role="button" <g>s: give them Enter/Space like real buttons
  if ((e.key === "Enter" || e.key === " ") && tg?.matches('[role="button"][data-h]:not(button)')) { tg.dispatchEvent(new MouseEvent("click", { bubbles: true })); e.preventDefault(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const ctx = U.ctx;
  if (U.settings.dev && U.screen === "game" && e.key === "`") { handlers.devToggle(); e.preventDefault(); return; }
  if (e.key === "Escape" && U.dev?.open) { U.dev.open = false; R(); return; }
  if (e.key === "Escape") {
    if (U.modal) { U.modal = null; R(); return; }
    // the menu opens over anything, so a scene or fight can still be saved and left
    if (U.screen === "game") { if (U.digest && !ctx.S.combat && !ctx.S.story) U.digest = null; else U.modal = { kind: "menu" }; R(); }
    return;
  }
  if (U.screen !== "game" || U.modal) return;
  const n = parseInt(e.key, 10);
  if (ctx.S.story) {
    const st = ctx.S.story;
    if (st.done && (e.key === "Enter" || e.key === " ")) return; // the focused button handles it
    if (!st.done && n >= 1 && n <= st.choices.length) { const c = st.choices[n - 1]; if (c.ok) handlers.sChoose(c.i); e.preventDefault(); }
    return;
  }
  if (ctx.S.combat) {
    const c = ctx.S.combat;
    if (c.over) return;
    const k = e.key.toLowerCase();
    if (k === "a") handlers.cAtk(); else if (k === "b") handlers.cWait(); else if (k === "f") handlers.cFlee();
    else if (n >= 1 && n <= 9) { const b = $$pow()[n - 1]; if (b && !b.disabled) b.click(); }
    else return;
    e.preventDefault(); return;
  }
  if (U.digest) { if (e.key === "Enter") { handlers.dDone(); e.preventDefault(); } return; }
  if (n >= 1 && n <= VIEWS.length) { handlers.view(VIEWS[n - 1][0]); e.preventDefault(); }
}
const $$pow = () => [...document.querySelectorAll("#ov .cpow")];

// ---------------- boot ----------------
export function boot() {
  loadPrefs();
  if (new URLSearchParams(location.search).has("dev")) U.settings.dev = true;
  delegate(document.body, handlers);
  document.addEventListener("keydown", onKey);
  applyTheme("neutral");
  U.screen = "title";
  R();
  // debugging handle (also used by the browser smoke test)
  window.SB = { U, R, doAct, passTime, save, load, dev: devState, serialize: () => serialize(U.ctx) };
}
