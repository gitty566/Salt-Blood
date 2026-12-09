// The Believed: Worship and Domain (the old paths), plus the Story and the Jealous Heart.
import { p } from "../kits.js";

export const BELIEVED_B = {
  kind: "believed",
  paths: {
    b_worship: { cur: ["ties", "spectacle"], stat: "cha", pay: ["b_needy", "b_forgot", "b_vain"] },
    b_domain: { cur: ["ward", "word"], stat: "wil", pay: ["b_bound", "b_psychic", "b_rules"] },
  },
  aspects: {
    b_story: {
      n: "The Story", icon: "scroll-unfurled", cur: ["word", "spectacle"], stat: "wit", pay: ["b_forgot", "b_rules", "b_mask"],
      d: "You are what they tell about you. So tell it well.",
      steps: [
        { n: "Good Material", d: "Everything you do makes a better story.", skills: { persuasion: 1, lore: 1 } },
        { n: "Spread the Word", d: "Tell your own legend in a bar and watch it travel.", ability: "b_spread" },
        { n: "The Telling Shapes You", d: "Every story told about you makes you more yourself.", meter: { powerDaily: 3 }, hp: 6 },
        { n: "Canon", d: "Your story is fixed. It can't be unwritten.", resist: { psychic: 30 }, mods: { wil: 1 }, def: 1 },
      ],
    },
    b_jealous: {
      n: "The Jealous Heart", icon: "crowned-heart", cur: ["ties", "ruin"], stat: "str", pay: ["b_needy", "b_vain", "b_feared"],
      d: "They're yours. Anyone who turns them away will learn what that means.",
      steps: [
        { n: "Mine", d: "You always know when one of yours is near.", skills: { investigation: 1 }, bonus: { vs: { mortal: 0.05 } } },
        { n: "Wrath on the Unbeliever", d: "Whoever leads your faithful astray suffers for it.", ability: "b_wrath" },
        { n: "Fear of God", d: "Your followers fear you as much as they love you, and they stay.", meter: { pressureDaily: -10 }, skills: { command: 1 } },
        { n: "Smite", d: "Old-fashioned, and effective.", grant: p("b_smite", "Smite the Faithless", "lightning-storm", 30, { stat: "wil", pow: 2.8, dmg: "lightning", fx: { stun: 0.4 }, loud: 5, d: "Out of a clear sky." }) },
      ],
    },
  },
  lineages: {
    fading: { cur: ["lore", "ties"], stat: "wil", pay: ["b_forgot", "b_bound", "b_psychic"] },
    revel: { cur: ["spectacle", "appetite"], stat: "cha", pay: ["b_vain", "b_needy", "b_feared"] },
    numen: { cur: ["ward", "wild"], stat: "end", pay: ["b_bound", "b_rules", "b_forgot"] },
  },
  prices: {
    b_needy: { n: "Need to Be Needed", d: "Without worship, the ache grows quickly.", meter: { pressureDaily: 15 } },
    b_forgot: { n: "Half-Forgotten", d: "Someone who prayed to you forgets your name.", tie: true },
    b_vain: { n: "Vanity", d: "You must be admired, and you're less patient with people who don't.", mods: { cha: -1 } },
    b_bound: { n: "Bound to the Place", d: "Your strength renews only where you're worshipped.", flags: ["homebound"] },
    b_psychic: { n: "Thin Faith", d: "Doubt cuts you deeper.", weak: { psychic: 0.3 } },
    b_rules: { n: "Rules of the Rite", d: "Your story says what you can and can't do, and you can't break it.", flags: ["oathbound"] },
    b_mask: { n: "Bigger Than Life", d: "You're too much for mortals to see plainly.", flags: ["uncanny"] },
    b_feared: { n: "Fearsome", d: "Your enemies have started to compare notes.", flags: ["hunted"] },
  },
  confluences: [
    { id: "b_pantheon", a: ["b_worship", "b_domain"], n: "Pantheon of One", icon: "throne-king", d: "Your worship and your place are one: where they kneel, you rule.", ability: "b_temple" },
    { id: "b_myth", a: ["b_story", "b_worship"], n: "Gospel", icon: "open-book", d: "Your followers carry your story everywhere they go.", meter: { powerDaily: 3 }, skills: { persuasion: 2 }, bonus: { cash: 10 } },
    { id: "b_holywar", a: ["b_jealous", "b_domain"], n: "Holy War", icon: "winged-shield", d: "Your faithful will fight for you, and fight well.", grant: p("b_crusade", "Holy War", "winged-shield", 28, { type: "summon", pow: 1.5, loud: 4, d: "They come with candles in one hand and something heavier in the other." }), def: 1 },
  ],
  abilities: {
    b_spread: {
      n: "Spread the Word", icon: "scroll-unfurled", target: "here", cur: { word: 2, spectacle: 1 },
      d: "Tell a story about yourself where people will repeat it.",
      cost: { power: 8 }, cd: 2, check: { stat: "cha", skill: "persuasion", dc: 10 },
      ok: { text: "By closing time half of {place} is retelling it, and getting it gloriously wrong.", fx: [{ fx: "meter", k: "power", v: 12 }, { fx: "rumor", about: "you", text: "Someone has been telling stories about a god who walks among us, and people are listening." }] },
      fail: { text: "Nobody's in the mood for stories tonight.", fx: [] },
    },
    b_wrath: {
      n: "Wrath on the Unbeliever", icon: "lightning-storm", target: "find", who: { where: "city", hostileToYou: true, pick: "strongest" }, loud: 3, cur: { ruin: 2, ties: 1 },
      d: "Whoever stands against you and yours: let them feel heaven's displeasure.",
      cost: { power: 25 }, cd: 7,
      ok: { text: "{t}'s luck turns all at once: a fall, a fire, a long week in a bad bed.", fx: [{ fx: "wound", n: "$t", days: 8 }, { fx: "drive", n: "$t", k: "fear", v: 0.3 }, { fx: "meter", k: "moral", v: -2 }] },
    },
    b_temple: {
      n: "Raise a Temple", icon: "throne-king", target: "here", req: [{ q: "bond", t: "follower" }], why: "You need followers to raise a temple.",
      d: "Bring your faithful here and make this place holy to you.",
      cost: { power: 30 }, cd: 14, slots: 2, loud: 2,
      ok: { text: "They come with candles and flowers, and {place} is yours now, in a way nothing can take back.", fx: [{ fx: "mark", t: "shrine", days: 60 }, { fx: "meter", k: "power", v: 20 }, { fx: "meter", k: "pressure", v: -20 }] },
    },
  },
};
