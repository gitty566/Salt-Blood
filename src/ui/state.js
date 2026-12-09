// UI state shared by every view. The game state lives in U.ctx (engine context);
// everything here is presentation: which view, what's selected, what overlay is up.

export const U = {
  screen: "title",          // title | create | game | dead
  view: "here",             // map | here | people | powers | journal | self
  ctx: null,
  last: null,               // { text, ok } result of the last action
  digest: null,             // "while you were away" summary waiting to be shown
  modal: null,              // { kind, ... } menus: save, settings, confirm, export
  map: { city: null, mode: "control", sel: null },
  people: { sel: null, filter: "known" },
  powers: { sel: null },
  journal: { tab: "log" },
  self: { tf: false, tab: "sheet" },
  create: null,             // creation draft, see views/create.js
  settings: { unlockAll: false, dev: false },
  dev: null,                // developer drawer state, see views/dev.js
};

let queued = false;
let renderer = () => {};
export function setRenderer(fn) { renderer = fn; }
/** schedule one redraw after the current handler finishes */
export function R() {
  if (queued) return;
  queued = true;
  // a microtask, not an animation frame: frames stall in background tabs
  queueMicrotask(() => { queued = false; renderer(); });
}

export const P = () => U.ctx?.S.player;
export const tnow = (ctx) => ctx.S.time.day * 5 + ctx.S.time.slot;
