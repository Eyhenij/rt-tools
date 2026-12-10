# CLAUDE.md

**On a task branch, first action of the session and again after every compaction:
load the rules `task-flow` and `task-delivery-loop` by the Skill tool before any other call.** A
question, a read and a one-line edit wait for them too. On the main branch they are loaded when work starts, before
the first edit. A role the session starts does not load them.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

rt-tools is a set of packages under the `@rt-tools` scope: utility types and functions, signal-based stores, an Angular component kit, and the receiver applications built on them. The Angular packages require Angular 21+ with Angular Signals support.

## Commands

```bash
# Install dependencies (pnpm is required).
# The post-install also generates the storage client: it lies outside history, and without it
# the receiver does not build on a fresh checkout.
pnpm install

# Rebuild one storage client — after an edit of the schema, and also when the receiver's build
# stopped with a line about its absence: it names this command itself
pnpm run prisma:generate

# Build the component kit
pnpm run build:ui-kit-v2

# Run all tests
pnpm test

# Run a single test file
pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=<path-to-spec>

# Lint all projects
pnpm run lint

# Format code
pnpm run prettier

# Lint, types, tests, build and verify over every project, then the styles linter, check:ngdoctor
# and knip. It is not the push gate: the tree checks, the hook scenarios and the showcase
# snapshots run only before a push, and that set is printed by `rt_push_checks` in
# `.claude/rt-kit/project.sh`
pnpm run check:all

# The Angular Doctor result of the tree — the score and the count of findings of every rule —
# against `tools/ngdoctor-threshold.json`; red on any other result, on a degraded run, on a field of
# `angular-doctor.config.json` or of `package.json#angularDoctor` other than `reportPath`, and when
# a source of findings — the tool, oxlint, the template linter — does not fire its rules on a
# two-component probe run before the tree, or when the tool lost a file of the tree silently: a
# pass after the scan reads every file, parses every template, runs oxlint on the same files and
# reads the package.json files and the stylesheets the tool reads apart from its list. A step of
# `check:all`, of the pipeline and of the push set. `--verbose` lists the files of a rule that
# grew; a fix writes the threshold by `node tools/check-ngdoctor.mjs --write`
pnpm run check:ngdoctor

# Files, dependencies and exports nobody uses, by knip over every project; settings in `knip.json`.
# The last step of `check:all`, a step of the pipeline and of the push set; any finding turns it red
pnpm run check:unused

# The weight of the kit parts a consumer pulls at start: builds the kit, bundles the set the way a
# consumer does (minified, without the development branches) and compares the bytes of the set
# and of every part with `tools/kit-weight-threshold.json`. Growth over the threshold turns it red;
# a lowering, or a growth accepted on purpose, is written by `pnpm run check:kit-weight -- --write`.
# `--print` shows the table without comparing. gzip is compared with a half-percent tolerance, the
# bytes exactly, so any edit of a start part or of the tokens rewrites the threshold in its own PR,
# an upgrade of Angular or esbuild does the same, and after a neighbouring branch lands the threshold
# is recounted by `--write`, never merged by hand.
# A step of `check:all`, of the pipeline and of the push set
pnpm run check:kit-weight

# Where the time of agent sessions goes: the journals of this working copy, or the one named by
# `--file`; `--steps` — the steps of the task flow, `--branches <keys>` — the mean of a task,
# `--since`, `--until`, `--by-branch`, `--json`; `--rules` — instead, how many starts, a launch or a
# compaction, loaded `task-flow` and `task-delivery-loop` before the first call that went through.
# It prints numbers and no text of a message
pnpm run session:time

# The money of the same sessions: `--copies` reads the journals of every copy of the tree and of their
# subagents, `--cost` prices every answer by its model once by its id — the total by kind of token, the
# money of each step with the owner's messages, the share of the main session and of the review roles,
# the branches of tasks off the full course with their price. The prices sit in one table with the day
# they were checked, `tools/session-cost-prices.mjs`
pnpm run session:time -- --copies --cost --since 2026-11-10 --until 2026-12-06

# The output of the roles per call — tokens of output and characters of the reply — by role and the
# model of the journal, over the subagent journals of this tree's copies, a worktree too: the measure of
# the findings frame before and after. A moment is a UTC day or `YYYY-MM-DDTHH:MMZ`, --until not
# included; the last line is `all`. It prints numbers and no text of a message
node tools/role-output.mjs --roles qa-engineer,goal-critic,product-strategist --since 2026-11-10 --until 2026-12-08

# The yield of the review roles: role × model × path × round → calls, money, findings, confirmed, found
# by this role only, without a place, the price of a confirmed finding; the rows «план», «без кругов» and
# «без ключа» hold the money outside the rounds, and a line `<role> all` gives two prices. A finding is
# confirmed by a commit of its own round that edits its place after the call started. It reads the
# subagent journals of this tree's copies and `git log` of the tree, about a minute, and prints numbers
node tools/role-yield.mjs --since 2026-11-10 --until 2026-12-08

# The runs of the push set by the journals of the main sessions of this tree's copies: per branch — runs
# by exit code (green, stopped, not started, changed under the run, other, no end), minutes, repeats
# with no commit between them and runs after a commit; the last line is `all`. A day is UTC, --until not included; it prints numbers
node tools/push-set-runs.mjs --since 2026-11-10 --until 2026-12-09

# Raise the applications on one's own machine. The database is needed only by the receiver;
# the admin panel proxies /api to port 3000, and without the receiver it shows empty lists and a
# read refusal — that is its honest state rather than a breakage.
pnpm run serve:db      # the database container, port 55432
pnpm run serve:api     # the receiver, port 3000, the local database
pnpm run serve:admin   # the admin panel, port 4200

# The end-to-end suite's stand: production builds on ports 3310 and 4310 with a seeded database
# of their own. It lies in the container of `serve:db`; `E2E_DB_PORT` is for a port another copy holds
pnpm run serve:stand

# Run Storybook
pnpm run storybook:ui-kit-v2   # the kit's showcase, port 6007

# View dependency graph
pnpm run graph

# The archive record of the branch from its task folder and the body of the PR; the folder leaves the
# disk and the index. Its inputs and refusals — the rule archive-record
npm run task:archive -- <file with the body of the PR> --title '<title of the PR>'

# Rebuild the code graphs: the root one and one per directory under projects/, apps/ and libs/.
# Only graph.json goes into history; how a session reads them is the pattern task-flow-graph
pnpm run graph:build

# Rebuild the graph of concepts and rules of the rules package and its report: what nothing links
# to, the rules nothing executes, unused glossary words, texts that state the same thing. graphify
# reads it with --graph projects/agent-kit/rules-graph/graph.json
pnpm run graph:rules

# Lay out the laws from @rt-tools/agent-kit / verify what is laid out. Both build the binary `rt-kit`
# from projects/agent-kit/rust: Rust by rustup, the version pinned in rust-toolchain.toml. Without
# cargo the binary of the same version is taken from the registry; with neither the hooks refuse
# every event, and the owner installs Rust in their own terminal
pnpm run agent-kit:sync
pnpm run agent-kit:check
```

## Laws and rules

Two layers, and they do not replace one another. Two languages as well: laws, rules, patterns,
skills, check refusals and tree documents are written in English; tasks, PR descriptions,
commit bodies and chat replies are written in the owner's language.

**Laws** live in `docs/constitution/` and say _what must be true_, without paths or file names.
They are laid out from `@rt-tools/agent-kit` by `pnpm run agent-kit:sync` and listed at session
start by `.claude/hooks/constitution-index.sh`. Read the whole law before a decision it touches.

**Rules** live in `.claude/skills/` and say _by which technique_ a law is kept — `component-structure`,
`styling-bem`, `testing`, `git-workflow` and the rest, laid out from the same package. What each of
them is called in this tree sits in `implementation.md` next to the rule; patterns
(`<rule>-<what>`) carry the ready-made code. Some rules are this tree's own, because the package
carries only what a tree that installs it can execute: `rt-tools-storybook` for the showcase,
`ui-component-tests` for the ready-made spec and the visual snapshot, `cargo-triage` with
`cargo-triage-mark` and `cargo-triage-validate` for the intake of reports (every record is
validated as a possible executor's miss and against the package mission before work), `task-delivery-loop` with
`task-delivery-loop-run` and `task-delivery-loop-ship` for the loop every task goes through and loads first (a live check and
the review before the push: one round on the light path, a second by risk on the full one), and `agent-kit-source` for editing the rule package itself —
alongside the `/agent-kit-digest` and `/rules-review` commands. What may live
in the package and what stays here is decided by the boundary test in
`docs/specs/agent-kit/package-boundary/`, and `npm run check:boundary` keeps it.

Work itself is kept in `docs/tasks/<branch>/` — the owner's request verbatim in `grill.md`, the
plan in `plan.md` (never edited after it is written), the running state in `progress.md`, the only
place where done work is marked. `.claude/hooks/task-context-load.sh` reads that state into the
session on startup and `.claude/hooks/task-flow-guard.sh` refuses code before a plan exists — both
written by this project. A domain here is a package under `projects/`, and its spec lives in
`docs/specs/<package>/`.

`.claude/hooks/skill-gate.sh` blocks an edit until the matching rule is loaded; the map from a
file to its rule is `.claude/rt-kit/gate-map.sh`, and the commands, stands and doc pairs the
guard hooks call are in `.claude/rt-kit/project.sh`. Both are written by this project, not laid
out from the package.

Laid-out files carry a `rt-kit v… · <resource> · <digest>` header and are **not edited in place**:
an edit there is lost on the next sync, and `agent-kit sync` refuses the file instead of
overwriting it. Project additions go to `.claude/rt-kit/overrides/<resource>` and merge by `## `
section. What this repo opts out of is listed in `skip` in `.claude/rt-kit.json`.

## Architecture

### Monorepo Structure

This is an Nx-managed monorepo using pnpm workspaces. The published packages live under
`projects/`, the applications under `apps/`, their libraries under `libs/`.

### Packages

- `projects/utils/` (`@rt-tools/utils`) — framework-free types and functions: sorting, comparison,
  type checking, array and object helpers.
- `projects/core/` (`@rt-tools/core`) — the Angular half: BEM directives (`rtBlock`, `rtElem`,
  `rtMod`), browser and IndexedDB storage services, pipes, validators, directives, tokens.
- `projects/store/` (`@rt-tools/store`) — signal-based stores (`BaseStoreService`,
  `BaseAsyncStoreService`).
- `projects/ui-kit-v2/` (`@rt-tools/ui-kit-v2`) — the component kit: selectors `rt-*`, its own
  design-token set, runtime services (theme, breakpoints, notification bus), an icon set under
  `src/assets/icons`, and eight-language labels in the `rtKit` namespace. See
  `projects/ui-kit-v2/README.md`.

### State Management Pattern

The library provides signal-based stores:

```typescript
// BaseStoreService - synchronous state management with message bus
abstract class BaseStoreService<STATE, MSG> {
    store: Signal<STATE>;
    dispatch(event: IAction<MSG>): void;
    onDispatch(msg: MSG): Observable<IAction<MSG>>;
    patchState(fn: (state: STATE) => STATE): void;
}

// BaseAsyncStoreService - extends with async loading states
```

### Build Configuration

- The Angular packages are built with ng-packagr (`projects/<package>/ng-package.json`)
- Output to `dist/<package>/`; the kit adds the ready-made token set by `pnpm run build:tokens-v2`

## Code Style Requirements

- **Explicit type annotations required** (enforced by ESLint `@typescript-eslint/typedef`)
- **Explicit function return types required** (`@typescript-eslint/explicit-function-return-type`)
- **Explicit member accessibility** (no implicit public on methods/properties)
- **Member ordering**: fields (private → protected → public), then constructor, then methods
- **Single quotes**, semicolons required
- **No console.log/debugger** in production code
- Template cyclomatic complexity limit: 8

## Testing

- Jest with jest-preset-angular
- Test files: `*.spec.ts` alongside source files
- Run single test: `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=<relative-path>`

## Using RtIconOutlinedDirective (`@rt-tools/core`)

1. Add Google Fonts link to index.html for Material Symbols
2. Configure MatIconRegistry in app.component to use 'material-symbols-outlined'
3. Apply directive to mat-icon elements
