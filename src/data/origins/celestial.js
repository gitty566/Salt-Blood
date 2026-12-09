// Celestial: the Sword strikes down what shouldn't be; the Shepherd keeps the flock.
import { p } from "../kits.js";

export const CELESTIAL = {
  kind: "celestial",
  paths: [
    {
      id: "c_sword", n: "Sword", icon: "winged-sword", d: "Judgment, fire and the orders that come from above.",
      nodes: [
        { n: "Soldier's Bearing", d: "You stand like someone who has never retreated.", mods: { str: 1 }, skills: { melee: 1 } },
        { n: "Sharper Smite", d: "Smite strikes truer.", upgrade: { power: "smite", pow: 0.3 } },
        { n: "Receive Orders", d: "Heaven names a target.", ability: "c_orders" },
        { n: "Righteous", d: "Your blows burn the damned.", bonus: { vs: { infernal: 25, undead: 20 }, dmgT: { holy: 15, choir: 15 } } },
        { n: "Flaming Sword", d: "The old weapon, given to you.", grant: p("flamesword", "Flaming Sword", "winged-sword", 35, { type: "atk", pow: 2.4, dmg: "choir", loud: 5, fx: { burn: 3 }, d: "It was at a garden gate once. Now it's in your hand." }) },
      ],
    },
    {
      id: "c_shepherd", n: "Shepherd", icon: "angel-wings", d: "Mercy, healing and the people who need you.",
      nodes: [
        { n: "Kind Eyes", d: "People trust you without knowing why.", mods: { cha: 1 }, skills: { medicine: 1 } },
        { n: "Healing Touch", d: "Your Touch heals more.", upgrade: { power: "touch", pow: 0.15, cost: -3 } },
        { n: "Judgment", d: "Expose what someone has done in the dark.", ability: "c_judgment" },
        { n: "Faith Unshaken", d: "Doubt has less to feed on.", meter: { pressureDaily: -25, relief: 25 } },
        { n: "Guardian", d: "Wings over the ones you protect.", hp: 15, bonus: { def: 2, heal: 25 } },
      ],
    },
  ],
  lineages: {
    host: {
      id: "c_host", n: "The Host", icon: "winged-shield", d: "A soldier of the Choir, on loan to the world.",
      nodes: [
        { n: "Drilled", d: "Every move is practised.", mods: { end: 1 }, def: 1 },
        { n: "Drawn and Ready", d: "Drawn Blade costs less.", upgrade: { power: "drawnblade", cost: -6, pow: 0.2 } },
        { n: "Exorcise", d: "Drive the infernal and the restless out of whatever they're holding.", ability: "c_exorcise" },
        { n: "Shield Wall", d: "You don't break.", resist: { ruin: 0.3, phys: 0.1 }, hp: 10 },
        { n: "Legionnaire", d: "Heaven's discipline in every strike.", bonus: { dmg: 12, crit: 6 } },
      ],
    },
    nephilim: {
      id: "c_nephilim", n: "Forbidden Blood", icon: "muscle-up", d: "Half angel, half human, and growing.",
      nodes: [
        { n: "Big for Your Age", d: "And getting bigger.", mods: { str: 1 }, hp: 8 },
        { n: "Forbidden Strength", d: "Forbidden hits harder.", upgrade: { power: "forbidden", pow: 0.3 } },
        { n: "Hidden Wings", d: "Fly unseen. Travel costs nothing, and nobody knows your face for a day.", ability: "c_wings" },
        { n: "Growing Still", d: "You keep growing.", hp: 15, mods: { end: 1 } },
        { n: "Giant's Blood", d: "The old giants were your cousins.", bonus: { dmg: 18 }, resist: { phys: 0.15 } },
      ],
    },
    psychopomp: {
      id: "c_psychopomp", n: "The Ferry", icon: "scythe", d: "You walk the dead home.",
      nodes: [
        { n: "Death's Calm", d: "Death is just a door.", mods: { wil: 1 }, resist: { graveblood: 0.3 } },
        { n: "Gentle Reaping", d: "Reap takes more.", upgrade: { power: "reap", pow: 0.3 } },
        { n: "Guide a Soul", d: "Walk a recently dead soul home. The city is lighter for it.", ability: "c_guide" },
        { n: "Counting Days", d: "Count the Days costs less.", upgrade: { power: "countdays", cost: -6 } },
        { n: "Ferryman", d: "You've seen the other shore. Nothing here scares you.", meter: { pressureDaily: -30 }, bonus: { vs: { undead: 30, spirit: 20 } } },
      ],
    },
  },
  abilities: {
    c_bless: {
      n: "Bless", icon: "angel-wings", start: true, target: "npc", who: { where: "here", notKind: ["infernal"] },
      d: "A hand on the shoulder. Their fear eases, and they remember who helped.",
      cost: { power: 10 }, cd: 1,
      ok: { text: "{t} feels warm all at once, and doesn't know why.", fx: [{ fx: "opinion", n: "$t", v: 12, note: "Blessed" }, { fx: "drive", n: "$t", k: "fear", v: -0.15 }, { fx: "drive", n: "$t", k: "loyalty", v: 0.1 }, { fx: "meter", k: "moral", v: 1 }] },
    },
    c_orders: {
      n: "Receive Orders", icon: "scroll-unfurled", target: "find", who: { where: "city", kind: ["infernal", "dead"], pick: "strongest" },
      d: "Pray, and Heaven names someone in this city who needs to be stopped.",
      cost: {}, cd: 7, slots: 2, req: [{ q: "use", in: ["sacred", "home"] }], why: "You need quiet, and holy ground.",
      ok: { text: "The order comes as a pressure behind your eyes: {t}. You know where to find them.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "edge", v: 30, days: 7 }, { fx: "meter", k: "moral", v: 2 }] },
    },
    c_judgment: {
      n: "Judgment", icon: "scales", target: "find", who: { where: "city", kind: ["vampire", "ravenous", "infernal"], rank: { gte: 1 } },
      d: "Drag what someone has done into the light. Their people lose face; the city learns to fear them.",
      cost: { power: 25 }, cd: 10, slots: 2, check: { stat: "wil", skill: "investigation", dc: 11 },
      ok: { text: "By morning everyone who matters knows what {t} has done. {t.fac} close ranks, but the damage is done.", fx: [{ fx: "reveal", n: "$t", what: "all" }, { fx: "res", f: "$t.fac", k: "secrecy", v: -8 }, { fx: "standing", f: "$t.fac", v: -6, why: "Exposed one of theirs" }, { fx: "drive", n: "$t", k: "fear", v: 0.25 }] },
      fail: { text: "The truth stays buried. For now.", fx: [] },
    },
    c_exorcise: {
      n: "Exorcise", icon: "holy-water", lineage: "host", target: "npc", who: { where: "here", kind: ["infernal", "dead"] },
      d: "Drive them out of the body, the house or the city.",
      cost: { power: 30 }, cd: 5, loud: 3, check: { stat: "wil", skill: "ritual", dc: 12, vsMight: true },
      ok: { text: "The words come out of you like light. {t} screams and goes, for now.", fx: [{ fx: "wound", n: "$t", days: 10 }, { fx: "strain", d: "$d", v: -3 }, { fx: "meter", k: "moral", v: 2 }] },
      fail: { text: "{t} laughs, and the lights go out.", fx: [], fight: "{t} won't be driven." },
    },
    c_wings: {
      n: "Hidden Wings", icon: "angel-wings", lineage: "nephilim", target: "self", night: true,
      d: "Fly where nobody looks up. Travel costs nothing and nobody knows you for a day.",
      cost: { power: 15 }, cd: 4,
      ok: { text: "The wings open behind you, and the city falls away.", fx: [{ fx: "state", k: "freeTravel", days: 1 }, { fx: "state", k: "glamoured", days: 1 }] },
    },
    c_guide: {
      n: "Guide a Soul", icon: "scythe", lineage: "psychopomp", target: "find", who: { where: "city", status: "dead", within: 150 },
      d: "Someone who died here is lost. Walk them home.",
      cost: { power: 15 }, cd: 3, slots: 2,
      ok: { text: "You find {t} where they fell, and take their hand. They stop being afraid.", fx: [{ fx: "lay", n: "$t" }, { fx: "accuse", n: "$t" }, { fx: "balance", d: "$d", pr: "hollowing", v: -6 }, { fx: "meter", k: "pressure", v: -15 }, { fx: "meter", k: "moral", v: 2 }] },
    },
  },
};
