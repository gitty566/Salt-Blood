// Storylets of war and politics between the powers: envoys, spies, treaties,
// refugees, leaders and rivals. Every one of them pushes on the stance matrix,
// district control or a running operation.

export const WAR = {
  envoy: {
    title: "Carry a Message", on: ["talk", "listen"], w: 1.3, cd: 20,
    roles: { a: { who: "faction", present: true }, b: { who: "faction", hostileTo: "$a" }, n: { who: "npc", where: "city", fac: "$a", rank: { gte: 1 } } },
    reqAfter: [{ q: "war", a: "$a", b: "$b" }],
    text: "{n} of {a} needs a message carried to {b}, by someone neither side will shoot on sight. \"We're tired. Tell them we're tired.\"",
    choices: [
      { t: "Carry it, word for word.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "{b} listen. They don't agree, but they listen. The war cools a few degrees.", fx: [{ fx: "tension", a: "$a", b: "$b", v: -20 }, { fx: "standing", f: "$a", v: 6, why: "Carried our message" }, { fx: "standing", f: "$b", v: 3, why: "Brought word honestly" }, { fx: "xp", v: 25 }] },
        fail: { text: "{b} hear surrender where there was none. The next raid is worse.", fx: [{ fx: "tension", a: "$a", b: "$b", v: 10 }, { fx: "standing", f: "$a", v: -4, why: "Botched our message" }] } },
      { t: "Change the message to suit yourself.", check: { stat: "cha", skill: "streetwise", dc: 15 },
        ok: { text: "Both sides think the other blinked. Both owe you a little.", fx: [{ fx: "tension", a: "$a", b: "$b", v: -12 }, { fx: "standing", f: "$a", v: 4 }, { fx: "standing", f: "$b", v: 4 }, { fx: "meter", k: "moral", v: -2 }] },
        fail: { text: "The lie comes out within a week. Neither side trusts you now.", fx: [{ fx: "standing", f: "$a", v: -10, why: "Twisted our message" }, { fx: "standing", f: "$b", v: -6 }] } },
      { t: "Refuse.", ok: { text: "{n} nods slowly. \"Then we'll keep killing each other.\"" } },
    ],
  },

  tagged_turf: {
    title: "Fresh Paint", on: ["arrive", "patrol"], w: 1.2, cd: 10,
    roles: { owner: { who: "faction", top: true }, rival: { who: "faction", hostileTo: "$owner", present: true } },
    text: "Overnight someone has painted {rival}'s mark over {owner}'s across half of {d}. By tonight, one of them will have to answer it.",
    choices: [
      { t: "Scrub it off for {owner}.", ok: { text: "Hours of solvent and a sore back. {owner} notices who bothered.", fx: [{ fx: "control", d: "$d", f: "$owner", v: 3 }, { fx: "standing", f: "$owner", v: 4, why: "Cleaned our walls" }, { fx: "lose", slots: 1 }] } },
      { t: "Add {rival}'s mark to a few more walls.", check: { stat: "spd", skill: "stealth", dc: 12 },
        ok: { text: "By morning {d} looks like {rival}'s already won it.", fx: [{ fx: "control", d: "$d", f: "$rival", v: 4, from: "$owner" }, { fx: "standing", f: "$rival", v: 5, why: "Painted for us" }, { fx: "tension", a: "$owner", b: "$rival", v: 6 }] },
        fail: { text: "{owner}'s people catch you with the spray can.", fx: [{ fx: "standing", f: "$owner", v: -10, why: "Caught tagging our walls" }, { fx: "hp", v: -8 }] } },
      { t: "Not your war.", ok: { text: "Paint is just paint, until it isn't." } },
    ],
  },

  spy_offer: {
    title: "Eyes Inside", on: ["talk", "listen"], w: 1, cd: 30,
    roles: { boss: { who: "faction", friendlyToYou: true, present: true }, mark: { who: "faction", hostileTo: "$boss", present: true }, n: { who: "npc", where: "city", fac: "$boss", rank: { gte: 1 } } },
    text: "{n} has a proposition. \"You're on speaking terms with {mark}. We'd like to know what they talk about when they think nobody's listening.\"",
    choices: [
      { t: "Spy for {boss}.", check: { stat: "wit", skill: "stealth", dc: 14 },
        ok: { text: "You bring back plans, names and a weakness. {boss} pays well and remembers longer.", fx: [{ fx: "standing", f: "$boss", v: 12, why: "Spied on {mark} for us" }, { fx: "res", f: "$mark", k: "secrecy", v: -8 }, { fx: "money", v: 200 }, { fx: "xp", v: 25 }] },
        fail: { text: "{mark} work out what you were doing.", fx: [{ fx: "standing", f: "$mark", v: -20, why: "Caught spying" }, { fx: "standing", f: "$boss", v: 3, why: "Tried for us" }] } },
      { t: "Warn {mark} instead.", ok: { text: "{mark} are grateful. {boss} will find out eventually.", fx: [{ fx: "standing", f: "$mark", v: 10, why: "Warned us about a spy" }, { fx: "standing", f: "$boss", v: -12, why: "Betrayed our trust" }, { fx: "tension", a: "$boss", b: "$mark", v: 5 }] } },
      { t: "Decline.", ok: { text: "\"Pity.\"", fx: [{ fx: "standing", f: "$boss", v: -2 }] } },
    ],
  },

  refugees: {
    title: "Leaving {d}", on: ["arrive", "patrol"], w: 1.2, cd: 14,
    req: [{ q: "danger", gte: 50 }],
    text: "A family is loading a car with everything they own. The fighting in {d} has gotten too close. The father asks, very politely, if you know anywhere safe.",
    choices: [
      { t: "Drive them out yourself.", ok: { text: "Two hours each way. The kids fall asleep in the back seat before you're out of {city}.", fx: [{ fx: "meter", k: "moral", v: 6 }, { fx: "meter", k: "pressure", v: -8 }, { fx: "lose", slots: 2 }] } },
      { t: "Give them money for a motel ($100).", cost: { money: 100 }, ok: { text: "The mother hugs you. You don't know what to do with your hands.", fx: [{ fx: "meter", k: "moral", v: 4 }] } },
      { t: "Point them toward a quieter district.", ok: { text: "It's something.", fx: [{ fx: "meter", k: "moral", v: 1 }] } },
    ],
  },

  audience: {
    title: "An Audience", on: ["talk", "arrive"], w: 0.9, cd: 30,
    roles: { l: { who: "npc", where: "city", leader: true } },
    text: "You've been summoned. {l}, who leads {l.fac}, sees you in a room built to make visitors feel small. \"I hear your name a great deal. Tell me why.\"",
    choices: [
      { t: "Impress {l.them}.", check: { stat: "cha", skill: "command", dc: 15 },
        ok: { text: "{l} smiles, which is rarer than it should be. \"Come back when you want work.\"", fx: [{ fx: "standing", f: "$l.fac", v: 12, why: "Impressed our leader" }, { fx: "opinion", n: "$l", v: 20, note: "Held their own in an audience" }, { fx: "xp", v: 30 }] },
        fail: { text: "{l} has already lost interest by the time you finish your first sentence.", fx: [{ fx: "opinion", n: "$l", v: -5 }] } },
      { t: "Ask what {l} wants from {city}.", check: { stat: "wit", skill: "investigation", dc: 13 },
        ok: { text: "{l} tells you, more or less. Now you know where {l.fac} will push next.", fx: [{ fx: "rumor", text: "{l.fac} means to expand. Their leader said as much.", rel: 0.95 }, { fx: "opinion", n: "$l", v: 5 }] },
        fail: { text: "\"That would be telling.\"" } },
      { t: "Be polite, and leave as soon as you can.", ok: { text: "Sometimes the best audience is a short one.", fx: [{ fx: "standing", f: "$l.fac", v: 2 }] } },
    ],
  },

  marked_for_death: {
    title: "A Name on a List", on: ["listen", "talk"], w: 1.3, cd: 14,
    roles: { op: { who: "op", type: ["hunt", "raid"] } },
    reqAfter: [],
    text: "You overhear it in pieces: {op.fac} has a crew moving against {op.target}, in {op.d}, soon.",
    choices: [
      { t: "Warn the target.", ok: { text: "By the time {op.fac} arrive, nobody's home. They'll want to know who talked.", fx: [{ fx: "opBoost", o: "$op", m: 0.4, you: "warn" }, { fx: "standing", f: "$op.fac", v: -6, why: "Someone tipped off our target" }, { fx: "xp", v: 15 }] } },
      { t: "Sell the information to the highest bidder.", check: { stat: "cha", skill: "streetwise", dc: 13 },
        ok: { text: "Someone pays $250 for a time and a place. You don't ask what they'll do with it.", fx: [{ fx: "money", v: 250 }, { fx: "opBoost", o: "$op", m: 0.7, you: "sell" }, { fx: "meter", k: "moral", v: -3 }] },
        fail: { text: "The buyer works for {op.fac}. Awkward.", fx: [{ fx: "standing", f: "$op.fac", v: -8, why: "Tried to sell our plans" }] } },
      { t: "Offer {op.fac} your help.", ok: { text: "An extra pair of hands is always welcome.", fx: [{ fx: "opBoost", o: "$op", m: 1.3, you: "join" }, { fx: "standing", f: "$op.fac", v: 5, why: "Offered to help" }, { fx: "meter", k: "moral", v: -2 }] } },
      { t: "Forget you heard it.", ok: { text: "You try." } },
    ],
  },

  testimony: {
    title: "Before the Tribunal", on: ["ambient", "talk"], w: 1, cd: 30,
    roles: { a: { who: "faction", present: true }, b: { who: "faction", hostileTo: "$a", present: true } },
    text: "The Ash Tribunal is hearing a complaint: {a} accuse {b} of breaking the Accords in {d}. You were in {d} that night, and a grey-suited clerk would like your testimony.",
    choices: [
      { t: "Tell the truth: {b} did it.", ok: { text: "The Tribunal rules against {b}. They will not forget your face.", fx: [{ fx: "morale", f: "$b", v: -8 }, { fx: "res", f: "$b", k: "secrecy", v: -6 }, { fx: "standing", f: "$a", v: 8, why: "Testified for us" }, { fx: "standing", f: "$b", v: -12, why: "Testified against us" }] } },
      { t: "Swear {b} were nowhere near.", check: { stat: "cha", skill: "persuasion", dc: 14 },
        ok: { text: "The complaint is dismissed. {b} owe you, and {a} suspect you lied.", fx: [{ fx: "standing", f: "$b", v: 10, why: "Spoke for us at the Tribunal" }, { fx: "standing", f: "$a", v: -8 }, { fx: "tension", a: "$a", b: "$b", v: 8 }] },
        fail: { text: "The Tribunal sees through it. Perjury before the Accords has a price.", fx: [{ fx: "money", v: -150 }, { fx: "standing", f: "$a", v: -10 }, { fx: "standing", f: "$b", v: -4 }] } },
      { t: "Say you saw nothing clearly.", ok: { text: "The clerk writes it down without expression. Nobody is happy, which may be fair." } },
    ],
  },

  treaty_night: {
    title: "The Signing", on: ["arrive", "listen"], w: 1, cd: 25,
    roles: { a: { who: "faction", present: true }, b: { who: "faction", hostileTo: "$a" } },
    reqAfter: [{ q: "war", a: "$a", b: "$b" }],
    text: "{a} and {b} are meeting tonight in neutral rooms above a restaurant in {d} to talk terms. Half of {city} wants it to work. The other half has guns.",
    choices: [
      { t: "Stand guard.", check: { stat: "wit", skill: "investigation", dc: 13 },
        ok: { text: "You spot the man with the case in the kitchen before he can open it. The talks go on until dawn.", fx: [{ fx: "tension", a: "$a", b: "$b", v: -25 }, { fx: "standing", f: "$a", v: 6, why: "Guarded the talks" }, { fx: "standing", f: "$b", v: 6, why: "Guarded the talks" }, { fx: "xp", v: 30 }] },
        fail: { text: "A window breaks. Shots. Everybody blames everybody.", fx: [{ fx: "tension", a: "$a", b: "$b", v: 15 }, { fx: "hp", v: -10 }] } },
      { t: "Make sure it fails.", check: { stat: "spd", skill: "stealth", dc: 14 },
        ok: { text: "A forged note, an insult nobody meant. The meeting ends in shouting.", fx: [{ fx: "tension", a: "$a", b: "$b", v: 20 }, { fx: "meter", k: "moral", v: -4 }] },
        fail: { text: "Both sides catch you at it. That's one way to unite them.", fx: [{ fx: "standing", f: "$a", v: -15 }, { fx: "standing", f: "$b", v: -15 }, { fx: "tension", a: "$a", b: "$b", v: -10 }] } },
      { t: "Stay home.", ok: { text: "You read about it later." } },
    ],
  },

  dues: {
    title: "Dues", on: ["rest", "talk"], w: 1, cd: 28,
    req: [{ q: "member" }],
    roles: { n: { who: "npc", where: "city", fac: "$myFac", rank: { gte: 1 } } },
    text: "{n} comes by to collect. Everyone in {myFac} pays in: money, work, or blood, depending on what's needed this month.",
    choices: [
      { t: "Pay in cash ($120).", cost: { money: 120 }, ok: { text: "{n} counts it twice and nods.", fx: [{ fx: "standing", f: "$myFac", v: 5, why: "Paid dues" }, { fx: "res", f: "$myFac", k: "wealth", v: 2 }] } },
      { t: "Pay in work.", ok: { text: "Two days of guarding, driving and carrying. Your people see you working.", fx: [{ fx: "standing", f: "$myFac", v: 6, why: "Worked off dues" }, { fx: "res", f: "$myFac", k: "muscle", v: 2 }, { fx: "lose", slots: 3 }] } },
      { t: "\"Next month.\"", ok: { text: "{n} writes it down. People notice who's behind.", fx: [{ fx: "standing", f: "$myFac", v: -6, why: "Behind on dues" }] } },
    ],
  },

  rival_in_ranks: {
    title: "A Rival in the Ranks", on: ["talk", "listen", "ambient"], w: 1.1, cd: 25,
    req: [{ q: "member" }],
    roles: { r: { who: "npc", where: "city", fac: "$myFac", goal: "rise" } },
    text: "{r} wants the same promotion you do, and has been telling people in {myFac} that you can't be trusted.",
    choices: [
      { t: "Outwork {r.them}.", check: { stat: "wil", skill: "command", dc: 13 },
        ok: { text: "A month of doing everything better. People stop listening to {r}.", fx: [{ fx: "standing", f: "$myFac", v: 10, why: "Outworked a rival" }, { fx: "opinion", n: "$r", v: -10 }, { fx: "lose", slots: 2 }] },
        fail: { text: "{r} gets the credit for your best night.", fx: [{ fx: "standing", f: "$myFac", v: -4 }] } },
      { t: "Dig up something on {r}.", check: { stat: "wit", skill: "investigation", dc: 13 },
        ok: { text: "{r} has been skimming. You make sure the right person finds out.", fx: [{ fx: "goal", n: "$r", t: "flee" }, { fx: "drive", n: "$r", k: "fear", v: 0.3 }, { fx: "standing", f: "$myFac", v: 6, why: "Exposed a thief" }, { fx: "opinion", n: "$r", v: -40, note: "Exposed them" }] },
        fail: { text: "{r} hears you've been asking questions.", fx: [{ fx: "opinion", n: "$r", v: -20 }] } },
      { t: "Offer {r.them} a truce.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "You agree to rise together. It might even work.", fx: [{ fx: "opinion", n: "$r", v: 30, note: "Offered a truce" }, { fx: "goal", n: "$r", t: "protect" }] },
        fail: { text: "{r} takes it as weakness." , fx: [{ fx: "opinion", n: "$r", v: -6 }] } },
    ],
  },

  street_duel: {
    title: "Blood in the Street", on: ["arrive", "patrol"], w: 1.2, cd: 12,
    roles: { x: { who: "npc", where: "district", status: "ok" }, y: { who: "npc", where: "district", hostileTo: "$x.fac" } },
    text: "{x} of {x.fac} and {y} of {y.fac} have found each other in the middle of {d}, and neither is backing down. Someone is going to die if nobody steps in.",
    choices: [
      { t: "Side with {x}.", fight: { foes: [{ npc: "$y" }], why: "With {x} against {y}", lethal: false, onWin: [{ fx: "opinion", n: "$x", v: 20, note: "Fought beside them" }, { fx: "standing", f: "$x.fac", v: 6, why: "Fought for one of ours" }, { fx: "standing", f: "$y.fac", v: -6, why: "Fought one of ours" }] }, ok: { text: "You step in beside {x}." } },
      { t: "Side with {y}.", fight: { foes: [{ npc: "$x" }], why: "With {y} against {x}", lethal: false, onWin: [{ fx: "opinion", n: "$y", v: 20, note: "Fought beside them" }, { fx: "standing", f: "$y.fac", v: 6, why: "Fought for one of ours" }, { fx: "standing", f: "$x.fac", v: -6, why: "Fought one of ours" }] }, ok: { text: "You step in beside {y}." } },
      { t: "Stand between them.", check: { stat: "cha", skill: "command", dc: 14 },
        ok: { text: "Somehow it works. They back off, swearing. Both remember you didn't pick a side.", fx: [{ fx: "opinion", n: "$x", v: 8 }, { fx: "opinion", n: "$y", v: 8 }, { fx: "tension", a: "$x.fac", b: "$y.fac", v: -5 }] },
        fail: { text: "Both of them hit you.", fx: [{ fx: "hp", v: -14 }] } },
      { t: "Let them settle it.", ok: { text: "You hear the end of it from two streets away.", fx: [{ fx: "wound", n: "$y", days: 10 }] } },
    ],
  },

  propaganda: {
    title: "The Pamphlets", on: ["arrive", "listen"], w: 1, cd: 18,
    roles: { f: { who: "faction", present: true, notMine: true } },
    text: "Someone from {f} is handing out pamphlets in {d}: neighborhood watch, community meetings, \"people who look out for each other\". It's recruiting, dressed up as kindness. Or it's kindness, dressed up as recruiting.",
    choices: [
      { t: "Hand some out yourself, for pay ($40).", ok: { text: "An afternoon of smiling at strangers.", fx: [{ fx: "money", v: 40 }, { fx: "control", d: "$d", f: "$f", v: 2 }, { fx: "standing", f: "$f", v: 3 }] } },
      { t: "Start a counter-rumor about them.", check: { stat: "cha", skill: "streetwise", dc: 13 },
        ok: { text: "By evening the whole street thinks {f} are a pyramid scheme.", fx: [{ fx: "control", d: "$d", f: "$f", v: -3 }, { fx: "morale", f: "$f", v: -2 }] },
        fail: { text: "Your rumor gets traced back to you.", fx: [{ fx: "standing", f: "$f", v: -6, why: "Spread lies about us" }] } },
      { t: "Take one and keep walking.", ok: { text: "There's a phone number on the back. You keep it.", fx: [{ fx: "standing", f: "$f", v: 1 }] } },
    ],
  },

  safehouse_burned: {
    title: "The Safehouse Burned", on: ["arrive", "ambient"], w: 1.1, cd: 20,
    req: [{ q: "member" }],
    roles: { enemy: { who: "faction", hostileTo: "$myFac", present: true } },
    text: "The building your people used in {d} is a shell of black brick. Firefighters are rolling up hoses. {enemy} did this, and everyone in {myFac} knows it.",
    choices: [
      { t: "Help your people salvage what's left.", ok: { text: "Singed files, a lockbox, a wounded lookout who needs a doctor. It's not nothing.", fx: [{ fx: "standing", f: "$myFac", v: 6, why: "Stayed to help after the fire" }, { fx: "res", f: "$myFac", k: "wealth", v: 3 }, { fx: "lose", slots: 1 }] } },
      { t: "Find out who set it.", check: { stat: "wit", skill: "investigation", dc: 13 },
        ok: { text: "A gas can, a fingerprint, a name. {myFac} will want that name.", fx: [{ fx: "standing", f: "$myFac", v: 8, why: "Found the arsonist" }, { fx: "tension", a: "$myFac", b: "$enemy", v: 10 }] },
        fail: { text: "Nothing but ash and a bad feeling." } },
      { t: "Answer fire with fire.", ok: { text: "Somewhere of theirs burns tonight too.", fx: [{ fx: "res", f: "$enemy", k: "wealth", v: -5 }, { fx: "tension", a: "$myFac", b: "$enemy", v: 15 }, { fx: "strain", d: "$d", v: 6 }, { fx: "meter", k: "moral", v: -4 }, { fx: "standing", f: "$myFac", v: 5 }] } },
    ],
  },

  elder_summons: {
    title: "The Eldest Send for You", on: ["rest", "ambient"], w: 0.4, cd: 90, once: true,
    req: [{ q: "lvl", gte: 4 }, { q: "alive", f: "eldest" }],
    text: "A card on your pillow, in a hand that went out of fashion three hundred years ago. The Eldest would like to meet you, which very few people alive can say.",
    choices: [
      { t: "Go.", check: { stat: "wil", dc: 15 },
        ok: { text: "You stand in a room older than {city}, before people older than that, and you do not look away. They are amused. Being amusing to the Eldest is a kind of protection.", fx: [{ fx: "standing", f: "eldest", v: 15, why: "Did not flinch" }, { fx: "xp", v: 50 }] },
        fail: { text: "You flinch. They're disappointed. Being disappointing to the Eldest is a kind of danger.", fx: [{ fx: "standing", f: "eldest", v: -10 }, { fx: "meter", k: "pressure", v: 15 }] } },
      { t: "Burn the card.", ok: { text: "The ashes spell out a single word before they scatter: \"Later.\"", fx: [{ fx: "standing", f: "eldest", v: -5 }] } },
    ],
  },
};
