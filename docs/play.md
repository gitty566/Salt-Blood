# Playing in the Living World: player systems (M3)

The player is one more actor in the simulation (`src/sim/`). Everything they do goes through `src/play/`, and what they change stays changed in the world.

| File | What it holds |
|---|---|
| `data/kits.js` | Each kind's attributes, HP, weaknesses, meters (Pressure / Moral / Power), relief actions, Eruption and powers, plus lineage tweaks and powers. 128 powers in all. |
| `data/traits.js` | 62 Fates rolled at birth (Common to Mythic, filtered by kind and lineage) and 14 Backgrounds. |
| `data/items.js` | Weapons, armor, charms, consumables and trophies. |
| `data/enemies.js` | 63 foe templates, plus `LINEAGE_FOE`, which maps every lineage to the template an NPC of that lineage fights as. |
| `data/storylets/` | 43 storylets: people, street, factions, kinds and threats. |
| `play/character.js` | Character creation, derived stats (`core/mods.js` cache), meters, XP and levels, inventory, the **ledger** (standing with each faction, which spreads to their allies and enemies) and **NPC memory** of you. |
| `play/meters.js` | The shared Pressure engine: daily drift, the moon, Eruptions, relief (feeding included). |
| `play/actions.js` | `act(ctx, id, arg)`: go, travel, sleep, wait, work, train, study, listen, talk, relief, patrol, attack someone, join / warn / sabotage a faction operation, join a faction, use and equip items. `available(ctx)` lists what you can do right now. |
| `play/combat.js` | The ported turn-based combat: intents, weaknesses, elites, "only stays down to X". Foes can be **real NPCs**: killing one kills them in the world, angers their faction, and turns the people who loved them against you (they may come for you later). Fights raise Veil Strain where they're seen. Nearby faction members can join in. |
| `play/storylets.js` | The storylet engine. It casts roles from the live world (NPCs by faction, kind, rank, relationship to you or to each other, goals; factions; running operations; threats), shows choices with their odds, and applies effects. |
| `play/effects.js` | Player-side effects and every condition storylets can test. |
| `play/game.js` | `newGame(seed, character)` (the world gets 14 days of history first) and `loadGame(json)`. |
| `dev/bot.js` | An autopilot that plays through the same API. Tests and the future Sim Lab panel use it. |

**How the world reaches the player:**
- **Rumors** while listening, some of them wrong.
- **Operations** you notice in a district or hear about, which you can join, warn about or sabotage. You learn the outcome when they resolve.
- **Storylets** fired by what you do (arriving somewhere, patrolling, listening, talking, sleeping, feeding) and by the people **hunting you**: NPCs whose goal is revenge on you, hostile factions, hunters, debt-collectors.

**Checks:** d20 + attribute + 2 × skill against a difficulty. Storylet choices show the odds.

**Verified (`npm test`, 32 tests):**
- Every lineage creates a working character.
- The data is consistent.
- The weakness and Crossing rules work.
- Combat math holds, and kills write back to the world.
- Storylets cast correctly and every effect and condition they use is wired up.
- Actions, Eruptions, and a month of bot play keep the world invariants.
- Save → load → keep playing is byte-identical to never stopping.

A bot sweep of all 58 lineages × 30 days runs with no crashes and no deaths, and 39 of the 43 storylets fire.
