// District control, prosperity, danger and Pressure balance.

import { clamp } from "../core/state.js";
import { D, ctl, ctlTotal, membersOf, districtsOf, today, alive, npcs } from "./util.js";

/**
 * Move `amount` control points in district d to `fac`.
 * Taken from `from` if given (up to what it holds), otherwise from unclaimed
 * space first, then proportionally from every other holder.
 * Negative amount removes control from fac (it becomes unclaimed).
 * Returns the amount actually moved.
 */
export function shiftControl(ctx, dId, fac, amount, from = null) {
  const d = D(ctx, dId);
  if (!d || !amount) return 0;
  if (amount < 0) {
    const take = Math.min(ctl(d, fac), -amount);
    d.control[fac] = ctl(d, fac) - take;
    if (d.control[fac] <= 0.01) delete d.control[fac];
    return -take;
  }
  let need = amount, got = 0;
  if (from) {
    const take = Math.min(ctl(d, from), need);
    d.control[from] = ctl(d, from) - take;
    if (d.control[from] <= 0.01) delete d.control[from];
    got += take; need -= take;
    // whatever the victim didn't hold can still come from free space
    const free = Math.max(0, 100 - ctlTotal(d));
    const t2 = Math.min(free, need * 0.5);
    got += t2;
  } else {
    const free = Math.max(0, 100 - ctlTotal(d));
    const t1 = Math.min(free, need);
    got += t1; need -= t1;
    if (need > 0) {
      const others = Object.keys(d.control).filter((f) => f !== fac);
      const tot = others.reduce((a, f) => a + d.control[f], 0);
      if (tot > 0) {
        for (const f of others) {
          const take = Math.min(d.control[f], (need * d.control[f]) / tot);
          d.control[f] -= take; got += take;
          if (d.control[f] <= 0.01) delete d.control[f];
        }
      }
    }
  }
  d.control[fac] = ctl(d, fac) + got;
  normalize(d);
  return got;
}

export function normalize(d) {
  const tot = ctlTotal(d);
  if (tot > 100) for (const f in d.control) d.control[f] = (d.control[f] * 100) / tot;
  for (const f in d.control) if (!(d.control[f] > 0.01)) delete d.control[f];
}

/** strength a faction can bring to bear in a district right now */
export function presence(ctx, dId, fac) {
  const d = D(ctx, dId);
  let p = 0;
  for (const n of membersOf(ctx, fac, d.city)) {
    if (n.status !== "ok") continue;
    p += n.might * (n.home === dId ? 1 : 0.25);
  }
  return p;
}

/** daily upkeep of districts */
export function districtsDay(ctx) {
  const S = ctx.S;
  // who has members based in each district
  const based = {}, mightAt = {};
  for (const n of npcs(ctx, alive)) {
    if (!n.fac || n.status === "jailed") continue;
    const k = n.home; (based[k] ||= {})[n.fac] = (based[k][n.fac] || 0) + 1;
    (mightAt[k] ||= {})[n.fac] = (mightAt[k][n.fac] || 0) + n.might;
  }
  for (const id in S.world.districts) {
    const d = S.world.districts[id];
    // control erodes where a faction keeps nobody, unless guarded
    for (const f in d.control) {
      const here = based[id]?.[f] || 0;
      const guarded = (d.guard?.[f] || 0) >= today(ctx);
      if (!here && !guarded) d.control[f] -= 0.35 + d.control[f] * 0.006;
      else if (here && d.control[f] < 15 + here * 6) d.control[f] += 0.08 * here; // a quiet foothold grows slowly
      // you can only hold what you can man: ground beyond your strength slips away
      const cap = 12 + (mightAt[id]?.[f] || 0) * 7 + (guarded ? 10 : 0) + (d.seat === f ? 25 : 0);
      if (d.control[f] > cap) d.control[f] -= (d.control[f] - cap) * 0.02;
      if (d.control[f] <= 0.05) delete d.control[f];
    }
    normalize(d);
    // prosperity drifts to its base, dragged down by danger and strain
    const target = d.base.pros - d.danger * 0.25 - d.strain * 0.2 + (d.boom || 0);
    d.pros = clamp(d.pros + (target - d.pros) * 0.03, 0, 100);
    // danger drifts to base, pushed by strain and recent violence
    const dt = d.base.danger + d.strain * 0.3 + (d.heat || 0);
    d.danger = clamp(d.danger + (dt - d.danger) * 0.05, 0, 100);
    d.heat = Math.max(0, (d.heat || 0) * 0.9 - 0.2);
    d.boom = (d.boom || 0) * 0.97;
    // balance relaxes toward base
    for (const k of ["h", "s", "w"]) d.bal[k] += (d.base.bal[k] - d.bal[k]) * 0.01;
    normBal(d);
  }
}

export function pushBalance(d, pressure, v) {
  const k = { hollowing: "h", stillness: "s", wildgrowth: "w" }[pressure];
  if (!k) return;
  d.bal[k] += v;
  normBal(d);
}
function normBal(d) {
  for (const k of ["h", "s", "w"]) d.bal[k] = Math.max(1, d.bal[k]);
  const t = d.bal.h + d.bal.s + d.bal.w;
  for (const k of ["h", "s", "w"]) d.bal[k] = (d.bal[k] * 100) / t;
}

/** total territory score of a faction across the world (or one city) */
export function territory(ctx, fac, city = null) {
  let t = 0;
  for (const id in ctx.S.world.districts) {
    const d = ctx.S.world.districts[id];
    if (city && d.city !== city) continue;
    t += ctl(d, fac);
  }
  return t;
}

export const cityDistricts = districtsOf;
