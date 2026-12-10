#!/usr/bin/env node
import { copyFileSync, constants } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
if (args.length !== 1 || args[0] !== "init") {
  console.error("Usage: nearui init");
  process.exitCode = 1;
} else {
  const destination = resolve("nearui-theme.css");
  try {
    const template = fileURLToPath(import.meta.resolve("@nearui/tokens/template.css"));
    copyFileSync(template, destination, constants.COPYFILE_EXCL);
    console.log("Created nearui-theme.css. Import it after @nearui/solid/styles.css.");
  } catch (error) {
    if (error.code === "EEXIST") {
      console.error("nearui-theme.css already exists; it was not overwritten.");
    } else {
      console.error(`Could not create nearui-theme.css: ${error.message}`);
    }
    process.exitCode = 1;
  }
}
