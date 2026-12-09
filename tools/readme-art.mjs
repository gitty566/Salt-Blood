// Renders the README art into docs/readme/: section banners, three boards (kinds,
// factions, cities) and screenshots of the built game. It drives a local Chrome or
// Edge over the DevTools protocol, so the art uses the game's own fonts and data.
//
//   node build.mjs && node tools/readme-art.mjs [--browser "<path to chrome or msedge>"]
//
// Fonts come from Google Fonts (SIL Open Font License); icons from game-icons.net (CC BY 3.0).

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { DATA } from "../src/data/index.js";
import { THEMES } from "../src/ui/gen/themes.gen.js";
import { MAPS, blob } from "../src/ui/maps.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "docs", "readme");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "sb-readme-"));
const ICONS = JSON.parse(fs.readFileSync(path.join(ROOT, "src/ui/assets/icons.json"), "utf8"));
fs.mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- browser
const argBrowser = process.argv.indexOf("--browser");
const CANDIDATES = [
  argBrowser > 0 ? process.argv[argBrowser + 1] : null, process.env.BROWSER,
  "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].filter(Boolean);
const BROWSER = CANDIDATES.find((p) => fs.existsSync(p));
if (!BROWSER) throw new Error("No Chrome or Edge found. Pass --browser <path>.");

const PORT = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(BROWSER, [`--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(TMP, "profile")}`, "--headless=new",
  "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function connect() {
  for (let i = 0; i < 80; i++) {
    try { const j = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); return j.webSocketDebuggerUrl; } catch { await sleep(150); }
  }
  throw new Error("browser did not start");
}
const ws = new WebSocket(await connect());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const waiting = new Map(), listeners = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { const { ok, no } = waiting.get(m.id); waiting.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); }
  else for (const l of listeners) l(m);
});
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++seq; waiting.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId: S } = await send("Target.attachToTarget", { targetId, flatten: true });
await send("Page.enable", {}, S);
await send("Runtime.enable", {}, S);
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, S);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
async function open(url, w, h, scale = 2) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: scale, mobile: false }, S);
  const loaded = new Promise((r) => { const f = (m) => { if (m.method === "Page.loadEventFired") { listeners.splice(listeners.indexOf(f), 1); r(); } }; listeners.push(f); });
  await send("Page.navigate", { url }, S);
  await loaded;
  await evaluate("document.fonts.ready.then(() => true)");
  await sleep(250);
}
async function shot(name, quality = 90) {
  const { data } = await send("Page.captureScreenshot", { format: "webp", quality }, S);
  fs.writeFileSync(path.join(OUT, name), Buffer.from(data, "base64"));
  console.log("  wrote", name, Math.round(Buffer.from(data, "base64").length / 1024), "KB");
}

// ---------------------------------------------------------------- art helpers
const FONTS = ["IM Fell English SC", "Alegreya:ital,wght@0,400;0,700;1,400", "Almendra", "Grenze Gotisch", "Pirata One", "Cinzel Decorative", "Cinzel",
  "New Rocker", "Cormorant Infant:ital,wght@0,500;1,500", "Federant", "Shojumaru", "Metamorphous", "Special Elite", "Uncial Antiqua", "Germania One", "Almendra Display"];
const FONT_LINK = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${FONTS.map((f) => `family=${f.replace(/ /g, "+")}`).join("&")}&display=block">`;

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let gid = 0;
/** a game icon as inline svg, filled with a solid colour or a two-stop gradient */
function icon(name, size, fill, fill2 = null, extra = "") {
  const body = (ICONS[name] || ICONS.uncertainty).replace(/fill="currentColor"/g, "");
  const id = `g${++gid}`;
  const paint = fill2 ? `url(#${id})` : fill;
  const defs = fill2 ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fill2}"/><stop offset="1" stop-color="${fill}"/></linearGradient></defs>` : "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 512 512" style="fill:${paint}" ${extra}>${defs}${body}</svg>`;
}
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296); }

const BASE_CSS = `*{box-sizing:border-box;margin:0;padding:0}body{background:#000;-webkit-font-smoothing:antialiased}
.grain{position:absolute;inset:0;opacity:.13;mix-blend-mode:overlay;pointer-events:none}
.frame{position:absolute;inset:14px;border:1px solid var(--line);pointer-events:none}
.frame::after{content:"";position:absolute;inset:6px;border:1px solid var(--line);opacity:.45}
.corner{position:absolute;width:12px;height:12px;background:var(--acc2);transform:rotate(45deg);box-shadow:0 0 12px var(--acc2)}
.eyebrow{font-family:Alegreya,serif;font-size:15px;letter-spacing:.34em;text-transform:uppercase;color:var(--acc2);display:flex;align-items:center;gap:14px}
.eyebrow::before{content:"";width:38px;height:1px;background:var(--acc2);opacity:.7}`;
const GRAIN = `<svg class="grain" width="100%" height="100%"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;
const corners = (inset = 8) => [[inset, inset], [null, inset], [inset, null], [null, null]].map(([l, t]) => `<i class="corner" style="${l === null ? `right:${inset}px` : `left:${l}px`};${t === null ? `bottom:${inset}px` : `top:${t}px`}"></i>`).join("");
function motes(seed, n, w, h, col) {
  const r = rng(seed);
  return Array.from({ length: n }, () => { const s = 1 + r() * 2.6; return `<i style="position:absolute;left:${(r() * w).toFixed(0)}px;top:${(r() * h).toFixed(0)}px;width:${s}px;height:${s}px;border-radius:50%;background:${col};opacity:${(0.15 + r() * 0.5).toFixed(2)};box-shadow:0 0 ${(s * 3).toFixed(0)}px ${col}"></i>`; }).join("");
}
function page(name, w, h, vars, body, css = "") {
  const html = `<!doctype html><html><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}:root{${Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(";")}}${css}</style></head><body><div style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${body}</div></body></html>`;
  const f = path.join(TMP, name.replace(/\.\w+$/, ".html"));
  fs.writeFileSync(f, html);
  return pathToFileURL(f).href;
}

// ---------------------------------------------------------------- banners
const KIND_ICON = { mortal: "crossbow", practitioner: "spell-book", vampire: "fangs", werewolf: "wolf-howl", fae: "fairy-wings", infernal: "daemon-skull", celestial: "angel-wings", dead: "floating-ghost", ravenous: "bone-gnawer", skinchanger: "double-face-mask", spiritkin: "fox-tail", believed: "sun-priest", mythborn: "dragon-head", crossing: "dna2" };
const T = (k) => THEMES[k];
const PAL = {
  neutral: T("neutral"), vampire: T("vampire"), werewolf: T("werewolf"), fae: T("fae"), infernal: T("infernal"), celestial: T("celestial"),
  dead: T("dead"), wardwright: T("wardwright"), practitioner: T("practitioner"), skinchanger: T("skinchanger"), believed: T("believed"),
  ravenous: { fd: "Germania One", bg: "#0d0706", bg2: "#1a0f0c", ink: "#efe0d2", dim: "#a8968a", acc: "#d0472f", acc2: "#e8d6b0", line: "rgba(232,214,176,.26)" },
  mythborn: { fd: "Cinzel Decorative", bg: "#0e0a05", bg2: "#1b140a", ink: "#f3e6c8", dim: "#b5a37f", acc: "#f2a93b", acc2: "#ffe39a", line: "rgba(255,227,154,.28)" },
  crossing: { fd: "Almendra Display", bg: "#0a0b10", bg2: "#14161f", ink: "#e8e6f0", dim: "#a09cb3", acc: "#b48cff", acc2: "#ff7a8a", line: "rgba(180,140,255,.28)" },
};
const BANNERS = [
  { file: "world.webp", pal: "wardwright", eyebrow: "The setting", title: "The Hush", tag: "Everything that hunts in the dark is real, and it has always lived next door. Only mortal disbelief keeps the world from noticing, and it wears thin.", icons: ["third-eye", "candle-light", "magnifying-glass"] },
  { file: "origins.webp", pal: "vampire", eyebrow: "14 kinds · 58 lineages", title: "Origins", tag: "Be born something, or become it. Each kind carries its own hunger, its own conscience, and its own way of breaking.", icons: ["fangs", "wolf-howl", "fairy-wings"] },
  { file: "becoming.webp", pal: "practitioner", eyebrow: "No levels. No XP.", title: "The Becoming", tag: "What you do is what changes you. Every gift has a price, your abilities remember how you use them, and your power lives in the people and places you hold.", icons: ["spiral-bottle", "broken-heart", "anchor"] },
  { file: "living.webp", pal: "werewolf", eyebrow: "The simulation", title: "A Living World", tag: "Factions plot, people scheme, fall in love, betray each other and die, whether you are watching or not.", icons: ["world", "chess-king", "spider-face"] },
  { file: "factions.webp", pal: "infernal", eyebrow: "24 powers · 6 blocs", title: "Factions", tag: "Blood dynasties, wolf nations, wizard assemblies, fae courts, infernal houses, hunter networks and plain criminals, under one treaty nobody trusts.", icons: ["crown", "contract", "crossed-swords"] },
  { file: "cities.webp", pal: "dead", eyebrow: "Four cities on fault lines", title: "The Cities", tag: "A Gulf port, a lake city, a small town that keeps secrets, and a crossroads on the plains. Every district is simulated.", icons: ["saxophone", "castle", "crossroad"] },
  { file: "beyond.webp", pal: "fae", eyebrow: "Five realms", title: "The Beyond", tag: "Around the Waking World lie the spirit-shadow, the grey country of the dead, the Deep, the silent Choir and the wilderness Before.", icons: ["portal", "ghost", "angel-wings"] },
  { file: "threats.webp", pal: "ravenous", eyebrow: "Eight agendas", title: "Threats", tag: "Old things with plans, servants and a clock. Any faction can push them back. So can you, if you learn enough to find their lair.", icons: ["worm-mouth", "evil-tree", "hunting-horn"] },
  { file: "life.webp", pal: "believed", eyebrow: "Between the nights", title: "A Whole Life", tag: "Jobs, school, rent, a car, a home, cases to solve, bounties to collect, children who grow up to inherit what you were.", icons: ["family-house", "house-keys", "briefcase"] },
  { file: "play.webp", pal: "celestial", eyebrow: "Getting started", title: "How to Play", tag: "One HTML file. No install, no server, no account. Open it and begin a life.", icons: ["sands-of-time", "scroll-unfurled", "compass"] },
  { file: "dev.webp", pal: "skinchanger", eyebrow: "Under the hood", title: "Development", tag: "Plain JavaScript modules, one build step, a headless simulation you can test, and labs that play the game a thousand times.", icons: ["gears", "round-bottom-flask", "hammer-nails"] },
];

function bannerHTML(b) {
  const P = PAL[b.pal];
  const [main, l, r] = b.icons;
  const W = 1280, H = 300;
  return page(b.file, W, H, { line: P.line, acc2: P.acc2 }, `
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse 520px 300px at 81% 50%, ${rgba(P.acc, 0.3)}, transparent 70%),radial-gradient(ellipse 600px 260px at 0% 110%, ${rgba(P.acc2, 0.12)}, transparent 70%),linear-gradient(180deg, ${P.bg2}, ${P.bg})"></div>
  ${motes(b.file, 34, W, H, P.acc2)}
  <div style="position:absolute;left:1036px;top:150px;transform:translate(-50%,-50%);width:236px;height:236px;border-radius:50%;border:1px solid ${rgba(P.acc2, 0.4)};box-shadow:0 0 60px ${rgba(P.acc, 0.25)} inset"></div>
  <div style="position:absolute;left:1036px;top:150px;transform:translate(-50%,-50%);width:208px;height:208px;border-radius:50%;border:1px dashed ${rgba(P.acc2, 0.25)}"></div>
  <div style="position:absolute;left:1036px;top:150px;transform:translate(-50%,-50%);filter:drop-shadow(0 0 18px ${rgba(P.acc, 0.8)})">${icon(main, 138, P.acc, P.acc2)}</div>
  <div style="position:absolute;left:868px;top:150px;transform:translate(-50%,-50%);opacity:.5;filter:drop-shadow(0 0 8px ${rgba(P.acc, 0.6)})">${icon(l, 62, P.acc2)}</div>
  <div style="position:absolute;left:1204px;top:150px;transform:translate(-50%,-50%);opacity:.5;filter:drop-shadow(0 0 8px ${rgba(P.acc, 0.6)})">${icon(r, 62, P.acc2)}</div>
  <div style="position:absolute;left:74px;top:0;bottom:0;width:720px;display:flex;flex-direction:column;justify-content:center;gap:12px">
    <div class="eyebrow">${esc(b.eyebrow)}</div>
    <div style="font-family:'${P.fd}',serif;font-size:76px;line-height:1.02;color:${P.ink};text-shadow:0 0 28px ${rgba(P.acc, 0.55)},0 2px 0 rgba(0,0,0,.6)">${esc(b.title)}</div>
    <div style="font-family:Alegreya,serif;font-style:italic;font-size:21px;line-height:1.38;color:${P.dim};max-width:660px">${esc(b.tag)}</div>
  </div>
  ${GRAIN}<div class="frame"></div>${corners(10)}`);
}

function heroHTML() {
  const P = PAL.neutral, W = 1280, H = 640, BASE = 342, r = rng("skyline");
  // a procedural gothic skyline standing on BASE: rooftops, spires, a cross, lit windows
  let x = -10, sky = "";
  while (x < W) {
    const w = 34 + r() * 64, h = 34 + r() * (Math.abs(x - W / 2) < 170 ? 50 : 110);
    sky += `<rect x="${x.toFixed(0)}" y="${(BASE - h).toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 4).toFixed(0)}"/>`;
    if (r() < 0.24) sky += `<polygon points="${(x + w / 2 - 9).toFixed(0)},${(BASE - h).toFixed(0)} ${(x + w / 2).toFixed(0)},${(BASE - h - 46 - r() * 30).toFixed(0)} ${(x + w / 2 + 9).toFixed(0)},${(BASE - h).toFixed(0)}"/>`;
    else if (r() < 0.12) sky += `<rect x="${(x + w / 2 - 2).toFixed(0)}" y="${(BASE - h - 40).toFixed(0)}" width="4" height="40"/><rect x="${(x + w / 2 - 11).toFixed(0)}" y="${(BASE - h - 30).toFixed(0)}" width="22" height="4"/>`;
    for (let wy = BASE - h + 10; wy < BASE - 10; wy += 16) for (let wx = x + 6; wx < x + w - 10; wx += 13) if (r() < 0.1) sky += `<rect class="win" x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="5" height="7"/>`;
    x += w + 1;
  }
  const rain = Array.from({ length: 80 }, () => { const rx = r() * W, ry = r() * BASE, l = 16 + r() * 26; return `<line x1="${rx.toFixed(0)}" y1="${ry.toFixed(0)}" x2="${(rx - l * 0.25).toFixed(0)}" y2="${(ry + l).toFixed(0)}"/>`; }).join("");
  const kinds = Object.keys(DATA.KINDS).map((k) => `<div style="filter:drop-shadow(0 0 6px ${rgba(P.acc, 0.8)})">${icon(KIND_ICON[k], 38, "#c9b37e", "#efe6c8")}</div>`)
    .join(`<i style="width:6px;height:6px;background:${rgba("#c9b37e", 0.5)};transform:rotate(45deg)"></i>`);
  return page("hero.webp", W, H, { line: P.line, acc2: P.acc2 }, `
  <div style="position:absolute;inset:0;background:radial-gradient(circle 380px at 50% 190px, ${rgba(P.acc, 0.3)}, transparent 70%),linear-gradient(180deg,#07060a,#160f18 ${BASE}px,#070609 ${BASE + 1}px,#0b090d)"></div>
  <div style="position:absolute;left:50%;top:180px;transform:translate(-50%,-50%);width:250px;height:250px;border-radius:50%;background:radial-gradient(circle at 42% 40%,#f6efd8,#d9cba4 55%,#a8986f);box-shadow:0 0 70px rgba(239,230,200,.35),0 0 180px rgba(168,32,47,.4)"></div>
  <div style="position:absolute;left:50%;top:180px;transform:translate(-50%,-50%);width:250px;height:250px;border-radius:50%;background:radial-gradient(circle at 72% 62%,rgba(110,10,25,.5),transparent 60%)"></div>
  <svg width="${W}" height="${H}" style="position:absolute;inset:0"><g stroke="rgba(201,179,126,.13)" stroke-width="1">${rain}</g><g fill="#070609">${sky}</g><style>.win{fill:#e8b45a;opacity:.6}</style></svg>
  <div style="position:absolute;left:0;right:0;top:${BASE - 60}px;height:60px;background:linear-gradient(180deg,transparent,${rgba(P.acc, 0.16)})"></div>
  <div style="position:absolute;left:12%;right:12%;top:${BASE}px;height:1px;background:linear-gradient(90deg,transparent,rgba(201,179,126,.55),transparent)"></div>
  ${motes("hero", 40, W, BASE, "#c9b37e")}
  <div style="position:absolute;left:0;right:0;top:${BASE + 30}px;text-align:center">
    <div class="eyebrow" style="justify-content:center">a supernatural life in a living world<span style="width:38px;height:1px;background:var(--acc2);opacity:.7"></span></div>
    <div style="font-family:'IM Fell English SC',serif;font-size:118px;line-height:1;color:#ece3d1;margin-top:8px;text-shadow:0 0 36px rgba(168,32,47,.85),0 0 80px rgba(168,32,47,.45),0 3px 0 #000">Salt <span style="color:#c9b37e">&amp;</span> Blood</div>
    <div style="font-family:Alegreya,serif;font-style:italic;font-size:23px;color:#a59b8b;margin-top:6px">Four cities. Fourteen kinds. Everyone has somewhere to be.</div>
  </div>
  <div style="position:absolute;left:0;right:0;bottom:38px;display:flex;justify-content:center;align-items:center;gap:15px">${kinds}</div>
  ${GRAIN}<div class="frame"></div>${corners(10)}`);
}

// ---------------------------------------------------------------- boards
function kindsHTML() {
  const W = 1280, gap = 11, tw = Math.floor((W - 44 - gap * 6) / 7), th = 300;
  const tiles = Object.entries(DATA.KINDS).map(([k, K]) => {
    const t = THEMES[k] || PAL[k];
    const light = t.light;
    const bg = light ? `linear-gradient(180deg,${t.bg2},${t.bg3})` : `radial-gradient(circle at 50% 30%, ${rgba(t.acc, 0.22)}, transparent 65%),linear-gradient(180deg,${t.bg2 || t.bg},${t.bg})`;
    const n = Object.keys(K.lineages).length;
    return `<div style="position:relative;width:${tw}px;height:${th}px;background:${bg};border:1px solid ${t.line};display:flex;flex-direction:column;align-items:center;padding:24px 10px 16px;text-align:center;overflow:hidden">
      <div style="filter:drop-shadow(0 0 12px ${rgba(t.acc, light ? 0.25 : 0.7)})">${icon(KIND_ICON[k], 74, t.acc, light ? null : t.acc2)}</div>
      <div style="font-family:'${t.fd}',serif;font-size:${K.n.length > 11 ? 21 : 25}px;line-height:1.1;color:${t.ink};margin-top:16px;min-height:56px;display:flex;align-items:center">${esc(K.n)}</div>
      <div style="width:60%;height:1px;background:${t.line};margin:6px 0 12px"></div>
      <div style="font-family:Alegreya,serif;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:${t.dim}">builds</div>
      <div style="font-family:Alegreya,serif;font-size:18px;color:${t.acc};margin-bottom:8px">${esc(K.pressure)}</div>
      <div style="font-family:Alegreya,serif;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:${t.dim}">guards</div>
      <div style="font-family:Alegreya,serif;font-size:18px;color:${light ? t.acc2 : t.acc2}">${esc(K.moral)}</div>
      <div style="margin-top:auto;font-family:Alegreya,serif;font-style:italic;font-size:14px;color:${t.dim}">${n} lineage${n === 1 ? "" : "s"} · ${esc(K.power)}</div>
      <i style="position:absolute;left:6px;top:6px;width:7px;height:7px;background:${t.acc2};transform:rotate(45deg);opacity:.7"></i><i style="position:absolute;right:6px;top:6px;width:7px;height:7px;background:${t.acc2};transform:rotate(45deg);opacity:.7"></i>
    </div>`;
  });
  const H = th * 2 + gap + 2 * 22;
  return page("kinds.webp", W, H, { line: "rgba(201,179,126,.28)", acc2: "#c9b37e" }, `
  <div style="position:absolute;inset:0;background:#0b090d"></div>
  <div style="position:absolute;left:22px;top:22px;display:grid;grid-template-columns:repeat(7,${tw}px);gap:${gap}px">${tiles.join("")}</div>${GRAIN}`);
}

const FAC_COL = { lantern: "#e0b45a", roadhouse: "#c8763a", families: "#b9a27a", meridian: "#8ec5d6", assembly: "#8f8cf0", covens: "#b06ad0", hallowmere: "#d3a3ff", concordat: "#c3142d", freeblood: "#ff5a6e", throne: "#8a0f1e", eldest: "#5e2a3a", moonbound: "#e8a92c", hoarfrost: "#9fdcff", ember: "#7fcf6a", choir: "#fff0b0", deep: "#ff6a1a", coinbound: "#c9b13a", hpc: "#6b7f6b", marchetti: "#6f8fb0", kuroda: "#d24a6a", volkov: "#7a8a9a", lotus: "#e9c46a", saldana: "#d9734a", ironwraiths: "#9a9a9a" };
function factionsHTML() {
  const W = 1280;
  const blocs = Object.entries(DATA.BLOCS).map(([b, bn]) => {
    const fs_ = Object.entries(DATA.FACTIONS).filter(([, f]) => f.bloc === b);
    const rows = fs_.map(([id, f]) => {
      const c = FAC_COL[id];
      const ranks = Array.isArray(f.ranks) ? f.ranks.map((r) => (typeof r === "string" ? r : r.n)).filter(Boolean).join(" → ") : "";
      return `<div style="display:flex;gap:12px;align-items:center;padding:9px 0;border-top:1px solid rgba(201,179,126,.12)">
        <div style="flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:${rgba(c, 0.13)};border:1px solid ${rgba(c, 0.55)};box-shadow:0 0 14px ${rgba(c, 0.25)}">${icon(f.icon, 26, c)}</div>
        <div style="min-width:0"><div style="font-family:Alegreya,serif;font-weight:700;font-size:17px;color:#ece3d1">${esc(f.n)}</div>
        <div style="font-family:Alegreya,serif;font-style:italic;font-size:13px;color:#a59b8b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ranks)}</div></div></div>`;
    }).join("");
    return `<div style="position:relative;background:linear-gradient(180deg,#17121a,#100c12);border:1px solid rgba(201,179,126,.25);padding:18px 18px 8px">
      <div class="eyebrow" style="font-size:13px;margin-bottom:10px">${esc(bn)}</div>${rows}</div>`;
  });
  const url = page("factions-board.webp", W, 10, { line: "rgba(201,179,126,.28)", acc2: "#c9b37e" }, `
    <div id="wrap" style="position:relative;background:#0b090d;padding:22px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;align-items:start">${blocs.join("")}${GRAIN}</div>`,
    `body>div{height:auto!important}`);
  return url;
}

function citiesHTML() {
  const W = 1280;
  const cards = Object.entries(DATA.CITIES).map(([cid, C]) => {
    const M = MAPS[cid];
    const ds = Object.entries(C.districts);
    const shapes = ds.map(([did, d]) => {
      const [x, y] = M.pos[did];
      const top = Object.entries(d.control || {}).sort((a, b) => b[1] - a[1])[0];
      const col = top ? FAC_COL[top[0]] : "#555";
      return `<path d="${blob(`${cid}.${did}`, x, y, 9)}" fill="${col}" fill-opacity=".75" stroke="#0b090d" stroke-width=".6"/>`;
    }).join("");
    const links = [];
    for (const [did, d] of ds) for (const a of d.adj || []) if (did < a && M.pos[a]) links.push(`<line x1="${M.pos[did][0]}" y1="${M.pos[did][1]}" x2="${M.pos[a][0]}" y2="${M.pos[a][1]}"/>`);
    const woods = (M.woods || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d2a1d" opacity=".6"/>`).join("");
    const roads = (M.roads || []).map((d) => `<path d="${d}" stroke="#3a3328" stroke-width="1.2" fill="none" stroke-dasharray="2 1.5"/>`).join("");
    return `<div style="background:linear-gradient(180deg,#17121a,#0f0b11);border:1px solid rgba(201,179,126,.25);padding:16px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;align-items:center;gap:10px">${icon(C.icon, 30, "#c9b37e")}<div>
        <div style="font-family:'IM Fell English SC',serif;font-size:27px;color:#ece3d1;line-height:1">${esc(C.n)}</div>
        <div style="font-family:Alegreya,serif;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#a59b8b;margin-top:4px">${esc(C.sub)}</div></div></div>
      <div style="font-family:Alegreya,serif;font-style:italic;font-size:17px;color:#c9b37e">“${esc(C.epithet)}”</div>
      <svg viewBox="0 0 100 70" style="width:100%;background:#120e14;border:1px solid rgba(201,179,126,.15)">
        <path d="${M.water}" fill="#152430"/>${woods}${roads}<g stroke="rgba(236,227,209,.25)" stroke-width=".4" stroke-dasharray="1 1">${links.join("")}</g>${shapes}</svg>
      <div style="font-family:Alegreya,serif;font-size:14px;line-height:1.45;color:#a59b8b">${ds.map(([, d]) => esc(d.n)).join(" · ")}</div></div>`;
  });
  return page("cities-board.webp", W, 10, { line: "rgba(201,179,126,.28)", acc2: "#c9b37e" }, `
    <div style="position:relative;background:#0b090d;padding:22px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px">${cards.join("")}${GRAIN}</div>`,
    `body>div{height:auto!important}`);
}

async function renderAuto(name, url) {
  await open(url, 1280, 400);
  const h = await evaluate("Math.ceil(document.body.firstElementChild.firstElementChild.getBoundingClientRect().height)");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: h, deviceScaleFactor: 2, mobile: false }, S);
  await sleep(200);
  await shot(name);
}

// ---------------------------------------------------------------- game screenshots
async function makeSave(lin, seed, setup) {
  const { newGame } = await import("../src/play/game.js");
  const { serialize } = await import("../src/core/save.js");
  const ctx = newGame(seed, { name: "Wren Halloway", lin, bg: "drifter", city: "marrow" }, { warmup: 21 });
  setup?.(ctx);
  return serialize(ctx);
}
async function gameShot(name, save, ui) {
  const url = pathToFileURL(path.join(ROOT, "dist", "Salt & Blood.html")).href;
  await open(url, 1280, 820, 1.5);
  if (!save && ui) { await evaluate(`(() => { ${ui}; return true; })()`); await sleep(700); }
  if (save) {
    await evaluate(`(() => { const raw = ${JSON.stringify(save)};
      const og = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return String(k).endsWith("readme") ? raw : og.call(this, k); };
      Storage.prototype.setItem = function () {};
      SB.load("readme"); SB.U.modal = null; SB.U.digest = null; ${ui || ""}; SB.R(); return true; })()`);
    await sleep(700);
  }
  await evaluate("document.fonts.ready.then(() => true)");
  await sleep(300);
  await shot(name, 86);
}

// ---------------------------------------------------------------- run
try {
  console.log("banners");
  await open(heroHTML(), 1280, 640); await shot("hero.webp");
  for (const b of BANNERS) { await open(bannerHTML(b), 1280, 300); await shot(b.file); }
  console.log("boards");
  await open(kindsHTML(), 1280, 300 * 2 + 11 + 44); await shot("kinds.webp");
  await renderAuto("factions-board.webp", factionsHTML());
  await renderAuto("cities-board.webp", citiesHTML());

  console.log("screenshots");
  const { aspectsOf, stepsIn, buildOffers, takeShaping, stir } = await import("../src/play/becoming.js");
  const { advanceTime } = await import("../src/sim/world.js");
  const { remember } = await import("../src/play/character.js");
  // a life lived a while: residue in the Currents, then Turnings taken into the Aspects picked
  const grow = (picks, { lived = {}, slot = 0, meet = 0, pending = false } = {}) => (ctx) => {
    const p = ctx.S.player; p.money = 640; p.turnQuiet = 1e9;
    const as = aspectsOf(ctx);
    for (const [i, n] of picks) for (let j = 0; j < n; j++) {
      stir(ctx, 120, lived);
      const o = buildOffers(ctx)[0];
      takeShaping(ctx, { ...o, conf: null, a: as[i].id, step: stepsIn(ctx, as[i].id) });
    }
    stir(ctx, 160, lived);
    p.turnQuiet = 0; p.turning = pending ? { since: ctx.S.time.day } : null;
    advanceTime(ctx, 5 * 4); // a few days of the world going on without you
    while (ctx.S.time.slot !== slot) advanceTime(ctx, 1);
    p.journal = p.journal.filter((j) => !/Turning|turn/.test(j.text || ""));
    const r = rng("meet");
    const near = Object.values(ctx.S.world.npcs).filter((n) => n.status !== "dead" && n.city === p.city && n.fac).slice(0, meet);
    for (const n of near) remember(ctx, n, Math.round(-35 + r() * 80), r() < 0.5 ? "Shared a drink" : "Crossed paths");
    p.m.power = Math.max(p.m.power, 70); p.hp = Math.max(p.hp, 90);
  };
  await gameShot("shot-here.webp", await makeSave("vampire.velvet", "readme-here", grow([[1, 2], [4, 2], [0, 2], [2, 1]], { lived: { appetite: 3, ties: 2, veil: 1 }, slot: 3 })), `SB.U.view = "here"`);
  await gameShot("shot-map.webp", await makeSave("werewolf.moonborn", "readme-map", grow([[4, 2], [1, 2], [0, 1]], { lived: { wild: 3, blood: 2 } })), `SB.U.view = "map"; SB.U.map.sel = SB.U.ctx.S.player.loc.split("/")[0]`);
  await gameShot("shot-becoming.webp", await makeSave("practitioner.hearthcraft", "readme-becoming", grow([[1, 2], [4, 3], [0, 2], [2, 2], [3, 1]], { lived: { ward: 3, lore: 2, spectacle: 1, ties: 1 }, slot: 3, pending: true })), `SB.U.view = "self"; SB.U.self.tab = "becoming"`);
  await gameShot("shot-people.webp", await makeSave("fae.changeling", "readme-people", grow([[1, 2], [4, 1]], { lived: { word: 3, wild: 1 }, meet: 9 })), `SB.U.view = "people"; SB.U.people.sel = Object.keys(SB.U.ctx.S.player.known || {}).find((id) => SB.U.ctx.S.world.npcs[id]?.fac && SB.U.ctx.S.world.npcs[id]?.kind !== "mortal") || null`);
  await gameShot("shot-create.webp", null, `document.querySelector('[data-h="newlife"]').click(); setTimeout(() => [...document.querySelectorAll("button")].filter((b) => b.textContent.trim() === "Kind").pop()?.click(), 200)`);
} finally {
  try { ws.close(); } catch { /* ignore */ }
  proc.kill();
  await sleep(300);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* the browser may still hold the profile */ }
}
