# Binding — the task folder in the working copy

The agreement is proposed: the code is not written, and the places below are the files the work is
expected to edit, not anchors. The binding with symbols is written when the agreement merges into the
spec of the tree profile.

- **A tree with the folder in history keeps the behaviour of today exactly.** — every file below keeps
  its branch for `"history"`; the profile is read by `projects/agent-kit/assets/checks/flow-profile.mjs`;
  scenario `SC-AK-2120`
- **The work goes from the grill to a PR without a single commit under the folder.** — the sample tree
  run of `projects/agent-kit/tests/task-folder-workcopy.test.sh`; scenario `SC-AK-2075`
- **The session-closing command does not stop on the task folders.** — `projects/agent-kit/assets/commands/next-session.md`;
  scenario `SC-AK-2138`
- **The coupling check before a push reads the approved plan from the frozen copy.** —
  `projects/agent-kit/assets/checks/coupling-read.mjs`, `projects/agent-kit/assets/checks/check-coupling.mjs`,
  `projects/agent-kit/assets/task-flow/source/coupling.mjs`; scenario `SC-AK-2140`
- **The delivery refusals about the folder come from rows of the decision table of their own.** —
  `projects/agent-kit/assets/checks/decision-table.json`, `projects/agent-kit/assets/hooks/git-guard-delivery-folder.sh`;
  scenarios `SC-AK-2129`, `SC-AK-2137`
- **The draft line a PR is judged by is read from the frozen copy.** —
  `projects/agent-kit/assets/hooks/git-guard-delivery-folder.sh`; scenario `SC-AK-2141`
- **The stage command measures the steps by the frozen copy.** — `projects/agent-kit/assets/checks/flow-stage.mjs`;
  scenario `SC-AK-2142`
- **The forecast reads the plan of a branch from its frozen copy, and the moment its folder was taken
  apart from the mark the engine writes when the folder measure is first met.** —
  `projects/agent-kit/assets/checks/flow-forecast.mjs`, `projects/agent-kit/assets/task-flow/measure/folder.mjs`; scenario `SC-AK-2143`
- **The package writes no ignore file for the task folder.** — held by absence: no file of the package
  writes one for the task directory; no scenario, a check of absence measures nothing
- **The task is taken when the folder of the branch lies on disk and the card left the first column.** —
  `projects/agent-kit/assets/task-flow/measure/task.mjs`; scenario `SC-AK-2121`
- **The approved plan is known by fingerprints, not by a commit.** — `projects/agent-kit/assets/checks/flow-plan.mjs`,
  `projects/agent-kit/assets/task-flow/source/marks.mjs`, `projects/agent-kit/assets/task-flow/source/records.mjs`; the marks directory is protected by
  `projects/agent-kit/assets/checks/flow-guard.mjs`; scenario `SC-AK-2122`
- **A mark holds only while its approval head is an ancestor of HEAD, and its copy matches its
  fingerprints.** — `projects/agent-kit/assets/task-flow/source/records.mjs`, `projects/agent-kit/assets/checks/flow-plan.mjs`; scenario `SC-AK-2139`
- **The checks of `plan-red` run on the approval head.** — `projects/agent-kit/assets/checks/flow-plan.mjs`; scenario
  `SC-AK-2122`
- **The time of the answer is judged as today: only when the roles are lifted.** —
  `projects/agent-kit/assets/checks/flow-plan.mjs`; scenario `SC-AK-2124`
- **After the approval the frozen copy is the plan.** — `projects/agent-kit/assets/task-flow/measure/plan.mjs`,
  `projects/agent-kit/assets/task-flow/measure/progress.mjs`, `projects/agent-kit/assets/task-flow/measure/footprint.mjs`, `projects/agent-kit/assets/task-flow/measure/design.mjs`,
  `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/flow-guard-run.mjs`, `projects/agent-kit/assets/checks/flow-guard.mjs`,
  `projects/agent-kit/assets/hooks/git-guard-delivery-folder.sh`; scenario `SC-AK-2122`
- **Once the folder is taken apart, every measure that read a file of the folder reads the frozen
  copy.** — `projects/agent-kit/assets/task-flow/measure/grill.mjs`, `projects/agent-kit/assets/task-flow/measure/agreement.mjs`,
  `projects/agent-kit/assets/task-flow/measure/footprint.mjs`, `projects/agent-kit/assets/task-flow/measure/plan.mjs`; scenario `SC-AK-2126`
- **A step is refused while the plan, the grill or a file of the folder that is no `.md` differs from
  the frozen copy.** — `projects/agent-kit/assets/checks/flow-step.mjs`; scenario `SC-AK-2123`
- **The footprint counts the commits after the approval head.** — `projects/agent-kit/assets/task-flow/measure/footprint.mjs`;
  scenario `SC-AK-2125`
- **The progress is read from disk, and its measures stay met after the folder is taken apart.** —
  `projects/agent-kit/assets/task-flow/measure/progress.mjs`, `projects/agent-kit/assets/checks/flow-step.mjs`; scenario `SC-AK-2126`
- **The decisions of the progress are read for the design from disk while the folder lies there.** —
  `projects/agent-kit/assets/task-flow/measure/design.mjs`; scenario `SC-AK-2126`
- **The folder is taken apart by its removal from disk; no archive record is written.** —
  `projects/agent-kit/assets/task-flow/measure/folder.mjs`; scenario `SC-AK-2127`; the quote of the owner's request in
  the PR body is held by the PR body patterns `projects/agent-kit/assets/patterns/git-workflow-pr-body.github.md` and their
  variants for the other hosts, **not checked by anything**
- **A folder gone before the done progress is lost, not taken apart.** — `projects/agent-kit/assets/task-flow/measure/folder.mjs`,
  `projects/agent-kit/assets/hooks/task-context-load.sh`; scenario `SC-AK-2134`
- **The work is handed when the folder is taken apart, the head of the branch is on the server, the PR
  has a reviewer and the card left the work column.** — `projects/agent-kit/assets/task-flow/measure/pr.mjs`; scenario
  `SC-AK-2127`
- **Where a move today reverts the commit that took the folder apart, here it copies the frozen copy
  back to disk.** — `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/flow-verdict.mjs`,
  `projects/agent-kit/assets/hooks/git-guard-delivery-rerun.sh`, `projects/agent-kit/assets/hooks/task-context-load.sh`,
  the command `restore` of `projects/agent-kit/assets/checks/task-flow-script.mjs`; scenario `SC-AK-2134`
- **The guard of the course of work never asks to commit the folder.** — `projects/agent-kit/assets/hooks/facts-flow.sh`,
  `projects/agent-kit/assets/hooks/task-flow-guard.sh`; scenarios `SC-AK-2128`, `SC-AK-2133`
- **A PR is refused while the task folder lies on disk, and no archive record is demanded.** —
  `projects/agent-kit/assets/hooks/git-guard-delivery-folder.sh`; scenario `SC-AK-2129`
- **A branch whose commit ever added a file under the folder is refused before the push and at the PR.**
  — `projects/agent-kit/assets/hooks/git-guard-push-ready.sh`, `projects/agent-kit/assets/hooks/git-guard-delivery-folder.sh`; scenario `SC-AK-2137`
- **The check before a push judges the folder on disk and the frozen copy, not the history.** —
  `projects/agent-kit/assets/hooks/git-guard-push-ready.sh`, `projects/agent-kit/assets/checks/flow-ready.mjs`,
  `projects/agent-kit/assets/checks/check-coupling.mjs`; scenarios `SC-AK-2137`, `SC-AK-2140`
- **The push marks and the sign of the copy do not count any folder under the task directory.** —
  `projects/agent-kit/assets/hooks/git-guard-push-marks.sh`, `projects/agent-kit/assets/hooks/metric-marks.sh`; scenario `SC-AK-2138`
- **A `git clean` that reaches a file under the task directory is refused by a text that names the
  exclusion, never a commit.** — `projects/agent-kit/assets/hooks/git-guard-discard.sh`,
  `projects/agent-kit/assets/checks/decision-table.json`; scenario `SC-AK-2136`
- **The night command does not stop on the task folders.** — `projects/agent-kit/assets/commands/night.md`;
  scenario `SC-AK-2138`
- **The session start tells a taken-apart folder from a lost one by the done progress.** —
  `projects/agent-kit/assets/hooks/task-context-load.sh`; scenarios `SC-AK-2130`, `SC-AK-2134`
- **The rerun before a PR measures every step of the frozen copy by the check its green mark was
  measured by.** — `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/hooks/git-guard-delivery-rerun.sh`,
  `projects/agent-kit/assets/task-flow/source/git.mjs`, `projects/agent-kit/assets/task-flow/source/frozen.mjs`; scenarios
  `SC-AK-2131`, `SC-AK-2135`
- **The work queue audit writes no line about a folder outside the index or outside the branch.** —
  `projects/agent-kit/assets/checks/board-folders.mjs`; scenario `SC-AK-2132`
- **The texts of the rules that say the folder is committed carry a variant for the folder in the
  working copy.** — `projects/agent-kit/assets/rules/task-flow-plan.md`, `projects/agent-kit/assets/rules/task-flow-handover.md`,
  `projects/agent-kit/assets/rules/turn-conduct.md`, `projects/agent-kit/assets/rules/task-flow.md`, `projects/agent-kit/assets/patterns/task-flow-archive.md`,
  `projects/agent-kit/assets/patterns/task-flow-close.md`, `projects/agent-kit/assets/patterns/autonomous-work-run.md`,
  `projects/agent-kit/assets/pitfalls/task-flow.2.md`, `projects/agent-kit/assets/pitfalls/task-flow-archive.md`,
  `projects/agent-kit/assets/pitfalls/task-flow-close.md`, `projects/agent-kit/assets/pitfalls/task-flow-handoff.md`,
  `projects/agent-kit/assets/samples/tasks/_template/plan.md`, `projects/agent-kit/assets/samples/tasks/_template/grill.md`,
  `projects/agent-kit/assets/hooks/turn-entry-load.sh`, `projects/agent-kit/assets/patterns/task-flow-start.md`,
  `projects/agent-kit/assets/pitfalls/task-flow-start.md`, `projects/agent-kit/assets/pitfalls/task-flow.md`,
  `projects/agent-kit/assets/pitfalls/task-flow-resume.md`, `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md`,
  the entry «Task folder» of `projects/agent-kit/assets/docs/GLOSSARY.md`, `projects/agent-kit/assets/defaults/turn-map.md`,
  `projects/agent-kit/assets/defaults/project.sh`, `projects/agent-kit/assets/patterns/code-design-choose.md`,
  `projects/agent-kit/CONFIG.md` (it also says the template of the task folder stays tracked), the comment of
  `projects/agent-kit/assets/hooks/handoff-write.sh`, the PR body patterns,
  the table of states written by `projects/agent-kit/assets/checks/flow-sync.mjs`, the state action in `projects/agent-kit/assets/task-flow/flow.js`; no
  scenario, the texts are read by the review
