#!/usr/bin/env node
// coven-design · coverage check
//
// Enforces "comprehensive coverage" instead of claiming it:
//   1. Every .cv-* class defined across src/ is collected.
//   2. Every candidate layer is imported by candidate/all.css.
//   3. Every package.json export path points at a file that exists.
//   4. A curated set of required components must be present (no silent drops).
//   5. The gallery preview must reference each top-level component family.
//
// Zero-dep. Run: node scripts/coverage.mjs   (exit 1 on any gap)

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "src");

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith(".css")) out.push(p);
  }
  return out;
}

const cssFiles = walk(srcDir);
const classRe = /\.cv-[a-z0-9-]+/g;
const classes = new Set();
const byFile = {};
for (const f of cssFiles) {
  const text = readFileSync(f, "utf8");
  const found = text.match(classRe) ?? [];
  const rel = f.replace(root + "/", "");
  byFile[rel] = new Set(found);
  found.forEach((c) => classes.add(c.slice(1)));
}

const errors = [];
const info = [];

// 1. candidate/all.css imports every candidate layer
const candidateDir = join(srcDir, "candidate");
const candidateFiles = readdirSync(candidateDir).filter((f) => f.endsWith(".css") && f !== "all.css");
const allCss = readFileSync(join(candidateDir, "all.css"), "utf8");
for (const f of candidateFiles) {
  if (!allCss.includes(`./${f}`)) errors.push(`candidate/all.css does not import ${f}`);
}

// 2. every package.json export path exists
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
for (const [name, target] of Object.entries(pkg.exports ?? {})) {
  const rel = String(target).replace(/^\.\//, "");
  if (!existsSync(join(root, rel))) errors.push(`export "${name}" -> missing file ${rel}`);
}
// and every candidate/compat file is exported
for (const f of candidateFiles) {
  const key = `./candidate/${f}`;
  if (!pkg.exports[key]) errors.push(`candidate/${f} is not listed in package.json exports`);
}

// 3. required component families must be present
const required = [
  // core
  "cv-hero", "cv-section", "cv-card", "cv-action", "cv-segmented", "cv-pill",
  // controls
  "cv-field", "cv-input", "cv-textarea", "cv-select", "cv-checkbox", "cv-radio", "cv-switch", "cv-range",
  // feedback
  "cv-badge", "cv-alert", "cv-toast", "cv-empty", "cv-spinner", "cv-skeleton", "cv-progress", "cv-tooltip",
  // data
  "cv-table", "cv-toolbar", "cv-chip", "cv-list", "cv-kv", "cv-code", "cv-tabs", "cv-expander",
  "cv-breadcrumbs", "cv-pagination", "cv-avatar",
  // application
  "cv-app", "cv-nav", "cv-page-header", "cv-pane", "cv-split", "cv-menu", "cv-modal",
  "cv-palette", "cv-kbd", "cv-status-dot", "cv-hovercard", "cv-option-card",
  // agent
  "cv-turn", "cv-tool", "cv-param-row", "cv-payload", "cv-approval", "cv-work-group",
  "cv-compaction", "cv-activity", "cv-model-control",
  // blocks
  "cv-navbar", "cv-feature-grid", "cv-stats", "cv-cta", "cv-pricing-grid", "cv-price-card",
  "cv-testimonial", "cv-footer",
];
for (const c of required) {
  if (!classes.has(c)) errors.push(`required component missing from CSS: .${c}`);
}

// 4. gallery preview references each top-level family
const galleryPath = join(root, "preview", "index.html");
if (existsSync(galleryPath)) {
  const html = readFileSync(galleryPath, "utf8");
  const families = ["cv-input", "cv-badge", "cv-table", "cv-nav", "cv-approval", "cv-feature-grid", "cv-alert", "cv-modal"];
  for (const fam of families) {
    if (!html.includes(fam)) errors.push(`preview/index.html does not showcase .${fam}`);
  }
} else {
  errors.push("preview/index.html is missing");
}

info.push(`css files scanned: ${cssFiles.length}`);
info.push(`total .cv-* classes defined: ${classes.size}`);
info.push(`required components verified: ${required.length}`);
info.push(`package exports: ${Object.keys(pkg.exports ?? {}).length}`);

console.log("coven-design coverage");
console.log("─".repeat(40));
info.forEach((l) => console.log("  " + l));
if (errors.length) {
  console.log("\n✗ FAIL");
  errors.forEach((e) => console.log("  - " + e));
  process.exit(1);
}
console.log("\n✓ PASS — coverage complete");
