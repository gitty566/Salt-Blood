// All static game data in one object, passed into the context as ctx.data.
import { FACTIONS, FACTION_IDS, STANCES, STANCE_TYPES, BLOCS } from "./factions.js";
import { CITIES, CITY_IDS, PRESENCE } from "./cities.js";
import { KINDS, lineageInfo, ALL_LINEAGES } from "./kinds.js";
import { CULTURES, CELESTIAL, INFERNAL, FAE_NAMES } from "./names.js";
import { THREATS, PRESSURES } from "./threats.js";
import { LEADERS } from "./leaders.js";
import { STATS, STAT_KEYS, SKILLS, DMG, ELITES, COMPANION_MOVES } from "./combat.js";
import { KITS, LEVEL_XP, MAX_LEVEL } from "./kits.js";
import { PATHS, ABILITIES } from "./origins/index.js";
import { ITEMS, DROPS } from "./items.js";
import { ENEMIES, LINEAGE_FOE, FACTION_FOE } from "./enemies.js";
import { TRAITS, RARITY, BACKGROUNDS } from "./traits.js";
import { STORYLETS } from "./storylets/index.js";
import { KIND_RANKS, FACTION_RANK_REQ, FACTION_RANK_BONUS, HUNTER_RANKS } from "./ranks.js";
import { CASE_SIGNS, CASE_DECOYS, CASE_PATRONS } from "./cases.js";
import { JOBS, EDU, CRIME_JOBS } from "./life.js";
import { SHOP_BASE, SHOP_STOCK, SHOP_TAGS, SELL_RATE, RECIPES, HAVEN_PRICE, HAVEN_UPGRADES, CAR_PRICE, CAR_UPGRADES, TRAVEL_COST } from "./economy.js";
import { REALMS } from "./beyond.js";
import { ARCS } from "./arcs.js";
import { KIND_BLURB, LINEAGE_BLURB } from "./blurbs.js";

export const DATA = {
  FACTIONS, FACTION_IDS, STANCES, STANCE_TYPES, BLOCS,
  CITIES, CITY_IDS, PRESENCE,
  KINDS, lineageInfo, ALL_LINEAGES,
  CULTURES, CELESTIAL, INFERNAL, FAE_NAMES,
  THREATS, PRESSURES,
  LEADERS,
  STATS, STAT_KEYS, SKILLS, DMG, ELITES, COMPANION_MOVES,
  KITS, LEVEL_XP, MAX_LEVEL, PATHS, ABILITIES, ITEMS, DROPS, ENEMIES, LINEAGE_FOE, FACTION_FOE,
  TRAITS, RARITY, BACKGROUNDS, STORYLETS,
  KIND_RANKS, FACTION_RANK_REQ, FACTION_RANK_BONUS, HUNTER_RANKS,
  CASE_SIGNS, CASE_DECOYS, CASE_PATRONS,
  JOBS, EDU, CRIME_JOBS,
  SHOP_BASE, SHOP_STOCK, SHOP_TAGS, SELL_RATE, RECIPES, HAVEN_PRICE, HAVEN_UPGRADES, CAR_PRICE, CAR_UPGRADES, TRAVEL_COST,
  REALMS, ARCS,
  KIND_BLURB, LINEAGE_BLURB,
};
