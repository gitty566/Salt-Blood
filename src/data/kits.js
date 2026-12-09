// Player-facing kit for every kind and lineage (lore bible §3-4): attributes,
// meters, weaknesses, relief actions, eruptions, and powers.
//
// Power fields: id, n, icon, cost (in Power), type ("atk" default | heal | buff |
// shield | ctrl | reveal | escape | summon), stat, pow, dmg, lvl (unlock level),
// loud (Veil Strain if used where mortals could see), moral (meter delta on use),
// weapon (uses your weapon's damage), fx: { stun, bleed, burn, weaken, aoe, multi,
// pierce, exec, vs:{tag:mult}, steal (lifesteal fraction), onlyLiving, only/not:[tags],
// ward:[tags], atk/def/dodge/reflect (buffs), turns, turn (enthrall), gainPower,
// gainPressure, moonBoost }, d (description).

export const p = (id, n, icon, cost, o = {}) => ({ id, n, icon, cost, type: "atk", pow: 1.5, lvl: 1, loud: 0, ...o });

export const KITS = {
  mortal: {
    stats: { str: 4, spd: 4, wil: 3, wit: 6, cha: 5, end: 4 }, hp: 34, main: "wit", tags: ["human", "mortal"],
    weak: {},
    meters: { pressure: { start: 10, daily: -2 }, moral: { start: 70 }, power: { max: 60, start: 40, daily: 20 } },
    killCost: { human: 6 },
    relief: [
      { id: "drink", n: "Drink with people who get it", use: ["social"], pressure: -25, power: 8, money: -15, d: "A booth, a beer, a story nobody else would believe." },
      { id: "pray", n: "Pray, or something like it", use: ["sacred"], pressure: -15, power: 15, moral: 2 },
    ],
    erupt: { n: "Panic", d: "The dread breaks over you. You run, and you don't remember where.", pressureAfter: 55, lose: 2, moral: -3 },
    powers: [
      p("aimed", "Aimed Shot", "crosshair", 10, { weapon: true, pow: 1.7, d: "Steady breath, center mass. Uses your weapon's damage." }),
      p("knowit", "Know Your Enemy", "open-book", 10, { type: "reveal", d: "Reveals weaknesses; your next three blows land harder." }),
      p("saltline", "Salt Line", "salt-shaker", 12, { type: "shield", pow: 0.35, fx: { ward: ["spirit", "infernal"] }, d: "Spirits and infernals can't cross; everything else hits softer." }),
      p("secondwind", "Second Wind", "heart-plus", 18, { type: "heal", pow: 0.35, lvl: 3, d: "Get back up. You've had worse." }),
      p("unhousing", "Rite of Unhousing", "scroll-unfurled", 25, { lvl: 5, stat: "wit", pow: 2.4, dmg: "holy", fx: { vs: { infernal: 1.8 }, stun: 0.5 }, d: "The old words, said right. Tears at anything wearing a body that isn't its own." }),
    ],
    lineages: {
      hunter: { mods: { str: 2, end: 1 }, skills: { firearms: 2, melee: 1 }, powers: [p("trapper", "Trapper's Snare", "crossed-chains", 15, { type: "ctrl", stat: "wit", fx: { stun: 2, not: ["spirit"] }, d: "Chain, steel and patience." }), p("doubletap", "Double Tap", "pistol-gun", 20, { lvl: 6, weapon: true, pow: 1.1, fx: { multi: 2 } })] },
      scholar: { mods: { wit: 2, wil: 1 }, skills: { lore: 2, occult: 1 }, powers: [p("bindcircle", "Binding Circle", "pentacle", 18, { type: "ctrl", stat: "wit", fx: { stun: 3, only: ["infernal", "spirit", "fae"] }, d: "Chalk, a name, and no mistakes." }), p("truename", "Speak Its True Name", "spell-book", 25, { lvl: 6, stat: "wit", pow: 2.6, dmg: "psychic", fx: { pierce: true } })] },
      investigator: { mods: { wit: 2, cha: 1 }, skills: { investigation: 2, firearms: 1 }, powers: [p("readroom", "Read the Room", "magnifying-glass", 10, { type: "buff", fx: { dodge: 0.15, atk: 1.15, turns: 3 }, d: "You saw the tell before it moved." })] },
      marked: { mods: { str: 2, spd: 2, wil: 1 }, hp: 10, skills: { melee: 1, lore: 1 }, powers: [p("calling", "The Calling", "sun-radiations", 20, { stat: "wil", pow: 2.2, dmg: "holy", fx: { vs: { vampire: 1.4, infernal: 1.4, undead: 1.3 } }, d: "Something gave you this. It burns the things that hide." }), p("truesight", "True Sight", "eye-target", 8, { type: "reveal", d: "You see the face under the face." })] },
      sensitive: { mods: { wil: 3 }, skills: { occult: 2 }, powers: [p("keening", "The Keening", "lightning-shout", 22, { stat: "wil", pow: 2, dmg: "psychic", fx: { aoe: true, stun: 0.35 }, d: "You scream the way the dying do. Glass and bone break." }), p("deathsight", "Death-Sight", "death-skull", 10, { type: "buff", fx: { dodge: 0.25, turns: 2 }, d: "You see where the blow will land a heartbeat early." })] },
    },
  },

  practitioner: {
    stats: { str: 3, spd: 4, wil: 7, wit: 5, cha: 4, end: 3 }, hp: 38, main: "wil", tags: ["human", "practitioner"],
    weak: {},
    meters: { pressure: { start: 5, daily: -12 }, moral: { start: 65 }, power: { max: 100, start: 80, daily: 35 } },
    killCost: { human: 5 },
    relief: [
      { id: "ground", n: "Ground yourself", use: ["wild", "sacred"], pressure: -30, power: 10, d: "Bare feet on old earth until the hum in your teeth stops." },
      { id: "circle", n: "Sit in circle with others", use: ["sacred", "home"], pressure: -20, power: 20, moral: 2 },
    ],
    erupt: { n: "Backlash", d: "The Craft snaps back through you. Lights die for a block, something cracks, someone screams.", hurt: 0.25, strain: 8, pressureAfter: 30, moral: -3 },
    pressureOnCast: true,
    powers: [
      p("bolt", "Force Bolt", "bolt-spell-cast", 12, { stat: "wil", pow: 1.6, dmg: "magic", pressure: 4, loud: 1, d: "Raw intent, thrown." }),
      p("ward", "Ward", "magic-shield", 15, { type: "shield", pow: 0.45, pressure: 3, d: "A shimmer in the air that takes the blow." }),
      p("kindle", "Kindle", "fire", 18, { stat: "wil", pow: 1.9, dmg: "fire", fx: { burn: 2 }, pressure: 6, loud: 2, lvl: 2 }),
      p("still", "Still the Blood", "frozen-orb", 18, { type: "ctrl", stat: "wil", fx: { stun: 1 }, pressure: 5, lvl: 3, d: "Their body forgets how to move." }),
      p("mend", "Mend", "healing", 22, { type: "heal", pow: 0.35, pressure: 4, lvl: 4 }),
    ],
    lineages: {
      hearthcraft: { mods: { cha: 1, wil: 1 }, skills: { ritual: 2, medicine: 1 }, powers: [p("ancestors", "Call the Ancestors", "ghost", 30, { type: "summon", pow: 1.2, fx: { turns: 3 }, pressure: 5, lvl: 5, d: "Your line answers. Usually." })] },
      wardwright: { mods: { wil: 2, end: 1 }, skills: { occult: 2, lore: 1 }, powers: [p("evoke", "Evocation", "fire-ray", 24, { stat: "wil", pow: 2.5, dmg: "fire", pressure: 9, loud: 4, lvl: 4, d: "A spoken word in a dead tongue and a line of fire through the dark." }), p("shieldrod", "Shield Bracelet", "shield", 14, { type: "shield", pow: 0.6, pressure: 2 })] },
      rootsworn: { mods: { end: 2, wit: 1 }, skills: { medicine: 2, occult: 1 }, powers: [p("rowanline", "Rowan-Ash Line", "stakes-fence", 18, { type: "shield", pow: 0.5, fx: { ward: ["wolf", "vampire", "fae", "skinchanger"] }, d: "A line of ash that the unnatural cannot cross." }), p("heartwood", "Heartwood Mending", "oak-leaf", 25, { type: "heal", pow: 0.5, lvl: 4 })] },
      siphon: { mods: { wit: 1, spd: 1 }, skills: { occult: 2 }, powers: [p("siphon", "Siphon", "hand-of-god", 0, { stat: "wil", pow: 1.3, dmg: "magic", fx: { steal: 0.4, gainPower: 20 }, d: "You have no Craft of your own. Theirs will do." })] },
      paradigm: { mods: { wil: 1, wit: 2 }, skills: { occult: 1, investigation: 1 }, powers: [p("rewrite", "Rewrite", "magic-swirl", 30, { stat: "wil", pow: 2.8, dmg: "magic", fx: { pierce: true }, pressure: 14, loud: 5, lvl: 3, d: "You believe it hard enough that it was always true." })] },
    },
  },

  vampire: {
    stats: { str: 6, spd: 6, wil: 4, wit: 4, cha: 6, end: 5 }, hp: 44, main: "str", tags: ["vampire", "undead"],
    weak: { sun: 2.5, fire: 1.8, wood: 2.2, ashheart: 3, nightrue: 1.8, moonbite: 2.2 },
    meters: { pressure: { start: 30, daily: 14 }, moral: { start: 65 }, power: { max: 100, start: 70, daily: 0 } },
    killCost: { human: 10 },
    relief: [
      { id: "feed", n: "Feed on someone", use: ["social", "public", "neutral"], night: true, victim: true, pressure: -55, power: 35, strain: 4, d: "Find someone alone. Drink. Stop in time." },
      { id: "bagged", n: "Drink from a blood bag", use: ["home"], pressure: -25, power: 15, item: "blood_bag", d: "Cold and flat, but nobody gets hurt." },
    ],
    erupt: { n: "Frenzy", d: "The Hunger takes the wheel. When you come back to yourself, there's blood on your hands that isn't yours.", victim: 0.35, strain: 10, pressureAfter: 20, moral: -8 },
    undying: { except: ["sun", "fire", "wood", "ashheart"], chance: 0.6, d: "Your neck snaps and the world goes dark. Vampires wake up from that." },
    powers: [
      p("bite", "Bite", "fangs", 0, { pow: 1.3, fx: { steal: 0.3, onlyLiving: true, gainPower: 10, gainPressure: -8 }, d: "Feed in the middle of a fight." }),
      p("blur", "Blur", "run", 10, { type: "buff", fx: { dodge: 0.3, turns: 2 }, loud: 1, d: "Too fast to follow." }),
      p("compel", "Compel", "all-seeing-eye", 15, { type: "ctrl", stat: "cha", fx: { stun: 2, not: ["undead", "spirit"] }, d: "Look at me. You don't want to fight." }),
      p("bloodmend", "Blood-Mend", "heart-bottle", 20, { type: "heal", pow: 0.45, lvl: 3 }),
      p("heartgrab", "Heart-Grab", "heart-organ", 30, { pow: 2.6, fx: { exec: 0.35 }, loud: 3, lvl: 6, moral: -2, d: "Through the ribs. Out with it." }),
    ],
    lineages: {
      sired: { mods: { spd: 1 }, powers: [p("shutter", "Shutter", "cycle", 0, { type: "buff", fx: { atk: 1.35, def: 1.2, turns: 4 }, d: "Switch it off. No guilt. No fear. No you." })] },
      velvet: { mods: { cha: 3, str: -2 }, weak: { sun: 1, wood: 1.2, ashheart: 1.5 }, powers: [p("drinkheart", "Drink the Heart", "lips", 12, { stat: "cha", pow: 1.4, dmg: "psychic", fx: { steal: 0.6, gainPower: 15 }, d: "Feed on what they feel instead of what they bleed." })] },
      maskborne: { mods: { str: 2, end: 1, cha: -2 }, weak: { holy: 2.2 }, powers: [p("narcotic", "Narcotic Kiss", "lips", 15, { type: "ctrl", stat: "cha", fx: { stun: 2 }, d: "One taste and they stop wanting to stop you." }), p("unmask", "Drop the Mask", "bat-mask", 25, { pow: 2.2, fx: { bleed: 3 }, loud: 6, lvl: 5 })] },
      gravebound: { mods: { str: 3, end: 3, cha: -3, spd: -1 }, hp: 20, weak: { holy: 2.2, salt: 1.4 }, powers: [p("gravecommand", "Command the Grave", "raise-zombie", 30, { type: "summon", pow: 1.3, fx: { turns: 4 }, loud: 6, lvl: 4 })] },
      nightwalker: { mods: { wit: 1, str: -1 }, weak: { sun: 1, wood: 1.2, ashheart: 1.3, fire: 1.2, moonbite: 1.3 }, powers: [p("bloodsense", "Blood-Sense", "eye-target", 8, { type: "reveal" }), p("hunterstrike", "Half-Blood Strike", "heart-stake", 18, { weapon: true, pow: 1.9, fx: { vs: { vampire: 1.8 } } })] },
    },
  },

  werewolf: {
    stats: { str: 7, spd: 6, wil: 3, wit: 4, cha: 4, end: 6 }, hp: 48, main: "str", tags: ["wolf", "beast"],
    weak: { silver: 2.2, wolfsbane: 2 },
    meters: { pressure: { start: 20, daily: -8 }, moral: { start: 65 }, power: { max: 100, start: 40, daily: 15 } },
    killCost: { human: 6, wolf: 12 },
    relief: [
      { id: "run", n: "Run the woods", use: ["wild"], night: true, pressure: -40, power: 20, moral: 1 },
      { id: "pack", n: "Spend the night with your pack", use: ["home", "social"], pressure: -25, moral: 3, d: "Smell of home." },
    ],
    erupt: { n: "Rage-Out", d: "The wolf comes out all at once. Furniture, doors, a car. Maybe someone.", victim: 0.25, strain: 12, pressureAfter: 15, moral: -6 },
    moon: { full: { pressure: 20, str: 3 }, near: { pressure: 6, str: 1 } },
    powers: [
      p("maul", "Maul", "claw-slashes", 10, { pow: 1.6, dmg: "moonbite", fx: { bleed: 2, gainPressure: 4 } }),
      p("howl", "Howl", "wolf-howl", 12, { type: "ctrl", stat: "str", fx: { stun: 1, aoe: true }, loud: 3 }),
      p("partial", "Partial Shift", "werewolf", 15, { type: "buff", fx: { atk: 1.35, turns: 3 }, loud: 2, lvl: 2 }),
      p("lick", "Lick Your Wounds", "heart-plus", 18, { type: "heal", pow: 0.4, lvl: 3 }),
      p("warform", "War-Form", "wolf-head", 35, { pow: 2.6, dmg: "moonbite", fx: { aoe: true, bleed: 2 }, loud: 8, lvl: 6, d: "Nine feet of fur and fury." }),
    ],
    lineages: {
      moonborn: { mods: { end: 1, str: 1 }, powers: [p("bloodline", "Bloodline's Strength", "dna2", 0, { type: "buff", fx: { def: 1.35, turns: 3 } })] },
      bitten: { mods: { spd: 1, cha: 1 }, powers: [p("anchor", "Anchor", "chained-heart", 0, { type: "buff", fx: { gainPressure: -20, turns: 1 }, d: "Think of them. Breathe." }), p("alphacall", "Call the Pack", "wolf-howl", 30, { type: "summon", pow: 1.2, lvl: 5 })] },
      ragekin: { mods: { str: 1, wil: 2 }, skills: { occult: 1 }, powers: [p("sideways", "Step Sideways", "portal", 15, { type: "escape" }), p("totem", "Totem's Gift", "totem-head", 20, { type: "buff", fx: { atk: 1.25, def: 1.25, turns: 3 }, lvl: 4 })] },
      cursebound: { mods: { str: 3, end: 2, wit: -2, cha: -2 }, hp: 15, powers: [p("beast", "The Beast", "beast-eye", 30, { pow: 3, fx: { aoe: true, gainPressure: 20 }, loud: 10, moral: -3, d: "You let it out. It decides who lives." })] },
      lesser: { mods: { spd: 2 }, skills: { stealth: 1 }, powers: [p("pounce", "Pounce", "tiger-head", 12, { pow: 1.8, fx: { stun: 0.3 } })] },
    },
  },

  fae: {
    stats: { str: 4, spd: 6, wil: 6, wit: 5, cha: 7, end: 4 }, hp: 36, main: "cha", tags: ["fae"],
    weak: { iron: 2.5 },
    meters: { pressure: { start: 15, daily: 5 }, moral: { start: 80 }, power: { max: 100, start: 70, daily: 25 } },
    killCost: {},
    relief: [
      { id: "revel", n: "Revel until dawn", use: ["social"], night: true, pressure: -35, power: 20, money: -20 },
      { id: "wildplace", n: "Walk where the world is thin", use: ["wild", "sacred"], pressure: -25, power: 25 },
    ],
    erupt: { n: "Fading", d: "You stop being sure you're real. For a day, mirrors don't hold you and friends forget your name.", hurt: 0.15, pressureAfter: 30, lose: 3 },
    powers: [
      p("glamour", "Glamour", "fairy", 12, { type: "ctrl", stat: "cha", fx: { stun: 1 } }),
      p("elfshot", "Elf-Shot", "plain-arrow", 12, { stat: "cha", pow: 1.6, dmg: "magic" }),
      p("veilstep", "Veil-Step", "portal", 15, { type: "escape", lvl: 2 }),
      p("heldto", "Hold Them to It", "scroll-quill", 20, { type: "buff", fx: { def: 1.4, reflect: 0.25, turns: 3 }, lvl: 3, d: "You were promised safe passage. The world agrees." }),
      p("callwild", "Call the Wild", "hunting-horn", 35, { type: "summon", pow: 1.4, lvl: 6 }),
    ],
    lineages: {
      hoarfrost: { mods: { wil: 2 }, powers: [p("frost", "Winter's Kiss", "snowflake-1", 18, { stat: "wil", pow: 2, dmg: "cold", fx: { stun: 0.3 } })] },
      ember: { mods: { cha: 1, end: 1 }, powers: [p("summerfire", "Summer Fire", "sun", 18, { stat: "cha", pow: 2, dmg: "fire", fx: { burn: 2 } }), p("bloom", "Bloom", "flower-star", 20, { type: "heal", pow: 0.4, lvl: 3 })] },
      wildling: { mods: { str: 3, cha: -2 }, hp: 10, powers: [p("capblood", "Cap-in-Blood", "warlock-hood", 14, { pow: 1.9, fx: { bleed: 2, steal: 0.2 } })] },
      changeling: { mods: { wit: 1, cha: 1 }, weak: { iron: 1.8 }, powers: [p("dreamshape", "Dream-Shape", "dream-catcher", 15, { stat: "cha", pow: 1.5, dmg: "psychic", fx: { stun: 0.4 } })] },
      tidefolk: { mods: { cha: 2 }, powers: [p("song", "Siren Song", "music-spell", 18, { type: "ctrl", stat: "cha", fx: { stun: 2, aoe: true }, loud: 2 })] },
      forgefolk: { mods: { wit: 2, str: 1, cha: -1 }, weak: { iron: 1.4 }, skills: { lore: 1 }, powers: [p("forged", "Forged Edge", "anvil-impact", 14, { weapon: true, pow: 1.8, fx: { pierce: true } })] },
    },
  },

  infernal: {
    stats: { str: 6, spd: 5, wil: 6, wit: 5, cha: 6, end: 5 }, hp: 42, main: "wil", tags: ["infernal"],
    weak: { holy: 1.8, salt: 1.5, ruin: 3, choir: 2 },
    meters: { pressure: { start: 25, daily: 5 }, moral: { start: 50 }, power: { max: 100, start: 60, daily: 15 } },
    killCost: { human: 3 },
    relief: [
      { id: "smalldeal", n: "Strike a small deal", use: ["social", "neutral"], pressure: -30, power: 20, moral: -2, d: "Somebody always wants something badly enough." },
      { id: "remember", n: "Sit somewhere you used to love", use: ["public", "sacred"], pressure: -20, moral: 4, d: "You remember being someone. It hurts in a useful way." },
    ],
    erupt: { n: "The Pull", d: "The Deep reaches up and drags. For a while you're smoke and appetite, and you do as it says.", victim: 0.2, strain: 8, pressureAfter: 25, moral: -5, hurt: 0.15 },
    powers: [
      p("hurl", "Hurl", "hand-of-god", 12, { stat: "wil", pow: 1.6, fx: { stun: 0.2 }, loud: 2 }),
      p("blackeyes", "Black Eyes", "evil-eyes", 10, { type: "ctrl", stat: "cha", fx: { stun: 1 }, loud: 2 }),
      p("brimstone", "Brimstone", "fire-breath", 20, { stat: "wil", pow: 2, dmg: "fire", fx: { burn: 2 }, loud: 4, lvl: 3 }),
      p("vesselmend", "Patch the Vessel", "heart-plus", 18, { type: "heal", pow: 0.35, lvl: 2 }),
      p("smoke", "Go to Smoke", "smoke-bomb", 20, { type: "escape", lvl: 4 }),
    ],
    lineages: {
      demon: { mods: { str: 1, wil: 1 }, powers: [p("possess", "Possess", "body-swapping", 25, { type: "ctrl", stat: "wil", fx: { turn: true, not: ["infernal", "celestial", "spirit"] }, lvl: 5, loud: 3 })] },
      cambion: { mods: { cha: 1, wit: 1 }, weak: { holy: 1.4, ruin: 2 }, tags: ["human"], powers: [p("halfborn", "Half-Born Fire", "flame", 15, { stat: "wil", pow: 1.8, dmg: "fire" })] },
      broker: { mods: { cha: 3 }, skills: { persuasion: 2 }, powers: [p("calldebt", "Call in a Debt", "contract", 25, { type: "summon", pow: 1.3, d: "Someone owes you. They come." })] },
      coinbound: { mods: { str: 2, end: 2 }, hp: 10, powers: [p("shroudform", "The Coin's Form", "two-coins", 25, { type: "buff", fx: { atk: 1.5, def: 1.3, turns: 3 }, loud: 6, moral: -2 })] },
      fallen: { mods: { wil: 2 }, weak: { choir: 2.5 }, powers: [p("heavenmemory", "Memory of Heaven", "angel-wings", 30, { stat: "wil", pow: 2.4, dmg: "holy", loud: 4 })] },
    },
  },

  celestial: {
    stats: { str: 6, spd: 5, wil: 7, wit: 5, cha: 5, end: 6 }, hp: 46, main: "wil", tags: ["celestial"],
    weak: { choir: 3, ruin: 1.6 },
    meters: { pressure: { start: 15, daily: 3 }, moral: { start: 75 }, power: { max: 100, start: 80, daily: 12 } },
    killCost: { human: 8 },
    relief: [
      { id: "listen", n: "Listen for the Choir", use: ["sacred"], pressure: -30, power: 20, d: "Static. Then, very faint, something like singing." },
      { id: "mercy", n: "Do something kind, quietly", use: ["public", "social"], pressure: -20, moral: 3 },
    ],
    erupt: { n: "Unmooring", d: "Your Vessel rejects you for a day. You watch your own hands from somewhere above them.", hurt: 0.3, pressureAfter: 25, lose: 2 },
    powers: [
      p("smite", "Smite", "sun-radiations", 15, { stat: "wil", pow: 1.9, dmg: "holy", fx: { vs: { infernal: 1.5, undead: 1.3 } }, loud: 3 }),
      p("touch", "Healing Touch", "healing", 15, { type: "heal", pow: 0.4 }),
      p("wingshadow", "Wing-Shadow", "angel-wings", 15, { type: "buff", fx: { dodge: 0.25, def: 1.25, turns: 3 }, loud: 3, lvl: 2 }),
      p("twofingers", "Two Fingers", "evil-hand", 18, { type: "ctrl", stat: "wil", fx: { stun: 2, not: ["celestial"] }, lvl: 3 }),
      p("truevoice", "True Voice", "sonic-shout", 35, { stat: "wil", pow: 2.6, dmg: "holy", fx: { aoe: true, stun: 0.4 }, loud: 10, lvl: 6 }),
    ],
    lineages: {
      host: { mods: { str: 2 }, powers: [p("drawnblade", "Drawn Blade", "winged-sword", 12, { pow: 1.9, dmg: "choir" })] },
      nephilim: { mods: { str: 1, cha: 1, end: 1 }, tags: ["human"], weak: { choir: 2 }, powers: [p("forbidden", "Forbidden Strength", "muscle-up", 20, { type: "buff", fx: { atk: 1.45, turns: 3 } })] },
      psychopomp: { mods: { wit: 2 }, powers: [p("reap", "Reap", "scythe", 25, { stat: "wil", pow: 2, fx: { exec: 0.3, pierce: true } }), p("countdays", "Count the Days", "hourglass", 8, { type: "reveal" })] },
    },
  },

  dead: {
    stats: { str: 2, spd: 6, wil: 7, wit: 5, cha: 4, end: 3 }, hp: 30, main: "wil", tags: ["spirit", "undead"],
    weak: { salt: 2, iron: 2, fire: 1.6 }, resist: { phys: 0.5, silver: 0.6, wood: 0.4 },
    meters: { pressure: { start: 20, daily: 5 }, moral: { start: 60 }, power: { max: 100, start: 60, daily: 20 } },
    killCost: { human: 7 },
    relief: [
      { id: "tether", n: "Visit your tether", use: ["home"], pressure: -35, moral: 3, power: 15, d: "The place, the thing, the person. You're still here because of them." },
      { id: "rattle", n: "Rattle the living", use: ["public", "social"], night: true, pressure: -20, power: 25, strain: 3 },
    ],
    erupt: { n: "Shadow Turn", d: "Your Shadow takes the night. You wake to locked doors, a frightened family and a smell of cold.", victim: 0.1, strain: 10, pressureAfter: 30, moral: -6 },
    undying: { except: ["salt", "iron", "fire"], chance: 1, d: "You scatter like smoke. You'll pull yourself back together." },
    powers: [
      p("chill", "Grave Chill", "snowflake-1", 10, { stat: "wil", pow: 1.5, dmg: "cold" }),
      p("poltergeist", "Poltergeist", "hand-of-god", 15, { stat: "wil", pow: 1.4, fx: { aoe: true }, loud: 3 }),
      p("passthrough", "Pass Through", "ghost", 12, { type: "buff", fx: { dodge: 0.4, turns: 2 } }),
      p("showdeath", "Show Your Death", "screaming", 18, { type: "ctrl", stat: "wil", fx: { stun: 2, not: ["spirit", "undead"] }, lvl: 3, loud: 2 }),
      p("ride", "Ride Them", "body-swapping", 30, { type: "ctrl", stat: "wil", fx: { turn: true, not: ["spirit", "infernal", "celestial"] }, lvl: 6 }),
    ],
    lineages: {
      haunt: { mods: { end: 2 }, powers: [p("myhouse", "My House", "spectre", 15, { type: "buff", fx: { atk: 1.4, def: 1.3, turns: 3 } })] },
      wraith: { mods: { wil: 1, spd: 1 }, powers: [p("passion", "Passion-Burn", "bleeding-heart", 20, { stat: "wil", pow: 2.2, dmg: "psychic" })] },
      echo: { mods: { wit: 2, end: -1 }, powers: [p("rewind", "Rewind", "sands-of-time", 25, { type: "heal", pow: 0.5 })] },
    },
  },

  ravenous: {
    stats: { str: 7, spd: 6, wil: 3, wit: 4, cha: 3, end: 6 }, hp: 46, main: "str", tags: ["ravenous", "beast"],
    weak: { fire: 2.2 },
    meters: { pressure: { start: 30, daily: 15 }, moral: { start: 55 }, power: { max: 100, start: 60, daily: 0 } },
    killCost: { human: 8 },
    relief: [
      { id: "scavenge", n: "Scavenge the morgue", use: ["public"], night: true, pressure: -35, power: 25, moral: -1, strain: 2 },
      { id: "raw", n: "Eat raw meat until it stops", use: ["home"], pressure: -15, power: 5, money: -25 },
    ],
    erupt: { n: "The Spiral", d: "You hunt whoever is closest. You don't stop at the first bite.", victim: 0.5, strain: 14, pressureAfter: 15, moral: -10 },
    powers: [
      p("rend", "Rend", "claw-slashes", 10, { pow: 1.6, fx: { bleed: 2 } }),
      p("devour", "Devour", "shark-jaws", 0, { pow: 1.4, fx: { steal: 0.4, onlyLiving: true, gainPower: 15, gainPressure: -10 } }),
      p("mimic", "Mimic Voice", "talk", 12, { type: "ctrl", stat: "cha", fx: { stun: 1 }, lvl: 2 }),
      p("gorge", "Gorge-Heal", "meat", 20, { type: "heal", pow: 0.45, lvl: 3 }),
      p("feedfrenzy", "Feeding Frenzy", "fangs", 30, { pow: 1.3, fx: { multi: 3, bleed: 2 }, loud: 6, lvl: 6 }),
    ],
    lineages: {
      wendigo: { mods: { spd: 2 }, resist: { cold: 0.2 }, powers: [p("wintervoice", "Winter Voice", "frozen-orb", 15, { stat: "wil", pow: 1.7, dmg: "cold", fx: { stun: 0.3 } })] },
      rugaru: { mods: { end: 1, cha: 2 }, powers: [p("holddown", "Hold It Down", "chained-heart", 0, { type: "buff", fx: { def: 1.4, gainPressure: -10, turns: 2 } })] },
      ghoul: { mods: { cha: 2, str: -1 }, weak: { fire: 1.6 }, powers: [p("wearface", "Wear Their Face", "domino-mask", 15, { type: "escape" })] },
      abyssal: { mods: { str: 2, end: 2, cha: -2 }, weak: { fire: 1.4, brine: 2.5 }, hp: 15, powers: [p("jaws", "The Jaw", "worm-mouth", 25, { pow: 2.6, fx: { exec: 0.3 }, loud: 8 })] },
    },
  },

  skinchanger: {
    stats: { str: 5, spd: 6, wil: 4, wit: 5, cha: 5, end: 5 }, hp: 40, main: "spd", tags: ["skinchanger"],
    weak: { silver: 1.8 },
    meters: { pressure: { start: 10, daily: 6 }, moral: { start: 70 }, power: { max: 100, start: 60, daily: 25 } },
    killCost: { human: 6 },
    relief: [
      { id: "ownface", n: "Spend a day in your own face", use: ["home"], pressure: -35, moral: 2 },
      { id: "kinmeet", n: "Sit with others of your blood", use: ["social"], pressure: -25, power: 10 },
    ],
    erupt: { n: "Lost", d: "You can't find your way back to your own face. For a while, you're someone else entirely.", pressureAfter: 30, lose: 3, moral: -4 },
    powers: [
      p("shiftstrike", "Shifting Strike", "punch", 10, { pow: 1.6 }),
      p("borrow", "Borrowed Face", "domino-mask", 15, { type: "escape" }),
      p("trueface", "Show the True Face", "beast-eye", 12, { type: "ctrl", stat: "cha", fx: { stun: 1 }, loud: 2, lvl: 2 }),
      p("fluxmend", "Flux-Mend", "heart-plus", 18, { type: "heal", pow: 0.4, lvl: 3 }),
      p("halfform", "Half-Form", "werewolf", 25, { type: "buff", fx: { atk: 1.4, dodge: 0.15, turns: 3 }, loud: 4, lvl: 5 }),
    ],
    lineages: {
      skinshedder: { mods: { cha: 2 }, powers: [p("shedding", "Shed and Strike", "snake-bite", 18, { pow: 2, fx: { pierce: true } })] },
      woken: { mods: { wit: 1, cha: 1 }, skills: { streetwise: 1 }, powers: [p("wake", "Wake", "fox-head", 15, { type: "buff", fx: { atk: 1.3, def: 1.2, turns: 3 } })] },
      venomkin: { mods: { spd: 2, cha: -2 }, powers: [p("paralytic", "Paralytic Claw", "reptile-tail", 18, { type: "ctrl", stat: "spd", fx: { stun: 3, not: ["undead", "spirit"] } })] },
    },
  },

  spiritkin: {
    stats: { str: 4, spd: 6, wil: 6, wit: 6, cha: 6, end: 4 }, hp: 36, main: "wil", tags: ["spirit"],
    weak: { iron: 1.5, holy: 1.3 },
    meters: { pressure: { start: 15, daily: 5 }, moral: { start: 70 }, power: { max: 100, start: 70, daily: 30 } },
    killCost: { human: 4 },
    relief: [
      { id: "betold", n: "Be talked about", use: ["social"], pressure: -30, power: 15 },
      { id: "shrine", n: "Tend a shrine", use: ["sacred", "wild"], pressure: -25, moral: 2, power: 10 },
    ],
    erupt: { n: "Thinning", d: "People look through you. A day goes by and nobody remembers seeing you.", pressureAfter: 30, lose: 3, hurt: 0.1 },
    powers: [
      p("foxfire", "Foxfire", "fire", 12, { stat: "wil", pow: 1.6, dmg: "fire" }),
      p("trickery", "Trickery", "fox-tail", 12, { type: "ctrl", stat: "cha", fx: { stun: 1 } }),
      p("vanish", "Vanish", "invisible", 15, { type: "escape", lvl: 2 }),
      p("drawessence", "Draw Essence", "lotus-flower", 18, { type: "heal", pow: 0.4, lvl: 3 }),
      p("ninefold", "Ninefold", "fox-tail", 30, { stat: "wil", pow: 1, dmg: "fire", fx: { multi: 4 }, lvl: 6, loud: 5 }),
    ],
    lineages: {
      fox: { mods: { cha: 1, spd: 1 }, powers: [p("tailstrike", "Tail-Lash", "fox-tail", 15, { stat: "wil", pow: 1.9, dmg: "lightning" })] },
      tulpa: { mods: { wil: 1, cha: 1 }, powers: [p("liveup", "Live Up to the Legend", "scroll-unfurled", 20, { type: "buff", fx: { atk: 1.4, turns: 3 } })] },
      djinn: { mods: { wil: 2 }, powers: [p("dreampoison", "Dream-Poison", "poison-bottle", 18, { type: "ctrl", stat: "wil", fx: { stun: 2 } }), p("smokefire", "Smokeless Fire", "flame", 22, { stat: "wil", pow: 2.1, dmg: "fire", fx: { burn: 2 } })] },
    },
  },

  believed: {
    stats: { str: 5, spd: 4, wil: 7, wit: 5, cha: 7, end: 5 }, hp: 42, main: "cha", tags: ["god"],
    weak: { psychic: 1.3 },
    meters: { pressure: { start: 25, daily: 6 }, moral: { start: 65 }, power: { max: 100, start: 55, daily: 10 } },
    killCost: { human: 5 },
    relief: [
      { id: "faithful", n: "Spend time with your faithful", use: ["social", "home", "sacred"], pressure: -30, power: 30, moral: 2 },
      { id: "miracle", n: "Work a small miracle", use: ["public"], pressure: -35, power: -10, strain: 3, d: "A coin that wasn't there. A dog that comes home." },
    ],
    erupt: { n: "Obscurity", d: "Nobody remembers your name for a day. Your hands go grey and transparent.", hurt: 0.2, pressureAfter: 35, lose: 2 },
    powers: [
      p("domainstrike", "Domain Strike", "lightning-storm", 14, { stat: "wil", pow: 1.7, dmg: "lightning", loud: 2 }),
      p("awe", "Awe", "crown", 15, { type: "ctrl", stat: "cha", fx: { stun: 1, aoe: true } }),
      p("blessing", "Blessing", "healing", 18, { type: "heal", pow: 0.4, lvl: 2 }),
      p("faithwall", "Wall of Faith", "magic-shield", 18, { type: "shield", pow: 0.5, lvl: 3 }),
      p("epiphany", "Epiphany", "sun-radiations", 35, { stat: "wil", pow: 2.8, dmg: "holy", loud: 9, lvl: 6 }),
    ],
    lineages: {
      fading: { mods: { wil: 1 }, powers: [p("oldname", "Speak an Old Name", "sun", 25, { stat: "wil", pow: 2.3, dmg: "holy" })] },
      revel: { mods: { cha: 1, str: 1 }, powers: [p("madness", "Revel-Madness", "party-popper", 18, { type: "ctrl", stat: "cha", fx: { turn: true }, loud: 3 })] },
      numen: { mods: { end: 2 }, powers: [p("myplace", "This Is My Place", "castle", 15, { type: "buff", fx: { def: 1.5, turns: 3 } })] },
    },
  },

  mythborn: {
    stats: { str: 7, spd: 6, wil: 7, wit: 5, cha: 6, end: 7 }, hp: 56, main: "str", tags: ["myth"],
    weak: {},
    meters: { pressure: { start: 10, daily: 2 }, moral: { start: 70 }, power: { max: 100, start: 70, daily: 15 } },
    killCost: { human: 4 },
    relief: [{ id: "hoard", n: "Count what is yours", use: ["home"], pressure: -30, power: 15 }],
    erupt: { n: "Legend Wakes", d: "For an hour you are the story they tell about you, and it is not a gentle story.", victim: 0.2, strain: 15, pressureAfter: 20, moral: -4 },
    powers: [
      p("mythstrike", "Mythic Strike", "dragon-head", 12, { pow: 1.8 }),
      p("roar", "Roar", "lion", 15, { type: "ctrl", stat: "str", fx: { stun: 1, aoe: true }, loud: 4 }),
      p("scales", "Scales", "winged-shield", 15, { type: "shield", pow: 0.5, lvl: 2 }),
      p("renewal", "Renewal", "fire-silhouette", 22, { type: "heal", pow: 0.5, lvl: 3 }),
      p("unleash", "Unleash", "fire-breath", 40, { pow: 3, dmg: "fire", fx: { aoe: true, burn: 2 }, loud: 12, lvl: 6 }),
    ],
    lineages: {
      phoenix: { weak: { cold: 1.6 }, powers: [p("pyre", "Pyre", "fire-silhouette", 20, { pow: 2.2, dmg: "fire", fx: { burn: 3 } })] },
      wyrm: { mods: { str: 2, end: 2 }, weak: { iron: 1.4 }, powers: [p("breath", "Breath", "fire-breath", 30, { pow: 2.6, dmg: "fire", fx: { aoe: true }, loud: 10 })] },
      hellhound: { weak: { holy: 1.5, salt: 1.3 }, powers: [p("collect", "Collector's Hunt", "hound", 15, { pow: 2, dmg: "fire", fx: { bleed: 2 } })] },
    },
  },

  crossing: {
    stats: { str: 6, spd: 6, wil: 5, wit: 4, cha: 5, end: 6 }, hp: 48, main: "str", tags: [],
    weak: {}, // computed from the parent kinds at 65% severity (play/character.js)
    meters: { pressure: { start: 30, daily: 10 }, moral: { start: 55 }, power: { max: 100, start: 60, daily: 15 } },
    killCost: { human: 7 },
    relief: [
      { id: "letonewin", n: "Let one half win for a night", use: ["wild", "home"], night: true, pressure: -40, power: 15, moral: -1 },
    ],
    erupt: { n: "Instability", d: "Both halves want the body at once. Nothing good survives the argument.", victim: 0.3, strain: 12, pressureAfter: 25, moral: -7, hurt: 0.2 },
    powers: [
      p("twostrike", "Two-Natured Strike", "claw-slashes", 12, { pow: 1.8, fx: { bleed: 2 } }),
      p("doublesense", "Doubled Senses", "eye-target", 8, { type: "reveal" }),
      p("bloodbone", "Blood and Bone", "heart-plus", 20, { type: "heal", pow: 0.45, lvl: 3 }),
    ],
    lineages: {
      bloodmoon: { powers: [p("moonfang", "Moonfang", "fangs", 15, { pow: 2, dmg: "moonbite", fx: { steal: 0.3, vs: { vampire: 2 } } })] },
      hexblood: { mods: { wil: 2 }, powers: [p("hexdrain", "Hex-Drain", "hand-of-god", 15, { stat: "wil", pow: 1.6, dmg: "magic", fx: { steal: 0.4 } })] },
      wolfwitch: { mods: { wil: 2, cha: -1 }, powers: [p("moonspell", "Moon-Spell", "moon", 18, { stat: "wil", pow: 2, dmg: "magic", fx: { moonBoost: true } })] },
      triune: { mods: { str: 2, wil: 2, end: 2 }, powers: [p("trinity", "Trinity", "triple-claws", 35, { pow: 2.8, fx: { aoe: true, steal: 0.2 }, loud: 10 })] },
      chimera: { mods: { spd: 2 }, powers: [p("everypart", "Every Part at Once", "triple-claws", 25, { pow: 1, fx: { multi: 3 } })] },
    },
  },
};

/** XP needed to go from `lvl` to lvl+1 */
export const MAX_LEVEL = 20;
export const LEVEL_XP = (lvl) => (lvl >= MAX_LEVEL ? Infinity : Math.round(40 * lvl ** 1.4));
