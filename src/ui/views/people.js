// People: everyone you know, how they feel about you, who they're tied to,
// and what you've worked out about what they want.

import { U, R } from "../state.js";
import { esc, I } from "../dom.js";
import { opinion } from "../../play/character.js";
import { edgesOf, relOf } from "../../sim/relations.js";
import { whereIs } from "../../sim/npcs.js";
import { alive } from "../../sim/util.js";
import { facChip, npcPortrait, facCol } from "../art.js";
import { knownAbilities, targetsOf, BOND_TYPES } from "../../play/abilities.js";
import { actBtn, attChip, relWord, knows, REL_WORD, dayN, pageHead, segs, shead } from "./common.js";

const GOAL = {
  rise: "wants to rise in their faction", love: "is looking for someone", defect: "is thinking about leaving their faction", flee: "is scared and wants out of town",
  join: "wants to belong to something", protect: "is keeping their head down and their people safe", avenge: "wants revenge",
};
const REL_COL = { friend: "#8fd19e", kin: "#e0b45a", lover: "#ff9fb2", spouse: "#ff9fb2", mentor: "#8ec5d6", sire: "#c3142d", pack: "#e8a92c", rival: "#f0b46a", grudge: "#ff6b6b" };
const FILTERS = [["known", "Everyone you know"], ["close", "Close to you"], ["foes", "Against you"], ["city", "In this city"]];

function myPeople(ctx) {
  const W = ctx.S.world, p = ctx.S.player;
  const list = Object.values(W.npcs).filter((n) => knows(ctx, n) && !n.becamePlayer);
  const f = U.people.filter;
  const sel = list.filter((n) => {
    const e = relOf(ctx, "you", n.id), o = opinion(n);
    if (f === "close") return (e && !["rival", "grudge"].includes(e.t)) || o >= 30;
    if (f === "foes") return (e && ["rival", "grudge"].includes(e.t)) || o <= -25 || n.goal?.target === "you";
    if (f === "city") return n.city === p.city;
    return true;
  });
  const w = (n) => (relOf(ctx, "you", n.id) ? 200 : 0) + Math.abs(opinion(n)) + (alive(n) ? 50 : 0);
  return sel.sort((a, b) => w(b) - w(a));
}

/** the ties you can name are listed; the rest are summed up in one line */
function theirPeople(ctx, ties) {
  const known = ties.filter(({ o }) => knows(ctx, o)).slice(0, 10), unknown = ties.filter(({ o }) => !knows(ctx, o));
  const chip = (t) => `<span class="chip" style="--fc:${REL_COL[t.t] || "#888"}">${esc(REL_WORD[t.t] || t.t)}</span>`;
  const rows = known.map(({ t, o: x }) => `<li><button type="button" class="linkish" data-h="pSel" data-arg="${x.id}" data-k="tie-${x.id}">${esc(x.name)}</button> ${chip(t)}${alive(x) ? "" : ` <span class="dim small">dead</span>`}</li>`).join("");
  const counts = {};
  for (const { t } of unknown) counts[t.t] = (counts[t.t] || 0) + 1;
  const rest = unknown.length ? `<p class="small dim">${known.length ? "And" : "Tied to"} ${unknown.length} ${unknown.length > 1 ? "people" : "person"} you don't know: ${Object.entries(counts).map(([k, c]) => `${esc((REL_WORD[k] || k).toLowerCase())}${c > 1 ? ` ×${c}` : ""}`).join(", ")}.</p>` : "";
  return `${rows ? `<ul class="ties">${rows}</ul>` : ""}${rest}`;
}

/** you at the center, the people you know around you, their ties to each other */
function web(ctx, people) {
  const ring = people.slice(0, 14), N = ring.length;
  if (!N) return "";
  // one or two people sit beside you, not above and below
  const turn = N <= 2 ? 0 : -Math.PI / 2;
  const pos = new Map(ring.map((n, i) => { const a = (i / N) * Math.PI * 2 + turn; return [n.id, [50 + Math.cos(a) * 36, 40 + Math.sin(a) * 30]]; }));
  let lines = "";
  const seen = new Set();
  for (const n of ring) for (const e of edgesOf(ctx, n.id)) {
    if (!pos.has(e.other) || seen.has([n.id, e.other].sort().join())) continue;
    seen.add([n.id, e.other].sort().join());
    const [x1, y1] = pos.get(n.id), [x2, y2] = pos.get(e.other);
    lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="tie" style="stroke:${REL_COL[e.t] || "#888"}"><title>${esc(n.name)} and ${esc(ctx.S.world.npcs[e.other]?.name)}: ${esc(REL_WORD[e.t] || e.t)}</title></line>`;
  }
  const mine = ring.map((n) => { const [x, y] = pos.get(n.id); const e = relOf(ctx, "you", n.id); const o = opinion(n);
    return `<line x1="50" y1="40" x2="${x}" y2="${y}" class="tie you" style="stroke:${e ? REL_COL[e.t] || "#888" : o >= 0 ? "#8fd19e" : "#ff6b6b"};stroke-width:${(0.3 + Math.abs(o) / 80).toFixed(2)}"/>`; }).join("");
  const nodes = ring.map((n) => { const [x, y] = pos.get(n.id); const sel = U.people.sel === n.id;
    return `<g class="node ${sel ? "sel" : ""} ${alive(n) ? "" : "dead"}" data-h="pSel" data-arg="${n.id}" role="button" tabindex="0" data-k="pn-${n.id}" aria-label="${esc(n.name)}">
      <circle cx="${x}" cy="${y}" r="5.6" style="stroke:${n.fac ? facCol(n.fac) : "#777"}"/>
      <svg x="${x - 5}" y="${y - 5}" width="10" height="10" viewBox="46 34 108 108">${npcPortrait(n).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
      <text x="${x}" y="${y + 9}" class="nlabel">${esc(n.name.split(" ")[0])}</text></g>`; }).join("");
  return `<svg class="web" viewBox="${N <= 2 ? "0 32 100 20" : "0 0 100 80"}" role="group" aria-label="Your relationships">${lines}${mine}<circle cx="50" cy="40" r="3.2" class="me"/><text x="50" y="47" class="nlabel">You</text>${nodes}</svg>`;
}

function placeName(ctx, loc) {
  if (!loc) return null;
  const [d, pl] = loc.split("/"), D = ctx.S.world.districts[d];
  if (!D) return null;
  return pl === "*" ? `somewhere in ${D.n}` : `${D.places.find((x) => x.id === pl)?.n || "?"}, ${D.n}`;
}

function detail(ctx, n) {
  if (!n) return `<div class="frame pdetail empty"><p class="dim">Pick someone to see what you know about them.</p></div>`;
  const p = ctx.S.player, o = opinion(n), e = relOf(ctx, "you", n.id), close = (e && !["rival", "grudge"].includes(e.t)) || o >= 30;
  const info = ctx.data.lineageInfo(n.lineage);
  const m = n.mem?.player;
  const where = alive(n) ? whereIs(ctx, n) : null;
  const rank = n.fac ? ctx.data.FACTIONS[n.fac].ranks?.[n.rank] : null;
  const ties = edgesOf(ctx, n.id).filter((t) => t.other !== "you").map((t) => ({ t, o: ctx.S.world.npcs[t.other] })).filter((x) => x.o);
  const status = n.status === "dead" ? "Dead" : n.status === "wounded" ? "Wounded" : n.status === "jailed" ? "In jail" : n.status === "gone" ? "Left town" : null;
  const findBtn = where && where.split("/")[0].startsWith(p.city + ".") && !where.endsWith("/*") && where !== p.loc && (close || o >= 10) ? actBtn(ctx, "go", where, `Go find ${esc(n.name.split(" ")[0])}`, { cls: "sm", icon: "footprint", why: false, show: false }) : "";
  const bond = p.bonds?.[n.id];
  // abilities you could use on them right now (only if they're in front of you, or findable)
  const abil = alive(n) ? knownAbilities(ctx).filter((a) => a.target === "npc" && targetsOf(ctx, a).some((x) => x.id === n.id)).map((a) => actBtn(ctx, "ability", `${a.id}|${n.id}`, esc(a.n), { cls: "sm", icon: a.icon, why: false, show: false })).join("") : "";
  return `<div class="frame pdetail">
    <div class="pdh">${npcPortrait(n, { crop: false })}<div class="pdhtext">
      <h2>${esc(n.name)}</h2>
      <div class="dim">${esc(info.n)} ${esc(info.kindN.replace(/^The /, "").toLowerCase())}, ${n.age}${status ? ` · <b class="warn">${status}</b>` : ""}</div>
      <div>${n.fac ? `${facChip(ctx, n.fac, { short: false })}${rank ? ` <span class="dim small">${esc(rank)}${n.leader ? ", leads them here" : ""}</span>` : ""}` : `<span class="dim">Unaligned</span>`}</div>
      <div class="row">${attChip(n)} <span class="small dim">${o > 0 ? "+" : ""}${Math.round(o)}</span>${e ? ` <span class="chip" style="--fc:${REL_COL[e.t] || "#888"}">${esc(REL_WORD[e.t] || e.t)}</span>` : ""}${bond ? ` <span class="chip good" title="${esc(BOND_TYPES[bond.t]?.d || "")}">${I(BOND_TYPES[bond.t]?.icon || "linked-rings")} ${esc(BOND_TYPES[bond.t]?.n || bond.t)}</span>` : ""}${n.sire === "you" ? ` <span class="chip good">${I("family-tree")} You made them</span>` : ""}</div>
    </div></div>
    ${n.note && close ? `<p class="trtxt">${esc(n.note)}</p>` : ""}
    ${alive(n) ? `<p>${close && n.goal ? `${I("target-arrows")} ${esc(n.name.split(" ")[0])} ${esc(n.goal.target === "you" ? "wants you to pay" : GOAL[n.goal.t] || n.goal.t)}.` : n.goal?.target === "you" ? `${I("bloody-sword")} <b class="danger">They want you dead.</b>` : `<span class="dim">You don't know them well enough to know what they want.</span>`}</p>` : ""}
    ${abil ? `<div class="nverbs">${abil}</div>` : ""}
    ${where && (close || o >= 10) ? `<p class="small">${I("footprint")} Right now: ${esc(placeName(ctx, where))} ${findBtn}</p>` : ""}
    ${m?.notes?.length ? `${shead("What they remember about you", { tag: "h4" })}<ul class="mem">${m.notes.slice().reverse().map((x) => `<li><span class="dim small">${dayN(ctx, x.day)}</span> ${esc(x.t)}</li>`).join("")}</ul>` : ""}
    ${ties.length ? `${shead("Their people", { tag: "h4" })}${theirPeople(ctx, ties)}` : ""}
  </div>`;
}

export function peopleView(ctx) {
  const people = myPeople(ctx);
  if (U.people.sel && !ctx.S.world.npcs[U.people.sel]) U.people.sel = null;
  const sel = U.people.sel ? ctx.S.world.npcs[U.people.sel] : people[0];
  if (sel && !U.people.sel) U.people.sel = sel.id;
  const filt = segs(FILTERS.map(([k, l]) => [k, l]), "pFilter", U.people.filter, { label: "Show" });
  const list = people.map((n) => `<li><button type="button" class="prow ${U.people.sel === n.id ? "sel" : ""} ${alive(n) ? "" : "dead"}" data-h="pSel" data-arg="${n.id}" data-k="pr-${n.id}" aria-pressed="${U.people.sel === n.id}">
    ${npcPortrait(n)}<span class="pn"><b>${esc(n.name)}</b><small class="dim">${esc(relWord(ctx, n.id) || (n.fac ? ctx.data.FACTIONS[n.fac].short || "" : ""))}${alive(n) ? "" : " · dead"}</small></span>${attChip(n)}</button></li>`).join("");
  return `<div class="peopleview">
    ${pageHead("People", { eyebrow: `${people.length} ${people.length === 1 ? "person" : "people"}`, tools: filt })}
    <div class="pgrid"><div class="pleft">${web(ctx, people)}<ul class="plist">${list || `<li class="dim">No one yet. Talk to people.</li>`}</ul></div>
    <div class="pright">${detail(ctx, sel)}</div></div></div>`;
}

export const peopleHandlers = {
  pSel: (id) => { U.people.sel = id; R(); },
  pFilter: (f) => { U.people.filter = f; U.people.sel = null; R(); },
};
