// The Beyond (lore bible §2.2, §6.5). Realms are reached by gates, rites or your
// own nature, never by just walking. While you are Beyond, the waking world keeps
// moving; you come back where you left.
//
// enter: who may cross. kinds: kinds that cross freely; lineages: lineages that do;
//   item: an item that opens the way; rite: a rite anyone can attempt ({stat, skill, dc, hp (fraction of
//   max HP it costs), moral, money}); needThreat: only while one of these threats is awake.
// zones: { n, d, foes: [templates], finds: [items], danger (0-100), special (an action only possible here) }

export const REALMS = {
  thinning: {
    n: "The Thinning", d: "The spirit-shadow of the city: a reflection made of what each place means. Spirits, totems and lost things live here.",
    enter: { kinds: ["werewolf", "fae", "spiritkin", "believed", "mythborn"], lineages: ["practitioner.rootsworn", "mortal.sensitive"], item: "faedust", rite: { stat: "wil", skill: "occult", dc: 14, hp: 0.1 } },
    zones: {
      reflection: { n: "The City's Reflection", d: "Your city, made of meaning. Churches glow. Places where people died are cold and grey.", foes: ["thinwisp", "hound", "poltergeist", "black_dog"], finds: ["faedust", "ectoplasm"], danger: 25, special: "commune" },
      totems: { n: "The Totem Grounds", d: "Great spirits sleep here, and sometimes bargain.", foes: ["thinwisp", "redcap", "thorn_wight", "overgrowth"], finds: ["faedust", "wolf_pelt"], danger: 40, special: "totem" },
      rimeholt: { n: "Rimeholt", d: "The Hoarfrost Court's fortress of ice, deep in the Thinning.", foes: ["hoarfrost_knight", "redcap"], finds: ["faedust", "iron_filings"], danger: 65, special: "court", court: "hoarfrost" },
      highsummer: { n: "Highsummer", d: "The Ember Court's endless golden evening.", foes: ["ember_knight", "changeling"], finds: ["faedust", "grace_ash"], danger: 60, special: "court", court: "ember" },
    },
  },
  gloaming: {
    n: "The Gloaming", d: "The grey country of the dead. The living do not belong here, and it knows.",
    enter: { kinds: ["dead"], lineages: ["celestial.psychopomp"], rite: { stat: "wil", skill: "ritual", dc: 15, hp: 0.9, moral: 5, death: true } },
    zones: {
      shore: { n: "The Grey Shore", d: "Where the newly dead wash up, confused.", foes: ["haunt", "echo", "drowned"], finds: ["ectoplasm"], danger: 30, special: "speakdead" },
      drift: { n: "The Drift", d: "Fog and half-remembered streets. Wraiths hunt here.", foes: ["wraith", "haunt"], finds: ["ectoplasm", "graveblood"], danger: 55, special: "tether" },
      quiet: { n: "The Quiet", d: "Where gods and angels go when they end. Nothing comes back.", foes: ["wraith", "revenant", "shade", "stillwalker"], finds: ["grace_ash", "ectoplasm"], danger: 85, special: "quiet" },
    },
  },
  deep: {
    n: "The Deep", d: "The infernal realm: the Lines, the Racks, and the estates of the Houses.",
    enter: { kinds: ["infernal"], flag: "deal", rite: { stat: "wil", skill: "occult", dc: 16, hp: 0.25, moral: 8 } },
    zones: {
      lines: { n: "The Lines", d: "The damned, queued forever for a hearing that never comes.", foes: ["demon", "hellhound", "brimling"], finds: ["brimstone"], danger: 50, special: "contract" },
      racks: { n: "The Racks", d: "Don't look. Don't listen.", foes: ["demon", "cambion"], finds: ["brimstone", "ichor"], danger: 75, special: "rescue" },
      estates: { n: "The House Estates", d: "Palaces of the infernal Houses, all smiles and knives.", foes: ["broker", "fallen"], finds: ["brimstone", "grace_ash"], danger: 70, special: "court", court: "deep" },
    },
  },
  choir: {
    n: "The High Choir", d: "A vast bureaucracy of light, mostly silent. Its last orders were given long ago.",
    enter: { kinds: ["celestial"], notFlag: "fallen", item: "grace_ash", rite: { stat: "wil", skill: "ritual", dc: 18, hp: 0.3, moral: -2 } },
    zones: {
      gate: { n: "The Silent Gate", d: "A door the size of a mountain, ajar.", foes: ["choir_soldier", "lesser_herald"], finds: ["grace_ash"], danger: 45, special: "petition" },
      garrison: { n: "The Garrison", d: "Soldiers standing at attention for orders that never come.", foes: ["choir_soldier", "nephilim"], finds: ["grace_ash"], danger: 65, special: "court", court: "choir" },
    },
  },
  wilds: {
    n: "The Wilds Before", d: "Where the first monsters were exiled before history. Everything is hungry. What dies here stays here.",
    enter: { kinds: ["mythborn"], needThreat: ["first_mother", "abyssal_tide"], rite: { stat: "wil", skill: "occult", dc: 17, hp: 0.2 } },
    zones: {
      wood: { n: "The Black Wood", d: "Trees older than trees.", foes: ["wendigo", "mythbeast", "abyssal"], finds: ["ichor", "fang", "wolf_pelt"], danger: 80, special: "trophy" },
      river: { n: "The First River", d: "Drink and remember what you were before you were anything.", foes: ["abyssal", "mythbeast"], finds: ["ichor", "grace_ash"], danger: 90, special: "river" },
    },
  },
};
