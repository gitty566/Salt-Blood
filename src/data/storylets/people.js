// Storylets driven by the people in the world: their bonds, goals and grudges.

export const PEOPLE = {
  avenger: {
    title: "Someone Is Asking About You", on: ["hunted"], w: 3, cd: 8,
    roles: { foe: { who: "npc", where: "city", goalYou: true } },
    text: "Word reaches you that {foe} has been asking around: where you sleep, who you drink with, when you're alone. You know why. {foe.they} hasn't forgiven you for what happened.",
    choices: [
      { t: "Go to {foe.them} first. End it.", fight: { foes: [{ npc: "$foe" }], why: "Settling it with {foe}", lethal: true }, ok: { text: "You find {foe} before {foe.they} finds you." } },
      { t: "Meet {foe.them} and talk it through.", check: { stat: "cha", skill: "persuasion", dc: 15 },
        ok: { text: "It takes most of the night. {foe} doesn't forgive you, but {foe.they} lets it go.", fx: [{ fx: "goal", n: "$foe", t: "protect" }, { fx: "opinion", n: "$foe", v: 25, note: "Talked it out" }, { fx: "meter", k: "moral", v: 2 }] },
        fail: { text: "Halfway through, {foe} pulls a knife.", fx: [] }, fight: { foes: [{ npc: "$foe" }], why: "Talks failed with {foe}", lethal: false } },
      { t: "Lie low for a few days.", fx: [{ fx: "lose", slots: 8 }], ok: { text: "You keep your head down. {foe.they} will still be out there." } },
    ],
  },

  forbidden: {
    title: "Lovers Across the Line", on: ["listen", "arrive"], w: 1.2, cd: 30,
    roles: { a: { who: "npc", where: "city" }, b: { who: "npc", where: "city", relTo: { role: "a", t: "lover" }, hostileTo: "$a.fac" } },
    text: "You see {a} slip out of a side door with {b}. {a} is {a.fac}; {b} is {b.fac}. Their people are at each other's throats. They see you see them.",
    choices: [
      { t: "Nod and keep walking. It's not your business.", ok: { text: "{a} mouths a thank-you. You have two friends you didn't have before.", fx: [{ fx: "opinion", n: "$a", v: 20, note: "Kept their secret" }, { fx: "opinion", n: "$b", v: 20, note: "Kept their secret" }, { fx: "meter", k: "moral", v: 1 }] } },
      { t: "Tell {a.fac} what their own is doing.", ok: { text: "{a.fac} thank you, coldly. You don't ask what they'll do.", fx: [{ fx: "standing", f: "$a.fac", v: 8, why: "Reported a traitor" }, { fx: "opinion", n: "$a", v: -60, note: "Sold them out" }, { fx: "drive", n: "$a", k: "fear", v: 0.3 }, { fx: "wound", n: "$b", days: 10, p: 0.5 }, { fx: "meter", k: "moral", v: -3 }] } },
      { t: "Let them know their secret has a price.", check: { stat: "cha", skill: "streetwise", dc: 12 },
        ok: { text: "They pay. They hate you for it.", fx: [{ fx: "money", v: 150 }, { fx: "opinion", n: "$a", v: -40, note: "Blackmailed them" }, { fx: "opinion", n: "$b", v: -40, note: "Blackmailed them" }, { fx: "meter", k: "moral", v: -2 }] },
        fail: { text: "{b} laughs at you. Then {b.they} tells everyone you tried.", fx: [{ fx: "opinion", n: "$b", v: -50 }, { fx: "standing", f: "$b.fac", v: -6, why: "Tried to blackmail one of theirs" }] } },
    ],
  },

  defector: {
    title: "Wanting Out", on: ["talk", "listen"], w: 1.3, cd: 25,
    roles: { n: { who: "npc", where: "city", goal: "defect" } },
    text: "{n} catches you by the sleeve. Quietly: {n.they} wants out of {n.fac}. They'll kill {n.them} if they find out, and {n.they} doesn't know anyone else to ask.",
    choices: [
      { t: "Help {n.them} disappear.", check: { stat: "wit", skill: "streetwise", dc: 13 },
        ok: { text: "A bus ticket, a new name, a cousin in another state. {n} is gone by morning, and grateful.", fx: [{ fx: "opinion", n: "$n", v: 40, note: "Got them out" }, { fx: "goal", n: "$n", t: "flee" }, { fx: "standing", f: "$n.fac", v: -4, why: "Helped a defector" }, { fx: "meter", k: "moral", v: 3 }, { fx: "xp", v: 30 }] },
        fail: { text: "Someone from {n.fac} was watching the bus station.", fx: [{ fx: "standing", f: "$n.fac", v: -10, why: "Caught helping a defector" }, { fx: "wound", n: "$n", days: 12 }] } },
      { t: "Turn {n.them} in to {n.fac}.", ok: { text: "{n.fac} are grateful. You don't see {n} again.", fx: [{ fx: "standing", f: "$n.fac", v: 12, why: "Turned in a defector" }, { fx: "kill", n: "$n", cause: "disappeared after trying to leave", p: 0.6 }, { fx: "meter", k: "moral", v: -5 }] } },
      { t: "\"I can't get involved.\"", ok: { text: "{n} nods like {n.they} expected it." } },
    ],
  },

  climber: {
    title: "The Lieutenant's Offer", on: ["talk"], w: 1.5, cd: 30,
    roles: { n: { who: "npc", focus: true, goal: "rise", rank: { gte: 1 } } },
    text: "{n} lowers {n.their} voice. The people running {n.fac} are old and slow, {n.they} says, and things are going to change. When they do, {n.they}'ll remember who stood where.",
    choices: [
      { t: "\"Count me in.\"", ok: { text: "{n} smiles. You've made a friend, and possibly an enemy you haven't met yet.", fx: [{ fx: "opinion", n: "$n", v: 25, note: "Backed their rise" }, { fx: "drive", n: "$n", k: "ambition", v: 0.15 }, { fx: "flag", k: "backedClimber", v: "$n" }] } },
      { t: "Warn {n.fac}'s leadership.", ok: { text: "They thank you. {n} is watched from now on, and knows who to blame.", fx: [{ fx: "standing", f: "$n.fac", v: 10, why: "Warned of a plot" }, { fx: "opinion", n: "$n", v: -60, note: "Informed on them" }, { fx: "drive", n: "$n", k: "loyalty", v: -0.2 }] } },
      { t: "Say nothing either way.", ok: { text: "{n} reads your silence as a maybe." } },
    ],
  },

  vengeance_ask: {
    title: "A Debt of Blood", on: ["listen", "talk"], w: 1.2, cd: 30,
    roles: { a: { who: "npc", where: "city", goal: "avenge" }, t: { who: "npc", goalTargetOf: "a" } },
    text: "{a} hasn't slept properly in weeks. {t} killed someone {a.they} loved, and {a.they} wants {t.them} dead. {a.they} can't do it alone. {a.they} is asking you.",
    choices: [
      { t: "Do it for {a.them}.", fight: { foes: [{ npc: "$t" }], why: "Avenging {a}'s loss", lethal: true, onWin: [{ fx: "opinion", n: "$a", v: 50, note: "Avenged their loss" }, { fx: "goal", n: "$a", t: "protect" }] }, ok: { text: "You go looking for {t}." } },
      { t: "Talk {a.them} out of it.", check: { stat: "cha", skill: "persuasion", dc: 14 },
        ok: { text: "{a} cries for the first time since it happened. The hunt is over.", fx: [{ fx: "goal", n: "$a", t: "protect" }, { fx: "opinion", n: "$a", v: 15 }, { fx: "meter", k: "moral", v: 3 }] },
        fail: { text: "{a} walks out. {a.they}'ll do it alone.", fx: [{ fx: "opinion", n: "$a", v: -10 }] } },
      { t: "Warn {t}.", ok: { text: "{t} owes you now. {a} will never know.", fx: [{ fx: "opinion", n: "$t", v: 30, note: "Warned them" }, { fx: "drive", n: "$t", k: "fear", v: 0.2 }] } },
    ],
  },

  friend_debt: {
    title: "A Friend in Trouble", on: ["ambient", "arrive"], w: 1, cd: 25,
    roles: { f: { who: "npc", where: "city", withYou: "friend" }, shark: { who: "npc", where: "city", mortalFront: true, rank: { lte: 1 } } },
    text: "{f} calls you at an hour nobody calls. {f.they} owes money to {shark} of {shark.fac}, and {shark.they}'s stopped being patient.",
    choices: [
      { t: "Cover the debt ($120).", cost: { money: 120 }, ok: { text: "{f} doesn't know how to thank you, so {f.they} hugs you too hard.", fx: [{ fx: "opinion", n: "$f", v: 25, note: "Paid off their debt" }, { fx: "meter", k: "moral", v: 2 }] } },
      { t: "Have a word with {shark}.", check: { stat: "cha", skill: "streetwise", dc: 13 },
        ok: { text: "{shark} decides {f}'s debt is forgiven. Something in how you said it.", fx: [{ fx: "opinion", n: "$f", v: 30, note: "Got them clear" }, { fx: "opinion", n: "$shark", v: -15 }] },
        fail: { text: "{shark} doesn't like being told things.", fx: [] }, fight: { foes: [{ npc: "$shark" }], why: "Leaning on {shark}", lethal: false, onWin: [{ fx: "opinion", n: "$f", v: 30 }, { fx: "standing", f: "$shark.fac", v: -5, why: "Roughed up their collector" }] } },
      { t: "\"I can't help you this time.\"", ok: { text: "{f} goes quiet on the line, then hangs up.", fx: [{ fx: "opinion", n: "$f", v: -15 }, { fx: "wound", n: "$f", days: 6, p: 0.5 }] } },
    ],
  },

  stranger_bond: {
    title: "Someone Worth Knowing", on: ["arrive", "listen"], w: 0.8, cd: 15,
    req: [{ q: "use", in: ["social", "public"] }],
    roles: { n: { who: "npc", where: "here", opinion: { gte: -10, lte: 30 } } },
    text: "{n} ends up next to you, and somehow you're still talking an hour later. {n.they} is a {n.kind}, you'd guess, though {n.they} hasn't said.",
    choices: [
      { t: "Buy the next round ($15).", cost: { money: 15 }, ok: { text: "You leave with a phone number and a standing invitation.", fx: [{ fx: "opinion", n: "$n", v: 25, note: "A good night out" }] } },
      { t: "Ask what {n.they} really is.", check: { stat: "wit", skill: "lore", dc: 12 },
        ok: { text: "{n} laughs and tells you. You're the first in a long time who asked right.", fx: [{ fx: "opinion", n: "$n", v: 15 }, { fx: "xp", v: 15 }] },
        fail: { text: "Wrong question. {n} finds somewhere else to be.", fx: [{ fx: "opinion", n: "$n", v: -10 }] } },
      { t: "Ask {n.them} to watch your back for a while.", req: [{ q: "party", lte: 2 }], check: { stat: "cha", skill: "command", dc: 15 },
        ok: { text: "{n} shrugs. Why not? It beats being alone.", fx: [{ fx: "party", n: "$n" }, { fx: "opinion", n: "$n", v: 15 }] },
        fail: { text: "\"I don't know you that well.\"" } },
    ],
  },

  companion_doubt: {
    title: "Second Thoughts", on: ["rest", "ambient"], w: 1.5, cd: 20,
    req: [{ q: "party", gte: 1 }, { q: "moral", lte: 40 }],
    roles: { c: { who: "npc", where: "city", inParty: true, opinion: { lte: 60 } } },
    text: "{c} has been quiet. Finally: \"I've seen what you do. I don't know if I can keep watching.\"",
    choices: [
      { t: "Promise to do better.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "{c} wants to believe you. For now, that's enough.", fx: [{ fx: "opinion", n: "$c", v: 10 }, { fx: "meter", k: "moral", v: 2 }] },
        fail: { text: "{c} packs a bag.", fx: [{ fx: "leave", n: "$c" }, { fx: "opinion", n: "$c", v: -20 }] } },
      { t: "\"Then go.\"", ok: { text: "{c} goes.", fx: [{ fx: "leave", n: "$c" }, { fx: "opinion", n: "$c", v: -30 }] } },
    ],
  },
};
