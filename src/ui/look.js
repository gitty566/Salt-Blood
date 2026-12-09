// What a lineage looks like: which portrait feature groups it gets, and which
// kind-specific look options appear in the mirror. Portrait art lives in gen/portrait.gen.js.

// lineage id → feature groups the portrait renderer understands
const GROUPS = {
  // mortal
  hunter: ["human"], scholar: ["human"], investigator: ["human"], marked: ["human"], sensitive: ["human", "sensitive"],
  // practitioner
  hearthcraft: ["witch"], wardwright: ["wizard"], rootsworn: ["druid"], siphon: ["witch"], paradigm: ["wizard"],
  // vampire
  sired: ["vampire"], velvet: ["velvet"], maskborne: ["maskborne"], gravebound: ["gravebound"], nightwalker: ["dhampir"],
  // werewolf
  moonborn: ["wolf"], bitten: ["wolf"], ragekin: ["wolf"], cursebound: ["wolf", "rugaru"], lesser: ["wolf"],
  // fae
  hoarfrost: ["fae"], ember: ["fae"], wildling: ["fae"], changeling: ["changeling"], tidefolk: ["siren"], forgefolk: ["forgefolk"],
  // infernal
  demon: ["demon"], cambion: ["cambion"], broker: ["demon"], coinbound: ["demon"], fallen: ["angel", "demon"],
  // celestial
  host: ["angel"], nephilim: ["halfborn"], psychopomp: ["angel", "valkyrie"],
  // dead
  haunt: ["ghost"], wraith: ["ghost"], echo: ["ghost"],
  // ravenous
  wendigo: ["wendigo"], rugaru: ["rugaru"], ghoul: ["ghoul"], abyssal: ["ghoul"],
  // skinchanger
  skinshedder: ["shifter"], woken: ["woken"], venomkin: ["shifter"],
  // spirit-kin
  fox: ["fox"], tulpa: ["tulpa"], djinn: ["djinn"],
  // believed
  fading: ["god"], revel: ["god"], numen: ["god"],
  // mythborn
  phoenix: ["phoenix"], wyrm: ["dragon"], hellhound: ["hellhound"],
  // crossings
  bloodmoon: ["vampire", "wolf"], hexblood: ["vampire", "witch"], wolfwitch: ["wolf", "witch"], triune: ["vampire", "wolf", "witch"], chimera: ["wolf", "fox", "shifter"],
};

// the portrait's race checks use bare lineage ids; accept "kind.lineage" too
export const lineageOf = (key) => (key && key.includes(".") ? key.split(".")[1] : key || "human");

export function lookGroups(key) {
  const g = new Set(GROUPS[lineageOf(key)] || ["human"]);
  return g;
}

// key: [label, choices {value: label}, groups that get it, default]
export const RACE_OPTS = {
  pallor: ["Undead pallor", { none: "Living color", slight: "A little pale", deathly: "Deathly" }, ["vampire", "gravebound", "maskborne", "ghoul", "dhampir"], "slight"],
  fangs: ["Fangs", { canines: "Sharp canines", long: "Long fangs" }, ["vampire", "wolf", "hellhound", "rugaru", "wendigo"], "canines"],
  fur: ["Fur when shifted", { match: "Like your hair", black: "Black", brown: "Brown", grey: "Grey", russet: "Russet" }, ["wolf", "woken"], "match"],
  court: ["Court", { winter: "Hoarfrost: frost and silver", summer: "Ember: gold and green" }, ["fae", "changeling"], "winter"],
  glamour: ["Glamour", { on: "Hide your fae features", off: "Let them show" }, ["fae", "changeling", "siren"], "on"],
  foxc: ["Fox color", { red: "Red", white: "White", black: "Black", silver: "Silver", gold: "Gold" }, ["fox"], "red"],
  foxears: ["Fox ears", { hidden: "Hidden", shown: "Shown" }, ["fox"], "hidden"],
  demeye: ["Infernal eyes", { auto: "Set by what you are", black: "Black", red: "Red", yellow: "Yellow", white: "White" }, ["demon", "cambion"], "auto"],
  wings: ["Wings", { ash: "Ash grey", black: "Black", white: "White", gold: "Gold", burnt: "Burnt" }, ["angel", "halfborn", "valkyrie"], "ash"],
  djtat: ["Djinn markings", { lines: "Flowing lines", geo: "Geometric", script: "Script" }, ["djinn"], "lines"],
  scales: ["Scales", { bronze: "Bronze", green: "Green", red: "Red", black: "Black", gold: "Gold" }, ["dragon"], "bronze"],
  hidescales: ["Scales in human form", { hidden: "Hidden", shown: "A few showing" }, ["dragon"], "hidden"],
  ember: ["Ember hair", { off: "Ordinary", on: "Smoldering tips" }, ["phoenix"], "on"],
  trueface: ["True face", { wolfish: "Wolfish", foxish: "Foxish", beaverish: "Beaverish", hexish: "Hexish", drakish: "Drakish", boarish: "Boarish" }, ["woken"], "wolfish"],
  magic: ["Magic color", { violet: "Violet", gold: "Gold", green: "Green", white: "White", red: "Red", blue: "Blue" }, ["witch", "wizard", "druid"], "violet"],
  sigil: ["Sigil tattoo", { none: "None", wrist: "On your neck", face: "Under the eye" }, ["witch", "wizard"], "none"],
  staff: ["Staff", { none: "None", staff: "Carved staff" }, ["wizard"], "none"],
  druidmark: ["Grove mark", { none: "None", triskele: "Triple spiral" }, ["druid"], "triskele"],
  death: ["How you died", { none: "No mark", drowned: "Drowned", burned: "Burned", hanged: "Hanged", shot: "Shot" }, ["ghost"], "none"],
  iri: ["Iridescence", { sea: "Sea green", pearl: "Pearl", violet: "Violet" }, ["siren"], "sea"],
  runes: ["Rune braid", { none: "None", runes: "Runes in your braid" }, ["valkyrie"], "runes"],
  glitch: ["When belief slips", { cyan: "Static", red: "Red shift" }, ["tulpa"], "cyan"],
  flare: ["Eye flare", { silver: "Silver", white: "White" }, ["shifter"], "silver"],
  aura: ["Aura", { gold: "Gold", white: "White", green: "Green", red: "Red" }, ["god"], "gold"],
  antip: ["Warding tattoo", { none: "None", chest: "Over your heart" }, ["human"], "none"],
  soot: ["Forge soot", { none: "Clean", soot: "Sooty" }, ["forgefolk"], "soot"],
  bglow: ["When you scream", { white: "White light", blue: "Pale blue", none: "Nothing shows" }, ["sensitive"], "white"],
};

export function raceOptsFor(key) {
  const g = lookGroups(key);
  return Object.keys(RACE_OPTS).filter((k) => RACE_OPTS[k][2].some((x) => g.has(x)));
}
