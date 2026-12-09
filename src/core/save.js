// Versioned save/load. Pure functions plus a storage adapter, so the same code
// runs in the browser (localStorage) and in node tests (in-memory map).

import { SAVE_VERSION } from "./state.js";

export const SAVE_PREFIX = "saltblood_v2_";

/** state -> JSON string (rng stream captured from ctx) */
export function serialize(ctx) {
  ctx.S.rng = ctx.rng.state;
  return JSON.stringify(ctx.S);
}

/** JSON string -> state, migrating older save versions */
export function deserialize(json) {
  const S = JSON.parse(json);
  if (!S || typeof S !== "object" || !S.world) throw new Error("Not a Salt & Blood save.");
  if (S.v > SAVE_VERSION) throw new Error(`Save is from a newer version (${S.v}).`);
  return migrate(S);
}

const MIGRATIONS = {
  // 1: (S) => { ...; S.v = 2; return S; }
};
function migrate(S) {
  while (S.v < SAVE_VERSION) {
    const m = MIGRATIONS[S.v];
    if (!m) throw new Error(`No migration from save version ${S.v}.`);
    S = m(S);
  }
  return S;
}

/** shareable code (base64 of UTF-8 JSON) */
export function exportCode(ctx) {
  const bytes = new TextEncoder().encode(serialize(ctx));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
export function importCode(code) {
  const bin = atob(code.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return deserialize(new TextDecoder().decode(bytes));
}

/** storage adapter: browser localStorage if present, else an in-memory map */
export function storage() {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch { /* private mode */ }
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

export function saveSlot(ctx, slot = "auto", store = storage()) {
  store.setItem(SAVE_PREFIX + slot, serialize(ctx));
}
export function loadSlot(slot = "auto", store = storage()) {
  const j = store.getItem(SAVE_PREFIX + slot);
  return j ? deserialize(j) : null;
}
