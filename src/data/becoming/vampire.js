// Vampire: Predator and Courtier (the old paths), plus the Nightborne and the Red Art.
import { p } from "../kits.js";

export const VAMPIRE_B = {
  kind: "vampire",
  paths: {
    v_predator: { cur: ["appetite", "blood"], stat: "spd", pay: ["v_thirst", "v_stake", "v_bloodonly"] },
    v_courtier: { cur: ["ties", "veil"], stat: "cha", pay: ["v_cold", "v_mirror", "v_kin"] },
  },
  aspects: {
    v_nightborne: {
      n: "Nightborne", icon: "moon-bats", cur: ["veil", "wild"], stat: "spd", pay: ["v_sunsick", "v_sun", "v_haven"],
      d: "The dark isn't somewhere you hide. It's something you're part of.",
      steps: [
        { n: "Between Streetlights", d: "You move through the gaps in the light.", skills: { stealth: 1 }, bonus: { dodge: 5 } },
        { n: "The Night's Children", d: "Rats and bats answer when you call.", ability: "v_swarm" },
        { n: "Mist", d: "When it goes wrong, you aren't there anymore.", grant: p("mistform", "Mist Form", "fog", 18, { type: "escape", d: "You come apart into cold fog and drift out under the door." }), resist: { phys: 0.12 } },
        { n: "Lord of the Dark", d: "Every shadow in the room is on your side.", bonus: { dodge: 10, crit: 6 }, meter: { powerDaily: 2 } },
      ],
    },
    v_redart: {
      n: "The Red Art", icon: "chalice-drops", cur: ["appetite", "lore"], stat: "wil", pay: ["v_thirst", "v_holy", "v_edge"],
      d: "Blood as a language: read it, write in it, make it obey.",
      steps: [
        { n: "Quick Clotting", d: "Your wounds close while you watch.", bonus: { heal: 15 }, hp: 6 },
        { n: "Taste the Truth", d: "A drop of their blood tells you everything they are.", ability: "v_bloodscry" },
        { n: "Red Armor", d: "Your blood hardens where it's struck.", resist: { phys: 0.1 }, def: 1, upgrade: { power: "bloodmend", pow: 0.2, cost: -5 } },
        { n: "Crimson Tide", d: "Every wound in the room is yours to open.", grant: p("crimsontide", "Crimson Tide", "blood", 32, { stat: "wil", pow: 2.2, dmg: "magic", fx: { aoe: true, bleed: 3 }, loud: 5, d: "Every cut in the room opens at once, and it all comes to you." }) },
      ],
    },
  },
  lineages: {
    sired: { cur: ["ties", "ward"], stat: "wil", pay: ["v_kin", "v_sunsick", "v_edge"] },
    velvet: { cur: ["ties", "spectacle"], stat: "cha", pay: ["v_mirror", "v_bloodonly", "v_stake"] },
    maskborne: { cur: ["appetite", "veil"], stat: "end", pay: ["v_holy", "v_cold", "v_thirst"] },
    gravebound: { cur: ["ruin", "lore"], stat: "str", pay: ["v_haven", "v_holy", "v_cold"] },
    nightwalker: { cur: ["blood", "lore"], stat: "wit", pay: ["v_fire", "v_sun", "v_kin"] },
  },
  prices: {
    v_sun: { n: "The Sun Remembers", d: "Sunlight burns hotter than it did.", weak: { sun: 0.3 } },
    v_stake: { n: "Thin Heart", d: "Wood finds your heart more easily.", weak: { wood: 0.3 } },
    v_fire: { n: "Kindling", d: "Fire catches on you like old paper.", weak: { fire: 0.25 } },
    v_holy: { n: "Unholy", d: "Holy things know you better now.", weak: { holy: 0.3 } },
    v_sunsick: { n: "Day-Sick", d: "Daylight makes you ill.", flags: ["sunsick"] },
    v_thirst: { n: "Thirst", d: "The Hunger builds faster.", meter: { pressureDaily: 15 } },
    v_bloodonly: { n: "Only Blood Will Do", d: "Nothing but a living vein really eases you.", flags: ["bloodOnly"] },
    v_cold: { n: "Cold to the Touch", d: "Your skin stays cold no matter how long they hold your hand.", mods: { cha: -1 } },
    v_mirror: { n: "No Reflection", d: "Cameras and mirrors forget you, and that gets noticed.", flags: ["seenTrue"] },
    v_haven: { n: "Earthbound", d: "Your blood only renews where you sleep.", flags: ["homebound"] },
    v_kin: { n: "Dead to Them", d: "Someone you loved when you were alive stops recognising you.", tie: true },
    v_edge: { n: "The Beast Closer", d: "The Frenzy comes sooner.", meter: { erupt: 8 } },
  },
  confluences: [
    {
      id: "v_banquet", a: ["v_predator", "v_courtier"], n: "The Banquet", icon: "wine-glass",
      d: "Your thralls come when called, and offer their wrists.", ability: "v_banquet",
    },
    {
      id: "v_fromdark", a: ["v_predator", "v_nightborne"], n: "From the Dark", icon: "evil-bat",
      d: "You strike from the shadow you were standing in.",
      grant: p("fromdark", "From the Dark", "evil-bat", 22, { pow: 2.4, fx: { pierce: true, bleed: 2 }, d: "They never see which shadow it was." }), bonus: { crit: 4 },
    },
    {
      id: "v_bloodoath", a: ["v_courtier", "v_redart"], n: "Blood Oath", icon: "wax-seal",
      d: "A promise sealed in your blood can't be broken, by anyone.", ability: "v_bloodoath",
    },
  ],
  abilities: {
    v_swarm: {
      n: "The Night's Children", icon: "moon-bats", target: "here",
      d: "Rats in the walls, bats in the eaves. They tell you who's here, and what they're hiding.",
      cost: { power: 15 }, cd: 3, night: true,
      ok: { text: "The walls whisper. By the time the swarm scatters you know exactly who is in {place}.", fx: [{ fx: "revealHere" }, { fx: "checkBonus", v: 3 }] },
    },
    v_bloodscry: {
      n: "Taste the Truth", icon: "chalice-drops", target: "npc", who: { where: "here", notKind: ["dead", "spiritkin"] },
      d: "One drop of their blood on your tongue: what they are, who they serve, what they want.",
      cost: { power: 12 }, cd: 2, check: { stat: "wit", skill: "occult", dc: 10 },
      ok: { text: "A scratch, a drop, a taste. {t} tastes of {t.fac}, and of wanting something badly.", fx: [{ fx: "reveal", n: "$t", what: "all" }] },
      fail: { text: "{t} pulls their hand back before you get a taste.", fx: [{ fx: "opinion", n: "$t", v: -6, note: "Something odd about that handshake" }] },
    },
    v_banquet: {
      n: "The Banquet", icon: "wine-glass", target: "self", req: [{ q: "bond", t: "thrall" }, { q: "athome" }], why: "You need your thralls, and your own table.",
      d: "Call your thralls home and drink from each of them. Nobody dies. Nobody minds.",
      cost: {}, cd: 5, night: true,
      ok: { text: "They come, one after another, and roll back their sleeves. When it's over you feel like a cathedral.", fx: [{ fx: "meter", k: "pressure", v: -40 }, { fx: "meter", k: "power", v: 35 }] },
    },
    v_bloodoath: {
      n: "Blood Oath", icon: "wax-seal", target: "npc", who: { where: "here", notKind: ["celestial"], noBond: true, noLeader: true, opinion: { gte: 10 } },
      d: "A cut palm on a cut palm. They'll keep you informed, and they couldn't stop if they tried.",
      cost: { power: 25 }, cd: 10, night: true, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} takes your hand. The oath goes in with the blood.", fx: [{ fx: "bind", n: "$t", t: "informant" }, { fx: "reveal", n: "$t", what: "all" }, { fx: "opinion", n: "$t", v: 12, note: "Sworn in blood" }] },
      fail: { text: "{t} looks at the knife, and at you, and leaves.", fx: [{ fx: "opinion", n: "$t", v: -10, note: "Offered a blood oath" }] },
    },
  },
};
