#!/usr/bin/env node
// Generates theme.schema.json from tokens.css (:root values + .dark overrides).
// Run after editing token values: node scripts/generate-theme-schema.mjs
// Do not edit theme.schema.json by hand.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "tokens.css"), "utf8").replace(/\r\n/g, "\n");

function blockValues(selector) {
  const match = selector.exec(css);
  if (!match) throw new Error(`selector not found: ${selector}`);
  const start = match.index + match[0].length;
  let j = start;
  let depth = 1;
  while (depth > 0 && j < css.length) {
    if (css[j] === "{") depth++;
    else if (css[j] === "}") depth--;
    j++;
  }
  if (depth > 0) throw new Error(`unterminated block: ${selector}`);
  return css.slice(start, j - 1);
}

function decls(body) {
  const clean = body.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\r/g, "");
  const out = [];
  // Values may wrap across lines (shadows); split declarations on ';' at
  // paren depth 0 instead of per line, then collapse whitespace.
  let depth = 0;
  let current = "";
  const flush = () => {
    const m = current.match(/^\s*(--aui-[a-z0-9-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (m) out.push([m[1], m[2].replace(/\s+/g, " ").trim()]);
    current = "";
  };
  for (const ch of clean) {
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === ";" && depth === 0) flush();
    else current += ch;
  }
  flush();
  return out;
}

function inferType(name, value) {
  if (name.includes("font")) return "font";
  if (/^(#|rgb|rgba)/.test(value)) return "color";
  if (value.endsWith("px") || value.endsWith("rem")) return "length";
  if (/ms$|s$/.test(value)) return "time";
  if (value.startsWith("cubic-bezier")) return "easing";
  if (name.includes("shadow") || value.startsWith("inset") || value.startsWith("0 ")) return "shadow";
  return "string";
}

const rootMap = new Map(decls(blockValues(/:root,\s*\.light,\s*\[data-theme="light"\]\s*\{/)));
const darkMap = new Map(decls(blockValues(/\.dark,\s*\[data-theme="dark"\]\s*\{/)));

const categories = [
  ["type", ["--aui-font", "--aui-font-mono", ...[...rootMap.keys()].filter((n) => n.startsWith("--aui-text-"))]],
  ["text", ["--aui-ink", "--aui-muted", "--aui-placeholder"]],
  ["surface", ["--aui-surface", "--aui-subtle", "--aui-overlay", "--aui-backdrop", "--aui-page", "--aui-blur"]],
  ["border", ["--aui-border", "--aui-border-strong", "--aui-control-border"]],
  ["action", ["--aui-primary", "--aui-on-primary", "--aui-focus"]],
  ["status", [...rootMap.keys()].filter((n) => /^--aui-(danger|warning|success|info)/.test(n))],
  ["palette", ["--aui-blue", "--aui-green", "--aui-amber", "--aui-orange", "--aui-red", "--aui-pink", "--aui-purple", "--aui-teal", "--aui-cyan"]],
  ["radius", [...rootMap.keys()].filter((n) => n.startsWith("--aui-radius"))],
  ["shadow", [...rootMap.keys()].filter((n) => n.startsWith("--aui-shadow"))],
  ["spacing", [...rootMap.keys()].filter((n) => n.startsWith("--aui-space-") || n.startsWith("--aui-control"))],
  ["motion", ["--aui-ease", "--aui-spring", ...[...rootMap.keys()].filter((n) => n.startsWith("--aui-duration-"))]],
  ["focus", ["--aui-focus-width", "--aui-focus-offset"]],
];

const seen = new Set();
const tokens = [];
for (const [category, names] of categories) {
  for (const name of names) {
    if (seen.has(name) || !rootMap.has(name)) continue;
    seen.add(name);
    tokens.push({ name, category, type: inferType(name, rootMap.get(name)), light: rootMap.get(name), dark: darkMap.get(name) ?? null });
  }
}
for (const [name, value] of rootMap) {
  if (seen.has(name)) continue;
  tokens.push({ name, category: "other", type: inferType(name, value), light: value, dark: darkMap.get(name) ?? null });
}

const schema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "nearui theme tokens",
  description: "Generated from tokens.css by scripts/generate-theme-schema.mjs. Do not edit by hand.",
  tokens,
};
writeFileSync(join(root, "theme.schema.json"), JSON.stringify(schema, null, 2) + "\n");
console.log(`theme.schema.json: ${tokens.length} tokens`);
