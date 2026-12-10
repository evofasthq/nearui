#!/usr/bin/env node
// Release helper for @nearui npm packages.
//
//   node scripts/release.mjs verify  [--tag v0.0.0-alpha.1]
//   node scripts/release.mjs publish --tag v0.0.0-alpha.1 [--dry-run] [--allow-dirty]
//
// verify  checks that the tag, the three package manifests, and the built
//         artifacts agree. No network, no writes.
// publish verifies, then publishes tokens -> core -> solid, skipping any
//         version whose tarball already exists for the same commit.

import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Dependency order: tokens and core have no internal deps, solid depends on both.
const PACKAGES = [
  { name: "@nearui/tokens", dir: "packages/tokens" },
  { name: "@nearui/core", dir: "packages/core" },
  { name: "@nearui/solid", dir: "packages/solid" },
];

const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:[0-9A-Za-z-]+)(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
const DIST_TAG = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;

const isWindows = process.platform === "win32";
const npmCli = typeof process.env.npm_execpath === "string" && process.env.npm_execpath.endsWith(".js")
  ? process.env.npm_execpath
  : null;

function npmCommand(args) {
  if (npmCli) return { command: process.execPath, args: [npmCli, ...args] };
  if (isWindows) {
    // npm is a .cmd shim; Node cannot spawn it directly, and shell: true is deprecated.
    // Arguments here are fixed flags and registry-safe package specs, never user input.
    return { command: process.env.ComSpec || "cmd.exe", args: ["/d", "/s", "/c", ["npm", ...args].join(" ")] };
  }
  return { command: "npm", args };
}

function npmCapture(args) {
  const { command, args: argv } = npmCommand(args);
  return execFileSync(command, argv, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

function npmStream(args, cwd) {
  const { command, args: argv } = npmCommand(args);
  const result = spawnSync(command, argv, { cwd, stdio: "inherit" });
  if (result.error) fail(`could not run npm: ${result.error.message}`);
  return result.status ?? 1;
}

function fail(message) {
  console.error(`\nrelease: ${message}`);
  process.exit(1);
}

function readManifest(pkg) {
  const file = join(ROOT, pkg.dir, "package.json");
  if (!existsSync(file)) fail(`missing manifest: ${pkg.dir}/package.json`);
  return JSON.parse(readFileSync(file, "utf8"));
}

function parseTag(raw) {
  const tag = raw.replace(/^refs\/tags\//, "");
  const match = /^v(.+)$/.exec(tag);
  if (!match) fail(`tag "${raw}" must look like v<version>, e.g. v0.0.0-alpha.1`);
  if (!SEMVER.test(match[1])) fail(`tag "${raw}" is not a valid semver version`);
  return match[1];
}

function compareVersions(a, b) {
  const pa = SEMVER.exec(a);
  const pb = SEMVER.exec(b);
  for (let i = 1; i <= 3; i += 1) {
    const diff = Number(pa[i]) - Number(pb[i]);
    if (diff !== 0) return diff;
  }
  const preA = pa[4];
  const preB = pb[4];
  if (!preA && !preB) return 0;
  if (!preA) return 1;
  if (!preB) return -1;
  const idsA = preA.split(".");
  const idsB = preB.split(".");
  for (let i = 0; i < Math.max(idsA.length, idsB.length); i += 1) {
    const x = idsA[i];
    const y = idsB[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const numericX = /^\d+$/.test(x);
    const numericY = /^\d+$/.test(y);
    if (numericX && numericY) {
      const diff = Number(x) - Number(y);
      if (diff !== 0) return diff;
    } else if (numericX) {
      return -1;
    } else if (numericY) {
      return 1;
    } else if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}

// A prerelease publishes under its channel (alpha/beta/rc/...), never under
// `latest`, so `npm i @nearui/solid` keeps resolving the stable line.
function distTagFor(version) {
  const match = SEMVER.exec(version);
  const prerelease = match?.[4];
  if (!prerelease) return "latest";
  const channel = prerelease.split(".")[0];
  return /^\d+$/.test(channel) ? "next" : channel;
}

function exportTargets(exportsField) {
  const targets = [];
  const walk = (value) => {
    if (typeof value === "string") targets.push(value);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk(exportsField);
  return targets;
}

function collectArtifacts(manifest) {
  const paths = new Set();
  if (manifest.main) paths.add(manifest.main);
  if (manifest.types) paths.add(manifest.types);
  if (manifest.module) paths.add(manifest.module);
  if (manifest.bin) {
    if (typeof manifest.bin === "string") paths.add(manifest.bin);
    else Object.values(manifest.bin).forEach((value) => paths.add(value));
  }
  exportTargets(manifest.exports).forEach((target) => paths.add(target));
  return [...paths].filter((path) => !path.includes("*"));
}

function checkManifests(tag) {
  const taggedVersion = tag ? parseTag(tag) : undefined;
  const plans = PACKAGES.map((pkg) => {
    const manifest = readManifest(pkg);
    if (manifest.name !== pkg.name) fail(`${pkg.dir}/package.json is "${manifest.name}", expected "${pkg.name}"`);
    if (manifest.private === true) fail(`${pkg.name} is marked private; it cannot be published`);
    if (!SEMVER.test(manifest.version ?? "")) fail(`${pkg.name} has an invalid version "${manifest.version}"`);
    return { ...pkg, manifest, version: manifest.version, dir: join(ROOT, pkg.dir) };
  });

  const versions = new Set(plans.map((plan) => plan.version));
  if (versions.size !== 1) {
    const detail = plans.map((plan) => `${plan.name}@${plan.version}`).join(", ");
    fail(`packages must share one version for a single release tag, got: ${detail}`);
  }
  const version = plans[0].version;
  if (taggedVersion && version !== taggedVersion) {
    fail(`tag v${taggedVersion} does not match package versions (${version}); bump the manifests or fix the tag`);
  }

  const distTag = distTagFor(version);
  if (!DIST_TAG.test(distTag) || distTag.length > 214) fail(`cannot derive a valid dist-tag from version "${version}"`);
  if (version.includes("-") && distTag === "latest") fail(`prerelease ${version} must not publish to the latest dist-tag`);

  for (const plan of plans) {
    for (const missing of collectArtifacts(plan.manifest).filter((path) => !existsSync(join(plan.dir, path)))) {
      fail(`${plan.name} is missing ${missing}; run the build before releasing`);
    }

    const internal = { ...plan.manifest.dependencies, ...plan.manifest.peerDependencies };
    for (const [name, range] of Object.entries(internal)) {
      if (!name.startsWith("@nearui/")) continue;
      const allowed = [version, `^${version}`, `~${version}`];
      if (!allowed.includes(range)) {
        fail(
          `${plan.name} depends on ${name}@${range}; pin it to ${version} (wildcards and prerelease-agnostic ranges do not resolve on npm)`,
        );
      }
    }
  }

  return { version, distTag, plans };
}

function gitHead() {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return undefined;
  }
}

function npmView(spec, fields) {
  let stdout;
  try {
    stdout = npmCapture(["view", spec, ...fields, "--json"]);
  } catch (error) {
    const output = `${error.stdout ?? ""}${error.stderr ?? ""}`;
    if (/\bE404\b|404 Not Found|No match found for version/.test(output)) return { found: false };
    throw new Error(`npm view ${spec} failed:\n${output.trim()}`);
  }
  const start = stdout.search(/[[{]/);
  if (start === -1) return { found: false };
  const data = JSON.parse(stdout.slice(start));
  return { found: true, data: Array.isArray(data) ? data[0] : data };
}

function registryState(pkg, version, distTag) {
  const existing = npmView(`${pkg.name}@${version}`, ["version", "gitHead"]);
  if (existing.found) return { published: true, gitHead: existing.data?.gitHead };

  const tags = npmView(pkg.name, ["dist-tags"]).data ?? {};
  const current = tags[distTag];
  if (typeof current === "string" && SEMVER.test(current) && compareVersions(current, version) > 0) {
    fail(
      `${pkg.name}: dist-tag "${distTag}" already points to ${current}; publishing ${version} would move it backwards. ` +
        `Use a new version, or rerun only for a tag that is newer than ${current}.`,
    );
  }
  return { published: false };
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function assertPublished(pkg, version, distTag) {
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const result = npmView(`${pkg.name}@${version}`, ["version"]);
    if (result.found) {
      const tags = npmView(pkg.name, ["dist-tags"]).data ?? {};
      if (tags[distTag] === version) return;
    }
    sleep(2000 * attempt);
  }
  fail(`${pkg.name}@${version} is not visible on npm with dist-tag "${distTag}" after publishing`);
}

function printPlan({ version, distTag, plans }) {
  console.log("release plan");
  console.log(`  version   ${version}`);
  console.log(`  dist-tag  ${distTag}`);
  console.log(`  commit    ${gitHead() ?? "unknown (not a git checkout)"}`);
  console.log(`  packages  ${plans.map((plan) => `${plan.name}@${plan.version}`).join(", ")}`);
}

function requireCleanTree() {
  let status;
  try {
    status = execFileSync("git", ["status", "--porcelain", "--untracked-files=normal"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return;
  }
  if (status.trim()) fail("working tree is dirty; commit or stash changes before publishing (or pass --allow-dirty)");
}

function summarize(rows) {
  if (!rows.length) return;
  console.log("\nrelease summary");
  for (const row of rows) console.log(`  ${row.status.padEnd(9)} ${row.package} ${row.detail}`);

  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryFile) return;
  const lines = [
    "### npm release",
    "",
    "| Package | Version | Dist-tag | Result |",
    "| --- | --- | --- | --- |",
    ...rows.map((row) => `| ${row.package} | ${row.version} | ${row.distTag} | ${row.detail} |`),
    "",
  ];
  appendFileSync(summaryFile, `${lines.join("\n")}\n`);
}

function parseArgs(argv) {
  const options = { command: argv[0], tag: undefined, dryRun: false, allowDirty: false };
  if (!["verify", "publish", "--help", "-h", undefined].includes(options.command)) {
    fail(`unknown command "${options.command}"\n\n${usage()}`);
  }
  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--tag") {
      options.tag = argv[++i];
      if (!options.tag) fail("--tag requires a value, e.g. --tag v0.0.0-alpha.1");
    } else if (arg.startsWith("--tag=")) {
      options.tag = arg.slice("--tag=".length);
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--allow-dirty") {
      options.allowDirty = true;
    } else {
      fail(`unknown option "${arg}"\n\n${usage()}`);
    }
  }
  return options;
}

function usage() {
  return [
    "usage:",
    "  node scripts/release.mjs verify  [--tag v<version>]",
    "  node scripts/release.mjs publish --tag v<version> [--dry-run] [--allow-dirty]",
    "",
    "publish requires NODE_AUTH_TOKEN (npm token with read/write access to @nearui).",
  ].join("\n");
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (!options.command || options.command === "--help" || options.command === "-h") {
    console.log(usage());
    return;
  }

  const plan = checkManifests(options.tag);
  printPlan(plan);

  if (options.command === "verify") {
    console.log("\nrelease: manifests and artifacts are consistent");
    return;
  }

  if (!options.tag) fail("publish requires --tag v<version>; the tag is the release identity");
  if (!options.dryRun && !process.env.NODE_AUTH_TOKEN) {
    fail("NODE_AUTH_TOKEN is not set; add the NPM_TOKEN repository secret to the workflow run");
  }
  if (!options.allowDirty && !process.env.GITHUB_ACTIONS) requireCleanTree();

  const expectedHead = gitHead();
  const rows = [];
  for (const pkg of plan.plans) {
    const state = registryState(pkg, plan.version, plan.distTag);
    if (state.published) {
      if (!expectedHead || !state.gitHead || state.gitHead !== expectedHead) {
        fail(
          `${pkg.name}@${plan.version} already exists but its gitHead does not match the checked-out release commit. ` +
            `Verify the published package and bump the version rather than skipping it.`,
        );
      }
      const detail = state.gitHead ? `already published (gitHead ${state.gitHead.slice(0, 7)})` : "already published";
      console.log(`\n- ${pkg.name}@${plan.version}: ${detail}, skipping`);
      rows.push({ package: pkg.name, version: plan.version, distTag: plan.distTag, status: "skipped", detail });
      continue;
    }

    // Run from the repo root: npm resolves the workspace package, executes its
    // prepack scripts there, and reads the repo-level .npmrc written by setup-node.
    const args = ["publish", "--workspace", pkg.name, "--tag", plan.distTag, "--access", "public"];
    if (options.dryRun) args.push("--dry-run");
    console.log(`\n> ${pkg.name}@${plan.version} (dist-tag ${plan.distTag})`);
    const status = npmStream(args, ROOT);
    if (status !== 0) fail(`${pkg.name}@${plan.version} publish failed with exit code ${status}`);
    if (!options.dryRun) assertPublished(pkg, plan.version, plan.distTag);
    rows.push({
      package: pkg.name,
      version: plan.version,
      distTag: plan.distTag,
      status: options.dryRun ? "dry-run" : "published",
      detail: options.dryRun ? "dry run" : `published as ${plan.distTag}`,
    });
  }

  summarize(rows);
  if (!options.dryRun) {
    console.log(`\nrelease: ${plan.version} is live under dist-tag "${plan.distTag}" (install with @${plan.distTag})`);
  }
}

try {
  main();
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
