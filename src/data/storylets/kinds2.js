// Two more scenes for every kind, each built on that kind's own pressure,
// conscience and power (see data/kinds.js for the names the HUD shows).

export const KIND_STORIES_2 = {
  // ---------- mortal: Dread / Conviction / Resolve ----------
  first_kill_shakes: {
    title: "The Shakes", on: ["rest"], w: 1.4, cd: 30,
    req: [{ q: "kind", in: ["mortal"] }, { q: "tally", k: "kills", gte: 1 }],
    text: "It catches up with you in the shower: the weight of the thing, the sound it made. Your hands won't stop shaking. Mortals aren't built for this. You do it anyway.",
    choices: [
      { t: "Let it come. Feel all of it.", ok: { text: "You sit on the bathroom floor until the water runs cold. Afterwards your Conviction is quieter, and harder.", fx: [{ fx: "meter", k: "pressure", v: -15 }, { fx: "meter", k: "moral", v: 4 }] } },
      { t: "Pour a drink and clean your weapons.", ok: { text: "Routine is armor. The Dread waits for a worse night.", fx: [{ fx: "meter", k: "pressure", v: -5 }, { fx: "meter", k: "power", v: 10 }] } },
    ],
  },
  the_photograph: {
    title: "Nobody Believes the Photograph", on: ["talk", "listen"], w: 1, cd: 25,
    req: [{ q: "kind", in: ["mortal"] }],
    roles: { n: { who: "npc", where: "city", kind: ["mortal"], noFac: true } },
    text: "{n} shows you a photograph: something on a roof, all wings and elbows. \"Everyone says it's a bird. You don't think it's a bird. I can tell.\"",
    choices: [
      { t: "Tell {n.them} the truth, and teach {n.them} to survive it.", ok: { text: "Salt on the windowsills, iron under the pillow, which streets to avoid. {n} listens like it's scripture.", fx: [{ fx: "bond", n: "$n", t: "friend", v: 40 }, { fx: "meter", k: "moral", v: 4 }, { fx: "strain", d: "$d", v: 1 }] } },
      { t: "\"It's a bird.\"", ok: { text: "{n} doesn't believe you either.", fx: [{ fx: "strain", d: "$d", v: -2 }, { fx: "opinion", n: "$n", v: -4 }] } },
    ],
  },

  // ---------- practitioner: Strain / Balance / Craft ----------
  apprentice_asks: {
    title: "Teach Me", on: ["talk", "arrive"], w: 1, cd: 30,
    req: [{ q: "kind", in: ["practitioner", "crossing"] }],
    roles: { a: { who: "npc", where: "city", kind: ["mortal"] } },
    text: "{a} has seen you light a candle without touching it. \"I've felt it my whole life. Something in me. Please. Show me what it is.\"",
    choices: [
      { t: "Take {a.them} on.", check: { stat: "wil", skill: "ritual", dc: 12 },
        ok: { text: "A first lesson: breathe, draw the circle, ask, don't take. {a} gets a spark on the third try and cries.", fx: [{ fx: "bond", n: "$a", t: "friend", v: 50 }, { fx: "opinion", n: "$a", v: 20, note: "Became their teacher" }, { fx: "meter", k: "moral", v: 4 }, { fx: "xp", v: 15 }] },
        fail: { text: "The first lesson goes badly. A curtain catches fire. {a} is more frightened than inspired.", fx: [{ fx: "opinion", n: "$a", v: 5 }, { fx: "hp", v: -4 }] } },
      { t: "Send {a.them} to Hallowmere Academy.", ok: { text: "They'll take good care of {a.them}. Probably.", fx: [{ fx: "standing", f: "hallowmere", v: 6, why: "Sent us a student" }, { fx: "opinion", n: "$a", v: 10 }] } },
      { t: "Tell {a.them} to forget it. It's safer.", ok: { text: "{a} won't forget it. Nobody does.", fx: [{ fx: "opinion", n: "$a", v: -10 }] } },
    ],
  },
  borrowed_power: {
    title: "The Ley Line Is Right There", on: ["arrive", "patrol"], w: 1, cd: 18,
    req: [{ q: "kind", in: ["practitioner", "crossing"] }, { q: "power", lte: 40 }],
    text: "Under {d} a ley line runs close to the surface, humming like a power cable. You're running low on Craft. You could tap it. The Balance would notice.",
    choices: [
      { t: "Tap it, a little.", check: { stat: "wil", skill: "occult", dc: 12 },
        ok: { text: "A sip, not a gulp. Your Craft fills like a glass under a tap.", fx: [{ fx: "meter", k: "power", v: 40 }, { fx: "meter", k: "pressure", v: 10 }] },
        fail: { text: "It bites back. Streetlights flicker across the whole district.", fx: [{ fx: "meter", k: "power", v: 20 }, { fx: "meter", k: "pressure", v: 25 }, { fx: "strain", d: "$d", v: 6 }] } },
      { t: "Ask the line, properly, with an offering.", req: [{ q: "money", gte: 30 }], ok: { text: "Coins in a crack in the pavement, words in an old language. The line gives freely.", fx: [{ fx: "money", v: -30 }, { fx: "meter", k: "power", v: 30 }, { fx: "meter", k: "moral", v: 2 }] } },
      { t: "Walk on. You'll manage.", ok: { text: "Balance is choosing not to." } },
    ],
  },

  // ---------- vampire: Hunger / Humanity / Vitae ----------
  mirror_test: {
    title: "The Mirror in the Hallway", on: ["rest", "arrive"], w: 1, cd: 25,
    req: [{ q: "kind", in: ["vampire"] }, { q: "moral", lte: 45 }],
    text: "For a second, in the hallway mirror, your reflection is late. It turns its head a moment after you do, and smiles a moment before.",
    choices: [
      { t: "Stare it down.", check: { stat: "wil", dc: 13 },
        ok: { text: "It catches up. It's just you again, tired and pale. You'll do better tomorrow.", fx: [{ fx: "meter", k: "moral", v: 5 }, { fx: "meter", k: "pressure", v: -5 }] },
        fail: { text: "It keeps smiling after you've stopped. You cover the mirror with a sheet.", fx: [{ fx: "meter", k: "moral", v: -3 }, { fx: "meter", k: "pressure", v: 10 }] } },
      { t: "Smile back.", ok: { text: "The Beast likes being seen.", fx: [{ fx: "meter", k: "power", v: 15 }, { fx: "meter", k: "moral", v: -4 }] } },
    ],
  },
  willing_donor: {
    title: "A Willing Vein", on: ["talk", "feed"], w: 1.1, cd: 12,
    req: [{ q: "kind", in: ["vampire", "crossing"] }],
    roles: { v: { who: "npc", where: "city", kind: ["mortal"], opinion: { gte: 40 } } },
    text: "{v} rolls up a sleeve before you've said anything. \"I know what you need. I'd rather it was me than some stranger.\"",
    choices: [
      { t: "Accept, gently.", ok: { text: "You take less than you want and more than you should. {v} sleeps on your couch afterwards, and you watch over {v.them} until dawn.", fx: [{ fx: "meter", k: "pressure", v: -35 }, { fx: "meter", k: "power", v: 25 }, { fx: "opinion", n: "$v", v: 10, note: "Fed them gently" }, { fx: "bond", n: "$v", t: "lover", v: 45 }] } },
      { t: "Give them your blood in return.", req: [{ q: "path", id: "v_courtier", gte: 3 }], ok: { text: "You feed each other. When it's done, {v} looks at you the way people look at a sunrise. {v.they} belong to you now.", fx: [{ fx: "meter", k: "pressure", v: -35 }, { fx: "meter", k: "power", v: 15 }, { fx: "bind", n: "$v", t: "thrall" }, { fx: "opinion", n: "$v", v: 20, note: "Bound by blood" }, { fx: "meter", k: "moral", v: -3 }] } },
      { t: "Refuse. Not {v.them}.", ok: { text: "{v} looks hurt, then relieved, then hurt again.", fx: [{ fx: "meter", k: "moral", v: 4 }, { fx: "meter", k: "pressure", v: 6 }, { fx: "opinion", n: "$v", v: 4 }] } },
    ],
  },

  // ---------- werewolf: Rage / Harmony / Fury ----------
  road_rage: {
    title: "Somebody Cuts You Off", on: ["arrive"], w: 1.2, cd: 10,
    req: [{ q: "kind", in: ["werewolf", "crossing"] }, { q: "pressure", gte: 40 }],
    text: "A driver cuts you off, leans on the horn, and gives you a gesture through the window. Your Rage rises so fast your vision goes red at the edges.",
    choices: [
      { t: "Breathe. Count to ten.", check: { stat: "wil", dc: 12 },
        ok: { text: "Ten. Nine. The light changes. He's gone. You're still you.", fx: [{ fx: "meter", k: "moral", v: 3 }, { fx: "meter", k: "pressure", v: -5 }] },
        fail: { text: "Your fist goes through his side window before you know you've moved.", fx: [{ fx: "meter", k: "pressure", v: -20 }, { fx: "meter", k: "moral", v: -5 }, { fx: "strain", d: "$d", v: 5 }, { fx: "hp", v: -4 }] } },
      { t: "Follow him and let him see your eyes.", ok: { text: "He sees. He will never cut anyone off again.", fx: [{ fx: "meter", k: "pressure", v: -15 }, { fx: "strain", d: "$d", v: 3 }, { fx: "meter", k: "moral", v: -2 }] } },
    ],
  },
  pack_run: {
    title: "Run With Us", on: ["ambient", "rest"], w: 1.1, cd: 14,
    req: [{ q: "kind", in: ["werewolf"] }, { q: "night" }],
    roles: { w: { who: "npc", where: "city", kind: ["werewolf"] } },
    text: "{w} is at your window, grinning, already barefoot. \"The moon's not full but it's close enough. The pack's running tonight. Come.\"",
    choices: [
      { t: "Run with them.", ok: { text: "Through the woods at the edge of {city}, a dozen of you, howling for the joy of it. For one night your Rage has somewhere to go.", fx: [{ fx: "meter", k: "pressure", v: -30 }, { fx: "meter", k: "moral", v: 5 }, { fx: "opinion", n: "$w", v: 15, note: "Ran with the pack" }, { fx: "standing", f: "moonbound", v: 4, why: "Ran with the pack" }, { fx: "lose", slots: 3 }] } },
      { t: "Not tonight.", ok: { text: "{w} shrugs and drops from the sill. You hear the howls later, and ache.", fx: [{ fx: "meter", k: "pressure", v: 5 }] } },
    ],
  },

  // ---------- fae: Drab / Oaths / Glamour ----------
  careless_promise: {
    title: "\"I Promise\"", on: ["talk"], w: 1.1, cd: 20,
    req: [{ q: "kind", in: ["fae"] }],
    roles: { n: { who: "npc", where: "city", notKind: ["fae"] } },
    text: "{n} is asking for help with something small. \"Promise you'll come Saturday?\" Mortals say \"I promise\" like it costs nothing. For you, it is binding.",
    choices: [
      { t: "Promise, and keep it.", ok: { text: "Saturday you're there, as sure as the tide. {n} never knows what it cost you to be certain.", fx: [{ fx: "opinion", n: "$n", v: 15, note: "Kept a promise" }, { fx: "meter", k: "moral", v: 5 }, { fx: "lose", slots: 2 }] } },
      { t: "Answer without quite promising.", check: { stat: "cha", skill: "persuasion", dc: 11 },
        ok: { text: "\"I'll certainly try to be there.\" True, and binding on nothing. {n} doesn't notice.", fx: [{ fx: "meter", k: "power", v: 5 }] },
        fail: { text: "\"That's not a yes.\" {n} is hurt.", fx: [{ fx: "opinion", n: "$n", v: -6 }] } },
    ],
  },
  the_drab: {
    title: "Fluorescent Lights", on: ["work", "arrive"], w: 1.2, cd: 12,
    req: [{ q: "kind", in: ["fae", "spiritkin"] }, { q: "use", in: ["work", "public"] }],
    text: "Strip lighting, beige carpet, a printer jammed with the same error for a week. The Drab of this place presses on you like a hand over your mouth. Your Glamour thins.",
    choices: [
      { t: "Bring a little wonder in.", check: { stat: "cha", skill: "occult", dc: 12 },
        ok: { text: "A paper crane on every desk by lunch, and nobody knows who folded them. The room breathes. So do you.", fx: [{ fx: "meter", k: "pressure", v: -15 }, { fx: "meter", k: "power", v: 10 }] },
        fail: { text: "Your crane comes out lopsided and ordinary. The beige wins today.", fx: [{ fx: "meter", k: "pressure", v: 8 }] } },
      { t: "Leave for somewhere with trees.", ok: { text: "An hour in the park, barefoot in the grass. Better.", fx: [{ fx: "meter", k: "pressure", v: -10 }, { fx: "lose", slots: 1 }] } },
    ],
  },

  // ---------- infernal: Torment / Remembrance / Brimstone ----------
  temptation_offered: {
    title: "They Want a Deal", on: ["talk", "listen"], w: 1.1, cd: 18,
    req: [{ q: "kind", in: ["infernal"] }],
    roles: { n: { who: "npc", where: "city", kind: ["mortal"] } },
    text: "{n} has found out what you are and wants something: money, a lover's attention, a rival's ruin. \"Name your price.\" The old hunger for souls stirs.",
    choices: [
      { t: "Make the deal.", ok: { text: "A handshake that burns. {n} gets what {n.they} asked for. You get what you're owed, eventually.", fx: [{ fx: "meter", k: "power", v: 30 }, { fx: "meter", k: "pressure", v: -15 }, { fx: "meter", k: "moral", v: -6 }, { fx: "money", v: 100 }] } },
      { t: "Talk {n.them} out of it.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "You tell {n.them} how these things end. You would know. {n} goes home with nothing, and with everything still {n.their} own.", fx: [{ fx: "meter", k: "moral", v: 6 }, { fx: "meter", k: "pressure", v: 8 }, { fx: "opinion", n: "$n", v: 10 }] },
        fail: { text: "{n} goes looking for someone less scrupulous.", fx: [{ fx: "meter", k: "moral", v: 2 }] } },
    ],
  },
  remembering_light: {
    title: "You Remember", on: ["rest", "ambient"], w: 1, cd: 25,
    req: [{ q: "kind", in: ["infernal"] }],
    text: "Choir music from an open church door, and for a moment you remember what you were before the Fall, or before the deal, or before whatever it was. It hurts like sunlight on a burn.",
    choices: [
      { t: "Go in and sit at the back.", check: { stat: "wil", dc: 13 },
        ok: { text: "Nobody throws you out. The music doesn't stop. You leave with a little of your Remembrance back.", fx: [{ fx: "meter", k: "moral", v: 8 }, { fx: "meter", k: "pressure", v: -10 }] },
        fail: { text: "The holy ground pushes back. You make it two pews before you have to leave.", fx: [{ fx: "hp", v: -8 }, { fx: "meter", k: "moral", v: 3 }] } },
      { t: "Walk on, faster.", ok: { text: "Torment is easier than remembering.", fx: [{ fx: "meter", k: "pressure", v: 6 }] } },
    ],
  },

  // ---------- celestial: Doubt / Grace / Grace ----------
  no_answer: {
    title: "Silence From Above", on: ["rest", "ambient"], w: 1.5, cd: 20,
    req: [{ q: "kind", in: ["celestial"] }],
    text: "You pray, the way you were made to, and nothing answers. Not anger, not instructions: nothing. The Doubt arrives like a draught under a door.",
    choices: [
      { t: "Keep faith without an answer.", check: { stat: "wil", dc: 12 },
        ok: { text: "You do the right thing anyway. Maybe that was the answer.", fx: [{ fx: "meter", k: "pressure", v: -12 }, { fx: "meter", k: "moral", v: 4 }] },
        fail: { text: "The silence stays with you all day.", fx: [{ fx: "meter", k: "pressure", v: 10 }] } },
      { t: "Ask a mortal what faith feels like.", ok: { text: "A night-shift nurse tells you it mostly feels like getting up again. That helps more than it should.", fx: [{ fx: "meter", k: "pressure", v: -8 }, { fx: "meter", k: "moral", v: 2 }] } },
    ],
  },
  vessel_strain: {
    title: "The Vessel Aches", on: ["rest", "ambient"], w: 1, cd: 20,
    req: [{ q: "kind", in: ["celestial"] }, { q: "lineage", in: ["celestial.host"] }],
    text: "The body you wear belonged to someone, and they're still in here, somewhere, quietly. Tonight their memories leak through: a daughter's laugh, a kitchen, a song.",
    choices: [
      { t: "Visit the daughter, from a distance.", ok: { text: "She's grown. She's well. Your vessel weeps, and you let it.", fx: [{ fx: "meter", k: "moral", v: 6 }, { fx: "meter", k: "pressure", v: -6 }, { fx: "lose", slots: 1 }] } },
      { t: "Push the memories down.", check: { stat: "wil", dc: 12 },
        ok: { text: "Quiet again. Efficient. Cold.", fx: [{ fx: "meter", k: "power", v: 15 }, { fx: "meter", k: "moral", v: -3 }] },
        fail: { text: "They don't go. You spend the night humming a stranger's song.", fx: [{ fx: "meter", k: "pressure", v: 8 }] } },
    ],
  },

  // ---------- dead: Shadow / Tethers / Grief ----------
  the_shadow_speaks: {
    title: "The Shadow Has an Idea", on: ["rest", "ambient"], w: 1.3, cd: 12,
    req: [{ q: "kind", in: ["dead"] }, { q: "pressure", gte: 45 }],
    text: "The Shadow in you speaks in your own voice, very reasonably: \"Why hold on? They don't need you. Let go of one tether, just one, and see how light you feel.\"",
    choices: [
      { t: "Hold every tether tighter.", check: { stat: "wil", dc: 13 },
        ok: { text: "You list them out loud, every person and place that keeps you here. The Shadow sulks.", fx: [{ fx: "meter", k: "pressure", v: -15 }, { fx: "meter", k: "moral", v: 4 }] },
        fail: { text: "You lose the thread of one of them. It takes days to find it again.", fx: [{ fx: "meter", k: "moral", v: -6 }, { fx: "meter", k: "pressure", v: 6 }] } },
      { t: "Let the Shadow drive for an hour.", ok: { text: "Grief pours into you, cold and strong. You don't like what you did with it.", fx: [{ fx: "meter", k: "power", v: 25 }, { fx: "meter", k: "moral", v: -6 }, { fx: "strain", d: "$d", v: 4 }] } },
    ],
  },
  unfinished_letter: {
    title: "Unfinished Business", on: ["arrive", "rest"], w: 1, cd: 25,
    req: [{ q: "kind", in: ["dead"] }],
    roles: { k: { who: "npc", where: "city", kind: ["mortal"] } },
    text: "{k} is sorting through boxes in the house you died in. {k.they} found a letter you never finished, and now it's open in {k.their} hands.",
    choices: [
      { t: "Help them understand it.", req: [{ q: "power", gte: 15 }], ok: { text: "A draught turns the page; a pen rolls across the table. {k} finishes the letter for you, in {k.their} own hand, and cries.", fx: [{ fx: "meter", k: "power", v: -15 }, { fx: "meter", k: "moral", v: 8 }, { fx: "meter", k: "pressure", v: -12 }] } },
      { t: "Just watch.", ok: { text: "Some things are better unfinished.", fx: [{ fx: "meter", k: "moral", v: 2 }] } },
    ],
  },

  // ---------- ravenous: Appetite / Restraint / Gorge ----------
  smell_of_meat: {
    title: "The Smell From the Butcher's", on: ["arrive"], w: 1.2, cd: 8,
    req: [{ q: "kind", in: ["ravenous"] }, { q: "pressure", gte: 50 }],
    text: "Raw meat, iron, cold rooms. It isn't what you really want, but the Appetite isn't fussy when it's this loud.",
    choices: [
      { t: "Buy a whole side of beef ($60).", cost: { money: 60 }, ok: { text: "You eat it in the dark of your kitchen, all of it. It holds the Appetite back for a while.", fx: [{ fx: "meter", k: "pressure", v: -25 }, { fx: "meter", k: "moral", v: 2 }] } },
      { t: "Hold on with Restraint alone.", check: { stat: "wil", dc: 14 },
        ok: { text: "You walk past. And past the next one. Your Restraint is a muscle, and it's getting stronger.", fx: [{ fx: "meter", k: "moral", v: 5 }, { fx: "xp", v: 10 }] },
        fail: { text: "You find yourself following a man home from the butcher's. You stop at his gate. This time.", fx: [{ fx: "meter", k: "pressure", v: 10 }, { fx: "meter", k: "moral", v: -4 }] } },
    ],
  },
  stolen_memory: {
    title: "Their Memories, Not Yours", on: ["rest", "ambient"], w: 1.4, cd: 20,
    req: [{ q: "kind", in: ["ravenous"] }, { q: "tally", k: "kills", gte: 1 }],
    text: "Whoever you last ate is still in you: a phone number you never learned, the name of a dog you never owned, a wife's face. It's getting harder to tell which memories are yours.",
    choices: [
      { t: "Write down what's yours.", ok: { text: "A list on the fridge: your name, your birthday, your mother's name. You read it every morning.", fx: [{ fx: "meter", k: "moral", v: 4 }, { fx: "meter", k: "pressure", v: -6 }] } },
      { t: "Call the number.", ok: { text: "A woman answers. You hang up. You know now who to leave money for.", fx: [{ fx: "money", v: -50 }, { fx: "meter", k: "moral", v: 5 }] } },
    ],
  },

  // ---------- skinchanger: Slippage / Self / Flux ----------
  wrong_face_morning: {
    title: "Whose Face Is This?", on: ["rest"], w: 1.2, cd: 14,
    req: [{ q: "kind", in: ["skinchanger"] }, { q: "pressure", gte: 40 }],
    text: "You wake up and the face in the mirror isn't yours. You didn't choose it. You don't remember whose it is.",
    choices: [
      { t: "Find your own face, feature by feature.", check: { stat: "wil", dc: 13 },
        ok: { text: "Your nose, your scar, the crooked tooth. It takes an hour. You're you again.", fx: [{ fx: "meter", k: "pressure", v: -20 }, { fx: "meter", k: "moral", v: 4 }] },
        fail: { text: "You get most of it back. Your eyes stay a stranger's for the rest of the week.", fx: [{ fx: "meter", k: "pressure", v: 5 }, { fx: "meter", k: "moral", v: -3 }] } },
      { t: "Wear it out and see who recognizes it.", ok: { text: "A woman in a café stops dead and says a name. You leave before she can say anything else.", fx: [{ fx: "rumor", text: "Someone in {city} saw a dead relative's face on a stranger.", rel: 0.7 }, { fx: "strain", d: "$d", v: 3 }, { fx: "meter", k: "power", v: 10 }] } },
    ],
  },
  borrowed_life: {
    title: "A Face That Opens Doors", on: ["talk", "arrive"], w: 1, cd: 20,
    req: [{ q: "kind", in: ["skinchanger"] }],
    roles: { t: { who: "npc", where: "city", rank: { gte: 1 } } },
    text: "{t} has keys, passwords and the trust of {t.fac}. You've studied {t.them} long enough to wear {t.their} face.",
    choices: [
      { t: "Wear it for an afternoon.", check: { stat: "cha", skill: "stealth", dc: 14 },
        ok: { text: "Nobody questions you. You walk out with secrets and an envelope of cash from {t.their} desk.", fx: [{ fx: "money", v: 150 }, { fx: "res", f: "$t.fac", k: "secrecy", v: -5 }, { fx: "meter", k: "power", v: -15 }, { fx: "meter", k: "pressure", v: 10 }] },
        fail: { text: "{t.their} dog knows. Dogs always know.", fx: [{ fx: "standing", f: "$t.fac", v: -10, why: "Someone wore one of our faces" }, { fx: "opinion", n: "$t", v: -20 }] } },
      { t: "Decide that's a line you won't cross.", ok: { text: "Your Self is a thing you have to choose, every day.", fx: [{ fx: "meter", k: "moral", v: 4 }] } },
    ],
  },

  // ---------- spiritkin: Fading / Nature / Essence ----------
  forgotten_shrine: {
    title: "The Forgotten Shrine", on: ["arrive", "patrol"], w: 1, cd: 20,
    req: [{ q: "kind", in: ["spiritkin", "believed"] }],
    text: "Behind a laundromat in {d}, a tiny shrine nobody has tended in years: a cracked bowl, a faded paper charm. Something like you used to live here.",
    choices: [
      { t: "Clean it and leave an offering.", ok: { text: "Fresh water, a coin, a flower. The air goes still and grateful. Your Fading slows.", fx: [{ fx: "meter", k: "pressure", v: -15 }, { fx: "meter", k: "moral", v: 3 }, { fx: "money", v: -5 }] } },
      { t: "Take what power is left in it.", ok: { text: "A thin trickle of old Essence. Then the shrine is just a bowl.", fx: [{ fx: "meter", k: "power", v: 20 }, { fx: "meter", k: "moral", v: -4 }] } },
    ],
  },
  being_believed: {
    title: "A Child Believes in You", on: ["talk", "arrive"], w: 1, cd: 25,
    req: [{ q: "kind", in: ["spiritkin"] }],
    roles: { c: { who: "npc", where: "city", kind: ["mortal"] } },
    text: "{c}'s little girl saw what you are and told {c.them}, completely seriously, that you're a fox spirit and you'll protect the house. She's left you a saucer of milk.",
    choices: [
      { t: "Protect the house.", ok: { text: "Nothing gets past the gate of that house again. Every night there's a saucer, and every night you feel more solid.", fx: [{ fx: "meter", k: "pressure", v: -20 }, { fx: "meter", k: "power", v: 10 }, { fx: "opinion", n: "$c", v: 10 }, { fx: "meter", k: "moral", v: 3 }] } },
      { t: "Drink the milk and move on.", ok: { text: "Delicious. The belief lingers on you like perfume.", fx: [{ fx: "meter", k: "pressure", v: -8 }] } },
    ],
  },

  // ---------- believed: Obscurity / Covenant / Worship ----------
  three_regulars: {
    title: "Your Three Regulars", on: ["arrive", "rest"], w: 1.2, cd: 12,
    req: [{ q: "kind", in: ["believed"] }],
    text: "Your followers, all three of them, have brought you a cake, a candle and a request: one of them needs a job, one needs a cure, one needs a sign.",
    choices: [
      { t: "Grant the sign.", check: { stat: "wil", skill: "ritual", dc: 12 },
        ok: { text: "A flock of birds spelling out a word. They weep. Word gets around: seven followers by the weekend.", fx: [{ fx: "meter", k: "power", v: 20 }, { fx: "meter", k: "pressure", v: -15 }, { fx: "strain", d: "$d", v: 3 }] },
        fail: { text: "The birds just fly around. Your followers are kind about it.", fx: [{ fx: "meter", k: "pressure", v: 5 }] } },
      { t: "Find the job, quietly.", ok: { text: "A phone call, a favor. It's not miraculous. It's what your Covenant asks of you.", fx: [{ fx: "meter", k: "moral", v: 6 }, { fx: "meter", k: "power", v: 5 }, { fx: "lose", slots: 1 }] } },
    ],
  },
  rival_god: {
    title: "Another God in Town", on: ["arrive", "listen"], w: 0.9, cd: 30,
    req: [{ q: "kind", in: ["believed"] }],
    text: "A billboard: a smiling self-help guru, a rented stadium, a crowd of thousands. The worship pouring into him makes your teeth ache. He isn't a man. He's something like you, but hungrier.",
    choices: [
      { t: "Go to the rally and steal some of his crowd.", check: { stat: "cha", skill: "persuasion", dc: 15 },
        ok: { text: "A dozen people walk out with you, talking about your little diner. He notices. He'll come calling.", fx: [{ fx: "meter", k: "power", v: 30 }, { fx: "meter", k: "pressure", v: -10 }, { fx: "rumor", text: "There's a new god rising in {city}, filling stadiums.", rel: 0.9 }] },
        fail: { text: "His people see you for what you are and walk you out.", fx: [{ fx: "hp", v: -8 }, { fx: "meter", k: "pressure", v: 8 }] } },
      { t: "Stay small. Small gods last longer.", ok: { text: "True, so far.", fx: [{ fx: "meter", k: "moral", v: 3 }] } },
    ],
  },

  // ---------- mythborn: Legend / Burden / Myth ----------
  hoard_calls: {
    title: "The Hoard Calls", on: ["rest", "ambient"], w: 1, cd: 18,
    req: [{ q: "kind", in: ["mythborn"] }],
    text: "The old instinct, the old Legend: gather, keep, guard. A gold watch in a pawnshop window has been singing to you for a week.",
    choices: [
      { t: "Buy it ($200).", cost: { money: 200 }, ok: { text: "It goes on the pile with the others. The pile is getting large. You feel enormous.", fx: [{ fx: "meter", k: "power", v: 25 }, { fx: "meter", k: "pressure", v: -15 }] } },
      { t: "Give something away instead.", ok: { text: "A box of your treasures to a shelter auction. It's agony, and it's right.", fx: [{ fx: "meter", k: "moral", v: 6 }, { fx: "meter", k: "pressure", v: 8 }] } },
    ],
  },
  legend_noticed: {
    title: "Someone Recognizes the Legend", on: ["arrive", "talk"], w: 0.9, cd: 25,
    req: [{ q: "kind", in: ["mythborn"] }],
    roles: { s: { who: "npc", where: "city", fac: ["lantern", "assembly", "eldest"] } },
    text: "{s} of {s.fac} has an old book, and in the book is a woodcut of something that looks very like what you are when you stop pretending.",
    choices: [
      { t: "Ask what else the book says.", check: { stat: "wit", skill: "lore", dc: 13 },
        ok: { text: "How your kind died out the last time: who hunted them, and why. You'll know them when they come.", fx: [{ fx: "skill", k: "lore", v: 1 }, { fx: "opinion", n: "$s", v: 10 }] },
        fail: { text: "{s} closes the book. \"Some things I won't tell even you.\"" } },
      { t: "Ask {s.them} to keep it quiet.", ok: { text: "\"Of course.\" {s} means it, for now. You owe {s.fac} a favor.", fx: [{ fx: "standing", f: "$s.fac", v: 4, why: "Kept their secret" }, { fx: "opinion", n: "$s", v: 8 }] } },
    ],
  },

  // ---------- crossing: Instability / Balance / Blend ----------
  two_natures: {
    title: "Two Natures Pull", on: ["rest", "ambient"], w: 1.3, cd: 10,
    req: [{ q: "kind", in: ["crossing"] }, { q: "pressure", gte: 45 }],
    text: "Tonight the two halves of you don't agree about anything: what to eat, where to sleep, who to trust. Your Instability climbs like a fever.",
    choices: [
      { t: "Give each side an hour.", ok: { text: "An hour running, an hour in a quiet room with candles. A truce, for now.", fx: [{ fx: "meter", k: "pressure", v: -20 }, { fx: "lose", slots: 2 }] } },
      { t: "Force them together.", check: { stat: "wil", dc: 14 },
        ok: { text: "For a moment you're one thing, whole and terrible and strong. It doesn't last, but you remember how.", fx: [{ fx: "meter", k: "pressure", v: -25 }, { fx: "meter", k: "power", v: 20 }, { fx: "xp", v: 20 }] },
        fail: { text: "You tear a little. It takes days to knit.", fx: [{ fx: "hp", v: -12 }, { fx: "meter", k: "pressure", v: 10 }] } },
    ],
  },
  neither_side: {
    title: "Not One of Us", on: ["talk", "arrive"], w: 1, cd: 25,
    req: [{ q: "kind", in: ["crossing"] }],
    roles: { n: { who: "npc", where: "city", notKind: ["mortal", "crossing"] } },
    text: "{n} looks at you the way everyone in {n.fac} does, with a mix of curiosity and contempt. \"You're not really one of us. You're not really one of them, either. What are you for?\"",
    choices: [
      { t: "\"Bridges.\"", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "{n} thinks about that for a long time. \"Huh.\" It isn't respect yet, but it's closer.", fx: [{ fx: "opinion", n: "$n", v: 15 }, { fx: "standing", f: "$n.fac", v: 3 }, { fx: "meter", k: "moral", v: 3 }] },
        fail: { text: "{n} laughs. You hear it for days.", fx: [{ fx: "meter", k: "pressure", v: 6 }] } },
      { t: "Show {n.them} exactly what you can do.", ok: { text: "{n} doesn't ask again.", fx: [{ fx: "opinion", n: "$n", v: -10 }, { fx: "meter", k: "power", v: 10 }, { fx: "strain", d: "$d", v: 2 }] } },
    ],
  },
};
