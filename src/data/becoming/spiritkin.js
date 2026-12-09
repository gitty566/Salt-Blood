// Spirit-kin: Essence and Trickery (the old paths), plus the Lantern Road and the Offering Bowl.
import { p } from "../kits.js";

export const SPIRITKIN_B = {
  kind: "spiritkin",
  paths: {
    k_essence: { cur: ["ties", "ward"], stat: "wil", pay: ["k_iron", "k_forgot", "k_bowl"] },
    k_trickery: { cur: ["word", "veil"], stat: "spd", pay: ["k_mischief", "k_holy", "k_strange"] },
  },
  aspects: {
    k_lanternroad: {
      n: "The Lantern Road", icon: "lantern", cur: ["wild", "lore"], stat: "wit", pay: ["k_strange", "k_drift", "k_iron"],
      d: "Lights in the marsh, lights in the alley. They lead somewhere, if you know how to follow.",
      steps: [
        { n: "Foxfire Eyes", d: "You see the little lights nobody else does.", skills: { occult: 1, investigation: 1 } },
        { n: "Follow the Lights", d: "Set a lantern-light loose and follow it to whatever's hidden.", ability: "k_followlights" },
        { n: "Will-o'-the-Wisp", d: "Lights dance around you in a fight, and enemies swing at the wrong one.", bonus: { dodge: 10 }, grant: p("k_wisps", "Wisp Dance", "spark-spirit", 14, { type: "buff", fx: { dodge: 0.25, turns: 3 }, d: "Which light is you?" }) },
        { n: "Keeper of the Road", d: "Every hidden path in the city opens to you.", mods: { wit: 1 }, resist: { magic: 15 }, meter: { powerDaily: 2 } },
      ],
    },
    k_bowl: {
      n: "The Offering Bowl", icon: "star-altar", cur: ["ties", "spectacle"], stat: "cha", pay: ["k_bowl", "k_forgot", "k_mischief"],
      d: "Rice, sake, a coin, a candle. Small gifts, given often, make a spirit strong.",
      steps: [
        { n: "Small Gifts", d: "Every kindness left for you feeds you a little.", meter: { powerDaily: 2 }, skills: { persuasion: 1 } },
        { n: "Answer an Offering", d: "Someone left you something. Give them a small miracle in return.", ability: "k_answer" },
        { n: "Household God", d: "Homes that honour you are safer, luckier, warmer.", hp: 8, bonus: { cash: 10 } },
        { n: "Festival", d: "Once a year, the whole city remembers you.", grant: p("k_festival", "Festival Lights", "party-flags", 26, { type: "heal", pow: 0.4, fx: { aoe: true }, loud: 3, d: "Lanterns rise, and everyone who loves you is lifted." }), mods: { cha: 1 } },
      ],
    },
  },
  lineages: {
    fox: { cur: ["word", "veil"], stat: "spd", pay: ["k_mischief", "k_iron", "k_strange"] },
    tulpa: { cur: ["ties", "spectacle"], stat: "cha", pay: ["k_forgot", "k_drift", "k_bowl"] },
    djinn: { cur: ["word", "appetite"], stat: "wil", pay: ["k_holy", "k_oath", "k_iron"] },
  },
  prices: {
    k_iron: { n: "Iron-Shy", d: "Iron stings more than it did.", weak: { iron: 0.3 } },
    k_holy: { n: "Unwelcome", d: "Holy ground and holy things push you out harder.", weak: { holy: 0.3 } },
    k_forgot: { n: "Easily Forgotten", d: "If people stop thinking of you, you start to thin.", meter: { pressureDaily: 10 } },
    k_bowl: { n: "Owed Offerings", d: "You need gifts now. Without them, you weaken.", flags: ["homebound"] },
    k_mischief: { n: "Can't Help It", d: "The trickster in you plays pranks you didn't decide on.", meter: { erupt: 8 } },
    k_strange: { n: "Otherworldly", d: "You flicker at the edges. People feel it.", flags: ["uncanny"] },
    k_drift: { n: "Drifting", d: "You lose hours, days, people.", tie: true },
    k_oath: { n: "Bound by the Wish", d: "Promises hold you like a lamp holds smoke.", flags: ["oathbound"] },
  },
  confluences: [
    { id: "k_ninetails", a: ["k_essence", "k_trickery"], n: "Nine Tails", icon: "fox-tail", d: "You've lived long enough to be clever and strong both.", grant: p("k_ninetail", "Nine Tails", "fox-tail", 28, { stat: "wil", pow: 2.4, dmg: "magic", fx: { multi: 3 }, d: "Every tail strikes at once." }), mods: { wil: 1 } },
    { id: "k_shrinepath", a: ["k_bowl", "k_lanternroad"], n: "The Shrine Road", icon: "lantern", d: "Every shrine in the city is a door, and they all open for you.", ability: "k_shrineroad" },
    { id: "k_luckyspirit", a: ["k_trickery", "k_bowl"], n: "Lucky", icon: "rolling-dices", d: "Fortune favours the ones who give you gifts, and you.", bonus: { crit: 6, cash: 15 }, skills: { streetwise: 1 } },
  ],
  abilities: {
    k_followlights: {
      n: "Follow the Lights", icon: "lantern", target: "here", night: true, cur: { wild: 1, lore: 2 },
      d: "Loose a little light and follow it to whatever this place is hiding.",
      cost: { power: 12 }, cd: 3,
      ok: { text: "The light bobs through {place} and stops where the secret is. Of course.", fx: [{ fx: "revealHere" }, { fx: "checkBonus", v: 4 }] },
    },
    k_answer: {
      n: "Answer an Offering", icon: "star-altar", target: "npc", who: { where: "here", kind: ["mortal"], opinion: { gte: 0 } }, cur: { ties: 2, ward: 1 },
      d: "Someone left you a gift. Give them a small, lovely miracle.",
      cost: { power: 15 }, cd: 3,
      ok: { text: "{t} finds the lost ring, makes the bus, gets the call back. They smile at nothing, and thank you.", fx: [{ fx: "opinion", n: "$t", v: 15, note: "A small miracle" }, { fx: "meter", k: "power", v: 8 }, { fx: "meter", k: "moral", v: 1 }] },
    },
    k_shrineroad: {
      n: "The Shrine Road", icon: "lantern", target: "self",
      d: "Step into one shrine and out of another, anywhere in the city.",
      cost: { power: 15 }, cd: 4,
      ok: { text: "Incense, a bell, and you're across town before the smoke settles.", fx: [{ fx: "state", k: "quiet", days: 2 }, { fx: "meter", k: "power", v: 10 }] },
    },
  },
};
