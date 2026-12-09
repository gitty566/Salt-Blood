#!/usr/bin/env node
// Bundle the game into one self-contained HTML file: dist/Salt & Blood.html
// Usage: node build.mjs [--watch] [--dev]   (--dev skips minification)

import * as esbuild from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "dist", "Salt & Blood.html");
const watch = process.argv.includes("--watch");
const dev = watch || process.argv.includes("--dev");
const CSS = ["src/ui/gen/legacy.css", "src/ui/app.css"];

const FONTS = "https://fonts.googleapis.com/css2?family=IM+Fell+English+SC&family=Alegreya:ital,wght@0,400;0,700;1,400&display=swap";

function page(js) {
  const css = CSS.map((f) => readFileSync(join(ROOT, f), "utf8")).join("\n");
  const safeJs = js.replace(/<\/script/gi, "<\\/script");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0c0a0e">
<title>Salt &amp; Blood</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<style>
${css}
</style>
</head>
<body class="tex-grain">
<canvas id="fx" aria-hidden="true"></canvas>
<div id="app"></div>
<div id="toast" role="status" aria-live="polite"></div>
<noscript>Salt &amp; Blood needs JavaScript.</noscript>
<script>
${safeJs}
</script>
</body>
</html>
`;
}

const writeHtml = {
  name: "write-html",
  setup(build) {
    build.onEnd((r) => {
      if (r.errors.length) return;
      const js = r.outputFiles.find((f) => f.path.endsWith(".js")).text;
      mkdirSync(dirname(OUT), { recursive: true });
      writeFileSync(OUT, page(js));
      console.log(`built ${OUT.replace(ROOT, ".")} (${(Buffer.byteLength(page(js)) / 1024).toFixed(0)} KB)${dev ? " [dev]" : ""}`);
    });
  },
};

const opts = {
  entryPoints: [join(ROOT, "src", "main.js")],
  bundle: true, format: "iife", target: ["es2020"], write: false, outfile: "bundle.js",
  minify: !dev, legalComments: "none", loader: { ".json": "json" }, plugins: [writeHtml], logLevel: "warning",
};

if (watch) {
  const c = await esbuild.context(opts);
  await c.watch();
  console.log("watching src/ (CSS changes need a JS save or a restart to land)");
} else {
  await esbuild.build(opts);
}
