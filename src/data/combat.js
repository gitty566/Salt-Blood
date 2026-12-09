// Combat vocabulary shared by the player, companions and every enemy.

export const STATS = {
  str: { n: "Strength", d: "Physical damage, carrying, breaking things" },
  spd: { n: "Speed", d: "Dodging, acting first, getting away" },
  wil: { n: "Will", d: "Powers, rites, resisting control" },
  wit: { n: "Wits", d: "Investigation, lore, spotting lies" },
  cha: { n: "Charm", d: "Persuasion, compulsion, seduction" },
  end: { n: "Endurance", d: "Health, shrugging off harm and poison" },
};
export const STAT_KEYS = Object.keys(STATS);

// skills (lore bible §3): 0-5, added twice to checks
export const SKILLS = {
  lore: { n: "Lore", stat: "wit", d: "What things are and what kills them" },
  occult: { n: "Occult", stat: "wil", d: "Sigils, wards, the shape of the Beyond" },
  streetwise: { n: "Streetwise", stat: "cha", d: "Who sells what, who to avoid" },
  persuasion: { n: "Persuasion", stat: "cha", d: "Talking people into things" },
  stealth: { n: "Stealth", stat: "spd", d: "Not being there" },
  firearms: { n: "Firearms", stat: "spd", d: "Guns, crossbows, thrown things" },
  melee: { n: "Melee", stat: "str", d: "Blades, stakes, fists" },
  medicine: { n: "Medicine", stat: "wit", d: "Stitching people back together" },
  investigation: { n: "Investigation", stat: "wit", d: "Scenes, records, finding people" },
  athletics: { n: "Athletics", stat: "str", d: "Running, climbing, enduring" },
  ritual: { n: "Ritual", stat: "wil", d: "Rites, circles, bargains with the Beyond" },
  command: { n: "Command", stat: "cha", d: "Leading crews, packs and covens" },
};

// damage types. `as` falls back to another type's weakness when an enemy lists none for this one.
export const DMG = {
  phys: { n: "Physical", icon: "fist" },
  fire: { n: "Fire", icon: "fire" },
  silver: { n: "Silver", icon: "silver-bullet" },
  iron: { n: "Cold Iron", icon: "iron-cross" },
  salt: { n: "Salt", icon: "salt-shaker" },
  holy: { n: "Holy", icon: "gothic-cross" },
  wood: { n: "Stake", icon: "heart-stake" },
  ashheart: { n: "Ash-Heart Oak", icon: "heart-stake", as: "wood" },
  magic: { n: "Craft", icon: "bolt-spell-cast" },
  psychic: { n: "Psychic", icon: "brain" },
  cold: { n: "Cold", icon: "snowflake-1" },
  sun: { n: "Sunlight", icon: "sun" },
  nightrue: { n: "Nightrue", icon: "vine-leaf" },
  wolfsbane: { n: "Wolfsbane", icon: "flower-star" },
  moonbite: { n: "Moonbite", icon: "fangs" },
  choir: { n: "Choir Blade", icon: "winged-sword", as: "holy" },
  ruin: { n: "Ruin Knife", icon: "sacrificial-dagger" },
  brine: { n: "Brine", icon: "chemical-drop" },
  lightning: { n: "Lightning", icon: "lightning-storm" },
  graveblood: { n: "Grave-Blood", icon: "poison-bottle" },
  thirteen: { n: "The Thirteenth Round", icon: "revolver" },
};

// elite affixes rolled onto ordinary enemies
export const ELITES = [
  { id: "elder", n: "Elder", hp: 1.5, atk: 1.25, d: "Older and tougher" },
  { id: "feral", n: "Feral", atk: 1.35, def: 0.6, d: "Hits harder, guards less" },
  { id: "warded", n: "Warded", resist: { magic: 0.5, psychic: 0.5 }, d: "Craft barely touches it" },
  { id: "swift", n: "Swift", spd: 5, d: "Hard to hit" },
  { id: "mending", n: "Mending", regen: 0.06, d: "Heals every turn" },
  { id: "hexed", n: "Hexed", hex: true, d: "Its blows weaken you" },
  { id: "steeled", n: "Steeled", noctrl: true, d: "Immune to control" },
  { id: "massive", n: "Massive", hp: 1.9, atk: 1.15, spd: -3, d: "Huge and slow" },
];

// how each kind of companion fights beside you
export const COMPANION_MOVES = {
  mortal: { n: "fights", dmg: "phys", pow: 1 },
  practitioner: { n: "casts", dmg: "magic", pow: 1.25, heal: 0.06 },
  vampire: { n: "blurs in", dmg: "phys", pow: 1.2 },
  werewolf: { n: "savages it", dmg: "moonbite", pow: 1.25, bleed: 2 },
  fae: { n: "glamours it", dmg: "magic", pow: 1, stun: 0.2 },
  infernal: { n: "throws it", dmg: "phys", pow: 1.2, stun: 0.15 },
  celestial: { n: "smites", dmg: "holy", pow: 1.35 },
  dead: { n: "chills it", dmg: "cold", pow: 0.9, stun: 0.15 },
  ravenous: { n: "tears at it", dmg: "phys", pow: 1.25, bleed: 2 },
  skinchanger: { n: "strikes", dmg: "phys", pow: 1.05 },
  spiritkin: { n: "throws foxfire", dmg: "fire", pow: 1.15 },
  believed: { n: "calls on old power", dmg: "holy", pow: 1.2 },
  mythborn: { n: "unleashes", dmg: "fire", pow: 1.5 },
  crossing: { n: "rends", dmg: "phys", pow: 1.3, bleed: 1 },
};
