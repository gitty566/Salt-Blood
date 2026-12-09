// Origins: progression paths and world abilities for every kind and lineage.
// One file per kind holds its two kind paths, its lineage paths and its
// abilities, so a kind can be read (and written) in one place.
//
// Path: { id, n, d, icon, nodes: [5 nodes] }. Node costs and level gates are
// fixed by position (play/paths.js NODE_COST / NODE_LVL).
// Node: { n, d, mods, skills, hp, def, flags, resist, bonus, meter, upgrade:{power, pow, cost, fx, loud}, grant: power, ability: id }
// Ability: see play/abilities.js.

import { VAMPIRE } from "./vampire.js";
import { PRACTITIONER } from "./practitioner.js";
import { MORTAL } from "./mortal.js";
import { WEREWOLF } from "./werewolf.js";
import { FAE } from "./fae.js";
import { INFERNAL } from "./infernal.js";
import { CELESTIAL } from "./celestial.js";
import { DEAD } from "./dead.js";
import { RAVENOUS } from "./ravenous.js";
import { SKINCHANGER } from "./skinchanger.js";
import { SPIRITKIN } from "./spiritkin.js";
import { BELIEVED } from "./believed.js";
import { MYTHBORN } from "./mythborn.js";
import { CROSSING } from "./crossing.js";

const ALL = [MORTAL, PRACTITIONER, VAMPIRE, WEREWOLF, FAE, INFERNAL, CELESTIAL, DEAD, RAVENOUS, SKINCHANGER, SPIRITKIN, BELIEVED, MYTHBORN, CROSSING];

export const PATHS = {};
export const ABILITIES = {};
const seen = new Set();
for (const O of ALL) {
  const paths = [...O.paths, ...Object.values(O.lineages)];
  for (const pa of paths) {
    if (seen.has(pa.id)) throw new Error(`duplicate path id "${pa.id}"`);
    seen.add(pa.id);
  }
  PATHS[O.kind] = { kind: O.paths, lineages: O.lineages };
  for (const [id, a] of Object.entries(O.abilities)) {
    if (ABILITIES[id]) throw new Error(`duplicate ability id "${id}"`);
    ABILITIES[id] = { id, kind: O.kind, ...a };
  }
}
