// The storylet card: a scene cast from real people in the world, with choices.

import { esc, I, btn } from "../dom.js";
import { here } from "../../play/character.js";
import { npcPortrait } from "../art.js";

export function storyOverlay(ctx) {
  const st = ctx.S.story, h = here(ctx);
  const cast = Object.values(st.scope || {}).map((id) => (typeof id === "string" ? ctx.S.world.npcs[id] : null)).filter(Boolean).slice(0, 3);
  const choices = st.done
    ? `<p class="eres ${st.roll ? (st.roll.ok ? "good" : "bad") : ""}">${st.roll ? `<span class="roll">${st.roll.ok ? "Success" : "Failure"} · ${st.roll.total} vs ${st.roll.dc}</span> ` : ""}${st.result}</p>
       <div class="echoices">${btn("sDone", "", ctx.S.combat ? "Fight" : st.next ? "Go on" : "Continue", { cls: "pri", icon: ctx.S.combat ? "crossed-swords" : "plain-arrow", k: "sdone" })}</div>`
    : `<div class="echoices" role="group" aria-label="Choices">${st.choices.map((c, n) => `<button type="button" class="echoice" data-h="sChoose" data-arg="${c.i}" data-k="ch-${c.i}" ${c.ok ? "" : "disabled"}>
        <span><kbd>${n + 1}</kbd> ${c.t}</span>${c.odds != null ? `<small class="${c.odds < 40 ? "danger" : ""}">${c.odds}%</small>` : ""}${c.fight ? `<small class="danger">${I("crossed-swords")}</small>` : ""}</button>`).join("")}</div>`;
  return `<div class="ecard frame story" role="dialog" aria-modal="true" aria-labelledby="st-t">
  <div class="eplace">${esc(ctx.S.player.beyond ? ctx.data.REALMS[ctx.S.player.beyond.realm].n : `${h.place.n} · ${h.d.n}`)}</div>
  <h2 id="st-t">${esc(st.title)}</h2>
  ${cast.length ? `<div class="ecast">${cast.map((n) => `<figure>${npcPortrait(n)}<figcaption>${esc(n.name)}</figcaption></figure>`).join("")}</div>` : ""}
  <div class="etext">${st.text}</div>${choices}</div>`;
}
