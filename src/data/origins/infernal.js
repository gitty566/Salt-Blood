// Infernal: Wrath is the fire you carry; Temptation is the door you hold open for others.
import { p } from "../kits.js";

export const INFERNAL = {
  kind: "infernal",
  paths: [
    {
      id: "i_wrath", n: "Wrath", icon: "flame", d: "Brimstone, cruelty and the joy of breaking things.",
      nodes: [
        { n: "Hellfire Temper", d: "You are always one insult from burning.", mods: { str: 1 }, bonus: { dmgT: { fire: 10 } } },
        { n: "Bigger Hurl", d: "Hurl hits harder.", upgrade: { power: "hurl", pow: 0.3 } },
        { n: "Possess", d: "Slip inside someone and wear them for a while.", ability: "i_possess" },
        { n: "Brimstone Lungs", d: "Brimstone costs less and burns longer.", upgrade: { power: "brimstone", cost: -8, fx: { burn: 3 } } },
        { n: "Pit-Born", d: "The heat of home, everywhere you go.", bonus: { dmg: 15, vs: { celestial: 15, human: 10 } }, resist: { fire: 0.4 } },
      ],
    },
    {
      id: "i_temptation", n: "Temptation", icon: "devil-mask", d: "Want, weakness and the deal that makes everything easy.",
      nodes: [
        { n: "Silver Tongue", d: "You know what everyone wants.", mods: { cha: 1 }, skills: { persuasion: 1 } },
        { n: "Black Eyes", d: "Black Eyes unsettles them deeper.", upgrade: { power: "blackeyes", pow: 0.3 } },
        { n: "Offer a Deal", d: "Anything they want. For a price.", ability: "i_deal" },
        { n: "Comfortable Down Here", d: "The Torment settles into something you can live with.", meter: { pressureDaily: -25, relief: 20 } },
        { n: "Collector", d: "Every soul you hold makes you stronger.", meter: { powerMax: 30, powerDaily: 3 }, bonus: { cash: 15 } },
      ],
    },
  ],
  lineages: {
    demon: {
      id: "i_demon", n: "The Rider", icon: "evil-minion", d: "A demon in a borrowed body, always looking for the next one.",
      nodes: [
        { n: "Thick Skin", d: "This body is a coat. You don't mind if it tears.", hp: 10 },
        { n: "Deeper Possession", d: "Possess holds them longer.", upgrade: { power: "possess", pow: 0.3, cost: -5 } },
        { n: "Black-Eyed Ride", d: "Ride someone anywhere in the city, no matter how far.", ability: "i_ride" },
        { n: "Many Coats", d: "Bodies wear out. You don't.", hp: 15, resist: { phys: 0.15 } },
        { n: "Legion", d: "You are not alone in here.", bonus: { dmg: 12, crit: 6 }, mods: { wil: 1 } },
      ],
    },
    cambion: {
      id: "i_cambion", n: "Half-Born", icon: "broken-heart", d: "Half human, half something else, and both halves hiding.",
      nodes: [
        { n: "Passes for Human", d: "Most days, even you forget.", mods: { cha: 1 }, skills: { stealth: 1 } },
        { n: "Half Strength", d: "Halfborn hits harder.", upgrade: { power: "halfborn", pow: 0.3 } },
        { n: "Pass Among Them", d: "For a couple of days, nothing you do makes a sound.", ability: "i_pass" },
        { n: "Human Heart", d: "Your humanity steadies you.", meter: { relief: 30 }, mods: { wil: 1 } },
        { n: "Best of Both", d: "You took the good parts.", flags: ["quietpower"], hp: 10 },
      ],
    },
    broker: {
      id: "i_broker", n: "The Crossroads", icon: "crossroad", d: "Deals for anyone who comes to the crossroads at midnight.",
      nodes: [
        { n: "Head for Numbers", d: "Every deal balances. In your favor.", mods: { wit: 1 }, bonus: { cash: 15 } },
        { n: "Call the Debt", d: "Call Debt hurts more.", upgrade: { power: "calldebt", pow: 0.3 } },
        { n: "Crossroads Market", d: "Open for business. A few souls a night.", ability: "i_market" },
        { n: "Fine Print", d: "Every contract pays a little more.", meter: { powerMax: 20 }, bonus: { cash: 10 } },
        { n: "The House Always Wins", d: "Luck bends your way.", bonus: { crit: 10, dodge: 8 } },
      ],
    },
    coinbound: {
      id: "i_coinbound", n: "The Coin", icon: "two-coins", d: "Bound to an old coin that knows everyone's price.",
      nodes: [
        { n: "Sharp Eyes", d: "The Coin sees what's hidden.", skills: { investigation: 1, streetwise: 1 } },
        { n: "Thicker Shroud", d: "Shroudform hides you better.", upgrade: { power: "shroudform", cost: -5, pow: 0.2 } },
        { n: "The Coin's Counsel", d: "Spend a memory. Learn what the strongest power in the city is planning.", ability: "i_counsel" },
        { n: "Heavy Coin", d: "The Coin pays back.", bonus: { cash: 20 }, meter: { relief: 20 } },
        { n: "Head or Tails", d: "Flip it and the fight changes.", grant: p("coinflip", "Flip the Coin", "two-coins", 20, { type: "buff", pow: 1.5, fx: { atk: 1.5, dodge: 0.15, turns: 2 }, d: "Heads, you win. Tails, they lose." }) },
      ],
    },
    fallen: {
      id: "i_fallen", n: "Remembered Light", icon: "angel-wings", d: "A fallen angel who still remembers flying.",
      nodes: [
        { n: "Old Grace", d: "Something of what you were.", mods: { wil: 1 }, resist: { holy: 0.3 } },
        { n: "Bright Memory", d: "Heaven's Memory shines brighter.", upgrade: { power: "heavenmemory", pow: 0.3 } },
        { n: "Remember the Light", d: "Kneel in a holy place and remember.", ability: "i_light" },
        { n: "Broken Halo", d: "Holy weapons cut both ways in your hands.", bonus: { dmgT: { holy: 20, choir: 20 } } },
        { n: "Neither Side", d: "Heaven and Hell both want you back. Neither can touch you.", resist: { choir: 0.3, ruin: 0.3 }, hp: 12 },
      ],
    },
  },
  abilities: {
    i_tempt: {
      n: "Tempt", icon: "devil-mask", start: true, target: "npc", who: { where: "here", notKind: ["infernal", "celestial"] },
      d: "Whisper about what they really want. Loyalty is cheaper than they think.",
      cost: { power: 10 }, cd: 2, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} listens a little too long. You can see them starting to want it.", fx: [{ fx: "drive", n: "$t", k: "ambition", v: 0.2 }, { fx: "drive", n: "$t", k: "loyalty", v: -0.25 }, { fx: "opinion", n: "$t", v: 5 }, { fx: "meter", k: "moral", v: -1 }] },
      fail: { text: "{t} laughs at you. Not everyone has a price, it turns out. Or not one you can pay.", fx: [{ fx: "opinion", n: "$t", v: -8 }] },
    },
    i_deal: {
      n: "Offer a Deal", icon: "contract", target: "npc", who: { where: "here", kind: ["mortal", "practitioner"], noBond: true, noLeader: true },
      d: "Give them what they want. Their soul pays out to you a little every week.",
      cost: { power: 15 }, cd: 7, night: true, check: { stat: "cha", skill: "persuasion", dc: 12, vsRank: true },
      ok: { text: "{t} signs in their own blood, smiling. You'll smile longer.", fx: [{ fx: "bind", n: "$t", t: "contract" }, { fx: "opinion", n: "$t", v: 15, note: "Got what they wanted" }, { fx: "meter", k: "moral", v: -3 }] },
      fail: { text: "{t} reads the contract, and then reads it again, and then puts down the pen.", fx: [{ fx: "opinion", n: "$t", v: -12, note: "Offered a deal" }] },
    },
    i_possess: {
      n: "Possess", icon: "body-swapping", target: "npc", who: { where: "here", notKind: ["infernal", "celestial"] },
      d: "Slip inside them. Their people's plans spill, and whatever job they're on goes wrong.",
      cost: { power: 35 }, cd: 5, slots: 2, loud: 2, check: { stat: "wil", skill: "occult", dc: 11, vsMight: true },
      ok: { text: "For an hour you are {t}. You learn everything {t.fac} are up to, and leave them a mess to wake up to.", fx: [{ fx: "possess", n: "$t" }, { fx: "learnOps", f: "$t.fac" }, { fx: "reveal", n: "$t", what: "all" }] },
      fail: { text: "{t} fights you out of their head.", fx: [{ fx: "opinion", n: "$t", v: -30, note: "Something tried to get inside them" }], fight: "{t} knows exactly what you tried." },
    },
    i_ride: {
      n: "Black-Eyed Ride", icon: "evil-minion", lineage: "demon", target: "find", who: { where: "city", rank: { gte: 1 }, notKind: ["infernal", "celestial"], pick: "strongest" },
      d: "Ride the most powerful person you can reach, anywhere in the city.",
      cost: { power: 45 }, cd: 10, slots: 2, loud: 3, check: { stat: "wil", skill: "occult", dc: 12, vsMight: true },
      ok: { text: "{t}'s eyes go black in the middle of a meeting. By the time they come back, you know everything.", fx: [{ fx: "possess", n: "$t" }, { fx: "learnOps", f: "$t.fac" }, { fx: "reveal", n: "$t", what: "all" }, { fx: "res", f: "$t.fac", k: "secrecy", v: -6 }] },
      fail: { text: "{t} is stronger than they look. You're thrown back into your own body, gasping.", fx: [{ fx: "hp", v: -10 }] },
    },
    i_pass: {
      n: "Pass Among Them", icon: "broken-heart", lineage: "cambion", target: "self",
      d: "For two days, your powers make no noise and your enemies don't know you.",
      cost: { power: 20 }, cd: 6,
      ok: { text: "You let the human half come to the front. Nobody looks at you twice.", fx: [{ fx: "state", k: "quiet", days: 2 }, { fx: "state", k: "glamoured", days: 2 }] },
    },
    i_market: {
      n: "Crossroads Market", icon: "crossroad", lineage: "broker", target: "here", night: true, req: [{ q: "use", in: ["public", "neutral", "social", "wild", "work"] }], why: "Nobody comes here to make deals.",
      d: "Open for business. A few of the desperate sign tonight.",
      cost: { power: 25 }, cd: 10, slots: 2, loud: 2,
      ok: { text: "They come one at a time, and none of them read the contract.", fx: [{ fx: "bindHere", t: "contract", max: 2, kinds: ["mortal", "practitioner"] }, { fx: "meter", k: "moral", v: -4 }] },
    },
    i_counsel: {
      n: "The Coin's Counsel", icon: "two-coins", lineage: "coinbound", target: "find", who: { where: "city", rank: { gte: 2 }, notFac: ["$myFac"], pick: "strongest" },
      d: "Give the Coin a memory. It tells you what the strongest power in the city is planning.",
      cost: { moral: -3 }, cd: 5,
      ok: { text: "The Coin lands on its edge. In its face you see {t}, and everything {t.fac} intend.", fx: [{ fx: "learnOps", f: "$t.fac" }, { fx: "reveal", n: "$t", what: "all" }] },
    },
    i_light: {
      n: "Remember the Light", icon: "angel-wings", lineage: "fallen", target: "self", req: [{ q: "use", in: ["sacred"] }], why: "Only in a holy place.",
      d: "Kneel and remember what it was like to fly.",
      cost: {}, cd: 5, slots: 2,
      ok: { text: "For a moment you remember everything, and it hurts in a way that helps.", fx: [{ fx: "meter", k: "moral", v: 6 }, { fx: "meter", k: "pressure", v: -20 }] },
    },
  },
};
