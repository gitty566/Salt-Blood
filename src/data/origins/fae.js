// Fae: Glamour is the lie that becomes true; Oathcraft is the debt that never goes away.
import { p } from "../kits.js";

export const FAE = {
  kind: "fae",
  paths: [
    {
      id: "f_glamour", n: "Glamour", icon: "fairy-wand", d: "Seeming, illusion and the beautiful lie.",
      nodes: [
        { n: "Fair Face", d: "People see what they want to see.", mods: { cha: 1 }, skills: { persuasion: 1 } },
        { n: "Deeper Glamour", d: "Glamour confuses longer.", upgrade: { power: "glamour", pow: 0.3, cost: -3 } },
        { n: "Glamour Veil", d: "For a few days, your enemies don't know your face.", ability: "f_veil" },
        { n: "Veilstep", d: "Veilstep costs less and carries further.", upgrade: { power: "veilstep", cost: -6 }, bonus: { dodge: 10 } },
        { n: "Unreal", d: "You're never quite where the blow lands.", grant: p("unreal", "Unreal", "fairy", 25, { type: "buff", pow: 1.5, fx: { dodge: 0.45, turns: 3 }, d: "For a few heartbeats you're a rumor of yourself, and rumors are hard to hit." }) },
      ],
    },
    {
      id: "f_oath", n: "Oathcraft", icon: "contract", d: "Bargains, debts and the law under the hill.",
      nodes: [
        { n: "Careful Words", d: "You never say quite what they think you said.", mods: { wit: 1 }, skills: { lore: 1 } },
        { n: "Held to It", d: "Held to It binds tighter.", upgrade: { power: "heldto", pow: 0.3, fx: { stun: 3 } } },
        { n: "Call in a Debt", d: "Every favor owed to you can be collected.", ability: "f_calldebt" },
        { n: "Oath-Kept", d: "The Drab can't touch someone who keeps their word.", meter: { pressureDaily: -25, relief: 20 } },
        { n: "Lord of Debts", d: "Every bargain feeds you.", meter: { powerDaily: 4, powerMax: 20 }, bonus: { cash: 15 } },
      ],
    },
  ],
  lineages: {
    hoarfrost: {
      id: "f_hoarfrost", n: "The Winter Court", icon: "snowflake-2", d: "Cold, patient and owed.",
      nodes: [
        { n: "Cold Blood", d: "Winter doesn't bother you.", resist: { cold: 0.4 }, mods: { end: 1 } },
        { n: "Bitter Frost", d: "Your Frost bites harder.", upgrade: { power: "frost", pow: 0.3, fx: { stun: 1 } } },
        { n: "Winter's Due", d: "Collect a debt by force.", ability: "f_winterdue" },
        { n: "Ice in the Veins", d: "Nothing rattles you.", mods: { wil: 1 }, resist: { psychic: 0.25 } },
        { n: "Deep Winter", d: "Your cold takes the fight out of them.", bonus: { dmgT: { cold: 30 }, def: 1 } },
      ],
    },
    ember: {
      id: "f_ember", n: "The Summer Court", icon: "sun", d: "Warm, generous and quick to burn.",
      nodes: [
        { n: "Warm Welcome", d: "People are glad when you arrive.", mods: { cha: 1 }, bonus: { heal: 15 } },
        { n: "Midsummer Fire", d: "Summerfire burns hotter.", upgrade: { power: "summerfire", pow: 0.3 } },
        { n: "Summer Blessing", d: "Bless a street. It grows kinder and richer.", ability: "f_summer" },
        { n: "Full Bloom", d: "Your Bloom heals more.", upgrade: { power: "bloom", pow: 0.2 } },
        { n: "High Summer", d: "Fire and sun answer you.", bonus: { dmgT: { fire: 25, sun: 25 } }, resist: { fire: 0.3 } },
      ],
    },
    wildling: {
      id: "f_wildling", n: "The Wild Hunt", icon: "stag-head", d: "Fae of the forest and the chase.",
      nodes: [
        { n: "Wild Feet", d: "Fast through any ground.", mods: { spd: 1 }, skills: { athletics: 1 } },
        { n: "Red Cap", d: "Capblood runs hotter.", upgrade: { power: "capblood", pow: 0.3 } },
        { n: "Call the Hunt", d: "The wild comes to your next fight.", ability: "f_hunt" },
        { n: "Wild Call", d: "Call the Wild costs less.", upgrade: { power: "callwild", cost: -8 } },
        { n: "Master of the Hunt", d: "Prey is prey.", bonus: { dmg: 12, vs: { beast: 20, human: 10 } }, hp: 10 },
      ],
    },
    changeling: {
      id: "f_changeling", n: "Dreamside", icon: "dream-catcher", d: "Half here, half in someone else's dream.",
      nodes: [
        { n: "Daydreamer", d: "Your mind is never quite in one place.", mods: { wit: 1 }, resist: { psychic: 0.2 } },
        { n: "Lucid", d: "Dreamshape bends further.", upgrade: { power: "dreamshape", pow: 0.3 } },
        { n: "Dream-Walk", d: "Walk into the dreams of someone who wants you dead, and change their mind.", ability: "f_dreamwalk" },
        { n: "Two Lives", d: "Your mortal life hides you well.", meter: { pressureDaily: -20 }, bonus: { cash: 10 } },
        { n: "Nightmare", d: "You can send them the worst dream of their life.", grant: p("nightmare", "Nightmare", "night-sky", 25, { type: "ctrl", pow: 1.7, stat: "wit", dmg: "psychic", fx: { stun: 2, not: ["construct"] }, d: "They wake up screaming, in the middle of a fight." }) },
      ],
    },
    tidefolk: {
      id: "f_tidefolk", n: "The Shore", icon: "big-wave", d: "Selkies, sirens and the people of the tide.",
      nodes: [
        { n: "Sea Legs", d: "You move like water.", mods: { spd: 1 }, bonus: { dodge: 5 } },
        { n: "Siren Song", d: "Your Song carries further.", upgrade: { power: "song", pow: 0.3 } },
        { n: "Siren's Lure", d: "Call an enemy to you, alone, somewhere of your choosing.", ability: "f_lure" },
        { n: "Salt and Brine", d: "The sea heals you.", resist: { brine: 0.4 }, bonus: { heal: 20 } },
        { n: "Undertow", d: "They go under and don't come back up.", bonus: { dmgT: { brine: 30 }, crit: 6 } },
      ],
    },
    forgefolk: {
      id: "f_forgefolk", n: "The Forge", icon: "anvil", d: "Fae smiths who learned to hold iron.",
      nodes: [
        { n: "Strong Arms", d: "Years at the anvil.", mods: { str: 1 }, skills: { melee: 1 } },
        { n: "Sharper Edge", d: "Your forged blade bites deeper.", upgrade: { power: "forged", pow: 0.3 } },
        { n: "Fae Forging", d: "Forge a blade nobody else could make.", ability: "f_forge" },
        { n: "Tempered", d: "Iron doesn't burn you the way it should.", resist: { iron: 0.4 }, def: 1 },
        { n: "Master Smith", d: "Every weapon in your hand is a masterpiece.", bonus: { dmg: 15, crit: 5 } },
      ],
    },
  },
  abilities: {
    f_bargain: {
      n: "Strike a Bargain", icon: "contract", start: true, target: "npc", who: { where: "here", notKind: ["fae"], noBond: true },
      d: "Do them a small kindness, freely given. Now they owe you, and the debt is real.",
      cost: { power: 10 }, cd: 2, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} accepts, and says thank you. You smile. They'll find out what that word costs.", fx: [{ fx: "bind", n: "$t", t: "favor" }, { fx: "opinion", n: "$t", v: 8, note: "Did them a favor" }] },
      fail: { text: "{t} hesitates, then refuses. Someone has warned them about people like you.", fx: [{ fx: "opinion", n: "$t", v: -6 }] },
    },
    f_calldebt: {
      n: "Call in a Debt", icon: "scales", target: "find", who: { where: "city", bond: "favor" },
      d: "Someone owes you. Collect: money, secrets, or both.",
      cost: {}, cd: 3, slots: 1,
      ok: { text: "{t} pays what they owe: cash, and everything {t.fac} are planning. The debt is clean.", fx: [{ fx: "unbind", n: "$t" }, { fx: "money", v: 80 }, { fx: "learnOps", f: "$t.fac" }, { fx: "reveal", n: "$t", what: "all" }, { fx: "meter", k: "power", v: 15 }] },
    },
    f_veil: {
      n: "Glamour Veil", icon: "domino-mask", target: "self",
      d: "Wear a borrowed face for a few days. Those hunting you walk right past.",
      cost: { power: 20 }, cd: 6,
      ok: { text: "In the mirror is someone pleasant and forgettable. Nobody who wants you dead will know you.", fx: [{ fx: "state", k: "glamoured", days: 4 }] },
    },
    f_winterdue: {
      n: "Winter's Due", icon: "snowflake-2", lineage: "hoarfrost", target: "npc", who: { where: "here", bond: "favor" },
      d: "They owe you. Take it, all at once, in cold coin.",
      cost: {}, cd: 5, check: { stat: "wil", skill: "command", dc: 10 },
      ok: { text: "Frost forms on {t}'s lashes as they empty their pockets.", fx: [{ fx: "unbind", n: "$t" }, { fx: "money", v: 160 }, { fx: "opinion", n: "$t", v: -20, note: "Collected with frost" }] },
      fail: { text: "{t} decides the debt isn't worth freezing for.", fx: [{ fx: "unbind", n: "$t" }], fight: "{t} would rather fight than pay." },
    },
    f_summer: {
      n: "Summer Blessing", icon: "sun", lineage: "ember", target: "self",
      d: "Walk the street humming. Things grow, people smile, money moves.",
      cost: { power: 20 }, cd: 7, slots: 2,
      ok: { text: "For a week, {d} feels like the first warm day of the year.", fx: [{ fx: "district", k: "pros", v: 6 }, { fx: "district", k: "danger", v: -3 }, { fx: "meter", k: "pressure", v: -15 }] },
    },
    f_hunt: {
      n: "Call the Hunt", icon: "stag-head", lineage: "wildling", target: "self", night: true,
      d: "Horns in the distance. The wild runs with you in the next fight.",
      cost: { power: 30 }, cd: 5, loud: 3,
      ok: { text: "Hooves on the asphalt, and things with antlers in the alleys. The Hunt is with you.", fx: [{ fx: "edge", v: 45, days: 2 }] },
    },
    f_dreamwalk: {
      n: "Dream-Walk", icon: "dream-catcher", lineage: "changeling", target: "find", who: { where: "city", goalYou: true },
      d: "Someone in this city wants you dead. Walk into their dream and change their mind.",
      cost: { power: 25 }, cd: 7, night: true, check: { stat: "wit", skill: "occult", dc: 12, vsRank: true },
      ok: { text: "In {t}'s dream you're kind, and sad, and they wake up unable to remember why they hated you.", fx: [{ fx: "goal", n: "$t", t: "protect" }, { fx: "opinion", n: "$t", v: 35, note: "Dreamed of you" }, { fx: "reveal", n: "$t", what: "all" }] },
      fail: { text: "{t}'s dream throws you out, and now they know your face even better.", fx: [{ fx: "meter", k: "pressure", v: 10 }] },
    },
    f_lure: {
      n: "Siren's Lure", icon: "big-wave", lineage: "tidefolk", target: "find", who: { where: "city", hostileToYou: true },
      d: "Sing, and an enemy walks to you, alone, down to the water.",
      cost: { power: 25 }, cd: 7, night: true, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} comes down to the water's edge with no idea why.", fx: [{ fx: "edge", v: 30, days: 1 }], fight: "{t} wakes from the song too late." },
      fail: { text: "{t} hears it and stays home with the doors locked.", fx: [] },
    },
    f_forge: {
      n: "Fae Forging", icon: "anvil", lineage: "forgefolk", target: "self", req: [{ q: "use", in: ["work", "home", "lair"] }], why: "You need a forge, or something like one.",
      d: "A night at the anvil. A blade of silver and moonlight at the end of it.",
      cost: { power: 25, money: 60 }, cd: 10, slots: 3, check: { stat: "str", skill: "melee", dc: 11 },
      ok: { text: "At dawn you plunge it into water and it sings. It's the best thing you've made.", fx: [{ fx: "item", id: "silver_saber" }] },
      fail: { text: "The blade cracks in the quench. You keep the hilt, out of spite.", fx: [] },
    },
  },
};
