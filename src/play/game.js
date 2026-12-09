// A game = the living world + a player. Wires the player systems onto the bus.

import { createWorld, resumeWorld, advanceTime } from "../sim/world.js";
import { deserialize } from "../core/save.js";
import { registerPlayFx } from "./effects.js";
import { createCharacter } from "./character.js";
import { playerDay } from "./meters.js";
import { onOpEnd } from "./actions.js";

export function registerPlay(ctx) {
  registerPlayFx();
  ctx.bus.on("day", () => playerDay(ctx), 70);
  ctx.bus.on("opEnd", (op, ok, aborted) => onOpEnd(ctx, op, ok, aborted), 50);
  ctx.bus.emit("load");
  return ctx;
}

/** a new world with a new character in it. `warmup` days of history run first so the world has a past. */
export function newGame(seed, charOpts, { warmup = 14 } = {}) {
  const ctx = createWorld(seed);
  if (warmup) advanceTime(ctx, warmup * 5); // history happens before you arrive
  registerPlay(ctx);
  createCharacter(ctx, charOpts);
  return ctx;
}

export function loadGame(json) {
  const S = typeof json === "string" ? deserialize(json) : json;
  return registerPlay(resumeWorld(S));
}
