// Skinchanger: Faces and Beast (the old paths), plus the Molt and the Borrowed Life.
import { p } from "../kits.js";

export const SKINCHANGER_B = {
  kind: "skinchanger",
  paths: {
    s_faces: { cur: ["veil", "ties"], stat: "cha", pay: ["s_lost", "s_mirror", "s_kin"] },
    s_beast: { cur: ["wild", "blood"], stat: "str", pay: ["s_silver", "s_fur", "s_edge"] },
  },
  aspects: {
    s_molt: {
      n: "The Molt", icon: "transform", cur: ["wild", "ward"], stat: "end", pay: ["s_fur", "s_cold", "s_silver"],
      d: "Every so often you crawl out of yourself and leave the old you behind, damage and all.",
      steps: [
        { n: "Fresh Skin", d: "Scars don't last on you.", bonus: { heal: 15 } },
        { n: "Shed", d: "Leave a skin behind, and every wound with it.", ability: "s_molt" },
        { n: "Thick Hide", d: "Each new skin is tougher than the last.", def: 2, hp: 8 },
        { n: "Born Again", d: "When it should end, you slip out of it.", grant: p("s_reborn", "Born Again", "transform", 30, { type: "heal", pow: 0.6, d: "You split down the back and step out whole." }), resist: { phys: 10 } },
      ],
    },
    s_borrowed: {
      n: "The Borrowed Life", icon: "body-swapping", cur: ["veil", "appetite"], stat: "wit", pay: ["s_lost", "s_mirror", "s_cold"],
      d: "Wearing a face isn't enough. You can wear the whole life.",
      steps: [
        { n: "Mannerisms", d: "You get the walk, the laugh, the tics.", skills: { persuasion: 1, stealth: 1 } },
        { n: "Live Their Day", d: "Take someone's place for a day: their job, their keys, their friends.", ability: "s_liveday" },
        { n: "Familiar Face", d: "People trust the faces you wear more than the real ones.", mods: { cha: 1 }, bonus: { steal: 0.1 } },
        { n: "No One at All", d: "You could be anyone. Nobody can find the one you are.", bonus: { dodge: 12 }, meter: { pressureDaily: -8 } },
      ],
    },
  },
  lineages: {
    skinshedder: { cur: ["wild", "ward"], stat: "end", pay: ["s_fur", "s_cold", "s_kin"] },
    woken: { cur: ["wild", "lore"], stat: "wil", pay: ["s_fur", "s_lost", "s_silver"] },
    venomkin: { cur: ["blood", "veil"], stat: "spd", pay: ["s_edge", "s_cold", "s_mirror"] },
  },
  prices: {
    s_silver: { n: "Silver-Sick", d: "Silver finds you more easily.", weak: { silver: 0.3 } },
    s_lost: { n: "Which One Am I", d: "You forget, sometimes, which face is yours.", mods: { wil: -1 } },
    s_mirror: { n: "Wrong Reflection", d: "Mirrors show the last face you wore. People notice.", flags: ["seenTrue"] },
    s_kin: { n: "A Stranger at Home", d: "Someone close stops recognising you, even in your own face.", tie: true },
    s_fur: { n: "The Animal Stays", d: "Some of the beast doesn't go away: a gait, a hunger, a smell.", flags: ["uncanny"] },
    s_cold: { n: "Cold-Blooded", d: "You're sluggish in the cold, and colder to people.", mods: { spd: -1 }, weak: { cold: 0.25 } },
    s_edge: { n: "Venom Rising", d: "The beast surfaces sooner.", meter: { erupt: 8 } },
  },
  confluences: [
    { id: "s_chimera", a: ["s_faces", "s_beast"], n: "Anything at All", icon: "lizardman", d: "Face, body, beast: you can be whatever the moment needs.", grant: p("s_anything", "Anything at All", "lizardman", 24, { type: "buff", fx: { dodge: 0.2, atk: 1.25, turns: 3 }, d: "Claws here, scales there, a face nobody can hit." }), mods: { spd: 1 } },
    { id: "s_secondskin", a: ["s_molt", "s_borrowed"], n: "Second Skin", icon: "body-swapping", d: "You can leave your shed skin behind, walking around, being you.", ability: "s_secondskin" },
    { id: "s_predator", a: ["s_beast", "s_borrowed"], n: "Hiding in Plain Sight", icon: "praying-mantis", d: "A face they trust, and teeth they never see.", bonus: { crit: 8, steal: 0.1 }, skills: { stealth: 1 } },
  ],
  abilities: {
    s_molt: {
      n: "Shed", icon: "transform", target: "self", cur: { wild: 1, ward: 1 },
      d: "Crawl out of your skin somewhere private. You'll be raw for a while, but whole.",
      cost: { power: 15 }, cd: 5, req: [{ q: "alone" }], why: "Not with people watching.",
      ok: { text: "It splits, and you step out of it, pink and new and starving.", fx: [{ fx: "hp", v: 40 }, { fx: "meter", k: "pressure", v: -15 }] },
    },
    s_liveday: {
      n: "Live Their Day", icon: "body-swapping", target: "npc", who: { where: "here", kind: ["mortal"], noLeader: true }, cur: { veil: 2, appetite: 1 },
      d: "Take their face, their keys and their day. Return them later, none the wiser.",
      cost: { power: 20 }, cd: 6, slots: 3, check: { stat: "wit", skill: "stealth", dc: 11, vsRank: true },
      ok: { text: "You spend the day as {t}. Their boss, their friends, their wallet. It's very educational.", fx: [{ fx: "money", v: 60 }, { fx: "reveal", n: "$t", what: "all" }, { fx: "learnOpsAll" }] },
      fail: { text: "{t}'s dog knows. The dog always knows.", fx: [{ fx: "opinion", n: "$t", v: -10, note: "Someone pretended to be them" }, { fx: "strain", d: "$d", v: 2 }] },
    },
    s_secondskin: {
      n: "Second Skin", icon: "body-swapping", target: "self",
      d: "Leave a shed skin walking around as you, while you go somewhere else.",
      cost: { power: 25 }, cd: 8,
      ok: { text: "Your old skin gets up and goes about your business. Anyone watching you is watching it.", fx: [{ fx: "state", k: "quiet", days: 3 }, { fx: "strain", d: "$d", v: -4 }] },
    },
  },
};
