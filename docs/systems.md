# Systems (M4): the old game's systems, rebuilt on the living world

Every system here is a module in `src/play/` that registers on the bus in `play/game.js`. Each adds actions to `play/actions.js`. All content is data in `src/data/`.

| System | Module | Data | How it ties into the world |
|---|---|---|---|
| **Ranks** | `ranks.js` | `ranks.js` | One engine for every ladder: 4 tiers per kind, 4 ranks per faction, and the bounty board. Requirements are the same conditions storylets use. Faction rank 2 and 3 also need a **trial** (storylets `faction_trial` / `faction_trial_task`). Titles give bonuses through the mods cache. |
| **Cases** | `cases.js` | `cases.js` | A dark rumor you hear (a body, an omen) can become a case. The culprit is real: the NPC who fed or killed, or a servant of an awake threat. Clues come out in order: a sign, how it hunts, what kills it, and for an NPC, their name. With two clues you name the kind. Right: a fight with +30% damage. Wrong: another victim, and a second mistake sends the case cold. Cases close on their own if someone else gets the culprit or they leave town. |
| **Bounties** | `bounties.js` | — | Each week, factions post prices on real NPCs in factions they're hostile to (war first) and on threat servants. Take a posting, then track the target (Wits + Investigation) to where they actually are. Dead pays the price; alive pays 30% more, puts the target in a cell, and costs you less with their faction. |
| **Crime** | `crime.js` | `life.js` `CRIME_JOBS` | The crime organizations are ordinary factions. They give work where they hold ground, to members or to anyone with 15+ standing. A racket gains them control, a hijack hurts a rival's money, a sit-down cools a feud, and a hit kills a real person in a rival crew. **Heat** decays daily; above 60 you'll be arrested. Lawyers and deputies (job perk `cover`) get out faster. |
| **Jobs** | `life.js` | `life.js` `JOBS` | 15 jobs, each hired at places with matching tags (bar, hospital, police…). Each has 4 titles, promotion by performance, and perks: rumors, a weekly blood bag, lowering Strain, faster study, cases coming to you, a discount, cheaper car work. One rule (`jobFits`) decides who can be hired: the old game's three competing versions caused a bug. The sun-bound can only take night work. Skip a week and your performance drops; skip long enough and you're fired. |
| **School** | `life.js` | `EDU` | Classes at a school, college or library move you up: diploma → degree → graduate degree. Better jobs need degrees. |
| **Family** | `life.js` | — | Ask someone out (they need to like you). With a partner, at home: children, who are real NPCs and inherit your kind's blood by chance. You age every year. Kinds with a lifespan die of old age. **Legacy:** when you die, a grown child or other kin can carry on. They inherit 60% of your money, your havens and car, and half your name with every faction, good or bad. |
| **Shops** | `economy.js` | `economy.js` | A shop's stock depends on the bloc that controls the district: hunter gear, craft supplies, blood, guns. Prices depend on your standing with them (Trusted −20% … Hostile +30%). If they hunt you, they won't serve you. |
| **Crafting** | `economy.js` | `RECIPES` | 14 recipes, made at home, a haven or holy ground. A workshop upgrade makes them easier. |
| **Havens** | `economy.js` | `HAVEN_*` | Buy up to 3 homes. The price scales with the district's prosperity. You can sleep at any of them and make one your home. Upgrades: wards (better rest), workshop, stash (Strain fades), library (double study), spare rooms (companions heal). |
| **Car** | `economy.js` | `CAR_*` | Makes travel cheaper and faster. The engine upgrade lowers it further (in the old game this did nothing because of a shadowed function). The trunk restocks weekly. Sigils fade the Strain you cause. |
| **The Beyond** | `beyond.js` | `beyond.js` | 5 realms with 2–4 zones each. You cross by your nature (wolves, fae and spirits into the Thinning), an item, or a rite at a threshold place (cemeteries for the Gloaming, churches for the Choir…). **The living cannot enter the Gloaming** except by a death-rite, and must leave within 3 days or die there. Each zone has exploration (foes, finds) and one special: commune, bargain with a totem, attend a fae court, speak with the dead (moves your cases forward), sign a contract, rescue a soul, drink from the First River (once). |
| **Threats** | `hunt.js` | — | Knowledge of a threat comes from cases it's behind, omens, its servants, and coalition hunts you join. At 3 lore you can confront its boss at its lair. Winning ends the threat in the simulation (`sim/threats.js` `endThreat`, the same path a faction's hunt uses). |
| **Arcs** | `effects.js` (`arc` fx/cond) | `arcs.js`, `storylets/arcs.js` | Chains of storylets with a remembered character (`arcNpc` roles). Three arcs so far: *Blood Calls* (vampires: your maker returns), *The Heartwood* (Ashgrove's sacred tree is being poisoned for a land deal), *The Ledger* (a dead hunter's notebook, with one name still alive). If the person an arc is about dies or leaves, the arc ends. |

**Verified (`npm test`, 48 tests):**
- The data is wired correctly.
- Rank climbing works, and the faction trial is required.
- A case runs end to end: the culprit is a real vampire and dies in the world.
- A bounty brought in alive ends in jail.
- Crime work is gated by territory, and heat leads to arrest.
- The job rule holds: no day work for vampires, degrees are required.
- Family and legacy work: a real child grows up and becomes the heir.
- Shop prices and refusals follow standing, and the car lowers travel cost.
- Havens work, and you can craft at them.
- The Gloaming refuses the living and keeps those who stay past the deadline.
- The Thinning round-trip works.
- Confronting a threat ends it in the world.
- The Heartwood arc runs start to finish.
- Two months of bot play pass the invariants for 5 kinds.
- Saving mid-game and continuing is byte-identical.
