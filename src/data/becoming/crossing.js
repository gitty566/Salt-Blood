// Crossings: two Aspects of their own (Both and Neither, and the Seam), a lineage Aspect each,
// and the first kind Aspect of every parent (play/becoming.js aspectsFor). Confluences pair a
// Crossing's own Aspects with what it inherited.
import { p } from "../kits.js";

export const CROSSING_B = {
  kind: "crossing",
  aspects: {
    x_both: {
      n: "Both and Neither", icon: "yin-yang", cur: ["ties", "wild"], stat: "wil", pay: ["x_torn", "x_outcast", "x_strange"],
      d: "Two natures in one body. Learn to hold them, or be pulled apart.",
      steps: [
        { n: "Truce Within", d: "Your halves stop fighting long enough to rest.", meter: { pressureDaily: -10 }, mods: { wil: 1 } },
        { n: "Balance", d: "Sit with both halves of yourself until they agree.", ability: "x_balance" },
        { n: "Best of Each", d: "You take the toughness of one blood and the speed of the other.", hp: 8, bonus: { dodge: 6 } },
        { n: "Whole", d: "You aren't half of two things. You're one thing nobody's seen before.", resist: { psychic: 20, magic: 15 }, def: 1, meter: { powerDaily: 3 } },
      ],
    },
    x_seam: {
      n: "The Seam", icon: "dna2", cur: ["blood", "ruin"], stat: "str", pay: ["x_edge", "x_torn", "x_hunted"],
      d: "Where your two natures meet, there's a seam. Things leak out of it.",
      steps: [
        { n: "Strange Strength", d: "Your body does things neither parent's could.", mods: { str: 1 }, bonus: { dmg: 0.06 } },
        { n: "Let It Out", d: "Open the seam a little, and let what's inside do the work.", ability: "x_letitout" },
        { n: "Unnatural Hide", d: "Neither kind's weaknesses quite land on you.", resist: { silver: 15, sun: 15, iron: 15 }, hp: 6 },
        { n: "Split Open", d: "Both natures at once, full force.", grant: p("x_split", "Split Open", "dna2", 30, { stat: "str", pow: 2.8, fx: { multi: 2, bleed: 2 }, loud: 5, d: "Something comes out of you that has never existed before." }) },
      ],
    },
  },
  lineages: {
    bloodmoon: { cur: ["blood", "appetite"], stat: "str", pay: ["x_edge", "x_hunted", "x_torn"] },
    hexblood: { cur: ["lore", "appetite"], stat: "wit", pay: ["x_strange", "x_torn", "x_kin"] },
    wolfwitch: { cur: ["wild", "lore"], stat: "wil", pay: ["x_torn", "x_outcast", "x_edge"] },
    triune: { cur: ["blood", "ties"], stat: "end", pay: ["x_torn", "x_edge", "x_hunted"] },
    chimera: { cur: ["wild", "veil"], stat: "spd", pay: ["x_strange", "x_outcast", "x_kin"] },
  },
  prices: {
    x_torn: { n: "Torn", d: "Your halves pull harder. The ache builds faster.", meter: { pressureDaily: 12 } },
    x_outcast: { n: "Neither Kind", d: "Your parents' people trust you less every year.", mods: { cha: -1 } },
    x_strange: { n: "Wrong Somehow", d: "Something in your shape unsettles everyone.", flags: ["uncanny"] },
    x_edge: { n: "Unstable", d: "The seam splits sooner.", meter: { erupt: 8 } },
    x_hunted: { n: "A Curiosity", d: "Collectors and scholars want to know what you are, badly.", flags: ["hunted"] },
    x_kin: { n: "No Family", d: "Someone who raised you can't look at what you've become.", tie: true },
  },
  confluences: [
    { id: "x_wholeness", a: ["x_both", "x_seam"], n: "Made New", icon: "yin-yang", d: "The seam closes. What's left is entirely yours.", hp: 12, mods: { wil: 1, str: 1 }, meter: { pressureDaily: -12 } },
    { id: "x_fangmoon", a: ["x_seam", "v_predator"], n: "The Red Moon", icon: "evil-moon", d: "Your hunger and your other blood hunt together.", grant: p("x_redmoon", "Red Moon", "evil-moon", 26, { pow: 2.4, fx: { bleed: 3, gainPower: 10 }, d: "Teeth of two kinds." }) },
    { id: "x_moonwitch", a: ["x_both", "w_moon"], n: "The Moon Circle", icon: "moon-orbit", d: "The moon listens to you, and you to it.", ability: "x_mooncircle" },
  ],
  abilities: {
    x_balance: {
      n: "Balance", icon: "yin-yang", target: "self", req: [{ q: "alone" }], why: "You need to be alone for this.", cur: { ties: 1, ward: 1 },
      d: "Sit still until both halves of you agree.",
      cost: {}, cd: 4, slots: 2,
      ok: { text: "For a while, both of you are quiet. It's the most peaceful you've felt in years.", fx: [{ fx: "meter", k: "pressure", v: -30 }, { fx: "meter", k: "power", v: 15 }] },
    },
    x_letitout: {
      n: "Let It Out", icon: "dna2", target: "self", loud: 2, cur: { blood: 1, wild: 1 },
      d: "Open the seam a crack and let the other you take a turn.",
      cost: { power: 15 }, cd: 3,
      ok: { text: "Something else looks out of your eyes for a while. It's strong. It's on your side. Mostly.", fx: [{ fx: "edge", v: 35, days: 2 }, { fx: "meter", k: "pressure", v: -12 }] },
    },
    x_mooncircle: {
      n: "The Moon Circle", icon: "moon-orbit", target: "here", night: true, req: [{ q: "moonLit" }], why: "Not without the moon.",
      d: "Draw a circle under the moon and ask it for its blessing on this place.",
      cost: { power: 25 }, cd: 10,
      ok: { text: "Moonlight pools inside your circle like water. {d} will remember tonight.", fx: [{ fx: "mark", t: "ward", days: 21 }, { fx: "meter", k: "power", v: 15 }, { fx: "meter", k: "pressure", v: -15 }] },
    },
  },
};
