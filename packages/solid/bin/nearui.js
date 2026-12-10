#!/usr/bin/env node
import { copyFileSync, constants } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
if (args[0] !== "init" || (args.length !== 1 && (args.length !== 3 || args[1] !== "--output" || !args[2] || args[2].startsWith("--")))) {
  console.error("Usage: nearui init [--output <file>]");
  process.exitCode = 1;
} else {
  const output = args[2] ?? "nearui-theme.css";
  const destination = resolve(output);
  try {
    const template = fileURLToPath(import.meta.resolve("@nearui/tokens/template.css"));
    copyFileSync(template, destination, constants.COPYFILE_EXCL);
    console.log(`Created ${output}. Import it after @nearui/solid/styles.css.`);
  } catch (error) {
    if (error.code === "EEXIST") {
      console.error(`${output} already exists; it was not overwritten.`);
    } else {
      console.error(`Could not create ${output}: ${error.message}`);
    }
    process.exitCode = 1;
  }
}
