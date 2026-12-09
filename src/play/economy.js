// Shops, crafting, havens and the car. What's for sale depends on who controls
// the district; what it costs depends on how they feel about you.

import { D, today, topController } from "../sim/util.js";
import { lowerStrain } from "../sim/veil.js";
import { P, here, check, money, give, take, has, standing, remember } from "./character.js";
import { N } from "../sim/util.js";

// ---------------- shops ----------------
export function shopHere(ctx) {
  const h = here(ctx), { data } = ctx;
  if (!(h.place.tag in data.SHOP_TAGS)) return null;
  const owner = topController(h.d);
  const st = owner ? standing(ctx, owner) : 0;
  if (st <= -60) return { closed: true, owner, why: "They know who you are. Nobody here will sell to you." };
  const bloc = owner ? (data.FACTIONS[owner].crime ? "street" : data.FACTIONS[owner].bloc) : null;
  const special = { garage: ["rocksalt_gun", "iron_bar"], clinic: ["firstaid", "smelling_salts", "blood_bag"], hospital: ["firstaid", "blood_bag"], church: ["holy_water", "st_medal"], library: ["sigil_chalk"] }[h.place.tag] || [];
  const stock = [...new Set([...data.SHOP_BASE, ...(data.SHOP_STOCK[bloc] || []), ...special])].filter((id) => data.ITEMS[id]?.price > 0);
  const discount = P(ctx).job && data.JOBS[P(ctx).job.id].perk.discount || 0;
  const mult = (st >= 60 ? 0.8 : st >= 25 ? 0.9 : st <= -25 ? 1.3 : 1) * (1 - discount / 100);
  return { owner, stock, mult };
}
export const priceOf = (ctx, id, shop = shopHere(ctx)) => Math.max(1, Math.round(ctx.data.ITEMS[id].price * shop.mult));
export const sellPrice = (ctx, id) => Math.max(1, Math.round(ctx.data.ITEMS[id].price * ctx.data.SELL_RATE));

export function buyAvail(ctx, id) {
  const s = shopHere(ctx);
  if (!s) return "There's nothing for sale here.";
  if (s.closed) return s.why;
  if (!s.stock.includes(id)) return "They don't sell that here.";
  return P(ctx).money >= priceOf(ctx, id, s) || `You can't afford it ($${priceOf(ctx, id, s)}).`;
}
export function buy(ctx, id) {
  const cost = priceOf(ctx, id);
  money(ctx, -cost); give(ctx, id);
  return { text: `You buy ${ctx.data.ITEMS[id].n.toLowerCase()} for $${cost}.` };
}
export function sellAvail(ctx, id) {
  const s = shopHere(ctx);
  if (!s || s.closed) return "Nobody here is buying.";
  if (!has(ctx, id) || id === "fists") return "You don't have that.";
  return ctx.data.ITEMS[id].price > 0 || "It's worthless to anyone else.";
}
export function sell(ctx, id) {
  const v = sellPrice(ctx, id);
  take(ctx, id); money(ctx, v);
  return { text: `You sell ${ctx.data.ITEMS[id].n.toLowerCase()} for $${v}.` };
}

// ---------------- crafting ----------------
const workshopLvl = (ctx) => P(ctx).havens[P(ctx).loc]?.upg.workshop || 0;
export function craftAvail(ctx, id) {
  const R = ctx.data.RECIPES[id], p = P(ctx), h = here(ctx);
  if (!R) return "No such recipe.";
  const okPlace = R.where ? R.where.includes(h.place.use) : (p.loc === p.home || p.havens[p.loc] || h.place.use === "sacred");
  if (!okPlace) return R.where ? `You need somewhere ${R.where.join(" or ")} for that.` : "You need a workbench: home, a haven, or holy ground.";
  for (const [it, n] of Object.entries(R.needs)) if ((p.inv[it] || 0) < n) return `You need ${n} ${ctx.data.ITEMS[it].n.toLowerCase()}.`;
  return (R.cost || 0) <= p.money || `It costs $${R.cost} in materials.`;
}
export function craft(ctx, id) {
  const R = ctx.data.RECIPES[id];
  for (const [it, n] of Object.entries(R.needs)) take(ctx, it, n);
  if (R.cost) money(ctx, -R.cost);
  const r = check(ctx, { ...R.check, bonus: workshopLvl(ctx) * 2 });
  if (!r.ok) return { text: `${R.n}: it doesn't come out right. The materials are wasted.` };
  for (const [it, n] of Object.entries(R.out)) give(ctx, it, n);
  return { text: `${R.n}: done.` };
}

// ---------------- havens ----------------
export function havenPrice(ctx, loc = P(ctx).loc) { return ctx.data.HAVEN_PRICE(D(ctx, loc.split("/")[0]).pros); }
export function buyHavenAvail(ctx) {
  const p = P(ctx), h = here(ctx);
  if (h.place.use !== "home") return "You can only buy somewhere people live.";
  if (p.havens[p.loc] || p.loc === p.home) return "It's already yours.";
  if (Object.keys(p.havens).length >= 3) return "Three havens is as many as anyone can keep secret.";
  return p.money >= havenPrice(ctx) || `It costs $${havenPrice(ctx)}.`;
}
export function buyHaven(ctx) {
  const p = P(ctx), cost = havenPrice(ctx);
  money(ctx, -cost);
  p.havens[p.loc] = { since: today(ctx), upg: {} };
  return { text: `${here(ctx).place.n} is yours now: $${cost}, cash, no questions.` };
}
export function upgradeAvail(ctx, k) {
  const p = P(ctx), hv = p.havens[p.loc], U = ctx.data.HAVEN_UPGRADES[k];
  if (!hv) return "You have to be at your haven.";
  if (!U) return "No such upgrade.";
  const lvl = hv.upg[k] || 0;
  if (lvl >= U.cost.length) return "It's as good as it gets.";
  return p.money >= U.cost[lvl] || `It costs $${U.cost[lvl]}.`;
}
export function upgradeHaven(ctx, k) {
  const p = P(ctx), hv = p.havens[p.loc], U = ctx.data.HAVEN_UPGRADES[k];
  const lvl = hv.upg[k] || 0;
  money(ctx, -U.cost[lvl]); hv.upg[k] = lvl + 1;
  return { text: `${U.n} at your haven: level ${lvl + 1}.` };
}
export function moveInAvail(ctx) { const p = P(ctx); return (p.havens[p.loc] && p.home !== p.loc) || "You need to be at a haven you own."; }
export function moveIn(ctx) {
  const p = P(ctx);
  if (!p.havens[p.home]) p.havens[p.home] = { since: today(ctx), upg: {}, old: true };
  p.home = p.loc;
  return { text: "You move your things in. This is home now." };
}
/** every place you can sleep: home and havens */
export const canSleepHere = (ctx) => { const p = P(ctx); return p.loc === p.home || !!p.havens[p.loc]; };
/** haven upgrades that do something daily */
function havensDay(ctx) {
  const p = P(ctx); if (!p || p.dead) return;
  for (const [loc, hv] of Object.entries(p.havens)) {
    if (hv.upg.stash) lowerStrain(ctx, loc.split("/")[0], hv.upg.stash * 0.5);
    if (hv.upg.beds && loc === p.home) for (const id of p.party) { const n = N(ctx, id); if (n?.status === "wounded") n.until -= 1; if (n && ctx.rng.chance(0.2)) remember(ctx, n, 1, null); }
  }
  // the car's sigils
  if (p.car?.upg.sigils && !p.beyond) lowerStrain(ctx, here(ctx).dId, p.car.upg.sigils);
}
/** wards make you heal better at home */
export const restBonus = (ctx) => { const hv = P(ctx).havens[P(ctx).loc]; return hv ? (hv.upg.wards || 0) * 0.1 + (hv.upg.beds ? 0.05 : 0) : 0; };
export const wardLevel = (ctx, loc = P(ctx).loc) => P(ctx).havens[loc]?.upg.wards || 0;

// ---------------- the car ----------------
const atGarage = (ctx) => ["garage", "yard"].includes(here(ctx).place.tag);
const carDiscount = (ctx) => (P(ctx).job && ctx.data.JOBS[P(ctx).job.id].perk.car) || 0;
export function buyCarAvail(ctx) {
  if (P(ctx).car) return "You already have a car.";
  if (!atGarage(ctx)) return "Find a garage or a lot.";
  return P(ctx).money >= ctx.data.CAR_PRICE || `A car that runs costs $${ctx.data.CAR_PRICE}.`;
}
export function buyCar(ctx) { money(ctx, -ctx.data.CAR_PRICE); P(ctx).car = { upg: {}, since: today(ctx) }; return { text: "It's ugly, it's loud, and it's yours." }; }
export function carUpgradeCost(ctx, k) { const lvl = P(ctx).car?.upg[k] || 0; const c = ctx.data.CAR_UPGRADES[k]?.cost[lvl]; return c ? Math.round(c * (1 - carDiscount(ctx))) : null; }
export function carUpgradeAvail(ctx, k) {
  if (!P(ctx).car) return "You don't have a car.";
  if (!atGarage(ctx)) return "That needs a garage.";
  const c = carUpgradeCost(ctx, k);
  if (c === null) return "It's as good as it gets.";
  return P(ctx).money >= c || `It costs $${c}.`;
}
export function upgradeCar(ctx, k) {
  const car = P(ctx).car, c = carUpgradeCost(ctx, k);
  money(ctx, -c); car.upg[k] = (car.upg[k] || 0) + 1;
  return { text: `${ctx.data.CAR_UPGRADES[k].n}: level ${car.upg[k]}.` };
}
/** the one travel-cost rule */
export function travelCost(ctx) {
  const car = P(ctx).car;
  if ((P(ctx).flags.freeTravel || 0) >= today(ctx)) return 0; // wings, or something like them
  return ctx.data.TRAVEL_COST[car ? 1 + (car.upg.engine || 0) : 0];
}
export const travelSlots = (ctx) => (P(ctx).car ? 4 - Math.min(2, P(ctx).car.upg.engine || 0) : 5);
function carWeek(ctx) {
  const car = P(ctx)?.car; if (!car?.upg.trunk) return;
  const t = car.upg.trunk;
  give(ctx, "salt", 2);
  if (t >= 2) { give(ctx, "stake"); if (!has(ctx, "silver_knife") && ctx.rng.chance(0.3)) give(ctx, "silver_knife"); }
  if (t >= 3) give(ctx, "holy_water");
}

export function registerEconomy(ctx) {
  ctx.bus.on("day", () => havensDay(ctx), 67);
  ctx.bus.on("week", () => carWeek(ctx), 62);
}
