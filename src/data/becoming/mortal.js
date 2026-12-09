// Mortal: Hunter's Craft and Iron Nerve (the old paths), plus the Network and the Long Night.
import { p } from "../kits.js";

export const MORTAL_B = {
  kind: "mortal",
  paths: {
    m_craft: { cur: ["lore", "blood"], stat: "wit", pay: ["m_scars", "m_obsessed", "m_marked"] },
    m_nerve: { cur: ["ward", "blood"], stat: "end", pay: ["m_sleepless", "m_cold", "m_bottle"] },
  },
  aspects: {
    m_network: {
      n: "The Network", icon: "linked-rings", cur: ["ties", "word"], stat: "cha", pay: ["m_owed", "m_family", "m_cold"],
      d: "Nobody does this alone. You know people, and they know people.",
      steps: [
        { n: "A Friend at the Precinct", d: "Someone with a badge returns your calls.", skills: { streetwise: 1, persuasion: 1 } },
        { n: "Call in the Cavalry", d: "Your people come when you need them, ready or not.", ability: "m_cavalry" },
        { n: "Safehouses", d: "There's always a couch, a back door, a friend who won't ask.", hp: 6, meter: { pressureDaily: -10 } },
        { n: "The Whole City Watching", d: "Your eyes are everywhere. Nothing moves without someone telling you.", ability: "m_watchers", mods: { wit: 1 } },
      ],
    },
    m_longnight: {
      n: "The Long Night", icon: "lantern", cur: ["ward", "wild"], stat: "wil", pay: ["m_sleepless", "m_marked", "m_scars"],
      d: "You stay up when everyone else gets to sleep, and you stand between them and what's out there.",
      steps: [
        { n: "Night Shift", d: "Your eyes adjust. Your nerves don't.", bonus: { dodge: 5 }, skills: { athletics: 1 } },
        { n: "Walk the Perimeter", d: "You know the streets you guard the way you know your own hands.", ability: "m_perimeter" },
        { n: "Flare", d: "A road flare, a camera flash, a burst of light at the worst moment for them.", grant: p("m_flare", "Flare", "sun-radiations", 14, { type: "ctrl", stat: "wit", fx: { stun: 1, aoe: true }, d: "Light where they least want it." }) },
        { n: "Dawn Comes", d: "You've outlasted every night so far. You'll outlast this one.", hp: 10, def: 1, resist: { psychic: 15 } },
      ],
    },
  },
  lineages: {
    hunter: { cur: ["blood", "wild"], stat: "str", pay: ["m_scars", "m_marked", "m_obsessed"] },
    scholar: { cur: ["lore", "word"], stat: "wit", pay: ["m_obsessed", "m_sleepless", "m_bottle"] },
    investigator: { cur: ["lore", "veil"], stat: "wit", pay: ["m_cold", "m_owed", "m_obsessed"] },
    marked: { cur: ["ward", "spectacle"], stat: "wil", pay: ["m_marked", "m_family", "m_sleepless"] },
    sensitive: { cur: ["lore", "ties"], stat: "wil", pay: ["m_sleepless", "m_haunted", "m_bottle"] },
  },
  prices: {
    m_scars: { n: "Scar Tissue", d: "You heal, but not all the way. Your body keeps the receipts.", hp: -4 },
    m_obsessed: { n: "Obsessed", d: "You can't talk about anything else. People stop asking.", mods: { cha: -1 } },
    m_marked: { n: "On Their List", d: "Something out there knows your name now.", flags: ["hunted"] },
    m_sleepless: { n: "Sleepless", d: "You lie awake listening. It wears on you.", meter: { pressureDaily: 12 } },
    m_cold: { n: "Hard Edges", d: "You've seen too much to be soft with anyone.", tie: true },
    m_bottle: { n: "The Bottle", d: "Something to take the edge off. Then something more.", mods: { end: -1 }, meter: { relief: 10 } },
    m_owed: { n: "Owed", d: "Your friends help, and they expect help back. Always.", meter: { pressureDaily: 6 }, mods: { wil: -1 } },
    m_family: { n: "Missed Dinners", d: "The people waiting at home stop waiting.", tie: true },
    m_haunted: { n: "Company", d: "Something follows you home now. It doesn't mean harm. Probably.", weak: { psychic: 0.25 } },
  },
  confluences: [
    { id: "m_crew", a: ["m_craft", "m_network"], n: "The Crew", icon: "crossed-swords", d: "You don't hunt alone anymore. You have a team, and they're good.", ability: "m_crew" },
    { id: "m_lastlight", a: ["m_nerve", "m_longnight"], n: "Last Light Standing", icon: "candle-light", d: "When everyone else breaks, you're still there.", hp: 12, resist: { psychic: 20 }, bonus: { heal: 10 } },
    { id: "m_casebook", a: ["m_craft", "m_longnight"], n: "The Casebook", icon: "notebook", d: "Every night you've stood watch, you wrote it down. Patterns emerge.", skills: { investigation: 2, occult: 1 }, bonus: { crit: 5 } },
  ],
  abilities: {
    m_cavalry: {
      n: "Call in the Cavalry", icon: "phone", target: "self",
      d: "A few calls. Friends show up with bats, cars and bad ideas.",
      cost: { money: 40 }, cd: 6,
      ok: { text: "They come. Not many, not well-armed, but they come, and that's what counts.", fx: [{ fx: "edge", v: 25, days: 2 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    m_watchers: {
      n: "The Whole City Watching", icon: "spyglass", target: "self", cur: { ties: 1, lore: 1 },
      d: "Put the word out. Someone always saw something.",
      cost: { money: 60 }, cd: 7,
      ok: { text: "By evening the calls start coming in. Some of it's even useful.", fx: [{ fx: "learnOpsAll" }, { fx: "checkBonus", v: 4 }] },
    },
    m_perimeter: {
      n: "Walk the Perimeter", icon: "footprint", target: "here", night: true, cur: { ward: 2, wild: 1 },
      d: "Walk your streets all night. Whatever's out there knows someone's watching.",
      cost: {}, cd: 2, slots: 2,
      ok: { text: "Nothing happens. That's the point.", fx: [{ fx: "district", k: "danger", v: -4 }, { fx: "slowThreats", v: 3 }, { fx: "meter", k: "moral", v: 1 }] },
    },
    m_crew: {
      n: "The Crew", icon: "crossed-swords", target: "self", cur: { blood: 1, ties: 1 },
      d: "Get the team together. Plan it. Do it right.",
      cost: { money: 80 }, cd: 8,
      ok: { text: "Maps on the table, coffee in paper cups, everybody knowing their job. You feel ready.", fx: [{ fx: "edge", v: 40, days: 3 }, { fx: "checkBonus", v: 5 }] },
    },
  },
};
