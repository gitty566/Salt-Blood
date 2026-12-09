// Arcs: chains of storylets with milestones. The storylets themselves live in
// data/storylets/arcs.js and test { q: "arc", id, stage }; they move the arc on
// with { fx: "arc", id, stage | done | failed }. This table is what the journal
// shows: the arc's name and a line for each stage.

export const ARCS = {
  a_sire: {
    n: "Blood Calls", kinds: ["vampire", "crossing"],
    stages: ["Someone claiming to be your maker has come to town.", "Your maker wants a favor, the kind with a body at the end.", "The truth about the night you were made."],
  },
  a_heartwood: {
    n: "The Heartwood", city: "ashgrove",
    stages: ["The old tree at the heart of Ashgrove Falls is sick.", "Someone is poisoning it on purpose.", "Only a rite can heal it now."],
  },
  a_ledger: {
    n: "The Ledger", kinds: ["mortal", "practitioner"],
    stages: ["A dead hunter's notebook has come into your hands.", "The names in it are still alive, and still killing.", "The last name in the book."],
  },
};
