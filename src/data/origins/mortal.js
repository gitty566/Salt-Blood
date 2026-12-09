// Mortal: no gifts but grit. Hunter's Craft is how you kill things; Iron Nerve is how you keep standing.
import { p } from "../kits.js";

export const MORTAL = {
  kind: "mortal",
  paths: [
    {
      id: "m_craft", n: "Hunter's Craft", icon: "crosshair", d: "Tools, tricks and the homework that keeps you alive.",
      nodes: [
        { n: "Know the Signs", d: "Tracks, smells, the wrong kind of quiet.", skills: { investigation: 1, lore: 1 } },
        { n: "Steady Aim", d: "Aimed Shot lands where you meant it.", upgrade: { power: "aimed", pow: 0.3 } },
        { n: "Salt the Threshold", d: "A line of salt across every door in the district.", ability: "m_salt" },
        { n: "Right Tool for It", d: "Salt, silver, iron, wood. You carry them all and know which.", bonus: { dmgT: { salt: 20, silver: 20, iron: 20, wood: 20 } } },
        { n: "Monster Hunter", d: "You've killed enough of them to know where they break.", bonus: { vs: { undead: 15, beast: 15, spirit: 15, infernal: 15, fae: 15 }, crit: 6 } },
      ],
    },
    {
      id: "m_nerve", n: "Iron Nerve", icon: "heart-plus", d: "Faith, stubbornness and the refusal to run.",
      nodes: [
        { n: "Seen Worse", d: "The fear still comes. You've stopped listening to it.", mods: { wil: 1 }, meter: { pressureDaily: -15 } },
        { n: "Get Back Up", d: "Second Wind comes sooner.", upgrade: { power: "secondwind", cost: -6, pow: 0.1 } },
        { n: "Recruit a Hunter", d: "You can talk someone into this life.", ability: "m_recruit" },
        { n: "Thick Hide", d: "Bruised, bitten, still here.", hp: 15, def: 1 },
        { n: "Unbreakable", d: "The things that bend minds can't find a grip on yours.", resist: { psychic: 0.4 }, flags: ["compelproof"], meter: { relief: 25 } },
      ],
    },
  ],
  lineages: {
    hunter: {
      id: "m_hunter", n: "The Hunt", icon: "crossed-chains", d: "The patient craft of the trapper.",
      nodes: [
        { n: "Fieldcraft", d: "You read ground like a page.", skills: { athletics: 1 }, mods: { spd: 1 } },
        { n: "Tighter Snare", d: "Your snares hold longer.", upgrade: { power: "trapper", pow: 0.3, fx: { stun: 3 } } },
        { n: "Set a Trap", d: "Lay a trap where you stand. The next fight here is yours.", ability: "m_trap" },
        { n: "Two in the Chest", d: "Double Tap hits harder.", upgrade: { power: "doubletap", pow: 0.4 } },
        { n: "Apex Hunter", d: "You don't fight them. You finish them.", bonus: { dmg: 15, crit: 8 } },
      ],
    },
    scholar: {
      id: "m_scholar", n: "The Archive", icon: "open-book", d: "Books are weapons if you read the right ones.",
      nodes: [
        { n: "Well Read", d: "Footnotes save lives.", skills: { lore: 1, occult: 1 } },
        { n: "Tighter Circle", d: "Your binding circles close faster.", upgrade: { power: "bindcircle", cost: -5, pow: 0.2 } },
        { n: "Research a Creature", d: "Find the most dangerous thing in the city and learn how it dies.", ability: "m_research" },
        { n: "Know Your Enemy", d: "Your study pays off in every fight.", upgrade: { power: "knowit", pow: 0.4 }, bonus: { xp: 10 } },
        { n: "The True Name", d: "Speak it and they stop.", upgrade: { power: "truename", pow: 0.5, cost: -5 }, mods: { wit: 1 } },
      ],
    },
    investigator: {
      id: "m_investigator", n: "The Case", icon: "magnifying-glass", d: "Follow the evidence wherever it goes, even into the dark.",
      nodes: [
        { n: "Notebook", d: "You write everything down.", skills: { investigation: 1, streetwise: 1 } },
        { n: "Read the Room", d: "Read the Room lasts longer.", upgrade: { power: "readroom", cost: -3, fx: { turns: 4 } } },
        { n: "Stakeout", d: "Sit in the car all night and learn what's moving here.", ability: "m_stakeout" },
        { n: "Contacts", d: "Cops, nurses, bartenders. They all owe you.", bonus: { cash: 15 }, mods: { cha: 1 } },
        { n: "Closer", d: "When you finally corner them, you're ready.", bonus: { dmg: 10, dodge: 8 }, mods: { wit: 1 } },
      ],
    },
    marked: {
      id: "m_marked", n: "The Calling", icon: "third-eye", d: "Something chose you. You're starting to see what for.",
      nodes: [
        { n: "Touched", d: "The world flickers at the edges.", mods: { wil: 1 }, skills: { occult: 1 } },
        { n: "Louder Calling", d: "The Calling answers harder.", upgrade: { power: "calling", pow: 0.3 } },
        { n: "Sense the Wrong", d: "Look around a room and know which of them aren't human.", ability: "m_sense" },
        { n: "True Sight", d: "True Sight costs nothing now.", upgrade: { power: "truesight", cost: -20 } },
        { n: "Chosen", d: "Whatever marked you is looking after its investment.", hp: 12, resist: { psychic: 0.3, ruin: 0.3 }, meter: { powerMax: 20 } },
      ],
    },
    sensitive: {
      id: "m_sensitive", n: "Cold Company", icon: "spectre", d: "The dead talk to you. Lately you've started talking back.",
      nodes: [
        { n: "Thin Skin", d: "You feel them before you see them.", skills: { occult: 1 }, mods: { wit: 1 } },
        { n: "Sharper Keening", d: "Your Keening cuts deeper.", upgrade: { power: "keening", pow: 0.3 } },
        { n: "Speak with the Murdered", d: "The recently dead tell you who did it.", ability: "m_murdered" },
        { n: "Grave Calm", d: "Death doesn't frighten you any more.", meter: { pressureDaily: -25 }, resist: { graveblood: 0.3 } },
        { n: "Medium", d: "The dead fight beside you.", grant: p("medium", "Open the Door", "floating-ghost", 30, { type: "summon", pow: 1.3, fx: { turns: 3 }, d: "You open yourself, and something cold and loyal comes through." }) },
      ],
    },
  },
  abilities: {
    m_askaround: {
      n: "Ask Around", icon: "talk", start: true, target: "npc", who: { where: "here" },
      d: "Buy a drink, ask the right questions, and learn who someone really is.",
      cost: { money: 10 }, cd: 1, check: { stat: "cha", skill: "streetwise", dc: 10, vsRank: true },
      ok: { text: "A couple of drinks and a little patience, and you know what {t} is, who they run with and what they're after.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "opinion", n: "$t", v: 3 }] },
      fail: { text: "{t} notices you asking questions, and stops answering them.", fx: [{ fx: "opinion", n: "$t", v: -8, note: "Asking questions about them" }] },
    },
    m_salt: {
      n: "Salt the Threshold", icon: "salt-shaker", target: "self", req: [{ q: "mark", t: "ward", none: true }], why: "Already warded.",
      d: "Salt every doorway on the block. For a week, the Veil holds better here and hostile moves go worse.",
      cost: { money: 15 }, cd: 5, slots: 2, check: { stat: "wit", skill: "ritual", dc: 10 },
      ok: { text: "By dawn every threshold on {d} has a white line across it. Some of them won't be crossed tonight.", fx: [{ fx: "mark", t: "ward", days: 7 }, { fx: "strain", d: "$d", v: -2 }] },
      fail: { text: "Rain, a street sweeper, and a dog that thought it was food. Most of the lines are gone by morning.", fx: [] },
    },
    m_recruit: {
      n: "Recruit a Hunter", icon: "shaking-hands", target: "npc", who: { where: "here", kind: ["mortal"], opinion: { gte: 10 }, noLeader: true, noBond: true },
      d: "Tell them the truth, and ask them to stand with you.",
      cost: {}, cd: 7, check: { stat: "cha", skill: "command", dc: 11, vsRank: true },
      ok: { text: "{t} listens to the whole thing without laughing. Then they ask when you start.", fx: [{ fx: "party", n: "$t" }, { fx: "bind", n: "$t", t: "packmate" }, { fx: "relate", a: "you", b: "$t", t: "friend", v: 60 }] },
      fail: { text: "{t} looks at you like you need help. Maybe you do.", fx: [{ fx: "opinion", n: "$t", v: -6, note: "Told them a crazy story" }] },
    },
    m_trap: {
      n: "Set a Trap", icon: "crossed-chains", lineage: "hunter", target: "self",
      d: "Wire, steel and bait, laid right here. The next fight here starts with you a step ahead.",
      cost: { money: 20 }, cd: 2, check: { stat: "wit", skill: "athletics", dc: 10 },
      ok: { text: "It takes an hour. When you're done, even you have to look twice to see it.", fx: [{ fx: "mark", t: "trap", at: "place", days: 7 }] },
      fail: { text: "The spring snaps shut on nothing. Start again.", fx: [] },
    },
    m_research: {
      n: "Research a Creature", icon: "open-book", lineage: "scholar", target: "find", who: { where: "city", notKind: ["mortal"], rank: { gte: 1 }, pick: "strongest" },
      d: "Old books, older letters, and a name at the end of it.",
      cost: {}, cd: 4, slots: 3, check: { stat: "wit", skill: "lore", dc: 11 },
      ok: { text: "Three nights in the stacks, and you have {t}: {t.lineage}, with {t.fac}, and exactly what makes their kind bleed.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 30, days: 7 }] },
      fail: { text: "Every source contradicts the last one.", fx: [] },
    },
    m_stakeout: {
      n: "Stakeout", icon: "spyglass", lineage: "investigator", target: "find", who: { where: "district", rank: { gte: 1 }, notFac: ["$myFac"] },
      d: "Cold coffee and a long night watching who comes and goes.",
      cost: { money: 10 }, cd: 3, slots: 4, check: { stat: "wit", skill: "investigation", dc: 10 },
      ok: { text: "Around three in the morning {t} shows up, and the people with them tell you exactly what {t.fac} are planning.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "learnOps", f: "$t.fac" }, { fx: "replay", v: 2 }] },
      fail: { text: "Nothing all night but a cat and your own reflection.", fx: [] },
    },
    m_sense: {
      n: "Sense the Wrong", icon: "third-eye", lineage: "marked", target: "here",
      d: "Look around. You'll know which of them aren't human.",
      cost: {}, cd: 1, slots: 0,
      ok: { text: "The room goes thin for a moment, and some of the faces in it don't look like faces.", fx: [{ fx: "revealHere" }, { fx: "meter", k: "pressure", v: 4 }] },
    },
    m_murdered: {
      n: "Speak with the Murdered", icon: "spectre", lineage: "sensitive", target: "find", who: { where: "city", status: "dead", within: 60 },
      d: "Someone died recently in this city. They want to tell you who did it.",
      cost: {}, cd: 4, slots: 2, check: { stat: "wil", skill: "occult", dc: 10 },
      ok: { text: "{t} is waiting where they died, cold and furious.", fx: [{ fx: "accuse", n: "$t" }, { fx: "meter", k: "pressure", v: 6 }] },
      fail: { text: "You hear them, but only screaming.", fx: [{ fx: "meter", k: "pressure", v: 10 }] },
    },
  },
};
