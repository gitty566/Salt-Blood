// Shops, crafting, havens and the car.
//
// What a shop sells depends on who controls the district it stands in. Prices
// depend on your standing with that faction: Trusted -20%, Friendly -10%,
// Hostile +30%, and a Hunted customer is turned away.

export const SHOP_BASE = ["bandage", "firstaid", "salt", "knife", "bat", "jacket", "molotov", "painkillers", "energy_drink", "road_flare", "tire_iron"];
export const SHOP_STOCK = {
  watch: ["holy_water", "silver_knife", "stake", "crossbow", "rocksalt_gun", "iron_filings", "sigil_chalk", "st_medal", "kevlar", "hunting_rifle", "salted_coat", "hunters_eye", "silver_dust", "silver_saber"],
  craft: ["sigil_chalk", "hex_bag", "athame", "staff", "iron_ring", "wolfsbane", "smelling_salts", "salt", "ward_stone", "incense"],
  blood: ["blood_bag", "nightrue_locket", "revolver", "duster", "smelling_salts", "lucky_coin", "adrenaline"],
  wild: ["wolfsbane", "machete", "iron_ring", "brine", "sledgehammer", "incense", "flare_gun"],
  cosmic: ["holy_water", "graveblood", "st_medal", "brine", "ward_stone", "lucky_coin"],
  street: ["revolver", "shotgun", "kevlar", "machete", "molotov", "silver_rounds", "biker_leathers", "riot_gear", "flashbang", "adrenaline", "sledgehammer"],
};
// a few places sell specialist stock regardless of who holds the district
export const SHOP_TAGS = { shop: 1, market: 1, garage: 0.5, clinic: 0.5, hospital: 0.5, church: 0.5, library: 0.3 };
export const SELL_RATE = 0.45; // what a shop pays for things you bring in

// crafting: done at home, a haven with a workshop, or a sacred place.
//   needs {item: n}, check {stat, skill, dc}; out {item: n}
export const RECIPES = {
  hex_bag: { n: "Hex bag", needs: { salt: 2, sigil_chalk: 1 }, check: { stat: "wil", skill: "ritual", dc: 11 }, out: { hex_bag: 1 } },
  holy_water: { n: "Holy water", needs: { salt: 1 }, check: { stat: "wil", skill: "ritual", dc: 10 }, out: { holy_water: 2 }, where: ["sacred"] },
  stake: { n: "Whittle stakes", needs: {}, check: { stat: "spd", skill: "melee", dc: 8 }, out: { stake: 1 } },
  molotov: { n: "Molotov cocktails", needs: {}, cost: 8, check: { stat: "wit", dc: 8 }, out: { molotov: 2 } },
  firstaid: { n: "First aid kit", needs: { bandage: 2 }, check: { stat: "wit", skill: "medicine", dc: 10 }, out: { firstaid: 1 } },
  wolfsbane_dart: { n: "Wolfsbane darts", needs: { wolfsbane: 1, iron_filings: 1 }, check: { stat: "wit", skill: "lore", dc: 12 }, out: { nightrue_dart: 2 } },
  iron_ring: { n: "Cold-iron ring", needs: { iron_filings: 3 }, check: { stat: "str", skill: "occult", dc: 12 }, out: { iron_ring: 1 } },
  st_medal: { n: "Blessed medal", needs: { holy_water: 2, grace_ash: 1 }, check: { stat: "wil", skill: "ritual", dc: 13 }, out: { st_medal: 1 } },
  graveblood: { n: "Graveblood", needs: { ectoplasm: 2, blood_bag: 1 }, check: { stat: "wil", skill: "occult", dc: 13 }, out: { graveblood: 1 } },
  brine: { n: "Bottled brine", needs: { salt: 3, ichor: 1 }, check: { stat: "wil", skill: "occult", dc: 12 }, out: { brine: 2 } },
  silver_knife: { n: "Silver-edged knife", needs: { knife: 1, fang: 2 }, cost: 60, check: { stat: "str", skill: "melee", dc: 13 }, out: { silver_knife: 1 } },
  smelling_salts: { n: "Smelling salts", needs: { salt: 1, faedust: 1 }, check: { stat: "wit", skill: "medicine", dc: 11 }, out: { smelling_salts: 2 } },
  wolfsbane: { n: "Dry wolfsbane", needs: { wolf_pelt: 1 }, check: { stat: "wit", skill: "lore", dc: 10 }, out: { wolfsbane: 2 }, where: ["wild"] },
  brimstone_round: { n: "Brimstone shot", needs: { brimstone: 2, salt: 2 }, check: { stat: "wit", skill: "firearms", dc: 13 }, out: { molotov: 3 } },
};

// havens: a place of your own in a district. Price scales with the district's prosperity.
export const HAVEN_PRICE = (pros) => Math.round(600 + pros * 22);
export const HAVEN_UPGRADES = {
  wards: { n: "Wards", d: "Salt lines, sigils and iron in the doorframes. Ambushes at your haven fail more often, and you heal more there.", cost: [250, 600, 1200] },
  workshop: { n: "Workshop", d: "Tools and a bench. Crafting checks are easier (+2 per level).", cost: [200, 500] },
  stash: { n: "Hidden stash", d: "Somewhere to keep things nobody should find. Strain in the district fades faster.", cost: [300, 700] },
  library: { n: "Library", d: "Books you shouldn't own. Study here counts double.", cost: [400, 900] },
  beds: { n: "Spare rooms", d: "Your people sleep here. Companions heal faster and their opinion of you rises.", cost: [300] },
};

// the car
export const CAR_PRICE = 1200;
export const CAR_UPGRADES = {
  engine: { n: "Engine work", d: "Cheaper, faster trips between cities.", cost: [400, 800] },
  trunk: { n: "Trunk arsenal", d: "Restocks every week: salt; at level 2 silver and stakes; at level 3 holy water.", cost: [300, 600, 900] },
  sigils: { n: "Hidden compartments and sigils", d: "Strain you cause fades faster (1 point per level per day where you are).", cost: [350, 700] },
};
export const TRAVEL_COST = [60, 15, 10, 5]; // no car, then by engine level (0, 1, 2)
