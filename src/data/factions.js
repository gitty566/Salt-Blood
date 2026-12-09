// Factions (lore bible §5). All run on the same simulation.
// res: starting resources 0-100 (wealth, muscle, secrecy, lore).
// goals: doctrine weights for the weekly planner (higher = favored).
// kinds: [kind.lineage, weight] used to generate members.
// opposes: cosmic Pressures this faction fights when a threat of that type rises.
// vis: how much Veil Strain its routine actions cause (0 quiet .. 1 loud).
// ranks: 4 titles, low to high.

export const BLOCS = {
  watch: "Mortal Watch",
  craft: "Practitioners",
  blood: "The Blooded",
  wild: "Wild & Fae",
  cosmic: "Above & Below",
  street: "The Street",
};

const R = (w, m, s, l) => ({ wealth: w * 20, muscle: m * 20, secrecy: s * 20, lore: l * 20 });

export const FACTIONS = {
  lantern: {
    floor: 4, // reinforcements from outside the four cities keep at least this many
    n: "The Lantern Society", short: "Lantern", bloc: "watch", icon: "lantern",
    d: "Scholars, archivists and lamplighters keeping the oldest record of the dark. Knowledge is the only weapon that lasts.",
    res: R(3, 2, 4, 5), vis: 0.1, signatory: false, opposes: ["hollowing", "wildgrowth"],
    goals: { expand: 0.5, defend: 1, recruit: 1, rite: 0.3, research: 1.6, hunt: 1, coverup: 0.6, business: 0.3, raid: 0.2, diplomacy: 1 },
    kinds: [["mortal.scholar", 5], ["mortal.marked", 2], ["mortal.sensitive", 2], ["mortal.hunter", 2], ["practitioner.wardwright", 1]],
    ranks: ["Reader", "Lamplighter", "Keeper", "Archivist"],
  },
  roadhouse: {
    floor: 6, // reinforcements from outside the four cities keep at least this many
    n: "The Roadhouse Circuit", short: "Roadhouse", bloc: "watch", icon: "sawed-off-shotgun",
    d: "Independent hunters who meet at roadhouses, trade lore over whiskey, and kill monsters for no pay and less thanks.",
    res: R(1, 3, 3, 3), vis: 0.35, signatory: false, opposes: ["hollowing", "wildgrowth", "stillness"],
    goals: { expand: 0.4, defend: 1, recruit: 1, hunt: 2.2, raid: 1.2, business: 0.4, coverup: 0.3, diplomacy: 0.4 },
    kinds: [["mortal.hunter", 7], ["mortal.marked", 2], ["vampire.nightwalker", 1], ["mortal.investigator", 1]],
    ranks: ["Greenhorn", "Hand", "Hunter", "Legend"],
  },
  families: {
    floor: 4, // reinforcements from outside the four cities keep at least this many
    n: "The Old Families", short: "Families", bloc: "watch", icon: "family-house",
    d: "Founding families in every city, bound by marriage and a shared ledger. The town comes first, and the families run the town.",
    res: R(4, 2, 4, 2), vis: 0.05, signatory: false, opposes: ["hollowing"],
    goals: { expand: 1, defend: 1.4, recruit: 0.6, coverup: 1.8, business: 1.2, enforce: 0.6, diplomacy: 1.2, raid: 0.2 },
    kinds: [["mortal.investigator", 2], ["mortal.scholar", 2], ["mortal.hunter", 2], ["practitioner.hearthcraft", 1]],
    ranks: ["Neighbor", "Trustee", "Elder", "Founder"],
  },
  meridian: {
    floor: 6, // reinforcements from outside the four cities keep at least this many
    n: "The Meridian Institute", short: "Meridian", bloc: "watch", icon: "radar-dish",
    d: "A research foundation with private security. Inside, rationalist practitioners who believe the supernatural is a disease of belief, and that they are the cure.",
    res: R(5, 4, 4, 3), vis: 0.15, signatory: false, opposes: ["wildgrowth"], serves: "stillness",
    goals: { expand: 0.8, defend: 1, recruit: 0.8, contain: 2, raid: 1, research: 1.2, business: 0.8, coverup: 1.2, diplomacy: 0.3 },
    kinds: [["mortal.investigator", 4], ["practitioner.paradigm", 2], ["mortal.hunter", 3], ["mortal.scholar", 1]],
    ranks: ["Contractor", "Agent", "Director", "Overseer"],
  },
  assembly: {
    floor: 5, // reinforcements from outside the four cities keep at least this many
    n: "The Grey Assembly", short: "Assembly", bloc: "craft", icon: "wizard-staff",
    d: "The governing body of recognized practitioners. Its Wardens of the Edict carry grey cloaks and blades that cut through spells.",
    res: R(3, 3, 4, 5), vis: 0.2, signatory: true, opposes: ["hollowing", "stillness"],
    goals: { expand: 0.6, defend: 1.2, recruit: 1, rite: 1, enforce: 1.8, research: 1, raid: 1, diplomacy: 1, business: 0.3 },
    kinds: [["practitioner.wardwright", 6], ["practitioner.paradigm", 1], ["practitioner.rootsworn", 1], ["practitioner.hearthcraft", 1]],
    ranks: ["Apprentice", "Practitioner", "Warden", "Chair"],
  },
  covens: {
    floor: 3, // reinforcements from outside the four cities keep at least this many
    n: "The Ancestral Covens", short: "Covens", bloc: "craft", icon: "cauldron",
    d: "Bloodline covens drawing on their honored dead. The line comes first; never again will vampires rule the city.",
    res: R(2, 2, 3, 4), vis: 0.3, signatory: false, opposes: ["hollowing"],
    goals: { expand: 1, defend: 1.4, recruit: 1, rite: 1.8, raid: 0.9, business: 0.5, diplomacy: 0.6, coverup: 0.6 },
    kinds: [["practitioner.hearthcraft", 7], ["practitioner.siphon", 1], ["crossing.wolfwitch", 1], ["mortal.sensitive", 1]],
    ranks: ["Novice", "Sister", "Elder", "Regent"],
  },
  hallowmere: {
    floor: 4, // reinforcements from outside the four cities keep at least this many
    n: "Hallowmere Academy", short: "Hallowmere", bloc: "craft", icon: "graduate-cap",
    d: "A boarding school for young monsters learning control. Neutral by treaty, and sitting on top of something that must stay sealed.",
    res: R(3, 2, 3, 3), vis: 0.15, signatory: true, opposes: ["stillness", "hollowing"],
    goals: { defend: 1.8, recruit: 1.6, research: 0.8, diplomacy: 1.5, coverup: 0.8, rite: 0.5, expand: 0.2 },
    kinds: [["practitioner.hearthcraft", 2], ["werewolf.bitten", 2], ["vampire.sired", 2], ["fae.changeling", 1], ["spiritkin.fox", 1], ["crossing.hexblood", 1]],
    ranks: ["Student", "Prefect", "Teacher", "Headmaster"],
  },
  concordat: {
    floor: 4, // reinforcements from outside the four cities keep at least this many
    n: "The Concordat", short: "Concordat", bloc: "blood", icon: "female-vampire",
    d: "The vampire establishment. Princes, courts, and the Velvet Houses, hidden behind money and manners. The Hush above all.",
    res: R(5, 3, 5, 3), vis: 0.2, signatory: true, opposes: ["wildgrowth"],
    goals: { expand: 1.2, defend: 1.2, recruit: 0.8, coverup: 1.8, business: 1.6, enforce: 1, raid: 0.7, diplomacy: 1.2, feed: 0.6 },
    kinds: [["vampire.sired", 4], ["vampire.velvet", 3], ["vampire.gravebound", 1], ["mortal.investigator", 1]],
    ranks: ["Fledge", "Retainer", "Courtier", "Prince"],
  },
  freeblood: {
    floor: 3, // reinforcements from outside the four cities keep at least this many
    n: "The Free Blood", short: "Free Blood", bloc: "blood", icon: "vampire-cape",
    d: "Young vampires who think the elders stole eternity. Half gang, half movement, and they hold the Quarter.",
    res: R(2, 4, 2, 1), vis: 0.6, signatory: false, opposes: [],
    goals: { expand: 2, defend: 1, recruit: 1.6, raid: 1.4, business: 0.8, feed: 1.2, diplomacy: 0.4 },
    kinds: [["vampire.sired", 8], ["crossing.bloodmoon", 1], ["vampire.nightwalker", 1]],
    ranks: ["Stray", "Runner", "Lieutenant", "Monarch of the Quarter"],
  },
  throne: {
    floor: 6, // reinforcements from outside the four cities keep at least this many
    n: "The Crimson Throne", short: "Throne", bloc: "blood", icon: "evil-bat",
    d: "A monstrous empire behind flesh masks. Humanity is livestock and the Grey Assembly must burn.",
    res: R(4, 5, 3, 3), vis: 0.7, signatory: true, opposes: [], serves: "hollowing",
    goals: { expand: 1.6, defend: 0.8, recruit: 1.2, raid: 1.8, rite: 1, feed: 1.4, business: 0.6, diplomacy: 0.3 },
    kinds: [["vampire.maskborne", 6], ["vampire.sired", 2], ["mortal.investigator", 1]],
    ranks: ["Thrall", "Blooded", "Noble", "Lord of the Long Night"],
  },
  eldest: {
    floor: 3, // reinforcements from outside the four cities keep at least this many
    n: "The Eldest", short: "Eldest", bloc: "blood", icon: "vampire-dracula",
    d: "The surviving Firstborn and their get. Fewer than twenty, mostly asleep, occasionally rewriting a city in an evening.",
    res: R(5, 5, 5, 4), vis: 0.05, signatory: false, opposes: [], rare: true,
    goals: { research: 1, diplomacy: 0.6, coverup: 1, raid: 0.3, rite: 0.6 },
    kinds: [["vampire.sired", 1], ["vampire.gravebound", 1]],
    ranks: ["Get", "Get", "Elder", "Firstborn"],
  },
  moonbound: {
    floor: 8, // reinforcements from outside the four cities keep at least this many
    n: "The Moonbound Nations", short: "Moonbound", bloc: "wild", icon: "wolf-head",
    d: "A confederacy of wolf Nations and their packs. Land, pack, moon, and no vampire will ever hold the bayou.",
    res: R(1, 5, 3, 3), vis: 0.45, signatory: true, opposes: ["hollowing", "stillness"],
    goals: { expand: 1.4, defend: 1.6, recruit: 1.2, raid: 1.2, rite: 0.7, hunt: 1, diplomacy: 0.5 },
    kinds: [["werewolf.moonborn", 3], ["werewolf.bitten", 3], ["werewolf.ragekin", 3], ["werewolf.lesser", 1], ["practitioner.rootsworn", 1]],
    ranks: ["Cub", "Packmate", "Alpha", "Elder of the Nation"],
  },
  hoarfrost: {
    floor: 3, // reinforcements from outside the four cities keep at least this many
    n: "The Hoarfrost Court", short: "Hoarfrost", bloc: "wild", icon: "snowflake-1",
    d: "The Court of Long Nights: predators who keep the wall at the edge of everything. Cruelty is a tool.",
    res: R(3, 4, 5, 4), vis: 0.25, signatory: true, opposes: ["hollowing"],
    goals: { expand: 0.35, defend: 1, recruit: 0.8, rite: 1.2, bargain: 1.8, raid: 0.6, diplomacy: 1 },
    kinds: [["fae.hoarfrost", 6], ["fae.wildling", 2], ["fae.changeling", 1], ["fae.forgefolk", 1]],
    ranks: ["Vassal", "Retainer", "Knight", "Lady"],
  },
  ember: {
    floor: 3, // reinforcements from outside the four cities keep at least this many
    n: "The Ember Court", short: "Ember", bloc: "wild", icon: "sunflower",
    d: "The Court of High Summer: warmth, growth, fire and wild love. Kinder, not nicer.",
    res: R(3, 4, 5, 4), vis: 0.25, signatory: true, opposes: ["hollowing", "stillness"], serves: "wildgrowth",
    goals: { expand: 0.35, defend: 1, recruit: 1, rite: 1.2, bargain: 1.6, raid: 0.5, diplomacy: 1 },
    kinds: [["fae.ember", 6], ["fae.wildling", 2], ["fae.changeling", 1], ["fae.tidefolk", 1]],
    ranks: ["Vassal", "Retainer", "Knight", "Lady"],
  },
  choir: {
    floor: 3, // reinforcements from outside the four cities keep at least this many
    n: "The Choir", short: "Choir", bloc: "cosmic", icon: "angel-wings",
    d: "The angels left on Earth after the Silence. Some wait for orders, some invent them, and some have gone quiet.",
    res: R(1, 5, 4, 4), vis: 0.3, signatory: false, opposes: ["hollowing"],
    goals: { hunt: 1.8, raid: 1.2, research: 0.8, recruit: 0.5, defend: 0.6, enforce: 1, diplomacy: 0.2 },
    kinds: [["celestial.host", 6], ["celestial.nephilim", 1], ["celestial.psychopomp", 2]],
    ranks: ["Soldier", "Principality", "Throne", "Seraph"],
  },
  deep: {
    floor: 5, // reinforcements from outside the four cities keep at least this many
    n: "The Deep Houses", short: "Deep", bloc: "cosmic", icon: "devil-mask",
    d: "Three rival infernal Houses under an empty throne. Contracts, crossroads and souls.",
    res: R(4, 4, 4, 4), vis: 0.4, signatory: true, opposes: [], serves: "hollowing",
    goals: { expand: 0.6, defend: 0.8, recruit: 1, bargain: 2, raid: 0.9, rite: 0.8, business: 1, diplomacy: 0.8 },
    kinds: [["infernal.demon", 5], ["infernal.broker", 3], ["infernal.cambion", 1], ["infernal.fallen", 1]],
    ranks: ["Smoke", "Broker", "Duke", "Prince of the Pit"],
  },
  coinbound: {
    floor: 3, // reinforcements from outside the four cities keep at least this many
    n: "The Coinbound", short: "Coinbound", bloc: "cosmic", icon: "two-coins",
    d: "Bearers of the Thirty Coins: two minds in every body, and the older one wants the world to end.",
    res: R(4, 4, 5, 5), vis: 0.3, signatory: false, opposes: [], serves: "hollowing", rare: true,
    goals: { recruit: 1.4, rite: 1.6, raid: 1, research: 1, bargain: 0.8 },
    kinds: [["infernal.coinbound", 1]],
    ranks: ["Bearer", "Bearer", "Elder Bearer", "First Bearer"],
  },
  hpc: {
    floor: 5, // reinforcements from outside the four cities keep at least this many
    n: "Halvorsen-Pike Consolidated", short: "Halvorsen-Pike", bloc: "cosmic", icon: "briefcase",
    d: "Energy, pharmaceuticals, real estate. Its subsidiaries poison sacred groves, and its board serves the Hollowing.",
    res: R(5, 3, 4, 2), vis: 0.1, signatory: false, opposes: [], serves: "hollowing",
    goals: { expand: 1.4, business: 2.2, bargain: 0.8, raid: 0.6, coverup: 1, recruit: 0.7, diplomacy: 0.8 },
    kinds: [["mortal.investigator", 3], ["werewolf.ragekin", 1], ["infernal.cambion", 1], ["mortal.hunter", 2]],
    ranks: ["Employee", "Manager", "Vice President", "Board"],
  },
  marchetti: {
    n: "The Marchetti Family", short: "Marchetti", bloc: "street", icon: "fedora", crime: true,
    d: "Old Greywater mob, signatories of the Accords, with a practitioner on retainer.",
    res: R(4, 3, 3, 1), vis: 0.15, signatory: true, opposes: [],
    goals: { expand: 1.2, defend: 1.2, business: 2, raid: 1, recruit: 1, diplomacy: 0.8, coverup: 0.6 },
    kinds: [["mortal.investigator", 3], ["mortal.hunter", 3], ["practitioner.wardwright", 1]],
    ranks: ["Associate", "Soldier", "Captain", "Boss"],
  },
  kuroda: {
    n: "The Kuroda-gumi", short: "Kuroda", bloc: "street", icon: "katana", crime: true,
    d: "A disciplined syndicate whose patriarch has seven tails and a very long memory.",
    res: R(4, 3, 4, 2), vis: 0.1, signatory: true, opposes: [],
    goals: { expand: 1, defend: 1.2, business: 2, raid: 0.9, recruit: 0.8, diplomacy: 1, coverup: 0.8 },
    kinds: [["mortal.hunter", 3], ["spiritkin.fox", 2], ["mortal.investigator", 2]],
    ranks: ["Associate", "Soldier", "Captain", "Boss"],
  },
  volkov: {
    n: "The Volkov Bratva", short: "Volkov", bloc: "street", icon: "bear-head", crime: true,
    d: "A brotherhood that is also a pack. Their pakhan is an alpha who respects nothing but strength.",
    res: R(3, 4, 3, 1), vis: 0.4, signatory: false, opposes: [],
    goals: { expand: 1.6, defend: 1, business: 1.6, raid: 1.4, recruit: 1, diplomacy: 0.4 },
    kinds: [["werewolf.bitten", 5], ["mortal.hunter", 3]],
    ranks: ["Associate", "Soldier", "Captain", "Boss"],
  },
  lotus: {
    n: "The Golden Lotus", short: "Lotus", bloc: "street", icon: "lotus-flower", crime: true,
    d: "A triad whose oaths are sworn over a witch's flame, and binding past death.",
    res: R(4, 3, 4, 2), vis: 0.1, signatory: false, opposes: [],
    goals: { expand: 1, defend: 1.2, business: 2, raid: 0.8, recruit: 0.9, diplomacy: 1, coverup: 0.8 },
    kinds: [["mortal.hunter", 3], ["mortal.investigator", 2], ["practitioner.hearthcraft", 1]],
    ranks: ["Associate", "Soldier", "Captain", "Boss"],
  },
  saldana: {
    n: "Los Hermanos Saldaña", short: "Saldaña", bloc: "street", icon: "pistol-gun", crime: true,
    d: "Brothers who move Red, dried vampire blood. The high is godlike, and the habit is worse than any other.",
    res: R(4, 4, 2, 1), vis: 0.35, signatory: false, opposes: [],
    goals: { expand: 1.6, defend: 1, business: 2.2, raid: 1.2, recruit: 1, diplomacy: 0.5 },
    kinds: [["mortal.hunter", 5], ["vampire.sired", 1], ["mortal.investigator", 1]],
    ranks: ["Associate", "Soldier", "Captain", "Boss"],
  },
  ironwraiths: {
    n: "Iron Wraiths MC", short: "Iron Wraiths", bloc: "street", icon: "full-motorcycle-helmet", crime: true,
    d: "Highway outlaws, and every patched member is a spirit-warrior wolf. They ride for the land, and for themselves.",
    res: R(2, 4, 3, 2), vis: 0.35, signatory: false, opposes: ["hollowing"],
    goals: { expand: 1.4, defend: 1.4, business: 1.4, raid: 1.2, recruit: 0.9, hunt: 0.6, diplomacy: 0.4 },
    kinds: [["werewolf.ragekin", 5], ["mortal.hunter", 2]],
    ranks: ["Prospect", "Patch", "Road Captain", "President"],
  },
};

export const FACTION_IDS = Object.keys(FACTIONS);

// Starting stances (bible §5.9). Unlisted pairs are neutral.
// type: ally | treaty | neutral | rival | war
export const STANCES = [
  ["assembly", "throne", "war"],
  ["concordat", "freeblood", "rival"],
  ["concordat", "throne", "rival"],
  ["covens", "concordat", "rival"],
  ["covens", "freeblood", "war"],
  ["moonbound", "concordat", "rival"],
  ["moonbound", "throne", "war"],
  ["moonbound", "hpc", "war"],
  ["hoarfrost", "ember", "rival"],
  ["choir", "deep", "war"],
  ["choir", "coinbound", "war"],
  ["deep", "coinbound", "treaty"],
  ["roadhouse", "concordat", "rival"],
  ["roadhouse", "freeblood", "rival"],
  ["roadhouse", "throne", "rival"],
  ["roadhouse", "moonbound", "rival"],
  ["roadhouse", "deep", "rival"],
  ["lantern", "roadhouse", "ally"],
  ["lantern", "assembly", "treaty"],
  ["meridian", "assembly", "rival"],
  ["meridian", "covens", "rival"],
  ["families", "concordat", "treaty"],
  ["families", "roadhouse", "treaty"],
  ["hpc", "deep", "treaty"],
  ["hpc", "throne", "treaty"],
  ["marchetti", "kuroda", "rival"],
  ["volkov", "ironwraiths", "war"],
  ["saldana", "lotus", "rival"],
  ["saldana", "freeblood", "ally"],
  ["hallowmere", "assembly", "treaty"],
  ["hallowmere", "concordat", "treaty"],
  ["hallowmere", "covens", "treaty"],
  ["hallowmere", "moonbound", "treaty"],
  ["hallowmere", "families", "treaty"],
];

/** stance types in order of hostility, with planner modifiers */
export const STANCE_TYPES = {
  ally: { hostile: false, friendly: true, score: 2 },
  treaty: { hostile: false, friendly: true, score: 1 },
  neutral: { hostile: false, friendly: false, score: 0 },
  rival: { hostile: true, friendly: false, score: -1 },
  war: { hostile: true, friendly: false, score: -2 },
};
