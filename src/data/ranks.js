// Ranks (one engine for all of them). A ladder is a list of tiers, lowest first.
// Each tier: [title, description, req (storylet conditions, see play/effects.js COND), bonus (a mods source)].
// The first tier is free. You climb one tier at a time, when every condition holds.
//
// Ladders:
//   KIND_RANKS[kind]    standing among your own kind
//   FACTION_RANK_REQ    what each faction rank needs (titles come from FACTIONS[f].ranks)
//   HUNTER_RANKS        the bounty ladder, open to anyone who takes bounties

const t = (k, gte) => ({ q: "tally", k, gte });

export const KIND_RANKS = {
  mortal: [
    ["Bystander", "You know the dark is real. That's all, so far.", [], {}],
    ["Hunter", "You've closed real cases.", [t("cases", 3)], { bonus: { dmg: 5, crit: 3 } }],
    ["Seasoned", "Ten cases and twenty-five kills. Other hunters know your name.", [t("cases", 10), t("kills", 25)], { bonus: { dmg: 8, def: 6 } }],
    ["Legend of the Road", "They tell stories about you at the Roadhouse.", [t("cases", 25), { q: "lvl", gte: 12 }], { mods: { wil: 2 }, bonus: { dmg: 10 } }],
  ],
  practitioner: [
    ["Novice", "A handful of workings and a lot of nerve.", [], {}],
    ["Adept", "Five rites worked, and the ancestors know your voice.", [t("rites", 5)], { skills: { ritual: 1 } }],
    ["Circle-Keeper", "Others hold the line when you draw it.", [t("rites", 15), { q: "skill", k: "ritual", gte: 3 }], { mods: { wil: 1 }, bonus: { dmg: 6 } }],
    ["Elder of the Craft", "The Assembly sends you letters asking for advice.", [t("rites", 35), { q: "lvl", gte: 12 }], { mods: { wil: 2 }, bonus: { dmg: 10 } }],
  ],
  vampire: [
    ["Fledgling", "Newly turned. Everything is loud.", [], {}],
    ["Blooded", "You've learned to feed and to stop.", [t("feeds", 10)], { mods: { spd: 1 } }],
    ["Elder-in-Waiting", "Forty feedings, and you've made someone owe you.", [t("feeds", 40), { q: "lvl", gte: 8 }], { mods: { str: 1 }, bonus: { steal: 5 } }],
    ["Old Blood", "The young ones lower their eyes.", [t("feeds", 90), { q: "lvl", gte: 14 }], { mods: { str: 1, cha: 1 }, bonus: { def: 8, steal: 5 } }],
  ],
  werewolf: [
    ["Lone Wolf", "No pack. No one at your back.", [], {}],
    ["Packmate", "You run with others now.", [{ q: "any", of: [{ q: "member", f: "moonbound" }, { q: "party", gte: 1 }] }], { mods: { str: 1 }, bonus: { def: 4 } }],
    ["Packleader", "Wolves follow you into the dark.", [t("wins", 20), { q: "lvl", gte: 8 }], { mods: { str: 1 }, bonus: { dmg: 6 } }],
    ["Moonheart", "The moon answers you, not the other way round.", [t("wins", 45), { q: "moral", gte: 50 }, { q: "lvl", gte: 13 }], { mods: { str: 1, wil: 1 }, bonus: { dmg: 8 } }],
  ],
  fae: [
    ["Lesser Fae", "Glamour and a long memory.", [], {}],
    ["Bargainer", "Five people owe you, and you know it.", [t("favors", 5)], { mods: { cha: 1 } }],
    ["Noble of the Court", "Your Court counts you among its own.", [t("favors", 12), { q: "any", of: [{ q: "standing", f: "hoarfrost", gte: 50 }, { q: "standing", f: "ember", gte: 50 }] }], { mods: { wil: 1 }, bonus: { dmg: 6 } }],
    ["Mantle-Touched", "Something old has noticed you, and approves.", [t("favors", 25), { q: "lvl", gte: 13 }], { mods: { wil: 1, cha: 1 }, bonus: { dmg: 8 } }],
  ],
  infernal: [
    ["Errand-Devil", "A soul with a promotion and no office.", [], {}],
    ["Dealmaker", "Five contracts closed.", [t("deals", 5)], { mods: { cha: 1 } }],
    ["Knight of the Deep", "Twenty contracts, and a body count to match.", [t("deals", 15), t("kills", 20)], { mods: { str: 1 }, bonus: { dmg: 8 } }],
    ["Prince-Apparent", "The Houses are measuring you for a throne.", [t("deals", 35), { q: "lvl", gte: 14 }], { mods: { str: 1, cha: 1 }, bonus: { dmg: 10 } }],
  ],
  celestial: [
    ["Foot Soldier", "One of a countless garrison, posted far from home.", [], {}],
    ["Sergeant of the Host", "You carried out orders, and you asked questions after.", [t("orders", 3)], { mods: { wil: 1 } }],
    ["Captain", "Sixty of the wicked fell to you.", [t("kills", 40), { q: "standing", f: "choir", gte: 40 }], { bonus: { dmg: 8, heal: 10 } }],
    ["Voice of the Choir", "When you speak, the silence above listens.", [t("kills", 80), { q: "lvl", gte: 14 }], { mods: { wil: 2 }, bonus: { dmg: 10 } }],
  ],
  dead: [
    ["Echo", "A cold spot, a flicker on a camera.", [], {}],
    ["Restless", "You can touch the world when you have to.", [{ q: "lvl", gte: 4 }], { mods: { wil: 1 } }],
    ["Poltergeist", "Rage gives you weight.", [t("kills", 12)], { bonus: { dmg: 10 } }],
    ["Wraith-Lord", "The Gloaming knows your name and steps aside.", [t("kills", 35), { q: "lvl", gte: 12 }], { mods: { wil: 2 }, bonus: { dmg: 10 } }],
  ],
  ravenous: [
    ["Hungry", "You eat. You hide it. Mostly.", [], {}],
    ["Stalker", "Fifteen meals, and nobody has caught on.", [t("feeds", 15)], { mods: { spd: 1 } }],
    ["Devourer", "You've worn the faces of the people you've eaten.", [t("feeds", 40), t("kills", 15)], { mods: { str: 1 }, bonus: { dmg: 8 } }],
    ["Famine", "Towns empty when you come through.", [t("feeds", 80), { q: "lvl", gte: 13 }], { mods: { str: 1, end: 1 }, bonus: { dmg: 10 } }],
  ],
  skinchanger: [
    ["Mimic", "You can wear one face convincingly.", [], {}],
    ["Faceless", "Five faces in the drawer.", [t("faces", 5)], { mods: { spd: 1 }, bonus: { dodge: 5 } }],
    ["Many-Skinned", "You could be anyone in this city.", [t("faces", 12)], { mods: { cha: 1 }, bonus: { dodge: 8 } }],
    ["Nobody At All", "Your own face is a rumor.", [t("faces", 25), { q: "lvl", gte: 12 }], { mods: { cha: 1, spd: 1 }, bonus: { dodge: 10 } }],
  ],
  spiritkin: [
    ["Young Spirit", "One tail, one trick, a lot of potential.", [], {}],
    ["Three-Tailed", "Three tails. Mischief has turned into power.", [{ q: "lvl", gte: 5 }], { mods: { wil: 1 }, bonus: { dodge: 5 } }],
    ["Six-Tailed", "Thunder answers when you call.", [{ q: "lvl", gte: 10 }, t("rites", 5)], { mods: { wil: 1 }, bonus: { dmg: 8 } }],
    ["Nine-Tailed", "You are the kind of thing other spirits pray to.", [{ q: "lvl", gte: 15 }, { q: "moral", gte: 40 }], { mods: { wil: 2 }, bonus: { dmg: 10 } }],
  ],
  believed: [
    ["Half-Remembered", "A name on a few old stones.", [], {}],
    ["Answered", "Five prayers answered. People talk.", [t("prayers", 5)], { mods: { cha: 1 } }],
    ["Worshipped", "A congregation of your own.", [t("prayers", 15), { q: "power", gte: 30 }], { mods: { wil: 1 }, bonus: { heal: 10 } }],
    ["Rekindled", "Your name is on lips again, and it burns.", [t("prayers", 35), { q: "lvl", gte: 13 }], { mods: { wil: 1, cha: 1 }, bonus: { dmg: 10 } }],
  ],
  mythborn: [
    ["Wakening", "The legend in your blood has only started to stir.", [], {}],
    ["Named Beast", "Someone has written about you.", [t("kills", 15)], { mods: { str: 1 } }],
    ["Old Story", "The kind of thing that becomes a constellation.", [t("kills", 40), { q: "lvl", gte: 10 }], { bonus: { dmg: 10, def: 6 } }],
    ["Myth Made Flesh", "You were here before the city, and you'll be here after.", [t("kills", 80), { q: "lvl", gte: 15 }], { mods: { str: 1, end: 1 }, bonus: { dmg: 10 } }],
  ],
  crossing: [
    ["Unclaimed", "Two natures and no one who understands either.", [], {}],
    ["Balanced", "You've learned to stop them fighting each other.", [{ q: "lvl", gte: 5 }, { q: "moral", gte: 40 }], { mods: { wil: 1 } }],
    ["Bridge", "Both your peoples have started to listen to you.", [{ q: "lvl", gte: 10 }, t("wins", 25)], { bonus: { dmg: 8, def: 4 } }],
    ["Something New", "There has never been anything quite like you.", [{ q: "lvl", gte: 15 }, { q: "moral", gte: 50 }], { mods: { str: 1, wil: 1 }, bonus: { dmg: 10 } }],
  ],
};

// faction rank N (1..3) needs these; rank 2 and 3 also need the faction's trial (flag trial_<fac>_<N>)
export const FACTION_RANK_REQ = [
  null,
  { standing: 40, days: 10, deeds: 3, lvl: 3 },
  { standing: 60, days: 30, deeds: 8, lvl: 7, trial: true },
  { standing: 85, days: 70, deeds: 15, lvl: 11, trial: true },
];
export const FACTION_RANK_BONUS = [{}, { bonus: { def: 3, cash: 5 } }, { bonus: { def: 5, cash: 10, dmg: 4 } }, { bonus: { def: 8, cash: 15, dmg: 8 } }];

export const HUNTER_RANKS = [
  ["Unlicensed", "Anyone can read a posting.", [], {}],
  ["Tracker", "Three bounties brought in.", [t("bounties", 3)], { skills: { investigation: 1 } }],
  ["Bounty Hunter", "Ten bounties. Posters ask for you by name.", [t("bounties", 10)], { bonus: { dmg: 5, cash: 10 } }],
  ["Manhunter", "Twenty-five. When your name is on a posting, the target leaves town.", [t("bounties", 25)], { bonus: { dmg: 8, crit: 5, cash: 15 } }],
];
