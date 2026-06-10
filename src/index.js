"use strict";

/**
 * claudecode-aidlc — package entry point.
 *
 * Claude Code does NOT load a JavaScript runtime for this plugin: the AI-DLC
 * integration is delivered entirely through the slash commands under
 * `commands/` (auto-discovered by Claude Code from the plugin manifest at
 * `.claude-plugin/plugin.json`) plus the awslabs rule bundle under
 * `.aidlc/aidlc-rules/` installed by `bin/setup.js`.
 *
 * This module exists only so the npm package has a valid `main` and a place to
 * add programmatic helpers later. It exports nothing of consequence.
 *
 * @see https://docs.claude.com/en/docs/claude-code/plugins
 */
module.exports = {};
