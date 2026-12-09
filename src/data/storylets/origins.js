// Scenes about what your origin has made: thralls, childer, followers,
// contracts, debts owed to you, and the wards you've laid.

export const ORIGIN_STORIES = {
  thrall_tribute: {
    title: "Something for You", on: ["arrive", "rest"], w: 1.2, cd: 14,
    req: [{ q: "bond", t: "thrall" }],
    roles: { v: { who: "npc", where: "city", bond: "thrall" } },
    text: "{v} is waiting for you, eyes bright, holding an envelope. \"I heard some things. And I brought you this.\"",
    choices: [
      { t: "Take it, and thank them.", ok: { text: "Cash, and a list of names. {v} glows when you touch {v.their} hand.", fx: [{ fx: "money", v: 60 }, { fx: "opinion", n: "$v", v: 5 }, { fx: "meter", k: "moral", v: -1 }] } },
      { t: "Tell them to keep it. Ask how they are.", ok: { text: "{v} doesn't know what to do with the question. For a moment you see who {v.they} used to be.", fx: [{ fx: "meter", k: "moral", v: 3 }, { fx: "opinion", n: "$v", v: 8 }] } },
      { t: "Let them go. Break the bond.", ok: { text: "It takes a week of headaches and tears. Then {v} looks at you like a stranger, and walks away free.", fx: [{ fx: "unbind", n: "$v" }, { fx: "meter", k: "moral", v: 8 }, { fx: "opinion", n: "$v", v: -10, note: "Was bound, then let go" }] } },
    ],
  },
  childe_calls: {
    title: "The One You Made", on: ["ambient", "rest"], w: 1.4, cd: 20,
    roles: { c: { who: "npc", where: "city", yours: true } },
    text: "{c} finds you. They're still learning what you made them into, and they have questions nobody else can answer.",
    choices: [
      { t: "Teach them. All night if it takes it.", ok: { text: "By dawn {c} can do things they couldn't yesterday, and {c.they} look at you like family.", fx: [{ fx: "opinion", n: "$c", v: 15, note: "Taught them" }, { fx: "xp", v: 40 }, { fx: "relate", a: "you", b: "$c", t: "sire", v: 85 }] } },
      { t: "Tell them they're on their own.", ok: { text: "{c} goes quiet, and then goes. Some lessons teach themselves.", fx: [{ fx: "opinion", n: "$c", v: -20, note: "Abandoned by you" }, { fx: "meter", k: "moral", v: -2 }] } },
      { t: "Send them after your enemies.", req: [{ q: "member" }], ok: { text: "{c} goes out into the night with a list. Your people won't forget who sent them.", fx: [{ fx: "standing", f: "$myFac", v: 6, why: "Your childe did good work" }, { fx: "opinion", n: "$c", v: -5 }] } },
    ],
  },
  follower_doubt: {
    title: "A Crisis of Faith", on: ["arrive", "talk"], w: 1.2, cd: 14,
    req: [{ q: "bond", t: "follower" }],
    roles: { f: { who: "npc", where: "city", bond: "follower" } },
    text: "{f} catches your sleeve. \"I prayed, and nothing happened. Are you even real?\"",
    choices: [
      { t: "Show them something real.", cost: { power: 15 }, ok: { text: "A small thing: a flame that doesn't burn, a flower in winter. {f} weeps, and believes harder than ever.", fx: [{ fx: "opinion", n: "$f", v: 15, note: "Saw a miracle" }, { fx: "meter", k: "pressure", v: -8 }] } },
      { t: "Tell them faith is believing anyway.", check: { stat: "cha", skill: "persuasion", dc: 12 },
        ok: { text: "{f} nods slowly. It's enough, for now.", fx: [{ fx: "opinion", n: "$f", v: 5 }] },
        fail: { text: "{f} doesn't come to you any more.", fx: [{ fx: "unbind", n: "$f" }, { fx: "meter", k: "pressure", v: 8 }] } },
    ],
  },
  contract_regret: {
    title: "Fine Print", on: ["arrive", "listen"], w: 1.2, cd: 18,
    req: [{ q: "bond", t: "contract" }],
    roles: { s: { who: "npc", where: "city", bond: "contract" } },
    text: "{s} is outside your door at three in the morning. \"I didn't read it properly. I want out. Please. I'll give you anything else.\"",
    choices: [
      { t: "A deal is a deal.", ok: { text: "{s} cries all the way home. The contract doesn't care.", fx: [{ fx: "meter", k: "power", v: 10 }, { fx: "meter", k: "moral", v: -3 }, { fx: "opinion", n: "$s", v: -15, note: "Held to the contract" }] } },
      { t: "Name a price to buy it back.", ok: { text: "{s} pays every cent they have. You tear the contract in half in front of {s.them}.", fx: [{ fx: "unbind", n: "$s" }, { fx: "money", v: 150 }, { fx: "opinion", n: "$s", v: -5 }] } },
      { t: "Burn it. Go home.", ok: { text: "The paper screams as it burns. {s} doesn't understand what just happened, only that it's over.", fx: [{ fx: "unbind", n: "$s" }, { fx: "meter", k: "moral", v: 8 }, { fx: "opinion", n: "$s", v: 20, note: "Set free" }] } },
    ],
  },
  debt_cheap: {
    title: "Paid in Full?", on: ["talk", "arrive"], w: 1.1, cd: 14,
    req: [{ q: "bond", t: "favor" }],
    roles: { o: { who: "npc", where: "here", bond: "favor" } },
    text: "{o} pushes a twenty across the table. \"For that thing you did. We're square, right?\"",
    choices: [
      { t: "\"That's not how it works.\"", ok: { text: "{o}'s smile dies. The debt stays exactly where it was.", fx: [{ fx: "opinion", n: "$o", v: -8, note: "Can't pay off a debt" }] } },
      { t: "Take the twenty. Call it square.", ok: { text: "{o} leaves lighter than {o.they} came in, and you're twenty dollars richer.", fx: [{ fx: "unbind", n: "$o" }, { fx: "money", v: 20 }, { fx: "opinion", n: "$o", v: 10 }] } },
    ],
  },
  ward_tested: {
    title: "Something at the Line", on: ["patrol", "rest", "listen"], w: 1.4, cd: 10,
    req: [{ q: "mark", t: "ward" }, { q: "night" }],
    text: "Around midnight you feel it: something pushing at the edge of your ward over {d}, testing it like a tongue on a loose tooth.",
    choices: [
      { t: "Go and reinforce it.", cost: { power: 15 }, check: { stat: "wil", skill: "ritual", dc: 11 },
        ok: { text: "You walk the line and pour yourself into it. The pushing stops. The ward will hold another two weeks.", fx: [{ fx: "mark", t: "ward", days: 14 }, { fx: "strain", d: "$d", v: -3 }] },
        fail: { text: "The ward goes with a sound only you can hear. Whatever it was is inside now.", fx: [{ fx: "unmark", t: "ward" }, { fx: "strain", d: "$d", v: 4 }] } },
      { t: "Let it hold or not.", ok: { text: "It holds. This time.", fx: [{ fx: "meter", k: "pressure", v: 5 }] } },
    ],
  },
};
