// Art direction tables: icons per kind, colors per faction, meter shapes per kind,
// and portrait helpers for the player and for everyone in the world.

import { portraitSVG, randomLook, lookFix } from "./gen/portrait.gen.js";
import { meterSVG } from "./gen/meters.gen.js";
import { lineageOf } from "./look.js";
import { esc, I } from "./dom.js";

export const KIND_ICON = {
  mortal: "crossbow", practitioner: "spell-book", vampire: "fangs", werewolf: "wolf-howl", fae: "fairy-wings", infernal: "daemon-skull",
  celestial: "angel-wings", dead: "floating-ghost", ravenous: "bone-gnawer", skinchanger: "double-face-mask", spiritkin: "fox-tail",
  believed: "sun-priest", mythborn: "dragon-head", crossing: "dna2",
};
export const LINEAGE_ICON = {
  hunter: "lever-rifle", scholar: "open-book", investigator: "magnifying-glass", marked: "third-eye", sensitive: "screaming",
  hearthcraft: "cauldron", wardwright: "wizard-staff", rootsworn: "tree-roots", siphon: "extraction-orb", paradigm: "triorb",
  sired: "fangs", velvet: "lips", maskborne: "bat-mask", gravebound: "coffin", nightwalker: "resting-vampire",
  moonborn: "wolf-howl", bitten: "bestial-fangs", ragekin: "werewolf", cursebound: "moon-claws", lesser: "tiger-head",
  hoarfrost: "snowflake-2", ember: "sunflower", wildling: "troll", changeling: "fairy", tidefolk: "siren", forgefolk: "anvil-impact",
  demon: "daemon-skull", cambion: "imp-laugh", broker: "contract", coinbound: "two-coins", fallen: "feathered-wing",
  host: "winged-sword", nephilim: "angel-outfit", psychopomp: "reaper-scythe",
  haunt: "spooky-house", wraith: "spectre", echo: "sands-of-time",
  wendigo: "stag-head", rugaru: "shark-jaws", ghoul: "raise-zombie", abyssal: "worm-mouth",
  skinshedder: "body-swapping", woken: "beast-eye", venomkin: "reptile-tail",
  fox: "fox-head", tulpa: "puppet", djinn: "magic-lamp",
  fading: "sun-priest", revel: "grapes", numen: "totem-head",
  phoenix: "fire-silhouette", wyrm: "dragon-spiral", hellhound: "hound",
  bloodmoon: "moon-bats", hexblood: "bleeding-eye", wolfwitch: "evil-moon", triune: "triorb", chimera: "dna2",
};
export const linIcon = (lin) => LINEAGE_ICON[lineageOf(lin)] || KIND_ICON[lin?.split(".")[0]] || "person";

// factions: hue families per bloc so the map reads at a glance
export const FAC_COL = {
  lantern: "#e0b45a", roadhouse: "#c8763a", families: "#b9a27a", meridian: "#8ec5d6",
  assembly: "#8f8cf0", covens: "#b06ad0", hallowmere: "#d3a3ff",
  concordat: "#c3142d", freeblood: "#ff5a6e", throne: "#8a0f1e", eldest: "#5e2a3a",
  moonbound: "#e8a92c", hoarfrost: "#9fdcff", ember: "#7fcf6a",
  choir: "#fff0b0", deep: "#ff6a1a", coinbound: "#c9b13a", hpc: "#6b7f6b",
  marchetti: "#6f8fb0", kuroda: "#d24a6a", volkov: "#7a8a9a", lotus: "#e9c46a", saldana: "#d9734a", ironwraiths: "#9a9a9a",
};
export const facCol = (f) => FAC_COL[f] || "#777";

// [meter style, options] per kind for pressure / moral / power
const MS = {
  mortal: { pressure: ["eye"], moral: ["candle"], power: ["revolver"] },
  practitioner: { pressure: ["rings"], moral: ["season"], power: ["staff"] },
  vampire: { pressure: ["maw"], moral: ["candle"], power: ["vessel", { shape: "heart" }] },
  werewolf: { pressure: ["claws"], moral: ["moon"], power: ["vial"] },
  fae: { pressure: ["mirror"], moral: ["seal"], power: ["wisp"] },
  infernal: { pressure: ["altar"], moral: ["masks"], power: ["candles"] },
  celestial: { pressure: ["eye"], moral: ["feathers"], power: ["halo"] },
  dead: { pressure: ["wisp"], moral: ["seal"], power: ["vessel", { shape: "coffin" }] },
  ravenous: { pressure: ["maw"], moral: ["shield"], power: ["vessel", { shape: "coffin" }] },
  skinchanger: { pressure: ["masks"], moral: ["mirror"], power: ["trueface"] },
  spiritkin: { pressure: ["wisp"], moral: ["season"], power: ["tails", { tails: 3 }] },
  believed: { pressure: ["candles"], moral: ["altar"], power: ["rings"] },
  mythborn: { pressure: ["hoard"], moral: ["anvil"], power: ["lamp"] },
  crossing: { pressure: ["waves"], moral: ["season"], power: ["vessel", { shape: "star" }] },
};
// renderers mint fresh SVG ids per call; memoize so unchanged meters keep the same markup
export function meterArt(kind, which, v, max) {
  const [t, o] = (MS[kind] || MS.mortal)[which];
  return cached(`m|${kind}|${which}|${Math.round(v)}|${max}`, () => {
    try { return meterSVG(t, v, max, { ...(o || {}) }); } catch { return meterSVG("vessel", v, max, {}); }
  });
}

// ---------- portraits ----------
const npcLooks = new Map();
/** a stable look for an NPC (not saved: derived from their id and lineage) */
export function npcLook(n) {
  let ap = npcLooks.get(n.id);
  if (!ap) { ap = randomLook(lineageOf(n.lineage), `npc:${n.id}:${n.name}`, n.sex === "f"); npcLooks.set(n.id, ap); }
  return ap;
}
const cache = new Map();
function cached(key, make) {
  if (cache.has(key)) return cache.get(key);
  const v = make();
  if (cache.size > 400) cache.delete(cache.keys().next().value);
  cache.set(key, v);
  return v;
}
/** crop: head-and-shoulders thumbnail. tf: true form. */
export function npcPortrait(n, { crop = true, tf = false, cls = "" } = {}) {
  const key = `${n.id}|${crop}|${tf}|${Math.floor(n.age / 10)}|${n.status}`;
  return cached(key, () => portraitSVG(npcLook(n), { race: lineageOf(n.lineage), age: n.age, crop, tf, cls: `${cls}${n.status === "dead" ? " deadp" : ""}` }));
}
export function playerPortrait(p, { crop = false, tf = false, scene = true, cls = "" } = {}) {
  const look = p.look || randomLook(lineageOf(p.lin), `you:${p.name}`, p.sex === "f");
  return lookPortrait(look, p.lin, { age: p.age, crop, tf, scene, cls });
}
export function lookPortrait(look, lin, o = {}) {
  return cached(`p|${lin}|${JSON.stringify(look)}|${JSON.stringify(o)}`, () => portraitSVG(lookFix({ ...look }, lineageOf(lin)), { race: lineageOf(lin), ...o }));
}
export { randomLook };

/** small chip: faction icon + name in its color */
export function facChip(ctx, f, { short = true } = {}) {
  if (!f) return `<span class="chip dim">unaligned</span>`;
  const F = ctx.data.FACTIONS[f];
  return `<span class="chip fchip" style="--fc:${facCol(f)}">${I(F?.icon || "flag-objective")}${esc(short ? F?.short || F?.n : F?.n)}</span>`;
}

/** a thin bar 0..100 */
export const bar = (v, col = "var(--acc)", label = "") =>
  `<span class="bar" role="img" aria-label="${esc(label || Math.round(v) + "%")}"><i style="width:${Math.max(0, Math.min(100, v)).toFixed(1)}%;background:${col}"></i></span>`;
