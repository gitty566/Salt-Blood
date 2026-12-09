// Practitioner: Evocation and Warding (the old paths), plus Second Sight and Pacts.
import { p } from "../kits.js";

export const PRACTITIONER_B = {
  kind: "practitioner",
  paths: {
    pr_evocation: { cur: ["spectacle", "blood"], stat: "wil", pay: ["pr_loud", "pr_edge", "pr_open"] },
    pr_warding: { cur: ["ward", "lore"], stat: "end", pay: ["pr_home", "pr_burnt", "pr_frail"] },
  },
  aspects: {
    pr_sight: {
      n: "Second Sight", icon: "third-eye", cur: ["lore", "veil"], stat: "wit", pay: ["pr_dreams", "pr_psychic", "pr_tie"],
      d: "The other eye, the one that sees what's actually there.",
      steps: [
        { n: "The Other Eye", d: "You notice what's wrong with a room before you're through the door.", skills: { investigation: 1, lore: 1 } },
        { n: "Read the Room", d: "See what everyone here is, and what happened here lately.", ability: "pr_readroom" },
        { n: "Forewarned", d: "You saw it coming. You always do now.", bonus: { dodge: 8, crit: 4 } },
        { n: "Oracle", d: "The next week of your life, laid out like cards.", ability: "pr_oracle" },
      ],
    },
    pr_pact: {
      n: "Pacts", icon: "contract", cur: ["word", "wild"], stat: "cha", pay: ["pr_debt", "pr_iron", "pr_edge"],
      d: "Spirits will help you, if you ask politely and pay on time.",
      steps: [
        { n: "Polite Company", d: "You know which spirits to thank, and how.", skills: { ritual: 1, persuasion: 1 } },
        { n: "Familiar", d: "A small spirit in an animal's shape takes up with you.", grant: p("familiar", "Familiar", "owl", 16, { type: "summon", pow: 0.9, fx: { turns: 3 }, pressure: 2, d: "A small spirit in the shape of an owl, and it bites." }) },
        { n: "Spirit Debt", d: "Something out there owes you, and pays when asked.", ability: "pr_spiritdebt" },
        { n: "Patron", d: "Something old has decided you're worth backing.", meter: { powerMax: 25, powerDaily: 2 }, bonus: { dmgT: { magic: 10 } } },
      ],
    },
  },
  lineages: {
    hearthcraft: { cur: ["ties", "ward"], stat: "cha", pay: ["pr_home", "pr_tie", "pr_dreams"] },
    wardwright: { cur: ["ward", "word"], stat: "end", pay: ["pr_debt", "pr_frail", "pr_psychic"] },
    rootsworn: { cur: ["wild", "ward"], stat: "end", pay: ["pr_iron", "pr_home", "pr_burnt"] },
    siphon: { cur: ["appetite", "veil"], stat: "spd", pay: ["pr_open", "pr_edge", "pr_tie"] },
    paradigm: { cur: ["lore", "spectacle"], stat: "wit", pay: ["pr_loud", "pr_psychic", "pr_burnt"] },
  },
  prices: {
    pr_loud: { n: "Loud Magic", d: "Your workings rattle the Veil.", flags: ["seenTrue"] },
    pr_edge: { n: "Backlash", d: "The Craft snaps back at you sooner.", meter: { erupt: 8 } },
    pr_open: { n: "Open Channel", d: "Other people's magic finds you easily.", weak: { magic: 0.3 } },
    pr_psychic: { n: "Thin Skull", d: "Things that get inside heads get inside yours.", weak: { psychic: 0.3 } },
    pr_iron: { n: "Iron-Shy", d: "Cold iron stings you now.", weak: { iron: 0.3 } },
    pr_home: { n: "Hearth-Tied", d: "The Craft only comes back on nights you sleep at home.", flags: ["homebound"] },
    pr_burnt: { n: "Burnt Out", d: "The Craft comes back slower.", meter: { powerDaily: -2 } },
    pr_frail: { n: "Paper Hands", d: "All the strength is in your head now.", mods: { str: -1 } },
    pr_dreams: { n: "Dreams That Talk", d: "You don't sleep well. Things keep telling you things.", bonus: { heal: -20 } },
    pr_debt: { n: "Owed", d: "Every promise you make has teeth, including the ones you break.", flags: ["oathbound"] },
    pr_tie: { n: "Too Much in Your Head", d: "Someone close to you gets tired of you not listening.", tie: true },
  },
  confluences: [
    {
      id: "pr_closedcircuit", a: ["pr_evocation", "pr_warding"], n: "Closed Circuit", icon: "fire-ring",
      d: "Throw it out and hold it in, at once: a ring of fire that's also a wall.",
      grant: p("ringfire", "Ring of Fire", "fire-ring", 28, { stat: "wil", pow: 1.8, dmg: "fire", fx: { aoe: true, burn: 2 }, pressure: 6, loud: 4, d: "A circle of fire, drawn around them, closing." }), def: 1,
    },
    {
      id: "pr_longear", a: ["pr_sight", "pr_pact"], n: "The Long Ear", icon: "spyglass",
      d: "The spirits that follow you around tell you what every faction in the city is planning.", ability: "pr_longear",
    },
    {
      id: "pr_spiritward", a: ["pr_warding", "pr_pact"], n: "Guardian Spirit", icon: "winged-shield",
      d: "A spirit agrees to stand watch over a whole district for a month.", ability: "pr_spiritward",
    },
  ],
  abilities: {
    pr_readroom: {
      n: "Read the Room", icon: "third-eye", target: "here",
      d: "Let the other eye open. What is everyone here, and what happened in this place lately?",
      cost: { power: 10 }, cd: 2,
      ok: { text: "The room shows you its bones. Everyone in it, and the last few things it saw.", fx: [{ fx: "revealHere" }, { fx: "replay", v: 3 }] },
    },
    pr_oracle: {
      n: "Oracle", icon: "crystal-ball", target: "self",
      d: "Lay out the week ahead. Everything you try goes better, and the next fight starts on your terms.",
      cost: { power: 30 }, cd: 7, req: [{ q: "use", in: ["home", "sacred"] }], why: "You need quiet, and a table.",
      ok: { text: "The cards come out in an order you understand completely.", fx: [{ fx: "checkBonus", v: 6 }, { fx: "edge", v: 30, days: 5 }] },
    },
    pr_spiritdebt: {
      n: "Spirit Debt", icon: "contract", target: "self", night: true,
      d: "Call in what a spirit owes you: power, and peace.",
      cost: {}, cd: 7,
      ok: { text: "Something leans close in the dark, pays its debt, and goes.", fx: [{ fx: "meter", k: "power", v: 30 }, { fx: "meter", k: "pressure", v: -15 }] },
    },
    pr_longear: {
      n: "The Long Ear", icon: "spyglass", target: "self",
      d: "Ask the spirits that follow you what every faction in the city is planning.",
      cost: { power: 30 }, cd: 7, night: true, check: { stat: "wil", skill: "ritual", dc: 11 },
      ok: { text: "Whispers, all night, in a dozen small voices. By morning you know every move being made in {city}.", fx: [{ fx: "learnOpsAll" }] },
      fail: { text: "The spirits gossip about each other instead.", fx: [] },
    },
    pr_spiritward: {
      n: "Guardian Spirit", icon: "winged-shield", target: "here",
      d: "Ask a spirit to stand guard over this district for a month.",
      cost: { power: 40 }, cd: 20, slots: 2, check: { stat: "wil", skill: "ritual", dc: 12 },
      ok: { text: "Something vast settles over {d} like a held breath. It'll keep watch.", fx: [{ fx: "mark", t: "ward", days: 30 }, { fx: "slowThreats", v: 6 }] },
      fail: { text: "Nothing answers. Or nothing wants the job.", fx: [{ fx: "meter", k: "pressure", v: 8 }] },
    },
  },
};
