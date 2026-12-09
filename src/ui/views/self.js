// Self: who you are, what you can do, what you carry, the life you've built.

import { U, R } from "../state.js";
import { esc, I, btn } from "../dom.js";
import { kit, stat, skill, maxHP, maxPower, powersOf, spendPoint, standing, weakMult } from "../../play/character.js";
import { ladders } from "../../play/ranks.js";
import { title as jobTitle } from "../../play/life.js";
import { travelCost } from "../../play/economy.js";
import { playerPortrait, meterArt, linIcon, npcPortrait } from "../art.js";
import { traitMods } from "./create.js";
import { actBtn, section, pageHead, segs } from "./common.js";
import { pathsOf, canBuy, buyNode, describeNode, NODE_COST, NODE_LVL } from "../../play/paths.js";
import { knownAbilities, abilityInfo, abilityOdds, BOND_TYPES } from "../../play/abilities.js";
import { bondsOf } from "../../play/bonds.js";

const TABS = [["sheet", "Sheet", "person"], ["paths", "Paths", "upgrade"], ["powers", "Powers", "sparkles"], ["gear", "Gear", "backpack"], ["life", "Life", "family-house"]];

function sheet(ctx) {
  const p = ctx.S.player, kt = kit(ctx), D = ctx.data;
  const need = D.LEVEL_XP(p.lvl), xpNeed = Number.isFinite(need) ? need : null;
  const fate = D.TRAITS[p.fate];
  const stats = D.STAT_KEYS.map((k) => `<div class="attr"><div class="atn"><b>${esc(D.STATS[k].n)}</b><small>${esc(D.STATS[k].d)}</small></div><span class="av">${stat(ctx, k)}</span>${p.points ? btn("spend", k, "+", { cls: "sq sm", title: `Raise ${D.STATS[k].n}` }) : ""}</div>`).join("");
  const skills = Object.entries(D.SKILLS).map(([k, s]) => ({ k, s, v: skill(ctx, k) })).filter((x) => x.v > 0).map(({ s, v }) => `<span class="tchip" style="--rc:var(--acc2)" title="${esc(s.d)}">${esc(s.n)} ${v}</span>`).join("") || `<span class="dim">None yet.</span>`;
  const weak = Object.keys(D.DMG).map((t) => [t, weakMult(ctx, t)]).filter(([, m]) => m > 1.05).sort((a, b) => b[1] - a[1]).map(([t, m]) => `<span class="tchip" style="--rc:${m >= 2 ? "#ff7b7b" : "#f0b46a"}">${esc(D.DMG[t].n)} ×${m.toFixed(1)}</span>`).join("") || `<span class="dim">Nothing in particular.</span>`;
  const lad = ladders(ctx).map((l) => `<li><b>${esc(l.n)}</b>: ${esc(l.title)}${l.d ? ` <span class="dim small">${esc(l.d)}</span>` : ""}${l.next ? `<div class="small">Next, <b>${esc(l.next.title)}</b>: ${(l.next.reqs || []).map((r) => `<span class="req ${r.ok ? "ok" : ""}">${r.ok ? "✓" : "·"} ${esc(r.text)}</span>`).join(" ")}</div>` : ""}</li>`).join("");
  const meters = ["pressure", "moral", "power"].map((w) => `<div class="meter big">${meterArt(kt.kind, w, p.m[w], w === "power" ? maxPower(ctx) : 100)}<span class="ml">${esc(kt.names[w])}</span><span class="mv">${Math.round(p.m[w])}</span></div>`).join("");
  return `<div class="selfgrid">
    <div class="selfport frame">${playerPortrait(p, { tf: U.self.tf, scene: true, cls: "big" })}
      <div class="row center">${btn("selfTF", "", U.self.tf ? "The mask" : "What you are", { cls: "sm", icon: U.self.tf ? "domino-mask" : "beast-eye" })}</div></div>
    <div class="selfinfo">
      <div class="stline"><span><b>${p.lvl}</b>level</span><span><b>${p.xp}</b>${xpNeed ? `/ ${xpNeed} ` : ""}xp</span><span><b>${p.hp}</b>/ ${maxHP(ctx)} health</span><span><b>$${p.money.toLocaleString()}</b></span>${p.points ? `<span class="good"><b>${p.points}</b>points to spend</span>` : ""}${p.pathPoints ? `<span class="good"><b>${p.pathPoints}</b>path point${p.pathPoints > 1 ? "s" : ""}</span>` : ""}</div>
      <div class="bigmeters">${meters}</div>
      ${fate ? `<div class="fatechip" style="--rc:var(--r-${fate.r})"><span class="trar">${esc(D.RARITY[fate.r].n)} fate</span> <b>${esc(fate.n)}</b> <span class="small dim">${esc(fate.d)}</span><div class="tmods">${esc(traitMods(fate))}</div></div>` : ""}
      ${p.traits.length ? `<div class="traitline">${p.traits.map((t) => `<span class="tchip" style="--rc:var(--r-${D.TRAITS[t]?.r || "C"})" title="${esc(D.TRAITS[t]?.d || "")}">${esc(D.TRAITS[t]?.n || t)}</span>`).join("")}</div>` : ""}
    </div></div>
    ${section("Attributes", `<div class="attrs">${stats}</div>`)}
    <div class="cols2">${section("Skills", `<div class="traitline">${skills}</div>`)}${section("What hurts you", `<div class="traitline">${weak}</div>`)}</div>
    ${section("Standing", `<ul class="ladders">${lad}</ul>`)}`;
}

function paths(ctx) {
  const p = ctx.S.player, kt = kit(ctx), D = ctx.data;
  const col = (pa) => {
    const got = p.paths[pa.id] || 0;
    const nodes = pa.nodes.map((n, i) => {
      const st = i < got ? "got" : i === got ? "next" : "later";
      const why = st === "next" ? canBuy(ctx, pa.id) : null;
      const lines = describeNode(D, n, kt).map((t) => `<li>${esc(t)}</li>`).join("");
      const foot = st === "got" ? `<span class="chip good">Yours</span>`
        : st === "next" ? (why === true ? btn("buyNode", pa.id, `Take it · ${NODE_COST[i]} pt${NODE_COST[i] > 1 ? "s" : ""}`, { cls: "sm pri", icon: "upgrade" }) : `<span class="small dim">${esc(why)}</span>`)
        : `<span class="small dim">${NODE_COST[i]} pt${NODE_COST[i] > 1 ? "s" : ""}${NODE_LVL[i] > 1 ? ` · level ${NODE_LVL[i]}` : ""}</span>`;
      return `<li class="pnode ${st}"><div class="pnh"><span class="pnum">${i + 1}</span><b>${esc(n.n)}</b></div>${n.d ? `<p>${esc(n.d)}</p>` : ""}<ul class="pfx">${lines}</ul><div class="pnf">${foot}</div></li>`;
    }).join("");
    return `<div class="pcol card"><h4 class="pch">${I(pa.icon || "upgrade")}<span><b>${esc(pa.n)}</b><small>${esc(pa.d || "")}</small></span><span class="pcount">${got}/5</span></h4><ol class="pnodes">${nodes}</ol></div>`;
  };
  const head = `<div class="pathhead"><div class="stline"><span class="${p.pathPoints ? "good" : ""}"><b>${p.pathPoints}</b>path point${p.pathPoints === 1 ? "" : "s"}</span><span><b>${p.lvl}</b>level</span></div>
    <p class="dim small">One path point every level. Nodes are taken in order, and later ones need more points and a higher level. You can't walk every path to its end, so choose.</p></div>`;
  return `${head}<div class="pathcols">${pathsOf(ctx).map(col).join("")}</div>`;
}

function powers(ctx) {
  const p = ctx.S.player, kt = kit(ctx);
  const have = new Set(powersOf(ctx).map((a) => a.id));
  const all = [...powersOf(ctx), ...kt.powers.filter((a) => !have.has(a.id))];
  const ab = knownAbilities(ctx).map((a) => {
    const info = abilityInfo(ctx, a), od = abilityOdds(ctx, a);
    return `<li class="card">${I(a.icon || "sparkles", "big")}<div><h4>${esc(a.n)}</h4>
      <div class="small dim">${info.cost || "Free"}${a.cd ? ` · every ${a.cd} day${a.cd > 1 ? "s" : ""}` : ""}${a.night ? " · after dark" : ""}${a.loud ? ` · <span class="warn">loud</span>` : ""}${od != null ? ` · ${Math.round(od * 100)}%` : ""}${info.cd ? ` · <span class="warn">ready in ${info.cd}d</span>` : ""}</div>
      ${a.d ? `<p>${esc(a.d)}</p>` : ""}</div></li>`;
  }).join("");
  const bonds = bondsOf(ctx).filter((b) => b.n).map((b) => { const T = BOND_TYPES[b.t] || { n: b.t, icon: "linked-rings" }; return `<li class="npc person">${npcPortrait(b.n)}<div class="pinfo"><b>${esc(b.n.name)}</b><div class="small dim">${I(T.icon)} ${esc(T.n)}${b.n.status === "dead" ? " · dead" : ""}</div></div></li>`; }).join("");
  const made = Object.values(ctx.S.world.npcs).filter((n) => n.sire === "you").map((n) => `<li class="npc person">${npcPortrait(n)}<div class="pinfo"><b>${esc(n.name)}</b><div class="small dim">${I("family-tree")} Yours, made${n.status === "dead" ? " · dead" : ""}</div></div></li>`).join("");
  const world = `${section("Only you can do this", ab ? `<ul class="powerlist">${ab}</ul>` : `<p class="dim">Nothing yet. Your paths will teach you.</p>`)}${bonds || made ? section("Bound to you", `<ul class="people">${bonds}${made}</ul>`) : ""}`;
  return `${world}${section("In a fight", `<ul class="powerlist">${all.map((a) => {
    const got = have.has(a.id);
    return `<li class="card ${got ? "" : "locked"}">${I(a.icon || "sparkles", "big")}<div><h4>${esc(a.n)}${a.up ? ` <small class="good">${"+".repeat(a.up)}</small>` : ""} ${got ? "" : `<small class="dim">level ${a.lvl}</small>`}</h4>
      <div class="small dim">${a.cost ? `${a.cost} ${esc(kt.names.power)}` : "Free"}${a.type ? ` · ${esc({ atk: "attack", heal: "healing", buff: "stance", ctrl: "control", util: "utility" }[a.type] || a.type)}` : ""}${a.loud ? ` · <span class="warn">loud</span>` : ""}${p.mast[a.id] ? ` · used ${p.mast[a.id]}×` : ""}</div>
      ${a.d ? `<p>${esc(a.d)}</p>` : ""}</div></li>`;
  }).join("")}</ul>`)}`;
}

function gear(ctx) {
  const p = ctx.S.player, D = ctx.data;
  const eq = ["weapon", "armor", "charm"].map((s) => { const it = D.ITEMS[p.eq[s]]; return `<li class="card">${I(it?.icon || "uncertainty", "big")}<div><div class="small dim">${esc(s)}</div><b>${esc(it?.n || "Nothing")}</b>${it?.d ? `<div class="small dim">${esc(it.d)}</div>` : ""}</div></li>`; }).join("");
  const inv = Object.entries(p.inv).filter(([, n]) => n > 0).map(([id, n]) => {
    const it = D.ITEMS[id];
    return `<li class="card">${I(it.icon || "uncertainty", "big")}<div><b>${esc(it.n)}</b> <small class="dim">×${n}</small>${it.d ? `<div class="small dim">${esc(it.d)}</div>` : ""}
      <div class="nverbs">${it.use ? actBtn(ctx, "use", id, "Use", { cls: "sm", icon: "glowing-hands", why: false, show: false }) : ""}${it.slot && p.eq[it.slot] !== id ? actBtn(ctx, "equip", id, "Equip", { cls: "sm", icon: "switch-weapon", why: false, show: false }) : it.slot ? `<span class="chip">equipped</span>` : ""}</div></div></li>`;
  }).join("");
  return `${section("Equipped", `<ul class="gear">${eq}</ul>`)}${section("Carrying", inv ? `<ul class="gear">${inv}</ul>` : `<p class="dim">Empty pockets.</p>`)}`;
}

function life(ctx) {
  const p = ctx.S.player, D = ctx.data, W = ctx.S.world;
  const home = (() => { const [d, pl] = p.home.split("/"); const Dd = W.districts[d]; return `${Dd.places.find((x) => x.id === pl)?.n}, ${Dd.n}`; })();
  const edu = ["No diploma", "High school", "College degree", "Graduate degree"][p.edu] || "Educated";
  const nextEdu = D.EDU[p.edu + 1] || D.EDU[p.edu];
  const havens = Object.entries(p.havens).map(([loc, h]) => { const [d, pl] = loc.split("/"); const Dd = W.districts[d]; return `<li>${I("house-keys")} ${esc(Dd.places.find((x) => x.id === pl)?.n)}, ${esc(Dd.n)} ${Object.entries(h.upg || {}).filter(([, v]) => v).map(([k, v]) => `<span class="chip">${esc(D.HAVEN_UPGRADES[k]?.n || k)} ${v}</span>`).join("")}</li>`; }).join("");
  const kin = [p.spouse, ...p.children].map((id) => W.npcs[id]).filter(Boolean);
  return `${section("Work", `<p>${p.job ? `${esc(jobTitle(ctx))} <span class="dim">(${esc(D.JOBS[p.job.id].n)}, ${p.job.shifts || 0} shifts)</span>` : "No job. Find one at a place that's hiring."}</p><p>${esc(edu)}${p.eduProg && nextEdu ? ` <span class="dim small">${p.eduProg} / ${nextEdu.shifts} classes toward the next</span>` : ""}</p>${p.heat ? `<p class="warn">${I("police-badge")} Heat ${Math.round(p.heat)}: the police are paying attention.</p>` : ""}`)}
    ${section("Home", `<p>${I("family-house")} ${esc(home)}</p>${havens ? `<ul class="plain">${havens}</ul>` : ""}<p>${p.car ? `${I("car-key")} A car${Object.entries(p.car.upg || {}).filter(([, v]) => v).map(([k, v]) => ` · ${esc(D.CAR_UPGRADES[k]?.n || k)} ${v}`).join("")}. Trips cost $${travelCost(ctx)}.` : `<span class="dim">No car. Trips between cities cost $${travelCost(ctx)}.</span>`}</p>`)}
    ${section("Family", kin.length ? `<ul class="people">${kin.map((n) => `<li class="npc person">${npcPortrait(n)}<div class="pinfo"><b>${esc(n.name)}</b><div class="small dim">${n.id === p.spouse ? "Spouse" : "Child"}, ${n.age}${n.status === "dead" ? " · dead" : ""}</div></div></li>`).join("")}</ul>` : `<p class="dim">No one carries your name yet.</p>`)}
    ${section("Record", `<div class="stline">${Object.entries(p.stats).filter(([, v]) => v).map(([k, v]) => `<span><b>${v}</b>${esc(k)}</span>`).join("")}</div>`)}`;
}

const BODY = { sheet, paths, powers, gear, life };

export function selfView(ctx) {
  const p = ctx.S.player, kt = kit(ctx);
  const tabs = segs(TABS.map(([k, l, ic]) => [k, l, ic]), "selfTab", U.self.tab, { label: "Sections" });
  const who = `${I(linIcon(p.lin))} ${esc(kt.info.n)} ${esc(kt.info.kindN.replace(/^The /, "").toLowerCase())}, ${p.age}${p.gen > 1 ? ` · generation ${p.gen}` : ""}`;
  return `<div class="selfview">${pageHead(esc(p.name), { eyebrow: who, tools: tabs })}${(BODY[U.self.tab] || sheet)(ctx)}</div>`;
}

export const selfHandlers = {
  selfTab: (t) => { U.self.tab = t; R(); },
  selfTF: () => { U.self.tf = !U.self.tf; R(); },
  spend: (k) => { if (spendPoint(U.ctx, k)) R(); },
  buyNode: (pid) => { const r = buyNode(U.ctx, pid); if (r.ok) R(); },
};
void standing;
