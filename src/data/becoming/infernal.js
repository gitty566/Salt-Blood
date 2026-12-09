// Infernal: Wrath and Temptation (the old paths), plus the Ledger and the Brimstone Throne.
import { p } from "../kits.js";

export const INFERNAL_B = {
  kind: "infernal",
  paths: {
    i_wrath: { cur: ["ruin", "blood"], stat: "str", pay: ["i_salt", "i_temper", "i_smell"] },
    i_temptation: { cur: ["word", "appetite"], stat: "cha", pay: ["i_holy", "i_greed", "i_oath"] },
  },
  aspects: {
    i_ledger: {
      n: "The Ledger", icon: "contract", cur: ["word", "lore"], stat: "wit", pay: ["i_oath", "i_greed", "i_audit"],
      d: "Everything has a price, and you keep very good books.",
      steps: [
        { n: "Fine Print", d: "You read every word. You remember every clause.", skills: { investigation: 1, persuasion: 1 } },
        { n: "Read the Account", d: "Look at someone and see everything they owe, and to whom.", ability: "i_account" },
        { n: "Interest", d: "Your contracts pay out a little more each week.", bonus: { cash: 20 }, meter: { powerDaily: 3 } },
        { n: "Collections", d: "When a debt comes due, it comes due in full.", grant: p("i_collect", "Collections", "two-coins", 24, { stat: "cha", pow: 2.2, dmg: "psychic", fx: { steal: 0.3 }, d: "They pay. One way or another." }) },
      ],
    },
    i_throne: {
      n: "The Brimstone Throne", icon: "throne-king", cur: ["spectacle", "ruin"], stat: "wil", pay: ["i_holy", "i_smell", "i_noticed"],
      d: "Somewhere below, a seat is waiting with your name carved in it.",
      steps: [
        { n: "Bearing", d: "People step out of your way without knowing why.", mods: { cha: 1 }, skills: { command: 1 } },
        { n: "Court of Imps", d: "Small things answer to you: they fetch, they spy, they make mischief.", ability: "i_imps" },
        { n: "Infernal Majesty", d: "Fire bows to you.", resist: { fire: 40 }, bonus: { dmgT: { fire: 0.15 } } },
        { n: "Hell's Regent", d: "When you speak with your true voice, rooms empty.", grant: p("i_regent", "Hell's Regent", "horned-skull", 34, { stat: "wil", pow: 2.6, dmg: "fire", fx: { aoe: true, burn: 3 }, loud: 6, d: "For a moment they see the throne behind you." }) },
      ],
    },
  },
  lineages: {
    demon: { cur: ["ruin", "veil"], stat: "str", pay: ["i_salt", "i_temper", "i_holy"] },
    cambion: { cur: ["ties", "blood"], stat: "end", pay: ["i_smell", "i_salt", "i_kin"] },
    broker: { cur: ["word", "appetite"], stat: "cha", pay: ["i_oath", "i_greed", "i_audit"] },
    coinbound: { cur: ["appetite", "veil"], stat: "wit", pay: ["i_greed", "i_audit", "i_holy"] },
    fallen: { cur: ["ward", "lore"], stat: "wil", pay: ["i_holy", "i_kin", "i_temper"] },
  },
  prices: {
    i_salt: { n: "Salt-Shy", d: "A line of salt stops you cold.", weak: { salt: 0.35 } },
    i_holy: { n: "Damned", d: "Holy things hurt more every time.", weak: { holy: 0.35 } },
    i_temper: { n: "Temper", d: "The heat in you boils over sooner.", meter: { erupt: 8 } },
    i_smell: { n: "Sulphur", d: "There's a smell about you. People notice.", flags: ["seenTrue"] },
    i_greed: { n: "Greed", d: "Enough is never enough. You want, constantly.", meter: { pressureDaily: 12 } },
    i_oath: { n: "Bound by Contract", d: "Your word is a chain, on you as much as anyone.", flags: ["oathbound"] },
    i_audit: { n: "The Auditors", d: "Someone below is checking your accounts.", flags: ["hunted"] },
    i_noticed: { n: "Horns Showing", d: "Your true face shows through at the worst moments.", flags: ["uncanny"] },
    i_kin: { n: "The Price of Ascent", d: "Someone you cared for pays a little of your debt.", tie: true },
  },
  confluences: [
    { id: "i_fineprint", a: ["i_temptation", "i_ledger"], n: "Ironclad", icon: "wax-seal", d: "Your contracts have no loopholes, and you can always find theirs.", ability: "i_ironclad" },
    { id: "i_infernalwar", a: ["i_wrath", "i_throne"], n: "Legion", icon: "daemon-skull", d: "When you go to war, you don't go alone.", grant: p("i_legion", "Legion", "daemon-skull", 30, { type: "summon", pow: 1.6, loud: 5, d: "The floor cracks and they climb out, laughing." }) },
    { id: "i_kingdom", a: ["i_temptation", "i_throne"], n: "A Small Kingdom", icon: "crown", d: "Those who sign with you serve you, and you take care of your own.", skills: { command: 2 }, bonus: { cash: 15 }, meter: { powerDaily: 3 } },
  ],
  abilities: {
    i_account: {
      n: "Read the Account", icon: "contract", target: "npc", who: { where: "here" }, cur: { lore: 2, word: 1 },
      d: "Look into someone and read the ledger of their life: debts, sins, secrets.",
      cost: { power: 10 }, cd: 2, check: { stat: "wit", skill: "occult", dc: 10 },
      ok: { text: "You read {t} like a balance sheet. Everything's there, in red ink.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "checkBonus", v: 3 }] },
      fail: { text: "{t}'s accounts are closed to you today.", fx: [] },
    },
    i_imps: {
      n: "Court of Imps", icon: "imp-laugh", target: "here", night: true, cur: { spectacle: 1, veil: 1 },
      d: "Small horned things with sharp ears. They'll tell you everything, for a price paid in mischief.",
      cost: { power: 15 }, cd: 3,
      ok: { text: "They giggle in the walls of {place} all night. In the morning they whisper what they heard.", fx: [{ fx: "revealHere" }, { fx: "learnOpsAll" }, { fx: "district", k: "danger", v: 2 }] },
    },
    i_ironclad: {
      n: "Ironclad", icon: "wax-seal", target: "npc", who: { where: "here", noBond: true, noLeader: true, notKind: ["celestial"] },
      d: "Offer them exactly what they want. Read the terms aloud. They sign.",
      cost: { power: 25 }, cd: 10, check: { stat: "cha", skill: "persuasion", dc: 12, vsRank: true },
      ok: { text: "{t} signs. The ink takes a moment to dry, and longer to fade from their eyes.", fx: [{ fx: "bind", n: "$t", t: "contract" }, { fx: "meter", k: "power", v: 15 }, { fx: "meter", k: "moral", v: -2 }] },
      fail: { text: "{t} reads the fine print, which is more than most do, and walks away.", fx: [{ fx: "opinion", n: "$t", v: -10, note: "Offered a strange contract" }] },
    },
  },
};
