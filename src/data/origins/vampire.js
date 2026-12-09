// Vampire: the Predator hunts, the Courtier rules. Every bloodline adds a path of its own.
import { p } from "../kits.js";

const T = { where: "here" }; // someone in front of you

export const VAMPIRE = {
  kind: "vampire",
  paths: [
    {
      id: "v_predator", n: "Predator", icon: "fangs", d: "The hunt, the kill, and the long patience between.",
      nodes: [
        { n: "Quiet Feet", d: "You learn to arrive without being noticed.", mods: { spd: 1 }, skills: { stealth: 1 } },
        { n: "Deeper Bite", d: "You take more from every mouthful.", upgrade: { power: "bite", pow: 0.3, fx: { steal: 0.45 } } },
        { n: "Clean Feeder", d: "You always know when to stop.", flags: ["feedclean"], meter: { relief: 20 } },
        { n: "Apex", d: "Every living thing in the room knows what you are, a moment too late.", bonus: { dmg: 12, crit: 6, vs: { mortal: 15 } } },
        { n: "The Long Night", d: "A hunger that answers to you.", grant: p("longnight", "The Long Night", "evil-bat", 30, { type: "atk", pow: 2.4, loud: 3, fx: { steal: 0.5, gainPressure: -12, onlyLiving: true }, d: "One long draught in the middle of the fight. You come up red to the eyes." }) },
      ],
    },
    {
      id: "v_courtier", n: "Courtier", icon: "vampire-cape", d: "Influence, debt and the slow game of the Court.",
      nodes: [
        { n: "Old Manners", d: "You know which fork, and which favor.", mods: { cha: 1 }, skills: { persuasion: 1 } },
        { n: "The Gaze", d: "Your Compel settles in deeper.", upgrade: { power: "compel", pow: 0.3, cost: -5 } },
        { n: "Blood Bond", d: "Three sips and they're yours.", ability: "v_bloodbond" },
        { n: "Patience of Centuries", d: "The Hunger is a thing you manage, not a thing that manages you.", meter: { pressureDaily: -20, powerMax: 20 } },
        { n: "The Embrace", d: "You can make another of your kind.", ability: "v_embrace" },
      ],
    },
  ],
  lineages: {
    sired: {
      id: "v_sired", n: "Fresh Blood", icon: "bleeding-heart", d: "Newly made, still half alive, learning what they left out of the stories.",
      nodes: [
        { n: "Still Remembers", d: "You remember being alive. It helps.", mods: { wil: 1 }, meter: { relief: 10 } },
        { n: "Shutter Down", d: "Your Shutter comes quicker.", upgrade: { power: "shutter", cost: -5 } },
        { n: "Flip the Switch", d: "Turn the conscience off for a while.", ability: "v_switch" },
        { n: "Fast Learner", d: "You catch up on centuries in months.", bonus: { xp: 15 }, mods: { wit: 1 } },
        { n: "Neither One Thing", d: "Half your life is still yours. The sun knows it.", flags: ["daywalk"], resist: { sun: 0.4 } },
      ],
    },
    velvet: {
      id: "v_velvet", n: "Velvet Line", icon: "lips", d: "Feeders on feeling, as much as blood.",
      nodes: [
        { n: "Warmth", d: "People want to stand near you.", mods: { cha: 1 }, skills: { persuasion: 1 } },
        { n: "Sweeter Heart", d: "Drink the Heart costs less.", upgrade: { power: "drinkheart", cost: -5, pow: 0.2 } },
        { n: "Feed on the Room", d: "A whole crowd's mood, no victim.", ability: "v_feedroom" },
        { n: "Everyone's Darling", d: "The people you charm stay charmed.", bonus: { cash: 15 }, meter: { relief: 25 } },
        { n: "Rapture", d: "They stop fighting because they no longer want to.", grant: p("rapture", "Rapture", "heart-wings", 30, { type: "ctrl", pow: 1.8, stat: "cha", fx: { stun: 3, aoe: true, not: ["undead", "spirit", "construct"] }, d: "Everyone near you forgets why they were angry." }) },
      ],
    },
    maskborne: {
      id: "v_maskborne", n: "The Mask", icon: "double-face-mask", d: "Monsters who wear a pleasant face and a narcotic kiss.",
      nodes: [
        { n: "Thick Skin", d: "Under the mask, armor.", hp: 8, def: 1 },
        { n: "Venom Lips", d: "Your Narcotic Kiss lingers.", upgrade: { power: "narcotic", pow: 0.3 } },
        { n: "Narcotic Kiss", d: "Leave them wanting more, and talking.", ability: "v_kiss" },
        { n: "The Thing Beneath", d: "When the mask comes off, it comes off hard.", upgrade: { power: "unmask", pow: 0.5 }, bonus: { dmg: 8 } },
        { n: "Hollow Face", d: "Bullets and blades find the mask, not you.", resist: { phys: 0.2 }, hp: 12 },
      ],
    },
    gravebound: {
      id: "v_gravebound", n: "Gravebound", icon: "tombstone", d: "Corpse-lords who drink the dead as well as the living.",
      nodes: [
        { n: "Grave Strength", d: "Cold muscle, slow and certain.", mods: { str: 1 }, hp: 6 },
        { n: "Wider Command", d: "Grave Command reaches further.", upgrade: { power: "gravecommand", pow: 0.3 } },
        { n: "Raise the Dead", d: "The recently buried get up for you.", ability: "v_raise" },
        { n: "Ossuary Body", d: "Bone under the skin.", resist: { phys: 0.15, cold: 0.3 }, def: 1 },
        { n: "Charnel King", d: "The dead stand between you and harm.", grant: p("charnel", "Charnel Host", "raise-zombie", 35, { type: "summon", pow: 1.5, fx: { turns: 4 }, d: "Every grave nearby gives up something for you." }) },
      ],
    },
    nightwalker: {
      id: "v_nightwalker", n: "Nightwalker", icon: "eye-target", d: "Hunters of their own kind.",
      nodes: [
        { n: "Blood Scent", d: "You smell old blood on the wind.", skills: { investigation: 1 }, mods: { wit: 1 } },
        { n: "Practised Strike", d: "Hunter's Strike lands deeper.", upgrade: { power: "hunterstrike", pow: 0.3 } },
        { n: "Track the Blooded", d: "Find another vampire, anywhere in the city.", ability: "v_track" },
        { n: "Kinslayer", d: "You know where the stake goes.", bonus: { vs: { undead: 25 }, crit: 5 } },
        { n: "Ash Before Dawn", d: "Your blows burn other vampires from the inside.", bonus: { dmgT: { sun: 20 } }, upgrade: { power: "hunterstrike", fx: { exec: 0.2 } } },
      ],
    },
  },
  abilities: {
    v_mesmerize: {
      n: "Mesmerize", icon: "all-seeing-eye", start: true, target: "npc", who: { ...T, notKind: ["vampire", "celestial", "dead"] },
      d: "Look them in the eye and take the last hour out of their memory.",
      cost: { power: 10 }, cd: 1, check: { stat: "cha", skill: "persuasion", dc: 10, vsRank: true },
      ok: { text: "{t} blinks. Whatever they saw, they didn't. They smile at you like a stranger they've decided to like.", fx: [{ fx: "opinion", n: "$t", v: 10, note: "A pleasant blank" }, { fx: "strain", d: "$d", v: -3 }, { fx: "drive", n: "$t", k: "fear", v: -0.1 }] },
      fail: { text: "{t} looks away at the wrong moment, and now they're looking at you very differently.", fx: [{ fx: "opinion", n: "$t", v: -12, note: "Tried something with their eyes" }, { fx: "strain", d: "$d", v: 2 }] },
    },
    v_bloodbond: {
      n: "Blood Bond", icon: "chained-heart", target: "npc", who: { ...T, kind: ["mortal", "practitioner"], noBond: true, noLeader: true },
      d: "A taste of your blood, three nights running. They'll belong to you: money, errands, whispers.",
      cost: { power: 25 }, cd: 7, slots: 2, night: true, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} drinks. Their pupils go wide, and then they look at you the way people look at a sunrise. They're yours.", fx: [{ fx: "bind", n: "$t", t: "thrall" }, { fx: "opinion", n: "$t", v: 30, note: "Bound by blood" }, { fx: "meter", k: "moral", v: -2 }] },
      fail: { text: "{t} spits it out and backs away from you, wiping their mouth.", fx: [{ fx: "opinion", n: "$t", v: -20, note: "Tried to feed them blood" }, { fx: "strain", d: "$d", v: 3 }], fight: "{t} won't let you near them again." },
    },
    v_embrace: {
      n: "Embrace", icon: "vampire-dracula", target: "npc", who: { ...T, kind: ["mortal", "practitioner"], opinion: { gte: 25 }, noLeader: true },
      d: "Drain them to the edge of death and give them your blood. Done wrong, you have a body.",
      cost: { power: 50, moral: -4 }, cd: 30, slots: 3, night: true, loud: 4, check: { stat: "wil", skill: "occult", dc: 12 },
      ok: { text: "It takes all night. Near dawn {t} opens eyes that will never see the sun again, and looks at you for what to do next.", fx: [{ fx: "turn", n: "$t" }, { fx: "tally", k: "turned" }] },
      fail: { text: "You stop too late. {t} is dead, and nothing you give them brings them back.", fx: [{ fx: "kill", n: "$t", cause: "was drained to death", by: "you" }, { fx: "meter", k: "moral", v: -10 }, { fx: "strain", d: "$d", v: 6 }] },
    },
    v_switch: {
      n: "Flip the Switch", icon: "cycle", lineage: "sired", target: "self",
      d: "For three days, nothing you do reaches your conscience. Nothing eases, either.",
      cost: { power: 10 }, cd: 10,
      ok: { text: "You find the switch inside yourself and turn it off. It's very quiet in here now.", fx: [{ fx: "state", k: "switchOff", days: 3 }] },
    },
    v_feedroom: {
      n: "Feed on the Room", icon: "lips", lineage: "velvet", target: "here", req: [{ q: "use", in: ["social", "public"] }], why: "You need a crowd.",
      d: "Drink the mood of a whole crowd: no bite, no victim.",
      cost: {}, cd: 2, night: true, loud: 1,
      ok: { text: "The room is loud, warm and happy, and you take a little of it from everyone. Nobody misses it.", fx: [{ fx: "meter", k: "pressure", v: -25 }, { fx: "meter", k: "power", v: 20 }] },
    },
    v_kiss: {
      n: "Narcotic Kiss", icon: "lips", lineage: "maskborne", target: "npc", who: { ...T, kind: ["mortal", "practitioner"], noBond: true, notKind: ["vampire"] },
      d: "Leave them craving you. A craving keeps coming back, and it talks.",
      cost: { power: 20 }, cd: 5, night: true, check: { stat: "cha", skill: "persuasion", dc: 11, vsRank: true },
      ok: { text: "{t} comes back the next night, and the next, and tells you everything their people are doing to earn another taste.", fx: [{ fx: "bind", n: "$t", t: "informant" }, { fx: "opinion", n: "$t", v: 20, note: "Needs you" }, { fx: "meter", k: "power", v: 10 }] },
      fail: { text: "{t} pulls back, numb-lipped and frightened.", fx: [{ fx: "opinion", n: "$t", v: -15, note: "Something wrong with that kiss" }] },
    },
    v_raise: {
      n: "Raise the Dead", icon: "raise-zombie", lineage: "gravebound", target: "find", who: { where: "city", status: "dead", within: 60 },
      d: "Someone died recently. They'll walk into your next fight, and tell you who killed them on the way.",
      cost: { power: 30 }, cd: 10, slots: 2, night: true, loud: 2, check: { stat: "wil", skill: "occult", dc: 11 },
      ok: { text: "{t} climbs out of the ground with dirt in their mouth and stands behind you, waiting. They'll be there for the next fight.", fx: [{ fx: "edge", v: 35, days: 5 }, { fx: "reveal", n: "$t", what: "all" }] },
      fail: { text: "{t} twitches, and then goes still for good.", fx: [{ fx: "meter", k: "moral", v: -1 }] },
    },
    v_track: {
      n: "Track the Blooded", icon: "eye-target", lineage: "nightwalker", target: "find", who: { where: "city", kind: ["vampire"], notYours: true },
      d: "Follow the smell of old blood to another of your kind.",
      cost: { power: 10 }, cd: 3, check: { stat: "wit", skill: "investigation", dc: 10 },
      ok: { text: "The trail ends at {t}: {t.lineage}, with {t.fac}. You know where they sleep now.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 20, days: 4 }] },
      fail: { text: "The trail goes cold in a crowd of living smells.", fx: [] },
    },
  },
};
