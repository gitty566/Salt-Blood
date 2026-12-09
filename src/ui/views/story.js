// The storylet card: a scene cast from real people in the world, with choices.

import { esc, I, btn } from "../dom.js";
import { here } from "../../play/character.js";
import { npcPortrait } from "../art.js";

/** a Turning: Shapings as cards, each with its gift and its price side by side */
function shapingCards(st) {
  const cards = st.choices.filter((c) => !c.refuse).map((c, n) => `<button type="button" class="shaping${c.conf ? " conf" : ""}" data-h="sChoose" data-arg="${c.i}" data-k="sh-${c.i}">
      <span class="shtop">${I(c.icon || "sparkles")}<span class="sha"><small>${esc(c.aspect)}${c.step ? ` · step ${c.step} of 4` : ""}</small><b><kbd>${n + 1}</kbd> ${esc(c.conf ? c.t : c.t.split(": ").slice(1).join(": "))}</b></span></span>
      ${c.d ? `<i class="shd">${esc(c.d)}</i>` : ""}
      <span class="shcols"><span class="shgift"><em>The gift</em><ul>${c.gift.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></span>
      <span class="shprice"><em>The price</em><b>${esc(c.price.n)}</b><small>${esc(c.price.d)}</small><ul>${c.price.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></span></span>
      ${c.pull != null ? `<span class="shpull" title="How much of what you've lived lately pulls this way"><span><i style="width:${c.pull}%"></i></span><small>${c.pull >= 50 ? "What you've been living" : c.pull >= 20 ? "Part of how you've lived" : "Not how you've lived lately"}</small></span>` : `<span class="shpull conf"><small>Two parts of you, grown together</small></span>`}
    </button>`).join("");
  const refuse = st.choices.find((c) => c.refuse);
  return `<div class="shapings" role="group" aria-label="Shapings">${cards}</div>
    <div class="echoices">${refuse ? `<button type="button" class="echoice" data-h="sChoose" data-arg="${refuse.i}" data-k="sh-no"><span><kbd>${st.choices.length}</kbd> ${esc(refuse.t)}</span><small class="dim">It comes back sooner, with more to show you</small></button>` : ""}</div>`;
}

export function storyOverlay(ctx) {
  const st = ctx.S.story, h = here(ctx);
  if (st.turning && !st.done) {
    const who = st.scope?.who ? ctx.S.world.npcs[st.scope.who] : null;
    return `<div class="ecard frame story turningcard" role="dialog" aria-modal="true" aria-labelledby="st-t">
  <div class="eplace">${esc(`${h.place.n} · ${h.d.n}`)}</div>
  <h2 id="st-t">${esc(st.title)}</h2>
  ${who ? `<div class="ecast"><figure>${npcPortrait(who)}<figcaption>${esc(who.name)}</figcaption></figure></div>` : ""}
  <div class="etext">${st.text}</div>${shapingCards(st)}</div>`;
  }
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
