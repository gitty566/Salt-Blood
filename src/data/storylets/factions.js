// Storylets driven by faction politics: recruitment, wars, operations, the Accords.

export const FACTION_STORIES = {
  recruiter: {
    title: "An Invitation", on: ["talk", "listen"], w: 1.4, cd: 30,
    req: [{ q: "member", v: false }],
    roles: { f: { who: "faction", friendlyToYou: true, present: true }, n: { who: "npc", where: "city", fac: "$f", rank: { gte: 1 } } },
    text: "{n} of {f} has been watching you. \"You've been useful to us. People who are useful to us tend to do well.\"",
    choices: [
      { t: "\"I'm in.\"", req: [{ q: "standing", f: "$f", gte: 30 }], ok: { text: "A handshake, a phone number, a place in {f}.", fx: [{ fx: "joinFaction", f: "$f" }, { fx: "standing", f: "$f", v: 10, why: "Joined" }, { fx: "opinion", n: "$n", v: 15 }] } },
      { t: "\"Not yet. Ask me again.\"", ok: { text: "{n} nods. The offer stands.", fx: [{ fx: "standing", f: "$f", v: 3, why: "Took the offer seriously" }] } },
      { t: "\"I don't join things.\"", ok: { text: "{n} looks at you differently after that.", fx: [{ fx: "standing", f: "$f", v: -3 }] } },
    ],
  },

  war_work: {
    title: "War Work", on: ["listen", "arrive", "ambient"], w: 2, cd: 7,
    req: [{ q: "member" }],
    roles: { enemy: { who: "faction", hostileTo: "$myFac", present: true }, target: { who: "npc", where: "city", fac: "$enemy" } },
    reqAfter: [],
    text: "Your people want something done about {enemy}. {target} is a name on the list. They'd like it handled quietly.",
    choices: [
      { t: "Handle it.", fight: { foes: [{ npc: "$target" }], why: "War work against {enemy}", lethal: true, onWin: [{ fx: "standing", f: "$myFac", v: 10, why: "Did what war needed" }, { fx: "control", d: "$d", f: "$myFac", v: 4 }] }, ok: { text: "You go to find {target}." } },
      { t: "Scare {target.them} off instead.", check: { stat: "cha", skill: "command", dc: 14 },
        ok: { text: "{target} leaves town. Your people grumble but accept it.", fx: [{ fx: "goal", n: "$target", t: "flee" }, { fx: "drive", n: "$target", k: "fear", v: 0.4 }, { fx: "standing", f: "$myFac", v: 4, why: "Drove off an enemy" }] },
        fail: { text: "{target} calls your bluff.", fx: [] }, fight: { foes: [{ npc: "$target" }], why: "{target} called your bluff", lethal: false } },
      { t: "Refuse.", ok: { text: "Your people remember who said no.", fx: [{ fx: "standing", f: "$myFac", v: -8, why: "Refused war work" }] } },
    ],
  },

  op_witness: {
    title: "Something Going Down", on: ["arrive", "patrol"], w: 1.2, cd: 10,
    roles: { op: { who: "op", where: "district" } },
    text: "In {d} you notice people from {op.fac} who don't belong here, moving the way people move before something happens. Their business is with {op.target}.",
    choices: [
      { t: "Lend {op.fac} a hand.", ok: { text: "They look surprised, then grateful.", fx: [{ fx: "opBoost", o: "$op", m: 1.25, you: "join" }, { fx: "standing", f: "$op.fac", v: 3, why: "Helped unasked" }] } },
      { t: "Get in their way.", check: { stat: "spd", skill: "stealth", dc: 13 },
        ok: { text: "A slashed tire, a fire alarm, a tip to the wrong people. Their plans slow to a crawl.", fx: [{ fx: "opBoost", o: "$op", m: 0.6, you: "sabotage" }, { fx: "xp", v: 15 }] },
        fail: { text: "They see you. You're on someone's list now.", fx: [{ fx: "standing", f: "$op.fac", v: -10, why: "Interfered" }] } },
      { t: "Keep walking.", ok: { text: "Not your war." } },
    ],
  },

  tribunal: {
    title: "A Word From the Tribunal", on: ["ambient", "rest"], w: 1.5, cd: 25,
    req: [{ q: "strain", gte: 55 }, { q: "notKind", in: ["mortal"] }],
    text: "An advocate of the Ash Tribunal waits by your door: grey suit, ash on her fingertips. \"{d} is close to breaking. The Accords hold everyone who benefits from the Hush. That includes you.\"",
    choices: [
      { t: "Promise to keep it quiet.", ok: { text: "\"See that you do.\" She leaves a card with no number on it.", fx: [{ fx: "flag", k: "tribunalWarned" }, { fx: "meter", k: "pressure", v: 5 }] } },
      { t: "Pay the Tribunal's fine ($250).", cost: { money: 250 }, ok: { text: "Money changes hands; ash is drawn on your palm. The Tribunal forgets you for now.", fx: [{ fx: "strain", d: "$d", v: -10 }] } },
      { t: "\"I didn't sign anything.\"", ok: { text: "\"Nobody did, dear. That isn't how it works.\" Signatories everywhere will hear about this.", fx: [{ fx: "standing", f: "concordat", v: -8, why: "Defied the Tribunal" }, { fx: "standing", f: "assembly", v: -8, why: "Defied the Tribunal" }, { fx: "standing", f: "lantern", v: -5, why: "Defied the Tribunal" }] } },
    ],
  },

  sweep: {
    title: "Grey Vans", on: ["arrive"], w: 1.6, cd: 10,
    req: [{ q: "strain", gte: 45 }, { q: "notKind", in: ["mortal"] }, { q: "alive", f: "meridian" }],
    text: "Two grey vans with no plates, men in windbreakers going door to door with something that isn't a phone. A Meridian Institute sweep. Their instruments are pointing at you.",
    choices: [
      { t: "Slip away.", check: { stat: "spd", skill: "stealth", dc: 13 }, ok: { text: "Through a laundromat, over a fence, gone." },
        fail: { text: "\"Subject sighted. Engage.\"" }, fight: { foes: [{ tpl: "agent", count: 2 }], why: "A Meridian sweep in {d}", deadly: false, onLose: [{ fx: "lose", slots: 10 }, { fx: "journal", text: "You wake in a white room with no memory of three days. There's a new scar behind your ear.", tone: "bad" }] } },
      { t: "Hide in plain sight.", check: { stat: "cha", skill: "persuasion", dc: 12 }, ok: { text: "Just someone waiting for a bus. The instruments move on." },
        fail: { text: "The needle swings back to you." }, fight: { foes: [{ tpl: "agent" }], why: "A Meridian sweep in {d}", deadly: false } },
    ],
  },

  court_of_blood: {
    title: "Presented at Court", on: ["listen", "arrive"], w: 1.5, once: true,
    req: [{ q: "kind", in: ["vampire", "crossing"] }, { q: "alive", f: "concordat" }],
    roles: { host: { who: "npc", where: "city", fac: "concordat", rank: { gte: 1 } } },
    text: "A card in heavy cream stock: you are invited to present yourself to the Concordat. {host} will receive you. Unpresented Blooded in the city are tolerated, but not for long.",
    choices: [
      { t: "Present yourself properly.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "Bows, old names, a glass of something warm. You are known now, and that is a kind of safety.", fx: [{ fx: "standing", f: "concordat", v: 15, why: "Presented at court" }, { fx: "opinion", n: "$host", v: 20 }] },
        fail: { text: "You say something wrong. The room cools by a degree.", fx: [{ fx: "standing", f: "concordat", v: 5, why: "Presented, clumsily" }] } },
      { t: "Ignore it.", ok: { text: "The Free Blood will like that. The Concordat will not.", fx: [{ fx: "standing", f: "concordat", v: -10, why: "Ignored the court" }, { fx: "standing", f: "freeblood", v: 8, why: "Ignored the court" }] } },
    ],
  },

  pack_challenge: {
    title: "A Challenge", on: ["arrive"], w: 1.4, cd: 30,
    req: [{ q: "kind", in: ["werewolf", "crossing"] }, { q: "use", in: ["wild", "social"] }],
    roles: { wolf: { who: "npc", where: "city", kind: ["werewolf"], fac: ["moonbound"] } },
    text: "{wolf} blocks your way, eyes going gold. \"New wolf in town. Let's see where you stand.\"",
    choices: [
      { t: "Accept.", fight: { foes: [{ npc: "$wolf" }], why: "A pack challenge", lethal: false, noFlee: true, onWin: [{ fx: "standing", f: "moonbound", v: 10, why: "Won a challenge" }, { fx: "opinion", n: "$wolf", v: 10, note: "Bested them fairly" }], onLose: [{ fx: "standing", f: "moonbound", v: 3, why: "Took a challenge" }] }, ok: { text: "A circle of wolves forms around you." } },
      { t: "Bare your throat.", ok: { text: "{wolf} accepts your submission. You're at the bottom, but you're in.", fx: [{ fx: "standing", f: "moonbound", v: 5, why: "Showed respect" }, { fx: "meter", k: "pressure", v: 10 }] } },
    ],
  },

  coven_circle: {
    title: "The Circle", on: ["arrive", "rest"], w: 1.3, cd: 20,
    req: [{ q: "kind", in: ["practitioner", "crossing"] }, { q: "use", in: ["sacred", "wild"] }],
    roles: { elder: { who: "npc", where: "city", fac: ["covens", "assembly"] } },
    text: "{elder} is drawing a circle in salt and chalk. \"There's room for one more, if you can hold the line.\"",
    choices: [
      { t: "Join the circle.", check: { stat: "wil", skill: "ritual", dc: 12 },
        ok: { text: "Power moves through all of you, and out, and the hum in your bones finally stops.", fx: [{ fx: "meter", k: "pressure", v: -30 }, { fx: "meter", k: "power", v: 25 }, { fx: "standing", f: "$elder.fac", v: 5, why: "Held the circle" }] },
        fail: { text: "You drop the line. The circle breaks and everyone looks at you.", fx: [{ fx: "meter", k: "pressure", v: 15 }, { fx: "hp", v: -8 }] } },
      { t: "Watch and learn.", ok: { text: "You learn more from watching than you expected.", fx: [{ fx: "xp", v: 15 }] } },
    ],
  },

  fae_gift: {
    title: "A Gift Freely Given", on: ["arrive", "listen"], w: 1, cd: 25,
    req: [{ q: "night" }],
    roles: { sidhe: { who: "npc", where: "city", fac: ["hoarfrost", "ember"] } },
    text: "{sidhe} of {sidhe.fac} offers you a small thing: a ring of braided hair and silver. \"For your kindness,\" {sidhe.they} says, though you haven't been kind to {sidhe.them}.",
    choices: [
      { t: "Accept it.", ok: { text: "It's warm. {sidhe} smiles. You owe the {sidhe.short} something now, and they will choose what.", fx: [{ fx: "item", id: "faedust" }, { fx: "meter", k: "power", v: 15 }, { fx: "flag", k: "faeDebt", v: "$sidhe.fac" }, { fx: "standing", f: "$sidhe.fac", v: 5, why: "Accepted a gift" }] } },
      { t: "Refuse politely, without thanks.", check: { stat: "wit", skill: "lore", dc: 12 },
        ok: { text: "You know better than to thank them. {sidhe} is impressed despite {sidhe.them}self.", fx: [{ fx: "standing", f: "$sidhe.fac", v: 6, why: "Knew the rules" }] },
        fail: { text: "\"Thank you, but no.\" A mistake. Thanks are a debt.", fx: [{ fx: "flag", k: "faeDebt", v: "$sidhe.fac" }] } },
    ],
  },

  crossroads: {
    title: "At the Crossroads", on: ["arrive"], w: 1, cd: 40,
    req: [{ q: "night" }, { q: "any", of: [{ q: "money", lte: 60 }, { q: "moral", lte: 45 }] }, { q: "alive", f: "deep" }],
    roles: { broker: { who: "npc", where: "city", fac: ["deep"], optional: true } },
    text: "Where two roads meet, a well-dressed stranger is leaning on a car that wasn't there a moment ago. \"You look like someone who wants something. I'm in the wanting business.\"",
    choices: [
      { t: "Ask for money. A lot of it.", ok: { text: "Ten years. That's the term. The money is in your account before you get home.", fx: [{ fx: "money", v: 2500 }, { fx: "flag", k: "deal" }, { fx: "standing", f: "deep", v: 10, why: "Signed a contract" }, { fx: "meter", k: "moral", v: -6 }] } },
      { t: "Ask for power.", ok: { text: "Something settles into you like a cold coin in a pocket.", fx: [{ fx: "xp", v: 120 }, { fx: "flag", k: "deal" }, { fx: "standing", f: "deep", v: 10, why: "Signed a contract" }, { fx: "meter", k: "moral", v: -6 }] } },
      { t: "Walk away without a word.", ok: { text: "\"I'll be here,\" it calls after you. \"I'm always here.\"" } },
    ],
  },

  hunted_by_hunters: {
    title: "Hunters", on: ["hunted"], w: 1, cd: 25,
    req: [{ q: "notKind", in: ["mortal"] }, { q: "any", of: [{ q: "standing", f: "roadhouse", lte: -25 }, { q: "tally", k: "kills", gte: 3 }] }],
    roles: { h: { who: "npc", where: "city", fac: ["roadhouse", "lantern"], kind: ["mortal"] } },
    text: "A pickup has been parked across the street for two nights. Rock salt in the bed, a cooler that isn't for beer. {h} of {h.fac} knows what you are.",
    choices: [
      { t: "Go to the truck and end it.", fight: { foes: [{ npc: "$h" }], why: "Hunters on your trail", lethal: true }, ok: { text: "You cross the street." } },
      { t: "Talk. Make your case.", check: { stat: "cha", skill: "persuasion", dc: 15 },
        ok: { text: "\"If I hear about one body,\" {h} says, \"just one.\" Then the truck pulls away.", fx: [{ fx: "standing", f: "$h.fac", v: 12, why: "Talked their way out" }, { fx: "opinion", n: "$h", v: 15 }] },
        fail: { text: "{h} wasn't there to talk." }, fight: { foes: [{ npc: "$h" }], why: "Hunters on your trail", lethal: true } },
      { t: "Leave by the back way.", check: { stat: "spd", skill: "stealth", dc: 12 }, ok: { text: "You'll need to find somewhere else to sleep for a while.", fx: [{ fx: "lose", slots: 3 }] }, fail: { text: "They were watching the back too." }, fight: { foes: [{ npc: "$h" }], why: "Cornered by hunters", lethal: true } },
    ],
  },

  grudge_ambush: {
    title: "Ambush", on: ["hunted"], w: 2, cd: 10,
    roles: { f: { who: "faction", hostileToYou: true, present: true }, n: { who: "npc", where: "city", fac: "$f", rank: { gte: 1 } } },
    req: [{ q: "night" }],
    text: "Three steps behind you, then two. {n} of {f} has decided you've been a problem long enough.",
    choices: [
      { t: "Turn and fight.", fight: { foes: [{ npc: "$n" }], why: "{f} came for you", lethal: true }, ok: { text: "You turn." } },
      { t: "Run.", check: { stat: "spd", skill: "athletics", dc: 13 }, ok: { text: "You know these streets better than {n.they} does." }, fail: { text: "Dead end." }, fight: { foes: [{ npc: "$n" }], why: "{f} came for you", lethal: true } },
      { t: "Offer a truce.", req: [{ q: "money", gte: 200 }], cost: { money: 200 }, ok: { text: "{n} takes the money and the message back to {f}.", fx: [{ fx: "standing", f: "$f", v: 15, why: "Paid for peace" }] } },
    ],
  },
};
