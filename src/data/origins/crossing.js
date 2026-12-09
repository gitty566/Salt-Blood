// Crossing: two natures in one body. You grow one kind Aspect from each parent
// (see play/becoming.js aspectsFor) and an Aspect of your own about holding them together.
import { p } from "../kits.js";

export const CROSSING = {
  kind: "crossing",
  paths: [],
  lineages: {
    bloodmoon: {
      id: "x_bloodmoon", n: "Blood and Moon", icon: "evil-moon", d: "Vampire and wolf, at war in one skin.",
      nodes: [
        { n: "Both Hungers", d: "Twice the appetite, twice the strength.", mods: { str: 1 }, hp: 6 },
        { n: "Sharper Moonfang", d: "Moonfang bites deeper.", upgrade: { power: "moonfang", pow: 0.3, fx: { steal: 0.3 } } },
        { n: "Blood-Moon Frenzy", d: "Let both of them out at once.", ability: "x_frenzy" },
        { n: "Uneasy Truce", d: "The two halves stop fighting each other.", meter: { pressureDaily: -25, relief: 25 } },
        { n: "Apex of Both", d: "Nothing alive is built like you.", bonus: { dmg: 15, steal: 8 }, hp: 10 },
      ],
    },
    hexblood: {
      id: "x_hexblood", n: "The Hex", icon: "pentacle", d: "Witch and vampire, spells written in blood.",
      nodes: [
        { n: "Blood Ink", d: "Your spells feed on what you drink.", mods: { wil: 1 }, skills: { occult: 1 } },
        { n: "Deeper Drain", d: "Hex Drain drinks deeper.", upgrade: { power: "hexdrain", pow: 0.3 } },
        { n: "Blood-Hex", d: "Curse someone with their own blood.", ability: "x_hex" },
        { n: "Balanced", d: "Craft and blood stop competing.", meter: { pressureDaily: -20, powerMax: 20 } },
        { n: "Sanguine Witch", d: "Every spell drinks.", bonus: { steal: 10, dmgT: { magic: 20 } } },
      ],
    },
    wolfwitch: {
      id: "x_wolfwitch", n: "The Moon Circle", icon: "moon", d: "Witch and wolf, magic in the howl.",
      nodes: [
        { n: "Moon-Witch", d: "The moon is your altar.", skills: { ritual: 1 }, mods: { wil: 1 } },
        { n: "Brighter Moonspell", d: "Moonspell burns brighter.", upgrade: { power: "moonspell", pow: 0.3 } },
        { n: "Moon Circle", d: "Ward and claim a district in one rite.", ability: "x_circle" },
        { n: "Lunar Balance", d: "Both natures follow the same moon.", meter: { pressureDaily: -20 }, flags: ["anchored"] },
        { n: "Howling Craft", d: "Your spells howl.", bonus: { dmg: 12, dmgT: { magic: 15, moonbite: 15 } } },
      ],
    },
    triune: {
      id: "x_triune", n: "Three in One", icon: "heavy-thorny-triskelion", d: "Three natures, and somehow a single person.",
      nodes: [
        { n: "Three Minds", d: "You see every problem three ways.", mods: { wit: 1 }, skills: { lore: 1 } },
        { n: "Trinity", d: "Trinity strikes from three sides.", upgrade: { power: "trinity", pow: 0.3 } },
        { n: "Three-in-One", d: "Pull all three together for one moment of perfect focus.", ability: "x_three" },
        { n: "Stable", d: "Three legs stand steadier than two.", meter: { pressureDaily: -25, relief: 20 } },
        { n: "Whole", d: "You're finally all of yourself.", hp: 15, bonus: { dmg: 10, dodge: 6 } },
      ],
    },
    chimera: {
      id: "x_chimera", n: "Every Part", icon: "triple-claws", d: "Built from pieces, and every piece is useful.",
      nodes: [
        { n: "Spare Parts", d: "Extra muscle from somewhere.", mods: { str: 1 }, hp: 8 },
        { n: "Every Part Fights", d: "Every Part hits harder.", upgrade: { power: "everypart", pow: 0.3 } },
        { n: "Borrow a Shape", d: "Become something else for a few days.", ability: "x_borrow" },
        { n: "Adaptive", d: "Whatever hurts you, you grow a defence against.", resist: { phys: 0.1, fire: 0.15, cold: 0.15 }, def: 1 },
        { n: "Masterwork", d: "The best of everything.", bonus: { dmg: 12, crit: 6, dodge: 6 } },
      ],
    },
  },
  abilities: {
    x_stabilize: {
      n: "Stabilize", icon: "yin-yang", start: true, target: "self",
      d: "Sit with both of your natures until they stop fighting.",
      cost: {}, cd: 2, slots: 2,
      ok: { text: "An hour of breathing, and the two halves of you settle into an uneasy quiet.", fx: [{ fx: "meter", k: "pressure", v: -20 }, { fx: "meter", k: "moral", v: 1 }] },
    },
    x_frenzy: {
      n: "Blood-Moon Frenzy", icon: "evil-moon", lineage: "bloodmoon", target: "self", night: true,
      d: "Let both monsters out for the next fight. They'll be hard to put back.",
      cost: { power: 20 }, cd: 4, loud: 3,
      ok: { text: "Teeth and claws and hunger. You'll be glad you're on your side.", fx: [{ fx: "edge", v: 45, days: 1 }, { fx: "meter", k: "pressure", v: 15 }] },
    },
    x_hex: {
      n: "Blood-Hex", icon: "pentacle", lineage: "hexblood", target: "npc", who: { where: "here" },
      d: "A drop of their blood and a word. They'll be sick for days.",
      cost: { power: 25 }, cd: 5, check: { stat: "wil", skill: "occult", dc: 11, vsMight: true },
      ok: { text: "{t} pales and staggers out, coughing.", fx: [{ fx: "wound", n: "$t", days: 6 }, { fx: "opinion", n: "$t", v: -25, note: "Cursed" }, { fx: "meter", k: "power", v: 10 }] },
      fail: { text: "{t} feels the hex land, and throws it back.", fx: [{ fx: "hp", v: -8 }], fight: "{t} knows who cursed them." },
    },
    x_circle: {
      n: "Moon Circle", icon: "moon", lineage: "wolfwitch", target: "self", night: true, req: [{ q: "mark", t: "ward", none: true }], why: "Already warded.",
      d: "A circle under the moon. Ward the district and claim it at once.",
      cost: { power: 30 }, cd: 10, slots: 2,
      ok: { text: "You dance the circle under the moon until {d} hums.", fx: [{ fx: "mark", t: "ward", days: 10 }, { fx: "mark", t: "territory", days: 10 }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    x_three: {
      n: "Three-in-One", icon: "heavy-thorny-triskelion", lineage: "triune", target: "self",
      d: "Pull all three together. Your next attempt, and your next fight, go better.",
      cost: { power: 20 }, cd: 3,
      ok: { text: "For a moment, all three of you want the same thing.", fx: [{ fx: "checkBonus", v: 6 }, { fx: "edge", v: 20, days: 2 }] },
    },
    x_borrow: {
      n: "Borrow a Shape", icon: "triple-claws", lineage: "chimera", target: "self",
      d: "Rearrange yourself. Nobody hunting you knows the new shape.",
      cost: { power: 20 }, cd: 6,
      ok: { text: "Bones slide, skin reknits. Someone new looks back from the mirror.", fx: [{ fx: "state", k: "glamoured", days: 3 }, { fx: "edge", v: 15, days: 3 }] },
    },
  },
};
