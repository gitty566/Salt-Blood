// Threats (lore bible §7): world entities with an agenda, a lair, minions and an
// escalation clock (0-100). Factions that oppose the threat's Pressure form a
// coalition and hunt it; the player can join, sabotage or ignore.
//   lineage: what its minions are; might: boss strength; rate: escalation/day at full strength
//   active: awake at game start; otherwise may wake later

export const THREATS = {
  abyssal_tide: {
    n: "The Abyssal Tide", pressure: "hollowing", city: "carrow", lair: "elevators", lineage: "ravenous.abyssal",
    boss: "The Abyssal Lord", might: 14, rate: 1.1, active: true, icon: "worm-mouth",
    d: "Something from the Wilds Before is buying the grain co-op through shell companies, and there is something in the feed.",
    climax: "The co-op's silos split open and the Tide pours out across the county.",
  },
  rootless: {
    n: "The Rootless Witch", pressure: "hollowing", city: "marrow", lair: "sixsaints", lineage: "dead.wraith",
    boss: "The Rootless Witch", might: 13, rate: 0.9, active: true, icon: "evil-tree",
    d: "A witch dead for three centuries is gathering her scattered bones through possessed coven children.",
    climax: "The Rootless Witch stands whole in Six Saints, and every coven's ancestors go silent.",
  },
  crusade: {
    n: "The Sovereign's Crusade", pressure: "hollowing", city: "greywater", lair: "undertown", lineage: "vampire.maskborne",
    boss: "Lord Itzal of the Long Night", might: 15, rate: 0.8, active: false, icon: "aztec-calendar-sun",
    d: "The Crimson Throne prepares a blood-rite to kill every Wardwright alive in one night.",
    climax: "The rite completes beneath Undertown. Across the city, practitioners drop where they stand.",
  },
  first_mother: {
    n: "The First Mother", pressure: "wildgrowth", city: "carrow", lair: "woods", lineage: "ravenous.ghoul",
    boss: "The First Mother", might: 16, rate: 0.7, active: false, icon: "tree-roots",
    d: "The mother of monsters has slipped out of the Wilds Before and is making new kinds in the river woods.",
    climax: "Her brood walks into town at dusk, and the town walks out to meet them.",
  },
  voidtail: {
    n: "The Void-Tail", pressure: "wildgrowth", city: "ashgrove", lair: "bridge", lineage: "spiritkin.fox",
    boss: "The Void-Tail", might: 13, rate: 1, active: false, icon: "fox-head",
    d: "A chaos fox-spirit wearing a teenager. People lose hours. The Heartwood is screaming.",
    climax: "The Void-Tail feeds on a town-wide panic and splits into nine.",
  },
  sleeper: {
    n: "The Sleeper Beneath", pressure: "stillness", city: "ashgrove", lair: "estates", lineage: "vampire.gravebound",
    boss: "The Sleeper", might: 17, rate: 0.6, active: false, icon: "brain",
    d: "Something older than the Firstborn is waking under Ashgrove, and it is eating vampires to regain its strength.",
    climax: "The Sleeper rises. Every vampire in Ashgrove Falls goes quiet at once.",
  },
  antlered_hunt: {
    n: "The Antlered Hunt", pressure: "wildgrowth", city: "greywater", lair: "lakeshore", lineage: "fae.wildling",
    boss: "The Lord of the Antlered Hunt", might: 15, rate: 0.9, active: false, icon: "hunting-horn",
    d: "The Hunt rides on the lake wind. Anyone caught outdoors after midnight is fair game.",
    climax: "The Hunt sweeps the city end to end in one night and takes everyone it catches.",
  },
  unremembering: {
    n: "The Unremembering", pressure: "stillness", city: "ashgrove", lair: "school", lineage: "mortal.investigator",
    boss: "Spawn of the Unremembering", might: 14, rate: 0.7, active: false, icon: "golem-head",
    d: "The seal under Hallowmere is cracking. Things the Pit swallows were never there, and nobody remembers them.",
    climax: "The Pit opens. Monsters across Ashgrove simply cease, and nobody can say who is missing.",
  },
};

export const PRESSURES = {
  hollowing: { n: "the Hollowing", d: "entropy, corruption, appetite" },
  stillness: { n: "the Stillness", d: "order, control, permanence" },
  wildgrowth: { n: "the Wildgrowth", d: "chaos, renewal, nature" },
};
