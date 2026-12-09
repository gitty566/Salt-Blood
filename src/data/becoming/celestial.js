// Celestial: Sword and Shepherd (the old paths), plus the Witness and the Burning Halo.
import { p } from "../kits.js";

export const CELESTIAL_B = {
  kind: "celestial",
  paths: {
    c_sword: { cur: ["blood", "ward"], stat: "str", pay: ["c_ruin", "c_orders", "c_bright"] },
    c_shepherd: { cur: ["ward", "ties"], stat: "wil", pay: ["c_burden", "c_choir", "c_distant"] },
  },
  aspects: {
    c_witness: {
      n: "The Witness", icon: "eye-of-horus", cur: ["lore", "veil"], stat: "wit", pay: ["c_distant", "c_burden", "c_truth"],
      d: "You were made to see, and to remember what you saw.",
      steps: [
        { n: "Clear Sight", d: "Lies look different to you now: duller, heavier.", skills: { investigation: 1, occult: 1 } },
        { n: "Testimony", d: "Ask a place what happened in it, and it tells you.", ability: "c_testimony" },
        { n: "The Record", d: "Nothing you've seen can be taken from you.", resist: { psychic: 30 }, mods: { wil: 1 } },
        { n: "Book of Deeds", d: "You read the whole weight of a soul at a glance.", ability: "c_bookofdeeds", bonus: { crit: 5 } },
      ],
    },
    c_halo: {
      n: "The Burning Halo", icon: "spiked-halo", cur: ["spectacle", "ward"], stat: "cha", pay: ["c_bright", "c_choir", "c_orders"],
      d: "There's a light in you that wants out.",
      steps: [
        { n: "Glow", d: "In a dark room, people drift toward you.", mods: { cha: 1 }, skills: { persuasion: 1 } },
        { n: "Sanctuary", d: "Light a place with your presence and nothing foul can rest there.", ability: "c_sanctuary" },
        { n: "Blinding", d: "For one breath, you shine.", grant: p("c_blind", "Blinding", "sun-radiations", 18, { type: "ctrl", stat: "cha", fx: { stun: 2, aoe: true }, loud: 3, d: "Nobody can look straight at you." }) },
        { n: "Corona", d: "The light is armour now, and it burns whoever touches it.", def: 2, resist: { ruin: 25, fire: 20 }, bonus: { dmgT: { holy: 0.2 } } },
      ],
    },
  },
  lineages: {
    host: { cur: ["blood", "spectacle"], stat: "str", pay: ["c_orders", "c_ruin", "c_bright"] },
    nephilim: { cur: ["ties", "appetite"], stat: "end", pay: ["c_kin", "c_bright", "c_burden"] },
    psychopomp: { cur: ["lore", "ward"], stat: "wil", pay: ["c_distant", "c_choir", "c_truth"] },
  },
  prices: {
    c_ruin: { n: "Fragile Grace", d: "The things that unmake are better at unmaking you.", weak: { ruin: 0.3 } },
    c_choir: { n: "Called Home", d: "The voices above can hurt you more easily now.", weak: { choir: 0.35 } },
    c_orders: { n: "Under Orders", d: "Your word binds you as tightly as any command from above.", flags: ["oathbound"] },
    c_bright: { n: "Too Bright", d: "You glow when you're upset. Mortals see more than they should.", flags: ["seenTrue"] },
    c_burden: { n: "Every Sorrow", d: "You feel the pain around you, all of it, all the time.", meter: { pressureDaily: 12 } },
    c_distant: { n: "Above It All", d: "Small human things stop mattering to you, and people feel it.", flags: ["uncanny"] },
    c_truth: { n: "Cannot Deceive", d: "Your mouth won't shape a falsehood.", skills: { persuasion: -1, stealth: -1 } },
    c_kin: { n: "Halfway Gone", d: "Someone mortal you loved can't follow where you're going.", tie: true },
  },
  confluences: [
    { id: "c_flamingsword", a: ["c_sword", "c_halo"], n: "Wrath of Heaven", icon: "winged-sword", d: "Your blade and your light are the same thing now.", grant: p("c_wrath", "Wrath of Heaven", "winged-sword", 30, { stat: "str", pow: 2.8, dmg: "holy", fx: { pierce: true, burn: 2 }, loud: 5, d: "It falls like a judgment." }) },
    { id: "c_goodshepherd", a: ["c_shepherd", "c_witness"], n: "Known by Name", icon: "kneeling", d: "You know every one of your flock, and they know you.", ability: "c_knownbyname" },
    { id: "c_judgment", a: ["c_sword", "c_witness"], n: "The Verdict", icon: "scales", d: "You see the sin before you strike it.", bonus: { crit: 8, vs: { infernal: 0.2, dead: 0.15 } }, skills: { investigation: 1 } },
  ],
  abilities: {
    c_testimony: {
      n: "Testimony", icon: "eye-of-horus", target: "here", cur: { lore: 2, ward: 1 },
      d: "Stand still and let the place tell you what it saw.",
      cost: { power: 12 }, cd: 3, check: { stat: "wil", skill: "occult", dc: 10 },
      ok: { text: "{place} remembers, and shows you. Every face that passed through.", fx: [{ fx: "revealHere" }, { fx: "checkBonus", v: 4 }] },
      fail: { text: "{place} has seen too much. It won't talk.", fx: [] },
    },
    c_bookofdeeds: {
      n: "Book of Deeds", icon: "open-book", target: "npc", who: { where: "here" },
      d: "Read everything they've ever done, good and ill, in one look.",
      cost: { power: 18 }, cd: 4,
      ok: { text: "{t}'s whole life falls open in front of you. You know them better than they do.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 20, days: 2 }] },
    },
    c_sanctuary: {
      n: "Sanctuary", icon: "church", target: "here", cur: { ward: 2, spectacle: 1 },
      d: "Bless a place. While it holds, nothing foul can rest there.",
      cost: { power: 20 }, cd: 7,
      ok: { text: "The air in {d} goes clean and still, like a church at dawn.", fx: [{ fx: "mark", t: "ward", days: 21 }, { fx: "slowThreats", v: 5 }, { fx: "meter", k: "moral", v: 2 }] },
    },
    c_knownbyname: {
      n: "Known by Name", icon: "kneeling", target: "npc", who: { where: "here", kind: ["mortal"], noBond: true, noLeader: true, opinion: { gte: 15 } },
      d: "Call them by their true name, gently. They'll follow you after that.",
      cost: { power: 20 }, cd: 8, check: { stat: "cha", skill: "persuasion", dc: 10, vsRank: true },
      ok: { text: "{t} hears their name the way nobody has ever said it, and weeps a little, and stays.", fx: [{ fx: "bind", n: "$t", t: "follower" }, { fx: "opinion", n: "$t", v: 15, note: "Known by name" }, { fx: "meter", k: "moral", v: 1 }] },
      fail: { text: "{t} isn't ready to be known.", fx: [{ fx: "opinion", n: "$t", v: -3 }] },
    },
  },
};
