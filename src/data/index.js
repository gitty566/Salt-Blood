// All static game data in one object, passed into the context as ctx.data.
import { FACTIONS, FACTION_IDS, STANCES, STANCE_TYPES, BLOCS } from "./factions.js";
import { CITIES, CITY_IDS, PRESENCE } from "./cities.js";
import { KINDS, lineageInfo, ALL_LINEAGES } from "./kinds.js";
import { CULTURES, CELESTIAL, INFERNAL, FAE_NAMES } from "./names.js";
import { THREATS, PRESSURES } from "./threats.js";
import { LEADERS } from "./leaders.js";

export const DATA = {
  FACTIONS, FACTION_IDS, STANCES, STANCE_TYPES, BLOCS,
  CITIES, CITY_IDS, PRESENCE,
  KINDS, lineageInfo, ALL_LINEAGES,
  CULTURES, CELESTIAL, INFERNAL, FAE_NAMES,
  THREATS, PRESSURES,
  LEADERS,
};
