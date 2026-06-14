#!/usr/bin/env node
"use strict";

/**
 * claudecode-aidlc setup
 *
 * Installs the AI-DLC integration into a Claude Code project.
 *
 * Unlike the OpenCode build, Claude Code auto-discovers the slash commands from
 * the installed plugin's `commands/` directory, so when you install this plugin
 * through a marketplace (`/plugin install aidlc@dynamicdevs-aidlc`) the commands
 * are already available — this script does NOT need to copy them.
 *
 * What `setup` always does:
 *   1. Installs the awslabs AI-DLC rule bundle into `.aidlc/aidlc-rules/`, but
 *      ONLY if it does not already exist. Tries the latest GitHub release first,
 *      and falls back to the copy vendored in this plugin when offline.
 *
 * What `setup` does on demand (`--copy-commands`):
 *   2. Copies the AI-DLC slash commands into `.claude/commands/` (or
 *      `~/.claude/commands/` with `--global`). Use this if you prefer
 *      project/user-level commands over installing the plugin via a marketplace.
 *
 * Usage:
 *   npx claudecode-aidlc setup                  # install rules into ./.aidlc
 *   npx claudecode-aidlc setup --copy-commands  # also copy commands to .claude/commands
 *   npx claudecode-aidlc setup --copy-commands --global   # to ~/.claude/commands
 *   npx claudecode-aidlc setup --copy-commands --force    # overwrite existing command files
 *   npx claudecode-aidlc setup --no-rules       # skip the rule bundle install
 */

const fs = require("fs");
const os = require("os");
const path = require("path");

const {
  getLatestRulesAsset,
  downloadBuffer,
  extractRuleDirs,
  copyDir,
  PINNED_VERSION,
} = require("../src/rules");

const PKG_ROOT = path.join(__dirname, "..");

// --- CLI args ----------------------------------------------------------------
function parseArgs(argv) {
  const opts = {
    global: false,
    force: false,
    copyCommands: false,
    rules: true,
  };
  for (const a of argv) {
    if (a === "--global") opts.global = true;
    else if (a === "--force") opts.force = true;
    else if (a === "--copy-commands") opts.copyCommands = true;
    else if (a === "--no-rules") opts.rules = false;
    else if (a === "setup") continue; // tolerate `claudecode-aidlc setup`
    else if (a === "-h" || a === "--help") opts.help = true;
    else console.warn(`warn    unknown argument: ${a}`);
  }
  return opts;
}

function printHelp() {
  console.log(
    [
      "claudecode-aidlc setup [--copy-commands] [--global] [--force] [--no-rules]",
      "",
      "  --copy-commands  copy commands into .claude/commands (skip the marketplace plugin)",
      "  --global         with --copy-commands, install into ~/.claude/commands",
      "  --force          overwrite existing command files",
      "  --no-rules       do not install the AI-DLC rule bundle",
    ].join("\n")
  );
}

// --- Commands (optional) -----------------------------------------------------
function installCommands(destDir, force) {
  const srcDir = path.join(PKG_ROOT, "commands");
  const files = fs.readdirSync(srcDir).filter((f) => f.endsWith(".md"));
  fs.mkdirSync(destDir, { recursive: true });

  let created = 0;
  let skipped = 0;
  for (const file of files) {
    const dest = path.join(destDir, file);
    if (fs.existsSync(dest) && !force) {
      console.log(`skip    /${file.replace(/\.md$/, "")}  (exists, use --force)`);
      skipped++;
      continue;
    }
    const exists = fs.existsSync(dest);
    fs.copyFileSync(path.join(srcDir, file), dest);
    console.log(`${exists ? "update" : "create"}  /${file.replace(/\.md$/, "")}`);
    created++;
  }
  console.log(`\nCommands: ${created} written, ${skipped} skipped -> ${destDir}`);
}

// --- Rules -------------------------------------------------------------------
async function installRules(rulesDest) {
  if (fs.existsSync(rulesDest)) {
    console.log(`\nRules: ${rulesDest} already exists -> skipped (not modified).`);
    return;
  }

  try {
    const { version, url } = await getLatestRulesAsset();
    const buf = await downloadBuffer(url);
    const written = extractRuleDirs(buf, rulesDest);
    console.log(`\nRules: downloaded ${version} (${written} files) -> ${rulesDest}`);
  } catch (err) {
    const vendored = path.join(PKG_ROOT, "rules");
    if (!fs.existsSync(vendored)) {
      console.error(
        `\nRules: download failed (${err.message}) and no vendored bundle found.`
      );
      console.error(
        "       Run `node scripts/vendor-rules.js` before publishing the plugin."
      );
      return;
    }
    copyDir(vendored, rulesDest);
    console.log(
      `\nRules: download failed (${err.message}); used vendored ${PINNED_VERSION} -> ${rulesDest}`
    );
  }
}

// --- Main --------------------------------------------------------------------
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return printHelp();

  // Rules are always project-scoped: they live beside aidlc-docs/ in the repo.
  const rulesDest = path.join(process.cwd(), ".aidlc", "aidlc-rules");

  if (opts.copyCommands) {
    const commandsDest = opts.global
      ? path.join(os.homedir(), ".claude", "commands")
      : path.join(process.cwd(), ".claude", "commands", "aidlc");
    installCommands(commandsDest, opts.force);
  }

  if (opts.rules) await installRules(rulesDest);

  console.log(
    "\nDone. In Claude Code run /aidlc:start, /aidlc:plan, /aidlc:build, /aidlc:status, ..."
  );
  if (!opts.copyCommands) {
    console.log(
      "If the commands are not listed, install the plugin via a marketplace:\n" +
        "  /plugin marketplace add dynamicdevs/claudecode-aidlc-plugin\n" +
        "  /plugin install aidlc@dynamicdevs-aidlc\n" +
        "or re-run this setup with --copy-commands."
    );
  }
}

main().catch((err) => {
  console.error(`setup failed: ${err.stack || err.message}`);
  process.exit(1);
});
