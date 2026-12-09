// Storylets that drive arcs (data/arcs.js) and faction trials.

export const ARC_STORIES = {
  // ---- faction trials: the step between ranks 1-2 and 2-3 ----
  faction_trial: {
    title: "The Trial", on: ["talk", "listen", "arrive", "ambient", "rest"], w: 6, cd: 5,
    req: [{ q: "trialDue" }],
    roles: { elder: { who: "npc", where: "city", fac: "$myFac", rank: { gte: 1 } }, enemy: { who: "npc", where: "city", hostileTo: "$myFac", leader: false } },
    text: "{elder} finds you. \"There's talk of raising you up. Before that happens, people want to see what you'll do for us.\" The name {elder.they} gives you is {enemy}, of {enemy.fac}.",
    choices: [
      { t: "Deal with {enemy}.", fight: { foes: [{ npc: "$enemy" }], why: "Your trial", lethal: true, onWin: [{ fx: "trialPass" }, { fx: "opinion", n: "$elder", v: 15, note: "Passed your trial" }] }, ok: { text: "You go to find {enemy}." } },
      { t: "Make {enemy} an offer they can't refuse.", check: { stat: "cha", skill: "command", dc: 15 },
        ok: { text: "{enemy} backs down in front of witnesses. That counts for more than a body.", fx: [{ fx: "trialPass" }, { fx: "drive", n: "$enemy", k: "fear", v: 0.3 }] },
        fail: { text: "{enemy} laughs at you. Word gets around. Try again another time.", fx: [{ fx: "standing", f: "$myFac", v: -3, why: "Fumbled your trial" }] } },
      { t: "\"Not like this.\"", ok: { text: "{elder} shrugs. \"Then you stay where you are.\"" } },
    ],
  },

  // when there's no enemy of yours in town to test you against, the trial is a task
  faction_trial_task: {
    title: "The Trial", on: ["talk", "listen", "arrive", "ambient", "rest"], w: 4, cd: 5,
    req: [{ q: "trialDue" }],
    roles: { elder: { who: "npc", where: "city", fac: "$myFac", optional: true } },
    text: "Word comes down from {myFac}: before you rise, you'll be tested. There's a nest of something under {d} that nobody else wants to go near.",
    choices: [
      { t: "Clear it out.", fight: { foes: [{ tpl: "revenant", count: 2 }], why: "Your trial", deadly: false, onWin: [{ fx: "trialPass" }] }, ok: { text: "You go down with a light and a weapon." } },
      { t: "Find a smarter way.", check: { stat: "wit", skill: "lore", dc: 15 },
        ok: { text: "You learn what it is, what it wants, and how to send it somewhere else. No one is hurt. That impresses them more than a fight would have.", fx: [{ fx: "trialPass" }] },
        fail: { text: "Your clever plan goes nowhere. Try again another time." } },
    ],
  },

  // ---- Blood Calls (a_sire) ----
  sire_return: {
    title: "Your Maker", on: ["arrive", "rest"], w: 3, once: true,
    req: [{ q: "kind", in: ["vampire", "crossing"] }, { q: "arc", id: "a_sire" }, { q: "lvl", gte: 3 }, { q: "night" }],
    roles: { sire: { who: "npc", where: "city", kind: ["vampire"], rank: { gte: 1 }, notFac: "$myFac" } },
    text: "{sire} is sitting in the dark of your room when you come home. \"You don't remember me. I'd be hurt, if I could still be hurt. I made you.\"",
    choices: [
      { t: "Hear {sire.them} out.", ok: { text: "{sire} talks until dawn: about blood, debts, and family. You don't trust a word. You listen to all of them.", fx: [{ fx: "arc", id: "a_sire", stage: 1, npc: "$sire" }, { fx: "relate", a: "you", b: "$sire", t: "sire", v: 50 }] } },
      { t: "Throw {sire.them} out.", ok: { text: "{sire} goes, smiling. \"You'll come looking for me. They always do.\"", fx: [{ fx: "arc", id: "a_sire", stage: 1, npc: "$sire" }, { fx: "opinion", n: "$sire", v: -10 }] } },
    ],
  },
  sire_favor: {
    title: "A Favor for Family", on: ["arrive", "talk", "rest"], w: 4, cd: 3,
    req: [{ q: "arc", id: "a_sire", stage: 1, wait: 4 }, { q: "night" }],
    roles: { sire: { who: "npc", arcNpc: "a_sire" }, mark: { who: "npc", where: "city", hostileTo: "$sire.fac", leader: false } },
    text: "{sire} wants {mark} dead. \"{mark.they} took something of mine a long time ago. Family helps family.\"",
    choices: [
      { t: "Do it.", fight: { foes: [{ npc: "$mark" }], why: "A favor for your maker", lethal: true, onWin: [{ fx: "arc", id: "a_sire", stage: 2 }, { fx: "opinion", n: "$sire", v: 30, note: "Did as they asked" }, { fx: "meter", k: "power", v: 20 }] }, ok: { text: "You go." } },
      { t: "Warn {mark} instead.", ok: { text: "{mark} leaves town that night. {sire} will know who warned {mark.them}.", fx: [{ fx: "goal", n: "$mark", t: "flee" }, { fx: "opinion", n: "$mark", v: 25 }, { fx: "opinion", n: "$sire", v: -30, note: "Betrayed them" }, { fx: "arc", id: "a_sire", stage: 2 }, { fx: "meter", k: "moral", v: 4 }] } },
    ],
  },
  sire_lost: {
    title: "Blood Calls", on: ["rest", "ambient", "listen"], w: 5, once: true,
    req: [{ q: "arcGone", id: "a_sire" }],
    text: "Word reaches you: your maker is gone. Whatever they came here for, they took the answer with them.",
    choices: [{ t: "Let it go.", ok: { text: "Some questions stay open.", fx: [{ fx: "arc", id: "a_sire", failed: true }] } }],
  },
  sire_truth: {
    title: "The Night You Were Made", on: ["rest", "arrive"], w: 5, cd: 3,
    req: [{ q: "arc", id: "a_sire", stage: 2, wait: 5 }, { q: "night" }],
    roles: { sire: { who: "npc", arcNpc: "a_sire" } },
    text: "{sire} tells you the truth at last: you weren't made out of love, or even hunger. You were made as a gift for someone in {sire.fac}, and the gift is overdue.",
    choices: [
      { t: "End this. Tonight.", fight: { foes: [{ npc: "$sire" }], why: "Your maker", lethal: true, noFlee: true, onWin: [{ fx: "arc", id: "a_sire", done: true }, { fx: "xp", v: 150 }, { fx: "meter", k: "moral", v: 5 }, { fx: "journal", text: "Nobody owns you now.", tone: "good" }] }, ok: { text: "You were made to be someone's. You'd rather be no one's." } },
      { t: "Go with {sire.them}, and find out who it is.", ok: { text: "You meet the one you were made for. You're not what they expected. In the end, they ask you to stay, as an equal.", fx: [{ fx: "arc", id: "a_sire", done: true }, { fx: "standing", f: "$sire.fac", v: 25, why: "Your maker's gift, kept" }, { fx: "xp", v: 120 }, { fx: "meter", k: "moral", v: -4 }] } },
      { t: "Walk away.", check: { stat: "wil", dc: 14 }, ok: { text: "The blood pulls. You don't go. It's the hardest thing you've ever done.", fx: [{ fx: "arc", id: "a_sire", done: true }, { fx: "xp", v: 100 }, { fx: "meter", k: "moral", v: 8 }] },
        fail: { text: "You can't. Your feet carry you after {sire.them}.", fx: [{ fx: "meter", k: "pressure", v: 20 }] } },
    ],
  },

  // ---- The Heartwood (a_heartwood) ----
  heartwood_wilt: {
    title: "The Heartwood", on: ["arrive", "patrol"], w: 4, once: true,
    req: [{ q: "city", in: ["ashgrove"] }, { q: "arc", id: "a_heartwood" }, { q: "use", in: ["sacred", "wild"] }],
    text: "The great tree in the Preserve has black veins in its bark. The birds won't land on it. Everyone in Ashgrove who can feel these things has been sleeping badly.",
    choices: [
      { t: "Find out what's wrong.", check: { stat: "wit", skill: "lore", dc: 12 },
        ok: { text: "The rot started at the roots, and it's not natural. Something has been put into the ground.", fx: [{ fx: "arc", id: "a_heartwood", stage: 1 }, { fx: "xp", v: 25 }] },
        fail: { text: "You can't read it. But you know someone has to.", fx: [{ fx: "arc", id: "a_heartwood", stage: 0 }] } },
      { t: "Not your problem.", ok: { text: "The tree groans in the wind as you go." } },
    ],
  },
  heartwood_retry: {
    title: "The Heartwood", on: ["arrive"], w: 3, cd: 5,
    req: [{ q: "arc", id: "a_heartwood", stage: 0, wait: 2 }, { q: "city", in: ["ashgrove"] }],
    text: "The black veins in the Heartwood have spread.",
    choices: [
      { t: "Look closer.", check: { stat: "wit", skill: "lore", dc: 11 }, ok: { text: "Poison, at the roots, and the work of human hands.", fx: [{ fx: "arc", id: "a_heartwood", stage: 1 }, { fx: "xp", v: 20 }] }, fail: { text: "Nothing you can read." } },
    ],
  },
  heartwood_poisoner: {
    title: "Root Rot", on: ["listen", "arrive", "patrol"], w: 4, cd: 3,
    req: [{ q: "arc", id: "a_heartwood", stage: 1, wait: 1 }, { q: "city", in: ["ashgrove"] }],
    roles: { culprit: { who: "npc", where: "city", fac: ["hpc", "meridian", "families", "throne"], pick: "strongest" } },
    text: "Barrels in a lockup by the Preserve, an invoice from a company nobody's heard of, and a name: {culprit} of {culprit.fac}. They want the land under the Heartwood dead and cheap.",
    choices: [
      { t: "Stop {culprit.them} the hard way.", fight: { foes: [{ npc: "$culprit" }], why: "The poisoner of the Heartwood", lethal: true, onWin: [{ fx: "arc", id: "a_heartwood", stage: 2 }, { fx: "standing", f: "moonbound", v: 6, why: "Defended the Heartwood" }] }, ok: { text: "You go to the lockup at night." } },
      { t: "Expose them.", check: { stat: "cha", skill: "streetwise", dc: 13 },
        ok: { text: "The story's in the paper by Friday. {culprit.fac} pull out of Ashgrove's land deals, for now.", fx: [{ fx: "arc", id: "a_heartwood", stage: 2 }, { fx: "standing", f: "$culprit.fac", v: -15, why: "Exposed their poisoning" }, { fx: "res", f: "$culprit.fac", k: "secrecy", v: -10 }, { fx: "rumor", text: "Somebody's been poisoning the old tree in the Preserve. The papers say it was a land deal." }] },
        fail: { text: "Nobody prints it. Somebody makes sure of that.", fx: [] } },
    ],
  },
  heartwood_rite: {
    title: "Healing the Heartwood", on: ["arrive"], w: 5, cd: 2,
    req: [{ q: "arc", id: "a_heartwood", stage: 2 }, { q: "city", in: ["ashgrove"] }, { q: "tag", in: ["grove"] }],
    text: "The poison has stopped. What's left is the damage. The Heartwood needs someone to sing it back, and you're the one standing here.",
    choices: [
      { t: "Work the rite.", check: { stat: "wil", skill: "ritual", dc: 14 },
        ok: { text: "Green comes back into the bark while you watch. The whole town sleeps easy that night.", fx: [{ fx: "arc", id: "a_heartwood", done: true }, { fx: "balance", d: "$d", pr: "wildgrowth", v: 10 }, { fx: "strain", d: "$d", v: -10 }, { fx: "xp", v: 150 }, { fx: "meter", k: "moral", v: 6 }, { fx: "standing", f: "covens", v: 10, why: "Healed the Heartwood" }, { fx: "tally", k: "rites" }] },
        fail: { text: "Not enough. Not yet. The tree will wait for you.", fx: [{ fx: "hp", v: -10 }] } },
      { t: "Ask the Covens to do it with you.", req: [{ q: "standing", f: "covens", gte: 20 }],
        ok: { text: "Thirteen of you in a ring around the Heartwood until dawn. It lives.", fx: [{ fx: "arc", id: "a_heartwood", done: true }, { fx: "balance", d: "$d", pr: "wildgrowth", v: 8 }, { fx: "xp", v: 100 }, { fx: "standing", f: "covens", v: 6, why: "Healed the Heartwood" }] } },
    ],
  },

  // ---- The Ledger (a_ledger) ----
  ledger_found: {
    title: "A Dead Hunter's Notebook", on: ["patrol", "arrive"], w: 2, once: true,
    req: [{ q: "kind", in: ["mortal", "practitioner"] }, { q: "arc", id: "a_ledger" }, { q: "tally", k: "cases", gte: 1 }],
    roles: { mark: { who: "npc", where: "city", notKind: ["mortal"], kind: ["vampire", "ravenous", "infernal", "skinchanger"], pick: "strongest" } },
    text: "In a motel room the police already cleared, behind the vent: a hunter's notebook. Thirty years of names, most crossed out. The last one isn't: {mark}.",
    choices: [
      { t: "Keep it, and start reading.", ok: { text: "The hunter who kept this book died getting close to {mark}. You'll be more careful.", fx: [{ fx: "arc", id: "a_ledger", stage: 1, npc: "$mark" }, { fx: "xp", v: 20 }] } },
      { t: "Give it to the Lantern Society.", ok: { text: "They thank you, and file it. It'll sit in a box for another thirty years.", fx: [{ fx: "standing", f: "lantern", v: 10, why: "Brought them a hunter's notebook" }, { fx: "arc", id: "a_ledger", failed: true }] } },
    ],
  },
  ledger_proof: {
    title: "Following the Ledger", on: ["listen", "talk", "patrol"], w: 4, cd: 3,
    req: [{ q: "arc", id: "a_ledger", stage: 1, wait: 3 }],
    roles: { mark: { who: "npc", arcNpc: "a_ledger" } },
    text: "The notebook was right. You find the pattern the hunter found: {mark} feeds in {d} once a month, and the people {mark.they} takes are the ones nobody reports missing.",
    choices: [
      { t: "Build a case first.", check: { stat: "wit", skill: "investigation", dc: 13 },
        ok: { text: "Photos, dates, a witness who'll talk. When you move, you'll know exactly what you're facing.", fx: [{ fx: "arc", id: "a_ledger", stage: 2 }, { fx: "flag", k: "ledgerReady" }] },
        fail: { text: "{mark} notices someone watching. The pattern changes.", fx: [{ fx: "arc", id: "a_ledger", stage: 2 }] } },
      { t: "Go now, before anyone else disappears.", ok: { text: "No more waiting.", fx: [{ fx: "arc", id: "a_ledger", stage: 2 }] } },
    ],
  },
  ledger_lost: {
    title: "Someone Else's Ending", on: ["rest", "ambient", "listen"], w: 5, once: true,
    req: [{ q: "arcGone", id: "a_ledger" }],
    text: "The last name in the notebook is out of reach now: dead, gone, or locked away by somebody else. You cross it out anyway.",
    choices: [{ t: "Close the notebook.", ok: { text: "It isn't the ending the hunter wanted. It's an ending.", fx: [{ fx: "arc", id: "a_ledger", done: true }, { fx: "xp", v: 40 }] } }],
  },
  ledger_end: {
    title: "The Last Name", on: ["arrive", "patrol"], w: 5, cd: 2,
    req: [{ q: "arc", id: "a_ledger", stage: 2, wait: 1 }, { q: "night" }],
    roles: { mark: { who: "npc", arcNpc: "a_ledger" } },
    text: "{mark} is alone tonight. The notebook is in your jacket. Thirty years of names, and this is the last one.",
    choices: [
      { t: "Cross it out.", fight: { foes: [{ npc: "$mark" }], why: "The last name in the ledger", lethal: true, onWin: [{ fx: "arc", id: "a_ledger", done: true }, { fx: "xp", v: 160 }, { fx: "standing", f: "roadhouse", v: 15, why: "Finished a dead hunter's work" }, { fx: "tally", k: "cases" }] }, ok: { text: "You step out of the dark." } },
    ],
  },
};
