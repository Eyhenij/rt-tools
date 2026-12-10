# Scenarios — the task folder in the working copy

The numbers continue the numbering of the package. SC-AK-2075 was issued by the spec of the tree
profile for this agreement. SC-AK-2120 was the first free one by `pnpm run spec:next-id AK`, and the
rest follow it; the command reads branches, not this unsaved folder, and is asked again before the
first commit of the agreement.

### SC-AK-2075 — a tree with the folder in the working copy passes the scenario

Given a tree with `flow.taskFolder: "workcopy"` whose task folder is outside git and no file of its
own besides the config
When the work goes from the grill to a PR
Then the engine measures every state of the task in order, no commit of the branch touches the folder,
no guard names a commit of the folder, and every exit up to the handed PR is met once the folder is
removed from disk and the PR has a reviewer

### SC-AK-2120 — a tree with the folder in history is unchanged

Given a tree with `flow.taskFolder: "history"`, and a second one without the field, whose task folder
lies on disk and was never committed
When a code file is edited and the engine measures the task
Then the guard of the course of work names the commit of the folder as the move, and the task is not
taken

Given the same trees and a branch that committed the folder and later removed it without an archive
record
When a PR is opened
Then the opening is refused for the missing archive record

### SC-AK-2121 — the task is taken by the folder on disk

Given a tree with the folder in the working copy, a task branch, its folder on disk and outside the
index, and the card out of the first column
When the engine measures the task
Then the task is taken; after the folder is removed from disk the task stays taken

### SC-AK-2122 — the plan is approved by its fingerprints

Given a tree with the folder in the working copy, a plan and a script on disk with red checks, the role
calls and the owner's «Одобряю» after them
When `plan-red` runs and later the plan on disk is edited
Then the approval mark names the fingerprint of every frozen file and the approval head, the frozen
copy lies at `rt-kit/approval/<branch>/`, the checks ran on the approval head with the script in place,
and after the edit the approval does not hold, while the steps are still read from the frozen copy

### SC-AK-2123 — a step is refused when a frozen file changed

Given a tree with the folder in the working copy and an approved plan
When the grill and the script of the check on disk are edited and `step 1.1` runs
Then the step is refused and names the script alone as differing from the frozen copy

### SC-AK-2624 — an answer before the last write of the plan does not approve it

Given a tree with the folder in the working copy, `planRolesCommand` answering `none`, the owner's
«Одобряю» and a write of the plan file after it with the same text
When `plan-red` runs
Then no approval mark is written, and `plan-red` asks for the window of the plan

### SC-AK-2625 — the footprint counts the commits after the approval head

Given a tree with the folder in the working copy, a plan whose footprint row marks a path as edited,
one commit touching the path before the approval and none after it
When the engine measures the footprint
Then the footprint is not met; after a commit touching the path past the approval head it is met

### SC-AK-2626 — the measures outlive the folder

Given a tree with the folder in the working copy, every step of the frozen copy marked done on disk and
green by its own mark
When the folder is removed from disk and the engine measures the work
Then the grill, the agreement line, the mirrored and the done progress stay met, the `proposed/` path is
read from the frozen copy, and the work stands at the state after the stages

### SC-AK-2627 — the folder is taken apart by its removal

Given a tree with the folder in the working copy, every step green, no record in `docs/archive/` and no
commit that removed the folder
When the folder is removed from disk, the branch is pushed and the PR gets a reviewer
Then the measure of the taken-apart folder is met, and the work is handed once the card left the work
column

### SC-AK-2628 — the guard of the course of work asks no commit

Given a tree with the folder in the working copy, the folder on disk outside the index, a plan and a
declared state of code
When a code file is edited
Then the edit passes, and no refusal names `git add` of the folder

### SC-AK-2629 — the PR waits for the removal, not for an archive record

Given a tree with the folder in the working copy and the folder of the named branch on disk of the copy
that runs the command
When a PR is opened, leaves draft or is merged by command
Then each is refused by a row of the decision table, the move named is the removal of the folder from
disk, and no refusal text names an archive record or a commit of the folder

Given the same tree with the folder removed from disk and no record in `docs/archive/`
When a PR is opened
Then no condition about the folder or the archive refuses it

### SC-AK-2630 — the session start reads the done progress

Given a tree with the folder in the working copy and a task branch without the folder on disk
When the session starts with every step green, and again without an approval mark
Then the first start reads the work as closing, and the second as work that went past the rule

### SC-AK-2631 — the rerun before a PR reads the frozen copy

Given a tree with the folder in the working copy, a script in the frozen copy, the folder removed from
disk and every step green
When the rerun before a PR runs
Then every step of the frozen copy runs with the script on disk, the script is gone after the run, and
nothing is restored from the history

### SC-AK-2632 — the queue audit is silent about an untracked folder

Given a tree with the folder in the working copy and a task branch whose folder lies on disk outside
the index and never entered the branch
When the work queue audit runs
Then it writes no line about the folder of that task

### SC-AK-2633 — a code edit after taking apart passes

Given a tree with the folder in the working copy, every step green and the folder removed from disk
When a code file is edited
Then the guard of the course of work lets the edit through

### SC-AK-2634 — a folder lost in the middle of the stages

Given a tree with the folder in the working copy, an approved plan of three steps and one green mark
When the folder is removed from disk, the engine measures the work and the session starts
Then the work stays at the state of the stages, and the session start names the engine command
`restore`

Given the same tree
When the session runs `restore` as named
Then the guard of the calls lets it through, the folder stands on disk as the frozen copy wrote it, a
progress is written from the steps of the frozen plan with the steps of green marks marked done and the
next one going on, and the engine measures the stage again

Given the same tree
When the session copies the frozen copy back by a shell command
Then the guard of the calls refuses it and names `restore`

Given the same tree with the folder lost
When `step 1.2` runs
Then it is refused and names `restore`, not a commit to revert

Given the same tree with the folder lost and green marks of steps the frozen plan does not name
When a code edit is asked, the check before a push runs, the session starts and a PR opens
Then the edit is refused, the check names `restore`, the session start counts one of three steps green,
and the PR is refused by the rerun of every step of the frozen plan

### SC-AK-2635 — the rerun keeps a replaced check

Given a tree with the folder in the working copy, a step whose check the owner replaced in the progress,
its green mark measured by the replacement, and the folder removed from disk
When the rerun before a PR runs
Then the step is measured by the replacement, not by the check of the frozen plan

Given the same tree and a rerun cut short while the frozen script stood on disk, and a person wrote a
new file into the task folder after it
When the engine starts again
Then it removes the frozen script that still matches its fingerprint, keeps the file the person wrote,
and the folder measure reads the folder as gone only when nothing else stands there

### SC-AK-2636 — the clean of ignored files spares the folder

Given a tree with the folder in the working copy, ignored by the tree, with files in it
When `git clean -xdf`, `git clean -dxf` or `git clean -fdX` is called
Then each is refused, names the task folder and the exclusion `-e`, and no text names a commit or a
stash; `git clean -fd` is not refused for it

Given a tree with the folder in the working copy, untracked and not ignored, with files in it
When `git clean -fd` is called, and then `git clean -fd -e docs/tasks`
Then the first is refused with the same text, and the second is let through and the folder stays

Given the same tree
When `git clean -fd src` is called, and with the folder and `build/` ignored `git clean -fdX build`
Then neither is refused: a clean that names its paths reaches only them

Given the same tree with another untracked file under the source directory
When `git clean -fd` is called
Then it is refused by one text that names the task folder, the exclusion `-e` and that file, with no
commit and no stash

Given the same tree with a tracked template of the folder edited
When `git clean -fd -e docs/tasks` is called
Then it is refused as in a tree whose folder lives in the history

### SC-AK-2637 — a branch that once committed the folder is refused

Given a tree with the folder in the working copy and a branch where one commit added a file under the
folder and a later commit removed it
When the check before a push runs, and when a PR is opened
Then both refuse and name dropping the commit that added the folder

### SC-AK-2638 — the push marks ignore the task folder

Given a tree with the folder in the working copy, untracked and not ignored, a second untracked task
folder of a set-aside task and a draft folder on disk, and a clean copy otherwise
When a push mark is written and the progress and the second folder are edited after it
Then the copy counts as clean, and the sign of the copy does not change

Given the same tree with an edit of the tracked template of the task folder
When a push mark is written
Then the copy counts as unclean, as today

Given the same tree with the two untracked task folders and nothing else changed
When the session-closing command and the night command check the copy
Then neither stops on them

### SC-AK-2639 — the approval holds while its head is an ancestor

Given a tree with the folder in the working copy and an approval mark
When the branch is rebased so that the approval head is no longer an ancestor of HEAD
Then the measure of the approval is not met

Given the same mark and a new approval of the branch while the old approval head is an ancestor
When `plan-red` writes the new mark
Then the new mark keeps the old approval head

### SC-AK-2640 — the coupling check reads the approved plan from the frozen copy

Given a tree with the folder in the working copy, the coupling check laid out, other task folders on
disk, an approved plan that names an outgoing link growing from 1 to 2, and that growth in the code
When the folder of the branch is removed and the coupling check runs before a push, and the engine
measures the design
Then the check passes and the design is held: the plan named the growth

Given the same tree whose approval head itself is a commit that changed code
When the check runs
Then the code of the approval head counts as standing before the plan, not as growth of the branch

Given the same tree and a growth the plan did not name
When the check runs
Then it refuses and names the growth

### SC-AK-2641 — the draft line of a PR is read from the frozen copy

Given a tree with the folder in the working copy, a plan whose draft line names a directory under
`proposed/`, the directory still in HEAD and the folder removed from disk
When a PR into the main branch is opened
Then it is refused and names the unmerged agreement, as for a tree with the folder in history

### SC-AK-2642 — the stage command measures without the plan in HEAD

Given a tree with the folder in the working copy, the branch of the form `<type>/<KEY>-<n>`, an
approved plan and the folder on disk
When `step 1` runs from the root of the tree
Then it measures the steps of the stage by the frozen copy and does not answer that the folder is
taken apart

### SC-AK-2643 — the forecast reads the plan from the frozen copy

Given a tree with the folder in the working copy, an approved plan and a finished task whose folder
is removed from disk
When the forecast of the engine runs
Then it reads the plan of each branch from its frozen copy and the moment of the removal from the
mark of the taken-apart folder, and its output is not empty

### SC-AK-2144 — an answer without the roles does not approve the plan

Given a tree with the folder in the working copy, a plan and a script on disk with red checks, the
roles left at their default, and the owner's «Одобряю» with no call of `product-strategist` and
`goal-critic` before it
When `plan-red` runs
Then no approval mark and no frozen copy are written, and the refusal names the roles

### SC-AK-2148 — the check before a push judges the folder of the working copy

Given a tree with the folder in the working copy and an approved plan of three steps, none green
When the check before a push runs
Then it names the open steps 1.1, 1.2 and 1.3

Given the same tree after every step is green, a commit touched the footprint and the folder is removed
When the check before a push runs
Then it names nothing: a removed folder does not differ from its frozen copy

### SC-AK-2145 — the package writes no ignore file over the whole scenario

Given a tree with `flow.taskFolder: "workcopy"`, its `.gitignore` and the fingerprint of `info/exclude`
under its git directory taken before the layout
When the layout runs and the work goes from the grill to a PR, as in SC-AK-2075
Then `.gitignore` has no line about the task directory, and the fingerprint is the same as before

### SC-AK-2700 — a role and the window take the plan from disk

Given a tree with the folder in the working copy, a branch `fix/AB-1` and its plan on disk with no
commit
When a role calls `plan-read` and the session calls `plan-window`
Then both give the whole text on disk, and the window asks about the plan AB-1

### SC-AK-2701 — no window before a role read the plan on disk

Given the same tree, a role of the path on the main branch and no reading by it
When `plan-red` runs and the window about the plan is opened
Then no ready record is written, and both refusals name the role

### SC-AK-2702 — the window stands after the readings and the red run

Given the same tree and the plan on disk read and run by the role
When the window is opened before `plan-red` and after it
Then the first is refused for the missing ready record, and the second stands

### SC-AK-2703 — the answer of the window gives the mark

Given the same tree and the approving answer of the window
When `plan-red` runs
Then the mark carries the fingerprint of the text on disk and the head of the branch, the plan is
approved, and a second window about the same text is refused

### SC-AK-2704 — an edit of the plan on disk takes the approval off

Given the same tree with the plan approved
When the plan on disk is edited, and then the former text is put back
Then after the edit there is no approval and the window waits for a new reading with no word about a
commit; after the return the approval holds again

### SC-AK-2705 — a folder off the disk is held by the frozen copy

Given the same tree with the plan approved and the task folder removed from disk
When the approval is measured, and measured again after the frozen plan is edited past the engine
Then the first measure is met and the second is not

### SC-AK-2706 — a hand mark of a step is judged by the approved plan

Given the same tree with the plan approved and the checks of the steps stripped from the plan on disk
When a step of the progress is marked done by hand
Then the engine and the native binary both refuse the mark by the frozen copy

### SC-AK-2707 — a decision of the progress is read without a commit of the folder

Given the same tree with a path of the footprint no commit touched and a decision of the progress on
disk that lifts it
When the check before a push runs, and the plan is read again after the folder is gone and a commit
carries the line of an added file
Then the first does not name the path, and the second holds the line

### SC-AK-2708 — a merged task with an approved plan passes on the epic branch

Given a tree with the folder in the working copy and an epic branch
When a task whose frozen plan names its file is merged by a subject that holds the branch `RT-7-probe`
or `fix/AB-1`, or the key alone
Then the verdict on the epic branch refuses nothing

### SC-AK-2709 — a merge with no approved plan beneath it is refused

Given the same epic branch with one merged task
When the mark is gone, the frozen copy is edited, the approval head lies off the task side, two marks
fit the key, the key stands only in the body of the merge, or the first key of the subject is a task
without an approval while a later one has it
Then the merge is refused as one that names no task with a plan, and the refusal names the cause

### SC-AK-2710 — a file outside the frozen plan is refused with the key of the task

Given the same epic branch and the branch form `fix/AB-1`
When a merged task changed a file its frozen plan does not name
Then the refusal names the key `AB-1` and the file

### SC-AK-2711 — a file added by a line of a task commit passes

Given the same epic branch
When a merged task changed a file outside its plan and the text of its commit carries the line
«Файл добавлен» with that file
Then the verdict refuses nothing; the same line in the text of the merge alone lifts nothing, and the
push of a task branch whose line stands only in the progress on disk is refused

### SC-AK-2712 — the base of a branch comes from the tree profile

Given a tree whose profile names the base `develop`
When a branch taken from `develop` changes its own files, or `develop` is merged into an epic branch
Then the files of `develop` are not judged, and an own file outside the plan is refused
