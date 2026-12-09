// Powers: the factions as living things: how strong they are, where they hold ground,
// who they're at war with, and what they think of you.

import { U, R } from "../state.js";
import { esc, I } from "../dom.js";
import { standing, standingWord } from "../../play/character.js";
import { ladders } from "../../play/ranks.js";
import { power } from "../../sim/factions.js";
import { territory } from "../../sim/districts.js";
import { pairKey } from "../../core/state.js";
import { facCol, facChip, bar, npcPortrait } from "../art.js";
import { actBtn, knows, dayN, ARRIVAL, pageHead, shead } from "./common.js";

const STANCE = { war: ["War", "crossed-swords", "danger"], rival: ["Rivals", "switch-weapon", "warn"], ally: ["Allies", "shaking-hands", "good"], treaty: ["Treaty", "scroll-quill", "good"], vassal: ["Vassal", "kneeling", ""] };
const RES = [["wealth", "Wealth", "cash"], ["muscle", "Muscle", "fist"], ["secrecy", "Secrecy", "hood"], ["lore", "Lore", "open-book"]];

// read the stance table directly: stanceRec() would create records as a side effect
function stancesOf(ctx, f) {
  return ctx.data.FACTION_IDS.filter((g) => g !== f && ctx.S.world.factions[g]?.alive).map((g) => ({ g, s: ctx.S.world.stances[pairKey(f, g)] })).filter((x) => x.s && x.s.type && x.s.type !== "neutral");
}

function row(ctx, f, maxP) {
  const F = ctx.data.FACTIONS[f], W = ctx.S.world.factions[f], p = ctx.S.player;
  const pw = W.alive ? power(ctx, f) : 0, st = standing(ctx, f);
  const war = stancesOf(ctx, f).some((x) => x.s.type === "war");
  return `<li><button type="button" class="frow ${U.powers.sel === f ? "sel" : ""} ${W.alive ? "" : "dead"}" data-h="fSel" data-arg="${f}" data-k="fr-${f}" aria-pressed="${U.powers.sel === f}" style="--fc:${facCol(f)}">
    ${I(F.icon)}<span class="fn"><b>${esc(F.n)}</b><small class="dim">${W.alive ? "" : "Broken · "}${p.fac === f ? "Your people · " : ""}${standingWord(st)} ${st > 0 ? "+" : ""}${st}${war ? ` · <span class="danger">at war</span>` : ""}</small></span>
    ${bar((pw / maxP) * 100, facCol(f), `power ${Math.round(pw)}`)}</button></li>`;
}

function detail(ctx, f) {
  const F = ctx.data.FACTIONS[f], W = ctx.S.world.factions[f], p = ctx.S.player;
  const leader = ctx.S.world.npcs[W.leader];
  const st = standing(ctx, f);
  const cities = ctx.data.CITY_IDS.map((c) => {
    const ds = ctx.S.world.cities[c].districts, t = territory(ctx, f, c);
    const head = ctx.S.world.npcs[W.heads?.[c]];
    return { c, share: t / ds.length, head };
  });
  const stances = stancesOf(ctx, f).sort((a, b) => (a.s.type === "war" ? -1 : 1));
  const deeds = (W.ledger?.deeds || []).slice(-6).reverse();
  const lad = p.fac === f ? ladders(ctx).find((l) => l.id === "fac") : null;
  const join = p.fac !== f ? actBtn(ctx, "joinfaction", f, `Ask to join`, { cls: "pri", icon: "shaking-hands" }) : "";
  return `<div class="frame fdetail" style="--fc:${facCol(f)}">
    <div class="fhead">${I(F.icon, "big")}<div><h2>${esc(F.n)}</h2><div class="dim small">${esc(ctx.data.BLOCS[F.bloc])}${F.signatory ? " · signed the Accords" : ""}${W.alive ? "" : " · <b class=\"danger\">broken</b>"}</div></div></div>
    <p>${esc(F.d)}</p>
    <div class="you-st"><b>${esc(standingWord(st))}</b> ${bar((st + 100) / 2, st >= 0 ? "#8fd19e" : "#ff6b6b", `standing ${st}`)} <span class="small">${st > 0 ? "+" : ""}${st}</span>
      ${p.fac === f ? `<span class="chip" style="--fc:${facCol(f)}">${esc(F.ranks?.[p.rank] || "Member")}</span>` : ""}</div>
    ${lad?.next ? `<div class="small"><b>Next: ${esc(lad.next.title)}</b> ${(lad.next.reqs || []).map((r) => `<span class="req ${r.ok ? "ok" : ""}">${r.ok ? "✓" : "·"} ${esc(r.text)}</span>`).join(" ")}</div>` : ""}
    ${join}
    ${W.alive ? `${shead("Strength", { tag: "h4" })}<div class="resgrid">${RES.map(([k, l, ic]) => `<span>${I(ic)} ${l}</span>${bar(W.res[k], facCol(f), `${l} ${Math.round(W.res[k])}`)}`).join("")}<span>${I("heart-plus")} Morale</span>${bar(W.morale, facCol(f))}</div>
    ${shead("Ground held", { tag: "h4" })}<ul class="tground">${cities.map(({ c, share, head }) => `<li><span>${esc(ctx.data.CITIES[c].n)}</span>${bar(share, facCol(f), `${Math.round(share)}% average control`)}<small class="dim">${head && knows(ctx, head) ? esc(head.name) : head ? "a leader" : "no one"}</small></li>`).join("")}</ul>` : ""}
    ${leader && W.alive ? `${shead("Leader", { tag: "h4" })}<div class="lead">${knows(ctx, leader) ? npcPortrait(leader) : I("hood", "big")}<span>${knows(ctx, leader) ? `<button type="button" class="linkish" data-h="pGo" data-arg="${leader.id}" data-k="ld-${leader.id}">${esc(leader.name)}</button>` : "Someone you've never met"} <small class="dim">${esc(F.ranks?.[leader.rank] || "")}</small></span></div>` : ""}
    ${stances.length ? `${shead("Relations", { tag: "h4" })}<ul class="stances">${stances.map(({ g, s }) => { const [w, ic, c] = STANCE[s.type] || [s.type, "uncertainty", ""]; return `<li><span class="${c}">${I(ic)} ${w}</span> ${facChip(ctx, g)} <small class="dim">${s.since < ARRIVAL ? "from before you came" : `since ${dayN(ctx, s.since)}`}</small></li>`; }).join("")}</ul>` : ""}
    ${deeds.length ? `${shead("What they hold against you, and for you", { tag: "h4" })}<ul class="mem">${deeds.map((d) => `<li><span class="${d.v >= 0 ? "good" : "danger"}">${d.v > 0 ? "+" : ""}${Math.round(d.v)}</span> ${esc(d.text)} <span class="dim small">${dayN(ctx, d.day)}</span></li>`).join("")}</ul>` : ""}
  </div>`;
}

export function powersView(ctx) {
  const facs = ctx.data.FACTION_IDS;
  const maxP = Math.max(1, ...facs.map((f) => (ctx.S.world.factions[f].alive ? power(ctx, f) : 0)));
  if (!U.powers.sel) U.powers.sel = ctx.S.player.fac || facs[0];
  const wars = [];
  for (const [k, s] of Object.entries(ctx.S.world.stances)) if (s.type === "war") { const [a, b] = k.split("|"); if (ctx.S.world.factions[a]?.alive && ctx.S.world.factions[b]?.alive) wars.push([a, b]); }
  const blocs = Object.entries(ctx.data.BLOCS).map(([b, n]) => `<li class="bloc">${shead(n, { tag: "h4" })}<ul>${facs.filter((f) => ctx.data.FACTIONS[f].bloc === b).map((f) => row(ctx, f, maxP)).join("")}</ul></li>`).join("");
  return `<div class="powersview">
    ${pageHead("Powers", { eyebrow: wars.length ? `${wars.length} ${wars.length === 1 ? "war" : "wars"} under way` : "An uneasy peace" })}
    ${wars.length ? `<div class="warbar"><span class="wl">${I("crossed-swords")} At war</span>${wars.map(([a, b]) => `<span class="warpair">${facChip(ctx, a)}<span class="vs">vs</span>${facChip(ctx, b)}</span>`).join("")}</div>` : ""}
    <div class="fgrid"><ul class="flist2">${blocs}</ul><div class="fright">${detail(ctx, U.powers.sel)}</div></div></div>`;
}

export const powersHandlers = {
  fSel: (f) => { U.powers.sel = f; R(); },
  pGo: (id) => { U.people.sel = id; U.people.filter = "known"; U.view = "people"; R(); },
};
