// Helpers shared by the game views.

import { esc, I, att } from "../dom.js";
import { ACTIONS } from "../../play/actions.js";
import { opinion } from "../../play/character.js";
import { relOf } from "../../sim/relations.js";

/** how many time slots an action would take (0 = instant) */
export function slotsOf(ctx, id, arg) {
  const A = ACTIONS[id]; if (!A) return 0;
  try { return typeof A.slots === "function" ? A.slots(ctx, arg) : A.slots || 0; } catch { return 0; }
}

/** time cost as small pips: one per part of the day (5 make a whole day) */
export const pips = (s) => `<span class="slotm" title="Takes ${s > 5 ? `${Math.round(s / 5)} days` : `${s} of the day's 5 parts`}" aria-label="takes ${s} part${s > 1 ? "s" : ""} of the day">${s > 5 ? `<b>${Math.round(s / 5)}d</b>` : "<i></i>".repeat(s)}</span>`;

/** a button for an engine action; disabled with the reason when it isn't available */
export function actBtn(ctx, id, arg, label, { cls = "", icon = "", why = true, show = true, title = "" } = {}) {
  const A = ACTIONS[id]; if (!A) return "";
  let av; try { av = A.avail(ctx, arg); } catch (e) { av = e.message; }
  if (av !== true && !show) return "";
  const s = av === true ? slotsOf(ctx, id, arg) : 0;
  const reason = av === true ? "" : typeof av === "string" ? av : "Not now.";
  const key = `act:${id}|${arg ?? ""}`;
  return `<button type="button" class="btn ${cls}" data-h="act" data-arg="${att(arg == null ? id : `${id}|${arg}`)}" data-k="${att(key)}" ${av === true ? "" : "disabled"} title="${att(reason || title || A.n)}"${label ? "" : ` aria-label="${att(title || A.n)}"`}>${icon ? I(icon) : ""}${label ? `<span class="bl">${label}${!why || !reason ? "" : `<small class="why">${esc(reason)}</small>`}</span>` : ""}${s && label ? pips(s) : ""}</button>`;
}
export const can = (ctx, id, arg) => { try { return ACTIONS[id]?.avail(ctx, arg) === true; } catch { return false; } };

export const REL_WORD = { friend: "Friend", kin: "Family", lover: "Lover", rival: "Rival", grudge: "Grudge", mentor: "Mentor", sire: "Sire", pack: "Packmate", debt: "Owes", spouse: "Spouse", ally: "Ally" };
export function attitude(v) {
  return v >= 60 ? ["devoted", "Devoted"] : v >= 30 ? ["warm", "Warm"] : v >= 10 ? ["friendly", "Friendly"] : v > -10 ? ["neutral", "Neutral"] : v > -40 ? ["cold", "Cold"] : ["hostile", "Hostile"];
}
export function attChip(n) {
  const [c, w] = attitude(opinion(n));
  return `<span class="att a-${c}">${w}</span>`;
}
export function relWord(ctx, id) {
  const e = relOf(ctx, "you", id);
  return e ? REL_WORD[e.t] || e.t : null;
}
/** does the player know this person at all */
export const knows = (ctx, n) => !!(n.mem?.player || relOf(ctx, "you", n.id) || ctx.S.player.known?.[n.id]?.kind);

/** every view opens the same way: a small label, the title, and its controls on the right */
export const pageHead = (title, { eyebrow = "", sub = "", tools = "" } = {}) =>
  `<header class="phead"><div class="ptitle">${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ""}<h1>${title}${sub ? ` <span class="psub">${sub}</span>` : ""}</h1></div>${tools ? `<div class="ptools">${tools}</div>` : ""}</header>`;

/** the one segmented control: items are [id, label, icon?, count?] */
export const segs = (items, handler, cur, { label = "" } = {}) =>
  `<div class="segs" role="group"${label ? ` aria-label="${att(label)}"` : ""}>${items.map(([id, l, ic, n]) => `<button type="button" class="${id === cur ? "on" : ""}" data-h="${handler}" data-arg="${att(id)}" data-k="${handler}-${att(id)}" aria-pressed="${id === cur}">${ic ? I(ic) : ""}<span>${l}</span>${n ? `<small class="n">${n}</small>` : ""}</button>`).join("")}</div>`;

/** section heading: small caps label with an optional count */
export const shead = (title, { n = null, icon = "", tag = "h3" } = {}) => `<${tag} class="shead">${icon ? I(icon) : ""}<span>${esc(title)}</span>${n != null ? `<small class="n">${n}</small>` : ""}</${tag}>`;

export const section = (title, body, { icon = "", cls = "" } = {}) => (body ? `<section class="blk ${cls}">${shead(title, { icon })}${body}</section>` : "");
/** "Day 3" counts from your arrival; history before it reads as "5 days before you came" */
export const ARRIVAL = 14;
export const dayN = (ctx, day) => (day >= ARRIVAL ? `Day ${day - ARRIVAL + 1}` : `${ARRIVAL - day} day${ARRIVAL - day > 1 ? "s" : ""} before you came`);
