// The city map: districts colored by who holds them (or by Veil Strain, danger, wealth),
// what you know is going on, and travel.

import { U, R } from "../state.js";
import { esc, I, btn } from "../dom.js";
import { MAPS, blob } from "../maps.js";
import { facCol, facChip, bar, npcPortrait } from "../art.js";
import { actBtn, knows, section, pageHead, segs, shead } from "./common.js";
import { topController, ctlTotal } from "../../sim/util.js";
import { level as veilLevel } from "../../sim/veil.js";
import { presentAt } from "../../sim/npcs.js";
import { marksIn, MARK_TYPES } from "../../sim/marks.js";
import { travelCost } from "../../play/economy.js";

const MODES = [["control", "Who holds it", "flag-objective"], ["strain", "Veil Strain", "eyeball"], ["danger", "Danger", "death-skull"], ["pros", "Wealth", "cash"]];

function heat(v, mode) {
  // 0..100 → color ramp per overlay; square-rooted so the common low values still differ
  const t = Math.sqrt(Math.max(0, Math.min(1, v / 100)));
  if (mode === "strain") return `hsl(${270 - t * 60} ${40 + t * 40}% ${18 + t * 40}%)`;
  if (mode === "danger") return `hsl(${10} ${30 + t * 60}% ${14 + t * 38}%)`;
  return `hsl(${45} ${20 + t * 50}% ${12 + t * 40}%)`;
}

function cityMap(ctx, city) {
  const M = MAPS[city], W = ctx.S.world, p = ctx.S.player, mode = U.map.mode;
  const ids = W.cities[city].districts;
  const pos = (id) => M.pos[W.districts[id].key];
  const edges = new Set();
  let roads = "";
  for (const id of ids) for (const a of W.districts[id].adj) {
    const other = `${city}.${a}`, k = [id, other].sort().join();
    if (edges.has(k) || !W.districts[other]) continue;
    edges.add(k);
    const [x1, y1] = pos(id), [x2, y2] = pos(other);
    roads += `<path d="M${x1} ${y1} Q${((x1 + x2) / 2 + (y2 - y1) * 0.12).toFixed(1)} ${((y1 + y2) / 2 - (x2 - x1) * 0.12).toFixed(1)} ${x2} ${y2}" class="road"/>`;
  }
  const known = new Set((p.knownOps || []).filter((o) => W.ops[o]).map((o) => W.ops[o].d));
  const lairs = new Set(Object.entries(W.threats).filter(([tid, t]) => t.active && (p.threatLore[tid] || 0) >= 2).map(([, t]) => t.lair));
  const shapes = ids.map((id) => {
    const d = W.districts[id], [x, y] = pos(id), top = topController(d);
    const fill = mode === "control" ? (top ? facCol(top) : "#444") : heat(d[mode], mode);
    const op = mode === "control" ? 0.25 + Math.min(0.55, (d.control[top] || 0) / 130) : 0.85;
    const sel = U.map.sel === id, here = p.loc.startsWith(id + "/") && !p.beyond;
    return `<g class="dist ${sel ? "sel" : ""} ${here ? "here" : ""}" data-h="mapSel" data-arg="${id}" role="button" tabindex="0" aria-label="${esc(d.n)}" data-k="map-${id}">
      <path d="${blob(id, x, y, 9.5)}" style="fill:${fill};fill-opacity:${op.toFixed(2)}"/>
      <text x="${x}" y="${y + 13.5}" class="dlabel">${esc(d.n)}${mode === "control" ? "" : ` · ${Math.round(d[mode])}`}</text>
      ${here ? `<g class="you" transform="translate(${x - 3} ${y - 5}) scale(.012)">${I("footprint").replace(/<\/?svg[^>]*>/g, "")}</g>` : ""}
      ${known.has(id) ? `<circle cx="${x + 6}" cy="${y - 5}" r="1.6" class="opdot"><title>Something's planned here</title></circle>` : ""}
      ${lairs.has(id) ? `<circle cx="${x - 6}" cy="${y - 5}" r="1.6" class="lairdot"><title>Something nests here</title></circle>` : ""}
    </g>`;
  }).join("");
  const woods = (M.woods || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="woods"/>`).join("");
  const xroads = (M.roads || []).map((d) => `<path d="${d}" class="hwy"/>`).join("");
  return `<svg class="citymap" viewBox="0 0 100 70" role="group" aria-label="Map of ${esc(ctx.data.CITIES[city].n)}">
    <defs><pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 2 L2 0" class="hatch"/></pattern></defs>
    <rect width="100" height="70" class="land"/>${woods}<path d="${M.water}" class="water"/>${M.waterLabel ? `<text x="${M.waterLabel[0]}" y="${M.waterLabel[1]}" class="wlabel">${esc(M.waterLabel[2])}</text>` : ""}
    ${xroads}${roads}${shapes}</svg>`;
}

function legend(ctx, city) {
  const W = ctx.S.world;
  if (U.map.mode !== "control") return `<div class="legend"><span class="dim">Brighter means ${U.map.mode === "pros" ? "richer" : "worse"}</span></div>`;
  const tot = {};
  for (const id of W.cities[city].districts) for (const [f, v] of Object.entries(W.districts[id].control)) tot[f] = (tot[f] || 0) + v;
  const top = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return `<div class="legend">${top.map(([f]) => `<span class="lg"><i style="background:${facCol(f)}"></i>${esc(ctx.data.FACTIONS[f].short || ctx.data.FACTIONS[f].n)}</span>`).join("")}</div>`;
}

function districtPanel(ctx, id) {
  const d = ctx.S.world.districts[id], p = ctx.S.player;
  const total = ctlTotal(d);
  const ctl = Object.entries(d.control).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]);
  const vl = veilLevel(d.strain);
  const inCity = d.city === p.city && !p.beyond;
  const youHere = p.loc.startsWith(id + "/") && !p.beyond;
  const places = d.places.map((pl) => {
    const loc = `${id}/${pl.id}`, here = p.loc === loc;
    const ppl = presentAt(ctx, loc, ctx.S.time.slot).filter((n) => knows(ctx, n));
    const tag = `${esc(pl.tag)}${p.home === loc ? " · home" : p.havens[loc] ? " · your haven" : ""}`;
    return `<li class="place ${here ? "here" : ""}"><div class="pl"><b>${esc(pl.n)}</b><small>${tag}</small>
      ${ppl.length ? `<span class="faces">${ppl.slice(0, 4).map((n) => `<span class="face" title="${esc(n.name)}">${npcPortrait(n)}</span>`).join("")}</span>` : ""}</div>
      ${here ? `<span class="chip">You're here</span>` : inCity ? actBtn(ctx, "go", loc, "Go", { cls: "sm", icon: "footprint", why: false }) : ""}</li>`;
  }).join("");
  const ops = (p.knownOps || []).map((o) => ctx.S.world.ops[o]).filter((o) => o && o.d === id);
  const stat = (l, v, x = "") => `<div><dt>${l}</dt><dd>${v}${x}</dd></div>`;
  const today = ctx.S.time.day;
  const marks = marksIn(ctx, id).map((m) => { const T = MARK_TYPES[m.t]; return T ? `<span class="chip good" title="${esc(T.d)}">${I(T.icon)} ${esc(T.n)} <small class="dim">${m.until - today}d</small></span>` : ""; }).join(" ");
  return `<div class="dpanel frame"><div class="eyebrow">${youHere ? "You are here" : "District"}</div><h2>${esc(d.n)}</h2>
    <dl class="stat3">${stat("Veil", Math.round(d.strain), vl ? ` <small class="warn">${esc(vl.n)}</small>` : "")}${stat("Danger", Math.round(d.danger))}${stat("Wealth", Math.round(d.pros))}</dl>
    ${marks ? `<div class="row">${marks}</div>` : ""}
    ${shead("Who holds it", { tag: "h4" })}
    <ul class="ctl">${ctl.map(([f, v]) => `<li><span class="cn"><i class="dot" style="background:${facCol(f)}"></i>${esc(ctx.data.FACTIONS[f].short || ctx.data.FACTIONS[f].n)}</span>${bar((v / Math.max(100, total)) * 100, facCol(f), `${Math.round(v)}%`)}<span class="pct">${Math.round(v)}%</span></li>`).join("") || `<li class="dim">No one holds it.</li>`}</ul>
    ${ops.length ? `<p class="warn small">${I("crossed-swords")} You've heard ${ops.map((o) => esc(ctx.data.FACTIONS[o.fac].short || ctx.data.FACTIONS[o.fac].n)).join(" and ")} ${ops.length > 1 ? "have" : "has"} something planned here.</p>` : ""}
    ${shead("Places", { tag: "h4", n: d.places.length })}
    <ul class="places">${places}</ul></div>`;
}

export function mapView(ctx) {
  const p = ctx.S.player;
  const city = U.map.city || p.city;
  if (!U.map.sel || ctx.S.world.districts[U.map.sel]?.city !== city) U.map.sel = city === p.city ? p.loc.split("/")[0] : ctx.S.world.cities[city].districts[0];
  const C = ctx.data.CITIES[city];
  const tabs = segs(ctx.data.CITY_IDS.map((c) => [c, esc(ctx.data.CITIES[c].n), ctx.data.CITIES[c].icon, c === p.city ? "you" : ""]), "mapCity", city, { label: "City" });
  const modes = segs(MODES.map(([m, l]) => [m, l]), "mapMode", U.map.mode, { label: "Colour the map by" });
  const travel = city !== p.city ? section(`Go to ${C.n}`, `<p class="small dim">${esc(C.d)}</p>${actBtn(ctx, "travel", city, `Travel to ${esc(C.n)} <small>$${travelCost(ctx)}</small>`, { cls: "pri", icon: p.car ? "car-key" : "ticket" })}`, { icon: "road" }) : "";
  return `<div class="mapview">
    ${pageHead(esc(C.n), { eyebrow: esc(C.epithet), tools: tabs })}
    <div class="mapgrid"><div class="mapbox"><div class="toolbar">${modes}</div>${cityMap(ctx, city)}${legend(ctx, city)}</div>
    <div class="mapside">${districtPanel(ctx, U.map.sel)}${travel}</div></div></div>`;
}

export const mapHandlers = {
  mapCity: (c) => { U.map.city = c; U.map.sel = null; R(); },
  mapMode: (m) => { U.map.mode = m; R(); },
  mapSel: (id) => { U.map.sel = id; R(); },
};
export { btn };
