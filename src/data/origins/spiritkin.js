// Spirit-kin: Essence is the spirit you're made of; Trickery is how you survive among people.
import { p } from "../kits.js";

export const SPIRITKIN = {
  kind: "spiritkin",
  paths: [
    {
      id: "k_essence", n: "Essence", icon: "lotus-flower", d: "Nature, offerings and the strength of being remembered.",
      nodes: [
        { n: "Bright Spirit", d: "You glow, a little, if you're looking.", mods: { wil: 1 }, skills: { occult: 1 } },
        { n: "Deeper Draw", d: "Draw Essence takes more.", upgrade: { power: "drawessence", pow: 0.3 } },
        { n: "Make a Shrine", d: "Somewhere people will leave you offerings.", ability: "k_shrine" },
        { n: "Remembered", d: "The Fading slows when people think of you.", meter: { pressureDaily: -25, relief: 25 } },
        { n: "Old Spirit", d: "You've been around a long time, and it shows.", meter: { powerMax: 30, powerDaily: 3 }, hp: 10 },
      ],
    },
    {
      id: "k_trickery", n: "Trickery", icon: "fox-tail", d: "Pranks, cons and getting away with it.",
      nodes: [
        { n: "Light Fingers", d: "It was in your pocket all along.", mods: { spd: 1 }, skills: { stealth: 1 } },
        { n: "Better Tricks", d: "Trickery fools them longer.", upgrade: { power: "trickery", pow: 0.3 } },
        { n: "Trickster's Con", d: "Talk someone out of their money and leave them laughing.", ability: "k_con" },
        { n: "Vanishing Act", d: "Vanish costs less.", upgrade: { power: "vanish", cost: -6 }, bonus: { dodge: 8 } },
        { n: "Ninefold", d: "Ninefold strikes from every side.", upgrade: { power: "ninefold", pow: 0.5 }, bonus: { crit: 8 } },
      ],
    },
  ],
  lineages: {
    fox: {
      id: "k_fox", n: "The Fox", icon: "fox-head", d: "Clever, charming and never quite caught.",
      nodes: [
        { n: "Foxglove", d: "Charming and quick.", mods: { cha: 1 }, bonus: { dodge: 5 } },
        { n: "Sharper Tails", d: "Tail Strike hits harder.", upgrade: { power: "tailstrike", pow: 0.3 } },
        { n: "Foxfire Lantern", d: "A light that leads your enemies wrong.", ability: "k_lantern" },
        { n: "More Tails", d: "Another tail, another century.", hp: 10, meter: { powerMax: 20 } },
        { n: "Nine Tails", d: "The full fox, at last.", bonus: { dmg: 12, dmgT: { fire: 20 } }, mods: { wit: 1 } },
      ],
    },
    tulpa: {
      id: "k_tulpa", n: "The Imagined", icon: "bubbles", d: "Made by belief, kept alive by rumor.",
      nodes: [
        { n: "Vivid", d: "People remember you.", mods: { cha: 1 }, meter: { pressureDaily: -10 } },
        { n: "Living Up", d: "Live Up to It lasts longer.", upgrade: { power: "liveup", pow: 0.3 } },
        { n: "Be Believed", d: "Spread a story about yourself. It makes you more real.", ability: "k_believed" },
        { n: "Solid", d: "Hard to forget, harder to hurt.", hp: 15, resist: { psychic: 0.25 } },
        { n: "Urban Legend", d: "Everyone has heard of you.", meter: { powerDaily: 4, relief: 25 }, bonus: { xp: 10 } },
      ],
    },
    djinn: {
      id: "k_djinn", n: "The Smokeless Fire", icon: "magic-lamp", d: "A spirit of wishes and their prices.",
      nodes: [
        { n: "Smoke and Fire", d: "You burn without smoke.", resist: { fire: 0.4 }, mods: { wil: 1 } },
        { n: "Bitter Dreams", d: "Dream Poison sinks deeper.", upgrade: { power: "dreampoison", pow: 0.3 } },
        { n: "Grant a Wish", d: "Give someone what they want. They'll owe you.", ability: "k_wish" },
        { n: "Hotter Smoke", d: "Smokefire burns longer.", upgrade: { power: "smokefire", pow: 0.3, fx: { burn: 3 } } },
        { n: "Unbottled", d: "Nothing holds you now.", bonus: { dmg: 15, dmgT: { fire: 20 } }, hp: 10 },
      ],
    },
  },
  abilities: {
    k_miracle: {
      n: "Small Miracle", icon: "sparkles", start: true, target: "npc", who: { where: "here" },
      d: "A found coin, a lost cat come home. Small kindnesses make friends.",
      cost: { power: 10 }, cd: 1,
      ok: { text: "Something small and lucky happens to {t}. They feel good about you without knowing why.", fx: [{ fx: "opinion", n: "$t", v: 12, note: "Things go right around you" }, { fx: "drive", n: "$t", k: "fear", v: -0.1 }, { fx: "meter", k: "pressure", v: -4 }] },
    },
    k_shrine: {
      n: "Make a Shrine", icon: "star-altar", target: "self", req: [{ q: "mark", t: "shrine", at: "place", none: true }], why: "There's already a shrine here.",
      d: "A few stones, a candle, a story. People will start leaving you offerings.",
      cost: { power: 15, money: 10 }, cd: 7, slots: 2,
      ok: { text: "By the end of the week, there are flowers on it.", fx: [{ fx: "mark", t: "shrine", at: "place", days: 30 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    k_con: {
      n: "Trickster's Con", icon: "fox-tail", target: "npc", who: { where: "here", notKind: ["spiritkin"] },
      d: "A shell game, a sad story, a sleight of hand.",
      cost: {}, cd: 3, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} hands over the money with a grin, and only works it out on the way home.", fx: [{ fx: "money", v: 70 }, { fx: "opinion", n: "$t", v: -8, p: 0.5, note: "Conned" }] },
      fail: { text: "{t} catches your hand in their pocket.", fx: [{ fx: "opinion", n: "$t", v: -20, note: "Tried to con them" }], fight: "{t} wants their money back, with interest." },
    },
    k_lantern: {
      n: "Foxfire Lantern", icon: "fire-silhouette", lineage: "fox", target: "self", night: true,
      d: "Light a foxfire. The next fight goes your way, and your powers make no sound.",
      cost: { power: 15 }, cd: 3,
      ok: { text: "A little blue light bobs ahead of you. Your enemies follow it straight into the wrong alley.", fx: [{ fx: "edge", v: 25, days: 2 }, { fx: "state", k: "quiet", days: 1 }] },
    },
    k_believed: {
      n: "Be Believed", icon: "bubbles", lineage: "tulpa", target: "self",
      d: "Tell a story about yourself in the right places. You'll be a little more solid tomorrow.",
      cost: {}, cd: 3, slots: 2, loud: 1,
      ok: { text: "By the end of the night, three people you've never met are telling your story.", fx: [{ fx: "rumor", text: "There's someone in the city everyone's started talking about. Nobody agrees on what they are.", rel: 0.5 }, { fx: "meter", k: "pressure", v: -25 }, { fx: "meter", k: "power", v: 15 }] },
    },
    k_wish: {
      n: "Grant a Wish", icon: "magic-lamp", lineage: "djinn", target: "npc", who: { where: "here", noBond: true, notKind: ["spiritkin"] },
      d: "Grant them a wish. They'll be grateful, and they'll owe you. Wishes always have a twist.",
      cost: { power: 30 }, cd: 7, slots: 1,
      ok: { text: "{t} gets exactly what they asked for. In a month they'll understand what that means.", fx: [{ fx: "bind", n: "$t", t: "favor" }, { fx: "opinion", n: "$t", v: 25, note: "Granted a wish" }, { fx: "drive", n: "$t", k: "ambition", v: 0.2 }] },
    },
  },
};
