// Restless Dead: Rage is the anger that keeps you here; Dread is the fear you leave behind.
import { p } from "../kits.js";

export const DEAD = {
  kind: "dead",
  paths: [
    {
      id: "d_rage", n: "Rage", icon: "screaming", d: "Cold fury, thrown furniture and the hands that reach through walls.",
      nodes: [
        { n: "Cold Spot", d: "The room drops ten degrees when you're angry.", mods: { wil: 1 }, bonus: { dmgT: { cold: 10 } } },
        { n: "Heavier Things", d: "Poltergeist throws bigger.", upgrade: { power: "poltergeist", pow: 0.3 } },
        { n: "Possess", d: "Climb inside someone living for a while.", ability: "d_possess" },
        { n: "Grave Chill", d: "Your Chill freezes them solid.", upgrade: { power: "chill", pow: 0.3, fx: { stun: 1 } } },
        { n: "Wrath of the Dead", d: "Everything you touch remembers dying.", bonus: { dmg: 15, vs: { human: 15, mortal: 15 } } },
      ],
    },
    {
      id: "d_dread", n: "Dread", icon: "floating-ghost", d: "Whispers, haunting and the slow work of fear.",
      nodes: [
        { n: "Whisperer", d: "Your voice reaches further.", mods: { cha: 1 }, skills: { stealth: 1 } },
        { n: "Show Them", d: "Show Death costs less.", upgrade: { power: "showdeath", cost: -6, pow: 0.2 } },
        { n: "Haunt a Place", d: "Make a district afraid of the dark.", ability: "d_haunt" },
        { n: "Tethered", d: "Your tethers hold you steadier.", meter: { pressureDaily: -25, relief: 25 } },
        { n: "Terror", d: "Fear feeds you.", meter: { powerDaily: 4, powerMax: 20 }, resist: { psychic: 0.3 } },
      ],
    },
  ],
  lineages: {
    haunt: {
      id: "d_hauntp", n: "The House", icon: "spooky-house", d: "A ghost with a house, and a house with a ghost.",
      nodes: [
        { n: "Home Ground", d: "You know every board that creaks.", skills: { stealth: 1 }, mods: { wit: 1 } },
        { n: "My House", d: "My House holds them tighter.", upgrade: { power: "myhouse", pow: 0.3 } },
        { n: "Anchor", d: "Make your home a tether. Rest steadies you there.", ability: "d_anchor" },
        { n: "House Proud", d: "The house protects its own.", hp: 12, def: 1 },
        { n: "The House Remembers", d: "Every haunting is louder.", meter: { relief: 30, powerMax: 20 } },
      ],
    },
    wraith: {
      id: "d_wraith", n: "The Wraith", icon: "spectre", d: "Pure hunger and pure memory.",
      nodes: [
        { n: "Hungry Ghost", d: "You take more from every fear.", bonus: { steal: 6 } },
        { n: "Passion", d: "Passion burns hotter.", upgrade: { power: "passion", pow: 0.3 } },
        { n: "Feed on Fear", d: "Drink the fear in a room.", ability: "d_fear" },
        { n: "Thin as Smoke", d: "Hard to touch.", bonus: { dodge: 12 }, resist: { phys: 0.15 } },
        { n: "Devouring Dark", d: "You eat the light out of them.", grant: p("devourdark", "Devouring Dark", "evil-moon", 30, { type: "atk", pow: 2.1, dmg: "graveblood", fx: { steal: 0.35, aoe: true }, d: "The dark swallows everything near you." }) },
      ],
    },
    echo: {
      id: "d_echo", n: "The Echo", icon: "sands-of-time", d: "Caught in the moment you died, and every moment since.",
      nodes: [
        { n: "Remembers Everything", d: "Every face, every word.", skills: { investigation: 1, lore: 1 } },
        { n: "Further Back", d: "Rewind reaches further.", upgrade: { power: "rewind", cost: -6, pow: 0.2 } },
        { n: "Replay", d: "See what happened here.", ability: "d_replay" },
        { n: "Stuck in Time", d: "Time doesn't wear on you.", meter: { pressureDaily: -20 }, hp: 10 },
        { n: "Loop", d: "You've fought this fight before.", bonus: { dodge: 10, crit: 6 } },
      ],
    },
  },
  abilities: {
    d_whisper: {
      n: "Whisper", icon: "talk", start: true, target: "npc", who: { where: "here", notKind: ["dead", "celestial"] },
      d: "Whisper in their ear when no one's there. Learn what they want, and leave them a little afraid.",
      cost: { power: 8 }, cd: 1, check: { stat: "wil", skill: "stealth", dc: 10, vsRank: true },
      ok: { text: "{t} glances over their shoulder at nothing, and you learn what keeps them up at night.", fx: [{ fx: "reveal", n: "$t", what: "goal" }, { fx: "drive", n: "$t", k: "fear", v: 0.15 }, { fx: "meter", k: "power", v: 4 }] },
      fail: { text: "{t} doesn't hear you. Nobody ever does.", fx: [{ fx: "meter", k: "pressure", v: 4 }] },
    },
    d_haunt: {
      n: "Haunt a Place", icon: "spooky-house", target: "self", req: [{ q: "mark", t: "haunt", none: true }], why: "It's already haunted.",
      d: "For two weeks, nobody sleeps well here. Fear grows, and fear feeds you.",
      cost: { power: 25 }, cd: 7, slots: 2, loud: 2,
      ok: { text: "Doors that won't stay shut, footsteps upstairs, a child who keeps talking to someone. {d} is yours now.", fx: [{ fx: "mark", t: "haunt", days: 14 }, { fx: "meter", k: "power", v: 10 }] },
    },
    d_possess: {
      n: "Possess", icon: "body-swapping", target: "npc", who: { where: "here", notKind: ["dead", "celestial", "infernal"] },
      d: "Step inside the living. Their people's secrets spill, and their work goes wrong.",
      cost: { power: 35 }, cd: 5, slots: 2, loud: 2, check: { stat: "wil", skill: "occult", dc: 11, vsMight: true },
      ok: { text: "For an hour you're warm again, in {t}'s body. You learn everything {t.fac} are up to.", fx: [{ fx: "possess", n: "$t" }, { fx: "learnOps", f: "$t.fac" }, { fx: "reveal", n: "$t", what: "all" }, { fx: "meter", k: "pressure", v: -10 }] },
      fail: { text: "{t} shudders and you're thrown out, cold again.", fx: [{ fx: "opinion", n: "$t", v: -20, note: "Felt something cold get in" }] },
    },
    d_anchor: {
      n: "Anchor", icon: "anchor", lineage: "haunt", target: "self", req: [{ q: "use", in: ["home"] }], why: "Only at home.",
      d: "Tie yourself to home. For two months, resting there steadies you.",
      cost: { power: 20 }, cd: 30, slots: 2,
      ok: { text: "You sink into the walls and the floorboards. The house holds you now.", fx: [{ fx: "mark", t: "anchor", at: "home", days: 60 }, { fx: "meter", k: "pressure", v: -20 }] },
    },
    d_fear: {
      n: "Feed on Fear", icon: "spectre", lineage: "wraith", target: "here", night: true,
      d: "Turn the room cold. Drink what they feel.",
      cost: {}, cd: 2, loud: 2,
      ok: { text: "The lights flicker and everyone here feels it at once. It tastes like being alive.", fx: [{ fx: "meter", k: "power", v: 25 }, { fx: "meter", k: "pressure", v: -15 }] },
    },
    d_replay: {
      n: "Replay", icon: "sands-of-time", lineage: "echo", target: "here",
      d: "Watch the last things that happened in this district play again.",
      cost: { power: 10 }, cd: 2,
      ok: { text: "The street goes grey and runs backward.", fx: [{ fx: "replay", v: 5 }, { fx: "checkBonus", v: 3 }] },
    },
  },
};
