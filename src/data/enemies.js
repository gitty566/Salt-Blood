// Enemy templates (conversion map §7). Two uses:
//   1. NPC-backed: a simulated NPC fights you; its lineage picks a template
//      (LINEAGE_FOE) and its might scales the numbers.
//   2. Creature-only: beasts and things that aren't people (no NPC record).
// lvl/hp/atk/def/spd at the template's base level; tags drive wards, powers and drops;
// weak/resist: damage multipliers; only: dies only to these types (otherwise it gets back up).

const E = (n, icon, lvl, hp, atk, def, spd, dmg, tags, o = {}) => ({ n, icon, lvl, hp, atk, def, spd, dmg, tags, weak: {}, resist: {}, abil: [], xp: 12 + lvl * 14, cash: 10 + lvl * 8, ...o });

const VAMP_WEAK = { wood: 2.4, nightrue: 2, sun: 3, fire: 1.6, moonbite: 2.5, ashheart: 3 };
const WOLF_WEAK = { silver: 2.2, wolfsbane: 2.4 };

export const ENEMIES = {
  // people (NPC-backed by lineage)
  thug: E("Thug", "brass-knuckles", 1, 34, 7, 1, 5, "phys", ["human"], { cash: 40 }),
  street_soldier: E("Street Soldier", "pistol-gun", 3, 50, 11, 3, 6, "phys", ["human"], { cash: 70, abil: [{ n: "Spray and Pray", pow: 1.4 }] }),
  hunter: E("Hunter", "lever-rifle", 3, 55, 12, 3, 7, "smart", ["human"], { abil: [{ n: "Silver Rounds", pow: 1.5 }, { n: "Net", stun: 1 }] }),
  officer: E("Police Officer", "police-badge", 3, 52, 10, 4, 6, "phys", ["human"], { cash: 20, abil: [{ n: "Taser", stun: 1 }] }),
  tactical: E("Tactical Unit", "kevlar-vest", 6, 85, 15, 8, 6, "phys", ["human"], { cash: 30, pack: [2, 3], abil: [{ n: "Breach and Clear", pow: 1.5 }] }),
  scholar: E("Lantern Scholar", "open-book", 2, 38, 9, 1, 5, "phys", ["human"], { abil: [{ n: "Binding Words", stun: 1 }] }),
  agent: E("Meridian Agent", "hidden", 4, 62, 13, 5, 7, "phys", ["human"], { resist: { magic: 0.6, psychic: 0.6 }, abil: [{ n: "Null Field", pow: 0.8, fx: { weaken: 2 } }] }),
  marked: E("Marked", "sun-radiations", 6, 90, 17, 5, 10, "holy", ["human"], { abil: [{ n: "The Calling", pow: 1.7 }] }),
  medium: E("Sensitive", "crystal-ball", 2, 34, 9, 1, 5, "psychic", ["human"], { abil: [{ n: "Keening", pow: 1.6, stun: 0.3 }] }),
  witch: E("Coven Witch", "witch-face", 3, 46, 13, 2, 6, "magic", ["human", "practitioner"], { weak: { phys: 1.3 }, abil: [{ n: "Burning Hex", pow: 1.5, dmg: "fire" }, { n: "Still", stun: 1 }] }),
  passion_witch: E("Passion Witch", "pentacle", 8, 120, 23, 5, 8, "magic", ["human", "practitioner"], { weak: { phys: 1.4 }, abil: [{ n: "Passion Blast", pow: 2 }, { n: "Triangle Curse", pow: 1.3, fx: { weaken: 2 } }] }),
  wardwright: E("Wardwright", "wizard-staff", 6, 95, 18, 6, 7, "magic", ["human", "practitioner"], { abil: [{ n: "Evocation", pow: 1.8, dmg: "fire" }, { n: "Shield", pow: 0 }] }),
  warden: E("Warden of the Edict", "rune-sword", 8, 130, 20, 7, 9, "magic", ["human", "practitioner"], { abil: [{ n: "Edict Blade", pow: 1.6, dmg: "silver" }, { n: "Fire", pow: 1.8, dmg: "fire" }] }),
  siphon: E("Siphon", "hand-of-god", 4, 55, 13, 3, 7, "magic", ["human", "practitioner"], { abil: [{ n: "Drain", pow: 1.3, fx: { drain: 0.5 } }] }),
  fledge: E("Fledgling", "vampire-dracula", 1, 40, 8, 2, 7, "phys", ["vampire", "undead"], { weak: VAMP_WEAK, pack: [1, 3] }),
  ripper: E("Ripper", "bloody-sword", 4, 70, 13, 4, 9, "phys", ["vampire", "undead"], { weak: VAMP_WEAK, abil: [{ n: "Frenzy", pow: 1.6, fx: { bleed: 2 } }] }),
  velvet: E("Velvet Feeder", "lips", 4, 60, 12, 3, 8, "psychic", ["vampire"], { weak: { holy: 1.5, fire: 1.4 }, abil: [{ n: "Feed on Fear", pow: 1.3, fx: { drain: 0.6 } }, { n: "Allure", stun: 1 }] }),
  maskborne: E("Maskborne", "bat-mask", 4, 70, 14, 4, 9, "phys", ["vampire", "undead"], { weak: { sun: 3, holy: 2.2, wood: 1.3 }, abil: [{ n: "Narcotic Spit", stun: 1 }] }),
  throne_noble: E("Throne Noble", "bat-mask", 10, 180, 24, 9, 12, "phys", ["vampire", "undead"], { weak: { sun: 3, holy: 2 }, abil: [{ n: "Blood-Sorcery", pow: 1.8, dmg: "magic" }] }),
  gravebound: E("Gravebound", "resting-vampire", 7, 120, 22, 6, 7, "phys", ["vampire", "undead"], { weak: { sun: 3, holy: 2.2, fire: 1.8, wood: 1.8, salt: 1.4 }, abil: [{ n: "Corpse Strength", pow: 1.9 }] }),
  nightwalker: E("Nightwalker", "heart-stake", 4, 60, 12, 3, 9, "wood", ["vampire", "human"], { weak: { wood: 1.4 } }),
  elder: E("Concordat Elder", "vampire-cape", 9, 160, 22, 8, 11, "phys", ["vampire", "undead"], { weak: { ashheart: 3, sun: 2, fire: 1.4, wood: 1.6 }, abil: [{ n: "Compel", stun: 1 }, { n: "Heart-Grab", pow: 2.1 }] }),
  firstborn: E("Firstborn", "vampire-cape", 14, 300, 30, 12, 14, "phys", ["vampire", "undead", "boss"], { weak: { ashheart: 3, nightrue: 1.4, fire: 1.2 }, only: ["ashheart"], boss: true, xp: 600, cash: 1500, abil: [{ n: "Heart Extraction", pow: 2.2 }, { n: "First Compulsion", stun: 1 }] }),
  werewolf: E("Werewolf", "werewolf", 3, 62, 12, 3, 8, "moonbite", ["wolf", "beast"], { weak: WOLF_WEAK, abil: [{ n: "Maul", pow: 1.5, fx: { bleed: 2 } }] }),
  alpha_wolf: E("Alpha", "wolf-head", 8, 140, 20, 7, 11, "moonbite", ["wolf", "beast", "alpha"], { weak: { silver: 2, wolfsbane: 2.2 }, abil: [{ n: "Alpha Roar", stun: 1 }, { n: "Rend", pow: 1.8, fx: { bleed: 3 } }] }),
  ragekin: E("Ragekin Warrior", "wolf-howl", 6, 110, 18, 6, 10, "moonbite", ["wolf", "beast"], { weak: WOLF_WEAK, abil: [{ n: "War-Form", pow: 2 }] }),
  cursebeast: E("Cursebound Beast", "beast-eye", 9, 190, 26, 8, 10, "moonbite", ["wolf", "beast"], { weak: { silver: 3 }, only: ["silver"], abil: [{ n: "Mindless Fury", pow: 2.2 }] }),
  werecat: E("Lesser Moon", "tiger-head", 3, 55, 12, 3, 10, "phys", ["wolf", "beast"], { weak: WOLF_WEAK }),
  hoarfrost_knight: E("Hoarfrost Knight", "frozen-orb", 6, 100, 18, 6, 10, "cold", ["fae"], { weak: { iron: 2.5, fire: 1.3 }, abil: [{ n: "Winter's Kiss", pow: 1.7, stun: 0.3 }] }),
  ember_knight: E("Ember Knight", "sun", 6, 100, 18, 6, 10, "fire", ["fae"], { weak: { iron: 2.5, cold: 1.3 }, abil: [{ n: "Summer Fire", pow: 1.8 }] }),
  redcap: E("Wildling", "jester-hat", 3, 60, 13, 3, 9, "phys", ["fae"], { weak: { iron: 2.5 }, abil: [{ n: "Cap-in-Blood", pow: 1.6, fx: { bleed: 2 } }] }),
  changeling: E("Changeling", "dream-catcher", 2, 42, 10, 2, 8, "psychic", ["fae", "human"], { weak: { iron: 1.8 } }),
  siren: E("Tidefolk", "mermaid", 4, 58, 12, 3, 8, "psychic", ["fae"], { weak: { iron: 2.2, fire: 1.4 }, abil: [{ n: "Song", stun: 1 }] }),
  forgefolk: E("Forgefolk", "anvil-impact", 4, 70, 14, 6, 6, "phys", ["fae"], { weak: { iron: 1.4 } }),
  demon: E("Demon", "devil-mask", 4, 70, 14, 4, 8, "phys", ["infernal"], { weak: { holy: 2, salt: 1.6, ruin: 4, choir: 2.5 }, only: ["ruin", "choir", "holy"], abil: [{ n: "Hurl", pow: 1.5, stun: 0.2 }] }),
  cambion: E("Cambion", "flame", 3, 55, 12, 3, 7, "fire", ["infernal", "human"], { weak: { holy: 1.5, ruin: 2 } }),
  broker: E("Crossroads Broker", "contract", 6, 90, 16, 6, 8, "psychic", ["infernal"], { weak: { holy: 1.8, ruin: 3, salt: 1.4 }, abil: [{ n: "Call the Note Due", pow: 1.9 }] }),
  coinbound: E("Coinbound", "two-coins", 9, 170, 24, 9, 9, "phys", ["infernal", "human"], { weak: { holy: 1.6 }, abil: [{ n: "The Coin's Form", pow: 2 }] }),
  fallen: E("Fallen", "angel-wings", 9, 160, 24, 8, 10, "holy", ["infernal", "celestial"], { weak: { choir: 2.5, ruin: 2 }, abil: [{ n: "Remembered Fire", pow: 2 }] }),
  choir_soldier: E("Soldier of the Choir", "winged-sword", 7, 120, 20, 7, 10, "holy", ["celestial"], { weak: { choir: 3, ruin: 1.6 }, only: ["choir"], abil: [{ n: "Smite", pow: 1.8 }, { n: "Two Fingers", stun: 1 }] }),
  nephilim: E("Nephilim", "muscle-up", 6, 110, 19, 6, 9, "holy", ["celestial", "human"], { weak: { choir: 2 } }),
  psychopomp: E("Psychopomp", "scythe", 7, 100, 20, 6, 10, "psychic", ["celestial"], { weak: { choir: 3 }, abil: [{ n: "Reap", pow: 2 }] }),
  haunt: E("Haunt", "spectre", 2, 40, 10, 0, 8, "cold", ["spirit", "undead"], { weak: { salt: 2.5, iron: 2.5, fire: 2 }, resist: { phys: 0.4 }, only: ["salt", "iron", "fire"] }),
  wraith: E("Wraith", "ghost", 5, 70, 15, 2, 9, "psychic", ["spirit", "undead"], { weak: { salt: 2.4, iron: 2.4, fire: 2 }, resist: { phys: 0.3 }, only: ["salt", "iron", "fire", "holy"], abil: [{ n: "Grave Chill", pow: 1.6, stun: 0.3 }] }),
  echo: E("Echo", "sands-of-time", 2, 30, 8, 0, 9, "psychic", ["spirit", "undead"], { weak: { salt: 2.5, iron: 2.5 }, resist: { phys: 0.3 } }),
  wendigo: E("Wendigo", "stag-head", 7, 130, 21, 6, 12, "phys", ["ravenous", "beast"], { weak: { fire: 3 }, only: ["fire"], abil: [{ n: "Mimic Voice", stun: 1 }, { n: "Rend", pow: 1.8, fx: { bleed: 2 } }] }),
  rugaru: E("Rugaru", "shark-jaws", 4, 75, 14, 4, 8, "phys", ["ravenous", "human"], { weak: { fire: 2.5 } }),
  ghoul: E("Ghoul", "shambling-zombie", 2, 50, 10, 2, 6, "phys", ["ravenous"], { weak: { fire: 1.8 }, pack: [1, 3] }),
  abyssal: E("Abyssal", "worm-mouth", 6, 115, 20, 6, 9, "phys", ["ravenous"], { weak: { brine: 3, fire: 1.5 }, abil: [{ n: "The Jaw", pow: 2.1 }] }),
  skinshedder: E("Skinshedder", "snake-bite", 4, 70, 14, 3, 9, "phys", ["skinchanger"], { weak: { silver: 2.5 } }),
  woken: E("Woken Blood", "fox-head", 3, 55, 12, 3, 8, "phys", ["skinchanger", "human"], { weak: { silver: 1.6 } }),
  venomkin: E("Venomkin", "reptile-tail", 5, 80, 16, 5, 11, "phys", ["skinchanger"], { weak: { fire: 1.5, silver: 1.5 }, abil: [{ n: "Paralytic Claw", stun: 1 }] }),
  fox: E("Fox-Spirit", "fox-tail", 5, 75, 16, 4, 11, "fire", ["spirit"], { weak: { iron: 1.6, holy: 1.4 }, abil: [{ n: "Foxfire", pow: 1.7 }] }),
  tulpa: E("Tulpa", "scroll-unfurled", 4, 70, 14, 4, 8, "psychic", ["spirit"], { weak: { holy: 1.4 } }),
  djinn: E("Djinn", "poison-bottle", 6, 95, 17, 5, 9, "fire", ["spirit"], { weak: { iron: 2, holy: 1.6 }, abil: [{ n: "Dream-Poison", stun: 1 }] }),
  god: E("Fading God", "crown", 9, 170, 22, 8, 8, "holy", ["god"], { weak: { psychic: 1.3 }, abil: [{ n: "Epiphany", pow: 2 }] }),
  maenad: E("Revel-born", "party-popper", 4, 70, 14, 3, 9, "psychic", ["god", "human"], { abil: [{ n: "Madness", stun: 1 }] }),
  mythbeast: E("Mythborn", "dragon-head", 12, 260, 28, 10, 11, "fire", ["myth", "boss"], { boss: true, weak: { iron: 1.4, cold: 1.3 } }),
  hellhound: E("Hellhound", "hound", 6, 100, 19, 5, 12, "fire", ["infernal", "beast"], { weak: { holy: 1.6, salt: 1.5 }, abil: [{ n: "Savage", pow: 1.7, fx: { bleed: 2 } }] }),
  bloodmoon: E("Bloodmoon", "moon-bats", 9, 160, 22, 8, 12, "moonbite", ["vampire", "wolf", "undead"], { weak: { wood: 1.8, wolfsbane: 1.6, nightrue: 1.4 }, abil: [{ n: "Moonbite", pow: 1.7, fx: { bleed: 3 } }] }),
  hexblood: E("Hexblood", "hand-of-god", 8, 130, 20, 7, 9, "magic", ["vampire", "practitioner", "undead"], { weak: { wood: 2, sun: 2, fire: 1.6 } }),

  // creatures (no NPC record)
  hound: E("Hellbred Hound", "hound", 2, 40, 9, 2, 10, "phys", ["beast"], { pack: [2, 3] }),
  revenant: E("Revenant", "shambling-zombie", 3, 60, 11, 3, 5, "phys", ["undead"], { weak: { fire: 2, holy: 1.6, salt: 1.4 }, pack: [1, 3] }),
  thinwisp: E("Thin-Wisp", "spark-spirit", 1, 26, 7, 0, 10, "cold", ["spirit"], { weak: { salt: 2.5, iron: 2.5 }, resist: { phys: 0.4 }, pack: [2, 4] }),

  // the cities' own things
  grave_rats: E("Grave Rats", "bone-gnawer", 1, 22, 6, 0, 11, "phys", ["beast"], { pack: [3, 5], xp: 14, cash: 0, d: "Fat, bold and too many. They've been eating something they shouldn't." }),
  bayou_lurker: E("Bayou Lurker", "reptile-tail", 4, 78, 15, 6, 6, "phys", ["beast"], { weak: { fire: 1.5 }, resist: { phys: 0.8 }, abil: [{ n: "Death Roll", pow: 1.8, stun: 0.5 }], d: "Longer than any gator should be, and patient." }),
  drowned: E("Drowned One", "water-drop", 3, 58, 11, 3, 5, "cold", ["undead"], { weak: { fire: 2, salt: 1.6, holy: 1.3 }, pack: [1, 2], abil: [{ n: "Black Water", pow: 1.3, fx: { weaken: 1 } }], d: "What the river keeps. It wants company down there." }),
  lake_thing: E("The Thing Under the Lake", "kraken-tentacle", 8, 170, 22, 8, 7, "cold", ["beast", "boss"], { boss: true, weak: { fire: 1.5, lightning: 1.6 }, abil: [{ n: "Drag Under", pow: 2, stun: 1 }], xp: 180, cash: 0, d: "The lake is cold and deep and it has always been here." }),
  effigy: E("Field Effigy", "scarecrow", 3, 52, 12, 2, 6, "phys", ["construct"], { weak: { fire: 2.4 }, resist: { phys: 0.7, psychic: 0 }, abil: [{ n: "Harvest", pow: 1.5, fx: { bleed: 1 } }], cash: 0, d: "Somebody stitched it, somebody fed it, and now it walks the rows." }),
  thorn_wight: E("Thorn-Wight", "thorny-vine", 5, 80, 15, 5, 8, "phys", ["fae"], { weak: { iron: 2.2, fire: 1.5 }, abil: [{ n: "Bramble Grasp", pow: 1.3, stun: 1 }], d: "A fae hedge-guard, grown rather than born." }),
  black_dog: E("Black Dog", "sitting-dog", 4, 66, 14, 4, 11, "psychic", ["spirit", "beast"], { weak: { salt: 1.8, silver: 1.6 }, resist: { phys: 0.7 }, abil: [{ n: "Omen", pow: 1, fx: { weaken: 2 } }], cash: 0, d: "Seen at crossroads before a death. Sometimes it decides whose." }),
  poltergeist: E("Poltergeist", "floating-ghost", 2, 34, 9, 0, 12, "phys", ["spirit"], { weak: { salt: 2.5, iron: 2 }, resist: { phys: 0.3 }, abil: [{ n: "Thrown Furniture", pow: 1.6 }], cash: 0, d: "A tantrum that outlived the child." }),
  brimling: E("Brimling", "imp", 2, 30, 9, 1, 11, "fire", ["infernal"], { weak: { holy: 2, salt: 1.6 }, pack: [2, 4], abil: [{ n: "Spit Cinders", pow: 1.3, dmg: "fire" }], d: "Small, giggling, and very good at getting into houses." }),
  cultist: E("Hollowing Cultist", "hood", 2, 40, 10, 1, 6, "magic", ["human"], { pack: [2, 3], abil: [{ n: "Black Prayer", pow: 1.4, fx: { weaken: 1 } }], cash: 30, d: "Someone who stared into the Hollowing and liked what stared back." }),
  shade: E("Hollow Shade", "shadow-follower", 6, 96, 18, 4, 9, "cold", ["spirit"], { weak: { holy: 2, fire: 1.4 }, resist: { phys: 0.5 }, abil: [{ n: "Unmake", pow: 1.6, fx: { drain: 0.3 } }], d: "A hole in the shape of a person. It is hungry for the rest of you." }),
  stillwalker: E("Stillwalker", "golem-head", 6, 110, 16, 9, 4, "phys", ["construct"], { weak: { psychic: 1.7, lightning: 1.5 }, resist: { magic: 0.5, phys: 0.7 }, abil: [{ n: "Make Still", stun: 1 }], cash: 0, d: "Stillness given a body. Everything near it slows, then stops." }),
  overgrowth: E("Overgrowth", "evil-tree", 5, 100, 15, 5, 3, "phys", ["fae", "beast"], { weak: { fire: 2.2, iron: 1.4 }, abil: [{ n: "Root and Choke", pow: 1.4, stun: 0.6 }], cash: 0, d: "Wildgrowth with nowhere left to grow but through you." }),
  null_hound: E("Null-Hound", "radar-sweep", 5, 75, 15, 6, 10, "phys", ["construct"], { resist: { magic: 0.3, psychic: 0.3 }, weak: { iron: 1.5, lightning: 2 }, abil: [{ n: "Damping Field", pow: 1, fx: { weaken: 2 } }], cash: 0, d: "Meridian hardware that hunts by the absence it leaves in a spell." }),
  hpc_fixer: E("Halvorsen-Pike Fixer", "briefcase", 5, 70, 14, 6, 7, "phys", ["human"], { cash: 160, abil: [{ n: "Corporate Security", pow: 1.4 }, { n: "Black Vial", pow: 1.2, fx: { bleed: 2 } }], d: "A pleasant smile, a pension plan, and something in the briefcase that isn't paperwork." }),
  lesser_herald: E("Lesser Herald", "spiked-halo", 7, 120, 19, 7, 9, "holy", ["celestial"], { weak: { ruin: 2.2 }, resist: { holy: 0.4 }, abil: [{ n: "Word of Judgement", pow: 1.8 }], d: "One of the Choir's messengers. It doesn't take no for an answer." }),
  ossuary: E("Ossuary Knot", "raise-zombie", 9, 200, 22, 9, 4, "phys", ["undead", "boss"], { boss: true, weak: { holy: 1.8, fire: 1.5 }, abil: [{ n: "Bone Storm", pow: 2 }, { n: "Grasping Dead", stun: 1 }], xp: 220, d: "Every body the cemetery ever lost, tied together and walking." }),
};

// lineage -> template for NPC-backed foes
export const LINEAGE_FOE = {
  "mortal.hunter": "hunter", "mortal.scholar": "scholar", "mortal.investigator": "street_soldier", "mortal.marked": "marked", "mortal.sensitive": "medium",
  "practitioner.hearthcraft": "witch", "practitioner.wardwright": "wardwright", "practitioner.rootsworn": "witch", "practitioner.siphon": "siphon", "practitioner.paradigm": "agent",
  "vampire.sired": "ripper", "vampire.velvet": "velvet", "vampire.maskborne": "maskborne", "vampire.gravebound": "gravebound", "vampire.nightwalker": "nightwalker",
  "werewolf.moonborn": "werewolf", "werewolf.bitten": "werewolf", "werewolf.ragekin": "ragekin", "werewolf.cursebound": "cursebeast", "werewolf.lesser": "werecat",
  "fae.hoarfrost": "hoarfrost_knight", "fae.ember": "ember_knight", "fae.wildling": "redcap", "fae.changeling": "changeling", "fae.tidefolk": "siren", "fae.forgefolk": "forgefolk",
  "infernal.demon": "demon", "infernal.cambion": "cambion", "infernal.broker": "broker", "infernal.coinbound": "coinbound", "infernal.fallen": "fallen",
  "celestial.host": "choir_soldier", "celestial.nephilim": "nephilim", "celestial.psychopomp": "psychopomp",
  "dead.haunt": "haunt", "dead.wraith": "wraith", "dead.echo": "echo",
  "ravenous.wendigo": "wendigo", "ravenous.rugaru": "rugaru", "ravenous.ghoul": "ghoul", "ravenous.abyssal": "abyssal",
  "skinchanger.skinshedder": "skinshedder", "skinchanger.woken": "woken", "skinchanger.venomkin": "venomkin",
  "spiritkin.fox": "fox", "spiritkin.tulpa": "tulpa", "spiritkin.djinn": "djinn",
  "believed.fading": "god", "believed.revel": "maenad", "believed.numen": "god",
  "mythborn.phoenix": "mythbeast", "mythborn.wyrm": "mythbeast", "mythborn.hellhound": "hellhound",
  "crossing.bloodmoon": "bloodmoon", "crossing.hexblood": "hexblood", "crossing.wolfwitch": "ragekin", "crossing.triune": "bloodmoon", "crossing.chimera": "venomkin",
};
// faction-specific overrides (street crews fight like soldiers, the Concordat's old ones like elders)
export const FACTION_FOE = { marchetti: "street_soldier", kuroda: "street_soldier", volkov: "street_soldier", lotus: "street_soldier", saldana: "street_soldier", ironwraiths: "street_soldier", meridian: "agent", hpc: "hpc_fixer" };
