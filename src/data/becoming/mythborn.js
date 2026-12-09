// Mythborn: Legend and Hoard (the old paths), plus the Sleeping Giant and the Hero's Bane.
import { p } from "../kits.js";

export const MYTHBORN_B = {
  kind: "mythborn",
  paths: {
    y_legend: { cur: ["spectacle", "blood"], stat: "cha", pay: ["y_seen", "y_heroes", "y_pride"] },
    y_hoard: { cur: ["appetite", "ward"], stat: "end", pay: ["y_greed", "y_lair", "y_cold"] },
  },
  aspects: {
    y_giant: {
      n: "The Sleeping Giant", icon: "giant", cur: ["ward", "wild"], stat: "str", pay: ["y_lair", "y_slumber", "y_cold"],
      d: "Something huge in you sleeps most of the time. When it wakes, the ground moves.",
      steps: [
        { n: "Heavy Tread", d: "Floors creak. Doors stick. You're bigger than you look.", mods: { str: 1 }, hp: 6 },
        { n: "Long Sleep", d: "Sleep deep and wake restored, like the old ones did.", ability: "y_longsleep" },
        { n: "Mountain's Patience", d: "Blows land and you barely notice.", def: 2, resist: { phys: 15 } },
        { n: "Wake the Giant", d: "For a few moments you're as big as the stories said.", grant: p("y_awaken", "Wake the Giant", "giant", 32, { type: "buff", fx: { atk: 1.5, def: 3, turns: 3 }, loud: 5, d: "The ceiling's suddenly very close." }) },
      ],
    },
    y_bane: {
      n: "The Hero's Bane", icon: "broken-skull", cur: ["blood", "ruin"], stat: "spd", pay: ["y_heroes", "y_pride", "y_seen"],
      d: "Every legend needs a hero who comes to kill the monster. You've learned how that story ends.",
      steps: [
        { n: "Know Their Kind", d: "Hunters, would-be heroes: you see them coming.", skills: { investigation: 1 }, bonus: { vs: { mortal: 0.1 } } },
        { n: "Lure the Hero", d: "Let it be known there's a monster to slay, and see who comes.", ability: "y_lure" },
        { n: "Unslayable", d: "Every wound that should have killed you was just a wound.", hp: 12, bonus: { heal: 10 } },
        { n: "The Story Ends Here", d: "When the hero falls, the legend is yours.", bonus: { crit: 10, dmg: 0.1 }, mods: { spd: 1 } },
      ],
    },
  },
  lineages: {
    phoenix: { cur: ["spectacle", "ward"], stat: "wil", pay: ["y_seen", "y_cold", "y_slumber"] },
    wyrm: { cur: ["appetite", "lore"], stat: "end", pay: ["y_greed", "y_lair", "y_pride"] },
    hellhound: { cur: ["blood", "wild"], stat: "spd", pay: ["y_heroes", "y_pride", "y_cold"] },
  },
  prices: {
    y_seen: { n: "Too Big to Hide", d: "Your shadow is the wrong shape. People notice.", flags: ["seenTrue"] },
    y_heroes: { n: "Heroes Come", d: "Your legend attracts people who want to end it.", flags: ["hunted"] },
    y_pride: { n: "Pride", d: "Insults burn. Your fury comes sooner.", meter: { erupt: 8 } },
    y_greed: { n: "The Hoard Calls", d: "You want more, always more. The want gnaws.", meter: { pressureDaily: 12 } },
    y_lair: { n: "Lair-Bound", d: "Your strength only renews in your lair.", flags: ["homebound"] },
    y_cold: { n: "Ancient Distance", d: "You think in centuries. People feel small around you.", mods: { cha: -1 } },
    y_slumber: { n: "Heavy Sleep", d: "You sleep long, and miss things. People stop waiting.", tie: true },
  },
  confluences: [
    { id: "y_dragon", a: ["y_legend", "y_hoard"], n: "The Dragon on the Gold", icon: "dragon-head", d: "Your legend and your hoard feed each other.", ability: "y_dragonhoard" },
    { id: "y_titan", a: ["y_giant", "y_bane"], n: "Titan", icon: "golem-head", d: "No hero is big enough.", grant: p("y_titanstep", "Titan's Step", "golem-head", 30, { stat: "str", pow: 2.8, fx: { aoe: true, stun: 0.5 }, loud: 6, d: "You put your foot down, and everyone falls." }), hp: 8 },
    { id: "y_fable", a: ["y_legend", "y_bane"], n: "The Fable", icon: "scroll-unfurled", d: "Every hero you beat adds a chapter. Your legend grows teeth.", bonus: { crit: 6 }, meter: { powerDaily: 3 }, skills: { command: 1 } },
  ],
  abilities: {
    y_longsleep: {
      n: "The Long Sleep", icon: "bed", target: "self", req: [{ q: "athome" }], why: "Only in your lair.", cur: { ward: 1, wild: 1 },
      d: "Sleep the way the old ones did: long, deep, and waking whole.",
      cost: {}, cd: 7, slots: 4,
      ok: { text: "You sleep through a day and a night. You wake up huge and calm and healed.", fx: [{ fx: "hp", v: 60 }, { fx: "meter", k: "pressure", v: -30 }, { fx: "meter", k: "power", v: 25 }] },
    },
    y_lure: {
      n: "Lure the Hero", icon: "broken-skull", target: "find", who: { where: "city", hostileToYou: true, pick: "strongest" }, loud: 2, cur: { blood: 2, spectacle: 1 },
      d: "Spread word of a monster. Wait for whoever comes to slay it.",
      cost: { power: 15 }, cd: 7, check: { stat: "cha", skill: "command", dc: 11 },
      ok: { text: "{t} comes, as heroes do.", fx: [], fight: "{t} came to slay the monster." },
      fail: { text: "No hero comes. Perhaps they've learned.", fx: [] },
    },
    y_dragonhoard: {
      n: "The Dragon on the Gold", icon: "dragon-head", target: "self", req: [{ q: "athome" }], why: "Only in your lair, on your hoard.",
      d: "Lie on your hoard and let the legend of you spread a little further.",
      cost: { power: 20 }, cd: 7,
      ok: { text: "You count it all, and it counts you back. Somewhere, a story about you gets bigger.", fx: [{ fx: "money", v: 120 }, { fx: "meter", k: "pressure", v: -25 }, { fx: "rumor", about: "you", text: "There's an old story going round again: a dragon sleeping on gold, somewhere under the city." }] },
    },
  },
};
