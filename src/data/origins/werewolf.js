// Werewolf: Fang is the war in you; Moon is the balance you keep with it.
import { p } from "../kits.js";

export const WEREWOLF = {
  kind: "werewolf",
  paths: [
    {
      id: "w_fang", n: "Fang", icon: "wolf-head", d: "Claws, rage and the joy of the fight.",
      nodes: [
        { n: "Heavy Hands", d: "Even in skin, you hit like the wolf.", mods: { str: 1 }, skills: { melee: 1 } },
        { n: "Deeper Maul", d: "Maul tears wider.", upgrade: { power: "maul", pow: 0.3, fx: { bleed: 3 } } },
        { n: "Bite", d: "Pass the curse on.", ability: "w_bite" },
        { n: "Warform Mastery", d: "The war-shape comes easier and stays longer.", upgrade: { power: "warform", cost: -10, pow: 0.3 } },
        { n: "Alpha Predator", d: "Everything in the fight knows who's at the top.", bonus: { dmg: 15, crit: 8, vs: { beast: 20, wolf: 15 } } },
      ],
    },
    {
      id: "w_moon", n: "Moon", icon: "moon", d: "The pack, the land and the patience between moons.",
      nodes: [
        { n: "Pack Sense", d: "You know where your people are.", mods: { wit: 1 }, skills: { athletics: 1 } },
        { n: "Healing Lick", d: "Your Lick closes more.", upgrade: { power: "lick", pow: 0.15 } },
        { n: "Claim Territory", d: "Mark ground as yours. Rivals feel it.", ability: "w_claim" },
        { n: "Moon-Calm", d: "The Rage builds slower and settles faster.", meter: { pressureDaily: -25, relief: 25 }, flags: ["anchored"] },
        { n: "Spirit of the Land", d: "The land feeds you as long as you guard it.", meter: { powerDaily: 4, powerMax: 20 }, hp: 10 },
      ],
    },
  ],
  lineages: {
    moonborn: {
      id: "w_moonborn", n: "The Old Blood", icon: "wolf-howl", d: "Born to it, with a long line of wolves behind you.",
      nodes: [
        { n: "Bloodline Pride", d: "Your line has never broken.", mods: { cha: 1 }, skills: { command: 1 } },
        { n: "Ancestral Rage", d: "Bloodline burns hotter.", upgrade: { power: "bloodline", pow: 0.3 } },
        { n: "Howl", d: "Call the pack to the next fight.", ability: "w_howl" },
        { n: "Louder Howl", d: "Howl shakes them.", upgrade: { power: "howl", pow: 0.3, fx: { stun: 2 } } },
        { n: "First of the Pack", d: "Generations stand at your back.", hp: 15, bonus: { dmg: 10, def: 1 } },
      ],
    },
    bitten: {
      id: "w_bitten", n: "The Turned", icon: "fangs", d: "You weren't born a wolf. You're proving you can be one.",
      nodes: [
        { n: "Something to Prove", d: "You work twice as hard.", bonus: { xp: 15 } },
        { n: "Stronger Anchor", d: "Your Anchor holds longer.", upgrade: { power: "anchor", pow: 0.2, cost: -5 } },
        { n: "Challenge the Alpha", d: "Fight your way up the pack.", ability: "w_challenge" },
        { n: "Alpha's Call", d: "Alpha Call rallies harder.", upgrade: { power: "alphacall", pow: 0.3 } },
        { n: "Made, Not Born", d: "You've earned every scar.", mods: { end: 1, wil: 1 }, hp: 10 },
      ],
    },
    ragekin: {
      id: "w_ragekin", n: "The Totem", icon: "totem-head", d: "Wolves who walk with spirits.",
      nodes: [
        { n: "Spirit Talker", d: "The spirits talk. You listen.", skills: { occult: 1, ritual: 1 } },
        { n: "Easier Sideways", d: "Step Sideways costs less.", upgrade: { power: "sideways", cost: -6 } },
        { n: "Ask the Totem", d: "Your totem shows you who means you harm.", ability: "w_totem" },
        { n: "Totem Spirit", d: "Your Totem fights harder.", upgrade: { power: "totem", pow: 0.4 } },
        { n: "Two Worlds", d: "One foot in each world, and neither can knock you down.", resist: { magic: 0.25, psychic: 0.25 }, meter: { powerMax: 20 } },
      ],
    },
    cursebound: {
      id: "w_cursebound", n: "The Chain", icon: "crossed-chains", d: "A wolf by curse, fighting it every month.",
      nodes: [
        { n: "Iron Will", d: "You won't let it win.", mods: { wil: 1 }, meter: { pressureDaily: -10 } },
        { n: "Bigger Beast", d: "When the Beast gets out, it's worse.", upgrade: { power: "beast", pow: 0.4 } },
        { n: "Chain the Beast", d: "Lock it away. The next eruption doesn't come.", ability: "w_chain" },
        { n: "Living with It", d: "You've made a kind of peace.", meter: { relief: 30 }, mods: { end: 1 } },
        { n: "Master of the Curse", d: "The curse is a weapon now, and you're holding it.", bonus: { dmg: 12 }, hp: 12, resist: { silver: 0.2 } },
      ],
    },
    lesser: {
      id: "w_lesser", n: "The Small Wolf", icon: "fox-head", d: "Not quite a wolf. Quicker for it.",
      nodes: [
        { n: "Quick", d: "You're out of reach before they move.", mods: { spd: 1 }, bonus: { dodge: 6 } },
        { n: "Faster Pounce", d: "Pounce costs less.", upgrade: { power: "pounce", cost: -5, pow: 0.2 } },
        { n: "Hide in Fur", d: "Run unseen through the district for a couple of days.", ability: "w_fur" },
        { n: "Slippery", d: "Hard to pin down.", bonus: { dodge: 10 }, skills: { stealth: 1 } },
        { n: "Fang and Run", d: "Hit, gone, hit again.", grant: p("hitrun", "Fang and Run", "run", 15, { type: "atk", pow: 1.6, fx: { dodge: 0.3, turns: 2 }, d: "A bite, and you're already gone." }) },
      ],
    },
  },
  abilities: {
    w_bounds: {
      n: "Run the Bounds", icon: "footprint", start: true, target: "self", night: true,
      d: "Run the edges of the district all night. Trouble learns you're watching.",
      cost: {}, cd: 1, slots: 2, check: { stat: "spd", skill: "athletics", dc: 10 },
      ok: { text: "You run until the city is just smells and shadows. {d} feels quieter behind you.", fx: [{ fx: "district", k: "danger", v: -4 }, { fx: "meter", k: "pressure", v: -12 }, { fx: "edge", v: 15, days: 2 }] },
      fail: { text: "Something runs the bounds the other way, and you lose the scent.", fx: [{ fx: "meter", k: "pressure", v: 5 }] },
    },
    w_claim: {
      n: "Claim Territory", icon: "wolf-howl", target: "self", req: [{ q: "mark", t: "territory", none: true }], why: "You already hold this ground.",
      d: "Mark the ground as yours. For three weeks, hostile moves here go worse and you rest easier.",
      cost: { power: 20 }, cd: 7, slots: 2, loud: 1,
      ok: { text: "By morning every dog on {d} knows whose ground this is.", fx: [{ fx: "mark", t: "territory", days: 21 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    w_bite: {
      n: "Bite", icon: "wolf-head", target: "npc", who: { where: "here", kind: ["mortal"], noLeader: true },
      d: "Bite them, and give them the curse. They'll never forgive it, or forget who did it.",
      cost: { power: 30, moral: -6 }, cd: 30, slots: 2, night: true, loud: 4, check: { stat: "str", skill: "melee", dc: 11, vsRank: true },
      ok: { text: "It's over in a moment. {t} will spend the next month learning what you did to them.", fx: [{ fx: "turn", n: "$t", lin: "werewolf.bitten" }, { fx: "tally", k: "turned" }] },
      fail: { text: "{t} gets away bleeding but whole, and screaming loud enough to wake the street.", fx: [{ fx: "wound", n: "$t", days: 5 }, { fx: "opinion", n: "$t", v: -40, note: "Bit them" }, { fx: "strain", d: "$d", v: 5 }] },
    },
    w_howl: {
      n: "Howl", icon: "wolf-howl", lineage: "moonborn", target: "self", night: true,
      d: "Call the pack. They'll come to the next fight.",
      cost: { power: 20 }, cd: 4, loud: 2,
      ok: { text: "The howl goes out across the rooftops. Somewhere, the pack answers.", fx: [{ fx: "edge", v: 35, days: 3 }] },
    },
    w_challenge: {
      n: "Challenge the Alpha", icon: "crossed-swords", lineage: "bitten", target: "find", who: { where: "city", kind: ["werewolf"], fac: ["$myFac"], rank: { gte: 1 }, pick: "strongest" },
      d: "Fight your way up the pack. Win, and they make room.",
      cost: {}, cd: 30, slots: 1, req: [{ q: "member" }], why: "You have no pack to climb.",
      ok: { text: "You find {t} and say it in front of everyone.", fight: "{t} answers the challenge.", onWin: [{ fx: "standing", f: "$myFac", v: 15, why: "Won a challenge" }, { fx: "xp", v: 60 }], onLose: [{ fx: "standing", f: "$myFac", v: -5, why: "Lost a challenge" }] },
    },
    w_totem: {
      n: "Ask the Totem", icon: "totem-head", lineage: "ragekin", target: "find", who: { where: "city", hostileToYou: true, pick: "strongest" },
      d: "Your totem shows you who in this city means you harm.",
      cost: { power: 15 }, cd: 3, check: { stat: "wil", skill: "ritual", dc: 10 },
      ok: { text: "In the smoke you see {t}, waiting for you. Now you'll be waiting for them.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 25, days: 5 }] },
      fail: { text: "The totem turns away. Not tonight.", fx: [] },
    },
    w_chain: {
      n: "Chain the Beast", icon: "crossed-chains", lineage: "cursebound", target: "self",
      d: "Lock yourself away and hold on. The next time it comes for you this week, it won't get out.",
      cost: { power: 15 }, cd: 10, slots: 3,
      ok: { text: "Chains, a locked room and a long night. In the morning the Beast is still in there, sulking.", fx: [{ fx: "state", k: "skipErupt", days: 7 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    w_fur: {
      n: "Hide in Fur", icon: "fox-head", lineage: "lesser", target: "self",
      d: "Go small and furry. Nobody's looking for an animal.",
      cost: { power: 10 }, cd: 4,
      ok: { text: "You run through {d} on four feet. Nobody looks twice at you, and you see everything.", fx: [{ fx: "state", k: "glamoured", days: 2 }, { fx: "replay", v: 3 }] },
    },
  },
};
