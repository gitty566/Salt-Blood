// Title screen: continue, new life, load, import, settings, credits.

import { U } from "../state.js";
import { esc, I, btn } from "../dom.js";
import { SAVE_PREFIX, storage } from "../../core/save.js";

export const SLOTS = ["auto", "1", "2", "3"];

export function slotInfo(slot) {
  try {
    const raw = storage().getItem(SAVE_PREFIX + slot);
    if (!raw) return null;
    const meta = storage().getItem(SAVE_PREFIX + slot + "_meta");
    return meta ? JSON.parse(meta) : { name: "A saved life", when: "" };
  } catch { return null; }
}

function ring() {
  // a salt circle poured grain by grain
  let s = "";
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2, r = 46 + Math.sin(i * 7.1) * 1.4;
    s += `<circle cx="${(50 + Math.cos(a) * r).toFixed(2)}" cy="${(50 + Math.sin(a) * r).toFixed(2)}" r="${(0.5 + (i % 3) * 0.18).toFixed(2)}" style="animation-delay:${(i * 0.012).toFixed(3)}s"/>`;
  }
  return `<svg class="saltring" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
}

export function titleScreen() {
  const auto = slotInfo("auto");
  const any = SLOTS.some((s) => slotInfo(s));
  return `<section id="title" class="screen on" aria-label="Title">
  <div class="ring-wrap">${ring()}
    <div class="ttl"><div class="kick">a supernatural life in a living world</div>
      <h1>Salt <span class="amp">&amp;<i class="drip"></i></span> Blood</h1>
      <div class="srcs">Four cities. Two dozen powers. Everyone has somewhere to be.</div></div>
  </div>
  <div class="tmenu">
    ${auto ? btn("continue", "auto", `Continue <small>${esc(auto.name)}${auto.when ? " · " + esc(auto.when) : ""}</small>`, { cls: "pri big" }) : ""}
    ${btn("newlife", "", "Begin a new life", { cls: auto ? "big" : "pri big", icon: "sands-of-time" })}
    ${any ? btn("modal", "load", "Load a saved life", { cls: "big", icon: "book-pile" }) : ""}
    ${btn("modal", "import", "Import a save code", { cls: "big ghost", icon: "scroll-unfurled" })}
    <div class="row center">${btn("modal", "settings", "Settings", { cls: "ghost sm", icon: "gears" })}${btn("modal", "about", "About", { cls: "ghost sm", icon: "help" })}</div>
  </div>
</section>`;
}

export function aboutModal() {
  return `<div class="mbody prose">
  <p><b>Salt &amp; Blood</b> is a supernatural life simulation. The world runs on its own: factions plan and fight over districts, people keep schedules and grudges, rumors spread, and the Hush strains when anyone is careless. You're one more person in it.</p>
  <p>Keyboard: <kbd>1</kbd>–<kbd>6</kbd> switch views, number keys pick choices in a scene, <kbd>Esc</kbd> closes a panel. In a fight, <kbd>A</kbd> attacks, <kbd>B</kbd> braces, <kbd>F</kbd> flees.</p>
  <p class="small dim">Icons by Lorc, Delapouite and other contributors at <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a>, used under CC BY 3.0. Fonts from Google Fonts (SIL Open Font License).</p>
</div>`;
}
