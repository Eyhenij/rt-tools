# Scenarios — the claims of a plan a command refutes

The scenarios of `spec.md` next to this file.

### SC-AK-2174 — a step check that runs a test suite by its exit code is a false claim

Given a plan whose step check runs a test suite — a suite path, `pnpm test`, `nx test`, `jest` or `vitest` — and expects `exit N`
When the claims of the plan are judged
Then the step is named with «a test run is expected by its count of passed tests». A check `grep -q … → exit 1` and a suite check by its count pass

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2175 — a budget below the lines of the file is a false claim

Given a plan whose Budget gives an existing file «up to N» and the file has more than N lines on the judged tree
When the claims of the plan are judged
Then the path is named with both numbers. «plus N», a new file and a file the row says «сокращается» («shrinks») pass

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2176 — a coupling «was» other than the count of the command is a false claim

Given a plan whose Coupling row names `<path>` outgoing W → M, and `check-coupling.mjs` counts other than W outgoing links on the judged tree
When the claims of the plan are judged
Then the path is named with both numbers. A new file counts 0, and a command that does not answer refuses

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2177 — a code file of the footprint without a coupling number is a false claim

Given a plan whose footprint row «Code (правится)» names a code file the coupling command reads
When the claims of the plan are judged
Then a file with no outgoing number in the Coupling row is named. A file the command does not read passes

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2178 — more new Modules paths than promised is a false claim

Given a plan whose Modules row names paths absent on the judged tree
When their count is above «new code files: N»
Then the plan is refused with the paths and N

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2179 — a false claim refuses the write, the window and the command

Given a plan with a false claim on the branch of its task
When it is written, when a window about it is asked while its mark does not hold, and when `plan-claims` runs
Then the write is refused by a text that starts with «the decision of the plan» or «the check of step», the window is refused before the proofs of the roles, and the command prints the claims and exits 1. A template still filled in and an approved plan are not judged at the write; the last edit of a template is

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2183 — a code file of the root in the footprint takes a coupling number

Given a plan whose row «Код (правится)» names `eslint.config.mjs`, and a Modules row whose description carries the bare name `plan-drift.mjs`
When the claims of the plan are judged
Then `eslint.config.mjs` without a number in the row Coupling is an error and with one passes; the bare name in Modules is no new path

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2188 — a taken number after «new:» refuses the write of the plan

Given a tree whose spec has the heading `### SC-AK-7`, and a plan whose row «Input» says `new: SC-AK-7…SC-AK-8`
When the claims of the plan are checked
Then the write is refused, and the refusal names `SC-AK-7` as a scenario of the tree. `SC-AK-8` alone passes

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2333 — a caller outside the footprint

Given a Modules row naming `src/a.mjs:run` and `src/a.mjs:stop`, an importing caller outside the footprint and one inside it, a TypeScript caller importing the module without its extension, a suite, a laid-out copy, and a file with its own `run`
When the plan is judged
Then the caller outside the footprint and the TypeScript caller are named, the rest are not; «вызовы не меняются» after `run` lifts it and does not lift `stop`

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2334 — a scenario number no text names

Given a spec naming SC-XX-1, 3, 9 and 06 and retiring SC-XX-4 in prose, an archive record naming SC-XX-5 and a task plan naming SC-XX-2. The plan names SC-XX-2, 3, 4, 5, 6, 10, 7[0-9], 8( and one inside a check
When the plan is judged
Then SC-XX-2, 5 and 6 are named, the rest are not

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2335 — `grep -c` over several files

Given nine step checks. Six are `grep -c` over two files, over a mask, with `-r`, `git grep -c`, one inside `bash -c` and `grep -c x a b | tail -1`. Three are `cat … | grep -c`, `grep -c -e x a.md` and `grep -c … | awk`
When the plan is judged
Then the first six are named with the form `cat … | grep -c`, the last three pass

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2541 — a recursive search over the root or `.claude` in a step check

Given step checks with `grep -r` over the root, without a path, over `.claude` or inside `bash -c`, and `rg -uu` or `rg --no-ignore` over `.claude`
When the plan is judged
Then each is named, and the refusal names `git grep` or a directory below the root
And `grep -r` below the root, `git grep` and `rg` over the root without hidden directories pass
And `grep -r -m 1 x` is not judged: a flag value before the pattern is read as the pattern, and a false refusal costs more than a miss

Covered: `projects/agent-kit/tests/plan-claims-steps.test.sh`.

### SC-AK-2542 — a step check passes a flag no code file of the tree names

Given a step check `node <script> --new` or `pnpm run <x> -- --new`, and no code file of the plan commit names `--new`
When the plan is judged
Then the flag is named, `--new=1` as `--new`, and the refusal names the form `grep -q -- '--new' <script> && <command>`
And that form passes, while a `grep` after the call guards nothing
And a flag of `git` in the same check does not hide a flag of the script
And the flags of node itself, of `node -e` and of `npm run` before `--` are not judged
And after `--` a flag is judged only where the package script runs `node <file>`
And a flag a setting of the tree names is known, and one only a text names is not

Covered: `projects/agent-kit/tests/plan-claims-steps.test.sh`.
