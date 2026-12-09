// Practitioner: Evocation throws the Craft outward; Warding holds the line. Every tradition adds its own.
import { p } from "../kits.js";

export const PRACTITIONER = {
  kind: "practitioner",
  paths: [
    {
      id: "pr_evocation", n: "Evocation", icon: "fire-ray", d: "Force, fire and will, pointed at whatever needs it.",
      nodes: [
        { n: "Focused Will", d: "A steadier mind for harder spells.", mods: { wil: 1 } },
        { n: "Sharper Bolt", d: "Your Bolt hits harder and costs less.", upgrade: { power: "bolt", pow: 0.25, cost: -2 } },
        { n: "Craft a Charm", d: "Bind a working into something you can carry.", ability: "pr_charm" },
        { n: "Kindled", d: "Fire answers faster.", upgrade: { power: "kindle", pow: 0.4, fx: { burn: 3 } }, bonus: { dmgT: { fire: 15, magic: 10 } } },
        { n: "Storm Call", d: "The sky, briefly, on your side.", grant: p("stormcall", "Storm Call", "lightning-storm", 40, { type: "atk", pow: 2.2, dmg: "lightning", loud: 6, fx: { aoe: true }, d: "Lightning, from a clear sky, to everyone who stands against you." }) },
      ],
    },
    {
      id: "pr_warding", n: "Warding", icon: "magic-shield", d: "Circles, thresholds and lines that nothing crosses.",
      nodes: [
        { n: "Steady Hands", d: "Your circles close true.", skills: { ritual: 1 }, def: 1 },
        { n: "Thicker Ward", d: "Your Ward holds more.", upgrade: { power: "ward", pow: 0.15 } },
        { n: "Ward the District", d: "Lay a ward over a whole neighborhood.", ability: "pr_warddistrict" },
        { n: "Grounded", d: "The Craft costs you less of yourself.", meter: { pressureDaily: -25, relief: 20 } },
        { n: "Unbroken Circle", d: "Your will is a wall.", resist: { magic: 0.25, psychic: 0.25 }, hp: 10, meter: { powerMax: 20 } },
      ],
    },
  ],
  lineages: {
    hearthcraft: {
      id: "pr_hearthcraft", n: "Hearth and Line", icon: "candles", d: "Home magic and the voices of your ancestors.",
      nodes: [
        { n: "Kitchen Wisdom", d: "Remedies, readings and old songs.", skills: { medicine: 1, lore: 1 } },
        { n: "Louder Ancestors", d: "Call the Ancestors brings more of them.", upgrade: { power: "ancestors", pow: 0.3, cost: -5 } },
        { n: "Ask the Line", d: "Your ancestors know something you don't.", ability: "pr_askline" },
        { n: "Blessed Home", d: "Nothing unwelcome sleeps under your roof.", meter: { relief: 30 }, bonus: { heal: 20 } },
        { n: "The Whole Line", d: "Generations stand behind you.", mods: { wil: 1, cha: 1 }, hp: 10, bonus: { def: 1 } },
      ],
    },
    wardwright: {
      id: "pr_wardwright", n: "Wardwright", icon: "wizard-staff", d: "The Craft as law: seals, edicts and wardens.",
      nodes: [
        { n: "Warden's Bearing", d: "You hold your ground.", mods: { end: 1 }, hp: 6 },
        { n: "Heavier Rod", d: "Your Shield Rod weighs more.", upgrade: { power: "shieldrod", pow: 0.2 } },
        { n: "Edict Seal", d: "Seal the things that crawl out of the dark back into it.", ability: "pr_edict" },
        { n: "By the Book", d: "Evocations strike true.", upgrade: { power: "evoke", pow: 0.4 }, bonus: { crit: 5 } },
        { n: "Warden", d: "You are the line.", bonus: { vs: { infernal: 20, spirit: 20, undead: 10 } }, def: 1 },
      ],
    },
    rootsworn: {
      id: "pr_rootsworn", n: "Rootsworn", icon: "tree-roots", d: "Magic of soil, sap and the green under the city.",
      nodes: [
        { n: "Deep Roots", d: "Hard to move, harder to kill.", mods: { end: 1 }, hp: 8 },
        { n: "Rowan Strong", d: "The rowan-line holds them longer.", upgrade: { power: "rowanline", pow: 0.3 } },
        { n: "Heal the Land", d: "Make a street grow kind again.", ability: "pr_heal_land" },
        { n: "Heartwood Skin", d: "Your Heartwood grows thicker.", upgrade: { power: "heartwood", pow: 0.25 }, resist: { wood: 0.3 } },
        { n: "Green Man", d: "Life pours back into you.", bonus: { heal: 30, steal: 6 }, meter: { powerDaily: 3 } },
      ],
    },
    siphon: {
      id: "pr_siphon", n: "The Siphon", icon: "magic-swirl", d: "Power taken, never made.",
      nodes: [
        { n: "Quick Fingers", d: "You learn by stealing.", mods: { spd: 1 }, skills: { stealth: 1 } },
        { n: "Deeper Draw", d: "Your Siphon drinks deeper.", upgrade: { power: "siphon", pow: 0.3, fx: { gainPower: 15 } } },
        { n: "Drain a Source", d: "Take the Craft out of another practitioner.", ability: "pr_drain" },
        { n: "Bottomless", d: "You hold far more than you should.", meter: { powerMax: 40 } },
        { n: "Leech", d: "Every hit gives something back.", bonus: { steal: 10, dmgT: { magic: 15 } } },
      ],
    },
    paradigm: {
      id: "pr_paradigm", n: "Paradigm", icon: "pentacle", d: "Reality as a set of rules that can be argued with.",
      nodes: [
        { n: "First Principles", d: "You think in proofs.", mods: { wit: 1 }, skills: { occult: 1 } },
        { n: "Cleaner Rewrite", d: "Rewrite costs less.", upgrade: { power: "rewrite", cost: -6 } },
        { n: "Rewrite the Odds", d: "The next thing you try simply works better.", ability: "pr_odds" },
        { n: "Probability Shield", d: "Things that should hit you, don't.", bonus: { dodge: 10 }, meter: { pressureDaily: -15 } },
        { n: "Axiom", d: "You state a new rule, and the world obeys for a moment.", grant: p("axiom", "Axiom", "magic-swirl", 35, { type: "buff", pow: 1.5, fx: { atk: 1.4, dodge: 0.2, turns: 3 }, d: "For three heartbeats the rules are yours." }) },
      ],
    },
  },
  abilities: {
    pr_scry: {
      n: "Scry", icon: "crystal-ball", start: true, target: "find", who: { where: "city", rank: { gte: 1 }, notKind: ["mortal"], pick: "strongest" },
      d: "Water in a bowl, a drop of ink, and a look at the most dangerous thing in the city.",
      cost: { power: 15 }, cd: 2, check: { stat: "wit", skill: "occult", dc: 10 },
      ok: { text: "The ink spreads into a face: {t}, {t.lineage}, with {t.fac}. You know what they want now, and where to look.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 15, days: 5 }] },
      fail: { text: "The water clouds over, and something behind it looks back.", fx: [{ fx: "meter", k: "pressure", v: 6 }] },
    },
    pr_warddistrict: {
      n: "Ward the District", icon: "magic-shield", target: "self",
      d: "Chalk, salt and a long walk around the edge. For two weeks, the Veil holds better here and hostile moves go worse.",
      cost: { power: 30, money: 20 }, cd: 7, slots: 2, req: [{ q: "mark", t: "ward", none: true }], why: "This district is already warded.",
      check: { stat: "wil", skill: "ritual", dc: 12 },
      ok: { text: "You close the last line. {d} feels held, like a breath somebody is keeping for you.", fx: [{ fx: "mark", t: "ward", days: 14 }, { fx: "strain", d: "$d", v: -5 }, { fx: "district", k: "danger", v: -4 }] },
      fail: { text: "The line breaks somewhere behind you. You'll have to start over.", fx: [{ fx: "strain", d: "$d", v: 2 }] },
    },
    pr_charm: {
      n: "Craft a Charm", icon: "swap-bag", target: "self",
      d: "Bind a small working into thread, bone and herbs.",
      cost: { power: 20, money: 15 }, cd: 3, slots: 2, check: { stat: "wit", skill: "ritual", dc: 11 },
      ok: { text: "The bag hums when you knot it closed. It'll do.", fx: [{ fx: "item", id: "hex_bag" }] },
      fail: { text: "The herbs char and the working slips out through the stitches.", fx: [] },
    },
    pr_askline: {
      n: "Ask the Line", icon: "candles", lineage: "hearthcraft", target: "self",
      d: "Light a candle for each of them and listen. Your next attempt at anything goes better.",
      cost: { power: 15 }, cd: 4, req: [{ q: "use", in: ["home", "sacred"] }], why: "You need a hearth or a holy place.",
      ok: { text: "Your grandmother's voice, faint and fond, tells you exactly what to watch for.", fx: [{ fx: "checkBonus", v: 4 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    pr_edict: {
      n: "Edict Seal", icon: "wax-seal", lineage: "wardwright", target: "self",
      d: "A seal of law laid against whatever is waking under this city.",
      cost: { power: 35 }, cd: 14, slots: 2, check: { stat: "wil", skill: "ritual", dc: 12 },
      req: [{ q: "threat" }], why: "Nothing in this city needs sealing.",
      ok: { text: "You write the edict in salt and seal it with blood. Somewhere below, something stops climbing.", fx: [{ fx: "slowThreats", v: 12 }, { fx: "strain", d: "$d", v: -3 }] },
      fail: { text: "The seal cracks while the wax is still warm.", fx: [{ fx: "meter", k: "pressure", v: 8 }] },
    },
    pr_heal_land: {
      n: "Heal the Land", icon: "tree-roots", lineage: "rootsworn", target: "self",
      d: "Sing to the roots under the pavement. The street grows a little kinder.",
      cost: { power: 25 }, cd: 10, slots: 2, check: { stat: "wil", skill: "ritual", dc: 10 },
      ok: { text: "By morning there are weeds in the cracks and people saying hello to each other on {d}'s corners.", fx: [{ fx: "district", k: "pros", v: 5 }, { fx: "district", k: "danger", v: -5 }, { fx: "balance", d: "$d", pr: "wildgrowth", v: 6 }, { fx: "strain", d: "$d", v: -3 }] },
      fail: { text: "The roots are too deep under concrete to hear you.", fx: [] },
    },
    pr_drain: {
      n: "Drain a Source", icon: "magic-swirl", lineage: "siphon", target: "npc", who: { where: "here", kind: ["practitioner", "fae", "spiritkin"] },
      d: "Put your hand on theirs and pull. They won't thank you.",
      cost: {}, cd: 5, check: { stat: "wil", skill: "occult", dc: 11, vsMight: true },
      ok: { text: "The Craft runs out of {t} and into you like warm water. They sway, grey-faced.", fx: [{ fx: "meter", k: "power", v: 45 }, { fx: "wound", n: "$t", days: 4 }, { fx: "opinion", n: "$t", v: -30, note: "Drained them" }] },
      fail: { text: "{t} feels the pull and pulls back, hard.", fx: [{ fx: "opinion", n: "$t", v: -25, note: "Tried to drain them" }], fight: "{t} isn't letting that go." },
    },
    pr_odds: {
      n: "Rewrite the Odds", icon: "rolling-dices", lineage: "paradigm", target: "self",
      d: "Restate the problem until it has a better answer.",
      cost: { power: 15 }, cd: 2, slots: 0,
      ok: { text: "You run the numbers again. They come out kinder.", fx: [{ fx: "checkBonus", v: 5 }] },
    },
  },
};
