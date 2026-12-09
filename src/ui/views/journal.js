// Journal: your log, the rumors you've heard, cases, bounties, threats, arcs, and the news.

import { U, R } from "../state.js";
import { esc, I } from "../dom.js";
import { openCases, caseNotes, caseGuesses } from "../../play/cases.js";
import { board } from "../../play/bounties.js";
import { LORE_NEEDED } from "../../play/hunt.js";
import { SLOTS } from "../../core/clock.js";
import { facChip } from "../art.js";
import { actBtn, dayN, pageHead, segs } from "./common.js";

const TABS = [["log", "Log", "quill-ink"], ["rumors", "Rumors", "talk"], ["cases", "Cases", "magnifying-glass"], ["bounties", "Bounties", "wanted-reward"], ["threats", "Threats", "evil-eyes"], ["arcs", "Arcs", "scroll-unfurled"], ["news", "News", "paper"]];

function logTab(ctx) {
  const p = ctx.S.player;
  const days = new Map();
  for (const j of p.journal.slice().reverse()) { if (!days.has(j.day)) days.set(j.day, []); days.get(j.day).push(j); }
  return [...days].map(([d, list]) => `<section class="jday"><h4>${dayN(ctx, d)}</h4><ul>${list.map((j) => `<li class="t-${esc(j.tone || "")}"><span class="dim small">${esc(SLOTS[j.slot] || "")}</span> ${j.text}</li>`).join("")}</ul></section>`).join("") || `<p class="dim">Nothing yet.</p>`;
}

function rumorsTab(ctx) {
  const p = ctx.S.player, R_ = ctx.S.world.rumors;
  const byId = new Map(R_.map((r) => [r.id, r]));
  const heard = (p.heard || []).map((id) => byId.get(id)).filter(Boolean).reverse();
  if (!heard.length) return `<p class="dim">You haven't heard anything worth repeating. Go somewhere people talk, and listen.</p>`;
  return `<ul class="rumors">${heard.map((r) => {
    const rel = r.rel >= 0.75 ? ["Reliable", "good"] : r.rel >= 0.5 ? ["Plausible", ""] : ["Shaky", "warn"];
    const D = ctx.S.world.districts[r.d];
    return `<li class="card">${I(r.t === "veil" ? "eyeball" : r.t === "op" ? "crossed-swords" : "talk")}<div><p>${esc(r.text)}</p>
      <div class="small dim">${dayN(ctx, r.day)}${D ? ` · ${esc(D.n)}` : ""} · <span class="${rel[1]}">${rel[0]}</span>${(r.facs || []).slice(0, 2).map((f) => " " + facChip(ctx, f)).join("")}
      ${D ? ` <button type="button" class="linkish" data-h="jMap" data-arg="${r.d}" data-k="rm-${r.id}">on the map</button>` : ""}</div></div></li>`;
  }).join("")}</ul>`;
}

function casesTab(ctx) {
  const p = ctx.S.player;
  const open = openCases(ctx), closed = Object.values(p.cases).filter((c) => c.closed).slice(-6).reverse();
  const card = (c) => {
    const notes = caseNotes(ctx, c), D = ctx.S.world.districts[c.d];
    return `<li class="card case"><h4>${I("magnifying-glass")} ${esc(c.text)}</h4>
      <div class="small dim">${D ? esc(D.n) + " · " : ""}opened ${dayN(ctx, c.day)}${c.closed ? ` · <b>${esc(c.closed === "solved" ? "solved" : c.closed)}</b>` : ` · goes cold on ${dayN(ctx, c.until)}`}</div>
      <div class="clues">${[0, 1, 2].map((i) => `<span class="clue ${i < c.clues ? "on" : ""}">${i < c.clues ? esc(notes[i]) : "An unanswered question"}</span>`).join("")}${notes[3] ? `<span class="clue on warn">${esc(notes[3])}</span>` : ""}</div>
      ${c.closed ? "" : `<div class="agrid">${actBtn(ctx, "investigate", c.id, "Work the case", { icon: "magnifying-glass" })}</div>
      ${c.clues ? `<div class="small dim">Name what you're hunting:</div><div class="agrid">${caseGuesses(ctx, c).map((k) => actBtn(ctx, "solve", `${c.id}:${k}`, esc(ctx.data.KINDS[k].n), { cls: "sm", icon: "crosshair", why: false })).join("")}</div>` : ""}`}</li>`;
  };
  return (open.length ? `<ul class="cases">${open.map(card).join("")}</ul>` : `<p class="dim">No open cases. Dark rumors sometimes become them.</p>`) +
    (closed.length ? `<h4>Closed</h4><ul class="cases">${closed.map(card).join("")}</ul>` : "");
}

function bountiesTab(ctx) {
  const list = board(ctx);
  if (!list.length) return `<p class="dim">Nothing posted in this city right now. New postings go up every week.</p>`;
  return `<ul class="cases">${list.map((b) => {
    const n = ctx.S.world.npcs[b.target];
    return `<li class="card case"><h4>${I("wanted-reward")} ${esc(n?.name || "Someone")} <small class="dim">$${b.pay}</small></h4>
      <div class="small">${facChip(ctx, b.by)} want them: ${esc(n?.name.split(" ")[0] || "they")} ${esc(b.why)}. <span class="dim">Until ${dayN(ctx, b.until)}.</span></div>
      <div class="agrid">${actBtn(ctx, "takebounty", b.id, "Take it", { icon: "wanted-reward" })}${actBtn(ctx, "track", b.id, "Hunt them (dead)", { icon: "sniffing-dog", show: false })}${actBtn(ctx, "track", `${b.id}|alive`, "Bring them in alive", { icon: "handcuffs", show: false })}</div></li>`;
  }).join("")}</ul>`;
}

function threatsTab(ctx) {
  const p = ctx.S.player;
  const known = Object.entries(p.threatLore || {}).filter(([, v]) => v > 0);
  if (!known.length) return `<p class="dim">You haven't put a name to anything bigger yet. Some things in this world are not people, and they are not finished.</p>`;
  return `<ul class="cases">${known.map(([id, v]) => {
    const T = ctx.data.THREATS[id], W = ctx.S.world.threats[id];
    const lair = v >= 2 ? ctx.S.world.districts[W.lair] : null;
    return `<li class="card case"><h4>${I(T.icon || "evil-eyes")} ${esc(T.n)}</h4><p>${esc(T.d)}</p>
      <div class="clues">${Array.from({ length: LORE_NEEDED }, (_, i) => `<span class="clue ${i < v ? "on" : ""}">${i < v ? ["You know it's real.", "You know where it nests.", "You know how to hurt it."][i] || "More" : "Unknown"}</span>`).join("")}</div>
      <div class="small">${W.active ? `<span class="danger">Awake</span>${W.stage ? ` · stage ${Math.round(W.stage)}` : ""}` : W.defeated ? "Beaten, for now" : "Sleeping"}${lair ? ` · lair: ${esc(lair.n)}` : ""}</div>
      <div class="agrid">${actBtn(ctx, "confront", id, `Confront ${esc(T.boss)}`, { cls: "danger", icon: "bloody-sword" })}</div></li>`;
  }).join("")}</ul>`;
}

function arcsTab(ctx) {
  const arcs = Object.entries(ctx.S.player.arcs || {});
  if (!arcs.length) return `<p class="dim">No story has its hooks in you yet.</p>`;
  return `<ul class="cases">${arcs.map(([id, a]) => {
    const A = ctx.data.ARCS[id]; if (!A) return "";
    return `<li class="card case"><h4>${I("scroll-unfurled")} ${esc(A.n)} ${a.done ? `<small class="${a.done === "failed" ? "danger" : "good"}">${a.done === "failed" ? "lost" : "finished"}</small>` : ""}</h4>
      <ol class="stages">${A.stages.map((s, i) => `<li class="${i < a.stage ? "past" : i === a.stage && !a.done ? "now" : "future"}">${i <= a.stage || a.done ? esc(s) : "…"}</li>`).join("")}</ol></li>`;
  }).join("")}</ul>`;
}

function newsTab(ctx) {
  const p = ctx.S.player;
  const ev = ctx.S.world.chronicle.filter((e) => e.city === p.city && e.vis >= 0.6 && e.t !== "you").slice(-30).reverse();
  return ev.length ? `<ul class="dg">${ev.map((e) => `<li class="dg-e">${I("paper")}<span><span class="dim small">${dayN(ctx, e.day)}</span> ${esc(e.text)}</span></li>`).join("")}</ul>` : `<p class="dim">Quiet times.</p>`;
}

const BODY = { log: logTab, rumors: rumorsTab, cases: casesTab, bounties: bountiesTab, threats: threatsTab, arcs: arcsTab, news: newsTab };

export function journalView(ctx) {
  const p = ctx.S.player;
  const count = { cases: openCases(ctx).length, bounties: board(ctx).length, rumors: (p.heard || []).length, arcs: Object.values(p.arcs || {}).filter((a) => !a.done).length };
  const tabs = segs(TABS.map(([k, l, ic]) => [k, l, ic, count[k] || ""]), "jTab", U.journal.tab, { label: "Journal sections" });
  const sub = TABS.find(([k]) => k === U.journal.tab)?.[1] || "";
  return `<div class="journalview">${pageHead("Journal", { eyebrow: esc(sub) })}${tabs}<div class="jbody">${(BODY[U.journal.tab] || logTab)(ctx)}</div></div>`;
}

export const journalHandlers = {
  jTab: (t) => { U.journal.tab = t; R(); },
  jMap: (d) => { U.map.city = d.split(".")[0]; U.map.sel = d; U.view = "map"; R(); },
};
