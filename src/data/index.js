// All static game data in one object, passed into the context as ctx.data.
import { FACTIONS, FACTION_IDS, STANCES, STANCE_TYPES, BLOCS } from "./factions.js";
import { CITIES, CITY_IDS, PRESENCE } from "./cities.js";
import { KINDS, lineageInfo, ALL_LINEAGES } from "./kinds.js";
import { CULTURES, CELESTIAL, INFERNAL, FAE_NAMES } from "./names.js";
import { THREATS, PRESSURES } from "./threats.js";
import { LEADERS } from "./leaders.js";
import { STATS, STAT_KEYS, SKILLS, DMG, ELITES, COMPANION_MOVES } from "./combat.js";
import { KITS, LEVEL_XP } from "./kits.js";
import { ITEMS, DROPS } from "./items.js";
import { ENEMIES, LINEAGE_FOE, FACTION_FOE } from "./enemies.js";
import { TRAITS, RARITY, BACKGROUNDS } from "./traits.js";
import { STORYLETS } from "./storylets/index.js";

export const DATA = {
  FACTIONS, FACTION_IDS, STANCES, STANCE_TYPES, BLOCS,
  CITIES, CITY_IDS, PRESENCE,
  KINDS, lineageInfo, ALL_LINEAGES,
  CULTURES, CELESTIAL, INFERNAL, FAE_NAMES,
  THREATS, PRESSURES,
  LEADERS,
  STATS, STAT_KEYS, SKILLS, DMG, ELITES, COMPANION_MOVES,
  KITS, LEVEL_XP, ITEMS, DROPS, ENEMIES, LINEAGE_FOE, FACTION_FOE,
  TRAITS, RARITY, BACKGROUNDS, STORYLETS,
};
