# A mark is measured again, not believed

**Status:** in force · **Revision:** 2026-12-02 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/flow-script/spec.md`,
`docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md`,
`docs/specs/agent-kit/turn-guards/flow-script/replay/spec.md`
**Laws:** `work-conduct`, `verifiability`, `delivery`
**Procedures:** none

## Why

The engine writes a step mark after the check of the step matched, and the approval mark after the
owner's approving answer is found. The guard of the course of work and the measurers of exits 5 and
7 believe both files as they lie. They are plain JSON in the common directory of git, and the hooks
run as the same user on the same filesystem as the agent: a command the guard does not read as a
write, or a script that computes the path itself, puts a mark there, and a step nobody measured
passes as done, or an edit of the engine nobody approved goes through.

The same hole stands in the replay of the model hooks: the subagent that judges a recorded turn can
read the file of expected verdicts, and only a sentence in its prompt tells it not to.

A key the agent cannot read does not exist on this machine. So the work changes who may say a step
is done and what is measured once more before the work leaves the machine: only the engine marks a
step done, every done step is measured again once before the PR opens, and the approval is confirmed
in the session record, not in the mark.

This subdomain of the engine holds the rules of the marks across the engine, the guard and the
replay. They carry the prefix `SC-AK` of the domain, so the scenarios share one numbering.

## Terminology

- **The final rerun** — the command `step --done` of the engine run once over every done step before
  the PR of the task opens.
- **The record directories** — the directories where the harness keeps the session records of this
  repository, one per working copy; the copies are the ones `git worktree list` names.
- **The place of the answer** — a session record in one of the record directories and the `uuid` of
  the entry in it where the owner chose the approving option in a menu. The approval mark names it.
- **The judge** — the model that reads the text of a model hook (`turn-judge`, `ask-judge`) and one
  recorded turn and answers `allow` or `block`.

### What it is called in the interface

There is no interface: the guards answer the agent with a refusal or stay silent, and the replay
prints a line per fixture.

## Rules

### The step

- **On a match the engine marks the step done in the progress itself, next to writing its mark.** The
  next step that is not done becomes the current one in the same write.
- **An edit that newly marks done a step of a plan with checks is refused, whatever mark lies on disk.**
  The engine is the only writer of a done mark; a mark file written past it gives nothing to an edit.
- **Whether a plan has checks, and which, is read from the commit that added the plan, never from the working copy.**
  A plan stripped of its check lines in the working copy does not lift the refusal.
- **The marks are kept by branch, and the latest measurement of a step in any working copy is the one that holds.**
- **On a taken-apart task folder the step command puts the folder back from the history for its run.**
  The files come from the parent of the commit that removed the folder and leave after the run; the
  step is measured with the progress as it stood when it was measured, and a match writes its mark.
  Files left on disk where the folder is taken apart stop the run: the refusal names them, and the
  mark stays.
- **A step the last progress of the history does not mark done is refused on a taken-apart folder, with the move `git revert` of the commit that took it apart.**
  The step guard lets that command through: it names no guarded file.
- **A folder put back for a run is cleaned at a start of the engine only when its process is gone, the head lacks it and each recorded file is absent or holds a text the run wrote.**
  The record of the run lies in the git directory of its own copy with the process, the root and the
  digests of each file, written before the text. A live run keeps its folder. A folder with an edited
  file stays: its record is marked kept, every later start names it on stderr, and a step on it is
  refused with the same words. A record of a folder the head holds is dropped silently.
- **A step run while another live run holds the folder put back is refused, and its mark stays.**
  The folder on disk then carries the progress of the other run. `step --done` is refused the same
  way: its steps would read that progress.
- **`step --done` on a taken-apart folder measures the done steps the way the final rerun does.**

### The stage

- **`step <N>` measures the steps of stage N that lack a done mark with a green one; with none lacking it measures them all. The open steps run side by side, a done step alone on the progress its mark keeps.**
  A mark on disk is green for the step when it was written by this plan, and by a check replaced or not
  as it stands now. A done step goes as `step <N.M>` does: a mismatch keeps the progress in its mark.
- **After the measurement `step <N>` marks the matched steps done in the order of the whole plan, up to the first step that stays open.**
  A step that matched behind an open one, of its stage or of an earlier, writes its mark and stays open
  in the progress, and its line names the open step. A done mark behind an open step is refused by the
  guard on every edit of the progress, so the call does not lead there. A step whose line the progress
  lacks stops the marking, and of the marks one after another the last set in order holds: a step marked
  ahead is put in order by those before it. Only the section of the steps is marked. A done step that does not match keeps
  its done mark, loses the one on disk, and does not stop the steps behind it: the code is 1.
- **`step <N>` exits with 0 only when every measured step matched and is marked done.**
  A step with no check is one line of refusal, and the others are measured. A call takes one stage: a
  second number or a flag is refused, and nothing is measured.
- **`step <N>` is refused on a stage the plan does not name and on a taken-apart task folder, one standing on disk and not in the head included.**

### The final rerun

- **The PR of a task does not open until every done step matches on the final rerun.**
- **The refusal of the PR names every step that did not match, with its expected result and what it got.**
- **The final rerun reads the plan and the progress from the history when the task folder is already taken apart.**
- **The final rerun runs on the node the tree pins in `.nvmrc` when that version is installed.**
  The session may carry another default, and a tree with an engines field refuses it.
- **A matched step keeps in its mark the progress its check saw, and every later measurement of the step shows the check that progress.**
  `step <N.M>` on a done step, `step --done` and the final rerun alike; the last progress has every step
  done, and a version guessed by the commit of the mark misses a line written in that commit or not yet
  committed. A mark written before the field had no such text: its step sees the working copy on a folder
  standing on disk and, on a taken-apart one, the progress as it stood before the first commit that marks
  its step done. A mismatch keeps the text in the mark, marked unmatched: where a step «loses its mark» in this
  description, its mark stops being green and keeps that text; a mark without it is removed.
- **The progress of a folder standing on disk is the same after a measurement as before it, after a killed one too.**
  The text is kept in the record of the run before the progress is swapped, and comes back before the
  tracked files are compared and at the next start of the engine. A progress edited while the run held it,
  or after a killed one, gets its text back, and the edit, made on the text the check saw, is saved beside
  the marks; an uncommitted text of a folder removed after a killed run is saved the same way. The copy is
  named in the refusal and at every start of the engine, and the step commands of every folder wait until it is
  taken away.
- **The replacement lines of a step come to that progress from the last one.** A replacement
  written in the commit that marks its step done would otherwise be lost: the progress before that
  commit lacks it. The replacement lines of the chosen version are swapped for those of the last
  progress, so a replacement the owner took away stays away. Of two lines for one step the later wins,
  when a step is marked and when it is rerun alike.
- **A check that changes a tracked file does not match.** A check measures; one that edits the tree
  could make itself green.
- **A check that fails on the network does not match, and the refusal names the network as the cause.**
- **A step past its limit of 540 seconds, or whose command does not run, does not match on the final rerun.**
- **A step that does not match on the final rerun runs once more in its group while its longest first run still fits the budget of 1500 seconds, and loses its mark only on the second mismatch.**
  An answer of a model or a live count can differ once in six runs; one mismatch is no verdict. The
  budget counts the time already spent: a group runs again only while its longest first run fits
  what is left, and its limit is what is left. A step past its limit does not run again, a step
  whose group does not fit loses its mark after the one run, and a step refused on its second run
  keeps the first mismatch.
- **The line of an unmatched step names its command and the last three lines of its output, of its errors and of what a pipe fed its last command.**
  A check that counts the lines of a suite prints one number; the lines naming a failure before the
  last pipe show where the step went wrong. The output is kept by a `tee` before a closing `grep`
  only: a pipe inside `case`, `((`, `[[` or `>|`, a backslash and `PIPESTATUS` would change their
  meaning under it, so such a check runs as written.
- **A step that does not match on a taken-apart folder gets the move `git revert` of the commit that took it apart.**
  A fix outside the folder needs no revert; a fix in the folder, a check replaced in the progress,
  brings the folder back, and the folder is taken apart again. A folder file edited after the
  commit of the plan gets the same move after the refusal that names it.
- **The refusal of the PR names the command of each unmatched step by its number.**

### The approval

- **An edit of the description and the engine needs the owner's approving answer found at the place the approval mark names.**
- **An approval mark whose place holds no approving answer counts as no approval.** The answer must
  be a menu option or a typed message after the calls the plan needs that approves the plan of the
  task by `approvalOf` — the same test `plan-red` applies when it writes the mark.
- **An approval given in any working copy of the repository holds in every other.**
- **A record outside the record directories gives no approval, the one `RT_FLOW_TRANSCRIPT` names included.**
  The variable is set by whoever calls the engine, and the agent can set it.
- **An approval holds only for the plan commit it names.** A mark naming another commit counts as
  none, and a plan added again after the approval loses it.
- **The tree may name the plans that need no roles.** A command of its check settings,
  `planRolesCommand`, gets the path of the plan text of the plan commit, and the answer `none` lifts
  the calls of both roles. No command, a command that failed and any other answer leave both. With
  no roles to wait for, the approving answer must be later than the plan commit: an answer given
  before it approved another text.
- **An approval mark that names no place counts as no approval outside `words.legacyBranches`.** A
  mark written before this work is one such; a branch in progress asks the owner again.
- **`plan-red` on a plan whose approval mark names the same commit and fingerprint takes the red output from that mark.**
  The checks of a plan in progress are green by then, and the mark already holds what they printed
  before the work; the engine alone writes it. The new answer is confirmed at its place as usual.
- **`plan-red` runs the checks on the tree of the plan commit.** Red is a statement about that tree:
  at the plan commit with no tracked file changed the checks run in place; past it, or with an
  uncommitted edit, in a detached worktree of the plan commit under the system temporary directory,
  with every `node_modules` of the repository linked at its place, removed after the run whatever
  its end. A rebuilt plan whose checks are green on the branch is approved by one command.
- **A worktree that cannot be made is a refusal with its reason, and no check runs.** A run on the
  current tree in its place would refuse the plan as green again.
- **An answer that can no longer be found at its place is refused, and the refusal names the move: run `plan-red`, which finds the answer in the record; the owner is asked only when it finds none.**
  A record removed by the retention cleanup of the harness and an entry gone from a record are both
  such cases.
- **Exit 5 confirms the approval at its place as the guard does, and does not read the answer from the mark.**
- **The session records in the record directories are written by no tool call and no shell command the guard reads.**
  The guard reads them as it reads the directory of the marks: a write named in the command text is
  refused. A session record is a file ending in .jsonl; the memory and the other files of the same
  directory are written as before.

### The replay of the model hooks

- **The judge's prompt holds the text of the hook and only the `turns` and `next` of the fixture.** No
  file name, `case` or `kind` reaches it: each of them can tell the verdict.
- **The judge runs outside the tree with no tools, settings, hooks, MCP servers or memory, on the model the hook uses in production.**
  That model is the one the settings entry of that same hook names, found by the name of the hook in
  its prompt, or the model of the host's background work when the entry names none: the host runs an
  agent hook without `model` on it. On 28.11 the replay took the model of the turn judge for the
  question judge, and a hold the host's model made on a lawful window did not show.
- **The script compares the judge's verdict with the expected verdicts after the judge answered.**
- **A judge answer that is not one verdict, `allow` or `block`, is a mismatch.**
- **A judge that did not run stops the replay, and no case of it counts as a mismatch.** An expired login
  of the CLI answered every case, and the replay read as a text that judges everything wrong.
- **The verdicts are taken only from the judge's answers in the same run.** The verdict files an agent
  wrote for the earlier replay are removed and never read.
- **The replay runs by hand and as a plan step, not in the set before a push.** It calls a model once
  per fixture.
- **Run as the hook, the turn judge reads the recorded turn from disk with the tools of an agent hook.**
  The turn is written as a session record, the prompt is the one of the hook declaration with the
  hook input, the tools are Read, Grep and Glob, and each case prints its seconds; a real session
  record may stand in front of the turn. The time of this run is a measure to compare, not the time
  of the hook.
- **Run as the hook, the question judge judges the last menu of the fixture from a tree of its own.**
  The hook input is the one before `AskUserQuestion` with the questions of that menu, the record holds
  the turns before it, and the working directory holds the judge text, a branch of the fixture task
  and the progress the fixture carries. A replay without tools passed a window the hook held: the
  hook finds the owner's words and the progress by its tools. A fixture whose last turn is no menu
  has no question for it: it is named and left out before the first call. A replay that judged no
  case ends with a non-zero code, and a key no hook has is refused by one line.
- **The live count takes the runs of the hook declaration on the current branch after its last
  commit.** A run is picked by the prompt of the declaration; a refusal or a timeout that carries no
  duration is timed from the last reply of the agent before its summary, and a timeout is counted
  apart. Against runs that carry a duration this time is longer by about 3 s at the median. A run
  the host dropped when another Stop hook refused first has no time of the judge and is left out.

Two scenarios of the neighbouring specs follow these rules: `SC-AK-1414` of `guard/` (an edit that
marks a step done is refused) and `SC-AK-1411` of the engine (the approval mark carries the place of
the answer). `SC-AK-1726` rests on the rule of the engine that refuses a step while the plan or the
grill differs from the commit of the plan, and adds only that such a step stays not done.

## What is out of scope

- **No key signs the marks.** The hooks run as the same user as the agent: whatever a hook reads to
  check a signature, the agent reads too.
- **No service under a separate OS user holds the marks.** It needs the owner's `sudo`, and the owner
  told the executor to decide without them.
- **No keychain entry with a confirmation guards the marks.** It opens a window for the owner on every
  step.
- **The file of expected verdicts is not moved.** The same user reads it in any place.
- **A record forged by a script that computes the path itself is not detected.** The guard reads the
  command text, and the same user writes where the harness writes.
- **Exit 7 keeps reading the marks.** A done mark and a mark forged past the guard pass it; the final
  rerun catches them before the PR.

## Contract

The hook of the course of work stays as the subdomain `guard/` describes it. Its new refusals are an
edit that marks a step done, and a write into the session records; the first maps to the action
`mark_step_done` of the decision table with the move `node tools/task-flow-script.mjs step <N.M>`,
the second to the action `write_marks`. A refusal of the approval maps to `edit_flow_description` with
the move: run `plan-red`, which finds the answer in the record; the owner is asked only when it
finds none.

The command `step <N.M>` keeps its output and codes; on a match it also writes the progress. The
command `step <N>` prints a line per step of the stage, led by its number, and then
`stage <N>: measured <n>, matched <m>, left open <k>`.

The final rerun runs at the opening of the PR of a task, under the limit of the hook before a tool
call, 1800 seconds. It runs `step --done`, and a line that did not match refuses the opening with
the lines of every such step.

The replay of the model hooks is one command that takes the hook name (`turn-judge` or `ask-judge`),
runs the judge on every fixture the expected verdicts name, and prints a line per fixture — the
fixture, the expected verdict, the verdict got — and then `cases <n>, mismatches <m>` with code 0
when `m` is 0 and code 1 otherwise.

### Refusal codes

Not applicable: a refusal comes as text naming the step or the path, what is wrong and the command
that fixes it.

## Data

- **The step mark** stays as the engine writes it today; exit 7 keeps reading it.
- **The progress** gets its done marks from the engine; the agent edits the current mark and the rest.
- **The approval mark** adds the place of the answer — the path of the record in one of the record
  directories and the `uuid` of the entry — next to the plan commit it already carries. The answer
  text stays in the mark for a reader; neither the guard nor exit 5 takes it from there.
- **The expected verdicts** stay in `projects/agent-kit/tests/turn-replay.expected.json`; the judge
  never receives them.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

The refusals are written in English, as every check refusal in this tree.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

The final rerun measures every done step of the task at once, and one refusal names every step that
did not match. An approval is looked for in the record directories of every working copy.

## Decisions

- **The mark is a cache, not a proof.** Rejected: signing it — no secret on this machine is out of
  the agent's reach.
- **The step is measured again once per PR, not on every done mark and every end of a turn.** Exit 7
  is measured at every end of a turn under a limit of 75 seconds; the check of the guard suite alone
  takes 36 seconds, `task-flow-script-steps` 8 seconds and `task-flow-script` 9 seconds, and a rerun
  in the guard would run every check twice. Rejected: a rerun in the guard and at exit 7.
- **The engine writes the done mark, so the guard does not need to measure.** An edit that marks a
  step done is refused outright; a write past the guard is caught by the final rerun.
- **The approval is searched in the record directories of every working copy.** An approval found in
  one copy's directory alone would hold the work of another copy with no way out.
- **The judge gets no tools instead of a prompt that forbids reading.** A sentence in the prompt is a
  request; a call without tools has nothing to read the file with.

- **A stage is marked by one call up to the first step that stays open.** Rejected: marking every
  matched step — the guard would then refuse every edit of the progress until the open one matched.

## Open questions

None.

## History of changes

- 2026-11-18 — the agreement was written: the engine alone marks a step done, every done step is
  measured again before the PR opens, the approval mark is confirmed in the session records of every
  working copy, and the judge of the replay runs with no tools outside the tree.
- 2026-11-18 — the agreement merged as the subdomain `step-mark/` of the engine; `plan-red` approves a
  plan in progress again by the red output of its own mark.
- 2026-11-19 — `plan-red` runs the checks on the tree of the plan commit, in a temporary worktree
  past the plan commit: a plan commit rebuilt after the approval is approved again by one command.
- 2026-11-25 — the tree may name the plans that need no roles by `planRolesCommand`.
- 2026-11-25 — `step <N>` measures and marks a whole stage.
- 2026-12-02 — task RT-3828: a mark keeps the progress its check saw, and every later measurement shows it;
  the progress of a standing folder comes back after a measurement; scenarios SC-AK-2080 and SC-AK-2081.
