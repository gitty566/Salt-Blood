// Kinds and lineages (lore bible §4). This table holds what the world simulation
// needs about every kind; player-facing powers, paths and traits are added in M3.
//   pressure / moral / power: names of the kind's three meters
//   night: prefers night slots; feeds: has a hunger it must feed (raises Strain)
//   life: [min, max] natural lifespan in years (null = ageless)
//   vis: how loud this kind's nature is (Veil Strain multiplier for its acts)
//   might: base combat strength for NPC conflict resolution (1 = a trained mortal)
//   aligned: the Pressure this kind drifts toward when it gives in

export const KINDS = {
  mortal: {
    n: "Mortal", pressure: "Dread", moral: "Conviction", power: "Resolve",
    night: false, feeds: false, life: [70, 92], vis: 0.2, might: 1,
    lineages: {
      hunter: { n: "Hunter", might: 1.4 },
      scholar: { n: "Scholar", might: 0.8 },
      investigator: { n: "Investigator", might: 1 },
      marked: { n: "Marked", might: 1.6, rare: true },
      sensitive: { n: "Sensitive", might: 0.9 },
    },
  },
  practitioner: {
    n: "Practitioner", pressure: "Strain", moral: "Balance", power: "Craft",
    night: false, feeds: false, life: [85, 140], vis: 0.6, might: 1.8,
    lineages: {
      hearthcraft: { n: "Hearthcraft", might: 1.6 },
      wardwright: { n: "Wardwright", might: 2.1, life: [200, 380] },
      rootsworn: { n: "Rootsworn", might: 1.6 },
      siphon: { n: "Siphon", might: 1.8 },
      paradigm: { n: "Paradigm", might: 1.9 },
    },
  },
  vampire: {
    n: "Vampire", pressure: "Hunger", moral: "Humanity", power: "Vitae", aligned: "hollowing",
    night: true, feeds: true, life: null, vis: 0.7, might: 2.4,
    lineages: {
      sired: { n: "Sired", might: 2.2 },
      velvet: { n: "Velvet", might: 2, night: false, vis: 0.3, life: [180, 400] },
      maskborne: { n: "Maskborne", might: 2.8, vis: 0.9 },
      gravebound: { n: "Gravebound", might: 3.2, vis: 0.8 },
      nightwalker: { n: "Nightwalker", might: 1.7, night: false, feeds: false, vis: 0.3, life: [150, 300] },
    },
  },
  werewolf: {
    n: "Werewolf", pressure: "Rage", moral: "Harmony", power: "Fury", aligned: "wildgrowth",
    night: false, feeds: false, life: [90, 160], vis: 0.7, might: 2.5, moon: true,
    lineages: {
      moonborn: { n: "Moonborn", might: 2.5 },
      bitten: { n: "Bitten", might: 2.3 },
      ragekin: { n: "Ragekin", might: 2.8 },
      cursebound: { n: "Cursebound", might: 3.3, vis: 1 },
      lesser: { n: "Lesser Moon", might: 2.1 },
    },
  },
  fae: {
    n: "Fae", pressure: "Drab", moral: "Oaths", power: "Glamour", aligned: "wildgrowth",
    night: true, feeds: false, life: null, vis: 0.4, might: 2.2,
    lineages: {
      hoarfrost: { n: "Hoarfrost-born", might: 2.6 },
      ember: { n: "Ember-born", might: 2.5, night: false },
      wildling: { n: "Wildling", might: 2 },
      changeling: { n: "Changeling", might: 1.5, night: false, life: [120, 260] },
      tidefolk: { n: "Tidefolk", might: 2 },
      forgefolk: { n: "Forgefolk", might: 1.9, vis: 0.2 },
    },
  },
  infernal: {
    n: "Infernal", pressure: "Torment", moral: "Remembrance", power: "Brimstone", aligned: "hollowing",
    night: false, feeds: false, life: null, vis: 0.6, might: 2.5,
    lineages: {
      demon: { n: "Demon", might: 2.4 },
      cambion: { n: "Cambion", might: 2, life: [150, 400], vis: 0.3 },
      broker: { n: "Broker", might: 2.2, vis: 0.4 },
      coinbound: { n: "Coinbound", might: 3.4, vis: 0.5 },
      fallen: { n: "Fallen", might: 3 },
    },
  },
  celestial: {
    n: "Celestial", pressure: "Doubt", moral: "Grace", power: "Grace", aligned: "stillness",
    night: false, feeds: false, life: null, vis: 0.7, might: 3,
    lineages: {
      host: { n: "Host", might: 3.1 },
      nephilim: { n: "Nephilim", might: 2.7, life: [300, 900] },
      psychopomp: { n: "Psychopomp", might: 2.4, vis: 0.2 },
    },
  },
  dead: {
    n: "Restless Dead", pressure: "Shadow", moral: "Tethers", power: "Grief", aligned: "hollowing",
    night: true, feeds: false, life: null, vis: 0.5, might: 1.6, noncorporeal: true,
    lineages: {
      haunt: { n: "Haunt", might: 1.8 },
      wraith: { n: "Wraith", might: 1.7 },
      echo: { n: "Echo", might: 1.2 },
    },
  },
  ravenous: {
    n: "Ravenous", pressure: "Appetite", moral: "Restraint", power: "Gorge", aligned: "hollowing",
    night: true, feeds: true, life: [150, 400], vis: 0.8, might: 2.4,
    lineages: {
      wendigo: { n: "Wendigo", might: 2.8 },
      rugaru: { n: "Rugaru", might: 2.3 },
      ghoul: { n: "Ghoul", might: 1.9, vis: 0.5 },
      abyssal: { n: "Abyssal", might: 3, life: null },
    },
  },
  skinchanger: {
    n: "Skinchanger", pressure: "Slippage", moral: "Self", power: "Flux",
    night: false, feeds: false, life: [80, 140], vis: 0.5, might: 1.9,
    lineages: {
      skinshedder: { n: "Skinshedder", might: 1.9 },
      woken: { n: "Woken Blood", might: 1.6, vis: 0.3 },
      venomkin: { n: "Venomkin", might: 2.4, vis: 0.8 },
    },
  },
  spiritkin: {
    n: "Spirit-kin", pressure: "Fading", moral: "Nature", power: "Essence", aligned: "wildgrowth",
    night: false, feeds: false, life: [300, 1000], vis: 0.4, might: 2,
    lineages: {
      fox: { n: "Fox-spirit", might: 2.1 },
      tulpa: { n: "Tulpa", might: 1.8, life: null },
      djinn: { n: "Djinn", might: 2.4, life: null },
    },
  },
  believed: {
    n: "The Believed", pressure: "Obscurity", moral: "Covenant", power: "Worship",
    night: false, feeds: false, life: null, vis: 0.4, might: 2.6,
    lineages: {
      fading: { n: "Fading God", might: 2.8 },
      revel: { n: "Revel-born", might: 2.2, vis: 0.8 },
      numen: { n: "Numen", might: 2.3 },
    },
  },
  mythborn: {
    n: "Mythborn", pressure: "Legend", moral: "Burden", power: "Myth", unlock: true,
    night: false, feeds: false, life: null, vis: 0.6, might: 3.5,
    lineages: {
      phoenix: { n: "Phoenix", might: 3.2 },
      wyrm: { n: "Wyrm", might: 4.2 },
      hellhound: { n: "Hellhound", might: 3 },
    },
  },
  crossing: {
    n: "Crossing", pressure: "Instability", moral: "Balance", power: "Blend",
    night: false, feeds: true, life: null, vis: 0.8, might: 2.8,
    lineages: {
      bloodmoon: { n: "Bloodmoon", might: 3.1, from: ["vampire", "werewolf"] },
      hexblood: { n: "Hexblood", might: 2.9, from: ["vampire", "practitioner"] },
      wolfwitch: { n: "Wolfwitch", might: 2.5, feeds: false, life: [100, 180], from: ["werewolf", "practitioner"] },
      triune: { n: "Triune", might: 4, unlock: true, from: ["vampire", "werewolf", "practitioner"] },
      chimera: { n: "Chimera", might: 2.8, feeds: false, life: [60, 120], from: ["werewolf", "spiritkin", "skinchanger"] },
    },
  },
};

/** resolve "kind.lineage" into merged attributes */
export function lineageInfo(id) {
  const [k, l] = id.split(".");
  const K = KINDS[k];
  if (!K) throw new Error(`unknown kind "${k}"`);
  const L = K.lineages[l];
  if (!L) throw new Error(`unknown lineage "${id}"`);
  return {
    id, kind: k, lineage: l, n: L.n, kindN: K.n,
    night: L.night ?? K.night, feeds: L.feeds ?? K.feeds, life: L.life !== undefined ? L.life : K.life,
    vis: L.vis ?? K.vis, might: L.might ?? K.might, aligned: K.aligned || null, moon: !!K.moon,
  };
}

export const ALL_LINEAGES = Object.entries(KINDS).flatMap(([k, K]) => Object.keys(K.lineages).map((l) => `${k}.${l}`));
