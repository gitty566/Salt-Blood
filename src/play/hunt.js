// Hunting a threat. You learn about one piece by piece (cases it's behind, omens,
// its servants, the hunts you join); with enough lore you can find its lair and
// face the thing itself. Winning ends the threat in the world, exactly as a
// faction's hunt would.

import { facName } from "../sim/util.js";
import { endThreat } from "../sim/threats.js";
import { startCombat } from "./combat.js";
import { stir } from "./becoming.js";
import { P, here, money, deed, journal, tally, give } from "./character.js";

export const LORE_NEEDED = 3;
export const threatLore = (ctx, id) => P(ctx).threatLore[id] || 0;
export function learnThreat(ctx, id, v = 1) {
  const p = P(ctx); if (!ctx.data.THREATS[id]) return;
  const before = threatLore(ctx, id);
  p.threatLore[id] = before + v;
  if (before < LORE_NEEDED && p.threatLore[id] >= LORE_NEEDED) {
    const T = ctx.data.THREATS[id];
    journal(ctx, `You know enough about ${T.n} now to find its heart: ${ctx.S.world.districts[ctx.S.world.threats[id].lair].n}.`, "case");
  }
}

export function confrontAvail(ctx, id) {
  const th = ctx.S.world.threats[id];
  if (!th?.active) return "It isn't awake.";
  if (threatLore(ctx, id) < LORE_NEEDED) return `You don't know enough about it yet (${threatLore(ctx, id)}/${LORE_NEEDED}).`;
  if (P(ctx).city !== th.city) return "It isn't in this city.";
  return here(ctx).dId === th.lair || `Its lair is in ${ctx.S.world.districts[th.lair].n}.`;
}
export function confront(ctx, id) {
  const th = ctx.S.world.threats[id], T = ctx.data.THREATS[id], p = P(ctx);
  const tpl = ctx.data.LINEAGE_FOE[T.lineage] || "revenant";
  const lvl = Math.max(p.lvl + 2, Math.round(4 + T.might / 1.5 + th.stage / 20));
  startCombat(ctx, {
    foes: [{ tpl, lvl, boss: true, name: T.boss, bonus: 1.6 }], why: `Facing ${T.boss}`, deadly: true, noFlee: false,
    edge: 10 + Math.min(20, (threatLore(ctx, id) - LORE_NEEDED) * 5), tag: { threat: id },
  });
  return { text: `You go down into the dark of ${ctx.S.world.districts[th.lair].n}. ${T.boss} is waiting.`, combat: true };
}

function onCombatEnd(ctx, cb) {
  const id = cb.spec.tag?.threat; if (!id || cb.result !== "win") return;
  const th = ctx.S.world.threats[id], T = ctx.data.THREATS[id];
  if (!th?.active) return;
  endThreat(ctx, th, { by: "you" });
  tally(ctx, "threats");
  stir(ctx, 300, { blood: 2, ward: 2, spectacle: 1 });
  const pay = money(ctx, 500);
  give(ctx, "grace_ash");
  for (const f of ctx.data.FACTION_IDS) if (ctx.data.FACTIONS[f].opposes.includes(T.pressure)) deed(ctx, f, 15, `Ended ${T.n}`, { spread: false });
  journal(ctx, `${T.boss} is destroyed, by your hand. The city doesn't know who to thank. ${facName(ctx, "lantern")} do, and send $${pay}.`, "good");
}

/** joining a coalition's hunt teaches you about the threat */
function onOpEnd(ctx, op, ok) {
  if (op.type === "hunt" && op.you === "join" && String(op.target).startsWith("threat:")) learnThreat(ctx, op.target.slice(7), ok ? 2 : 1);
}

export function registerHunt(ctx) {
  ctx.bus.on("combatEnd", (cb) => onCombatEnd(ctx, cb), 63);
  ctx.bus.on("opEnd", (op, ok) => onOpEnd(ctx, op, ok), 55);
}
