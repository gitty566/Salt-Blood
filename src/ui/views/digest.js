// "While you were away": what the living world did while time passed.

import { esc, I, btn } from "../dom.js";
import { tnow } from "../state.js";
import { facCol } from "../art.js";
import { topController } from "../../sim/util.js";
import { dayN } from "./common.js";

/** what to compare against after time passes */
export function snapshot(ctx) {
  const p = ctx.S.player;
  const ctl = {};
  for (const id of ctx.S.world.cities[p.city].districts) ctl[id] = topController(ctx.S.world.districts[id]);
  return { t: tnow(ctx), ctl, j: p.journal.length ? tnow({ S: { time: { day: p.journal.at(-1).day, slot: p.journal.at(-1).slot } } }) : 0, p: { hp: p.hp, money: p.money, m: { ...p.m } }, city: p.city };
}

const ICON = {
  op: "crossed-swords", veil: "eyeball", victim: "death-skull", death: "tombstone", stance: "shaking-hands", talks: "shaking-hands", sanction: "scales",
  succession: "crown", coup: "throne-king", collapse: "broken-skull", promotion: "upgrade", arrival: "footprint", fled: "run", deserted: "run",
  defection: "switch-weapon", romance: "lovers", revival: "raise-zombie", hunt: "crosshair", avenge: "bloody-sword", capture: "handcuffs",
  omen: "evil-moon", fight: "punch", joined: "linked-rings", story: "scroll-unfurled", you: "person",
};
const MAJOR = new Set(["death", "stance", "succession", "coup", "collapse", "sanction", "victim", "omen", "defection"]);

export function buildDigest(ctx, before, title) {
  const p = ctx.S.player, t0 = before.t;
  const evs = ctx.S.world.chronicle.filter((e) => e.day * 5 + e.slot >= t0 && e.t !== "you");
  const mine = new Set([p.fac, ...Object.keys(p.cases || {})].filter(Boolean));
  const known = (e) => e.npcs?.some((id) => ctx.S.world.npcs[id]?.mem?.player);
  const local = evs.filter((e) => e.city === p.city && (e.vis >= 0.5 || known(e) || e.facs?.some((f) => mine.has(f))));
  const far = evs.filter((e) => e.city !== p.city && (MAJOR.has(e.t) && (e.vis >= 0.6 || e.t === "stance")));
  const score = (e) => (MAJOR.has(e.t) ? 3 : 0) + (known(e) ? 2 : 0) + e.vis;
  const uniq = (a) => { const seen = new Set(); return a.filter((e) => !seen.has(e.text) && seen.add(e.text)); };
  const pick = (a, n) => uniq(a.slice().reverse()).reverse().sort((x, y) => score(y) - score(x)).slice(0, n).sort((x, y) => x.day * 5 + x.slot - (y.day * 5 + y.slot));
  const turf = [];
  for (const [id, was] of Object.entries(before.ctl || {})) {
    const d = ctx.S.world.districts[id], now = topController(d);
    if (now !== was && now) turf.push({ d: d.n, from: was, to: now });
  }
  const you = p.journal.filter((j) => j.day * 5 + j.slot >= t0).map((j) => j.text);
  const days = Math.max(0, Math.round((tnow(ctx) - t0) / 5));
  return { title, days, local: pick(local, 8), far: pick(far, 4), turf, you: you.slice(-6), at: tnow(ctx) };
}

function line(ctx, e) {
  return `<li class="dg-e">${I(ICON[e.t] || "uncertainty")}<span><span class="dim small">${dayN(ctx, e.day)}</span> ${esc(e.text)}</span></li>`;
}

export function digestOverlay(ctx, g) {
  const fn = (f) => ctx.data.FACTIONS[f]?.short || ctx.data.FACTIONS[f]?.n || "no one";
  const empty = !g.local.length && !g.far.length && !g.turf.length && !g.you.length;
  return `<div class="ecard frame digest" role="dialog" aria-modal="true" aria-label="${esc(g.title)}">
  ${I("sands-of-time", "eart")}<div class="eplace">${g.days > 1 ? `${g.days} days` : g.days === 1 ? "A day" : "A few hours"}</div><h2>${esc(g.title)}</h2>
  ${g.you.length ? `<h4>You</h4><ul class="dg">${g.you.map((t) => `<li class="dg-e">${I("person")}<span>${t}</span></li>`).join("")}</ul>` : ""}
  ${g.turf.length ? `<h4>The map moved</h4><ul class="dg">${g.turf.map((x) => `<li class="dg-e">${I("flag-objective")}<span><b style="color:${facCol(x.to)}">${esc(fn(x.to))}</b> now hold${/s$/.test(fn(x.to)) ? "" : "s"} ${esc(x.d)}${x.from ? `, taken from ${esc(fn(x.from))}` : ""}.</span></li>`).join("")}</ul>` : ""}
  ${g.local.length ? `<h4>Around ${esc(ctx.data.CITIES[ctx.S.player.city].n)}</h4><ul class="dg">${g.local.map((e) => line(ctx, e)).join("")}</ul>` : ""}
  ${g.far.length ? `<h4>Elsewhere</h4><ul class="dg">${g.far.map((e) => line(ctx, e)).join("")}</ul>` : ""}
  ${empty ? `<p class="dim">Quiet. Nothing you'd hear about.</p>` : ""}
  <div class="echoices">${btn("dDone", "", "Carry on", { cls: "pri", icon: "plain-arrow", k: "ddone" })}</div></div>`;
}
