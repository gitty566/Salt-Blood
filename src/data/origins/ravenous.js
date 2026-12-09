// Ravenous: Gorge is the appetite turned outward; Mimic is the hunter that wears its prey.
import { p } from "../kits.js";

export const RAVENOUS = {
  kind: "ravenous",
  paths: [
    {
      id: "r_gorge", n: "Gorge", icon: "shark-jaws", d: "Teeth, hunger and more of both.",
      nodes: [
        { n: "Iron Stomach", d: "You can eat anything.", mods: { end: 1 }, hp: 6 },
        { n: "Wider Jaws", d: "Rend tears deeper.", upgrade: { power: "rend", pow: 0.3, fx: { bleed: 3 } } },
        { n: "Feast on Memory", d: "Eat what the dead remember.", ability: "r_feast" },
        { n: "Devourer", d: "Devour costs less and fills you more.", upgrade: { power: "devour", cost: -6, fx: { gainPressure: -15 } } },
        { n: "Bottomless", d: "You get stronger with every bite.", bonus: { steal: 12, dmg: 10 }, meter: { powerMax: 20 } },
      ],
    },
    {
      id: "r_mimic", n: "Mimic", icon: "double-face-mask", d: "The face of the last person who saw you hungry.",
      nodes: [
        { n: "Good Ears", d: "You can copy any voice.", mods: { cha: 1 }, skills: { stealth: 1 } },
        { n: "Better Mimic", d: "Mimic fools them longer.", upgrade: { power: "mimic", pow: 0.3 } },
        { n: "Wear the Eaten", d: "Put on the face of someone you ate.", ability: "r_wear" },
        { n: "Restraint", d: "The Appetite listens to you, a little.", meter: { pressureDaily: -25, relief: 25 } },
        { n: "Perfect Copy", d: "You're whoever they least expect.", bonus: { dodge: 12, crit: 8 } },
      ],
    },
  ],
  lineages: {
    wendigo: {
      id: "r_wendigo", n: "The Winter Hunger", icon: "frozen-orb", d: "Cold and starving, always.",
      nodes: [
        { n: "Cold Blood", d: "Winter is your home.", resist: { cold: 0.4 }, mods: { end: 1 } },
        { n: "Winter's Voice", d: "Winter Voice calls further.", upgrade: { power: "wintervoice", pow: 0.3 } },
        { n: "Winter Lure", d: "Call someone out into the cold, alone.", ability: "r_winter" },
        { n: "Antlered", d: "Taller, thinner, faster.", mods: { spd: 1 }, bonus: { dodge: 8 } },
        { n: "Eternal Winter", d: "The cold goes with you into every fight.", bonus: { dmgT: { cold: 30 }, dmg: 8 } },
      ],
    },
    rugaru: {
      id: "r_rugaru", n: "The Restraint", icon: "crossed-chains", d: "Hungry, and refusing.",
      nodes: [
        { n: "Discipline", d: "You don't eat people. Mostly.", mods: { wil: 1 }, meter: { pressureDaily: -10 } },
        { n: "Firm Grip", d: "Hold Down holds tighter.", upgrade: { power: "holddown", pow: 0.3 } },
        { n: "Hold the Line", d: "Bind the hunger for a week.", ability: "r_hold" },
        { n: "Clean Living", d: "The hunger eases when you feed it right.", meter: { relief: 35 } },
        { n: "Master of Appetite", d: "When you finally let go, it's on purpose.", bonus: { dmg: 15 }, hp: 12 },
      ],
    },
    ghoul: {
      id: "r_ghoul", n: "The Graveyard", icon: "tombstone", d: "Eaters of the dead, traders in bodies.",
      nodes: [
        { n: "Gravedigger", d: "You know where everyone's buried.", skills: { streetwise: 1, medicine: 1 } },
        { n: "Many Faces", d: "Wear Face holds longer.", upgrade: { power: "wearface", cost: -6 } },
        { n: "Grave Trade", d: "Bodies are worth money, to the right people.", ability: "r_grave" },
        { n: "Charnel Body", d: "Death doesn't sit badly with you.", resist: { graveblood: 0.4 }, hp: 10 },
        { n: "King of the Graveyard", d: "The dead and the dealers both know your name.", bonus: { cash: 20 }, meter: { powerMax: 20 } },
      ],
    },
    abyssal: {
      id: "r_abyssal", n: "The Deep Hunger", icon: "tentacle-strike", d: "Something from the bottom of the sea, wearing a person.",
      nodes: [
        { n: "Deep Lungs", d: "Breath doesn't matter.", resist: { brine: 0.4 }, hp: 6 },
        { n: "Bigger Jaws", d: "Jaws bite harder.", upgrade: { power: "jaws", pow: 0.4 } },
        { n: "Call the Tide", d: "The deep comes up to fight beside you.", ability: "r_tide" },
        { n: "Pressure", d: "You've lived where nothing else can.", def: 2, hp: 10 },
        { n: "Leviathan", d: "Something enormous, in a person-shaped space.", grant: p("leviathan", "Leviathan", "tentacle-strike", 35, { type: "atk", pow: 2.4, dmg: "brine", fx: { aoe: true, steal: 0.2 }, d: "For a moment you're the size you really are." }) },
      ],
    },
  },
  abilities: {
    r_stalk: {
      n: "Stalk", icon: "footprint", start: true, target: "find", who: { where: "district", noLeader: true, notKind: ["ravenous"] },
      d: "Follow someone through the district. Learn their routine. Next time, you'll be ready.",
      cost: {}, cd: 1, slots: 2, check: { stat: "spd", skill: "stealth", dc: 10 },
      ok: { text: "You follow {t} all evening. They never once look back.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 25, days: 3 }, { fx: "meter", k: "pressure", v: 4 }] },
      fail: { text: "{t} turns around at the wrong moment and stares right at you.", fx: [{ fx: "opinion", n: "$t", v: -10, note: "Followed them" }] },
    },
    r_feast: {
      n: "Feast on Memory", icon: "shark-jaws", target: "find", who: { where: "city", status: "dead", within: 30 },
      d: "Find a fresh grave. What they knew becomes what you know.",
      cost: {}, cd: 3, slots: 2, night: true, loud: 1,
      ok: { text: "{t} tastes of fear and secrets. Afterwards you know everything {t.fac} were planning.", fx: [{ fx: "learnOps", f: "$t.fac" }, { fx: "accuse", n: "$t" }, { fx: "meter", k: "pressure", v: -20 }, { fx: "meter", k: "power", v: 15 }] },
    },
    r_wear: {
      n: "Wear the Eaten", icon: "double-face-mask", target: "self", req: [{ q: "tally", k: "feeds", gte: 1 }], why: "You haven't eaten anyone yet.",
      d: "Wear someone you ate. For a few days, your enemies look right through you.",
      cost: { power: 20 }, cd: 6,
      ok: { text: "You put them on like a coat. Even their mother would wave.", fx: [{ fx: "state", k: "glamoured", days: 4 }, { fx: "checkBonus", v: 3 }] },
    },
    r_winter: {
      n: "Winter Lure", icon: "frozen-orb", lineage: "wendigo", target: "find", who: { where: "city", noLeader: true, notKind: ["ravenous"], opinion: { lte: 0 } },
      d: "Call someone out into the cold in a voice they trust.",
      cost: { power: 25 }, cd: 7, night: true, check: { stat: "cha", skill: "stealth", dc: 11, vsRank: true },
      ok: { text: "{t} hears their mother calling from the trees, and goes.", fx: [{ fx: "edge", v: 30, days: 1 }], fight: "{t} realizes too late it isn't their mother." },
      fail: { text: "{t} hears it and turns the lights on.", fx: [] },
    },
    r_hold: {
      n: "Hold the Line", icon: "crossed-chains", lineage: "rugaru", target: "self",
      d: "An old restraint rite. For a week, the Appetite stays where you put it.",
      cost: { power: 15 }, cd: 10, slots: 2,
      ok: { text: "You burn the herbs and say the words. The hunger lies down.", fx: [{ fx: "state", k: "skipErupt", days: 7 }, { fx: "meter", k: "moral", v: 3 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    r_grave: {
      n: "Grave Trade", icon: "tombstone", lineage: "ghoul", target: "self", night: true,
      d: "A body, a buyer, no questions.",
      cost: {}, cd: 5, slots: 3, check: { stat: "wit", skill: "streetwise", dc: 10 },
      ok: { text: "You get paid, you get fed, and somebody gets a body nobody will miss.", fx: [{ fx: "money", v: 90 }, { fx: "meter", k: "pressure", v: -15 }] },
      fail: { text: "The buyer doesn't show. You eat the profits.", fx: [{ fx: "meter", k: "pressure", v: -10 }] },
    },
    r_tide: {
      n: "Call the Tide", icon: "big-wave", lineage: "abyssal", target: "self",
      d: "Call up the deep. The next fight floods.",
      cost: { power: 30 }, cd: 5, loud: 4,
      ok: { text: "Water comes up through the drains, black and cold. Things move in it.", fx: [{ fx: "edge", v: 40, days: 2 }] },
    },
  },
};
