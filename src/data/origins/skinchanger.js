// Skinchanger: Faces is the skin you borrow; Beast is the one underneath all of them.
import { p } from "../kits.js";

export const SKINCHANGER = {
  kind: "skinchanger",
  paths: [
    {
      id: "s_faces", n: "Faces", icon: "domino-mask", d: "Other people's faces, and other people's lives.",
      nodes: [
        { n: "Good Mimic", d: "Voices, walks, little habits.", mods: { cha: 1 }, skills: { persuasion: 1 } },
        { n: "Better Borrowing", d: "Borrow holds longer.", upgrade: { power: "borrow", pow: 0.3, cost: -4 } },
        { n: "Take a Face", d: "Become someone who matters for a while.", ability: "s_face" },
        { n: "Strong Self", d: "You always find your way back to your own face.", meter: { pressureDaily: -25, relief: 25 } },
        { n: "Thousand Faces", d: "You're never where they aimed.", bonus: { dodge: 12 }, grant: p("facesteal", "Face Swap", "body-swapping", 20, { type: "ctrl", pow: 1.6, stat: "cha", fx: { stun: 2, not: ["construct", "spirit"] }, d: "For a moment they see their own face looking back." }) },
      ],
    },
    {
      id: "s_beast", n: "Beast", icon: "beast-eye", d: "The animal under all the skins.",
      nodes: [
        { n: "Animal Strength", d: "Something bigger lives in you.", mods: { str: 1 }, hp: 6 },
        { n: "Sharper Strike", d: "Shiftstrike hits harder.", upgrade: { power: "shiftstrike", pow: 0.3 } },
        { n: "True Face", d: "Show them what you really are.", ability: "s_trueface" },
        { n: "Half-Form Mastery", d: "Half-Form costs less and lasts longer.", upgrade: { power: "halfform", cost: -8, pow: 0.2 } },
        { n: "Apex Shape", d: "Whatever shape you're in, you're the strongest thing in the room.", bonus: { dmg: 15, crit: 6 }, hp: 10 },
      ],
    },
  ],
  lineages: {
    skinshedder: {
      id: "s_skinshedder", n: "The Shed Skin", icon: "snake-bite", d: "When it goes wrong, you leave your skin behind.",
      nodes: [
        { n: "Slippery", d: "Hard to hold.", mods: { spd: 1 }, bonus: { dodge: 6 } },
        { n: "Quicker Shed", d: "Shedding costs less.", upgrade: { power: "shedding", cost: -6 } },
        { n: "Shed and Run", d: "Leave this face behind. Nobody hunting you will know the new one.", ability: "s_shed" },
        { n: "New Skin", d: "Every shed heals you.", bonus: { heal: 25 }, hp: 8 },
        { n: "Ouroboros", d: "Every ending is a beginning.", flags: ["secondlife"], mods: { end: 1 } },
      ],
    },
    woken: {
      id: "s_woken", n: "The Woken", icon: "eye-target", d: "Old blood, woken late, and the council of your own kind.",
      nodes: [
        { n: "Old Blood", d: "Your ancestors are in there somewhere.", mods: { wil: 1 }, skills: { lore: 1 } },
        { n: "Fully Awake", d: "Wake costs less.", upgrade: { power: "wake", cost: -6, pow: 0.2 } },
        { n: "Woken Council", d: "Sit with your own kind and remember who you are.", ability: "s_council" },
        { n: "Rooted", d: "Your own face is easy to find.", meter: { pressureDaily: -20 }, mods: { cha: 1 } },
        { n: "Elder", d: "The council listens when you speak.", hp: 12, bonus: { def: 1, xp: 10 } },
      ],
    },
    venomkin: {
      id: "s_venomkin", n: "The Venom", icon: "snake-bite", d: "Cold-blooded and patient, with a bite that stops hearts.",
      nodes: [
        { n: "Cold-Blooded", d: "Calm, always.", mods: { wil: 1 }, bonus: { dodge: 5 } },
        { n: "Stronger Venom", d: "Paralytic lasts longer.", upgrade: { power: "paralytic", pow: 0.2, fx: { stun: 3 } } },
        { n: "Paralytic Bite", d: "Take someone down, quietly, and alive.", ability: "s_paralytic" },
        { n: "Scales", d: "Hard to cut.", def: 2, resist: { phys: 0.1 } },
        { n: "Lethal Dose", d: "Your bite kills.", bonus: { crit: 10, dmg: 12 } },
      ],
    },
  },
  abilities: {
    s_animal: {
      n: "Animal Shape", icon: "fox-head", start: true, target: "here",
      d: "Become a cat, a crow or a rat. Watch the room. Nobody suspects an animal.",
      cost: { power: 10 }, cd: 1,
      ok: { text: "From the windowsill you watch everyone in the room, and learn what they are.", fx: [{ fx: "revealHere" }, { fx: "state", k: "quiet", days: 1 }] },
    },
    s_face: {
      n: "Take a Face", icon: "domino-mask", target: "npc", who: { where: "here", rank: { gte: 1 }, notKind: ["skinchanger"] },
      d: "Take the face of someone who matters. Walk into their life, take what you want, and leave.",
      cost: { power: 25 }, cd: 6, slots: 2, check: { stat: "cha", skill: "persuasion", dc: 12, vsRank: true },
      ok: { text: "For a day you're {t}. Their people tell you everything, and their wallet is very generous.", fx: [{ fx: "learnOps", f: "$t.fac" }, { fx: "money", v: 60 }, { fx: "state", k: "glamoured", days: 2 }, { fx: "reveal", n: "$t", what: "all" }] },
      fail: { text: "Someone notices you're left-handed. {t} never was.", fx: [{ fx: "opinion", n: "$t", v: -20, note: "Someone wore their face" }, { fx: "meter", k: "pressure", v: 8 }] },
    },
    s_trueface: {
      n: "True Face", icon: "beast-eye", target: "npc", who: { where: "here", notKind: ["skinchanger"] },
      d: "Let them see what's under the skin. They'll run, and keep running.",
      cost: { power: 15 }, cd: 3, loud: 3, check: { stat: "wil", skill: "command", dc: 10, vsRank: true },
      ok: { text: "{t} sees it for one second, and that's all it takes. They leave town without packing.", fx: [{ fx: "drive", n: "$t", k: "fear", v: 0.4 }, { fx: "goal", n: "$t", t: "flee" }, { fx: "opinion", n: "$t", v: -15 }] },
      fail: { text: "{t} sees it and doesn't run.", fx: [], fight: "{t} would rather kill it than run from it." },
    },
    s_shed: {
      n: "Shed and Run", icon: "snake-bite", lineage: "skinshedder", target: "self",
      d: "Shed your face. For five days, nobody hunting you knows the new one.",
      cost: { power: 15 }, cd: 10, slots: 2,
      ok: { text: "The old face peels away. You leave it in the bathtub.", fx: [{ fx: "state", k: "glamoured", days: 5 }, { fx: "hp", v: 20 }] },
    },
    s_council: {
      n: "Woken Council", icon: "eye-target", lineage: "woken", target: "self", req: [{ q: "use", in: ["home", "sacred", "lair"] }], why: "The council doesn't meet here.",
      d: "Sit with your own kind and remember your own face.",
      cost: {}, cd: 5, slots: 3,
      ok: { text: "They speak your real name, the one nobody else knows. It sounds like you.", fx: [{ fx: "meter", k: "pressure", v: -30 }, { fx: "meter", k: "moral", v: 4 }, { fx: "standing", f: "$myFac", v: 4, why: "Sat with the council" }] },
    },
    s_paralytic: {
      n: "Paralytic Bite", icon: "snake-bite", lineage: "venomkin", target: "npc", who: { where: "here", notKind: ["dead", "spiritkin"] },
      d: "One bite and they're down, alive, and unable to stop you asking questions.",
      cost: { power: 20 }, cd: 4, check: { stat: "spd", skill: "melee", dc: 11, vsRank: true },
      ok: { text: "{t} goes stiff and falls. They answer every question before the venom wears off.", fx: [{ fx: "wound", n: "$t", days: 4 }, { fx: "reveal", n: "$t", what: "all" }, { fx: "learnOps", f: "$t.fac" }, { fx: "opinion", n: "$t", v: -30, note: "Bitten and questioned" }] },
      fail: { text: "{t} jerks away in time.", fx: [], fight: "{t} saw the fangs." },
    },
  },
};
