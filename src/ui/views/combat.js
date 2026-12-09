// The fight: foes with intents and wounds, your meters, the blow-by-blow, your options.

import { esc, I, btn } from "../dom.js";
import { kit, maxHP, maxPower, powersOf } from "../../play/character.js";
import { canUse, weakText } from "../../play/combat.js";
import { meterArt, npcPortrait, playerPortrait } from "../art.js";

const INTENT = { atk: ["crossed-swords", "Attack"], big: ["burning-embers", "Heavy blow"], ctrl: ["crossed-chains", "Control"], none: ["dread-skull", "Stunned"] };

function wound(hp, max) {
  const n = 18, on = Math.ceil(Math.max(0, hp / max) * n);
  let s = "";
  for (let i = 0; i < n; i++) s += `<path d="M${4 + i * 11} 18 L${10 + i * 11} 2 L${14 + i * 11} 2 L${8 + i * 11} 18 Z" style="fill:${i < on ? "var(--hpc)" : "var(--bg3)"}"/>`;
  return `<svg class="wound" viewBox="0 0 204 20" preserveAspectRatio="none" role="img" aria-label="${hp} of ${max} health">${s}</svg>`;
}

function foeCard(ctx, f, i, tgt) {
  const n = f.npc ? ctx.S.world.npcs[f.npc] : null;
  const it = f.intent && f.hp > 0 ? f.intent : null;
  const ii = it ? INTENT[it.kind] || INTENT.atk : null;
  const el = f.elite ? ctx.data.ELITES.find((x) => x.id === f.elite) : null;
  const fx = Object.entries(f.fx || {}).filter(([, v]) => v).map(([k]) => `<span class="fxc">${esc(k)}</span>`).join("");
  return `<button type="button" class="foe ${i === tgt ? "tgt" : ""} ${f.hp <= 0 || f.gone ? "down" : ""}" data-h="cTgt" data-arg="${i}" data-k="foe-${i}" ${f.hp <= 0 || f.gone ? "disabled" : ""} aria-pressed="${i === tgt}" aria-label="Target ${esc(f.n)}">
    <div class="foei">${n ? npcPortrait(n, { tf: true }) : I(f.icon || "uncertainty")}</div>
    <div class="foed"><div class="foen">${esc(f.n)} <small class="dim">lv ${f.lvl}${el ? ` · <span class="warn">${esc(el.n)}</span>` : ""}${f.boss ? ` · <span class="danger">boss</span>` : ""}</small></div>
      ${wound(Math.max(0, f.hp), f.hpMax)}
      <div class="fxr">${it ? `<span class="intent i-${it.kind}">${I(ii[0])} ${esc(it.n)}${it.est ? ` ~${it.est}` : ""}</span>` : f.gone ? `<span class="dim">gone</span>` : f.hp <= 0 ? `<span class="dim">down</span>` : ""}${fx}</div>
      ${f.revealed ? `<div class="small dim">${esc(weakText(ctx, f))}</div>` : ""}</div></button>`;
}

export function combatOverlay(ctx) {
  const c = ctx.S.combat, p = ctx.S.player, kt = kit(ctx);
  const hpMax = maxHP(ctx);
  const log = c.log.slice(-12).map((l) => `<p class="${esc(l.c || "")}">${l.t}</p>`).join("");
  let acts;
  if (c.over) {
    const word = { win: "Victory", driven: "Driven off", fled: "Escaped", ko: "Beaten", dead: "Dead", secondlife: "Back from the dead" }[c.result] || c.result;
    acts = `<div class="cover"><div class="cres res-${esc(c.result)}">${esc(word)}</div><p>${esc(c.summary)}</p>${btn("cDone", "", "Continue", { cls: "pri big", icon: "plain-arrow", k: "cdone" })}</div>`;
  } else {
    const pows = powersOf(ctx);
    const items = Object.entries(p.inv).filter(([id, n]) => n > 0 && ctx.data.ITEMS[id]?.use);
    acts = `<div class="cbase">${btn("cAtk", "", `<kbd>A</kbd> Strike`, { cls: "pri", icon: "punch", k: "catk" })}${btn("cWait", "", `<kbd>B</kbd> Brace`, { icon: "shield", k: "cwait" })}${btn("cFlee", "", `<kbd>F</kbd> Run`, { icon: "run", k: "cflee", disabled: c.spec.noFlee })}</div>
    <div class="csub" role="group" aria-label="Powers">${pows.map((a, i) => `<button type="button" class="btn cpow" data-h="cPow" data-arg="${esc(a.id)}" data-k="pow-${esc(a.id)}" ${canUse(ctx, a) ? "" : "disabled"} title="${esc(a.d || "")}">${I(a.icon || "sparkles")}<span>${i < 9 ? `<kbd>${i + 1}</kbd> ` : ""}${esc(a.n)}${a.cost ? ` <small>${a.cost} ${esc(kt.names.power)}</small>` : ""}</span></button>`).join("")}</div>
    ${items.length ? `<div class="csub" role="group" aria-label="Items">${items.map(([id, n]) => btn("cItem", id, `${esc(ctx.data.ITEMS[id].n)} <small>×${n}</small>`, { cls: "sm", icon: ctx.data.ITEMS[id].icon })).join("")}</div>` : ""}`;
  }
  const allies = c.allies.filter((a) => a.hp > 0).map((a) => `<span class="pc">${I("person")} ${esc(a.n)} ${a.hp}/${a.hpMax}</span>`).join("");
  return `<div class="cwrap" role="dialog" aria-modal="true" aria-label="Fight">
  ${c.spec.why ? `<div class="eplace">${esc(c.spec.why)}</div>` : ""}
  <div class="foes">${c.foes.map((f, i) => foeCard(ctx, f, i, c.tgt)).join("")}</div>
  <div class="clog" aria-live="polite">${log}</div>
  <div class="cme"><div class="cport">${playerPortrait(p, { crop: true, scene: false, tf: true })}</div>
    <div class="cmeval"><b>${esc(p.name)}</b><span class="hpbar"><i style="width:${Math.max(0, (p.hp / hpMax) * 100).toFixed(1)}%"></i></span><span class="small">${p.hp}/${hpMax}</span>${allies ? `<div class="cparty">${allies}</div>` : ""}</div>
    <div class="cmeters">${["pressure", "power"].map((w) => `<div class="meter">${meterArt(kt.kind, w, p.m[w], w === "power" ? maxPower(ctx) : 100)}<span class="ml">${esc(kt.names[w])} ${Math.round(p.m[w])}</span></div>`).join("")}</div></div>
  <div class="cacts">${acts}</div></div>`;
}
