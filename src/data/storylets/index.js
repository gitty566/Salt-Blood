// Storylets, gathered from every content file. Ids must be unique across files.
import { PEOPLE } from "./people.js";
import { STREET } from "./street.js";
import { FACTION_STORIES } from "./factions.js";
import { KIND_STORIES } from "./kinds.js";
import { KIND_STORIES_2 } from "./kinds2.js";
import { ARC_STORIES } from "./arcs.js";
import { PLACES } from "./places.js";
import { HUSH } from "./hush.js";
import { WAR } from "./war.js";
import { LIFE } from "./life.js";
import { ORIGIN_STORIES } from "./origins.js";

export const STORYLETS = {};
for (const group of [PEOPLE, STREET, FACTION_STORIES, KIND_STORIES, KIND_STORIES_2, ARC_STORIES, PLACES, HUSH, WAR, LIFE, ORIGIN_STORIES]) {
  for (const [id, s] of Object.entries(group)) {
    if (STORYLETS[id]) throw new Error(`duplicate storylet id "${id}"`);
    STORYLETS[id] = { id, ...s };
  }
}
