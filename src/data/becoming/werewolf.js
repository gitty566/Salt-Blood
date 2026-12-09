// Werewolf: Fang and Moon (the old paths), plus the Pack and the Hunt's Patience.
import { p } from "../kits.js";

export const WEREWOLF_B = {
  kind: "werewolf",
  paths: {
    w_fang: { cur: ["blood", "appetite"], stat: "str", pay: ["w_rage", "w_silver", "w_scent"] },
    w_moon: { cur: ["wild", "ward"], stat: "wil", pay: ["w_tide", "w_wolfsbane", "w_restless"] },
  },
  aspects: {
    w_pack: {
      n: "The Pack", icon: "wolf-head", cur: ["ties", "ward"], stat: "cha", pay: ["w_bond", "w_restless", "w_rank"],
      d: "A wolf alone is a wolf that dies. You run with others, and they run with you.",
      steps: [
        { n: "Pack Scent", d: "You know your own by smell, anywhere in the city.", skills: { command: 1, athletics: 1 } },
        { n: "Run With Me", d: "You can bring someone into the pack, if they'll come.", ability: "w_runwithme" },
        { n: "Back to Back", d: "With your pack near, nothing gets behind you.", def: 2, bonus: { dodge: 6 } },
        { n: "The Whole Pack Howls", d: "When you call, they come, and the city hears them.", grant: p("w_packcall", "The Whole Pack", "wolf-howl", 30, { type: "summon", pow: 1.4, loud: 4, d: "They come out of the dark from every side." }) },
      ],
    },
    w_patience: {
      n: "The Hunt's Patience", icon: "footprint", cur: ["wild", "veil"], stat: "spd", pay: ["w_scent", "w_tide", "w_hunger"],
      d: "The wolf you don't hear is the one that eats.",
      steps: [
        { n: "Downwind", d: "You always know which way the wind blows, and you stay on the right side of it.", skills: { stealth: 1 }, bonus: { crit: 4 } },
        { n: "Track by Night", d: "Their scent is a road only you can see.", ability: "w_track" },
        { n: "Hamstring", d: "First the legs. Then whatever you like.", grant: p("w_hamstring", "Hamstring", "claw-slashes", 16, { type: "ctrl", stat: "spd", fx: { stun: 1, bleed: 2 }, d: "They don't get to run." }) },
        { n: "Ghost of the Woods", d: "By the time they know you're there, you've already decided.", bonus: { crit: 8, dodge: 8 }, mods: { spd: 1 } },
      ],
    },
  },
  lineages: {
    moonborn: { cur: ["wild", "ties"], stat: "wil", pay: ["w_tide", "w_silver", "w_rank"] },
    bitten: { cur: ["blood", "ties"], stat: "end", pay: ["w_rage", "w_bond", "w_restless"] },
    ragekin: { cur: ["wild", "lore"], stat: "wil", pay: ["w_wolfsbane", "w_restless", "w_rage"] },
    cursebound: { cur: ["ruin", "veil"], stat: "str", pay: ["w_rage", "w_tide", "w_hunger"] },
    lesser: { cur: ["veil", "ward"], stat: "spd", pay: ["w_scent", "w_silver", "w_bond"] },
  },
  prices: {
    w_rage: { n: "Short Fuse", d: "The wolf is closer to the surface. It takes less to bring it out.", meter: { erupt: 8 } },
    w_silver: { n: "Silver-Sick", d: "Silver burns deeper than it used to.", weak: { silver: 0.3 } },
    w_wolfsbane: { n: "Bane-Bitter", d: "The herb finds you faster.", weak: { wolfsbane: 0.3 } },
    w_scent: { n: "Strong Scent", d: "Dogs bark when you pass. People wrinkle their noses.", mods: { cha: -1 } },
    w_tide: { n: "Moon-Pulled", d: "The moon tugs harder every month. The Rage climbs faster.", meter: { pressureDaily: 15 } },
    w_restless: { n: "Restless", d: "Four walls feel like a cage now.", meter: { pressureDaily: 8 }, mods: { wit: -1 } },
    w_bond: { n: "Wolf Before Friend", d: "Someone who loved you can't stand to be near you anymore.", tie: true },
    w_rank: { n: "Challenged", d: "Others of your kind notice you rising, and some take it badly.", flags: ["hunted"] },
    w_hunger: { n: "Meat-Hunger", d: "Raw, red, often. Nothing else fills you.", flags: ["bloodOnly"] },
  },
  confluences: [
    { id: "w_alphamoon", a: ["w_fang", "w_moon"], n: "Blood Moon Rising", icon: "evil-moon", d: "On your own ground, under the moon, you're the strongest thing there is.", ability: "w_bloodmoon" },
    { id: "w_packhunt", a: ["w_pack", "w_patience"], n: "The Pack Hunts", icon: "hound", d: "You plan it. They drive the prey. You close.", grant: p("w_drive", "Drive the Prey", "hound", 24, { pow: 2.2, fx: { multi: 2, bleed: 2 }, d: "They're herded straight into your jaws." }), bonus: { crit: 4 } },
    { id: "w_denmother", a: ["w_moon", "w_pack"], n: "The Den", icon: "cave-entrance", d: "Wherever you claim, the pack rests easy and heals fast.", hp: 10, bonus: { heal: 15 }, meter: { pressureDaily: -10 } },
  ],
  abilities: {
    w_runwithme: {
      n: "Run With Me", icon: "wolf-head", target: "npc", who: { where: "here", kind: ["werewolf"], noBond: true, noLeader: true, opinion: { gte: 10 } },
      d: "A run under the moon, side by side. After that, they're pack.",
      cost: { power: 15 }, cd: 7, night: true, check: { stat: "cha", skill: "command", dc: 11, vsRank: true },
      ok: { text: "{t} runs with you until dawn. When you stop, they stop beside you.", fx: [{ fx: "bind", n: "$t", t: "packmate" }, { fx: "opinion", n: "$t", v: 15, note: "Ran together" }] },
      fail: { text: "{t} keeps their own pace, and peels off before the end.", fx: [{ fx: "opinion", n: "$t", v: -4, note: "Wouldn't run with them" }] },
    },
    w_track: {
      n: "Track by Night", icon: "footprint", target: "find", who: { where: "city", hostileToYou: true, pick: "strongest" }, night: true, cur: { wild: 2, lore: 1 },
      d: "Pick up a scent and follow it across the city.",
      cost: { power: 10 }, cd: 3,
      ok: { text: "You follow {t}'s trail through alleys and over fences until you know exactly where they sleep.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 20, days: 2 }] },
    },
    w_bloodmoon: {
      n: "Blood Moon Rising", icon: "evil-moon", target: "here", night: true, req: [{ q: "moonLit" }], why: "Not without the moon.",
      d: "Stand on your ground under the moon and let everything in the district feel what you are.",
      cost: { power: 30 }, cd: 10, loud: 3,
      ok: { text: "You howl, and the city goes quiet to listen. {d} is yours tonight.", fx: [{ fx: "mark", t: "territory", days: 30 }, { fx: "district", k: "danger", v: -6 }, { fx: "edge", v: 30, days: 3 }] },
    },
  },
};
