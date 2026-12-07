# The kit carries a fast binary, and the hooks refuse an event without it

**Status:** proposed · **Revision:** 2026-12-07 · **Scenario prefix:** `SC-AK`
**Amends:** `docs/specs/agent-kit/dispatch/spec.md`
**Laws:** `verifiability`, `delivery`
**Procedures:** none

## Why

Every check of the kit runs as a shell script that starts `jq`, `sed` and node anew on each call: a
Bash call costs 1.66 s of hooks, the end of a turn 2.18 s. The epic RT-3988 moves the checks into one
binary written in Rust, because the start of node alone, 0.04–0.05 s, takes the whole budget of an
event. Before any check can move, the binary has to reach every tree that installs the package, and
an event in a tree without it has to say how to get it. Source: the owner's word in RT-3988
«переписывать движок кита на что-то более быстрое, типа раста», point B1 of
`docs/plans/fast-kit-engine.md`.

## Terminology

- **The binary** — the executable `rt-kit` built from the Rust sources of the package for one
  platform.
- **A platform** — one of four pairs of system and processor: `darwin-arm64`, `darwin-x64`,
  `linux-x64`, `linux-arm64`.
- **A platform package** — the npm package `@rt-tools/agent-kit-<platform>` that holds the binary of
  its platform and nothing else.
- **The install command** — the command that lays the binary into the tree: by default
  `npx agent-kit sync`, or the value of `binaryInstall` in `.claude/rt-kit.json`.

### What it is called in the interface

There is no interface: the binary answers `rt-kit --version`, the hooks refuse or stay silent.

## Rules

### The build and the release

- **The Rust version is pinned in `rust-toolchain.toml`, and every build takes it from there.**
- **The release builds the binary for the four platforms and publishes four platform packages with
  the version of the main package.** The main package names them as optional dependencies of the
  same version, so an install fetches the one of its own platform.
- **A refused publication of a platform package stops the release before the main package is
  published.** A consumer never gets a main package whose binary is missing from the registry.

### The layout

- **`agent-kit sync` lays the binary of the machine's platform into `.claude/rt-kit/bin/rt-kit`.**
  It finds the platform package from its own place, so the package manager does not matter.
- **The layout writes the line `.claude/rt-kit/bin/` into the tree's `.gitignore` once.** A binary of
  one platform never enters history.
- **`sync --check` names a binary that is missing or answers another version than the package.**

### The dispatcher

- **With no runnable binary, a tool call, the permission window and the end of a turn are refused
  with one message: the platform that has no binary and the install command.** Any other event is
  told what went unjudged, as for a missing node.
- **The install command named by the refusal passes, alone in the call.** So does the way out of an
  unfinished merge.
- **On a platform outside the four the refusal names the four supported platforms.**
- **The shell copy of a check is removed in the task that moves the check into the binary.** The
  package never keeps two copies of one check.

## What is out of scope

- Any check inside the binary: tasks 2–10 of the epic move them.
- Windows and platforms other than the four.
- Building the binary on the consumer's machine: the consumer gets it from the registry.

## Contract

- `rt-kit --version` prints `rt-kit <version>` with the version of the package and exits 0.
- `.claude/rt-kit.json` may carry `binaryInstall`: a string, the install command of the tree.

### Refusal codes

Not applicable: a refusal is the text of the hook.

## Data

- `.claude/rt-kit/bin/rt-kit` — outside history, laid out by `sync`.

## Screens and states

Not applicable.

## Cross-cutting requirements

### Locales

Not applicable: the refusal speaks the language of the hooks, as before.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

One binary per working copy; several copies on one machine each hold their own.

## Decisions

- **The layout lays the binary, not the dispatcher looking into `node_modules`.** With pnpm an
  optional dependency of a package is not lifted to the root of `node_modules`, and its path cannot be
  predicted from a shell. Rejected: a search under `node_modules` from the dispatcher.
- **Four platform packages, not one package with four binaries.** Each install fetches one binary.
- **The refusal names the tree's own install command.** This tree lays the package from its own
  build, `pnpm run agent-kit:sync`. Rejected: `npm install` — it does not lay the binary into the tree.

## Open questions

- Whether the npm key may create the four new names in the `@rt-tools` scope: the first release of the
  task shows it, and a refusal stops the release before the main package.

## Scenarios

- **SC-AK-90004** — `sync` lays the binary of the platform and the `.gitignore` line, and a repeated
  `sync` adds no second line.
- **SC-AK-90005** — with no binary, a tool call, the permission window and the end of a turn are refused
  with the platform and the install command.
- **SC-AK-90006** — the install command alone in the call passes the refusal; the way out of a merge
  passes too; any other command is refused.
- **SC-AK-90007** — on a platform outside the four the refusal names the four.
- **SC-AK-90008** — a clean install of the built package gives a binary whose `--version` answers the
  version of the package.

## Measure

- The release of the task: `npm view @rt-tools/agent-kit-<platform> version` answers the new version
  for all four platforms.

## History of changes

- 2026-12-07 — proposed by RT-3998.
