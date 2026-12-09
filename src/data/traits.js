// Fates: the trait rolled at birth (rarity C/U/R/L/M), plus acquired traits.
// Fields: n, r (rarity), kinds / lineages (who can roll it; omitted = anyone),
// d, mods {stat}, hp, skills {skill}, bonus {dmg, crit, dodge, steal, heal, def, xp, cash, vs:{tag}, dmgT:{type}, resist:{type}},
// flags [named effects], powers [power defs], ledger {faction: standing}, start {money, items, weapon}

export const RARITY = {
  C: { n: "Common", w: 40 },
  U: { n: "Uncommon", w: 31 },
  R: { n: "Rare", w: 17 },
  L: { n: "Legendary", w: 9 },
  M: { n: "Mythic", w: 3 },
};

const pw = (id, n, icon, cost, o = {}) => ({ id, n, icon, cost, type: "atk", pow: 1.5, lvl: 1, loud: 0, ...o });

export const TRAITS = {
  // anyone
  quick: { n: "Quick", r: "C", d: "You move before you think.", mods: { spd: 2 } },
  sturdy: { n: "Sturdy", r: "C", d: "Built to take it.", mods: { end: 2 }, hp: 6 },
  sharp: { n: "Sharp", r: "C", d: "You notice the second exit and the second lie.", mods: { wit: 2 } },
  silver_tongue: { n: "Silver Tongue", r: "C", d: "People want to say yes to you.", mods: { cha: 2 }, skills: { persuasion: 1 } },
  stubborn: { n: "Stubborn", r: "C", d: "You don't bend; you barely notice when things try.", mods: { wil: 2 } },
  strong: { n: "Strong", r: "C", d: "You carry the couch on your own.", mods: { str: 2 } },
  night_owl: { n: "Night Owl", r: "C", d: "You come alive after dark.", bonus: { dodge: 4 }, flags: ["nightowl"] },
  street_smart: { n: "Street Smart", r: "C", d: "You grew up knowing which corners to avoid.", skills: { streetwise: 2 }, start: { money: 60 } },
  lucky: { n: "Lucky", r: "U", d: "Things tend to fall your way.", bonus: { crit: 6, dodge: 4 } },
  trust_fund: { n: "Old Money", r: "U", d: "A trust, a house, a name that opens doors.", start: { money: 1200 }, ledger: { families: 10 } },
  medic: { n: "Field Medic", r: "U", d: "You've stitched friends up on kitchen tables.", skills: { medicine: 2 }, bonus: { heal: 20 }, start: { items: { firstaid: 2 } } },
  veteran: { n: "Veteran", r: "U", d: "Two tours. You don't freeze.", mods: { end: 1, spd: 1 }, skills: { firearms: 2 }, start: { weapon: "revolver" } },
  occult_reader: { n: "Occult Reader", r: "U", d: "Shelves of books nobody should own.", skills: { lore: 2, occult: 1 } },
  ghost_touched: { n: "Ghost-Touched", r: "R", d: "You died for four minutes once. Something followed you back.", mods: { wil: 2 }, flags: ["seesdead"], bonus: { vs: { spirit: 20 } } },
  mirror_twin: { n: "Mirror-Twin", r: "R", d: "You are an exact double of someone very old. Your blood opens locked rites, and people want it.", mods: { cha: 3, end: 1 }, flags: ["mirrortwin"] },
  first_murder: { n: "Mark of the First Murderer", r: "M", d: "A scar that isn't a scar. It wants you to use the blade, and the blade wants to be found.", mods: { str: 4, wil: 2 }, bonus: { dmg: 15 }, flags: ["firstmark"] },

  // mortal
  roadhouse_blood: { n: "Roadhouse Blood", r: "U", kinds: ["mortal"], d: "Raised in the trade by a hunting family.", mods: { wit: 2, str: 1 }, start: { weapon: "rocksalt_gun", items: { salt: 3 } }, ledger: { roadhouse: 25 } },
  lantern_legacy: { n: "Lantern Legacy", r: "U", kinds: ["mortal", "practitioner"], d: "Your grandmother held a Lantern key. You inherited the key and the library.", mods: { wit: 3 }, skills: { lore: 1 }, ledger: { lantern: 30 } },
  fifth_nail: { n: "Fifth Nail Initiate", r: "R", kinds: ["mortal"], d: "A fanatic cell raised you to kill the Blooded. Your mark grows with each one.", mods: { str: 3, spd: 2 }, bonus: { vs: { vampire: 30 } }, powers: [pw("nailstrike", "Nail-Strike", "heart-stake", 12, { weapon: true, pow: 2, fx: { vs: { vampire: 2 } } })] },
  medium: { n: "Medium", r: "U", kinds: ["mortal"], d: "The dead talk to you, whether you want them to or not.", mods: { wil: 2 }, flags: ["seesdead"], skills: { occult: 1 } },
  exorcist: { n: "Exorcist", r: "R", kinds: ["mortal"], d: "Collar or no collar, you know the Rite of Unhousing by heart.", mods: { wil: 2 }, bonus: { vs: { infernal: 30 } }, start: { items: { holy_water: 3 } } },
  nail_sword: { n: "Bearer of a Nail-Sword", r: "L", kinds: ["mortal"], d: "A sword with a nail from the oldest execution worked into the hilt. It chose you.", mods: { str: 2, wil: 3 }, start: { weapon: "nail_sword" } },
  choir_prophet: { n: "Prophet of the Choir", r: "L", kinds: ["mortal"], d: "Celestials can't touch you. Some of them are very interested in what you'll write down.", mods: { wil: 4, wit: 2 }, flags: ["choirprotected"] },
  long_nights: { n: "Knight of Long Nights", r: "L", kinds: ["mortal", "practitioner"], d: "The Hoarfrost Queen's mortal champion. The cold is yours now; so is the debt.", mods: { str: 4, end: 3 }, hp: 15, bonus: { resist: { cold: 60 } }, ledger: { hoarfrost: 40, ember: -20 } },
  lantern_keeper: { n: "Lantern Keeper", r: "R", kinds: ["mortal"], d: "Charged with watching over one particular Marked soul.", mods: { wit: 2, cha: 1 }, ledger: { lantern: 20 } },
  chosen_slain: { n: "Chosen of the Slain", r: "R", kinds: ["mortal"], d: "You died on a battlefield and a chooser of the dead sent you back.", mods: { str: 3, end: 2 }, flags: ["secondlife"] },
  perfect_vessel: { n: "Perfect Vessel", r: "M", kinds: ["mortal"], d: "Something enormous could wear you without burning you out. Both sides know it.", mods: { end: 3, wil: 3 }, flags: ["perfectvessel"] },

  // practitioner
  wanderer_witch: { n: "Wanderer Witch", r: "U", kinds: ["practitioner"], d: "From a nomadic coven of spirit-riders.", skills: { ritual: 1, occult: 1 }, powers: [pw("passenger", "Passenger", "body-swapping", 22, { type: "ctrl", stat: "wil", fx: { stun: 2 } })] },
  oriel_line: { n: "Oriel Bloodline", r: "R", kinds: ["practitioner"], d: "Your line has fought the Blooded since the Accords were signed.", mods: { wil: 3 }, bonus: { vs: { vampire: 25 } } },
  one_of_three: { n: "One of the Three", r: "L", kinds: ["practitioner"], d: "Three sisters, one power. Alone you're strong; together you'd be terrifying.", mods: { wil: 3, cha: 2 }, flags: ["sisterpower"] },
  passion_adept: { n: "Passion Adept", r: "R", kinds: ["practitioner"], d: "You draw on pain and fury. It works very well. That is the problem.", bonus: { dmg: 20 }, flags: ["passionsource"] },
  necromancer: { n: "Necromancer", r: "R", kinds: ["practitioner"], d: "The dead get up when you ask.", powers: [pw("raisedead", "Raise the Dead", "raise-zombie", 25, { type: "summon", pow: 1.2, loud: 4 })] },
  old_witch: { n: "Ancient Witch", r: "L", kinds: ["practitioner"], d: "You were born before this country was. You hide it well.", mods: { wil: 4, wit: 2 }, skills: { ritual: 2, lore: 2 } },
  merging: { n: "Survivor of the Merging", r: "R", kinds: ["practitioner"], d: "You had a twin once. You absorbed them in the rite. You carry both.", mods: { wil: 3, end: 1 }, hp: 8 },
  thirst_mother: { n: "Mother of the Thirst", r: "M", kinds: ["practitioner"], d: "The Drowned Queen's own line. Every Firstborn would know your blood by its smell.", mods: { wil: 5, cha: 3 }, flags: ["queenline"] },
  rootless_vessel: { n: "Vessel of the Rootless", r: "R", kinds: ["practitioner", "mortal"], d: "Something old and bodiless chose you as its way back. It is patient.", mods: { wil: 3 }, flags: ["rootlessvessel"] },

  // vampire
  old_blood: { n: "Low Remove", r: "R", kinds: ["vampire"], d: "Only three sirings stand between you and the Firstborn.", mods: { str: 2, spd: 2, wil: 1 }, bonus: { steal: 8 } },
  ripper_past: { n: "Ripper's Past", r: "U", kinds: ["vampire"], d: "There was a decade you don't talk about.", bonus: { dmg: 12 }, flags: ["ripperpast"] },
  daylight: { n: "Born With a Sun-Charm", r: "R", kinds: ["vampire"], d: "Your sire gave you a charmed ring on your first night.", start: { items: { sun_charm: 1 } } },
  velvet_house: { n: "Heir of a Velvet House", r: "R", lineages: ["vampire.velvet"], d: "Money, manners and a family that would sell you in a heartbeat.", mods: { cha: 2 }, start: { money: 1500 }, ledger: { concordat: 15 } },
  hunger_kept: { n: "Kept Hunger", r: "U", kinds: ["vampire", "ravenous"], d: "You trained the thing inside you to wait.", flags: ["slowhunger"] },

  // werewolf
  rising_alpha: { n: "Rising Alpha", r: "L", lineages: ["werewolf.bitten", "werewolf.moonborn"], d: "Red eyes, taken by will and not by killing. Packs gather to you.", mods: { str: 3, cha: 3 }, flags: ["alpha"] },
  anchored: { n: "Anchored", r: "U", kinds: ["werewolf", "crossing"], d: "You have someone. The moon has less of you.", flags: ["anchored"] },
  pack_born: { n: "Pack-Born", r: "C", kinds: ["werewolf"], d: "Raised in a big loud pack.", skills: { athletics: 1, command: 1 }, ledger: { moonbound: 15 } },
  silver_scarred: { n: "Silver-Scarred", r: "U", kinds: ["werewolf", "skinchanger"], d: "You survived a silver bullet. You don't fear it the way you should.", bonus: { resist: { silver: 30 } } },

  // fae
  court_favored: { n: "Court-Favored", r: "U", kinds: ["fae"], d: "Someone high in a Court owes you, or thinks you owe them.", mods: { cha: 2 }, ledger: { hoarfrost: 10, ember: 10 } },
  iron_tolerant: { n: "Iron-Callused", r: "R", kinds: ["fae"], d: "You grew up among mortals and their iron. It still burns; less.", bonus: { resist: { iron: 40 } } },
  dreamer: { n: "Dream-Fed", r: "C", kinds: ["fae", "spiritkin"], d: "Artists and children feed you without knowing.", flags: ["dreamfed"] },

  // infernal / celestial
  collected: { n: "Note Coming Due", r: "U", kinds: ["infernal", "mortal"], d: "Ten years ago you made a deal. The term is nearly up.", mods: { cha: 2, wil: 2 }, flags: ["deal"], start: { money: 800 } },
  remembered_name: { n: "Remembered Name", r: "R", kinds: ["infernal"], d: "You still know who you were before the Deep. It keeps you steady.", flags: ["steadytorment"] },
  garrison: { n: "Garrison Veteran", r: "U", kinds: ["celestial"], d: "You held a line in a war nobody on earth heard about.", mods: { str: 2, end: 1 } },
  fallen_feather: { n: "Clipped", r: "R", kinds: ["celestial"], d: "You lost your wings. You can still remember how it felt.", mods: { wil: 2, cha: 2 }, flags: ["clipped"] },

  // dead / ravenous / skin / spirit / believed
  strong_tether: { n: "Strong Tether", r: "U", kinds: ["dead"], d: "Someone living still loves you. It holds you here.", flags: ["strongtether"] },
  poltergeist_born: { n: "Loud Dead", r: "C", kinds: ["dead"], d: "You throw things when you're upset. You're upset a lot.", bonus: { dmg: 10 } },
  last_meal: { n: "Last Meal Remembered", r: "U", kinds: ["ravenous"], d: "You still remember the taste of bread. It keeps you halfway human.", flags: ["slowhunger"] },
  many_faces: { n: "Hundred Faces", r: "R", kinds: ["skinchanger"], d: "You've worn so many faces that slipping no longer scares you.", flags: ["steadyslip"] },
  three_tails: { n: "Three Tails", r: "R", lineages: ["spiritkin.fox"], d: "You're older than you look. You started with three.", mods: { wil: 2, cha: 1 }, flags: ["tails3"] },
  viral: { n: "Viral", r: "U", lineages: ["spiritkin.tulpa"], d: "A million people shared your story last year.", mods: { cha: 2 }, flags: ["dreamfed"] },
  small_temple: { n: "A Small Temple", r: "U", kinds: ["believed"], d: "A diner, three regulars, a candle that never goes out.", flags: ["temple"], start: { money: 300 } },
};

// Backgrounds (lore bible §9). skills; ledger (faction standing); start {money, items, weapon}; d.
export const BACKGROUNDS = {
  roadhouse_kid: { n: "Roadhouse Kid", d: "You grew up in back booths and motel rooms, cleaning shotguns at the kitchen table.", skills: { firearms: 1, lore: 1 }, ledger: { roadhouse: 15 }, start: { weapon: "rocksalt_gun", items: { salt: 2 }, money: 200 } },
  family_heir: { edu: 2, n: "Old Family Heir", d: "Your name is on a founding plaque somewhere. So are your family's secrets.", skills: { persuasion: 1, command: 1 }, ledger: { families: 20 }, start: { money: 1400 } },
  coven_child: { n: "Coven Child", d: "Raised among candles, herbs and the voices of the ancestors.", skills: { ritual: 2 }, ledger: { covens: 15 }, start: { items: { hex_bag: 1 }, money: 250 } },
  pack_raised: { n: "Pack-Raised", d: "A big family that ran together on full-moon nights, whether or not you could change.", skills: { athletics: 2 }, ledger: { moonbound: 15 }, start: { money: 200 } },
  hallowmere: { edu: 2, n: "Hallowmere Student", d: "A boarding school for the gifted and the strange. You never quite graduated.", skills: { lore: 1, occult: 1 }, ledger: { hallowmere: 20 }, start: { money: 250 } },
  ghost_show: { n: "Ghost-Show Host", d: "You ran a paranormal web series. Then something answered on camera.", skills: { investigation: 2 }, flags: ["following"], start: { money: 350 } },
  socialite: { n: "Night-Scene Socialite", d: "Every velvet rope opens for you. You know who's who, and who's what.", skills: { persuasion: 2 }, ledger: { concordat: 10 }, start: { money: 600 } },
  drifter: { edu: 0, n: "Drifter", d: "No address, no ties, a bag in the trunk.", skills: { streetwise: 1, stealth: 1 }, start: { money: 120, items: { bandage: 2 } } },
  lantern_reader: { n: "Lantern Reader", d: "A reading-room card for the Lantern Society's archive and the habit of using it.", skills: { lore: 2 }, ledger: { lantern: 15 }, start: { money: 250 } },
  ex_cop: { n: "Ex-Cop", d: "You saw something on the night shift and stopped being able to pretend you hadn't.", skills: { firearms: 1, investigation: 1 }, start: { weapon: "revolver", money: 300 } },
  crossroads_debtor: { n: "Crossroads Debtor", d: "A wish already granted. A clock already running.", skills: { persuasion: 1 }, flags: ["deal"], start: { money: 1800 }, ledger: { deep: 10 } },
  court_runaway: { n: "Court Runaway", d: "You ran from a fae Court. Something is still following.", skills: { stealth: 2 }, flags: ["faepursuer"], start: { money: 150 } },
  institute_washout: { edu: 2, n: "Institute Washout", d: "The Meridian Institute trained you and then decided you were a risk.", skills: { investigation: 1, occult: 1 }, ledger: { meridian: -10 }, start: { money: 300 } },
  street_soldier: { edu: 0, n: "Street Soldier", d: "You ran with a crew. Some of them are still around.", skills: { melee: 1, streetwise: 1 }, start: { weapon: "knife", money: 250 }, crew: true },
};
