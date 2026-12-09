// Storylets, gathered from every content file. Ids must be unique across files.
import { PEOPLE } from "./people.js";
import { STREET } from "./street.js";
import { FACTION_STORIES } from "./factions.js";
import { KIND_STORIES } from "./kinds.js";

export const STORYLETS = {};
for (const group of [PEOPLE, STREET, FACTION_STORIES, KIND_STORIES]) {
  for (const [id, s] of Object.entries(group)) {
    if (STORYLETS[id]) throw new Error(`duplicate storylet id "${id}"`);
    STORYLETS[id] = { id, ...s };
  }
}
