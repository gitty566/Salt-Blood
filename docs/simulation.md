# The Living World: how the simulation works (M2)

Everything here runs headless (`src/sim/`, no UI). Time moves only through `advanceTime()` in `src/sim/world.js`, which emits `slot / day / week / month / year` on the bus. Each system is a bus handler, and the order is fixed in `registerSystems()`.

| When | System | File | What it does |
|---|---|---|---|
| day | NPC life | `npcs.js` | hunger and feeding (Strain, occasional bodies), drives drift, one goal step (love, revenge, defect, join, flee, climb) |
| day | Operations | `operations.js` | running ops leak Strain; finished ops resolve (control, casualties, tension) |
| day | Threats | `threats.js` | clocks tick, omens and victims, minions spawn, climax at 100 |
| day | Districts | `districts.js` | control erodes without manpower (the cap is based on strength in the district), prosperity and danger drift, balance relaxes |
| day | Veil | `veil.js` | Strain fades; thresholds 25/50/75/100 trigger murmurs, police and press attention, a crackdown with a Tribunal sanction, and a breach |
| day | Rumors | `rumors.js` | rumors cool; new ones are created from public events, sometimes blaming the wrong faction |
| week | Factions | `factions.js` | income and upkeep, muscle, secrecy, morale, reinforcements, succession, collapse and revival, stances (tension → rivalry → war → exhaustion → truce) |
| week | NPC ranks | `npcs.js` | promotions, coups |
| week | Threats | `threats.js` | dormant threats may wake (at most 3 active) |
| week | Population | `npcs.js` | newcomers arrive below the target population; the long dead are forgotten |
| week | Planner | `operations.js` | each faction, in each city, scores its op options × doctrine weights, then sends crews |
| year | Aging | `npcs.js` | old age |

**Op types:** expand, defend, raid, recruit, business, rite, research, coverup, enforce, contain, hunt (factions or threats), bargain, diplomacy.

**Stabilizers that keep the world from tipping over:**
- **Manpower caps on territory.** You only hold what your people can man.
- **Seats.** Each faction's starting stronghold gets ×1.8 defense.
- **Reinforcement floors.** Factions with backers outside the cities get members sent in when they run low (`floor` in `data/factions.js`).
- **War exhaustion.** Long wars end in truces.
- **Revival.** Broken factions can regroup after 60 days.

**Effects as data:** `src/sim/effects.js` registers world fx handlers (`control`, `strain`, `res`, `morale`, `tension`, `stance`, `relate`, `kill`, `wound`, `drive`, `balance`, `threat`, `record`). Storylets and player actions (M3) describe their consequences this way.

**Player hooks, ready for M3:**
- Running ops sit in `S.world.ops`, with crew, target and end day, so the player can join, warn or sabotage them.
- Rumors are kept in `S.world.rumors`.
- NPCs have `mem` (memory of the player) and the relationship graph accepts the id `you`.
- Each faction has a player ledger, `ledger`.
- `whereIs` and `presentAt` give people's locations each slot.

**Tools:**
- `npm test`: 19 tests (determinism, save → load → continue identical, invariants over a simulated year, every op type, schedules, data integrity, name originality), plus the originality lint.
- `npm run sim -- --seeds 20 --days 730`: the Sim Lab. It checks invariants and prints the faction power table.

**Baseline from the last 20-seed, 2-year lab run (per run):**
- About 15 wars started and 20 ended. The ending count includes wars present at the start.
- About 7 Tribunal sanctions and about 1.5 Veil breaches.
- About 82 notable deaths a year in a population of about 225.
- About 2,000 operations a year, 74% successful.
- Every faction survives in 95–100% of runs.
- About 1,000 points of control change hands.
- Save size is about 460 KB.
- Speed is about 8.5 ms per simulated day, so a 30-day time skip takes about 0.25 s.
