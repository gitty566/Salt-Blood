// Storylets of the Hush: what happens as Veil Strain rises and the mortal world
// starts to notice, and what it costs to make it look away again.

export const HUSH = {
  gone_viral: {
    title: "Forty Thousand Views", on: ["ambient", "rest"], w: 1.4, cd: 20,
    req: [{ q: "notKind", in: ["mortal"] }, { q: "strain", gte: 30 }],
    text: "A shaky video is going around: a figure in {d}, moving wrong, too fast. The comments are split between \"fake\" and \"that's my street\". The figure is you.",
    choices: [
      { t: "Get a practitioner to scrub it ($150).", cost: { money: 150 }, ok: { text: "By morning every copy shows a blur and a lens flare. A few people swear it looked different yesterday.", fx: [{ fx: "strain", d: "$d", v: -8 }, { fx: "standing", f: "covens", v: 2, why: "Paid for a clean job" }] } },
      { t: "Post a debunk from a burner account.", check: { stat: "wit", skill: "streetwise", dc: 12 },
        ok: { text: "\"Obvious frame-rate glitch, here's the original.\" It catches on. People love being the one who knew.", fx: [{ fx: "strain", d: "$d", v: -6 }, { fx: "xp", v: 10 }] },
        fail: { text: "Someone digs up who made the debunk account. Now there's a thread about you, too.", fx: [{ fx: "strain", d: "$d", v: 4 }] } },
      { t: "Lie low for a few days.", ok: { text: "You stay in. The internet finds something else.", fx: [{ fx: "lose", slots: 4 }, { fx: "strain", d: "$d", v: -3 }] } },
      { t: "Ignore it.", ok: { text: "It's still climbing.", fx: [{ fx: "strain", d: "$d", v: 5 }] } },
    ],
  },

  routine_questions: {
    title: "Routine Questions", on: ["arrive", "ambient"], w: 1.3, cd: 18,
    req: [{ q: "strain", gte: 40 }, { q: "alive", f: "meridian" }],
    roles: { agent: { who: "npc", where: "city", fac: "meridian" } },
    text: "{agent} shows you an ID card that's real in every way except the one that matters. \"Meridian Institute. Just some routine questions about the incidents in {d}.\"",
    choices: [
      { t: "Answer like a bored civilian.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "{agent} closes the notebook. \"Thank you for your time.\" You're not on the list. Yet.", fx: [{ fx: "opinion", n: "$agent", v: 4 }] },
        fail: { text: "{agent} writes something down and underlines it twice.", fx: [{ fx: "standing", f: "meridian", v: -8, why: "Lied badly to an agent" }] } },
      { t: "Ask what the Institute is really for.", ok: { text: "\"Consistency.\" The word is said like a prayer. \"The world should behave the way it's supposed to.\"", fx: [{ fx: "standing", f: "meridian", v: -2 }, { fx: "lore", tpl: "agent" }] } },
      { t: "Walk away.", req: [{ q: "notKind", in: ["mortal"] }], check: { stat: "spd", skill: "stealth", dc: 12 },
        ok: { text: "You turn a corner and aren't there anymore." },
        fail: { text: "{agent} follows. In an alley, {agent.they} stops pretending.", fx: [] }, fight: { foes: [{ npc: "$agent" }], why: "The Meridian agent", lethal: false, onWin: [{ fx: "standing", f: "meridian", v: -12, why: "Assaulted an agent" }] } },
    ],
  },

  cleaners: {
    title: "The Cleaners", on: ["arrive", "patrol"], w: 1.2, cd: 14,
    req: [{ q: "strain", gte: 45 }],
    roles: { f: { who: "faction", in: ["concordat", "families", "lantern", "assembly"], present: true } },
    text: "A van with no markings and three people in coveralls who move like they've done this a hundred times. {f} is cleaning up after something in {d}: a body, a scorch mark, a witness's memory.",
    choices: [
      { t: "Lend a hand.", ok: { text: "You hold a tarp, drive a car, make a phone call. By dawn {d} is just a district again.", fx: [{ fx: "strain", d: "$d", v: -10 }, { fx: "standing", f: "$f", v: 6, why: "Helped clean up" }, { fx: "lose", slots: 1 }] } },
      { t: "Get a look at what they're hiding.", check: { stat: "wit", skill: "investigation", dc: 13 },
        ok: { text: "The body in the bag has bite marks that don't belong to any faction you know of.", fx: [{ fx: "rumor", text: "{f} quietly removed a body from {d}. The marks on it were wrong.", rel: 0.9 }, { fx: "xp", v: 15 }] },
        fail: { text: "One of them sees you looking. \"Move along.\"", fx: [{ fx: "standing", f: "$f", v: -4, why: "Nosed around our work" }] } },
      { t: "Move along.", ok: { text: "Better not to know." } },
    ],
  },

  blogger: {
    title: "The Truth Is Out There, Apparently", on: ["talk", "listen"], w: 1, cd: 25,
    req: [{ q: "strain", gte: 25 }],
    roles: { b: { who: "npc", where: "city", kind: ["mortal"], noFac: true } },
    text: "{b} runs a blog about strange happenings in {city}, and it's more accurate than it has any right to be. {b.they} has a corkboard and wants to show it to you.",
    choices: [
      { t: "Steer {b.them} wrong, gently.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "A week later the blog is all about government weather machines. Everyone is safer.", fx: [{ fx: "strain", d: "$d", v: -6 }, { fx: "opinion", n: "$b", v: 5 }] },
        fail: { text: "{b} sees through you. \"You're one of them, aren't you? Or you work for them.\"", fx: [{ fx: "opinion", n: "$b", v: -10 }] } },
      { t: "Make {b.them} a source.", ok: { text: "{b} knows every odd thing in {city} first. Now so do you.", fx: [{ fx: "bond", n: "$b", t: "friend", v: 40 }, { fx: "opinion", n: "$b", v: 20, note: "Trusted them with the truth" }, { fx: "strain", d: "$d", v: 2 }] } },
      { t: "Scare {b.them} off the story.", req: [{ q: "notKind", in: ["mortal"] }], ok: { text: "You show {b.them}, just for a second. The blog goes dark that night.", fx: [{ fx: "opinion", n: "$b", v: -25, note: "Terrified them" }, { fx: "meter", k: "moral", v: -3 }, { fx: "strain", d: "$d", v: -4 }] } },
    ],
  },

  quiet_night: {
    title: "A Quiet Night", on: ["rest", "ambient"], w: 1.5, cd: 10,
    req: [{ q: "strain", lte: 15 }],
    text: "No sirens. No rumors. The Hush holds over {d} like a blanket, and for one evening you get to be almost ordinary.",
    choices: [
      { t: "Cook a real meal.", ok: { text: "It's not much, but it's yours.", fx: [{ fx: "meter", k: "pressure", v: -10 }, { fx: "meter", k: "moral", v: 2 }] } },
      { t: "Sit outside and watch the street.", ok: { text: "Kids on bikes, a neighbor's radio, the smell of cut grass. This is what everyone is fighting to keep.", fx: [{ fx: "meter", k: "pressure", v: -6 }, { fx: "xp", v: 5 }] } },
    ],
  },

  panic: {
    title: "Panic in {d}", on: ["arrive", "ambient"], w: 2, cd: 10,
    req: [{ q: "strain", gte: 70 }],
    text: "The Hush has torn in {d}. People are boarding up windows, a church bell is ringing for no service, and a crowd with flashlights is going door to door looking for \"whatever did it\".",
    choices: [
      { t: "Get people off the street.", check: { stat: "cha", skill: "command", dc: 13 },
        ok: { text: "You turn a mob into a neighborhood watch, and the watch into people going home to bed.", fx: [{ fx: "strain", d: "$d", v: -10 }, { fx: "xp", v: 25 }, { fx: "meter", k: "moral", v: 3 }] },
        fail: { text: "Someone points at you. \"Who are you, anyway?\"", fx: [{ fx: "strain", d: "$d", v: 4 }, { fx: "hp", v: -6 }] } },
      { t: "Give them a culprit.", ok: { text: "A rabid dog, shot behind a gas station. It wasn't the culprit. It'll do.", fx: [{ fx: "strain", d: "$d", v: -8 }, { fx: "meter", k: "moral", v: -3 }] } },
      { t: "Stay out of sight until it blows over.", ok: { text: "It doesn't blow over quickly.", fx: [{ fx: "lose", slots: 2 }] } },
    ],
  },

  detective: {
    title: "The Detective", on: ["arrive", "talk"], w: 1, cd: 20,
    req: [{ q: "strain", gte: 35 }],
    roles: { det: { who: "npc", where: "city", lineage: ["mortal.investigator"] } },
    text: "{det} has three cold cases, one connecting thread, and your name written next to it in pencil. \"You keep turning up near my bodies. Help me understand that.\"",
    choices: [
      { t: "Tell {det.them} enough of the truth.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "{det} listens without laughing. When you're done {det.they} says, \"I think I knew.\" You have an ally on the force.", fx: [{ fx: "bond", n: "$det", t: "friend", v: 45 }, { fx: "opinion", n: "$det", v: 25 }] },
        fail: { text: "{det} decides you're either mad or guilty. Possibly both.", fx: [{ fx: "opinion", n: "$det", v: -15 }] } },
      { t: "Give {det.them} a real lead on someone else.", check: { stat: "wit", skill: "investigation", dc: 12 },
        ok: { text: "{det} follows your lead to a real killer, a mortal one. The pencil line next to your name gets erased.", fx: [{ fx: "opinion", n: "$det", v: 12 }, { fx: "strain", d: "$d", v: -5 }] },
        fail: { text: "The lead goes nowhere. {det} circles your name again." } },
      { t: "\"I'd like to speak to a lawyer.\"", ok: { text: "{det} smiles thinly. \"You're not under arrest. Yet.\"", fx: [{ fx: "opinion", n: "$det", v: -5 }] } },
    ],
  },

  small_witness: {
    title: "The Kid Saw", on: ["arrive", "ambient"], w: 1, cd: 25,
    req: [{ q: "notKind", in: ["mortal"] }, { q: "strain", gte: 20 }],
    text: "A kid on a bike has stopped dead and is staring at you. You know that look. They saw what you did last night, and nobody is going to believe them.",
    choices: [
      { t: "Crouch down and tell them a story that makes it okay.", check: { stat: "cha", skill: "persuasion", dc: 11 },
        ok: { text: "\"Like a superhero?\" \"Something like that. Our secret.\" The kid pedals away, glowing.", fx: [{ fx: "meter", k: "moral", v: 3 }, { fx: "strain", d: "$d", v: -2 }] },
        fail: { text: "The kid bolts. You hear \"Mom!\" from two streets away.", fx: [{ fx: "strain", d: "$d", v: 3 }] } },
      { t: "Make them forget.", req: [{ q: "kind", in: ["vampire", "fae", "practitioner", "spiritkin", "infernal"] }], ok: { text: "A flicker of your will. The kid blinks, confused, and rides off. It's easier than it should be.", fx: [{ fx: "meter", k: "moral", v: -2 }, { fx: "meter", k: "power", v: -10 }] } },
      { t: "Wave and keep walking.", ok: { text: "Kids see things. Mostly nobody listens." } },
    ],
  },

  failing_ward: {
    title: "The Ward Is Failing", on: ["patrol", "arrive"], w: 1.1, cd: 16,
    req: [{ q: "strain", gte: 35 }, { q: "any", of: [{ q: "kind", in: ["practitioner", "crossing", "fae", "celestial"] }, { q: "skill", k: "ritual", gte: 2 }] }],
    text: "Someone protected {d} long ago: chalk under the paving, iron nails in the old oaks, a word cut into the church step. You can feel it fraying.",
    choices: [
      { t: "Mend it.", check: { stat: "wil", skill: "ritual", dc: 13 },
        ok: { text: "Two nights of work. When you finish, the whole district seems to breathe out.", fx: [{ fx: "strain", d: "$d", v: -15 }, { fx: "balance", d: "$d", pr: "stillness", v: -5 }, { fx: "xp", v: 30 }, { fx: "lose", slots: 2 }] },
        fail: { text: "You make it worse. The ward snaps like a guitar string.", fx: [{ fx: "strain", d: "$d", v: 8 }, { fx: "hp", v: -6 }] } },
      { t: "Tell the Grey Assembly.", ok: { text: "They send someone. Eventually.", fx: [{ fx: "standing", f: "assembly", v: 4, why: "Reported a failing ward" }, { fx: "strain", d: "$d", v: -4 }] } },
      { t: "Not your district.", ok: { text: "It frays a little more." } },
    ],
  },

  missing_posters: {
    title: "Missing", on: ["arrive", "listen"], w: 1, cd: 20,
    req: [{ q: "strain", gte: 25 }, { q: "notKind", in: ["mortal"] }],
    roles: { h: { who: "npc", where: "city", fac: "roadhouse" } },
    text: "Missing-person posters on every lamppost in {d}, and some of them were put up by {h}, who isn't family to anyone on them. Hunters use them to find out who's been feeding where.",
    choices: [
      { t: "Find out what {h} knows.", check: { stat: "wit", skill: "streetwise", dc: 12 },
        ok: { text: "{h} is tracking something that isn't you. Good to know. Better to know what it is.", fx: [{ fx: "rumor", text: "A hunter in {city} is mapping disappearances. The pattern circles {d}.", rel: 0.85 }, { fx: "xp", v: 10 }] },
        fail: { text: "{h} notices you reading the posters a little too carefully.", fx: [{ fx: "opinion", n: "$h", v: -10, note: "Too interested in the posters" }] } },
      { t: "Tear them down.", ok: { text: "Petty, maybe. Hunters will just print more.", fx: [{ fx: "standing", f: "roadhouse", v: -4, why: "Tore down our posters" }] } },
      { t: "Leave them.", ok: { text: "Some of those faces look very young." , fx: [{ fx: "meter", k: "moral", v: 1 }] } },
    ],
  },

  evening_news: {
    title: "On the Evening News", on: ["rest", "ambient"], w: 1.1, cd: 14,
    req: [{ q: "strain", gte: 50 }],
    text: "The local news leads with {d}: \"a string of unexplained incidents\". The anchor's smile is very tight. Somewhere, every faction in {city} is watching this same broadcast.",
    choices: [
      { t: "Plant a better story.", check: { stat: "cha", skill: "streetwise", dc: 14 },
        ok: { text: "A gas leak, a feral dog, a hoaxer arrested. By tomorrow's broadcast, {d} is boring again.", fx: [{ fx: "strain", d: "$d", v: -12 }, { fx: "xp", v: 20 }] },
        fail: { text: "Your story gets picked apart on air. Now there are two mysteries.", fx: [{ fx: "strain", d: "$d", v: 5 }] } },
      { t: "Turn it off.", ok: { text: "It's still happening." } },
    ],
  },

  forgetting: {
    title: "A Clean Slate", on: ["talk", "ambient"], w: 0.9, cd: 25,
    req: [{ q: "kind", in: ["vampire", "fae", "practitioner", "spiritkin", "crossing"] }, { q: "strain", gte: 30 }],
    roles: { w: { who: "npc", where: "district", kind: ["mortal"] } },
    text: "{w} saw something they shouldn't have, and they haven't stopped talking about it. You could take the memory. It would be kind, in a way. It would be a violation, in another.",
    choices: [
      { t: "Take it gently.", check: { stat: "wil", dc: 12 },
        ok: { text: "You take one evening and leave everything else. {w} wakes up with a headache and a lighter heart.", fx: [{ fx: "strain", d: "$d", v: -6 }, { fx: "meter", k: "power", v: -10 }, { fx: "meter", k: "moral", v: -1 }] },
        fail: { text: "You take too much. {w} doesn't recognize their own street for a week.", fx: [{ fx: "strain", d: "$d", v: -6 }, { fx: "meter", k: "moral", v: -6 }, { fx: "opinion", n: "$w", v: -20 }] } },
      { t: "Let them keep it, and keep an eye on them.", ok: { text: "{w} is going to tell people. You'll be there when they do.", fx: [{ fx: "meter", k: "moral", v: 2 }, { fx: "strain", d: "$d", v: 2 }, { fx: "opinion", n: "$w", v: 5 }] } },
    ],
  },
};
