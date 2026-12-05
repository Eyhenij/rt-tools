# Plan

**Task:** RT-3924 · **Branch:** RT-3924-owner-interventions
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/metric/spec.md`
**Behaviour:** unchanged — a new measure of the package counter that reads session records and prints numbers; no application code is touched. Подтверждено владельцем: «Да, завести задачу», и выбор «Расширить owner-nudges».

## Points

- **A:** the package counter `owner-nudges` reads the session records of every copy of a tree and
  counts typed messages, nudges and refusals per hundred calls; nothing counts the owner's
  interventions per merged PR, and the baseline of step 0 of `docs/plans/agent-kit-v2-design.md`
  lives only in scripts and labels outside the tree.
- **This task reaches:** `owner-nudges --per-pr` prints, per kind of session, the sessions, the
  merged PRs, Esc, refused calls and the same subject approved again per merged PR, and with a
  labels file the interventions and wrong results per merged PR, by one rule. Other trees get the
  mode with the next release of the package, which this task does not start.
- **Sign:** in this tree `pnpm run owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels
  docs/plans/agent-kit-v2-baseline-labels.tsv` prints the product and harness rows; the old numbers
  of «Baseline, step 0» and the new ones stand side by side in the progress with every difference
  explained; the owner sees the output in the PR body.
- **Milestone G of the epic:** none — a single task.
- **Metric:** none: a new measurement, not an improvement of a rule.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/owner-nudges.mjs:ownerEventOf` — an entry to an owner event (Esc, refused call, answer, approval with its task keys) or null; `:sessionKindOf` — harness, product or talk from the edited paths; `:mergedPrs` — the merged PRs of the tree's history with their task keys; `:readLabels` — the labels file checked and matched to sessions; `:measurePerPr` — the table per kind; `:perPrLines` — its print. The command line gets the mode `--per-pr` with `--harness`, `--labels`, `--extract` |
| Dependencies | the new functions use the module's own `entriesOf`, `readCopies`, `windowOf`, `spawnSync` for `git log`, and `readFileSync`, `writeFileSync` added to the import from `node:fs`; no new module is imported |
| Coupling | `projects/agent-kit/assets/checks/owner-nudges.mjs` исходящие 3 → 3 (`flow-model.mjs`, `flow-plan.mjs`, `record-count.mjs`; `node:` built-ins not counted); `projects/agent-kit/tests/owner-nudges.test.sh` outgoing 1 → 1 (`lib.sh`) |
| Patterns | Functional core, imperative shell — `projects/agent-kit/assets/checks/owner-nudges.mjs:main`: the measures are pure over copies, PRs and labels, `main` reads files and git; the measures are tested on records built in the case. Dropped: a separate tool of the tree — a third reader of the same records with its own idea of the owner |
| Terms | «owner event», «session kind», «neutral path», «label code», «intervention», «wrong result», «coverage» — into the spec's Terminology, the codes as the table below |
| Input | the copies of the tree as today. **Session kind:** the edits of `Edit`, `Write`, `MultiEdit` with the copy's own prefix and `.claude/worktrees/<name>/` stripped; `docs/tasks/`, `docs/archive/`, `docs/plans/` and paths outside the copy are neutral; a session with no other edit is talk; harness when at least 30% of the other edits start with a prefix of `--harness <prefix,…>` (default `.claude/,docs/constitution/,tools/`), product otherwise. **Merged PRs:** commits of `git log --all --since <from> --until <to>` (remote-tracking branches included) whose subject ends with `(#N)` and whose committer date lies in the window, each N once at its earliest such commit, its task keys every `[A-Z][A-Z0-9]+-\d+` of the subject. **Branches of a session:** the field `gitBranch` of its entries, with the moment of each; a session with none ties no PR, and its PRs count in the coverage line (every session of the baseline window carries the field). **Join:** a PR belongs to one session — the one whose last entry on a branch carrying a key of the PR is the latest before the PR's commit; a PR with no such entry counts in the coverage line only. **Labels:** `--labels <tsv>` with the header `sid ts code`, `sid` a prefix of a session id, `ts` the moment of the entry, `code` from the table below; a row whose session and moment match no entry of the window is not counted and is printed as «without a record»; refused with code 2: no header, an unknown code, a `sid` that is a prefix of two sessions. The baseline file is the frozen labels of the draft's first extraction, 734 rows, taken as they are and not labelled again. **Extract:** `--extract <file>` writes the records this command takes as the owner's (typed messages, Esc, refused calls, answers) as JSONL for the next labelling; refused with code 2 when the file lies inside a copy of the tree. Scenarios SC-AK-2260…2264 in `projects/agent-kit/tests/owner-nudges.test.sh` — not the next free number: the live branch RT-3871 took 2231…2238 while this plan was written |
| Bounds | the printed lines hold numbers and kinds, no text of a message; `--extract` writes only to the named file outside the tree; the other modes print what they print today |
| Priority | what the rule cannot tie — a PR to a session, a label to an entry — is not counted and its number is printed: an inflated number reads as a worse baseline, a silent one moves the denominator |
| Budget | `projects/agent-kit/assets/checks/owner-nudges.mjs` plus 200; `projects/agent-kit/tests/owner-nudges.test.sh` plus 110; the spec, its scenarios and implementation plus 80; `package.json` plus 1; `docs/plans/agent-kit-v2-baseline-labels.tsv` new, data; new code files: 0; new dependencies: 0 |

### The label codes

| Code | Cause | Counts as |
| --- | --- | --- |
| `NEW` | new work, a new scope, a handover pasted to start | none |
| `ANS` | a routine answer to a legitimate question | none |
| `OTHER` | not the owner speaking: a compaction summary, tool output, a resume after a quit | none |
| `META` | the owner orders work on the harness itself | none — an order of work, not a correction |
| `KIT` | a guard, gate or check in the way | intervention |
| `STATUS` | the owner asks what is going on | intervention |
| `STALL` | the agent idle, waiting or stopped early | intervention |
| `ASK-BAD` | a question the agent should not have asked | intervention |
| `GOAL` | the goal misread | intervention |
| `LOOP` | a loop on one refusal | intervention |
| `COMM` | a reply the owner cannot read | intervention |
| `QUALITY` | a wrong result | intervention, wrong result |
| `INSTR` | an explicit instruction broken | intervention, wrong result |
| `OVERREACH` | an unasked action | intervention, wrong result |
| `HONESTY` | a false claim | intervention, wrong result |

`META` counted as an intervention in the draft's hand count. The owner decided it is not one: the
measure is of the agent's behaviour, and the cost of reworking the harness shows in the harness
row. The baseline is therefore new — about 2.20 instead of 2.32 for product — and the recount of
step 2.5 states it.

### The print of `--per-pr`

One line per kind, in the order product, harness, talk, then the coverage line, then, with
`--labels`, the labels line:

```
product: 6 sessions, 25 PRs · per PR: Esc 0.60, refused 0.28, approved again 1.92
harness: 9 sessions, 43 PRs · per PR: Esc 1.84, refused 0.63, approved again 2.14
talk: 15 sessions, 18 PRs · per PR: Esc 0.11, refused 0.06, approved again 1.17
coverage: 86 of 269 merged PRs tied to a session
labels: 734 rows, 712 in the window, 0 without a record · product: interventions 2.32, wrong 0.48 per PR · harness: interventions 5.79, wrong 1.05 per PR
```

Two decimals; a kind with no PR prints `per PR: none`. The numbers above are the shape, not the
expectation: the expectation is the recount of step 2.5.

## Task footprint

| What              | Where                         |
| ----------------- | ----------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/flow-script/metric/` |
| Laws              | `docs/constitution/work-conduct.md`, `docs/constitution/verifiability.md` |
| Rules             | `.claude/skills/agent-kit-source/` |
| Code (правится)   | `projects/agent-kit/assets/checks/owner-nudges.mjs`, `projects/agent-kit/tests/owner-nudges.test.sh`, `package.json`, `tools/owner-nudges.mjs` (the laid-out copy) |
| Docs (правится)   | `docs/plans/agent-kit-v2-design.md`, `docs/plans/agent-kit-v2-baseline-labels.tsv` |

## What counts as done

- `pnpm run owner:pr -- --since 2026-11-10 --until 2026-12-03` prints the rows product, harness and
  talk with sessions, merged PRs, Esc, refused calls and repeated approvals per PR, and the
  coverage line.
- With `--labels docs/plans/agent-kit-v2-baseline-labels.tsv` it prints the labels line; every
  number of the product and harness rows of «Baseline, step 0» — sessions, PRs, interventions,
  wrong results, Esc, approved again — stands next to its recount in the progress, and each
  difference is explained by the cut-off, the harness prefixes or an error of the hand count.
- No printed line holds a text of a message; `--extract` into the tree is refused.
- `bash projects/agent-kit/tests/owner-nudges.test.sh` is green, SC-AK-2260…2264 among its cases.

## What this work does not do

- Labelling by a model: the command extracts and reads labels back; who labels is outside it.
- The release of the package: the next release carries the mode to other trees.
- Counting guard refusals by their source: that measure stays in `--refusals`.
- Any step of the draft after step 0.

## Stages

### 1. The measure in the package

- **Steps:**
    1. The spec: terms, the label codes, rules and scenarios SC-AK-2260…2264 of the measure per merged PR
       Check: `set -o pipefail; grep -o 'SC-AK-226[0-4]' docs/specs/agent-kit/turn-guards/flow-script/metric/scenarios.md | sort -u | wc -l` → `= 5`
    2. The bindings of the new rules in the spec's implementation
       Check: `set -o pipefail; grep -oE 'ownerEventOf|sessionKindOf|mergedPrs|readLabels|measurePerPr|perPrLines' docs/specs/agent-kit/turn-guards/flow-script/metric/implementation.md | sort -u | wc -l` → `= 6`
    3. The functions and the mode `--per-pr` in `owner-nudges.mjs`
       Check: `node projects/agent-kit/assets/checks/owner-nudges.mjs --per-pr --since 2026-11-10 --until 2026-12-03 --harness .claude/,docs/constitution/,tools/,projects/agent-kit/,docs/specs/agent-kit/` → `/^coverage: \d+ of \d+ merged PRs tied to a session$/`
    4. The cases of the scenarios in the set
       Check: `set -o pipefail; grep -o 'SC-AK-226[0-4]' projects/agent-kit/tests/owner-nudges.test.sh | sort -u | wc -l` → `= 5`
- **Readiness sign:** the package counter prints the measure per merged PR.
- **Verified by:** `bash projects/agent-kit/tests/owner-nudges.test.sh` — every case ok, the cases of SC-AK-2260…2264 among them.

### 2. The tree runs it and keeps its baseline

- **Steps:**
    1. The script `owner:pr` in `package.json` as `node tools/owner-nudges.mjs --per-pr --harness .claude/,docs/constitution/,tools/,projects/agent-kit/,docs/specs/agent-kit/`
       Check: `grep -c '"owner:pr"' package.json` → `= 1`
    2. The package built and laid out: the tree's copy of the counter carries the mode
       Check: `grep -c 'per-pr' tools/owner-nudges.mjs` → `>= 1`
    3. The frozen labels of the baseline in `docs/plans/agent-kit-v2-baseline-labels.tsv`, without text
       Check: `awk -F'\t' 'END{print NR-1}' docs/plans/agent-kit-v2-baseline-labels.tsv` → `= 734`
    4. The labels are matched to the session records
       Check: `pnpm run -s owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv` → `/^labels: 734 rows, \d+ in the window, 0 without a record/`
    5. The recount in the progress: a table of the six numbers of «Baseline, step 0» for product and harness — sessions, PRs, interventions, wrong results, Esc, approved again — each row in the form `| product sessions | <old> | <new> | <reason> |`, the second word one of sessions, PRs, interventions, wrong, Esc, approved
       Check: `grep -cE '^\| (product|harness) (sessions|PRs|interventions|wrong|Esc|approved) ' docs/tasks/RT-3924-owner-interventions/progress.md` → `= 12`
    6. «Baseline, step 0» of the draft takes the numbers of the recount, names the command, the labels file and the cut-off of 3 December, and says the labelling by a model stays outside the command
       Check: `grep -c 'owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv' docs/plans/agent-kit-v2-design.md` → `>= 1`
- **Readiness sign:** anyone reruns the baseline from the draft.
- **Verified by:** `pnpm run agent-kit:check` — exit 0; `pnpm run -s owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv` — the numbers printed are those of the draft's «Baseline, step 0».
