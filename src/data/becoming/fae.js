// Fae: Glamour and Oathcraft (the old paths), plus the Revel and the Hollow Road.
import { p } from "../kits.js";

export const FAE_B = {
  kind: "fae",
  paths: {
    f_glamour: { cur: ["spectacle", "veil"], stat: "cha", pay: ["f_iron", "f_vain", "f_strange"] },
    f_oath: { cur: ["word", "ties"], stat: "wit", pay: ["f_truth", "f_owed", "f_oathbind"] },
  },
  aspects: {
    f_revel: {
      n: "The Revel", icon: "party-flags", cur: ["spectacle", "appetite"], stat: "cha", pay: ["f_vain", "f_dance", "f_strange"],
      d: "Music that doesn't stop, wine that doesn't run out, and nobody quite remembering how they got home.",
      steps: [
        { n: "The Life of It", d: "Every room is a better party once you're in it.", skills: { persuasion: 1 }, mods: { cha: 1 } },
        { n: "Throw a Revel", d: "One night, one place, and everyone there is yours till dawn.", ability: "f_throwrevel" },
        { n: "Dancing Feet", d: "In a fight, you move like it's a reel only you can hear.", bonus: { dodge: 10 } },
        { n: "Endless Night", d: "Your revels feed you. The more they dance, the more you have.", meter: { powerDaily: 4, relief: 15 } },
      ],
    },
    f_hollowroad: {
      n: "The Hollow Road", icon: "magic-portal", cur: ["wild", "veil"], stat: "spd", pay: ["f_iron", "f_lost", "f_strange"],
      d: "There are roads between places that only your kind can walk.",
      steps: [
        { n: "Shortcuts", d: "You find the gap in the hedge, the door that shouldn't be there.", skills: { stealth: 1, athletics: 1 } },
        { n: "Step Sideways", d: "Turn twice and you're somewhere else in the city.", ability: "f_sideways" },
        { n: "Lost in the Hedge", d: "Whoever follows you takes a wrong turn they never come back from.", grant: p("f_hedgemaze", "Lost in the Hedge", "thorny-vine", 20, { type: "ctrl", stat: "wit", fx: { stun: 2 }, d: "They turn around and the room isn't there." }) },
        { n: "Walker Between", d: "Half of you is always on the other road.", resist: { phys: 10, magic: 15 }, bonus: { dodge: 6 } },
      ],
    },
  },
  lineages: {
    hoarfrost: { cur: ["word", "ruin"], stat: "wil", pay: ["f_oathbind", "f_iron", "f_cold"] },
    ember: { cur: ["spectacle", "ties"], stat: "cha", pay: ["f_vain", "f_dance", "f_iron"] },
    wildling: { cur: ["wild", "blood"], stat: "spd", pay: ["f_lost", "f_strange", "f_iron"] },
    changeling: { cur: ["veil", "ties"], stat: "wit", pay: ["f_strange", "f_owed", "f_truth"] },
    tidefolk: { cur: ["wild", "appetite"], stat: "cha", pay: ["f_lost", "f_dance", "f_cold"] },
    forgefolk: { cur: ["word", "ward"], stat: "end", pay: ["f_iron", "f_oathbind", "f_truth"] },
  },
  prices: {
    f_iron: { n: "Cold Iron", d: "Iron bites deeper.", weak: { iron: 0.35 } },
    f_vain: { n: "Vanity", d: "You need to be seen and admired. Being ignored hurts.", meter: { pressureDaily: 10 } },
    f_strange: { n: "Too Lovely", d: "Mortals sense you're not quite one of them.", flags: ["uncanny"] },
    f_truth: { n: "No Lie Will Pass", d: "Your tongue won't shape a lie now, and you have to work around it.", mods: { cha: -1 }, skills: { persuasion: -1 } },
    f_owed: { n: "Owing", d: "Every gift you take is a debt, and you feel each one.", meter: { pressureDaily: 8 } },
    f_oathbind: { n: "Bound by Word", d: "Break a bargain and it breaks something in you.", flags: ["oathbound"] },
    f_dance: { n: "Can't Stop the Music", d: "When there's music, you have to move. It's hard to sit still for anything.", mods: { wit: -1 } },
    f_lost: { n: "Hedge-Lost", d: "Sometimes you come home to the wrong year. Someone forgets you.", tie: true },
    f_cold: { n: "Hearthless", d: "Human warmth doesn't reach you the way it used to.", mods: { cha: -1 }, hp: -3 },
  },
  confluences: [
    { id: "f_courtly", a: ["f_glamour", "f_oath"], n: "Courtly Manners", icon: "crown", d: "A smile and a promise, together: nobody refuses you twice.", ability: "f_courtly" },
    { id: "f_wildhunt", a: ["f_hollowroad", "f_revel"], n: "The Rade", icon: "hunting-horn", d: "Your revels move: through the city, down the hidden road, and everyone follows.", grant: p("f_rade", "The Rade", "hunting-horn", 28, { pow: 2, fx: { aoe: true, stun: 0.3 }, loud: 4, d: "Horns, hooves and laughter sweep through." }) },
    { id: "f_fairbargain", a: ["f_oath", "f_hollowroad"], n: "The Fair Bargain", icon: "scales", d: "You can always find a way out of a deal, and a way into one.", skills: { persuasion: 2 }, bonus: { cash: 15 }, meter: { powerDaily: 2 } },
  ],
  abilities: {
    f_throwrevel: {
      n: "Throw a Revel", icon: "party-flags", target: "here", night: true, cur: { spectacle: 2, appetite: 1 },
      d: "Music from nowhere, food that tastes like summer, and everyone here dancing till dawn.",
      cost: { power: 20 }, cd: 5, slots: 2, loud: 2,
      ok: { text: "{place} becomes a party nobody will ever describe right. You drink in every moment of it.", fx: [{ fx: "meter", k: "pressure", v: -25 }, { fx: "meter", k: "power", v: 15 }, { fx: "revealHere" }] },
    },
    f_sideways: {
      n: "Step Sideways", icon: "magic-portal", target: "self", cur: { wild: 1, veil: 1 },
      d: "Turn twice around a lamppost and walk out somewhere else. Nobody follows.",
      cost: { power: 10 }, cd: 2,
      ok: { text: "The street folds. You walk out of a doorway across the city, and nobody saw you go.", fx: [{ fx: "state", k: "quiet", days: 1 }, { fx: "strain", d: "$d", v: -2 }] },
    },
    f_courtly: {
      n: "Courtly Manners", icon: "crown", target: "npc", who: { where: "here", noLeader: true, noBond: true },
      d: "A bow, a compliment, and an offer they'd be foolish to refuse.",
      cost: { power: 20 }, cd: 6, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} accepts, a little dazzled. They'll owe you, and they'll be glad to.", fx: [{ fx: "bind", n: "$t", t: "favor" }, { fx: "opinion", n: "$t", v: 15, note: "Charmed by a stranger" }] },
      fail: { text: "{t} catches the edge under the smile and makes an excuse.", fx: [{ fx: "opinion", n: "$t", v: -6, note: "Something off about that one" }] },
    },
  },
};
