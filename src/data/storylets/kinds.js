// Storylets for each kind's inner life, plus the threats.

export const KIND_STORIES = {
  temptation: {
    title: "Alone at the Bus Stop", on: ["arrive", "feed"], w: 2, cd: 6,
    req: [{ q: "kind", in: ["vampire", "ravenous", "crossing"] }, { q: "night" }, { q: "pressure", gte: 60 }],
    roles: { v: { who: "npc", where: "district", kind: ["mortal"], leader: false } },
    text: "{v} is alone at a bus stop, earbuds in, a little drunk. The street is empty. You can hear {v.their} pulse from here.",
    choices: [
      { t: "Feed, carefully.", check: { stat: "wil", dc: 11 },
        ok: { text: "You take what you need and leave {v.them} dazed on the bench. {v.they}'ll think {v.they} fainted.", fx: [{ fx: "meter", k: "pressure", v: -40 }, { fx: "meter", k: "power", v: 25 }, { fx: "opinion", n: "$v", v: -5 }] },
        fail: { text: "You don't stop. When you do, it's too late.", fx: [{ fx: "meter", k: "pressure", v: -60 }, { fx: "meter", k: "power", v: 40 }, { fx: "kill", n: "$v", cause: "was found dead at a bus stop", by: "you" }, { fx: "meter", k: "moral", v: -10 }, { fx: "strain", d: "$d", v: 8 }] } },
      { t: "Walk {v.them} home instead.", ok: { text: "You make sure {v.they} gets home safe. It's the hardest walk of your life.", fx: [{ fx: "meter", k: "moral", v: 3 }, { fx: "meter", k: "pressure", v: 8 }, { fx: "opinion", n: "$v", v: 15, note: "Walked them home" }] } },
      { t: "Cross the street and keep walking.", ok: { text: "The Hunger howls. You keep walking.", fx: [{ fx: "meter", k: "pressure", v: 5 }] } },
    ],
  },

  full_moon: {
    title: "Full Moon", on: ["ambient", "rest", "arrive"], w: 4, cd: 20,
    req: [{ q: "kind", in: ["werewolf", "crossing"] }, { q: "moon", is: "Full Moon" }, { q: "not", c: { q: "pflag", k: "anchored" } }],
    text: "The moon is up and fat and you can feel every bone in your body wanting to be somewhere else.",
    choices: [
      { t: "Chain yourself in the basement.", ok: { text: "Hours of screaming into a gag. In the morning, the chains held.", fx: [{ fx: "meter", k: "pressure", v: -45 }, { fx: "lose", slots: 4 }, { fx: "hp", v: -10 }] } },
      { t: "Run it off in the woods.", check: { stat: "wil", dc: 12 },
        ok: { text: "You run until the moon goes down. Deer, and nothing worse.", fx: [{ fx: "meter", k: "pressure", v: -50 }, { fx: "meter", k: "power", v: 20 }, { fx: "lose", slots: 3 }] },
        fail: { text: "You wake up naked by a road. There's a car in the ditch and blood that isn't yours.", fx: [{ fx: "meter", k: "pressure", v: -60 }, { fx: "meter", k: "moral", v: -8 }, { fx: "strain", d: "$d", v: 12 }, { fx: "record", t: "victim", city: "$city", d: "$d", text: "A driver near {d} swears an animal the size of a bear came through his windshield.", vis: 0.7 }] } },
      { t: "Hold on to someone who loves you.", req: [{ q: "party", gte: 1 }], ok: { text: "They sit with you all night. You stay you.", fx: [{ fx: "meter", k: "pressure", v: -35 }, { fx: "meter", k: "moral", v: 3 }] } },
    ],
  },

  backlash_whispers: {
    title: "The Ancestors Are Talking", on: ["rest", "ambient"], w: 2, cd: 15,
    req: [{ q: "kind", in: ["practitioner", "crossing"] }, { q: "pressure", gte: 65 }],
    text: "Every candle in your room gutters at once. In the smoke you hear them: the dead of your line, and they're worried. Too much power through you, too fast.",
    choices: [
      { t: "Pour it into a working.", check: { stat: "wil", skill: "ritual", dc: 13 },
        ok: { text: "A protection on the house, a blessing on the street. The pressure bleeds away into something useful.", fx: [{ fx: "meter", k: "pressure", v: -40 }, { fx: "strain", d: "$d", v: -5 }] },
        fail: { text: "The working misfires. Every streetlight on the block explodes.", fx: [{ fx: "meter", k: "pressure", v: -20 }, { fx: "strain", d: "$d", v: 10 }, { fx: "hp", v: -10 }] } },
      { t: "Ask the ancestors to take some of it.", ok: { text: "They take it. They also take something else; you'll find out what later.", fx: [{ fx: "meter", k: "pressure", v: -35 }, { fx: "meter", k: "moral", v: -3 }] } },
    ],
  },

  oath_asked: {
    title: "Your Word", on: ["talk"], w: 2, cd: 15,
    req: [{ q: "kind", in: ["fae"] }],
    roles: { n: { who: "npc", focus: true } },
    text: "{n} wants you to promise you'll be there when {n.they} needs you. {n.they} doesn't know what a promise means from a fae. You do.",
    choices: [
      { t: "Promise.", ok: { text: "It binds the moment you say it. {n} has no idea what {n.they}'s been given.", fx: [{ fx: "opinion", n: "$n", v: 30, note: "Promised to be there" }, { fx: "bond", n: "$n", t: "friend", v: 70 }, { fx: "flag", k: "oathTo", v: "$n" }] } },
      { t: "Say something true that sounds like a promise.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "\"I'll think of you when you call.\" True, and not a binding. {n} hears what {n.they} wants to hear.", fx: [{ fx: "opinion", n: "$n", v: 15 }] },
        fail: { text: "You stumble on the words. It sounds like a lie, and you can't lie.", fx: [{ fx: "meter", k: "moral", v: -4 }, { fx: "opinion", n: "$n", v: -10 }] } },
    ],
  },

  tether_threat: {
    title: "They're Selling the House", on: ["rest", "ambient"], w: 2, cd: 30,
    req: [{ q: "kind", in: ["dead"] }],
    text: "There's a realtor's sign on the house you're tethered to. People keep coming to look. Some of them want to knock out walls.",
    choices: [
      { t: "Make sure nobody wants to buy it.", ok: { text: "Cold spots, whispers, a door that won't stay shut. The sign comes down after a month.", fx: [{ fx: "meter", k: "moral", v: 2 }, { fx: "strain", d: "$d", v: 6 }, { fx: "meter", k: "power", v: -15 }] } },
      { t: "Pick a family you can live with.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "A young couple and a dog that can see you. The dog likes you. That's a start.", fx: [{ fx: "meter", k: "moral", v: 5 }, { fx: "meter", k: "pressure", v: -20 }] },
        fail: { text: "The family you chose hates the house. You can feel the tether fray.", fx: [{ fx: "meter", k: "moral", v: -6 }] } },
    ],
  },

  morgue_shift: {
    title: "The Night Attendant", on: ["feed", "arrive"], w: 1.5, cd: 20,
    req: [{ q: "kind", in: ["ravenous"] }, { q: "night" }],
    text: "The morgue's night attendant has noticed things going missing. He's left a note on the cooler: I KNOW. And a phone number.",
    choices: [
      { t: "Call him.", check: { stat: "cha", skill: "streetwise", dc: 12 },
        ok: { text: "He doesn't want you gone. He wants a cut. You can work with that.", fx: [{ fx: "money", v: -40 }, { fx: "meter", k: "pressure", v: -25 }, { fx: "flag", k: "morgueDeal" }] },
        fail: { text: "He called the police first.", fx: [{ fx: "strain", d: "$d", v: 8 }] } },
      { t: "Find somewhere else to eat.", ok: { text: "You'll go hungry for a while.", fx: [{ fx: "meter", k: "pressure", v: 10 }] } },
    ],
  },

  orders: {
    title: "Orders From Above", on: ["rest", "ambient"], w: 2, cd: 30,
    req: [{ q: "kind", in: ["celestial"] }],
    roles: { t: { who: "npc", where: "city", kind: ["infernal", "vampire", "ravenous"], rank: { lte: 2 } } },
    text: "The order comes the way they always do, a pressure behind your eyes: {t} is to be removed. No reason is given. None ever is.",
    choices: [
      { t: "Obey.", fight: { foes: [{ npc: "$t" }], why: "Orders from the Choir", lethal: true, onWin: [{ fx: "meter", k: "pressure", v: -15 }, { fx: "standing", f: "choir", v: 8, why: "Carried out an order" }] }, ok: { text: "You go to find {t}." } },
      { t: "Find out why first.", check: { stat: "wit", skill: "investigation", dc: 13 },
        ok: { text: "{t} has done terrible things. Or the Choir has its reasons. You still have to decide.", fx: [{ fx: "xp", v: 15 }] },
        fail: { text: "You can't find a reason. The silence from above grows louder.", fx: [{ fx: "meter", k: "pressure", v: 15 }] } },
      { t: "Refuse.", ok: { text: "Nothing happens. Nothing at all. That's how you know they noticed.", fx: [{ fx: "meter", k: "pressure", v: 25 }, { fx: "meter", k: "moral", v: 4 }, { fx: "standing", f: "choir", v: -12, why: "Refused an order" }] } },
    ],
  },

  collector: {
    title: "The Collector", on: ["hunted"], w: 3, cd: 60,
    req: [{ q: "flag", k: "deal" }, { q: "lvl", gte: 6 }, { q: "chance", p: 0.15 }],
    text: "You hear it before you see it: claws on asphalt, a growl like a furnace door. The Deep has come to check on its investment.",
    choices: [
      { t: "Fight it.", fight: { foes: [{ tpl: "hellhound" }], why: "The Collector came", deadly: true, onWin: [{ fx: "flag", k: "deal", v: false }, { fx: "journal", text: "The contract burns up in your pocket. For now, you're free.", tone: "good" }] }, ok: { text: "You plant your feet." } },
      { t: "Renegotiate.", req: [{ q: "money", gte: 1000 }], cost: { money: 1000 }, ok: { text: "A man in a good suit appears beside the hound. \"Another five years, then.\"", fx: [{ fx: "standing", f: "deep", v: 5 }] } },
    ],
  },

  dread: {
    title: "You Can't Sleep", on: ["rest"], w: 2, cd: 10,
    req: [{ q: "kind", in: ["mortal"] }, { q: "pressure", gte: 55 }],
    text: "Every time you close your eyes you see it again: the teeth, the thing that wore a face. Three nights now.",
    choices: [
      { t: "Call a friend.", req: [{ q: "party", gte: 0 }], ok: { text: "You talk until it's light. It helps more than you thought.", fx: [{ fx: "meter", k: "pressure", v: -25 }] } },
      { t: "Get drunk.", ok: { text: "It works, kind of, until tomorrow.", fx: [{ fx: "meter", k: "pressure", v: -15 }, { fx: "hp", v: -5 }, { fx: "money", v: -20 }] } },
      { t: "Write it all down.", check: { stat: "wit", skill: "lore", dc: 11 }, ok: { text: "On paper it's just a monster with weaknesses. You can work with that.", fx: [{ fx: "meter", k: "pressure", v: -30 }, { fx: "meter", k: "moral", v: 2 }, { fx: "xp", v: 10 }] }, fail: { text: "You fill twenty pages and none of it helps." } },
    ],
  },

  worship: {
    title: "Someone Is Praying", on: ["ambient", "arrive"], w: 2, cd: 12,
    req: [{ q: "kind", in: ["believed", "spiritkin"] }],
    roles: { n: { who: "npc", where: "city", kind: ["mortal"] } },
    text: "You feel it like a hand on your shoulder: {n} is praying, not to any god with a name anymore, but to whatever you are.",
    choices: [
      { t: "Answer.", ok: { text: "A small miracle: a lost ring, a fever broken. {n} lights a candle for you every night after.", fx: [{ fx: "meter", k: "power", v: 20 }, { fx: "meter", k: "pressure", v: -20 }, { fx: "opinion", n: "$n", v: 30, note: "Answered a prayer" }, { fx: "strain", d: "$d", v: 2 }] } },
      { t: "Appear to {n.them}.", check: { stat: "cha", dc: 12 },
        ok: { text: "{n} falls to {n.their} knees. You have a believer.", fx: [{ fx: "meter", k: "power", v: 30 }, { fx: "meter", k: "pressure", v: -35 }, { fx: "opinion", n: "$n", v: 60 }, { fx: "strain", d: "$d", v: 6 }] },
        fail: { text: "{n} screams and runs.", fx: [{ fx: "strain", d: "$d", v: 8 }] } },
      { t: "Let it go unanswered.", ok: { text: "The prayer fades. So do you, a little.", fx: [{ fx: "meter", k: "pressure", v: 8 }] } },
    ],
  },

  someone_elses_face: {
    title: "Recognized", on: ["arrive", "talk"], w: 1.5, cd: 15,
    req: [{ q: "kind", in: ["skinchanger"] }],
    roles: { n: { who: "npc", where: "here" } },
    text: "{n} stops dead and stares at you. \"Danny? Danny, they told me you were dead.\" You're wearing someone's face, and {n.they} knew him.",
    choices: [
      { t: "Be Danny for a while.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "You get through it. {n} goes home happier than {n.they} has been in a year. You feel less like yourself.", fx: [{ fx: "meter", k: "pressure", v: 15 }, { fx: "opinion", n: "$n", v: 25 }] },
        fail: { text: "\"You're not him.\" {n} backs away. \"What are you?\"", fx: [{ fx: "strain", d: "$d", v: 5 }, { fx: "opinion", n: "$n", v: -30 }] } },
      { t: "\"You've got the wrong guy.\"", ok: { text: "You leave fast. That face goes in the drawer for good.", fx: [{ fx: "meter", k: "pressure", v: -10 }, { fx: "meter", k: "moral", v: 2 }] } },
    ],
  },

  // ---- threats ----
  omen: {
    title: "Signs", on: ["patrol", "ambient"], w: 1.5, cd: 10,
    roles: { th: { who: "threat" } },
    text: "Dead birds in a perfect circle. A dog that won't stop howling at a manhole. Something is wrong in {city}, and it has a shape: {th}.",
    choices: [
      { t: "Look into it.", check: { stat: "wit", skill: "lore", dc: 13 },
        ok: { text: "You piece it together: where it's nesting, what it wants, how to slow it down.", fx: [{ fx: "threat", id: "$th", v: -4 }, { fx: "threatLore", id: "$th" }, { fx: "xp", v: 25 }, { fx: "standing", f: "lantern", v: 3, why: "Shared what you found" }] },
        fail: { text: "The trail goes cold, and you have the feeling something followed it back to you.", fx: [{ fx: "meter", k: "pressure", v: 8 }] } },
      { t: "Leave it to someone else.", ok: { text: "Someone will deal with it. Probably." } },
    ],
  },

  minion: {
    title: "One of Theirs", on: ["patrol"], w: 1.6, cd: 6,
    roles: { th: { who: "threat" } },
    text: "It's one of the things that serve {th}, out where it shouldn't be. It hasn't seen you yet.",
    choices: [
      { t: "Take it down.", fight: { foes: [{ minionOf: "$th" }], why: "A servant of {th}", deadly: false, onWin: [{ fx: "threat", id: "$th", v: -6 }, { fx: "threatLore", id: "$th" }, { fx: "standing", f: "lantern", v: 3, why: "Fought the threat" }, { fx: "standing", f: "roadhouse", v: 3, why: "Fought the threat" }] }, ok: { text: "You move first." } },
      { t: "Follow it.", check: { stat: "spd", skill: "stealth", dc: 13 }, ok: { text: "It leads you close to where {th} is gathering strength. You mark the spot.", fx: [{ fx: "threat", id: "$th", v: -3 }, { fx: "threatLore", id: "$th" }, { fx: "xp", v: 20 }] }, fail: { text: "It turns around." }, fight: { foes: [{ minionOf: "$th" }], why: "A servant of {th}", deadly: false } },
      { t: "Let it go.", ok: { text: "It slips into the dark." } },
    ],
  },
};
