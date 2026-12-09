// Cases: dark rumors you can run down. The culprit is real: the NPC who did it,
// or a servant of a threat. Clues come out in order (a sign of what it is, how
// it hunts, what kills it); once you have two, you can name what you're hunting.
// A right answer means you go in knowing its weakness (+damage); a wrong one
// costs another life.

export const CASE_SIGNS = {
  mortal: ["The wounds are ordinary: a knife, a fist, a gun. Whoever did this is only human.", "The victim's phone shows a string of calls to someone they were afraid of.", "Nothing supernatural here. A badge or a bullet will do."],
  practitioner: ["Chalk dust and candle wax at the scene, and a smell like a struck match.", "Every streetlight on the block burned out the same night.", "Break their focus or their circle and they're only flesh."],
  vampire: ["Two neat punctures, and almost no blood left in the body.", "It only ever happens between dusk and dawn, and never inside a home it wasn't invited into.", "Wood through the heart, fire, or the sun."],
  werewolf: ["Claw marks too wide for any dog, and the killings follow the moon.", "Wolf hair on the victim, but no wolves in this state for a hundred years.", "Silver. Wolfsbane slows them."],
  fae: ["A ring of mushrooms where the body lay. The victim's watch stopped at midnight.", "Witnesses lost an hour and can't say where.", "Cold iron burns them. They cannot break their word."],
  infernal: ["A smell of sulfur and a scorched handprint on the door.", "Every victim made a deal for something, and the bill came due.", "Salt lines hold them. Holy water hurts. A blessed blade sends them home."],
  celestial: ["The bodies are untouched except for the eyes, which are burned out.", "Every victim had done something terrible that nobody knew about.", "Only holy-forged weapons or their own kind can cut them."],
  dead: ["Cold spots, dead batteries, and frost on the inside of the windows.", "It's tied to something here: a house, an object, a grudge.", "Salt and iron disperse it. Find what holds it here and burn it."],
  ravenous: ["The victims have been partly eaten. By something that walks on two feet.", "People who knew the culprit say they've been hungry for weeks and getting thinner.", "Fire. Only fire, or the head."],
  skinchanger: ["The victim was seen alive an hour after the coroner says they died.", "A pile of shed skin in a storm drain.", "Silver hurts them. Their true face shows on camera."],
  spiritkin: ["Fox prints in fresh snow that stop in the middle of a field.", "The victims were tricked: led somewhere, or told something false.", "Bind its name or its token and it's yours to bargain with."],
  believed: ["Candles and offerings left at the scene, for a god nobody has prayed to in a century.", "It feeds on worship, and on the lack of it.", "Forget it. Stop believing. Break its altar."],
  mythborn: ["Scorch marks and claw marks the size of dinner plates.", "Something has been hoarding: gold, bones, people.", "Old stories name the weapon. Find the story."],
  crossing: ["The scene has two kinds of sign that should never come together.", "It doesn't belong to anyone, and both its kinds are hunting it too.", "Each of its natures has a weakness. Use both."],
};

// kinds that are plausible decoys for each other in the deduction (mistakes are tempting)
export const CASE_DECOYS = {
  vampire: ["ravenous", "skinchanger", "dead"], werewolf: ["ravenous", "mythborn", "skinchanger"], ravenous: ["werewolf", "vampire", "mythborn"],
  dead: ["infernal", "celestial", "fae"], fae: ["spiritkin", "practitioner", "dead"], infernal: ["practitioner", "dead", "celestial"],
  skinchanger: ["vampire", "fae", "mortal"], practitioner: ["infernal", "fae", "mortal"], spiritkin: ["fae", "believed", "dead"],
  celestial: ["infernal", "believed", "dead"], believed: ["spiritkin", "celestial", "practitioner"], mythborn: ["werewolf", "ravenous", "infernal"],
  mortal: ["skinchanger", "practitioner", "vampire"], crossing: ["vampire", "werewolf", "practitioner"],
};

// which watch factions care about a closed case, and how much
export const CASE_PATRONS = { lantern: 6, roadhouse: 6, families: 3 };
