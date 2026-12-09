// Restless Dead: Rage and Dread (the old paths), plus Unfinished Business and the Grave's Hush.
import { p } from "../kits.js";

export const DEAD_B = {
  kind: "dead",
  paths: {
    d_rage: { cur: ["ruin", "blood"], stat: "wil", pay: ["d_salt", "d_cold", "d_spite"] },
    d_dread: { cur: ["veil", "spectacle"], stat: "cha", pay: ["d_iron", "d_tether", "d_fade"] },
  },
  aspects: {
    d_business: {
      n: "Unfinished Business", icon: "notebook", cur: ["ties", "lore"], stat: "wit", pay: ["d_fade", "d_tether", "d_kin"],
      d: "Something kept you here. Maybe if you finish it, you can rest. Maybe you don't want to.",
      steps: [
        { n: "Remembering", d: "Pieces of your life come back, sharper every night.", skills: { investigation: 1, lore: 1 } },
        { n: "Visit the Living", d: "Stand by someone's bed and they dream of you, and remember.", ability: "d_visit" },
        { n: "Purpose", d: "Knowing what you want makes you harder to scatter.", hp: 8, resist: { psychic: 20 } },
        { n: "Settle the Score", d: "The one who wronged you can't hide from the dead.", ability: "d_settle", bonus: { crit: 6 } },
      ],
    },
    d_hush: {
      n: "The Grave's Hush", icon: "tombstone", cur: ["veil", "ward"], stat: "end", pay: ["d_cold", "d_fade", "d_salt"],
      d: "The quiet under the earth. You carry it with you.",
      steps: [
        { n: "Still Air", d: "Rooms go quiet when you drift through them.", skills: { stealth: 2 } },
        { n: "Lay to Rest", d: "You can help other restless things find peace.", ability: "d_laytorest" },
        { n: "Grave Silence", d: "Your quiet smothers sound, light, and fury.", grant: p("d_silence", "Grave Silence", "tombstone", 18, { type: "ctrl", stat: "wil", fx: { stun: 1, aoe: true }, d: "Everything stops, like the moment after a coffin lid closes." }) },
        { n: "Beneath Notice", d: "The living look straight through you unless you let them see.", bonus: { dodge: 12 }, meter: { pressureDaily: -8 } },
      ],
    },
  },
  lineages: {
    haunt: { cur: ["ward", "ties"], stat: "end", pay: ["d_tether", "d_salt", "d_kin"] },
    wraith: { cur: ["ruin", "spectacle"], stat: "wil", pay: ["d_spite", "d_iron", "d_cold"] },
    echo: { cur: ["lore", "veil"], stat: "wit", pay: ["d_fade", "d_tether", "d_iron"] },
  },
  prices: {
    d_salt: { n: "Salt-Bound", d: "Salt holds you tighter.", weak: { salt: 0.35 } },
    d_iron: { n: "Iron-Shy", d: "Iron scatters you more easily.", weak: { iron: 0.35 } },
    d_cold: { n: "Grave-Cold", d: "Every room you're in gets colder, and people leave.", mods: { cha: -1 } },
    d_spite: { n: "Spite", d: "The anger never quite goes. It just waits.", meter: { erupt: 8 } },
    d_tether: { n: "Shorter Chain", d: "You fade faster away from your anchor.", flags: ["homebound"] },
    d_fade: { n: "Fading", d: "Bits of you thin out. You forget a face, a name, a year.", mods: { wit: -1 }, meter: { pressureDaily: 6 } },
    d_kin: { n: "They Moved On", d: "Someone who mourned you stops mourning.", tie: true },
  },
  confluences: [
    { id: "d_poltergeist", a: ["d_rage", "d_dread"], n: "Poltergeist", icon: "screaming", d: "When you're angry, the whole house is angry.", grant: p("d_storm", "Poltergeist Storm", "screaming", 26, { stat: "wil", pow: 2.2, fx: { aoe: true, stun: 0.4 }, loud: 5, d: "Plates, chairs, windows: everything comes at once." }) },
    { id: "d_requiem", a: ["d_business", "d_hush"], n: "Requiem", icon: "candles", d: "You've learned the shape of peace. You can lend it.", ability: "d_requiem" },
    { id: "d_vengeance", a: ["d_rage", "d_business"], n: "Vengeance", icon: "bloody-sword", d: "Anyone who wrongs you is never quite rid of you.", bonus: { crit: 6, dmg: 0.1 }, skills: { investigation: 1 } },
  ],
  abilities: {
    d_visit: {
      n: "Visit the Living", icon: "floating-ghost", target: "npc", who: { where: "city", kind: ["mortal"], opinion: { gte: 0 } }, night: true, cur: { ties: 2, veil: 1 },
      d: "Sit by someone's bed while they sleep. They'll dream of you.",
      cost: { power: 12 }, cd: 3,
      ok: { text: "{t} dreams of you, and wakes up thinking of you kindly.", fx: [{ fx: "opinion", n: "$t", v: 10, note: "Dreamed of them" }, { fx: "meter", k: "pressure", v: -8 }] },
    },
    d_settle: {
      n: "Settle the Score", icon: "bloody-sword", target: "find", who: { where: "city", hostileToYou: true, pick: "strongest" }, night: true, loud: 3, cur: { ruin: 2, ties: 1 },
      d: "Find whoever hurts you most, and make their nights very long.",
      cost: { power: 25 }, cd: 7,
      ok: { text: "{t} doesn't sleep for a week. Things move in their house. They know who it is.", fx: [{ fx: "drive", n: "$t", k: "fear", v: 0.4 }, { fx: "wound", n: "$t", days: 6 }, { fx: "meter", k: "moral", v: -2 }] },
    },
    d_laytorest: {
      n: "Lay to Rest", icon: "candles", target: "here", cur: { ward: 2, veil: 1 },
      d: "Find whatever's lingering here and help it let go.",
      cost: { power: 15 }, cd: 5, check: { stat: "wil", skill: "occult", dc: 11 },
      ok: { text: "Something in {place} sighs, a long way off, and goes quiet for good.", fx: [{ fx: "slowThreats", v: 6 }, { fx: "district", k: "danger", v: -3 }, { fx: "meter", k: "moral", v: 2 }] },
      fail: { text: "Whatever lingers here isn't ready to go.", fx: [] },
    },
    d_requiem: {
      n: "Requiem", icon: "candles", target: "self",
      d: "Sing yourself the song they should have sung at your funeral.",
      cost: {}, cd: 7,
      ok: { text: "For a little while, you aren't restless at all.", fx: [{ fx: "meter", k: "pressure", v: -35 }, { fx: "meter", k: "power", v: 20 }, { fx: "meter", k: "moral", v: 2 }] },
    },
  },
};
