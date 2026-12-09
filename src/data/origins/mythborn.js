// Mythborn: Legend is the story told about you; Hoard is the treasure that holds you to it.
import { p } from "../kits.js";

export const MYTHBORN = {
  kind: "mythborn",
  paths: [
    {
      id: "y_legend", n: "Legend", icon: "dragon-spiral", d: "Stories, songs and the weight of being a myth.",
      nodes: [
        { n: "Larger Than Life", d: "People tell stories about you already.", mods: { cha: 1 }, hp: 8 },
        { n: "Mightier Strike", d: "Myth Strike hits like a legend.", upgrade: { power: "mythstrike", pow: 0.3 } },
        { n: "Guardian's Claim", d: "Claim ground as a myth's to guard.", ability: "y_claim" },
        { n: "Roar", d: "Roar shakes the ground.", upgrade: { power: "roar", pow: 0.3, fx: { stun: 2 } } },
        { n: "Living Myth", d: "The story protects its hero.", bonus: { dmg: 15, def: 2 }, hp: 15 },
      ],
    },
    {
      id: "y_hoard", n: "Hoard", icon: "locked-chest", d: "Gold, treasures and the burden of keeping them.",
      nodes: [
        { n: "Gold Sense", d: "You smell money.", bonus: { cash: 15 }, skills: { streetwise: 1 } },
        { n: "Scale Armor", d: "Scales hold harder.", upgrade: { power: "scales", pow: 0.2 } },
        { n: "Hoard", d: "Lock money away. The hoard feeds you.", ability: "y_hoard" },
        { n: "Content", d: "A full hoard is a quiet mind.", meter: { pressureDaily: -25, relief: 25 } },
        { n: "Unleashed", d: "Unleash costs less and hits harder.", upgrade: { power: "unleash", pow: 0.5, cost: -10 } },
      ],
    },
  ],
  lineages: {
    phoenix: {
      id: "y_phoenix", n: "The Pyre", icon: "fire-silhouette", d: "Born from ash, again and again.",
      nodes: [
        { n: "Warm Blood", d: "You run hot.", resist: { fire: 0.4 }, mods: { end: 1 } },
        { n: "Bigger Pyre", d: "Pyre burns hotter.", upgrade: { power: "pyre", pow: 0.3 } },
        { n: "Burn Clean", d: "Burn yourself down and start again, whole.", ability: "y_ashes" },
        { n: "Renewal", d: "Renewal heals more.", upgrade: { power: "renewal", pow: 0.2 } },
        { n: "Rise from Ashes", d: "Once, death doesn't keep you.", flags: ["secondlife"], hp: 10 },
      ],
    },
    wyrm: {
      id: "y_wyrm", n: "Coiled Gold", icon: "dragon-head", d: "A dragon in a human shape, sitting on its gold.",
      nodes: [
        { n: "Cold Eyes", d: "Reptile patience.", mods: { wil: 1 }, def: 1 },
        { n: "Hotter Breath", d: "Breath burns longer.", upgrade: { power: "breath", pow: 0.3, fx: { burn: 3 } } },
        { n: "Claim a Hoard-Ground", d: "Make your home your lair.", ability: "y_lair" },
        { n: "Dragon's Hide", d: "Hard as old scales.", resist: { phys: 0.15, fire: 0.3 }, hp: 12 },
        { n: "Dragon", d: "The shape you hide is the shape you fight in.", bonus: { dmg: 18, crit: 6 } },
      ],
    },
    hellhound: {
      id: "y_hellhound", n: "The Pack Below", icon: "hound", d: "Hounds who collect what's owed.",
      nodes: [
        { n: "Nose for Sin", d: "You smell a broken promise.", skills: { investigation: 1 }, mods: { spd: 1 } },
        { n: "Harder Collection", d: "Collect hits harder.", upgrade: { power: "collect", pow: 0.3 } },
        { n: "Collect the Damned", d: "Hunt down someone who broke their word.", ability: "y_collect" },
        { n: "Brimstone Coat", d: "Hellfire doesn't bother you.", resist: { fire: 0.3, ruin: 0.3 }, hp: 10 },
        { n: "Hound of Hell", d: "Nothing outruns you.", bonus: { dmg: 12, vs: { human: 15, infernal: 15 } } },
      ],
    },
  },
  abilities: {
    y_legend: {
      n: "Let the Legend Spread", icon: "dragon-spiral", start: true, target: "self",
      d: "Let someone see you, just a glimpse. The story spreads, and stories feed you.",
      cost: {}, cd: 3, loud: 3,
      ok: { text: "A blurry photo, a story in a bar, a kid who swears they saw it. The legend grows.", fx: [{ fx: "rumor", text: "Somebody swears they saw something enormous over the rooftops last night.", rel: 0.4 }, { fx: "meter", k: "power", v: 20 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    y_claim: {
      n: "Guardian's Claim", icon: "dragon-head", target: "self", req: [{ q: "mark", t: "territory", none: true }], why: "Already yours.",
      d: "Claim this district as yours to guard. A month of your shadow over it.",
      cost: { power: 25 }, cd: 10, slots: 2, loud: 2,
      ok: { text: "You circle {d} once, high and slow. Everyone below feels it.", fx: [{ fx: "mark", t: "territory", days: 30 }, { fx: "district", k: "danger", v: -4 }] },
    },
    y_hoard: {
      n: "Hoard", icon: "locked-chest", target: "self", req: [{ q: "use", in: ["home", "lair"] }], why: "Only where you keep your hoard.",
      d: "Put money in the hoard. It's gone, but the hoard grows, and so do you.",
      cost: { money: 100 }, cd: 3,
      ok: { text: "You count it twice and put it away. It's the best feeling in the world.", fx: [{ fx: "meter", k: "power", v: 35 }, { fx: "meter", k: "pressure", v: -25 }] },
    },
    y_ashes: {
      n: "Burn Clean", icon: "fire-silhouette", lineage: "phoenix", target: "self",
      d: "Burn yourself down to ash and rise again, healed and calm.",
      cost: { power: 40 }, cd: 20, slots: 3, loud: 2,
      ok: { text: "It hurts more than anything ever has, and then you're new.", fx: [{ fx: "hp", v: 999 }, { fx: "meter", k: "pressure", v: -35 }] },
    },
    y_lair: {
      n: "Claim a Hoard-Ground", icon: "dragon-head", lineage: "wyrm", target: "self", req: [{ q: "use", in: ["home", "lair"] }], why: "Only at home.",
      d: "Make your home a lair. For two months, resting there steadies you.",
      cost: { power: 25 }, cd: 30, slots: 2,
      ok: { text: "You coil around the place in your mind. It's yours, completely.", fx: [{ fx: "mark", t: "anchor", at: "home", days: 60 }, { fx: "meter", k: "pressure", v: -15 }] },
    },
    y_collect: {
      n: "Collect the Damned", icon: "hound", lineage: "hellhound", target: "find", who: { where: "city", oathbreaker: true, notFac: ["$myFac"] },
      d: "Someone in this city broke faith with their own. Collect them.",
      cost: { power: 20 }, cd: 7, night: true,
      ok: { text: "You find {t} by the smell of a broken oath.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 25, days: 1 }], fight: "{t} knows what you are and why you've come.", onWin: [{ fx: "money", v: 80 }, { fx: "meter", k: "power", v: 25 }] },
    },
  },
};
