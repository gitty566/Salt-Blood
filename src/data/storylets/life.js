// Storylets of ordinary life, which goes on whether or not you're a monster:
// rent, work, family, love, sleep, and the people from before.

export const LIFE = {
  rent_due: {
    title: "Rent Is Due", on: ["rest"], w: 1.3, cd: 28,
    req: [{ q: "money", lte: 250 }],
    text: "A note under the door from the landlord: rent is due Friday, and \"there will be no more extensions\". Underlined twice.",
    choices: [
      { t: "Pay what you can ($100).", cost: { money: 100 }, ok: { text: "It buys you a month of dirty looks instead of an eviction.", fx: [{ fx: "meter", k: "pressure", v: -4 }] } },
      { t: "Talk the landlord round.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "You fix the boiler, she knocks fifty off and gives you till the end of the month.", fx: [{ fx: "meter", k: "pressure", v: -6 }, { fx: "lose", slots: 1 }] },
        fail: { text: "\"Friday.\" The door closes.", fx: [{ fx: "meter", k: "pressure", v: 8 }] } },
      { t: "Pick up an extra shift somewhere.", ok: { text: "A double at the loading dock. Your back hates you. The rent is paid.", fx: [{ fx: "money", v: 60 }, { fx: "lose", slots: 3 }, { fx: "hp", v: -4 }] } },
    ],
  },

  old_friend: {
    title: "A Call From Before", on: ["rest", "ambient"], w: 1.1, cd: 30,
    text: "Your phone lights up with a name from before all this: someone who knew you when you were simpler. \"Hey. It's been forever. I just wanted to hear your voice.\"",
    choices: [
      { t: "Talk for an hour about nothing.", ok: { text: "Old jokes, old names, a laugh you'd forgotten you had. You hang up feeling more like yourself.", fx: [{ fx: "meter", k: "moral", v: 5 }, { fx: "meter", k: "pressure", v: -10 }] } },
      { t: "Tell them the truth.", req: [{ q: "notKind", in: ["mortal"] }], check: { stat: "cha", dc: 13 },
        ok: { text: "A long silence. Then: \"Okay. Okay. I'm still your friend.\" You cry a little after you hang up.", fx: [{ fx: "meter", k: "moral", v: 10 }, { fx: "meter", k: "pressure", v: -15 }] },
        fail: { text: "They laugh, then stop laughing. They don't call again.", fx: [{ fx: "meter", k: "pressure", v: 10 }] } },
      { t: "Let it ring.", ok: { text: "Safer for them. Lonelier for you.", fx: [{ fx: "meter", k: "moral", v: -2 }] } },
    ],
  },

  nightmare: {
    title: "The Dream Again", on: ["rest"], w: 1.4, cd: 8,
    req: [{ q: "pressure", gte: 50 }],
    text: "The same dream: a hallway, a door you shouldn't open, and something on the other side of it wearing your face. You wake up with your hands clenched.",
    choices: [
      { t: "Open the door this time.", check: { stat: "wil", dc: 13 },
        ok: { text: "Behind the door is only you, tired and scared. You tell yourself it's okay. In the morning, it nearly is.", fx: [{ fx: "meter", k: "pressure", v: -15 }, { fx: "meter", k: "moral", v: 2 }] },
        fail: { text: "Something grabs your wrist. You wake screaming, and don't sleep again.", fx: [{ fx: "meter", k: "pressure", v: 6 }, { fx: "hp", v: -4 }] } },
      { t: "Get up and walk it off.", ok: { text: "The street at four in the morning is its own kind of medicine.", fx: [{ fx: "meter", k: "pressure", v: -6 }] } },
    ],
  },

  date_night: {
    title: "Date Night", on: ["talk", "rest"], w: 1.3, cd: 12,
    roles: { l: { who: "npc", where: "city", withYou: "lover" } },
    text: "{l} has booked a table somewhere with candles and won't tell you what the occasion is. \"Does there have to be one?\"",
    choices: [
      { t: "Be completely present.", ok: { text: "For three hours you don't think about factions or hunger or the dark. Just {l}.", fx: [{ fx: "opinion", n: "$l", v: 10, note: "A good night" }, { fx: "meter", k: "pressure", v: -15 }, { fx: "meter", k: "moral", v: 3 }, { fx: "money", v: -40 }] } },
      { t: "Tell {l.them} something you've never told anyone.", check: { stat: "cha", dc: 11 },
        ok: { text: "{l} takes your hand across the table and doesn't let go.", fx: [{ fx: "bond", n: "$l", t: "lover", v: 80 }, { fx: "opinion", n: "$l", v: 15, note: "Trusted them" }] },
        fail: { text: "It comes out wrong. The rest of dinner is quiet.", fx: [{ fx: "opinion", n: "$l", v: -5 }] } },
      { t: "Take a call in the middle of it.", ok: { text: "It was important. {l} pays the bill and goes home alone.", fx: [{ fx: "opinion", n: "$l", v: -12, note: "Took a call on date night" }, { fx: "xp", v: 5 }] } },
    ],
  },

  credit_stolen: {
    title: "Somebody Else's Name on It", on: ["work"], w: 1.1, cd: 20,
    roles: { c: { who: "npc", where: "district", kind: ["mortal"] } },
    text: "The boss is praising {c} for the thing you did last week. {c} is nodding, modestly.",
    choices: [
      { t: "Correct the record.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "Calmly, with receipts. The boss apologizes. {c} doesn't.", fx: [{ fx: "money", v: 50 }, { fx: "opinion", n: "$c", v: -15, note: "Called them out at work" }] },
        fail: { text: "You come across as petty. The boss sides with {c}.", fx: [{ fx: "opinion", n: "$c", v: -8 }] } },
      { t: "Let it go, this once.", ok: { text: "{c} buys you a coffee later without explanation. It's something.", fx: [{ fx: "opinion", n: "$c", v: 8 }, { fx: "meter", k: "pressure", v: 3 }] } },
    ],
  },

  overtime: {
    title: "Can You Stay Late?", on: ["work"], w: 1.2, cd: 6,
    text: "Your manager hovers. Someone called in sick, the shipment is late, and could you possibly, just tonight…",
    choices: [
      { t: "Stay.", ok: { text: "Time and a half. Your feet ache.", fx: [{ fx: "money", v: 70 }, { fx: "lose", slots: 2 }] } },
      { t: "\"I have plans.\"", req: [{ q: "night" }], ok: { text: "Your manager sighs. You do have plans. They involve the dark.", fx: [] } },
      { t: "Stay, and look through the files while nobody's watching.", check: { stat: "wit", skill: "investigation", dc: 12 },
        ok: { text: "Overtime pay, and an invoice to a company that doesn't exist, delivering to an address in {d} that isn't on any map.", fx: [{ fx: "money", v: 70 }, { fx: "lose", slots: 2 }, { fx: "rumor", text: "A shell company is shipping something to a hidden address in {d}.", rel: 0.85 }] },
        fail: { text: "The manager walks in while you're in the cabinet. Awkward.", fx: [{ fx: "money", v: 30 }, { fx: "lose", slots: 2 }] } },
    ],
  },

  stray: {
    title: "A Stray", on: ["arrive", "ambient"], w: 0.9, cd: 40, once: true,
    req: [{ q: "use", in: ["home", "public", "neutral"] }],
    text: "A skinny cat with one torn ear has decided you belong to it. It follows you three blocks and sits on your doorstep as if it's been waiting for years.",
    choices: [
      { t: "Let it in.", ok: { text: "It eats like a lion and sleeps on your feet. It doesn't seem to care what you are.", fx: [{ fx: "flag", k: "has_cat" }, { fx: "meter", k: "moral", v: 4 }, { fx: "meter", k: "pressure", v: -8 }] } },
      { t: "Feed it, but don't let it in.", ok: { text: "It comes back every morning anyway.", fx: [{ fx: "meter", k: "moral", v: 1 }] } },
      { t: "Shoo it away.", req: [{ q: "kind", in: ["vampire", "ravenous", "infernal"] }], ok: { text: "It hisses at you, which is fair. Animals always know.", fx: [] } },
    ],
  },

  cat_brings_gift: {
    title: "The Cat Brought Something", on: ["rest"], w: 1, cd: 30,
    req: [{ q: "flag", k: "has_cat" }],
    text: "On your pillow, proudly placed: a small grey thing that isn't a mouse. It has too many legs and a face like a crumpled baby.",
    choices: [
      { t: "Bag it and take it to someone who knows.", ok: { text: "A Lantern scholar turns it over with tweezers. \"Where did your cat find this?\" Good question.", fx: [{ fx: "standing", f: "lantern", v: 3 }, { fx: "rumor", text: "Something small and wrong is breeding near your home in {d}.", rel: 0.9 }] } },
      { t: "Tell the cat it's a good cat.", ok: { text: "It purrs. You check the locks twice.", fx: [{ fx: "meter", k: "moral", v: 1 }] } },
    ],
  },

  neighbors: {
    title: "Through the Wall", on: ["rest"], w: 1, cd: 18,
    req: [{ q: "use", in: ["home"] }],
    text: "Shouting next door, then something breaking, then a silence that's worse than the shouting.",
    choices: [
      { t: "Knock.", check: { stat: "cha", skill: "command", dc: 12 },
        ok: { text: "The man who opens the door changes his tone when he sees you. Later his wife leaves with a suitcase and your phone number.", fx: [{ fx: "meter", k: "moral", v: 5 }, { fx: "xp", v: 10 }] },
        fail: { text: "\"Mind your own business.\" The door slams. The silence goes on.", fx: [{ fx: "meter", k: "pressure", v: 5 }] } },
      { t: "Call the police.", ok: { text: "Blue lights in the street. It's not a solution, but it's tonight's.", fx: [{ fx: "meter", k: "moral", v: 2 }] } },
      { t: "Put headphones on.", ok: { text: "You sleep. Mostly.", fx: [{ fx: "meter", k: "moral", v: -2 }] } },
    ],
  },

  flu: {
    title: "Laid Low", on: ["rest", "work"], w: 0.8, cd: 45,
    req: [{ q: "kind", in: ["mortal", "practitioner", "skinchanger", "believed"] }],
    text: "It hits in the night: fever, aches, the whole body turned against you. Even the dark has to wait for a box of tissues.",
    choices: [
      { t: "Stay in bed.", ok: { text: "Two days of soup and bad television.", fx: [{ fx: "lose", slots: 6 }, { fx: "hp", v: 20 }, { fx: "meter", k: "pressure", v: -10 }] } },
      { t: "Push through it.", check: { stat: "end", skill: "athletics", dc: 12 },
        ok: { text: "You're miserable, but you're working.", fx: [{ fx: "hp", v: -6 }] },
        fail: { text: "You collapse in the shower. Two days in bed anyway, and three more feeling sorry for yourself.", fx: [{ fx: "lose", slots: 8 }, { fx: "hp", v: -10 }] } },
    ],
  },

  scratch_card: {
    title: "Scratch Card", on: ["ambient", "arrive"], w: 0.7, cd: 30,
    req: [{ q: "tag", in: ["shop", "diner", "street", "motel", "market"] }],
    text: "Change from a purchase, a scratch card on the counter, a coin in your pocket. Why not.",
    choices: [
      { t: "Scratch it ($2).", cost: { money: 2 }, check: { stat: "wit", dc: 15 },
        ok: { text: "Three cherries. $200. The clerk claps.", fx: [{ fx: "money", v: 200 }] },
        fail: { text: "Nothing. Of course nothing." } },
      { t: "Ask the luck to break your way.", req: [{ q: "kind", in: ["fae", "spiritkin", "believed", "infernal"] }], ok: { text: "You win $80, and somewhere in the city somebody else's luck goes sour. Probably.", fx: [{ fx: "money", v: 80 }, { fx: "meter", k: "moral", v: -1 }] } },
    ],
  },

  family_dinner: {
    title: "Family Dinner", on: ["talk", "rest"], w: 1.1, cd: 20,
    roles: { k: { who: "npc", where: "city", withYou: "kin" } },
    text: "{k} has made dinner, set two places, and is pretending this is normal. Something is on {k.their} mind.",
    choices: [
      { t: "Ask what's wrong.", check: { stat: "cha", skill: "persuasion", dc: 11 },
        ok: { text: "{k} is in trouble: money, or a person, or both. You promise to help, and mean it.", fx: [{ fx: "opinion", n: "$k", v: 15, note: "Listened over dinner" }, { fx: "meter", k: "moral", v: 3 }] },
        fail: { text: "\"Nothing. Eat your food.\" Whatever it is, {k} isn't ready.", fx: [{ fx: "opinion", n: "$k", v: 3 }] } },
      { t: "Just enjoy the meal.", ok: { text: "It tastes like childhood.", fx: [{ fx: "meter", k: "pressure", v: -12 }, { fx: "opinion", n: "$k", v: 6 }] } },
      { t: "Leave early. You have things to do.", ok: { text: "{k} wraps you a plate. Doesn't say anything. Doesn't need to.", fx: [{ fx: "opinion", n: "$k", v: -8 }] } },
    ],
  },

  the_ex: {
    title: "Your Ex Is Here", on: ["arrive", "talk"], w: 0.9, cd: 30,
    req: [{ q: "use", in: ["social", "public"] }],
    roles: { x: { who: "npc", where: "district", withYou: "grudge" } },
    text: "{x} spots you across the room and doesn't look away. There's history there, and none of it is finished.",
    choices: [
      { t: "Go over and clear the air.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "It takes two drinks and one apology. You leave as something like friends.", fx: [{ fx: "opinion", n: "$x", v: 35, note: "Cleared the air" }] },
        fail: { text: "Old arguments, new volume. Security asks you both to leave.", fx: [{ fx: "opinion", n: "$x", v: -10 }] } },
      { t: "Leave by the back door.", ok: { text: "Cowardly. Effective." } },
    ],
  },

  donation: {
    title: "The Collection Tin", on: ["arrive"], w: 0.9, cd: 20,
    req: [{ q: "day" }, { q: "use", in: ["public", "sacred", "social"] }],
    text: "Volunteers with collection tins outside, raising money for the families who lost homes in {d}.",
    choices: [
      { t: "Give generously ($60).", cost: { money: 60 }, ok: { text: "A sticker for your coat and a feeling that sticks around longer.", fx: [{ fx: "meter", k: "moral", v: 5 }, { fx: "control", d: "$d", f: "families", v: 1 }] } },
      { t: "Give a little ($10).", cost: { money: 10 }, ok: { text: "Every bit helps, they tell you.", fx: [{ fx: "meter", k: "moral", v: 1 }] } },
      { t: "Volunteer an afternoon.", ok: { text: "You carry boxes until the light goes.", fx: [{ fx: "meter", k: "moral", v: 4 }, { fx: "lose", slots: 1 }] } },
    ],
  },

  letter_home: {
    title: "A Letter", on: ["rest"], w: 0.8, cd: 40,
    text: "A real letter, handwritten, from somewhere you used to live. Most of it is news about people you barely remember. The last line says: \"Someone was asking about you. They had strange eyes.\"",
    choices: [
      { t: "Write back and ask who.", ok: { text: "The answer comes a week later: a description that could fit a dozen people in {city}. One of them, maybe, is looking for you.", fx: [{ fx: "rumor", text: "Someone from outside {city} has been asking after you by name.", rel: 0.7 }] } },
      { t: "Burn it.", ok: { text: "Whatever's coming, it's coming anyway.", fx: [{ fx: "meter", k: "pressure", v: 4 }] } },
    ],
  },

  slow_morning: {
    title: "A Slow Morning", on: ["rest"], w: 1.2, cd: 6,
    req: [{ q: "pressure", lte: 45 }],
    text: "For once nothing wakes you. Light through the curtains, a quiet street, nowhere you have to be for an hour.",
    choices: [
      { t: "Stay in bed a while longer.", ok: { text: "Bliss.", fx: [{ fx: "meter", k: "pressure", v: -6 }, { fx: "hp", v: 6 }] } },
      { t: "Get up early and train.", ok: { text: "Push-ups, a run, a long shower. You feel sharp.", fx: [{ fx: "xp", v: 10 }] } },
      { t: "Write down everything you know about this city.", ok: { text: "Pages of it. Patterns start to show.", fx: [{ fx: "skill", k: "investigation", v: 1 }, { fx: "lose", slots: 1 }] } },
    ],
  },

  birthday: {
    title: "Somebody Remembered", on: ["arrive", "rest"], w: 0.8, cd: 60,
    roles: { f: { who: "npc", where: "city", withYou: "friend" } },
    text: "{f} turns up with a lopsided cake and one candle. \"I know you don't do birthdays. I don't care.\"",
    choices: [
      { t: "Blow out the candle.", ok: { text: "{f} sings badly. You laugh until it hurts.", fx: [{ fx: "opinion", n: "$f", v: 15, note: "Shared a birthday" }, { fx: "meter", k: "moral", v: 4 }, { fx: "meter", k: "pressure", v: -12 }] } },
      { t: "\"How did you know?\"", ok: { text: "\"I asked around.\" {f} looks very pleased. You are touched, and a little worried about who {f.they} asked.", fx: [{ fx: "opinion", n: "$f", v: 10 }] } },
    ],
  },
};
