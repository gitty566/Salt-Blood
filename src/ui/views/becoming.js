// Self → Becoming: the Currents you've fed, the Aspects you've grown and what
// each step cost, Confluences found and hinted, and any Turning that's waiting.

import { esc, I } from "../dom.js";
import { kit } from "../../play/character.js";
import {
  aspectsOf, stepsIn, stepLines, describePart, need, natureOf, riteWhere, turningReady, confluencesOf, MAX_STEPS, pullOf,
} from "../../play/becoming.js";
import { section } from "./common.js";
import { anchorsOf, notoriety, ANCHOR_TYPES, DRAWS } from "../../play/anchors.js";
import { dName } from "../../sim/util.js";

/** ten spokes: lifetime residue (filled), what you've lived lately (outline), and how much your kind hungers for each (dots) */
export function currentsChart(ctx, size = 300) {
  const p = ctx.S.player, D = ctx.data, H = natureOf(ctx).hunger;
  const ids = D.CURRENT_IDS, n = ids.length, c = size / 2, R = size / 2 - 44;
  const life = Math.max(1, ...ids.map((k) => p.cur[k] || 0)), lately = Math.max(1, ...ids.map((k) => p.flow[k] || 0));
  const pt = (i, r) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2; return [c + Math.cos(a) * r, c + Math.sin(a) * r]; };
  const poly = (fn) => ids.map((k, i) => pt(i, fn(k)).map((v) => v.toFixed(1)).join(",")).join(" ");
  const rings = [0.25, 0.5, 0.75, 1].map((f) => `<polygon class="cring" points="${poly(() => R * f)}"/>`).join("");
  const spokes = ids.map((k, i) => { const [x, y] = pt(i, R); return `<line class="cspoke" x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join("");
  const fill = `<polygon class="clife" points="${poly((k) => R * Math.sqrt((p.cur[k] || 0) / life))}"/>`;
  const flow = Object.values(p.flow).some((v) => v > 0) ? `<polygon class="cflow" points="${poly((k) => R * Math.sqrt((p.flow[k] || 0) / lately))}"/>` : "";
  const labels = ids.map((k, i) => {
    const [x, y] = pt(i, R + 24), C = D.CURRENTS[k];
    return `<g class="clab" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><title>${esc(C.n)}: ${esc(C.d)} Your nature's hunger for it: ${Math.round(H[k] * 100)}%.</title>
      <circle r="${(4 + H[k] * 10).toFixed(1)}" style="fill:${C.col}" class="chung"/><text y="${(14 + H[k] * 10).toFixed(1)}">${esc(C.n)}</text></g>`;
  }).join("");
  return `<svg class="curchart" viewBox="0 0 ${size} ${size}" role="img" aria-label="Your Currents">${rings}${spokes}${fill}${flow}${labels}</svg>`;
}

function stepNode(ctx, a, i, got, shaped) {
  const D = ctx.data, kt = kit(ctx), s = a.steps[i];
  const st = i < got ? "got" : i === got ? "next" : "later";
  const lines = stepLines(D, a, i, kt).map((t) => `<li>${esc(t)}</li>`).join("");
  const paid = shaped.find((x) => x.a === a.id && x.step === i);
  const pr = paid && D.PRICES[paid.price];
  const foot = st === "got" ? (pr ? `<span class="paid" title="${esc(pr.d)}">${I("broken-heart")} Paid: ${esc(pr.n)}</span>` : `<span class="chip good">Yours</span>`)
    : st === "next" ? `<span class="small dim">A Turning may offer this next</span>` : "";
  return `<li class="pnode ${st}"><div class="pnh"><span class="pnum">${i + 1}</span><b>${esc(s.n)}</b></div>${s.d ? `<p>${esc(s.d)}</p>` : ""}<ul class="pfx">${lines}</ul>${foot ? `<div class="pnf">${foot}</div>` : ""}</li>`;
}

function aspectCol(ctx, a) {
  const D = ctx.data, p = ctx.S.player, got = stepsIn(ctx, a.id);
  const cur = a.cur.map((k) => `<span class="cchip" style="--cc:${D.CURRENTS[k].col}">${I(D.CURRENTS[k].icon)} ${esc(D.CURRENTS[k].n)}</span>`).join("");
  const pull = Math.round(pullOf(ctx, a) * 100);
  return `<div class="pcol card"><h4 class="pch">${I(a.icon || "upgrade")}<span><b>${esc(a.n)}</b><small>${esc(a.d || "")}</small></span><span class="pcount">${got}/${MAX_STEPS}</span></h4>
    <div class="acur">${cur}${a.stat ? `<span class="small dim">grows ${esc(D.STATS[a.stat].n)}</span>` : ""}</div>
    ${got < MAX_STEPS ? `<div class="apull" title="How much of what you've lived since your last Turning feeds this Aspect"><span><i style="width:${pull}%"></i></span><small>${pull}% of your life lately</small></div>` : ""}
    <ol class="pnodes">${a.steps.map((_, i) => stepNode(ctx, a, i, got, p.shaped || [])).join("")}</ol></div>`;
}

function confluences(ctx) {
  const p = ctx.S.player, D = ctx.data, kt = kit(ctx);
  const all = confluencesOf(ctx);
  const found = all.filter((c) => p.confl.includes(c.id));
  const hinted = all.filter((c) => !p.confl.includes(c.id) && p.hints.includes(c.id));
  const unknown = all.length - found.length - hinted.length;
  const name = (id) => D.ASPECTS[id].n;
  const li = found.map((c) => `<li class="card conf">${I(c.icon || "sparkles", "big")}<div><h4>${esc(c.n)}</h4><div class="small dim">${esc(name(c.a[0]))} and ${esc(name(c.a[1]))}</div><p>${esc(c.d)}</p><ul class="pfx">${describePart(D, c, kt).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></li>`)
    .concat(hinted.map((c) => `<li class="card conf hint">${I("uncertainty", "big")}<div><h4>Something between ${esc(name(c.a[0]))} and ${esc(name(c.a[1]))}</h4><p class="dim">Grow both to their second step, and a Turning will show you what it is.</p></div></li>`)).join("");
  return section("Confluences", `<p class="small dim">When two parts of you grow deep together, something new can come of it. ${found.length ? "" : "You haven't found one yet. "}${unknown > 0 ? `${unknown} more ${unknown === 1 ? "is" : "are"} hidden in you.` : ""}</p>${li ? `<ul class="powerlist">${li}</ul>` : ""}`);
}

function pending(ctx) {
  const p = ctx.S.player;
  if (!p.turning) return "";
  const ready = turningReady(ctx);
  return `<div class="turnwait ${ready ? "ready" : ""}">${I("spiral-bottle", "big")}<div><b>${ready ? "Your Turning is ready" : "A Turning is waiting for you"}</b>
    <p class="small">${ready ? "This is the place and the hour. Answer it from Here." : `It wants ${esc(riteWhere(ctx))}. Until you answer it, your nature presses harder every day.`}</p></div></div>`;
}

/** what holds your power: the people, places and stories your abilities draw on, and who's coming for them */
function anchors(ctx) {
  const p = ctx.S.player, all = anchorsOf(ctx), nt = notoriety(ctx);
  const threats = Object.values(ctx.S.world.ops).filter((o) => o.type === "sever" && o.known);
  const dw = (DRAWS[p.kind] || DRAWS.mortal).map((t) => ANCHOR_TYPES[t].w), draws = dw.length > 1 ? `${dw.slice(0, -1).join(", ")} and ${dw[dw.length - 1]}` : dw[0];
  const by = Object.keys(ANCHOR_TYPES).map((t) => {
    const xs = all.filter((a) => a.type === t);
    if (!xs.length) return "";
    return `<div class="anchgrp"><h5>${I(ANCHOR_TYPES[t].icon)} ${esc(xs.length > 1 ? ANCHOR_TYPES[t].pl : ANCHOR_TYPES[t].n)} <small>${xs.length}</small></h5><ul>${xs.slice(0, 8).map((a) => {
      const th = threats.find((o) => o.anchor === a.id);
      return `<li class="${th ? "threat" : ""}">${t === "telling" ? `<i>"${esc(a.n)}"</i>` : `<b>${esc(a.n)}</b> <span class="small dim">${esc(a.what)}${a.d && t !== "mark" ? ` · ${esc(dName(ctx, a.d))}` : ""}</span>`}${th ? ` <span class="chip bad">${esc(ctx.data.FACTIONS[th.fac].short)} are coming</span>` : ""}</li>`;
    }).join("")}${xs.length > 8 ? `<li class="small dim">and ${xs.length - 8} more</li>` : ""}</ul></div>`;
  }).join("");
  const warn = threats.map((o) => `<div class="turnwait">${I("crossed-swords", "big")}<div><b>${esc(ctx.data.FACTIONS[o.fac].n)} are going after ${esc(o.anchorName || "something of yours")}</b><p class="small">In ${esc(dName(ctx, o.d))}, within ${Math.max(0, o.end - ctx.S.time.day)} day${o.end - ctx.S.time.day === 1 ? "" : "s"}. Go there to defend it${o.you === "defend" ? " (you're watching over it)" : ""}.</p></div></div>`).join("");
  return section("What holds your power", `<p class="small dim">Your abilities draw on the world: yours draw most on <b>${esc(draws)}</b>. Each one makes them 8% stronger, up to 60%. The more people talk about you, the more likely someone tries to take one away. Notoriety: <b>${nt}</b>/100.</p>${warn}${by ? `<div class="anchors">${by}</div>` : `<p class="dim">Nothing yet. Bind people, make your own, mark ground, keep a haven.</p>`}`);
}

export function becomingTab(ctx) {
  const p = ctx.S.player, D = ctx.data;
  const H = natureOf(ctx).hunger;
  const wants = D.CURRENT_IDS.slice().sort((a, b) => H[b] - H[a]).slice(0, 3).map((k) => D.CURRENTS[k].n).join(", ");
  const nd = need(ctx), wpct = p.turning ? 100 : Math.min(100, (p.weight / nd) * 100);
  const head = `<div class="becomehead">
    <div class="depth"><b>${p.depth}</b><span>Depth</span><small>Turnings taken</small></div>
    <div class="bhinfo"><div class="wbar ${p.turning ? "full" : ""}" title="Weight ${Math.round(p.weight)} of ${nd}"><i style="width:${wpct.toFixed(1)}%"></i></div>
      <p class="small dim">${p.turning ? "The change has come." : `The change is coming: ${Math.round(wpct)}% of the way to your next Turning.`} Everything you do feeds a Current, and your nature hungers most for <b>${esc(wants)}</b>. Live that way and you'll change faster; live against it and you'll still change, slowly. Every second Turning also deepens your ${esc(D.STATS[kit(ctx).main].n)}.</p></div></div>`;
  const prices = (p.shaped || []).map((x) => D.PRICES[x.price]).filter(Boolean);
  const priceList = prices.length ? section("What it has cost you", `<ul class="pricelist">${prices.map((pr) => `<li title="${esc(pr.d)}">${I("broken-heart")} <b>${esc(pr.n)}</b> <span class="small dim">${esc(describePart(D, pr, kit(ctx)).join(" · "))}</span></li>`).join("")}</ul>`) : "";
  return `${head}${pending(ctx)}
    <div class="cols2 becomecur">${section("Your Currents", currentsChart(ctx))}${section("What they mean", `<ul class="curlist">${D.CURRENT_IDS.map((k) => { const C = D.CURRENTS[k]; return `<li>${I(C.icon)}<span><b style="color:${C.col}">${esc(C.n)}</b> <span class="small dim">${esc(C.d)}</span></span><span class="cv">${Math.round(p.cur[k] || 0)}</span></li>`; }).join("")}</ul><p class="small dim">Filled: everything you've ever fed. Outline: what you've fed since your last Turning, which decides what the next one offers. Dot size: how hungry your kind is for it.</p>`)}</div>
    <div class="pathcols aspects">${aspectsOf(ctx).map((a) => aspectCol(ctx, a)).join("")}</div>
    ${anchors(ctx)}${confluences(ctx)}${priceList}`;
}
