# The findings of the review of the closed works of the epic RT-3869

The findings of the rules review of every closed task of the epic accumulate here and wait for the owner's
word. The file lies next to the plan of the epic — `docs/plans/tree-profile.md`. An ordered item names its
task, the rest is not ordered.

## RT-3942 — the review of 10 December 2026

1. **`git-guard-no-verify.sh` does not see a `;` without a space before it** — package, high. A push that
   lifts the check passes behind another command, and lawful calls are refused.
2. **`plan-drift` asks a line for every laid-out copy of the package** — package.
3. **`spec:next-id` answers 90009 because of a number in the archive** — tree.
4. **The pattern `git-workflow-merge` does not say from which branch the main one is merged** — package.
5. **The same pattern does not say how to take one side of a conflict** — package.
6. **The merge driver of the code graphs writes the JSON in one line** — tree.
7. **A script that only names the plan file is refused as one that writes it** — package.

## RT-3944 — the review of 10 December 2026

1. **The patterns `task-delivery-loop-ship` and `task-delivery-loop-run` do not fit the limit of the rules
   gate with its header** — tree, medium: the opening of a PR is refused once in every session. Proposed: the
   last paragraph of the first goes to the cold part of `task-delivery-loop`, and the second loses its closing
   reference.
2. **A confirmed finding in an engine file outside the approved plan was written off** — tree, medium. The
   list of the approval marks is read in `plan-drift.mjs` and belongs to `marks.mjs`. Proposed: the article
   of the loop sends such a finding to the remaining step and its own task.
3. **The guard of branch creation reads the command in the whole text of the call** — package,
   `hooks/git-guard-delivery.sh`, medium. A branch command inside a heredoc is refused, and
   `git -C <path> checkout -b` passes unjudged. Proposed: the heredocs are dropped, as the merge guard does,
   and the options of git before the verb are read.
4. **A suite that writes a laid-out file of its fixture by a relative path is refused whole** — tree,
   `agent-kit-source`, low. Proposed: an article that such a suite writes by the full path of the fixture.

## RT-3923 — the review of 11 December 2026

1. **`sync` judges the build fresh by file dates** — package, `src/lib/freshness.ts:staleBuild`, medium.
   After a branch switch git dates the resources anew, the nx cache restores `dist` with its old dates, and
   `sync` refuses an equal build: `azure-delivery` turned red on the epic branch with no edit. Proposed: the
   build writes the hashes of the resources, and the audit compares content.
2. **Three forms for the folder of a sourced file** — package, `hooks/decide.sh:139`, low. One bare
   `${BASH_SOURCE[0]%/*}` stays from before the task. Proposed: one form across the hooks and a bare-name
   scenario for every sourced file of `hooks/`.
3. **A full run prints neither its seconds nor its load** — package, `tests/run.sh`, medium. A run started
   at load 4.5 went 563 s: other sessions raised the load on the way. Proposed: the run prints its seconds,
   the load at its start and the highest load seen, and a run that reached the core count is no measurement,
   as the article of `check:kit-speed` says.
4. **Live texts still name archive records by address** — package, `checks/check-doc-paths.mjs` or
   `checks/archive-prune.mjs`, medium. Six plans in `docs/plans/` name records that the next pruning breaks.
   Proposed: a link into `docs/archive/` from outside is red while the record still lives.
5. **The pruning of the archive does not ask for the rule `archive-record`** — tree, `gate-map.sh`, low.
6. **Texts proposed for `agent-kit-source`** — tree, low: a time measurement runs alone and is judged by
   the highest load it saw; the folder of a sourced file is never a bare `${BASH_SOURCE[0]%/*}`; the build
   cache can make an equal build look stale after a branch switch.
