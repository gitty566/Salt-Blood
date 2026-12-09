// Ravenous: Gorge and Mimic (the old paths), plus the Larder and Old Teeth.
import { p } from "../kits.js";

export const RAVENOUS_B = {
  kind: "ravenous",
  paths: {
    r_gorge: { cur: ["appetite", "blood"], stat: "end", pay: ["r_hunger", "r_fire", "r_gaunt"] },
    r_mimic: { cur: ["veil", "lore"], stat: "wit", pay: ["r_echoes", "r_wrong", "r_kin"] },
  },
  aspects: {
    r_larder: {
      n: "The Larder", icon: "meat", cur: ["appetite", "veil"], stat: "wit", pay: ["r_hunger", "r_hunted", "r_wrong"],
      d: "A careful hunger plans ahead. You keep things for later.",
      steps: [
        { n: "Waste Nothing", d: "Every scrap feeds you a little more.", meter: { relief: 15 }, skills: { stealth: 1 } },
        { n: "Stock the Larder", d: "Someone who won't be missed, put somewhere nobody looks.", ability: "r_stock" },
        { n: "Fat Season", d: "A full larder keeps the hunger quiet.", meter: { pressureDaily: -12 }, hp: 6 },
        { n: "Never Hungry Again", d: "You've learned to live on almost nothing, and wait.", hp: 10, meter: { powerDaily: 3 } },
      ],
    },
    r_oldteeth: {
      n: "Old Teeth", icon: "bestial-fangs", cur: ["wild", "ruin"], stat: "str", pay: ["r_gaunt", "r_fire", "r_hunted"],
      d: "There's something very old in you. It remembers when people were prey.",
      steps: [
        { n: "Bone-Crusher", d: "Your jaw does what tools can't.", bonus: { dmg: 0.08 }, mods: { str: 1 } },
        { n: "The Old Fear", d: "Let them feel what their ancestors felt in the dark.", ability: "r_oldfear" },
        { n: "Gristle", d: "Your hide thickens. Blades turn.", def: 2, resist: { phys: 12 } },
        { n: "Swallow Whole", d: "Something gets in your mouth and doesn't come out.", grant: p("r_swallow", "Swallow Whole", "worm-mouth", 30, { stat: "str", pow: 3, fx: { exec: 0.25, gainPower: 15 }, loud: 4, d: "Your jaw unhinges. It's over quickly." }) },
      ],
    },
  },
  lineages: {
    wendigo: { cur: ["wild", "appetite"], stat: "end", pay: ["r_gaunt", "r_fire", "r_hunger"] },
    rugaru: { cur: ["ward", "ties"], stat: "wil", pay: ["r_hunger", "r_kin", "r_wrong"] },
    ghoul: { cur: ["veil", "lore"], stat: "wit", pay: ["r_echoes", "r_wrong", "r_fire"] },
    abyssal: { cur: ["appetite", "ruin"], stat: "str", pay: ["r_hunted", "r_hunger", "r_gaunt"] },
  },
  prices: {
    r_fire: { n: "Tinder-Dry", d: "Fire takes you faster now.", weak: { fire: 0.35 } },
    r_hunger: { n: "Bottomless", d: "You're hungry sooner, and hungrier.", meter: { pressureDaily: 15 } },
    r_gaunt: { n: "Gaunt", d: "You're thinner every week, however much you eat. People stare.", mods: { cha: -1 }, hp: -3 },
    r_echoes: { n: "Echoes", d: "The ones you ate talk in your head sometimes.", mods: { wil: -1 }, weak: { psychic: 0.2 } },
    r_wrong: { n: "Something Wrong", d: "People sense the predator in you before they know why.", flags: ["uncanny"] },
    r_hunted: { n: "Missing Posters", d: "Someone's started counting the missing, and noticing a pattern.", flags: ["hunted"] },
    r_kin: { n: "Never Around Family", d: "You stop visiting people you love. It's safer for them.", tie: true },
    r_edge: { n: "Feeding Frenzy", d: "The frenzy comes sooner.", meter: { erupt: 8 } },
  },
  confluences: [
    { id: "r_perfecthunter", a: ["r_gorge", "r_mimic"], n: "Wolf in the Fold", icon: "double-face-mask", d: "Wear the face of someone they trust, and lead them away.", ability: "r_fold" },
    { id: "r_apex", a: ["r_gorge", "r_oldteeth"], n: "The Apex", icon: "skull-sabertooth", d: "Nothing in this city is above you on the food chain.", bonus: { dmg: 0.12, crit: 5, vs: { werewolf: 0.15, mortal: 0.1 } }, hp: 8 },
    { id: "r_pantry", a: ["r_larder", "r_mimic"], n: "Nobody Misses Them", d: "You eat the ones nobody would notice, and you wear their lives for a while.", icon: "id-card", meter: { relief: 20 }, skills: { streetwise: 2, stealth: 1 } },
  ],
  abilities: {
    r_stock: {
      n: "Stock the Larder", icon: "meat", target: "npc", who: { where: "here", kind: ["mortal"], noLeader: true }, night: true, cur: { appetite: 2, veil: 1 },
      d: "Someone nobody will miss, kept somewhere nobody looks. For later.",
      cost: { power: 10, moral: -3 }, cd: 6, slots: 2, check: { stat: "spd", skill: "stealth", dc: 12, vsRank: true },
      ok: { text: "{t} doesn't come home tonight. You know exactly where they are.", fx: [{ fx: "kill", n: "$t", cause: "went missing and was never found", by: "you" }, { fx: "meter", k: "pressure", v: -40 }, { fx: "meter", k: "power", v: 20 }] },
      fail: { text: "{t} slips away before you can close in, and now they're scared.", fx: [{ fx: "opinion", n: "$t", v: -20, note: "Something followed them home" }, { fx: "strain", d: "$d", v: 3 }], fight: "{t} won't go quietly." },
    },
    r_oldfear: {
      n: "The Old Fear", icon: "terror", target: "here", night: true, loud: 2, cur: { wild: 1, ruin: 1 },
      d: "Let everyone here feel, for a moment, what it was like to be prey.",
      cost: { power: 15 }, cd: 4,
      ok: { text: "Every hair in {place} stands up at once. People leave without finishing their drinks.", fx: [{ fx: "district", k: "danger", v: 4 }, { fx: "edge", v: 25, days: 2 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    r_fold: {
      n: "Wolf in the Fold", icon: "double-face-mask", target: "npc", who: { where: "here", kind: ["mortal"], noLeader: true },
      d: "Wear a friend's face, and ask them to take a walk.",
      cost: { power: 20 }, cd: 6, night: true, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} smiles at the face you're wearing and follows you out. You eat well tonight.", fx: [{ fx: "meter", k: "pressure", v: -30 }, { fx: "meter", k: "power", v: 15 }, { fx: "wound", n: "$t", days: 8 }, { fx: "meter", k: "moral", v: -2 }] },
      fail: { text: "{t} squints at you. Something's off about their friend tonight.", fx: [{ fx: "opinion", n: "$t", v: -12, note: "A friend who wasn't" }] },
    },
  },
};
