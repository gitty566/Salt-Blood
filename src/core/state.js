// Game state schema. S is plain JSON (saved as-is). Runtime objects (rng, bus,
// data tables) live on the context `ctx`, never inside S.

import { Rng } from "./rng.js";
import { Bus } from "./bus.js";

export const SAVE_VERSION = 1;

/** empty world state; world generation (sim/world.js) fills it */
export function blankState(seed) {
  return {
    v: SAVE_VERSION,
    seed: String(seed),
    rng: null,            // rng stream state, written at save time
    time: { day: 0, slot: 0, moonOff: 0 },
    seq: 1,               // id counter for npcs, ops, rumors, events
    world: {
      cities: {},         // id -> { id, name, districts: [ids] }
      districts: {},      // id -> district record
      factions: {},       // id -> faction record
      stances: {},        // "a|b" (sorted) -> { type, tension, since, exhaustion }
      npcs: {},           // id -> npc record
      rel: {},            // "a|b" (sorted) -> { t: type, v: strength, since }
      ops: {},            // id -> operation in progress
      threats: {},        // id -> threat record
      rumors: [],         // newest last
      chronicle: [],      // structured event log, newest last
      marks: {},          // "type:place" -> { t, at, by, until }: wards, territory, haunts, shrines, traps
      stats: { deaths: 0, born: 0, opsDone: 0, opsWon: 0, wars: 0, peaces: 0, breaches: 0, sanctions: 0 },
    },
    player: null,         // filled by character creation (M3)
    timers: {},           // name -> day it expires
  };
}

/** build the runtime context around a state */
export function makeContext(S, data, opts = {}) {
  const rng = new Rng(S.rng || S.seed);
  return { S, data, rng, bus: new Bus(), fast: !!opts.fast, log: opts.log || null };
}

/** next unique id with a prefix, e.g. nextId(S, "n") -> "n42" */
export function nextId(S, prefix) { return `${prefix}${S.seq++}`; }

/** symmetric pair key */
export const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
