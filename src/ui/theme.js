// Each kind (and a few lineages) is its own visual world: palette, display font,
// corner ornaments, background texture and ambient particles.

import { THEMES as BASE, FONTS_BODY, FONT_Q, CORNERS } from "./gen/themes.gen.js";
import { FX, UI_FX } from "./gen/fx.gen.js";
import { lineageOf } from "./look.js";

export const THEMES = {
  ...BASE,
  ravenous: { fd: "UnifrakturCook", fb: "alegreya", bg: "#0a0b0c", bg2: "#13161a", bg3: "#1c2127", ink: "#e9eef0", dim: "#98a2a8", acc: "#d9e6ec", acc2: "#9b2b2b", line: "rgba(217,230,236,.22)", glow: "rgba(155,43,43,.45)", hpc: "#9b2b2b", corner: "bone", fx: "snow", tex: "grain" },
  mythborn: { fd: "Cinzel Decorative", fb: "alegreya", bg: "#0e0906", bg2: "#1b120b", bg3: "#2a1b10", ink: "#f6e9d4", dim: "#bfa184", acc: "#ff9a2e", acc2: "#e7c35a", line: "rgba(255,154,46,.3)", glow: "rgba(255,154,46,.5)", hpc: "#d2552a", corner: "flame", fx: "embers", tex: "lacquer" },
  crossing: { fd: "Cinzel Decorative", fb: "alegreya", bg: "#09080c", bg2: "#131119", bg3: "#1d1a26", ink: "#efeaf4", dim: "#a59fb2", acc: "#b77bff", acc2: "#f0b429", line: "rgba(183,123,255,.28)", glow: "rgba(183,123,255,.45)", hpc: "#c0392b", corner: "rune", fx: "motes", tex: "damask" },
};
// lineages that wear a different look from their kind
const LINEAGE_THEME = { nephilim: "halfborn", fox: "spiritkin" };

/** theme id for a "kind.lineage" key */
export function themeFor(lin) {
  if (!lin) return "neutral";
  const l = lineageOf(lin), k = lin.split(".")[0];
  return LINEAGE_THEME[l] || (THEMES[l] ? l : THEMES[k] ? k : "neutral");
}

const loaded = new Set(["IM Fell English SC", "Alegreya"]);
function loadFont(f) {
  if (!f || loaded.has(f) || typeof document === "undefined") return;
  loaded.add(f);
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = `https://fonts.googleapis.com/css2?family=${FONT_Q[f] || f.replace(/ /g, "+")}&display=swap`;
  document.head.appendChild(l);
}

function ornURL(kind, col, rot) {
  const d = CORNERS[kind]; if (!d) return "none";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><g transform='rotate(${rot} 20 20)'><path d='${d}' fill='none' stroke='${col}' stroke-width='1.6' stroke-linecap='round'/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const prefs = { textSize: "m", calm: false };

/** paint the whole page in a theme. id is a theme id (use themeFor) */
export function applyTheme(id) {
  const t = THEMES[id] || THEMES.neutral;
  const st = document.documentElement.style;
  for (const k of ["bg", "bg2", "bg3", "ink", "dim", "acc", "acc2", "line", "glow", "hpc"]) st.setProperty("--" + k, t[k]);
  st.setProperty("--fd", `"${t.fd}", "IM Fell English SC", Georgia, serif`);
  const body = FONTS_BODY[t.fb] || "Alegreya";
  st.setProperty("--fb", `"${body}", Georgia, serif`);
  loadFont(t.fd); loadFont(body);
  st.setProperty("--orn", t.corner === "tape" ? "none" : [0, 90, 180, 270].map((r) => ornURL(t.corner, t.acc, r)).join(","));
  document.body.className = `tex-${t.tex}${t.light ? " light" : ""} corner-${t.corner} theme-${id} ts-${prefs.textSize}${prefs.calm ? " calm" : ""}`;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.bg;
  UI_FX.calm = prefs.calm;
  FX.set(t.fx, t);
}

/** inline CSS custom properties so a card can preview another theme */
export function themeVars(id) {
  const t = THEMES[id] || THEMES.neutral;
  loadFont(t.fd);
  return `--c-bg:${t.bg2};--c-ink:${t.ink};--c-acc:${t.acc};--c-fd:'${t.fd}'`;
}
