// Items (conversion map §8). slot: weapon | armor | charm | (none = consumable/material)
//   weapon: dmg (type), pow (added to base damage), stat (str default; wil for foci)
//   armor: def (% damage taken reduction), resist:{type:%}
//   charm: mods (stat bonuses), flags (named effects), resist
//   use: combat/field use: heal, dmg:{type, pow}, stun, stunTag:[tags], ward, burn, power, pressure
//   price: base cost in dollars (0 = not sold); rare: only from storylets and loot

export const ITEMS = {
  // weapons
  fists: { n: "Bare Hands", slot: "weapon", dmg: "phys", pow: 0, price: 0, icon: "fist" },
  knife: { n: "Hunting Knife", slot: "weapon", dmg: "phys", pow: 4, price: 40, icon: "bowie-knife" },
  bat: { n: "Aluminum Bat", slot: "weapon", dmg: "phys", pow: 5, price: 35, icon: "baseball-bat" },
  revolver: { n: "Revolver", slot: "weapon", dmg: "phys", pow: 7, stat: "spd", price: 300, icon: "revolver" },
  shotgun: { n: "Pump Shotgun", slot: "weapon", dmg: "phys", pow: 9, stat: "spd", price: 450, icon: "sawed-off-shotgun" },
  rocksalt_gun: { n: "Rock-Salt Shotgun", slot: "weapon", dmg: "salt", pow: 6, stat: "spd", price: 380, icon: "sawed-off-shotgun" },
  silver_knife: { n: "Silver Knife", slot: "weapon", dmg: "silver", pow: 5, price: 260, icon: "plain-dagger" },
  silver_rounds: { n: "Revolver (Silver Rounds)", slot: "weapon", dmg: "silver", pow: 7, stat: "spd", price: 700, icon: "silver-bullet" },
  iron_bar: { n: "Cold-Iron Bar", slot: "weapon", dmg: "iron", pow: 5, price: 90, icon: "metal-bar" },
  stake: { n: "Sharpened Stake", slot: "weapon", dmg: "wood", pow: 4, price: 10, icon: "heart-stake" },
  crossbow: { n: "Crossbow (Stake Bolts)", slot: "weapon", dmg: "wood", pow: 7, stat: "spd", price: 350, icon: "crossbow" },
  machete: { n: "Machete", slot: "weapon", dmg: "phys", pow: 7, price: 70, icon: "machete" },
  staff: { n: "Carved Staff", slot: "weapon", dmg: "magic", pow: 5, stat: "wil", focus: 4, price: 200, icon: "wizard-staff" },
  blasting_rod: { n: "Blasting Rod", slot: "weapon", dmg: "fire", pow: 8, stat: "wil", focus: 6, price: 600, icon: "fire-ray" },
  athame: { n: "Ritual Athame", slot: "weapon", dmg: "magic", pow: 4, stat: "wil", focus: 3, price: 150, icon: "sacrificial-dagger" },
  ashheart_stake: { n: "Ash-Heart Oak Stake", slot: "weapon", dmg: "ashheart", pow: 8, price: 0, rare: true, icon: "heart-stake" },
  edict_blade: { n: "Edict Blade", slot: "weapon", dmg: "silver", pow: 10, price: 0, rare: true, icon: "rune-sword", mods: { wil: 1 } },
  choir_blade: { n: "Choir Blade", slot: "weapon", dmg: "choir", pow: 10, price: 0, rare: true, icon: "winged-sword" },
  ruin_knife: { n: "Ruin Knife", slot: "weapon", dmg: "ruin", pow: 8, price: 0, rare: true, icon: "sacrificial-dagger" },
  nail_sword: { n: "Nail-Sword", slot: "weapon", dmg: "holy", pow: 11, price: 0, rare: true, icon: "crossed-swords" },
  thirteen_revolver: { n: "The Thirteenth Revolver", slot: "weapon", dmg: "thirteen", pow: 12, stat: "spd", price: 0, rare: true, legend: true, icon: "revolver" },
  sledgehammer: { n: "Sledgehammer", slot: "weapon", dmg: "phys", pow: 9, price: 60, icon: "hammer-nails", d: "Slow, honest, and it ends arguments." },
  tire_iron: { n: "Tire Iron", slot: "weapon", dmg: "iron", pow: 4, price: 25, icon: "tire-iron-cross", d: "Mostly steel, a little cold iron. Enough to make a fae flinch." },
  hunting_rifle: { n: "Hunting Rifle", slot: "weapon", dmg: "phys", pow: 11, stat: "spd", price: 850, icon: "lever-rifle" },
  flare_gun: { n: "Flare Gun", slot: "weapon", dmg: "fire", pow: 7, stat: "spd", price: 220, icon: "fire-ray", d: "Not made for this. Works anyway." },
  silver_saber: { n: "Silvered Saber", slot: "weapon", dmg: "silver", pow: 9, price: 1100, icon: "piercing-sword", d: "An old cavalry blade, re-plated by someone who knew why." },
  bone_knife: { n: "Bone Knife", slot: "weapon", dmg: "magic", pow: 5, stat: "wil", focus: 4, price: 0, rare: true, icon: "bone-knife", d: "Carved from something that used to be a practitioner. It remembers." },

  // armor
  jacket: { n: "Leather Jacket", slot: "armor", def: 6, price: 120, icon: "leather-armor" },
  kevlar: { n: "Kevlar Vest", slot: "armor", def: 15, price: 500, icon: "kevlar-vest" },
  duster: { n: "Warded Duster", slot: "armor", def: 10, resist: { magic: 20 }, price: 650, icon: "cloak" },
  grey_cloak: { n: "Grey Cloak", slot: "armor", def: 12, resist: { magic: 30, psychic: 20 }, price: 0, rare: true, icon: "cloak" },
  biker_leathers: { n: "Biker Leathers", slot: "armor", def: 9, price: 260, icon: "leather-armor" },
  riot_gear: { n: "Riot Gear", slot: "armor", def: 20, resist: { phys: 10 }, price: 1200, icon: "kevlar", d: "Heavy and loud. Nobody's sneaking anywhere in this." },
  salted_coat: { n: "Salt-Lined Coat", slot: "armor", def: 8, resist: { cold: 25, psychic: 10 }, price: 420, icon: "cloak", d: "Rock salt sewn into the lining. Spirits find it unpleasant to touch." },

  // charms
  sun_charm: { n: "Sun-Charm", slot: "charm", flags: ["daywalk"], price: 0, rare: true, icon: "ring", d: "A ring spelled by a witch. You can walk in daylight." },
  nightrue_locket: { n: "Nightrue Locket", slot: "charm", flags: ["compelproof"], price: 160, icon: "gem-pendant", d: "Dried nightrue under glass. Compulsion slides off." },
  hex_bag: { n: "Hex Bag", slot: "charm", resist: { magic: 15 }, price: 90, icon: "swap-bag" },
  st_medal: { n: "Saint's Medal", slot: "charm", resist: { psychic: 20 }, mods: { wil: 1 }, price: 70, icon: "necklace" },
  iron_ring: { n: "Cold-Iron Ring", slot: "charm", flags: ["glamourproof"], price: 120, icon: "ring", d: "Fae glamour can't hold you while you wear it." },
  anchor_token: { n: "Anchor Token", slot: "charm", flags: ["anchored"], price: 0, icon: "key", d: "Something of theirs. The full moon can't force your turn." },
  lucky_coin: { n: "Lucky Coin", slot: "charm", mods: { cha: 1 }, price: 140, icon: "two-coins", d: "Heads every time you need it to. Almost." },
  ward_stone: { n: "Ward Stone", slot: "charm", resist: { magic: 10, psychic: 10, cold: 10 }, price: 220, icon: "rune-stone" },
  hunters_eye: { n: "Hunter's Eye", slot: "charm", mods: { wit: 1 }, price: 180, icon: "eye-target", d: "A glass eye on a cord. People who carry it notice more." },

  // consumables
  bandage: { n: "Field Dressing", use: { heal: 18 }, price: 15, icon: "medical-pack" },
  firstaid: { n: "First Aid Kit", use: { heal: 40 }, price: 45, icon: "hospital-cross" },
  salt: { n: "Salt Canister", use: { dmg: { type: "salt", pow: 10 }, ward: 2 }, price: 5, icon: "salt-shaker" },
  holy_water: { n: "Holy Water", use: { dmg: { type: "holy", pow: 16 } }, price: 20, icon: "holy-water" },
  nightrue_dart: { n: "Nightrue Dart", use: { dmg: { type: "nightrue", pow: 12 }, stun: 1, stunTag: ["vampire"] }, price: 40, icon: "plain-arrow" },
  wolfsbane: { n: "Wolfsbane Sachet", use: { dmg: { type: "wolfsbane", pow: 14 }, stun: 1, stunTag: ["wolf"] }, price: 40, icon: "flower-star" },
  molotov: { n: "Bottle of Lighter Fluid", use: { dmg: { type: "fire", pow: 22 }, burn: 2 }, price: 12, icon: "fire-bottle" },
  graveblood: { n: "Grave-Blood Vial", use: { dmg: { type: "graveblood", pow: 20 }, stun: 1, stunTag: ["vampire"] }, price: 90, icon: "poison-bottle" },
  brine: { n: "Brine Flask", use: { dmg: { type: "brine", pow: 24 } }, price: 60, icon: "chemical-drop" },
  iron_filings: { n: "Iron Filings", use: { dmg: { type: "iron", pow: 12 }, stun: 1, stunTag: ["fae"] }, price: 25, icon: "powder" },
  blood_bag: { n: "Blood Bag", use: { power: 15, pressure: -20, only: ["vampire", "crossing"] }, price: 60, icon: "heart-drop" },
  smelling_salts: { n: "Focus Tincture", use: { power: 20 }, price: 50, icon: "spiral-bottle" },
  sigil_chalk: { n: "Binding Chalk", use: { stun: 2, stunTag: ["infernal"] }, price: 35, icon: "pentacle" },
  painkillers: { n: "Painkillers", use: { heal: 10 }, price: 8, icon: "health-potion" },
  energy_drink: { n: "Energy Drink", use: { power: 8 }, price: 4, icon: "beer-bottle" },
  adrenaline: { n: "Adrenaline Shot", use: { heal: 30, power: 10 }, price: 120, icon: "syringe" },
  road_flare: { n: "Road Flare", use: { dmg: { type: "fire", pow: 14 }, burn: 1 }, price: 10, icon: "burning-embers" },
  silver_dust: { n: "Silver Dust", use: { dmg: { type: "silver", pow: 12 }, stun: 1, stunTag: ["wolf"] }, price: 55, icon: "powder" },
  flashbang: { n: "Flashbang", use: { stun: 1 }, price: 90, icon: "smoke-bomb" },
  incense: { n: "Calming Incense", use: { pressure: -15 }, price: 30, icon: "candle-light", d: "Cedar and something older. The pressure in you eases a little." },

  // materials / trophies
  fang: { n: "Vampire Fang", price: 30, icon: "fangs", loot: true },
  wolf_pelt: { n: "Wolf Pelt", price: 45, icon: "wolf-head", loot: true },
  ichor: { n: "Black Ichor", price: 55, icon: "drop", loot: true },
  ectoplasm: { n: "Ectoplasm", price: 35, icon: "ghost", loot: true },
  faedust: { n: "Fae Dust", price: 60, icon: "sparkles", loot: true },
  grace_ash: { n: "Grace-Ash", price: 90, icon: "angel-wings", loot: true },
  brimstone: { n: "Brimstone", price: 50, icon: "fire-breath", loot: true },
  bone_dust: { n: "Bone Dust", price: 40, icon: "powder", loot: true },
  stilled_gear: { n: "Stilled Gear", price: 70, icon: "gears", loot: true },
};

// what an enemy family may drop
export const DROPS = { vampire: "fang", wolf: "wolf_pelt", ravenous: "ichor", spirit: "ectoplasm", fae: "faedust", celestial: "grace_ash", infernal: "brimstone", undead: "bone_dust", construct: "stilled_gear" };
