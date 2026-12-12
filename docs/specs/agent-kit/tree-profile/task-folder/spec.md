# The task folder in the working copy

**Status:** in force · **Revision:** 10 December 2026 · **Scenario prefix:** `SC-AK`
**Depends on:** `tree-profile` (the field `flow.taskFolder`), `turn-guards/flow-script`, `push-ready`
**Laws:** `work-conduct`, `delivery`
**Procedures:** none

How the task flow runs in a tree whose task folder `docs/tasks/<branch>/` lives only in the working
copy: it is never committed and never pushed. The agreement gives the value `"workcopy"` of the field
`flow.taskFolder` its behaviour; the field itself, its default and the refusal of an unknown value are
in the spec of the tree profile.

## Why

Some trees keep the task folder out of git: the grill, the plan and the progress are the executor's
working notes and never reach the server. Today the package assumes the opposite. The engine finds the
task, the plan and the taken-apart folder by the commits that added or removed them. The plan approval
names the commit of the plan. The guards ask to commit the folder and to add an archive record before a
PR. The work queue audit writes a line on every task whose folder lies outside the index. Such a tree
gets a red engine and a refusal on the first task, and its session writes overrides that drift from the
package.

The owner asked the package to work in such a tree as installed, without overrides.

## Terminology

| Term | What it is |
| --- | --- |
| folder in history | `flow.taskFolder: "history"` or the field absent: the folder travels in the branch by commits, as today |
| folder in the working copy | `flow.taskFolder: "workcopy"`: the folder lies on disk only; git may ignore it or leave it untracked |
| frozen copy | the approved plan, the grill and every file of the folder that is no `.md`, kept as they were at the approval |
| approval head | the head commit of the branch when the first approval mark of the plan is written; often the base commit |
| after the approval head | the commits `<approval head>..HEAD` |
| folder taken apart | the folder is gone from disk and the done progress is met by the green marks |
| folder lost | the folder is gone from disk while the done progress is not met |

### What it is called in the interface

| In the agreement | In the config |
| --- | --- |
| folder in history | `flow.taskFolder: "history"` (default) |
| folder in the working copy | `flow.taskFolder: "workcopy"` |

## Rules

Every rule below except the first is about a tree with `flow.taskFolder: "workcopy"`.

- **A tree with the folder in history keeps the behaviour of today exactly.** The engine, the approval,
  the step marks, the guards and the queue audit read the history as before, and their suites pass
  without a changed expectation. The value `"workcopy"` must not move a tree that never asked for it.
  SC-AK-2120.
- **The work goes from the grill to a PR without a single commit under the folder.** No state of the
  engine, no guard and no check names a commit of the folder as the move. SC-AK-2075.
- **The package writes no ignore file for the task folder.** Neither `.gitignore` nor `info/exclude` is
  created or edited for the task directory by the layout or by any command: the tree keeps the folder
  out of git by its own means. The owner decided so. The ignore file the package keeps inside its own
  directory of observations and its lines about the binary in `.gitignore` are not about the task folder
  and stay. Over the whole scenario of the sample tree `.gitignore` gains no line about the task
  directory, and the fingerprint of `info/exclude` stays the same. SC-AK-2145.
- **The task is taken when the folder of the branch lies on disk and the card left the first column.**
  The commit that added the folder is not asked. Once met, the exit is kept for the life of the branch,
  as today. SC-AK-2121.

### The approval

- **The approved plan is known by fingerprints, not by a commit.** `plan-red` reads the plan from disk.
  The approval mark carries the fingerprint of every frozen file and the approval head. The frozen copy
  lies inside the marks directory at `rt-kit/approval/<branch>/`, the branch name whole with its slash.
  Only the engine writes it, as it alone writes the marks today. SC-AK-2122.
- **The roles are waited for as today.** An answer with no calls of the roles the plan names before it
  writes no mark, and the refusal names the roles. The owner decided so: the critics always read the
  plan. SC-AK-2144.
- **The plan of a window, of a reading and of the run is the text on disk.** `plan-read`, `plan-run`,
  `plan-window` and the hook of the window take it from there, and the task key from the branch form of
  the tree. The window stands after the readings and the red run, as in a tree with the folder in
  history; no refusal asks for a commit of the plan. SC-AK-2700, SC-AK-2701, SC-AK-2702, SC-AK-2703.
- **An edit of the plan on disk takes the approval off.** The mark holds the fingerprint of the plan text;
  the same text put back brings the approval back, and a folder off the disk is held by the frozen copy.
  SC-AK-2704, SC-AK-2705.
- **The native binary judges such a tree as the engine does.** It reads the base, the branch form and the
  place of the folder from the same config. SC-AK-2703, SC-AK-2704.
- **A mark holds only while its approval head is an ancestor of HEAD, and its copy matches its
  fingerprints.** A rebase that drops the approval head withdraws the approval. A new mark of the branch
  keeps the approval head of the mark it replaces while that head is an ancestor. SC-AK-2639.
- **The checks of `plan-red` run on the approval head.** In place when no tracked file differs from it,
  otherwise in a detached worktree of that commit, as today for the plan commit. The frozen files that
  are no `.md` are copied into that worktree before the checks run. SC-AK-2122.
- **The time of the answer is judged as today: only when the roles are lifted.** Today the answer must
  then be later than the commit of the plan. Here it must be later than the last write of the plan file,
  the larger of its modification and change times. A later write refuses the mark; a rewrite with the
  same text asks the answer again. The time can only refuse, never grant. SC-AK-2624.

### Reading the folder

- **After the approval the frozen copy is the plan.** Its readers are the measures of the approval, the
  progress, the footprint and the design, the command `step`, the rerun before a PR, the draft line of a
  PR, the guard of the progress marks and the guard of the protected paths. SC-AK-2122.
- **Once the folder is taken apart, every measure that read a file of the folder reads the frozen
  copy.** The grill, the agreement line, the `proposed/` path of the footprint and the plan are read from
  it; the exits they met stay met. SC-AK-2626.
- **A step is refused while the plan or a file of the folder that is no `.md` differs from the frozen
  copy.** The grill grows, as in a tree with the folder in history. SC-AK-2123.
- **The footprint counts the commits after the approval head.** A commit before the approval does not
  count, as a commit before the plan commit does not count today. SC-AK-2625.
- **The progress is read from disk, and its measures stay met after the folder is taken apart.** The
  mirrored and the done progress read the progress on disk; once met they are kept for the life of the
  branch. Without the folder the done progress is judged by the green marks of every step of the frozen
  copy. SC-AK-2626.
- **The coupling check before a push reads the approved plan from the frozen copy.** The growth the
  plan named is the growth of the frozen plan; the later names are the decisions of the progress on
  disk and the texts of the own commits. A removed folder does not make every growth unnamed. The
  growth is counted from the approval head itself, not from its parent: its own code stood before the
  plan. SC-AK-2640.
- **A task merged into an epic branch is judged by its frozen plan.** The first task key in
  the subject of the merge names the task; a later key and the body name nothing. The mark of its
  branch, the copy and the approval head on the task side must hold; a merge with none or with two such
  branches is refused, and the refusal names the cause. A line «Файл добавлен» in the text of a task
  commit adds its file, as a line of the progress does in a tree with the folder in history; a line that
  stands only in the progress on disk is refused at the push of the task branch. SC-AK-2708, SC-AK-2709, SC-AK-2710, SC-AK-2711.
- **The files of a branch are counted from the base the tree profile names.** A file of that base is no
  file of the task, and the base itself is judged by no plan. SC-AK-2712.
- **The draft line a PR is judged by is read from the frozen copy.** An unmerged directory under
  `proposed/` the plan named refuses a PR into the main branch, as today. SC-AK-2641.
- **The stage command measures the steps by the frozen copy.** It does not ask for the plan in HEAD;
  it refuses only when the folder is gone from disk. SC-AK-2642.
- **The forecast reads the plan of a branch from its frozen copy, and the moment its folder was taken
  apart from the mark the engine writes when the folder measure is first met.** SC-AK-2643.
- **The decisions of the progress are read for the design from disk while the folder lies there.** After
  it is taken apart the texts of the branch's own commits lift a design finding, as today. SC-AK-2626.

### Taking apart and handing

- **The folder is taken apart by its removal from disk; no archive record is written.** It counts as
  taken apart only when the done progress is met by the green marks. Nothing from the folder reaches
  the history. The PR is made from the task and the changes of the branch; the package asks nothing of
  its body beyond what it asks today. The owner decided so. SC-AK-2627.
- **A folder gone before the done progress is lost, not taken apart.** The engine stays at the state of
  the stages, and the session start names the move: the engine command `restore`.
  SC-AK-2634.
- **The work is handed when the folder is taken apart, the head of the branch is on the server, the PR
  has a reviewer and the card left the work column.** The commit that took the folder apart is not
  asked. SC-AK-2627.
- **Where a move today reverts the commit that took the folder apart, here it copies the frozen copy
  back to disk.** The move names the engine command `restore`, which writes the copy back itself, and a
  progress whose steps are those of the frozen plan, marked done where a green mark lies: the
  marks directory is written only by the engine, and a shell copy out of it is refused by the guard of
  the marks. This holds for the step command, the verdict of the engine, the rerun before a PR and the
  session start. SC-AK-2634.

### The guards

- **The guard of the course of work never asks to commit the folder.** The fact "the folder is
  committed" holds `yes`, so the facts of the agreement are asked as today. Once the folder is taken
  apart the guard is silent, as for a folder taken apart today. SC-AK-2628, SC-AK-2633.
- **A PR is refused while the task folder lies on disk, and no archive record is demanded.** The folder
  judged is the folder of the branch the command names, on the disk of the copy that runs it. The opening
  of a PR, the leave of draft and a merge by command refuse while it lies there; the move is its removal.
  SC-AK-2629.
- **A branch whose commit ever added a file under the folder is refused before the push and at the PR.**
  This holds when HEAD holds the folder or `git log <base>..HEAD --diff-filter=A -- <folder>` is not
  empty, even after a later commit removed it. The move is to drop that commit from the branch. No guard
  at the commit is added. SC-AK-2637.
- **The check before a push judges the folder on disk and the frozen copy, not the history.**
  Where the frozen copy is absent, as in the pipeline, a check that needs the plan says the plan is
  absent and does not refuse, as the coupling check does today without a task directory. A folder taken
  off the disk before every step of the frozen plan is green is named lost, with the command `restore`.
  SC-AK-2148.
- **The session-closing command does not stop on the task folders.** Its check of an unclean copy
  leaves out every folder under the task directory, as the push marks do. SC-AK-2638.
- **The push marks and the sign of the copy do not count any folder under the task directory.** The
  folder of the branch, the folder of a set-aside task and a draft folder stay on disk across a
  checkout; untracked, they otherwise make the copy unclean for every mark, and their edits change the
  sign. The template of the task folder is tracked and counts as before. SC-AK-2638.
- **The delivery refusals about the folder come from rows of the decision table of their own.** In such
  a tree the fact of the folder in the branch holds `no` and the fact of a gained archive record holds
  `yes`, so no row asks for an archive record or a commit of the folder. Two new facts answer instead:
  the folder lies on disk, with the move to remove it, and a commit of the branch added a file under
  it, with the move to drop that commit. The rows of today whose move is the opening of a PR get the
  lawful `no` of both new facts in their condition, as rows got a new fact before, and nothing else
  of them changes: otherwise the walk of the table names them as denied by the new rows. SC-AK-2629,
  SC-AK-2637.
- **A `git clean` that reaches a file under the task directory is refused by a text that names the
  exclusion, never a commit.** With `-x` or `-X` it reaches the ignored files of the folders, without
  them the untracked ones of a tree that does not ignore them; the files are read from git, and no
  ignore file is written. The flags are recognised in any combined spelling, `-xdf`, `-dxf`, `-fdX`
  among them. The move is the same call with `-e <task directory>`, which the guard lets through. The
  text of today, «commit or stash them by name first», is not given in such a tree: a commit of the
  folder is what the tree forbids, and a stash takes the folder off the disk. SC-AK-2636.
- **The night command does not stop on the task folders.** Its check of uncommitted work leaves out
  every folder under the task directory, as the session-closing command does. SC-AK-2638.
- **The session start tells a taken-apart folder from a lost one by the done progress.** A taken-apart
  folder reads as work closing. A lost one names the move to restore the frozen copy. A missing folder
  without an approval mark reads as work that went past the rule. The history of the branch is not
  asked. SC-AK-2630, SC-AK-2634.
- **The rerun before a PR measures every step of the frozen copy by the check its green mark was
  measured by.** The step mark carries that check, so a check the owner replaced survives the removal of
  the progress. The frozen files that are no `.md` are put back on disk for the run and removed after
  it, under the record of a live run the engine keeps today. A run cut short leaves the record; the next
  start of the engine removes only the files of that record that still match their fingerprints, and
  never a file a person wrote there after the run. Nothing is restored from the history. SC-AK-2631,
  SC-AK-2635.
- **The work queue audit writes no line about a folder outside the index or outside the branch.** Both
  lines ask for a commit the tree forbids. SC-AK-2632.

### The texts

- **The texts of the rules that say the folder is committed carry a variant for the folder in the
  working copy.** The rules `task-flow-plan`, `task-flow-handover`, `turn-conduct`, `task-flow`, the
  patterns `task-flow-archive`, `task-flow-close`, `autonomous-work-run`, the cold parts of `task-flow`,
  `task-flow-archive`, `task-flow-close`, `task-flow-handoff`, the templates of the plan and the grill and
  the comment of the hook of the turn entry name both forms. So do the pattern and the cold part of
  `task-flow-start`, the cold parts of `task-flow` and `task-flow-resume`, the cold part of
  `git-workflow` for Azure DevOps and the glossary entry «Task folder». Every sentence of the package
  texts that says the plan, the agreement or the folder is committed, or that the folder is taken apart
  by a commit, names the variant of such a tree next to it, in the same paragraph. The handover in the
  progress, the comment of the defaults about it, the pattern of the decision in the plan, the PR body
  patterns, the comment of the handover hook and the description of the field `flow.taskFolder` in the
  package config are among them. That description also says the template of the task folder stays
  tracked: the layout check of a fresh copy plans to create an absent template. The table of states the engine writes into
  the rule `task-flow` and the turn map of the defaults print the action of `разбор-кончился` in both
  forms. They say where the folder goes by a
  commit and where it is taken apart by removal, where the progress survives the move to another machine
  and where it does not. A session of such a tree otherwise follows the text and commits the folder. The
  mandatory action of the state `разбор-кончился` that the engine prints names the removal from disk
  there, not the last commit.

## What is out of scope

- The PR of an epic in a tree with the folder in the working copy: the guard of the epic delivery reads
  the task folders of the head and finds none there. The merges of its tasks are judged; the opening of
  that PR is a known limit until a tree asks for it.
- The plan of a task merged on another machine: its frozen copy is not there, so the merge is refused.
- The decisions along the way and the replaced checks of steps not yet done do not survive a lost
  folder: `restore` writes the progress from the frozen plan and the green marks only.
- Delivery on Azure DevOps: the delivery guards on `az repos pr`, the move of a work item, pipeline
  runs — RT-3871.
- The move of unfinished work to another machine. The progress outside the history does not travel
  with the branch; that is a property of the chosen kind of tree, not a defect.
- A second working copy on the same branch. It sees the approval mark and the frozen copy, but not the
  folder: the progress it reads is its own or none. A known limit.
- The ignore files of the tree: `.gitignore` and `info/exclude` are the tree's own.
- The archive record command of this tree: a tree with the folder in the working copy does not call it.
- The law `work-conduct`: it requires no commit of the folder and is not edited.

## Contract

The surface is the value `"workcopy"` of `flow.taskFolder` in `.claude/rt-kit.json`; the field and its
refusal of an unknown value belong to the spec of the tree profile. The engine commands `plan-red`,
`step`, `measure` and the rerun keep their names and outputs; the moves they and the guards name change
by the value of the field.

### Refusal codes

Not applicable: no agent call answers with a code. The guards refuse with their texts, and the move of
a refusal about the folder in such a tree is its removal from disk, a copy back from the frozen copy, or
dropping a commit that added the folder.

## Data

The approval mark lies where it lies today, `rt-kit/approval/<branch>.json` under the common directory
of git. In a tree with the folder in the working copy it carries the fingerprint of every frozen file and
the approval head instead of the commit of the plan; the answer, the place of the answer and the red
output of every step stay. The frozen copy lies at `rt-kit/approval/<branch>/` next to it, written by
`plan-red` together with the mark. A frozen copy without a mark, or a mark without its copy, reads as no
approval. The copy lives as long as the mark: nothing removes approval marks today, and this work adds
no removal.

A step mark carries the check it was measured by, so the rerun can measure it without the progress.

## Screens and states

Not applicable.

## Cross-cutting requirements

### Locales

Not applicable.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Two working copies of one tree on one branch see one approval mark and one frozen copy: the common
directory of git is shared, as for every mark of the engine today. The folder itself lies in one working
copy only.

## Decisions

- **The checks that need the approved plan read the frozen copy on the machine, and the pipeline
  without it does not refuse.** The law of delivery asks the check before a push to judge the content of
  the repository, not the state of the machine. In such a tree the owner keeps the plan out of the
  repository, so no content of the repository holds it: the frozen copy is the plan itself, not a
  leftover of the machine. A check without it names the absence and passes, so the pipeline and the
  machine never disagree by a refusal. Rejected: a commit of the plan for the pipeline — the commit the
  tree forbids.
- **The approved plan is known by the fingerprints and the frozen copy, not by a commit.** There is no
  commit of the plan in such a tree, and the folder is removed before the PR, so the plan the steps are
  measured by must survive outside it. Rejected: a commit of the plan into a temporary branch — that is
  the commit the tree forbids.
- **A taken-apart folder is read from disk and the green marks.** Rejected: an empty marker commit — a
  trace in the history without content.
- **The package does not touch the ignore files.** The owner's word. The discard guard reads the ignore
  state from git instead of writing it.

## Open questions

None.

## History of changes

- 2026-12-03 — proposed.
- 2026-12-03 — revised after the spec review: the approval head and its lifetime, the frozen copy
  inside the marks directory, the lost folder, the rerun by the checks of the marks, the push and discard
  guards.
- 2026-12-03 — revised after the plan review: the coupling check, the draft line of a PR, the stage
  command and the forecast read the frozen copy; the list of texts names the night pattern, the cold
  parts and the templates.
- 2026-12-03 — revised after the second plan review: the engine command `restore`, the run cut short,
  the rows of the decision table, all task folders outside the push marks, the coupling base at the
  approval head, every text of the package that says the folder is committed.
- 2026-12-03 — revised after the fifth plan review: the roles are waited for in this kind of tree, the
  ignore files are measured over the sample run, the frozen copy lives as long as its mark.
- 2026-12-03 — revised after the reading of those fixes: the package asks nothing new of the PR body,
  the owner's word; the link of the PR on the card and the Azure DevOps form of the delivery refusals
  go to RT-3871 by lines of the epic plan; the rows of PR opening get only the lawful value of the new
  facts. The rule of a branch created again under the same name is dropped as not asked for. The
  numbers SC-AK-2146 and SC-AK-2147 stay empty.
- 2026-12-03 — revised after the third and fourth plan reviews: the pipeline without the frozen copy,
  the session-closing and night commands, the quote of the owner in the PR body, `git clean` with the
  exclusion, `restore` writes the progress, `step` on a lost folder, the tree with epics out of scope.
- 2026-12-03 — in force: the agreement of RT-3870 merged as a subdomain of the tree profile; the
  scenarios and the binding lie next to it. The sample run found that a folder in the working copy
  keeps no earlier progress, and the mirrored progress takes the progress with every step done.
- 2026-12-10 — RT-3942: the approval of a plan on disk follows the approval by the text of the plan. An
  edit of the plan takes it off, the grill grows, the window stands last, the binary knows the tree.
  The scenarios SC-AK-2124…2143 moved to SC-AK-2624…2643: their numbers were taken by the main branch.
- 2026-12-10 — RT-3944: an epic branch judges a merged task by its frozen plan, and the base of a branch
  comes from the tree profile.
