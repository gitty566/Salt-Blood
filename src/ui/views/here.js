// Here: the place you're standing in, the people in it right now, and what you can do.

import { U, R, tnow } from "../state.js";
import { esc, I, btn } from "../dom.js";
import { available, ACTIONS } from "../../play/actions.js";
import { here, kit, opinion } from "../../play/character.js";
import { presentAt } from "../../sim/npcs.js";
import { topController } from "../../sim/util.js";
import { level as veilLevel } from "../../sim/veil.js";
import { SLOTS, isNight, moonPhase } from "../../core/clock.js";
import { shopHere, priceOf, sellPrice } from "../../play/economy.js";
import { zoneOf } from "../../play/beyond.js";
import { title as jobTitle } from "../../play/life.js";
import { facChip, npcPortrait } from "../art.js";
import { actBtn, attChip, relWord, knows, section, dayN, shead } from "./common.js";
import { knownAbilities, targetsOf, abilityInfo, BOND_TYPES } from "../../play/abilities.js";
import { turningReady, riteWhere } from "../../play/becoming.js";

// which group each action goes in, and its icon
const GROUP = {
  rest: ["time", "bed"], wait: ["time", "hourglass"], listen: ["time", "talk"], patrol: ["time", "footprint"],
  ability: ["origin", "sparkles"], relief: ["need", "heart-drop"], train: ["self", "weight-lifting-up"], study: ["self", "open-book"],
  work: ["work", "briefcase"], apply: ["work", "id-card"], class: ["work", "graduate-cap"], crime: ["street", "money-stack"],
  investigate: ["leads", "magnifying-glass"], solve: ["leads", "crosshair"], takebounty: ["leads", "wanted-reward"], track: ["leads", "sniffing-dog"],
  defend: ["ops", "shield"], joinop: ["ops", "linked-rings"], warnop: ["ops", "envelope"], sabotage: ["ops", "smoke-bomb"], confront: ["leads", "bloody-sword"],
  joinfaction: ["powers", "shaking-hands"],
  buy: ["shop", "shopping-bag"], sell: ["shop", "receive-money"], craft: ["craft", "cauldron"],
  buyhaven: ["home", "house-keys"], movein: ["home", "family-house"], upgrade: ["home", "hammer-nails"], buycar: ["home", "car-key"], carup: ["home", "car-door"],
  enter: ["beyond", "magic-portal"], child: ["life", "baby-face"],
  explore: ["beyond", "compass"], zone: ["beyond", "cave-entrance"], special: ["beyond", "star-altar"], leave: ["beyond", "sunrise"],
};
const GROUPS = [
  ["origin", "Only you can do this"], ["need", "What you need"], ["time", "Time"], ["leads", "Leads"], ["ops", "Things in motion"], ["work", "Work"], ["street", "The street"],
  ["shop", "Buy and sell"], ["craft", "Make something"], ["self", "Get better"], ["home", "Home and wheels"], ["powers", "Join a power"], ["life", "Life"], ["beyond", "The Beyond"],
];
const OPEN = new Set(["origin", "need", "time", "leads", "ops", "beyond"]); // groups shown expanded

function personCard(ctx, n) {
  const k = knows(ctx, n), rw = relWord(ctx, n.id);
  const kind = k ? ctx.data.lineageInfo(n.lineage) : null;
  const acts = [actBtn(ctx, "talk", n.id, "Talk", { cls: "sm", icon: "talk", why: false, show: true }),
    actBtn(ctx, "court", n.id, "Ask out", { cls: "sm ghost", icon: "hearts", show: false }),
    actBtn(ctx, "hunt", n.id, "Attack", { cls: "sm ghost danger", icon: "crossed-swords", show: false })].join("");
  // your origin's abilities on this person: small icon buttons in the card's corner, so the verbs stay one row.
  // The name and cost are on hover.
  const ab = knownAbilities(ctx).filter((a) => a.target === "npc");
  const abl = ab.map((a) => { const info = abilityInfo(ctx, a), c = info.cost; return actBtn(ctx, "ability", `${a.id}|${n.id}`, "", { cls: "sm ghost sq abl", icon: a.icon, show: false, title: `${info.n}${c ? ` (${c})` : ""}` }); }).join("");
  const bond = ctx.S.player.bonds?.[n.id], made = n.sire === "you";
  return `<li class="pcard${abl ? " hasabl" : ""}"${abl ? ` style="--abl:${ab.length}"` : ""}>${abl ? `<div class="pabl">${abl}</div>` : ""}${npcPortrait(n)}<div class="pinfo">
    <div class="pname"><b>${esc(n.name)}</b>${k ? attChip(n) : ""}${rw ? `<span class="chip">${esc(rw)}</span>` : ""}${bond ? `<span class="chip good">${esc(BOND_TYPES[bond.t]?.n || bond.t)}</span>` : ""}${made ? `<span class="chip good">Yours</span>` : ""}</div>
    <div class="psubl">${k ? `${esc(kind.n)} ${esc(kind.kindN.replace(/^The /, "").toLowerCase())}` : "A stranger"}${n.age ? `, ${n.age}` : ""}${k && n.fac ? " · " + facChip(ctx, n.fac) : ""}</div>
    <div class="nverbs">${acts}</div></div></li>`;
}

function grouped(ctx) {
  const all = available(ctx).filter((a) => !["go", "travel", "talk", "hunt", "court", "use", "equip", "turning"].includes(a.id) && !(a.id === "ability" && String(a.arg).includes("|")));
  const by = {};
  for (const a of all) { const g = GROUP[a.id]?.[0] || "self"; (by[g] ||= []).push(a); }
  // the essentials always show, with the reason when they're not possible
  const ess = { time: ["rest", "listen", "patrol"], work: ["work"] };
  for (const [g, ids] of Object.entries(ess)) for (const id of ids) if (!(by[g] || []).some((a) => a.id === id)) (by[g] ||= []).unshift({ id, label: ACTIONS[id].n, off: true });
  // your origin's abilities always show; the ones aimed at a person live on their card
  if (!ctx.S.player.beyond) for (const a of knownAbilities(ctx)) {
    if (a.target === "npc" && targetsOf(ctx, a).length) continue;
    if (!(by.origin || []).some((x) => x.arg === a.id)) (by.origin ||= []).push({ id: "ability", arg: a.id, label: a.n, off: true });
  }
  return by;
}
function label(ctx, a) {
  if (a.id === "buy") return `${esc(ctx.data.ITEMS[a.arg].n)} <small>$${priceOf(ctx, a.arg)}</small>`;
  if (a.id === "sell") return `${esc(ctx.data.ITEMS[a.arg].n)} <small>+$${sellPrice(ctx, a.arg)}</small>`;
  if (a.id === "ability") { const A = ctx.data.ABILITIES[String(a.arg).split("|")[0]], info = abilityInfo(ctx, A); return `${esc(info.n)}${info.cost ? ` <small>${esc(info.cost)}</small>` : ""}`; }
  if (a.id === "work" && ctx.S.player.job) return `Work a shift <small>${esc(jobTitle(ctx))}</small>`;
  return esc(a.label).replace(/^(Bounty|Apply|Craft|Haven|Car): /, "");
}

function actionGroups(ctx) {
  const by = grouped(ctx);
  return GROUPS.filter(([g]) => by[g]?.length).map(([g, t]) => {
    const list = by[g];
    const body = `<div class="agrid">${list.map((a) => actBtn(ctx, a.id, a.arg, label(ctx, a), { icon: a.id === "ability" ? ctx.data.ABILITIES[String(a.arg).split("|")[0]].icon : GROUP[a.id]?.[1], why: true })).join("")}${g === "time" ? passBtns(ctx) : ""}</div>`;
    const big = list.length > 6 && !OPEN.has(g);
    return `<details class="blk agroup" ${OPEN.has(g) || !big ? "open" : ""} data-g="${g}"><summary>${shead(t, { n: list.length })}</summary>${body}</details>`;
  }).join("");
}
function passBtns(ctx) {
  return [[5, "Let a day pass"], [15, "Three days"]].map(([n, l]) => btn("pass", n, l, { icon: "sands-of-time", cls: "ghost" })).join("");
}

function header(ctx) {
  const p = ctx.S.player, t = ctx.S.time;
  if (p.beyond) {
    const R_ = ctx.data.REALMS[p.beyond.realm], z = zoneOf(ctx);
    return `<header class="placehead frame beyondhead"><div class="eyebrow">${esc(R_.n)}</div><h1>${esc(z.n)}</h1><p class="pdesc">${esc(z.d || R_.d || "")}</p>
      <div class="meta"><span class="mi">${I("death-skull")} Danger ${z.danger}</span>${p.beyond.deadline ? `<span class="mi warn">${I("hourglass")} Leave by ${dayN(ctx, p.beyond.deadline)}</span>` : ""}</div></header>`;
  }
  const h = here(ctx), top = topController(h.d), vl = veilLevel(h.d.strain);
  return `<header class="placehead frame"><div class="eyebrow">${esc(h.d.n)} · ${esc(ctx.data.CITIES[p.city].n)}</div>
    <h1>${esc(h.place.n)}</h1>
    <div class="meta"><span class="mi">${I(isNight(t.slot) ? "night-sky" : "sun")} ${esc(SLOTS[t.slot])}</span><span class="mi">${I("moon")} ${esc(moonPhase(t.day, t.moonOff || 0).name)}</span>
      <span class="mi">${top ? `${facChip(ctx, top)} holds this district` : "No one holds this district"}</span>${vl ? `<span class="mi warn">${I("eyeball")} ${esc(vl.n)}</span>` : ""}
      ${p.loc === p.home ? `<span class="mi">${I("family-house")} Home</span>` : ""}</div>
  </header>`;
}

/** people you know first; a busy room folds after the first few */
function crowd(ctx, people) {
  const w = (n) => (knows(ctx, n) ? 1000 : 0) + Math.abs(opinion(n)) + n.rank * 5 + (n.leader ? 50 : 0);
  const sorted = people.slice().sort((a, b) => w(b) - w(a));
  const SHOW = 6, first = sorted.slice(0, SHOW), rest = sorted.slice(SHOW);
  return `<section class="blk">${shead("Here now", { n: people.length })}<ul class="people">${first.map((n) => personCard(ctx, n)).join("")}</ul>
    ${rest.length ? `<details class="more"><summary>Show ${rest.length} more ${rest.length > 1 ? "people" : "person"}</summary><ul class="people">${rest.map((n) => personCard(ctx, n)).join("")}</ul></details>` : ""}</section>`;
}

function lastResult(ctx) {
  const l = U.last;
  if (!l || !l.text || tnow(ctx) - l.t > 1) return "";
  return `<div class="lastres ${l.ok ? "" : "bad"}" role="status">${l.text}</div>`;
}

function shopNote(ctx) {
  const s = shopHere(ctx);
  return s ? `<p class="small dim">${s.closed ? esc(s.why || "The shop is closed to you.") : `Prices here run ${Math.round(s.mult * 100)}% of usual.`}</p>` : "";
}

/** a pending Turning: answer it here, or where to go */
function turnBanner(ctx) {
  const p = ctx.S.player;
  if (!p.turning || p.beyond) return "";
  const ready = turningReady(ctx);
  return `<div class="turnwait ${ready ? "ready" : ""}">${I("spiral-bottle", "big")}<div><b>${ready ? "This is the place, and the hour" : "Something in you is turning"}</b>
    <p class="small">${ready ? "Your nature is ready to change. You can choose how." : `It wants ${esc(riteWhere(ctx))}.`}</p></div>
    ${ready ? actBtn(ctx, "turning", "", "Answer the Turning", { cls: "pri", icon: "spiral-bottle", why: false }) : ""}</div>`;
}

export function hereView(ctx) {
  const p = ctx.S.player, kt = kit(ctx);
  const warn = p.m.pressure >= 80 ? `<div class="lastres bad">${I("burning-eye")} Your ${esc(kt.names.pressure)} is at ${Math.round(p.m.pressure)}. At 100 it takes over.</div>` : "";
  const people = p.beyond ? [] : presentAt(ctx, p.loc, ctx.S.time.slot).filter((n) => !p.party.includes(n.id));
  const crowdHtml = p.beyond ? "" : people.length ? crowd(ctx, people) : `<section class="blk">${shead("Here now")}<p class="dim">No one you'd notice is here right now.</p></section>`;
  return `<div class="hereview">${header(ctx)}${lastResult(ctx)}${turnBanner(ctx)}${warn}${shopNote(ctx)}${crowdHtml}${actionGroups(ctx)}</div>`;
}

export const hereHandlers = {};
void section; void R;
