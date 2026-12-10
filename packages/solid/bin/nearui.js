#!/usr/bin/env node
import { copyFileSync, constants, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

let options;
try {
  const parsed = parseArgs({
    args: process.argv.slice(2),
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
