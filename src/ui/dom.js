// Tiny DOM layer: HTML-string templates, keyed region patching, delegated events.
//
// Every region is an element with a stable id. patch() swaps its innerHTML only when the
// markup actually changed, so an animated meter or portrait keeps running unless its own
// state moved. Focus survives a patch when the focused element carries data-k.

import ICONS from "./assets/icons.json";

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** attribute-safe JSON-ish arg */
export const att = (v) => esc(v == null ? "" : String(v));

export function I(name, cls = "") {
  if (name === "plain-arrow" && !cls) cls = "fwd"; // the source art points down
  return `<svg class="ic ${cls}" viewBox="0 0 512 512" aria-hidden="true">${ICONS[name] || ICONS.uncertainty || ""}</svg>`;
}
export const hasIcon = (n) => !!ICONS[n];

/** a button that dispatches a named UI handler: btn("go", "marrow.quarter/rouge", "Go") */
export function btn(handler, arg, label, { cls = "", icon = "", disabled = false, title = "", k = "" } = {}) {
  const key = k || `${handler}:${arg ?? ""}`;
  return `<button type="button" class="btn ${cls}" data-h="${att(handler)}" data-arg="${att(arg)}" data-k="${att(key)}"${disabled ? " disabled" : ""}${title ? ` title="${att(title)}"${label === "" || label == null ? ` aria-label="${att(title)}"` : ""}` : ""}>${icon ? I(icon) : ""}${label === "" || label == null ? "" : `<span>${label}</span>`}</button>`;
}

const last = new WeakMap();
/** replace a region's markup only if it changed. Returns true if it did. */
export function patch(el, html) {
  if (typeof el === "string") el = document.getElementById(el);
  if (!el) return false;
  if (last.get(el) === html) return false;
  const a = document.activeElement;
  const k = a && el.contains(a) ? a.getAttribute("data-k") : null;
  const sc = el.scrollTop;
  el.innerHTML = html;
  last.set(el, html);
  el.scrollTop = sc;
  if (k) { const b = el.querySelector(`[data-k="${CSS.escape(k)}"]`); if (b) b.focus({ preventScroll: true }); }
  return true;
}
/** forget a region's cached markup (after it was rebuilt from scratch) */
export const forget = (el) => last.delete(el);

/** one click listener for the whole app; handlers keyed by data-h */
export function delegate(root, handlers) {
  root.addEventListener("click", (e) => {
    const t = e.target.closest("[data-h]");
    if (!t || !root.contains(t) || t.disabled) return;
    const fn = handlers[t.dataset.h];
    if (!fn) return console.warn("no handler", t.dataset.h);
    e.preventDefault();
    fn(t.dataset.arg, t, e);
  });
  root.addEventListener("change", (e) => {
    const t = e.target.closest("[data-c]");
    if (!t) return;
    const fn = handlers[t.dataset.c];
    if (fn) fn(t.type === "checkbox" ? t.checked : t.value, t, e);
  });
  root.addEventListener("input", (e) => {
    const t = e.target.closest("[data-i]");
    if (!t) return;
    const fn = handlers[t.dataset.i];
    if (fn) fn(t.value, t, e);
  });
}

let toastT = 0;
export function toast(msg) {
  const t = $("#toast"); if (!t) return;
  t.innerHTML = msg; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2800);
}

export const pct = (v) => `${Math.round(v)}%`;
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
