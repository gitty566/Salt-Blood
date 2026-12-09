// The Believed: Worship is the faith that feeds you; Domain is the ground you rule.
import { p } from "../kits.js";

export const BELIEVED = {
  kind: "believed",
  paths: [
    {
      id: "b_worship", n: "Worship", icon: "kneeling", d: "Followers, prayers and the warmth of being believed in.",
      nodes: [
        { n: "Presence", d: "People turn to look when you walk in.", mods: { cha: 1 }, skills: { command: 1 } },
        { n: "Awe-Struck", d: "Awe holds them longer.", upgrade: { power: "awe", pow: 0.3 } },
        { n: "Answer a Prayer", d: "Your followers pray. Answer one.", ability: "b_prayer" },
        { n: "Congregation", d: "Every follower makes you stronger.", meter: { powerMax: 30, relief: 20 } },
        { n: "Epiphany", d: "Epiphany costs less and strikes harder.", upgrade: { power: "epiphany", pow: 0.5, cost: -10 } },
      ],
    },
    {
      id: "b_domain", n: "Domain", icon: "crown", d: "Your place, your rules, your power.",
      nodes: [
        { n: "Lord of the Place", d: "On your ground, you're stronger.", mods: { wil: 1 }, hp: 6 },
        { n: "Domain Strike", d: "Domain Strike hits harder.", upgrade: { power: "domainstrike", pow: 0.3 } },
        { n: "Consecrate", d: "Make a place holy to you.", ability: "b_consecrate" },
        { n: "Faith Wall", d: "Faith Wall holds more.", upgrade: { power: "faithwall", pow: 0.2 }, def: 1 },
        { n: "Living God", d: "Obscurity can't find you any more.", meter: { pressureDaily: -30 }, hp: 15, bonus: { dmg: 10 } },
      ],
    },
  ],
  lineages: {
    fading: {
      id: "b_fading", n: "The Old Name", icon: "burning-embers", d: "A god almost nobody remembers.",
      nodes: [
        { n: "Ancient", d: "You were old when the city was young.", skills: { lore: 1, ritual: 1 } },
        { n: "Louder Name", d: "Old Name echoes further.", upgrade: { power: "oldname", pow: 0.3 } },
        { n: "Old Rite", d: "Perform your old rites in a holy place.", ability: "b_oldrite" },
        { n: "Still Here", d: "You refuse to fade.", meter: { pressureDaily: -20 }, mods: { wil: 1 } },
        { n: "Remembered at Last", d: "Your name is spoken again.", meter: { powerDaily: 5 }, hp: 10 },
      ],
    },
    revel: {
      id: "b_revel", n: "The Revel", icon: "party-popper", d: "A god of parties, wine and bad decisions.",
      nodes: [
        { n: "Life of the Party", d: "Everyone has more fun when you're there.", mods: { cha: 1 }, bonus: { cash: 10 } },
        { n: "Madder", d: "Madness spreads further.", upgrade: { power: "madness", pow: 0.3 } },
        { n: "Throw a Revel", d: "One night, and a crowd of new believers.", ability: "b_revel" },
        { n: "Hangover-Proof", d: "Nothing slows you down.", mods: { end: 1 }, bonus: { heal: 20 } },
        { n: "Bacchanal", d: "The party is a weapon.", bonus: { dmg: 12 }, meter: { relief: 30 } },
      ],
    },
    numen: {
      id: "b_numen", n: "The Place", icon: "castle", d: "The spirit of one place, and its protector.",
      nodes: [
        { n: "Of This Place", d: "You know every brick.", skills: { streetwise: 1 }, mods: { wit: 1 } },
        { n: "My Place", d: "My Place holds stronger.", upgrade: { power: "myplace", pow: 0.3 } },
        { n: "Guard Your Place", d: "Ward a district and claim it, both at once.", ability: "b_guard" },
        { n: "Genius Loci", d: "The place feeds you.", meter: { powerDaily: 4, relief: 20 } },
        { n: "Guardian", d: "No harm comes here without passing you.", hp: 15, def: 2 },
      ],
    },
  },
  abilities: {
    b_follower: {
      n: "Gather a Follower", icon: "kneeling", start: true, target: "npc", who: { where: "here", kind: ["mortal", "practitioner"], noBond: true, noLeader: true },
      d: "Show them something real. If they believe, they'll keep you strong.",
      cost: { power: 10 }, cd: 2, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} goes quiet, and then asks what they should call you.", fx: [{ fx: "bind", n: "$t", t: "follower" }, { fx: "opinion", n: "$t", v: 20, note: "Believes in you" }] },
      fail: { text: "{t} thinks it's a trick. Most people do, at first.", fx: [{ fx: "opinion", n: "$t", v: -5 }] },
    },
    b_prayer: {
      n: "Answer a Prayer", icon: "candles", target: "find", who: { where: "city", bond: "follower" },
      d: "One of your followers is praying. Answer them, and their faith burns brighter.",
      cost: { money: 15 }, cd: 2,
      ok: { text: "{t} gets what they prayed for. Their faith hits you like warm sun.", fx: [{ fx: "meter", k: "power", v: 25 }, { fx: "opinion", n: "$t", v: 10, note: "Prayer answered" }, { fx: "meter", k: "pressure", v: -10 }] },
    },
    b_consecrate: {
      n: "Consecrate", icon: "star-altar", target: "self", req: [{ q: "mark", t: "shrine", at: "place", none: true }], why: "This place is already yours.",
      d: "Make this place holy to you. It feeds you for a month.",
      cost: { power: 25 }, cd: 10, slots: 2,
      ok: { text: "The air here changes. People lower their voices without knowing why.", fx: [{ fx: "mark", t: "shrine", at: "place", days: 30 }, { fx: "meter", k: "pressure", v: -15 }] },
    },
    b_oldrite: {
      n: "Old Rite", icon: "burning-embers", lineage: "fading", target: "self", req: [{ q: "use", in: ["sacred"] }], why: "Only on holy ground.",
      d: "The old words, the old gestures, in a holy place.",
      cost: {}, cd: 5, slots: 2,
      ok: { text: "Nobody alive remembers these words but you. Saying them is enough.", fx: [{ fx: "meter", k: "pressure", v: -30 }, { fx: "meter", k: "power", v: 20 }] },
    },
    b_revel: {
      n: "Throw a Revel", icon: "party-popper", lineage: "revel", target: "here", night: true, req: [{ q: "use", in: ["social", "public"] }], why: "You need a crowd.",
      d: "Throw the night of their lives. Some of them won't go home the same.",
      cost: { power: 25, money: 40 }, cd: 10, slots: 3, loud: 4,
      ok: { text: "Music, wine, dancing until dawn, and when the sun comes up some of them are praying to you.", fx: [{ fx: "bindHere", t: "follower", max: 3, kinds: ["mortal", "practitioner"] }, { fx: "meter", k: "pressure", v: -25 }] },
    },
    b_guard: {
      n: "Guard Your Place", icon: "castle", lineage: "numen", target: "self", req: [{ q: "mark", t: "ward", none: true }], why: "Already guarded.",
      d: "Ward this district and claim it as yours, both at once.",
      cost: { power: 35 }, cd: 14, slots: 2,
      ok: { text: "You walk every street of {d}, and by morning it knows it belongs to you.", fx: [{ fx: "mark", t: "ward", days: 21 }, { fx: "mark", t: "territory", days: 21 }, { fx: "strain", d: "$d", v: -4 }] },
    },
  },
};
