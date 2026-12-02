# Scenarios: a mark is measured again, not believed

The scenarios of the engine that alone marks a step done, of the final rerun before the PR, of the
guard and of exit 5 that confirm the approval in the session records. They merge into
`docs/specs/agent-kit/turn-guards/flow-script/` and its subdomain `guard/` with the same numbers. The
scenarios of the judge replay, SC-AK-1711 to SC-AK-1714, SC-AK-1756 to SC-AK-1758, SC-AK-1941 and
SC-AK-2037, stand in `docs/specs/agent-kit/turn-guards/flow-script/replay/scenarios.md`.

The numbers SC-AK-1715, SC-AK-1717, SC-AK-1719 and SC-AK-1722 were issued to scenarios of a rerun
inside the guard and at exit 7, which this agreement dropped. They stay empty and are not issued
again.

### SC-AK-1702 — a matching step command marks the step done in the progress itself

Given a progress whose step 1.1 is current and step 1.2 not begun, and a check of step 1.1 that matches
When `step 1.1` is run
Then the mark of step 1.1 lies in the directory of the marks, the progress marks step 1.1 done and step 1.2 current

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1703 — an edit that marks a step done is refused even with a mark on disk

Given a plan with checks, a progress whose step 1.1 is current, and a mark of step 1.1 lying in the directory of the marks
When an edit marks step 1.1 done
Then the edit is refused, and the refusal names `node tools/task-flow-script.mjs step 1.1`

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1704 — a step past its limit refuses the PR

Given a done step 1.1 whose check runs longer than the limit, the limit set short for the test
When the PR of the task is opened
Then the opening is refused naming step 1.1 and that the limit ran out

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1705 — a check command that does not run refuses the PR

Given a done step 1.1 whose check command is not found, expected `exit 0`
When the PR of the task is opened
Then the opening is refused naming step 1.1, the expected `exit 0` and the code it got

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1706 — the refusal of the PR names every step that did not match

Given done steps 1.1 and 1.2, the check of 1.1 matching and the check of 1.2 not matching
When the PR of the task is opened
Then the opening is refused, and the refusal names step 1.2 and not step 1.1

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1707 — the final rerun runs a replaced check in its replaced form

Given a done step 1.1 whose check the plan wrote red, and a decision in the progress replacing it with a matching check, quoting a message the owner typed
When the PR of the task is opened
Then the opening is not refused for step 1.1

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1708 — an approval confirmed in the record lets an edit of the engine through

Given an approved plan naming the engine in a footprint row marked «(правится)», and an approval mark naming the entry of a record where the owner chose «Одобряю план RT-2» after both roles
When an edit of the engine is made
Then it passes

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1709 — an approval mark whose place holds no approving answer is refused

Given the same plan, and an approval mark naming an entry where the owner chose «Переделай этап 1»
When an edit of the engine is made
Then it is refused naming that no approving answer stands at the place the mark names

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1710 — an answer that can no longer be found is refused with the move

Given the same plan, and an approval mark naming a record that lies on disk but no longer holds the entry of that `uuid`
When an edit of the engine is made
Then it is refused, and the refusal names the move: run `plan-red`, which finds the answer in the record

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1716 — a plan stripped of its checks in the working copy does not lift the refusal

Given a plan whose commit wrote a check under step 1.1, and the same plan in the working copy with every check line removed
When an edit marks step 1.1 done
Then the edit is refused, as for a plan with checks

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1718 — exit 5 confirms the approval at its place

Given a plan with red checks and an approval mark whose answer text begins with «Одобряю» but whose place holds the answer «Переделай этап 1»
When exit 5 is measured
Then it is unmet

Covered: `projects/agent-kit/tests/task-flow-script.test.sh`.

### SC-AK-1720 — a record outside the record directories gives no approval

Given an approval mark whose place is a record outside the record directories, the one `RT_FLOW_TRANSCRIPT` named when `plan-red` ran, holding a well-formed approving answer
When an edit of the engine is made
Then it is refused as no approval

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1721 — an approval for another plan commit counts as none

Given an approval mark naming plan commit A with its answer in place, and the branch rewritten so that commit B adds the plan
When an edit of the engine is made
Then it is refused, and the refusal names the move: run `plan-red`, which finds the answer in the record

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1724 — a check that changes a tracked file does not match

Given a done step 1.1 whose check edits a tracked file and then prints the expected line
When the PR of the task is opened
Then the opening is refused naming step 1.1 and the changed file

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1725 — a check failing on the network names the network

Given a done step 1.1 whose check reads the hosting while the network is down
When the PR of the task is opened
Then the opening is refused naming step 1.1 and the network as the cause

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1726 — a grill changed since the plan commit refuses the step

Given a check of step 1.1 that matches, and the grill changed since the commit of the plan
When `step 1.1` is run
Then the step is refused with its reason, and the progress keeps step 1.1 not done

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1728 — an approval mark with no place counts as none outside the closed list

Given an approval mark written before this work, with an answer and no place, on a branch outside `words.legacyBranches`, and the same mark on a branch of that list
When an edit of the engine is made on each
Then the first is refused as no approval, and the second passes

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1729 — two working copies on one branch share the latest measurement

Given two working copies on one branch, a mark of step 1.1 written by a matching `step 1.1` in the first, and a check of step 1.1 that does not match in the second
When `step 1.1` is run in the second copy, and then exit 7 is measured in the first
Then the mark of step 1.1 is gone, and exit 7 in the first copy is unmet

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1730 — a record removed by retention cleanup is refused with the move

Given an approved plan and an approval mark whose record the retention cleanup of the harness removed
When an edit of the engine is made
Then it is refused, and the refusal names the move: run `plan-red`, which finds the answer in the record

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1731 — a done mark and a forged mark written past the guard refuse the PR

Given a progress that marks step 1.1 done, written by a script the guard does not see, a mark of step 1.1 written past the engine, and a check of step 1.1 that does not match
When the PR of the task is opened
Then the opening is refused naming step 1.1, its expected result and what it got

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1732 — every done step matching lets the PR open

Given a task whose every done step matches
When the PR of the task is opened
Then the opening is not refused by the final rerun

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1733 — the final rerun reads a taken-apart folder from the history

Given a task folder taken apart by its commit, its plan and progress in the history, and a done step 1.1 whose check does not match
When the PR of the task is opened
Then the opening is refused naming step 1.1

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1734 — an approval given in another working copy is found

Given an approval mark whose place is a record in the record directory of another working copy of the repository, holding «Одобряю план RT-2» after both roles, and a plan naming the engine in a footprint row marked «(правится)»
When an edit of the engine is made in this copy
Then it passes

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1735 — a write into the session records is refused

Given the record directories of the working copies
When a shell command appends a line to a session record there, and Write puts a session record there
Then both are refused

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1737 — a write into the memory next to the session records passes

Given the record directory of this working copy with its memory directory
When Write puts a file into the memory directory
Then the guard lets it through

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-1738 — a plan in progress is approved again by the red output of its own mark

Given a plan whose checks are green now, and an approval mark of the same commit and fingerprint with no place
And a record where the owner chose «Одобряю plan.md RT-2» after both roles
When `plan-red` runs
Then it runs no check and writes the mark with the place of the new answer and the old red output
And with a mark of another commit and the work committed after the plan it runs the checks on the tree of the plan commit and writes the mark

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1749 — a rebuilt plan is measured on the tree of its commit and gets the mark

Given a plan whose checks are green on the branch, the work committed after the plan commit
And a record where the owner chose «Одобряю plan.md RT-2» after both roles
When `plan-red` runs
Then it says the checks run on the tree of the plan commit in a temporary worktree, both checks are red, and the mark is written
And after the run git lists no worktree but the repository and the temporary directory is empty

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1750 — a worktree that cannot be made is a refusal with its reason

Given the branch past its plan commit and a system temporary directory that does not exist
When `plan-red` runs
Then it refuses with «the tree of the plan commit could not be made» and the reason, runs no check and writes no mark

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1751 — at the plan commit with a clean tree the checks run in place

Given HEAD at the plan commit and no tracked file changed
When `plan-red` runs
Then it says the checks run in place, at the plan commit

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1739 — a check that reads the progress matches on the final rerun

Given a step whose check counts the steps not begun in the progress, measured while one step was not begun
And the task folder taken apart after every step was marked done
When the final rerun runs
Then the step matches: its check reads the progress before the commit that marked the step done

Covered: `projects/agent-kit/tests/task-flow-script-recheck.test.sh`.

### SC-AK-2080 — a step is measured again on the progress its check saw

Given a step whose check looks for a line of the progress, marked by `step <N.M>` or by `step <N>`
And the line written with the mark in one commit, or not committed yet, or the section of decisions edited after
the mark and committed with it
When `step --done` runs on the folder standing on disk, and the final rerun after the folder is taken apart
Then the step matches on both: each shows the check the progress kept in its mark
And `step <N.M>` run again on the standing folder, and `step <N>` on a done step of any stage, all green or not, match the same way and leave the progress as it was
And a mark without the kept progress is measured as before, and a mismatch keeps the text in the mark

Covered: `projects/agent-kit/tests/task-flow-script-recheck.test.sh`.

### SC-AK-2081 — the progress of a standing folder is the same after a measurement

Given a task folder standing on disk with a clean progress and steps marked on other texts of it
When `step --done` ends, or is killed while a group holds another text, the folder standing or taken apart
Then the progress is the same as before, at the end of the run or at the next start of the engine, and the tracked files are clean
And a progress edited while the run held it gets its text back, and the refusal names the copy holding the edit and does not tell to remove the folder
And a progress edited after a killed run gets its text back, every start names the copy, and the step commands are refused until it is taken away, the rerun of a folder taken apart since too
And a folder taken apart after a killed run lets the engine start: a committed progress leaves no record, an uncommitted one leaves a copy
And `step <N>`, `step <N.M>` and a second `step --done` are refused while the run holds the progress
And groups that together run longer than the budget are all measured on the first pass

Covered: `projects/agent-kit/tests/task-flow-script-recheck.test.sh`.

### SC-AK-1794 — the final rerun reads the replacement lines of the last progress

Given a step whose check in the plan does not match
And a replacement line of that step written in the commit that marks the step done
When the final rerun runs
Then the step matches by the replaced check
And a replacement taken away by a later commit is not brought back
And of two replacement lines for one step the later one is taken
And a replacement of an earlier version, taken away by the commit that marks the step, is not brought back
And the later one of two replacement lines also decides the mark of the step

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/task-flow-script-recheck.test.sh`.

### SC-AK-1740 — the final rerun runs on the node the tree pins

Given a tree whose `.nvmrc` names a version installed in the nvm directory, and a session on another node
When the PR opens and the final rerun runs
Then the engine runs on the pinned node; without `.nvmrc` it runs on the node of the session

Covered: `projects/agent-kit/tests/task-flow-script-node.test.sh`.

### SC-AK-1736 — a step command that does not match leaves the progress as it was

Given a progress whose step 1.1 is current, and a check of step 1.1 that does not match
When `step 1.1` is run
Then the progress keeps step 1.1 current and not done, and no mark of step 1.1 lies in the directory of the marks

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1822 — the step command measures a step after the folder is taken apart

Given a branch whose task folder is taken apart, and steps 1.1 and 1.2 the last progress marks done with no marks
When `step 1.1` and `step 1.2` are run
Then each matches and writes its mark, step 1.2 on the progress as it stood when it was measured
And after each run the folder and the record of the run are gone, a file the check wrote into it included
And `step --done` measures the done steps the same way
And a file left where the folder is taken apart refuses the step by its name, and the mark stays
When another live run holds the folder put back and `step 1.1` is run
Then it is refused with the number of that run, and the mark of step 1.1 stays
And `step --done` is refused the same way

Covered: `projects/agent-kit/tests/task-flow-script-archive.test.sh`.

### SC-AK-1823 — a step the history does not mark done gets the revert move

Given a branch whose task folder is taken apart, and step 1.3 the last progress does not mark done
When `step 1.3` is run
Then it is refused with the move `git revert --no-edit <the commit that took the folder apart>`
And a number the plan does not name is refused as such, with no move and no folder put back
And the step guard lets that command through, refuses a hand mark of a step, and the command brings the folder back
And a grill edited after the commit of the plan refuses the step by its name, with the revert move

Covered: `projects/agent-kit/tests/task-flow-script-archive.test.sh`.

### SC-AK-1824 — a start of the engine cleans the folder of a dead run only

Given a step run on a taken-apart folder that put the folder back
When the engine starts while the run lives
Then the folder stays
When the run is killed and the engine starts again
Then the folder and the record of the run are gone
And a folder whose file was edited after a killed run stays, and the engine names it on stderr
And it is named again after a start whose stderr nobody read, and a step on it is refused with the same words
And a folder a killed run left with a file missing is removed
And a folder the head holds stays under a record of a dead run, and nothing is named

Covered: `projects/agent-kit/tests/task-flow-script-archive.test.sh`.

### SC-AK-1825 — the final rerun keeps a mark on one mismatch

Given two done steps with marks: one matches only on its second run, one never matches
When the final rerun runs
Then the first matches on the second run and keeps its mark, the second runs twice and loses its mark
And a step past its limit runs once
And with the budget spent no step runs twice, and a step that did not match loses its mark
And a step of one second under a budget of a second and a half runs once: the time spent counts
And on a taken-apart folder the second run of a group reads the progress of its own group again

Covered: `projects/agent-kit/tests/task-flow-script-archive.test.sh`.

### SC-AK-1950 — the tree names the roles a plan needs

Given a tree whose `planRolesCommand` answers `none`, one without the settings, one without the key, one whose command fails, answers something else or lies in settings that do not parse
When the roles of a plan are asked, and then an answer before the plan commit, after it and with no moment is read with no roles to wait for
Then the first tree needs no role and every other needs both, and only the answer after the commit approves

Covered: `projects/agent-kit/tests/flow-approval.test.sh`, `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-1826 — the line of an unmatched step names its command, output and errors

Given a done step whose check prints four lines and an error and exits 3
When the final rerun runs
Then under its line stand its command, the last three lines of its output and its error line
And a check that counts the lines of a pipe shows the failure line fed to its last command, not only the last three
And a `tee` goes before a closing `grep` only, never into `case`, `((`, a backslash, `PIPESTATUS` or `>|`

Covered: `projects/agent-kit/tests/task-flow-script-archive.test.sh`.

### SC-AK-1997 — a stage whose steps all match is marked by one call

Given a stage of three open steps whose checks match
When `step <N>` runs
Then the three are marked done, the next step is current and the code is 0

Covered: `projects/agent-kit/tests/flow-stage.test.sh`.

### SC-AK-1998 — a first step that did not match leaves the stage open

Given a stage whose first step does not match
When `step <N>` runs
Then no step is marked, the matched ones keep their marks on disk and their lines name the first
And the code is 1, an edit of the progress passes the guard, and a call after the fix marks the stage

Covered: `projects/agent-kit/tests/flow-stage.test.sh`.

### SC-AK-1999 — a middle step that did not match stops the marking

Given a stage whose second step does not match
When `step <N>` runs
Then the first is marked, the second is current and the third stays open

Covered: `projects/agent-kit/tests/flow-stage.test.sh`.

### SC-AK-2000 — an open step of an earlier stage stops the marking

Given a stage whose steps match and an open step of the stage before it
When `step <N>` runs
Then no step is marked and the code is 1

Covered: `projects/agent-kit/tests/flow-stage.test.sh`.

### SC-AK-2001 — a done step is measured again by its mark

Given a stage with done steps
When `step <N>` runs
Then a done step with a green mark is not measured while another is open, one without a mark is
And with every step done and green all are measured, and a step that does not match loses its mark

Covered: `projects/agent-kit/tests/flow-stage.test.sh`.

### SC-AK-2002 — a stage that cannot be measured is refused

Given a stage number the plan lacks, a step with no check, a taken-apart folder
When `step <N>` runs
Then the first and the last are refused and nothing is written; the step is refused on its line, the one before it is marked

Covered: `projects/agent-kit/tests/flow-stage.test.sh`.

### SC-AK-2038 — the approval waits for an agreement line both readers take

Given a plan whose agreement line is the Russian draft form, a spec with a missing path, a line only in the grill, or a line fixed after the plan commit
When `plan-red` is run, and the code-edit hook reads the same plan
Then the Russian form gets the mark, every other case gets none with the forms and the way out, and the hook gives the same verdict
And a plan written without the line is refused at once, while a template filled in by edits is not judged

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/task-flow-draft-guard.test.sh`.

### SC-AK-2003 — a step is measured as before

Given a plan of several stages
When `step <N.M>` and `step --done` run
Then each prints and marks as it did

Covered: `projects/agent-kit/tests/flow-stage.test.sh`.
