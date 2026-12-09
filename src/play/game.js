// A game = the living world + a player. Wires the player systems onto the bus.

import { createWorld, resumeWorld, advanceTime } from "../sim/world.js";
import { deserialize } from "../core/save.js";
import { DATA } from "../data/index.js";
import { registerPlayFx } from "./effects.js";
import { registerAbilityFx } from "./abilities.js";
import { registerBonds } from "./bonds.js";
import { createCharacter } from "./character.js";
import { playerDay } from "./meters.js";
import { onOpEnd } from "./actions.js";
import { registerRanks } from "./ranks.js";
import { registerCases } from "./cases.js";
import { registerBounties, postBounties } from "./bounties.js";
import { registerCrime } from "./crime.js";
import { registerLife } from "./life.js";
import { registerEconomy } from "./economy.js";
import { registerBeyond } from "./beyond.js";
import { registerHunt } from "./hunt.js";
import { registerBecoming, migrateBecoming } from "./becoming.js";
import { registerAnchors } from "./anchors.js";

export function registerPlay(ctx) {
  registerPlayFx();
  registerAbilityFx();
  ctx.bus.on("day", () => playerDay(ctx), 70);
  ctx.bus.on("opEnd", (op, ok, aborted) => onOpEnd(ctx, op, ok, aborted), 50);
  for (const reg of [registerRanks, registerCases, registerBounties, registerCrime, registerLife, registerEconomy, registerBeyond, registerHunt, registerBonds, registerBecoming, registerAnchors]) reg(ctx);
  ctx.bus.emit("load");
  return ctx;
}

/** a new world with a new character in it. `warmup` days of history run first so the world has a past. */
export function newGame(seed, charOpts, { warmup = 14 } = {}) {
  const ctx = createWorld(seed);
  if (warmup) advanceTime(ctx, warmup * 5); // history happens before you arrive
  registerPlay(ctx);
  createCharacter(ctx, charOpts);
  postBounties(ctx);
  return ctx;
}

export function loadGame(json) {
  const S = typeof json === "string" ? deserialize(json) : json;
  // fields added after a save was made (origins expansion, the Becoming)
  S.world.marks ||= {};
  const p = S.player;
  if (p) { p.abil ||= {}; p.bonds ||= {}; migrateBecoming(p, DATA); }
  return registerPlay(resumeWorld(S));
}
