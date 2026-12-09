// Storylets of the street: places, the Hush, money, trouble.

export const STREET = {
  bar_fight: {
    title: "Last Call", on: ["arrive", "listen"], w: 1, cd: 10,
    req: [{ q: "use", in: ["social"] }, { q: "night" }],
    roles: { tough: { who: "npc", where: "here", notKind: ["dead"] } },
    text: "{tough} has had too many and decided you're the reason. The bar goes quiet in the way bars do right before.",
    choices: [
      { t: "Take it outside.", fight: { foes: [{ npc: "$tough" }], why: "Bar fight with {tough}", lethal: false, onWin: [{ fx: "opinion", n: "$tough", v: -15, note: "Beat them in a bar fight" }] }, ok: { text: "The parking lot. Gravel and neon." } },
      { t: "Talk {tough.them} down.", check: { stat: "cha", skill: "persuasion", dc: 11 },
        ok: { text: "By the end you're buying {tough.them} a drink.", fx: [{ fx: "opinion", n: "$tough", v: 15 }] },
        fail: { text: "{tough} swings anyway.", fx: [{ fx: "hp", v: -6 }] } },
      { t: "Leave.", ok: { text: "Someone laughs behind you. Let them." } },
    ],
  },

  mugging: {
    title: "Wrong Street", on: ["arrive"], w: 1, cd: 8,
    req: [{ q: "night" }, { q: "danger", gte: 35 }, { q: "use", in: ["public", "work", "neutral"] }],
    text: "Two of them, one with a knife. \"Wallet. Phone. Don't be stupid.\"",
    choices: [
      { t: "Fight.", fight: { foes: [{ tpl: "thug", count: 2 }], why: "Mugged in {d}", deadly: false }, ok: { text: "You don't hand anything over." } },
      { t: "Hand it over.", ok: { text: "They take $40 and run.", fx: [{ fx: "money", v: -40 }] } },
      { t: "Let them see what you really are.", req: [{ q: "notKind", in: ["mortal"] }], ok: { text: "They see it. They run, screaming. Someone films it from a window.", fx: [{ fx: "strain", d: "$d", v: 6 }] } },
    ],
  },

  courier_job: {
    title: "A Package, No Questions", on: ["listen", "work"], w: 1.2, cd: 12,
    roles: { fixer: { who: "npc", where: "city", mortalFront: true } },
    text: "{fixer} of {fixer.fac} has a package that needs to get across town without the police or anyone else taking an interest. $150, half up front.",
    choices: [
      { t: "Take the job.", check: { stat: "spd", skill: "stealth", dc: 12 },
        ok: { text: "Clean handoff. {fixer} pays the rest and remembers your name.", fx: [{ fx: "money", v: 150 }, { fx: "standing", f: "$fixer.fac", v: 6, why: "Ran a package for them" }, { fx: "opinion", n: "$fixer", v: 10 }, { fx: "xp", v: 15 }] },
        fail: { text: "A patrol car follows you three blocks. You dump the package in a canal. {fixer} is not pleased.", fx: [{ fx: "money", v: 75 }, { fx: "standing", f: "$fixer.fac", v: -8, why: "Lost their package" }] } },
      { t: "Turn it down.", ok: { text: "{fixer} shrugs. There's always someone hungrier." } },
      { t: "Take the money and tip off the police.", ok: { text: "The package never arrives. {fixer.fac} will be asking questions.", fx: [{ fx: "money", v: 75 }, { fx: "standing", f: "$fixer.fac", v: -12, why: "Snitched on a delivery" }, { fx: "res", f: "$fixer.fac", k: "wealth", v: -6 }] } },
    ],
  },

  street_preacher: {
    title: "The Preacher on Canal Street", on: ["arrive"], w: 0.8, cd: 30,
    req: [{ q: "use", in: ["public"] }, { q: "day" }, { q: "notKind", in: ["mortal", "practitioner"] }],
    text: "A street preacher stops mid-sentence and points straight at you. \"That one! Can't you see it? Look at its eyes!\" Some people look. Most don't.",
    choices: [
      { t: "Walk away quickly.", check: { stat: "spd", skill: "stealth", dc: 10 }, ok: { text: "You're gone before anyone decides to believe him." }, fail: { text: "A teenager films the whole thing.", fx: [{ fx: "strain", d: "$d", v: 4 }] } },
      { t: "Smile and play along.", check: { stat: "cha", skill: "persuasion", dc: 12 }, ok: { text: "\"Sir, I just like sunglasses.\" Laughter. The moment passes." }, fail: { text: "Your smile is wrong somehow. People step away from you.", fx: [{ fx: "strain", d: "$d", v: 5 }] } },
    ],
  },

  lost_kid: {
    title: "Lost", on: ["patrol", "arrive"], w: 1, cd: 20,
    req: [{ q: "use", in: ["public", "wild"] }],
    text: "A kid, maybe eight, alone, trying very hard not to cry. Nobody else has stopped.",
    choices: [
      { t: "Get them home.", ok: { text: "A frantic mother, a door slammed in relief. You feel more like yourself than you have in a while.", fx: [{ fx: "meter", k: "moral", v: 4 }, { fx: "meter", k: "pressure", v: -10 }, { fx: "xp", v: 10 }] } },
      { t: "Call it in and wait with them.", ok: { text: "A patrol car, a blanket, a thank-you.", fx: [{ fx: "meter", k: "moral", v: 2 }, { fx: "lose", slots: 1 }] } },
      { t: "Your Hunger notices how alone they are.", req: [{ q: "kind", in: ["vampire", "ravenous"] }, { q: "pressure", gte: 70 }], check: { stat: "wil", dc: 14 },
        ok: { text: "You walk away fast, hands shaking. You did not do it.", fx: [{ fx: "meter", k: "moral", v: 3 }, { fx: "meter", k: "pressure", v: 10 }] },
        fail: { text: "You don't remember the next hour. You'll read about it tomorrow.", fx: [{ fx: "meter", k: "moral", v: -20 }, { fx: "meter", k: "pressure", v: -50 }, { fx: "strain", d: "$d", v: 15 }, { fx: "record", t: "victim", city: "$city", d: "$d", text: "A child went missing near {d}. The search is still going.", vis: 0.9, major: true }] } },
    ],
  },

  body_found: {
    title: "A Body in the Alley", on: ["patrol"], w: 1.2, cd: 12,
    req: [{ q: "strain", gte: 15 }],
    roles: { f: { who: "faction", controlsHere: 15, notMine: true } },
    text: "Behind a dumpster in {d}: a body, a day old. Too pale. Marks that the police will call an animal attack.",
    choices: [
      { t: "Read the scene.", check: { stat: "wit", skill: "investigation", dc: 12 },
        ok: { text: "The marks, the smell, the boots that walked away: this was {f}'s doing, or someone wants it to look that way.", fx: [{ fx: "rumor", text: "{f} left a body behind a dumpster in {d}.", rel: 0.8 }, { fx: "xp", v: 20 }, { fx: "openCase" }] },
        fail: { text: "You can't make sense of it before sirens start up." } },
      { t: "Make it look like an ordinary death.", check: { stat: "wit", skill: "occult", dc: 13 },
        ok: { text: "By morning it's a mugging gone wrong. The Hush holds a little better.", fx: [{ fx: "strain", d: "$d", v: -8 }, { fx: "standing", f: "concordat", v: 3, why: "Cleaned up a mess" }] },
        fail: { text: "Someone sees you moving the body.", fx: [{ fx: "strain", d: "$d", v: 6 }] } },
      { t: "Walk away.", ok: { text: "Not your body, not your problem." } },
    ],
  },

  cops: {
    title: "A Few Questions", on: ["arrive", "patrol"], w: 1.5, cd: 10,
    req: [{ q: "strain", gte: 50 }],
    text: "A detective with tired eyes has a photo of you near where things have been happening. \"Funny how you keep turning up.\"",
    choices: [
      { t: "Lie smoothly.", check: { stat: "cha", skill: "persuasion", dc: 13 }, ok: { text: "{d} is a big district. Lots of people walk through it. The detective lets you go." }, fail: { text: "You're held for questioning until dawn.", fx: [{ fx: "lose", slots: 4 }, { fx: "strain", d: "$d", v: 3 }] } },
      { t: "Cooperate. Tell them nothing useful.", ok: { text: "Three hours in a small room. They have nothing.", fx: [{ fx: "lose", slots: 3 }] } },
      { t: "Push on their mind.", req: [{ q: "kind", in: ["vampire", "fae", "infernal", "celestial"] }], check: { stat: "cha", dc: 12 }, ok: { text: "The detective blinks. Who were they looking for again?", fx: [{ fx: "meter", k: "power", v: -10 }] }, fail: { text: "It doesn't take. Now they're scared of you, and scared cops are dangerous.", fx: [{ fx: "strain", d: "$d", v: 8 }] } },
    ],
  },

  reporter: {
    title: "The Reporter", on: ["ambient", "listen"], w: 1.2, cd: 20,
    req: [{ q: "strain", gte: 40 }],
    text: "A local reporter has a corkboard of photos and string, and they've connected more dots in {d} than anyone should be able to.",
    choices: [
      { t: "Pay them to drop it ($200).", cost: { money: 200 }, ok: { text: "The story dies. The reporter buys a new car.", fx: [{ fx: "strain", d: "$d", v: -12 }] } },
      { t: "Feed them a better, false story.", check: { stat: "wit", skill: "persuasion", dc: 13 }, ok: { text: "Tomorrow's headline: a gas leak. The Hush holds.", fx: [{ fx: "strain", d: "$d", v: -10 }, { fx: "xp", v: 15 }] }, fail: { text: "They see through it, and now you're on the corkboard.", fx: [{ fx: "strain", d: "$d", v: 6 }] } },
      { t: "Let it run.", ok: { text: "The story runs. People in {d} lock their doors earlier.", fx: [{ fx: "strain", d: "$d", v: 8 }] } },
    ],
  },

  night_market: {
    title: "The Night Market", on: ["arrive"], w: 1, cd: 14,
    req: [{ q: "night" }, { q: "use", in: ["social", "neutral"] }],
    text: "Behind a door you've walked past a hundred times: stalls lit by candles, things in jars, a woman selling silence by the ounce.",
    choices: [
      { t: "Buy an ash-heart oak stake ($400).", cost: { money: 400 }, ok: { text: "Wrapped in waxed cloth. It feels heavier than wood should.", fx: [{ fx: "item", id: "ashheart_stake" }] } },
      { t: "Buy a sun-charm ($900).", req: [{ q: "kind", in: ["vampire", "crossing"] }], cost: { money: 900 }, ok: { text: "A plain ring. The witch who sold it wouldn't meet your eyes.", fx: [{ fx: "item", id: "sun_charm" }] } },
      { t: "Buy a nightrue locket ($160).", cost: { money: 160 }, ok: { text: "Dried flowers under glass.", fx: [{ fx: "item", id: "nightrue_locket" }] } },
      { t: "Sell your trophies.", req: [{ q: "any", of: [{ q: "has", item: "fang" }, { q: "has", item: "wolf_pelt" }, { q: "has", item: "ichor" }, { q: "has", item: "ectoplasm" }, { q: "has", item: "faedust" }] }], ok: { text: "A collector pays cash and asks no questions.", fx: [{ fx: "sellLoot" }] } },
      { t: "Just look.", ok: { text: "You leave with nothing but the smell of cloves." } },
    ],
  },

  gun_shop: {
    title: "Behind the Counter", on: ["arrive"], w: 0.5, cd: 20,
    req: [{ q: "day" }, { q: "use", in: ["work", "public"] }, { q: "money", gte: 60 }],
    text: "The pawn shop owner looks you over and decides you're the kind of customer who gets shown the back room.",
    choices: [
      { t: "Silver knife ($260).", cost: { money: 260 }, ok: { text: "Real silver. Hand-forged.", fx: [{ fx: "item", id: "silver_knife" }] } },
      { t: "Revolver ($300).", cost: { money: 300 }, ok: { text: "Heavy, reliable, unregistered.", fx: [{ fx: "item", id: "revolver" }] } },
      { t: "Kevlar vest ($500).", cost: { money: 500 }, ok: { text: "Police surplus.", fx: [{ fx: "item", id: "kevlar" }] } },
      { t: "A box of supplies ($60).", cost: { money: 60 }, ok: { text: "Salt, lighter fluid, bandages.", fx: [{ fx: "item", id: "salt", n: 2 }, { fx: "item", id: "molotov" }, { fx: "item", id: "bandage", n: 2 }] } },
      { t: "Nothing today.", ok: { text: "\"Come back when you're serious.\"" } },
    ],
  },
};
