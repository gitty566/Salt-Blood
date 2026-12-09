// Storylets that belong to a kind of place: what happens in bars, churches,
// cemeteries, hospitals, motels, the woods. Each reads the place's tag and the
// people actually standing there.

export const PLACES = {
  velvet_rope: {
    title: "The Room Upstairs", on: ["arrive", "talk"], w: 1.2, cd: 14,
    req: [{ q: "tag", in: ["club"] }, { q: "night" }],
    roles: { host: { who: "npc", where: "district", kind: ["vampire"], notKind: ["mortal"] } },
    text: "A bouncer unclips the rope for you without being asked. Upstairs, {host} is holding court on a velvet couch, and the people around {host.them} look happy in a way that makes you uneasy.",
    choices: [
      { t: "Sit down and be charming.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "{host} laughs at the right things you say. You leave with a phone number and an invitation to come back.", fx: [{ fx: "opinion", n: "$host", v: 15, note: "Charmed them upstairs at the club" }, { fx: "standing", f: "$host.fac", v: 4, why: "Good company upstairs" }] },
        fail: { text: "You say something that lands wrong. The room goes cold, and the bouncer walks you out.", fx: [{ fx: "opinion", n: "$host", v: -8 }] } },
      { t: "Get one of the dazed guests out of here.", check: { stat: "wit", skill: "streetwise", dc: 12 },
        ok: { text: "You steer a glassy-eyed girl down the back stairs and into a cab. {host} watches you do it and says nothing.", fx: [{ fx: "meter", k: "moral", v: 4 }, { fx: "opinion", n: "$host", v: -10, note: "Took one of their guests" }] },
        fail: { text: "The bouncer is waiting at the bottom of the stairs.", fx: [{ fx: "hp", v: -8 }, { fx: "opinion", n: "$host", v: -12 }] } },
      { t: "Leave before the music gets into your head.", ok: { text: "On the street the air smells of rain and diesel. Better." } },
    ],
  },

  regular_tale: {
    title: "The Regular", on: ["listen", "arrive"], w: 1.3, cd: 12,
    req: [{ q: "tag", in: ["bar", "diner"] }],
    roles: { old: { who: "npc", where: "district", kind: ["mortal"], noFac: true } },
    text: "{old} has been drinking at this counter for thirty years and has decided tonight that you're worth talking to. \"You want to know about {d}? Really know?\"",
    choices: [
      { t: "Buy {old.them} a drink and listen ($15).", cost: { money: 15 },
        ok: { text: "An hour of stories, most of them nonsense. One of them isn't, and you can tell which.", fx: [{ fx: "rumor", text: "An old regular swears the trouble in {d} started with a house nobody will buy.", rel: 0.65 }, { fx: "opinion", n: "$old", v: 10 }, { fx: "xp", v: 10 }] } },
      { t: "Ask what scares {old.them}.", check: { stat: "cha", skill: "persuasion", dc: 11 },
        ok: { text: "{old} goes quiet, then tells you where not to walk after midnight, and why.", fx: [{ fx: "skill", k: "streetwise", v: 1 }, { fx: "opinion", n: "$old", v: 6 }] },
        fail: { text: "\"Scared? Me?\" {old.they} laughs too loud and turns back to the television." } },
      { t: "Politely escape.", ok: { text: "{old} raises a glass to your back." } },
    ],
  },

  arm_wrestle: {
    title: "Twenty Bucks Says", on: ["arrive", "listen"], w: 1, cd: 10,
    req: [{ q: "tag", in: ["bar", "clubhouse", "gym"] }],
    roles: { big: { who: "npc", where: "district", notKind: ["dead", "spiritkin"] } },
    text: "{big} slaps twenty dollars on the table and plants an elbow next to it. A small crowd turns to see what you'll do.",
    choices: [
      { t: "Take the bet.", check: { stat: "str", skill: "athletics", dc: 12 },
        ok: { text: "The table creaks. {big}'s hand goes down. Somebody whistles.", fx: [{ fx: "money", v: 20 }, { fx: "opinion", n: "$big", v: 8, note: "Beat them arm-wrestling" }, { fx: "xp", v: 8 }] },
        fail: { text: "Your knuckles hit the wood. {big} pockets your money, not unkindly.", fx: [{ fx: "money", v: -20 }, { fx: "opinion", n: "$big", v: 4 }] } },
      { t: "Use a little more than muscle.", req: [{ q: "notKind", in: ["mortal"] }], ok: { text: "It's over before it starts. {big} stares at you, and so does everyone else.", fx: [{ fx: "money", v: 20 }, { fx: "strain", d: "$d", v: 3 }, { fx: "opinion", n: "$big", v: -4, note: "Beat them too easily" }] } },
      { t: "Laugh it off.", ok: { text: "\"Another time.\" {big} shrugs and finds another mark." } },
    ],
  },

  confession: {
    title: "The Booth Is Open", on: ["arrive"], w: 1, cd: 20,
    req: [{ q: "tag", in: ["church"] }, { q: "day" }],
    text: "The church is empty except for the smell of old wax. The curtain on the confessional is pulled back. Someone inside clears their throat, as if they've been waiting.",
    choices: [
      { t: "Tell the truth about what you've done.", ok: { text: "You say it out loud for the first time. The voice behind the grille doesn't flinch. You leave lighter.", fx: [{ fx: "meter", k: "moral", v: 6 }, { fx: "meter", k: "pressure", v: -12 }] } },
      { t: "Ask the priest what he knows about the dark.", check: { stat: "wit", skill: "lore", dc: 12 },
        ok: { text: "A long pause. \"More than I'd like. Come back on a weekday and ask for the old records.\"", fx: [{ fx: "skill", k: "lore", v: 1 }, { fx: "standing", f: "lantern", v: 3, why: "Asked the right priest" }] },
        fail: { text: "\"I'm sure I don't know what you mean.\" The grille slides shut." } },
      { t: "It burns to stand here. Leave.", req: [{ q: "kind", in: ["vampire", "infernal", "ravenous"] }], ok: { text: "The holy water by the door hisses as you pass. You don't look back.", fx: [{ fx: "hp", v: -4 }] } },
    ],
  },

  fresh_grave: {
    title: "A New Name on the Stone", on: ["arrive", "patrol"], w: 1.1, cd: 14,
    req: [{ q: "tag", in: ["cemetery"] }],
    roles: { mourner: { who: "npc", where: "district", notKind: ["dead"] } },
    text: "{mourner} stands at a grave so new the soil is still dark. The name on the temporary marker is one you've heard in rumors this week.",
    choices: [
      { t: "Offer condolences.", ok: { text: "{mourner} talks for a while, about nothing and everything. You were the only one who asked.", fx: [{ fx: "opinion", n: "$mourner", v: 12, note: "Kind at the graveside" }, { fx: "meter", k: "moral", v: 2 }] } },
      { t: "Ask how they died.", check: { stat: "cha", skill: "investigation", dc: 12 },
        ok: { text: "\"The police said an animal. The police didn't see the body.\" {mourner} looks at you hard. \"You don't think it was an animal either.\"", fx: [{ fx: "rumor", text: "A death in {d} was called an animal attack. The family doesn't believe it.", rel: 0.75 }, { fx: "xp", v: 10 }] },
        fail: { text: "{mourner} turns away. Too soon.", fx: [{ fx: "opinion", n: "$mourner", v: -5 }] } },
      { t: "Listen for the dead.", req: [{ q: "kind", in: ["dead", "celestial"] }],
        ok: { text: "Nothing stirs in the ground. Whoever they were, they moved on. You can tell {mourner} that much, in a way {mourner.they}'ll accept.", fx: [{ fx: "opinion", n: "$mourner", v: 15 }, { fx: "meter", k: "moral", v: 3 }] } },
    ],
  },

  grave_robbers: {
    title: "Shovels at Midnight", on: ["arrive", "patrol"], w: 1, cd: 16,
    req: [{ q: "tag", in: ["cemetery", "crypt"] }, { q: "night" }],
    text: "Two figures with shovels, a lantern hooded down to a slit, and a coffin lid already pried open. One of them is chanting under their breath.",
    choices: [
      { t: "Stop them.", fight: { foes: [{ tpl: "cultist", count: 2 }], why: "Grave robbers in {d}", deadly: false, onWin: [{ fx: "strain", d: "$d", v: -3 }, { fx: "xp", v: 15 }] }, ok: { text: "You step into the lantern light." } },
      { t: "Follow them when they leave.", check: { stat: "spd", skill: "stealth", dc: 13 },
        ok: { text: "They carry the bones to a house at the edge of {d}. You'll know it again.", fx: [{ fx: "rumor", text: "Bones from {d}'s cemetery are going somewhere. Someone is collecting.", rel: 0.85 }, { fx: "threat", id: "first_mother", v: -2 }, { fx: "xp", v: 15 }] },
        fail: { text: "A twig snaps. The lantern goes out. When your eyes adjust, they're gone, and so is the body." } },
      { t: "Leave the dead to themselves.", ok: { text: "Not your grave. Not tonight." } },
    ],
  },

  er_night: {
    title: "Triage", on: ["arrive", "work"], w: 1.1, cd: 12,
    req: [{ q: "tag", in: ["hospital", "clinic"] }],
    text: "A pile-up on the highway. The ER is drowning: gurneys in the hall, a nurse shouting for anyone with steady hands.",
    choices: [
      { t: "Roll up your sleeves.", check: { stat: "wit", skill: "medicine", dc: 12 },
        ok: { text: "Four hours of pressure, stitches and clamps. Two people go home tomorrow who wouldn't have.", fx: [{ fx: "meter", k: "moral", v: 5 }, { fx: "xp", v: 20 }, { fx: "lose", slots: 1 }] },
        fail: { text: "You do your best. Your best isn't enough for one of them.", fx: [{ fx: "meter", k: "pressure", v: 8 }, { fx: "lose", slots: 1 }] } },
      { t: "Slip into the blood bank while everyone's busy.", req: [{ q: "kind", in: ["vampire", "crossing", "ravenous"] }], check: { stat: "spd", skill: "stealth", dc: 11 },
        ok: { text: "Two bags, cold and plastic and enough.", fx: [{ fx: "item", id: "blood_bag", n: 2 }, { fx: "meter", k: "moral", v: -2 }] },
        fail: { text: "A security guard sees you with your hands in the fridge. You run.", fx: [{ fx: "strain", d: "$d", v: 4 }, { fx: "standing", f: "meridian", v: -3, why: "Seen stealing from a hospital" }] } },
      { t: "Stay out of the way.", ok: { text: "You leave them to it." } },
    ],
  },

  records_room: {
    title: "The Records Room", on: ["arrive"], w: 1, cd: 18,
    req: [{ q: "tag", in: ["police"] }],
    roles: { cop: { who: "npc", where: "district", kind: ["mortal"] } },
    text: "{cop} owes nobody anything, but {cop.they} looks tired enough to be talked into letting you see a file or two.",
    choices: [
      { t: "Ask nicely.", check: { stat: "cha", skill: "persuasion", dc: 13 },
        ok: { text: "Twenty minutes alone with the unsolved drawer. Three cases share a detail nobody wrote down twice.", fx: [{ fx: "skill", k: "investigation", v: 1 }, { fx: "rumor", text: "Three unsolved deaths in {city} all mention the same smell: wet stone and roses.", rel: 0.8 }, { fx: "opinion", n: "$cop", v: 6 }] },
        fail: { text: "\"Nice try.\" {cop} walks you to the door." } },
      { t: "Grease the wheels ($80).", cost: { money: 80 }, ok: { text: "The file comes out in a pizza box. Nobody saw anything.", fx: [{ fx: "skill", k: "investigation", v: 1 }, { fx: "opinion", n: "$cop", v: 3 }] } },
      { t: "Don't push your luck at a police station.", ok: { text: "Wise." } },
    ],
  },

  wrong_book: {
    title: "A Book That Wasn't There", on: ["arrive", "listen"], w: 1, cd: 25,
    req: [{ q: "tag", in: ["library", "college", "shop"] }],
    text: "On a shelf you've walked past a dozen times there's a book bound in grey cloth with no title. It's warm. It falls open to a page with your name written in the margin, in your own handwriting.",
    choices: [
      { t: "Read it.", check: { stat: "wil", skill: "occult", dc: 13 },
        ok: { text: "Hours vanish. You come up for air knowing things you shouldn't, and the book is gone.", fx: [{ fx: "skill", k: "occult", v: 1 }, { fx: "xp", v: 25 }, { fx: "lose", slots: 1 }] },
        fail: { text: "The words crawl. You wake on the floor with a nosebleed and a lost afternoon.", fx: [{ fx: "hp", v: -8 }, { fx: "lose", slots: 2 }, { fx: "meter", k: "pressure", v: 8 }] } },
      { t: "Take it to the Lantern Society.", ok: { text: "A librarian in white gloves takes it from you very carefully. \"Where did you find this?\" Your standing with them rises.", fx: [{ fx: "standing", f: "lantern", v: 8, why: "Brought them a dangerous book" }] } },
      { t: "Put it back and walk away.", ok: { text: "When you glance back, the shelf is ordinary again." } },
    ],
  },

  room_twelve: {
    title: "Room Twelve", on: ["arrive", "rest"], w: 1, cd: 14,
    req: [{ q: "tag", in: ["motel"] }, { q: "night" }],
    text: "Something is screaming in Room 12. Not a person. The manager is pretending not to hear it, turning up a ballgame on the radio.",
    choices: [
      { t: "Kick the door in.", fight: { foes: [{ tpl: "poltergeist" }], why: "Room 12", deadly: false, onWin: [{ fx: "xp", v: 15 }, { fx: "money", v: 40 }] }, ok: { text: "The door gives. The lamp hits you before you're through it." } },
      { t: "Salt the doorway and wait for dawn.", req: [{ q: "has", item: "salt" }], ok: { text: "Whatever it is throws itself against the salt line until dawn, then goes quiet. The manager comps your room.", fx: [{ fx: "takeItem", id: "salt" }, { fx: "money", v: 40 }, { fx: "lose", slots: 2 }] } },
      { t: "Turn up your own radio.", ok: { text: "You sleep badly." , fx: [{ fx: "meter", k: "pressure", v: 4 }] } },
    ],
  },

  waitress: {
    title: "Refill?", on: ["arrive", "listen", "talk"], w: 1.1, cd: 10,
    req: [{ q: "tag", in: ["diner", "teahouse", "bar"] }],
    roles: { w: { who: "npc", where: "district", kind: ["mortal"], noFac: true } },
    text: "{w} tops up your coffee without asking and lingers. People tell {w.them} things. {w.they} hasn't decided yet whether to tell you any of them.",
    choices: [
      { t: "Tip big ($20).", cost: { money: 20 }, ok: { text: "{w} leans in. \"The man in the corner booth has been here every night this week and never eats. Just watches the street.\"", fx: [{ fx: "opinion", n: "$w", v: 12, note: "Tips well" }, { fx: "rumor", text: "Someone in {d} is watching the street every night from a diner booth.", rel: 0.7 }] } },
      { t: "Make {w.them} laugh.", check: { stat: "cha", skill: "persuasion", dc: 11 },
        ok: { text: "You trade small talk until the dinner rush. You have a friend in {d} now.", fx: [{ fx: "opinion", n: "$w", v: 18, note: "Made them laugh on a long shift" }] },
        fail: { text: "{w} gives you a polite smile and goes to table six." } },
      { t: "Just drink your coffee.", ok: { text: "It's good coffee." } },
    ],
  },

  odd_trader: {
    title: "Not on the Price List", on: ["arrive", "listen"], w: 1, cd: 12,
    req: [{ q: "tag", in: ["market", "shop"] }],
    text: "Behind the stall's ordinary stock there's a second table, covered with a cloth. The trader sees you notice. \"For the discerning customer.\"",
    choices: [
      { t: "Buy the jar of glittering dust ($55).", cost: { money: 55 }, ok: { text: "It hums faintly in your pocket.", fx: [{ fx: "item", id: "faedust" }] } },
      { t: "Buy the ward stone ($160).", cost: { money: 160 }, ok: { text: "Smooth, cold, carved with a sign you almost recognize.", fx: [{ fx: "item", id: "ward_stone" }] } },
      { t: "Haggle.", check: { stat: "cha", skill: "streetwise", dc: 13 },
        ok: { text: "You leave with silver dust at half price and the trader's grudging respect.", fx: [{ fx: "item", id: "silver_dust" }, { fx: "money", v: -25 }] },
        fail: { text: "\"Then we're done.\" The cloth goes back over the table." } },
      { t: "Walk on.", ok: { text: "The trader is already smiling at someone else." } },
    ],
  },

  rising_water: {
    title: "Something in the Water", on: ["arrive", "patrol"], w: 1.1, cd: 12,
    req: [{ q: "tag", in: ["pier", "river", "bridge", "yard"] }, { q: "night" }],
    text: "The water is too still. Then a hand breaks the surface, grey and swollen, and another beside it. They're climbing the pilings.",
    choices: [
      { t: "Fight them at the edge.", fight: { foes: [{ tpl: "drowned", count: 2 }], why: "The drowned of {d}", deadly: true, onWin: [{ fx: "strain", d: "$d", v: -2 }, { fx: "xp", v: 15 }] }, ok: { text: "Water sheets off them as they come." } },
      { t: "Throw fire.", req: [{ q: "has", item: "molotov" }], ok: { text: "The bottle bursts on the pilings. They sink back, hissing, and don't come up again tonight.", fx: [{ fx: "takeItem", id: "molotov" }, { fx: "xp", v: 10 }] } },
      { t: "Run.", check: { stat: "spd", skill: "athletics", dc: 10 }, ok: { text: "You don't stop until you reach streetlights." }, fail: { text: "Cold fingers close on your ankle before you tear free.", fx: [{ fx: "hp", v: -10 }] } },
    ],
  },

  on_the_ledge: {
    title: "The Ledge", on: ["arrive", "patrol"], w: 0.9, cd: 30,
    req: [{ q: "tag", in: ["bridge", "quarry", "river"] }],
    roles: { j: { who: "npc", where: "district", kind: ["mortal"], leader: false } },
    text: "{j} is on the wrong side of the railing, looking down. Nobody else has noticed yet.",
    choices: [
      { t: "Talk {j.them} down.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "It takes forty minutes and everything you've got. {j} climbs back over and holds on to you like a life raft.", fx: [{ fx: "opinion", n: "$j", v: 35, note: "Talked them off the ledge" }, { fx: "meter", k: "moral", v: 8 }, { fx: "xp", v: 20 }] },
        fail: { text: "{j} steps back from you, not from the edge. Then the police arrive, and someone else takes over.", fx: [{ fx: "meter", k: "pressure", v: 10 }] } },
      { t: "Grab {j.them}.", check: { stat: "spd", skill: "athletics", dc: 13 },
        ok: { text: "You get an arm around {j.them} and haul. You both land on the pavement, shaking.", fx: [{ fx: "opinion", n: "$j", v: 25, note: "Pulled them back" }, { fx: "meter", k: "moral", v: 6 }] },
        fail: { text: "Your fingers close on {j.their} sleeve. It holds. Barely.", fx: [{ fx: "hp", v: -6 }, { fx: "opinion", n: "$j", v: 15 }] } },
    ],
  },

  lights_in_the_trees: {
    title: "Lights in the Trees", on: ["arrive", "patrol", "ambient"], w: 1, cd: 15,
    req: [{ q: "tag", in: ["woods", "grove", "park", "cabin"] }, { q: "night" }],
    text: "Small lights between the trees, pale green, moving the way lanterns move when they're carried. Music, too thin to hum along to.",
    choices: [
      { t: "Follow them.", check: { stat: "wil", skill: "occult", dc: 13 },
        ok: { text: "A clearing, a ring of mushrooms, and a gift left on a stone for whoever was polite enough to come. You take it and say thank you.", fx: [{ fx: "item", id: "faedust", n: 2 }, { fx: "standing", f: "ember", v: 4, why: "Came when called, and minded their manners" }] },
        fail: { text: "The lights lead you in circles until dawn. Something in the hedge didn't like you.", fx: [{ fx: "lose", slots: 2 }, { fx: "hp", v: -6 }] } },
      { t: "Turn your coat inside out and go home.", ok: { text: "An old trick. The lights lose interest." } },
      { t: "Call out a greeting in the old way.", req: [{ q: "kind", in: ["fae", "spiritkin"] }], ok: { text: "The lights stop. A small voice answers, and tells you who has been crossing the border lately.", fx: [{ fx: "rumor", text: "The fae of {d} say someone has been crossing into the Thinning without asking.", rel: 0.9 }, { fx: "meter", k: "power", v: 10 }] } },
    ],
  },

  hedge_guard: {
    title: "The Hedge Has Teeth", on: ["patrol", "arrive"], w: 0.8, cd: 20,
    req: [{ q: "tag", in: ["woods", "grove", "ruin"] }],
    text: "A wall of brambles where there was a path yesterday. It shifts as you watch. Something inside it has a face like bark and eyes like wet berries.",
    choices: [
      { t: "Cut your way through.", fight: { foes: [{ tpl: "thorn_wight" }], why: "The hedge in {d}", deadly: false, onWin: [{ fx: "xp", v: 20 }, { fx: "item", id: "faedust" }] }, ok: { text: "The brambles reach for you." } },
      { t: "Ask permission to pass.", check: { stat: "cha", skill: "lore", dc: 12 },
        ok: { text: "The hedge parts with a rustle like a sigh.", fx: [{ fx: "standing", f: "hoarfrost", v: 3, why: "Asked the hedge politely" }] },
        fail: { text: "The hedge doesn't move. You go the long way round.", fx: [{ fx: "lose", slots: 1 }] } },
    ],
  },

  teacher_who_doesnt_age: {
    title: "The Yearbook", on: ["listen", "arrive"], w: 1, cd: 25,
    req: [{ q: "tag", in: ["school", "college", "library"] }],
    roles: { t: { who: "npc", where: "city", kind: ["vampire", "fae", "spiritkin", "infernal"] } },
    text: "A student shows you two yearbooks, forty years apart, with the same face in both: {t}, looking exactly the same age.",
    choices: [
      { t: "Tell the kid it's a coincidence.", check: { stat: "cha", skill: "persuasion", dc: 11 }, ok: { text: "\"Grandparent, probably.\" The kid isn't convinced, but lets it go.", fx: [{ fx: "strain", d: "$d", v: -3 }, { fx: "opinion", n: "$t", v: 6, note: "Covered for them" }] }, fail: { text: "The kid posts the photos anyway.", fx: [{ fx: "strain", d: "$d", v: 5 }] } },
      { t: "Warn {t}.", ok: { text: "{t} reads your message and replies with one word: \"Thanks.\" Somebody in {t.fac} owes you.", fx: [{ fx: "opinion", n: "$t", v: 12, note: "Warned them about the yearbook" }, { fx: "standing", f: "$t.fac", v: 4, why: "Warned one of ours" }] } },
      { t: "Keep the yearbooks.", ok: { text: "Leverage, if you ever need it.", fx: [{ fx: "flag", k: "yearbook_leverage" }] } },
    ],
  },

  sparring: {
    title: "Sparring Partner", on: ["arrive", "work"], w: 1, cd: 10,
    req: [{ q: "tag", in: ["gym", "training", "camp"] }],
    roles: { s: { who: "npc", where: "district", notKind: ["dead", "spiritkin"] } },
    text: "{s} is wrapping {s.their} hands and looking for someone to go a few rounds with. {s.they} nods at you.",
    choices: [
      { t: "Go a few rounds.", check: { stat: "str", skill: "melee", dc: 12 },
        ok: { text: "You both walk away bruised and grinning. You learned something.", fx: [{ fx: "skill", k: "melee", v: 1 }, { fx: "hp", v: -5 }, { fx: "opinion", n: "$s", v: 10 }] },
        fail: { text: "{s} puts you on the mat three times. You learn even more.", fx: [{ fx: "hp", v: -12 }, { fx: "xp", v: 15 }, { fx: "opinion", n: "$s", v: 6 }] } },
      { t: "Hold back so you don't hurt {s.them}.", req: [{ q: "notKind", in: ["mortal"] }], ok: { text: "Pulling every punch is its own training. Your control improves.", fx: [{ fx: "meter", k: "pressure", v: -10 }, { fx: "xp", v: 10 }] } },
      { t: "Not today.", ok: { text: "{s} finds someone else." } },
    ],
  },

  midnight_shipment: {
    title: "Crates at Midnight", on: ["arrive", "patrol"], w: 1.1, cd: 12,
    req: [{ q: "tag", in: ["warehouse", "yard", "pier", "garage"] }, { q: "night" }],
    roles: { crew: { who: "faction", present: true, in: ["marchetti", "kuroda", "volkov", "lotus", "saldana", "ironwraiths", "hpc"] } },
    text: "A truck with its lights off and a crew from {crew} moving crates. The crates are heavy, and one of them is knocking from the inside.",
    choices: [
      { t: "Lift a crate while nobody's looking.", check: { stat: "spd", skill: "stealth", dc: 13 },
        ok: { text: "Inside: cash, wrapped in plastic. Not the one that was knocking.", fx: [{ fx: "money", v: 180 }, { fx: "res", f: "$crew", k: "wealth", v: -3 }] },
        fail: { text: "A flashlight finds your face.", fx: [{ fx: "standing", f: "$crew", v: -10, why: "Caught stealing a crate" }, { fx: "hp", v: -8 }] } },
      { t: "Open the knocking crate.", fight: { foes: [{ tpl: "street_soldier", count: 2 }], why: "{crew}'s shipment", deadly: false, onWin: [{ fx: "meter", k: "moral", v: 5 }, { fx: "standing", f: "$crew", v: -8, why: "Broke open their shipment" }, { fx: "xp", v: 20 }] }, ok: { text: "The crew turns as the lid comes off. Inside is a terrified young man who isn't human, and isn't supposed to be cargo." } },
      { t: "Tip off the police.", ok: { text: "Sirens twenty minutes later. {crew} will feel that.", fx: [{ fx: "res", f: "$crew", k: "wealth", v: -6 }, { fx: "res", f: "$crew", k: "secrecy", v: -4 }] } },
      { t: "See nothing.", ok: { text: "You were never here." } },
    ],
  },

  the_fixer: {
    title: "A Career Opportunity", on: ["arrive", "work", "talk"], w: 0.9, cd: 30,
    req: [{ q: "tag", in: ["office", "bank", "hall"] }, { q: "alive", f: "hpc" }],
    roles: { rep: { who: "npc", where: "city", fac: "hpc" } },
    text: "{rep} of Halvorsen-Pike Consolidated slides a business card across the table. \"We're always looking for people with your… range. Generous benefits. Very generous.\"",
    choices: [
      { t: "Take a small job for them.", ok: { text: "A courier run, a signature, a box you don't open. The money is very good. The feeling afterwards is not.", fx: [{ fx: "money", v: 300 }, { fx: "standing", f: "hpc", v: 8, why: "Did a job for the company" }, { fx: "meter", k: "moral", v: -5 }] } },
      { t: "Ask who they really work for.", check: { stat: "wit", skill: "investigation", dc: 14 },
        ok: { text: "{rep}'s smile doesn't move, but something behind it does. You've seen the Hollowing in that look. You leave fast and tell the Lantern Society everything.", fx: [{ fx: "standing", f: "lantern", v: 6, why: "Warned us about the company" }, { fx: "standing", f: "hpc", v: -10, why: "Asked the wrong question" }] },
        fail: { text: "\"Shareholders, of course.\" The meeting is over." } },
      { t: "Tear up the card.", ok: { text: "{rep} watches the pieces fall. \"The offer doesn't expire.\"", fx: [{ fx: "standing", f: "hpc", v: -3 }] } },
    ],
  },

  black_dog: {
    title: "The Dog at the Crossroads", on: ["arrive", "patrol"], w: 0.9, cd: 20,
    req: [{ q: "tag", in: ["crossroads", "street", "camp", "trailer"] }, { q: "night" }],
    text: "A black dog the size of a calf sits in the middle of the road, perfectly still, watching you. The streetlights around it are dimmer than they should be.",
    choices: [
      { t: "Meet its eyes.", check: { stat: "wil", dc: 13 },
        ok: { text: "It looks away first. Then it gets up and pads off into the dark. Whatever death it came for, it wasn't yours.", fx: [{ fx: "meter", k: "moral", v: 2 }, { fx: "xp", v: 10 }] },
        fail: { text: "It stands. It's coming.", fx: [] }, fight: { foes: [{ tpl: "black_dog" }], why: "The black dog", deadly: false, onWin: [{ fx: "xp", v: 20 }] } },
      { t: "Throw salt across the road.", req: [{ q: "has", item: "salt" }], ok: { text: "It doesn't cross the line. By morning it's gone.", fx: [{ fx: "takeItem", id: "salt" }] } },
      { t: "Go around. A long way around.", ok: { text: "You hear it pacing you for a block, on the other side of the houses.", fx: [{ fx: "lose", slots: 1 }, { fx: "meter", k: "pressure", v: 5 }] } },
    ],
  },

  hex_under_the_seat: {
    title: "Under the Seat", on: ["arrive", "work"], w: 0.8, cd: 30,
    req: [{ q: "tag", in: ["garage"] }],
    roles: { mech: { who: "npc", where: "district", kind: ["mortal"] } },
    text: "{mech} wipes {mech.their} hands and holds up a small cloth bag, knotted with red thread. \"Found this jammed under your seat. Somebody doesn't like you.\"",
    choices: [
      { t: "Burn it.", ok: { text: "It burns green and smells like hair. The headache you've had for a week stops.", fx: [{ fx: "meter", k: "pressure", v: -10 }, { fx: "opinion", n: "$mech", v: 6 }] } },
      { t: "Read it before you burn it.", check: { stat: "wil", skill: "ritual", dc: 13 },
        ok: { text: "The knots tell you who tied them: someone from {d}, someone patient. You'll be ready next time.", fx: [{ fx: "skill", k: "ritual", v: 1 }, { fx: "rumor", text: "Somebody in {d} has been tying hex bags against you.", rel: 0.9 }] },
        fail: { text: "The bag bursts in your hands. Bad luck clings to you for days.", fx: [{ fx: "hp", v: -6 }, { fx: "meter", k: "pressure", v: 8 }] } },
      { t: "Keep it. You might use it on someone else.", ok: { text: "{mech} looks at you differently as you pocket it.", fx: [{ fx: "item", id: "hex_bag" }, { fx: "opinion", n: "$mech", v: -4 }] } },
    ],
  },

  old_hunter: {
    title: "The Trailer at the End of the Road", on: ["arrive", "talk"], w: 1, cd: 25,
    req: [{ q: "tag", in: ["trailer", "camp", "motel", "diner"] }],
    roles: { h: { who: "npc", where: "city", lineage: ["mortal.hunter"] } },
    text: "{h} has a trailer full of weapons and a dog that won't stop growling at you. \"I know what you are,\" {h.they} says, \"or I know what you could be. Sit.\"",
    choices: [
      { t: "Sit and listen.", ok: { text: "{h} talks about thirty years of nights. You leave with a box of supplies and a lot to think about.", fx: [{ fx: "item", id: "salt", n: 2 }, { fx: "item", id: "holy_water" }, { fx: "opinion", n: "$h", v: 10 }, { fx: "standing", f: "roadhouse", v: 4, why: "Sat with one of ours" }] } },
      { t: "Ask {h.them} to teach you.", req: [{ q: "kind", in: ["mortal"] }], check: { stat: "wit", skill: "lore", dc: 11 },
        ok: { text: "A week of afternoons. What kills what, and in what order.", fx: [{ fx: "skill", k: "lore", v: 1 }, { fx: "skill", k: "firearms", v: 1 }, { fx: "opinion", n: "$h", v: 15 }, { fx: "lose", slots: 2 }] },
        fail: { text: "\"Not ready.\" {h} turns back to cleaning a shotgun.", fx: [] } },
      { t: "Leave before the dog decides for you.", req: [{ q: "notKind", in: ["mortal"] }], ok: { text: "{h} watches you all the way to the road.", fx: [{ fx: "opinion", n: "$h", v: -5 }] } },
    ],
  },

  the_painting: {
    title: "The Portrait Moves", on: ["arrive"], w: 0.8, cd: 30,
    req: [{ q: "tag", in: ["gallery", "manor", "house"] }],
    text: "In the corner hangs a portrait of a woman in a high collar. When you look away and back, she has turned her head toward the door. Toward the next room. Toward something in it.",
    choices: [
      { t: "Go where she's looking.", check: { stat: "wit", skill: "investigation", dc: 12 },
        ok: { text: "Behind a panel in the next room: letters, a key, and a name that matters to somebody in {city}.", fx: [{ fx: "xp", v: 20 }, { fx: "money", v: 60 }, { fx: "rumor", text: "Old letters found in {d} name a family that was never supposed to have children.", rel: 0.8 }] },
        fail: { text: "Nothing. When you come back, the portrait is facing forward again. She looks disappointed." } },
      { t: "Ask her.", req: [{ q: "kind", in: ["dead", "practitioner", "spiritkin"] }],
        ok: { text: "She speaks in a whisper of oil paint. She was murdered in this house. She'd like that to be known.", fx: [{ fx: "meter", k: "moral", v: 3 }, { fx: "rumor", text: "A woman was murdered in a house in {d}, a century ago, and the family covered it up.", rel: 0.95 }] } },
      { t: "Leave the gallery.", ok: { text: "You feel her eyes all the way to the door." } },
    ],
  },

  go_master: {
    title: "One Game", on: ["arrive", "talk"], w: 0.9, cd: 20,
    req: [{ q: "tag", in: ["teahouse", "park"] }],
    text: "An old man with very bright eyes sets out a board of black and white stones. \"One game. If you win, I tell you something true. If I win, you tell me something true.\"",
    choices: [
      { t: "Play.", check: { stat: "wit", dc: 13 },
        ok: { text: "You win by half a point. He laughs, delighted, and tells you which of your friends is lying to you.", fx: [{ fx: "xp", v: 20 }, { fx: "rumor", text: "An old man in {d} says somebody close to you is not who they say they are.", rel: 0.85 }] },
        fail: { text: "He wins. He asks what you're most afraid of. You find you can't lie to him.", fx: [{ fx: "meter", k: "pressure", v: 6 }, { fx: "xp", v: 8 }] } },
      { t: "Ask what he is.", ok: { text: "He shows you, very briefly: nine tails, and a smile with too many teeth. \"Play another time.\"", fx: [{ fx: "lore", tpl: "fox" }] } },
    ],
  },

  back_room_doctor: {
    title: "The Back Room", on: ["arrive", "talk"], w: 1, cd: 10,
    req: [{ q: "tag", in: ["clinic", "hospital", "shop"] }, { q: "hp", lte: 50 }],
    text: "A nurse looks at your wounds, then at your eyes, and jerks her head toward a door marked STAFF. Behind it: a doctor who treats the kind of patient who can't go to an ER.",
    choices: [
      { t: "Pay for treatment ($80).", cost: { money: 80 }, ok: { text: "Stitches, something in a syringe, no questions.", fx: [{ fx: "hp", v: 40 }] } },
      { t: "Offer to work it off.", ok: { text: "You carry boxes, mop blood, and hold down a screaming thing while the doctor works. She patches you up afterwards.", fx: [{ fx: "hp", v: 25 }, { fx: "lose", slots: 1 }, { fx: "xp", v: 10 }] } },
      { t: "You'll heal on your own.", ok: { text: "Probably." } },
    ],
  },

  tunnel_nest: {
    title: "Under the Streets", on: ["arrive", "patrol"], w: 1, cd: 12,
    req: [{ q: "tag", in: ["tunnels", "crypt", "seal", "ruin"] }],
    text: "Scratching in the dark, then a tide of rats, fat and slick and too unafraid. Behind them, something has been nesting on bones.",
    choices: [
      { t: "Clear the nest.", fight: { foes: [{ tpl: "grave_rats" }], why: "The nest under {d}", deadly: false, onWin: [{ fx: "xp", v: 10 }, { fx: "money", v: 30 }, { fx: "strain", d: "$d", v: -2 }] }, ok: { text: "They come in a wave." } },
      { t: "Burn it.", req: [{ q: "any", of: [{ q: "has", item: "molotov" }, { q: "has", item: "road_flare" }] }], ok: { text: "The tunnel fills with smoke and squealing. In the ashes there's a ring nobody came back for.", fx: [{ fx: "money", v: 70 }, { fx: "xp", v: 10 }] } },
      { t: "Back out slowly.", ok: { text: "They let you go." } },
    ],
  },

  chess_hustler: {
    title: "Speed Chess", on: ["arrive", "listen"], w: 0.9, cd: 10,
    req: [{ q: "tag", in: ["park", "street", "market"] }, { q: "day" }],
    roles: { c: { who: "npc", where: "district", notKind: ["dead"] } },
    text: "{c} has a folding table, a chess clock, and a cardboard sign: BEAT ME, WIN $50. Nobody has beaten {c.them} all day.",
    choices: [
      { t: "Play for the fifty ($10 to sit).", cost: { money: 10 }, check: { stat: "wit", dc: 13 },
        ok: { text: "Checkmate with four seconds on your clock. {c} pays up, grinning.", fx: [{ fx: "money", v: 50 }, { fx: "opinion", n: "$c", v: 10, note: "Beat them at chess" }] },
        fail: { text: "Your flag falls in a winning position. {c} shrugs. \"Clock's part of the game.\"", fx: [{ fx: "opinion", n: "$c", v: 4 }] } },
      { t: "Just watch.", ok: { text: "{c} plays like someone who has had a very long time to practice.", fx: [{ fx: "xp", v: 5 }] } },
    ],
  },
};
