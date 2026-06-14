# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0] - 2026-06-14

### Fixed

- **Duplicate commands on `--copy-commands`** — `src/commands.js` still used
  `aidlc-*` names (`aidlc-refine`, `aidlc-build`, …) while the committed
  `commands/` files already had the short names (`refine.md`, `build.md`, …).
  Running `prepublishOnly` → `build-commands.js` generated both sets, so
  `setup --copy-commands` copied both `refine.md` and `aidlc-refine.md`.
  Fixed by aligning `src/commands.js` names with the short-name convention
  (`start`, `analyze`, `plan`, `build`, `test`, `status`, `resume`, `refine`,
  `reflect`) so the build script only produces one file per command.

## [0.3.0] - 2026-06-12

### Changed

- **Command names** — Renamed slash commands for a more coherent Claude Code
  experience. The `aidlc-` prefix is dropped (`/aidlc-analyze` → `/analyze`,
  `/aidlc-build` → `/build`, and so on), and the default `/aidlc` entry point
  is now `/start`.

## [0.2.0] - 2026-06-10

### Changed

- `setup --copy-commands` now copies the commands into a dedicated
  `.claude/commands/aidlc/` subdirectory (instead of `.claude/commands/`),
  keeping the AI-DLC commands separated from other project commands (#1).

## [0.1.0] - 2026-06-10

### Added

- Initial release for **Claude Code**, adapted from the OpenCode AI-DLC plugin.
- Nine AI-DLC slash commands (`/aidlc`, `/aidlc-analyze`, `/aidlc-plan`,
  `/aidlc-build`, `/aidlc-test`, `/aidlc-status`, `/aidlc-resume`,
  `/aidlc-refine`, `/aidlc-reflect`), shipped as Claude Code commands and
  auto-discovered from the plugin manifest at `.claude-plugin/plugin.json`.
- Claude Code plugin manifest and a `.claude-plugin/marketplace.json` so the
  plugin can be installed via `/plugin marketplace add` + `/plugin install`.
- `setup` command that installs the awslabs AI-DLC rule bundle into
  `.aidlc/aidlc-rules/`, with `--copy-commands`, `--global`, `--force`, and
  `--no-rules` flags.

[0.4.0]: https://github.com/dynamicdevs/claudecode-aidlc-plugin/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/dynamicdevs/claudecode-aidlc-plugin/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/dynamicdevs/claudecode-aidlc-plugin/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/dynamicdevs/claudecode-aidlc-plugin/releases/tag/v0.1.0
