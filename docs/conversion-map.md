# Conversion Map: old game → overhaul

This file records where every piece of content from `Salt & Blood.html` goes in the overhaul. It is the authority for porting content in M3, M4 and M6. Setting details live in `docs/lore-bible.md`.

**Dispositions:**
- **→ id** moves to the new id (renamed or recast).
- **merge → id** folds into something else.
- **trait/acq/npc/threat → id** changes category.
- **cut** is dropped, with the reason.

Old line numbers refer to `C:\Users\gamer\Downloads\Salt & Blood.html`.

---

## 1. Races & hybrids (old L969–2251, L5985–6122) → kinds / lineages

New kind ids: `mortal, practitioner, vampire, werewolf, fae, infernal, celestial, dead, ravenous, skinchanger, spiritkin, believed, mythborn` + `crossing`.

| Old race | New kind · lineage | Notes |
|---|---|---|
| human | mortal · hunter / scholar / investigator / marked / sensitive | the old human traits pick the lineage (see §2) |
| witch | practitioner · hearthcraft | the sources nature/ancestral/expression/siphon move to the kind |
| wizard | practitioner · wardwright | |
| druid | practitioner · rootsworn | the Darach dark path becomes the **Oakbleeder** path |
| vampire | vampire · sired | the humanity switch becomes **Shutter** |
| whitecourt | vampire · velvet | the Houses Raith/Skavis/Malvora become **Vesper/Sallow/Mourne** |
| redcourt | vampire · maskborne | |
| blackcourt | vampire · gravebound | |
| werewolf | werewolf · moonborn (TVD half) + bitten (TW half) | split by trait: crescent/bornwolf → moonborn; alpha/truealpha → bitten |
| shifter | skinchanger · skinshedder | |
| wesen | skinchanger · woken | "woge" becomes **Wake**, "Wesen" becomes **Woken Blood** |
| kitsune | spiritkin · fox | |
| tulpa | spiritkin · tulpa | |
| djinn | spiritkin · djinn | |
| fae | fae · hoarfrost / ember / wildling | chosen by trait |
| siren | fae · tidefolk | |
| svartalf | fae · forgefolk | |
| demon | infernal · demon | |
| angel | celestial · host | |
| reaper | celestial · psychopomp | |
| valkyrie | celestial · psychopomp (chooser path) | |
| ghost | dead · haunt / wraith | |
| banshee | mortal · sensitive ("Keening" path) | **no longer also a trait** |
| god | believed · fading | |
| maenad | believed · revel | |
| wendigo | ravenous · wendigo | |
| rugaru | ravenous · rugaru | |
| ghoul | ravenous · ghoul | |
| leviathan | ravenous · abyssal | |
| kanima | skinchanger · venomkin | |
| phoenix | mythborn · phoenix | unlockable |
| dragon | mythborn · wyrm | unlockable |
| hellhound | mythborn · hellhound | unlockable |
| **Hybrids** | | |
| werepire | crossing · **bloodmoon** | |
| heretic | crossing · **hexblood** | |
| wolfwitch | crossing · **wolfwitch** | |
| tribrid | crossing · **triune** | unlock only |
| chimera | crossing · **chimera** | |
| nephilim | celestial · nephilim | |
| cambion | infernal · cambion | |
| changeling | fae · changeling | |
| dhampir | vampire · nightwalker | |
| mix-your-own (`ensureRace("mix-a-b")`, L2223) | crossing · generated | clash rules in bible §4.14; `NO_MIX` → dead, spiritkin.tulpa |

**New lineages with no old race** (World of Darkness): mortal·marked, practitioner·paradigm, practitioner·siphon (was a witch trait), werewolf·ragekin, werewolf·cursebound, werewolf·lesser, fae·changeling (expanded), infernal·broker, infernal·coinbound, infernal·fallen, dead·echo, believed·numen.

## 2. Traits (old `tr(...)` entries, ~280)

**Default rule:** a trait stays a rolled trait of its new lineage with the same rarity. Its name is changed only if it is franchise-bound. Mechanics are kept unless noted. Below are the **renames, moves and cuts**. Any trait not listed follows the default.

**Old human:**
- `legacy` → *Roadhouse Blood*
- `mol` → *Lantern Legacy*
- `five` → *Fifth Nail Initiate* (the Roadhouse fanatic cell)
- `doppel` → *Mirror-Twin* (a person born as an exact double of an ancient, wanted for rites)
- `grimm` → lineage **marked**, calling *Seer*
- `banshee` → lineage **sensitive** (merge)
- `emissary` → lineage **rootsworn** (merge; one source only)
- `slayer` → marked calling *Avenger*
- `knightcross` → *Bearer of a Nail-Sword*
- `prophet` → *Prophet of the Choir*
- `winterknight` → *Knight of Long Nights*
- `cain` → *Mark of the First Murderer*
- `watcher` → *Lantern Keeper*
- `medium`, `exorcist`: default
- `einherjar` → *Chosen of the Slain*
- `truevessel` → *Perfect Vessel*

**Old witch:**
- `siphoner` → lineage **siphon**
- `traveler` → *Wanderer Witch* (a nomadic coven)
- `bennett` → *Oriel Bloodline*
- `charmed` → *One of the Three* (sister-power)
- `expression` → *Passion Adept*
- `necro`: default
- `ancientwitch`: default
- `merged` → *Survivor of the Merging* (the twins' rite)
- `originalwitch` → *Mother of the Thirst* (the Drowned Queen's line; Mythic)
- `hollow` → *Vessel of the Rootless*
- `ninecovens` → *Witch of the Seven*
- `harvestgirl` → *Reaping Girl*
- `regentheir` → *Regent's Heir*
- `bornsiph` → siphon lineage trait
- `demonpact`, `seer`, `potionmaster`: default

**Old wizard:**
- `warden` → *Warden of the Edict*
- `ectomancer`: default
- `warlock` → *Edict-Breaker*
- `necrowiz` → merge into `necro`
- `blackstaff` → *Licence of the Grey Staff* (the one wizard allowed to break the Edicts)
- `starborn` → *Comet-Born*
- `demonreach` → *Warden of the Prison-Isle*
- `thaumaturgist`: default
- `soulfirekindled` → *Choir-Fire Touched*
- `gatekeeper` → *Keeper of the Rim*
- `merlin` → *Senior Chair*

**Old vampire:**
- `daywalker` → *Sun-Charmed*
- `ripper` → *Ripper* (generic)
- `sireoriginal` → *Sired by the Eldest*
- `bloodline` → *Founder of a Line*
- `ancient`: default
- `strix` → *Of the Eldest*
- `original` → *Firstborn* (Mythic)
- `klausline` → *Bloodmoon First-Line* (crossing)
- `dreamwalker`, `compmaster`, `bodyguard`, `mindprodigy`, `freeofdemon`: default
- `doppelvamp` → *Mirror-Twin Vampire*
- `firstimmortal` → *The Sleeper's Get*

**Old whitecourt:**
- `malvora` → *House Mourne*
- `skavis` → *House Sallow*
- `raith` → *House Vesper*
- `wcelder` → *Elder of the Houses*
- `whiteking` → *Head of House Vesper*
- `masq`: default

**Old redcourt:**
- `jaguar` → *Jaguar Knight of the Throne*
- `rnoble` → *Throne Noble*
- `lordouter` → *Lord of the Long Night*
- `redking` → *Crimson Sovereign's Heir*
- `renfields` → *Master of Thralls*
- `bloodsorcerer`: default
- `chichenancient` → *Ancient of the Temple-City*

**Old blackcourt:**
- `bcancient`, `bcsorc`: default
- `dracul` → *Of the Count's Line* (a public-domain folklore reference; folk vampire)
- `batswarm`, `graveknight`, `undying`: default

**Old werewolf:**
- `crescent` → *Sablecrest Bloodline*
- `bornwolf`: default
- `moonring` → *Moon-Charmed*
- `alpha`: default (generic term)
- `truealpha` → *Rising Alpha*
- `evealpha` → *First of the Moon*
- `werecoyote`, `werepanther`, `werejaguar` → lineage **lesser** (merge)
- `hexenwolf` → *Hexwolf*
- `lycanthrope` → cursebound trait
- `berserker` → ragekin trait
- `loupgarou` → lineage **cursebound** (merge)

**Old shifter:**
- `tbshifter` → *Beast-Shifter*
- `mimic`, `skinwalker`: default
- `alphashifter`: default
- `leviathan` → cut (the leviathan concept is now ravenous·abyssal)
- `faceless`: default

**Old kitsune:**
- thunder/fire/celestial/ocean/wind/spirit/time: default
- `void` → *Void-Tail*
- `ninetails`: default

**Old fae:**
- `wyldfae` → wildling lineage
- `leanansidhe` → *Godmother of the Hoarfrost*
- `sidhelord`: default
- `wildhunt` → *Rider of the Antlered Hunt*
- `ladymantle` → *Mantle of the Lady*
- `gruff`, `redcapblood`, `handmaiden`: default
- `erlking` → cut as a trait (now the threat `antlered_hunt`)
- `fetch` → npc type

**Old siren:**
- `seaborn`, `lovevenom`, `psysiren`, `seawitch`, `firstsiren`, `selkie`, `seahag`: all default

**Old demon:**
- `crossroads` → lineage **broker**
- `houndmaster`: default
- `prince` → *Prince of the Pit*
- `knight` → *Knight of the Pit*
- `whiteeyed` → *Pale-Eyed*
- `lieutenant`, `possessor`, `duke`, `soulbroker`: default

**Old angel:**
- `garrison`: default
- `fallen` → lineage **fallen** (merge)
- `seraph`: default
- `scribe` → *Scribe of the Choir*
- `archangel` → *Seraph-Prime*
- `cupid`: default
- `reaperangel` → psychopomp (merge)
- `grigori` → *Watcher-Fallen*
- `archlieutenant`: default

**Old ghost:**
- `polter`, `whitewoman`: default
- `anchor` → *The Keystone Soul* (anchors the Gloaming)
- `reaper` → psychopomp (merge)
- `deathecho` → lineage **echo**
- `witchghost`: default

**Old god:**
- `trickster`, `harvest`, `storm`, `deathgod`, `eldergod`, `sungod`, `seagod`, `lovegod`: all default (domains)

**Old djinn:**
- `ifrit`, `nightmaredjinn`, `marid`, `wishgranter`, `elderdjinn`: default
- `wishcambion` → infernal·cambion trait

**Old hybrids:**
- werepire: `siredhybrid`, `unsired` default; `moonfree` default; `originalhybrid` → *First of the Bloodmoon*
- heretic: `hereticleader`, `ancientheretic` default; `originalheretic` → *First Hexblood*; `gemheretic` → *Twin-Coven Hexblood*
- wolfwitch: `crescentwitch` → *Sablecrest Witch*; `moonwitch`, `ancestralwolf` default; `royalcrescent` → *Sablecrest Royal Line*
- tribrid: `latebloom` default; `schoolprodigy` → *Hallowmere Prodigy*; `tribridheir` → *Heir of the Eldest*
- nephilim: `hiddenneph`, `awakened` default; `archchild` → *Child of a Seraph*; `morningstar` → *Child of the Morning Star*
- cambion: `quietcambion`, `hellborn` default; `antichrist` → *The Ender*; `princeborn` → *Child of a Prince*
- changeling: `summerchild` → *Ember Changeling*; `winterchild` → *Hoarfrost Changeling*; `trollblood` default; `ladyget` default; `queenblood` default; `goatchangeling` default
- dhampir: `halfturned` → *Half-Turned*; `daydhampir` default; `stgiles` → *Commander of the Half-Turned*; `alphavamp` → *Child of the First Mother*; `vampirehunter` default

**Old new-race traits (V2):**
- **phoenix:** all default
- **dragon:**
  - `accordelder` → *Signatory of the Accords of Ash*
  - all others default
- **wendigo, rugaru:** all default
- **ghoul:**
  - `dresdenghoul` → *Greywater Ghoul*
  - all others default
- **hellhound:**
  - `nemetonguard` → *Guardian of the Heartwood*
  - `cerberus` → *Three-Headed Blood*
  - all others default
- **druid:**
  - `emissarytrait` → merge into rootsworn
  - `darach` → *Oakbleeder*
  - `keeper` → *Keeper of the Heartwood*
  - `herbalist`, `archdruid`: default
- **wesen:**
  - `blutbad` → *Wolf-Faced*
  - `fuchsbau` → *Fox-Faced*
  - `eisbiber` → *Beaver-Faced*
  - `hexenbiest` → *Hex-Faced*
  - `lowen` → *Lion-Faced*
  - `zauberbiest` → *Spell-Faced*
  - `royalwesen` → *Royal Blood of the Woken*
  - `councilelder` → *Elder of the Guild Tribunal*
- **valkyrie:**
  - `shieldmaiden`, `ravensight`, `ragnarok`: default
  - `odinsfavored` → *Favored of the One-Eyed*
  - `valkyrieleader` → *First of the Choosers*
- **svartalf:**
  - `runesmith`, `merchant`, `invishunter`, `royalsmith`, `forgerofkings`: default
- **tulpa:**
  - `creepypasta` → *Campfire Story*
  - all others default
- **chimera:**
  - `coyotekit`: default
  - `success` → *The Lab's Success*
  - `perfectchimera`, `thebeast`: default

**V9 races:**
- **banshee:**
  - `aoibheall` → *Heir of the Keening Queen*
  - `irishblood` → *Old Keening Blood*
  - all others default
- **reaper:**
  - `oldgods` → *Reaper of the Old Gods*
  - all others default
- **leviathan → abyssal:**
  - `purgsurvivor` → *Wilds Survivor*
  - `levlieutenant` → *Abyssal Lieutenant*
  - `firstbeast` → *First of the Abyssal*
  - all others default
- **maenad:**
  - `godsbride` → *The God's Bride*
  - all others default
- **kanima → venomkin:**
  - `bitten`, `avengerk`, `scaled`, `wolfwithin`: default
  - `oldlegend` → *Venomkin of the Old Story*

**Mix traits** (`MIX_TRAITS`, L2223): `stableblood`, `dominantblood`, `perfectfusion`, `livingparadox`, `firstofkind`: all default.

**Acquired traits** (`ACQ`, L2193, L2904, L5114): default rule. Rename any that cite canon names using the same pattern.

## 3. Resources (old `RES`, L834) → per-kind Pressure / Moral / Power

| Old | New |
|---|---|
| blood | vampire Power **Vitae** (+ Pressure **Hunger**) |
| humanity | vampire Moral **Humanity** |
| magic | practitioner Power **Craft** (+ Pressure **Strain**) |
| rage | werewolf Pressure **Rage** (Power **Fury**) |
| resolve | mortal Power **Resolve** |
| lifeforce | velvet sub-pool (feeds on emotion) → **Vitae** variant |
| foxfire | spiritkin·fox Power **Essence** |
| glamour | fae Power **Glamour** |
| song | tidefolk sub-pool → **Glamour** |
| power | generic → per-kind |
| grace | celestial Power **Grace** |
| ecto | dead Power **Grief** |
| worship | believed Power **Worship** |
| poison | spiritkin·djinn → **Essence** |
| shift | skinchanger Power **Flux** |

## 4. Magic (old L4932)

| Old | New |
|---|---|
| Sources: nature / ancestral / expression / will / siphon | **Earthsong / Ancestry / Passion / Will / Siphon** |
| The Seven Laws (`LAWS`) | **cut.** Replaced by the original **Edicts** (bible §5.8). Mapping for porting the mechanics: kill → Of Life; transform → Of Selfhood; mind + enthrall → Of the Mind; death → Of the Threshold; time → Of the River; gates → Of the Rim; *new* → Of the Hush |
| `RITUALS` (~25) | Keep the mechanics. Strip `src`. Rename canon-named spells: *Phasmatos/Motus/Incendia* → original incantations in a made-up liturgical tongue; *Exorcizamus* → "the Rite of Unhousing"; *Enochian* → "Choir-script" |

## 5. Factions (old L2253, L2578, ORGS L6240)

| Old | New | Notes |
|---|---|---|
| hunters | `roadhouse` | |
| mol | `lantern` | |
| council | `assembly` | |
| founders | `families` | |
| covens | `covens` | |
| crescent | `moonbound` | the Sablecrest Nation |
| quarter | split: `freeblood` (rebel king) + `concordat` (old order) | |
| redcourt | `throne` | |
| whitecourt | `concordat` | the Velvet Houses |
| winter | `hoarfrost` | |
| summer | `ember` | |
| heaven | `choir` | |
| hell | `deep` | three Houses |
| denarians | `coinbound` | |
| school | `hallowmere` | |
| wesencouncil | not a faction | becomes the Woken Blood **guild tribunal** (an NPC institution in Carrow's Bend) + the **Ash Tribunal** |
| stgiles | merge → `roadhouse` | the Half-Turned cell, plus the nightwalker trait |
| strix | `eldest` | |
| *(new)* | `meridian`, `hpc` | WoD-derived |
| ORGS: mafia / yakuza / bratva / triad / cartel / mc | `marchetti` / `kuroda` / `volkov` / `lotus` / `saldana` / `ironwraiths` | the cartel's "V" becomes **Red** |

The old tables `FACTION_RIVALS` and `FACTION_RANKS` are replaced by the bible's stance matrix (§5.9) and per-faction ranks. `FRANK_XP` is kept as the default rank curve. The old crime `stand`/org rank merges into the unified faction membership.

## 6. Cities & places (old L2272, L2597)

| Old city | New | Place mapping (old → new) |
|---|---|---|
| mystic (Mystic Falls) | **Ashgrove Falls** | Town Square → Town Square; Mystic Grill → Ashgrove Grill; Old Boarding House → Varnell Boarding House; Woods & Falls → Preserve/Wickham Falls; Old Witch House → (Preserve) the Witch's Cottage; Cemetery → Ashgrove Cemetery (Old Estates); Salvatore School → Hallowmere Academy; Lockwood Estate → Hollister Manor; Wickery Bridge → Millrace Bridge |
| beacon (Beacon Hills) | merge → **Ashgrove Falls** | Preserve → Preserve; Nemeton → the Heartwood; High → Ashgrove High; Animal Clinic → Brennan Animal Clinic; Eichen House → Saint Dymphna's Asylum; Sheriff's Station → Sheriff's Office; The Jungle → cut (merged into Eastside nightlife) |
| nola (New Orleans) | **Saint-Marrow** | French Quarter → The Quarter; Rousseau's → Rouge Hall; Lafayette Cemetery → Six Saints Cemetery; The Compound → Vesper House (Garden Row); The Bayou → Bayou Tisserand; Herbs & Remedies → Mama Oriel's Remedies; St. Anne's → St. Agathe's |
| bontemps (Bon Temps) | merge → **Saint-Marrow · Bel Vallon** | Merlotte's → Lucky's Bar & Grill; Fangtasia → The Glass Fang; The Swamp → Bayou Tisserand; Old Farmhouse → Cemetery Road farmhouse; Faerie Gate → Faerie Mound at Tisserand Bend |
| chicago (Chicago) | **Greywater** | McAnally's → The Tallow & Thorn; Bock Ordered Books → Bindery Books; Special Investigations → Greywater PD Special Cases unit (Loop); Undertown → Undertown; Club Zero → Vesper Lounge; Lakefront → Lakefront; Council Waystation → Rimeholt Gate; Graceland Cemetery → Graceful Rest Cemetery |
| edinburgh (Edinburgh) | merge → **Greywater · Old Exchange** | Hall of the White Council → The Grey Hall; Wardens' Training Yard → Wardens' Yard; Underground City → Undertown (Old Tunnels); Old Town Pub → cut (dup of Tallow & Thorn); Arcanist's Shop → Bindery Books (back room) |
| kansas (Lawrence) | **Carrow's Bend** | Harvelle's Roadhouse → Cooper's Roadhouse; Salvage Yard → Okafor Salvage; Men of Letters Bunker → Lantern Bunker; The Crossroads → The Four-Way; Roadside Motel → Starlite Motel; Back Roads → Cottonwood River Woods; Old Country Church → the burned church (Crossroads) |
| portland (Portland) | merge → **Carrow's Bend** | Exotic Spice & Tea → Odile's Apothecary & Tea; the Grimm's Trailer → the Riverbank Trailer; Precinct → Pinewood Precinct; Forest Park → Cottonwood River Woods; Wesen Bar → the Hollow Log (Woken Blood bar, Main Street); Willamette Docks → the old ferry crossing |
| chichen (Chichén Itzá) | **The Temple-City** (Throne seat; an abroad destination, arc-only) | Pyramid → Throne Pyramid; Jungle; Fellowship Camp → Half-Turned Camp; Sacred Cenote |
| nevernever | **Thinning** + **Rimeholt** / **Highsummer** | The Wyld → the Deep Thinning; Arctis Tor → Rimeholt; Summer Court → Highsummer; A Way Home → (gate mechanic) |
| hell | **The Deep** | The Lines; The Racks; The Cage → Cage of the Morning Star |
| purgatory | **The Wilds Before** | |
| heaven | **The High Choir** | |
| otherside, empty | **The Gloaming** (the Grey Shore, the Drift, the Quiet) | dead-only; the living need a death-rite |
| prison (Prison World) | **The Pocket Prison** (a Keystone-locked loop; arc location) | |

Map coordinates (`x`, `y`) are redone for the 4-city map.

## 7. Enemies (89; old L2393, L2675, L6190)

| Old | New id · name | Note |
|---|---|---|
| fledgling | `fledge` · Fledgling | |
| ripper | `ripper` · Ripper | |
| original | `firstborn` · Firstborn | boss |
| vampire_nest | merge → `fledge` (pack) | |
| werewolf | `werewolf` · Werewolf | |
| alpha_wolf | `alpha_wolf` · Alpha | |
| hybrid | `bloodmoon` · Bloodmoon | |
| dark_witch | `dark_witch` · Dark Witch | |
| expression_witch | `passion_witch` · Passion Witch | |
| traveler | `wanderer` · Wanderer Witch | |
| warlock | `edictbreaker` · Edict-Breaker | |
| warden | `warden` · Warden of the Edict | |
| red_vamp | `maskborne` · Maskborne | |
| red_noble | `throne_noble` · Throne Noble | |
| black_vamp | `gravebound` · Gravebound | |
| white_vamp | `velvet` · Velvet Feeder | |
| strix_vamp | `eldest_get` · Get of the Eldest | |
| vetala | merge → `gravebound` | |
| alpha_vamp | merge → `firstborn` | |
| red_king | `sovereign` · The Crimson Sovereign | boss |
| ghoul / ghoul_horde | `ghoul` (pack variant) | |
| wendigo | `wendigo` | |
| rugaru | `rugaru` | |
| shifter | `skinshedder` · Skinshedder | |
| skinwalker | `skinwalker` · Skinwalker | (generic folklore) |
| spirit | `vengeful` · Vengeful Spirit | |
| poltergeist | `poltergeist` | |
| wraith | `wraith` | |
| revenant | `revenant` | |
| shadow | `the_shadow` · A Ghost's Shadow | boss |
| reaper_npc | `psychopomp` · Psychopomp | |
| demon | `demon` · Black-Eyed Demon | |
| crossroads_demon | `broker` · Crossroads Broker | |
| hellhound | `hellhound` | |
| knight_hell | `pit_knight` · Knight of the Pit | boss |
| prince_hell | `pit_prince` · Prince of the Pit | boss |
| angel | `choir_soldier` · Choir Soldier | |
| archangel | `seraph` · Seraph | boss |
| denarian | `coinbound` · Coinbound Bearer | |
| leviathan | `abyssal` · Abyssal | |
| leviathan_boss | `abyssal_lord` · Abyssal Lord | threat boss (`abyssal_tide`) |
| djinn | `djinn` | |
| kitsune_void | `voidtail` · The Void-Tail | threat boss |
| oni | `oni` · Oni (generic folklore) | Void-Tail minions |
| okami | merge → `werewolf` (spirit-wolf variant) | |
| siren | `siren` | |
| sidhe | `sidhe_knight` · Sidhe Knight | |
| redcap | `redcap` | |
| troll | `troll` | |
| fetch | `fetch` | |
| erlking | `hunt_lord` · The Lord of the Antlered Hunt | threat boss |
| fomor | `deepkin` · Deepkin Servitor | |
| outsider | `unbeing` · Thing from the Unbeing | boss |
| svartalf_guard | `forge_guard` · Forgefolk Warrior | |
| hunter / hunter_elite | `hunter` / `hunter_veteran` | |
| brotherhood | `fifth_nail` · Fifth Nail Zealot | |
| knight_cross | `nail_knight` · Nail-Sword Knight | |
| jaguar | `jaguar_knight` · Jaguar Knight of the Throne | |
| wesen_reaper | `tribunal_reaper` · Guild Tribunal Executioner | |
| pagan | `hungry_god` · Hungry God | |
| trickster | `trickster` | |
| maenad | `maenad` | |
| kanima | `venomkin` | |
| darach | `oakbleeder` | |
| dread_doctor | `lab_surgeon` · Meridian Black-Lab Surgeon | (recast under Meridian) |
| hexenbiest | `hexfaced` · Hex-Faced | |
| blutbad | `wolffaced` · Wolf-Faced | |
| loupgarou | `cursebound` · Cursebound Beast | |
| werepanther | `werecat` · Werecat | |
| berserker | `berserker` | |
| gargoyle, golem, arachne | keep (generic) | |
| dragon_wyrm | `wyrm` | boss |
| immortal | `sleeper` · The Sleeper Beneath | threat boss |
| hollow | `rootless` · The Rootless Witch | threat boss |
| malivore | `unremembering_golem` · Spawn of the Unremembering | threat minion |
| eve | `first_mother` · The First Mother | threat boss |
| siphoner | `siphon` | |
| sparring, thug, fugitive, enforcer, hitman, bounty_hunter, swat, mob_boss | keep | |
| **new** | `meridian_agent`, `meridian_containment`, `hpc_fixer`, `ragekin_corrupt` (Hollowing-corrupted wolf), `quieter` | |

Elite affixes (`ELITES`, L935): all kept. `Vervained` → `Nightrued`.

## 8. Items (old L2441, L2726)

The rule is generic weapons, armor and materials stay. Below are the renames.

| Old | New |
|---|---|
| vervain / vervaindart / vervainneck | `nightrue` / `nightrue_dart` / `nightrue_locket` |
| whiteoakstake | `ashheart_stake` |
| wardensword | `edict_blade` |
| wardencloak | `grey_cloak` |
| angelblade | `choir_blade` |
| archblade | `seraph_blade` |
| demonknife | `ruin_knife` |
| crosssword | `nail_sword` |
| firstblade | `jawbone_blade` (legend) |
| colt | `thirteen_revolver` (legend) |
| dayring / dayring_service | `sun_charm` / `sun_charm_spelled` |
| moonring / moonring_service | `moon_charm` / `moon_charm_spelled` |
| cure | `cure` |
| phoenix | `ember_stone` |
| ascendant | `keystone` |
| denarius | `shroud_coin` |
| handofgod | `choir_hand` |
| purgspell | `wilds_door_rite` |
| svartalfblade / svartmail | `forge_blade` / `forge_mail` |
| deadblood | `graveblood` |
| goofer | `grave_dust` |
| chalk | `binding_chalk` |
| enochian | `choir_warding` |
| mountainash | `rowan_ash` |
| doppelblood | `twinblood` |
| vampblood | `vitae_vial` |
| bloodbag_black | `bloodbag_backroom` |
| rightbone | `saints_bone` |
| grimpage | `grimoire_page` |
| goldarrow | `gold_arrow` |
| bamboo | `blessed_bamboo` |

Everything else (fists, switchblade, bowie, stake, silverknife, ironpoker, machete, sawedoff, revolver, crossbow, katana, staff, blastingrod, focus, shieldbracelet, bloodbag, wolfsbane, holywater, salt, rocksalt, silverammo, woodbolts, borax, lighter, hexbag, herbs, healpotion, beer, sigil, waystone, blessedknife, phoenixash, leather, kevlar, duster, vestments, houndhide, dragonscale, antipossession, hexward, moonpendant, saintmedal, luckycoin, ringofshield, bloodcharm, materials) stays as-is.

## 9. Threats, legends, arcs, backgrounds

| Old | New | | Old | New |
|---|---|---|---|---|
| leviathans | `abyssal_tide` | | sire | `a_sire` |
| hollow | `rootless` | | sunmoon | `a_moonsun` |
| courtswar | `crusade` | | harvest | `a_reaping` |
| eve | `first_mother` | | damocles | `a_sword` |
| nogitsune | `voidtail` | | yelloweyes | `a_yellow` |
| immortal | `sleeper` | | kingofhell | `a_throne` |
| wildhunt | `antlered_hunt` | | freewill | `a_freewill` |
| malivore | `unremembering` | | unfinished | `a_unfinished` |
| | | | mantle | `a_mantle` |
| | | | courtswar (arc) | `a_longnight` |
| | | | oldgods | `a_oldgods` |
| | | | hunger | `a_hunger` |
| | | | nemeton | `a_heartwood` |
| | | | ashes | `a_ashes` |
| | | | forge | `a_forge` |

- The faction questlines `f_*` become one rank arc per new faction, `r_<faction>`. `f_quarter` splits into `r_freeblood` and `r_concordat`. `f_whitecourt` merges into `r_concordat`, `f_stgiles` into `r_roadhouse`, and `f_wesencouncil` is cut (now a Carrow's Bend storylet chain).
- Legends: see bible §8. Backgrounds: see bible §9.

## 10. Systems: keep / rework / cut

| Old system | Disposition |
|---|---|
| Events (`EVENTS`, ~75 + V2/V3/V4/V9) | **rework** into storylets with world preconditions and NPC casting; mechanics are kept, outcomes become effect data |
| World news (`WORLD_EVENTS`) | **cut**, replaced by rumors generated from real simulated events |
| Faction rep (`S.rep`) | **rework** into a per-faction player ledger + standing |
| City influence (`S.world.infl`) | **rework** into district control |
| Territory (`TERR`, `S.terr`) | **merge** into district control + rule titles |
| Circle (`addMember`, `circleDay` ~6411–6452) | **rework** as the player's retinue (agent NPCs with tasks), the template for NPC agency |
| Cases (~6590) | **keep the deduction loop**; cases spawn from dark rumors |
| Bounties (~7191) | keep; postings come from factions |
| Crime (~7244) | **merge** into unified factions (crime orgs) |
| Jobs / school / family / aging / legacy (V4) | keep; jobs are tied to district employers; fix the `jobOk` collision by design |
| Martial arts (`STYLES`) | keep (9 styles) |
| Combat V2 | **keep and port** (intents, weakness multipliers, elites, KO rules) |
| Crafting / bases | keep; bases → **havens** placed in districts |
| Holidays / weather / moon | keep |
| Nemeses | **merge** into NPC grudges (any NPC can become one) |
| Paths (3×4 per race) | **keep** per lineage |
| Ranks: faction / race (`rk`) / org / bounty | **unify** on one rank engine (`reqMet` tokens) |
| LLM free action, cloud save | keep |
| Looks / portraits / themes / meters / FX | keep (ported in M0) |
| Dev mode | keep + Sim Lab |
| `src:` source tags | **cut** everywhere |
| Canon name pools (`NAMES_F/M/L`) | **cut** → bible §10 pools |
