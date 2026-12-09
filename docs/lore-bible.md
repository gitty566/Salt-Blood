# Salt & Blood: Lore Bible

This document is the canonical setting for the overhaul. All game data (`src/data/`) is written from it. When this bible and old content disagree, the bible wins. When the bible is silent, ask before inventing anything load-bearing.

**Originality rule.** This setting draws on the old game's inspirations (vampire dramas, wizard-detective noir, monster-hunting road stories, teen-wolf small towns, hidden-folk procedurals, and the World of Darkness tabletop line). It uses none of their names, characters, places, organizations or signature terms. `tools/check-originality.mjs` enforces this, and `docs/conversion-map.md` records where every old thing went.

---

## 1. The premise in one paragraph

Everything that hunts in the dark is real, and it has always lived next door. What keeps the mortal world from noticing is **the Hush**, a thinning layer of disbelief that wears out every time something impossible happens in front of witnesses. Above the Hush, a hundred powers (blood dynasties, wolf nations, wizard assemblies, fae courts, infernal houses, hunter networks and plain criminals) share four cities and a treaty almost nobody trusts. You are one of them, or about to become one. The world will not wait for you: factions plot, people scheme, fall in love, betray each other and die whether you are watching or not.

Tone: grounded urban gothic. It is funny when people are funny, and it is cruel when power is cruel. Small-town secrets, big-city politics, roadside horror.

---

## 2. Cosmology

### 2.1 The Hush
- The Hush is the collective habit of mortal disbelief. It is not a spell anyone cast; it is what eight billion people refusing to see does to reality.
- **Veil Strain** (0–100) is tracked per *district*. Visible supernatural acts raise it: feeding in the open, a transformation, a spell with witnesses, a corpse the police can't explain. Time, cover stories and specialists ("Quieters") lower it.
- Thresholds:
  - **25 Murmurs.** Local news, urban legends. Rumors spread faster.
  - **50 Notice.** The police and press investigate. The Meridian Institute opens a file. Hunters arrive.
  - **75 Crackdown.** Raids, curfews and an Institute sweep. The Ash Tribunal sanctions whichever faction caused it.
  - **100 Breach.** A citywide event: mass amnesia, or a purge. Every faction loses secrecy, and the district resets violently.
- Mortals who *do* see through it are **Open-Eyed**. Some go mad, some become hunters, and some become very valuable.

### 2.2 The Beyond
Reality is the **Waking World**. Around it, like rings around a stone dropped in water, lie the Beyond's layers. They are reached by rites, gates, death, or being born wrong.

| Realm | What it is | Who goes there |
|---|---|---|
| **The Thinning** | The spirit-shadow of every place. Each city has its own: a reflection made of what the place *means*. Spirits, totems, lost things and dreaming fae live here. | Werewolves (step sideways), shamans, practitioners, fae, spirit-kin |
| **The Gloaming** | The grey country of the dead. Unresolved souls drift here, held by tethers. The deepest part, **the Quiet**, is where gods, angels and demons go when they end. | The dead, psychopomps, necromancers. **The living cannot enter except by rite and at a price.** |
| **The Deep** | The infernal realm: the Lines (where the damned queue), the Racks, and the Houses' estates. | Demons, the damned, fools with contracts |
| **The High Choir** | The heavenly realm, a vast bureaucracy of light. It is mostly silent; its last orders were given long ago. | Angels, a few saints |
| **The Wilds Before** | A primordial wilderness where the first monsters were exiled before history. Everything there is hungry. Anything that dies there stays there. | Monsters, the lost, the very brave |

Travel rules (a design requirement): the Gloaming refuses living bodies unless a **death-rite** is performed (temporary death, a heavy cost). Otherwise the Beyond needs a gate, a rite or a native's escort.

### 2.3 The Three Pressures
Underneath all politics, three cosmic tendencies push on the world. They are not gods. They are weather.

- **The Hollowing**: entropy, corruption, appetite. It is what makes things rot, addicts relapse and old evils wake. Its servants want everything eaten.
- **The Stillness**: order, control, permanence. It sounds benign until it is a city where nothing can change and nobody can leave. Its servants want everything catalogued, owned and fixed in place.
- **The Wildgrowth**: chaos, renewal, nature. It drives birth, storms and revolution. Its servants want everything to change constantly, including things that should stay.

In-game, each **threat** serves one Pressure. A district's **Balance** (H/S/W) shifts with what happens there and tints the encounters and storylets it offers. A district dominated by one Pressure grows strange.

### 2.4 Deep history (what scholars argue about)
1. **The Before.** Gods, monsters and spirits walk openly. The Wilds Before is where the worst of them are exiled, by whom nobody agrees.
2. **The Drowned Queen.** In a city now under the sea, a sorceress-queen named **Ysolde Carrowane** tries to make her children immortal. The rite works and curses them: they cannot die, cannot see the sun and cannot stop *thirsting*. These are the **Firstborn**, the source of every vampire lineage. Each lineage tells a different version, and in each one it was another lineage's fault.
3. **The Moon's Bargain.** To hunt the Firstborn, the first moon-priests bind wolf-spirits into their own blood. Their descendants are the Moonbound. The bargain had terms, and many wolves have forgotten them.
4. **The Sundering of the Courts.** The fae split over whether to stay in the Waking World or retreat into the Thinning. Those who stayed hardened into the Hoarfrost and Ember Courts.
5. **The Silence Above.** The High Choir stops giving orders. Angels left in the world must interpret the last commands they heard.
6. **The Accords of Ash** (1666, the year the great fire burned a city that four powers were fighting over). Exhausted, the powers sign a treaty: neutral ground, guest-right, no open war in mortal sight, and a tribunal to judge breaches.
7. **The Age of Paper** (1800s to today). Hunters organize. The Lantern Society builds its archives. The Meridian Institute is founded to "rationalize" the supernatural out of existence. The Hush is at its strongest, and starting to fray.
8. **Now.** Old treaties are fraying, the Firstborn are stirring, the Choir may be speaking again, and four cities sit on fault lines.

---

## 3. Shared mechanics vocabulary (used by every kind)

- **Attributes (6, kept):** Strength, Speed, Will, Wits, Charm, Endurance.
- **Skills:** learned competencies (Lore, Occult, Streetwise, Persuasion, Stealth, Firearms, Melee, Medicine, Investigation, Athletics, Ritual, Command).
- **Checks:** d20 + attribute + skill against a difficulty, plus situational modifiers from district, moon, weather and gear.
- **Pressure meter** (one per kind): the thing that builds and must be managed or released. For example Hunger, Rage, Strain, Torment, Shadow.
- **Moral meter** (one per kind): what you lose by giving in. For example Humanity, Harmony, Conviction, Oaths, Grace.
- **Shared engine:** when Pressure maxes out or Moral falls to a threshold, an **Eruption** happens: frenzy, rage-out, backlash, a Shadow takeover, a broken oath. The kind supplies the flavor; the engine is common code.
- **Power:** the kind's spendable resource for abilities (blood, rage, glamour, grace, and so on).
- **Lineage paths:** 3 skill paths per lineage, 4 nodes each.
- **Traits:** one rolled at birth (rarity C/U/R/L/M), plus traits acquired through deeds.

---

## 4. The Kinds

There are 13 kinds plus Crossings. Each lineage keeps its kind's core mechanic and adds a twist.

### 4.1 Mortal
*"No teeth, no spells, no excuses."*
- **Pressure:** Dread (fear accumulates and causes panic) · **Moral:** Conviction (resolve, faith; fuels mortal "small miracles").
- **Power:** Resolve.
- **Weaknesses:** fragile, ages, can be fed on, compelled or possessed.
- **Strengths:** invisible to many supernatural senses, can't be un-invited, gear and lore multiply damage, trusted by the Hush (raises no Veil Strain by default).
- **Lineages:**
  - **Hunter.** Raised in the trade. Silver, salt, iron, fire; the trapper and tracker.
  - **Scholar.** Archives and languages; identifies weaknesses, binds with circles, translates rites.
  - **Investigator.** A cop, journalist or PI. Case work, interrogation, finding people.
  - **Marked.** One day the world showed them the truth and *gave them something*: a sight that sees through any disguise, a voice that commands the dead to rest, a hand that burns unholy things. Comes in several **Callings** (Seer, Warden-of-the-Threshold, Avenger, Martyr, Judge). Absorbs the chosen-girl destiny, the hereditary monster-seeing lines, and the imbued-hunter idea.
  - **Sensitive.** Psychic, medium or death-seer. Hears the dead and foresees death. A "Keening" Sensitive screams at the moment of death and things break.

### 4.2 Practitioner
*"Magic is a debt. The question is who pays."*
- **Pressure:** Strain (backlash builds with power used; Eruption is a Backlash: a misfire, a curse, a hole in reality) · **Moral:** Balance (spending from a dark Source tilts it).
- **Power:** Craft.
- **Sources** (kept from the old game, renamed): **Earthsong** (nature), **Ancestry** (the dead of your line), **Passion** (raw emotion and pain; strong and corrupting), **Will** (pure intent, the wizard's way), **Siphon** (taking power from others).
- **Bound by the Edicts** (see §5.8) if they are Assembly-recognized.
- **Lineages:**
  - **Hearthcraft.** Coven witches, ancestral lines, herb, candle and blood. Strong in a circle and weak alone. Their ancestors can cut them off.
  - **Wardwright.** Formal wizardry: evocation, thaumaturgy, wards, staffs and blasting rods. Lifespans of centuries. Technology dies around them.
  - **Rootsworn.** Druids and *emissaries* bonded to a pack or place. Powers of boundary, healing and the heartwood. The dark path is the **Oakbleeder**, who sacrifices for power.
  - **Siphon.** Born with no magic of their own and drains it from others, from objects and from spells. Feared, and often born as twins.
  - **Paradigm.** A mage whose belief rewrites reality: a cyber-shaman, a chaos magician, a numerologist. The most flexible, and the most Strain. The Meridian Institute considers them a disease.

### 4.3 Vampire
*"The Thirst came from one woman's grief. It has been everyone's problem since."*
- **Pressure:** Hunger (rises each day; feeding lowers it; at max, the Beast takes over) · **Moral:** Humanity (lost through killing, cruelty and feeding badly; at 0 you are a Beast-thing). Lineages differ on what "feeding" means.
- **Power:** Vitae.
- **Shared:** blood potency comes from **Remove**, the number of sirings between you and the Firstborn (a lower Remove is stronger and rarer). Vampires need an invitation for mortal homes (most lineages), heal from blood, and are harmed by sun, fire and decapitation.
- **Lineages:**
  - **Sired.** The common modern vampire. Turned by dying with vampire blood in you. Vervain-analog: **nightrue**. Daylight only with a **sun-charm** spelled by a witch. Can **Shutter** (switch off emotions: no Humanity loss, no Humanity gain, a dangerous calm). Compulsion. Stakes of **ash-heart oak** kill even elders.
  - **Velvet.** Born, not made, into old dynastic Houses (see §5.3). They feed on *emotion*: lust, fear, despair, each House preferring one. They walk in daylight and look perfectly human; the Hunger is a separate thing living inside them. True love burns them.
  - **Maskborne.** A bat-winged predator under a flesh mask that is nearly perfect. Its narcotic saliva addicts victims. Faith and holy objects repel it. It makes **Half-Turned** (people bitten but not drained), who are hunters' best weapon against it.
  - **Gravebound.** A walking corpse, ancient, nearly unkillable, and vulnerable to *every* old folk weakness: garlic, running water, mirrors, thresholds, holy symbols, counting spilled seeds. Necromantic power. Mostly hunted to extinction, which makes the survivors terrifying.
  - **Nightwalker** (Crossing, mortal + vampire). Dhampir. Ages slowly, senses vampires, wants blood a little, walks in daylight. Hunters' favorite recruits.
- **Sects and politics:** §5.3.

### 4.4 Werewolf (the Moonbound)
*"Every wolf made a promise. Most of us were born owing it."*
- **Pressure:** Rage (builds from pain, insult and the moon; Eruption is a rage-out, a full shift you can't control) · **Moral:** Harmony (with your pack, the spirits and the land; lost through kinslaying, abandoning the pack, and serving the Hollowing).
- **Power:** Fury.
- **Shared:**
  - The **moon cycle** (24-day cycle, 3 days per phase) sets Rage gain and shift control. The full moon forces a shift unless the wolf is anchored.
  - Silver burns. **Wolfsbane** sickens.
  - Packs give bonuses that scale with size.
  - Wolves can **step sideways** into the Thinning (except the Bitten, until they learn).
  - A werewolf bite *poisons vampires*.
- **Lineages:**
  - **Moonborn.** Born carrying the curse, which is dormant until they cause a death. After that, the first shifts break every bone. Proud bloodlines, bayou and mountain clans.
  - **Bitten.** Made by an Alpha's bite. Pack ranks are **Alpha / Beta / Lone**, with eye colors gold, blue (from taking an innocent life) and red (alpha). A rare **Rising Alpha** takes the red eyes by will alone, with no kill. Anchors (people or memories) keep them human on the full moon. Barred by **rowan-ash** lines.
  - **Ragekin.** Spirit-warriors of the old Nations. Five forms from human to wolf, with the war-form between. Strong ties to the Thinning and totem spirits. Sworn enemies of the Hollowing. Their **Kin-blood** relatives are mortals who carry the gene.
  - **Cursebound.** A curse, not a gift: a person who becomes a mindless beast under certain conditions, enormously strong and nearly unkillable except by silver *inherited* from family. Tragic and dangerous. Rarely chosen, more often met.
  - **Lesser Moons.** The other changing breeds: were-cats (panther, jaguar), were-coyotes, were-ravens, were-bears. Each has its own small Nation and a grudge about being called "lesser".

### 4.5 Fae
*"We never lie. We never need to."*
- **Pressure:** Drab (the deadening weight of ordinary disbelief; rises in Hushed places and drains Glamour; Eruption is **Fading**, where you begin to forget yourself) · **Moral:** Oaths (fae cannot lie, and a broken bargain costs Oaths; at 0 you are **Forsworn**, hunted by your own Court).
- **Power:** Glamour.
- **Shared:** cold iron burns; cannot speak a direct lie; bound by given word and gifts; strong in the Thinning, near standing stones and at thresholds such as dawn, dusk, doorways and crossroads.
- **Lineages:**
  - **Hoarfrost-born.** Sidhe of the Hoarfrost Court: predators, keepers of the boundary, beautiful and cold. Winter powers.
  - **Ember-born.** Sidhe of the Ember Court: life, warmth, summer fire, every bit as dangerous.
  - **Wildling.** Lesser fae: redcaps, trolls, pucks, goat-folk, pixies. Unaligned, chaotic, often ugly and proud of it.
  - **Changeling.** A fae soul born in a mortal body, or a half-fae child. At some point they must **Choose** (Mortal or Fae). Glamour comes from mortal dreams and art.
  - **Tidefolk.** Sea fae: sirens, selkies, sea-hags. Their voice is the weapon. Strong near water, weak in drought.
  - **Forgefolk.** Small, hidden, master smiths of the underhill. They make contracts with everyone, and break none.

### 4.6 Infernal
*"Every deal is fair. You just didn't read it."*
- **Pressure:** Torment (the Deep's pull; rises with good deeds for some, cruelty for others; Eruption is a **Pull**, where the Deep tries to drag you home) · **Moral:** Remembrance (what you were before the fall; lost by cruelty, gained by remembering).
- **Power:** Brimstone.
- **Shared:** **Thresholds** (devil's-trap glyphs, called **binding sigils**) hold them; holy water and exorcism hurt them; salt lines bar them. They ride a **Vessel** (a body) or are born in one.
- **Lineages:**
  - **Demon.** A soul twisted in the Deep into smoke and appetite. It possesses Vessels and wears them out. Its eyes black over.
  - **Cambion.** Half-infernal by birth. Hides as human, and the Deep wants them back.
  - **Broker.** Crossroads dealers. Souls for wishes, with collection by hellhounds after an agreed term. Contracts are a resource you manage.
  - **Coinbound.** A mortal who picked up one of the **Thirty Coins of the Shroud**, each holding a fallen spirit that now shares the bearer's body and offers power for compliance. They can be freed. Few want to be.
  - **Fallen.** A spirit of the High Choir that rebelled, fell, and has now clawed back out into a human body. It remembers heaven. That is the worst part.

### 4.7 Celestial
*"The orders stopped. We kept going."*
- **Pressure:** Doubt (rises when orders conflict with conscience; Eruption is **Unmooring**, where the Vessel rejects you) · **Moral:** Grace (lost through disobedience *or* cruelty; the Celestial must pick which matters more).
- **Power:** Grace (the same pool).
- **Shared:**
  - Wings exist only in the Thinning; their shadow shows when they manifest.
  - **Choir blades** (angel blades) kill them.
  - Banishing sigils drive them off.
  - They need a consenting Vessel, which can be a mortal or a dead body.
- **Lineages:**
  - **Host.** A soldier of the Choir's garrisons, ranked from *Soldier* through *Principality* and *Throne* to *Seraph*.
  - **Nephilim.** Born of a Celestial and a mortal. Forbidden. Grows fast. Power that could rival a Seraph.
  - **Psychopomp.** A guide of the dead: a reaper, death's chooser, a ferryman. Absorbs the reapers and valkyries of the old game. Collects souls, sees deaths coming, and must not interfere (they do).

### 4.8 Restless Dead
*"I'm not haunting this house. I'm keeping it."*
- **Pressure:** Shadow (the dark half every ghost carries, which wants you to give up; Eruption is a **Shadow Turn**, where it takes control) · **Moral:** Tethers (the people, places and objects that hold you in the world; lose them all and you slip into the Gloaming forever).
- **Power:** Grief.
- **Shared:** salt and iron repel them; burning the remains or destroying the tether-object destroys them; they are invisible to most mortals and can **manifest**, **possess**, **pass through** and **poltergeist**.
- **Lineages:**
  - **Haunt.** Bound to a place. Strong there, weak elsewhere.
  - **Wraith.** Freer and darker. Its Passions fuel abilities and it walks the Gloaming.
  - **Echo.** A fragment. A death repeated, or a ghost of a ghost. Strange powers over time and memory, and very fragile.

### 4.9 Ravenous
*"You are what you eat. I took that personally."*
- **Pressure:** Appetite (it never stops rising; Eruption is **the Spiral**, where you hunt anyone nearby) · **Moral:** Restraint.
- **Power:** Gorge.
- **Shared:** eating a person grants their memories or voice for a while (**mimicry**); fire is the near-universal killer.
- **Lineages:**
  - **Wendigo.** A cannibal winter spirit that was once a person. Fast, immune to cold, mimics voices, and burns.
  - **Rugaru.** Born human, with a hunger that turns them the first time they eat human flesh. The tragic lineage: you can resist for a very long time.
  - **Ghoul.** Eats the dead and wears their faces. Scavenger, infiltrator, and part of a nest.
  - **Abyssal.** Something from the Wilds Before, wearing a person. Black-blooded, enormous jaw. Borax/brine hurts them. It replaces the old "leviathan" race.

### 4.10 Skinchanger
*"Which face do you want? I've got yours."*
- **Pressure:** Slippage (too long in one face and you forget your own; Eruption is **Lost**, where you can't change back, or can't stop changing) · **Moral:** Self.
- **Power:** Flux.
- **Lineages:**
  - **Skinshedder.** Sheds its skin to copy anyone: their voice and some memories. Silver hurts. Its eyes flare on camera.
  - **Woken Blood.** Hidden-folk families who look human and carry an animal **true face** (wolf, fox, beaver, lion, snake, and more) that they can **Wake** into. They have their own laws and a guild tribunal. Only Marked mortals see the true face involuntarily.
  - **Venomkin.** A shift gone wrong: scaled, paralytic venom, and an urge to serve a master who directs its killing. Playable as a cursed character trying to choose its own master: itself.

### 4.11 Spirit-kin
*"Belief made me. Attention keeps me."*
- **Pressure:** Fading (forgotten spirits thin out) · **Moral:** Nature (true to the spirit you are).
- **Power:** Essence.
- **Lineages:**
  - **Fox-spirit** (kitsune, folkloric). Power counted in **tails** (1–9). Elements: thunder, fire, wind, ocean, celestial, time, and the dark **Void-tail** that feeds on chaos.
  - **Tulpa.** A thoughtform made real by belief: urban legends, viral stories, campfire tales. Its powers are whatever the story says. It changes as the story changes.
  - **Djinn.** A smokeless-fire spirit. Its poison grants the victim a perfect dream while draining them. It grants twisted wishes.

### 4.12 The Believed
*"I used to have temples. Now I have a diner and three regulars."*
- **Pressure:** Obscurity · **Moral:** Covenant (what you owe the faithful).
- **Power:** Worship (followers are a stat that you grow and spend).
- **Lineages:**
  - **Fading God.** An old deity of harvest, storm, death, love, sun or sea, living small. Has domains.
  - **Revel-born** (maenad). A servant of a god of ecstasy and madness. Feasts, frenzy, and a revel that spreads.
  - **Numen.** A minor god of a place or a thing: a river, a crossroads, a highway.

### 4.13 Mythborn (unlockable)
- **Phoenix.** Dies and returns stronger, a limited number of times. Ash, fire and renewal.
- **Wyrm.** A dragon wearing a human shape. Its hoard is literal power. A signatory to the Accords in its own right.
- **Hellhound.** A guardian of a gate, or a collector of debts. Bonded to a master or a place.

### 4.14 Crossings (hybrids)
Two kinds in one body. They are created by specific events (turning a Moonborn, a Celestial fathering a child, a witch dying with Vitae in her) or by a mix-your-own system with **clash rules**:
- **Stats:** the average of both kinds plus 1. **Weaknesses:** the union of both kinds' weaknesses, each at 65% severity.
- **Instability:** a Pressure meter fed by *both* parents' Pressures. Eruptions are worse.
- **Named Crossings** (canonical pairs with hand-made content):
  - **Bloodmoon** (Vampire + Werewolf). Sired by a Bloodmoon "first-line" vampire. A bite that kills vampires, and blood that heals it. Sire-bond loyalty.
  - **Hexblood** (Vampire + Practitioner). A siphon turned vampire who draws on their own undead nature. Builds covens of their own kind.
  - **Wolfwitch** (Werewolf + Practitioner). Moon magic. The moon both fuels and threatens them.
  - **Triune** (Vampire + Werewolf + Practitioner). Unique and legendary. Every faction wants them. Unlocked only.
  - **Nephilim** is a Celestial lineage; **Cambion** an Infernal one; **Changeling** a Fae one; **Nightwalker** a Vampire one. These are not Crossings mechanically.
  - **Chimera** (Werewolf + Fox-spirit + Skinchanger). A made thing, born in a lab. Each part fights the others.
- Restless Dead and Tulpa can't be crossed.

---

## 5. Factions

All factions run on the same simulation: resources, leaders, doctrine, goals, operations and territory. Each has **stances** (ally / treaty / neutral / rival / war / vassal) with every other faction. Stances change in play; the starting values are in §5.9.

The **resource baseline** below is a rough 1–5 rating for Wealth / Muscle / Secrecy / Lore, which M2 turns into numbers.

### 5.1 Mortal Watch

**The Lantern Society** `lantern`
- *Merges:* the scholar-preceptor archive society, the watcher councils that train chosen fighters, the secret church orders that catalog monsters.
- A centuries-old society of scholars, archivists and "lamplighters" (field agents). Its great **Archive** is hidden under a seminary library in Greywater.
- **Doctrine:** knowledge is the only lasting weapon; catalog everything; intervene sparingly.
- **Ranks:** Reader → Lamplighter → Keeper → Archivist.
- **Goals they favor:** acquire relics and lore, recruit Scholars and Marked, quietly support hunters.
- **Resources:** W3 M2 S4 L5.

**The Roadhouse Circuit** `roadhouse`
- *Merges:* road-hunter families and their roadhouses, cell-based "imbued" hunters, hunter brotherhoods.
- A loose network of independent hunters who meet at roadhouses, trade lore over drinks, and kill monsters for no pay. There is no leader, only reputations. Roadhouses are neutral ground *for hunters*.
- **Doctrine:** if it's not human, it's a threat until proven otherwise. Some cells are fanatics.
- **Ranks:** Greenhorn → Hand → Hunter → Legend.
- **Goals:** hunt anything that raises Veil Strain, avenge their dead, protect towns.
- **Resources:** W1 M3 S3 L3.
- Contains the fanatic **Brotherhood of the Fifth Nail** sub-cell, which hunts even "harmless" monsters.

**The Old Families** `families`
- *Merges:* small-town founding-family councils that hide the truth, keep nightrue in the water and log "animal attacks".
- Every one of the four cities has its own council of founding families, linked by marriage and a shared ledger.
- **Doctrine:** the town comes first; monsters may live here if they keep the peace and the families keep the power.
- **Ranks:** Neighbor → Trustee → Elder → Founder.
- **Goals:** control mortal institutions (sheriff, mayor, newspaper), keep Veil Strain low, extract favors.
- **Resources:** W4 M2 S4 L2.

**The Meridian Institute** `meridian`
- *Merges:* the techno-rationalist conspiracy that suppresses magic by defining reality, government monster-suppression units.
- It presents as a public research foundation with private security contractors. In truth it is an order of rationalist practitioners and soldiers who believe the supernatural is a disease of belief and that the Stillness is the cure.
- **Doctrine:** document, contain, dissect, normalize. It strengthens the Hush by force. Its "enlightened science" is itself a Paradigm, which it will never admit.
- **Ranks:** Contractor → Agent → Director → Overseer.
- **Goals:** containment raids on high-Strain districts, capturing specimens, turning or eliminating Paradigm mages.
- **Resources:** W5 M4 S4 L3.
- It is quietly at war with the Grey Assembly and the Covens.

### 5.2 Practitioners

**The Grey Assembly** `assembly`
- *Merges:* the wizard high council with its laws and sword-carrying enforcers, the mage traditions.
- The governing body of recognized practitioners, headquartered under Greywater's old Exchange building. It is led by the **Senior Chair** and an inner **Circle of Seven**.
- Its enforcers are the **Wardens of the Edict**, who carry grey cloaks and **edict-blades** (steel that cuts spells).
- **Doctrine:** magic is a responsibility; the **Edicts** (§5.8) are absolute; violators get one warning, and the second is a blade.
- **Ranks:** Apprentice → Practitioner → Warden → Chair.
- **Goals:** enforce the Edicts, fight the Crimson Throne, recruit talent before the Institute finds it, police Paradigm mages.
- **Resources:** W3 M3 S4 L5.

**The Ancestral Covens** `covens`
- *Merges:* city covens bound to their ancestors, legendary witch bloodlines, the "power of three" sister-witches.
- Each city has several covens. In Saint-Marrow there are seven, under a **Regent**. Their ancestors' power flows through the cemeteries and can be withheld.
- **Doctrine:** the line comes first; witches protect their own; never let vampires rule the city again.
- **Ranks:** Novice → Sister/Brother → Elder → Regent.
- **Goals:** ancestral rites (the **Reaping**: a sacrifice-and-return rite every generation), push the Blooded out, protect witch children.
- **Resources:** W2 M2 S3 L4.

**Hallowmere Academy** `hallowmere`
- *Merges:* the school for gifted supernatural youth.
- A boarding school in Ashgrove Falls for young witches, wolves, vampires, fae and stranger things, teaching control. Officially neutral and protected by the Accords.
- **Doctrine:** every monster deserves a chance to be a person.
- **Ranks:** Student → Prefect → Teacher → Headmaster.
- **Goals:** recruit troubled young supernaturals, keep the peace, guard the **Pit** under the school (see threats).
- **Resources:** W3 M2 S3 L3.

### 5.3 The Blooded (vampire politics)

There are three sects plus a hidden elder society. The **Velvet Houses** sit inside the Concordat as noble dynasties.

**The Concordat** `concordat`
- *Merges:* the hierarchical vampire establishment that keeps the masquerade, the emotion-feeding noble houses who rule through money and charm, the old-quarter vampire order with its strict pecking order.
- **Doctrine:** the Hush above all; order; age is rank. Each city has a **Prince** (title: *Warden of the Night*) and a council.
- **Velvet Houses:**
  - **House Mourne** feeds on despair.
  - **House Sallow** feeds on fear.
  - **House Vesper** feeds on desire. It is the most powerful.
- **Ranks:** Fledge → Retainer → Courtier → Prince.
- **Goals:** control nightlife, finance and politics; suppress the Free Blood; keep the Throne out; cover up Veil breaches (which they're very good at).
- **Resources:** W5 M3 S5 L3.

**The Free Blood** `freeblood`
- *Merges:* anarch rebels, the young vampires of the old quarter who serve a charismatic upstart king.
- Young, angry, organized like a gang-turned-movement. In Saint-Marrow they hold the **Quarter**.
- **Doctrine:** the elders stole eternity, so take it back; feed freely (within reason); the Hush is the elders' cage.
- **Ranks:** Stray → Runner → Lieutenant → King/Queen of the Quarter.
- **Goals:** seize districts from the Concordat, recruit the newly turned, free thralls.
- **Resources:** W2 M4 S2 L1.

**The Crimson Throne** `throne`
- *Merges:* the bat-monster vampire empire behind flesh masks at war with the wizards, the monstrous anti-human vampire sect that embraces the Beast.
- An empire based in a jungle temple-city in the south, ruled by the **Crimson Sovereign** and his **Lords of the Long Night**. Mostly Maskborne, plus Sired converts who've given up Humanity.
- **Doctrine:** humanity is livestock; the Hush is a lie told by cowards; the Assembly must burn.
- **Ranks:** Thrall → Blooded → Noble → Lord of the Long Night.
- **Goals:** war against the Assembly, an addicted mortal underclass, and one great rite (see threats).
- **Resources:** W4 M5 S3 L3.

**The Eldest** `eldest`
- *Merges:* the secret society of the oldest vampires, the original immortal family, ancient elders.
- The surviving **Firstborn** and their direct get (Remove 1–2). There are fewer than twenty. They are mostly asleep, mostly watching, and occasionally rewriting a city's politics in an evening.
- **Doctrine:** unknown.
- **Ranks:** none for outsiders. Membership is offered by them alone.
- **Goals:** rare and huge. They fire world events rather than routine operations.
- **Resources:** W5 M5 S5 L4.

### 5.4 Wild & Fae

**The Moonbound Nations** `moonbound`
- *Merges:* the bayou wolf bloodline, the spirit-warrior tribal nations, the small-town wolf packs with alphas and emissaries.
- A loose confederacy of wolf **Nations** (bloodlines and tribes), each made of **Packs**. Packs are dynamic sub-units in each city: they form, split, merge and die in the simulation.
- **Nations at start:**
  - **Sablecrest** (bayou Moonborn)
  - **Ironhowl** (urban Ragekin)
  - **Greenwatch** (forest Ragekin, keepers of the heartwood)
  - **Unbound** (Bitten packs, no Nation)
  - **The Lesser Moons**, a loose council of the other breeds
- **Doctrine:** land, pack, moon; never let a vampire hold the bayou; fight the Hollowing wherever it spreads.
- **Ranks:** Cub → Pack → Alpha → Elder of the Nation.
- **Goals:** claim wild districts, protect heartwoods, blood feuds with the Blooded, curse-breaking.
- **Resources:** W1 M5 S3 L3.

**The Hoarfrost Court** `hoarfrost`
- *Merges:* the winter/unseelie court of predators who guard the outer boundary.
- Ruled by the **Queen of Long Nights**, with her **Lady** and **Knight** (a mortal champion bound to her). Their seat is **Rimeholt**, a fortress of ice in the Thinning.
- **Doctrine:** something waits beyond the edge of everything (the **Unbeing**); the Courts exist to hold the wall; cruelty is a tool.
- **Ranks:** Vassal → Retainer → Knight → Lady.
- **Goals:** bargains, the Knight's errands, guarding the boundary, testing mortals.
- **Resources:** W3 M4 S5 L4.

**The Ember Court** `ember`
- *Merges:* the summer/seelie court.
- Ruled by the **Queen of High Summer**. Warmth, growth, fire and wild love. Kinder, not *nicer*.
- **Ranks:** Vassal → Retainer → Knight → Lady.
- **Goals:** spread life (and Wildgrowth), counter Hoarfrost, steal talented mortals.
- **Resources:** W3 M4 S5 L4.
- The two Courts are **rivals, never enemies**: they are two halves of one guard post. The **Antlered Hunt** (a threat) belongs to neither.

### 5.5 Above & Below

**The Choir** `choir`
- *Merges:* the angelic garrisons.
- The angels left in the world after the Silence. They are split between factions within the Choir: **Loyalists** (wait for orders), **Interpreters** (decide what the orders would be) and **Silent** (go native).
- **Ranks:** Soldier → Principality → Throne → Seraph.
- **Goals:** hunt Nephilim, contain the Deep, find a lost **Prophet**, find the **Hand of the Choir** relic.
- **Resources:** W1 M5 S4 L4.

**The Deep Houses** `deep`
- *Merges:* hell, crossroads deals, the soul bureaucracy, knights and princes of hell.
- Hell is not one faction but **three rival Houses** under an empty throne:
  - **House Ashcombe**: contracts and crossroads.
  - **House Mordrecht**: war, its Knights of the Pit.
  - **House Vellichor**: the Racks and torment.

  The player deals with them as one faction whose internal leader changes.
- **Ranks:** Smoke → Broker → Duke → Prince of the Pit.
- **Goals:** souls, contracts, opening the **Cage of the Morning Star** (endgame), take the empty throne.
- **Resources:** W4 M4 S4 L4.

**The Coinbound** `coinbound`
- *Merges:* the order of thirty silver coins with fallen angels inside.
- The **Order of the Shroud**: the bearers of the Thirty Coins. Every bearer is two people in one body, and the fallen spirits want an apocalypse.
- **Ranks:** none. You hold a coin or you don't.
- **Goals:** acquire the missing coins, apocalyptic rites, recruit the desperate.
- **Resources:** W4 M4 S5 L5.

**Halvorsen-Pike Consolidated** `hpc`
- *Merges:* the corrupt megacorporation serving the cosmic corruption.
- An energy, pharma and real-estate conglomerate. Its subsidiaries poison heartwoods, buy the souls of employees in fine print, and fund the Crimson Throne's addicted underclass. Its board serves the **Hollowing**.
- **Ranks:** Employee → Manager → Vice President → Board.
- **Goals:** buy districts (prosperity up, Hollowing up), corrupt wolves, partner with the Deep.
- **Resources:** W5 M3 S4 L2.

### 5.6 The Street
The 6 crime organizations from the old game are kept. They are original and become full factions with the same AI. Each has a *home city* and a supernatural tie.

| id | Name | Home | Tie |
|---|---|---|---|
| `marchetti` | The Marchetti Family | Greywater | Accords signatories; a wizard on retainer |
| `kuroda` | The Kuroda-gumi | Greywater | Fox-spirit patriarch |
| `volkov` | The Volkov Bratva | Carrow's Bend | A Bitten wolf pack |
| `lotus` | The Golden Lotus | Saint-Marrow | Oaths magically binding (a Hearthcraft elder) |
| `saldana` | Los Hermanos Saldaña | Saint-Marrow | Deal **Red**: dried vampire vitae, the drug |
| `ironwraiths` | Iron Wraiths MC | Carrow's Bend | Patched members are Ragekin |

Ranks are shared across the crime orgs: Associate → Soldier → Captain → Boss.

### 5.7 Neutral institutions (not factions; no territory)

- **The Ash Tribunal.** Judges of the Accords: a wyrm, a Forgefolk lawspeaker, and a revolving third seat. It issues **sanctions**, which are fines, district forfeits or death warrants. It does not take sides. It can be petitioned.
- **The Accords of Ash.** Their articles:
  1. Neutral ground is sacred.
  2. Guest-right binds host and guest.
  3. No open act before the unknowing.
  4. Captives may be ransomed.
  5. Duels settle disputes between signatories.
  6. Breaches are judged by the Tribunal.
- **Signatories:** Concordat, Throne (reluctantly), Assembly, both Courts, Moonbound, the Deep Houses, Forgefolk, the Marchetti and Kuroda.
- **Non-signatories** (and therefore unprotected): Free Blood, Roadhouse, Meridian, the Coinbound, unaffiliated monsters.

### 5.8 The Edicts of the Grey Assembly
Practitioners who break an Edict gain **Taint** and a Warden's attention. The first breach earns the **Sword's Shadow**: probation, with a Warden assigned to you. The second earns death.

1. **Of Life.** No working shall end a human life.
2. **Of Selfhood.** No working shall unmake or remake another's body against their will.
3. **Of the Mind.** No working shall read, write or chain another's thoughts.
4. **Of the Threshold.** No working shall call back what has crossed into the Gloaming.
5. **Of the River.** No working shall reach backward in time.
6. **Of the Rim.** No working shall treat with what waits beyond the Unbeing.
7. **Of the Hush.** No practitioner shall openly work before the unknowing.

### 5.9 Starting stance matrix (key pairs; unlisted pairs are neutral)

| | Stance |
|---|---|
| Assembly ↔ Throne | **war** |
| Concordat ↔ Free Blood | **rival** (near war in Saint-Marrow) |
| Concordat ↔ Throne | rival |
| Covens ↔ Concordat | rival |
| Covens ↔ Free Blood | **war** (Saint-Marrow) |
| Moonbound ↔ Concordat | rival |
| Moonbound ↔ Throne | war |
| Moonbound ↔ HPC | war |
| Hoarfrost ↔ Ember | rival (never war) |
| Choir ↔ Deep | **war** |
| Choir ↔ Coinbound | war |
| Deep ↔ Coinbound | treaty |
| Roadhouse ↔ every Blooded sect, Moonbound, Deep | rival |
| Lantern ↔ Roadhouse | ally |
| Lantern ↔ Assembly | treaty |
| Meridian ↔ Assembly, Covens | war (covert) |
| Families ↔ Concordat | treaty (Ashgrove and Saint-Marrow) |
| Families ↔ Roadhouse | treaty |
| HPC ↔ Deep | treaty |
| HPC ↔ Throne | treaty |
| Marchetti ↔ Kuroda | rival |
| Volkov ↔ Iron Wraiths | war |
| Saldaña ↔ Lotus | rival |
| Saldaña ↔ Free Blood | ally |
| Hallowmere ↔ all signatories | treaty |

---

## 6. The Cities

Each city has 6–8 districts. Every district stores: control % per faction, Veil Strain, danger, prosperity, Balance (H/S/W), and a list of places. Below, each district lists its *starting* major controllers and a few places. The starting NPC rosters (40–60 notables per city) are authored in `src/data/cities/` from these seeds.

### 6.1 Saint-Marrow, Louisiana: "The Wet Crown"
A Gulf port of jazz, wrought iron, cemeteries above the ground, and bayou all around. It merges the old quarter city, the small swamp town and the bayou.

| District | Start control | Places |
|---|---|---|
| **The Quarter** | Free Blood 45, Concordat 20, Saldaña 15 | Rouge Hall (vampire jazz club), the Gallows Balcony, Mama Oriel's Remedies, St. Agathe's Church |
| **Garden Row** | Concordat 50, Families 25 | Vesper House (Velvet manor), the Cotton Exchange, Delacour Estate |
| **Six Saints Cemetery** | Covens 60 | Tombs of the Seven Covens, Regent's Crypt, the Weeping Gate |
| **The Docks & Canal** | Saldaña 35, Lotus 30, HPC 10 | Warehouse 9, the Fish Market, Lotus Tea House |
| **Bayou Tisserand** | Moonbound (Sablecrest) 60 | Sablecrest Camp, the Drowned Church, the Faerie Mound at Tisserand Bend |
| **Bel Vallon** (outskirts swamp town) | Families 30, Concordat 20 | Lucky's Bar & Grill, the Cemetery Road farmhouse, the Glass Fang (vampire bar) |
| **Uptown** | Families 35, Meridian 15 | Tulane-like university (**St. Ives College**), the Meridian Gulf office, a precinct house |

**Beyond:** *Marrow-Below* (the Thinning of Saint-Marrow: endless flooded cemeteries).

**Tensions at start:**
- The Free Blood's young King **Desmond "Dez" Arceneaux** is pushing on Garden Row.
- The covens' Regent is dying.
- The Sablecrest wolves want the bayou back.
- Red is flooding the docks.

### 6.2 Greywater, Illinois: "The City That Forgets"
A big lake city of wind, iron and old money. It merges the wizard-detective city and the wizard-council seat (the council hall moves here).

| District | Start control | Places |
|---|---|---|
| **The Loop** | Marchetti 30, Concordat 25, HPC 20 | Halvorsen-Pike Tower, the Vesper Lounge, City Hall |
| **Old Exchange** | Assembly 60 | The Grey Hall (Assembly HQ, below the Exchange), Wardens' Yard, Bindery Books |
| **Lakeshore** | Kuroda 30, Concordat 25 | the Lantern Pier, the Lakefront, Kuroda's Gallery |
| **Southside Yards** | Moonbound (Ironhowl) 40, Marchetti 25 | Ironhowl Gym, rail yards, Mother Penny's Diner |
| **Undertown** | (none: contested by Throne 20, Wildlings 15) | the Old Tunnels, the Drowned Station, Rat-King's Market |
| **Northfield** | Lantern 35, Families 20 | **The Archive** (Lantern Society, under the Northfield Seminary library), The Tallow & Thorn (neutral-ground pub, Accords-protected), Graceful Rest Cemetery |
| **Meridian Campus** (west side) | Meridian 70 | Institute research park, Ward D, the Parking Structure |

**Beyond:** *Rimeholt Gate* (a door to Hoarfrost lands in a frozen lakeside boathouse); *The Thinning of Greywater* (a city of rust and wind).

**Tensions at start:**
- The Crimson Throne has opened a front in Undertown.
- The Assembly's local Warden is accused of an Edict breach.
- HPC is buying the Southside.
- The Marchetti and Kuroda are close to war.

### 6.3 Ashgrove Falls, Virginia: "The Town That Keeps Secrets"
A small town of founding families, a high school with an ugly history, deep woods and an old heartwood tree. It merges the vampire-drama founding town and the wolf-drama small town.

| District | Start control | Places |
|---|---|---|
| **Town Square** | Families 55 | the Ashgrove Grill, the Founders' Hall, the Sheriff's Office |
| **The Old Estates** | Families 30, Concordat 20 | the Varnell Boarding House (a vampire family's home), Hollister Manor (founding family) |
| **Ashgrove High & Hallowmere** | Hallowmere 60 | Hallowmere Academy, Ashgrove High School, the Pit (sealed, under the Academy's old chapel) |
| **The Preserve** | Moonbound (Greenwatch) 40, Covens 15 | **The Heartwood** (the ancient stump-tree, power nexus), Wickham Falls, the hunting cabins |
| **Millrace Bridge** | (contested) | the old bridge (where people die), the Quarry |
| **Eastside** | Families 20, Roadhouse 15 | Brennan Animal Clinic (secretly an emissary's practice), the motel strip, **Saint Dymphna's Asylum** (a hospital for "difficult" supernaturals) |

**Beyond:** *The Other Ashgrove* (the town's Thinning: always autumn, always 1864).

**Tensions at start:**
- The heartwood is waking.
- Hallowmere has a new headmaster nobody trusts.
- The families' founder line is dying out.
- Something escaped the Pit last spring.

### 6.4 Carrow's Bend, Kansas: "Crossroads Country"
A river-bend town of grain elevators, a state highway, two-lane back roads, and the famous **Cooper's Roadhouse**. It merges hunter heartland and hidden-folk communities.

| District | Start control | Places |
|---|---|---|
| **Main Street** | Families 30, Volkov 15 | the Pinewood Precinct, Odile's Apothecary & Tea (a Woken Blood front), the bank |
| **Highway 24 Strip** | Roadhouse 45, Iron Wraiths 20 | **Cooper's Roadhouse** (hunters' neutral ground), Starlite Motel, Iron Wraiths clubhouse |
| **The Crossroads** | Deep 40 | the Four-Way (the crossroads where deals are made), the burned church |
| **Salvage & Rail** | Roadhouse 30, Volkov 25 | Okafor Salvage (hunter mechanic, armory), the switchyard |
| **Cottonwood River Woods** | Moonbound (Lesser Moons) 30, Woken Blood guild 20 | the Riverbank Trailer (a Marked hunter's family archive), the old ferry crossing |
| **Lantern Bunker** (out of town) | Lantern 70 | a sealed Cold War bunker, the Society's western archive |
| **Grain Elevators** | HPC 25, Volkov 25 | the co-op, a meth-lab-turned-ghoul-nest |

**Beyond:** *The Four-Way Below* (a crossroads' path into the Deep); *the Wilds Before* is reachable only through an Abyssal rift that opens during threats.

**Tensions at start:**
- A new crossroads Broker is selling cheap.
- Roadhouse hunters are disappearing.
- Volkov wolves and Iron Wraiths wolves are about to make a turf war a pack war.

### 6.5 The Beyond as places
Each Beyond realm has 2–4 districts, using the same district model with no mortal factions:
- **Thinning (per city):** a reflection district for each city.
- **Gloaming:** the Grey Shore, the Drift, the Quiet.
- **Deep:** the Lines, the Racks, the House Estates, the Cage of the Morning Star.
- **High Choir:** the Silent Gate, the Garrison.
- **Wilds Before:** the Black Wood, the First River.
- **Rimeholt and Highsummer:** the two Fae seats.

---

## 7. Threats (recast from the old 8)

A threat is a world entity with an agenda, a Pressure, a lair district, minions (real NPCs), its own operations, and an escalation clock that the player *and other factions* can push back. Any faction may form a temporary coalition against one.

| id | Threat | Pressure | Home | What happens |
|---|---|---|---|---|
| `abyssal_tide` | **The Abyssal Tide** | Hollowing | Carrow's Bend | Abyssals out of a Wilds Before rift are buying the grain co-op and HPC subsidiaries. They're adding something to the food. |
| `rootless` | **The Rootless Witch** | Hollowing | Saint-Marrow | A centuries-dead witch whose bones were scattered is gathering them back through possessed coven children. |
| `crusade` | **The Sovereign's Crusade** | Hollowing | Greywater | The Crimson Throne's great rite: a bloodline curse that would kill every practitioner of one Tradition. War of the Assembly. |
| `first_mother` | **The First Mother** | Wildgrowth | Carrow's Bend → Wilds Before | The mother of monsters has slipped out of the Wilds Before and is making new kinds. |
| `voidtail` | **The Void-Tail** | Wildgrowth | Ashgrove Falls | A chaos fox-spirit wearing a teenager. People lose time. The heartwood is screaming. |
| `sleeper` | **The Sleeper Beneath** | Stillness | Ashgrove Falls | An immortal older than the Firstborn, entombed under the town, waking and eating vampires to regain strength. |
| `antlered_hunt` | **The Antlered Hunt** | Wildgrowth | Greywater → Thinning | The fae lord of the hunt rides; anyone caught outdoors after midnight is fair game. |
| `unremembering` | **The Unremembering** | Stillness | Ashgrove Falls (the Pit) | A god-pit that erases monsters from existence and from memory. What it eats never was. Hallowmere guards the seal. |

A late-game arc-level threat: **The Cage of the Morning Star** (the Deep Houses' endgame), opened only by an arc.

---

## 8. Arcs (recast from the old quest arcs; each a storylet chain)

| id | Arc | For | Premise |
|---|---|---|---|
| `a_sire` | **The One Who Made You** | Vampire, Crossings | Your sire is back, and they want you at their side or dead. |
| `a_moonsun` | **The Moon-and-Sun Bargain** | Werewolf, Wolfwitch | An old curse binds wolves to the moon. Someone wants to break it with a moonstone and a sacrifice. |
| `a_reaping` | **The Reaping** | Practitioner (Hearthcraft) | Your coven's generational rite chooses you. |
| `a_sword` | **The Sword's Shadow** | Practitioner (Wardwright, Paradigm) | You broke an Edict in self-defense. The Warden assigned to you has questions. |
| `a_yellow` | **The Patient Prince** | Mortal, Nephilim, Cambion | A demon prince planned your life before you were born. |
| `a_throne` | **The Empty Throne** | Infernal | Hell has no ruler. You could change that. |
| `a_freewill` | **Free Will** | Celestial | The Choir's orders have returned, and you don't like them. |
| `a_unfinished` | **Unfinished Business** | Restless Dead | Your death was murder. The murderer is alive and doing well. |
| `a_mantle` | **The Mantle** | Fae | The Lady of your Court is dying, and the mantle passes to whoever is standing closest. |
| `a_longnight` | **The Long Night** | Maskborne, Velvet, Gravebound | The Crimson Throne is calling every vampire to choose a side. |
| `a_oldgods` | **The Old Gods' Feast** | Believed, Spirit-kin | The forgotten gods are gathering at a hotel to decide what to do about the new ones. |
| `a_hunger` | **The Hunger** | Ravenous | Someone is hunting the hunters of humans, and they are very good at it. |
| `a_heartwood` | **The Heartwood** | Rootsworn, Fox-spirit, Moonbound | The great tree demands a sacrifice to re-root. |
| `a_ashes` | **Ashes** | Phoenix | Someone has been collecting your ashes. |
| `a_forge` | **The Forge** | Forgefolk | A contract from 1203 comes due. |

There are 18 **faction questlines**, one per faction (crime orgs share one), recast as **rank arcs**: storylets that trigger as your rank in a faction rises and that draw on the faction's *current* operations.

**Legends** (relic hunts), recast:

| Old | New |
|---|---|
| The Last White Oak | **The Last Ash-Heart** (a stake wood that kills the Firstborn) |
| The Cure | **The Cure** (generic; a single dose that makes a vampire mortal; kept as a concept) |
| The Colt | **The Thirteen-Round Revolver** (a gun that kills nearly anything; 13 bullets, ever) |
| The First Blade | **The Jawbone Blade** (the first murder weapon; it changes whoever carries it) |
| A Sword of the Cross | **A Nail-Sword** (one of three swords forged with relic nails; only the faithful may wield it) |
| The Phoenix Stone | **The Ember Stone** |
| A Blackened Denarius | **One of the Thirty Coins** |
| The Ascendant | **The Keystone Prison-Key** (opens a prison-pocket world) |
| The Hand of God | **The Hand of the Choir** |
| The Door to Purgatory | **The Door to the Wilds Before** |

---

## 9. Backgrounds (recast)

| Old | New | Grants |
|---|---|---|
| Hunter-Raised | **Roadhouse Kid** | hunter gear, Roadhouse +rep |
| Founding Family | **Old Family Heir** | money, Families +rep |
| Coven Child | **Coven Child** | ritual skill, Covens +rep |
| Pack-Raised | **Pack-Raised** | Athletics, Moonbound +rep |
| Salvatore School Student | **Hallowmere Student** | Lore, Hallowmere +rep |
| Paranormal Investigator | **Ghost-Show Host** | Investigation, small following |
| Socialite of the Quarter | **Night-Scene Socialite** | Charm, Concordat +rep |
| Drifter | **Drifter** | Streetwise, no ties |
| Scholar of the Occult | **Lantern Reader** | Lore, Lantern +rep |
| Ex-Cop | **Ex-Cop** | Firearms, Investigation |
| Crossroads Debtor | **Crossroads Debtor** | a wish already granted, and a clock |
| Runaway from the Courts | **Court Runaway** | Glamour trick, a fae pursuer |
| *(new)* | **Institute Washout** | Meridian contacts (both kinds) |
| *(new)* | **Street Soldier** | crime org start |

---

## 10. Names

The old canon name pools are retired. New pools are built **per culture**, and each city weights cultures differently:

- **Gulf Creole / Cajun / Southern** (Saint-Marrow): Arceneaux, Boudreaux, Thibodeaux, Delacour, Fontenot, LaFleur, Marchand, Oriel, Celestine, Remy, Odile, Lucien, Josette, Dez, Baptiste.
- **Great Lakes urban** (Greywater): Kowalczyk, Brennan, O'Malley, Novak, Washington, Okafor, Ruiz, Haddad, Marchetti, Kuroda, Vesna, Theo, Margo, Lou, Imogen.
- **Old Virginia** (Ashgrove Falls): Hollister, Varnell, Wickham, Carrow, Ashby, Pryor, Lyle, Constance, Abigail, Everett, Ambrose, Wren, Calloway.
- **Plains** (Carrow's Bend): Cooper, Lindqvist, Okafor, Danner, Voss, Strand, Wexler, Ruth, Beau, Jolene, Tucker, Ada, Cassidy.
- **Old World** (elders, fae, Houses): Ysolde, Corvane, Isaura, Aldric, Seraphine, Mourne, Sallow, Vesper, Thessaly, Ilsabet, Gaspard.
- **Infernal and celestial** names are formed from roots: -iel / -ael for Celestials (Haziel, Merrael, Tamiel); harsh compounds for the Deep (Vashtor, Mallegrin, Ashcombe).

Rule: no generated name may match a name on the banned list (`tools/banned-terms.json`).

---

## 11. Iconic recurring NPCs (seeded; all simulated, all can die)

Every faction leader is a real NPC with drives and a goal. The starting leaders:

| Faction | City | Leader | Hook |
|---|---|---|---|
| Free Blood | Saint-Marrow | **Dez Arceneaux**, King of the Quarter | charismatic, 90 years turned, wants Garden Row |
| Concordat | Saint-Marrow | **Aurelie Vesper**, Warden of the Night | Velvet, ancient grace, plays everyone |
| Covens | Saint-Marrow | **Regent Celestine Oriel** | dying; three heirs |
| Moonbound | Saint-Marrow | **Mother Josette Fontenot**, Sablecrest | wants the bayou purged of vampires |
| Assembly | Greywater | **Warden Theodric Voss** | gruff, accused of a breach, possibly framed |
| Throne | Greywater | **Lord Itzal of the Long Night** | the Sovereign's envoy, all manners |
| Marchetti | Greywater | **Don Vittorio Marchetti** | old, tired, an Accords signatory |
| Kuroda | Greywater | **Kuroda Hideaki** | a seven-tailed fox who plays go with the Archive's Keeper |
| Meridian | Greywater | **Director Imogen Saye** | brilliant; believes she's saving the world |
| HPC | Greywater | **Leland Pike**, CEO | gracious; is not entirely a person anymore |
| Lantern | Greywater | **Keeper Margo Lindqvist** | archivist, ex-field agent with one eye |
| Families | Ashgrove Falls | **Constance Hollister** | runs the town; keeps a ledger of the dead |
| Hallowmere | Ashgrove Falls | **Headmaster Ambrose Pryor** | new, kind, hiding something about the Pit |
| Concordat | Ashgrove Falls | **Everett Varnell** | a 170-year-old Sired; the town's oldest secret |
| Moonbound | Ashgrove Falls | **Wren Ashby**, Greenwatch Alpha | a teen Rising Alpha; the heartwood chose her |
| Roadhouse | Carrow's Bend | **Ruth Cooper**, roadhouse owner | a retired legend; knows every hunter's debts |
| Deep | Carrow's Bend | **Mallegrin**, crossroads Broker | new, cheap, suspicious |
| Volkov | Carrow's Bend | **Yuri Volkov** | an alpha and a pakhan; respects strength |
| Iron Wraiths | Carrow's Bend | **"Saint" Tucker Voss** | a Ragekin; Theodric Voss's estranged brother |
| Hoarfrost | Rimeholt | **The Queen of Long Nights** and **Lady Isaura** | |
| Ember | Highsummer | **The Queen of High Summer** and **Lady Thessaly** | |
| Choir | (none) | **Merrael**, a Principality | an Interpreter; recruiting |
| Coinbound | (roams) | **Gaspard Mallory** and **Vashtor** | the order's oldest bearer |

---

## 12. What the player sees

- **Start:** choose a kind, lineage and background. Your city is set by the background (or chosen). You begin with 3–6 seeded relations to real NPCs: a family member, a mentor, a rival, a friend.
- **Play:** move through districts and places at the pace of the time slots. People are where their schedules put them. What you do is noticed: NPCs remember, factions keep a ledger, and the Veil records it.
- **The world moves:** every week each faction picks goals and launches operations. You hear about them as rumors. You can join them, sabotage them, warn the target, sell the information, or ignore them, in which case they resolve without you and the map changes.
- **Endings are emergent:** rule a district, a city or a court, become a legend of the Roadhouse, end a threat, or burn out and pass the story to an heir.
