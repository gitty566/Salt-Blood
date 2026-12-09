// The Becoming: what every kind shares. Deeds leave residue in ten Currents;
// each kind is fed by different ones (its Hunger), changes in its own place and
// hour (its Rite), and pays for every gift with something of itself.

/** the ten Currents a deed can feed */
export const CURRENTS = {
  blood: { n: "Blood", icon: "blood", col: "#d0483a", d: "Fights won, kills, the fear you put into people." },
  appetite: { n: "Appetite", icon: "mouth-watering", col: "#e0875a", d: "Feeding, indulging, taking what you want." },
  ties: { n: "Ties", icon: "linked-rings", col: "#e6b55c", d: "Friends, lovers, the bound and the made." },
  word: { n: "Word", icon: "scroll-quill", col: "#c9b37a", d: "Bargains, debts, oaths kept and called in." },
  veil: { n: "Veil", icon: "hood", col: "#8a7fc4", d: "Quiet acts, cover-ups, secrets kept." },
  spectacle: { n: "Spectacle", icon: "sun-radiations", col: "#f0d26a", d: "Being seen. Loud acts, legends, the Veil straining." },
  ward: { n: "Ward", icon: "shield", col: "#7fb6d9", d: "Protecting, healing, guarding, mercy." },
  lore: { n: "Lore", icon: "open-book", col: "#6fc2a8", d: "Cases, research, scrying, reading people." },
  ruin: { n: "Ruin", icon: "broken-skull", col: "#9b4a6a", d: "Cruelty, destruction, conscience spent." },
  wild: { n: "Wild", icon: "wolf-howl", col: "#7fae5c", d: "The Beyond, the moon, wild places at night." },
};
export const CURRENT_IDS = Object.keys(CURRENTS);

/** what a dominant Current says about how you've lived, for the Turning scene */
export const LIVED = {
  blood: "You've fought more than you've talked, lately.",
  appetite: "You've fed, and fed, and it hasn't been enough.",
  ties: "You've let people in. Some of them belong to you now.",
  word: "You've made promises, and called in the ones made to you.",
  veil: "You've kept to the dark, and the dark has kept you.",
  spectacle: "You've been seen. The city has started telling stories.",
  ward: "You've stood between people and what wanted them.",
  lore: "You've asked questions, and some of them answered back.",
  ruin: "You've broken things that won't mend.",
  wild: "You've spent your nights where the city ends.",
};

// Rites: where and when a pending Turning can be answered. `test` is a list
// of conditions (play/effects.js COND); `where` tells the player where to go.
const HOME_NIGHT = { where: "your home or a haven, after dark", test: [{ q: "athome" }, { q: "night" }] };

/**
 * Natures. hunger: Current weights (missing ones count 0.15). rite. open: the
 * Turning's first line. adj: groove adjectives that override the defaults.
 */
export const NATURES = {
  mortal: {
    hunger: { ward: 1, lore: 0.9, blood: 0.6, word: 0.6, ties: 0.5, veil: 0.4 },
    rite: { where: "your home, in the morning, after a night you didn't sleep", test: [{ q: "athome" }, { q: "slot", in: [0] }] },
    open: "You haven't slept. You sit at the kitchen table with cold coffee and realise you're not the person who moved in here.",
    adj: { hushed: "Patient", brazen: "Reckless", intimate: "Personal", sweeping: "Practised", gentle: "Kind", cruel: "Hard", rooted: "Home-Turf", roaming: "Road-Worn", nocturne: "Night-Shift", daylit: "Daylight" },
  },
  practitioner: {
    hunger: { lore: 1, word: 0.8, ward: 0.7, wild: 0.4, spectacle: 0.4, veil: 0.4 },
    rite: { where: "a sacred place or your home, after dark", test: [{ q: "use", in: ["sacred", "home"] }, { q: "night" }] },
    open: "The candles lean toward you. The Craft wants to talk, and it isn't asking.",
    adj: { hushed: "Whispered", brazen: "Shouted", intimate: "Sympathetic", sweeping: "Broadcast", gentle: "White", cruel: "Black", rooted: "Hearth", roaming: "Hedge", nocturne: "Midnight", daylit: "Noonday" },
  },
  vampire: {
    hunger: { appetite: 1, ties: 0.8, veil: 0.8, blood: 0.5, ruin: 0.4, word: 0.4 },
    rite: HOME_NIGHT,
    open: "You wake early, in the dark, with the blood in you turning over slow and cold.",
    adj: { hushed: "Velvet", brazen: "Naked", intimate: "Bloodbound", sweeping: "Courtly", gentle: "Tender", cruel: "Red", rooted: "Haven-Born", roaming: "Hunting", nocturne: "Moonless", daylit: "Sunproof" },
  },
  werewolf: {
    hunger: { blood: 1, wild: 1, ward: 0.7, ties: 0.6, appetite: 0.4 },
    rite: { where: "out in the open, at night, with the moon at least half full", test: [{ q: "use", in: ["wild", "public", "lair"] }, { q: "night" }, { q: "moonLit" }] },
    open: "The moon finds you. Your bones start arguing about what shape they ought to be.",
    adj: { hushed: "Stalking", brazen: "Howling", intimate: "Pack", sweeping: "Territorial", gentle: "Guardian", cruel: "Savage", rooted: "Den", roaming: "Ranging", nocturne: "Moonlit", daylit: "Sun-Wolf" },
  },
  fae: {
    hunger: { word: 1, wild: 0.8, spectacle: 0.5, ties: 0.5, veil: 0.4 },
    rite: { where: "a wild place or a threshold (a gate, a bridge, a crossroads), at dawn or dusk", test: [{ q: "any", of: [{ q: "use", in: ["wild"] }, { q: "tag", in: ["gate", "bridge", "crossroads", "grove", "park"] }] }, { q: "slot", in: [0, 2] }] },
    open: "The light goes the colour it only goes at the edges of the day, and the Courts remember you exist.",
    adj: { hushed: "Whispered", brazen: "Glittering", intimate: "Sworn", sweeping: "Revel", gentle: "Summer", cruel: "Winter", rooted: "Hollow-Hill", roaming: "Wayward", nocturne: "Starlit", daylit: "Gilded" },
  },
  infernal: {
    hunger: { word: 1, appetite: 0.8, ruin: 0.7, spectacle: 0.4, ties: 0.4 },
    rite: { where: "a crossroads or a public place, after dark", test: [{ q: "any", of: [{ q: "tag", in: ["crossroads"] }, { q: "use", in: ["public", "social"] }] }, { q: "night" }] },
    open: "Someone below has opened your file. You can smell the sulphur from here.",
    adj: { hushed: "Fine-Print", brazen: "Brimstone", intimate: "Signed", sweeping: "Wholesale", gentle: "Generous", cruel: "Predatory", rooted: "Home-Office", roaming: "Travelling", nocturne: "Witching", daylit: "Broad-Day" },
  },
  celestial: {
    hunger: { ward: 1, spectacle: 0.6, lore: 0.5, blood: 0.5, ties: 0.4 },
    rite: { where: "a sacred place", test: [{ q: "use", in: ["sacred"] }] },
    open: "The silence above you, which has said nothing for a long time, clears its throat.",
    adj: { hushed: "Still", brazen: "Radiant", intimate: "Guardian", sweeping: "Choral", gentle: "Merciful", cruel: "Wrathful", rooted: "Sanctified", roaming: "Pilgrim", nocturne: "Vigil", daylit: "Noon" },
  },
  dead: {
    hunger: { ties: 0.8, veil: 0.8, ruin: 0.6, lore: 0.6, ward: 0.3 },
    rite: { where: "the place you're tethered to (home)", test: [{ q: "athome" }] },
    open: "The house remembers you, louder than usual. The walls lean in.",
    adj: { hushed: "Unseen", brazen: "Shrieking", intimate: "Clinging", sweeping: "Spreading", gentle: "Lingering", cruel: "Vengeful", rooted: "Tethered", roaming: "Drifting", nocturne: "Midnight", daylit: "Noonday" },
  },
  ravenous: {
    hunger: { appetite: 1, blood: 0.9, ruin: 0.7, wild: 0.6, veil: 0.4 },
    rite: { where: "somewhere wild, alone, with nobody else around", test: [{ q: "use", in: ["wild", "lair"] }, { q: "alone" }] },
    open: "Out here, alone, your hunger stops pretending to be you.",
    adj: { hushed: "Lurking", brazen: "Gorging", intimate: "Fixated", sweeping: "Ravening", gentle: "Restrained", cruel: "Starving", rooted: "Larder", roaming: "Prowling", nocturne: "Night-Mouthed", daylit: "Daylight" },
  },
  skinchanger: {
    hunger: { veil: 1, wild: 0.8, lore: 0.5, appetite: 0.5, ties: 0.3 },
    rite: { where: "anywhere at all, as long as nobody is watching", test: [{ q: "alone" }] },
    open: "Nobody's looking. Your skin notices, and starts to loosen.",
    adj: { hushed: "Unnoticed", brazen: "Shed", intimate: "Mirrored", sweeping: "Many-Faced", gentle: "Soft-Pelted", cruel: "Venomous", rooted: "Burrow", roaming: "Wandering", nocturne: "Night-Eyed", daylit: "Sun-Basking" },
  },
  spiritkin: {
    hunger: { wild: 0.9, ties: 0.8, word: 0.6, ward: 0.5, spectacle: 0.4 },
    rite: { where: "a shrine or a wild place", test: [{ q: "use", in: ["sacred", "wild"] }] },
    open: "Incense you didn't light, a wind you didn't feel come in. The old spirits are paying a visit.",
    adj: { hushed: "Fox-Quiet", brazen: "Thunderous", intimate: "Familiar", sweeping: "Festival", gentle: "Blessed", cruel: "Trickster's", rooted: "Shrine", roaming: "Wandering", nocturne: "Lantern", daylit: "Bright" },
  },
  believed: {
    hunger: { ties: 1, spectacle: 0.9, word: 0.6, ward: 0.5 },
    rite: { where: "a shrine, or anywhere one of your followers is with you", test: [{ q: "any", of: [{ q: "use", in: ["sacred"] }, { q: "bondHere", t: "follower" }] }] },
    open: "Somebody, somewhere, is saying your name with their eyes closed. It reaches you all at once.",
    adj: { hushed: "Secret", brazen: "Proclaimed", intimate: "Devoted", sweeping: "Congregational", gentle: "Benevolent", cruel: "Jealous", rooted: "Templed", roaming: "Itinerant", nocturne: "Vesper", daylit: "Matins" },
  },
  mythborn: {
    hunger: { spectacle: 1, blood: 0.8, appetite: 0.6, wild: 0.5, ruin: 0.4 },
    rite: { where: "your lair (home)", test: [{ q: "any", of: [{ q: "athome" }, { q: "use", in: ["lair"] }] }] },
    open: "The story they tell about you has grown a chapter. You feel it settle into your bones.",
    adj: { hushed: "Half-Remembered", brazen: "Legendary", intimate: "Hoarded", sweeping: "Epic", gentle: "Noble", cruel: "Monstrous", rooted: "Lair-Bound", roaming: "Questing", nocturne: "Midnight", daylit: "Sunlit" },
  },
  crossing: {
    hunger: null, // the average of the parents (play/becoming.js)
    rite: null, // either parent's
    open: "Both halves of you wake at once, and for a while neither one is in charge.",
    adj: { hushed: "Blended", brazen: "Clashing", intimate: "Twinned", sweeping: "Spilling", gentle: "Balanced", cruel: "Torn", rooted: "Grounded", roaming: "Restless", nocturne: "Dusk-Born", daylit: "Dawn-Born" },
  },
};

// ---------------- grooves ----------------
/** the five axes every use of an ability records, and their two poles */
export const AXES = {
  noise: ["hushed", "brazen"],
  reach: ["intimate", "sweeping"],
  heart: ["gentle", "cruel"],
  ground: ["rooted", "roaming"],
  hour: ["nocturne", "daylit"],
};
/** what each pole does once it sets */
export const POLES = {
  hushed: { n: "Hushed", d: "Makes no noise, and lands a little more often.", loud: 0, odds: 5 },
  brazen: { n: "Brazen", d: "Hits 40% harder, and makes more noise.", scale: 1.4, loudAdd: 2 },
  intimate: { n: "Intimate", d: "60% stronger on someone bound to you, made by you, or family.", scaleBound: 1.6 },
  sweeping: { n: "Sweeping", d: "Reaches up to two more people here, for half again the cost.", extra: 2, costMult: 1.5 },
  gentle: { n: "Gentle", d: "Whoever it touches warms to you, and it sits easier on your conscience.", opinion: 6, moral: 1 },
  cruel: { n: "Cruel", d: "Yields half again as much, and costs you conscience.", yield: 1.5, moral: -2 },
  rooted: { n: "Rooted", d: "Costs 40% less at home, in a haven, or on ground you've marked.", costHome: 0.6 },
  roaming: { n: "Roaming", d: "Ready a day sooner.", cd: -1 },
  nocturne: { n: "Nocturne", d: "Much likelier to work at night, less likely by day.", oddsNight: 10, oddsDay: -10 },
  daylit: { n: "Daylit", d: "Likelier to work in daylight.", oddsDay: 10 },
};
/** how each axis is read at the moment of use (for the Powers screen) */
export const AXIS_TEXT = {
  noise: "A use that strains the Veil leans Brazen; one that doesn't (quiet by nature, or quieted) leans Hushed.",
  reach: "On someone bound to you, made by you, family or a friend leans Intimate; on strangers leans Sweeping.",
  heart: "When it works without hurting anyone and your conscience is whole, it leans Gentle; when it harms, or you're far gone, Cruel.",
  ground: "At home, a haven or ground you've marked leans Rooted; anywhere else, Roaming.",
  hour: "Used at night leans Nocturne; by day, Daylit. (Abilities that only work after dark don't lean either way.)",
};
/** uses before a groove can set, and the share of one pole it needs */
export const GROOVE = { first: 6, second: 15, share: 0.65 };

// ---------------- prices ----------------
// A price is a mods source (core/mods.js) plus:
//   flags (restrictions play/becoming.js enforces), weak: { dmgType: +share taken },
//   meter.erupt (your Eruption comes that much sooner), tie: true (someone close pulls away),
//   stack: true (can be paid more than once).
export const RESTRICTIONS = {
  sunsick: "Daylight hurts: acting outdoors by day costs you health.",
  bloodOnly: "Only feeding on someone eases you fully; anything else works half as well.",
  homebound: "Your power only comes back on nights you end at home or in a haven.",
  seenTrue: "The Veil strains half again as much around anything you do.",
  oathbound: "Every bond of yours that breaks costs you conscience.",
  uncanny: "Ordinary people warm to you more slowly.",
  hunted: "Hunters and rivals notice you sooner when they look for something to break.",
};

export const GENERIC_PRICES = {
  g_sleep: { n: "Thin Sleep", d: "Rest gives back less than it used to.", bonus: { heal: -15 }, stack: true },
  g_pull: { n: "A Deeper Pull", d: "Your nature pushes harder every day.", meter: { pressureDaily: 12 }, stack: true },
  g_edge: { n: "Closer to the Edge", d: "It takes less to tip you over.", meter: { erupt: 6 }, stack: true },
  g_drift: { n: "Drifting", d: "People feel the distance in you.", mods: { cha: -1 }, stack: true },
  g_brittle: { n: "Brittle", d: "Something in you breaks easier now.", hp: -6, stack: true },
  g_dim: { n: "Dimmer", d: "Your power comes back slower.", meter: { powerDaily: -1 }, stack: true },
  g_strange: { n: "Strange", d: "There's something off about you, and ordinary people can tell.", flags: ["uncanny"] },
  g_noticed: { n: "Noticed", d: "You're harder to overlook, for the wrong people.", flags: ["hunted"] },
  g_distance: { n: "Distance", d: "Someone who loves you can't quite reach you anymore.", tie: true, stack: true },
};
