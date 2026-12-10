#!/usr/bin/env node
import { copyFileSync, constants, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const args = process.argv.slice(2);
if (args.length === 1 && (args[0] === "--version" || args[0] === "-v")) {
  const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  console.log(manifest.version);
  process.exit(0);
}
if (args.length === 1 && (args[0] === "--help" || args[0] === "-h") ||
    args.length === 2 && args[0] === "init" && (args[1] === "--help" || args[1] === "-h")) {
  console.log(`Usage: nearui init [--output <file>] [--minimal]

Create a theme file without overwriting an existing file.

Options:
  --output <file>  Choose the output path (default: nearui-theme.css).
  --minimal        Create an empty override file, preserving built-in presets.
  nearui --version  Show the installed @nearui/solid version.
  -h, --help       Show this help.`);
  process.exit(0);
}

let options;
try {
  const parsed = parseArgs({
    args,
    allowPositionals: true,
    options: { output: { type: "string" }, minimal: { type: "boolean" } },
  });
  if (parsed.positionals.length !== 1 || parsed.positionals[0] !== "init" || parsed.values.output === "") throw new Error();
  options = parsed.values;
} catch {
  console.error("Usage: nearui init [--output <file>] [--minimal]");
  process.exit(1);
}

const output = options.output ?? "nearui-theme.css";
const destination = resolve(output);
try {
  if (options.minimal) {
    writeFileSync(destination, "/* Add your token overrides here. Unset tokens follow the selected nearui style. */\n", { flag: "wx" });
  } else {
    const template = fileURLToPath(import.meta.resolve("@nearui/tokens/template.css"));
    copyFileSync(template, destination, constants.COPYFILE_EXCL);
  }
  console.log(`Created ${output}. Import it after @nearui/solid/styles.css.`);
} catch (error) {
  if (error.code === "EEXIST") {
    console.error(`${output} already exists; it was not overwritten.`);
  } else {
    console.error(`Could not create ${output}: ${error.message}`);
  }
  process.exitCode = 1;
}
