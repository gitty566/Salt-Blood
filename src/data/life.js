// Everyday life: jobs (tied to real places), schooling, and work for the street factions.
//
// JOBS: where (place tags you can be hired at), pay per shift at each title, edu
// needed, skill {k, n} needed, titles (4), night (shifts after dark), perk.
// Perks are effects the game applies: rumors (+1 rumor heard), strain (lowers Strain
// where you work, weekly), item (a weekly item), xp (+% xp from study), bodies (eases
// Pressure for kinds that eat the dead), cover (arrests are rarer).

export const JOBS = {
  bartender: { n: "Bartender", where: ["bar", "club"], pay: [40, 52, 66, 84], edu: 0, titles: ["Barback", "Bartender", "Head Bartender", "Bar Manager"], night: true, perk: { rumors: 1 }, d: "Hear every rumor in town." },
  server: { n: "Server", where: ["diner", "teahouse", "club"], pay: [34, 44, 56, 70], edu: 0, titles: ["Busser", "Server", "Head Server", "Floor Manager"], perk: { cash: 10 }, d: "Tips. People tell their waiters everything." },
  mechanic: { n: "Mechanic", where: ["garage", "yard"], pay: [46, 60, 76, 96], edu: 0, titles: ["Grease Monkey", "Mechanic", "Master Mechanic", "Shop Owner"], perk: { car: 0.33 }, d: "Car work costs a third less." },
  guard: { n: "Night Security", where: ["warehouse", "office", "bank", "lab", "pier"], pay: [42, 54, 68, 86], edu: 0, titles: ["Guard", "Senior Guard", "Shift Supervisor", "Head of Security"], night: true, perk: {}, d: "A night job. The ones who can't see the sun can actually keep it." },
  musician: { n: "Musician", where: ["club", "bar"], pay: [26, 40, 62, 95], edu: 0, titles: ["Busker", "Club Act", "Touring Act", "Headliner"], night: true, perk: { pressure: -3 }, d: "The crowd takes the edge off." },
  deputy: { n: "Deputy", where: ["police"], pay: [56, 70, 86, 108], edu: 0, skill: { k: "firearms", n: 2 }, titles: ["Deputy", "Senior Deputy", "Sergeant", "Sheriff"], perk: { strain: 2, cover: true }, d: "Strain falls where you patrol, and you see the bodies first." },
  nurse: { n: "Nurse", where: ["hospital", "clinic"], pay: [62, 78, 96, 118], edu: 1, skill: { k: "medicine", n: 2 }, titles: ["Nursing Aide", "Nurse", "Charge Nurse", "Head Nurse"], perk: { item: "blood_bag" }, d: "A blood bag a week, if you need one." },
  librarian: { n: "Librarian", where: ["library", "college"], pay: [46, 58, 72, 88], edu: 1, titles: ["Assistant", "Librarian", "Archivist", "Head Librarian"], perk: { xp: 15 }, d: "Study goes faster among the stacks." },
  teacher: { n: "Teacher", where: ["school"], pay: [50, 62, 76, 94], edu: 1, titles: ["Substitute", "Teacher", "Department Head", "Principal"], perk: { moral: 1 }, d: "Kids keep you human." },
  reporter: { n: "Reporter", where: ["office", "gallery"], pay: [52, 66, 82, 104], edu: 1, titles: ["Stringer", "Reporter", "Senior Reporter", "Editor"], perk: { rumors: 1, cases: true }, d: "Cases find you. You can bury stories." },
  coroner: { n: "Coroner's Assistant", where: ["hospital", "police"], pay: [60, 76, 94, 116], edu: 1, skill: { k: "medicine", n: 3 }, titles: ["Assistant", "Medical Examiner", "Chief Examiner", "County Coroner"], perk: { bodies: true, cases: true }, d: "You see the bodies. Some kinds eat well." },
  lawyer: { n: "Lawyer", where: ["office", "bank"], pay: [110, 140, 180, 240], edu: 2, titles: ["Associate", "Senior Associate", "Partner", "Name Partner"], perk: { cover: true }, d: "Money, and arrests rarely stick." },
  professor: { n: "Professor", where: ["college"], pay: [90, 112, 140, 176], edu: 2, titles: ["Adjunct", "Lecturer", "Professor", "Dean"], perk: { xp: 20 }, d: "Research is what you do all day anyway." },
  ranger: { n: "Park Ranger", where: ["woods", "park", "river", "grove", "camp"], pay: [44, 56, 70, 86], edu: 0, titles: ["Seasonal", "Ranger", "Senior Ranger", "Chief Ranger"], perk: { wild: true }, d: "The wild places are yours to walk." },
  clerk: { n: "Shop Clerk", where: ["shop", "market"], pay: [32, 40, 50, 64], edu: 0, titles: ["Clerk", "Senior Clerk", "Assistant Manager", "Manager"], perk: { discount: 10 }, d: "Ten percent off everywhere that sells what you need." },
};

// school: what each level of education takes (study shifts at a school/college/library) and costs
export const EDU = [
  { n: "No diploma" },
  { n: "High school diploma", shifts: 10, cost: 0, where: ["school", "library", "college"] }, // most people start with this; a few backgrounds don't
  { n: "College degree", shifts: 40, cost: 30, where: ["college", "library"] },
  { n: "Graduate degree", shifts: 60, cost: 45, where: ["college"] },
];

// work for the street factions. Done at a place the faction controls (or with standing >= 15).
//   check: [stat, skill] pairs (best is used), dc; fight: enemy template or "rival" (a real NPC of a
//   rival faction); pay [min, max]; resp: standing earned; heat: police attention; moral: cost;
//   rank: faction rank needed; night: only after dark; party: companions needed.
export const CRIME_JOBS = {
  collect: { n: "Collect a debt", d: "Somebody owes. Talk them into paying, or don't talk.", check: [["cha", "persuasion"], ["str", "melee"]], dc: 11, pay: [80, 200], resp: 4, heat: 2, fail: "thug", rank: 0 },
  run: { n: "Run a package", d: "Drive a bag across town. Don't open it.", check: [["spd", "streetwise"]], dc: 11, pay: [100, 220], resp: 3, heat: 4, arrest: 0.4, rank: 0 },
  message: { n: "Send a message", d: "Someone needs reminding who runs this neighborhood.", fight: "thug", pay: [100, 250], resp: 5, heat: 3, moral: 3, rank: 0 },
  racket: { n: "Protection rounds", d: "Walk the street and collect the envelopes.", check: [["cha", "streetwise"]], dc: 12, pay: [200, 400], resp: 4, heat: 3, moral: 2, rank: 1, control: 1 },
  hijack: { n: "Hijack a truck", d: "A truck full of something valuable takes a wrong turn.", check: [["spd", "stealth"], ["str", "melee"]], dc: 13, pay: [500, 1000], resp: 7, heat: 10, fail: "tactical", moral: 2, rank: 1, night: true, hurts: true },
  hit: { n: "Do a hit", d: "The organization wants someone from a rival crew dead. This is how you get made.", fight: "rival", pay: [500, 1000], resp: 14, heat: 8, moral: 10, rank: 0, minStanding: 25 },
  launder: { n: "Launder money", d: "Push dirty money through clean businesses. Cools your heat.", check: [["wit", "streetwise"]], dc: 12, pay: [150, 350], resp: 4, heat: -10, rank: 2 },
  heist: { n: "Plan a heist", d: "A real score. Needs at least one person with you.", check: [["wit", "stealth"]], dc: 14, pay: [1500, 3500], resp: 12, heat: 18, fail: "tactical", moral: 4, rank: 2, party: 1 },
  sitdown: { n: "Hold a sit-down", d: "Two crews want the same corner. Settle it before it's a war.", check: [["cha", "persuasion"]], dc: 14, pay: [300, 600], resp: 12, heat: 0, rank: 3, peace: true },
};
