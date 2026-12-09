#!/usr/bin/env node
// Originality lint: fails if shipped content contains franchise proper nouns.
// Usage: node tools/check-originality.mjs [paths...] [--soft-fail] [--quiet]
// Default paths: src/ and dist/. Terms live in tools/banned-terms.json.
//   hard terms -> error (exit 1); soft terms -> warning (exit 1 only with --soft-fail).
// A line may opt out of a soft-term warning with the marker `canon-ok` in a comment.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TEXT_EXT = new Set([".js", ".mjs", ".json", ".html", ".css", ".md", ".txt", ".svg"]);
const SKIP_DIRS = new Set(["node_modules", ".git"]);
const SKIP_FILES = new Set(["banned-terms.json", "check-originality.mjs", "icons.json"]);

const args = process.argv.slice(2);
const softFail = args.includes("--soft-fail");
const quiet = args.includes("--quiet");
const targets = args.filter((a) => !a.startsWith("--"));
const roots = (targets.length ? targets : ["src", "dist"]).map((p) => join(ROOT, p)).filter(existsSync);

const terms = JSON.parse(readFileSync(join(ROOT, "tools", "banned-terms.json"), "utf8"));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function compile(list, level) {
  return list.map((raw) => {
    const cs = raw.startsWith("=");
    const t = cs ? raw.slice(1) : raw;
    // word boundaries that also work next to apostrophes / unicode letters
    const re = new RegExp(`(?<![\\p{L}\\p{N}_])${esc(t)}(?![\\p{L}\\p{N}_])`, cs ? "gu" : "giu");
    return { t, re, level };
  });
}
const RULES = [...compile(terms.hard, "error"), ...compile(terms.soft, "warn")];

function* walk(p) {
  const st = statSync(p);
  if (st.isDirectory()) {
    for (const e of readdirSync(p)) if (!SKIP_DIRS.has(e)) yield* walk(join(p, e));
  } else if (TEXT_EXT.has(extname(p).toLowerCase()) && !SKIP_FILES.has(p.split(/[\\/]/).pop())) yield p;
}

let errors = 0, warns = 0, files = 0;
for (const root of roots) {
  for (const file of walk(root)) {
    files++;
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, i) => {
      if (line.length > 20000) return; // embedded data blobs (icons) are not prose
      for (const r of RULES) {
        r.re.lastIndex = 0;
        if (!r.re.test(line)) continue;
        if (r.level === "warn" && line.includes("canon-ok")) continue;
        if (r.level === "error") errors++; else warns++;
        if (!quiet || r.level === "error")
          console.log(`${r.level === "error" ? "ERROR" : "warn "} ${relative(ROOT, file)}:${i + 1}  "${r.t}"  ${line.trim().slice(0, 110)}`);
      }
    });
  }
}
console.log(`\noriginality: ${files} file(s), ${errors} error(s), ${warns} warning(s)` + (roots.length ? "" : " (no target paths exist yet)"));
process.exit(errors || (softFail && warns) ? 1 : 0);
